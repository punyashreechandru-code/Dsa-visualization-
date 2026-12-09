import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward, Shuffle } from 'lucide-react';

/* -------------------- E. SEARCHING VISUALIZER -------------------- */
interface SearchStep {
  array: number[];
  current: number | null;
  low?: number;
  high?: number;
  mid?: number;
  foundIndex: number | null;
  comparisons: number;
  message: string;
  done: boolean;
}

function generateLinearSearchSteps(arr: number[], target: number): SearchStep[] {
  const steps: SearchStep[] = [
    {
      array: [...arr],
      current: null,
      foundIndex: null,
      comparisons: 0,
      message: `Starting Linear Search for target ${target}.`,
      done: false,
    },
  ];
  let comparisons = 0;
  for (let i = 0; i < arr.length; i++) {
    comparisons++;
    const match = arr[i] === target;
    steps.push({
      array: [...arr],
      current: i,
      foundIndex: match ? i : null,
      comparisons,
      message: match
        ? `Match! arr[${i}] == ${target} after ${comparisons} comparison(s).`
        : `Checked arr[${i}] = ${arr[i]} != ${target}. Moving to next element.`,
      done: match,
    });
    if (match) return steps;
  }
  steps.push({
    array: [...arr],
    current: null,
    foundIndex: null,
    comparisons,
    message: `Target ${target} not found after ${comparisons} comparisons.`,
    done: true,
  });
  return steps;
}

function generateBinarySearchSteps(rawArr: number[], target: number): SearchStep[] {
  const arr = [...rawArr].sort((a, b) => a - b);
  let low = 0;
  let high = arr.length - 1;
  let comparisons = 0;

  const steps: SearchStep[] = [
    {
      array: arr,
      current: null,
      low,
      high,
      foundIndex: null,
      comparisons: 0,
      message: `Sorted array for Binary Search. Initial range [${low}..${high}].`,
      done: false,
    },
  ];

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    comparisons++;
    if (arr[mid] === target) {
      steps.push({
        array: arr,
        current: mid,
        low,
        high,
        mid,
        foundIndex: mid,
        comparisons,
        message: `Found ${target} at mid index ${mid} in ${comparisons} comparison(s).`,
        done: true,
      });
      return steps;
    }
    if (arr[mid] < target) {
      steps.push({
        array: arr,
        current: mid,
        low,
        high,
        mid,
        foundIndex: null,
        comparisons,
        message: `arr[${mid}] = ${arr[mid]} < ${target}. Discarding left half; setting low = ${mid + 1}.`,
        done: false,
      });
      low = mid + 1;
    } else {
      steps.push({
        array: arr,
        current: mid,
        low,
        high,
        mid,
        foundIndex: null,
        comparisons,
        message: `arr[${mid}] = ${arr[mid]} > ${target}. Discarding right half; setting high = ${mid - 1}.`,
        done: false,
      });
      high = mid - 1;
    }
  }

  steps.push({
    array: arr,
    current: null,
    low,
    high,
    foundIndex: null,
    comparisons,
    message: `Range exhausted (low > high). Target ${target} not found (${comparisons} comparisons).`,
    done: true,
  });
  return steps;
}

export function SearchingVisualizer() {
  const DEFAULT_DATA = [7, 14, 21, 29, 35, 42, 56, 68, 74, 89];
  const [algo, setAlgo] = useState<'linear' | 'binary'>('binary');
  const [arrayInput, setArrayInput] = useState(DEFAULT_DATA.join(', '));
  const [targetInput, setTargetInput] = useState('42');
  const [steps, setSteps] = useState<SearchStep[]>(() => generateBinarySearchSteps(DEFAULT_DATA, 42));
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(steps.length - 1, prev + 1));
    }, 650);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIdx, steps.length]);

  const rebuild = (nextAlgo: 'linear' | 'binary' = algo) => {
    setError('');
    setIsPlaying(false);
    const parsed = arrayInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map(Number);

    if (parsed.length === 0 || parsed.some((n) => Number.isNaN(n))) {
      setError('Enter comma-separated numbers (e.g., 7, 14, 21, 35).');
      return;
    }
    if (parsed.length > 14) {
      setError('Please enter at most 14 numbers for clear step visualization.');
      return;
    }
    const target = Number(targetInput.trim());
    if (targetInput.trim() === '' || Number.isNaN(target)) {
      setError('Enter a valid numeric target.');
      return;
    }

    const generated =
      nextAlgo === 'linear' ? generateLinearSearchSteps(parsed, target) : generateBinarySearchSteps(parsed, target);
    setSteps(generated);
    setStepIdx(0);
  };

  const current = steps[stepIdx] ?? steps[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3 p-4 rounded-xl border border-slate-800 bg-[#0f172a]">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#090e1a] border border-slate-800">
          <button
            type="button"
            onClick={() => {
              setAlgo('linear');
              rebuild('linear');
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              algo === 'linear' ? 'bg-cyan-400 text-slate-950 font-semibold' : 'text-slate-300 hover:text-white'
            }`}
          >
            Linear Search
          </button>
          <button
            type="button"
            onClick={() => {
              setAlgo('binary');
              rebuild('binary');
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              algo === 'binary' ? 'bg-cyan-400 text-slate-950 font-semibold' : 'text-slate-300 hover:text-white'
            }`}
          >
            Binary Search
          </button>
        </div>

        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs text-slate-400 mb-1">Dataset (comma-separated)</label>
          <input
            type="text"
            value={arrayInput}
            onChange={(e) => setArrayInput(e.target.value)}
            className="w-full bg-[#090e1a] border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Target</label>
          <input
            type="text"
            value={targetInput}
            onChange={(e) => setTargetInput(e.target.value)}
            className="w-24 bg-[#090e1a] border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
          />
        </div>
        <button
          type="button"
          onClick={() => rebuild(algo)}
          className="px-4 py-2 text-xs font-semibold bg-blue-500 hover:bg-blue-400 text-white rounded-lg transition-colors cursor-pointer"
        >
          Apply Input
        </button>
      </div>

      {error && (
        <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {/* Stage */}
      <div className="p-6 rounded-xl border border-slate-800 bg-[#0b1120] space-y-6">
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {current.array.map((val, idx) => {
            const isFound = current.foundIndex === idx;
            const isCurrent = current.current === idx;
            const inRange =
              algo === 'linear' ||
              current.low === undefined ||
              current.high === undefined ||
              (idx >= current.low && idx <= current.high);

            return (
              <div key={`${idx}-${val}`} className="flex flex-col items-center gap-1.5">
                <div
                  className={`w-14 h-14 rounded-lg border flex items-center justify-center font-mono text-sm font-semibold tabular-nums transition-all duration-150 ${
                    isFound
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100 scale-105'
                      : isCurrent
                      ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100 scale-105'
                      : inRange
                      ? 'bg-[#11192e] border-slate-700 text-slate-100'
                      : 'bg-[#090e1a] border-slate-800/70 text-slate-600'
                  }`}
                >
                  {val}
                </div>
                <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                  [{idx}]
                  {algo === 'binary' && current.mid === idx ? ' mid' : ''}
                  {algo === 'binary' && current.low === idx ? ' L' : ''}
                  {algo === 'binary' && current.high === idx ? ' H' : ''}
                </span>
              </div>
            );
          })}
        </div>

        {/* Playback Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800/80">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              disabled={stepIdx >= steps.length - 1 && !isPlaying}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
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

          <div className="text-xs font-mono text-slate-300 tabular-nums">
            Step {stepIdx + 1}/{steps.length} · Comparisons: {current.comparisons}
          </div>
        </div>
      </div>

      <div className="p-4 rounded-xl border border-slate-800 bg-[#0f172a] text-xs text-slate-200">
        {current.message}
      </div>
    </div>
  );
}

/* -------------------- F. SORTING VISUALIZER -------------------- */
type SortAlgo = 'bubble' | 'selection' | 'insertion';

interface SortStep {
  array: number[];
  comparing: number[];
  swapped: number[];
  sorted: number[];
  comparisons: number;
  swaps: number;
  message: string;
}

function buildSortSteps(input: number[], algo: SortAlgo): SortStep[] {
  const arr = [...input];
  const n = arr.length;
  const steps: SortStep[] = [
    {
      array: [...arr],
      comparing: [],
      swapped: [],
      sorted: [],
      comparisons: 0,
      swaps: 0,
      message: `Ready to run ${algo.charAt(0).toUpperCase() + algo.slice(1)} Sort on ${n} elements.`,
    },
  ];

  let comparisons = 0;
  let swaps = 0;
  const sortedSet = new Set<number>();

  if (algo === 'bubble') {
    for (let i = 0; i < n - 1; i++) {
      let anySwap = false;
      for (let j = 0; j < n - i - 1; j++) {
        comparisons++;
        steps.push({
          array: [...arr],
          comparing: [j, j + 1],
          swapped: [],
          sorted: Array.from(sortedSet),
          comparisons,
          swaps,
          message: `Comparing arr[${j}] (${arr[j]}) and arr[${j + 1}] (${arr[j + 1]}).`,
        });
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          swaps++;
          anySwap = true;
          steps.push({
            array: [...arr],
            comparing: [],
            swapped: [j, j + 1],
            sorted: Array.from(sortedSet),
            comparisons,
            swaps,
            message: `Swapped indices ${j} and ${j + 1} because ${arr[j + 1]} > ${arr[j]}.`,
          });
        }
      }
      sortedSet.add(n - 1 - i);
      if (!anySwap) {
        for (let k = 0; k < n; k++) sortedSet.add(k);
        break;
      }
    }
    for (let k = 0; k < n; k++) sortedSet.add(k);
  } else if (algo === 'selection') {
    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      for (let j = i + 1; j < n; j++) {
        comparisons++;
        steps.push({
          array: [...arr],
          comparing: [minIdx, j],
          swapped: [],
          sorted: Array.from(sortedSet),
          comparisons,
          swaps,
          message: `Comparing current minimum arr[${minIdx}] (${arr[minIdx]}) with arr[${j}] (${arr[j]}).`,
        });
        if (arr[j] < arr[minIdx]) {
          minIdx = j;
        }
      }
      if (minIdx !== i) {
        [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
        swaps++;
        steps.push({
          array: [...arr],
          comparing: [],
          swapped: [i, minIdx],
          sorted: Array.from(sortedSet),
          comparisons,
          swaps,
          message: `Placed smallest element ${arr[i]} into index ${i}.`,
        });
      }
      sortedSet.add(i);
    }
    sortedSet.add(n - 1);
  } else {
    sortedSet.add(0);
    for (let i = 1; i < n; i++) {
      const key = arr[i];
      let j = i - 1;
      steps.push({
        array: [...arr],
        comparing: [i],
        swapped: [],
        sorted: Array.from(sortedSet),
        comparisons,
        swaps,
        message: `Picking key = ${key} at index ${i} to insert into sorted prefix.`,
      });
      while (j >= 0) {
        comparisons++;
        steps.push({
          array: [...arr],
          comparing: [j, j + 1],
          swapped: [],
          sorted: Array.from(sortedSet),
          comparisons,
          swaps,
          message: `Comparing arr[${j}] (${arr[j]}) > key (${key}).`,
        });
        if (arr[j] > key) {
          arr[j + 1] = arr[j];
          swaps++;
          steps.push({
            array: [...arr],
            comparing: [],
            swapped: [j, j + 1],
            sorted: Array.from(sortedSet),
            comparisons,
            swaps,
            message: `Shifted ${arr[j]} rightward to index ${j + 1}.`,
          });
          j--;
        } else {
          break;
        }
      }
      arr[j + 1] = key;
      sortedSet.add(i);
    }
    for (let k = 0; k < n; k++) sortedSet.add(k);
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapped: [],
    sorted: Array.from({ length: n }, (_, i) => i),
    comparisons,
    swaps,
    message: `Sorting complete! Total comparisons: ${comparisons}, swaps/shifts: ${swaps}.`,
  });

  return steps;
}

export function SortingVisualizer() {
  const DEFAULT_BARS = [48, 19, 73, 31, 86, 12, 57, 40];
  const [algo, setAlgo] = useState<SortAlgo>('bubble');
  const [rawInput, setRawInput] = useState(DEFAULT_BARS.join(', '));
  const [steps, setSteps] = useState<SortStep[]>(() => buildSortSteps(DEFAULT_BARS, 'bubble'));
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(450);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(steps.length - 1, prev + 1));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIdx, steps.length, speedMs]);

  const rebuild = (nextAlgo: SortAlgo = algo, customStr: string = rawInput) => {
    setError('');
    setIsPlaying(false);
    const nums = customStr
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map(Number);

    if (nums.length < 2 || nums.some((n) => Number.isNaN(n) || n <= 0)) {
      setError('Enter at least 2 positive numbers separated by commas.');
      return;
    }
    if (nums.length > 14) {
      setError('Keep dataset to 14 numbers or fewer for clear visualization.');
      return;
    }

    setSteps(buildSortSteps(nums, nextAlgo));
    setStepIdx(0);
  };

  const handleRandomize = () => {
    const next = Array.from({ length: 8 }, () => Math.floor(Math.random() * 85) + 10);
    const str = next.join(', ');
    setRawInput(str);
    rebuild(algo, str);
  };

  const current = steps[stepIdx] ?? steps[0];
  const maxVal = Math.max(...current.array, 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3 p-4 rounded-xl border border-slate-800 bg-[#0f172a]">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#090e1a] border border-slate-800">
          {(['bubble', 'selection', 'insertion'] as SortAlgo[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setAlgo(id);
                rebuild(id);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                algo === id ? 'bg-cyan-400 text-slate-950 font-semibold' : 'text-slate-300 hover:text-white'
              }`}
            >
              {id} Sort
            </button>
          ))}
        </div>

        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs text-slate-400 mb-1">Values (positive numbers)</label>
          <input
            type="text"
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            className="w-full bg-[#090e1a] border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
          />
        </div>
        <button
          type="button"
          onClick={() => rebuild(algo)}
          className="px-3.5 py-2 text-xs font-semibold bg-blue-500 hover:bg-blue-400 text-white rounded-lg transition-colors cursor-pointer"
        >
          Apply
        </button>
        <button
          type="button"
          onClick={handleRandomize}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5" aria-hidden="true" /> Randomize
        </button>
      </div>

      {error && (
        <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {/* Bars */}
      <div className="p-6 rounded-xl border border-slate-800 bg-[#0b1120] space-y-6">
        <div className="h-56 flex items-end justify-center gap-2 sm:gap-3 pt-6">
          {current.array.map((val, idx) => {
            const isSwapped = current.swapped.includes(idx);
            const isComparing = current.comparing.includes(idx);
            const isSorted = current.sorted.includes(idx);
            const heightPct = Math.max(14, Math.round((val / maxVal) * 100));

            return (
              <div key={idx} className="flex-1 max-w-[54px] h-full flex flex-col items-center justify-end gap-1.5">
                <span className="text-xs font-mono text-slate-300 tabular-nums">{val}</span>
                <div
                  style={{ height: `${heightPct}%` }}
                  className={`w-full rounded-t-md border transition-all duration-150 ${
                    isSwapped
                      ? 'bg-amber-500/40 border-amber-400'
                      : isComparing
                      ? 'bg-cyan-500/40 border-cyan-400'
                      : isSorted
                      ? 'bg-emerald-500/35 border-emerald-400'
                      : 'bg-blue-500/25 border-blue-500/50'
                  }`}
                />
                <span className="text-[11px] font-mono text-slate-500 tabular-nums">[{idx}]</span>
              </div>
            );
          })}
        </div>

        {/* Legend + Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (stepIdx >= steps.length - 1) setStepIdx(0);
                setIsPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-lg transition-colors cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" aria-hidden="true" /> : <Play className="w-3.5 h-3.5" aria-hidden="true" />}
              {isPlaying ? 'Pause' : stepIdx > 0 && stepIdx < steps.length - 1 ? 'Resume' : 'Start'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((i) => Math.max(0, i - 1));
              }}
              disabled={stepIdx === 0}
              className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg disabled:opacity-40 cursor-pointer"
            >
              <SkipBack className="w-3.5 h-3.5" aria-hidden="true" /> Prev
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((i) => Math.min(steps.length - 1, i + 1));
              }}
              disabled={stepIdx >= steps.length - 1}
              className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg disabled:opacity-40 cursor-pointer"
            >
              Next <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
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

          <div className="flex items-center gap-3 text-xs text-slate-300">
            <label htmlFor="sort-speed" className="text-slate-400 whitespace-nowrap">
              Interval: {speedMs}ms
            </label>
            <input
              id="sort-speed"
              type="range"
              min={150}
              max={950}
              step={50}
              value={speedMs}
              onChange={(e) => setSpeedMs(Number(e.target.value))}
              className="w-24 accent-cyan-400 cursor-pointer"
            />
          </div>
        </div>
      </div>

      <div className="p-4 rounded-xl border border-slate-800 bg-[#0f172a] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <span className="text-slate-200">{current.message}</span>
        <span className="font-mono text-slate-400 tabular-nums">
          Step {stepIdx + 1}/{steps.length} · Comparisons: {current.comparisons} · Swaps: {current.swaps}
        </span>
      </div>
    </div>
  );
}
