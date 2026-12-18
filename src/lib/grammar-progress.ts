import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { GrammarLesson } from "@/grammar/types";
import { PASS_PCT, starsFor } from "@/grammar/types";

// ════════════════════════════════════════════════════════════════
//  تقدّم مراحل القواعد
//  • المستخدم المسجّل: يُحفظ في حسابه (جدول grammar_progress في Supabase)
//    فيبقى معه على أي جهاز.
//  • الزائر: يُحفظ على الجهاز، وعند تسجيل الدخول يُدمج في حسابه تلقائياً.
//  • نسخة محلية دائماً: الواجهة تعمل فوراً حتى بلا إنترنت، ثم تتزامن.
//  الدمج يأخذ الأفضل دائماً (أعلى نجوم / أعلى نتيجة) فلا يضيع أي إنجاز.
// ════════════════════════════════════════════════════════════════

export interface StageRec { stars: number; best: number; attempts: number; passedAt: string | null }
export type Progress = Record<string, Record<number, StageRec>>;

const KEY_GUEST = "owlio.gp.guest";
const keyFor = (uid: string | null) => (uid ? `owlio.gp.${uid}` : KEY_GUEST);

let userId: string | null = null;
let state: Progress = read(KEY_GUEST);
let syncing = false;
let loaded = false;   // اكتمل أول تحميل (من الجهاز أو الحساب)
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(l => l());

function read(key: string): Progress {
  try { return JSON.parse(localStorage.getItem(key) || "{}"); } catch { return {}; }
}
function write() {
  try { localStorage.setItem(keyFor(userId), JSON.stringify(state)); } catch { /* ignore */ }
}

function better(a: StageRec | undefined, b: StageRec | undefined): StageRec | undefined {
  if (!a) return b;
  if (!b) return a;
  return {
    stars: Math.max(a.stars, b.stars),
    best: Math.max(a.best, b.best),
    attempts: Math.max(a.attempts, b.attempts),
    passedAt: a.passedAt ?? b.passedAt,
  };
}
function merge(a: Progress, b: Progress): Progress {
  const out: Progress = {};
  for (const lid of new Set([...Object.keys(a), ...Object.keys(b)])) {
    out[lid] = {};
    const stages = new Set([...Object.keys(a[lid] ?? {}), ...Object.keys(b[lid] ?? {})].map(Number));
    for (const st of stages) out[lid][st] = better(a[lid]?.[st], b[lid]?.[st])!;
  }
  return out;
}

async function upsertRows(uid: string, p: Progress) {
  const rows = Object.entries(p).flatMap(([lesson_id, stages]) =>
    Object.entries(stages).map(([stage, r]) => ({
      user_id: uid, lesson_id, stage: Number(stage),
      stars: r.stars, best_score: r.best, attempts: r.attempts,
      passed_at: r.passedAt, updated_at: new Date().toISOString(),
    })));
  if (!rows.length) return;
  const { error } = await supabase.from("grammar_progress").upsert(rows, { onConflict: "user_id,lesson_id,stage" });
  if (error) console.warn("[grammar-progress] حفظ في الحساب فشل — التقدّم محفوظ على الجهاز:", error.message);
}

// تحميل/دمج عند فتح التطبيق وعند تغيّر حالة الدخول
async function sync() {
  let uid: string | null = null;
  try {
    const { data } = await supabase.auth.getSession();
    uid = data.session?.user?.id ?? null;
  } catch { uid = null; }

  if (!uid) {
    userId = null;
    state = read(KEY_GUEST);
    loaded = true;
    emit();
    return;
  }

  userId = uid;
  syncing = true;
  // ما على الجهاز لهذا الحساب + تقدّم الزائر (إن وُجد) يُدمج في الحساب
  const guest = read(KEY_GUEST);
  let local = merge(read(keyFor(uid)), guest);
  state = local; emit();

  try {
    const { data, error } = await supabase
      .from("grammar_progress")
      .select("lesson_id, stage, stars, best_score, attempts, passed_at")
      .eq("user_id", uid);
    if (error) throw error;
    const remote: Progress = {};
    for (const r of data ?? []) {
      (remote[r.lesson_id] ??= {})[r.stage] = {
        stars: r.stars ?? 0, best: r.best_score ?? 0, attempts: r.attempts ?? 0, passedAt: r.passed_at ?? null,
      };
    }
    local = merge(remote, local);
    state = local;
    write();
    // ارفع أي تقدّم أفضل موجود على الجهاز ولم يصل للحساب بعد
    await upsertRows(uid, local);
    try { localStorage.removeItem(KEY_GUEST); } catch { /* ignore */ }
  } catch (e) {
    console.warn("[grammar-progress] تعذّر التحميل من الحساب — نعمل بالنسخة المحلية:", (e as Error)?.message);
  } finally {
    syncing = false;
    loaded = true;
    emit();
  }
}

let started = false;
function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  sync();
  supabase.auth.onAuthStateChange((event) => {
    if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") sync();
  });
}

// ── واجهة الاستخدام في الصفحات ──
export function useGrammarProgress() {
  const [, force] = useState(0);
  useEffect(() => {
    start();
    const l = () => force(n => n + 1);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);
  return { progress: state, signedIn: !!userId, syncing, loaded };
}

/** يسجّل نتيجة مرحلة ويحفظها (محلياً فوراً + في الحساب). يعيد هل اجتازها ونجومها. */
export async function recordStageResult(lessonId: string, stage: number, pct: number, _xp = 0, _exerciseCount = 0,
  outcome?: { passed: boolean; stars: number }) {
  // النتيجة تُحسب في الدرس حسب أخطاء المرحلة المسموحة؛ النسبة احتياط للاستدعاءات القديمة
  const stars = outcome ? outcome.stars : starsFor(pct);
  const passed = outcome ? outcome.passed : pct >= PASS_PCT;
  const prev = state[lessonId]?.[stage];
  const rec: StageRec = {
    stars: Math.max(prev?.stars ?? 0, stars),
    best: Math.max(prev?.best ?? 0, Math.round(pct)),
    attempts: (prev?.attempts ?? 0) + 1,
    passedAt: prev?.passedAt ?? (passed ? new Date().toISOString() : null),
  };
  state = { ...state, [lessonId]: { ...(state[lessonId] ?? {}), [stage]: rec } };
  write();
  emit();
  if (userId) {
    const uid = userId;
    await upsertRows(uid, { [lessonId]: { [stage]: rec } });
    // النقاط تُسجَّل مرة واحدة عبر learner-stats (recordRun) — لا نكرّرها هنا
  }
  return { passed, stars, firstPass: passed && !prev?.passedAt };
}

// ── قواعد الفتح ──
export const stagePassed = (p: Progress, lessonId: string, stage: number) => (p[lessonId]?.[stage]?.stars ?? 0) >= 1;

export function stageUnlocked(p: Progress, lesson: GrammarLesson, stage: number) {
  return stage === 1 || stagePassed(p, lesson.id, stage - 1);
}

export function lessonCompleted(p: Progress, lesson: GrammarLesson) {
  const stages = lesson.stages ?? [];
  return stages.length > 0 && stages.every(s => stagePassed(p, lesson.id, s.id));
}

/** رقم المرحلة الحالية (أول مرحلة غير مجتازة)، أو null إن اكتملت كلها */
export function currentStage(p: Progress, lesson: GrammarLesson): number | null {
  for (const s of lesson.stages ?? []) if (!stagePassed(p, lesson.id, s.id)) return s.id;
  return null;
}

export function lessonStars(p: Progress, lesson: GrammarLesson) {
  return (lesson.stages ?? []).reduce((sum, s) => sum + (p[lesson.id]?.[s.id]?.stars ?? 0), 0);
}
