export type ChatLanguage = 'en' | 'hinglish' | 'hi';

export interface ChatFaqItem {
  id: string;
  category:
    | 'Services'
    | 'Pricing'
    | 'Demo & Timeline'
    | 'Payment & Ownership'
    | 'Support'
    | 'Contact'
    | 'General';
  question: string;
  keywords: string[];
  answerEn: string;
  answerHinglish: string;
  answerHi: string;
  enabled: boolean;
  showAsQuickChip?: boolean;
  quickChipLabel?: string;
  ctaLabel?: string;
  ctaPath?: string;
  priority?: number;
}

export interface ChatConfig {
  enabled: boolean;
  widgetTitle: string;
  widgetSubtitle: string;
  welcomeEn: string;
  welcomeHinglish: string;
  welcomeHi: string;
  fallbackEn: string;
  fallbackHinglish: string;
  fallbackHi: string;
  faqs: ChatFaqItem[];
  updatedAt: string;
}

export const CHAT_CONFIG_STORAGE_KEY = 'samaxon_chat_config_v1';
export const CHAT_CONFIG_UPDATED_EVENT = 'samaxon_chat_config_updated';

export const DEFAULT_CHAT_FAQS: ChatFaqItem[] = [
  {
    id: 'faq-greeting',
    category: 'General',
    question: 'Hello / Greeting',
    keywords: ['hi', 'hello', 'hey', 'hii', 'namaste', 'namaskar', 'good morning', 'good evening', 'salam', 'assalam', 'नमस्ते', 'हेलो', 'हाय'],
    answerEn: 'Hello! Welcome to SamaXon Digital Solutions. Ask me about our 11 services, pricing, 48-hour live demo, timeline, or contact details.',
    answerHinglish: 'Namaste! SamaXon Digital Solutions mein aapka swagat hai. Aap hamari 11 services, pricing, 48-hour live demo, timeline ya contact details pooch sakte hain.',
    answerHi: 'नमस्ते! SamaXon Digital Solutions में आपका स्वागत है। आप हमारी 11 सेवाओं, कीमत, 48-घंटे के लाइव डेमो, टाइमलाइन या संपर्क जानकारी के बारे में पूछ सकते हैं।',
    enabled: true,
    priority: 1,
  },
  {
    id: 'faq-services-all',
    category: 'Services',
    question: 'What services do you offer?',
    keywords: ['service', 'services', 'what do you do', 'offer', 'kya karte', 'kaam', 'सेवा', 'सेवाएं', 'सर्विस', 'क्या करते'],
    answerEn: 'We offer 11 services:\n1. Custom Websites\n2. Web & Mobile Apps\n3. AI & Workflow Automation\n4. WhatsApp, Chatbots & Telegram Bots\n5. SEO & Search Visibility\n6. Booking & Scheduling Systems\n7. Google Business Profile Setup\n8. Google Business Profile Audit\n9. Website Audit (SEO, Speed & Security)\n10. Graphic Designing\n11. Complete End-to-End Digital Solutions.',
    answerHinglish: 'Hum 11 services dete hain:\n1. Custom Websites\n2. Web & Mobile Apps\n3. AI & Workflow Automation\n4. WhatsApp, Chatbots & Telegram Bots\n5. SEO & Search Visibility\n6. Booking & Scheduling Systems\n7. Google Business Profile Setup\n8. GBP Audit\n9. Website Audit (SEO, Speed & Security)\n10. Graphic Designing\n11. Complete End-to-End Digital Solutions.',
    answerHi: 'हम 11 सेवाएं देते हैं:\n1. कस्टम वेबसाइट्स\n2. वेब और मोबाइल ऐप्स\n3. AI और वर्कफ़्लो ऑटोमेशन\n4. व्हाट्सएप, चैटबॉट और टेलीग्राम बॉट्स\n5. SEO और सर्च विज़िबिलिटी\n6. बुकिंग और शेड्यूलिंग सिस्टम\n7. Google Business Profile सेटअप\n8. GBP ऑडिट\n9. वेबसाइट ऑडिट (SEO, स्पीड, सिक्योरिटी)\n10. ग्राफ़िक डिज़ाइनिंग\n11. कम्प्लीट एंड-टू-एंड डिजिटल सॉल्यूशंस।',
    enabled: true,
    showAsQuickChip: true,
    quickChipLabel: '11 Services',
    ctaLabel: 'View All Services',
    ctaPath: '/services',
    priority: 9,
  },
  {
    id: 'faq-pricing',
    category: 'Pricing',
    question: 'What is your pricing / cost?',
    keywords: ['price', 'pricing', 'cost', 'rate', 'budget', 'fees', 'charge', 'charges', 'kitna', 'kitne', 'paisa', 'rupaye', 'amount', 'quote', 'कीमत', 'प्राइस', 'खर्च', 'कितना', 'पैसे', 'रेट'],
    answerEn: 'Custom Websites start from ₹15,000 (typical range ₹15,000–₹30,000). Custom Web Systems start from ₹35,000 and full Web & Mobile Apps from ₹80,000. All other services (AI, Bots, SEO, Booking, GBP, Audits, Graphic Design, End-to-End) are priced via a custom quote after understanding your scope.',
    answerHinglish: 'Custom Websites ₹15,000 se start hoti hain (typical ₹15,000–₹30,000). Custom Web Systems ₹35,000 se aur full Web & Mobile Apps ₹80,000 se start hote hain. Baaki sabhi services (AI, Bots, SEO, Booking, GBP, Audits, Graphic Design) aapke kaam ke scope ke hisaab se custom quote par hoti hain.',
    answerHi: 'कस्टम वेबसाइट्स ₹15,000 से शुरू होती हैं (आमतौर पर ₹15,000–₹30,000)। कस्टम वेब सिस्टम ₹35,000 से और पूर्ण वेब व मोबाइल ऐप्स ₹80,000 से शुरू होते हैं। बाकी सभी सेवाओं (AI, बॉट्स, SEO, बुकिंग, GBP, ऑडिट, ग्राफ़िक डिज़ाइन) के लिए आपके प्रोजेक्ट के अनुसार कस्टम कोट दिया जाता है।',
    enabled: true,
    showAsQuickChip: true,
    quickChipLabel: 'Pricing',
    ctaLabel: 'See Pricing',
    ctaPath: '/pricing',
    priority: 10,
  },
  {
    id: 'faq-demo-48h',
    category: 'Demo & Timeline',
    question: 'How does the 48-hour live demo work?',
    keywords: ['48', 'demo', 'prototype', 'preview', 'sample', 'free demo', 'before pay', 'before commit', 'pehle demo', 'डेमो', 'सैंपल', '48 घंटे'],
    answerEn: 'Share a short brief of your business and goals. Within 48 hours, we build a clickable live staging demo tailored to your brand — so you see the real quality and layout before committing to full payment.',
    answerHinglish: 'Bas apna chhota brief share kijiye. 48 ghante mein hum aapke brand ke hisaab se ek clickable live demo bana kar dikhate hain — taaki aap poori payment se pehle real quality aur design dekh sakein.',
    answerHi: 'बस अपने बिज़नेस की थोड़ी जानकारी दें। 48 घंटे में हम आपके ब्रांड के लिए एक क्लिकेबल लाइव डेमो तैयार करके दिखाते हैं — ताकि आप पूरा भुगतान करने से पहले असली क्वालिटी देख सकें।',
    enabled: true,
    showAsQuickChip: true,
    quickChipLabel: '48h Demo',
    ctaLabel: 'Request 48h Demo',
    ctaPath: '/contact',
    priority: 10,
  },
  {
    id: 'faq-srv-websites',
    category: 'Services',
    question: 'Tell me about Custom Websites',
    keywords: ['website', 'web design', 'web development', 'landing page', 'site ban', 'business website', 'website banwana', 'वेबसाइट'],
    answerEn: 'Custom Websites start from ₹15,000 (typical ₹15,000–₹30,000). Built mobile-first in React & TypeScript with fast speed, technical SEO, WhatsApp/lead capture, 48-hour live demo, and launch in 7–10 days.',
    answerHinglish: 'Custom Websites ₹15,000 se start hoti hain (typical ₹15,000–₹30,000). Ye fast, mobile-first hoti hain SEO aur WhatsApp lead capture ke saath. 48 ghante mein live demo aur 7–10 din mein launch.',
    answerHi: 'कस्टम वेबसाइट्स ₹15,000 से शुरू होती हैं (आमतौर पर ₹15,000–₹30,000)। ये तेज़, मोबाइल-फ़र्स्ट, SEO और व्हाट्सएप लीड कैप्चर के साथ बनती हैं। 48 घंटे में लाइव डेमो और 7–10 दिन में लॉन्च।',
    enabled: true,
    ctaLabel: 'Request Website Demo',
    ctaPath: '/contact',
    priority: 7,
  },
  {
    id: 'faq-srv-apps',
    category: 'Services',
    question: 'Tell me about Web & Mobile Apps',
    keywords: ['app', 'mobile app', 'web app', 'saas', 'portal', 'dashboard', 'pwa', 'android', 'ios', 'ऐप', 'मोबाइल ऐप'],
    answerEn: 'Web & Mobile Apps start from ₹80,000 (smaller custom web systems from ₹35,000). Includes interactive 48h prototype, admin dashboard, auth, database, and Razorpay/UPI integration. Launch in 3–6 weeks.',
    answerHinglish: 'Web & Mobile Apps ₹80,000 se start hote hain (custom web systems ₹35,000 se). Isme admin dashboard, login/database aur Razorpay/UPI integration milta hai. 48h prototype aur 3–6 hafte mein launch.',
    answerHi: 'वेब और मोबाइल ऐप्स ₹80,000 से शुरू होते हैं (कस्टम वेब सिस्टम ₹35,000 से)। इसमें एडमिन डैशबोर्ड, लॉगिन, डेटाबेस और Razorpay/UPI इंटीग्रेशन शामिल है। 48 घंटे में प्रोटोटाइप और 3–6 सप्ताह में लॉन्च।',
    enabled: true,
    ctaLabel: 'Scope Your App',
    ctaPath: '/contact',
    priority: 7,
  },
  {
    id: 'faq-srv-ai',
    category: 'Services',
    question: 'Tell me about AI & Workflow Automation',
    keywords: ['ai', 'automation', 'automate', 'workflow', 'crm', 'google sheets', 'lead routing', 'ऑटोमेशन', 'एआई'],
    answerEn: 'AI & Workflow Automation connects your forms, CRM, Google Sheets, email, and AI assistants to save manual work. Priced by custom quote. 48h workflow proof and 1–2 weeks to go live.',
    answerHinglish: 'AI & Workflow Automation aapke forms, CRM, Google Sheets aur email ko auto-connect karta hai taaki manual kaam khatam ho. Price scope ke hisaab se custom quote par hoti hai. 1–2 hafte mein live.',
    answerHi: 'AI और वर्कफ़्लो ऑटोमेशन आपके फ़ॉर्म, CRM, Google Sheets और ईमेल को जोड़कर मैन्युअल काम कम करता है। इसकी कीमत स्कोप के अनुसार कस्टम कोट पर तय होती है। 1–2 सप्ताह में लाइव।',
    enabled: true,
    priority: 7,
  },
  {
    id: 'faq-srv-bots',
    category: 'Services',
    question: 'Tell me about WhatsApp, Chatbots & Telegram Bots',
    keywords: ['whatsapp bot', 'chatbot', 'chat bot', 'telegram', 'telegram bot', 'auto reply', 'bot', 'चैटबॉट', 'व्हाट्सएप बॉट', 'टेलीग्राम'],
    answerEn: 'We build WhatsApp bots, website FAQ chatbots, and Telegram alert bots for 24/7 replies and instant lead alerts. Priced by custom quote. Flow preview in 48 hours and launch in 5–12 days.',
    answerHinglish: 'Hum WhatsApp bots, website FAQ chatbots aur Telegram alert bots banate hain jo 24/7 reply aur instant lead alerts dete hain. Price custom quote par hai. 48h preview aur 5–12 din mein launch.',
    answerHi: 'हम 24/7 रिप्लाई और तुरंत लीड अलर्ट के लिए व्हाट्सएप बॉट, वेबसाइट चैटबॉट और टेलीग्राम अलर्ट बॉट बनाते हैं। इसकी कीमत कस्टम कोट पर होती है। 5–12 दिन में लॉन्च।',
    enabled: true,
    priority: 7,
  },
  {
    id: 'faq-srv-seo',
    category: 'Services',
    question: 'Tell me about SEO & Search Visibility',
    keywords: ['seo', 'google rank', 'ranking', 'search visibility', 'organic traffic', 'schema', 'keywords', 'एसईओ', 'रैंक'],
    answerEn: 'Our SEO service covers technical fixes, metadata, sitemap, Schema.org markup, local SEO, and on-page structure. Priced by custom quote (one-time setup or ongoing). Audit delivered in 3–5 days.',
    answerHinglish: 'Hamari SEO service mein technical fixes, sitemap, schema, local SEO aur on-page structure shamil hai. Price custom quote par (one-time ya monthly). Audit 3–5 din mein milta hai.',
    answerHi: 'हमारी SEO सेवा में टेक्निकल फ़िक्स, साइटमैप, स्कीमा, लोकल SEO और ऑन-पेज स्ट्रक्चर शामिल है। कीमत कस्टम कोट पर तय होती है। ऑडिट 3–5 दिन में मिलता है।',
    enabled: true,
    priority: 7,
  },
  {
    id: 'faq-srv-booking',
    category: 'Services',
    question: 'Tell me about Booking & Scheduling Systems',
    keywords: ['booking', 'appointment', 'schedule', 'scheduling', 'calendar', 'slot', 'reservation', 'clinic booking', 'hotel booking', 'बुकिंग', 'अपॉइंटमेंट'],
    answerEn: 'We build custom booking & appointment systems for clinics, salons, resorts, hotels, and consultants — with live slots, WhatsApp/email reminders, optional UPI/Razorpay deposits, and admin control. Custom quote; 48h demo.',
    answerHinglish: 'Hum clinics, salons, resorts, hotels aur consultants ke liye custom booking systems banate hain — live slots, WhatsApp reminders, UPI/Razorpay advance aur admin control ke saath. Custom quote; 48h demo.',
    answerHi: 'हम क्लिनिक, सैलून, रिसॉर्ट, होटल और कंसल्टेंट्स के लिए कस्टम बुकिंग सिस्टम बनाते हैं — लाइव स्लॉट, व्हाट्सएप रिमाइंडर, UPI/Razorpay एडवांस और एडमिन कंट्रोल के साथ। कस्टम कोट; 48h डेमो।',
    enabled: true,
    priority: 7,
  },
  {
    id: 'faq-srv-gbp-setup',
    category: 'Services',
    question: 'Tell me about Google Business Profile Setup',
    keywords: ['gbp setup', 'google business profile', 'google maps', 'gmb', 'local listing', 'map listing', 'google listing', 'गूगल मैप', 'गूगल बिजनेस'],
    answerEn: 'We create and optimize your Google Business Profile with categories, service areas, descriptions, verification guidance, and review QR setup so local customers find and call you on Google Maps. Custom quote; 3–7 days.',
    answerHinglish: 'Hum aapka Google Business Profile setup aur optimize karte hain (categories, areas, description, verification guidance aur review link) taaki Google Maps par calls badhein. Custom quote; 3–7 din.',
    answerHi: 'हम आपका Google Business Profile पूरी तरह सेटअप और ऑप्टिमाइज़ करते हैं ताकि Google Maps पर आपको ज़्यादा कॉल मिलें। कस्टम कोट; 3–7 दिन।',
    enabled: true,
    priority: 7,
  },
  {
    id: 'faq-srv-gbp-audit',
    category: 'Services',
    question: 'Tell me about Google Business Profile Audit',
    keywords: ['gbp audit', 'google maps audit', 'gmb audit', 'map rank audit', 'profile audit'],
    answerEn: 'Our GBP Audit reviews your listing against local competitors — checking categories, keywords, reviews, photos, and ranking blockers — and delivers a clear action checklist in 2–3 business days. Ask for a custom quote.',
    answerHinglish: 'GBP Audit mein hum aapki listing ko local competitors se compare karke categories, reviews aur ranking gaps batate hain. Action checklist 2–3 business days mein milti hai. Custom quote ke liye message karein.',
    answerHi: 'GBP ऑडिट में हम आपकी लिस्टिंग की तुलना स्थानीय प्रतिस्पर्धियों से करके कमियां और सुधार की चेकलिस्ट 2–3 कार्यदिवस में देते हैं। कस्टम कोट के लिए संपर्क करें।',
    enabled: true,
    priority: 7,
  },
  {
    id: 'faq-srv-website-audit',
    category: 'Services',
    question: 'Tell me about Website Audit (SEO, Speed & Security)',
    keywords: ['website audit', 'audit', 'speed check', 'security check', 'core web vitals', 'site slow', 'check website', 'ऑडिट', 'स्पीड चेक'],
    answerEn: 'Try our free browser Website Analyzer right now! For manual engineering fixes (SEO, speed, security headers), we deliver a 48-hour report and custom fix quote.',
    answerHinglish: 'Aap hamara FREE Website Analyzer abhi try kar sakte hain! Agar aapko manual engineering fix (SEO, speed, security) chahiye, to hum 48 ghante mein report aur custom fix quote dete hain.',
    answerHi: 'आप हमारा मुफ़्त वेबसाइट एनालाइज़र अभी उपयोग कर सकते हैं! मैन्युअल इंजीनियरिंग सुधार (SEO, स्पीड, सिक्योरिटी) के लिए हम 48 घंटे में रिपोर्ट और कस्टम कोट देते हैं।',
    enabled: true,
    ctaLabel: 'Run Free Audit',
    ctaPath: '/tools/analyzer',
    priority: 8,
  },
  {
    id: 'faq-srv-graphic',
    category: 'Services',
    question: 'Tell me about Graphic Designing',
    keywords: ['graphic', 'logo', 'poster', 'banner', 'flyer', 'visiting card', 'social media post', 'design', 'ग्राफिक', 'लोगो', 'पोस्टर', 'बैनर'],
    answerEn: 'Graphic Designing covers custom logos, posters, banners, flyers, visiting cards, and social media post templates. Priced by custom quote. First concepts arrive in 48–72 hours.',
    answerHinglish: 'Graphic Designing mein logo, poster, banner, flyer, visiting card aur social media post designs shamil hain. Price custom quote par hai. Pehle concepts 48–72 ghante mein milte hain.',
    answerHi: 'ग्राफ़िक डिज़ाइनिंग में लोगो, पोस्टर, बैनर, फ़्लायर, विज़िटिंग कार्ड और सोशल मीडिया पोस्ट डिज़ाइन शामिल हैं। कीमत कस्टम कोट पर होती है। पहले कॉन्सेप्ट 48–72 घंटे में मिलते हैं।',
    enabled: true,
    priority: 7,
  },
  {
    id: 'faq-srv-e2e',
    category: 'Services',
    question: 'Tell me about Complete End-to-End Digital Solutions',
    keywords: ['end to end', 'complete', 'all in one', 'full package', 'bundle', 'everything', 'सब कुछ', 'पूरा पैकेज'],
    answerEn: 'Complete End-to-End Digital Solutions bundles branding, graphic design, website/app, booking, WhatsApp/AI bots, SEO, and Google Business Profile under one founder-led team. Custom phased quote; 48h initial preview.',
    answerHinglish: 'Complete End-to-End Digital Solutions mein branding, design, website/app, booking, WhatsApp/AI bots, SEO aur Google Business Profile sab ek hi jagah milta hai. Custom phased quote; 48h preview.',
    answerHi: 'कम्प्लीट एंड-टू-एंड डिजिटल सॉल्यूशंस में ब्रांडिंग, डिज़ाइन, वेबसाइट/ऐप, बुकिंग, व्हाट्सएप/AI बॉट्स, SEO और Google Business Profile सब एक ही टीम के साथ मिलता है। कस्टम कोट; 48h प्रीव्यू।',
    enabled: true,
    priority: 7,
  },
  {
    id: 'faq-timeline',
    category: 'Demo & Timeline',
    question: 'How long does a project take?',
    keywords: ['timeline', 'time', 'how long', 'delivery', 'days', 'weeks', 'kitne din', 'kab tak', 'samay', 'टाइमलाइन', 'कितने दिन', 'समय'],
    answerEn: 'Live demo: 48 hours.\n• Custom Websites: 7–10 days\n• Web & Mobile Apps: 3–6 weeks\n• Automation: 1–2 weeks\n• Bots: 5–12 days\n• GBP Setup: 3–7 days\n• Graphic Design concepts: 48–72 hours.',
    answerHinglish: 'Live demo: 48 ghante.\n• Custom Websites: 7–10 din\n• Web & Mobile Apps: 3–6 hafte\n• Automation: 1–2 hafte\n• Bots: 5–12 din\n• GBP Setup: 3–7 din\n• Graphic Design concepts: 48–72 ghante.',
    answerHi: 'लाइव डेमो: 48 घंटे।\n• कस्टम वेबसाइट: 7–10 दिन\n• वेब/मोबाइल ऐप: 3–6 सप्ताह\n• ऑटोमेशन: 1–2 सप्ताह\n• बॉट्स: 5–12 दिन\n• GBP सेटअप: 3–7 दिन\n• ग्राफ़िक डिज़ाइन कॉन्सेप्ट: 48–72 घंटे।',
    enabled: true,
    priority: 8,
  },
  {
    id: 'faq-payment',
    category: 'Payment & Ownership',
    question: 'How do payments and milestones work?',
    keywords: ['payment', 'pay', 'upi', 'razorpay', 'milestone', 'advance', 'installment', 'emi', 'refund', 'पेमेंट', 'भुगतान', 'किश्त'],
    answerEn: 'First you see our 48-hour live working demo. Once approved, we share clear milestone terms (UPI / bank transfer / standard invoice) before starting full development — no hidden charges.',
    answerHinglish: 'Pehle aap hamara 48-ghante ka live demo dekhte hain. Pasand aane par hi clear milestone terms (UPI / bank transfer / invoice) ke saath kaam shuru hota hai — koi hidden charge nahi.',
    answerHi: 'पहले आप हमारा 48 घंटे का लाइव डेमो देखते हैं। पसंद आने पर ही स्पष्ट माइलस्टोन (UPI / बैंक ट्रांसफ़र / इनवॉइस) के साथ काम शुरू होता है — कोई छिपा हुआ शुल्क नहीं।',
    enabled: true,
    priority: 7,
  },
  {
    id: 'faq-ownership',
    category: 'Payment & Ownership',
    question: 'Do I own the source code and domain?',
    keywords: ['owner', 'ownership', 'source code', 'code', 'domain', 'lock in', 'mera hoga', 'मालिकाना', 'सोर्स कोड', 'डोमेन'],
    answerEn: 'Yes — 100% yours! Upon completion, you receive full ownership of your source code, custom domain, and live accounts with zero agency lock-in.',
    answerHinglish: 'Haan, 100% aapka! Project complete hone par source code, domain aur sabhi accounts ka poora ownership aapko milta hai — koi agency lock-in nahi.',
    answerHi: 'जी हाँ, 100% आपका! प्रोजेक्ट पूरा होने पर सोर्स कोड, डोमेन और सभी खातों का पूर्ण स्वामित्व आपको मिलता है — कोई लॉक-इन नहीं।',
    enabled: true,
    priority: 7,
  },
  {
    id: 'faq-support',
    category: 'Support',
    question: 'Do you provide support after launch?',
    keywords: ['support', 'maintenance', 'after launch', 'update', 'bug', 'help', 'samarthan', 'सपोर्ट', 'मदद', 'मेंटेनेंस'],
    answerEn: 'Yes! We offer direct founder-led support after launch for bug fixes, minor updates, and optional ongoing maintenance or upgrades whenever your business grows.',
    answerHinglish: 'Haan bilkul! Launch ke baad bug fixes, chhote updates aur optional maintenance ke liye direct support milta hai.',
    answerHi: 'जी हाँ! लॉन्च के बाद बग फ़िक्स, छोटे अपडेट और वैकल्पिक मेंटेनेंस के लिए सीधा सपोर्ट मिलता है।',
    enabled: true,
    priority: 6,
  },
  {
    id: 'faq-contact',
    category: 'Contact',
    question: 'How can I contact SamaXon?',
    keywords: ['contact', 'phone', 'number', 'call', 'whatsapp', 'email', 'mail', 'address', 'location', 'delhi', 'where', 'sampark', 'संपर्क', 'फ़ोन', 'नंबर', 'कॉल', 'ईमेल', 'पता', 'दिल्ली'],
    answerEn: 'You can reach us directly:\n• Phone / WhatsApp: +91 80768 74034\n• Email: samaxonofficial@gmail.com\n• Location: Delhi-NCR, India (Remote delivery across India & globally)\n• Hours: Mon–Sat, 9 AM – 9 PM IST.',
    answerHinglish: 'Aap seedhe sampark kar sakte hain:\n• Phone / WhatsApp: +91 80768 74034\n• Email: samaxonofficial@gmail.com\n• Location: Delhi-NCR, India (India & Global remote delivery)\n• Timing: Som–Shani, 9 AM – 9 PM IST.',
    answerHi: 'आप सीधे संपर्क कर सकते हैं:\n• फ़ोन / व्हाट्सएप: +91 80768 74034\n• ईमेल: samaxonofficial@gmail.com\n• स्थान: दिल्ली-NCR, भारत (भारत और विश्व स्तर पर रिमोट सेवा)\n• समय: सोम–शनि, सुबह 9 – रात 9 बजे IST।',
    enabled: true,
    showAsQuickChip: true,
    quickChipLabel: 'Contact',
    ctaLabel: 'Open Contact Page',
    ctaPath: '/contact',
    priority: 9,
  },
];

export const DEFAULT_CHAT_CONFIG: ChatConfig = {
  enabled: true,
  widgetTitle: 'SamaXon Desk',
  widgetSubtitle: 'Instant answers · English, Hinglish & हिंदी',
  welcomeEn: 'Hi! Ask me about our 11 services, pricing (from ₹15,000), 48-hour live demo, timeline, or contact details.',
  welcomeHinglish: 'Namaste! Hamari 11 services, pricing (₹15,000 se), 48-hour live demo, timeline ya contact details pooch sakte hain.',
  welcomeHi: 'नमस्ते! हमारी 11 सेवाओं, कीमत (₹15,000 से), 48-घंटे के लाइव डेमो, टाइमलाइन या संपर्क के बारे में पूछें।',
  fallbackEn: "I don't have an exact prepared answer for that. Please talk directly with Samar on WhatsApp (+91 80768 74034), call, or send a 48-hour demo request below.",
  fallbackHinglish: 'Is sawaal ka exact answer mere paas ready nahi hai. Kripya neeche WhatsApp (+91 80768 74034), Call ya 48-hour demo request se seedha Samar se baat karein.',
  fallbackHi: 'इस सवाल का सटीक उत्तर मेरे पास तैयार नहीं है। कृपया नीचे व्हाट्सएप (+91 80768 74034), कॉल या 48-घंटे के डेमो अनुरोध से सीधे समर से बात करें।',
  faqs: DEFAULT_CHAT_FAQS,
  updatedAt: new Date().toISOString(),
};

const HINGLISH_TOKENS = new Set([
  'kya', 'hai', 'hain', 'ho', 'hoga', 'hogi', 'hoon', 'chahiye', 'kitna', 'kitne', 'kitni',
  'kaise', 'kaisa', 'kaisi', 'kab', 'kahan', 'kaun', 'kyu', 'kyun', 'batao', 'btao', 'bataiye',
  'karna', 'karni', 'karwana', 'karwani', 'banwana', 'banwani', 'banana', 'banani', 'milega',
  'milta', 'milti', 'dega', 'deta', 'paisa', 'paise', 'rupaye', 'rupee', 'mera', 'meri', 'mere',
  'aap', 'aapka', 'aapki', 'apna', 'apni', 'hum', 'hamari', 'hamara', 'se', 'mein', 'par',
  'aur', 'nahi', 'nahin', 'haan', 'ji', 'baat', 'sampark', 'namaste', 'namaskar', 'salam',
  'madad', 'kaam', 'din', 'hafta', 'hafte', 'samay', 'sasta', 'accha', 'acha', 'theek', 'thik',
  'bhejo', 'dedo', 'pehle', 'baad', 'yahan', 'wahan', 'rupya', 'kharcha',
]);

export function detectChatLanguage(input: string): ChatLanguage {
  const text = (input || '').trim();
  if (!text) return 'en';
  // Devanagari script -> Hindi
  if (/[\u0900-\u097F]/.test(text)) {
    return 'hi';
  }
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const matches = words.filter((w) => HINGLISH_TOKENS.has(w)).length;
  if (matches >= 1) {
    return 'hinglish';
  }
  return 'en';
}

export interface ChatMatchResult {
  matched: boolean;
  faq?: ChatFaqItem;
  language: ChatLanguage;
  reply: string;
  confidence: number;
}

export function matchFaqAnswer(query: string, config: ChatConfig): ChatMatchResult {
  const language = detectChatLanguage(query);
  const normalized = (query || '').toLowerCase().trim();

  // Explicit human handoff triggers
  const humanWords = ['human', 'person', 'agent', 'talk to samar', 'call me', 'insaan', 'seedha baat', 'callback', 'इंसान', 'सीधी बात', 'कॉल करो'];
  if (humanWords.some((hw) => normalized.includes(hw))) {
    const humanReplies: Record<ChatLanguage, string> = {
      en: 'Of course! You can connect directly with Samar on WhatsApp (+91 80768 74034), call directly, or submit a 48-hour demo brief below.',
      hinglish: 'Bilkul! Aap neeche WhatsApp (+91 80768 74034), Call ya 48-hour demo form se seedha Samar se baat kar sakte hain.',
      hi: 'बिल्कुल! आप नीचे व्हाट्सएप (+91 80768 74034), कॉल या 48-घंटे के डेमो फ़ॉर्म से सीधे समर से बात कर सकते हैं।',
    };
    return { matched: false, language, reply: humanReplies[language], confidence: 0 };
  }

  const activeFaqs = (config.faqs || []).filter((f) => f.enabled);
  const tokens = normalized
    .replace(/[^a-z0-9\u0900-\u097F\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  let bestFaq: ChatFaqItem | undefined;
  let bestScore = 0;

  for (const faq of activeFaqs) {
    let score = 0;
    const qLower = faq.question.toLowerCase();

    if (normalized === qLower) score += 20;

    for (const kwRaw of faq.keywords || []) {
      const kw = kwRaw.toLowerCase().trim();
      if (!kw) continue;
      if (normalized === kw) {
        score += 12;
      } else if (kw.includes(' ') && normalized.includes(kw)) {
        score += 9;
      } else if (kw.length >= 3 && normalized.includes(kw)) {
        score += 6;
      } else if (tokens.includes(kw)) {
        score += 5;
      }
    }

    // Light bonus from question words overlap
    const qTokens = qLower.replace(/[^a-z0-9\u0900-\u097F\s]/g, ' ').split(/\s+/).filter((t) => t.length >= 3);
    for (const qt of qTokens) {
      if (tokens.includes(qt)) score += 1.5;
    }

    if (score > 0) {
      score += (faq.priority || 0) * 0.15;
    }

    if (score > bestScore) {
      bestScore = score;
      bestFaq = faq;
    }
  }

  if (bestFaq && bestScore >= 4.5) {
    const reply =
      language === 'hi'
        ? bestFaq.answerHi || bestFaq.answerEn
        : language === 'hinglish'
        ? bestFaq.answerHinglish || bestFaq.answerEn
        : bestFaq.answerEn;
    return { matched: true, faq: bestFaq, language, reply, confidence: Math.min(1, bestScore / 12) };
  }

  const fallback =
    language === 'hi'
      ? config.fallbackHi || DEFAULT_CHAT_CONFIG.fallbackHi
      : language === 'hinglish'
      ? config.fallbackHinglish || DEFAULT_CHAT_CONFIG.fallbackHinglish
      : config.fallbackEn || DEFAULT_CHAT_CONFIG.fallbackEn;

  return { matched: false, language, reply: fallback, confidence: 0 };
}

export function getLocalChatConfig(): ChatConfig {
  if (typeof window === 'undefined') return DEFAULT_CHAT_CONFIG;
  try {
    const raw = localStorage.getItem(CHAT_CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_CHAT_CONFIG;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.enabled === 'boolean' && Array.isArray(parsed.faqs)) {
      return { ...DEFAULT_CHAT_CONFIG, ...parsed };
    }
  } catch {}
  return DEFAULT_CHAT_CONFIG;
}

export async function fetchChatConfig(): Promise<ChatConfig> {
  const { readSiteSettingFromSupabase } = await import('./supabaseSiteConfig');
  const remote = await readSiteSettingFromSupabase<Partial<ChatConfig>>('chat_config', {
    dedicatedTable: 'chat_config',
    dedicatedRowId: 'default',
    apiPath: '/api/chat-config',
  });
  if (
    remote.found &&
    remote.data &&
    typeof remote.data.enabled === 'boolean' &&
    Array.isArray(remote.data.faqs)
  ) {
    const merged: ChatConfig = { ...DEFAULT_CHAT_CONFIG, ...remote.data };
    try {
      localStorage.setItem(CHAT_CONFIG_STORAGE_KEY, JSON.stringify(merged));
    } catch {}
    return merged;
  }
  return getLocalChatConfig();
}

export async function saveChatConfig(config: ChatConfig): Promise<{
  success: boolean;
  config: ChatConfig;
  savedToServer: boolean;
  errorMessage?: string;
}> {
  const { writeSiteSettingToSupabase } = await import('./supabaseSiteConfig');
  const { supabase, isSupabaseConfigured } = await import('./supabase');
  const next: ChatConfig = { ...config, updatedAt: new Date().toISOString() };

  const result = await writeSiteSettingToSupabase<ChatConfig>('chat_config', next, {
    dedicatedTable: 'chat_config',
    dedicatedRowId: 'default',
    dedicatedTitle: 'Prepared-Answer Chat Config',
    apiPath: '/api/chat-config',
  });

  if (result.savedToServer) {
    try {
      localStorage.setItem(CHAT_CONFIG_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(CHAT_CONFIG_UPDATED_EVENT));
    } catch {}
    // Mirror FAQ array into samaxon_chat_faqs table as well (best-effort)
    if (isSupabaseConfigured) {
      try {
        await supabase.from('samaxon_chat_faqs').upsert(
          {
            id: 'all_faqs',
            key: 'faqs',
            title: 'Chat FAQ Entries',
            value: next.faqs,
            data: next.faqs,
            config: { enabled: next.enabled, count: next.faqs.length },
            is_published: next.enabled,
            is_active: next.enabled,
            updated_at: next.updatedAt,
          },
          { onConflict: 'id' }
        );
      } catch {}
    }
  }

  return {
    success: result.savedToServer,
    config: next,
    savedToServer: result.savedToServer,
    errorMessage: result.errorMessage,
  };
}
