import { LANGUAGES } from '../data/languages';
import type {
  ComplexityAnalysisResult,
  ComplexityClass,
  ComplexityPatternMatch,
  SupportedLanguage,
} from '../types/codelens';
import { scanSourceCode } from './tokenizer';

interface LoopNode {
  line: number;
  depth: number;
  isLogarithmic: boolean;
  isConstantBound: boolean;
  text: string;
}

const COMPLEXITY_RANK: Record<ComplexityClass, number> = {
  'O(1)': 1,
  'O(log n)': 2,
  'O(n)': 3,
  'O(n log n)': 4,
  'O(n²)': 5,
  'O(n³)': 6,
  'O(2^n)': 7,
};

function maxComplexity(a: ComplexityClass, b: ComplexityClass): ComplexityClass {
  return COMPLEXITY_RANK[a] >= COMPLEXITY_RANK[b] ? a : b;
}

function getIndentWidth(line: string): number {
  let w = 0;
  for (const ch of line) {
    if (ch === ' ') w += 1;
    else if (ch === '\t') w += 4;
    else break;
  }
  return w;
}

export function analyzeComplexity(code: string, language: SupportedLanguage): ComplexityAnalysisResult {
  const trimmed = code.trim();
  const cfg = LANGUAGES[language];

  if (!trimmed) {
    return {
      language,
      timestamp: new Date().toISOString(),
      estimatedTime: 'O(1)',
      estimatedSpace: 'O(1)',
      confidence: 'Low',
      explanation: 'No source code provided.',
      spaceExplanation: 'No allocations detected.',
      detectedPatterns: [],
      relevantLines: [],
      limitations: [
        'Empty input defaults to O(1). Paste an algorithm or function to inspect its growth behavior.',
      ],
    };
  }

  const scan = scanSourceCode(code, language);
  const patterns: ComplexityPatternMatch[] = [];
  const relevantLines = new Set<number>();

  // SQL has declarative query heuristics rather than imperative loop nesting
  if (language === 'sql') {
    const upper = scan.maskedLines.join(' ').toUpperCase();
    let est: ComplexityClass = 'O(n)';
    let explanation = 'Sequential table scan across rows without sorting or join amplification.';
    const lines: number[] = [];

    scan.maskedLines.forEach((l, i) => {
      const u = l.toUpperCase();
      if (/\b(JOIN|ORDER\s+BY|GROUP\s+BY|SELECT)\b/.test(u)) lines.push(i + 1);
    });

    if (/\bORDER\s+BY\b|\bGROUP\s+BY\b|\bDISTINCT\b/.test(upper)) {
      est = 'O(n log n)';
      explanation = 'Sorting or hash/merge grouping (`ORDER BY` / `GROUP BY`) typically requires O(n log n) comparison sorting or O(n) hashing depending on indexes.';
      patterns.push({
        pattern: 'SQL Sort / Aggregation Clause',
        complexity: 'O(n log n)',
        lines,
        detail: 'Detected ORDER BY, GROUP BY, or DISTINCT requiring row reordering or grouping.',
      });
    } else if (/\bJOIN\b/.test(upper)) {
      est = 'O(n log n)';
      explanation = 'Relational JOIN typically executes as a Hash Join O(n + m) or Merge/Index Nested Loop O(n log m) depending on optimizer plan.';
      patterns.push({
        pattern: 'Relational Join Operation',
        complexity: 'O(n log n)',
        lines,
        detail: 'Detected JOIN clause; actual runtime depends on table cardinality and database indexes.',
      });
    } else if (/\bWHERE\b[^;]*=/.test(upper)) {
      est = 'O(log n)';
      explanation = 'Equality filter in WHERE can run in O(log n) with a B-Tree index, or O(n) on an unindexed full table scan.';
      patterns.push({
        pattern: 'Equality Filter Predicate',
        complexity: 'O(log n)',
        lines,
        detail: 'Indexed lookup is O(log n); without an index, engines fall back to an O(n) scan.',
      });
    }

    return {
      language,
      timestamp: new Date().toISOString(),
      estimatedTime: est,
      estimatedSpace: /\bORDER\s+BY\b|\bGROUP\s+BY\b/.test(upper) ? 'O(n)' : 'O(1)',
      confidence: 'Low',
      explanation,
      spaceExplanation: /\bORDER\s+BY\b|\bGROUP\s+BY\b/.test(upper)
        ? 'Sorting or grouping intermediate result sets may allocate O(n) temporary buffer memory.'
        : 'Streaming row filters typically use O(1) working memory.',
      detectedPatterns: patterns,
      relevantLines: lines,
      limitations: [
        'SQL execution time depends heavily on query planner statistics, B-Tree/Hash indexes, and table row counts not visible in static SQL text.',
        'Estimated Big O values are pattern-based heuristics, not guaranteed query execution plans.',
      ],
    };
  }

  // Track active loop nesting using braces (for brace languages) or indentation (for Python/Ruby)
  const loopNodes: LoopNode[] = [];
  const activeBraceLoops: { braceDepth: number; node: LoopNode }[] = [];
  const activeIndentLoops: { indent: number; node: LoopNode }[] = [];
  let currentBraceDepth = 0;

  // Detect functions and recursion
  const functionBodies: { name: string; startLine: number; endLine: number }[] = [];
  let activeFunc: { name: string; startLine: number; depth: number } | null = null;

  const isLogStep = (text: string, blockWindow: string) =>
    /(\*=|\/=|\/\/=|>>=|<<=)\s*2\b/.test(text) ||
    /(\*=|\/=|\/\/=|>>=|<<=)\s*2\b/.test(blockWindow) ||
    (/\blow\b/.test(text) && /\bhigh\b/.test(text) && /\bmid\b/.test(blockWindow)) ||
    (/\bleft\b/.test(text) && /\bright\b/.test(text) && /\bmid\b/.test(blockWindow));

  const isConstantLoop = (text: string) =>
    /range\s*\(\s*\d+\s*\)/.test(text) ||
    /<\s*[1-9]\b/.test(text) && !/\bn\b|\blen\b|\bsize\b|\blength\b/.test(text);

  for (let idx = 0; idx < scan.maskedLines.length; idx++) {
    const line = scan.maskedLines[idx];
    const lineNum = idx + 1;
    const t = line.trim();
    if (!t) continue;

    const indent = getIndentWidth(line);

    if (!cfg.usesBraces) {
      while (activeIndentLoops.length > 0 && indent <= activeIndentLoops[activeIndentLoops.length - 1].indent) {
        activeIndentLoops.pop();
      }
      if (activeFunc && indent <= activeFunc.depth && lineNum > activeFunc.startLine) {
        functionBodies.push({ name: activeFunc.name, startLine: activeFunc.startLine, endLine: lineNum - 1 });
        activeFunc = null;
      }
    } else {
      while (activeBraceLoops.length > 0 && currentBraceDepth < activeBraceLoops[activeBraceLoops.length - 1].braceDepth) {
        activeBraceLoops.pop();
      }
      if (activeFunc && currentBraceDepth < activeFunc.depth) {
        functionBodies.push({ name: activeFunc.name, startLine: activeFunc.startLine, endLine: lineNum });
        activeFunc = null;
      }
    }

    // Function signature detection
    const fnMatch =
      t.match(/^(?:def|func|fn|fun|function)\s+([A-Za-z_]\w*)\s*\(/) ||
      t.match(/^(?:public|private|protected|static|\s)*\b(?:void|int|long|double|boolean|String|auto|bool)\s+([A-Za-z_]\w*)\s*\(/);
    if (fnMatch && fnMatch[1] && !['if', 'for', 'while', 'switch', 'main'].includes(fnMatch[1])) {
      activeFunc = {
        name: fnMatch[1],
        startLine: lineNum,
        depth: cfg.usesBraces ? currentBraceDepth + 1 : indent,
      };
    }

    // Loop detection
    const isLoopLine =
      /^(for|while)\b/.test(t) ||
      /\bfor\s*\(/.test(t) ||
      /\bwhile\s*\(/.test(t) ||
      /\.forEach\s*\(/.test(t) ||
      /\.map\s*\(/.test(t) ||
      /\.filter\s*\(/.test(t);

    if (isLoopLine && !t.startsWith('return')) {
      const windowText = scan.maskedLines.slice(idx, Math.min(scan.maskedLines.length, idx + 8)).join('\n');
      const depth = cfg.usesBraces ? activeBraceLoops.length + 1 : activeIndentLoops.length + 1;
      const node: LoopNode = {
        line: lineNum,
        depth,
        isLogarithmic: isLogStep(t, windowText),
        isConstantBound: isConstantLoop(t),
        text: t,
      };
      loopNodes.push(node);
      relevantLines.add(lineNum);

      if (cfg.usesBraces) {
        activeBraceLoops.push({ braceDepth: currentBraceDepth + (t.includes('{') ? 1 : 0), node });
      } else {
        activeIndentLoops.push({ indent, node });
      }
    }

    // Built-in sorting detection
    if (/\b(sorted|Arrays\.sort|Collections\.sort|std::sort)\s*\(/.test(t) || /\.sort\s*\(/.test(t)) {
      relevantLines.add(lineNum);
      patterns.push({
        pattern: 'Built-in Comparison Sort',
        complexity: 'O(n log n)',
        lines: [lineNum],
        detail: `Call to library sort on line ${lineNum} typically runs in O(n log n) time.`,
      });
    }

    if (cfg.usesBraces) {
      for (const ch of t) {
        if (ch === '{') currentBraceDepth++;
        else if (ch === '}') currentBraceDepth = Math.max(0, currentBraceDepth - 1);
      }
    }
  }

  if (activeFunc) {
    functionBodies.push({
      name: activeFunc.name,
      startLine: activeFunc.startLine,
      endLine: scan.rawLines.length,
    });
  }

  // Analyze recursion inside detected function bodies
  let recursiveComplexity: ComplexityClass = 'O(1)';
  for (const fn of functionBodies) {
    const bodyLines = scan.maskedLines.slice(fn.startLine, fn.endLine);
    const callRegex = new RegExp(`\\b${fn.name}\\s*\\(`, 'g');
    let selfCalls = 0;
    const callLines: number[] = [];

    bodyLines.forEach((bl, offset) => {
      const matches = bl.match(callRegex);
      if (matches) {
        selfCalls += matches.length;
        callLines.push(fn.startLine + offset + 1);
      }
    });

    if (selfCalls >= 2) {
      const bodyJoined = bodyLines.join('\n');
      const splitsInput = /mid\b|\/\s*2|\/\/\s*2|merge|pivot|partition/i.test(bodyJoined);
      if (splitsInput) {
        recursiveComplexity = maxComplexity(recursiveComplexity, 'O(n log n)');
        callLines.forEach((l) => relevantLines.add(l));
        patterns.push({
          pattern: `Divide-and-Conquer Recursion (${fn.name})`,
          complexity: 'O(n log n)',
          lines: [fn.startLine, ...callLines],
          detail: `Function '${fn.name}' makes ${selfCalls} recursive calls while dividing the range around a midpoint or partition.`,
        });
      } else {
        recursiveComplexity = maxComplexity(recursiveComplexity, 'O(2^n)');
        callLines.forEach((l) => relevantLines.add(l));
        patterns.push({
          pattern: `Exponential Branching Recursion (${fn.name})`,
          complexity: 'O(2^n)',
          lines: [fn.startLine, ...callLines],
          detail: `Function '${fn.name}' invokes itself ${selfCalls} times per step without input halving, producing exponential O(2^n) branching unless memoized.`,
        });
      }
    } else if (selfCalls === 1) {
      const bodyJoined = bodyLines.join('\n');
      const halves = /\/\s*2|\/\/\s*2|>>\s*1|mid\b/i.test(bodyJoined);
      const est: ComplexityClass = halves ? 'O(log n)' : 'O(n)';
      recursiveComplexity = maxComplexity(recursiveComplexity, est);
      callLines.forEach((l) => relevantLines.add(l));
      patterns.push({
        pattern: halves ? `Logarithmic Recursion (${fn.name})` : `Linear Recursion (${fn.name})`,
        complexity: est,
        lines: [fn.startLine, ...callLines],
        detail: halves
          ? `Single recursive call in '${fn.name}' narrows the search space by half each call.`
          : `Single recursive call in '${fn.name}' steps linearly toward its base case.`,
      });
    }
  }

  // Evaluate loop-based complexity
  let loopTimeComplexity: ComplexityClass = 'O(1)';
  const maxDepth = loopNodes.reduce((m, n) => Math.max(m, n.depth), 0);
  const nonConstLoops = loopNodes.filter((l) => !l.isConstantBound);

  if (nonConstLoops.length > 0) {
    const hasLog = nonConstLoops.some((l) => l.isLogarithmic);
    const hasLinear = nonConstLoops.some((l) => !l.isLogarithmic);

    if (maxDepth >= 3 && nonConstLoops.filter((l) => !l.isLogarithmic).length >= 3) {
      loopTimeComplexity = 'O(n³)';
      patterns.push({
        pattern: 'Triple Nested Loops',
        complexity: 'O(n³)',
        lines: nonConstLoops.map((l) => l.line),
        detail: 'Three levels of nested iteration scale cubically with input size.',
      });
    } else if (maxDepth === 2) {
      if (hasLog && hasLinear) {
        loopTimeComplexity = 'O(n log n)';
        patterns.push({
          pattern: 'Linear + Logarithmic Nested Loop',
          complexity: 'O(n log n)',
          lines: nonConstLoops.map((l) => l.line),
          detail: 'An outer linear loop combined with a halving/doubling inner loop yields O(n log n).',
        });
      } else {
        loopTimeComplexity = 'O(n²)';
        patterns.push({
          pattern: 'Double Nested Loops',
          complexity: 'O(n²)',
          lines: nonConstLoops.map((l) => l.line),
          detail: 'Nested iteration over two variable bounds leads to quadratic O(n²) work.',
        });
      }
    } else if (maxDepth === 1) {
      if (hasLog && !hasLinear) {
        loopTimeComplexity = 'O(log n)';
        patterns.push({
          pattern: 'Halving / Doubling Loop (Binary-Search Pattern)',
          complexity: 'O(log n)',
          lines: nonConstLoops.map((l) => l.line),
          detail: 'Loop step halves or doubles the search range each iteration.',
        });
      } else {
        loopTimeComplexity = 'O(n)';
        patterns.push({
          pattern: nonConstLoops.length > 1 ? 'Sequential Single Loops' : 'Single Linear Loop',
          complexity: 'O(n)',
          lines: nonConstLoops.map((l) => l.line),
          detail:
            nonConstLoops.length > 1
              ? 'Sequential non-nested loops add up (O(n) + O(n) = O(n)).'
              : 'Single loop iterates linearly over input elements.',
        });
      }
    }
  } else if (loopNodes.length > 0) {
    patterns.push({
      pattern: 'Fixed-Bound Loop',
      complexity: 'O(1)',
      lines: loopNodes.map((l) => l.line),
      detail: 'Loop bound appears constant rather than scaling with input size n.',
    });
  }

  let estimatedTime = maxComplexity(loopTimeComplexity, recursiveComplexity);
  for (const p of patterns) {
    estimatedTime = maxComplexity(estimatedTime, p.complexity);
  }

  // Space complexity estimation
  const fullMasked = scan.maskedLines.join('\n');
  let estimatedSpace: ComplexityClass = 'O(1)';
  let spaceExplanation = 'Only a fixed number of scalar variables or index pointers were detected.';

  const allocatesDynamicCollection =
    /\bnew\s+(Array|HashMap|HashSet|ArrayList|Vector|int\[)|Array\.from|\bmake\s*\(\[\]|\bstd::vector\b|\bMap\s*\(|\bSet\s*\(|=\s*\[\s*\]|=\s*\{\s*\}|push_back|\.append\s*\(/i.test(
      fullMasked
    );

  const allocatesMatrix =
    /Array\.from\s*\([^)]*Array\s*\(|new\s+\w+\s*\[[^\]]+\]\s*\[|\[\s*\[.*for\s+.*in/.test(fullMasked);

  if (allocatesMatrix) {
    estimatedSpace = 'O(n²)';
    spaceExplanation = 'Detected 2D matrix/grid allocation proportional to n × n elements.';
  } else if (allocatesDynamicCollection) {
    estimatedSpace = 'O(n)';
    spaceExplanation = 'Detected dynamic collection allocation (array, vector, list, map, or set) that grows with input size.';
  } else if (recursiveComplexity !== 'O(1)') {
    estimatedSpace = recursiveComplexity === 'O(log n)' ? 'O(log n)' : 'O(n)';
    spaceExplanation = `Recursion consumes call-stack frames proportional to recursion depth (${estimatedSpace}).`;
  }

  let confidence: ComplexityAnalysisResult['confidence'] = 'Medium';
  if (patterns.length > 0 && patterns.some((p) => p.complexity === estimatedTime)) {
    confidence = estimatedTime === 'O(n log n)' || estimatedTime === 'O(2^n)' || estimatedTime === 'O(n²)' || estimatedTime === 'O(n)' || estimatedTime === 'O(log n)' ? 'High' : 'Medium';
  } else if (loopNodes.length === 0 && functionBodies.length === 0) {
    confidence = 'High';
  }

  const explanation =
    patterns.length > 0
      ? patterns.map((p) => p.detail).join(' ')
      : 'No loops, recursive self-calls, or sorting primitives were detected; execution scales constantly with input size.';

  return {
    language,
    timestamp: new Date().toISOString(),
    estimatedTime,
    estimatedSpace,
    confidence,
    explanation,
    spaceExplanation,
    detectedPatterns: patterns,
    relevantLines: Array.from(relevantLines).sort((a, b) => a - b),
    limitations: [
      'Complexity estimates are derived statically from recognized syntactic patterns (loop nesting, midpoint halving, recursion, and sort calls).',
      'Hidden complexity inside external library calls, custom iterators, or early-exit input distributions cannot be proven mathematically without runtime bounds.',
    ],
  };
}
