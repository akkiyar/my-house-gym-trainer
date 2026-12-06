import { ExerciseDefinition, ExerciseId, InjuryMode, PlanId, ThirtyDayPlanDefinition } from '../types/workout';
import { EXERCISES } from './translations';

export const THIRTY_DAY_PLANS: ThirtyDayPlanDefinition[] = [
  {
    id: 'weight_loss',
    isStrictlyPro: false,
    freeDaysMax: 3,
    exercisePool: [
      'jumping_jacks',
      'high_knees',
      'squats',
      'russian_twists',
      'bicycle_crunches',
      'mountain_climbers',
      'power_burpees',
      'dumbbell_thrusters',
    ],
    translations: {
      en: {
        title: '30 Days Weight Loss',
        subtitle: 'Fat Burn & Cardio',
        accessBadge: 'Days 1–3 Free · 4–30 Pro',
      },
      hi: {
        title: '30 दिन वेट लॉस',
        subtitle: 'फैट बर्न और कार्डियो',
        accessBadge: 'दिन 1–3 फ्री · 4–30 प्रो',
      },
      zh: {
        title: '30天减脂塑形',
        subtitle: '燃脂心肺循环',
        accessBadge: '前3天免费 · 4–30天 Pro',
      },
      ru: {
        title: '30 дней: Похудение',
        subtitle: 'Жиросжигание и кардио',
        accessBadge: 'Дни 1–3 бесплатно · 4–30 Pro',
      },
    },
  },
  {
    id: 'muscle_gain',
    isStrictlyPro: true,
    freeDaysMax: 0,
    exercisePool: [
      'push_ups',
      'dumbbell_bicep_curls',
      'hammer_curls',
      'overhead_tricep_extension',
      'tricep_kickbacks',
      'dumbbell_floor_press',
      'dumbbell_flyes',
      'dumbbell_shoulder_press',
      'lateral_raises',
      'bent_over_rows',
      'goblet_squats',
      'dumbbell_lunges',
      'dumbbell_deadlifts',
      'renegade_rows',
      'dumbbell_pullovers',
    ],
    translations: {
      en: {
        title: '30 Days Muscle Gain',
        subtitle: 'Strength & Hypertrophy',
        accessBadge: 'Pro Plan',
      },
      hi: {
        title: '30 दिन मसल गेन',
        subtitle: 'स्ट्रेंथ और हाइपरट्रॉफी',
        accessBadge: 'प्रो प्लान',
      },
      zh: {
        title: '30天增肌强化',
        subtitle: '力量与肌肥大',
        accessBadge: 'Pro 专属',
      },
      ru: {
        title: '30 дней: Набор массы',
        subtitle: 'Сила и гипертрофия',
        accessBadge: 'План Pro',
      },
    },
  },
  {
    id: 'stay_fit',
    isStrictlyPro: false,
    freeDaysMax: 30,
    exercisePool: [
      'jumping_jacks',
      'push_ups',
      'squats',
      'reverse_lunges',
      'plank_hold',
      'glute_bridges',
      'cobra_stretch',
    ],
    translations: {
      en: {
        title: '30 Days Stay Fit',
        subtitle: 'Daily Wellness & Mobility',
        accessBadge: '100% Free',
      },
      hi: {
        title: '30 दिन स्टे फिट',
        subtitle: 'दैनिक फिटनेस और मोबिलिटी',
        accessBadge: '100% फ्री',
      },
      zh: {
        title: '30天保持健康',
        subtitle: '日常活力与柔韧',
        accessBadge: '全程免费',
      },
      ru: {
        title: '30 дней: В форме',
        subtitle: 'Тонус и подвижность',
        accessBadge: '100% бесплатно',
      },
    },
  },
];

const EXERCISE_BY_ID = new Map<ExerciseId, ExerciseDefinition>(
  EXERCISES.map((ex) => [ex.id, ex]),
);

export function isPlanRestDay(day: number): boolean {
  return day % 7 === 0;
}

export function isPlanDayProLocked(planId: PlanId, day: number): boolean {
  const plan = THIRTY_DAY_PLANS.find((p) => p.id === planId);
  if (!plan) return false;
  if (plan.isStrictlyPro) return true;
  return day > plan.freeDaysMax;
}

const MUSCLE_GAIN_WEEKLY_SPLITS: Record<number, ExerciseId[]> = {
  1: ['push_ups', 'dumbbell_floor_press', 'dumbbell_flyes', 'dumbbell_bicep_curls', 'overhead_tricep_extension'],
  2: ['bent_over_rows', 'renegade_rows', 'dumbbell_pullovers', 'dumbbell_shoulder_press', 'lateral_raises'],
  3: ['goblet_squats', 'dumbbell_lunges', 'dumbbell_deadlifts', 'hammer_curls', 'tricep_kickbacks'],
  4: ['dumbbell_floor_press', 'bent_over_rows', 'dumbbell_shoulder_press', 'dumbbell_pullovers', 'dumbbell_bicep_curls'],
  5: ['push_ups', 'hammer_curls', 'tricep_kickbacks', 'lateral_raises', 'renegade_rows'],
  6: ['goblet_squats', 'dumbbell_deadlifts', 'dumbbell_flyes', 'overhead_tricep_extension', 'dumbbell_lunges'],
};

const WEIGHT_LOSS_FREE_ROTATIONS: Record<number, ExerciseId[]> = {
  1: ['jumping_jacks', 'squats', 'russian_twists', 'high_knees', 'bicycle_crunches'],
  2: ['high_knees', 'russian_twists', 'jumping_jacks', 'bicycle_crunches', 'squats'],
  3: ['jumping_jacks', 'high_knees', 'squats', 'bicycle_crunches', 'russian_twists'],
};

const WEIGHT_LOSS_PRO_SPLITS: Record<number, ExerciseId[]> = {
  1: ['jumping_jacks', 'high_knees', 'squats', 'russian_twists', 'mountain_climbers', 'bicycle_crunches'],
  2: ['jumping_jacks', 'power_burpees', 'squats', 'bicycle_crunches', 'dumbbell_thrusters', 'russian_twists'],
  3: ['high_knees', 'mountain_climbers', 'russian_twists', 'dumbbell_thrusters', 'bicycle_crunches', 'power_burpees'],
  4: ['jumping_jacks', 'dumbbell_thrusters', 'high_knees', 'mountain_climbers', 'russian_twists', 'squats'],
  5: ['power_burpees', 'squats', 'bicycle_crunches', 'high_knees', 'dumbbell_thrusters', 'russian_twists'],
  6: ['jumping_jacks', 'high_knees', 'mountain_climbers', 'power_burpees', 'dumbbell_thrusters', 'bicycle_crunches'],
};

const STAY_FIT_ROTATIONS: Record<number, ExerciseId[]> = {
  1: ['jumping_jacks', 'push_ups', 'squats', 'plank_hold', 'glute_bridges', 'cobra_stretch'],
  2: ['jumping_jacks', 'reverse_lunges', 'push_ups', 'glute_bridges', 'plank_hold', 'cobra_stretch'],
  3: ['squats', 'push_ups', 'reverse_lunges', 'glute_bridges', 'plank_hold', 'cobra_stretch'],
  4: ['jumping_jacks', 'squats', 'reverse_lunges', 'plank_hold', 'glute_bridges', 'cobra_stretch'],
  5: ['jumping_jacks', 'push_ups', 'reverse_lunges', 'glute_bridges', 'plank_hold', 'cobra_stretch'],
  6: ['jumping_jacks', 'push_ups', 'squats', 'reverse_lunges', 'plank_hold', 'glute_bridges', 'cobra_stretch'],
};

export function getPlanDaySchedule(
  planId: PlanId,
  day: number,
  injuryMode: InjuryMode,
): ExerciseDefinition[] {
  if (isPlanRestDay(day)) return [];

  const weekSlot = day % 7; // 1..6
  let ids: ExerciseId[];

  if (planId === 'weight_loss') {
    ids =
      day <= 3
        ? WEIGHT_LOSS_FREE_ROTATIONS[day] ?? WEIGHT_LOSS_FREE_ROTATIONS[1]
        : WEIGHT_LOSS_PRO_SPLITS[weekSlot] ?? WEIGHT_LOSS_PRO_SPLITS[1];
  } else if (planId === 'muscle_gain') {
    ids = MUSCLE_GAIN_WEEKLY_SPLITS[weekSlot] ?? MUSCLE_GAIN_WEEKLY_SPLITS[1];
  } else {
    ids = STAY_FIT_ROTATIONS[weekSlot] ?? STAY_FIT_ROTATIONS[1];
  }

  const list = ids
    .map((id) => EXERCISE_BY_ID.get(id))
    .filter((ex): ex is ExerciseDefinition => Boolean(ex));

  if (injuryMode === 'none') return list;

  const safeList = list.filter((ex) => !ex.contraindications.includes(injuryMode));
  if (safeList.length > 0) return safeList;

  const fallbackIds: ExerciseId[] = ['glute_bridges', 'cobra_stretch', 'plank_hold'];
  return fallbackIds
    .map((id) => EXERCISE_BY_ID.get(id))
    .filter((ex): ex is ExerciseDefinition => Boolean(ex));
}
