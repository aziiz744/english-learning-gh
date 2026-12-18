import type { GeneratorBank } from "../gen-core";

// ════════════════════════════════════════════════════════════════
//  بنك كلمات قاعدة «إضافة s مع he / she / it»
//  كل فعل معه: صيغة s الصحيحة، والصيغة «الساذجة» الخاطئة (watchs · studys · gos · haves)،
//  وتصريفه العربي للمذكّر والمؤنّث والجمع (يشرب · تشرب · يشربون)،
//  ومفعولات وأوقات تناسبه، ومين يصلح يكون فاعله (ناس / حيوانات).
// ════════════════════════════════════════════════════════════════

export type T3Spell = "s" | "es" | "ies" | "irr";
export interface T3Obj { en: string; ar: string; enF?: string; arF?: string; the?: string; animal?: boolean }
export interface T3Verb {
  en: string; s: string; naive: string; spell: T3Spell;
  ar: { m: string; f: string; pl: string };
  arNeg?: { m: string; f: string };          // have: ليس لديه (لا «لا لديه»)
  objs: T3Obj[];
  times: string[];
  who: "people" | "animals" | "both";
}
export interface T3Subject { en: string; ar: string; g: "m" | "f"; pron: "he" | "she" | "it"; animal?: boolean; ask?: boolean }
export interface T3Plural { en: string; ar: string; be: "am" | "are" }
export interface ThirdData {
  verbs: T3Verb[];
  subjects: T3Subject[];
  plurals: T3Plural[];          // فاعلون بدون s (للمقارنة): I · You · We · They · My friends
  times: Record<string, { en: string; ar: string }>;
  scope?: "basic" | "negq" | "all";
  force?: string;
}

const O = (en: string, ar: string, opts: Partial<T3Obj> = {}): T3Obj => ({ en, ar, ...opts });
const G = (en: string, ar: string) => O(en, ar, { the: `the ${en}` });      // اسم عام: «أشرب القهوة» = drink coffee (بلا the)

export const THIRD_DATA: ThirdData = {
  times: {
    day: { en: "every day", ar: "كل يوم" }, morning: { en: "every morning", ar: "كل صباح" },
    evening: { en: "every evening", ar: "كل مساء" }, week: { en: "every week", ar: "كل أسبوع" },
    friday: { en: "on Fridays", ar: "يوم الجمعة" }, night: { en: "at night", ar: "في الليل" },
  },
  subjects: [
    { en: "He", ar: "هو", g: "m", pron: "he" },
    { en: "She", ar: "هي", g: "f", pron: "she" },
    { en: "Ahmed", ar: "أحمد", g: "m", pron: "he", ask: true },
    { en: "Sara", ar: "سارة", g: "f", pron: "she", ask: true },
    { en: "My father", ar: "أبي", g: "m", pron: "he" },
    { en: "My mother", ar: "أمي", g: "f", pron: "she" },
    { en: "My brother", ar: "أخي", g: "m", pron: "he" },
    { en: "My sister", ar: "أختي", g: "f", pron: "she" },
    { en: "Your brother", ar: "أخوك", g: "m", pron: "he", ask: true },
    { en: "Your sister", ar: "أختك", g: "f", pron: "she", ask: true },
    { en: "The cat", ar: "القطة", g: "f", pron: "it", animal: true, ask: true },
    { en: "The dog", ar: "الكلب", g: "m", pron: "it", animal: true, ask: true },
    { en: "The bird", ar: "الطائر", g: "m", pron: "it", animal: true },
  ],
  plurals: [
    { en: "I", ar: "أنا", be: "am" }, { en: "You", ar: "أنت", be: "are" }, { en: "We", ar: "نحن", be: "are" },
    { en: "They", ar: "هم", be: "are" }, { en: "My friends", ar: "أصدقائي", be: "are" }, { en: "The students", ar: "الطلاب", be: "are" },
  ],
  verbs: [
    // ── + s ──
    { en: "drink", s: "drinks", naive: "drinkes", spell: "s", ar: { m: "يشرب", f: "تشرب", pl: "يشربون" }, who: "both",
      objs: [G("tea", "الشاي"), G("coffee", "القهوة"), O("milk", "الحليب", { the: "the milk", animal: true }), O("water", "الماء", { the: "the water", animal: true })], times: ["morning", "day", "night"] },
    { en: "eat", s: "eats", naive: "eates", spell: "s", ar: { m: "يأكل", f: "تأكل", pl: "يأكلون" }, who: "both",
      objs: [G("rice", "الأرز"), O("fish", "السمك", { the: "the fish", animal: true }), G("bread", "الخبز"), O("meat", "اللحم", { the: "the meat", animal: true })], times: ["day", "friday"] },
    { en: "sleep", s: "sleeps", naive: "sleepes", spell: "s", ar: { m: "ينام", f: "تنام", pl: "ينامون" }, who: "both",
      objs: [O("early", "مبكراً", { animal: true }), O("a lot", "كثيراً", { animal: true })], times: [] },
    { en: "play", s: "plays", naive: "plaies", spell: "s", ar: { m: "يلعب", f: "تلعب", pl: "يلعبون" }, who: "both",
      objs: [G("football", "كرة القدم"), G("tennis", "التنس"), O("in the garden", "في الحديقة", { animal: true })], times: ["week", "friday", "evening"] },
    { en: "like", s: "likes", naive: "likees", spell: "s", ar: { m: "يحب", f: "تحب", pl: "يحبون" }, who: "people",
      objs: [G("tea", "الشاي"), G("football", "كرة القدم"), G("cats", "القطط")], times: [] },
    { en: "live", s: "lives", naive: "livees", spell: "s", ar: { m: "يسكن", f: "تسكن", pl: "يسكنون" }, who: "people",
      objs: [O("in Riyadh", "في الرياض"), O("in Jeddah", "في جدة"), O("in a big house", "في بيت كبير")], times: [] },
    { en: "work", s: "works", naive: "workes", spell: "s", ar: { m: "يعمل", f: "تعمل", pl: "يعملون" }, who: "people",
      objs: [O("in a bank", "في بنك"), O("in a hospital", "في مستشفى"), O("at home", "في البيت")], times: ["day"] },
    { en: "speak", s: "speaks", naive: "speakes", spell: "s", ar: { m: "يتكلم", f: "تتكلم", pl: "يتكلمون" }, who: "people",
      objs: [O("Arabic", "العربية"), O("English", "الإنجليزية")], times: [] },
    { en: "read", s: "reads", naive: "reades", spell: "s", ar: { m: "يقرأ", f: "تقرأ", pl: "يقرؤون" }, who: "people",
      objs: [G("books", "الكتب"), O("the newspaper", "الجريدة")], times: ["evening", "night", "morning"] },
    { en: "cook", s: "cooks", naive: "cookes", spell: "s", ar: { m: "يطبخ", f: "تطبخ", pl: "يطبخون" }, who: "people",
      objs: [G("dinner", "العشاء"), G("rice", "الأرز")], times: ["evening", "friday"] },
    { en: "drive", s: "drives", naive: "drivees", spell: "s", ar: { m: "يقود", f: "تقود", pl: "يقودون" }, who: "people",
      objs: [O("a big car", "سيارة كبيرة"), O("to work", "إلى العمل")], times: ["day", "morning"] },
    // ── es / ies / شاذ ──
    { en: "watch", s: "watches", naive: "watchs", spell: "es", ar: { m: "يشاهد", f: "تشاهد", pl: "يشاهدون" }, who: "people",
      objs: [O("TV", "التلفاز"), G("movies", "الأفلام"), G("football", "كرة القدم")], times: ["evening", "night", "friday"] },
    { en: "go", s: "goes", naive: "gos", spell: "es", ar: { m: "يذهب", f: "تذهب", pl: "يذهبون" }, who: "people",
      objs: [O("to school", "إلى المدرسة"), O("to work", "إلى العمل"), O("to the gym", "إلى النادي")], times: ["day", "morning"] },
    { en: "teach", s: "teaches", naive: "teachs", spell: "es", ar: { m: "يدرّس", f: "تدرّس", pl: "يدرّسون" }, who: "people",
      objs: [O("English", "الإنجليزية"), G("math", "الرياضيات"), G("science", "العلوم")], times: [] },
    { en: "wash", s: "washes", naive: "washs", spell: "es", ar: { m: "يغسل", f: "تغسل", pl: "يغسلون" }, who: "people",
      objs: [O("the car", "السيارة"), O("the dishes", "الصحون")], times: ["week", "evening", "friday"] },
    { en: "fix", s: "fixes", naive: "fixs", spell: "es", ar: { m: "يصلح", f: "تصلح", pl: "يصلحون" }, who: "people",
      objs: [G("cars", "السيارات"), G("computers", "الحواسيب")], times: [] },
    { en: "study", s: "studies", naive: "studys", spell: "ies", ar: { m: "يدرس", f: "تدرس", pl: "يدرسون" }, who: "people",
      objs: [O("English", "الإنجليزية"), G("math", "الرياضيات"), G("science", "العلوم")], times: ["day", "night", "evening"] },
    { en: "carry", s: "carries", naive: "carrys", spell: "ies", ar: { m: "يحمل", f: "تحمل", pl: "يحملون" }, who: "people",
      objs: [O("a big bag", "حقيبة كبيرة"), O("a red umbrella", "مظلّة حمراء")], times: ["day"] },
    { en: "fly", s: "flies", naive: "flys", spell: "ies", ar: { m: "يطير", f: "تطير", pl: "يطيرون" }, who: "animals",
      objs: [O("high", "عالياً", { animal: true }), O("every morning", "كل صباح", { animal: true })], times: [] },
    { en: "have", s: "has", naive: "haves", spell: "irr", ar: { m: "لديه", f: "لديها", pl: "لديهم" },
      arNeg: { m: "ليس لديه", f: "ليس لديها" }, who: "people",
      objs: [O("a car", "سيارة"), O("a big house", "بيت كبير"), O("a cat", "قطة"), O("a new phone", "هاتف جديد")], times: [] },
    { en: "do", s: "does", naive: "dos", spell: "irr", ar: { m: "يحل", f: "تحل", pl: "يحلون" }, who: "people",
      objs: [O("his homework", "واجباته", { enF: "her homework", arF: "واجباتها" })], times: ["evening", "day"] },
  ],
};

/** بنك القاعدة بصيغة المولّد العامة — بيانات القاعدة في الحقل kit (قالب القواعد) */
export const thirdPersonBank: GeneratorBank = { subjects: [], adjectives: [], nouns: [], places: [], kit: { data: THIRD_DATA } };
