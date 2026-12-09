import { useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, Play, ShieldAlert, Sparkles, Terminal } from 'lucide-react';
import { analyzeCode } from '../analysis/codeAnalyzer';
import { CodeEditor } from '../components/CodeEditor';
import { LANGUAGES } from '../data/languages';
import { runPythonInBrowserSandbox, type PythonRunResult } from '../services/pythonRunner';
import type { AnalysisIssue, CodeAnalysisResult, SupportedLanguage } from '../types/codelens';

interface AnalyzerPageProps {
  code: string;
  language: SupportedLanguage;
  onCodeChange: (code: string) => void;
  onLanguageChange: (lang: SupportedLanguage) => void;
  onAnalysisComplete: (result: CodeAnalysisResult, code: string) => void;
  onGoToLibrary: () => void;
}

function IssueSection({
  title,
  items,
  emptyText,
  tone,
}: {
  title: string;
  items: AnalysisIssue[];
  emptyText: string;
  tone: 'error' | 'warning' | 'suggestion' | 'quality';
}) {
  const iconMap = {
    error: <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" aria-hidden="true" />,
    warning: <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />,
    suggestion: <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" aria-hidden="true" />,
    quality: <CheckCircle2 className="w-4 h-4 text-violet-400 shrink-0" aria-hidden="true" />,
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0f172a] p-5 space-y-3">
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          {iconMap[tone]}
          <h2 className="font-display text-base font-semibold text-slate-100">{title}</h2>
        </div>
        <span className="text-xs font-mono text-slate-400 tabular-nums">{items.length} found</span>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-slate-400 py-1">{emptyText}</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} className="p-3.5 rounded-lg border border-slate-800/90 bg-[#0b1120] space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-100">{item.title}</h3>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  {item.line !== null ? `Line ${item.line}` : 'File-wide'} · {item.ruleType}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{item.explanation}</p>
              <p className="text-xs text-cyan-300 pt-1">
                <span className="font-semibold text-cyan-400">Suggested fix: </span>
                {item.suggestion}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function AnalyzerPage({
  code,
  language,
  onCodeChange,
  onLanguageChange,
  onAnalysisComplete,
  onGoToLibrary,
}: AnalyzerPageProps) {
  const [result, setResult] = useState<CodeAnalysisResult | null>(() => analyzeCode(code, language));
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRunningPython, setIsRunningPython] = useState(false);
  const [pythonRun, setPythonRun] = useState<PythonRunResult | null>(null);

  const cfg = LANGUAGES[language];

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    window.setTimeout(() => {
      const next = analyzeCode(code, language);
      setResult(next);
      onAnalysisComplete(next, code);
      setIsAnalyzing(false);
    }, 120);
  };

  const handleRunPython = async () => {
    setIsRunningPython(true);
    setPythonRun(null);
    const res = await runPythonInBrowserSandbox(code);
    setPythonRun(res);
    setIsRunningPython(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
            Multi-Language Code Analyzer
          </h1>
          <p className="mt-1 text-sm text-slate-400 max-w-3xl">
            Inspect syntax delimiters, common logic pitfalls, unused bindings, and code quality across 14 languages using local static analysis.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToLibrary}
          className="text-xs font-medium text-cyan-300 hover:text-cyan-200 underline underline-offset-4 self-start sm:self-auto cursor-pointer"
        >
          Browse Sample Programs
        </button>
      </div>

      {/* Editor + Primary Action */}
      <CodeEditor
        code={code}
        language={language}
        onCodeChange={(next) => {
          onCodeChange(next);
          setPythonRun(null);
        }}
        onLanguageChange={(nextLang) => {
          onLanguageChange(nextLang);
          setPythonRun(null);
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Play className="w-4 h-4" aria-hidden="true" />
            {isAnalyzing ? 'Analyzing...' : 'Analyze Code'}
          </button>

          {language === 'python' && (
            <button
              type="button"
              onClick={handleRunPython}
              disabled={isRunningPython || !code.trim()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-blue-500/20 hover:bg-blue-500/30 text-blue-200 border border-blue-500/30 rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
            >
              <Terminal className="w-4 h-4" aria-hidden="true" />
              {isRunningPython ? 'Starting Pyodide Sandbox...' : 'Run Python (Browser Sandbox)'}
            </button>
          )}
        </div>

        <p className="text-xs text-slate-400">
          {language === 'python'
            ? 'Optional WebAssembly Python sandbox runs isolated in a browser Web Worker.'
            : `${cfg.name} runs local static analysis only (no compiler or eval() execution).`}
        </p>
      </div>

      {/* Optional Python Sandbox Output */}
      {pythonRun && language === 'python' && (
        <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold text-slate-200">Browser Python Sandbox Output</span>
            <span className="font-mono tabular-nums">{pythonRun.durationMs} ms</span>
          </div>
          {pythonRun.unavailableReason ? (
            <p className="text-xs text-amber-300">{pythonRun.unavailableReason}</p>
          ) : (
            <>
              {pythonRun.stdout && (
                <pre className="text-xs font-mono text-emerald-300 bg-[#090e1a] p-3 rounded-lg overflow-x-auto border border-slate-800">
                  {pythonRun.stdout}
                </pre>
              )}
              {pythonRun.stderr && (
                <pre className="text-xs font-mono text-rose-300 bg-rose-500/10 p-3 rounded-lg overflow-x-auto border border-rose-500/30">
                  {pythonRun.stderr}
                </pre>
              )}
              {!pythonRun.stdout && !pythonRun.stderr && (
                <p className="text-xs text-slate-400">Program completed with no console output.</p>
              )}
            </>
          )}
        </div>
      )}

      {/* Honest Language Capability Disclosure */}
      <div className="p-4 rounded-xl border border-slate-800 bg-[#0f172a] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 font-semibold text-slate-200">
            <Info className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
            <span>Supported Static Checks ({cfg.name})</span>
          </div>
          <p className="text-slate-400 leading-relaxed">{cfg.analysisSupport}</p>
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 font-semibold text-slate-200">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
            <span>Heuristic Scope &amp; Limitations</span>
          </div>
          <p className="text-slate-400 leading-relaxed">{cfg.heuristicNotes}</p>
        </div>
      </div>

      {/* Metrics Bar */}
      {result && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Code Lines', value: result.metrics.codeLines },
              { label: 'Comments', value: result.metrics.commentLines },
              { label: 'Functions', value: result.metrics.functionCount },
              { label: 'Loops', value: result.metrics.loopCount },
              { label: 'Max Nesting', value: result.metrics.maxNestingDepth },
              { label: 'Branch Paths', value: result.metrics.estimatedCyclomaticComplexity },
            ].map((m) => (
              <div key={m.label} className="p-3.5 rounded-xl border border-slate-800 bg-[#0f172a]">
                <p className="text-xs text-slate-400">{m.label}</p>
                <p className="mt-1 font-mono text-xl font-semibold text-slate-100 tabular-nums">{m.value}</p>
              </div>
            ))}
          </div>

          {/* Four Required Result Sections: A. Errors, B. Warnings, C. Suggestions, D. Code Quality */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <IssueSection
              title="A. Errors"
              items={result.errors}
              emptyText="No structural syntax, delimiter, or unclosed literal errors detected."
              tone="error"
            />
            <IssueSection
              title="B. Warnings"
              items={result.warnings}
              emptyText="No common programming mistake warnings triggered."
              tone="warning"
            />
            <IssueSection
              title="C. Suggestions"
              items={result.suggestions}
              emptyText="No additional language-idiom improvement suggestions."
              tone="suggestion"
            />
            <IssueSection
              title="D. Code Quality"
              items={result.quality}
              emptyText="Code structure and readability metrics look balanced."
              tone="quality"
            />
          </div>
        </>
      )}
    </div>
  );
}
