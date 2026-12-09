import { useEffect, useState } from 'react';
import { ArrowRight, Plus, RotateCcw, Search, Trash2, Edit3 } from 'lucide-react';

/* -------------------- A. ARRAY VISUALIZER -------------------- */
export function ArrayVisualizer() {
  const INITIAL = [14, 27, 8, 42, 19, 33];
  const [arr, setArr] = useState<number[]>(INITIAL);
  const [valInput, setValInput] = useState('25');
  const [idxInput, setIdxInput] = useState('2');
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [foundIdx, setFoundIdx] = useState<number | null>(null);
  const [status, setStatus] = useState('Array initialized with 6 elements. Elements occupy contiguous indexed slots.');
  const [error, setError] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const parseValue = (): number | null => {
    const n = Number(valInput.trim());
    if (valInput.trim() === '' || Number.isNaN(n) || !Number.isInteger(n)) {
      setError('Enter a valid integer value.');
      return null;
    }
    return n;
  };

  const parseIndex = (allowEnd: boolean): number | null => {
    const idx = Number(idxInput.trim());
    const max = allowEnd ? arr.length : arr.length - 1;
    if (idxInput.trim() === '' || Number.isNaN(idx) || !Number.isInteger(idx) || idx < 0 || idx > max) {
      setError(`Index must be an integer between 0 and ${Math.max(0, max)}.`);
      return null;
    }
    return idx;
  };

  const handleInsert = () => {
    setError('');
    setFoundIdx(null);
    if (arr.length >= 12) {
      setError('Maximum visualization capacity (12 elements) reached.');
      return;
    }
    const val = parseValue();
    const idx = parseIndex(true);
    if (val === null || idx === null) return;

    const next = [...arr];
    next.splice(idx, 0, val);
    setArr(next);
    setActiveIdx(idx);
    setStatus(`Inserted ${val} at index ${idx}. Elements from index ${idx} onward shifted right.`);
  };

  const handleDelete = () => {
    setError('');
    setFoundIdx(null);
    if (arr.length === 0) {
      setError('Cannot delete from an empty array.');
      return;
    }
    const idx = parseIndex(false);
    if (idx === null) return;
    const removed = arr[idx];
    const next = arr.filter((_, i) => i !== idx);
    setArr(next);
    setActiveIdx(null);
    setStatus(`Deleted ${removed} from index ${idx}. Subsequent elements shifted left.`);
  };

  const handleUpdate = () => {
    setError('');
    setFoundIdx(null);
    if (arr.length === 0) {
      setError('Array is empty.');
      return;
    }
    const val = parseValue();
    const idx = parseIndex(false);
    if (val === null || idx === null) return;
    const old = arr[idx];
    const next = [...arr];
    next[idx] = val;
    setArr(next);
    setActiveIdx(idx);
    setStatus(`Updated index ${idx} from ${old} to ${val} in O(1) direct access.`);
  };

  const handleSearch = () => {
    setError('');
    setFoundIdx(null);
    setActiveIdx(null);
    const val = parseValue();
    if (val === null) return;
    if (arr.length === 0) {
      setError('Array is empty.');
      return;
    }

    setIsSearching(true);
    let step = 0;
    const timer = window.setInterval(() => {
      if (step >= arr.length) {
        window.clearInterval(timer);
        setActiveIdx(null);
        setIsSearching(false);
        setStatus(`Value ${val} was not found after scanning all ${arr.length} slots.`);
        return;
      }
      setActiveIdx(step);
      if (arr[step] === val) {
        window.clearInterval(timer);
        setFoundIdx(step);
        setIsSearching(false);
        setStatus(`Found ${val} at index ${step} after ${step + 1} comparison(s).`);
        return;
      }
      setStatus(`Comparing arr[${step}] = ${arr[step]} with ${val}...`);
      step++;
    }, 360);
  };

  const handleReset = () => {
    setArr(INITIAL);
    setActiveIdx(null);
    setFoundIdx(null);
    setError('');
    setIsSearching(false);
    setStatus('Array reset to initial state.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3 p-4 rounded-xl border border-slate-800 bg-[#0f172a]">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Value (Integer)</label>
          <input
            type="text"
            value={valInput}
            onChange={(e) => setValInput(e.target.value)}
            className="w-28 bg-[#090e1a] border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Index (0–{arr.length})</label>
          <input
            type="text"
            value={idxInput}
            onChange={(e) => setIdxInput(e.target.value)}
            className="w-24 bg-[#090e1a] border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
          />
        </div>
        <button
          type="button"
          disabled={isSearching}
          onClick={handleInsert}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Insert
        </button>
        <button
          type="button"
          disabled={isSearching}
          onClick={handleUpdate}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-blue-500/20 hover:bg-blue-500/30 text-blue-200 border border-blue-500/30 rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
        >
          <Edit3 className="w-3.5 h-3.5" aria-hidden="true" /> Update
        </button>
        <button
          type="button"
          disabled={isSearching}
          onClick={handleDelete}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 border border-rose-500/30 rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Delete
        </button>
        <button
          type="button"
          disabled={isSearching}
          onClick={handleSearch}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-violet-500/20 hover:bg-violet-500/30 text-violet-200 border border-violet-500/30 rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
        >
          <Search className="w-3.5 h-3.5" aria-hidden="true" /> Search
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors ml-auto cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> Reset
        </button>
      </div>

      {error && (
        <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {/* Visual Canvas */}
      <div className="p-6 rounded-xl border border-slate-800 bg-[#0b1120] min-h-[180px] flex flex-col justify-center">
        {arr.length === 0 ? (
          <p className="text-center text-sm text-slate-400">Array is currently empty. Insert an element at index 0.</p>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-3">
            {arr.map((value, i) => {
              const isFound = foundIdx === i;
              const isActive = activeIdx === i;
              return (
                <div key={`${i}-${value}`} className="flex flex-col items-center gap-1.5">
                  <div
                    className={`w-16 h-16 rounded-lg border flex items-center justify-center font-mono text-base font-semibold tabular-nums transition-transform duration-150 ${
                      isFound
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 scale-105'
                        : isActive
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 scale-105'
                        : 'bg-[#11192e] border-slate-700 text-slate-100'
                    }`}
                  >
                    {value}
                  </div>
                  <span className="text-xs font-mono text-slate-400 tabular-nums">[{i}]</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="p-4 rounded-xl border border-slate-800 bg-[#0f172a] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <span className="text-slate-200">{status}</span>
        <span className="text-slate-400 font-mono tabular-nums">Length: {arr.length}</span>
      </div>
    </div>
  );
}

/* -------------------- B. STACK VISUALIZER -------------------- */
export function StackVisualizer() {
  const INITIAL = [10, 24, 38];
  const MAX_CAP = 8;
  const [stack, setStack] = useState<number[]>(INITIAL);
  const [input, setInput] = useState('52');
  const [peekHighlight, setPeekHighlight] = useState(false);
  const [status, setStatus] = useState('Stack follows LIFO (Last-In, First-Out). Push and Pop act strictly at the top.');
  const [error, setError] = useState('');

  const handlePush = () => {
    setError('');
    setPeekHighlight(false);
    const num = Number(input.trim());
    if (input.trim() === '' || Number.isNaN(num) || !Number.isInteger(num)) {
      setError('Enter a valid integer to push.');
      return;
    }
    if (stack.length >= MAX_CAP) {
      setError(`Stack overflow: visualization capacity is capped at ${MAX_CAP} items.`);
      return;
    }
    setStack([...stack, num]);
    setStatus(`Pushed ${num} onto top index ${stack.length}.`);
  };

  const handlePop = () => {
    setError('');
    setPeekHighlight(false);
    if (stack.length === 0) {
      setError('Stack underflow: cannot pop from an empty stack.');
      return;
    }
    const topVal = stack[stack.length - 1];
    setStack(stack.slice(0, -1));
    setStatus(`Popped ${topVal} from the top of the stack.`);
  };

  const handlePeek = () => {
    setError('');
    if (stack.length === 0) {
      setError('Stack is empty; nothing to peek.');
      return;
    }
    setPeekHighlight(true);
    setStatus(`Peek: top element at index ${stack.length - 1} is ${stack[stack.length - 1]} (stack unchanged).`);
  };

  const handleReset = () => {
    setStack(INITIAL);
    setPeekHighlight(false);
    setError('');
    setStatus('Stack reset to initial 3 elements.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3 p-4 rounded-xl border border-slate-800 bg-[#0f172a]">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Value</label>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-28 bg-[#090e1a] border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
          />
        </div>
        <button
          type="button"
          onClick={handlePush}
          className="px-4 py-2 text-xs font-semibold bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-lg transition-colors cursor-pointer"
        >
          Push
        </button>
        <button
          type="button"
          onClick={handlePop}
          className="px-4 py-2 text-xs font-medium bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 border border-rose-500/30 rounded-lg transition-colors cursor-pointer"
        >
          Pop
        </button>
        <button
          type="button"
          onClick={handlePeek}
          className="px-4 py-2 text-xs font-medium bg-violet-500/20 hover:bg-violet-500/30 text-violet-200 border border-violet-500/30 rounded-lg transition-colors cursor-pointer"
        >
          Peek Top
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors ml-auto cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> Reset
        </button>
      </div>

      {error && (
        <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center p-6 rounded-xl border border-slate-800 bg-[#0b1120]">
        <div className="flex flex-col items-center">
          <div className="w-52 min-h-[260px] border-x-2 border-b-2 border-slate-700 rounded-b-xl p-3 flex flex-col-reverse justify-start gap-2 bg-[#090e1a]">
            {stack.length === 0 ? (
              <p className="m-auto text-xs text-slate-500">Empty Stack (top = -1)</p>
            ) : (
              stack.map((val, idx) => {
                const isTop = idx === stack.length - 1;
                return (
                  <div
                    key={`${idx}-${val}`}
                    className={`h-10 rounded-md border px-3 flex items-center justify-between font-mono text-sm tabular-nums ${
                      isTop && peekHighlight
                        ? 'bg-violet-500/25 border-violet-400 text-violet-100'
                        : isTop
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-100'
                        : 'bg-[#11192e] border-slate-700 text-slate-200'
                    }`}
                  >
                    <span className="text-xs text-slate-400">[{idx}]</span>
                    <span className="font-semibold">{val}</span>
                    <span className="text-[11px] text-cyan-300">{isTop ? 'TOP' : ''}</span>
                  </div>
                );
              })
            )}
          </div>
          <span className="mt-2 text-xs text-slate-400 font-mono tabular-nums">
            Top Pointer: {stack.length - 1} · Size: {stack.length}/{MAX_CAP}
          </span>
        </div>

        <div className="space-y-3 text-sm text-slate-300">
          <h3 className="font-display font-semibold text-slate-100">How LIFO Works</h3>
          <p className="text-slate-400 leading-relaxed">
            In a <strong className="text-slate-200">Last-In, First-Out</strong> stack, the most recently pushed element sits at <code className="text-cyan-300">top</code> and is the first element removed by <code className="text-cyan-300">pop()</code>.
          </p>
          <p className="text-xs text-slate-300 p-3 rounded-lg bg-[#0f172a] border border-slate-800">{status}</p>
        </div>
      </div>
    </div>
  );
}

/* -------------------- C. QUEUE VISUALIZER -------------------- */
export function QueueVisualizer() {
  const INITIAL = [101, 102, 103];
  const MAX_CAP = 9;
  const [queue, setQueue] = useState<number[]>(INITIAL);
  const [input, setInput] = useState('104');
  const [highlightEnd, setHighlightEnd] = useState<'front' | 'rear' | null>(null);
  const [status, setStatus] = useState('Queue follows FIFO (First-In, First-Out). Items enter at Rear and leave from Front.');
  const [error, setError] = useState('');

  const handleEnqueue = () => {
    setError('');
    const num = Number(input.trim());
    if (input.trim() === '' || Number.isNaN(num) || !Number.isInteger(num)) {
      setError('Enter a valid integer to enqueue.');
      return;
    }
    if (queue.length >= MAX_CAP) {
      setError(`Queue is full (capacity ${MAX_CAP}).`);
      return;
    }
    setQueue([...queue, num]);
    setHighlightEnd('rear');
    setStatus(`Enqueued ${num} at the Rear of the queue.`);
  };

  const handleDequeue = () => {
    setError('');
    if (queue.length === 0) {
      setError('Queue underflow: cannot dequeue from an empty queue.');
      return;
    }
    const frontVal = queue[0];
    setQueue(queue.slice(1));
    setHighlightEnd('front');
    setStatus(`Dequeued ${frontVal} from the Front of the queue.`);
  };

  const handleFront = () => {
    setError('');
    if (queue.length === 0) {
      setError('Queue is empty.');
      return;
    }
    setHighlightEnd('front');
    setStatus(`Front element is ${queue[0]}.`);
  };

  const handleRear = () => {
    setError('');
    if (queue.length === 0) {
      setError('Queue is empty.');
      return;
    }
    setHighlightEnd('rear');
    setStatus(`Rear element is ${queue[queue.length - 1]}.`);
  };

  const handleReset = () => {
    setQueue(INITIAL);
    setHighlightEnd(null);
    setError('');
    setStatus('Queue reset to initial items.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3 p-4 rounded-xl border border-slate-800 bg-[#0f172a]">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Value</label>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-28 bg-[#090e1a] border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
          />
        </div>
        <button
          type="button"
          onClick={handleEnqueue}
          className="px-4 py-2 text-xs font-semibold bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-lg transition-colors cursor-pointer"
        >
          Enqueue
        </button>
        <button
          type="button"
          onClick={handleDequeue}
          className="px-4 py-2 text-xs font-medium bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 border border-rose-500/30 rounded-lg transition-colors cursor-pointer"
        >
          Dequeue
        </button>
        <button
          type="button"
          onClick={handleFront}
          className="px-3.5 py-2 text-xs font-medium bg-blue-500/20 hover:bg-blue-500/30 text-blue-200 border border-blue-500/30 rounded-lg transition-colors cursor-pointer"
        >
          Inspect Front
        </button>
        <button
          type="button"
          onClick={handleRear}
          className="px-3.5 py-2 text-xs font-medium bg-violet-500/20 hover:bg-violet-500/30 text-violet-200 border border-violet-500/30 rounded-lg transition-colors cursor-pointer"
        >
          Inspect Rear
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors ml-auto cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> Reset
        </button>
      </div>

      {error && (
        <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <div className="p-6 rounded-xl border border-slate-800 bg-[#0b1120] space-y-5">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400">
          <span>← Dequeue (Front)</span>
          <span>Enqueue (Rear) ←</span>
        </div>

        <div className="min-h-[110px] border-y-2 border-slate-700/80 py-4 px-3 flex flex-wrap items-center justify-center gap-3 bg-[#090e1a] rounded-lg">
          {queue.length === 0 ? (
            <p className="text-xs text-slate-500">Queue is empty.</p>
          ) : (
            queue.map((val, i) => {
              const isFront = i === 0;
              const isRear = i === queue.length - 1;
              return (
                <div key={`${i}-${val}`} className="flex flex-col items-center gap-1">
                  <div
                    className={`w-16 h-14 rounded-lg border flex items-center justify-center font-mono text-sm font-semibold tabular-nums ${
                      isFront && highlightEnd === 'front'
                        ? 'bg-blue-500/25 border-blue-400 text-blue-100'
                        : isRear && highlightEnd === 'rear'
                        ? 'bg-violet-500/25 border-violet-400 text-violet-100'
                        : 'bg-[#11192e] border-slate-700 text-slate-100'
                    }`}
                  >
                    {val}
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    {isFront && isRear ? 'FRONT / REAR' : isFront ? 'FRONT' : isRear ? 'REAR' : `[${i}]`}
                  </span>
                </div>
              );
            })
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-300">
          <span>{status}</span>
          <span className="font-mono text-slate-400 tabular-nums">
            Front: {queue.length ? queue[0] : '—'} · Rear: {queue.length ? queue[queue.length - 1] : '—'} · Count: {queue.length}
          </span>
        </div>
      </div>
    </div>
  );
}

/* -------------------- D. LINKED LIST VISUALIZER -------------------- */
interface ListNodeItem {
  id: number;
  value: number;
}

export function LinkedListVisualizer() {
  const INITIAL: ListNodeItem[] = [
    { id: 1, value: 12 },
    { id: 2, value: 28 },
    { id: 3, value: 45 },
    { id: 4, value: 63 },
  ];
  const [nodes, setNodes] = useState<ListNodeItem[]>(INITIAL);
  const [nextId, setNextId] = useState(5);
  const [valInput, setValInput] = useState('34');
  const [activeNodeId, setActiveNodeId] = useState<number | null>(null);
  const [foundNodeId, setFoundNodeId] = useState<number | null>(null);
  const [status, setStatus] = useState('Singly Linked List connects nodes sequentially via `next` pointers.');
  const [error, setError] = useState('');
  const [isTraversing, setIsTraversing] = useState(false);

  useEffect(() => {
    return () => setIsTraversing(false);
  }, []);

  const parseVal = (): number | null => {
    const n = Number(valInput.trim());
    if (valInput.trim() === '' || Number.isNaN(n) || !Number.isInteger(n)) {
      setError('Enter a valid integer value.');
      return null;
    }
    return n;
  };

  const handleInsertHead = () => {
    setError('');
    setFoundNodeId(null);
    const val = parseVal();
    if (val === null) return;
    if (nodes.length >= 9) {
      setError('Maximum visualization length (9 nodes) reached.');
      return;
    }
    const newNode = { id: nextId, value: val };
    setNextId((id) => id + 1);
    setNodes([newNode, ...nodes]);
    setActiveNodeId(newNode.id);
    setStatus(`Inserted ${val} at HEAD in O(1). New node points to previous head.`);
  };

  const handleInsertTail = () => {
    setError('');
    setFoundNodeId(null);
    const val = parseVal();
    if (val === null) return;
    if (nodes.length >= 9) {
      setError('Maximum visualization length (9 nodes) reached.');
      return;
    }
    const newNode = { id: nextId, value: val };
    setNextId((id) => id + 1);
    setNodes([...nodes, newNode]);
    setActiveNodeId(newNode.id);
    setStatus(`Appended ${val} at TAIL; previous tail's next pointer updated to new node.`);
  };

  const handleDeleteValue = () => {
    setError('');
    setFoundNodeId(null);
    const val = parseVal();
    if (val === null) return;
    const idx = nodes.findIndex((n) => n.value === val);
    if (idx === -1) {
      setError(`Node with value ${val} not found in the list.`);
      return;
    }
    const removed = nodes[idx];
    setNodes(nodes.filter((n) => n.id !== removed.id));
    setActiveNodeId(null);
    setStatus(`Deleted first node with value ${val} (position ${idx}) and relinked pointer.`);
  };

  const handleSearch = () => {
    setError('');
    setFoundNodeId(null);
    setActiveNodeId(null);
    const val = parseVal();
    if (val === null) return;
    if (nodes.length === 0) {
      setError('Linked list is empty.');
      return;
    }
    setIsTraversing(true);
    let i = 0;
    const timer = window.setInterval(() => {
      if (i >= nodes.length) {
        window.clearInterval(timer);
        setActiveNodeId(null);
        setIsTraversing(false);
        setStatus(`Reached NULL without finding ${val}.`);
        return;
      }
      const current = nodes[i];
      setActiveNodeId(current.id);
      if (current.value === val) {
        window.clearInterval(timer);
        setFoundNodeId(current.id);
        setIsTraversing(false);
        setStatus(`Found ${val} at node #${i} after traversing ${i + 1} pointer(s).`);
        return;
      }
      setStatus(`Visiting node[${i}] = ${current.value}, following next pointer...`);
      i++;
    }, 380);
  };

  const handleReset = () => {
    setNodes(INITIAL);
    setNextId(5);
    setActiveNodeId(null);
    setFoundNodeId(null);
    setError('');
    setIsTraversing(false);
    setStatus('Linked List reset to initial 4 nodes.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3 p-4 rounded-xl border border-slate-800 bg-[#0f172a]">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Node Value</label>
          <input
            type="text"
            value={valInput}
            onChange={(e) => setValInput(e.target.value)}
            className="w-28 bg-[#090e1a] border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
          />
        </div>
        <button
          type="button"
          disabled={isTraversing}
          onClick={handleInsertHead}
          className="px-3.5 py-2 text-xs font-semibold bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
        >
          Insert at Head
        </button>
        <button
          type="button"
          disabled={isTraversing}
          onClick={handleInsertTail}
          className="px-3.5 py-2 text-xs font-medium bg-blue-500/20 hover:bg-blue-500/30 text-blue-200 border border-blue-500/30 rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
        >
          Insert at End
        </button>
        <button
          type="button"
          disabled={isTraversing}
          onClick={handleDeleteValue}
          className="px-3.5 py-2 text-xs font-medium bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 border border-rose-500/30 rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
        >
          Delete Value
        </button>
        <button
          type="button"
          disabled={isTraversing}
          onClick={handleSearch}
          className="px-3.5 py-2 text-xs font-medium bg-violet-500/20 hover:bg-violet-500/30 text-violet-200 border border-violet-500/30 rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
        >
          Search Node
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors ml-auto cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> Reset
        </button>
      </div>

      {error && (
        <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <div className="p-6 rounded-xl border border-slate-800 bg-[#0b1120] min-h-[170px] flex items-center overflow-x-auto">
        {nodes.length === 0 ? (
          <p className="mx-auto text-sm font-mono text-slate-400">HEAD → NULL</p>
        ) : (
          <div className="flex items-center gap-2 mx-auto py-2">
            <span className="text-xs font-mono text-cyan-400 px-2 py-1 rounded bg-cyan-500/10 border border-cyan-500/25">
              HEAD
            </span>
            <ArrowRight className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
            {nodes.map((node) => {
              const isFound = foundNodeId === node.id;
              const isActive = activeNodeId === node.id;
              return (
                <div key={node.id} className="flex items-center gap-2 shrink-0">
                  <div
                    className={`flex items-stretch rounded-lg border overflow-hidden transition-transform duration-150 ${
                      isFound
                        ? 'border-emerald-400 bg-emerald-500/20 scale-105'
                        : isActive
                        ? 'border-cyan-400 bg-cyan-500/20 scale-105'
                        : 'border-slate-700 bg-[#11192e]'
                    }`}
                  >
                    <div className="px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-100 tabular-nums border-r border-slate-700/80">
                      {node.value}
                    </div>
                    <div className="px-2.5 py-2.5 text-[11px] font-mono text-slate-400 flex items-center">
                      next
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-cyan-500/70 shrink-0" aria-hidden="true" />
                </div>
              );
            })}
            <span className="text-xs font-mono text-slate-400 px-2.5 py-1 rounded bg-slate-800/80 border border-slate-700">
              NULL
            </span>
          </div>
        )}
      </div>

      <div className="p-4 rounded-xl border border-slate-800 bg-[#0f172a] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <span className="text-slate-200">{status}</span>
        <span className="font-mono text-slate-400 tabular-nums">Nodes: {nodes.length}</span>
      </div>
    </div>
  );
}
