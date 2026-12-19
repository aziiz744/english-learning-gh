import type { GeneratorBank } from "../gen-core";
import type { Prep, TargetId, RefId } from "../scene-types";

// ════════════════════════════════════════════════════════════════
//  بنك قاعدة «حروف المكان» — كل سؤال يُبنى على مشهد مرسوم (components/scene-art)
//  المشهد هو «الحقيقة»: الحرف الصحيح هو اللي يوصف الصورة.
//  جدول التوافق يمنع المشاهد غير المنطقية أو اللي ما تنرسم بوضوح:
//   ما فيه «الكلب تحت الكرسي» (ما يدخل)، ولا «الكرة خلف الصندوق» (تختفي كلها)،
//   ولا شي «بجانب السرير» (المشهد يطلع خارج الإطار).
// ════════════════════════════════════════════════════════════════

export interface PpPrep { en: Prep; ar: string }
export interface PpData {
  preps: Record<Prep, PpPrep>;
  targets: Record<TargetId, { en: string; ar: string }>;
  refs: Record<RefId, { en: string; ar: string }>;
  /** الحرف → المرجع → الأشياء اللي تصلح معه */
  ok: Partial<Record<Prep, Partial<Record<RefId, TargetId[]>>>>;
  pairs: [RefId, RefId][];                   // أزواج between
  scope?: "basic" | "where" | "all";
  force?: string;
}

const ALL: TargetId[] = ["cat", "dog", "ball", "book"];

export const PREP_DATA: PpData = {
  preps: {
    on: { en: "on", ar: "على" },
    under: { en: "under", ar: "تحت" },
    in: { en: "in", ar: "في" },
    "next to": { en: "next to", ar: "بجانب" },
    behind: { en: "behind", ar: "خلف" },
    "in front of": { en: "in front of", ar: "أمام" },
    between: { en: "between", ar: "بين" },
  },
  targets: {
    cat: { en: "cat", ar: "القطة" }, dog: { en: "dog", ar: "الكلب" },
    ball: { en: "ball", ar: "الكرة" }, book: { en: "book", ar: "الكتاب" },
  },
  refs: {
    table: { en: "table", ar: "الطاولة" }, chair: { en: "chair", ar: "الكرسي" }, bed: { en: "bed", ar: "السرير" },
    sofa: { en: "sofa", ar: "الكنبة" }, box: { en: "box", ar: "الصندوق" }, bag: { en: "bag", ar: "الحقيبة" },
    plant: { en: "plant", ar: "النبتة" },
  },
  ok: {
    on: { table: ALL, chair: ["cat", "ball", "book"], bed: ALL, sofa: ALL, box: ["cat", "ball", "book"] },
    under: { table: ALL, chair: ["ball", "book"], bed: ["ball"] },
    in: { box: ["cat", "ball", "book"], bag: ["book", "ball"] },
    "next to": { chair: ALL, box: ALL, plant: ALL, bag: ALL },
    behind: { box: ["cat", "dog"], sofa: ["cat", "dog"] },
    // أمام: بس قدّام شي «مصمت» — قدّام أرجل الطاولة أو الكرسي يبان كأنه تحتها
    "in front of": { box: ALL, sofa: ALL },
  },
  pairs: [["chair", "box"], ["box", "chair"], ["chair", "plant"], ["plant", "box"], ["box", "plant"], ["plant", "chair"]],
};

/** بنك القاعدة بصيغة المولّد العامة */
export const prepositionsBank: GeneratorBank = { subjects: [], adjectives: [], nouns: [], places: [], kit: { data: PREP_DATA } };
