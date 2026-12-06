import { EXERCISES, LANGUAGE_PACKS } from '../data/translations';
import {
  getTodayWeekdayId,
  getWeeklyDayDefinition,
  getWeeklyDaySchedule,
  WEEKLY_SPLIT_DAYS,
} from '../data/weeklyRoutine';
import {
  BmiProfile,
  ExerciseDefinition,
  ExerciseId,
  InjuryMode,
  LanguageCode,
  ProgressiveOverloadLevel,
} from '../types/workout';
import { formatSetsRepsLabel, getDumbbellWeightBadge } from './dumbbellWeights';

export interface CoachBrainContext {
  language: LanguageCode;
  weightKg: number | null;
  bmiProfile: BmiProfile | null;
  injuryMode: InjuryMode;
  streak: number;
  totalWorkouts: number;
  overloadLevel: ProgressiveOverloadLevel;
  dailySteps: number;
  age?: number | null;
}

export interface CoachBrainReply {
  text: string;
  spokenText: string;
  topicTag: string;
  isOffTopic?: boolean;
}

interface SetsRepsMatch {
  sets: number;
  reps: number;
}

interface NormalizedQuery {
  raw: string;
  clean: string;
  padded: string;
  detectedScripts: Set<'en' | 'hi' | 'zh' | 'ru'>;
}

type JunkFoodId = 'samosa' | 'burger' | 'soda' | 'pizza' | 'fries' | 'donut';

const JUNK_FOOD_DB: Array<{
  id: JunkFoodId;
  kcal: number;
  keywords: string[];
}> = [
  { id: 'samosa', kcal: 250, keywords: ['samosa', 'समोसा', '咖喱角', 'самоса'] },
  { id: 'burger', kcal: 450, keywords: ['burger', 'बर्गर', '汉堡', 'бургер'] },
  { id: 'soda', kcal: 140, keywords: ['soda', 'cola', 'cold drink', 'coke', 'सोडा', 'कोला', 'कोल्ड ड्रिंक', '汽水', '可乐', 'кола', 'газировк'] },
  { id: 'pizza', kcal: 300, keywords: ['pizza', 'पिज़्ज़ा', 'पिज्जा', '披萨', 'пицца'] },
  { id: 'fries', kcal: 360, keywords: ['fries', 'french fries', 'फ्रेंच फ्राइज़', 'फ्राइज', '炸薯条', '薯条', 'картофель фри', 'фри'] },
  { id: 'donut', kcal: 280, keywords: ['donut', 'doughnut', 'डोनट', '甜甜圈', 'пончик'] },
];

const EXERCISE_BY_ID = new Map(EXERCISES.map((ex) => [ex.id, ex]));

const GYM_EXERCISE_IDS = new Set<ExerciseId>([
  ...WEEKLY_SPLIT_DAYS.flatMap((d) => d.exerciseIds),
  'push_ups',
  'squats',
  'plank_hold',
  'glute_bridges',
  'bird_dog',
  'cobra_stretch',
  'standing_calf_raises',
  'standing_arm_jacks',
  'reverse_lunges',
  'high_knees',
  'mountain_climbers',
  'power_burpees',
  'bicycle_crunches',
]);

const GYM_EXERCISES: ExerciseDefinition[] = EXERCISES.filter((ex) => GYM_EXERCISE_IDS.has(ex.id));

const EXERCISE_KEYWORDS: Array<{ id: ExerciseId; keywords: string[] }> = [
  { id: 'dumbbell_floor_press', keywords: ['floor press', 'chest press', 'bench press', 'फ्लोर प्रेस', 'चेस्ट प्रेस', '地板卧推', 'жим на полу', 'жим гантелей лежа'] },
  { id: 'dumbbell_flyes', keywords: ['flyes', 'dumbbell fly', 'chest fly', 'फ्लाइज़', 'डंबल फ्लाई', '飞鸟', 'разводка'] },
  { id: 'dumbbell_pullovers', keywords: ['pullover', 'pullovers', 'पुलओवर', '仰卧上拉', 'пулловер'] },
  { id: 'overhead_tricep_extension', keywords: ['overhead tricep', 'tricep extension', 'ट्राइसेप एक्सटेंशन', '过顶臂屈伸', 'разгибание из-за головы'] },
  { id: 'tricep_kickbacks', keywords: ['kickback', 'kickbacks', 'किकबैक', '俯身臂屈伸', 'отведение на трицепс'] },
  { id: 'bent_over_rows', keywords: ['bent over row', 'bent-over row', 'dumbbell row', 'डंबल रो', 'बेंट ओवर रो', '俯身划船', 'тяга в наклоне'] },
  { id: 'dumbbell_deadlifts', keywords: ['deadlift', 'deadlifts', 'डेडलिफ्ट', '硬拉', 'становая'] },
  { id: 'renegade_rows', keywords: ['renegade row', 'रेनेगेड रो', '平板划船', 'тяга в планке'] },
  { id: 'dumbbell_bicep_curls', keywords: ['bicep curl', 'biceps curl', 'curls', 'बाइसेप कर्ल', 'कर्ल्स', '二头弯举', 'подъем на бицепс'] },
  { id: 'hammer_curls', keywords: ['hammer curl', 'हैमर कर्ल', '锤式弯举', 'молотки'] },
  { id: 'goblet_squats', keywords: ['goblet squat', 'गॉब्लेट स्क्वैट', '高脚杯深蹲', 'кубковые приседания'] },
  { id: 'dumbbell_lunges', keywords: ['dumbbell lunge', 'डंबल लंज', '哑铃箭步蹲', 'выпады с гантелями'] },
  { id: 'dumbbell_shoulder_press', keywords: ['shoulder press', 'overhead press', 'शोल्डर प्रेस', '哑铃推举', 'жим на плечи', 'армейский жим'] },
  { id: 'lateral_raises', keywords: ['lateral raise', 'side raise', 'लैटरल रेज़', '侧平举', 'махи в стороны'] },
  { id: 'dumbbell_thrusters', keywords: ['thruster', 'थ्रस्टर', '推举蹲', 'трастер'] },
  { id: 'push_ups', keywords: ['push up', 'push-up', 'pushup', 'pushups', 'पुश अप', 'पुश-अप', 'दंड', '俯卧撑', 'отжимания', 'отжиматься'] },
  { id: 'squats', keywords: ['squat', 'squats', 'स्क्वैट', 'बैठक', '深蹲', 'приседания', 'приседать'] },
  { id: 'reverse_lunges', keywords: ['lunge', 'lunges', 'लंज', '箭步蹲', 'выпады'] },
  { id: 'plank_hold', keywords: ['plank', 'प्लैंक', '平板支撑', 'планка'] },
  { id: 'glute_bridges', keywords: ['glute bridge', 'hip bridge', 'ग्लूट ब्रिज', '臀桥', 'ягодичный мостик'] },
  { id: 'bird_dog', keywords: ['bird dog', 'बर्ड डॉग', '鸟狗式', 'птица-собака'] },
  { id: 'standing_calf_raises', keywords: ['calf raise', 'calves', 'काफ रेज़', '提踵', 'подъем на носки'] },
  { id: 'jumping_jacks', keywords: ['jumping jack', 'जंपिंग जैक', '开合跳', 'джампинг джек'] },
  { id: 'high_knees', keywords: ['high knee', 'हाई नी', '高抬腿', 'высокие колени'] },
  { id: 'mountain_climbers', keywords: ['mountain climber', 'माउंटेन क्लाइंबर', '登山跑', 'скалолаз'] },
  { id: 'power_burpees', keywords: ['burpee', 'बर्पी', '波比跳', 'бёрпи', 'берпи'] },
  { id: 'russian_twists', keywords: ['russian twist', 'रशियन ट्विस्ट', '俄罗斯转体', 'русские скручивания'] },
  { id: 'bicycle_crunches', keywords: ['bicycle crunch', 'crunch', 'क्रंच', '空中蹬车', 'велосипед'] },
  { id: 'cobra_stretch', keywords: ['cobra stretch', 'कोबरा स्ट्रेच', '眼镜蛇拉伸', 'поза кобры'] },
];

// ============================================================================
// STEP 1 — Normalize & Detect Language / Keywords Across All 4 Languages
// ============================================================================

function normalizeUserQuery(rawInput: string): NormalizedQuery {
  const raw = rawInput.trim();
  // Strip general punctuation while keeping Unicode letters, combining marks (Devanagari matras/bindu), digits, and x/*/×/-
  const clean = raw
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s*×/-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const detectedScripts = new Set<'en' | 'hi' | 'zh' | 'ru'>();
  if (/[a-z]/.test(clean)) detectedScripts.add('en');
  if (/[\u0900-\u097F]/.test(clean)) detectedScripts.add('hi');
  if (/[\u4E00-\u9FFF]/.test(clean)) detectedScripts.add('zh');
  if (/[\u0400-\u04FF]/.test(clean)) detectedScripts.add('ru');

  return {
    raw,
    clean,
    padded: ` ${clean} `,
    detectedScripts,
  };
}

function includesAny(text: string, words: string[]): boolean {
  return words.some((w) => text.includes(w));
}

function composeCoachReply(
  sections: string[],
  topicTag: string,
  isOffTopic = false,
): CoachBrainReply {
  const text = sections.filter(Boolean).join('\n');
  return {
    text,
    spokenText: text.replace(/[•✅❌⚕️]/g, '').replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim(),
    topicTag,
    isOffTopic,
  };
}

function findMatchingExercises(padded: string): ExerciseId[] {
  const isCounterMention = includesAny(padded, [
    'counter', 'काउंटर', '计数', 'счетчик', 'счётчик',
  ]);
  const found: ExerciseId[] = [];
  for (const entry of EXERCISE_KEYWORDS) {
    if (entry.id === 'push_ups' && isCounterMention) continue;
    if (includesAny(padded, entry.keywords)) {
      found.push(entry.id);
    }
  }
  return found;
}

function getBmiStatusText(bmiProfile: BmiProfile, lang: LanguageCode): string {
  const heightM = bmiProfile.heightCm / 100;
  const bmi = Number((bmiProfile.weightKg / (heightM * heightM)).toFixed(1));
  const pack = LANGUAGE_PACKS[lang].ui;
  const cat =
    bmi < 18.5
      ? pack.bmiCategoryUnderweight
      : bmi < 25
        ? pack.bmiCategoryNormal
        : pack.bmiCategoryOverweight;
  return `${bmi} (${cat})`;
}

function formatOverloadLabel(level: ProgressiveOverloadLevel, lang: LanguageCode): string {
  if (level === 'week1_2') {
    return lang === 'hi' ? 'बिगिनर (सप्ताह 1–2)' : lang === 'zh' ? '新手阶段（第1–2周）' : lang === 'ru' ? 'Новичок (нед. 1–2)' : 'Beginner (Week 1–2)';
  }
  if (level === 'month2_plus') {
    return lang === 'hi' ? 'प्रो / एडवांस्ड (माह 2+)' : lang === 'zh' ? '进阶阶段（2个月+）' : lang === 'ru' ? 'Продвинутый (2+ мес.)' : 'Pro (Month 2+)';
  }
  return lang === 'hi' ? 'इंटरमीडिएट (सप्ताह 3–4)' : lang === 'zh' ? '中级阶段（第3–4周）' : lang === 'ru' ? 'Средний (нед. 3–4)' : 'Intermediate (Week 3–4)';
}

interface UserStatsEval {
  bmiScore: number | null;
  isHighBmi: boolean;
  isBeginnerStreak: boolean;
  needsAlternateRule: boolean;
  userAge: number | null;
  isSeniorAge: boolean;
  canShouldAsked: boolean;
  profileSummaryTag: string;
}

function computeBmiScore(bmiProfile: BmiProfile | null): number | null {
  if (!bmiProfile || bmiProfile.heightCm <= 0 || bmiProfile.weightKg <= 0) return null;
  const heightM = bmiProfile.heightCm / 100;
  return Number((bmiProfile.weightKg / (heightM * heightM)).toFixed(1));
}

function hasCanShouldIntent(q: string): boolean {
  return (
    /\b(can i|can we|should i|should we|could i|could we|may i|is it ok|is it okay|is it safe|is it good|is it bad|am i allowed|will it be ok|do i need to)\b/i.test(
      q,
    ) ||
    includesAny(q, [
      'kya hum', 'kya main', 'kya mai', 'kya mujhe', 'kya hume', 'kya humein',
      'kar sakte', 'kar sakta', 'kar sakti', 'kha sakte', 'kha sakta', 'kha sakti', 'pi sakte', 'pi sakta',
      'karna chahiye', 'karni chahiye', 'karne chahiye',
      'khana chahiye', 'peena chahiye', 'theek rahega', 'sahi rahega',
      'क्या हम', 'क्या मैं', 'क्या मुझे', 'क्या हमें', 'कर सकते', 'कर सकता', 'कर सकती',
      'खा सकते', 'खा सकता', 'पी सकते', 'करना चाहिए', 'करनी चाहिए', 'सही रहेगा', 'ठीक रहेगा',
      '可以吗', '能吗', '我可以', '我们可以', '我能', '我们能', '应该', '好吗', '行吗', '合适吗', '安全吗', '可不可以', '能不能',
      'можно ли', 'могу ли', 'мы можем', 'мне можно', 'нам можно', 'стоит ли', 'нужно ли', 'надо ли', 'нормально ли', 'безопасно ли',
    ])
  );
}

function getDynamicSchedulePhrase(needsAlternateRule: boolean, lang: LanguageCode): string {
  if (needsAlternateRule) {
    return lang === 'hi'
      ? 'हफ्ते में 3–4 दिन (एक दिन छोड़कर / Alternate Days) जोड़ों के अनुकूल गति से'
      : lang === 'zh'
        ? '每周 3–4 天（隔天训练），采用护关节温和节奏'
        : lang === 'ru'
          ? '3–4 дня в неделю (через день) в щадящем для суставов темпе'
          : '3–4 days/week (alternate days) with joint-friendly pacing';
  }
  return lang === 'hi'
    ? 'हफ्ते में 4–6 दिन'
    : lang === 'zh'
      ? '每周 4–6 天'
      : lang === 'ru'
        ? '4–6 дней в неделю'
        : '4–6 days/week';
}

function getUserStatsEval(nq: NormalizedQuery, ctx: CoachBrainContext): UserStatsEval {
  const bmiScore = computeBmiScore(ctx.bmiProfile);
  const isHighBmi = bmiScore !== null && bmiScore >= 25;
  const isBeginnerStreak = ctx.streak < 7;
  // Recommend 4–6 days/week ONLY when streak >= 7 AND BMI < 25
  const canRecommendFourToSix = !isBeginnerStreak && bmiScore !== null && bmiScore < 25;
  const needsAlternateRule = !canRecommendFourToSix;
  const userAge = extractAgeFromQuery(nq.raw) ?? ctx.age ?? null;
  const isSeniorAge = userAge !== null && userAge >= 50;
  const canShouldAsked = hasCanShouldIntent(nq.padded);

  const parts: string[] = [];
  if (bmiScore !== null) {
    parts.push(ctx.language === 'ru' ? `ИМТ: ${bmiScore}` : `BMI: ${bmiScore}`);
  }
  parts.push(
    ctx.language === 'hi'
      ? `स्ट्रीक: ${ctx.streak} दिन`
      : ctx.language === 'zh'
        ? `连续: ${ctx.streak} 天`
        : ctx.language === 'ru'
          ? `серия: ${ctx.streak} дн.`
          : `Streak: ${ctx.streak}d`,
  );
  if (userAge !== null) {
    parts.push(
      ctx.language === 'hi'
        ? `उम्र: ${userAge}`
        : ctx.language === 'zh'
          ? `年龄: ${userAge}岁`
          : ctx.language === 'ru'
            ? `возраст: ${userAge}`
            : `Age: ${userAge}`,
    );
  }

  return {
    bmiScore,
    isHighBmi,
    isBeginnerStreak,
    needsAlternateRule,
    userAge,
    isSeniorAge,
    canShouldAsked,
    profileSummaryTag: parts.join(', '),
  };
}

// ============================================================================
// INTENT 1 — Injury / Pain / Safety (Pulls safe alternatives from app catalog)
// ============================================================================

function getDynamicInjuryExerciseLists(
  area: 'knee' | 'back' | 'shoulder' | 'general',
  lang: LanguageCode,
): { avoidNames: string[]; safeNames: string[] } {
  if (area === 'knee' || area === 'back') {
    const avoidNames = GYM_EXERCISES
      .filter((ex) => ex.contraindications.includes(area))
      .slice(0, 5)
      .map((ex) => ex.translations[lang].name);
    const safeNames = GYM_EXERCISES
      .filter((ex) => !ex.contraindications.includes(area))
      .slice(0, 5)
      .map((ex) => ex.translations[lang].name);
    return { avoidNames, safeNames };
  }

  if (area === 'shoulder') {
    const shoulderRiskIds = new Set<ExerciseId>([
      'dumbbell_shoulder_press',
      'lateral_raises',
      'dumbbell_thrusters',
      'dumbbell_flyes',
      'renegade_rows',
    ]);
    const avoidNames = GYM_EXERCISES
      .filter((ex) => shoulderRiskIds.has(ex.id))
      .map((ex) => ex.translations[lang].name);
    const safeIds: ExerciseId[] = ['glute_bridges', 'squats', 'reverse_lunges', 'standing_calf_raises', 'bicycle_crunches'];
    const safeNames = safeIds
      .map((id) => EXERCISE_BY_ID.get(id)?.translations[lang].name)
      .filter((v): v is string => Boolean(v));
    return { avoidNames, safeNames };
  }

  const safeIds: ExerciseId[] = ['glute_bridges', 'bird_dog', 'cobra_stretch', 'standing_calf_raises', 'plank_hold'];
  return {
    avoidNames: [],
    safeNames: safeIds
      .map((id) => EXERCISE_BY_ID.get(id)?.translations[lang].name)
      .filter((v): v is string => Boolean(v)),
  };
}

function tryIntentInjurySafety(nq: NormalizedQuery, ctx: CoachBrainContext, stats: UserStatsEval): CoachBrainReply | null {
  const { language: lang, injuryMode } = ctx;
  const q = nq.padded;

  const asksMedical =
    /\bbp\b/i.test(q) ||
    includesAny(q, [
      'blood pressure', 'high bp', 'low bp', 'hypertension', 'diabetes', 'heart', 'cardiac',
      'asthma', 'pregnancy', 'pregnant', 'surgery', 'post surgery', 'fever', 'dizzy', 'dizziness',
      'vertigo', 'arthritis', 'thyroid', 'medical', 'doctor', 'physician',
      'sugar', 'bukhar', 'chakkar', 'gathiya',
      'बीपी', 'ब्लड प्रेशर', 'शुगर', 'डायबिटीज', 'दिल', 'अस्थमा', 'सर्जरी', 'बुखार', 'गर्भवती', 'प्रेग्नेंसी', 'चक्कर', 'गठिया', 'डॉक्टर',
      '高血压', '低血压', '糖尿病', '心脏', '哮喘', '手术', '发烧', '怀孕', '头晕', '关节炎', '医生',
      'давление', 'гипертония', 'диабет', 'сердце', 'астма', 'операция', 'температура', 'беременность', 'головокружение', 'артрит', 'врач',
    ]);

  const hasPainCue =
    /\b(injury|pain|hurt|hurts|ache|sore|sprain|stiff|joint|safe exercise|alternative)\b/i.test(q) ||
    includesAny(q, [
      'दर्द', 'चोट', 'तकलीफ', 'सूजन', 'सेफ़ वर्कआउट', 'dard', 'chot', 'sujan', 'dukh', 'dukhna', 'dukh raha', 'dukhta',
      '受伤', '疼痛', '酸痛', '疼', '痛', '安全动作',
      'травм', 'боль', 'болит', 'безопасн',
    ]);

  const asksKnee = includesAny(q, [
    'knee', 'knees', 'घुटना', 'घुटने', 'घुटनों', 'ghutna', 'ghutne', 'ghutno', 'ghutnon', '膝盖', '护膝', 'колен', 'сустав',
  ]);
  const asksBack =
    includesAny(q, [
      'back pain', 'lower back', 'spine', 'slip disc', 'sciatica', 'कमर', 'पीठ', 'kamar', 'peeth', 'pith',
      '腰疼', '腰痛', '腰酸', '下背', '护腰', '背疼', '背痛', 'поясниц', 'спина болит', 'грыж',
    ]) ||
    (hasPainCue && (/\bback\b/i.test(q) || includesAny(q, ['спин', '腰', '背'])));
  const asksShoulder =
    includesAny(q, [
      'shoulder pain', 'shoulder strain', 'rotator', 'wrist pain', 'neck pain',
      'कंधे', 'कंधा', 'कलाई', 'गर्दन', 'kandha', 'kandhe', 'gardan', 'kalai',
      '肩膀疼', '肩疼', '肩痛', '肩膀痛', '肩伤', '手腕疼', '脖子疼',
      'плечо болит', 'боль в плече', 'запястье', 'шея болит',
    ]) ||
    (hasPainCue && (/\b(shoulder|neck|wrist)\b/i.test(q) || includesAny(q, ['плеч', 'шея', 'шеи', 'запяст', '肩', '手腕', '脖子'])));

  if (!asksMedical && !hasPainCue && !asksKnee && !asksBack && !asksShoulder) {
    return null;
  }

  const matchedExercises = findMatchingExercises(q);
  const doctorWarning =
    lang === 'hi'
      ? '⚕️ चेतावनी: किसी भी जोड़ में तेज़ या चुभने वाला दर्द हो तो तुरंत रुक जाएं; मेडिकल समस्या या लगातार दर्द में डॉक्टर से सलाह लें।'
      : lang === 'zh'
        ? '⚕️ 安全警告：如关节出现刺痛请立即停止动作；若有慢性疾病、术后恢复或持续疼痛，请先咨询医生。'
        : lang === 'ru'
          ? '⚕️ Предупреждение: при острой боли в суставе немедленно остановитесь; при хронических заболеваниях проконсультируйтесь с врачом.'
          : '⚕️ Warning: STOP immediately on sharp joint pain, and consult your doctor/physiotherapist for medical conditions or persistent pain.';

  const activeFilterNote =
    injuryMode !== 'none'
      ? lang === 'hi'
        ? `(ऐप Injury Filter: ${injuryMode === 'knee' ? 'Knee Pain Safe' : 'Back Pain Safe'} सक्रिय) `
        : lang === 'zh'
          ? `（当前已开启${injuryMode === 'knee' ? '护膝' : '护腰'}过滤模式）`
          : lang === 'ru'
            ? `(Активный фильтр: ${injuryMode === 'knee' ? 'Бережём колени' : 'Бережём спину'}) `
            : `(Active Injury Filter: ${injuryMode === 'knee' ? 'Knee Pain Safe' : 'Back Pain Safe'}) `
      : '';

  const exContext =
    matchedExercises.length > 0
      ? (() => {
          const ex = EXERCISE_BY_ID.get(matchedExercises[0]);
          if (!ex) return '';
          const name = ex.translations[lang].name;
          return lang === 'hi'
            ? `${name} के लिए सुरक्षा नोट: यदि दर्द वाले हिस्से पर दबाव पड़े तो इसे रोकें।`
            : lang === 'zh'
              ? `关于「${name}」：若引发不适请暂停，改用下方安全替代动作。`
              : lang === 'ru'
                ? `По поводу «${name}»: если чувствуете дискомфорт, замените на безопасные варианты ниже.`
                : `Regarding ${name}: Skip or modify it if it stresses the sore joint, and pick safe alternatives below.`;
        })()
      : '';

  const schedulePhrase = getDynamicSchedulePhrase(stats.needsAlternateRule, lang);

  if (asksMedical) {
    const safeList = getDynamicInjuryExerciseLists('general', lang).safeNames.join(', ');
    const acuteMedicalRest = includesAny(q, [
      'fever', 'surgery', 'post surgery', 'dizzy', 'dizziness', 'vertigo',
      'bukhar', 'chakkar', 'बुखार', 'सर्जरी', 'चक्कर', '发烧', '手术', '头晕', 'температура', 'операция', 'головокружение',
    ]);
    const yesNoLead = stats.canShouldAsked
      ? acuteMedicalRest
        ? lang === 'hi'
          ? `नहीं! (${stats.profileSummaryTag}) बुखार, चक्कर या सर्जरी के तुरंत बाद वर्कआउट न करें — पहले पूरा आराम और डॉक्टर की अनुमति लें।`
          : lang === 'zh'
            ? `不建议！（${stats.profileSummaryTag}）发烧、头晕或术后恢复期请勿训练，先充分休息并遵医嘱。`
            : lang === 'ru'
              ? `Нет! (${stats.profileSummaryTag}) При температуре, головокружении или после операции тренироваться нельзя — сначала восстановитесь и спросите врача.`
              : `No! (${stats.profileSummaryTag}) Do not work out with fever, dizziness, or post-surgery without medical clearance.`
        : lang === 'hi'
          ? `हाँ, हल्का व सुरक्षित वर्कआउट कर सकते हैं (${stats.profileSummaryTag}) — ${schedulePhrase}, बिना सांस रोके और बिना जंपिंग के।`
          : lang === 'zh'
            ? `可以，但需低强度安全训练（${stats.profileSummaryTag}）— 建议${schedulePhrase}，避免憋气与跳跃。`
            : lang === 'ru'
              ? `Да, но только в лёгком темпе (${stats.profileSummaryTag}) — ${schedulePhrase}, без прыжков и задержки дыхания.`
              : `Yes, gently! (${stats.profileSummaryTag}) Keep intensity low-to-moderate (${schedulePhrase}) and avoid jumps or breath-holding.`
      : '';

    const direct =
      lang === 'hi'
        ? `${yesNoLead ? `${yesNoLead}\n` : ''}${exContext ? `${exContext}\n` : ''}मेडिकल सुरक्षा मार्गदर्शन: भारी वज़न में सांस न रोकें और हाई-इम्पैक्ट जंपिंग/बर्पीज़ से बचें।`
        : lang === 'zh'
          ? `${yesNoLead ? `${yesNoLead}\n` : ''}${exContext ? `${exContext}\n` : ''}健康状况安全锻炼指导：控制强度，避免爆发跳跃、波比跳和憋气发力。`
          : lang === 'ru'
            ? `${yesNoLead ? `${yesNoLead}\n` : ''}${exContext ? `${exContext}\n` : ''}Безопасные тренировки при состоянии здоровья: избегайте прыжков, бёрпи и задержки дыхания под нагрузкой.`
            : `${yesNoLead ? `${yesNoLead}\n` : ''}${exContext ? `${exContext}\n` : ''}Medical Training Safety: Keep intensity low-to-moderate and avoid explosive jumps, Power Burpees, or breath-holding.`;
    const calc =
      lang === 'hi'
        ? `• सुरक्षित विकल्प (ऐप कैटलॉग से): ${safeList} और धीमी वॉक।`
        : lang === 'zh'
          ? `• 安全替代动作（来自应用库）：${safeList}、轻松散步。`
          : lang === 'ru'
            ? `• Безопасные упражнения из каталога: ${safeList}, спокойная ходьба.`
            : `• Safe Catalog Alternatives: ${safeList}, plus steady walking.`;
    return composeCoachReply(
      [direct, calc, `• ${doctorWarning}`],
      lang === 'hi' ? 'मेडिकल सेफ्टी' : lang === 'zh' ? '健康安全' : lang === 'ru' ? 'Мед-безопасность' : 'Medical Safety',
    );
  }

  const area: 'knee' | 'back' | 'shoulder' | 'general' = asksShoulder
    ? 'shoulder'
    : asksBack || (hasPainCue && injuryMode === 'back' && !asksKnee)
      ? 'back'
      : asksKnee || (hasPainCue && injuryMode === 'knee')
        ? 'knee'
        : 'general';

  const { avoidNames, safeNames } = getDynamicInjuryExerciseLists(area, lang);
  const areaTitle =
    area === 'knee'
      ? lang === 'hi' ? 'घुटनों के दर्द' : lang === 'zh' ? '膝盖不适' : lang === 'ru' ? 'боли в коленях' : 'Knee Pain'
      : area === 'back'
        ? lang === 'hi' ? 'कमर / लोअर बैक दर्द' : lang === 'zh' ? '腰背不适' : lang === 'ru' ? 'боли в спине/пояснице' : 'Lower Back Pain'
        : area === 'shoulder'
          ? lang === 'hi' ? 'कंधे / गर्दन / कलाई दर्द' : lang === 'zh' ? '肩颈/手腕不适' : lang === 'ru' ? 'боли в плече/шее' : 'Shoulder / Neck / Wrist Pain'
          : lang === 'hi' ? 'जोड़ों के दर्द' : lang === 'zh' ? '关节疼痛' : lang === 'ru' ? 'боли в суставах' : 'Joint Pain';

  const askedEx = matchedExercises[0] ? EXERCISE_BY_ID.get(matchedExercises[0]) : undefined;
  const shoulderRiskIds = new Set<ExerciseId>([
    'dumbbell_shoulder_press',
    'lateral_raises',
    'dumbbell_thrusters',
    'dumbbell_flyes',
    'renegade_rows',
  ]);
  const isAskedExContraindicated =
    Boolean(askedEx) &&
    ((area === 'knee' && askedEx!.contraindications.includes('knee')) ||
      (area === 'back' && askedEx!.contraindications.includes('back')) ||
      (area === 'shoulder' && shoulderRiskIds.has(askedEx!.id)));

  const yesNoLead = stats.canShouldAsked
    ? isAskedExContraindicated && askedEx
      ? lang === 'hi'
        ? `नहीं! (${stats.profileSummaryTag}) ${areaTitle} में ${askedEx.translations[lang].name} न करें — नीचे दिए सुरक्षित विकल्प चुनें।`
        : lang === 'zh'
          ? `不建议！（${stats.profileSummaryTag}）${areaTitle}期间请跳过「${askedEx.translations[lang].name}」，改做下方安全替代动作。`
          : lang === 'ru'
            ? `Нет! (${stats.profileSummaryTag}) При ${areaTitle} пропустите «${askedEx.translations[lang].name}» и выберите безопасные альтернативы ниже.`
            : `No! (${stats.profileSummaryTag}) Skip ${askedEx.translations[lang].name} with ${areaTitle} — use the safe catalog alternatives below instead.`
      : lang === 'hi'
        ? `हाँ, सावधानी से कर सकते हैं (${stats.profileSummaryTag}) — ${areaTitle} में केवल बिना दर्द वाले लो-इम्पैक्ट मूव्स (${schedulePhrase}) करें।`
        : lang === 'zh'
          ? `可以，但要谨慎（${stats.profileSummaryTag}）— ${areaTitle}期间仅做无痛低冲击动作（${schedulePhrase}）。`
          : lang === 'ru'
            ? `Да, осторожно можно (${stats.profileSummaryTag}) — при ${areaTitle} выполняйте только щадящие движения без боли (${schedulePhrase}).`
            : `Yes, carefully! (${stats.profileSummaryTag}) Stick strictly to pain-free, low-impact exercises (${schedulePhrase}) for ${areaTitle}.`
    : '';

  const direct =
    lang === 'hi'
      ? `${yesNoLead ? `${yesNoLead}\n` : ''}${activeFilterNote}${exContext ? `${exContext}\n` : ''}${areaTitle} के लिए सेफ़ वर्कआउट सलाह:`
      : lang === 'zh'
        ? `${yesNoLead ? `${yesNoLead}\n` : ''}${activeFilterNote}${exContext ? `${exContext}\n` : ''}${areaTitle}安全训练建议：`
        : lang === 'ru'
          ? `${yesNoLead ? `${yesNoLead}\n` : ''}${activeFilterNote}${exContext ? `${exContext}\n` : ''}Рекомендации при ${areaTitle}:`
          : `${yesNoLead ? `${yesNoLead}\n` : ''}${activeFilterNote}${exContext ? `${exContext}\n` : ''}Safety Guidance for ${areaTitle}:`;

  const avoidLine =
    avoidNames.length > 0
      ? lang === 'hi'
        ? `• इनसे बचें: ${avoidNames.join(', ')}।`
        : lang === 'zh'
          ? `• 避免动作：${avoidNames.join('、')}。`
          : lang === 'ru'
            ? `• Избегайте: ${avoidNames.join(', ')}.`
            : `• Avoid: ${avoidNames.join(', ')}.`
      : '';

  const safeLine =
    lang === 'hi'
      ? `• सुरक्षित विकल्प (ऐप Injury Filter से): ${safeNames.join(', ')}।`
      : lang === 'zh'
        ? `• 安全替代动作（来自护具过滤库）：${safeNames.join('、')}。`
        : lang === 'ru'
          ? `• Безопасные альтернативы из каталога: ${safeNames.join(', ')}.`
          : `• Safe Alternatives (from Injury Filter): ${safeNames.join(', ')}.`;

  const tag =
    area === 'knee'
      ? lang === 'hi' ? 'घुटने की सुरक्षा' : lang === 'zh' ? '护膝安全' : lang === 'ru' ? 'Защита коленей' : 'Knee Safety'
      : area === 'back'
        ? lang === 'hi' ? 'कमर सुरक्षा' : lang === 'zh' ? '护腰安全' : lang === 'ru' ? 'Защита спины' : 'Back Safety'
        : area === 'shoulder'
          ? lang === 'hi' ? 'कंधे की सुरक्षा' : lang === 'zh' ? '护肩安全' : lang === 'ru' ? 'Защита плеча' : 'Shoulder Safety'
          : lang === 'hi' ? 'जोड़ों की सुरक्षा' : lang === 'zh' ? '关节安全' : lang === 'ru' ? 'Защита суставов' : 'Injury Safety';

  return composeCoachReply([direct, avoidLine, safeLine, `• ${doctorWarning}`], tag);
}

// ============================================================================
// INTENT 2 — Age + Performance Target (<30, 30–49, 50+)
// ============================================================================

function extractAgeFromQuery(rawInput: string): number | null {
  const patterns = [
    /(?:i\s*am|i'm|im|age|aged|years?\s*old|yrs?\s*old)\s*(?:is|of|:|=)?\s*(\d{2})\b/i,
    /\b(\d{2})\s*(?:years?\s*old|yrs?\s*old|y\/o|yo|years?|yrs?)\b/i,
    /(\d{2})\s*(?:साल|वर्ष|उम्र|saal|sal|varsh|ki\s*umar|ki\s*umra|umar|umra)/i,
    /(?:उम्र|मेरी उम्र|मैं|umar|umra|age)\s*(?:है|is|:|=)?\s*(\d{2})\b/i,
    /(\d{2})\s*(?:岁|周岁)/,
    /(?:年龄|今年|我)\s*(\d{2})/,
    /(\d{2})\s*(?:лет|года|год)/i,
    /(?:возраст|мне)\s*(\d{2})\b/i,
  ];
  for (const regex of patterns) {
    const match = regex.exec(rawInput);
    if (match) {
      const age = parseInt(match[1], 10);
      if (age >= 13 && age <= 95) return age;
    }
  }
  return null;
}

function hasQuantityIntent(q: string): boolean {
  return (
    /\b(how many|how much|how long|number of|target|limit|daily|recommended)\b/i.test(q) ||
    includesAny(q, [
      'कितने', 'कितना', 'कितनी', 'कितनी देर', 'कब तक', 'kitna', 'kitne', 'kitni',
      'karna chahiye', 'karni chahiye', 'karne chahiye',
      '多少', '几个', '多久', '几秒', '几分钟', '做多少',
      'сколько', 'как долго', 'как много', 'сколько раз',
    ])
  );
}

function tryIntentAgePerformance(nq: NormalizedQuery, ctx: CoachBrainContext, stats: UserStatsEval): CoachBrainReply | null {
  const age = extractAgeFromQuery(nq.raw);
  if (age === null) return null;

  const q = nq.padded;
  const matchedExercises = findMatchingExercises(q);
  const quantityAsked = hasQuantityIntent(q);
  const asksCardioOrGeneral = includesAny(q, [
    'cardio', 'workout', 'exercise', 'fitness', 'stamina', 'कार्डियो', 'वर्कआउट', 'कसरत', '有氧', '锻炼', 'кардио', 'трениров',
  ]);
  const asksAlternateOrFreq = includesAny(q, [
    'alternate day', 'alternate days', 'every other day', 'twice a day', 'every day', 'everyday',
    'din me 2 bar', 'ek din chhod', '隔天', '一天两次', 'через день', 'два раза в день',
  ]);
  if (asksAlternateOrFreq) return null;

  if (!quantityAsked && !stats.canShouldAsked && matchedExercises.length === 0 && !asksCardioOrGeneral) {
    return null;
  }

  const { language: lang, overloadLevel } = ctx;
  const bracket: 'under30' | '30_49' | '50_plus' = age < 30 ? 'under30' : age < 50 ? '30_49' : '50_plus';
  const bracketLabel = bracket === 'under30' ? '<30' : bracket === '30_49' ? '30–49' : '50+';

  const isBeg = overloadLevel === 'week1_2';
  const isPro = overloadLevel === 'month2_plus';

  const pushupRange =
    bracket === 'under30'
      ? isBeg ? '12–16' : isPro ? '20–30' : '15–25'
      : bracket === '30_49'
        ? isBeg ? '10–14' : isPro ? '18–24' : '12–18'
        : age >= 65
          ? isBeg ? '5–8' : '6–12'
          : isBeg ? '6–10' : isPro ? '12–18' : '8–15';

  const squatRange =
    bracket === 'under30'
      ? isBeg ? '15–20' : isPro ? '25–35' : '20–25'
      : bracket === '30_49'
        ? isBeg ? '12–18' : isPro ? '22–28' : '15–22'
        : age >= 65
          ? isBeg ? '8–12' : '10–15'
          : isBeg ? '12–15' : isPro ? '18–25' : '15–20';

  const plankRange =
    bracket === 'under30'
      ? isBeg ? '30–45s' : isPro ? '60–75s' : '45–60s'
      : bracket === '30_49'
        ? isBeg ? '25–40s' : isPro ? '50–60s' : '35–50s'
        : age >= 65
          ? isBeg ? '15–20s' : '20–30s'
          : isBeg ? '20–30s' : isPro ? '40–50s' : '30–45s';

  const cardioStr =
    bracket === 'under30'
      ? lang === 'hi' ? '25–30 मिनट कार्डियो' : lang === 'zh' ? '25–30 分钟有氧' : lang === 'ru' ? '25–30 мин кардио' : '25–30 mins cardio'
      : bracket === '30_49'
        ? lang === 'hi' ? '20–25 मिनट लो-इम्पैक्ट कार्डियो' : lang === 'zh' ? '20–25 分钟低冲击有氧' : lang === 'ru' ? '20–25 мин кардио' : '20–25 mins steady cardio'
        : lang === 'hi' ? '20–30 मिनट ब्रिस्क वॉक / लो-इम्पैक्ट कार्डियो' : lang === 'zh' ? '20–30 分钟快走/低冲击有氧' : lang === 'ru' ? '20–30 мин быстрой ходьбы' : '20–30 mins brisk walk / low-impact cardio';

  const levelText = formatOverloadLabel(overloadLevel, lang);
  const schedulePhrase = getDynamicSchedulePhrase(stats.needsAlternateRule || age >= 50, lang);
  const direct = stats.canShouldAsked
    ? lang === 'hi'
      ? `हाँ! ${age} साल की उम्र (${stats.profileSummaryTag} · ${levelText}) में आप ${schedulePhrase} के साथ सुरक्षित रूप से नीचे दिए गए लक्ष्य कर सकते हैं:`
      : lang === 'zh'
        ? `可以！在 ${age} 岁（${stats.profileSummaryTag} · ${levelText}），你可以按${schedulePhrase}安全完成以下目标：`
        : lang === 'ru'
          ? `Да! В ${age} лет (${stats.profileSummaryTag} · ${levelText}) можно безопасно тренироваться (${schedulePhrase}) по этим нормам:`
          : `Yes! At age ${age} (${stats.profileSummaryTag} · ${levelText}), you can safely train ${schedulePhrase} with these targets:`
    : lang === 'hi'
      ? `${age} साल (उम्र वर्ग ${bracketLabel} · ${levelText}) के लिए सुरक्षित परफॉर्मेंस लक्ष्य:`
      : lang === 'zh'
        ? `${age} 岁（${bracketLabel} 年龄段 · ${levelText}）安全训练目标：`
        : lang === 'ru'
          ? `Безопасная норма для ${age} лет (группа ${bracketLabel} · ${levelText}):`
          : `Safe Performance Target for Age ${age} (Bracket ${bracketLabel} · ${levelText}):`;

  const lines: string[] = [];
  if (matchedExercises.includes('push_ups') || matchedExercises.length === 0) {
    const mod = bracket === '50_plus'
      ? lang === 'hi' ? ' (स्टैंडर्ड या नी पुश-अप्स)' : lang === 'zh' ? '（标准或跪姿）' : lang === 'ru' ? ' (обычные или с колен)' : ' (standard or knee push-ups)'
      : '';
    lines.push(
      lang === 'hi'
        ? `• पुश-अप्स: ${pushupRange} रेप्स प्रति सेट (2–3 सेट)${mod}।`
        : lang === 'zh'
          ? `• 俯卧撑：每组 ${pushupRange} 次（2–3 组）${mod}。`
          : lang === 'ru'
            ? `• Отжимания: ${pushupRange} за подход (2–3 подхода)${mod}.`
            : `• Push-Ups: ${pushupRange} reps per set (2–3 sets)${mod}.`,
    );
  }
  if (matchedExercises.includes('squats') || matchedExercises.includes('goblet_squats') || matchedExercises.length === 0) {
    lines.push(
      lang === 'hi'
        ? `• स्क्वैट्स: ${squatRange} रेप्स प्रति सेट (2–3 सेट)।`
        : lang === 'zh'
          ? `• 深蹲：每组 ${squatRange} 次（2–3 组）。`
          : lang === 'ru'
            ? `• Приседания: ${squatRange} за подход (2–3 подхода).`
            : `• Squats: ${squatRange} reps per set (2–3 sets).`,
    );
  }
  if (matchedExercises.includes('plank_hold') || matchedExercises.length === 0) {
    lines.push(
      lang === 'hi'
        ? `• प्लैंक होल्ड: ${plankRange} प्रति होल्ड · कार्डियो: ${cardioStr}।`
        : lang === 'zh'
          ? `• 平板支撑：每次保持 ${plankRange} · 有氧：${cardioStr}。`
          : lang === 'ru'
            ? `• Планка: ${plankRange} за подход · Кардио: ${cardioStr}.`
            : `• Plank Hold: ${plankRange} per hold · Cardio: ${cardioStr}.`,
    );
  }
  if (
    matchedExercises.length > 0 &&
    !matchedExercises.some((id) => id === 'push_ups' || id === 'squats' || id === 'goblet_squats' || id === 'plank_hold')
  ) {
    const ex = EXERCISE_BY_ID.get(matchedExercises[0]);
    const name = ex ? ex.translations[lang].name : matchedExercises[0];
    const repGoal = bracket === 'under30' ? '3 × 12–15' : bracket === '30_49' ? '2–3 × 10–14' : '2–3 × 8–12';
    lines.push(
      lang === 'hi'
        ? `• ${name}: ${repGoal} नियंत्रित रेप्स।`
        : lang === 'zh'
          ? `• ${name}：建议 ${repGoal} 次可控节奏。`
          : lang === 'ru'
            ? `• ${name}: ${repGoal} подконтрольных повторений.`
            : `• ${name}: ${repGoal} controlled reps.`,
    );
  }

  const formCue =
    matchedExercises[0] && EXERCISE_BY_ID.get(matchedExercises[0])
      ? (() => {
          const copy = EXERCISE_BY_ID.get(matchedExercises[0])!.translations[lang];
          return lang === 'hi'
            ? `• फॉर्म व सांस टिप (${copy.name}): ${copy.tips[0]} ज़ोर लगाते समय सांस छोड़ें (Exhale) और 60–90 सेकंड आराम लें।`
            : lang === 'zh'
              ? `• 动作与呼吸提示（${copy.name}）：${copy.tips[0]} 发力呼气，组间休息 60–90 秒。`
              : lang === 'ru'
                ? `• Техника и дыхание (${copy.name}): ${copy.tips[0]} Выдыхайте на усилии, отдых 60–90 сек.`
                : `• Form & Breathing Cue (${copy.name}): ${copy.tips[0]} Exhale on effort and rest 60–90s between sets.`;
        })()
      : lang === 'hi'
        ? `• फॉर्म व सांस टिप: कोर टाइट रखें, पीठ सीधी रखें, ज़ोर लगाते समय सांस छोड़ें और 60–90 सेकंड आराम करें।`
        : lang === 'zh'
          ? `• 动作与呼吸提示：收紧核心、背部挺直，发力呼气、还原吸气，组间休息 60–90 秒。`
          : lang === 'ru'
            ? `• Техника и дыхание: держите спину ровно, напрягите пресс, выдыхайте на усилии, отдых 60–90 сек.`
            : `• Form & Breathing Cue: Brace your core, keep spine neutral, exhale on effort, and rest 60–90s between sets.`;

  return composeCoachReply(
    [direct, ...lines, formCue],
    lang === 'hi' ? `${age} साल · लक्ष्य` : lang === 'zh' ? `${age}岁训练目标` : lang === 'ru' ? `${age} лет · Норма` : `Age ${age} Target`,
  );
}

// ============================================================================
// INTENT 3 — Dynamic Sets × Reps Math
// ============================================================================

function extractSetsRepsMatches(rawQuery: string): SetsRepsMatch[] {
  const normalized = rawQuery.replace(/×/g, 'x').replace(/\*/g, 'x');
  const matches: SetsRepsMatch[] = [];
  const seen = new Set<string>();

  const compactRegex = /\b(\d{1,2})\s*[xX]\s*(\d{1,3})\b/g;
  let m: RegExpExecArray | null;
  while ((m = compactRegex.exec(normalized)) !== null) {
    const sets = parseInt(m[1], 10);
    const reps = parseInt(m[2], 10);
    if (sets >= 1 && sets <= 12 && reps >= 1 && reps <= 100) {
      const key = `${sets}x${reps}`;
      if (!seen.has(key)) {
        seen.add(key);
        matches.push({ sets, reps });
      }
    }
  }

  const verboseRegex =
    /(\d{1,2})\s*(?:sets?|सेट|组|подхода|подходов|подход)\s*(?:of|के|по|x|×)?\s*(\d{1,3})\s*(?:reps?|repetitions?|रेप्स?|रेप|बार|次|повторений|повторения|повторов|раз)?/gi;
  while ((m = verboseRegex.exec(normalized)) !== null) {
    const sets = parseInt(m[1], 10);
    const reps = parseInt(m[2], 10);
    if (sets >= 1 && sets <= 12 && reps >= 1 && reps <= 100) {
      const key = `${sets}x${reps}`;
      if (!seen.has(key)) {
        seen.add(key);
        matches.push({ sets, reps });
      }
    }
  }

  return matches;
}

function describeRepZone(reps: number, lang: LanguageCode): string {
  if (reps <= 6) {
    return lang === 'hi'
      ? '1–6 रेप्स = प्योर स्ट्रेंथ और अधिकतम ताकत (2–3 मिनट आराम)'
      : lang === 'zh'
        ? '1–6 次 = 纯力量与爆发力（组间休 2–3 分钟）'
        : lang === 'ru'
          ? '1–6 повторений = чистая сила и мощь (отдых 2–3 мин)'
          : '1–6 reps = Pure Strength & Max Power (2–3 min rest)';
  }
  if (reps <= 12) {
    return lang === 'hi'
      ? '8–12 रेप्स = मसल साइज़ (Hypertrophy) और टोनिंग (60–90 सेकंड आराम)'
      : lang === 'zh'
        ? '8–12 次 = 肌肉维度增长（肌肥大）与塑形（休 60–90 秒）'
        : lang === 'ru'
          ? '8–12 повторений = рост мышц (гипертрофия) и тонус (отдых 60–90 сек)'
          : '8–12 reps = Muscle Size / Hypertrophy & Toning (60–90s rest)';
  }
  return lang === 'hi'
    ? '15+ रेप्स = मसल एंड्योरेंस और फैट बर्न (45–60 सेकंड आराम)'
    : lang === 'zh'
      ? '15+ 次 = 肌肉耐力与燃脂塑形（休 45–60 秒）'
      : lang === 'ru'
        ? '15+ повторений = выносливость и жиросжигание (отдых 45–60 сек)'
        : '15+ reps = Endurance & Fat Burn (45–60s rest)';
}

function tryIntentSetsReps(nq: NormalizedQuery, ctx: CoachBrainContext, stats: UserStatsEval): CoachBrainReply | null {
  const { language: lang, overloadLevel } = ctx;
  const activePlanSpec = formatSetsRepsLabel(LANGUAGE_PACKS[lang].ui, overloadLevel);
  const repPairs = extractSetsRepsMatches(nq.raw);

  if (repPairs.length > 0) {
    const hasHeavyLowReps = repPairs.some((p) => p.reps <= 6);
    const yesNoLead = stats.canShouldAsked
      ? hasHeavyLowReps && (stats.needsAlternateRule || stats.isSeniorAge)
        ? lang === 'hi'
          ? `नहीं, अभी हल्का चुनें! (${stats.profileSummaryTag}) भारी 1–6 रेप्स की जगह 2–3 × 10–15 नियंत्रित रेप्स से जोड़ों को सुरक्षित रखें:`
          : lang === 'zh'
            ? `不建议直接上大重量！（${stats.profileSummaryTag}）当前更适合 2–3 组 × 10–15 次可控动作来保护关节：`
            : lang === 'ru'
              ? `Нет, начните легче! (${stats.profileSummaryTag}) Вместо тяжёлых 1–6 повторов выберите 2–3 × 10–15 для защиты суставов:`
              : `No, start lighter first! (${stats.profileSummaryTag}) Instead of heavy 1–6 max reps, use 2–3 × 10–15 controlled reps to protect your joints:`
        : lang === 'hi'
          ? `हाँ! (${stats.profileSummaryTag}) आप यह सेट × रेप्स पैटर्न कर सकते हैं:`
          : lang === 'zh'
            ? `可以！（${stats.profileSummaryTag}）你可以采用这组组数×次数方案：`
            : lang === 'ru'
              ? `Да! (${stats.profileSummaryTag}) Этот формат подходов и повторений вам подходит:`
              : `Yes! (${stats.profileSummaryTag}) That Sets × Reps range fits well:`
      : '';

    const lines = repPairs.map((pair) => {
      const total = pair.sets * pair.reps;
      const zone = describeRepZone(pair.reps, lang);
      if (lang === 'hi') return `• ${pair.sets} × ${pair.reps} (कुल ${total} रेप्स): ${zone}।`;
      if (lang === 'zh') return `• ${pair.sets} 组 × ${pair.reps} 次（共 ${total} 次）：${zone}。`;
      if (lang === 'ru') return `• ${pair.sets} × ${pair.reps} (всего ${total} повторений): ${zone}.`;
      return `• ${pair.sets} Sets × ${pair.reps} Reps (${total} total reps): ${zone}.`;
    });

    const comparisonTip =
      lang === 'hi'
        ? `• तुलना और टिप: 1–6 = स्ट्रेंथ, 8–12 = मसल साइज़, 15+ = फैट बर्न/स्टैमिना। आपका लेवल (${activePlanSpec}): ज़ोर लगाते समय सांस छोड़ें।`
        : lang === 'zh'
          ? `• 对比与建议：1–6次练纯力量，8–12次增肌塑形，15+次减脂耐力。当前计划（${activePlanSpec}）：发力呼气、还原吸气。`
          : lang === 'ru'
            ? `• Сравнение и совет: 1–6 = сила, 8–12 = рост мышц, 15+ = выносливость/жиросжигание. Ваш план (${activePlanSpec}): выдох на усилии.`
            : `• Comparison & Action Tip: 1–6 = Strength, 8–12 = Size/Toning, 15+ = Endurance/Fat Burn. Your active plan (${activePlanSpec}): Exhale on effort.`;

    return composeCoachReply(
      [yesNoLead, ...lines, comparisonTip],
      lang === 'hi' ? 'सेट × रेप्स विज्ञान' : lang === 'zh' ? '组数×次数科学' : lang === 'ru' ? 'Подходы × Повторы' : 'Sets × Reps Science',
    );
  }

  const asksSetsRepsWords =
    /\b(sets|reps|hypertrophy|rep range|endurance vs strength|strength vs endurance)\b/i.test(nq.padded) ||
    includesAny(nq.padded, [
      'सेट', 'रेप्स', 'कितने सेट', 'कितने रेप्स',
      '组', '多少组', '多少次', '几组', '组数', '肌肥大', '耐力',
      'подход', 'повтор', 'подходов', 'подходы', 'повторений', 'гипертрофия', 'выносливость',
    ]);

  if (!asksSetsRepsWords) return null;

  const textLines =
    lang === 'hi'
      ? [
          `सेट्स × रेप्स विज्ञान (आपका वर्तमान टारगेट: ${activePlanSpec}):`,
          '• 1–6 रेप्स: प्योर स्ट्रेंथ व ताकत (आराम 2–3 मिनट)।',
          '• 8–12 रेप्स: मसल साइज़ (Hypertrophy) और टोनिंग (आराम 60–90 सेकंड)।',
          '• 15+ रेप्स: एंड्योरेंस और फैट बर्न (आराम 45–60 सेकंड)।',
          '• टिप: ज़ोर लगाते समय सांस छोड़ें और हर रेप को कंट्रोल में रखें।',
        ]
      : lang === 'zh'
        ? [
            `组数 × 次数科学（你当前目标：${activePlanSpec}）：`,
            '• 1–6 次：纯力量与爆发力（组间休 2–3 分钟）。',
            '• 8–12 次：肌肉增长（肌肥大）与塑形（组间休 60–90 秒）。',
            '• 15+ 次：肌肉耐力与燃脂（组间休 45–60 秒）。',
            '• 实操建议：发力推举时呼气，还原下放时吸气。',
          ]
        : lang === 'ru'
          ? [
              `Наука подходов и повторений (ваш текущий план: ${activePlanSpec}):`,
              '• 1–6 повторений: максимальная сила (отдых 2–3 мин).',
              '• 8–12 повторений: рост мышц (гипертрофия) и тонус (отдых 60–90 сек).',
              '• 15+ повторений: выносливость и жиросжигание (отдых 45–60 сек).',
              '• Совет: выдыхайте на усилии и не делайте рывков.',
            ]
          : [
              `Sets × Reps Science (Your active target: ${activePlanSpec}):`,
              '• 1–6 Reps: Pure Strength & Power (2–3 min rest).',
              '• 8–12 Reps: Muscle Size / Hypertrophy & Toning (60–90s rest).',
              '• 15+ Reps: Muscular Endurance & Fat Burn (45–60s rest).',
              '• Action Tip: Exhale on effort/push and control the lowering phase.',
            ];

  return composeCoachReply(
    textLines,
    lang === 'hi' ? 'वर्कआउट विज्ञान' : lang === 'zh' ? '训练科学' : lang === 'ru' ? 'Наука тренировок' : 'Workout Science',
  );
}

// ============================================================================
// INTENT 4 — Workout Frequency & Best Timing
// ============================================================================

function tryIntentFrequencyOrTiming(nq: NormalizedQuery, ctx: CoachBrainContext, stats: UserStatsEval): CoachBrainReply | null {
  const { language: lang, streak } = ctx;
  const q = nq.padded;
  const dynamicRule = getDynamicSchedulePhrase(stats.needsAlternateRule, lang);

  // 4A. Alternate Days / Rest Days (Explicit Yes! + 48h recovery + BMI/Streak/Age tailoring)
  const hasSundayKeyword = includesAny(q, ['sunday', 'रविवार', '周日', '星期日', 'воскресенье']);
  const asksAlternateDays =
    /\b(alternate day|alternate days|every other day|gap|day off|days off|rest day|rest days)\b/i.test(
      q,
    ) ||
    includesAny(q, [
      'ek din chhod', 'ek din chhodkar', 'ek din chhod kar', 'chhodkar', 'gap leke', 'gap rakh',
      'एक दिन छोड़', 'एक दिन छोड़कर', 'आराम का दिन', 'रेस्ट डे',
      '隔天', '练一天休一天', '间隔一天', '休息日',
      'через день', 'день отдыха', 'перерыв между тренировками',
    ]);

  if (asksAlternateDays && (!hasSundayKeyword || stats.canShouldAsked || !includesAny(q, ['rest day', 'रेस्ट डे', '休息日', 'день отдыха']))) {
    const profileReason =
      stats.needsAlternateRule || stats.isSeniorAge
        ? lang === 'hi'
          ? `• आपके प्रोफ़ाइल (${stats.profileSummaryTag}) के अनुसार: अभी ${dynamicRule} से शुरुआत करना सबसे सुरक्षित और असरदार है।`
          : lang === 'zh'
            ? `• 结合你的个人档案（${stats.profileSummaryTag}）：目前采用「${dynamicRule}」最安全且不易受伤。`
            : lang === 'ru'
              ? `• По вашему профилю (${stats.profileSummaryTag}): сейчас лучше всего заниматься ${dynamicRule}.`
              : `• Tailored to your profile (${stats.profileSummaryTag}): Starting with ${dynamicRule} fits your current BMI, streak, and age best.`
        : lang === 'hi'
          ? `• आपके प्रोफ़ाइल (${stats.profileSummaryTag}) के अनुसार: आपकी बढ़िया स्ट्रीक देखते हुए आप रिकवरी के लिए 3–4 दिन या 4–5 दिन/हफ्ता चुन सकते हैं।`
          : lang === 'zh'
            ? `• 结合你的个人档案（${stats.profileSummaryTag}）：你已具备不错的基础，可选择隔天 3–4 天或逐步保持每周 4–5 天训练。`
            : lang === 'ru'
              ? `• По вашему профилю (${stats.profileSummaryTag}): с вашей хорошей серией можно выбирать как режим через день (3–4 дня), так и 4–5 дней в неделю.`
              : `• Tailored to your profile (${stats.profileSummaryTag}): With your strong consistency, alternate days (3–4 days/week) or 4–5 days/week both support great recovery.`;

    const lines =
      lang === 'hi'
        ? [
            'हाँ! एक दिन छोड़कर (Alternate Days — हफ्ते में 3–4 दिन) वर्कआउट करना बिल्कुल आदर्श है — खासकर यदि आप शुरुआती हैं (कम स्ट्रीक) या आपका BMI 25+ है, क्योंकि इससे मांसपेशियों और जोड़ों को रिकवरी के लिए 48 घंटे मिलते हैं और बर्नआउट से बचाव होता है। स्टैमिना बढ़ने पर आप इसे हफ्ते में 4–5 दिन कर सकते हैं।',
            profileReason,
          ]
        : lang === 'zh'
          ? [
              '可以！隔天训练（每周 3–4 天）非常理想——尤其是新手（连续天数较少）或 BMI ≥ 25 的人，这样能给肌肉和关节留出 48 小时恢复时间并避免过度疲劳。等体能提升后，你可以增加到每周 4–5 天。',
              profileReason,
            ]
          : lang === 'ru'
            ? [
                'Да! Тренировки через день (3–4 дня в неделю) — идеальный выбор, особенно если вы новичок (небольшая серия) или ваш ИМТ 25+, так как мышцы и суставы получают 48 часов на восстановление без переутомления. Когда выносливость вырастет, можно перейти на 4–5 дней в неделю.',
                profileReason,
              ]
            : [
                'Yes! Working out on alternate days (3–4 days/week) is ideal—especially if you are a beginner (low streak) or have a higher BMI (25+), because it gives muscles and joints 48 hours to recover and prevents burnout. Once your stamina builds, you can increase to 4–5 days/week.',
                profileReason,
              ];

    return composeCoachReply(
      lines,
      lang === 'hi' ? 'अल्टरनेट डेज़ प्लान' : lang === 'zh' ? '隔天训练计划' : lang === 'ru' ? 'Тренировки через день' : 'Alternate Days Plan',
    );
  }

  const hasDietOrMealCue =
    /\b(eat|diet|food|meal|breakfast|protein|water|empty stomach|fasted|stomach)\b/i.test(q) ||
    includesAny(q, [
      'kya khaye', 'khana', 'nashta', 'pehle', 'baad', 'paani', 'pani', 'protein', 'turant', 'khali pet',
      'खाएं', 'खाना', 'नाश्ता', 'डाइट', 'प्रोटीन', 'पानी', 'खाली पेट', 'तुरंत', 'के बाद', 'से पहले',
      '吃', '饮食', '蛋白', '早餐', '水', '空腹', '运动后', '运动前',
      'еда', 'питание', 'белок', 'завтрак', 'что есть', 'до тренировки', 'после тренировки', 'вода', 'натощак',
    ]);

  const asksBestTime =
    /\b(morning or evening|morning vs evening|evening or morning|best time to work\s?out|best time for workout|what time should i work\s?out|when should i work\s?out)\b/i.test(
      q,
    ) ||
    (/\bbest time\b/i.test(q) && !includesAny(q, ['rest', 'sleep', 'eat', 'protein'])) ||
    includesAny(q, [
      'subah ya shaam', 'subah ya sham', 'shaam ya subah', 'kab kare', 'kab karein', 'kab karna', 'kab karu', 'kab karoon',
      'सुबह या शाम', 'शाम या सुबह', 'कब करें', 'कब करना',
      '早上还是晚上', '晚上还是早上', '什么时候锻炼', '什么时候练', '几点锻炼', '几点练',
      'утром или вечером', 'вечером или утром', 'когда лучше тренироваться', 'в какое время тренироваться',
    ]) ||
    (!hasDietOrMealCue &&
      (/\b(morning|evening)\b/i.test(q) ||
        includesAny(q, ['subah', 'shaam', 'सुबह', 'शाम', '早上', '晚上', 'утром', 'вечером'])));

  if (asksBestTime) {
    const yesNoPrefix = stats.canShouldAsked
      ? lang === 'hi'
        ? `हाँ! (${stats.profileSummaryTag}) आप सुबह या शाम किसी भी समय वर्कआउट कर सकते हैं — `
        : lang === 'zh'
          ? `可以！（${stats.profileSummaryTag}）早上或晚上训练都可以 — `
          : lang === 'ru'
            ? `Да! (${stats.profileSummaryTag}) Вы можете тренироваться и утром, и вечером — `
            : `Yes! (${stats.profileSummaryTag}) You can work out in either the morning or evening — `
      : '';
    const lines =
      lang === 'hi'
        ? [
            `${yesNoPrefix}वर्कआउट का सही समय (सुबह या शाम): दोनों बेहतरीन हैं — सबसे ज़रूरी आपकी कंसिस्टेंसी है (आपकी स्ट्रीक: ${streak} दिन)!`,
            '• सुबह: पूरे दिन की एनर्जी और मेटाबॉलिज़्म बढ़ाता है। शाम: शरीर गर्म होने से ताकत ज़्यादा मिलती है।',
            `• प्रैक्टिकल टिप: वह समय चुनें जिसे आप ${dynamicRule} बिना छोड़े निभा सकें।`,
          ]
        : lang === 'zh'
          ? [
              `${yesNoPrefix}最佳训练时间（早上还是晚上）：早晚都很好，核心是长期规律坚持（当前已连续 ${streak} 天）！`,
              '• 早上：提振全天精力与燃脂效率；晚上：肌肉体温和力量处于峰值。',
              `• 实用建议：选择你能稳定坚持（${dynamicRule}）的固定时段。`,
            ]
          : lang === 'ru'
            ? [
                `${yesNoPrefix}Лучшее время (утро или вечер): оба варианта отличные — решает регулярность (ваша серия: ${streak} дн.)!`,
                '• Утром: заряд бодрости на весь день; вечером: максимум мышечной силы и гибкости.',
                `• Практический совет: выберите время, в которое сможете стабильно заниматься (${dynamicRule}).`,
              ]
            : [
                `${yesNoPrefix}Best Workout Time (Morning vs. Evening): Both work great — consistency is what delivers results (your streak: ${streak} days)!`,
                '• Morning: Boosts all-day energy & focus; Evening: Higher body temperature & peak strength.',
                `• Action Tip: Pick the time slot you can commit to ${dynamicRule} without skipping.`,
              ];
    return composeCoachReply(
      lines,
      lang === 'hi' ? 'सुबह या शाम?' : lang === 'zh' ? '最佳训练时间' : lang === 'ru' ? 'Время тренировки' : 'Best Workout Time',
    );
  }

  const hasWorkoutFrequencySubject =
    /\b(work\s?out|workouts|exercise|exercises|train|training|gym|cardio|yoga)\b/i.test(q) ||
    includesAny(q, [
      'कसरत', 'वर्कआउट', 'जिम', 'योग', 'व्यायाम', 'kasrat',
      '锻炼', '训练', '健身', '运动',
      'тренир', 'занимат', 'спорт', 'зал',
    ]);
  const isDietOnlyFrequency =
    (hasDietOrMealCue || JUNK_FOOD_DB.some((item) => includesAny(q, item.keywords))) &&
    !hasWorkoutFrequencySubject;

  const asksTwice =
    !isDietOnlyFrequency &&
    (/\b(twice a day|twice daily|2 times|two times|two workouts|2 workouts)\b/i.test(q) ||
      includesAny(q, [
        'din me 2 bar', 'din me do bar', 'din mein 2 bar', 'din mein do bar',
        'din me 2 baar', 'din mein 2 baar', 'do bar', 'do baar', '2 bar', '2 baar',
        'दिन में 2 बार', 'दिन में दो बार', '2 बार', 'दो बार',
        '一天两次', 'два раза в день', '2 раза в день',
      ]));

  const asksEveryDay =
    !isDietOnlyFrequency &&
    (/\b(every day|everyday|daily|7 days|all 7 days)\b/i.test(q) ||
      includesAny(q, ['rozana', 'har roz', 'har din', 'रोज़', 'रोजाना', 'हर दिन', '每天练', '天天练', 'каждый день', 'ежедневно']));

  const asksFrequency =
    asksTwice ||
    asksEveryDay ||
    (!isDietOnlyFrequency &&
      (/\b(how many days|days a week|times a week|how often)\b/i.test(q) ||
        includesAny(q, [
          'kitni bar', 'kitni baar', 'kitne din', 'hafte me', 'hafte mein',
          'कितनी बार', 'कितने दिन', 'हफ्ते में',
          '锻炼几次', '练几次', '一周练几天', '一周几次',
          'сколько раз в неделю', 'сколько раз в день', 'как часто тренироваться',
        ])));

  if (!asksFrequency) return null;

  let lines: string[];
  if (asksTwice || asksEveryDay) {
    const shouldSayNo = stats.needsAlternateRule || stats.isSeniorAge || asksEveryDay;
    if (shouldSayNo) {
      lines =
        lang === 'hi'
          ? [
              `नहीं! आपके वर्तमान प्रोफ़ाइल (${stats.profileSummaryTag}) के अनुसार रोज़ाना या दिन में 2 बार वर्कआउट न करें — ${dynamicRule} सबसे सही है ताकि मांसपेशियों और जोड़ों को पूरा आराम मिले।`,
              '• अधिक ट्रेनिंग से थकान व चोट का खतरा बढ़ता है; स्टैमिना बढ़ने पर धीरे-धीरे 4–5 दिन/हफ्ता करें।',
            ]
          : lang === 'zh'
            ? [
                `不建议！根据你的当前档案（${stats.profileSummaryTag}），不建议每天练或一天两次 — 推荐「${dynamicRule}」，让肌肉与关节有 48 小时恢复。`,
                '• 过度训练容易疲劳或伤膝伤腰；等体能稳步提升后，再逐步过渡到每周 4–5 天。',
              ]
            : lang === 'ru'
              ? [
                  `Нет! С учётом вашего профиля (${stats.profileSummaryTag}) не стоит тренироваться каждый день или дважды в день — оптимально ${dynamicRule}, чтобы мышцы и суставы успевали восстанавливаться.`,
                  '• Перетренированность ведёт к усталости и травмам; когда выносливость вырастет, можно перейти на 4–5 дней.',
                ]
              : [
                  `No! Based on your profile (${stats.profileSummaryTag}), avoid working out every day or twice a day right now — follow ${dynamicRule} so your muscles and joints get full recovery.`,
                  '• Overtraining causes fatigue and joint strain; once your stamina and streak grow, you can gradually build up.',
                ];
    } else {
      lines =
        lang === 'hi'
          ? [
              `नहीं, भारी वर्कआउट दिन में 2 बार न करें — आपकी स्ट्रीक व BMI (${stats.profileSummaryTag}) के लिए दिन में 1 बार (30–45 मिनट, ${dynamicRule}) सबसे बेहतर है।`,
              '• केवल 2 हल्के अलग-अलग सेशन (जैसे सुबह योगा/वॉक + शाम को स्ट्रेंथ) तभी संभव हैं जब आप 7–8 घंटे सोएं, पूरा प्रोटीन लें और एक ही मसल को दोबारा न थकाएं।',
            ]
          : lang === 'zh'
            ? [
                `不建议高强度一天两次 — 结合你的档案（${stats.profileSummaryTag}），每天专注练 1 次（30–45 分钟，${dynamicRule}）效果最好。`,
                '• 仅在睡足 7–8 小时、蛋白充足且上下午练不同部位（如早轻有氧/瑜伽 + 晚力量）时，才可拆成两次短训。',
              ]
            : lang === 'ru'
              ? [
                  `Нет, две тяжёлые тренировки в день не нужны — для вашего профиля (${stats.profileSummaryTag}) оптимальна 1 сфокусированная тренировка в день (30–45 мин, ${dynamicRule}).`,
                  '• Два коротких занятия (утром йога/кардио + вечером силовая) допустимы только при сне 7–8 ч, достаточном белке и разных группах мышц.',
                ]
              : [
                  `No for heavy twice-daily training — for your profile (${stats.profileSummaryTag}), 1 focused session a day (30–45 mins, ${dynamicRule}) delivers better recovery and results.`,
                  '• Only split into 2 light sessions (e.g., morning yoga/cardio + evening strength) if you sleep 7–8 hours, eat enough protein, and never hit the same muscle twice.',
                ];
    }
  } else {
    const yesNoLead = stats.canShouldAsked
      ? stats.needsAlternateRule
        ? lang === 'hi'
          ? `हाँ, ${dynamicRule} से शुरुआत करें! (${stats.profileSummaryTag})`
          : lang === 'zh'
            ? `可以，建议从「${dynamicRule}」开始！（${stats.profileSummaryTag}）`
            : lang === 'ru'
              ? `Да, оптимально заниматься ${dynamicRule}! (${stats.profileSummaryTag})`
              : `Yes — aim for ${dynamicRule}! (${stats.profileSummaryTag})`
        : lang === 'hi'
          ? `हाँ! (${stats.profileSummaryTag}) आप ${dynamicRule} वर्कआउट कर सकते हैं।`
          : lang === 'zh'
            ? `可以！（${stats.profileSummaryTag}）你可以保持${dynamicRule}训练。`
            : lang === 'ru'
              ? `Да! (${stats.profileSummaryTag}) Вы можете тренироваться ${dynamicRule}.`
              : `Yes! (${stats.profileSummaryTag}) Training ${dynamicRule} fits your fitness level well.`
      : '';

    lines =
      lang === 'hi'
        ? [
            `${yesNoLead ? `${yesNoLead}\n` : ''}ज़्यादातर लोगों के लिए दिन में 1 बार (30–45 मिनट) फ़ोकस्ड वर्कआउट (${dynamicRule}) सबसे सही है ताकि मांसपेशियां रिकवर हों।`,
            `• प्रैक्टिकल टिप (स्ट्रीक: ${streak} दिन): रेस्ट डे पर 7–8 घंटे नींद और हल्की वॉक से रिकवरी पक्की करें।`,
          ]
        : lang === 'zh'
          ? [
              `${yesNoLead ? `${yesNoLead}\n` : ''}每天专注训练 1 次（30–45 分钟，${dynamicRule}）最利于肌肉恢复与持续进步。`,
              `• 实用建议（连续 ${streak} 天）：休息日保证 7–8 小时睡眠与轻松步行，避免过度疲劳。`,
            ]
          : lang === 'ru'
            ? [
                `${yesNoLead ? `${yesNoLead}\n` : ''}Оптимально проводить 1 сфокусированную тренировку в день (30–45 мин, ${dynamicRule}) для полноценного восстановления.`,
                `• Совет (серия ${streak} дн.): обязательно оставляйте дни отдыха для роста мышц и защиты суставов.`,
              ]
            : [
                `${yesNoLead ? `${yesNoLead}\n` : ''}Working out 1 focused session a day (30–45 mins, ${dynamicRule}) is ideal so muscles and joints recover properly.`,
                `• Action Tip (Streak: ${streak} days): Protect your rest days for steady stamina and strength gains.`,
              ];
  }

  return composeCoachReply(
    lines,
    lang === 'hi' ? 'वर्कआउट आवृत्ति' : lang === 'zh' ? '训练频率' : lang === 'ru' ? 'Частота тренировок' : 'Workout Frequency',
  );
}

// ============================================================================
// INTENT 5 — Diet, Protein, Calorie & Junk Food Calculation
// ============================================================================

function getJunkFoodLocalizedName(id: JunkFoodId, lang: LanguageCode): string {
  const ui = LANGUAGE_PACKS[lang].ui;
  switch (id) {
    case 'samosa': return ui.junkFoodSamosa;
    case 'burger': return ui.junkFoodBurger;
    case 'soda': return ui.junkFoodSoda;
    case 'pizza': return ui.junkFoodPizza;
    case 'fries': return ui.junkFoodFries;
    case 'donut': return ui.junkFoodDonut;
  }
}

function tryIntentDietAndCalories(nq: NormalizedQuery, ctx: CoachBrainContext, stats: UserStatsEval): CoachBrainReply | null {
  const q = nq.padded;
  const { language: lang, weightKg, bmiProfile } = ctx;
  const dynamicRule = getDynamicSchedulePhrase(stats.needsAlternateRule, lang);

  // 5A. Junk Food database match first (exact kcal & burn minutes from JunkFoodBurnModal)
  const matchedJunk = JUNK_FOOD_DB.find((item) => includesAny(q, item.keywords));
  const asksGenericJunk = includesAny(q, [
    'junk food', 'burn calories', 'जंक फूड', 'कैलोरी बर्न', '垃圾食品', '消耗热量', 'фастфуд', 'сжечь калории',
  ]);

  if (matchedJunk || asksGenericJunk) {
    const ui = LANGUAGE_PACKS[lang].ui;
    if (matchedJunk) {
      const label = getJunkFoodLocalizedName(matchedJunk.id, lang);
      const jacksMin = Math.ceil(matchedJunk.kcal / 10);
      const squatsMin = Math.ceil(matchedJunk.kcal / 8);
      const pushupsMin = Math.ceil(matchedJunk.kcal / 7);
      const yesNoPrefix = stats.canShouldAsked
        ? stats.isHighBmi
          ? lang === 'hi'
            ? `नहीं, अभी इसे रोज़ न खाएं! (${stats.profileSummaryTag}) ${label} (~${matchedJunk.kcal} kcal) फैट लॉस धीमा करता है — कभी-कभार खाएं तो इतना बर्न करें:\n`
            : lang === 'zh'
              ? `不建议经常吃！（${stats.profileSummaryTag}）${label}（约 ${matchedJunk.kcal} 千卡）会影响减脂进度；若偶尔食用，需额外消耗：\n`
              : lang === 'ru'
                ? `Нет, лучше избегать! (${stats.profileSummaryTag}) ${label} (~${matchedJunk.kcal} ккал) тормозит похудение; если съели, отработайте:\n`
                : `No, avoid making it a habit! (${stats.profileSummaryTag}) ${label} (~${matchedJunk.kcal} kcal) slows fat loss — if you have it occasionally, burn it off with:\n`
          : lang === 'hi'
            ? `कभी-कभी सीमित मात्रा में खा सकते हैं, लेकिन नियमित न खाएं! (${stats.profileSummaryTag}) ${label} (~${matchedJunk.kcal} kcal) बर्न करने के लिए:\n`
            : lang === 'zh'
              ? `不建议常吃，偶尔适量可以！（${stats.profileSummaryTag}）消耗 ${label}（约 ${matchedJunk.kcal} 千卡）需要：\n`
              : lang === 'ru'
                ? `Не стоит есть часто, только изредка! (${stats.profileSummaryTag}) Чтобы сжечь ${label} (~${matchedJunk.kcal} ккал), нужно:\n`
                : `No to daily junk food — yes only as a rare treat! (${stats.profileSummaryTag}) Burning ${label} (~${matchedJunk.kcal} kcal) takes:\n`
        : '';
      const direct =
        lang === 'hi'
          ? `${yesNoPrefix}${label} (~${matchedJunk.kcal} kcal) बर्न करने का सटीक हिसाब:`
          : lang === 'zh'
            ? `${yesNoPrefix}消耗 ${label}（约 ${matchedJunk.kcal} 千卡）所需运动时间：`
            : lang === 'ru'
              ? `${yesNoPrefix}Сколько нужно тренироваться, чтобы сжечь ${label} (~${matchedJunk.kcal} ккал):`
              : `${yesNoPrefix}Exact Burn Time for ${label} (~${matchedJunk.kcal} kcal):`;
      const calc =
        lang === 'hi'
          ? `• ${ui.junkFoodMoveJacks}: ~${jacksMin} मिनट | ${ui.junkFoodMoveSquats}: ~${squatsMin} मिनट | ${ui.junkFoodMovePushups}: ~${pushupsMin} मिनट।`
          : lang === 'zh'
            ? `• ${ui.junkFoodMoveJacks}：约 ${jacksMin} 分钟｜${ui.junkFoodMoveSquats}：约 ${squatsMin} 分钟｜${ui.junkFoodMovePushups}：约 ${pushupsMin} 分钟。`
            : lang === 'ru'
              ? `• ${ui.junkFoodMoveJacks}: ~${jacksMin} мин | ${ui.junkFoodMoveSquats}: ~${squatsMin} мин | ${ui.junkFoodMovePushups}: ~${pushupsMin} мин.`
              : `• ${ui.junkFoodMoveJacks}: ~${jacksMin} min | ${ui.junkFoodMoveSquats}: ~${squatsMin} min | ${ui.junkFoodMovePushups}: ~${pushupsMin} min.`;
      const tip =
        lang === 'hi'
          ? `• टिप: साइड मेन्यू में "Junk Food Burn Calculator" खोलकर तुरंत टाइमर स्टार्ट करें।`
          : lang === 'zh'
            ? `• 实用建议：在侧边菜单打开“垃圾食品消耗计算器”即可一键开练。`
            : lang === 'ru'
              ? `• Совет: откройте «Калькулятор сжигания фастфуда» в боковом меню для быстрого старта.`
              : `• Action Tip: Open "Junk Food Burn Calculator" in the Side Menu to launch a burn session immediately.`;
      return composeCoachReply(
        [direct, calc, tip],
        lang === 'hi' ? 'जंक फूड बर्न' : lang === 'zh' ? '热量消耗' : lang === 'ru' ? 'Сжигание калорий' : 'Junk Food Burn',
      );
    }

    const summaryLines = JUNK_FOOD_DB.slice(0, 4).map((item) => {
      const label = getJunkFoodLocalizedName(item.id, lang);
      return `${label} (${item.kcal} kcal ≈ ${Math.ceil(item.kcal / 10)}m ${ui.junkFoodMoveJacks})`;
    });
    const yesNoPrefix = stats.canShouldAsked
      ? lang === 'hi'
        ? `नहीं, जंक फूड से बचें! (${stats.profileSummaryTag}) `
        : lang === 'zh'
          ? `不建议经常吃垃圾食品！（${stats.profileSummaryTag}）`
          : lang === 'ru'
            ? `Нет, фастфуд лучше ограничить! (${stats.profileSummaryTag}) `
            : `No, limit junk food! (${stats.profileSummaryTag}) `
      : '';
    const direct =
      lang === 'hi'
        ? `${yesNoPrefix}जंक फूड कैलोरी बर्न गाइड: ${summaryLines.join(' | ')}।`
        : lang === 'zh'
          ? `${yesNoPrefix}垃圾食品消耗换算：${summaryLines.join('｜')}。`
          : lang === 'ru'
            ? `${yesNoPrefix}Сжигание фастфуда: ${summaryLines.join(' | ')}.`
            : `${yesNoPrefix}Junk Food Burn Database: ${summaryLines.join(' | ')}.`;
    const tip =
      lang === 'hi'
        ? '• टिप: साइड मेन्यू में "Junk Food Burn Calculator" में किसी भी आइटम की मात्रा चुनें।'
        : lang === 'zh'
          ? '• 建议：在侧边菜单打开“垃圾食品消耗计算器”选择具体份数。'
          : lang === 'ru'
            ? '• Совет: выберите блюдо и порции в «Калькуляторе сжигания фастфуда» в боковом меню.'
            : '• Action Tip: Open "Junk Food Burn Calculator" in the Side Menu to customize servings.';
    return composeCoachReply(
      [direct, tip],
      lang === 'hi' ? 'जंक फूड बर्न' : lang === 'zh' ? '热量消耗' : lang === 'ru' ? 'Сжигание калорий' : 'Junk Food Burn',
    );
  }

  // 5B. General Diet, Protein, Calorie, Hydration & Weight Loss / Gain
  const asksDietKeyword =
    /\b(eat|veg|dal|diet|food|eating|nutrition|protein|calorie|calories|kcal|water|hydrate|hydration|empty stomach|fasted)\b/i.test(q) ||
    includesAny(q, [
      'vegetarian', 'non-veg', 'non veg', 'egg', 'chicken', 'fish', 'paneer', 'soya', 'lentil', 'chana',
      'curd', 'yogurt', 'tofu', 'sprouts', 'nuts', 'banana', 'oats', 'coffee', 'peanut butter', 'rice', 'roti',
      'weight loss', 'fat loss', 'lose weight', 'fat burn', 'burn fat', 'muscle gain', 'bulk', 'gain weight',
      'pre workout', 'pre-workout', 'post workout', 'post-workout', 'before workout', 'after workout',
      'before exercise', 'after exercise', 'immediately after', 'right after', 'meal', 'breakfast', 'bmi',
      'kya khaye', 'kya khayein', 'kya khau', 'kya khaoon', 'kya khana', 'khana', 'nashta',
      'turant khana', 'turant', 'khali pet', 'pet bhar',
      'anda', 'ande', 'doodh', 'dahi', 'chawal', 'pani', 'paani',
      'wajan', 'vajan', 'wazan', 'motapa', 'charbi',
      'प्रोटीन', 'डाइट', 'खाना', 'खाएं', 'खाऊं', 'खाये', 'खाया', 'क्या खा', 'भोजन', 'अंडा', 'पनीर', 'सोया', 'दाल', 'चना', 'पानी',
      'खाली पेट', 'तुरंत खाना', 'तुरंत', 'वर्कआउट के बाद', 'वर्कआउट से पहले', 'कसरत के बाद', 'कसरत से पहले',
      'वज़न', 'वजन', 'मोटापा', 'चर्बी', 'मसल गेन', 'केला', 'ओट्स', 'खानपान',
      '蛋白', '饮食', '吃', '营养', '素食', '鸡胸', '鸡蛋', '豆腐', '喝水', '水', '减脂', '减肥', '增肌', '热量', '千卡', '卡路里', '体重',
      '空腹', '运动后吃饭', '运动前吃饭', '运动后', '运动前', '练前', '练后',
      'белок', 'белк', 'протеин', 'питание', 'диета', 'еда', 'что есть', 'что поесть', 'поесть', 'кушать', 'есть',
      'после тренировки', 'до тренировки', 'натощак', 'голодный желудок', 'сразу после',
      'яйца', 'курица', 'рыба', 'тофу', 'вод', 'похуд', 'набор массы', 'калори', 'ккал', 'вес',
    ]);

  // Notice: if user asks "calories in push-ups" or "weight of dumbbells" ("вес гантелей" / "डंबल वज़न"), skip Diet so Intent 6/7 handles it!
  const matchedExercises = findMatchingExercises(q);
  const isExerciseCalorieQuery =
    matchedExercises.length > 0 &&
    includesAny(q, ['calorie', 'calories', 'kcal', 'कैलोरी', '热量', 'калори']) &&
    !includesAny(q, ['diet', 'eat', 'food', 'protein', 'weight loss', 'fat loss', 'wajan', 'डाइट', 'खाना', '饮食', 'питание']);
  const isExplicitDumbbellWeight =
    includesAny(q, ['dumbbell', 'dumbbells', 'kilo', 'kilos', 'डंबल', 'डम्बल', 'किलो', '哑铃', 'гантел']) ||
    /\b\d+\s*(?:kg|kilo|kilos)\b/i.test(q);

  if (!asksDietKeyword || isExerciseCalorieQuery || isExplicitDumbbellWeight) return null;

  const w = weightKg ?? 70;
  const minMuscleP = Math.round(w * 1.2);
  const maxMuscleP = Math.round(w * 1.6);
  const minHealthP = Math.round(w * 0.8);
  const maxHealthP = Math.round(w * 1.0);
  const lossKcal = Math.round(w * 24);
  const maintKcal = Math.round(w * 30);
  const gainKcal = Math.round(w * 34);
  const waterMin = Math.max(2.5, Number((w * 0.035).toFixed(1)));
  const waterMax = Math.max(3.5, Number((w * 0.045).toFixed(1)));

  const weightSource = weightKg !== null
    ? lang === 'hi'
      ? `आपके सेव किए गए वज़न (${w} किग्रा${bmiProfile ? `, BMI: ${getBmiStatusText(bmiProfile, lang)}` : ''}) के अनुसार`
      : lang === 'zh'
        ? `基于你保存的体重（${w} kg${bmiProfile ? `，BMI：${getBmiStatusText(bmiProfile, lang)}` : ''}）`
        : lang === 'ru'
          ? `Расчёт по вашему сохранённому весу (${w} кг${bmiProfile ? `, ИМТ: ${getBmiStatusText(bmiProfile, lang)}` : ''})`
          : `For your saved weight (${w} kg${bmiProfile ? `, BMI: ${getBmiStatusText(bmiProfile, lang)}` : ''})`
    : lang === 'hi'
      ? `सैंपल वज़न ${w} किग्रा के अनुसार (Progress में अपना वज़न सेव करें)`
      : lang === 'zh'
        ? `按参考体重 ${w} kg 计算（可在“体重记录”保存你的实际体重）`
        : lang === 'ru'
          ? `Пример для ${w} кг (сохраните свой вес в «Прогресс» для точных цифр)`
          : `Based on ${w} kg reference (save your weight in Progress/BMI for personal targets)`;

  const asksWeightLoss = includesAny(q, [
    'weight loss', 'fat loss', 'lose weight', 'lose fat', 'fat burn', 'burn fat', 'calorie deficit', 'slim',
    'wajan', 'vajan', 'wazan', 'motapa', 'charbi',
    'वज़न घटा', 'मोटापा', 'चर्बी', 'फैट लॉस', 'पतला',
    '减脂', '减肥', '瘦身', '热量缺口',
    'похуд', 'сбросить вес', 'дефицит калорий', 'сушка',
  ]);
  const asksWaterOnly =
    includesAny(q, ['water', 'hydrate', 'hydration', 'drink', 'pani', 'paani', 'पानी', 'जल', '喝水', '补水', 'вод']) &&
    !includesAny(q, ['protein', 'diet', 'eat', 'food', 'calorie', 'प्रोटीन', 'डाइट', '蛋白', '饮食', 'белок', 'питание']);
  const asksPrePost = includesAny(q, [
    'pre workout', 'pre-workout', 'post workout', 'post-workout', 'before workout', 'after workout',
    'before exercise', 'after exercise', 'immediately after', 'right after', 'just after',
    'empty stomach', 'fasted', 'meal', 'breakfast',
    'turant khana', 'turant', 'khali pet', 'pehle', 'baad', 'nashta',
    'खाली पेट', 'तुरंत खाना', 'तुरंत', 'पहले', 'बाद', 'नाश्ता',
    'वर्कआउट के बाद', 'वर्कआउट से पहले', 'कसरत के बाद', 'कसरत से पहले',
    '练前', '练后', '早餐', '空腹', '运动后吃饭', '运动前吃饭', '运动后', '运动前',
    'до тренировки', 'после тренировки', 'после тренировки есть', 'завтрак', 'натощак', 'голодный желудок', 'сразу после',
  ]);
  const asksEmptyStomach = includesAny(q, [
    'empty stomach', 'fasted', 'khali pet', 'खाली पेट', '空腹', 'натощак', 'голодный желудок',
  ]);

  const dietYesLead = stats.canShouldAsked
    ? lang === 'hi'
      ? `हाँ! (${stats.profileSummaryTag}) `
      : lang === 'zh'
        ? `可以！（${stats.profileSummaryTag}）`
        : lang === 'ru'
          ? `Да! (${stats.profileSummaryTag}) `
          : `Yes! (${stats.profileSummaryTag}) `
    : '';

  if (asksWaterOnly) {
    return composeCoachReply(
      [
        lang === 'hi'
          ? `${dietYesLead}${weightSource}: रोज़ाना ${waterMin}–${waterMax} लीटर पानी पिएं।`
          : lang === 'zh'
            ? `${dietYesLead}${weightSource}：每日建议饮水 ${waterMin}–${waterMax} 升。`
            : lang === 'ru'
              ? `${dietYesLead}${weightSource}: пейте ${waterMin}–${waterMax} л воды в день.`
              : `${dietYesLead}${weightSource}: Drink ${waterMin}–${waterMax} L of water daily.`,
        lang === 'hi'
          ? '• टिप: सुबह 1–2 गिलास पानी से शुरुआत करें और वर्कआउट सेट्स के बीच 2–3 घूंट पानी लें।'
          : lang === 'zh'
            ? '• 实用建议：晨起先喝 1–2 杯温水，训练组间小口补水，避免一次性猛灌。'
            : lang === 'ru'
              ? '• Совет: выпивайте 1–2 стакана утром и делайте по 2–3 глотка между подходами.'
              : '• Action Tip: Start with 1–2 glasses on waking and sip lightly between sets to prevent cramps.',
      ],
      lang === 'hi' ? 'हाइड्रेशन' : lang === 'zh' ? '补水建议' : lang === 'ru' ? 'Водный баланс' : 'Hydration',
    );
  }

  if (asksPrePost) {
    const emptyStomachNote = asksEmptyStomach
      ? lang === 'hi'
        ? '• खाली पेट नियम: हल्की वॉक या योगा खाली पेट ठीक है, लेकिन भारी स्ट्रेंथ से पहले कमज़ोरी/चक्कर से बचने के लिए केला या ओट्स खाएं।'
        : lang === 'zh'
          ? '• 空腹训练提示：轻度有氧/瑜伽可空腹进行；力量训练前建议提前 30–45 分钟吃根香蕉或燕麦，避免头晕乏力。'
          : lang === 'ru'
            ? '• Тренировка натощак: лёгкое кардио или йога допустимы, но перед силовой лучше съесть банан или овсянку за 30–45 минут, чтобы не закружилась голова.'
            : '• Empty Stomach Rule: Light cardio or yoga is fine fasted, but before strength training eat a banana or oats 30–45m prior to prevent dizziness.'
      : '';

    return composeCoachReply(
      [
        lang === 'hi'
          ? `हाँ! वर्कआउट के 30–45 मिनट के अंदर हल्का प्रोटीन + कार्ब्स मील खाना मसल रिकवरी के लिए बहुत अच्छा है — बस सांस सामान्य होने तक 5–10 मिनट आराम करें। वर्कआउट से 30–45 मिनट पहले हल्का स्नैक (जैसे केला या ओट्स) लें, या भारी खाने के बाद 1.5–2 घंटे रुकें।`
          : lang === 'zh'
            ? `可以！运动后 30–45 分钟内吃一顿清淡的蛋白质+碳水餐非常利于肌肉恢复——只需先休息 5–10 分钟等呼吸平稳即可。运动前 30–45 分钟可吃轻食（如香蕉或燕麦），若刚吃过正餐则需等待 1.5–2 小时再练。`
            : lang === 'ru'
              ? `Да! Лёгкий приём пищи из белка и углеводов в течение 30–45 минут после тренировки отлично восстанавливает мышцы — просто отдохните 5–10 минут, пока дыхание не выровняется. До тренировки перекусите за 30–45 минут (банан или овсянка) либо подождите 1.5–2 часа после плотного приёма пищи.`
              : `Yes! Eating a light protein + carb meal within 30–45 minutes after a workout is great for muscle recovery—just rest 5–10 minutes until your breathing normalizes. Before a workout, eat a light snack (like a banana or oats) 30–45 minutes prior, or wait 1.5–2 hours after a heavy meal.`,
        emptyStomachNote,
        lang === 'hi'
          ? `• ${weightSource} — डेली प्रोटीन: ${minMuscleP}–${maxMuscleP}g/दिन | पोस्ट-मील: पनीर, सोया, दाल, दही या अंडे/चिकन + रोटी/चावल।`
          : lang === 'zh'
            ? `• ${weightSource} — 每日蛋白：${minMuscleP}–${maxMuscleP}克｜练后推荐：豆腐/鸡蛋/鸡胸肉/鱼/酸奶 + 米饭或全麦。`
            : lang === 'ru'
              ? `• ${weightSource} — норма белка: ${minMuscleP}–${maxMuscleP} г/день | После: яйца, курица, рыба, творог или тофу + рис/крупы.`
              : `• ${weightSource} — Daily Protein: ${minMuscleP}–${maxMuscleP}g/day | Post-Meal: Paneer, Soya, Dal, Curd or Eggs/Chicken + Rice/Roti.`,
      ],
      lang === 'hi' ? 'प्री/पोस्ट वर्कआउट मील' : lang === 'zh' ? '练前练后饮食' : lang === 'ru' ? 'Питание и режим' : 'Pre & Post Meals',
    );
  }

  if (asksWeightLoss) {
    return composeCoachReply(
      [
        lang === 'hi'
          ? `${dietYesLead}${weightSource} — फैट लॉस लक्ष्य: ~${lossKcal} kcal/दिन खाएं (मेंटेनेंस ${maintKcal} kcal से थोड़ा कम) और ${minMuscleP}–${maxMuscleP}g प्रोटीन/दिन लें।`
          : lang === 'zh'
            ? `${dietYesLead}${weightSource} — 减脂方案：每日约 ${lossKcal} 千卡（温和热量缺口，维持约 ${maintKcal} 千卡），配合 ${minMuscleP}–${maxMuscleP}克 蛋白保住肌肉。`
            : lang === 'ru'
              ? `${dietYesLead}${weightSource} — план похудения: ~${lossKcal} ккал/день (умеренный дефицит от ${maintKcal} ккал) и ${minMuscleP}–${maxMuscleP} г белка для сохранения мышц.`
              : `${dietYesLead}${weightSource} — Fat Loss Target: ~${lossKcal} kcal/day (gentle deficit vs. ${maintKcal} kcal maintenance) + ${minMuscleP}–${maxMuscleP}g protein/day to preserve muscle.`,
        lang === 'hi'
          ? '• वेज प्रोटीन: पनीर, सोया चंक्स, दाल, चना, दही, टोफू, स्प्राउट्स | नॉन-वेज: अंडे, चिकन ब्रेस्ट, मछली।'
          : lang === 'zh'
            ? '• 优质蛋白来源：豆腐、扁豆、鹰嘴豆、希腊酸奶、鸡蛋、鸡胸肉、鱼类，搭配高纤维蔬菜。'
            : lang === 'ru'
              ? '• Источники белка: яйца, куриная грудка, рыба, творог, тофу, чечевица, нут + больше овощей.'
              : '• Best Protein Sources: Paneer, Soya, Dal, Chana, Curd, Tofu, Sprouts (Veg) or Eggs, Chicken Breast, Fish (Non-Veg).',
        lang === 'hi'
          ? `• प्रैक्टिकल टिप: भूखे न रहें — मीठा/तला हुआ बंद करें, ${waterMin}–${waterMax}L पानी पिएं और ${dynamicRule} वर्कआउट करें।`
          : lang === 'zh'
            ? `• 实用建议：切勿绝食挨饿！戒掉含糖饮料和油炸零食，每天喝水 ${waterMin}–${waterMax} 升，保持${dynamicRule}训练。`
            : lang === 'ru'
              ? `• Совет: не голодайте! Уберите сахар и жареный фастфуд, пейте ${waterMin}–${waterMax} л воды и тренируйтесь ${dynamicRule}.`
              : `• Action Tip: Never starve! Cut sugary drinks/fried snacks, drink ${waterMin}–${waterMax}L water, and train ${dynamicRule}.`,
      ],
      lang === 'hi' ? 'फैट लॉस और डाइट' : lang === 'zh' ? '减脂饮食' : lang === 'ru' ? 'Жиросжигание и питание' : 'Fat Loss & Diet',
    );
  }

  return composeCoachReply(
    [
      lang === 'hi'
        ? `${dietYesLead}${weightSource}: फिटनेस/मसल गेन के लिए ${minMuscleP}–${maxMuscleP}g प्रोटीन/दिन (1.2–1.6g/kg) और सामान्य स्वास्थ्य के लिए ${minHealthP}–${maxHealthP}g/दिन लें।`
        : lang === 'zh'
          ? `${dietYesLead}${weightSource}：增肌/健身建议每日 ${minMuscleP}–${maxMuscleP}克 蛋白（1.2–1.6g/kg），日常维持 ${minHealthP}–${maxHealthP}克。`
          : lang === 'ru'
            ? `${dietYesLead}${weightSource}: для мышц и фитнеса нужно ${minMuscleP}–${maxMuscleP} г белка/день (1.2–1.6 г/кг), базовая норма ${minHealthP}–${maxHealthP} г.`
            : `${dietYesLead}${weightSource}: Aim for ${minMuscleP}–${maxMuscleP}g protein/day (1.2–1.6g/kg) for muscle & fitness, or ${minHealthP}–${maxHealthP}g/day for general health.`,
      lang === 'hi'
        ? `• कैलोरी व पानी: लॉस ~${lossKcal} | मेंटेन ~${maintKcal} | गेन ~${gainKcal} kcal/दिन और ${waterMin}–${waterMax}L पानी।`
        : lang === 'zh'
          ? `• 热量与补水：减脂约 ${lossKcal}｜维持约 ${maintKcal}｜增肌约 ${gainKcal} 千卡/天，每天饮水 ${waterMin}–${waterMax} 升。`
          : lang === 'ru'
            ? `• Калории и вода: похудение ~${lossKcal} | база ~${maintKcal} | набор ~${gainKcal} ккал/день, вода ${waterMin}–${waterMax} л.`
            : `• Calories & Water: Loss ~${lossKcal} | Maintain ~${maintKcal} | Gain ~${gainKcal} kcal/day · Water ${waterMin}–${waterMax}L.`,
      lang === 'hi'
        ? '• वेज: पनीर, सोया चंक्स, दाल, चना, दही, टोफू, स्प्राउट्स, नट्स | नॉन-वेज: अंडे, चिकन, मछली। प्री-मील: केला/ओट्स; पोस्ट-मील: प्रोटीन + रोटी/चावल।'
        : lang === 'zh'
          ? '• 食物推荐：素食（豆腐/素肉/扁豆/鹰嘴豆/希腊酸奶/坚果），荤食（鸡蛋/鸡胸/鱼）。练前香蕉燕麦，练后 45 分钟内蛋白+主食。'
          : lang === 'ru'
            ? '• Источники: тофу, соя, чечевица, нут, творог, орехи (вег.) или яйца, курица, рыба. До: банан/овсянка; после: белок + гарнир.'
            : '• Sources: Veg (Paneer, Soya, Dal, Chana, Curd, Tofu, Sprouts, Nuts) · Non-Veg (Eggs, Chicken, Fish). Pre: Banana/Oats; Post: Protein + Carbs.',
    ],
    lang === 'hi' ? 'प्रोटीन और डाइट' : lang === 'zh' ? '蛋白与饮食' : lang === 'ru' ? 'Белок и питание' : 'Protein & Diet',
  );
}

// ============================================================================
// INTENT 6 — Today's Schedule / Split Day / Specific Exercise Catalog
// ============================================================================

function tryIntentScheduleOrExercise(nq: NormalizedQuery, ctx: CoachBrainContext, stats: UserStatsEval): CoachBrainReply | null {
  const q = nq.padded;
  const { language: lang, injuryMode, overloadLevel } = ctx;
  const ui = LANGUAGE_PACKS[lang].ui;
  const setsRepsStr = formatSetsRepsLabel(ui, overloadLevel);
  const dynamicRule = getDynamicSchedulePhrase(stats.needsAlternateRule, lang);

  // 6A. Specific Exercise Match (instructions, kcalEstimate, Beginner/Intermediate dumbbell weights)
  const matchedExercises = findMatchingExercises(q);
  if (matchedExercises.length > 0) {
    const ex = EXERCISE_BY_ID.get(matchedExercises[0]);
    if (ex) {
      const copy = ex.translations[lang];
      const weightBadge = getDumbbellWeightBadge(ex.id, ui, overloadLevel);
      const isStatic = ex.id === 'plank_hold' || ex.id === 'cobra_stretch';
      const isHighImpactMove = ex.id === 'power_burpees' || ex.id === 'jumping_jacks' || ex.id === 'high_knees';
      const blockedByInjuryFilter = injuryMode !== 'none' && ex.contraindications.includes(injuryMode);

      const yesNoHeader = stats.canShouldAsked
        ? blockedByInjuryFilter
          ? lang === 'hi'
            ? `नहीं! (${stats.profileSummaryTag}) आपके सक्रिय ${injuryMode === 'knee' ? 'Knee' : 'Back'} Injury Filter के कारण ${copy.name} न करें — नीचे दिए गए टिप्स केवल जानकारी के लिए हैं।`
            : lang === 'zh'
              ? `不建议！（${stats.profileSummaryTag}）由于你已开启${injuryMode === 'knee' ? '护膝' : '护腰'}过滤模式，请跳过「${copy.name}」。`
              : lang === 'ru'
                ? `Нет! (${stats.profileSummaryTag}) Из-за активного фильтра защиты (${injuryMode}) пропустите «${copy.name}».`
                : `No! (${stats.profileSummaryTag}) Because your ${injuryMode} Injury Filter is active, skip ${copy.name} and choose low-impact moves.`
          : isHighImpactMove && (stats.isHighBmi || stats.isSeniorAge)
            ? lang === 'hi'
              ? `नहीं, बिना जंपिंग वाला विकल्प चुनें! (${stats.profileSummaryTag}) उच्च इम्पैक्ट के कारण ${copy.name} की जगह लो-इम्पैक्ट स्टेप-आउट या ${dynamicRule} करें:`
              : lang === 'zh'
                ? `不建议做跳跃版！（${stats.profileSummaryTag}）「${copy.name}」冲击较大，建议改做低冲击慢速版（${dynamicRule}）：`
                : lang === 'ru'
                  ? `Нет, замените на щадящий вариант! (${stats.profileSummaryTag}) Из-за ударной нагрузки вместо «${copy.name}» делайте вариант без прыжков (${dynamicRule}):`
                  : `No, choose the low-impact version instead! (${stats.profileSummaryTag}) Skip explosive jumping in ${copy.name} to protect joints (${dynamicRule}):`
            : lang === 'hi'
              ? `हाँ! (${stats.profileSummaryTag}) आप ${copy.name} कर सकते हैं (${dynamicRule}):`
              : lang === 'zh'
                ? `可以！（${stats.profileSummaryTag}）你可以安全练习「${copy.name}」（${dynamicRule}）：`
                : lang === 'ru'
                  ? `Да! (${stats.profileSummaryTag}) Вы можете выполнять «${copy.name}» (${dynamicRule}):`
                  : `Yes! (${stats.profileSummaryTag}) You can safely do ${copy.name} (${dynamicRule}):`
        : '';

      const breathingCue = isStatic
        ? lang === 'hi'
          ? 'होल्ड के दौरान धीमी सांस लेते रहें (सांस न रोकें)।'
          : lang === 'zh'
            ? '保持姿势时平稳呼吸，切勿憋气。'
            : lang === 'ru'
              ? 'Дышите ровно во время удержания, не задерживайте дыхание.'
              : 'Breathe steadily while holding — never hold your breath.'
        : lang === 'hi'
          ? 'ज़ोर लगाते समय सांस छोड़ें (Exhale) और नीचे लाते समय सांस लें (Inhale)।'
          : lang === 'zh'
            ? '发力推起时呼气（Exhale），下放还原时吸气（Inhale）。'
            : lang === 'ru'
              ? 'Выдох на усилии (Exhale), плавный вдох при опускании (Inhale).'
              : 'Exhale on effort/push, inhale smoothly on return.';

      const detailsLine = weightBadge
        ? lang === 'hi'
          ? `• कैलोरी व डंबल (${setsRepsStr}): ~${ex.kcalEstimate} kcal/सेट-ब्लॉक · वज़न: ${weightBadge}।`
          : lang === 'zh'
            ? `• 消耗与哑铃（${setsRepsStr}）：约 ${ex.kcalEstimate} 千卡/轮 · 建议重量：${weightBadge}。`
            : lang === 'ru'
              ? `• Калории и вес (${setsRepsStr}): ~${ex.kcalEstimate} ккал · гантели: ${weightBadge}.`
              : `• Catalog Stats (${setsRepsStr}): ~${ex.kcalEstimate} kcal/round · Dumbbell Weight: ${weightBadge}.`
        : lang === 'hi'
          ? `• कैलोरी व समय: ~${ex.kcalEstimate} kcal/राउंड (${ex.workSeconds}s वर्क / ${ex.restSeconds}s आराम · ${setsRepsStr})।`
          : lang === 'zh'
            ? `• 消耗与时长：约 ${ex.kcalEstimate} 千卡/轮（运动 ${ex.workSeconds} 秒 / 休息 ${ex.restSeconds} 秒 · ${setsRepsStr}）。`
            : lang === 'ru'
              ? `• Калории и время: ~${ex.kcalEstimate} ккал/круг (${ex.workSeconds}с работа / ${ex.restSeconds}с отдых · ${setsRepsStr}).`
              : `• Catalog Stats: ~${ex.kcalEstimate} kcal/round (${ex.workSeconds}s work / ${ex.restSeconds}s rest · ${setsRepsStr}).`;

      return composeCoachReply(
        [
          yesNoHeader,
          `${copy.name} (${copy.target}):`,
          lang === 'hi'
            ? `• सही तरीका (Form): ${copy.tips[0]} ${copy.tips[1]}`
            : lang === 'zh'
              ? `• 标准动作：${copy.tips[0]} ${copy.tips[1]}`
              : lang === 'ru'
                ? `• Техника: ${copy.tips[0]} ${copy.tips[1]}`
                : `• Exercise Instructions: ${copy.tips[0]} ${copy.tips[1]}`,
          detailsLine,
          lang === 'hi'
            ? `• सांस का नियम: ${breathingCue}`
            : lang === 'zh'
              ? `• 呼吸要点：${breathingCue}`
              : lang === 'ru'
                ? `• Дыхание: ${breathingCue}`
                : `• Breathing Tip: ${breathingCue}`,
        ],
        copy.name,
      );
    }
  }

  // 6B. Today's Workout OR Monday–Sunday Split Day Match
  const asksToday =
    /\b(today|todays|today s)\b/i.test(q) ||
    includesAny(q, ['aaj', 'आज', '今天', '今日', 'сегодня']);

  let targetDayId: (typeof WEEKLY_SPLIT_DAYS)[number]['id'] | null = asksToday ? getTodayWeekdayId() : null;

  if (!targetDayId) {
    const dayMatches: Array<{ id: (typeof WEEKLY_SPLIT_DAYS)[number]['id']; keywords: string[] }> = [
      { id: 'mon', keywords: ['monday', 'chest day', 'triceps day', 'सोमवार', 'चेस्ट डे', '周一', '星期一', '练胸', 'понедельник', 'грудь и трицепс'] },
      { id: 'tue', keywords: ['tuesday', 'back day', 'biceps day', 'मंगलवार', 'बैक डे', '周二', '星期二', '练背', 'вторник', 'спина и бицепс'] },
      { id: 'wed', keywords: ['wednesday', 'leg day', 'legs day', 'glutes day', 'बुधवार', 'लेग डे', '周三', '星期三', '练腿', 'среда', 'ноги и ягодицы'] },
      { id: 'thu', keywords: ['thursday', 'shoulder day', 'shoulders day', 'core day', 'गुरुवार', 'शोल्डर डे', '周四', '星期四', '练肩', 'четверг', 'плечи и пресс'] },
      { id: 'fri', keywords: ['friday', 'hiit day', 'cardio day', 'stamina day', 'शुक्रवार', 'कार्डियो डे', '周五', '星期五', 'hiit', 'пятница', 'выносливость'] },
      { id: 'sat', keywords: ['saturday', 'mobility day', 'शनिवार', 'मोबिलिटी', '周六', '星期六', '柔韧', 'суббота', 'мобильность'] },
      { id: 'sun', keywords: ['sunday', 'rest day', 'रविवार', 'रेस्ट डे', '周日', '星期日', '休息日', 'воскресенье', 'день отдыха'] },
    ];
    for (const dm of dayMatches) {
      if (includesAny(q, dm.keywords)) {
        targetDayId = dm.id;
        break;
      }
    }
  }

  if (!targetDayId) return null;

  const dayDef = getWeeklyDayDefinition(targetDayId);
  const dt = dayDef.translations[lang];

  if (dayDef.isRestDay) {
    const restYesLead = stats.canShouldAsked
      ? lang === 'hi'
        ? `हाँ! (${stats.profileSummaryTag}) आराम का दिन ज़रूरी है — `
        : lang === 'zh'
          ? `可以！（${stats.profileSummaryTag}）休息日非常必要 — `
          : lang === 'ru'
            ? `Да! (${stats.profileSummaryTag}) День отдыха обязателен — `
            : `Yes! (${stats.profileSummaryTag}) Taking a rest day is essential — `
      : '';
    return composeCoachReply(
      [
        lang === 'hi'
          ? `${restYesLead}${asksToday ? 'आज ' : ''}${dt.dayName} — ${dt.splitTitle}: आज रिकवरी डे है! भारी वर्कआउट न करें।`
          : lang === 'zh'
            ? `${restYesLead}${asksToday ? '今天 ' : ''}${dt.dayName} — ${dt.splitTitle}：今天是恢复休息日，不安排高强度训练。`
            : lang === 'ru'
              ? `${restYesLead}${asksToday ? 'Сегодня ' : ''}${dt.dayName} — ${dt.splitTitle}: сегодня день восстановления без тяжёлой нагрузки.`
              : `${restYesLead}${asksToday ? 'Today is ' : ''}${dt.dayName} — ${dt.splitTitle}: Today is your active recovery day!`,
        lang === 'hi'
          ? '• टिप: मांसपेशियों की मरम्मत के लिए 7–8 घंटे नींद, 3–4 लीटर पानी और हल्की वॉक लें।'
          : lang === 'zh'
            ? '• 建议：睡足 7–8 小时、饮水 3–4 升、轻松散步，帮助肌肉充分修复。'
            : lang === 'ru'
              ? '• Совет: спите 7–8 часов, пейте 3–4 л воды и сделайте лёгкую прогулку.'
              : '• Action Tip: Focus on 7–8h sleep, 3–4L water, high protein, and light walking steps.',
      ],
      dt.dayName,
    );
  }

  const dayExercises = getWeeklyDaySchedule(targetDayId, injuryMode);
  const totalDayKcal = dayExercises.reduce((sum, ex) => sum + ex.kcalEstimate, 0);
  const moveSummaries = dayExercises.map((ex) => {
    const badge = getDumbbellWeightBadge(ex.id, ui, overloadLevel);
    return badge ? `${ex.translations[lang].name} (${badge})` : ex.translations[lang].name;
  });

  const dayYesLead = stats.canShouldAsked
    ? lang === 'hi'
      ? `हाँ! (${stats.profileSummaryTag}) ${dynamicRule} के अनुसार आज का वर्कआउट कर सकते हैं:\n`
      : lang === 'zh'
        ? `可以！（${stats.profileSummaryTag}）按${dynamicRule}的节奏，可以完成今日训练：\n`
        : lang === 'ru'
          ? `Да! (${stats.profileSummaryTag}) В режиме ${dynamicRule} вы можете выполнить тренировку дня:\n`
          : `Yes! (${stats.profileSummaryTag}) Following ${dynamicRule}, you can do this session:\n`
    : '';

  return composeCoachReply(
    [
      lang === 'hi'
        ? `${dayYesLead}${asksToday ? 'आज का शेड्यूल — ' : ''}${dt.dayName} (${dt.splitTitle} · ${setsRepsStr}):`
        : lang === 'zh'
          ? `${dayYesLead}${asksToday ? '今日计划 — ' : ''}${dt.dayName}（${dt.splitTitle} · ${setsRepsStr}）：`
          : lang === 'ru'
            ? `${dayYesLead}${asksToday ? 'План на сегодня — ' : ''}${dt.dayName} (${dt.splitTitle} · ${setsRepsStr}):`
            : `${dayYesLead}${asksToday ? "Today's Workout — " : ''}${dt.dayName} (${dt.splitTitle} · ${setsRepsStr}):`,
      lang === 'hi'
        ? `• एक्सरसाइज़ और वज़न: ${moveSummaries.join(', ')} (लगभग ~${totalDayKcal} kcal/राउंड)।`
        : lang === 'zh'
          ? `• 动作与哑铃重量：${moveSummaries.join('、')}（约 ${totalDayKcal} 千卡/轮）。`
          : lang === 'ru'
            ? `• Упражнения и веса: ${moveSummaries.join(', ')} (~${totalDayKcal} ккал/круг).`
            : `• Exercises & Weights: ${moveSummaries.join(', ')} (~${totalDayKcal} kcal/round).`,
      lang === 'hi'
        ? '• प्रैक्टिकल टिप: पहले 20s वार्म-अप करें और हर रेप में पोस्चर सीधा रखें।'
        : lang === 'zh'
          ? '• 实用建议：练前先做 20 秒热身，保持脊柱中立、发力呼气。'
          : lang === 'ru'
            ? '• Совет: сделайте разминку 20с и держите спину ровно в каждом повторении.'
            : '• Action Tip: Start with the 20s warm-up and control the lowering phase of every rep.',
    ],
    `${dt.shortName} · ${dt.splitTitle}`,
  );
}

// ============================================================================
// INTENT 7 — Dumbbell Weight Selection (ONLY when explicitly asked)
// ============================================================================

function tryIntentDumbbellWeights(nq: NormalizedQuery, ctx: CoachBrainContext, stats: UserStatsEval): CoachBrainReply | null {
  const q = nq.padded;
  const { language: lang, overloadLevel } = ctx;
  const ui = LANGUAGE_PACKS[lang].ui;
  const setsRepsStr = formatSetsRepsLabel(ui, overloadLevel);

  const isBodyWeightQuery = includesAny(q, [
    'lose weight', 'gain weight', 'body weight', 'bodyweight', 'healthy weight', 'ideal weight', 'my weight', 'weight loss',
  ]);
  if (isBodyWeightQuery) return null;

  const asksExplicitDumbbell =
    /\b(dumbbell|dumbbells|kg|kilo|kilos|kilogram|kilograms|which weight|how heavy|lift weight|heavy weight|weight should i lift|weight should i use)\b/i.test(
      q,
    ) ||
    /\b\d+\s*(?:kg|kilo|kilos)\b/i.test(q) ||
    includesAny(q, [
      'डंबल', 'डम्बल', 'कितना वज़न', 'किलो', 'किग्रा', 'kitne kilo', 'kitne kg', 'kitna weight', 'weight uthaye', 'kaunsa weight',
      '哑铃', '公斤', '多重', '选多大重量',
      'гантел', 'какой вес', 'сколько кг', 'килограмм',
    ]);

  if (!asksExplicitDumbbell) return null;

  const kgMatch = /\b(\d{1,2})\s*(?:kg|kilo|kilos|किग्रा|किलो|公斤|кг)\b/i.exec(nq.raw);
  const requestedKg = kgMatch ? parseInt(kgMatch[1], 10) : null;
  const tooHeavyForStarter = requestedKg !== null && requestedKg >= 12 && (stats.isBeginnerStreak || stats.isSeniorAge);

  const yesNoLead = stats.canShouldAsked
    ? tooHeavyForStarter
      ? lang === 'hi'
        ? `नहीं, ${requestedKg} kg से शुरुआत न करें! (${stats.profileSummaryTag}) पहले 2–5 kg (हल्के) या 5–10 kg (कम्पाउंड) से फॉर्म पक्का करें:`
        : lang === 'zh'
          ? `不建议直接用 ${requestedKg} kg！（${stats.profileSummaryTag}）请先从 2–5 kg（小肌群）或 5–10 kg（复合动作）练起：`
          : lang === 'ru'
            ? `Нет, не начинайте с ${requestedKg} кг! (${stats.profileSummaryTag}) Сначала освойте технику с 2–5 кг (лёгкие) или 5–10 кг (базовые):`
            : `No, start lighter than ${requestedKg} kg! (${stats.profileSummaryTag}) Build clean form first with 2–5 kg (light) or 5–10 kg (compound):`
      : lang === 'hi'
        ? `हाँ! (${stats.profileSummaryTag}) अपने लेवल के हिसाब से सही डंबल वज़न चुनकर सुरक्षित ट्रेनिंग करें:`
        : lang === 'zh'
          ? `可以！（${stats.profileSummaryTag}）按你的当前状态选择对应哑铃重量即可安全训练：`
          : lang === 'ru'
            ? `Да! (${stats.profileSummaryTag}) Подберите вес гантелей под свой текущий уровень:`
            : `Yes! (${stats.profileSummaryTag}) Choose the right dumbbell weight for your current level:`
    : '';

  const lines =
    lang === 'hi'
      ? [
          yesNoLead,
          `डंबल वज़न चयन गाइड (${setsRepsStr}):`,
          '• बिगिनर (2–10 किग्रा): हल्के आइसोलेशन (लैटरल रेज़/फ्लाइज़) 2–5 kg, मीडियम (कर्ल्स/शोल्डर प्रेस) 3–7.5 kg, भारी कम्पाउंड (फ्लोर प्रेस/रोज़/गॉब्लेट स्क्वैट) 5–10 kg।',
          '• इंटरमीडिएट (5–22.5 किग्रा): हल्के 5–10 kg, मीडियम 7.5–15 kg, भारी कम्पाउंड 10–20/22.5 kg।',
          '• टिप: ऐसा वज़न चुनें जिसके आखिरी 2 रेप्स चुनौतीपूर्ण लगें लेकिन फॉर्म बिल्कुल खराब न हो।',
        ]
      : lang === 'zh'
        ? [
            yesNoLead,
            `哑铃选重指南（${setsRepsStr}）：`,
            '• 新手（2–10 kg）：小肌群孤立（侧平举/飞鸟）2–5 kg，中等动作（弯举/推举）3–7.5 kg，复合大动作（卧推/划船/深蹲）5–10 kg。',
            '• 进阶（5–22.5 kg）：孤立 5–10 kg，中等 7.5–15 kg，复合 10–20/22.5 kg。',
            '• 实用建议：每组最后 2 次有明显吃力感但动作不借力变形，就是最合适的重量。',
          ]
        : lang === 'ru'
          ? [
              yesNoLead,
              `Выбор веса гантелей (${setsRepsStr}):`,
              '• Новичок (2–10 кг): изоляция (махи/разводки) 2–5 кг; средние (сгибания/жим плечами) 3–7.5 кг; базовые (жим/тяга/присед) 5–10 кг.',
              '• Средний уровень (5–22.5 кг): лёгкие 5–10 кг; средние 7.5–15 кг; базовые 10–20/22.5 кг.',
              '• Совет: последние 2 повторения должны даваться с усилием, но с идеальной техникой.',
            ]
          : [
              yesNoLead,
              `Dumbbell Weight Guide (${setsRepsStr}):`,
              '• Beginner (2–10 kg): Light isolation (Lateral Raises, Flyes) 2–5 kg; Medium (Curls, Shoulder Press) 3–7.5 kg; Heavy compounds (Floor Press, Rows, Goblet Squats) 5–10 kg.',
              '• Intermediate (5–22.5 kg): Light 5–10 kg; Medium 7.5–15 kg; Heavy compounds 10–20/22.5 kg.',
              '• Action Tip: Pick a weight where the final 2 reps feel challenging while keeping strict posture.',
            ];

  return composeCoachReply(
    lines,
    lang === 'hi' ? 'डंबल वज़न गाइड' : lang === 'zh' ? '哑铃选重指南' : lang === 'ru' ? 'Вес гантелей' : 'Dumbbell Weight Guide',
  );
}

// ============================================================================
// INTENT 8 — Discipline/Myths, App Tools, Greetings & Smart General Fallback
// ============================================================================

function tryAppFeaturesAndMyths(nq: NormalizedQuery, ctx: CoachBrainContext, stats: UserStatsEval): CoachBrainReply | null {
  const q = nq.padded;
  const { language: lang, dailySteps, streak, totalWorkouts } = ctx;
  const dynamicRule = getDynamicSchedulePhrase(stats.needsAlternateRule, lang);

  // Spot-reduction myth & Right vs Wrong
  const asksBellyMyth = includesAny(q, [
    'spot reduction', 'belly fat', 'tummy', 'abs fat', 'lose belly', 'crunches burn', 'myth',
    'pet ki charbi', 'pet kam', 'pet ghatana', 'tound',
    'पेट की चर्बी', 'पेट कम', 'क्रंचेस से पेट', 'मिथक',
    '局部减脂', '瘦肚子', '仰卧起坐减肚子', '误区',
    'жир с живота', 'убрать живот', 'миф', 'локальное жиросжигание',
  ]);
  if (asksBellyMyth) {
    const noPrefix = stats.canShouldAsked
      ? lang === 'hi'
        ? 'नहीं! '
        : lang === 'zh'
          ? '不能！'
          : lang === 'ru'
            ? 'Нет! '
            : 'No! '
      : '';
    return composeCoachReply(
      lang === 'hi'
        ? [
            `${noPrefix}पेट की चर्बी का सच (Spot Reduction Myth): सिर्फ़ क्रंचेस करने से अकेले पेट की चर्बी नहीं घटती!`,
            '• क्रंचेस एब्स को मज़बूत करते हैं, जबकि चर्बी पूरे शरीर से एक साथ कम होती है।',
            `• सही तरीका (${stats.profileSummaryTag}): 300–500 कैलोरी डेफिसिट + ${dynamicRule} फुल-बॉडी वर्कआउट + रोज़ वॉक।`,
          ]
        : lang === 'zh'
          ? [
              `${noPrefix}局部瘦肚子的真相（健身误区）：只做仰卧起坐并不能单独减掉肚子脂肪！`,
              '• 卷腹只强化腹肌，脂肪是在全身热量缺口下同步消耗的。',
              `• 实用建议（${stats.profileSummaryTag}）：温和热量缺口 + ${dynamicRule}全身训练 + 每日步行与少糖饮食。`,
            ]
          : lang === 'ru'
            ? [
                `${noPrefix}Миф о локальном жиросжигании: одни скручивания не убирают жир с живота!`,
                '• Они укрепляют пресс, но жир уходит равномерно со всего тела.',
                `• Совет (${stats.profileSummaryTag}): умеренный дефицит калорий + тренировки ${dynamicRule} + ежедневные шаги.`,
              ]
            : [
                `${noPrefix}Spot-Reduction Myth Busted: Crunches alone CANNOT burn belly fat!`,
                '• Ab exercises strengthen your core underneath, while fat drops overall from your whole body.',
                `• Action Tip (${stats.profileSummaryTag}): Combine a gentle calorie deficit, ${dynamicRule} training, and daily steps.`,
              ],
      lang === 'hi' ? 'मिथक और सच' : lang === 'zh' ? '误区辟谣' : lang === 'ru' ? 'Разбор мифов' : 'Myth Buster',
    );
  }

  const asksRightWrong = includesAny(q, [
    'kya sahi', 'kya galat', 'sahi hai ya galat', 'sahi ya galat', 'mistakes', 'mistake', 'what not to do',
    'common mistake', 'bad form', 'starving', 'skip rest', 'ego lift',
    'क्या सही', 'क्या गलत', 'गलती', 'गलतियां', 'भूखे रह',
    '什么对', '什么错', '常见错误', '节食',
    'что правильно', 'что неправильно', 'ошибки', 'голодать',
  ]);
  if (asksRightWrong) {
    return composeCoachReply(
      lang === 'hi'
        ? [
            'फिटनेस में क्या सही है vs. क्या गलत है:',
            '✅ सही: साफ फॉर्म से धीरे-धीरे वज़न बढ़ाना, वार्म-अप/स्ट्रेचिंग, 7–8 घंटे नींद और 3–4L पानी।',
            '❌ गलत: ईगो-लिफ्टिंग, रेस्ट डे छोड़ना, भूखे रहकर वज़न घटाना या जोड़ों का दर्द अनदेखा करना।',
          ]
        : lang === 'zh'
          ? [
              '健身常见对与错：',
              '✅ 正确：动作标准后逐步加重、练前热身练后拉伸、每天睡足 7–8 小时、足量饮水。',
              '❌ 错误：盲目上大重量变形、从不休息、绝食减肥或强忍关节刺痛。',
            ]
          : lang === 'ru'
            ? [
                'Что правильно vs. Что ошибочно:',
                '✅ Правильно: прогрессия с чистой техникой, разминка/растяжка, сон 7–8 часов и 3–4 л воды.',
                '❌ Ошибка: гнаться за тяжелым весом с плохой техникой, пропускать отдых, голодать или терпеть боль.',
              ]
            : [
                'Fitness Right vs. Wrong:',
                '✅ Right: Gradually add weight with clean form, warm up & stretch, sleep 7–8h, and hydrate.',
                '❌ Wrong: Ego-lifting with rounded posture, skipping rest days, starving, or training through sharp pain.',
              ],
      lang === 'hi' ? 'सही vs गलत' : lang === 'zh' ? '健身对与错' : lang === 'ru' ? 'Правила и ошибки' : 'Right vs. Wrong',
    );
  }

  const featureYesLead = stats.canShouldAsked
    ? lang === 'hi'
      ? `हाँ! (${stats.profileSummaryTag}) `
      : lang === 'zh'
        ? `可以！（${stats.profileSummaryTag}）`
        : lang === 'ru'
          ? `Да! (${stats.profileSummaryTag}) `
          : `Yes! (${stats.profileSummaryTag}) `
    : '';

  // App Features (Selfie, Counters, Beats, Pro/VIP)
  if (includesAny(q, ['selfie', 'avatar', 'customize coach', 'camera', 'सेल्फ़ी', 'अवतार', 'कोच बदलें', '自拍', '头像', 'селфи', 'аватар'])) {
    return composeCoachReply(
      [
        lang === 'hi'
          ? `${featureYesLead}लाइव सेल्फ़ी अवतार: साइड मेन्यू में "कोच बदलें" खोलकर फ्रंट कैमरे से सेल्फ़ी लें — यह 100% आपके फ़ोन में सेव रहती है।`
          : lang === 'zh'
            ? `${featureYesLead}实时自拍头像：在“自定义教练”中用前置摄像头自拍，照片仅保存在本地 localStorage，并保留语音口型动画。`
            : lang === 'ru'
              ? `${featureYesLead}Селфи-аватар: откройте «Настроить тренера» и сделайте фото — оно хранится только локально в localStorage.`
              : `${featureYesLead}Live Selfie Avatar: Open "Customize Coach" to snap a live front-camera selfie — stored 100% locally with animated lip-sync.`,
      ],
      lang === 'hi' ? 'लाइव सेल्फ़ी गाइड' : lang === 'zh' ? '自拍头像' : lang === 'ru' ? 'Селфи-аватар' : 'Live Selfie Avatar',
    );
  }

  if (includesAny(q, ['push-up counter', 'pushup counter', 'touch push', 'step counter', 'daily steps', 'steps', 'काउंटर', 'कदम', '计步', '步数', 'счётчик', 'счетчик', 'шаги'])) {
    return composeCoachReply(
      [
        lang === 'hi'
          ? `${featureYesLead}मोबाइल टूल्स (साइड मेन्यू): टच पुश-अप काउंटर (टैप से गिनती + वाइब्रेशन) और दैनिक स्टेप काउंटर (आज के कदम: ${dailySteps})।`
          : lang === 'zh'
            ? `${featureYesLead}手机工具（侧边菜单）：触碰俯卧撑计数器（支持语音+震动）和每日计步器（今日已走 ${dailySteps} 步）。`
            : lang === 'ru'
              ? `${featureYesLead}Мобильные инструменты (боковое меню): сенсорный счётчик отжиманий и шагомер (сегодня: ${dailySteps} шагов).`
              : `${featureYesLead}Mobile Tools (Side Menu): Use Touch Push-Up Counter (pad tap + vibration) and Daily Step Counter (Today: ${dailySteps} steps).`,
      ],
      lang === 'hi' ? 'मोबाइल टूल्स' : lang === 'zh' ? '手机工具' : lang === 'ru' ? 'Инструменты' : 'App Mobile Tools',
    );
  }

  if (includesAny(q, ['beat', 'beats', 'music', 'track', 'song', 'audio', 'बीट्स', 'म्यूज़िक', 'गाना', '节拍', '音乐', 'биты', 'музыка', 'трек'])) {
    return composeCoachReply(
      [
        lang === 'hi'
          ? `${featureYesLead}वर्कआउट बीट्स: ऐप में 7 फ्री Web Audio ट्रैक हैं (जैसे Classic Gym Hip-Hop, Trap, Zen Flow); कोच के बोलते समय म्यूज़िक अपने-आप धीमा हो जाता है।`
          : lang === 'zh'
            ? `${featureYesLead}健身音乐：内置 7 首无版权 Web Audio 节拍（含经典 Hip-Hop、Trap、禅意流等），教练说话时音乐会自动柔声避让。`
            : lang === 'ru'
              ? `${featureYesLead}Музыка для тренировок: 7 бесплатных Web Audio треков (включая Classic Gym Hip-Hop) с автоприглушением при речи тренера.`
              : `${featureYesLead}Workout Beats: Enjoy 7 built-in copyright-free Web Audio tracks (including Classic Gym Hip-Hop) that auto-duck whenever the coach speaks.`,
      ],
      lang === 'hi' ? 'वर्कआउट बीट्स' : lang === 'zh' ? '节拍音乐' : lang === 'ru' ? 'Музыка' : 'Workout Beats',
    );
  }

  if (/\b(pro|vip|subscription|pricing|unlock|yoga premium)\b/i.test(q) || includesAny(q, ['प्रो प्लान', 'वीआईपी', 'सब्सक्रिप्शन', '会员', '订阅', 'подписка', 'тариф'])) {
    return composeCoachReply(
      [
        lang === 'hi'
          ? `${featureYesLead}प्रो और VIP प्लान: Gym Pro (सोम–शनि स्प्लिट, 30-दिन प्लान, कस्टम कोच, ऐड-फ्री), Yoga Premium, और दोनों एक साथ VIP Bundle में!`
          : lang === 'zh'
            ? `${featureYesLead}Pro 与 VIP 会员：Gym Pro 解锁完整周计划/30天课程/无广告，Yoga Premium 解锁全周瑜伽，VIP Bundle 一站全含！`
            : lang === 'ru'
              ? `${featureYesLead}Планы Pro и VIP: Gym Pro открывает сплит Пн–Сб, 30-дневные программы и режим без рекламы; VIP Bundle включает и йогу!`
              : `${featureYesLead}Pro & VIP Plans: Gym Pro unlocks the full Mon–Sat Split, 30-Day Plans & Ad-Free mode; VIP Bundle combines Gym Pro + Yoga Premium!`,
      ],
      'Pro & VIP',
    );
  }

  // Greetings
  if (/^\s*(hi|hello|hey|namaste|namaskar|nihao|ni hao|privet|thanks|thank you|ok|bye|नमस्ते|धन्यवाद|शुक्रिया|你好|谢谢|привет|здравствуй|спасибо)\b/i.test(nq.raw)) {
    return composeCoachReply(
      [
        lang === 'hi'
          ? `नमस्ते चैंपियन! आपकी स्ट्रीक ${streak} दिन और कुल ${totalWorkouts} वर्कआउट हैं। मुझसे आज का वर्कआउट, सेट × रेप्स, डाइट/प्रोटीन या घुटने/कमर की सुरक्षा के बारे में पूछें!`
          : lang === 'zh'
            ? `你好！你已连续训练 ${streak} 天（累计 ${totalWorkouts} 次）。欢迎问我今日计划、组数×次数、蛋白饮食或关节安全！`
            : lang === 'ru'
              ? `Привет, чемпион! Ваша серия: ${streak} дн. (тренировок: ${totalWorkouts}). Спрашивайте о плане на сегодня, подходах, белке или безопасности!`
              : `Hey Champion! Streak: ${streak} days (${totalWorkouts} workouts). Ask me about today's workout, Sets × Reps, diet/protein, or pain safety!`,
      ],
      lang === 'hi' ? 'AI कोच' : lang === 'zh' ? 'AI 教练' : lang === 'ru' ? 'AI Тренер' : 'AI Coach',
    );
  }

  return null;
}

function buildSmartGeneralFitnessFallback(nq: NormalizedQuery, ctx: CoachBrainContext, stats: UserStatsEval): CoachBrainReply {
  const { language: lang, weightKg, bmiProfile, streak, overloadLevel } = ctx;
  const q = nq.padded;
  const dynamicRule = getDynamicSchedulePhrase(stats.needsAlternateRule, lang);

  const isFitnessRelated = includesAny(q, [
    'workout', 'fitness', 'gym', 'train', 'muscle', 'stamina', 'strength', 'cardio', 'yoga',
    'body', 'fat', 'health', 'progress', 'streak', 'overload', 'beginner', 'intermediate',
    'sleep', 'recovery', 'rest', 'warm up', 'warmup', 'stretch', 'cooldown', 'routine',
    'kasrat', 'vyayam', 'fit kaise', 'shuru kaise', 'exercise', 'posture', 'split', 'neend',
    'वर्कआउट', 'जिम', 'फिटनेस', 'ताकत', 'योगा', 'कार्डियो', 'हेल्थ', 'बॉडी', 'नींद', 'आराम', 'वार्मअप',
    '健身', '锻炼', '训练', '瑜伽', '有氧', '力量', '体能', '健康', '睡眠', '休息', '热身', '拉伸',
    'тренировк', 'фитнес', 'зал', 'йога', 'кардио', 'сила', 'здоровь', 'мышц', 'сон', 'отдых', 'размин',
  ]);

  const yesNoLead = stats.canShouldAsked
    ? lang === 'hi'
      ? `हाँ! (${stats.profileSummaryTag}) आप ${dynamicRule} के साथ सुरक्षित रूप से वर्कआउट शुरू/जारी रख सकते हैं।`
      : lang === 'zh'
        ? `可以！（${stats.profileSummaryTag}）建议按「${dynamicRule}」安全开展训练。`
        : lang === 'ru'
          ? `Да! (${stats.profileSummaryTag}) Вы можете безопасно тренироваться в режиме: ${dynamicRule}.`
          : `Yes! (${stats.profileSummaryTag}) You can safely train following ${dynamicRule}.`
    : '';

  const personalStats =
    weightKg !== null
      ? lang === 'hi'
        ? `आपका प्रोफ़ाइल: ${weightKg} किग्रा${bmiProfile ? ` (BMI: ${getBmiStatusText(bmiProfile, lang)})` : ''}, स्ट्रीक: ${streak} दिन${stats.userAge ? `, उम्र: ${stats.userAge}` : ''}, लेवल: ${formatOverloadLabel(overloadLevel, lang)}।`
        : lang === 'zh'
          ? `你的档案：体重 ${weightKg} kg${bmiProfile ? `（BMI：${getBmiStatusText(bmiProfile, lang)}）` : ''}，连续 ${streak} 天${stats.userAge ? `，年龄：${stats.userAge}岁` : ''}，阶段：${formatOverloadLabel(overloadLevel, lang)}。`
          : lang === 'ru'
            ? `Ваш профиль: ${weightKg} кг${bmiProfile ? ` (ИМТ: ${getBmiStatusText(bmiProfile, lang)})` : ''}, серия: ${streak} дн.${stats.userAge ? `, возраст: ${stats.userAge}` : ''}, уровень: ${formatOverloadLabel(overloadLevel, lang)}.`
            : `Your Profile: ${weightKg} kg${bmiProfile ? ` (BMI: ${getBmiStatusText(bmiProfile, lang)})` : ''} · Streak: ${streak} days${stats.userAge ? ` · Age: ${stats.userAge}` : ''} · ${formatOverloadLabel(overloadLevel, lang)}.`
      : lang === 'hi'
        ? `आपकी स्ट्रीक: ${streak} दिन${stats.userAge ? ` · उम्र: ${stats.userAge}` : ''} · लेवल: ${formatOverloadLabel(overloadLevel, lang)}।`
        : lang === 'zh'
          ? `当前连续 ${streak} 天${stats.userAge ? ` · 年龄：${stats.userAge}岁` : ''} · 阶段：${formatOverloadLabel(overloadLevel, lang)}。`
          : lang === 'ru'
            ? `Ваша серия: ${streak} дн.${stats.userAge ? ` · Возраст: ${stats.userAge}` : ''} · Уровень: ${formatOverloadLabel(overloadLevel, lang)}.`
            : `Streak: ${streak} days${stats.userAge ? ` · Age: ${stats.userAge}` : ''} · Level: ${formatOverloadLabel(overloadLevel, lang)}.`;

  const goldenPillars =
    lang === 'hi'
      ? `• 4 फिटनेस नियम: 1) ${dynamicRule} कंसिस्टेंसी, 2) प्रोग्रेसिव ओवरलोड (धीरे-धीरे रेप्स/वज़न बढ़ाना), 3) रोज़ 3–4L पानी व 1.2–1.6g/kg प्रोटीन, 4) 7–8 घंटे गहरी नींद।`
      : lang === 'zh'
        ? `• 黄金 4 法则：1）坚持${dynamicRule}；2）渐进超负荷（逐步增加次数/重量）；3）每日饮水 3–4 升与充足蛋白；4）每晚睡足 7–8 小时。`
        : lang === 'ru'
          ? `• 4 правила результата: 1) регулярность (${dynamicRule}); 2) прогрессия нагрузок; 3) 3–4 л воды и достаточный белок; 4) сон 7–8 часов.`
          : `• 4 Core Fitness Rules: 1) Train consistently ${dynamicRule}, 2) Use Progressive Overload, 3) Hit 3–4L water & 1.2–1.6g/kg protein, 4) Sleep 7–8 hours nightly.`;

  const suggestion =
    lang === 'hi'
      ? '• सुझाव: आप मुझसे आज का वर्कआउट, 3x12 सेट्स/रेप्स, प्रोटीन-डाइट, या घुटने/कमर दर्द सेफ़ एक्सरसाइज़ पूछ सकते हैं!'
      : lang === 'zh'
        ? '• 你可以这样问我：今日训练计划、3x12 组次分析、减脂/蛋白饮食，或膝盖/腰部安全动作！'
        : lang === 'ru'
          ? '• Спросите меня: о плане на сегодня, 3x12 подходах, диете и белке или безопасных упражнениях при боли!'
          : '• Ask me next: About workouts, today’s schedule, diet/protein, Sets × Reps (e.g., 3x12), or knee/back pain safety!';

  return composeCoachReply(
    [yesNoLead, personalStats, goldenPillars, suggestion],
    lang === 'hi' ? 'फिटनेस गाइड' : lang === 'zh' ? '健身总纲' : lang === 'ru' ? 'Фитнес-план' : 'General Fitness Guide',
    !isFitnessRelated && !stats.canShouldAsked,
  );
}

// ============================================================================
// MAIN REASONING ENTRYPOINT (Strict 8-Intent Priority Order)
// ============================================================================

export function generateCoachReply(rawInput: string, ctx: CoachBrainContext): CoachBrainReply {
  // Step 1: Normalize input & detect scripts/keywords + compute BMI/Streak/Age evaluation
  const nq = normalizeUserQuery(rawInput);
  const stats = getUserStatsEval(nq, ctx);

  // Step 2 & 3: Strict Priority Tree -> Dynamic 4-Language Answer Composer
  return (
    tryIntentInjurySafety(nq, ctx, stats) ??
    tryIntentAgePerformance(nq, ctx, stats) ??
    tryIntentSetsReps(nq, ctx, stats) ??
    tryIntentFrequencyOrTiming(nq, ctx, stats) ??
    tryIntentDietAndCalories(nq, ctx, stats) ??
    tryIntentScheduleOrExercise(nq, ctx, stats) ??
    tryIntentDumbbellWeights(nq, ctx, stats) ??
    tryAppFeaturesAndMyths(nq, ctx, stats) ??
    buildSmartGeneralFitnessFallback(nq, ctx, stats)
  );
}
