import React, { useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw, Search } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useSoulSync } from '../context/SoulSyncContext';
import { EMOTION_BUBBLES } from '../data/emotions';
import { EmotionBubbleDef, MoodQuadrant } from '../types/soulsync';

type FilterValue = 'all' | MoodQuadrant;

export const EmotionBubblesPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialQ = (searchParams.get('quadrant') as FilterValue) || 'all';

  const { todayCheckin, saveMentalCheckin, showToast } = useSoulSync();
  const navigate = useNavigate();

  const [filter, setFilter] = useState<FilterValue>(
    ['all', 'yellow', 'green', 'red', 'blue'].includes(initialQ) ? initialQ : 'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLabels, setSelectedLabels] = useState<string[]>(
    todayCheckin.mental.emotions.length > 0 ? todayCheckin.mental.emotions : ['Calm', 'Curious']
  );

  // Track interactive positions on the 960x540 desktop canvas
  const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>(() => {
    const map: Record<string, { x: number; y: number }> = {};
    EMOTION_BUBBLES.forEach((b) => {
      map[b.id] = { x: b.x, y: b.y };
    });
    return map;
  });

  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragStateRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origLeft: number;
    origTop: number;
    moved: boolean;
  } | null>(null);

  const toggleEmotion = (label: string) => {
    setSelectedLabels((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const resetPositions = () => {
    const map: Record<string, { x: number; y: number }> = {};
    EMOTION_BUBBLES.forEach((b) => {
      map[b.id] = { x: b.x, y: b.y };
    });
    setPositions(map);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>, bubble: EmotionBubbleDef) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pos = positions[bubble.id] ?? { x: bubble.x, y: bubble.y };
    dragStateRef.current = {
      id: bubble.id,
      startX: e.clientX,
      startY: e.clientY,
      origLeft: pos.x,
      origTop: pos.y,
      moved: false,
    };
    setDraggingId(bubble.id);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>, bubble: EmotionBubbleDef) => {
    const drag = dragStateRef.current;
    if (!drag || drag.id !== bubble.id) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      drag.moved = true;
    }
    const maxW = 960 - bubble.size - 8;
    const maxH = 540 - bubble.size - 8;
    setPositions((prev) => ({
      ...prev,
      [bubble.id]: {
        x: Math.max(8, Math.min(maxW, drag.origLeft + dx)),
        y: Math.max(8, Math.min(maxH, drag.origTop + dy)),
      },
    }));
  };

  const handlePointerUp = (bubble: EmotionBubbleDef) => {
    const drag = dragStateRef.current;
    setDraggingId(null);
    dragStateRef.current = null;
    if (!drag || !drag.moved) {
      toggleEmotion(bubble.label);
    }
  };

  const filteredMobileBubbles = useMemo(() => {
    return EMOTION_BUBBLES.filter((b) => {
      const matchesQ = filter === 'all' || b.quadrant === filter;
      const matchesSearch =
        !searchQuery.trim() || b.label.toLowerCase().includes(searchQuery.trim().toLowerCase());
      return matchesQ && matchesSearch;
    });
  }, [filter, searchQuery]);

  const handleContinue = async () => {
    if (selectedLabels.length === 0) {
      showToast('Select at least one emotion bubble to continue.', 'coral');
      return;
    }
    await saveMentalCheckin({ emotions: selectedLabels }, false);
    navigate('/checkin/reflection');
  };

  return (
    <div className="min-h-screen w-full max-w-6xl mx-auto px-4 sm:px-8 py-8 flex flex-col gap-6 relative pb-28">
      {/* Top Header */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center justify-between lg:justify-start gap-3">
          <Link
            to="/checkin/mood"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full neo-btn text-on-surface font-label text-label-sm"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Quadrants</span>
          </Link>

          <button
            type="button"
            onClick={resetPositions}
            title="Reset bubble layout"
            className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full neo-btn text-on-surface-variant font-label text-label-sm"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        <div className="text-center">
          <h1 className="font-headline text-headline-lg text-on-surface">
            Explore &amp; Tap Your Emotions
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Drag pastel bubbles to explore · Click or tap to select multiple
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1.5 rounded-full font-label text-label-sm ${
              filter === 'all' ? 'neo-lavender text-primary' : 'neo-btn text-on-surface'
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setFilter('yellow')}
            className={`px-3.5 py-1.5 rounded-full neo-golden text-on-tertiary-container font-label text-label-sm ${
              filter === 'yellow' ? 'ring-2 ring-primary' : ''
            }`}
          >
            Yellow
          </button>
          <button
            type="button"
            onClick={() => setFilter('green')}
            className={`px-3.5 py-1.5 rounded-full neo-mint text-mint font-label text-label-sm ${
              filter === 'green' ? 'ring-2 ring-primary' : ''
            }`}
          >
            Green
          </button>
          <button
            type="button"
            onClick={() => setFilter('red')}
            className={`px-3.5 py-1.5 rounded-full neo-coral text-on-error-container font-label text-label-sm ${
              filter === 'red' ? 'ring-2 ring-primary' : ''
            }`}
          >
            Rose
          </button>
          <button
            type="button"
            onClick={() => setFilter('blue')}
            className={`px-3.5 py-1.5 rounded-full neo-sky text-sky font-label text-label-sm ${
              filter === 'blue' ? 'ring-2 ring-primary' : ''
            }`}
          >
            Blue
          </button>
        </div>
      </header>

      {/* Search & Reset Bar */}
      <div className="flex items-center justify-between gap-4 max-w-[960px] w-full mx-auto">
        <div className="relative flex-1 max-w-xs">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Find an emotion..."
            className="w-full pl-10 pr-4 py-2 rounded-full neo-inset text-on-surface placeholder-on-surface-variant font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </div>
        <button
          type="button"
          onClick={resetPositions}
          className="hidden lg:inline-flex items-center gap-1.5 px-4 py-2 rounded-full neo-btn text-on-surface-variant font-label text-label-sm"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Layout</span>
        </button>
      </div>

      {/* Wide Interactive Desktop Bubble Field */}
      <main className="hidden lg:flex flex-1 items-center justify-center">
        <div className="relative w-full max-w-[960px] h-[540px] rounded-xl neo-card overflow-hidden">
          {EMOTION_BUBBLES.map((bubble) => {
            const pos = positions[bubble.id] ?? { x: bubble.x, y: bubble.y };
            const isSelected = selectedLabels.includes(bubble.label);
            const matchesFilter = filter === 'all' || bubble.quadrant === filter;
            const matchesSearch =
              !searchQuery.trim() ||
              bubble.label.toLowerCase().includes(searchQuery.trim().toLowerCase());
            const dimmed = !(matchesFilter && matchesSearch);

            return (
              <button
                key={bubble.id}
                type="button"
                aria-pressed={isSelected}
                onPointerDown={(e) => handlePointerDown(e, bubble)}
                onPointerMove={(e) => handlePointerMove(e, bubble)}
                onPointerUp={() => handlePointerUp(bubble)}
                className={`emotion-bubble bubble-${bubble.quadrant} font-label text-label-sm font-semibold px-2 ${
                  isSelected ? 'selected' : ''
                } ${draggingId === bubble.id ? 'dragging' : ''}`}
                style={{
                  width: `${bubble.size}px`,
                  height: `${bubble.size}px`,
                  left: `${pos.x}px`,
                  top: `${pos.y}px`,
                  opacity: dimmed ? 0.25 : 1,
                }}
              >
                {bubble.label}
              </button>
            );
          })}
        </div>
      </main>

      {/* Responsive Mobile/Tablet Bubble Grid */}
      <main className="lg:hidden flex-1">
        <div className="p-5 rounded-xl neo-card flex flex-wrap items-center justify-center gap-4">
          {filteredMobileBubbles.map((bubble) => {
            const isSelected = selectedLabels.includes(bubble.label);
            return (
              <button
                key={bubble.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleEmotion(bubble.label)}
                className={`rounded-full bubble-${bubble.quadrant} font-label text-label-sm font-semibold px-3 flex items-center justify-center text-center transition-transform ${
                  isSelected ? 'scale-110 ring-4 ring-primary' : 'hover:scale-105'
                }`}
                style={{
                  width: `${Math.max(82, bubble.size - 8)}px`,
                  height: `${Math.max(82, bubble.size - 8)}px`,
                }}
              >
                {bubble.label}
              </button>
            );
          })}
        </div>
      </main>

      {/* Floating Bottom Selection Panel */}
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-xl p-4 px-6 rounded-full neo-card flex items-center justify-between gap-4 z-40">
        <div className="flex flex-col min-w-0">
          <span className="font-label text-label-sm text-primary">
            Selected Emotions ({selectedLabels.length})
          </span>
          <p className="font-title text-title-md text-on-surface truncate">
            {selectedLabels.length > 0 ? selectedLabels.join(', ') : 'Tap any bubble above'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleContinue}
          aria-label="Continue to mood reflection"
          className="w-12 h-12 rounded-full neo-btn-primary text-on-primary flex items-center justify-center shrink-0 transition-transform hover:scale-105"
        >
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
