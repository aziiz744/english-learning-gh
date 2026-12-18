import type { ReactNode } from "react";
import { motion } from "framer-motion";
import type { GrammarLesson } from "@/grammar/types";
import { Owl } from "@/components/owl";
import { Confetti } from "@/components/confetti";
import { XpTotal, CountUp } from "@/components/reward-fx";
import { RuleIcon } from "@/components/rule-icons";
import { FeatureTile, FEATURE_COLORS, type FeatureName } from "@/components/feature-icons";
import { hapticLight } from "@/lib/native";
import { SRS_DAYS, whenLabel, nextDueDay, type ReviewSummary } from "@/lib/smart-review";
import { learnerSnapshot } from "@/lib/learner-stats";
import { addDays, dayKey } from "@/lib/learner-stats";

// ════════════════════════════════════════════════════════════════
//  شاشات المراجعة الذكية وتحديد المستوى (البداية + النتيجة)
// ════════════════════════════════════════════════════════════════

const PRIMARY = "#16B6C6";
const PURPLE = "#8B5CF6";
const GOLD = "#F5A524";

function Screen({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: "8px 16px 12px", width: "100%", height: "100%", flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
      <div style={{ flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden", display: "flex", flexDirection: "column" }}>
        <div style={{ margin: "auto 0", display: "flex", flexDirection: "column", gap: 14, padding: "6px 0", direction: "rtl" }}>{children}</div>
      </div>
      <div style={{ flexShrink: 0, paddingTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>{footer}</div>
    </div>
  );
}
type Tone = keyof typeof FEATURE_COLORS;
/** العنوان: البومة ومعها شارة المزية (أيقونة خاصة بدل الإيموجي) */
const Title = ({ title, sub, mood = "idle", icon, tone = "teal" }: {
  title: string; sub: ReactNode; mood?: "idle" | "think" | "cheer" | "wave"; icon?: FeatureName; tone?: Tone;
}) => (
  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: "center" }}>
    <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}>
      <div style={{ position: "relative" }}>
        <Owl mood={mood} size={110} bounce />
        {icon && (
          <motion.span initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 360, damping: 16, delay: 0.25 }}
            style={{ position: "absolute", left: -10, bottom: 4, filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.15))" }}>
            <FeatureTile name={icon} size={44} color={FEATURE_COLORS[tone][0]} dark={FEATURE_COLORS[tone][1]} />
          </motion.span>
        )}
      </div>
    </div>
    <h1 style={{ fontSize: 24, fontWeight: 900, color: "hsl(var(--foreground))", margin: "0 0 6px" }}>{title}</h1>
    <p style={{ fontSize: 14, color: "hsl(var(--muted-foreground))", lineHeight: 1.75, margin: 0 }}>{sub}</p>
  </motion.div>
);
const Card = ({ children, color = PRIMARY, delay = 0.08 }: { children: ReactNode; color?: string; delay?: number }) => (
  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
    style={{ background: "hsl(var(--card))", borderRadius: 18, padding: "12px 14px",
      borderStyle: "solid", borderWidth: "2px 2px 4px 2px", borderColor: `${color}40` }}>
    {children}
  </motion.div>
);
const MainButton = ({ children, onClick, color = PRIMARY, shadow = "#0E8A96" }: { children: ReactNode; onClick: () => void; color?: string; shadow?: string }) => (
  <motion.button whileTap={{ y: 3 }} onClick={() => { hapticLight(); onClick(); }}
    style={{ width: "100%", padding: "16px", borderRadius: 16, background: color, color: "#fff", border: "none", fontWeight: 900, fontSize: 17, cursor: "pointer", boxShadow: `0 4px 0 ${shadow}` }}>
    {children}
  </motion.button>
);
const LinkButton = ({ children, onClick }: { children: ReactNode; onClick: () => void }) => (
  <button onClick={onClick}
    style={{ width: "100%", padding: "12px", borderRadius: 14, background: "transparent", color: "hsl(var(--muted-foreground))", border: "none", fontWeight: 700, fontSize: 14.5, cursor: "pointer" }}>
    {children}
  </button>
);

/** أيقونة القاعدة داخل مربّع ملوّن (الرسمة بيضاء فتحتاج خلفية) */
function RuleTile({ id, color, dark, locked }: { id: string; color: string; dark: string; locked?: boolean }) {
  return (
    <span style={{ width: 32, height: 32, borderRadius: 10, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
      background: locked ? "linear-gradient(150deg,#CBD5E1,#94A3B8)" : `linear-gradient(150deg, ${color}, ${dark})`, boxShadow: `0 2px 0 ${locked ? "#94A3B8" : dark}` }}>
      <RuleIcon id={id} size={26} ink={locked ? "#64748B" : dark} locked={locked} />
    </span>
  );
}

/** صناديق التكرار المتباعد كنقاط: المملوءة = الفترات التي اجتازتها */
function BoxDots({ box, color = PURPLE }: { box: number; color?: string }) {
  return (
    <span style={{ display: "inline-flex", gap: 3, direction: "rtl" }} aria-label={`المرحلة ${box + 1} من ${SRS_DAYS.length}`}>
      {SRS_DAYS.map((_, i) => (
        <span key={i} style={{ width: 7, height: 7, borderRadius: 4, background: i < box ? color : i === box ? `${color}66` : "hsl(var(--muted))" }} />
      ))}
    </span>
  );
}

// ═════════ المراجعة الذكية ═════════
export function SmartReviewIntro({ lesson, onStart, onBack }: { lesson: GrammarLesson; onStart: () => void; onBack: () => void }) {
  const items = lesson.smartReview?.items ?? [];
  return (
    <Screen footer={<>
      <MainButton onClick={onStart} color={PURPLE} shadow="#6D3FD6">ابدأ المراجعة ← ({items.length * 2} سؤال)</MainButton>
      <LinkButton onClick={onBack}>لاحقاً</LinkButton>
    </>}>
      <Title mood="think" icon="review" tone="purple" title="مراجعة اليوم"
        sub={<>هذي نقاط أخطأت فيها قبل — نرجع لها بجمل جديدة عشان تثبت في ذاكرتك.<br />ما تنقص قلوبك، وكل نقطة تنجح فيها تبعد مراجعتها أكثر.</>} />
      <Card color={PURPLE}>
        <div style={{ fontSize: 12.5, fontWeight: 800, color: PURPLE, marginBottom: 8 }}>نقاط اليوم ({items.length})</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
          {items.map(it => (
            <div key={it.key} style={{ display: "flex", alignItems: "center", gap: 10, background: "hsl(var(--muted) / 0.45)", borderRadius: 12, padding: "8px 12px" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: "hsl(var(--foreground))", unicodeBidi: "plaintext" }}>{it.skill}</div>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: "hsl(var(--muted-foreground))", unicodeBidi: "plaintext" }}>{it.rule}</div>
              </div>
              <BoxDots box={it.box} />
            </div>
          ))}
        </div>
      </Card>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
        style={{ fontSize: 12.5, color: "hsl(var(--muted-foreground))", lineHeight: 1.7, textAlign: "center" }}>
        النقاط تتقدّم: بكرة ← ٣ أيام ← أسبوع ← أسبوعين ← شهر — وبعدها تثبت نهائياً
      </motion.div>
    </Screen>
  );
}

export function SmartReviewResult({ lesson, summary, missedKeys, xp, onHome }: {
  lesson: GrammarLesson; summary: ReviewSummary | null; missedKeys: Set<string>; xp: number; onHome: () => void;
}) {
  const items = lesson.smartReview?.items ?? [];
  const ok = items.filter(it => !missedKeys.has(it.key)).length;
  const perfect = ok === items.length;
  const next = nextDueDay(learnerSnapshot());
  return (
    <Screen footer={<MainButton onClick={onHome}>تمام ←</MainButton>}>
      {perfect && <Confetti count={70} />}
      <Title mood={perfect ? "cheer" : "idle"} icon={perfect ? "mastered" : "done"} tone={perfect ? "gold" : "green"}
        title={perfect ? "ذاكرة حديد!" : "خلصت مراجعة اليوم"}
        sub={perfect ? "ثبّتت كل نقاط اليوم — مراجعتها الجاية بعد فترة أطول."
          : "اللي أخطأت فيها ترجع لك بكرة بجمل جديدة — هذا بالضبط اللي يثبّت المعلومة."} />
      {xp > 0 && <div style={{ textAlign: "center" }}><XpTotal>+<CountUp to={xp} /></XpTotal></div>}
      <Card>
        <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
          {items.map(it => {
            const passed = !missedKeys.has(it.key);
            const newBox = passed ? it.box + 1 : 0;
            const graduated = passed && newBox >= SRS_DAYS.length;
            const when = graduated ? "ثبتت نهائياً" : whenLabel(addDays(dayKey(), SRS_DAYS[Math.min(newBox, SRS_DAYS.length - 1)]));
            return (
              <div key={it.key} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ width: 24, height: 24, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                  background: passed ? "#16a34a18" : "#ef444418", color: passed ? "#16a34a" : "#dc2626", fontWeight: 900, fontSize: 13 }}>{passed ? "✓" : "↺"}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 800, color: "hsl(var(--foreground))", unicodeBidi: "plaintext" }}>{it.skill}</div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: graduated ? "#16a34a" : "hsl(var(--muted-foreground))" }}>{graduated ? when : `المراجعة الجاية: ${when}`}</div>
                </div>
                <BoxDots box={Math.min(newBox, SRS_DAYS.length)} color={passed ? "#16a34a" : PURPLE} />
              </div>
            );
          })}
        </div>
      </Card>
      {summary && summary.mastered > 0 && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 13.5, fontWeight: 800, color: "#16a34a" }}>
          <FeatureTile name="mastered" size={26} color={FEATURE_COLORS.gold[0]} dark={FEATURE_COLORS.gold[1]} />
          {summary.mastered === 1 ? "نقطة ضعف صارت نقطة قوة" : `${summary.mastered} نقاط ضعف صارت نقاط قوة`}
        </div>
      )}
      {next && (
        <div style={{ textAlign: "center", fontSize: 12.5, color: "hsl(var(--muted-foreground))", fontWeight: 700 }}>
          مراجعتك الجاية: {whenLabel(next)}
        </div>
      )}
    </Screen>
  );
}

// ═════════ تحديد المستوى ═════════
export function PlacementIntro({ lesson, onStart, onBack }: { lesson: GrammarLesson; onStart: () => void; onBack: () => void }) {
  const rules = lesson.placement?.rules ?? [];
  const per = rules[0]?.count ?? 5;
  return (
    <Screen footer={<>
      <MainButton onClick={onStart}>ابدأ الاختبار ←</MainButton>
      <LinkButton onClick={onBack}>لا، أبدأ من الصفر</LinkButton>
    </>}>
      <Title mood="wave" icon="target" tone="gold" title="وين أبدأ؟"
        sub={<>إذا تعرف شي من القواعد، نتخطّاه عشان ما تضيع وقتك.<br />نختبر كل قاعدة بـ {per} أسئلة بالترتيب، ونوقف أول ما نلقى بدايتك المناسبة.</>} />
      <Card>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {rules.map((r, i) => (
            <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ width: 22, height: 22, borderRadius: "50%", background: `${PRIMARY}1a`, color: PRIMARY, fontSize: 12, fontWeight: 900,
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</span>
              <RuleTile id={r.id} color={PRIMARY} dark="#0E8A96" />
              <span style={{ flex: 1, fontSize: 14.5, fontWeight: 800, color: "hsl(var(--foreground))", unicodeBidi: "plaintext" }}>{r.title}</span>
            </div>
          ))}
        </div>
      </Card>
      <div style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 12.5, color: "hsl(var(--muted-foreground))", lineHeight: 1.7,
        background: "hsl(var(--muted) / 0.45)", borderRadius: 14, padding: "10px 12px" }}>
        <FeatureTile name="tip" size={30} color={FEATURE_COLORS.teal[0]} dark={FEATURE_COLORS.teal[1]} />
        <span>لا تخمّن — إذا ما تعرف، جاوب بأقرب شي. التخمين يوديك لقاعدة أصعب من مستواك.
          <br />ما تنقص قلوبك، وتقدر تعيد أي قاعدة تخطّيتها متى ما بغيت.</span>
      </div>
    </Screen>
  );
}

export function PlacementResult({ lesson, known, start, onGo }: {
  lesson: GrammarLesson; known: string[]; start: { id: string; title: string } | null; onGo: (ruleId: string | null) => void;
}) {
  const rules = lesson.placement?.rules ?? [];
  const skipped = rules.filter(r => known.includes(r.id));
  return (
    <Screen footer={<>
      <MainButton onClick={() => onGo(start?.id ?? null)}>{start ? `ابدأ «${start.title}» ←` : "رجوع للقواعد ←"}</MainButton>
    </>}>
      {skipped.length > 0 && <Confetti count={60} />}
      <Title mood={skipped.length ? "cheer" : "idle"} icon={skipped.length ? "target" : "sprout"} tone={skipped.length ? "gold" : "green"}
        title={skipped.length ? "حدّدنا مستواك!" : "نبدأ من الأساس"}
        sub={skipped.length
          ? (start ? `تخطّيت ${skipped.length === 1 ? "قاعدة" : `${skipped.length} قواعد`} — بدايتك من «${start.title}».` : "تعرف كل القواعد المتاحة حالياً — بنضيف قواعد جديدة قريباً.")
          : "أفضل بداية: من أول قاعدة، خطوة خطوة — وراح تمشي بسرعة."} />
      <Card>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {rules.map(r => {
            const isKnown = known.includes(r.id);
            const isStart = start?.id === r.id;
            return (
              <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 10, opacity: !isKnown && !isStart ? 0.55 : 1 }}>
                <RuleTile id={r.id} color={isKnown ? "#22C55E" : PRIMARY} dark={isKnown ? "#15994A" : "#0E8A96"} locked={!isKnown && !isStart} />
                <span style={{ flex: 1, fontSize: 14.5, fontWeight: 800, color: "hsl(var(--foreground))", unicodeBidi: "plaintext" }}>{r.title}</span>
                <span style={{ fontSize: 12, fontWeight: 900, borderRadius: 10, padding: "3px 9px",
                  background: isKnown ? "#16a34a18" : isStart ? `${GOLD}22` : "hsl(var(--muted))",
                  color: isKnown ? "#16a34a" : isStart ? "#b7791f" : "hsl(var(--muted-foreground))" }}>
                  {isKnown ? "تخطّيتها ✓" : isStart ? "بدايتك" : "لاحقاً"}
                </span>
              </div>
            );
          })}
        </div>
      </Card>
      {skipped.length > 0 && (
        <div style={{ fontSize: 12.5, color: "hsl(var(--muted-foreground))", lineHeight: 1.7, textAlign: "center" }}>
          القواعد اللي تخطّيتها مفتوحة لك بنجمة واحدة — تقدر ترجع لها وتجمع نجومها كاملة متى ما بغيت.
        </div>
      )}
    </Screen>
  );
}
