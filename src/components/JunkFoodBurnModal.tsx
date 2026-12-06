import { useEffect, useRef, useState } from 'react';
import { Flame, Pizza, Play, X } from 'lucide-react';
import { LANGUAGE_PACKS } from '../data/translations';
import { LanguageCode } from '../types/workout';

export type JunkBurnExerciseId = 'jumping_jacks' | 'squats' | 'push_ups';

interface JunkFoodBurnModalProps {
  isOpen: boolean;
  language: LanguageCode;
  onStartBurnWorkout: (exerciseId: JunkBurnExerciseId) => void;
  onClose: () => void;
}

type FoodId = 'samosa' | 'burger' | 'soda' | 'pizza' | 'fries' | 'donut';

interface FoodItem {
  id: FoodId;
  emoji: string;
  kcal: number;
}

const FOOD_ITEMS: FoodItem[] = [
  { id: 'samosa', emoji: '🥟', kcal: 250 },
  { id: 'burger', emoji: '🍔', kcal: 450 },
  { id: 'soda', emoji: '🥤', kcal: 140 },
  { id: 'pizza', emoji: '🍕', kcal: 300 },
  { id: 'fries', emoji: '🍟', kcal: 360 },
  { id: 'donut', emoji: '🍩', kcal: 280 },
];

const BURN_EXERCISES: { id: JunkBurnExerciseId; kcalPerMin: number; accent: string }[] = [
  { id: 'jumping_jacks', kcalPerMin: 10, accent: '#C6FF00' },
  { id: 'squats', kcalPerMin: 8, accent: '#22D3EE' },
  { id: 'push_ups', kcalPerMin: 7, accent: '#FB923C' },
];

export function JunkFoodBurnModal({
  isOpen,
  language,
  onStartBurnWorkout,
  onClose,
}: JunkFoodBurnModalProps) {
  const [selectedFoodId, setSelectedFoodId] = useState<FoodId>('samosa');
  const [servings, setServings] = useState<number>(1);
  const [selectedMove, setSelectedMove] = useState<JunkBurnExerciseId>('jumping_jacks');
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen]);

  if (!isOpen) return null;

  const pack = LANGUAGE_PACKS[language];

  const getFoodLabel = (id: FoodId): string => {
    switch (id) {
      case 'samosa':
        return pack.ui.junkFoodSamosa;
      case 'burger':
        return pack.ui.junkFoodBurger;
      case 'soda':
        return pack.ui.junkFoodSoda;
      case 'pizza':
        return pack.ui.junkFoodPizza;
      case 'fries':
        return pack.ui.junkFoodFries;
      case 'donut':
        return pack.ui.junkFoodDonut;
    }
  };

  const getMoveLabel = (id: JunkBurnExerciseId): string => {
    switch (id) {
      case 'jumping_jacks':
        return pack.ui.junkFoodMoveJacks;
      case 'squats':
        return pack.ui.junkFoodMoveSquats;
      case 'push_ups':
        return pack.ui.junkFoodMovePushups;
    }
  };

  const activeFood = FOOD_ITEMS.find((f) => f.id === selectedFoodId) ?? FOOD_ITEMS[0];
  const totalKcal = activeFood.kcal * servings;
  const activeMoveLabel = getMoveLabel(selectedMove);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="junk-food-modal-title"
    >
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-white/10 bg-[#10141D] p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-500/15 text-orange-400">
              <Pizza className="h-5 w-5" />
            </div>
            <div>
              <h2 id="junk-food-modal-title" className="font-display text-2xl font-bold text-[#F2F5F8]">
                {pack.ui.junkFoodModalTitle}
              </h2>
              <p className="text-xs text-[#9CA3AF]">{pack.ui.junkFoodModalSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={pack.ui.closeLabel}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#171C26] text-[#9CA3AF] hover:text-[#F2F5F8] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Popular Food Item Picker */}
        <div className="mt-5">
          <div className="flex items-center justify-between gap-2 mb-2">
            <p className="text-xs font-semibold text-[#CBD5E1]">{pack.ui.junkFoodPickLabel}</p>
            <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#090B0F] px-1.5 py-0.5">
              <span className="text-[11px] font-medium text-[#9CA3AF] px-1">{pack.ui.junkFoodQtyLabel}:</span>
              {[1, 2, 3].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setServings(q)}
                  aria-pressed={servings === q}
                  className={`min-h-[26px] min-w-[26px] rounded-lg font-mono text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                    servings === q
                      ? 'bg-[#C6FF00] text-[#090B0F]'
                      : 'text-[#CBD5E1] hover:text-[#F2F5F8]'
                  }`}
                >
                  {q}x
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {FOOD_ITEMS.map((item) => {
              const selected = item.id === selectedFoodId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedFoodId(item.id)}
                  aria-pressed={selected}
                  className={`flex min-h-[54px] items-center justify-between gap-2 rounded-2xl border px-3 py-2 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
                    selected
                      ? 'border-orange-400/70 bg-orange-500/15 text-[#F2F5F8]'
                      : 'border-white/10 bg-[#090B0F] text-[#CBD5E1] hover:border-white/25 hover:text-[#F2F5F8]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="text-lg shrink-0" aria-hidden="true">
                      {item.emoji}
                    </span>
                    <span className="text-xs font-bold leading-snug break-words">
                      {getFoodLabel(item.id)}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-orange-300">
                    {item.kcal}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Instant Burn-Off Breakdown: Jumping Jacks / Squats / Push-ups */}
        <div className="mt-4 rounded-2xl border border-white/10 bg-[#090B0F] p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#F2F5F8]">
              {pack.ui.junkFoodBurnHeading.replace('{kcal}', String(totalKcal))}
            </p>
            <span className="inline-flex items-center gap-1 rounded-lg bg-orange-500/15 px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-orange-300">
              <Flame className="h-3 w-3 fill-orange-400 text-orange-400" aria-hidden="true" />
              {totalKcal} {pack.ui.kcalUnit}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2">
            {BURN_EXERCISES.map((move) => {
              const mins = Math.max(1, Math.round(totalKcal / move.kcalPerMin));
              const selected = selectedMove === move.id;
              return (
                <button
                  key={move.id}
                  type="button"
                  onClick={() => setSelectedMove(move.id)}
                  aria-pressed={selected}
                  className={`flex flex-col items-center justify-center rounded-xl border p-2.5 text-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
                    selected
                      ? 'border-[#C6FF00] bg-[#C6FF00]/15'
                      : 'border-white/10 bg-[#121722] hover:border-white/25'
                  }`}
                >
                  <span
                    className="font-mono text-2xl font-extrabold tabular-nums leading-none"
                    style={{ color: move.accent }}
                  >
                    {mins}
                    <span className="ml-0.5 font-sans text-xs font-semibold">{pack.ui.minutesUnit}</span>
                  </span>
                  <span className="mt-1.5 text-[11px] font-semibold leading-tight text-[#E2E8F0] break-words">
                    {getMoveLabel(move.id)}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-2.5 text-center text-[11px] text-[#9CA3AF]">
            {pack.ui.junkFoodRateNote}
          </p>

          {/* 1-Tap Burn It Now! CTA */}
          <button
            type="button"
            onClick={() => onStartBurnWorkout(selectedMove)}
            className="mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#C6FF00] px-4 py-2 text-center text-sm font-bold leading-snug text-[#090B0F] transition-transform active:scale-[0.98] hover:bg-[#D5FF3D] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <Play className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
            <span>{pack.ui.junkFoodBurnNowAction.replace('{move}', activeMoveLabel)}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#1B212E] text-sm font-semibold text-[#F2F5F8] hover:bg-[#242C3D] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
        >
          {pack.ui.closeLabel}
        </button>
      </div>
    </div>
  );
}
