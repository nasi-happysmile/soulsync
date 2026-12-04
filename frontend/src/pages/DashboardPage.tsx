import React from 'react';
import {
  Activity,
  ArrowRight,
  Bell,
  Compass,
  Flame,
  MonitorSmartphone,
  Moon,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { useSoulSync } from '../context/SoulSyncContext';
import { getEmotionQuadrant } from '../data/emotions';
import { formatHoursMinutes, generateGoodnightMessage } from '../services/analysisEngine';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export const DashboardPage: React.FC = () => {
  const { state, todayCheckin, unreadNudgeCount, streak } = useSoulSync();
  const firstName = state.user.fullName.split(' ')[0] || 'Friend';

  const completedDimensions = [
    todayCheckin.physicalCompleted,
    todayCheckin.mentalCompleted,
    todayCheckin.lifestyleCompleted,
  ].filter(Boolean).length;
  const progressPercent = Math.round((completedDimensions / 3) * 100);

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const recentRecords = state.checkins
    .filter((c) => c.date !== todayCheckin.date)
    .slice(0, 3);

  const goodnightMsg =
    todayCheckin.goodnightMessage ?? generateGoodnightMessage(todayCheckin, state.user);

  return (
    <AppShell showMoodCta>
      {/* Top Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-label text-label-sm text-primary">{todayFormatted}</span>
          <h1 className="font-headline text-headline-lg text-on-surface">
            {getGreeting()}, {firstName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/timeline"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full neo-lavender text-primary font-label text-label-sm"
          >
            <Flame className="w-4 h-4" aria-hidden="true" />
            <span className="font-metric tabular-nums">{streak}-day streak</span>
          </Link>

          <Link
            to="/notifications"
            aria-label="Daily wellness notifications"
            className="relative inline-flex items-center gap-2 px-5 py-2.5 rounded-full neo-btn text-on-surface font-label text-label-sm"
          >
            <Bell className="w-4 h-4 text-primary" aria-hidden="true" />
            <span>
              {unreadNudgeCount > 0
                ? `${unreadNudgeCount} Gentle Nudge${unreadNudgeCount === 1 ? '' : 's'}`
                : 'Gentle Nudges'}
            </span>
            {unreadNudgeCount > 0 && <span className="w-2.5 h-2.5 rounded-full bg-coral" />}
          </Link>
        </div>
      </header>

      {/* Three Prominent Interactive Pastel Neomorphic Dimension Cards */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-title text-title-lg text-on-surface">Today&apos;s Dimensions</h2>
          <Link
            to="/checkin/physical"
            className="font-label text-label-sm text-primary hover:underline"
          >
            Start full 3-step check-in
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6 items-stretch">
          {/* Physical Health (Pastel Mint) */}
          <Link
            to="/checkin/physical"
            className="p-6 rounded-xl neo-mint flex flex-col justify-between gap-4 transition-transform hover:-translate-y-0.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="w-12 h-12 rounded-full neo-card flex items-center justify-center shrink-0">
                <Activity className="w-6 h-6 text-mint" aria-hidden="true" />
              </div>
              <span
                className={`px-3 py-1 rounded-full neo-card font-label text-label-sm ${
                  todayCheckin.physicalCompleted ? 'text-mint' : 'text-on-surface-variant'
                }`}
              >
                {todayCheckin.physicalCompleted ? 'Logged' : 'Next'}
              </span>
            </div>
            <div>
              <h3 className="font-title text-title-lg text-on-surface">Physical Health</h3>
              <p className="font-body text-body-md text-on-surface-variant mt-1 text-balance">
                {todayCheckin.physicalCompleted
                  ? `${formatHoursMinutes(todayCheckin.physical.sleepHours)} sleep · ${todayCheckin.physical.waterLiters.toFixed(1)} L water · ${todayCheckin.physical.exerciseDuration === 'None' ? 'Rest day' : `${todayCheckin.physical.exerciseDuration} active`}`
                  : 'Log hydration, sleep, and daily movement'}
              </p>
            </div>
          </Link>

          {/* Mental Health (Pastel Buttercream) */}
          <Link
            to="/checkin/mood"
            className="p-6 rounded-xl neo-golden flex flex-col justify-between gap-4 transition-transform hover:-translate-y-0.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="w-12 h-12 rounded-full neo-card flex items-center justify-center shrink-0">
                <Sparkles className="w-6 h-6 text-on-tertiary-container" aria-hidden="true" />
              </div>
              <span
                className={`px-3 py-1 rounded-full neo-card font-label text-label-sm ${
                  todayCheckin.mentalCompleted ? 'text-mint' : 'text-on-tertiary-container'
                }`}
              >
                {todayCheckin.mentalCompleted ? 'Logged' : 'Next'}
              </span>
            </div>
            <div>
              <h3 className="font-title text-title-lg text-on-surface">Mental Health</h3>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                {todayCheckin.mentalCompleted && todayCheckin.mental.emotions.length > 0
                  ? `${todayCheckin.mental.emotions.slice(0, 3).join(', ')} · Intensity ${todayCheckin.mental.intensity}/5`
                  : 'Tap to explore your mood bubbles'}
              </p>
            </div>
          </Link>

          {/* Daily Lifestyle (Pastel Sky) */}
          <Link
            to="/checkin/lifestyle"
            className="p-6 rounded-xl neo-sky flex flex-col justify-between gap-4 transition-transform hover:-translate-y-0.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="w-12 h-12 rounded-full neo-card flex items-center justify-center shrink-0">
                <MonitorSmartphone className="w-6 h-6 text-sky" aria-hidden="true" />
              </div>
              <span
                className={`px-3 py-1 rounded-full neo-card font-label text-label-sm ${
                  todayCheckin.lifestyleCompleted ? 'text-sky' : 'text-on-surface-variant'
                }`}
              >
                {todayCheckin.lifestyleCompleted ? 'Logged' : 'Next'}
              </span>
            </div>
            <div>
              <h3 className="font-title text-title-lg text-on-surface">Daily Lifestyle</h3>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                {todayCheckin.lifestyleCompleted
                  ? `${formatHoursMinutes(todayCheckin.lifestyle.totalScreenHours)} screen · ${(todayCheckin.lifestyle.studyHours + todayCheckin.lifestyle.workingHours).toFixed(1)}h study/work`
                  : 'Log screen time, focus hours, and breaks'}
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* Lower 12-Col Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Cols: Summary + Goodnight Message + Weekly Shortcut */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <article className="p-6 rounded-xl neo-card flex flex-col gap-3">
            <header className="flex items-center justify-between">
              <h2 className="font-title text-title-lg text-on-surface">
                Today&apos;s Soul Sync Summary
              </h2>
              <Link
                to="/analysis"
                className="font-label text-label-sm text-primary hover:underline"
              >
                Full Analysis
              </Link>
            </header>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              {completedDimensions === 3
                ? `All 3 dimensions are logged for today! You recorded ${todayCheckin.mental.emotions.join(', ') || 'your mood'} alongside ${formatHoursMinutes(todayCheckin.physical.sleepHours)} of sleep and ${todayCheckin.physical.waterLiters.toFixed(1)} L of water.`
                : `Consistent hydration (${todayCheckin.physical.waterLiters.toFixed(1)} L) and ${todayCheckin.physical.outdoorMinutes}m outdoors are supporting steadier focus. Complete your remaining ${3 - completedDimensions} check-in step${3 - completedDimensions === 1 ? '' : 's'} to unlock today’s full pattern reflection.`}
            </p>

            {/* Personalized Goodnight Message Preview */}
            <div className="mt-1 p-4 rounded-lg neo-lavender flex items-start gap-3">
              <Moon className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <span className="font-label text-label-sm text-primary">
                  Personalized Evening Note
                </span>
                <p className="font-body text-body-md text-on-surface mt-0.5">{goodnightMsg}</p>
              </div>
            </div>
          </article>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              to="/weekly-report"
              className="p-5 rounded-xl neo-coral flex items-center justify-between gap-4 transition-transform hover:-translate-y-0.5"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-full neo-card flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5 text-on-error-container" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-title text-title-md text-on-surface truncate">
                    Weekly Report
                  </h3>
                  <p className="font-body text-label-sm text-on-error-container truncate">
                    7-Day Insights Ready
                  </p>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-on-error-container shrink-0" aria-hidden="true" />
            </Link>

            <Link
              to="/timeline"
              className="p-5 rounded-xl neo-lavender flex items-center justify-between gap-4 transition-transform hover:-translate-y-0.5"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-full neo-card flex items-center justify-center shrink-0">
                  <Compass className="w-5 h-5 text-primary" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-title text-title-md text-on-surface truncate">
                    Growth Timeline
                  </h3>
                  <p className="font-body text-label-sm text-primary truncate">
                    {state.checkins.length} logged days
                  </p>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Right 5 Cols: Progress + Recent History */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <section className="p-6 rounded-xl neo-card flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-title text-title-md text-on-surface">
                  Daily Check-in Progress
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  {completedDimensions} of 3 dimensions logged
                </p>
              </div>
              <span className="font-metric text-metric-lg text-primary tabular-nums">
                {progressPercent}%
              </span>
            </div>
            <div className="w-full h-3.5 rounded-full neo-inset p-0.5 overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </section>

          <section className="p-6 rounded-xl neo-card flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-on-surface">Recent Check-ins</h2>
              <Link to="/journal" className="font-label text-label-sm text-primary hover:underline">
                View all
              </Link>
            </div>
            <div className="flex flex-col gap-3">
              {recentRecords.map((rec) => {
                const count = [
                  rec.physicalCompleted,
                  rec.mentalCompleted,
                  rec.lifestyleCompleted,
                ].filter(Boolean).length;
                const firstEmotion = rec.mental.emotions[0] ?? 'Reflective';
                const q = getEmotionQuadrant(firstEmotion);
                const dotColor =
                  q === 'green'
                    ? 'bg-mint'
                    : q === 'yellow'
                    ? 'bg-tertiary'
                    : q === 'blue'
                    ? 'bg-sky'
                    : 'bg-coral';
                const dateLabel = new Date(`${rec.date}T12:00:00`).toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                });

                return (
                  <Link
                    key={rec.id}
                    to={`/analysis?date=${rec.date}`}
                    className="p-3.5 rounded-lg neo-inset flex items-center justify-between hover:opacity-90 transition-opacity"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`w-3 h-3 rounded-full shrink-0 ${dotColor}`} />
                      <div className="min-w-0">
                        <p className="font-label text-label-lg text-on-surface truncate">
                          {rec.mental.emotions.slice(0, 2).join(' & ') || 'Daily Check-in'}
                        </p>
                        <p className="font-body text-label-sm text-on-surface-variant truncate">
                          {dateLabel} · {formatHoursMinutes(rec.physical.sleepHours)} sleep
                        </p>
                      </div>
                    </div>
                    <span className="font-metric text-metric-sm text-primary tabular-nums shrink-0">
                      {count}/3
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
};
