import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { motion } from "framer-motion";
import { Owl, type OwlMood } from "@/components/owl";
import { useGrammarProgress } from "@/lib/grammar-progress";
import { useLearner } from "@/lib/learner-stats";
import { hapticLight } from "@/lib/native";
import { FeatureTile, FEATURE_COLORS, type FeatureName } from "@/components/feature-icons";

// ════════════════════════════════════════════════════════════════
//  جولة تعريفية للمتعلّم الجديد
//  الشاشة تُظلَّل كاملة ويبقى «ضوء» على عنصر واحد مع فقاعة البومة تشرحه:
//   ١) خانة «القواعد» في الشريط السفلي — لازم يضغطها بنفسه ليبدأ
//   ٢) بعدها أهم النقاط: مسار القواعد، زر البدء، القلوب، النقاط والسلسلة، تقدّمي، المزيد
//  تظهر مرة واحدة لمن ليس عنده أي تقدّم، وتُعاد من «المزيد ← جولة تعريفية».
//  العناصر تُحدَّد بخاصية data-tour في الصفحات (لا تعتمد على ترتيب أو أسماء CSS).
// ════════════════════════════════════════════════════════════════

const DONE_KEY = "owlio.tour.v1";
const START_EVENT = "owlio:tour-start";

/** إعادة تشغيل الجولة (من «المزيد») */
export function startTour() {
  try { localStorage.removeItem(DONE_KEY); } catch { /* ignore */ }
  window.dispatchEvent(new Event(START_EVENT));
}

interface Step {
  targets: string[] | null;    // عناصر data-tour (يُضاء مجموعها) — null = بطاقة في الوسط
  title: string;
  body: string;
  mood?: OwlMood;
  icon: FeatureName;           // أيقونة المزية (رسمة خاصة بدل الإيموجي)
  tone: keyof typeof FEATURE_COLORS;
  tap?: boolean;               // لازم يضغط العنصر بنفسه ليكمل
  final?: boolean;
}

const STEPS: Step[] = [
  { targets: ["nav-rules"], tap: true, mood: "wave", icon: "hello", tone: "teal",
    title: "أهلاً فيك في Owlio!",
    body: "من هنا تدخل صفحة القواعد — فيها تتعلّم كل قاعدة وتتدرّب عليها خطوة بخطوة. اضغطها عشان نبدأ." },
  { targets: ["rule-card"], icon: "path", tone: "blue",
    title: "مسار القواعد",
    body: "القواعد مرتّبة من الأسهل للأصعب. كل قاعدة فيها ٤ مراحل، ولما تجتازها كلها تنفتح القاعدة اللي بعدها." },
  { targets: ["start"], icon: "start", tone: "teal",
    title: "ابدأ من حيث وقفت",
    body: "هذا الزر يوديك مباشرة للمرحلة اللي وصلت لها — ما تحتاج تدوّر." },
  { targets: ["hearts"], icon: "heart", tone: "rose",
    title: "القلوب",
    body: "عندك ٥ قلوب، وكل خطأ ينقص قلب. يرجع لك قلب كل ساعة، أو تاخذه فوراً بمشاهدة إعلان قصير." },
  { targets: ["xp", "streak"], icon: "streak", tone: "orange",
    title: "النقاط والسلسلة",
    body: "كل إجابة صحيحة تعطيك نقاط، والسلسلة تزيد كل يوم تتدرّب فيه — حاول ما تقطعها!" },
  { targets: ["nav-progress"], icon: "progress", tone: "blue",
    title: "تقدّمي",
    body: "هنا مستواك الحقيقي من A1 إلى C1 — ما يرتفع إلا لما تتقن القواعد فعلاً، مو بكثرة النقاط." },
  { targets: ["nav-more"], icon: "more", tone: "purple",
    title: "المزيد",
    body: "حسابك وعضوية Pro (قلوب بلا حدود وبدون إعلانات) — ومن هنا تقدر تعيد هذي الجولة متى ما بغيت." },
  { targets: null, final: true, mood: "cheer", icon: "ready", tone: "orange",
    title: "جاهز!",
    body: "ابدأ أول قاعدة الحين — أو إذا عندك خلفية بالإنجليزي، حدّد مستواك ونتخطّى اللي تعرفه. والبومة معك كل ما احتجت." },
];

type Rect = { top: number; left: number; width: number; height: number; radius: number };

/** العنصر الظاهر فعلاً بهذا الاسم (قد يوجد نسختان: الجوال والكمبيوتر) */
function findTarget(name: string): HTMLElement | null {
  const all = Array.from(document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`));
  return all.find(el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; }) ?? null;
}
function unionRect(els: HTMLElement[]): Rect | null {
  if (!els.length) return null;
  let t = Infinity, l = Infinity, b = -Infinity, r = -Infinity;
  for (const el of els) { const x = el.getBoundingClientRect(); t = Math.min(t, x.top); l = Math.min(l, x.left); b = Math.max(b, x.bottom); r = Math.max(r, x.right); }
  const radius = els.length === 1 ? Math.max(14, parseFloat(getComputedStyle(els[0]).borderTopLeftRadius) || 0) : 14;
  const pad = 7;
  return { top: t - pad, left: l - pad, width: r - l + pad * 2, height: b - t + pad * 2, radius: radius + pad };
}
const isFixed = (el: HTMLElement) => {
  for (let e: HTMLElement | null = el; e; e = e.parentElement) if (getComputedStyle(e).position === "fixed") return true;
  return false;
};

export function OnboardingTour({ location, paused, navigate }: { location: string; paused: boolean; navigate: (to: string) => void }) {
  const { progress, loaded } = useGrammarProgress();
  const { data } = useLearner();
  const [step, setStep] = useState<number | null>(null);
  const [rect, setRect] = useState<Rect | null>(null);
  const [vp, setVp] = useState({ w: 0, h: 0 });
  const raf = useRef(0);

  // ── متى تبدأ: متعلّم جديد فعلاً، بعد شاشة الترحيب، وهو في صفحة القواعد ──
  useEffect(() => {
    if (step !== null || !loaded) return;
    let done = false;
    try { done = localStorage.getItem(DONE_KEY) === "done"; } catch { /* ignore */ }
    if (done) return;
    const isNew = Object.keys(progress).length === 0 && data.answered === 0;
    if (!isNew) { try { localStorage.setItem(DONE_KEY, "done"); } catch { /* ignore */ } return; }
    if (location !== "/" || paused) return;
    const iv = window.setInterval(() => {
      let splashDone = true;
      try { splashDone = !!sessionStorage.getItem("splashShown"); } catch { /* ignore */ }
      if (splashDone) { window.clearInterval(iv); window.setTimeout(() => setStep(0), 700); }
    }, 300);
    return () => window.clearInterval(iv);
  }, [loaded, progress, data.answered, location, paused, step]);

  // إعادة التشغيل من «المزيد»
  useEffect(() => {
    const go = () => window.setTimeout(() => setStep(0), 450);
    window.addEventListener(START_EVENT, go);
    return () => window.removeEventListener(START_EVENT, go);
  }, []);

  const finish = () => {
    try { localStorage.setItem(DONE_KEY, "done"); } catch { /* ignore */ }
    setStep(null); setRect(null);
  };

  const cur = step !== null ? STEPS[step] : null;

  // ── تتبّع مكان العنصر المضاء (يتحرّك مع التمرير والحركات) ──
  useLayoutEffect(() => {
    cancelAnimationFrame(raf.current);
    if (!cur || paused) return;
    if (!cur.targets) { setRect(null); return; }
    const els = cur.targets.map(findTarget).filter(Boolean) as HTMLElement[];
    if (!els.length) {
      // العنصر غير موجود في هذه الشاشة (مثلاً القلوب على الكمبيوتر) — نتخطّاه
      setStep(s => (s === null ? null : s + 1 < STEPS.length ? s + 1 : null));
      return;
    }
    if (!isFixed(els[0])) {
      const r = els[0].getBoundingClientRect();
      if (r.top < 70 || r.bottom > window.innerHeight - 260) els[0].scrollIntoView({ behavior: "smooth", block: "center" });
    }
    const loop = () => {
      const r = unionRect(els);
      setRect(prev => (prev && r && Math.abs(prev.top - r.top) < 0.5 && Math.abs(prev.left - r.left) < 0.5 &&
        Math.abs(prev.width - r.width) < 0.5 && Math.abs(prev.height - r.height) < 0.5 ? prev : r));
      setVp(v => (v.w === window.innerWidth && v.h === window.innerHeight ? v : { w: window.innerWidth, h: window.innerHeight }));
      raf.current = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf.current);
  }, [step, paused, location]);

  // ── خطوة «اضغطها بنفسك»: ننتظر ضغطته على العنصر المضاء ──
  useEffect(() => {
    if (!cur?.tap || !cur.targets) return;
    const onClick = (e: MouseEvent) => {
      const el = cur.targets!.map(findTarget).find(x => x && x.contains(e.target as Node));
      if (el) { hapticLight(); window.setTimeout(() => setStep(s => (s === null ? null : s + 1)), 420); }
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [step]);

  if (!cur || paused) return null;

  const next = () => { hapticLight(); setStep(s => (s === null ? null : s + 1 < STEPS.length ? s + 1 : null)); };
  const startLearning = () => { finish(); window.setTimeout(() => findTarget("start")?.click(), 120); };
  // المتعلّم الجديد يقدر يحدّد مستواه بدل البدء من الصفر
  const canPlace = !data.placementDone && Object.keys(progress).length === 0;
  const startPlacement = () => { finish(); navigate("/grammar/placement"); };

  const W = vp.w || window.innerWidth, H = vp.h || window.innerHeight;
  const dim = "rgba(6, 22, 30, 0.74)";
  const T = "all .38s cubic-bezier(.32,.72,0,1)";
  // مكان الفقاعة: فوق العنصر إن كان في النصف السفلي، وتحته إن كان فوق
  const below = rect ? rect.top + rect.height / 2 < H / 2 : false;
  const bubbleW = Math.min(360, W - 24);
  const cx = rect ? rect.left + rect.width / 2 : W / 2;
  const bubbleLeft = Math.max(12, Math.min(W - bubbleW - 12, cx - bubbleW / 2));
  const arrowX = Math.max(22, Math.min(bubbleW - 22, cx - bubbleLeft));
  const dots = STEPS.length;

  // الغلاف يحدّد المكان، والداخل يتحرّك (حتى لا تتعارض حركة الدخول مع التوسيط)
  const place: CSSProperties = rect
    ? { left: bubbleLeft, ...(below ? { top: rect.top + rect.height + 16 } : { bottom: H - rect.top + 16 }) }
    : { left: 0, right: 0, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center" };
  const bubble = (
    <div key={step} style={{ position: "fixed", zIndex: 402, ...place, pointerEvents: "none" }}>
    <motion.div role="dialog" aria-live="polite"
      initial={{ opacity: 0, y: rect ? (below ? -10 : 10) : 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 30, delay: 0.12 }}
      style={{
        position: "relative", width: bubbleW, direction: "rtl", pointerEvents: "auto",
        background: "hsl(var(--card))", borderRadius: 22, padding: "14px 14px 12px",
        boxShadow: "0 18px 50px rgba(0,0,0,0.35)", border: "1.5px solid rgba(255,255,255,0.6)",
      }}>
      {rect && (
        <div style={{ position: "absolute", left: arrowX - 9, width: 18, height: 18, background: "hsl(var(--card))", transform: "rotate(45deg)",
          ...(below ? { top: -8 } : { bottom: -8 }), borderRadius: 3 }} />
      )}
      <div style={{ display: "flex", gap: 10, alignItems: "flex-start", position: "relative" }}>
        <Owl mood={cur.mood ?? "idle"} size={cur.final ? 64 : 52} interactive={false} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 16.5, fontWeight: 900, color: "hsl(var(--foreground))", marginBottom: 4 }}>
            <FeatureTile name={cur.icon} size={28} color={FEATURE_COLORS[cur.tone][0]} dark={FEATURE_COLORS[cur.tone][1]} />
            {cur.title}
          </div>
          <div style={{ fontSize: 13.8, lineHeight: 1.65, color: "hsl(var(--muted-foreground))", fontWeight: 600 }}>{cur.body}</div>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 12, position: "relative" }}>
        <div style={{ display: "flex", gap: 4, flex: 1 }}>
          {Array.from({ length: dots }, (_, i) => (
            <span key={i} style={{ width: i === step ? 16 : 6, height: 6, borderRadius: 3, transition: "all .3s",
              background: i <= step! ? "hsl(var(--primary))" : "hsl(var(--muted))" }} />
          ))}
        </div>
        {!cur.final && (
          <button data-nopress onClick={finish}
            style={{ background: "none", border: "none", color: "hsl(var(--muted-foreground))", fontWeight: 700, fontSize: 13, cursor: "pointer", padding: "8px 4px" }}>
            تخطّي
          </button>
        )}
        {cur.final && canPlace && (
          <button data-nopress onClick={startPlacement}
            style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "none", border: "none", color: "#C97A06", fontWeight: 800, fontSize: 13, cursor: "pointer", padding: "8px 2px" }}>
            <FeatureTile name="target" size={22} color={FEATURE_COLORS.gold[0]} dark={FEATURE_COLORS.gold[1]} radius={7} />
            عندي خلفية
          </button>
        )}
        {cur.tap ? (
          <span style={{ fontSize: 13, fontWeight: 900, color: "hsl(var(--primary))", padding: "8px 4px" }}>اضغط الخانة المضيئة</span>
        ) : (
          <button onClick={cur.final ? startLearning : next}
            style={{ background: "hsl(var(--primary))", color: "#fff", border: "none", borderRadius: 13, padding: "9px 18px",
              fontWeight: 900, fontSize: 14.5, cursor: "pointer", boxShadow: "0 3px 0 hsl(var(--primary) / 0.55)" }}>
            {cur.final ? "ابدأ التدريب ←" : "التالي ←"}
          </button>
        )}
      </div>
    </motion.div>
    </div>
  );

  return (
    <div aria-hidden={false} style={{ position: "fixed", inset: 0, zIndex: 400, pointerEvents: "none" }}>
      <style>{`@keyframes owlio-tour-pulse{0%{box-shadow:0 0 0 0 rgba(255,197,49,.75)}70%{box-shadow:0 0 0 14px rgba(255,197,49,0)}100%{box-shadow:0 0 0 0 rgba(255,197,49,0)}}
        @media (prefers-reduced-motion: reduce){.owlio-tour-ring{animation:none!important}}`}</style>
      {rect ? (
        <>
          {/* التظليل: ظلّ ضخم حول «ثقب» بزوايا دائرية بشكل العنصر */}
          <div style={{ position: "fixed", left: rect.left, top: rect.top, width: rect.width, height: rect.height, borderRadius: rect.radius,
            boxShadow: `0 0 0 200vmax ${dim}`, transition: T, pointerEvents: "none" }} />
          {/* أربع مناطق شفّافة حول الثقب — تمنع الضغط خارج العنصر المضاء */}
          <div style={{ position: "fixed", left: 0, top: 0, width: W, height: Math.max(0, rect.top), pointerEvents: "auto", transition: T }} />
          <div style={{ position: "fixed", left: 0, top: rect.top + rect.height, width: W, height: Math.max(0, H - rect.top - rect.height), pointerEvents: "auto", transition: T }} />
          <div style={{ position: "fixed", left: 0, top: rect.top, width: Math.max(0, rect.left), height: rect.height, pointerEvents: "auto", transition: T }} />
          <div style={{ position: "fixed", left: rect.left + rect.width, top: rect.top, width: Math.max(0, W - rect.left - rect.width), height: rect.height, pointerEvents: "auto", transition: T }} />
          {/* حلقة مضيئة حول العنصر (+ تغطية شفافة تمنع ضغطه إلا في خطوة «اضغطها») */}
          <div className="owlio-tour-ring" style={{ position: "fixed", left: rect.left, top: rect.top, width: rect.width, height: rect.height,
            borderRadius: rect.radius, border: "3px solid #FFC531", transition: T,
            animation: "owlio-tour-pulse 1.6s ease-out infinite", pointerEvents: cur.tap ? "none" : "auto" }} />
        </>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ position: "fixed", inset: 0, background: dim, pointerEvents: "auto" }} />
      )}
      {bubble}
    </div>
  );
}
