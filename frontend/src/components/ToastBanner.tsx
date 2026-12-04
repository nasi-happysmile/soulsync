import React from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSoulSync } from '../context/SoulSyncContext';

export const ToastBanner: React.FC = () => {
  const { toast, dismissToast } = useSoulSync();

  const toneClass =
    toast?.tone === 'mint'
      ? 'neo-mint text-mint'
      : toast?.tone === 'sky'
      ? 'neo-sky text-sky'
      : toast?.tone === 'coral'
      ? 'neo-coral text-on-error-container'
      : 'neo-lavender text-primary';

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ duration: 0.22 }}
          role="status"
          aria-live="polite"
          className={`fixed bottom-24 lg:bottom-6 right-4 lg:right-8 z-50 max-w-md px-5 py-3.5 rounded-xl flex items-center gap-3 ${toneClass}`}
        >
          <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span className="font-body text-body-md text-on-surface">{toast.text}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="p-1 rounded-full hover:bg-white/40 text-on-surface-variant"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
