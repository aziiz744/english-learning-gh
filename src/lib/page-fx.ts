// ════════════════════════════════════════════════════════════════
//  حركات الانتقال بين الصفحات (أسلوب iOS)
//  - push: الصفحة الجديدة تدخل من اليسار (اتجاه القراءة العربي)
//  - pop : الرجوع — تدخل من اليمين
//  - tab : تبديل تبويبات الشريط السفلي — تلاشٍ ناعم
//  - zoom: البطاقة المضغوطة تكبر وتصير هي الشاشة الجديدة
//  - phase: تغيّر المرحلة داخل الصفحة (شرح ← تمارين ← نتيجة)
//  كل الحركات transform/opacity/clip-path فقط (تُرسم على كرت الشاشة بلا تقطيع)
//  ولا يبقى أي transform بعد انتهاء الحركة (حتى لا تتأثر العناصر الثابتة position:fixed)
// ════════════════════════════════════════════════════════════════

export type PageFx = "push" | "pop" | "tab" | "zoom" | "phase" | "none";

const IOS_EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

export const prefersReducedMotion = () => {
  try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { return false; }
};

// ── مصدر التكبير: آخر بطاقة ضغطها المستخدم وعليها data-zoom ──
let origin: { rect: DOMRect; at: number; radius: number } | null = null;
let installed = false;
export function installZoomCapture() {
  if (installed || typeof document === "undefined") return;
  installed = true;
  document.addEventListener("click", e => {
    const el = (e.target as Element | null)?.closest?.("[data-zoom]") as HTMLElement | null;
    if (!el) return;
    const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 20;
    origin = { rect: el.getBoundingClientRect(), at: performance.now(), radius: r };
  }, true);
}
function takeOrigin() {
  const o = origin; origin = null;
  return o && performance.now() - o.at < 1200 ? o : null;
}

// ── اتجاه التنقّل: سجلّ بسيط + زر الرجوع في المتصفّح/الجوال ──
const stack: string[] = [];
let popFlag = false;
if (typeof window !== "undefined") window.addEventListener("popstate", () => { popFlag = true; });

export function fxForNavigation(prev: string | null, next: string, tabs: string[]): PageFx {
  const wasPop = popFlag; popFlag = false;
  if (prev === null) { stack.push(next); return "none"; }
  const back = wasPop || stack[stack.length - 2] === next;
  if (back) { while (stack.length && stack[stack.length - 1] !== next) stack.pop(); if (!stack.length) stack.push(next); }
  else stack.push(next);
  if (stack.length > 40) stack.splice(0, stack.length - 40);
  if (tabs.includes(prev) && tabs.includes(next)) return "tab";
  return back ? "pop" : "push";
}

/** تشغيل حركة الدخول على عنصر الصفحة */
export function playEnter(el: HTMLElement | null, fx: PageFx) {
  if (!el || fx === "none" || typeof el.animate !== "function") return;
  el.getAnimations?.().forEach(a => a.cancel());
  if (prefersReducedMotion()) {
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: "ease-out" });
    return;
  }
  const o = takeOrigin();
  if (o && (fx === "push" || fx === "phase")) {
    // البطاقة تكبر لتملأ الشاشة: قصّ يبدأ بحدود البطاقة وينفتح للصفحة كاملة
    const box = el.getBoundingClientRect();
    const t = Math.max(0, o.rect.top - box.top), l = Math.max(0, o.rect.left - box.left);
    const b = Math.max(0, box.bottom - o.rect.bottom), r = Math.max(0, box.right - o.rect.right);
    el.animate([
      { clipPath: `inset(${t}px ${r}px ${b}px ${l}px round ${o.radius}px)`, opacity: 0.6 },
      { clipPath: `inset(0px 0px 0px 0px round 0px)`, opacity: 1 },
    ], { duration: 420, easing: IOS_EASE });
    return;
  }
  const frames: Record<Exclude<PageFx, "none" | "zoom">, Keyframe[]> = {
    push: [{ transform: "translateX(-34px)", opacity: 0 }, { transform: "none", opacity: 1 }],
    pop: [{ transform: "translateX(34px)", opacity: 0 }, { transform: "none", opacity: 1 }],
    tab: [{ transform: "scale(0.985)", opacity: 0 }, { transform: "none", opacity: 1 }],
    phase: [{ transform: "translateY(12px)", opacity: 0 }, { transform: "none", opacity: 1 }],
  };
  const k = fx === "zoom" ? "push" : fx;
  el.animate(frames[k], { duration: k === "tab" ? 240 : 340, easing: IOS_EASE });
}

/** حركة تغيّر المرحلة داخل صفحة (تُستدعى من الصفحة نفسها) */
export function playPhase() {
  playEnter(document.querySelector<HTMLElement>("[data-page-root]"), "phase");
}

/** تحميل الصفحات الأساسية مسبقاً حتى لا تظهر شاشة التحميل أثناء التنقّل */
export function prefetch(loaders: (() => Promise<unknown>)[]) {
  const run = () => loaders.forEach(l => l().catch(() => {}));
  const w = window as unknown as { requestIdleCallback?: (cb: () => void) => void };
  if (w.requestIdleCallback) w.requestIdleCallback(run); else window.setTimeout(run, 1500);
}
