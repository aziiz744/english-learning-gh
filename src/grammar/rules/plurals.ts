import type { GrammarExercise } from "../types";
import { pick, shuffle } from "../gen-core";
import type { PluralData, PlNoun, PlAdj, PlOwner } from "../banks/plurals-bank";
import { registerRule } from "../kit/registry";
import type { KitItem, KitWrong, KitNeeds } from "../kit/rule-kit";

// ════════════════════════════════════════════════════════════════
//  مولّد تمارين «جمع الأسماء»
//
//  ما يُخطئ فيه العربي تحديداً:
//   • المفرد بعد الأعداد الكبيرة: بالعربي «عشرون كتاباً» (مفرد) → ✗ twenty book
//   • المثنى: بالعربي «كتابان» كلمة وحدة → ينسى إن two تحتاج جمع: ✗ two book
//   • جمع الصفة: بالعربي الصفة تتبع الاسم «سيارات حمراء» → ✗ reds cars
//   • الإملاء: boxs · citys · keies · mans · childrens · sheeps
//   • الجمع بعد one / a: ✗ one books
//  المهارات الخمس (لتغطية اختبار الإتقان):
//   s (الجمع العادي) · es (بعد s/x/ch/sh) · y (ies / s) · irr (الشاذ) · use (متى نجمع)
// ════════════════════════════════════════════════════════════════

export type PlSkill = "s" | "es" | "y" | "irr" | "use";

interface Num { n: number; en: string }
const NUMS: Num[] = [
  { n: 2, en: "two" }, { n: 3, en: "three" }, { n: 4, en: "four" }, { n: 5, en: "five" },
  { n: 6, en: "six" }, { n: 10, en: "ten" }, { n: 20, en: "twenty" },
];
// العدد العربي من ٣ إلى ١٠ يخالف جنس المفرد: ثلاثة كتب · ثلاث سيارات
const AR_NUM: Record<number, [string, string]> = {
  3: ["ثلاثة", "ثلاث"], 4: ["أربعة", "أربع"], 5: ["خمسة", "خمس"], 6: ["ستة", "ست"], 10: ["عشرة", "عشر"],
};
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** «عندي ___» بالعربي حسب العدد: كتابان · ثلاثة كتب · عشرون كتاباً */
function arCount(nn: PlNoun, n: number): string {
  if (n === 2) return nn.arDual;
  if (n === 20) return `عشرون ${nn.arAcc}`;
  return `${AR_NUM[n][nn.g === "m" ? 0 : 1]} ${nn.arPl}`;
}

// ── إطار الجملة ──
interface Frame {
  pre: string; post: string;       // "I have three" ___ "." / "Three" ___ "are in the room."
  ar: (count: string) => string;   // يركّب الترجمة من «ثلاثة كتب»
  num?: Num;                       // العدد (إن وُجد)
  these?: "These" | "Those";
  words: number;                   // عدد كلمات الإطار (للترتيب)
}

const numsFor = (nn: PlNoun, allowed?: number[]) =>
  NUMS.filter(x => (!nn.nums || nn.nums.includes(x.n)) && (!allowed || allowed.includes(x.n)));

function frameHave(nn: PlNoun, owners: PlOwner[], num: Num, needs: KitNeeds): Frame | null {
  const pool = nn.owner ? [nn.owner] : owners;
  const ok = pool.filter(o => !needs.forTranslate || o.translate);
  if (!ok.length) return null;
  const o = pick(ok);
  return { pre: `${o.en} ${num.en}`, post: ".", ar: c => `${o.ar} ${c}.`, num, words: o.en.split(" ").length + 1 };
}
function frameRoom(num: Num): Frame {
  return { pre: cap(num.en), post: " are in the room.", ar: c => `${c} في الغرفة.`, num, words: 5 };
}
function frameThese(nn: PlNoun): Frame {
  const these = Math.random() < 0.6 ? "These" : "Those";
  const human = nn.kind === "human";
  const ar = these === "These" ? (human ? "هؤلاء" : "هذه") : (human ? "أولئك" : "تلك");
  return { pre: `${these} are`, post: ".", ar: c => `${ar} ${c}.`, these, words: 2 };
}

/** إطار مناسب للاسم (عندي ثلاثة… / ثلاثة… في الغرفة / هذه…) */
function frameFor(nn: PlNoun, d: PluralData, needs: KitNeeds, opts: { nums?: number[]; noThese?: boolean } = {}): Frame | null {
  const nums = numsFor(nn, opts.nums);
  const kinds: ("have" | "room" | "these")[] = [];
  if (nums.length && (nn.own || nn.owner)) kinds.push("have", "have");
  if (nums.length && nn.kind === "human" && !needs.forTranslate) kinds.push("room");
  if (!opts.noThese && !needs.forReorder) kinds.push("these");
  if (!kinds.length) return null;
  const k = pick(kinds);
  if (k === "these") return frameThese(nn);
  const num = pick(nums);
  return k === "have" ? frameHave(nn, d.owners, num, needs) : frameRoom(num);
}

// ── الجملة القابلة للتمرين ──
interface Item {
  nn: PlNoun;
  frame: Frame;
  skill: PlSkill;
  token: string;              // الصحيح في الخانة: books / red cars / book
  sing: string;               // نفس الخانة بالمفرد (الخطأ الأشهر)
  ar: string;
  choices: string[];
  why: string;
  adj?: PlAdj;
  single?: boolean;           // الصحيح مفرد (بعد one / a)
}

const ENDING = (en: string) => (en.match(/(ss|s|x|ch|sh)$/)?.[1] ?? "s");
const beforeY = (en: string) => en[en.length - 2];
const vowelY = (en: string) => /[aeiou]y$/.test(en);
const F_WORD = (nn: PlNoun) => /ves$/.test(nn.pl);

/** لماذا الجمع مكتوب هكذا */
function formWhy(nn: PlNoun): string {
  switch (nn.form) {
    case "s": return `الجمع العادي: نضيف s بس — ${nn.en} → ${nn.pl}.`;
    case "es": return `كلمة "${nn.en}" تنتهي بـ ${ENDING(nn.en)}، فنضيف es عشان تنطق: ${nn.pl}.`;
    case "y": return vowelY(nn.en)
      ? `قبل y في "${nn.en}" حرف متحرّك (${beforeY(nn.en)})، فنضيف s بس: ${nn.pl}.`
      : `قبل y في "${nn.en}" حرف ساكن (${beforeY(nn.en)})، فنحذف y ونضيف ies: ${nn.pl}.`;
    default: return nn.note ?? `"${nn.en}" جمعها شاذ: ${nn.pl}.`;
  }
}

/** لماذا الإملاء الذي اختاره خطأ (مختلف عن الشرح حتى لا يتكرّر الكلام) */
function misspellWhy(nn: PlNoun, shown: string): string {
  if (shown.includes("'")) return `الجمع بدون فاصلة ' — الفاصلة للملكية مو للجمع. الصحيح: ${nn.pl}.`;
  switch (nn.form) {
    case "s": return `"${nn.en}" ما تنتهي بـ s / x / ch / sh — فما تحتاج es، نضيف s بس.`;
    case "es": return `بعد ${ENDING(nn.en)} ما تكفي s لحالها — ما تنطق! نضيف es: ${nn.pl}.`;
    case "y": return vowelY(nn.en)
      ? `y تتحوّل إلى ies بس إذا قبلها حرف ساكن — وهنا قبلها ${beforeY(nn.en)} متحرّك، فنضيف s.`
      : `قبل y حرف ساكن، فما نضيف s مباشرة — نحذف y ونضيف ies.`;
    default:
      if (shown === nn.pl + "s") return `"${nn.pl}" أصلاً جمع — ما نضيف لها s مرة ثانية.`;
      if (nn.en === nn.pl) return `"${nn.en}" جمعها نفسها — ما تأخذ s أبداً.`;
      if (nn.en === "person") return `جمع person المستخدم دائماً هو people.`;
      if (F_WORD(nn)) return `الـ f في آخرها تتحوّل إلى ves — ما نضيف s مباشرة.`;
      return `"${nn.en}" من الكلمات الشاذة — ما تأخذ s، جمعها ${nn.pl}.`;
  }
}

/** لماذا المفرد خطأ هنا — حسب ما يخدع العربي (العدد الكبير / المثنى / these) */
function dropWhy(it: Item): string {
  const { nn, frame } = it;
  if (frame.these) return `${frame.these} للجمع، فبعدها اسم جمع: ${frame.these.toLowerCase()} ${nn.pl}.`;
  const n = frame.num!.n;
  if (n === 2) return `بالعربي نقول «${nn.arDual}» بكلمة وحدة (المثنى)، لكن الإنجليزي ما فيه مثنى — two وبعدها جمع عادي.`;
  if (n === 20) return `بالعربي بعد العشرين نقول المفرد «عشرون ${nn.arAcc}»، لكن بالإنجليزي أي عدد أكثر من واحد بعده جمع.`;
  return `أي عدد أكثر من واحد بعده جمع — ${frame.num!.en} ${nn.pl}.`;
}

// ── اختيار المهارة حسب نطاق المرحلة ──
const ALLOWED: Record<NonNullable<PluralData["scope"]>, [PlSkill, number][]> = {
  basic: [["s", 0.5], ["es", 0.5]],
  forms: [["s", 0.12], ["es", 0.13], ["y", 0.4], ["irr", 0.35]],
  all: [["s", 0.1], ["es", 0.12], ["y", 0.14], ["irr", 0.2], ["use", 0.44]],
};
function chooseSkill(d: PluralData): PlSkill {
  if (d.force) return d.force as PlSkill;
  const list = ALLOWED[d.scope ?? "all"];
  let r = Math.random();
  for (const [s, w] of list) { if ((r -= w) <= 0) return s; }
  return list[list.length - 1][0];
}

const uniq = (xs: string[]) => Array.from(new Set(xs));

/** جملة «شكل الجمع»: books · boxes · cities · men */
function formItem(d: PluralData, skill: Exclude<PlSkill, "use">, needs: KitNeeds): Item | null {
  const nn = pick(d.nouns.filter(x => x.form === skill));
  const frame = frameFor(nn, d, needs); if (!frame) return null;
  const count = frame.num ? arCount(nn, frame.num.n) : nn.arPl;
  return {
    nn, frame, skill, token: nn.pl, sing: nn.en, ar: frame.ar(count),
    choices: shuffle(uniq([nn.pl, nn.misspell[0] ?? nn.en, nn.en])),
    why: formWhy(nn),
  };
}

/** «متى نجمع»: بعد العشرين والمثنى (فخّ العربي) · بعد one / a مفرد · الصفة لا تُجمع */
function useItem(d: PluralData, needs: KitNeeds): Item | null {
  const r = Math.random();
  const owned = d.nouns.filter(x => (x.own || x.owner || x.kind === "human") && x.en !== x.pl);
  // ١) بعد العدد الكبير أو المثنى
  if (r < 0.5) {
    const two = r < 0.2;
    const nn = pick(owned.filter(x => numsFor(x, two ? [2] : [10, 20]).length));
    const frame = frameFor(nn, d, needs, { nums: two ? [2] : (Math.random() < 0.7 ? [20] : [10]), noThese: true });
    if (!frame?.num) return null;
    const n = frame.num.n;
    const why = n === 2
      ? `الإنجليزي ما فيه مثنى: «${nn.arDual}» = two ${nn.pl} — two وبعدها جمع عادي.`
      : n === 20
        ? `بعد twenty يجي الجمع: twenty ${nn.pl}. (بالعربي «عشرون ${nn.arAcc}» بالمفرد — لكن الإنجليزي أي عدد فوق الواحد بعده جمع.)`
        : `بعد ten يجي الجمع: ten ${nn.pl}.`;
    return {
      nn, frame, skill: "use", token: nn.pl, sing: nn.en, ar: frame.ar(arCount(nn, n)),
      choices: shuffle(uniq([nn.pl, nn.en, nn.misspell[0] ?? nn.en])),
      why: why + (nn.form !== "s" ? ` وجمع ${nn.en} هو ${nn.pl}.` : ""),
    };
  }
  // ٢) مفرد بعد one / a
  if (r < 0.72) {
    const nn = pick(owned.filter(x => !x.owner));
    const human = nn.kind === "human" && !nn.own;
    const one = Math.random() < 0.55;
    const art = /^[aeiou]/.test(nn.en) ? "an" : "a";
    const wahid = nn.g === "m" ? "واحد" : "واحدة";
    const frame: Frame = human
      ? { pre: one ? "One" : "Only one", post: " is in the room.", ar: () => `${nn.ar} ${wahid} ${one ? "" : "فقط "}في الغرفة.`.replace("  ", " "), words: 5 }
      : one
        ? { pre: "I have one", post: ".", ar: () => `عندي ${nn.ar} ${wahid}.`, words: 4 }
        : { pre: `I have ${art}`, post: ".", ar: () => `عندي ${nn.ar}.`, words: 4 };
    if (needs.forTranslate && human) return null;
    return {
      nn, frame, skill: "use", token: nn.en, sing: nn.en, ar: frame.ar(""), single: true,
      choices: shuffle(uniq([nn.en, nn.pl, nn.misspell[0] ?? nn.pl])),
      why: one || human ? `one تعني «واحد»، فبعدها مفرد: one ${nn.en}.` : `${art} تعني «واحد»، فبعدها مفرد: ${art} ${nn.en}.`,
    };
  }
  // ٣) الصفة لا تُجمع
  for (let t = 0; t < 10; t++) {
    const adj = pick(d.adjs);
    const nouns = d.nouns.filter(x => adj.only.includes(x.en) && x.kind !== "human" && x.en !== x.pl && (x.own || !needs.forReorder));
    if (!nouns.length) continue;
    const nn = pick(nouns);
    const frame = frameFor(nn, d, needs, { nums: [3, 4, 5, 6, 10] });
    if (!frame) continue;
    const count = frame.num ? `${AR_NUM[frame.num.n][nn.g === "m" ? 0 : 1]} ${nn.arPl}` : nn.arPl;
    return {
      nn, frame, skill: "use", adj, token: `${adj.en} ${nn.pl}`, sing: `${adj.en} ${nn.en}`,
      ar: frame.ar(`${count} ${adj.ar[1]}`),          // صفة جمع غير العاقل: مفردة مؤنّثة
      choices: shuffle([`${adj.en} ${nn.pl}`, `${adj.en}s ${nn.pl}`, `${adj.en} ${nn.en}`]),
      why: `الصفة بالإنجليزي ما تُجمع أبداً — نجمع الاسم بس: ${adj.en} ${nn.pl}.`,
    };
  }
  return null;
}

function buildItem(d: PluralData, needs: KitNeeds): Item | null {
  const skill = chooseSkill(d);
  const it = skill === "use" ? useItem(d, needs) : formItem(d, skill, needs);
  if (!it) return null;
  if (needs.forReorder && it.frame.words + it.token.split(" ").length < 4) return null;
  return it;
}

/** الخطأ الواقعي للجملة */
function wrongOf(it: Item): KitWrong {
  const { nn } = it;
  if (it.single) return { token: nn.pl, err: "extra" };
  if (it.adj) return Math.random() < 0.7 ? { token: `${it.adj.en}s ${nn.pl}`, err: "adj" } : { token: it.sing, err: "drop" };
  const canDrop = nn.en !== nn.pl;
  const preferDrop = it.skill === "use" ? 0.8 : 0.35;
  if (canDrop && Math.random() < preferDrop) return { token: nn.en, err: "drop" };
  // الفاصلة (book's) لا تظهر في «صحّح» لأن التصحيح يتجاهل الفواصل — نكتفي بها خياراً
  const typed = nn.misspell.filter(m => !m.includes("'"));
  if (!typed.length) return { token: nn.en, err: "drop" };
  return { token: pick(typed), err: nn.form === "irr" ? "irr" : "form" };
}

/** سبب الخطأ — يُستنتج من الكلمة نفسها (يعمل مع خيارات «اختر» أيضاً) */
function wrongWhyOf(it: Item, token: string | null): string {
  const t = token ?? it.sing;
  if (it.single) return `بعد ${it.frame.pre.split(" ").pop()!.toLowerCase()} يجي المفرد — "${it.nn.en}" مو "${t}".`;
  if (it.adj && t.startsWith(`${it.adj.en}s `)) return `الصفة ما تُجمع بالإنجليزي — ${it.adj.en} تبقى زي ما هي، والجمع على الاسم بس.`;
  if (t === it.sing) return dropWhy(it);
  return misspellWhy(it.nn, t.split(" ").pop()!);
}

function toKit(it: Item): KitItem {
  const render = (t: string | null) => `${it.frame.pre} ${t ?? it.sing}${it.frame.post}`;
  const sentence = render(it.token);
  const formQ = it.skill !== "use";
  return {
    render,
    blank: `${it.frame.pre} ___${it.frame.post}`,
    token: it.token, ar: it.ar, skill: it.skill, why: it.why,
    key: `pl|${it.nn.en}`,
    vocab: { en: it.nn.en, ar: it.nn.ar },
    meta: { topic: "plurals", sing: it.nn.en, form: it.nn.form, num: it.frame.num?.en ?? it.frame.these?.toLowerCase() ?? (it.single ? "one" : undefined), adj: it.adj?.en, single: it.single },
    choices: it.choices,
    chooseQ: formQ ? "اختر الجمع الصحيح" : "اختر الشكل الصحيح",
    fillQ: formQ ? `اكتب جمع "${it.nn.en}"` : `اكتب "${it.sing}" بالشكل الصحيح`,
    strict: uniq([...it.token.split(" "), ...sentence.replace(/\.$/, "").split(" ")].map(w => w.toLowerCase())),
    wrong: () => wrongOf(it),
    wrongWhy: w => wrongWhyOf(it, w.token),
    correctWhy: w => (w.err === "drop" ? `${dropWhy(it)} ${it.why}` : it.why),
    fixChoices: shown => it.choices.filter(c => c !== shown).slice(0, 2),
    label: t => t ?? it.sing,
  };
}

// ═════════ تسجيل القاعدة في القالب ═════════
registerRule<PluralData>({
  prefix: "pl",
  topic: "plurals",
  data: bank => (bank.kit ? { ...(bank.kit.data as PluralData), scope: bank.kit.scope as PluralData["scope"], force: bank.kit.force } : undefined),
  build: (d, needs) => { const it = buildItem(d, needs); return it ? toKit(it) : null; },
  texts: {
    choose: "اختر الجمع الصحيح",
    fill: "اكتب الجمع",
    arabic: "اختر الترجمة الصحيحة",
    translate: () => "ترجم للإنجليزية — انتبه للجمع",
    correct: err => (err === "drop" ? "صحّح الخطأ — مفرد ولا جمع؟" : err === "extra" ? "صحّح الخطأ — بعد one نستخدم المفرد"
      : err === "adj" ? "صحّح الخطأ في الصفة" : "صحّح كتابة الجمع"),
  },
}, {
  // ── نصائح البومة لهذه القاعدة ──
  classify: (ex: GrammarExercise, userAnswer: string) => {
    const m = ex.meta ?? {};
    if (ex.options?.length === 2 && ex.options[0].startsWith("صحيحة")) return "pl-judge";
    const u = ` ${userAnswer.trim().toLowerCase().replace(/[.,!?]/g, "")} `;
    const sing = m.sing ?? "";
    const has = (w: string) => u.includes(` ${w} `);
    if (m.single) return "pl-extra";
    if (m.adj && has(`${m.adj}s`)) return "pl-adj";
    if (ex.type === "reorder") return "order";
    // كتب/اختار المفرد مكان الجمع (أو قال «صحيحة» لجملة فيها مفرد)
    const answerWord = ex.answer.toLowerCase().replace(/\.$/, "").split(" ").find(w => !u.includes(` ${w} `));
    const droppedPlural = sing && has(sing) && sing !== answerWord;
    if (droppedPlural || (u.trim().startsWith("صحيحة") && m.err === "drop")) {
      if (m.num === "two") return "pl-dual";
      if (m.num === "twenty") return "pl-twenty";
      return "pl-drop";
    }
    if (m.adj && u.trim().startsWith("صحيحة")) return "pl-adj";
    // خطأ في كتابة الجمع: النصيحة حسب نوع الكلمة (حتى لو السؤال عن «متى نجمع»)
    const form = m.form ?? ex.skill;
    if (form === "es") return "pl-es";
    if (form === "y") return "pl-y";
    if (form === "irr") return "pl-irr";
    if (form === "s") return "pl-s";
    return "pl-general";
  },
  general: "pl-general",
  tips: {
    "pl-s": { title: "أغلب الكلمات: + s", body: "الجمع العادي سهل: نضيف s مباشرة — بدون فاصلة ' (هذي للملكية). و es بس بعد s · x · ch · sh.",
      examples: [{ text: "book → books", ok: true }, { text: "car → cars", ok: true }, { text: "book's", ok: false }] },
    "pl-es": { title: "بعد s · x · ch · sh = es", patternTitle: "لاحظت شي",
      body: "إذا الكلمة تنتهي بـ s أو x أو ch أو sh نضيف es — جرّب تنطق «boxs» بتلقاها صعبة.",
      patternBody: "أكثر من مرة نسيت es. تذكّر: s · x · ch · sh → es.",
      examples: [{ text: "box → boxes", ok: true }, { text: "watch → watches", ok: true }, { text: "boxs", ok: false }] },
    "pl-y": { title: "شوف الحرف اللي قبل y",
      body: "قبل y حرف ساكن ← نحذف y ونضيف ies. قبلها حرف متحرّك (a, e, o) ← نضيف s بس.",
      examples: [{ text: "city → cities", ok: true }, { text: "baby → babies", ok: true }, { text: "key → keys", ok: true }, { text: "boy → boys", ok: true }] },
    "pl-irr": { title: "الشاذ يُحفظ", patternTitle: "لاحظت شي",
      body: "كلمات قليلة ما تتبع القاعدة — تتغيّر من داخلها أو ما تتغيّر أبداً. وهي أصلاً جمع، فما نضيف لها s.",
      examples: [{ text: "man → men", ok: true }, { text: "child → children", ok: true }, { text: "person → people", ok: true }, { text: "childrens", ok: false }] },
    "pl-twenty": { title: "عشرون كتاباً ≠ twenty book", patternTitle: "لاحظت شي",
      body: "بالعربي بعد العشرين نرجع للمفرد «عشرون كتاباً». الإنجليزي أبسط: أي عدد أكثر من واحد = جمع.",
      examples: [{ text: "twenty book", ok: false }, { text: "twenty books", ok: true }] },
    "pl-dual": { title: "ما فيه مثنى", patternTitle: "لاحظت شي",
      body: "بالعربي «كتابان» كلمة وحدة فيها العدد. بالإنجليزي نقول two وبعدها جمع عادي.",
      examples: [{ text: "two book", ok: false }, { text: "two books", ok: true }] },
    "pl-drop": { title: "أكثر من واحد = جمع", patternTitle: "لاحظت شي",
      body: "بعد أي عدد أكبر من واحد، وبعد these / those، الاسم لازم يكون جمع.",
      examples: [{ text: "three car", ok: false }, { text: "three cars", ok: true }, { text: "These are boxes.", ok: true }] },
    "pl-extra": { title: "واحد = مفرد", body: "بعد one و a / an يجي الاسم مفرد — الجمع بس لما يكون أكثر من واحد.",
      examples: [{ text: "one books", ok: false }, { text: "one book", ok: true }, { text: "a key", ok: true }] },
    "pl-adj": { title: "الصفة ما تُجمع", patternTitle: "لاحظت شي",
      body: "بالعربي الصفة تتبع الاسم «سيارات حمراء». بالإنجليزي الصفة ثابتة دائماً — الجمع على الاسم بس.",
      examples: [{ text: "reds cars", ok: false }, { text: "red cars", ok: true }] },
    "pl-judge": { title: "اقرأها بتمهّل",
      body: "اسأل نفسك: واحد ولا أكثر؟ إذا أكثر: الاسم مجموع؟ ومكتوب صح (s / es / ies / شاذ)؟ والصفة بدون s؟",
      examples: [{ text: "I have two keys.", ok: true }, { text: "I have three boxs.", ok: false }] },
    "pl-general": { title: "خذ نفَس",
      body: "حدّد أول: واحد ولا أكثر؟ بعدها شوف آخر الكلمة: s · x · ch · sh ← es، ساكن + y ← ies، والباقي + s.",
      examples: [{ text: "books" }, { text: "boxes" }, { text: "cities" }, { text: "men" }] },
  },
});
