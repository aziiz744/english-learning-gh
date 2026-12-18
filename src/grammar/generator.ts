import type { GrammarExercise, GrammarStage, GenName } from "./types";

// ════════════════════════════════════════════════════════════════
//  مولّد الجمل — تمارين متنوّعة بلا نهاية من بنك كلمات + قواعد توافق
//  بدون AI: كل جملة تُبنى بقواعد صارمة فتكون صحيحة إنجليزياً وعربياً.
//  • الترجمة العربية تراعي التذكير والتأنيث والجمع (وجمع غير العاقل)
//  • لا يجمع ما لا يُعقل (القهوة لا تكون "معلّمة"، والجوّ لا يكون "في المطبخ")
//  • يتذكّر الجمل التي ظهرت مؤخراً (حتى بين الجلسات) ويتجنّبها
// ════════════════════════════════════════════════════════════════

import { pick, shuffle, makeSentence, full, arabicOf, type GeneratorBank, type SubjectWord } from "./gen-core";
import { PRONOUN_GENS, pronSkill, pronOf } from "./gen-pronouns";
import { GEN_REGISTRY } from "./kit/registry";
export type { Kind, Agree, SubjectWord, AdjWord, NounWord, PlaceWord, GeneratorBank } from "./gen-core";

// سبب اختيار am/is/are بلغة واضحة للعربي
function whyBe(subj: SubjectWord): string {
  if (subj.be === "am") return `"am" تأتي مع I فقط.`;
  if (subj.en === "You") return `"You" تأخذ are دائماً — حتى لو كنت تخاطب شخصاً واحداً.`;
  if (subj.be === "are") return `"${subj.en}" جمع، والجمع يأخذ are.`;
  return `"${subj.en}" مفرد (هو/هي)، والمفرد يأخذ is.`;
}
// المهارة التي يقيسها السؤال في قاعدة to be
export function skillToBe(subj: SubjectWord): string {
  if (subj.en === "I") return "am";
  if (["He", "She", "It"].includes(subj.en)) return "is-pron";
  if (["You", "We", "They"].includes(subj.en)) return "are-pron";
  return subj.be === "are" ? "are-noun" : "is-noun";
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
    skill: skillToBe(s.subj),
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
    skill: skillToBe(s.subj),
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
    skill: skillToBe(s.subj),
  };
}

// 3ب) اكتشف الخطأ وصحّحه: لا يكفي أن تقول «خاطئة» — اختر الكلمة الصحيحة
//     (الخيارات: «صحيحة» + صورتا to be الأخريان → التخمين 33٪ فقط ويحتاج معرفة التصحيح)
function genJudgeFix(bank: GeneratorBank): GrammarExercise | null {
  const s = makeSentence(bank); if (!s) return null;
  const isRight = Math.random() < 0.4;
  const shownBe = isRight ? s.subj.be : wrongBeFor(s.subj);
  const fixes = (["am", "is", "are"] as const).filter(b => b !== shownBe);
  return {
    type: "choose", difficulty: 3,
    question: "هل الجملة صحيحة؟ إذا فيها خطأ اختر الكلمة الصحيحة",
    sentence: full(s, shownBe),
    arabic: arabicOf(s),
    options: ["صحيحة ✓", ...fixes],
    answer: isRight ? "صحيحة ✓" : s.subj.be,
    explanation: isRight ? `صحيحة: ${whyBe(s.subj)}` : `فيها خطأ — الصحيح: ${full(s)} ${whyBe(s.subj)}`,
    vocab: s.vocab,
    skill: skillToBe(s.subj),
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
    skill: skillToBe(s.subj),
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
    skill: skillToBe(s.subj),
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
    skill: skillToBe(s.subj),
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
    skill: skillToBe(s.subj),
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
  return generateWith(bank, count, gens?.length ? gens.map(genOf) : MIX);
}

function generateWith(bank: GeneratorBank, count: number, mix: ((b: GeneratorBank) => GrammarExercise | null)[], remember = true): GrammarExercise[] {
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
    if (!ex.skill && ex.meta?.topic === "pronouns") ex.skill = pronSkill(ex.meta);
    const k = keyOf(ex);
    const sentenceKey = ex.arabic ?? ex.sentence ?? ex.answer; // نفس الجملة الأساسية = نفس الترجمة
    if (used.has(k) || usedSentences.has(sentenceKey)) continue;
    if (ex.coreKeys?.some(c => usedSentences.has(c))) continue;
    // تجنّب ما رآه مؤخراً — ونتساهل فقط إن طالت المحاولات
    if (seenSet.has(k) && attempts < count * 40) continue;
    used.add(k); usedSentences.add(sentenceKey); ex.coreKeys?.forEach(c => usedSentences.add(c));
    out.push(ex);
  }
  if (remember) saveSeen([...seen, ...out.map(keyOf)]);
  return sortByDifficulty(out);
}

// ترتيب تصاعدي في الصعوبة مع خلط داخل كل مستوى
function sortByDifficulty(list: GrammarExercise[]): GrammarExercise[] {
  const rank = (e: GrammarExercise) => e.difficulty ?? ({ choose: 1, fill: 3, correct: 4, reorder: 4, translate: 5 } as const)[e.type];
  return spreadTypes(shuffle(list).sort((a, b) => rank(a) - rank(b)));
}

// ضد الملل: لا يأتي النوع نفسه أكثر من مرتين متتاليتين (مع الحفاظ على التدرّج قدر الإمكان)
const typeKey = (e: GrammarExercise) => e.type === "choose" ? `choose:${e.question.slice(0, 12)}` : e.type;
function spreadTypes(list: GrammarExercise[]): GrammarExercise[] {
  const rest = [...list]; const out: GrammarExercise[] = [];
  while (rest.length) {
    const n = out.length;
    const blocked = n >= 2 && typeKey(out[n - 1]) === typeKey(out[n - 2]) ? typeKey(out[n - 1]) : null;
    let i = blocked ? rest.findIndex(e => typeKey(e) !== blocked) : 0;
    if (i < 0) i = 0;
    out.push(rest.splice(i, 1)[0]);
  }
  return out;
}

// ═════════ توليد مرحلة ═════════
const GENS = {
  chooseBe: genChooseBe, chooseSubject: genChooseSubject, judge: genJudge, judgeFix: genJudgeFix,
  fill: genFillBe, correct: genCorrect, reorder: genReorder, translate: genTranslate,
  ...PRONOUN_GENS,
} as Record<string, (b: GeneratorBank) => GrammarExercise | null>;
// المولّد بالاسم: القواعد الأساسية أو المسجّلة بالقالب
const genOf = (g: GenName) => GENS[g] ?? GEN_REGISTRY[g];
const PRONOUNS = new Set(["I", "You", "He", "She", "We", "They"]);

function scopeBank(bank: GeneratorBank, scope: GrammarStage["subjects"], kitScope?: string): GeneratorBank {
  // القواعد المبنية بالقالب: نطاق المرحلة يحدّد المهارات المسموحة (تفسّره القاعدة نفسها)
  if (bank.kit) return { ...bank, kit: { ...bank.kit, scope: kitScope ?? "all" } };
  const keep = (f: (s: SubjectWord) => boolean) => ({ ...bank, subjects: bank.subjects.filter(f) });
  switch (scope) {
    case "pronouns": return keep(s => PRONOUNS.has(s.en));
    case "people": return keep(s => s.kind === "person" && !s.compound);
    case "singles": return keep(s => !s.compound);
    default: return bank;
  }
}

export function generateStage(bank: GeneratorBank, stage: GrammarStage, fixed: GrammarExercise[] = [], skills: { id: string }[] = []): GrammarExercise[] {
  const count = stage.count ?? 10;
  if (stage.mastery && skills.length) return generateMastery(scopeBank(bank, stage.subjects, stage.scope), stage, skills.map(s => s.id), count);
  // نطاق الفاعلين: الضمائر فقط في البداية، ثم كل شيء
  const scoped = scopeBank(bank, stage.subjects, stage.scope);
  const core = shuffle(fixed).slice(0, Math.min(stage.fixedCount ?? 0, fixed.length));
  const mix = stage.gens.map(genOf);
  // نولّد زيادة بسيطة ثم نستبعد ما يطابق التمارين الأساسية — فيبقى العدد كاملاً دائماً
  const gen = generateWith(scoped, count - core.length + 3, mix);
  const answers = new Set(core.map(c => c.answer + (c.sentence ?? "")));
  const rest = gen.filter(g => !answers.has(g.answer + (g.sentence ?? ""))).slice(0, count - core.length);
  return sortByDifficulty([...core, ...rest]);
}

// ═════════ اختبار الإتقان ═════════
// • أسئلة إنتاج فقط (كتابة/ترتيب) — لا تخمين
// • كل مهارة من مهارات القاعدة تظهر مرتين على الأقل — فلا يجتاز من يجهل جزءاً منها
// • أنواع متنوّعة بحدود (ترجمة ≤ 2، تصحيح وترتيب ≤ 3، كتابة الكلمة ≤ 4) حتى لا يطول ويملّ
/** تمارين لمهارة واحدة بأنواع مختلفة (المراجعة الذكية وتحديد المستوى) — جمل جديدة كل مرة */
export function generateForSkill(bank: GeneratorBank, gens: GenName[], skill: string, n: number): GrammarExercise[] {
  const isPron = gens.some(g => g.startsWith("pron"));
  let sub: GeneratorBank;
  if (bank.kit) sub = { ...bank, kit: { ...bank.kit, scope: "all", force: skill } };
  else {
    const of = (s: SubjectWord) => isPron
      ? pronSkill({ topic: "pronouns", pron: pronOf(s), kind: s.kind, plural: !!s.plural, compound: s.compound })
      : skillToBe(s);
    const subs = bank.subjects.filter(s => of(s) === skill);
    sub = { ...bank, subjects: subs.length ? subs : bank.subjects };
  }
  const cands = shuffle(generateWith(sub, n * 4, gens.map(genOf), false).filter(e => !e.skill || e.skill === skill));
  const out: GrammarExercise[] = [];
  const types = new Set<string>();
  for (const e of cands) { if (out.length >= n) break; if (!types.has(e.type)) { out.push(e); types.add(e.type); } }
  for (const e of cands) { if (out.length >= n) break; if (!out.includes(e)) out.push(e); }
  return out.map(e => ({ ...e, skill: e.skill ?? skill }));
}

function generateMastery(bank: GeneratorBank, stage: GrammarStage, skillIds: string[], count: number): GrammarExercise[] {
  const mix = stage.gens.map(genOf);
  const isPron = stage.gens.some(g => g.startsWith("pron"));
  const skillOfSubject = (s: SubjectWord) => isPron
    ? pronSkill({ topic: "pronouns", pron: pronOf(s), kind: s.kind, plural: !!s.plural, compound: s.compound })
    : skillToBe(s);
  const caps: Partial<Record<GrammarExercise["type"], number>> = { translate: 2, correct: 3, reorder: 3, fill: 4 };
  const chosen: GrammarExercise[] = [];
  const typeCount = (t: GrammarExercise["type"]) => chosen.filter(e => e.type === t).length;
  const usedSentences = new Set<string>();
  const fresh = (e: GrammarExercise) =>
    !(e.type === "reorder" && (e.words?.length ?? 0) < 4) &&       // ترتيب 3 كلمات سهل جداً لاختبار إتقان
    !usedSentences.has(e.arabic ?? e.answer) && !(e.coreKeys ?? []).some(k => usedSentences.has(k));
  const fits = (e: GrammarExercise) => (caps[e.type] === undefined || typeCount(e.type) < caps[e.type]!) && fresh(e);
  const take = (e: GrammarExercise) => { chosen.push(e); usedSentences.add(e.arabic ?? e.answer); e.coreKeys?.forEach(k => usedSentences.add(k)); };

  // مرتان لكل مهارة: نولّد من فاعلي المهارة نفسها حتى النادرة منها (مثل I + am)
  for (const sk of skillIds) {
    const sub: GeneratorBank = bank.kit
      ? { ...bank, kit: { ...bank.kit, force: sk } }       // قواعد القالب: نفرض المهارة على المولّد
      : { ...bank, subjects: bank.subjects.filter(s => skillOfSubject(s) === sk) };
    if (!bank.kit && !sub.subjects.length) continue;
    // نخلط المرشّحين (المولّد يرتّبهم بالصعوبة) حتى تظهر الترجمة والتصحيح لا الأسهل فقط
    // مرشّحون كفاية حتى للمهارات اللي ما تصلح لكل الأنواع (مثل الإجابة المختصرة: ما فيها ترتيب ولا ترجمة)
    const cands = shuffle(generateWith(sub, 14, mix, false).filter(e => (e.skill ?? sk) === sk));
    let got = 0; const types: string[] = [];
    for (const e of cands) {
      if (got >= 2 || chosen.length >= count) break;
      if (fits(e) && !types.includes(e.type)) { e.skill = sk; take(e); got++; types.push(e.type); }
    }
    for (const e of cands) {
      if (got >= 2 || chosen.length >= count) break;
      if (!chosen.includes(e) && fits(e)) { e.skill = sk; take(e); got++; }
    }
    // تغطية المهارة أهم من حدود الأنواع: إن لم تكفِ، نتجاوز الحد (والترجمة آخر خيار لأنها الأطول)
    const trFull = () => typeCount("translate") >= (caps.translate ?? 2);
    for (const allowTr of [false, true]) for (const e of cands) {
      if (got >= 2 || chosen.length >= count) break;
      if (!allowTr && e.type === "translate" && trFull()) continue;
      if (!chosen.includes(e) && fresh(e)) { e.skill = sk; take(e); got++; }
    }
  }
  // الباقي من كل الفاعلين
  const pool = shuffle(generateWith(bank, count * 4, mix, false));
  for (const e of pool) { if (chosen.length >= count) break; if (!chosen.includes(e) && fits(e)) take(e); }
  for (const e of pool) { if (chosen.length >= count) break; if (!chosen.includes(e) && !(e.type === "translate" && typeCount("translate") >= 2)) take(e); }
  for (const e of pool) { if (chosen.length >= count) break; if (!chosen.includes(e)) take(e); }
  const final = chosen.slice(0, count);
  saveSeen([...loadSeen(), ...final.map(keyOf)]);
  return sortByDifficulty(final);
}

// ═════════ الاختبار الشامل ═════════
// أسئلة من كل قاعدة تعلّمها المتعلّم، مخلوطة معاً (الخلط يدرّبه على تمييز القاعدة المطلوبة)
export function generateMixedReview(parts: { bank: GeneratorBank; gens: GenName[]; scope: GrammarStage["subjects"]; kitScope?: string; origin?: string }[], total: number): GrammarExercise[] {
  if (!parts.length) return [];
  const per = Math.floor(total / parts.length);
  const out: GrammarExercise[] = [];
  parts.forEach((p, i) => {
    const n = i === parts.length - 1 ? total - per * (parts.length - 1) : per;
    out.push(...generateWith(scopeBank(p.bank, p.scope, p.kitScope), n, p.gens.map(genOf)).map(e => ({ ...e, origin: p.origin })));
  });
  return sortByDifficulty(out);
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
