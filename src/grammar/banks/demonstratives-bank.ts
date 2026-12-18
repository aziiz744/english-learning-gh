import type { GeneratorBank } from "../gen-core";

// ════════════════════════════════════════════════════════════════
//  بنك كلمات قاعدة «أسماء الإشارة» this / that / these / those
//  كل اسم معه مفرده وجمعه بالعربي (هذه سيارة / هذه سيارات) وجنسه —
//  لأن «هذه» و«تلك» بالعربي تجي للمفرد المؤنّث ولجمع الأشياء معاً،
//  وهذا بالضبط اللي يلخبط العربي بين this و these.
// ════════════════════════════════════════════════════════════════

export interface DmAdj { en: string; ar: [string, string] }      // مذكّر / مؤنّث
export interface DmNoun {
  en: string; pl: string; ar: string; arPl: string; g: "m" | "f";
  human?: boolean;
  my?: [string, string];      // «كتابي» / «كتبي» (إن كانت تصلح بعد my)
  adjs: string[];
  plPred?: { en: string; ar: string };   // للناس: These boys are students → هؤلاء الأولاد طلاب
}
export interface DemonstrativeData {
  nouns: DmNoun[];
  adjs: Record<string, DmAdj>;
  scope?: "basic" | "far" | "all";
  force?: string;
}

const A = (en: string, m: string, f: string): DmAdj => ({ en, ar: [m, f] });

export const DEMONSTRATIVE_DATA: DemonstrativeData = {
  adjs: {
    new: A("new", "جديد", "جديدة"), old: A("old", "قديم", "قديمة"), big: A("big", "كبير", "كبيرة"),
    small: A("small", "صغير", "صغيرة"), red: A("red", "أحمر", "حمراء"), beautiful: A("beautiful", "جميل", "جميلة"),
    tall: A("tall", "طويل", "طويلة"), kind: A("kind", "لطيف", "لطيفة"), heavy: A("heavy", "ثقيل", "ثقيلة"),
    expensive: A("expensive", "غالٍ", "غالية"),
  },
  nouns: [
    // ── أشياء ──
    { en: "book", pl: "books", ar: "كتاب", arPl: "كتب", g: "m", my: ["كتابي", "كتبي"], adjs: ["new", "old", "big"] },
    { en: "car", pl: "cars", ar: "سيارة", arPl: "سيارات", g: "f", my: ["سيارتي", "سياراتي"], adjs: ["new", "old", "red", "expensive"] },
    { en: "bag", pl: "bags", ar: "حقيبة", arPl: "حقائب", g: "f", my: ["حقيبتي", "حقائبي"], adjs: ["heavy", "new", "red"] },
    { en: "phone", pl: "phones", ar: "هاتف", arPl: "هواتف", g: "m", my: ["هاتفي", "هواتفي"], adjs: ["new", "old", "expensive"] },
    { en: "house", pl: "houses", ar: "بيت", arPl: "بيوت", g: "m", my: ["بيتي", "بيوتي"], adjs: ["big", "old", "beautiful"] },
    { en: "pen", pl: "pens", ar: "قلم", arPl: "أقلام", g: "m", my: ["قلمي", "أقلامي"], adjs: ["red", "new"] },
    { en: "key", pl: "keys", ar: "مفتاح", arPl: "مفاتيح", g: "m", my: ["مفتاحي", "مفاتيحي"], adjs: ["small", "old"] },
    { en: "box", pl: "boxes", ar: "صندوق", arPl: "صناديق", g: "m", adjs: ["big", "heavy", "small"] },
    { en: "watch", pl: "watches", ar: "ساعة", arPl: "ساعات", g: "f", my: ["ساعتي", "ساعاتي"], adjs: ["new", "expensive", "beautiful"] },
    { en: "cup", pl: "cups", ar: "كوب", arPl: "أكواب", g: "m", adjs: ["small", "red"] },
    { en: "window", pl: "windows", ar: "نافذة", arPl: "نوافذ", g: "f", adjs: ["big", "small", "old"] },
    { en: "umbrella", pl: "umbrellas", ar: "مظلّة", arPl: "مظلّات", g: "f", my: ["مظلّتي", "مظلّاتي"], adjs: ["red", "new", "old"] },
    { en: "apple", pl: "apples", ar: "تفاحة", arPl: "تفاحات", g: "f", adjs: ["red", "big", "small"] },
    { en: "cat", pl: "cats", ar: "قطة", arPl: "قطط", g: "f", my: ["قطتي", "قططي"], adjs: ["small", "beautiful"] },
    { en: "dog", pl: "dogs", ar: "كلب", arPl: "كلاب", g: "m", my: ["كلبي", "كلابي"], adjs: ["big", "small"] },
    { en: "bird", pl: "birds", ar: "طائر", arPl: "طيور", g: "m", adjs: ["small", "beautiful"] },
    { en: "horse", pl: "horses", ar: "حصان", arPl: "خيول", g: "m", adjs: ["big", "beautiful"] },
    // ── ناس ──
    { en: "boy", pl: "boys", ar: "ولد", arPl: "أولاد", g: "m", human: true, adjs: ["tall", "kind"], plPred: { en: "students", ar: "طلاب" } },
    { en: "girl", pl: "girls", ar: "بنت", arPl: "بنات", g: "f", human: true, adjs: ["tall", "kind"], plPred: { en: "students", ar: "طالبات" } },
    { en: "man", pl: "men", ar: "رجل", arPl: "رجال", g: "m", human: true, adjs: ["tall", "kind"], plPred: { en: "teachers", ar: "معلّمون" } },
    { en: "woman", pl: "women", ar: "امرأة", arPl: "نساء", g: "f", human: true, adjs: ["tall", "kind"], plPred: { en: "teachers", ar: "معلّمات" } },
    { en: "brother", pl: "brothers", ar: "أخ", arPl: "إخوة", g: "m", human: true, my: ["أخي", "إخوتي"], adjs: [] },
    { en: "sister", pl: "sisters", ar: "أخت", arPl: "أخوات", g: "f", human: true, my: ["أختي", "أخواتي"], adjs: [] },
    { en: "friend", pl: "friends", ar: "صديق", arPl: "أصدقاء", g: "m", human: true, my: ["صديقي", "أصدقائي"], adjs: [] },
    { en: "student", pl: "students", ar: "طالب", arPl: "طلاب", g: "m", human: true, adjs: [] },
  ],
};

/** بنك القاعدة بصيغة المولّد العامة — بيانات الإشارة في الحقل kit (قالب القواعد) */
export const demonstrativesBank: GeneratorBank = { subjects: [], adjectives: [], nouns: [], places: [], kit: { data: DEMONSTRATIVE_DATA } };
