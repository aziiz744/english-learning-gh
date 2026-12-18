import type { GrammarExercise } from "../types";
import { pick, shuffle } from "../gen-core";
import type { PresentData, PrVerb, PrSubject } from "../banks/present-simple-bank";
import { registerRule } from "../kit/registry";
import type { KitItem, KitWrong, KitNeeds } from "../kit/rule-kit";

// ════════════════════════════════════════════════════════════════
//  مولّد تمارين «المضارع البسيط» (I / you / we / they)
//
//  ما يُخطئ فيه العربي تحديداً:
//   • am / are قبل الفعل (خلط مع to be): ✗ I am drink coffee.
//   • ing للعادة (المضارع العربي للحين وللعادة): ✗ I drinking coffee every day.
//   • النفي بـ not / no: ✗ I not like tea. → I don't like tea.
//   • السؤال بدون Do أو بـ Are: ✗ You like tea? · ✗ Are you like tea?
//   • الإجابة المختصرة: ✗ Yes, I am. → Yes, I do.
//   • مكان كلمات التكرار: ✗ I drink always coffee. → I always drink coffee.
//   • the للعموم (أشرب «القهوة»): ✗ I drink the coffee.
//  المهارات الخمس (لتغطية اختبار الإتقان):
//   aff (الإثبات) · neg (don't) · q (Do…?) · short (Yes, I do) · freq (always…)
// ════════════════════════════════════════════════════════════════

export type PrSkill = "aff" | "neg" | "q" | "short" | "freq";
const beOf = (s: PrSubject) => (s.p === "i" ? "am" : "are");

interface Wrong { token: string; err: string; p: number; why: string }
interface Item {
  pre: string; token: string; post: string;
  ar: string; skill: PrSkill; choices: string[]; wrongs: Wrong[]; why: string;
  v: PrVerb; s: PrSubject; adv?: string; the?: string; atStart: boolean;
}

function parts(d: PresentData, v: PrVerb, withTime: boolean) {
  const o = pick(v.objs);
  const t = withTime && v.times.length && Math.random() < 0.75 ? d.times[pick(v.times)] : undefined;
  return { o, t, en: `${o.en}${t ? " " + t.en : ""}`, ar: `${o.ar}${t ? " " + t.ar : ""}` };
}

// ═════════ ١) الإثبات: I drink coffee ═════════
function affItem(d: PresentData): Item {
  const v = pick(d.verbs), s = pick(d.subjects);
  const p = parts(d, v, true);
  const be = beOf(s);
  const third: Wrong = Math.random() < 0.55
    ? { token: v.ing, err: "ing", p: 0.3, why: `${v.ing} للي يصير الحين بس. للعادة والشي اللي يتكرّر نستخدم الفعل كما هو: ${s.en} ${v.en}.` }
    : { token: v.s, err: "s", p: 0.25, why: `${v.s} بـ s تجي بس مع he / she / it. مع ${s.en} الفعل بدون s: ${v.en}.` };
  return {
    pre: s.en, token: v.en, post: `${p.en}.`, ar: `${s.ar} ${v.ar[s.p]} ${p.ar}.`, skill: "aff", v, s, the: p.o.the, atStart: false,
    choices: [v.en, `${be} ${v.en}`, third.token],
    wrongs: [
      { token: `${be} ${v.en}`, err: "be", p: 0.45, why: `بالعربي «${v.ar[s.p]}» بدون «يكون» — والإنجليزي كذلك: ما نحط ${be} قبل الفعل. ${s.en} ${v.en}.` },
      third,
    ],
    why: `مع ${s.en} الفعل يجي كما هو بدون إضافات: ${s.en} ${v.en}.${p.t ? ` و«${p.t.ar}» عادة تتكرّر — وهذا وقت المضارع البسيط.` : ""}`,
  };
}

// ═════════ ٢) النفي: I don't drink coffee ═════════
function negItem(d: PresentData): Item {
  const v = pick(d.verbs), s = pick(d.subjects);
  const p = parts(d, v, true);
  const be = beOf(s);
  return {
    pre: s.en, token: `don't ${v.en}`, post: `${p.en}.`, ar: `${s.ar} لا ${v.ar[s.p]} ${p.ar}.`, skill: "neg", v, s, the: p.o.the, atStart: false,
    choices: [`don't ${v.en}`, `not ${v.en}`, `${be} not ${v.en}`],
    wrongs: [
      { token: `not ${v.en}`, err: "not", p: 0.55, why: `بالعربي «لا» قبل الفعل مباشرة، لكن بالإنجليزي نحتاج don't: ${s.en} don't ${v.en}.` },
      { token: `${be} not ${v.en}`, err: "be", p: 0.45, why: `${be} not مع الصفات (${s.en} ${be} not tired). مع الفعل نقول don't: ${s.en} don't ${v.en}.` },
    ],
    why: `النفي في المضارع البسيط: don't + الفعل — ${s.en} don't ${v.en}.`,
  };
}

// ═════════ ٣) السؤال: Do you drink coffee? ═════════
function qBase(d: PresentData) {
  const v = pick(d.verbs);
  const who = Math.random() < 0.7 ? "you" : "they";
  const p = parts(d, v, true);
  const arV = v.ar[who];
  return { v, who, p, qEn: `${v.en} ${p.en}?`, qAr: `هل ${arV} ${p.ar}؟` };
}
function qItem(d: PresentData): Item {
  const { v, who, p, qEn, qAr } = qBase(d);
  const s = d.subjects.find(x => x.p === who && x.en.toLowerCase() === who)!;
  return {
    pre: "", token: `do ${who}`, post: qEn, ar: qAr, skill: "q", v, s, the: p.o.the, atStart: true,
    choices: [`do ${who}`, `are ${who}`, who],
    wrongs: [
      { token: `are ${who}`, err: "q-be", p: 0.55, why: `Are ${who}…? للصفات (Are ${who} tired?). مع الفعل نسأل بـ Do: Do ${who} ${v.en}…?` },
      { token: who, err: "q-none", p: 0.45, why: `بالعربي «هل» تكفي، وبالإنجليزي «هل» مع الفعل = Do — ولازم في أول السؤال: Do ${who} ${v.en}…?` },
    ],
    why: `«هل» في سؤال الفعل = Do: Do ${who} ${v.en}…?`,
  };
}

// ═════════ ٤) الإجابة المختصرة: Yes, I do. ═════════
function shortItem(d: PresentData): Item {
  const { v, who, p, qEn, qAr } = qBase(d);
  const yes = Math.random() < 0.5;
  const a = who === "you" ? "I" : "they";
  const tok = yes ? `Yes, ${a} do.` : `No, ${a} don't.`;
  const beTok = yes ? `Yes, ${a} ${a === "I" ? "am" : "are"}.` : a === "I" ? "No, I'm not." : "No, they aren't.";
  const verbTok = yes ? `Yes, ${a} ${v.en}.` : `No, ${a} not.`;
  const s = d.subjects.find(x => x.p === who && x.en.toLowerCase() === who)!;
  return {
    pre: `Do ${who} ${qEn}`, token: tok, post: "", ar: `${qAr} — ${yes ? "نعم" : "لا"}.`, skill: "short", v, s, the: p.o.the, atStart: false,
    choices: [tok, beTok, verbTok],
    wrongs: [
      { token: beTok, err: "short-be", p: 0.6, why: `السؤال بدأ بـ Do، فالإجابة بـ do: ${tok} (${beTok.replace(/\.$/, "")} للسؤال اللي يبدأ بـ ${a === "I" ? "Are you" : "Are they"}).` },
      { token: verbTok, err: "short-verb", p: 0.4, why: `الإجابة المختصرة نكرّر فيها do / don't — مو الفعل: ${tok}` },
    ],
    why: `السؤال بدأ بـ Do، فالإجابة المختصرة بـ do: ${tok}`,
  };
}

// ═════════ ٥) كلمات التكرار: I always drink coffee ═════════
function freqItem(d: PresentData): Item {
  // «I always live in Riyadh» و«I usually like tea» غير طبيعية — كلمات التكرار للأفعال اللي تتكرّر فعلاً
  const v = pick(d.verbs.filter(x => x.en !== "live" && x.en !== "like")), s = pick(d.subjects), a = pick(d.advs);
  const p = parts(d, v, false);
  const be = beOf(s);
  return {
    pre: s.en, token: `${a.en} ${v.en}`, post: `${p.en}.`, ar: `${s.ar} ${a.ar} ${v.ar[s.p]} ${p.ar}.`, skill: "freq", v, s, adv: a.en, the: p.o.the, atStart: false,
    choices: [`${a.en} ${v.en}`, `${v.en} ${a.en}`, `${be} ${a.en} ${v.en}`],
    wrongs: [
      { token: `${v.en} ${a.en}`, err: "freq", p: 0.65, why: `${a.en} تجي قبل الفعل مو بعده: ${s.en} ${a.en} ${v.en} — مو ${s.en} ${v.en} ${a.en}.` },
      { token: `${be} ${a.en} ${v.en}`, err: "be", p: 0.35, why: `ما نحط ${be} قبل الفعل العادي — ${s.en} ${a.en} ${v.en}.` },
    ],
    why: `كلمات التكرار (always · usually · often · sometimes) تجي قبل الفعل: ${s.en} ${a.en} ${v.en}.`,
  };
}

// ── اختيار المهارة حسب نطاق المرحلة ──
const ALLOWED: Record<NonNullable<PresentData["scope"]>, [PrSkill, number][]> = {
  basic: [["aff", 1]],
  negq: [["aff", 0.15], ["neg", 0.35], ["q", 0.3], ["short", 0.2]],
  all: [["aff", 0.15], ["neg", 0.2], ["q", 0.2], ["short", 0.15], ["freq", 0.3]],
};
function chooseSkill(d: PresentData): PrSkill {
  if (d.force) return d.force as PrSkill;
  const list = ALLOWED[d.scope ?? "all"];
  let r = Math.random();
  for (const [s, w] of list) { if ((r -= w) <= 0) return s; }
  return list[list.length - 1][0];
}

function buildItem(d: PresentData, needs: KitNeeds): Item {
  let sk = chooseSkill(d);
  // الإجابة المختصرة ما تصلح للترتيب ولا للترجمة الحرّة (سؤال + جواب) — نبدّلها بالسؤال
  if (sk === "short" && (needs.forReorder || needs.forTranslate)) sk = "q";
  return sk === "aff" ? affItem(d) : sk === "neg" ? negItem(d) : sk === "q" ? qItem(d) : sk === "short" ? shortItem(d) : freqItem(d);
}

function pickWrong(it: Item) {
  let r = Math.random() * it.wrongs.reduce((s, w) => s + w.p, 0);
  for (const w of it.wrongs) { if ((r -= w.p) <= 0) return w; }
  return it.wrongs[it.wrongs.length - 1];
}

function toKit(it: Item): KitItem {
  const show = (t: string) => (it.atStart ? t[0].toUpperCase() + t.slice(1) : t);
  const join = (t: string) => [it.pre, show(t), it.post].filter(Boolean).join(" ");
  const render = (t: string | null) => join(t ?? it.wrongs[0].token);
  const sentence = render(it.token);
  const whyOf = (t: string | null) => it.wrongs.find(w => w.token.toLowerCase() === (t ?? it.wrongs[0].token).toLowerCase())?.why ?? it.wrongs[0].why;
  const words = sentence.toLowerCase().replace(/[.,?]/g, "").split(" ");
  return {
    render,
    blank: [it.pre, "___", it.post].filter(Boolean).join(" "),
    token: show(it.token), ar: it.ar, skill: it.skill, why: it.why,
    key: `pr|${it.v.en}|${it.s.p}`,
    vocab: { en: it.v.en, ar: it.v.ar.i },
    meta: { topic: "present-simple", verb: it.v.en, vs: it.v.s, ving: it.v.ing, adv: it.adv, the: it.the },
    choices: shuffle(it.choices).map(show),
    chooseQ: it.skill === "q" ? "اختر بداية السؤال الصحيحة" : it.skill === "short" ? "اختر الإجابة المختصرة الصحيحة" : "اختر الصحيح",
    fillQ: it.skill === "aff" ? `اكتب الفعل "${it.v.en}" بالشكل الصحيح`
      : it.skill === "neg" ? `اكتب النفي مع "${it.v.en}"`
      : it.skill === "q" ? "اكتب بداية السؤال"
      : it.skill === "short" ? "اكتب الإجابة المختصرة"
      : `اكتب "${it.adv}" و"${it.v.en}" بالترتيب الصحيح`,
    // نسمح بالأشكال المختصرة والكاملة (don't = do not) — التطبيع يوحّدها قبل المقارنة
    strict: Array.from(new Set([...words, "do", "not", "i", "am"])),
    wrong: () => { const w = pickWrong(it); return { token: show(w.token), err: w.err }; },
    wrongWhy: (w: KitWrong) => whyOf(w.token),
    fixChoices: shown => it.choices.map(show).filter(c => c.toLowerCase() !== (shown ?? "").toLowerCase()).slice(0, 2),
    label: t => t ?? show(it.wrongs[0].token),
  };
}

/** يوحّد ما كتبه المتعلّم حتى نفهمه */
const expand = (s: string) => s.toLowerCase().replace(/[‘’]/g, "'")
  .replace(/\b(do|does|is|are)n't\b/g, "$1 not").replace(/\bi'm\b/g, "i am").replace(/[.,!?—]/g, " ").replace(/\s+/g, " ").trim();

// ═════════ تسجيل القاعدة في القالب ═════════
registerRule<PresentData>({
  prefix: "pr",
  topic: "present-simple",
  data: bank => (bank.kit ? { ...(bank.kit.data as PresentData), scope: bank.kit.scope as PresentData["scope"], force: bank.kit.force } : undefined),
  build: (d, needs) => toKit(buildItem(d, needs)),
  texts: {
    choose: "اختر الصحيح",
    fill: "اكتب الفعل بالشكل الصحيح",
    translate: () => "ترجم للإنجليزية — انتبه لشكل الفعل",
    correct: err => (err === "be" ? "صحّح الخطأ — فيها كلمة زائدة" : err === "not" ? "صحّح النفي"
      : err === "q-be" || err === "q-none" ? "صحّح السؤال" : err === "short-be" || err === "short-verb" ? "صحّح الإجابة المختصرة"
      : err === "freq" ? "صحّح ترتيب الكلمات" : "صحّح الخطأ في الفعل"),
  },
}, {
  // ── نصائح البومة لهذه القاعدة ──
  classify: (ex: GrammarExercise, userAnswer: string) => {
    const m = ex.meta ?? {};
    const byErr: Record<string, string> = { be: "pr-be", ing: "pr-ing", s: "pr-s", not: "pr-not", "q-be": "pr-q", "q-none": "pr-q", "short-be": "pr-short", "short-verb": "pr-short", freq: "pr-freq" };
    if (ex.options?.length === 2 && ex.options[0].startsWith("صحيحة")) return "pr-judge";
    if (userAnswer.trim().startsWith("صحيحة")) return byErr[m.err ?? ""] ?? "pr-general";
    if (ex.options?.[0]?.startsWith("صحيحة")) return ex.answer.startsWith("صحيحة") ? "pr-judge" : byErr[m.err ?? ""] ?? "pr-general";
    if (ex.type === "reorder") return "order";
    const full = ex.sentence?.includes("___") ? ex.sentence.replace("___", userAnswer) : userAnswer;
    const ansFull = ex.sentence?.includes("___") ? ex.sentence.replace("___", ex.answer) : ex.answer;
    const u = ` ${expand(full)} `, ans = ` ${expand(ansFull)} `;
    const has = (w: string) => u.includes(` ${w} `);
    if (m.the && has(m.the) && !ans.includes(` ${m.the} `)) return "pr-the";
    if (ex.skill === "short") return "pr-short";
    if (ex.skill === "q" && !/^ do /.test(u)) return "pr-q";
    if (/ (am|are) not /.test(u)) return "pr-be";
    if (has("not") && !has("do not")) return "pr-not";
    if (has("no") && !ans.includes(" no ")) return "pr-not";
    if (/ (am|are) /.test(u) && !/ (am|are) /.test(ans)) return "pr-be";
    if (m.ving && has(m.ving)) return "pr-ing";
    if (m.vs && has(m.vs)) return "pr-s";
    if (m.adv && m.verb && u.includes(` ${m.verb} ${m.adv} `)) return "pr-freq";
    return "pr-general";
  },
  general: "pr-general",
  tips: {
    "pr-be": { title: "لا am / are قبل الفعل", patternTitle: "لاحظت شي",
      body: "am / is / are مع الصفات والأسماء (I am tired · I am a student). الفعل العادي يجي لحاله: I drink · We play.",
      patternBody: "أكثر من مرة حطّيت am / are قبل الفعل. تذكّر: I drink — مو I am drink.",
      examples: [{ text: "I am drink coffee.", ok: false }, { text: "I drink coffee.", ok: true }, { text: "I am tired.", ok: true }] },
    "pr-ing": { title: "العادة بدون ing",
      body: "اللي يتكرّر (كل يوم · كل صباح · عادةً) نقوله بالفعل كما هو. ing للي يصير الحين — وهذي قاعدة نتعلّمها بعدين.",
      examples: [{ text: "I drinking tea every day.", ok: false }, { text: "I drink tea every day.", ok: true }] },
    "pr-s": { title: "s بس مع he / she / it",
      body: "مع I · you · we · they الفعل بدون s. الـ s نضيفها بس مع he / she / it — وهي القاعدة الجاية.",
      examples: [{ text: "They plays football.", ok: false }, { text: "They play football.", ok: true }] },
    "pr-not": { title: "النفي = don't", patternTitle: "لاحظت شي",
      body: "بالعربي «لا» قبل الفعل تكفي. بالإنجليزي نحتاج don't (do not) قبل الفعل.",
      examples: [{ text: "I not like tea.", ok: false }, { text: "I no like tea.", ok: false }, { text: "I don't like tea.", ok: true }] },
    "pr-q": { title: "«هل» = Do",
      body: "سؤال الفعل يبدأ بـ Do: Do you…? · Do they…؟ وAre you…? للصفات بس (Are you tired?).",
      examples: [{ text: "You like tea?", ok: false }, { text: "Are you like tea?", ok: false }, { text: "Do you like tea?", ok: true }] },
    "pr-short": { title: "جاوب بنفس كلمة السؤال",
      body: "السؤال بدأ بـ Do؟ الجواب: Yes, I do · No, I don't. (وإذا بدأ بـ Are: Yes, I am.)",
      examples: [{ text: "Do you like tea? — Yes, I am.", ok: false }, { text: "Do you like tea? — Yes, I do.", ok: true }] },
    "pr-freq": { title: "always قبل الفعل",
      body: "كلمات التكرار (always · usually · often · sometimes) تجي بين الفاعل والفعل.",
      examples: [{ text: "I drink always coffee.", ok: false }, { text: "I always drink coffee.", ok: true }] },
    "pr-the": { title: "العموم بدون the",
      body: "بالعربي نقول «أشرب القهوة» بـ«ال». بالإنجليزي لما نتكلم عن الشي بشكل عام ما نحط the.",
      examples: [{ text: "I like the coffee.", ok: false }, { text: "I like coffee.", ok: true }] },
    "pr-judge": { title: "اقرأها بتمهّل",
      body: "شيّك على أربع: ما فيه am / are قبل الفعل؟ الفعل بدون s و ing؟ النفي بـ don't؟ والسؤال يبدأ بـ Do؟",
      examples: [{ text: "We don't eat fish.", ok: true }, { text: "They are play tennis.", ok: false }] },
    "pr-general": { title: "خذ نفَس",
      body: "المضارع البسيط للعادات: I drink · I don't drink · Do you drink? — Yes, I do.",
      examples: [{ text: "I drink coffee every morning." }, { text: "Do you play football?" }] },
  },
});
