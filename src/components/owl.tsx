import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
// ملاحظة: أسماء الملفات لا تطابق الوضعيات الفعلية — الربط هنا حسب ما تُظهره الصورة
import waveImg from "@/assets/owl/owl-idle.png";        // يلوّح بجناحه
import readImg from "@/assets/owl/owl-excited.png";     // يقرأ كتاباً
import celebrateImg from "@/assets/owl/owl-think.png";  // يحتفل بسعادة
import thinkImg from "@/assets/owl/owl-wave.png";       // يفكّر (علامة استفهام)
import ideaImg from "@/assets/owl/owl-celebrate.png";   // فكرة (مصباح)
import standImg from "@/assets/owl/owl-read.png";       // واقف
import { cropStyle, MOOD_POSE, OWL_ANIM_CSS, SPARKS, type OwlMood, type OwlPose } from "./owl-anim";
import { hapticLight } from "@/lib/native";
// مقاطع حركة حقيقية (فيديو مولّد ومفرّغ الخلفية) — تُستخدم بدل الصورة متى توفّرت
import waveClip from "@/assets/owl/anim/owl-wave.webp";   // تلويح
import clapClip from "@/assets/owl/anim/owl-clap.webp";   // تصفيق
import cheerClip from "@/assets/owl/anim/owl-cheer.webp"; // احتفال: قفز وأجنحة وتصفيق

const CLIPS: Partial<Record<OwlMood, string>> = {
  wave: waveClip,
  clap: clapClip,
  cheer: cheerClip,
};

// ════════════════════════════════════════════════════════════════
// Owl — شخصية البومة الأصلية بحركة حيّة
//   idle  : تتنفّس وتتمايل        wave  : تتأرجح وهي تلوّح
//   clap  : تقفز فرحاً + نجوم      cheer : قفزة احتفال كبيرة + نجوم
//   think : تميل برأسها تفكّر     sad   : منكمشة حزينة بلطف
// لمسها يجعلها تقفز قفزة مرحة.
// ════════════════════════════════════════════════════════════════

export type { OwlMood };

const IMG: Record<OwlPose, string> = {
  wave: waveImg, read: readImg, celebrate: celebrateImg,
  think: thinkImg, idea: ideaImg, stand: standImg,
};

let cssInjected = false;
function injectCss() {
  if (cssInjected || typeof document === "undefined") return;
  cssInjected = true;
  const el = document.createElement("style");
  el.id = "owlio-css";
  el.textContent = OWL_ANIM_CSS;
  document.head.appendChild(el);
}

const STAR = "M12 0 L15 9 L24 12 L15 15 L12 24 L9 15 L0 12 L9 9 Z";

export function Owl({ mood = "idle", size = 64, bounce = false, interactive = true }: {
  mood?: OwlMood;
  size?: number;
  bounce?: boolean;       // قفزة دخول
  interactive?: boolean;  // اللمس يجعلها تقفز
}) {
  injectCss();
  const pose = MOOD_POSE[mood];
  const crop = cropStyle(pose, size);
  // قفزة اللمس تُشغَّل على نفس العنصر (بدون إعادة تركيب الصورة) — فلا تختفي البومة لحظياً
  const bodyRef = useRef<HTMLDivElement>(null);
  const tapAnim = useRef<Animation | null>(null);
  useEffect(() => () => tapAnim.current?.cancel(), []);

  const onTap = () => {
    if (!interactive) return;
    hapticLight();
    const el = bodyRef.current;
    if (!el || typeof el.animate !== "function") return;
    try { if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; } catch { /* ignore */ }
    tapAnim.current?.cancel();
    tapAnim.current = el.animate([
      { transform: "scale(1,1)" },
      { transform: "translateY(0) scale(1.14,.84)", offset: 0.25 },
      { transform: "translateY(-22%) scale(.92,1.1) rotate(-6deg)", offset: 0.55 },
      { transform: "translateY(0) scale(1.08,.92)", offset: 0.8 },
      { transform: "scale(1,1)" },
    ], { duration: 550, easing: "cubic-bezier(.3,.7,.4,1)" });
  };

  const showSparks = mood === "clap" || mood === "cheer";
  const clip = CLIPS[mood];

  return (
    <motion.div
      initial={bounce ? { scale: 0.3, opacity: 0, y: 14 } : false}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 360, damping: 15 }}
      onClick={onTap}
      aria-hidden="true"
      className={`owlp m-${mood}${clip ? " clip" : ""}`}
      style={{
        width: size, height: size, flexShrink: 0,
        cursor: interactive ? "pointer" : undefined,
        pointerEvents: interactive ? "auto" : "none",
        WebkitTapHighlightColor: "transparent",
      }}
    >
      <div className="owlp-shadow" />
      {/* الصورة نفسها تبقى مركّبة؛ عند تبدّل المزاج فقط تظهر الوضعية الجديدة بقفزة ناعمة */}
      <div className="owlp-body" ref={bodyRef}>
        {clip ? (
          <motion.img
            key={`clip-${mood}`}
            src={clip}
            alt=""
            draggable={false}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }}
          />
        ) : (
        <motion.img
          key={pose}
          src={IMG[pose]}
          alt=""
          draggable={false}
          initial={{ scale: 0.85, opacity: 0.4 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 420, damping: 18 }}
          style={crop}
        />
        )}
      </div>
      {showSparks && SPARKS.map((s, i) => (
        <svg key={i} className={`owlp-spark s${i + 1}`} viewBox="0 0 24 24"
          style={{ left: s.left, top: s.top }}>
          <path d={STAR} fill={s.color} />
        </svg>
      ))}
    </motion.div>
  );
}
