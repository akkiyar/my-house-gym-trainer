import {
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  Dumbbell,
  Flower2,
  Layers,
  ShieldCheck,
  Sparkles,
  Timer,
  UserCheck,
  Zap,
} from 'lucide-react';
import { LANGUAGE_PACKS } from '../data/translations';
import { EquipmentCategory, InjuryMode, LanguageCode, SessionMode } from '../types/workout';

interface InjuryFilterBarProps {
  language: LanguageCode;
  equipmentCategory: EquipmentCategory;
  injuryMode: InjuryMode;
  sessionMode: SessionMode;
  onSelectEquipmentCategory: (cat: EquipmentCategory) => void;
  onSelectInjuryMode: (mode: InjuryMode) => void;
  onSelectSessionMode: (mode: SessionMode) => void;
}

export function InjuryFilterBar({
  language,
  equipmentCategory,
  injuryMode,
  sessionMode,
  onSelectEquipmentCategory,
  onSelectInjuryMode,
  onSelectSessionMode,
}: InjuryFilterBarProps) {
  const pack = LANGUAGE_PACKS[language];

  const categoryOptions: { key: EquipmentCategory; label: string; icon?: typeof Layers }[] = [
    { key: 'all', label: pack.ui.filterAll, icon: Layers },
    { key: 'warmup_routine', label: pack.ui.filterWarmupRoutine },
    { key: 'no_equipment', label: pack.ui.filterNoEquipment, icon: UserCheck },
    { key: 'free_exercises', label: pack.ui.filterFreeExercises, icon: CheckCircle2 },
    { key: 'dumbbells', label: pack.ui.filterDumbbells, icon: Dumbbell },
    { key: 'plans_30d', label: pack.ui.filterPlans30, icon: CalendarDays },
    { key: 'weekly_routine', label: pack.ui.filterWeeklyRoutine, icon: CalendarRange },
    { key: 'yoga_times', label: pack.ui.filterYogaTimes, icon: Flower2 },
    { key: 'womens_special', label: pack.ui.filterWomensSpecial, icon: Sparkles },
    { key: 'express_30m', label: pack.ui.filterExpress30m, icon: Timer },
  ];

  const injuryOptions: { key: InjuryMode; label: string }[] = [
    { key: 'none', label: pack.ui.injuryNone },
    { key: 'knee', label: pack.ui.injuryKnee },
    { key: 'back', label: pack.ui.injuryBack },
  ];

  const moodOptions: { key: SessionMode; label: string }[] = [
    { key: 'standard', label: pack.ui.moodStandard },
    { key: 'express', label: pack.ui.moodExpress },
    { key: 'low_energy', label: pack.ui.moodLowEnergy },
  ];

  return (
    <div className="mb-4 space-y-3">
      {/* Main Category Tabs */}
      <nav
        id="workouts-categories-section"
        aria-label={pack.ui.equipmentFilterLabel}
        className="scroll-mt-20 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5 rounded-2xl border border-white/10 bg-[#10141D] p-1.5"
      >
        {categoryOptions.map((cat) => {
          const Icon = cat.icon;
          const active = equipmentCategory === cat.key;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => onSelectEquipmentCategory(cat.key)}
              aria-pressed={active}
              title={cat.label}
              className={`flex min-h-[44px] min-w-0 overflow-hidden items-center justify-center gap-1.5 rounded-xl px-2 text-xs sm:text-[13px] font-bold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
                active
                  ? 'bg-[#C6FF00] text-[#090B0F]'
                  : 'text-[#CBD5E1] hover:bg-white/[0.04] hover:text-[#F2F5F8]'
              }`}
            >
              {Icon && <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />}
              <span className="truncate">{cat.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Secondary Row: Mood & Pace + Pain / Injury Filter */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <section
          aria-label={pack.ui.sessionMoodLabel}
          className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-[#10141D] px-3.5 sm:px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs font-semibold text-[#CBD5E1] shrink-0">
            <Zap
              className={`h-4 w-4 shrink-0 ${
                sessionMode === 'standard' ? 'text-[#9CA3AF]' : 'text-[#C6FF00]'
              }`}
            />
            <span>{pack.ui.sessionMoodLabel}</span>
          </div>

          <div className="flex flex-wrap gap-1 rounded-xl bg-[#090B0F] p-1 border border-white/10 sm:grid sm:grid-cols-3">
            {moodOptions.map((opt) => {
              const active = sessionMode === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => onSelectSessionMode(opt.key)}
                  aria-pressed={active}
                  className={`flex-1 min-w-0 min-h-[36px] rounded-lg px-2 sm:px-2.5 py-1 text-center text-xs font-semibold leading-tight transition-colors sm:whitespace-nowrap sm:truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
                    active
                      ? 'bg-[#C6FF00] text-[#090B0F]'
                      : 'text-[#9CA3AF] hover:text-[#F2F5F8]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>

        <section
          id="injury-safety-section"
          aria-label={pack.ui.injuryFilterLabel}
          className="scroll-mt-20 flex flex-col gap-2 rounded-2xl border border-white/10 bg-[#10141D] px-3.5 sm:px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs font-semibold text-[#CBD5E1]">
            <ShieldCheck
              className={`h-4 w-4 shrink-0 ${
                injuryMode === 'none' ? 'text-[#9CA3AF]' : 'text-[#22D3EE]'
              }`}
            />
            <span>{pack.ui.injuryFilterLabel}</span>
            {injuryMode !== 'none' && (
              <>
                <span className="text-white/20" aria-hidden="true">·</span>
                <span className="text-[#22D3EE]">{pack.ui.safeAdaptedBadge}</span>
              </>
            )}
          </div>

          <div className="flex flex-wrap gap-1 rounded-xl bg-[#090B0F] p-1 border border-white/10 sm:grid sm:grid-cols-3">
            {injuryOptions.map((opt) => {
              const active = injuryMode === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => onSelectInjuryMode(opt.key)}
                  aria-pressed={active}
                  className={`flex-1 min-w-0 min-h-[36px] rounded-lg px-2 sm:px-2.5 py-1 text-center text-xs font-semibold leading-tight transition-colors sm:whitespace-nowrap sm:truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
                    active
                      ? opt.key === 'none'
                        ? 'bg-[#C6FF00] text-[#090B0F]'
                        : 'bg-[#22D3EE] text-[#090B0F]'
                      : 'text-[#9CA3AF] hover:text-[#F2F5F8]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
