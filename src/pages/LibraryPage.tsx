import { useMemo, useState } from 'react';
import { Activity, Code2, Search } from 'lucide-react';
import { LANGUAGE_LIST, LANGUAGES } from '../data/languages';
import { SAMPLE_PROGRAMS } from '../data/samples';
import type { NavPage, SampleCategory, SampleLevel, SampleProgram, SupportedLanguage } from '../types/codelens';

interface LibraryPageProps {
  onLoadSample: (sample: SampleProgram, targetPage: NavPage) => void;
}

const CATEGORIES: ('All' | SampleCategory)[] = [
  'All',
  'Basics',
  'Data Structures',
  'Algorithms',
  'Searching',
  'Sorting',
  'Recursion',
  'Databases',
];

export function LibraryPage({ onLoadSample }: LibraryPageProps) {
  const [search, setSearch] = useState('');
  const [langFilter, setLangFilter] = useState<'all' | SupportedLanguage>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | SampleLevel>('all');
  const [categoryFilter, setCategoryFilter] = useState<'All' | SampleCategory>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SAMPLE_PROGRAMS.filter((s) => {
      if (langFilter !== 'all' && s.language !== langFilter) return false;
      if (levelFilter !== 'all' && s.level !== levelFilter) return false;
      if (categoryFilter !== 'All' && s.category !== categoryFilter) return false;
      if (q) {
        const hay = `${s.title} ${s.description} ${LANGUAGES[s.language].name} ${s.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [search, langFilter, levelFilter, categoryFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
          Sample Program Library
        </h1>
        <p className="mt-1 text-sm text-slate-400 max-w-3xl">
          Curated programs across all 14 supported languages. Load any example directly into the Code Analyzer or Complexity Analyzer.
        </p>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-xl border border-slate-800 bg-[#0f172a] space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search algorithms, languages, topics..."
              className="w-full bg-[#090e1a] border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            />
          </div>

          <select
            aria-label="Filter by language"
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value as 'all' | SupportedLanguage)}
            className="bg-[#090e1a] border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100"
          >
            <option value="all">All 14 Languages</option>
            {LANGUAGE_LIST.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by difficulty level"
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value as 'all' | SampleLevel)}
            className="bg-[#090e1a] border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100"
          >
            <option value="all">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-cyan-400 text-slate-950 font-semibold'
                  : 'bg-[#090e1a] text-slate-300 hover:text-white border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="p-10 rounded-xl border border-slate-800 bg-[#0f172a] text-center space-y-3">
          <p className="text-sm text-slate-300">No sample programs match your active filters.</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setLangFilter('all');
              setLevelFilter('all');
              setCategoryFilter('All');
            }}
            className="px-4 py-2 text-xs font-semibold bg-cyan-400 text-slate-950 rounded-lg cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((sample) => (
            <article
              key={sample.id}
              className="rounded-xl border border-slate-800 bg-[#0f172a] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span>
                    {LANGUAGES[sample.language].name} · {sample.level} · {sample.category}
                  </span>
                  <span className="font-mono text-cyan-300">{sample.expectedComplexity}</span>
                </div>
                <h2 className="font-display text-lg font-semibold text-slate-100">{sample.title}</h2>
                <p className="text-sm text-slate-400 leading-relaxed">{sample.description}</p>
                <pre className="p-3 rounded-lg bg-[#080d1a] border border-slate-800 text-xs font-mono text-slate-300 overflow-x-auto max-h-40">
                  {sample.code}
                </pre>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onLoadSample(sample, 'analyzer')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-lg transition-colors cursor-pointer"
                >
                  <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Load in Code Analyzer
                </button>
                <button
                  type="button"
                  onClick={() => onLoadSample(sample, 'complexity')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  <Activity className="w-3.5 h-3.5 text-violet-400" aria-hidden="true" />
                  Check Complexity
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
