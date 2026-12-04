import { DailyCheckin, HabitNudge, MonthlySummary, UserProfile } from '../types/soulsync.js';

export function generateGoodnightMessage(checkin: DailyCheckin, user: UserProfile): string {
  const emotions = checkin.mental.emotions.map((e) => e.toLowerCase());
  const studyWorkHours = checkin.lifestyle.studyHours + checkin.lifestyle.workingHours;

  const hasLowEnergy = emotions.some((e) =>
    ['exhausted', 'drained', 'unmotivated', 'numb', 'tired'].includes(e)
  );
  const hasStress = emotions.some((e) =>
    ['overwhelmed', 'anxious', 'pressured', 'restless', 'frustrated', 'irritated'].includes(e)
  );
  const hasPositive = emotions.some((e) =>
    [
      'grateful',
      'peaceful',
      'excited',
      'content',
      'hopeful',
      'calm',
      'cheerful',
      'curious',
      'relaxed',
      'at ease',
      'appreciated',
    ].includes(e)
  );

  if (hasLowEnergy && studyWorkHours >= 5) {
    return 'You put in a lot of effort today. It’s okay to slow down and give yourself some rest. Tomorrow is another opportunity.';
  }

  if (hasStress) {
    const firstName = user.fullName.split(' ')[0] || 'Friend';
    return `You carried a lot today, ${firstName}. Take a slow breath, let your shoulders drop, and give your mind permission to pause for the night.`;
  }

  if (hasPositive && (checkin.mental.journalEntry?.trim() || checkin.mental.specialEvent)) {
    return 'You noticed the little things that made today special. Keep making room for moments like these.';
  }

  if (hasPositive) {
    return 'Today held gentle moments of balance and presence. Rest well knowing small daily steps are supporting your rhythm.';
  }

  if (checkin.physical.sleepHours < 6.5) {
    return 'After a shorter night of rest, tonight is a wonderful chance to dim the lights early and let your body recharge.';
  }

  return 'Thank you for taking a quiet moment to check in with yourself tonight. Rest gently and meet tomorrow at your own pace.';
}

export function generatePatternNudges(
  checkins: DailyCheckin[],
  user: UserProfile
): HabitNudge[] {
  const recent3 = checkins.slice(0, 3);
  const nudges: HabitNudge[] = [];

  const lowWaterDays = recent3.filter(
    (c) => c.physical.waterLiters < user.waterGoalLiters - 0.3
  ).length;
  if (lowWaterDays >= 2) {
    nudges.push({
      id: 'dyn_water',
      category: 'hydration',
      title: 'Gentle Hydration Rhythm',
      timeLabel: '11:00 AM',
      message: `Your water intake was below ${user.waterGoalLiters.toFixed(1)} L on a couple of recent days. Keeping a glass nearby during study sessions can make sipping effortless.`,
      tone: 'sky',
      actionLabel: 'Log Water',
      actionRoute: '/checkin/physical',
      dismissed: false,
    });
  }

  const shortSleepDays = recent3.filter((c) => c.physical.sleepHours < 6.8).length;
  if (shortSleepDays >= 2) {
    nudges.push({
      id: 'dyn_sleep',
      category: 'sleep',
      title: 'Rest Pattern',
      timeLabel: '08:30 AM',
      message:
        'Your sleep duration has been shorter than your usual baseline across recent days. A softer wind-down routine tonight might feel restorative.',
      tone: 'sky',
      actionLabel: 'Review Sleep',
      actionRoute: '/checkin/physical',
      dismissed: false,
    });
  }

  const longFocusLowBreakDays = recent3.filter(
    (c) => c.lifestyle.studyHours + c.lifestyle.workingHours >= 6 && c.lifestyle.breakMinutes < 35
  ).length;
  if (longFocusLowBreakDays >= 2) {
    nudges.push({
      id: 'dyn_breaks',
      category: 'breaks',
      title: 'Mindful Pause',
      timeLabel: '03:30 PM',
      message:
        'You logged extended focus hours with short breaks recently. Even a 5-minute stretch or window gaze helps refresh attention.',
      tone: 'golden',
      actionLabel: 'Update Lifestyle',
      actionRoute: '/checkin/lifestyle',
      dismissed: false,
    });
  }

  const activeDays = recent3.filter((c) => c.physical.exerciseDuration !== 'None').length;
  if (activeDays >= 2) {
    nudges.push({
      id: 'dyn_movement',
      category: 'movement',
      title: 'Movement Streak',
      timeLabel: '05:15 PM',
      message: `You logged physical movement on ${activeDays} of the last 3 days—a steady, sustainable rhythm!`,
      tone: 'mint',
      actionLabel: 'Celebrate',
      dismissed: false,
    });
  }

  return nudges;
}

/**
 * Aggregates check-ins about to be pruned by retention into monthly summary rows
 * so long-term wellness trends are preserved.
 */
export function summarizeCheckinsByMonth(checkins: DailyCheckin[]): MonthlySummary[] {
  const byMonth = new Map<string, DailyCheckin[]>();

  for (const entry of checkins) {
    const monthKey = entry.date.slice(0, 7); // YYYY-MM
    const bucket = byMonth.get(monthKey) ?? [];
    bucket.push(entry);
    byMonth.set(monthKey, bucket);
  }

  const summaries: MonthlySummary[] = [];

  for (const [monthKey, items] of byMonth.entries()) {
    const d = new Date(`${monthKey}-01T12:00:00Z`);
    const monthLabel = d.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });

    const avgSleepHours = Number(
      (items.reduce((sum, i) => sum + i.physical.sleepHours, 0) / items.length).toFixed(1)
    );
    const avgWaterLiters = Number(
      (items.reduce((sum, i) => sum + i.physical.waterLiters, 0) / items.length).toFixed(1)
    );
    const avgScreenHours = Number(
      (items.reduce((sum, i) => sum + i.lifestyle.totalScreenHours, 0) / items.length).toFixed(1)
    );

    const emotionCounts = new Map<string, number>();
    for (const item of items) {
      for (const em of item.mental.emotions) {
        emotionCounts.set(em, (emotionCounts.get(em) ?? 0) + 1);
      }
    }
    const topEmotions = [...emotionCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name]) => name);

    summaries.push({
      id: `mon_${monthKey}`,
      monthLabel,
      avgSleepHours,
      avgWaterLiters,
      avgScreenHours,
      checkinCount: items.length,
      topEmotions: topEmotions.length > 0 ? topEmotions : ['Reflective'],
      highlight: `Archived ${items.length} daily check-ins (${avgSleepHours}h avg sleep, ${avgWaterLiters} L avg water).`,
    });
  }

  return summaries;
}
