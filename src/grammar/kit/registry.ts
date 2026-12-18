import type { GrammarExercise } from "../types";
import { makeRuleGens, type RuleDef, type KitGen } from "./rule-kit";

// ════════════════════════════════════════════════════════════════
//  سجلّ القواعد المبنية بالقالب: مولّداتها + نصائح البومة الخاصة بها
//  (المولّد العام والمدرّب يقرآن من هنا — فإضافة قاعدة لا تعدّل ملفاتهما)
// ════════════════════════════════════════════════════════════════

export interface CoachTip {
  title: string; body: string;
  examples?: { text: string; ok?: boolean }[];
  patternTitle?: string; patternBody?: string;   // صيغة «لاحظت شي 👀» عند تكرار نفس الخطأ
}
export interface RuleCoach {
  /** نوع الخطأ (مفتاح من tips) من السؤال وإجابة المتعلّم */
  classify: (ex: GrammarExercise, userAnswer: string) => string;
  tips: Record<string, CoachTip>;
  general: string;                               // النصيحة العامة الاحتياطية لهذه القاعدة
}

export const GEN_REGISTRY: Record<string, KitGen> = {};
export const COACH_REGISTRY: Record<string, RuleCoach> = {};
/** نوع الخطأ → القاعدة التي يتبعها (لاختيار النصيحة الاحتياطية الصحيحة) */
export const KIND_TOPIC: Record<string, string> = {};

export function registerRule<D>(def: RuleDef<D>, coach?: RuleCoach) {
  Object.assign(GEN_REGISTRY, makeRuleGens(def));
  if (coach) {
    COACH_REGISTRY[def.topic] = coach;
    for (const k of Object.keys(coach.tips)) KIND_TOPIC[k] = def.topic;
  }
}
