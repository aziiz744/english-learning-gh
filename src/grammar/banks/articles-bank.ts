import type { GeneratorBank } from "../gen-core";

// ════════════════════════════════════════════════════════════════
//  بنك كلمات قاعدة «أداة النكرة a / an»
//  كل كلمة معها: جنسها في العربي (هذا/هذه)، جمعها، وهل تبدأ بصوت متحرّك.
//  «الصوت لا الحرف»: hour / honest (h صامتة) → an ، university / uniform / useful (يو) → a
//  كل الصفات مربوطة بأسماء محدّدة تناسبها (لا «تفاحة فارغة» ولا «جزيرة جديدة»).
//  الجمع العربي «للعدّ» لا اسم الجنس: هذه بصلات (لا «هذه بصل» = بصل كمادّة)
// ════════════════════════════════════════════════════════════════

export type ArtKind = "thing" | "animal";
export interface ArtNoun {
  en: string; ar: string; g: "m" | "f";
  pl: string; arPl: string;
  kind: ArtKind;
  vowel: boolean;           // يبدأ بصوت متحرّك (بالنطق، لا بالحرف)
  tricky?: string;          // شرح النطق إن كان الحرف يخدع
}
export interface ArtJob {
  en: string; ar: [string, string];          // مذكّر / مؤنّث
  pl: string; arPl: [string, string];
  vowel: boolean; onlyM?: boolean;
}
export interface ArtPersonNoun { en: string; ar: string; g: "m" | "f"; vowel: boolean }
export interface ArtAdj {
  en: string; ar: [string, string];          // مذكّر / مؤنّث
  vowel: boolean; tricky?: string;
  only: string[];           // الأسماء التي تناسبها هذه الصفة فقط
}
export interface ArtPerson { en: string; ar: string; g: "m" | "f"; be: "am" | "is"; persons: string[] }
export interface ArtGroup { en: string; ar: string; g: "m" | "f" }   // فاعل جمع (للمهن بلا a/an)

export interface ArticleData {
  nouns: ArtNoun[];
  jobs: ArtJob[];
  personNouns: ArtPersonNoun[];
  adjs: ArtAdj[];
  people: ArtPerson[];
  groups: ArtGroup[];
  timeSubjects: { en: string; ar: string }[];    // The lesson is an hour long.
  // يُضبط وقت التوليد: نطاق المرحلة ومهارة مفروضة (لاختبار الإتقان)
  scope?: "basic" | "sound" | "all";
  force?: string;
}

const N = (en: string, ar: string, g: "m" | "f", pl: string, arPl: string, kind: ArtKind = "thing", tricky?: string, vowel?: boolean): ArtNoun =>
  ({ en, ar, g, pl, arPl, kind, vowel: vowel ?? /^[aeiou]/i.test(en), tricky });

export const ARTICLE_DATA: ArticleData = {
  nouns: [
    // ── صوت ساكن → a ──
    N("book", "كتاب", "m", "books", "كتب"),
    N("pen", "قلم", "m", "pens", "أقلام"),
    N("car", "سيارة", "f", "cars", "سيارات"),
    N("bag", "حقيبة", "f", "bags", "حقائب"),
    N("phone", "هاتف", "m", "phones", "هواتف"),
    N("house", "بيت", "m", "houses", "بيوت"),
    N("table", "طاولة", "f", "tables", "طاولات"),
    N("chair", "كرسي", "m", "chairs", "كراسي"),
    N("cup", "كوب", "m", "cups", "أكواب"),
    N("banana", "موزة", "f", "bananas", "موزات"),
    N("window", "نافذة", "f", "windows", "نوافذ"),
    N("door", "باب", "m", "doors", "أبواب"),
    N("ball", "كرة", "f", "balls", "كرات"),
    N("key", "مفتاح", "m", "keys", "مفاتيح"),
    N("box", "صندوق", "m", "boxes", "صناديق"),
    N("computer", "حاسوب", "m", "computers", "حواسيب"),
    N("cat", "قطة", "f", "cats", "قطط", "animal"),
    N("dog", "كلب", "m", "dogs", "كلاب", "animal"),
    N("horse", "حصان", "m", "horses", "خيول", "animal"),
    N("bird", "طائر", "m", "birds", "طيور", "animal"),
    // ── صوت متحرّك → an ──
    N("apple", "تفاحة", "f", "apples", "تفاحات"),
    N("egg", "بيضة", "f", "eggs", "بيضات"),
    N("orange", "برتقالة", "f", "oranges", "برتقالات"),
    N("umbrella", "مظلّة", "f", "umbrellas", "مظلّات"),
    N("oven", "فرن", "m", "ovens", "أفران"),
    N("onion", "بصلة", "f", "onions", "بصلات"),
    N("island", "جزيرة", "f", "islands", "جزر"),
    N("airport", "مطار", "m", "airports", "مطارات"),
    N("office", "مكتب", "m", "offices", "مكاتب"),
    N("apartment", "شقّة", "f", "apartments", "شقق"),
    N("envelope", "ظرف", "m", "envelopes", "ظروف"),
    N("eraser", "ممحاة", "f", "erasers", "مماحٍ"),
    N("ant", "نملة", "f", "ants", "نملات", "animal"),
    N("elephant", "فيل", "m", "elephants", "فيلة", "animal"),
    N("owl", "بومة", "f", "owls", "بوم", "animal"),
    N("eagle", "نسر", "m", "eagles", "نسور", "animal"),
    N("insect", "حشرة", "f", "insects", "حشرات", "animal"),
    // ── الحرف يخدع: العبرة بالصوت ──
    N("university", "جامعة", "f", "universities", "جامعات", "thing",
      `كلمة "university" تُنطق «يونِيفِرسِتي» — أول صوت «يو» وهو ساكن، فنقول a رغم أنها تبدأ بحرف u.`, false),
    N("uniform", "زيّ مدرسي", "m", "uniforms", "أزياء مدرسية", "thing",
      `كلمة "uniform" تُنطق «يونِيفورم» — أول صوت «يو» وهو ساكن، فنقول a رغم أنها تبدأ بحرف u.`, false),
  ],
  jobs: [
    { en: "doctor", ar: ["طبيب", "طبيبة"], pl: "doctors", arPl: ["أطباء", "طبيبات"], vowel: false },
    { en: "teacher", ar: ["معلّم", "معلّمة"], pl: "teachers", arPl: ["معلّمون", "معلّمات"], vowel: false },
    { en: "student", ar: ["طالب", "طالبة"], pl: "students", arPl: ["طلاب", "طالبات"], vowel: false },
    { en: "nurse", ar: ["ممرّض", "ممرّضة"], pl: "nurses", arPl: ["ممرّضون", "ممرّضات"], vowel: false },
    { en: "pilot", ar: ["طيّار", "طيّار"], pl: "pilots", arPl: ["طيّارون", "طيّارون"], vowel: false, onlyM: true },
    { en: "driver", ar: ["سائق", "سائقة"], pl: "drivers", arPl: ["سائقون", "سائقات"], vowel: false, onlyM: true },
    { en: "farmer", ar: ["مزارع", "مزارعة"], pl: "farmers", arPl: ["مزارعون", "مزارعات"], vowel: false },
    { en: "writer", ar: ["كاتب", "كاتبة"], pl: "writers", arPl: ["كتّاب", "كاتبات"], vowel: false },
    { en: "dentist", ar: ["طبيب أسنان", "طبيبة أسنان"], pl: "dentists", arPl: ["أطباء أسنان", "طبيبات أسنان"], vowel: false },
    { en: "engineer", ar: ["مهندس", "مهندسة"], pl: "engineers", arPl: ["مهندسون", "مهندسات"], vowel: true },
    { en: "artist", ar: ["فنّان", "فنّانة"], pl: "artists", arPl: ["فنّانون", "فنّانات"], vowel: true },
    { en: "actor", ar: ["ممثّل", "ممثّل"], pl: "actors", arPl: ["ممثّلون", "ممثّلون"], vowel: true, onlyM: true },
    { en: "officer", ar: ["ضابط", "ضابط"], pl: "officers", arPl: ["ضبّاط", "ضبّاط"], vowel: true, onlyM: true },
    { en: "architect", ar: ["مهندس معماري", "مهندسة معمارية"], pl: "architects", arPl: ["مهندسون معماريون", "مهندسات معماريات"], vowel: true },
    { en: "accountant", ar: ["محاسب", "محاسبة"], pl: "accountants", arPl: ["محاسبون", "محاسبات"], vowel: true },
    { en: "astronaut", ar: ["رائد فضاء", "رائد فضاء"], pl: "astronauts", arPl: ["روّاد فضاء", "روّاد فضاء"], vowel: true, onlyM: true },
  ],
  personNouns: [
    { en: "man", ar: "رجل", g: "m", vowel: false },
    { en: "woman", ar: "امرأة", g: "f", vowel: false },
    { en: "boy", ar: "ولد", g: "m", vowel: false },
    { en: "girl", ar: "بنت", g: "f", vowel: false },
  ],
  adjs: [
    // ── صوت ساكن ──
    { en: "big", ar: ["كبير", "كبيرة"], vowel: false, only: ["car", "house", "bag", "box", "table", "ball", "apple", "egg", "elephant", "dog", "horse", "office", "airport", "apartment", "island", "umbrella", "university"] },
    { en: "small", ar: ["صغير", "صغيرة"], vowel: false, only: ["car", "house", "bag", "box", "table", "ball", "apple", "egg", "cat", "dog", "bird", "ant", "owl", "office", "apartment", "island", "key", "cup"] },
    { en: "new", ar: ["جديد", "جديدة"], vowel: false, only: ["car", "house", "bag", "phone", "pen", "book", "computer", "table", "chair", "umbrella", "office", "apartment", "airport", "oven", "key", "uniform", "university"] },
    { en: "beautiful", ar: ["جميل", "جميلة"], vowel: false, only: ["house", "car", "bird", "island", "bag", "horse"] },
    { en: "red", ar: ["أحمر", "حمراء"], vowel: false, only: ["car", "bag", "ball", "pen", "apple", "umbrella", "cup"] },
    { en: "black", ar: ["أسود", "سوداء"], vowel: false, only: ["car", "bag", "cat", "phone", "pen", "dog", "horse", "umbrella"] },
    { en: "good", ar: ["جيّد", "جيّدة"], vowel: false, only: ["doctor", "teacher", "student", "nurse", "pilot", "driver", "farmer", "writer", "dentist", "engineer", "artist", "actor", "architect", "accountant"] },
    { en: "famous", ar: ["مشهور", "مشهورة"], vowel: false, only: ["doctor", "writer", "artist", "actor", "pilot", "architect", "astronaut"] },
    { en: "busy", ar: ["مشغول", "مشغولة"], vowel: false, only: ["doctor", "nurse", "engineer", "accountant", "teacher", "dentist"] },
    { en: "kind", ar: ["لطيف", "لطيفة"], vowel: false, only: ["man", "woman", "boy", "girl", "teacher", "nurse", "doctor"] },
    { en: "happy", ar: ["سعيد", "سعيدة"], vowel: false, only: ["man", "woman", "boy", "girl"] },
    { en: "useful", ar: ["مفيد", "مفيدة"], vowel: false, only: ["book", "computer", "phone", "key", "oven"],
      tricky: `كلمة "useful" تُنطق «يوسفُل» — أول صوت «يو» ساكن، فنقول a useful.` },
    // ── صوت متحرّك ──
    { en: "old", ar: ["قديم", "قديمة"], vowel: true, only: ["car", "house", "book", "phone", "computer", "table", "chair", "door", "key", "oven", "uniform"] },
    { en: "expensive", ar: ["غالٍ", "غالية"], vowel: true, only: ["car", "phone", "computer", "bag", "house", "apartment"] },
    { en: "empty", ar: ["فارغ", "فارغة"], vowel: true, only: ["box", "cup", "bag", "apartment", "oven"] },
    { en: "orange", ar: ["برتقالي", "برتقالية"], vowel: true, only: ["bag", "car", "ball", "cup", "umbrella"] },
    { en: "important", ar: ["مهمّ", "مهمّة"], vowel: true, only: ["key", "book", "envelope"] },
    { en: "interesting", ar: ["ممتع", "ممتعة"], vowel: true, only: ["book"] },
    { en: "excellent", ar: ["ممتاز", "ممتازة"], vowel: true, only: ["doctor", "teacher", "student", "nurse", "pilot", "driver", "engineer", "artist", "actor", "architect", "accountant", "writer"] },
    { en: "honest", ar: ["أمين", "أمينة"], vowel: true, only: ["man", "woman", "boy", "girl", "driver", "accountant", "officer"],
      tricky: `كلمة "honest" تُنطق «أونِست» — الـ h صامتة وأول صوت متحرّك، فنقول an honest.` },
  ],
  people: [
    { en: "My father", ar: "أبي", g: "m", be: "is", persons: ["man"] },
    { en: "My mother", ar: "أمي", g: "f", be: "is", persons: ["woman"] },
    { en: "Ahmed", ar: "أحمد", g: "m", be: "is", persons: ["man", "boy"] },
    { en: "Sara", ar: "سارة", g: "f", be: "is", persons: ["woman", "girl"] },
    { en: "My brother", ar: "أخي", g: "m", be: "is", persons: ["boy", "man"] },
    { en: "My sister", ar: "أختي", g: "f", be: "is", persons: ["girl", "woman"] },
    { en: "Khalid", ar: "خالد", g: "m", be: "is", persons: ["man"] },
    { en: "Noura", ar: "نورة", g: "f", be: "is", persons: ["girl"] },
    { en: "My uncle", ar: "عمّي", g: "m", be: "is", persons: ["man"] },
    { en: "My aunt", ar: "عمّتي", g: "f", be: "is", persons: ["woman"] },
    { en: "He", ar: "هو", g: "m", be: "is", persons: ["man", "boy"] },
    { en: "She", ar: "هي", g: "f", be: "is", persons: ["woman", "girl"] },
    { en: "I", ar: "أنا", g: "m", be: "am", persons: [] },
  ],
  groups: [
    { en: "They", ar: "هم", g: "m" },
    { en: "We", ar: "نحن", g: "m" },
    { en: "My brothers", ar: "إخوتي", g: "m" },
    { en: "My sisters", ar: "أخواتي", g: "f" },
    { en: "The girls", ar: "البنات", g: "f" },
  ],
  timeSubjects: [
    { en: "The lesson", ar: "الدرس" },
    { en: "The movie", ar: "الفيلم" },
    { en: "The trip", ar: "الرحلة" },
    { en: "The class", ar: "الحصة" },
  ],
};

/** بنك القاعدة بصيغة المولّد العامة — بيانات a/an في الحقل kit (قالب القواعد) */
export const articlesBank: GeneratorBank = { subjects: [], adjectives: [], nouns: [], places: [], kit: { data: ARTICLE_DATA } };
