import { motion } from "framer-motion";
// ملاحظة: أسماء الملفات لا تطابق الوضعيات الفعلية — الربط هنا حسب ما تُظهره الصورة
import waveImg from "@/assets/owl/owl-idle.png";        // يلوّح بجناحه
import readImg from "@/assets/owl/owl-excited.png";     // يقرأ كتاباً
import celebrateImg from "@/assets/owl/owl-think.png";  // يحتفل بسعادة
import thinkImg from "@/assets/owl/owl-wave.png";       // يفكّر (علامة استفهام)
import ideaImg from "@/assets/owl/owl-celebrate.png";   // فكرة (مصباح)
import standImg from "@/assets/owl/owl-read.png";       // واقف

// ════════════════════════════════════════════════════════════════
// Owl — شخصية البومة بوضعيات مختلفة، مقصوصة بدقة حول الرسمة
// (الصور الأصلية 380×380 وفيها فراغ شفاف كبير)
// ════════════════════════════════════════════════════════════════

export type OwlPose = "wave" | "read" | "celebrate" | "think" | "idea" | "stand";

// [x1, y1, x2, y2] حدود الرسمة الفعلية داخل الصورة
const POSES: Record<OwlPose, { src: string; box: [number, number, number, number] }> = {
  wave: { src: waveImg, box: [104, 54, 302, 248] },
  read: { src: readImg, box: [82, 89, 286, 275] },
  celebrate: { src: celebrateImg, box: [98, 53, 291, 235] },
  think: { src: thinkImg, box: [119, 58, 271, 244] },
  idea: { src: ideaImg, box: [119, 35, 287, 243] },
  stand: { src: standImg, box: [104, 46, 266, 254] },
};

const SRC = 380;

export function Owl({ pose, size = 64, float = false, bounce = false }: {
  pose: OwlPose;
  size?: number;
  float?: boolean;   // طفو هادئ مستمر
  bounce?: boolean;  // قفزة دخول
}) {
  const { src, box: [x1, y1, x2, y2] } = POSES[pose];
  const bw = x2 - x1, bh = y2 - y1;
  const scale = size / Math.max(bw, bh);
  const imgSize = SRC * scale;
  const left = -x1 * scale + (size - bw * scale) / 2;
  const top = -y1 * scale + (size - bh * scale) / 2;

  return (
    <motion.div
      initial={bounce ? { scale: 0.4, opacity: 0, y: 10 } : false}
      animate={float ? { y: [0, -5, 0], scale: 1, opacity: 1 } : { y: 0, scale: 1, opacity: 1 }}
      transition={float
        ? { y: { repeat: Infinity, duration: 2.6, ease: "easeInOut" }, scale: { type: "spring", stiffness: 380, damping: 16 } }
        : { type: "spring", stiffness: 380, damping: 16 }}
      style={{ position: "relative", width: size, height: size, flexShrink: 0, pointerEvents: "none" }}
      aria-hidden="true">
      <img src={src} alt="" draggable={false}
        style={{ position: "absolute", width: imgSize, height: imgSize, left, top, maxWidth: "none", userSelect: "none" }} />
    </motion.div>
  );
}
