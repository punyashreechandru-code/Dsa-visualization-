import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { LEARNING_TOPICS, type LearningSectionId, type LearningTopic } from '../data/learningContent';
import type { SupportedLanguage } from '../types/codelens';

interface LearningCenterPageProps {
  onTryExample: (code: string, language: SupportedLanguage) => void;
  onOpenDsa: () => void;
}

const SECTIONS: { id: LearningSectionId; label: string }[] = [
  { id: 'programming', label: 'Programming' },
  { id: 'data-structures', label: 'Data Structures' },
  { id: 'algorithms', label: 'Algorithms' },
  { id: 'computer-science', label: 'Computer Science' },
];

function TopicDiagram({ kind }: { kind: LearningTopic['visualDiagram'] }) {
  switch (kind) {
    case 'array-slots':
      return (
        <svg viewBox="0 0 320 74" className="w-full h-18">
          {[12, 24, 36, 48].map((val, i) => (
            <g key={i} transform={`translate(${24 + i * 70}, 10)`}>
              <rect width="58" height="36" rx="6" fill="#11192e" stroke="#38bdf8" strokeWidth="1.5" />
              <text x="29" y="23" textAnchor="middle" fill="#f8fafc" fontSize="13" fontFamily="JetBrains Mono, monospace">{val}</text>
              <text x="29" y="60" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="JetBrains Mono, monospace">[{i}]</text>
            </g>
          ))}
        </svg>
      );
    case 'linked-nodes':
      return (
        <svg viewBox="0 0 320 68" className="w-full h-16">
          {[10, 20, 30].map((v, i) => (
            <g key={v} transform={`translate(${12 + i * 96}, 14)`}>
              <rect width="62" height="34" rx="6" fill="#11192e" stroke="#60a5fa" strokeWidth="1.5" />
              <line x1="38" y1="0" x2="38" y2="34" stroke="#334155" strokeWidth="1.5" />
              <text x="19" y="22" textAnchor="middle" fill="#f8fafc" fontSize="12" fontFamily="JetBrains Mono, monospace">{v}</text>
              <text x="50" y="21" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="JetBrains Mono, monospace">next</text>
              <line x1="62" y1="17" x2="94" y2="17" stroke="#38bdf8" strokeWidth="1.6" />
            </g>
          ))}
          <text x="304" y="35" textAnchor="end" fill="#94a3b8" fontSize="11" fontFamily="JetBrains Mono, monospace">NULL</text>
        </svg>
      );
    case 'stack-lifo':
      return (
        <svg viewBox="0 0 320 82" className="w-full h-20">
          <path d="M105 10 V72 H215 V10" fill="none" stroke="#475569" strokeWidth="2" />
          <rect x="115" y="48" width="90" height="18" rx="4" fill="#1e293b" stroke="#64748b" />
          <rect x="115" y="25" width="90" height="18" rx="4" fill="#0e7490" stroke="#22d3ee" />
          <text x="160" y="61" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontFamily="JetBrains Mono, monospace">Frame 1</text>
          <text x="160" y="38" textAnchor="middle" fill="#f8fafc" fontSize="11" fontFamily="JetBrains Mono, monospace">Top (LIFO)</text>
        </svg>
      );
    case 'queue-fifo':
      return (
        <svg viewBox="0 0 320 72" className="w-full h-18">
          <line x1="40" y1="16" x2="280" y2="16" stroke="#475569" strokeWidth="2" />
          <line x1="40" y1="54" x2="280" y2="54" stroke="#475569" strokeWidth="2" />
          {['J1', 'J2', 'J3'].map((lbl, i) => (
            <g key={lbl} transform={`translate(${62 + i * 70}, 22)`}>
              <rect width="54" height="26" rx="5" fill="#11192e" stroke="#38bdf8" />
              <text x="27" y="17" textAnchor="middle" fill="#f8fafc" fontSize="11" fontFamily="JetBrains Mono, monospace">{lbl}</text>
            </g>
          ))}
        </svg>
      );
    case 'tree-hierarchy':
      return (
        <svg viewBox="0 0 320 84" className="w-full h-20">
          <line x1="160" y1="20" x2="105" y2="58" stroke="#475569" strokeWidth="1.8" />
          <line x1="160" y1="20" x2="215" y2="58" stroke="#475569" strokeWidth="1.8" />
          {[
            { x: 160, y: 20, v: 50 },
            { x: 105, y: 58, v: 30 },
            { x: 215, y: 58, v: 70 },
          ].map((n) => (
            <g key={n.v}>
              <circle cx={n.x} cy={n.y} r="14" fill="#11192e" stroke="#38bdf8" strokeWidth="1.8" />
              <text x={n.x} y={n.y + 4} textAnchor="middle" fill="#f8fafc" fontSize="11" fontFamily="JetBrains Mono, monospace">{n.v}</text>
            </g>
          ))}
        </svg>
      );
    case 'graph-network':
      return (
        <svg viewBox="0 0 320 84" className="w-full h-20">
          <line x1="80" y1="24" x2="160" y2="60" stroke="#475569" strokeWidth="1.8" />
          <line x1="160" y1="60" x2="240" y2="24" stroke="#475569" strokeWidth="1.8" />
          <line x1="80" y1="24" x2="240" y2="24" stroke="#475569" strokeWidth="1.8" />
          {[
            { x: 80, y: 24, l: 'A' },
            { x: 240, y: 24, l: 'B' },
            { x: 160, y: 60, l: 'C' },
          ].map((n) => (
            <g key={n.l}>
              <circle cx={n.x} cy={n.y} r="13" fill="#11192e" stroke="#a78bfa" strokeWidth="1.8" />
              <text x={n.x} y={n.y + 4} textAnchor="middle" fill="#f8fafc" fontSize="11" fontFamily="JetBrains Mono, monospace">{n.l}</text>
            </g>
          ))}
        </svg>
      );
    case 'big-o-scale':
      return (
        <svg viewBox="0 0 320 84" className="w-full h-20">
          <line x1="30" y1="70" x2="290" y2="70" stroke="#475569" strokeWidth="1.5" />
          <line x1="30" y1="12" x2="30" y2="70" stroke="#475569" strokeWidth="1.5" />
          <path d="M30 66 L285 66" stroke="#10b981" strokeWidth="1.8" fill="none" />
          <path d="M30 66 L285 38" stroke="#3b82f6" strokeWidth="1.8" fill="none" />
          <path d="M30 66 Q170 62 275 14" stroke="#f59e0b" strokeWidth="2" fill="none" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 320 68" className="w-full h-16">
          <rect x="28" y="16" width="108" height="34" rx="6" fill="#11192e" stroke="#38bdf8" strokeWidth="1.5" />
          <text x="82" y="37" textAnchor="middle" fill="#f8fafc" fontSize="11" fontFamily="JetBrains Mono, monospace">Input / State</text>
          <line x1="136" y1="33" x2="184" y2="33" stroke="#60a5fa" strokeWidth="1.8" />
          <rect x="184" y="16" width="108" height="34" rx="6" fill="#11192e" stroke="#a78bfa" strokeWidth="1.5" />
          <text x="238" y="37" textAnchor="middle" fill="#f8fafc" fontSize="11" fontFamily="JetBrains Mono, monospace">Output</text>
        </svg>
      );
  }
}

export function LearningCenterPage({ onTryExample, onOpenDsa }: LearningCenterPageProps) {
  const [section, setSection] = useState<LearningSectionId>('programming');
  const topics = LEARNING_TOPICS.filter((t) => t.section === section);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
            Learning Center
          </h1>
          <p className="mt-1 text-sm text-slate-400 max-w-3xl">
            Clear undergraduate-friendly guides covering programming fundamentals, data structures, core algorithms, and asymptotic analysis.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenDsa}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-lg border border-slate-700 self-start sm:self-auto cursor-pointer"
        >
          <span>Practice in DSA Studio</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-xl border border-slate-800 bg-[#0b1120]">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSection(s.id)}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              section === s.id
                ? 'bg-cyan-400 text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Topic Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {topics.map((topic) => (
          <article
            key={topic.id}
            className="rounded-xl border border-slate-800 bg-[#0f172a] p-6 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <h2 className="font-display text-xl font-semibold text-slate-100">{topic.title}</h2>
              <p className="text-sm text-slate-300 leading-relaxed">{topic.summary}</p>

              <div className="rounded-lg border border-slate-800 bg-[#080d1a] p-3">
                <TopicDiagram kind={topic.visualDiagram} />
              </div>

              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-300 list-disc list-inside">
                {topic.keyPoints.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>

              <p className="text-xs font-mono text-cyan-300">{topic.complexityNote}</p>

              <pre className="p-3 rounded-lg bg-[#080d1a] border border-slate-800 text-xs font-mono text-slate-200 overflow-x-auto">
                {topic.exampleCode}
              </pre>
            </div>

            <div>
              <button
                type="button"
                onClick={() => onTryExample(topic.exampleCode, topic.exampleLanguage)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-blue-500/20 hover:bg-blue-500/30 text-blue-200 border border-blue-500/30 rounded-lg transition-colors cursor-pointer"
              >
                <span>Open Example in Code Analyzer</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
