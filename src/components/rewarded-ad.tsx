import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Owl } from "@/components/owl";
import { isProNow } from "@/lib/pro";

// ════════════════════════════════════════════════════════════════
//  إعلان بمكافأة (Rewarded Ad)
//
//  ⚠️ مهم قبل النشر في App Store / Google Play:
//  هذه شاشة إعلان مؤقّتة (5 ثوانٍ) لتجربة التدفّق كاملاً.
//  عند تجهيز حساب AdMob يُستبدل محتوى showAd() داخل useRewardedAd
//  باستدعاء إعلان AdMob الحقيقي (@capacitor-community/admob) —
//  وبقية التطبيق لا يحتاج أي تعديل لأنه يتعامل مع:
//      const ok = await showAd();   // true = شاهد الإعلان كاملاً
// ════════════════════════════════════════════════════════════════

const AD_SECONDS = 5;

export function useRewardedAd() {
  const [open, setOpen] = useState(false);
  const resolver = useRef<((ok: boolean) => void) | null>(null);

  const showAd = () => new Promise<boolean>(resolve => {
    // عضو Pro لا يرى إعلانات أبداً (احتياط — الواجهات لا تعرض له زر الإعلان أصلاً)
    if (isProNow()) { resolve(true); return; }
    resolver.current = resolve;
    setOpen(true);
  });

  const finish = (ok: boolean) => {
    setOpen(false);
    resolver.current?.(ok);
    resolver.current = null;
  };

  const element = open ? <AdOverlay onDone={finish} /> : null;
  return { showAd, adElement: element };
}

function AdOverlay({ onDone }: { onDone: (ok: boolean) => void }) {
  const [left, setLeft] = useState(AD_SECONDS);
  useEffect(() => {
    const t = window.setInterval(() => setLeft(s => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, []);
  const done = left === 0;
  const R = 22, C = 2 * Math.PI * R;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(10,20,30,0.92)",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        padding: "max(env(safe-area-inset-top,0px),16px) 20px max(env(safe-area-inset-bottom,0px),16px)", direction: "rtl" }}>
      {/* العدّاد / زر الإغلاق */}
      <div style={{ position: "absolute", top: "max(env(safe-area-inset-top,0px),16px)", left: 18 }}>
        {done ? (
          <button onClick={() => onDone(true)} aria-label="إغلاق واستلام المكافأة"
            style={{ width: 44, height: 44, borderRadius: "50%", border: "none", background: "#fff", color: "#1C2A38", fontSize: 20, fontWeight: 900, cursor: "pointer" }}>✕</button>
        ) : (
          <svg width="52" height="52" viewBox="0 0 52 52">
            <circle cx="26" cy="26" r={R} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="4" />
            <circle cx="26" cy="26" r={R} fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (left / AD_SECONDS)} transform="rotate(-90 26 26)"
              style={{ transition: "stroke-dashoffset 1s linear" }} />
            <text x="26" y="31" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">{left}</text>
          </svg>
        )}
      </div>

      <div style={{ width: "100%", maxWidth: 360, borderRadius: 24, background: "linear-gradient(150deg,#16B6C6,#0B6F7A)", padding: "28px 20px", textAlign: "center", color: "#fff", boxShadow: "0 20px 50px rgba(0,0,0,0.35)" }}>
        <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1, opacity: 0.8, marginBottom: 6 }}>إعلان</div>
        <div style={{ display: "flex", justifyContent: "center" }}><Owl mood="wave" size={96} interactive={false} /></div>
        <div style={{ fontSize: 19, fontWeight: 900, marginTop: 8 }}>شكراً لأنك تدعمنا 💙</div>
        <div style={{ fontSize: 13.5, opacity: 0.92, marginTop: 6, lineHeight: 1.7 }}>
          مشاهدتك لهذا الإعلان تساعدنا نستمر ونطوّر Owlio،<br />ونبقيه مجانياً لك ولغيرك.
        </div>
      </div>

      <div style={{ marginTop: 18, color: "rgba(255,255,255,0.85)", fontSize: 14, fontWeight: 700 }}>
        {done ? "شكراً لدعمك! اضغط ✕ لاستلام قلبك ❤️" : `قلبك جاهز بعد ${left} ثوانٍ…`}
      </div>
    </motion.div>
  );
}
