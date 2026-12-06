import {
  ArrowLeftRight,
  CalendarRange,
  Check,
  Crown,
  Droplets,
  Moon,
  Play,
  Repeat,
  TrendingUp,
  Utensils,
} from 'lucide-react';
import { LANGUAGE_PACKS } from '../data/translations';
import { getWeeklyDayDefinition, WEEKLY_SPLIT_DAYS } from '../data/weeklyRoutine';
import {
  LanguageCode,
  ProgressiveOverloadLevel,
  WeekdayId,
  WeeklyProgressState,
} from '../types/workout';
import { formatSetsRepsLabel, OVERLOAD_SPEC_MAP } from '../utils/dumbbellWeights';

interface WeeklyRoutinePanelProps {
  language: LanguageCode;
  selectedWeekday: WeekdayId;
  todayWeekday: WeekdayId;
  dayExerciseCount: number;
  isAllDayProLocked: boolean;
  weeklyProgress: WeeklyProgressState;
  overloadLevel: ProgressiveOverloadLevel;
  isPro: boolean;
  onSelectWeekday: (weekday: WeekdayId) => void;
  onSelectOverloadLevel: (level: ProgressiveOverloadLevel) => void;
  onStartDay: () => void;
  onCompleteRestDay: () => void;
  onOpenProModal: () => void;
  onOpenSwitchModal: () => void;
}

export function WeeklyRoutinePanel({
  language,
  selectedWeekday,
  todayWeekday,
  dayExerciseCount,
  isAllDayProLocked,
  weeklyProgress,
  overloadLevel,
  isPro,
  onSelectWeekday,
  onSelectOverloadLevel,
  onStartDay,
  onCompleteRestDay,
  onOpenProModal,
  onOpenSwitchModal,
}: WeeklyRoutinePanelProps) {
  const pack = LANGUAGE_PACKS[language];
  const selectedDef = getWeeklyDayDefinition(selectedWeekday);
  const selectedCopy = selectedDef.translations[language];
  const completedSet = new Set(weeklyProgress.completedDays);
  const isSelectedDone = completedSet.has(selectedWeekday);
  const overloadOptions: { id: ProgressiveOverloadLevel; label: string }[] = [
    { id: 'week1_2', label: pack.ui.overloadWeek12 },
    { id: 'week3_4', label: pack.ui.overloadWeek34 },
    { id: 'month2_plus', label: pack.ui.overloadMonth2 },
  ];

  return (
    <section
      aria-label={pack.ui.weeklyHeading}
      className="mb-5 rounded-3xl border border-white/10 bg-[#10141D] p-4 sm:p-5 space-y-4"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C6FF00]/15 border border-[#C6FF00]/35 text-[#C6FF00]">
            <CalendarRange className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-xl font-bold tracking-wide text-[#F2F5F8]">
              {pack.ui.weeklyHeading}
            </h2>
            <p className="text-xs text-[#9CA3AF]">{pack.ui.weeklySubtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono font-bold text-[#CBD5E1] tabular-nums">
            {pack.ui.weeklyCompletedCountLabel}: {weeklyProgress.completedDays.length}/7
          </span>
          <span aria-hidden="true" className="text-white/20">·</span>
          <span className="inline-flex min-h-[40px] max-w-full items-center gap-1.5 rounded-xl border border-[#C6FF00]/35 bg-[#C6FF00]/10 px-3 py-1 font-bold text-[#C6FF00]">
            <Repeat className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{pack.ui.weeklyEndlessBadge}</span>
          </span>
          <button
            type="button"
            onClick={onOpenSwitchModal}
            className="inline-flex min-h-[44px] max-w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#161C27] px-3.5 py-2 text-center text-xs font-bold leading-snug text-[#F2F5F8] transition-colors hover:border-[#C6FF00]/50 hover:text-[#C6FF00] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{pack.ui.planSwitchButton}</span>
          </button>
        </div>
      </div>

      {/* Monday to Sunday 7-Day Split Strip */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {WEEKLY_SPLIT_DAYS.map((day) => {
          const copy = day.translations[language];
          const isToday = day.id === todayWeekday;
          const isSelected = day.id === selectedWeekday;
          const isDone = completedSet.has(day.id);
          const showCrown = !day.isFreeDay;

          return (
            <button
              key={day.id}
              type="button"
              onClick={() => onSelectWeekday(day.id)}
              aria-pressed={isSelected}
              className={`flex min-h-[104px] flex-col justify-between rounded-2xl border p-3 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
                isSelected
                  ? day.isRestDay
                    ? 'border-[#22D3EE] bg-[#10202C]'
                    : 'border-[#C6FF00] bg-[#161D2B]'
                  : isToday
                    ? 'border-[#C6FF00]/45 bg-[#121824] hover:border-[#C6FF00]'
                    : 'border-white/10 bg-[#090B0F] hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span
                  className={`text-xs font-bold tracking-wide whitespace-nowrap ${
                    isSelected
                      ? day.isRestDay
                        ? 'text-[#22D3EE]'
                        : 'text-[#C6FF00]'
                      : isToday
                        ? 'text-[#C6FF00]'
                        : 'text-[#F2F5F8]'
                  }`}
                >
                  {copy.shortName}
                </span>

                <span className="flex items-center gap-1 shrink-0">
                  {isDone && (
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  )}
                  {day.isRestDay ? (
                    <Moon className="h-3.5 w-3.5 text-[#22D3EE]" aria-hidden="true" />
                  ) : showCrown ? (
                    <Crown
                      className="h-3.5 w-3.5 text-amber-400 fill-amber-400/35"
                      aria-hidden="true"
                    />
                  ) : null}
                </span>
              </div>

              <p className="mt-1.5 text-xs font-semibold leading-snug text-[#E2E8F0] line-clamp-2">
                {copy.splitTitle}
              </p>

              <p className="mt-2 truncate text-[11px] text-[#94A3B8]">
                {isToday ? (
                  <span className="font-bold text-[#C6FF00]">{pack.ui.weeklyTodayBadge}</span>
                ) : day.isFreeDay ? (
                  <span className="text-emerald-300 font-semibold">{pack.ui.weeklyFreeDayBadge}</span>
                ) : (
                  <span className={isPro ? 'text-[#CBD5E1]' : 'text-amber-300'}>
                    {pack.ui.weeklyProGymBadge}
                  </span>
                )}
              </p>
            </button>
          );
        })}
      </div>

      {/* 3-Stage Progressive Overload Selector + 1-line Muscle Growth Tip */}
      <div className="rounded-2xl border border-white/10 bg-[#090B0F] p-3.5 sm:p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <TrendingUp className="h-4 w-4 shrink-0 text-[#C6FF00]" aria-hidden="true" />
            <span className="text-xs font-bold tracking-wide text-[#F2F5F8]">
              {pack.ui.overloadSelectorLabel}
            </span>
          </div>
          <span className="font-mono text-xs font-bold text-[#C6FF00] tabular-nums">
            {OVERLOAD_SPEC_MAP[overloadLevel].extraKg > 0
              ? `+${OVERLOAD_SPEC_MAP[overloadLevel].extraKg} kg · `
              : ''}
            {formatSetsRepsLabel(pack.ui, overloadLevel)}
          </span>
        </div>

        <div
          role="group"
          aria-label={pack.ui.overloadSelectorLabel}
          className="grid grid-cols-1 gap-1.5 sm:grid-cols-3"
        >
          {overloadOptions.map((opt) => {
            const active = overloadLevel === opt.id;
            const spec = OVERLOAD_SPEC_MAP[opt.id];
            const metaText =
              spec.extraKg > 0
                ? `+${spec.extraKg} kg · ${formatSetsRepsLabel(pack.ui, opt.id)}`
                : formatSetsRepsLabel(pack.ui, opt.id);

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectOverloadLevel(opt.id)}
                aria-pressed={active}
                className={`flex min-h-[44px] flex-col items-start justify-center rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
                  active
                    ? 'border-[#C6FF00] bg-[#C6FF00]/15 text-[#F2F5F8]'
                    : 'border-white/10 bg-[#10141D] text-[#CBD5E1] hover:border-white/25 hover:text-[#F2F5F8]'
                }`}
              >
                <span className={`text-xs font-bold leading-snug ${active ? 'text-[#C6FF00]' : 'text-[#F2F5F8]'}`}>
                  {opt.label}
                </span>
                <span className="mt-0.5 text-[11px] font-medium text-[#94A3B8] tabular-nums">
                  {metaText}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs leading-relaxed text-[#9CA3AF]">
          {pack.ui.overloadGrowthTip}
        </p>
      </div>

      {/* Selected Weekday Details + Action or Sunday Rest & Recovery Advice */}
      <div className="rounded-2xl border border-white/10 bg-[#090B0F] p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#F2F5F8]">
              {selectedCopy.dayName}
              {selectedWeekday === todayWeekday && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="text-[#C6FF00]">{pack.ui.weeklyTodayBadge}</span>
                </>
              )}
              <span aria-hidden="true"> · </span>
              <span className={selectedDef.isRestDay ? 'text-[#22D3EE]' : 'text-[#C6FF00]'}>
                {selectedCopy.splitTitle}
              </span>
            </p>
            <p className="mt-0.5 text-xs text-[#9CA3AF]">
              {selectedDef.isRestDay
                ? pack.ui.weeklySundaySpeech
                : `${selectedCopy.splitSubtitle} · ${dayExerciseCount} ${pack.ui.exercisesCountLabel}`}
            </p>
          </div>

          {selectedDef.isRestDay ? (
            <button
              type="button"
              onClick={onCompleteRestDay}
              disabled={isSelectedDone}
              className={`flex min-h-[44px] max-w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-center text-xs font-bold leading-snug ${
                isSelectedDone
                  ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 cursor-default'
                  : 'bg-[#22D3EE] text-[#090B0F] hover:bg-[#38BDF8] cursor-pointer'
              }`}
            >
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{isSelectedDone ? pack.ui.planRestDoneLabel : pack.ui.planMarkRestDoneAction}</span>
            </button>
          ) : isAllDayProLocked ? (
            <button
              type="button"
              onClick={onOpenProModal}
              className="flex min-h-[44px] max-w-full items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-center text-xs font-bold leading-snug text-[#090B0F] hover:bg-amber-300 cursor-pointer"
            >
              <Crown className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
              <span>{pack.ui.goPro}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onStartDay}
              className="flex min-h-[44px] max-w-full items-center justify-center gap-1.5 rounded-xl bg-[#C6FF00] px-4 py-2 text-center text-xs font-bold leading-snug text-[#090B0F] hover:bg-[#D5FF3D] cursor-pointer"
            >
              <Play className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
              <span>
                {pack.ui.weeklyStartDayAction} ({selectedCopy.shortName})
              </span>
            </button>
          )}
        </div>

        {/* Sunday Rest & Recovery Pillars: Muscle Recovery, Hydration, Healthy Home Food */}
        {selectedDef.isRestDay && (
          <div className="grid grid-cols-1 gap-2.5 border-t border-white/10 pt-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-[#10141D] p-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#22D3EE]">
                <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{pack.ui.planRestDayTitle}</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">
                {pack.ui.weeklySundayRecoveryTip}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#10141D] p-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#38BDF8]">
                <Droplets className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{pack.ui.hydrationTitle}</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">
                {pack.ui.weeklySundayHydrationTip}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#10141D] p-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#C6FF00]">
                <Utensils className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{pack.ui.nutritionHeading}</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">
                {pack.ui.weeklySundayFoodTip}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
