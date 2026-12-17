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
}
