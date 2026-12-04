import React, { useState } from 'react';
import {
  ArrowLeft,
  BedDouble,
  BellOff,
  CheckCircle2,
  Footprints,
  Heart,
  Hourglass,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { useSoulSync } from '../context/SoulSyncContext';
import { HabitNudge } from '../types/soulsync';

function renderNudgeIcon(category: HabitNudge['category']) {
  switch (category) {
    case 'sleep':
      return <BedDouble className="w-5 h-5 text-sky" />;
    case 'movement':
      return <Footprints className="w-5 h-5 text-mint" />;
    case 'screen':
    case 'breaks':
      return <Hourglass className="w-5 h-5 text-on-tertiary-container" />;
    case 'evening':
      return <Heart className="w-5 h-5 text-on-error-container" />;
    default:
      return <Sparkles className="w-5 h-5 text-primary" />;
  }
}

export const NotificationsPage: React.FC = () => {
  const { state, dismissNudge, resetNudges, updatePrivacy, showToast } = useSoulSync();
  const [showPreview, setShowPreview] = useState(true);

  const visibleNudges = state.nudges.filter((n) => !n.dismissed);

  const toneIconBg = (tone: HabitNudge['tone']) => {
    switch (tone) {
      case 'mint':
        return 'neo-mint';
      case 'sky':
        return 'neo-sky';
      case 'golden':
        return 'neo-golden';
      case 'coral':
        return 'neo-coral';
      default:
        return 'neo-lavender';
    }
  };

  const toneBtnBg = (tone: HabitNudge['tone']) => {
    switch (tone) {
      case 'mint':
        return 'neo-mint text-mint';
      case 'sky':
        return 'neo-sky text-sky';
      case 'golden':
        return 'neo-golden text-on-tertiary-container';
      case 'coral':
        return 'neo-coral text-on-error-container';
      default:
        return 'neo-lavender text-primary';
    }
  };

  return (
    <AppShell>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full neo-btn text-on-surface font-label text-label-sm"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Dashboard</span>
          </Link>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Gentle Nudges &amp; Notifications
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={async () => {
              await updatePrivacy({
                gentleNudgesEnabled: !state.privacy.gentleNudgesEnabled,
              });
              showToast(
                state.privacy.gentleNudgesEnabled
                  ? 'Gentle reminders paused.'
                  : 'Gentle reminders enabled.',
                'lavender'
              );
            }}
            className="px-4 py-2 rounded-full neo-btn text-on-surface font-label text-label-sm"
          >
            {state.privacy.gentleNudgesEnabled ? 'Pause Reminders' : 'Enable Reminders'}
          </button>

          <button
            type="button"
            onClick={async () => {
              await resetNudges();
              setShowPreview(true);
              showToast('Refreshed gentle pattern nudges.', 'mint');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full neo-lavender text-primary font-label text-label-sm"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>
      </header>

      {!state.privacy.gentleNudgesEnabled && (
        <div className="p-4 rounded-xl neo-inset flex items-center gap-3">
          <BellOff className="w-5 h-5 text-on-surface-variant shrink-0" />
          <p className="font-body text-body-md text-on-surface-variant">
            Gentle reminders are currently paused in your preferences. You can still review them here anytime.
          </p>
        </div>
      )}

      {/* Live Pop-up Preview */}
      {showPreview && (
        <section className="p-5 rounded-xl neo-mint flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-full neo-card flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-mint" aria-hidden="true" />
            </div>
            <div>
              <span className="font-label text-label-sm text-mint">Live Pop-up Preview</span>
              <p className="font-body text-body-md text-on-surface">
                Take a moment to relax and reconnect with yourself. No single imperfect day defines your week.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowPreview(false)}
            aria-label="Dismiss preview"
            className="p-2 rounded-full neo-btn text-on-surface-variant"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* 2-Column Notification Grid */}
      {visibleNudges.length > 0 ? (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {visibleNudges.map((nudge) => (
            <article
              key={nudge.id}
              className="p-6 rounded-xl neo-card flex flex-col justify-between gap-4"
            >
              <header className="flex items-start gap-4">
                <div
                  className={`w-11 h-11 rounded-full ${toneIconBg(
                    nudge.tone
                  )} flex items-center justify-center shrink-0`}
                >
                  {renderNudgeIcon(nudge.category)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-title text-title-md text-on-surface">{nudge.title}</h2>
                    <span className="font-metric text-metric-sm text-on-surface-variant shrink-0">
                      {nudge.timeLabel}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant mt-1">
                    {nudge.message}
                  </p>
                </div>
              </header>

              <footer className="flex items-center justify-end gap-2.5">
                {nudge.actionRoute ? (
                  <>
                    <button
                      type="button"
                      onClick={() => dismissNudge(nudge.id)}
                      className="px-4 py-2 rounded-full neo-btn text-on-surface-variant font-label text-label-sm"
                    >
                      Dismiss
                    </button>
                    <Link
                      to={nudge.actionRoute}
                      className={`px-4 py-2 rounded-full font-label text-label-sm ${toneBtnBg(
                        nudge.tone
                      )}`}
                    >
                      {nudge.actionLabel ?? 'Open'}
                    </Link>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={async () => {
                      await dismissNudge(nudge.id, true);
                      showToast('Small wins celebrated!', 'mint');
                    }}
                    className={`px-4 py-2 rounded-full font-label text-label-sm ${toneBtnBg(
                      nudge.tone
                    )}`}
                  >
                    {nudge.actionLabel ?? 'Got it'}
                  </button>
                )}
              </footer>
            </article>
          ))}
        </section>
      ) : (
        <section className="p-10 rounded-xl neo-card flex flex-col items-center text-center gap-4">
          <div className="w-14 h-14 rounded-full neo-mint flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7 text-mint" />
          </div>
          <h2 className="font-headline text-headline-md text-on-surface">All caught up</h2>
          <p className="font-body text-body-md text-on-surface-variant max-w-md">
            You have reviewed all your gentle nudges for now. Soul Sync only surfaces reminders when helpful patterns emerge.
          </p>
          <button
            type="button"
            onClick={resetNudges}
            className="px-6 py-2.5 rounded-full neo-lavender text-primary font-label text-label-sm"
          >
            Show Sample Nudges Again
          </button>
        </section>
      )}
    </AppShell>
  );
};
