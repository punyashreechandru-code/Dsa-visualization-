import { useEffect, useRef, useState } from 'react';
import { EditorState, Compartment } from '@codemirror/state';
import { EditorView, lineNumbers, highlightActiveLine, highlightActiveLineGutter, keymap } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { bracketMatching, indentOnInput, StreamLanguage } from '@codemirror/language';
import { oneDark } from '@codemirror/theme-one-dark';
import { python } from '@codemirror/lang-python';
import { javascript } from '@codemirror/lang-javascript';
import { cpp } from '@codemirror/lang-cpp';
import { java } from '@codemirror/lang-java';
import { php } from '@codemirror/lang-php';
import { rust } from '@codemirror/lang-rust';
import { go } from '@codemirror/lang-go';
import { sql } from '@codemirror/lang-sql';
import { csharp, kotlin } from '@codemirror/legacy-modes/mode/clike';
import { ruby } from '@codemirror/legacy-modes/mode/ruby';
import { swift } from '@codemirror/legacy-modes/mode/swift';
import { Check, Copy, Download, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import { LANGUAGE_LIST, LANGUAGES } from '../data/languages';
import type { SupportedLanguage } from '../types/codelens';

function getLanguageExtension(lang: SupportedLanguage) {
  switch (lang) {
    case 'python':
      return python();
    case 'javascript':
      return javascript({ typescript: false });
    case 'typescript':
      return javascript({ typescript: true });
    case 'c':
    case 'cpp':
      return cpp();
    case 'java':
      return java();
    case 'php':
      return php();
    case 'rust':
      return rust();
    case 'go':
      return go();
    case 'sql':
      return sql();
    case 'csharp':
      return StreamLanguage.define(csharp);
    case 'kotlin':
      return StreamLanguage.define(kotlin);
    case 'ruby':
      return StreamLanguage.define(ruby);
    case 'swift':
      return StreamLanguage.define(swift);
    default:
      return python();
  }
}

interface CodeEditorProps {
  code: string;
  language: SupportedLanguage;
  onCodeChange: (nextCode: string) => void;
  onLanguageChange: (nextLang: SupportedLanguage) => void;
  onLoadSample?: () => void;
  heightClass?: string;
}

export function CodeEditor({
  code,
  language,
  onCodeChange,
  onLanguageChange,
  onLoadSample,
  heightClass = 'h-[400px] md:h-[460px]',
}: CodeEditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const langCompartmentRef = useRef(new Compartment());
  const onChangeRef = useRef(onCodeChange);
  onChangeRef.current = onCodeChange;

  const [copied, setCopied] = useState(false);

  // Initialize CodeMirror instance once
  useEffect(() => {
    if (!containerRef.current) return;

    const state = EditorState.create({
      doc: code,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        history(),
        indentOnInput(),
        bracketMatching(),
        keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
        oneDark,
        langCompartmentRef.current.of(getLanguageExtension(language)),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
        EditorView.theme({
          '&': { height: '100%' },
          '.cm-scroller': { overflow: 'auto', fontFamily: 'var(--font-mono)' },
        }),
      ],
    });

    const view = new EditorView({
      state,
      parent: containerRef.current,
    });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reconfigure language syntax highlighting when language changes
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: langCompartmentRef.current.reconfigure(getLanguageExtension(language)),
    });
  }, [language]);

  // Sync external code changes (e.g., loading sample, reset, clear)
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== code) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: code },
      });
    }
  }, [code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard denied
    }
  };

  const handleDownload = () => {
    const cfg = LANGUAGES[language];
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `codelens_snippet.${cfg.extension}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    onCodeChange('');
  };

  const handleReset = () => {
    onCodeChange(LANGUAGES[language].starterCode);
  };

  const cfg = LANGUAGES[language];

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] overflow-hidden flex flex-col">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-800/80 bg-[#0f172a]">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="codelens-lang-select" className="sr-only">
            Select Programming Language
          </label>
          <select
            id="codelens-lang-select"
            value={language}
            onChange={(e) => onLanguageChange(e.target.value as SupportedLanguage)}
            className="bg-[#090e1a] border border-slate-700/80 text-slate-100 text-sm font-medium rounded-lg px-3 py-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 cursor-pointer"
          >
            {LANGUAGE_LIST.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.name} (.{lang.extension})
              </option>
            ))}
          </select>
          <span className="hidden sm:inline text-xs text-slate-400">
            {cfg.paradigm}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onLoadSample ?? handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200 bg-cyan-500/10 hover:bg-cyan-500/15 border border-cyan-500/20 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Sample Code
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!code}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800/70 hover:bg-slate-800 border border-slate-700/60 rounded-lg transition-colors disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!code}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800/70 hover:bg-slate-800 border border-slate-700/60 rounded-lg transition-colors disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Download
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800/70 hover:bg-slate-800 border border-slate-700/60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={!code}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-rose-300 bg-slate-800/70 hover:bg-rose-500/10 border border-slate-700/60 rounded-lg transition-colors disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            Clear
          </button>
        </div>
      </div>

      {/* CodeMirror surface */}
      <div ref={containerRef} className={`${heightClass} w-full overflow-hidden`} />

      {/* Quiet metadata footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-t border-slate-800/80 bg-[#090e1a] text-xs text-slate-400 tabular-nums">
        <span>
          {cfg.name} · {code ? code.split(/\r?\n/).length : 0} lines · {code.length} chars
        </span>
        <span className="truncate max-w-full sm:max-w-md">{cfg.executionNote}</span>
      </div>
    </div>
  );
}
