import express from "express";
import Razorpay from "razorpay";
import dotenv from "dotenv";
import cors from "cors";
import fs from "fs";
import path from "path";
import textToSpeech from "@google-cloud/text-to-speech";
import { fileURLToPath } from "url";
import { GoogleGenerativeAI } from "@google/generative-ai";
import admin from "firebase-admin";

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from .env or .env.local in backend directory
// For production, use Secret Manager or environment injection
dotenv.config({ path: path.join(__dirname, ".env") });
dotenv.config({ path: path.join(__dirname, ".env.local") }); // Override with .env.local if it exists

// Initialize Firebase Admin SDK
// In GCP Cloud Run, uses Application Default Credentials automatically
// In local development, uses service account file
let db = null;
try {
  const serviceAccountPath = path.join(__dirname, "credentials", "google-tts.service-account.json");

  // Check if running in GCP (Cloud Run provides GOOGLE_CLOUD_PROJECT or K_SERVICE env var)
  const isGCP = process.env.K_SERVICE || process.env.GOOGLE_CLOUD_PROJECT;

  if (isGCP) {
    // Running in GCP - use Application Default Credentials
    console.log("🌐 Running in GCP - using Application Default Credentials");
    admin.initializeApp({
      projectId: process.env.GOOGLE_CLOUD_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT,
    });
    db = admin.firestore();
    console.log("✅ Firebase Admin initialized (GCP)");
  } else if (fs.existsSync(serviceAccountPath)) {
    // Local development - use service account file
    console.log("💻 Running locally - using service account file");
    const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    db = admin.firestore();
    console.log("✅ Firebase Admin initialized (local)");
  } else {
    console.warn("⚠️ Firebase service account not found; Firestore features disabled");
    console.warn("   For local dev: Add credentials/google-tts.service-account.json");
    console.warn("   For GCP: Ensure GOOGLE_CLOUD_PROJECT_ID is set");
  }
} catch (err) {
  console.warn("⚠️ Failed to initialize Firebase Admin:", err?.message || err);
  console.warn("   Coupon system will not work without Firestore access");
}

// Persona -> voice mapping. Server authoritatively picks a voice per persona.
// Add or edit entries here to tune voices per persona.
const PERSONA_VOICES = {
  Doraemon: "en-IN-Chirp3-HD-Zephyr",
  Shinchan: "en-IN-Standard-C",
};

// Accent code to voice mapping for STT-LLM-TTS pipeline
const ACCENT_VOICES = {
  "en-US": { name: "en-US-Chirp3-HD-Erinome", gender: "FEMALE" },
  "en-GB": { name: "en-GB-Chirp3-HD-Iapetus", gender: "MALE" },
  "en-IN": { name: "en-IN-Chirp3-HD-Autonoe", gender: "FEMALE" },
  "en-AU": { name: "en-AU-Chirp3-HD-Algenib", gender: "MALE" },
  "hi-IN": { name: "hi-IN-Chirp3-HD-Erinome", gender: "FEMALE" }, // Hindi (India) - Chirp3 HD voice
};

// Default audio/language constants — keep defaults in one place
const DEFAULT_LANGUAGE_CODE = "en-GB";
const DEFAULT_AUDIO_ENCODING = "MP3";

// Centralized helper: resolve a persona to a voice name.
// All server code should call this helper to decide which voice to use.
function getVoiceForPersona(persona) {
  if (
    persona &&
    Object.prototype.hasOwnProperty.call(PERSONA_VOICES, persona)
  ) {
    return PERSONA_VOICES[persona];
  }
  // fallback to Doraemon voice if persona missing/unknown
  return PERSONA_VOICES["Doraemon"];
}

const app = express();

// CORS Configuration - Allow frontend origins
const corsOptions = {
  origin: [
    "https://app.speakgenie.com", // Production custom domain
    "https://speakgenie-frontend-imjbwd3bbq-uc.a.run.app", // Cloud Run frontend URL
    "http://localhost:5173", // Local dev (Vite default)
    "http://localhost:5174", // Local dev (alternate port)
  ],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));
app.use(express.json());

// Initialize Gemini AI client
let genAI = null;
if (process.env.GEMINI_API_KEY) {
  try {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    console.log("✅ Gemini AI client initialized");
  } catch (err) {
    console.warn(
      "⚠️ Failed to initialize Gemini AI client:",
      err?.message || err
    );
    genAI = null;
  }
} else {
  console.warn(
    "⚠️ GEMINI_API_KEY not set; Gemini proxy endpoint will be disabled."
  );
}

let razorpay = null;
if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
  try {
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
    console.log("✅ Razorpay client initialized");
    console.log(
      "[Razorpay debug] key_id prefix:",
      process.env.RAZORPAY_KEY_ID?.slice(0, 8),
      "len:",
      process.env.RAZORPAY_KEY_ID?.length
    );
    console.log(
      "[Razorpay debug] key_secret len:",
      process.env.RAZORPAY_KEY_SECRET?.length
    );
  } catch (err) {
    console.warn(
      "⚠️ Failed to initialize Razorpay client:",
      err?.message || err
    );
    razorpay = null;
  }
} else {
  console.warn(
    "⚠️ RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET not set; /create-order will be disabled."
  );
}

// ==========================================
// GEMINI API PROXY ENDPOINT
// ==========================================

/**
 * GET /api/gemini-models (Debug endpoint)
 * Lists available Gemini models for debugging
 */
app.get("/api/gemini-models", async (req, res) => {
  if (!genAI || !process.env.GEMINI_API_KEY) {
    return res.status(503).json({
      error: "Gemini AI not configured on server",
      details: "GEMINI_API_KEY environment variable not set",
    });
  }

  try {
    // Use REST API directly to list models
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    const modelList = data.models
      ?.filter(model => model.supportedGenerationMethods?.includes('generateContent'))
      .map(model => ({
        name: model.name,
        displayName: model.displayName,
        supportedGenerationMethods: model.supportedGenerationMethods,
      })) || [];

    res.json({ models: modelList });
  } catch (error) {
    console.error("Error listing models:", error);
    res.status(500).json({
      error: "Failed to list models",
      details: error?.message,
    });
  }
});

/**
 * POST /api/gemini-generate
 * Proxies Gemini AI requests to keep API key secure on backend
 *
 * Request body:
 * {
 *   prompt: string,              // User prompt/question
 *   model?: string,              // Model name (default: "gemini-pro")
 *   systemInstruction?: string   // System instruction for the model
 * }
 *
 * Response:
 * {
 *   response: string  // Generated text from Gemini
 * }
 */
app.post("/api/gemini-generate", async (req, res) => {
  if (!genAI) {
    return res.status(503).json({
      error: "Gemini AI not configured on server",
      details: "GEMINI_API_KEY environment variable not set",
    });
  }

  try {
    const { prompt, model = "models/gemini-2.5-flash", systemInstruction } = req.body;

    // Validate request
    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({
        error: "Invalid request",
        details: "prompt is required and must be a string",
      });
    }

    console.log(
      `📡 Gemini API request: model=${model}, promptLength=${prompt.length}`
    );

    // Get the model
    const modelConfig = {
      model: model,
    };

    // Only add systemInstruction if it's provided and not empty
    if (systemInstruction && typeof systemInstruction === 'string' && systemInstruction.trim()) {
      modelConfig.systemInstruction = systemInstruction;
    }

    const generativeModel = genAI.getGenerativeModel(modelConfig);

    // Generate content
    const result = await generativeModel.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    console.log(`✅ Gemini API response: ${text.length} characters`);

    res.json({ response: text });
  } catch (error) {
    // Log full error details server-side for debugging
    const errorId = `gemini-${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)}`;
    console.error(`❌ Gemini API error [${errorId}]:`, error);
    console.error("Error message:", error?.message);
    console.error("Error code:", error?.code);
    console.error("Stack trace:", error?.stack);

    // Return error details for debugging (in production, you might want to hide these)
    res.status(500).json({
      error: "Internal server error",
      errorId: errorId,
      details: process.env.NODE_ENV === 'production' ? undefined : error?.message,
      code: process.env.NODE_ENV === 'production' ? undefined : error?.code,
    });
  }
});

// ==========================================
// COUPON ENDPOINTS
// ==========================================

/**
 * GET /api/coupons/active
 * Fetch all active and valid coupons
 */
app.get("/api/coupons/active", async (req, res) => {
  if (!db) {
    return res.status(503).json({ error: "Firestore not configured" });
  }

  try {
    const now = new Date().toISOString();
    const couponsSnapshot = await db.collection("coupons")
      .where("active", "==", true)
      .where("ends_at", ">=", now)
      .get();

    const coupons = [];
    couponsSnapshot.forEach(doc => {
      const data = doc.data();
      // Only return coupons that have started and haven't exceeded usage limit
      if (data.starts_at <= now &&
        (!data.usage_limit_total || data.used_count < data.usage_limit_total)) {
        coupons.push({
          code: doc.id,
          type: data.type,
          value: data.value,
          max_discount: data.max_discount,
          min_order_amount: data.min_order_amount,
          metadata: data.metadata
        });
      }
    });

    res.json({ coupons });
  } catch (error) {
    console.error("Error fetching coupons:", error);
    res.status(500).json({ error: "Failed to fetch coupons" });
  }
});

/**
 * POST /api/coupons/validate
 * Validate a coupon and calculate discount (server-side validation only)
 * Body: { couponCode, orderAmount, userId }
 */
app.post("/api/coupons/validate", async (req, res) => {
  if (!db) {
    return res.status(503).json({ error: "Firestore not configured" });
  }

  try {
    const { couponCode, orderAmount, userId } = req.body;

    if (!couponCode || !orderAmount || !userId) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Run validation in a transaction to prevent race conditions
    const result = await db.runTransaction(async (transaction) => {
      const couponRef = db.collection("coupons").doc(couponCode.toUpperCase());
      const couponDoc = await transaction.get(couponRef);

      if (!couponDoc.exists) {
        throw new Error("INVALID_COUPON");
      }

      const coupon = couponDoc.data();
      const now = new Date().toISOString();

      // Validation checks
      if (!coupon.active) {
        throw new Error("COUPON_INACTIVE");
      }

      if (now < coupon.starts_at || now > coupon.ends_at) {
        throw new Error("COUPON_EXPIRED");
      }

      if (coupon.usage_limit_total && coupon.used_count >= coupon.usage_limit_total) {
        throw new Error("COUPON_LIMIT_REACHED");
      }

      if (coupon.min_order_amount && orderAmount < coupon.min_order_amount) {
        throw new Error(`MINIMUM_ORDER_${coupon.min_order_amount}`);
      }

      // Check per-user usage limit
      if (coupon.usage_limit_per_user) {
        const userUsageRef = db.collection("coupon_usage").doc(`${couponCode}_${userId}`);
        const userUsageDoc = await transaction.get(userUsageRef);

        if (userUsageDoc.exists && userUsageDoc.data().count >= coupon.usage_limit_per_user) {
          throw new Error("USER_LIMIT_REACHED");
        }
      }

      // Calculate discount
      let discount = 0;
      if (coupon.type === "percent") {
        discount = Math.floor((orderAmount * coupon.value) / 100);
        if (coupon.max_discount) {
          discount = Math.min(discount, coupon.max_discount);
        }
      } else if (coupon.type === "fixed") {
        discount = coupon.value;
      }

      // Ensure discount doesn't exceed order amount
      discount = Math.min(discount, orderAmount);

      return {
        valid: true,
        discount,
        finalAmount: orderAmount - discount,
        couponData: {
          code: couponCode,
          type: coupon.type,
          value: coupon.value
        }
      };
    });

    res.json(result);
  } catch (error) {
    console.error("Coupon validation error:", error);

    const errorMessages = {
      "INVALID_COUPON": "Invalid coupon code",
      "COUPON_INACTIVE": "This coupon is no longer active",
      "COUPON_EXPIRED": "This coupon has expired",
      "COUPON_LIMIT_REACHED": "This coupon has reached its usage limit",
      "USER_LIMIT_REACHED": "You have already used this coupon"
    };

    if (error.message?.startsWith("MINIMUM_ORDER_")) {
      const minAmount = error.message.split("_")[2];
      return res.status(400).json({
        error: `Minimum order amount of ₹${minAmount} required`
      });
    }

    res.status(400).json({
      error: errorMessages[error.message] || "Failed to validate coupon"
    });
  }
});

// ==========================================
// RAZORPAY ENDPOINTS
// ==========================================

// POST /create-order route
app.post("/create-order", async (req, res) => {
  if (!razorpay) {
    return res.status(503).json({ error: "Razorpay not configured on server" });
  }

  try {
    const { amount, userId, couponCode } = req.body;
    let finalAmount = amount;
    let appliedCoupon = null;

    // If coupon code is provided, validate and apply discount in a transaction
    if (couponCode && db) {
      try {
        const validationResult = await db.runTransaction(async (transaction) => {
          const couponRef = db.collection("coupons").doc(couponCode.toUpperCase());
          const couponDoc = await transaction.get(couponRef);

          if (!couponDoc.exists) {
            throw new Error("INVALID_COUPON");
          }

          const coupon = couponDoc.data();
          const now = new Date().toISOString();
          const orderAmountInRupees = amount / 100; // Convert paise to rupees

          // Validation checks
          if (!coupon.active || now < coupon.starts_at || now > coupon.ends_at) {
            throw new Error("COUPON_INVALID");
          }

          if (coupon.usage_limit_total && coupon.used_count >= coupon.usage_limit_total) {
            throw new Error("COUPON_LIMIT_REACHED");
          }

          if (coupon.min_order_amount && orderAmountInRupees < coupon.min_order_amount) {
            throw new Error("MINIMUM_ORDER_NOT_MET");
          }

          // Check per-user usage limit
          if (coupon.usage_limit_per_user) {
            const userUsageRef = db.collection("coupon_usage").doc(`${couponCode}_${userId}`);
            const userUsageDoc = await transaction.get(userUsageRef);

            if (userUsageDoc.exists && userUsageDoc.data().count >= coupon.usage_limit_per_user) {
              throw new Error("USER_LIMIT_REACHED");
            }
          }

          // Calculate discount
          let discount = 0;
          if (coupon.type === "percent") {
            discount = Math.floor((orderAmountInRupees * coupon.value) / 100);
            if (coupon.max_discount) {
              discount = Math.min(discount, coupon.max_discount);
            }
          } else if (coupon.type === "fixed") {
            discount = coupon.value;
          }

          discount = Math.min(discount, orderAmountInRupees);
          const discountedAmount = Math.max(orderAmountInRupees - discount, 0);

          return {
            discount,
            finalAmount: Math.round(discountedAmount * 100), // Convert back to paise
            couponCode: couponCode.toUpperCase()
          };
        });

        finalAmount = validationResult.finalAmount;
        appliedCoupon = validationResult.couponCode;
        console.log(`✅ Coupon ${appliedCoupon} applied: discount ${validationResult.discount}, final amount ${finalAmount / 100}`);
      } catch (couponError) {
        console.warn("Coupon validation failed during order creation:", couponError.message);
        // Continue with original amount if coupon fails
      }
    }

    const order = await razorpay.orders.create({
      amount: finalAmount,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
      notes: {
        userId: userId,
        couponCode: appliedCoupon || "",
        originalAmount: amount,
      },
    });

    res.json({
      ...order,
      appliedCoupon,
      discount: appliedCoupon ? (amount - finalAmount) / 100 : 0
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create Razorpay order" });
  }
});

// POST /verify-payment route
app.post("/verify-payment", async (req, res) => {
  if (!razorpay) {
    return res.status(503).json({ error: "Razorpay not configured on server" });
  }

  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      userId,
    } = req.body;

    // Verify signature
    const crypto = await import("crypto");
    const hmac = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET);
    hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
    const generated_signature = hmac.digest("hex");

    if (generated_signature !== razorpay_signature) {
      console.error("Invalid payment signature");
      return res.status(400).json({ error: "Invalid signature" });
    }

    // Fetch order details to get coupon info from notes
    if (db) {
      try {
        const order = await razorpay.orders.fetch(razorpay_order_id);
        const couponCode = order.notes?.couponCode;

        if (couponCode) {
          // Update coupon usage in a transaction
          await db.runTransaction(async (transaction) => {
            const couponRef = db.collection("coupons").doc(couponCode);
            const couponDoc = await transaction.get(couponRef);

            if (couponDoc.exists) {
              // Increment global usage count
              transaction.update(couponRef, {
                used_count: admin.firestore.FieldValue.increment(1)
              });

              // Track per-user usage
              const userUsageRef = db.collection("coupon_usage").doc(`${couponCode}_${userId}`);
              const userUsageDoc = await transaction.get(userUsageRef);

              if (userUsageDoc.exists) {
                transaction.update(userUsageRef, {
                  count: admin.firestore.FieldValue.increment(1),
                  last_used: new Date().toISOString()
                });
              } else {
                transaction.set(userUsageRef, {
                  userId,
                  couponCode,
                  count: 1,
                  first_used: new Date().toISOString(),
                  last_used: new Date().toISOString()
                });
              }

              console.log(`✅ Coupon ${couponCode} usage updated for user ${userId}`);
            }
          });
        }
      } catch (couponError) {
        console.error("Error updating coupon usage:", couponError);
        // Don't fail payment verification if coupon update fails
      }
    }

    console.log(`✅ Payment verified successfully for user ${userId}`);
    // Note: Firestore update should be done here in production
    // For now, just return success - frontend will handle membership update

    res.json({
      success: true,
      message: "Payment verified successfully",
      razorpay_order_id,
      razorpay_payment_id,
    });
  } catch (error) {
    console.error("Payment verification error:", error);
    res.status(500).json({ error: "Failed to verify payment" });
  }
});

// POST /razorpay-webhook route (optional but recommended for production)
app.post(
  "/razorpay-webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    try {
      const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

      if (!webhookSecret) {
        console.warn(
          "⚠️ RAZORPAY_WEBHOOK_SECRET not set; webhook cannot be verified"
        );
        return res.status(500).send("Webhook secret not configured");
      }

      const webhookSignature = req.headers["x-razorpay-signature"];

      // Verify webhook signature
      const crypto = await import("crypto");
      const hmac = crypto.createHmac("sha256", webhookSecret);
      hmac.update(JSON.stringify(req.body));
      const generatedSignature = hmac.digest("hex");

      if (generatedSignature !== webhookSignature) {
        console.error("Invalid webhook signature");
        return res.status(400).send("Invalid signature");
      }

      const event = req.body.event;
      const payload = req.body.payload.payment.entity;

      console.log(`📥 Webhook received: ${event}`);

      if (event === "payment.captured") {
        const userId = payload.notes?.userId;
        const orderId = payload.order_id;
        const paymentId = payload.id;

        console.log(`✅ Payment captured for user ${userId}, order ${orderId}`);
        // Note: Firestore update should be done here in production
        // This is a safety net in case frontend verification fails
      }

      res.status(200).send("Webhook processed");
    } catch (error) {
      console.error("Webhook error:", error);
      res.status(500).send("Webhook failed");
    }
  }
);

const PORT = process.env.PORT || 8080;

// Simple TTS endpoint using Google Cloud Text-to-Speech
try {
  // Check multiple locations for credentials:
  // 1. backend/credentials/ (local development)
  // 2. ../credentials/ (centralized credentials folder)
  // 3. GOOGLE_APPLICATION_CREDENTIALS env var (production)

  const credentialPaths = [
    path.join(__dirname, "credentials", "google-tts.service-account.json"),
    path.join(
      __dirname,
      "..",
      "credentials",
      "google-tts.service-account.json"
    ),
  ];

  let ttsClient = null;
  let foundPath = null;

  // Try each path
  for (const keyPath of credentialPaths) {
    if (fs.existsSync(keyPath)) {
      foundPath = keyPath;
      break;
    }
  }

  if (foundPath) {
    ttsClient = new textToSpeech.TextToSpeechClient({ keyFilename: foundPath });
    console.log("✅ Google TTS client initialized using", foundPath);
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    // Production: Use credentials from environment variable (Secret Manager, mounted volume, etc.)
    ttsClient = new textToSpeech.TextToSpeechClient();
    console.log(
      "✅ Google TTS client initialized from GOOGLE_APPLICATION_CREDENTIALS:",
      process.env.GOOGLE_APPLICATION_CREDENTIALS
    );
  } else if (process.env.GOOGLE_TTS_CREDENTIALS_JSON) {
    // Alternative: JSON content directly in environment variable (base64 encoded)
    try {
      const credentialsJson = Buffer.from(
        process.env.GOOGLE_TTS_CREDENTIALS_JSON,
        "base64"
      ).toString("utf-8");
      const credentials = JSON.parse(credentialsJson);
      ttsClient = new textToSpeech.TextToSpeechClient({ credentials });
      console.log(
        "✅ Google TTS client initialized from GOOGLE_TTS_CREDENTIALS_JSON env var"
      );
    } catch (error) {
      console.error(
        "❌ Failed to parse GOOGLE_TTS_CREDENTIALS_JSON:",
        error.message
      );
    }
  } else {
    // Try to use default service account (if running on GCP with proper permissions)
    try {
      ttsClient = new textToSpeech.TextToSpeechClient();
      console.log(
        "✅ Google TTS client initialized using default service account (GCP)"
      );
    } catch (error) {
      console.warn(
        "⚠️ Google TTS credentials not found; /tts endpoint will return 503"
      );
      console.warn("   Checked paths:", credentialPaths);
      console.warn(
        "   Tried GOOGLE_APPLICATION_CREDENTIALS:",
        process.env.GOOGLE_APPLICATION_CREDENTIALS || "not set"
      );
      console.warn(
        "   Note: For production, use Secret Manager or mount credentials file"
      );
    }
  }

  app.post("/tts", async (req, res) => {
    if (!ttsClient) {
      return res.status(503).json({ error: "TTS not configured on server" });
    }

    try {
      // Accept text, accentCode for STT-LLM-TTS pipeline, or persona for Gemini Live
      const {
        text,
        languageCode,
        audioEncoding = DEFAULT_AUDIO_ENCODING,
        persona,
        accentCode,
        voice: clientVoice,
      } = req.body;

      if (!text) return res.status(400).json({ error: "Missing text" });

      if (clientVoice) {
        console.warn(
          "Client provided a voice but server ignores client-side voice selection for security/consistency. clientVoice=",
          clientVoice
        );
      }

      let voiceNameToUse;
      let languageCodeToUse;
      let ssmlGender;

      // Priority: accentCode (for STT-LLM-TTS) > persona (for Gemini Live)
      if (accentCode && ACCENT_VOICES[accentCode]) {
        // Use accent-based voice for STT-LLM-TTS pipeline
        const accentVoice = ACCENT_VOICES[accentCode];
        voiceNameToUse = accentVoice.name;
        languageCodeToUse = accentCode;
        ssmlGender = accentVoice.gender;
        console.log(
          `[TTS] STT-LLM-TTS request. accentCode=${accentCode} using voice=${voiceNameToUse}`
        );
      } else if (persona) {
        // Use persona-based voice for Gemini Live
        voiceNameToUse = getVoiceForPersona(persona);
        languageCodeToUse = languageCode || DEFAULT_LANGUAGE_CODE;
        console.log(
          `[TTS] Persona request. persona=${persona} languageCode=${languageCodeToUse} using server voice=${voiceNameToUse}`
        );
      } else {
        // Fallback to default
        voiceNameToUse = getVoiceForPersona(null);
        languageCodeToUse = languageCode || DEFAULT_LANGUAGE_CODE;
        console.log(
          `[TTS] Default request. languageCode=${languageCodeToUse} using default voice=${voiceNameToUse}`
        );
      }

      const voiceConfig = ssmlGender
        ? { languageCode: languageCodeToUse, name: voiceNameToUse, ssmlGender }
        : { languageCode: languageCodeToUse, name: voiceNameToUse };

      const request = {
        input: { text },
        voice: voiceConfig,
        audioConfig: { audioEncoding },
      };

      const [response] = await ttsClient.synthesizeSpeech(request);

      // Return audio as base64 for JSON responses or binary for direct audio
      if (req.query.format === "binary") {
        res.set("Content-Type", "audio/mpeg");
        res.send(response.audioContent);
      } else {
        const audioBase64 = response.audioContent.toString("base64");
        res.json({ audioContent: audioBase64 });
      }
    } catch (err) {
      console.error("TTS error", err);
      res.status(500).json({ error: "TTS synthesis failed" });
    }
  });

  // Expose voices list for debugging / selection (server-side)
  app.get("/tts-voices", async (req, res) => {
    if (!ttsClient)
      return res.status(503).json({ error: "TTS not configured on server" });
    try {
      const languageCode = req.query.languageCode
        ? String(req.query.languageCode)
        : undefined;
      const [result] = await ttsClient.listVoices({ languageCode });
      const voices = (result.voices || []).map((v) => ({
        name: v.name,
        languageCodes: v.languageCodes,
        ssmlGender: v.ssmlGender,
        naturalSampleRateHertz: v.naturalSampleRateHertz,
      }));
      res.json({ voices });
    } catch (err) {
      console.error("Failed to list voices", err);
      res.status(500).json({ error: "Failed to list voices" });
    }
  });
} catch (err) {
  console.error("Failed to initialize TTS endpoint", err);
}

// ==========================================
// LEADERBOARD ENDPOINT
// ==========================================

/**
 * GET /api/leaderboard
 * Fetch leaderboard data (public view of users with XP)
 * Returns only public fields: firstName, avatar, gender, xp, level, weeklyXP
 * Query params:
 *   - type: 'alltime' | 'weekly' (default: 'alltime')
 *   - limit: number (default: 50, max: 100)
 */
app.get("/api/leaderboard", async (req, res) => {
  if (!db) {
    return res.status(503).json({ error: "Firestore not configured" });
  }

  try {
    const type = req.query.type === 'weekly' ? 'weekly' : 'alltime';
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);

    // Get the start of the current week (Sunday) as YYYY-MM-DD
    const getWeekStart = () => {
      const now = new Date();
      const dayOfWeek = now.getDay(); // 0 (Sunday) to 6 (Saturday)
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - dayOfWeek);
      weekStart.setHours(0, 0, 0, 0);
      return weekStart.toISOString().split('T')[0];
    };

    const currentWeekStart = getWeekStart();

    // Fetch all users with XP data
    const usersRef = db.collection('users');
    const snapshot = await usersRef.get();

    const users = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      // Only include users with XP data
      if (data.xp && typeof data.xp.total === 'number') {
        const weeklyXPData = data.weeklyXP || {};
        const weeklyXP = weeklyXPData[currentWeekStart] || 0;

        users.push({
          id: doc.id,
          firstName: data.firstName || data.name || 'User',
          avatar: data.avatar || null,
          gender: data.gender || null,
          level: data.xp.level || 1,
          totalXP: data.xp.total || 0,
          weeklyXP: weeklyXP,
        });
      }
    });

    // Sort based on type
    users.sort((a, b) => {
      if (type === 'weekly') {
        return b.weeklyXP - a.weeklyXP;
      } else {
        if (b.level !== a.level) {
          return b.level - a.level;
        }
        return b.totalXP - a.totalXP;
      }
    });

    // Assign ranks and limit results
    const rankedUsers = users.slice(0, limit).map((user, index) => ({
      ...user,
      rank: index + 1,
    }));

    console.log(`📊 Leaderboard request: type=${type}, returned ${rankedUsers.length} users`);

    res.json({
      users: rankedUsers,
      type,
      weekStart: currentWeekStart,
      totalUsers: users.length,
    });
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    res.status(500).json({ error: "Failed to fetch leaderboard" });
  }
});

// Health check endpoint for Cloud Run
app.get("/health", (req, res) => {
  res.status(200).send("OK");
});

// ============================================
// ChatGPT Plugin Routes
// ============================================

// Serve plugin manifest
app.get("/.well-known/ai-plugin.json", (req, res) => {
  const manifestPath = path.join(__dirname, ".well-known", "ai-plugin.json");
  if (fs.existsSync(manifestPath)) {
    res.setHeader("Content-Type", "application/json");
    res.sendFile(manifestPath);
  } else {
    res.status(404).json({ error: "Plugin manifest not found" });
  }
});

// Serve OpenAPI specification
app.get("/.well-known/openapi.yaml", (req, res) => {
  const openApiPath = path.join(__dirname, ".well-known", "openapi.yaml");
  if (fs.existsSync(openApiPath)) {
    res.setHeader("Content-Type", "text/yaml");
    res.sendFile(openApiPath);
  } else {
    res.status(404).json({ error: "OpenAPI specification not found" });
  }
});

app.listen(PORT, () => console.log(`✅ Backend running on port ${PORT}`));
