import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { computeStreak } from '../services/analysisEngine';
import {
  createEmptySoulSyncState,
  getOrCreateTodayCheckin,
  soulSyncApi,
} from '../services/soulSyncApi';
import {
  DailyCheckin,
  LifestyleMetrics,
  MentalCheckin,
  PhysicalMetrics,
  PrivacySettings,
  SoulSyncState,
  UserProfile,
} from '../types/soulsync';

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'lavender' | 'mint' | 'sky' | 'coral';
}

interface SoulSyncContextValue {
  state: SoulSyncState;
  isHydrating: boolean;
  todayCheckin: DailyCheckin;
  unreadNudgeCount: number;
  streak: number;
  toast: ToastMessage | null;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: () => void;
  registerOrLogin: (params: {
    mode: 'register' | 'login';
    fullName?: string;
    email: string;
    password: string;
  }) => Promise<void>;
  loginDemoAccount: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>, completeOnboarding?: boolean) => Promise<void>;
  savePhysicalCheckin: (physical: PhysicalMetrics, date?: string) => Promise<void>;
  saveMentalCheckin: (
    mental: Partial<MentalCheckin>,
    markComplete?: boolean,
    date?: string
  ) => Promise<void>;
  saveLifestyleCheckin: (lifestyle: LifestyleMetrics, date?: string) => Promise<void>;
  updateJournalEntry: (
    checkinId: string,
    journalEntry: string,
    specialEvent?: string
  ) => Promise<void>;
  deleteCheckin: (checkinId: string) => Promise<void>;
  dismissNudge: (nudgeId: string, celebrated?: boolean) => Promise<void>;
  resetNudges: () => Promise<void>;
  togglePinnedSuggestion: (suggestion: string) => Promise<void>;
  updatePrivacy: (updates: Partial<PrivacySettings>) => Promise<void>;
  applyRetentionPolicy: () => Promise<number>;
  deleteAccountAndReset: () => Promise<void>;
  restoreDemoData: () => Promise<void>;
}

const SoulSyncContext = createContext<SoulSyncContextValue | undefined>(undefined);

export const SoulSyncProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<SoulSyncState>(() => createEmptySoulSyncState());
  const [isHydrating, setIsHydrating] = useState<boolean>(true);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    let active = true;
    soulSyncApi
      .fetchSession()
      .then((sessionState) => {
        if (active && sessionState) {
          setState(sessionState);
        }
      })
      .catch(() => {
        // Keep unauthenticated state if backend is unreachable or no session exists
      })
      .finally(() => {
        if (active) setIsHydrating(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'lavender') => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3600);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const registerOrLogin = useCallback(
    async (params: {
      mode: 'register' | 'login';
      fullName?: string;
      email: string;
      password: string;
    }) => {
      const next = await soulSyncApi.registerOrLogin(params);
      setState(next);
    },
    []
  );

  const loginDemoAccount = useCallback(async () => {
    const next = await soulSyncApi.loginDemoAccount();
    setState(next);
  }, []);

  const logout = useCallback(async () => {
    const next = await soulSyncApi.logout();
    setState(next);
  }, []);

  const updateProfile = useCallback(
    async (updates: Partial<UserProfile>, completeOnboarding = true) => {
      const next = await soulSyncApi.updateProfile(updates, completeOnboarding);
      setState(next);
    },
    []
  );

  const savePhysicalCheckin = useCallback(async (physical: PhysicalMetrics, date?: string) => {
    const next = await soulSyncApi.savePhysicalCheckin(physical, date);
    setState(next);
  }, []);

  const saveMentalCheckin = useCallback(
    async (mental: Partial<MentalCheckin>, markComplete = true, date?: string) => {
      const next = await soulSyncApi.saveMentalCheckin(mental, markComplete, date);
      setState(next);
    },
    []
  );

  const saveLifestyleCheckin = useCallback(async (lifestyle: LifestyleMetrics, date?: string) => {
    const next = await soulSyncApi.saveLifestyleCheckin(lifestyle, date);
    setState(next);
  }, []);

  const updateJournalEntry = useCallback(
    async (checkinId: string, journalEntry: string, specialEvent?: string) => {
      const next = await soulSyncApi.updateJournalEntry(checkinId, journalEntry, specialEvent);
      setState(next);
    },
    []
  );

  const deleteCheckin = useCallback(async (checkinId: string) => {
    const next = await soulSyncApi.deleteCheckin(checkinId);
    setState(next);
  }, []);

  const dismissNudge = useCallback(async (nudgeId: string, celebrated = false) => {
    const next = await soulSyncApi.dismissNudge(nudgeId, celebrated);
    setState(next);
  }, []);

  const resetNudges = useCallback(async () => {
    const next = await soulSyncApi.resetNudges();
    setState(next);
  }, []);

  const togglePinnedSuggestion = useCallback(async (suggestion: string) => {
    const next = await soulSyncApi.togglePinnedSuggestion(suggestion);
    setState(next);
  }, []);

  const updatePrivacy = useCallback(async (updates: Partial<PrivacySettings>) => {
    const next = await soulSyncApi.updatePrivacy(updates);
    setState(next);
  }, []);

  const applyRetentionPolicy = useCallback(async () => {
    const { state: next, prunedCount } = await soulSyncApi.applyRetentionPolicy();
    setState(next);
    return prunedCount;
  }, []);

  const deleteAccountAndReset = useCallback(async () => {
    const next = await soulSyncApi.deleteAccountAndReset();
    setState(next);
  }, []);

  const restoreDemoData = useCallback(async () => {
    const next = await soulSyncApi.restoreDemoData();
    setState(next);
  }, []);

  const todayCheckin = useMemo(() => getOrCreateTodayCheckin(state), [state]);
  const unreadNudgeCount = useMemo(
    () =>
      state.privacy.gentleNudgesEnabled
        ? state.nudges.filter((n) => !n.dismissed).length
        : 0,
    [state.nudges, state.privacy.gentleNudgesEnabled]
  );
  const streak = useMemo(() => computeStreak(state.checkins), [state.checkins]);

  const value = useMemo<SoulSyncContextValue>(
    () => ({
      state,
      isHydrating,
      todayCheckin,
      unreadNudgeCount,
      streak,
      toast,
      showToast,
      dismissToast,
      registerOrLogin,
      loginDemoAccount,
      logout,
      updateProfile,
      savePhysicalCheckin,
      saveMentalCheckin,
      saveLifestyleCheckin,
      updateJournalEntry,
      deleteCheckin,
      dismissNudge,
      resetNudges,
      togglePinnedSuggestion,
      updatePrivacy,
      applyRetentionPolicy,
      deleteAccountAndReset,
      restoreDemoData,
    }),
    [
      state,
      isHydrating,
      todayCheckin,
      unreadNudgeCount,
      streak,
      toast,
      showToast,
      dismissToast,
      registerOrLogin,
      loginDemoAccount,
      logout,
      updateProfile,
      savePhysicalCheckin,
      saveMentalCheckin,
      saveLifestyleCheckin,
      updateJournalEntry,
      deleteCheckin,
      dismissNudge,
      resetNudges,
      togglePinnedSuggestion,
      updatePrivacy,
      applyRetentionPolicy,
      deleteAccountAndReset,
      restoreDemoData,
    ]
  );

  return <SoulSyncContext.Provider value={value}>{children}</SoulSyncContext.Provider>;
};

export function useSoulSync(): SoulSyncContextValue {
  const ctx = useContext(SoulSyncContext);
  if (!ctx) {
    throw new Error('useSoulSync must be used within a SoulSyncProvider');
  }
  return ctx;
}
