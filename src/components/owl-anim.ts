// ════════════════════════════════════════════════════════════════
//  حركات شخصية البومة الأصلية (صور ثلاثية الأبعاد)
//  كل مزاج = وضعية من الصور الأصلية + حركة جسم حيّة (تنفّس، تمايل،
//  قفز بانضغاط وتمدّد، ميلان تفكير) + مؤثرات (نجوم احتفال، ظل يتفاعل).
// ════════════════════════════════════════════════════════════════

export type OwlMood = "idle" | "wave" | "clap" | "cheer" | "think" | "sad";
export type OwlPose = "wave" | "read" | "celebrate" | "think" | "idea" | "stand";

// [x1, y1, x2, y2] حدود الرسمة داخل الصورة الأصلية (380×380)
export const POSE_BOX: Record<OwlPose, [number, number, number, number]> = {
  wave: [104, 54, 302, 248],
  read: [82, 89, 286, 275],
  celebrate: [98, 53, 291, 235],
  think: [119, 58, 271, 244],
  idea: [119, 35, 287, 243],
  stand: [104, 46, 266, 254],
};
export const SRC_SIZE = 380;

// أي وضعية تُعرض لكل مزاج
export const MOOD_POSE: Record<OwlMood, OwlPose> = {
  idle: "stand",
  wave: "wave",
  clap: "celebrate",
  cheer: "celebrate",
  think: "think",
  sad: "stand",
};

// يحسب موضع الصورة داخل مربع بحجم size بحيث تملؤه الرسمة بالضبط
export function cropStyle(pose: OwlPose, size: number) {
  const [x1, y1, x2, y2] = POSE_BOX[pose];
  const bw = x2 - x1, bh = y2 - y1;
  const scale = size / Math.max(bw, bh);
  return {
    width: SRC_SIZE * scale,
    height: SRC_SIZE * scale,
    left: -x1 * scale + (size - bw * scale) / 2,
    top: -y1 * scale + (size - bh * scale),   // القدمان على أرضية المربع
    transformOrigin: `${((x1 + x2) / 2) * scale}px ${y2 * scale}px`, // نقطة القدمين
  };
}

export const OWL_ANIM_CSS = `
.owlp{position:relative}
.owlp-body{position:absolute;inset:0;transform-origin:50% 100%;will-change:transform}
.owlp-body img{position:absolute;max-width:none;user-select:none;-webkit-user-drag:none;pointer-events:none}
.owlp-shadow{position:absolute;left:22%;right:22%;bottom:-3%;height:7%;border-radius:50%;
  background:radial-gradient(closest-side,rgba(0,0,0,.22),rgba(0,0,0,0));transform-origin:50% 50%}
.owlp-spark{position:absolute;width:16%;height:16%;opacity:0;pointer-events:none}

@keyframes owlp-breathe{0%,100%{transform:rotate(-2.2deg) scale(1,1)}50%{transform:rotate(2.2deg) scale(1.015,1.035)}}
@keyframes owlp-rock{0%,100%{transform:rotate(-5deg) translateY(0)}50%{transform:rotate(5deg) translateY(-2.5%)}}
@keyframes owlp-hop{0%{transform:translateY(0) scale(1.07,.92)}22%{transform:translateY(-5%) scale(.95,1.07)}
  50%{transform:translateY(-15%) scale(1,1)}78%{transform:translateY(0) scale(1.06,.93)}100%{transform:translateY(0) scale(1.07,.92)}}
@keyframes owlp-cheer{0%{transform:translateY(0) rotate(0) scale(1.08,.9)}20%{transform:translateY(-6%) rotate(-4deg) scale(.94,1.08)}
  50%{transform:translateY(-20%) rotate(6deg) scale(1,1)}80%{transform:translateY(0) rotate(-2deg) scale(1.07,.92)}100%{transform:translateY(0) rotate(0) scale(1.08,.9)}}
@keyframes owlp-hop-shadow{0%,100%{transform:scaleX(1.05);opacity:1}50%{transform:scaleX(.65);opacity:.45}}
@keyframes owlp-think{0%,100%{transform:rotate(-6deg) translateY(0)}50%{transform:rotate(-1.5deg) translateY(-2%)}}
@keyframes owlp-sad{0%,100%{transform:translateY(2%) rotate(-1.5deg) scale(1.03,.95)}50%{transform:translateY(2%) rotate(1.5deg) scale(1.035,.94)}}
@keyframes owlp-spark{0%{opacity:0;transform:scale(0) rotate(0)}30%{opacity:1;transform:scale(1.15) rotate(70deg)}
  100%{opacity:0;transform:translateY(-40%) scale(.3) rotate(160deg)}}
@keyframes owlp-tap{0%{transform:scale(1,1)}25%{transform:translateY(0) scale(1.14,.84)}55%{transform:translateY(-22%) scale(.92,1.1) rotate(-6deg)}
  80%{transform:translateY(0) scale(1.08,.92)}100%{transform:scale(1,1)}}

.owlp.m-idle .owlp-body{animation:owlp-breathe 3.2s ease-in-out infinite}
.owlp.m-wave .owlp-body{animation:owlp-rock 1.15s ease-in-out infinite}
.owlp.m-clap .owlp-body{animation:owlp-hop .62s ease-in-out infinite}
.owlp.m-clap .owlp-shadow{animation:owlp-hop-shadow .62s ease-in-out infinite}
.owlp.m-cheer .owlp-body{animation:owlp-cheer .8s ease-in-out infinite}
.owlp.m-cheer .owlp-shadow{animation:owlp-hop-shadow .8s ease-in-out infinite}
.owlp.m-think .owlp-body{animation:owlp-think 2.6s ease-in-out infinite}
.owlp.m-sad .owlp-body{animation:owlp-sad 3.4s ease-in-out infinite;filter:saturate(.7) brightness(.97)}
.owlp.m-clap .owlp-spark,.owlp.m-cheer .owlp-spark{animation:owlp-spark 1.3s ease-out infinite}
.owlp .owlp-spark.s2{animation-delay:.33s}
.owlp .owlp-spark.s3{animation-delay:.66s}
.owlp .owlp-spark.s4{animation-delay:.99s}
.owlp.clip:not(.tapped) .owlp-body{animation:none}
.owlp.tapped .owlp-body{animation:owlp-tap .55s cubic-bezier(.3,.7,.4,1) 1}

@media (prefers-reduced-motion: reduce){.owlp *{animation:none!important}}
`;

// أماكن نجوم الاحتفال حول البومة (نسبة من حجمها)
export const SPARKS: { left: string; top: string; color: string }[] = [
  { left: "-6%", top: "18%", color: "#FFC83D" },
  { left: "88%", top: "10%", color: "#FFC83D" },
  { left: "92%", top: "55%", color: "#5FD3DF" },
  { left: "-10%", top: "60%", color: "#5FD3DF" },
];
