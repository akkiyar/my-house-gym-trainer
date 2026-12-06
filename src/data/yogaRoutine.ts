import {
  ExerciseDefinition,
  ExerciseId,
  WeekdayId,
  YogaDayDefinition,
  YogaViewMode,
} from '../types/workout';

export const YOGA_POSES: ExerciseDefinition[] = [
  {
    id: 'surya_namaskar',
    equipment: 'no_equipment',
    category: 'cardio',
    isPro: false,
    workSeconds: 45,
    restSeconds: 15,
    kcalEstimate: 14,
    activeMuscles: ['core', 'shoulders', 'back', 'quads'],
    contraindications: [],
    translations: {
      en: {
        name: 'Surya Namaskar (Sun Salutation)',
        target: 'Full Body · Energy',
        tips: [
          'Inhale as you sweep arms overhead, exhale smoothly into forward fold.',
          'Move slowly between plank, cobra, and standing prayer with steady breath.',
        ],
        midCue: 'Halfway through! Synchronize every stretch with a deep inhale and exhale.',
      },
      hi: {
        name: 'सूर्य नमस्कार (Sun Salutation)',
        target: 'फुल बॉडी · ऊर्जा और लचीलापन',
        tips: [
          'सांस अंदर लेते हुए दोनों हाथ ऊपर ले जाएं और सांस छोड़ते हुए आगे झुकें।',
          'प्लैंक, भुजंगासन और प्रणाम मुद्रा के बीच शांत और लयबद्ध गति बनाए रखें।',
        ],
        midCue: 'आधा समय पूरा! हर स्ट्रेच को गहरी सांस के साथ जोड़ें।',
      },
      zh: {
        name: '太阳礼拜式 (Surya Namaskar)',
        target: '全身拉伸 · 唤醒活力',
        tips: [
          '吸气时双臂向上延展，呼气时顺畅俯身向前折叠。',
          '配合均匀呼吸，在平板、眼镜蛇式与站姿合十间流畅过渡。',
        ],
        midCue: '已过半程！保持深沉稳定的呼吸节奏带动身体舒展。',
      },
      ru: {
        name: 'Сурья Намаскар (Приветствие солнцу)',
        target: 'Всё тело · Энергия',
        tips: [
          'На вдохе вытягивайте руки вверх, на выдохе плавно уходите в наклон.',
          'Двигайтесь осознанно и плавно, синхронизируя каждый переход с дыханием.',
        ],
        midCue: 'Половина времени позади! Дышите глубоко и сохраняйте плавный ритм.',
      },
    },
  },
  {
    id: 'vrikshasana',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 30,
    restSeconds: 15,
    kcalEstimate: 6,
    activeMuscles: ['quads', 'calves', 'core'],
    contraindications: [],
    translations: {
      en: {
        name: 'Vrikshasana (Tree Pose)',
        target: 'Balance · Focus',
        tips: [
          'Press one foot firmly against your inner calf or thigh—never on the knee joint.',
          'Fix your gaze on a steady point ahead and join palms calmly overhead or at chest.',
        ],
        midCue: 'Keep your standing leg rooted and lengthen your spine upward.',
      },
      hi: {
        name: 'वृक्षासन (Tree Pose)',
        target: 'संतुलन · एकाग्रता',
        tips: [
          'एक पैर का तलवा दूसरे पैर की पिंडली या जांघ के अंदर टिकाएं, घुटने पर नहीं।',
          'सामने एक बिंदु पर नजर टिकाएं और हथेलियां छाती या सिर के ऊपर जोड़ें।',
        ],
        midCue: 'संतुलन बनाए रखें और रीढ़ को सीधा ऊपर की ओर तानें।',
      },
      zh: {
        name: '树式 (Vrikshasana)',
        target: '平衡感 · 专注力',
        tips: [
          '单脚掌稳稳贴靠支撑腿小腿内侧或大腿内侧，避开膝关节。',
          '目视前方固定一点，双手合十于胸前或轻举过头顶。',
        ],
        midCue: '保持支撑腿稳定发力，脊柱向上轻柔延展。',
      },
      ru: {
        name: 'Врикшасана (Поза дерева)',
        target: 'Баланс · Фокус',
        tips: [
          'Уприте стопу во внутреннюю часть голени или бедра, избегая давления на колено.',
          'Сфокусируйте взгляд в одной точке и соедините ладони над головой или у груди.',
        ],
        midCue: 'Опорная нога устойчива, макушка спокойно тянется вверх.',
      },
    },
  },
  {
    id: 'adho_mukha_svanasana',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 30,
    restSeconds: 15,
    kcalEstimate: 8,
    activeMuscles: ['back', 'shoulders', 'calves'],
    contraindications: [],
    translations: {
      en: {
        name: 'Adho Mukha Svanasana (Downward Dog)',
        target: 'Hamstrings · Spine Stretch',
        tips: [
          'Spread fingers wide, press hips up and back to form an inverted V shape.',
          'Gently lengthen your heels toward the mat while relaxing your neck.',
        ],
        midCue: 'Breathe into your upper back and softly lengthen your hamstrings.',
      },
      hi: {
        name: 'अधोमुख श्वानासन (Downward Dog)',
        target: 'हैमस्ट्रिंग्स · रीढ़ स्ट्रेच',
        tips: [
          'हथेलियां जमीन पर टिकाएं और कूल्हों को ऊपर-पीछे उठाकर उल्टा V आकार बनाएं।',
          'गर्दन को ढीला छोड़ें और एड़ियों को धीरे-धीरे मैट की ओर दबाएं।',
        ],
        midCue: 'रीढ़ को लंबा रखें और पिंडलियों व हैमस्ट्रिंग्स में आरामदायक खिंचाव महसूस करें।',
      },
      zh: {
        name: '下犬式 (Adho Mukha Svanasana)',
        target: '腘绳肌 · 脊柱延展',
        tips: [
          '双手张开推地，将臀部向后上方抬起，使身体呈倒 V 形。',
          '放松颈部，脚后跟轻柔向垫面方向下沉。',
        ],
        midCue: '深呼吸舒展背部，感受大腿后侧温和拉伸。',
      },
      ru: {
        name: 'Адхо Мукха Шванасана (Собака мордой вниз)',
        target: 'Задняя поверхность бедра · Спина',
        tips: [
          'Широко раскройте ладони, толкните таз вверх и назад в перевёрнутую букву V.',
          'Расслабьте шею и мягко тяните пятки к коврику без рывков.',
        ],
        midCue: 'Вытягивайте позвоночник и мягко дышите в растяжение ног.',
      },
    },
  },
  {
    id: 'trikonasana',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 30,
    restSeconds: 15,
    kcalEstimate: 7,
    activeMuscles: ['core', 'back', 'quads'],
    contraindications: [],
    translations: {
      en: {
        name: 'Trikonasana (Triangle Pose)',
        target: 'Waist · Side Stretch',
        tips: [
          'Step feet wide, extend sideways over your front shin, and reach the top arm skyward.',
          'Keep chest open and both legs straight without collapsing your waist.',
        ],
        midCue: 'Open your chest gently toward the ceiling and breathe along your side waist.',
      },
      hi: {
        name: 'त्रिकोणासन (Triangle Pose)',
        target: 'कमर · साइड स्ट्रेच',
        tips: [
          'पैरों को चौड़ा फैलाएं, एक ओर झुकते हुए नीचे का हाथ टखने पर और ऊपर का हाथ आसमान की ओर रखें।',
          'सीना खुला रखें और दोनों घुटने सीधे रखें ताकि कमर के किनारों में अच्छा खिंचाव आए।',
        ],
        midCue: 'कमर के हिस्से को लंबा रखें और गहरी सांस लेते हुए मुद्रा संभालें।',
      },
      zh: {
        name: '三角式 (Trikonasana)',
        target: '腰侧 · 侧面拉伸',
        tips: [
          '双脚大步分开，向侧方伸展俯身，上方手臂垂直指向上空。',
          '保持胸腔打开、双腿伸直，避免腰部塌陷。',
        ],
        midCue: '胸口轻柔向上展开，配合深呼吸拉伸腰侧。',
      },
      ru: {
        name: 'Триконасана (Поза треугольника)',
        target: 'Талия · Боковое вытяжение',
        tips: [
          'Поставьте ноги широко, потянитесь корпусом в сторону и вытяните верхнюю руку вверх.',
          'Держите грудную клетку открытой, а ноги прямыми без завала вперёд.',
        ],
        midCue: 'Тянитесь макушкой и дышите ровно, раскрывая боковую линию тела.',
      },
    },
  },
  {
    id: 'virabhadrasana',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 30,
    restSeconds: 15,
    kcalEstimate: 10,
    activeMuscles: ['quads', 'glutes', 'shoulders'],
    contraindications: [],
    translations: {
      en: {
        name: 'Virabhadrasana (Warrior II Pose)',
        target: 'Legs · Stamina · Posture',
        tips: [
          'Bend your front knee to 90 degrees over the ankle while anchoring your back heel.',
          'Extend both arms strongly at shoulder height and gaze calmly over your front fingers.',
        ],
        midCue: 'Hold steady power in your thighs while relaxing your shoulders down.',
      },
      hi: {
        name: 'वीरभद्रासन II (Warrior II Pose)',
        target: 'पैर · स्टैमिना · पोस्चर',
        tips: [
          'आगे के घुटने को टखने के ठीक ऊपर मोड़ें और पीछे का पैर सीधा व मजबूत रखें।',
          'दोनों बाजुओं को कंधों की सीध में फैलाएं और आगे की उंगलियों की दिशा में देखें।',
        ],
        midCue: 'पैरों में स्थिर ताकत बनाए रखें और कंधों को तनाव-मुक्त रखें।',
      },
      zh: {
        name: '战士二式 (Virabhadrasana II)',
        target: '腿部耐力 · 优雅体态',
        tips: [
          '前膝弯曲约 90 度对齐脚踝，后腿蹬直踩稳地面。',
          '双臂向两侧平展与肩同高，目光沉稳看向指尖前方。',
        ],
        midCue: '保持下肢稳定力量，双肩放松下沉。',
      },
      ru: {
        name: 'Вирабхадрасана II (Поза воина II)',
        target: 'Ноги · Выносливость · Осанка',
        tips: [
          'Согните переднее колено над пяткой, а заднюю ногу удерживайте прямой и сильной.',
          'Вытяните руки на уровне плеч и спокойно смотрите поверх передней ладони.',
        ],
        midCue: 'Удерживайте силу в ногах и опускайте плечи вниз от ушей.',
      },
    },
  },
  {
    id: 'pranayama',
    equipment: 'no_equipment',
    category: 'cardio',
    isPro: false,
    workSeconds: 60,
    restSeconds: 15,
    kcalEstimate: 4,
    activeMuscles: ['core', 'chest', 'shoulders'],
    contraindications: [],
    translations: {
      en: {
        name: 'Pranayama (Deep Breathing)',
        target: 'Stress Relief · Lung Health',
        tips: [
          'Sit comfortably cross-legged with a tall spine and relax your hands on your knees.',
          'Inhale slowly through the nose for 4 seconds, pause gently, and exhale softly for 6 seconds.',
        ],
        midCue: 'Thirty seconds left—soften your jaw, drop your shoulders, and breathe deeply.',
      },
      hi: {
        name: 'प्राणायाम (Deep Breathing)',
        target: 'तनाव से राहत · फेफड़ों का स्वास्थ्य',
        tips: [
          'सुखासन में सीधी रीढ़ के साथ बैठें और दोनों हाथ घुटनों पर आराम से रखें।',
          'नाक से 4 सेकंड तक गहरी सांस अंदर लें और 6 सेकंड तक धीरे-धीरे बाहर छोड़ें।',
        ],
        midCue: 'आधा समय पूरा—कंधों को ढीला छोड़ें और शांत, गहरी सांस जारी रखें।',
      },
      zh: {
        name: '调息法 (Pranayama 深呼吸)',
        target: '舒缓减压 · 肺部健康',
        tips: [
          '盘腿舒适坐稳，保持脊柱挺直，双手自然轻放于膝上。',
          '鼻吸气 4 秒让腹部缓缓隆起，轻停后柔和呼气 6 秒。',
        ],
        midCue: '还有三十秒，放松眉心与双肩，专注每一次深沉呼吸。',
      },
      ru: {
        name: 'Пранаяма (Глубокое дыхание)',
        target: 'Снятие стресса · Здоровье лёгких',
        tips: [
          'Сядьте с прямой спиной со скрещёнными ногами и положите ладони на колени.',
          'Медленно вдыхайте носом на 4 счёта и плавно выдыхайте на 6 счётов.',
        ],
        midCue: 'Осталось 30 секунд — расслабьте плечи и дышите ровно и спокойно.',
      },
    },
  },
  {
    id: 'bhujangasana',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 30,
    restSeconds: 15,
    kcalEstimate: 6,
    activeMuscles: ['back', 'core', 'shoulders'],
    contraindications: [],
    translations: {
      en: {
        name: 'Bhujangasana (Cobra Pose)',
        target: 'Lower Back Relief · Spine',
        tips: [
          'Place palms under your shoulders, keep elbows tucked close, and gently lift your chest.',
          'Keep your pelvis grounded on the mat and draw shoulders softly away from your ears.',
        ],
        midCue: 'Halfway! Breathe deeply into your chest while lengthening your lower spine.',
      },
      hi: {
        name: 'भुजंगासन (Cobra Pose)',
        target: 'कमर दर्द में राहत · रीढ़ की हड्डी',
        tips: [
          'हथेलियां कंधों के नीचे रखें, कोहनियां शरीर से सटाकर छाती को धीरे-धीरे ऊपर उठाएं।',
          'नाभि के नीचे का हिस्सा मैट पर टिका रखें और कंधों को कानों से दूर आराम से रखें।',
        ],
        midCue: 'आधा समय पूरा! रीढ़ में हल्का खिंचाव महसूस करें और गहरी सांस लें।',
      },
      zh: {
        name: '眼镜蛇式 (Bhujangasana)',
        target: '缓解下背痛 · 脊柱舒展',
        tips: [
          '双手置于肩下方，手肘轻夹身体两侧，吸气缓缓抬起胸口。',
          '保持骨盆稳定贴垫，双肩下沉远离双耳。',
        ],
        midCue: '已过半程！打开胸腔深呼吸，温和伸展下背部。',
      },
      ru: {
        name: 'Бхуджангасана (Поза кобры)',
        target: 'Поясница · Здоровье спины',
        tips: [
          'Поставьте ладони под плечи, прижмите локти к бокам и мягко приподнимите грудь.',
          'Удерживайте таз на коврике и опускайте плечи вниз от ушей.',
        ],
        midCue: 'Половина времени! Дышите глубоко, мягко раскрывая грудной отдел.',
      },
    },
  },
  {
    id: 'balasana',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 30,
    restSeconds: 15,
    kcalEstimate: 4,
    activeMuscles: ['back', 'shoulders', 'glutes'],
    contraindications: [],
    translations: {
      en: {
        name: "Balasana (Child's Pose)",
        target: 'Stress Relief · Relaxation',
        tips: [
          'Kneel with hips resting toward your heels and fold your torso calmly over your thighs.',
          'Rest your forehead gently on the mat and lengthen both arms softly forward.',
        ],
        midCue: 'Release tension from your neck and lower back with every slow exhale.',
      },
      hi: {
        name: 'बालासन (Child’s Pose)',
        target: 'तनाव से राहत · पूर्ण विश्राम',
        tips: [
          'घुटनों के बल बैठकर कूल्हों को एड़ियों पर टिकाएं और धीरे से आगे झुकें।',
          'माथे को मैट पर आराम से टिकाएं और दोनों हाथ आगे की ओर फैला दें।',
        ],
        midCue: 'हर धीमी सांस छोड़ने के साथ गर्दन और पीठ का तनाव ढीला छोड़ दें।',
      },
      zh: {
        name: '婴儿式 (Balasana)',
        target: '舒缓减压 · 深度放松',
        tips: [
          '跪坐垫上让臀部落向脚跟，上身平静向前折叠贴近大腿。',
          '额头轻触垫面，双臂向正前方柔和延展。',
        ],
        midCue: '随着每一次缓慢呼气，彻底释放肩颈与腰背的紧张感。',
      },
      ru: {
        name: 'Баласана (Поза ребёнка)',
        target: 'Снятие стресса · Расслабление',
        tips: [
          'Опуститесь на колени, отведите таз к пяткам и спокойно наклоните корпус вперёд.',
          'Опустите лоб на коврик и мягко вытяните руки перед собой.',
        ],
        midCue: 'С каждым плавным выдохом отпускайте напряжение в шее и пояснице.',
      },
    },
  },
  {
    id: 'naukasana',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 30,
    restSeconds: 15,
    kcalEstimate: 9,
    activeMuscles: ['core', 'quads', 'back'],
    contraindications: [],
    translations: {
      en: {
        name: 'Naukasana (Boat Pose)',
        target: 'Belly Fat · Core Strength',
        tips: [
          'Balance on your sit-bones, lean back slightly with a flat spine, and lift legs off the mat.',
          'Extend arms parallel to the floor and engage your lower abs steadily.',
        ],
        midCue: 'Keep your chest lifted and breathe steadily—feel your core working!',
      },
      hi: {
        name: 'नौकासन (Boat Pose)',
        target: 'पेट की चर्बी · कोर स्ट्रेंथ',
        tips: [
          'कमर को सीधा रखते हुए हल्का पीछे झुकें और दोनों पैरों को हवा में ऊपर उठाएं।',
          'दोनों बाजुओं को जमीन के समानांतर आगे फैलाएं और पेट की मांसपेशियों को कसकर रखें।',
        ],
        midCue: 'सीना ऊपर उठा रखें और स्थिर सांस के साथ कोर को संभालें!',
      },
      zh: {
        name: '船式 (Naukasana)',
        target: '减脂塑腹 · 核心力量',
        tips: [
          '坐骨稳稳支撑身体，背部挺直微向后倾，抬起双腿离开垫面。',
          '双臂向前伸直与地面平行，持续收紧下腹核心。',
        ],
        midCue: '保持胸口上提、呼吸平稳，专注核心稳定发力！',
      },
      ru: {
        name: 'Наукасана (Поза лодки)',
        target: 'Живот · Сила кора',
        tips: [
          'Удерживайте баланс на седалищных костях, слегка отклоните прямую спину и поднимите ноги.',
          'Вытяните руки параллельно полу и стабильно напрягайте мышцы пресса.',
        ],
        midCue: 'Тяните грудь вверх и дышите ровно — кор работает отлично!',
      },
    },
  },
  {
    id: 'dhanurasana',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 30,
    restSeconds: 15,
    kcalEstimate: 8,
    activeMuscles: ['back', 'core', 'glutes'],
    contraindications: [],
    translations: {
      en: {
        name: 'Dhanurasana (Bow Pose)',
        target: 'Back Strength · Digestion',
        tips: [
          'Lie on your belly, bend knees, hold your outer ankles, and kick feet gently back to lift chest.',
          'Keep knees hip-width apart and gaze softly forward with steady breath.',
        ],
        midCue: 'Lift steadily through your heels and open your shoulders and belly.',
      },
      hi: {
        name: 'धनुरासन (Bow Pose)',
        target: 'पीठ की मजबूती · पाचन सुधार',
        tips: [
          'पेट के बल लेटकर घुटने मोड़ें, हाथों से टखने पकड़ें और पैरों को ऊपर खींचते हुए छाती उठाएं।',
          'घुटनों को कूल्हों की चौड़ाई में रखें और सामने देखते हुए शांत सांस लें।',
        ],
        midCue: 'कंधों और छाती को खोलें—रीढ़ में सुंदर धनुष जैसा खिंचाव रखें।',
      },
      zh: {
        name: '弓式 (Dhanurasana)',
        target: '强化背部 · 促进消化',
        tips: [
          '俯卧屈膝，双手向后抓住脚踝，双脚轻柔向上踢起带动胸腔抬离垫面。',
          '双膝保持与髋同宽，目光平视前方保持均匀呼吸。',
        ],
        midCue: '双脚轻稳发力上提，舒展胸腹与整条脊柱。',
      },
      ru: {
        name: 'Дханурасана (Поза лука)',
        target: 'Сила спины · Пищеварение',
        tips: [
          'Лягте на живот, согните колени, возьмитесь за лодыжки и мягко потяните ноги вверх.',
          'Держите колени на ширине таза, раскрывайте грудь и дышите ровно.',
        ],
        midCue: 'Плавно тяните стопы вверх, раскрывая плечи и переднюю линию тела.',
      },
    },
  },
  {
    id: 'setu_bandhasana',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 30,
    restSeconds: 15,
    kcalEstimate: 7,
    activeMuscles: ['glutes', 'back', 'quads'],
    contraindications: [],
    translations: {
      en: {
        name: 'Setu Bandhasana (Bridge Pose)',
        target: 'Neck & Spine Relief',
        tips: [
          'Lie on your back with feet hip-width apart near glutes, press heels down, and lift hips.',
          'Keep your neck relaxed and long while pressing shoulders gently into the mat.',
        ],
        midCue: 'Hold your hips high and breathe smoothly into your chest and spine.',
      },
      hi: {
        name: 'सेतु बंधासन (Bridge Pose)',
        target: 'गर्दन और रीढ़ को आराम',
        tips: [
          'पीठ के बल लेटकर घुटने मोड़ें, एड़ियों को दबाते हुए कूल्हों को धीरे से ऊपर उठाएं।',
          'गर्दन को ढीला और सीधा रखें तथा कंधों को मैट पर स्थिर टिकाए रखें।',
        ],
        midCue: 'कूल्हों को ऊपर स्थिर रखें और छाती में गहरी, शांत सांस लें।',
      },
      zh: {
        name: '桥式 (Setu Bandhasana)',
        target: '舒缓颈肩 · 强健脊柱',
        tips: [
          '仰卧屈膝双脚与髋同宽，脚跟踩实垫面缓缓将臀部向上抬起。',
          '保持颈部放松延展，双肩稳稳下压贴紧垫面。',
        ],
        midCue: '保持骨盆稳定上提，深呼吸舒展胸腔与脊柱。',
      },
      ru: {
        name: 'Сету Бандхасана (Поза моста)',
        target: 'Шея и позвоночник',
        tips: [
          'Лягте на спину, согните ноги на ширине таза, упритесь пятками и поднимите таз вверх.',
          'Держите шею расслабленной и мягко опирайтесь плечами в коврик.',
        ],
        midCue: 'Удерживайте таз вверху и спокойно дышите, вытягивая позвоночник.',
      },
    },
  },
  {
    id: 'kapalbhati_pranayama',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 45,
    restSeconds: 15,
    kcalEstimate: 8,
    activeMuscles: ['core', 'chest'],
    contraindications: [],
    translations: {
      en: {
        name: 'Kapalbhati Pranayama',
        target: 'Detox · Weight Loss',
        tips: [
          'Sit tall cross-legged with relaxed shoulders and hands resting calmly on your knees.',
          'Use brisk, controlled nasal exhales while pulling your navel gently inward; inhale naturally.',
        ],
        midCue: 'Maintain steady rhythmic exhales—keep your face and shoulders relaxed.',
      },
      hi: {
        name: 'कपालभाति प्राणायाम',
        target: 'डिटॉक्स · वजन घटाने में सहायक',
        tips: [
          'सीधी रीढ़ के साथ सुखासन में बैठें और दोनों हाथ घुटनों पर ध्यान मुद्रा में रखें।',
          'नाक से झटके के साथ सांस बाहर छोड़ते हुए पेट अंदर खींचें; सांस अंदर अपने-आप आने दें।',
        ],
        midCue: 'संतुलित लय बनाए रखें—चेहरे और कंधों को बिल्कुल तनाव-मुक्त रखें।',
      },
      zh: {
        name: '圣光调息法 (Kapalbhati)',
        target: '排毒净化 · 燃脂减重',
        tips: [
          '盘腿挺直脊柱坐稳，双肩放松，双手轻放于双膝之上。',
          '用鼻子有节奏地短促呼气并将肚脐轻收向脊柱，吸气保持自然柔和。',
        ],
        midCue: '保持均匀流畅的呼气节奏，面部与双肩保持松弛。',
      },
      ru: {
        name: 'Капалабхати Пранаяма',
        target: 'Детокс · Снижение веса',
        tips: [
          'Сядьте ровно со скрещёнными ногами, расслабьте плечи и положите руки на колени.',
          'Делайте чёткие ритмичные выдохи носом, мягко втягивая живот; вдох происходит сам.',
        ],
        midCue: 'Сохраняйте ровный ритм выдохов, не напрягая лицо и плечи.',
      },
    },
  },
];

export const YOGA_WEEKLY_DAYS: YogaDayDefinition[] = [
  {
    id: 'mon',
    isFreeDay: false,
    exerciseIds: ['surya_namaskar', 'virabhadrasana', 'pranayama'],
    translations: {
      en: {
        dayName: 'Monday',
        shortName: 'Mon',
        themeTitle: 'Energy & Sun Flow',
        themeSubtitle: '01. Surya Namaskar · 05. Warrior II · 06. Pranayama',
      },
      hi: {
        dayName: 'सोमवार',
        shortName: 'सोम',
        themeTitle: 'ऊर्जा और सूर्य प्रवाह',
        themeSubtitle: '01. सूर्य नमस्कार · 05. वीरभद्रासन II · 06. प्राणायाम',
      },
      zh: {
        dayName: '星期一',
        shortName: '周一',
        themeTitle: '活力与太阳流',
        themeSubtitle: '01. 太阳礼拜 · 05. 战士二式 · 06. 调息法',
      },
      ru: {
        dayName: 'Понедельник',
        shortName: 'Пн',
        themeTitle: 'Энергия и поток солнца',
        themeSubtitle: '01. Сурья Намаскар · 05. Воин II · 06. Пранаяма',
      },
    },
  },
  {
    id: 'tue',
    isFreeDay: false,
    exerciseIds: ['naukasana', 'vrikshasana', 'kapalbhati_pranayama'],
    translations: {
      en: {
        dayName: 'Tuesday',
        shortName: 'Tue',
        themeTitle: 'Core & Belly Tone',
        themeSubtitle: '09. Naukasana · 02. Vrikshasana · 12. Kapalbhati',
      },
      hi: {
        dayName: 'मंगलवार',
        shortName: 'मंगल',
        themeTitle: 'कोर और बेली टोन',
        themeSubtitle: '09. नौकासन · 02. वृक्षासन · 12. कपालभाति',
      },
      zh: {
        dayName: '星期二',
        shortName: '周二',
        themeTitle: '核心与腹部塑形',
        themeSubtitle: '09. 船式 · 02. 树式 · 12. 圣光调息法',
      },
      ru: {
        dayName: 'Вторник',
        shortName: 'Вт',
        themeTitle: 'Кор и тонус живота',
        themeSubtitle: '09. Наукасана · 02. Врикшасана · 12. Капалабхати',
      },
    },
  },
  {
    id: 'wed',
    isFreeDay: false,
    exerciseIds: ['bhujangasana', 'adho_mukha_svanasana', 'setu_bandhasana'],
    translations: {
      en: {
        dayName: 'Wednesday',
        shortName: 'Wed',
        themeTitle: 'Spine & Back Pain Relief',
        themeSubtitle: '07. Bhujangasana · 03. Downward Dog · 11. Setu Bandhasana',
      },
      hi: {
        dayName: 'बुधवार',
        shortName: 'बुध',
        themeTitle: 'रीढ़ और कमर दर्द से राहत',
        themeSubtitle: '07. भुजंगासन · 03. अधोमुख श्वानासन · 11. सेतु बंधासन',
      },
      zh: {
        dayName: '星期三',
        shortName: '周三',
        themeTitle: '脊柱与背部舒缓',
        themeSubtitle: '07. 眼镜蛇式 · 03. 下犬式 · 11. 桥式',
      },
      ru: {
        dayName: 'Среда',
        shortName: 'Ср',
        themeTitle: 'Спина и снятие боли',
        themeSubtitle: '07. Кобра · 03. Собака мордой вниз · 11. Мост',
      },
    },
  },
  {
    id: 'thu',
    isFreeDay: false,
    exerciseIds: ['trikonasana', 'dhanurasana', 'surya_namaskar'],
    translations: {
      en: {
        dayName: 'Thursday',
        shortName: 'Thu',
        themeTitle: 'Waist & Flexibility',
        themeSubtitle: '04. Trikonasana · 10. Dhanurasana · 01. Surya Namaskar',
      },
      hi: {
        dayName: 'गुरुवार',
        shortName: 'गुरु',
        themeTitle: 'कमर और लचीलापन',
        themeSubtitle: '04. त्रिकोणासन · 10. धनुरासन · 01. सूर्य नमस्कार',
      },
      zh: {
        dayName: '星期四',
        shortName: '周四',
        themeTitle: '腰侧与全身柔韧',
        themeSubtitle: '04. 三角式 · 10. 弓式 · 01. 太阳礼拜',
      },
      ru: {
        dayName: 'Четверг',
        shortName: 'Чт',
        themeTitle: 'Талия и гибкость',
        themeSubtitle: '04. Триконасана · 10. Дханурасана · 01. Сурья Намаскар',
      },
    },
  },
  {
    id: 'fri',
    isFreeDay: false,
    exerciseIds: ['surya_namaskar', 'virabhadrasana', 'vrikshasana'],
    translations: {
      en: {
        dayName: 'Friday',
        shortName: 'Fri',
        themeTitle: 'Stamina & Balance',
        themeSubtitle: '01. Surya Namaskar · 05. Warrior II · 02. Vrikshasana',
      },
      hi: {
        dayName: 'शुक्रवार',
        shortName: 'शुक्र',
        themeTitle: 'स्टैमिना और संतुलन',
        themeSubtitle: '01. सूर्य नमस्कार · 05. वीरभद्रासन II · 02. वृक्षासन',
      },
      zh: {
        dayName: '星期五',
        shortName: '周五',
        themeTitle: '耐力与平衡力',
        themeSubtitle: '01. 太阳礼拜 · 05. 战士二式 · 02. 树式',
      },
      ru: {
        dayName: 'Пятница',
        shortName: 'Пт',
        themeTitle: 'Выносливость и баланс',
        themeSubtitle: '01. Сурья Намаскар · 05. Воин II · 02. Врикшасана',
      },
    },
  },
  {
    id: 'sat',
    isFreeDay: false,
    exerciseIds: ['trikonasana', 'adho_mukha_svanasana', 'kapalbhati_pranayama', 'balasana'],
    translations: {
      en: {
        dayName: 'Saturday',
        shortName: 'Sat',
        themeTitle: 'Full Detox & Stretch',
        themeSubtitle: '04. Trikonasana · 03. Downward Dog · 12. Kapalbhati · 08. Balasana',
      },
      hi: {
        dayName: 'शनिवार',
        shortName: 'शनि',
        themeTitle: 'फुल डिटॉक्स और स्ट्रेच',
        themeSubtitle: '04. त्रिकोणासन · 03. अधोमुख · 12. कपालभाति · 08. बालासन',
      },
      zh: {
        dayName: '星期六',
        shortName: '周六',
        themeTitle: '全身排毒与拉伸',
        themeSubtitle: '04. 三角式 · 03. 下犬式 · 12. 圣光调息 · 08. 婴儿式',
      },
      ru: {
        dayName: 'Суббота',
        shortName: 'Сб',
        themeTitle: 'Полный детокс и растяжка',
        themeSubtitle: '04. Триконасана · 03. Собака · 12. Капалабхати · 08. Баласана',
      },
    },
  },
  {
    id: 'sun',
    isFreeDay: false,
    exerciseIds: ['balasana', 'pranayama', 'setu_bandhasana'],
    translations: {
      en: {
        dayName: 'Sunday',
        shortName: 'Sun',
        themeTitle: 'Deep Relaxation & Meditation',
        themeSubtitle: '08. Balasana · 06. Pranayama · 11. Setu Bandhasana',
      },
      hi: {
        dayName: 'रविवार',
        shortName: 'रवि',
        themeTitle: 'गहरा विश्राम और ध्यान',
        themeSubtitle: '08. बालासन · 06. प्राणायाम · 11. सेतु बंधासन',
      },
      zh: {
        dayName: '星期日',
        shortName: '周日',
        themeTitle: '深度放松与冥想',
        themeSubtitle: '08. 婴儿式 · 06. 调息法 · 11. 桥式',
      },
      ru: {
        dayName: 'Воскресенье',
        shortName: 'Вс',
        themeTitle: 'Глубокое расслабление и медитация',
        themeSubtitle: '08. Баласана · 06. Пранаяма · 11. Сету Бандхасана',
      },
    },
  },
];

const YOGA_BY_ID = new Map<ExerciseId, ExerciseDefinition>(
  YOGA_POSES.map((pose) => [pose.id, pose]),
);

const YOGA_INDEX_MAP = new Map<ExerciseId, number>(
  YOGA_POSES.map((pose, index) => [pose.id, index + 1]),
);

export const YOGA_EXERCISE_ID_SET = new Set<ExerciseId>(YOGA_POSES.map((p) => p.id));

export function isYogaPoseId(id: ExerciseId): boolean {
  return YOGA_EXERCISE_ID_SET.has(id);
}

export function getYogaPoseNumber(id: ExerciseId): string {
  const num = YOGA_INDEX_MAP.get(id) ?? 1;
  return String(num).padStart(2, '0');
}

export function getYogaDayDefinition(weekday: WeekdayId): YogaDayDefinition {
  return YOGA_WEEKLY_DAYS.find((d) => d.id === weekday) ?? YOGA_WEEKLY_DAYS[0];
}

export function getYogaSchedule(viewMode: YogaViewMode): ExerciseDefinition[] {
  if (viewMode === 'all_poses') {
    return YOGA_POSES;
  }
  const def = getYogaDayDefinition(viewMode);
  return def.exerciseIds
    .map((id) => YOGA_BY_ID.get(id))
    .filter((pose): pose is ExerciseDefinition => Boolean(pose));
}
