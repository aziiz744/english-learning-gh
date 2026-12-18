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
  // مفاتيح الجمل الأساسية (فاعل|خبر) — تمنع ظهور نفس الجملة بتمرينين في الجولة نفسها
  coreKeys?: string[];
  // معلومات للمدرّب (البومة) حتى تفهم نوع الخطأ بدقّة — تُملأ في القواعد التي تحتاجها
  meta?: {
    topic?: "pronouns";
    pron?: string;                 // الضمير الصحيح (He / She / It / We / You / They / I)
    kind?: "person" | "thing" | "animal";
    plural?: boolean;
    compound?: "we" | "you" | "they";
    err?: "double" | "drop" | "wrong"; // نوع الخطأ المعروض في "صحّح الخطأ"
  };
}

// مرحلة داخل القاعدة: تركيز محدّد + أنواع تمارين محدّدة + شرط اجتياز
export type GenName =
  | "chooseBe" | "chooseSubject" | "judge" | "fill" | "correct" | "reorder" | "translate"      // to be
  | "pronContext" | "pronArabic" | "pronJudge" | "pronFill" | "pronCorrect" | "pronReorder" | "pronTranslate"; // الضمائر
export interface GrammarStage {
  id: number;              // 1..4
  title: string;           // اسم المرحلة
  subtitle: string;        // ماذا تتعلّم فيها
  icon: string;            // رمز المرحلة
  gens: GenName[];         // أنواع التمارين (تتكرّر بالتناوب)
  // نطاق الفاعلين: الضمائر الستة / الناس فقط / كل المفردات بلا مركّبات / الكل
  subjects: "pronouns" | "people" | "singles" | "all";
  fixedCount?: number;     // كم تمريناً من تمارين الدرس الأساسية يُضاف
  count?: number;          // عدد أسئلة المرحلة (افتراضي 10)
}

// شرط اجتياز أي مرحلة ونجومها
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
  freeGens?: GenName[];     // خليط التدريب الحر لهذه القاعدة
}
