import {
  ExerciseDefinition,
  ExerciseId,
  WomensSubCategoryDefinition,
  WomensSubCategoryId,
} from '../types/workout';

export const WOMENS_EXERCISES: ExerciseDefinition[] = [
  // 1. Toning & Sculpting (Free Preview)
  {
    id: 'womens_glute_bridges',
    equipment: 'no_equipment',
    category: 'strength',
    isPro: false,
    workSeconds: 30,
    restSeconds: 15,
    repsSpec: { sets: 3, reps: 15 },
    kcalEstimate: 7,
    activeMuscles: ['glutes', 'core', 'back'],
    contraindications: [],
    translations: {
      en: {
        name: 'Glute Bridges',
        target: 'Glutes · Hips & Lower Back Toning',
        tips: [
          'Lie on your back with knees bent, feet hip-width apart, and press firmly through your heels.',
          'Lift your hips to form a straight line from shoulders to knees, squeeze your glutes for 2 seconds, then lower gently.',
        ],
        midCue: 'Keep your ribs tucked and avoid arching your lower back at the top.',
      },
      hi: {
        name: 'ग्लूट ब्रिजेस (Glute Bridges)',
        target: 'ग्लूट्स · हिप्स और कमर की टोनिंग',
        tips: [
          'पीठ के बल लेट जाएं, घुटने मोड़ें और पैरों को एड़ियों के सहारे मैट पर जमाएं।',
          'हिप्स को ऊपर उठाकर कंधों से घुटनों तक सीधी लाइन बनाएं, 2 सेकंड रोकें और धीरे नीचे लाएं।',
        ],
        midCue: 'पीठ को ज्यादा न मोड़ें, हिप्स उठाते समय ग्लूट्स और कोर को टाइट रखें।',
      },
      zh: {
        name: '臀桥 (Glute Bridges)',
        target: '臀部 · 髋部与下背紧致塑形',
        tips: [
          '仰卧屈膝，双脚与髋同宽平踩地面，重心稳稳落在脚后跟。',
          '收紧臀部向上推髋至肩髋膝成直线，顶峰停留 2 秒再缓慢下放。',
        ],
        midCue: '保持肋骨微收，顶峰发力集中于臀部而非腰部代偿。',
      },
      ru: {
        name: 'Ягодичный мостик (Glute Bridges)',
        target: 'Ягодицы · Тонус бёдер и поясницы',
        tips: [
          'Лягте на спину, согните колени на ширине бёдер и упритесь пятками в пол.',
          'Поднимите таз в ровную линию от плеч до колен, сожмите ягодицы на 2 секунды и плавно опуститесь.',
        ],
        midCue: 'Не прогибайте поясницу в верхней точке — удерживайте корпус стабильным.',
      },
    },
  },
  {
    id: 'womens_sumo_squats',
    equipment: 'no_equipment',
    category: 'strength',
    isPro: false,
    workSeconds: 30,
    restSeconds: 15,
    repsSpec: { sets: 3, reps: 12 },
    kcalEstimate: 9,
    activeMuscles: ['quads', 'glutes', 'core'],
    contraindications: ['knee'],
    translations: {
      en: {
        name: 'Sumo Squats',
        target: 'Inner Thighs · Glutes & Lower Body',
        tips: [
          'Step your feet wider than shoulder-width, point toes out 45 degrees, and clasp hands in front of your chest.',
          'Lower your hips straight down while pressing knees outward in line with your toes, then drive up through your heels.',
        ],
        midCue: 'Keep your chest upright and feel the inner-thigh and glute squeeze on every rise.',
      },
      hi: {
        name: 'सूमो स्क्वाट्स (Sumo Squats)',
        target: 'अंदरूनी जांघें · ग्लूट्स और लोअर बॉडी',
        tips: [
          'पैरों को कंधों से चौड़ा खोलें, पंजों को बाहर की ओर 45 डिग्री मोड़ें और हाथ छाती के सामने जोड़ें।',
          'पीठ सीधी रखकर हिप्स को नीचे लाएं, घुटनों को बाहर की ओर रखें और एड़ियों से दबाव देकर ऊपर उठें।',
        ],
        midCue: 'छाती सीधी रखें और ऊपर उठते समय जांघों के अंदरूनी हिस्से व ग्लूट्स को कसें।',
      },
      zh: {
        name: '相扑深蹲 (Sumo Squats)',
        target: '大腿内侧 · 臀部与下肢塑形',
        tips: [
          '双脚宽距站立，脚尖朝外约 45 度，双手合十置于胸前保持平衡。',
          '挺胸直背垂直下蹲，膝盖顺脚尖方向外展，脚跟发力稳稳站起。',
        ],
        midCue: '保持上身挺拔，感受每次起身时大腿内侧与臀部的紧致发力。',
      },
      ru: {
        name: 'Сумо-приседания (Sumo Squats)',
        target: 'Внутренняя поверхность бедра · Ягодицы',
        tips: [
          'Поставьте стопы шире плеч, разверните носки на 45 градусов наружу и сложите руки перед грудью.',
          'Опускайте таз вертикально вниз, разводя колени по линии носков, затем поднимитесь с опорой на пятки.',
        ],
        midCue: 'Держите спину ровно и сжимайте ягодицы на каждом подъёме.',
      },
    },
  },
  {
    id: 'womens_wall_pushups',
    equipment: 'no_equipment',
    category: 'strength',
    isPro: false,
    workSeconds: 30,
    restSeconds: 15,
    repsSpec: { sets: 3, reps: 12 },
    kcalEstimate: 6,
    activeMuscles: ['chest', 'arms', 'shoulders'],
    contraindications: [],
    translations: {
      en: {
        name: 'Wall Push-Ups',
        target: 'Chest · Arms & Shoulder Posture',
        tips: [
          'Stand at arm’s length facing a sturdy wall and place your palms flat at shoulder height.',
          'Bend your elbows at a 45-degree angle to bring your chest close to the wall while keeping your body straight, then press back cleanly.',
        ],
        midCue: 'Engage your core and avoid letting your hips sag or shoulders shrug toward your ears.',
      },
      hi: {
        name: 'वॉल पुश-अप्स (Wall Push-Ups)',
        target: 'चेस्ट · बाहें और कंधों की मजबूती',
        tips: [
          'दीवार से एक हाथ की दूरी पर खड़े हों और दोनों हथेलियों को कंधों की ऊंचाई पर दीवार पर रखें।',
          'शरीर को सीधा रखते हुए कोहनियों को मोड़कर छाती को दीवार के पास लाएं और धीरे से वापस धकेलें।',
        ],
        midCue: 'पेट को हल्का टाइट रखें और कंधों को कानों की तरफ न चढ़ने दें।',
      },
      zh: {
        name: '推墙俯卧撑 (Wall Push-Ups)',
        target: '胸部 · 手臂与肩背体态',
        tips: [
          '面向稳固墙面站立约一臂距离，双手与肩同高平贴墙面。',
          '保持身体成一条直线，曲肘约 45 度让胸部靠近墙面，再控制发力推回。',
        ],
        midCue: '核心微微收紧，全程不要塌腰或耸肩。',
      },
      ru: {
        name: 'Отжимания от стены (Wall Push-Ups)',
        target: 'Грудь · Руки и осанка плеч',
        tips: [
          'Встаньте на расстоянии вытянутых рук от стены и поставьте ладони на уровне плеч.',
          'Согните локти под углом 45 градусов, приближая грудь к стене с ровной спиной, и плавно отожмитесь назад.',
        ],
        midCue: 'Держите корпус прямым и не поднимайте плечи к ушам.',
      },
    },
  },
  {
    id: 'womens_side_leg_raises',
    equipment: 'no_equipment',
    category: 'strength',
    isPro: false,
    workSeconds: 30,
    restSeconds: 15,
    repsSpec: { sets: 3, reps: 15 },
    kcalEstimate: 6,
    activeMuscles: ['glutes', 'quads', 'core'],
    contraindications: [],
    translations: {
      en: {
        name: 'Side Leg Raises',
        target: 'Outer Hips · Side Glutes & Thighs',
        tips: [
          'Lie comfortably on your side with legs stacked straight and rest your head on your lower arm.',
          'Lift your top leg smoothly up about 45 degrees without rolling your hips backward, pause, and lower slowly (switch sides halfway or each set).',
        ],
        midCue: 'Lead the lift with your outer heel and keep your waist long and steady.',
      },
      hi: {
        name: 'साइड लेग रेजेस (Side Leg Raises)',
        target: 'आउटर हिप्स · साइड ग्लूट्स और जांघें',
        tips: [
          'करवट लेकर सीधे लेट जाएं, एक पैर दूसरे के ऊपर रखें और नीचे वाले हाथ से सिर को सहारा दें।',
          'हिप्स को पीछे झुकाए बिना ऊपर वाले पैर को लगभग 45 डिग्री तक उठाएं और धीरे नीचे लाएं (सेट के बीच साइड बदलें)।',
        ],
        midCue: 'पैर को एड़ी के सहारे नियंत्रित गति से उठाएं और कमर स्थिर रखें।',
      },
      zh: {
        name: '侧卧抬腿 (Side Leg Raises)',
        target: '髋部外侧 · 侧臀与大腿线条',
        tips: [
          '侧卧于瑜伽垫上双腿叠放伸直，下侧手臂垫在头下保持骨盆中立。',
          '骨盆保持稳定不后仰，控制发力将上方腿抬高约 45 度再缓慢放下（半程或每组换边）。',
        ],
        midCue: '脚后跟微领发力，感受臀中肌外侧的紧致收紧。',
      },
      ru: {
        name: 'Подъёмы ноги лёжа на боку (Side Leg Raises)',
        target: 'Внешняя поверхность бёдер · Ягодицы',
        tips: [
          'Лягте на бок с ровными ногами, опираясь головой на нижнюю руку.',
          'Плавно поднимайте верхнюю ногу примерно на 45 градусов, не заваливая таз назад, и медленно опускайте (меняйте сторону).',
        ],
        midCue: 'Тяните пятку вверх под контролем и не раскачивайте корпус.',
      },
    },
  },
  {
    id: 'womens_tricep_dips',
    equipment: 'no_equipment',
    category: 'strength',
    isPro: false,
    workSeconds: 30,
    restSeconds: 15,
    repsSpec: { sets: 3, reps: 10 },
    kcalEstimate: 7,
    activeMuscles: ['arms', 'shoulders', 'chest'],
    contraindications: [],
    translations: {
      en: {
        name: 'Tricep Chair Dips',
        target: 'Back of Arms · Toned Shoulders',
        tips: [
          'Sit on the edge of a sturdy chair or sofa with palms gripping beside your hips and knees bent comfortably.',
          'Slide hips just off the edge, bend elbows straight back to lower slowly, and press through your palms to lift back up.',
        ],
        midCue: 'Keep your back close to the chair edge and elbows pointing straight behind you.',
      },
      hi: {
        name: 'ट्राइसेप चेयर डिप्स (Tricep Chair Dips)',
        target: 'बाहों का पिछला हिस्सा · टोंड कंधे',
        tips: [
          'मजबूत कुर्सी या सोफे के किनारे बैठें और हथेलियों को हिप्स के पास टिकाएं।',
          'हिप्स को थोड़ा आगे लाएं, कोहनियों को पीछे मोड़कर शरीर को धीरे नीचे लाएं और हथेलियों से धकेलकर ऊपर आएं।',
        ],
        midCue: 'पीठ को कुर्सी के करीब रखें और कोहनियों को बाहर न फैलने दें।',
      },
      zh: {
        name: '椅子臂屈伸 (Tricep Chair Dips)',
        target: '手臂后侧 · 紧致大臂与肩部',
        tips: [
          '坐在稳固椅子前缘，双手扶稳髋部两侧椅沿，双膝自然微屈踩稳。',
          '臀部前移悬空后屈肘向后下沉身体，再用掌根发力推回原位。',
        ],
        midCue: '背部贴近椅沿垂直上下，双肘朝正后方不要外翻。',
      },
      ru: {
        name: 'Обратные отжимания от стула (Tricep Chair Dips)',
        target: 'Трицепсы · Подтянутые руки и плечи',
        tips: [
          'Сядьте на край устойчивого стула, упритесь ладонями рядом с бёдрами и согните колени.',
          'Сдвиньте таз вперёд, опуститесь вниз за счёт сгибания локтей назад и плавно выжмите себя вверх.',
        ],
        midCue: 'Держите спину близко к стулу, а локти направляйте строго назад.',
      },
    },
  },

  // 2. Low-Impact Fat Burn Cardio (Pro Locked)
  {
    id: 'womens_march_in_place',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 45,
    restSeconds: 15,
    kcalEstimate: 9,
    activeMuscles: ['quads', 'calves', 'core'],
    contraindications: [],
    translations: {
      en: {
        name: 'Brisk March in Place',
        target: 'Low-Impact Cardio · Fat Burn',
        tips: [
          'Stand tall with shoulders relaxed, core braced, and swing your arms naturally as you march briskly.',
          'Lift your knees briskly in rhythm while landing softly through the balls of your feet.',
        ],
        midCue: 'Keep the pace upbeat and pump your arms from the shoulders to boost calorie burn!',
      },
      hi: {
        name: 'तेज़ मार्च इन प्लेस (March in Place)',
        target: 'लो-इम्पैक्ट कार्डियो · फैट बर्न',
        tips: [
          'सीधे खड़े हों, कंधे ढीले रखें और पेट हल्का कसते हुए तेज़ लय में मार्च करें।',
          'हाथों को आगे-पीछे घुमाएं और घुटनों को आरामदायक ऊंचाई तक उठाकर हल्के कदम रखें।',
        ],
        midCue: 'सांस बराबर बनाए रखें और तेज़ कैलोरी बर्न के लिए हाथों को सक्रिय रखें!',
      },
      zh: {
        name: '原地活力踏步 (March in Place)',
        target: '低冲击有氧 · 温和燃脂',
        tips: [
          '挺胸收腹直立，双肩放松，双臂随迈步节奏自然前后摆动。',
          '交替轻快抬膝，前脚掌柔和落地以保护膝踝关节。',
        ],
        midCue: '保持轻快节奏与均匀呼吸，摆臂发力提升燃脂效率！',
      },
      ru: {
        name: 'Бодрый марш на месте (March in Place)',
        target: 'Щадящее кардио · Жиросжигание',
        tips: [
          'Встаньте ровно, подтяните живот и энергично работайте руками в такт шагам.',
          'Поднимайте колени ритмично и мягко приземляйтесь на носки без ударной нагрузки.',
        ],
        midCue: 'Держите бодрый темп и активно двигайте руками от плеч!',
      },
    },
  },
  {
    id: 'womens_standing_oblique_crunches',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 45,
    restSeconds: 15,
    kcalEstimate: 10,
    activeMuscles: ['core', 'quads', 'shoulders'],
    contraindications: [],
    translations: {
      en: {
        name: 'Standing Oblique Crunches',
        target: 'Side Waist · Love Handles & Core',
        tips: [
          'Place fingertips lightly behind your ears, elbows wide, and feet shoulder-width apart.',
          'Lift your right knee out toward your right elbow while crunching your side waist, then alternate smoothly side to side.',
        ],
        midCue: 'Squeeze your side waist on every knee lift—no neck pulling!',
      },
      hi: {
        name: 'स्टैंडिंग ऑब्लिक क्रंचेज (Standing Oblique Crunches)',
        target: 'कमर के साइड · साइड फैट और कोर',
        tips: [
          'उंगलियां कानों के पीछे हल्के से रखें, कोहनियां खुली रखें और पैर कंधों की चौड़ाई पर रखें।',
          'दायां घुटना बाहर से दाईं कोहनी की ओर उठाएं और साइड कमर को सिकोड़ें, फिर दूसरी तरफ दोहराएं।',
        ],
        midCue: 'गर्दन को आगे न खींचें—हर बार कमर की साइड मसल्स को महसूस करें!',
      },
      zh: {
        name: '站姿侧腹卷腹 (Standing Oblique Crunches)',
        target: '侧腰线条 · 收紧腰腹核心',
        tips: [
          '双手轻扶耳侧，双肘向两侧打开，双脚与肩同宽站立。',
          '侧向抬起膝盖靠向同侧手肘并主动挤压侧腰，左右交替流畅完成。',
        ],
        midCue: '双手不要抱头压颈，专注每一次侧腰发力收缩！',
      },
      ru: {
        name: 'Боковые скручивания стоя (Standing Oblique Crunches)',
        target: 'Талия · Косые мышцы и кор',
        tips: [
          'Коснитесь пальцами за ушами, раскройте локти и поставьте ноги на ширине плеч.',
          'Поднимайте колено в сторону к одноимённому локтю, сжимая бок, и плавно чередуйте стороны.',
        ],
        midCue: 'Не тяните голову руками — чувствуйте сжатие в области талии!',
      },
    },
  },
  {
    id: 'womens_step_jacks',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 45,
    restSeconds: 15,
    kcalEstimate: 10,
    activeMuscles: ['shoulders', 'calves', 'core'],
    contraindications: [],
    translations: {
      en: {
        name: 'Low-Impact Step Jacks',
        target: 'Full-Body Cardio · Joint-Friendly Burn',
        tips: [
          'Start upright with hands at your sides, then step one foot out wide while raising both arms smoothly overhead.',
          'Step back to center as arms lower, alternating left and right feet in a crisp, continuous flow.',
        ],
        midCue: 'Zero jumping, high energy—reach tall through your fingertips every rep!',
      },
      hi: {
        name: 'लो-इम्पैक्ट स्टेप जैक्स (Step Jacks)',
        target: 'फुल-बॉडी कार्डियो · जोड़ों के लिए सुरक्षित',
        tips: [
          'सीधे खड़े हों, एक पैर को बाहर की ओर रखें और साथ ही दोनों हाथ सिर के ऊपर ले जाएं।',
          'पैर को वापस बीच में लाते हुए हाथ नीचे लाएं और बारी-बारी दाएं-बाएं पैर से दोहराएं।',
        ],
        midCue: 'बिना कूदे तेज़ फैट बर्न—हर बार हाथों को पूरा ऊपर तक ले जाएं!',
      },
      zh: {
        name: '低冲击开合踏步 (Step Jacks)',
        target: '全身有氧 · 零跳跃护膝燃脂',
        tips: [
          '直立起始，向侧方迈出一步的同时双臂顺畅向上举过头顶。',
          '收脚回中时双臂下落，左右脚交替保持连贯轻快的节奏。',
        ],
        midCue: '全程无需跳跃却高效燃脂，每次举臂充分伸展至指尖！',
      },
      ru: {
        name: 'Шаговые джеки без прыжков (Step Jacks)',
        target: 'Всё тело · Кардио без нагрузки на колени',
        tips: [
          'Стоя прямо, отведите одну ногу в сторону и одновременно плавно поднимите руки над головой.',
          'Вернитесь в центр, опуская руки, и ритмично чередуйте левую и правую стороны.',
        ],
        midCue: 'Без прыжков, но с отличным расходом калорий — тянитесь вверх на каждом повторе!',
      },
    },
  },
  {
    id: 'womens_high_knee_marches',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 45,
    restSeconds: 15,
    kcalEstimate: 11,
    activeMuscles: ['core', 'quads', 'calves'],
    contraindications: [],
    translations: {
      en: {
        name: 'High-Knee Marches',
        target: 'Lower Belly · Heart Rate & Stamina',
        tips: [
          'Stand tall and drive one knee up toward waist height using your lower abs while keeping your torso upright.',
          'Alternate legs steadily without leaning backward, pumping opposite arms briskly.',
        ],
        midCue: 'Exhale gently on each knee lift to engage your deep lower belly!',
      },
      hi: {
        name: 'हाई-नी मार्चेस (High-Knee Marches)',
        target: 'लोअर बेली · स्टैमिना और फैट बर्न',
        tips: [
          'सीधे खड़े रहकर निचले पेट की ताकत से एक-एक घुटने को कमर की ऊंचाई तक ऊपर उठाएं।',
          'पीछे झुके बिना विपरीत हाथ को साथ चलाएं और लय बनाए रखें।',
        ],
        midCue: 'हर बार घुटना उठाते समय हल्की सांस छोड़ें और लोअर बेली को टाइट रखें!',
      },
      zh: {
        name: '高抬膝踏步 (High-Knee Marches)',
        target: '下腹激活 · 心肺耐力燃脂',
        tips: [
          '保持上身直立，用下腹力量依次将膝盖稳步抬高至腰部水平。',
          '躯干不要后仰，双臂配合对侧摆动保持平稳呼吸。',
        ],
        midCue: '每次抬膝轻呼气，精准激活下腹深层肌肉！',
      },
      ru: {
        name: 'Высокие марши коленями (High-Knee Marches)',
        target: 'Низ живота · Выносливость и тонус',
        tips: [
          'Держите спину прямо и поднимайте поочерёдно колени до уровня талии за счёт мышц низа живота.',
          'Не отклоняйтесь назад и помогайте себе энергичной работой противоположной руки.',
        ],
        midCue: 'Делайте лёгкий выдох на каждом подъёме колена, включайте нижний пресс!',
      },
    },
  },

  // 3. Belly & Core Toning (Pro Locked)
  {
    id: 'womens_plank_hold',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 40,
    restSeconds: 15,
    kcalEstimate: 9,
    activeMuscles: ['core', 'shoulders', 'back'],
    contraindications: [],
    translations: {
      en: {
        name: 'Core Toning Plank Hold',
        target: 'Deep Belly · Waist Tightening',
        tips: [
          'Rest on your forearms directly under your shoulders and extend legs straight into a firm plank line.',
          'Draw your navel gently toward your spine, squeeze your glutes, and keep your neck neutral.',
        ],
        midCue: 'Breathe steadily—keep hips level and imagine zipping up tight waist muscles!',
      },
      hi: {
        name: 'कोर टोनिंग प्लैंक होल्ड (Plank Hold)',
        target: 'गहरा कोर · कमर और पेट की टोनिंग',
        tips: [
          'कोहनियों को कंधों के ठीक नीचे रखें और पैरों को पीछे सीधा कर शरीर को एक सीध में टिकाएं।',
          'नाभि को अंदर रीढ़ की ओर खींचें, ग्लूट्स को हल्का कसें और गर्दन सीधी रखें।',
        ],
        midCue: 'सांस न रोकें—हिप्स को स्थिर रखें और पूरे पेट को टाइट महसूस करें!',
      },
      zh: {
        name: '核心紧致平板支撑 (Plank Hold)',
        target: '深层腹部 · 紧致腰线',
        tips: [
          '双肘垂直置于肩正下方支撑，双腿向后伸直使头肩髋踝成一条直线。',
          '肚脐微微内收贴近脊柱，臀部微夹紧，保持颈部自然放松。',
        ],
        midCue: '保持平稳深呼吸，不要塌腰或抬臀，感受腰腹收紧！',
      },
      ru: {
        name: 'Планка для тонуса кора (Plank Hold)',
        target: 'Глубокие мышцы живота · Подтянутая талия',
        tips: [
          'Опуститесь на предплечья строго под плечами и вытяните тело в ровную линию.',
          'Мягко подтяните пупок к позвоночнику, сожмите ягодицы и не запрокидывайте голову.',
        ],
        midCue: 'Дышите ровно — удерживайте таз на одном уровне и чувствуйте пресс!',
      },
    },
  },
  {
    id: 'womens_bird_dog',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 30,
    restSeconds: 15,
    repsSpec: { sets: 3, reps: 12 },
    kcalEstimate: 7,
    activeMuscles: ['core', 'back', 'glutes'],
    contraindications: [],
    translations: {
      en: {
        name: 'Bird-Dog Core Balance',
        target: 'Deep Core · Lower Back & Posture',
        tips: [
          'Start on all fours with wrists under shoulders and knees under hips, keeping a flat tabletop spine.',
          'Extend your right arm forward and left leg straight back without twisting your hips, pause, and switch sides.',
        ],
        midCue: 'Keep your belly button pulled in so your lower back stays completely still.',
      },
      hi: {
        name: 'बर्ड-डॉग बैलेंस (Bird-Dog)',
        target: 'डीप कोर · कमर और पॉश्चर सुधार',
        tips: [
          'दोनों हाथ और घुटनों के बल मैट पर आएं और पीठ को मेज की तरह सीधा रखें।',
          'दायां हाथ आगे और बायां पैर पीछे सीधा फैलाएं, 1 सेकंड रुकें और फिर साइड बदलें।',
        ],
        midCue: 'कमर को झुकने या घूमने न दें—नाभि को हल्का अंदर खींचकर संतुलन बनाएं।',
      },
      zh: {
        name: '鸟狗式核心平衡 (Bird-Dog)',
        target: '深层核心 · 护腰与体态矫正',
        tips: [
          '四足跪姿于垫上，手腕在肩下、膝盖在髋下，保持背部平直稳定。',
          '同时向前伸展右臂、向后伸直左腿，避免骨盆晃动，停留后交替换边。',
        ],
        midCue: '收紧腹部保持骨盆中立，动作慢而稳。',
      },
      ru: {
        name: 'Упражнение «Птица-собака» (Bird-Dog)',
        target: 'Глубокий кор · Поясница и осанка',
        tips: [
          'Встаньте на четвереньки с ровной спиной, ладони под плечами, колени под бёдрами.',
          'Вытяните правую руку вперёд и левую ногу назад без перекоса таза, задержитесь и смените сторону.',
        ],
        midCue: 'Удерживайте живот подтянутым, чтобы поясница оставалась неподвижной.',
      },
    },
  },
  {
    id: 'womens_dead_bug',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 30,
    restSeconds: 15,
    repsSpec: { sets: 3, reps: 12 },
    kcalEstimate: 8,
    activeMuscles: ['core', 'quads'],
    contraindications: [],
    translations: {
      en: {
        name: 'Dead Bug (Diastasis-Safe Core)',
        target: 'Deep Transversus Abs · Flat Belly',
        tips: [
          'Lie on your back with arms pointing straight up and knees bent at 90 degrees over your hips.',
          'Slowly lower your right arm overhead and straighten your left leg just above the floor while pressing your lower back firmly into the mat.',
        ],
        midCue: 'If your lower back lifts off the mat, keep the leg slightly higher and exhale slowly.',
      },
      hi: {
        name: 'डेड बग कोर (Dead Bug)',
        target: 'गहरा पेट · फ्लैट बेली (पीठ के लिए सुरक्षित)',
        tips: [
          'पीठ के बल लेटें, दोनों हाथ ऊपर सीधे करें और घुटनों को 90 डिग्री पर उठाएं।',
          'कमर को मैट से चिपकाए रखते हुए दायां हाथ पीछे और बायां पैर धीरे से नीचे फैलाएं, फिर बदलें।',
        ],
        midCue: 'कमर मैट से ऊपर न उठे—सांस छोड़ते हुए पेट की गहराई से नियंत्रण करें।',
      },
      zh: {
        name: '死虫式核心收腹 (Dead Bug)',
        target: '腹横肌深层 · 平坦小腹（产后友好）',
        tips: [
          '仰卧垫上，双臂垂直举向天花板，双腿屈膝抬起呈 90 度桌面位。',
          '下背紧贴地面，缓慢向后放低右臂并伸直左腿至离垫悬空，随后交替换边。',
        ],
        midCue: '全程保持下背紧贴垫面不悬空，呼气发力收紧小腹。',
      },
      ru: {
        name: '«Мёртвый жук» (Dead Bug)',
        target: 'Поперечная мышца живота · Плоский живот',
        tips: [
          'Лягте на спину, поднимите руки вертикально вверх и согните колени под углом 90 градусов над тазом.',
          'Прижав поясницу к коврику, медленно опустите правую руку назад и выпрямите левую ногу, затем смените стороны.',
        ],
        midCue: 'Не отрывайте поясницу от коврика — выдыхайте при вытяжении ноги.',
      },
    },
  },
  {
    id: 'womens_heel_touches',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 30,
    restSeconds: 15,
    repsSpec: { sets: 3, reps: 16 },
    kcalEstimate: 8,
    activeMuscles: ['core'],
    contraindications: [],
    translations: {
      en: {
        name: 'Alternating Heel Touches',
        target: 'Obliques · Sculpted Waistline',
        tips: [
          'Lie on your back with knees bent, feet flat, and lift your shoulder blades slightly off the mat.',
          'Crunch sideways to tap your right hand toward your right heel, then glide smoothly to tap your left heel.',
        ],
        midCue: 'Keep your chin relaxed away from your chest and focus the squeeze on your obliques.',
      },
      hi: {
        name: 'हील टचेस (Heel Touches)',
        target: 'साइड कमर · स्लिम वेस्टलाइन',
        tips: [
          'पीठ के बल लेटकर घुटने मोड़ें और कंधों को मैट से हल्का ऊपर उठाएं।',
          'बारी-बारी से दाएं हाथ से दाईं एड़ी और बाएं हाथ से बाईं एड़ी को छूने के लिए साइड में झुकें।',
        ],
        midCue: 'गर्दन को ढीला रखें और कमर की दोनों साइड मसल्स पर पूरा फोकस रखें।',
      },
      zh: {
        name: '仰卧交替摸脚跟 (Heel Touches)',
        target: '腹内外斜肌 · 紧致小蛮腰',
        tips: [
          '仰卧屈膝双脚平踩地面，微抬肩胛骨离垫，双眼看向斜上方。',
          '用侧腹发力向左右交替摆动上身，分别用指尖轻触同侧脚跟。',
        ],
        midCue: '下巴与胸口保持一拳距离，全程用侧腰发力而非脖子。',
      },
      ru: {
        name: 'Касания пяток (Heel Touches)',
        target: 'Косые мышцы · Очерченная талия',
        tips: [
          'Лягте на спину с согнутыми коленями и слегка приподнимите лопатки от пола.',
          'Выполняйте боковые сгибания корпуса, поочерёдно касаясь правой рукой правой пятки и левой — левой.',
        ],
        midCue: 'Не прижимайте подбородок к груди — концентрируйтесь на сжатии боков.',
      },
    },
  },
  {
    id: 'womens_pelvic_tilts',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 30,
    restSeconds: 15,
    repsSpec: { sets: 3, reps: 15 },
    kcalEstimate: 6,
    activeMuscles: ['core', 'glutes', 'back'],
    contraindications: [],
    translations: {
      en: {
        name: 'Pelvic Tilts (Lower Belly & Pelvic Floor)',
        target: 'Lower Abs · Pelvic Floor & Back Relief',
        tips: [
          'Lie on your back with knees bent and feet flat, relaxing your arms comfortably alongside your body.',
          'Exhale to gently tilt your pelvis upward so your lower back flattens into the mat, squeeze your lower belly and pelvic floor for 2 seconds, then release.',
        ],
        midCue: 'Keep the motion small, controlled, and deeply focused on the lower core.',
      },
      hi: {
        name: 'पेल्विक टिल्ट्स (Pelvic Tilts)',
        target: 'निचला पेट · पेल्विक फ्लोर और कमर राहत',
        tips: [
          'पीठ के बल लेट जाएं, घुटने मोड़ें और दोनों हाथ शरीर के बगल में आराम से रखें।',
          'सांस छोड़ते हुए कमर के निचले हिस्से को मैट से सटाएं, नाभि के नीचे के हिस्से को 2 सेकंड दबाएं और ढीला छोड़ें।',
        ],
        midCue: 'यह छोटा पर बहुत असरदार मूव है—धीमे नियंत्रण और सांस के साथ करें।',
      },
      zh: {
        name: '骨盆卷动倾角 (Pelvic Tilts)',
        target: '下腹深层 · 盆底肌与下背舒缓',
        tips: [
          '仰卧屈膝双脚踩垫，双臂自然平放于身体两侧，肩膀完全放松。',
          '呼气时轻柔向上卷动骨盆使下腰贴实垫面，收紧下腹与盆底肌 2 秒后还原。',
        ],
        midCue: '动作幅度不在大，专注下腹与盆底的精细唤醒与稳定控制。',
      },
      ru: {
        name: 'Наклоны таза (Pelvic Tilts)',
        target: 'Низ живота · Тазовое дно и поясница',
        tips: [
          'Лягте на спину с согнутыми коленями и спокойно положите руки вдоль корпуса.',
          'На выдохе мягко подкрутите таз вверх, прижав поясницу к коврику, удержите низ живота 2 секунды и расслабьте.',
        ],
        midCue: 'Движение небольшое и плавное — сосредоточьтесь на глубоком контроле.',
      },
    },
  },

  // 4. PCOS, Hormonal Balance & Period Comfort Yoga (Pro Locked)
  {
    id: 'womens_butterfly_pose',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 45,
    restSeconds: 15,
    kcalEstimate: 5,
    activeMuscles: ['glutes', 'quads', 'core'],
    contraindications: [],
    translations: {
      en: {
        name: 'Butterfly Pose (Baddha Konasana)',
        target: 'PCOS Support · Pelvic Circulation & Hip Opening',
        tips: [
          'Sit tall with soles of your feet pressed together and clasp your feet gently with both hands.',
          'Allow knees to relax toward the mat or flutter smoothly like butterfly wings while breathing deeply into your belly.',
        ],
        midCue: 'Soften your shoulders and feel gentle warmth and relaxation in your hips and pelvis.',
      },
      hi: {
        name: 'तितली आसन / बद्ध कोणासन (Butterfly Pose)',
        target: 'PCOS राहत · पेल्विक ब्लड फ्लो और पीरियड आराम',
        tips: [
          'सीधे बैठकर दोनों पैरों के तलवों को आपस में मिलाएं और हाथों से पंजों को आराम से पकड़ें।',
          'गहरी सांस लेते हुए घुटनों को तितली के पंखों की तरह धीरे-धीरे ऊपर-नीचे हिलाएं या शांत टिकाएं।',
        ],
        midCue: 'कंधों को ढीला रखें और पेल्विक हिस्से में हल्के खिंचाव व आराम को महसूस करें।',
      },
      zh: {
        name: '蝴蝶式 (Baddha Konasana)',
        target: 'PCOS 调理 · 盆腔循环与经期舒缓',
        tips: [
          '端坐垫上将双脚脚掌相对合拢，双手轻握脚尖并保持脊柱挺直。',
          '随深呼吸轻轻上下扇动双膝或自然下沉放松，舒缓骨盆紧张。',
        ],
        midCue: '双肩下沉，感受骨盆与髋关节逐渐温暖舒展。',
      },
      ru: {
        name: 'Поза бабочки (Баддха Конасана)',
        target: 'Поддержка при СПКЯ · Кровообращение малого таза',
        tips: [
          'Сядьте с прямой спиной, соедините стопы вместе и мягко обхватите их ладонями.',
          'Спокойно покачивайте коленями как крыльями бабочки или расслабьте бёдра с глубоким дыханием.',
        ],
        midCue: 'Расслабьте плечи и направьте мягкое тепло и свободу в область таза.',
      },
    },
  },
  {
    id: 'womens_cobra_pose',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 30,
    restSeconds: 15,
    kcalEstimate: 5,
    activeMuscles: ['back', 'core', 'shoulders'],
    contraindications: [],
    translations: {
      en: {
        name: 'Cobra Pose (Bhujangasana)',
        target: 'Hormonal Balance · Lower Back & Ovarian Stimulation',
        tips: [
          'Lie face-down, place palms under your shoulders with elbows tucked close, and press lightly to lift your chest.',
          'Keep your lower pelvis grounded and breathe slowly to release lower-back and abdominal tension.',
        ],
        midCue: 'Avoid straining your neck—open your chest gently and inhale deeply.',
      },
      hi: {
        name: 'भुजंगासन (Cobra Pose)',
        target: 'हार्मोनल संतुलन · कमर दर्द व पीरियड क्रैम्प्स राहत',
        tips: [
          'पेट के बल लेटकर हथेलियां कंधों के नीचे रखें और कोहनियां सटाकर छाती को धीरे ऊपर उठाएं।',
          'नाभि के नीचे का हिस्सा मैट पर रहने दें और गहरी सांस लेकर कमर व पेट का तनाव छोड़ें।',
        ],
        midCue: 'गर्दन को पीछे ज्यादा न मोड़ें—हल्का खिंचाव और शांत सांस बनाए रखें।',
      },
      zh: {
        name: '眼镜蛇式 (Bhujangasana)',
        target: '内分泌平衡 · 下背舒缓与温和激活腹部',
        tips: [
          '俯卧垫上，掌心置肩下且双肘贴身，吸气轻柔抬起胸腔。',
          '保持下骨盆贴垫，用缓慢深长的呼吸缓解腰背酸胀。',
        ],
        midCue: '颈部保持自然延展，温和打开胸廓并深呼吸。',
      },
      ru: {
        name: 'Поза кобры (Бхуджангасана)',
        target: 'Гормональный баланс · Снятие боли в пояснице',
        tips: [
          'Лягте на живот, поставьте ладони под плечи, прижмите локти и мягко приподнимите грудь.',
          'Таз остаётся на коврике — дышите медленно, снимая зажимы в пояснице и животе.',
        ],
        midCue: 'Не заламывайте шею — раскрывайте грудную клетку мягко и с глубоким вдохом.',
      },
    },
  },
  {
    id: 'womens_cat_cow',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 45,
    restSeconds: 15,
    kcalEstimate: 5,
    activeMuscles: ['back', 'core', 'shoulders'],
    contraindications: [],
    translations: {
      en: {
        name: 'Cat-Cow Stretch (Marjaryasana)',
        target: 'Cramp Relief · Pelvic Mobility & Spine',
        tips: [
          'On hands and knees, inhale to drop your belly gently and lift your gaze softly (Cow).',
          'Exhale to round your spine smoothly upward toward the ceiling while tucking your tailbone (Cat).',
        ],
        midCue: 'Let your breath guide every slow wave through your lower back and hips.',
      },
      hi: {
        name: 'मार्जरी आसन / कैट-काउ (Cat-Cow Stretch)',
        target: 'पीरियड क्रैम्प्स राहत · रीढ़ और पेल्विक लचीलापन',
        tips: [
          'हाथों और घुटनों के बल आएं; सांस अंदर लेते हुए पेट को हल्का नीचे झुकाएं और ऊपर देखें।',
          'सांस छोड़ते हुए पीठ को गोल कर ऊपर उठाएं और ठुड्डी को छाती की ओर लाएं।',
        ],
        midCue: 'हर सांस के साथ धीमी, आरामदायक गति से कमर की जकड़न को पिघलने दें।',
      },
      zh: {
        name: '猫牛式伸展 (Cat-Cow Stretch)',
        target: '经期不适舒缓 · 骨盆灵活性与脊柱放松',
        tips: [
          '四足跪姿，吸气时轻沉腰腹、微抬胸口与视线（牛式）。',
          '呼气时柔和弓背推向天花板，轻收尾骨与下巴（猫式）。',
        ],
        midCue: '跟随呼吸一吸一呼缓缓波动脊柱，释放骨盆与下背紧绷。',
      },
      ru: {
        name: 'Кошка-Корова (Cat-Cow Stretch)',
        target: 'Снятие спазмов · Подвижность таза и спины',
        tips: [
          'На четвереньках на вдохе мягко прогните поясницу и посмотрите вперёд (Корова).',
          'На выдохе плавно округлите спину вверх к потолку, подкручивая таз (Кошка).',
        ],
        midCue: 'Двигайтесь в ритме дыхания, мягко расслабляя поясницу и низ живота.',
      },
    },
  },
  {
    id: 'womens_child_pose',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 45,
    restSeconds: 15,
    kcalEstimate: 4,
    activeMuscles: ['back', 'glutes', 'shoulders'],
    contraindications: [],
    translations: {
      en: {
        name: "Wide Child's Pose (Balasana)",
        target: 'Period Comfort · Stress & Fatigue Relief',
        tips: [
          'Kneel with knees wide apart, sit hips comfortably back onto your heels, and fold your torso between your thighs.',
          'Rest your forehead on the mat and reach arms softly forward while breathing into your lower back.',
        ],
        midCue: 'Let your belly stay soft and relaxed with every slow, calming exhale.',
      },
      hi: {
        name: 'बालासन (Child’s Pose)',
        target: 'पीरियड कम्फर्ट · तनाव और थकान से राहत',
        tips: [
          'घुटनों को हल्का चौड़ा खोलकर एड़ियों पर बैठें और शरीर को धीरे से आगे झुकाएं।',
          'माथे को मैट पर आराम से टिकाएं, हाथ आगे फैलाएं और कमर में गहरी सांस लें।',
        ],
        midCue: 'हर धीमी सांस के साथ पेट और कमर को पूरी तरह ढीला व शांत छोड़ दें।',
      },
      zh: {
        name: '宽距婴儿式 (Balasana)',
        target: '经期舒缓 · 缓解疲劳与压力',
        tips: [
          '双膝微微打开，臀部舒适坐向脚跟，上身自然向前折叠于双腿之间。',
          '额头轻触垫面，双臂前伸，专注在腰背部感受深长呼吸。',
        ],
        midCue: '每一次缓慢呼气都让小腹与下背彻底放松柔软。',
      },
      ru: {
        name: 'Широкая поза ребёнка (Баласана)',
        target: 'Комфорт в критические дни · Снятие усталости',
        tips: [
          'Разведите колени чуть шире, опустите таз на пятки и мягко наклоните корпус между бёдер.',
          'Опустите лоб на коврик, вытяните руки вперёд и спокойно дышите в поясницу.',
        ],
        midCue: 'С каждым плавным выдохом полностью расслабляйте живот и спину.',
      },
    },
  },
  {
    id: 'womens_legs_up_wall',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 60,
    restSeconds: 15,
    kcalEstimate: 4,
    activeMuscles: ['glutes', 'calves', 'back'],
    contraindications: [],
    translations: {
      en: {
        name: 'Legs-Up-The-Wall (Viparita Karani)',
        target: 'Hormonal Calm · Bloating & Swollen Legs Relief',
        tips: [
          'Lie on your back with hips close to a wall and rest both legs comfortably straight up against the wall.',
          'Place hands lightly on your belly or open to the sides, close your eyes, and breathe deeply.',
        ],
        midCue: 'Feel heaviness drain from your legs and tension melt from your pelvic floor.',
      },
      hi: {
        name: 'विपरीत करणी (Legs-Up-The-Wall)',
        target: 'हार्मोनल शांति · सूजन, थकान और ब्लोटिंग राहत',
        tips: [
          'दीवार के पास पीठ के बल लेट जाएं और दोनों पैरों को आराम से दीवार के सहारे ऊपर सीधा टिका दें।',
          'हाथ पेट पर या बगल में आराम से रखें, आंखें बंद करें और गहरी शांत सांस लें।',
        ],
        midCue: 'पैरों की थकान को कम होते हुए और मन को पूरी तरह शांत होते महसूस करें।',
      },
      zh: {
        name: '靠墙倒箭式 (Viparita Karani)',
        target: '平衡内分泌 · 消除腿部水肿与胀气',
        tips: [
          '仰卧并将臀部贴近墙面，双腿自然舒适地垂直靠在墙上放松。',
          '双手轻放腹部或身体两侧，闭眼进行缓慢均匀的腹式呼吸。',
        ],
        midCue: '感受双腿肿胀与骨盆压力逐渐释放，身心进入深度宁静。',
      },
      ru: {
        name: 'Ноги на стене (Випарита Карани)',
        target: 'Гормональный покой · Отёки и вздутие',
        tips: [
          'Лягте на спину ягодицами близко к стене и спокойно обоприте прямые ноги о стену.',
          'Положите ладони на живот или в стороны, прикройте глаза и дышите глубоко.',
        ],
        midCue: 'Почувствуйте, как уходит тяжесть из ног и расслабляется тазовое дно.',
      },
    },
  },
  {
    id: 'womens_anulom_vilom',
    equipment: 'no_equipment',
    category: 'pro',
    isPro: true,
    workSeconds: 60,
    restSeconds: 15,
    kcalEstimate: 4,
    activeMuscles: ['core', 'chest', 'shoulders'],
    contraindications: [],
    translations: {
      en: {
        name: 'Anulom Vilom (Alternate Nostril Breathing)',
        target: 'PCOS Stress & Mood Balance · Endocrine Calm',
        tips: [
          'Sit comfortably cross-legged with spine tall; gently close your right nostril with your thumb and inhale slowly through the left.',
          'Close the left nostril with your ring finger, exhale calmly through the right, then inhale right and exhale left.',
        ],
        midCue: 'Keep every breath silent, smooth, and unhurried to soothe stress hormones.',
      },
      hi: {
        name: 'अनुलोम-विलोम प्राणायाम (Anulom Vilom)',
        target: 'PCOS तनाव और मूड संतुलन · शांत मन',
        tips: [
          'सुखासन में सीधी रीढ़ रखकर बैठें; अंगूठे से दाईं नाक बंद कर बाईं से धीमी गहरी सांस लें।',
          'बाईं नाक बंद कर दाईं से धीरे सांस छोड़ें, फिर दाईं से लेकर बाईं से बाहर छोड़ें।',
        ],
        midCue: 'सांस बिना आवाज और बिना जल्दबाज़ी के लें—इससे तनाव और हार्मोन संतुलित रहते हैं।',
      },
      zh: {
        name: '交替鼻孔呼吸 (Anulom Vilom)',
        target: 'PCOS 减压与情绪平衡 · 调节神经内分泌',
        tips: [
          '舒适盘坐保持脊柱挺直；右手拇指轻按右鼻孔，从左鼻孔缓慢深吸气。',
          '换无名指轻按左鼻孔从右侧缓缓呼出，随后右侧吸气、左侧呼出交替进行。',
        ],
        midCue: '呼吸全程轻柔无声、从容不迫，帮助平稳情绪与皮质醇。',
      },
      ru: {
        name: 'Анулом Вилом (Попеременное дыхание)',
        target: 'Снижение кортизола при СПКЯ · Баланс настроения',
        tips: [
          'Сядьте с прямой спиной; мягко закройте правую ноздрю большим пальцем и сделайте спокойный вдох через левую.',
          'Закройте левую ноздрю безымянным пальцем, выдохните через правую, затем вдохните через правую и выдохните через левую.',
        ],
        midCue: 'Дышите бесшумно, плавно и без спешки, мягко успокаивая нервную систему.',
      },
    },
  },
];

export const WOMENS_SUBCATEGORIES: WomensSubCategoryDefinition[] = [
  {
    id: 'toning_sculpting',
    isPro: false,
    exerciseIds: [
      'womens_glute_bridges',
      'womens_sumo_squats',
      'womens_wall_pushups',
      'womens_side_leg_raises',
      'womens_tricep_dips',
    ],
    translations: {
      en: {
        title: 'Toning & Sculpting',
        subtitle: 'Glutes, inner thighs, arms & posture with sets and reps',
        badgeLabel: 'Free Preview',
      },
      hi: {
        title: 'टोनिंग और स्कल्प्टिंग',
        subtitle: 'ग्लूट्स, जांघें, बाहें और पॉश्चर के लिए सेट्स व रेप्स रूटीन',
        badgeLabel: 'फ्री प्रीव्यू',
      },
      zh: {
        title: '紧致塑形',
        subtitle: '臀腿、大臂与优雅体态分组次数训练',
        badgeLabel: '免费体验',
      },
      ru: {
        title: 'Тонус и рельеф',
        subtitle: 'Ягодицы, бёдра, руки и осанка по подходам и повторам',
        badgeLabel: 'Бесплатно',
      },
    },
  },
  {
    id: 'low_impact_cardio',
    isPro: true,
    exerciseIds: [
      'womens_march_in_place',
      'womens_standing_oblique_crunches',
      'womens_step_jacks',
      'womens_high_knee_marches',
    ],
    translations: {
      en: {
        title: 'Low-Impact Fat Burn Cardio',
        subtitle: 'Joint-friendly rhythmic moves that burn calories without jumping',
        badgeLabel: 'Pro',
      },
      hi: {
        title: 'लो-इम्पैक्ट फैट बर्न कार्डियो',
        subtitle: 'जोड़ों पर दबाव डाले बिना तेज़ कैलोरी बर्न कार्डियो',
        badgeLabel: 'Pro',
      },
      zh: {
        title: '低冲击燃脂有氧',
        subtitle: '无跳跃护膝关节，轻松提升心率高效燃脂',
        badgeLabel: 'Pro',
      },
      ru: {
        title: 'Щадящее жиросжигающее кардио',
        subtitle: 'Ритмичные движения без прыжков и ударной нагрузки',
        badgeLabel: 'Pro',
      },
    },
  },
  {
    id: 'belly_core',
    isPro: true,
    exerciseIds: [
      'womens_plank_hold',
      'womens_bird_dog',
      'womens_dead_bug',
      'womens_heel_touches',
      'womens_pelvic_tilts',
    ],
    translations: {
      en: {
        title: 'Belly & Core Toning',
        subtitle: 'Deep core, diastasis-safe lower belly & waistline sculpting',
        badgeLabel: 'Pro',
      },
      hi: {
        title: 'बेली और कोर टोनिंग',
        subtitle: 'गहरा कोर, निचले पेट और कमर की विशेष टोनिंग',
        badgeLabel: 'Pro',
      },
      zh: {
        title: '腹部与核心紧致',
        subtitle: '深层腹横肌、产后友好下腹与腰线雕刻',
        badgeLabel: 'Pro',
      },
      ru: {
        title: 'Тонус живота и кора',
        subtitle: 'Глубокий пресс, низ живота и подтянутая талия',
        badgeLabel: 'Pro',
      },
    },
  },
  {
    id: 'pcos_hormonal_yoga',
    isPro: true,
    exerciseIds: [
      'womens_butterfly_pose',
      'womens_cobra_pose',
      'womens_cat_cow',
      'womens_child_pose',
      'womens_legs_up_wall',
      'womens_anulom_vilom',
    ],
    translations: {
      en: {
        title: 'PCOS, Hormonal Balance & Period Comfort Yoga',
        subtitle: 'Restorative pelvic flow & calming pranayama for hormonal wellness',
        badgeLabel: 'Pro',
      },
      hi: {
        title: 'PCOS, हार्मोनल बैलेंस और पीरियड कम्फर्ट योगा',
        subtitle: 'हार्मोनल संतुलन, क्रैम्प्स राहत और मानसिक शांति के लिए विशेष योगा',
        badgeLabel: 'Pro',
      },
      zh: {
        title: 'PCOS、内分泌平衡与经期舒缓瑜伽',
        subtitle: '温润骨盆流动与调息呼吸，舒缓经期不适与压力',
        badgeLabel: 'Pro',
      },
      ru: {
        title: 'Йога при СПКЯ, для гормонов и комфорта в критические дни',
        subtitle: 'Мягкая практика для малого таза и успокаивающее дыхание',
        badgeLabel: 'Pro',
      },
    },
  },
];

const WOMENS_BY_ID = new Map<ExerciseId, ExerciseDefinition>(
  WOMENS_EXERCISES.map((ex) => [ex.id, ex]),
);

const WOMENS_YOGA_ID_SET = new Set<ExerciseId>([
  'womens_butterfly_pose',
  'womens_cobra_pose',
  'womens_cat_cow',
  'womens_child_pose',
  'womens_legs_up_wall',
  'womens_anulom_vilom',
]);

export function isWomensYogaPoseId(id: ExerciseId): boolean {
  return WOMENS_YOGA_ID_SET.has(id);
}

export function getWomensSubCategoryDef(subCatId: WomensSubCategoryId): WomensSubCategoryDefinition {
  return WOMENS_SUBCATEGORIES.find((c) => c.id === subCatId) ?? WOMENS_SUBCATEGORIES[0];
}

export function getWomensSubCategoryExercises(subCatId: WomensSubCategoryId): ExerciseDefinition[] {
  const def = getWomensSubCategoryDef(subCatId);
  return def.exerciseIds
    .map((id) => WOMENS_BY_ID.get(id))
    .filter((ex): ex is ExerciseDefinition => Boolean(ex));
}
