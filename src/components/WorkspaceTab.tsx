import React from 'react';
import { Briefcase, FileText, RotateCcw, Sparkles, Upload } from 'lucide-react';
import { PRESET_CASES } from '../data/presets';

interface WorkspaceTabProps {
  roleTitle: string;
  resumeText: string;
  jdText: string;
  analyzing: boolean;
  error: string;
  onRoleTitleChange: (val: string) => void;
  onResumeChange: (val: string) => void;
  onJdChange: (val: string) => void;
  onSelectPreset: (presetId: string) => void;
  onReset: () => void;
  onAnalyze: () => void;
}

export const WorkspaceTab: React.FC<WorkspaceTabProps> = ({
  roleTitle,
  resumeText,
  jdText,
  analyzing,
  error,
  onRoleTitleChange,
  onResumeChange,
  onJdChange,
  onSelectPreset,
  onReset,
  onAnalyze,
}) => {
  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setter(String(reader.result || ''));
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const countWords = (text: string) =>
    text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Resume vs. Job Description Analyzer</h2>
          <p className="text-sm text-slate-500">
            Paste your resume &amp; target job posting to score ATS fit, upgrade bullets, and prep for interviews
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-semibold flex items-center gap-2 self-start sm:self-auto"
        >
          <RotateCcw className="w-4 h-4" />
          Reset Inputs
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-slate-500 mr-1">
            1-Click Portfolio Demos:
          </span>
          {PRESET_CASES.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset.id)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 text-slate-700 transition"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="pt-2 border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
            Target Role / Label (Saved to History)
          </label>
          <div className="relative max-w-md">
            <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={roleTitle}
              onChange={(e) => onRoleTitleChange(e.target.value)}
              placeholder="e.g., Frontend Developer Intern"
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              <h3 className="text-base font-bold text-slate-900">1. Candidate Resume</h3>
            </div>
            <div className="flex items-center gap-3">
              <label className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition">
                <Upload className="w-3.5 h-3.5" />
                Upload .txt/.md
                <input
                  type="file"
                  accept=".txt,.md,.text"
                  onChange={(e) => handleFileUpload(e, onResumeChange)}
                  className="hidden"
                />
              </label>
              <span className="text-xs text-slate-500">{countWords(resumeText)} words</span>
            </div>
          </div>

          <textarea
            rows={13}
            value={resumeText}
            onChange={(e) => onResumeChange(e.target.value)}
            placeholder="Paste resume text here (include skills and experience/project bullet lines starting with - or *)..."
            className="w-full p-3.5 text-sm border border-slate-300 rounded-xl bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
          />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-indigo-600" />
              <h3 className="text-base font-bold text-slate-900">2. Target Job Description</h3>
            </div>
            <div className="flex items-center gap-3">
              <label className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition">
                <Upload className="w-3.5 h-3.5" />
                Upload .txt/.md
                <input
                  type="file"
                  accept=".txt,.md,.text"
                  onChange={(e) => handleFileUpload(e, onJdChange)}
                  className="hidden"
                />
              </label>
              <span className="text-xs text-slate-500">{countWords(jdText)} words</span>
            </div>
          </div>

          <textarea
            rows={13}
            value={jdText}
            onChange={(e) => onJdChange(e.target.value)}
            placeholder="Paste the target internship or full-time job description here..."
            className="w-full p-3.5 text-sm border border-slate-300 rounded-xl bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
          />
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
          {error}
        </div>
      )}

      <div className="flex justify-center">
        <button
          type="button"
          onClick={onAnalyze}
          disabled={analyzing}
          className="px-7 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm sm:text-base font-bold shadow-md shadow-indigo-600/20 flex items-center gap-2.5 transition"
        >
          <Sparkles className="w-5 h-5" />
          {analyzing ? 'Analyzing with AI Agent...' : 'Analyze Resume Fit & Rewrite Bullets'}
        </button>
      </div>
    </div>
  );
};
