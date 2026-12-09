import { useState } from 'react';
import { BookOpen, Cpu, Play } from 'lucide-react';
import { explainCode } from '../analysis/codeExplainer';
import { CodeEditor } from '../components/CodeEditor';
import type { CodeExplanationResult, SupportedLanguage } from '../types/codelens';

interface ExplainerPageProps {
  code: string;
  language: SupportedLanguage;
  onCodeChange: (code: string) => void;
  onLanguageChange: (lang: SupportedLanguage) => void;
  onExplainComplete: (result: CodeExplanationResult, code: string) => void;
}

export function ExplainerPage({
  code,
  language,
  onCodeChange,
  onLanguageChange,
  onExplainComplete,
}: ExplainerPageProps) {
  const [result, setResult] = useState<CodeExplanationResult>(() => explainCode(code, language));

  const handleExplain = () => {
    const next = explainCode(code, language);
    setResult(next);
    onExplainComplete(next, code);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
          Code Explanation Engine
        </h1>
        <p className="mt-1 text-sm text-slate-400 max-w-3xl">
          Breaks down program purpose, variables, functions, loops, conditionals, data structures, and execution flow in beginner-friendly language.
        </p>
      </div>

      {/* Explicit Transparency Notice */}
      <div className="p-3.5 rounded-xl border border-blue-500/25 bg-blue-500/10 flex items-center gap-3 text-xs text-blue-100">
        <Cpu className="w-4 h-4 text-cyan-300 shrink-0" aria-hidden="true" />
        <span>
          <strong>Transparency Note:</strong> {result.engineNotice}. Explanations are generated deterministically from syntax patterns without external LLM calls.
        </span>
      </div>

      <CodeEditor
        code={code}
        language={language}
        onCodeChange={onCodeChange}
        onLanguageChange={onLanguageChange}
        heightClass="h-[320px] md:h-[360px]"
      />

      <div>
        <button
          type="button"
          onClick={handleExplain}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-lg transition-colors cursor-pointer"
        >
          <Play className="w-4 h-4" aria-hidden="true" />
          Explain Code
        </button>
      </div>

      {/* Program Purpose + Execution Flow */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="p-5 rounded-xl border border-slate-800 bg-[#0f172a] space-y-2.5">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-cyan-400" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-100">Program Purpose</h2>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">{result.programPurpose}</p>
          <div className="pt-2">
            <h3 className="text-xs font-semibold text-slate-400 mb-1.5">Detected Data Structures</h3>
            {result.dataStructures.length === 0 ? (
              <p className="text-xs text-slate-400">Scalar variables / primitive operations only.</p>
            ) : (
              <ul className="space-y-1 text-xs text-cyan-300 font-mono">
                {result.dataStructures.map((ds) => (
                  <li key={ds}>• {ds}</li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="p-5 rounded-xl border border-slate-800 bg-[#0f172a] space-y-2.5">
          <h2 className="font-display text-base font-semibold text-slate-100">Program Execution Flow</h2>
          <ol className="space-y-2 text-sm text-slate-300">
            {result.executionFlow.map((step, i) => (
              <li key={i} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* Breakdown Grid: Variables, Functions, Loops, Conditionals */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="p-5 rounded-xl border border-slate-800 bg-[#0f172a] space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Functions ({result.functions.length})
          </h2>
          {result.functions.length === 0 ? (
            <p className="text-xs text-slate-400">No explicit function definitions detected.</p>
          ) : (
            <ul className="space-y-2.5">
              {result.functions.map((fn, idx) => (
                <li key={idx} className="p-3 rounded-lg bg-[#0b1120] border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-cyan-300 font-semibold">{fn.name}({fn.params})</span>
                    <span className="text-slate-400">Line {fn.line}</span>
                  </div>
                  <p className="text-xs text-slate-300">{fn.summary}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="p-5 rounded-xl border border-slate-800 bg-[#0f172a] space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Variables ({result.variables.length})
          </h2>
          {result.variables.length === 0 ? (
            <p className="text-xs text-slate-400">No variable declarations extracted.</p>
          ) : (
            <ul className="space-y-2">
              {result.variables.map((v, idx) => (
                <li key={idx} className="p-3 rounded-lg bg-[#0b1120] border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-blue-300 font-semibold">{v.name}</span>
                    <span className="text-slate-400">Line {v.line}</span>
                  </div>
                  <p className="text-xs text-slate-300">{v.detail}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="p-5 rounded-xl border border-slate-800 bg-[#0f172a] space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Loops ({result.loops.length})
          </h2>
          {result.loops.length === 0 ? (
            <p className="text-xs text-slate-400">No iterative loops found.</p>
          ) : (
            <ul className="space-y-2">
              {result.loops.map((lp, idx) => (
                <li key={idx} className="p-3 rounded-lg bg-[#0b1120] border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-violet-300 font-semibold">{lp.type}</span>
                    <span className="text-slate-400">Line {lp.line}</span>
                  </div>
                  <p className="text-xs text-slate-300">{lp.explanation}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="p-5 rounded-xl border border-slate-800 bg-[#0f172a] space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Conditionals ({result.conditionals.length})
          </h2>
          {result.conditionals.length === 0 ? (
            <p className="text-xs text-slate-400">No conditional branching statements found.</p>
          ) : (
            <ul className="space-y-2">
              {result.conditionals.map((c, idx) => (
                <li key={idx} className="p-3 rounded-lg bg-[#0b1120] border border-slate-800 space-y-1">
                  <div className="text-xs font-mono text-slate-400">Line {c.line}</div>
                  <p className="text-xs text-slate-300">{c.explanation}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Important Blocks */}
      {result.importantBlocks.length > 0 && (
        <section className="p-5 rounded-xl border border-slate-800 bg-[#0f172a] space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Important Code Blocks Walkthrough
          </h2>
          <div className="space-y-2.5">
            {result.importantBlocks.map((b, idx) => (
              <div key={idx} className="p-3.5 rounded-lg bg-[#0b1120] border border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                  <span className="text-cyan-300">{b.kind}</span>
                  <span>Line {b.line}</span>
                </div>
                <pre className="text-xs font-mono text-slate-200 overflow-x-auto">{b.snippet}</pre>
                <p className="text-xs text-slate-400">{b.explanation}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
