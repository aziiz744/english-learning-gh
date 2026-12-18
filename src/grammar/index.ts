import type { GrammarLesson } from "./types";
import { verbToBe } from "./lessons/01-verb-to-be";
import { subjectPronouns } from "./lessons/02-subject-pronouns";
import { generateMixedReview } from "./generator";
import { toBeBank } from "./banks/to-be-bank";

// ════════════════════════════════════════════════════════════════
//  فهرس كل دروس القواعد — مرتّبة حسب المناهج المعتمدة
//  (نضيف دروساً جديدة هنا تدريجياً)
// ════════════════════════════════════════════════════════════════

export const GRAMMAR_LESSONS: GrammarLesson[] = [
  verbToBe,
  subjectPronouns,
  // الدروس القادمة ستُضاف هنا: a/an، المضارع البسيط، he/she/it + s، ...
];

// القواعد القادمة حسب ترتيب المناهج المعتمدة (تظهر مقفلة في المسار حتى يجهز محتواها)
export const UPCOMING_LESSONS = [
  { id: "articles", title: "أداة النكرة a / an", titleEn: "Articles a / an", emoji: "🅰️", summary: "متى نقول a ومتى نقول an" },
  { id: "present-simple", title: "المضارع البسيط", titleEn: "Present simple", emoji: "⏱️", summary: "العادات والحقائق اليومية" },
  { id: "third-person-s", title: "إضافة s مع he / she / it", titleEn: "Third person -s", emoji: "➕", summary: "He plays — لماذا أضفنا s؟" },
  { id: "possessives", title: "صفات الملكية", titleEn: "Possessive adjectives", emoji: "🔑", summary: "my, your, his, her…" },
].filter(u => !GRAMMAR_LESSONS.some(l => l.id === u.id));

// ═════════ الاختبار الشامل: «اختبر كل ما تعلّمته» ═════════
export const REVIEW_ALL_ID = "review-all";
type ProgressLike = Record<string, Record<number, { stars?: number } | undefined> | undefined>;

/** القواعد التي تعلّمها (اجتاز مرحلتها الأولى على الأقل) */
export function learnedLessons(progress: ProgressLike): GrammarLesson[] {
  return GRAMMAR_LESSONS.filter(l => (progress[l.id]?.[1]?.stars ?? 0) >= 1);
}

/** درس افتراضي يجمع كل ما تعلّمه: أسئلة من مراحله المجتازة فقط، مخلوطة بين القواعد */
export function buildReviewLesson(progress: ProgressLike): GrammarLesson | undefined {
  const learned = learnedLessons(progress);
  if (!learned.length) return undefined;
  const parts = learned.map(l => {
    const passed = (l.stages ?? []).filter(st => (progress[l.id]?.[st.id]?.stars ?? 0) >= 1);
    const gens = Array.from(new Set(passed.flatMap(st => st.gens)));
    const scope = passed[passed.length - 1]?.subjects ?? "all";
    return { bank: l.bank ?? toBeBank, gens, scope };
  });
  const total = learned.length === 1 ? 10 : learned.length === 2 ? 12 : 15;
  const regenerate = () => generateMixedReview(parts, total);
  const rows = learned.flatMap(l => l.explanation.rule.split("\n").filter(x => x.trim().startsWith("•")));
  return {
    id: REVIEW_ALL_ID,
    title: "اختبار شامل",
    titleEn: "Mixed review",
    emoji: "🧠",
    level: "beginner",
    order: 0,
    hasGenerator: true,
    isReviewAll: true,
    regenerate,
    summary: learned.length === 1 ? `كل ما تعلّمته في «${learned[0].title}»` : `أسئلة مخلوطة من ${learned.length} قواعد تعلّمتها`,
    explanation: {
      rule: ["تذكير سريع بكل ما تعلّمته:", ...rows].join("\n"),
      examples: learned.flatMap(l => l.explanation.examples.slice(0, 2)),
      tip: learned.length > 1
        ? "الأسئلة مخلوطة من كل القواعد — قبل ما تجاوب حدّد: السؤال عن am / is / are ولا عن الضمير؟"
        : "خذ وقتك في كل سؤال — المهم تجاوب صح من أول مرة.",
    },
    exercises: regenerate(),
  };
}

/** عنوان القاعدة التي تلي هذه (جاهزة أو قادمة) */
export function nextLessonTitle(id: string): string | undefined {
  const i = GRAMMAR_LESSONS.findIndex(l => l.id === id);
  return GRAMMAR_LESSONS[i + 1]?.title ?? UPCOMING_LESSONS[0]?.title;
}

// احصل على درس بالـ id
export function getLesson(id: string): GrammarLesson | undefined {
  return GRAMMAR_LESSONS.find(l => l.id === id);
}

// الدروس حسب المستوى
export function getLessonsByLevel(level: GrammarLesson["level"]): GrammarLesson[] {
  return GRAMMAR_LESSONS.filter(l => l.level === level).sort((a, b) => a.order - b.order);
}

export type { GrammarLesson } from "./types";
