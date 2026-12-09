import { useState } from 'react';
import { Code2, RotateCcw, Trash2 } from 'lucide-react';
import { AnalysisTypeChart, LanguageBreakdownChart } from '../components/DashboardCharts';
import { LANGUAGES } from '../data/languages';
import type { DashboardPreferences, HistoryEntry, NavPage, SupportedLanguage } from '../types/codelens';

interface DashboardPageProps {
  history: HistoryEntry[];
  preferences: DashboardPreferences;
  onDeleteEntry: (id: string) => void;
  onClearHistory: () => void;
  onResetDashboard: () => void;
  onLoadHistoryEntry: (entry: HistoryEntry, target: NavPage) => void;
  onNavigate: (page: NavPage) => void;
}

export function DashboardPage({
  history,
  preferences,
  onDeleteEntry,
  onClearHistory,
  onResetDashboard,
  onLoadHistoryEntry,
  onNavigate,
}: DashboardPageProps) {
  const [confirmMode, setConfirmMode] = useState<'clear' | 'reset' | null>(null);

  // Compute genuine stats solely from LocalStorage records
  const totalAnalyses = history.length;
  const complexityEntries = history.filter((h) => h.type === 'complexity-analysis');
  const codeQualityEntries = history.filter((h) => h.type === 'code-analysis');

  const langCounts = new Map<SupportedLanguage, number>();
  for (const item of history) {
    langCounts.set(item.language, (langCounts.get(item.language) ?? 0) + 1);
  }
  const topLangs = Array.from(langCounts.entries()).sort((a, b) => b[1] - a[1]);
  const topLanguageLabel = topLangs.length > 0 ? LANGUAGES[topLangs[0][0]].name : 'None yet';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
            Analytics &amp; History Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            All counts, charts, and history entries below come strictly from your browser’s LocalStorage activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={history.length === 0}
            onClick={() => setConfirmMode('clear')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg disabled:opacity-40 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            Clear History
          </button>
          <button
            type="button"
            onClick={() => setConfirmMode('reset')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 border border-rose-500/30 rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Dashboard Data
          </button>
        </div>
      </div>

      {/* Confirmation Banner */}
      {confirmMode && (
        <div className="p-4 rounded-xl border border-rose-500/40 bg-rose-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-rose-100">
            {confirmMode === 'clear'
              ? 'Are you sure you want to permanently delete all saved analysis history?'
              : 'Reset all dashboard data, including analysis history and explored DSA topic records?'}
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmMode(null)}
              className="px-3.5 py-1.5 text-xs font-medium bg-slate-800 text-slate-200 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (confirmMode === 'clear') onClearHistory();
                else onResetDashboard();
                setConfirmMode(null);
              }}
              className="px-3.5 py-1.5 text-xs font-semibold bg-rose-500 hover:bg-rose-400 text-white rounded-lg cursor-pointer"
            >
              Confirm
            </button>
          </div>
        </div>
      )}

      {/* Real KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border border-slate-800 bg-[#0f172a]">
          <p className="text-xs text-slate-400">Total Analyses Performed</p>
          <p className="mt-1 font-mono text-3xl font-bold text-slate-100 tabular-nums">{totalAnalyses}</p>
        </div>
        <div className="p-5 rounded-xl border border-slate-800 bg-[#0f172a]">
          <p className="text-xs text-slate-400">Most Frequent Language</p>
          <p className="mt-1 font-display text-2xl font-bold text-cyan-300">{topLanguageLabel}</p>
        </div>
        <div className="p-5 rounded-xl border border-slate-800 bg-[#0f172a]">
          <p className="text-xs text-slate-400">DSA Topics Explored</p>
          <p className="mt-1 font-mono text-3xl font-bold text-violet-300 tabular-nums">
            {preferences.exploredDsaModules.length} / 9
          </p>
        </div>
        <div className="p-5 rounded-xl border border-slate-800 bg-[#0f172a]">
          <p className="text-xs text-slate-400">Complexity Checks Logged</p>
          <p className="mt-1 font-mono text-3xl font-bold text-slate-100 tabular-nums">{complexityEntries.length}</p>
        </div>
      </div>

      {/* Empty State vs Charts */}
      {history.length === 0 ? (
        <div className="p-10 rounded-xl border border-slate-800 bg-[#0f172a] text-center space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-100">No Recorded Analyses Yet</h2>
          <p className="text-sm text-slate-400 max-w-lg mx-auto">
            Run a static code analysis, complexity estimate, or code explanation to populate your real-time activity charts and history table.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('analyzer')}
              className="px-4 py-2 text-xs font-semibold bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-lg cursor-pointer"
            >
              Go to Code Analyzer
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dsa')}
              className="px-4 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg cursor-pointer"
            >
              Explore DSA Studio
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="p-5 rounded-xl border border-slate-800 bg-[#0f172a] space-y-3">
              <h2 className="font-display text-base font-semibold text-slate-100">
                Most Used Languages
              </h2>
              <LanguageBreakdownChart history={history} />
            </div>
            <div className="p-5 rounded-xl border border-slate-800 bg-[#0f172a] space-y-3">
              <h2 className="font-display text-base font-semibold text-slate-100">
                Analysis Activity Breakdown
              </h2>
              <AnalysisTypeChart history={history} />
            </div>
          </div>

          {/* DSA Explored List */}
          <div className="p-5 rounded-xl border border-slate-800 bg-[#0f172a] space-y-2">
            <h2 className="font-display text-base font-semibold text-slate-100">DSA Topics Explored</h2>
            {preferences.exploredDsaModules.length === 0 ? (
              <p className="text-xs text-slate-400">No DSA Studio modules visited yet.</p>
            ) : (
              <p className="text-sm text-cyan-300 font-mono">
                {preferences.exploredDsaModules.join(' · ')}
              </p>
            )}
          </div>

          {/* Complexity & Code-Quality History */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="p-5 rounded-xl border border-slate-800 bg-[#0f172a] space-y-3">
              <h2 className="font-display text-base font-semibold text-slate-100">
                Complexity Analysis History ({complexityEntries.length})
              </h2>
              {complexityEntries.length === 0 ? (
                <p className="text-xs text-slate-400">No complexity runs logged yet.</p>
              ) : (
                <ul className="space-y-2 max-h-64 overflow-y-auto">
                  {complexityEntries.map((item) => (
                    <li
                      key={item.id}
                      className="p-3 rounded-lg bg-[#0b1120] border border-slate-800 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-100 truncate">
                          {LANGUAGES[item.language].name} · Time {item.estimatedTime} · Space {item.estimatedSpace}
                        </p>
                        <p className="text-slate-400 font-mono truncate">{item.codePreview}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onLoadHistoryEntry(item, 'complexity')}
                        className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-md shrink-0 cursor-pointer"
                      >
                        Reopen
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="p-5 rounded-xl border border-slate-800 bg-[#0f172a] space-y-3">
              <h2 className="font-display text-base font-semibold text-slate-100">
                Code-Quality Analysis History ({codeQualityEntries.length})
              </h2>
              {codeQualityEntries.length === 0 ? (
                <p className="text-xs text-slate-400">No code analyzer runs logged yet.</p>
              ) : (
                <ul className="space-y-2 max-h-64 overflow-y-auto">
                  {codeQualityEntries.map((item) => (
                    <li
                      key={item.id}
                      className="p-3 rounded-lg bg-[#0b1120] border border-slate-800 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-100 truncate">
                          {LANGUAGES[item.language].name} · {item.errorCount ?? 0} errors · {item.warningCount ?? 0} warnings
                        </p>
                        <p className="text-slate-400 font-mono truncate">{item.codePreview}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onLoadHistoryEntry(item, 'analyzer')}
                        className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-md shrink-0 cursor-pointer"
                      >
                        Reopen
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Recent Activity Log */}
          <section className="p-5 rounded-xl border border-slate-800 bg-[#0f172a] space-y-3">
            <h2 className="font-display text-base font-semibold text-slate-100">Recent Activity</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2.5 pr-4 font-medium">Type</th>
                    <th className="py-2.5 pr-4 font-medium">Language</th>
                    <th className="py-2.5 pr-4 font-medium">Summary</th>
                    <th className="py-2.5 pr-4 font-medium">Timestamp</th>
                    <th className="py-2.5 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {history.map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-800/30">
                      <td className="py-2.5 pr-4 font-medium text-slate-200 whitespace-nowrap">
                        {entry.type === 'code-analysis'
                          ? 'Code Analysis'
                          : entry.type === 'complexity-analysis'
                          ? 'Complexity'
                          : 'Explanation'}
                      </td>
                      <td className="py-2.5 pr-4 text-cyan-300 whitespace-nowrap">
                        {LANGUAGES[entry.language].name}
                      </td>
                      <td className="py-2.5 pr-4 text-slate-300 max-w-xs truncate">{entry.summary}</td>
                      <td className="py-2.5 pr-4 font-mono text-slate-400 whitespace-nowrap tabular-nums">
                        {new Date(entry.timestamp).toLocaleString()}
                      </td>
                      <td className="py-2.5 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() =>
                            onLoadHistoryEntry(
                              entry,
                              entry.type === 'complexity-analysis'
                                ? 'complexity'
                                : entry.type === 'explanation'
                                ? 'explainer'
                                : 'analyzer'
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                        >
                          <Code2 className="w-3 h-3" aria-hidden="true" /> Open
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteEntry(entry.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 cursor-pointer"
                          aria-label="Delete entry"
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
