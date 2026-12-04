import React from 'react';
import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

interface BrandMarkProps {
  to?: string;
  size?: 'sm' | 'md';
}

export const BrandMark: React.FC<BrandMarkProps> = ({ to = '/', size = 'md' }) => {
  const iconBoxSize = size === 'sm' ? 'w-10 h-10' : 'w-11 h-11';
  const textSize = size === 'sm' ? 'text-headline-md' : 'text-headline-md';

  return (
    <Link to={to} className="inline-flex items-center gap-3 self-start group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full pr-2">
      <div className={`${iconBoxSize} rounded-full neo-lavender flex items-center justify-center transition-transform group-hover:scale-105`}>
        <Sparkles className="w-5 h-5 text-primary" aria-hidden="true" />
      </div>
      <span className={`font-headline ${textSize} text-on-surface`}>Soul Sync</span>
    </Link>
  );
};
