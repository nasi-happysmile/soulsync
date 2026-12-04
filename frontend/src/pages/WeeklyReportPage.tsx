import React, { useMemo, useState } from 'react';
import { Bookmark, Check, Download, Printer } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '../components/AppShell';
import { useSoulSync } from '../context/SoulSyncContext';
import { computeWeeklyReport, formatHoursMinutes } from '../services/analysisEngine';

type ChartMetric = 'energyScore' | 'sleepHours' | 'waterLiters' | 'screenHours';

export const WeeklyReportPage: React.FC = () => {
  const { state, togglePinnedSuggestion, showToast } = useSoulSync();
  const [weekIndex, setWeekIndex] = useState<0 | 1>(0);
  const [chartMetric, setChartMetric] = useState<ChartMetric>('energyScore');

  const report = useMemo(
    () => computeWeeklyReport(state.checkins, weekIndex, state.user),
    [state.checkins, weekIndex, state.user]
  );

  const handleDownloadReport = () => {
    const content = [
      `Soul Sync — Weekly Wellness Report (${report.weekLabel})`,
      `User: ${state.user.fullName}`,
      ``,
      `SUMMARY METRICS`,
      `- Avg Sleep: ${formatHoursMinutes(report.avgSleepHours)}`,
      `- Avg Water: ${report.avgWaterLiters.toFixed(1)} L (${report.waterGoalPercent}% of goal)`,
      `- Total Exercise: ${formatHoursMinutes(report.totalExerciseMinutes / 60)} (${report.activeDays} active days)`,
      `- Avg Screen Time: ${formatHoursMinutes(report.avgScreenHours)} (Study/Work: ${report.avgWorkStudyHours.toFixed(1)}h/day)`,
      ``,
      `MOOD DISTRIBUTION`,
      ...report.moodDistribution.map((m) => `- ${m.name}: ${m.percent}% (${m.count} tags)`),
      ``,
      `EMOTIONAL & LIFESTYLE ASSOCIATIONS`,
      ...report.associations.map((a) => `- ${a}`),
      ``,
      `WEEKLY ACHIEVEMENTS`,
      ...report.achievements.map((a) => `- ${a}`),
      ``,
      `AREAS FOR ATTENTION`,
      ...report.areasForAttention.map((a) => `- ${a}`),
      ``,
      `NEXT WEEK SUGGESTIONS`,
      ...report.nextWeekSuggestions.map((s) => `- ${s}`),
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `soulsync-weekly-report-${report.weekId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Weekly report summary downloaded.', 'lavender');
  };

  const metricLabelMap: Record<ChartMetric, string> = {
    energyScore: 'Energy (%)',
    sleepHours: 'Sleep (h)',
    waterLiters: 'Water (L)',
    screenHours: 'Screen (h)',
  };

  return (
    <AppShell>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-label text-label-sm text-primary">
            7-Day Report · {report.weekLabel}
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Weekly Wellness Report
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 no-print">
          <div className="p-1 rounded-full neo-inset flex items-center gap-1">
            <button
              type="button"
              onClick={() => setWeekIndex(0)}
              className={`px-4 py-1.5 rounded-full font-label text-label-sm ${
                weekIndex === 0 ? 'neo-btn text-primary' : 'text-on-surface-variant'
              }`}
            >
              This Week
            </button>
            <button
              type="button"
              onClick={() => setWeekIndex(1)}
              className={`px-4 py-1.5 rounded-full font-label text-label-sm ${
                weekIndex === 1 ? 'neo-btn text-primary' : 'text-on-surface-variant'
              }`}
            >
              Previous Week
            </button>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            aria-label="Print weekly report"
            className="p-3 rounded-full neo-btn text-on-surface"
          >
            <Printer className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleDownloadReport}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full neo-btn-primary text-on-primary font-label text-label-lg"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download Report</span>
          </button>
        </div>
      </header>

      {/* 4-Column Pastel KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 items-stretch">
        <div className="p-5 rounded-xl neo-mint flex flex-col gap-1">
          <span className="font-label text-label-sm text-mint">Avg Sleep</span>
          <span className="font-metric text-metric-lg text-on-surface tabular-nums">
            {formatHoursMinutes(report.avgSleepHours)}
          </span>
          <span className="font-body text-label-sm text-on-surface-variant">
            {report.sleepDeltaMinutes >= 0
              ? `+${report.sleepDeltaMinutes}m vs prior week`
              : `${report.sleepDeltaMinutes}m vs prior week`}
          </span>
        </div>

        <div className="p-5 rounded-xl neo-sky flex flex-col gap-1">
          <span className="font-label text-label-sm text-sky">Avg Water</span>
          <span className="font-metric text-metric-lg text-on-surface tabular-nums">
            {report.avgWaterLiters.toFixed(1)} L
          </span>
          <span className="font-body text-label-sm text-on-surface-variant">
            {report.waterGoalPercent}% of daily goal
          </span>
        </div>

        <div className="p-5 rounded-xl neo-golden flex flex-col gap-1">
          <span className="font-label text-label-sm text-on-tertiary-container">
            Total Exercise
          </span>
          <span className="font-metric text-metric-lg text-on-surface tabular-nums">
            {formatHoursMinutes(report.totalExerciseMinutes / 60)}
          </span>
          <span className="font-body text-label-sm text-on-surface-variant">
            {report.activeDays} active days
          </span>
        </div>

        <div className="p-5 rounded-xl neo-coral flex flex-col gap-1">
          <span className="font-label text-label-sm text-on-error-container">
            Avg Screen Time
          </span>
          <span className="font-metric text-metric-lg text-on-surface tabular-nums">
            {formatHoursMinutes(report.avgScreenHours)}
          </span>
          <span className="font-body text-label-sm text-on-error-container">
            Study/Work: {report.avgWorkStudyHours.toFixed(1)}h/day
          </span>
        </div>
      </section>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Mood Distribution */}
        <section className="p-6 rounded-xl neo-card flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-on-surface">Mood Distribution</h2>
            <span className="font-label text-label-sm text-on-surface-variant">
              {report.totalCheckins} check-ins
            </span>
          </div>

          <div className="w-full h-6 rounded-full neo-inset p-1 overflow-hidden flex gap-1">
            {report.moodDistribution
              .filter((m) => m.percent > 0)
              .map((bucket) => (
                <div
                  key={bucket.name}
                  className={`${bucket.bgClass} h-full first:rounded-l-full last:rounded-r-full transition-all`}
                  style={{ width: `${bucket.percent}%` }}
                  title={`${bucket.name}: ${bucket.percent}%`}
                />
              ))}
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={report.moodDistribution.filter((m) => m.percent > 0)}
                  dataKey="percent"
                  nameKey="name"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={4}
                >
                  {report.moodDistribution
                    .filter((m) => m.percent > 0)
                    .map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                </Pie>
                <Tooltip
                  formatter={(value) => `${value ?? 0}%`}
                  contentStyle={{
                    borderRadius: '14px',
                    backgroundColor: '#F6F4FC',
                    border: '1px solid #DDD6EC',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-3 font-label text-label-sm text-on-surface-variant">
            {report.moodDistribution.map((bucket) => (
              <div key={bucket.name} className="flex items-center gap-2">
                <span className={`w-3 h-3 rounded-full shrink-0 ${bucket.bgClass}`} />
                <span className="truncate">
                  {bucket.name} ({bucket.percent}%)
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Weekly Focus & Energy Interactive Chart */}
        <section className="p-6 rounded-xl neo-card flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-title text-title-lg text-on-surface">
              Weekly {metricLabelMap[chartMetric]}
            </h2>
            <div className="flex flex-wrap gap-1.5 no-print">
              {(Object.keys(metricLabelMap) as ChartMetric[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setChartMetric(m)}
                  className={`px-3 py-1 rounded-full font-label text-label-sm ${
                    chartMetric === m
                      ? 'neo-lavender text-primary'
                      : 'neo-btn text-on-surface-variant'
                  }`}
                >
                  {m === 'energyScore'
                    ? 'Energy'
                    : m === 'sleepHours'
                    ? 'Sleep'
                    : m === 'waterLiters'
                    ? 'Water'
                    : 'Screen'}
                </button>
              ))}
            </div>
          </div>

          <div className="h-60 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={report.dailySeries}
                margin={{ top: 10, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#DDD6EC" />
                <XAxis dataKey="day" tick={{ fill: '#554B73', fontSize: 12 }} />
                <YAxis tick={{ fill: '#554B73', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '14px',
                    backgroundColor: '#F6F4FC',
                    border: '1px solid #DDD6EC',
                    color: '#261F3D',
                  }}
                />
                <Bar dataKey={chartMetric} name={metricLabelMap[chartMetric]} radius={[8, 8, 0, 0]}>
                  {report.dailySeries.map((entry) => (
                    <Cell key={entry.date} fill={entry.barColor} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Emotional & Lifestyle Associations (Section 4.5.C) */}
      <section className="p-6 rounded-xl neo-card flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="font-title text-title-lg text-on-surface">
            Emotional &amp; Lifestyle Associations
          </h2>
          <span className="font-label text-label-sm text-on-surface-variant">
            Observed patterns · Not causal claims
          </span>
        </div>
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {report.associations.map((assoc, i) => (
            <li key={i} className="p-4 rounded-lg neo-inset font-body text-body-md text-on-surface">
              {assoc}
            </li>
          ))}
        </ul>
      </section>

      {/* 3-Column Reflection Row */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
        <article className="p-5 rounded-xl neo-card flex flex-col gap-2.5">
          <span className="font-label text-label-sm text-mint">Weekly Achievements</span>
          <ul className="flex flex-col gap-2 font-body text-body-md text-on-surface">
            {report.achievements.map((item, i) => (
              <li key={i}>• {item}</li>
            ))}
          </ul>
        </article>

        <article className="p-5 rounded-xl neo-card flex flex-col gap-2.5">
          <span className="font-label text-label-sm text-on-tertiary-container">
            Areas for Attention
          </span>
          <ul className="flex flex-col gap-2 font-body text-body-md text-on-surface">
            {report.areasForAttention.map((item, i) => (
              <li key={i}>• {item}</li>
            ))}
          </ul>
        </article>

        <article className="p-5 rounded-xl neo-lavender flex flex-col gap-3">
          <span className="font-label text-label-sm text-primary">Upcoming Week Suggestions</span>
          <div className="flex flex-col gap-2.5">
            {report.nextWeekSuggestions.map((sug) => {
              const pinned = state.pinnedSuggestions.includes(sug);
              return (
                <div key={sug} className="flex items-start justify-between gap-2">
                  <p className="font-body text-body-md text-on-surface">{sug}</p>
                  <button
                    type="button"
                    onClick={async () => {
                      await togglePinnedSuggestion(sug);
                      showToast(
                        pinned ? 'Removed goal from focus list.' : 'Pinned goal for next week!',
                        'mint'
                      );
                    }}
                    aria-label={pinned ? 'Unpin suggestion' : 'Pin suggestion'}
                    className={`p-1.5 rounded-full shrink-0 ${
                      pinned ? 'neo-mint text-mint' : 'neo-btn text-on-surface-variant'
                    }`}
                  >
                    {pinned ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                  </button>
                </div>
              );
            })}
          </div>
        </article>
      </section>
    </AppShell>
  );
};
