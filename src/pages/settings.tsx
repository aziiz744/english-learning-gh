import { useState, type ReactNode } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/lib/supabase";
import { isNative, hapticLight } from "@/lib/native";
import { getReminderPrefs, setReminder, type ReminderPrefs } from "@/lib/reminder";
import { APP_VERSION } from "@/lib/version";

// ════════════════════════════════════════════════════════════════
//  الإعدادات: التذكير اليومي · الحساب (وحذفه — شرط من Apple) · عن التطبيق
// ════════════════════════════════════════════════════════════════

const PRIMARY = "hsl(var(--primary))";
const TIMES: { h: number; label: string }[] = [
  { h: 7, label: "٧ ص" }, { h: 12, label: "١٢ ظ" }, { h: 16, label: "٤ م" },
  { h: 18, label: "٦ م" }, { h: 20, label: "٨ م" }, { h: 22, label: "١٠ م" },
];

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={{ marginBottom: 18 }}>
      <h2 style={{ fontSize: 13, fontWeight: 800, color: "hsl(var(--muted-foreground))", margin: "0 6px 8px" }}>{title}</h2>
      <div style={{ background: "hsl(var(--card))", border: "1.5px solid hsl(var(--border))", borderBottomWidth: 4, borderRadius: 20, padding: 16 }}>
        {children}
      </div>
    </section>
  );
}

function Toggle({ on, onChange, disabled }: { on: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button role="switch" aria-checked={on} disabled={disabled} onClick={() => { hapticLight(); onChange(!on); }}
      style={{
        width: 52, height: 31, borderRadius: 99, border: "none", padding: 3, cursor: disabled ? "default" : "pointer",
        background: on ? PRIMARY : "hsl(var(--muted))", opacity: disabled ? 0.5 : 1, transition: "background .2s", flexShrink: 0,
        display: "flex", justifyContent: on ? "flex-end" : "flex-start",   // RTL مثل آيفون بالعربي: مفعّل = الدائرة يسار
      }}>
      <motion.span layout transition={{ type: "spring", stiffness: 600, damping: 36 }}
        style={{ width: 25, height: 25, borderRadius: 99, background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,.25)", display: "block" }} />
    </button>
  );
}

export default function Settings() {
  const [, nav] = useLocation();
  const { user, logout } = useAuth();
  const [prefs, setPrefs] = useState<ReminderPrefs>(getReminderPrefs);
  const [denied, setDenied] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const update = async (p: ReminderPrefs) => {
    setPrefs(p); setDenied(false);
    const ok = await setReminder(p);
    if (!ok) { setPrefs({ ...p, on: false }); setDenied(true); }
  };

  const deleteAccount = async () => {
    setBusy(true); setErr(null);
    const { error } = await supabase.rpc("delete_my_account");
    if (error) { setBusy(false); setErr("تعذّر حذف الحساب الآن. حاول مرة ثانية بعد قليل."); return; }
    try {
      // نمسح نسخة الجهاز من تقدّم هذا الحساب
      if (user?.id) Object.keys(localStorage).filter(k => k.includes(user.id)).forEach(k => localStorage.removeItem(k));
    } catch { /* ignore */ }
    await logout();
    window.location.assign("/");
  };

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: "20px 16px 40px", direction: "rtl" }}>
      <button onClick={() => nav("/")}
        style={{ background: "none", border: "none", color: "hsl(var(--muted-foreground))", fontSize: 15, fontWeight: 700, cursor: "pointer", marginBottom: 12 }}>
        → رجوع
      </button>
      <h1 style={{ fontSize: 26, fontWeight: 900, marginBottom: 18 }}>الإعدادات</h1>

      <Card title="التذكير اليومي">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 16 }}>ذكّرني أتدرّب كل يوم</div>
            <div style={{ fontSize: 13, color: "hsl(var(--muted-foreground))", marginTop: 3, lineHeight: 1.6 }}>
              {isNative ? "تذكير واحد في اليوم — وما يجيك إذا تدرّبت قبله." : "التذكير يعمل في تطبيق الجوال."}
            </div>
          </div>
          <Toggle on={prefs.on && isNative} disabled={!isNative} onChange={v => update({ ...prefs, on: v })} />
        </div>
        <AnimatePresence initial={false}>
          {prefs.on && isNative && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: "hidden" }}>
              <div style={{ fontSize: 13, fontWeight: 700, margin: "16px 0 8px", color: "hsl(var(--muted-foreground))" }}>وقت التذكير</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
                {TIMES.map(t => {
                  const sel = prefs.hour === t.h && prefs.minute === 0;
                  return (
                    <button key={t.h} onClick={() => { hapticLight(); update({ ...prefs, hour: t.h, minute: 0 }); }}
                      style={{
                        padding: "10px 0", borderRadius: 14, fontWeight: 800, fontSize: 15, cursor: "pointer",
                        border: `2px solid ${sel ? PRIMARY : "hsl(var(--border))"}`, borderBottomWidth: 4,
                        background: sel ? "hsl(var(--primary) / 0.12)" : "hsl(var(--card))", color: sel ? PRIMARY : "hsl(var(--foreground))",
                      }}>{t.label}</button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {denied && (
          <div style={{ marginTop: 12, fontSize: 13, color: "#b45309", lineHeight: 1.7 }}>
            الإشعارات مقفلة لهذا التطبيق. فعّلها من «الإعدادات» في جوالك ← Owlio ← الإشعارات، ثم ارجع هنا.
          </div>
        )}
      </Card>

      <Card title="الحساب">
        {user ? (<>
          <div style={{ fontSize: 14, color: "hsl(var(--muted-foreground))" }}>مسجّل باسم</div>
          <div style={{ fontWeight: 800, fontSize: 16, direction: "ltr", textAlign: "right", marginTop: 2, wordBreak: "break-all" }}>{user.email ?? "—"}</div>
          <button onClick={() => { setConfirm(true); setErr(null); }}
            style={{ marginTop: 16, width: "100%", padding: "12px 0", borderRadius: 14, border: "1.5px solid #fecaca", background: "#fef2f2", color: "#dc2626", fontWeight: 800, fontSize: 15, cursor: "pointer" }}>
            حذف الحساب
          </button>
        </>) : (
          <div style={{ fontSize: 14, color: "hsl(var(--muted-foreground))", lineHeight: 1.7 }}>
            أنت تستخدم التطبيق بدون حساب — تقدّمك محفوظ على هذا الجهاز فقط. سجّل دخولك من قائمة «المزيد» عشان ينحفظ تقدّمك في كل أجهزتك.
          </div>
        )}
      </Card>

      <Card title="عن التطبيق">
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15 }}>
          <span style={{ fontWeight: 700 }}>الإصدار</span><span style={{ color: "hsl(var(--muted-foreground))" }}>{APP_VERSION}</span>
        </div>
        <button onClick={() => nav("/privacy")}
          style={{ marginTop: 12, background: "none", border: "none", padding: 0, color: PRIMARY, fontWeight: 800, fontSize: 15, cursor: "pointer" }}>
          سياسة الخصوصية
        </button>
      </Card>

      {/* تأكيد حذف الحساب */}
      <AnimatePresence>
        {confirm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => !busy && setConfirm(false)}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", zIndex: 80, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 380, damping: 36 }}
              onClick={e => e.stopPropagation()}
              style={{ width: "100%", maxWidth: 560, background: "hsl(var(--card))", borderRadius: "26px 26px 0 0", padding: "22px 18px calc(22px + env(safe-area-inset-bottom, 0px))", direction: "rtl" }}>
              <div style={{ fontSize: 20, fontWeight: 900, marginBottom: 8 }}>متأكد تبي تحذف حسابك؟</div>
              <div style={{ fontSize: 14, color: "hsl(var(--muted-foreground))", lineHeight: 1.8 }}>
                بينحذف حسابك وكل تقدّمك (القواعد، النقاط، السلسلة، المراجعة) نهائياً، وما نقدر نرجّعه.
              </div>
              {err && <div style={{ marginTop: 10, fontSize: 13, color: "#dc2626" }}>{err}</div>}
              <button disabled={busy} onClick={deleteAccount}
                style={{ marginTop: 18, width: "100%", padding: "14px 0", borderRadius: 16, border: "none", borderBottom: "4px solid #991b1b", background: "#dc2626", color: "#fff", fontWeight: 900, fontSize: 16, cursor: "pointer", opacity: busy ? 0.6 : 1 }}>
                {busy ? "جاري الحذف…" : "نعم، احذف حسابي نهائياً"}
              </button>
              <button disabled={busy} onClick={() => setConfirm(false)}
                style={{ marginTop: 10, width: "100%", padding: "12px 0", borderRadius: 16, border: "none", background: "none", color: "hsl(var(--foreground))", fontWeight: 800, fontSize: 15, cursor: "pointer" }}>
                إلغاء
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
