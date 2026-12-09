import { useEffect, useState } from 'react';
import { ArrayVisualizer, LinkedListVisualizer, QueueVisualizer, StackVisualizer } from '../components/dsa/LinearStructuresVisualizer';
import { SearchingVisualizer, SortingVisualizer } from '../components/dsa/SearchingSortingVisualizer';
import { GraphVisualizer, TreeVisualizer } from '../components/dsa/TreeGraphVisualizer';
import { RecursionVisualizer } from '../components/dsa/RecursionVisualizer';
import type { DsaModuleId } from '../types/codelens';

const MODULES: {
  id: DsaModuleId;
  label: string;
  complexitySummary: string;
  description: string;
}[] = [
  {
    id: 'arrays',
    label: 'Arrays',
    complexitySummary: 'Access O(1) · Search O(n) · Insert/Delete O(n)',
    description: 'Contiguous indexed memory slots supporting direct element updates, shifting insertions, deletions, and sequential search.',
  },
  {
    id: 'stack',
    label: 'Stack',
    complexitySummary: 'Push O(1) · Pop O(1) · Peek O(1)',
    description: 'Last-In, First-Out (LIFO) linear container used in expression parsing, undo stacks, and recursion call frames.',
  },
  {
    id: 'queue',
    label: 'Queue',
    complexitySummary: 'Enqueue O(1) · Dequeue O(1) · Front/Rear O(1)',
    description: 'First-In, First-Out (FIFO) container used in task scheduling, I/O buffering, and Breadth-First Search.',
  },
  {
    id: 'linked-list',
    label: 'Linked List',
    complexitySummary: 'Head Insert O(1) · Tail/Search O(n)',
    description: 'Sequential nodes connected by `next` pointers allowing dynamic O(1) head insertion without contiguous memory shifting.',
  },
  {
    id: 'searching',
    label: 'Searching',
    complexitySummary: 'Linear O(n) · Binary O(log n)',
    description: 'Compare sequential scanning against logarithmic divide-and-conquer search on sorted datasets.',
  },
  {
    id: 'sorting',
    label: 'Sorting',
    complexitySummary: 'Bubble / Selection / Insertion O(n²)',
    description: 'Step through comparisons, shifts, and swaps with full Start, Pause, Resume, Next, Previous, and Reset controls.',
  },
  {
    id: 'trees',
    label: 'Trees (BST)',
    complexitySummary: 'Avg Search/Insert O(log n) · Traversal O(n)',
    description: 'Binary Search Tree supporting node insertion, path search, and Inorder, Preorder, and Postorder traversals.',
  },
  {
    id: 'graphs',
    label: 'Graphs',
    complexitySummary: 'BFS O(V + E) · DFS O(V + E)',
    description: 'Build vertices and undirected edges, then watch Breadth-First Search and Depth-First Search visit connected components.',
  },
  {
    id: 'recursion',
    label: 'Recursion',
    complexitySummary: 'Factorial O(n) · Naive Fib O(2^n)',
    description: 'Visualize recursive branching trees alongside active call-stack frames and unwinding return values.',
  },
];

interface DsaStudioPageProps {
  initialModule?: DsaModuleId;
  onExploreModule: (moduleId: DsaModuleId) => void;
}

export function DsaStudioPage({ initialModule = 'arrays', onExploreModule }: DsaStudioPageProps) {
  const [activeModule, setActiveModule] = useState<DsaModuleId>(initialModule);

  useEffect(() => {
    onExploreModule(activeModule);
  }, [activeModule, onExploreModule]);

  const currentMeta = MODULES.find((m) => m.id === activeModule) ?? MODULES[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
          DSA Visualization Studio
        </h1>
        <p className="mt-1.5 text-sm text-slate-400 max-w-3xl">
          Interactive simulations powered by genuine algorithms and data structure state transitions.
        </p>
      </div>

      {/* Module Selector Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-xl border border-slate-800 bg-[#0b1120]">
        {MODULES.map((m) => {
          const active = activeModule === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveModule(m.id)}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-blue-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent'
              }`}
            >
              {m.label}
            </button>
          );
        })}
      </div>

      {/* Module Overview Bar */}
      <div className="p-4 sm:p-5 rounded-xl border border-slate-800 bg-[#0f172a] flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-100">{currentMeta.label}</h2>
          <p className="text-sm text-slate-400 mt-0.5">{currentMeta.description}</p>
        </div>
        <span className="text-xs font-mono text-cyan-300 shrink-0">{currentMeta.complexitySummary}</span>
      </div>

      {/* Active Visualizer */}
      <div>
        {activeModule === 'arrays' && <ArrayVisualizer />}
        {activeModule === 'stack' && <StackVisualizer />}
        {activeModule === 'queue' && <QueueVisualizer />}
        {activeModule === 'linked-list' && <LinkedListVisualizer />}
        {activeModule === 'searching' && <SearchingVisualizer />}
        {activeModule === 'sorting' && <SortingVisualizer />}
        {activeModule === 'trees' && <TreeVisualizer />}
        {activeModule === 'graphs' && <GraphVisualizer />}
        {activeModule === 'recursion' && <RecursionVisualizer />}
      </div>
    </div>
  );
}
