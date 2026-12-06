import { useState } from 'react';
import { Check, Droplets, Flame, Utensils } from 'lucide-react';
import { LANGUAGE_PACKS } from '../data/translations';
import { LanguageCode, NutritionGoal } from '../types/workout';

interface WorkoutSummaryCardProps {
  language: LanguageCode;
  totalTimeLabel: string;
  totalCalories: number;
  dailyStreak: number;
}

export function WorkoutSummaryCard({
  language,
  totalTimeLabel,
  totalCalories,
  dailyStreak,
}: WorkoutSummaryCardProps) {
  const [hydrated, setHydrated] = useState(false);
  const [goal, setGoal] = useState<NutritionGoal>('weight_loss');
  const pack = LANGUAGE_PACKS[language];

  const tips =
    goal === 'weight_loss'
      ? [pack.ui.weightLossTip1, pack.ui.weightLossTip2]
      : [pack.ui.muscleGainTip1, pack.ui.muscleGainTip2];

  return (
    <section
      aria-label={pack.ui.completedTitle}
      className="space-y-4 rounded-3xl border border-[#C6FF00]/25 bg-[#10141D] p-4 sm:p-6"
    >
      {/* Top Stats Row: Total Time · Est. Calories · Updated Daily Streak */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3 rounded-2xl border border-white/10 bg-[#090B0F] p-3 sm:p-4 text-center">
        <div className="min-w-0">
          <p className="font-mono text-base sm:text-2xl font-bold tabular-nums text-[#F2F5F8] break-words">
            {totalTimeLabel}
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-[#9CA3AF] break-words">{pack.ui.completedSummaryTime}</p>
        </div>

        <div className="min-w-0 border-x border-white/10 px-1">
          <p className="font-mono text-base sm:text-2xl font-bold tabular-nums text-[#C6FF00] break-words">
            {totalCalories} <span className="text-xs font-sans font-medium">{pack.ui.kcalUnit}</span>
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-[#9CA3AF] break-words">{pack.ui.completedSummaryBurn}</p>
        </div>

        <div className="min-w-0">
          <p className="flex items-center justify-center gap-1 font-mono text-base sm:text-2xl font-bold tabular-nums text-orange-400">
            <Flame className="h-4 w-4 sm:h-5 sm:w-5 fill-orange-400 shrink-0" />
            <span>{dailyStreak}</span>
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-[#9CA3AF] break-words">
            {pack.ui.completedSummaryStreak} ({pack.ui.daysUnit})
          </p>
        </div>
      </div>

      {/* Drink Water Hydration Reminder */}
      <div className="flex flex-col gap-3 rounded-2xl border border-cyan-400/25 bg-cyan-400/5 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-400/15 text-cyan-300">
            <Droplets className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#F2F5F8]">{pack.ui.hydrationTitle}</h3>
            <p className="mt-0.5 text-sm text-[#CBD5E1]">{pack.ui.hydrationReminder}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setHydrated((prev) => !prev)}
          aria-pressed={hydrated}
          className={`flex min-h-[44px] max-w-full shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2 text-center text-xs font-bold leading-snug transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
            hydrated
              ? 'border border-cyan-400/40 bg-cyan-400/20 text-cyan-200'
              : 'bg-cyan-400 text-[#090B0F] hover:bg-cyan-300'
          }`}
        >
          {hydrated && <Check className="h-4 w-4 shrink-0" />}
          <span>{hydrated ? pack.ui.hydrationDone : pack.ui.hydrationAction}</span>
        </button>
      </div>

      {/* Goal-Based Post-Workout Meal Tips */}
      <div className="rounded-2xl border border-white/10 bg-[#131720] p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Utensils className="h-4 w-4 text-[#C6FF00]" />
            <h3 className="text-sm font-bold text-[#F2F5F8]">{pack.ui.nutritionHeading}</h3>
          </div>

          <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-[#090B0F] p-1">
            <button
              type="button"
              onClick={() => setGoal('weight_loss')}
              aria-pressed={goal === 'weight_loss'}
              className={`min-h-[36px] min-w-0 rounded-lg px-2.5 sm:px-3 py-1.5 text-center text-xs font-semibold leading-tight transition-colors cursor-pointer ${
                goal === 'weight_loss'
                  ? 'bg-[#C6FF00] text-[#090B0F]'
                  : 'text-[#9CA3AF] hover:text-[#F2F5F8]'
              }`}
            >
              {pack.ui.goalWeightLoss}
            </button>
            <button
              type="button"
              onClick={() => setGoal('muscle_gain')}
              aria-pressed={goal === 'muscle_gain'}
              className={`min-h-[36px] min-w-0 rounded-lg px-2.5 sm:px-3 py-1.5 text-center text-xs font-semibold leading-tight transition-colors cursor-pointer ${
                goal === 'muscle_gain'
                  ? 'bg-[#C6FF00] text-[#090B0F]'
                  : 'text-[#9CA3AF] hover:text-[#F2F5F8]'
              }`}
            >
              {pack.ui.goalMuscleGain}
            </button>
          </div>
        </div>

        <ul className="mt-3 space-y-2 text-sm text-[#CBD5E1]">
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C6FF00]" aria-hidden="true" />
            <span>{tips[0]}</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C6FF00]" aria-hidden="true" />
            <span>{tips[1]}</span>
          </li>
        </ul>
      </div>
    </section>
  );
}
