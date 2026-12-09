import { useState } from 'react';
import { Activity, AlertTriangle, Play } from 'lucide-react';
import { analyzeComplexity } from '../analysis/complexityAnalyzer';
import { CodeEditor } from '../components/CodeEditor';
import { ComplexityChart } from '../components/ComplexityChart';
import type { ComplexityAnalysisResult, SupportedLanguage } from '../types/codelens';

interface ComplexityPageProps {
  code: string;
  language: SupportedLanguage;
  onCodeChange: (code: string) => void;
  onLanguageChange: (lang: SupportedLanguage) => void;
  onComplexityComplete: (result: ComplexityAnalysisResult, code: string) => void;
}

export function ComplexityPage({
  code,
  language,
  onCodeChange,
  onLanguageChange,
  onComplexityComplete,
}: ComplexityPageProps) {
  const [result, setResult] = useState<ComplexityAnalysisResult>(() => analyzeComplexity(code, language));

  const handleAnalyze = () => {
    const next = analyzeComplexity(code, language);
    setResult(next);
    onComplexityComplete(next, code);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
          Time &amp; Space Complexity Analyzer
        </h1>
        <p className="mt-1 text-sm text-slate-400 max-w-3xl">
          Estimate asymptotic Big O growth from loop nesting, midpoint halving, sorting calls, recursion patterns, and memory allocations.
        </p>
      </div>

      <CodeEditor
        code={code}
        language={language}
        onCodeChange={onCodeChange}
        onLanguageChange={onLanguageChange}
        heightClass="h-[320px] md:h-[360px]"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleAnalyze}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-lg transition-colors cursor-pointer"
        >
          <Play className="w-4 h-4" aria-hidden="true" />
          Estimate Complexity
        </button>
        <span className="text-xs text-slate-400">
          Pattern-based heuristic estimation · Not a formal compiler proof
        </span>
      </div>

      {/* Estimates Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl border border-slate-800 bg-[#0f172a]">
          <p className="text-xs text-slate-400">Estimated Time Complexity</p>
          <p className="mt-1.5 font-mono text-3xl font-bold text-cyan-300 tabular-nums">
            {result.estimatedTime}
          </p>
          <p className="mt-2 text-xs text-slate-300 leading-relaxed">{result.explanation}</p>
        </div>

        <div className="p-5 rounded-xl border border-slate-800 bg-[#0f172a]">
          <p className="text-xs text-slate-400">Estimated Space Complexity</p>
          <p className="mt-1.5 font-mono text-3xl font-bold text-violet-300 tabular-nums">
            {result.estimatedSpace}
          </p>
          <p className="mt-2 text-xs text-slate-300 leading-relaxed">{result.spaceExplanation}</p>
        </div>

        <div className="p-5 rounded-xl border border-slate-800 bg-[#0f172a] space-y-2">
          <p className="text-xs text-slate-400">Pattern Confidence &amp; Lines</p>
          <p className="font-mono text-2xl font-bold text-slate-100">{result.confidence} Confidence</p>
          <p className="text-xs text-slate-300 font-mono">
            Relevant lines:{' '}
            {result.relevantLines.length > 0 ? result.relevantLines.join(', ') : 'None (constant flow)'}
          </p>
        </div>
      </div>

      {/* Detected Patterns + Growth Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 p-5 rounded-xl border border-slate-800 bg-[#0f172a] space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800/80">
            <Activity className="w-4 h-4 text-cyan-400" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-100">Detected Patterns</h2>
          </div>

          {result.detectedPatterns.length === 0 ? (
            <p className="text-sm text-slate-400">
              No iterative loops, sorting routines, or recursive self-calls detected. Execution behaves as O(1) constant work.
            </p>
          ) : (
            <ul className="space-y-3">
              {result.detectedPatterns.map((p, idx) => (
                <li key={idx} className="p-3.5 rounded-lg border border-slate-800 bg-[#0b1120] space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-100">{p.pattern}</span>
                    <span className="font-mono text-xs text-cyan-300">{p.complexity}</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{p.detail}</p>
                  {p.lines.length > 0 && (
                    <p className="text-[11px] font-mono text-slate-400">Lines: {p.lines.join(', ')}</p>
                  )}
                </li>
              ))}
            </ul>
          )}

          <div className="p-3.5 rounded-lg border border-amber-500/25 bg-amber-500/5 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Analysis Limitations</span>
            </div>
            <ul className="space-y-1 text-xs text-slate-300 list-disc list-inside">
              {result.limitations.map((lim, i) => (
                <li key={i}>{lim}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-3 p-5 rounded-xl border border-slate-800 bg-[#0f172a] space-y-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              Asymptotic Growth Comparison
            </h2>
            <p className="text-xs text-slate-400">
              Compares how {result.estimatedTime} grows relative to standard complexity classes as input size n increases.
            </p>
          </div>
          <ComplexityChart highlighted={result.estimatedTime} />
        </div>
      </div>
    </div>
  );
}
