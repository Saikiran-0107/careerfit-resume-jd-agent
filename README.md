# CareerFit AI — Resume vs. JD Gap & Bullet Rewriter

A modern **React + Vite + TypeScript + Tailwind CSS** AI Agent web application that analyzes a resume against a target job description, scores ATS skill alignment, rewrites weak bullet points with inline editing, and prepares targeted STAR interview questions.

## Features
- **SaaS Multi-Tab Interface:** Analyzer Workspace, Match Report & Rewriter, Interview Prep Scratchpad, and Saved History (`localStorage`).
- **Dual-Mode AI Engine:**
  - **Gemini API Mode** via secure backend dev middleware (`vite.config.ts`) & Vercel Serverless Functions (`api/analyze.js`).
  - **Smart Local NLP Engine Fallback** works offline or without an API key.
- **1-Click Portfolio Presets:** Frontend Intern, Data Analyst, Backend Engineer, and B2B Sales Associate, plus `.txt/.md` resume upload.
- **Editable Bullet Rewriter & Print/Export:** Edit rewrites inline, copy individual/all bullets, export `.txt`, or print cleanly via `@media print`.

## Run Locally in VS Code
```powershell
cd C:\Users\saiki\.gemini\antigravity\scratch\ai-agents-portfolio\01-resume-jd-agent
npm install
npm run dev
```
Open `http://localhost:5173`. It automatically reads `GEMINI_API_KEY` from `.env` or `../.env`.

## Deploy Live on Vercel (Free Tier)
1. Push `01-resume-jd-agent` to GitHub (`.env` is gitignored).
2. Import the repository on Vercel and add `GEMINI_API_KEY` in **Environment Variables**.
3. Deploy — `api/analyze.js` and `api/health.js` run automatically as serverless endpoints!
