import { useEffect, useState } from "react";
import { useLocation, useRoute } from "wouter";
import { motion } from "framer-motion";
import { verifyCert, arDate, type VerifyResult } from "@/lib/certificate";
import { CEFR_LEVELS } from "@/grammar/levels";

// ════════════════════════════════════════════════════════════════
//  التحقق من شهادة: /verify أو /verify/OWL-A1-XXXXX — صفحة عامة لأي أحد
// ════════════════════════════════════════════════════════════════

const PRIMARY = "hsl(var(--primary))";

export default function VerifyPage() {
  const [, nav] = useLocation();
  const [, params] = useRoute("/verify/:id");
  const [code, setCode] = useState(params?.id ?? "");
  const [state, setState] = useState<"idle" | "busy" | "ok" | "none" | "error">("idle");
  const [res, setRes] = useState<VerifyResult | null>(null);

  const check = async (id = code) => {
    const c = id.trim().toUpperCase();
    if (!/^OWL-[A-Z0-9]{2}-[A-Z0-9]{5}$/.test(c)) { setState("none"); setRes(null); return; }
    setState("busy");
    const r = await verifyCert(c);
    if (r === "error") { setState("error"); return; }
    setRes(r); setState(r ? "ok" : "none");
    if (params?.id !== c) nav(`/verify/${c}`, { replace: true });
  };
  useEffect(() => { if (params?.id) check(params.id); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const lvlName = res ? CEFR_LEVELS.find(l => l.id === res.level)?.name ?? "" : "";

  return (
    <div style={{ maxWidth: 520, margin: "0 auto", padding: "28px 16px 48px", direction: "rtl" }}>
      <div style={{ textAlign: "center", marginBottom: 18 }}>
        <div style={{ fontSize: 15, fontWeight: 800, color: PRIMARY }}>Owlio · قواعد الإنجليزية</div>
        <h1 style={{ fontSize: 26, fontWeight: 900, marginTop: 6 }}>التحقق من شهادة</h1>
        <p style={{ fontSize: 14, color: "hsl(var(--muted-foreground))", marginTop: 6, lineHeight: 1.7 }}>
          اكتب رقم الشهادة المكتوب أسفلها — مثل <span style={{ direction: "ltr", display: "inline-block", fontWeight: 800 }}>OWL-A1-7F3K9</span>
        </p>
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <input value={code} onChange={e => setCode(e.target.value.toUpperCase())} onKeyDown={e => e.key === "Enter" && check()}
          placeholder="OWL-A1-XXXXX" dir="ltr" autoCapitalize="characters"
          style={{ flex: 1, minWidth: 0, fontSize: 18, fontWeight: 800, letterSpacing: 1, padding: "13px 14px", borderRadius: 14, border: "2px solid hsl(var(--border))", background: "hsl(var(--card))", color: "hsl(var(--foreground))", outline: "none", textAlign: "center" }} />
        <button onClick={() => check()} disabled={state === "busy"}
          style={{ padding: "0 20px", borderRadius: 14, border: "none", borderBottom: "4px solid rgba(0,0,0,.2)", background: PRIMARY, color: "#fff", fontWeight: 900, fontSize: 16, cursor: "pointer" }}>
          {state === "busy" ? "…" : "تحقّق"}
        </button>
      </div>

      {state === "ok" && res && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          style={{ marginTop: 20, background: "hsl(var(--card))", border: "2px solid #16a34a55", borderBottomWidth: 5, borderRadius: 22, padding: 20, textAlign: "center" }}>
          <div style={{ width: 58, height: 58, borderRadius: 99, background: "#16a34a", color: "#fff", fontSize: 32, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 10px" }}>✓</div>
          <div style={{ fontSize: 18, fontWeight: 900, color: "#16a34a" }}>شهادة صحيحة وصادرة من Owlio</div>
          <div style={{ fontSize: 26, fontWeight: 900, marginTop: 12 }}>{res.name}</div>
          <div style={{ fontSize: 15, color: "hsl(var(--muted-foreground))", marginTop: 6, lineHeight: 1.8 }}>
            {res.female ? "أتمّت" : "أتمّ"} قواعد <b style={{ color: "hsl(var(--foreground))" }}>المستوى {res.level}{lvlName ? ` — ${lvlName}` : ""}</b>
            {res.score != null && <> · نتيجة الاختبار <b style={{ color: "hsl(var(--foreground))", direction: "ltr", display: "inline-block" }}>{res.score}%</b></>}
            <br />بتاريخ {arDate(res.issued_at)}
          </div>
          <div style={{ fontSize: 12, color: "hsl(var(--muted-foreground))", marginTop: 14 }}>
            شهادة إتمام من تطبيق Owlio للتعلّم — وليست شهادة رسمية معتمدة.
          </div>
        </motion.div>
      )}
      {state === "none" && (
        <div style={{ marginTop: 20, background: "#fef2f2", border: "1.5px solid #fecaca", borderRadius: 18, padding: 16, textAlign: "center", color: "#b91c1c", fontWeight: 700, lineHeight: 1.7 }}>
          ما لقينا شهادة بهذا الرقم. تأكد من كتابته مثل ما هو مكتوب أسفل الشهادة.
        </div>
      )}
      {state === "error" && (
        <div style={{ marginTop: 20, textAlign: "center", color: "hsl(var(--muted-foreground))" }}>تعذّر الاتصال — حاول بعد قليل.</div>
      )}

      <div style={{ textAlign: "center", marginTop: 28 }}>
        <button onClick={() => nav("/")} style={{ background: "none", border: "none", color: PRIMARY, fontWeight: 800, fontSize: 15, cursor: "pointer" }}>
          تعرّف على Owlio ←
        </button>
      </div>
    </div>
  );
}
