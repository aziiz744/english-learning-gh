import type { GeneratorBank } from "../gen-core";

// ════════════════════════════════════════════════════════════════
//  بنك كلمات قاعدة «can / can't» (القدرة)
//  الترجمة بالفصحى «يستطيع أن + فعل» عن قصد: «أن» هي اللي تخدع العربي فيكتب can to —
//  فنعرضها ونشرح إن can ما بعدها to.
//  كل فعل معه تصريفه العربي بعد «أن» لكل فاعل (أن أسبح · أن يسبح · أن يسبحوا).
//  الحيوانات والرضيع لهم «حقائق» ثابتة (الطائر يطير · السمكة ما تطير) — لا نقول شي غير صحيح.
// ════════════════════════════════════════════════════════════════

export type CnPerson = "i" | "you" | "he" | "she" | "we" | "they";
export interface CnVerb {
  en: string; s: string; ing: string;
  ar: Record<CnPerson, string>;            // بعد «أن»: أسبح · تسبح · يسبح · تسبح · نسبح · يسبحوا
  objs: { en: string; ar: string }[];      // فارغة = الفعل لحاله (swim)
}
export interface CnSubject { en: string; ar: string; p: CnPerson; pron: string; ask?: boolean }
export interface CnFact { subj: CnSubject; verb: string; obj?: string; can: boolean }
export interface CanData {
  verbs: CnVerb[];
  people: CnSubject[];
  facts: CnFact[];                          // جمل الحيوانات والرضيع (صحيحة علمياً)
  scope?: "basic" | "negq" | "all";
  force?: string;
}

const V = (en: string, s: string, ing: string, ar: [string, string, string, string, string, string], objs: CnVerb["objs"] = []): CnVerb =>
  ({ en, s, ing, ar: { i: ar[0], you: ar[1], he: ar[2], she: ar[3], we: ar[4], they: ar[5] }, objs });
const O = (en: string, ar: string) => ({ en, ar });

const BIRD: CnSubject = { en: "The bird", ar: "الطائر", p: "he", pron: "it", ask: true };
const FISH: CnSubject = { en: "The fish", ar: "السمكة", p: "she", pron: "it", ask: true };
const CAT: CnSubject = { en: "The cat", ar: "القطة", p: "she", pron: "it", ask: true };
const OWL: CnSubject = { en: "The owl", ar: "البومة", p: "she", pron: "it", ask: true };
const BABY: CnSubject = { en: "The baby", ar: "الرضيع", p: "he", pron: "he", ask: true };

export const CAN_DATA: CanData = {
  people: [
    { en: "I", ar: "أنا", p: "i", pron: "I" },
    { en: "You", ar: "أنت", p: "you", pron: "you", ask: true },
    { en: "We", ar: "نحن", p: "we", pron: "we" },
    { en: "They", ar: "هم", p: "they", pron: "they", ask: true },
    { en: "My friends", ar: "أصدقائي", p: "they", pron: "they" },
    { en: "He", ar: "هو", p: "he", pron: "he", ask: true },
    { en: "She", ar: "هي", p: "she", pron: "she", ask: true },
    { en: "Ahmed", ar: "أحمد", p: "he", pron: "he", ask: true },
    { en: "Sara", ar: "سارة", p: "she", pron: "she", ask: true },
    { en: "My father", ar: "أبي", p: "he", pron: "he" },
    { en: "My mother", ar: "أمي", p: "she", pron: "she" },
    { en: "My brother", ar: "أخي", p: "he", pron: "he" },
    { en: "My sister", ar: "أختي", p: "she", pron: "she" },
  ],
  verbs: [
    V("swim", "swims", "swimming", ["أسبح", "تسبح", "يسبح", "تسبح", "نسبح", "يسبحوا"]),
    V("drive", "drives", "driving", ["أقود", "تقود", "يقود", "تقود", "نقود", "يقودوا"], [O("a car", "سيارة"), O("a bus", "حافلة")]),
    V("speak", "speaks", "speaking", ["أتكلم", "تتكلم", "يتكلم", "تتكلم", "نتكلم", "يتكلموا"], [O("English", "الإنجليزية"), O("French", "الفرنسية"), O("Arabic", "العربية")]),
    V("cook", "cooks", "cooking", ["أطبخ", "تطبخ", "يطبخ", "تطبخ", "نطبخ", "يطبخوا"], [O("rice", "الأرز"), O("kabsa", "الكبسة"), O("fish", "السمك")]),
    V("ride", "rides", "riding", ["أركب", "تركب", "يركب", "تركب", "نركب", "يركبوا"], [O("a bike", "دراجة"), O("a horse", "حصاناً")]),
    V("play", "plays", "playing", ["ألعب", "تلعب", "يلعب", "تلعب", "نلعب", "يلعبوا"], [O("football", "كرة القدم"), O("chess", "الشطرنج"), O("tennis", "التنس")]),
    V("read", "reads", "reading", ["أقرأ", "تقرأ", "يقرأ", "تقرأ", "نقرأ", "يقرؤوا"], [O("English", "الإنجليزية"), O("Arabic", "العربية")]),
    V("write", "writes", "writing", ["أكتب", "تكتب", "يكتب", "تكتب", "نكتب", "يكتبوا"], [O("in English", "بالإنجليزية"), O("in Arabic", "بالعربية")]),
    V("run", "runs", "running", ["أركض", "تركض", "يركض", "تركض", "نركض", "يركضوا"], [O("fast", "بسرعة")]),
    V("jump", "jumps", "jumping", ["أقفز", "تقفز", "يقفز", "تقفز", "نقفز", "يقفزوا"], [O("high", "عالياً")]),
    V("sing", "sings", "singing", ["أغني", "تغني", "يغني", "تغني", "نغني", "يغنّوا"], [O("well", "جيداً")]),
    V("draw", "draws", "drawing", ["أرسم", "ترسم", "يرسم", "ترسم", "نرسم", "يرسموا"], [O("well", "جيداً")]),
    // أفعال الحقائق (حيوانات / رضيع) — ما تُستخدم مع الناس
    V("fly", "flies", "flying", ["أطير", "تطير", "يطير", "تطير", "نطير", "يطيروا"]),
    V("walk", "walks", "walking", ["أمشي", "تمشي", "يمشي", "تمشي", "نمشي", "يمشوا"]),
    V("climb", "climbs", "climbing", ["أتسلق", "تتسلق", "يتسلق", "تتسلق", "نتسلق", "يتسلقوا"], [O("trees", "الأشجار")]),
    V("see", "sees", "seeing", ["أرى", "ترى", "يرى", "ترى", "نرى", "يروا"], [O("at night", "في الليل")]),
  ],
  facts: [
    { subj: BIRD, verb: "fly", can: true },
    { subj: FISH, verb: "swim", can: true }, { subj: FISH, verb: "fly", can: false }, { subj: FISH, verb: "walk", can: false },
    { subj: CAT, verb: "climb", obj: "trees", can: true }, { subj: CAT, verb: "fly", can: false },
    { subj: OWL, verb: "see", obj: "at night", can: true }, { subj: OWL, verb: "fly", can: true },
    { subj: BABY, verb: "walk", can: false }, { subj: BABY, verb: "speak", can: false }, { subj: BABY, verb: "drive", obj: "a car", can: false },
  ],
};

/** أفعال الحقائق فقط — لا «I can fly» */
export const FACT_ONLY = ["fly", "walk", "climb", "see"];

/** بنك القاعدة بصيغة المولّد العامة — بيانات القاعدة في الحقل kit (قالب القواعد) */
export const canBank: GeneratorBank = { subjects: [], adjectives: [], nouns: [], places: [], kit: { data: CAN_DATA } };
