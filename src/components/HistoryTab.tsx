import React from 'react';
import { ArrowUpRight, Clock, History, Trash2 } from 'lucide-react';
import { SavedAnalysis } from '../types';

interface HistoryTabProps {
  history: SavedAnalysis[];
  onLoadEntry: (entry: SavedAnalysis) => void;
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
}

export const HistoryTab: React.FC<HistoryTabProps> = ({
  history,
  onLoadEntry,
  onDeleteEntry,
  onClearAll,
}) => {
  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Saved Analyses ({history.length})</h2>
          <p className="text-sm text-slate-500">
            Stored locally in your browser so you can compare different job applications
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="px-3.5 py-2 rounded-xl bg-white border border-rose-200 hover:bg-rose-50 text-rose-700 text-sm font-semibold self-start sm:self-auto"
          >
            Clear History
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <History className="w-9 h-9 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">No Saved Runs Yet</h3>
          <p className="text-sm text-slate-500">
            Every time you run an analysis, it is automatically saved here for quick comparison.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {history.map((item) => {
            const score = item.result.matchScore;
            const scoreClass =
              score >= 75
                ? 'bg-emerald-100 text-emerald-800'
                : score >= 50
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-rose-100 text-rose-800';

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900">
                      {item.roleTitle || 'Untitled Role'}
                    </h3>
                    <span className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${scoreClass}`}>
                      {score}% Match
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Clock className="w-3.5 h-3.5" />
                    {new Date(item.createdAt).toLocaleString()} • {item.result.modelUsed}
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2">{item.result.summary}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onLoadEntry(item)}
                    className="px-3.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold flex items-center gap-1.5"
                  >
                    Open Report <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteEntry(item.id)}
                    title="Delete saved entry"
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
