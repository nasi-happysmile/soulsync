import React, { useState } from 'react';
import { ArrowRight, Droplets, Sun } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckinProgressHeader } from '../components/CheckinProgressHeader';
import { useSoulSync } from '../context/SoulSyncContext';
import { ActivityLevel, ExerciseDuration, SleepQuality } from '../types/soulsync';

export const PhysicalHealthPage: React.FC = () => {
  const { todayCheckin, savePhysicalCheckin, showToast } = useSoulSync();
  const navigate = useNavigate();

  const [waterLiters, setWaterLiters] = useState<number>(todayCheckin.physical.waterLiters);
  const [sleepHours, setSleepHours] = useState<number>(todayCheckin.physical.sleepHours);
  const [sleepQuality, setSleepQuality] = useState<SleepQuality>(todayCheckin.physical.sleepQuality);
  const [exerciseDuration, setExerciseDuration] = useState<ExerciseDuration>(
    todayCheckin.physical.exerciseDuration
  );
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(
    todayCheckin.physical.activityLevel
  );
  const [energyLevel, setEnergyLevel] = useState<number>(todayCheckin.physical.energyLevel);
  const [outdoorMinutes, setOutdoorMinutes] = useState<number>(
    todayCheckin.physical.outdoorMinutes
  );
  const [regularMeals, setRegularMeals] = useState<boolean>(todayCheckin.physical.regularMeals);

  const handleSaveAndContinue = async () => {
    await savePhysicalCheckin({
      waterLiters,
      sleepHours,
      sleepQuality,
      exerciseDuration,
      activityLevel,
      energyLevel,
      outdoorMinutes,
      regularMeals,
    });
    showToast('Physical health check-in saved.', 'mint');
    navigate('/checkin/mood');
  };

  return (
    <main className="min-h-screen w-full max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-10 flex flex-col justify-between gap-8">
      <div className="flex flex-col gap-6">
        <CheckinProgressHeader
          backTo="/dashboard"
          backLabel="Dashboard"
          badgeText="1 of 3 · Physical Health"
          badgeClass="neo-mint text-mint"
          progressPercent={33}
          progressBarClass="bg-mint"
          title="How is your body feeling today?"
          subtitle="Quickly log hydration, rest, movement, and outdoor time."
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* 1. Water */}
          <section className="p-6 rounded-xl neo-sky flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="water-slider" className="font-title text-title-md text-on-surface">
                How much water did you drink today?
              </label>
              <span className="font-metric text-metric-lg text-sky tabular-nums shrink-0">
                {waterLiters.toFixed(1)} L
              </span>
            </div>
            <input
              id="water-slider"
              type="range"
              min={0}
              max={4}
              step={0.2}
              value={waterLiters}
              onChange={(e) => setWaterLiters(Number(e.target.value))}
              className="w-full neo-range accent-sky"
            />
            <div className="flex items-center justify-between font-label text-label-sm text-on-surface-variant">
              <span>0 L</span>
              <button
                type="button"
                onClick={() => setWaterLiters((v) => Math.min(4, Number((v + 0.2).toFixed(1))))}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full neo-card text-sky hover:opacity-90"
              >
                <Droplets className="w-3.5 h-3.5" />
                <span>+1 Glass (0.2 L)</span>
              </button>
              <span>4.0 L</span>
            </div>
          </section>

          {/* 2. Sleep Hours */}
          <section className="p-6 rounded-xl neo-mint flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="sleep-slider" className="font-title text-title-md text-on-surface">
                How many hours did you sleep?
              </label>
              <span className="font-metric text-metric-lg text-mint tabular-nums shrink-0">
                {sleepHours.toFixed(1)} h
              </span>
            </div>
            <input
              id="sleep-slider"
              type="range"
              min={3}
              max={12}
              step={0.5}
              value={sleepHours}
              onChange={(e) => setSleepHours(Number(e.target.value))}
              className="w-full neo-range accent-mint"
            />
            <div className="flex justify-between font-label text-label-sm text-on-surface-variant">
              <span>3 h</span>
              <span>7–9 h ideal</span>
              <span>12 h</span>
            </div>
          </section>

          {/* 3. Sleep Quality */}
          <section className="p-6 rounded-xl neo-card flex flex-col gap-4">
            <h2 className="font-title text-title-md text-on-surface">
              How would you rate your sleep quality?
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(['Restless', 'Fair', 'Good', 'Deep'] as SleepQuality[]).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSleepQuality(opt)}
                  className={
                    sleepQuality === opt
                      ? 'p-3 rounded-md neo-lavender text-primary font-label text-label-sm text-center'
                      : 'p-3 rounded-md neo-btn text-on-surface-variant font-label text-label-sm text-center'
                  }
                >
                  {opt}
                </button>
              ))}
            </div>
          </section>

          {/* 4. Exercise Duration */}
          <section className="p-6 rounded-xl neo-card flex flex-col gap-4">
            <h2 className="font-title text-title-md text-on-surface">
              How long did you exercise today?
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(['None', '15m', '30m', '60m+'] as ExerciseDuration[]).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setExerciseDuration(opt)}
                  className={
                    exerciseDuration === opt
                      ? 'p-3 rounded-md neo-lavender text-primary font-metric text-metric-sm text-center'
                      : 'p-3 rounded-md neo-btn text-on-surface-variant font-metric text-metric-sm text-center'
                  }
                >
                  {opt}
                </button>
              ))}
            </div>
          </section>

          {/* 5. Physical Activity */}
          <section className="p-6 rounded-xl neo-card flex flex-col gap-4">
            <h2 className="font-title text-title-md text-on-surface">
              How physically active were you?
            </h2>
            <div className="grid grid-cols-3 gap-3">
              {(['Seated', 'Moderate', 'Very Active'] as ActivityLevel[]).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setActivityLevel(opt)}
                  className={
                    activityLevel === opt
                      ? 'p-3 rounded-md neo-lavender text-primary font-label text-label-sm text-center'
                      : 'p-3 rounded-md neo-btn text-on-surface-variant font-label text-label-sm text-center'
                  }
                >
                  {opt}
                </button>
              ))}
            </div>
          </section>

          {/* 6. Physical Energy */}
          <section className="p-6 rounded-xl neo-golden flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="energy-slider" className="font-title text-title-md text-on-surface">
                How energetic do you feel physically?
              </label>
              <span className="font-metric text-metric-lg text-on-tertiary-container tabular-nums shrink-0">
                {energyLevel} / 5
              </span>
            </div>
            <input
              id="energy-slider"
              type="range"
              min={1}
              max={5}
              step={1}
              value={energyLevel}
              onChange={(e) => setEnergyLevel(Number(e.target.value))}
              className="w-full neo-range accent-tertiary"
            />
            <div className="flex justify-between font-label text-label-sm text-on-surface-variant">
              <span>Depleted</span>
              <span>Balanced</span>
              <span>Vibrant</span>
            </div>
          </section>

          {/* 7. Time Outdoors & Meal Routine */}
          <section className="p-6 rounded-xl neo-card flex flex-col gap-4 lg:col-span-2">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <Sun className="w-4 h-4 text-golden" aria-hidden="true" />
                  <h2 className="font-title text-title-md text-on-surface">
                    Time spent outdoors today
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {[0, 15, 30, 60].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setOutdoorMinutes(mins)}
                      className={
                        outdoorMinutes === mins
                          ? 'px-4 py-2 rounded-full neo-lavender text-primary font-metric text-metric-sm'
                          : 'px-4 py-2 rounded-full neo-btn text-on-surface-variant font-metric text-metric-sm'
                      }
                    >
                      {mins === 0 ? 'None' : mins === 60 ? '60m+' : `${mins}m`}
                    </button>
                  ))}
                </div>
              </div>

              <label className="p-3.5 rounded-lg neo-inset flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={regularMeals}
                  onChange={(e) => setRegularMeals(e.target.checked)}
                  className="rounded bg-surface-container border-outline text-primary focus:ring-primary h-5 w-5"
                />
                <span className="font-body text-body-md text-on-surface">
                  Maintained regular, nourishing meals today
                </span>
              </label>
            </div>
          </section>
        </div>
      </div>

      <footer className="flex items-center justify-between pt-2 gap-4">
        <Link
          to="/dashboard"
          className="px-7 py-3.5 rounded-full neo-btn text-on-surface font-label text-label-lg"
        >
          Back
        </Link>
        <button
          type="button"
          onClick={handleSaveAndContinue}
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full neo-btn-primary text-on-primary font-label text-label-lg"
        >
          <span>Continue to Mood Check-in</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </footer>
    </main>
  );
};
