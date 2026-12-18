import { useEffect, useState } from "react";
import { supabase, addXp } from "@/lib/supabase";
import { isProNow, onProChange } from "@/lib/pro";

// ════════════════════════════════════════════════════════════════
//  إحصاءات المتعلّم + القلوب — المصدر الوحيد لصفحة "تقدّمي" والشريط العلوي
//
//  ما يُسجَّل ومتى:
//   • عند انتهاء أي جولة (اكتمالها أو نفاد القلوب) تُسجَّل: النقاط،
//     عدد الأسئلة المُجابة، الصحيحة من أول محاولة، الكلمات المكتسبة،
//     ونشاط اليوم. الجولة المتروكة في المنتصف لا تُحتسب.
//   • الدقّة = الصحيحة من أول محاولة ÷ كل الأسئلة المُجابة (المراجعة لا تُحتسب).
//   • السلسلة = أيام متتالية فيها نشاط (اليوم أو أمس آخرها).
//
//  القلوب: 5 كحدّ أقصى. كل خطأ يُنقص قلباً. (عضو Pro: قلوب لا نهائية — لا يُنقص شيء)
//   • كل ساعة يعود قلب واحد.
//   • إن نفدت كلها: تعود كاملة بعد ساعة من نفادها.
//   • مشاهدة إعلان = قلب واحد فوراً.
//
//  الحفظ: في حساب المستخدم (جدول learner_stats) + نسخة على الجهاز.
//  الزائر يُحفظ على جهازه، وعند تسجيل الدخول يُضاف تقدّمه لحسابه.
// ════════════════════════════════════════════════════════════════

export const MAX_HEARTS = 5;
export const HEART_REGEN_MS = 60 * 60 * 1000;

export interface DayRec { xp: number; answered: number; correct: number }
export interface LearnerData {
  xp: number;
  answered: number;          // أسئلة مُجابة (المحاولة الأولى)
  correct: number;           // صحيحة من أول محاولة
  sessions: number;          // جولات مكتملة/منتهية
  words: Record<string, string>;   // الكلمات المكتسبة: en → ar
  daily: Record<string, DayRec>;   // نشاط كل يوم (تاريخ محلي YYYY-MM-DD)
  bestStreak: number;
  hearts: number;
  heartsAt: number;          // بداية مؤقّت استعادة القلوب (0 = ممتلئة)
  srs: Record<string, SrsItem>;    // المراجعة الذكية: نقاط الضعف وموعد مراجعتها (lib/smart-review.ts)
  srsMastered: number;       // نقاط ضعف ثبّتها نهائياً (اجتازت كل فترات المراجعة)
  placementDone: boolean;    // أنهى اختبار تحديد المستوى
}

/** نقطة ضعف تحت المراجعة: مهارة في قاعدة، وصندوقها في جدول التكرار المتباعد */
export interface SrsItem {
  lesson: string;
  skill: string;
  box: number;               // 0 = جديدة/أُخطئ فيها للتو … وكل نجاح يرفعها صندوقاً
  due: string;               // يوم المراجعة القادمة (YYYY-MM-DD محلي)
  misses: number;            // كم مرة أخطأ فيها
}

const EMPTY: LearnerData = {
  xp: 0, answered: 0, correct: 0, sessions: 0, words: {}, daily: {}, bestStreak: 0,
  hearts: MAX_HEARTS, heartsAt: 0,
  srs: {}, srsMastered: 0, placementDone: false,
};

const KEY_GUEST = "owlio.ls.guest";
const keyFor = (uid: string | null) => (uid ? `owlio.ls.${uid}` : KEY_GUEST);

// ── التاريخ المحلي ──
export function dayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function addDays(key: string, n: number): string {
  const [y, m, d] = key.split("-").map(Number);
  return dayKey(new Date(y, m - 1, d + n));
}

/** السلسلة: أيام متتالية بنشاط، تنتهي اليوم (أو أمس إن لم يتدرّب اليوم بعد) */
export function computeStreak(daily: Record<string, DayRec>, today = dayKey()): number {
  const active = (k: string) => (daily[k]?.answered ?? 0) > 0;
  let cur = active(today) ? today : addDays(today, -1);
  let n = 0;
  while (active(cur)) { n++; cur = addDays(cur, -1); }
  return n;
}

// ── القلوب ──
export function settleHearts(d: LearnerData, now = Date.now()): LearnerData {
  if (d.hearts >= MAX_HEARTS) return d.hearts === MAX_HEARTS && d.heartsAt === 0 ? d : { ...d, hearts: MAX_HEARTS, heartsAt: 0 };
  if (!d.heartsAt) return { ...d, heartsAt: now };
  const elapsed = now - d.heartsAt;
  if (elapsed < HEART_REGEN_MS) return d;
  if (d.hearts === 0) return { ...d, hearts: MAX_HEARTS, heartsAt: 0 }; // نفدت كلها → تعود كاملة
  const gained = Math.floor(elapsed / HEART_REGEN_MS);
  const hearts = Math.min(MAX_HEARTS, d.hearts + gained);
  return { ...d, hearts, heartsAt: hearts >= MAX_HEARTS ? 0 : d.heartsAt + gained * HEART_REGEN_MS };
}
export function nextHeartAt(d: LearnerData): number | null {
  return d.hearts >= MAX_HEARTS || !d.heartsAt ? null : d.heartsAt + HEART_REGEN_MS;
}

// ── الحالة المشتركة ──
let userId: string | null = null;
let state: LearnerData = settleHearts(read(KEY_GUEST));
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(l => l());

function normalize(x: Partial<LearnerData> | null | undefined): LearnerData {
  return {
    ...EMPTY, ...(x ?? {}),
    words: { ...(x?.words ?? {}) },
    daily: { ...(x?.daily ?? {}) },
    hearts: typeof x?.hearts === "number" ? Math.max(0, Math.min(MAX_HEARTS, x.hearts)) : MAX_HEARTS,
    heartsAt: typeof x?.heartsAt === "number" ? x.heartsAt : 0,
    srs: { ...(x?.srs ?? {}) },
    srsMastered: typeof x?.srsMastered === "number" ? x.srsMastered : 0,
    placementDone: !!x?.placementDone,
  };
}
function read(key: string): LearnerData {
  try { return normalize(JSON.parse(localStorage.getItem(key) || "null")); } catch { return { ...EMPTY }; }
}
function writeLocal() {
  try { localStorage.setItem(keyFor(userId), JSON.stringify(state)); } catch { /* ignore */ }
}

// حفظ في الحساب (يُجمَّع: حفظ واحد بعد آخر تغيير بثلث ثانية)
let pushTimer: number | undefined;
function pushRemote() {
  if (!userId) return;
  const uid = userId;
  window.clearTimeout(pushTimer);
  pushTimer = window.setTimeout(async () => {
    const { error } = await supabase.from("learner_stats")
      .upsert({ user_id: uid, data: state, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
    if (error) console.warn("[learner-stats] حفظ في الحساب فشل — محفوظ على الجهاز:", error.message);
  }, 300);
}
function commit(next: LearnerData) {
  state = next;
  writeLocal();
  emit();
  pushRemote();
}

/** دمج تقدّم الزائر في الحساب: تُجمع الأرقام وتُضمّ الكلمات والأيام */
function addInto(base: LearnerData, extra: LearnerData): LearnerData {
  const daily = { ...base.daily };
  for (const [k, v] of Object.entries(extra.daily)) {
    const b = daily[k] ?? { xp: 0, answered: 0, correct: 0 };
    daily[k] = { xp: b.xp + v.xp, answered: b.answered + v.answered, correct: b.correct + v.correct };
  }
  const merged = {
    ...base,
    xp: base.xp + extra.xp,
    answered: base.answered + extra.answered,
    correct: base.correct + extra.correct,
    sessions: base.sessions + extra.sessions,
    words: { ...base.words, ...extra.words },
    daily,
    // نقاط الضعف: نجمعها، وعند التعارض نأخذ الأضعف (الصندوق الأقل) — الأحوط للتعلّم
    srs: Object.fromEntries(Object.entries({ ...base.srs, ...extra.srs }).map(([k]) => {
      const a = base.srs[k], b = extra.srs[k];
      return [k, !a ? b : !b ? a : a.box <= b.box ? a : b];
    })),
    srsMastered: base.srsMastered + extra.srsMastered,
    placementDone: base.placementDone || extra.placementDone,
  };
  merged.bestStreak = Math.max(base.bestStreak, extra.bestStreak, computeStreak(daily));
  return merged;
}
const hasActivity = (d: LearnerData) => d.sessions > 0 || d.answered > 0 || Object.keys(d.srs).length > 0;

async function sync() {
  let uid: string | null = null;
  try {
    const { data } = await supabase.auth.getSession();
    uid = data.session?.user?.id ?? null;
  } catch { uid = null; }

  if (!uid) { userId = null; state = settleHearts(read(KEY_GUEST)); emit(); return; }

  userId = uid;
  const cached = read(keyFor(uid));
  const guest = read(KEY_GUEST);
  state = settleHearts(hasActivity(guest) ? addInto(cached, guest) : cached);
  emit();

  try {
    const { data, error } = await supabase.from("learner_stats").select("data").eq("user_id", uid).maybeSingle();
    if (error) throw error;
    // الحساب هو المرجع؛ ونضيف إليه ما جمعه الزائر على هذا الجهاز (مرة واحدة)
    const remote = data?.data ? normalize(data.data as Partial<LearnerData>) : cached;
    let next = hasActivity(guest) ? addInto(remote, guest) : remote;
    // القلوب: حالة الحساب (أو الجهاز إن لم يوجد سجل بعد)
    if (!data?.data) next = { ...next, hearts: state.hearts, heartsAt: state.heartsAt };
    state = settleHearts(next);
    writeLocal();
    try { localStorage.removeItem(KEY_GUEST); } catch { /* ignore */ }
    emit();
    pushRemote();
  } catch (e) {
    console.warn("[learner-stats] تعذّر التحميل من الحساب — نعمل بالنسخة المحلية:", (e as Error)?.message);
  }
}

let started = false;
function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  sync();
  supabase.auth.onAuthStateChange((event: string) => {
    if (event === "SIGNED_IN" || event === "SIGNED_OUT") sync();
  });
  // استعادة القلوب مع مرور الوقت
  window.setInterval(() => {
    const s = settleHearts(state);
    if (s !== state && (s.hearts !== state.hearts || s.heartsAt !== state.heartsAt)) commit(s);
  }, 15_000);
}

// ── واجهة الاستخدام ──
export function useLearner() {
  const [, force] = useState(0);
  useEffect(() => {
    start();
    const l = () => force(n => n + 1);
    listeners.add(l);
    const offPro = onProChange(l);
    return () => { listeners.delete(l); offPro(); };
  }, []);
  const d = state;
  const pro = isProNow();
  return {
    data: d,
    signedIn: !!userId,
    isPro: pro,
    hearts: pro ? MAX_HEARTS : d.hearts,
    nextHeartAt: pro ? null : nextHeartAt(d),
    streak: computeStreak(d.daily),
    accuracy: d.answered > 0 ? Math.round((d.correct / d.answered) * 100) : 0,
  };
}

/** خسارة قلب (خطأ في جولة أساسية). يعيد عدد القلوب المتبقية. */
export function loseHeart(now = Date.now()): number {
  if (isProNow()) return MAX_HEARTS;            // Pro: قلوب لا نهائية
  const s = settleHearts(state, now);
  if (s.hearts <= 0) { commit(s); return 0; }
  const hearts = s.hearts - 1;
  // نفدت: تبدأ ساعة الاستعادة الكاملة الآن. غير ذلك: يبدأ المؤقّت إن لم يكن يعمل.
  commit({ ...s, hearts, heartsAt: hearts === 0 ? now : (s.heartsAt || now) });
  return hearts;
}

/** إضافة قلوب (مكافأة إعلان مثلاً) */
export function gainHearts(n = 1, now = Date.now()) {
  const s = settleHearts(state, now);
  const hearts = Math.min(MAX_HEARTS, s.hearts + n);
  commit({ ...s, hearts, heartsAt: hearts >= MAX_HEARTS ? 0 : (s.hearts === 0 ? now : s.heartsAt) });
}

export function currentHearts(): number {
  if (isProNow()) return MAX_HEARTS;
  return settleHearts(state).hearts;
}

/** تعديل بيانات المتعلّم من وحدة أخرى (المراجعة الذكية، تحديد المستوى) — يُحفظ ويُزامَن */
export function updateLearner(fn: (d: LearnerData) => LearnerData) {
  commit(fn(settleHearts(state)));
}
/** قراءة فورية (خارج React) */
export const learnerSnapshot = () => state;

/** تسجيل جولة منتهية (اكتملت أو نفدت قلوبها) */
export function recordRun(run: { xp: number; answered: number; correct: number; words: { en: string; ar: string }[] }) {
  if (run.answered <= 0) return;
  const today = dayKey();
  const s = settleHearts(state);
  const day = s.daily[today] ?? { xp: 0, answered: 0, correct: 0 };
  const daily = { ...s.daily, [today]: { xp: day.xp + run.xp, answered: day.answered + run.answered, correct: day.correct + run.correct } };
  const words = { ...s.words };
  for (const w of run.words) if (w?.en) words[w.en.toLowerCase()] = w.ar;
  const next: LearnerData = {
    ...s,
    xp: s.xp + run.xp,
    answered: s.answered + run.answered,
    correct: s.correct + run.correct,
    sessions: s.sessions + 1,
    words, daily,
    bestStreak: Math.max(s.bestStreak, computeStreak(daily, today)),
  };
  commit(next);
  // نسخة في جدول user_stats (تقرأها لوحة الإدارة: النقاط والسلسلة)
  if (userId && run.xp > 0) addXp(userId, run.xp, run.answered).catch(() => {});
}
