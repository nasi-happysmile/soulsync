import React, { useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckinProgressHeader } from '../components/CheckinProgressHeader';
import { useSoulSync } from '../context/SoulSyncContext';
import { WELLNESS_GOAL_OPTIONS } from '../data/emotions';
import { OccupationType } from '../types/soulsync';

export const PersonalInfoSetupPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const isEditing = searchParams.get('edit') === 'true';

  const { state, updateProfile, showToast } = useSoulSync();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(state.user.fullName);
  const [age, setAge] = useState<string>(state.user.age ? String(state.user.age) : '24');
  const [gender, setGender] = useState(state.user.gender ?? 'Woman');
  const [heightCm, setHeightCm] = useState<string>(
    state.user.heightCm ? String(state.user.heightCm) : ''
  );
  const [weightKg, setWeightKg] = useState<string>(
    state.user.weightKg ? String(state.user.weightKg) : ''
  );
  const [healthConditions, setHealthConditions] = useState(state.user.healthConditions ?? '');
  const [occupation, setOccupation] = useState<OccupationType>(state.user.occupation);
  const [dietaryPreference, setDietaryPreference] = useState(state.user.dietaryPreference);
  const [typicalBedtime, setTypicalBedtime] = useState(state.user.typicalBedtime);
  const [typicalWakeTime, setTypicalWakeTime] = useState(state.user.typicalWakeTime);
  const [sleepGoalHours, setSleepGoalHours] = useState<string>(String(state.user.sleepGoalHours));
  const [waterGoalLiters, setWaterGoalLiters] = useState<string>(String(state.user.waterGoalLiters));
  const [goals, setGoals] = useState<string[]>(state.user.wellnessGoals);
  const [customGoal, setCustomGoal] = useState('');
  const [consent, setConsent] = useState(state.user.consentAccepted);
  const [error, setError] = useState<string | null>(null);

  const toggleGoal = (goal: string) => {
    setGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  };

  const addCustomGoal = () => {
    const trimmed = customGoal.trim();
    if (!trimmed) return;
    if (!goals.includes(trimmed)) {
      setGoals((prev) => [...prev, trimmed]);
    }
    setCustomGoal('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      setError('Please accept the privacy consent to store your personal wellness logs.');
      return;
    }
    setError(null);

    await updateProfile(
      {
        fullName: fullName.trim() || state.user.fullName,
        age: age ? Number(age) : undefined,
        gender,
        heightCm: heightCm ? Number(heightCm) : undefined,
        weightKg: weightKg ? Number(weightKg) : undefined,
        healthConditions: healthConditions.trim(),
        occupation,
        dietaryPreference,
        typicalBedtime,
        typicalWakeTime,
        sleepGoalHours: Number(sleepGoalHours) || 8,
        waterGoalLiters: Number(waterGoalLiters) || 2.0,
        wellnessGoals: goals,
        consentAccepted: consent,
      },
      true
    );

    if (isEditing) {
      showToast('Personal baseline and goals updated.', 'mint');
      navigate('/profile');
    } else {
      navigate('/welcome');
    }
  };

  const allGoalChoices = Array.from(new Set([...WELLNESS_GOAL_OPTIONS, ...goals]));

  return (
    <main className="min-h-screen w-full max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-10 flex flex-col gap-8">
      <CheckinProgressHeader
        backTo={isEditing ? '/profile' : '/auth'}
        backLabel={isEditing ? 'Profile' : 'Back'}
        badgeText={isEditing ? 'Edit Personal Baseline' : 'Step 2 of 3 · Personal Baseline'}
        progressPercent={isEditing ? 100 : 66}
        title="Tailor your personal baseline"
        subtitle="Share what feels comfortable. Optional fields can be skipped or updated anytime."
        rightSlot={
          <button
            type="button"
            onClick={() => navigate(isEditing ? '/profile' : '/welcome')}
            className="font-label text-label-sm text-on-surface-variant hover:text-on-surface"
          >
            {isEditing ? 'Cancel' : 'Skip optional'}
          </button>
        }
      />

      {error && (
        <div role="alert" className="p-4 rounded-xl neo-coral text-on-error-container font-body text-body-md">
          {error}
        </div>
      )}

      <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Left Card: About You */}
          <section className="p-6 rounded-xl neo-card flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full neo-mint flex items-center justify-center">
                <span className="w-3 h-3 rounded-full bg-mint" />
              </span>
              <h2 className="font-title text-title-lg text-on-surface">About You</h2>
            </div>

            {isEditing && (
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">Display Name</span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-md neo-inset text-on-surface font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
            )}

            <div className="grid grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">Age</span>
                <input
                  type="number"
                  min={13}
                  max={110}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-md neo-inset text-on-surface font-metric text-metric-sm tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Gender (optional)
                </span>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-md neo-inset text-on-surface font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <option value="">Prefer not to say</option>
                  <option value="Woman">Woman</option>
                  <option value="Man">Man</option>
                  <option value="Non-binary">Non-binary</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Height (cm, optional)
                </span>
                <input
                  type="number"
                  placeholder="168"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-md neo-inset text-on-surface placeholder-on-surface-variant font-metric text-metric-sm tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Weight (kg, optional)
                </span>
                <input
                  type="number"
                  placeholder="62"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-md neo-inset text-on-surface placeholder-on-surface-variant font-metric text-metric-sm tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">
                Existing health conditions (optional)
              </span>
              <input
                type="text"
                value={healthConditions}
                onChange={(e) => setHealthConditions(e.target.value)}
                placeholder="e.g., Seasonal allergies, mild asthma, or none"
                className="w-full px-3.5 py-3 rounded-md neo-inset text-on-surface placeholder-on-surface-variant font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </label>
          </section>

          {/* Right Card: Daily Rhythm */}
          <section className="p-6 rounded-xl neo-card flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full neo-sky flex items-center justify-center">
                <span className="w-3 h-3 rounded-full bg-sky" />
              </span>
              <h2 className="font-title text-title-lg text-on-surface">Daily Rhythm</h2>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Occupation</span>
              <div className="grid grid-cols-3 gap-3">
                {(['Student', 'Working Pro', 'Other'] as OccupationType[]).map((occ) => (
                  <button
                    key={occ}
                    type="button"
                    onClick={() => setOccupation(occ)}
                    className={
                      occupation === occ
                        ? 'p-3 rounded-md neo-lavender text-primary font-label text-label-sm text-center'
                        : 'p-3 rounded-md neo-btn text-on-surface-variant font-label text-label-sm text-center'
                    }
                  >
                    {occ}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">
                Dietary preferences
              </span>
              <select
                value={dietaryPreference}
                onChange={(e) => setDietaryPreference(e.target.value)}
                className="w-full px-3.5 py-3 rounded-md neo-inset text-on-surface font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <option value="Balanced / No restrictions">Balanced / No restrictions</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Vegan">Vegan</option>
                <option value="Pescatarian">Pescatarian</option>
                <option value="Gluten-free">Gluten-free</option>
              </select>
            </label>

            <div className="grid grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Typical Bedtime
                </span>
                <input
                  type="time"
                  value={typicalBedtime}
                  onChange={(e) => setTypicalBedtime(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-md neo-inset text-on-surface font-metric text-metric-sm tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Typical Wake Time
                </span>
                <input
                  type="time"
                  value={typicalWakeTime}
                  onChange={(e) => setTypicalWakeTime(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-md neo-inset text-on-surface font-metric text-metric-sm tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Daily Sleep Target (hrs)
                </span>
                <input
                  type="number"
                  step="0.5"
                  min={5}
                  max={11}
                  value={sleepGoalHours}
                  onChange={(e) => setSleepGoalHours(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md neo-inset text-on-surface font-metric text-metric-sm tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Daily Water Target (L)
                </span>
                <input
                  type="number"
                  step="0.2"
                  min={1}
                  max={4}
                  value={waterGoalLiters}
                  onChange={(e) => setWaterGoalLiters(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md neo-inset text-on-surface font-metric text-metric-sm tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
            </div>
          </section>
        </div>

        {/* Personal Wellness Goals */}
        <section className="p-6 rounded-xl neo-card flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full neo-golden flex items-center justify-center">
                <span className="w-3 h-3 rounded-full bg-tertiary" />
              </span>
              <h2 className="font-title text-title-lg text-on-surface">Personal Wellness Goals</h2>
            </div>
            <span className="font-label text-label-sm text-primary">{goals.length} selected</span>
          </div>

          <div className="flex flex-wrap gap-3">
            {allGoalChoices.map((goal) => {
              const selected = goals.includes(goal);
              return (
                <button
                  key={goal}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleGoal(goal)}
                  className={
                    selected
                      ? 'px-5 py-2.5 rounded-full neo-lavender text-primary font-label text-label-sm'
                      : 'px-5 py-2.5 rounded-full neo-btn text-on-surface-variant font-label text-label-sm'
                  }
                >
                  {goal}
                </button>
              );
            })}
          </div>

          <div className="flex gap-2.5 pt-1 max-w-sm">
            <input
              type="text"
              value={customGoal}
              onChange={(e) => setCustomGoal(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addCustomGoal();
                }
              }}
              placeholder="Add custom goal..."
              className="flex-1 px-3.5 py-2 rounded-full neo-inset text-on-surface placeholder-on-surface-variant font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            <button
              type="button"
              onClick={addCustomGoal}
              className="px-4 py-2 rounded-full neo-btn text-primary font-label text-label-sm inline-flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>
        </section>

        {/* Privacy & Consent + Submit */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-6">
          <label className="flex-1 p-4 rounded-xl neo-card flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="rounded bg-surface-container border-outline text-primary focus:ring-primary h-5 w-5 shrink-0"
            />
            <span className="font-body text-body-md text-on-surface-variant">
              I consent to Soul Sync storing my daily reflections to generate personal wellness patterns. My data is never sold or shared for medical diagnosis.
            </span>
          </label>

          <button
            type="submit"
            className="px-8 py-4 rounded-full neo-btn-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-2 shrink-0"
          >
            <span>{isEditing ? 'Save Changes' : 'Save & Continue'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </main>
  );
};
