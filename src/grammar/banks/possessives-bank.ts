import type { GeneratorBank } from "../gen-core";

// ════════════════════════════════════════════════════════════════
//  بنك كلمات قاعدة «صفات الملكية» my / your / his / her / its / our / their
//  بالعربي الملكية لاحقة في آخر الاسم (كتابي · كتابه · كتابها) — فكل اسم معه
//  جنسه (لتصريف الصفة: سيارته جديدة) وما يناسبه من أوصاف.
//  اللاحقة نفسها تُبنى تلقائياً: سيارة → سيارتي / سيارته / سيارتها…
// ════════════════════════════════════════════════════════════════

export interface PsAdj { en: string; ar: [string, string] }        // مذكّر / مؤنّث
export interface PsNoun { en: string; ar: string; g: "m" | "f"; preds: string[]; pl?: boolean }
export interface PsPerson { en: string; ar: string; g: "m" | "f"; name?: boolean }
export interface PsThing { en: string; ar: string; g: "m" | "f"; animal?: boolean; intro: string[]; parts: string[] }
export interface PsGroup { en: string; ar: string; g: "m" | "f"; things?: boolean; intro?: string; parts?: string[] }

export interface PossessiveData {
  adjs: Record<string, PsAdj>;
  nouns: Record<string, PsNoun>;          // ما نملكه (سيارة، اسم، باب…)
  owned: string[];                         // ما يملكه الناس (I / Ahmed / The boys)
  people: PsPerson[];
  things: PsThing[];
  groups: PsGroup[];
  names: { m: [string, string][]; f: [string, string][]; pet: [string, string][] };
  scope?: "basic" | "things" | "all";
  force?: string;
}

const A = (en: string, m: string, f: string): PsAdj => ({ en, ar: [m, f] });

export const POSSESSIVE_DATA: PossessiveData = {
  adjs: {
    new: A("new", "جديد", "جديدة"), old: A("old", "قديم", "قديمة"), red: A("red", "أحمر", "حمراء"),
    big: A("big", "كبير", "كبيرة"), small: A("small", "صغير", "صغيرة"), heavy: A("heavy", "ثقيل", "ثقيلة"),
    beautiful: A("beautiful", "جميل", "جميلة"), clean: A("clean", "نظيف", "نظيفة"), kind: A("kind", "لطيف", "لطيفة"),
    broken: A("broken", "مكسور", "مكسورة"), open: A("open", "مفتوح", "مفتوحة"), hungry: A("hungry", "جائع", "جائعة"),
    green: A("green", "أخضر", "خضراء"), tall: A("tall", "طويل", "طويلة"), black: A("black", "أسود", "سوداء"),
    here: A("here", "هنا", "هنا"),
  },
  nouns: {
    // ── يملكها الناس ──
    car: { en: "car", ar: "سيارة", g: "f", preds: ["new", "old", "red", "big", "here"] },
    book: { en: "book", ar: "كتاب", g: "m", preds: ["new", "old", "big", "here"] },
    bag: { en: "bag", ar: "حقيبة", g: "f", preds: ["heavy", "new", "big", "here"] },
    phone: { en: "phone", ar: "هاتف", g: "m", preds: ["new", "old", "here"] },
    house: { en: "house", ar: "بيت", g: "m", preds: ["big", "new", "beautiful", "old"] },
    room: { en: "room", ar: "غرفة", g: "f", preds: ["clean", "big", "small"] },
    bike: { en: "bike", ar: "دراجة", g: "f", preds: ["new", "red", "old"] },
    key: { en: "key", ar: "مفتاح", g: "m", preds: ["here"] },
    teacher: { en: "teacher", ar: "معلّم", g: "m", preds: ["kind", "here"] },
    friend: { en: "friend", ar: "صديق", g: "m", preds: ["kind", "here"] },
    school: { en: "school", ar: "مدرسة", g: "f", preds: ["big", "new", "beautiful"] },
    pen: { en: "pen", ar: "قلم", g: "m", preds: ["red", "new", "here"] },
    watch: { en: "watch", ar: "ساعة", g: "f", preds: ["new", "old", "beautiful"] },
    // ── أجزاء الأشياء والحيوانات (its) ──
    door: { en: "door", ar: "باب", g: "m", preds: ["open", "broken", "red"] },
    color: { en: "color", ar: "لون", g: "m", preds: ["red", "green", "black"] },
    kitchen: { en: "kitchen", ar: "مطبخ", g: "m", preds: ["clean", "big", "small"] },
    garden: { en: "garden", ar: "حديقة", g: "f", preds: ["big", "beautiful"] },
    screen: { en: "screen", ar: "شاشة", g: "f", preds: ["big", "small", "broken", "clean"] },
    cover: { en: "cover", ar: "غلاف", g: "m", preds: ["red", "green", "old"] },
    food: { en: "food", ar: "طعام", g: "m", preds: ["here"] },
    name: { en: "name", ar: "اسم", g: "m", preds: [] },          // الخبر اسم علم: His name is Ali.
    // ── أجزاء جمع الأشياء (their) — جمع غير العاقل: صفته مفردة مؤنّثة ──
    leaves: { en: "leaves", ar: "أوراق", g: "f", preds: ["green"], pl: true },
    doors: { en: "doors", ar: "أبواب", g: "f", preds: ["open", "red", "broken"], pl: true },
    gardens: { en: "gardens", ar: "حدائق", g: "f", preds: ["big", "beautiful"], pl: true },
    covers: { en: "covers", ar: "أغلفة", g: "f", preds: ["red", "green", "old"], pl: true },
  },
  owned: ["car", "book", "bag", "phone", "house", "room", "bike", "key", "teacher", "friend", "school", "pen", "watch", "name"],
  people: [
    { en: "Ahmed", ar: "أحمد", g: "m", name: true }, { en: "Khalid", ar: "خالد", g: "m", name: true },
    { en: "my father", ar: "أبي", g: "m" }, { en: "my brother", ar: "أخي", g: "m" },
    { en: "the boy", ar: "الولد", g: "m" }, { en: "my uncle", ar: "عمّي", g: "m" },
    { en: "Sara", ar: "سارة", g: "f", name: true }, { en: "Noura", ar: "نورة", g: "f", name: true },
    { en: "my mother", ar: "أمي", g: "f" }, { en: "my sister", ar: "أختي", g: "f" },
    { en: "the girl", ar: "البنت", g: "f" }, { en: "my aunt", ar: "عمّتي", g: "f" },
  ],
  things: [
    { en: "car", ar: "السيارة", g: "f", intro: ["old", "new", "big"], parts: ["door", "color"] },
    { en: "house", ar: "البيت", g: "m", intro: ["big", "old", "new"], parts: ["door", "kitchen", "garden"] },
    { en: "phone", ar: "الهاتف", g: "m", intro: ["new", "old"], parts: ["screen"] },
    { en: "book", ar: "الكتاب", g: "m", intro: ["old", "new"], parts: ["cover"] },
    { en: "school", ar: "المدرسة", g: "f", intro: ["big", "new"], parts: ["garden", "door"] },
    { en: "cat", ar: "القطة", g: "f", animal: true, intro: ["hungry", "small", "beautiful"], parts: ["food", "name"] },
    { en: "dog", ar: "الكلب", g: "m", animal: true, intro: ["hungry", "big", "small"], parts: ["food", "name"] },
    { en: "bird", ar: "الطائر", g: "m", animal: true, intro: ["small", "beautiful"], parts: ["name", "color"] },
  ],
  groups: [
    { en: "the boys", ar: "الأولاد", g: "m" }, { en: "the girls", ar: "البنات", g: "f" },
    { en: "my friends", ar: "أصدقائي", g: "m" }, { en: "the students", ar: "الطلاب", g: "m" },
    { en: "my brothers", ar: "إخوتي", g: "m" }, { en: "my sisters", ar: "أخواتي", g: "f" },
    { en: "the children", ar: "الأطفال", g: "m" },
    // جمع أشياء: بالعربي «أوراقها» بـ«ها» — والإنجليزي their
    { en: "the trees", ar: "الأشجار", g: "f", things: true, intro: "tall", parts: ["leaves"] },
    { en: "the cars", ar: "السيارات", g: "f", things: true, intro: "old", parts: ["doors"] },
    { en: "the houses", ar: "البيوت", g: "f", things: true, intro: "big", parts: ["doors", "gardens"] },
    { en: "the books", ar: "الكتب", g: "f", things: true, intro: "old", parts: ["covers"] },
  ],
  names: {
    m: [["Ali", "علي"], ["Omar", "عمر"], ["Fahad", "فهد"]],
    f: [["Lama", "لمى"], ["Reem", "ريم"], ["Huda", "هدى"]],
    pet: [["Max", "ماكس"], ["Lulu", "لولو"], ["Coco", "كوكو"]],
  },
};

/** بنك القاعدة بصيغة المولّد العامة — بيانات الملكية في الحقل kit (قالب القواعد) */
export const possessivesBank: GeneratorBank = { subjects: [], adjectives: [], nouns: [], places: [], kit: { data: POSSESSIVE_DATA } };
