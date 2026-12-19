import type { GrammarExercise } from "../types";
import { pick, shuffle } from "../gen-core";
import { QW_SCENES, type QwData } from "../banks/question-words-bank";
import type { Prep, RefId, TargetId, SceneSpec } from "../scene-types";
import { registerRule } from "../kit/registry";
import type { KitItem, KitWrong, KitNeeds } from "../kit/rule-kit";

// ════════════════════════════════════════════════════════════════
//  مولّد تمارين «أدوات السؤال» — What · Where · Who
//
//  كل تمرين حوار: سؤال + جوابه (فقاعة تحت السؤال). الجواب يحدد الأداة:
//   شي → What · مكان → Where · شخص → Who
//  ما يُخطئ فيه العربي تحديداً:
//   • السؤال بدون is/are (من «أين القطة؟»):  ✗ Where the cat?
//   • ترتيب الجملة الخبرية في السؤال:        ✗ Where the cat is?
//   • is مع الجمع و you:                     ✗ Where is the keys? · ✗ Where is you?
//   • What للأشخاص أو Who للأشياء:          ✗ What is he? — He is my brother.
//  المهارات: what · where · who · form (is / are والترتيب)
// ════════════════════════════════════════════════════════════════

export type QwSkill = "what" | "where" | "who" | "form";
type W = "What" | "Where" | "Who";
type Pron = "it" | "he" | "she" | "they" | "i";
type Num = "sg" | "pl" | "you";

const W_AR: Record<W, string> = { What: "ما / ماذا", Where: "أين", Who: "مَن" };
const W_KIND: Record<W, string> = { What: "شي", Where: "مكان", Who: "شخص" };
const W_ABOUT: Record<W, string> = { What: "نسأل فيها عن الشي", Where: "نسأل فيها عن المكان", Who: "نسأل فيها عن الشخص" };
const WORDS: W[] = ["What", "Where", "Who"];
const BE = ["is", "are", "am"];

interface Q {
  w: W; be: "is" | "are"; rest: string; ar: string; reply: string; pron: Pron; num: Num;
  fam: string; skill: Exclude<QwSkill, "form">;
  art?: { en: string; ar: string }; scene?: SceneSpec;
  noOrder?: boolean; noTranslate?: boolean;
  subj: string;                    // الشي المسؤول عنه (لشرح is / are)
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const a = (t: { en: string; an?: boolean }) => `${t.an ? "an" : "a"} ${t.en}`;
const PR: Record<Pron, string> = { it: "It", he: "He", she: "She", they: "They", i: "I" };
const beOf = (p: Pron) => (p === "they" ? "are" : p === "i" ? "am" : "is");

// ── بناء حوار من كل عائلة ──
function sceneQ(): Q | null {
  const preps = (Object.keys(QW_SCENES.ok) as Prep[]);
  const prep = pick(preps);
  const refs = Object.entries(QW_SCENES.ok[prep]!) as [RefId, TargetId[]][];
  const [ref, ts] = pick(refs); const t = pick(ts);
  const tw = QW_SCENES.targets[t];
  return { w: "Where", be: "is", rest: `the ${tw.en}`, ar: `أين ${tw.ar}؟`, reply: `It is ${prep} the ${QW_SCENES.refs[ref].en}.`,
    pron: "it", num: "sg", fam: "scene", skill: "where", scene: { target: t, prep, ref }, subj: `the ${tw.en}` };
}

const FAMS: Record<string, (d: QwData) => Q | null> = {
  // ── What ──
  this: d => { const t = pick(d.things); return { w: "What", be: "is", rest: "this", ar: "ما هذا؟", reply: `It is ${a(t)}.`, pron: "it", num: "sg", fam: "this", skill: "what", art: { en: t.en, ar: t.ar }, subj: "this" }; },
  that: d => { const t = pick(d.things); return { w: "What", be: "is", rest: "that", ar: "ما ذلك؟", reply: `It is ${a(t)}.`, pron: "it", num: "sg", fam: "that", skill: "what", art: { en: t.en, ar: t.ar }, subj: "that" }; },
  in: d => {
    const c = pick(d.containers); const f = pick(c.fits); const t = d.things.find(x => x.en === f)!;
    return { w: "What", be: "is", rest: `in the ${c.en}`, ar: `ماذا يوجد في ${c.ar}؟`, reply: `It is ${a(t)}.`, pron: "it", num: "sg", fam: "in", skill: "what", art: { en: t.en, ar: t.ar }, noOrder: true, subj: "what" };
  },
  name: d => { const n = pick(d.names); return { w: "What", be: "is", rest: "your name", ar: "ما اسمك؟", reply: `My name is ${n.en}.`, pron: "i", num: "sg", fam: "name", skill: "what", art: { en: "name", ar: "اسم" }, subj: "your name" }; },
  hisname: d => { const n = pick(d.names.filter(x => x.g === "m")); return { w: "What", be: "is", rest: "his name", ar: "ما اسمه؟", reply: `His name is ${n.en}.`, pron: "he", num: "sg", fam: "hisname", skill: "what", art: { en: "boy", ar: "ولد" }, subj: "his name" }; },
  hername: d => { const n = pick(d.names.filter(x => x.g === "f")); return { w: "What", be: "is", rest: "her name", ar: "ما اسمها؟", reply: `Her name is ${n.en}.`, pron: "she", num: "sg", fam: "hername", skill: "what", art: { en: "girl", ar: "بنت" }, subj: "her name" }; },
  these: d => { const t = pick(d.pluralThings); return { w: "What", be: "are", rest: "these", ar: "ما هذه الأشياء؟", reply: `They are ${t.en}.`, pron: "they", num: "pl", fam: "these", skill: "what", noTranslate: true, subj: "these" }; },
  // ── Where ──
  scene: () => sceneQ(),
  person: d => { const n = pick(d.names); const p = pick(d.places); const pr: Pron = n.g === "m" ? "he" : "she";
    return { w: "Where", be: "is", rest: n.en, ar: `أين ${n.ar}؟`, reply: `${PR[pr]} is ${p.en}.`, pron: pr, num: "sg", fam: "person", skill: "where", subj: n.en }; },
  you: d => { const p = pick(d.places.filter(x => x.en !== "at work")); return { w: "Where", be: "are", rest: "you", ar: "أين أنت؟", reply: `I am ${p.en}.`, pron: "i", num: "you", fam: "you", skill: "where", subj: "you" }; },
  plural: d => { const t = pick(d.plurals); return { w: "Where", be: "are", rest: `the ${t.en}`, ar: `أين ${t.ar}؟`, reply: `They are ${pick(t.at)}.`, pron: "they", num: "pl", fam: "plural", skill: "where", subj: `the ${t.en}` }; },
  mine: d => { const t = pick(d.mine); const th = d.things.find(x => x.en === t.en);
    return { w: "Where", be: "is", rest: `my ${t.en}`, ar: `أين ${t.ar}؟`, reply: `It is ${t.at}.`, pron: "it", num: "sg", fam: "mine", skill: "where", art: th ? { en: th.en, ar: th.ar } : undefined, subj: `my ${t.en}` }; },
  // ── Who ──
  he: d => { const r = pick(d.rel.m); return { w: "Who", be: "is", rest: "he", ar: "من هو؟", reply: `He is my ${r.en}.`, pron: "he", num: "sg", fam: "he", skill: "who", art: { en: r.en, ar: r.ar.replace(/ي$/, "") }, subj: "he" }; },
  she: d => { const r = pick(d.rel.f); return { w: "Who", be: "is", rest: "she", ar: "من هي؟", reply: `She is my ${r.en}.`, pron: "she", num: "sg", fam: "she", skill: "who", art: { en: r.en, ar: r.ar.replace(/ي$/, "") }, subj: "she" }; },
  thatp: d => { const t = pick(d.that); const pr: Pron = t.g === "m" ? "he" : "she";
    return { w: "Who", be: "is", rest: `that ${t.en}`, ar: t.ar, reply: `${PR[pr]} is my ${t.rel}.`, pron: pr, num: "sg", fam: "thatp", skill: "who", art: { en: t.en, ar: t.ar.replace(/^من (ذلك|تلك) /, "").replace(/؟$/, "") }, subj: `that ${t.en}` }; },
  they: d => { const r = pick(d.rel.pl); return { w: "Who", be: "are", rest: "they", ar: "من هم؟", reply: `They are my ${r.en}.`, pron: "they", num: "pl", fam: "they", skill: "who", art: { en: r.en.replace(/s$/, ""), ar: r.ar }, subj: "they" }; },
  teacher: d => { const n = pick(d.names); return { w: "Who", be: "is", rest: "your teacher", ar: n.g === "m" ? "من معلّمك؟" : "من معلّمتك؟",
    reply: `${n.g === "m" ? "Mr." : "Ms."} ${n.en}.`, pron: n.g === "m" ? "he" : "she", num: "sg", fam: "teacher", skill: "who", art: { en: "teacher", ar: "معلّم" }, subj: "your teacher" }; },
};
const BY_SKILL: Record<Exclude<QwSkill, "form">, string[]> = {
  what: ["this", "that", "in", "name", "hisname", "hername", "these"],
  where: ["scene", "scene", "person", "you", "plural", "mine"],
  who: ["he", "she", "thatp", "they", "teacher"],
};
// أسئلة الشكل: نصفها بـ are (الجمع و you) لأنها مكان الخطأ
const FORM_FAMS = ["plural", "you", "they", "these", "plural", "you", "they", "scene", "person", "this", "name", "thatp", "mine"];

const ALLOWED: Record<NonNullable<QwData["scope"]>, [QwSkill, number][]> = {
  words: [["what", 0.34], ["where", 0.33], ["who", 0.33]],
  mixed: [["what", 0.2], ["where", 0.2], ["who", 0.2], ["form", 0.4]],
  all: [["what", 0.18], ["where", 0.18], ["who", 0.18], ["form", 0.46]],
};
function chooseSkill(d: QwData): QwSkill {
  if (d.force) return d.force as QwSkill;
  const list = ALLOWED[d.scope ?? "all"];
  let r = Math.random();
  for (const [s, w] of list) { if ((r -= w) <= 0) return s; }
  return list[list.length - 1][0];
}

function buildQ(d: QwData, skill: QwSkill, needs: KitNeeds): Q | null {
  for (let t = 0; t < 12; t++) {
    const fam = skill === "form" ? pick(FORM_FAMS) : pick(BY_SKILL[skill]);
    const q = FAMS[fam](d); if (!q) continue;
    if (needs.forTranslate && q.noTranslate) continue;
    if (needs.forReorder && `${q.w} ${q.be} ${q.rest}`.split(" ").length < 4) continue;
    if (skill === "form" && needs.forReorder && q.noOrder) continue;
    return q;
  }
  return null;
}

const numAr = (q: Q) => (q.num === "you" ? "مع you" : q.num === "pl" ? `${q.subj} جمع` : `${q.subj} مفرد`);

function toKit(q: Q, skill: QwSkill): KitItem {
  const S = (w: string, be: string) => `${w} ${be} ${q.rest}?`;
  const right = S(q.w, q.be);
  const orderS = `${q.w} ${q.rest} ${q.be}?`;
  const nobeS = `${q.w} ${q.rest}?`;
  const isName = /name$/.test(q.rest);
  const whyWord = isName
    ? `What = ما — نسأل عن الاسم بـ What (حتى لو الاسم لشخص)، والجواب «${q.reply}».`
    : `${q.w} = ${W_AR[q.w]} — ${W_ABOUT[q.w]}، والجواب «${q.reply}» ${W_KIND[q.w]}.`;
  const whyBe = q.num === "sg"
    ? `${q.subj} مفرد ← is. وفي السؤال is تجي قبل ${q.subj}: ${right}`
    : `${numAr(q)} ← are. وفي السؤال are تجي قبل ${q.subj}: ${right}`;
  const why = skill === "form" ? whyBe : whyWord;
  const whyOrder = `في السؤال ${q.be} تجي قبل ${q.subj}: ${right} — أما «${orderS.replace(/\?$/, "")}» فترتيب جملة عادية مو سؤال.`;
  const whyNobe = `بالعربي «${q.ar}» بدون فعل، لكن بالإنجليزي لازم ${q.be}: ${right}`;
  const whyAgree = (shown: string) => shown === "am" ? `am مع I بس — ${numAr(q)} ← ${q.be}: ${right}` : `${numAr(q)} ← ${q.be} مو ${shown}: ${right}`;
  const whyW = (x: string) => isName
    ? `«${x} is ${q.rest}?» خطأ — نسأل عن الاسم دائماً بـ What: ${right}`
    : `${x} = ${W_AR[x as W]} — ${W_ABOUT[x as W]}. والجواب «${q.reply}» ${W_KIND[q.w]}، فنسأل بـ ${q.w}.`;
  const base = {
    ar: q.ar, reply: q.reply, art: q.scene ? undefined : q.art, scene: q.scene,
    key: `qw|${q.fam}|${q.rest}|${q.reply}`,
    vocab: { en: q.w.toLowerCase(), ar: W_AR[q.w] },
    meta: { topic: "question-words" as const, qw: q.w, be: q.be },
    strict: ["what", "where", "who", "is", "are"],
    replies: () => replyOptions(q),
  };

  if (skill === "form") {
    const render = (t: string | null) => (t === null ? nobeS : t === "!order" ? orderS : S(q.w, t));
    const other = q.be === "is" ? "are" : "is";
    return {
      ...base, render, blank: S(q.w, "___"), token: q.be, skill, why,
      choices: shuffle(BE),
      chooseQ: "اختر الفعل المناسب للسؤال", fillQ: "اكتب is أو are",
      wrong: () => {
        const r = Math.random();
        if (r < 0.4) return { token: other, err: "agree" };
        if (r < 0.65) return { token: null, err: "nobe" };
        return q.noOrder ? { token: other, err: "agree" } : { token: "!order", err: "order" };
      },
      wrongFix: () => (Math.random() < 0.6 ? { token: other, err: "agree" } : { token: null, err: "nobe" }),
      wrongWhy: (w: KitWrong) => (w.token === null ? whyNobe : w.token === "!order" ? whyOrder : whyAgree(w.token)),
      fixChoices: shown => BE.filter(c => c !== shown).slice(0, 2),
      label: t => t ?? "بدون فعل",
    };
  }

  const render = (t: string | null) =>
    t === null ? (q.noOrder ? nobeS : orderS) : t === "!order" ? orderS : t === "!nobe" ? nobeS : S(t, q.be);
  const others = WORDS.filter(x => x !== q.w);
  return {
    ...base, render, blank: S("___", q.be), token: q.w, skill, why,
    choices: shuffle(WORDS),
    chooseQ: "اختر أداة السؤال المناسبة للجواب", fillQ: "اكتب أداة السؤال: What أو Where أو Who",
    wrong: () => {
      const r = Math.random();
      if (r < 0.7) return { token: pick(others), err: q.w === "Who" ? "who" : "word" };
      if (r < 0.88 && !q.noOrder) return { token: "!order", err: "order" };
      return { token: "!nobe", err: "nobe" };
    },
    wrongFix: () => ({ token: pick(others), err: q.w === "Who" ? "who" : "word" }),
    wrongWhy: (w: KitWrong) =>
      w.token === null ? (q.noOrder ? whyNobe : whyOrder) : w.token === "!order" ? whyOrder : w.token === "!nobe" ? whyNobe : whyW(w.token),
    fixChoices: shown => WORDS.filter(c => c !== shown).slice(0, 2),
    label: t => t ?? q.w,
  };
}

// ── «اختر الجواب المناسب»: جواب مكان / شي / شخص بنفس الضمير قدر الإمكان ──
const THING_AT = ["on the table", "in the bag", "under the chair", "in the box"];
const PLACES = ["at school", "at home", "in the garden", "in the kitchen"];
const MREL = ["brother", "teacher", "friend"], FREL = ["sister", "teacher", "friend"];
const THINGS = ["a pen", "a book", "a key", "an apple", "a phone"];
function replyFor(kind: W, p: Pron): string {
  if (kind === "What") return p === "they" ? `They are ${pick(["apples", "books", "keys"])}.` : `It is ${pick(THINGS)}.`;
  if (kind === "Where") {
    if (p === "it") return `It is ${pick(THING_AT)}.`;
    if (p === "i") return `I am ${pick(PLACES)}.`;
    return `${PR[p]} ${beOf(p)} ${pick(PLACES)}.`;
  }
  if (p === "she") return `She is my ${pick(FREL)}.`;
  if (p === "they") return `They are my ${pick(["friends", "brothers"])}.`;
  return `He is my ${pick(MREL)}.`;
}
function replyOptions(q: Q) {
  const wrongs: { text: string; why: string }[] = [];
  for (const k of shuffle(WORDS.filter(x => x !== q.w))) {
    // نفس الضمير يخلّي الخيار مقنع — ما عدا أسئلة الشي (What) نجيب لها جواب شخص بضمير بشري
    const p: Pron = k === "Who" && (q.pron === "it" || q.pron === "i") ? "he" : k === "What" && q.pron !== "they" ? "it" : q.pron;
    let text = replyFor(k, p);
    for (let i = 0; i < 5 && (text === q.reply || wrongs.some(w => w.text === text)); i++) text = replyFor(k, p);
    if (text === q.reply) return null;
    wrongs.push({ text, why: `«${text}» ${W_KIND[k]} — يجاوب سؤال ${k}. والسؤال بـ ${q.w} (${W_AR[q.w]}) يسأل عن ${W_KIND[q.w]}.` });
  }
  return { right: q.reply, wrongs, why: `${q.w} = ${W_AR[q.w]} — ${W_ABOUT[q.w]}، فالجواب المناسب «${q.reply}».` };
}

const toks = (s: string) => s.toLowerCase().replace(/[.,!?]/g, " ").replace(/\s+/g, " ").trim().split(" ");

// ═════════ تسجيل القاعدة في القالب ═════════
registerRule<QwData>({
  prefix: "qw",
  topic: "question-words",
  data: bank => (bank.kit ? { ...(bank.kit.data as QwData), scope: bank.kit.scope as QwData["scope"], force: bank.kit.force } : undefined),
  build: (d, needs) => { const sk = chooseSkill(d); const q = buildQ(d, sk, needs); return q ? toKit(q, sk) : null; },
  reorderMin: 3,
  texts: {
    choose: "اختر أداة السؤال المناسبة للجواب",
    fill: "اكتب أداة السؤال",
    arabic: "اختر السؤال الصحيح",
    judge: "هل السؤال صحيح ويناسب الجواب؟",
    judgeFix: "هل السؤال صحيح؟ إذا فيه خطأ اختر التصحيح",
    reorder: "رتّب الكلمات لتكوين سؤال صحيح",
    translate: () => "ترجم السؤال للإنجليزية",
    correct: err => (err === "word" || err === "who" ? "السؤال ما يناسب الجواب — صحّحه" : err === "order" ? "ترتيب السؤال غلط — صحّحه" : err === "nobe" ? "السؤال ناقص كلمة — صحّحه" : "صحّح الخطأ في السؤال"),
  },
}, {
  // ── نصائح البومة لهذه القاعدة ──
  classify: (ex: GrammarExercise, userAnswer: string) => {
    const m = ex.meta ?? {};
    const byErr: Record<string, string> = { word: "qw-word", who: "qw-who", order: "qw-order", nobe: "qw-be", agree: "qw-agree" };
    if (ex.question === "اختر الجواب المناسب للسؤال") return "qw-match";
    if (ex.options?.length === 2 && ex.options[0].startsWith("صحيحة")) return "qw-judge";
    const nameQ = /name\?$/.test(ex.sentence ?? ex.answer);
    if (nameQ && (m.err === "word" || m.err === "who")) { if (userAnswer.trim().startsWith("صحيحة") || ex.options?.[0]?.startsWith("صحيحة")) return "qw-name"; }
    if (userAnswer.trim().startsWith("صحيحة")) return byErr[m.err ?? ""] ?? "qw-judge";
    if (ex.options?.[0]?.startsWith("صحيحة")) return ex.answer.startsWith("صحيحة") ? "qw-judge" : byErr[m.err ?? ""] ?? "qw-general";
    if (ex.type === "reorder") return "qw-order";
    const full = ex.sentence?.includes("___") ? ex.sentence.replace("___", userAnswer) : userAnswer;
    const u = toks(full);
    const first = u[0];
    if (["what", "where", "who"].includes(first) && m.qw && first !== m.qw.toLowerCase() && u.includes("name")) return "qw-name";
    if (["what", "where", "who"].includes(first) && m.qw && first !== m.qw.toLowerCase()) return m.qw === "Who" || first === "who" ? "qw-who" : "qw-word";
    const be = u.find(x => BE.includes(x));
    if (!be) return u.length >= 2 ? "qw-be" : "qw-general";
    if (u[1] !== be && u[u.length - 1] === be) return "qw-order";
    if (m.be && be !== m.be) return "qw-agree";
    return "qw-general";
  },
  general: "qw-general",
  tips: {
    "qw-word": { title: "شوف الجواب", patternTitle: "لاحظت شي",
      body: "الجواب يقول لك الأداة: شي → What · مكان → Where · شخص → Who.",
      patternBody: "أكثر من مرة اخترت أداة ما تناسب الجواب. اقرأ الجواب أول: هو شي؟ مكان؟ ولا شخص؟",
      examples: [{ text: "What is this? — It is a pen.", ok: true }, { text: "Where is Ali? — He is at school.", ok: true }, { text: "Who is she? — She is my sister.", ok: true }] },
    "qw-who": { title: "Who للأشخاص", patternTitle: "لاحظت شي",
      body: "إذا الجواب شخص (أخوي، معلّمي، صديقي) نسأل بـ Who. و What للأشياء.",
      examples: [{ text: "What is he? — He is my brother.", ok: false }, { text: "Who is he? — He is my brother.", ok: true }] },
    "qw-name": { title: "الاسم بـ What",
      body: "نسأل عن الاسم دائماً بـ What — حتى لو كان اسم شخص.",
      examples: [{ text: "Who is your name?", ok: false }, { text: "What is your name?", ok: true }, { text: "What is his name?", ok: true }] },
    "qw-be": { title: "لا تنسَ is / are", patternTitle: "لاحظت شي",
      body: "بالعربي «أين القطة؟» بدون فعل. بالإنجليزي لازم is أو are بعد أداة السؤال.",
      examples: [{ text: "Where the cat?", ok: false }, { text: "Where is the cat?", ok: true }] },
    "qw-order": { title: "ترتيب السؤال", patternTitle: "لاحظت شي",
      body: "في السؤال: الأداة ثم is / are ثم الشي. الفعل يتقدّم على الشي.",
      patternBody: "تكرر معك ترتيب الجملة العادية داخل السؤال. تذكّر: Where + is + the cat?",
      examples: [{ text: "Where the cat is?", ok: false }, { text: "Where is the cat?", ok: true }, { text: "What is your name?", ok: true }] },
    "qw-agree": { title: "is للمفرد · are للجمع",
      body: "مثل قاعدة to be: مفرد → is، جمع و you و they → are.",
      examples: [{ text: "Where is the keys?", ok: false }, { text: "Where are the keys?", ok: true }, { text: "Where are you?", ok: true }] },
    "qw-match": { title: "الجواب يطابق الأداة",
      body: "Where يسأل عن مكان → الجواب مكان. Who عن شخص → الجواب شخص. What عن شي → الجواب شي.",
      examples: [{ text: "Where is the cat? — It is on the bed.", ok: true }, { text: "Where is the cat? — It is a cat.", ok: false }] },
    "qw-judge": { title: "افحص السؤال خطوتين",
      body: "١) الأداة تناسب الجواب؟ ٢) فيه is / are بعد الأداة، وقبل الشي؟",
      examples: [{ text: "Who is your teacher?", ok: true }, { text: "Where the keys are?", ok: false }] },
    "qw-general": { title: "خذ نفَس",
      body: "السؤال: الأداة + is / are + الشي؟",
      examples: [{ text: "What is this?" }, { text: "Where are the keys?" }, { text: "Who is she?" }] },
  },
});
