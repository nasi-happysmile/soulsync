import React from 'react';
import { ArrowRight, Sparkles, Flower2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BrandMark } from '../components/BrandMark';
import { useSoulSync } from '../context/SoulSyncContext';

export const SplashWelcomePage: React.FC = () => {
  const { loginDemoAccount, showToast } = useSoulSync();
  const navigate = useNavigate();

  const handleExploreDemo = async () => {
    try {
      await loginDemoAccount();
      showToast('Entered Maya Lin’s demo space.', 'mint');
      navigate('/dashboard');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to start demo session. Check backend server.',
        'coral'
      );
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col">
      {/* Top Website Navigation */}
      <header className="w-full max-w-6xl mx-auto px-6 sm:px-8 py-6 flex items-center justify-between gap-4">
        <BrandMark to="/" />
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            to="/auth?mode=login"
            className="px-5 py-2.5 rounded-full neo-btn text-on-surface font-label text-label-lg"
          >
            Log In
          </Link>
          <Link
            to="/auth"
            className="px-6 py-2.5 rounded-full neo-btn-primary text-on-primary font-label text-label-lg"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Split Section */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-6 sm:px-8 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Copy & Actions */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="lg:col-span-6 flex flex-col gap-6"
        >
          <div className="inline-flex items-center gap-2 self-start px-4 py-2 rounded-full neo-lavender text-primary font-label text-label-sm">
            <Flower2 className="w-4 h-4" aria-hidden="true" />
            <span>Physical · Mental · Daily Lifestyle</span>
          </div>

          <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface text-balance">
            Understand Yourself. Balance Your Life. Stay in Sync.
          </h1>

          <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
            A soft lavender wellness sanctuary that weaves your physical vitality, pastel mood bubbles, and everyday digital habits into clear daily insights and supportive weekly reflections.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              to="/auth"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full neo-btn-primary text-on-primary font-label text-label-lg"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/auth?mode=login"
              className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full neo-btn text-on-surface font-label text-label-lg"
            >
              <span>I Already Have an Account</span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExploreDemo}
              className="inline-flex items-center gap-1.5 font-label text-label-sm text-primary hover:underline"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Preview live workspace with sample data</span>
            </button>
          </div>

          {/* Three Dimension Pastel Pills */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-2">
            <div className="p-3.5 rounded-lg neo-mint flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-full bg-mint shrink-0" />
              <span className="font-label text-label-sm text-on-surface">Physical Health</span>
            </div>
            <div className="p-3.5 rounded-lg neo-golden flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-full bg-tertiary shrink-0" />
              <span className="font-label text-label-sm text-on-surface">Mood Bubbles</span>
            </div>
            <div className="p-3.5 rounded-lg neo-sky flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-full bg-sky shrink-0" />
              <span className="font-label text-label-sm text-on-surface">Daily Lifestyle</span>
            </div>
          </div>
        </motion.section>

        {/* Right Animated Pastel Neomorphic Orbs */}
        <motion.section
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="lg:col-span-6 flex items-center justify-center"
        >
          <div className="relative w-full max-w-[400px] aspect-square rounded-xl neo-card flex items-center justify-center overflow-hidden">
            <div className="orb-ring absolute inset-8 rounded-full border-2 border-primary-container" />
            <div className="orb-float-1 absolute w-44 h-44 rounded-full neo-mint opacity-90 -translate-x-10 -translate-y-8" />
            <div className="orb-float-2 absolute w-40 h-40 rounded-full neo-sky opacity-90 translate-x-12 translate-y-8" />
            <div className="orb-float-1 absolute w-32 h-32 rounded-full neo-golden opacity-90 translate-x-10 -translate-y-12" />
            <div className="orb-float-2 absolute w-28 h-28 rounded-full neo-coral opacity-90 -translate-x-12 translate-y-12" />

            <div className="relative z-10 w-36 h-36 rounded-full neo-lavender flex flex-col items-center justify-center">
              <Flower2 className="w-9 h-9 text-primary" aria-hidden="true" />
              <span className="font-label text-label-sm text-on-surface mt-1.5">In Sync</span>
            </div>
          </div>
        </motion.section>
      </main>
    </div>
  );
};
