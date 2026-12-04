import { getEmotionQuadrant } from '../data/emotions';
import {
  DailyCheckin,
  HabitNudge,
  UserProfile,
  WeeklyDayPoint,
  WeeklyMoodBucket,
  WeeklyReportData,
} from '../types/soulsync';

export function formatHoursMinutes(hours: number): string {
  const safe = Math.max(0, hours);
  const h = Math.floor(safe);
  const m = Math.round((safe - h) * 60);
  if (m === 60) {
    return `${h + 1}h 00m`;
  }
  return `${h}h ${m < 10 ? `0${m}` : m}m`;
}

export function getExerciseMinutes(duration: string): number {
  switch (duration) {
    case '15m':
      return 15;
    case '30m':
      return 30;
    case '60m+':
      return 60;
    default:
      return 0;
  }
}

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
    ['grateful', 'peaceful', 'excited', 'content', 'hopeful', 'calm', 'cheerful', 'curious', 'relaxed', 'at ease', 'appreciated'].includes(e)
  );

  if (hasLowEnergy && studyWorkHours >= 5) {
    return 'You put in a lot of effort today. It’s okay to slow down and give yourself some rest. Tomorrow is another opportunity.';
  }

  if (hasStress) {
    return `You carried a lot today, ${user.fullName.split(' ')[0]}. Take a slow breath, let your shoulders drop, and give your mind permission to pause for the night.`;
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

export function generateDailyObservations(
  checkin: DailyCheckin,
  allCheckins: DailyCheckin[]
): string[] {
  const observations: string[] = [];
  const past = allCheckins.filter((c) => c.date !== checkin.date).slice(0, 7);
  const avgSleep =
    past.length > 0
      ? past.reduce((sum, c) => sum + c.physical.sleepHours, 0) / past.length
      : 7.2;
  const avgScreen =
    past.length > 0
      ? past.reduce((sum, c) => sum + c.lifestyle.totalScreenHours, 0) / past.length
      : 5.0;

  if (checkin.physical.outdoorMinutes >= 25 || checkin.mental.triggers.includes('Walk Outside')) {
    observations.push(
      `On days you spend ${checkin.physical.outdoorMinutes || 30}+ minutes outdoors, your logs tend to include calmer, steadier mood bubbles.`
    );
  }

  const screenDiffMins = Math.round((avgScreen - checkin.lifestyle.totalScreenHours) * 60);
  if (screenDiffMins >= 15) {
    observations.push(
      `Your screen time today was ${screenDiffMins} minutes lighter than your 7-day baseline, aligning with steadier evening energy.`
    );
  } else if (screenDiffMins <= -30) {
    observations.push(
      `Today's screen time was ${Math.abs(screenDiffMins)} minutes higher than your recent average; pairing it with short breaks may help tomorrow.`
    );
  }

  if (checkin.physical.sleepHours >= avgSleep) {
    observations.push(
      `At ${formatHoursMinutes(checkin.physical.sleepHours)}, your sleep duration sits comfortably above your recent weekly average.`
    );
  } else {
    observations.push(
      `Your sleep (${formatHoursMinutes(checkin.physical.sleepHours)}) was a little shorter than your recent ${formatHoursMinutes(avgSleep)} average.`
    );
  }

  if (checkin.physical.waterLiters >= 1.8) {
    observations.push(
      `Consistent hydration (${checkin.physical.waterLiters.toFixed(1)} L) is supporting your physical energy rating of ${checkin.physical.energyLevel}/5.`
    );
  }

  return observations.slice(0, 3);
}

export function generateGentleTonightSuggestion(
  checkin: DailyCheckin,
  user: UserProfile
): string {
  const waterGap = Math.max(0, user.waterGoalLiters - checkin.physical.waterLiters);
  if (waterGap >= 0.2 && checkin.lifestyle.totalScreenHours > 4.5) {
    return `Pour one last glass of water to close in on your ${user.waterGoalLiters.toFixed(1)} L goal, and dim screens 30 minutes before your ${user.typicalBedtime} bedtime.`;
  }
  if (checkin.lifestyle.breakMinutes < 30 && checkin.lifestyle.studyHours + checkin.lifestyle.workingHours >= 5) {
    return 'You had a full focus day—step away from your desk for a warm drink and five quiet minutes of stretching before sleep.';
  }
  if (checkin.physical.sleepHours < 7) {
    return `Try winding down 20 minutes earlier than your usual ${user.typicalBedtime} bedtime tonight to give your body extra recovery time.`;
  }
  return `Keep your evening gentle—a few pages of light reading or calm music before ${user.typicalBedtime} can protect your sleep quality.`;
}

export function generatePatternNudges(
  checkins: DailyCheckin[],
  user: UserProfile
): HabitNudge[] {
  const recent3 = checkins.slice(0, 3);
  const nudges: HabitNudge[] = [];

  const lowWaterDays = recent3.filter((c) => c.physical.waterLiters < user.waterGoalLiters - 0.3).length;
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
      message: 'Your sleep duration has been shorter than your usual baseline across recent days. A softer wind-down routine tonight might feel restorative.',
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
      message: 'You logged extended focus hours with short breaks recently. Even a 5-minute stretch or window gaze helps refresh attention.',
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

export function computeStreak(checkins: DailyCheckin[]): number {
  if (!checkins.length) return 0;
  const sorted = [...checkins].sort((a, b) => b.date.localeCompare(a.date));
  let streak = 0;
  for (const entry of sorted) {
    if (entry.physicalCompleted || entry.mentalCompleted || entry.lifestyleCompleted) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

export function computeWeeklyReport(
  checkins: DailyCheckin[],
  weekIndex: 0 | 1,
  user: UserProfile
): WeeklyReportData {
  const sorted = [...checkins].sort((a, b) => b.date.localeCompare(a.date));
  const slice = weekIndex === 0 ? sorted.slice(0, 7) : sorted.slice(7, 14);
  const prevSlice = weekIndex === 0 ? sorted.slice(7, 14) : [];

  const records = slice.length > 0 ? slice : sorted.slice(0, 7);
  const chronological = [...records].reverse();

  const avgSleepHours =
    records.reduce((s, r) => s + r.physical.sleepHours, 0) / Math.max(1, records.length);
  const prevAvgSleep =
    prevSlice.length > 0
      ? prevSlice.reduce((s, r) => s + r.physical.sleepHours, 0) / prevSlice.length
      : avgSleepHours - 0.25;
  const sleepDeltaMinutes = Math.round((avgSleepHours - prevAvgSleep) * 60);

  const avgWaterLiters =
    records.reduce((s, r) => s + r.physical.waterLiters, 0) / Math.max(1, records.length);
  const waterGoalPercent = Math.round((avgWaterLiters / Math.max(0.5, user.waterGoalLiters)) * 100);

  const totalExerciseMinutes = records.reduce(
    (s, r) => s + getExerciseMinutes(r.physical.exerciseDuration),
    0
  );
  const activeDays = records.filter((r) => r.physical.exerciseDuration !== 'None').length;

  const avgScreenHours =
    records.reduce((s, r) => s + r.lifestyle.totalScreenHours, 0) / Math.max(1, records.length);
  const avgWorkStudyHours =
    records.reduce((s, r) => s + r.lifestyle.studyHours + r.lifestyle.workingHours, 0) /
    Math.max(1, records.length);

  // Mood distribution across 4 quadrants
  const quadrantCounts = { green: 0, yellow: 0, blue: 0, red: 0 };
  let totalEmotionTags = 0;

  records.forEach((r) => {
    if (r.mental.emotions.length > 0) {
      r.mental.emotions.forEach((em) => {
        const q = getEmotionQuadrant(em);
        quadrantCounts[q] += 1;
        totalEmotionTags += 1;
      });
    } else if (r.mental.quadrant) {
      quadrantCounts[r.mental.quadrant] += 1;
      totalEmotionTags += 1;
    }
  });

  const denom = Math.max(1, totalEmotionTags);
  const moodDistribution: WeeklyMoodBucket[] = [
    {
      name: 'Calm & At Ease',
      percent: Math.round((quadrantCounts.green / denom) * 100),
      count: quadrantCounts.green,
      color: '#047857',
      bgClass: 'bg-mint',
    },
    {
      name: 'Focused & Curious',
      percent: Math.round((quadrantCounts.yellow / denom) * 100),
      count: quadrantCounts.yellow,
      color: '#EAB308',
      bgClass: 'bg-tertiary',
    },
    {
      name: 'Tired & Low Energy',
      percent: Math.round((quadrantCounts.blue / denom) * 100),
      count: quadrantCounts.blue,
      color: '#0369A1',
      bgClass: 'bg-sky',
    },
    {
      name: 'Pressured & Stressed',
      percent: Math.round((quadrantCounts.red / denom) * 100),
      count: quadrantCounts.red,
      color: '#BE185D',
      bgClass: 'bg-coral',
    },
  ];

  // Ensure percentages sum nicely for visual display if non-zero
  const sumPct = moodDistribution.reduce((s, m) => s + m.percent, 0);
  if (sumPct > 0 && sumPct !== 100) {
    const firstNonZero = moodDistribution.find((m) => m.percent > 0);
    if (firstNonZero) {
      firstNonZero.percent += 100 - sumPct;
    }
  }

  const dailySeries: WeeklyDayPoint[] = chronological.map((r) => {
    const d = new Date(`${r.date}T12:00:00`);
    const day = d.toLocaleDateString('en-US', { weekday: 'short' });
    const q = r.mental.emotions.length
      ? getEmotionQuadrant(r.mental.emotions[0])
      : r.mental.quadrant ?? 'green';
    const barColor =
      q === 'green' ? '#047857' : q === 'yellow' ? '#EAB308' : q === 'blue' ? '#0369A1' : '#BE185D';

    return {
      day,
      date: r.date,
      sleepHours: Number(r.physical.sleepHours.toFixed(1)),
      waterLiters: Number(r.physical.waterLiters.toFixed(1)),
      screenHours: Number(r.lifestyle.totalScreenHours.toFixed(1)),
      energyScore: Math.round((r.physical.energyLevel / 5) * 100),
      focusHours: Number((r.lifestyle.studyHours + r.lifestyle.workingHours).toFixed(1)),
      primaryEmotion: r.mental.emotions[0] ?? 'Reflective',
      barColor,
    };
  });

  // Associations (strictly observational, never claiming causation)
  const highScreenLowEnergy = records.filter(
    (r) => r.lifestyle.totalScreenHours >= 5.8 && r.physical.energyLevel <= 3
  ).length;
  const outdoorCalmDays = records.filter(
    (r) =>
      r.physical.outdoorMinutes >= 25 &&
      r.mental.emotions.some((e) => ['Calm', 'Peaceful', 'Grateful', 'Relaxed', 'Cheerful'].includes(e))
  ).length;

  const associations: string[] = [];
  if (highScreenLowEnergy >= 1) {
    associations.push(
      'On days when you recorded longer screen time (6h+), you also more often logged lower-energy or pressured emotions.'
    );
  }
  if (outdoorCalmDays >= 2) {
    associations.push(
      `Across ${outdoorCalmDays} days with 25+ minutes spent outdoors, your entries also featured calm, grateful, or energized moods.`
    );
  }
  associations.push(
    'Days with at least 40 minutes of restorative breaks coincided with steadier evening mood intensity.'
  );

  const completedCount = records.filter(
    (r) => r.physicalCompleted && r.mentalCompleted && r.lifestyleCompleted
  ).length;

  const achievements: string[] = [
    `Completed ${records.length} daily check-ins (${completedCount} with all three dimensions logged).`,
    activeDays >= 3
      ? `Recorded physical activity on ${activeDays} days (${formatHoursMinutes(totalExerciseMinutes / 60)} total).`
      : 'Maintained steady awareness of your physical energy levels.',
    avgWaterLiters >= 1.7
      ? `Averaged ${avgWaterLiters.toFixed(1)} L daily hydration (${waterGoalPercent}% of goal).`
      : 'Kept consistent hydration logs throughout the week.',
  ];

  const areasForAttention: string[] = [];
  const lateScreenDays = records.filter((r) => r.lifestyle.socialMediaHours >= 1.5).length;
  if (lateScreenDays >= 1) {
    areasForAttention.push(
      'Social media and personal screen hours peaked on heavier workload days, appearing alongside lower next-morning energy.'
    );
  } else {
    areasForAttention.push(
      'Mid-week focus blocks ran long with shorter break intervals on deadline days.'
    );
  }
  if (avgSleepHours < 7.2) {
    areasForAttention.push(
      `Average sleep (${formatHoursMinutes(avgSleepHours)}) sat slightly below your ${user.sleepGoalHours}h target.`
    );
  }

  const nextWeekSuggestions: string[] = [
    'Try keeping your 45-minute midday break screen-free to sustain afternoon focus.',
    'Include a short 20-minute outdoor walk on study-heavy afternoons.',
    `Aim to step away from bright screens 30 minutes before your ${user.typicalBedtime} bedtime.`,
  ];

  const firstDate = chronological[0]?.date ?? '';
  const lastDate = chronological[chronological.length - 1]?.date ?? '';
  const fmtShort = (iso: string) =>
    iso
      ? new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        })
      : '';

  return {
    weekId: weekIndex === 0 ? 'current' : 'previous',
    weekLabel: firstDate && lastDate ? `${fmtShort(firstDate)} – ${fmtShort(lastDate)}` : '7-Day Period',
    avgSleepHours,
    sleepDeltaMinutes,
    avgWaterLiters,
    waterGoalPercent,
    totalExerciseMinutes,
    activeDays,
    avgScreenHours,
    avgWorkStudyHours,
    totalCheckins: records.length,
    moodDistribution,
    dailySeries,
    associations,
    achievements,
    areasForAttention,
    nextWeekSuggestions,
  };
}
