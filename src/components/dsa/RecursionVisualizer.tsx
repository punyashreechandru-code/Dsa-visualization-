import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';

interface CallNode {
  id: string;
  label: string;
  parentId: string | null;
  depth: number;
  returnValue?: number;
}

interface RecursionStep {
  nodes: CallNode[];
  activeId: string;
  callStack: { id: string; label: string }[];
  message: string;
}

function buildFactorialTrace(n: number): RecursionStep[] {
  const steps: RecursionStep[] = [];
  const allNodes: CallNode[] = [];
  const stack: { id: string; label: string }[] = [];
  let seq = 0;

  function solve(val: number, parentId: string | null, depth: number): number {
    const id = `f-${++seq}`;
    const label = `fact(${val})`;
    const node: CallNode = { id, label, parentId, depth };
    allNodes.push(node);
    stack.push({ id, label });

    steps.push({
      nodes: allNodes.map((x) => ({ ...x })),
      activeId: id,
      callStack: [...stack],
      message: `Called ${label}. Pushed stack frame (depth ${depth}).`,
    });

    let res: number;
    if (val <= 1) {
      res = 1;
      node.returnValue = res;
      steps.push({
        nodes: allNodes.map((x) => ({ ...x })),
        activeId: id,
        callStack: [...stack],
        message: `Base case reached: ${label} returns 1.`,
      });
    } else {
      const sub = solve(val - 1, id, depth + 1);
      res = val * sub;
      node.returnValue = res;
      steps.push({
        nodes: allNodes.map((x) => ({ ...x })),
        activeId: id,
        callStack: [...stack],
        message: `Unwinding: ${label} = ${val} × ${sub} = ${res}.`,
      });
    }

    stack.pop();
    return res;
  }

  solve(n, null, 0);
  return steps;
}

function buildFibonacciTrace(n: number): RecursionStep[] {
  const steps: RecursionStep[] = [];
  const allNodes: CallNode[] = [];
  const stack: { id: string; label: string }[] = [];
  let seq = 0;

  function fib(val: number, parentId: string | null, depth: number): number {
    const id = `fib-${++seq}`;
    const label = `fib(${val})`;
    const node: CallNode = { id, label, parentId, depth };
    allNodes.push(node);
    stack.push({ id, label });

    steps.push({
      nodes: allNodes.map((x) => ({ ...x })),
      activeId: id,
      callStack: [...stack],
      message: `Calling ${label}.`,
    });

    let res: number;
    if (val <= 1) {
      res = val;
      node.returnValue = res;
      steps.push({
        nodes: allNodes.map((x) => ({ ...x })),
        activeId: id,
        callStack: [...stack],
        message: `Base case: ${label} returns ${res}.`,
      });
    } else {
      const left = fib(val - 1, id, depth + 1);
      const right = fib(val - 2, id, depth + 1);
      res = left + right;
      node.returnValue = res;
      steps.push({
        nodes: allNodes.map((x) => ({ ...x })),
        activeId: id,
        callStack: [...stack],
        message: `Returning ${label} = ${left} + ${right} = ${res}.`,
      });
    }

    stack.pop();
    return res;
  }

  fib(n, null, 0);
  return steps;
}

export function RecursionVisualizer() {
  const [mode, setMode] = useState<'factorial' | 'fibonacci'>('fibonacci');
  const [inputN, setInputN] = useState(4);
  const [steps, setSteps] = useState<RecursionStep[]>(() => buildFibonacciTrace(4));
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(steps.length - 1, prev + 1));
    }, 600);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIdx, steps.length]);

  const rebuild = (nextMode: 'factorial' | 'fibonacci', nextN: number) => {
    setIsPlaying(false);
    const clamped = nextMode === 'fibonacci' ? Math.max(1, Math.min(5, nextN)) : Math.max(1, Math.min(6, nextN));
    setInputN(clamped);
    setSteps(nextMode === 'factorial' ? buildFactorialTrace(clamped) : buildFibonacciTrace(clamped));
    setStepIdx(0);
  };

  const current = steps[stepIdx] ?? steps[0];

  // Position nodes cleanly by depth level for SVG tree
  const depthMap = new Map<number, CallNode[]>();
  current.nodes.forEach((n) => {
    const list = depthMap.get(n.depth) ?? [];
    list.push(n);
    depthMap.set(n.depth, list);
  });

  const coords = new Map<string, { x: number; y: number }>();
  depthMap.forEach((list, depth) => {
    const spacing = 600 / (list.length + 1);
    list.forEach((node, idx) => {
      coords.set(node.id, { x: Math.round(spacing * (idx + 1)), y: 36 + depth * 64 });
    });
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl border border-slate-800 bg-[#0f172a]">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#090e1a] border border-slate-800">
          <button
            type="button"
            onClick={() => {
              setMode('factorial');
              rebuild('factorial', Math.min(inputN, 6));
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'factorial' ? 'bg-cyan-400 text-slate-950 font-semibold' : 'text-slate-300 hover:text-white'
            }`}
          >
            Factorial
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('fibonacci');
              rebuild('fibonacci', Math.min(inputN, 5));
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'fibonacci' ? 'bg-cyan-400 text-slate-950 font-semibold' : 'text-slate-300 hover:text-white'
            }`}
          >
            Fibonacci
          </button>
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="rec-n" className="text-xs text-slate-300 font-mono">
            Input n = {inputN}
          </label>
          <input
            id="rec-n"
            type="range"
            min={1}
            max={mode === 'fibonacci' ? 5 : 6}
            value={inputN}
            onChange={(e) => rebuild(mode, Number(e.target.value))}
            className="w-28 accent-cyan-400 cursor-pointer"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recursion Tree SVG */}
        <div className="lg:col-span-2 p-4 rounded-xl border border-slate-800 bg-[#0b1120] overflow-x-auto">
          <p className="text-xs font-medium text-slate-400 mb-2">Recursion Call Tree</p>
          <svg viewBox="0 0 600 320" className="w-full min-w-[440px] h-[300px]">
            {current.nodes.map((node) => {
              if (!node.parentId) return null;
              const p = coords.get(node.parentId);
              const c = coords.get(node.id);
              if (!p || !c) return null;
              return (
                <line
                  key={`edge-${node.id}`}
                  x1={p.x}
                  y1={p.y}
                  x2={c.x}
                  y2={c.y}
                  stroke="#334155"
                  strokeWidth="1.8"
                />
              );
            })}
            {current.nodes.map((node) => {
              const pos = coords.get(node.id);
              if (!pos) return null;
              const isActive = current.activeId === node.id;
              const hasRet = node.returnValue !== undefined;
              return (
                <g key={node.id}>
                  <rect
                    x={pos.x - 38}
                    y={pos.y - 16}
                    width="76"
                    height="32"
                    rx="7"
                    fill={isActive ? '#0891b2' : hasRet ? '#1e3a8a' : '#11192e'}
                    stroke={isActive ? '#22d3ee' : hasRet ? '#60a5fa' : '#475569'}
                    strokeWidth="1.8"
                  />
                  <text
                    x={pos.x}
                    y={pos.y + 4}
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {node.label}
                    {hasRet ? `→${node.returnValue}` : ''}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Active Call Stack */}
        <div className="p-4 rounded-xl border border-slate-800 bg-[#0b1120] flex flex-col">
          <p className="text-xs font-medium text-slate-400 mb-3">Active Call Stack</p>
          <div className="flex-1 border border-slate-800 rounded-lg bg-[#090e1a] p-3 flex flex-col-reverse justify-start gap-2 min-h-[220px]">
            {current.callStack.map((frame, i) => {
              const isTop = i === current.callStack.length - 1;
              return (
                <div
                  key={frame.id}
                  className={`px-3 py-2 rounded-md border font-mono text-xs flex items-center justify-between ${
                    isTop
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-100'
                      : 'bg-[#11192e] border-slate-700 text-slate-300'
                  }`}
                >
                  <span>{frame.label}</span>
                  <span className="text-[11px] text-slate-400">frame #{i + 1}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="p-4 rounded-xl border border-slate-800 bg-[#0f172a] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (stepIdx >= steps.length - 1) setStepIdx(0);
              setIsPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-lg cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" aria-hidden="true" /> : <Play className="w-3.5 h-3.5" aria-hidden="true" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((i) => Math.max(0, i - 1));
            }}
            disabled={stepIdx === 0}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-40 cursor-pointer"
            aria-label="Previous step"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((i) => Math.min(steps.length - 1, i + 1));
            }}
            disabled={stepIdx >= steps.length - 1}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-40 cursor-pointer"
            aria-label="Next step"
          >
            <SkipForward className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx(0);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> Reset
          </button>
        </div>

        <span className="text-xs text-slate-200">{current.message}</span>
        <span className="text-xs font-mono text-slate-400 tabular-nums">
          Step {stepIdx + 1}/{steps.length}
        </span>
      </div>
    </div>
  );
}
