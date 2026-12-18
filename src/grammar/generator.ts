import type { GrammarExercise, GrammarStage, GenName } from "./types";

// ════════════════════════════════════════════════════════════════
//  مولّد الجمل — تمارين متنوّعة بلا نهاية من بنك كلمات + قواعد توافق
//  بدون AI: كل جملة تُبنى بقواعد صارمة فتكون صحيحة إنجليزياً وعربياً.
//  • الترجمة العربية تراعي التذكير والتأنيث والجمع (وجمع غير العاقل)
//  • لا يجمع ما لا يُعقل (القهوة لا تكون "معلّمة"، والجوّ لا يكون "في المطبخ")
//  • يتذكّر الجمل التي ظهرت مؤخراً (حتى بين الجلسات) ويتجنّبها
// ════════════════════════════════════════════════════════════════

import { pick, shuffle, makeSentence, full, arabicOf, type GeneratorBank, type SubjectWord } from "./gen-core";
import { PRONOUN_GENS } from "./gen-pronouns";
export type { Kind, Agree, SubjectWord, AdjWord, NounWord, PlaceWord, GeneratorBank } from "./gen-core";

// سبب اختيار am/is/are بلغة واضحة للعربي
function whyBe(subj: SubjectWord): string {
  if (subj.be === "am") return `"am" تأتي مع I فقط.`;
  if (subj.en === "You") return `"You" تأخذ are دائماً — حتى لو كنت تخاطب شخصاً واحداً.`;
  if (subj.be === "are") return `"${subj.en}" جمع، والجمع يأخذ are.`;
  return `"${subj.en}" مفرد (هو/هي)، والمفرد يأخذ is.`;
}
function wrongBeFor(subj: SubjectWord): "am" | "is" | "are" {
  return subj.be === "are" ? "is" : subj.be === "is" ? "are" : "is";
}

// ═════════ أنواع التمارين ═════════

// 1) اختر am / is / are
function genChooseBe(bank: GeneratorBank): GrammarExercise | null {
  const s = makeSentence(bank); if (!s) return null;
  return {
    type: "choose", difficulty: 1,
    question: "اختر الصورة الصحيحة من فعل to be",
    sentence: `${s.subj.en} ___ ${s.predEn}.`,
    arabic: arabicOf(s),
    options: ["am", "is", "are"],
    answer: s.subj.be,
    explanation: whyBe(s.subj),
    commonMistake: { wrong: wrongBeFor(s.subj), why: whyBe(s.subj) },
    vocab: s.vocab,
  };
}

// 2) اختر الفاعل المناسب للفعل (عكس الاتجاه — يثبّت القاعدة من الجهتين)
function genChooseSubject(bank: GeneratorBank): GrammarExercise | null {
  const s = makeSentence(bank); if (!s) return null;
  // خياران آخران من فاعلين بصور مختلفة ومن نفس النوع (حتى تبقى الجملة منطقية)
  const others = (["am", "is", "are"] as const).filter(b => b !== s.subj.be).map(b =>
    pick(bank.subjects.filter(x => x.be === b && (b === "am" || x.kind === s.subj.kind || x.kind === "person"))));
  if (others.some(o => !o)) return null;
  // في بداية الجملة نكتب الفاعل كما هو (I / Ahmed / The cat...)
  const options = shuffle([s.subj.en, ...others.map(o => o.en)]);
  if (new Set(options).size < 3) return null;
  return {
    type: "choose", difficulty: 2,
    question: `اختر الفاعل المناسب لـ "${s.subj.be}"`,
    sentence: `___ ${s.subj.be} ${s.predEn}.`,
    arabic: arabicOf(s),
    options,
    answer: s.subj.en,
    explanation: whyBe(s.subj),
    vocab: s.vocab,
  };
}

// 3) صحيحة أم خاطئة؟
function genJudge(bank: GeneratorBank): GrammarExercise | null {
  const s = makeSentence(bank); if (!s) return null;
  const isRight = Math.random() < 0.5;
  const shown = isRight ? full(s) : full(s, wrongBeFor(s.subj));
  return {
    type: "choose", difficulty: 2,
    question: "هل هذه الجملة صحيحة؟",
    sentence: shown,
    arabic: arabicOf(s),
    options: ["صحيحة ✓", "خاطئة ✗"],
    answer: isRight ? "صحيحة ✓" : "خاطئة ✗",
    explanation: isRight ? `صحيحة: ${whyBe(s.subj)}` : `خاطئة — الصحيح: ${full(s)} ${whyBe(s.subj)}`,
    vocab: s.vocab,
  };
}

// 4) اكتب am / is / are
function genFillBe(bank: GeneratorBank): GrammarExercise | null {
  const s = makeSentence(bank); if (!s) return null;
  return {
    type: "fill", difficulty: 3,
    question: "اكتب الصورة الصحيحة من to be",
    sentence: `${s.subj.en} ___ ${s.predEn}.`,
    arabic: arabicOf(s),
    answer: s.subj.be,
    explanation: whyBe(s.subj),
    vocab: s.vocab,
  };
}

// 5) صحّح الخطأ (فعل خاطئ أو محذوف — أشهر خطأ عند العرب)
function genCorrect(bank: GeneratorBank): GrammarExercise | null {
  const s = makeSentence(bank); if (!s) return null;
  const dropVerb = Math.random() < 0.4; // "She a doctor." — نقل حرفي من العربية
  const wrong = dropVerb ? `${s.subj.en} ${s.predEn}.` : full(s, wrongBeFor(s.subj));
  const why = dropVerb
    ? `الإنجليزية لا تقبل جملة بلا فعل — العربية تقول «${arabicOf(s).slice(0, -1)}» لكن الإنجليزية تحتاج ${s.subj.be}.`
    : whyBe(s.subj);
  return {
    type: "correct", difficulty: 4,
    question: "صحّح الخطأ في هذه الجملة",
    sentence: wrong,
    arabic: arabicOf(s),
    answer: full(s),
    explanation: why,
    commonMistake: { wrong, why },
    vocab: s.vocab,
  };
}

// 6) رتّب الكلمات
function genReorder(bank: GeneratorBank): GrammarExercise | null {
  const s = makeSentence(bank); if (!s) return null;
  const answer = full(s);
  return {
    type: "reorder", difficulty: 4,
    question: "رتّب الكلمات لتكوين جملة صحيحة",
    arabic: arabicOf(s),
    words: answer.replace(/\.$/, "").split(" "),
    answer,
    explanation: `الترتيب: الفاعل (${s.subj.en}) + ${s.subj.be} + بقية الجملة.`,
    vocab: s.vocab,
  };
}

// 7) ترجم للإنجليزية
function genTranslate(bank: GeneratorBank): GrammarExercise | null {
  // نستبعد ما له أكثر من ترجمة شائعة (الجو حار = It is hot / The weather is hot)
  const subj = pick(bank.subjects.filter(x => x.en !== "The weather"));
  const s = makeSentence(bank, subj); if (!s) return null;
  return {
    type: "translate", difficulty: 5,
    question: "ترجم للإنجليزية",
    arabic: arabicOf(s),
    answer: full(s),
    explanation: `${s.subj.en} + ${s.subj.be} + ${s.predEn}. ${whyBe(s.subj)}`,
    vocab: s.vocab,
  };
}

// ═════════ ذاكرة ما ظهر مؤخراً (تتجنّب التكرار بين الجلسات) ═════════
const SEEN_KEY = "owlio.seen.v1";
const SEEN_MAX = 400;
function loadSeen(): string[] {
  try { return JSON.parse(localStorage.getItem(SEEN_KEY) || "[]"); } catch { return []; }
}
function saveSeen(list: string[]) {
  try { localStorage.setItem(SEEN_KEY, JSON.stringify(list.slice(-SEEN_MAX))); } catch { /* ignore */ }
}
const keyOf = (ex: GrammarExercise) => `${ex.type}|${ex.question}|${ex.sentence ?? ""}|${ex.answer}`;

// ═════════ توليد مجموعة متنوّعة ═════════
// التوزيع: أسهل في البداية وأصعب في النهاية، بأنواع متعدّدة دائماً
const MIX: ((b: GeneratorBank) => GrammarExercise | null)[] = [
  genChooseBe, genChooseBe, genChooseSubject, genJudge, genFillBe, genFillBe,
  genCorrect, genReorder, genTranslate, genChooseSubject, genJudge, genCorrect,
];

export function generateExercises(bank: GeneratorBank, count: number, gens?: GenName[]): GrammarExercise[] {
  return generateWith(bank, count, gens?.length ? gens.map(g => GENS[g]) : MIX);
}

function generateWith(bank: GeneratorBank, count: number, mix: ((b: GeneratorBank) => GrammarExercise | null)[]): GrammarExercise[] {
  const seen = loadSeen();
  const seenSet = new Set(seen);
  const used = new Set<string>();
  const usedSentences = new Set<string>();   // لا تتكرّر نفس الجملة بنوعين في الجولة نفسها
  const out: GrammarExercise[] = [];
  const gens = shuffle(mix);

  let attempts = 0;
  while (out.length < count && attempts < count * 60) {
    const gen = gens[out.length % gens.length];
    attempts++;
    const ex = gen(bank);
    if (!ex) continue;
    const k = keyOf(ex);
    const sentenceKey = ex.arabic ?? ex.sentence ?? ex.answer; // نفس الجملة الأساسية = نفس الترجمة
    if (used.has(k) || usedSentences.has(sentenceKey)) continue;
    if (ex.coreKeys?.some(c => usedSentences.has(c))) continue;
    // تجنّب ما رآه مؤخراً — ونتساهل فقط إن طالت المحاولات
    if (seenSet.has(k) && attempts < count * 40) continue;
    used.add(k); usedSentences.add(sentenceKey); ex.coreKeys?.forEach(c => usedSentences.add(c));
    out.push(ex);
  }
  saveSeen([...seen, ...out.map(keyOf)]);
  return sortByDifficulty(out);
}

// ترتيب تصاعدي في الصعوبة مع خلط داخل كل مستوى
function sortByDifficulty(list: GrammarExercise[]): GrammarExercise[] {
  const rank = (e: GrammarExercise) => e.difficulty ?? ({ choose: 1, fill: 3, correct: 4, reorder: 4, translate: 5 } as const)[e.type];
  return shuffle(list).sort((a, b) => rank(a) - rank(b));
}

// ═════════ توليد مرحلة ═════════
const GENS = {
  chooseBe: genChooseBe, chooseSubject: genChooseSubject, judge: genJudge,
  fill: genFillBe, correct: genCorrect, reorder: genReorder, translate: genTranslate,
  ...PRONOUN_GENS,
} as Record<GenName, (b: GeneratorBank) => GrammarExercise | null>;
const PRONOUNS = new Set(["I", "You", "He", "She", "We", "They"]);

function scopeBank(bank: GeneratorBank, scope: GrammarStage["subjects"]): GeneratorBank {
  const keep = (f: (s: SubjectWord) => boolean) => ({ ...bank, subjects: bank.subjects.filter(f) });
  switch (scope) {
    case "pronouns": return keep(s => PRONOUNS.has(s.en));
    case "people": return keep(s => s.kind === "person" && !s.compound);
    case "singles": return keep(s => !s.compound);
    default: return bank;
  }
}

export function generateStage(bank: GeneratorBank, stage: GrammarStage, fixed: GrammarExercise[] = []): GrammarExercise[] {
  const count = stage.count ?? 10;
  // نطاق الفاعلين: الضمائر فقط في البداية، ثم كل شيء
  const scoped = scopeBank(bank, stage.subjects);
  const core = shuffle(fixed).slice(0, Math.min(stage.fixedCount ?? 0, fixed.length));
  const mix = stage.gens.map(g => GENS[g]);
  // نولّد زيادة بسيطة ثم نستبعد ما يطابق التمارين الأساسية — فيبقى العدد كاملاً دائماً
  const gen = generateWith(scoped, count - core.length + 3, mix);
  const answers = new Set(core.map(c => c.answer + (c.sentence ?? "")));
  const rest = gen.filter(g => !answers.has(g.answer + (g.sentence ?? ""))).slice(0, count - core.length);
  return sortByDifficulty([...core, ...rest]);
}

// ═════════ جولة الدرس ═════════
// كل محاولة جديدة = تمارين مختلفة: عدد قليل من تمارين الدرس الأساسية
// (مختارة عشوائياً) + تمارين مولّدة جديدة، مرتّبة من الأسهل للأصعب.
export function buildLessonRun(fixed: GrammarExercise[], bank: GeneratorBank, count = 10, fixedCount = 3, gens?: GenName[]): GrammarExercise[] {
  const core = shuffle(fixed).slice(0, Math.min(fixedCount, fixed.length));
  const gen = generateExercises(bank, count - core.length + 3, gens);
  // لا نكرّر جملة أساسية ظهرت بالمولّد
  const answers = new Set(core.map(c => c.answer + (c.sentence ?? "")));
  const rest = gen.filter(g => !answers.has(g.answer + (g.sentence ?? ""))).slice(0, count - core.length);
  return sortByDifficulty([...core, ...rest]);
}
