import type { GeneratorBank } from "../gen-core";

// ════════════════════════════════════════════════════════════════
//  بنك كلمات قاعدة «يوجد: there is / there are»
//  كل اسم معه مفرده وجمعه ومثنّاه بالعربي (هناك كتاب · هناك كتابان · هناك ثلاثة كتب)
//  والأماكن اللي يصلح يكون فيها (لا «سرير في الحقيبة»).
//  الجمع العربي «للعدّ» لا اسم الجنس: تفاحات (لا «تفاح»).
// ════════════════════════════════════════════════════════════════

export interface ThPlace { en: string; ar: string }
export interface ThNoun {
  en: string; pl: string; ar: string; arPl: string; arDual: string; g: "m" | "f";
  places: string[];
  arColl?: string;       // اسم الجنس «بيض»: أطبع مع «بعض» والنفي (بعض البيض · لا يوجد بيض) من «بيضات»
}
export interface ThereData {
  nouns: ThNoun[];
  places: Record<string, ThPlace>;
  scope?: "basic" | "noun" | "all";
  force?: string;
}

const N = (en: string, pl: string, ar: string, arPl: string, arDual: string, g: "m" | "f", places: string[]): ThNoun =>
  ({ en, pl, ar, arPl, arDual, g, places });

export const THERE_DATA: ThereData = {
  places: {
    table: { en: "on the table", ar: "على الطاولة" },
    bag: { en: "in the bag", ar: "في الحقيبة" },
    room: { en: "in the room", ar: "في الغرفة" },
    box: { en: "in the box", ar: "في الصندوق" },
    kitchen: { en: "in the kitchen", ar: "في المطبخ" },
    garden: { en: "in the garden", ar: "في الحديقة" },
    street: { en: "in the street", ar: "في الشارع" },
    car: { en: "in the car", ar: "في السيارة" },
    classroom: { en: "in the classroom", ar: "في الفصل" },
    fridge: { en: "in the fridge", ar: "في الثلاجة" },
  },
  nouns: [
    N("book", "books", "كتاب", "كتب", "كتابان", "m", ["table", "bag", "room", "box"]),
    N("pen", "pens", "قلم", "أقلام", "قلمان", "m", ["table", "bag", "box"]),
    N("cup", "cups", "كوب", "أكواب", "كوبان", "m", ["table", "kitchen"]),
    N("key", "keys", "مفتاح", "مفاتيح", "مفتاحان", "m", ["bag", "box", "table", "car"]),
    N("bed", "beds", "سرير", "أسرّة", "سريران", "m", ["room"]),
    N("chair", "chairs", "كرسي", "كراسي", "كرسيان", "m", ["room", "kitchen", "garden", "classroom"]),
    N("window", "windows", "نافذة", "نوافذ", "نافذتان", "f", ["room", "kitchen", "classroom"]),
    N("car", "cars", "سيارة", "سيارات", "سيارتان", "f", ["street"]),
    N("tree", "trees", "شجرة", "أشجار", "شجرتان", "f", ["garden", "street"]),
    N("cat", "cats", "قطة", "قطط", "قطتان", "f", ["room", "garden", "kitchen", "car"]),
    N("dog", "dogs", "كلب", "كلاب", "كلبان", "m", ["garden", "car", "street"]),
    N("bird", "birds", "طائر", "طيور", "طائران", "m", ["garden"]),
    N("student", "students", "طالب", "طلاب", "طالبان", "m", ["classroom"]),
    { ...N("apple", "apples", "تفاحة", "تفاحات", "تفاحتان", "f", ["table", "bag", "fridge", "box"]), arColl: "تفاح" },
    { ...N("egg", "eggs", "بيضة", "بيضات", "بيضتان", "f", ["fridge", "box", "kitchen"]), arColl: "بيض" },
    { ...N("orange", "oranges", "برتقالة", "برتقالات", "برتقالتان", "f", ["table", "bag", "fridge"]), arColl: "برتقال" },
    N("umbrella", "umbrellas", "مظلّة", "مظلّات", "مظلّتان", "f", ["car", "room", "bag"]),
    N("phone", "phones", "هاتف", "هواتف", "هاتفان", "m", ["bag", "table", "car"]),
  ],
};

/** بنك القاعدة بصيغة المولّد العامة — بيانات القاعدة في الحقل kit (قالب القواعد) */
export const thereIsBank: GeneratorBank = { subjects: [], adjectives: [], nouns: [], places: [], kit: { data: THERE_DATA } };
