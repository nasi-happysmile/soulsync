import React from 'react';
import { ArrowRight, Moon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSoulSync } from '../context/SoulSyncContext';

export const EnterPersonalSpacePage: React.FC = () => {
  const { state } = useSoulSync();
  const firstName = state.user.fullName.split(' ')[0] || 'Friend';

  return (
    <main className="min-h-screen w-full max-w-4xl mx-auto px-6 sm:px-8 py-12 flex flex-col justify-between gap-10">
      <header className="flex items-center justify-between">
        <span className="font-label text-label-sm text-on-surface-variant">Step 3 of 3</span>
        <span className="px-4 py-1.5 rounded-full neo-mint text-mint font-label text-label-sm">
          Setup Complete
        </span>
      </header>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="p-8 sm:p-12 rounded-xl neo-card flex flex-col items-center text-center gap-8 my-auto"
      >
        <div className="relative w-48 h-48 flex items-center justify-center">
          <div className="breathe-halo absolute inset-0 rounded-full neo-mint opacity-80" />
          <div className="w-32 h-32 rounded-full neo-lavender flex items-center justify-center relative z-10">
            <Moon className="w-12 h-12 text-primary" aria-hidden="true" />
          </div>
        </div>

        <div className="flex flex-col gap-4 max-w-lg">
          <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface text-balance">
            Welcome to your personal space, {firstName}.
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant text-pretty">
            A soft lavender space to understand your body, mind and everyday habits—one gentle day at a time.
          </p>
        </div>

        <Link
          to="/dashboard"
          className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full neo-btn-primary text-on-primary font-label text-label-lg"
        >
          <span>ENTER MY PERSONAL SPACE</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </motion.section>

      <footer className="text-center">
        <p className="font-body text-label-sm text-on-surface-variant">
          Soul Sync · Personal Wellness Web Workspace
        </p>
      </footer>
    </main>
  );
};
