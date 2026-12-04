import React, { useMemo, useState } from 'react';
import { BookOpen, Edit3, Plus, Search, Sparkles, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { useSoulSync } from '../context/SoulSyncContext';
import { getEmotionQuadrant } from '../data/emotions';
import { formatHoursMinutes } from '../services/analysisEngine';
import { DailyCheckin, MoodQuadrant } from '../types/soulsync';

export const JournalHistoryPage: React.FC = () => {
  const { state, updateJournalEntry, deleteCheckin, showToast } = useSoulSync();

  const [search, setSearch] = useState('');
  const [quadFilter, setQuadFilter] = useState<'all' | MoodQuadrant>('all');
  const [notesOnly, setNotesOnly] = useState(false);

  const [editingEntry, setEditingEntry] = useState<DailyCheckin | null>(null);
  const [editText, setEditText] = useState('');
  const [editEvent, setEditEvent] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<DailyCheckin | null>(null);

  const filtered = useMemo(() => {
    return [...state.checkins]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((c) => {
        if (notesOnly && !c.mental.journalEntry?.trim() && !c.mental.specialEvent?.trim()) {
          return false;
        }
        if (quadFilter !== 'all') {
          const matchesQ =
            c.mental.quadrant === quadFilter ||
            c.mental.emotions.some((e) => getEmotionQuadrant(e) === quadFilter);
          if (!matchesQ) return false;
        }
        if (search.trim()) {
          const q = search.trim().toLowerCase();
          const haystack = [
            c.date,
            ...c.mental.emotions,
            ...c.mental.triggers,
            c.mental.journalEntry ?? '',
            c.mental.specialEvent ?? '',
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      });
  }, [state.checkins, search, quadFilter, notesOnly]);

  const openEditor = (entry: DailyCheckin) => {
    setEditingEntry(entry);
    setEditText(entry.mental.journalEntry ?? '');
    setEditEvent(entry.mental.specialEvent ?? '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEntry) return;
    await updateJournalEntry(editingEntry.id, editText.trim(), editEvent.trim());
    setEditingEntry(null);
    showToast('Reflection entry updated.', 'mint');
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteCheckin(deleteTarget.id);
    setDeleteTarget(null);
    showToast('Record deleted from your private history.', 'lavender');
  };

  return (
    <AppShell>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-label text-label-sm text-primary">
            Private Reflections · {state.checkins.length} Records
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Journal &amp; Check-in History
          </h1>
        </div>
        <Link
          to="/checkin/reflection"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full neo-btn-primary text-on-primary font-label text-label-sm self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Write Today&apos;s Reflection</span>
        </Link>
      </header>

      {/* Filters */}
      <section className="p-5 rounded-xl neo-card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reflections, emotions, or triggers..."
            className="w-full pl-11 pr-4 py-2.5 rounded-full neo-inset text-on-surface placeholder-on-surface-variant font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'green', label: 'Calm / Mint' },
              { id: 'yellow', label: 'Energized / Gold' },
              { id: 'blue', label: 'Low / Sky' },
              { id: 'red', label: 'Stressed / Rose' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setQuadFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-full font-label text-label-sm ${
                quadFilter === tab.id
                  ? 'neo-lavender text-primary'
                  : 'neo-btn text-on-surface-variant'
              }`}
            >
              {tab.label}
            </button>
          ))}

          <label className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full neo-inset cursor-pointer">
            <input
              type="checkbox"
              checked={notesOnly}
              onChange={(e) => setNotesOnly(e.target.checked)}
              className="rounded text-primary focus:ring-primary h-4 w-4"
            />
            <span className="font-label text-label-sm text-on-surface">With notes</span>
          </label>
        </div>
      </section>

      {/* Entries List */}
      {filtered.length > 0 ? (
        <section className="flex flex-col gap-4">
          {filtered.map((entry) => {
            const dateLabel = new Date(`${entry.date}T12:00:00`).toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });

            return (
              <article key={entry.id} className="p-6 rounded-xl neo-card flex flex-col gap-3">
                <header className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-title text-title-md text-on-surface">{dateLabel}</span>
                      {entry.mental.specialEvent && (
                        <span className="px-3 py-0.5 rounded-full neo-golden text-on-tertiary-container font-label text-label-sm inline-flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          {entry.mental.specialEvent}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      {entry.mental.emotions.map((em) => {
                        const q = getEmotionQuadrant(em);
                        const cls =
                          q === 'green'
                            ? 'neo-mint text-mint'
                            : q === 'yellow'
                            ? 'neo-golden text-on-tertiary-container'
                            : q === 'blue'
                            ? 'neo-sky text-sky'
                            : 'neo-coral text-on-error-container';
                        return (
                          <span
                            key={em}
                            className={`px-3 py-0.5 rounded-full font-label text-label-sm ${cls}`}
                          >
                            {em}
                          </span>
                        );
                      })}
                      <span className="font-metric text-metric-sm text-on-surface-variant">
                        Intensity {entry.mental.intensity}/5
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/analysis?date=${entry.date}`}
                      className="px-3.5 py-1.5 rounded-full neo-btn text-primary font-label text-label-sm"
                    >
                      Analysis
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEditor(entry)}
                      aria-label={`Edit reflection for ${entry.date}`}
                      className="p-2 rounded-full neo-btn text-on-surface-variant hover:text-primary"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(entry)}
                      aria-label={`Delete record for ${entry.date}`}
                      className="p-2 rounded-full neo-btn text-on-surface-variant hover:text-coral"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </header>

                {entry.mental.journalEntry ? (
                  <p className="font-body text-body-md text-on-surface p-4 rounded-lg neo-inset">
                    {entry.mental.journalEntry}
                  </p>
                ) : (
                  <p className="font-body text-body-md text-on-surface-variant italic">
                    No written reflection logged for this day.
                  </p>
                )}

                <footer className="flex flex-wrap items-center gap-3 text-label-sm font-metric text-on-surface-variant">
                  <span>Sleep: {formatHoursMinutes(entry.physical.sleepHours)}</span>
                  <span>·</span>
                  <span>Water: {entry.physical.waterLiters.toFixed(1)} L</span>
                  <span>·</span>
                  <span>Screen: {formatHoursMinutes(entry.lifestyle.totalScreenHours)}</span>
                  {entry.mental.triggers.length > 0 && (
                    <>
                      <span>·</span>
                      <span className="font-body">
                        Influences: {entry.mental.triggers.join(', ')}
                      </span>
                    </>
                  )}
                </footer>
              </article>
            );
          })}
        </section>
      ) : (
        <section className="p-10 rounded-xl neo-card flex flex-col items-center text-center gap-3">
          <BookOpen className="w-8 h-8 text-primary" />
          <h2 className="font-headline text-headline-md text-on-surface">
            No matching journal entries
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Try clearing your search or filter to see all saved check-ins.
          </p>
        </section>
      )}

      {/* Edit Reflection Modal */}
      {editingEntry && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-on-surface/30 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-lg p-6 rounded-xl neo-card flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-on-surface">
                Edit Reflection ({editingEntry.date})
              </h2>
              <button
                type="button"
                onClick={() => setEditingEntry(null)}
                className="p-2 rounded-full neo-btn text-on-surface-variant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">
                Journal Reflection
              </span>
              <textarea
                rows={5}
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="w-full p-3.5 rounded-md neo-inset text-on-surface font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">
                Special Event (optional)
              </span>
              <input
                type="text"
                value={editEvent}
                onChange={(e) => setEditEvent(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-md neo-inset text-on-surface font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </label>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingEntry(null)}
                className="px-5 py-2.5 rounded-full neo-btn text-on-surface font-label text-label-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full neo-btn-primary text-on-primary font-label text-label-sm"
              >
                Save Reflection
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-on-surface/30 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md p-6 rounded-xl neo-card flex flex-col gap-4">
            <h2 className="font-headline text-headline-md text-on-surface">
              Delete this check-in record?
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              This permanently removes your {deleteTarget.date} emotional, physical, and journal entry from your local Soul Sync records.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-5 py-2.5 rounded-full neo-btn text-on-surface font-label text-label-sm"
              >
                Keep Record
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-5 py-2.5 rounded-full neo-coral text-on-error-container font-label text-label-sm"
              >
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
