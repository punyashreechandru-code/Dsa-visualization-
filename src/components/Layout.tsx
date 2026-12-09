import { useState, type ReactNode } from 'react';
import {
  Activity,
  BookOpen,
  Code2,
  FolderCode,
  Home,
  Info,
  LayoutDashboard,
  Lightbulb,
  Menu,
  Network,
  X,
} from 'lucide-react';
import type { NavPage } from '../types/codelens';
import { Logo } from './Logo';

interface NavItem {
  id: NavPage;
  label: string;
  icon: typeof Home;
  group: 'Workspace' | 'Resources';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', icon: Home, group: 'Workspace' },
  { id: 'analyzer', label: 'Code Analyzer', icon: Code2, group: 'Workspace' },
  { id: 'complexity', label: 'Complexity', icon: Activity, group: 'Workspace' },
  { id: 'explainer', label: 'Code Explainer', icon: Lightbulb, group: 'Workspace' },
  { id: 'dsa', label: 'DSA Studio', icon: Network, group: 'Workspace' },
  { id: 'library', label: 'Sample Library', icon: FolderCode, group: 'Resources' },
  { id: 'learn', label: 'Learning Center', icon: BookOpen, group: 'Resources' },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Resources' },
  { id: 'about', label: 'About', icon: Info, group: 'Resources' },
];

const PAGE_TITLES: Record<NavPage, string> = {
  home: 'Overview',
  analyzer: 'Static Code Analyzer',
  complexity: 'Time & Space Complexity Analyzer',
  explainer: 'Rule-Based Code Explanation Engine',
  dsa: 'DSA Visualization Studio',
  library: 'Sample Program Library',
  learn: 'Computer Science Learning Center',
  dashboard: 'Analytics & History Dashboard',
  about: 'About CodeLens',
};

interface LayoutProps {
  currentPage: NavPage;
  onNavigate: (page: NavPage) => void;
  children: ReactNode;
}

export function Layout({ currentPage, onNavigate, children }: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (id: NavPage) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  const renderNavLinks = () => (
    <div className="space-y-6">
      {(['Workspace', 'Resources'] as const).map((group) => (
        <div key={group}>
          <p className="px-3 mb-2 text-xs font-medium text-slate-400">{group}</p>
          <ul className="space-y-1">
            {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
              const Icon = item.icon;
              const active = currentPage === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-blue-500/15 text-cyan-300 border border-cyan-500/25'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${active ? 'text-cyan-400' : 'text-slate-400'}`}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#080d1a] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-slate-800/80 bg-[#0a1020] sticky top-0 h-screen">
        <div className="h-16 px-5 flex items-center border-b border-slate-800/80">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded-md cursor-pointer"
            aria-label="CodeLens Home"
          >
            <Logo />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Primary Sidebar Navigation">
          {renderNavLinks()}
        </nav>

        <div className="p-4 border-t border-slate-800/80 text-xs text-slate-400 space-y-1">
          <p className="font-medium text-slate-300">14 Languages Supported</p>
          <p>Local static analysis &amp; browser-first privacy.</p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[82vw] bg-[#0a1020] border-r border-slate-800 flex flex-col h-full z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/80">
              <button
                type="button"
                onClick={() => handleNav('home')}
                className="cursor-pointer"
              >
                <Logo />
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Mobile Navigation">
              {renderNavLinks()}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Brand/Breadcrumb — Concise Links — 1 Primary Action */}
        <header className="h-16 px-4 sm:px-6 lg:px-8 border-b border-slate-800/80 bg-[#080d1a]/95 backdrop-blur-sm sticky top-0 z-30 flex items-center justify-between gap-4 sm:gap-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden">
              <button type="button" onClick={() => handleNav('home')} className="cursor-pointer">
                <Logo />
              </button>
            </div>
            <div className="hidden lg:flex items-center gap-2 text-sm text-slate-400 whitespace-nowrap">
              <span>CodeLens</span>
              <span aria-hidden="true">/</span>
              <span className="text-slate-100 font-medium">{PAGE_TITLES[currentPage]}</span>
            </div>
          </div>

          <nav className="hidden xl:flex items-center gap-6 text-sm font-medium text-slate-400">
            <button
              type="button"
              onClick={() => handleNav('analyzer')}
              className={`hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                currentPage === 'analyzer' ? 'text-cyan-400' : ''
              }`}
            >
              Analyzer
            </button>
            <button
              type="button"
              onClick={() => handleNav('complexity')}
              className={`hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                currentPage === 'complexity' ? 'text-cyan-400' : ''
              }`}
            >
              Complexity
            </button>
            <button
              type="button"
              onClick={() => handleNav('dsa')}
              className={`hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                currentPage === 'dsa' ? 'text-cyan-400' : ''
              }`}
            >
              DSA Studio
            </button>
            <button
              type="button"
              onClick={() => handleNav('learn')}
              className={`hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                currentPage === 'learn' ? 'text-cyan-400' : ''
              }`}
            >
              Learn
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => handleNav(currentPage === 'analyzer' ? 'dsa' : 'analyzer')}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {currentPage === 'analyzer' ? 'Open DSA Studio' : 'Start Analyzing'}
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>

        <footer className="border-t border-slate-800/80 px-4 sm:px-6 lg:px-8 py-6 text-xs text-slate-400">
          <div className="max-w-[1380px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-slate-200">CodeLens</span>
              <span aria-hidden="true">·</span>
              <span>Intelligent Multi-Language Code Analysis and DSA Visualization Platform</span>
            </div>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => handleNav('about')}
                className="hover:text-slate-200 transition-colors cursor-pointer"
              >
                About
              </button>
              <button
                type="button"
                onClick={() => handleNav('library')}
                className="hover:text-slate-200 transition-colors cursor-pointer"
              >
                Sample Library
              </button>
              <button
                type="button"
                onClick={() => handleNav('dashboard')}
                className="hover:text-slate-200 transition-colors cursor-pointer"
              >
                Dashboard
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
