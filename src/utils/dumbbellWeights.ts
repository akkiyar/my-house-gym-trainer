import { ExerciseId, LanguagePack, ProgressiveOverloadLevel } from '../types/workout';

export type DumbbellWeightTier = 'light' | 'medium' | 'heavy';

export interface OverloadSpec {
  extraKg: number;
  sets: number;
  reps: number;
}

export const OVERLOAD_SPEC_MAP: Record<ProgressiveOverloadLevel, OverloadSpec> = {
  week1_2: { extraKg: 0, sets: 3, reps: 12 },
  week3_4: { extraKg: 2.5, sets: 3, reps: 15 },
  month2_plus: { extraKg: 5, sets: 4, reps: 12 },
};

const TIER_BASE_RANGES: Record<
  DumbbellWeightTier,
  { begMin: number; begMax: number; intMin: number; intMax: number }
> = {
  light: { begMin: 2, begMax: 5, intMin: 5, intMax: 10 },
  medium: { begMin: 3, begMax: 7.5, intMin: 7.5, intMax: 15 },
  heavy: { begMin: 5, begMax: 10, intMin: 10, intMax: 20 },
};

const DUMBBELL_WEIGHT_TIER_MAP: Partial<Record<ExerciseId, DumbbellWeightTier>> = {
  // 1. Small / Isolation moves: 2-5 kg (Beg) · 5-10 kg (Int)
  lateral_raises: 'light',
  tricep_kickbacks: 'light',
  dumbbell_flyes: 'light',

  // 2. Medium moves: 3-7.5 kg (Beg) · 7.5-15 kg (Int)
  dumbbell_bicep_curls: 'medium',
  hammer_curls: 'medium',
  dumbbell_shoulder_press: 'medium',
  overhead_tricep_extension: 'medium',
  dumbbell_pullovers: 'medium',

  // 3. Heavy compound moves: 5-10 kg (Beg) · 10-20 kg (Int)
  dumbbell_deadlifts: 'heavy',
  goblet_squats: 'heavy',
  dumbbell_lunges: 'heavy',
  dumbbell_floor_press: 'heavy',
  bent_over_rows: 'heavy',
  renegade_rows: 'heavy',
  dumbbell_thrusters: 'heavy',
};

function formatKg(val: number): string {
  return Number.isInteger(val) ? String(val) : val.toFixed(1).replace(/\.0$/, '');
}

export function formatSetsRepsLabel(
  ui: LanguagePack['ui'],
  overloadLevel: ProgressiveOverloadLevel = 'week1_2',
): string {
  const spec = OVERLOAD_SPEC_MAP[overloadLevel];
  return ui.setsRepsTemplate
    .replace('{sets}', String(spec.sets))
    .replace('{reps}', String(spec.reps));
}

export function getDumbbellWeightBadge(
  exerciseId: ExerciseId,
  ui: LanguagePack['ui'],
  overloadLevel: ProgressiveOverloadLevel = 'week1_2',
): string | null {
  const tier = DUMBBELL_WEIGHT_TIER_MAP[exerciseId];
  if (!tier) return null;

  const base = TIER_BASE_RANGES[tier];
  const extraKg = OVERLOAD_SPEC_MAP[overloadLevel].extraKg;

  return ui.dumbbellWeightBadgeTemplate
    .replace('{begMin}', formatKg(base.begMin + extraKg))
    .replace('{begMax}', formatKg(base.begMax + extraKg))
    .replace('{intMin}', formatKg(base.intMin + extraKg))
    .replace('{intMax}', formatKg(base.intMax + extraKg));
}
