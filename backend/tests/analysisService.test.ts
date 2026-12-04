import assert from 'node:assert/strict';
import test from 'node:test';
import {
  generateGoodnightMessage,
  generatePatternNudges,
  summarizeCheckinsByMonth,
} from '../src/services/analysisService.js';
import { DEMO_USER_PROFILE, buildDemoCheckins } from '../src/db/demoData.js';

test('generateGoodnightMessage returns stress-supportive message with first name', () => {
  const [today] = buildDemoCheckins();
  const stressed = {
    ...today,
    mental: {
      ...today.mental,
      emotions: ['Overwhelmed', 'Anxious'],
    },
  };
  const msg = generateGoodnightMessage(stressed, DEMO_USER_PROFILE);
  assert.match(msg, /Maya/);
  assert.match(msg, /slow breath/i);
});

test('generatePatternNudges detects low water and short sleep streaks', () => {
  const sample = buildDemoCheckins().slice(0, 3).map((c) => ({
    ...c,
    physical: {
      ...c.physical,
      waterLiters: 1.0,
      sleepHours: 5.5,
      exerciseDuration: '30m' as const,
    },
  }));
  const nudges = generatePatternNudges(sample, DEMO_USER_PROFILE);
  const ids = nudges.map((n) => n.id);
  assert.ok(ids.includes('dyn_water'));
  assert.ok(ids.includes('dyn_sleep'));
  assert.ok(ids.includes('dyn_movement'));
});

test('summarizeCheckinsByMonth aggregates averages and top emotions', () => {
  const items = buildDemoCheckins().slice(0, 2).map((c, idx) => ({
    ...c,
    date: `2026-09-0${idx + 1}`,
    physical: {
      ...c.physical,
      sleepHours: idx === 0 ? 7.0 : 8.0,
      waterLiters: idx === 0 ? 1.8 : 2.2,
    },
    mental: {
      ...c.mental,
      emotions: ['Calm', 'Grateful'],
    },
    lifestyle: {
      ...c.lifestyle,
      totalScreenHours: idx === 0 ? 4.0 : 6.0,
    },
  }));

  const summaries = summarizeCheckinsByMonth(items);
  assert.equal(summaries.length, 1);
  assert.equal(summaries[0].id, 'mon_2026-09');
  assert.equal(summaries[0].checkinCount, 2);
  assert.equal(summaries[0].avgSleepHours, 7.5);
  assert.equal(summaries[0].avgWaterLiters, 2.0);
  assert.equal(summaries[0].avgScreenHours, 5.0);
  assert.deepEqual(summaries[0].topEmotions, ['Calm', 'Grateful']);
});
