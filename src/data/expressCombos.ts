import { EXERCISES } from './translations';
import { WARMUP_EXERCISES } from './warmupRoutine';
import { WOMENS_EXERCISES } from './womensRoutine';
import { YOGA_POSES } from './yogaRoutine';
import {
  ExerciseDefinition,
  ExerciseId,
  ExpressComboDefinition,
  ExpressComboId,
} from '../types/workout';

const BASE_EXERCISES_BY_ID = new Map<ExerciseId, ExerciseDefinition>(
  [...EXERCISES, ...YOGA_POSES, ...WARMUP_EXERCISES, ...WOMENS_EXERCISES].map((ex) => [ex.id, ex]),
);

const EXPRESS_NEW_EXERCISES: Record<
  | 'express_plank_jacks'
  | 'express_flutter_kicks'
  | 'express_wide_pushups'
  | 'express_pike_pushups'
  | 'express_shoulder_taps'
  | 'express_superman_hold'
  | 'express_side_planks'
  | 'express_split_squats'
  | 'express_wall_sit'
  | 'express_wall_angels'
  | 'express_thoracic_twists',
  ExerciseDefinition
> = {
  express_plank_jacks: {
    id: 'express_plank_jacks',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 40,
    restSeconds: 15,
    kcalEstimate: 14,
    activeMuscles: ['core', 'shoulders', 'calves'],
    contraindications: ['back'],
    translations: {
      en: {
        name: 'Plank Jacks',
        target: 'Deep Core · Belly Fat HIIT & Shoulders',
        tips: [
          'Start in a strong high plank with wrists directly under shoulders and body in one tight line.',
          'Hop both feet wide apart and back together swiftly without letting your hips bounce up or sag.',
        ],
        midCue: 'Brace your abs hard like a corset and keep your shoulders steady over your wrists!',
      },
      hi: {
        name: 'प्लैंक जैक्स (Plank Jacks)',
        target: 'डीप कोर · बेली फैट HIIT और कंधे',
        tips: [
          'हाई प्लैंक पोजीशन में आएं, कलाइयां कंधों के ठीक नीचे और शरीर सीधी लाइन में रखें।',
          'हिप्स को ऊपर-नीचे हिलाए बिना दोनों पैरों को तेज़ी से बाहर खोलें और फिर साथ लाएं।',
        ],
        midCue: 'पेट को टाइट बांधकर रखें और कंधों को स्थिर बनाए रखें!',
      },
      zh: {
        name: '平板开合跳 (Plank Jacks)',
        target: '深层核心 · 燃脂 HIIT 与肩部稳定',
        tips: [
          '进入标准高平板支撑，手腕在肩正下方，头肩髋踝保持一条紧绷直线。',
          '核心收紧稳定骨盆，双脚快速向两侧跳开再并拢，避免塌腰或撅臀。',
        ],
        midCue: '收紧核心像束腰带一样锁住骨盆，双肩稳稳撑地！',
      },
      ru: {
        name: 'Прыжки в планке (Plank Jacks)',
        target: 'Глубокий кор · Жиросжигание HIIT',
        tips: [
          'Примите упор лёжа на прямых руках: кисти строго под плечами, корпус вытянут в струну.',
          'Прыжком разводите и сводите стопы в быстром темпе, не позволяя тазу провисать.',
        ],
        midCue: 'Жёстко держите пресс и не раскачивайте поясницу!',
      },
    },
  },
  express_flutter_kicks: {
    id: 'express_flutter_kicks',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 40,
    restSeconds: 15,
    kcalEstimate: 12,
    activeMuscles: ['core', 'quads'],
    contraindications: ['back'],
    translations: {
      en: {
        name: 'Flutter Kicks',
        target: 'Lower Abs · Stubborn Belly & Hip Flexors',
        tips: [
          'Lie flat on your back, tuck hands lightly beneath your glutes, and press your lower back firmly into the mat.',
          'Hover straight legs slightly above the floor and kick rapidly up and down in small controlled scissor strokes.',
        ],
        midCue: 'Press your lower spine into the floor—raise leg angle slightly if your back lifts!',
      },
      hi: {
        name: 'फ्लटर किक्स (Flutter Kicks)',
        target: 'लोअर एब्स · निचले पेट का फैट बर्न',
        tips: [
          'पीठ के बल लेटें, दोनों हाथ हिप्स के नीचे रखें और कमर को मैट से चिपकाएं।',
          'दोनों पैरों को सीधा रखकर जमीन से थोड़ा ऊपर उठाएं और तेज़ कैंची की तरह ऊपर-नीचे चलाएं।',
        ],
        midCue: 'कमर जमीन से उठनी नहीं चाहिए—निचले पेट पर पूरा फोकस रखें!',
      },
      zh: {
        name: '仰卧剪刀腿打水 (Flutter Kicks)',
        target: '下腹核心 · 顽固下腹塑形',
        tips: [
          '仰卧于垫上，双手轻垫臀部下方，下背部紧贴垫面不留空隙。',
          '双腿伸直微抬离地，做小幅度快速上下交替踢腿。',
        ],
        midCue: '下腰紧贴地面，若腰部悬空可略微抬高双腿角度！',
      },
      ru: {
        name: 'Ножницы / Флаттер-кики (Flutter Kicks)',
        target: 'Нижний пресс · Плоский живот',
        tips: [
          'Лягте на спину, уберите ладони под ягодицы и плотно прижмите поясницу к коврику.',
          'Удерживая прямые ноги на весу, выполняйте быстрые короткие махи вверх-вниз.',
        ],
        midCue: 'Поясница не должна отрываться от пола — держите нижний пресс в тонусе!',
      },
    },
  },
  express_wide_pushups: {
    id: 'express_wide_pushups',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 30,
    restSeconds: 20,
    repsSpec: { sets: 3, reps: 12 },
    kcalEstimate: 12,
    activeMuscles: ['chest', 'shoulders', 'arms', 'core'],
    contraindications: ['back'],
    translations: {
      en: {
        name: 'Wide Push-Ups',
        target: 'Outer Chest · Upper Body Width & Power',
        tips: [
          'Place hands wider than shoulder-width with fingers angled slightly outward and core braced.',
          'Lower your chest smoothly until elbows reach 90 degrees, then press firmly up squeezing your pecs.',
        ],
        midCue: 'Keep your neck neutral and squeeze your chest together at the top of every rep!',
      },
      hi: {
        name: 'वाइड पुश-अप्स (Wide Push-Ups)',
        target: 'चौड़ी छाती · कंधे और अपर बॉडी पावर',
        tips: [
          'दोनों हाथों को कंधों से चौड़ा रखकर हाई प्लैंक में आएं और पेट कसकर रखें।',
          'सीने को धीरे-धीरे जमीन के पास लाएं और छाती की ताकत से ऊपर पुश करें।',
        ],
        midCue: 'कमर सीधी रखें और हर रेप के ऊपर छाती की मसल्स को दबाएं!',
      },
      zh: {
        name: '宽距俯卧撑 (Wide Push-Ups)',
        target: '胸肌外沿 · 上肢力量与轮廓',
        tips: [
          '双手比肩宽摆放于垫面，核心收紧使身体成一直线。',
          '屈肘将胸部稳稳下放至肘呈 90 度，再用胸大肌发力推回顶点。',
        ],
        midCue: '保持颈部中立不塌腰，推起顶点主动夹紧胸肌！',
      },
      ru: {
        name: 'Широкие отжимания (Wide Push-Ups)',
        target: 'Грудные мышцы · Сила верха тела',
        tips: [
          'Поставьте ладони шире плеч, напрягите пресс и вытяните тело в ровную линию.',
          'Опустите грудь почти до пола и мощно выжмите себя вверх за счёт грудных мышц.',
        ],
        midCue: 'Не прогибайте поясницу и сводите грудные в верхней точке!',
      },
    },
  },
  express_pike_pushups: {
    id: 'express_pike_pushups',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 30,
    restSeconds: 20,
    repsSpec: { sets: 3, reps: 10 },
    kcalEstimate: 11,
    activeMuscles: ['shoulders', 'arms', 'chest', 'core'],
    contraindications: ['back'],
    translations: {
      en: {
        name: 'Pike Push-Ups',
        target: 'Front Shoulders · Triceps & Upper Chest',
        tips: [
          'Lift your hips high into an inverted V shape with hands shoulder-width apart and gaze toward your toes.',
          'Bend elbows back at 45 degrees to lower the crown of your head near the mat, then press straight up.',
        ],
        midCue: 'Shift weight onto your shoulders and push the floor away overhead!',
      },
      hi: {
        name: 'पाइक पुश-अप्स (Pike Push-Ups)',
        target: 'कंधे · ट्राइसेप्स और अपर बॉडी ताकत',
        tips: [
          'हिप्स को ऊपर उठाकर शरीर से उल्टा V आकार बनाएं और नजर पैरों की ओर रखें।',
          'कोहनियां मोड़ते हुए सिर के ऊपरी हिस्से को मैट के पास लाएं और कंधों से ऊपर पुश करें।',
        ],
        midCue: 'वज़न कंधों पर रखें और कोहनियां बाहर न फैलाएं!',
      },
      zh: {
        name: '折体推肩俯卧撑 (Pike Push-Ups)',
        target: '三角肌前束 · 肱三头肌与肩部塑形',
        tips: [
          '双手与肩同宽撑地，臀部高高顶起成倒 V 字形，视线看向脚尖。',
          '屈肘将头顶斜向下方靠近地面，随后用肩部力量向上推起。',
        ],
        midCue: '重心前移至双肩，推起时感受三角肌饱满发力！',
      },
      ru: {
        name: 'Отжимания домиком (Pike Push-Ups)',
        target: 'Плечи · Трицепсы и верх груди',
        tips: [
          'Поднимите таз высоко вверх в позу перевёрнутой V, взгляд направьте на стопы.',
          'Сгибая локти, опустите макушку ближе к полу и выжмите корпус вверх силой плеч.',
        ],
        midCue: 'Перенесите вес на плечи и мощно отталкивайтесь руками от пола!',
      },
    },
  },
  express_shoulder_taps: {
    id: 'express_shoulder_taps',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 30,
    restSeconds: 15,
    repsSpec: { sets: 3, reps: 16 },
    kcalEstimate: 10,
    activeMuscles: ['core', 'shoulders', 'arms'],
    contraindications: ['back'],
    translations: {
      en: {
        name: 'Plank Shoulder Taps',
        target: 'Anti-Rotation Core · Shoulders & Arms',
        tips: [
          'Hold a steady high plank with feet slightly wider than hip-width for a solid anti-sway base.',
          'Slowly lift one hand to tap the opposite shoulder, place it down gently, and alternate without twisting hips.',
        ],
        midCue: 'Keep your hips locked level—imagine balancing a glass of water on your lower back!',
      },
      hi: {
        name: 'प्लैंक शोल्डर टैप्स (Shoulder Taps)',
        target: 'कोर स्थिरता · कंधे और बांहें',
        tips: [
          'पैरों को थोड़ा चौड़ा रखकर हाई प्लैंक में आएं ताकि शरीर स्थिर रहे।',
          'कमर को हिलाए बिना एक हाथ उठाकर दूसरे कंधे को छूएं और बारी-बारी दोहराएं।',
        ],
        midCue: 'हिप्स बिल्कुल सीधा रखें—शरीर को दाएं-बाएं न झुकने दें!',
      },
      zh: {
        name: '平板交替摸肩 (Shoulder Taps)',
        target: '抗旋转核心 · 肩部与手臂稳定',
        tips: [
          '高平板支撑，双脚略宽于髋以稳住身体重心。',
          '收紧腹部轮流抬起单手轻触对侧肩膀，尽量保持骨盆水平不晃动。',
        ],
        midCue: '想象腰背放了一杯水，动作放慢锁紧核心不旋转！',
      },
      ru: {
        name: 'Касания плеч в планке (Shoulder Taps)',
        target: 'Стабильность кора · Плечи и руки',
        tips: [
          'Встаньте в высокую планку, расставив стопы чуть шире бёдер для устойчивости.',
          'Поочерёдно касайтесь ладонью противоположного плеча, не раскачивая таз.',
        ],
        midCue: 'Держите корпус жёстко — таз не должен заваливаться в стороны!',
      },
    },
  },
  express_superman_hold: {
    id: 'express_superman_hold',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 40,
    restSeconds: 15,
    kcalEstimate: 9,
    activeMuscles: ['back', 'glutes', 'shoulders'],
    contraindications: ['back'],
    translations: {
      en: {
        name: 'Superman Hold',
        target: 'Lower Back · Posture & Glutes',
        tips: [
          'Lie face down with arms extended overhead and legs straight, looking gently at the floor.',
          'Lift your chest, arms, and thighs cleanly off the mat by squeezing your back and glutes, and hold steadily.',
        ],
        midCue: 'Keep breathing smoothly while lengthening from fingertips to toes!',
      },
      hi: {
        name: 'सुपरमैन होल्ड (Superman Hold)',
        target: 'पीठ की मजबूती · पोस्चर और ग्लूट्स',
        tips: [
          'पेट के बल लेट जाएं, दोनों हाथ आगे और पैर पीछे सीधे फैलाएं।',
          'छाती, हाथ और जांघों को मैट से हल्का ऊपर उठाएं, पीठ व ग्लूट्स कसें और होल्ड करें।',
        ],
        midCue: 'गर्दन को ऊपर न मोड़ें—सांस सामान्य रखते हुए रीढ़ को लंबा खींचें!',
      },
      zh: {
        name: '超人挺身保持 (Superman Hold)',
        target: '下背伸展 · 挺拔体态与臀部',
        tips: [
          '俯卧于垫面，双臂向前伸直、双腿向后延伸，视线朝向地面。',
          '夹紧下背与臀部，将胸部、双臂和双腿平稳抬离垫面保持。',
        ],
        midCue: '保持平稳呼吸，身体从指尖到脚尖充分向两端延展！',
      },
      ru: {
        name: 'Супермен статика (Superman Hold)',
        target: 'Мышцы спины · Осанка и ягодицы',
        tips: [
          'Лягте на живот, вытянув руки вперёд, а ноги назад, взгляд направлен в пол.',
          'Оторвите грудь, руки и бёдра от коврика за счёт мышц спины и ягодиц и удерживайте позу.',
        ],
        midCue: 'Дышите ровно и вытягивайтесь от кончиков пальцев до носков!',
      },
    },
  },
  express_side_planks: {
    id: 'express_side_planks',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 40,
    restSeconds: 15,
    kcalEstimate: 10,
    activeMuscles: ['core', 'shoulders', 'glutes'],
    contraindications: ['back'],
    translations: {
      en: {
        name: 'Side Planks',
        target: 'Obliques · Waistline & Shoulder Stability',
        tips: [
          'Stack your feet or stagger them on your side, resting firmly on one forearm directly beneath your shoulder.',
          'Drive your hips high to form a crisp diagonal line and hold—switch sides halfway through.',
        ],
        midCue: 'Lift your bottom waist away from the floor and switch sides smoothly at halfway!',
      },
      hi: {
        name: 'साइड प्लैंक्स (Side Planks)',
        target: 'ऑब्लिक्स · कमर की साइड और शोल्डर पावर',
        tips: [
          'एक करवट लेटें, कंधे के ठीक नीचे कोहनी जमाएं और दोनों पैर ऊपर-नीचे रखें।',
          'हिप्स को ऊपर उठाकर शरीर सीधा रखें—आधे समय पर दूसरी करवट बदलें।',
        ],
        midCue: 'कमर के निचले हिस्से को ऊपर उठाकर रखें और आधे समय पर साइड बदलें!',
      },
      zh: {
        name: '侧平板支撑 (Side Planks)',
        target: '腹斜肌 · 紧致腰线与肩袖稳定',
        tips: [
          '侧卧以单侧前臂撑地，手肘在肩正下方，双脚叠放或前后错开。',
          '向上顶起髋部使身体成斜线保持，中途平稳换另一侧完成。',
        ],
        midCue: '下侧腰用力向上顶高不塌陷，中途记得切换方向！',
      },
      ru: {
        name: 'Боковая планка (Side Planks)',
        target: 'Косые мышцы · Талия и стабильность плеча',
        tips: [
          'Лягте на бок, поставив локоть строго под плечо, стопы одну на другую.',
          'Поднимите таз в ровную диагональную линию — на середине времени смените сторону.',
        ],
        midCue: 'Тяните нижний бок выше от пола и плавно переключитесь на другой бок!',
      },
    },
  },
  express_split_squats: {
    id: 'express_split_squats',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 35,
    restSeconds: 20,
    repsSpec: { sets: 3, reps: 12 },
    kcalEstimate: 13,
    activeMuscles: ['quads', 'glutes', 'core'],
    contraindications: ['knee'],
    translations: {
      en: {
        name: 'Bulgarian / Split Squats',
        target: 'Quads · Glute Shaping & Single-Leg Power',
        tips: [
          'Step into a wide staggered split stance with chest tall and 75% of your weight over the front heel.',
          'Lower straight down until your back knee hovers near the mat, then drive powerfully through the front heel (6 reps each leg).',
        ],
        midCue: 'Keep your front knee aligned over your toes and drive cleanly through the front heel!',
      },
      hi: {
        name: 'बल्गेरियन / स्प्लिट स्क्वाट्स (Split Squats)',
        target: 'क्वाड्स · ग्लूट्स और सिंगल-लेग ताकत',
        tips: [
          'एक पैर आगे और दूसरा पीछे रखकर चौड़े स्टांस में खड़े हों, सीना सीधा रखें।',
          'पीछे वाले घुटने को मैट के पास लाएं और आगे की एड़ी से ऊपर उठें (हर पैर से 6 रेप्स)।',
        ],
        midCue: 'आगे वाले घुटने को स्थिर रखें और एड़ी से ऊपर धक्का दें!',
      },
      zh: {
        name: '保加利亚/分腿蹲 (Split Squats)',
        target: '股四头肌 · 翘臀塑形与单腿力量',
        tips: [
          '双脚前后大步站立成弓步姿态，挺胸收腹，重心主要落在前脚跟。',
          '垂直下蹲至后膝接近地面，再由前脚跟发力站起（每侧各 6 次）。',
        ],
        midCue: '前膝始终对准脚尖不内扣，前脚跟稳稳发力蹬起！',
      },
      ru: {
        name: 'Сплит-приседания (Bulgarian / Split Squats)',
        target: 'Квадрицепсы · Ягодицы и баланс',
        tips: [
          'Сделайте широкий шаг назад, распределив основной вес на пятку впереди стоящей ноги.',
          'Плавно опустите заднее колено к полу и мощно поднимитесь (по 6 повторов на ногу).',
        ],
        midCue: 'Следите за передним коленом и толкайтесь вверх пяткой!',
      },
    },
  },
  express_wall_sit: {
    id: 'express_wall_sit',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 45,
    restSeconds: 20,
    kcalEstimate: 11,
    activeMuscles: ['quads', 'glutes', 'core'],
    contraindications: ['knee'],
    translations: {
      en: {
        name: 'Isometric Wall Sit',
        target: 'Thighs · Quad Endurance & Leg Toning',
        tips: [
          'Slide your back flat down a sturdy wall until your knees form a clean 90-degree seated angle.',
          'Keep ankles directly under knees, hands off your thighs, and breathe steadily through the burn.',
        ],
        midCue: 'Press your lower back into the wall and keep your hands off your knees!',
      },
      hi: {
        name: 'वॉल सिट होल्ड (Wall Sit)',
        target: 'जांघें · क्वाड्स स्टैमिना और टोनिंग',
        tips: [
          'दीवार के सहारे पीठ सटाकर नीचे फिसलें जब तक घुटने 90 डिग्री पर कुर्सी जैसा कोण न बना लें।',
          'हाथों को जांघों पर टिकाने के बजाय सामने या दीवार पर रखें और स्थिर सांस लें।',
        ],
        midCue: 'पीठ को दीवार से चिपकाए रखें और पंजों पर नहीं एड़ियों पर वजन रखें!',
      },
      zh: {
        name: '靠墙静蹲 (Wall Sit)',
        target: '大腿前侧 · 股四头肌耐力塑形',
        tips: [
          '背部紧贴墙壁缓缓下蹲，直到大腿与小腿呈 90 度直角坐姿。',
          '脚踝保持在膝盖正下方，双手不要扶大腿，保持匀速深呼吸。',
        ],
        midCue: '腰背紧贴墙面，双手离开大腿，坚持住大腿发力！',
      },
      ru: {
        name: 'Стульчик у стены (Wall Sit)',
        target: 'Бёдра · Выносливость квадрицепсов',
        tips: [
          'Прижмите спину к стене и опуститесь вниз до угла 90 градусов в коленях.',
          'Удерживайте пятки точно под коленями, не опирайтесь руками на бёдра.',
        ],
        midCue: 'Прижмите поясницу к стене и дышите ровно до конца таймера!',
      },
    },
  },
  express_wall_angels: {
    id: 'express_wall_angels',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 30,
    restSeconds: 15,
    repsSpec: { sets: 3, reps: 12 },
    kcalEstimate: 6,
    activeMuscles: ['shoulders', 'back', 'core'],
    contraindications: [],
    translations: {
      en: {
        name: 'Posture Wall Angels',
        target: 'Upper Back · Neck Relief & Shoulder Mobility',
        tips: [
          'Stand with upper back and head aligned, elbows bent at 90 degrees in a W shape against an imaginary wall.',
          'Slowly glide your arms upward into a Y while keeping ribs tucked and shoulder blades squeezing together.',
        ],
        midCue: 'Open your chest wide and avoid shrugging your shoulders toward your ears!',
      },
      hi: {
        name: 'वॉल एंजेल्स (Wall Angels)',
        target: 'अपर बैक · गर्दन राहत और पोस्चर सुधार',
        tips: [
          'पीठ और सिर को सीधा रखकर खड़े हों, हाथों को कोहनियों से मोड़कर W आकार में ऊपर उठाएं।',
          'कंधों की हड्डियों को हल्का मिलाते हुए हाथों को धीरे से Y आकार में ऊपर ले जाएं।',
        ],
        midCue: 'कंधे कानों की ओर न उठाएं—सीना खोलें और सांस गहरी रखें!',
      },
      zh: {
        name: '靠墙天使展肩 (Wall Angels)',
        target: '上背部 · 改善含胸驼背与肩颈放松',
        tips: [
          '上背与后脑保持挺直贴墙姿态，双臂屈肘呈 W 字形打开。',
          '收紧肋骨不顶腰，顺畅将双臂向上滑动伸展成 Y 字形再缓缓收回。',
        ],
        midCue: '打开胸腔，双肩下沉不要耸向耳朵！',
      },
      ru: {
        name: 'Ангел у стены (Wall Angels)',
        target: 'Верх спины · Осанка и снятие зажимов в шее',
        tips: [
          'Встаньте ровно, согните руки в форме буквы W, раскрыв грудную клетку.',
          'Плавно вытягивайте руки вверх в форму Y, удерживая лопатки сведёнными и рёбра подтянутыми.',
        ],
        midCue: 'Не поднимайте плечи к ушам — раскройте грудь и дышите свободно!',
      },
    },
  },
  express_thoracic_twists: {
    id: 'express_thoracic_twists',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 30,
    restSeconds: 15,
    repsSpec: { sets: 3, reps: 10 },
    kcalEstimate: 6,
    activeMuscles: ['back', 'core', 'shoulders'],
    contraindications: [],
    translations: {
      en: {
        name: 'Thoracic Spine Twists',
        target: 'Mid-Back Mobility · Desk Stiffness Relief',
        tips: [
          'Start upright or on all fours with hips square, placing one hand lightly behind your head.',
          'Rotate your upper chest smoothly toward the ceiling while following your elbow with your gaze, alternating sides.',
        ],
        midCue: 'Keep your hips still so the gentle twist opens strictly your upper back and chest!',
      },
      hi: {
        name: 'थोरेसिक स्पाइन ट्विस्ट (Thoracic Twists)',
        target: 'मिड-बैक मोबिलिटी · ऑफिस स्टिफनेस राहत',
        tips: [
          'हिप्स को सीधा रखकर एक हाथ सिर के पीछे रखें और सीना ऊपर की ओर घुमाएं।',
          'नज़र कोहनी के साथ ऊपर ले जाएं और गहरी सांस लेते हुए दोनों तरफ बारी-बारी मोड़ें।',
        ],
        midCue: 'हिप्स स्थिर रखें ताकि ऊपरी पीठ और रीढ़ का तनाव पूरी तरह खुल सके!',
      },
      zh: {
        name: '胸椎旋转舒展 (Thoracic Twists)',
        target: '胸椎灵活 · 缓解久坐腰背僵硬',
        tips: [
          '保持骨盆稳定面向正前方，单手轻扶后脑勺。',
          '缓缓向侧上方旋转胸腔打开胸部，视线跟随手肘向上看，左右交替。',
        ],
        midCue: '稳定髋部不动，专注转动上背部打开僵硬的胸椎！',
      },
      ru: {
        name: 'Грудные скручивания (Thoracic Twists)',
        target: 'Грудной отдел · Снятие офисной скованности',
        tips: [
          'Удерживая таз неподвижным, уберите одну ладонь за голову.',
          'Плавно разворачивайте грудную клетку вверх, провожая локоть взглядом, чередуйте стороны.',
        ],
        midCue: 'Таз остаётся на месте — мягкое вращение происходит только в грудном отделе!',
      },
    },
  },
};

function makeExpressStep(
  id: ExerciseId,
  overrides: {
    workSeconds?: number;
    restSeconds?: number;
    repsSpec?: { sets: number; reps: number };
    kcalEstimate?: number;
  } = {},
): ExerciseDefinition {
  const base =
    id in EXPRESS_NEW_EXERCISES
      ? EXPRESS_NEW_EXERCISES[id as keyof typeof EXPRESS_NEW_EXERCISES]
      : BASE_EXERCISES_BY_ID.get(id);

  if (!base) {
    throw new Error(`Missing exercise definition for express combo step: ${id}`);
  }

  return {
    ...base,
    isPro: true,
    category: 'pro',
    workSeconds: overrides.workSeconds ?? base.workSeconds,
    restSeconds: overrides.restSeconds ?? base.restSeconds,
    repsSpec: overrides.repsSpec ?? undefined,
    kcalEstimate: overrides.kcalEstimate ?? base.kcalEstimate,
  };
}

export const EXPRESS_COMBOS: ExpressComboDefinition[] = [
  // 1. 30-Min Complete Full-Body Transformation
  {
    id: 'full_body_transform',
    isPro: true,
    totalMinutes: 30,
    warmupMinutes: 5,
    mainMinutes: 20,
    cooldownMinutes: 5,
    estimatedKcal: 290,
    exercises: [
      makeExpressStep('jumping_jacks', { workSeconds: 45, restSeconds: 15, kcalEstimate: 14 }),
      makeExpressStep('push_ups', { repsSpec: { sets: 3, reps: 12 }, restSeconds: 20, kcalEstimate: 13 }),
      makeExpressStep('squats', { repsSpec: { sets: 3, reps: 15 }, restSeconds: 20, kcalEstimate: 14 }),
      makeExpressStep('plank_hold', { workSeconds: 45, restSeconds: 15, kcalEstimate: 10 }),
      makeExpressStep('mountain_climbers', { workSeconds: 40, restSeconds: 20, kcalEstimate: 15 }),
      makeExpressStep('glute_bridges', { repsSpec: { sets: 3, reps: 15 }, restSeconds: 15, kcalEstimate: 10 }),
      makeExpressStep('cobra_stretch', { workSeconds: 45, restSeconds: 15, kcalEstimate: 6 }),
    ],
    translations: {
      en: {
        title: '30-Min Complete Full-Body Transformation',
        subtitle: 'Total-body compound circuit for strength, cardio stamina & posture',
        warmupSummary: '5m Dynamic Warm-Up: Arm circles, torso twists, hip openers & brisk march',
        mainSummary: '20m Compound Circuit: 7 total-body strength & cardio moves (15–20s rest)',
        cooldownSummary: '5m Cool-Down Recovery: Cobra stretch, hamstring release & deep breathing',
      },
      hi: {
        title: '30-मिनट कम्प्लीट फुल-बॉडी ट्रांसफॉर्मेशन',
        subtitle: 'ताकत, फैट बर्न और स्टैमिना के लिए पूरा फुल-बॉडी कम्पाउंड सर्किट',
        warmupSummary: '5 मिनट डायनामिक वार्म-अप: आर्म सर्कल्स, टॉर्सो ट्विस्ट और तेज़ मार्च',
        mainSummary: '20 मिनट मेन सर्किट: 7 फुल-बॉडी एक्सरसाइज (15–20 सेकंड आराम)',
        cooldownSummary: '5 मिनट कूल-डाउन रिकवरी: कोबरा स्ट्रेच और शांत गहरी सांस',
      },
      zh: {
        title: '30分钟全身高效蜕变组合',
        subtitle: '融合全身复合力量与心肺燃脂的高效巡回训练',
        warmupSummary: '5分钟动态热身：绕肩画臂、躯干转体与原地激活踏步',
        mainSummary: '20分钟核心主训：7组全身复合动作循环（组间休息 15–20 秒）',
        cooldownSummary: '5分钟拉伸恢复：眼镜蛇式伸展与深呼吸放松',
      },
      ru: {
        title: '30-мин Полная трансформация тела',
        subtitle: 'Комплексный круговой тренинг для силы, выносливости и рельефа',
        warmupSummary: '5 мин Разминка: круги руками, повороты корпуса и энергичный шаг',
        mainSummary: '20 мин Основной круг: 7 базовых упражнений на всё тело (отдых 15–20 с)',
        cooldownSummary: '5 мин Заминка: поза Кобры, растяжка и спокойное дыхание',
      },
    },
  },

  // 2. 30-Min Rapid Belly & Fat Burn HIIT
  {
    id: 'belly_hiit_burn',
    isPro: true,
    totalMinutes: 30,
    warmupMinutes: 5,
    mainMinutes: 20,
    cooldownMinutes: 5,
    estimatedKcal: 320,
    exercises: [
      makeExpressStep('high_knees', { workSeconds: 40, restSeconds: 15, kcalEstimate: 15 }),
      makeExpressStep('power_burpees', { repsSpec: { sets: 3, reps: 10 }, restSeconds: 20, kcalEstimate: 18 }),
      makeExpressStep('bicycle_crunches', { repsSpec: { sets: 3, reps: 20 }, restSeconds: 15, kcalEstimate: 12 }),
      makeExpressStep('express_plank_jacks', { workSeconds: 40, restSeconds: 15, kcalEstimate: 14 }),
      makeExpressStep('russian_twists', { repsSpec: { sets: 3, reps: 20 }, restSeconds: 15, kcalEstimate: 11 }),
      makeExpressStep('express_flutter_kicks', { workSeconds: 40, restSeconds: 15, kcalEstimate: 12 }),
      makeExpressStep('balasana', { workSeconds: 45, restSeconds: 15, kcalEstimate: 5 }),
    ],
    translations: {
      en: {
        title: '30-Min Rapid Belly & Fat Burn HIIT',
        subtitle: 'High-intensity fat-torching intervals targeting stubborn waistline & core',
        warmupSummary: '5m Dynamic Warm-Up: Brisk march, hip circles & light step jacks',
        mainSummary: '20m Fat-Burn HIIT: High knees, burpees, core blasts & flutter kicks (15–20s rest)',
        cooldownSummary: "5m Cool-Down Recovery: Child's Pose decompression & slow belly breaths",
      },
      hi: {
        title: '30-मिनट रैपिड बेली और फैट बर्न HIIT',
        subtitle: 'पेट की चर्बी और तेज़ कैलोरी बर्न के लिए हाई-इंटेंसिटी HIIT सर्किट',
        warmupSummary: '5 मिनट डायनामिक वार्म-अप: मार्च इन प्लेस, हिप सर्कल्स और हल्के जैक्स',
        mainSummary: '20 मिनट फैट-बर्न HIIT: हाई नीज, बर्पीज़, क्रंचेज व प्लैंक जैक्स (15–20s रेस्ट)',
        cooldownSummary: '5 मिनट कूल-डाउन रिकवरी: बालासन (चाइल्ड पोज़) और गहरी सांसें',
      },
      zh: {
        title: '30分钟极速燃脂瘦腹 HIIT',
        subtitle: '高强度间歇燃脂循环，集中雕刻腰腹与下腹线条',
        warmupSummary: '5分钟动态热身：原地踏步、髋部绕环与轻快开合激活',
        mainSummary: '20分钟燃脂主训：高抬腿、波比跳、平板开合与仰卧剪刀腿（休息 15–20 秒）',
        cooldownSummary: '5分钟拉伸恢复：婴儿式舒缓腰背与腹式慢呼吸',
      },
      ru: {
        title: '30-мин Быстрый HIIT для живота и жиросжигания',
        subtitle: 'Интенсивная интервальная сессия против жира на животе и боках',
        warmupSummary: '5 мин Разминка: бодрый шаг, вращения тазом и лёгкие джеки',
        mainSummary: '20 мин Жиросжигающий HIIT: бёрпи, планка-джек и пресс (отдых 15–20 с)',
        cooldownSummary: '5 мин Заминка: поза Ребёнка и плавное восстановление пульса',
      },
    },
  },

  // 3. 30-Min Upper Body, Chest & Core Power
  {
    id: 'upper_chest_core',
    isPro: true,
    totalMinutes: 30,
    warmupMinutes: 5,
    mainMinutes: 20,
    cooldownMinutes: 5,
    estimatedKcal: 245,
    exercises: [
      makeExpressStep('express_wide_pushups', { repsSpec: { sets: 3, reps: 12 }, restSeconds: 20, kcalEstimate: 12 }),
      makeExpressStep('express_pike_pushups', { repsSpec: { sets: 3, reps: 10 }, restSeconds: 20, kcalEstimate: 11 }),
      makeExpressStep('womens_tricep_dips', { repsSpec: { sets: 3, reps: 12 }, restSeconds: 20, kcalEstimate: 10 }),
      makeExpressStep('express_shoulder_taps', { repsSpec: { sets: 3, reps: 16 }, restSeconds: 15, kcalEstimate: 10 }),
      makeExpressStep('express_superman_hold', { workSeconds: 40, restSeconds: 15, kcalEstimate: 9 }),
      makeExpressStep('express_side_planks', { workSeconds: 40, restSeconds: 15, kcalEstimate: 10 }),
    ],
    translations: {
      en: {
        title: '30-Min Upper Body, Chest & Core Power',
        subtitle: 'Push, shoulder, tricep & deep anti-rotation core strength',
        warmupSummary: '5m Dynamic Warm-Up: Wrist mobility, shoulder rolls & wide arm circles',
        mainSummary: '20m Upper Strength: Wide & pike push-ups, dips, taps, superman & side planks',
        cooldownSummary: '5m Cool-Down Recovery: Chest doorway opener, shoulder stretch & breathwork',
      },
      hi: {
        title: '30-मिनट अपर बॉडी, चेस्ट और कोर पावर',
        subtitle: 'छाती, कंधे, ट्राइसेप्स और मजबूत कोर बनाने वाला पावर सेशन',
        warmupSummary: '5 मिनट डायनामिक वार्म-अप: कलाई, कंधे के रोल्स और आर्म सर्कल्स',
        mainSummary: '20 मिनट अपर स्ट्रेंथ: वाइड/पाइक पुश-अप, डिप्स, शोल्डर टैप्स व साइड प्लैंक',
        cooldownSummary: '5 मिनट कूल-डाउन रिकवरी: चेस्ट ओपनर व शोल्डर रिलैक्सेशन',
      },
      zh: {
        title: '30分钟上肢胸肩与核心强化',
        subtitle: '全面打造胸肌、三角肌、手臂线条与抗旋转核心力量',
        warmupSummary: '5分钟动态热身：腕踝活动、绕肩与大回环展臂',
        mainSummary: '20分钟上肢主训：宽距/折体俯卧撑、臂屈伸、摸肩与侧平板（休息 15–20 秒）',
        cooldownSummary: '5分钟拉伸恢复：胸肩打开伸展与深呼吸放松',
      },
      ru: {
        title: '30-мин Сила верха тела, груди и кора',
        subtitle: 'Проработка грудных, плеч, трицепсов и боковых мышц кора',
        warmupSummary: '5 мин Разминка: разминка кистей, плеч и круги руками',
        mainSummary: '20 мин Силовой блок: широкие и пайк-отжимания, дипы, супермен, боковая планка',
        cooldownSummary: '5 мин Заминка: растяжка груди, плеч и ровное дыхание',
      },
    },
  },

  // 4. 30-Min Lower Body, Legs & Glute Sculpt
  {
    id: 'lower_glute_sculpt',
    isPro: true,
    totalMinutes: 30,
    warmupMinutes: 5,
    mainMinutes: 20,
    cooldownMinutes: 5,
    estimatedKcal: 265,
    exercises: [
      makeExpressStep('womens_sumo_squats', { repsSpec: { sets: 3, reps: 15 }, restSeconds: 20, kcalEstimate: 13 }),
      makeExpressStep('reverse_lunges', { repsSpec: { sets: 3, reps: 12 }, restSeconds: 20, kcalEstimate: 12 }),
      makeExpressStep('express_split_squats', { repsSpec: { sets: 3, reps: 12 }, restSeconds: 20, kcalEstimate: 13 }),
      makeExpressStep('glute_bridges', { repsSpec: { sets: 3, reps: 15 }, restSeconds: 15, kcalEstimate: 10 }),
      makeExpressStep('express_wall_sit', { workSeconds: 45, restSeconds: 20, kcalEstimate: 11 }),
      makeExpressStep('standing_calf_raises', { repsSpec: { sets: 3, reps: 20 }, restSeconds: 15, kcalEstimate: 8 }),
    ],
    translations: {
      en: {
        title: '30-Min Lower Body, Legs & Glute Sculpt',
        subtitle: 'Thighs, glutes, hamstrings & calves sculpting and endurance',
        warmupSummary: '5m Dynamic Warm-Up: Hip circles, ankle mobility & bodyweight leg swings',
        mainSummary: '20m Lower Sculpt: Sumo, reverse & split squats, bridges, wall sit & calves',
        cooldownSummary: '5m Cool-Down Recovery: Quad stretch, glute fold & calf release',
      },
      hi: {
        title: '30-मिनट लोअर बॉडी, लेग्स और ग्लूट स्कल्प्ट',
        subtitle: 'जांघों, हिप्स, ग्लूट्स और काफ्स को टोन व मजबूत बनाने का रूटीन',
        warmupSummary: '5 मिनट डायनामिक वार्म-अप: हिप सर्कल्स, टखने व लेग मोबिलिटी',
        mainSummary: '20 मिनट लोअर स्कल्प्ट: सूमो/स्प्लिट स्क्वाट, लंजेस, ब्रिज व वॉल सिट (15–20s रेस्ट)',
        cooldownSummary: '5 मिनट कूल-डाउन रिकवरी: क्वाड स्ट्रेच, हिप्स व काफ रिलैक्सेशन',
      },
      zh: {
        title: '30分钟下肢美腿与蜜桃臀塑形',
        subtitle: '紧致大腿内外侧、饱满臀线与小腿耐力雕刻',
        warmupSummary: '5分钟动态热身：髋部绕环、踝关节活动与原地提膝',
        mainSummary: '20分钟下肢主训：相扑深蹲、箭步蹲、分腿蹲、臀桥与靠墙静蹲',
        cooldownSummary: '5分钟拉伸恢复：大腿前侧、臀肌与小腿柔韧放松',
      },
      ru: {
        title: '30-мин Скульптура ног и ягодиц',
        subtitle: 'Тонус бёдер, округлые ягодицы и выносливость нижней части тела',
        warmupSummary: '5 мин Разминка: вращения бёдер, голеностопа и лёгкие приседания',
        mainSummary: '20 мин Блок на ноги: сумо, выпады, сплит-присед, мостик, стульчик у стены',
        cooldownSummary: '5 мин Заминка: растяжка квадрицепсов, ягодиц и икр',
      },
    },
  },

  // 5. 30-Min Busy Professional Posture & Energy Reset
  {
    id: 'posture_energy_reset',
    isPro: true,
    totalMinutes: 30,
    warmupMinutes: 5,
    mainMinutes: 20,
    cooldownMinutes: 5,
    estimatedKcal: 195,
    exercises: [
      makeExpressStep('warmup_cat_cow', { workSeconds: 45, restSeconds: 15, kcalEstimate: 6 }),
      makeExpressStep('bird_dog', { repsSpec: { sets: 3, reps: 12 }, restSeconds: 15, kcalEstimate: 8 }),
      makeExpressStep('express_wall_angels', { repsSpec: { sets: 3, reps: 12 }, restSeconds: 15, kcalEstimate: 6 }),
      makeExpressStep('glute_bridges', { repsSpec: { sets: 3, reps: 15 }, restSeconds: 15, kcalEstimate: 9 }),
      makeExpressStep('express_thoracic_twists', { repsSpec: { sets: 3, reps: 10 }, restSeconds: 15, kcalEstimate: 6 }),
      makeExpressStep('surya_namaskar', { workSeconds: 60, restSeconds: 15, kcalEstimate: 14 }),
    ],
    translations: {
      en: {
        title: '30-Min Busy Professional Posture & Energy Reset',
        subtitle: 'Desk-stiffness relief for spine, neck & shoulders plus clean energy boost',
        warmupSummary: '5m Dynamic Warm-Up: Neck rolls, shoulder shrugs & gentle side bends',
        mainSummary: '20m Posture Flow: Cat-cow, bird-dog, wall angels, twists & Surya Namaskar',
        cooldownSummary: '5m Cool-Down Recovery: Seated spinal lengthening & mindful nasal breath',
      },
      hi: {
        title: '30-मिनट बिज़ी प्रोफेशनल पोस्चर और एनर्जी रीसेट',
        subtitle: 'लैपटॉप/डेस्क की कमर व गर्दन जकड़न दूर करके तुरंत ताज़गी लाने वाला सेशन',
        warmupSummary: '5 मिनट डायनामिक वार्म-अप: गर्दन और कंधों की स्ट्रेचिंग व साइड बेंड्स',
        mainSummary: '20 मिनट पोस्चर फ्लो: कैट-काउ, बर्ड-डॉग, वॉल एंजेल्स, ट्विस्ट और सूर्य नमस्कार',
        cooldownSummary: '5 मिनट कूल-डाउन रिकवरी: सीधी रीढ़ रिलैक्सेशन और शांत सांसें',
      },
      zh: {
        title: '30分钟职场久坐体态与精力重塑',
        subtitle: '精准缓解久坐腰背肩颈僵硬，快速找回挺拔体态与充沛活力',
        warmupSummary: '5分钟动态热身：颈部放松、肩部绕环与体侧温和伸展',
        mainSummary: '20分钟体态主训：猫牛式、鸟狗式、靠墙天使、胸椎转体与拜日式',
        cooldownSummary: '5分钟拉伸恢复：脊柱延展放松与鼻吸鼻呼减压',
      },
      ru: {
        title: '30-мин Осанка и перезагрузка энергии',
        subtitle: 'Снятие офисных зажимов спины, шеи и плеч с бодрым зарядом энергии',
        warmupSummary: '5 мин Разминка: мягкие наклоны шеи, плеч и боковые вытяжения',
        mainSummary: '20 мин Поток осанки: кошка-корова, бёрд-дог, ангел у стены и Сурья Намаскар',
        cooldownSummary: '5 мин Заминка: вытяжение позвоночника и спокойное дыхание',
      },
    },
  },

  // 6. 30-Min Women's Total Toning & Hormonal Balance Express
  {
    id: 'womens_toning_hormonal',
    isPro: true,
    totalMinutes: 30,
    warmupMinutes: 5,
    mainMinutes: 20,
    cooldownMinutes: 5,
    estimatedKcal: 225,
    exercises: [
      makeExpressStep('womens_step_jacks', { workSeconds: 45, restSeconds: 15, kcalEstimate: 10 }),
      makeExpressStep('womens_sumo_squats', { repsSpec: { sets: 3, reps: 15 }, restSeconds: 15, kcalEstimate: 12 }),
      makeExpressStep('womens_side_leg_raises', { repsSpec: { sets: 3, reps: 15 }, restSeconds: 15, kcalEstimate: 9 }),
      makeExpressStep('womens_butterfly_pose', { workSeconds: 50, restSeconds: 15, kcalEstimate: 6 }),
      makeExpressStep('womens_cobra_pose', { workSeconds: 40, restSeconds: 15, kcalEstimate: 6 }),
      makeExpressStep('womens_anulom_vilom', { workSeconds: 60, restSeconds: 15, kcalEstimate: 4 }),
    ],
    translations: {
      en: {
        title: "30-Min Women's Total Toning & Hormonal Balance Express",
        subtitle: 'Low-impact sculpting paired with pelvic comfort yoga & calming pranayama',
        warmupSummary: '5m Dynamic Warm-Up: Gentle hip circles, shoulder rolls & easy march',
        mainSummary: '20m Toning & Yoga: Step jacks, sumo squats, leg raises, butterfly, cobra & pranayama',
        cooldownSummary: '5m Cool-Down Recovery: Pelvic floor release & cooling Anulom Vilom breath',
      },
      hi: {
        title: '30-मिनट वुमेन टोटल टोनिंग और हार्मोनल बैलेंस एक्सप्रेस',
        subtitle: 'लो-इम्पैक्ट बॉडी टोनिंग के साथ पेल्विक कम्फर्ट योगा और शांत प्राणायाम',
        warmupSummary: '5 मिनट डायनामिक वार्म-अप: हल्के हिप सर्कल्स, शोल्डर रोल्स व मार्च',
        mainSummary: '20 मिनट टोनिंग व योग: स्टेप जैक्स, सूमो स्क्वाट, लेग रेज, बटरफ्लाई व अनुलोम विलोम',
        cooldownSummary: '5 मिनट कूल-डाउन रिकवरी: पेल्विक रिलैक्सेशन व शांत अनुलोम विलोम सांस',
      },
      zh: {
        title: '30分钟女性全身塑形与内分泌平衡速效课',
        subtitle: '温和低冲击线条雕塑结合骨盆舒缓瑜伽与调息呼吸',
        warmupSummary: '5分钟动态热身：柔和绕髋、绕肩与原地舒缓踏步',
        mainSummary: '20分钟塑形瑜伽：开合踏步、相扑深蹲、侧抬腿、蝴蝶式、眼镜蛇与交替呼吸',
        cooldownSummary: '5分钟拉伸恢复：骨盆深层放松与鼻腔交替调息',
      },
      ru: {
        title: '30-мин Женский тонус и гормональный баланс',
        subtitle: 'Мягкое моделирование фигуры в сочетании с йогой для таза и пранаямой',
        warmupSummary: '5 мин Разминка: мягкие круги бёдрами, плечами и лёгкий марш',
        mainSummary: '20 мин Тонус и йога: шаги-джеки, сумо, махи, Бабочка, Кобра и Анулом Вилом',
        cooldownSummary: '5 мин Заминка: расслабление таза и успокаивающее дыхание',
      },
    },
  },
];

export function getExpressComboDef(comboId: ExpressComboId): ExpressComboDefinition {
  return EXPRESS_COMBOS.find((c) => c.id === comboId) ?? EXPRESS_COMBOS[0];
}

export function getExpressComboExercises(comboId: ExpressComboId): ExerciseDefinition[] {
  return getExpressComboDef(comboId).exercises;
}

export function getExpressExerciseById(
  id: keyof typeof EXPRESS_NEW_EXERCISES,
): ExerciseDefinition {
  return EXPRESS_NEW_EXERCISES[id];
}

export function isExpressCalmPoseId(id: ExerciseId): boolean {
  return (
    id === 'balasana' ||
    id === 'surya_namaskar' ||
    id === 'cobra_stretch' ||
    id === 'womens_butterfly_pose' ||
    id === 'womens_cobra_pose' ||
    id === 'womens_anulom_vilom'
  );
}
