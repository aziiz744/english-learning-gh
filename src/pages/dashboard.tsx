import { useState, useEffect } from "react";
import { prefersReducedMotion } from "@/lib/page-fx";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { GRAMMAR_LESSONS, learnedLessons } from "@/grammar";
import { Owl } from "@/components/owl";
import { StageTrack, StarIcon } from "@/components/grammar-ui";
import { RuleIcon } from "@/components/rule-icons";
import { FeatureTile, FEATURE_COLORS } from "@/components/feature-icons";
import { BoltIcon, FlameIcon, REWARD_CSS } from "@/components/reward-fx";
import { useLearner, dayKey, type DayRec } from "@/lib/learner-stats";
import { levelStatus, CEFR_LEVELS, levelTestId, levelCertified } from "@/grammar/levels";
import { useGrammarProgress, stagePassed, lessonStars, lessonCompleted } from "@/lib/grammar-progress";
import { triggerLoginModal } from "@/lib/modal-state";
import { dueItems, nextDueDay, whenLabel, SRS_DAYS } from "@/lib/smart-review";

// ════════════════════════════════════════════════════════════════
// تقدّمي — كل رقم هنا محسوب من بياناتك الفعلية:
//   النقاط/الأسئلة/الدقّة/الكلمات/النشاط اليومي ← learner-stats
//   المراحل والنجوم ← grammar-progress
// (نفس المصدر الذي يقرأ منه الشريط العلوي، فالأرقام متطابقة دائماً)
// ════════════════════════════════════════════════════════════════

const BRAND = "#16B6C6";
const DAYS_AR = ["أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"];
const LESSON_COLORS: [string, string][] = [["#16B6C6", "#0E8A96"], ["#8B5CF6", "#6D3FD6"], ["#F59E0B", "#C97A06"]];

function card(extra: object = {}) {
  return {
    background: "hsl(var(--card))", borderRadius: 20, padding: "14px",
    borderStyle: "solid", borderWidth: "1.5px 1.5px 4px 1.5px", borderColor: "hsl(var(--border))",
    boxShadow: "0 4px 14px rgba(15,40,60,0.05)", ...extra,
  } as const;
}

function lastNDays(n: number) {
  const out: { key: string; label: string; isToday: boolean }[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    out.push({ key: dayKey(d), label: i === 0 ? "اليوم" : DAYS_AR[d.getDay()], isToday: i === 0 });
  }
  return out;
}

// رقم يعدّ من الصفر لقيمته (مرة عند فتح الصفحة) — يحترم «تقليل الحركة»
function NumUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [v, setV] = useState(() => (prefersReducedMotion() ? to : 0));
  useEffect(() => {
    if (prefersReducedMotion() || to === 0) { setV(to); return; }
    let raf = 0; const start = performance.now() + 180; const dur = Math.min(1100, 500 + to * 2);
    const step = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / dur));
      setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{v.toLocaleString("en-US")}{suffix}</>;
}

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { data, streak, accuracy, signedIn } = useLearner();
  const { progress } = useGrammarProgress();
  const [allWords, setAllWords] = useState(false);

  // المستوى = إتقان القواعد + اختبار المستوى (الإطار الأوروبي CEFR) — النقاط لا ترفعه
  const lvl = levelStatus(progress);
  const learned = learnedLessons(progress).length;
  const lvlPct = lvl.certifiedTop ? 100 : (lvl.mastered / lvl.total) * 100;
  const nextLvl = CEFR_LEVELS[lvl.index + 1];
  const testOpen = lvl.allMastered && !lvl.certifiedTop && lvl.testReadyAt !== null && Date.now() >= lvl.testReadyAt;
  const testWaitH = lvl.testReadyAt ? Math.max(1, Math.ceil((lvl.testReadyAt - Date.now()) / 3600000)) : 0;
  const [showRemaining, setShowRemaining] = useState(false);
  const days = lastNDays(7);
  const week = days.map(d => ({ ...d, rec: data.daily[d.key] ?? ({ xp: 0, answered: 0, correct: 0 } as DayRec) }));
  const weekXp = week.reduce((s, d) => s + d.rec.xp, 0);
  const maxXp = Math.max(1, ...week.map(d => d.rec.xp));
  const words = Object.entries(data.words);
  const allStages = GRAMMAR_LESSONS.flatMap(l => (l.stages ?? []).map(s => ({ l, s })));
  const stagesPassed = allStages.filter(({ l, s }) => stagePassed(progress, l.id, s.id)).length;
  const starsTotal = GRAMMAR_LESSONS.reduce((s, l) => s + lessonStars(progress, l), 0);
  const empty = data.sessions === 0 && stagesPassed === 0;

  const stats = [
    { icon: <BoltIcon size={22} />, value: <NumUp to={data.xp} />, label: "نقطة XP", color: "#F59E0B" },
    { icon: <FlameIcon size={22} flicker={streak > 0} />, value: <NumUp to={streak} />, label: streak === 1 ? "يوم متتالٍ" : "أيام متتالية", sub: `أطول سلسلة: ${data.bestStreak}`, color: "#F97316" },
    { icon: <FeatureTile name="target" size={24} color={FEATURE_COLORS.green[0]} dark={FEATURE_COLORS.green[1]} radius={8} />, value: <NumUp to={accuracy} suffix="%" />, label: "دقّة الإجابات", sub: `${data.correct} صحيحة من ${data.answered}`, color: "#16a34a" },
    { icon: <FeatureTile name="done" size={24} color={FEATURE_COLORS.teal[0]} dark={FEATURE_COLORS.teal[1]} radius={8} />, value: <NumUp to={data.answered} />, label: "سؤالاً أجبت عليه", sub: `${data.sessions} جولة مكتملة`, color: BRAND },
  ];

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: "8px 4px 40px", direction: "rtl" }}>
      <style>{REWARD_CSS}</style>
      {/* ── الرأس + المستوى ── */}
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
        style={{ position: "relative", overflow: "hidden", borderRadius: 24, padding: "16px 16px 14px", margin: "8px 0 14px",
          background: `linear-gradient(135deg, ${BRAND} 0%, #0e8a96 55%, #0b6f7a 100%)`, boxShadow: `0 10px 30px ${BRAND}40`, color: "#fff" }}>
        <div style={{ position: "absolute", width: 150, height: 150, borderRadius: "50%", background: "rgba(255,255,255,0.08)", left: -40, top: -60 }} />
        <div style={{ display: "flex", alignItems: "center", gap: 12, position: "relative" }}>
          <Owl mood={empty ? "wave" : "idle"} size={70} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 700, opacity: 0.85 }}>تقدّمي</div>
            <div style={{ fontSize: 22, fontWeight: 900 }}>
              مستواك: {lvl.level.name} <span style={{ direction: "ltr", display: "inline-block", fontSize: 15, background: "rgba(255,255,255,0.2)", borderRadius: 8, padding: "1px 7px", verticalAlign: 3 }}>{lvl.level.id}</span>
            </div>
            <div style={{ fontSize: 12.5, opacity: 0.88 }}>
              {lvl.certifiedTop ? "أتممت كل المستويات"
                : `أتقنت ${lvl.mastered} من ${lvl.total} قاعدة في هذا المستوى`}
            </div>
          </div>
        </div>
        <div style={{ position: "relative", marginTop: 12, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.25)", overflow: "hidden" }}>
          {/* يمتلئ من اليمين (بداية المستوى) نحو اليسار؛ العرض مضبوط أيضاً في style كي لا يظهر ممتلئاً قبل الحركة */}
          <motion.div initial={{ width: 0 }} animate={{ width: `${lvlPct}%` }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: `${lvlPct}%`, minWidth: lvlPct > 0 ? 10 : 0, borderRadius: 5, background: "linear-gradient(270deg,#FFE27A,#FFC531)" }} />
        </div>
        {/* سلّم المستويات */}
        {/* السلّم بنفس اتجاه الشريط: A1 عند بدايته (اليمين) و C1 عند نهايته */}
        <div style={{ position: "relative", display: "flex", justifyContent: "space-between", marginTop: 8, direction: "rtl" }}>
          {CEFR_LEVELS.map((L, i) => (
            <span key={L.id} style={{ fontSize: 11.5, fontWeight: 900, padding: "2px 8px", borderRadius: 8,
              background: i < lvl.index ? "#FFC531" : i === lvl.index ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.14)",
              color: i < lvl.index ? "#5a3d00" : i === lvl.index ? "#0b6f7a" : "rgba(255,255,255,0.7)" }}>
              <span style={{ direction: "ltr", unicodeBidi: "isolate" }}>{i < lvl.index ? "✓ " : ""}{L.id}</span>
            </span>
          ))}
        </div>
        {!lvl.certifiedTop && (
          <div style={{ position: "relative", marginTop: 10, fontSize: 12.5, fontWeight: 700, lineHeight: 1.6, opacity: 0.95 }}>
            {!lvl.allMastered && (
              <>للوصول إلى «{nextLvl?.name} {nextLvl?.id}»: أتقن كل قواعد المستوى ثم انجح في «اختبار المستوى» بـ 90٪.{" "}
                <button onClick={() => setShowRemaining(v => !v)}
                  style={{ background: "none", border: "none", color: "#FFE27A", fontWeight: 900, fontSize: 12.5, cursor: "pointer", padding: 0, textDecoration: "underline" }}>
                  {showRemaining ? "إخفاء" : `باقي عليك ${lvl.total - lvl.mastered} قاعدة`}
                </button>
              </>
            )}
            {lvl.allMastered && !testOpen && <>أتقنت كل قواعد المستوى — «اختبار المستوى» يُفتح بعد {testWaitH} ساعة — نتأكد إن المعلومة ثبتت.</>}
            {testOpen && (
              <button onClick={() => setLocation(`/grammar/${levelTestId(lvl.level.id)}`)}
                style={{ width: "100%", marginTop: 2, padding: "12px", borderRadius: 14, border: "none", cursor: "pointer",
                  background: "linear-gradient(90deg,#FFE27A,#FFC531)", color: "#5a3d00", fontWeight: 900, fontSize: 15, boxShadow: "0 3px 0 #c99a12" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <FeatureTile name="level" size={26} color={FEATURE_COLORS.gold[0]} dark={FEATURE_COLORS.gold[1]} radius={9} />
                  ابدأ اختبار المستوى {lvl.level.id}{lvl.testBest ? ` — أفضل نتيجة ${lvl.testBest}٪` : ""}
                </span>
              </button>
            )}
          </div>
        )}
        {showRemaining && !lvl.allMastered && (
          <div style={{ position: "relative", marginTop: 8, display: "flex", flexWrap: "wrap", gap: 6 }}>
            {lvl.remaining.map(r => (
              <span key={r.id} style={{ fontSize: 11.5, fontWeight: 800, padding: "4px 9px", borderRadius: 10,
                background: r.available ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.1)", color: r.available ? "#fff" : "rgba(255,255,255,0.65)" }}>
                {r.title}{r.available ? "" : " · قريباً"}
              </span>
            ))}
          </div>
        )}
      </motion.div>

      {/* ── شهاداتي: لكل مستوى اجتاز اختباره ── */}
      {CEFR_LEVELS.filter(L => levelCertified(progress, L)).map(L => (
        <motion.button key={L.id} whileTap={{ y: 2 }} onClick={() => setLocation(`/certificate/${L.id}`)}
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }}
          style={{ ...card({ padding: "12px 14px", marginBottom: 14 }), width: "100%", display: "flex", alignItems: "center", gap: 12, cursor: "pointer", textAlign: "right", direction: "rtl",
            background: "linear-gradient(135deg, #FFF8E6, hsl(var(--card)))", border: "1.5px solid #E2B04A66" }}>
          <svg width="42" height="42" viewBox="0 0 60 60" aria-hidden="true" style={{ flexShrink: 0 }}>
            <path d="M22 34 15 56l8-4 5 6 3-22Z" fill="#16B6C6" /><path d="M38 34l7 22-8-4-5 6-3-22Z" fill="#0E8E9B" />
            <circle cx="30" cy="26" r="19" fill="#E2B04A" stroke="#fff" strokeWidth="3" />
            <text x="30" y="32" textAnchor="middle" fontSize="15" fontWeight="900" fill="#fff" fontFamily="Arial">{L.id}</text>
          </svg>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: "block", fontSize: 14.5, fontWeight: 900, color: "hsl(var(--foreground))" }}>شهادة المستوى {L.id} — {L.name}</span>
            <span style={{ display: "block", fontSize: 12.5, fontWeight: 700, color: "hsl(var(--muted-foreground))" }}>اعرضها، شاركها، أو حمّلها PDF</span>
          </span>
        </motion.button>
      ))}

      {/* ── اختبار شامل: يقيّم نفسه في كل ما تعلّمه (نُقل من الرئيسية) ── */}
      {learned > 0 && (
        <motion.button whileTap={{ y: 2 }} onClick={() => setLocation("/grammar/review-all")}
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
          style={{ ...card({ padding: "12px 14px", marginBottom: 14 }), width: "100%", display: "flex", alignItems: "center", gap: 12, cursor: "pointer", textAlign: "right", direction: "rtl" }}>
          <FeatureTile name="quiz" size={42} color={FEATURE_COLORS.teal[0]} dark={FEATURE_COLORS.teal[1]} />
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: "block", fontSize: 14.5, fontWeight: 900, color: "hsl(var(--foreground))" }}>اختبار شامل</span>
            <span style={{ display: "block", fontSize: 12.5, fontWeight: 700, color: "hsl(var(--muted-foreground))" }}>
              أسئلة من {learned === 1 ? "القاعدة اللي تعلّمتها" : `كل القواعد اللي تعلّمتها (${learned})`} — قيّم نفسك
            </span>
          </span>
          <span style={{ fontSize: 13, fontWeight: 900, color: BRAND, flexShrink: 0 }}>ابدأ ←</span>
        </motion.button>
      )}

      {/* ── الزائر: احفظ تقدّمك ── */}
      {!signedIn && (
        <button onClick={() => triggerLoginModal()}
          style={{ ...card({ padding: "11px 14px", marginBottom: 14 }), width: "100%", display: "flex", alignItems: "center", gap: 10, cursor: "pointer", textAlign: "right", direction: "rtl" }}>
          <FeatureTile name="cloud" size={30} color={FEATURE_COLORS.teal[0]} dark={FEATURE_COLORS.teal[1]} radius={10} />
          <span style={{ flex: 1, fontSize: 13.5, fontWeight: 800, color: "hsl(var(--foreground))" }}>تقدّمك محفوظ على هذا الجهاز فقط — سجّل دخولك ليُحفظ في حسابك</span>
          <span style={{ fontSize: 13, fontWeight: 900, color: BRAND }}>دخول ←</span>
        </button>
      )}

      {empty ? (
        /* ── لا نشاط بعد ── */
        <div style={{ ...card({ padding: "26px 18px" }), textAlign: "center" }}>
          <div style={{ fontSize: 18, fontWeight: 900, color: "hsl(var(--foreground))", marginBottom: 6 }}>لم تبدأ بعد</div>
          <p style={{ fontSize: 14, color: "hsl(var(--muted-foreground))", margin: "0 0 16px", lineHeight: 1.7 }}>
            أكمل أول جولة تدريب وستظهر هنا نقاطك ودقّتك وسلسلة أيامك والكلمات التي تعلّمتها.
          </p>
          <button onClick={() => setLocation("/")}
            style={{ padding: "13px 26px", borderRadius: 16, background: BRAND, color: "#fff", border: "none", fontWeight: 900, fontSize: 15.5, cursor: "pointer", boxShadow: "0 4px 0 #0E8A96" }}>
            ابدأ أول درس ←
          </button>
        </div>
      ) : (
        <>
          {/* ── البطاقات الأربع ── */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
            {stats.map((st, i) => (
              <motion.div key={st.label} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.06 }}
                style={card({ borderColor: `${st.color}40` })}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 38, height: 38, borderRadius: 12, background: `${st.color}18`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{st.icon}</span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 22, fontWeight: 900, color: st.color, lineHeight: 1.1, direction: "ltr", textAlign: "right" }}>{st.value}</div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: "hsl(var(--foreground))" }}>{st.label}</div>
                  </div>
                </div>
                {st.sub && <div style={{ fontSize: 11.5, color: "hsl(var(--muted-foreground))", marginTop: 7, fontWeight: 700 }}>{st.sub}</div>}
              </motion.div>
            ))}
          </div>

          {/* ── نشاط آخر 7 أيام ── */}
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} style={card({ marginBottom: 14 })}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span style={{ fontSize: 15, fontWeight: 900, color: "hsl(var(--foreground))" }}>نشاط آخر 7 أيام</span>
              <span style={{ fontSize: 12.5, fontWeight: 800, color: "#D97706", direction: "ltr" }}>{weekXp} XP</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6, alignItems: "end", height: 120, direction: "ltr" }}>
              {week.map((d, i) => (
                <div key={d.key} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: "100%", gap: 5 }}>
                  <span style={{ fontSize: 10.5, fontWeight: 800, color: d.rec.xp ? "hsl(var(--foreground))" : "transparent" }}>{d.rec.xp}</span>
                  <motion.div initial={{ height: 0 }} animate={{ height: `${d.rec.xp ? Math.max(8, (d.rec.xp / maxXp) * 78) : 4}%` }}
                    transition={{ delay: 0.3 + i * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    style={{ height: `${d.rec.xp ? Math.max(8, (d.rec.xp / maxXp) * 78) : 4}%`, width: "100%", maxWidth: 30, borderRadius: 8,
                      background: d.rec.xp ? (d.isToday ? "linear-gradient(180deg,#FFC531,#F59E0B)" : `linear-gradient(180deg,${BRAND},#0E8A96)`) : "hsl(var(--border))" }} />
                </div>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6, marginTop: 6, direction: "ltr" }}>
              {week.map(d => (
                <span key={d.key} style={{ fontSize: 10.5, fontWeight: d.isToday ? 900 : 700, textAlign: "center", color: d.isToday ? "#D97706" : "hsl(var(--muted-foreground))" }}>{d.label}</span>
              ))}
            </div>
          </motion.div>

          {/* ── مسار القواعد ── */}
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.32 }} style={card({ marginBottom: 14 })}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span style={{ fontSize: 15, fontWeight: 900, color: "hsl(var(--foreground))" }}>مسار القواعد</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12.5, fontWeight: 800, color: "hsl(var(--muted-foreground))" }}>
                {stagesPassed}/{allStages.length} مراحل · <StarIcon size={14} /> {starsTotal}
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {GRAMMAR_LESSONS.map((l, i) => {
                const [c, cd] = LESSON_COLORS[i % LESSON_COLORS.length];
                const done = lessonCompleted(progress, l);
                return (
                  <button key={l.id} onClick={() => setLocation(`/grammar/${l.id}`)}
                    style={{ background: "none", border: "none", padding: 0, cursor: "pointer", textAlign: "right", direction: "rtl" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                      <span style={{ width: 30, height: 30, borderRadius: 10, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                        background: `linear-gradient(150deg, ${c}, ${cd})`, boxShadow: `0 2px 0 ${cd}` }}>
                        <RuleIcon id={l.id} size={24} ink={cd} />
                      </span>
                      <span style={{ fontSize: 14.5, fontWeight: 900, color: "hsl(var(--foreground))", flex: 1 }}>{l.title}</span>
                      {done && <span style={{ fontSize: 11, fontWeight: 900, color: "#92400E", background: "linear-gradient(135deg,#FDE68A,#FBBF24)", padding: "2px 8px", borderRadius: 999 }}>مكتملة</span>}
                    </div>
                    <StageTrack lesson={l} progress={progress} color={c} dark={cd} compact />
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* ── الذاكرة: المراجعة الذكية ── */}
          {(Object.keys(data.srs).length > 0 || data.srsMastered > 0) && (() => {
            const items = Object.values(data.srs);
            const dueN = dueItems(data).length;
            const next = nextDueDay(data);
            // توزيع النقاط على فترات المراجعة (يوم/٣/أسبوع/أسبوعين/شهر)
            const perBox = SRS_DAYS.map((_, b) => items.filter(it => it.box === b).length);
            const maxBox = Math.max(1, ...perBox);
            const labels = ["يوم", "٣ أيام", "أسبوع", "أسبوعين", "شهر"];
            return (
              <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.34 }} style={card()}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, fontWeight: 900, color: "hsl(var(--foreground))" }}>
                    <FeatureTile name="memory" size={28} color={FEATURE_COLORS.purple[0]} dark={FEATURE_COLORS.purple[1]} />
                    ذاكرتك
                  </span>
                  {data.srsMastered > 0 && (
                    <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 800, color: "#16a34a" }}>
                      <FeatureTile name="mastered" size={22} color={FEATURE_COLORS.gold[0]} dark={FEATURE_COLORS.gold[1]} />
                      ثبّتت {data.srsMastered} نهائياً
                    </span>
                  )}
                </div>
                <p style={{ fontSize: 12.5, color: "hsl(var(--muted-foreground))", margin: "0 0 12px", lineHeight: 1.6 }}>
                  نقاط أخطأت فيها وتتابعها المراجعة الذكية — كل ما نجحت فيها تبعد مراجعتها لين تثبت.
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6, alignItems: "end", height: 74, direction: "rtl" }}>
                  {perBox.map((n, b) => (
                    <div key={b} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                      <span style={{ fontSize: 12, fontWeight: 900, color: n ? "#6D3FD6" : "hsl(var(--muted-foreground))" }}>{n}</span>
                      <div style={{ width: "100%", height: Math.max(4, (n / maxBox) * 40), borderRadius: 6,
                        background: n ? `linear-gradient(180deg, #A78BFA, #7C3AED)` : "hsl(var(--muted))", opacity: 0.35 + 0.65 * ((b + 1) / SRS_DAYS.length) }} />
                    </div>
                  ))}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6, direction: "rtl", marginTop: 4 }}>
                  {labels.map(l => <span key={l} style={{ fontSize: 10.5, fontWeight: 700, color: "hsl(var(--muted-foreground))", textAlign: "center" }}>{l}</span>)}
                </div>
                {dueN > 0 ? (
                  <button onClick={() => setLocation("/grammar/smart-review")}
                    style={{ width: "100%", marginTop: 12, padding: "11px", borderRadius: 14, border: "none", cursor: "pointer",
                      background: "linear-gradient(135deg, #8B5CF6, #6D3FD6)", color: "#fff", fontWeight: 900, fontSize: 14.5, boxShadow: "0 3px 0 #5530B8" }}>
                    راجع الآن — {dueN} مستحقّة اليوم ←
                  </button>
                ) : next ? (
                  <div style={{ marginTop: 10, fontSize: 12.5, fontWeight: 800, color: "#6D3FD6", textAlign: "center" }}>المراجعة الجاية {whenLabel(next)}</div>
                ) : null}
              </motion.div>
            );
          })()}

          {/* ── الكلمات المكتسبة ── */}
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.38 }} style={card()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, fontWeight: 900, color: "hsl(var(--foreground))" }}>
                <FeatureTile name="words" size={28} color={FEATURE_COLORS.teal[0]} dark={FEATURE_COLORS.teal[1]} />
                كلمات تعلّمتها
              </span>
              <span style={{ fontSize: 13, fontWeight: 900, color: BRAND }}>{words.length}</span>
            </div>
            {words.length === 0 ? (
              <p style={{ fontSize: 13, color: "hsl(var(--muted-foreground))", margin: 0 }}>الكلمة تُضاف هنا حين تجيب جملتها إجابة صحيحة.</p>
            ) : (
              <>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                  {(allWords ? words : words.slice(-24)).map(([en, ar]) => (
                    <span key={en} style={{ background: "hsl(var(--muted) / 0.6)", borderRadius: 11, padding: "5px 10px", fontSize: 12.5 }}>
                      <b style={{ color: "hsl(var(--foreground))", direction: "ltr", display: "inline-block" }}>{en}</b>
                      <span style={{ color: "hsl(var(--muted-foreground))" }}> — {ar}</span>
                    </span>
                  ))}
                </div>
                {words.length > 24 && (
                  <button onClick={() => setAllWords(v => !v)}
                    style={{ marginTop: 10, background: "none", border: "none", color: BRAND, fontWeight: 900, fontSize: 13, cursor: "pointer" }}>
                    {allWords ? "عرض أقل" : `عرض الكل (${words.length})`}
                  </button>
                )}
              </>
            )}
          </motion.div>
        </>
      )}
    </div>
  );
}
