import { ExerciseDefinition, ExerciseId, InjuryMode, WeekdayId, WeeklyDayDefinition } from '../types/workout';
import { EXERCISES } from './translations';

export const WEEKLY_SPLIT_DAYS: WeeklyDayDefinition[] = [
  {
    id: 'mon',
    isRestDay: false,
    isFreeDay: false,
    exerciseIds: [
      'push_ups',
      'dumbbell_floor_press',
      'dumbbell_flyes',
      'dumbbell_pullovers',
      'overhead_tricep_extension',
      'tricep_kickbacks',
    ],
    translations: {
      en: {
        dayName: 'Monday',
        shortName: 'Mon',
        splitTitle: 'Chest & Triceps',
        splitSubtitle: 'Push-Ups, Floor Press, Flyes & Triceps',
      },
      hi: {
        dayName: 'सोमवार',
        shortName: 'सोम',
        splitTitle: 'चेस्ट और ट्राइसेप्स',
        splitSubtitle: 'पुश-अप्स, फ्लोर प्रेस, फ्लाइज़ और ट्राइसेप्स',
      },
      zh: {
        dayName: '星期一',
        shortName: '周一',
        splitTitle: '胸肌与肱三头肌',
        splitSubtitle: '俯卧撑、地板卧推、飞鸟与臂屈伸',
      },
      ru: {
        dayName: 'Понедельник',
        shortName: 'Пн',
        splitTitle: 'Грудь и трицепс',
        splitSubtitle: 'Отжимания, жим, разводки и трицепс',
      },
    },
  },
  {
    id: 'tue',
    isRestDay: false,
    isFreeDay: false,
    exerciseIds: [
      'bent_over_rows',
      'dumbbell_deadlifts',
      'renegade_rows',
      'dumbbell_bicep_curls',
      'hammer_curls',
    ],
    translations: {
      en: {
        dayName: 'Tuesday',
        shortName: 'Tue',
        splitTitle: 'Back & Biceps',
        splitSubtitle: 'Rows, Deadlifts, Renegade Rows & Curls',
      },
      hi: {
        dayName: 'मंगलवार',
        shortName: 'मंगल',
        splitTitle: 'पीठ और बाइसेप्स',
        splitSubtitle: 'डंबल रोज़, डेडलिफ्ट और बाइसेप कर्ल्स',
      },
      zh: {
        dayName: '星期二',
        shortName: '周二',
        splitTitle: '背部与肱二头肌',
        splitSubtitle: '哑铃划船、硬拉、平板划船与弯举',
      },
      ru: {
        dayName: 'Вторник',
        shortName: 'Вт',
        splitTitle: 'Спина и бицепс',
        splitSubtitle: 'Тяги, становая с гантелями и сгибания',
      },
    },
  },
  {
    id: 'wed',
    isRestDay: false,
    isFreeDay: false,
    exerciseIds: [
      'squats',
      'goblet_squats',
      'reverse_lunges',
      'dumbbell_lunges',
      'glute_bridges',
    ],
    translations: {
      en: {
        dayName: 'Wednesday',
        shortName: 'Wed',
        splitTitle: 'Legs & Glutes',
        splitSubtitle: 'Squats, Goblet Squats, Lunges & Bridges',
      },
      hi: {
        dayName: 'बुधवार',
        shortName: 'बुध',
        splitTitle: 'पैर और ग्लूट्स',
        splitSubtitle: 'स्क्वैट्स, गॉब्लेट स्क्वैट्स, लंजेस और ब्रिज',
      },
      zh: {
        dayName: '星期三',
        shortName: '周三',
        splitTitle: '腿部与臀部',
        splitSubtitle: '深蹲、高脚杯深蹲、箭步蹲与臀桥',
      },
      ru: {
        dayName: 'Среда',
        shortName: 'Ср',
        splitTitle: 'Ноги и ягодицы',
        splitSubtitle: 'Приседания, кубковые, выпады и мостик',
      },
    },
  },
  {
    id: 'thu',
    isRestDay: false,
    isFreeDay: false,
    exerciseIds: [
      'dumbbell_shoulder_press',
      'lateral_raises',
      'plank_hold',
      'russian_twists',
      'bicycle_crunches',
    ],
    translations: {
      en: {
        dayName: 'Thursday',
        shortName: 'Thu',
        splitTitle: 'Shoulders & Core',
        splitSubtitle: 'Shoulder Press, Lateral Raises, Plank & Abs',
      },
      hi: {
        dayName: 'गुरुवार',
        shortName: 'गुरु',
        splitTitle: 'कंधे और कोर',
        splitSubtitle: 'शोल्डर प्रेस, लैटरल रेज़ेस, प्लैंक और एब्स',
      },
      zh: {
        dayName: '星期四',
        shortName: '周四',
        splitTitle: '肩部与核心',
        splitSubtitle: '哑铃推举、侧平举、平板与腹肌',
      },
      ru: {
        dayName: 'Четверг',
        shortName: 'Чт',
        splitTitle: 'Плечи и пресс',
        splitSubtitle: 'Жим на плечи, махи, планка и скручивания',
      },
    },
  },
  {
    id: 'fri',
    isRestDay: false,
    isFreeDay: false,
    exerciseIds: [
      'jumping_jacks',
      'high_knees',
      'mountain_climbers',
      'power_burpees',
      'dumbbell_thrusters',
    ],
    translations: {
      en: {
        dayName: 'Friday',
        shortName: 'Fri',
        splitTitle: 'Full Body HIIT & Stamina',
        splitSubtitle: 'Jacks, High Knees, Climbers, Burpees & Thrusters',
      },
      hi: {
        dayName: 'शुक्रवार',
        shortName: 'शुक्र',
        splitTitle: 'फुल बॉडी HIIT और स्टैमिना',
        splitSubtitle: 'जैक्स, क्लाइंबर्स, बर्पीज़ और थ्रस्टर्स',
      },
      zh: {
        dayName: '星期五',
        shortName: '周五',
        splitTitle: '全身 HIIT 与体能',
        splitSubtitle: '开合跳、高抬腿、登山跑、波比与推举蹲',
      },
      ru: {
        dayName: 'Пятница',
        shortName: 'Пт',
        splitTitle: 'Full Body HIIT и выносливость',
        splitSubtitle: 'Джеки, скалолаз, бёрпи и трастеры',
      },
    },
  },
  {
    id: 'sat',
    isRestDay: false,
    isFreeDay: true,
    exerciseIds: [
      'jumping_jacks',
      'plank_hold',
      'russian_twists',
      'glute_bridges',
      'cobra_stretch',
    ],
    translations: {
      en: {
        dayName: 'Saturday',
        shortName: 'Sat',
        splitTitle: 'Mobility, Core & Light Cardio',
        splitSubtitle: 'Jacks, Plank, Twists, Bridges & Cobra Stretch',
      },
      hi: {
        dayName: 'शनिवार',
        shortName: 'शनि',
        splitTitle: 'मोबिलिटी, कोर और लाइट कार्डियो',
        splitSubtitle: 'जैक्स, प्लैंक, ट्विस्ट्स, ब्रिज और कोबरा स्ट्रेच',
      },
      zh: {
        dayName: '星期六',
        shortName: '周六',
        splitTitle: '柔韧、核心与轻有氧',
        splitSubtitle: '开合跳、平板、转体、臀桥与眼镜蛇拉伸',
      },
      ru: {
        dayName: 'Суббота',
        shortName: 'Сб',
        splitTitle: 'Мобильность, кор и кардио',
        splitSubtitle: 'Джеки, планка, скручивания, мостик и кобра',
      },
    },
  },
  {
    id: 'sun',
    isRestDay: true,
    isFreeDay: true,
    exerciseIds: [],
    translations: {
      en: {
        dayName: 'Sunday',
        shortName: 'Sun',
        splitTitle: 'Rest & Recovery Day',
        splitSubtitle: 'Muscle Repair, Hydration & Healthy Home Food',
      },
      hi: {
        dayName: 'रविवार',
        shortName: 'रवि',
        splitTitle: 'रेस्ट और रिकवरी डे',
        splitSubtitle: 'मांसपेशियों की रिकवरी, पानी और घर का पौष्टिक भोजन',
      },
      zh: {
        dayName: '星期日',
        shortName: '周日',
        splitTitle: '休息与恢复日',
        splitSubtitle: '肌肉修复、充分补水与健康家常饮食',
      },
      ru: {
        dayName: 'Воскресенье',
        shortName: 'Вс',
        splitTitle: 'День отдыха и восстановления',
        splitSubtitle: 'Восстановление мышц, вода и домашнее питание',
      },
    },
  },
];

const EXERCISE_BY_ID = new Map<ExerciseId, ExerciseDefinition>(
  EXERCISES.map((ex) => [ex.id, ex]),
);

const DAY_INDEX_TO_WEEKDAY: WeekdayId[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

export function getTodayWeekdayId(date: Date = new Date()): WeekdayId {
  return DAY_INDEX_TO_WEEKDAY[date.getDay()] ?? 'mon';
}

export function getCurrentIsoWeekKey(date: Date = new Date()): string {
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getWeeklyDayDefinition(weekday: WeekdayId): WeeklyDayDefinition {
  return WEEKLY_SPLIT_DAYS.find((d) => d.id === weekday) ?? WEEKLY_SPLIT_DAYS[0];
}

export function getWeeklyDaySchedule(
  weekday: WeekdayId,
  injuryMode: InjuryMode,
): ExerciseDefinition[] {
  const def = getWeeklyDayDefinition(weekday);
  if (def.isRestDay) return [];

  const list = def.exerciseIds
    .map((id) => EXERCISE_BY_ID.get(id))
    .filter((ex): ex is ExerciseDefinition => Boolean(ex));

  if (injuryMode === 'none') return list;

  const safeList = list.filter((ex) => !ex.contraindications.includes(injuryMode));
  if (safeList.length > 0) return safeList;

  const fallbackIds: ExerciseId[] = ['glute_bridges', 'cobra_stretch', 'bird_dog'];
  return fallbackIds
    .map((id) => EXERCISE_BY_ID.get(id))
    .filter((ex): ex is ExerciseDefinition => Boolean(ex));
}
