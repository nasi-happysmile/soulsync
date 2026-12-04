import React, { useMemo, useState } from 'react';
import { Award, Calendar, Sparkles, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '../components/AppShell';
import { useSoulSync } from '../context/SoulSyncContext';
import { getEmotionQuadrant } from '../data/emotions';
import { formatHoursMinutes } from '../services/analysisEngine';

type TrendKey = 'sleepHours' | 'waterLiters' | 'screenHours' | 'intensity';

export const TimelinePage: React.FC = () => {
  const { state, streak } = useSoulSync();
  const [trendKey, setTrendKey] = useState<TrendKey>('sleepHours');

  const chronological = useMemo(
    () => [...state.checkins].sort((a, b) => a.date.localeCompare(b.date)),
    [state.checkins]
  );

  const chartData = useMemo(
    () =>
      chronological.map((c) => ({
        label: new Date(`${c.date}T12:00:00`).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
        sleepHours: Number(c.physical.sleepHours.toFixed(1)),
        waterLiters: Number(c.physical.waterLiters.toFixed(1)),
        screenHours: Number(c.lifestyle.totalScreenHours.toFixed(1)),
        intensity: c.mental.intensity,
      })),
    [chronological]
  );

  // Recurring triggers
  const triggerStats = useMemo(() => {
    const counts: Record<string, number> = {};
    state.checkins.forEach((c) => {
      c.mental.triggers.forEach((t) => {
        counts[t] = (counts[t] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [state.checkins]);

  const milestones = useMemo(
    () =>
      [...state.checkins]
        .sort((a, b) => b.date.localeCompare(a.date))
        .filter((c) => c.mental.specialEvent || c.mental.journalEntry),
    [state.checkins]
  );

  const trendConfig: Record<TrendKey, { label: string; color: string; fill: string }> = {
    sleepHours: { label: 'Sleep Hours', color: '#047857', fill: '#A7F3D0' },
    waterLiters: { label: 'Water (L)', color: '#0369A1', fill: '#BAE6FD' },
    screenHours: { label: 'Screen Hours', color: '#B45309', fill: '#FDE68A' },
    intensity: { label: 'Emotion Intensity', color: '#6D28D9', fill: '#DDD6FE' },
  };

  return (
    <AppShell>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-label text-label-sm text-primary">
            Long-Term Progress · {state.checkins.length} Check-ins
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Personal Growth Timeline
          </h1>
        </div>
        <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full neo-mint text-mint font-label text-label-sm">
          <Award className="w-4 h-4" />
          <span className="font-metric tabular-nums">{streak}-day active streak</span>
        </div>
      </header>

      {/* Multi-Week Habit & Mood Trend Chart */}
      <section className="p-6 rounded-xl neo-card flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            <h2 className="font-title text-title-lg text-on-surface">
              {trendConfig[trendKey].label} Across Time
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {(Object.keys(trendConfig) as TrendKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setTrendKey(key)}
                className={`px-3.5 py-1.5 rounded-full font-label text-label-sm ${
                  trendKey === key
                    ? 'neo-lavender text-primary'
                    : 'neo-btn text-on-surface-variant'
                }`}
              >
                {trendConfig[key].label}
              </button>
            ))}
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#DDD6EC" />
              <XAxis dataKey="label" tick={{ fill: '#554B73', fontSize: 12 }} />
              <YAxis tick={{ fill: '#554B73', fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  borderRadius: '14px',
                  backgroundColor: '#F6F4FC',
                  border: '1px solid #DDD6EC',
                }}
              />
              <Area
                type="monotone"
                dataKey={trendKey}
                name={trendConfig[trendKey].label}
                stroke={trendConfig[trendKey].color}
                fill={trendConfig[trendKey].fill}
                strokeWidth={2.5}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Recurring Triggers & Monthly Summaries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <section className="p-6 rounded-xl neo-card flex flex-col gap-4">
          <h2 className="font-title text-title-lg text-on-surface">Recurring Mood Influences</h2>
          <div className="flex flex-col gap-3">
            {triggerStats.map(([trigger, count]) => {
              const pct = Math.min(100, Math.round((count / Math.max(1, state.checkins.length)) * 100));
              return (
                <div key={trigger} className="flex flex-col gap-1">
                  <div className="flex justify-between font-label text-label-sm">
                    <span className="text-on-surface">{trigger}</span>
                    <span className="font-metric text-primary tabular-nums">{count} days</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full neo-inset p-0.5 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${Math.max(12, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="p-6 rounded-xl neo-card flex flex-col gap-4">
          <h2 className="font-title text-title-lg text-on-surface">Monthly Summaries</h2>
          <div className="flex flex-col gap-4">
            {state.monthlySummaries.map((mon) => (
              <div key={mon.id} className="p-4 rounded-xl neo-inset flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-title text-title-md text-on-surface">{mon.monthLabel}</span>
                  <span className="font-metric text-metric-sm text-primary tabular-nums">
                    {mon.checkinCount} check-ins
                  </span>
                </div>
                <p className="font-body text-body-md text-on-surface-variant">{mon.highlight}</p>
                <div className="flex flex-wrap gap-2 pt-1 font-metric text-metric-sm text-on-surface">
                  <span className="px-3 py-1 rounded-full neo-mint text-mint">
                    {formatHoursMinutes(mon.avgSleepHours)} sleep
                  </span>
                  <span className="px-3 py-1 rounded-full neo-sky text-sky">
                    {mon.avgWaterLiters.toFixed(1)} L water
                  </span>
                  <span className="px-3 py-1 rounded-full neo-lavender text-primary">
                    {mon.topEmotions.join(' · ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Chronological Reflections & Milestones */}
      <section className="p-6 rounded-xl neo-card flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-title text-title-lg text-on-surface">
            Reflections &amp; Memorable Moments
          </h2>
          <Link to="/journal" className="font-label text-label-sm text-primary hover:underline">
            Manage Journal
          </Link>
        </div>

        <div className="flex flex-col gap-4">
          {milestones.slice(0, 8).map((item) => {
            const firstEm = item.mental.emotions[0] ?? 'Calm';
            const q = getEmotionQuadrant(firstEm);
            const dotCls =
              q === 'green'
                ? 'bg-mint'
                : q === 'yellow'
                ? 'bg-tertiary'
                : q === 'blue'
                ? 'bg-sky'
                : 'bg-coral';

            return (
              <div
                key={item.id}
                className="p-4 rounded-xl neo-inset flex flex-col sm:flex-row sm:items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <span className={`w-3 h-3 rounded-full mt-2 shrink-0 ${dotCls}`} />
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-metric text-metric-sm text-primary inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {item.date}
                      </span>
                      {item.mental.specialEvent && (
                        <span className="px-3 py-0.5 rounded-full neo-golden text-on-tertiary-container font-label text-label-sm inline-flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          {item.mental.specialEvent}
                        </span>
                      )}
                    </div>
                    <p className="font-body text-body-md text-on-surface">
                      {item.mental.journalEntry || item.mental.specialEvent}
                    </p>
                  </div>
                </div>
                <span className="font-label text-label-sm text-on-surface-variant shrink-0">
                  {item.mental.emotions.slice(0, 2).join(', ')}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </AppShell>
  );
};
