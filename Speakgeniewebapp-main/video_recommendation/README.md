# YouTube AI Video Recommender

A Node.js + TypeScript web application that uses Google Gemini AI to analyze user messages and provide intelligent YouTube video recommendations based on user intent, sentiment, and extracted keywords.

## Features

- 🤖 **AI-Powered Analysis**: Uses Google Gemini 2.5 Flash model to analyze user messages
- 📊 **Structured Data Extraction**: Extracts intent, entities, sentiment, and keyword phrases from natural language
- 🎥 **YouTube Video Recommendations**: Fetches relevant videos via YouTube Data API v3
- 🎯 **Smart Ranking**: Ranks videos based on keyword relevance and relevance scoring
- 🔌 **RESTful API**: Simple Express.js endpoints for analysis and recommendations
- ⚡ **TypeScript**: Fully typed codebase for better developer experience

## Technologies

- **Node.js** & **TypeScript**
- **Express.js** - Web server framework
- **Google Gemini AI** (`@google/generative-ai`) - Natural language processing
- **YouTube Data API v3** - Video fetching and search
- **Axios** - HTTP client for API requests
- **dotenv** - Environment variable management

## Prerequisites

- Node.js (v16 or higher recommended)
- npm or yarn
- Google Gemini API key
- YouTube Data API v3 key

## Setup

1. **Clone the repository**
   ```bash
   git clone <repo_url>
   cd Speakgeniewebapp/video_recommendation
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   YOUTUBE_API_KEY=your_youtube_api_key_here
   PORT=3000
   ```

4. **Build the project**
   ```bash
   npm run build
   ```

5. **Start the server**
   ```bash
   # Production
   npm start
   
   # Development (with auto-reload)
   npm run dev
   ```

The server will start on `http://localhost:3000` (or the port specified in your `.env` file).

## API Endpoints

### POST `/analyze`
Analyzes a user message using Gemini AI and returns structured NLP data.

**Request:**
```json
{
  "message": "I want to learn how to cook pasta"
}
```

**Response:**
```json
{
  "intent": "learn",
  "entities": ["pasta", "cooking"],
  "sentiment": "positive",
  "keywordPhrases": ["cook pasta", "learn cooking", "pasta recipe"],
  "summary": "User wants to learn how to cook pasta"
}
```

### POST `/recommend`
Analyzes a user message and returns YouTube video recommendations.

**Request:**
```json
{
  "message": "Show me tutorials on machine learning"
}
```

**Response:**
```json
{
  "query": "Show me tutorials on machine learning",
  "intent": "search_tutorials",
  "sentiment": "neutral",
  "recommendations": [
    {
      "title": "Machine Learning Tutorial for Beginners",
      "embedUrl": "https://www.youtube.com/embed/VIDEO_ID",
      "watchUrl": "https://www.youtube.com/watch?v=VIDEO_ID",
      "reason": "Relevant to your query",
      "score": "0.85"
    }
  ]
}
```

### GET `/_health`
Health check endpoint.

**Response:**
```json
{
  "ok": true
}
```

## Project Structure

```
video_recommendation/
├── src/
│   ├── App.ts          # Express server and API endpoints
│   ├── NLP.ts          # Gemini AI integration and NLP analysis
│   └── Youtube.ts      # YouTube API integration and video ranking
├── dist/               # Compiled JavaScript (generated)
├── node_modules/       # Dependencies
├── package.json        # Project dependencies and scripts
├── tsconfig.json       # TypeScript configuration
└── README.md           # This file
```