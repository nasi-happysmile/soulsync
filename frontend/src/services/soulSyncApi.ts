import { createInitialSoulSyncState, DEFAULT_PRIVACY_SETTINGS, INITIAL_NUDGES } from '../data/mockData';
import {
  DailyCheckin,
  LifestyleMetrics,
  MentalCheckin,
  PhysicalMetrics,
  PrivacySettings,
  SoulSyncState,
  UserProfile,
} from '../types/soulsync';
import {
  generateGoodnightMessage,
  generatePatternNudges,
} from './analysisEngine';

const STORAGE_KEY = 'soulsync_app_state_v1';

/**
 * Clean service layer separating persistence and mock data from UI components.
 * Designed so each method maps 1:1 to future Express.js + PostgreSQL REST endpoints (/api/*).
 */
export function loadSoulSyncState(): SoulSyncState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialSoulSyncState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as SoulSyncState;
    if (!parsed || !Array.isArray(parsed.checkins) || !parsed.user) {
      const initial = createInitialSoulSyncState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return parsed;
  } catch {
    return createInitialSoulSyncState();
  }
}

export function saveSoulSyncState(state: SoulSyncState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function getTodayIsoDate(): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  return d.toISOString().slice(0, 10);
}

export function getOrCreateTodayCheckin(state: SoulSyncState): DailyCheckin {
  const today = getTodayIsoDate();
  const existing = state.checkins.find((c) => c.date === today);
  if (existing) return existing;

  return {
    id: `chk_${today}`,
    date: today,
    physicalCompleted: false,
    mentalCompleted: false,
    lifestyleCompleted: false,
    physical: {
      waterLiters: 1.5,
      sleepHours: 7.5,
      sleepQuality: 'Good',
      exerciseDuration: '30m',
      activityLevel: 'Moderate',
      energyLevel: 3,
      outdoorMinutes: 20,
      regularMeals: true,
    },
    mental: {
      quadrant: 'green',
      emotions: [],
      intensity: 3,
      triggers: [],
      reflectionPrompt: 'What made you smile today?',
      journalEntry: '',
    },
    lifestyle: {
      totalScreenHours: 4.5,
      workScreenHours: 2.5,
      personalScreenHours: 2.0,
      socialMediaHours: 1.0,
      entertainmentHours: 1.0,
      studyHours: 2.0,
      workingHours: 4.0,
      breakMinutes: 45,
      hobbyHours: 1.5,
      socialInteraction: 'Light',
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export const soulSyncApi = {
  async registerOrLogin(params: {
    mode: 'register' | 'login';
    fullName?: string;
    email: string;
  }): Promise<SoulSyncState> {
    const state = loadSoulSyncState();
    const cleanEmail = params.email.trim() || state.user.email;
    const derivedName =
      params.fullName?.trim() ||
      (cleanEmail === state.user.email
        ? state.user.fullName
        : cleanEmail.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()));

    const next: SoulSyncState = {
      ...state,
      isAuthenticated: true,
      hasCompletedOnboarding: params.mode === 'login' ? true : false,
      user: {
        ...state.user,
        fullName: derivedName || 'Maya Lin',
        email: cleanEmail,
      },
    };
    saveSoulSyncState(next);
    return next;
  },

  async loginDemoAccount(): Promise<SoulSyncState> {
    const initial = createInitialSoulSyncState();
    const next: SoulSyncState = {
      ...initial,
      isAuthenticated: true,
      hasCompletedOnboarding: true,
    };
    saveSoulSyncState(next);
    return next;
  },

  async logout(): Promise<SoulSyncState> {
    const state = loadSoulSyncState();
    const next: SoulSyncState = {
      ...state,
      isAuthenticated: false,
    };
    saveSoulSyncState(next);
    return next;
  },

  async updateProfile(updates: Partial<UserProfile>, completeOnboarding = true): Promise<SoulSyncState> {
    const state = loadSoulSyncState();
    const next: SoulSyncState = {
      ...state,
      hasCompletedOnboarding: completeOnboarding ? true : state.hasCompletedOnboarding,
      user: {
        ...state.user,
        ...updates,
      },
    };
    saveSoulSyncState(next);
    return next;
  },

  async savePhysicalCheckin(physical: PhysicalMetrics, date?: string): Promise<SoulSyncState> {
    const state = loadSoulSyncState();
    const targetDate = date ?? getTodayIsoDate();
    const existing = state.checkins.find((c) => c.date === targetDate) ?? getOrCreateTodayCheckin(state);
    const updated: DailyCheckin = {
      ...existing,
      date: targetDate,
      physicalCompleted: true,
      physical,
      updatedAt: new Date().toISOString(),
    };
    updated.goodnightMessage = generateGoodnightMessage(updated, state.user);

    const checkins = upsertCheckin(state.checkins, updated);
    const nudges = mergeDynamicNudges(state.nudges, checkins, state.user);
    const next: SoulSyncState = { ...state, checkins, nudges };
    saveSoulSyncState(next);
    return next;
  },

  async saveMentalCheckin(mental: Partial<MentalCheckin>, markComplete = true, date?: string): Promise<SoulSyncState> {
    const state = loadSoulSyncState();
    const targetDate = date ?? getTodayIsoDate();
    const existing = state.checkins.find((c) => c.date === targetDate) ?? getOrCreateTodayCheckin(state);
    const updated: DailyCheckin = {
      ...existing,
      date: targetDate,
      mentalCompleted: markComplete ? true : existing.mentalCompleted,
      mental: {
        ...existing.mental,
        ...mental,
      },
      updatedAt: new Date().toISOString(),
    };
    if (markComplete) {
      updated.goodnightMessage = generateGoodnightMessage(updated, state.user);
    }

    const checkins = upsertCheckin(state.checkins, updated);
    const next: SoulSyncState = { ...state, checkins };
    saveSoulSyncState(next);
    return next;
  },

  async saveLifestyleCheckin(lifestyle: LifestyleMetrics, date?: string): Promise<SoulSyncState> {
    const state = loadSoulSyncState();
    const targetDate = date ?? getTodayIsoDate();
    const existing = state.checkins.find((c) => c.date === targetDate) ?? getOrCreateTodayCheckin(state);
    const updated: DailyCheckin = {
      ...existing,
      date: targetDate,
      lifestyleCompleted: true,
      lifestyle,
      updatedAt: new Date().toISOString(),
    };
    updated.goodnightMessage = generateGoodnightMessage(updated, state.user);

    const checkins = upsertCheckin(state.checkins, updated);
    const nudges = mergeDynamicNudges(state.nudges, checkins, state.user);
    const next: SoulSyncState = { ...state, checkins, nudges };
    saveSoulSyncState(next);
    return next;
  },

  async updateJournalEntry(checkinId: string, journalEntry: string, specialEvent?: string): Promise<SoulSyncState> {
    const state = loadSoulSyncState();
    const checkins = state.checkins.map((c) =>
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
    );
    const next = { ...state, checkins };
    saveSoulSyncState(next);
    return next;
  },

  async deleteCheckin(checkinId: string): Promise<SoulSyncState> {
    const state = loadSoulSyncState();
    const checkins = state.checkins.filter((c) => c.id !== checkinId);
    const next = { ...state, checkins };
    saveSoulSyncState(next);
    return next;
  },

  async dismissNudge(nudgeId: string, celebrated = false): Promise<SoulSyncState> {
    const state = loadSoulSyncState();
    const nudges = state.nudges.map((n) =>
      n.id === nudgeId ? { ...n, dismissed: true, celebrated } : n
    );
    const next = { ...state, nudges };
    saveSoulSyncState(next);
    return next;
  },

  async resetNudges(): Promise<SoulSyncState> {
    const state = loadSoulSyncState();
    const dynamic = generatePatternNudges(state.checkins, state.user);
    const merged = [...INITIAL_NUDGES.map((n) => ({ ...n, dismissed: false }))];
    dynamic.forEach((d) => {
      if (!merged.some((m) => m.category === d.category)) {
        merged.unshift(d);
      }
    });
    const next = { ...state, nudges: merged };
    saveSoulSyncState(next);
    return next;
  },

  async togglePinnedSuggestion(suggestion: string): Promise<SoulSyncState> {
    const state = loadSoulSyncState();
    const exists = state.pinnedSuggestions.includes(suggestion);
    const pinnedSuggestions = exists
      ? state.pinnedSuggestions.filter((s) => s !== suggestion)
      : [...state.pinnedSuggestions, suggestion];
    const next = { ...state, pinnedSuggestions };
    saveSoulSyncState(next);
    return next;
  },

  async updatePrivacy(updates: Partial<PrivacySettings>): Promise<SoulSyncState> {
    const state = loadSoulSyncState();
    const next: SoulSyncState = {
      ...state,
      privacy: {
        ...DEFAULT_PRIVACY_SETTINGS,
        ...state.privacy,
        ...updates,
      },
    };
    saveSoulSyncState(next);
    return next;
  },

  async applyRetentionPolicy(): Promise<{ state: SoulSyncState; prunedCount: number }> {
    const state = loadSoulSyncState();
    const days = state.privacy.dailyRetentionDays;
    if (!days || days <= 0) {
      return { state, prunedCount: 0 };
    }
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const cutoffIso = cutoff.toISOString().slice(0, 10);
    const retained = state.checkins.filter((c) => c.date >= cutoffIso);
    const prunedCount = state.checkins.length - retained.length;
    const next = { ...state, checkins: retained };
    saveSoulSyncState(next);
    return { state: next, prunedCount };
  },

  async deleteAccountAndReset(): Promise<SoulSyncState> {
    localStorage.removeItem(STORAGE_KEY);
    const fresh = createInitialSoulSyncState();
    return fresh;
  },

  async restoreDemoData(): Promise<SoulSyncState> {
    const fresh = {
      ...createInitialSoulSyncState(),
      isAuthenticated: true,
      hasCompletedOnboarding: true,
    };
    saveSoulSyncState(fresh);
    return fresh;
  },
};

function upsertCheckin(list: DailyCheckin[], entry: DailyCheckin): DailyCheckin[] {
  const exists = list.some((c) => c.date === entry.date);
  const next = exists
    ? list.map((c) => (c.date === entry.date ? entry : c))
    : [entry, ...list];
  return next.sort((a, b) => b.date.localeCompare(a.date));
}

function mergeDynamicNudges(
  existing: SoulSyncState['nudges'],
  checkins: DailyCheckin[],
  user: UserProfile
): SoulSyncState['nudges'] {
  const generated = generatePatternNudges(checkins, user);
  const result = [...existing];
  generated.forEach((g) => {
    const idx = result.findIndex((item) => item.id === g.id);
    if (idx === -1) {
      result.unshift(g);
    }
  });
  return result;
}
