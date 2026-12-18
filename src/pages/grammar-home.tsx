import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { GRAMMAR_LESSONS, UPCOMING_LESSONS, learnedLessons, REVIEW_ALL_ID } from "@/grammar";
import type { GrammarLesson } from "@/grammar/types";
import { Owl } from "@/components/owl";
import { LockIcon, StageTrack, StarIcon, shortTitle } from "@/components/grammar-ui";
import { RuleIcon } from "@/components/rule-icons";
import { FeatureIcon, FeatureTile, FEATURE_COLORS } from "@/components/feature-icons";
import { useGrammarProgress, lessonCompleted, currentStage, lessonStars, stagePassed } from "@/lib/grammar-progress";
import { triggerLoginModal } from "@/lib/modal-state";
import { hapticError, hapticLight } from "@/lib/native";
import { useLearner } from "@/lib/learner-stats";
import { dueItems, nextDueDay, whenLabel, SESSION_ITEMS } from "@/lib/smart-review";
import { SMART_REVIEW_ID, PLACEMENT_ID } from "@/grammar/special";

// ════════════════════════════════════════════════════════════════
// GrammarHome — ترحيب حيّ + مسار القواعد
// كل قاعدة بطاقة ثلاثية الأبعاد بهوية لونية. القاعدة لا تُفتح إلا بعد
// اجتياز كل مراحل القاعدة التي قبلها.
// ════════════════════════════════════════════════════════════════

const BRAND = "#16B6C6";

// ألوان مميّزة لكل قاعدة (فاتح، غامق)
const LESSON_COLORS: [string, string][] = [
  ["#16B6C6", "#0E8A96"], ["#8B5CF6", "#6D3FD6"], ["#F59E0B", "#C97A06"],
  ["#22C55E", "#15994A"], ["#EC4899", "#C72C79"], ["#3B82F6", "#2563EB"],
];

const UPCOMING = UPCOMING_LESSONS;

type PathItem =
  | { kind: "lesson"; lesson: GrammarLesson }
  | { kind: "upcoming"; id: string; title: string; titleEn: string; emoji: string; summary: string };

function greeting(): { text: string; icon: "sun" | "moon" } {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return { text: "صباح الخير", icon: "sun" };
  if (h < 18 && h >= 12) return { text: "مساء الخير", icon: "sun" };
  return { text: "مساء الخير", icon: "moon" };
}

export default function GrammarHome() {
  const [, setLocation] = useLocation();
  const { progress, signedIn } = useGrammarProgress();
  const [shake, setShake] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const { data: learnerData } = useLearner();
  // المراجعة الذكية: المستحق اليوم، وإلا موعد أقرب مراجعة
  const due = dueItems(learnerData);
  const srsTotal = Object.keys(learnerData.srs).length;
  const nextDue = nextDueDay(learnerData);
  // تحديد المستوى: يظهر للمتعلّم الجديد فقط (بلا أي تقدّم) ولم يجرّبه بعد
  const showPlacement = !learnerData.placementDone && Object.keys(progress).length === 0 && learnerData.answered === 0;

  const path: PathItem[] = [
    ...GRAMMAR_LESSONS.map(lesson => ({ kind: "lesson" as const, lesson })),
    ...UPCOMING.map(u => ({ kind: "upcoming" as const, ...u })),
  ];
  const titleOf = (it: PathItem) => (it.kind === "lesson" ? it.lesson.title : it.title);
  const doneOf = (it: PathItem) => it.kind === "lesson" && lessonCompleted(progress, it.lesson);
  const unlockedAt = (i: number) => i === 0 || doneOf(path[i - 1]);

  // القاعدة الحالية للمتعلّم (أول قاعدة مفتوحة لم تكتمل)
  const active = GRAMMAR_LESSONS.find((l, i) => unlockedAt(i) && !lessonCompleted(progress, l)) ?? GRAMMAR_LESSONS[0];
  const activeStage = active ? currentStage(progress, active) : null;
  const learnedCount = learnedLessons(progress).length;
  // يدخل مباشرة للمرحلة التي توقّف عندها
  const resume = () => {
    hapticLight();
    try { if (activeStage) sessionStorage.setItem("owlio.autostart", `${active.id}:${activeStage}`); } catch { /* ignore */ }
    setLocation(`/grammar/${active.id}`);
  };

  const onLocked = (i: number) => {
    hapticError();
    setShake(String(i));
    setTimeout(() => setShake(null), 500);
    setToast(`أكمل مراحل «${shortTitle(titleOf(path[i - 1]))}» أولاً لفتح هذه القاعدة`);
    setTimeout(() => setToast(null), 2600);
  };

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: "8px 4px 40px" }}>
      {/* ── بطاقة الترحيب ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
        style={{
          position: "relative", overflow: "hidden",
          background: `linear-gradient(135deg, ${BRAND} 0%, #0e8a96 55%, #0b6f7a 100%)`,
          borderRadius: 24, padding: "18px 18px 18px 12px", margin: "8px 0 14px",
          display: "flex", alignItems: "center", gap: 10,
          boxShadow: `0 10px 30px ${BRAND}40`,
        }}>
        <div style={{ position: "absolute", width: 160, height: 160, borderRadius: "50%", background: "rgba(255,255,255,0.08)", left: -40, top: -60 }} />
        <div style={{ position: "absolute", width: 90, height: 90, borderRadius: "50%", background: "rgba(255,255,255,0.06)", left: 70, bottom: -40 }} />

        <div style={{ flex: 1, direction: "rtl", position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, fontWeight: 700, color: "rgba(255,255,255,0.85)", marginBottom: 2 }}>
            {greeting().text}<FeatureIcon name={greeting().icon} size={20} ink="#0b6f7a" />
          </div>
          <div style={{ fontSize: 20, fontWeight: 900, color: "#fff", lineHeight: 1.35, marginBottom: 12 }}>
            {activeStage && activeStage > 1 ? "جاهز تكمل من حيث توقّفت؟" : "جاهز تتقن قاعدة جديدة اليوم؟"}
          </div>
          {active && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <motion.button data-zoom data-tour="start" whileTap={{ y: 2 }} onClick={resume}
                style={{
                  background: "#fff", color: "#0b6f7a", border: "none", borderRadius: 14,
                  padding: "10px 16px", fontWeight: 900, fontSize: 14.5, cursor: "pointer",
                  boxShadow: "0 3px 0 rgba(0,0,0,0.18)",
                }}>
                {activeStage && activeStage > 1 ? `تابع المرحلة ${activeStage} ←` : "ابدأ التدريب ←"}
              </motion.button>
              {learnedCount > 0 && (
                <motion.button data-zoom whileTap={{ y: 2 }} onClick={() => { hapticLight(); setLocation(`/grammar/${REVIEW_ALL_ID}`); }}
                  style={{
                    background: "rgba(255,255,255,0.16)", color: "#fff", borderRadius: 14,
                    border: "1.5px solid rgba(255,255,255,0.55)", padding: "9px 13px", fontWeight: 900, fontSize: 13.5, cursor: "pointer",
                    boxShadow: "0 3px 0 rgba(0,0,0,0.12)",
                  }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <FeatureIcon name="quiz" size={22} ink="#0b6f7a" />
                    اختبر كل ما تعلّمته
                  </span>
                </motion.button>
              )}
            </div>
          )}
        </div>
        <div style={{ position: "relative" }}>
          <Owl mood="wave" size={104} bounce />
        </div>
      </motion.div>

      {/* ── المراجعة الذكية ── */}
      {srsTotal > 0 && (
        due.length > 0 ? (
          <motion.button data-zoom whileTap={{ y: 2 }} onClick={() => { hapticLight(); setLocation(`/grammar/${SMART_REVIEW_ID}`); }}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            style={{
              width: "100%", display: "flex", alignItems: "center", gap: 12, direction: "rtl", textAlign: "right",
              background: "linear-gradient(135deg, #8B5CF6 0%, #6D3FD6 100%)", borderRadius: 20, padding: "13px 14px", margin: "0 0 12px",
              cursor: "pointer", border: "none", boxShadow: "0 4px 0 #5530B8, 0 10px 24px rgba(109,63,214,0.28)",
            }}>
            <span style={{ width: 46, height: 46, borderRadius: 14, background: "rgba(255,255,255,0.16)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <FeatureIcon name="review" size={40} ink="#6D3FD6" />
            </span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: "block", fontSize: 15, fontWeight: 900, color: "#fff" }}>المراجعة الذكية</span>
              <span style={{ display: "block", fontSize: 12.5, fontWeight: 700, color: "rgba(255,255,255,0.88)" }}>
                {Math.min(due.length, SESSION_ITEMS) === 1 ? "نقطة ضعف وحدة" : `${Math.min(due.length, SESSION_ITEMS)} نقاط ضعف`} حان وقت مراجعتها
              </span>
            </span>
            <span style={{ fontSize: 13.5, fontWeight: 900, color: "#6D3FD6", background: "#fff", borderRadius: 12, padding: "7px 12px", flexShrink: 0 }}>راجع ←</span>
          </motion.button>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
            style={{
              display: "flex", alignItems: "center", gap: 10, direction: "rtl", margin: "0 0 12px", padding: "10px 14px",
              background: "hsl(var(--card))", borderRadius: 16, border: "1.5px solid #8B5CF633",
            }}>
            <FeatureTile name="review" size={28} color={FEATURE_COLORS.purple[0]} dark={FEATURE_COLORS.purple[1]} />
            <span style={{ flex: 1, fontSize: 12.5, fontWeight: 700, color: "hsl(var(--muted-foreground))" }}>
              <b style={{ color: "#6D3FD6" }}>المراجعة الذكية:</b> {srsTotal === 1 ? "نقطة ضعف وحدة" : `${srsTotal} نقاط ضعف`} تحت المتابعة — المراجعة الجاية {nextDue ? whenLabel(nextDue) : "قريباً"}
            </span>
          </motion.div>
        )
      )}

      {/* ── تحديد المستوى (للمتعلّم الجديد) ── */}
      {showPlacement && (
        <motion.button whileTap={{ y: 2 }} data-zoom onClick={() => { hapticLight(); setLocation(`/grammar/${PLACEMENT_ID}`); }}
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}
          style={{
            width: "100%", display: "flex", alignItems: "center", gap: 12, direction: "rtl", textAlign: "right",
            background: "hsl(var(--card))", borderRadius: 18, padding: "11px 14px", margin: "0 0 12px", cursor: "pointer",
            borderStyle: "solid", borderWidth: "1.5px 1.5px 3px 1.5px", borderColor: "#F5A52455",
            boxShadow: "0 4px 14px rgba(15,40,60,0.05)",
          }}>
          <FeatureTile name="target" size={38} color={FEATURE_COLORS.gold[0]} dark={FEATURE_COLORS.gold[1]} />
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: "block", fontSize: 14, fontWeight: 800, color: "hsl(var(--foreground))" }}>تعرف شي من الإنجليزي؟</span>
            <span style={{ display: "block", fontSize: 12, color: "hsl(var(--muted-foreground))" }}>حدّد مستواك بدقائق ونتخطّى اللي تعرفه</span>
          </span>
          <span style={{ fontSize: 13, fontWeight: 900, color: "#C97A06", flexShrink: 0 }}>ابدأ ←</span>
        </motion.button>
      )}

      {/* ── حفظ التقدّم في الحساب (للزائر) ── */}
      {!signedIn && (
        <motion.button whileTap={{ y: 2 }} onClick={() => triggerLoginModal()}
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          style={{
            width: "100%", display: "flex", alignItems: "center", gap: 12, direction: "rtl", textAlign: "right",
            background: "hsl(var(--card))", borderRadius: 18, padding: "11px 14px", margin: "0 0 20px", cursor: "pointer",
            borderStyle: "solid", borderWidth: "1.5px 1.5px 3px 1.5px", borderColor: "hsl(var(--border))",
            boxShadow: "0 4px 14px rgba(15,40,60,0.05)",
          }}>
          <span style={{ width: 36, height: 36, borderRadius: 12, background: `${BRAND}18`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={BRAND} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.5 19a4.5 4.5 0 1 0-1.4-8.8A6 6 0 0 0 4.5 12.5 3.5 3.5 0 0 0 7 19h10.5Z" /><path d="m9.5 14.5 2 2 3.5-4" /></svg>
          </span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: "block", fontSize: 14, fontWeight: 800, color: "hsl(var(--foreground))" }}>احفظ تقدّمك في حسابك</span>
            <span style={{ display: "block", fontSize: 12, color: "hsl(var(--muted-foreground))" }}>حتى لا يضيع إنجازك عند تغيير الجهاز</span>
          </span>
          <span style={{ fontSize: 13, fontWeight: 900, color: BRAND, flexShrink: 0 }}>دخول ←</span>
        </motion.button>
      )}

      {/* ── المسار ── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: signedIn ? "8px 4px 12px" : "0 4px 12px", direction: "rtl" }}>
        <h2 style={{ fontSize: 18, fontWeight: 900, color: "hsl(var(--foreground))" }}>مسار القواعد</h2>
        <span style={{ fontSize: 12.5, color: "hsl(var(--muted-foreground))", fontWeight: 700 }}>
          {path.filter((_, i) => doneOf(path[i])).length} من {path.length} مكتملة
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {path.map((it, i) => {
          const [c, cDark] = LESSON_COLORS[i % LESSON_COLORS.length];
          const unlocked = unlockedAt(i);
          const done = doneOf(it);
          const ruleId = it.kind === "lesson" ? it.lesson.id : it.id;
          const title = titleOf(it);
          const titleEn = it.kind === "lesson" ? it.lesson.titleEn : it.titleEn;
          const summary = it.kind === "lesson" ? it.lesson.summary : it.summary;
          const lesson = it.kind === "lesson" ? it.lesson : null;
          const stages = lesson?.stages ?? [];
          const passedCount = lesson ? stages.filter(s => stagePassed(progress, lesson.id, s.id)).length : 0;
          const stars = lesson ? lessonStars(progress, lesson) : 0;
          // التقدّم في القاعدة السابقة (يظهر على البطاقة المقفلة كمؤشّر لما بقي)
          const prev = i > 0 && path[i - 1].kind === "lesson" ? (path[i - 1] as { lesson: GrammarLesson }).lesson : null;
          const prevPassed = prev ? (prev.stages ?? []).filter(s => stagePassed(progress, prev.id, s.id)).length : 0;
          const prevTotal = prev?.stages?.length ?? 0;
          const soon = unlocked && it.kind === "upcoming";

          return (
            <motion.div key={it.kind === "lesson" ? it.lesson.id : it.id}
              initial={{ opacity: 0, y: 18 }}
              animate={shake === String(i) ? { opacity: 1, y: 0, x: [0, -9, 9, -6, 6, -3, 0] } : { opacity: 1, y: 0, x: 0 }}
              transition={shake === String(i) ? { duration: 0.45 } : { delay: 0.12 + i * 0.07, duration: 0.35 }}>
              <motion.div
                role="button"
                data-zoom={unlocked && lesson ? "" : undefined}
                data-tour={i === 0 ? "rule-card" : undefined}
                whileTap={{ y: 3 }}
                onClick={() => {
                  if (!unlocked) return onLocked(i);
                  if (lesson) { hapticLight(); setLocation(`/grammar/${lesson.id}`); }
                  else { setToast("هذه القاعدة قيد الإعداد — قريباً جداً"); setTimeout(() => setToast(null), 2400); }
                }}
                style={{
                  position: "relative", cursor: "pointer", direction: "rtl", textAlign: "right",
                  background: unlocked ? "hsl(var(--card))" : "hsl(var(--card) / 0.75)",
                  borderRadius: 22, padding: "14px 14px 14px",
                  borderStyle: "solid", borderWidth: "2px 2px 5px 2px",
                  borderColor: unlocked ? `${c}66` : "hsl(var(--border))",
                  boxShadow: unlocked ? `0 8px 22px ${c}1f` : "0 4px 12px rgba(15,40,60,0.04)",
                }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  {/* أيقونة القاعدة — مكعّب ثلاثي الأبعاد */}
                  <div style={{ position: "relative", flexShrink: 0 }}>
                    <div style={{
                      width: 60, height: 60, borderRadius: 19,
                      background: unlocked ? `linear-gradient(150deg, ${c} 0%, ${cDark} 100%)` : "linear-gradient(150deg, #E3EAEE 0%, #C9D4DA 100%)",
                      boxShadow: unlocked
                        ? `0 5px 0 ${cDark}, inset 0 2px 0 rgba(255,255,255,0.35)`
                        : "0 5px 0 #B3C0C7, inset 0 2px 0 rgba(255,255,255,0.6)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}><RuleIcon id={ruleId} size={48} ink={cDark} locked={!unlocked} /></div>
                    {/* رقم القاعدة أو القفل */}
                    <span style={{
                      position: "absolute", top: -7, left: -7, width: 26, height: 26, borderRadius: "50%",
                      background: unlocked ? "#fff" : "linear-gradient(150deg,#64748B,#475569)",
                      border: unlocked ? `2.5px solid ${c}` : "2.5px solid #fff",
                      boxShadow: "0 2px 6px rgba(15,40,60,0.18)",
                      color: c, fontSize: 12, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      {unlocked ? (done ? "✓" : i + 1) : <LockIcon size={13} color="#fff" />}
                    </span>
                  </div>

                  {/* النص */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 16.5, fontWeight: 900, color: unlocked ? "hsl(var(--foreground))" : "hsl(var(--muted-foreground))" }}>{title}</span>
                      {done && (
                        <span style={{ fontSize: 11, fontWeight: 900, color: "#92400E", background: "linear-gradient(135deg,#FDE68A,#FBBF24)", padding: "2px 8px", borderRadius: 999 }}>مكتملة</span>
                      )}
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: unlocked ? c : "hsl(var(--muted-foreground))", direction: "ltr", textAlign: "right", opacity: unlocked ? 1 : 0.8 }}>{titleEn}</div>
                    <div style={{ fontSize: 12.5, color: "hsl(var(--muted-foreground))", lineHeight: 1.5, marginTop: 2 }}>{summary}</div>
                  </div>

                  {unlocked && lesson && <div style={{ fontSize: 22, color: c, flexShrink: 0, fontWeight: 900 }}>‹</div>}
                </div>

                {/* المراحل — للقاعدة المفتوحة */}
                {unlocked && lesson && stages.length > 0 && (
                  <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1.5px dashed hsl(var(--border))" }}>
                    <StageTrack lesson={lesson} progress={progress} color={c} dark={cDark} compact />
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10, fontSize: 12, fontWeight: 800, color: "hsl(var(--muted-foreground))" }}>
                      <span>{done ? "أتقنت هذه القاعدة" : `المرحلة ${Math.min(passedCount + 1, stages.length)} من ${stages.length}`}</span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, direction: "ltr" }}>
                        <StarIcon size={15} filled={stars > 0} /> {stars}/{stages.length * 3}
                      </span>
                    </div>
                  </div>
                )}

                {/* قيد الإعداد — قاعدة فُتحت لكن محتواها لم يُنشر بعد */}
                {soon && (
                  <div style={{ marginTop: 12, display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 800, color: c, background: `${c}14`, padding: "5px 11px", borderRadius: 999 }}>
                    فُتحت لك — المحتوى قيد الإعداد
                  </div>
                )}

                {/* مقفلة — ماذا يفتحها + كم بقي */}
                {!unlocked && (
                  <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 10, background: "hsl(var(--muted) / 0.7)", borderRadius: 14, padding: "8px 11px" }}>
                    <span style={{ width: 28, height: 28, borderRadius: 9, background: "linear-gradient(150deg,#94A3B8,#64748B)", boxShadow: "0 2px 0 #475569", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <LockIcon size={14} color="#fff" />
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 800, color: "hsl(var(--muted-foreground))" }}>
                        تُفتح بعد إتقان «{shortTitle(titleOf(path[i - 1]))}»
                      </div>
                      {prev && prevTotal > 0 && (
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 5 }}>
                          <div style={{ flex: 1, height: 6, borderRadius: 3, background: "hsl(var(--border))", overflow: "hidden" }}>
                            <div style={{ width: `${(prevPassed / prevTotal) * 100}%`, height: "100%", borderRadius: 3, background: LESSON_COLORS[(i - 1) % LESSON_COLORS.length][0] }} />
                          </div>
                          <span style={{ fontSize: 11, fontWeight: 800, color: "hsl(var(--muted-foreground))", direction: "ltr" }}>{prevPassed}/{prevTotal}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            </motion.div>
          );
        })}
      </div>

      {/* رسالة قصيرة أسفل الشاشة */}
      {toast && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          style={{
            position: "fixed", left: 16, right: 16, bottom: "calc(env(safe-area-inset-bottom, 0px) + 96px)", zIndex: 60,
            margin: "0 auto", maxWidth: 420, direction: "rtl", textAlign: "center",
            background: "#1C2A38", color: "#fff", borderRadius: 16, padding: "12px 16px",
            fontSize: 13.5, fontWeight: 700, boxShadow: "0 10px 30px rgba(15,40,60,0.25)",
          }}>
          {toast}
        </motion.div>
      )}
    </div>
  );
}
