import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { OwlBadge } from "@/components/owl-badge";

// ════════════════════════════════════════════════════════════════
// شاشة البداية — مصمّمة لتكون ناعمة تماماً على الجوال:
//  • البومة فيديو MP4 يفكّه معالج الجوال (سلس جداً وخفيف 380KB)
//    داخل شارة دائرية لونها = لون خلفية الفيديو، فلا حواف ظاهرة.
//  • الإطار الأول (صورة 30KB) يظهر فوراً حتى يبدأ الفيديو.
//  • كل الحركات الأخرى CSS على transform/opacity فقط (تعمل على
//    معالج الرسوميات ولا تزاحم تشغيل التطبيق).
// ════════════════════════════════════════════════════════════════

const CSS = `
@keyframes sp-in{0%{opacity:0;transform:scale(.6) translateY(18px)}60%{opacity:1;transform:scale(1.04) translateY(0)}100%{opacity:1;transform:scale(1) translateY(0)}}
@keyframes sp-ring{0%{transform:scale(.85);opacity:.5}100%{transform:scale(2.2);opacity:0}}
@keyframes sp-glow{0%,100%{transform:scale(1);opacity:.75}50%{transform:scale(1.08);opacity:1}}
@keyframes sp-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
@keyframes sp-line{from{opacity:0;transform:scaleX(0)}to{opacity:1;transform:scaleX(1)}}
@keyframes sp-bar{0%{transform:translateX(-100%)}100%{transform:translateX(190%)}}
.sp-badge{animation:sp-in .7s cubic-bezier(.2,.8,.3,1.1) .05s both;will-change:transform,opacity}
.sp-ring{position:absolute;inset:0;border-radius:50%;border:1.5px solid rgba(255,255,255,.22);animation:sp-ring 3s ease-out infinite;will-change:transform,opacity}
.sp-glow{position:absolute;inset:-70%;border-radius:50%;background:radial-gradient(circle,rgba(34,211,219,.28) 0%,rgba(34,211,219,0) 62%);animation:sp-glow 2.4s ease-in-out infinite;will-change:transform,opacity}
.sp-up{animation:sp-up .55s ease-out both}
.sp-line{animation:sp-line .5s ease-out .7s both}
.sp-bar{animation:sp-bar 1.3s ease-in-out infinite}
@media (prefers-reduced-motion: reduce){.sp-ring,.sp-glow,.sp-bar{animation:none}}
`;

const BADGE = 172;

export function SplashScreen({ onDone }: { onDone: () => void }) {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShow(false), 2400);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence onExitComplete={onDone}>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          style={{
            position: "fixed", inset: 0, zIndex: 9999,
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            background: `
              radial-gradient(ellipse 90% 50% at 50% 0%, hsl(185 80% 43% / 0.28), transparent 60%),
              radial-gradient(ellipse 70% 45% at 90% 100%, hsl(160 70% 45% / 0.16), transparent 55%),
              radial-gradient(ellipse 80% 50% at 10% 90%, hsl(200 75% 42% / 0.14), transparent 55%),
              hsl(222 22% 9%)
            `,
            overflow: "hidden",
          }}
        >
          <style>{CSS}</style>

          {/* الشارة: وهج + حلقات + فيديو البومة — كلها متمركزة على نفس النقطة */}
          <div style={{ position: "relative", width: BADGE, height: BADGE, marginBottom: 22 }}>
            <div className="sp-glow" />
            {[0, 1, 2].map(i => (
              <div key={i} className="sp-ring" style={{ animationDelay: `${i}s` }} />
            ))}
            <OwlBadge size={BADGE} className="sp-badge" style={{
              position: "absolute", inset: 0,
              boxShadow: "0 0 0 4px rgba(255,255,255,0.10), 0 18px 40px rgba(0,0,0,0.35)",
            }} />
          </div>

          {/* اسم التطبيق */}
          <h1 className="sp-up" style={{
            animationDelay: ".35s",
            fontSize: 46, fontWeight: 900, color: "#22D3DB", letterSpacing: 2, margin: 0,
            fontFamily: "'Outfit', sans-serif",
            textShadow: "0 0 30px rgba(34,211,219,0.5), 0 4px 16px rgba(0,0,0,0.4)",
          }}>
            Owlio
          </h1>

          {/* خط فاصل */}
          <div className="sp-line" style={{
            width: 60, height: 2.5, marginTop: 14, borderRadius: 2,
            background: "linear-gradient(90deg, transparent, #22D3DB, transparent)",
          }} />

          {/* شعار فرعي */}
          <p className="sp-up" style={{
            animationDelay: ".8s",
            marginTop: 16, fontSize: 16, fontWeight: 600,
            color: "rgba(255,255,255,0.9)", direction: "rtl", letterSpacing: 0.5,
          }}>
            رحلتك لإتقان الإنجليزية
          </p>

          {/* مؤشّر تحميل */}
          <div className="sp-up" style={{
            animationDelay: "1s",
            position: "absolute", bottom: 66, width: 140, height: 3,
            background: "rgba(255,255,255,0.22)", borderRadius: 3, overflow: "hidden",
          }}>
            <div className="sp-bar" style={{ width: "55%", height: "100%", background: "#22D3DB", borderRadius: 3 }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
