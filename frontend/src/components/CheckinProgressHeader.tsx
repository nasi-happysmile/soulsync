import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

interface CheckinProgressHeaderProps {
  backTo: string;
  backLabel: string;
  badgeText: string;
  badgeClass?: string;
  progressPercent: number;
  progressBarClass?: string;
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
}

export const CheckinProgressHeader: React.FC<CheckinProgressHeaderProps> = ({
  backTo,
  backLabel,
  badgeText,
  badgeClass = 'neo-lavender text-primary',
  progressPercent,
  progressBarClass = 'bg-primary',
  title,
  subtitle,
  rightSlot,
}) => {
  return (
    <header className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <Link
          to={backTo}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full neo-btn text-on-surface font-label text-label-sm"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{backLabel}</span>
        </Link>

        <span className={`px-4 py-1.5 rounded-full font-label text-label-sm ${badgeClass}`}>
          {badgeText}
        </span>

        <div className="min-w-[6rem] flex justify-end">{rightSlot}</div>
      </div>

      <div className="w-full h-3 rounded-full neo-inset p-0.5 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${progressBarClass}`}
          style={{ width: `${Math.max(0, Math.min(100, progressPercent))}%` }}
        />
      </div>

      <div>
        <h1 className="font-headline text-headline-lg text-on-surface">{title}</h1>
        {subtitle && (
          <p className="font-body text-body-md text-on-surface-variant mt-1">{subtitle}</p>
        )}
      </div>
    </header>
  );
};
