import { useEffect, useRef, useState, type CSSProperties } from "react";
import owlVideo from "@/assets/owl/anim/splash-owl.mp4";
import owlPoster from "@/assets/owl/anim/splash-poster.jpg";

// ════════════════════════════════════════════════════════════════
// OwlBadge — البومة تلوّح داخل شارة دائرية
// فيديو MP4 يفكّه معالج الجوال مباشرة: أنعم وأخفّ بكثير من الصور
// المتحرّكة. لون الشارة = لون خلفية الفيديو فلا تظهر أي حواف.
// الإطار الأول يظهر فوراً إلى أن يبدأ التشغيل.
// ════════════════════════════════════════════════════════════════

export const OWL_BADGE_BG = "#E8F7F9";

export function OwlBadge({ size, style, className }: { size: number; style?: CSSProperties; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true; // آيفون يشترطها كخاصية قبل التشغيل التلقائي
    v.play().catch(() => { /* إن رُفض التشغيل تبقى الصورة الأولى */ });
    // إيقاف الفيديو حين يختفي التطبيق في الخلفية (توفير بطارية) واستئنافه عند العودة
    const onVis = () => { if (document.hidden) v.pause(); else v.play().catch(() => {}); };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const fill: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" };

  return (
    <div className={className} style={{
      position: "relative", width: size, height: size, borderRadius: "50%", overflow: "hidden",
      background: OWL_BADGE_BG, flexShrink: 0,
      WebkitMaskImage: "-webkit-radial-gradient(white, black)", // قصّ دائري مضمون في Safari
      ...style,
    }}>
      <img src={owlPoster} alt="" draggable={false}
        style={{ ...fill, opacity: playing ? 0 : 1, transition: "opacity .15s" }} />
      <video
        ref={ref}
        src={owlVideo}
        poster={owlPoster}
        muted
        autoPlay
        loop
        playsInline
        preload="auto"
        disablePictureInPicture
        onPlaying={() => setPlaying(true)}
        aria-label="Owlio"
        style={{ ...fill, pointerEvents: "none" }}
      />
    </div>
  );
}
