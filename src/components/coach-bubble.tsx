import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Owl } from "@/components/owl";
import { HeartIcon } from "@/components/hearts-ui";
import { MAX_HEARTS } from "@/lib/learner-stats";
import { hapticLight } from "@/lib/native";
import type { CoachMsg } from "@/grammar/coach";

// ════════════════════════════════════════════════════════════════
//  فقاعة البومة — البومة تطلع من أسفل الشاشة وتعطي نصيحتها بنفسها
//   • النصيحة/تنبيه القلوب: تظهر فوق السؤال الجديد، والسؤال يبقى
//     واضحاً خلفها. تُغلق بزر "فهمت".
//   • المدح: فقاعة صغيرة أعلى الشاشة تختفي وحدها (لا توقف التدريب).
// ════════════════════════════════════════════════════════════════

const BRAND = "#16B6C6";
const THEME = {
  tip: { c: BRAND, dark: "#0E8A96", label: "نصيحة من Owlio" },
  hearts: { c: "#E11D48", dark: "#9F1239", label: "تنبيه" },
  praise: { c: "#F59E0B", dark: "#C97A06", label: "" },
} as const;

export function CoachBubble({ msg, onClose }: { msg: CoachMsg | null; onClose: () => void }) {
  // المدح يختفي وحده
  useEffect(() => {
    if (!msg) return;
    hapticLight();
    if (!msg.autoHide) return;
    const t = window.setTimeout(onClose, 2600);
    return () => window.clearTimeout(t);
  }, [msg, onClose]);

  return (
    <AnimatePresence>
      {msg && (msg.autoHide ? <PraiseToast key={msg.id} msg={msg} onClose={onClose} /> : <CoachSheet key={msg.id} msg={msg} onClose={onClose} />)}
    </AnimatePresence>
  );
}

function CoachSheet({ msg, onClose }: { msg: CoachMsg; onClose: () => void }) {
  const t = THEME[msg.kind];
  return (
    <motion.div
      role="dialog" aria-live="polite" aria-label={msg.title}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
      style={{ position: "fixed", inset: 0, zIndex: 60, display: "flex", flexDirection: "column", justifyContent: "flex-end",
        background: "rgba(15,30,45,0.32)" }}>
      <div onClick={onClose} style={{ flex: 1 }} />
      <motion.div
        initial={{ y: 70 }} animate={{ y: 0 }} exit={{ y: 90 }} transition={{ type: "spring", stiffness: 320, damping: 28 }}
        style={{ width: "100%", maxWidth: 560, margin: "0 auto", padding: "0 14px calc(env(safe-area-inset-bottom, 0px) + 14px)", direction: "rtl" }}>

        {/* البومة + الفقاعة */}
        <div style={{ display: "flex", alignItems: "flex-end", gap: 6 }}>
          <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.05, type: "spring", stiffness: 300, damping: 16 }}
            style={{ flexShrink: 0, marginBottom: -4 }}>
            <Owl mood={msg.mood} size={92} interactive={false} />
          </motion.div>

          <motion.div
            initial={{ scale: 0.82, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.14, type: "spring", stiffness: 380, damping: 22 }}
            style={{ position: "relative", flex: 1, minWidth: 0, transformOrigin: "100% 100%", marginBottom: 18,
              background: "hsl(var(--card))", borderRadius: 22, padding: "12px 15px 13px",
              borderStyle: "solid", borderWidth: "2px 2px 5px 2px", borderColor: `${t.c}55`,
              boxShadow: `0 14px 34px rgba(15,40,60,0.18)` }}>
            {/* ذيل الفقاعة يشير إلى البومة */}
            <span style={{ position: "absolute", right: -9, bottom: 18, width: 16, height: 16, background: "hsl(var(--card))",
              borderRight: `2px solid ${t.c}55`, borderTop: `2px solid ${t.c}55`, transform: "rotate(45deg)", borderTopRightRadius: 4 }} />

            {t.label && <div style={{ fontSize: 11.5, fontWeight: 800, color: t.c, marginBottom: 2 }}>{t.label}</div>}
            <div style={{ fontSize: 17, fontWeight: 900, color: "hsl(var(--foreground))", lineHeight: 1.35 }}>{msg.title}</div>
            <p style={{ fontSize: 14.5, color: "hsl(var(--foreground) / 0.82)", lineHeight: 1.7, margin: "4px 0 0" }}>{msg.body}</p>

            {/* أمثلة قصيرة */}
            {msg.examples && msg.examples.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 9, direction: "ltr", justifyContent: "flex-end" }}>
                {msg.examples.map((e, i) => {
                  const col = e.ok === true ? "#16a34a" : e.ok === false ? "#dc2626" : t.dark;
                  return (
                    <motion.span key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.07 }}
                      style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 14, fontWeight: 800, color: col,
                        background: `${col}12`, border: `1.5px solid ${col}33`, borderRadius: 10, padding: "4px 10px" }}>
                      {e.ok === true && <span>✓</span>}
                      {e.ok === false && <span>✗</span>}
                      {/* الخطّ على الجملة الخاطئة فقط، لا على الرمز */}
                      <span style={e.ok === false ? { textDecoration: "line-through", textDecorationThickness: 2 } : undefined}>{e.text}</span>
                    </motion.span>
                  );
                })}
              </div>
            )}

            {/* القلوب المتبقية */}
            {typeof msg.hearts === "number" && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10, paddingTop: 9, borderTop: "1.5px dashed hsl(var(--border))" }}>
                <div style={{ display: "flex", gap: 3, direction: "rtl" }}>
                  {Array.from({ length: MAX_HEARTS }, (_, i) => (
                    <motion.span key={i} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ delay: 0.32 + i * 0.05, type: "spring", stiffness: 420, damping: 15 }}>
                      <HeartIcon size={19} filled={i < msg.hearts!} />
                    </motion.span>
                  ))}
                </div>
                <span style={{ fontSize: 12.5, fontWeight: 800, color: "#E11D48" }}>
                  {msg.hearts === 1 ? "قلب واحد متبقٍ" : msg.hearts === 2 ? "قلبان متبقيان" : `${msg.hearts} قلوب متبقية`}
                </span>
              </div>
            )}
          </motion.div>
        </div>

        <motion.button whileTap={{ y: 3 }} onClick={onClose}
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }}
          style={{ width: "100%", padding: "15px", borderRadius: 16, border: "none", cursor: "pointer",
            background: msg.kind === "hearts" ? `linear-gradient(135deg,#FF6B7A,${t.c})` : t.c, color: "#fff",
            fontWeight: 900, fontSize: 16.5, boxShadow: `0 4px 0 ${t.dark}` }}>
          {msg.id === "hearts-1" ? "تمام، بركّز 💪" : "فهمت، يلا نكمل ←"}
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

function PraiseToast({ msg, onClose }: { msg: CoachMsg; onClose: () => void }) {
  return (
    <motion.div
      role="status" aria-live="polite"
      initial={{ y: -30, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: -24, opacity: 0, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 380, damping: 24 }}
      onClick={onClose}
      style={{ position: "fixed", zIndex: 60, top: "calc(env(safe-area-inset-top, 0px) + 86px)", left: 16, right: 16, margin: "0 auto", maxWidth: 400,
        display: "flex", alignItems: "center", gap: 10, direction: "rtl", cursor: "pointer",
        background: "hsl(var(--card))", borderRadius: 20, padding: "6px 14px 6px 8px",
        borderStyle: "solid", borderWidth: "2px 2px 4px 2px", borderColor: "#F59E0B66",
        boxShadow: "0 12px 30px rgba(245,158,11,0.25)" }}>
      <Owl mood={msg.mood} size={56} interactive={false} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 15.5, fontWeight: 900, color: "hsl(var(--foreground))" }}>{msg.title}</div>
        <div style={{ fontSize: 13, color: "hsl(var(--muted-foreground))", fontWeight: 700 }}>{msg.body}</div>
      </div>
    </motion.div>
  );
}
