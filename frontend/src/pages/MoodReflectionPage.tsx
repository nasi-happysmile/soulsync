import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, RefreshCw, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useSoulSync } from '../context/SoulSyncContext';
import { EMOTIONAL_TRIGGERS, getEmotionQuadrant, REFLECTION_PROMPTS } from '../data/emotions';

export const MoodReflectionPage: React.FC = () => {
  const { todayCheckin, saveMentalCheckin, showToast } = useSoulSync();
  const navigate = useNavigate();

  const emotions =
    todayCheckin.mental.emotions.length > 0 ? todayCheckin.mental.emotions : ['Calm', 'Curious'];

  const [intensity, setIntensity] = useState<number>(todayCheckin.mental.intensity || 3);
  const [triggers, setTriggers] = useState<string[]>(todayCheckin.mental.triggers || []);
  const [customTrigger, setCustomTrigger] = useState(todayCheckin.mental.customTrigger ?? '');
  const [promptIndex, setPromptIndex] = useState<number>(() => {
    const idx = REFLECTION_PROMPTS.indexOf(todayCheckin.mental.reflectionPrompt ?? '');
    return idx >= 0 ? idx : 0;
  });
  const [journalEntry, setJournalEntry] = useState(todayCheckin.mental.journalEntry ?? '');
  const [specialEvent, setSpecialEvent] = useState(todayCheckin.mental.specialEvent ?? '');

  const toggleTrigger = (item: string) => {
    setTriggers((prev) =>
      prev.includes(item) ? prev.filter((t) => t !== item) : [...prev, item]
    );
  };

  const cyclePrompt = () => {
    setPromptIndex((prev) => (prev + 1) % REFLECTION_PROMPTS.length);
  };

  const handleSave = async () => {
    await saveMentalCheckin(
      {
        emotions,
        intensity,
        triggers,
        customTrigger: customTrigger.trim() || undefined,
        reflectionPrompt: REFLECTION_PROMPTS[promptIndex],
        journalEntry: journalEntry.trim(),
        specialEvent: specialEvent.trim() || undefined,
      },
      true
    );
    showToast('Mood & reflection saved.', 'lavender');
    navigate('/checkin/lifestyle');
  };

  return (
    <main className="min-h-screen w-full max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-10 flex flex-col justify-between gap-8">
      <div className="flex flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/checkin/bubbles"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full neo-btn text-on-surface font-label text-label-sm"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Bubbles</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {emotions.map((em) => {
              const q = getEmotionQuadrant(em);
              const chipStyle =
                q === 'green'
                  ? 'neo-mint text-mint'
                  : q === 'yellow'
                  ? 'neo-golden text-on-tertiary-container'
                  : q === 'blue'
                  ? 'neo-sky text-sky'
                  : 'neo-coral text-on-error-container';
              return (
                <span key={em} className={`px-4 py-1.5 rounded-full font-label text-label-sm ${chipStyle}`}>
                  {em}
                </span>
              );
            })}
          </div>

          <span className="px-4 py-1.5 rounded-full neo-lavender text-primary font-label text-label-sm">
            2 of 3 · Reflection
          </span>
        </header>

        <h1 className="font-headline text-headline-lg text-on-surface">Reflect on this moment</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <div className="flex flex-col gap-6">
            {/* Intensity Slider */}
            <section className="p-6 rounded-xl neo-mint flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <label htmlFor="intensity-slider" className="font-title text-title-md text-on-surface">
                  How strongly are you experiencing these emotions?
                </label>
                <span className="font-metric text-metric-lg text-mint tabular-nums shrink-0">
                  {intensity} / 5
                </span>
              </div>
              <input
                id="intensity-slider"
                type="range"
                min={1}
                max={5}
                step={1}
                value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                className="w-full neo-range accent-mint"
              />
              <div className="flex justify-between font-label text-label-sm text-on-surface-variant">
                <span>Subtle</span>
                <span>Moderate</span>
                <span>Intense</span>
              </div>
            </section>

            {/* Triggers & Influences */}
            <section className="p-6 rounded-xl neo-card flex flex-col gap-4 flex-1">
              <div>
                <h2 className="font-title text-title-md text-on-surface">
                  What influenced your mood today?
                </h2>
                <p className="font-label text-label-sm text-on-surface-variant">
                  Optional · Select any triggers or contexts that apply
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {EMOTIONAL_TRIGGERS.map((trigger) => {
                  const active = triggers.includes(trigger);
                  return (
                    <button
                      key={trigger}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleTrigger(trigger)}
                      className={
                        active
                          ? 'px-4 py-2 rounded-full neo-lavender text-primary font-label text-label-sm'
                          : 'px-4 py-2 rounded-full neo-btn text-on-surface-variant font-label text-label-sm'
                      }
                    >
                      {trigger}
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                value={customTrigger}
                onChange={(e) => setCustomTrigger(e.target.value)}
                placeholder="Optional custom note about what influenced today..."
                className="w-full px-4 py-2.5 rounded-md neo-inset text-on-surface placeholder-on-surface-variant font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </section>
          </div>

          {/* Journal Prompt & Entry */}
          <section className="p-6 rounded-xl neo-card flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-label text-label-sm text-primary inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Daily Reflection Prompt</span>
                </span>
                <label htmlFor="journal-box" className="block font-title text-title-md text-on-surface mt-1">
                  {REFLECTION_PROMPTS[promptIndex]}
                </label>
              </div>
              <button
                type="button"
                onClick={cyclePrompt}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full neo-btn text-primary font-label text-label-sm shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Swap</span>
              </button>
            </div>

            <p className="font-label text-label-sm text-on-surface-variant">
              Optional · Kept private in your journal history
            </p>

            <textarea
              id="journal-box"
              rows={7}
              value={journalEntry}
              onChange={(e) => setJournalEntry(e.target.value)}
              placeholder="Write freely, record a small win, or skip this step..."
              className="w-full flex-1 p-4 rounded-md neo-inset text-on-surface placeholder-on-surface-variant font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">
                Special event or milestone (optional)
              </span>
              <input
                type="text"
                value={specialEvent}
                onChange={(e) => setSpecialEvent(e.target.value)}
                placeholder="e.g., Finished project presentation, coffee with a friend"
                className="w-full px-3.5 py-2.5 rounded-md neo-inset text-on-surface placeholder-on-surface-variant font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </label>
          </section>
        </div>
      </div>

      <footer className="flex items-center justify-between gap-4">
        <Link
          to="/checkin/bubbles"
          className="px-7 py-3.5 rounded-full neo-btn text-on-surface font-label text-label-lg"
        >
          Back
        </Link>
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full neo-btn-primary text-on-primary font-label text-label-lg"
        >
          <span>Save &amp; Continue to Lifestyle</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </footer>
    </main>
  );
};
