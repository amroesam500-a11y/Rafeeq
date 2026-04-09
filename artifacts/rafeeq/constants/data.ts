export const HABITS = [
  { id: "h1", text: "بلوك تركيز 90 دقيقة على AI", points: 20, icon: "⚡", hasNote: true, notePlaceholder: "على أيش تركزت؟" },
  { id: "h2", text: "راجعت هدفي — الحرية المالية", points: 10, icon: "🎯", hasNote: false },
  { id: "h3", text: "تعلمت شيئاً في AI اليوم", points: 15, icon: "🧠", hasNote: true, notePlaceholder: "أيش تعلمت؟" },
  { id: "h4", text: "كتبت فكرة مشروع أو محتوى", points: 15, icon: "💡", hasNote: true, notePlaceholder: "الفكرة:" },
  { id: "h5", text: "ما جلدت ذاتي اليوم", points: 15, icon: "💚", hasNote: false },
  { id: "h6", text: "قلصت وقت السوشيال", points: 20, icon: "📵", hasNote: false },
  { id: "h7", text: "تحركت جسدياً 10 دقائق", points: 10, icon: "🏃", hasNote: false },
  { id: "h8", text: "راجعت يومي قبل النوم", points: 10, icon: "🌙", hasNote: false },
  { id: "h9", text: "قرأت أو استمعت محتوى تعليمي", points: 10, icon: "📚", hasNote: false },
  { id: "h10", text: "نفذت شيئاً بدل ما تفكر فيه فقط", points: 25, icon: "🚀", hasNote: true, notePlaceholder: "ما نفذته:" },
];

export const BAD_HABITS = [
  { id: "b1", text: "تصفحت عشوائي بدون هدف" },
  { id: "b2", text: "جلدت ذاتي اليوم" },
  { id: "b3", text: "أجلت مهمة مهمة بدون سبب" },
  { id: "b4", text: "فكرت كثيراً بدون ما نفذت" },
  { id: "b5", text: "قارنت نفسي بآخرين بشكل سلبي" },
];

export const BADGES = [
  { id: "first_day", title: "اليوم الأول", desc: "أكملت أول يوم في رحلتك", icon: "star", xpRequired: 0 },
  { id: "streak_3", title: "الثلاثي", desc: "3 أيام متتالية", icon: "trending-up", streakRequired: 3 },
  { id: "streak_7", title: "الأسبوع الذهبي", desc: "7 أيام متتالية", icon: "award", streakRequired: 7 },
  { id: "streak_14", title: "أسبوعان من النار", desc: "14 يوم متتالي", icon: "star", streakRequired: 14 },
  { id: "streak_30", title: "الإنجاز الكبير", desc: "30 يوم كاملة", icon: "award", streakRequired: 30 },
  { id: "combo_5", title: "لا يُوقف", desc: "وصلت x5 كومبو", icon: "zap", comboRequired: 5 },
  { id: "focus_90", title: "المحارب", desc: "أكملت جلسة 90 دقيقة", icon: "target", focusRequired: 90 },
  { id: "focus_10h", title: "الأسد", desc: "10 ساعات تركيز في أسبوع", icon: "award", totalFocusRequired: 600 },
  { id: "perfect_day", title: "يوم مثالي", desc: "أكملت كل العادات في يوم واحد", icon: "check-circle", perfectDay: true },
  { id: "boss_3", title: "قاتل الوحوش", desc: "هزمت 3 وحوش متتالية", icon: "shield", bossRequired: 3 },
  { id: "ai_learner", title: "صانع AI", desc: "سجلت 10 تعلمات AI", icon: "cpu", aiLearns: 10 },
  { id: "journal_7", title: "الكاتب", desc: "كتبت يوميات 7 مرات", icon: "book", journalRequired: 7 },
  { id: "social_warrior", title: "حر من السوشيال", desc: "قلصت السوشيال 5 أيام", icon: "shield", socialDays: 5 },
  { id: "mindset_flip", title: "عقل جديد", desc: "قبلت 5 بطاقات معتقد", icon: "refresh-cw", flipsRequired: 5 },
  { id: "rafeeq_fan", title: "صديق رفيق", desc: "100 رسالة مع رفيق", icon: "message-circle", messagesRequired: 100 },
];

export const BOSS_TYPES = [
  {
    id: "social_monster",
    name: "وحش السوشيال",
    icon: "📱",
    description: "أكمل اليوم بأقل من ساعة سوشيال",
    relatedHabits: ["h6"],
    baseHp: 100,
    xpReward: 50,
  },
  {
    id: "focus_blocker",
    name: "بلوك التركيز",
    icon: "⚡",
    description: "أكمل جلسة تركيز 90 دقيقة واحدة",
    relatedHabits: ["h1"],
    baseHp: 100,
    xpReward: 60,
  },
  {
    id: "creator",
    name: "المبدع",
    icon: "💡",
    description: "اكتب ونفّذ فكرة محتوى AI واحدة",
    relatedHabits: ["h3", "h4"],
    baseHp: 120,
    xpReward: 70,
  },
  {
    id: "conscious_mind",
    name: "العقل الواعي",
    icon: "🧠",
    description: "أكمل روتين الصباح + المراجعة المسائية",
    relatedHabits: ["h2", "h8"],
    baseHp: 100,
    xpReward: 55,
  },
  {
    id: "confrontation",
    name: "المواجهة",
    icon: "💪",
    description: "اكتب الشيء الذي كنت تتجنبه",
    relatedHabits: ["h10"],
    baseHp: 150,
    xpReward: 80,
  },
];

export const DAILY_QUOTES = [
  { text: "لا تنتظر الوقت المثالي. ابدأ الآن وتحسّن بالطريق.", author: "Naval Ravikant" },
  { text: "الثروة لا تُبنى في يوم، لكنها تُبدأ في لحظة واحدة.", author: "James Clear" },
  { text: "كل مهارة تتقنها تُضاعف قيمتك في السوق.", author: "Scott Adams" },
  { text: "الناجحون يفعلون ما يكرهه الفاشلون.", author: "رالف ويلدو إمرسون" },
  { text: "الانضباط حرية. الفوضى سجن.", author: "جوكو ويلينك" },
  { text: "الشخص الذي يقرأ كتاباً واحداً أكثر منك هو أقوى منك.", author: "آنكور تانيجا" },
  { text: "النجاح يأتي من الإجراءات الصغيرة المتراكمة يومياً.", author: "Warren Buffett" },
];

export const SPIN_PRIZES = [
  { id: "xp30", label: "+30 XP مكافأة", color: "#4caf7d", xp: 30, message: "حصلت على 30 نقطة إضافية! استمر!" },
  { id: "xp50", label: "+50 XP جائزة", color: "#c8a84b", xp: 50, message: "جائزة كبيرة! 50 نقطة في جيبك الآن!" },
  { id: "secret_msg", label: "رسالة سرية", color: "#8b5cf6", xp: 0, message: "رفيق عنده رسالة خاصة لك اليوم — افتح المحادثة!" },
  { id: "daily_challenge", label: "تحدي اليوم", color: "#4a90d9", xp: 15, message: "تحديك اليوم: اكتب ونشر قطعة محتوى AI واحدة. الجائزة 15 نقطة!" },
  { id: "belief_card", label: "بطاقة معتقد", color: "#e05c5c", xp: 10, message: "بطاقة معتقد جديدة كُشفت لك في قسم ذهنيتي!" },
  { id: "xp_multiplier", label: "مضاعف x2 ساعة", color: "#e8c96d", xp: 0, message: "ساعة كاملة بضعف النقاط! كل عادة تكملها الآن = ضعف XP!" },
  { id: "lucky_day", label: "يوم حظ x1.5", color: "#c8a84b", xp: 0, message: "يومك محظوظ! كل عاداتك اليوم بـ x1.5 نقاط!" },
];

export const MYSTERY_BOX_CONTENTS = [
  {
    type: "hidden_lesson",
    title: "درس مخفي",
    icon: "book-open",
    content: "سر الثروة الحقيقي: اصنع أصولاً — لا تبيع وقتك. كل يوم تقضيه في بناء شيء يعمل بدونك هو يوم يقربك من الحرية. AI الأدوات = مضاعف جهدك. أنت + AI = فريق كامل.",
  },
  {
    type: "weekly_challenge",
    title: "تحدي أسبوعي سري",
    icon: "target",
    content: "تحديك السري: أنشئ landing page لخدمة AI باستخدام Claude + Canva. شارك اللينك مع 5 أشخاص. لا يهم النتيجة — المهم التنفيذ.",
  },
  {
    type: "ai_tool",
    title: "أداة AI نادرة",
    icon: "cpu",
    content: "أداة: Perplexity AI — محرك بحث بذكاء اصطناعي. بدلاً من Google، استخدمه لأبحاثك. يعطيك إجابات مُركزة مع مصادر. استخدامه الذكي: سل 'كيف يربح [مجالك] من AI في 2025؟'",
  },
  {
    type: "poetry",
    title: "قصيدة ثروة",
    icon: "feather",
    content: "أخي في رحلة البناء\nكل يوم تُضيف لبنة\nوالقمة تراك وتنادي\nالطريق طويل لكنه يستاهل\nلأن النهاية حرية\nوالحرية تُصنع\nلا تُهدى",
  },
  {
    type: "future_letter",
    title: "رسالة من رفيق المستقبل",
    icon: "mail",
    content: "أخي العزيز من الماضي — أكتب لك من بعد 3 سنوات. تعلمت أن الخوف الذي كان يوقفك لم يكن حقيقياً. كل فشل علّمك شيئاً. الآن عندك عملاء يدفعون لك مقابل شيء كنت تتمنى أن تفعله. ابدأ الآن — النسخة القادمة منك تنتظر.",
  },
  {
    type: "belief_key",
    title: "مفتاح المعتقد",
    icon: "key",
    content: "المعتقد الخفي يحكم حياتك: 'أنا لا أستحق النجاح المالي.' اختبره: هل حقيقي؟ من أين جاء؟ ماذا لو كان كذبة؟ استبدله الآن: 'أنا أبني قيمة حقيقية وأستحق أجراً حقيقياً.'",
  },
  {
    type: "success_map",
    title: "خريطة نجاح حقيقية",
    icon: "map",
    content: "قصة محمد (30 عاماً): بدأ بدون خبرة في AI. أول شهر: تعلم Claude + Midjourney. الثاني: بنى 3 أدوات صغيرة. الثالث: باع أول خدمة بـ 500 ريال. السنة الأولى: 8000 ريال/شهر. المفتاح: نفّذ يومياً حتى وإن كان صغيراً.",
  },
  {
    type: "challenge_24h",
    title: "تحدي 24 ساعة",
    icon: "clock",
    content: "تحدي الـ 24 ساعة القادمة: لا سوشيال ميديا غير هادف. كل وقت فراغ → بناء. المكافأة: 150 XP إضافي + بادج خاص إذا أكملت!",
  },
];

export const BELIEF_CARDS = [
  { id: "b1", old: "أنا متأخر على البداية", newBelief: "كل يوم تبدأ فيه أفضل من غداً" },
  { id: "b2", old: "المال يحتاج حظ", newBelief: "المال يتبع القيمة — أنا أبني قيمة" },
  { id: "b3", old: "الناس ما تدفع للمحتوى العربي", newBelief: "يدفعون لمن يحل مشكلة حقيقية" },
  { id: "b4", old: "خايف أبدأ وأفشل", newBelief: "الخوف دليل اهتمام — ابدأ خايف" },
  { id: "b5", old: "محتاج أكمل أتعلم", newBelief: "التنفيذ هو أفضل تعلم" },
  { id: "b6", old: "أنا لست موهوباً بما يكفي", newBelief: "المهارة تُبنى بالتكرار — مش موهبة" },
  { id: "b7", old: "السوق مشبع", newBelief: "كل سوق فيه فجوة لمن يحل مشكلة حقيقية" },
  { id: "b8", old: "ما عندي وقت", newBelief: "عندي 24 ساعة مثل كل إنسان ناجح" },
  { id: "b9", old: "الناس ما تثق بي", newBelief: "الثقة تُبنى بالنتائج — ابدأ بنتائج صغيرة" },
  { id: "b10", old: "الفشل يعني إني فاشل", newBelief: "الفشل بيانات — أتعلم منه وأكمل" },
];

export const FEED_CARDS_STATIC = [
  {
    id: "f1",
    type: "quote",
    quote: "النجاح هو مجموع الجهود الصغيرة المكررة يوماً بعد يوم.",
    author: "Robert Collier",
  },
  {
    id: "f2",
    type: "ai_tip",
    tip: "استخدم Claude لإنشاء 10 أفكار محتوى في 2 دقيقة. الـ Prompt: 'أعطني 10 أفكار محتوى عن [مجالك] لجمهور عربي مهتم بالنجاح المالي. اجعلها قابلة للتطبيق.'",
    tool: "Claude",
  },
  {
    id: "f3",
    type: "mindset_flip",
    old: "أحتاج الكمال قبل أن أبدأ",
    newBelief: "البداية الناقصة أفضل من الكمال الموهوم",
  },
  {
    id: "f4",
    type: "micro_challenge",
    challenge: "اكتب الآن جملة واحدة تصف ما تريد تحقيقه في الأشهر الـ 3 القادمة.",
    duration: 2,
  },
  {
    id: "f5",
    type: "story",
    story: "سعد بدأ وهو خايف. أول فيديو له حصل على 23 مشاهدة. واصل. بعد 6 أشهر: 50,000 متابع. الدرس: الكميّة تصنع الجودة.",
  },
  {
    id: "f6",
    type: "income_idea",
    title: "خدمة كتابة Prompts للشركات",
    category: "AI Services",
    idea: "الشركات تحتاج prompts محترفة لفرقها. بيع 'حزمة 50 prompt احترافية' لنوع عمل معين بـ 500-2000 ريال.",
    firstStep: "اختر نوع شركة واحد وأنشئ 5 prompts نموذجية مجاناً.",
  },
  {
    id: "f7",
    type: "tool_spotlight",
    toolName: "Perplexity AI",
    what: "محرك بحث بذكاء اصطناعي يعطيك إجابات مُركزة مع مصادر",
    howToEarn: "ابحث عن مشاكل السوق في مجالك وبيع حلولها",
  },
  {
    id: "f8",
    type: "quote",
    quote: "إما أن تعاني ألم الانضباط أو ألم الندم. الاختيار لك.",
    author: "Jim Rohn",
  },
  {
    id: "f9",
    type: "ai_tip",
    tip: "استخدم ChatGPT لتحليل منافسيك: 'حلل استراتيجية [منافس] وأخبرني بالفجوات التي يمكنني استهدافها.'",
    tool: "ChatGPT",
  },
  {
    id: "f10",
    type: "power_question",
    question: "لو علمت أنك لن تفشل، ما هو أول مشروع ستبدأ به غداً؟",
  },
  {
    id: "f11",
    type: "daily_fact",
    fact: "87% من المليونيرات الذين صنعوا ثرواتهم بدأوا بمهارة واحدة وطوّروها لمنتج أو خدمة.",
  },
  {
    id: "f12",
    type: "mindset_flip",
    old: "أنا لا أستطيع المنافسة مع الخبراء",
    newBelief: "أنا أمثل من ليسوا خبراء — وهم الأغلبية",
  },
  {
    id: "f13",
    type: "micro_challenge",
    challenge: "أرسل رسالة تعريف قصيرة لشخص تحترمه في مجالك على LinkedIn.",
    duration: 2,
  },
  {
    id: "f14",
    type: "story",
    story: "نورة كانت تخاف من الكاميرا. قررت: 30 يوم تسجل فيديو قصير يومياً. اليوم 1: كانت ترتجف. اليوم 30: طلبيات من شركات. الخوف ينتهي بالتكرار.",
  },
  {
    id: "f15",
    type: "income_idea",
    title: "إنشاء قوالب Canva بـ AI",
    category: "Digital Products",
    idea: "أنشئ قوالب تصميم جاهزة للسوشيال ميديا باستخدام AI. بيعها على Gumroad أو Creative Market.",
    firstStep: "أنشئ 5 قوالب احترافية لأصحاب المطاعم وانشرها مجاناً لاختبار الطلب.",
  },
  {
    id: "f16",
    type: "quote",
    quote: "الذكاء الاصطناعي لن يأخذ وظيفتك. الشخص الذي يستخدم الذكاء الاصطناعي سيأخذها.",
    author: "Andrew Ng",
  },
  {
    id: "f17",
    type: "tool_spotlight",
    toolName: "Midjourney",
    what: "يحول وصفك النصي إلى صور احترافية",
    howToEarn: "بيع خدمة تصميم صور AI للشركات والمؤثرين",
  },
  {
    id: "f18",
    type: "ai_tip",
    tip: "وفّر ساعة يومياً: أعطِ Claude ملاحظاتك الخام وقل له 'حوّل هذا لمحتوى LinkedIn احترافي بـ 150 كلمة.' جرّبها الآن.",
    tool: "Claude",
  },
  {
    id: "f19",
    type: "power_question",
    question: "ما المهارة التي لو أتقنتها ستضاعف دخلك؟ وما الخطوة الأولى للبدء فيها هذا الأسبوع؟",
  },
  {
    id: "f20",
    type: "daily_fact",
    fact: "الشخص العادي يقضي 7 ساعات يومياً على الشاشات. الشخص الناجح يحوّل نصف هذا الوقت للبناء.",
  },
  {
    id: "f21",
    type: "mindset_flip",
    old: "أنا بحاجة لرأس مال كبير للبداية",
    newBelief: "أحتاج فقط مهارة واتصال بالإنترنت للبداية",
  },
  {
    id: "f22",
    type: "story",
    story: "عبدالله قضى 3 سنوات 'يخطط'. يوم واحد قرر التوقف عن التخطيط والبدء. 3 أشهر لاحقاً: أول عميل، أول دفعة. الدرس: التخطيط بدون تنفيذ هو مجرد حلم.",
  },
  {
    id: "f23",
    type: "micro_challenge",
    challenge: "الآن: افتح Claude وقل 'أعطني 5 أفكار مشاريع AI صغيرة يمكن تحقيقها بأقل من 100 دولار.'",
    duration: 2,
  },
  {
    id: "f24",
    type: "income_idea",
    title: "خدمة تلخيص اجتماعات بـ AI",
    category: "Productivity",
    idea: "استخدم Whisper + Claude لتحويل تسجيلات الاجتماعات إلى تقارير منظمة. الشركات تدفع جيداً لتوفير الوقت.",
    firstStep: "جرّب المفهوم مع اجتماع واحد وانشر النتيجة على LinkedIn.",
  },
  {
    id: "f25",
    type: "quote",
    quote: "ثروتك في المستقبل هي انعكاس للمهارات التي تبنيها اليوم.",
    author: "Alex Hormozi",
  },
  {
    id: "f26",
    type: "tool_spotlight",
    toolName: "ElevenLabs",
    what: "يحول النص إلى صوت بشري واقعي بعشرات الأصوات",
    howToEarn: "أنشئ بودكاست أو محتوى صوتي باللغة العربية واربح من الإعلانات",
  },
  {
    id: "f27",
    type: "power_question",
    question: "ما الشيء الوحيد الذي إذا نفذته اليوم، سيجعل غداً أسهل وأفضل؟",
  },
  {
    id: "f28",
    type: "daily_fact",
    fact: "دراسات تُثبت: من يكتب أهدافه يحققها بنسبة 42% أكثر من من يبقيها في رأسه فقط.",
  },
  {
    id: "f29",
    type: "mindset_flip",
    old: "أنا لا أعرف كيف أبدأ",
    newBelief: "السؤال ليس كيف أبدأ، بل ماذا أفعل الآن",
  },
  {
    id: "f30",
    type: "ai_tip",
    tip: "نصيحة التسعير: لا تسعّر وقتك — سعّر النتيجة. بدلاً من '100 ريال/ساعة' قل 'أوفر لك 10 ساعات/أسبوع بـ 500 ريال/شهر.' الفرق ضخم.",
    tool: "Mindset",
  },
  {
    id: "f31",
    type: "quote",
    quote: "كل مشكلة هي فرصة مقنّعة. الثروة تأتي من حل المشاكل.",
    author: "Tony Robbins",
  },
  {
    id: "f32",
    type: "story",
    story: "مريم أرسلت 50 رسالة ولم تحصل على رد. الرسالة الـ 51 جاءت بعقد بـ 3000 ريال. الاستمرار هو الميزة التنافسية.",
  },
  {
    id: "f33",
    type: "micro_challenge",
    challenge: "اكتب 3 نقاط قوة لديك الآن. ثم فكر كيف يمكن تحويل كل نقطة لمصدر دخل.",
    duration: 2,
  },
  {
    id: "f34",
    type: "income_idea",
    title: "إنشاء ووكشوبات AI للشركات",
    category: "Education",
    idea: "الشركات تريد تعليم موظفيها استخدام AI. بيع ورشة 3 ساعات بـ 2000-5000 ريال للمجموعة.",
    firstStep: "صمّم outline لورشة 'استخدام Claude في العمل اليومي' وشارك الأجندة على LinkedIn.",
  },
  {
    id: "f35",
    type: "tool_spotlight",
    toolName: "Notion AI",
    what: "يحول Notion إلى مساعد كتابة وتنظيم ذكي",
    howToEarn: "ابنِ نظام إنتاجية كامل وبيعه كـ template بـ 50-200 ريال",
  },
  {
    id: "f36",
    type: "power_question",
    question: "من أنت في اليوم 30 من رحلتك؟ ما الذي تغير؟ ما الذي تريده أن يتغير؟",
  },
  {
    id: "f37",
    type: "daily_fact",
    fact: "Warren Buffett يقرأ 5-6 ساعات يومياً. Bill Gates يقرأ كتاباً أسبوعياً. القراءة استثمار في رأس المال الفكري.",
  },
  {
    id: "f38",
    type: "mindset_flip",
    old: "يجب أن أكون خبيراً لأبيع",
    newBelief: "أحتاج أن أكون خطوة واحدة أمام من أساعدهم",
  },
  {
    id: "f39",
    type: "quote",
    quote: "إنفاق ساعة يومياً في مجالك لمدة 5 سنوات يجعلك خبيراً عالمياً.",
    author: "Brian Tracy",
  },
  {
    id: "f40",
    type: "ai_tip",
    tip: "Hack الإنتاجية: قبل كل مهمة قل لـ Claude: 'أنا بصدد [المهمة]. أعطني الخطوات الـ 3 الأولى المحددة فقط.' هذا يقطع شلل القرار.",
    tool: "Claude",
  },
  {
    id: "f41",
    type: "story",
    story: "خالد خسر 20,000 ريال في مشروع فاشل. كاد أن يستسلم. قرر تحليل الفشل بدلاً من الهرب منه. استخدم ما تعلمه لمشروع جديد. اليوم: دخل 5 أرقام شهرياً.",
  },
  {
    id: "f42",
    type: "micro_challenge",
    challenge: "انظر لقائمة مهامك. حدد المهمة الأصعب. ابدأ بها في الـ 5 دقائق القادمة.",
    duration: 2,
  },
  {
    id: "f43",
    type: "income_idea",
    title: "خدمة إدارة محتوى AI للمطاعم",
    category: "Local Business",
    idea: "المطاعم تحتاج محتوى يومي. استخدم AI لإنشاء 30 منشور شهرياً. السعر: 300-800 ريال/شهر.",
    firstStep: "أنشئ محتوى أسبوع كامل لمطعم محلي مجاناً وأرسله لهم كعرض.",
  },
  {
    id: "f44",
    type: "power_question",
    question: "ما الثلاثة أشياء التي إذا توقفت عن فعلها اليوم، ستتقدم أسرع غداً؟",
  },
  {
    id: "f45",
    type: "daily_fact",
    fact: "الجسم والعقل مرتبطان: 10 دقائق من الحركة يومياً يحسّن الذاكرة والتركيز بنسبة 20%.",
  },
  {
    id: "f46",
    type: "quote",
    quote: "الفرق بين من يحلم ومن يُنجز هو: التنفيذ رغم الخوف.",
    author: "رفيق",
  },
  {
    id: "f47",
    type: "mindset_flip",
    old: "أنا لا أرى نتائج",
    newBelief: "النتائج تتراكم خفية ثم تظهر دفعة واحدة",
  },
  {
    id: "f48",
    type: "ai_tip",
    tip: "استخدم AI لكتابة أول بريد إلكتروني للعملاء: 'اكتب بريد تعريف احترافي بالعربية لـ [خدمتك] موجّه لـ [جمهورك]. اجعله شخصياً وقصيراً وفيه CTA واضح.'",
    tool: "Claude",
  },
  {
    id: "f49",
    type: "story",
    story: "أحمد كان يخاف من الرفض. قرر أن يتلقى 100 رفض متعمداً. في الرحلة، وجد 12 شخصاً قالوا نعم. الخوف من الرفض هو أكبر تهديد للنجاح.",
  },
  {
    id: "f50",
    type: "income_idea",
    title: "نظام CRM بسيط بـ Notion + AI",
    category: "SaaS Alternative",
    idea: "الشركات الصغيرة تحتاج CRM بسيطاً. ابنِ قالب Notion متكامل مع AI ووكيل تلقائي. بيعه مرة واحدة + صيانة شهرية.",
    firstStep: "ابنِ نموذج CRM بـ Notion وأضف صف 'ملاحظات AI' يلخص كل عميل.",
  },
  {
    id: "f51",
    type: "dopamine_detox",
    challenge: "لا سوشيال ميديا من بعد المغرب حتى النوم",
    duration: "ساعتان",
    benefit: "ينام دماغك بشكل أعمق ويصحى أكثر إبداعاً",
  },
  {
    id: "f52",
    type: "dopamine_detox",
    challenge: "ابدأ صباحك ساعة كاملة بدون هاتف",
    duration: "60 دقيقة",
    benefit: "تبرمج دماغك على التركيز قبل الإدمان اليومي",
  },
  {
    id: "f53",
    type: "dopamine_detox",
    challenge: "يوم واحد بدون يوتيوب أو نتفليكس",
    duration: "يوم كامل",
    benefit: "تُعيد تشكيل مسارات المكافأة في دماغك",
  },
];

export const SWIPE_CARDS = [
  { id: "s1", type: "belief", text: "أصدق إن المال صعب الوصول لأمثالي", category: "belief" },
  { id: "s2", type: "habit_dare", text: "تجرأ تسجل فيديو قصير عن مهارتك الآن", category: "dare" },
  { id: "s3", type: "belief", text: "أصدق إن وقتي ليس كافياً لبناء مشروع", category: "belief" },
  { id: "s4", type: "income_idea", text: "هل يمكنك بيع خدمة كتابة بـ AI هذا الأسبوع؟", category: "idea" },
  { id: "s5", type: "daily_check", text: "تحدثت مع نفسك بقسوة اليوم؟", category: "check" },
  { id: "s6", type: "belief", text: "أصدق إن التسويق الذاتي تبجّح", category: "belief" },
  { id: "s7", type: "habit_dare", text: "تجرأ تعيّن 3 ساعات تركيز غير متقطعة غداً", category: "dare" },
  { id: "s8", type: "daily_check", text: "أكلت طعاماً صحياً اليوم؟", category: "check" },
  { id: "s9", type: "belief", text: "أصدق إن فرص AI للأجانب فقط", category: "belief" },
  { id: "s10", type: "income_idea", text: "هل يمكنك بناء أداة AI بسيطة لمشكلة في مجالك؟", category: "idea" },
];

export type MorningRitualStep =
  | { id: string; title: string; instruction: string; type: "breathe" }
  | { id: string; title: string; instruction: string; type: "goal"; goal: string }
  | { id: string; title: string; instruction: string; type: "affirmation"; affirmation: string }
  | { id: string; title: string; instruction: string; type: "input"; placeholder: string }
  | { id: string; title: string; instruction: string; type: "complete" };

export const MORNING_RITUAL_STEPS: MorningRitualStep[] = [
  {
    id: "breathe",
    title: "التنفس العميق",
    instruction: "خذ 3 أنفاس عميقة — 4 ثواني شهيق، 4 ثواني ثبات، 4 ثواني زفير",
    type: "breathe",
  },
  {
    id: "goal",
    title: "قراءة الهدف",
    instruction: "اقرأها بصوت عال، أخي:",
    goal: "حرية مالية خلال 3 سنوات عبر AI والمحتوى الرقمي",
    type: "goal",
  },
  {
    id: "affirmation",
    title: "التأكيد الإيجابي",
    instruction: "قل هذا ثلاث مرات:",
    affirmation: "أنا أبني قيمة حقيقية كل يوم وأستحق النجاح المالي",
    type: "affirmation",
  },
  {
    id: "one_thing",
    title: "الشيء الواحد",
    instruction: "أهم شيء تفعله اليوم:",
    type: "input",
    placeholder: "اكتب هدفك الأهم اليوم...",
  },
  {
    id: "launch",
    title: "الانطلاق",
    instruction: "صباحك محمّل — اذهب وافعل",
    type: "complete",
  },
];

export const LEVELS = [
  { level: 1, title: "المبتدئ", minXP: 0, maxXP: 200 },
  { level: 2, title: "الطالب", minXP: 200, maxXP: 500 },
  { level: 3, title: "الساعي", minXP: 500, maxXP: 1000 },
  { level: 4, title: "المجاهد", minXP: 1000, maxXP: 1800 },
  { level: 5, title: "المنتج", minXP: 1800, maxXP: 3000 },
  { level: 6, title: "المحترف", minXP: 3000, maxXP: 4500 },
  { level: 7, title: "الخبير", minXP: 4500, maxXP: 6500 },
  { level: 8, title: "المؤثر", minXP: 6500, maxXP: 9000 },
  { level: 9, title: "الحر مالياً", minXP: 9000, maxXP: 12000 },
  { level: 10, title: "المليارديرات", minXP: 12000, maxXP: 99999 },
];

export function getLevelForXP(xp: number) {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].minXP) return LEVELS[i];
  }
  return LEVELS[0];
}

export const WEEK_JOURNAL_QUESTIONS: Record<number, { q1: string; q2: string; q3: string }> = {
  1: {
    q1: "أيش أهم شيء حصل اليوم نحو هدفك؟",
    q2: "متى أحسست بخوف أو مقاومة؟",
    q3: "شيء واحد تفعله غداً لا محالة:",
  },
  2: {
    q1: "أيش قدمت اليوم كـ صانع AI — مش مستهلك؟",
    q2: "ما أكبر درس تعلمته اليوم؟",
    q3: "لو تكلم نفسك قبل سنة، وش تقول؟",
  },
  3: {
    q1: "كيف تقدم مشروعك اليوم — حتى خطوة صغيرة؟",
    q2: "ما أكبر خوف واجهته اليوم؟ كيف تجاوزته؟",
    q3: "أيش تحتاج تتوقف عن فعله كي تتقدم؟",
  },
  4: {
    q1: "كيف تغيرت من اليوم 1 حتى الآن؟",
    q2: "ما الذي ستأخذه من هذه الرحلة إلى حياتك الدائمة؟",
    q3: "رسالتك لنفسك في اليوم 60 من الآن:",
  },
};
