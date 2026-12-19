import { useState, useMemo, useEffect, useRef, useCallback, type CSSProperties } from "react";
import { useParams, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { getLesson } from "@/grammar";
import type { GrammarExercise } from "@/grammar/types";
import { useSound } from "@/hooks/useSound";
import { useKeyboardViewport } from "@/hooks/useKeyboardViewport";
import { generateExercises, buildLessonRun, generateStage } from "@/grammar/generator";
import { toBeBank } from "@/grammar/banks/to-be-bank";
import { ClickableSentence, type BlankState } from "@/components/clickable-sentence";
import { Owl } from "@/components/owl";
import { FeatureTile, FeatureIcon, FEATURE_COLORS, type FeatureName } from "@/components/feature-icons";
import { VocabArt, hasVocabArt, verbArt, GroupArt, subjectArt } from "@/components/vocab-art";
import { pronounsBank } from "@/grammar/banks/pronouns-bank";
import { SceneArt } from "@/components/scene-art";
import { Confetti } from "@/components/confetti";
import { XpBurst, StreakChip, XpTotal, CountUp } from "@/components/reward-fx";
import { nextLessonTitle, nextLessonReady, buildReviewLesson, REVIEW_ALL_ID } from "@/grammar";
import { buildLevelTest, CEFR_LEVELS } from "@/grammar/levels";
import { buildSmartReview, buildPlacement, placementOutcome, SMART_REVIEW_ID, PLACEMENT_ID } from "@/grammar/special";
import { GRAMMAR_LESSONS } from "@/grammar";
import { recordMistake, applyReview, markPlacementDone, type ReviewSummary } from "@/lib/smart-review";
import { SmartReviewIntro, SmartReviewResult, PlacementIntro, PlacementResult } from "@/pages/grammar-special-screens";
import { PASS_PCT, starsFor, stageOutcome as outcomeOf } from "@/grammar/types";
import { useGrammarProgress, recordStageResult, lessonCompleted } from "@/lib/grammar-progress";
import { StageHub, StageResult, ReviewIntro } from "@/pages/grammar-stage-screens";
import { useLearner, loseHeart, gainHearts, currentHearts, recordRun, MAX_HEARTS } from "@/lib/learner-stats";
import { OutOfHearts } from "@/components/hearts-ui";
import { useRewardedAd } from "@/components/rewarded-ad";
import { CoachBubble } from "@/components/coach-bubble";
import { classifyMistake, onMistake, decide, newCoachState, startLowHeartsMsg, type CoachMsg } from "@/grammar/coach";
import { hapticSuccess, hapticError, hapticLight } from "@/lib/native";
import { playPhase } from "@/lib/page-fx";

// عبارات تشجيع متنوّعة — حتى لا يتكرّر نفس الرد في كل مرة
const PRAISE = ["ممتاز!", "رائع!", "أحسنت!", "بالضبط!", "إجابة ذكية!", "أداء قوي!", "واصل!"];
const ENCOURAGE = ["قريب! انتبه للقاعدة", "لا بأس، ركّز معي", "خطأ مفيد — تعلّمنا منه", "نكمل، ستتقنها"];
const pickOne = (list: string[]) => list[Math.floor(Math.random() * list.length)];

// ════════════════════════════════════════════════════════════════
// GrammarLessonPage — صفحة الدرس: شرح ثم تمارين مع تصحيح ذكي
// المراحل: intro (الشرح) → practice (التمارين) → done (النتيجة)
// ════════════════════════════════════════════════════════════════

function speak(text: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US"; u.rate = 0.85;
  window.speechSynthesis.speak(u);
}

// مسافة التشابه بين كلمتين (عدد التعديلات اللازمة)
function editDistance(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

// مقارنة متسامحة: تقبل أخطاء إملائية بسيطة جداً (حرف أو حرفين) في الكلمات الطويلة
// ترجع: "exact" (مطابق) | "close" (قريب — نمشيها ونعلّم) | "wrong" (خطأ)
// الكلمات الأساسية القصيرة التي لا نتساهل في إملائها (أدوات، ضمائر، to be)
const CORE_WORDS = new Set([
  "the", "a", "an", "is", "am", "are", "i", "you", "he", "she", "it",
  "we", "they", "my", "and", "to", "in", "on", "at", "of", "this", "that",
  "do", "does", "not", "no", "yes", "be", "was", "were", "has", "have",
]);

/** القواعد اللي نعرض فيها رسمة الكلمة (السؤال يدور حول الشي) */
const ART_TOPICS = new Set(["articles", "plurals", "demonstratives", "there-is"]);
const VERB_TOPICS = new Set(["present-simple", "third-person-s", "can"]);

function fuzzyCompare(user: string, correct: string, strict?: string[]): "exact" | "close" | "wrong" {
  const u = normalize(user), c = normalize(correct);
  if (u === c) return "exact";
  const uw = u.split(" "), cw = c.split(" ");
  // لازم نفس عدد الكلمات (ترتيب القاعدة صحيح)
  if (uw.length !== cw.length) return "wrong";
  let totalTypos = 0;
  for (let i = 0; i < cw.length; i++) {
    if (uw[i] === cw[i]) continue;
    const target = cw[i];
    // الكلمات الأساسية أو القصيرة (أقل من 5 أحرف): لا تسامح إطلاقاً
    if (CORE_WORDS.has(target) || target.length < 5 || strict?.includes(target)) return "wrong";
    // كلمة جديدة طويلة فقط: نتساهل في حرف أو حرفين
    const dist = editDistance(uw[i], target);
    if (dist <= 2) { totalTypos += dist; }
    else return "wrong";
  }
  // التسامح فقط حتى حرفين في الكلمات الجديدة
  return totalTypos > 0 && totalTypos <= 2 ? "close" : "wrong";
}

function normalize(s: string): string {
  return s.toLowerCase().trim()
    .replace(/[‘’ʼ]/g, "'")            // فاصلة آيفون الذكية ’ = '
    // الاختصارات الصحيحة تُقبل: It's = It is · I'm = I am · They're = They are
    .replace(/\b(it|he|she|that|there|what|who|where)'s\b/g, "$1 is")
    .replace(/\bi'm\b/g, "i am")
    .replace(/\b(is|are|was|were|do|does)n't\b/g, "$1 not")     // isn't = is not
    .replace(/\bcan't\b|\bcannot\b/g, "can not")               // can't = cannot = can not
    .replace(/\b(you|we|they)'re\b/g, "$1 are")
    .replace(/[.,!?;:'"]/g, "").replace(/\s+/g, " ")
    // الأرقام = الكلمات: 3 books = three books
    .replace(/\b(\d+)\b/g, (m, d) => NUM_WORDS[d] ?? m);
}
const NUM_WORDS: Record<string, string> = {
  1: "one", 2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven", 8: "eight", 9: "nine", 10: "ten", 20: "twenty",
};

type Phase = "hub" | "intro" | "practice" | "review" | "done" | "failed";

// لون التطبيق الأساسي (= --primary: 185 80% 43%)
const BRAND = "#16B6C6";

// قلب مرسوم بلون الشريط نفسه — ممتلئ للقلوب المتبقية، مفرّغ للمفقودة
function Heart({ filled, size = 20, color = BRAND }: { filled: boolean; size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ display: "block" }}>
      <path
        d="M12 21 C5.2 15.3 2.5 12 2.5 8.4 C2.5 5.4 4.8 3.2 7.7 3.2 C9.5 3.2 11 4.1 12 5.6 C13 4.1 14.5 3.2 16.3 3.2 C19.2 3.2 21.5 5.4 21.5 8.4 C21.5 12 18.8 15.3 12 21 Z"
        fill={filled ? color : "none"}
        stroke={color}
        strokeOpacity={filled ? 1 : 0.4}
        strokeWidth={filled ? 0 : 1.8}
        strokeLinejoin="round"
      />
    </svg>
  );
}

// دخول متتابع للبطاقات: كل عنصر مباشر داخل .stagger يظهر بعد سابقه بقليل
const STAGGER_CSS = `
@keyframes st-in{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
.stagger>*{animation:st-in .42s cubic-bezier(.2,.8,.3,1) both}
.stagger>*:nth-child(1){animation-delay:calc(var(--st, 0s) + 0.04s)}
.stagger>*:nth-child(2){animation-delay:calc(var(--st, 0s) + 0.12s)}
.stagger>*:nth-child(3){animation-delay:calc(var(--st, 0s) + 0.20s)}
.stagger>*:nth-child(4){animation-delay:calc(var(--st, 0s) + 0.28s)}
.stagger>*:nth-child(5){animation-delay:calc(var(--st, 0s) + 0.36s)}
.stagger>*:nth-child(6){animation-delay:calc(var(--st, 0s) + 0.44s)}
.stagger>*:nth-child(7){animation-delay:calc(var(--st, 0s) + 0.52s)}
@media (prefers-reduced-motion: reduce){.stagger>*{animation:none}}
`;

// نقاط الإجابة الصحيحة: 10، وتصبح 15 حين تكون ضمن سلسلة 3+ صحيحة
/** أيقونة بيضاء داخل زر ملوّن (الزر نفسه هو الخلفية) */
const IC_BTN = (name: FeatureName) => (
  <span style={{ width: 28, height: 28, borderRadius: 9, background: "rgba(255,255,255,0.2)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
    <FeatureIcon name={name} size={24} ink="#0E8A96" />
  </span>
);
const nextLevelName = (id: string) => {
  const i = CEFR_LEVELS.findIndex(l => l.id === id);
  const n = CEFR_LEVELS[i + 1];
  return n ? `${n.name} ${n.id}` : "أعلى مستوى";
};
const isTypingEx = (e: GrammarExercise) => e.type === "fill" || e.type === "correct" || e.type === "translate";
const xpFor = (streakAfter: number) => (streakAfter >= 3 ? 15 : 10);

export default function GrammarLessonPage() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { progress, loaded: progressLoaded } = useGrammarProgress();
  const learner = useLearner();
  // دروس افتراضية تُبنى مرة واحدة عند الفتح من حالة المتعلّم:
  // «اختبر كل ما تعلّمته» · اختبار المستوى · المراجعة الذكية · تحديد المستوى
  const isVirtual = id === REVIEW_ALL_ID || id === SMART_REVIEW_ID || id === PLACEMENT_ID || !!id?.startsWith("level-");
  const buildVirtual = (p: typeof progress) =>
    id === REVIEW_ALL_ID ? buildReviewLesson(p)
      : id === SMART_REVIEW_ID ? buildSmartReview(learner.data)
      : id === PLACEMENT_ID ? buildPlacement()
      : id?.startsWith("level-") ? buildLevelTest(p, id) : undefined;
  const [reviewLesson, setReviewLesson] = useState(() => buildVirtual(progress));
  // فتح الرابط مباشرة (أو تحديث الصفحة) قبل وصول تقدّم الحساب: نبنيه لحظة وصوله
  useEffect(() => {
    if (isVirtual && !reviewLesson) { const v = buildVirtual(progress); if (v) setReviewLesson(v); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress, learner.data]);
  const lesson = reviewLesson ?? (id ? getLesson(id) : undefined);

  // الدروس ذات المراحل تبدأ بشاشة المراحل، وغيرها بالشرح مباشرة
  const [phase, setPhase] = useState<Phase>(() => (lesson?.stages?.length ? "hub" : "intro"));
  const [stageId, setStageId] = useState<number | null>(null);      // المرحلة الجارية (null = تدريب حر)
  // حركة انتقال ناعمة عند تغيّر المرحلة (المراحل ← الشرح ← التمارين ← النتيجة)
  const firstPhase = useRef(true);
  useEffect(() => {
    if (firstPhase.current) { firstPhase.current = false; return; }
    playPhase();
  }, [phase]);
  const startStageRef = useRef<((id: number) => void) | null>(null);
  // «ابدأ/تابع التدريب» من الرئيسية: ندخل مباشرة للمرحلة التي توقّف عندها (بدل شاشة المراحل)
  const [autoStage] = useState<number | null>(() => {
    try {
      const k = sessionStorage.getItem("owlio.autostart");
      sessionStorage.removeItem("owlio.autostart");
      if (!lesson?.stages?.length || !k) return null;
      // الصيغة: «القاعدة:المرحلة» — المرحلة نفسها التي ظهرت على زر «تابع المرحلة» في الرئيسية
      const [lid, sid] = k.split(":");
      if (lid !== lesson.id) return null;
      const fromHome = Number(sid);
      if (fromHome && lesson.stages.some(st => st.id === fromHome)) return fromHome;
      return lesson.stages.find(st => !((progress[lesson.id]?.[st.id]?.stars ?? 0) >= 1))?.id ?? null;
    } catch { return null; }
  });
  // نتيجة المرحلة الأخيرة (تُحسب لحظة الانتهاء وتُحفظ مرة واحدة)
  // مراجعة الأخطاء: كل سؤال أُخطئ فيه يعود في آخر الجولة حتى يُجاب صحيحاً
  const [missed, setMissed] = useState<GrammarExercise[]>([]);
  const [reviewMode, setReviewMode] = useState(false);
  const [reviewQueue, setReviewQueue] = useState<GrammarExercise[]>([]);
  const [levelPassed, setLevelPassed] = useState<boolean | null>(null);
  const [reviewSummary, setReviewSummary] = useState<ReviewSummary | null>(null);          // نتيجة المراجعة الذكية
  const [placementResult, setPlacementResult] = useState<ReturnType<typeof placementOutcome> | null>(null);
  const [stageOutcome, setStageOutcome] = useState<{ pct: number; passed: boolean; stars: number; lessonJustCompleted: boolean } | null>(null);
  const [idx, setIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [learnedWords, setLearnedWords] = useState<{ en: string; ar: string }[]>([]);
  // القلوب مشتركة على مستوى التطبيق (5) — مربوطة بالشريط العلوي وبحساب المستخدم
  const hearts = learner.hearts;
  const { showAd, adElement } = useRewardedAd();
  // نفاد القلوب: أين نكمل بعد الحصول على قلب (-1 = لم تبدأ الجولة بعد)
  const [resumeIdx, setResumeIdx] = useState<number | null>(null);
  const [pendingStart, setPendingStart] = useState<null | { kind: "stage"; id: number } | { kind: "free" } | { kind: "lesson" }>(null);
  const [heartsOut, setHeartsOut] = useState(false);
  // مدرّب البومة: حالة الجولة + الفقاعة الظاهرة الآن
  const [coach, setCoach] = useState(newCoachState);
  const [coachMsg, setCoachMsg] = useState<CoachMsg | null>(null);
  const closeCoach = useCallback(() => setCoachMsg(null), []);
  const [streak, setStreak] = useState(0);       // إجابات صحيحة متتالية
  const [bestStreak, setBestStreak] = useState(0);
  const [xp, setXp] = useState(0);               // نقاط الجولة: 10 لكل صحيحة، 15 ضمن سلسلة
  const { playVictory, playGoodTry } = useSound();
  // التمارين الحالية: الثابتة (أول مرّة) أو المولّدة (التدريب الإضافي)
  const [practiceExercises, setPracticeExercises] = useState<GrammarExercise[] | null>(null);
  const [isExtraPractice, setIsExtraPractice] = useState(false);
  const viewport = useKeyboardViewport();

  // نغمة النهاية لحظة ظهور شاشة النتيجة: فوز (70%+) أو تشجيع
  useEffect(() => {
    if (phase !== "done" || !lesson) return;
    const runList = practiceExercises ?? lesson.exercises;
    // تحديد المستوى قد يتوقّف مبكراً: المُجاب فعلاً = حتى السؤال الحالي
    const tot = (lesson.placement ? idx + 1 : runList.length) || 1;
    const pct = Math.round((correctCount / tot) * 100);
    const st = stageId !== null ? lesson.stages?.find(x => x.id === stageId) : undefined;
    const oc = st ? outcomeOf(st, correctCount, tot) : null;
    const won = oc ? oc.passed : pct >= PASS_PCT;
    const t = window.setTimeout(() => (won ? playVictory() : playGoodTry()), 250);
    recordRun({ xp, answered: tot, correct: correctCount, words: learnedWords });
    if (stageId !== null && oc) {
      const wasDone = lessonCompleted(progress, lesson);
      const lastStage = stageId === (lesson.stages?.length ?? 0);
      setStageOutcome({ pct, passed: oc.passed, stars: oc.stars, lessonJustCompleted: oc.passed && lastStage && !wasDone });
      recordStageResult(lesson.id, stageId, pct, xp, tot, { passed: oc.passed, stars: oc.stars });
    }
    // المراجعة الذكية: النقطة «ثبتت» إن أجاب كل أسئلتها صحيحاً من أول محاولة
    if (lesson.smartReview) {
      const results: Record<string, boolean> = {};
      for (const it of lesson.smartReview.items) results[it.key] = !missed.some(m => m.srsKey === it.key);
      setReviewSummary(applyReview(results));
    }
    // تحديد المستوى: القواعد المعروفة تُعتبر مجتازة (نجمة واحدة)، ويبدأ من أول قاعدة لا يتقنها
    if (lesson.placement) {
      const res = placementOutcome(lesson, runList.slice(0, idx + 1), missed);
      for (const rid of res.known) {
        const L = GRAMMAR_LESSONS.find(l => l.id === rid);
        for (const s of L?.stages ?? []) {
          if ((progress[rid]?.[s.id]?.stars ?? 0) < 1) recordStageResult(rid, s.id, 100, 0, 0, { passed: true, stars: 1 });
        }
      }
      markPlacementDone();
      setPlacementResult(res);
    }
    // اختبار المستوى: الترقية تحتاج النسبة المطلوبة (90٪) من أول محاولة
    if (lesson.levelTest) {
      const passed = pct >= lesson.levelTest.passPct;
      setLevelPassed(passed);
      recordStageResult(lesson.id, 1, pct, xp, tot, { passed, stars: passed ? (pct === 100 ? 3 : pct >= 95 ? 2 : 1) : 0 });
    }
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  useEffect(() => {
    if (autoStage !== null) startStageRef.current?.(autoStage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!lesson) {
    // التقدّم ما زال يُحمَّل من الحساب: مؤشّر تحميل بدل «غير موجود»
    if (isVirtual && !progressLoaded) {
      return (
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", border: "3px solid hsl(var(--muted))", borderTopColor: BRAND, animation: "spin 0.8s linear infinite" }} />
          <style>{"@keyframes spin{to{transform:rotate(360deg)}}"}</style>
        </div>
      );
    }
    return (
      <div style={{ textAlign: "center", padding: 40 }}>
        <p style={{ color: "hsl(var(--muted-foreground))" }}>
          {id === SMART_REVIEW_ID ? "ما عندك مراجعة اليوم — نقاط ضعفك بترجع لك في موعدها"
            : id === REVIEW_ALL_ID ? "أكمل المرحلة الأولى من أي قاعدة أولاً — بعدها تقدر تختبر كل ما تعلّمته"
            : id?.startsWith("level-") ? "اختبار المستوى غير متاح لك الآن — تابع تقدّمك من صفحة «تقدّمي»"
            : "الدرس غير موجود"}
        </p>
        <button onClick={() => setLocation("/")} style={{ marginTop: 16, color: "hsl(var(--primary))" }}>
          رجوع
        </button>
      </div>
    );
  }

  // لون التطبيق الأساسي بصيغة hex — يسمح بإضافة الشفافية (مثل `${primary}20`)
  const primary = BRAND;
  // التمارين الفعّالة: المولّدة إن وُجدت، وإلا الثابتة
  const activeExercises = practiceExercises ?? lesson.exercises;
  // بنك الكلمات الخاص بالقاعدة (to be افتراضياً)
  const bank = lesson.bank ?? toBeBank;
  const total = activeExercises.length;

  const resetRun = () => {
    setIdx(0); setCorrectCount(0); setLearnedWords([]);
    setResumeIdx(null); setHeartsOut(false);
    setCoach(newCoachState()); setCoachMsg(null);
    setStreak(0); setBestStreak(0); setXp(0); setStageOutcome(null);
    setMissed([]); setReviewMode(false); setReviewQueue([]);
  };

  // ابدأ التمارين (من زر الشرح): المرحلة المختارة، أو جولة الدرس العادية
  const startLessonRun = () => {
    if (needHearts({ kind: "lesson" })) return;
    resetRun();
    if (lesson.regenerate) {
      setPracticeExercises(lesson.regenerate());
    } else if (stageId !== null && lesson.stages) {
      const st = lesson.stages.find(x => x.id === stageId)!;
      setPracticeExercises(generateStage(bank, st, lesson.exercises, lesson.skills));
    } else if (lesson.stages?.length) {
      // من "الشرح" في شاشة المراحل: نبدأ المرحلة الحالية
      const cur = lesson.stages.find(x => !(progress[lesson.id]?.[x.id]?.stars)) ?? lesson.stages[0];
      setStageId(cur.id);
      setPracticeExercises(generateStage(bank, cur, lesson.exercises, lesson.skills));
    } else if (lesson.hasGenerator) {
      setPracticeExercises(buildLessonRun(lesson.exercises, bank, 10, 3, lesson.freeGens));
    }
    setIsExtraPractice(false);
    setPhase("practice");
    primeCoach();
  };

  // تبدأ الجولة بقلبين أو أقل: البومة تنبّه قبل أول سؤال (مرة واحدة)
  const primeCoach = () => {
    const h = currentHearts();
    if (h > 0 && h <= 2) {
      const m = startLowHeartsMsg(h);
      setCoach(c => ({ ...c, shown: [...c.shown, "hearts-2", ...(h <= 1 ? ["hearts-1"] : [])] }));
      setCoachMsg(m);
    }
  };

  // لا قلوب = شاشة نفاد القلوب قبل البدء (ثم تبدأ الجولة المطلوبة بعد الإعلان/الانتظار)
  const needHearts = (start: NonNullable<typeof pendingStart>) => {
    if (lesson.noHearts || currentHearts() > 0) return false;
    setPendingStart(start); setResumeIdx(-1); setPhase("failed");
    return true;
  };

  // ابدأ مرحلة: أول مرة في المرحلة الأولى نعرض الشرح قبلها
  const startStage = (id: number) => {
    const st = lesson.stages?.find(x => x.id === id);
    if (!st) return;
    if (needHearts({ kind: "stage", id })) return;
    setStageId(id);
    resetRun();
    const neverTried = !(progress[lesson.id]?.[1]?.attempts);
    if (id === 1 && neverTried) { setPhase("intro"); return; }
    setPracticeExercises(generateStage(bank, st, lesson.exercises, lesson.skills));
    setIsExtraPractice(false);
    setPhase("practice");
    primeCoach();
  };

  startStageRef.current = startStage;

  // تدريب حر بلا نهاية (لا يؤثّر على المراحل)
  const startExtraPractice = () => {
    if (needHearts({ kind: "free" })) return;
    setStageId(null);
    resetRun();
    setPracticeExercises(lesson.regenerate ? lesson.regenerate() : generateExercises(bank, 10, lesson.freeGens));
    setIsExtraPractice(true);
    setPhase("practice");
    primeCoach();
  };

  // الرجوع: داخل الدروس ذات المراحل نعود لشاشة المراحل
  const hasStages = !!lesson.stages?.length;
  const backToHub = () => { if (hasStages) { setStageId(null); setPhase("hub"); } else setLocation("/"); };

  // راجع الشرح (ثم يبدأ نفس المرحلة/الجولة)
  const restartLesson = () => {
    resetRun();
    setPhase("intro");
  };

  // ═══════════ صفحة مراجعة الأخطاء ═══════════
  if (phase === "review") {
    return (
      <ReviewIntro lesson={lesson} mistakes={reviewQueue}
        onStart={() => { setReviewMode(true); setIdx(0); setPhase("practice"); }} />
    );
  }

  // ═══════════ شاشة المراحل ═══════════
  if (phase === "hub" && hasStages) {
    return (
      <StageHub lesson={lesson} progress={progress} color={BRAND} dark="#0E8A96"
        onStart={startStage}
        onExplain={() => { setStageId(null); setPhase("intro"); }}
        onFreePractice={startExtraPractice}
        onBack={() => setLocation("/")} />
    );
  }

  // ═══════════ بداية المراجعة الذكية / تحديد المستوى ═══════════
  if (phase === "intro" && lesson.smartReview) return <SmartReviewIntro lesson={lesson} onStart={startLessonRun} onBack={() => setLocation("/")} />;
  if (phase === "intro" && lesson.placement) return <PlacementIntro lesson={lesson} onStart={startLessonRun} onBack={() => setLocation("/")} />;

  // ═══════════ مرحلة الشرح — شاشة واحدة ثابتة بلا تمرير ═══════════
  if (phase === "intro") {
    const ruleLines = lesson.explanation.rule.split("\n").map(l => l.trim()).filter(Boolean);
    const caption = ruleLines.find(l => !l.startsWith("•")) ?? "";
    const rows = ruleLines
      .filter(l => l.startsWith("•") && l.includes("→"))
      .map(l => {
        const [left, right] = l.replace(/^•\s*/, "").split("→").map(x => x.trim());
        return { left, right };
      });
    // الشاشات القصيرة (مثل iPhone SE) تعرض مثالين بدل ثلاثة لتبقى الصفحة كاملة
    const tight = viewport.height > 0 && viewport.height < 760;
    const examples = lesson.explanation.examples.slice(0, tight ? 2 : 3);
    const contrast = lesson.explanation.contrast;
    const card = { background: "hsl(var(--card))", border: "1.5px solid hsl(var(--border))", borderRadius: 18, padding: tight ? "12px 14px" : "14px 16px", boxShadow: "0 4px 14px rgba(15,40,60,0.05)" } as const;
    const label = { display: "flex", alignItems: "center", gap: 7, fontSize: 12.5, fontWeight: 800, color: primary, marginBottom: 8, direction: "rtl" } as const;

    return (
      <div style={{
        maxWidth: 560, margin: "0 auto", padding: "6px 16px 10px", width: "100%",
        height: "100%", flex: 1, minHeight: 0,
        display: "flex", flexDirection: "column", overflow: "hidden",
      }}>
        {/* رأس — زر الرجوع فقط (العنوان صار داخل بطاقة الدرس فلا يغطي شيئاً) */}
        <div style={{ display: "flex", alignItems: "center", margin: "0 0 2px", flexShrink: 0, height: 30 }}>
          <button onClick={backToHub} aria-label="رجوع"
            style={{ background: "none", border: "none", fontSize: 26, lineHeight: 1, padding: "0 4px", color: "hsl(var(--muted-foreground))", cursor: "pointer" }}>›</button>
        </div>

        {/* المحتوى — يتوسّط حين توجد مساحة، ويبدأ من الأعلى ويتمرّر حين لا توجد
            (الهوامش التلقائية لا تدفع المحتوى فوق الحافة كما يفعل justify-content:center) */}
        <div style={{ flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden", display: "flex", flexDirection: "column" }}>
        <style>{STAGGER_CSS}</style>
        <div className="stagger"
          style={{ margin: "auto 0", display: "flex", flexDirection: "column", gap: tight ? 10 : 14, paddingBottom: 2 }}>

          {/* العنوان: البومة بجانب العنوان لتوفير المساحة */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, direction: "rtl" }}>
            <Owl mood="idle" size={tight ? 62 : 74} bounce />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 3 }}>
                <h1 style={{ fontSize: tight ? 20 : 22, fontWeight: 900, color: "hsl(var(--foreground))", margin: 0, lineHeight: 1.25 }}>{lesson.title}</h1>
                <span style={{ fontSize: 12, fontWeight: 800, color: primary, background: `${primary}1a`, borderRadius: 999, padding: "2px 9px", direction: "ltr", whiteSpace: "nowrap" }}>{lesson.titleEn}</span>
              </div>
              <p style={{ fontSize: 13, color: "hsl(var(--muted-foreground))", lineHeight: 1.5, margin: 0 }}>{lesson.summary}</p>
            </div>
          </div>

          {/* القاعدة — جدول بصري */}
          <div style={{ ...card, border: `2px solid ${primary}35` }}>
            <div style={label}><FeatureTile name="book" size={22} color={FEATURE_COLORS.teal[0]} dark={FEATURE_COLORS.teal[1]} radius={7} />القاعدة</div>
            {rows.length > 0 ? (
              <>
                {caption && <div style={{ fontSize: 13, color: "hsl(var(--muted-foreground))", marginBottom: 8, direction: "rtl" }}>{caption}</div>}
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {rows.map((r, i) => (
                    <div key={i} style={{
                      display: "grid", gridTemplateColumns: "1fr auto 64px", alignItems: "center", gap: 10,
                      direction: "ltr", background: "hsl(var(--muted) / 0.35)", borderRadius: 12, padding: tight ? "7px 12px" : "9px 12px",
                    }}>
                      {r.left.includes("|") ? (
                        // «وصف عربي | أمثلة إنجليزية»: الأمثلة بارزة والوصف تحتها صغيراً — بلا خلط اتجاهات في سطر واحد
                        <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 1, minWidth: 0 }}>
                          <span dir="ltr" style={{ fontSize: 15.5, fontWeight: 800, color: "hsl(var(--foreground))" }}>{r.left.split("|")[1].trim()}</span>
                          <span dir="rtl" style={{ fontSize: 12, fontWeight: 700, color: "hsl(var(--muted-foreground))" }}>{r.left.split("|")[0].trim()}</span>
                        </span>
                      ) : (
                        <span dir="auto" style={{ fontSize: 16, fontWeight: 700, color: "hsl(var(--foreground))", unicodeBidi: "plaintext", textAlign: "left" }}>{r.left}</span>
                      )}
                      <span style={{ fontSize: 14, color: "hsl(var(--muted-foreground))" }}>→</span>
                      <span style={{ textAlign: "center", fontSize: 16, fontWeight: 900, color: "#fff", background: primary, borderRadius: 9, padding: "3px 0" }}>{r.right}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ fontSize: 15, fontWeight: 600, color: "hsl(var(--foreground))", lineHeight: 1.7, whiteSpace: "pre-line", direction: "rtl" }}>
                {lesson.explanation.rule}
              </div>
            )}
          </div>

          {/* الأمثلة */}
          <div style={card}>
            <div style={label}><FeatureTile name="tip" size={22} color={FEATURE_COLORS.teal[0]} dark={FEATURE_COLORS.teal[1]} radius={7} />أمثلة</div>
            <div style={{ display: "flex", flexDirection: "column", gap: tight ? 8 : 10 }}>
              {examples.map((e, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, direction: "ltr" }}>
                  <button onClick={() => speak(e.en)} aria-label="استمع"
                    style={{ background: `linear-gradient(150deg, ${primary}, #0E8A96)`, border: "none", borderRadius: "50%", width: 32, height: 32, cursor: "pointer", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 0 #0E8A96", padding: 0 }}><FeatureIcon name="speaker" size={24} ink="#0E8A96" /></button>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <ClickableSentence text={e.en} color={primary} fontSize={15.5} align="start" />
                  </div>
                  <span style={{ fontSize: 12.5, color: "hsl(var(--muted-foreground))", direction: "rtl", flexShrink: 0 }}>{e.ar}</span>
                </div>
              ))}
            </div>
          </div>

          {/* الخطأ الشائع — مقارنة مختصرة */}
          {contrast ? (
            <div style={{ ...card, background: "#ef44440d", border: "1.5px solid #ef444438" }}>
              <div style={{ ...label, color: "#dc2626" }}><FeatureTile name="warn" size={22} color={FEATURE_COLORS.rose[0]} dark={FEATURE_COLORS.rose[1]} radius={7} />احذر — خطأ شائع عند العرب</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, direction: "ltr", marginBottom: 8 }}>
                <div style={{ background: "#ef444418", borderRadius: 10, padding: "7px 10px", fontSize: 15, fontWeight: 700, color: "#dc2626", textAlign: "center" }}>
                  ✗ <span style={{ textDecoration: "line-through" }}>{contrast.wrong}</span>
                </div>
                <div style={{ background: "#22c55e18", borderRadius: 10, padding: "7px 10px", fontSize: 15, fontWeight: 700, color: "#16a34a", textAlign: "center" }}>
                  ✓ {contrast.right}
                </div>
              </div>
              <div style={{ fontSize: 12.5, color: "hsl(var(--muted-foreground))", lineHeight: 1.6, direction: "rtl" }}>{contrast.note}</div>
            </div>
          ) : lesson.explanation.arabPitfall ? (
            <div style={{ ...card, background: "#ef44440d", border: "1.5px solid #ef444438" }}>
              <div style={{ ...label, color: "#dc2626" }}><FeatureTile name="warn" size={22} color={FEATURE_COLORS.rose[0]} dark={FEATURE_COLORS.rose[1]} radius={7} />احذر — خطأ شائع عند العرب</div>
              <div style={{ fontSize: 13, color: "hsl(var(--foreground))", lineHeight: 1.6, direction: "rtl" }}>{lesson.explanation.arabPitfall}</div>
            </div>
          ) : null}
        </div>
        </div>

        {/* زر البدء — ثابت تحت */}
        <div style={{ flexShrink: 0, paddingTop: 10 }}>
          <button onClick={startLessonRun}
            style={{ width: "100%", padding: "15px", borderRadius: 16, background: primary, color: "#fff", border: "none", fontWeight: 800, fontSize: 17, cursor: "pointer", boxShadow: `0 4px 0 ${primary}99` }}>
            {lesson.isReviewAll ? "ابدأ الاختبار ←" : "ابدأ التدريب ←"}
          </button>
        </div>
      </div>
    );
  }

  // ═══════════ مرحلة نفاد القلوب ═══════════
  if (phase === "failed") {
    const started = resumeIdx !== null && resumeIdx >= 0;
    // الانسحاب: تُسجَّل الجولة كما هي (ما أُجيب حتى الآن) ومحاولة غير ناجحة للمرحلة
    const abandon = () => {
      if (started) {
        recordRun({ xp, answered: resumeIdx!, correct: correctCount, words: learnedWords });
        if (stageId !== null) recordStageResult(lesson.id, stageId, Math.round((correctCount / total) * 100), 0, 0, { passed: false, stars: 0 });
      }
      setPendingStart(null); setResumeIdx(null); setHeartsOut(false);
      backToHub();
    };
    // المتابعة بعد الحصول على قلب
    const resume = () => {
      setHeartsOut(false);
      if (!started) {
        const p = pendingStart; setPendingStart(null); setResumeIdx(null);
        if (p?.kind === "stage") startStage(p.id);
        else if (p?.kind === "free") startExtraPractice();
        else startLessonRun();
        return;
      }
      const at = resumeIdx!;
      setResumeIdx(null);
      if (at >= total) {
        if (missed.length) { setReviewQueue(missed.map(e => (e.options ? { ...e, options: [...e.options].sort(() => Math.random() - 0.5) } : e))); setPhase("review"); }
        else setPhase("done");
      } else { setIdx(at); setPhase("practice"); primeCoach(); }
    };
    return (
      <>
        <OutOfHearts hearts={hearts} nextAt={learner.nextHeartAt} started={started}
          onAd={async () => { if (await showAd()) gainHearts(1); }}
          onContinue={resume}
          onPro={() => setLocation("/pro")}
          onBack={abandon} />
        {adElement}
      </>
    );
  }

  // ═══════════ مرحلة النتيجة ═══════════
  if (phase === "done" && stageId !== null && hasStages) {
    const st = lesson.stages?.find(x => x.id === stageId);
    const oc = outcomeOf(st, correctCount, total);
    const o = stageOutcome ?? { pct: oc.pct, passed: oc.passed, stars: oc.stars, lessonJustCompleted: false };
    // آخر قاعدة في المستوى: الخطوة التالية هي اختبار المستوى (يُتاح بعد يوم من إتقان كل القواعد)
    const lvlOf = CEFR_LEVELS.find(l => l.rules[l.rules.length - 1]?.id === lesson.id);
    const nextTitle = lvlOf && !nextLessonReady(lesson.id) ? `اختبار المستوى ${lvlOf.id}` : nextLessonTitle(lesson.id) ?? "القاعدة التالية";
    const nextLabel = lvlOf && !nextLessonReady(lesson.id) ? `أكملت قواعد ${lvlOf.id} — الاختبار يفتح بعد يوم` : undefined;
    // نقاط الضعف: المهارات التي أخطأ فيها (تظهر عند عدم الاجتياز)
    const weak = Array.from(new Set(missed.map(m => m.skill).filter(Boolean) as string[]))
      .map(id => lesson.skills?.find(k => k.id === id)?.label).filter(Boolean) as string[];
    return (
      <StageResult lesson={lesson} stage={stageId} pct={o.pct} correct={correctCount} total={total} xp={xp}
        mistakes={oc.mistakes} maxMistakes={oc.max} weakSkills={weak}
        bestStreak={bestStreak} passed={o.passed} stars={o.stars}
        lessonJustCompleted={o.lessonJustCompleted} nextLessonTitle={nextTitle} nextReady={nextLessonReady(lesson.id)} nextLabel={nextLabel}
        onNext={() => startStage(stageId + 1)}
        onRetry={() => startStage(stageId)}
        onHub={backToHub}
        onExplain={restartLesson} />
    );
  }

  if (phase === "done" && lesson.smartReview) {
    return <SmartReviewResult lesson={lesson} summary={reviewSummary} xp={xp}
      missedKeys={new Set(missed.map(m => m.srsKey).filter(Boolean) as string[])} onHome={() => setLocation("/")} />;
  }
  if (phase === "done" && lesson.placement) {
    // نحسبها مباشرة (لا ننتظر الحفظ) حتى لا تظهر نتيجة فارغة للحظة
    const res = placementResult ?? placementOutcome(lesson, activeExercises.slice(0, idx + 1), missed);
    return <PlacementResult lesson={lesson} known={res.known} start={res.start}
      onGo={rid => {
        // نفتح القاعدة التي يبدأ منها مباشرة على مرحلتها الأولى (مع الشرح لأنها أول مرة)
        if (rid) { try { sessionStorage.setItem("owlio.autostart", `${rid}:1`); } catch { /* ignore */ } setLocation(`/grammar/${rid}`); }
        else setLocation("/");
      }} />;
  }

  if (phase === "done") {
    const pct = Math.round((correctCount / total) * 100);
    return (
      <div style={{
        maxWidth: 560, margin: "0 auto", padding: "16px 16px 12px", width: "100%",
        height: "100%", flex: 1, minHeight: 0,
        display: "flex", flexDirection: "column", overflowY: "auto",
        textAlign: "center", justifyContent: "center",
      }}>
        {(lesson.levelTest ? levelPassed : pct >= 70) && <Confetti count={pct === 100 || levelPassed ? 90 : 60} />}
        <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20 }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 8 }}>
            <Owl mood={pct >= 70 ? "cheer" : "think"} size={130} bounce />
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 900, color: "hsl(var(--foreground))", marginBottom: 4 }}>
            {lesson.levelTest
              ? (levelPassed ? `ترقّيت إلى ${nextLevelName(lesson.levelTest.levelId)}!` : "ما وصلت للنسبة المطلوبة")
              : pct === 100 ? (lesson.isReviewAll ? "اختبار مثالي!" : "درس مثالي!") : pct >= 70 ? "أحسنت!" : "تدرّب أكثر!"}
          </h1>
          <p style={{ fontSize: 14.5, color: "hsl(var(--muted-foreground))", marginBottom: 12 }}>
            {lesson.levelTest
              ? (levelPassed ? `أثبتّ إتقانك لكل قواعد مستوى ${lesson.levelTest.levelId} — مبروك!`
                : `تحتاج ${lesson.levelTest.passPct}٪ أو أكثر وحصلت على ${pct}٪ — راجع القواعد وأعد الاختبار`)
              : lesson.isReviewAll
              ? (pct >= 70 ? "ما زلت متذكّر كل ما تعلّمته — استمر هكذا" : "المراجعة تثبّت ما تعلّمته — جرّب مرة ثانية")
              : pct >= 70 ? "أتقنت هذه القاعدة — استمر هكذا" : "كل تدريب يقرّبك من الإتقان"}
          </p>
          {xp > 0 && (
            <div><XpTotal>+<CountUp to={xp} /></XpTotal></div>
          )}

          {/* بطاقات النتيجة */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 16 }}>
            {[
              { label: "الدقّة", value: `${pct}%`, color: pct >= 70 ? "#16a34a" : "#d97706", icon: "target" as FeatureName, tone: "green" as const },
              { label: "صحيحة", value: `${correctCount}/${total}`, color: primary, icon: "done" as FeatureName, tone: "teal" as const },
              { label: "أطول سلسلة", value: `${bestStreak}`, color: "#f97316", icon: "streak" as FeatureName, tone: "orange" as const },
            ].map((st, i) => (
              <motion.div key={st.label}
                initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.1 }}
                style={{ background: `${st.color}14`, border: `1.5px solid ${st.color}45`, borderRadius: 16, padding: "10px 6px" }}>
                <div style={{ display: "flex", justifyContent: "center", marginBottom: 2 }}><FeatureTile name={st.icon} size={28} color={FEATURE_COLORS[st.tone][0]} dark={FEATURE_COLORS[st.tone][1]} radius={9} /></div>
                <div style={{ fontSize: 20, fontWeight: 900, color: st.color, direction: "ltr" }}>{st.value}</div>
                <div style={{ fontSize: 11.5, color: "hsl(var(--muted-foreground))", fontWeight: 700 }}>{st.label}</div>
              </motion.div>
            ))}
          </div>

          {/* الكلمات المكتسبة */}
          {learnedWords.length > 0 && (
            <div style={{ background: "hsl(var(--card))", border: "1.5px solid hsl(var(--border))", borderRadius: 18, padding: "18px", marginBottom: 20, textAlign: "right" }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: primary, marginBottom: 12, direction: "rtl" }}>
                <span style={{ display: "flex", alignItems: "center", gap: 7 }}><FeatureTile name="words" size={24} color={FEATURE_COLORS.teal[0]} dark={FEATURE_COLORS.teal[1]} radius={8} />كلمات اكتسبتها ({learnedWords.length})</span>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, direction: "rtl" }}>
                {learnedWords.map((w, i) => (
                  <div key={i} style={{ background: "hsl(var(--muted) / 0.5)", borderRadius: 12, padding: hasVocabArt(w.en, w.ar) ? "4px 12px 4px 4px" : "6px 12px", fontSize: 13, display: "inline-flex", alignItems: "center", gap: 8 }}>
                    {hasVocabArt(w.en, w.ar) && <VocabArt word={w.en} ar={w.ar} size={28} />}
                    <span>
                      <span style={{ fontWeight: 700, color: "hsl(var(--foreground))", direction: "ltr", display: "inline-block" }}>{w.en}</span>
                      <span style={{ color: "hsl(var(--muted-foreground))" }}> — {w.ar}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <style>{STAGGER_CSS}</style>
          <div className="stagger" style={{ display: "flex", flexDirection: "column", gap: 10, ["--st" as string]: "0.6s" } as CSSProperties}>
            {/* اجتاز اختبار المستوى: شهادته جاهزة */}
            {lesson.levelTest && levelPassed && (
              <button onClick={() => setLocation(`/certificate/${lesson.levelTest!.levelId}`)}
                style={{ width: "100%", padding: "16px", borderRadius: 16, background: "linear-gradient(90deg,#FFE27A,#FFC531)", color: "#5a3d00", border: "none", fontWeight: 900, fontSize: 16, cursor: "pointer", boxShadow: "0 4px 0 #c99a12" }}>
                احصل على شهادتك 🎓
              </button>
            )}
            {/* تدريب إضافي بجمل جديدة متنوّعة */}
            <button onClick={startExtraPractice}
              style={{ width: "100%", padding: "16px", borderRadius: 16, background: primary, color: "#fff", border: "none", fontWeight: 800, fontSize: 16, cursor: "pointer", boxShadow: `0 4px 0 ${primary}99` }}>
              <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                {IC_BTN(lesson.levelTest ? "level" : lesson.isReviewAll ? "quiz" : "practice")}
                {lesson.levelTest ? "أعد اختبار المستوى" : lesson.isReviewAll ? "اختبار شامل جديد" : "تدريب إضافي — جمل جديدة"}
              </span>
            </button>
            <p style={{ fontSize: 12.5, color: "hsl(var(--muted-foreground))", marginTop: -2, marginBottom: 4 }}>
              جمل مختلفة في كل مرّة لتقوية إتقانك
            </p>
            <button onClick={restartLesson}
              style={{ width: "100%", padding: "14px", borderRadius: 16, background: "hsl(var(--muted))", color: "hsl(var(--foreground))", border: "none", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>
              <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8 }}><FeatureTile name="book" size={24} color={FEATURE_COLORS.blue[0]} dark={FEATURE_COLORS.blue[1]} radius={8} />راجع الشرح من جديد</span>
            </button>
            <button onClick={backToHub}
              style={{ width: "100%", padding: "14px", borderRadius: 16, background: "transparent", color: "hsl(var(--muted-foreground))", border: "none", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>
              {hasStages ? "رجوع للمراحل" : "رجوع للقواعد"}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // ═══════════ مرحلة التمارين ═══════════
  const ex = reviewMode ? reviewQueue[idx] : activeExercises[idx];
  const runTotal = reviewMode ? reviewQueue.length : total;
  // نفس السؤال بخيارات مُعاد ترتيبها (حتى لا يُحفظ مكان الإجابة)
  const reshuffle = (e: GrammarExercise): GrammarExercise =>
    e.options ? { ...e, options: [...e.options].sort(() => Math.random() - 0.5) } : e;
  return (
    <>
    <CoachBubble msg={phase === "practice" ? coachMsg : null} onClose={closeCoach} />
    <ExercisePractice
      key={reviewMode ? `r${idx}` : idx}
      ex={ex}
      idx={idx}
      total={runTotal}
      isReview={reviewMode}
      primary={primary}
      isExtra={isExtraPractice}
      exam={(stageId !== null && !!lesson.stages?.find(x => x.id === stageId)?.mastery) || !!lesson.levelTest || !!lesson.placement}
      hearts={hearts}
      infiniteHearts={learner.isPro || !!lesson.noHearts}
      streak={streak}
      onBack={backToHub}
      holdFocus={!!coachMsg && !coachMsg.autoHide}
      onWrong={(answer) => {
        if (reviewMode) return;                       // المراجعة لا تُنقص القلوب ولا تُظهر نصائح
        // نقطة ضعف للمراجعة الذكية (إلا في تحديد المستوى، وأسئلة المراجعة الذكية تُحسب عند النهاية)
        if (!lesson.placement && !ex.srsKey) {
          const rid = ex.origin ?? lesson.id;
          if (GRAMMAR_LESSONS.some(l => l.id === rid)) recordMistake(rid, ex.skill);
        }
        if (lesson.placement) return;                 // تحديد المستوى: بلا قلوب ولا نصائح
        if (lesson.noHearts) { setCoach(c => onMistake(c, classifyMistake(ex, answer), MAX_HEARTS)); return; }
        const left = loseHeart();
        if (left === 0) { setHeartsOut(true); return; }
        setCoach(c => onMistake(c, classifyMistake(ex, answer), left));
      }}
      onNext={(wasCorrect) => {
        const nextStreak = wasCorrect ? streak + 1 : 0;
        setStreak(nextStreak);
        setBestStreak(b => Math.max(b, nextStreak));
        // الكلمة تُحتسب "مكتسبة" فقط حين تُجاب جملتها صحيحاً
        if (wasCorrect && ex.vocab) setLearnedWords(w => w.find(x => x.en === ex.vocab!.en) ? w : [...w, ex.vocab!]);

        if (reviewMode) {
          // المراجعة: الصحيح يتقدّم (+5)، والخطأ يعود لآخر القائمة مرة أخرى
          if (wasCorrect) setXp(x => x + 5);
          let q = reviewQueue;
          if (!wasCorrect) { q = [...reviewQueue, reshuffle(ex)]; setReviewQueue(q); }
          if (idx >= q.length - 1) setPhase("done");
          else setIdx(i => i + 1);
          return;
        }

        // الجولة الأساسية: الدقّة والنقاط تُحسب من المحاولة الأولى فقط
        if (wasCorrect) { setCorrectCount(c => c + 1); setXp(x => x + xpFor(nextStreak)); }
        const allMissed = wasCorrect ? missed : [...missed, ex];
        if (!wasCorrect) setMissed(allMissed);
        // تحديد المستوى: عند نهاية كتلة القاعدة، إن تجاوز الأخطاء المسموحة نتوقّف — هذه بدايته
        if (lesson.placement) {
          const last = idx >= total - 1;
          const blockEnd = last || activeExercises[idx + 1]?.origin !== ex.origin;
          const blockWrong = allMissed.filter(m => m.origin === ex.origin).length;
          if (last || (blockEnd && blockWrong > lesson.placement.maxMistakes)) { setPhase("done"); return; }
          setIdx(i => i + 1);
          return;
        }
        // نفدت القلوب بهذا الخطأ: شاشة النفاد، ونكمل لاحقاً من السؤال التالي
        if (heartsOut) { setResumeIdx(idx + 1); setPhase("failed"); return; }
        if (idx >= total - 1) {
          if (allMissed.length) { setReviewQueue(allMissed.map(reshuffle)); setPhase("review"); }
          else setPhase("done");
        } else {
          const d = decide(coach, idx + 1, nextStreak, wasCorrect);
          setCoach(d.state);
          if (d.msg) setCoachMsg(d.msg);
          setIdx(i => i + 1);
        }
      }}
    />
    </>
  );
}

// ════════════════════════════════════════════════════════════════
// مكوّن التمرين الواحد — يتعامل مع كل الأنواع + التصحيح الذكي
// ════════════════════════════════════════════════════════════════
function ExercisePractice({ ex, idx, total, primary, isExtra, isReview = false, exam = false, hearts, infiniteHearts = false, streak, holdFocus = false, onNext, onWrong, onBack }: {
  ex: GrammarExercise; idx: number; total: number; primary: string; isExtra?: boolean; isReview?: boolean;
  exam?: boolean;        // اختبار (إتقان / مستوى / تحديد مستوى): نخفي الكلمة الإنجليزية من بطاقة الرسمة
  hearts: number; infiniteHearts?: boolean; streak: number;
  holdFocus?: boolean;   // فقاعة البومة ظاهرة: لا نفتح لوحة المفاتيح خلفها
  onNext: (wasCorrect: boolean) => void; onWrong: (userAnswer: string) => void; onBack: () => void;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [reordered, setReordered] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [wasClose, setWasClose] = useState(false); // صحيح لكن فيه خطأ إملائي بسيط
  const { playCorrect, playWrong } = useSound();
  // عبارة الرد تُختار مرة واحدة لكل سؤال
  const praise = useMemo(() => pickOne(PRAISE), []);
  const encourage = useMemo(() => pickOne(ENCOURAGE), []);
  const { keyboardOpen, height: vvHeight } = useKeyboardViewport();
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // iOS يمرّر منطقة السؤال تلقائياً عند ظهور لوحة المفاتيح، وأحياناً يبالغ قبل أن
  // يستقرّ حجم الشاشة فيرتفع النص أكثر من اللازم. بعد كل تغيّر نعيد ضبط التمرير
  // لأقل قدر يُبقي حقل الكتابة ظاهراً — فيبقى السؤال في مكانه الصحيح من أول مرة.
  useEffect(() => {
    if (!isTypingEx(ex)) return;
    const fit = () => {
      const box = scrollRef.current, inp = inputRef.current;
      if (!box) return;
      if (!keyboardOpen || !inp) { box.scrollTop = 0; return; }
      const need = inp.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom + 12;
      box.scrollTop = Math.max(0, box.scrollTop + need);
    };
    const ts = [0, 120, 320, 650].map(d => window.setTimeout(fit, d));
    return () => ts.forEach(t => window.clearTimeout(t));
  }, [keyboardOpen, vvHeight, ex]);
  const isTyping = ex.type === "fill" || ex.type === "correct" || ex.type === "translate";
  // رسمة الكلمة: فقط للقواعد اللي يدور فيها السؤال حول الشي نفسه (a/an · الجمع · الإشارة · يوجد)
  // رسمة السؤال: art الخاصة (أدوات السؤال) أو كلمة الدرس في القواعد اللي كلماتها أشياء
  // قواعد الأفعال (المضارع · s الغائب · can): رسمة الفعل نفسه
  const vArt = VERB_TOPICS.has(ex.meta?.topic ?? "") ? verbArt(ex.meta?.verb) : null;
  // قاعدة الضمائر: رسمة الفاعل الأصلي (٣ أكواب للأكواب · أبي وأخي معاً) — يتضح عن مين/وش الكلام
  const sArt = ex.meta?.topic === "pronouns" ? subjectArt(ex.meta?.subj) : null;
  const artW: { en: string; ar: string; key?: string; group?: string[] } | undefined = sArt
    ? { en: ex.meta!.subj!, ar: pronounsBank.subjects.find(x => x.en === ex.meta!.subj)?.ar ?? "", group: sArt }
    : vArt ?? ex.art ?? (ART_TOPICS.has(ex.meta?.topic ?? "") ? ex.vocab : undefined);
  const showArt = !keyboardOpen && !!artW && !ex.scene && (!!artW.key || !!artW.group || hasVocabArt(artW.en, artW.ar));
  // الفعل بالإنجليزي ما نكتبه في قواعد الأفعال: ما نبي «drink» يوحي بالجواب لما المطلوب drinks
  const hideArtEn = ex.type === "translate" || exam || !!vArt;

  // تركيز حقل الكتابة بدون أن يقفز المتصفّح بالصفحة
  // (ينتظر إغلاق فقاعة البومة إن كانت ظاهرة، ثم يفتح لوحة المفاتيح)
  useEffect(() => {
    if (!isTyping || holdFocus) return;
    const t = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 120);
    return () => clearTimeout(t);
  }, [isTyping, holdFocus]);

  const shuffledWords = useMemo(
    () => ex.words ? [...ex.words].sort(() => Math.random() - 0.5) : [],
    [ex]
  );

  const check = () => {
    if (checked) return;
    let userAnswer = "";
    if (ex.type === "choose") userAnswer = picked ?? "";
    else if (ex.type === "fill" || ex.type === "correct" || ex.type === "translate") userAnswer = typed;
    else if (ex.type === "reorder") userAnswer = reordered.join(" ");

    // اختيار من متعدّد: مطابقة تامة. الكتابة: مقارنة متسامحة
    let result: "exact" | "close" | "wrong";
    if (ex.type === "choose") {
      result = normalize(userAnswer) === normalize(ex.answer) ? "exact" : "wrong";
    } else {
      // إجابات بديلة صحيحة (beside = next to) — نأخذ أفضل نتيجة
      result = "wrong";
      for (const a of [ex.answer, ...(ex.alts ?? [])]) {
        const r = fuzzyCompare(userAnswer, a, ex.strict);
        if (r === "exact") { result = r; break; }
        if (r === "close") result = r;
      }
    }

    const ok = result === "exact" || result === "close";
    setIsCorrect(ok);
    setWasClose(result === "close");
    setChecked(true);
    if (ok) {
      // نغمة متصاعدة: درجة لكل إجابة صحيحة متتالية (١→٥) ثم تثبت على الخامسة
      playCorrect(streak + 1);
      hapticSuccess();
    } else {
      playWrong(); hapticError(); onWrong(userAnswer); // ينقص قلب + يحدّد نوع الخطأ لنصيحة البومة (close لا ينقص)
    }
  };

  const canCheck =
    (ex.type === "choose" && picked) ||
    ((ex.type === "fill" || ex.type === "correct" || ex.type === "translate") && typed.trim()) ||
    (ex.type === "reorder" && reordered.length === (ex.words?.length ?? 0));

  // هل اختار الخطأ الشائع المتوقّع؟
  const hitCommonMistake = checked && !isCorrect && ex.commonMistake &&
    normalize(picked ?? typed) === normalize(ex.commonMistake.wrong);

  // ما يظهر داخل الفراغ في الجملة: اختيار المتعلّم أو ما يكتبه، ثم يتلوّن عند التحقّق
  const userBlank = ex.type === "choose" ? picked : ex.type === "fill" ? (typed.trim() || null) : null;
  const blankValue = checked && isCorrect ? ex.answer : userBlank;
  const blankState: BlankState = checked ? (isCorrect ? "correct" : "wrong") : (userBlank ? "filled" : "idle");

  return (
    <div style={{
      maxWidth: 560, margin: "0 auto", padding: "8px 16px 12px",
      height: "100%", flex: 1, minHeight: 0,
      display: "flex", flexDirection: "column", overflow: "hidden",
      width: "100%",
    }}>
      {/* الشريط العلوي: إلغاء + شريط التقدّم + القلوب */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, margin: keyboardOpen ? "2px 0 8px" : "4px 0 14px", flexShrink: 0 }}>
        <button onClick={onBack} style={{ background: "none", border: "none", fontSize: 22, color: "hsl(var(--muted-foreground))", cursor: "pointer", lineHeight: 1, padding: 0 }}>✕</button>
        <div style={{ flex: 1, height: 10, background: "hsl(var(--muted))", borderRadius: 5, overflow: "hidden" }}>
          {/* يبدأ من تقدّم السؤال الحالي، ويرتفع بسلاسة لحظة التحقّق من الإجابة */}
          <motion.div
            initial={{ width: `${(idx / total) * 100}%` }}
            animate={{ width: `${((idx + (checked ? 1 : 0)) / total) * 100}%` }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            style={{ position: "relative", height: "100%", background: primary, borderRadius: 5, overflow: "hidden" }}
          >
            {/* لمعة تمرّ على الجزء المكتمل لحظة التقدّم */}
            {checked && (
              <motion.div key="shine"
                initial={{ x: "-110%" }} animate={{ x: "260%" }}
                transition={{ duration: 0.9, delay: 0.25, ease: "easeInOut" }}
                style={{ position: "absolute", top: 0, bottom: 0, width: "40%",
                  background: "linear-gradient(100deg, transparent, rgba(255,255,255,0.75), transparent)" }} />
            )}
            {/* لمعة علوية ثابتة تعطي الشريط عمقاً */}
            <div style={{ position: "absolute", left: 4, right: 4, top: 2, height: 3, borderRadius: 3, background: "rgba(255,255,255,0.35)" }} />
          </motion.div>
        </div>
        {/* القلوب — بلون الشريط نفسه */}
        <motion.div key={hearts} initial={{ scale: 1.35 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 14 }}
          style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0, direction: "ltr" }}>
          {infiniteHearts ? (
            <>
              <Heart filled size={22} color="#F59E0B" />
              <span aria-label="قلوب لا نهائية" style={{ fontSize: 19, fontWeight: 900, color: "#D97706", minWidth: 10, lineHeight: 1 }}>∞</span>
            </>
          ) : (
            <>
              <Heart filled={hearts > 0} size={22} color={primary} />
              <span style={{ fontSize: 16, fontWeight: 900, color: hearts > 0 ? primary : "hsl(var(--muted-foreground))", minWidth: 10 }}>{hearts}</span>
            </>
          )}
        </motion.div>
      </div>
      {isReview && (
        <div style={{ textAlign: "center", marginTop: -8, marginBottom: 12, flexShrink: 0 }}>
          <span style={{ fontSize: 11.5, fontWeight: 800, color: "#c2410c", background: "#fff1e6", border: "1px solid #fed7aa", padding: "3px 12px", borderRadius: 12 }}>
            مراجعة الأخطاء — أجب صحيحاً لتكمل
          </span>
        </div>
      )}
      {isExtra && !isReview && (
        <div style={{ textAlign: "center", marginTop: -8, marginBottom: 12, flexShrink: 0 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: primary, background: `${primary}15`, padding: "3px 12px", borderRadius: 12 }}>
            تدريب إضافي — جمل جديدة
          </span>
        </div>
      )}

      {/* السؤال — متوسّط عمودياً، يتمرّر عند الحاجة */}
      <div ref={scrollRef} style={{ position: "relative", flex: 1, overflowY: "auto", overflowX: "hidden", minHeight: 0, display: "flex", flexDirection: "column", justifyContent: keyboardOpen ? "flex-start" : "center", overscrollBehavior: "contain" }}>
        {/* +نقاط تطير للأعلى لحظة الإجابة الصحيحة */}
        <AnimatePresence>
          {checked && isCorrect && (
            <div key="xp" style={{ position: "absolute", top: "12%", left: 0, right: 0, display: "flex", justifyContent: "center", zIndex: 5, pointerEvents: "none" }}>
              <XpBurst amount={isReview ? 5 : xpFor(streak + 1)} combo={!isReview && streak + 1 >= 3} />
            </div>
          )}
        </AnimatePresence>
        <div style={{ width: "100%", paddingTop: 10 }}>
        <div style={{ fontSize: keyboardOpen ? 14 : 15, fontWeight: 700, color: "hsl(var(--muted-foreground))", marginBottom: keyboardOpen ? 8 : 16, direction: "rtl", textAlign: "center" }}>
          {ex.question}
        </div>

        {/* رسمة الكلمة اللي يدور حولها السؤال — في الترجمة والاختبارات نخفي الكلمة الإنجليزية حتى ما نعطيها جاهزة */}
        {showArt && artW && (
          <div key={`art-${isReview ? "r" : ""}${idx}`} className="pg-pop" style={{ display: "flex", justifyContent: "center", marginTop: -10, marginBottom: 10 }}>
            {/* الرسمة لحالها بدون مربع — أكبر، وتحتها الكلمة */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, direction: "rtl" }}>
              {artW.group ? <GroupArt words={artW.group} size={84} bare /> : <VocabArt word={artW.key ?? artW.en} ar={artW.key ? undefined : artW.ar} size={84} bare />}
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: -4 }}>
                {!hideArtEn && <span style={{ fontSize: 16, fontWeight: 800, color: "hsl(var(--foreground))", direction: "ltr" }}>{artW.en}</span>}
                {!hideArtEn && <span style={{ width: 4, height: 4, borderRadius: 4, background: "hsl(var(--muted-foreground) / 0.5)", alignSelf: "center" }} />}
                <span style={{ fontSize: hideArtEn ? 16 : 14, fontWeight: hideArtEn ? 800 : 700, color: hideArtEn ? "hsl(var(--foreground))" : "hsl(var(--muted-foreground))" }}>{artW.ar}</span>
              </div>
            </div>
          </div>
        )}

        {/* مشهد حروف المكان — الصورة هي الحقيقة اللي يُبنى عليها الجواب (يصغر لما تنفتح لوحة المفاتيح) */}
        {ex.scene && !ex.pics && (
          <div key={`scene-${isReview ? "r" : ""}${idx}`} className="pg-pop" style={{ display: "flex", justifyContent: "center", marginTop: -6, marginBottom: keyboardOpen ? 8 : 12 }}>
            <SceneArt spec={ex.scene} scale={keyboardOpen ? 0.95 : 1.4} />
          </div>
        )}

        {/* الجملة — كلمات قابلة للضغط لمعرفة المعنى */}
        {ex.sentence && (
          <div style={{ background: "hsl(var(--card))", border: `2px solid ${primary}25`, borderRadius: 16, padding: keyboardOpen ? "14px 14px 12px" : "22px 16px 16px", marginBottom: keyboardOpen ? 8 : 12, textAlign: "center" }}>
            <ClickableSentence
              text={ex.sentence} color={primary} extraVocab={ex.vocab}
              fontSize={keyboardOpen ? 19 : 21}
              blankValue={blankValue} blankState={blankState} correctValue={ex.answer}
              blankAnimate={ex.type === "fill" ? "state" : "value"}
              onBlankClick={ex.type === "choose" && !checked ? () => setPicked(null) : undefined}
            />
            {ex.arabic && <div style={{ fontSize: 13, color: "hsl(var(--muted-foreground))", marginTop: keyboardOpen ? 8 : 12, direction: "rtl" }}>{ex.arabic}</div>}
            {!keyboardOpen && (
              <div style={{ fontSize: 11, color: "hsl(var(--muted-foreground))", marginTop: 6, direction: "rtl", opacity: 0.7 }}>
                اضغط على أي كلمة لمعرفة معناها
              </div>
            )}
          </div>
        )}
        {!ex.sentence && ex.arabic && (
          <div style={{ background: `${primary}10`, border: `2px solid ${primary}30`, borderRadius: 16, padding: keyboardOpen ? "12px 14px" : "20px", marginBottom: keyboardOpen ? 8 : 20, textAlign: "center", direction: "rtl" }}>
            <div style={{ fontSize: keyboardOpen ? 19 : 21, fontWeight: 800, color: "hsl(var(--foreground))" }}>{ex.arabic}</div>
          </div>
        )}

        {/* جواب السؤال — فقاعة محادثة: هي اللي تحدد أداة السؤال (أدوات السؤال) */}
        {ex.reply && (
          <div key={`reply-${isReview ? "r" : ""}${idx}`} className="pg-pop" style={{ display: "flex", justifyContent: "flex-end", alignItems: "flex-end", gap: 6, marginTop: ex.sentence ? -2 : -8, marginBottom: keyboardOpen ? 8 : 14 }}>
            <div style={{
              direction: "ltr", maxWidth: "86%", display: "flex", alignItems: "center", gap: 8,
              background: `linear-gradient(${primary}14, ${primary}14), hsl(var(--card))`, border: `2px solid ${primary}55`, borderRadius: "18px 18px 18px 5px",
              boxShadow: `0 3px 0 ${primary}30`,
              padding: keyboardOpen ? "7px 13px" : "10px 15px", fontSize: keyboardOpen ? 15 : 17, fontWeight: 700, color: "hsl(var(--foreground))",
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
                <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z" fill={primary} opacity="0.9" />
                <circle cx="9" cy="9.6" r="1.2" fill="#fff" /><circle cx="12" cy="9.6" r="1.2" fill="#fff" /><circle cx="15" cy="9.6" r="1.2" fill="#fff" />
              </svg>
              <span>{ex.reply}</span>
            </div>
          </div>
        )}

        {/* ── واجهة الإدخال حسب النوع ── */}
        {/* اختر الصورة: كل خيار مشهد */}
        {ex.type === "choose" && ex.options && ex.pics && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 14 }}>
            {ex.options.map((opt, oi) => {
              const sel = picked === opt;
              const showCorrect = checked && opt === ex.answer;
              const showWrong = checked && sel && opt !== ex.answer;
              const last = oi === ex.options!.length - 1 && ex.options!.length % 2 === 1;
              return (
                <motion.button key={opt}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: checked && !showCorrect && !showWrong ? 0.5 : 1, scale: 1 }}
                  transition={{ delay: checked ? 0 : 0.08 + oi * 0.08, duration: 0.3, ease: "easeOut" }}
                  onClick={() => { if (!checked) { setPicked(opt); hapticLight(); } }} disabled={checked}
                  whileTap={checked ? undefined : { y: 3 }}
                  aria-label={`الصورة ${oi + 1}`}
                  style={{
                    padding: 8, borderRadius: 20, cursor: checked ? "default" : "pointer",
                    gridColumn: last ? "1 / -1" : undefined, justifySelf: last ? "center" : undefined, width: last ? "calc(50% - 5px)" : "100%",
                    background: showCorrect ? "#22c55e22" : showWrong ? "#ef444422" : sel ? `${primary}22` : "hsl(var(--card))",
                    borderStyle: "solid", borderWidth: "3px 3px 5px 3px",
                    borderColor: showCorrect ? "#22c55e" : showWrong ? "#ef4444" : sel ? primary : "hsl(var(--border))",
                    transition: "background 0.2s, border-color 0.2s",
                  }}>
                  <div style={{ height: 104, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
                    <SceneArt spec={ex.pics![opt]} fit={[148, 100]} />
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}

        {ex.type === "choose" && ex.options && !ex.pics && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 16 }}>
            {ex.options.map((opt, oi) => {
              const sel = picked === opt;
              const showCorrect = checked && opt === ex.answer;
              const showWrong = checked && sel && opt !== ex.answer;
              return (
                <motion.button key={opt}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: checked && !showCorrect && !showWrong ? 0.55 : 1, y: 0 }}
                  transition={{ delay: checked ? 0 : 0.08 + oi * 0.07, duration: 0.3, ease: "easeOut" }}
                  onClick={() => { if (!checked) { setPicked(opt); hapticLight(); } }} disabled={checked}
                  whileTap={checked ? undefined : { y: 3 }}
                  style={{
                    padding: "14px", borderRadius: 16, fontSize: 18, fontWeight: 800, cursor: checked ? "default" : "pointer",
                    direction: "ltr",
                    background: showCorrect ? "#22c55e22" : showWrong ? "#ef444422" : sel ? `${primary}22` : "hsl(var(--card))",
                    // حافة سفلية أعمق = زر ملموس قابل للضغط
                    borderStyle: "solid", borderWidth: "2px 2px 4px 2px",
                    borderColor: showCorrect ? "#22c55e" : showWrong ? "#ef4444" : sel ? primary : "hsl(var(--border))",
                    color: showCorrect ? "#16a34a" : showWrong ? "#dc2626" : sel ? "#0e8f9c" : "hsl(var(--foreground))",
                    transition: "background 0.2s, border-color 0.2s, color 0.2s",
                  }}>
                  {opt}
                </motion.button>
              );
            })}
          </div>
        )}

        {(ex.type === "fill" || ex.type === "correct" || ex.type === "translate") && (
          <input
            ref={inputRef}
            type="text" value={typed} onChange={e => setTyped(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); if (canCheck && !checked) check(); } }}
            disabled={checked} dir="ltr" lang="en"
            // لا تصحيح تلقائي ولا اقتراحات — حتى لا يصحّح الجهاز إجابة المتعلّم بدلاً منه
            autoComplete="off" autoCorrect="off" spellCheck={false}
            autoCapitalize={ex.type === "fill" ? "none" : "sentences"}
            enterKeyHint="done" inputMode="text"
            placeholder={ex.type === "correct" ? "اكتب الجملة الصحيحة..." : ex.type === "fill" ? "اكتب الكلمة الناقصة..." : "اكتب بالإنجليزية..."}
            style={{
              width: "100%", padding: keyboardOpen ? "13px 14px" : "16px", fontSize: 18, fontWeight: 600, marginTop: keyboardOpen ? 4 : 16,
              background: "hsl(var(--card))", borderRadius: 14, color: "hsl(var(--foreground))", outline: "none", textAlign: "left",
              border: checked ? (isCorrect ? "2px solid #22c55e" : "2px solid #ef4444") : `2px solid ${primary}40`,
            }}
          />
        )}

        {ex.type === "reorder" && (
          <div style={{ marginTop: 16 }}>
            {/* منطقة الترتيب */}
            <div style={{ minHeight: 56, background: "hsl(var(--card))", border: `2px dashed ${primary}40`, borderRadius: 14, padding: "12px", marginBottom: 14, display: "flex", flexWrap: "wrap", gap: 8, direction: "ltr" }}>
              {reordered.map((w, i) => (
                <button key={i} onClick={() => !checked && setReordered(r => r.filter((_, j) => j !== i))}
                  style={{ padding: "8px 14px", borderRadius: 10, background: primary, color: "#fff", border: "none", fontSize: 16, fontWeight: 700, cursor: "pointer" }}>
                  {w}
                </button>
              ))}
            </div>
            {/* بنك الكلمات */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, direction: "ltr" }}>
              {shuffledWords.map((w, i) => {
                const used = reordered.filter(x => x === w).length >= shuffledWords.filter(x => x === w).length;
                const usedCount = reordered.filter(x => x === w).length;
                const availCount = shuffledWords.filter(x => x === w).length;
                return (
                  <button key={i} onClick={() => !checked && usedCount < availCount && setReordered(r => [...r, w])}
                    disabled={checked || usedCount >= availCount}
                    style={{ padding: "10px 16px", borderRadius: 12, background: "hsl(var(--muted))", color: "hsl(var(--foreground))", border: "1.5px solid hsl(var(--border))", fontSize: 16, fontWeight: 700, cursor: "pointer", opacity: usedCount >= availCount ? 0.3 : 1 }}>
                    {w}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        </div>
      </div>

      {/* ── المنطقة السفلية الثابتة: التصحيح + الأزرار ── */}
      <div style={{ flexShrink: 0 }}>
      {/* ── التصحيح الذكي (بعد الإجابة) ── */}
      <AnimatePresence>
        {checked && (
          <motion.div initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            style={{
              borderRadius: 18, padding: "12px 14px", marginTop: 10, direction: "rtl",
              maxHeight: "34vh", overflowY: "auto",
              background: isCorrect ? "#22c55e17" : "#ef444417",
              border: isCorrect ? "1.5px solid #22c55e55" : "1.5px solid #ef444455",
            }}>
            {/* رأس الرد: البومة + عبارة متغيّرة + سلسلة الإجابات */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <Owl mood={isCorrect ? (streak + 1 >= 3 ? "cheer" : "clap") : "think"} size={58} bounce />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 17, fontWeight: 900, color: isCorrect ? "#16a34a" : "#dc2626" }}>
                  {wasClose ? "صحيح! انتبه للإملاء" : isCorrect ? praise : encourage}
                </div>
                {isCorrect && !wasClose && streak + 1 >= 3 && (
                  <StreakChip count={streak + 1} />
                )}
              </div>
            </div>
            {/* خطأ إملائي بسيط — علّمه الكتابة الصحيحة بلطف */}
            {wasClose && (
              <div style={{ fontSize: 14, color: "hsl(var(--foreground))", marginBottom: 8, direction: "ltr", textAlign: "left", background: "#f59e0b15", borderRadius: 10, padding: "10px 12px" }}>
                القاعدة صحيحة! الكتابة الصحيحة: <span style={{ fontWeight: 800, color: "#16a34a" }}>{ex.answer}</span>
              </div>
            )}
            {!isCorrect && (ex.pics ? (
              <div style={{ fontSize: 14, color: "hsl(var(--foreground))", marginBottom: 8, direction: "rtl" }}>
                الصورة الصحيحة هي المحدّدة <span style={{ fontWeight: 800, color: "#16a34a" }}>بالأخضر</span>
              </div>
            ) : (
              <div style={{ fontSize: 14, color: "hsl(var(--foreground))", marginBottom: 8, direction: "ltr", textAlign: "left" }}>
                الإجابة الصحيحة: <span style={{ fontWeight: 800, color: "#16a34a" }}>{ex.answer}</span>
              </div>
            ))}
            {/* شرح الخطأ الشائع (إن وقع فيه) */}
            {hitCommonMistake && ex.commonMistake && (
              <div style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 13.5, color: "hsl(var(--foreground))", lineHeight: 1.7, background: "hsl(var(--card) / 0.5)", borderRadius: 10, padding: "10px 12px", marginBottom: 8 }}>
                <FeatureTile name="tip" size={24} color={FEATURE_COLORS.gold[0]} dark={FEATURE_COLORS.gold[1]} radius={8} /><span>{ex.commonMistake.why}</span>
              </div>
            )}
            {/* الشرح العام */}
            <div style={{ fontSize: 14, color: "hsl(var(--foreground))", lineHeight: 1.7 }}>
              {ex.explanation}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* زر التحقّق / التالي */}
      <div style={{ marginTop: keyboardOpen ? 8 : 14 }}>
        {!checked ? (
          <motion.button onClick={check} disabled={!canCheck} whileTap={canCheck ? { y: 3 } : undefined}
            // يمنع إغلاق الكيبورد قبل الضغط فلا تتحرّك الأزرار تحت إصبع المتعلّم
            onMouseDown={e => { if (isTyping) e.preventDefault(); }}
            style={{
              width: "100%", padding: keyboardOpen ? "13px" : "16px", borderRadius: 16, border: "none", fontWeight: 800, fontSize: 17,
              background: canCheck ? primary : "hsl(var(--muted))",
              color: canCheck ? "#fff" : "hsl(var(--muted-foreground))",
              cursor: canCheck ? "pointer" : "default",
              boxShadow: canCheck ? `0 4px 0 ${primary}99` : "none",
            }}>
            تحقّق
          </motion.button>
        ) : (
          <motion.button onClick={() => onNext(isCorrect)} whileTap={{ y: 3 }}
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
            style={{ width: "100%", padding: "16px", borderRadius: 16, background: isCorrect ? "#22c55e" : primary, color: "#fff", border: "none", fontWeight: 800, fontSize: 17, cursor: "pointer", boxShadow: `0 4px 0 ${isCorrect ? "#15803d" : primary + "99"}` }}>
            {idx >= total - 1 ? "إنهاء ←" : "التالي ←"}
          </motion.button>
        )}
      </div>
      </div>
    </div>
  );
}
