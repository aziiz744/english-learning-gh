import type { GeneratorBank } from "../generator";

// ════════════════════════════════════════════════════════════════
//  بنك كلمات درس "to be"
//  كل كلمة عربية مكتوبة بصيغها كاملة (مذكّر/مؤنّث/جمع مذكّر/جمع مؤنّث)
//  حتى تكون الترجمة صحيحة نحوياً دائماً:
//    البنات طالبات • هم أطباء • الحقائب ثقيلة (جمع غير العاقل = مؤنّث مفرد)
//  22 فاعلاً × (24 صفة + 10 مهن + 8 أماكن) × 7 أنواع تمارين = آلاف الجمل
// ════════════════════════════════════════════════════════════════

export const toBeBank: GeneratorBank = {
  subjects: [
    // ضمائر
    { en: "I", ar: "أنا", be: "am", agree: "m", kind: "person" },
    { en: "You", ar: "أنت", be: "are", agree: "m", kind: "person" },
    { en: "He", ar: "هو", be: "is", agree: "m", kind: "person" },
    { en: "She", ar: "هي", be: "is", agree: "f", kind: "person" },
    { en: "We", ar: "نحن", be: "are", agree: "mp", kind: "person", plural: true },
    { en: "They", ar: "هم", be: "are", agree: "mp", kind: "person", plural: true },
    // أشخاص
    { en: "Ahmed", ar: "أحمد", be: "is", agree: "m", kind: "person" },
    { en: "Sara", ar: "سارة", be: "is", agree: "f", kind: "person" },
    { en: "My mother", ar: "أمي", be: "is", agree: "f", kind: "person" },
    { en: "My father", ar: "أبي", be: "is", agree: "m", kind: "person" },
    { en: "My brother", ar: "أخي", be: "is", agree: "m", kind: "person" },
    { en: "My sister", ar: "أختي", be: "is", agree: "f", kind: "person" },
    { en: "The teacher", ar: "المعلّم", be: "is", agree: "m", kind: "person", nouns: [] }, // لا "المعلّم طيّار"
    { en: "My friends", ar: "أصدقائي", be: "are", agree: "mp", kind: "person", plural: true },
    { en: "The students", ar: "الطلاب", be: "are", agree: "mp", kind: "person", plural: true },
    { en: "The girls", ar: "البنات", be: "are", agree: "fp", kind: "person", plural: true },
    { en: "The children", ar: "الأطفال", be: "are", agree: "mp", kind: "person", plural: true, nouns: ["student", "friend"] },
    // أشياء
    { en: "The room", ar: "الغرفة", be: "is", agree: "f", kind: "thing", adj: ["big", "small", "clean", "new", "quiet", "hot", "cold"] },
    { en: "The car", ar: "السيارة", be: "is", agree: "f", kind: "thing", adj: ["new", "big", "small", "clean", "ready", "hot"] },
    { en: "The book", ar: "الكتاب", be: "is", agree: "m", kind: "thing", placeable: true, adj: ["new", "big", "small", "heavy"] },
    { en: "The coffee", ar: "القهوة", be: "is", agree: "f", kind: "thing", adj: ["hot", "cold", "ready"] },
    { en: "The weather", ar: "الجو", be: "is", agree: "m", kind: "thing", adj: ["hot", "cold"] },
    { en: "The bags", ar: "الحقائب", be: "are", agree: "f", kind: "thing", plural: true, placeable: true, adj: ["heavy", "big", "small", "new", "clean", "ready"] },
    // حيوانات
    { en: "The cat", ar: "القطة", be: "is", agree: "f", kind: "animal", places: ["at home", "in the garden", "in the kitchen", "in the car"] },
    { en: "The dog", ar: "الكلب", be: "is", agree: "m", kind: "animal", places: ["at home", "in the garden", "in the car"] },
  ],

  // صفات: الصيغ العربية [مذكّر، مؤنّث، جمع مذكّر، جمع مؤنّث] + لمن تصلح
  adjectives: [
    { en: "happy", ar: ["سعيد", "سعيدة", "سعداء", "سعيدات"], for: ["person", "animal"] },
    { en: "sad", ar: ["حزين", "حزينة", "حزينون", "حزينات"], for: ["person", "animal"] },
    { en: "tired", ar: ["متعب", "متعبة", "متعبون", "متعبات"], for: ["person", "animal"] },
    { en: "hungry", ar: ["جائع", "جائعة", "جائعون", "جائعات"], for: ["person", "animal"] },
    { en: "busy", ar: ["مشغول", "مشغولة", "مشغولون", "مشغولات"], for: ["person"] },
    { en: "smart", ar: ["ذكي", "ذكية", "أذكياء", "ذكيات"], for: ["person", "animal"] },
    { en: "kind", ar: ["لطيف", "لطيفة", "لطفاء", "لطيفات"], for: ["person"] },
    { en: "strong", ar: ["قوي", "قوية", "أقوياء", "قويات"], for: ["person", "animal"] },
    { en: "angry", ar: ["غاضب", "غاضبة", "غاضبون", "غاضبات"], for: ["person", "animal"] },
    { en: "tall", ar: ["طويل", "طويلة", "طوال", "طويلات"], for: ["person"] },
    { en: "ready", ar: ["جاهز", "جاهزة", "جاهزون", "جاهزات"], for: ["person", "thing"] },
    { en: "late", ar: ["متأخر", "متأخرة", "متأخرون", "متأخرات"], for: ["person"] },
    { en: "sick", ar: ["مريض", "مريضة", "مرضى", "مريضات"], for: ["person", "animal"] },
    { en: "friendly", ar: ["ودود", "ودودة", "ودودون", "ودودات"], for: ["person", "animal"] },
    { en: "funny", ar: ["مضحك", "مضحكة", "مضحكون", "مضحكات"], for: ["person", "animal"] },
    { en: "quiet", ar: ["هادئ", "هادئة", "هادئون", "هادئات"], for: ["person", "animal", "thing"] },
    { en: "famous", ar: ["مشهور", "مشهورة", "مشهورون", "مشهورات"], for: ["person"] },
    { en: "hot", ar: ["حار", "حارة", "حارة", "حارة"], for: ["thing"] },
    { en: "cold", ar: ["بارد", "باردة", "باردة", "باردة"], for: ["thing"] },
    { en: "big", ar: ["كبير", "كبيرة", "كبيرة", "كبيرة"], for: ["thing", "animal"] },
    { en: "small", ar: ["صغير", "صغيرة", "صغيرة", "صغيرة"], for: ["thing", "animal"] },
    { en: "new", ar: ["جديد", "جديدة", "جديدة", "جديدة"], for: ["thing"] },
    { en: "clean", ar: ["نظيف", "نظيفة", "نظيفة", "نظيفة"], for: ["thing", "animal"] },
    { en: "heavy", ar: ["ثقيل", "ثقيلة", "ثقيلة", "ثقيلة"], for: ["thing"] },
  ],

  // مهن وأسماء أشخاص: مفرد/جمع إنجليزي + الصيغ العربية الأربع
  nouns: [
    { en: "teacher", enPl: "teachers", ar: ["معلّم", "معلّمة", "معلّمون", "معلّمات"] },
    { en: "student", enPl: "students", ar: ["طالب", "طالبة", "طلاب", "طالبات"] },
    { en: "doctor", enPl: "doctors", ar: ["طبيب", "طبيبة", "أطباء", "طبيبات"] },
    { en: "nurse", enPl: "nurses", ar: ["ممرّض", "ممرّضة", "ممرّضون", "ممرّضات"] },
    { en: "engineer", enPl: "engineers", ar: ["مهندس", "مهندسة", "مهندسون", "مهندسات"] },
    { en: "pilot", enPl: "pilots", ar: ["طيّار", "طيّارة", "طيّارون", "طيّارات"] },
    { en: "farmer", enPl: "farmers", ar: ["مزارع", "مزارعة", "مزارعون", "مزارعات"] },
    { en: "artist", enPl: "artists", ar: ["فنان", "فنانة", "فنانون", "فنانات"] },
    { en: "driver", enPl: "drivers", ar: ["سائق", "سائقة", "سائقون", "سائقات"] },
    { en: "friend", enPl: "friends", ar: ["صديق", "صديقة", "أصدقاء", "صديقات"], pluralOnly: true }, // "We are friends" طبيعية، "I am a friend" لا
  ],

  // أماكن: لا تتغيّر مع الفاعل (تصلح للأشخاص والحيوانات والأشياء المتنقّلة)
  places: [
    { en: "at home", ar: "في البيت" },
    { en: "at school", ar: "في المدرسة" },
    { en: "at work", ar: "في العمل" },
    { en: "in the kitchen", ar: "في المطبخ" },
    { en: "in the garden", ar: "في الحديقة" },
    { en: "in the classroom", ar: "في الفصل" },
    { en: "in Riyadh", ar: "في الرياض" },
    { en: "in the car", ar: "في السيارة" },
  ],
};
