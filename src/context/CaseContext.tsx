import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { CaseData, calculatePriorityScore, PriorityEvaluation } from '../lib/priorityEngine';
import { INITIAL_CASES } from '../lib/mockCases';
import {
  fetchCasesFromBackend,
  syncCasesToBackend,
  upsertCaseInBackend,
  updateCaseInBackend,
  deleteCaseInBackend,
} from '../lib/apiClient';

interface Toast {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
}

interface UserProfile {
  name: string;
  email: string;
  role: string;
  designation: string;
  bench: string;
  courtName: string;
  badgeNumber: string;
  isAuthenticated: boolean;
  authMethod: 'eCourts_SSO' | 'Password' | 'Guest';
}

interface PlatformSettings {
  autoProcessOCR: boolean;
  urgencyThresholdHigh: number;
  urgencyThresholdMedium: number;
  compactDensity: boolean;
  soundAlerts: boolean;
  defaultSort: 'priority' | 'pendency' | 'filingDate' | 'caseNo';
}

interface CaseContextType {
  cases: CaseData[];
  selectedCaseId: string | null;
  setSelectedCaseId: (id: string | null) => void;
  getCaseById: (id: string) => CaseData | undefined;
  getEvaluatedCase: (c: Partial<CaseData>) => PriorityEvaluation;
  addCase: (newCase: Omit<CaseData, 'id'> & { id?: string }) => CaseData;
  updateCase: (id: string, updates: Partial<CaseData>) => void;
  deleteCase: (id: string) => void;
  resetToInitialData: () => void;
  clearAllCases: () => void;
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  user: UserProfile;
  login: (email: string, method?: 'eCourts_SSO' | 'Password') => void;
  logout: () => void;
  settings: PlatformSettings;
  updateSettings: (newSettings: Partial<PlatformSettings>) => void;
  isExplainerOpen: boolean;
  setIsExplainerOpen: (open: boolean) => void;
  explainerTab: 'pillars' | 'tiebreaker' | 'simulator' | 'schedule';
  setExplainerTab: (tab: 'pillars' | 'tiebreaker' | 'simulator' | 'schedule') => void;
  openExplainer: (tab?: 'pillars' | 'tiebreaker' | 'simulator' | 'schedule') => void;
  closeExplainer: () => void;
}

const STORAGE_KEY = 'justiceflow_cases_v3';
const SETTINGS_KEY = 'justiceflow_settings_v1';
const USER_KEY = 'justiceflow_user_v1';

const DEFAULT_SETTINGS: PlatformSettings = {
  autoProcessOCR: true,
  urgencyThresholdHigh: 75,
  urgencyThresholdMedium: 45,
  compactDensity: false,
  soundAlerts: true,
  defaultSort: 'priority'
};

const DEFAULT_USER: UserProfile = {
  name: "Dr. Arvind Nariman",
  email: "court.admin@highcourt.gov.in",
  role: "Principal Judicial Registrar",
  designation: "Officer on Special Duty (OSD)",
  bench: "Principal Bench - Courtroom 01",
  courtName: "High Court of Judicature",
  badgeNumber: "HC-REG-2024-884",
  isAuthenticated: true,
  authMethod: "eCourts_SSO"
};

const CaseContext = createContext<CaseContextType | undefined>(undefined);

export const CaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cases, setCases] = useState<CaseData[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored !== null) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error("Failed to load cases from localStorage", e);
    }
    return INITIAL_CASES;
  });

  const [settings, setSettings] = useState<PlatformSettings>(() => {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (stored) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
      }
    } catch (e) {
      console.error("Failed to load settings from localStorage", e);
    }
    return DEFAULT_SETTINGS;
  });

  const [user, setUser] = useState<UserProfile>(() => {
    try {
      const stored = localStorage.getItem(USER_KEY);
      if (stored) {
        return { ...DEFAULT_USER, ...JSON.parse(stored) };
      }
    } catch (e) {
      console.error("Failed to load user from localStorage", e);
    }
    return DEFAULT_USER;
  });

  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isExplainerOpen, setIsExplainerOpen] = useState(false);
  const [explainerTab, setExplainerTab] = useState<'pillars' | 'tiebreaker' | 'simulator' | 'schedule'>('pillars');

  const openExplainer = (tab: 'pillars' | 'tiebreaker' | 'simulator' | 'schedule' = 'pillars') => {
    setExplainerTab(tab);
    setIsExplainerOpen(true);
  };

  const closeExplainer = () => {
    setIsExplainerOpen(false);
  };

  // Synchronize with localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
    } catch (e) {
      console.error("Failed to save cases to localStorage", e);
    }
  }, [cases]);

  // Hydrate / seed backend persistence on initial mount (gracefully no-ops on static hosts)
  const backendHydratedRef = useRef(false);
  useEffect(() => {
    if (backendHydratedRef.current) return;
    backendHydratedRef.current = true;

    let cancelled = false;
    fetchCasesFromBackend().then((res) => {
      if (cancelled || !res) return;
      if (res.initialized && Array.isArray(res.cases)) {
        setCases(res.cases);
      } else {
        void syncCasesToBackend(cases, true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error("Failed to save settings to localStorage", e);
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch (e) {
      console.error("Failed to save user to localStorage", e);
    }
  }, [user]);

  const addToast = (toast: Omit<Toast, 'id'>) => {
    const id = 'toast_' + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const getCaseById = (id: string): CaseData | undefined => {
    return cases.find((c) => c?.id === id || c?.caseNo === id);
  };

  const getEvaluatedCase = (c: Partial<CaseData>): PriorityEvaluation => {
    return calculatePriorityScore(c);
  };

  const addCase = (newCaseData: Omit<CaseData, 'id'> & { id?: string }): CaseData => {
    const generatedId = newCaseData.id || `case-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const finalCase: CaseData = {
      ...newCaseData,
      id: generatedId,
      statutesDetected: newCaseData.statutesDetected || [],
      attachedDocuments: newCaseData.attachedDocuments || [],
      auditHistory: [
        {
          id: `aud-${Date.now()}`,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          action: "Ingested via JusticeFlow OCR/NLP Parser",
          user: user.name || "Court Administrator",
          notes: "Automated priority triage completed"
        },
        ...(newCaseData.auditHistory || [])
      ]
    };

    setCases((prev) => {
      const filtered = prev.filter(c => c.caseNo !== finalCase.caseNo && c.id !== finalCase.id);
      const updated = [finalCase, ...filtered];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (err) {
        console.error("Failed to save to localStorage:", err);
      }
      return updated;
    });
    const evalResult = calculatePriorityScore(finalCase);
    void upsertCaseInBackend(finalCase);

    addToast({
      type: evalResult.tier === 'Urgent' ? 'error' : evalResult.tier === 'High' ? 'warning' : 'success',
      title: `Case ${finalCase.caseNo} Ingested`,
      message: `Triage Score: ${evalResult.score}/100 (${evalResult.tier} Priority). Added to registry.`
    });

    return finalCase;
  };

  const updateCase = (id: string, updates: Partial<CaseData>) => {
    const newAuditEntry = {
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      action: updates.status ? `Status changed to ${updates.status}` : "Case Record Modified",
      user: user.name,
      notes: "Manual review by Judicial Officer"
    };

    const existing = cases.find((c) => c.id === id);
    const mergedAudit = [newAuditEntry, ...(existing?.auditHistory || [])];

    setCases((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          return {
            ...c,
            ...updates,
            auditHistory: [newAuditEntry, ...(c.auditHistory || [])]
          };
        }
        return c;
      })
    );

    void updateCaseInBackend(id, { ...updates, auditHistory: mergedAudit });

    addToast({
      type: 'info',
      title: "Case Updated",
      message: `Changes saved for record.`
    });
  };

  const deleteCase = (id: string) => {
    const target = cases.find((c) => c.id === id);
    setCases((prev) => prev.filter((c) => c.id !== id));
    void deleteCaseInBackend(id);
    addToast({
      type: 'info',
      title: "Case Deleted",
      message: target ? `Case ${target.caseNo} removed from queue.` : "Record removed."
    });
  };

  const resetToInitialData = () => {
    setCases(INITIAL_CASES);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_CASES));
    } catch (e) {
      console.error(e);
    }
    void syncCasesToBackend(INITIAL_CASES, true);
    addToast({
      type: 'info',
      title: "Sample Data Restored",
      message: "Reset all records to high-fidelity benchmark cases."
    });
  };

  const clearAllCases = () => {
    setCases([]);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    } catch (e) {
      console.error(e);
    }
    void syncCasesToBackend([], true);
    addToast({
      type: 'info',
      title: 'Registry Cleared',
      message: 'All case records removed. Upload new dockets to populate the system.'
    });
  };

  const login = (email: string, method: 'eCourts_SSO' | 'Password' = 'eCourts_SSO') => {
    setUser({
      ...DEFAULT_USER,
      email: email || DEFAULT_USER.email,
      isAuthenticated: true,
      authMethod: method
    });
    addToast({
      type: 'success',
      title: "Authentication Verified",
      message: `Welcome back, Officer. Connected via ${method === 'eCourts_SSO' ? 'e-Courts National SSO' : 'Judicial Registry'}.`
    });
  };

  const logout = () => {
    setUser((prev) => ({
      ...prev,
      isAuthenticated: false
    }));
    addToast({
      type: 'info',
      title: "Logged Out",
      message: "Secure session ended."
    });
  };

  const updateSettings = (newSettings: Partial<PlatformSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
    addToast({
      type: 'success',
      title: "Preferences Saved",
      message: "Platform parameters updated."
    });
  };

  return (
    <CaseContext.Provider
      value={{
        cases,
        selectedCaseId,
        setSelectedCaseId,
        getCaseById,
        getEvaluatedCase,
        addCase,
        updateCase,
        deleteCase,
        resetToInitialData,
        clearAllCases,
        toasts,
        addToast,
        removeToast,
        user,
        login,
        logout,
        settings,
        updateSettings,
        isExplainerOpen,
        setIsExplainerOpen,
        explainerTab,
        setExplainerTab,
        openExplainer,
        closeExplainer
      }}
    >
      {children}
    </CaseContext.Provider>
  );
};

export const useCaseContext = () => {
  const context = useContext(CaseContext);
  if (!context) {
    throw new Error('useCaseContext must be used within a CaseProvider');
  }
  return context;
};

