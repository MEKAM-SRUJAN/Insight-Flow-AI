# InsightFlow AI

An AI-powered analytics platform built with the **MERN Stack** + **Python FastAPI** analytics microservice. Works both as a **full-stack cloud app** (React + Node/Express + MongoDB + FastAPI + OpenAI/Gemini) and as a **zero-config interactive browser app** on Vercel.

## Features
- **Upload & Profile Datasets** — Drag-and-drop CSV, TSV, JSON, and Excel (via FastAPI) files with instant schema profiling, missing-value audits, and searchable tables.
- **Interactive Dashboards** — Dynamic Chart.js trend lines, segment comparison bars, category share doughnuts, and Pearson correlation bars with metric/dimension selectors.
- **AI Data Assistant** — Chat with your data using OpenAI, Google Gemini, or the built-in deterministic statistical analyzer, complete with Markdown tables, suggested prompts, and copyable insights.
- **Sample Datasets Included** — Instantly explore *SaaS Revenue & Growth 2026*, *E-Commerce Sales Performance*, and *Marketing Campaign ROI*.
- **Authentication & Themes** — JWT-based authentication with dark/light glassmorphic UI powered by Tailwind CSS v4 and Framer Motion.

## Tech Stack
| Layer | Technology |
|---|---|
| Frontend | React 19 (Vite 8), Tailwind CSS v4, Chart.js, Framer Motion, React Markdown |
| Backend | Node.js, Express 5, MongoDB, Mongoose 9, JWT, Multer |
| AI | OpenAI API / Google Gemini API (+ statistical fallback analyzer) |
| Analytics | Python 3.11, FastAPI, Pandas, NumPy, OpenPyXL |

## Project Structure
```
Insight-Flow-AI/
├── client/          # React + Vite frontend (deployable to Vercel)
├── server/          # Node.js + Express API
├── python-service/  # FastAPI + Pandas analytics microservice
├── vercel.json      # Vercel build & SPA rewrite config
└── render.yaml      # Render blueprint for server + python-service
```

## Local Development

### 1. Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```

### 2. Backend (`server/`)
```bash
cd server
cp .env.example .env   # Fill in MONGO_URI, JWT_SECRET, OPENAI_API_KEY / GEMINI_API_KEY
npm install
npm run dev
```

### 3. Python Analytics Service (`python-service/`)
```bash
cd python-service
python -m venv venv
venv\Scripts\activate  # On macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn app:app --port 8000 --reload
```

## Deployment

### Frontend on Vercel
1. Import `https://github.com/MEKAM-SRUJAN/Insight-Flow-AI` on [Vercel](https://vercel.com/new) (or deploy via `npx vercel --prod`).
2. Root `vercel.json` automatically builds `client/dist` with SPA routing.
3. Optional: Set `VITE_API_URL` to your deployed backend URL (e.g. from Render) to enable persistent MongoDB accounts and server-side AI. Without `VITE_API_URL`, the app runs in full **Interactive Local AI Mode** directly in the browser.

### Backend + Python Service on Render
1. Connect the repository on [Render](https://render.com) using `render.yaml`.
2. Add `MONGO_URI`, `OPENAI_API_KEY` (or `GEMINI_API_KEY`), and `CLIENT_URL` (your Vercel URL).

## Author
**Srujan Mekam** — [GitHub](https://github.com/MEKAM-SRUJAN)
