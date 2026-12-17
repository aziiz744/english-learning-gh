import type { GeneratorBank } from "../generator";

// ════════════════════════════════════════════════════════════════
//  بنك كلمات درس "to be" — فاعلون + صفات/أسماء
//  8 فاعلين × 20 كلمة = مئات الجمل الممكنة
// ════════════════════════════════════════════════════════════════

export const toBeBank: GeneratorBank = {
  subjects: [
    { en: "I", ar: "أنا", be: "am" },
    { en: "You", ar: "أنت", be: "are" },
    { en: "He", ar: "هو", be: "is", gender: "m" },
    { en: "She", ar: "هي", be: "is", gender: "f" },
    { en: "It", ar: "إنه", be: "is" },
    { en: "We", ar: "نحن", be: "are", plural: true },
    { en: "They", ar: "هم", be: "are", plural: true },
    { en: "The boy", ar: "الولد", be: "is", gender: "m" },
    { en: "The girls", ar: "البنات", be: "are", plural: true },
    { en: "My friend", ar: "صديقي", be: "is" },
  ],
  adjectives: [
    // صفات
    { en: "happy", ar: "سعيد" },
    { en: "sad", ar: "حزين" },
    { en: "tired", ar: "متعب" },
    { en: "tall", ar: "طويل" },
    { en: "short", ar: "قصير" },
    { en: "smart", ar: "ذكي" },
    { en: "busy", ar: "مشغول" },
    { en: "hungry", ar: "جائع" },
    { en: "young", ar: "صغير السن" },
    { en: "ready", ar: "جاهز" },
    { en: "kind", ar: "لطيف" },
    { en: "strong", ar: "قوي" },
    { en: "beautiful", ar: "جميل" },
    { en: "angry", ar: "غاضب" },
    { en: "cold", ar: "بارد" },
    // أسماء (تحتاج a)
    { en: "teacher", ar: "معلّم", needsArticle: true },
    { en: "student", ar: "طالب", needsArticle: true },
    { en: "doctor", ar: "طبيب", needsArticle: true },
    { en: "nurse", ar: "ممرّض", needsArticle: true },
    { en: "engineer", ar: "مهندس", needsArticle: true },
  ],
};
