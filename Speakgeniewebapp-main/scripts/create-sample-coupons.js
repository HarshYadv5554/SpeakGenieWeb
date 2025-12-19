/**
 * Automated script to create sample coupons in Firestore
 * 
 * Usage:
 *   node scripts/create-sample-coupons.js
 * 
 * This script will:
 * - Initialize Firebase Admin SDK
 * - Create sample coupon documents in Firestore
 * - Skip coupons that already exist
 */

import admin from 'firebase-admin';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Sample Coupon 1: WELCOME20 - 20% off with ₹300 cap
const WELCOME20 = {
  type: "percent",
  value: 20,
  max_discount: 300,
  min_order_amount: 500,
  starts_at: "2025-12-01T00:00:00Z",
  ends_at: "2026-01-31T23:59:59Z",
  usage_limit_total: 500,
  usage_limit_per_user: 1,
  used_count: 0,
  active: true,
  metadata: {
    notes: "20% off for new users"
  }
};

// Sample Coupon 2: FLAT100 - ₹100 flat discount
const FLAT100 = {
  type: "fixed",
  value: 100,
  min_order_amount: 500,
  starts_at: "2025-12-01T00:00:00Z",
  ends_at: "2025-12-31T23:59:59Z",
  usage_limit_total: 1000,
  usage_limit_per_user: 2,
  used_count: 0,
  active: true,
  metadata: {
    notes: "₹100 off on all plans"
  }
};

// Sample Coupon 3: FIRST50 - ₹50 off first purchase
const FIRST50 = {
  type: "fixed",
  value: 50,
  starts_at: "2025-01-01T00:00:00Z",
  ends_at: "2025-12-31T23:59:59Z",
  usage_limit_per_user: 1,
  used_count: 0,
  active: true,
  metadata: {
    notes: "₹50 off for first purchase"
  }
};

// Sample Coupon 4: ANNUAL500 - ₹500 off annual plan only
const ANNUAL500 = {
  type: "fixed",
  value: 500,
  min_order_amount: 2000,
  starts_at: "2025-12-01T00:00:00Z",
  ends_at: "2026-03-31T23:59:59Z",
  usage_limit_total: 200,
  usage_limit_per_user: 1,
  used_count: 0,
  active: true,
  metadata: {
    notes: "₹500 off on annual plan"
  }
};

// Sample Coupon 5: NEWYEAR30 - 30% off New Year special
const NEWYEAR30 = {
  type: "percent",
  value: 30,
  max_discount: 600,
  starts_at: "2025-12-25T00:00:00Z",
  ends_at: "2026-01-05T23:59:59Z",
  usage_limit_total: 300,
  usage_limit_per_user: 1,
  used_count: 0,
  active: true,
  metadata: {
    notes: "New Year Special - 30% off!"
  }
};
const CHRITSTMAS100 = {
  type: "percent",
  value: 100,
  min_order_amount: 0,
  starts_at: "2025-12-14T00:00:00Z",
  ends_at: "2026-03-31T23:59:59Z",
  usage_limit_total: 2,
  usage_limit_per_user: 1,
  used_count: 0,
  active: true,
  metadata: {
    notes: "Premium Plan Free Coupon"
  }
};

// Initialize Firebase Admin SDK
let db = null;

try {
  // Try to load service account from credentials folder
  const serviceAccountPath = join(__dirname, '..', 'credentials', 'google-tts.service-account.json');
  const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf8'));
  
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
  
  db = admin.firestore();
  console.log('✅ Firebase Admin initialized\n');
} catch (err) {
  console.error('❌ Failed to initialize Firebase Admin:', err.message);
  console.error('   Make sure credentials/google-tts.service-account.json exists');
  process.exit(1);
}

// Main function to create coupons
async function createCoupons() {
  const coupons = {
    WELCOME20,
    FLAT100,
    FIRST50,
    ANNUAL500,
    NEWYEAR30,
    CHRITSTMAS100
  };

  console.log('🎫 Creating sample coupons in Firestore...\n');

  let created = 0;
  let skipped = 0;

  for (const [code, data] of Object.entries(coupons)) {
    try {
      const couponRef = db.collection('coupons').doc(code);
      const couponDoc = await couponRef.get();

      if (couponDoc.exists) {
        console.log(`⏭️  Skipped ${code} (already exists)`);
        skipped++;
      } else {
        await couponRef.set(data);
        console.log(`✅ Created ${code}: ${data.metadata.notes}`);
        created++;
      }
    } catch (error) {
      console.error(`❌ Error creating ${code}:`, error.message);
    }
  }

  console.log('\n📊 Summary:');
  console.log(`   ✅ Created: ${created} coupons`);
  console.log(`   ⏭️  Skipped: ${skipped} coupons (already exist)`);
  console.log(`   📝 Total: ${Object.keys(coupons).length} coupons\n`);

  console.log('🎉 Done! Check your Firestore console:');
  console.log('   https://console.firebase.google.com/project/gen-lang-client-0562683658/firestore\n');
}

// Run the script
createCoupons()
  .then(() => {
    console.log('✨ Script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Script failed:', error);
    process.exit(1);
  });
