import axios from "axios";

interface Video {
    videoId: string;
    title: string;
    description: string;
    publishedAt: string;
    channelTitle: string;
}

interface RankedVideo {
    title: string;
    embedUrl: string;
    watchUrl: string;
    reason: string;
    score: string;
}

export async function fetchYouTubeVideos(keywordPhrases: string[]): Promise<Video[]> {
    const YT_KEY = process.env.YOUTUBE_API_KEY;
    if (!YT_KEY) throw new Error("Missing YouTube API key");

    // ...
    const results: Video[] = [];

    // Only query first 5 phrases
    for (const phrase of keywordPhrases.slice(0, 5)) {
        const response = await axios.get("https://www.googleapis.com/youtube/v3/search", {
            params: {
                part: "snippet",
                q: phrase,
                type: "video",
                maxResults: 5,
                key: YT_KEY,
            },
        });

        if (response.data?.items?.length) {
            response.data.items.forEach((item: any) => {
                if (item.id?.videoId) {
                    results.push({
                        videoId: item.id.videoId,
                        title: item.snippet.title,
                        description: item.snippet.description,
                        publishedAt: item.snippet.publishedAt,
                        channelTitle: item.snippet.channelTitle,
                    });
                }
            });
        }
    }

    // Remove duplicates by videoId
    const unique = Array.from(new Map(results.map(v => [v.videoId, v])).values());
    return unique;
}

export function rankVideos(videos: Video[], keywordPhrases: string[]): RankedVideo[] {
    if (!keywordPhrases.length) return [];

    const ranked = videos
        .map(v => {
            const text = (v.title + " " + v.description).toLowerCase();
            const relevance = keywordPhrases.reduce((acc, k) => acc + (text.includes(k.toLowerCase()) ? 1 : 0), 0);
            return { ...v, score: relevance / keywordPhrases.length };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);

    return ranked.map(v => ({
        title: v.title,
        embedUrl: `https://www.youtube.com/embed/${v.videoId}`,
        watchUrl: `https://www.youtube.com/watch?v=${v.videoId}`,
        reason: "Relevant to your query",
        score: v.score.toFixed(2),
    }));
}
