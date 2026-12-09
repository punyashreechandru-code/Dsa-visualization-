import { Activity, ArrowRight, BookOpen, Code2, Cpu, FolderCode, Layers, Network, ShieldCheck } from 'lucide-react';
import { LANGUAGE_LIST } from '../data/languages';
import type { NavPage, SupportedLanguage } from '../types/codelens';

interface HomePageProps {
  onNavigate: (page: NavPage) => void;
  onSelectLanguage: (lang: SupportedLanguage) => void;
}

export function HomePage({ onNavigate, onSelectLanguage }: HomePageProps) {
  return (
    <div className="space-y-16 pb-8">
      {/* Hero Section */}
      <section className="rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#0f172a] via-[#0b1120] to-[#111936] p-6 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs sm:text-sm font-medium text-cyan-400">
              CodeLens · Educational Developer Platform
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-50 leading-[1.12] text-balance">
              Understand Your Code. Analyze Your Logic. Visualize Your Algorithms.
            </h1>
            <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
              Write or paste code across 14 programming languages to catch structural issues, estimate Big O time and space complexity, read rule-based explanations, and step through interactive data structure and algorithm simulations directly in your browser.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('analyzer')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-lg transition-colors cursor-pointer"
              >
                <span>Start Analyzing</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('dsa')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium bg-slate-800/80 hover:bg-slate-800 text-slate-100 border border-slate-700 rounded-lg transition-colors cursor-pointer"
              >
                <Network className="w-4 h-4 text-violet-400" aria-hidden="true" />
                <span>Explore DSA Visualizer</span>
              </button>
            </div>
          </div>

          {/* Interactive-style Preview Card (Deterministic Structural Summary) */}
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#080d1a] p-5 space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-3">
              <span className="font-mono text-slate-200">binary_search.py</span>
              <span>Static Inspection</span>
            </div>
            <pre className="text-xs font-mono text-slate-300 leading-relaxed overflow-x-auto">
{`def binary_search(arr, target):
    low, high = 0, len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`}
            </pre>
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-xs">
              <div>
                <p className="text-slate-400">Time</p>
                <p className="font-mono font-semibold text-cyan-300">O(log n)</p>
              </div>
              <div>
                <p className="text-slate-400">Space</p>
                <p className="font-mono font-semibold text-violet-300">O(1)</p>
              </div>
              <div>
                <p className="text-slate-400">Errors</p>
                <p className="font-mono font-semibold text-emerald-300">0 found</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Feature Cards */}
      <section className="space-y-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-100">Core Platform Capabilities</h2>
          <p className="mt-1 text-sm text-slate-400">
            Every workspace module operates locally in your browser without requiring paid APIs or external accounts.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              title: 'Multi-Language Static Analyzer',
              desc: 'Detects unclosed strings, mismatched brackets, Python indentation errors, suspicious patterns, and code quality metrics across 14 languages.',
              icon: Code2,
              page: 'analyzer' as NavPage,
              cta: 'Open Analyzer',
            },
            {
              title: 'Time & Space Complexity Estimator',
              desc: 'Identifies loop nesting, logarithmic halving, sorting primitives, and recursive branching with an interactive Big O growth chart.',
              icon: Activity,
              page: 'complexity' as NavPage,
              cta: 'Analyze Complexity',
            },
            {
              title: 'Rule-Based Code Explainer',
              desc: 'Breaks down functions, variables, loops, conditionals, and execution flow in clear beginner-friendly prose.',
              icon: Cpu,
              page: 'explainer' as NavPage,
              cta: 'Explain Code',
            },
            {
              title: 'Interactive DSA Studio',
              desc: 'Hands-on visualizers for Arrays, Stacks, Queues, Linked Lists, Searching, Sorting, Binary Search Trees, Graphs (BFS/DFS), and Recursion.',
              icon: Network,
              page: 'dsa' as NavPage,
              cta: 'Launch Studio',
            },
            {
              title: 'Sample Program Library',
              desc: 'Curated beginner and intermediate examples across all 14 supported languages ready to load straight into the editor.',
              icon: FolderCode,
              page: 'library' as NavPage,
              cta: 'Browse Samples',
            },
            {
              title: 'CS Learning Center & History',
              desc: 'Visual study guides for Big O, data structures, and programming fundamentals paired with a local LocalStorage activity dashboard.',
              icon: BookOpen,
              page: 'learn' as NavPage,
              cta: 'Start Learning',
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-xl border border-slate-800 bg-[#0f172a] p-6 flex flex-col justify-between gap-4 hover:border-slate-700 transition-colors"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-cyan-400" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-slate-100">{feat.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{feat.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(feat.page)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200 self-start cursor-pointer"
                >
                  <span>{feat.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Supported 14 Languages Section */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-100">14 Supported Programming Languages</h2>
            <p className="mt-1 text-sm text-slate-400">
              Click any language to open the analyzer preloaded with syntax highlighting and starter code.
            </p>
          </div>
          <span className="text-xs text-slate-400">Lexical &amp; structural analysis + heuristic checks</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
          {LANGUAGE_LIST.map((lang) => (
            <button
              key={lang.id}
              type="button"
              onClick={() => {
                onSelectLanguage(lang.id);
                onNavigate('analyzer');
              }}
              className="p-3.5 rounded-xl border border-slate-800 bg-[#0f172a] hover:border-cyan-500/40 hover:bg-[#131d36] text-left transition-colors cursor-pointer"
            >
              <p className="text-sm font-semibold text-slate-100">{lang.name}</p>
              <p className="text-xs font-mono text-slate-400 mt-0.5">.{lang.extension}</p>
            </button>
          ))}
        </div>
      </section>

      {/* How It Works & Learning Benefits */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-cyan-400" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-slate-100">How CodeLens Works</h2>
          </div>
          <ol className="space-y-3 text-sm text-slate-300">
            <li className="p-3 rounded-lg bg-[#0b1120] border border-slate-800">
              <strong className="text-slate-100">01. Write or Load Code:</strong> Pick any of the 14 languages or load an algorithm from the Sample Library.
            </li>
            <li className="p-3 rounded-lg bg-[#0b1120] border border-slate-800">
              <strong className="text-slate-100">02. Local Tokenization &amp; Pattern Matching:</strong> Our client-side scanner tracks delimiters, indentation, loops, and recursion safely without running untrusted code on a server.
            </li>
            <li className="p-3 rounded-lg bg-[#0b1120] border border-slate-800">
              <strong className="text-slate-100">03. Visualize &amp; Practice:</strong> Step through live DSA operations in the studio and track your study progress on the local dashboard.
            </li>
          </ol>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-violet-400" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-slate-100">Learning Benefits</h2>
          </div>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="p-3 rounded-lg bg-[#0b1120] border border-slate-800">
              <strong className="text-slate-100">Build Structural Intuition:</strong> See immediately why unclosed brackets, mutable defaults, or missing SQL WHERE clauses cause bugs.
            </li>
            <li className="p-3 rounded-lg bg-[#0b1120] border border-slate-800">
              <strong className="text-slate-100">Connect Code to Big O:</strong> Map concrete nested loops and recursive trees directly to asymptotic growth curves.
            </li>
            <li className="p-3 rounded-lg bg-[#0b1120] border border-slate-800">
              <strong className="text-slate-100">Transparent Limitations:</strong> Clearly distinguishes deterministic structural checks from heuristic estimates and rule-based explanations.
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
