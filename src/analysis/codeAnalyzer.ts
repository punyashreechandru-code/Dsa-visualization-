import { LANGUAGES } from '../data/languages';
import type { AnalysisIssue, CodeAnalysisResult, SupportedLanguage } from '../types/codelens';
import { scanSourceCode } from './tokenizer';

let issueSeq = 0;
function makeIssue(
  category: AnalysisIssue['category'],
  title: string,
  explanation: string,
  line: number | null,
  suggestion: string,
  ruleType: AnalysisIssue['ruleType'] = 'Heuristic'
): AnalysisIssue {
  issueSeq += 1;
  return {
    id: `issue-${issueSeq}`,
    category,
    title,
    explanation,
    line,
    suggestion,
    ruleType,
  };
}

function getIndentWidth(line: string): number {
  let width = 0;
  for (const ch of line) {
    if (ch === ' ') width += 1;
    else if (ch === '\t') width += 4;
    else break;
  }
  return width;
}

export function analyzeCode(code: string, language: SupportedLanguage): CodeAnalysisResult {
  issueSeq = 0;
  const trimmed = code.trim();
  const cfg = LANGUAGES[language];

  const errors: AnalysisIssue[] = [];
  const warnings: AnalysisIssue[] = [];
  const suggestions: AnalysisIssue[] = [];
  const quality: AnalysisIssue[] = [];

  if (!trimmed) {
    return {
      language,
      timestamp: new Date().toISOString(),
      errors: [
        makeIssue(
          'error',
          'Empty Source Input',
          'No source code was provided in the editor to analyze.',
          null,
          'Enter code or load a sample program to run static analysis.',
          'Structural'
        ),
      ],
      warnings: [],
      suggestions: [],
      quality: [],
      metrics: {
        totalLines: 0,
        codeLines: 0,
        blankLines: 0,
        commentLines: 0,
        functionCount: 0,
        loopCount: 0,
        conditionalCount: 0,
        maxNestingDepth: 0,
        estimatedCyclomaticComplexity: 1,
      },
      supportedChecks: [cfg.analysisSupport],
      heuristicChecks: [cfg.heuristicNotes],
    };
  }

  const scan = scanSourceCode(code, language);

  // 1. Structural bracket, string, and comment errors
  for (const s of scan.stringIssues) {
    errors.push(
      makeIssue(
        'error',
        'Unclosed String Literal',
        `A string starting with ${s.quote} on line ${s.line} is not properly terminated.`,
        s.line,
        `Add a matching closing ${s.quote} delimiter before the end of the string literal.`,
        'Structural'
      )
    );
  }

  for (const c of scan.commentIssues) {
    errors.push(
      makeIssue(
        'error',
        'Unclosed Block Comment',
        `A block comment opened with /* on line ${c.line} is never closed, which comments out subsequent code.`,
        c.line,
        'Add a closing */ delimiter where the comment ends.',
        'Structural'
      )
    );
  }

  for (const b of scan.bracketIssues) {
    if (b.kind === 'unclosed') {
      errors.push(
        makeIssue(
          'error',
          `Unclosed '${b.char}' Delimiter`,
          `Opening '${b.char}' on line ${b.line} does not have a matching closing '${b.expected}'.`,
          b.line,
          `Insert the missing '${b.expected}' at the end of the block or expression.`,
          'Structural'
        )
      );
    } else if (b.kind === 'unexpected') {
      errors.push(
        makeIssue(
          'error',
          `Unexpected Closing '${b.char}'`,
          `Found closing '${b.char}' on line ${b.line} with no matching opening delimiter.`,
          b.line,
          `Remove the extra '${b.char}' or add its corresponding opening delimiter earlier.`,
          'Structural'
        )
      );
    } else {
      errors.push(
        makeIssue(
          'error',
          `Mismatched Delimiter '${b.char}'`,
          `Expected '${b.expected}' (opened on line ${b.openedLine}) but found '${b.char}' on line ${b.line}.`,
          b.line,
          `Replace '${b.char}' with '${b.expected}' or fix the nesting order.`,
          'Structural'
        )
      );
    }
  }

  // 2. Language-specific structural & pattern checks
  let functionCount = 0;
  let loopCount = 0;
  let conditionalCount = 0;
  let decisionPoints = 1;
  let maxPythonIndentDepth = 0;

  const declaredVars = new Map<string, number>();
  const allIdentifiersCount = new Map<string, number>();

  // Count identifier frequencies across masked lines
  for (const line of scan.maskedLines) {
    const tokens = line.match(/\b[A-Za-z_$][A-Za-z0-9_$]*\b/g);
    if (tokens) {
      for (const t of tokens) {
        allIdentifiersCount.set(t, (allIdentifiersCount.get(t) ?? 0) + 1);
      }
    }
  }

  // Python-specific indentation & colon check
  if (language === 'python') {
    const indentStack: number[] = [0];
    let expectIndent = false;
    let prevHeaderLine = 1;

    scan.maskedLines.forEach((line, idx) => {
      const lineNum = idx + 1;
      const t = line.trim();
      if (!t) return;

      const indent = getIndentWidth(line);
      if (line.includes('\t') && line.includes(' ')) {
        warnings.push(
          makeIssue(
            'warning',
            'Mixed Tabs and Spaces',
            `Line ${lineNum} mixes tabs and spaces for indentation, which triggers TabError in Python 3.`,
            lineNum,
            'Configure your editor to use 4 spaces consistently.',
            'Structural'
          )
        );
      }

      if (expectIndent) {
        if (indent <= indentStack[indentStack.length - 1]) {
          errors.push(
            makeIssue(
              'error',
              'Expected Indented Block',
              `Line ${prevHeaderLine} ended with ':', so line ${lineNum} must be indented deeper.`,
              lineNum,
              'Indent the block body (typically 4 spaces) or add `pass` if intentionally empty.',
              'Structural'
            )
          );
        } else {
          indentStack.push(indent);
          maxPythonIndentDepth = Math.max(maxPythonIndentDepth, indentStack.length - 1);
        }
        expectIndent = false;
      } else {
        while (indent < indentStack[indentStack.length - 1] && indentStack.length > 1) {
          indentStack.pop();
        }
        if (indent !== indentStack[indentStack.length - 1]) {
          errors.push(
            makeIssue(
              'error',
              'Inconsistent Python Indentation',
              `Line ${lineNum} has indentation (${indent} spaces) that does not align with any outer block.`,
              lineNum,
              'Align this statement with its enclosing block indentation.',
              'Structural'
            )
          );
        }
      }

      // Check missing colon on Python compound headers (single-line check when parens balanced on line)
      const opens = (t.match(/[([]/g) || []).length;
      const closes = (t.match(/[)\]]/g) || []).length;
      if (
        opens === closes &&
        /^(def|class|if|elif|else|for|while|try|except|finally|with)\b/.test(t) &&
        !t.endsWith(':') &&
        !t.endsWith('\\')
      ) {
        errors.push(
          makeIssue(
            'error',
            'Missing Colon in Block Header',
            `Python compound statement on line ${lineNum} appears to be missing a trailing ':'.`,
            lineNum,
            `Add ':' at the end of line ${lineNum}.`,
            'Structural'
          )
        );
      }

      if (t.endsWith(':')) {
        expectIndent = true;
        prevHeaderLine = lineNum;
      }

      // Python-specific quality & warning patterns
      if (/^def\s+[A-Za-z_]\w*\s*\([^)]*=\s*(\[\]|\{\})/.test(t)) {
        warnings.push(
          makeIssue(
            'warning',
            'Mutable Default Argument',
            `Function definition on line ${lineNum} uses a mutable list or dict literal as a default argument, which is shared across calls.`,
            lineNum,
            'Default the parameter to `None` and initialize `param = []` inside the function.',
            'Heuristic'
          )
        );
      }

      if (/^except\s*:/.test(t)) {
        suggestions.push(
          makeIssue(
            'suggestion',
            'Bare `except:` Clause',
            `Line ${lineNum} catches all exceptions indiscriminately (including KeyboardInterrupt and SystemExit).`,
            lineNum,
            'Catch a specific exception class such as `except ValueError as err:` or `except Exception:`.',
            'Heuristic'
          )
        );
      }

      const pyAssign = t.match(/^([a-z_][A-Za-z0-9_]*)\s*=\s*(?!=)/);
      if (pyAssign && !['self', '_'].includes(pyAssign[1]) && !declaredVars.has(pyAssign[1])) {
        declaredVars.set(pyAssign[1], lineNum);
      }
    });
  }

  // Ruby def/if/do vs end check
  if (language === 'ruby') {
    let blockDepth = 0;
    scan.maskedLines.forEach((line, idx) => {
      const t = line.trim();
      if (!t) return;
      if (/^(def|class|module|if|unless|while|until|for|case|begin)\b/.test(t) || /\bdo(\s*\|[^|]*\|)?\s*$/.test(t)) {
        blockDepth++;
        maxPythonIndentDepth = Math.max(maxPythonIndentDepth, blockDepth);
      }
      if (/\bend\b/.test(t)) {
        blockDepth--;
        if (blockDepth < 0) {
          errors.push(
            makeIssue(
              'error',
              'Unexpected `end` Keyword',
              `Found an unmatched \`end\` on line ${idx + 1}.`,
              idx + 1,
              'Remove the extra `end` or verify the matching block starter.',
              'Structural'
            )
          );
          blockDepth = 0;
        }
      }
    });
    if (blockDepth > 0) {
      errors.push(
        makeIssue(
          'error',
          'Missing `end` Keyword',
          `${blockDepth} Ruby block(s) appear unclosed without a matching \`end\`.`,
          scan.rawLines.length,
          'Add the missing `end` keyword(s) to close open blocks.',
          'Structural'
        )
      );
    }
  }

  // SQL-specific checks
  if (language === 'sql') {
    const joined = scan.maskedLines.join(' ').replace(/\s+/g, ' ').trim();
    const upper = joined.toUpperCase();
    if (!/\b(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|WITH|EXPLAIN)\b/.test(upper)) {
      warnings.push(
        makeIssue(
          'warning',
          'Unrecognized SQL Statement',
          'No standard SQL command keyword (SELECT, INSERT, UPDATE, DELETE, CREATE, WITH) was detected.',
          1,
          'Verify your SQL statement starts with a valid SQL keyword.',
          'Heuristic'
        )
      );
    }

    scan.maskedLines.forEach((line, idx) => {
      const lineNum = idx + 1;
      const u = line.toUpperCase();
      if (/\bSELECT\s+\*/.test(u)) {
        suggestions.push(
          makeIssue(
            'suggestion',
            'Avoid `SELECT *` in Production Queries',
            `Line ${lineNum} selects all columns with *, which increases I/O and can break callers if table schemas change.`,
            lineNum,
            'Explicitly list the required column names.',
            'Heuristic'
          )
        );
      }
    });

    const statements = joined.split(';').map((s) => s.trim()).filter(Boolean);
    statements.forEach((stmt) => {
      const su = stmt.toUpperCase();
      if (/^DELETE\b/.test(su) && !/\bWHERE\b/.test(su)) {
        warnings.push(
          makeIssue(
            'warning',
            'DELETE Statement Missing WHERE Clause',
            'A DELETE statement without a WHERE condition removes every row in the target table.',
            null,
            'Add a `WHERE` filter (or use `TRUNCATE` intentionally if clearing the entire table).',
            'Heuristic'
          )
        );
      }
      if (/^UPDATE\b/.test(su) && !/\bWHERE\b/.test(su)) {
        warnings.push(
          makeIssue(
            'warning',
            'UPDATE Statement Missing WHERE Clause',
            'An UPDATE statement without a WHERE filter modifies every row in the table.',
            null,
            'Add a `WHERE` clause to target only the intended rows.',
            'Heuristic'
          )
        );
      }
      if (/^SELECT\b/.test(su) && /\bJOIN\b/.test(su) && !/\bON\b|\bUSING\b/.test(su) && !/\bCROSS\s+JOIN\b/.test(su)) {
        warnings.push(
          makeIssue(
            'warning',
            'JOIN Without ON / USING Condition',
            'A JOIN clause without an explicit join predicate can produce a Cartesian product.',
            null,
            'Specify the join key with `ON left.col = right.col`.',
            'Heuristic'
          )
        );
      }
    });
  }

  // General line-by-line checks across languages
  let unreachableDepthFlag = false;
  let longLinesCount = 0;

  scan.maskedLines.forEach((line, idx) => {
    const lineNum = idx + 1;
    const raw = scan.rawLines[idx];
    const t = line.trim();

    if (raw.length > 100) {
      longLinesCount++;
    }

    if (!t) return;

    // Count functions, loops, conditionals
    if (
      /^(def|function|func|fn|fun|sub)\b/.test(t) ||
      /\bfunction\s+[A-Za-z_$]/.test(t) ||
      (/\b(public|private|protected|static|async)\b/.test(t) && /\([^)]*\)\s*\{/.test(t)) ||
      (/\b(int|void|double|float|char|bool|string|String|boolean)\s+[A-Za-z_]\w*\s*\([^)]*\)\s*\{?/.test(t) &&
        !/\b(if|while|for|switch|catch|return)\b/.test(t))
    ) {
      functionCount++;
    }

    if (/\b(for|while|foreach)\b/.test(t) && !t.startsWith('return')) {
      loopCount++;
      decisionPoints++;
    }

    if (/\b(if|elif|else\s+if|switch|match|case)\b/.test(t)) {
      conditionalCount++;
      decisionPoints++;
    }

    // Division by zero literal
    if (/\/\s*0(?![.\d])/.test(t) && !/\/\s*0x/.test(t)) {
      warnings.push(
        makeIssue(
          'warning',
          'Literal Division by Zero',
          `Line ${lineNum} appears to divide by literal 0, which causes a runtime error or Infinity.`,
          lineNum,
          'Verify the divisor or guard against zero before dividing.',
          'Heuristic'
        )
      );
    }

    // Assignment inside if/while condition (C-like & JS/TS/Java/C#/PHP/Go)
    if (['c', 'cpp', 'java', 'javascript', 'typescript', 'csharp', 'php'].includes(language)) {
      if (/\b(if|while)\s*\([^)]*[^=!<>]=(?!=)[^)]*\)/.test(t)) {
        warnings.push(
          makeIssue(
            'warning',
            'Assignment Inside Condition',
            `Line ${lineNum} uses single '=' inside a condition. This assigns a value instead of comparing equality.`,
            lineNum,
            language === 'javascript' || language === 'typescript'
              ? 'Use `===` for strict equality comparison.'
              : 'Use `==` for equality comparison unless intentional.',
            'Heuristic'
          )
        );
      }
    }

    // Infinite loop heuristic
    if (/\bwhile\s*\(?\s*(true|True|1)\s*\)?/.test(t)) {
      const restOfCode = scan.maskedLines.slice(idx + 1, idx + 25).join('\n');
      if (!/\b(break|return|throw|raise|exit)\b/.test(restOfCode)) {
        warnings.push(
          makeIssue(
            'warning',
            'Potential Infinite Loop',
            `Unconditional loop on line ${lineNum} has no visible \`break\` or \`return\` in the following lines.`,
            lineNum,
            'Ensure an explicit exit condition (`break` or `return`) is reachable.',
            'Heuristic'
          )
        );
      }
    }

    // JS / TS specific checks
    if (language === 'javascript' || language === 'typescript') {
      if (/\bvar\s+[A-Za-z_$]/.test(t)) {
        suggestions.push(
          makeIssue(
            'suggestion',
            'Legacy `var` Declaration',
            `Line ${lineNum} uses function-scoped \`var\`, which can cause hoisting bugs.`,
            lineNum,
            'Prefer `const` for bindings that do not reassign, or `let` for mutable bindings.',
            'Heuristic'
          )
        );
      }
      if (/[^=!<>]==[^=]/.test(t) || /[^!]!=[^=]/.test(t)) {
        suggestions.push(
          makeIssue(
            'suggestion',
            'Loose Equality Operator',
            `Line ${lineNum} uses \`==\` or \`!=\`, which performs implicit type coercion.`,
            lineNum,
            'Use strict equality (`===` / `!==`) to avoid unexpected coercion.',
            'Heuristic'
          )
        );
      }
      const jsDecl = t.match(/\b(?:let|const|var)\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*=/);
      if (jsDecl && !declaredVars.has(jsDecl[1])) {
        declaredVars.set(jsDecl[1], lineNum);
      }
    }

    if (language === 'typescript' && /:\s*any\b/.test(t)) {
      suggestions.push(
        makeIssue(
          'suggestion',
          'Explicit `any` Type Disables Type Checking',
          `Line ${lineNum} annotates a value as \`any\`, bypassing TypeScript safety.`,
          lineNum,
          'Use a concrete type, union, generic, or `unknown` with type narrowing.',
          'Heuristic'
        )
      );
    }

    if (language === 'java' && /\bString\b/.test(t) && /==\s*"/.test(t)) {
      warnings.push(
        makeIssue(
          'warning',
          'Java String Comparison with `==`',
          `Line ${lineNum} appears to compare strings with \`==\`, which checks object reference identity instead of text content.`,
          lineNum,
          'Use `.equals(...)` to compare Java String values safely.',
          'Heuristic'
        )
      );
    }

    if (language === 'c' && /\bgets\s*\(/.test(t)) {
      warnings.push(
        makeIssue(
          'warning',
          'Unsafe `gets()` Function',
          `Line ${lineNum} calls \`gets()\`, which performs no bounds checking and causes buffer overflows.`,
          lineNum,
          'Replace `gets()` with `fgets(buffer, sizeof(buffer), stdin)`.',
          'Heuristic'
        )
      );
    }

    if (language === 'cpp' && /\busing\s+namespace\s+std\s*;/.test(t)) {
      suggestions.push(
        makeIssue(
          'suggestion',
          'Global `using namespace std;`',
          `Line ${lineNum} imports the entire \`std\` namespace, risking symbol collisions in larger files.`,
          lineNum,
          'Qualify standard symbols explicitly (e.g., `std::vector`, `std::cout`).',
          'Heuristic'
        )
      );
    }

    if (language === 'rust' && /\.unwrap\(\)/.test(t)) {
      suggestions.push(
        makeIssue(
          'suggestion',
          'Unchecked `.unwrap()` Call',
          `Line ${lineNum} calls \`.unwrap()\`, which panics if the Option or Result is None/Err.`,
          lineNum,
          'Handle errors explicitly with `?`, `match`, or `.unwrap_or(...)`.',
          'Heuristic'
        )
      );
    }

    if (language === 'kotlin' && /!!/.test(t)) {
      suggestions.push(
        makeIssue(
          'suggestion',
          'Non-Null Assertion (`!!`)',
          `Line ${lineNum} uses \`!!\`, which throws NullPointerException if the value is null.`,
          lineNum,
          'Prefer safe calls (`?.`) with Elvis defaults (`?:`) or explicit null checks.',
          'Heuristic'
        )
      );
    }

    if (language === 'go') {
      const goDecl = t.match(/^([a-z_][A-Za-z0-9_]*)\s*:=/);
      if (goDecl && goDecl[1] !== '_' && !declaredVars.has(goDecl[1])) {
        declaredVars.set(goDecl[1], lineNum);
      }
    }

    // Unreachable statement immediately following return/break/continue inside same brace block
    if (/^(return\b|break;|continue;)/.test(t)) {
      unreachableDepthFlag = true;
    } else if (t === '}' || t.startsWith('}') || /^(else|elif|case|default)\b/.test(t)) {
      unreachableDepthFlag = false;
    } else if (unreachableDepthFlag && cfg.usesBraces && !/^(public|private|protected|fn|func|function)\b/.test(t)) {
      warnings.push(
        makeIssue(
          'warning',
          'Potentially Unreachable Statement',
          `Statement on line ${lineNum} appears immediately after a \`return\`, \`break\`, or \`continue\` in the same block.`,
          lineNum,
          'Verify control flow or remove dead code after early exit statements.',
          'Heuristic'
        )
      );
      unreachableDepthFlag = false;
    }
  });

  // Unused local variable heuristic (only declared once and referenced only once)
  for (const [varName, lineNum] of declaredVars.entries()) {
    if ((allIdentifiersCount.get(varName) ?? 0) === 1) {
      warnings.push(
        makeIssue(
          'warning',
          `Potentially Unused Variable '${varName}'`,
          `Variable '${varName}' declared on line ${lineNum} does not appear to be read elsewhere in this snippet.`,
          lineNum,
          `Use '${varName}' in your logic or remove the unused declaration.`,
          'Heuristic'
        )
      );
    }
  }

  // 3. Code Quality assessment
  const maxNestingDepth = Math.max(scan.maxBraceDepth, maxPythonIndentDepth);
  if (maxNestingDepth >= 4) {
    quality.push(
      makeIssue(
        'quality',
        'Deep Block Nesting',
        `Maximum nesting depth reached ${maxNestingDepth} levels, which makes control flow harder to follow.`,
        null,
        'Flatten deep blocks by extracting helper functions or using early guard returns.',
        'Heuristic'
      )
    );
  }

  if (longLinesCount > 0) {
    quality.push(
      makeIssue(
        'quality',
        'Long Source Lines',
        `${longLinesCount} line(s) exceed 100 characters, reducing readability in side-by-side diffs.`,
        null,
        'Wrap long expressions or parameter lists across multiple lines.',
        'Structural'
      )
    );
  }

  if (scan.codeLines > 15 && scan.commentLines === 0) {
    quality.push(
      makeIssue(
        'quality',
        'No Explanatory Comments Found',
        `This ${scan.codeLines}-line snippet contains no standalone comment lines explaining intent or edge cases.`,
        null,
        'Add concise comments documenting non-obvious invariants or function contracts.',
        'Structural'
      )
    );
  }

  if (decisionPoints >= 8) {
    quality.push(
      makeIssue(
        'quality',
        `Elevated Cyclomatic Complexity (${decisionPoints})`,
        `Detected ${decisionPoints} branching/looping decision paths in one snippet.`,
        null,
        'Consider decomposing independent branches into smaller single-purpose functions.',
        'Heuristic'
      )
    );
  }

  if (errors.length === 0 && warnings.length === 0 && suggestions.length === 0 && quality.length === 0) {
    quality.push(
      makeIssue(
        'quality',
        'Clean Structure & Readability',
        `All structural delimiter checks passed across ${scan.codeLines} code lines with shallow nesting (${maxNestingDepth} levels) and no heuristic warnings triggered.`,
        null,
        'Review edge-case inputs and add unit tests to verify runtime correctness.',
        'Structural'
      )
    );
  }

  return {
    language,
    timestamp: new Date().toISOString(),
    errors,
    warnings,
    suggestions,
    quality,
    metrics: {
      totalLines: scan.rawLines.length,
      codeLines: scan.codeLines,
      blankLines: scan.blankLines,
      commentLines: scan.commentLines,
      functionCount,
      loopCount,
      conditionalCount,
      maxNestingDepth,
      estimatedCyclomaticComplexity: decisionPoints,
    },
    supportedChecks: [cfg.analysisSupport],
    heuristicChecks: [cfg.heuristicNotes],
  };
}
