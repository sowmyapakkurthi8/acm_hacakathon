# EcoAssist AI — Intelligent Environmental Awareness & Recommendation System

EcoAssist AI is a sustainability-focused web application built for **AI for Sustainability**. It helps students, households, and communities ask environmental questions, understand science-backed causes and uncertainties, save practical eco-friendly actions, and connect everyday habits to the **United Nations Sustainable Development Goals (SDGs)**.

## Key Features

- **Environmental AI Assistant**: Multiline chatbot covering climate change, air pollution, water conservation, renewable energy, waste management, deforestation, biodiversity, and sustainable agriculture.
- **Personalized Recommendation Cards**: Save actionable suggestions from any answer directly to your personal **Action Plan** checklist (persisted in `localStorage`) with Markdown export.
- **UN SDG Mapping**: Identifies relevant UN SDGs with official goal numbers, titles, colors, and explanations, plus an interactive **UN SDGs Explorer** covering all 17 goals.
- **Unknown Query & Uncertainty Handling**: Politely declines out-of-domain questions instead of fabricating unrelated answers, and clearly flags regional or scientific uncertainty.
- **Conversation History**: Search, reopen, create, and delete saved chats locally via `localStorage`.
- **Decoupled Backend Architecture**: Includes a built-in Express + Gemini backend (`server.ts`) and can connect directly to an external Python **Flask** or **FastAPI** server.
- **Clearly Labelled Demonstration Mode**: Lets reviewers explore all 8 sustainability topics and out-of-domain handling offline whenever the live API key or external backend is unavailable.

## Running Locally

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Set the required server-side key in `.env`:
```env
GEMINI_API_KEY="your-gemini-api-key"
```

### 3. Start the development server
This launches the Express API (`/api/chat` and `/api/health`) alongside Vite on port `3000`:
```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### 4. Production build
```bash
npm run build
npm start
```

## Connecting an External Python Backend (Flask / FastAPI)

The frontend communicates through a single configurable service file: `src/services/ecoApi.ts`.

You can point the app to a teammate's external backend in either of two ways:
1. **Environment variable**: Set `VITE_API_BASE_URL="http://localhost:8000"` in `.env` (or Netlify environment settings) and rebuild.
2. **In-app settings**: Open **API & Backend** from the sidebar, paste the backend URL, and click **Save URL** and **Test connection**.

### Required API Endpoints

#### `GET /api/health`
Optional health check used by the **Test connection** button:
```json
{
  "status": "ok",
  "service": "EcoAssist FastAPI",
  "gemini_configured": true
}
```

#### `POST /api/chat`
Request body:
```json
{
  "message": "How can I save water?",
  "conversation_id": "conv_123"
}
```

Expected response body:
```json
{
  "answer": "You can save water by...",
  "recommendations": [
    "Fix leaking taps promptly",
    "Reuse clean vegetable rinse water for plants"
  ],
  "sdgs": [
    {
      "id": 6,
      "title": "Clean Water and Sanitation",
      "reason": "Reduces avoidable freshwater demand."
    }
  ],
  "sources": [],
  "is_unknown": false,
  "topic": "Water Conservation",
  "uncertainty_note": ""
}
```

Make sure your external backend enables CORS for your frontend origin and stores `GEMINI_API_KEY` only in server-side environment variables—never in frontend code.

## Deploying to Netlify

A `netlify.toml` file is included for one-step static frontend deployment:

1. Push this repository to GitHub/GitLab.
2. Create a new site on Netlify linked to your repository (build command `npm run build`, publish directory `dist`).
3. If using an external deployed Flask/FastAPI backend (Render, Railway, Cloud Run, etc.), add `VITE_API_BASE_URL` in Netlify **Site settings → Environment variables** with your HTTPS backend URL.
4. Trigger a redeploy. If no backend URL is provided on a static host, users can switch to the clearly labelled **Demonstration Mode** inside **API & Backend**.

## Security Notes

- `GEMINI_API_KEY` is read strictly on the server (`server.ts`) and never bundled into client code or requested via UI inputs.
- User prompts and AI responses are rendered safely as React elements without raw HTML injection.
- External source links and backend base URLs are validated to allow only `http:` and `https:` schemes.
