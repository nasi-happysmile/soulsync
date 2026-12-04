import React, { useMemo } from 'react';
import { Bell, Brain, Moon } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '../components/AppShell';
import { useSoulSync } from '../context/SoulSyncContext';
import { getEmotionQuadrant } from '../data/emotions';
import {
  formatHoursMinutes,
  generateDailyObservations,
  generateGentleTonightSuggestion,
  generateGoodnightMessage,
} from '../services/analysisEngine';

export const DailyAnalysisPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { state, todayCheckin, unreadNudgeCount } = useSoulSync();

  const selectedDate = searchParams.get('date') ?? todayCheckin.date;
  const activeRecord =
    state.checkins.find((c) => c.date === selectedDate) ?? todayCheckin;

  const pastRecords = state.checkins.filter((c) => c.date !== activeRecord.date).slice(0, 7);
  const avgSleep =
    pastRecords.length > 0
      ? pastRecords.reduce((s, r) => s + r.physical.sleepHours, 0) / pastRecords.length
      : 7.25;
  const avgScreen =
    pastRecords.length > 0
      ? pastRecords.reduce((s, r) => s + r.lifestyle.totalScreenHours, 0) / pastRecords.length
      : 4.8;

  const sleepDeltaMins = Math.round((activeRecord.physical.sleepHours - avgSleep) * 60);
  const screenDeltaMins = Math.round((activeRecord.lifestyle.totalScreenHours - avgScreen) * 60);
  const waterPercent = Math.min(
    100,
    Math.round((activeRecord.physical.waterLiters / Math.max(0.5, state.user.waterGoalLiters)) * 100)
  );
  const sleepBarPct = Math.min(100, Math.round((activeRecord.physical.sleepHours / 9) * 100));
  const screenBarPct = Math.min(100, Math.round((activeRecord.lifestyle.totalScreenHours / 10) * 100));

  const observations = useMemo(
    () => generateDailyObservations(activeRecord, state.checkins),
    [activeRecord, state.checkins]
  );
  const goodnightMessage =
    activeRecord.goodnightMessage ?? generateGoodnightMessage(activeRecord, state.user);
  const tonightSuggestion = generateGentleTonightSuggestion(activeRecord, state.user);

  const comparisonData = [
    {
      metric: 'Sleep (h)',
      Today: Number(activeRecord.physical.sleepHours.toFixed(1)),
      Baseline: Number(avgSleep.toFixed(1)),
    },
    {
      metric: 'Water (L)',
      Today: Number(activeRecord.physical.waterLiters.toFixed(1)),
      Baseline: Number(state.user.waterGoalLiters.toFixed(1)),
    },
    {
      metric: 'Screen (h)',
      Today: Number(activeRecord.lifestyle.totalScreenHours.toFixed(1)),
      Baseline: Number(avgScreen.toFixed(1)),
    },
  ];

  const emotionsLabel =
    activeRecord.mental.emotions.length > 0
      ? activeRecord.mental.emotions.join(' & ')
      : 'Calm & Reflective';

  const orbClasses = (activeRecord.mental.emotions.length > 0
    ? activeRecord.mental.emotions.slice(0, 2)
    : ['Calm', 'Curious']
  ).map((em) => {
    const q = getEmotionQuadrant(em);
    return q === 'green'
      ? 'neo-mint'
      : q === 'yellow'
      ? 'neo-golden'
      : q === 'blue'
      ? 'neo-sky'
      : 'neo-coral';
  });

  return (
    <AppShell>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-label text-label-sm text-primary">
            {[
              activeRecord.physicalCompleted,
              activeRecord.mentalCompleted,
              activeRecord.lifestyleCompleted,
            ].filter(Boolean).length === 3
              ? 'All 3 Check-ins Complete'
              : 'Daily Check-in Snapshot'}
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Soul Sync Daily Analysis
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Select check-in date"
            value={activeRecord.date}
            onChange={(e) => setSearchParams({ date: e.target.value })}
            className="px-4 py-2 rounded-full neo-inset text-on-surface font-metric text-metric-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {state.checkins.slice(0, 14).map((c) => (
              <option key={c.id} value={c.date}>
                {c.date === todayCheckin.date ? `Today (${c.date})` : c.date}
              </option>
            ))}
          </select>

          <Link
            to="/notifications"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full neo-btn text-on-surface font-label text-label-sm"
          >
            <Bell className="w-4 h-4 text-primary" aria-hidden="true" />
            <span>Nudges {unreadNudgeCount > 0 ? `(${unreadNudgeCount})` : ''}</span>
          </Link>
        </div>
      </header>

      {/* Personalized Goodnight Message Card (Section 4.3) */}
      <section className="p-6 rounded-xl neo-lavender flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full neo-card flex items-center justify-center shrink-0">
            <Moon className="w-6 h-6 text-primary" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-primary">
              Personalized Goodnight Message
            </span>
            <p className="font-headline text-headline-md text-on-surface text-pretty">
              &ldquo;{goodnightMessage}&rdquo;
            </p>
          </div>
        </div>
      </section>

      {/* Mood Overview Hero */}
      <section className="p-6 rounded-xl neo-card flex items-center justify-between gap-6">
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-sm text-primary">Mood Overview</span>
          <h2 className="font-headline text-headline-md text-on-surface">{emotionsLabel}</h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Intensity {activeRecord.mental.intensity}/5
            {activeRecord.mental.triggers.length > 0
              ? ` · Influenced by ${activeRecord.mental.triggers.slice(0, 2).join(', ')}`
              : ''}
          </p>
        </div>
        <div className="flex -space-x-3 shrink-0">
          {orbClasses.map((cls, idx) => (
            <span key={idx} className={`w-14 h-14 rounded-full ${cls}`} />
          ))}
        </div>
      </section>

      {/* Three Dimension Summary Row */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
        <div className="p-5 rounded-xl neo-mint flex flex-col justify-between gap-2">
          <span className="font-label text-label-sm text-mint">Physical Health</span>
          <span className="font-metric text-metric-lg text-on-surface tabular-nums">
            {activeRecord.physical.sleepHours.toFixed(1)}h sleep
          </span>
          <span className="font-body text-body-md text-on-surface-variant">
            {activeRecord.physical.waterLiters.toFixed(1)} L water ·{' '}
            {activeRecord.physical.outdoorMinutes}m outdoors
          </span>
        </div>

        <div className="p-5 rounded-xl neo-golden flex flex-col justify-between gap-2">
          <span className="font-label text-label-sm text-on-tertiary-container">
            Mental Health
          </span>
          <span className="font-metric text-metric-lg text-on-surface tabular-nums">
            {activeRecord.physical.energyLevel}/5 energy
          </span>
          <span className="font-body text-body-md text-on-surface-variant">
            {activeRecord.mental.emotions.slice(0, 2).join(' & ') || 'Grounded check-in'}
          </span>
        </div>

        <div className="p-5 rounded-xl neo-sky flex flex-col justify-between gap-2">
          <span className="font-label text-label-sm text-sky">Daily Lifestyle</span>
          <span className="font-metric text-metric-lg text-on-surface tabular-nums">
            {activeRecord.lifestyle.totalScreenHours.toFixed(1)}h screen
          </span>
          <span className="font-body text-body-md text-on-surface-variant">
            {(activeRecord.lifestyle.studyHours + activeRecord.lifestyle.workingHours).toFixed(1)}h
            focus · {activeRecord.lifestyle.breakMinutes}m break
          </span>
        </div>
      </section>

      {/* Trends + Observations Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-6 p-6 rounded-xl neo-card flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-on-surface">Daily Habit Trends</h2>
            <span className="font-label text-label-sm text-on-surface-variant">
              vs. 7-day baseline
            </span>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between font-label text-label-sm">
                <span className="text-on-surface">Sleep Duration</span>
                <span className="font-metric text-mint tabular-nums">
                  {formatHoursMinutes(activeRecord.physical.sleepHours)} (
                  {sleepDeltaMins >= 0 ? `+${sleepDeltaMins}m` : `${sleepDeltaMins}m`})
                </span>
              </div>
              <div className="w-full h-3 rounded-full neo-inset p-0.5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-mint"
                  style={{ width: `${sleepBarPct}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between font-label text-label-sm">
                <span className="text-on-surface">Hydration</span>
                <span className="font-metric text-sky tabular-nums">
                  {activeRecord.physical.waterLiters.toFixed(1)} L ({waterPercent}%)
                </span>
              </div>
              <div className="w-full h-3 rounded-full neo-inset p-0.5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-sky"
                  style={{ width: `${waterPercent}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between font-label text-label-sm">
                <span className="text-on-surface">Screen Balance</span>
                <span className="font-metric text-on-tertiary-container tabular-nums">
                  {formatHoursMinutes(activeRecord.lifestyle.totalScreenHours)} (
                  {screenDeltaMins >= 0 ? `+${screenDeltaMins}m` : `${screenDeltaMins}m`})
                </span>
              </div>
              <div className="w-full h-3 rounded-full neo-inset p-0.5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-tertiary"
                  style={{ width: `${screenBarPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Mini Recharts Comparison */}
          <div className="h-44 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DDD6EC" />
                <XAxis dataKey="metric" tick={{ fill: '#554B73', fontSize: 12 }} />
                <YAxis tick={{ fill: '#554B73', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '14px',
                    backgroundColor: '#F6F4FC',
                    border: '1px solid #DDD6EC',
                    color: '#261F3D',
                  }}
                />
                <Bar dataKey="Today" fill="#6D28D9" radius={[8, 8, 0, 0]} />
                <Bar dataKey="Baseline" fill="#A7F3D0" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <div className="lg:col-span-6 flex flex-col gap-5">
          <section className="p-6 rounded-xl neo-card flex flex-col gap-3 flex-1">
            <div className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-primary" aria-hidden="true" />
              <h2 className="font-title text-title-lg text-on-surface">
                Personalized Observations
              </h2>
            </div>
            <ul className="flex flex-col gap-3 font-body text-body-md text-on-surface-variant">
              {observations.map((obs, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 mt-2 ${
                      idx === 0 ? 'bg-mint' : idx === 1 ? 'bg-sky' : 'bg-primary'
                    }`}
                  />
                  <span>{obs}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="p-6 rounded-xl neo-lavender flex flex-col gap-2">
            <h2 className="font-title text-title-md text-primary">
              Gentle Suggestions for Tonight
            </h2>
            <p className="font-body text-body-md text-on-surface">{tonightSuggestion}</p>
          </section>

          {activeRecord.mental.journalEntry && (
            <section className="p-5 rounded-xl neo-card flex flex-col gap-2">
              <span className="font-label text-label-sm text-primary">
                Today&apos;s Reflection Note
              </span>
              <p className="font-body text-body-md text-on-surface-variant">
                {activeRecord.mental.journalEntry}
              </p>
            </section>
          )}
        </div>
      </div>

      <p className="font-body text-label-sm text-on-surface-variant text-center">
        Observations reflect your personal logs to support self-awareness and are not medical diagnoses.
      </p>
    </AppShell>
  );
};
