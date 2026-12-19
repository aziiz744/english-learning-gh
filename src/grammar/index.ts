import type { GrammarLesson } from "./types";
import { verbToBe } from "./lessons/01-verb-to-be";
import { subjectPronouns } from "./lessons/02-subject-pronouns";
import { articles } from "./lessons/03-articles";
import { plurals } from "./lessons/04-plurals";
import { possessives } from "./lessons/05-possessives";
import { demonstratives } from "./lessons/06-demonstratives";
import { thereIs } from "./lessons/07-there-is";
import { presentSimple } from "./lessons/08-present-simple";
import { thirdPerson } from "./lessons/09-third-person";
import { can } from "./lessons/10-can";
import { prepositions } from "./lessons/11-prepositions";
import { questionWords } from "./lessons/12-question-words";
import { generateMixedReview } from "./generator";
import { toBeBank } from "./banks/to-be-bank";

// ════════════════════════════════════════════════════════════════
//  فهرس كل دروس القواعد — مرتّبة حسب المناهج المعتمدة
//  (نضيف دروساً جديدة هنا تدريجياً)
// ════════════════════════════════════════════════════════════════

export const GRAMMAR_LESSONS: GrammarLesson[] = [
  verbToBe,
  subjectPronouns,
  articles,
  plurals,
  possessives,
  demonstratives,
  thereIs,
  presentSimple,
  thirdPerson,
  can,
  prepositions,
  questionWords,
  // الدروس القادمة ستُضاف هنا: المضارع البسيط، he/she/it + s، ...
];

// القواعد القادمة حسب ترتيب المناهج المعتمدة (تظهر مقفلة في المسار حتى يجهز محتواها)
export const UPCOMING_LESSONS = [
  // نفس ترتيب منهج المستوى A1 في grammar/levels.ts
  { id: "plurals", title: "جمع الأسماء", titleEn: "Plural nouns", emoji: "📚", summary: "نضيف s أو es: books · boxes" },
  { id: "possessives", title: "صفات الملكية", titleEn: "Possessive adjectives", emoji: "🔑", summary: "my, your, his, her…" },
  { id: "demonstratives", title: "this / that / these / those", titleEn: "Demonstratives", emoji: "👉", summary: "القريب والبعيد — المفرد والجمع" },
  { id: "there-is", title: "يوجد / هناك", titleEn: "There is / There are", emoji: "📍", summary: "نقولها لما نبي نذكر إن الشي موجود في مكان" },
  { id: "present-simple", title: "المضارع البسيط", titleEn: "Present simple", emoji: "⏰", summary: "للعادات والأشياء اللي تتكرّر كل يوم" },
  { id: "third-person-s", title: "إضافة s مع he / she / it", titleEn: "Third person -s", emoji: "➕", summary: "He works · She plays" },
  { id: "can", title: "أستطيع / لا أستطيع", titleEn: "Can / Can't", emoji: "💪", summary: "نقول فيها وش نقدر نسوي ووش ما نقدر" },
  { id: "prepositions-place", title: "حروف المكان", titleEn: "in / on / under", emoji: "📦", summary: "وين الشي؟ في · على · تحت" },
  { id: "question-words", title: "أدوات السؤال", titleEn: "what / where / who", emoji: "❓", summary: "ماذا · أين · من" },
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
    const last = passed[passed.length - 1];
    return { bank: l.bank ?? toBeBank, gens, scope: last?.subjects ?? "all", kitScope: last?.scope, origin: l.id };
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
        ? "الأسئلة مخلوطة من كل القواعد — قبل ما تجاوب حدّد أول: وش القاعدة اللي يختبرها السؤال؟"
        : "خذ وقتك في كل سؤال — المهم تجاوب صح من أول مرة.",
    },
    exercises: regenerate(),
  };
}

/** هل القاعدة التي تلي هذه جاهزة فعلاً (أم ما زالت «قريباً»)؟ */
export function nextLessonReady(id: string): boolean {
  const i = GRAMMAR_LESSONS.findIndex(l => l.id === id);
  return i >= 0 && i + 1 < GRAMMAR_LESSONS.length;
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
export type { GrammarLesson } from "./types";
