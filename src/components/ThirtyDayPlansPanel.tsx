import {
  ArrowLeftRight,
  CalendarDays,
  Check,
  Crown,
  Dumbbell,
  Flame,
  HeartPulse,
  Moon,
  Play,
  Repeat,
  Trophy,
  X,
} from 'lucide-react';
import { isPlanDayProLocked, isPlanRestDay, THIRTY_DAY_PLANS } from '../data/plans';
import { LANGUAGE_PACKS } from '../data/translations';
import { LanguageCode, PlanId, PlanProgressMap } from '../types/workout';

export interface CycleCelebrationState {
  planId: PlanId;
  completedCycle: number;
  newCycle: number;
}

interface ThirtyDayPlansPanelProps {
  language: LanguageCode;
  selectedPlanId: PlanId;
  selectedDay: number;
  dayExerciseCount: number;
  planProgress: PlanProgressMap;
  isPro: boolean;
  cycleCelebration: CycleCelebrationState | null;
  onDismissCelebration: () => void;
  onSelectPlan: (planId: PlanId) => void;
  onSelectDay: (day: number) => void;
  onStartDay: () => void;
  onCompleteRestDay: (day: number) => void;
  onOpenProModal: () => void;
  onOpenSwitchModal: () => void;
}

const PLAN_ICONS: Record<PlanId, typeof Flame> = {
  weight_loss: Flame,
  muscle_gain: Dumbbell,
  stay_fit: HeartPulse,
};

export function formatCycleLabel(
  language: LanguageCode,
  cycle: number,
  includeActiveWord = false,
): string {
  const ui = LANGUAGE_PACKS[language].ui;
  const base = `${ui.planCyclePrefix}${cycle}${ui.planCycleSuffix}`;
  if (includeActiveWord && cycle > 1) {
    return `${base} ${ui.planCycleActiveLabel}`;
  }
  return base;
}

export function ThirtyDayPlansPanel({
  language,
  selectedPlanId,
  selectedDay,
  dayExerciseCount,
  planProgress,
  isPro,
  cycleCelebration,
  onDismissCelebration,
  onSelectPlan,
  onSelectDay,
  onStartDay,
  onCompleteRestDay,
  onOpenProModal,
  onOpenSwitchModal,
}: ThirtyDayPlansPanelProps) {
  const pack = LANGUAGE_PACKS[language];
  const activePlan = THIRTY_DAY_PLANS.find((p) => p.id === selectedPlanId) ?? THIRTY_DAY_PLANS[0];
  const activeState = planProgress[selectedPlanId] ?? { cycle: 1, completedDays: [] };
  const completedDays = activeState.completedDays;
  const activeCycle = activeState.cycle;

  const isSelectedRest = isPlanRestDay(selectedDay);
  const isSelectedProLocked = !isPro && isPlanDayProLocked(selectedPlanId, selectedDay);
  const isSelectedDone = completedDays.includes(selectedDay);

  const formatDayLabel = (day: number) =>
    pack.ui.planDaySuffix
      ? `${pack.ui.planDayLabel}${day}${pack.ui.planDaySuffix}`
      : `${pack.ui.planDayLabel} ${day}`;

  const activeCycleBadgeText = formatCycleLabel(language, activeCycle, true);

  const celebrationPlan = cycleCelebration
    ? THIRTY_DAY_PLANS.find((p) => p.id === cycleCelebration.planId)
    : undefined;

  return (
    <section
      aria-label={pack.ui.plansHeading}
      className="mb-5 rounded-3xl border border-white/10 bg-[#10141D] p-4 sm:p-5 space-y-4"
    >
      {/* Header with Cycle Badge + Manual Switch Plan Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C6FF00]/15 border border-[#C6FF00]/35 text-[#C6FF00]">
            <CalendarDays className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-xl font-bold tracking-wide text-[#F2F5F8]">
              {pack.ui.plansHeading}
            </h2>
            <p className="text-xs text-[#9CA3AF]">{pack.ui.plansSubtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            aria-label={activeCycleBadgeText}
            className={`inline-flex min-h-[40px] max-w-full items-center gap-1.5 rounded-xl border px-3 text-xs font-bold tabular-nums ${
              activeCycle > 1
                ? 'border-[#C6FF00]/45 bg-[#C6FF00]/15 text-[#C6FF00]'
                : 'border-white/15 bg-[#171C26] text-[#F2F5F8]'
            }`}
          >
            <Repeat className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{activeCycleBadgeText}</span>
          </div>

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

      {/* Day 30 Completed -> Auto-Restart Next Cycle Celebration Banner */}
      {cycleCelebration && celebrationPlan && (
        <div
          role="status"
          className="rounded-2xl border border-[#C6FF00]/45 bg-[#131C14] p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3 min-w-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C6FF00] text-[#090B0F]">
              <Trophy className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#C6FF00]">
                {pack.ui.planCycleCongratsTitle
                  .replace('{plan}', celebrationPlan.translations[language].title)
                  .replace('{cycle}', String(cycleCelebration.newCycle))}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#E2E8F0]">
                {pack.ui.planCycleCongratsBody
                  .replace('{prevCycle}', String(cycleCelebration.completedCycle))
                  .replace('{cycle}', String(cycleCelebration.newCycle))}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (cycleCelebration.planId !== selectedPlanId) {
                  onSelectPlan(cycleCelebration.planId);
                }
                onSelectDay(1);
                onStartDay();
              }}
              className="inline-flex min-h-[44px] max-w-full items-center justify-center gap-1.5 rounded-xl bg-[#C6FF00] px-4 py-2 text-center text-xs font-bold leading-snug text-[#090B0F] hover:bg-[#D5FF3D] cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
              <span>
                {pack.ui.planStartNextCycleDay1.replace('{cycle}', String(cycleCelebration.newCycle))}
              </span>
            </button>
            <button
              type="button"
              onClick={onDismissCelebration}
              aria-label={pack.ui.closeLabel}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#CBD5E1] hover:text-[#F2F5F8] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* 3 Structured Plan Cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {THIRTY_DAY_PLANS.map((plan) => {
          const Icon = PLAN_ICONS[plan.id];
          const copy = plan.translations[language];
          const active = plan.id === selectedPlanId;
          const progressEntry = planProgress[plan.id] ?? { cycle: 1, completedDays: [] };
          const doneCount = progressEntry.completedDays.length;
          const cycleNum = progressEntry.cycle;
          const pct = Math.round((doneCount / 30) * 100);
          const showProCrown = plan.isStrictlyPro || plan.id === 'weight_loss';

          return (
            <button
              key={plan.id}
              type="button"
              onClick={() => {
                onSelectPlan(plan.id);
                if (!isPro && plan.isStrictlyPro) {
                  onOpenProModal();
                }
              }}
              aria-pressed={active}
              className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
                active
                  ? 'border-[#C6FF00] bg-[#161D2B]'
                  : 'border-white/10 bg-[#090B0F] hover:border-white/25'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      plan.isStrictlyPro
                        ? 'bg-amber-400/15 text-amber-400 border border-amber-400/35'
                        : plan.id === 'weight_loss'
                          ? 'bg-orange-500/15 text-orange-300 border border-orange-400/30'
                          : 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-sm font-bold text-[#F2F5F8] truncate">
                      <span className="truncate">{copy.title}</span>
                      {showProCrown && (
                        <Crown
                          className="h-3.5 w-3.5 shrink-0 text-amber-400 fill-amber-400/35"
                          aria-hidden="true"
                        />
                      )}
                    </p>
                    <p className="text-xs text-[#9CA3AF] truncate">{copy.subtitle}</p>
                  </div>
                </div>
              </div>

              <div className="mt-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span
                    className={`font-semibold truncate ${
                      plan.isStrictlyPro
                        ? 'text-amber-300'
                        : plan.id === 'stay_fit'
                          ? 'text-emerald-300'
                          : 'text-[#CBD5E1]'
                    }`}
                  >
                    {copy.accessBadge}
                  </span>
                  <span className="font-mono font-bold text-[#CBD5E1] tabular-nums shrink-0">
                    {formatCycleLabel(language, cycleNum, active)} · {doneCount}/30
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full transition-all ${
                      plan.isStrictlyPro ? 'bg-amber-400' : 'bg-[#C6FF00]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Day 1 to Day 30 Calendar Grid */}
      <div className="rounded-2xl border border-white/10 bg-[#090B0F] p-3.5 sm:p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-[#F2F5F8]">
              {activePlan.translations[language].title}
            </span>
            <span className="text-xs text-[#64748B]" aria-hidden="true">·</span>
            <span className="text-xs font-semibold text-[#C6FF00] tabular-nums">
              {activeCycleBadgeText}
            </span>
            <span className="text-xs text-[#64748B]" aria-hidden="true">·</span>
            <span className="text-xs text-[#9CA3AF]">
              {completedDays.length}/30 {pack.ui.planProgressText}
            </span>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-[#9CA3AF]">
            <span className="inline-flex items-center gap-1">
              <Moon className="h-3 w-3 text-[#22D3EE]" aria-hidden="true" />
              <span>{pack.ui.planRestDayTitle}</span>
            </span>
            {!isPro && (
              <span className="inline-flex items-center gap-1 text-amber-300">
                <Crown className="h-3 w-3 text-amber-400 fill-amber-400/35" aria-hidden="true" />
                <span>Pro</span>
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-6 md:grid-cols-10 sm:gap-2">
          {Array.from({ length: 30 }, (_, idx) => {
            const day = idx + 1;
            const restDay = isPlanRestDay(day);
            const proLocked = !isPro && isPlanDayProLocked(selectedPlanId, day);
            const done = completedDays.includes(day);
            const selected = selectedDay === day;

            return (
              <button
                key={day}
                type="button"
                onClick={() => {
                  onSelectDay(day);
                  if (proLocked) {
                    onOpenProModal();
                  }
                }}
                aria-pressed={selected}
                aria-label={`${formatDayLabel(day)}${restDay ? ` — ${pack.ui.planRestDayTitle}` : ''}${proLocked ? ' (Pro)' : ''}`}
                className={`relative flex min-h-[52px] flex-col items-center justify-center rounded-xl border px-1.5 py-1.5 text-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
                  selected
                    ? proLocked
                      ? 'border-amber-400 bg-amber-400/15 text-[#F2F5F8]'
                      : restDay
                        ? 'border-[#22D3EE] bg-[#22D3EE]/15 text-[#F2F5F8]'
                        : 'border-[#C6FF00] bg-[#C6FF00]/15 text-[#F2F5F8]'
                    : proLocked
                      ? 'border-amber-400/20 bg-[#131722] text-[#94A3B8] hover:border-amber-400/50'
                      : done
                        ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200 hover:border-emerald-400/60'
                        : restDay
                          ? 'border-[#22D3EE]/25 bg-[#101926] text-[#BAE6FD] hover:border-[#22D3EE]/60'
                          : 'border-white/10 bg-[#131720] text-[#E2E8F0] hover:border-white/25'
                }`}
              >
                <span className="font-mono text-xs font-bold tabular-nums leading-none">
                  {day}
                </span>

                <span className="mt-1 flex items-center justify-center gap-0.5 text-[10px] font-semibold leading-none">
                  {proLocked ? (
                    <Crown className="h-3 w-3 text-amber-400 fill-amber-400/35" aria-hidden="true" />
                  ) : done ? (
                    <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                  ) : restDay ? (
                    <Moon className="h-3 w-3 text-[#22D3EE]" aria-hidden="true" />
                  ) : (
                    <span className="text-[#94A3B8] truncate max-w-[42px]">{pack.ui.planDayLabel}</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Day Summary + Action */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#F2F5F8]">
              {activeCycleBadgeText}
              <span aria-hidden="true"> · </span>
              {formatDayLabel(selectedDay)}
              <span aria-hidden="true"> · </span>
              {isSelectedRest ? (
                <span className="text-[#22D3EE]">{pack.ui.planRestDayTitle}</span>
              ) : (
                <span className="text-[#C6FF00]">
                  {dayExerciseCount} {pack.ui.exercisesCountLabel}
                </span>
              )}
            </p>
            <p className="text-xs text-[#9CA3AF]">
              {isSelectedProLocked
                ? pack.ui.proLockedHint
                : isSelectedRest
                  ? pack.ui.planRestDayDesc
                  : pack.ui.planDayExercisesLabel}
            </p>
          </div>

          {isSelectedProLocked ? (
            <button
              type="button"
              onClick={onOpenProModal}
              className="flex min-h-[44px] max-w-full items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-center text-xs font-bold leading-snug text-[#090B0F] hover:bg-amber-300 cursor-pointer"
            >
              <Crown className="h-4 w-4 shrink-0 fill-current" />
              <span>{pack.ui.goPro}</span>
            </button>
          ) : isSelectedRest ? (
            <button
              type="button"
              onClick={() => onCompleteRestDay(selectedDay)}
              disabled={isSelectedDone}
              className={`flex min-h-[44px] max-w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-center text-xs font-bold leading-snug ${
                isSelectedDone
                  ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 cursor-default'
                  : 'bg-[#22D3EE] text-[#090B0F] hover:bg-[#38BDF8] cursor-pointer'
              }`}
            >
              <Check className="h-4 w-4 shrink-0" />
              <span>{isSelectedDone ? pack.ui.planRestDoneLabel : pack.ui.planMarkRestDoneAction}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onStartDay}
              className="flex min-h-[44px] max-w-full items-center justify-center gap-1.5 rounded-xl bg-[#C6FF00] px-4 py-2 text-center text-xs font-bold leading-snug text-[#090B0F] hover:bg-[#D5FF3D] cursor-pointer"
            >
              <Play className="h-4 w-4 shrink-0 fill-current" />
              <span>
                {pack.ui.planStartDayAction} ({formatDayLabel(selectedDay)})
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
