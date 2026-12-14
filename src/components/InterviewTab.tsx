import React, { useState } from 'react';
import { Check, Copy, Lightbulb, MessageSquare } from 'lucide-react';
import { AnalysisResult } from '../types';

interface InterviewTabProps {
  result: AnalysisResult | null;
  onGoToWorkspace: () => void;
}

export const InterviewTab: React.FC<InterviewTabProps> = ({ result, onGoToWorkspace }) => {
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  if (!result) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
        <MessageSquare className="w-10 h-10 text-indigo-600 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900">Run an Analysis First</h2>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          Once you analyze a resume against a job description, the agent generates 3 targeted interview questions based on your gaps and stack.
        </p>
        <button
          type="button"
          onClick={onGoToWorkspace}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
        >
          Go to Analyzer Workspace
        </button>
      </div>
    );
  }

  const handleCopy = async (idx: number) => {
    const q = result.interviewQuestions[idx];
    const draft = notes[idx] || '';
    const text = `Question: ${q.question}\nMy Answer Draft:\n${draft}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1400);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Targeted Interview Prep</h2>
        <p className="text-sm text-slate-500">
          Questions tailored to your matched stack and missing skills — draft your STAR answers below
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5">
        {result.interviewQuestions.map((q, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                Q{idx + 1} • {q.focus}
              </span>
              <button
                type="button"
                onClick={() => handleCopy(idx)}
                className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-600 flex items-center gap-1"
              >
                {copiedIdx === idx ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Q&amp;A
                  </>
                )}
              </button>
            </div>

            <h3 className="text-base font-bold text-slate-900">{q.question}</h3>

            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-950">
              <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                <strong>Answer Strategy:</strong> {q.tip}
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5">
                Your STAR Practice Scratchpad
              </label>
              <textarea
                rows={3}
                value={notes[idx] || ''}
                onChange={(e) => setNotes((prev) => ({ ...prev, [idx]: e.target.value }))}
                placeholder="Draft your Situation, Task, Action, Result talking points here..."
                className="w-full p-3 text-sm border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
