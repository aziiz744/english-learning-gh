import type { GrammarLesson, GrammarExercise } from "./types";
import { GRAMMAR_LESSONS } from "./index";
import { generateMixedReview } from "./generator";
import { toBeBank } from "./banks/to-be-bank";

// ════════════════════════════════════════════════════════════════
//  المستويات حسب الإطار الأوروبي (CEFR) — المستوى = إتقان حقيقي، لا نقاط
//
//  الترقية من مستوى للذي بعده تحتاج الثلاثة معاً:
//   ١) إتقان كل قواعد المستوى (اجتياز اختبار الإتقان في كل واحدة)
//   ٢) النجاح في «اختبار المستوى» الشامل بـ ٩٠٪ أو أكثر
//   ٣) أن يكون الاختبار بعد آخر إتقان بيوم على الأقل (يقيس التثبيت لا الحفظ اللحظي)
//  النقاط (XP) تبقى مكافأة على الجهد فقط ولا ترفع المستوى.
// ════════════════════════════════════════════════════════════════

export interface CurriculumRule { id: string; title: string }
export interface CefrLevel { id: "A1" | "A2" | "B1" | "B2" | "C1"; name: string; rules: CurriculumRule[] }

export const CEFR_LEVELS: CefrLevel[] = [
  { id: "A1", name: "مبتدئ", rules: [
    { id: "verb-to-be", title: "فعل الكينونة am / is / are" },
    { id: "pronouns", title: "الضمائر الشخصية" },
    { id: "articles", title: "أداة النكرة a / an" },
    { id: "plurals", title: "جمع الأسماء" },
    { id: "possessives", title: "صفات الملكية" },
    { id: "demonstratives", title: "this / that / these / those" },
    { id: "there-is", title: "there is / there are" },
    { id: "present-simple", title: "المضارع البسيط" },
    { id: "third-person-s", title: "إضافة s مع he / she / it" },
    { id: "can", title: "can / can't" },
    { id: "prepositions-place", title: "حروف المكان in / on / under" },
    { id: "question-words", title: "أدوات السؤال what / where / who" },
  ] },
  { id: "A2", name: "أساسي", rules: [
    { id: "past-be", title: "الماضي من to be: was / were" },
    { id: "past-simple", title: "الماضي البسيط" },
    { id: "present-continuous", title: "المضارع المستمر" },
    { id: "object-pronouns", title: "ضمائر المفعول me / him / them" },
    { id: "countable", title: "المعدود وغير المعدود some / any" },
    { id: "much-many", title: "much / many / a lot of" },
    { id: "comparatives", title: "المقارنة -er / more" },
    { id: "superlatives", title: "التفضيل -est / most" },
    { id: "going-to", title: "المستقبل going to" },
    { id: "will", title: "المستقبل will" },
    { id: "adverbs-frequency", title: "ظروف التكرار always / never" },
    { id: "prepositions-time", title: "حروف الزمن in / on / at" },
  ] },
  { id: "B1", name: "متوسط", rules: [
    { id: "present-perfect", title: "المضارع التام" },
    { id: "past-continuous", title: "الماضي المستمر" },
    { id: "used-to", title: "used to" },
    { id: "modals-obligation", title: "must / have to / should" },
    { id: "first-conditional", title: "الشرط الأول" },
    { id: "second-conditional", title: "الشرط الثاني" },
    { id: "passive-present", title: "المبني للمجهول (مضارع/ماضٍ)" },
    { id: "relative-clauses", title: "who / which / that" },
    { id: "gerund-infinitive", title: "-ing أم to بعد الأفعال" },
    { id: "reported-speech", title: "الكلام المنقول" },
  ] },
  { id: "B2", name: "فوق المتوسط", rules: [
    { id: "present-perfect-continuous", title: "المضارع التام المستمر" },
    { id: "past-perfect", title: "الماضي التام" },
    { id: "third-conditional", title: "الشرط الثالث" },
    { id: "modals-deduction", title: "must have / might have" },
    { id: "passive-advanced", title: "المجهول بكل الأزمنة" },
    { id: "wish", title: "wish / if only" },
    { id: "future-continuous", title: "المستقبل المستمر والتام" },
    { id: "linkers", title: "أدوات الربط although / despite" },
  ] },
  { id: "C1", name: "متقدّم", rules: [
    { id: "inversion", title: "التقديم والتأخير (Never have I…)" },
    { id: "mixed-conditionals", title: "الشرط المختلط" },
    { id: "cleft-sentences", title: "جمل التوكيد (What I need is…)" },
    { id: "advanced-passive", title: "It is said that…" },
    { id: "subjunctive", title: "الصيغة الافتراضية" },
    { id: "nominalisation", title: "التعبير بالأسماء (الأسلوب الأكاديمي)" },
  ] },
];

export const LEVEL_TEST_PASS_PCT = 90;
export const LEVEL_TEST_DELAY_MS = 24 * 60 * 60 * 1000;
export const levelTestId = (lvl: CefrLevel["id"]) => `level-${lvl}`;

type StageRecLike = { stars?: number; best?: number; passedAt?: string | null } | undefined;
type ProgressLike = Record<string, Record<number, StageRecLike> | undefined>;

const available = (id: string) => GRAMMAR_LESSONS.find(l => l.id === id);
export function ruleMastered(p: ProgressLike, id: string): boolean {
  const l = available(id);
  const st = l?.stages ?? [];
  return !!l && st.length > 0 && st.every(s => (p[id]?.[s.id]?.stars ?? 0) >= 1);
}
/** وقت آخر إتقان في المستوى (اجتياز المرحلة الأخيرة لأي قاعدة منه) */
function lastMasteryAt(p: ProgressLike, lvl: CefrLevel): number {
  let t = 0;
  for (const r of lvl.rules) {
    const l = available(r.id); const last = l?.stages?.[l.stages.length - 1]?.id;
    const at = last ? p[r.id]?.[last]?.passedAt : null;
    if (at) t = Math.max(t, new Date(at).getTime());
  }
  return t;
}
export const levelCertified = (p: ProgressLike, lvl: CefrLevel) =>
  (p[levelTestId(lvl.id)]?.[1]?.stars ?? 0) >= 1 && lvl.rules.every(r => ruleMastered(p, r.id));

export interface LevelStatus {
  level: CefrLevel;              // المستوى الحالي (الذي يعمل عليه الآن)
  index: number;
  mastered: number;              // قواعد أتقنها في هذا المستوى
  total: number;
  remaining: (CurriculumRule & { available: boolean })[];
  allMastered: boolean;
  testReadyAt: number | null;    // متى يُتاح اختبار المستوى (null = غير متاح بعد)
  testBest: number;              // أفضل نتيجة في اختبار المستوى
  certifiedTop: boolean;         // أنهى كل المستويات
}

export function levelStatus(p: ProgressLike): LevelStatus {
  let i = 0;
  while (i < CEFR_LEVELS.length - 1 && levelCertified(p, CEFR_LEVELS[i])) i++;
  const level = CEFR_LEVELS[i];
  const mastered = level.rules.filter(r => ruleMastered(p, r.id)).length;
  const allMastered = mastered === level.rules.length;
  const last = lastMasteryAt(p, level);
  return {
    level, index: i, mastered, total: level.rules.length,
    remaining: level.rules.filter(r => !ruleMastered(p, r.id)).map(r => ({ ...r, available: !!available(r.id) })),
    allMastered,
    testReadyAt: allMastered ? last + LEVEL_TEST_DELAY_MS : null,
    testBest: p[levelTestId(level.id)]?.[1]?.best ?? 0,
    certifiedTop: i === CEFR_LEVELS.length - 1 && levelCertified(p, level),
  };
}

/** الاسم المعروض: «مبتدئ A1» */
export const levelLabel = (p: ProgressLike) => { const s = levelStatus(p); return `${s.level.name} ${s.level.id}`; };

/** اختبار المستوى: 20 سؤالاً من كل قواعد المستوى، أغلبها كتابة (من المرحلتين 3 و4) */
export function buildLevelTest(p: ProgressLike, lvlId: string): GrammarLesson | undefined {
  const lvl = CEFR_LEVELS.find(l => levelTestId(l.id) === lvlId);
  if (!lvl) return undefined;
  const st = levelStatus(p);
  if (st.level.id !== lvl.id || !st.allMastered || !st.testReadyAt || Date.now() < st.testReadyAt) return undefined;
  const lessons = lvl.rules.map(r => available(r.id)).filter(Boolean) as GrammarLesson[];
  const parts = lessons.map(l => {
    const hard = (l.stages ?? []).filter(s => s.id >= 3);
    return { bank: l.bank ?? toBeBank, gens: Array.from(new Set(hard.flatMap(s => s.gens))), scope: "all" as const, origin: l.id };
  });
  const regenerate = (): GrammarExercise[] => generateMixedReview(parts, 20);
  return {
    id: levelTestId(lvl.id),
    title: `اختبار المستوى ${lvl.id}`,
    titleEn: `Level ${lvl.id} test`,
    emoji: "🎓",
    level: "beginner",
    order: 0,
    hasGenerator: true,
    isReviewAll: true,
    levelTest: { levelId: lvl.id, passPct: LEVEL_TEST_PASS_PCT },
    regenerate,
    summary: `${lvl.rules.length} قاعدة — تحتاج ${LEVEL_TEST_PASS_PCT}٪ أو أكثر لتترقّى`,
    explanation: {
      rule: ["تذكير سريع بقواعد المستوى:", ...lessons.flatMap(l => l.explanation.rule.split("\n").filter(x => x.trim().startsWith("•")))].join("\n"),
      examples: lessons.flatMap(l => l.explanation.examples.slice(0, 1)),
      tip: `20 سؤالاً من كل قواعد مستوى ${lvl.id}. تحتاج ${LEVEL_TEST_PASS_PCT}٪ (18 صحيحة من أول محاولة) لتنتقل للمستوى التالي.`,
    },
    exercises: regenerate(),
  };
}
