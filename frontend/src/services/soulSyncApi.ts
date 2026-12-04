import { DEFAULT_PRIVACY_SETTINGS } from '../data/mockData';
import {
  DailyCheckin,
  LifestyleMetrics,
  MentalCheckin,
  PhysicalMetrics,
  PrivacySettings,
  SoulSyncState,
  UserProfile,
} from '../types/soulsync';

const API_BASE = (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_API_BASE_URL ?? '';

export function createEmptySoulSyncState(): SoulSyncState {
  return {
    isAuthenticated: false,
    hasCompletedOnboarding: false,
    user: {
      id: '',
      fullName: 'Guest',
      email: '',
      occupation: 'Student',
      dietaryPreference: 'Balanced / No restrictions',
      typicalBedtime: '23:00',
      typicalWakeTime: '07:00',
      wellnessGoals: [],
      sleepGoalHours: 8,
      waterGoalLiters: 2.0,
      consentAccepted: false,
      createdAt: new Date().toISOString(),
    },
    checkins: [],
    nudges: [],
    pinnedSuggestions: [],
    privacy: { ...DEFAULT_PRIVACY_SETTINGS },
    monthlySummaries: [],
  };
}

async function requestJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  });

  const text = await response.text();
  const data = text ? (JSON.parse(text) as Record<string, unknown>) : {};

  if (!response.ok) {
    const message =
      typeof data.error === 'string'
        ? data.error
        : `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data as T;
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
  async fetchSession(): Promise<SoulSyncState | null> {
    const result = await requestJson<SoulSyncState | { isAuthenticated: false }>(
      '/api/auth/session'
    );
    if (!result.isAuthenticated) {
      return null;
    }
    return result as SoulSyncState;
  },

  async registerOrLogin(params: {
    mode: 'register' | 'login';
    fullName?: string;
    email: string;
    password: string;
  }): Promise<SoulSyncState> {
    if (params.mode === 'register') {
      return requestJson<SoulSyncState>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName: params.fullName,
          email: params.email,
          password: params.password,
        }),
      });
    }

    return requestJson<SoulSyncState>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: params.email,
        password: params.password,
      }),
    });
  },

  async requestPasswordReset(
    email: string
  ): Promise<{ message: string; devResetToken?: string }> {
    return requestJson<{ message: string; devResetToken?: string }>(
      '/api/auth/forgot-password',
      {
        method: 'POST',
        body: JSON.stringify({ email }),
      }
    );
  },

  async resetPassword(params: {
    email: string;
    token: string;
    newPassword: string;
  }): Promise<{ message: string }> {
    return requestJson<{ message: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  async loginDemoAccount(): Promise<SoulSyncState> {
    return requestJson<SoulSyncState>('/api/auth/demo', {
      method: 'POST',
    });
  },

  async logout(): Promise<SoulSyncState> {
    await requestJson<{ isAuthenticated: false }>('/api/auth/logout', {
      method: 'POST',
    });
    return createEmptySoulSyncState();
  },

  async updateProfile(
    updates: Partial<UserProfile>,
    completeOnboarding = true
  ): Promise<SoulSyncState> {
    return requestJson<SoulSyncState>('/api/profile', {
      method: 'PUT',
      body: JSON.stringify({ updates, completeOnboarding }),
    });
  },

  async savePhysicalCheckin(
    physical: PhysicalMetrics,
    date?: string
  ): Promise<SoulSyncState> {
    const targetDate = date ?? getTodayIsoDate();
    return requestJson<SoulSyncState>(`/api/checkins/${targetDate}/physical`, {
      method: 'PUT',
      body: JSON.stringify(physical),
    });
  },

  async saveMentalCheckin(
    mental: Partial<MentalCheckin>,
    markComplete = true,
    date?: string
  ): Promise<SoulSyncState> {
    const targetDate = date ?? getTodayIsoDate();
    return requestJson<SoulSyncState>(`/api/checkins/${targetDate}/mental`, {
      method: 'PUT',
      body: JSON.stringify({ mental, markComplete }),
    });
  },

  async saveLifestyleCheckin(
    lifestyle: LifestyleMetrics,
    date?: string
  ): Promise<SoulSyncState> {
    const targetDate = date ?? getTodayIsoDate();
    return requestJson<SoulSyncState>(`/api/checkins/${targetDate}/lifestyle`, {
      method: 'PUT',
      body: JSON.stringify(lifestyle),
    });
  },

  async updateJournalEntry(
    checkinId: string,
    journalEntry: string,
    specialEvent?: string
  ): Promise<SoulSyncState> {
    return requestJson<SoulSyncState>(
      `/api/checkins/${encodeURIComponent(checkinId)}/journal`,
      {
        method: 'PATCH',
        body: JSON.stringify({ journalEntry, specialEvent }),
      }
    );
  },

  async deleteCheckin(checkinId: string): Promise<SoulSyncState> {
    return requestJson<SoulSyncState>(
      `/api/checkins/${encodeURIComponent(checkinId)}`,
      {
        method: 'DELETE',
      }
    );
  },

  async dismissNudge(nudgeId: string, celebrated = false): Promise<SoulSyncState> {
    return requestJson<SoulSyncState>(
      `/api/nudges/${encodeURIComponent(nudgeId)}/dismiss`,
      {
        method: 'POST',
        body: JSON.stringify({ celebrated }),
      }
    );
  },

  async resetNudges(): Promise<SoulSyncState> {
    return requestJson<SoulSyncState>('/api/nudges/reset', {
      method: 'POST',
    });
  },

  async togglePinnedSuggestion(suggestion: string): Promise<SoulSyncState> {
    return requestJson<SoulSyncState>('/api/suggestions/toggle', {
      method: 'POST',
      body: JSON.stringify({ suggestion }),
    });
  },

  async updatePrivacy(updates: Partial<PrivacySettings>): Promise<SoulSyncState> {
    return requestJson<SoulSyncState>('/api/privacy', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  async applyRetentionPolicy(): Promise<{ state: SoulSyncState; prunedCount: number }> {
    return requestJson<{ state: SoulSyncState; prunedCount: number }>(
      '/api/privacy/retention',
      {
        method: 'POST',
      }
    );
  },

  async deleteAccountAndReset(): Promise<SoulSyncState> {
    await requestJson<{ isAuthenticated: false }>('/api/account', {
      method: 'DELETE',
    });
    return createEmptySoulSyncState();
  },

  async restoreDemoData(): Promise<SoulSyncState> {
    return requestJson<SoulSyncState>('/api/account/restore-demo', {
      method: 'POST',
    });
  },
};
