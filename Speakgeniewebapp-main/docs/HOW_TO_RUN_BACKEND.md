# How to Run the Backend Server

## Problem
You're getting a "Failed to fetch" error because the backend server is not running. The frontend is trying to connect to `http://localhost:8080/api/gemini-generate` but the server isn't started.

## Quick Start

### Step 1: Install Backend Dependencies

Open a terminal in the project root and run:

```powershell
cd backend
npm install
```

### Step 2: Set Up Environment Variables

Create a `.env.local` file in the `backend/` directory with your Gemini API key:

```powershell
# In backend/ directory
New-Item -Path .env.local -ItemType File
```

Add this content to `backend/.env.local`:

```
GEMINI_API_KEY=your_gemini_api_key_here
PORT=8080
```

**To get your Gemini API key:**
1. Go to https://makersuite.google.com/app/apikey
2. Create a new API key
3. Copy it and paste it in the `.env.local` file

### Step 3: Start the Backend Server

```powershell
# From backend/ directory
node server.js
```

Or from the project root:

```powershell
npm run dev:backend
```

You should see:
```
✅ Gemini AI client initialized
✅ Backend running on port 8080
```

### Step 4: Keep the Backend Running

**Important:** Keep the backend server running in a separate terminal window while you use the frontend.

## Running Both Frontend and Backend

You can run both in separate terminals:

**Terminal 1 - Backend:**
```powershell
cd backend
node server.js
```

**Terminal 2 - Frontend:**
```powershell
npm run dev
```

Or use the concurrent script (if configured):
```powershell
npm run dev:all
```

## Troubleshooting

### "GEMINI_API_KEY not set" warning
- Make sure `backend/.env.local` exists and contains `GEMINI_API_KEY=your_key`
- The file should be in the `backend/` directory, not the root

### "Port already in use" error
- Another process is using port 8080
- Change the port in `backend/.env.local`: `PORT=8081`
- Update frontend `.env.local`: `VITE_BACKEND_URL=http://localhost:8081`

### "Cannot find module" errors
- Run `npm install` in the `backend/` directory
- Make sure you're using Node.js 18+ (check with `node --version`)

### Still getting "Failed to fetch"
- Verify backend is running (check terminal for "✅ Backend running on port 8080")
- Check that `VITE_BACKEND_URL` in frontend `.env.local` matches the backend port
- Default is `http://localhost:8080`

## Required Environment Variables

**Backend (`backend/.env.local`):**
- `GEMINI_API_KEY` - Required for Gemini API proxy endpoint
- `PORT` - Optional, defaults to 8080
- `RAZORPAY_KEY_ID` - Optional, only needed for payments
- `RAZORPAY_KEY_SECRET` - Optional, only needed for payments

**Frontend (`.env.local` in root):**
- `VITE_BACKEND_URL` - Should be `http://localhost:8080` for local development

