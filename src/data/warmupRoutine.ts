import { ExerciseDefinition } from '../types/workout';

export const WARMUP_EXERCISES: ExerciseDefinition[] = [
  {
    id: 'warmup_shoulder_rolls',
    equipment: 'no_equipment',
    category: 'cardio',
    isPro: false,
    workSeconds: 30,
    restSeconds: 15,
    kcalEstimate: 4,
    activeMuscles: ['shoulders', 'back'],
    contraindications: [],
    translations: {
      en: {
        name: 'Shoulder Rolls',
        target: 'Shoulder & Upper Back Warm-Up · 30s',
        tips: [
          'Draw big smooth circles lifting shoulders forward, up, and squeeze back.',
          'Keep arms loose at your sides and switch from forward to backward rolls.',
        ],
        midCue: 'Halfway there — roll your shoulders backward to open up the chest.',
      },
      hi: {
        name: 'शोल्डर रोल्स (कंधे घुमाव)',
        target: 'कंधे और ऊपरी पीठ वार्म-अप · 30s',
        tips: [
          'कंधों को ऊपर उठाकर पीछे की ओर बड़े और स्मूद गोल चक्कर में घुमाएं।',
          'हाथों को शरीर के पास ढीला रखें और कमर सीधी रखें।',
        ],
        midCue: 'आधा समय पूरा — अब कंधों को पीछे की ओर घुमाकर छाती खोलें।',
      },
      zh: {
        name: '肩部绕环',
        target: '肩部与上背部热身 · 30s',
        tips: [
          '双肩向上提起再向后画大圆，充分夹紧肩胛骨。',
          '双臂自然垂落，半程时切换绕肩方向。',
        ],
        midCue: '时间过半，向后绕肩打开胸腔并保持呼吸。',
      },
      ru: {
        name: 'Круги плечами',
        target: 'Разминка плеч и верха спины · 30с',
        tips: [
          'Рисуйте плечами широкие плавные круги, сводя лопатки назад.',
          'Держите руки свободно по бокам и смените направление в середине.',
        ],
        midCue: 'Половина позади — вращайте плечами назад, раскрывая грудь.',
      },
    },
  },
  {
    id: 'warmup_arm_circles',
    equipment: 'no_equipment',
    category: 'cardio',
    isPro: false,
    workSeconds: 30,
    restSeconds: 15,
    kcalEstimate: 5,
    activeMuscles: ['shoulders', 'arms'],
    contraindications: [],
    translations: {
      en: {
        name: 'Arm Circles',
        target: 'Rotator Cuff & Deltoid Mobility · 30s',
        tips: [
          'Extend both arms straight out at shoulder height and trace crisp circles.',
          'Brace your core so only your shoulder joints rotate cleanly.',
        ],
        midCue: 'Fifteen seconds — reverse your arm circles and keep shoulders down.',
      },
      hi: {
        name: 'आर्म सर्कल्स (बाजू घुमाव)',
        target: 'रोटेटर कफ और डेल्टॉइड मोबिलिटी · 30s',
        tips: [
          'दोनों हाथों को कंधे की सीध में फैलाएं और बड़े गोल घेरे बनाएं।',
          'कोर को टाइट रखें और आधे समय पर हाथों को उल्टी दिशा में घुमाएं।',
        ],
        midCue: 'पंद्रह सेकंड बाकी — अब हाथों को उल्टी दिशा में घुमाएं।',
      },
      zh: {
        name: '双臂绕环',
        target: '肩袖肌群与三角肌灵活性 · 30s',
        tips: [
          '双臂向两侧平举与肩同高，画流畅清晰的大圆。',
          '收紧核心稳定躯干，中途换反方向绕环。',
        ],
        midCue: '还剩十五秒，反方向绕环并保持双肩下沉。',
      },
      ru: {
        name: 'Круги руками',
        target: 'Вращательная манжета и дельты · 30с',
        tips: [
          'Вытяните прямые руки в стороны на уровне плеч и делайте широкие круги.',
          'Держите корпус стабильным, работая только в плечевых суставах.',
        ],
        midCue: 'Пятнадцать секунд — смените направление вращения рук.',
      },
    },
  },
  {
    id: 'warmup_wrist_ankle',
    equipment: 'no_equipment',
    category: 'cardio',
    isPro: false,
    workSeconds: 30,
    restSeconds: 15,
    kcalEstimate: 4,
    activeMuscles: ['arms', 'calves'],
    contraindications: [],
    translations: {
      en: {
        name: 'Wrist & Ankle Rotations',
        target: 'Joint Lubrication · 30s',
        tips: [
          'Circle both wrists smoothly while gently rotating one lifted ankle at a time.',
          'Switch legs at halfway to warm up both ankles evenly before impact work.',
        ],
        midCue: 'Halfway — switch to your opposite ankle while keeping wrist circles smooth.',
      },
      hi: {
        name: 'कलाई और टखने घुमाव',
        target: 'जॉइंट लुब्रिकेशन और लचीलापन · 30s',
        tips: [
          'दोनों कलाइयों को गोल घुमाएं और एक पैर हल्का उठाकर टखने को घुमाएं।',
          'आधे समय पर दूसरा पैर बदलें ताकि दोनों जोड़ों का पूरा वार्म-अप हो।',
        ],
        midCue: 'आधा समय पूरा — अब दूसरे पैर के टखने को गोल घुमाएं।',
      },
      zh: {
        name: '手腕与脚踝绕环',
        target: '关节滑液激活 · 30s',
        tips: [
          '轻柔转动双手腕，同时抬起一只脚平稳旋转脚踝。',
          '半程换另一只脚，为接下来的训练润滑全身末端关节。',
        ],
        midCue: '时间过半，换另一侧脚踝绕环，手腕继续放松旋转。',
      },
      ru: {
        name: 'Разминка запястий и голеностопа',
        target: 'Смазка и подвижность суставов · 30с',
        tips: [
          'Плавно вращайте оба запястья, одновременно прокручивая приподнятую стопу.',
          'В середине времени поменяйте опорную ногу для равномерного разогрева.',
        ],
        midCue: 'Половина времени — смените ногу и продолжайте круговые движения.',
      },
    },
  },
  {
    id: 'warmup_torso_twists',
    equipment: 'no_equipment',
    category: 'cardio',
    isPro: false,
    workSeconds: 30,
    restSeconds: 15,
    kcalEstimate: 5,
    activeMuscles: ['core', 'back'],
    contraindications: [],
    translations: {
      en: {
        name: 'Torso Twists',
        target: 'Spine & Oblique Warm-Up · 30s',
        tips: [
          'Stand shoulder-width with knees soft and rotate ribs cleanly side to side.',
          'Let your back heel lift slightly on each twist to keep knees comfortable.',
        ],
        midCue: 'Fifteen seconds left — pivot smoothly through the mid-back and core.',
      },
      hi: {
        name: 'टॉर्सो ट्विस्ट्स (कमर मोड़)',
        target: 'रीढ़ और साइड ऑब्लिक वार्म-अप · 30s',
        tips: [
          'पैरों को कंधे के बराबर खोलें, घुटने हल्के मोड़ें और धड़ को दाएं-बाएं घुमाएं।',
          'हर मोड़ पर पीछे की एड़ी को हल्का उठने दें ताकि घुटनों पर दबाव न पड़े।',
        ],
        midCue: 'पंद्रह सेकंड बाकी — कोर को टाइट रखकर स्मूद ट्विस्ट जारी रखें।',
      },
      zh: {
        name: '躯干转体',
        target: '脊柱与腹斜肌热身 · 30s',
        tips: [
          '双脚与肩同宽微屈膝，左右流畅旋转胸椎与腰腹。',
          '转体时后脚跟可顺势微抬，保护膝关节舒适发力。',
        ],
        midCue: '还剩十五秒，保持呼吸，顺畅转动上身与核心。',
      },
      ru: {
        name: 'Скручивания корпуса стоя',
        target: 'Разогрев позвоночника и косых мышц · 30с',
        tips: [
          'Поставьте стопы на ширине плеч, слегка согните колени и вращайте корпус влево-вправо.',
          'Позволяйте дальней пятке мягко приподниматься для комфорта коленей.',
        ],
        midCue: 'Пятнадцать секунд — плавно вращайте грудной отдел и корпус.',
      },
    },
  },
  {
    id: 'warmup_hip_circles',
    equipment: 'no_equipment',
    category: 'cardio',
    isPro: false,
    workSeconds: 30,
    restSeconds: 15,
    kcalEstimate: 5,
    activeMuscles: ['glutes', 'core'],
    contraindications: [],
    translations: {
      en: {
        name: 'Hip Circles',
        target: 'Hip Flexor & Pelvis Mobility · 30s',
        tips: [
          'Place hands on hips and draw wide, smooth circles with your pelvis.',
          'Keep your chest upright and reverse circle direction at 15 seconds.',
        ],
        midCue: 'Halfway — reverse hip circle direction to loosen both hip flexors.',
      },
      hi: {
        name: 'हिप सर्कल्स (कूल्हे घुमाव)',
        target: 'हिप फ्लेक्सर और पेल्विस मोबिलिटी · 30s',
        tips: [
          'कमर पर हाथ रखें और कूल्हों को बड़े गोल दायरे में घुमाएं।',
          'छाती सीधी रखें और 15 सेकंड पर घूमने की दिशा बदलें।',
        ],
        midCue: 'आधा समय पूरा — अब कूल्हों को उल्टी दिशा में गोल घुमाएं।',
      },
      zh: {
        name: '髋部绕环',
        target: '屈髋肌与骨盆灵活性 · 30s',
        tips: [
          '双手叉腰，用骨盆大幅度、平稳地顺时针画圈。',
          '保持上身直立稳定，15秒时换反方向画圈。',
        ],
        midCue: '时间过半，换反方向绕髋，充分松解双侧髋关节。',
      },
      ru: {
        name: 'Вращения тазом',
        target: 'Сгибатели бедра и тазовые суставы · 30с',
        tips: [
          'Поставьте руки на пояс и описывайте тазом широкие плавные круги.',
          'Держите грудь прямо и смените направление на отметке 15 секунд.',
        ],
        midCue: 'Половина времени — вращайте тазом в обратную сторону.',
      },
    },
  },
  {
    id: 'warmup_cat_cow',
    equipment: 'no_equipment',
    category: 'cardio',
    isPro: false,
    workSeconds: 30,
    restSeconds: 15,
    kcalEstimate: 5,
    activeMuscles: ['back', 'core', 'shoulders'],
    contraindications: [],
    translations: {
      en: {
        name: 'Cat-Cow Stretch',
        target: 'Spinal Flexibility · 30s',
        tips: [
          'Hands under shoulders, knees under hips: inhale to arch chest forward (Cow).',
          'Exhale to round your spine toward the ceiling and tuck your chin (Cat).',
        ],
        midCue: 'Fifteen seconds left — sync each spine wave with slow, deep breaths.',
      },
      hi: {
        name: 'कैट-काउ स्ट्रेच (मार्जरी आसन)',
        target: 'रीढ़ की लचीलापन व गतिशीलता · 30s',
        tips: [
          'हथेलियां कंधों के नीचे और घुटने कूल्हों के नीचे रखें; सांस लेकर पेट नीचे झुकाएं।',
          'सांस छोड़ते हुए पीठ को ऊपर गोल मोड़ें और ठोड़ी को छाती की ओर लाएं।',
        ],
        midCue: 'पंद्रह सेकंड बाकी — गहरी सांस के साथ रीढ़ को आराम से मोड़ें और फैलाएं।',
      },
      zh: {
        name: '猫牛式伸展',
        target: '脊柱灵活性 · 30s',
        tips: [
          '四足跪姿，双手对齐肩部、双膝对齐髋部；吸气塌腰抬头展胸（牛式）。',
          '呼气拱背向上顶起，低头收下巴（猫式）。',
        ],
        midCue: '还剩十五秒，让每一次脊柱起伏配合深长呼吸。',
      },
      ru: {
        name: 'Поза Кошки-Коровы',
        target: 'Гибкость позвоночника · 30с',
        tips: [
          'Встаньте на четвереньки: на вдохе мягко прогните поясницу и поднимите взгляд.',
          'На выдохе округлите спину вверх и опустите подбородок к груди.',
        ],
        midCue: 'Пятнадцать секунд — синхронизируйте волну спины с глубоким дыханием.',
      },
    },
  },
  {
    id: 'warmup_side_bends',
    equipment: 'no_equipment',
    category: 'cardio',
    isPro: false,
    workSeconds: 30,
    restSeconds: 15,
    kcalEstimate: 5,
    activeMuscles: ['core', 'back'],
    contraindications: [],
    translations: {
      en: {
        name: 'Side Bends',
        target: 'Waist & Ribcage Stretch · 30s',
        tips: [
          'Reach one arm overhead and bend smoothly sideways without leaning forward.',
          'Alternate left and right sides cleanly to lengthen both waistlines.',
        ],
        midCue: 'Halfway — keep lengthening tall through your ribs on every side reach.',
      },
      hi: {
        name: 'साइड बेंड्स (कमर साइड स्ट्रेच)',
        target: 'कमर और पसलियों का स्ट्रेच · 30s',
        tips: [
          'एक हाथ सिर के ऊपर ले जाएं और शरीर को बिना आगे झुकाए साइड में मोड़ें।',
          'बारी-बारी से बाएं और दाएं ओर झुककर दोनों कमर साइड को खोलें।',
        ],
        midCue: 'आधा समय पूरा — पसलियों को ऊपर खींचते हुए दोनों तरफ बराबर स्ट्रेच करें।',
      },
      zh: {
        name: '体侧屈伸展',
        target: '腰侧与肋间拉伸 · 30s',
        tips: [
          '单臂上举贴近耳侧，向对侧平稳弯腰，避免身体前倾。',
          '左右交替伸展，充分拉开腰侧与肋骨空间。',
        ],
        midCue: '时间过半，保持脊柱延伸，左右交替顺畅侧屈。',
      },
      ru: {
        name: 'Боковые наклоны',
        target: 'Растяжка талии и рёбер · 30с',
        tips: [
          'Поднимите руку над головой и плавно наклонитесь в сторону без наклона вперёд.',
          'Чередуйте левую и правую стороны, вытягивая боковую линию тела.',
        ],
        midCue: 'Половина времени — тянитесь вверх за рукой при каждом наклоне.',
      },
    },
  },
  {
    id: 'warmup_march_in_place',
    equipment: 'no_equipment',
    category: 'cardio',
    isPro: false,
    workSeconds: 30,
    restSeconds: 15,
    kcalEstimate: 7,
    activeMuscles: ['quads', 'calves', 'core'],
    contraindications: [],
    translations: {
      en: {
        name: 'March in Place',
        target: 'Gentle Low-Impact Pulse Raiser · 30s',
        tips: [
          'Lift knees steadily to comfortable hip level while swinging opposite arms.',
          'Land softly on the balls of your feet and keep chest tall.',
        ],
        midCue: 'Fifteen seconds left — pick up a brisk, steady march rhythm!',
      },
      hi: {
        name: 'मार्च इन प्लेस (हल्की कदमताल)',
        target: 'लो-इम्पैक्ट हार्ट रेट वार्म-अप · 30s',
        tips: [
          'एक जगह खड़े होकर आराम से घुटने ऊपर उठाएं और विपरीत हाथ चलाएं।',
          'पैरों को नरमी से जमीन पर रखें और रीढ़ सीधी बनाए रखें।',
        ],
        midCue: 'पंद्रह सेकंड बाकी — हल्की और तेज लय में कदमताल जारी रखें!',
      },
      zh: {
        name: '原地踏步',
        target: '温和低冲击心率提升 · 30s',
        tips: [
          '交替抬起双膝，同时自然前后摆动双臂。',
          '前脚掌轻柔落地，保持挺胸收腹与平稳呼吸。',
        ],
        midCue: '还剩十五秒，保持明快节奏继续原地踏步！',
      },
      ru: {
        name: 'Марш на месте',
        target: 'Мягкий низкоударный подъём пульса · 30с',
        tips: [
          'Ритмично поднимайте колени в комфортной амплитуде, активно работая руками.',
          'Приземляйтесь мягко на носок и держите осанку прямой.',
        ],
        midCue: 'Осталось пятнадцать секунд — держите бодрый темп марша!',
      },
    },
  },
  {
    id: 'warmup_jumping_jacks',
    equipment: 'no_equipment',
    category: 'cardio',
    isPro: false,
    workSeconds: 30,
    restSeconds: 15,
    kcalEstimate: 10,
    activeMuscles: ['quads', 'shoulders', 'calves', 'core'],
    contraindications: [],
    translations: {
      en: {
        name: 'Jumping Jacks',
        target: 'Full-Body Blood Flow Warm-Up · 30s',
        tips: [
          'Hop feet wide while sweeping both arms smoothly overhead.',
          'Land lightly on bent knees and exhale crisp rhythm on each rep.',
        ],
        midCue: 'Final stretch — smooth jumping jacks to wake up every muscle!',
      },
      hi: {
        name: 'जंपिंग जैक्स',
        target: 'फुल-बॉडी ब्लड फ्लो वार्म-अप · 30s',
        tips: [
          'दोनों पैर बाहर फैलाएं और हाथ सिर के ऊपर तालमेल से ले जाएं।',
          'हल्के घुटनों पर नरम लैंडिंग करें और पूरी लय बनाए रखें।',
        ],
        midCue: 'आखिरी चरण — पूरे शरीर में ब्लड फ्लो बढ़ाने के लिए ऊर्जा से करें!',
      },
      zh: {
        name: '开合跳热身',
        target: '全身血液循环激活 · 30s',
        tips: [
          '双脚向外轻跳开立，双臂同步向上画弧举过头顶。',
          '微屈膝轻柔缓冲落地，保持流畅呼吸节奏。',
        ],
        midCue: '最后冲刺，流畅开合跳激活全身肌肉！',
      },
      ru: {
        name: 'Прыжки «Джампинг Джек»',
        target: 'Полный разогрев и кровоток · 30с',
        tips: [
          'Прыжком разводите ноги в стороны и поднимайте прямые руки над головой.',
          'Приземляйтесь мягко на слегка согнутые колени в ровном темпе.',
        ],
        midCue: 'Финальный аккорд — энергично разогреваем всё тело!',
      },
    },
  },
];
