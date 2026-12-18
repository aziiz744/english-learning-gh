import type { GrammarExercise, GrammarLesson, GenName } from "./types";
import { GRAMMAR_LESSONS } from "./index";
import { generateForSkill } from "./generator";
import { shuffle } from "./gen-core";
import { toBeBank } from "./banks/to-be-bank";
import { dueItems, SESSION_ITEMS } from "@/lib/smart-review";
import type { LearnerData } from "@/lib/learner-stats";

// ════════════════════════════════════════════════════════════════
//  دروس خاصة تُبنى من حالة المتعلّم:
//   • المراجعة الذكية  (/grammar/smart-review)
//   • تحديد المستوى    (/grammar/placement)
// ════════════════════════════════════════════════════════════════

export const SMART_REVIEW_ID = "smart-review";
export const PLACEMENT_ID = "placement";
export const PLACEMENT_PER_RULE = 5;
export const PLACEMENT_MAX_MISTAKES = 1;     // ٤ من ٥ على الأقل لاعتبار القاعدة معروفة

const lessonOf = (id: string) => GRAMMAR_LESSONS.find(l => l.id === id);
/** أنواع التمارين «الصعبة» للقاعدة: المرحلة ٣ (اكتشاف الخطأ) + ٤ (إنتاج) */
const hardGens = (l: GrammarLesson, from = 3, to = 99): GenName[] =>
  Array.from(new Set((l.stages ?? []).filter(s => s.id >= from && s.id <= to).flatMap(s => s.gens)));
const skillLabel = (l: GrammarLesson, skill: string) => l.skills?.find(s => s.id === skill)?.label ?? l.title;

// ── المراجعة الذكية ──
export function buildSmartReview(data: LearnerData): GrammarLesson | undefined {
  const items = dueItems(data).filter(it => lessonOf(it.lesson)).slice(0, SESSION_ITEMS);
  if (!items.length) return undefined;
  const meta = items.map(it => {
    const l = lessonOf(it.lesson)!;
    return { key: `${it.lesson}:${it.skill}`, rule: l.title, skill: skillLabel(l, it.skill), box: it.box };
  });
  const regenerate = (): GrammarExercise[] => {
    // سؤالان لكل نقطة ضعف بنوعين مختلفين، ونوزّعها بالتناوب (لا يأتي سؤالا النقطة نفسها متتاليين)
    const groups = items.map(it => {
      const l = lessonOf(it.lesson)!;
      return generateForSkill(l.bank ?? toBeBank, hardGens(l), it.skill, 2)
        .map(e => ({ ...e, origin: l.id, srsKey: `${it.lesson}:${it.skill}` }));
    });
    // نفس الترتيب في الجولتين: آخر الأولى ≠ أول الثانية
    const order = shuffle(groups);
    const out: GrammarExercise[] = [];
    for (let round = 0; round < 2; round++) for (const g of order) if (g[round]) out.push(g[round]);
    return out;
  };
  return {
    id: SMART_REVIEW_ID,
    title: "المراجعة الذكية",
    titleEn: "Smart review",
    emoji: "🔁",
    level: "beginner",
    order: 0,
    hasGenerator: true,
    isReviewAll: true,
    noHearts: true,
    smartReview: { items: meta },
    regenerate,
    summary: `${items.length} من نقاط ضعفك حان وقت مراجعتها`,
    explanation: { rule: "", examples: [] },
    exercises: regenerate(),
  };
}

// ── تحديد المستوى ──
export function buildPlacement(): GrammarLesson {
  const rules = GRAMMAR_LESSONS.filter(l => l.stages?.length);
  const regenerate = (): GrammarExercise[] => {
    const out: GrammarExercise[] = [];
    for (const l of rules) {
      const bank = l.bank ?? toBeBank;
      // ٥ أسئلة لكل قاعدة: سؤالان لاكتشاف الخطأ + ٣ إنتاج (كتابة/ترتيب/ترجمة) — بمهارات مختلفة
      const skills = shuffle((l.skills ?? []).map(s => s.id));
      const block: GrammarExercise[] = [];
      for (let i = 0; i < PLACEMENT_PER_RULE; i++) {
        const skill = skills[i % Math.max(1, skills.length)] ?? "";
        const gens = i < 2 ? hardGens(l, 3, 3) : hardGens(l, 4, 4);
        const used = new Set(block.map(e => e.arabic ?? e.answer));
        const usedTypes = new Set(block.map(e => e.type));
        const cands = generateForSkill(bank, gens, skill, 4).filter(e => !used.has(e.arabic ?? e.answer));
        // نوّع أنواع الأسئلة داخل الكتلة
        const ex = cands.find(e => !usedTypes.has(e.type)) ?? cands[0];
        if (ex) block.push({ ...ex, origin: l.id });
      }
      out.push(...block);
    }
    return out;
  };
  return {
    id: PLACEMENT_ID,
    title: "تحديد المستوى",
    titleEn: "Placement test",
    emoji: "🎯",
    level: "beginner",
    order: 0,
    hasGenerator: true,
    isReviewAll: true,
    noHearts: true,
    placement: { rules: rules.map(l => ({ id: l.id, title: l.title, count: PLACEMENT_PER_RULE })), maxMistakes: PLACEMENT_MAX_MISTAKES },
    regenerate,
    summary: "نحدّد من وين تبدأ — ونتخطّى اللي تعرفه",
    explanation: { rule: "", examples: [] },
    exercises: regenerate(),
  };
}

/** نتيجة تحديد المستوى: القواعد المتخطّاة (بالترتيب) وأول قاعدة يبدأ منها */
export function placementOutcome(lesson: GrammarLesson, answered: GrammarExercise[], missed: GrammarExercise[]) {
  const rules = lesson.placement?.rules ?? [];
  const max = lesson.placement?.maxMistakes ?? PLACEMENT_MAX_MISTAKES;
  const known: string[] = [];
  for (const r of rules) {
    const qs = answered.filter(e => e.origin === r.id).length;
    const wrong = missed.filter(e => e.origin === r.id).length;
    if (qs >= r.count && wrong <= max) known.push(r.id); else break;
  }
  const start = rules.find(r => !known.includes(r.id)) ?? null;
  return { known, start };
}
