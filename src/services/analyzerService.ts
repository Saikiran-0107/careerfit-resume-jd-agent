import { AnalysisResult, SavedAnalysis } from '../types';
import { runLocalAnalysis } from './localAnalyzer';

const HISTORY_STORAGE_KEY = 'careerfit_resume_history_v1';

export interface HealthInfo {
  ok: boolean;
  geminiConfigured: boolean;
  model: string;
}

export const analyzerService = {
  async checkHealth(): Promise<HealthInfo> {
    try {
      const res = await fetch('/api/health');
      if (!res.ok) throw new Error('Offline');
      return (await res.json()) as HealthInfo;
    } catch {
      return {
        ok: true,
        geminiConfigured: false,
        model: 'Local NLP Engine',
      };
    }
  },

  async analyze(
    resumeText: string,
    jdText: string,
    optionalApiKey?: string
  ): Promise<AnalysisResult> {
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeText,
          jdText,
          apiKey: optionalApiKey?.trim() || '',
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as AnalysisResult & {
          fallbackRecommended?: boolean;
          reason?: string;
        };

        if (!data.fallbackRecommended) {
          return data;
        }

        const local = runLocalAnalysis(resumeText, jdText);
        if (optionalApiKey?.trim() || (data.reason && !data.reason.includes('No Gemini API key'))) {
          local.notice = `Gemini API fallback triggered (${data.reason}). Showing Smart Local NLP Engine analysis.`;
        }
        return local;
      }

      if (res.status === 400) {
        const err = (await res.json()) as { error?: string };
        throw new Error(err.error || 'Please provide longer resume and job description text.');
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes('at least 30 characters')) {
        throw err;
      }
      // Static preview or network unavailable -> run local engine seamlessly
    }

    return runLocalAnalysis(resumeText, jdText);
  },

  loadHistory(): SavedAnalysis[] {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw) as SavedAnalysis[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveToHistory(entry: Omit<SavedAnalysis, 'id' | 'createdAt'>): SavedAnalysis[] {
    const current = this.loadHistory();
    const created: SavedAnalysis = {
      id: `ana-${Date.now()}`,
      createdAt: new Date().toISOString(),
      ...entry,
    };
    const next = [created, ...current].slice(0, 15);
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
    return next;
  },

  deleteFromHistory(id: string): SavedAnalysis[] {
    const next = this.loadHistory().filter((item) => item.id !== id);
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
    return next;
  },

  clearHistory(): SavedAnalysis[] {
    localStorage.removeItem(HISTORY_STORAGE_KEY);
    return [];
  },
};
