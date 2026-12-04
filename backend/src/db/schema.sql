-- Soul Sync PostgreSQL Schema
-- Compatible with Supabase, Neon, Render, and standard PostgreSQL 14+

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  age INTEGER,
  gender TEXT,
  height_cm NUMERIC(6, 2),
  weight_kg NUMERIC(6, 2),
  health_conditions TEXT,
  occupation TEXT NOT NULL DEFAULT 'Student',
  dietary_preference TEXT NOT NULL DEFAULT 'Balanced / No restrictions',
  typical_bedtime TEXT NOT NULL DEFAULT '23:00',
  typical_wake_time TEXT NOT NULL DEFAULT '07:00',
  wellness_goals JSONB NOT NULL DEFAULT '[]'::jsonb,
  sleep_goal_hours NUMERIC(4, 2) NOT NULL DEFAULT 8.0,
  water_goal_liters NUMERIC(4, 2) NOT NULL DEFAULT 2.0,
  consent_accepted BOOLEAN NOT NULL DEFAULT FALSE,
  has_completed_onboarding BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  reset_token_hash TEXT,
  reset_token_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_privacy_settings (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  gentle_nudges_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  weekly_summary_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  journal_encryption_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  daily_retention_days INTEGER NOT NULL DEFAULT 90 CHECK (daily_retention_days IN (0, 30, 90, 365)),
  keep_monthly_summaries_indefinitely BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS daily_checkins (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  checkin_date DATE NOT NULL,
  physical_completed BOOLEAN NOT NULL DEFAULT FALSE,
  mental_completed BOOLEAN NOT NULL DEFAULT FALSE,
  lifestyle_completed BOOLEAN NOT NULL DEFAULT FALSE,

  -- Physical metrics
  water_liters NUMERIC(5, 2) NOT NULL DEFAULT 1.5,
  sleep_hours NUMERIC(4, 2) NOT NULL DEFAULT 7.5,
  sleep_quality TEXT NOT NULL DEFAULT 'Good',
  exercise_duration TEXT NOT NULL DEFAULT '30m',
  activity_level TEXT NOT NULL DEFAULT 'Moderate',
  energy_level INTEGER NOT NULL DEFAULT 3 CHECK (energy_level BETWEEN 1 AND 5),
  outdoor_minutes INTEGER NOT NULL DEFAULT 20,
  regular_meals BOOLEAN NOT NULL DEFAULT TRUE,

  -- Mental check-in
  mental_quadrant TEXT DEFAULT 'green',
  emotions JSONB NOT NULL DEFAULT '[]'::jsonb,
  intensity INTEGER NOT NULL DEFAULT 3 CHECK (intensity BETWEEN 1 AND 5),
  triggers JSONB NOT NULL DEFAULT '[]'::jsonb,
  custom_trigger TEXT,
  reflection_prompt TEXT,
  journal_entry TEXT,
  special_event TEXT,

  -- Lifestyle metrics
  total_screen_hours NUMERIC(4, 2) NOT NULL DEFAULT 4.5,
  work_screen_hours NUMERIC(4, 2) NOT NULL DEFAULT 2.5,
  personal_screen_hours NUMERIC(4, 2) NOT NULL DEFAULT 2.0,
  social_media_hours NUMERIC(4, 2) NOT NULL DEFAULT 1.0,
  entertainment_hours NUMERIC(4, 2) NOT NULL DEFAULT 1.0,
  study_hours NUMERIC(4, 2) NOT NULL DEFAULT 2.0,
  working_hours NUMERIC(4, 2) NOT NULL DEFAULT 4.0,
  break_minutes INTEGER NOT NULL DEFAULT 45,
  hobby_hours NUMERIC(4, 2) NOT NULL DEFAULT 1.5,
  social_interaction TEXT NOT NULL DEFAULT 'Light',
  enjoyable_activity TEXT,

  goodnight_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT uq_daily_checkins_user_date UNIQUE (user_id, checkin_date)
);

CREATE INDEX IF NOT EXISTS idx_daily_checkins_user_date
  ON daily_checkins (user_id, checkin_date DESC);

CREATE TABLE IF NOT EXISTS habit_nudges (
  id TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  time_label TEXT NOT NULL,
  message TEXT NOT NULL,
  tone TEXT NOT NULL,
  action_label TEXT,
  action_route TEXT,
  dismissed BOOLEAN NOT NULL DEFAULT FALSE,
  celebrated BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, id)
);

CREATE TABLE IF NOT EXISTS pinned_suggestions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  suggestion_text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_pinned_suggestions_user_text UNIQUE (user_id, suggestion_text)
);

CREATE TABLE IF NOT EXISTS monthly_summaries (
  id TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  month_label TEXT NOT NULL,
  avg_sleep_hours NUMERIC(4, 2) NOT NULL,
  avg_water_liters NUMERIC(4, 2) NOT NULL,
  avg_screen_hours NUMERIC(4, 2) NOT NULL,
  checkin_count INTEGER NOT NULL,
  top_emotions JSONB NOT NULL DEFAULT '[]'::jsonb,
  highlight TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, id)
);
