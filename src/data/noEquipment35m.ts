import { ExerciseDefinition } from '../types/workout';
import { getExpressExerciseById } from './expressCombos';
import { EXERCISES } from './translations';
import { WOMENS_EXERCISES } from './womensRoutine';

export const NO_EQUIP_35M_WORK_SECONDS = 45;
export const NO_EQUIP_35M_REST_SECONDS = 15;
export const NO_EQUIP_35M_ROUNDS = 2;

const NEW_BODYWEIGHT_EXERCISES: Record<'lying_leg_raises' | 'squat_pulses', ExerciseDefinition> = {
  lying_leg_raises: {
    id: 'lying_leg_raises',
    equipment: 'no_equipment',
    category: 'strength',
    isPro: false,
    workSeconds: NO_EQUIP_35M_WORK_SECONDS,
    restSeconds: NO_EQUIP_35M_REST_SECONDS,
    kcalEstimate: 8,
    activeMuscles: ['core', 'quads'],
    contraindications: ['back'],
    translations: {
      en: {
        name: 'Lying Leg Raises',
        target: 'Lower Abs · Core Control & Hip Flexors',
        tips: [
          'Lie flat on the mat with your palms pressed down beside your hips and keep your lower back gently anchored.',
          'Raise both straight legs together toward vertical, then lower them slowly without letting your heels drop hard.',
        ],
        midCue: 'Press your lower back into the mat and control the lowering phase!',
      },
      hi: {
        name: 'लाइंग लेग रेज़ (Lying Leg Raises)',
        target: 'लोअर एब्स · कोर कंट्रोल और हिप फ्लेक्सर्स',
        tips: [
          'मैट पर पीठ के बल सीधे लेटें, हथेलियां हिप्स के पास मैट पर रखें और कमर को ज़मीन से सटाए रखें।',
          'दोनों सीधी टांगों को एक साथ ऊपर उठाएं और धीरे-धीरे नियंत्रण में नीचे लाएं।',
        ],
        midCue: 'कमर को मैट पर टिकाए रखें और पैर धीरे-धीरे नीचे लाएं!',
      },
      zh: {
        name: '仰卧举腿 (Lying Leg Raises)',
        target: '下腹部 · 核心控制与髋屈肌',
        tips: [
          '仰卧于垫面，双手掌心贴地放在臀部两侧，下背部轻贴垫面。',
          '双腿伸直并拢向上抬至接近垂直，再缓慢有控制地下放。',
        ],
        midCue: '保持腰部紧贴垫面，下放双腿时放慢速度！',
      },
      ru: {
        name: 'Подъёмы ног лёжа',
        target: 'Низ пресса · Контроль кора и сгибатели бедра',
        tips: [
          'Лягте на спину на коврик, ладони прижмите вдоль бёдер, поясницу удерживайте у пола.',
          'Плавно поднимайте обе прямые ноги вверх и так же медленно опускайте вниз.',
        ],
        midCue: 'Не отрывайте поясницу от коврика и контролируйте опускание!',
      },
    },
  },
  squat_pulses: {
    id: 'squat_pulses',
    equipment: 'no_equipment',
    category: 'strength',
    isPro: false,
    workSeconds: NO_EQUIP_35M_WORK_SECONDS,
    restSeconds: NO_EQUIP_35M_REST_SECONDS,
    kcalEstimate: 10,
    activeMuscles: ['quads', 'glutes', 'core'],
    contraindications: ['knee'],
    translations: {
      en: {
        name: 'Squat Pulses',
        target: 'Quads & Glutes · Lower-Body Burn',
        tips: [
          'Lower into a deep athletic squat with feet planted flat, chest proud, and arms extended forward for balance.',
          'Hold near the bottom and pulse smoothly up and down a few inches while keeping tension in your quads and glutes.',
        ],
        midCue: 'Stay low in the burn zone and drive weight evenly through both heels!',
      },
      hi: {
        name: 'स्क्वाट पल्सेस (Squat Pulses)',
        target: 'क्वाड्स और ग्लूट्स · लोअर-बॉडी स्ट्रेंथ',
        tips: [
          'पैर ज़मीन पर मजबूती से रखकर गहरे स्क्वाट में जाएं, छाती ऊपर और हाथ संतुलन के लिए आगे रखें।',
          'नीचे के हिस्से में रुककर कुछ इंच ऊपर-नीचे छोटे पल्स करें ताकि जांघों और ग्लूट्स पर असर बना रहे।',
        ],
        midCue: 'नीचे ही बने रहें और वज़न दोनों एड़ियों पर बराबर रखें!',
      },
      zh: {
        name: '深蹲脉冲 (Squat Pulses)',
        target: '股四头肌与臀肌 · 下肢燃脂塑形',
        tips: [
          '双脚平踩地面下蹲至低位，抬头挺胸，双臂前平举保持平衡。',
          '在蹲姿底部小幅度上下快速脉冲，全程保持臀腿持续发力。',
        ],
        midCue: '稳住低位重心，用双脚脚后跟均匀发力！',
      },
      ru: {
        name: 'Пульсирующие приседания',
        target: 'Квадрицепсы и ягодицы · Выносливость ног',
        tips: [
          'Опуститесь в глубокий присед, стопы плотно прижаты к полу, спина прямая, руки вперёд.',
          'Выполняйте короткие плавные пружинящие движения в нижней точке, удерживая напряжение.',
        ],
        midCue: 'Оставайтесь внизу и распределяйте вес на пятки!',
      },
    },
  },
};

const CORE_12_IDS = [
  'jumping_jacks',
  'push_ups',
  'squats',
  'high_knees',
  'reverse_lunges',
  'plank_hold',
  'mountain_climbers',
  'power_burpees',
  'russian_twists',
  'bicycle_crunches',
  'glute_bridges',
  'cobra_stretch',
] as const;

function asCircuitStep(ex: ExerciseDefinition): ExerciseDefinition {
  return {
    ...ex,
    equipment: 'no_equipment',
    repsSpec: undefined,
    workSeconds: NO_EQUIP_35M_WORK_SECONDS,
    restSeconds: NO_EQUIP_35M_REST_SECONDS,
  };
}

function buildNoEquipment35mExercises(): ExerciseDefinition[] {
  const byId = new Map(EXERCISES.map((ex) => [ex.id, ex]));
  const womensById = new Map(WOMENS_EXERCISES.map((ex) => [ex.id, ex]));

  const existing12 = CORE_12_IDS.map((id) => byId.get(id)).filter(
    (ex): ex is ExerciseDefinition => Boolean(ex),
  );

  const wallSit = getExpressExerciseById('express_wall_sit');
  const tricepDips = womensById.get('womens_tricep_dips');
  const calfRaises = byId.get('standing_calf_raises');
  const supermanHold = getExpressExerciseById('express_superman_hold');
  const sidePlank = getExpressExerciseById('express_side_planks');
  const childPose = womensById.get('womens_child_pose');

  const added8: ExerciseDefinition[] = [
    wallSit,
    ...(tricepDips ? [tricepDips] : []),
    ...(calfRaises ? [calfRaises] : []),
    NEW_BODYWEIGHT_EXERCISES.lying_leg_raises,
    supermanHold,
    sidePlank,
    NEW_BODYWEIGHT_EXERCISES.squat_pulses,
    ...(childPose ? [childPose] : []),
  ];

  return [...existing12, ...added8].map(asCircuitStep);
}

export const NO_EQUIPMENT_35M_EXERCISES: ExerciseDefinition[] = buildNoEquipment35mExercises();
