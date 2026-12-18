import { useEffect, useState } from "react";

// ════════════════════════════════════════════════════════════════
// useKeyboardViewport — يتتبّع المساحة المرئية الفعلية فوق لوحة المفاتيح
//
// لماذا؟ في آيفون (Safari / التطبيق المثبّت) لا تتقلّص 100dvh ولا 100vh عند
// ظهور لوحة المفاتيح؛ بل يدفع النظام الصفحة كلها للأعلى فيختلّ الترتيب.
// visualViewport هو المصدر الوحيد الدقيق لارتفاع الجزء المرئي وموضعه.
// ════════════════════════════════════════════════════════════════

export interface KeyboardViewport {
  height: number;        // ارتفاع الجزء المرئي (يتقلّص مع الكيبورد)
  offsetTop: number;     // إزاحة الجزء المرئي عند تمرير النظام للصفحة
  keyboardOpen: boolean; // هل لوحة المفاتيح ظاهرة
}

const isTouch = () =>
  typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;

const isTextField = (el: Element | null) =>
  !!el && (el.tagName === "TEXTAREA" ||
    (el.tagName === "INPUT" && !["button", "checkbox", "radio", "submit", "range"].includes((el as HTMLInputElement).type)));

// أكبر ارتفاع رأيناه لكل عرض (يمثّل الشاشة بدون كيبورد) — يميّز التقلّص الناتج عن الكيبورد
const fullHeightByWidth = new Map<number, number>();

function measure(): KeyboardViewport {
  if (typeof window === "undefined") return { height: 0, offsetTop: 0, keyboardOpen: false };
  const vv = window.visualViewport;
  const height = Math.round(vv ? vv.height : window.innerHeight);
  const offsetTop = Math.round(vv ? vv.offsetTop : 0);
  const w = window.innerWidth;
  const full = Math.max(fullHeightByWidth.get(w) ?? 0, window.innerHeight, height);
  fullHeightByWidth.set(w, full);
  const shrunk = full - height > 150;
  // متصفحات قديمة بلا visualViewport: نعتمد على تركيز حقل نصي في جهاز لمس
  const focusedFallback = !vv && isTouch() && isTextField(document.activeElement);
  return { height, offsetTop, keyboardOpen: shrunk || focusedFallback };
}

export function useKeyboardViewport(): KeyboardViewport {
  const [state, setState] = useState<KeyboardViewport>(measure);

  useEffect(() => {
    let raf = 0;
    // لوحة المفاتيح في iOS تظهر بحركة (~٣٠٠–٥٠٠ ملّي ثانية) وقد تصل آخر قراءة قبل الاستقرار؛
    // لذلك نعيد القياس بعد انتهاء الحركة حتى لا يبقى ارتفاع/إزاحة قديمة
    let settle: number[] = [];
    const updateSettled = () => {
      update();
      settle.forEach(t => window.clearTimeout(t));
      settle = [180, 420, 750].map(d => window.setTimeout(update, d));
    };
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const next = measure();
        // عند إغلاق الكيبورد يترك iOS الصفحة أحياناً مُزاحة — نعيدها لمكانها
        if (!next.keyboardOpen && window.scrollY !== 0) window.scrollTo(0, 0);
        setState(prev =>
          prev.height === next.height && prev.offsetTop === next.offsetTop && prev.keyboardOpen === next.keyboardOpen
            ? prev : next);
      });
    };
    const vv = window.visualViewport;
    vv?.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);
    document.addEventListener("focusin", updateSettled);
    document.addEventListener("focusout", updateSettled);
    vv?.addEventListener("resize", updateSettled);
    update();
    return () => {
      cancelAnimationFrame(raf);
      settle.forEach(t => window.clearTimeout(t));
      vv?.removeEventListener("resize", updateSettled);
      document.removeEventListener("focusin", updateSettled);
      document.removeEventListener("focusout", updateSettled);
      vv?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
    };
  }, []);

  return state;
}
