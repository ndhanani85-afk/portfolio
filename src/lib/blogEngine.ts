export type BlogCategorySlug =
  | "parenting-youth"
  | "relationship-repair"
  | "stress-burnout"
  | "corporate-resilience";

export interface BlogSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LocalizedBlogContent {
  title: string;
  excerpt: string;
  category: string;
  sections: BlogSection[];
  takeaway: string;
  reflectionPrompt: string;
}

export interface BlogPostRecord {
  id: string;
  slug: string;
  topicKey: string;
  title: string;
  excerpt: string;
  category: string;
  categorySlug: BlogCategorySlug;
  readingMinutes: number;
  author: "Nikunj Dhanani";
  trendSource: "google_news_rss" | "curated_engine" | "combinatorial_engine" | "manual";
  trendKeyword?: string;
  sections: BlogSection[];
  takeaway: string;
  reflectionPrompt: string;
  gu?: LocalizedBlogContent;
  publishedDate: string; // YYYY-MM-DD (IST)
  publishedAt: string; // ISO timestamp
  views: number;
  likes: number;
}

export const BLOG_CATEGORIES: Array<{
  slug: BlogCategorySlug;
  label: string;
  labelGu: string;
  rssQuery: string;
}> = [
  {
    slug: "parenting-youth",
    label: "Parenting & Youth",
    labelGu: "પેરેન્ટિંગ અને બાળ-ઉછેર",
    rssQuery: "parenting teen screen time OR child anxiety OR family stress India",
  },
  {
    slug: "relationship-repair",
    label: "Relationship Repair",
    labelGu: "સંબંધ અને દાંપત્ય જીવન",
    rssQuery: "marriage communication OR couples stress OR relationship emotional health",
  },
  {
    slug: "stress-burnout",
    label: "Stress & Burnout",
    labelGu: "માનસિક તણાવ અને થાક",
    rssQuery: "burnout OR decision fatigue OR sleep stress management India",
  },
  {
    slug: "corporate-resilience",
    label: "Corporate Resilience",
    labelGu: "કામ અને વ્યવસાયિક શાંતિ",
    rssQuery: "workplace burnout OR founder stress OR team communication leadership",
  },
];

interface TopicBlueprint {
  topicKey: string;
  categorySlug: BlogCategorySlug;
  keywords: string[];
  title: string;
  excerpt: string;
  patternOpening: string;
  deeperWhy: string;
  practicalHeading: string;
  practicalIntro: string;
  practicalSteps: string[];
  closingGuidance: string;
  takeaway: string;
  reflectionPrompt: string;
  gu: {
    title: string;
    excerpt: string;
    patternOpening: string;
    deeperWhy: string;
    practicalHeading: string;
    practicalIntro: string;
    practicalSteps: string[];
    closingGuidance: string;
    takeaway: string;
    reflectionPrompt: string;
  };
}

const EN_CONTACT_BRIDGE =
  "These small steps can make tonight feel lighter. Still, many people wonder why the exact same pain returns every few weeks—because every home has one hidden personal pattern that a short article cannot see from the outside. That missing piece is what Nikunj Dhanani helps you uncover gently in a private 1-on-1 conversation.";

const GU_CONTACT_BRIDGE =
  "આ નાના પગલાં આજની સાંજ થોડી શાંત બનાવી શકે છે. છતાં ઘણા લોકો વિચારે છે કે દર થોડા અઠવાડિયે એ જ દુઃખ અને તણાવ કેમ પાછો આવે છે—કારણ કે દરેક ઘરમાં એક એવી છુપી વાત હોય છે જે કોઈ સામાન્ય લેખથી નથી પકડાતી. એ જ ખૂટતો ભાગ નિકુંજ ધાનાણી સાથેની ખાનગી ૧-ઓન-૧ વાતચીતમાં શાંતિથી ઉકેલી શકાય છે.";

const TOPIC_BANK: TopicBlueprint[] = [
  {
    topicKey: "teen-screen-curfew-without-shouting",
    categorySlug: "parenting-youth",
    keywords: ["screen", "phone", "mobile", "teen", "social media", "gaming", "reels"],
    title: "Why Taking Away Your Teen's Phone Makes Them Pull Further Away",
    excerpt:
      "You only want your child to sleep on time and talk to you. Yet one fight over the phone leaves both of you hurt behind closed doors.",
    patternOpening:
      "It is 11:00 PM. You knock softly, ask them to keep the phone down, and within two minutes voices rise, doors shut, and you walk back to bed feeling like the villain in your own house.",
    deeperWhy:
      "Your teen is not trying to hurt you. Often that glowing screen is the only place they feel relaxed or accepted after a heavy day of school pressure. When you snatch the phone away in anger, they do not hear your love—they only feel trapped.",
    practicalHeading: "Two gentle steps to soften tonight",
    practicalIntro:
      "You do not need another strict lecture. Start with one calm shift before bedtime:",
    practicalSteps: [
      "Talk in the afternoon over snacks—never while their eyes are still glued to the screen at night.",
      "Keep all phones, including yours, in the living room before sleep so it feels like a shared family habit, not a punishment.",
    ],
    closingGuidance:
      "Even with new phone rules, many parents quietly ask why their teenager still hides their feelings. Every teen has an unspoken hurt behind the screen—and finding the right words to reach your child depends on your home's exact story.",
    takeaway:
      "Your child needs to feel safe with you before they can put the phone down.",
    reflectionPrompt:
      "What might your teen be trying to escape or hide when they stay awake on their phone late at night?",
    gu: {
      title: "ટીનેજર પાસેથી ફોન છીનવી લેવાથી વાત કેમ વધુ બગડે છે?",
      excerpt:
        "તમે ફક્ત એટલું જ ઇચ્છો છો કે બાળક સમયસર સૂવે અને તમારી સાથે વાત કરે—પણ ફોન પરનો એક ઝઘડો બંનેના દિલમાં અંતર વધારી દે છે.",
      patternOpening:
        "રાત્રે ૧૧ વાગ્યા છે. તમે પ્રેમથી કહો છો કે હવે ફોન મૂકી દે, અને બે જ મિનિટમાં અવાજ ઊંચો થાય છે, રૂમનો દરવાજો બંધ થાય છે અને તમને લાગે છે કે ઘરમાં તમે જ ખરાબ બની ગયા.",
      deeperWhy:
        "તમારું બાળક તમને દુઃખ આપવા નથી માંગતું. ઘણી વાર આખા દિવસના અભ્યાસ અને તણાવ પછી એ સ્ક્રીન જ એમને થોડો આરામ આપે છે. ગુસ્સામાં ફોન લઈ લેવાથી એમને તમારો પ્રેમ નહીં, ફક્ત કડકાઈ દેખાય છે.",
      practicalHeading: "આજની રાત શાંત કરવાના બે સરળ પગલાં",
      practicalIntro:
        "લાંબું ભાષણ આપવાની જરૂર નથી. બસ આ બે નાની શરૂઆત કરો:",
      practicalSteps: [
        "રાત્રે સૂતી વખતે નહીં, પણ બપોરે હળવા મૂડમાં ચા-નાસ્તા સાથે શાંતિથી વાત કરો.",
        "રાત્રે બધાના ફોન—તમારા પોતાના પણ—રૂમની બહાર ચાર્જ પર મૂકવાનો ઘરનો સામૂહિક નિયમ બનાવો.",
      ],
      closingGuidance:
        "ફોન મૂકી દીધા પછી પણ ઘણા માતા-પિતાને લાગે છે કે બાળક હજી મનની વાત નથી કહેતું. દરેક ટીનેજરના મૌન પાછળ એક અલગ કારણ હોય છે, જે સમજવા માટે યોગ્ય માર્ગદર્શન જરૂરી બને છે.",
      takeaway:
        "બાળક ફોન ત્યારે જ મૂકે છે જ્યારે એમને તમારી પાસે સુરક્ષિત અને સમજાયેલું લાગે.",
      reflectionPrompt:
        "રાત્રે મોડે સુધી ફોન જોતી વખતે તમારું બાળક કદાચ કયા તણાવથી દૂર ભાગવાનો પ્રયત્ન કરી રહ્યું છે?",
    },
  },
  {
    topicKey: "silent-scorekeeping-in-marriage",
    categorySlug: "relationship-repair",
    keywords: ["marriage", "couple", "partner", "spouse", "argument", "relationship", "divorce"],
    title: "The Lonely Feeling of Living Together Yet Carrying Everything Alone",
    excerpt:
      "Couples rarely fight over small chores. They fight because both feel tired, unseen, and quietly keep count of who gave more.",
    patternOpening:
      "You sit at the same dining table every night, yet inside you feel completely alone. One small forgotten task starts a cold silence that lasts for days.",
    deeperWhy:
      "When hurt goes unspoken for months, the heart stops asking for help and starts keeping score. You do not really want an apology about the dishes—you want your partner to notice how heavy your day felt.",
    practicalHeading: "Two small shifts to break the coldness",
    practicalIntro:
      "Before another small thing turns into a big fight this week, try this:",
    practicalSteps: [
      "Say 'I am really tired today and need a hand' instead of 'You never care or help me.'",
      "Thank your partner out loud for one ordinary thing they did today, even on a busy evening.",
    ],
    closingGuidance:
      "Saying thank you helps for a day, yet deep hurt from old arguments often stays stuck beneath the surface. Knowing how to open that locked conversation without starting another fight is something couples often need gentle, neutral help with.",
    takeaway:
      "Speak your tiredness gently before it turns into silent anger.",
    reflectionPrompt:
      "What is one quiet pain you have been carrying this month that you have not known how to put into words for your partner?",
    gu: {
      title: "એક જ ઘરમાં સાથે રહેવા છતાં એકલતા કેમ લાગે છે?",
      excerpt:
        "દંપતી વચ્ચે ઝઘડા નાની વાતો પર નથી થતા—ઝઘડા ત્યારે થાય છે જ્યારે બંને થાકેલા હોય અને મનમાં 'મેં વધુ કર્યું' નો હિસાબ ચાલતો હોય.",
      patternOpening:
        "રોજ રાત્રે એક જ ટેબલ પર સાથે જમવા છતાં અંદરથી સાવ એકલું લાગે છે. એક નાની ભૂલી ગયેલી વાત પર બે-ત્રણ દિવસ સુધી બોલવાનું બંધ થઈ જાય છે.",
      deeperWhy:
        "જ્યારે મહિનાઓ સુધી મનની વાત કહેવાતી નથી, ત્યારે દિલ મદદ માંગવાનું બંધ કરીને ફરિયાદોનો હિસાબ રાખવા લાગે છે. તમને ખરેખર કામની ફરિયાદ નથી—તમે ફક્ત એટલું ઇચ્છો છો કે તમારો સાથી તમારો થાક સમજે.",
      practicalHeading: "અબોલા તોડવાના બે નાના પગલાં",
      practicalIntro:
        "આ અઠવાડિયે ફરી કોઈ નાની વાત મોટો ઝઘડો બને તે પહેલાં આ પ્રયત્ન કરો:",
      practicalSteps: [
        "'તમને મારી કોઈ પડી જ નથી' કહેવાને બદલે કહો, 'આજે હું ખૂબ થાકી ગયો/ગઈ છું, મને થોડી મદદ જોઈએ છે.'",
        "વ્યસ્ત દિવસમાં પણ સાથીએ કરેલા એક સાદા કામ માટે દિલથી આભાર માનો.",
      ],
      closingGuidance:
        "એક દિવસ પ્રેમથી બોલવાથી થોડી રાહત મળે છે, પણ જૂના ઘા અને વારંવાર આવતી કડવાશ એમ જ નથી જતી. ઝઘડો વધ્યા વગર દિલ ખોલીને કેવી રીતે વાત કરવી તે માટે ઘણીવાર નિષ્પક્ષ માર્ગદર્શન ખૂબ મદદરૂપ બને છે.",
      takeaway:
        "થાક અને દુઃખ ચૂપચાપ સંઘરી રાખવાને બદલે સમયસર હળવા શબ્દોમાં કહો.",
      reflectionPrompt:
        "આ મહિને એવી કઈ વાત છે જે તમને અંદરથી દુઃખ આપે છે પણ તમે તમારા સાથીને કહી શક્યા નથી?",
    },
  },
  {
    topicKey: "decision-fatigue-entrepreneurs",
    categorySlug: "stress-burnout",
    keywords: ["burnout", "fatigue", "stress", "anxiety", "overwhelm", "work", "sleep"],
    title: "Why You Feel Empty at 6 PM Even When Work Is Going Well",
    excerpt:
      "Outside, people think you are doing great. Inside, your mind is so tired that even a simple question at home feels like too much.",
    patternOpening:
      "Everyone respects how hard you work. Yet when you reach home and your spouse or child asks a simple question, irritation bursts out before you can stop it—and then guilt hits you all night.",
    deeperWhy:
      "All day long, every problem, call, and money decision lands on your shoulders. By evening, your heart and mind have nothing left to give—so the people you love most end up getting the tired leftovers of your day.",
    practicalHeading: "Two simple habits before walking inside your door",
    practicalIntro:
      "Give yourself five quiet minutes between work and home:",
    practicalSteps: [
      "Sit in your car or take a 4-minute quiet walk before ringing the doorbell so work stress stays outside.",
      "Write tomorrow's top three tasks on paper before leaving your desk so your mind stops spinning at midnight.",
    ],
    closingGuidance:
      "A five-minute pause gives you breathing room tonight, yet if you keep snapping at the people you love or lying awake at 2 AM, there is usually a deeper weight you have been carrying alone for years.",
    takeaway:
      "Leave work noise outside the door so your family gets you, not just your tired mood.",
    reflectionPrompt:
      "Who at home has been paying the price for the silent pressure you carry at work?",
    gu: {
      title: "કામ સારું ચાલતું હોવા છતાં સાંજે અંદરથી સાવ ખાલી કેમ લાગે છે?",
      excerpt:
        "બહારથી લોકો માને છે કે તમે ખૂબ સફળ છો, પણ અંદરથી મન એટલું થાકી ગયું હોય છે કે ઘરમાં સાદો સવાલ પણ ભાર લાગે છે.",
      patternOpening:
        "બધા તમારી મહેનતની પ્રશંસા કરે છે. છતાં સાંજે ઘરે આવીને પત્ની કે બાળક કોઈ સાદો સવાલ પૂછે, અને અચાનક ગુસ્સો નીકળી જાય છે—અને પછી આખી રાત અપરાધભાવ સતાવે છે.",
      deeperWhy:
        "આખો દિવસ દરેક ફોન, જવાબદારી અને નિર્ણયનો ભાર તમારા પર રહે છે. સાંજ સુધીમાં મનની બધી શક્તિ ખર્ચાઈ જાય છે, એટલે જે લોકોને તમે સૌથી વધુ પ્રેમ કરો છો તેમને તમારા થાકનો હિસ્સો મળે છે.",
      practicalHeading: "ઘરમાં પગ મૂકતા પહેલાંની બે નાની ટેવો",
      practicalIntro:
        "કામ અને ઘર વચ્ચે માત્ર પાંચ મિનિટનો શાંત સમય કાઢો:",
      practicalSteps: [
        "ઘરની ઘંટડી વગાડતા પહેલાં ૪ મિનિટ શાંતિથી બેસો કે ચાલો, જેથી ઓફિસનો તણાવ બહાર જ રહી જાય.",
        "કાલના ત્રણ મુખ્ય કામ કાગળ પર લખી લો, જેથી રાત્રે ઊંઘમાં એ વિચારો સતાવે નહીં.",
      ],
      closingGuidance:
        "પાંચ મિનિટનો વિરામ આજની સાંજ બચાવે છે, પણ જો વર્ષોથી મનમાં દબાયેલો ભાર ઊંઘ અને સંબંધો બગાડી રહ્યો હોય તો એને એકલા ઊંચકવાની જરૂર નથી.",
      takeaway:
        "ઓફિસનો થાક દરવાજા બહાર મૂકીને ઘરમાં આવો, જેથી પરિવારને તમારો પ્રેમ મળે.",
      reflectionPrompt:
        "તમારા કામના અદ્રશ્ય દબાણની કિંમત ઘરમાં સૌથી વધુ કોણ ચૂકવી રહ્યું છે?",
    },
  },
  {
    topicKey: "child-tantrum-coregulation",
    categorySlug: "parenting-youth",
    keywords: ["child", "tantrum", "kids", "parenting", "school", "behaviour", "meltdown"],
    title: "When Your Child Cries and Throws Things — Why Shouting Only Makes It Louder",
    excerpt:
      "In the middle of tears and screaming, your child is not being stubborn on purpose. They are scared by feelings too big for their tiny body.",
    patternOpening:
      "Your 6-year-old drops on the floor crying over a small toy. People around you stare. Your heart beats fast, your voice gets loud, and two minutes later both of you are in tears.",
    deeperWhy:
      "A crying child cannot hear long rules or scolding when their feelings are overflowing. When you shout back, their fear doubles—and they learn to hide from you instead of calming down.",
    practicalHeading: "Two calm responses in that heavy moment",
    practicalIntro:
      "Try doing less talking during the storm:",
    practicalSteps: [
      "Sit down at your child's eye level and take one slow, quiet breath before saying anything.",
      "Say softly, 'I see you are really upset, I am right here—we will talk once you feel calm.'",
    ],
    closingGuidance:
      "Staying calm once feels good, yet when meltdowns happen every single day, parents feel completely drained and helpless. Discovering what triggers your child's repeated storms often needs someone who understands both the child and your daily home rhythm.",
    takeaway:
      "Lend your child your calm voice first; save the lesson for after the tears stop.",
    reflectionPrompt:
      "When your child cries loudly, what scares you more—their behavior, or feeling helpless as a parent?",
    gu: {
      title: "જ્યારે બાળક રડે અને વસ્તુઓ ફેંકે ત્યારે ગુસ્સો કેમ કામ નથી આવતો?",
      excerpt:
        "રડતી વખતે બાળક જાણીજોઈને જીદ નથી કરતું—એ નાના શરીરમાં એટલી મોટી લાગણી ઉભરાઈ રહી હોય છે જે એ સંભાળી નથી શકતું.",
      patternOpening:
        "૬ વર્ષનું બાળક નાના રમકડાં માટે જમીન પર પડીને રડે છે. આસપાસના લોકો જુએ છે. તમારું હૃદય ઝડપથી ધડકે છે, અવાજ ઊંચો થઈ જાય છે અને બે મિનિટ પછી બંને રડતા હો છો.",
      deeperWhy:
        "જ્યારે બાળકની લાગણી કાબૂ બહાર હોય ત્યારે તે કોઈ નિયમ કે ઠપકો સમજી શકતું નથી. સામે બૂમ પાડવાથી એમનો ડર બમણો થાય છે અને ધીરે ધીરે તેઓ મનની વાત કહેવાનું બંધ કરી દે છે.",
      practicalHeading: "એ ભારે પળમાં બે શાંત પગલાં",
      practicalIntro:
        "તોફાન ચાલુ હોય ત્યારે શબ્દો ઓછા અને શાંતિ વધુ રાખો:",
      practicalSteps: [
        "કંઈ પણ બોલતા પહેલાં બાળકની ઊંચાઈ પર નીચે બેસો અને એક ઊંડો શ્વાસ લો.",
        "ધીમેથી કહો, 'મને દેખાય છે તું ખૂબ દુઃખી છે, હું તારી પાસે જ છું—શાંત થઈશ એટલે આપણે વાત કરીશું.'",
      ],
      closingGuidance:
        "એક વખત શાંત રહેવાથી મદદ મળે છે, પણ જો રોજ ઘરમાં આવા ઝઘડા અને રડારોળ થતા હોય તો માતા-પિતા થાકી જાય છે. વારંવાર આવતી આ જીદ પાછળનું સાચું કારણ સમજવા યોગ્ય માર્ગદર્શન બધું બદલી શકે છે.",
      takeaway:
        "પહેલાં બાળકને તમારી શાંતિ આપો; સમજાવવાનું કામ આંસુ રોકાયા પછી કરો.",
      reflectionPrompt:
        "બાળક રડે ત્યારે તમને વધુ ડર શાનો લાગે છે—એની જીદનો કે પોતે લાચાર અનુભવવાનો?",
    },
  },
  {
    topicKey: "defensiveness-in-couples",
    categorySlug: "relationship-repair",
    keywords: ["conflict", "fight", "listening", "trust", "marriage", "communication", "partner"],
    title: "Why Every Small Talk Turns Into a Fight About Who Is Right",
    excerpt:
      "You try to share one hurt feeling, and within sixty seconds both of you are defending yourselves instead of hearing each other.",
    patternOpening:
      "You simply say, 'I felt lonely when you looked at your phone at dinner.' Your partner replies, 'I was working for our family!' Suddenly nobody is listening—you are both just hurting.",
    deeperWhy:
      "When someone feels blamed, they protect themselves fast. Yet when your partner rushes to explain why they were right, your heart only hears one message: 'My feelings do not matter here.'",
    practicalHeading: "Two gentle habits when tension starts",
    practicalIntro:
      "Slow down the first thirty seconds of a hard talk:",
    practicalSteps: [
      "Wait three quiet breaths before defending yourself when your partner shares pain.",
      "Repeat what they felt first: 'So when I stayed on my phone, you felt pushed aside.'",
    ],
    closingGuidance:
      "Listening sounds easy on paper, yet when old hurts live in the room, conversations still explode in seconds. Learning how to talk safely without walking on eggshells is something many couples build step by step with personal guidance.",
    takeaway:
      "Make your partner feel heard first—explaining your side can wait thirty seconds.",
    reflectionPrompt:
      "In your last argument, were you listening to understand your partner, or waiting for your turn to prove your point?",
    gu: {
      title: "દરેક નાની વાત 'કોણ સાચું' ના ઝઘડામાં કેમ ફેરવાઈ જાય છે?",
      excerpt:
        "તમે ફક્ત મનનું એક દુઃખ કહેવા જાઓ છો અને એક મિનિટમાં બંને એકબીજાને સમજવાને બદલે પોતે સાચા હોવાની દલીલો કરવા લાગો છો.",
      patternOpening:
        "તમે બસ એટલું જ કહો છો કે 'જમતી વખતે તમે ફોન જોતા હતા ત્યારે મને એકલું લાગ્યું.' સામે જવાબ આવે છે, 'હું પરિવાર માટે જ કામ કરતો હતો!' અચાનક કોઈ સાંભળતું નથી—બસ બંને ઘવાય છે.",
      deeperWhy:
        "જ્યારે કોઈને લાગે કે એમના પર દોષ મૂકાય છે, ત્યારે તેઓ તરત બચાવમાં આવી જાય છે. પણ જ્યારે સાથી તરત બહાના બતાવે છે ત્યારે દિલને એવું લાગે છે કે મારી લાગણીની કોઈ કિંમત જ નથી.",
      practicalHeading: "તણાવ શરૂ થાય ત્યારે બે નાના પગલાં",
      practicalIntro:
        "મુશ્કેલ વાતની પહેલી ત્રીસ સેકન્ડ ધીમી પાડો:",
      practicalSteps: [
        "સાથી દુઃખ વ્યક્ત કરે ત્યારે પોતાનો બચાવ કરતા પહેલાં ત્રણ શાંત શ્વાસ લો.",
        "પહેલાં એમની લાગણી સ્વીકારો: 'એટલે હું ફોનમાં હતો ત્યારે તને લાગ્યું કે મેં ધ્યાન ન આપ્યું.'",
      ],
      closingGuidance:
        "વાંચવામાં આ સરળ લાગે છે, પણ જૂની કડવાશ વચ્ચે શાંતિથી વાત કરવી અઘરી બની જાય છે. ડર વગર દિલની વાત કેવી રીતે કરવી તે શીખવા ઘણીવાર વ્યક્તિગત સાથ જરૂરી પડે છે.",
      takeaway:
        "પહેલાં સાથીને સંભળાયો હોવાનો અહેસાસ કરાવો; તમારી વાત ત્રીસ સેકન્ડ પછી પણ કહી શકાય છે.",
      reflectionPrompt:
        "છેલ્લા ઝઘડામાં તમે સાથીને સમજવા સાંભળી રહ્યા હતા કે ફક્ત તમારો વારો આવવાની રાહ જોતા હતા?",
    },
  },
  {
    topicKey: "sunday-evening-dread-reset",
    categorySlug: "stress-burnout",
    keywords: ["sunday", "monday", "workplace", "stress", "anxiety", "sleep", "routine"],
    title: "That Heavy Chest Feeling Every Sunday Evening Before Monday Starts",
    excerpt:
      "It is still Sunday, your family is sitting right next to you, yet your heart is already racing about Monday morning.",
    patternOpening:
      "Around 5 PM on Sunday, the smiles fade. You check messages one more time, your stomach tightens, and your family wonders why you suddenly went quiet.",
    deeperWhy:
      "When work has no clear stopping point, your mind keeps guarding against problems even on your day off. You are physically sitting on the sofa, yet emotionally you are already at your desk.",
    practicalHeading: "Two small boundaries to save Sunday night",
    practicalIntro:
      "Give your mind permission to rest tonight:",
    practicalSteps: [
      "At 4 PM Sunday, write down whatever worries you about Monday in a notebook and shut it.",
      "Keep Sunday dinner completely free of office talk, phone checks, and tomorrow's problems.",
    ],
    closingGuidance:
      "Closing a notebook helps tonight, yet if Sunday dread has stayed with you for months, it is a quiet sign that something deeper in your routine or boundaries needs real attention before burnout catches up.",
    takeaway:
      "Put Monday's worries on paper early so Sunday evening truly belongs to your home.",
    reflectionPrompt:
      "What is the exact thought that steals your peace every Sunday evening around 5 PM?",
    gu: {
      title: "રવિવારની સાંજ થતાં જ સોમવારની ચિંતાથી છાતીમાં ભાર કેમ લાગે છે?",
      excerpt:
        "હજી તો રવિવાર છે, પરિવાર તમારી બાજુમાં બેઠો છે—છતાં તમારું મન અત્યારથી સોમવારની ભાગદોડથી ગભરાઈ રહ્યું છે.",
      patternOpening:
        "રવિવારે સાંજે પાંચ વાગતાં જ હસી-મજાક ઓછી થઈ જાય છે. તમે ફરી ફોન ચેક કરો છો, મન ભારે થાય છે અને ઘરના લોકોને લાગે છે કે તમે અચાનક ચૂપ કેમ થઈ ગયા.",
      deeperWhy:
        "જ્યારે કામનો કોઈ ચોક્કસ અંત નથી હોતો, ત્યારે રજાના દિવસે પણ મન સતત ચિંતામાં રહે છે. શરીરથી તમે ઘરે બેઠા છો, પણ મનથી તમે ઓફિસની ખુરશી પર પહોંચી ગયા છો.",
      practicalHeading: "રવિવારની રાત બચાવવાના બે નાના પગલાં",
      practicalIntro:
        "આજે રાત્રે તમારા મનને સાચો આરામ આપો:",
      practicalSteps: [
        "સાંજે ૪ વાગ્યે સોમવારની બધી ચિંતાઓ એક ડાયરીમાં લખીને ડાયરી બંધ કરી દો.",
        "રવિવારનું રાત્રિભોજન ઓફિસની વાતો અને ફોનથી સાવ દૂર રાખો.",
      ],
      closingGuidance:
        "ડાયરીમાં લખવાથી થોડી રાહત મળે છે, પણ જો મહિનાઓથી દર રવિવારે આ જ ગભરાટ થતો હોય તો તમારી જીવનશૈલીમાં એક ઊંડા બદલાવની જરૂર છે.",
      takeaway:
        "સોમવારની ચિંતા કાગળ પર મૂકી દો જેથી રવિવારની સાંજ તમારા પરિવારની રહે.",
      reflectionPrompt:
        "દર રવિવારે સાંજે એવો કયો એક વિચાર તમારી શાંતિ છીનવી લે છે?",
    },
  },
  {
    topicKey: "exam-pressure-and-parental-calm",
    categorySlug: "parenting-youth",
    keywords: ["exam", "study", "grades", "student", "board", "academic", "teen", "pressure"],
    title: "When Exam Fear Turns a Loving Home Into a Pressure Cooker",
    excerpt:
      "Children feel your unspoken panic faster than any timetable. Your calm belief helps them score better than constant fear.",
    patternOpening:
      "During exam months, every greeting at home becomes 'How many chapters are left?' Your child starts avoiding your eyes, sleeping poorly, and doubting themselves—even though you only want their good.",
    deeperWhy:
      "A scared brain forgets faster. When children feel that your love and pride depend only on marks, fear fills their mind and pushes out focus.",
    practicalHeading: "Two warm shifts during exam weeks",
    practicalIntro:
      "Protect your child's peace so their memory works at its best:",
    practicalSteps: [
      "Keep at least one family meal every day completely free of marks, ranks, or study warnings.",
      "Protect 8 hours of sleep—a rested mind remembers far better than tired midnight reading.",
    ],
    closingGuidance:
      "Every parent wants the best for their child's future, yet balancing high hopes without hurting their confidence is delicate—especially when a child is already anxious or shutting down.",
    takeaway:
      "Be your child's calm anchor during exams; fear never helps anyone remember.",
    reflectionPrompt:
      "When was the last time you told your child, 'No matter what the marks say, I am proud of who you are'?",
    gu: {
      title: "પરીક્ષાનો ડર પ્રેમાળ ઘરને દબાણનું કેન્દ્ર કેમ બનાવી દે છે?",
      excerpt:
        "તમારા મનની ચિંતા બાળક કોઈપણ ટાઇમટેબલ કરતાં વધુ ઝડપથી અનુભવે છે. ડર કરતાં તમારો શાંત વિશ્વાસ એમને વધુ આગળ લઈ જાય છે.",
      patternOpening:
        "પરીક્ષાના મહિનાઓમાં ઘરની દરેક વાત 'કેટલું વાંચવાનું બાકી છે?' થી શરૂ થાય છે. તમે ફક્ત એમનું ભલું ઇચ્છો છો, છતાં બાળક નજર ચૂકવવા લાગે છે અને અંદરથી તૂટવા લાગે છે.",
      deeperWhy:
        "ડરેલું મન વાંચેલું પણ ભૂલી જાય છે. જ્યારે બાળકને લાગે કે માતા-પિતાનો પ્રેમ અને ખુશી ફક્ત ટકા પર ટકેલા છે, ત્યારે ગભરાટ એમની એકાગ્રતા છીનવી લે છે.",
      practicalHeading: "પરીક્ષાના દિવસોમાં બે હૂંફાળા પગલાં",
      practicalIntro:
        "બાળકનું મન શાંત રાખો જેથી એમની યાદશક્તિ પૂરી કામ કરે:",
      practicalSteps: [
        "દિવસમાં ઓછામાં ઓછું એક ભોજન ટકા કે પરીક્ષાની વાતો વગર હળવાશથી લો.",
        "રાત્રે ૮ કલાકની પૂરતી ઊંઘ સાચવો—થાકેલા મન કરતાં તાજું મન વધુ યાદ રાખે છે.",
      ],
      closingGuidance:
        "બાળકના ભવિષ્યની ચિંતા સાચી છે, પણ એમનો આત્મવિશ્વાસ તૂટ્યા વગર કેવી રીતે સાથ આપવો તે દરેક પરિવાર માટે સંવેદનશીલ વાત હોય છે.",
      takeaway:
        "પરીક્ષાના સમયમાં બાળકનો શાંત સહારો બનો; ડર ક્યારેય સફળતા નથી અપાવતો.",
      reflectionPrompt:
        "છેલ્લી વાર તમે બાળકને ક્યારે કહ્યું હતું કે 'પરિણામ ગમે તે આવે, તું મારા માટે ખાસ છે'?",
    },
  },
  {
    topicKey: "leadership-calm-under-uncertainty",
    categorySlug: "corporate-resilience",
    keywords: ["leadership", "team", "workplace", "conflict", "corporate", "manager", "resilience"],
    title: "Why Your Team Copies Your Stress Faster Than Your Words",
    excerpt:
      "People at work do not follow what you write in a speech—they follow how calm or panicked you look when something goes wrong.",
    patternOpening:
      "One client message goes wrong at 11 AM. Within ten minutes, sharp voice notes fly, your team freezes in fear of making mistakes, and everyone leaves the office drained.",
    deeperWhy:
      "When a leader panics, people stop thinking creatively and start hiding mistakes. Calmness at the top is what gives a team courage to solve hard problems.",
    practicalHeading: "Two steady habits when trouble hits at work",
    practicalIntro:
      "Try this pause before replying to the next tough message:",
    practicalSteps: [
      "Wait two minutes before sending an angry reply—clarity always beats speed.",
      "Ask 'What facts are missing right now?' before pointing fingers.",
    ],
    closingGuidance:
      "Staying steady in one meeting helps, yet carrying an entire team's expectations alone slowly wears leaders down from the inside unless you have a safe space to unload and reset.",
    takeaway:
      "Your calm pace gives your whole team room to think clearly.",
    reflectionPrompt:
      "When did your rush this week create extra fear for someone who works with you?",
    gu: {
      title: "તમારી ટીમ તમારા શબ્દો કરતાં તમારો તણાવ વધુ ઝડપથી કેમ પકડે છે?",
      excerpt:
        "ઓફિસમાં લોકો મીટિંગની મોટી વાતોથી નહીં, પણ મુશ્કેલી આવે ત્યારે તમે કેટલા શાંત રહો છો તે જોઈને કામ કરે છે.",
      patternOpening:
        "સવારે ૧૧ વાગ્યે એક ક્લાયન્ટનું કામ અટકે છે. દસ મિનિટમાં કડક મેસેજ શરૂ થાય છે, ટીમ ભૂલ થવાના ડરથી અટકી જાય છે અને સાંજે બધા થાકીને ઘરે જાય છે.",
      deeperWhy:
        "જ્યારે લીડર ગભરાય છે ત્યારે ટીમ નવું વિચારવાનું બંધ કરીને ફક્ત ભૂલો છુપાવવા લાગે છે. ઉપરથી આવતી શાંતિ જ ટીમને મુશ્કેલ સમસ્યાઓ ઉકેલવાની હિંમત આપે છે.",
      practicalHeading: "કામમાં મુશ્કેલી આવે ત્યારે બે શાંત ટેવો",
      practicalIntro:
        "આગળના મુશ્કેલ મેસેજનો જવાબ આપતા પહેલાં થોડી સેકન્ડ રોકાઓ:",
      practicalSteps: [
        "ગુસ્સામાં જવાબ મોકલતા પહેલાં બે મિનિટ રાહ જુઓ—ઝડપ કરતાં સ્પષ્ટતા વધુ કામ આવે છે.",
        "કોઈની ભૂલ શોધતા પહેલાં પૂછો, 'આપણે અત્યારે કઈ સાચી માહિતી ચૂકી રહ્યા છીએ?'",
      ],
      closingGuidance:
        "એક મીટિંગમાં શાંત રહેવું સરળ છે, પણ આખી ટીમની અપેક્ષાઓનો ભાર એકલા ઉપાડવો અંદરથી થકવી નાખે છે—અને ત્યારે જ પોતાને સાચવવાની રીત શીખવી જરૂરી બને છે.",
      takeaway:
        "તમારી શાંતિ આખી ટીમને સ્પષ્ટ વિચારવાની શક્તિ આપે છે.",
      reflectionPrompt:
        "આ અઠવાડિયે તમારી ઉતાવળે તમારી સાથે કામ કરનાર કોઈ વ્યક્તિમાં બિનજરૂરી ડર ઊભો કર્યો?",
    },
  },
  {
    topicKey: "parenting-guilt-working-parents",
    categorySlug: "parenting-youth",
    keywords: ["guilt", "working", "parents", "balance", "family", "time", "kids"],
    title: "The Secret Guilt Every Working Parent Carries Into Bed at Night",
    excerpt:
      "You work hard to give your children a good life—yet still fall asleep feeling guilty that you missed their small moments today.",
    patternOpening:
      "You sit beside your sleeping child at night, look at their quiet face, and whisper sorry in your heart for rushing them through homework or checking work messages during dinner.",
    deeperWhy:
      "Guilt pushes parents into buying expensive gifts or saying yes to everything—yet children do not want toys or three distracted hours. They just want twenty minutes where your eyes and heart belong only to them.",
    practicalHeading: "The 20-minute phone-free promise",
    practicalIntro:
      "Replace heavy guilt with one small daily anchor:",
    practicalSteps: [
      "Leave your phone in another room for 20 minutes right after dinner and let your child choose the game or chat.",
      "Be honest when time ends: 'I loved playing with you; now I have 15 minutes of work left.'",
    ],
    closingGuidance:
      "Twenty minutes heals a lot tonight, yet balancing career pressure, family expectations, and your own exhaustion can still feel impossible alone without a clear plan built around your life.",
    takeaway:
      "Twenty minutes of full heart-to-heart presence beats hours of distracted sitting together.",
    reflectionPrompt:
      "When did your child last get fifteen minutes of your eyes without a phone screen nearby?",
    gu: {
      title: "કામ કરતા દરેક માતા-પિતા રાત્રે મનમાં કેવો અપરાધભાવ લઈને સૂવે છે?",
      excerpt:
        "તમે બાળકોને સારું જીવન આપવા દિવસ-રાત મહેનત કરો છો—છતાં રાત્રે સૂતી વખતે એવું લાગે છે કે આજે એમને પૂરતો સમય ન આપી શક્યા.",
      patternOpening:
        "રાત્રે સૂતેલા બાળકનો માસૂમ ચહેરો જોઈને મનમાં પસ્તાવો થાય છે કે સાંજે હોમવર્કમાં ઉતાવળ કેમ કરી, કે જમતી વખતે ઓફિસના મેસેજ કેમ જોયા.",
      deeperWhy:
        "આ અપરાધભાવથી માતા-પિતા મોંઘા રમકડાં લાવે છે કે દરેક જીદ પૂરી કરે છે—પણ બાળકોને વસ્તુઓ નહીં, ફક્ત ૨૦ મિનિટ તમારું પૂરું ધ્યાન અને હૂંફ જોઈએ છે.",
      practicalHeading: "ફોન વગરની ૨૦ મિનિટની હૂંફ",
      practicalIntro:
        "રોજના પસ્તાવાને બદલે એક નાની મીઠી ટેવ બનાવો:",
      practicalSteps: [
        "જમ્યા પછી ૨૦ મિનિટ ફોન બીજા રૂમમાં મૂકી દો અને બાળકને પસંદ હોય તે રમત કે વાત કરો.",
        "સમય પૂરો થાય ત્યારે પ્રેમથી કહો, 'તારી સાથે ખૂબ મજા આવી, હવે હું ૧૫ મિનિટમાં કામ પૂરું કરું છું.'",
      ],
      closingGuidance:
        "૨૦ મિનિટથી ઘણો પ્રેમ વધે છે, પણ જો નોકરી-ધંધાના તણાવ અને ઘરની જવાબદારીઓ વચ્ચે તમે સતત તૂટતા હોવ, તો તમારી પરિસ્થિતિ મુજબનો સરળ રસ્તો શોધવો જરૂરી છે.",
      takeaway:
        "ધ્યાન વગરના ત્રણ કલાક કરતાં પૂરા દિલથી આપેલી વીસ મિનિટ બાળકને વધુ સુરક્ષિત બનાવે છે.",
      reflectionPrompt:
        "છેલ્લી વાર તમારા બાળકને ફોન વગર તમારી સાથે ૧૫ મિનિટ ક્યારે મળી હતી?",
    },
  },
  {
    topicKey: "rebuilding-intimacy-after-kids",
    categorySlug: "relationship-repair",
    keywords: ["kids", "marriage", "intimacy", "parents", "distance", "couple", "love"],
    title: "When Husband and Wife Slowly Become Just Roommates Raising Kids",
    excerpt:
      "Between school fees, groceries, and bedtime, many loving couples forget how to look at each other as partners.",
    patternOpening:
      "You love your family deeply, yet every chat with your partner sounds like a checklist—school bag, milk, doctor, bills. Weeks go by without a real laugh together, and a quiet sadness settles in.",
    deeperWhy:
      "You did not stop caring for each other. Life just buried your bond under daily duties—and waiting for 'free time' to magically appear rarely brings warmth back on its own.",
    practicalHeading: "Two gentle ways to find each other again",
    practicalIntro:
      "You do not need a costly holiday to feel close again:",
    practicalSteps: [
      "Take a 15-minute evening tea or walk twice a week with one loving rule: no kids or bills talk.",
      "Hold hands or share a real 10-second hug before leaving the house instead of a rushed wave.",
    ],
    closingGuidance:
      "A short walk brings a smile back, yet when distance has lasted for years, partners often feel awkward starting deeper talks—which is where a safe, caring conversation together helps break the ice.",
    takeaway:
      "Protect small partner-only minutes before daily chores swallow the whole marriage.",
    reflectionPrompt:
      "What is one small thing you and your partner used to laugh about before busy family schedules took over?",
    gu: {
      title: "બાળકો આવ્યા પછી પતિ-પત્ની ફક્ત ઘર ચલાવનાર સાથી કેમ બની જાય છે?",
      excerpt:
        "સ્કૂલ ફી, કરિયાણું અને રોજિંદા કામોની વચ્ચે ઘણા પ્રેમાળ દંપતીઓ એકબીજાને 'જીવનસાથી' તરીકે જોવાનું જ ભૂલી જાય છે.",
      patternOpening:
        "તમને પરિવાર ખૂબ વહાલો છે, છતાં બંને વચ્ચેની દરેક વાત લિસ્ટ જેવી થઈ ગઈ છે—ટિફિન, બિલ, દવા, ક્લાસ. અઠવાડિયાં વીતી જાય છે પણ સાથે ખિલખિલાટ હસવાનું થતું નથી.",
      deeperWhy:
        "તમારો પ્રેમ ઓછો નથી થયો—બસ રોજિંદી જવાબદારીઓ નીચે દબાઈ ગયો છે. 'ફુરસદ મળશે ત્યારે વાત કરીશું' એવી રાહ જોવાથી નિકટતા પાછી નથી આવતી.",
      practicalHeading: "ફરી નજીક આવવાના બે નાના રસ્તા",
      practicalIntro:
        "પ્રેમ પાછો લાવવા મોટા વેકેશનની જરૂર નથી:",
      practicalSteps: [
        "અઠવાડિયામાં બે વાર ૧૫ મિનિટ સાથે ચા પીઓ કે ચાલો—એક નિયમ સાથે કે ત્યારે બાળકો કે હિસાબની વાત નહીં કરીએ.",
        "ઘરેથી નીકળતી વખતે ઉતાવળા બાયને બદલે ૧૦ સેકન્ડ પ્રેમથી હાથ પકડો કે ગળે મળો.",
      ],
      closingGuidance:
        "નાની ચાની મુલાકાતથી શરૂઆત થાય છે, પણ જો વર્ષોથી અંતર વધી ગયું હોય તો ફરી દિલની વાત શરૂ કરવામાં સંકોચ થાય છે—અને ત્યારે જ એક સુરક્ષિત માર્ગદર્શન બંનેને ફરી જોડી શકે છે.",
      takeaway:
        "રોજિંદા કામો આખા સંબંધને ગળી જાય તે પહેલાં પતિ-પત્ની તરીકેનો થોડો સમય અલગ બચાવો.",
      reflectionPrompt:
        "વ્યસ્ત જીવન શરૂ થયા પહેલાં તમે બંને કઈ નાની વાતે સાથે ખૂબ હસતા હતા?",
    },
  },
  {
    topicKey: "somatic-reset-when-angry",
    categorySlug: "stress-burnout",
    keywords: ["anger", "breath", "somatic", "calm", "nervous system", "panic", "stress"],
    title: "Five Seconds of Anger That Takes Five Days of Tears to Heal",
    excerpt:
      "In the heat of the moment, sharp words slip out before you can think—and the regret hurts far longer than the fight.",
    patternOpening:
      "Your face gets hot, your chest tightens, and one harsh sentence flies out of your mouth. The moment silence falls, you wish you could take those five seconds back.",
    deeperWhy:
      "When anger surges through your body, your calm thinking switches off. Telling yourself 'stay calm' inside your head rarely stops your voice when your heart is already racing.",
    practicalHeading: "Two body resets when anger rises",
    practicalIntro:
      "Calm your body first so you do not say something you will regret:",
    practicalSteps: [
      "Spot your body warning early—tight jaw, hot neck, fast breath—and stop speaking right there.",
      "Take two slow deep breaths in, breathe out long and slow, and say: 'I need five minutes, then we will talk.'",
    ],
    closingGuidance:
      "Pausing once saves today's argument, yet if anger keeps bursting out over small things every week, it usually points to old, unhealed stress hiding beneath the surface.",
    takeaway:
      "Cool your body down first so your love—not your anger—chooses the next words.",
    reflectionPrompt:
      "Where in your body do you first feel anger rising right before harsh words come out?",
    gu: {
      title: "પાંચ સેકન્ડનો ગુસ્સો જેને ભુલાવવામાં પાંચ દિવસનાં આંસુ વહી જાય છે",
      excerpt:
        "ગરમ મિજાજમાં કડવા શબ્દો વિચાર્યા વગર નીકળી જાય છે—અને પછી એનો પસ્તાવો ઝઘડા કરતાં વધુ સમય દુઃખ આપે છે.",
      patternOpening:
        "ચહેરો ગરમ થાય છે, શ્વાસ ઝડપી ચાલે છે અને મોઢામાંથી એક કડવું વાક્ય નીકળી જાય છે. બીજી જ ક્ષણે શાંતિ થાય છે ત્યારે થાય છે કે કાશ એ પાંચ સેકન્ડ રોકાઈ ગયો હોત.",
      deeperWhy:
        "જ્યારે ગુસ્સો શરીરમાં ચડી જાય છે ત્યારે વિચારવાની શક્તિ અટકી જાય છે. ધબકારા તેજ હોય ત્યારે મનમાં 'શાંત રહે' કહેવાથી અવાજ કાબૂમાં નથી આવતો.",
      practicalHeading: "ગુસ્સો ચડે ત્યારે બે શારીરિક વિરામ",
      practicalIntro:
        "શબ્દો નીકળે તે પહેલાં શરીરને શાંત કરો:",
      practicalSteps: [
        "શરીરનો ઈશારો ઓળખો—જડબું ભીંસાવું કે ગરદન ગરમ થવી—અને તરત બોલવાનું બંધ કરો.",
        "બે ઊંડા શ્વાસ લઈને ધીમેથી બહાર કાઢો અને કહો, 'મને પાંચ મિનિટ આપો, પછી શાંતિથી વાત કરીએ.'",
      ],
      closingGuidance:
        "એક વાર રોકાવાથી આજનો ઝઘડો બચે છે, પણ જો નાની-નાની વાતે દર અઠવાડિયે ગુસ્સો ફૂટી નીકળતો હોય તો એની પાછળ જૂનો દબાયેલો તણાવ હોય છે જેને સમજવો જરૂરી છે.",
      takeaway:
        "પહેલાં શરીરનો ગુસ્સો શાંત કરો, જેથી આગળના શબ્દો તમારો પ્રેમ પસંદ કરે.",
      reflectionPrompt:
        "કડવા શબ્દો નીકળે તે પહેલાં તમારા શરીરના કયા ભાગમાં ગુસ્સાની પહેલી નિશાની દેખાય છે?",
    },
  },
  {
    topicKey: "team-friction-psychological-safety",
    categorySlug: "corporate-resilience",
    keywords: ["team", "workplace", "conflict", "feedback", "culture", "corporate", "burnout"],
    title: "Why Polite Smiles in Office Meetings Still Hide Quiet Resentment",
    excerpt:
      "Everyone nods politely inside the meeting room—then vents in private chats afterward while good people slowly quit.",
    patternOpening:
      "On the surface, your team looks peaceful. Yet nobody speaks honestly in the meeting, deadlines keep slipping, and capable people silently lose heart.",
    deeperWhy:
      "When people feel unsafe to disagree respectfully, they choose fake agreement in front of you and frustration behind closed doors.",
    practicalHeading: "Two simple shifts for honest, kind teamwork",
    practicalIntro:
      "Make it safe to share problems early without personal attacks:",
    practicalSteps: [
      "Talk about the work issue, not the person's character: 'Here is what slowed delivery' instead of 'You are careless.'",
      "End tough talks by writing down clear next steps so nobody leaves guessing.",
    ],
    closingGuidance:
      "Better phrasing clears small air, yet deep workplace tension between partners, founders, or teams often needs an outside voice to rebuild broken trust cleanly.",
    takeaway:
      "Respectful honesty in the room prevents silent resentment outside it.",
    reflectionPrompt:
      "What honest work conversation is your team avoiding right now just to keep things looking polite?",
    gu: {
      title: "ઓફિસ મીટિંગમાં મીઠા સ્મિત પાછળ મૌન નારાજગી કેમ છુપાયેલી હોય છે?",
      excerpt:
        "મીટિંગમાં બધા હા માં હા મિલાવે છે—અને પછી બહાર જઈને અંદરની નારાજગી કાઢે છે અને સારા લોકો ધીમે ધીમે કામમાંથી મન હટાવી લે છે.",
      patternOpening:
        "બહારથી ટીમ શાંત લાગે છે. છતાં મીટિંગમાં કોઈ સાચી વાત નથી બોલતું, કામ અટકેલા રહે છે અને મહેનતુ લોકોનો ઉત્સાહ ઓછો થતો જાય છે.",
      deeperWhy:
        "જ્યારે લોકોને લાગે કે સાચો મત આપવાથી તકલીફ થશે, ત્યારે તેઓ સામે હા પાડીને પાછળથી થાકી જાય છે.",
      practicalHeading: "સાચી અને સન્માનજનક વાતચીતના બે પગલાં",
      practicalIntro:
        "વ્યક્તિ પર નહીં, સમસ્યા પર વાત કરવાની આદત પાડો:",
      practicalSteps: [
        "વ્યક્તિના સ્વભાવને બદલે કામની અડચણ વિશે બોલો.",
        "મીટિંગના અંતે આગળનું સ્પષ્ટ પગલું લખીને નક્કી કરો જેથી કોઈના મનમાં શંકા ન રહે.",
      ],
      closingGuidance:
        "સાચા શબ્દો નાની ગેરસમજ દૂર કરે છે, પણ ભાગીદારો કે ટીમ વચ્ચેનો જૂનો અવિશ્વાસ સુધારવા ઘણીવાર બહારના શાંત માર્ગદર્શનની જરૂર પડે છે.",
      takeaway:
        "મીટિંગમાં સન્માન સાથેની સ્પષ્ટતા બહારની ખટપટ બચાવે છે.",
      reflectionPrompt:
        "ફક્ત ઉપરથી શાંતિ જાળવવા માટે તમારી ટીમ અત્યારે કઈ સાચી વાત ટાળી રહી છે?",
    },
  },
  {
    topicKey: "setting-boundaries-without-guilt",
    categorySlug: "stress-burnout",
    keywords: ["boundaries", "guilt", "burnout", "people pleasing", "stress", "family"],
    title: "Why Saying 'Yes' to Everyone Leaves You Tired, Hurt, and Resentful",
    excerpt:
      "You try so hard not to disappoint anyone that you quietly break promises to your own health and peace every single day.",
    patternOpening:
      "Everyone calls you helpful and dependable. Nobody sees you crying in the kitchen at night because you agreed to three extra things when you were already exhausted.",
    deeperWhy:
      "Saying yes out of fear of upsetting others slowly turns your kindness into silent anger toward the very people you love.",
    practicalHeading: "Two kind ways to say 'no' without guilt",
    practicalIntro:
      "A clear limit does not need a long apology:",
    practicalSteps: [
      "Keep it short and warm: 'I cannot take this on this week, let us look at it next Monday.'",
      "Wait a few hours before saying yes to any new favor so fear does not decide for you.",
    ],
    closingGuidance:
      "Saying no once feels scary at first—and when people-pleasing goes back to childhood or family pressure, having someone steady in your corner helps you protect your peace without losing love.",
    takeaway:
      "Real kindness comes from a rested heart, not an exhausted one.",
    reflectionPrompt:
      "Which 'yes' this week hurt your own peace the most because you were afraid to say no?",
    gu: {
      title: "બધાને 'હા' પાડવાની આદત તમને અંદરથી કેમ તોડી નાખે છે?",
      excerpt:
        "કોઈને નારાજ ન કરવાની ચિંતામાં તમે રોજ તમારી પોતાની ઊંઘ, તબિયત અને શાંતિની બલિ ચડાવો છો.",
      patternOpening:
        "બધા કહે છે કે તમે ખૂબ સારા અને મદદગાર છો. પણ કોઈ એ નથી જોતું કે તમે થાકીને રાત્રે એકલા રડો છો, કારણ કે ના પાડી ન શકવાને લીધે વધારાનો ભાર ઉપાડી લીધો.",
      deeperWhy:
        "બીજાને દુઃખ ન લાગે એ ડરથી પાડેલી 'હા' ધીમે ધીમે તમારા પ્રેમને પણ કડવાશમાં બદલી નાખે છે.",
      practicalHeading: "અપરાધભાવ વગર 'ના' કહેવાના બે પ્રેમાળ રસ્તા",
      practicalIntro:
        "સીમા નક્કી કરવા લાંબા બહાનાની જરૂર નથી:",
      practicalSteps: [
        "ટૂંકું અને હૂંફાળું કહો: 'આ અઠવાડિયે હું આ નહીં સંભાળી શકું, આવતા સોમવારે જોઈશું.'",
        "કોઈ નવું કામ હા પાડતા પહેલાં થોડા કલાક વિચારવાનો સમય લો.",
      ],
      closingGuidance:
        "પહેલી વાર ના પાડતાં ડર લાગે છે—અને જો આ સ્વભાવ વર્ષો જૂનો હોય, તો સંબંધો બગાડ્યા વગર પોતાની જાતને કેવી રીતે સાચવવી તે શીખવા સાચો સાથ જરૂરી છે.",
      takeaway:
        "સાચી સેવા થાકેલા નહીં, પણ શાંત અને ભરેલા દિલથી જ થાય છે.",
      reflectionPrompt:
        "આ અઠવાડિયે એવી કઈ 'હા' હતી જેણે તમારી પોતાની શાંતિ છીનવી લીધી?",
    },
  },
  {
    topicKey: "comparison-trap-parents",
    categorySlug: "parenting-youth",
    keywords: ["comparison", "parenting", "school", "teen", "confidence", "child", "marks"],
    title: "The Quiet Wound Caused by Comparing Your Child to Others",
    excerpt:
      "One casual sentence like 'Look at your cousin' takes three seconds to say—and stays in a child's heart for years.",
    patternOpening:
      "You only say it hoping your child will try harder. Yet your child's shoulders drop, their eyes go quiet, and slowly they start believing they will never be good enough for you.",
    deeperWhy:
      "Children do not hear comparison as encouragement. They hear: 'Right now, who I am is not loved.' Over time, that quiet wound turns into fear of trying or anger toward home.",
    practicalHeading: "Two loving habits to build your child's confidence",
    practicalIntro:
      "Measure your child only against their own yesterday:",
    practicalSteps: [
      "Notice small progress: 'Look how much calmer you stayed today than last month.'",
      "Praise their kindness, honesty, and effort—not only marks.",
    ],
    closingGuidance:
      "Even loving parents repeat comparison words they heard when growing up. Catching and healing that family cycle gently is often where a short talk with a parenting guide makes all the difference.",
    takeaway:
      "Compare your child only to who they were yesterday, never to someone else.",
    reflectionPrompt:
      "What quiet goodness in your child deserves to be praised out loud tonight?",
    gu: {
      title: "બીજા સાથે સરખામણી કરવાથી બાળકના દિલ પર કેવો ઊંડો ઘા પડે છે?",
      excerpt:
        "'જો તારો પિતરાઈ કેવો હોશિયાર છે'—આ વાક્ય બોલતા ત્રણ સેકન્ડ લાગે છે, પણ બાળકના મનમાં વર્ષો સુધી રહે છે.",
      patternOpening:
        "તમે તો ફક્ત એટલા માટે કહો છો કે બાળક વધુ મહેનત કરે. પણ બાળકના ખભા નમી જાય છે, આંખો નીચી થાય છે અને એને લાગવા માંડે છે કે હું ક્યારેય માતા-પિતાને ખુશ નહીં કરી શકું.",
      deeperWhy:
        "બાળકો સરખામણીને પ્રેરણા તરીકે નહીં, પણ અસ્વીકાર તરીકે સાંભળે છે. ધીરે ધીરે તેઓ પ્રયાસ કરવાનું છોડી દે છે અથવા ઘરથી દૂર થવા લાગે છે.",
      practicalHeading: "બાળકનો આત્મવિશ્વાસ વધારવાના બે પ્રેમાળ પગલાં",
      practicalIntro:
        "બાળકની તુલના ફક્ત એમની પોતાની ગઈકાલ સાથે કરો:",
      practicalSteps: [
        "નાની પ્રગતિ વખાણો: 'ગયા મહિના કરતાં આજે તેં કેટલી શાંતિથી કામ કર્યું!'",
        "માત્ર માર્ક્સ નહીં, એમની પ્રામાણિકતા, દયા અને મહેનતની કદર કરો.",
      ],
      closingGuidance:
        "ઘણીવાર આપણને નાનપણમાં જે સાંભળવા મળ્યું હોય તે જ અજાણતાં આપણા મોઢે આવી જાય છે. આ જૂની આદત બદલીને બાળક સાથે પ્રેમનો પુલ કેવી રીતે બાંધવો તે શીખવું અઘરું નથી.",
      takeaway:
        "બાળકની સરખામણી બીજા કોઈ સાથે નહીં, ફક્ત એમની પોતાની ગઈકાલ સાથે કરો.",
      reflectionPrompt:
        "તમારા બાળકમાં એવી કઈ સારી વાત છે જેને આજે રાત્રે મોટેથી વખાણવાની જરૂર છે?",
    },
  },
  {
    topicKey: "repair-after-heated-argument",
    categorySlug: "relationship-repair",
    keywords: ["repair", "apology", "argument", "marriage", "trust", "couples", "forgiveness"],
    title: "Why Making Up After a Fight Matters More Than Never Fighting",
    excerpt:
      "Pretending nothing happened the next morning does not heal an argument—it just pushes the hurt under the carpet.",
    patternOpening:
      "Last night's fight ended in hurt feelings. This morning both of you talk only about tea and office timings—acting normal while a heavy wall sits right between you.",
    deeperWhy:
      "Every couple fights sometimes. What breaks marriages is not the fight—it is leaving hurts unhealed until cold distance feels normal.",
    practicalHeading: "Two gentle words for the morning after",
    practicalIntro:
      "You do not need a long dramatic speech to start healing:",
    practicalSteps: [
      "Own your small part first: 'I am sorry I raised my voice last night—that was unfair to you.'",
      "Ask softly: 'What do you need from me today so we feel close again?'",
    ],
    closingGuidance:
      "When one small sorry still meets cold silence because years of old pain sit in the way, couples often need a calm third person to help both hearts feel safe talking again.",
    takeaway:
      "Never let yesterday's fight freeze into today's silence—take one small step to mend it.",
    reflectionPrompt:
      "Is there an old hurt from this week that two honest minutes could soften tonight?",
    gu: {
      title: "ઝઘડા પછી મન સાફ કરવું ઝઘડો ન થવા કરતાં વધુ મહત્વનું કેમ છે?",
      excerpt:
        "બીજા દિવસે સવારે કંઈ બન્યું જ નથી એવો દેખાવ કરવાથી દુઃખ મટતું નથી—તે ફક્ત અંદર દબાઈને જમા થતું રહે છે.",
      patternOpening:
        "ગઈકાલ રાતનો ઝઘડો મનમાં કડવાશ મૂકી ગયો છે. આજે સવારે બંને ફક્ત ચા અને ટિફિનની વાત કરો છો—દેખાવ સામાન્ય છે, પણ વચ્ચે એક અદ્રશ્ય દીવાલ ઊભી છે.",
      deeperWhy:
        "દરેક દંપતી વચ્ચે ક્યારેક મતભેદ થાય છે. સંબંધ ઝઘડાથી નહીં, પણ ઝઘડા પછી મન સાફ ન કરવાથી તૂટે છે.",
      practicalHeading: "સવાર પડ્યે સંબંધ જોડવાના બે હળવા શબ્દો",
      practicalIntro:
        "મોટા ભાષણની જરૂર નથી, બસ સાચા દિલથી શરૂઆત કરો:",
      practicalSteps: [
        "પહેલાં પોતાનો નાનો હિસ્સો સ્વીકારો: 'ગઈકાલે મેં અવાજ ઊંચો કર્યો તે મારી ભૂલ હતી.'",
        "પ્રેમથી પૂછો: 'આજે આપણે ફરી સહજ થઈએ તે માટે તને મારી પાસેથી શું જોઈએ છે?'",
      ],
      closingGuidance:
        "જો સાચા દિલની માફી પછી પણ જૂની કડવાશને લીધે અંતર રહેતું હોય, તો કોઈ શાંત ત્રીજી વ્યક્તિની હાજરીમાં વાત કરવાથી ઘણો ભાર હળવો થાય છે.",
      takeaway:
        "ગઈકાલના ઝઘડાને આજના મૌનમાં ન બદલાવા દો—મન સાફ કરવાનું નાનું પગલું ભરો.",
      reflectionPrompt:
        "આ અઠવાડિયાનું કયું અધૂરું દુઃખ છે જે આજે રાત્રે બે મિનિટની સાચી વાતથી ઓગળી શકે છે?",
    },
  },
  {
    topicKey: "procrastination-is-emotional-regulation",
    categorySlug: "stress-burnout",
    keywords: ["procrastination", "focus", "anxiety", "overwhelm", "productivity", "mind"],
    title: "Why You Keep Putting Off Important Work Even When It Hurts You",
    excerpt:
      "Delaying important tasks is rarely laziness—most times it is quiet fear of failing or getting judged.",
    patternOpening:
      "You sit in front of an important task for two hours, clean your desk, check your phone ten times, and hate yourself at night for wasting another day.",
    deeperWhy:
      "Your mind pushes the task away because starting feels scary—maybe you fear it will not be perfect, or you feel overwhelmed and do not know where to begin.",
    practicalHeading: "Two kind ways to start today",
    practicalIntro:
      "Stop scolding yourself and make the first step tiny:",
    practicalSteps: [
      "Tell yourself honestly: 'I am delaying because I feel nervous, not because I am lazy.'",
      "Set a timer for just 7 messy minutes—no perfection allowed—just start.",
    ],
    closingGuidance:
      "Seven minutes breaks the freeze today, yet chronic self-doubt and fear of judgment often trace back deeper—and talking it through openly helps unlock confidence that lasts.",
    takeaway:
      "Kindness starts action faster than beating yourself up.",
    reflectionPrompt:
      "What important thing are you delaying right now, and what hidden fear is sitting underneath it?",
    gu: {
      title: "મહત્વના કામ વારંવાર પાછળ કેમ ઠેલાય છે—આળસ કે છુપો ડર?",
      excerpt:
        "કામ ટાળવું એ હંમેશા આળસ નથી હોતી—ઘણીવાર એની પાછળ નિષ્ફળ જવાનો કે ભૂલ પડવાનો મૌન ડર હોય છે.",
      patternOpening:
        "તમે બે કલાકથી જરૂરી કામ સામે બેઠા છો, ટેબલ સાફ કરો છો, દસ વાર ફોન જુઓ છો અને રાત્રે પોતાની જાત પર ગુસ્સો કરો છો કે આજનો દિવસ પણ બગડ્યો.",
      deeperWhy:
        "જ્યારે મનને લાગે કે કામ સંપૂર્ણ નહીં થાય તો લોકો શું કહેશે, ત્યારે ગભરાટથી મન કામને ટાળ્યા કરે છે.",
      practicalHeading: "આજે જ શરૂઆત કરવાના બે સરળ રસ્તા",
      practicalIntro:
        "પોતાની જાતને ઠપકો આપવાનું બંધ કરી પહેલું પગલું સાવ નાનું રાખો:",
      practicalSteps: [
        "સાચું સ્વીકારો: 'હું આળસુ નથી, પણ મને શરૂ કરતાં થોડો ડર લાગે છે.'",
        "ફક્ત ૭ મિનિટનું ટાઈમર મૂકીને કાચું કામ શરૂ કરી દો—શુદ્ધતાની ચિંતા વગર.",
      ],
      closingGuidance:
        "૭ મિનિટથી આજનો અટકાવ તૂટે છે, પણ જો આત્મવિશ્વાસની કમી અને સતત અટકી જવાનો ભય મહિનાઓથી રહેતો હોય તો એના મૂળ સુધી જવું ખૂબ જરૂરી છે.",
      takeaway:
        "જાતને કોસવા કરતાં હળવો પ્રયાસ કામને વધુ ઝડપથી શરૂ કરાવે છે.",
      reflectionPrompt:
        "અત્યારે તમે કયું જરૂરી કામ ટાળી રહ્યા છો અને એની નીચે કયો ડર છુપાયેલો છે?",
    },
  },
  {
    topicKey: "digital-hygiene-for-families",
    categorySlug: "parenting-youth",
    keywords: ["digital", "screen", "family", "dinner", "attention", "children", "phone"],
    title: "Four People at One Dinner Table, Four Different Screens, Zero Talk",
    excerpt:
      "We live under one roof, eat at the same table, yet slowly feel like strangers because notifications steal our eyes.",
    patternOpening:
      "Dinner is served hot. Yet halfway through the meal, one phone pings, then another—and soon everyone eats quietly looking down at glass instead of each other.",
    deeperWhy:
      "Children learn what matters by watching where adults look. When phones win our eyes every night, kids slowly stop trying to tell us about their day.",
    practicalHeading: "Two simple rules for one warm meal tonight",
    practicalIntro:
      "Start with just one meal a day without screens:",
    practicalSteps: [
      "Keep a small basket near the kitchen where everyone drops their phone during dinner.",
      "Ask one gentle question at the table: 'What made you smile or feel tired today?'",
    ],
    closingGuidance:
      "Putting phones away brings voices back to the table, yet if silence or tension already fills the house even without phones, that quiet gap needs caring conversation to heal.",
    takeaway:
      "Give your family twenty-five screen-free minutes at dinner where everyone feels seen.",
    reflectionPrompt:
      "What warm stories from your family did you miss this week because a screen was nearby?",
    gu: {
      title: "એક જ ડાઇનિંગ ટેબલ પર ચાર લોકો, ચાર ફોન અને શૂન્ય વાતચીત",
      excerpt:
        "આપણે એક જ છત નીચે રહીએ છીએ અને સાથે જમીએ છીએ, છતાં ફોનની રિંગ વચ્ચે ધીમે ધીમે એકબીજા માટે અજાણ્યા બની રહ્યા છીએ.",
      patternOpening:
        "ગરમ જમવાનું પીરસાયું છે. પણ પાંચ મિનિટમાં એક ફોન વાગે છે, પછી બીજો—અને થોડી વારમાં બધા એકબીજાના ચહેરાને બદલે ફોનની સ્ક્રીન જોઈને ચૂપચાપ જમી લે છે.",
      deeperWhy:
        "બાળકો શીખે છે કે આપણા માટે શું વધુ મહત્વનું છે. જ્યારે દરરોજ ફોન આપણું ધ્યાન ખેંચી લે છે, ત્યારે બાળકો પણ દિવસની વાતો કહેવાનું બંધ કરી દે છે.",
      practicalHeading: "આજે રાત્રે હૂંફાળા ભોજનના બે નાના નિયમ",
      practicalIntro:
        "દિવસમાં ફક્ત એક ભોજન ફોન વગર લો:",
      practicalSteps: [
        "જમતી વખતે બધાના ફોન રસોડા બહાર એક ટોપલીમાં મૂકી દો.",
        "ટેબલ પર એક પ્રેમાળ સવાલ પૂછો: 'આજે તને કઈ વાતથી હસવું આવ્યું કે થાક લાગ્યો?'",
      ],
      closingGuidance:
        "ફોન દૂર રાખવાથી વાતો પાછી શરૂ થાય છે, પણ જો ફોન વગર પણ ઘરમાં તણાવ કે ચૂપકીદી રહેતી હોય તો એ મૌન પાછળની વાત સમજવી જરૂરી બને છે.",
      takeaway:
        "જમવાની પચીસ મિનિટ ફોન વગર રાખો જેથી ઘરના દરેક સભ્યને પોતાપણું લાગે.",
      reflectionPrompt:
        "આ અઠવાડિયે ફોનમાં વ્યસ્ત રહેવાને લીધે તમે પરિવારની કઈ મીઠી વાત સાંભળવાનું ચૂકી ગયા?",
    },
  },
  {
    topicKey: "burnout-recovery-without-quitting",
    categorySlug: "corporate-resilience",
    keywords: ["burnout", "career", "exhaustion", "executive", "recovery", "work", "stress"],
    title: "Feeling Broken Inside Your Career Without Wanting to Walk Away",
    excerpt:
      "Exhaustion does not always mean you chose the wrong work—often it means you have been carrying too much alone for too long.",
    patternOpening:
      "You used to love what you built. Lately, every morning alarm feels heavy, small delays annoy you, and even weekends no longer refill your energy.",
    deeperWhy:
      "Pushing an empty tank harder only makes you numb. You do not need to quit your career—you need a healthier way to carry your days.",
    practicalHeading: "Two small shifts to stop draining your energy",
    practicalIntro:
      "Start protecting your mind before burnout takes your health:",
    practicalSteps: [
      "Step out of one unnecessary daily update or meeting that someone else can handle.",
      "Eat lunch away from your laptop and phone for 20 real minutes every afternoon.",
    ],
    closingGuidance:
      "Taking a short lunch break helps today, yet deep exhaustion rarely disappears with one tip alone—rebuilding steady calm while staying ambitious often starts with one honest private conversation.",
    takeaway:
      "Fix the daily leaks in your energy instead of waiting for a rare holiday to save you.",
    reflectionPrompt:
      "What single weekly duty is draining half your joy while giving very little back?",
    gu: {
      title: "કામ છોડ્યા વગર પણ કારકિર્દીના અંદરના થાકમાંથી બહાર કેવી રીતે નીકળવું?",
      excerpt:
        "થાક લાગવાનો અર્થ એ નથી કે તમે ખોટું કામ પસંદ કર્યું છે—ઘણીવાર એનો અર્થ એ છે કે તમે લાંબા સમયથી બધો ભાર એકલા ઉપાડી રહ્યા છો.",
      patternOpening:
        "પહેલાં તમને તમારા કામમાં ખૂબ મજા આવતી હતી. હવે સવારના એલાર્મથી જ મન ભારે થઈ જાય છે, નાની વાતે ચીડ ચડે છે અને રવિવારની રજા પછી પણ તાજગી નથી લાગતી.",
      deeperWhy:
        "ખાલી ટાંકીમાં ગાડી દોડાવવાથી એન્જિન જ બગડે છે. તમારે કામ છોડવાની નહીં, પણ દિવસ જીવવાની રીત બદલવાની જરૂર છે.",
      practicalHeading: "ઊર્જા બચાવવાના બે નાના પગલાં",
      practicalIntro:
        "તબિયત બગડે તે પહેલાં મનને થોડી મોકળાશ આપો:",
      practicalSteps: [
        "રોજના એવા એક બિનજરૂરી કામ કે મીટિંગમાંથી બહાર નીકળો જે બીજું કોઈ સંભાળી શકે છે.",
        "બપોરે જમતી વખતે ૨૦ મિનિટ લેપટોપ અને ફોનથી સાવ દૂર રહો.",
      ],
      closingGuidance:
        "બપોરે ૨૦ મિનિટનો વિરામ આજનો દિવસ બચાવે છે, પણ જો અંદરથી ખાલીપો અને થાક મહિનાઓથી ઘર કરી ગયો હોય તો એક ખાનગી વાતચીતથી નવી દિશા મળી શકે છે.",
      takeaway:
        "વર્ષમાં એક રજાની રાહ જોવાને બદલે રોજના નાના ઊર્જાના છિદ્રો બંધ કરો.",
      reflectionPrompt:
        "અઠવાડિયાની એવી કઈ જવાબદારી છે જે તમારી અડધી ખુશી ચૂસી લે છે?",
    },
  },
  {
    topicKey: "listening-to-anxious-partner",
    categorySlug: "relationship-repair",
    keywords: ["anxiety", "partner", "support", "listening", "marriage", "empathy", "stress"],
    title: "Why Giving Instant Advice to a Stressed Partner Makes Them Feel Unheard",
    excerpt:
      "When someone you love is crying or stressed, jumping straight to solutions can leave them feeling even more alone.",
    patternOpening:
      "Your partner comes home hurt and tired. Because you care, you quickly tell them three things they should do—and suddenly they stop talking and walk away.",
    deeperWhy:
      "Before a stressed heart wants a plan, it wants warmth. Instant fixing sounds like 'Just stop feeling bad,' even when you meant it out of love.",
    practicalHeading: "One warm question to ask before giving advice",
    practicalIntro:
      "Next time your partner opens up, pause and try these two steps:",
    practicalSteps: [
      "Ask gently: 'Do you want me to just listen right now, or help think of a solution?'",
      "Say with warmth: 'That sounds so heavy—no wonder you feel tired today.'",
    ],
    closingGuidance:
      "Asking that one question opens doors tonight, yet when both partners are carrying stress and neither feels safe leaning on the other, guided relationship support brings warmth back faster.",
    takeaway:
      "Give comfort first; advice works only after the heart feels heard.",
    reflectionPrompt:
      "When you feel hurt, do you wish your partner fixed the problem fast—or just sat quietly beside you?",
    gu: {
      title: "તણાવમાં રહેલા સાથીને તરત સલાહ આપવાથી તેઓ વધુ એકલા કેમ પડી જાય છે?",
      excerpt:
        "જ્યારે તમારો પ્રિય વ્યક્તિ દુઃખી હોય ત્યારે તરત ઉકેલ બતાવવા જતાં એમને લાગે છે કે તમે એમની લાગણી જ ન સમજ્યા.",
      patternOpening:
        "સાથી થાકીને ઘરે આવીને મનની વાત કહે છે. તમે પ્રેમથી તરત ત્રણ સલાહો આપી દો છો—અને અચાનક એ બોલવાનું બંધ કરીને દૂર જતા રહે છે.",
      deeperWhy:
        "દુઃખી દિલને પહેલાં પ્લાન નહીં, પણ હૂંફ જોઈએ છે. તરત ઉકેલ આપવાથી સામેવાળાને લાગે છે કે તમે ફક્ત વાત પતાવવા માંગો છો.",
      practicalHeading: "સલાહ આપતા પહેલાં એક પ્રેમાળ સવાલ",
      practicalIntro:
        "હવે પછી સાથી મનની વાત ખોલે ત્યારે આ બે પગલાં અજમાવો:",
      practicalSteps: [
        "પ્રેમથી પૂછો: 'અત્યારે તું ફક્ત મારે સાંભળવું છે એવું ઈચ્છે છે કે સાથે મળીને રસ્તો વિચારીએ?'",
        "હૂંફથી કહો: 'આ ખરેખર ખૂબ ભારે લાગ્યું હશે, આજે તું થાકી ગયો/ગઈ હોય તે સ્વાભાવિક છે.'",
      ],
      closingGuidance:
        "આ એક સવાલથી ઘણું બદલાય છે, પણ જો બંને સાથીઓ અંદરથી થાકેલા હોય અને એકબીજાનો ટેકો લેવામાં ખચકાટ થતો હોય તો સાથે મળીને માર્ગદર્શન લેવું ઉત્તમ છે.",
      takeaway:
        "પહેલાં દિલનો ભાર હળવો થવા દો; સલાહ તો દિલ સંભળાયા પછી જ કામ આવે છે.",
      reflectionPrompt:
        "તમે દુઃખી હોવ ત્યારે તમને તરત સલાહ ગમે છે કે કોઈ શાંતિથી બાજુમાં બેસે તે વધુ ગમે છે?",
    },
  },
  {
    topicKey: "silent-treatment-in-homes",
    categorySlug: "relationship-repair",
    keywords: ["silence", "stonewalling", "marriage", "conflict", "communication", "family"],
    title: "What Days of Cold Silence Really Do Inside a Family",
    excerpt:
      "Not shouting does not mean peace. When people stop talking for days, everyone in the house walks on tiptoe in fear.",
    patternOpening:
      "Nobody is screaming, yet the house feels ice cold. Meals happen in silence, children whisper, and you spend all day guessing whether your partner is still angry.",
    deeperWhy:
      "Many people go quiet because they fear saying something worse. Yet without telling the other person when you will talk again, silence feels like rejection.",
    practicalHeading: "Two respectful steps instead of vanishing into silence",
    practicalIntro:
      "Taking space is healthy when it comes with kindness and a clear return time:",
    practicalSteps: [
      "Say clearly: 'I feel too upset to talk well right now—give me 30 minutes and I will come back.'",
      "Use those 30 minutes to cool down, and keep your promise to return gently.",
    ],
    closingGuidance:
      "Breaking one cold spell helps today, yet when silent treatment has become the usual habit in a marriage or joint family, healing the fear underneath it takes honest, guided conversation.",
    takeaway:
      "Never leave loved ones guessing in cold silence—always promise when you will return to talk.",
    reflectionPrompt:
      "When you go silent during tension, are you protecting peace—or hoping they guess how hurt you feel?",
    gu: {
      title: "ઘરમાં દિવસો સુધી ચાલતા ઠંડા અબોલા પરિવાર પર કેવી અસર કરે છે?",
      excerpt:
        "બૂમો ન પાડવાનો અર્થ શાંતિ નથી હોતી. જ્યારે દિવસો સુધી વાતચીત બંધ હોય ત્યારે આખું ઘર ડરમાં જીવે છે.",
      patternOpening:
        "કોઈ બૂમો નથી પાડતું, છતાં ઘરમાં બરફ જેવી ઠંડક છે. ચૂપચાપ જમવાનું થાય છે, બાળકો ધીમા અવાજે બોલે છે અને આખો દિવસ એ જ ચિંતા રહે છે કે સાથી હજી નારાજ હશે કે નહીં.",
      deeperWhy:
        "ઘણા લોકો વધુ ઝઘડો ન થાય એટલે ચૂપ થઈ જાય છે. પણ ક્યારે પાછા વાત કરીશું તે કહ્યા વગર મૌન થઈ જવાથી સામેવાળાને તરછોડાયાનો અહેસાસ થાય છે.",
      practicalHeading: "અબોલાને બદલે સન્માનજનક વિરામના બે પગલાં",
      practicalIntro:
        "થોડો સમય અલગ રહેવું ખોટું નથી, બસ એમાં પ્રેમ અને પાછા આવવાનો સમય હોવો જોઈએ:",
      practicalSteps: [
        "સ્પષ્ટ કહો: 'અત્યારે મારું મન ખૂબ ભારે છે, મને ૩૦ મિનિટ આપો, પછી હું શાંતિથી વાત કરવા પાછો/પાછી આવીશ.'",
        "એ ૩૦ મિનિટ મન શાંત કરવા વાપરો અને સમય થયે વચન મુજબ પ્રેમથી પાછા આવો.",
      ],
      closingGuidance:
        "જો અબોલા અને મૌન તમારા ઘરની કાયમી આદત બની ગઈ હોય, તો એના પાછળના ડર અને દુઃખને તોડવા માટે ખાનગી કાઉન્સેલિંગ ખૂબ મદદ કરી શકે છે.",
      takeaway:
        "પ્રિયજનોને અનિશ્ચિત મૌનમાં ન છોડો—હંમેશા કહો કે તમે ક્યારે પાછા વાત કરશો.",
      reflectionPrompt:
        "તણાવમાં તમે ચૂપ થઈ જાઓ છો ત્યારે શું તમે શાંતિ બચાવો છો કે સામેવાળો તમારું દુઃખ સમજે તેની રાહ જુઓ છો?",
    },
  },
];

const COMBINATORIAL_SCENARIOS: Array<{
  key: string;
  categorySlug: BlogCategorySlug;
  topicPhrase: string;
  titleTemplate: string;
  excerpt: string;
  opening: string;
  rootCause: string;
  steps: string[];
  takeaway: string;
  reflection: string;
  gu: {
    title: string;
    excerpt: string;
    opening: string;
    rootCause: string;
    steps: string[];
    takeaway: string;
    reflection: string;
  };
}> = [
  {
    key: "morning-rush-family-calm",
    categorySlug: "parenting-youth",
    topicPhrase: "school-morning chaos",
    titleTemplate: "Why Every School Morning Starts With Shouting — And Ends in Guilt",
    excerpt:
      "You wave goodbye at the door with a heavy heart because the morning started in hurry, stress, and tears.",
    opening:
      "It is 7:20 AM. One shoe is missing, breakfast is cold, and you shout so everyone reaches on time—then sit alone in a quiet house feeling awful.",
    rootCause:
      "When parents wake up behind schedule, tiny delays feel scary, and children sense your rush and slow down even more.",
    steps: [
      "Keep school bags, bottles, and uniforms ready by 9 PM the night before.",
      "Wake up 15 minutes before the children so your morning begins calmly, not in panic.",
    ],
    takeaway: "Peaceful mornings are built at 8:45 PM, not 7:15 AM.",
    reflection: "What one morning rush problem could your family solve in five minutes tonight?",
    gu: {
      title: "સ્કૂલની સવાર હંમેશા ઉતાવળ, ગુસ્સા અને અપરાધભાવથી કેમ શરૂ થાય છે?",
      excerpt:
        "સવારે ઉતાવળમાં બોલાયેલા કડક શબ્દો પછી બાળકને બાય કહેતી વખતે માતા-પિતાનું દિલ ભારે થઈ જાય છે.",
      opening:
        "સવારના ૭:૨૦ થયા છે. એક બૂટ નથી મળતું, નાસ્તો ઠંડો છે અને સમયસર પહોંચાડવા તમે અવાજ ઊંચો કરો છો—અને બાળક ગયા પછી ઘરમાં એકલા બેસીને ખૂબ દુઃખ થાય છે.",
      rootCause:
        "જ્યારે સવાર મોડી શરૂ થાય ત્યારે નાની અડચણ પણ મોટી લાગે છે, અને માતા-પિતાનો ગભરાટ જોઈને બાળકો વધુ અટવાઈ જાય છે.",
      steps: [
        "રાત્રે ૯ વાગ્યા પહેલાં સ્કૂલ બેગ, પાણીની બોટલ અને કપડાં તૈયાર રાખો.",
        "ઘરના બધા જાગે તેના ૧૫ મિનિટ પહેલાં જાગીને પોતાની સવાર શાંતિથી શરૂ કરો.",
      ],
      takeaway: "શાંત સવારની તૈયારી સવારે ૭ વાગ્યે નહીં, રાત્રે ૮:૪૫ વાગ્યે થાય છે.",
      reflection: "આજે રાત્રે પાંચ મિનિટમાં તમે સવારની કઈ એક ભાગદોડ દૂર કરી શકો છો?",
    },
  },
  {
    key: "overthinking-before-sleep",
    categorySlug: "stress-burnout",
    topicPhrase: "late-night overthinking",
    titleTemplate: "Lying Awake at 1 AM Replaying Old Conversations in Your Head",
    excerpt:
      "The whole house is asleep, yet your mind keeps repeating what someone said and what you wish you had replied.",
    opening:
      "Lights are off, everyone else is breathing softly, and your eyes are wide open—replaying one hurt conversation ten times until morning.",
    rootCause:
      "In the quiet dark, there are no distractions left, so unspoken worries and hurt feelings climb to the surface.",
    steps: [
      "Keep a small notepad beside your bed and write the exact worry down in two lines.",
      "Tell yourself kindly: 'This belongs to 10 AM tomorrow, not tonight.'",
    ],
    takeaway: "Put midnight worries on paper so your tired mind feels safe resting.",
    reflection: "What midnight worry keeps waking you up because it has not been talked through in daylight?",
    gu: {
      title: "રાત્રે ૧ વાગ્યે ઊંઘ ન આવવી અને મનમાં જૂની વાતોનું વારંવાર ફરવું",
      excerpt:
        "આખું ઘર સૂઈ ગયું છે, છતાં તમારું મન કોઈના કડવા શબ્દો અને અધૂરા જવાબોને દસ વાર દોહરાવ્યા કરે છે.",
      opening:
        "લાઈટ બંધ છે, બધા શાંતિથી સૂતા છે, અને તમારી આંખો ખુલ્લી છે—મનમાં એક જ જૂની વાત સતત ઘૂમ્યા કરે છે.",
      rootCause:
        "રાત્રે અંધારામાં બીજું કોઈ કામ ન હોવાથી દિવસભર દબાયેલી ચિંતાઓ અને અધૂરી લાગણીઓ બહાર આવી જાય છે.",
      steps: [
        "પલંગ પાસે નાની ડાયરી રાખો અને જે વિચાર સતાવે તે બે લીટીમાં લખી લો.",
        "મનને પ્રેમથી કહો, 'આ વિચાર પર કાલે સવારે ૧૦ વાગ્યે ધ્યાન આપીશું, અત્યારે આરામ.'",
      ],
      takeaway: "રાતની ચિંતા કાગળ પર મૂકી દો જેથી થાકેલું મન શાંતિથી ઊંઘી શકે.",
      reflection: "રાત્રે કઈ અધૂરી વાત તમારી ઊંઘ ઉડાડી દે છે જેના પર દિવસે શાંતિથી વાત થઈ શકી નથી?",
    },
  },
  {
    key: "inlaws-and-couple-alignment",
    categorySlug: "relationship-repair",
    topicPhrase: "extended family boundaries",
    titleTemplate: "Caught in the Middle Between Extended Family and Your Partner",
    excerpt:
      "Trying to keep everyone happy often leaves you feeling torn in two—and quietly hurting the person closest to you.",
    opening:
      "You love your parents and elders deeply, and you love your partner too. Yet one family remark turns into weeks of silent hurt behind your bedroom door.",
    rootCause:
      "Pain grows when one partner feels undefended in front of others while the other feels forced to choose sides.",
    steps: [
      "Talk privately as a couple first before answering big family plans.",
      "Let each partner speak warmly and respectfully with their own side of the family.",
    ],
    takeaway: "Private unity between partners protects warmth across the whole family.",
    reflection: "Where could a private 10-minute couple talk prevent quiet family hurt this week?",
    gu: {
      title: "વડીલો અને જીવનસાથી વચ્ચે પિસાઈ જવાની અકળામણ",
      excerpt:
        "બધાને ખુશ રાખવાના પ્રયાસમાં ઘણીવાર વ્યક્તિ અંદરથી તૂટી જાય છે અને પોતાના સૌથી નજીકના સાથીને દુઃખ પહોંચાડી બેસે છે.",
      patternOpening: "",
      opening:
        "તમને તમારા માતા-પિતા અને વડીલો પ્રત્યે પૂરો આદર છે અને જીવનસાથી પ્રત્યે પણ પ્રેમ છે. છતાં ઘરની એક નાની વાત પર બંધ દરવાજા પાછળ અઠવાડિયાં સુધી દુઃખ રહે છે.",
      rootCause:
        "જ્યારે એક સાથીને લાગે કે કોઈ એમના પક્ષે નથી અને બીજાને લાગે કે મારે બે બાજુ પસંદ કરવી પડે છે, ત્યારે અંદરનો તણાવ વધે છે.",
      steps: [
        "પરિવારના કોઈ મોટા નિર્ણય પહેલાં પતિ-પત્ની એકાંતમાં શાંતિથી એકમત થાઓ.",
        "દરેક સાથી પોતપોતાના પરિવાર સાથે આદર અને પ્રેમથી વાત સંભાળે.",
      ],
      takeaway: "પતિ-પત્ની વચ્ચેની એકાંતની સમજણ આખા સંયુક્ત પરિવારમાં શાંતિ જાળવે છે.",
      reflection: "આ અઠવાડિયે એકાંતમાં કરેલી ૧૦ મિનિટની વાત ઘરનો કયો તણાવ રોકી શકે છે?",
    } as never,
  },
  {
    key: "hybrid-work-home-boundaries",
    categorySlug: "corporate-resilience",
    topicPhrase: "always-on work availability",
    titleTemplate: "Always Checking 'One Quick Work Message' While Sitting With Family",
    excerpt:
      "When work follows you into dinner and bedtime, you never fully rest at home or feel happy at work.",
    opening:
      "Your child tells you a story while your eyes dart to your phone. You promise it takes only one minute—yet twenty minutes disappear and the moment is gone.",
    rootCause:
      "Keeping work alerts open all evening keeps your chest tight even when nothing urgent is happening.",
    steps: [
      "Pick one clear time in the evening when work chats go silent unless someone truly calls.",
      "Tell your household clearly: 'Work is off now—I am yours.'",
    ],
    takeaway: "Clear evening edges protect both tomorrow's focus and tonight's family love.",
    reflection: "How many late-night messages you checked this week actually needed your reply before morning?",
    gu: {
      title: "પરિવાર સાથે બેઠા હોવા છતાં વારંવાર 'બસ એક મેસેજ' જોવાની ટેવ",
      excerpt:
        "જ્યારે કામ જમવાના ટેબલ અને પથારી સુધી પાછળ આવે છે, ત્યારે ન તો ઘરમાં શાંતિ મળે છે કે ન તો કામમાં ખુશી.",
      opening:
        "બાળક તમને ઉત્સાહથી વાત કહે છે અને તમારી નજર ફોન પર જાય છે. તમે કહો છો કે બસ એક મિનિટ—પણ વીસ મિનિટ નીકળી જાય છે અને એ પળ હાથમાંથી સરકી જાય છે.",
      rootCause:
        "સાંજ પછી પણ સતત મેસેજ ચાલુ રાખવાથી મન સતત દબાણમાં રહે છે, ભલે કોઈ મોટી વાત ન હોય.",
      steps: [
        "સાંજે એક નક્કી સમય પછી કામના મેસેજ બંધ રાખો—ફક્ત જરૂરી હોય તો ફોન આવે તેવું રાખો.",
        "ઘરમાં સ્પષ્ટ કહો: 'હવે કામ પૂરું, અત્યારે હું ફક્ત તમારો/તમારી છું.'",
      ],
      takeaway: "સાંજની સ્પષ્ટ મર્યાદા કાલનું કામ અને આજનો પ્રેમ બંને બચાવે છે.",
      reflection: "આ અઠવાડિયે રાત્રે જોયેલા કેટલા મેસેજ એવા હતા જેનો જવાબ સવાર સુધી રોકી શકાત?",
    },
  },
  {
    key: "teen-silence-connection",
    categorySlug: "parenting-youth",
    topicPhrase: "distant teenagers",
    titleTemplate: "When Your Teen Answers Every Question With Just 'Fine' or 'Nothing'",
    excerpt:
      "You ask how their day was because you care, yet they shut down—because sit-down questions can feel like an exam.",
    opening:
      "You knock, ask 'How was school?', and get one flat word: 'Fine.' You walk away wondering how the child who once told you everything grew so far away.",
    rootCause:
      "Face-to-face questioning makes teens feel judged. Relaxed side-by-side time without pressure opens their heart naturally.",
    steps: [
      "Use short drives, evening walks, or making tea together for light, easy talk.",
      "Share one small honest story from your own day before asking about theirs.",
    ],
    takeaway: "Side-by-side moments unlock honesty that sit-down lectures never reach.",
    reflection: "What simple shared drive or walk this week could bring back an easy chat with your teen?",
    gu: {
      title: "જ્યારે ટીનેજર દરેક સવાલનો જવાબ ફક્ત 'ઠીક છે' કે 'કંઈ નહીં' માં આપે",
      excerpt:
        "તમે પ્રેમથી એમના દિવસ વિશે પૂછો છો, પણ તેઓ ચૂપ થઈ જાય છે—કારણ કે સામે બેસીને પૂછેલા સવાલો એમને પરીક્ષા જેવા લાગે છે.",
      opening:
        "તમે પૂછો છો 'આજે સ્કૂલ કેવી રહી?' અને એક જ શબ્દમાં જવાબ આવે છે 'સારું.' તમને દુઃખ થાય છે કે જે બાળક પહેલાં બધું કહેતું હતું તે આટલું દૂર કેમ થઈ ગયું.",
      rootCause:
        "સામે બેસીને પૂછપરછ કરવાથી ટીનેજર્સને લાગે છે કે એમનું મૂલ્યાંકન થઈ રહ્યું છે. સાથે ચાલતી વખતે કે હળવા કામમાં તેઓ વધુ સહજતાથી બોલે છે.",
      steps: [
        "સાથે ડ્રાઇવ પર જતી વખતે, ચાલવા જતી વખતે કે રસોડામાં હળવી વાતો શરૂ કરો.",
        "એમને પૂછતા પહેલાં તમારા પોતાના દિવસની એક નાની સાચી વાત હસીને શેર કરો.",
      ],
      takeaway: "બાજુમાં બેસીને કરેલી હળવી પળો એવા દરવાજા ખોલે છે જે મોટી સલાહોથી નથી ખુલતા.",
      reflection: "આ અઠવાડિયે સાથે ચાલવાની કે ડ્રાઇવની કઈ પળ તમારા ટીનેજર સાથે સહજ વાત લાવી શકે છે?",
    },
  },
  {
    key: "perfectionism-and-self-compassion",
    categorySlug: "stress-burnout",
    topicPhrase: "harsh inner critic",
    titleTemplate: "The Quiet Exhaustion of Being Your Own Harshest Critic",
    excerpt:
      "You forgive friends for small mistakes in seconds, yet scold yourself for days whenever anything goes slightly wrong.",
    opening:
      "One small mistake happens, and an unkind voice inside your head repeats: 'You always mess up.' Nobody else is scolding you—you are hurting yourself from within.",
    rootCause:
      "Harsh self-blame feels like discipline, yet over time it drains your courage and leaves you anxious before every big step.",
    steps: [
      "Ask yourself: 'Would I ever speak this harshly to someone I love?'",
      "Replace 'I failed again' with 'What one small thing can I adjust next time?'",
    ],
    takeaway: "Gentle honesty builds stronger growth than beating yourself up inside.",
    reflection: "What mistake from this week deserves kindness instead of days of self-blame?",
    gu: {
      title: "પોતાની જ જાતના સૌથી કડક ટીકાકાર બનીને થાકી જવું",
      excerpt:
        "તમે મિત્રોની ભૂલો તરત માફ કરી દો છો, પણ પોતાની એક નાની ભૂલ માટે દિવસો સુધી પોતાની જાતને કોસતા રહો છો.",
      opening:
        "એક નાની ભૂલ થાય છે અને અંદરથી કડક અવાજ આવે છે: 'તારાથી ક્યારેય સરખું નથી થતું.' બહારથી કોઈ કંઈ નથી કહેતું—તમે જ તમારી જાતને દુઃખ આપી રહ્યા છો.",
      rootCause:
        "પોતાની જાતને કડક શબ્દો કહેવાને આપણે શિસ્ત માનીએ છીએ, પણ એનાથી હિંમત વધતી નથી—ફક્ત અંદરનો ડર અને થાક વધે છે.",
      steps: [
        "જાતને પૂછો: 'હું જેને પ્રેમ કરું છું તેને ક્યારેય આટલા કડક શબ્દો કહું ખરો?'",
        "'હું ફરી નિષ્ફળ ગયો' ને બદલે કહો, 'આગળની વખતે એક નાનો સુધારો શું કરી શકાય?'",
      ],
      takeaway: "જાત પ્રત્યેની નમ્ર પ્રામાણિકતા કડક ઠપકા કરતાં વધુ આગળ લઈ જાય છે.",
      reflection: "આ અઠવાડિયાની કઈ ભૂલને સજાને બદલે થોડી સમજણ અને માફીની જરૂર છે?",
    },
  },
];

// Clean up accidental leftover field in scenario 3 if any
const FORBIDDEN_COUNSELOR_PATTERN =
  /\b(dr\.?|doctor|psychologist|psychiatrist|therapist|counselor|counsellor|life coach|wellness coach|clinic|hospital|expert says|according to|webixa|sandip)\b/i;

const BLOCKED_RSS_NOISE =
  /\b(murder|suicide|assault|crime|arrest|court|scam|celebrity|horoscope|astrology|bollywood|cricket|election|stock|crypto)\b/i;

function decodeXmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function sanitizeTrendPhrase(rawTitle: string): string | null {
  const cleaned = decodeXmlEntities(rawTitle)
    .replace(/\s[-–|]\s[^-–|]+$/, "")
    .replace(/[“”"']/g, "")
    .trim();

  if (cleaned.length < 12 || cleaned.length > 110) return null;
  if (FORBIDDEN_COUNSELOR_PATTERN.test(cleaned)) return null;
  if (BLOCKED_RSS_NOISE.test(cleaned)) return null;
  if (/\b(by|with|says|claims|warns)\b/i.test(cleaned)) return null;

  return cleaned;
}

const TREND_THEME_MAP: Array<{ pattern: RegExp; label: string; labelGu: string }> = [
  {
    pattern: /\b(decision fatigue|mental load|overwhelm)\b/i,
    label: "everyday mental overload",
    labelGu: "રોજિંદો માનસિક ભાર",
  },
  {
    pattern: /\b(screen time|smartphone|social media|phone addiction|reels|gaming)\b/i,
    label: "phone habits and family closeness",
    labelGu: "ફોનની આદત અને ઘરની નિકટતા",
  },
  {
    pattern: /\b(exam|board|academic|study|grades|student)\b/i,
    label: "exam fear and calm support at home",
    labelGu: "પરીક્ષાનો ડર અને ઘરનો શાંત સહારો",
  },
  {
    pattern: /\b(burnout|exhaustion|chronic stress|overwork)\b/i,
    label: "deep exhaustion and losing joy",
    labelGu: "અંદરનો થાક અને ખુશી ખોવાઈ જવી",
  },
  {
    pattern: /\b(sleep|insomnia|rest|late night)\b/i,
    label: "sleepless nights and heavy thoughts",
    labelGu: "અપૂરતી ઊંઘ અને રાતના વિચારો",
  },
  {
    pattern: /\b(parenting|teen|adolescent|child anxiety|tantrum)\b/i,
    label: "raising calm, happy children",
    labelGu: "બાળકોનો શાંત અને પ્રેમાળ ઉછેર",
  },
  {
    pattern: /\b(marriage|couple|relationship|partner|communication)\b/i,
    label: "feeling heard inside marriage",
    labelGu: "લગ્નજીવનમાં સાંભળવું અને સમજવું",
  },
  {
    pattern: /\b(workplace|leadership|hybrid|team|office)\b/i,
    label: "work pressure coming home",
    labelGu: "કામનું દબાણ ઘર સુધી આવવું",
  },
  {
    pattern: /\b(anxiety|stress|panic|worry)\b/i,
    label: "everyday stress and quiet worry",
    labelGu: "રોજનો તણાવ અને મનની ચિંતા",
  },
];

function extractCleanTrendLabel(safeHeadline: string): { label: string; labelGu: string } | null {
  for (const entry of TREND_THEME_MAP) {
    if (entry.pattern.test(safeHeadline)) {
      return { label: entry.label, labelGu: entry.labelGu };
    }
  }
  return null;
}

export async function fetchKeylessGoogleNewsTrend(
  category: { slug: BlogCategorySlug; label: string; rssQuery: string }
): Promise<{ keyword: string; keywordGu: string; headline: string } | null> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 1500);

  try {
    const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(
      category.rssQuery
    )}&hl=en-IN&gl=IN&ceid=IN:en`;

    const res = await fetch(rssUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; NikunjDhananiBlogEngine/1.0)",
        Accept: "application/rss+xml, application/xml, text/xml",
      },
      cache: "no-store",
    });

    if (!res.ok) return null;
    const xml = await res.text();
    const itemMatches = Array.from(xml.matchAll(/<item>([\s\S]*?)<\/item>/g)).slice(0, 12);

    for (const match of itemMatches) {
      const itemBody = match[1];
      const titleMatch = itemBody.match(/<title>([\s\S]*?)<\/title>/);
      if (!titleMatch) continue;
      const safeHeadline = sanitizeTrendPhrase(titleMatch[1]);
      if (!safeHeadline) continue;

      const cleanTheme = extractCleanTrendLabel(safeHeadline);
      if (cleanTheme) {
        return {
          keyword: cleanTheme.label,
          keywordGu: cleanTheme.labelGu,
          headline: safeHeadline,
        };
      }
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 72);
}

export function enforceSingleCounselorVoice(text: string): string {
  if (FORBIDDEN_COUNSELOR_PATTERN.test(text)) {
    return text
      .replace(FORBIDDEN_COUNSELOR_PATTERN, "specialist")
      .replace(/\s+/g, " ")
      .trim();
  }
  return text;
}

export function estimateReadingMinutes(sections: BlogSection[], extraTexts: string[]): number {
  const words = [
    ...extraTexts,
    ...sections.flatMap((s) => [s.heading, ...s.paragraphs, ...(s.bullets || [])]),
  ]
    .join(" ")
    .trim()
    .split(/\s+/).length;
  return Math.max(2, Math.min(8, Math.round(words / 170)));
}

export function parsePlainTextToSections(rawContent: string): BlogSection[] {
  const lines = rawContent.replace(/\r\n/g, "\n").split("\n");
  const sections: BlogSection[] = [];
  let current: BlogSection = { heading: "Key Insights", paragraphs: [] };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.startsWith("## ") || line.startsWith("# ")) {
      if (current.paragraphs.length > 0 || (current.bullets && current.bullets.length > 0)) {
        sections.push(current);
      }
      current = {
        heading: enforceSingleCounselorVoice(line.replace(/^#{1,3}\s+/, "").trim()),
        paragraphs: [],
      };
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      if (!current.bullets) current.bullets = [];
      current.bullets.push(enforceSingleCounselorVoice(line.slice(2).trim()));
    } else {
      current.paragraphs.push(enforceSingleCounselorVoice(line));
    }
  }

  if (current.paragraphs.length > 0 || (current.bullets && current.bullets.length > 0)) {
    sections.push(current);
  }

  return sections.length > 0
    ? sections
    : [{ heading: "Key Insights", paragraphs: [enforceSingleCounselorVoice(rawContent.trim())] }];
}

function deterministicHash(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function buildBlueprintLocalizedGu(
  bp: TopicBlueprint,
  categoryLabelGu: string,
  trendKeywordGu?: string
): LocalizedBlogContent {
  const trendGuIntro = trendKeywordGu
    ? `આ દિવસોમાં ઘણા પરિવારોમાં ${trendKeywordGu} વિશેની ચિંતા સતત વધી રહી છે.`
    : null;

  return {
    title: bp.gu.title,
    excerpt: bp.gu.excerpt,
    category: categoryLabelGu,
    sections: [
      {
        heading: "રોજ ઘરમાં ખરેખર શું બને છે",
        paragraphs: trendGuIntro ? [trendGuIntro, bp.gu.patternOpening] : [bp.gu.patternOpening],
      },
      {
        heading: "આંસુ કે ગુસ્સાની પાછળનું સાચું કારણ",
        paragraphs: [bp.gu.deeperWhy],
      },
      {
        heading: bp.gu.practicalHeading,
        paragraphs: [bp.gu.practicalIntro],
        bullets: bp.gu.practicalSteps,
      },
      {
        heading: "જ્યારે એકલા રસ્તો ન સૂઝે ત્યારે...",
        paragraphs: [bp.gu.closingGuidance, GU_CONTACT_BRIDGE],
      },
    ],
    takeaway: bp.gu.takeaway,
    reflectionPrompt: bp.gu.reflectionPrompt,
  };
}

function buildScenarioLocalizedGu(
  sc: (typeof COMBINATORIAL_SCENARIOS)[number],
  categoryLabelGu: string,
  trendKeywordGu?: string
): LocalizedBlogContent {
  const trendGuIntro = trendKeywordGu
    ? `આજે ઘણા ઘરોમાં ${trendKeywordGu} ને કારણે લોકો અંદરથી થાકી રહ્યા છે.`
    : null;

  return {
    title: sc.gu.title,
    excerpt: sc.gu.excerpt,
    category: categoryLabelGu,
    sections: [
      {
        heading: "આ વાત કેમ દિલને સ્પર્શે છે",
        paragraphs: trendGuIntro ? [trendGuIntro, sc.gu.opening] : [sc.gu.opening],
      },
      {
        heading: "દિલમાં ભાર કેમ વધે છે",
        paragraphs: [sc.gu.rootCause],
      },
      {
        heading: "આજથી શરૂ કરવાના બે નાના પગલાં",
        paragraphs: ["કોઈ મોટા ફેરફાર વગર બસ આ બે નાની શરૂઆત કરો:"],
        bullets: sc.gu.steps,
      },
      {
        heading: "જ્યારે ઘરની વાત બહાર ન કહી શકાતી હોય ત્યારે...",
        paragraphs: [GU_CONTACT_BRIDGE],
      },
    ],
    takeaway: sc.gu.takeaway,
    reflectionPrompt: sc.gu.reflection,
  };
}

export function getPostLocalizedContent(
  post: BlogPostRecord,
  lang: "en" | "gu" | "hi" = "en"
): LocalizedBlogContent {
  const categoryMeta =
    BLOG_CATEGORIES.find((c) => c.slug === post.categorySlug) || BLOG_CATEGORIES[0];

  if (lang === "gu") {
    if (post.gu && post.gu.title) {
      return post.gu;
    }
    const bp = TOPIC_BANK.find((b) => b.topicKey === post.topicKey);
    if (bp) {
      return buildBlueprintLocalizedGu(bp, categoryMeta.labelGu);
    }
    const sc = COMBINATORIAL_SCENARIOS.find((s) => post.topicKey.startsWith(`${s.key}_`));
    if (sc) {
      return buildScenarioLocalizedGu(sc, categoryMeta.labelGu);
    }
  }

  return {
    title: post.title,
    excerpt: post.excerpt,
    category: post.category,
    sections: post.sections,
    takeaway: post.takeaway,
    reflectionPrompt: post.reflectionPrompt,
  };
}

export async function generateDailyBlogPost(params: {
  dateStr: string;
  usedTopicKeys: Set<string>;
  usedSlugs: Set<string>;
  allowRss: boolean;
  seedIndex?: number;
}): Promise<BlogPostRecord> {
  const { dateStr, usedTopicKeys, usedSlugs, allowRss, seedIndex } = params;

  const categoryIndex =
    typeof seedIndex === "number"
      ? seedIndex % BLOG_CATEGORIES.length
      : deterministicHash(dateStr) % BLOG_CATEGORIES.length;
  const preferredCategory = BLOG_CATEGORIES[categoryIndex];

  let trend: { keyword: string; keywordGu: string; headline: string } | null = null;
  if (allowRss) {
    trend = await fetchKeylessGoogleNewsTrend(preferredCategory);
  }

  const unusedBlueprints = TOPIC_BANK.filter((b) => !usedTopicKeys.has(b.topicKey));

  let chosenBlueprint: TopicBlueprint | undefined;
  if (unusedBlueprints.length > 0) {
    if (trend) {
      const lowerTrend = trend.headline.toLowerCase();
      chosenBlueprint = unusedBlueprints.find(
        (b) =>
          b.categorySlug === preferredCategory.slug &&
          b.keywords.some((kw) => lowerTrend.includes(kw))
      );
    }
    if (!chosenBlueprint) {
      chosenBlueprint = unusedBlueprints.find((b) => b.categorySlug === preferredCategory.slug);
    }
    if (!chosenBlueprint) {
      const idx = deterministicHash(dateStr) % unusedBlueprints.length;
      chosenBlueprint = unusedBlueprints[idx];
    }
  }

  if (chosenBlueprint) {
    const categoryMeta =
      BLOG_CATEGORIES.find((c) => c.slug === chosenBlueprint.categorySlug) || preferredCategory;

    const trendIntro = trend
      ? `Right now, so many families and working people are quietly struggling with ${trend.keyword}.`
      : null;

    const sections: BlogSection[] = [
      {
        heading: "What Really Happens Behind Closed Doors",
        paragraphs: trendIntro
          ? [trendIntro, chosenBlueprint.patternOpening]
          : [chosenBlueprint.patternOpening],
      },
      {
        heading: "Why It Hurts So Deeply",
        paragraphs: [chosenBlueprint.deeperWhy],
      },
      {
        heading: chosenBlueprint.practicalHeading,
        paragraphs: [chosenBlueprint.practicalIntro],
        bullets: chosenBlueprint.practicalSteps,
      },
      {
        heading: "The Missing Piece When Nothing Seems to Change",
        paragraphs: [chosenBlueprint.closingGuidance, EN_CONTACT_BRIDGE],
      },
    ];

    let slug = slugify(chosenBlueprint.title);
    if (usedSlugs.has(slug)) {
      slug = `${slug}-${dateStr}`;
    }

    const title = enforceSingleCounselorVoice(chosenBlueprint.title);
    const excerpt = enforceSingleCounselorVoice(chosenBlueprint.excerpt);
    const takeaway = enforceSingleCounselorVoice(chosenBlueprint.takeaway);
    const reflectionPrompt = enforceSingleCounselorVoice(chosenBlueprint.reflectionPrompt);

    return {
      id: `post_${dateStr.replace(/-/g, "")}_${deterministicHash(chosenBlueprint.topicKey).toString(36)}`,
      slug,
      topicKey: chosenBlueprint.topicKey,
      title,
      excerpt,
      category: categoryMeta.label,
      categorySlug: categoryMeta.slug,
      readingMinutes: estimateReadingMinutes(sections, [title, excerpt, takeaway]),
      author: "Nikunj Dhanani",
      trendSource: trend ? "google_news_rss" : "curated_engine",
      trendKeyword: trend?.keyword,
      sections,
      takeaway,
      reflectionPrompt,
      gu: buildBlueprintLocalizedGu(chosenBlueprint, categoryMeta.labelGu, trend?.keywordGu),
      publishedDate: dateStr,
      publishedAt: `${dateStr}T00:05:00+05:30`,
      views: 0,
      likes: 0,
    };
  }

  const scenario =
    COMBINATORIAL_SCENARIOS[deterministicHash(dateStr) % COMBINATORIAL_SCENARIOS.length];
  const categoryMeta =
    BLOG_CATEGORIES.find((c) => c.slug === scenario.categorySlug) || preferredCategory;
  const comboTopicKey = `${scenario.key}_${dateStr}`;
  const trendNote = trend
    ? `Lately, more people are talking quietly about ${trend.keyword}, yet still feel too shy to ask for help.`
    : `Many families carry this exact same heaviness every week while pretending on the outside that everything is fine.`;

  const title = scenario.titleTemplate;
  let slug = `${slugify(scenario.titleTemplate)}-${dateStr}`;
  if (usedSlugs.has(slug)) {
    slug = `${slug}-${deterministicHash(comboTopicKey).toString(36)}`;
  }

  const sections: BlogSection[] = [
    {
      heading: "A Scene Most Homes Know Well",
      paragraphs: [trendNote, scenario.opening],
    },
    {
      heading: "Why Your Heart Feels Heavy",
      paragraphs: [scenario.rootCause],
    },
    {
      heading: "Two Simple Steps to Start Tonight",
      paragraphs: ["You do not have to fix everything overnight—just start small:"],
      bullets: scenario.steps,
    },
    {
      heading: "When Small Tips Are Not Enough",
      paragraphs: [EN_CONTACT_BRIDGE],
    },
  ];

  return {
    id: `post_${dateStr.replace(/-/g, "")}_${deterministicHash(comboTopicKey).toString(36)}`,
    slug,
    topicKey: comboTopicKey,
    title: enforceSingleCounselorVoice(title),
    excerpt: enforceSingleCounselorVoice(scenario.excerpt),
    category: categoryMeta.label,
    categorySlug: categoryMeta.slug,
    readingMinutes: estimateReadingMinutes(sections, [title, scenario.excerpt, scenario.takeaway]),
    author: "Nikunj Dhanani",
    trendSource: trend ? "google_news_rss" : "combinatorial_engine",
    trendKeyword: trend?.keyword || scenario.topicPhrase,
    sections,
    takeaway: enforceSingleCounselorVoice(scenario.takeaway),
    reflectionPrompt: enforceSingleCounselorVoice(scenario.reflection),
    gu: buildScenarioLocalizedGu(scenario, categoryMeta.labelGu, trend?.keywordGu),
    publishedDate: dateStr,
    publishedAt: `${dateStr}T00:05:00+05:30`,
    views: 0,
    likes: 0,
  };
}
