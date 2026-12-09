import { useEffect, useState } from 'react';
import { Play, Plus, RotateCcw, Search } from 'lucide-react';

/* -------------------- G. BINARY SEARCH TREE VISUALIZER -------------------- */
interface BstNode {
  value: number;
  left: BstNode | null;
  right: BstNode | null;
}

function insertBst(root: BstNode | null, value: number): BstNode {
  if (!root) return { value, left: null, right: null };
  if (value < root.value) {
    return { ...root, left: insertBst(root.left, value) };
  }
  if (value > root.value) {
    return { ...root, right: insertBst(root.right, value) };
  }
  return root;
}

function containsBst(root: BstNode | null, value: number): boolean {
  if (!root) return false;
  if (root.value === value) return true;
  return value < root.value ? containsBst(root.left, value) : containsBst(root.right, value);
}

interface PositionedNode {
  value: number;
  x: number;
  y: number;
  parentX?: number;
  parentY?: number;
}

function layoutTree(
  node: BstNode | null,
  x: number,
  y: number,
  spread: number,
  acc: PositionedNode[],
  parentX?: number,
  parentY?: number
) {
  if (!node) return;
  acc.push({ value: node.value, x, y, parentX, parentY });
  layoutTree(node.left, x - spread, y + 70, spread * 0.54, acc, x, y);
  layoutTree(node.right, x + spread, y + 70, spread * 0.54, acc, x, y);
}

function getTraversal(node: BstNode | null, order: 'inorder' | 'preorder' | 'postorder', out: number[] = []): number[] {
  if (!node) return out;
  if (order === 'preorder') out.push(node.value);
  getTraversal(node.left, order, out);
  if (order === 'inorder') out.push(node.value);
  getTraversal(node.right, order, out);
  if (order === 'postorder') out.push(node.value);
  return out;
}

function buildInitialBst(): BstNode {
  let root: BstNode | null = null;
  for (const v of [50, 30, 70, 20, 40, 60, 80]) {
    root = insertBst(root, v);
  }
  return root as BstNode;
}

export function TreeVisualizer() {
  const [root, setRoot] = useState<BstNode | null>(buildInitialBst);
  const [inputVal, setInputVal] = useState('45');
  const [highlighted, setHighlighted] = useState<number | null>(null);
  const [visitedOrder, setVisitedOrder] = useState<number[]>([]);
  const [status, setStatus] = useState('Binary Search Tree initialized with [50, 30, 70, 20, 40, 60, 80].');
  const [error, setError] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);

  const positioned: PositionedNode[] = [];
  layoutTree(root, 320, 42, 130, positioned);

  const handleInsert = () => {
    setError('');
    setVisitedOrder([]);
    const v = Number(inputVal.trim());
    if (inputVal.trim() === '' || Number.isNaN(v) || !Number.isInteger(v)) {
      setError('Enter a valid integer to insert.');
      return;
    }
    if (containsBst(root, v)) {
      setError(`Value ${v} is already in the BST (duplicates ignored).`);
      return;
    }
    if (positioned.length >= 15) {
      setError('Tree capped at 15 nodes for clean visual layout.');
      return;
    }
    setRoot((prev) => insertBst(prev, v));
    setHighlighted(v);
    setStatus(`Inserted ${v} following BST ordering (left < root < right).`);
  };

  const handleSearch = () => {
    setError('');
    setVisitedOrder([]);
    const v = Number(inputVal.trim());
    if (inputVal.trim() === '' || Number.isNaN(v) || !Number.isInteger(v)) {
      setError('Enter a valid integer to search.');
      return;
    }
    const path: number[] = [];
    let curr = root;
    while (curr) {
      path.push(curr.value);
      if (curr.value === v) break;
      curr = v < curr.value ? curr.left : curr.right;
    }

    setIsAnimating(true);
    let i = 0;
    const timer = window.setInterval(() => {
      if (i >= path.length) {
        window.clearInterval(timer);
        setIsAnimating(false);
        const found = path[path.length - 1] === v;
        setStatus(found ? `Found ${v} along path [${path.join(' → ')}].` : `Value ${v} not found after checking [${path.join(' → ')}].`);
        return;
      }
      setHighlighted(path[i]);
      setVisitedOrder(path.slice(0, i + 1));
      i++;
    }, 480);
  };

  const runTraversal = (mode: 'inorder' | 'preorder' | 'postorder') => {
    setError('');
    const seq = getTraversal(root, mode);
    setVisitedOrder([]);
    setHighlighted(null);
    setIsAnimating(true);
    let i = 0;
    const timer = window.setInterval(() => {
      if (i >= seq.length) {
        window.clearInterval(timer);
        setIsAnimating(false);
        setStatus(`${mode.charAt(0).toUpperCase() + mode.slice(1)} traversal complete: [${seq.join(', ')}].`);
        return;
      }
      setHighlighted(seq[i]);
      setVisitedOrder(seq.slice(0, i + 1));
      i++;
    }, 450);
  };

  const handleReset = () => {
    setRoot(buildInitialBst());
    setHighlighted(null);
    setVisitedOrder([]);
    setError('');
    setIsAnimating(false);
    setStatus('BST reset to balanced 7-node starter tree.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-2.5 p-4 rounded-xl border border-slate-800 bg-[#0f172a]">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Node Value</label>
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="w-24 bg-[#090e1a] border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-mono text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
          />
        </div>
        <button
          type="button"
          disabled={isAnimating}
          onClick={handleInsert}
          className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-lg disabled:opacity-40 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Insert
        </button>
        <button
          type="button"
          disabled={isAnimating}
          onClick={handleSearch}
          className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-medium bg-blue-500/20 hover:bg-blue-500/30 text-blue-200 border border-blue-500/30 rounded-lg disabled:opacity-40 cursor-pointer"
        >
          <Search className="w-3.5 h-3.5" aria-hidden="true" /> Search
        </button>
        <button
          type="button"
          disabled={isAnimating}
          onClick={() => runTraversal('inorder')}
          className="px-3 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg disabled:opacity-40 cursor-pointer"
        >
          Inorder
        </button>
        <button
          type="button"
          disabled={isAnimating}
          onClick={() => runTraversal('preorder')}
          className="px-3 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg disabled:opacity-40 cursor-pointer"
        >
          Preorder
        </button>
        <button
          type="button"
          disabled={isAnimating}
          onClick={() => runTraversal('postorder')}
          className="px-3 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg disabled:opacity-40 cursor-pointer"
        >
          Postorder
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg ml-auto cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> Reset
        </button>
      </div>

      {error && (
        <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <div className="p-4 rounded-xl border border-slate-800 bg-[#0b1120] overflow-x-auto">
        <svg viewBox="0 0 640 310" className="w-full min-w-[500px] h-[300px]">
          {positioned.map(
            (n) =>
              n.parentX !== undefined &&
              n.parentY !== undefined && (
                <line
                  key={`edge-${n.value}`}
                  x1={n.parentX}
                  y1={n.parentY}
                  x2={n.x}
                  y2={n.y}
                  stroke="#334155"
                  strokeWidth="2"
                />
              )
          )}
          {positioned.map((n) => {
            const isCurrent = highlighted === n.value;
            const isVisited = visitedOrder.includes(n.value);
            return (
              <g key={`node-${n.value}`}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r="20"
                  fill={isCurrent ? '#0891b2' : isVisited ? '#1e3a8a' : '#11192e'}
                  stroke={isCurrent ? '#22d3ee' : isVisited ? '#60a5fa' : '#475569'}
                  strokeWidth="2.2"
                />
                <text
                  x={n.x}
                  y={n.y + 5}
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="13"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                >
                  {n.value}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="p-4 rounded-xl border border-slate-800 bg-[#0f172a] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <span className="text-slate-200">{status}</span>
        {visitedOrder.length > 0 && (
          <span className="font-mono text-cyan-300">Order: [{visitedOrder.join(' → ')}]</span>
        )}
      </div>
    </div>
  );
}

/* -------------------- H. GRAPH BFS / DFS VISUALIZER -------------------- */
interface GraphNode {
  id: string;
  x: number;
  y: number;
}

const PRESET_NODES: GraphNode[] = [
  { id: 'A', x: 140, y: 65 },
  { id: 'B', x: 320, y: 45 },
  { id: 'C', x: 500, y: 75 },
  { id: 'D', x: 110, y: 205 },
  { id: 'E', x: 310, y: 185 },
  { id: 'F', x: 505, y: 215 },
];

const PRESET_EDGES: [string, string][] = [
  ['A', 'B'],
  ['A', 'D'],
  ['B', 'C'],
  ['B', 'E'],
  ['D', 'E'],
  ['E', 'F'],
  ['C', 'F'],
];

const NODE_POSITIONS: { x: number; y: number }[] = [
  { x: 220, y: 120 },
  { x: 410, y: 115 },
  { x: 220, y: 255 },
  { x: 410, y: 255 },
];

export function GraphVisualizer() {
  const [nodes, setNodes] = useState<GraphNode[]>(PRESET_NODES);
  const [edges, setEdges] = useState<[string, string][]>(PRESET_EDGES);
  const [fromNode, setFromNode] = useState('A');
  const [toNode, setToNode] = useState('E');
  const [startNode, setStartNode] = useState('A');
  const [visited, setVisited] = useState<string[]>([]);
  const [activeNode, setActiveNode] = useState<string | null>(null);
  const [status, setStatus] = useState('Undirected graph loaded. Run BFS (level-order) or DFS (depth-first) from a start node.');
  const [error, setError] = useState('');
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    return () => setIsRunning(false);
  }, []);

  const buildAdj = () => {
    const adj = new Map<string, string[]>();
    nodes.forEach((n) => adj.set(n.id, []));
    edges.forEach(([u, v]) => {
      adj.get(u)?.push(v);
      adj.get(v)?.push(u);
    });
    adj.forEach((list) => list.sort());
    return adj;
  };

  const handleAddNode = () => {
    setError('');
    if (nodes.length >= 10) {
      setError('Graph visualization capped at 10 nodes.');
      return;
    }
    const nextLetter = String.fromCharCode(65 + nodes.length);
    const pos = NODE_POSITIONS[(nodes.length - 6) % NODE_POSITIONS.length];
    setNodes([...nodes, { id: nextLetter, x: pos.x, y: pos.y }]);
    setStatus(`Added vertex ${nextLetter}. Add an edge to connect it to the graph.`);
  };

  const handleAddEdge = () => {
    setError('');
    if (fromNode === toNode) {
      setError('Choose two distinct nodes to connect.');
      return;
    }
    const exists = edges.some(
      ([u, v]) => (u === fromNode && v === toNode) || (u === toNode && v === fromNode)
    );
    if (exists) {
      setError(`Edge between ${fromNode} and ${toNode} already exists.`);
      return;
    }
    setEdges([...edges, [fromNode, toNode]]);
    setStatus(`Added undirected edge ${fromNode} — ${toNode}.`);
  };

  const runTraversal = (mode: 'bfs' | 'dfs') => {
    setError('');
    const adj = buildAdj();
    const order: string[] = [];
    const seen = new Set<string>();

    if (mode === 'bfs') {
      const queue: string[] = [startNode];
      seen.add(startNode);
      while (queue.length > 0) {
        const curr = queue.shift()!;
        order.push(curr);
        for (const nbr of adj.get(curr) ?? []) {
          if (!seen.has(nbr)) {
            seen.add(nbr);
            queue.push(nbr);
          }
        }
      }
    } else {
      const dfs = (u: string) => {
        seen.add(u);
        order.push(u);
        for (const nbr of adj.get(u) ?? []) {
          if (!seen.has(nbr)) dfs(nbr);
        }
      };
      dfs(startNode);
    }

    setVisited([]);
    setActiveNode(null);
    setIsRunning(true);
    let i = 0;
    const timer = window.setInterval(() => {
      if (i >= order.length) {
        window.clearInterval(timer);
        setActiveNode(null);
        setIsRunning(false);
        setStatus(`${mode.toUpperCase()} complete from ${startNode}. Visited order: ${order.join(' → ')}.`);
        return;
      }
      setActiveNode(order[i]);
      setVisited(order.slice(0, i + 1));
      setStatus(`${mode.toUpperCase()} visiting node ${order[i]}...`);
      i++;
    }, 520);
  };

  const handleReset = () => {
    setNodes(PRESET_NODES);
    setEdges(PRESET_EDGES);
    setVisited([]);
    setActiveNode(null);
    setError('');
    setIsRunning(false);
    setStatus('Graph reset to default 6-vertex network.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3 p-4 rounded-xl border border-slate-800 bg-[#0f172a]">
        <button
          type="button"
          disabled={isRunning}
          onClick={handleAddNode}
          className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg disabled:opacity-40 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Add Node
        </button>

        <div className="flex items-end gap-2">
          <div>
            <label className="block text-xs text-slate-400 mb-1">From</label>
            <select
              value={fromNode}
              onChange={(e) => setFromNode(e.target.value)}
              className="bg-[#090e1a] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
            >
              {nodes.map((n) => (
                <option key={n.id} value={n.id}>{n.id}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">To</label>
            <select
              value={toNode}
              onChange={(e) => setToNode(e.target.value)}
              className="bg-[#090e1a] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
            >
              {nodes.map((n) => (
                <option key={n.id} value={n.id}>{n.id}</option>
              ))}
            </select>
          </div>
          <button
            type="button"
            disabled={isRunning}
            onClick={handleAddEdge}
            className="px-3 py-2 text-xs font-medium bg-blue-500/20 hover:bg-blue-500/30 text-blue-200 border border-blue-500/30 rounded-lg disabled:opacity-40 cursor-pointer"
          >
            Add Edge
          </button>
        </div>

        <div className="flex items-end gap-2">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Start</label>
            <select
              value={startNode}
              onChange={(e) => setStartNode(e.target.value)}
              className="bg-[#090e1a] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
            >
              {nodes.map((n) => (
                <option key={n.id} value={n.id}>{n.id}</option>
              ))}
            </select>
          </div>
          <button
            type="button"
            disabled={isRunning}
            onClick={() => runTraversal('bfs')}
            className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-lg disabled:opacity-40 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" /> BFS
          </button>
          <button
            type="button"
            disabled={isRunning}
            onClick={() => runTraversal('dfs')}
            className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold bg-violet-500 hover:bg-violet-400 text-white rounded-lg disabled:opacity-40 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" /> DFS
          </button>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg ml-auto cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> Reset
        </button>
      </div>

      {error && (
        <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <div className="p-4 rounded-xl border border-slate-800 bg-[#0b1120] overflow-x-auto">
        <svg viewBox="0 0 640 280" className="w-full min-w-[480px] h-[270px]">
          {edges.map(([u, v]) => {
            const nu = nodes.find((n) => n.id === u);
            const nv = nodes.find((n) => n.id === v);
            if (!nu || !nv) return null;
            const bothVisited = visited.includes(u) && visited.includes(v);
            return (
              <line
                key={`${u}-${v}`}
                x1={nu.x}
                y1={nu.y}
                x2={nv.x}
                y2={nv.y}
                stroke={bothVisited ? '#0ea5e9' : '#334155'}
                strokeWidth={bothVisited ? '2.5' : '1.8'}
              />
            );
          })}
          {nodes.map((n) => {
            const isActive = activeNode === n.id;
            const isVisited = visited.includes(n.id);
            return (
              <g key={n.id}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r="22"
                  fill={isActive ? '#0891b2' : isVisited ? '#1e3a8a' : '#11192e'}
                  stroke={isActive ? '#22d3ee' : isVisited ? '#60a5fa' : '#475569'}
                  strokeWidth="2.4"
                />
                <text
                  x={n.x}
                  y={n.y + 5}
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="14"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                >
                  {n.id}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="p-4 rounded-xl border border-slate-800 bg-[#0f172a] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <span className="text-slate-200">{status}</span>
        <span className="font-mono text-cyan-300">
          Visited: {visited.length ? visited.join(' → ') : '—'}
        </span>
      </div>
    </div>
  );
}
