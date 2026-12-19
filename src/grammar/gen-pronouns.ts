import type { GrammarExercise, GenName } from "./types";
import { pick, shuffle, makeSentence, full, arabicOf, type GeneratorBank, type SubjectWord, type Sentence } from "./gen-core";

// ════════════════════════════════════════════════════════════════
//  مولّد تمارين "الضمائر الشخصية" (I / you / he / she / it / we / they)
//
//  يركّز على الأخطاء التي يقع فيها العربي تحديداً:
//   • الأشياء والحيوانات: نقول بالعربي «هو/هي» → بالإنجليزي It
//   • جمع غير العاقل: «الحقائب… هي ثقيلة» → بالإنجليزي They
//   • تكرار الفاعل: «أحمد هو طبيب» → ✗ Ahmed he is a doctor
//   • حذف الضمير: الفعل العربي يدلّ على الفاعل → ✗ Is tired.
//   • المركّب: Ahmed and I → We ، You and Sara → You
//  كل جملة تُبنى من بنك الكلمات نفسه (تذكير/تأنيث/جمع صحيح في العربي).
// ════════════════════════════════════════════════════════════════

export type Pron = "I" | "You" | "He" | "She" | "It" | "We" | "They";
const BASE_PRONOUNS = new Set(["I", "You", "He", "She", "We", "They"]);
const BE_OF: Record<Pron, "am" | "is" | "are"> = { I: "am", You: "are", He: "is", She: "is", It: "is", We: "are", They: "are" };

export function pronOf(s: SubjectWord): Pron {
  if (s.compound === "we") return "We";
  if (s.compound === "you") return "You";
  if (s.compound === "they") return "They";
  if (BASE_PRONOUNS.has(s.en)) return s.en as Pron;
  if (s.plural) return "They";
  if (s.kind !== "person") return "It";
  return s.agree === "f" ? "She" : "He";
}

/** الضمير العربي المقابل — كما يقوله العربي فعلاً (وهنا مصدر الخطأ) */
export function arPronOf(s: SubjectWord): string {
  if (s.arPron) return s.arPron;
  switch (s.en) {
    case "I": return "أنا";
    case "You": return "أنت";
    case "We": return "نحن";
  }
  if (s.kind === "person") return ({ m: "هو", f: "هي", mp: "هم", fp: "هنّ" } as const)[s.agree];
  if (s.plural) return "هي";                       // جمع غير العاقل يُعامَل كمفرد مؤنّث
  return s.agree === "f" ? "هي" : "هو";
}

const isNounSubject = (s: SubjectWord) => !BASE_PRONOUNS.has(s.en);
const lc = (p: Pron) => (p === "I" ? "I" : p.toLowerCase());
/** المهارة التي يقيسها السؤال (لتغطية اختبار الإتقان) */
export function pronSkill(m: NonNullable<GrammarExercise["meta"]>): string {
  if (m.compound === "we" || m.compound === "you" || m.pron === "I" || m.pron === "You" || m.pron === "We") return "i-you-we";
  if (m.pron === "They") return m.kind === "person" ? "they-people" : "they-things";
  if (m.pron === "It") return "it";
  return "he-she";
}

const ck = (...ss: Sentence[]) => ss.map(x => `${x.subj.en}|${x.predEn}`);
const meta = (s: SubjectWord, extra: Partial<NonNullable<GrammarExercise["meta"]>> = {}): GrammarExercise["meta"] => ({
  topic: "pronouns", pron: pronOf(s), kind: s.kind, plural: !!s.plural, compound: s.compound, subj: s.en, ...extra,
});

/** لماذا هذا الضمير — بلغة واضحة للعربي */
export function whyPron(s: SubjectWord): string {
  const p = pronOf(s);
  if (s.compound === "we") return `"${s.en}" يعني أنا ومعي شخص = نحن، فالضمير We.`;
  if (s.compound === "you") return `"${s.en}" يعني أنت ومعك شخص = أنتم، والضمير You (للمفرد والجمع).`;
  if (s.compound === "they") return `"${s.en}" شخصان ولستَ منهما، فالضمير They.`;
  if (!isNounSubject(s)) {
    if (p === "You") return `أنتَ وأنتِ وأنتم كلها بالإنجليزي You.`;
    return `«${arPronOf(s)}» بالإنجليزي ${p}.`;
  }
  if (s.kind === "person") {
    if (s.plural) return `"${s.en}" أكثر من شخص، فالضمير They.`;
    return p === "She" ? `"${s.en}" أنثى، فضميرها She.` : `"${s.en}" ذكر، فضميره He.`;
  }
  if (s.plural) return `"${s.en}" جمع أشياء — بالعربي نقول «هي»، لكن بالإنجليزي أي جمع ضميره They.`;
  if (s.kind === "animal") return `"${s.en}" حيوان واحد، وضميره بالإنجليزي It.`;
  return `"${s.en}" شيء — بالعربي نقول «${arPronOf(s)}»، لكن بالإنجليزي أي شيء ضميره It.`;
}

/** خيارات مضلِّلة مختارة بعناية حسب الفخّ المتوقّع */
function distractors(s: SubjectWord): Pron[] {
  const p = pronOf(s);
  if (s.compound === "we") return ["They", "I"];
  if (s.compound === "you") return ["They", "We"];
  if (s.compound === "they") return ["We", "He"];
  if (!isNounSubject(s)) {
    // ضمير عربي مباشر: لا نضع It مع هو/هي للأشخاص (قد يكون مقبولاً لحيوان)
    if (p === "He") return ["She", "They"];
    if (p === "She") return ["He", "They"];
    if (p === "They") return ["We", "He"];
    if (p === "We") return ["They", "You"];
    if (p === "You") return ["We", "He"];
    return ["You", "He"];
  }
  // الحيوان: It هو الأساس للمبتدئ، لكن he/she ليست خطأً مطلقاً (حيوان أليف) — فلا نعرضها كخطأ
  if (p === "It" && s.kind === "animal") return ["They", "We"];
  if (p === "It") return s.agree === "f" ? ["She", "He"] : ["He", "She"];
  if (p === "They" && s.kind !== "person") return ["It", "She"];   // «الحقائب… هي»
  if (p === "They") return s.agree === "fp" ? ["She", "We"] : ["He", "We"];
  if (p === "She") return ["He", "It"];
  return ["She", "It"];
}
const optionsFor = (s: SubjectWord): string[] => shuffle([pronOf(s), ...distractors(s)]);

// مكانان متتاليان لا يتناقضان: المكان العام ثم جزء منه
// ("at school… in the classroom" ✓ — لا "in the car… at school")
const PLACE_PAIRS = new Set([
  "at home>in the kitchen", "at home>in the garden", "at school>in the classroom",
  "in Riyadh>at home", "in Riyadh>at school", "in Riyadh>at work", "in Riyadh>in the car",
]);
const isPlace = (bank: GeneratorBank, pred: string) => bank.places.some(p => p.en === pred);

// جملتان عن الفاعل نفسه بخبرين مختلفين ومنسجمين
function twoSentences(bank: GeneratorBank, subj: SubjectWord): [Sentence, Sentence] | null {
  for (let tries = 0; tries < 6; tries++) {
    const a = makeSentence(bank, subj); if (!a) continue;
    for (let i = 0; i < 10; i++) {
      const b = makeSentence(bank, subj);
      if (!b || b.predEn === a.predEn) continue;
      // مهنتان لنفس الشخص تتناقضان («خالد مزارع. هو طيّار.») — نكتفي بمهنة واحدة
      if (a.vocab && b.vocab && bank.nouns.some(n => n.en === a.vocab!.en) && bank.nouns.some(n => n.en === b.vocab!.en)) continue;
      if (isPlace(bank, a.predEn) && isPlace(bank, b.predEn) && !PLACE_PAIRS.has(`${a.predEn}>${b.predEn}`)) continue;
      return [a, b];
    }
  }
  return null;
}
const pronLine = (s: Sentence, p: Pron) => `${p} ${BE_OF[p]} ${s.predEn}.`;
const arPronLine = (s: Sentence) => `${arPronOf(s.subj)} ${s.predAr}.`;
// سياق عربي قصير لجملة تبدأ بضمير: "(الكتاب) هو جديد."
const arWithCtx = (s: Sentence) => (isNounSubject(s.subj) ? `(${s.subj.ar}) ${arPronLine(s)}` : arPronLine(s));

const nounSubjects = (bank: GeneratorBank) => bank.subjects.filter(isNounSubject);

// ═════════ أنواع التمارين ═════════

// 1) اختر الضمير المناسب في الجملة الثانية
function genPronContext(bank: GeneratorBank): GrammarExercise | null {
  const subs = nounSubjects(bank); if (!subs.length) return null;
  const subj = pick(subs);
  const two = twoSentences(bank, subj); if (!two) return null;
  const [a, b] = two; const p = pronOf(subj);
  return {
    type: "choose", difficulty: 1,
    question: `اختر الضمير المناسب بدل "${subj.en}"`,
    sentence: `${full(a)} ___ ${BE_OF[p]} ${b.predEn}.`,
    arabic: `${arabicOf(a)} ${arPronLine(b)}`,
    options: optionsFor(subj),
    answer: p,
    explanation: whyPron(subj),
    vocab: b.vocab ?? a.vocab,
    coreKeys: ck(a, b),
    meta: meta(subj),
  };
}

// 2) من الضمير العربي إلى الإنجليزي
function genPronArabic(bank: GeneratorBank): GrammarExercise | null {
  const subj = pick(bank.subjects.filter(s => s.en !== "I"));
  const s = makeSentence(bank, subj); if (!s) return null;
  const p = pronOf(subj);
  return {
    type: "choose", difficulty: 1,
    question: `اختر الضمير الإنجليزي المناسب لـ «${arPronOf(subj)}»`,
    sentence: `___ ${BE_OF[p]} ${s.predEn}.`,
    arabic: arWithCtx(s),
    options: optionsFor(subj),
    answer: p,
    explanation: whyPron(subj),
    vocab: s.vocab,
    coreKeys: ck(s),
    meta: meta(subj),
  };
}

// 3) صحيحة أم خاطئة؟ (ضمير خاطئ / تكرار الفاعل / جملة سليمة)
function genPronJudge(bank: GeneratorBank): GrammarExercise | null {
  const subs = nounSubjects(bank); if (!subs.length) return null;
  const subj = pick(subs);
  const two = twoSentences(bank, subj); if (!two) return null;
  const [a, b] = two; const p = pronOf(subj);
  const mode = Math.random();
  const right = `${full(a)} ${pronLine(b, p)}`;
  const arabic = `${arabicOf(a)} ${arPronLine(b)}`;
  if (mode < 0.45) {
    return { type: "choose", difficulty: 2, question: "هل هذه الجملة صحيحة؟", sentence: right, arabic,
      options: ["صحيحة ✓", "خاطئة ✗"], answer: "صحيحة ✓",
      explanation: `صحيحة: ${whyPron(subj)}`, vocab: b.vocab, coreKeys: ck(a, b), meta: meta(subj) };
  }
  if (mode < 0.75 || subj.compound) {
    const w = pick(distractors(subj));
    return { type: "choose", difficulty: 2, question: "هل هذه الجملة صحيحة؟", sentence: `${full(a)} ${pronLine(b, w)}`, arabic,
      options: ["صحيحة ✓", "خاطئة ✗"], answer: "خاطئة ✗",
      explanation: `خاطئة — الصحيح: ${pronLine(b, p)} ${whyPron(subj)}`, vocab: b.vocab, coreKeys: ck(a, b), meta: meta(subj, { err: "wrong" }) };
  }
  // تكرار الفاعل: "Ahmed he is a doctor."
  return { type: "choose", difficulty: 2, question: "هل هذه الجملة صحيحة؟",
    sentence: `${subj.en} ${lc(p)} ${subj.be} ${a.predEn}.`, arabic: `${subj.ar} ${arPronOf(subj)} ${a.predAr}.`,
    options: ["صحيحة ✓", "خاطئة ✗"], answer: "خاطئة ✗",
    explanation: `خاطئة — لا نكرّر الفاعل. الصحيح: ${full(a)} أو ${pronLine(a, p)}`, vocab: a.vocab, coreKeys: ck(a), meta: meta(subj, { err: "double" }) };
}

// 3ب) اكتشف الخطأ وصحّحه: «صحيحة» أو اختر الضمير الصحيح
function genPronJudgeFix(bank: GeneratorBank): GrammarExercise | null {
  const subs = nounSubjects(bank); if (!subs.length) return null;
  const subj = pick(subs);
  const two = twoSentences(bank, subj); if (!two) return null;
  const [a, b] = two; const p = pronOf(subj);
  const isRight = Math.random() < 0.4;
  const ds = distractors(subj);
  const shownP = isRight ? p : pick(ds);
  const fixes = shuffle([p, ...ds].filter(x => x !== shownP)).slice(0, 2);
  if (!isRight && !fixes.includes(p)) fixes[0] = p;
  return {
    type: "choose", difficulty: 3,
    question: "هل الجملة صحيحة؟ إذا فيها خطأ اختر الضمير الصحيح",
    sentence: `${full(a)} ${pronLine(b, shownP)}`,
    arabic: `${arabicOf(a)} ${arPronLine(b)}`,
    options: ["صحيحة ✓", ...shuffle(fixes)],
    answer: isRight ? "صحيحة ✓" : p,
    explanation: isRight ? `صحيحة: ${whyPron(subj)}` : `فيها خطأ — الصحيح: ${pronLine(b, p)} ${whyPron(subj)}`,
    vocab: b.vocab, coreKeys: ck(a, b),
    meta: meta(subj, isRight ? {} : { err: "wrong" }),
  };
}

// 4) اكتب الضمير
function genPronFill(bank: GeneratorBank): GrammarExercise | null {
  const subs = nounSubjects(bank); if (!subs.length) return null;
  const subj = pick(subs);
  const two = twoSentences(bank, subj); if (!two) return null;
  const [a, b] = two; const p = pronOf(subj);
  return {
    type: "fill", difficulty: 3,
    question: `اكتب الضمير المناسب بدل "${subj.en}"`,
    sentence: `${full(a)} ___ ${BE_OF[p]} ${b.predEn}.`,
    arabic: `${arabicOf(a)} ${arPronLine(b)}`,
    answer: p,
    explanation: whyPron(subj),
    vocab: b.vocab,
    coreKeys: ck(a, b),
    meta: meta(subj),
  };
}

// 5) صحّح الخطأ
function genPronCorrect(bank: GeneratorBank): GrammarExercise | null {
  const subs = nounSubjects(bank); if (!subs.length) return null;
  const subj = pick(subs);
  const s = makeSentence(bank, subj); if (!s) return null;
  const p = pronOf(subj);
  const r = Math.random();
  if (r < 0.34 && !subj.compound) {
    const wrong = `${subj.en} ${lc(p)} ${subj.be} ${s.predEn}.`;
    const why = `بالعربي نقول «${subj.ar} ${arPronOf(subj)} ${s.predAr}»، لكن بالإنجليزي لا نكرّر الفاعل — نكتب الاسم فقط.`;
    return { type: "correct", difficulty: 4, question: "صحّح الخطأ — احذف الكلمة الزائدة",
      sentence: wrong, arabic: arabicOf(s), answer: full(s),
      explanation: why, commonMistake: { wrong, why }, vocab: s.vocab, coreKeys: ck(s), meta: meta(subj, { err: "double" }) };
  }
  if (r < 0.62) {
    const be = BE_OF[p];
    const wrong = `${be[0].toUpperCase()}${be.slice(1)} ${s.predEn}.`;
    const why = `الجملة بلا فاعل! بالعربي الفعل أو السياق يكفي، لكن الإنجليزي لازم يبدأ بالضمير: ${p}.`;
    return { type: "correct", difficulty: 4, question: "الجملة ناقصة — صحّحها",
      sentence: wrong, arabic: arWithCtx(s), answer: pronLine(s, p),
      explanation: why, commonMistake: { wrong, why }, vocab: s.vocab, coreKeys: ck(s), meta: meta(subj, { err: "drop" }) };
  }
  const w = pick(distractors(subj));
  const wrong = pronLine(s, w);
  const why = whyPron(subj) + (BE_OF[w] !== BE_OF[p] ? ` ولاحظ أن الفعل يتغيّر معه: ${p} ${BE_OF[p]}.` : "");
  return { type: "correct", difficulty: 4, question: "صحّح الضمير في الجملة",
    sentence: wrong, arabic: arWithCtx(s), answer: pronLine(s, p),
    explanation: why, commonMistake: { wrong, why }, vocab: s.vocab, coreKeys: ck(s), meta: meta(subj, { err: "wrong" }) };
}

// 6) رتّب الكلمات (جملة تبدأ بالضمير الصحيح)
function genPronReorder(bank: GeneratorBank): GrammarExercise | null {
  const subj = pick(bank.subjects);
  const s = makeSentence(bank, subj); if (!s) return null;
  const p = pronOf(subj);
  const answer = pronLine(s, p);
  if (answer.split(" ").length < 3) return null;
  return {
    type: "reorder", difficulty: 3,
    question: "رتّب الكلمات لتكوين جملة صحيحة",
    arabic: arWithCtx(s),
    words: answer.replace(/\.$/, "").split(" "),
    answer,
    explanation: `الضمير ${p} أولاً، ثم ${BE_OF[p]}، ثم بقية الجملة. ${whyPron(subj)}`,
    vocab: s.vocab,
    coreKeys: ck(s),
    meta: meta(subj),
  };
}

// 7) ترجم للإنجليزية (بالضمير)
function genPronTranslate(bank: GeneratorBank): GrammarExercise | null {
  const subj = pick(bank.subjects.filter(x => x.compound !== "you"));
  const s = makeSentence(bank, subj); if (!s) return null;
  const p = pronOf(subj);
  return {
    type: "translate", difficulty: 5,
    question: "ترجم للإنجليزية — ابدأ بالضمير",
    arabic: arWithCtx(s),
    answer: pronLine(s, p),
    explanation: `${p} + ${BE_OF[p]} + ${s.predEn}. ${whyPron(subj)}`,
    vocab: s.vocab,
    coreKeys: ck(s),
    meta: meta(subj),
  };
}

export const PRONOUN_GENS: Partial<Record<GenName, (b: GeneratorBank) => GrammarExercise | null>> = {
  pronContext: genPronContext, pronArabic: genPronArabic, pronJudge: genPronJudge, pronJudgeFix: genPronJudgeFix, pronFill: genPronFill,
  pronCorrect: genPronCorrect, pronReorder: genPronReorder, pronTranslate: genPronTranslate,
};
