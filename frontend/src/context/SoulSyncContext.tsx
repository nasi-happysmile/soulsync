import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { DEFAULT_PRIVACY_SETTINGS, INITIAL_NUDGES } from '../data/mockData';
import {
  computeStreak,
  generateGoodnightMessage,
  generatePatternNudges,
} from '../services/analysisEngine';
import {
  createEmptySoulSyncState,
  getOrCreateTodayCheckin,
  getTodayIsoDate,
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

function upsertCheckinList(list: DailyCheckin[], entry: DailyCheckin): DailyCheckin[] {
  const exists = list.some((c) => c.date === entry.date);
  const next = exists
    ? list.map((c) => (c.date === entry.date ? entry : c))
    : [entry, ...list];
  return next.sort((a, b) => b.date.localeCompare(a.date));
}

function mergeDynamicNudgesList(
  existing: SoulSyncState['nudges'],
  checkins: DailyCheckin[],
  user: UserProfile
): SoulSyncState['nudges'] {
  const generated = generatePatternNudges(checkins, user);
  const result = [...existing];
  for (const g of generated) {
    if (!result.some((item) => item.id === g.id)) {
      result.unshift(g);
    }
  }
  return result;
}

export const SoulSyncProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<SoulSyncState>(() => createEmptySoulSyncState());
  const [isHydrating, setIsHydrating] = useState<boolean>(true);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const stateRef = useRef<SoulSyncState>(state);
  stateRef.current = state;
  const syncQueueRef = useRef<Promise<void>>(Promise.resolve());
  const mutationSeqRef = useRef<number>(0);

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

  /**
   * Applies an immediate optimistic UI update and persists to the backend
   * sequentially in the background so button clicks never block on DB latency.
   */
  const runOptimisticMutation = useCallback(
    (
      buildOptimistic: (prev: SoulSyncState) => SoulSyncState,
      persist: () => Promise<SoulSyncState>
    ): Promise<void> => {
      const seq = ++mutationSeqRef.current;
      const optimisticState = buildOptimistic(stateRef.current);
      stateRef.current = optimisticState;
      setState(optimisticState);

      syncQueueRef.current = syncQueueRef.current
        .then(async () => {
          const serverState = await persist();
          if (mutationSeqRef.current === seq) {
            stateRef.current = serverState;
            setState(serverState);
          }
        })
        .catch(async (err) => {
          showToast(
            err instanceof Error ? err.message : 'Could not save changes to server.',
            'coral'
          );
          try {
            const fresh = await soulSyncApi.fetchSession();
            if (fresh && mutationSeqRef.current === seq) {
              stateRef.current = fresh;
              setState(fresh);
            }
          } catch {
            // Keep current state if session refresh fails
          }
        });

      return Promise.resolve();
    },
    [showToast]
  );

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
    await syncQueueRef.current.catch(() => undefined);
    const next = await soulSyncApi.logout();
    setState(next);
  }, []);

  const updateProfile = useCallback(
    async (updates: Partial<UserProfile>, completeOnboarding = true) => {
      await runOptimisticMutation(
        (prev) => ({
          ...prev,
          hasCompletedOnboarding: completeOnboarding ? true : prev.hasCompletedOnboarding,
          user: { ...prev.user, ...updates },
        }),
        () => soulSyncApi.updateProfile(updates, completeOnboarding)
      );
    },
    [runOptimisticMutation]
  );

  const savePhysicalCheckin = useCallback(
    async (physical: PhysicalMetrics, date?: string) => {
      const targetDate = date ?? getTodayIsoDate();
      await runOptimisticMutation(
        (prev) => {
          const existing =
            prev.checkins.find((c) => c.date === targetDate) ?? getOrCreateTodayCheckin(prev);
          const updated: DailyCheckin = {
            ...existing,
            date: targetDate,
            physicalCompleted: true,
            physical,
            updatedAt: new Date().toISOString(),
          };
          updated.goodnightMessage = generateGoodnightMessage(updated, prev.user);
          const checkins = upsertCheckinList(prev.checkins, updated);
          const nudges = mergeDynamicNudgesList(prev.nudges, checkins, prev.user);
          return { ...prev, checkins, nudges };
        },
        () => soulSyncApi.savePhysicalCheckin(physical, targetDate)
      );
    },
    [runOptimisticMutation]
  );

  const saveMentalCheckin = useCallback(
    async (mental: Partial<MentalCheckin>, markComplete = true, date?: string) => {
      const targetDate = date ?? getTodayIsoDate();
      await runOptimisticMutation(
        (prev) => {
          const existing =
            prev.checkins.find((c) => c.date === targetDate) ?? getOrCreateTodayCheckin(prev);
          const updated: DailyCheckin = {
            ...existing,
            date: targetDate,
            mentalCompleted: markComplete ? true : existing.mentalCompleted,
            mental: { ...existing.mental, ...mental },
            updatedAt: new Date().toISOString(),
          };
          if (markComplete) {
            updated.goodnightMessage = generateGoodnightMessage(updated, prev.user);
          }
          const checkins = upsertCheckinList(prev.checkins, updated);
          return { ...prev, checkins };
        },
        () => soulSyncApi.saveMentalCheckin(mental, markComplete, targetDate)
      );
    },
    [runOptimisticMutation]
  );

  const saveLifestyleCheckin = useCallback(
    async (lifestyle: LifestyleMetrics, date?: string) => {
      const targetDate = date ?? getTodayIsoDate();
      await runOptimisticMutation(
        (prev) => {
          const existing =
            prev.checkins.find((c) => c.date === targetDate) ?? getOrCreateTodayCheckin(prev);
          const updated: DailyCheckin = {
            ...existing,
            date: targetDate,
            lifestyleCompleted: true,
            lifestyle,
            updatedAt: new Date().toISOString(),
          };
          updated.goodnightMessage = generateGoodnightMessage(updated, prev.user);
          const checkins = upsertCheckinList(prev.checkins, updated);
          const nudges = mergeDynamicNudgesList(prev.nudges, checkins, prev.user);
          return { ...prev, checkins, nudges };
        },
        () => soulSyncApi.saveLifestyleCheckin(lifestyle, targetDate)
      );
    },
    [runOptimisticMutation]
  );

  const updateJournalEntry = useCallback(
    async (checkinId: string, journalEntry: string, specialEvent?: string) => {
      await runOptimisticMutation(
        (prev) => ({
          ...prev,
          checkins: prev.checkins.map((c) =>
            c.id === checkinId
              ? {
                  ...c,
                  mental: {
                    ...c.mental,
                    journalEntry,
                    specialEvent: specialEvent !== undefined ? specialEvent : c.mental.specialEvent,
                  },
                  updatedAt: new Date().toISOString(),
                }
              : c
          ),
        }),
        () => soulSyncApi.updateJournalEntry(checkinId, journalEntry, specialEvent)
      );
    },
    [runOptimisticMutation]
  );

  const deleteCheckin = useCallback(
    async (checkinId: string) => {
      await runOptimisticMutation(
        (prev) => ({
          ...prev,
          checkins: prev.checkins.filter((c) => c.id !== checkinId),
        }),
        () => soulSyncApi.deleteCheckin(checkinId)
      );
    },
    [runOptimisticMutation]
  );

  const dismissNudge = useCallback(
    async (nudgeId: string, celebrated = false) => {
      await runOptimisticMutation(
        (prev) => ({
          ...prev,
          nudges: prev.nudges.map((n) =>
            n.id === nudgeId ? { ...n, dismissed: true, celebrated } : n
          ),
        }),
        () => soulSyncApi.dismissNudge(nudgeId, celebrated)
      );
    },
    [runOptimisticMutation]
  );

  const resetNudges = useCallback(async () => {
    await runOptimisticMutation(
      (prev) => {
        const dynamic = generatePatternNudges(prev.checkins, prev.user);
        const merged = [...INITIAL_NUDGES.map((n) => ({ ...n, dismissed: false }))];
        for (const d of dynamic) {
          if (!merged.some((m) => m.category === d.category)) {
            merged.unshift(d);
          }
        }
        return { ...prev, nudges: merged };
      },
      () => soulSyncApi.resetNudges()
    );
  }, [runOptimisticMutation]);

  const togglePinnedSuggestion = useCallback(
    async (suggestion: string) => {
      await runOptimisticMutation(
        (prev) => {
          const exists = prev.pinnedSuggestions.includes(suggestion);
          const pinnedSuggestions = exists
            ? prev.pinnedSuggestions.filter((s) => s !== suggestion)
            : [...prev.pinnedSuggestions, suggestion];
          return { ...prev, pinnedSuggestions };
        },
        () => soulSyncApi.togglePinnedSuggestion(suggestion)
      );
    },
    [runOptimisticMutation]
  );

  const updatePrivacy = useCallback(
    async (updates: Partial<PrivacySettings>) => {
      await runOptimisticMutation(
        (prev) => ({
          ...prev,
          privacy: {
            ...DEFAULT_PRIVACY_SETTINGS,
            ...prev.privacy,
            ...updates,
          },
        }),
        () => soulSyncApi.updatePrivacy(updates)
      );
    },
    [runOptimisticMutation]
  );

  const applyRetentionPolicy = useCallback(async () => {
    await syncQueueRef.current.catch(() => undefined);
    const { state: next, prunedCount } = await soulSyncApi.applyRetentionPolicy();
    setState(next);
    return prunedCount;
  }, []);

  const deleteAccountAndReset = useCallback(async () => {
    await syncQueueRef.current.catch(() => undefined);
    const next = await soulSyncApi.deleteAccountAndReset();
    setState(next);
  }, []);

  const restoreDemoData = useCallback(async () => {
    await syncQueueRef.current.catch(() => undefined);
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
