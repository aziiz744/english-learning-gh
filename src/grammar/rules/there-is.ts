import type { GrammarExercise } from "../types";
import { pick, shuffle } from "../gen-core";
import type { ThereData, ThNoun, ThPlace } from "../banks/there-is-bank";
import { registerRule } from "../kit/registry";
import type { KitItem, KitWrong, KitNeeds } from "../kit/rule-kit";

// ════════════════════════════════════════════════════════════════
//  مولّد تمارين «يوجد: there is / there are»
//
//  ما يُخطئ فيه العربي تحديداً:
//   • حذف There: بالعربي «في الغرفة سرير» / «فيه سرير» → ✗ Is a bed in the room.
//   • It is / They are مكان There is / There are: ✗ It is a book on the table.
//   • has / have (من «فيه» و«عنده»): ✗ There has a book.
//   • is / are مع المفرد والجمع: ✗ There is three books · ✗ There are a book
//   • حذف a / an: ✗ There is book on the table.
//   • النفي: لا يوجد = There isn't a… / There aren't any…
//  المهارات الخمس (لتغطية اختبار الإتقان):
//   is · are · there (لا تحذف There) · noun (الاسم بعدها) · neg (النفي)
// ════════════════════════════════════════════════════════════════

export type ThSkill = "is" | "are" | "there" | "noun" | "neg";

const art = (en: string) => (/^[aeiou]/.test(en) ? "an" : "a");
const AR_NUM: Record<string, [string, string]> = {
  three: ["ثلاثة", "ثلاث"], four: ["أربعة", "أربع"], five: ["خمسة", "خمس"],
};
const NUMS = ["two", "three", "four", "five", "some"];

/** «كتابان» · «ثلاثة كتب» · «بعض الكتب» */
function arCount(n: ThNoun, num: string): string {
  if (num === "two") return n.arDual;
  if (num === "some") return `بعض ال${n.arColl ?? n.arPl}`;
  return `${AR_NUM[num][n.g === "m" ? 0 : 1]} ${n.arPl}`;
}

interface Wrong { token: string; err: string; p: number; why: string }
interface Item {
  pre: string; token: string; post: string;     // الجملة = pre + token + post
  ar: string; skill: ThSkill; choices: string[]; wrongs: Wrong[]; why: string;
  n: ThNoun; plural: boolean; neg: boolean;
}

/** جملة أساسية: الشي + المكان + الترجمة (بترتيبين عربيين: «هناك كتاب على الطاولة» / «على الطاولة كتاب») */
function base(d: ThereData, plural: boolean, neg: boolean, needs: KitNeeds) {
  const n = pick(d.nouns);
  const place: ThPlace = d.places[pick(n.places)];
  const num = plural ? pick(neg ? ["any"] : NUMS) : "";
  const en = plural ? (neg ? `any ${n.pl}` : `${num} ${n.pl}`) : `${art(n.en)} ${n.en}`;
  const count = plural ? (neg ? n.arColl ?? n.arPl : arCount(n, num)) : n.ar;
  // ترتيب عربي «في الغرفة سرير» يُبرز الفخّ — نتجنّبه في الترجمة الحرّة حتى لا تتعدّد الإجابات
  const arabicOrder = !neg && !needs.forTranslate && Math.random() < 0.35;
  const human = n.en === "student";
  const ar = neg
    // «لا توجد» للمؤنّث وجمع الأشياء · «لا يوجد» للمذكّر والعاقل واسم الجنس (بيض)
    ? `${(plural ? !human && !n.arColl : n.g === "f") ? "لا توجد" : "لا يوجد"} ${count} ${place.ar}.`
    : arabicOrder ? `${place.ar} ${count}.` : `هناك ${count} ${place.ar}.`;
  return { n, place, en, num, ar, arabicOrder };
}

const ORDER_NOTE = (ar: string) => ` وانتبه: بالعربي نبدأ بالمكان «${ar.replace(/\.$/, "")}»، لكن بالإنجليزي نبدأ بـ There.`;

function beItem(d: ThereData, skill: "is" | "are" | "there", needs: KitNeeds): Item {
  const plural = skill === "are" || (skill === "there" && Math.random() < 0.5);
  const b = base(d, plural, false, needs);
  const be = plural ? "are" : "is";
  const other = plural ? "is" : "are";
  const tok = `there ${be}`;
  const what = plural ? `"${b.en}" جمع` : `"${b.en}" شي واحد`;
  const note = b.arabicOrder ? ORDER_NOTE(b.ar) : "";
  const wrongs: Wrong[] = skill === "there"
    ? [
      { token: be, err: "drop", p: 0.55, why: `بالعربي نقول «${b.ar.replace(/\.$/, "")}» بدون كلمة قبلها، لكن بالإنجليزي لازم نبدأ بـ There: There ${be}…` },
      { token: `there ${plural ? "have" : "has"}`, err: "have", p: 0.45, why: `${plural ? "have" : "has"} للملكية («عنده»). للوجود («هناك / فيه») نستخدم ${be}: There ${be}.` },
    ]
    : [
      { token: `there ${other}`, err: "agree", p: 0.55, why: plural ? `There is للشي الواحد — و${what}، فنقول There are.` : `There are للجمع — و${what}، فنقول There is.` },
      { token: plural ? "they are" : "it is", err: "it", p: 0.45, why: plural
        ? `They are = «هم / هي» عن أشياء معروفة. للوجود («هناك») نقول There are.`
        : `It is = «هو / هي» عن شي معروف. للوجود («هناك / يوجد») نقول There is.` },
    ];
  return {
    pre: "", token: tok, post: `${b.en} ${b.place.en}.`, ar: b.ar, skill, n: b.n, plural, neg: false,
    choices: [tok, ...wrongs.map(w => w.token)],
    wrongs,
    why: skill === "there"
      ? `«هناك / يوجد» بالإنجليزي There ${be} — ولازم There في أول الجملة.${note}`
      : `${what}، فنقول There ${be}.${note}`,
  };
}

function nounItem(d: ThereData, needs: KitNeeds): Item {
  const plural = Math.random() < 0.5;
  const b = base(d, plural, false, needs);
  const { n } = b;
  const note = b.arabicOrder ? ORDER_NOTE(b.ar) : "";
  if (!plural) {
    const a = art(n.en);
    return {
      pre: "There is", token: `${a} ${n.en}`, post: `${b.place.en}.`, ar: b.ar, skill: "noun", n, plural, neg: false,
      choices: [`${a} ${n.en}`, n.en, n.pl],
      wrongs: [
        { token: n.en, err: "article", p: 0.45, why: `ناقصة ${a}: الشي الواحد بعد There is يحتاج a / an — There is ${a} ${n.en}.` },
        { token: n.pl, err: "agree", p: 0.35, why: `There is للشي الواحد — و"${n.pl}" جمع. نقول There is ${a} ${n.en}.` },
        { token: `${a} ${n.pl}`, err: "noun", p: 0.2, why: `${a} معناها «واحد» — ما تجي مع الجمع "${n.pl}".` },
      ],
      why: `بعد There is شي واحد مع a / an: There is ${a} ${n.en}.${note}`,
    };
  }
  return {
    pre: "There are", token: b.en, post: `${b.place.en}.`, ar: b.ar, skill: "noun", n, plural, neg: false,
    choices: [b.en, `${b.num} ${n.en}`, `${art(n.en)} ${n.en}`],
    wrongs: [
      { token: `${b.num} ${n.en}`, err: "noun", p: 0.6, why: b.num === "two"
        ? `بالعربي «${n.arDual}» مثنى بكلمة وحدة، لكن بالإنجليزي two وبعدها جمع: two ${n.pl}.`
        : `بعد ${b.num} يجي الجمع: ${b.num} ${n.pl}.` },
      { token: `${art(n.en)} ${n.en}`, err: "agree", p: 0.4, why: `There are للجمع — ما يجي بعدها ${art(n.en)} ${n.en}.` },
    ],
    why: `بعد There are جمع: ${b.en}.${note}`,
  };
}

function negItem(d: ThereData, needs: KitNeeds): Item {
  const plural = Math.random() < 0.5;
  const b = base(d, plural, true, needs);
  const be = plural ? "aren't" : "isn't", other = plural ? "isn't" : "aren't";
  return {
    pre: "", token: `there ${be}`, post: `${b.en} ${b.place.en}.`, ar: b.ar, skill: "neg", n: b.n, plural, neg: true,
    choices: [`there ${be}`, `there ${other}`, plural ? "they aren't" : "it isn't"],
    wrongs: [
      { token: `there ${other}`, err: "agree", p: 0.6, why: plural ? `There isn't للشي الواحد — و"${b.n.pl}" جمع، فنقول There aren't.` : `There aren't للجمع — وهنا شي واحد، فنقول There isn't.` },
      { token: plural ? "they aren't" : "it isn't", err: "it", p: 0.4, why: `«لا يوجد» نفي الوجود — نقول There ${be}، مو ${plural ? "They aren't" : "It isn't"}.` },
    ],
    why: plural
      ? `«لا توجد» للجمع = There aren't any… — وبعدها any والجمع: There aren't any ${b.n.pl}.`
      : `«لا يوجد» للشي الواحد = There isn't a / an…: There isn't ${b.en}.`,
  };
}

// ── اختيار المهارة حسب نطاق المرحلة ──
const ALLOWED: Record<NonNullable<ThereData["scope"]>, [ThSkill, number][]> = {
  basic: [["is", 0.5], ["are", 0.5]],
  noun: [["is", 0.15], ["are", 0.15], ["there", 0.35], ["noun", 0.35]],
  all: [["is", 0.12], ["are", 0.12], ["there", 0.18], ["noun", 0.22], ["neg", 0.36]],
};
function chooseSkill(d: ThereData): ThSkill {
  if (d.force) return d.force as ThSkill;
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
  const atStart = it.pre === "";
  const show = (t: string) => (atStart ? t[0].toUpperCase() + t.slice(1) : t);
  const render = (t: string | null) => `${it.pre ? it.pre + " " : ""}${show(t ?? it.wrongs[0].token)} ${it.post}`;
  const sentence = render(it.token);
  const whyOf = (t: string | null) => it.wrongs.find(w => w.token === (t ?? it.wrongs[0].token).toLowerCase())?.why ?? it.wrongs[0].why;
  return {
    render,
    blank: `${it.pre ? it.pre + " " : ""}___ ${it.post}`,
    token: show(it.token), ar: it.ar, skill: it.skill, why: it.why,
    key: `th|${it.n.en}|${it.plural ? "pl" : "sg"}`,
    vocab: { en: it.n.en, ar: it.n.ar },
    meta: { topic: "there-is", plural: it.plural, neg: it.neg },
    choices: shuffle(it.choices).map(show),
    chooseQ: it.skill === "noun" ? "اختر الشكل الصحيح" : "اختر البداية الصحيحة",
    fillQ: it.skill === "noun" ? `اكتب "${it.n.en}" بالشكل الصحيح (مع a / an أو العدد)`
      : it.skill === "neg" ? "اكتب There isn't أو There aren't" : "اكتب There is أو There are",
    strict: Array.from(new Set(sentence.toLowerCase().replace(/[.]/g, "").split(" "))),
    wrong: () => { const w = pickWrong(it); return { token: show(w.token), err: w.err }; },
    wrongWhy: (w: KitWrong) => whyOf(w.token),
    fixChoices: shown => it.choices.map(show).filter(c => c !== shown).slice(0, 2),
    label: t => t ?? show(it.wrongs[0].token),
  };
}

/** يوسّع الاختصارات حتى نفهم ما كتبه المتعلّم */
const expand = (s: string) => s.toLowerCase().replace(/[‘’]/g, "'")
  .replace(/\bthere's\b/g, "there is").replace(/\b(is|are)n't\b/g, "$1 not").replace(/[.,!?]/g, "").trim();

// ═════════ تسجيل القاعدة في القالب ═════════
registerRule<ThereData>({
  prefix: "th",
  topic: "there-is",
  data: bank => (bank.kit ? { ...(bank.kit.data as ThereData), scope: bank.kit.scope as ThereData["scope"], force: bank.kit.force } : undefined),
  build: (d, needs) => {
    const sk = chooseSkill(d);
    // النفي له أكثر من ترجمة صحيحة (There isn't a / There is no) — لا نضعه في الترجمة الحرّة
    const s = needs.forTranslate && sk === "neg" ? "noun" : sk;
    const it = s === "noun" ? nounItem(d, needs) : s === "neg" ? negItem(d, needs) : beItem(d, s, needs);
    return toKit(it);
  },
  texts: {
    choose: "اختر البداية الصحيحة",
    fill: "اكتب There is أو There are",
    translate: () => "ترجم للإنجليزية — ابدأ بـ There",
    correct: err => (err === "drop" ? "الجملة ناقصة — صحّحها" : err === "have" || err === "it" ? "صحّح الخطأ — كيف نقول «يوجد»؟"
      : err === "article" ? "صحّح الخطأ — ناقصة كلمة" : "صحّح الخطأ — مفرد ولا جمع؟"),
  },
}, {
  // ── نصائح البومة لهذه القاعدة ──
  classify: (ex: GrammarExercise, userAnswer: string) => {
    const m = ex.meta ?? {};
    if (ex.options?.length === 2 && ex.options[0].startsWith("صحيحة")) return "th-judge";
    if (ex.type === "reorder") return "order";
    const byErr: Record<string, string> = { drop: "th-drop", have: "th-have", it: "th-it", agree: "th-agree", article: "th-article", noun: "th-noun" };
    if (userAnswer.trim().startsWith("صحيحة")) return byErr[m.err ?? ""] ?? "th-general";
    // «اكتشف وصحّح»: الجملة كانت صحيحة وغيّرها، أو اختار تصحيحاً آخر لنفس الخطأ
    if (ex.options?.[0]?.startsWith("صحيحة")) return ex.answer.startsWith("صحيحة") ? "th-judge" : byErr[m.err ?? ""] ?? "th-general";
    // نركّب الجملة كاملة إن كانت الإجابة جزءاً منها
    const full = ex.sentence?.includes("___") ? ex.sentence.replace("___", userAnswer) : userAnswer;
    const w = expand(full).split(/\s+/);
    const a = expand(ex.sentence?.includes("___") ? ex.sentence.replace("___", ex.answer) : ex.answer).split(/\s+/);
    if (w[0] === "it" || w[0] === "they") return "th-it";
    if (w[0] === "is" || w[0] === "are") return "th-drop";
    if (w[0] === "in" || w[0] === "on") return "th-order";
    if (w[0] !== "there") return "th-general";
    if (w[1] === "has" || w[1] === "have") return "th-have";
    if (w[1] !== a[1]) return "th-agree";
    if (m.neg && w[2] !== "not") return "th-neg";
    const i = m.neg ? 3 : 2;
    if (!m.plural && !["a", "an"].includes(w[i])) return w[i] === a[i + 1] ? "th-article" : "th-agree";
    if (!m.plural && w[i + 1] !== a[i + 1]) return "th-noun";
    if (m.plural && w.slice(i, i + 2).join(" ") !== a.slice(i, i + 2).join(" ")) return "th-noun";
    return "th-general";
  },
  general: "th-general",
  tips: {
    "th-drop": { title: "لا تنسَ There", patternTitle: "لاحظت شي",
      body: "بالعربي نقول «في الغرفة سرير» أو «فيه سرير» بدون كلمة في البداية. بالإنجليزي «يوجد» = There is / There are — وThere لازم.",
      patternBody: "أكثر من مرة بدأت بـ is أو are. للوجود دائماً: There is / There are.",
      examples: [{ text: "Is a bed in the room.", ok: false }, { text: "There is a bed in the room.", ok: true }] },
    "th-it": { title: "There مو It",
      body: "It is / They are نتكلم فيها عن شي نعرفه. «هناك / يوجد» (شي موجود في مكان) نقول There is / There are.",
      examples: [{ text: "It is a book on the table.", ok: false }, { text: "There is a book on the table.", ok: true }] },
    "th-have": { title: "is / are مو has / have",
      body: "has و have للملكية («عنده»). للوجود («فيه / يوجد») نستخدم is و are.",
      examples: [{ text: "There has a cat in the garden.", ok: false }, { text: "There is a cat in the garden.", ok: true }] },
    "th-agree": { title: "واحد = is · أكثر = are", patternTitle: "لاحظت شي",
      body: "شوف الشي اللي بعدها: واحد → There is a… · أكثر من واحد → There are…",
      examples: [{ text: "There is three books.", ok: false }, { text: "There are three books.", ok: true }, { text: "There are a pen.", ok: false }] },
    "th-article": { title: "a / an بعد There is",
      body: "الشي الواحد بعد There is يحتاج a أو an — زي ما تعلّمنا في قاعدة a / an.",
      examples: [{ text: "There is book on the table.", ok: false }, { text: "There is a book on the table.", ok: true }, { text: "There is an apple.", ok: true }] },
    "th-noun": { title: "بعد العدد جمع",
      body: "بعد There are والعدد (two · three · some) يجي الاسم جمع. وa / an ما تجي مع الجمع.",
      examples: [{ text: "There are two book.", ok: false }, { text: "There are two books.", ok: true }] },
    "th-neg": { title: "النفي: isn't / aren't",
      body: "«لا يوجد» للشي الواحد = There isn't a… · للجمع = There aren't any…",
      examples: [{ text: "There isn't a pen in the bag.", ok: true }, { text: "There aren't any cars in the street.", ok: true }] },
    "th-order": { title: "ابدأ بـ There",
      body: "بالعربي نبدأ بالمكان «على الطاولة كتاب». بالإنجليزي: There is + الشي + المكان.",
      examples: [{ text: "On the table is a book.", ok: false }, { text: "There is a book on the table.", ok: true }] },
    "th-judge": { title: "اقرأها بتمهّل",
      body: "ثلاث أسئلة: بدأت بـ There؟ واحد (is + a) ولا أكثر (are + جمع)؟ وما فيها has / have؟",
      examples: [{ text: "There are some eggs in the fridge.", ok: true }, { text: "There is two cats.", ok: false }] },
    "th-general": { title: "خذ نفَس",
      body: "«يوجد» = There + is (لشي واحد مع a / an) أو are (للجمع) + الشي + المكان.",
      examples: [{ text: "There is a cup on the table." }, { text: "There are three chairs in the room." }] },
  },
});
