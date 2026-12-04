import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckinProgressHeader } from '../components/CheckinProgressHeader';
import { useSoulSync } from '../context/SoulSyncContext';
import { formatHoursMinutes } from '../services/analysisEngine';
import { SocialInteractionLevel } from '../types/soulsync';

export const DailyLifestylePage: React.FC = () => {
  const { todayCheckin, saveLifestyleCheckin, showToast } = useSoulSync();
  const navigate = useNavigate();

  const [totalScreenHours, setTotalScreenHours] = useState<number>(
    todayCheckin.lifestyle.totalScreenHours
  );
  const [workScreenHours, setWorkScreenHours] = useState<number>(
    todayCheckin.lifestyle.workScreenHours
  );
  const [personalScreenHours, setPersonalScreenHours] = useState<number>(
    todayCheckin.lifestyle.personalScreenHours
  );
  const [socialMediaHours, setSocialMediaHours] = useState<number>(
    todayCheckin.lifestyle.socialMediaHours
  );
  const [entertainmentHours, setEntertainmentHours] = useState<number>(
    todayCheckin.lifestyle.entertainmentHours
  );
  const [studyHours, setStudyHours] = useState<number>(todayCheckin.lifestyle.studyHours);
  const [workingHours, setWorkingHours] = useState<number>(todayCheckin.lifestyle.workingHours);
  const [breakMinutes, setBreakMinutes] = useState<number>(todayCheckin.lifestyle.breakMinutes);
  const [hobbyHours, setHobbyHours] = useState<number>(todayCheckin.lifestyle.hobbyHours);
  const [socialInteraction, setSocialInteraction] = useState<SocialInteractionLevel>(
    todayCheckin.lifestyle.socialInteraction
  );
  const [enjoyableActivity, setEnjoyableActivity] = useState<string>(
    todayCheckin.lifestyle.enjoyableActivity ?? ''
  );

  const totalFocus = studyHours + workingHours;
  const feedbackMessage =
    breakMinutes >= 40
      ? 'Balanced focus-to-break ratio today. Completing this step unlocks your daily Soul Sync analysis.'
      : totalFocus >= 6
      ? 'You put in deep study or work hours today. A gentle evening break can help you decompress.'
      : 'Logging your daily flow helps highlight calm patterns across your week.';

  const handleComplete = async () => {
    await saveLifestyleCheckin({
      totalScreenHours,
      workScreenHours,
      personalScreenHours,
      socialMediaHours,
      entertainmentHours,
      studyHours,
      workingHours,
      breakMinutes,
      hobbyHours,
      socialInteraction,
      enjoyableActivity: enjoyableActivity.trim() || undefined,
    });
    showToast('Daily check-in complete! Your evening reflection is ready.', 'mint');
    navigate('/analysis');
  };

  return (
    <main className="min-h-screen w-full max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-10 flex flex-col justify-between gap-8">
      <div className="flex flex-col gap-6">
        <CheckinProgressHeader
          backTo="/checkin/reflection"
          backLabel="Mood Reflection"
          badgeText="3 of 3 · Daily Lifestyle"
          badgeClass="neo-sky text-sky"
          progressPercent={100}
          progressBarClass="bg-sky"
          title="Screen time & daily flow"
          subtitle="Log how your digital, focus, break, and social hours balanced out today."
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Screen Time Card */}
          <section className="p-6 rounded-xl neo-card flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-lg text-on-surface">Screen Time</h2>
              <span className="font-metric text-metric-lg text-sky tabular-nums">
                {totalScreenHours.toFixed(1)} h
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex justify-between">
                <label htmlFor="st-total" className="font-body text-body-md text-on-surface-variant">
                  Total screen time
                </label>
                <span className="font-metric text-metric-sm text-on-surface tabular-nums">
                  {formatHoursMinutes(totalScreenHours)}
                </span>
              </div>
              <input
                id="st-total"
                type="range"
                min={0}
                max={14}
                step={0.5}
                value={totalScreenHours}
                onChange={(e) => setTotalScreenHours(Number(e.target.value))}
                className="w-full neo-range accent-sky"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Work-related (hrs)
                </span>
                <input
                  type="number"
                  step={0.5}
                  min={0}
                  max={16}
                  value={workScreenHours}
                  onChange={(e) => setWorkScreenHours(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-md neo-inset text-on-surface font-metric text-metric-sm tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Personal (hrs)
                </span>
                <input
                  type="number"
                  step={0.5}
                  min={0}
                  max={16}
                  value={personalScreenHours}
                  onChange={(e) => setPersonalScreenHours(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-md neo-inset text-on-surface font-metric text-metric-sm tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Social media (hrs)
                </span>
                <input
                  type="number"
                  step={0.5}
                  min={0}
                  max={16}
                  value={socialMediaHours}
                  onChange={(e) => setSocialMediaHours(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-md neo-inset text-on-surface font-metric text-metric-sm tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Entertainment (hrs)
                </span>
                <input
                  type="number"
                  step={0.5}
                  min={0}
                  max={16}
                  value={entertainmentHours}
                  onChange={(e) => setEntertainmentHours(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-md neo-inset text-on-surface font-metric text-metric-sm tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
            </div>
          </section>

          {/* Productivity & Rest Card */}
          <section className="p-6 rounded-xl neo-card flex flex-col justify-between gap-5">
            <h2 className="font-title text-title-lg text-on-surface">Productivity &amp; Rest</h2>
            <div className="grid grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Study hours
                </span>
                <input
                  type="number"
                  step={0.5}
                  min={0}
                  max={16}
                  value={studyHours}
                  onChange={(e) => setStudyHours(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-md neo-inset text-on-surface font-metric text-metric-sm tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Working hours
                </span>
                <input
                  type="number"
                  step={0.5}
                  min={0}
                  max={16}
                  value={workingHours}
                  onChange={(e) => setWorkingHours(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-md neo-inset text-on-surface font-metric text-metric-sm tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Break duration (min)
                </span>
                <input
                  type="number"
                  step={5}
                  min={0}
                  max={240}
                  value={breakMinutes}
                  onChange={(e) => setBreakMinutes(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-md neo-inset text-on-surface font-metric text-metric-sm tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Personal &amp; hobby (hrs)
                </span>
                <input
                  type="number"
                  step={0.5}
                  min={0}
                  max={12}
                  value={hobbyHours}
                  onChange={(e) => setHobbyHours(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-md neo-inset text-on-surface font-metric text-metric-sm tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">
                Social interaction
              </span>
              <div className="grid grid-cols-3 gap-2.5">
                {(['Quiet / Solo', 'Light', 'Meaningful'] as SocialInteractionLevel[]).map(
                  (lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setSocialInteraction(lvl)}
                      className={
                        socialInteraction === lvl
                          ? 'p-2.5 rounded-md neo-lavender text-primary font-label text-label-sm text-center'
                          : 'p-2.5 rounded-md neo-btn text-on-surface-variant font-label text-label-sm text-center'
                      }
                    >
                      {lvl}
                    </button>
                  )
                )}
              </div>
            </div>

            <input
              type="text"
              value={enjoyableActivity}
              onChange={(e) => setEnjoyableActivity(e.target.value)}
              placeholder="Enjoyable activity today (optional, e.g. reading, music)"
              className="w-full px-3.5 py-2.5 rounded-md neo-inset text-on-surface placeholder-on-surface-variant font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />

            <div className="p-4 rounded-lg neo-mint">
              <p className="font-body text-body-md text-on-surface">{feedbackMessage}</p>
            </div>
          </section>
        </div>
      </div>

      <footer className="flex items-center justify-between gap-4">
        <Link
          to="/dashboard"
          className="px-7 py-3.5 rounded-full neo-btn text-on-surface font-label text-label-lg"
        >
          Back
        </Link>
        <button
          type="button"
          onClick={handleComplete}
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full neo-btn-primary text-on-primary font-label text-label-lg"
        >
          <span>View Daily Analysis</span>
          <Sparkles className="w-4 h-4" aria-hidden="true" />
        </button>
      </footer>
    </main>
  );
};
