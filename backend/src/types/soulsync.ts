export type MoodQuadrant = 'yellow' | 'green' | 'red' | 'blue';

export type OccupationType = 'Student' | 'Working Pro' | 'Other';

export type SleepQuality = 'Restless' | 'Fair' | 'Good' | 'Deep';

export type ExerciseDuration = 'None' | '15m' | '30m' | '60m+';

export type ActivityLevel = 'Seated' | 'Moderate' | 'Very Active';

export type SocialInteractionLevel = 'Quiet / Solo' | 'Light' | 'Meaningful';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  age?: number;
  gender?: string;
  heightCm?: number;
  weightKg?: number;
  healthConditions?: string;
  occupation: OccupationType;
  dietaryPreference: string;
  typicalBedtime: string;
  typicalWakeTime: string;
  wellnessGoals: string[];
  sleepGoalHours: number;
  waterGoalLiters: number;
  consentAccepted: boolean;
  createdAt: string;
}

export interface PhysicalMetrics {
  waterLiters: number;
  sleepHours: number;
  sleepQuality: SleepQuality;
  exerciseDuration: ExerciseDuration;
  activityLevel: ActivityLevel;
  energyLevel: number;
  outdoorMinutes: number;
  regularMeals: boolean;
}

export interface MentalCheckin {
  quadrant?: MoodQuadrant;
  emotions: string[];
  intensity: number;
  triggers: string[];
  customTrigger?: string;
  reflectionPrompt?: string;
  journalEntry?: string;
  specialEvent?: string;
}

export interface LifestyleMetrics {
  totalScreenHours: number;
  workScreenHours: number;
  personalScreenHours: number;
  socialMediaHours: number;
  entertainmentHours: number;
  studyHours: number;
  workingHours: number;
  breakMinutes: number;
  hobbyHours: number;
  socialInteraction: SocialInteractionLevel;
  enjoyableActivity?: string;
}

export interface DailyCheckin {
  id: string;
  date: string; // YYYY-MM-DD
  physicalCompleted: boolean;
  mentalCompleted: boolean;
  lifestyleCompleted: boolean;
  physical: PhysicalMetrics;
  mental: MentalCheckin;
  lifestyle: LifestyleMetrics;
  goodnightMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface HabitNudge {
  id: string;
  category: 'hydration' | 'sleep' | 'movement' | 'screen' | 'breaks' | 'evening';
  title: string;
  timeLabel: string;
  message: string;
  tone: 'mint' | 'sky' | 'golden' | 'coral' | 'lavender';
  actionLabel?: string;
  actionRoute?: string;
  dismissed: boolean;
  celebrated?: boolean;
}

export interface MonthlySummary {
  id: string;
  monthLabel: string;
  avgSleepHours: number;
  avgWaterLiters: number;
  avgScreenHours: number;
  checkinCount: number;
  topEmotions: string[];
  highlight: string;
}

export interface PrivacySettings {
  gentleNudgesEnabled: boolean;
  weeklySummaryEnabled: boolean;
  journalEncryptionEnabled: boolean;
  dailyRetentionDays: 30 | 90 | 365 | 0;
  keepMonthlySummariesIndefinitely: boolean;
}

export interface SoulSyncState {
  isAuthenticated: boolean;
  hasCompletedOnboarding: boolean;
  user: UserProfile;
  checkins: DailyCheckin[];
  nudges: HabitNudge[];
  pinnedSuggestions: string[];
  privacy: PrivacySettings;
  monthlySummaries: MonthlySummary[];
}
