import { Check, Crown, Lock, Moon, Play } from 'lucide-react';
import { LANGUAGE_PACKS } from '../data/translations';
import { formatSetsRepsLabel, getDumbbellWeightBadge } from '../utils/dumbbellWeights';
import {
  EquipmentCategory,
  ExerciseDefinition,
  InjuryMode,
  LanguageCode,
  ProgramFilter,
  ProgressiveOverloadLevel,
  WorkoutPhase,
} from '../types/workout';

interface ExerciseQueueProps {
  language: LanguageCode;
  exercises: ExerciseDefinition[];
  activeExerciseId: string;
  completedIds: Set<string>;
  phase: WorkoutPhase;
  equipmentCategory: EquipmentCategory;
  filter: ProgramFilter;
  injuryMode: InjuryMode;
  workSeconds: number;
  restSeconds: number;
  isPro: boolean;
  overloadLevel?: ProgressiveOverloadLevel;
  forceLockedPlanDay?: boolean;
  onChangeFilter: (filter: ProgramFilter) => void;
  onSelectExercise: (exercise: ExerciseDefinition) => void;
}

export function ExerciseQueue({
  language,
  exercises,
  activeExerciseId,
  completedIds,
  phase,
  equipmentCategory,
  filter,
  injuryMode,
  workSeconds,
  restSeconds,
  isPro,
  overloadLevel = 'week1_2',
  forceLockedPlanDay = false,
  onChangeFilter,
  onSelectExercise,
}: ExerciseQueueProps) {
  const pack = LANGUAGE_PACKS[language];
  const dynamicSetsRepsLabel = formatSetsRepsLabel(pack.ui, overloadLevel);

  const filterButtons: { key: ProgramFilter; label: string; isCrown?: boolean }[] = [
    { key: 'all', label: pack.ui.filterAll },
    { key: 'cardio', label: pack.ui.filterCardio },
    { key: 'strength', label: pack.ui.filterStrength },
    ...(equipmentCategory === 'free_exercises'
      ? []
      : [{ key: 'pro' as const, label: pack.ui.filterPro, isCrown: true }]),
  ];

  return (
    <aside className="rounded-3xl border border-white/10 bg-[#10141D] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold tracking-wide text-[#F2F5F8]">
            {pack.ui.circuitHeading}
          </h2>
          <p className="text-xs text-[#9CA3AF]">
            <span className="tabular-nums">{exercises.length}</span> {pack.ui.exercisesCountLabel}
            <span aria-hidden="true"> · </span>
            {equipmentCategory === 'dumbbells' ? (
              <span>{dynamicSetsRepsLabel}</span>
            ) : equipmentCategory === 'yoga_times' ? (
              <>
                <span>{pack.ui.yogaQueueDurationRange}</span>
                <span aria-hidden="true"> · </span>
                <span className="tabular-nums">{restSeconds}{pack.ui.secondsUnit} {pack.ui.restDurationLabel}</span>
              </>
            ) : equipmentCategory === 'womens_special' ? (
              <>
                <span className="tabular-nums">{restSeconds}{pack.ui.secondsUnit} {pack.ui.restDurationLabel}</span>
              </>
            ) : equipmentCategory === 'express_30m' ? (
              <>
                <span>{pack.ui.expressDurationTag}</span>
                <span aria-hidden="true"> · </span>
                <span className="tabular-nums">15–20{pack.ui.secondsUnit} {pack.ui.restDurationLabel}</span>
              </>
            ) : (
              <>
                <span className="tabular-nums">{workSeconds}{pack.ui.secondsUnit} {pack.ui.workDurationLabel}</span>
                <span aria-hidden="true"> · </span>
                <span className="tabular-nums">{restSeconds}{pack.ui.secondsUnit} {pack.ui.restDurationLabel}</span>
              </>
            )}
            {injuryMode !== 'none' && (
              <>
                <span aria-hidden="true"> · </span>
                <span className="text-[#22D3EE]">{pack.ui.safeAdaptedBadge}</span>
              </>
            )}
          </p>
        </div>
      </div>

      {/* Sub-filter Tabs (shown for All Moves, No Equipment, and Free Exercises) */}
      {equipmentCategory !== 'dumbbells' &&
        equipmentCategory !== 'plans_30d' &&
        equipmentCategory !== 'weekly_routine' &&
        equipmentCategory !== 'yoga_times' &&
        equipmentCategory !== 'womens_special' &&
        equipmentCategory !== 'express_30m' &&
        equipmentCategory !== 'warmup_routine' && (
        <div
          className={`mt-4 grid gap-1 rounded-xl bg-[#090B0F] p-1 border border-white/10 ${
            filterButtons.length === 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'
          }`}
        >
          {filterButtons.map((btn) => {
            const active = filter === btn.key;
            return (
              <button
                key={btn.key}
                type="button"
                onClick={() => onChangeFilter(btn.key)}
                aria-pressed={active}
                className={`flex min-h-[38px] min-w-0 items-center justify-center gap-1 rounded-lg px-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
                  active
                    ? 'bg-[#1D2432] text-[#C6FF00]'
                    : 'text-[#9CA3AF] hover:text-[#F2F5F8]'
                }`}
              >
                {btn.isCrown && (
                  <Crown className="h-3 w-3 shrink-0 text-amber-400 fill-amber-400/30" aria-hidden="true" />
                )}
                <span className="truncate">{btn.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Exercise Rows or Rest Day State */}
      {exercises.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-[#22D3EE]/30 bg-[#0D1520] p-5 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#22D3EE]/35 bg-[#22D3EE]/15 text-[#22D3EE]">
            <Moon className="h-5 w-5" />
          </div>
          <p className="mt-3 text-base font-bold text-[#F2F5F8]">
            {equipmentCategory === 'weekly_routine' ? pack.ui.weeklySundayTitle : pack.ui.planRestDayTitle}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">
            {equipmentCategory === 'weekly_routine' ? pack.ui.weeklySundaySpeech : pack.ui.planRestDayDesc}
          </p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-white/5">
          {exercises.map((exercise, idx) => {
            const copy = exercise.translations[language];
            const isCurrent = exercise.id === activeExerciseId && phase !== 'completed';
            const isDone = completedIds.has(exercise.id);
            const isLocked = Boolean(forceLockedPlanDay || (exercise.isPro && !isPro));
            const showCrown = Boolean(forceLockedPlanDay || exercise.isPro);
            const durationOrReps = exercise.repsSpec
              ? equipmentCategory === 'womens_special' || equipmentCategory === 'express_30m'
                ? pack.ui.setsRepsTemplate
                    .replace('{sets}', String(exercise.repsSpec.sets))
                    .replace('{reps}', String(exercise.repsSpec.reps))
                : dynamicSetsRepsLabel
              : `${
                  equipmentCategory === 'yoga_times' ||
                  equipmentCategory === 'warmup_routine' ||
                  equipmentCategory === 'womens_special' ||
                  equipmentCategory === 'express_30m'
                    ? exercise.workSeconds
                    : workSeconds
                }${pack.ui.secondsUnit}`;
            const rowScheduleLabel =
              equipmentCategory === 'express_30m'
                ? `${durationOrReps} · ${exercise.restSeconds}${pack.ui.secondsUnit} ${pack.ui.restDurationLabel}`
                : durationOrReps;
            const weightBadge =
              exercise.equipment === 'dumbbells'
                ? getDumbbellWeightBadge(exercise.id, pack.ui, overloadLevel)
                : null;

          return (
            <li key={exercise.id}>
              <button
                type="button"
                onClick={() => onSelectExercise(exercise)}
                className={`flex min-h-[60px] w-full items-center justify-between gap-3 rounded-xl px-3 py-3 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF00] ${
                  isCurrent ? 'bg-[#18202C]' : 'hover:bg-white/[0.03]'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold tabular-nums ${
                      isLocked
                        ? 'bg-amber-400/15 text-amber-400'
                        : isCurrent
                          ? 'bg-[#C6FF00] text-[#090B0F]'
                          : isDone
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-[#171C26] text-[#9CA3AF]'
                    }`}
                  >
                    {isLocked ? (
                      <Lock className="h-3.5 w-3.5" />
                    ) : isDone && !isCurrent ? (
                      <Check className="h-4 w-4" />
                    ) : isCurrent && phase === 'workout' ? (
                      <Play className="h-3.5 w-3.5 fill-current" />
                    ) : (
                      String(idx + 1).padStart(2, '0')
                    )}
                  </span>

                  <div className="min-w-0">
                    <p
                      className={`flex items-center gap-1.5 truncate text-sm font-semibold ${
                        isCurrent ? 'text-[#F2F5F8]' : 'text-[#CBD5E1]'
                      }`}
                    >
                      <span className="truncate">{copy.name}</span>
                      {showCrown && (
                        <Crown
                          className="h-3.5 w-3.5 shrink-0 text-amber-400 fill-amber-400/30"
                          aria-hidden="true"
                        />
                      )}
                    </p>
                    <p className="truncate text-xs text-[#94A3B8]">
                      {isLocked ? pack.ui.proLockedHint : copy.target}
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums font-medium text-[#CBD5E1]">{rowScheduleLabel}</span>
                    </p>
                    {weightBadge && (
                      <span
                        title={pack.ui.suggestedWeightLabel}
                        className="mt-1 inline-flex max-w-full flex-wrap items-center rounded-md border border-cyan-400/25 bg-cyan-400/10 px-2 py-0.5 text-[11px] font-semibold leading-tight text-cyan-200"
                      >
                        {weightBadge}
                      </span>
                    )}
                  </div>
                </div>

                <span className="shrink-0 font-mono text-xs tabular-nums text-[#64748B]">
                  {exercise.kcalEstimate} {pack.ui.kcalUnit}
                </span>
              </button>
            </li>
          );
          })}
        </ul>
      )}

      {exercises.length > 0 && (
        <p className="mt-3 text-center text-xs text-[#64748B]">{pack.ui.tapToJumpHint}</p>
      )}
    </aside>
  );
}
