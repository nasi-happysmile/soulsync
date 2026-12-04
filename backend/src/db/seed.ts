import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import {
  DEFAULT_PRIVACY_SETTINGS,
  DEMO_USER_EMAIL,
  DEMO_USER_ID,
  DEMO_USER_PASSWORD,
  DEMO_USER_PROFILE,
} from './demoData.js';
import { runMigrations } from './migrate.js';
import { pool, query } from './pool.js';
import {
  findUserAuthByEmail,
  getSoulSyncStateForUser,
  seedSampleDatasetForUser,
} from '../repositories/soulSyncRepository.js';
import { SoulSyncState } from '../types/soulsync.js';

export async function ensureDemoUserSeeded(): Promise<SoulSyncState> {
  const existing = await findUserAuthByEmail(DEMO_USER_EMAIL);
  if (existing) {
    const state = await getSoulSyncStateForUser(existing.id);
    if (state) return state;
  }

  const passwordHash = await bcrypt.hash(DEMO_USER_PASSWORD, 10);

  await query(
    `INSERT INTO users (
       id, full_name, email, password_hash, age, gender, height_cm, weight_kg,
       health_conditions, occupation, dietary_preference, typical_bedtime,
       typical_wake_time, wellness_goals, sleep_goal_hours, water_goal_liters,
       consent_accepted, has_completed_onboarding, is_demo, created_at
     ) VALUES (
       $1, $2, LOWER($3), $4, $5, $6, $7, $8,
       $9, $10, $11, $12,
       $13, $14::jsonb, $15, $16,
       $17, TRUE, TRUE, $18::timestamptz
     )
     ON CONFLICT (id) DO NOTHING`,
    [
      DEMO_USER_ID,
      DEMO_USER_PROFILE.fullName,
      DEMO_USER_PROFILE.email,
      passwordHash,
      DEMO_USER_PROFILE.age ?? null,
      DEMO_USER_PROFILE.gender ?? null,
      DEMO_USER_PROFILE.heightCm ?? null,
      DEMO_USER_PROFILE.weightKg ?? null,
      DEMO_USER_PROFILE.healthConditions ?? null,
      DEMO_USER_PROFILE.occupation,
      DEMO_USER_PROFILE.dietaryPreference,
      DEMO_USER_PROFILE.typicalBedtime,
      DEMO_USER_PROFILE.typicalWakeTime,
      JSON.stringify(DEMO_USER_PROFILE.wellnessGoals),
      DEMO_USER_PROFILE.sleepGoalHours,
      DEMO_USER_PROFILE.waterGoalLiters,
      DEMO_USER_PROFILE.consentAccepted,
      DEMO_USER_PROFILE.createdAt,
    ]
  );

  await query(
    `INSERT INTO user_privacy_settings (
       user_id, gentle_nudges_enabled, weekly_summary_enabled,
       journal_encryption_enabled, daily_retention_days, keep_monthly_summaries_indefinitely
     ) VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (user_id) DO NOTHING`,
    [
      DEMO_USER_ID,
      DEFAULT_PRIVACY_SETTINGS.gentleNudgesEnabled,
      DEFAULT_PRIVACY_SETTINGS.weeklySummaryEnabled,
      DEFAULT_PRIVACY_SETTINGS.journalEncryptionEnabled,
      DEFAULT_PRIVACY_SETTINGS.dailyRetentionDays,
      DEFAULT_PRIVACY_SETTINGS.keepMonthlySummariesIndefinitely,
    ]
  );

  return seedSampleDatasetForUser(DEMO_USER_ID);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  runMigrations()
    .then(() => ensureDemoUserSeeded())
    .then(async (state) => {
      console.log(
        `Seeded demo account ${state.user.email} with ${state.checkins.length} check-ins.`
      );
      await pool.end();
    })
    .catch(async (error) => {
      console.error('Seed failed:', error);
      await pool.end();
      process.exit(1);
    });
}
