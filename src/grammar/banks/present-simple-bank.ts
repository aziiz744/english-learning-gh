import type { GeneratorBank } from "../gen-core";

// ════════════════════════════════════════════════════════════════
//  بنك كلمات قاعدة «المضارع البسيط» (مع I / you / we / they فقط —
//  he / she / it + s لها قاعدة مستقلة بعدها مباشرة)
//  كل فعل معه تصريفه العربي لكل فاعل (أشرب · تشرب · نشرب · يشربون)،
//  ومفعولات وأوقات تناسبه فقط (لا «أسكن في الرياض كل صباح»).
//  المفعول العام بالعربي معرّف (أشرب القهوة) وبالإنجليزي بدون the (I drink coffee).
// ════════════════════════════════════════════════════════════════

export type PrPerson = "i" | "you" | "we" | "they";
export interface PrVerb {
  en: string; s: string; ing: string;
  ar: Record<PrPerson, string>;
  objs: { en: string; ar: string; the?: string }[];   // the: الخطأ «I drink the coffee»
  times: string[];                                      // مفاتيح من times (فارغة = بلا وقت)
}
export interface PrSubject { en: string; ar: string; p: PrPerson }
export interface PresentData {
  verbs: PrVerb[];
  subjects: PrSubject[];
  times: Record<string, { en: string; ar: string }>;
  advs: { en: string; ar: string }[];
  scope?: "basic" | "negq" | "all";
  force?: string;
}

const V = (en: string, s: string, ing: string, ar: [string, string, string, string],
  objs: PrVerb["objs"], times: string[] = []): PrVerb =>
  ({ en, s, ing, ar: { i: ar[0], you: ar[1], we: ar[2], they: ar[3] }, objs, times });
const O = (en: string, ar: string, generic = true) => ({ en, ar, the: generic ? `the ${en}` : undefined });

export const PRESENT_DATA: PresentData = {
  subjects: [
    { en: "I", ar: "أنا", p: "i" },
    { en: "You", ar: "أنت", p: "you" },
    { en: "We", ar: "نحن", p: "we" },
    { en: "They", ar: "هم", p: "they" },
    { en: "My friends", ar: "أصدقائي", p: "they" },
    { en: "The students", ar: "الطلاب", p: "they" },
    { en: "My brothers", ar: "إخوتي", p: "they" },
  ],
  times: {
    day: { en: "every day", ar: "كل يوم" },
    morning: { en: "every morning", ar: "كل صباح" },
    evening: { en: "every evening", ar: "كل مساء" },
    week: { en: "every week", ar: "كل أسبوع" },
    friday: { en: "on Fridays", ar: "يوم الجمعة" },
    night: { en: "at night", ar: "في الليل" },
  },
  advs: [
    { en: "always", ar: "دائماً" }, { en: "usually", ar: "عادةً" },
    { en: "often", ar: "غالباً" }, { en: "sometimes", ar: "أحياناً" },
  ],
  verbs: [
    V("drink", "drinks", "drinking", ["أشرب", "تشرب", "نشرب", "يشربون"],
      [O("tea", "الشاي"), O("coffee", "القهوة"), O("water", "الماء"), O("milk", "الحليب")], ["day", "morning", "night"]),
    V("eat", "eats", "eating", ["آكل", "تأكل", "نأكل", "يأكلون"],
      [O("rice", "الأرز"), O("bread", "الخبز"), O("fish", "السمك"), O("dates", "التمر")], ["day", "friday"]),
    V("play", "plays", "playing", ["ألعب", "تلعب", "نلعب", "يلعبون"],
      [O("football", "كرة القدم"), O("tennis", "التنس"), O("chess", "الشطرنج")], ["week", "friday", "evening"]),
    V("like", "likes", "liking", ["أحب", "تحب", "نحب", "يحبون"],
      [O("tea", "الشاي"), O("coffee", "القهوة"), O("football", "كرة القدم"), O("cats", "القطط")]),
    V("live", "lives", "living", ["أسكن", "تسكن", "نسكن", "يسكنون"],
      [O("in Riyadh", "في الرياض", false), O("in Jeddah", "في جدة", false), O("in a big house", "في بيت كبير", false)]),
    V("work", "works", "working", ["أعمل", "تعمل", "نعمل", "يعملون"],
      [O("in a bank", "في بنك", false), O("in a hospital", "في مستشفى", false), O("at home", "في البيت", false)], ["day"]),
    V("study", "studies", "studying", ["أدرس", "تدرس", "ندرس", "يدرسون"],
      [O("English", "الإنجليزية", false), O("math", "الرياضيات"), O("science", "العلوم")], ["day", "night", "evening"]),
    V("speak", "speaks", "speaking", ["أتكلم", "تتكلم", "نتكلم", "يتكلمون"],
      [O("Arabic", "العربية", false), O("English", "الإنجليزية", false)]),
    V("read", "reads", "reading", ["أقرأ", "تقرأ", "نقرأ", "يقرؤون"],
      [O("books", "الكتب"), O("the newspaper", "الجريدة", false)], ["evening", "night", "morning"]),
    V("watch", "watches", "watching", ["أشاهد", "تشاهد", "نشاهد", "يشاهدون"],
      [O("TV", "التلفاز", false), O("movies", "الأفلام"), O("football", "كرة القدم")], ["evening", "night", "friday"]),
    V("go", "goes", "going", ["أذهب", "تذهب", "نذهب", "يذهبون"],
      [O("to school", "إلى المدرسة", false), O("to work", "إلى العمل", false), O("to the gym", "إلى النادي", false)], ["day", "morning"]),
    V("cook", "cooks", "cooking", ["أطبخ", "تطبخ", "نطبخ", "يطبخون"],
      [O("dinner", "العشاء"), O("rice", "الأرز"), O("fish", "السمك")], ["evening", "friday"]),
    V("wake up", "wakes up", "waking up", ["أستيقظ", "تستيقظ", "نستيقظ", "يستيقظون"],
      [O("early", "مبكراً", false), O("at six", "في السادسة", false)]),
  ],
};

/** بنك القاعدة بصيغة المولّد العامة — بيانات القاعدة في الحقل kit (قالب القواعد) */
export const presentSimpleBank: GeneratorBank = { subjects: [], adjectives: [], nouns: [], places: [], kit: { data: PRESENT_DATA } };
