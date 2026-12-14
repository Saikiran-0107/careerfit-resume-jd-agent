import React, { useEffect, useState } from 'react';
import {
  FileCheck2,
  History,
  KeyRound,
  MessageSquare,
  Sparkles,
  Target,
} from 'lucide-react';
import { HistoryTab } from './components/HistoryTab';
import { InterviewTab } from './components/InterviewTab';
import { ReportTab } from './components/ReportTab';
import { WorkspaceTab } from './components/WorkspaceTab';
import { PRESET_CASES } from './data/presets';
import { analyzerService, HealthInfo } from './services/analyzerService';
import { AnalysisResult, SavedAnalysis, TabKey } from './types';

export const App: React.FC = () => {
  const defaultPreset = PRESET_CASES[0];

  const [activeTab, setActiveTab] = useState<TabKey>('workspace');
  const [roleTitle, setRoleTitle] = useState<string>(defaultPreset.roleTitle);
  const [resumeText, setResumeText] = useState<string>(defaultPreset.resume);
  const [jdText, setJdText] = useState<string>(defaultPreset.jd);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<SavedAnalysis[]>(() => analyzerService.loadHistory());

  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [health, setHealth] = useState<HealthInfo>({
    ok: true,
    geminiConfigured: false,
    model: 'Local NLP Engine',
  });

  const [showKeyDrawer, setShowKeyDrawer] = useState<boolean>(false);
  const [optionalApiKey, setOptionalApiKey] = useState<string>('');

  useEffect(() => {
    analyzerService.checkHealth().then(setHealth);
  }, []);

  const handleSelectPreset = (presetId: string) => {
    const found = PRESET_CASES.find((p) => p.id === presetId);
    if (!found) return;
    setRoleTitle(found.roleTitle);
    setResumeText(found.resume);
    setJdText(found.jd);
    setError('');
  };

  const handleReset = () => {
    setRoleTitle('');
    setResumeText('');
    setJdText('');
    setError('');
  };

  const handleAnalyze = async () => {
    setError('');
    if (resumeText.trim().length < 30 || jdText.trim().length < 30) {
      setError('Please enter both a resume and a job description (at least 30 characters each).');
      return;
    }

    setAnalyzing(true);
    try {
      const nextResult = await analyzerService.analyze(resumeText, jdText, optionalApiKey);
      setResult(nextResult);
      const updatedHistory = analyzerService.saveToHistory({
        roleTitle: roleTitle.trim() || 'Target Role',
        resumeText,
        jdText,
        result: nextResult,
      });
      setHistory(updatedHistory);
      setActiveTab('report');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleLoadEntry = (entry: SavedAnalysis) => {
    setRoleTitle(entry.roleTitle);
    setResumeText(entry.resumeText);
    setJdText(entry.jdText);
    setResult(entry.result);
    setActiveTab('report');
  };

  const navItems: {
    key: TabKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { key: 'workspace', label: 'Analyzer Workspace', icon: Sparkles },
    { key: 'report', label: 'Match Report & Rewriter', icon: FileCheck2 },
    { key: 'interview', label: 'Interview Prep', icon: MessageSquare },
    { key: 'history', label: `Saved History (${history.length})`, icon: History },
  ];

  const isGeminiReady = health.geminiConfigured || Boolean(optionalApiKey.trim());

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="no-print bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm sm:text-base">
                  CareerFit AI
                </span>
                <span
                  className={`hidden sm:inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                    isGeminiReady
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {isGeminiReady ? `Gemini Ready (${health.model})` : 'Smart Local NLP Engine'}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Resume vs. JD Gap Analyzer, Bullet Rewriter &amp; Interview Co-Pilot
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowKeyDrawer((v) => !v)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <KeyRound className="w-3.5 h-3.5 text-indigo-600" />
            <span>API Key (Optional)</span>
          </button>
        </div>

        {showKeyDrawer && (
          <div className="bg-slate-50 border-t border-slate-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center gap-2.5">
              <span className="text-xs text-slate-600 font-medium">
                Optional Gemini API key (session-only; overrides server .env):
              </span>
              <div className="flex flex-1 max-w-md gap-2">
                <input
                  type="password"
                  value={optionalApiKey}
                  onChange={(e) => setOptionalApiKey(e.target.value)}
                  placeholder="Paste Gemini API key..."
                  className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {optionalApiKey && (
                  <button
                    type="button"
                    onClick={() => setOptionalApiKey('')}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-600"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        <nav className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto border-t border-slate-100">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`flex items-center gap-2 px-3.5 py-3 text-xs sm:text-sm font-semibold border-b-2 whitespace-nowrap transition ${
                  active
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'workspace' && (
          <WorkspaceTab
            roleTitle={roleTitle}
            resumeText={resumeText}
            jdText={jdText}
            analyzing={analyzing}
            error={error}
            onRoleTitleChange={setRoleTitle}
            onResumeChange={setResumeText}
            onJdChange={setJdText}
            onSelectPreset={handleSelectPreset}
            onReset={handleReset}
            onAnalyze={handleAnalyze}
          />
        )}

        {activeTab === 'report' && (
          <ReportTab
            roleTitle={roleTitle}
            result={result}
            onGoToWorkspace={() => setActiveTab('workspace')}
            onGoToInterview={() => setActiveTab('interview')}
          />
        )}

        {activeTab === 'interview' && (
          <InterviewTab
            result={result}
            onGoToWorkspace={() => setActiveTab('workspace')}
          />
        )}

        {activeTab === 'history' && (
          <HistoryTab
            history={history}
            onLoadEntry={handleLoadEntry}
            onDeleteEntry={(id) => setHistory(analyzerService.deleteFromHistory(id))}
            onClearAll={() => setHistory(analyzerService.clearHistory())}
          />
        )}
      </main>
    </div>
  );
};

export default App;
