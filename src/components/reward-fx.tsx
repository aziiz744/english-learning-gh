import { motion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";

// ════════════════════════════════════════════════════════════════
// مؤثرات المكافأة — أيقونات مرسومة (بدل الإيموجي) بتدرّجات وعمق
//   • XpBurst    : شارة "+10 XP" تنبثق مع شرر ثم تطفو وتختفي
//   • StreakChip : شريحة السلسلة مع لهب يتراقص
//   • XpTotal    : شارة مجموع النقاط في شاشة النتيجة
// ════════════════════════════════════════════════════════════════

const GOLD = { a: "#FFD54A", b: "#FF9F1C", glow: "rgba(255,159,28,0.45)" };
const FIRE = { a: "#FF8A1F", b: "#FF3D5A", glow: "rgba(255,70,70,0.42)" };

export function BoltIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id="rfx-bolt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFC531" /><stop offset="1" stopColor="#FF8A00" />
        </linearGradient>
      </defs>
      <path d="M13.6 1.8 4.4 13.4c-.4.5 0 1.2.6 1.2h5.6l-1.3 7.1c-.1.7.8 1.1 1.2.5l9.2-11.6c.4-.5 0-1.2-.6-1.2h-5.6l1.3-7.1c.1-.7-.8-1.1-1.2-.5Z" fill="url(#rfx-bolt)" />
    </svg>
  );
}

export function FlameIcon({ size = 18, flicker = true }: { size?: number; flicker?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"
      style={flicker ? { transformOrigin: "50% 90%", animation: "rfx-flicker 1.1s ease-in-out infinite" } : undefined}>
      <defs>
        <linearGradient id="rfx-fl-o" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFB020" /><stop offset="1" stopColor="#FF3D3D" />
        </linearGradient>
        <linearGradient id="rfx-fl-i" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF3B0" /><stop offset="1" stopColor="#FFC531" />
        </linearGradient>
      </defs>
      <path d="M12.3 1.5c.9 3.4-1.6 5-1.6 7.6 0 1.3 1 2.3 2.2 2.3 1.5 0 2.3-1.2 2.1-2.9 2.2 1.7 3.4 4.1 3.4 6.6 0 4.1-3.2 7.4-7.2 7.4s-7.1-3-7.1-7c0-4.6 3.8-6.9 5-10.2.5-1.4 1.6-3 3.2-3.8Z" fill="url(#rfx-fl-o)" />
      <path d="M12 13.2c1.9 1.3 3 2.9 3 4.7 0 2-1.4 3.5-3.1 3.5s-3.1-1.4-3.1-3.3c0-1.9 1.6-2.8 3.2-4.9Z" fill="url(#rfx-fl-i)" />
    </svg>
  );
}

// CSS صغير مشترك (تراقص اللهب + لمعة الشارة)
export const REWARD_CSS = `
@keyframes rfx-flicker{0%,100%{transform:scale(1,1) rotate(-2deg)}35%{transform:scale(1.06,.94) rotate(2deg)}70%{transform:scale(.96,1.07) rotate(-1deg)}}
@keyframes rfx-shine{0%{transform:translateX(-120%) skewX(-20deg)}100%{transform:translateX(320%) skewX(-20deg)}}
@media (prefers-reduced-motion: reduce){[style*="rfx-flicker"]{animation:none!important}}
`;

// شرر صغير ينطلق من مركز الشارة
function Sparks({ color }: { color: string }) {
  const n = 8;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const ang = (i / n) * Math.PI * 2 + 0.3;
        const r = 46 + (i % 2) * 14;
        const star = i % 2 === 0;
        return (
          <motion.span key={i}
            initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
            animate={{ x: Math.cos(ang) * r * 1.35, y: Math.sin(ang) * r * 0.8, scale: [0, 1, 0.4], opacity: [0, 1, 0] }}
            transition={{ duration: 0.75, delay: 0.08, ease: "easeOut" }}
            style={{ position: "absolute", left: "50%", top: "50%", width: star ? 9 : 6, height: star ? 9 : 6, marginLeft: star ? -4.5 : -3, marginTop: star ? -4.5 : -3 }}>
            {star ? (
              <svg viewBox="0 0 10 10" width="100%" height="100%"><path d="M5 0 6.2 3.8 10 5 6.2 6.2 5 10 3.8 6.2 0 5 3.8 3.8Z" fill={color} /></svg>
            ) : (
              <span style={{ display: "block", width: "100%", height: "100%", borderRadius: "50%", background: "#fff", boxShadow: `0 0 6px ${color}` }} />
            )}
          </motion.span>
        );
      })}
    </>
  );
}

function Pill({ combo, children, big = false }: { combo: boolean; children: ReactNode; big?: boolean }) {
  const c = combo ? FIRE : GOLD;
  return (
    <div style={{
      position: "relative", overflow: "hidden",
      display: "inline-flex", alignItems: "center", gap: 8, direction: "ltr",
      padding: big ? "8px 20px 8px 8px" : "6px 16px 6px 6px", borderRadius: 999,
      background: `linear-gradient(135deg, ${c.a}, ${c.b})`,
      boxShadow: `0 10px 24px -8px ${c.glow}, inset 0 1.5px 0 rgba(255,255,255,0.55), inset 0 -2px 0 rgba(0,0,0,0.08)`,
      color: "#fff", whiteSpace: "nowrap",
    }}>
      {children}
      {/* لمعة تعبر الشارة مرة واحدة */}
      <span style={{
        position: "absolute", top: 0, bottom: 0, left: 0, width: "35%",
        background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)",
        animation: "rfx-shine .9s .25s ease-out both", pointerEvents: "none",
      }} />
    </div>
  );
}

function IconDisc({ children, size = 30 }: { children: ReactNode; size?: number }) {
  return (
    <span style={{
      width: size, height: size, borderRadius: "50%", background: "#fff", flexShrink: 0,
      display: "flex", alignItems: "center", justifyContent: "center",
      boxShadow: "0 2px 6px rgba(0,0,0,0.12)",
    }}>{children}</span>
  );
}

/** شارة "+XP" تنبثق ثم تطفو — تُعرض فوق منطقة السؤال لحظة الإجابة الصحيحة */
export function XpBurst({ amount, combo }: { amount: number; combo: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.4 }}
      animate={{ opacity: [0, 1, 1, 0], y: [18, 0, -6, -46], scale: [0.4, 1.08, 1, 0.92] }}
      transition={{ duration: 1.5, times: [0, 0.2, 0.7, 1], ease: "easeOut" }}
      style={{ position: "relative", display: "inline-block" }}>
      <style>{REWARD_CSS}</style>
      <Sparks color={combo ? "#FF6A3D" : "#FFB800"} />
      <Pill combo={combo}>
        <IconDisc>{combo ? <FlameIcon size={19} /> : <BoltIcon size={18} />}</IconDisc>
        <span style={{ fontSize: 21, fontWeight: 900, letterSpacing: 0.3, textShadow: "0 1px 2px rgba(0,0,0,0.15)" }}>+{amount}</span>
        <span style={{ fontSize: 13, fontWeight: 800, opacity: 0.92, marginLeft: -3 }}>XP</span>
      </Pill>
    </motion.div>
  );
}

/** شريحة السلسلة داخل بطاقة التصحيح */
export function StreakChip({ count }: { count: number }) {
  return (
    <motion.span
      initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 500, damping: 18, delay: 0.1 }}
      style={{
        display: "inline-flex", alignItems: "center", gap: 5, marginTop: 4,
        padding: "3px 10px 3px 6px", borderRadius: 999,
        background: "linear-gradient(135deg, #FFF4E6, #FFE6DE)",
        border: "1px solid #FFD2B3", color: "#C2410C",
        fontSize: 12.5, fontWeight: 800, direction: "rtl",
      }}>
      <style>{REWARD_CSS}</style>
      <FlameIcon size={16} />
      <span><span style={{ fontVariantNumeric: "tabular-nums" }}>{count}</span> صحيحة متتالية</span>
    </motion.span>
  );
}

/** شارة مجموع النقاط في شاشة النتيجة */
export function XpTotal({ children }: { children: ReactNode }) {
  return (
    <motion.div initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 320, damping: 14, delay: 0.55 }}
      style={{ display: "inline-block", marginBottom: 16 }}>
      <style>{REWARD_CSS}</style>
      <Pill combo={false} big>
        <IconDisc size={34}><BoltIcon size={21} /></IconDisc>
        <span style={{ fontSize: 24, fontWeight: 900, textShadow: "0 1px 2px rgba(0,0,0,0.15)" }}>{children}</span>
        <span style={{ fontSize: 14, fontWeight: 800, opacity: 0.92, marginLeft: -3 }}>XP</span>
      </Pill>
    </motion.div>
  );
}

// عدّاد يرتفع من 0 إلى الرقم (لشارة النقاط في شاشة النتيجة)
export function CountUp({ to, delay = 650, duration = 900 }: { to: number; delay?: number; duration?: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now() + delay;
    const step = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / duration));
      setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, delay, duration]);
  return <span style={{ fontVariantNumeric: "tabular-nums" }}>{v}</span>;
}

