import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

// ════════════════════════════════════════════════════════════════
//  حالة عضوية Pro — المصدر الوحيد لكل التطبيق
//
//  تُمنح من لوحة الإدارة (user_stats.is_pro + pro_expires_at).
//  العضوية فعّالة إذا: is_pro = true وتاريخ الانتهاء لم يمر (أو بلا تاريخ = دائمة).
//
//  مزايا Pro (كلها تقرأ من هنا):
//   • قلوب لا نهائية (الدروس + القواعد)       → learner-stats / lesson-detail
//   • بدون إعلانات                              → rewarded-ad / hearts-ui
//   • قصص القراءة                               → reading
//   • المعلّم الذكي                              → teacher
//   • شارة Pro                                   → layout / dashboard
//
//  تُحدَّث تلقائياً: عند الدخول/الخروج، عند الرجوع للتطبيق، وكل 5 دقائق —
//  فإذا منحها المدير يحصل عليها المستخدم بدون إعادة تسجيل دخول.
// ════════════════════════════════════════════════════════════════

export interface ProState {
  loaded: boolean;
  isPro: boolean;
  expiresAt: string | null;   // null مع isPro = عضوية دائمة
}

let state: ProState = { loaded: false, isPro: false, expiresAt: null };
let uid: string | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(l => l());
const cacheKey = (id: string) => `owlio.pro.${id}`;

export function proActive(isPro: boolean | null | undefined, expiresAt: string | null | undefined, now = Date.now()): boolean {
  if (!isPro) return false;
  if (!expiresAt) return true;
  return new Date(expiresAt).getTime() > now;
}

function set(next: ProState) {
  const changed = next.isPro !== state.isPro || next.expiresAt !== state.expiresAt || next.loaded !== state.loaded;
  state = next;
  if (uid) { try { localStorage.setItem(cacheKey(uid), JSON.stringify({ isPro: next.isPro, expiresAt: next.expiresAt })); } catch { /* ignore */ } }
  if (changed) emit();
}

/** إعادة قراءة العضوية من الحساب */
export async function refreshPro(): Promise<void> {
  let id: string | null = null;
  try { id = (await supabase.auth.getSession()).data.session?.user?.id ?? null; } catch { id = null; }
  if (!id) { uid = null; set({ loaded: true, isPro: false, expiresAt: null }); return; }

  if (id !== uid) {
    uid = id;
    // عرض فوري من آخر حالة محفوظة على الجهاز (يعمل بدون إنترنت)
    try {
      const c = JSON.parse(localStorage.getItem(cacheKey(id)) || "null");
      if (c) set({ loaded: true, isPro: proActive(c.isPro, c.expiresAt), expiresAt: c.expiresAt ?? null });
    } catch { /* ignore */ }
  }
  try {
    const { data, error } = await supabase.from("user_stats").select("is_pro, pro_expires_at").eq("user_id", id).maybeSingle();
    if (error) throw error;
    set({ loaded: true, isPro: proActive(data?.is_pro, data?.pro_expires_at), expiresAt: data?.pro_expires_at ?? null });
  } catch (e) {
    console.warn("[pro] تعذّر التحقق من العضوية — نستخدم آخر حالة معروفة:", (e as Error)?.message);
    if (!state.loaded) set({ ...state, loaded: true });
  }
}

let started = false;
function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  refreshPro();
  supabase.auth.onAuthStateChange((event: string) => {
    if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "TOKEN_REFRESHED") refreshPro();
  });
  if (typeof document !== "undefined")
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") refreshPro(); });
  window.setInterval(refreshPro, 5 * 60 * 1000);
  // انتهاء العضوية أثناء الاستخدام
  window.setInterval(() => {
    if (state.isPro && state.expiresAt && !proActive(true, state.expiresAt)) set({ ...state, isPro: false });
  }, 60 * 1000);
}

/** قراءة فورية (بدون React) — تُستخدم في منطق القلوب والإعلانات */
export function isProNow(): boolean {
  start();
  return state.isPro && proActive(true, state.expiresAt);
}

export function onProChange(l: () => void): () => void {
  start();
  listeners.add(l);
  return () => { listeners.delete(l); };
}

export function useProStatus() {
  const [, force] = useState(0);
  useEffect(() => onProChange(() => force(n => n + 1)), []);
  start();
  const daysLeft = state.isPro && state.expiresAt
    ? Math.max(0, Math.ceil((new Date(state.expiresAt).getTime() - Date.now()) / 86_400_000))
    : null;
  return { ...state, isPro: isProNow(), daysLeft, lifetime: state.isPro && !state.expiresAt };
}
