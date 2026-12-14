# CareerFit AI — Resume vs. JD Gap & Bullet Rewriter Agent

A modern, full-stack **AI Resume & Interview Co-Pilot** built with **React, TypeScript, Vite, Tailwind CSS**, and **Google Gemini API** (with a built-in **Smart Local NLP Engine** fallback so it works even offline or without an API key).

---

## Key Features

- **Analyzer Workspace**
  - Dual Resume & Job Description editors with `.txt` / `.md` file upload and live word counters.
  - **4 One-Click Portfolio Demos:** Frontend Intern, Data Analyst, Backend Engineer, and B2B Sales Associate.
- **ATS Match Report & Interactive Bullet Rewriter**
  - Animated SVG Match Score gauge (`0–100%`) and Executive Fit Assessment.
  - Matched vs. Missing keyword chips and a 3-step Priority Action Plan.
  - **Editable Before / After Bullet Rewriter:** Edit AI rewrites inline, copy individual bullets or all bullets at once, export as `.txt`, or print cleanly (`@media print`).
- **Targeted Interview Prep Scratchpad**
  - 3 role-specific interview questions (probing missing gaps and core stack) with STAR answer strategies and an interactive practice scratchpad.
- **Saved Analyses History**
  - Automatically stores past runs in `localStorage` to compare scores across multiple job applications.
- **Hybrid Serverless AI Architecture**
  - Calls **Google Gemini (`gemini-2.5-flash`)** securely via `/api/analyze` (Vite dev middleware locally, Vercel Serverless Functions in production) so API keys are never exposed in the browser bundle.
  - Seamlessly falls back to a deterministic **Smart Local NLP Engine** if no API key is configured.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS, Lucide React
- **AI & Serverless Backend:** Google Gemini REST API (`x-goog-api-key`), Vercel Serverless Functions (`api/analyze.js`, `api/health.js`), custom Vite dev API middleware
- **Local Persistence & Export:** `localStorage`, Browser `FileReader` API, `navigator.clipboard`, CSS `@media print`

---

## Project Structure

```text
01-resume-jd-agent/
├── api/
│   ├── analyze.js              # Vercel Serverless Function (Gemini API + JSON schema)
│   └── health.js               # Server health & Gemini key status endpoint
├── src/
│   ├── components/
│   │   ├── WorkspaceTab.tsx    # Resume/JD input, file upload & 1-click demos
│   │   ├── ReportTab.tsx       # Match gauge, skill chips, editable rewriter & print/export
│   │   ├── InterviewTab.tsx    # 3 targeted Qs + STAR practice scratchpad
│   │   └── HistoryTab.tsx      # Saved localStorage comparison history
│   ├── data/
│   │   └── presets.ts          # 4 built-in portfolio demo presets
│   ├── services/
│   │   ├── analyzerService.ts  # Unified API + fallback + localStorage history manager
│   │   └── localAnalyzer.ts    # Deterministic NLP skill matcher & bullet rewriter
│   ├── App.tsx
│   ├── types.ts
│   └── index.css               # Tailwind CSS + @media print rules
├── vite.config.ts              # Local dev /api/analyze & /api/health middleware
├── .env.example
└── package.json
```

---

