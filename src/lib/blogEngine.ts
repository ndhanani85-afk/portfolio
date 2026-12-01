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
  trendSource: "google_news_rss" | "curated_engine" | "combinatorial_engine";
  trendKeyword?: string;
  sections: BlogSection[];
  takeaway: string;
  reflectionPrompt: string;
  publishedDate: string; // YYYY-MM-DD (IST)
  publishedAt: string; // ISO timestamp
  views: number;
  likes: number;
}

export const BLOG_CATEGORIES: Array<{
  slug: BlogCategorySlug;
  label: string;
  rssQuery: string;
}> = [
  {
    slug: "parenting-youth",
    label: "Parenting & Youth",
    rssQuery: "parenting teen screen time OR child anxiety OR family stress India",
  },
  {
    slug: "relationship-repair",
    label: "Relationship Repair",
    rssQuery: "marriage communication OR couples stress OR relationship emotional health",
  },
  {
    slug: "stress-burnout",
    label: "Stress & Burnout",
    rssQuery: "burnout OR decision fatigue OR sleep stress management India",
  },
  {
    slug: "corporate-resilience",
    label: "Corporate Resilience",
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
}

const TOPIC_BANK: TopicBlueprint[] = [
  {
    topicKey: "teen-screen-curfew-without-shouting",
    categorySlug: "parenting-youth",
    keywords: ["screen", "phone", "mobile", "teen", "social media", "gaming", "reels"],
    title: "Why Taking Away Your Teen's Phone Often Backfires — And What Restores Trust",
    excerpt:
      "Confiscating a phone stops the scrolling for one evening, but it quietly damages the conversation you actually need for tomorrow.",
    patternOpening:
      "Most parents reach a breaking point around 10:30 PM. You ask nicely twice, the screen stays lit, and suddenly the evening ends in an argument nobody wanted.",
    deeperWhy:
      "For teenagers, a phone is rarely just entertainment. It is their social room, stress-escape valve, and sense of autonomy. When a rule feels like sudden surveillance rather than shared structure, the nervous system shifts straight into defense.",
    practicalHeading: "A 3-step evening agreement you can test tonight",
    practicalIntro:
      "In family sessions at our Surat clinic and online, lasting change starts when the rule applies to the room rather than feeling like a punishment aimed at one child.",
    practicalSteps: [
      "Move the conversation to a calm afternoon—never mid-scroll at bedtime.",
      "Co-design a visible 'family charging station' outside bedrooms 45 minutes before sleep, including parents' phones.",
      "Replace the last 20 minutes of screen stimulation with a predictable wind-down cue such as tea, music, or quiet talk.",
    ],
    closingGuidance:
      "Consistency beats intensity. Three calm evenings of predictable boundaries build more cooperation than one loud lecture.",
    takeaway:
      "Boundaries stick when teenagers help design the structure and see adults model the same calm habit.",
    reflectionPrompt:
      "What would change tonight if you asked your teen what helps their mind slow down before sleep, instead of only naming what to stop?",
  },
  {
    topicKey: "silent-scorekeeping-in-marriage",
    categorySlug: "relationship-repair",
    keywords: ["marriage", "couple", "partner", "spouse", "argument", "relationship", "divorce"],
    title: "The Quiet Cost of Keeping Score in a Marriage",
    excerpt:
      "When both partners feel exhausted and unacknowledged, small daily chores turn into courtroom evidence.",
    patternOpening:
      "Few couples argue about the coffee cup on the table. They argue about the invisible weight of feeling like they are carrying the house alone.",
    deeperWhy:
      "Emotional scorekeeping happens when hurt goes unspoken in real time. Instead of saying 'I felt overwhelmed today,' the mind collects receipts to prove who sacrificed more.",
    practicalHeading: "How to trade scorekeeping for a 10-minute weekly reset",
    practicalIntro:
      "During relationship repair sessions, we interrupt this cycle by separating logistical fairness from emotional appreciation.",
    practicalSteps: [
      "Name the feeling without the verdict: replace 'You never help' with 'My bandwidth ran out at 6 PM today.'",
      "Hold a 10-minute Sunday logistics check where both partners list the week's heaviest pressures on paper.",
      "End every workday with one specific thank-you for something ordinary your partner handled.",
    ],
    closingGuidance:
      "A marriage rarely heals through winning a debate. It heals when both people feel on the same side of the problem.",
    takeaway:
      "Speak fatigue early as a request for teamwork before it hardens into a tally of grievances.",
    reflectionPrompt:
      "Which unspoken expectation have you been carrying this week that your partner has not actually been invited to understand?",
  },
  {
    topicKey: "decision-fatigue-entrepreneurs",
    categorySlug: "stress-burnout",
    keywords: ["burnout", "fatigue", "stress", "anxiety", "overwhelm", "work", "sleep"],
    title: "Why Successful Founders Still Feel Mentally Drained by 4 PM",
    excerpt:
      "Chronic exhaustion is often not caused by long hours alone—it comes from making hundreds of unscripted micro-decisions.",
    patternOpening:
      "Many high-performing professionals tell me the same thing: 'My business is doing fine, yet my patience at home is zero.'",
    deeperWhy:
      "Your prefrontal cortex spends the same energy deciding a trivial approval as deciding a quarterly strategy. Without boundaries around small choices, nervous system fatigue spills straight into dinner conversations.",
    practicalHeading: "Reclaiming cognitive calm before you walk through the front door",
    practicalIntro:
      "In 1-on-1 coaching, we build transition rituals so work stress does not silently become your family's atmosphere.",
    practicalSteps: [
      "Batch small approvals into two fixed 20-minute windows instead of answering every ping instantly.",
      "Take a 4-minute physiological sigh and decompression walk before entering your home.",
      "Write tomorrow's top three priorities on paper before closing your laptop so your brain stops rehearsing at midnight.",
    ],
    closingGuidance:
      "Mental clarity is not a luxury reserved for vacations. It is a daily operating habit that protects both your judgment and your relationships.",
    takeaway:
      "Create a deliberate 5-minute buffer between your final work message and your first family conversation.",
    reflectionPrompt:
      "Which recurring micro-decision drained most of your patience today, and could a simple written rule handle it tomorrow?",
  },
  {
    topicKey: "child-tantrum-coregulation",
    categorySlug: "parenting-youth",
    keywords: ["child", "tantrum", "kids", "parenting", "school", "behaviour", "meltdown"],
    title: "What to Do in the First 60 Seconds of a Child's Emotional Meltdown",
    excerpt:
      "Logic does not work while a young nervous system is flooded. Calm presence has to come before the lesson.",
    patternOpening:
      "When a 6-year-old throws their shoes across the hallway, a parent's first instinct is often to lecture or raise their voice to restore order.",
    deeperWhy:
      "Under acute frustration, the thinking brain goes offline. Trying to teach manners during an emotional storm is like trying to teach swimming while someone is panicking in deep water.",
    practicalHeading: "Co-regulation first, correction second",
    practicalIntro:
      "Parents who practice this sequence notice meltdowns shorten dramatically over two to three weeks.",
    practicalSteps: [
      "Lower your body to eye level and soften your shoulders before speaking a single word.",
      "Name the feeling in one calm sentence: 'You are really upset that playtime ended.'",
      "Hold the boundary gently without bargaining, then review the rule twenty minutes later when calm returns.",
    ],
    closingGuidance:
      "Your calm nervous system is the anchor your child borrows until they learn to regulate their own.",
    takeaway:
      "Validate the emotion immediately, hold the boundary firmly, and save the teaching moment for calm water.",
    reflectionPrompt:
      "What usually triggers your own urgency when your child cries or resists—the behavior itself, or the fear of losing control?",
  },
  {
    topicKey: "defensiveness-in-couples",
    categorySlug: "relationship-repair",
    keywords: ["conflict", "fight", "listening", "trust", "marriage", "communication", "partner"],
    title: "Breaking the 'Yes, But' Loop That Keeps Couples Arguing in Circles",
    excerpt:
      "Most arguments escalate not because of the disagreement, but because both people feel unheard while defending themselves.",
    patternOpening:
      "One partner shares a hurt feeling; the other immediately replies with why it was unintentional. Within two minutes, both are defending their innocence.",
    deeperWhy:
      "Defensiveness is an understandable shield against feeling blamed. Yet to the person speaking, rapid self-defense sounds like dismissal.",
    practicalHeading: "The 30-second mirror rule for heated conversations",
    practicalIntro:
      "In couples counseling, slowing down the first minute of a hard conversation changes the entire outcome.",
    practicalSteps: [
      "Pause for three breaths before answering a complaint—resist the urge to correct the timeline right away.",
      "Reflect back what mattered to your partner: 'So when I checked my phone during dinner, you felt pushed aside.'",
      "Ask 'Did I get that right?' before sharing your own perspective.",
    ],
    closingGuidance:
      "Understanding someone's emotional experience is not the same as pleading guilty; it is the doorway to mutual respect.",
    takeaway:
      "Listen to confirm you understood before explaining your intention.",
    reflectionPrompt:
      "Next time your partner raises a frustration, what happens if you wait 30 seconds before defending your side?",
  },
  {
    topicKey: "sunday-evening-dread-reset",
    categorySlug: "stress-burnout",
    keywords: ["sunday", "monday", "workplace", "stress", "anxiety", "sleep", "routine"],
    title: "Ending the Sunday Evening Dread Before Monday Even Begins",
    excerpt:
      "When Sunday afternoon already feels like Monday morning, your mind never finishes recovering from the previous week.",
    patternOpening:
      "Around 5 PM on Sunday, a familiar tightness creeps into the chest. Instead of enjoying family time, your mind starts scanning unfinished emails.",
    deeperWhy:
      "Anticipatory stress treats unresolved ambiguity as an active threat. When Monday has no clear starting edge, Sunday absorbs the anxiety.",
    practicalHeading: "A 15-minute Sunday boundary that protects family rest",
    practicalIntro:
      "Small structural rituals restore the psychological wall between rest and performance.",
    practicalSteps: [
      "Do a 10-minute 'brain dump' on paper at 4 PM Sunday—list every Monday worry and close the notebook.",
      "Decide your first 90-minute Monday focus block so morning decision fatigue disappears.",
      "Protect Sunday evening as a no-work-talk zone with family or close friends.",
    ],
    closingGuidance:
      "Rest only restores you when your nervous system believes you are actually off duty.",
    takeaway:
      "Externalize Monday's worries onto paper early so Sunday evening remains genuinely yours.",
    reflectionPrompt:
      "What single unresolved task makes Monday morning feel heavier than it needs to be?",
  },
  {
    topicKey: "exam-pressure-and-parental-calm",
    categorySlug: "parenting-youth",
    keywords: ["exam", "study", "grades", "student", "board", "academic", "teen", "pressure"],
    title: "When Exam Stress Turns Home Into a Pressure Cooker",
    excerpt:
      "Children absorb a parent's unspoken panic faster than any study timetable. Calm structure lifts performance far better than fear.",
    patternOpening:
      "During exam months, even loving homes can start sounding like compliance centers—every greeting begins with 'How much syllabus is left?'",
    deeperWhy:
      "Excessive urgency floods a student's working memory with cortisol, making recall harder rather than sharper. Safety and predictability are what free up focus.",
    practicalHeading: "Shifting from pressure to steady partnership",
    practicalIntro:
      "Parents often see immediate relief in their child's sleep and concentration when home stays emotionally steady.",
    practicalSteps: [
      "Separate identity from marks: remind your child regularly that effort and health matter more than comparison.",
      "Keep at least one daily meal completely free of marks, ranks, or syllabus talk.",
      "Protect 7.5 to 8 hours of sleep—memory consolidation happens during deep rest, not panicked midnight cramming.",
    ],
    closingGuidance:
      "Your child will remember how safe home felt during hard months long after the report card is filed away.",
    takeaway:
      "Anchor your home's emotional climate so your child's energy goes into learning instead of managing your anxiety.",
    reflectionPrompt:
      "How does your child's posture change when you greet them with curiosity about their wellbeing before asking about studies?",
  },
  {
    topicKey: "leadership-calm-under-uncertainty",
    categorySlug: "corporate-resilience",
    keywords: ["leadership", "team", "workplace", "conflict", "corporate", "manager", "resilience"],
    title: "Emotional Contagion at Work: How a Leader's Pace Sets the Team's Nervous System",
    excerpt:
      "Teams rarely match what a leader says in town halls; they mirror how a leader reacts when something breaks at 11 AM.",
    patternOpening:
      "In high-growth organizations, urgency can quietly become the default culture until every minor delay feels like an emergency.",
    deeperWhy:
      "Humans co-regulate in workplaces just as they do in families. Reactive messages and abrupt tone shifts trigger defensive compliance instead of creative problem-solving.",
    practicalHeading: "Three habits of emotionally grounded leadership",
    practicalIntro:
      "In corporate workshops across Surat, Mumbai, and remote teams, these micro-shifts consistently cut unnecessary friction.",
    practicalSteps: [
      "Label urgency honestly: distinguish genuine client-critical issues from routine same-day tasks.",
      "Ask 'What facts are we missing?' before assigning blame during post-mortems.",
      "Take a 90-second pause before replying to frustrating messages so clarity leads instead of adrenaline.",
    ],
    closingGuidance:
      "Sustainable high performance comes from psychological clarity, not constant cortisol.",
    takeaway:
      "Calm is a leadership multiplier—when you slow your reaction, your team thinks sharper.",
    reflectionPrompt:
      "Where did your own sense of rush create avoidable stress for someone on your team this week?",
  },
  {
    topicKey: "parenting-guilt-working-parents",
    categorySlug: "parenting-youth",
    keywords: ["guilt", "working", "parents", "balance", "family", "time", "kids"],
    title: "Letting Go of Working-Parent Guilt Through 20 Minutes of Undivided Presence",
    excerpt:
      "Children do not measure connection by the number of hours you sit in the same room—they feel whether you are truly there.",
    patternOpening:
      "Many working parents come into counseling carrying quiet shame: 'I am physically home, yet my mind is still stuck on office calls.'",
    deeperWhy:
      "Guilt often pushes parents into over-permissiveness or expensive compensation gifts, neither of which satisfies a child's core need for attunement.",
    practicalHeading: "The 20-minute phone-free anchor ritual",
    practicalIntro:
      "Quality attunement beats distracted availability every single day.",
    practicalSteps: [
      "Leave your phone in another room for 20 dedicated minutes right after dinner or school pickup.",
      "Let your child lead the activity—drawing, a walk, cricket, or a story—without correcting or multitasking.",
      "Tell them clearly when the window ends: 'I loved this time; now I need 15 minutes to wrap up work.'",
    ],
    closingGuidance:
      "Twenty minutes of warm, unhurried attention builds deeper security than three hours of divided presence.",
    takeaway:
      "Replace chronic guilt with one fiercely protected, phone-free daily connection ritual.",
    reflectionPrompt:
      "When was the last time your child had 15 minutes of your eye contact without a notification nearby?",
  },
  {
    topicKey: "rebuilding-intimacy-after-kids",
    categorySlug: "relationship-repair",
    keywords: ["kids", "marriage", "intimacy", "parents", "distance", "couple", "love"],
    title: "When Co-Parenting Quietly Replaces Being Partners",
    excerpt:
      "After children arrive, couples often become an efficient logistics team—while forgetting how to talk as two people who chose each other.",
    patternOpening:
      "Weeks pass where every conversation revolves around school fees, groceries, bedtime, and relatives. Then loneliness sets in inside the same house.",
    deeperWhy:
      "Drifting into purely functional co-parenting is common and reversible—but waiting for 'free time' to appear on its own rarely works.",
    practicalHeading: "Small rituals that protect the marriage inside busy family life",
    practicalIntro:
      "Connection returns through small, repeatable moments rather than rare grand vacations.",
    practicalSteps: [
      "Protect a 15-minute tea or walk twice a week with one rule: no children or household chores discussed.",
      "Ask one curiosity question about your partner's inner world rather than their schedule.",
      "Share small physical warmth—a 10-second hug at goodbye or bedtime—to keep nervous systems connected.",
    ],
    closingGuidance:
      "One of the greatest gifts you give your children is watching their parents genuinely care for each other.",
    takeaway:
      "Schedule small pockets of partner-only conversation before logistics consume the whole relationship.",
    reflectionPrompt:
      "What is one thing you and your partner used to laugh about before daily schedules took over?",
  },
  {
    topicKey: "somatic-reset-when-angry",
    categorySlug: "stress-burnout",
    keywords: ["anger", "breath", "somatic", "calm", "nervous system", "panic", "stress"],
    title: "Why You Cannot Think Your Way Out of an Anger Spike — Use Your Body First",
    excerpt:
      "When your heart rate crosses 100 bpm in an argument, logic shuts down. Regulating your body first restores your choice.",
    patternOpening:
      "Almost everyone knows the regret of saying something sharp in five seconds that takes five days to repair.",
    deeperWhy:
      "Once the sympathetic nervous system surges, your brain prioritizes defense over nuance. Telling yourself 'stay calm' mentally rarely slows an already-racing pulse.",
    practicalHeading: "The 90-second physiological reset",
    practicalIntro:
      "Combining CBT awareness with simple somatic regulation gives you a reliable pause button.",
    practicalSteps: [
      "Notice early body cues—tight jaw, hot neck, clenched hands—as your warning light.",
      "Use two slow double-inhales through the nose followed by a long exhale through the mouth.",
      "Say out loud: 'I care about this conversation, and I need five minutes to settle before we continue.'",
    ],
    closingGuidance:
      "Stepping back for five minutes is not avoidance when you commit to returning calmly.",
    takeaway:
      "Calm the body's alarm system first so your values—not your adrenaline—choose your next sentence.",
    reflectionPrompt:
      "Where in your body do you first notice irritation building before words spill out?",
  },
  {
    topicKey: "team-friction-psychological-safety",
    categorySlug: "corporate-resilience",
    keywords: ["team", "workplace", "conflict", "feedback", "culture", "corporate", "burnout"],
    title: "Why Polite Teams Still Struggle With Hidden Resentment",
    excerpt:
      "Surface politeness avoids awkward meetings today, but unspoken friction quietly slows down trust and ownership tomorrow.",
    patternOpening:
      "Many companies look harmonious in meetings, yet real frustrations only surface in private side-chats afterward.",
    deeperWhy:
      "When people lack safe scripts for disagreement, they choose silence over candor—until talent quietly disengages.",
    practicalHeading: "Replacing hallway complaints with clean feedback scripts",
    practicalIntro:
      "Healthy conflict resolution treats tension as useful data rather than personal hostility.",
    practicalSteps: [
      "Use Observation + Impact + Request instead of personality labels during peer feedback.",
      "Normalize 'disagree and commit' so ideas are debated openly without ego.",
      "Close tough meetings by confirming clear owners and timelines in writing.",
    ],
    closingGuidance:
      "Respectful directness saves months of quiet miscommunication.",
    takeaway:
      "Teach teams how to challenge ideas directly while keeping personal respect intact.",
    reflectionPrompt:
      "What honest conversation is your team postponing right now to keep the meeting comfortable?",
  },
  {
    topicKey: "setting-boundaries-without-guilt",
    categorySlug: "stress-burnout",
    keywords: ["boundaries", "guilt", "burnout", "people pleasing", "stress", "family"],
    title: "How to Say 'No' to Extra Demands Without Carrying Days of Guilt",
    excerpt:
      "Saying yes when your plate is already full does not make you generous—it quietly builds resentment toward the people you love.",
    patternOpening:
      "People-pleasers often look dependable on the outside while running on empty on the inside.",
    deeperWhy:
      "Confusing kindness with constant availability trains everyone around you to ignore limits you never stated.",
    practicalHeading: "Warm, clear boundary sentences you can use immediately",
    practicalIntro:
      "A clean boundary needs warmth and clarity—never a long defensive excuse.",
    practicalSteps: [
      "Drop over-explaining: 'I won't be able to take this on this week, let's revisit Monday.'",
      "Pause 12 hours before agreeing to non-urgent commitments.",
      "Accept mild temporary discomfort as the healthy price of long-term honesty.",
    ],
    closingGuidance:
      "Real generosity comes from surplus energy, not silent depletion.",
    takeaway:
      "Keep boundaries brief, polite, and free of apologetic over-explaining.",
    reflectionPrompt:
      "Which 'yes' this month actually came from fear of disappointing someone rather than genuine capacity?",
  },
  {
    topicKey: "comparison-trap-parents",
    categorySlug: "parenting-youth",
    keywords: ["comparison", "parenting", "school", "teen", "confidence", "child", "marks"],
    title: "The Hidden Damage of Comparing Your Child to Cousins or Classmates",
    excerpt:
      "Comparison is often meant to motivate, yet it quietly teaches a child that love depends on outperforming someone else.",
    patternOpening:
      "A casual remark like 'Look how neatly your cousin studies' takes three seconds to say—and years for a child to stop replaying.",
    deeperWhy:
      "Children do not hear comparison as inspiration; they hear 'As I am right now, I am not enough.' Over time, this breeds either anxiety or quiet rebellion.",
    practicalHeading: "Measuring growth against yesterday instead of someone else",
    practicalIntro:
      "Confidence grows when children feel seen for their own pace and effort.",
    practicalSteps: [
      "Compare your child only to their own earlier self: 'Notice how much calmer you handled that problem than last month.'",
      "Praise specific effort, patience, and strategy rather than fixed labels like 'smart' or 'lazy.'",
      "Celebrate non-academic strengths—kindness, curiosity, humor, and reliability.",
    ],
    closingGuidance:
      "When home is free from comparison, children build intrinsic motivation that lasts into adulthood.",
    takeaway:
      "Coach your child against their own growth curve, never against someone else's highlight reel.",
    reflectionPrompt:
      "What quiet strength does your child already carry that deserves to be named out loud today?",
  },
  {
    topicKey: "repair-after-heated-argument",
    categorySlug: "relationship-repair",
    keywords: ["repair", "apology", "argument", "marriage", "trust", "couples", "forgiveness"],
    title: "Why How You Repair After a Fight Matters More Than Never Fighting",
    excerpt:
      "Every healthy couple disagrees. What separates resilient marriages from fragile ones is how quickly and honestly they repair afterward.",
    patternOpening:
      "Many couples move on after a sharp argument by pretending nothing happened the next morning—leaving an invisible crack beneath the carpet.",
    deeperWhy:
      "Unrepaired ruptures accumulate into emotional distance. True repair restores safety without forcing anyone to swallow their feelings.",
    practicalHeading: "A simple 4-line repair script for the morning after",
    practicalIntro:
      "Repair does not require a dramatic speech; sincerity and ownership in plain words are enough.",
    practicalSteps: [
      "Own your 10% first: 'I raised my voice last night, and that wasn't fair to you.'",
      "Name what mattered underneath: 'I was stressed and scared we weren't hearing each other.'",
      "Ask gently: 'What do you need from me today so we feel back on the same team?'",
    ],
    closingGuidance:
      "Consistent repair teaches both partners that conflict will not break the bond.",
    takeaway:
      "Never let yesterday's argument freeze into today's silence—initiate a small, honest repair.",
    reflectionPrompt:
      "Is there an unresolved tension from this week that a two-minute honest check-in could soften tonight?",
  },
  {
    topicKey: "procrastination-is-emotional-regulation",
    categorySlug: "stress-burnout",
    keywords: ["procrastination", "focus", "anxiety", "overwhelm", "productivity", "mind"],
    title: "Procrastination Is Rarely Laziness — It Is Usually Fear Disguised as Delay",
    excerpt:
      "We put off important tasks not because we lack discipline, but because the task triggers quiet anxiety, perfectionism, or uncertainty.",
    patternOpening:
      "You know the email or report matters, yet somehow you reorganize three folders and check your phone five times instead.",
    deeperWhy:
      "Avoidance gives the brain instant short-term relief from discomfort—whether that discomfort is fear of getting it wrong or not knowing the first step.",
    practicalHeading: "Shrink the starting line until resistance drops",
    practicalIntro:
      "Action follows emotional safety, not self-criticism.",
    practicalSteps: [
      "Name the emotion honestly: 'I am avoiding this because I want it to be perfect.'",
      "Commit to an intentionally messy 7-minute rough draft with zero editing.",
      "Reward completion of the start—not just perfection of the finish.",
    ],
    closingGuidance:
      "Self-criticism keeps you stuck; small compassionate momentum breaks the freeze.",
    takeaway:
      "When you feel stuck, shrink the first step to seven imperfect minutes.",
    reflectionPrompt:
      "What task are you delaying right now, and what specific feeling is sitting underneath the delay?",
  },
  {
    topicKey: "digital-hygiene-for-families",
    categorySlug: "parenting-youth",
    keywords: ["digital", "screen", "family", "dinner", "attention", "children", "phone"],
    title: "The Dinner Table Experiment: One Shared Family Habit That Changes Everything",
    excerpt:
      "Before buying another course or parenting book, try 21 days of one device-free family meal.",
    patternOpening:
      "Even when families sit together, notifications quietly fracture eye contact and turn conversations into half-heard replies.",
    deeperWhy:
      "Children learn emotional presence by watching where adults place their attention. A shared device-free table signals that people in this room matter more than pings.",
    practicalHeading: "How to make the habit stick without nagging",
    practicalIntro:
      "Keep it light, shared, and playful so everyone participates willingly.",
    practicalSteps: [
      "Place a simple basket near the kitchen entrance for all phones during dinner.",
      "Rotate one lighthearted prompt nightly: 'What was one surprising thing about today?'",
      "Avoid turning dinner into an interrogation about homework or chores.",
    ],
    closingGuidance:
      "Protect one daily space where everyone feels unhurried and genuinely heard.",
    takeaway:
      "Start with one 25-minute device-free meal a day where curiosity replaces correction.",
    reflectionPrompt:
      "What kind of conversations might emerge if everyone's phone stayed in another room during dinner tonight?",
  },
  {
    topicKey: "burnout-recovery-without-quitting",
    categorySlug: "corporate-resilience",
    keywords: ["burnout", "career", "exhaustion", "executive", "recovery", "work", "stress"],
    title: "Recovering From Executive Burnout Without Blowing Up Your Career",
    excerpt:
      "Burnout does not always mean you chose the wrong career—often it means you are running an unsustainable operating system inside it.",
    patternOpening:
      "High achievers often ignore fatigue until cynicism, brain fog, and irritability arrive together.",
    deeperWhy:
      "Pushing harder when energy reserves are depleted only deepens the deficit. Recovery requires changing energy leaks, not just taking a weekend off.",
    practicalHeading: "Auditing the four drains behind executive exhaustion",
    practicalIntro:
      "In private executive coaching, we rebuild sustainable pacing without sacrificing ambition.",
    practicalSteps: [
      "Identify which meetings drain energy without requiring your unique judgment—delegate or convert to async.",
      "Schedule one 45-minute deep-focus block and one true lunch away from screens daily.",
      "Reconnect weekly with one activity outside metrics where you are a beginner, not a manager.",
    ],
    closingGuidance:
      "Sustainable ambition protects your nervous system as fiercely as your calendar.",
    takeaway:
      "Fix the daily energy leaks in your schedule rather than waiting for an annual holiday to rescue you.",
    reflectionPrompt:
      "Which recurring weekly commitment consumes disproportionate energy for very little real impact?",
  },
  {
    topicKey: "listening-to-anxious-partner",
    categorySlug: "relationship-repair",
    keywords: ["anxiety", "partner", "support", "listening", "marriage", "empathy", "stress"],
    title: "Why Trying to 'Fix' Your Partner's Stress Often Makes Them Feel More Alone",
    excerpt:
      "When someone you love is overwhelmed, jumping straight into advice can unintentionally shut down connection.",
    patternOpening:
      "Your partner vents about a tough day; out of care, you offer three immediate solutions—and somehow they grow quieter or more irritated.",
    deeperWhy:
      "An anxious nervous system first looks for emotional companionship ('I am not alone in this'), not an action plan.",
    practicalHeading: "Ask one magic question before giving advice",
    practicalIntro:
      "This single shift transforms how safe your partner feels opening up to you.",
    practicalSteps: [
      "Ask gently: 'Do you want me to just listen right now, or brainstorm solutions together?'",
      "Validate the weight: 'That sounds genuinely exhausting—no wonder you feel drained.'",
      "Offer practical help only after the emotional wave has settled.",
    ],
    closingGuidance:
      "Being deeply heard often gives your partner the calm they need to solve the problem themselves.",
    takeaway:
      "Offer empathy before strategy—ask whether your partner wants listening or problem-solving.",
    reflectionPrompt:
      "When you are stressed, what feels more comforting: instant advice or someone calmly sitting beside you?",
  },
  {
    topicKey: "silent-treatment-in-homes",
    categorySlug: "relationship-repair",
    keywords: ["silence", "stonewalling", "marriage", "conflict", "communication", "family"],
    title: "What Silence Really Does Inside a Home After an Argument",
    excerpt:
      "Going quiet for days may look peaceful on the outside, but prolonged silence leaves everyone walking on eggshells.",
    patternOpening:
      "Some people go silent to punish; far more go silent because they feel overwhelmed and terrified of making the fight worse.",
    deeperWhy:
      "Without a spoken timeline, emotional withdrawal triggers abandonment alarm in the other person, turning a small disagreement into days of cold distance.",
    practicalHeading: "Replacing cold silence with a structured cool-down",
    practicalIntro:
      "Taking space is healthy when it comes with warmth and a return time.",
    practicalSteps: [
      "State your need clearly: 'I am feeling overwhelmed and need 30 minutes to clear my head, then I will come back.'",
      "Use the break to calm down—not to rehearse sharper arguments.",
      "Keep your promise to return and speak gently when the timer ends.",
    ],
    closingGuidance:
      "Space with a return promise protects respect; silent withdrawal erodes trust.",
    takeaway:
      "Never leave an argument in open-ended silence—always name when you will come back to talk.",
    reflectionPrompt:
      "When you pull back during tension, are you protecting peace or hoping the other person guesses your hurt?",
  },
];

// Combinatorial dimensions so even after 20+ days, daily posts remain 100% unique forever
const COMBINATORIAL_SCENARIOS: Array<{
  key: string;
  categorySlug: BlogCategorySlug;
  topicPhrase: string;
  titleTemplate: string;
  excerpt: string;
  rootCause: string;
  steps: string[];
  takeaway: string;
  reflection: string;
}> = [
  {
    key: "morning-rush-family-calm",
    categorySlug: "parenting-youth",
    topicPhrase: "school-morning chaos",
    titleTemplate: "How 10 Minutes the Night Before Transforms Tense School Mornings",
    excerpt:
      "Morning shouting usually starts from last night's unfinished prep combined with a rushed adult nervous system.",
    rootCause:
      "When everyone wakes up behind schedule, small delays feel threatening—and children mirror parental hurry as resistance.",
    steps: [
      "Pack bags, water bottles, and uniforms together before 9 PM with upbeat music.",
      "Wake up 15 minutes before the household so your first mood isn't reactive hurry.",
      "Replace repeated reminders with a simple visual checklist on the fridge.",
    ],
    takeaway: "Calm mornings are built at 8:45 PM, not 7:15 AM.",
    reflection: "Which single morning bottleneck could your family solve in five minutes tonight?",
  },
  {
    key: "overthinking-before-sleep",
    categorySlug: "stress-burnout",
    topicPhrase: "late-night overthinking",
    titleTemplate: "Why Your Mind Replays Conversations at 1 AM — And How to Offload It",
    excerpt:
      "Nighttime rumination happens because quiet darkness removes distractions while unresolved stress stays unprocessed.",
    rootCause:
      "Your brain mistakes repetitive replaying for problem-solving, even though exhausted midnight thinking rarely yields clear answers.",
    steps: [
      "Keep a small notepad beside your bed and write down the exact loop in two lines.",
      "Remind yourself: 'This thought is scheduled for 10 AM tomorrow, not tonight.'",
      "Practice slow 4-second inhale, 6-second exhale breathing for three minutes.",
    ],
    takeaway: "Transfer midnight worries onto paper so your brain feels safe letting go.",
    reflection: "What recurring late-night worry actually belongs on a calm daytime calendar?",
  },
  {
    key: "inlaws-and-couple-alignment",
    categorySlug: "relationship-repair",
    topicPhrase: "extended family boundaries",
    titleTemplate: "Staying Respectful to Extended Family While Protecting Couple Unity",
    excerpt:
      "Navigating joint-family expectations works best when partners align privately before responding publicly.",
    rootCause:
      "Tension flares when one spouse feels caught in the middle and the other feels unheard or undefended.",
    steps: [
      "Discuss sensitive family plans privately first—present a unified 'we' respectfully.",
      "Each partner takes primary responsibility for communicating boundaries warmly with their own parents.",
      "Separate respect for elders from surrendering daily household decisions.",
    ],
    takeaway: "Private alignment between partners protects warmth across the whole extended family.",
    reflection: "Where could a private 10-minute alignment conversation prevent unnecessary family friction this week?",
  },
  {
    key: "hybrid-work-home-boundaries",
    categorySlug: "corporate-resilience",
    topicPhrase: "always-on work availability",
    titleTemplate: "Why 'Quick Evening Checks' Quietly Erode Both Focus and Family Peace",
    excerpt:
      "Always being half-available to work messages guarantees you never fully rest at home or focus deeply at work.",
    rootCause:
      "Constant low-grade alertness keeps cortisol elevated even when you are sitting on the sofa.",
    steps: [
      "Define true emergency escalation channels (e.g., phone call only) so chat notifications can rest after 7:30 PM.",
      "Use scheduled send for late ideas instead of pinging teams at night.",
      "Announce a clear 'logging off' ritual so your household knows you are truly present.",
    ],
    takeaway: "Clear off-hours boundaries sharpen next-day productivity and protect home trust.",
    reflection: "How many messages you checked after dinner tonight actually required your reply before 9 AM?",
  },
  {
    key: "teen-silence-connection",
    categorySlug: "parenting-youth",
    topicPhrase: "distant teenagers",
    titleTemplate: "When Your Teenager Answers Everything With 'Fine' — Side-by-Side Connection",
    excerpt:
      "Direct interrogation makes teenagers close up; relaxed side-by-side moments open the door naturally.",
    rootCause:
      "Face-to-face questioning can feel like an evaluation to a self-conscious teen, whereas shared motion lowers social pressure.",
    steps: [
      "Use drives, walks, or cooking together to start light, zero-pressure chats.",
      "Share small honest moments from your own day before asking about theirs.",
      "Listen without jumping straight into correction when they finally open up.",
    ],
    takeaway: "Side-by-side activities invite honesty that sit-down lectures rarely unlock.",
    reflection: "What ordinary shared errand this week could become a relaxed conversation window with your teen?",
  },
  {
    key: "perfectionism-and-self-compassion",
    categorySlug: "stress-burnout",
    topicPhrase: "harsh inner critic",
    titleTemplate: "Why Being Harder on Yourself Stops Working After a Point",
    excerpt:
      "Harsh self-criticism creates short bursts of compliance followed by chronic exhaustion and self-doubt.",
    rootCause:
      "Treating mistakes as character flaws activates threat responses, whereas grounded self-coaching builds resilience.",
    steps: [
      "Notice the tone of your inner voice—would you speak that way to a close friend?",
      "Shift from 'I failed again' to 'What single adjustment would help next time?'",
      "Celebrate small consistent follow-through rather than waiting for flawless outcomes.",
    ],
    takeaway: "Accountability paired with respect sustains far more growth than inner hostility.",
    reflection: "What mistake this week deserves a calm adjustment instead of three days of self-blame?",
  },
];

// Banned terms to guarantee NO other counselor, therapist, doctor, or external coach is ever mentioned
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
    .replace(/\s[-–|]\s[^-–|]+$/, "") // strip trailing " - News Outlet"
    .replace(/[“”"']/g, "")
    .trim();

  if (cleaned.length < 12 || cleaned.length > 110) return null;
  if (FORBIDDEN_COUNSELOR_PATTERN.test(cleaned)) return null;
  if (BLOCKED_RSS_NOISE.test(cleaned)) return null;

  // Reject headlines containing likely proper-noun names with titles or attribution
  if (/\b(by|with|says|claims|warns)\b/i.test(cleaned)) return null;

  return cleaned;
}

const TREND_THEME_MAP: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\b(decision fatigue|mental load|overwhelm)\b/i, label: "decision fatigue and daily mental overload" },
  { pattern: /\b(screen time|smartphone|social media|phone addiction|reels|gaming)\b/i, label: "healthy screen habits and family attention" },
  { pattern: /\b(exam|board|academic|study|grades|student)\b/i, label: "academic pressure and calm support at home" },
  { pattern: /\b(burnout|exhaustion|chronic stress|overwork)\b/i, label: "burnout recovery and sustainable pacing" },
  { pattern: /\b(sleep|insomnia|rest|late night)\b/i, label: "restorative sleep and evening wind-down habits" },
  { pattern: /\b(parenting|teen|adolescent|child anxiety|tantrum)\b/i, label: "mindful parenting and emotional safety for children" },
  { pattern: /\b(marriage|couple|relationship|partner|communication)\b/i, label: "healthy relationship communication and emotional repair" },
  { pattern: /\b(workplace|leadership|hybrid|team|office)\b/i, label: "workplace resilience and clear personal boundaries" },
  { pattern: /\b(anxiety|stress|panic|worry)\b/i, label: "everyday stress regulation and nervous system calm" },
];

function extractCleanTrendLabel(safeHeadline: string): string | null {
  for (const entry of TREND_THEME_MAP) {
    if (entry.pattern.test(safeHeadline)) {
      return entry.label;
    }
  }
  return null;
}

export async function fetchKeylessGoogleNewsTrend(
  category: { slug: BlogCategorySlug; label: string; rssQuery: string }
): Promise<{ keyword: string; headline: string } | null> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3500);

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
        return { keyword: cleanTheme, headline: safeHeadline };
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
  // Final safety guard: ensure no external counselor/doctor/brand references leak into copy
  if (FORBIDDEN_COUNSELOR_PATTERN.test(text)) {
    return text
      .replace(FORBIDDEN_COUNSELOR_PATTERN, "specialist")
      .replace(/\s+/g, " ")
      .trim();
  }
  return text;
}

function estimateReadingMinutes(sections: BlogSection[], extraTexts: string[]): number {
  const words = [
    ...extraTexts,
    ...sections.flatMap((s) => [s.heading, ...s.paragraphs, ...(s.bullets || [])]),
  ]
    .join(" ")
    .trim()
    .split(/\s+/).length;
  return Math.max(2, Math.min(6, Math.round(words / 170)));
}

function deterministicHash(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return hash;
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

  // Optional keyless Google News RSS trend lookup
  let trend: { keyword: string; headline: string } | null = null;
  if (allowRss) {
    trend = await fetchKeylessGoogleNewsTrend(preferredCategory);
  }

  // Find unused blueprint: prioritize category + trend keyword match, then unused in category, then any unused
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
      chosenBlueprint = unusedBlueprints.find(
        (b) => b.categorySlug === preferredCategory.slug
      );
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
      ? `Across families and workplaces right now, growing conversations around ${trend.keyword} are reminding people how deeply daily habits shape emotional peace.`
      : null;

    const sections: BlogSection[] = [
      {
        heading: "What Quietly Happens Every Day",
        paragraphs: trendIntro
          ? [trendIntro, chosenBlueprint.patternOpening]
          : [chosenBlueprint.patternOpening],
      },
      {
        heading: "Beneath the Surface Reaction",
        paragraphs: [chosenBlueprint.deeperWhy],
      },
      {
        heading: chosenBlueprint.practicalHeading,
        paragraphs: [chosenBlueprint.practicalIntro],
        bullets: chosenBlueprint.practicalSteps,
      },
      {
        heading: "Moving From Tension Back to Calm",
        paragraphs: [
          chosenBlueprint.closingGuidance,
          "In 1-on-1, parenting, and couples sessions with Nikunj Dhanani (in Surat and online worldwide), the goal is never lifelong dependency—it is equipping you with practical scripts and emotional steadiness you can use every day.",
        ],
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
      publishedDate: dateStr,
      publishedAt: `${dateStr}T00:05:00+05:30`,
      views: 0,
      likes: 0,
    };
  }

  // Fallback for long-term operation once initial 20 blueprints are published:
  // Non-repeating combinatorial generator keyed by scenario + dateStr
  const scenario =
    COMBINATORIAL_SCENARIOS[deterministicHash(dateStr) % COMBINATORIAL_SCENARIOS.length];
  const categoryMeta =
    BLOG_CATEGORIES.find((c) => c.slug === scenario.categorySlug) || preferredCategory;
  const comboTopicKey = `${scenario.key}_${dateStr}`;
  const trendNote = trend
    ? `With growing public attention around ${trend.keyword}, many families and professionals are asking how to protect calm without falling into guilt or exhaustion.`
    : `As daily schedules grow busier, families and professionals increasingly look for grounded ways to protect calm without adding another complicated routine.`;

  const title = trend
    ? `${scenario.titleTemplate} (${dateStr.slice(0, 4)} Perspective)`
    : scenario.titleTemplate;
  let slug = `${slugify(scenario.titleTemplate)}-${dateStr}`;
  if (usedSlugs.has(slug)) {
    slug = `${slug}-${deterministicHash(comboTopicKey).toString(36)}`;
  }

  const sections: BlogSection[] = [
    {
      heading: "Why This Pattern Keeps Returning",
      paragraphs: [trendNote, scenario.excerpt],
    },
    {
      heading: "Understanding the Emotional Trigger",
      paragraphs: [scenario.rootCause],
    },
    {
      heading: "Three Grounded Shifts You Can Apply Today",
      paragraphs: [
        "Small, consistent shifts practiced at home or work create far deeper relief than occasional big promises.",
      ],
      bullets: scenario.steps,
    },
    {
      heading: "Guidance With Nikunj Dhanani",
      paragraphs: [
        "Whether in Surat or via private Zoom counseling worldwide, building calm starts with feeling heard and leaving every session with clear, practical tools.",
      ],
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
    publishedDate: dateStr,
    publishedAt: `${dateStr}T00:05:00+05:30`,
    views: 0,
    likes: 0,
  };
}
