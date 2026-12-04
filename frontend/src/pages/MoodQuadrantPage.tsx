import React from 'react';
import { X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSoulSync } from '../context/SoulSyncContext';
import { MOOD_QUADRANTS } from '../data/emotions';
import { MoodQuadrant } from '../types/soulsync';

export const MoodQuadrantPage: React.FC = () => {
  const { saveMentalCheckin } = useSoulSync();
  const navigate = useNavigate();

  const handleSelectQuadrant = async (quadrant: MoodQuadrant) => {
    await saveMentalCheckin({ quadrant }, false);
    navigate(`/checkin/bubbles?quadrant=${quadrant}`);
  };

  return (
    <main className="min-h-screen w-full max-w-5xl mx-auto px-6 sm:px-8 py-8 flex flex-col justify-between gap-8">
      <header className="flex items-center justify-between gap-3">
        <Link
          to="/dashboard"
          aria-label="Close mood check-in"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full neo-btn text-on-surface font-label text-label-sm"
        >
          <X className="w-4 h-4" aria-hidden="true" />
          <span>Exit Check-in</span>
        </Link>
        <span className="px-4 py-1.5 rounded-full neo-lavender text-primary font-label text-label-sm">
          Mental Health · Step 2 of 3
        </span>
        <Link
          to="/checkin/bubbles?quadrant=all"
          className="font-label text-label-sm text-primary hover:underline"
        >
          View all bubbles
        </Link>
      </header>

      <section className="flex flex-col items-center text-center gap-3">
        <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface text-balance">
          How are you feeling right now?
        </h1>
        <p className="font-body text-body-lg text-on-surface-variant max-w-md text-pretty">
          Tap the pastel sphere that best matches your energy and mood, or explore all emotion bubbles.
        </p>
      </section>

      {/* Four Large Pastel Neomorphic Mood Bubbles */}
      <section
        className="flex items-center justify-center py-2 my-auto"
        aria-label="Four mood energy quadrants"
      >
        <div className="grid grid-cols-2 gap-5 sm:gap-8 w-full max-w-[460px]">
          {MOOD_QUADRANTS.map((q) => (
            <motion.button
              key={q.id}
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => handleSelectQuadrant(q.id)}
              className={`quad-bubble ${q.sphereClass} aspect-square rounded-full flex flex-col items-center justify-center p-4 sm:p-6 text-center focus:outline-none focus-visible:ring-4 focus-visible:ring-primary`}
            >
              <span className="font-title text-title-md sm:text-title-lg text-on-surface font-semibold">
                {q.title}
              </span>
              <span className="font-label text-label-sm sm:text-label-lg text-on-surface opacity-85">
                {q.subtitle}
              </span>
            </motion.button>
          ))}
        </div>
      </section>

      <footer className="text-center pb-2">
        <p className="font-body text-label-sm text-on-surface-variant">
          No judgment—every feeling is welcome here.
        </p>
      </footer>
    </main>
  );
};
