import type { GrammarLesson } from "./types";
import { verbToBe } from "./lessons/01-verb-to-be";
import { subjectPronouns } from "./lessons/02-subject-pronouns";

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
