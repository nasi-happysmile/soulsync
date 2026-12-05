import crypto from 'node:crypto';
import { PoolClient } from 'pg';
import {
  DEFAULT_PRIVACY_SETTINGS,
  INITIAL_MONTHLY_SUMMARIES,
  INITIAL_NUDGES,
  INITIAL_PINNED_SUGGESTIONS,
  buildDemoCheckins,
} from '../db/demoData.js';
import { pool, query, withTransaction } from '../db/pool.js';
import {
  generateGoodnightMessage,
  generatePatternNudges,
  summarizeCheckinsByMonth,
} from '../services/analysisService.js';
import {
  ActivityLevel,
  DailyCheckin,
  ExerciseDuration,
  HabitNudge,
  LifestyleMetrics,
  MentalCheckin,
  MonthlySummary,
  MoodQuadrant,
  OccupationType,
  PhysicalMetrics,
  PrivacySettings,
  SleepQuality,
  SocialInteractionLevel,
  SoulSyncState,
  UserProfile,
} from '../types/soulsync.js';

export interface UserAuthRow {
  id: string;
  full_name: string;
  email: string;
  password_hash: string;
  has_completed_onboarding: boolean;
  is_demo: boolean;
  reset_token_hash: string | null;
  reset_token_expires_at: string | null;
}

interface UserRow {
  id: string;
  full_name: string;
  email: string;
  age: number | null;
  gender: string | null;
  height_cm: string | number | null;
  weight_kg: string | number | null;
  health_conditions: string | null;
  occupation: OccupationType;
  dietary_preference: string;
  typical_bedtime: string;
  typical_wake_time: string;
  wellness_goals: string[];
  sleep_goal_hours: string | number;
  water_goal_liters: string | number;
  consent_accepted: boolean;
  has_completed_onboarding: boolean;
  created_at: Date | string;
}

interface CheckinRow {
  id: string;
  checkin_date: string;
  physical_completed: boolean;
  mental_completed: boolean;
  lifestyle_completed: boolean;
  water_liters: string | number;
  sleep_hours: string | number;
  sleep_quality: SleepQuality;
  exercise_duration: ExerciseDuration;
  activity_level: ActivityLevel;
  energy_level: number;
  outdoor_minutes: number;
  regular_meals: boolean;
  mental_quadrant: MoodQuadrant | null;
  emotions: string[];
  intensity: number;
  triggers: string[];
  custom_trigger: string | null;
  reflection_prompt: string | null;
  journal_entry: string | null;
  special_event: string | null;
  total_screen_hours: string | number;
  work_screen_hours: string | number;
  personal_screen_hours: string | number;
  social_media_hours: string | number;
  entertainment_hours: string | number;
  study_hours: string | number;
  working_hours: string | number;
  break_minutes: number;
  hobby_hours: string | number;
  social_interaction: SocialInteractionLevel;
  enjoyable_activity: string | null;
  goodnight_message: string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

interface PrivacyRow {
  gentle_nudges_enabled: boolean;
  weekly_summary_enabled: boolean;
  journal_encryption_enabled: boolean;
  daily_retention_days: 0 | 30 | 90 | 365;
  keep_monthly_summaries_indefinitely: boolean;
}

interface NudgeRow {
  id: string;
  category: HabitNudge['category'];
  title: string;
  time_label: string;
  message: string;
  tone: HabitNudge['tone'];
  action_label: string | null;
  action_route: string | null;
  dismissed: boolean;
  celebrated: boolean;
}

interface MonthlySummaryRow {
  id: string;
  month_label: string;
  avg_sleep_hours: string | number;
  avg_water_liters: string | number;
  avg_screen_hours: string | number;
  checkin_count: number;
  top_emotions: string[];
  highlight: string;
}

function toIsoString(val: Date | string): string {
  return val instanceof Date ? val.toISOString() : new Date(val).toISOString();
}

function mapUserRow(row: UserRow): UserProfile {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    age: row.age ?? undefined,
    gender: row.gender ?? undefined,
    heightCm: row.height_cm != null ? Number(row.height_cm) : undefined,
    weightKg: row.weight_kg != null ? Number(row.weight_kg) : undefined,
    healthConditions: row.health_conditions ?? undefined,
    occupation: row.occupation,
    dietaryPreference: row.dietary_preference,
    typicalBedtime: row.typical_bedtime,
    typicalWakeTime: row.typical_wake_time,
    wellnessGoals: Array.isArray(row.wellness_goals) ? row.wellness_goals : [],
    sleepGoalHours: Number(row.sleep_goal_hours),
    waterGoalLiters: Number(row.water_goal_liters),
    consentAccepted: row.consent_accepted,
    createdAt: toIsoString(row.created_at),
  };
}

function mapCheckinRow(row: CheckinRow): DailyCheckin {
  return {
    id: row.id,
    date: row.checkin_date,
    physicalCompleted: row.physical_completed,
    mentalCompleted: row.mental_completed,
    lifestyleCompleted: row.lifestyle_completed,
    physical: {
      waterLiters: Number(row.water_liters),
      sleepHours: Number(row.sleep_hours),
      sleepQuality: row.sleep_quality,
      exerciseDuration: row.exercise_duration,
      activityLevel: row.activity_level,
      energyLevel: Number(row.energy_level),
      outdoorMinutes: Number(row.outdoor_minutes),
      regularMeals: Boolean(row.regular_meals),
    },
    mental: {
      quadrant: row.mental_quadrant ?? undefined,
      emotions: Array.isArray(row.emotions) ? row.emotions : [],
      intensity: Number(row.intensity),
      triggers: Array.isArray(row.triggers) ? row.triggers : [],
      customTrigger: row.custom_trigger ?? undefined,
      reflectionPrompt: row.reflection_prompt ?? undefined,
      journalEntry: row.journal_entry ?? undefined,
      specialEvent: row.special_event ?? undefined,
    },
    lifestyle: {
      totalScreenHours: Number(row.total_screen_hours),
      workScreenHours: Number(row.work_screen_hours),
      personalScreenHours: Number(row.personal_screen_hours),
      socialMediaHours: Number(row.social_media_hours),
      entertainmentHours: Number(row.entertainment_hours),
      studyHours: Number(row.study_hours),
      workingHours: Number(row.working_hours),
      breakMinutes: Number(row.break_minutes),
      hobbyHours: Number(row.hobby_hours),
      socialInteraction: row.social_interaction,
      enjoyableActivity: row.enjoyable_activity ?? undefined,
    },
    goodnightMessage: row.goodnight_message ?? undefined,
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  };
}

function mapPrivacyRow(row?: PrivacyRow): PrivacySettings {
  if (!row) return { ...DEFAULT_PRIVACY_SETTINGS };
  return {
    gentleNudgesEnabled: row.gentle_nudges_enabled,
    weeklySummaryEnabled: row.weekly_summary_enabled,
    journalEncryptionEnabled: row.journal_encryption_enabled,
    dailyRetentionDays: row.daily_retention_days,
    keepMonthlySummariesIndefinitely: row.keep_monthly_summaries_indefinitely,
  };
}

function mapNudgeRow(row: NudgeRow): HabitNudge {
  return {
    id: row.id,
    category: row.category,
    title: row.title,
    timeLabel: row.time_label,
    message: row.message,
    tone: row.tone,
    actionLabel: row.action_label ?? undefined,
    actionRoute: row.action_route ?? undefined,
    dismissed: row.dismissed,
    celebrated: row.celebrated,
  };
}

function mapMonthlySummaryRow(row: MonthlySummaryRow): MonthlySummary {
  return {
    id: row.id,
    monthLabel: row.month_label,
    avgSleepHours: Number(row.avg_sleep_hours),
    avgWaterLiters: Number(row.avg_water_liters),
    avgScreenHours: Number(row.avg_screen_hours),
    checkinCount: Number(row.checkin_count),
    topEmotions: Array.isArray(row.top_emotions) ? row.top_emotions : [],
    highlight: row.highlight,
  };
}

export async function findUserAuthByEmail(email: string): Promise<UserAuthRow | null> {
  const res = await query<UserAuthRow>(
    `SELECT id, full_name, email, password_hash, has_completed_onboarding, is_demo,
            reset_token_hash, reset_token_expires_at
     FROM users
     WHERE LOWER(email) = LOWER($1)
     LIMIT 1`,
    [email]
  );
  return res.rows[0] ?? null;
}

interface Queryable {
  query: (text: string, params?: unknown[]) => Promise<unknown>;
}

interface AggregatedStateRow {
  user_row: UserRow;
  privacy_row: PrivacyRow | null;
  checkin_rows: CheckinRow[];
  nudge_rows: NudgeRow[];
  suggestion_texts: string[];
  summary_rows: MonthlySummaryRow[];
}

export async function getSoulSyncStateForUser(
  userId: string,
  client?: PoolClient
): Promise<SoulSyncState | null> {
  const sql = `
    SELECT
      row_to_json(u_row.*) AS user_row,
      (
        SELECT row_to_json(p_row.*)
        FROM (
          SELECT gentle_nudges_enabled, weekly_summary_enabled, journal_encryption_enabled,
                 daily_retention_days, keep_monthly_summaries_indefinitely
          FROM user_privacy_settings
          WHERE user_id = u_row.id
        ) p_row
      ) AS privacy_row,
      COALESCE((
        SELECT json_agg(c_row ORDER BY c_row.checkin_date DESC)
        FROM (
          SELECT id, TO_CHAR(checkin_date, 'YYYY-MM-DD') AS checkin_date,
                 physical_completed, mental_completed, lifestyle_completed,
                 water_liters, sleep_hours, sleep_quality, exercise_duration,
                 activity_level, energy_level, outdoor_minutes, regular_meals,
                 mental_quadrant, emotions, intensity, triggers, custom_trigger,
                 reflection_prompt, journal_entry, special_event,
                 total_screen_hours, work_screen_hours, personal_screen_hours,
                 social_media_hours, entertainment_hours, study_hours, working_hours,
                 break_minutes, hobby_hours, social_interaction, enjoyable_activity,
                 goodnight_message, created_at, updated_at
          FROM daily_checkins
          WHERE user_id = u_row.id
        ) c_row
      ), '[]'::json) AS checkin_rows,
      COALESCE((
        SELECT json_agg(n_row ORDER BY n_row.created_at ASC)
        FROM (
          SELECT id, category, title, time_label, message, tone, action_label, action_route,
                 dismissed, celebrated, created_at
          FROM habit_nudges
          WHERE user_id = u_row.id
        ) n_row
      ), '[]'::json) AS nudge_rows,
      COALESCE((
        SELECT json_agg(s.suggestion_text ORDER BY s.created_at ASC)
        FROM pinned_suggestions s
        WHERE s.user_id = u_row.id
      ), '[]'::json) AS suggestion_texts,
      COALESCE((
        SELECT json_agg(m_row ORDER BY m_row.created_at DESC)
        FROM (
          SELECT id, month_label, avg_sleep_hours, avg_water_liters, avg_screen_hours,
                 checkin_count, top_emotions, highlight, created_at
          FROM monthly_summaries
          WHERE user_id = u_row.id
        ) m_row
      ), '[]'::json) AS summary_rows
    FROM (
      SELECT id, full_name, email, age, gender, height_cm, weight_kg, health_conditions,
             occupation, dietary_preference, typical_bedtime, typical_wake_time,
             wellness_goals, sleep_goal_hours, water_goal_liters, consent_accepted,
             has_completed_onboarding, created_at
      FROM users
      WHERE id = $1
    ) u_row`;

  const res = client
    ? await client.query<AggregatedStateRow>(sql, [userId])
    : await query<AggregatedStateRow>(sql, [userId]);

  const row = res.rows[0];
  if (!row || !row.user_row) return null;

  return {
    isAuthenticated: true,
    hasCompletedOnboarding: row.user_row.has_completed_onboarding,
    user: mapUserRow(row.user_row),
    checkins: (row.checkin_rows ?? []).map(mapCheckinRow),
    nudges: (row.nudge_rows ?? []).map(mapNudgeRow),
    pinnedSuggestions: row.suggestion_texts ?? [],
    privacy: mapPrivacyRow(row.privacy_row ?? undefined),
    monthlySummaries: (row.summary_rows ?? []).map(mapMonthlySummaryRow),
  };
}

export async function createUserAccount(params: {
  id?: string;
  fullName: string;
  email: string;
  passwordHash: string;
  hasCompletedOnboarding?: boolean;
  isDemo?: boolean;
}): Promise<SoulSyncState> {
  const userId = params.id ?? `usr_${crypto.randomUUID()}`;

  return withTransaction(async (client) => {
    await client.query(
      `INSERT INTO users (
         id, full_name, email, password_hash, has_completed_onboarding, is_demo
       ) VALUES ($1, $2, LOWER($3), $4, $5, $6)`,
      [
        userId,
        params.fullName.trim(),
        params.email.trim(),
        params.passwordHash,
        params.hasCompletedOnboarding ?? false,
        params.isDemo ?? false,
      ]
    );

    await client.query(
      `INSERT INTO user_privacy_settings (
         user_id, gentle_nudges_enabled, weekly_summary_enabled,
         journal_encryption_enabled, daily_retention_days, keep_monthly_summaries_indefinitely
       ) VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        userId,
        DEFAULT_PRIVACY_SETTINGS.gentleNudgesEnabled,
        DEFAULT_PRIVACY_SETTINGS.weeklySummaryEnabled,
        DEFAULT_PRIVACY_SETTINGS.journalEncryptionEnabled,
        DEFAULT_PRIVACY_SETTINGS.dailyRetentionDays,
        DEFAULT_PRIVACY_SETTINGS.keepMonthlySummariesIndefinitely,
      ]
    );

    await insertNudges(client, userId, INITIAL_NUDGES);

    const state = await getSoulSyncStateForUser(userId, client);
    if (!state) throw new Error('Failed to load newly created user state');
    return state;
  });
}

async function insertNudges(
  db: Queryable,
  userId: string,
  nudges: HabitNudge[]
): Promise<void> {
  if (nudges.length === 0) return;

  const payload = nudges.map((n) => ({
    id: n.id,
    user_id: userId,
    category: n.category,
    title: n.title,
    time_label: n.timeLabel,
    message: n.message,
    tone: n.tone,
    action_label: n.actionLabel ?? null,
    action_route: n.actionRoute ?? null,
    dismissed: n.dismissed,
    celebrated: Boolean(n.celebrated),
  }));

  await db.query(
    `INSERT INTO habit_nudges (
       id, user_id, category, title, time_label, message, tone,
       action_label, action_route, dismissed, celebrated
     )
     SELECT id, user_id, category, title, time_label, message, tone,
            action_label, action_route, dismissed, celebrated
     FROM jsonb_to_recordset($1::jsonb) AS x(
       id TEXT,
       user_id TEXT,
       category TEXT,
       title TEXT,
       time_label TEXT,
       message TEXT,
       tone TEXT,
       action_label TEXT,
       action_route TEXT,
       dismissed BOOLEAN,
       celebrated BOOLEAN
     )
     ON CONFLICT (user_id, id) DO NOTHING`,
    [JSON.stringify(payload)]
  );
}

export async function insertCheckinRow(
  db: Queryable,
  userId: string,
  checkin: DailyCheckin
): Promise<void> {
  await db.query(
    `INSERT INTO daily_checkins (
       id, user_id, checkin_date, physical_completed, mental_completed, lifestyle_completed,
       water_liters, sleep_hours, sleep_quality, exercise_duration, activity_level,
       energy_level, outdoor_minutes, regular_meals,
       mental_quadrant, emotions, intensity, triggers, custom_trigger,
       reflection_prompt, journal_entry, special_event,
       total_screen_hours, work_screen_hours, personal_screen_hours,
       social_media_hours, entertainment_hours, study_hours, working_hours,
       break_minutes, hobby_hours, social_interaction, enjoyable_activity,
       goodnight_message, created_at, updated_at
     ) VALUES (
       $1, $2, $3::date, $4, $5, $6,
       $7, $8, $9, $10, $11,
       $12, $13, $14,
       $15, $16::jsonb, $17, $18::jsonb, $19,
       $20, $21, $22,
       $23, $24, $25,
       $26, $27, $28, $29,
       $30, $31, $32, $33,
       $34, $35::timestamptz, $36::timestamptz
     )
     ON CONFLICT (user_id, checkin_date) DO UPDATE SET
       physical_completed = EXCLUDED.physical_completed,
       mental_completed = EXCLUDED.mental_completed,
       lifestyle_completed = EXCLUDED.lifestyle_completed,
       water_liters = EXCLUDED.water_liters,
       sleep_hours = EXCLUDED.sleep_hours,
       sleep_quality = EXCLUDED.sleep_quality,
       exercise_duration = EXCLUDED.exercise_duration,
       activity_level = EXCLUDED.activity_level,
       energy_level = EXCLUDED.energy_level,
       outdoor_minutes = EXCLUDED.outdoor_minutes,
       regular_meals = EXCLUDED.regular_meals,
       mental_quadrant = EXCLUDED.mental_quadrant,
       emotions = EXCLUDED.emotions,
       intensity = EXCLUDED.intensity,
       triggers = EXCLUDED.triggers,
       custom_trigger = EXCLUDED.custom_trigger,
       reflection_prompt = EXCLUDED.reflection_prompt,
       journal_entry = EXCLUDED.journal_entry,
       special_event = EXCLUDED.special_event,
       total_screen_hours = EXCLUDED.total_screen_hours,
       work_screen_hours = EXCLUDED.work_screen_hours,
       personal_screen_hours = EXCLUDED.personal_screen_hours,
       social_media_hours = EXCLUDED.social_media_hours,
       entertainment_hours = EXCLUDED.entertainment_hours,
       study_hours = EXCLUDED.study_hours,
       working_hours = EXCLUDED.working_hours,
       break_minutes = EXCLUDED.break_minutes,
       hobby_hours = EXCLUDED.hobby_hours,
       social_interaction = EXCLUDED.social_interaction,
       enjoyable_activity = EXCLUDED.enjoyable_activity,
       goodnight_message = EXCLUDED.goodnight_message,
       updated_at = NOW()`,
    [
      checkin.id,
      userId,
      checkin.date,
      checkin.physicalCompleted,
      checkin.mentalCompleted,
      checkin.lifestyleCompleted,
      checkin.physical.waterLiters,
      checkin.physical.sleepHours,
      checkin.physical.sleepQuality,
      checkin.physical.exerciseDuration,
      checkin.physical.activityLevel,
      checkin.physical.energyLevel,
      checkin.physical.outdoorMinutes,
      checkin.physical.regularMeals,
      checkin.mental.quadrant ?? 'green',
      JSON.stringify(checkin.mental.emotions ?? []),
      checkin.mental.intensity ?? 3,
      JSON.stringify(checkin.mental.triggers ?? []),
      checkin.mental.customTrigger ?? null,
      checkin.mental.reflectionPrompt ?? null,
      checkin.mental.journalEntry ?? null,
      checkin.mental.specialEvent ?? null,
      checkin.lifestyle.totalScreenHours,
      checkin.lifestyle.workScreenHours,
      checkin.lifestyle.personalScreenHours,
      checkin.lifestyle.socialMediaHours,
      checkin.lifestyle.entertainmentHours,
      checkin.lifestyle.studyHours,
      checkin.lifestyle.workingHours,
      checkin.lifestyle.breakMinutes,
      checkin.lifestyle.hobbyHours,
      checkin.lifestyle.socialInteraction,
      checkin.lifestyle.enjoyableActivity ?? null,
      checkin.goodnightMessage ?? null,
      checkin.createdAt,
      checkin.updatedAt,
    ]
  );
}

export async function seedSampleDatasetForUser(userId: string): Promise<SoulSyncState> {
  return withTransaction(async (client) => {
    await client.query(`DELETE FROM daily_checkins WHERE user_id = $1`, [userId]);
    await client.query(`DELETE FROM habit_nudges WHERE user_id = $1`, [userId]);
    await client.query(`DELETE FROM pinned_suggestions WHERE user_id = $1`, [userId]);
    await client.query(`DELETE FROM monthly_summaries WHERE user_id = $1`, [userId]);

    const demoCheckins = buildDemoCheckins();
    for (const c of demoCheckins) {
      await insertCheckinRow(client, userId, {
        ...c,
        id: `${userId}_${c.id}`,
      });
    }

    await insertNudges(client, userId, INITIAL_NUDGES);

    for (const text of INITIAL_PINNED_SUGGESTIONS) {
      await client.query(
        `INSERT INTO pinned_suggestions (id, user_id, suggestion_text)
         VALUES ($1, $2, $3)
         ON CONFLICT (user_id, suggestion_text) DO NOTHING`,
        [`pin_${crypto.randomUUID()}`, userId, text]
      );
    }

    for (const summary of INITIAL_MONTHLY_SUMMARIES) {
      await client.query(
        `INSERT INTO monthly_summaries (
           id, user_id, month_label, avg_sleep_hours, avg_water_liters,
           avg_screen_hours, checkin_count, top_emotions, highlight
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)
         ON CONFLICT (user_id, id) DO NOTHING`,
        [
          summary.id,
          userId,
          summary.monthLabel,
          summary.avgSleepHours,
          summary.avgWaterLiters,
          summary.avgScreenHours,
          summary.checkinCount,
          JSON.stringify(summary.topEmotions),
          summary.highlight,
        ]
      );
    }

    const state = await getSoulSyncStateForUser(userId, client);
    if (!state) throw new Error('User not found after seeding');
    return state;
  });
}

export async function updateUserProfile(
  userId: string,
  updates: Partial<UserProfile>,
  completeOnboarding = true
): Promise<SoulSyncState> {
  const existing = await getSoulSyncStateForUser(userId);
  if (!existing) throw new Error('User not found');

  const merged: UserProfile = {
    ...existing.user,
    ...updates,
  };

  await query(
    `UPDATE users SET
       full_name = $2,
       age = $3,
       gender = $4,
       height_cm = $5,
       weight_kg = $6,
       health_conditions = $7,
       occupation = $8,
       dietary_preference = $9,
       typical_bedtime = $10,
       typical_wake_time = $11,
       wellness_goals = $12::jsonb,
       sleep_goal_hours = $13,
       water_goal_liters = $14,
       consent_accepted = $15,
       has_completed_onboarding = CASE WHEN $16 THEN TRUE ELSE has_completed_onboarding END,
       updated_at = NOW()
     WHERE id = $1`,
    [
      userId,
      merged.fullName,
      merged.age ?? null,
      merged.gender ?? null,
      merged.heightCm ?? null,
      merged.weightKg ?? null,
      merged.healthConditions ?? null,
      merged.occupation,
      merged.dietaryPreference,
      merged.typicalBedtime,
      merged.typicalWakeTime,
      JSON.stringify(merged.wellnessGoals ?? []),
      merged.sleepGoalHours,
      merged.waterGoalLiters,
      merged.consentAccepted,
      completeOnboarding,
    ]
  );

  const next = await getSoulSyncStateForUser(userId);
  if (!next) throw new Error('User not found');
  return next;
}

function buildDefaultCheckin(userId: string, date: string): DailyCheckin {
  const now = new Date().toISOString();
  return {
    id: `${userId}_chk_${date}`,
    date,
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
    createdAt: now,
    updatedAt: now,
  };
}

export async function savePhysicalCheckin(
  userId: string,
  date: string,
  physical: PhysicalMetrics
): Promise<SoulSyncState> {
  const state = await getSoulSyncStateForUser(userId);
  if (!state) throw new Error('User not found');

  const existing = state.checkins.find((c) => c.date === date) ?? buildDefaultCheckin(userId, date);
  const updated: DailyCheckin = {
    ...existing,
    date,
    physicalCompleted: true,
    physical,
    updatedAt: new Date().toISOString(),
  };
  updated.goodnightMessage = generateGoodnightMessage(updated, state.user);

  await insertCheckinRow(pool, userId, updated);

  const updatedCheckins = [updated, ...state.checkins.filter((c) => c.date !== date)].sort((a, b) =>
    b.date.localeCompare(a.date)
  );
  const dynamicNudges = generatePatternNudges(updatedCheckins, state.user);
  const newNudges = dynamicNudges.filter((d) => !state.nudges.some((n) => n.id === d.id));
  if (newNudges.length > 0) {
    await insertNudges(pool, userId, newNudges);
  }

  return {
    ...state,
    checkins: updatedCheckins,
    nudges: [...newNudges, ...state.nudges],
  };
}

export async function saveMentalCheckin(
  userId: string,
  date: string,
  mental: Partial<MentalCheckin>,
  markComplete = true
): Promise<SoulSyncState> {
  const state = await getSoulSyncStateForUser(userId);
  if (!state) throw new Error('User not found');

  const existing = state.checkins.find((c) => c.date === date) ?? buildDefaultCheckin(userId, date);
  const updated: DailyCheckin = {
    ...existing,
    date,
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

  await insertCheckinRow(pool, userId, updated);

  const updatedCheckins = [updated, ...state.checkins.filter((c) => c.date !== date)].sort((a, b) =>
    b.date.localeCompare(a.date)
  );
  return {
    ...state,
    checkins: updatedCheckins,
  };
}

export async function saveLifestyleCheckin(
  userId: string,
  date: string,
  lifestyle: LifestyleMetrics
): Promise<SoulSyncState> {
  const state = await getSoulSyncStateForUser(userId);
  if (!state) throw new Error('User not found');

  const existing = state.checkins.find((c) => c.date === date) ?? buildDefaultCheckin(userId, date);
  const updated: DailyCheckin = {
    ...existing,
    date,
    lifestyleCompleted: true,
    lifestyle,
    updatedAt: new Date().toISOString(),
  };
  updated.goodnightMessage = generateGoodnightMessage(updated, state.user);

  await insertCheckinRow(pool, userId, updated);

  const updatedCheckins = [updated, ...state.checkins.filter((c) => c.date !== date)].sort((a, b) =>
    b.date.localeCompare(a.date)
  );
  const dynamicNudges = generatePatternNudges(updatedCheckins, state.user);
  const newNudges = dynamicNudges.filter((d) => !state.nudges.some((n) => n.id === d.id));
  if (newNudges.length > 0) {
    await insertNudges(pool, userId, newNudges);
  }

  return {
    ...state,
    checkins: updatedCheckins,
    nudges: [...newNudges, ...state.nudges],
  };
}

export async function updateJournalEntry(
  userId: string,
  checkinId: string,
  journalEntry: string,
  specialEvent?: string
): Promise<SoulSyncState> {
  await query(
    `UPDATE daily_checkins SET
       journal_entry = $3,
       special_event = COALESCE($4, special_event),
       updated_at = NOW()
     WHERE user_id = $1 AND id = $2`,
    [userId, checkinId, journalEntry, specialEvent !== undefined ? specialEvent : null]
  );
  const next = await getSoulSyncStateForUser(userId);
  if (!next) throw new Error('User not found');
  return next;
}

export async function deleteCheckin(userId: string, checkinId: string): Promise<SoulSyncState> {
  await query(`DELETE FROM daily_checkins WHERE user_id = $1 AND id = $2`, [userId, checkinId]);
  const next = await getSoulSyncStateForUser(userId);
  if (!next) throw new Error('User not found');
  return next;
}

export async function dismissNudge(
  userId: string,
  nudgeId: string,
  celebrated = false
): Promise<SoulSyncState> {
  await query(
    `UPDATE habit_nudges
     SET dismissed = TRUE, celebrated = $3
     WHERE user_id = $1 AND id = $2`,
    [userId, nudgeId, celebrated]
  );
  const next = await getSoulSyncStateForUser(userId);
  if (!next) throw new Error('User not found');
  return next;
}

export async function resetNudges(userId: string): Promise<SoulSyncState> {
  return withTransaction(async (client) => {
    const state = await getSoulSyncStateForUser(userId, client);
    if (!state) throw new Error('User not found');

    await client.query(`DELETE FROM habit_nudges WHERE user_id = $1`, [userId]);

    const dynamic = generatePatternNudges(state.checkins, state.user);
    const merged: HabitNudge[] = [...INITIAL_NUDGES.map((n) => ({ ...n, dismissed: false }))];
    for (const d of dynamic) {
      if (!merged.some((m) => m.category === d.category)) {
        merged.unshift(d);
      }
    }
    await insertNudges(client, userId, merged);

    const next = await getSoulSyncStateForUser(userId, client);
    if (!next) throw new Error('User not found');
    return next;
  });
}

export async function togglePinnedSuggestion(
  userId: string,
  suggestion: string
): Promise<SoulSyncState> {
  await query(
    `WITH deleted AS (
       DELETE FROM pinned_suggestions
       WHERE user_id = $1 AND suggestion_text = $2
       RETURNING id
     )
     INSERT INTO pinned_suggestions (id, user_id, suggestion_text)
     SELECT $3, $1, $2
     WHERE NOT EXISTS (SELECT 1 FROM deleted)`,
    [userId, suggestion, `pin_${crypto.randomUUID()}`]
  );

  const next = await getSoulSyncStateForUser(userId);
  if (!next) throw new Error('User not found');
  return next;
}

export async function updatePrivacySettings(
  userId: string,
  updates: Partial<PrivacySettings>
): Promise<SoulSyncState> {
  const state = await getSoulSyncStateForUser(userId);
  if (!state) throw new Error('User not found');

  const merged: PrivacySettings = {
    ...DEFAULT_PRIVACY_SETTINGS,
    ...state.privacy,
    ...updates,
  };

  await query(
    `INSERT INTO user_privacy_settings (
       user_id, gentle_nudges_enabled, weekly_summary_enabled,
       journal_encryption_enabled, daily_retention_days, keep_monthly_summaries_indefinitely,
       updated_at
     ) VALUES ($1, $2, $3, $4, $5, $6, NOW())
     ON CONFLICT (user_id) DO UPDATE SET
       gentle_nudges_enabled = EXCLUDED.gentle_nudges_enabled,
       weekly_summary_enabled = EXCLUDED.weekly_summary_enabled,
       journal_encryption_enabled = EXCLUDED.journal_encryption_enabled,
       daily_retention_days = EXCLUDED.daily_retention_days,
       keep_monthly_summaries_indefinitely = EXCLUDED.keep_monthly_summaries_indefinitely,
       updated_at = NOW()`,
    [
      userId,
      merged.gentleNudgesEnabled,
      merged.weeklySummaryEnabled,
      merged.journalEncryptionEnabled,
      merged.dailyRetentionDays,
      merged.keepMonthlySummariesIndefinitely,
    ]
  );

  const next = await getSoulSyncStateForUser(userId);
  if (!next) throw new Error('User not found');
  return next;
}

export async function applyRetentionPolicy(
  userId: string
): Promise<{ state: SoulSyncState; prunedCount: number }> {
  return withTransaction(async (client) => {
    const state = await getSoulSyncStateForUser(userId, client);
    if (!state) throw new Error('User not found');

    const days = state.privacy.dailyRetentionDays;
    if (!days || days <= 0) {
      return { state, prunedCount: 0 };
    }

    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const cutoffIso = cutoff.toISOString().slice(0, 10);

    const toPrune = state.checkins.filter((c) => c.date < cutoffIso);
    if (toPrune.length === 0) {
      return { state, prunedCount: 0 };
    }

    if (state.privacy.keepMonthlySummariesIndefinitely) {
      const summaries = summarizeCheckinsByMonth(toPrune);
      for (const summary of summaries) {
        await client.query(
          `INSERT INTO monthly_summaries (
             id, user_id, month_label, avg_sleep_hours, avg_water_liters,
             avg_screen_hours, checkin_count, top_emotions, highlight
           ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)
           ON CONFLICT (user_id, id) DO UPDATE SET
             avg_sleep_hours = EXCLUDED.avg_sleep_hours,
             avg_water_liters = EXCLUDED.avg_water_liters,
             avg_screen_hours = EXCLUDED.avg_screen_hours,
             checkin_count = monthly_summaries.checkin_count + EXCLUDED.checkin_count,
             top_emotions = EXCLUDED.top_emotions,
             highlight = EXCLUDED.highlight`,
          [
            summary.id,
            userId,
            summary.monthLabel,
            summary.avgSleepHours,
            summary.avgWaterLiters,
            summary.avgScreenHours,
            summary.checkinCount,
            JSON.stringify(summary.topEmotions),
            summary.highlight,
          ]
        );
      }
    }

    const delRes = await client.query(
      `DELETE FROM daily_checkins WHERE user_id = $1 AND checkin_date < $2::date`,
      [userId, cutoffIso]
    );

    const next = await getSoulSyncStateForUser(userId, client);
    if (!next) throw new Error('User not found');
    return { state: next, prunedCount: delRes.rowCount ?? toPrune.length };
  });
}

export async function savePasswordResetToken(
  userId: string,
  tokenHash: string,
  expiresAt: Date
): Promise<void> {
  await query(
    `UPDATE users SET
       reset_token_hash = $2,
       reset_token_expires_at = $3::timestamptz,
       updated_at = NOW()
     WHERE id = $1`,
    [userId, tokenHash, expiresAt.toISOString()]
  );
}

export async function updatePasswordFromReset(
  userId: string,
  passwordHash: string
): Promise<void> {
  await query(
    `UPDATE users SET
       password_hash = $2,
       reset_token_hash = NULL,
       reset_token_expires_at = NULL,
       updated_at = NOW()
     WHERE id = $1`,
    [userId, passwordHash]
  );
}

export async function deleteUserAccount(userId: string): Promise<void> {
  await query(`DELETE FROM users WHERE id = $1`, [userId]);
}
