import type { GrammarExercise } from "../types";
import { pick, shuffle } from "../gen-core";
import type { DemonstrativeData, DmNoun } from "../banks/demonstratives-bank";
import { registerRule } from "../kit/registry";
import type { KitItem, KitWrong } from "../kit/rule-kit";

// ════════════════════════════════════════════════════════════════
//  مولّد تمارين «أسماء الإشارة» this / that / these / those
//
//  ما يُخطئ فيه العربي تحديداً:
//   • «هذه» للمفرد المؤنّث ولجمع الأشياء معاً: «هذه سيارات» → ✗ This cars
//   • «تلك» كذلك: «تلك كتب» → ✗ That books
//   • القريب والبعيد: هذا = this · ذلك = that
//   • الفعل والاسم لازم يطابقون: ✗ These is my books · ✗ These book
//  المهارات الخمس (لتغطية اختبار الإتقان):
//   this · that · these · those · agree (is / are والاسم مع الإشارة)
// ════════════════════════════════════════════════════════════════

export type DmSkill = "this" | "that" | "these" | "those" | "agree";
type Dem = "this" | "that" | "these" | "those";

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const PLURAL: Record<Dem, boolean> = { this: false, that: false, these: true, those: true };
const FAR: Record<Dem, boolean> = { this: false, that: true, these: false, those: true };
const NUM_SWAP: Record<Dem, Dem> = { this: "these", these: "this", that: "those", those: "that" };
const FAR_SWAP: Record<Dem, Dem> = { this: "that", that: "this", these: "those", those: "these" };
const def = (ar: string) => (ar === "امرأة" ? "المرأة" : "ال" + ar);
const art = (en: string) => (/^[aeiou]/.test(en) ? "an" : "a");

/** اسم الإشارة العربي — «هذه» و«تلك» تجي لجمع الأشياء أيضاً */
function arDem(dem: Dem, n: DmNoun): string {
  if (dem === "this") return n.g === "m" ? "هذا" : "هذه";
  if (dem === "that") return n.g === "m" ? "ذلك" : "تلك";
  if (dem === "these") return n.human ? "هؤلاء" : "هذه";
  return n.human ? "أولئك" : "تلك";
}

interface Frame { en: (d: string) => string; rest: string; ar: string; noun: string }

/** إطار جملة لاسم الإشارة: «___ is a book.» / «___ car is new.» / «___ are my books.» */
function frameOf(dem: Dem, n: DmNoun, d: DemonstrativeData, forceAdj = false): Frame | null {
  const pl = PLURAL[dem];
  const ad = arDem(dem, n);
  const opts: Frame[] = [];
  if (!pl) {
    if (!forceAdj) {
      if (!["brother", "sister", "friend"].includes(n.en)) opts.push({ en: x => `${x} is ${art(n.en)} ${n.en}.`, rest: `is ${art(n.en)} ${n.en}.`, ar: `${ad} ${n.ar}.`, noun: n.en });
      if (n.my) opts.push({ en: x => `${x} is my ${n.en}.`, rest: `is my ${n.en}.`, ar: `${ad} ${n.my[0]}.`, noun: n.en });
    }
    if (n.adjs.length) {
      const a = d.adjs[pick(n.adjs)];
      opts.push({ en: x => `${x} ${n.en} is ${a.en}.`, rest: `${n.en} is ${a.en}.`, ar: `${ad} ${def(n.ar)} ${a.ar[n.g === "m" ? 0 : 1]}.`, noun: n.en });
    }
  } else {
    if (!forceAdj) {
      if (!["brother", "sister", "friend"].includes(n.en)) opts.push({ en: x => `${x} are ${n.pl}.`, rest: `are ${n.pl}.`, ar: `${ad} ${n.arPl}.`, noun: n.pl });
      if (n.my) opts.push({ en: x => `${x} are my ${n.pl}.`, rest: `are my ${n.pl}.`, ar: `${ad} ${n.my[1]}.`, noun: n.pl });
    }
    if (!n.human && n.adjs.length) {
      const a = d.adjs[pick(n.adjs)];
      // جمع غير العاقل: صفته مفردة مؤنّثة «تلك السيارات قديمة»
      opts.push({ en: x => `${x} ${n.pl} are ${a.en}.`, rest: `${n.pl} are ${a.en}.`, ar: `${ad} ${def(n.arPl)} ${a.ar[1]}.`, noun: n.pl });
    }
    if (n.plPred) opts.push({ en: x => `${x} ${n.pl} are ${n.plPred!.en}.`, rest: `${n.pl} are ${n.plPred!.en}.`, ar: `${ad} ${def(n.arPl)} ${n.plPred.ar}.`, noun: n.pl });
  }
  return opts.length ? pick(opts) : null;
}

interface Item {
  token: string; rest: string; ar: string; skill: DmSkill; dem: Dem; n: DmNoun;
  choices: string[]; why: string;
  wrongs: { token: string; err: string; p: number; why: string }[];
  agree?: "be" | "noun";
}

/** لماذا هذه الإشارة — قريب/بعيد + مفرد/جمع، مع فخّ «هذه / تلك» */
function demWhy(dem: Dem, n: DmNoun, ad: string): string {
  const what = PLURAL[dem] ? `"${n.pl}" جمع` : `"${n.en}" مفرد`;
  const where = FAR[dem] ? "بعيد" : "قريب";
  let w = `«${ad}» — ${what} و${where}، فنقول ${dem}.`;
  if (ad === "هذه" || ad === "تلك") {
    w += PLURAL[dem]
      ? ` «${ad}» بالعربي تجي لجمع الأشياء أيضاً، لكن بالإنجليزي الجمع له ${dem}.`
      : ` «${ad}» بالعربي تجي للجمع أيضاً، لكن هنا "${n.en}" مفرد.`;
  }
  return w;
}

function demItem(d: DemonstrativeData, dem: Dem): Item | null {
  const n = pick(d.nouns);
  const fr = frameOf(dem, n, d); if (!fr) return null;
  const ad = arDem(dem, n);
  const num = NUM_SWAP[dem], far = FAR_SWAP[dem];
  // «هذه / تلك» تلخبط المفرد بالجمع أكثر — نرفع احتمال هذا الخطأ هناك
  const confusing = ad === "هذه" || ad === "تلك";
  return {
    token: dem, rest: fr.rest, ar: fr.ar, skill: dem, dem, n,
    choices: [dem, num, far], why: demWhy(dem, n, ad),
    wrongs: [
      { token: num, err: confusing ? "hadhihi" : "num", p: confusing ? 0.75 : 0.55,
        why: PLURAL[num]
          ? `${num} للجمع — و"${n.en}" هنا مفرد، فنقول ${dem}.`
          : `${num} للمفرد — و"${n.pl}" جمع، فنقول ${dem}.${confusing ? ` (صحيح إن «${ad}» بالعربي تشبه المفرد المؤنّث، لكنها هنا لجمع.)` : ""}` },
      { token: far, err: "far", p: confusing ? 0.25 : 0.45,
        why: FAR[far] ? `${far} للبعيد — «${ad}» للقريب، فنقول ${dem}.` : `${far} للقريب — «${ad}» للبعيد، فنقول ${dem}.` },
    ],
  };
}

/** مطابقة الفعل والاسم: «These are» / «These books» */
function agreeItem(d: DemonstrativeData): Item | null {
  const dem: Dem = pick(["this", "that", "these", "those"]);
  const pl = PLURAL[dem];
  const n = pick(d.nouns.filter(x => (pl ? !x.human || x.plPred : x.adjs.length)));
  const ad = arDem(dem, n);
  const D = cap(dem);
  if (Math.random() < 0.5) {
    const fr = frameOf(dem, n, d); if (!fr) return null;
    const be = pl ? "are" : "is", other = pl ? "is" : "are";
    if (!fr.rest.startsWith(be + " ")) {
      // الإطار فيه اسم بعد الإشارة — نحوّله لنوع «الاسم»
      return nounAgree(d, dem, n);
    }
    const rest = fr.rest.slice(be.length + 1);
    return {
      token: `${dem} ${be}`, rest, ar: fr.ar, skill: "agree", dem, n, agree: "be",
      choices: [`${dem} ${be}`, `${dem} ${other}`, `${NUM_SWAP[dem]} ${be}`],
      why: `${D} ${pl ? "للجمع، فبعدها are" : "للمفرد، فبعدها is"}: ${D} ${be} ${rest.replace(/\.$/, "")}.`,
      wrongs: [
        { token: `${dem} ${other}`, err: "be", p: 0.7, why: `${D} ${pl ? "جمع" : "مفرد"} — فالفعل ${be} مو ${other}.` },
        { token: `${NUM_SWAP[dem]} ${be}`, err: ad === "هذه" || ad === "تلك" ? "hadhihi" : "num",
          p: 0.3, why: `${cap(NUM_SWAP[dem])} ${PLURAL[NUM_SWAP[dem]] ? "للجمع" : "للمفرد"} — و«${ad}» هنا ${pl ? "لجمع" : "لمفرد"}، فنقول ${D}.` },
      ],
    };
  }
  return nounAgree(d, dem, n);
}

function nounAgree(d: DemonstrativeData, dem: Dem, n: DmNoun): Item | null {
  const pl = PLURAL[dem];
  const fr = frameOf(dem, n, d, true); if (!fr) return null;
  const word = pl ? n.pl : n.en, wrongWord = pl ? n.en : n.pl;
  const rest = fr.rest.slice(word.length + 1);
  const D = cap(dem);
  const ad = arDem(dem, n);
  return {
    token: `${dem} ${word}`, rest, ar: fr.ar, skill: "agree", dem, n, agree: "noun",
    choices: [`${dem} ${word}`, `${dem} ${wrongWord}`, `${NUM_SWAP[dem]} ${wrongWord}`],
    why: `${D} ${pl ? `للجمع، فالاسم بعدها جمع: ${dem} ${n.pl}` : `للمفرد، فالاسم بعدها مفرد: ${dem} ${n.en}`}.`,
    wrongs: [
      { token: `${dem} ${wrongWord}`, err: "noun", p: 0.6, why: `${D} ${pl ? "للجمع" : "للمفرد"} — والاسم لازم يطابقها: ${dem} ${word}.` },
      { token: `${NUM_SWAP[dem]} ${wrongWord}`, err: ad === "هذه" || ad === "تلك" ? "hadhihi" : "num", p: 0.4,
        why: `«${ad} ${pl ? def(n.arPl) : def(n.ar)}» ${pl ? "جمع" : "مفرد"} — فنقول ${dem} ${word}.` },
    ],
  };
}

// ── اختيار المهارة حسب نطاق المرحلة ──
const ALLOWED: Record<NonNullable<DemonstrativeData["scope"]>, [DmSkill, number][]> = {
  basic: [["this", 0.5], ["these", 0.5]],
  far: [["this", 0.15], ["these", 0.15], ["that", 0.35], ["those", 0.35]],
  all: [["this", 0.14], ["that", 0.14], ["these", 0.16], ["those", 0.16], ["agree", 0.4]],
};
function chooseSkill(d: DemonstrativeData): DmSkill {
  if (d.force) return d.force as DmSkill;
  const list = ALLOWED[d.scope ?? "all"];
  let r = Math.random();
  for (const [s, w] of list) { if ((r -= w) <= 0) return s; }
  return list[list.length - 1][0];
}

function pickWrong(it: Item) {
  let r = Math.random() * it.wrongs.reduce((s, w) => s + w.p, 0);
  for (const w of it.wrongs) { if ((r -= w.p) <= 0) return w; }
  return it.wrongs[it.wrongs.length - 1];
}

function toKit(it: Item): KitItem {
  const show = (t: string) => cap(t.toLowerCase());
  const render = (t: string | null) => `${show(t ?? it.wrongs[0].token)} ${it.rest}`;
  const sentence = render(it.token);
  const whyOf = (t: string | null) => it.wrongs.find(w => w.token === (t ?? it.wrongs[0].token).toLowerCase())?.why ?? it.wrongs[0].why;
  return {
    render,
    blank: `___ ${it.rest}`,
    token: show(it.token), ar: it.ar, skill: it.skill, why: it.why,
    key: `dm|${it.n.en}|${PLURAL[it.dem] ? "pl" : "sg"}`,
    vocab: { en: it.n.en, ar: it.n.ar },
    meta: { topic: "demonstratives", dem: it.dem, plural: PLURAL[it.dem], far: FAR[it.dem], thing: !it.n.human, arDem: arDem(it.dem, it.n), agree: it.agree },
    choices: shuffle(it.choices).map(show),
    chooseQ: it.agree === "be" ? "اختر الإشارة مع الفعل الصحيح" : it.agree === "noun" ? "اختر الصحيح" : "اختر اسم الإشارة الصحيح",
    fillQ: it.agree === "be" ? "اكتب اسم الإشارة مع is أو are"
      : it.agree === "noun" ? `اكتب اسم الإشارة مع "${it.n.en}" بالشكل الصحيح` : "اكتب this أو that أو these أو those",
    strict: Array.from(new Set(sentence.toLowerCase().replace(/[.]/g, "").split(" "))),
    wrong: () => { const w = pickWrong(it); return { token: show(w.token), err: w.err }; },
    wrongWhy: (w: KitWrong) => whyOf(w.token),
    fixChoices: shown => it.choices.map(show).filter(c => c !== shown).slice(0, 2),
    label: t => t ?? show(it.wrongs[0].token),
  };
}

// ═════════ تسجيل القاعدة في القالب ═════════
registerRule<DemonstrativeData>({
  prefix: "dm",
  topic: "demonstratives",
  data: bank => (bank.kit ? { ...(bank.kit.data as DemonstrativeData), scope: bank.kit.scope as DemonstrativeData["scope"], force: bank.kit.force } : undefined),
  build: d => {
    const sk = chooseSkill(d);
    const it = sk === "agree" ? agreeItem(d) : demItem(d, sk);
    return it ? toKit(it) : null;
  },
  reorderMin: 4,
  texts: {
    choose: "اختر اسم الإشارة الصحيح",
    fill: "اكتب this أو that أو these أو those",
    translate: () => "ترجم للإنجليزية — انتبه لاسم الإشارة",
    correct: err => (err === "be" ? "صحّح الخطأ — is ولا are؟" : err === "noun" ? "صحّح الخطأ — مفرد ولا جمع؟"
      : err === "far" ? "صحّح الخطأ — قريب ولا بعيد؟" : "صحّح اسم الإشارة"),
  },
}, {
  // ── نصائح البومة لهذه القاعدة ──
  classify: (ex: GrammarExercise, userAnswer: string) => {
    const m = ex.meta ?? {};
    if (ex.options?.length === 2 && ex.options[0].startsWith("صحيحة")) return "dm-judge";
    if (ex.type === "reorder") return "order";
    const raw = userAnswer.trim().toLowerCase();
    const byErr: Record<string, string> = { hadhihi: "dm-hadhihi", num: "dm-num", far: "dm-far", be: "dm-be", noun: "dm-noun" };
    if (raw.startsWith("صحيحة")) return byErr[m.err ?? ""] ?? "dm-general";
    const words = raw.replace(/[.,!?]/g, "").split(/\s+/);
    const w = words[0] as Dem, right = m.dem as Dem;
    if (!right || !(w in PLURAL)) return "dm-general";
    if (w !== right) {
      if (PLURAL[w] !== PLURAL[right]) return (m.arDem === "هذه" || m.arDem === "تلك") ? "dm-hadhihi" : "dm-num";
      return "dm-far";
    }
    const ans = ex.answer.toLowerCase().replace(/[.]/g, "").split(" ");
    if (words[1] && words[1] !== ans[1]) return ["is", "are"].includes(words[1]) ? "dm-be" : "dm-noun";
    return "dm-general";
  },
  general: "dm-general",
  tips: {
    "dm-hadhihi": { title: "«هذه» مو دائماً this", patternTitle: "لاحظت شي",
      body: "بالعربي «هذه» للمفرد المؤنّث (هذه سيارة) ولجمع الأشياء (هذه سيارات)، و«تلك» كذلك. بالإنجليزي: واحد → this / that، أكثر → these / those.",
      patternBody: "أكثر من مرة «هذه» أو «تلك» لخبطتك. شوف الاسم اللي بعدها: مفرد ولا جمع؟",
      examples: [{ text: "هذه سيارة = This is a car.", ok: true }, { text: "هذه سيارات = These are cars.", ok: true }, { text: "This cars", ok: false }] },
    "dm-num": { title: "واحد ولا أكثر؟", patternTitle: "لاحظت شي",
      body: "this و that لشي واحد. these و those لأكثر من واحد.",
      examples: [{ text: "this book · these books", ok: true }, { text: "that car · those cars", ok: true }] },
    "dm-far": { title: "قريب ولا بعيد؟",
      body: "هذا / هذه / هؤلاء = قريب → this · these. ذلك / تلك / أولئك = بعيد → that · those.",
      examples: [{ text: "هذا كتاب = This is a book.", ok: true }, { text: "ذلك كتاب = That is a book.", ok: true }] },
    "dm-be": { title: "is للمفرد · are للجمع",
      body: "this و that بعدها is. these و those بعدها are.",
      examples: [{ text: "These is my books.", ok: false }, { text: "These are my books.", ok: true }, { text: "That is my car.", ok: true }] },
    "dm-noun": { title: "الاسم يطابق الإشارة",
      body: "بعد this / that اسم مفرد، وبعد these / those اسم جمع.",
      examples: [{ text: "These book", ok: false }, { text: "These books", ok: true }, { text: "That car", ok: true }] },
    "dm-judge": { title: "اقرأها بتمهّل",
      body: "ثلاث أسئلة: قريب ولا بعيد؟ واحد ولا أكثر؟ والفعل والاسم يطابقون الإشارة؟",
      examples: [{ text: "Those cars are old.", ok: true }, { text: "This are my keys.", ok: false }] },
    "dm-general": { title: "خذ نفَس",
      body: "قريب + واحد = this · بعيد + واحد = that · قريب + أكثر = these · بعيد + أكثر = those.",
      examples: [{ text: "this book" }, { text: "that book" }, { text: "these books" }, { text: "those books" }] },
  },
});
