import type { GeneratorBank } from "../gen-core";
import { PREP_DATA } from "./prepositions-bank";

// ════════════════════════════════════════════════════════════════
//  بنك قاعدة «أدوات السؤال» — What · Where · Who
//  كل تمرين = حوار قصير: سؤال + جوابه. الجواب هو اللي يحدد الأداة:
//   • الجواب شي     (It is a pen.)        → What
//   • الجواب مكان   (It is on the table.) → Where
//   • الجواب شخص    (He is my brother.)   → Who
//  الأشياء والأشخاص المختارة كلها لها رسمة (vocab-art) — والأماكن لها مشهد (scene-art).
// ════════════════════════════════════════════════════════════════

export interface QwWord { en: string; ar: string; an?: boolean }
export interface QwPerson { en: string; ar: string; g: "m" | "f" }

export interface QwData {
  /** أشياء «What is this? — It is a pen.» */
  things: QwWord[];
  /** «What is in the bag?» — الحاوية وما يصلح داخلها */
  containers: { en: string; ar: string; fits: string[] }[];
  /** أسماء للسؤال عن الاسم ومكان الشخص */
  names: QwPerson[];
  /** أماكن الأشخاص «He is at school.» */
  places: { en: string; ar: string }[];
  /** «Where is my phone?» — الشي مع ياء الملكية بالعربي */
  mine: { en: string; ar: string; at: string }[];
  /** «Where are the keys? — They are in the bag.» */
  plurals: { en: string; ar: string; at: string[] }[];
  /** «Who is he? — He is my brother.» */
  rel: { m: QwWord[]; f: QwWord[]; pl: QwWord[] };
  /** «Who is that man?» */
  that: { en: string; ar: string; g: "m" | "f"; rel: string }[];
  /** «What are these? — They are apples.» */
  pluralThings: QwWord[];
  scope?: "words" | "mixed" | "all";
  force?: string;
}

export const QW_DATA: QwData = {
  things: [
    { en: "pen", ar: "قلم" }, { en: "book", ar: "كتاب" }, { en: "bag", ar: "حقيبة" }, { en: "key", ar: "مفتاح" },
    { en: "phone", ar: "هاتف" }, { en: "watch", ar: "ساعة" }, { en: "cup", ar: "كوب" }, { en: "ball", ar: "كرة" },
    { en: "box", ar: "صندوق" }, { en: "chair", ar: "كرسي" }, { en: "computer", ar: "حاسوب" }, { en: "dictionary", ar: "قاموس" },
    { en: "apple", ar: "تفاحة", an: true }, { en: "egg", ar: "بيضة", an: true }, { en: "umbrella", ar: "مظلة", an: true },
    { en: "eraser", ar: "ممحاة", an: true }, { en: "envelope", ar: "ظرف", an: true },
  ],
  containers: [
    { en: "bag", ar: "الحقيبة", fits: ["book", "pen", "phone", "key", "apple", "watch", "dictionary", "eraser"] },
    { en: "box", ar: "الصندوق", fits: ["ball", "cup", "watch", "key", "phone", "book"] },
  ],
  names: [
    { en: "Ali", ar: "علي", g: "m" }, { en: "Omar", ar: "عمر", g: "m" }, { en: "Khalid", ar: "خالد", g: "m" }, { en: "Fahad", ar: "فهد", g: "m" },
    { en: "Sara", ar: "سارة", g: "f" }, { en: "Reem", ar: "ريم", g: "f" }, { en: "Mona", ar: "منى", g: "f" }, { en: "Huda", ar: "هدى", g: "f" },
  ],
  places: [
    { en: "at school", ar: "في المدرسة" }, { en: "at home", ar: "في البيت" }, { en: "at work", ar: "في العمل" },
    { en: "in the kitchen", ar: "في المطبخ" }, { en: "in the garden", ar: "في الحديقة" }, { en: "in the car", ar: "في السيارة" },
  ],
  mine: [
    { en: "phone", ar: "هاتفي", at: "on the table" }, { en: "bag", ar: "حقيبتي", at: "under the chair" },
    { en: "pen", ar: "قلمي", at: "in the bag" }, { en: "key", ar: "مفتاحي", at: "in the car" },
    { en: "book", ar: "كتابي", at: "on the bed" }, { en: "watch", ar: "ساعتي", at: "on the table" },
    { en: "cup", ar: "كوبي", at: "in the kitchen" },
  ],
  plurals: [
    { en: "keys", ar: "المفاتيح", at: ["in the bag", "on the table"] },
    { en: "books", ar: "الكتب", at: ["on the table", "in the box"] },
    { en: "shoes", ar: "الأحذية", at: ["under the bed", "next to the door"] },
    { en: "children", ar: "الأطفال", at: ["in the garden", "at school"] },
    { en: "cats", ar: "القطط", at: ["on the sofa", "under the table"] },
  ],
  rel: {
    m: [{ en: "brother", ar: "أخي" }, { en: "teacher", ar: "معلّمي" }, { en: "friend", ar: "صديقي" }, { en: "father", ar: "أبي" }],
    f: [{ en: "sister", ar: "أختي" }, { en: "teacher", ar: "معلّمتي" }, { en: "friend", ar: "صديقتي" }, { en: "mother", ar: "أمي" }],
    pl: [{ en: "friends", ar: "أصدقائي" }, { en: "brothers", ar: "إخوتي" }, { en: "students", ar: "طلابي" }],
  },
  that: [
    { en: "man", ar: "من ذلك الرجل؟", g: "m", rel: "teacher" }, { en: "woman", ar: "من تلك المرأة؟", g: "f", rel: "teacher" },
    { en: "boy", ar: "من ذلك الولد؟", g: "m", rel: "brother" }, { en: "girl", ar: "من تلك البنت؟", g: "f", rel: "sister" },
  ],
  pluralThings: [
    { en: "apples", ar: "تفاح" }, { en: "keys", ar: "مفاتيح" }, { en: "books", ar: "كتب" }, { en: "pens", ar: "أقلام" }, { en: "eggs", ar: "بيض" },
  ],
};

/** المشاهد المرسومة لأسئلة Where (نفس بيانات حروف المكان) */
export const QW_SCENES = PREP_DATA;

export const questionWordsBank: GeneratorBank = { subjects: [], adjectives: [], nouns: [], places: [], kit: { data: QW_DATA } };
