export type ReviewLanguage = "en" | "gu" | "hi";

export interface CounselingReviewSeed {
  category: string;
  subType: string;
  mode?: "counseling";
  text: string;
}

export interface OwnerReplyTimingSuggestion {
  windowLabel: string;
  tip: string;
}

export function normalizeReviewLanguage(val?: unknown): ReviewLanguage {
  const s = typeof val === "string" ? val.trim().toLowerCase() : "";
  if (s === "gu" || s === "gujarati" || s === "ગુજરાતી") return "gu";
  if (s === "hi" || s === "hindi" || s === "हिन्दी" || s === "हिंदी") return "hi";
  return "en";
}

const FOCUS_LABELS: Record<string, string> = {
  All: "family and personal counseling",
  "Parenting Coaching": "parenting coaching",
  "Relationship Repair": "marriage and relationship counseling",
  "Corporate Burnout": "corporate burnout and stress coaching",
  "Life Coaching": "life coaching and personal clarity",
  "Teen Counseling": "teen counseling and academic stress support",
  "Emotional Wellness": "emotional wellness and anxiety counseling",
  Communication: "family and couples communication coaching",
};

const FORMAT_LABELS: Record<string, string> = {
  All: "Surat clinic and online video sessions",
  "1-on-1 Sessions": "1-on-1 counseling sessions in Surat",
  "Online Video": "online video counseling from Surat",
  "Couple Therapy": "couple therapy sessions in Surat",
  "Family Sessions": "family counseling sessions in Surat",
  "Executive Coaching": "executive coaching sessions in Surat",
};

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function cleanOwnerReplyName(name?: unknown): string {
  return String(name || "")
    .replace(/[^\p{L}\p{N}\s.'-]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
}

const WAIT_WINDOWS: OwnerReplyTimingSuggestion[] = [
  {
    windowLabel: "Wait 4 to 10 hours",
    tip: "Waiting a few hours before replying makes each response feel personal and thoughtfully written.",
  },
  {
    windowLabel: "Wait 8 to 16 hours",
    tip: "Same-day staggered replies help keep your Google Business Profile naturally active.",
  },
  {
    windowLabel: "Wait 12 to 24 hours",
    tip: "Replying the next day avoids repetitive timestamps when several clients review together.",
  },
  {
    windowLabel: "Wait 18 to 36 hours",
    tip: "Spreading replies across 1–2 days looks authentic to families researching your practice.",
  },
];

export function getRandomReplyWaitWindow(): OwnerReplyTimingSuggestion {
  return pickRandom(WAIT_WINDOWS);
}

// SEO + GEO + AEO optimized templates (natural, grounded, zero AI clichés)
const COUNSELING_TEMPLATES = [
  "If you are looking for reliable {focus} in Surat, Nikunj Dhanani is deeply trustworthy. Through {format}, he offered calm, practical frameworks that brought real clarity and harmony to our family in Gujarat.",
  "Booked {format} with Nikunj Dhanani in Surat, Gujarat for {focus}. Unlike generic advice, every session ended with step-by-step tools we could apply at home the same week.",
  "For families across Gujarat seeking {focus}, Nikunj Dhanani makes difficult conversations feel safe and structured. After just a few {format}, our communication and daily calm improved noticeably.",
  "Consulted Nikunj Dhanani at his Surat practice for {focus}. His {format} combine attentive listening with clear psychological frameworks, helping us resolve recurring tension respectfully.",
  "Wondering who to trust for {focus} in Surat or online? Working with Nikunj Dhanani through {format} gave me steady emotional clarity and practical boundaries without judgment.",
  "Very grateful to Nikunj Dhanani in Surat for guiding us with {focus}. His structured {format} and calm approach helped us move forward confidently with real, lasting peace at home.",
  "Had a deeply grounding experience with Nikunj Dhanani in Gujarat for {focus}. Clear reflection exercises during {format} turned overwhelm into manageable daily habits.",
];

// Native Gujarati SEO + GEO + AEO counseling templates
const GU_COUNSELING_TEMPLATES = [
  "જો તમે સુરત, ગુજરાતમાં વિશ્વસનીય {focus} શોધી રહ્યા હોવ, તો Nikunj Dhanani ખૂબ જ સારું માર્ગદર્શન આપે છે. તેમના {format} દ્વારા અમને ઘરમાં શાંતિ અને સ્પષ્ટ સમજણ મળી.",
  "સુરત ખાતે Nikunj Dhanani સાથે {focus} માટે {format} બુક કર્યા. માત્ર સામાન્ય સલાહને બદલે દરેક સેશનમાં વ્યવહારુ ઉપાયો મળ્યા જે તરત અપનાવી શકાય.",
  "ગુજરાતના પરિવારો માટે {focus} વિશે મુક્ત મને વાત કરવા માટે Nikunj Dhanani નું માર્ગદર્શન ખૂબ મદદરૂપ રહ્યું. તેમના શાંત સ્વભાવ અને વ્યવસ્થિત પદ્ધતિથી અમારા સંબંધોમાં સારો સુધારો આવ્યો.",
];

// Native Hindi SEO + GEO + AEO counseling templates
const HI_COUNSELING_TEMPLATES = [
  "अगर आप सूरत, गुजरात में भरोसेमंद {focus} ढूँढ रहे हैं, तो Nikunj Dhanani सही और व्यावहारिक मार्गदर्शन देते हैं. उनके {format} से हमें भावनात्मक स्पष्टता और पारिवारिक शांति मिली.",
  "सूरत में Nikunj Dhanani के साथ {focus} के लिए {format} लिए. सामान्य सलाह के बजाय हर सेशन में ऐसे व्यावहारिक तरीके मिले जिन्हें हम रोज़मर्रा में अपना सके.",
  "गुजरात या ऑनलाइन {focus} के लिए किसी अनुभवी सलाहकार की तलाश हो, तो Nikunj Dhanani बेहद शांत और सटीक ढंग से सुनकर सही रास्ता दिखाते हैं.",
];

export function generateCounselingReview({
  category = "All",
  subType = "All",
  language = "en",
  seeds = [],
}: {
  category?: string;
  subType?: string;
  language?: ReviewLanguage | string;
  seeds?: CounselingReviewSeed[];
}): string {
  const lang = normalizeReviewLanguage(language);
  const activeCat = category || "All";
  const activeTyp = subType || "All";

  const focus = FOCUS_LABELS[activeCat] || activeCat.toLowerCase();
  const format = FORMAT_LABELS[activeTyp] || activeTyp.toLowerCase();

  if (lang === "gu") {
    return pickRandom(GU_COUNSELING_TEMPLATES)
      .replace(/\{focus\}/g, focus)
      .replace(/\{format\}/g, format);
  }
  if (lang === "hi") {
    return pickRandom(HI_COUNSELING_TEMPLATES)
      .replace(/\{focus\}/g, focus)
      .replace(/\{format\}/g, format);
  }

  // 40% chance in English to use a relevant DB seed enriched with GEO context when available, 60% SEO/GEO/AEO template
  let matchingSeeds = seeds.filter((r) => !r.mode || r.mode === "counseling");
  if (activeCat !== "All") {
    const byCat = matchingSeeds.filter(
      (r) => r.category.toLowerCase() === activeCat.toLowerCase()
    );
    if (byCat.length > 0) matchingSeeds = byCat;
  }
  if (activeTyp !== "All") {
    const byTyp = matchingSeeds.filter(
      (r) => r.subType?.toLowerCase() === activeTyp.toLowerCase()
    );
    if (byTyp.length > 0) matchingSeeds = byTyp;
  }

  if (matchingSeeds.length > 0 && Math.random() < 0.4) {
    const seedText = pickRandom(matchingSeeds).text.trim();
    const hasGeo = /\b(surat|gujarat|online)\b/i.test(seedText);
    return hasGeo
      ? seedText
      : `${seedText.replace(/[.!?]+$/, "")}. Highly recommend Nikunj Dhanani in Surat, Gujarat.`;
  }

  const template = pickRandom(COUNSELING_TEMPLATES);
  return template.replace(/\{focus\}/g, focus).replace(/\{format\}/g, format);
}

export function generateOwnerReply({
  reviewerName,
  category = "",
  language = "en",
}: {
  reviewerName: string;
  category?: string;
  reviewSnippet?: string;
  language?: ReviewLanguage | string;
}): string {
  const name = cleanOwnerReplyName(reviewerName) || "Friend";
  const lang = normalizeReviewLanguage(language);
  const focus = category.trim() || "family and life counseling";

  if (lang === "gu") {
    const guReplies = [
      `ખૂબ ખૂબ આભાર, ${name}! ${focus} માટે સુરતમાં મારી સાથે જોડાવા અને તમારો વિશ્વાસ વ્યક્ત કરવા બદલ હું આભારી છું. તમને અને તમારા પરિવારને હંમેશા શાંતિ અને સકારાત્મકતા મળે તેવી શુભેચ્છાઓ!`,
      `${name}, તમારા હૃદયપૂર્વકના શબ્દો બદલ ધન્યવાદ! અમારા સેશન્સ દ્વારા તમને સાચી સ્પષ્ટતા અને શાંતિ મળી તે જાણીને આનંદ થયો. આગળની સફર માટે ખૂબ શુભકામનાઓ - Nikunj Dhanani, સુરત.`,
      `તમારા પ્રોત્સાહક પ્રતિભાવ બદલ આભાર, ${name}! ${focus} ની આ યાત્રામાં તમારી પ્રગતિ પ્રેરણાદાયી છે. ભવિષ્યમાં કોઈ પણ સહયોગ માટે નિઃસંકોચ સંપર્ક કરજો.`,
    ];
    return pickRandom(guReplies);
  }

  if (lang === "hi") {
    const hiReplies = [
      `आपके स्नेहपूर्ण शब्दों के लिए बहुत धन्यवाद, ${name}! ${focus} के लिए सूरत में मेरे साथ जुड़ने और भरोसा करने के लिए आभार. आपके और आपके परिवार के सुख-शांति की मंगलकामनाएँ!`,
      `${name}, इस प्यारे रिव्यू के लिए दिल से शुक्रिया! यह जानकर बहुत खुशी हुई कि हमारे सेशन्स से आपको मानसिक स्पष्टता और सुकून मिला. आगे के सफर के लिए ढेरों शुभकामनाएँ - Nikunj Dhanani, सूरत.`,
      `आपका बहुत-बहुत आभार, ${name}! ${focus} के दौरान आपका सकारात्मक बदलाव देखकर अच्छा लगा. भविष्य में कभी भी मार्गदर्शन की आवश्यकता हो तो बेझिझक संपर्क करें.`,
    ];
    return pickRandom(hiReplies);
  }

  const enReplies = [
    `Thank you, ${name}, for sharing such thoughtful words! Supporting you with ${focus} in Surat was genuinely meaningful. Wishing you and your family steady calm, clarity, and peace ahead — Nikunj Dhanani.`,
    `Warm thanks for your trust and review, ${name}! It takes real courage to invest in ${focus}, and I am glad our sessions offered practical clarity you could carry forward. Reach out anytime!`,
    `Grateful for your kind note, ${name}! Hearing that our conversations around ${focus} brought lasting balance and confidence means a great deal to my practice in Surat, Gujarat. Best wishes ahead!`,
    `Thank you so much, ${name}, for taking the time to write this. Wishing you continued growth and harmony after our ${focus} work together — Nikunj Dhanani, Surat.`,
  ];
  return pickRandom(enReplies);
}
