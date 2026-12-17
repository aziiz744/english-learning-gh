import type { GrammarLesson } from "./types";
import { verbToBe } from "./lessons/01-verb-to-be";

// ════════════════════════════════════════════════════════════════
//  فهرس كل دروس القواعد — مرتّبة حسب المناهج المعتمدة
//  (نضيف دروساً جديدة هنا تدريجياً)
// ════════════════════════════════════════════════════════════════

export const GRAMMAR_LESSONS: GrammarLesson[] = [
  verbToBe,
  // الدروس القادمة ستُضاف هنا:
  // الضمائر، a/an, المضارع البسيط، he/she/it + s, ...
];

// احصل على درس بالـ id
export function getLesson(id: string): GrammarLesson | undefined {
  return GRAMMAR_LESSONS.find(l => l.id === id);
}

// الدروس حسب المستوى
export function getLessonsByLevel(level: GrammarLesson["level"]): GrammarLesson[] {
  return GRAMMAR_LESSONS.filter(l => l.level === level).sort((a, b) => a.order - b.order);
}

export type { GrammarLesson } from "./types";
