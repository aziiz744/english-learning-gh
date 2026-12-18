import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Owl } from "@/components/owl";
import { FeatureIcon } from "@/components/feature-icons";
import { MAX_HEARTS } from "@/lib/learner-stats";

// ════════════════════════════════════════════════════════════════
//  واجهات القلوب: أيقونة ثلاثية الأبعاد + عدّاد الاستعادة +
//  شاشة "نفدت قلوبك" + نافذة القلوب من الشريط العلوي
// ════════════════════════════════════════════════════════════════

export function HeartIcon({ size = 18, filled = true, color }: { size?: number; filled?: boolean; color?: string }) {
  const id = color ? `hrt-${color.replace("#", "")}` : filled ? "hrt-red" : "hrt-empty";
  const [a, b] = color ? [color, color] : filled ? ["#FF6B7A", "#E11D48"] : ["#E2E8F0", "#CBD5E1"];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <path d="M12 21.2C5.2 15.6 2.6 12 2.6 8.4 2.6 5.4 4.9 3.2 7.8 3.2c1.8 0 3.2.9 4.2 2.3 1-1.4 2.4-2.3 4.2-2.3 2.9 0 5.2 2.2 5.2 5.2 0 3.6-2.6 7.2-9.4 12.8Z"
        fill={`url(#${id})`} opacity={filled || color ? 1 : 1} />
      {filled && <path d="M7.6 6.2c-1.3.2-2.2 1.2-2.3 2.4" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.6" strokeLinecap="round" />}
    </svg>
  );
}

/** قلب Pro الذهبي مع ∞ */
export function ProHeartBadge({ size = 17 }: { size?: number }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
      <HeartIcon size={size} color="#F59E0B" />
      <span style={{ color: "#D97706", fontWeight: 900, fontSize: size * 0.95, lineHeight: 1 }}>∞</span>
    </span>
  );
}

/** بطاقة دعوة لعضوية Pro (تظهر لغير المشتركين عند نفاد القلوب) */
export function ProInvite({ onPro, compact = false }: { onPro: () => void; compact?: boolean }) {
  return (
    <motion.button whileTap={{ y: 2 }} onClick={onPro}
      style={{ width: "100%", textAlign: "right", direction: "rtl", cursor: "pointer", fontFamily: "inherit",
        display: "flex", alignItems: "center", gap: 12, padding: compact ? "11px 13px" : "13px 14px", borderRadius: 18,
        background: "linear-gradient(135deg,#FFF7E0,#FDE7B0)", borderStyle: "solid", borderWidth: "1.5px 1.5px 3.5px 1.5px",
        borderColor: "#F5C451 #F5C451 #D9A21E #F5C451" }}>
      <span style={{ width: 42, height: 42, borderRadius: 14, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
        background: "linear-gradient(150deg,#FBBF24,#D97706)", boxShadow: "inset 0 -3px 0 rgba(0,0,0,0.15)" }}><FeatureIcon name="crown" size={36} ink="#B45309" /></span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: "block", fontSize: 14.5, fontWeight: 900, color: "#7C4A03" }}>جرّب Owlio Pro</span>
        <span style={{ display: "block", fontSize: 12.5, fontWeight: 700, color: "#92600A", lineHeight: 1.6, marginTop: 1 }}>
          قلوب لا نهائية وبدون إعلانات — تدرّب بلا توقّف
        </span>
      </span>
      <span style={{ fontSize: 18, fontWeight: 900, color: "#B7791F" }}>‹</span>
    </motion.button>
  );
}

export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), ms); return () => window.clearInterval(t); }, [ms]);
  return now;
}

export function formatCountdown(msLeft: number): string {
  const s = Math.max(0, Math.ceil(msLeft / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  const mm = String(m).padStart(2, "0"), ss = String(sec).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

function HeartsRow({ hearts, size = 30 }: { hearts: number; size?: number }) {
  return (
    <div style={{ display: "flex", justifyContent: "center", gap: 6, direction: "rtl" }}>
      {Array.from({ length: MAX_HEARTS }, (_, i) => (
        <motion.span key={i} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.05 * i, type: "spring", stiffness: 420, damping: 16 }}>
          <HeartIcon size={size} filled={i < hearts} />
        </motion.span>
      ))}
    </div>
  );
}

const btnPrimary = { width: "100%", padding: "15px", borderRadius: 16, border: "none", fontWeight: 900, fontSize: 16, cursor: "pointer" } as const;

/** شاشة نفاد القلوب (داخل الدرس، أو قبل بدء جولة بلا قلوب) */
export function OutOfHearts({ hearts, nextAt, started, onAd, onContinue, onBack, onPro }: {
  hearts: number; nextAt: number | null; started: boolean;
  onAd: () => void; onContinue: () => void; onBack: () => void; onPro?: () => void;
}) {
  const now = useNow();
  const ready = hearts > 0;
  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: "16px", width: "100%", height: "100%", flex: 1, minHeight: 0,
      display: "flex", flexDirection: "column", overflowY: "auto", textAlign: "center", direction: "rtl" }}>
     <div style={{ margin: "auto 0", width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <Owl mood={ready ? "cheer" : "sad"} size={116} bounce />
      <h1 style={{ fontSize: 24, fontWeight: 900, color: "hsl(var(--foreground))", margin: "8px 0 6px" }}>
        {ready ? "رجعت قلوبك!" : "نفدت قلوبك"}
      </h1>
      <p style={{ fontSize: 14.5, color: "hsl(var(--muted-foreground))", margin: "0 0 16px", lineHeight: 1.7, maxWidth: 320 }}>
        {ready
          ? (started ? "تقدر تكمل من حيث توقّفت" : "جاهز تبدأ")
          : started ? "لا بأس — كل خطأ درس. انتظر قليلاً أو شاهد إعلاناً لتحصل على قلب وتكمل من حيث توقّفت." : "تحتاج قلباً واحداً على الأقل لتبدأ."}
      </p>

      <HeartsRow hearts={hearts} />

      {!ready && nextAt && (
        <div style={{ margin: "14px 0 4px", display: "inline-flex", alignItems: "center", gap: 8, background: "hsl(var(--card))",
          borderStyle: "solid", borderWidth: "1.5px 1.5px 3px 1.5px", borderColor: "hsl(var(--border))", borderRadius: 14, padding: "8px 14px" }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: "hsl(var(--muted-foreground))" }}>تعود قلوبك كاملة بعد</span>
          <span style={{ fontSize: 16, fontWeight: 900, color: "#E11D48", direction: "ltr", fontVariantNumeric: "tabular-nums" }}>{formatCountdown(nextAt - now)}</span>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%", maxWidth: 340, marginTop: 18 }}>
        {ready ? (
          <motion.button whileTap={{ y: 3 }} onClick={onContinue}
            style={{ ...btnPrimary, background: "#22c55e", color: "#fff", boxShadow: "0 4px 0 #15803d" }}>
            {started ? "أكمل الدرس ←" : "ابدأ ←"}
          </motion.button>
        ) : (
          <>
            <motion.button whileTap={{ y: 3 }} onClick={onAd}
              style={{ ...btnPrimary, background: "linear-gradient(135deg,#FF6B7A,#E11D48)", color: "#fff", boxShadow: "0 4px 0 #9F1239",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <span style={{ width: 28, height: 28, borderRadius: 9, background: "rgba(255,255,255,0.2)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><FeatureIcon name="video" size={24} ink="#C81E45" /></span><span>شاهد إعلاناً واحصل على قلب</span>
            </motion.button>
            <div style={{ fontSize: 12, fontWeight: 700, color: "hsl(var(--muted-foreground))", marginTop: -2 }}>
              مشاهدتك للإعلان تدعمنا — شكراً لك
            </div>
            {onPro && <ProInvite onPro={onPro} />}
          </>
        )}
        <button onClick={onBack}
          style={{ ...btnPrimary, fontWeight: 800, fontSize: 15, background: "hsl(var(--muted))", color: "hsl(var(--foreground))" }}>
          رجوع للمراحل
        </button>
      </div>
     </div>
    </div>
  );
}

/** نافذة القلوب (من الشريط العلوي) */
export function HeartsSheet({ open, hearts, nextAt, onClose, onAd, isPro = false, onPro }: {
  open: boolean; hearts: number; nextAt: number | null; onClose: () => void; onAd: () => void;
  isPro?: boolean; onPro?: () => void;
}) {
  const now = useNow();
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div key="bd" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
            style={{ position: "fixed", inset: 0, background: "rgba(15,30,45,0.45)", zIndex: 80 }} />
          <motion.div key="sh" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 340, damping: 32 }}
            style={{ position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 81, background: "hsl(var(--card))", direction: "rtl", textAlign: "center",
              borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: "12px 20px calc(env(safe-area-inset-bottom,0px) + 20px)",
              boxShadow: "0 -12px 40px rgba(15,40,60,0.15)" }}>
            <div style={{ width: 40, height: 4, borderRadius: 2, background: "hsl(var(--border))", margin: "0 auto 14px" }} />
            {isPro ? (
              <>
                <div style={{ fontSize: 19, fontWeight: 900, color: "hsl(var(--foreground))", marginBottom: 10 }}>قلوبك لا نهائية</div>
                <div style={{ display: "flex", justifyContent: "center" }}><ProHeartBadge size={40} /></div>
                <p style={{ fontSize: 13.5, color: "hsl(var(--muted-foreground))", margin: "14px auto 4px", lineHeight: 1.7, maxWidth: 340 }}>
                  مع عضوية Pro تتدرّب بلا حدود وبدون إعلانات. شكراً لاشتراكك ودعمك.
                </p>
              </>
            ) : (
              <>
              <div style={{ fontSize: 19, fontWeight: 900, color: "hsl(var(--foreground))", marginBottom: 12 }}>
                قلوبك: {hearts} من {MAX_HEARTS}
              </div>
              <HeartsRow hearts={hearts} size={34} />
              <p style={{ fontSize: 13.5, color: "hsl(var(--muted-foreground))", margin: "14px auto 4px", lineHeight: 1.7, maxWidth: 340 }}>
                كل خطأ في الدرس يُنقص قلباً. يعود قلب كل ساعة، وإن نفدت كلها تعود كاملة بعد ساعة.
              </p>
              {nextAt && (
                <div style={{ fontSize: 14, fontWeight: 800, color: "#E11D48", marginBottom: 6 }}>
                  {hearts === 0 ? "تعود كاملة بعد" : "قلب جديد بعد"}{" "}
                  <span style={{ direction: "ltr", display: "inline-block", fontVariantNumeric: "tabular-nums" }}>{formatCountdown(nextAt - now)}</span>
                </div>
              )}
              {hearts < MAX_HEARTS ? (
                <motion.button whileTap={{ y: 3 }} onClick={onAd}
                  style={{ ...btnPrimary, marginTop: 10, background: "linear-gradient(135deg,#FF6B7A,#E11D48)", color: "#fff", boxShadow: "0 4px 0 #9F1239",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                  <span style={{ width: 28, height: 28, borderRadius: 9, background: "rgba(255,255,255,0.2)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><FeatureIcon name="video" size={24} ink="#C81E45" /></span>شاهد إعلاناً واحصل على قلب
                </motion.button>
              ) : (
                <div style={{ fontSize: 14, fontWeight: 800, color: "#16a34a", marginTop: 6 }}>قلوبك ممتلئة ✓</div>
              )}
                {onPro && <div style={{ marginTop: 10 }}><ProInvite onPro={onPro} compact /></div>}
              </>
            )}
            <button onClick={onClose} style={{ ...btnPrimary, marginTop: 10, background: "hsl(var(--muted))", color: "hsl(var(--foreground))", fontWeight: 800, fontSize: 15 }}>
              إغلاق
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
