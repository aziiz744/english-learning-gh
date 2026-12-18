import type { GeneratorBank } from "../gen-core";

// ════════════════════════════════════════════════════════════════
//  بنك كلمات قاعدة «جمع الأسماء»
//  كل اسم معه كل صيغه العربية اللي تحتاجها الجمل (عشان الترجمة تكون صحيحة نحوياً):
//   • المفرد وجنسه (لتمييز العدد: ثلاثة كتب / ثلاث سيارات)
//   • الجمع (هذه كتب) · المثنى (عندي كتابان) · المفرد المنصوب بعد ١١+ (عشرون كتاباً)
//  ومعه الأخطاء الواقعية في كتابة جمعه (boxs · citys · mans · childrens…)
// ════════════════════════════════════════════════════════════════

export type PlForm = "s" | "es" | "y" | "irr";
export type PlKind = "thing" | "animal" | "human";

export interface PlNoun {
  en: string; pl: string;
  ar: string; g: "m" | "f";
  arPl: string;          // الجمع: هذه كتب
  arDual: string;        // المثنى المرفوع: عندي كتابان
  arAcc: string;         // المفرد المنصوب بعد ١١+: عشرون كتاباً
  kind: PlKind;
  form: PlForm;
  misspell: string[];    // أخطاء واقعية في كتابة الجمع (الأول هو الأشهر)
  note?: string;         // شرح خاص (الجمع الشاذ)
  own?: boolean;         // يصلح بعد «عندي» (أشياء نملكها / أطفال / أصدقاء)
  owner?: PlOwner;       // صاحب خاص بهذا الاسم (أعضاء الجسم: I have two feet)
  nums?: number[];       // الأعداد المنطقية له فقط
}

export interface PlAdj { en: string; ar: [string, string]; only: string[] }   // مذكّر / مؤنّث
export interface PlOwner { en: string; ar: string; translate: boolean }

export interface PluralData {
  nouns: PlNoun[];
  adjs: PlAdj[];
  owners: PlOwner[];
  scope?: "basic" | "forms" | "all";
  force?: string;
}

// اختصار: نبني الأخطاء الواقعية تلقائياً حسب نوع الجمع
const auto = (en: string, form: PlForm): string[] => {
  if (form === "s") return [en + "'s"];          // خطأ شائع: الفاصلة قبل s (للخيارات فقط — لا تُكتب في «صحّح»)
  if (form === "es") return /ss$/.test(en) ? [en + "'s"] : [en + "s"];   // glasss ما يكتبها أحد — الخطأ الواقعي glass's
  if (form === "y") return /[aeiou]y$/.test(en) ? [en.slice(0, -1) + "ies"] : [en + "s", en + "es"];
  return [];
};
const N = (en: string, pl: string, ar: string, g: "m" | "f", arPl: string, arDual: string, arAcc: string,
  kind: PlKind, form: PlForm, extra: Partial<PlNoun> = {}): PlNoun =>
  ({ en, pl, ar, g, arPl, arDual, arAcc, kind, form, misspell: extra.misspell ?? auto(en, form), own: kind !== "human", ...extra });

export const PLURAL_DATA: PluralData = {
  nouns: [
    // ── الجمع العادي: + s ──
    N("book", "books", "كتاب", "m", "كتب", "كتابان", "كتاباً", "thing", "s"),
    N("pen", "pens", "قلم", "m", "أقلام", "قلمان", "قلماً", "thing", "s"),
    N("car", "cars", "سيارة", "f", "سيارات", "سيارتان", "سيارةً", "thing", "s"),
    N("bag", "bags", "حقيبة", "f", "حقائب", "حقيبتان", "حقيبةً", "thing", "s"),
    N("phone", "phones", "هاتف", "m", "هواتف", "هاتفان", "هاتفاً", "thing", "s"),
    N("room", "rooms", "غرفة", "f", "غرف", "غرفتان", "غرفةً", "thing", "s"),
    N("door", "doors", "باب", "m", "أبواب", "بابان", "باباً", "thing", "s"),
    N("cat", "cats", "قطة", "f", "قطط", "قطتان", "قطةً", "animal", "s"),
    N("dog", "dogs", "كلب", "m", "كلاب", "كلبان", "كلباً", "animal", "s"),
    N("bird", "birds", "طائر", "m", "طيور", "طائران", "طائراً", "animal", "s"),
    N("friend", "friends", "صديق", "m", "أصدقاء", "صديقان", "صديقاً", "human", "s", { own: true }),
    N("student", "students", "طالب", "m", "طلاب", "طالبان", "طالباً", "human", "s"),
    N("girl", "girls", "بنت", "f", "بنات", "بنتان", "بنتاً", "human", "s"),
    // ── بعد s · x · ch · sh: + es ──
    N("box", "boxes", "صندوق", "m", "صناديق", "صندوقان", "صندوقاً", "thing", "es"),
    N("bus", "buses", "حافلة", "f", "حافلات", "حافلتان", "حافلةً", "thing", "es", { misspell: ["buss"] }),
    N("watch", "watches", "ساعة", "f", "ساعات", "ساعتان", "ساعةً", "thing", "es"),
    N("dish", "dishes", "طبق", "m", "أطباق", "طبقان", "طبقاً", "thing", "es"),
    N("glass", "glasses", "كوب", "m", "أكواب", "كوبان", "كوباً", "thing", "es"),
    N("dress", "dresses", "فستان", "m", "فساتين", "فستانان", "فستاناً", "thing", "es"),
    N("class", "classes", "فصل", "m", "فصول", "فصلان", "فصلاً", "thing", "es", { own: false }),
    N("sandwich", "sandwiches", "شطيرة", "f", "شطائر", "شطيرتان", "شطيرةً", "thing", "es"),
    N("beach", "beaches", "شاطئ", "m", "شواطئ", "شاطئان", "شاطئاً", "thing", "es", { own: false }),
    N("fox", "foxes", "ثعلب", "m", "ثعالب", "ثعلبان", "ثعلباً", "animal", "es", { own: false }),
    // ── y: ساكن + y → ies ، متحرّك + y → s ──
    N("city", "cities", "مدينة", "f", "مدن", "مدينتان", "مدينةً", "thing", "y", { own: false }),
    N("country", "countries", "دولة", "f", "دول", "دولتان", "دولةً", "thing", "y", { own: false }),
    N("story", "stories", "قصة", "f", "قصص", "قصتان", "قصةً", "thing", "y"),
    N("dictionary", "dictionaries", "قاموس", "m", "قواميس", "قاموسان", "قاموساً", "thing", "y"),
    N("baby", "babies", "رضيع", "m", "رُضّع", "رضيعان", "رضيعاً", "human", "y"),
    N("lady", "ladies", "سيدة", "f", "سيدات", "سيدتان", "سيدةً", "human", "y"),
    N("key", "keys", "مفتاح", "m", "مفاتيح", "مفتاحان", "مفتاحاً", "thing", "y"),
    N("toy", "toys", "لعبة", "f", "ألعاب", "لعبتان", "لعبةً", "thing", "y"),
    N("boy", "boys", "ولد", "m", "أولاد", "ولدان", "ولداً", "human", "y"),
    // ── الجمع الشاذ (يُحفظ) ──
    N("man", "men", "رجل", "m", "رجال", "رجلان", "رجلاً", "human", "irr",
      { misspell: ["mans", "mens"], note: `"man" جمعها شاذ: men (تتغيّر a إلى e) — ما نضيف s.` }),
    N("woman", "women", "امرأة", "f", "نساء", "امرأتان", "امرأةً", "human", "irr",
      { misspell: ["womans", "womens"], note: `"woman" جمعها شاذ: women — مثل man → men.` }),
    N("child", "children", "طفل", "m", "أطفال", "طفلان", "طفلاً", "human", "irr",
      { misspell: ["childs", "childrens"], own: true, note: `"child" جمعها شاذ: children — ما نقول childs.` }),
    N("person", "people", "شخص", "m", "أشخاص", "شخصان", "شخصاً", "human", "irr",
      { misspell: ["persons", "peoples"], note: `جمع "person" هو people — وpeople أصلاً جمع فما نضيف لها s.` }),
    N("tooth", "teeth", "سنّ", "f", "أسنان", "سنّان", "سنّاً", "thing", "irr",
      { misspell: ["tooths", "teeths"], owner: { en: "The baby has", ar: "عند الرضيع", translate: false }, nums: [2, 3, 4], note: `"tooth" جمعها شاذ: teeth (تتغيّر oo إلى ee).` }),
    N("foot", "feet", "قدم", "f", "أقدام", "قدمان", "قدماً", "thing", "irr",
      { misspell: ["foots", "feets"], owner: { en: "I have", ar: "عندي", translate: true }, nums: [2], note: `"foot" جمعها شاذ: feet (تتغيّر oo إلى ee).` }),
    N("mouse", "mice", "فأر", "m", "فئران", "فأران", "فأراً", "animal", "irr",
      { misspell: ["mouses", "mices"], note: `"mouse" جمعها شاذ: mice.` }),
    N("sheep", "sheep", "خروف", "m", "خراف", "خروفان", "خروفاً", "animal", "irr",
      { misspell: ["sheeps"], note: `"sheep" جمعها نفسها: one sheep → two sheep — بدون s.` }),
    N("knife", "knives", "سكين", "m", "سكاكين", "سكينان", "سكيناً", "thing", "irr",
      { misspell: ["knifes", "knifs"], note: `"knife" تنتهي بـ fe، فتتحوّل إلى ves: knives.` }),
    N("leaf", "leaves", "ورقة شجر", "f", "أوراق شجر", "ورقتا شجر", "ورقةَ شجر", "thing", "irr",
      { misspell: ["leafs", "leafes"], own: false, note: `"leaf" تنتهي بـ f، فتتحوّل إلى ves: leaves.` }),
    N("shelf", "shelves", "رفّ", "m", "رفوف", "رفّان", "رفّاً", "thing", "irr",
      { misspell: ["shelfs", "shelfes"], note: `"shelf" تنتهي بـ f، فتتحوّل إلى ves: shelves.` }),
  ],
  // الصفة لا تُجمع بالإنجليزي — وبالعربي صفة جمع غير العاقل مفردة مؤنّثة: «سيارات حمراء»
  adjs: [
    { en: "big", ar: ["كبير", "كبيرة"], only: ["book", "car", "bag", "room", "box", "dog", "glass", "dish", "house", "city", "shelf"] },
    { en: "small", ar: ["صغير", "صغيرة"], only: ["car", "bag", "room", "box", "cat", "dog", "bird", "glass", "dish", "key", "toy", "shelf"] },
    { en: "new", ar: ["جديد", "جديدة"], only: ["book", "pen", "car", "bag", "phone", "watch", "dress", "toy", "dictionary", "knife"] },
    { en: "old", ar: ["قديم", "قديمة"], only: ["book", "car", "phone", "door", "watch", "key", "bus", "dictionary"] },
    { en: "red", ar: ["أحمر", "حمراء"], only: ["car", "bag", "pen", "dress", "bus", "box"] },
    { en: "black", ar: ["أسود", "سوداء"], only: ["car", "bag", "cat", "dog", "phone", "watch", "dress"] },
    { en: "white", ar: ["أبيض", "بيضاء"], only: ["car", "cat", "dog", "bird", "dress", "sheep", "dish"] },
    { en: "sharp", ar: ["حادّ", "حادّة"], only: ["knife"] },
  ],
  owners: [
    { en: "I have", ar: "عندي", translate: true },
    { en: "We have", ar: "عندنا", translate: true },
    { en: "My uncle has", ar: "عند عمّي", translate: false },
    { en: "Sara has", ar: "عند سارة", translate: false },
    { en: "Ahmed has", ar: "عند أحمد", translate: false },
  ],
};

/** بنك القاعدة بصيغة المولّد العامة — بيانات الجمع في الحقل kit (قالب القواعد) */
export const pluralsBank: GeneratorBank = { subjects: [], adjectives: [], nouns: [], places: [], kit: { data: PLURAL_DATA } };
