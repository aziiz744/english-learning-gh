import { updateLearner, dayKey, addDays, type LearnerData, type SrsItem } from "@/lib/learner-stats";

// ════════════════════════════════════════════════════════════════
//  المراجعة الذكية (التكرار المتباعد — نظام صناديق Leitner)
//
//  كل خطأ من أول محاولة في أي تمرين يُسجَّل «نقطة ضعف» = (القاعدة + المهارة)
//  مثل: (a / an، «العبرة بالصوت») أو (الضمائر، «it للأشياء»).
//  تعود للمراجعة بعد:  يوم ← ٣ أيام ← أسبوع ← أسبوعين ← شهر
//   • نجح فيها في المراجعة  → تنتقل للفترة الأطول
//   • أخطأ فيها              → ترجع للبداية (بعد يوم)
//   • نجح بعد فترة الشهر     → «ثبّتها نهائياً» وتخرج من المراجعة
//  المراجعة بجمل جديدة كل مرة (نفس المهارة لا نفس الجملة) — نقيس الفهم لا الحفظ.
//  التواريخ بالأيام المحلية: «بكرة» تعني اليوم التالي في تقويم المتعلّم.
// ════════════════════════════════════════════════════════════════

export const SRS_DAYS = [1, 3, 7, 14, 30];
export const SESSION_ITEMS = 6;        // أقصى نقاط ضعف في جلسة واحدة (سؤالان لكل نقطة)

export const srsKey = (lesson: string, skill: string) => `${lesson}:${skill}`;

/** خطأ من أول محاولة: النقطة تبدأ (أو ترجع) من أول صندوق وتُراجَع بكرة */
export function recordMistake(lesson: string, skill: string | undefined) {
  if (!lesson || !skill) return;
  const key = srsKey(lesson, skill);
  const due = addDays(dayKey(), SRS_DAYS[0]);
  updateLearner(d => {
    const prev = d.srs[key];
    if (prev && prev.box === 0 && prev.due === due) {
      return { ...d, srs: { ...d.srs, [key]: { ...prev, misses: prev.misses + 1 } } };
    }
    return { ...d, srs: { ...d.srs, [key]: { lesson, skill, box: 0, due, misses: (prev?.misses ?? 0) + 1 } } };
  });
}

export interface ReviewSummary { promoted: number; reset: number; mastered: number }

/** نتيجة جلسة مراجعة: key → نجح في كل أسئلتها من أول محاولة؟ */
export function applyReview(results: Record<string, boolean>): ReviewSummary {
  const sum: ReviewSummary = { promoted: 0, reset: 0, mastered: 0 };
  const today = dayKey();
  updateLearner(d => {
    const srs = { ...d.srs };
    let srsMastered = d.srsMastered;
    for (const [key, ok] of Object.entries(results)) {
      const it = srs[key]; if (!it) continue;
      if (!ok) { srs[key] = { ...it, box: 0, due: addDays(today, SRS_DAYS[0]) }; sum.reset++; continue; }
      const box = it.box + 1;
      if (box >= SRS_DAYS.length) { delete srs[key]; srsMastered++; sum.mastered++; continue; }
      srs[key] = { ...it, box, due: addDays(today, SRS_DAYS[box]) };
      sum.promoted++;
    }
    return { ...d, srs, srsMastered };
  });
  return sum;
}

/** النقاط المستحقّة اليوم: الأضعف أولاً (صندوق أقل، ثم أكثر أخطاءً) */
export function dueItems(d: LearnerData, today = dayKey()): SrsItem[] {
  return Object.values(d.srs)
    .filter(it => it.due <= today)
    .sort((a, b) => a.box - b.box || b.misses - a.misses || a.due.localeCompare(b.due));
}

/** أقرب موعد مراجعة قادم (لما لا يوجد مستحق اليوم) */
export function nextDueDay(d: LearnerData, today = dayKey()): string | null {
  const days = Object.values(d.srs).map(it => it.due).filter(x => x > today).sort();
  return days[0] ?? null;
}

/** «بكرة» / «بعد ٣ أيام» … */
export function whenLabel(day: string, today = dayKey()): string {
  const [y1, m1, d1] = today.split("-").map(Number), [y2, m2, d2] = day.split("-").map(Number);
  const n = Math.round((new Date(y2, m2 - 1, d2).getTime() - new Date(y1, m1 - 1, d1).getTime()) / 86400000);
  if (n <= 0) return "اليوم";
  if (n === 1) return "بكرة";
  if (n === 2) return "بعد يومين";
  if (n <= 10) return `بعد ${n} أيام`;
  return `بعد ${n} يوماً`;
}

export function markPlacementDone() {
  updateLearner(d => ({ ...d, placementDone: true }));
}
