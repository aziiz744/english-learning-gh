import { useEffect, useMemo, useState } from "react";
import { useLocation, useRoute } from "wouter";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { useGrammarProgress } from "@/lib/grammar-progress";
import { useLearner } from "@/lib/learner-stats";
import { CEFR_LEVELS, levelCertified, levelTestId } from "@/grammar/levels";
import { triggerLoginModal } from "@/lib/modal-state";
import { hapticLight, hapticSuccess } from "@/lib/native";
import {
  type Certificate, fetchMyCert, issueCert, drawCert, certPng, certPdf, shareOrSave, verifyUrl,
} from "@/lib/certificate";

// ════════════════════════════════════════════════════════════════
//  صفحة الشهادة: /certificate/A1
//  ١) يكتب اسمه (يتثبّت عند الإصدار)  ٢) تصدر وتتوثّق  ٣) مشاركة الصورة · PDF · رابط التحقق
// ════════════════════════════════════════════════════════════════

const PRIMARY = "hsl(var(--primary))";
const btn = (bg: string, fg: string, border: string) => ({
  width: "100%", padding: "15px 0", borderRadius: 16, fontWeight: 900, fontSize: 16, cursor: "pointer",
  background: bg, color: fg, border: `2px solid ${border}`, borderBottomWidth: 5,
});

export default function CertificatePage() {
  const [, nav] = useLocation();
  const [, params] = useRoute("/certificate/:level");
  const levelId = (params?.level ?? "A1").toUpperCase();
  const lvl = CEFR_LEVELS.find(l => l.id === levelId);
  const { user } = useAuth();
  const { progress, loaded } = useGrammarProgress();
  const learner = useLearner();

  const certified = !!lvl && levelCertified(progress, lvl);
  const testRec = progress[levelTestId(levelId)]?.[1];
  const extra = useMemo(() => ({
    level: levelId, levelName: lvl?.name ?? "", rules: lvl?.rules.map(r => r.id) ?? [],
    xp: learner.data.xp, days: Object.values(learner.data.daily).filter(d => d.answered > 0).length,
  }), [levelId, lvl, learner.data.xp, learner.data.daily]);

  const [cert, setCert] = useState<Certificate | null>(null);
  const [checking, setChecking] = useState(true);
  const [name, setName] = useState("");
  const [female, setFemale] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [img, setImg] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  // شهادة صادرة من قبل؟
  useEffect(() => {
    if (!user?.id || !lvl) { setChecking(false); return; }
    setChecking(true);
    fetchMyCert(user.id, levelId, extra).then(c => { setCert(c); setChecking(false); });
    if (!name) setName([user.firstName, user.lastName].filter(Boolean).join(" "));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, levelId]);

  // معاينة الصورة (الصادرة، أو المسودّة أثناء كتابة الاسم)
  const draft: Certificate | null = cert ?? (lvl ? {
    ...extra, id: `OWL-${levelId}-•••••`, name: name.trim() || "اسمك هنا", female,
    issuedAt: testRec?.passedAt ?? new Date().toISOString(), score: testRec?.best ?? 0,
  } : null);
  useEffect(() => {
    if (!draft) return;
    let alive = true;
    const t = setTimeout(() => { drawCert(draft, "share").then(cv => { if (alive) setImg(cv.toDataURL("image/jpeg", 0.9)); }); }, cert ? 0 : 250);
    return () => { alive = false; clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cert, name, female, extra.xp, testRec?.best]);

  const issue = async () => {
    if (!user?.id || !draft) return;
    const n = name.trim();
    if (n.length < 2) { setErr("اكتب اسمك مثل ما تبيه يطلع في الشهادة"); return; }
    setBusy(true); setErr(null);
    const { cert: c, error } = await issueCert(user.id, { ...draft, name: n, female, issuedAt: testRec?.passedAt ?? new Date().toISOString() });
    setBusy(false);
    if (error || !c) { setErr(error ?? "صار خطأ"); return; }
    hapticSuccess(); setCert(c);
  };

  const act = async (kind: "png" | "pdf" | "link") => {
    if (!cert) return;
    hapticLight(); setNote(null);
    if (kind === "link") {
      try { await navigator.clipboard.writeText(verifyUrl(cert.id)); setNote("نسخنا رابط التحقق ✓"); } catch { setNote(verifyUrl(cert.id)); }
      return;
    }
    const blob = kind === "png" ? await certPng(cert) : await certPdf(cert);
    const r = await shareOrSave(blob, `Owlio-${cert.level}-${cert.id}.${kind}`, `شهادة Owlio — ${cert.level}`);
    if (r === "saved") setNote(kind === "pdf" ? "نزل ملف PDF ✓" : "نزلت الصورة ✓");
  };

  const wrap = (children: React.ReactNode) => (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: "18px 16px 48px", direction: "rtl" }}>
      <button onClick={() => nav("/dashboard")}
        style={{ background: "none", border: "none", color: "hsl(var(--muted-foreground))", fontSize: 15, fontWeight: 700, cursor: "pointer", marginBottom: 10 }}>
        → رجوع
      </button>
      {children}
    </div>
  );

  if (!lvl) return wrap(<p>المستوى غير موجود.</p>);
  if (!loaded || checking) return wrap(<p style={{ color: "hsl(var(--muted-foreground))" }}>لحظة…</p>);
  if (!certified && !cert) return wrap(<>
    <h1 style={{ fontSize: 24, fontWeight: 900, marginBottom: 8 }}>شهادة المستوى {levelId}</h1>
    <p style={{ color: "hsl(var(--muted-foreground))", lineHeight: 1.8 }}>
      الشهادة تنفتح لك بعد ما تتقن كل قواعد مستوى {levelId} وتجتاز اختبار المستوى بنسبة 90٪ أو أكثر.
    </p>
  </>);
  if (!user) return wrap(<>
    <h1 style={{ fontSize: 24, fontWeight: 900, marginBottom: 8 }}>مبروك! شهادتك جاهزة 🎓</h1>
    <p style={{ color: "hsl(var(--muted-foreground))", lineHeight: 1.8, marginBottom: 16 }}>
      سجّل دخولك عشان نصدر شهادتك برقم موثّق — أي أحد يقدر يتحقق منها، وتبقى محفوظة في حسابك.
    </p>
    <button onClick={() => triggerLoginModal()} style={btn(PRIMARY, "#fff", "hsl(var(--primary))")}>تسجيل الدخول</button>
  </>);

  return wrap(<>
    <h1 style={{ fontSize: 24, fontWeight: 900, marginBottom: 4 }}>{cert ? "شهادتك 🎓" : "اصدر شهادتك 🎓"}</h1>
    <p style={{ color: "hsl(var(--muted-foreground))", fontSize: 14, marginBottom: 14, lineHeight: 1.7 }}>
      {cert ? "احفظها أو شاركها — ورقمها يثبت إنها حقيقية." : "اكتب اسمك مثل ما تبيه يطلع — الاسم يتثبّت بعد الإصدار."}
    </p>

    {!cert && (
      <div style={{ background: "hsl(var(--card))", border: "1.5px solid hsl(var(--border))", borderBottomWidth: 4, borderRadius: 20, padding: 14, marginBottom: 14 }}>
        <input value={name} onChange={e => setName(e.target.value.slice(0, 32))} placeholder="الاسم الكامل"
          style={{ width: "100%", fontSize: 18, fontWeight: 800, padding: "12px 14px", borderRadius: 14, border: "2px solid hsl(var(--border))", background: "hsl(var(--background))", color: "hsl(var(--foreground))", outline: "none" }} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 10 }}>
          {[{ v: false, l: "أتمّ (ذكر)" }, { v: true, l: "أتمّت (أنثى)" }].map(o => (
            <button key={o.l} onClick={() => setFemale(o.v)}
              style={{ padding: "10px 0", borderRadius: 12, fontWeight: 800, fontSize: 14, cursor: "pointer",
                border: `2px solid ${female === o.v ? PRIMARY : "hsl(var(--border))"}`, background: female === o.v ? "hsl(var(--primary) / 0.1)" : "transparent",
                color: female === o.v ? PRIMARY : "hsl(var(--foreground))" }}>{o.l}</button>
          ))}
        </div>
      </div>
    )}

    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      style={{ borderRadius: 18, overflow: "hidden", boxShadow: "0 12px 34px rgba(15,40,60,.16)", marginBottom: 16, aspectRatio: "4 / 5", background: "#FFFDF8" }}>
      {img && <img src={img} alt="الشهادة" style={{ width: "100%", height: "100%", display: "block" }} />}
    </motion.div>

    {err && <div style={{ color: "#dc2626", fontSize: 14, marginBottom: 10 }}>{err}</div>}

    {!cert ? (
      <button disabled={busy} onClick={issue} style={{ ...btn(PRIMARY, "#fff", "hsl(var(--primary))"), opacity: busy ? 0.6 : 1 }}>
        {busy ? "جاري الإصدار…" : "إصدار الشهادة"}
      </button>
    ) : (
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <button onClick={() => act("png")} style={btn(PRIMARY, "#fff", "hsl(var(--primary))")}>مشاركة / حفظ الصورة</button>
        <button onClick={() => act("pdf")} style={btn("hsl(var(--card))", "hsl(var(--foreground))", "hsl(var(--border))")}>تحميل PDF للطباعة</button>
        <button onClick={() => act("link")} style={btn("hsl(var(--card))", "hsl(var(--foreground))", "hsl(var(--border))")}>نسخ رابط التحقق</button>
        {note && <div style={{ textAlign: "center", fontSize: 14, color: "hsl(var(--muted-foreground))", direction: note.startsWith("http") ? "ltr" : "rtl", wordBreak: "break-all" }}>{note}</div>}
        <div style={{ textAlign: "center", fontSize: 13, color: "hsl(var(--muted-foreground))", marginTop: 4 }}>
          رقم الشهادة: <b style={{ direction: "ltr", display: "inline-block", color: "hsl(var(--foreground))" }}>{cert.id}</b>
        </div>
      </div>
    )}
  </>);
}
