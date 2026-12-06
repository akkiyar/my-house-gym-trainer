import {
  ArrowLeftRight,
  Check,
  Crown,
  Flower2,
  ListChecks,
  Lock,
  Play,
} from 'lucide-react';
import { LANGUAGE_PACKS } from '../data/translations';
import {
  getYogaDayDefinition,
  getYogaPoseNumber,
  YOGA_POSES,
  YOGA_WEEKLY_DAYS,
} from '../data/yogaRoutine';
import {
  ExerciseDefinition,
  LanguageCode,
  WeekdayId,
  WeeklyProgressState,
  YogaViewMode,
} from '../types/workout';

interface YogaTimesPanelProps {
  language: LanguageCode;
  yogaViewMode: YogaViewMode;
  todayWeekday: WeekdayId;
  activeExerciseId: string;
  yogaWeeklyProgress: WeeklyProgressState;
  isPro: boolean;
  onSelectYogaViewMode: (mode: YogaViewMode) => void;
  onSelectYogaPose: (pose: ExerciseDefinition) => void;
  onStartYoga: () => void;
  onOpenProModal: () => void;
  onOpenSwitchModal: () => void;
}

export function YogaTimesPanel({
  language,
  yogaViewMode,
  todayWeekday,
  activeExerciseId,
  yogaWeeklyProgress,
  isPro,
  onSelectYogaViewMode,
  onSelectYogaPose,
  onStartYoga,
  onOpenProModal,
  onOpenSwitchModal,
}: YogaTimesPanelProps) {
  const pack = LANGUAGE_PACKS[language];
  const completedSet = new Set(yogaWeeklyProgress.completedDays);
  const selectedWeekday: WeekdayId | null = yogaViewMode === 'all_poses' ? null : yogaViewMode;
  const selectedDayDef = selectedWeekday ? getYogaDayDefinition(selectedWeekday) : null;
  const selectedDayCopy = selectedDayDef ? selectedDayDef.translations[language] : null;

  return (
    <section
      aria-label={pack.ui.yogaHeading}
      className="mb-5 rounded-3xl border border-[#22D3EE]/25 bg-[#10141D] p-4 sm:p-5 space-y-4"
    >
      {/* Header with Switch Routine button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#22D3EE]/15 border border-[#22D3EE]/35 text-[#22D3EE]">
            <Flower2 className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-xl font-bold tracking-wide text-[#F2F5F8]">
              {pack.ui.yogaHeading}
            </h2>
            <p className="text-xs text-[#9CA3AF]">{pack.ui.yogaSubtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono font-bold text-[#CBD5E1] tabular-nums">
            {pack.ui.weeklyCompletedCountLabel}: {yogaWeeklyProgress.completedDays.length}/7
          </span>
          <span aria-hidden="true" className="text-white/20">·</span>
          <button
            type="button"
            onClick={() => onSelectYogaViewMode('all_poses')}
            aria-pressed={yogaViewMode === 'all_poses'}
            className={`inline-flex min-h-[40px] max-w-full items-center gap-1.5 rounded-xl border px-3 py-1.5 text-center text-xs font-bold leading-snug cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE] ${
              yogaViewMode === 'all_poses'
                ? 'border-[#22D3EE] bg-[#22D3EE] text-[#090B0F]'
                : 'border-white/15 bg-[#161C27] text-[#CBD5E1] hover:border-[#22D3EE]/50 hover:text-[#F2F5F8]'
            }`}
          >
            <ListChecks className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{pack.ui.yogaAllPosesButton}</span>
          </button>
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

      {/* Section 1: Numbered Yoga Poses 01 to 12 (2 Free Samples + 10 Yoga Premium) */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#22D3EE]">
            {pack.ui.yogaPosesHeading}
          </h3>
          <span className="text-[11px] text-[#94A3B8]">{pack.ui.yogaStartPoseHint}</span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {YOGA_POSES.map((pose) => {
            const num = getYogaPoseNumber(pose.id);
            const copy = pose.translations[language];
            const isLocked = Boolean(pose.isPro && !isPro);
            const isCurrent = pose.id === activeExerciseId && !isLocked;

            return (
              <button
                key={pose.id}
                type="button"
                onClick={() => onSelectYogaPose(pose)}
                className={`flex min-h-[76px] items-center justify-between gap-3 rounded-2xl border p-3 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE] ${
                  isCurrent
                    ? 'border-[#22D3EE] bg-[#10212D]'
                    : isLocked
                      ? 'border-amber-400/20 bg-[#090B0F] hover:border-amber-400/50'
                      : 'border-white/10 bg-[#090B0F] hover:border-[#22D3EE]/50'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold tabular-nums ${
                      isLocked
                        ? 'bg-amber-400/15 text-amber-400'
                        : isCurrent
                          ? 'bg-[#22D3EE] text-[#090B0F]'
                          : 'bg-[#171C26] text-[#CBD5E1]'
                    }`}
                  >
                    {isLocked ? <Lock className="h-3.5 w-3.5" aria-hidden="true" /> : num}
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 truncate text-xs sm:text-sm font-bold text-[#F2F5F8]">
                      <span className="font-mono text-[11px] text-[#94A3B8] tabular-nums">{num}.</span>
                      <span className="truncate">{copy.name}</span>
                      {pose.isPro && (
                        <Crown
                          className="h-3.5 w-3.5 shrink-0 text-amber-400 fill-amber-400/35"
                          aria-hidden="true"
                        />
                      )}
                    </p>
                    <p className="truncate text-[11px] text-[#94A3B8]">{copy.target}</p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-0.5 shrink-0">
                  <span className="font-mono text-xs font-bold tabular-nums text-[#F2F5F8]">
                    {pose.workSeconds}{pack.ui.secondsUnit}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wide ${
                      pose.isPro ? 'text-amber-300' : 'text-emerald-300'
                    }`}
                  >
                    {pose.isPro ? pack.ui.yogaProBadge : pack.ui.yogaFreeSampleBadge}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Section 2: Separate Weekly Yoga (Mon–Sun) Schedule (Strictly locked under Yoga Times Premium) */}
      <div className="space-y-2.5 border-t border-white/10 pt-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C6FF00]">
              <span>{pack.ui.yogaWeeklyHeading}</span>
              <Crown
                className="h-3.5 w-3.5 text-amber-400 fill-amber-400/35"
                aria-hidden="true"
              />
            </h3>
            {!isPro && (
              <span className="text-[11px] font-semibold text-amber-300">
                · {pack.ui.yogaPremiumBadge}
              </span>
            )}
          </div>

          {!isPro ? (
            <button
              type="button"
              onClick={onOpenProModal}
              className="inline-flex min-h-[40px] max-w-full items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-center text-xs font-bold leading-snug text-[#090B0F] hover:bg-amber-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
            >
              <Crown className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
              <span>{pack.ui.yogaPremiumBadge}</span>
            </button>
          ) : selectedDayDef && selectedDayCopy ? (
            <button
              type="button"
              onClick={onStartYoga}
              className="inline-flex min-h-[40px] max-w-full items-center justify-center gap-1.5 rounded-xl bg-[#22D3EE] px-4 py-2 text-center text-xs font-bold leading-snug text-[#090B0F] hover:bg-[#38BDF8] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE]"
            >
              <Play className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
              <span>
                {pack.ui.yogaStartFlowAction} ({selectedDayCopy.shortName})
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onStartYoga}
              className="inline-flex min-h-[40px] max-w-full items-center justify-center gap-1.5 rounded-xl bg-[#22D3EE] px-4 py-2 text-center text-xs font-bold leading-snug text-[#090B0F] hover:bg-[#38BDF8] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE]"
            >
              <Play className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
              <span>{pack.ui.yogaStartFlowAction}</span>
            </button>
          )}
        </div>

        {!isPro && (
          <p className="text-xs text-[#94A3B8]">{pack.ui.yogaWeeklyLockedHint}</p>
        )}

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {YOGA_WEEKLY_DAYS.map((day) => {
            const copy = day.translations[language];
            const isToday = day.id === todayWeekday;
            const isSelected = isPro && yogaViewMode === day.id;
            const isDone = completedSet.has(day.id);

            return (
              <button
                key={day.id}
                type="button"
                onClick={() => (isPro ? onSelectYogaViewMode(day.id) : onOpenProModal())}
                aria-pressed={isSelected}
                className={`flex min-h-[104px] flex-col justify-between rounded-2xl border p-3 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE] ${
                  isSelected
                    ? 'border-[#22D3EE] bg-[#10212D]'
                    : !isPro
                      ? 'border-amber-400/20 bg-[#090B0F] hover:border-amber-400/50'
                      : isToday
                        ? 'border-[#C6FF00]/45 bg-[#121824] hover:border-[#22D3EE]'
                        : 'border-white/10 bg-[#090B0F] hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className={`text-xs font-bold tracking-wide whitespace-nowrap ${
                      isSelected
                        ? 'text-[#22D3EE]'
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
                    {!isPro && <Lock className="h-3 w-3 text-amber-400" aria-hidden="true" />}
                    <Crown
                      className="h-3.5 w-3.5 text-amber-400 fill-amber-400/35"
                      aria-hidden="true"
                    />
                  </span>
                </div>

                <p className="mt-1.5 text-xs font-semibold leading-snug text-[#E2E8F0] line-clamp-2">
                  {copy.themeTitle}
                </p>

                <p className="mt-2 truncate text-[11px] text-[#94A3B8]">
                  {!isPro ? (
                    <span className="font-semibold text-amber-300">{pack.ui.yogaPremiumBadge}</span>
                  ) : isToday ? (
                    <span className="font-bold text-[#C6FF00]">{pack.ui.weeklyTodayBadge}</span>
                  ) : (
                    <span className="text-[#CBD5E1]">{pack.ui.yogaPremiumBadge}</span>
                  )}
                </p>
              </button>
            );
          })}
        </div>

        {/* Selected Day Subtitle Banner (only shown when unlocked and a day is selected) */}
        {isPro && selectedDayCopy && (
          <div className="rounded-2xl border border-white/10 bg-[#090B0F] px-3.5 py-2.5 text-xs">
            <span className="font-bold text-[#F2F5F8]">{selectedDayCopy.dayName}</span>
            <span aria-hidden="true" className="mx-1.5 text-white/25">·</span>
            <span className="font-semibold text-[#22D3EE]">{selectedDayCopy.themeTitle}</span>
            <span aria-hidden="true" className="mx-1.5 text-white/25">·</span>
            <span className="text-[#9CA3AF]">{selectedDayCopy.themeSubtitle}</span>
          </div>
        )}
      </div>
    </section>
  );
}
