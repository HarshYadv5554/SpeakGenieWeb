import dotenv from "dotenv";
dotenv.config();

import express, { Request, Response } from "express";
import bodyParser from "body-parser";
import { analyzeWithGemini } from "./NLP";
import { fetchYouTubeVideos, rankVideos } from "./Youtube";

const app = express();
app.use(bodyParser.json());

app.post("/analyze", async (req: Request, res: Response) => {
    try {
        const { message } = req.body;
        if (!message) return res.status(400).json({ error: "message required" });

        const result = await analyzeWithGemini(message);
        res.json(result);
    } catch (err: any) {
        console.error(err);
        res.status(500).json({ error: "Gemini NLP failed" });
    }
});

app.post("/recommend", async (req: Request, res: Response) => {
    try {
        const { message } = req.body;
        if (!message) return res.status(400).json({ error: "message required" });

        const nlp = await analyzeWithGemini(message);
        const videos = await fetchYouTubeVideos(nlp.keywordPhrases);
        const ranked = rankVideos(videos, nlp.keywordPhrases);

        res.json({
            query: message,
            intent: nlp.intent,
            sentiment: nlp.sentiment,
            recommendations: ranked,
        });
    } catch (err: any) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch recommendations" });
    }
});

app.get("/_health", (_req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
