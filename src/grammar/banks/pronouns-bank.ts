import type { GeneratorBank } from "../generator";
import { toBeBank } from "./to-be-bank";

// ════════════════════════════════════════════════════════════════
//  بنك قاعدة "الضمائر الشخصية"
//  = بنك to be (المراجعة طبيعية: القاعدة الثانية مبنية على الأولى)
//  + أشخاص وأشياء أكثر + فاعلون مركّبون (Ahmed and I → We)
//
//  ملاحظة عربية: الفاعل المركّب من اثنين مثنّى في العربي (هما طبيبان)،
//  والبنك لا يحوي صيغ المثنّى، لذا نكتفي معه بالأماكن التي لا تتغيّر:
//  «أحمد وسارة في المدرسة. هما في الفصل.»
// ════════════════════════════════════════════════════════════════

export const pronounsBank: GeneratorBank = {
  ...toBeBank,
  subjects: [
    ...toBeBank.subjects,
    // أشخاص إضافيون
    { en: "Khalid", ar: "خالد", be: "is", agree: "m", kind: "person" },
    { en: "Noura", ar: "نورة", be: "is", agree: "f", kind: "person" },
    { en: "My grandmother", ar: "جدّتي", be: "is", agree: "f", kind: "person", nouns: [] },
    { en: "My uncle", ar: "عمّي", be: "is", agree: "m", kind: "person" },
    { en: "The boys", ar: "الأولاد", be: "are", agree: "mp", kind: "person", plural: true, nouns: ["student", "friend"] },
    // أشياء وحيوانات إضافية (مفرد وجمع غير عاقل)
    { en: "The phone", ar: "الهاتف", be: "is", agree: "m", kind: "thing", placeable: true, adj: ["new", "small", "clean", "heavy"] },
    { en: "The cars", ar: "السيارات", be: "are", agree: "f", kind: "thing", plural: true, adj: ["new", "big", "small", "clean", "ready"] },
    { en: "The cups", ar: "الأكواب", be: "are", agree: "f", kind: "thing", plural: true, placeable: true, adj: ["hot", "cold", "clean", "small", "big", "new"] },
    { en: "The birds", ar: "الطيور", be: "are", agree: "f", kind: "animal", plural: true, places: ["in the garden"] },
    // فاعلون مركّبون
    { en: "Ahmed and I", ar: "أنا وأحمد", be: "are", agree: "mp", kind: "person", plural: true, compound: "we", onlyPlaces: true, arPron: "نحن" },
    { en: "Sara and I", ar: "أنا وسارة", be: "are", agree: "mp", kind: "person", plural: true, compound: "we", onlyPlaces: true, arPron: "نحن" },
    { en: "You and Ahmed", ar: "أنت وأحمد", be: "are", agree: "mp", kind: "person", plural: true, compound: "you", onlyPlaces: true, arPron: "أنتما" },
    { en: "Ahmed and Sara", ar: "أحمد وسارة", be: "are", agree: "mp", kind: "person", plural: true, compound: "they", onlyPlaces: true, arPron: "هما" },
    { en: "My mother and my sister", ar: "أمي وأختي", be: "are", agree: "fp", kind: "person", plural: true, compound: "they", onlyPlaces: true, arPron: "هما" },
    { en: "My father and my brother", ar: "أبي وأخي", be: "are", agree: "mp", kind: "person", plural: true, compound: "they", onlyPlaces: true, arPron: "هما" },
  ],
};
