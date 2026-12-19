import type { SceneSpec } from "./scene-types";
import type { GeneratorBank } from "./gen-core";

// ════════════════════════════════════════════════════════════════
//  نظام دروس القواعد — بنية البيانات
//  كل قاعدة = شرح مبسّط + أمثلة + تمارين متنوّعة + أخطاء العرب الشائعة
// ════════════════════════════════════════════════════════════════

export type ExerciseType =
  | "choose"        // اختر الإجابة الصحيحة
  | "fill"          // املأ الفراغ (كتابة)
  | "reorder"       // رتّب الكلمات لتكوين جملة
  | "correct"       // صحّح الخطأ في الجملة
  | "translate";    // ترجم من العربي للإنجليزي

export interface GrammarExercise {
  type: ExerciseType;
  origin?: string;         // القاعدة التي جاء منها السؤال (في الدروس المجمّعة: الشامل/المراجعة/تحديد المستوى)
  srsKey?: string;         // المراجعة الذكية: نقطة الضعف التي يراجعها هذا السؤال
  question: string;        // السؤال/التعليمات بالعربي
  sentence?: string;       // الجملة (بها فراغ ___ أو كاملة)
  arabic?: string;         // الترجمة العربية (للسياق)
  options?: string[];      // خيارات (لـ choose)
  answer: string;          // الإجابة الصحيحة
  words?: string[];        // الكلمات (لـ reorder)
  // شرح مخصّص يظهر بعد الإجابة
  explanation: string;     // ليش هذي الإجابة صحيحة
  // شرح الأخطاء الشائعة (للعرب) — يظهر لو اختار الخطأ المتوقّع
  commonMistake?: {
    wrong: string;         // الإجابة الخاطئة المتوقّعة
    why: string;           // ليش غلط (شرح للعربي)
  };
  // كلمة جديدة يكتسبها الطالب من هذا التمرين
  vocab?: { en: string; ar: string };
  // مستوى الصعوبة 1 (أسهل) → 5 (أصعب) — لترتيب الجولة تصاعدياً
  difficulty?: number;
  skill?: string;          // المهارة التي يقيسها السؤال (لتغطية اختبار الإتقان)
  // مفاتيح الجمل الأساسية (فاعل|خبر) — تمنع ظهور نفس الجملة بتمرينين في الجولة نفسها
  coreKeys?: string[];
  // كلمات لا نتساهل في إملائها عند التصحيح (قاعدة الجمع: boxs ≠ boxes)
  strict?: string[];
  // مشهد مرسوم يوضح السؤال (حروف المكان) — الصورة هي الحقيقة اللي يُبنى عليها الجواب
  scene?: SceneSpec;
  // «اختر الصورة الصحيحة»: كل خيار (options) له مشهد
  pics?: Record<string, SceneSpec>;
  // إجابات كتابية بديلة صحيحة أيضاً (The cat is beside the box = next to)
  alts?: string[];
  // الجواب على السؤال (أدوات السؤال): يظهر كفقاعة محادثة تحت السؤال — هو اللي يحدد الأداة الصحيحة
  reply?: string;
  // رسمة توضيحية غير كلمة الدرس (أدوات السؤال: book في «What is this? — It is a book.»)
  art?: { en: string; ar: string };
  // معلومات للمدرّب (البومة) حتى تفهم نوع الخطأ بدقّة — تُملأ في القواعد التي تحتاجها
  meta?: {
    topic?: "pronouns" | "articles" | "plurals" | "possessives" | "demonstratives" | "there-is" | "present-simple" | "third-person-s" | "can" | "prepositions-place" | "question-words";
    art?: string;                  // a / an / none (قاعدة a / an)
    pron?: string;                 // الضمير الصحيح (He / She / It / We / You / They / I)
    kind?: "person" | "thing" | "animal";
    plural?: boolean;
    compound?: "we" | "you" | "they";
    err?: string;                  // نوع الخطأ المعروض في "صحّح الخطأ"
    sing?: string;                 // قاعدة الجمع: المفرد (book)
    form?: string;                 // قاعدة الجمع: نوع الجمع (s / es / y / irr)
    num?: string;                  // قاعدة الجمع: ما قبل الاسم (two / twenty / these / one)
    adj?: string;                  // قاعدة الجمع: الصفة (red) — لا تُجمع
    single?: boolean;              // قاعدة الجمع: الصحيح مفرد (بعد one / a)
    poss?: string;                 // قاعدة الملكية: الكلمة الصحيحة (his / its / he…)
    slot?: number;                 // قاعدة الملكية: موقع الخانة في الجملة (لفهم ما كتبه المتعلّم)
    owner?: string;                // قاعدة الملكية: صاحب الشي (person / self / thing / things / people)
    dem?: string;                  // قاعدة الإشارة: الإشارة الصحيحة (this / that / these / those)
    far?: boolean;                 // قاعدة الإشارة: بعيد؟
    thing?: boolean;               // قاعدة الإشارة: شيء (لا إنسان)؟
    arDem?: string;                // قاعدة الإشارة: الإشارة العربية (هذه / تلك تلخبط المفرد بالجمع)
    agree?: string;                // قاعدة الإشارة: سؤال مطابقة (be / noun)
    neg?: boolean;                 // قاعدة يوجد: جملة نفي (There isn't / aren't)
    verb?: string; vs?: string; ving?: string;   // قاعدة المضارع: الفعل وصيغتاه الخاطئتان (drinks / drinking)
    adv?: string;                  // قاعدة المضارع: كلمة التكرار (always…)
    the?: string;                  // قاعدة المضارع: «the coffee» — خطأ the للعموم
    naive?: string;                // قاعدة s: الكتابة الساذجة الخاطئة (watchs · studys)
    short?: boolean;               // سؤال إجابة مختصرة (Yes, he does)
    prep?: string;                 // قاعدة حروف المكان: الحرف الصحيح (on / in front of…)
    subj?: string;                 // قاعدة الضمائر: الفاعل الأصلي (The cups) — لرسمته
    qw?: string;                   // قاعدة أدوات السؤال: الأداة الصحيحة (What / Where / Who)
    be?: string;                   // قاعدة أدوات السؤال: is / are في السؤال
  };
}

// مرحلة داخل القاعدة: تركيز محدّد + أنواع تمارين محدّدة + شرط اجتياز
export type GenName =
  | "chooseBe" | "chooseSubject" | "judge" | "judgeFix" | "fill" | "correct" | "reorder" | "translate"      // to be
  | "pronContext" | "pronArabic" | "pronJudge" | "pronJudgeFix" | "pronFill" | "pronCorrect" | "pronReorder" | "pronTranslate" // الضمائر
  | `${string}${import("./kit/rule-kit").KitKind}`;   // القواعد المبنية بالقالب: prefix + نوع (artChoose، artFill…)
export interface GrammarStage {
  id: number;              // 1..4
  title: string;           // اسم المرحلة
  subtitle: string;        // ماذا تتعلّم فيها
  icon: import("@/components/feature-icons").FeatureName;   // أيقونة المرحلة (رسمة خاصة)
  gens: GenName[];         // أنواع التمارين (تتكرّر بالتناوب)
  // نطاق الفاعلين: الضمائر الستة / الناس فقط / كل المفردات بلا مركّبات / الكل
  subjects: "pronouns" | "people" | "singles" | "all";
  fixedCount?: number;     // كم تمريناً من تمارين الدرس الأساسية يُضاف
  count?: number;          // عدد أسئلة المرحلة (افتراضي 10)
  maxMistakes?: number;    // الأخطاء المسموحة من أول محاولة (افتراضي 2)
  // اختبار الإتقان: كل أسئلته إنتاج (كتابة/ترتيب) ويغطي كل مهارات القاعدة مرتين على الأقل
  mastery?: boolean;
  // نطاق المرحلة للقواعد المبنية بالقالب (مثل a / an: basic → sound → all) — تفسّره القاعدة نفسها
  scope?: string;
}

// ════════════════════════════════════════════════════════════════
//  شرط الاجتياز = عدد أخطاء مسموح (يُحسب من أول محاولة فقط؛ المراجعة لا تُحتسب)
//  النجوم: بلا أخطاء ★★★ · خطأ واحد ★★ · ضمن المسموح ★
// ════════════════════════════════════════════════════════════════
export const DEFAULT_MAX_MISTAKES = 2;
export function stageOutcome(stage: Pick<GrammarStage, "maxMistakes"> | undefined, correct: number, total: number) {
  const mistakes = Math.max(0, total - correct);
  const max = stage?.maxMistakes ?? DEFAULT_MAX_MISTAKES;
  const passed = total > 0 && mistakes <= max;
  const stars = !passed ? 0 : mistakes === 0 ? 3 : mistakes === 1 ? 2 : 1;
  return { mistakes, max, passed, stars, pct: total ? Math.round((correct / total) * 100) : 0 };
}
export const mistakesLabel = (n: number) => (n === 0 ? "بدون أي خطأ" : n === 1 ? "خطأ واحد" : n === 2 ? "خطآن" : `${n} أخطاء`);

// شرط اجتياز التدريب الحر ونجومه (بالنسبة)
export const PASS_PCT = 80;
export function starsFor(pct: number): number {
  return pct >= 100 ? 3 : pct >= 90 ? 2 : pct >= PASS_PCT ? 1 : 0;
}

export interface GrammarLesson {
  id: string;
  title: string;           // عنوان القاعدة بالعربي
  titleEn: string;         // بالإنجليزي
  emoji: string;
  level: "beginner" | "intermediate" | "advanced";
  order: number;           // ترتيب الدرس في المسار
  hasGenerator?: boolean;  // هل يدعم توليد تمارين متنوّعة (للتدريب الإضافي)
  // الشرح المبسّط (يُعرض قبل التمارين)
  summary: string;         // جملة ملخّصة
  explanation: {
    rule: string;          // القاعدة
    examples: { en: string; ar: string }[]; // أمثلة توضيحية
    tip?: string;          // نصيحة ذهبية
    arabPitfall?: string;  // الفخّ اللي يقع فيه العرب
    // مقارنة مختصرة تُعرض في صفحة الشرح (بدل الفقرات الطويلة)
    contrast?: { wrong: string; right: string; note: string };
  };
  exercises: GrammarExercise[];
  stages?: GrammarStage[];  // مراحل الإتقان (اجتيازها كلها يفتح القاعدة التالية)
  bank?: GeneratorBank;     // بنك الكلمات الخاص بالقاعدة (افتراضي: بنك to be)
  skills?: { id: string; label: string }[];  // مهارات القاعدة — اختبار الإتقان يغطيها كلها
  freeGens?: GenName[];     // خليط التدريب الحر لهذه القاعدة
  // الاختبار الشامل (درس افتراضي يُبنى من القواعد التي تعلّمها المتعلّم)
  isReviewAll?: boolean;
  levelTest?: { levelId: string; passPct: number };  // «اختبار المستوى» للترقية
  // المراجعة الذكية: نقاط الضعف المستحقّة اليوم (key → اسم القاعدة · المهارة)
  smartReview?: { items: { key: string; rule: string; skill: string; box: number }[] };
  // تحديد المستوى: كتلة أسئلة لكل قاعدة بالترتيب، ويتوقّف عند أول قاعدة لا يتقنها
  placement?: { rules: { id: string; title: string; count: number }[]; maxMistakes: number };
  noHearts?: boolean;       // لا تُنقص القلوب (المراجعة الذكية وتحديد المستوى)
  regenerate?: () => GrammarExercise[];
}
