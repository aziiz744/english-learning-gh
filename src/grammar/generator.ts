import type { GrammarExercise, GrammarStage, GenName } from "./types";

// ════════════════════════════════════════════════════════════════
//  مولّد الجمل — تمارين متنوّعة بلا نهاية من بنك كلمات + قواعد توافق
//  بدون AI: كل جملة تُبنى بقواعد صارمة فتكون صحيحة إنجليزياً وعربياً.
//  • الترجمة العربية تراعي التذكير والتأنيث والجمع (وجمع غير العاقل)
//  • لا يجمع ما لا يُعقل (القهوة لا تكون "معلّمة"، والجوّ لا يكون "في المطبخ")
//  • يتذكّر الجمل التي ظهرت مؤخراً (حتى بين الجلسات) ويتجنّبها
// ════════════════════════════════════════════════════════════════

export type Kind = "person" | "thing" | "animal";
export type Agree = "m" | "f" | "mp" | "fp"; // صيغة التوافق في العربي

export interface SubjectWord {
  en: string;
  ar: string;
  be: "am" | "is" | "are";
  agree: Agree;
  kind: Kind;
  plural?: boolean;
  placeable?: boolean;   // شيء يمكن أن يكون "في مكان"
  adj?: string[];        // صفات مسموحة لهذا الفاعل تحديداً (للأشياء: الجو حار/بارد فقط)
  nouns?: string[];      // أسماء مسموحة (الأطفال: طلاب/أصدقاء — وليسوا ممرّضين)
  places?: string[];     // أماكن مسموحة (القطة في البيت — لا في المدرسة)
}
export interface AdjWord { en: string; ar: [string, string, string, string]; for: Kind[] }
export interface NounWord { en: string; enPl: string; ar: [string, string, string, string]; pluralOnly?: boolean }
export interface PlaceWord { en: string; ar: string }

export interface GeneratorBank {
  subjects: SubjectWord[];
  adjectives: AdjWord[];
  nouns: NounWord[];
  places: PlaceWord[];
}

const AGREE_IDX: Record<Agree, number> = { m: 0, f: 1, mp: 2, fp: 3 };

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── جملة كاملة: فاعل + to be + خبر (صفة / اسم / مكان) ──
interface Sentence {
  subj: SubjectWord;
  predEn: string;
  predAr: string;
  vocab?: { en: string; ar: string };
}

function makeSentence(bank: GeneratorBank, subj = pick(bank.subjects)): Sentence | null {
  const r = Math.random();
  const i = AGREE_IDX[subj.agree];

  // اسم (مهنة/صديق) — للأشخاص فقط
  if (r < 0.34 && subj.kind === "person") {
    const nouns = bank.nouns.filter(n =>
      (!subj.nouns || subj.nouns.includes(n.en)) && (!n.pluralOnly || subj.plural)
      && !subj.en.toLowerCase().includes(n.en));            // "The teacher is a teacher"
    if (!nouns.length) return null;
    const n = pick(nouns);
    const en = subj.plural ? n.enPl : `${/^[aeiou]/i.test(n.en) ? "an" : "a"} ${n.en}`;
    return { subj, predEn: en, predAr: n.ar[i], vocab: { en: n.en, ar: n.ar[0] } };
  }
  // مكان — للأشخاص والحيوانات والأشياء المتنقّلة
  if (r < 0.52 && (subj.kind !== "thing" || subj.placeable)) {
    const places = subj.places ? bank.places.filter(p => subj.places!.includes(p.en)) : bank.places;
    const p = pick(places);
    const last = subj.en.split(" ").pop()!.toLowerCase();
    if (p.en.includes(last)) return null; // "The car is in the car"
    return { subj, predEn: p.en, predAr: p.ar };
  }
  // صفة تناسب نوع الفاعل
  const adjs = bank.adjectives.filter(a => subj.adj ? subj.adj.includes(a.en) : a.for.includes(subj.kind));
  if (!adjs.length) return null;
  const a = pick(adjs);
  return { subj, predEn: a.en, predAr: a.ar[i], vocab: { en: a.en, ar: a.ar[0] } };
}

const full = (s: Sentence, be = s.subj.be) => `${s.subj.en} ${be} ${s.predEn}.`;
const arabicOf = (s: Sentence) => `${s.subj.ar} ${s.predAr}.`;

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

export function generateExercises(bank: GeneratorBank, count: number): GrammarExercise[] {
  return generateWith(bank, count, MIX);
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
    // تجنّب ما رآه مؤخراً — ونتساهل فقط إن طالت المحاولات
    if (seenSet.has(k) && attempts < count * 40) continue;
    used.add(k); usedSentences.add(sentenceKey);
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
const GENS: Record<GenName, (b: GeneratorBank) => GrammarExercise | null> = {
  chooseBe: genChooseBe, chooseSubject: genChooseSubject, judge: genJudge,
  fill: genFillBe, correct: genCorrect, reorder: genReorder, translate: genTranslate,
};
const PRONOUNS = new Set(["I", "You", "He", "She", "We", "They"]);

export function generateStage(bank: GeneratorBank, stage: GrammarStage, fixed: GrammarExercise[] = []): GrammarExercise[] {
  const count = stage.count ?? 10;
  // نطاق الفاعلين: الضمائر فقط في البداية، ثم كل شيء
  const scoped: GeneratorBank = stage.subjects === "pronouns"
    ? { ...bank, subjects: bank.subjects.filter(s => PRONOUNS.has(s.en)) }
    : bank;
  const core = shuffle(fixed).slice(0, Math.min(stage.fixedCount ?? 0, fixed.length));
  const mix = stage.gens.map(g => GENS[g]);
  const gen = generateWith(scoped, count - core.length, mix);
  const answers = new Set(core.map(c => c.answer + (c.sentence ?? "")));
  return sortByDifficulty([...core, ...gen.filter(g => !answers.has(g.answer + (g.sentence ?? "")))]);
}

// ═════════ جولة الدرس ═════════
// كل محاولة جديدة = تمارين مختلفة: عدد قليل من تمارين الدرس الأساسية
// (مختارة عشوائياً) + تمارين مولّدة جديدة، مرتّبة من الأسهل للأصعب.
export function buildLessonRun(fixed: GrammarExercise[], bank: GeneratorBank, count = 10, fixedCount = 3): GrammarExercise[] {
  const core = shuffle(fixed).slice(0, Math.min(fixedCount, fixed.length));
  const gen = generateExercises(bank, count - core.length);
  // لا نكرّر جملة أساسية ظهرت بالمولّد
  const answers = new Set(core.map(c => c.answer + (c.sentence ?? "")));
  const rest = gen.filter(g => !answers.has(g.answer + (g.sentence ?? "")));
  return sortByDifficulty([...core, ...rest]);
}
