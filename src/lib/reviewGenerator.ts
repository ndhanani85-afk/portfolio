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

export const COUNSELING_SEO_WORD_LIST = [
  "family counselor",
  "marriage counselor",
  "couples counseling",
  "premarital counseling",
  "parenting coach",
  "parent-teen conflict support",
  "teen academic stress counseling",
  "corporate burnout coach",
  "life coach",
  "relationship repair sessions",
  "emotional wellness coaching",
  "communication skills for couples",
  "anxiety and stress management",
] as const;

export const COUNSELING_GEO_WORD_LIST = [
  "Surat, Gujarat",
  "Surat clinic",
  "in-person sessions in Surat",
  "online Zoom sessions from Surat",
  "families in Gujarat",
  "Gujarati and Hindi counseling in Surat",
  "Gujarat, India",
] as const;

export function pickCounselingSeoGeoTerms(category = "All", subType = "All"): {
  seoTerm: string;
  geoArea: string;
} {
  const catLower = category.toLowerCase();
  let seoPool = [...COUNSELING_SEO_WORD_LIST];
  if (catLower.includes("parent")) {
    seoPool = COUNSELING_SEO_WORD_LIST.filter((w) => w.includes("parent") || w.includes("family") || w.includes("teen"));
  } else if (catLower.includes("relation")) {
    seoPool = COUNSELING_SEO_WORD_LIST.filter((w) => w.includes("marriage") || w.includes("couple") || w.includes("relationship") || w.includes("premarital"));
  } else if (catLower.includes("burnout")) {
    seoPool = COUNSELING_SEO_WORD_LIST.filter((w) => w.includes("burnout") || w.includes("stress") || w.includes("life coach"));
  } else if (catLower.includes("teen")) {
    seoPool = COUNSELING_SEO_WORD_LIST.filter((w) => w.includes("teen") || w.includes("parent") || w.includes("anxiety"));
  } else if (catLower.includes("emotion")) {
    seoPool = COUNSELING_SEO_WORD_LIST.filter((w) => w.includes("emotional") || w.includes("anxiety") || w.includes("life coach"));
  } else if (catLower.includes("communicat")) {
    seoPool = COUNSELING_SEO_WORD_LIST.filter((w) => w.includes("communication") || w.includes("couple") || w.includes("family"));
  }

  const isOnline = subType.toLowerCase().includes("online");
  const geoPool = isOnline
    ? ["online Zoom sessions from Surat", "families in Gujarat", "Gujarati and Hindi counseling in Surat", "Surat, Gujarat"]
    : [...COUNSELING_GEO_WORD_LIST];

  return {
    seoTerm: pickRandom(seoPool.length > 0 ? seoPool : [...COUNSELING_SEO_WORD_LIST]),
    geoArea: pickRandom(geoPool),
  };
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
  "If you are looking for a trusted {seoTerm} in {geoArea}, Nikunj Dhanani is deeply dependable. Through {format}, he offered calm, practical frameworks for {focus} that brought clarity and harmony home.",
  "Booked {format} with Nikunj Dhanani ({geoArea}) for {focus}. Unlike generic advice, his {seoTerm} approach ended every session with step-by-step tools we applied the same week.",
  "For anyone in {geoArea} seeking {focus}, Nikunj Dhanani makes difficult conversations feel safe and structured. As a {seoTerm}, he helped improve our daily calm and communication noticeably.",
  "Consulted Nikunj Dhanani for {seoTerm} in {geoArea} around {focus}. His {format} combine attentive listening with clear psychological frameworks, helping resolve recurring tension respectfully.",
  "Wondering who to trust for {seoTerm} in {geoArea}? Working with Nikunj Dhanani on {focus} through {format} gave me steady emotional clarity and healthy boundaries without judgment.",
];

// Light mixed counseling templates (not too much Hindi/Gujarati, ~75-80% English)
const EN_HI_COUNSELING_TEMPLATES = [
  "Booked {format} with Nikunj Dhanani ({geoArea}) for {focus}, aur unki {seoTerm} guidance bahot calm aur practical rahi. Every session gave us step-by-step clarity without unnecessary stress.",
  "If anyone in {geoArea} needs {seoTerm} for {focus}, Nikunj Dhanani sir sab kuch bina kisi judgment ke samjhate hain. After a few {format}, our communication felt much calmer and clearer.",
];

const EN_GU_COUNSELING_TEMPLATES = [
  "Consulted Nikunj Dhanani in {geoArea} for {seoTerm} around {focus} through {format}, and experience bahu j saras rahyo. Practical reflection steps helped bring peace and clarity at home.",
  "For families across {geoArea} looking for {seoTerm} and {focus}, Nikunj Dhanani is bahu j supportive and respectful. Their {format} turned stress into clear, workable daily habits.",
];

export function generateCounselingReview({
  category = "All",
  subType = "All",
  seeds = [],
}: {
  category?: string;
  subType?: string;
  seeds?: CounselingReviewSeed[];
}): string {
  const activeCat = category || "All";
  const activeTyp = subType || "All";

  const focus = FOCUS_LABELS[activeCat] || activeCat.toLowerCase();
  const format = FORMAT_LABELS[activeTyp] || activeTyp.toLowerCase();
  const { seoTerm, geoArea } = pickCounselingSeoGeoTerms(activeCat, activeTyp);

  // ~48% Full English (incl. DB seeds), ~26% Light EN+Hindi mix, ~26% Light EN+Gujarati mix
  const roll = Math.random();
  if (roll >= 0.48) {
    const pool = roll < 0.74 ? EN_HI_COUNSELING_TEMPLATES : EN_GU_COUNSELING_TEMPLATES;
    return pickRandom(pool)
      .replace(/\{focus\}/g, focus)
      .replace(/\{format\}/g, format)
      .replace(/\{seoTerm\}/g, seoTerm)
      .replace(/\{geoArea\}/g, geoArea);
  }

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
      : `${seedText.replace(/[.!?]+$/, "")}. Highly recommend Nikunj Dhanani for ${seoTerm} in ${geoArea}.`;
  }

  const template = pickRandom(COUNSELING_TEMPLATES);
  return template
    .replace(/\{focus\}/g, focus)
    .replace(/\{format\}/g, format)
    .replace(/\{seoTerm\}/g, seoTerm)
    .replace(/\{geoArea\}/g, geoArea);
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
