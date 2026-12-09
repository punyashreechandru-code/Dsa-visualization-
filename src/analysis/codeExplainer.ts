import { LANGUAGES } from '../data/languages';
import type {
  CodeExplanationResult,
  ExplainedBlock,
  ExplainedFunction,
  ExplainedVariable,
  SupportedLanguage,
} from '../types/codelens';
import { scanSourceCode } from './tokenizer';

export function explainCode(code: string, language: SupportedLanguage): CodeExplanationResult {
  const cfg = LANGUAGES[language];
  const trimmed = code.trim();

  if (!trimmed) {
    return {
      language,
      timestamp: new Date().toISOString(),
      engineNotice: 'Automated Rule-Based Static Explanation (Local Pattern Engine — No External AI Service)',
      programPurpose: 'No code was provided in the editor.',
      variables: [],
      functions: [],
      loops: [],
      conditionals: [],
      dataStructures: [],
      executionFlow: ['Paste or load a sample program to generate a structured beginner-friendly walkthrough.'],
      importantBlocks: [],
    };
  }

  const scan = scanSourceCode(code, language);
  const variables: ExplainedVariable[] = [];
  const functions: ExplainedFunction[] = [];
  const loops: { line: number; type: string; explanation: string }[] = [];
  const conditionals: { line: number; explanation: string }[] = [];
  const dataStructures = new Set<string>();
  const importantBlocks: ExplainedBlock[] = [];
  const seenVars = new Set<string>();

  const joined = scan.maskedLines.join('\n');

  // Detect data structures
  if (/\[[^\]]*\]|Array|vector|List<|listOf|slice/i.test(joined)) {
    dataStructures.add('Array / List / Sequential Collection');
  }
  if (/Map\(|HashMap|dict|\{\s*['"][^'"]+['"]\s*:|map\[/i.test(joined)) {
    dataStructures.add('Hash Map / Dictionary (Key-Value Lookup)');
  }
  if (/Set\(|HashSet|set\(/i.test(joined)) {
    dataStructures.add('Set (Unique Elements)');
  }
  if (/TreeNode|\.left\b|\.right\b/i.test(joined)) {
    dataStructures.add('Tree / Binary Tree Node');
  }
  if (/\.next\b|ListNode|Node\(/i.test(joined)) {
    dataStructures.add('Linked List Node');
  }
  if (/\bqueue\b|\bdeque\b/i.test(joined)) {
    dataStructures.add('Queue (FIFO Buffer)');
  }
  if (/\bstack\b/i.test(joined)) {
    dataStructures.add('Stack (LIFO Container)');
  }
  if (language === 'sql' || /\bSELECT\b.*\bFROM\b/i.test(joined)) {
    dataStructures.add('Relational Database Table(s)');
  }

  scan.rawLines.forEach((rawLine, idx) => {
    const lineNum = idx + 1;
    const masked = scan.maskedLines[idx]?.trim() ?? '';
    const rawTrimmed = rawLine.trim();
    if (!masked) return;

    // 1. Functions / Classes
    const fnMatch =
      masked.match(/^(?:def|func|fn|fun|function)\s+([A-Za-z_]\w*)\s*\(([^)]*)\)/) ||
      masked.match(/^(?:public|private|protected|static|\s)*\b(?:void|int|long|double|boolean|String|auto|bool)\s+([A-Za-z_]\w*)\s*\(([^)]*)\)/);

    if (fnMatch && !['if', 'for', 'while', 'switch'].includes(fnMatch[1])) {
      const name = fnMatch[1];
      const params = fnMatch[2].trim() || 'none';
      const summary =
        name === 'main'
          ? 'Program entry point where top-level execution begins.'
          : `Defines reusable routine \`${name}\` accepting parameter(s): ${params}.`;
      functions.push({ name, params, line: lineNum, summary });
      importantBlocks.push({
        kind: 'Function',
        line: lineNum,
        snippet: rawTrimmed,
        explanation: summary,
      });
    }

    // 2. Variables
    const varMatch =
      masked.match(/^(?:let|const|var|val)\s+([A-Za-z_$]\w*)\s*(?::\s*([^=]+))?=\s*(.+)/) ||
      masked.match(/^(?:int|long|double|float|char|bool|boolean|String|size_t)\s+([A-Za-z_]\w*)\s*=\s*(.+)/) ||
      masked.match(/^([a-z_][A-Za-z0-9_]*)\s*:?=\s*([^=].*)/) ||
      masked.match(/^(\$[A-Za-z_]\w*)\s*=\s*(.+)/);

    if (varMatch) {
      const name = varMatch[1];
      if (!seenVars.has(name) && !['if', 'for', 'while', 'return'].includes(name)) {
        seenVars.add(name);
        const detail = `Stores state initialized on line ${lineNum} (${rawTrimmed.replace(/;$/, '')}).`;
        variables.push({ name, line: lineNum, detail });
      }
    }

    // 3. Loops
    if (/^(for|while)\b/.test(masked) || /\b(for|while)\s*\(/.test(masked)) {
      const loopType = /\bwhile\b/.test(masked) ? 'While Loop' : 'For Loop';
      const explanation =
        loopType === 'While Loop'
          ? `Repeats the enclosed block as long as the condition in \`${rawTrimmed}\` stays true.`
          : `Iterates sequentially over a range or collection defined by \`${rawTrimmed}\`.`;
      loops.push({ line: lineNum, type: loopType, explanation });
      importantBlocks.push({
        kind: 'Loop',
        line: lineNum,
        snippet: rawTrimmed,
        explanation,
      });
    }

    // 4. Conditionals
    if (/^(if|elif|else\s+if|else|switch|match)\b/.test(masked)) {
      const explanation = masked.startsWith('else') && !masked.startsWith('else if')
        ? 'Fallback branch executed when all preceding conditions evaluate to false.'
        : `Evaluates branch condition \`${rawTrimmed}\` to decide which code path runs next.`;
      conditionals.push({ line: lineNum, explanation });
      importantBlocks.push({
        kind: 'Conditional',
        line: lineNum,
        snippet: rawTrimmed,
        explanation,
      });
    }

    // 5. SQL Clauses
    if (language === 'sql') {
      const u = masked.toUpperCase();
      if (/^(SELECT|FROM|JOIN|INNER\s+JOIN|LEFT\s+JOIN|WHERE|GROUP\s+BY|HAVING|ORDER\s+BY|UPDATE|DELETE|INSERT)\b/.test(u)) {
        let exp = 'SQL query clause.';
        if (u.startsWith('SELECT')) exp = 'Specifies which columns or computed aggregates are returned in the result set.';
        else if (u.startsWith('FROM')) exp = 'Identifies the primary source table being queried.';
        else if (u.includes('JOIN')) exp = 'Combines rows from another table using a matching key condition.';
        else if (u.startsWith('WHERE')) exp = 'Filters individual rows before any grouping occurs.';
        else if (u.startsWith('GROUP BY')) exp = 'Groups matching rows together so aggregate functions (COUNT, AVG, SUM) compute per group.';
        else if (u.startsWith('HAVING')) exp = 'Filters aggregated groups after GROUP BY has been computed.';
        else if (u.startsWith('ORDER BY')) exp = 'Sorts the final query output in ascending or descending order.';
        importantBlocks.push({
          kind: 'Query',
          line: lineNum,
          snippet: rawTrimmed,
          explanation: exp,
        });
      }
    }
  });

  // Infer overall program purpose via deterministic rules
  let programPurpose = `A ${cfg.name} program (${scan.codeLines} active lines)`;
  if (language === 'sql') {
    programPurpose = 'A declarative SQL query that retrieves, filters, or aggregates relational table records.';
  } else if (/binary_search|binarySearch/i.test(joined) || (/\bmid\b/.test(joined) && /\blow\b|\bleft\b/.test(joined))) {
    programPurpose = `Implements a binary search style algorithm in ${cfg.name} that narrows a sorted search range by half on each step.`;
  } else if (/sort/i.test(joined) || (loops.length >= 2 && /swap|temp|key/.test(joined))) {
    programPurpose = `Implements a sorting or reordering routine in ${cfg.name} using iterative comparisons.`;
  } else if (functions.some((f) => new RegExp(`\\b${f.name}\\s*\\(`).test(scan.maskedLines.slice(f.line).join('\n')))) {
    programPurpose = `Defines a recursive ${cfg.name} function that solves a problem by calling itself on smaller subproblems.`;
  } else if (functions.length > 0 && loops.length > 0) {
    programPurpose = `Defines ${functions.length} function(s) in ${cfg.name} that process data iteratively across ${loops.length} loop(s) and ${conditionals.length} conditional branch(es).`;
  } else if (functions.length > 0) {
    programPurpose = `Defines ${functions.length} modular ${cfg.name} function(s) encapsulating reusable logic.`;
  }

  // Build step-by-step execution flow
  const executionFlow: string[] = [];
  if (language === 'sql') {
    executionFlow.push('1. The database reads rows from the table(s) named in FROM and combines any JOINs.');
    if (/WHERE/i.test(joined)) executionFlow.push('2. Rows not matching the WHERE predicate are filtered out early.');
    if (/GROUP\s+BY/i.test(joined)) executionFlow.push('3. Remaining rows are grouped and aggregate values are calculated.');
    if (/HAVING/i.test(joined)) executionFlow.push('4. Groups failing the HAVING threshold are discarded.');
    executionFlow.push(`${executionFlow.length + 1}. Selected columns are projected${/ORDER\s+BY/i.test(joined) ? ' and sorted via ORDER BY' : ''}.`);
  } else {
    if (functions.length > 0) {
      executionFlow.push(`1. ${cfg.name} registers ${functions.length} function definition(s): ${functions.map((f) => f.name).join(', ')}.`);
    } else {
      executionFlow.push(`1. Top-level ${cfg.name} statements execute sequentially from line 1 downward.`);
    }
    if (variables.length > 0) {
      executionFlow.push(`2. Initial state is stored in ${variables.length} key variable(s) (${variables.slice(0, 5).map((v) => v.name).join(', ')}).`);
    }
    if (loops.length > 0) {
      executionFlow.push(`${executionFlow.length + 1}. Execution enters ${loops.length} loop(s), repeating work until termination conditions are met.`);
    }
    if (conditionals.length > 0) {
      executionFlow.push(`${executionFlow.length + 1}. ${conditionals.length} conditional check(s) route execution depending on runtime values.`);
    }
    if (/\breturn\b/.test(joined)) {
      executionFlow.push(`${executionFlow.length + 1}. Computed results are handed back to callers via \`return\` statements.`);
    }
  }

  return {
    language,
    timestamp: new Date().toISOString(),
    engineNotice: 'Automated Rule-Based Static Explanation (Local Pattern Engine — No External AI API)',
    programPurpose,
    variables,
    functions,
    loops,
    conditionals,
    dataStructures: Array.from(dataStructures),
    executionFlow,
    importantBlocks: importantBlocks.slice(0, 14),
  };
}
