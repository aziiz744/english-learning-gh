import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/lib/supabase";
import { proActive, refreshPro } from "@/lib/pro";
import { computeStreak, dayKey, type DayRec } from "@/lib/learner-stats";
import { GRAMMAR_LESSONS } from "@/grammar";
import { BoltIcon, FlameIcon } from "@/components/reward-fx";
import { FeatureTile, FEATURE_COLORS, type FeatureName } from "@/components/feature-icons";

/** أيقونة صغيرة بلون محدّد */
const Ico = ({ n, tone, size = 22 }: { n: FeatureName; tone: keyof typeof FEATURE_COLORS; size?: number }) => (
  <FeatureTile name={n} size={size} color={FEATURE_COLORS[tone][0]} dark={FEATURE_COLORS[tone][1]} radius={Math.round(size * 0.32)} />
);

// ════════════════════════════════════════════════════════════════
//  لوحة الإدارة — بيانات النظام الحالي فقط:
//   • التعلّم (learner_stats): النقاط، الأسئلة، الدقّة، الكلمات، السلسلة، النشاط اليومي
//   • القواعد (grammar_progress): القاعدة الحالية، المراحل المجتازة، النجوم
//   • العضوية (user_stats): Pro وتاريخ انتهائه
//   • الاتصال (user_sessions): متصل الآن / آخر ظهور
//  مصدرها دالة آمنة واحدة: admin_dashboard() — ملف supabase-admin-dashboard.sql
// ════════════════════════════════════════════════════════════════

const BRAND = "#16B6C6";
const GOLD = "#D97706";
const ONLINE_MS = 5 * 60 * 1000;

interface GrammarRow { lesson: string; stage: number; stars: number; best: number; attempts: number; passed: boolean }
interface Row {
  id: string; email: string; created_at: string; last_sign_in_at: string | null;
  is_pro: boolean; pro_expires_at: string | null;
  learner: { xp?: number; answered?: number; correct?: number; sessions?: number; words?: Record<string, string>; daily?: Record<string, DayRec> } | null;
  learner_updated: string | null; last_seen: string | null; grammar: GrammarRow[];
}
interface AdminUser {
  id: string; email: string; joined: number; lastSeen: number | null; online: boolean;
  isPro: boolean; proExpired: boolean; proExpires: string | null;
  xp: number; answered: number; accuracy: number | null; words: number; streak: number;
  lastLearnDay: string | null; learnedToday: boolean; daily: Record<string, DayRec>;
  rulesDone: number; currentRule: string | null; currentStage: number | null; stagesPassed: number; stars: number;
}

const TOTAL_STAGES = GRAMMAR_LESSONS.reduce((n, l) => n + (l.stages?.length ?? 0), 0);

function toUser(r: Row, now: number): AdminUser {
  const d = r.learner ?? {};
  const daily = d.daily ?? {};
  const answered = d.answered ?? 0;
  const learnedDays = Object.keys(daily).filter(k => (daily[k]?.answered ?? 0) > 0).sort();
  const passed = new Set(r.grammar.filter(g => g.passed).map(g => `${g.lesson}:${g.stage}`));
  let rulesDone = 0, currentRule: string | null = null, currentStage: number | null = null;
  for (const l of GRAMMAR_LESSONS) {
    const st = l.stages ?? [];
    const first = st.find(s => !passed.has(`${l.id}:${s.id}`));
    if (!first) { rulesDone++; continue; }
    if (!currentRule) { currentRule = l.title; currentStage = first.id; }
  }
  const lastSeen = r.last_seen ? new Date(r.last_seen).getTime() : null;
  const today = dayKey();
  return {
    id: r.id, email: r.email || `مستخدم ${r.id.slice(0, 6)}`, joined: new Date(r.created_at).getTime(),
    lastSeen, online: !!lastSeen && now - lastSeen < ONLINE_MS,
    isPro: proActive(r.is_pro, r.pro_expires_at, now), proExpired: r.is_pro && !proActive(r.is_pro, r.pro_expires_at, now),
    proExpires: r.pro_expires_at,
    xp: d.xp ?? 0, answered, accuracy: answered > 0 ? Math.round(((d.correct ?? 0) / answered) * 100) : null,
    words: Object.keys(d.words ?? {}).length, streak: computeStreak(daily),
    lastLearnDay: learnedDays[learnedDays.length - 1] ?? null, learnedToday: (daily[today]?.answered ?? 0) > 0, daily,
    rulesDone, currentRule, currentStage,
    stagesPassed: passed.size, stars: r.grammar.reduce((n, g) => n + (g.stars ?? 0), 0),
  };
}

// ── تنسيق الوقت بالعربي ──
function ago(ms: number | null, now = Date.now()): string {
  if (!ms) return "—";
  const s = Math.max(0, (now - ms) / 1000);
  if (s < 60) return "الآن";
  if (s < 3600) { const m = Math.round(s / 60); return m === 1 ? "قبل دقيقة" : m === 2 ? "قبل دقيقتين" : m <= 10 ? `قبل ${m} دقائق` : `قبل ${m} دقيقة`; }
  if (s < 86400) { const h = Math.round(s / 3600); return h === 1 ? "قبل ساعة" : h === 2 ? "قبل ساعتين" : h <= 10 ? `قبل ${h} ساعات` : `قبل ${h} ساعة`; }
  const dd = Math.floor(s / 86400);
  if (dd === 1) return "أمس";
  if (dd === 2) return "قبل يومين";
  if (dd <= 10) return `قبل ${dd} أيام`;
  if (dd < 30) return `قبل ${dd} يوماً`;
  return fmtDate(ms);
}
function dayAgo(key: string | null): string {
  if (!key) return "لم يبدأ بعد";
  const [y, m, d] = key.split("-").map(Number);
  const t = new Date(y, m - 1, d).getTime();
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const diff = Math.round((today.getTime() - t) / 86400000);
  return diff <= 0 ? "اليوم" : diff === 1 ? "أمس" : diff === 2 ? "قبل يومين" : diff <= 10 ? `قبل ${diff} أيام` : `قبل ${diff} يوماً`;
}
// تقويم ميلادي وأرقام إنجليزية دائماً (بعض الأجهزة تعرض ar-SA بالهجري)
const fmtDate = (s: string | number) => new Date(s).toLocaleDateString("ar-u-ca-gregory-nu-latn", { day: "numeric", month: "short", year: "numeric" });
const num = (n: number) => n.toLocaleString("en-US");

function card(extra: object = {}) {
  return {
    background: "hsl(var(--card))", borderRadius: 20, padding: 14,
    borderStyle: "solid", borderWidth: "1.5px 1.5px 4px 1.5px", borderColor: "hsl(var(--border))",
    boxShadow: "0 4px 14px rgba(15,40,60,0.05)", ...extra,
  } as const;
}

// ═════════ الصفحة ═════════
type Filter = "all" | "today" | "pro" | "idle" | "new";
type Sort = "recent" | "xp" | "joined";

export default function Admin() {
  const { user, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [legacy, setLegacy] = useState(false);       // الدالة الجديدة غير مثبّتة بعد
  const [updatedAt, setUpdatedAt] = useState<number>(Date.now());
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("recent");
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user?.isAdmin) { setLocation("/"); return; }
    load();
    const t = window.setInterval(() => load(true), 60_000);
    return () => window.clearInterval(t);
  }, [user, authLoading]);

  async function load(silent = false) {
    if (!silent) setLoading(true);
    const { data, error } = await supabase.rpc("admin_dashboard");
    if (!error && Array.isArray(data)) {
      setRows(data as Row[]); setLegacy(false);
    } else {
      // احتياط: قبل تشغيل ملف SQL — نعرض الحسابات والعضوية فقط
      const [{ data: au }, { data: st }] = await Promise.all([
        supabase.rpc("get_all_users"),
        supabase.from("user_stats").select("user_id, is_pro, pro_expires_at"),
      ]);
      const sm = new Map<string, any>(((st as any[]) ?? []).map(s => [s.user_id, s]));
      setRows(((au as any[]) ?? []).map(u => ({
        id: u.id, email: u.email, created_at: u.created_at, last_sign_in_at: null,
        is_pro: !!sm.get(u.id)?.is_pro, pro_expires_at: sm.get(u.id)?.pro_expires_at ?? null,
        learner: null, learner_updated: null, last_seen: null, grammar: [],
      })));
      setLegacy(true);
    }
    setUpdatedAt(Date.now());
    setLoading(false);
  }

  const now = updatedAt;
  const users = useMemo(() => rows.map(r => toUser(r, now)), [rows, now]);

  // ── الأرقام العامة ──
  const kpi = useMemo(() => {
    const weekAgo = now - 7 * 86400000;
    const last7 = new Set<string>();
    const days7: string[] = [];
    for (let i = 0; i < 7; i++) { const d = new Date(now); d.setDate(d.getDate() - i); days7.push(dayKey(d)); }
    let answered = 0, correct = 0;
    for (const u of users) {
      if (days7.some(k => (u.daily[k]?.answered ?? 0) > 0)) last7.add(u.id);
      answered += u.answered;
      correct += Math.round(((u.accuracy ?? 0) / 100) * u.answered);
    }
    return {
      total: users.length,
      today: users.filter(u => u.learnedToday).length,
      week: last7.size,
      pro: users.filter(u => u.isPro).length,
      online: users.filter(u => u.online).length,
      newWeek: users.filter(u => u.joined >= weekAgo).length,
      answered,
      accuracy: answered > 0 ? Math.round((correct / answered) * 100) : null,
      started: users.filter(u => u.answered > 0).length,
    };
  }, [users, now]);

  // نشاط آخر 14 يوماً (عدد المتعلّمين النشطين كل يوم)
  const activity = useMemo(() => {
    const out: { key: string; label: string; n: number; isToday: boolean }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now); d.setDate(d.getDate() - i);
      const k = dayKey(d);
      out.push({ key: k, label: `${d.getDate()}/${d.getMonth() + 1}`, isToday: i === 0, n: users.filter(u => (u.daily[k]?.answered ?? 0) > 0).length });
    }
    return out;
  }, [users, now]);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const weekAgo = now - 7 * 86400000;
    let l = users.filter(u => !s || u.email.toLowerCase().includes(s));
    if (filter === "today") l = l.filter(u => u.learnedToday);
    if (filter === "pro") l = l.filter(u => u.isPro || u.proExpired);
    if (filter === "new") l = l.filter(u => u.joined >= weekAgo);
    if (filter === "idle") l = l.filter(u => { if (!u.lastLearnDay) return true; return dayAgo(u.lastLearnDay) !== "اليوم" && Date.now() - new Date(u.lastLearnDay).getTime() > 7 * 86400000; });
    const lastAct = (u: AdminUser) => Math.max(u.lastSeen ?? 0, u.lastLearnDay ? new Date(u.lastLearnDay).getTime() : 0);
    return [...l].sort((a, b) =>
      sort === "xp" ? b.xp - a.xp : sort === "joined" ? b.joined - a.joined : (Number(b.online) - Number(a.online)) || lastAct(b) - lastAct(a));
  }, [users, q, filter, sort, now]);

  async function setPro(u: AdminUser, action: "grant" | "extend" | "revoke") {
    const base = action === "extend" && u.proExpires && new Date(u.proExpires).getTime() > Date.now() ? new Date(u.proExpires).getTime() : Date.now();
    const expiresAt = action === "revoke" ? null : new Date(base + 30 * 86400000).toISOString();
    const isPro = action !== "revoke";
    if (action === "revoke" && !confirm(`إلغاء عضوية Pro لـ ${u.email}؟`)) return;
    setBusy(u.id);
    try {
      const { error: rpcError } = await supabase.rpc("admin_set_pro", { target_user_id: u.id, new_is_pro: isPro, new_expires_at: expiresAt });
      if (rpcError) {
        // بديل: تعديل العضوية فقط — بدون لمس أي بيانات أخرى للمستخدم
        const { data: upd, error } = await supabase.from("user_stats").update({ is_pro: isPro, pro_expires_at: expiresAt }).eq("user_id", u.id).select("user_id");
        if (error) throw error;
        if (!upd?.length) {
          const { error: insErr } = await supabase.from("user_stats").insert({ user_id: u.id, is_pro: isPro, pro_expires_at: expiresAt });
          if (insErr) throw insErr;
        }
      }
      if (u.id === user?.id) refreshPro();
      await load(true);
    } catch (err: any) {
      alert("تعذّر تعديل العضوية: " + (err?.message ?? "خطأ غير معروف"));
    }
    setBusy(null);
  }

  async function deleteUser(u: AdminUser) {
    if (!confirm(`حذف حساب ${u.email} نهائياً؟\nسيُحذف كل تقدّمه ولا يمكن التراجع.`)) return;
    setBusy(u.id);
    const { error } = await supabase.rpc("admin_delete_user", { target_user_id: u.id });
    if (error) alert("تعذّر الحذف: " + error.message);
    await load(true);
    setBusy(null);
  }

  if (!user?.isAdmin) return null;

  const maxAct = Math.max(1, ...activity.map(a => a.n));

  return (
    <div dir="rtl" style={{ maxWidth: 820, margin: "0 auto", padding: "8px 14px 120px" }}>
      {/* العنوان */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, margin: "6px 2px 14px" }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 900, margin: 0, color: "hsl(var(--foreground))" }}>لوحة الإدارة</h1>
          <div style={{ fontSize: 12.5, color: "hsl(var(--muted-foreground))", marginTop: 2 }}>آخر تحديث {ago(updatedAt)} · يتحدّث تلقائياً كل دقيقة</div>
        </div>
        <motion.button whileTap={{ y: 2 }} onClick={() => load()} disabled={loading}
          style={{ ...card({ padding: "9px 14px", borderRadius: 14 }), cursor: "pointer", fontWeight: 800, fontSize: 13.5, color: BRAND, display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ display: "inline-block", animation: loading ? "adm-spin 0.9s linear infinite" : undefined }}>⟳</span> تحديث
        </motion.button>
      </div>
      <style>{`@keyframes adm-spin{to{transform:rotate(360deg)}}`}</style>

      {legacy && (
        <div style={{ ...card({ background: "#FFF7E6", borderColor: "#F5C451 #F5C451 #D9A21E #F5C451" }), marginBottom: 14, fontSize: 13.5, lineHeight: 1.8, color: "#7C4A03" }}>
          <b style={{ display: "inline-flex", alignItems: "center", gap: 6, verticalAlign: "middle" }}><Ico n="warn" tone="gold" /> بيانات التعلّم غير متاحة بعد.</b> شغّل الملف <code style={{ direction: "ltr", display: "inline-block" }}>supabase-admin-dashboard.sql</code> مرة واحدة في Supabase ← SQL Editor ← Run، ثم اضغط «تحديث».
          حالياً تظهر الحسابات والعضوية فقط.
        </div>
      )}

      {/* الأرقام الرئيسية */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10, marginBottom: 10 }}>
        <Kpi icon={<Ico n="users" tone="teal" size={26} />} label="المستخدمون" value={num(kpi.total)} sub={`${num(kpi.newWeek)} جديد هذا الأسبوع`} color={BRAND} />
        <Kpi icon={<Ico n="book" tone="green" size={26} />} label="تعلّموا اليوم" value={num(kpi.today)} sub={`${num(kpi.week)} خلال 7 أيام`} color="#16a34a" />
        <Kpi icon={<Ico n="online" tone="blue" size={26} />} label="متصل الآن" value={num(kpi.online)} sub="آخر 5 دقائق" color="#0EA5E9" />
        <Kpi icon={<Ico n="crown" tone="gold" size={26} />} label="مشتركو Pro" value={num(kpi.pro)} sub={kpi.total ? `${Math.round((kpi.pro / kpi.total) * 100)}% من المستخدمين` : "—"} color={GOLD} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10, marginBottom: 14 }}>
        <Kpi small icon={<Ico n="pencil" tone="blue" />} label="أسئلة مُجابة" value={num(kpi.answered)} />
        <Kpi small icon={<Ico n="target" tone="green" />} label="الدقّة" value={kpi.accuracy === null ? "—" : `${kpi.accuracy}%`} />
        <Kpi small icon={<Ico n="ready" tone="orange" />} label="بدأوا التعلّم" value={kpi.total ? `${Math.round((kpi.started / kpi.total) * 100)}%` : "—"} sub={`${num(kpi.started)} من ${num(kpi.total)}`} />
      </div>

      {/* النشاط اليومي */}
      {!legacy && (
        <div style={{ ...card(), marginBottom: 14 }}>
          <div style={{ fontSize: 15, fontWeight: 900, color: "hsl(var(--foreground))" }}>المتعلّمون النشطون — آخر 14 يوماً</div>
          <div style={{ fontSize: 11.5, color: "hsl(var(--muted-foreground))", margin: "2px 0 12px" }}>نشط = أجاب سؤالاً واحداً على الأقل في ذلك اليوم</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 3, direction: "ltr" }}>
            {activity.map((a, i) => (
              <div key={a.key} title={`${a.key}: ${a.n}`} style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                <div style={{ fontSize: 10, fontWeight: 800, height: 13, color: a.n ? "hsl(var(--foreground))" : "transparent" }}>{a.n}</div>
                <div style={{ width: "100%", maxWidth: 24, height: a.n ? 8 + (a.n / maxAct) * 72 : 4, borderRadius: 6, transition: "height .5s",
                  background: a.isToday ? BRAND : a.n ? "#9EE3EA" : "hsl(var(--muted))" }} />
                <div style={{ fontSize: 9, height: 12, whiteSpace: "nowrap", color: a.isToday ? BRAND : "hsl(var(--muted-foreground))", fontWeight: a.isToday ? 900 : 600 }}>
                  {a.isToday ? "اليوم" : (13 - i) % 2 === 0 ? a.label : ""}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* البحث والتصفية */}
      <div style={{ ...card({ padding: 10 }), marginBottom: 10, display: "flex", flexDirection: "column", gap: 9 }}>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث بالبريد الإلكتروني…"
          style={{ width: "100%", boxSizing: "border-box", padding: "11px 14px", borderRadius: 13, border: "1.5px solid hsl(var(--border))", background: "hsl(var(--background))", fontSize: 14.5, color: "hsl(var(--foreground))", outline: "none" }} />
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
          {([["all", "الكل"], ["today", "تعلّموا اليوم"], ["pro", "Pro"], ["new", "جدد (7 أيام)"], ["idle", "متوقّفون +7 أيام"]] as [Filter, string][]).map(([k, t]) => (
            <Chip key={k} on={filter === k} onClick={() => setFilter(k)}>{t}</Chip>
          ))}
          <div style={{ flex: 1 }} />
          <select value={sort} onChange={e => setSort(e.target.value as Sort)}
            style={{ padding: "7px 10px", borderRadius: 11, border: "1.5px solid hsl(var(--border))", background: "hsl(var(--card))", fontSize: 13, fontWeight: 700, color: "hsl(var(--foreground))" }}>
            <option value="recent">الأحدث نشاطاً</option>
            <option value="xp">الأعلى نقاطاً</option>
            <option value="joined">الأحدث تسجيلاً</option>
          </select>
        </div>
      </div>

      <div style={{ fontSize: 12.5, color: "hsl(var(--muted-foreground))", margin: "2px 4px 8px" }}>{num(list.length)} مستخدم</div>

      {/* المستخدمون */}
      {loading && !rows.length ? (
        <div style={{ textAlign: "center", padding: 40, color: "hsl(var(--muted-foreground))" }}>جاري التحميل…</div>
      ) : list.length === 0 ? (
        <div style={{ ...card(), textAlign: "center", padding: 30, color: "hsl(var(--muted-foreground))" }}>لا يوجد مستخدمون بهذا التصنيف</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {list.map(u => <UserCard key={u.id} u={u} legacy={legacy} busy={busy === u.id} self={u.id === user?.id}
            onPro={a => setPro(u, a)} onDelete={() => deleteUser(u)} />)}
        </div>
      )}
    </div>
  );
}

// ═════════ مكوّنات ═════════
function Kpi({ icon, label, value, sub, color, small = false }: { icon: ReactNode; label: string; value: string; sub?: string; color?: string; small?: boolean }) {
  return (
    <div style={{ ...card({ padding: small ? "11px 13px" : 14 }), display: "flex", flexDirection: "column", gap: 2 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 800, color: "hsl(var(--muted-foreground))" }}>
        {icon}{label}
      </div>
      <div style={{ fontSize: small ? 20 : 27, fontWeight: 900, color: color ?? "hsl(var(--foreground))", lineHeight: 1.15, fontVariantNumeric: "tabular-nums" }}>{value}</div>
      {sub && <div style={{ fontSize: 11.5, color: "hsl(var(--muted-foreground))" }}>{sub}</div>}
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} style={{
      padding: "6px 12px", borderRadius: 999, fontSize: 12.5, fontWeight: 800, cursor: "pointer",
      border: `1.5px solid ${on ? BRAND : "hsl(var(--border))"}`, background: on ? "rgba(22,182,198,0.12)" : "hsl(var(--card))",
      color: on ? "#0E8A96" : "hsl(var(--muted-foreground))",
    }}>{children}</button>
  );
}

function Stat({ icon, value, label }: { icon: ReactNode; value: string; label: string }) {
  return (
    <div style={{ flex: 1, minWidth: 64, textAlign: "center", padding: "7px 4px", borderRadius: 12, background: "hsl(var(--muted) / 0.55)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 5, fontSize: 15, fontWeight: 900, color: "hsl(var(--foreground))", fontVariantNumeric: "tabular-nums" }}>{icon}{value}</div>
      <div style={{ fontSize: 10.5, fontWeight: 700, color: "hsl(var(--muted-foreground))", marginTop: 1 }}>{label}</div>
    </div>
  );
}

function UserCard({ u, legacy, busy, self, onPro, onDelete }: {
  u: AdminUser; legacy: boolean; busy: boolean; self: boolean;
  onPro: (a: "grant" | "extend" | "revoke") => void; onDelete: () => void;
}) {
  const initial = (u.email.trim()[0] ?? "?").toUpperCase();
  const proDays = u.isPro && u.proExpires ? Math.max(0, Math.ceil((new Date(u.proExpires).getTime() - Date.now()) / 86400000)) : null;
  return (
    <div style={{ ...card({ padding: 13, opacity: busy ? 0.6 : 1 }), borderColor: u.isPro ? "#F5C451 #F5C451 #D9A21E #F5C451" : "hsl(var(--border))" }}>
      {/* السطر الأول: الهوية والحالة */}
      <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
        <div style={{ position: "relative", flexShrink: 0 }}>
          <div style={{ width: 42, height: 42, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 18,
            color: "#fff", background: u.isPro ? "linear-gradient(150deg,#FBBF24,#D97706)" : `linear-gradient(150deg,${BRAND},#0E8A96)` }}>{initial}</div>
          <span title={u.online ? "متصل الآن" : "غير متصل"} style={{ position: "absolute", bottom: -2, left: -2, width: 13, height: 13, borderRadius: "50%",
            background: u.online ? "#22c55e" : "#CBD5E1", border: "2.5px solid hsl(var(--card))" }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <span style={{ fontWeight: 900, fontSize: 14.5, color: "hsl(var(--foreground))", direction: "ltr", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "100%" }}>{u.email}</span>
            {self && <Tag bg="#E0F7FA" fg="#0E7490">أنت</Tag>}
            {u.isPro && <Tag bg="linear-gradient(135deg,#FDE68A,#F59E0B)" fg="#7C4A03">PRO</Tag>}
            {u.proExpired && <Tag bg="hsl(var(--muted))" fg="hsl(var(--muted-foreground))">Pro منتهي</Tag>}
          </div>
          <div style={{ fontSize: 11.5, color: "hsl(var(--muted-foreground))", marginTop: 2 }}>
            {u.online ? <b style={{ color: "#16a34a" }}>متصل الآن</b> : <>آخر ظهور {ago(u.lastSeen)}</>}
            {" · "}سجّل {fmtDate(u.joined)}
          </div>
        </div>
      </div>

      {/* أرقام التعلّم */}
      {!legacy && (
        u.answered > 0 ? (
          <>
            <div style={{ display: "flex", gap: 6, marginTop: 11 }}>
              <Stat icon={<BoltIcon size={17} />} value={num(u.xp)} label="نقاط" />
              <Stat icon={<FlameIcon size={17} />} value={String(u.streak)} label="سلسلة" />
              <Stat icon={<Ico n="target" tone="green" size={18} />} value={u.accuracy === null ? "—" : `${u.accuracy}%`} label="دقّة" />
              <Stat icon={<Ico n="words" tone="teal" size={18} />} value={num(u.words)} label="كلمة" />
            </div>
            <div style={{ marginTop: 9, fontSize: 12.5, lineHeight: 1.7 }}>
              <div style={{ fontWeight: 800, color: "hsl(var(--foreground))" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>{u.currentRule ? <><Ico n="pin" tone="rose" size={20} /> {u.currentRule} — المرحلة {u.currentStage}</> : <><Ico n="flag" tone="green" size={20} /> أنهى كل القواعد المتاحة</>}</span>
              </div>
              <div style={{ color: "hsl(var(--muted-foreground))" }}>
                {u.stagesPassed} من {TOTAL_STAGES} مراحل · {u.stars} نجمة · آخر تعلّم: {dayAgo(u.lastLearnDay)}
              </div>
            </div>
          </>
        ) : (
          <div style={{ marginTop: 10, fontSize: 12.5, color: "hsl(var(--muted-foreground))", background: "hsl(var(--muted) / 0.5)", borderRadius: 12, padding: "8px 11px" }}>
            لم يبدأ التعلّم بعد
          </div>
        )
      )}

      {/* العضوية والإجراءات */}
      <div style={{ display: "flex", alignItems: "center", gap: 7, marginTop: 11, paddingTop: 10, borderTop: "1px dashed hsl(var(--border))", flexWrap: "wrap" }}>
        <span style={{ fontSize: 12.5, fontWeight: 800, color: u.isPro ? GOLD : "hsl(var(--muted-foreground))", flex: "1 1 120px", lineHeight: 1.5 }}>
          {u.isPro ? (u.proExpires ? <>Pro حتى {fmtDate(u.proExpires)}<br /><span style={{ fontWeight: 700, fontSize: 11.5 }}>باقي {proDays} يوم</span></> : "Pro دائم") : "حساب مجاني"}
        </span>
        {u.isPro ? (
          <>
            <ActBtn disabled={busy} onClick={() => onPro("extend")} tone="gold">+30 يوم</ActBtn>
            <ActBtn disabled={busy} onClick={() => onPro("revoke")} tone="plain">إلغاء Pro</ActBtn>
          </>
        ) : (
          <ActBtn disabled={busy} onClick={() => onPro("grant")} tone="gold">منح Pro (30 يوم)</ActBtn>
        )}
        {!self && <ActBtn disabled={busy} onClick={onDelete} tone="danger" aria="حذف الحساب"><Ico n="trash" tone="rose" size={20} /></ActBtn>}
      </div>
    </div>
  );
}

function Tag({ bg, fg, children }: { bg: string; fg: string; children: ReactNode }) {
  return <span style={{ fontSize: 10.5, fontWeight: 900, padding: "2px 7px", borderRadius: 7, background: bg, color: fg, whiteSpace: "nowrap" }}>{children}</span>;
}

function ActBtn({ tone, onClick, disabled, children, aria }: { tone: "gold" | "plain" | "danger"; onClick: () => void; disabled?: boolean; children: ReactNode; aria?: string }) {
  const s = tone === "gold"
    ? { background: "linear-gradient(135deg,#FDE68A,#F59E0B)", color: "#6B3F02", borderColor: "#D9A21E" }
    : tone === "danger"
      ? { background: "#FEF2F2", color: "#DC2626", borderColor: "#FCA5A5" }
      : { background: "hsl(var(--card))", color: "hsl(var(--foreground))", borderColor: "hsl(var(--border))" };
  return (
    <motion.button whileTap={{ y: 2 }} onClick={onClick} disabled={disabled} aria-label={aria}
      style={{ ...s, padding: "7px 12px", borderRadius: 11, fontSize: 12.5, fontWeight: 900, cursor: disabled ? "default" : "pointer",
        borderStyle: "solid", borderWidth: "1.5px 1.5px 3px 1.5px" }}>{children}</motion.button>
  );
}
