export type CompliancePageId = 'about' | 'contact' | 'privacy' | 'terms' | 'disclaimer';

export interface ComplianceSectionBlock {
  heading: string;
  body: string;
}

export interface LocalizedCompliancePage {
  tabLabel: string;
  title: string;
  subtitle: string;
  sections: ComplianceSectionBlock[];
}

export type CompliancePageEntry = {
  id: CompliancePageId;
  en: LocalizedCompliancePage;
  hi: LocalizedCompliancePage;
};

export const SUPPORT_CONTACT_EMAIL = 'myhousegymtrainer.akg.help@gmail.com';

export const COMPLIANCE_PAGES: CompliancePageEntry[] = [
  {
    id: 'about',
    en: {
      tabLabel: 'About Us',
      title: 'About My House Gym Trainer',
      subtitle: 'Accessible, multilingual home & dumbbell fitness coaching built for real schedules.',
      sections: [
        {
          heading: 'Our Mission',
          body: 'My House Gym Trainer was created to make guided strength training, warm-ups, cardio circuits, and yoga accessible right from home—without requiring expensive gym memberships or complicated hardware.',
        },
        {
          heading: 'Interactive Coaching & Multilingual Support',
          body: 'Our animated 360° posture viewer, muscle target heatmaps, progressive overload schedules, and voice cues support English, Hindi, Chinese, and Russian so users across regions can train safely with clear form guidance.',
        },
        {
          heading: 'Editorial Standards',
          body: 'All Fitness & Nutrition Guides published on this site are original, practical resources focused on safe exercise mechanics, sustainable Indian & global nutrition habits, and steady recovery.',
        },
      ],
    },
    hi: {
      tabLabel: 'हमारे बारे में (About Us)',
      title: 'My House Gym Trainer के बारे में',
      subtitle: 'घर से सुरक्षित और सुलभ फिटनेस, डंबल वर्कआउट और योगा गाइडेंस।',
      sections: [
        {
          heading: 'हमारा उद्देश्य',
          body: 'My House Gym Trainer का उद्देश्य महंगे जिम या भारी मशीनों के बिना हर व्यक्ति तक घर बैठे सुरक्षित स्ट्रेंथ ट्रेनिंग, वार्म-अप, कार्डियो और योगा की सही जानकारी पहुँचाना है।',
        },
        {
          heading: '360° पोस्चर व्यूअर और बहुभाषी वॉइस कोच',
          body: 'हमारा 360° एक्सरसाइज़ व्यूअर, मसल हीटमैप और 4 भाषाओं (English, हिन्दी, 中文, Русский) का वॉइस गाइड हर उम्र के यूज़र्स को सही फॉर्म के साथ अभ्यास करने में मदद करता है।',
        },
        {
          heading: 'मूल फिटनेस व डाइट गाइड्स',
          body: 'यहां प्रकाशित सभी फिटनेस और न्यूट्रिशन लेख व्यावहारिक विज्ञान, भारतीय व वैश्विक संतुलित आहार और चोट-मुक्त व्यायाम आदतों पर आधारित हैं।',
        },
      ],
    },
  },
  {
    id: 'contact',
    en: {
      tabLabel: 'Contact Us',
      title: 'Contact Us & Support',
      subtitle: 'Reach our support team directly or use the Instant AI Help Desk below.',
      sections: [
        {
          heading: 'Official Support Email',
          body: `For subscription help, feedback, partnership inquiries, or compliance questions, write to us at ${SUPPORT_CONTACT_EMAIL}. We typically respond within 24–48 business hours.`,
        },
        {
          heading: 'Instant Self-Service Resolution',
          body: 'If you changed devices, cleared browser data, or need help with an app glitch or payment receipt, use the Instant AI Help Desk right inside this tab or click "Already Paid? Restore Pro" in My Subscription.',
        },
      ],
    },
    hi: {
      tabLabel: 'संपर्क करें (Contact Us)',
      title: 'संपर्क करें और सहायता केंद्र',
      subtitle: 'ईमेल द्वारा संपर्क करें या नीचे दिए इंस्टेंट AI हेल्प डेस्क से तुरंत मदद पाएं।',
      sections: [
        {
          heading: 'आधिकारिक सहायता ईमेल',
          body: `सब्सक्रिप्शन, सुझाव या किसी भी सहायता के लिए हमें ${SUPPORT_CONTACT_EMAIL} पर ईमेल करें। हमारी टीम सामान्यतः 24 से 48 कार्य घंटों में उत्तर देती है।`,
        },
        {
          heading: 'तुरंत ऑटो-सहायता',
          body: 'यदि आपने फोन बदला है, ब्राउज़र डेटा साफ़ किया है, या पेमेंट स्क्रीनशॉट व किसी ऐप समस्या के लिए मदद चाहिए, तो नीचे दिए Instant AI Help Desk का उपयोग करें।',
        },
      ],
    },
  },
  {
    id: 'privacy',
    en: {
      tabLabel: 'Privacy Policy',
      title: 'Privacy Policy',
      subtitle: 'How My House Gym Trainer handles local fitness progress, cloud Pro recovery, and cookies.',
      sections: [
        {
          heading: '1. Workout Logs & Local Browser Storage',
          body: 'Your workout streaks, weight logs, BMI calculator inputs, custom 30-day plan progress, and language preferences are saved locally in your browser (localStorage) so your data stays private on your own device.',
        },
        {
          heading: '2. Email / Mobile Recovery & Support Tickets',
          body: 'When you voluntarily enter an Email or 10-digit Mobile Number during Pro checkout, VIP activation, or Help Desk submission, we store that contact identifier along with subscription status/expiry and ticket details in secure cloud storage solely to restore Pro access across devices and resolve support requests. We never sell personal contact details.',
        },
        {
          heading: '3. AI Voice Coach & Help Desk Processing',
          body: 'Questions sent to the Live AI Voice Coach and screenshots/issues submitted to the Instant AI Help Desk are processed securely via our server-side API endpoints to generate responses and extract support ticket metadata.',
        },
        {
          heading: '4. Advertising & Google AdSense Disclosure',
          body: 'Third-party vendors, including Google, may use cookies or device identifiers to serve ads based on prior visits to this website or other sites. Users may manage or opt out of personalized advertising via Google Ads Settings (https://adssettings.google.com) or browser cookie controls.',
        },
      ],
    },
    hi: {
      tabLabel: 'गोपनीयता नीति (Privacy)',
      title: 'गोपनीयता नीति (Privacy Policy)',
      subtitle: 'आपका वर्कआउट डेटा, प्रो रिकवरी जानकारी और विज्ञापन कुकीज़ कैसे प्रबंधित की जाती हैं।',
      sections: [
        {
          heading: '1. लोकल वर्कआउट और प्रोग्रेस डेटा',
          body: 'आपका वर्कआउट स्ट्रीक, वज़न लॉग, BMI प्रोफाइल, 30-दिन की प्रगति और भाषा विकल्प मुख्य रूप से आपके ब्राउज़र के localStorage में सुरक्षित रहते हैं।',
        },
        {
          heading: '2. ईमेल / मोबाइल नंबर और क्लाउड रिकवरी',
          body: 'जब आप Pro प्लान खरीदते समय, VIP कोड सक्रिय करते समय या हेल्प डेस्क में अपना ईमेल या 10 अंकों का मोबाइल नंबर देते हैं, तो इसका उपयोग केवल दूसरे फोन पर Pro बहाल करने और सहायता टिकट हल करने के लिए किया जाता है। हम आपका डेटा किसी तीसरे पक्ष को नहीं बेचते।',
        },
        {
          heading: '3. AI कोच और हेल्प डेस्क प्रोसेसिंग',
          body: 'लाइव AI कोच और इंस्टेंट AI हेल्प डेस्क में भेजे गए प्रश्न व सहायता स्क्रीनशॉट हमारे सुरक्षित सर्वर रूट्स द्वारा प्रोसेस किए जाते हैं।',
        },
        {
          heading: '4. विज्ञापन और Google AdSense कुकीज़',
          body: 'Google सहित थर्ड-पार्टी विज्ञापनदाता पिछले विज़िट्स के आधार पर विज्ञापन दिखाने के लिए कुकीज़ का उपयोग कर सकते हैं। यूज़र Google Ads Settings या ब्राउज़र सेटिंग्स से पर्सनलाइज़्ड विज्ञापनों को नियंत्रित कर सकते हैं।',
        },
      ],
    },
  },
  {
    id: 'terms',
    en: {
      tabLabel: 'Terms & Conditions',
      title: 'Terms & Conditions',
      subtitle: 'Rules governing app usage, Pro memberships, VIP device lock, and content.',
      sections: [
        {
          heading: '1. Acceptance of Terms',
          body: 'By accessing or using My House Gym Trainer, you agree to use the workouts, guides, and AI tools responsibly for personal, non-commercial fitness education.',
        },
        {
          heading: '2. Pro Memberships & 1-Device Transfer',
          body: 'Paid Gym Pro, Yoga Premium, and VIP Bundle passes unlock premium routines and ad-free training for the active billing period (monthly or yearly). VIP passes enforce a 1-device lock; registered Email/Mobile users can transfer their active pass to a new phone using "Already Paid? Restore Pro".',
        },
        {
          heading: '3. Intellectual Property & Availability',
          body: 'All animations, exercise descriptions, and Fitness & Nutrition Guides are proprietary content of My House Gym Trainer. We reserve the right to update features, pricing, and remote configuration settings as needed.',
        },
      ],
    },
    hi: {
      tabLabel: 'नियम एवं शर्तें (Terms)',
      title: 'नियम एवं शर्तें (Terms & Conditions)',
      subtitle: 'ऐप उपयोग, Pro सब्सक्रिप्शन और 1-डिवाइस ट्रांसफर नियम।',
      sections: [
        {
          heading: '1. उपयोग की शर्तें',
          body: 'My House Gym Trainer का उपयोग करने पर आप सहमत होते हैं कि आप सभी वर्कआउट, गाइड्स और AI टूल्स का उपयोग केवल व्यक्तिगत, गैर-व्यावसायिक फिटनेस जानकारी के लिए करेंगे।',
        },
        {
          heading: '2. Pro सब्सक्रिप्शन और 1-डिवाइस नीति',
          body: 'Pro व VIP पास चुने गए मासिक या वार्षिक समय तक प्रीमियम वर्कआउट और Ad-Free अनुभव प्रदान करते हैं। VIP कोड में 1-डिवाइस लॉक लागू होता है; रजिस्टर्ड ईमेल/मोबाइल से "Restore Pro" द्वारा नया फोन लिंक किया जा सकता है।',
        },
        {
          heading: '3. सामग्री और सेवा अपडेट',
          body: 'इस वेबसाइट के सभी एनीमेशन, लेख और टेक्स्ट My House Gym Trainer की बौद्धिक संपदा हैं। सेवा सुधार के लिए फीचर्स व सेटिंग्स समय-समय पर अपडेट किए जा सकते हैं।',
        },
      ],
    },
  },
  {
    id: 'disclaimer',
    en: {
      tabLabel: 'Medical Disclaimer',
      title: 'Medical & Fitness Disclaimer',
      subtitle: 'Important safety guidance before starting any physical exercise or nutrition plan.',
      sections: [
        {
          heading: '1. Educational Purpose Only — Not Medical Advice',
          body: 'All workouts, yoga sequences, nutrition guides, calorie estimates, and AI coach responses provided in My House Gym Trainer are strictly for general informational and educational purposes and do not replace professional medical advice, diagnosis, or treatment.',
        },
        {
          heading: '2. Consult Your Physician',
          body: 'Always consult a qualified physician before beginning a new exercise or diet regimen—especially if you have pre-existing knee, spine, heart, blood pressure, pregnancy, or metabolic conditions.',
        },
        {
          heading: '3. Listen to Your Body',
          body: 'Stop exercising immediately if you feel sharp pain, dizziness, chest tightness, or shortness of breath. Use our Knee-Safe / Back-Safe injury filters responsibly and train within your personal limits.',
        },
      ],
    },
    hi: {
      tabLabel: 'मेडिकल अस्वीकरण (Disclaimer)',
      title: 'चिकित्सीय और फिटनेस अस्वीकरण',
      subtitle: 'कोई भी व्यायाम या डाइट योजना शुरू करने से पहले आवश्यक सुरक्षा निर्देश।',
      sections: [
        {
          heading: '1. केवल सामान्य जानकारी के लिए — चिकित्सीय सलाह नहीं',
          body: 'My House Gym Trainer में दिए गए सभी वर्कआउट, योगा पोज़, डाइट लेख और AI कोच उत्तर केवल सामान्य फिटनेस शिक्षा के लिए हैं। यह किसी डॉक्टर की सलाह, निदान या इलाज का विकल्प नहीं हैं।',
        },
        {
          heading: '2. डॉक्टर से परामर्श अवश्य लें',
          body: 'यदि आपको घुटनों, रीढ़, हृदय, ब्लड प्रेशर या किसी अन्य बीमारी की शिकायत है, तो कोई भी नया व्यायाम या डाइट प्लान शुरू करने से पहले योग्य चिकित्सक की सलाह अवश्य लें।',
        },
        {
          heading: '3. शरीर के संकेतों का सम्मान करें',
          body: 'तेज़ दर्द, चक्कर या सांस फूलने पर व्यायाम तुरंत रोक दें और अपनी क्षमता के अनुसार Knee-Safe या Back-Safe सुरक्षा मोड का उपयोग करें।',
        },
      ],
    },
  },
];
