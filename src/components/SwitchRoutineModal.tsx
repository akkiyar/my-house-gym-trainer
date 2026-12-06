import {
  CalendarRange,
  Check,
  Crown,
  Dumbbell,
  Flame,
  Flower2,
  HeartPulse,
  X,
} from 'lucide-react';
import { THIRTY_DAY_PLANS } from '../data/plans';
import { LANGUAGE_PACKS } from '../data/translations';
import { EquipmentCategory, LanguageCode, PlanId, PlanProgressMap } from '../types/workout';
import { formatCycleLabel } from './ThirtyDayPlansPanel';

interface SwitchRoutineModalProps {
  isOpen: boolean;
  language: LanguageCode;
  activeCategory: EquipmentCategory;
  selectedPlanId: PlanId;
  planProgress: PlanProgressMap;
  weeklyCompletedCount: number;
  yogaWeeklyCompletedCount: number;
  isPro: boolean;
  onSelectPlan: (planId: PlanId) => void;
  onSelectWeeklyRoutine: () => void;
  onSelectYogaTimes: () => void;
  onOpenProModal: () => void;
  onClose: () => void;
}

const PLAN_ICONS: Record<PlanId, typeof Flame> = {
  weight_loss: Flame,
  muscle_gain: Dumbbell,
  stay_fit: HeartPulse,
};

export function SwitchRoutineModal({
  isOpen,
  language,
  activeCategory,
  selectedPlanId,
  planProgress,
  weeklyCompletedCount,
  yogaWeeklyCompletedCount,
  isPro,
  onSelectPlan,
  onSelectWeeklyRoutine,
  onSelectYogaTimes,
  onOpenProModal,
  onClose,
}: SwitchRoutineModalProps) {
  if (!isOpen) return null;

  const pack = LANGUAGE_PACKS[language];
  const isWeeklyActive = activeCategory === 'weekly_routine';
  const isYogaActive = activeCategory === 'yoga_times';

  const handleChoose30DayPlan = (planId: PlanId, isStrictlyPro: boolean) => {
    if (isStrictlyPro && !isPro) {
      onClose();
      onOpenProModal();
      return;
    }
    onClose();
    onSelectPlan(planId);
  };

  const handleChooseWeeklyRoutine = () => {
    if (!isPro) {
      onClose();
      onOpenProModal();
      return;
    }
    onClose();
    onSelectWeeklyRoutine();
  };

  const handleChooseYogaTimes = () => {
    onClose();
    onSelectYogaTimes();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="switch-routine-dialog-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl border border-white/15 bg-[#10141D] p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3
              id="switch-routine-dialog-title"
              className="font-display text-xl font-bold text-[#F2F5F8]"
            >
              {pack.ui.planSwitchTitle}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#9CA3AF]">
              {pack.ui.planSwitchSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={pack.ui.closeLabel}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#171C26] text-[#CBD5E1] hover:text-[#F2F5F8] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {/* 3 Existing 30-Day Plans */}
          {THIRTY_DAY_PLANS.map((plan) => {
            const Icon = PLAN_ICONS[plan.id];
            const copy = plan.translations[language];
            const isCurrent = activeCategory === 'plans_30d' && plan.id === selectedPlanId;
            const entry = planProgress[plan.id] ?? { cycle: 1, completedDays: [] };
            const cycleText = formatCycleLabel(language, entry.cycle, isCurrent);
            const needsPro = plan.isStrictlyPro && !isPro;

            return (
              <div
                key={plan.id}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 ${
                  isCurrent ? 'border-[#C6FF00] bg-[#161D2B]' : 'border-white/10 bg-[#090B0F]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      plan.isStrictlyPro
                        ? 'bg-amber-400/15 text-amber-400 border border-amber-400/35'
                        : plan.id === 'weight_loss'
                          ? 'bg-orange-500/15 text-orange-300 border border-orange-400/30'
                          : 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-sm font-bold text-[#F2F5F8] truncate">
                      <span className="truncate">{copy.title}</span>
                      {(plan.isStrictlyPro || plan.id === 'weight_loss') && (
                        <Crown
                          className="h-3.5 w-3.5 shrink-0 text-amber-400 fill-amber-400/35"
                          aria-hidden="true"
                        />
                      )}
                    </p>
                    <p className="text-xs text-[#9CA3AF] truncate tabular-nums">
                      {copy.accessBadge} · {cycleText} · {entry.completedDays.length}/30
                    </p>
                  </div>
                </div>

                {isCurrent ? (
                  <span className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#C6FF00]/40 bg-[#C6FF00]/15 px-3 text-xs font-bold text-[#C6FF00] whitespace-nowrap shrink-0">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{pack.ui.planCurrentBadge}</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleChoose30DayPlan(plan.id, plan.isStrictlyPro)}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
                      needsPro
                        ? 'bg-amber-400 text-[#090B0F] hover:bg-amber-300'
                        : 'bg-[#C6FF00] text-[#090B0F] hover:bg-[#D5FF3D]'
                    }`}
                  >
                    {needsPro && <Crown className="h-3.5 w-3.5 fill-current" aria-hidden="true" />}
                    <span>{pack.ui.planSwitchSelectAction}</span>
                  </button>
                )}
              </div>
            );
          })}

          {/* 4th Card: Endless Weekly Gym Routine (Mon–Sat) */}
          <div
            className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 ${
              isWeeklyActive ? 'border-[#C6FF00] bg-[#161D2B]' : 'border-white/10 bg-[#090B0F]'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-400 border border-amber-400/35">
                <CalendarRange className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-sm font-bold text-[#F2F5F8] truncate">
                  <span className="truncate">{pack.ui.weeklyHeading}</span>
                  <Crown
                    className="h-3.5 w-3.5 shrink-0 text-amber-400 fill-amber-400/35"
                    aria-hidden="true"
                  />
                </p>
                <p className="text-xs text-[#9CA3AF] truncate tabular-nums">
                  {pack.ui.weeklySwitchCardSubtitle} · {pack.ui.weeklyCompletedCountLabel}:{' '}
                  {weeklyCompletedCount}/7
                </p>
              </div>
            </div>

            {isWeeklyActive ? (
              <span className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#C6FF00]/40 bg-[#C6FF00]/15 px-3 text-xs font-bold text-[#C6FF00] whitespace-nowrap shrink-0">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{pack.ui.planCurrentBadge}</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={handleChooseWeeklyRoutine}
                className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
                  !isPro
                    ? 'bg-amber-400 text-[#090B0F] hover:bg-amber-300'
                    : 'bg-[#C6FF00] text-[#090B0F] hover:bg-[#D5FF3D]'
                }`}
              >
                {!isPro && <Crown className="h-3.5 w-3.5 fill-current" aria-hidden="true" />}
                <span>{pack.ui.planSwitchSelectAction}</span>
              </button>
            )}
          </div>

          {/* 5th Card: Yoga Times (Mon–Sun) */}
          <div
            className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 ${
              isYogaActive ? 'border-[#22D3EE] bg-[#10212D]' : 'border-white/10 bg-[#090B0F]'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#22D3EE]/15 text-[#22D3EE] border border-[#22D3EE]/35">
                <Flower2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-sm font-bold text-[#F2F5F8] truncate">
                  <span className="truncate">{pack.ui.yogaWeeklyHeading}</span>
                </p>
                <p className="text-xs text-[#9CA3AF] truncate tabular-nums">
                  {pack.ui.yogaSwitchCardSubtitle} · {pack.ui.weeklyCompletedCountLabel}:{' '}
                  {yogaWeeklyCompletedCount}/7
                </p>
              </div>
            </div>

            {isYogaActive ? (
              <span className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#22D3EE]/40 bg-[#22D3EE]/15 px-3 text-xs font-bold text-[#22D3EE] whitespace-nowrap shrink-0">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{pack.ui.planCurrentBadge}</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={handleChooseYogaTimes}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#22D3EE] px-4 text-xs font-bold text-[#090B0F] hover:bg-[#38BDF8] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE]"
              >
                <span>{pack.ui.planSwitchSelectAction}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
