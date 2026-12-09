import type { DashboardPreferences, DsaModuleId, HistoryEntry, SupportedLanguage } from '../types/codelens';

const HISTORY_KEY = 'codelens_analysis_history_v1';
const PREFS_KEY = 'codelens_preferences_v1';

const DEFAULT_PREFS: DashboardPreferences = {
  preferredLanguage: 'python',
  exploredDsaModules: [],
};

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistoryEntry(entry: Omit<HistoryEntry, 'id' | 'timestamp'>): HistoryEntry[] {
  const existing = loadHistory();
  const next: HistoryEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
  };
  const updated = [next, ...existing].slice(0, 60);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota issues safely
  }
  return updated;
}

export function deleteHistoryEntry(id: string): HistoryEntry[] {
  const updated = loadHistory().filter((item) => item.id !== id);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  return updated;
}

export function clearHistory(): HistoryEntry[] {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore
  }
  return [];
}

export function loadPreferences(): DashboardPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<DashboardPreferences>;
    return {
      preferredLanguage: parsed.preferredLanguage ?? 'python',
      exploredDsaModules: Array.isArray(parsed.exploredDsaModules) ? parsed.exploredDsaModules : [],
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function setPreferredLanguage(lang: SupportedLanguage): DashboardPreferences {
  const current = loadPreferences();
  const updated = { ...current, preferredLanguage: lang };
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  return updated;
}

export function markDsaModuleExplored(moduleId: DsaModuleId): DashboardPreferences {
  const current = loadPreferences();
  if (current.exploredDsaModules.includes(moduleId)) {
    return current;
  }
  const updated: DashboardPreferences = {
    ...current,
    exploredDsaModules: [...current.exploredDsaModules, moduleId],
  };
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  return updated;
}

export function resetAllDashboardData(): { history: HistoryEntry[]; prefs: DashboardPreferences } {
  try {
    localStorage.removeItem(HISTORY_KEY);
    localStorage.removeItem(PREFS_KEY);
  } catch {
    // Ignore
  }
  return { history: [], prefs: DEFAULT_PREFS };
}
