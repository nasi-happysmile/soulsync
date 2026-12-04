import React, { useState } from 'react';
import {
  BadgeCheck,
  BookOpen,
  ChevronRight,
  Download,
  Flag,
  History,
  RotateCcw,
  Shield,
  Trash2,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { useSoulSync } from '../context/SoulSyncContext';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'SS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const ProfileSettingsPage: React.FC = () => {
  const {
    state,
    streak,
    updatePrivacy,
    applyRetentionPolicy,
    deleteAccountAndReset,
    restoreDemoData,
    showToast,
  } = useSoulSync();
  const navigate = useNavigate();
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);

  const initials = getInitials(state.user.fullName);
  const journalCount = state.checkins.filter(
    (c) => c.mental.journalEntry?.trim() || c.mental.specialEvent?.trim()
  ).length;

  const handleExportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      user: state.user,
      privacy: state.privacy,
      checkins: state.checkins,
      monthlySummaries: state.monthlySummaries,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `soulsync-personal-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Personal Soul Sync data exported as JSON.', 'mint');
  };

  const handleApplyRetention = async () => {
    const pruned = await applyRetentionPolicy();
    if (pruned > 0) {
      showToast(`Retention policy applied: archived ${pruned} older daily record(s).`, 'sky');
    } else {
      showToast('All daily records are within your chosen retention window.', 'lavender');
    }
  };

  const handleDeleteAccount = async () => {
    await deleteAccountAndReset();
    setConfirmDeleteAccount(false);
    showToast('Account data cleared.', 'coral');
    navigate('/');
  };

  return (
    <AppShell showLogoutInSidebar>
      <header className="flex flex-wrap items-center justify-between gap-5">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-full neo-mint flex items-center justify-center shrink-0">
            <span className="font-headline text-headline-md text-mint">{initials}</span>
          </div>
          <div>
            <h1 className="font-headline text-headline-lg text-on-surface">
              {state.user.fullName}
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              {state.user.occupation} · Sleep goal {state.user.sleepGoalHours}h ·{' '}
              {state.user.waterGoalLiters.toFixed(1)} L water
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleExportData}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full neo-btn text-primary font-label text-label-sm"
        >
          <Download className="w-4 h-4" />
          <span>Export My Data</span>
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left Column: Account & History Links */}
        <div className="flex flex-col gap-6">
          <section className="rounded-xl neo-card divide-y divide-outline-variant overflow-hidden">
            <Link
              to="/onboarding?edit=true"
              className="p-5 flex items-center justify-between hover:bg-surface-container-high transition-colors"
            >
              <div className="flex items-center gap-3">
                <BadgeCheck className="w-5 h-5 text-primary" aria-hidden="true" />
                <span className="font-title text-title-md text-on-surface">
                  Personal Information
                </span>
              </div>
              <ChevronRight className="w-5 h-5 text-on-surface-variant" aria-hidden="true" />
            </Link>

            <Link
              to="/onboarding?edit=true"
              className="p-5 flex items-center justify-between hover:bg-surface-container-high transition-colors"
            >
              <div className="flex items-center gap-3">
                <Flag className="w-5 h-5 text-mint" aria-hidden="true" />
                <span className="font-title text-title-md text-on-surface">Wellness Goals</span>
              </div>
              <span className="font-label text-label-sm text-primary">
                {state.user.wellnessGoals.length} active
              </span>
            </Link>
          </section>

          <section className="rounded-xl neo-card divide-y divide-outline-variant overflow-hidden">
            <Link
              to="/journal"
              className="p-5 flex items-center justify-between hover:bg-surface-container-high transition-colors"
            >
              <div className="flex items-center gap-3">
                <BookOpen className="w-5 h-5 text-golden" aria-hidden="true" />
                <div>
                  <p className="font-title text-title-md text-on-surface">Journal History</p>
                  <p className="font-body text-label-sm text-on-surface-variant">
                    {journalCount} private entries
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-on-surface-variant" aria-hidden="true" />
            </Link>

            <Link
              to="/timeline"
              className="p-5 flex items-center justify-between hover:bg-surface-container-high transition-colors"
            >
              <div className="flex items-center gap-3">
                <History className="w-5 h-5 text-sky" aria-hidden="true" />
                <div>
                  <p className="font-title text-title-md text-on-surface">
                    Personal Growth &amp; Check-in History
                  </p>
                  <p className="font-body text-label-sm text-on-surface-variant">
                    {streak}-day streak · {state.checkins.length} logged days
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-on-surface-variant" aria-hidden="true" />
            </Link>
          </section>

          {/* Data Retention & Account Controls (Section 4.7) */}
          <section className="p-6 rounded-xl neo-card flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              <h2 className="font-title text-title-lg text-on-surface">
                Data Retention &amp; Account Control
              </h2>
            </div>

            <p className="font-body text-body-md text-on-surface-variant">
              Your emotional logs and habits belong to you. Monthly summaries remain safely stored before any older daily check-ins are pruned.
            </p>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">
                Detailed daily check-in retention window
              </span>
              <select
                value={state.privacy.dailyRetentionDays}
                onChange={async (e) => {
                  const val = Number(e.target.value) as 30 | 90 | 365 | 0;
                  await updatePrivacy({ dailyRetentionDays: val });
                  showToast('Data retention preference saved.', 'lavender');
                }}
                className="w-full px-3.5 py-2.5 rounded-md neo-inset text-on-surface font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <option value={30}>Keep detailed daily logs for 30 days</option>
                <option value={90}>Keep detailed daily logs for 90 days</option>
                <option value={365}>Keep detailed daily logs for 1 year</option>
                <option value={0}>Keep detailed daily logs indefinitely</option>
              </select>
            </label>

            <label className="p-3.5 rounded-lg neo-inset flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <p className="font-body text-body-md text-on-surface">
                  Retain Monthly Summaries
                </p>
                <p className="font-body text-label-sm text-on-surface-variant">
                  Always summarize older records before cleanup
                </p>
              </div>
              <input
                type="checkbox"
                checked={state.privacy.keepMonthlySummariesIndefinitely}
                onChange={async (e) => {
                  await updatePrivacy({ keepMonthlySummariesIndefinitely: e.target.checked });
                  showToast('Summary retention preference updated.', 'lavender');
                }}
                className="rounded bg-surface-container border-outline text-primary focus:ring-primary h-5 w-5"
              />
            </label>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleApplyRetention}
                className="px-4 py-2 rounded-full neo-btn text-primary font-label text-label-sm"
              >
                Run Retention Check
              </button>
              <button
                type="button"
                onClick={async () => {
                  await restoreDemoData();
                  showToast('Demo sample dataset restored.', 'mint');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full neo-btn text-on-surface-variant font-label text-label-sm"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore Demo Data</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteAccount(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full neo-coral text-on-error-container font-label text-label-sm"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Account</span>
              </button>
            </div>
          </section>
        </div>

        {/* Right Column: Preferences & Privacy */}
        <section className="p-6 rounded-xl neo-card flex flex-col gap-5">
          <h2 className="font-title text-title-lg text-on-surface">Preferences &amp; Privacy</h2>

          <label className="p-3.5 rounded-lg neo-inset flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="font-body text-body-md text-on-surface">Gentle Daily Nudges</p>
              <p className="font-body text-label-sm text-on-surface-variant">
                Supportive check-in and break reminders
              </p>
            </div>
            <input
              type="checkbox"
              checked={state.privacy.gentleNudgesEnabled}
              onChange={async (e) => {
                await updatePrivacy({ gentleNudgesEnabled: e.target.checked });
                showToast('Nudge preference updated.', 'lavender');
              }}
              className="rounded bg-surface-container border-outline text-primary focus:ring-primary h-5 w-5"
            />
          </label>

          <label className="p-3.5 rounded-lg neo-inset flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="font-body text-body-md text-on-surface">Weekly Report Summary</p>
              <p className="font-body text-label-sm text-on-surface-variant">
                Generate 7-day insights every Sunday
              </p>
            </div>
            <input
              type="checkbox"
              checked={state.privacy.weeklySummaryEnabled}
              onChange={async (e) => {
                await updatePrivacy({ weeklySummaryEnabled: e.target.checked });
                showToast('Weekly report preference updated.', 'lavender');
              }}
              className="rounded bg-surface-container border-outline text-primary focus:ring-primary h-5 w-5"
            />
          </label>

          <label className="p-3.5 rounded-lg neo-inset flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="font-body text-body-md text-on-surface">
                On-Device Journal Encryption
              </p>
              <p className="font-body text-label-sm text-on-surface-variant">
                Keep reflections private to your account
              </p>
            </div>
            <input
              type="checkbox"
              checked={state.privacy.journalEncryptionEnabled}
              onChange={async (e) => {
                await updatePrivacy({ journalEncryptionEnabled: e.target.checked });
                showToast('Privacy setting updated.', 'lavender');
              }}
              className="rounded bg-surface-container border-outline text-primary focus:ring-primary h-5 w-5"
            />
          </label>

          <div className="p-4 rounded-xl neo-lavender flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-primary">How Your Data Is Used</span>
            <p className="font-body text-body-md text-on-surface">
              Soul Sync uses your check-ins strictly to surface personal patterns, goodnight reflections, and weekly visual reports. It does not diagnose, treat, or replace professional mental-health care.
            </p>
          </div>
        </section>
      </div>

      {/* Delete Account Modal */}
      {confirmDeleteAccount && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-on-surface/30 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md p-6 rounded-xl neo-card flex flex-col gap-4">
            <h2 className="font-headline text-headline-md text-on-surface">
              Delete Soul Sync Account?
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              This will permanently remove your local profile, check-in records, and journal entries. You can export your JSON backup first if you wish.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteAccount(false)}
                className="px-5 py-2.5 rounded-full neo-btn text-on-surface font-label text-label-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                className="px-5 py-2.5 rounded-full neo-coral text-on-error-container font-label text-label-sm"
              >
                Yes, Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
