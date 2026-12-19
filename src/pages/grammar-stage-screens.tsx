import { motion } from "framer-motion";
import type { GrammarLesson, GrammarExercise } from "@/grammar/types";
import { DEFAULT_MAX_MISTAKES, mistakesLabel } from "@/grammar/types";
import { Owl } from "@/components/owl";
import { FeatureTile, FeatureIcon, FEATURE_COLORS } from "@/components/feature-icons";
import { Confetti } from "@/components/confetti";
import { XpTotal, CountUp } from "@/components/reward-fx";
import { StageTrack, StarIcon, LockIcon, CheckIcon, shortTitle } from "@/components/grammar-ui";
import { stagePassed, stageUnlocked, lessonCompleted, type Progress } from "@/lib/grammar-progress";
import { hapticError, hapticLight } from "@/lib/native";

// ════════════════════════════════════════════════════════════════
// شاشتا المراحل:
//   StageHub    — قائمة مراحل القاعدة (بطاقات ثلاثية الأبعاد) + الشرح + تدريب حر
//   StageResult — نتيجة المرحلة: اجتياز/نجوم/المرحلة التالية/فتح القاعدة التالية
// ════════════════════════════════════════════════════════════════

const STAGE_COLORS: [string, string][] = [
  ["#16B6C6", "#0E8A96"], ["#8B5CF6", "#6D3FD6"], ["#F59E0B", "#C97A06"], ["#EC4899", "#C72C79"],
];

export function StageHub({ lesson, progress, color, dark, onStart, onExplain, onFreePractice, onBack }: {
  lesson: GrammarLesson; progress: Progress; color: string; dark: string;
  onStart: (stage: number) => void; onExplain: () => void; onFreePractice: () => void; onBack: () => void;
}) {
  const stages = lesson.stages ?? [];
  const done = lessonCompleted(progress, lesson);

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: "0 16px 12px", width: "100%", height: "100%", flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
      {/* رأس */}
      <div style={{ display: "flex", alignItems: "center", height: 34, flexShrink: 0 }}>
        <button onClick={onBack} aria-label="رجوع"
          style={{ background: "none", border: "none", fontSize: 26, lineHeight: 1, padding: "0 4px", color: "hsl(var(--muted-foreground))", cursor: "pointer" }}>›</button>
      </div>

      <div style={{ flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden", paddingBottom: 6 }}>
        {/* العنوان */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          style={{ display: "flex", alignItems: "center", gap: 12, direction: "rtl", margin: "2px 0 16px" }}>
          <Owl mood={done ? "cheer" : "idle"} size={72} bounce />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <h1 style={{ fontSize: 22, fontWeight: 900, color: "hsl(var(--foreground))", margin: 0 }}>{lesson.title}</h1>
              <span style={{ fontSize: 12, fontWeight: 800, color, background: `${color}1a`, borderRadius: 999, padding: "2px 9px", direction: "ltr" }}>{lesson.titleEn}</span>
            </div>
            <p style={{ fontSize: 13, color: "hsl(var(--muted-foreground))", margin: "3px 0 0", lineHeight: 1.5 }}>
              {done ? "أتقنت القاعدة — يمكنك تحسين نجومك متى شئت" : "اجتز المراحل الأربع لتفتح القاعدة التالية — ولكل مرحلة عدد أخطاء مسموح"}
            </p>
          </div>
        </motion.div>

        {/* مسار المراحل */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }}
          style={{ background: "hsl(var(--card))", borderRadius: 22, padding: "16px 10px 12px", marginBottom: 14,
            borderStyle: "solid", borderWidth: "2px 2px 5px 2px", borderColor: `${color}40`, boxShadow: `0 8px 22px ${color}14` }}>
          <StageTrack lesson={lesson} progress={progress} color={color} dark={dark}
            onSelect={(s) => (stageUnlocked(progress, lesson, s) ? onStart(s) : hapticError())} />
        </motion.div>

        {/* بطاقات المراحل */}
        <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
          {stages.map((s, i) => {
            const [c, cd] = STAGE_COLORS[i % STAGE_COLORS.length];
            const rec = progress[lesson.id]?.[s.id];
            const passed = stagePassed(progress, lesson.id, s.id);
            const open = stageUnlocked(progress, lesson, s.id);
            const current = open && !passed;
            return (
              <motion.button key={s.id}
                initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.06 }}
                whileTap={{ y: 3 }}
                data-zoom={open ? "" : undefined}
                onClick={() => { if (open) { hapticLight(); onStart(s.id); } else hapticError(); }}
                style={{
                  display: "flex", alignItems: "center", gap: 13, direction: "rtl", textAlign: "right", cursor: "pointer",
                  background: open ? "hsl(var(--card))" : "hsl(var(--card) / 0.7)",
                  borderRadius: 20, padding: "12px 13px",
                  borderStyle: "solid", borderWidth: "2px 2px 5px 2px",
                  borderColor: current ? c : open ? `${c}55` : "hsl(var(--border))",
                  boxShadow: current ? `0 8px 20px ${c}26` : "0 3px 10px rgba(15,40,60,0.04)",
                }}>
                {/* أيقونة المرحلة ثلاثية الأبعاد */}
                <div style={{
                  width: 52, height: 52, borderRadius: 16, flexShrink: 0, fontSize: 24,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  background: open ? `linear-gradient(150deg, ${c}, ${cd})` : "linear-gradient(150deg,#EEF2F5,#D5DEE4)",
                  boxShadow: open ? `0 4px 0 ${cd}, inset 0 2px 0 rgba(255,255,255,0.35)` : "0 4px 0 #BFCAD1, inset 0 2px 0 rgba(255,255,255,0.7)",
                }}>
                  {open ? (passed ? <CheckIcon size={24} /> : <FeatureIcon name={s.icon} size={44} ink={cd} />) : <LockIcon size={20} color="#94A3B8" />}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 800, color: open ? c : "hsl(var(--muted-foreground))" }}>المرحلة {s.id}</div>
                  <div style={{ fontSize: 15.5, fontWeight: 900, color: open ? "hsl(var(--foreground))" : "hsl(var(--muted-foreground))" }}>{s.title}</div>
                  <div style={{ fontSize: 12, color: "hsl(var(--muted-foreground))", lineHeight: 1.45 }}>
                    {open ? s.subtitle : `تُفتح بعد اجتياز المرحلة ${s.id - 1}`}
                  </div>
                  {open && !passed && (
                    <div style={{ fontSize: 11, fontWeight: 800, marginTop: 3, color: s.mastery ? "#B45309" : "hsl(var(--muted-foreground))" }}>
                      {qCount(s.count ?? 10)} · المسموح {mistakesLabel(s.maxMistakes ?? DEFAULT_MAX_MISTAKES)}{s.mastery ? " · كتابة فقط" : ""}
                    </div>
                  )}
                </div>

                {/* الحالة */}
                <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  {passed ? (
                    <>
                      <div style={{ display: "flex", gap: 1, direction: "ltr" }}>
                        {[1, 2, 3].map(k => <StarIcon key={k} size={15} filled={(rec?.stars ?? 0) >= k} />)}
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 800, color: "hsl(var(--muted-foreground))", direction: "ltr" }}>{rec?.best ?? 0}%</span>
                    </>
                  ) : current ? (
                    <span style={{ fontSize: 13, fontWeight: 900, color: "#fff", background: `linear-gradient(150deg, ${c}, ${cd})`, padding: "7px 14px", borderRadius: 12, boxShadow: `0 3px 0 ${cd}` }}>
                      {rec?.attempts ? "حاول ←" : "ابدأ ←"}
                    </span>
                  ) : null}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* أزرار سفلية */}
      <div style={{ flexShrink: 0, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, paddingTop: 10, direction: "rtl" }}>
        <button onClick={onExplain}
          style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "11px", borderRadius: 16, background: "hsl(var(--card))", color: "hsl(var(--foreground))", fontWeight: 800, fontSize: 14.5, cursor: "pointer",
            borderStyle: "solid", borderWidth: "1.5px 1.5px 4px 1.5px", borderColor: "hsl(var(--border))" }}>
          <FeatureTile name="book" size={26} color={FEATURE_COLORS.blue[0]} dark={FEATURE_COLORS.blue[1]} radius={8} />
          الشرح
        </button>
        <button onClick={onFreePractice}
          style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "11px", borderRadius: 16, background: "hsl(var(--card))", color: "hsl(var(--foreground))", fontWeight: 800, fontSize: 14.5, cursor: "pointer",
            borderStyle: "solid", borderWidth: "1.5px 1.5px 4px 1.5px", borderColor: "hsl(var(--border))" }}>
          <FeatureTile name="practice" size={26} color={FEATURE_COLORS.purple[0]} dark={FEATURE_COLORS.purple[1]} radius={8} />
          تدريب حر
        </button>
      </div>
    </div>
  );
}

// ─── نتيجة المرحلة ───────────────────────────────────────────────
const qCount = (n: number) => (n === 1 ? "سؤال واحد" : n === 2 ? "سؤالين" : n <= 10 ? `${n} أسئلة` : `${n} سؤالاً`);

export function StageResult({ lesson, stage, pct, correct, total, xp, bestStreak, passed, stars, lessonJustCompleted, nextLessonTitle, onNext, onRetry, onHub, onExplain,
  mistakes, maxMistakes, weakSkills = [], nextReady = true, nextLabel }: {
  lesson: GrammarLesson; stage: number; pct: number; correct: number; total: number; xp: number; bestStreak: number;
  mistakes?: number; maxMistakes?: number; weakSkills?: string[];
  passed: boolean; stars: number; lessonJustCompleted: boolean; nextLessonTitle: string | null;
  nextReady?: boolean;   // القاعدة التالية جاهزة؟ (وإلا نقول «قريباً» بدل «فُتحت»)
  nextLabel?: string;    // عنوان صغير بديل (آخر قاعدة في المستوى: «أكملت قواعد A1»)
  onNext: () => void; onRetry: () => void; onHub: () => void; onExplain: () => void;
}) {
  const st = lesson.stages?.find(s => s.id === stage);
  const isLast = stage === (lesson.stages?.length ?? 0);
  const primary = "#16B6C6";

  // ── الاحتفال الكبير: اكتملت القاعدة وفُتحت التالية ──
  if (lessonJustCompleted) {
    return (
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "16px", width: "100%", height: "100%", flex: 1, minHeight: 0, display: "flex", flexDirection: "column", justifyContent: "center", textAlign: "center", overflowY: "auto" }}>
        <Confetti count={110} />
        <div style={{ display: "flex", justifyContent: "center" }}>
          <Owl mood="cheer" size={130} bounce />
        </div>
        <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          style={{ fontSize: 27, fontWeight: 900, color: "hsl(var(--foreground))", margin: "8px 0 4px" }}>
          أتقنت القاعدة!
        </motion.h1>
        <p style={{ fontSize: 14.5, color: "hsl(var(--muted-foreground))", marginBottom: 18, lineHeight: 1.6 }}>
          اجتزت المراحل الأربع في «{shortTitle(lesson.title)}»
        </p>

        {/* القفل ينفتح */}
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.5, type: "spring", stiffness: 260, damping: 16 }}
          style={{ margin: "0 auto 18px", display: "flex", alignItems: "center", gap: 12, direction: "rtl", textAlign: "right",
            background: "hsl(var(--card))", borderRadius: 20, padding: "14px 16px", maxWidth: 380, width: "100%",
            borderStyle: "solid", borderWidth: "2px 2px 5px 2px", borderColor: "#8B5CF655", boxShadow: "0 10px 26px rgba(139,92,246,0.18)" }}>
          <motion.div initial={{ rotate: 0 }} animate={{ rotate: [0, -14, 10, -6, 0] }} transition={{ delay: 0.9, duration: 0.7 }}
            style={{ width: 52, height: 52, borderRadius: 16, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
              background: "linear-gradient(150deg,#8B5CF6,#6D3FD6)", boxShadow: "0 4px 0 #5B2FC0, inset 0 2px 0 rgba(255,255,255,0.35)" }}>
            <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
              <motion.path d="M7.5 10V7.6a4.5 4.5 0 0 1 9 0" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round"
                initial={{ y: 0 }} animate={{ y: -3, x: 4 }} transition={{ delay: 1.2, duration: 0.35 }} />
              <rect x="4.5" y="9.5" width="15" height="11.5" rx="3.2" fill="#fff" />
            </svg>
          </motion.div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: "#8B5CF6" }}>{nextLabel ?? (nextReady ? "فُتحت القاعدة التالية" : "القاعدة التالية — قريباً")}</div>
            <div style={{ fontSize: 16, fontWeight: 900, color: "hsl(var(--foreground))" }}>{nextLessonTitle ?? "القاعدة التالية"}</div>
          </div>
        </motion.div>

        {xp > 0 && <div><XpTotal>+<CountUp to={xp} /></XpTotal></div>}
        <button onClick={onHub}
          style={{ width: "100%", padding: "16px", borderRadius: 16, background: primary, color: "#fff", border: "none", fontWeight: 800, fontSize: 16, cursor: "pointer", boxShadow: `0 4px 0 #0E8A96` }}>
          رائع! ←
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: "16px 16px 12px", width: "100%", height: "100%", flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflowY: "auto", textAlign: "center", justifyContent: "center" }}>
      {passed && <Confetti count={stars === 3 ? 90 : 55} />}
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}>
        <Owl mood={passed ? "cheer" : "think"} size={120} bounce />
      </div>

      <div style={{ fontSize: 12.5, fontWeight: 800, color: primary }}>المرحلة {stage} · {st?.title}</div>
      <h1 style={{ fontSize: 25, fontWeight: 900, color: "hsl(var(--foreground))", margin: "2px 0 4px" }}>
        {passed ? (stars === 3 ? "مرحلة مثالية!" : "اجتزت المرحلة!") : "قربت! حاول مرة ثانية"}
      </h1>
      <p style={{ fontSize: 14, color: "hsl(var(--muted-foreground))", marginBottom: 12 }}>
        {passed
          ? (isLast ? "أحسنت" : `فُتحت لك المرحلة ${stage + 1}`)
          : `المسموح في هذه المرحلة ${mistakesLabel(maxMistakes ?? DEFAULT_MAX_MISTAKES)} — وأخطأت في ${qCount(mistakes ?? total - correct)}`}
      </p>

      {/* نقاط الضعف — تساعده يركّز قبل المحاولة التالية */}
      {!passed && weakSkills.length > 0 && (
        <div style={{ margin: "0 auto 14px", maxWidth: 400, width: "100%", textAlign: "right", direction: "rtl", background: "#FFF7ED",
          border: "1.5px solid #FED7AA", borderRadius: 16, padding: "10px 13px" }}>
          <div style={{ fontSize: 13, fontWeight: 900, color: "#C2410C", marginBottom: 6 }}>ركّز على:</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {weakSkills.map(w => (
              <span key={w} style={{ fontSize: 12.5, fontWeight: 800, color: "#9A3412", background: "#fff", border: "1px solid #FDBA74", borderRadius: 999, padding: "3px 10px", unicodeBidi: "plaintext" }}>{w}</span>
            ))}
          </div>
        </div>
      )}

      {/* النجوم الثلاث */}
      <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 6, marginBottom: 14, direction: "ltr" }}>
        {[1, 2, 3].map(k => (
          <motion.div key={k}
            initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.35 + k * 0.18, type: "spring", stiffness: 380, damping: 14 }}
            style={{ marginBottom: k === 2 ? 10 : 0 }}>
            <StarIcon size={k === 2 ? 54 : 42} filled={stars >= k} />
          </motion.div>
        ))}
      </div>

      {/* الأرقام */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 14 }}>
        {[
          { label: "الدقّة", value: `${pct}%`, color: passed ? "#16a34a" : "#d97706" },
          { label: "صحيحة", value: `${correct}/${total}`, color: primary },
          { label: "أطول سلسلة", value: `${bestStreak}`, color: "#f97316" },
        ].map((x, i) => (
          <motion.div key={x.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.08 }}
            style={{ background: `${x.color}12`, border: `1.5px solid ${x.color}40`, borderRadius: 16, padding: "10px 6px" }}>
            <div style={{ fontSize: 20, fontWeight: 900, color: x.color, direction: "ltr" }}>{x.value}</div>
            <div style={{ fontSize: 11.5, color: "hsl(var(--muted-foreground))", fontWeight: 700 }}>{x.label}</div>
          </motion.div>
        ))}
      </div>

      {xp > 0 && <div><XpTotal>+<CountUp to={xp} /></XpTotal></div>}

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {passed && !isLast ? (
          <button onClick={onNext}
            style={{ width: "100%", padding: "16px", borderRadius: 16, background: "#22c55e", color: "#fff", border: "none", fontWeight: 900, fontSize: 16.5, cursor: "pointer", boxShadow: "0 4px 0 #15803d" }}>
            المرحلة التالية ←
          </button>
        ) : !passed ? (
          <button onClick={onRetry}
            style={{ width: "100%", padding: "16px", borderRadius: 16, background: primary, color: "#fff", border: "none", fontWeight: 900, fontSize: 16.5, cursor: "pointer", boxShadow: "0 4px 0 #0E8A96" }}>
            حاول مرة أخرى ⟲
          </button>
        ) : null}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, direction: "rtl" }}>
          <button onClick={passed ? onRetry : onExplain}
            style={{ padding: "13px", borderRadius: 16, background: "hsl(var(--muted))", color: "hsl(var(--foreground))", border: "none", fontWeight: 800, fontSize: 14.5, cursor: "pointer" }}>
            {passed ? "أعد لتحسين النجوم" : <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, }}><FeatureTile name="book" size={22} color={FEATURE_COLORS.blue[0]} dark={FEATURE_COLORS.blue[1]} radius={7} />راجع الشرح</span>}
          </button>
          <button onClick={onHub}
            style={{ padding: "13px", borderRadius: 16, background: "hsl(var(--muted))", color: "hsl(var(--foreground))", border: "none", fontWeight: 800, fontSize: 14.5, cursor: "pointer" }}>
            المراحل
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── صفحة "خلّنا نراجع أخطاءك" (بين نهاية الأسئلة والنتيجة) ─────────
const countLabel = (n: number) => (n === 1 ? "سؤال واحد" : n === 2 ? "سؤالين" : `${n} أسئلة`);

export function ReviewIntro({ lesson, mistakes, onStart }: {
  lesson: GrammarLesson; mistakes: GrammarExercise[]; onStart: () => void;
}) {
  const primary = "#16B6C6";
  const rows = lesson.explanation.rule.split("\n").map(l => l.trim())
    .filter(l => l.startsWith("•") && l.includes("→"))
    .map(l => { const [left, right] = l.replace(/^•\s*/, "").split("→").map(x => x.trim()); return { left, right }; });

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: "8px 16px 12px", width: "100%", height: "100%", flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
      <div style={{ flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden", display: "flex", flexDirection: "column" }}>
        <div style={{ margin: "auto 0", display: "flex", flexDirection: "column", gap: 14, padding: "6px 0" }}>
          {/* العنوان */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: "center" }}>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}>
              <Owl mood="think" size={104} bounce />
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 900, color: "hsl(var(--foreground))", margin: "0 0 6px" }}>خلّنا نراجع أخطاءك</h1>
            <p style={{ fontSize: 14, color: "hsl(var(--muted-foreground))", lineHeight: 1.7, margin: 0, direction: "rtl" }}>
              أخطأت في <b style={{ color: "#dc2626" }}>{countLabel(mistakes.length)}</b> — {mistakes.length === 1 ? "نعيده" : "نعيدها"} الآن حتى تثبت المعلومة.
              <br />لازم {mistakes.length === 1 ? "تجاوبه" : "تجاوبها"} صح عشان تكمل.
            </p>
          </motion.div>

          {/* تذكير سريع بالقاعدة */}
          {rows.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              style={{ background: "hsl(var(--card))", borderRadius: 18, padding: "12px 14px", direction: "rtl",
                borderStyle: "solid", borderWidth: "2px 2px 4px 2px", borderColor: `${primary}40` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12.5, fontWeight: 800, color: primary, marginBottom: 8 }}><FeatureTile name="book" size={22} color={FEATURE_COLORS.teal[0]} dark={FEATURE_COLORS.teal[1]} radius={7} />تذكير سريع</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {rows.map((r, i) => (
                  <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr auto 58px", alignItems: "center", gap: 10, direction: "ltr",
                    background: "hsl(var(--muted) / 0.45)", borderRadius: 11, padding: "6px 12px" }}>
                    {r.left.includes("|") ? (
                      <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", minWidth: 0 }}>
                        <span dir="ltr" style={{ fontSize: 14.5, fontWeight: 800, color: "hsl(var(--foreground))" }}>{r.left.split("|")[1].trim()}</span>
                        <span dir="rtl" style={{ fontSize: 11.5, fontWeight: 700, color: "hsl(var(--muted-foreground))" }}>{r.left.split("|")[0].trim()}</span>
                      </span>
                    ) : (
                      <span dir="auto" style={{ fontSize: 15, fontWeight: 700, color: "hsl(var(--foreground))", unicodeBidi: "plaintext" }}>{r.left}</span>
                    )}
                    <span style={{ fontSize: 13, color: "hsl(var(--muted-foreground))" }}>→</span>
                    <span style={{ textAlign: "center", fontSize: 15, fontWeight: 900, color: "#fff", background: primary, borderRadius: 8, padding: "2px 0" }}>{r.right}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* الأسئلة التي أخطأت فيها (بدون الإجابات — حتى تتذكّرها بنفسك) */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}
            style={{ background: "#ef44440a", borderRadius: 18, padding: "12px 14px", direction: "rtl",
              borderStyle: "solid", borderWidth: "1.5px 1.5px 4px 1.5px", borderColor: "#ef444433" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12.5, fontWeight: 800, color: "#dc2626", marginBottom: 8 }}><FeatureTile name="review" size={22} color={FEATURE_COLORS.rose[0]} dark={FEATURE_COLORS.rose[1]} radius={7} />الأسئلة التي سنعيدها</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {mistakes.map((m, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ width: 22, height: 22, borderRadius: "50%", background: "#fff", border: "1.5px solid #ef444455", color: "#dc2626",
                    fontSize: 11.5, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</span>
                  <span style={{ flex: 1, minWidth: 0, fontSize: 14.5, fontWeight: 700, color: "hsl(var(--foreground))",
                    direction: m.sentence ? "ltr" : "rtl", textAlign: "right", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {m.sentence ? m.sentence.replace("___", "____") : m.arabic}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* نصيحة */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.26 }}
            style={{ display: "flex", alignItems: "flex-start", gap: 9, fontSize: 13, color: "hsl(var(--muted-foreground))", lineHeight: 1.7, direction: "rtl", padding: "0 6px" }}>
            <FeatureTile name="tip" size={26} color={FEATURE_COLORS.teal[0]} dark={FEATURE_COLORS.teal[1]} radius={8} />
            <span>{lesson.isReviewAll || !lesson.explanation.tip
              ? "اقرأ السؤال بتمهّل وتذكّر القاعدة قبل ما تجاوب."
              : lesson.explanation.tip}</span>
          </motion.div>
        </div>
      </div>

      <div style={{ flexShrink: 0, paddingTop: 10 }}>
        <motion.button whileTap={{ y: 3 }} onClick={() => { hapticLight(); onStart(); }}
          style={{ width: "100%", padding: "16px", borderRadius: 16, background: primary, color: "#fff", border: "none", fontWeight: 900, fontSize: 17, cursor: "pointer", boxShadow: "0 4px 0 #0E8A96" }}>
          ابدأ المراجعة ←
        </motion.button>
      </div>
    </div>
  );
}
