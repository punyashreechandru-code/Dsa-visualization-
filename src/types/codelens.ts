export type SupportedLanguage =
  | 'python'
  | 'c'
  | 'cpp'
  | 'java'
  | 'javascript'
  | 'typescript'
  | 'csharp'
  | 'php'
  | 'go'
  | 'rust'
  | 'kotlin'
  | 'swift'
  | 'ruby'
  | 'sql';

export type NavPage =
  | 'home'
  | 'analyzer'
  | 'complexity'
  | 'explainer'
  | 'dsa'
  | 'library'
  | 'learn'
  | 'dashboard'
  | 'about';

export type DsaModuleId =
  | 'arrays'
  | 'stack'
  | 'queue'
  | 'linked-list'
  | 'searching'
  | 'sorting'
  | 'trees'
  | 'graphs'
  | 'recursion';

export interface LanguageConfig {
  id: SupportedLanguage;
  name: string;
  extension: string;
  paradigm: string;
  commentSingle: string;
  commentBlockStart?: string;
  commentBlockEnd?: string;
  usesBraces: boolean;
  usesSemicolons: boolean;
  indentationSignificant?: boolean;
  analysisSupport: string;
  heuristicNotes: string;
  executionNote: string;
  starterCode: string;
}

export type IssueSeverity = 'error' | 'warning' | 'suggestion' | 'quality';

export interface AnalysisIssue {
  id: string;
  category: IssueSeverity;
  title: string;
  explanation: string;
  line: number | null;
  suggestion: string;
  ruleType: 'Structural' | 'Heuristic';
}

export interface CodeMetrics {
  totalLines: number;
  codeLines: number;
  blankLines: number;
  commentLines: number;
  functionCount: number;
  loopCount: number;
  conditionalCount: number;
  maxNestingDepth: number;
  estimatedCyclomaticComplexity: number;
}

export interface CodeAnalysisResult {
  language: SupportedLanguage;
  timestamp: string;
  errors: AnalysisIssue[];
  warnings: AnalysisIssue[];
  suggestions: AnalysisIssue[];
  quality: AnalysisIssue[];
  metrics: CodeMetrics;
  supportedChecks: string[];
  heuristicChecks: string[];
}

export type ComplexityClass =
  | 'O(1)'
  | 'O(log n)'
  | 'O(n)'
  | 'O(n log n)'
  | 'O(n²)'
  | 'O(n³)'
  | 'O(2^n)';

export interface ComplexityPatternMatch {
  pattern: string;
  complexity: ComplexityClass;
  lines: number[];
  detail: string;
}

export interface ComplexityAnalysisResult {
  language: SupportedLanguage;
  timestamp: string;
  estimatedTime: ComplexityClass;
  estimatedSpace: ComplexityClass;
  confidence: 'High' | 'Medium' | 'Low';
  explanation: string;
  spaceExplanation: string;
  detectedPatterns: ComplexityPatternMatch[];
  relevantLines: number[];
  limitations: string[];
}

export interface ExplainedVariable {
  name: string;
  line: number;
  detail: string;
}

export interface ExplainedFunction {
  name: string;
  params: string;
  line: number;
  summary: string;
}

export interface ExplainedBlock {
  kind: 'Function' | 'Loop' | 'Conditional' | 'Data Structure' | 'Query' | 'Statement';
  line: number;
  snippet: string;
  explanation: string;
}

export interface CodeExplanationResult {
  language: SupportedLanguage;
  timestamp: string;
  engineNotice: string;
  programPurpose: string;
  variables: ExplainedVariable[];
  functions: ExplainedFunction[];
  loops: { line: number; type: string; explanation: string }[];
  conditionals: { line: number; explanation: string }[];
  dataStructures: string[];
  executionFlow: string[];
  importantBlocks: ExplainedBlock[];
}

export type SampleLevel = 'Beginner' | 'Intermediate';
export type SampleCategory =
  | 'Basics'
  | 'Data Structures'
  | 'Algorithms'
  | 'Searching'
  | 'Sorting'
  | 'Recursion'
  | 'Databases';

export interface SampleProgram {
  id: string;
  title: string;
  language: SupportedLanguage;
  level: SampleLevel;
  category: SampleCategory;
  description: string;
  expectedComplexity: ComplexityClass;
  code: string;
}

export interface HistoryEntry {
  id: string;
  timestamp: string;
  type: 'code-analysis' | 'complexity-analysis' | 'explanation';
  language: SupportedLanguage;
  codePreview: string;
  code: string;
  summary: string;
  errorCount?: number;
  warningCount?: number;
  estimatedTime?: ComplexityClass;
  estimatedSpace?: ComplexityClass;
}

export interface DashboardPreferences {
  preferredLanguage: SupportedLanguage;
  exploredDsaModules: DsaModuleId[];
}
