// src/NLP.ts
import { GoogleGenerativeAI } from "@google/generative-ai";

export interface NLPResult {
    intent: string;
    entities: string[];
    sentiment: string;
    keywordPhrases: string[];
    summary?: string;
}

// Initialize Gemini once
if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing in environment variables");
}
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

export async function analyzeWithGemini(message: string): Promise<NLPResult> {
    const prompt = `
You are an NLP module for a YouTube recommender chatbot. Analyze the user's message and extract structured data.

User message: "${message}"

Return a valid JSON object with these fields:
{
  "intent": string,
  "entities": string[],
  "sentiment": string,
  "keywordPhrases": string[],
  "summary": string
}
`;

    try {
        // Pass the prompt as a string directly
        const result = await model.generateContent(prompt);

        // Strip possible ```json wrapper
        const text = result.response.text().replace(/```json|```/g, "").trim();

        return JSON.parse(text);
    } catch (err) {
        console.warn("⚠️ Failed to parse Gemini response:", err);
        return {
            intent: "unknown",
            entities: [],
            sentiment: "neutral",
            keywordPhrases: ["general video"],
        };
    }
}
