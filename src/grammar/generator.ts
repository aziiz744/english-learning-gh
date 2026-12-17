import type { GrammarExercise } from "./types";

// ════════════════════════════════════════════════════════════════
//  مولّد الجمل — ينشئ تمارين متنوّعة بلا نهاية من قوالب + بنوك كلمات
//  بدون AI — ذكاء برمجي: قالب واحد × عشرات الكلمات = مئات الجمل
// ════════════════════════════════════════════════════════════════

export interface SubjectWord {
  en: string;           // الفاعل بالإنجليزي (I, She, They...)
  ar: string;           // بالعربي
  be: "am" | "is" | "are"; // صورة to be المناسبة
  plural?: boolean;     // هل الفاعل جمع (they, we, the girls...)
  gender?: "m" | "f";   // جنس الفاعل (للصفات المؤنّثة في العربي)
}

export interface AdjWord {
  en: string;           // الصفة/الكلمة
  ar: string;
  needsArticle?: boolean; // هل تحتاج a/an قبلها (للأسماء)
}

export interface GeneratorBank {
  subjects: SubjectWord[];
  adjectives: AdjWord[];  // صفات أو أسماء
}

// خلط واختيار عشوائي
function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// جمع الاسم الإنجليزي (بسيط: أضف s، أو es لبعض النهايات)
function pluralize(noun: string): string {
  if (/(s|sh|ch|x|z)$/.test(noun)) return noun + "es";
  if (/[^aeiou]y$/.test(noun)) return noun.slice(0, -1) + "ies";
  return noun + "s";
}

// يبني الجزء بعد to be بشكل نحوي صحيح (يراعي الجمع والأسماء)
function buildPredicate(subj: SubjectWord, adj: AdjWord): { en: string; ar: string } {
  if (adj.needsArticle) {
    // اسم: مع الجمع → جمع بدون a، مع المفرد → a + اسم
    if (subj.plural) {
      return { en: pluralize(adj.en), ar: adj.ar };
    }
    // a أو an حسب حرف العلّة
    const article = /^[aeiou]/i.test(adj.en) ? "an" : "a";
    return { en: `${article} ${adj.en}`, ar: adj.ar };
  }
  // صفة: ثابتة، لكن نراعي التأنيث في العربي
  const arFem = subj.gender === "f" ? feminize(adj.ar) : adj.ar;
  return { en: adj.en, ar: arFem };
}

// تأنيث الصفة العربية (بسيط: أضف ة إن لم تكن منتهية بها)
function feminize(adj: string): string {
  if (adj.endsWith("ة") || adj.endsWith("ه")) return adj;
  if (adj.includes(" ")) return adj; // عبارة مركّبة — اتركها
  return adj + "ة";
}

function pickDistinct<T>(arr: T[], n: number): T[] {
  const copy = [...arr];
  const out: T[] = [];
  for (let i = 0; i < n && copy.length; i++) {
    const idx = Math.floor(Math.random() * copy.length);
    out.push(copy.splice(idx, 1)[0]);
  }
  return out;
}

// ── مولّد تمرين "اختر صورة to be الصحيحة" ──
export function genChooseBe(bank: GeneratorBank): GrammarExercise {
  const subj = pick(bank.subjects);
  const adj = pick(bank.adjectives);
  const pred = buildPredicate(subj, adj);
  const sentence = `${subj.en} ___ ${pred.en}.`;
  const arabic = `${subj.ar} ${pred.ar}.`;

  const options = ["am", "is", "are"];
  const wrongBe = subj.be === "are" ? "is" : subj.be === "is" ? "are" : "is";

  return {
    type: "choose",
    question: "اختر الصورة الصحيحة من فعل to be",
    sentence,
    arabic,
    options,
    answer: subj.be,
    explanation: `مع \"${subj.en}\" نستخدم \"${subj.be}\".`,
    commonMistake: {
      wrong: wrongBe,
      why: subj.be === "are"
        ? `\"${subj.en}\" جمع، فيأخذ are وليس ${wrongBe}.`
        : subj.be === "am"
        ? `\"am\" فقط مع I.`
        : `\"${subj.en}\" مفرد، فيأخذ is وليس are.`,
    },
    vocab: { en: adj.en, ar: adj.ar },
  };
}

// ── مولّد تمرين "رتّب الكلمات" ──
export function genReorder(bank: GeneratorBank): GrammarExercise {
  const subj = pick(bank.subjects);
  const adj = pick(bank.adjectives);
  const pred = buildPredicate(subj, adj);
  const answer = `${subj.en} ${subj.be} ${pred.en}.`;
  const words = answer.replace(".", "").split(" ");

  return {
    type: "reorder",
    question: "رتّب الكلمات لتكوين جملة صحيحة",
    arabic: `${subj.ar} ${pred.ar}.`,
    words,
    answer,
    explanation: `الترتيب: الفاعل (${subj.en}) + فعل to be (${subj.be}) + بقية الجملة.`,
    vocab: { en: adj.en, ar: adj.ar },
  };
}

// ── مولّد تمرين "اكتب صورة to be" ──
export function genFillBe(bank: GeneratorBank): GrammarExercise {
  const subj = pick(bank.subjects);
  const adj = pick(bank.adjectives);
  const pred = buildPredicate(subj, adj);
  return {
    type: "fill",
    question: "اكتب الصورة الصحيحة من to be",
    sentence: `${subj.en} ___ ${pred.en}.`,
    arabic: `${subj.ar} ${pred.ar}.`,
    answer: subj.be,
    explanation: `مع \"${subj.en}\" نستخدم \"${subj.be}\".`,
    vocab: { en: adj.en, ar: adj.ar },
  };
}

// ── مولّد تمرين "ترجم للإنجليزية" ──
export function genTranslate(bank: GeneratorBank): GrammarExercise {
  const subj = pick(bank.subjects);
  const adj = pick(bank.adjectives);
  const pred = buildPredicate(subj, adj);
  const answer = `${subj.en} ${subj.be} ${pred.en}.`;
  return {
    type: "translate",
    question: "ترجم للإنجليزية",
    arabic: `${subj.ar} ${pred.ar}.`,
    answer,
    explanation: `${subj.en} + ${subj.be} + بقية الجملة.`,
    vocab: { en: adj.en, ar: adj.ar },
  };
}

// ── مولّد تمرين "صحّح الخطأ" ──
export function genCorrect(bank: GeneratorBank): GrammarExercise {
  const subj = pick(bank.subjects.filter(s => s.be !== "am")); // تجنّب I لوضوح الخطأ
  const adj = pick(bank.adjectives);
  const pred = buildPredicate(subj, adj);
  const wrongBe = subj.be === "are" ? "is" : "are";
  const wrong = `${subj.en} ${wrongBe} ${pred.en}.`;
  const answer = `${subj.en} ${subj.be} ${pred.en}.`;
  return {
    type: "correct",
    question: "صحّح الخطأ في هذه الجملة",
    sentence: wrong,
    arabic: `${subj.ar} ${pred.ar}.`,
    answer,
    explanation: `\"${subj.en}\" يأخذ \"${subj.be}\" وليس \"${wrongBe}\".`,
    commonMistake: {
      wrong,
      why: `${subj.be === "are" ? `${subj.en} جمع فيأخذ are` : `${subj.en} مفرد فيأخذ is`}.`,
    },
    vocab: { en: adj.en, ar: adj.ar },
  };
}

// ── ولّد مجموعة تمارين متنوّعة (عدد محدّد) ──
export function generateExercises(bank: GeneratorBank, count: number): GrammarExercise[] {
  const generators = [genChooseBe, genChooseBe, genFillBe, genReorder, genTranslate, genCorrect];
  const out: GrammarExercise[] = [];
  const seen = new Set<string>();

  let attempts = 0;
  while (out.length < count && attempts < count * 5) {
    attempts++;
    const gen = pick(generators);
    const ex = gen(bank);
    // تجنّب التكرار الفوري لنفس الجملة
    const key = `${ex.type}:${ex.answer}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(ex);
  }
  return out;
}
