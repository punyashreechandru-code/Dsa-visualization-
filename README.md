# CodeLens
## 🌐 Live Website

[Click here to open CodeLens](https://ai.studio/apps/348cbfa9-5329-4e88-a7b9-7ca31fa3b3e1)

**Intelligent Multi-Language Code Analysis and DSA Visualization Platform**

> *"Understand Your Code. Analyze Your Logic. Visualize Your Algorithms."*

CodeLens is an educational developer platform built for computer science and data science students to inspect programming logic, identify common coding mistakes, estimate algorithm time and space complexity, read rule-based code walkthroughs, and explore interactive data structure and algorithm visualizations directly in the browser.

---

## Key Features

- **Multi-Language Static Code Analyzer (14 Languages)**: Lexical scanning, bracket/delimiter balance checks, string/comment termination detection, Python indentation validation, SQL query heuristics, and code quality metrics organized into Errors, Warnings, Suggestions, and Code Quality.
- **Time & Space Complexity Analyzer**: Recognizes loop nesting (`O(n)`, `O(n²)`, `O(n³)`), logarithmic halving (`O(log n)`), sorting primitives (`O(n log n)`), and recursive branching (`O(2^n)`) with an interactive Chart.js asymptotic growth curve and explicit confidence/limitation disclosures.
- **Rule-Based Code Explanation Engine**: Extracts program purpose, variables, functions, loops, conditionals, detected data structures, and execution flow locally without requiring external AI APIs.
- **DSA Visualization Studio (9 Interactive Modules)**:
  - Arrays (insert, delete, update, search)
  - Stack (LIFO push, pop, peek)
  - Queue (FIFO enqueue, dequeue, front, rear)
  - Linked List (insert at head/end, delete, animated traversal search)
  - Searching (Linear Search & Binary Search step playback)
  - Sorting (Bubble, Selection, and Insertion Sort with Start, Pause, Resume, Next, Previous, Speed, and Reset)
  - Binary Search Trees (insert, search path, Inorder, Preorder, Postorder traversals)
  - Graphs (add nodes/edges, BFS & DFS traversals)
  - Recursion (Factorial & Fibonacci call trees + active call stack)
- **Sample Program Library**: Searchable and filterable code snippets across all 14 languages.
- **Learning Center**: Illustrated guides for Programming Fundamentals, Data Structures, Algorithms, and Big O Notation.
- **LocalStorage Analytics Dashboard**: Tracks real analysis counts, language frequency, complexity history, and explored DSA topics locally in the browser.
- **Optional Python Browser Sandbox**: Isolated Web Worker Pyodide (WebAssembly) execution for Python when online, with zero `eval()` usage and no server-side execution of untrusted code.

---

## Supported Languages (14)

1. Python (`.py`)
2. C (`.c`)
3. C++ (`.cpp`)
4. Java (`.java`)
5. JavaScript (`.js`)
6. TypeScript (`.ts`)
7. C# (`.cs`)
8. PHP (`.php`)
9. Go (`.go`)
10. Rust (`.rs`)
11. Kotlin (`.kt`)
12. Swift (`.swift`)
13. Ruby (`.rb`)
14. SQL (`.sql`)

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS v4, Lucide React
- **Code Editor**: CodeMirror 6 (local language packs for all 14 languages)
- **Charts**: Chart.js
- **Persistence**: Browser LocalStorage

---

## Installation & Running Locally

### Prerequisites

- Node.js 18+ and npm

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/your-username/CodeLens.git
cd CodeLens

# 2. Install dependencies
npm install

# 3. Start the development server (runs on http://localhost:3000)
npm run dev

# 4. Type-check and build for production
npm run lint
npm run build
```

---

## Project Structure

```text
src/
├── analysis/
│   ├── tokenizer.ts           # Multi-language lexical scanner & delimiter stack
│   ├── codeAnalyzer.ts        # Static errors, warnings, suggestions & quality metrics
│   ├── complexityAnalyzer.ts  # Time & space Big O pattern estimator
│   └── codeExplainer.ts       # Rule-based beginner-friendly code explainer
├── components/
│   ├── dsa/                   # Interactive visualizers (Linear, Search/Sort, Tree/Graph, Recursion)
│   ├── CodeEditor.tsx         # CodeMirror 6 multi-language editor
│   ├── ComplexityChart.tsx    # Chart.js asymptotic comparison chart
│   ├── DashboardCharts.tsx    # LocalStorage analytics charts
│   ├── Layout.tsx             # Responsive sidebar & top bar shell
│   └── Logo.tsx               # CodeLens geometric SVG brand mark
├── data/
│   ├── languages.ts           # 14-language metadata & starter templates
│   ├── samples.ts             # Curated multi-language sample library
│   └── learningContent.ts     # CS & DSA study curriculum
├── pages/                     # Home, Analyzer, Complexity, Explainer, DSA, Library, Learn, Dashboard, About
└── services/
    ├── storage.ts             # LocalStorage history & preferences persistence
    └── pythonRunner.ts        # Isolated Web Worker Pyodide sandbox
```

---

## Usage Guide

1. Open **Code Analyzer** from the sidebar, choose a language, edit code or load a sample, and click **Analyze Code** to review Errors, Warnings, Suggestions, and Code Quality.
2. Switch to **Complexity** to inspect estimated Time & Space Big O patterns alongside the interactive growth chart.
3. Open **Code Explainer** for a deterministic breakdown of variables, functions, loops, and control flow.
4. Visit **DSA Studio** to step through live Array, Stack, Queue, Linked List, Searching, Sorting, Tree, Graph, and Recursion operations.
5. Check **Dashboard** at any time to review or clear your locally saved analysis history.

---

## Known Limitations

- **Static & Heuristic Scope**: CodeLens uses lexical scanning and pattern-matching rather than full native compiler frontends (such as `gcc`, `rustc`, `javac`, or `tsc`). Complex type inference, macro expansion, and cross-file imports are outside local static scope.
- **Complexity Estimates**: Big O outputs are pattern-based approximations based on visible loop nesting, recursion, and built-in sort calls—not formal worst-case proofs for arbitrary external libraries.
- **Execution Support**: Only Python offers optional in-browser WebAssembly execution via Pyodide (requires network access to load WebAssembly runtime). All other languages provide static analysis and visualization only.

---

## Future Improvements

- Full AST parser integration via WebAssembly Tree-sitter grammars for deeper cross-language semantic checks.
- Additional DSA Studio modules including AVL Tree rotations, Dijkstra's shortest path, Merge Sort, and Quicksort partitioning.
- Exportable Markdown/JSON analysis reports for lab submissions.

---

## Screenshots

Add screenshots of your running local build under `docs/screenshots/` and reference them here before publishing:

- `docs/screenshots/home.png` — Homepage & Language Selector
- `docs/screenshots/analyzer.png` — Multi-Language Code Analyzer
- `docs/screenshots/complexity.png` — Complexity Analyzer & Growth Chart
- `docs/screenshots/dsa-studio.png` — Interactive DSA Visualization Studio

---

## License

Licensed under the [MIT License](./LICENSE).
