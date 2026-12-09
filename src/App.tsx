import { useCallback, useState } from 'react';
import { Layout } from './components/Layout';
import { LANGUAGES } from './data/languages';
import { AboutPage } from './pages/AboutPage';
import { AnalyzerPage } from './pages/AnalyzerPage';
import { ComplexityPage } from './pages/ComplexityPage';
import { DashboardPage } from './pages/DashboardPage';
import { DsaStudioPage } from './pages/DsaStudioPage';
import { ExplainerPage } from './pages/ExplainerPage';
import { HomePage } from './pages/HomePage';
import { LearningCenterPage } from './pages/LearningCenterPage';
import { LibraryPage } from './pages/LibraryPage';
import {
  clearHistory,
  deleteHistoryEntry,
  loadHistory,
  loadPreferences,
  markDsaModuleExplored,
  resetAllDashboardData,
  saveHistoryEntry,
  setPreferredLanguage,
} from './services/storage';
import type {
  CodeAnalysisResult,
  CodeExplanationResult,
  ComplexityAnalysisResult,
  DashboardPreferences,
  DsaModuleId,
  HistoryEntry,
  NavPage,
  SampleProgram,
  SupportedLanguage,
} from './types/codelens';

export default function App() {
  const [prefs, setPrefs] = useState<DashboardPreferences>(() => loadPreferences());
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());
  const [currentPage, setCurrentPage] = useState<NavPage>('home');
  const [language, setLanguage] = useState<SupportedLanguage>(prefs.preferredLanguage);
  const [code, setCode] = useState<string>(() => LANGUAGES[prefs.preferredLanguage].starterCode);
  const [dsaModule, setDsaModule] = useState<DsaModuleId>('arrays');

  const handleLanguageChange = (nextLang: SupportedLanguage) => {
    const prevStarter = LANGUAGES[language].starterCode;
    setLanguage(nextLang);
    setPrefs(setPreferredLanguage(nextLang));
    if (!code.trim() || code === prevStarter) {
      setCode(LANGUAGES[nextLang].starterCode);
    }
  };

  const handleCodeAnalysisComplete = (result: CodeAnalysisResult, analyzedCode: string) => {
    const preview = analyzedCode.trim().split(/\r?\n/)[0]?.slice(0, 70) || '(empty)';
    const next = saveHistoryEntry({
      type: 'code-analysis',
      language: result.language,
      codePreview: preview,
      code: analyzedCode,
      summary: `${result.errors.length} error(s), ${result.warnings.length} warning(s), ${result.suggestions.length} suggestion(s)`,
      errorCount: result.errors.length,
      warningCount: result.warnings.length,
    });
    setHistory(next);
  };

  const handleComplexityComplete = (result: ComplexityAnalysisResult, analyzedCode: string) => {
    const preview = analyzedCode.trim().split(/\r?\n/)[0]?.slice(0, 70) || '(empty)';
    const next = saveHistoryEntry({
      type: 'complexity-analysis',
      language: result.language,
      codePreview: preview,
      code: analyzedCode,
      summary: `Estimated Time ${result.estimatedTime}, Space ${result.estimatedSpace}`,
      estimatedTime: result.estimatedTime,
      estimatedSpace: result.estimatedSpace,
    });
    setHistory(next);
  };

  const handleExplainComplete = (result: CodeExplanationResult, explainedCode: string) => {
    const preview = explainedCode.trim().split(/\r?\n/)[0]?.slice(0, 70) || '(empty)';
    const next = saveHistoryEntry({
      type: 'explanation',
      language: result.language,
      codePreview: preview,
      code: explainedCode,
      summary: result.programPurpose.slice(0, 90),
    });
    setHistory(next);
  };

  const handleLoadSample = (sample: SampleProgram, targetPage: NavPage) => {
    setLanguage(sample.language);
    setCode(sample.code);
    setPrefs(setPreferredLanguage(sample.language));
    setCurrentPage(targetPage);
  };

  const handleLoadHistoryEntry = (entry: HistoryEntry, targetPage: NavPage) => {
    setLanguage(entry.language);
    setCode(entry.code);
    setCurrentPage(targetPage);
  };

  const handleExploreDsa = useCallback((moduleId: DsaModuleId) => {
    setDsaModule(moduleId);
    setPrefs(markDsaModuleExplored(moduleId));
  }, []);

  return (
    <Layout currentPage={currentPage} onNavigate={setCurrentPage}>
      {currentPage === 'home' && (
        <HomePage
          onNavigate={setCurrentPage}
          onSelectLanguage={(lang) => {
            setLanguage(lang);
            setCode(LANGUAGES[lang].starterCode);
            setPrefs(setPreferredLanguage(lang));
          }}
        />
      )}

      {currentPage === 'analyzer' && (
        <AnalyzerPage
          code={code}
          language={language}
          onCodeChange={setCode}
          onLanguageChange={handleLanguageChange}
          onAnalysisComplete={handleCodeAnalysisComplete}
          onGoToLibrary={() => setCurrentPage('library')}
        />
      )}

      {currentPage === 'complexity' && (
        <ComplexityPage
          code={code}
          language={language}
          onCodeChange={setCode}
          onLanguageChange={handleLanguageChange}
          onComplexityComplete={handleComplexityComplete}
        />
      )}

      {currentPage === 'explainer' && (
        <ExplainerPage
          code={code}
          language={language}
          onCodeChange={setCode}
          onLanguageChange={handleLanguageChange}
          onExplainComplete={handleExplainComplete}
        />
      )}

      {currentPage === 'dsa' && (
        <DsaStudioPage initialModule={dsaModule} onExploreModule={handleExploreDsa} />
      )}

      {currentPage === 'library' && <LibraryPage onLoadSample={handleLoadSample} />}

      {currentPage === 'learn' && (
        <LearningCenterPage
          onTryExample={(exCode, exLang) => {
            setLanguage(exLang);
            setCode(exCode);
            setCurrentPage('analyzer');
          }}
          onOpenDsa={() => setCurrentPage('dsa')}
        />
      )}

      {currentPage === 'dashboard' && (
        <DashboardPage
          history={history}
          preferences={prefs}
          onDeleteEntry={(id) => setHistory(deleteHistoryEntry(id))}
          onClearHistory={() => setHistory(clearHistory())}
          onResetDashboard={() => {
            const res = resetAllDashboardData();
            setHistory(res.history);
            setPrefs(res.prefs);
          }}
          onLoadHistoryEntry={handleLoadHistoryEntry}
          onNavigate={setCurrentPage}
        />
      )}

      {currentPage === 'about' && <AboutPage />}
    </Layout>
  );
}
