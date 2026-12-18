import type { GrammarExercise, GenName } from "./types";
import { pick, shuffle, type GeneratorBank } from "./gen-core";
import type { ArticleData, ArtNoun, ArtAdj, ArtPerson } from "./banks/articles-bank";

// ════════════════════════════════════════════════════════════════
//  مولّد تمارين «أداة النكرة a / an»
//
//  ما يُخطئ فيه العربي تحديداً (لأن العربية بلا أداة نكرة):
//   • حذف الأداة:   «أبي مهندس» → ✗ My father is engineer.
//   • وضعها مع الجمع: ✗ They are a doctors.
//   • الحكم بالحرف لا بالصوت: ✗ a hour ، ✗ an university
//   • نسيان أن الصفة تغيّرها: a car → an old car
//  المهارات الخمس (لتغطية اختبار الإتقان):
//   a · an · sound (الصوت لا الحرف) · adj (مع الصفة) · use (مع المهن، وبدونها مع الجمع)
// ════════════════════════════════════════════════════════════════

type Art = "a" | "an";
export type ArtSkill = "a" | "an" | "sound" | "adj" | "use";

interface Item {
  pre: string;              // "This is" / "My father is" / "The lesson is"
  rest: string;             // "old car" / "hour long" / "books"
  art: Art | null;          // الصحيح (null = بدون أداة: جمع)
  ar: string;
  skill: ArtSkill;
  plural: boolean;
  job: boolean;
  hour: boolean;
  why: string;
  key: string;
  vocab?: { en: string; ar: string };
  first: string;            // الكلمة التي تلي الأداة مباشرة
  firstVowel: boolean;      // تبدأ بصوت متحرّك؟ (للجمع: الخطأ الواقعي a books / an apples)
  trick?: "h" | "yu";       // الحرف يخدع: h صامتة / u تُنطق «يو»
  adjOver?: string;         // صفة غيّرت الأداة (a car → an old car)
}

const artOf = (vowel: boolean): Art => (vowel ? "an" : "a");
const otherArt = (a: Art): Art => (a === "a" ? "an" : "a");
export const sentenceOf = (it: Item, art: Art | null) => `${it.pre} ${art ? art + " " : ""}${it.rest}.`;
const blankOf = (it: Item) => `${it.pre} ___ ${it.rest}.`;
const correctOf = (it: Item) => sentenceOf(it, it.art);

const HOUR_WHY = `كلمة "hour" تُنطق «آوَر» — الـ h صامتة وأول صوت متحرّك، فنقول an hour.`;
const trickOf = (tricky?: string): Item["trick"] => (!tricky ? undefined : tricky.includes("صامتة") ? "h" : "yu");
const VOWEL_NAME: Record<string, string> = { a: "a", e: "e", i: "i", o: "o", u: "u" };

/** لماذا a أو an — حسب أول صوت في الكلمة التالية مباشرة */
function soundWhy(word: string, vowel: boolean, tricky?: string): string {
  if (tricky) return tricky;
  return vowel
    ? `كلمة "${word}" تبدأ بصوت متحرّك (${VOWEL_NAME[word[0].toLowerCase()] ?? word[0]})، فنقول an ${word}.`
    : `كلمة "${word}" تبدأ بصوت ساكن، فنقول a ${word}.`;
}

// ── اختيار المهارة حسب نطاق المرحلة ──
const ALLOWED: Record<NonNullable<ArticleData["scope"]>, [ArtSkill, number][]> = {
  basic: [["a", 0.5], ["an", 0.5]],
  sound: [["a", 0.15], ["an", 0.15], ["sound", 0.35], ["adj", 0.35]],
  all: [["a", 0.14], ["an", 0.16], ["sound", 0.18], ["adj", 0.2], ["use", 0.32]],
};
function chooseSkill(d: ArticleData): ArtSkill {
  if (d.force) return d.force as ArtSkill;
  const list = ALLOWED[d.scope ?? "all"];
  let r = Math.random();
  for (const [s, w] of list) { if ((r -= w) <= 0) return s; }
  return list[list.length - 1][0];
}

// ── أطر الجمل للأشياء ──
function thingFrame(n: ArtNoun, adj?: ArtAdj): { pre: string; ar: string } {
  const i = n.g === "m" ? 0 : 1;
  const np = adj ? `${n.ar} ${adj.ar[i]}` : n.ar;
  const f = pick(["this", "that", "it"] as const);
  if (f === "this") return { pre: "This is", ar: `${n.g === "m" ? "هذا" : "هذه"} ${np}.` };
  if (f === "that") return { pre: "That is", ar: `${n.g === "m" ? "ذلك" : "تلك"} ${np}.` };
  return { pre: "It is", ar: `${n.g === "m" ? "إنه" : "إنها"} ${np}.` };
}

function thingItem(n: ArtNoun, skill: ArtSkill, adj?: ArtAdj): Item {
  const fr = thingFrame(n, adj);
  const first = adj ?? n;
  const art = artOf(first.vowel);
  let why = soundWhy(first.en, first.vowel, first.tricky);
  if (adj) {
    const nounArt = artOf(n.vowel);
    why += nounArt !== art
      ? ` الأداة تتبع الكلمة اللي بعدها مباشرة — وهي هنا الصفة: ${nounArt} ${n.en} لكن ${art} ${adj.en} ${n.en}.`
      : ` الأداة تتبع الكلمة اللي بعدها مباشرة (الصفة ${adj.en}).`;
  }
  return {
    pre: fr.pre, rest: adj ? `${adj.en} ${n.en}` : n.en, art, ar: fr.ar, skill, plural: false, job: false, hour: false, why,
    key: `${n.en}|${adj?.en ?? ""}`, vocab: adj ? { en: adj.en, ar: adj.ar[0] } : { en: n.en, ar: n.ar },
    first: first.en, firstVowel: first.vowel, trick: trickOf(first.tricky),
    adjOver: adj && artOf(n.vowel) !== art ? `${artOf(n.vowel)} ${n.en}` : undefined,
  };
}

function personItem(d: ArticleData, skill: ArtSkill, opts: { adj?: "plain" | "tricky" | "none" }): Item | null {
  const subj: ArtPerson = pick(d.people);
  const i = subj.g === "m" ? 0 : 1;
  const wantAdj = opts.adj && opts.adj !== "none";
  // صفة + (مهنة أو رجل/امرأة/ولد/بنت)
  if (wantAdj) {
    const adjs = d.adjs.filter(a => (opts.adj === "tricky" ? !!a.tricky : !a.tricky));
    for (let t = 0; t < 12; t++) {
      const a = pick(adjs);
      const jobs = d.jobs.filter(j => a.only.includes(j.en) && (!j.onlyM || subj.g === "m"));
      const pns = d.personNouns.filter(p => a.only.includes(p.en) && subj.persons.includes(p.en));
      const usePn = pns.length && (!jobs.length || Math.random() < 0.4);
      if (usePn) {
        const pn = pick(pns);
        const art = artOf(a.vowel);
        return {
          pre: `${subj.en} ${subj.be}`, rest: `${a.en} ${pn.en}`, art, ar: `${subj.ar} ${pn.ar} ${a.ar[pn.g === "m" ? 0 : 1]}.`,
          skill, plural: false, job: false, hour: false,
          why: soundWhy(a.en, a.vowel, a.tricky) + ` الأداة تتبع الصفة اللي بعدها مباشرة.`,
          key: `${subj.en}|${a.en}|${pn.en}`, vocab: { en: a.en, ar: a.ar[0] },
          first: a.en, firstVowel: a.vowel, trick: trickOf(a.tricky),
          adjOver: artOf(pn.vowel) !== art ? `${artOf(pn.vowel)} ${pn.en}` : undefined,
        };
      }
      if (jobs.length) {
        const j = pick(jobs);
        const art = artOf(a.vowel);
        const jobArt = artOf(j.vowel);
        return {
          pre: `${subj.en} ${subj.be}`, rest: `${a.en} ${j.en}`, art, ar: `${subj.ar} ${j.ar[i]} ${a.ar[i]}.`,
          skill, plural: false, job: true, hour: false,
          why: soundWhy(a.en, a.vowel, a.tricky) + (jobArt !== art
            ? ` الأداة تتبع الصفة: ${jobArt} ${j.en} لكن ${art} ${a.en} ${j.en}.`
            : ` الأداة تتبع الصفة اللي بعدها مباشرة.`),
          key: `${subj.en}|${a.en}|${j.en}`, vocab: { en: a.en, ar: a.ar[0] },
          first: a.en, firstVowel: a.vowel, trick: trickOf(a.tricky),
          adjOver: jobArt !== art ? `${jobArt} ${j.en}` : undefined,
        };
      }
    }
    return null;
  }
  // مهنة بلا صفة: هنا يحذف العربي الأداة
  const jobs = d.jobs.filter(j => !j.onlyM || subj.g === "m");
  const j = pick(jobs);
  const art = artOf(j.vowel);
  return {
    pre: `${subj.en} ${subj.be}`, rest: j.en, art, ar: `${subj.ar} ${j.ar[i]}.`,
    skill, plural: false, job: true, hour: false,
    why: `المهنة لشخص واحد لازم قبلها a أو an — بالعربي نقول «${subj.ar} ${j.ar[i]}» بدونها، لكن بالإنجليزي: ${art} ${j.en}. ${soundWhy(j.en, j.vowel)}`,
    key: `${subj.en}|${j.en}`, vocab: { en: j.en, ar: j.ar[0] },
    first: j.en, firstVowel: j.vowel,
  };
}

function pluralItem(d: ArticleData): Item {
  if (Math.random() < 0.45) {
    const n = pick(d.nouns.filter(x => !x.tricky));
    const these = Math.random() < 0.6;
    return {
      pre: these ? "These are" : "Those are", rest: n.pl, art: null, ar: `${these ? "هذه" : "تلك"} ${n.arPl}.`,
      skill: "use", plural: true, job: false, hour: false,
      why: `كلمة "${n.pl}" جمع، والجمع ما يأخذ a ولا an — a / an معناها «واحد».`,
      key: `pl|${n.en}`, vocab: { en: n.en, ar: n.ar }, first: n.pl, firstVowel: n.vowel,
    };
  }
  const g = pick(d.groups);
  const i = g.g === "m" ? 0 : 1;
  const j = pick(d.jobs.filter(x => !x.onlyM || g.g === "m"));
  return {
    pre: `${g.en} are`, rest: j.pl, art: null, ar: `${g.ar} ${j.arPl[i]}.`,
    skill: "use", plural: true, job: true, hour: false,
    why: `كلمة "${j.pl}" جمع، والجمع ما يأخذ a ولا an — a / an معناها «واحد».`,
    key: `pl|${g.en}|${j.en}`, vocab: { en: j.en, ar: j.ar[0] }, first: j.pl, firstVowel: j.vowel,
  };
}

function hourItem(d: ArticleData): Item {
  const s = pick(d.timeSubjects);
  return {
    pre: `${s.en} is`, rest: "hour long", art: "an", ar: `مدة ${s.ar} ساعة.`,
    skill: "sound", plural: false, job: false, hour: true, why: HOUR_WHY,
    key: `hour|${s.en}`, vocab: { en: "hour", ar: "ساعة" }, first: "hour", firstVowel: true, trick: "h",
  };
}

/** يبني جملة واحدة حسب المهارة */
function buildItem(d: ArticleData, opts: { singular?: boolean; noHour?: boolean } = {}): Item | null {
  const skill = chooseSkill(d);
  switch (skill) {
    case "a":
    case "an": {
      const n = pick(d.nouns.filter(x => !x.tricky && x.vowel === (skill === "an")));
      return thingItem(n, skill);
    }
    case "sound": {
      const r = Math.random();
      if (r < 0.4) return thingItem(pick(d.nouns.filter(x => x.tricky)), "sound");
      if (r < 0.62 && !opts.noHour) return hourItem(d);
      if (r < 0.82) {
        const a = d.adjs.find(x => x.en === "useful")!;
        const n = pick(d.nouns.filter(x => a.only.includes(x.en)));
        return thingItem(n, "sound", a);
      }
      return personItem(d, "sound", { adj: "tricky" });
    }
    case "adj": {
      if (Math.random() < 0.55) {
        const a = pick(d.adjs.filter(x => !x.tricky && d.nouns.some(n => x.only.includes(n.en))));
        const n = pick(d.nouns.filter(x => a.only.includes(x.en)));
        return thingItem(n, "adj", a);
      }
      return personItem(d, "adj", { adj: "plain" });
    }
    case "use":
    default:
      if (!opts.singular && Math.random() < 0.42) return pluralItem(d);
      return personItem(d, "use", { adj: "none" });
  }
}

function itemFrom(bank: GeneratorBank, opts: { singular?: boolean; noHour?: boolean } = {}): Item | null {
  const d = bank.articles; if (!d) return null;
  for (let t = 0; t < 8; t++) {
    const it = buildItem(d, opts);
    if (it && (!opts.singular || !it.plural)) return it;
  }
  return null;
}

const metaOf = (it: Item, err?: "wrong" | "drop" | "plural"): GrammarExercise["meta"] =>
  ({ topic: "articles", art: it.art ?? "none", plural: it.plural, err });
const NONE = "بدون a/an";

/** سبب خطأ «الأداة الأخرى» — مختلف عن الشرح حتى لا يتكرّر نفس الكلام مرتين */
function wrongArtWhy(it: Item): string {
  let w: string;
  if (it.trick === "h") w = `الحرف الأول h لكنه صامت — أول صوت نسمعه في "${it.first}" متحرّك، فنقول an.`;
  else if (it.trick === "yu") w = `صحيح إن "${it.first}" تبدأ بحرف u، لكن نطقها يبدأ بـ «يو» — صوت ساكن، فنقول a.`;
  else if (it.art === "an") w = `قبل الصوت المتحرّك نقول an — «a ${it.first}» ثقيلة في النطق.`;
  else w = `an فقط قبل الصوت المتحرّك، و"${it.first}" تبدأ بصوت ساكن.`;
  if (it.adjOver) w += ` وانتبه: الأداة تتبع الصفة "${it.first}" — مو الاسم (${it.adjOver}).`;
  return w;
}
const label = (a: Art | null) => a ?? NONE;

// ═════════ أنواع التمارين ═════════

// 1) اختر a أو an
function genArtChoose(bank: GeneratorBank): GrammarExercise | null {
  const it = itemFrom(bank, { singular: true }); if (!it || !it.art) return null;
  return {
    type: "choose", difficulty: 1,
    question: "اختر a أو an",
    sentence: blankOf(it), arabic: it.ar,
    options: ["a", "an"], answer: it.art,
    explanation: it.why,
    commonMistake: { wrong: otherArt(it.art), why: wrongArtWhy(it) },
    vocab: it.vocab, skill: it.skill, coreKeys: [it.key], meta: metaOf(it),
  };
}

// 2) من العربي: اختر الجملة الصحيحة (الصحيحة / الأداة الخطأ / بدون أداة)
function genArtArabic(bank: GeneratorBank): GrammarExercise | null {
  const it = itemFrom(bank); if (!it) return null;
  const right = correctOf(it);
  const wrongs = it.art
    ? [sentenceOf(it, otherArt(it.art)), sentenceOf(it, null)]
    : [sentenceOf(it, "a"), sentenceOf(it, "an")];
  return {
    type: "choose", difficulty: 2,
    question: "اختر الترجمة الصحيحة",
    arabic: it.ar,
    options: shuffle([right, ...wrongs]), answer: right,
    explanation: it.why,
    commonMistake: it.art ? { wrong: sentenceOf(it, null), why: `بالعربي ما عندنا «a / an»، لكن بالإنجليزي لازم قبل المفرد: ${right}` } : undefined,
    vocab: it.vocab, skill: it.skill, coreKeys: [it.key], meta: metaOf(it),
  };
}

/** نسخة خاطئة واقعية من الجملة — بالنوع الذي يقع فيه العربي فعلاً */
function wrongVersion(it: Item): { s: string; err: "wrong" | "drop" | "plural"; shown: Art | null } {
  if (!it.art) { const a = artOf(it.firstVowel); return { s: sentenceOf(it, a), err: "plural", shown: a }; }
  // المهن: الحذف هو الخطأ الأشهر — والأشياء: الأداة الخطأ أكثر
  const drop = it.job ? Math.random() < 0.65 : Math.random() < 0.3;
  if (drop) return { s: sentenceOf(it, null), err: "drop", shown: null };
  return { s: sentenceOf(it, otherArt(it.art)), err: "wrong", shown: otherArt(it.art) };
}

// 3) صحيحة أم خاطئة؟
function genArtJudge(bank: GeneratorBank): GrammarExercise | null {
  const it = itemFrom(bank); if (!it) return null;
  const right = correctOf(it);
  if (Math.random() < 0.45) {
    return { type: "choose", difficulty: 2, question: "هل هذه الجملة صحيحة؟", sentence: right, arabic: it.ar,
      options: ["صحيحة ✓", "خاطئة ✗"], answer: "صحيحة ✓", explanation: `صحيحة: ${it.why}`,
      vocab: it.vocab, skill: it.skill, coreKeys: [it.key], meta: metaOf(it) };
  }
  const w = wrongVersion(it);
  return { type: "choose", difficulty: 2, question: "هل هذه الجملة صحيحة؟", sentence: w.s, arabic: it.ar,
    options: ["صحيحة ✓", "خاطئة ✗"], answer: "خاطئة ✗", explanation: `خاطئة — الصحيح: ${right} ${it.why}`,
    vocab: it.vocab, skill: it.skill, coreKeys: [it.key], meta: metaOf(it, w.err) };
}

// 3ب) اكتشف الخطأ وصحّحه: «صحيحة» أو اختر التصحيح (a / an / بدون a/an)
function genArtJudgeFix(bank: GeneratorBank): GrammarExercise | null {
  const it = itemFrom(bank); if (!it) return null;
  const isRight = Math.random() < 0.38;
  const w = isRight ? null : wrongVersion(it);
  const shown: Art | null = isRight ? it.art : w!.shown;
  const others = (["a", "an", null] as (Art | null)[]).filter(x => x !== shown).map(label);
  return {
    type: "choose", difficulty: 3,
    question: "هل الجملة صحيحة؟ إذا فيها خطأ اختر التصحيح",
    sentence: sentenceOf(it, shown), arabic: it.ar,
    options: ["صحيحة ✓", ...others],
    answer: isRight ? "صحيحة ✓" : label(it.art),
    explanation: isRight ? `صحيحة: ${it.why}` : `فيها خطأ — الصحيح: ${correctOf(it)} ${it.why}`,
    vocab: it.vocab, skill: it.skill, coreKeys: [it.key], meta: metaOf(it, w?.err),
  };
}

// 4) اكتب a أو an
function genArtFill(bank: GeneratorBank): GrammarExercise | null {
  const it = itemFrom(bank, { singular: true }); if (!it || !it.art) return null;
  return {
    type: "fill", difficulty: 3,
    question: "اكتب a أو an",
    sentence: blankOf(it), arabic: it.ar, answer: it.art,
    explanation: it.why,
    commonMistake: { wrong: otherArt(it.art), why: wrongArtWhy(it) },
    vocab: it.vocab, skill: it.skill, coreKeys: [it.key], meta: metaOf(it),
  };
}

// 5) صحّح الجملة (اكتبها كاملة)
function genArtCorrect(bank: GeneratorBank): GrammarExercise | null {
  const it = itemFrom(bank); if (!it) return null;
  const w = wrongVersion(it);
  const q = w.err === "drop" ? "الجملة ناقصة — صحّحها" : w.err === "plural" ? "صحّح الخطأ — فيها كلمة زائدة" : "صحّح الخطأ في a / an";
  const why = w.err === "drop"
    ? `بالعربي ما عندنا أداة نكرة، فنقول «${it.ar.replace(/\.$/, "")}» بدونها. لكن بالإنجليزي المفرد لازم قبله a أو an. ${it.why}`
    : it.why;
  // سبب مختصر يظهر إن أعاد كتابة الجملة الخاطئة نفسها (مختلف عن الشرح حتى لا يتكرّر)
  const cmWhy = w.err === "drop" ? `الجملة ما زالت ناقصة: المفرد لازم قبله ${it.art} — ${it.art} ${it.first}.`
    : w.err === "plural" ? `احذف ${w.shown} — "${it.first}" جمع، وa / an معناها «واحد».`
    : wrongArtWhy(it);
  return {
    type: "correct", difficulty: 4, question: q,
    sentence: w.s, arabic: it.ar, answer: correctOf(it),
    explanation: why, commonMistake: { wrong: w.s, why: cmWhy },
    vocab: it.vocab, skill: it.skill, coreKeys: [it.key], meta: metaOf(it, w.err),
  };
}

// 6) رتّب الكلمات
function genArtReorder(bank: GeneratorBank): GrammarExercise | null {
  const it = itemFrom(bank, { singular: true }); if (!it) return null;
  const answer = correctOf(it);
  const words = answer.replace(/\.$/, "").split(" ");
  if (words.length < 4) return null;
  return {
    type: "reorder", difficulty: 3,
    question: "رتّب الكلمات لتكوين جملة صحيحة",
    arabic: it.ar, words, answer,
    explanation: `${it.art} تأتي مباشرة قبل الكلمة اللي تصفها. ${it.why}`,
    vocab: it.vocab, skill: it.skill, coreKeys: [it.key], meta: metaOf(it),
  };
}

// 7) ترجم للإنجليزية
function genArtTranslate(bank: GeneratorBank): GrammarExercise | null {
  const it = itemFrom(bank, { noHour: true }); if (!it) return null;
  return {
    type: "translate", difficulty: 5,
    question: it.art ? "ترجم للإنجليزية — انتبه لـ a / an" : "ترجم للإنجليزية",
    arabic: it.ar, answer: correctOf(it),
    explanation: it.why,
    vocab: it.vocab, skill: it.skill, coreKeys: [it.key], meta: metaOf(it),
  };
}

export const ARTICLE_GENS: Partial<Record<GenName, (b: GeneratorBank) => GrammarExercise | null>> = {
  artChoose: genArtChoose, artArabic: genArtArabic, artJudge: genArtJudge, artJudgeFix: genArtJudgeFix,
  artFill: genArtFill, artCorrect: genArtCorrect, artReorder: genArtReorder, artTranslate: genArtTranslate,
};
