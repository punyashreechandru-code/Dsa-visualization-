import { LANGUAGES } from '../data/languages';
import type { SupportedLanguage } from '../types/codelens';

export interface BracketMismatch {
  kind: 'unclosed' | 'unexpected' | 'mismatch';
  char: string;
  expected?: string;
  line: number;
  openedLine?: number;
}

export interface StringIssue {
  quote: string;
  line: number;
}

export interface CommentIssue {
  line: number;
}

export interface ScanResult {
  rawLines: string[];
  /** Code lines with comments and string contents masked with spaces (delimiters preserved) */
  maskedLines: string[];
  blankLines: number;
  commentLines: number;
  codeLines: number;
  bracketIssues: BracketMismatch[];
  stringIssues: StringIssue[];
  commentIssues: CommentIssue[];
  maxBraceDepth: number;
}

const MATCHING: Record<string, string> = {
  '(': ')',
  '[': ']',
  '{': '}',
};

const CLOSING_TO_OPEN: Record<string, string> = {
  ')': '(',
  ']': '[',
  '}': '{',
};

export function scanSourceCode(code: string, language: SupportedLanguage): ScanResult {
  const cfg = LANGUAGES[language];
  const rawLines = code.split(/\r?\n/);
  const maskedLines: string[] = [];

  let blankLines = 0;
  let commentLines = 0;
  let codeLines = 0;

  const bracketStack: { char: string; line: number }[] = [];
  const bracketIssues: BracketMismatch[] = [];
  const stringIssues: StringIssue[] = [];
  const commentIssues: CommentIssue[] = [];

  let inBlockComment = false;
  let blockCommentStartLine = 1;
  let inPythonTriple: string | null = null;
  let pythonTripleLine = 1;
  let maxBraceDepth = 0;

  const supportsBacktick = language === 'javascript' || language === 'typescript' || language === 'go' || language === 'sql';
  const supportsHashComment = language === 'python' || language === 'ruby' || language === 'php';
  const supportsSlashComment = cfg.commentSingle === '//' || language === 'php';
  const supportsDashComment = language === 'sql';
  const supportsBlockComment = Boolean(cfg.commentBlockStart && cfg.commentBlockEnd);

  for (let lineIdx = 0; lineIdx < rawLines.length; lineIdx++) {
    const lineNum = lineIdx + 1;
    const line = rawLines[lineIdx];

    if (line.trim() === '' && !inBlockComment && !inPythonTriple) {
      blankLines++;
      maskedLines.push('');
      continue;
    }

    let masked = '';
    let hasCodeOnLine = false;
    let hasCommentOnLine = false;
    let inString: string | null = null;
    let stringStartLine = lineNum;

    let i = 0;
    while (i < line.length) {
      const ch = line[i];
      const next = line[i + 1] ?? '';
      const next3 = line.slice(i, i + 3);

      // Inside Python triple-quoted string
      if (inPythonTriple) {
        if (next3 === inPythonTriple) {
          masked += '   ';
          inPythonTriple = null;
          i += 3;
          continue;
        }
        masked += ' ';
        i++;
        continue;
      }

      // Inside /* ... */ block comment
      if (inBlockComment) {
        hasCommentOnLine = true;
        if (ch === '*' && next === '/') {
          inBlockComment = false;
          masked += '  ';
          i += 2;
          continue;
        }
        masked += ' ';
        i++;
        continue;
      }

      // Inside single-line string literal
      if (inString) {
        if (ch === '\\') {
          masked += '  ';
          i += 2;
          continue;
        }
        if (ch === inString) {
          masked += ch;
          inString = null;
          i++;
          continue;
        }
        masked += ' ';
        i++;
        continue;
      }

      // Check triple-quoted string in Python
      if (language === 'python' && (next3 === '"""' || next3 === "'''")) {
        hasCodeOnLine = true;
        inPythonTriple = next3;
        pythonTripleLine = lineNum;
        masked += '"""';
        i += 3;
        continue;
      }

      // Check block comment start /*
      if (supportsBlockComment && ch === '/' && next === '*') {
        hasCommentOnLine = true;
        inBlockComment = true;
        blockCommentStartLine = lineNum;
        masked += '  ';
        i += 2;
        continue;
      }

      // Check single-line comments
      if (supportsSlashComment && ch === '/' && next === '/') {
        hasCommentOnLine = true;
        masked += ' '.repeat(line.length - i);
        break;
      }
      if (supportsHashComment && ch === '#') {
        hasCommentOnLine = true;
        masked += ' '.repeat(line.length - i);
        break;
      }
      if (supportsDashComment && ch === '-' && next === '-') {
        hasCommentOnLine = true;
        masked += ' '.repeat(line.length - i);
        break;
      }

      // Check string start
      const isQuote =
        ch === '"' ||
        (ch === "'" && !(language === 'rust' && /[a-zA-Z_]/.test(next))) || // Rust lifetimes 'a
        (supportsBacktick && ch === '`');

      if (isQuote) {
        hasCodeOnLine = true;
        inString = ch;
        stringStartLine = lineNum;
        masked += ch;
        i++;
        continue;
      }

      // Normal code character
      if (!/\s/.test(ch)) {
        hasCodeOnLine = true;
      }

      if (ch === '(' || ch === '[' || ch === '{') {
        bracketStack.push({ char: ch, line: lineNum });
        if (ch === '{' && bracketStack.filter((b) => b.char === '{').length > maxBraceDepth) {
          maxBraceDepth = bracketStack.filter((b) => b.char === '{').length;
        }
      } else if (ch === ')' || ch === ']' || ch === '}') {
        const expectedOpen = CLOSING_TO_OPEN[ch];
        const top = bracketStack[bracketStack.length - 1];
        if (!top) {
          bracketIssues.push({
            kind: 'unexpected',
            char: ch,
            line: lineNum,
          });
        } else if (top.char !== expectedOpen) {
          bracketIssues.push({
            kind: 'mismatch',
            char: ch,
            expected: MATCHING[top.char],
            line: lineNum,
            openedLine: top.line,
          });
          bracketStack.pop();
        } else {
          bracketStack.pop();
        }
      }

      masked += ch;
      i++;
    }

    // Backtick template strings in JS/TS/Go/SQL may span multiple lines; single/double quotes usually shouldn't (except SQL/PHP, but flag single/double unclosed on single line if no trailing backslash)
    if (inString && inString !== '`') {
      const trimmedEnd = line.trimEnd();
      if (!trimmedEnd.endsWith('\\')) {
        stringIssues.push({ quote: inString, line: stringStartLine });
      }
    }

    if (hasCodeOnLine) {
      codeLines++;
    } else if (hasCommentOnLine) {
      commentLines++;
    } else {
      blankLines++;
    }

    maskedLines.push(masked);
  }

  if (inBlockComment) {
    commentIssues.push({ line: blockCommentStartLine });
  }
  if (inPythonTriple) {
    stringIssues.push({ quote: inPythonTriple, line: pythonTripleLine });
  }

  for (const unclosed of bracketStack) {
    bracketIssues.push({
      kind: 'unclosed',
      char: unclosed.char,
      expected: MATCHING[unclosed.char],
      line: unclosed.line,
    });
  }

  return {
    rawLines,
    maskedLines,
    blankLines,
    commentLines,
    codeLines,
    bracketIssues,
    stringIssues,
    commentIssues,
    maxBraceDepth,
  };
}
