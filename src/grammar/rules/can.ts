import type { GrammarExercise } from "../types";
import { pick, shuffle } from "../gen-core";
import { FACT_ONLY, type CanData, type CnVerb, type CnSubject, type CnPerson } from "../banks/can-bank";
import { registerRule } from "../kit/registry";
import type { KitItem, KitWrong, KitNeeds } from "../kit/rule-kit";

// ════════════════════════════════════════════════════════════════
//  مولّد تمارين «can / can't» (القدرة)
//
//  ما يُخطئ فيه العربي تحديداً:
//   • to بعد can (من «أستطيع أن»): ✗ I can to swim.
//   • s بعد can مع he / she (من القاعدة السابقة): ✗ She can swims · ✗ He cans swim.
//   • ing بعد can: ✗ I can swimming.
//   • النفي بـ don't / not: ✗ I don't can swim · ✗ I not can swim.
//   • السؤال بـ Do: ✗ Do you can swim? · ✗ You can swim?
//   • الإجابة المختصرة: ✗ Yes, I do. → Yes, I can.
//  المهارات الخمس (لتغطية اختبار الإتقان):
//   aff (can + الفعل) · he (مع he / she: لا s) · neg (can't) · q (Can you…?) · short (Yes, I can)
// ════════════════════════════════════════════════════════════════

export type CnSkill = "aff" | "he" | "neg" | "q" | "short";
const CAN_AR: Record<CnPerson, string> = { i: "أستطيع", you: "تستطيع", he: "يستطيع", she: "تستطيع", we: "نستطيع", they: "يستطيعون" };
const third = (s: CnSubject) => s.p === "he" || s.p === "she";
const lc = (s: string) => (/^(My|The|He|She|You|They|We)\b/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

interface Wrong { token: string; err: string; p: number; why: string }
interface Item {
  pre: string; token: string; post: string;
  ar: string; skill: CnSkill; choices: string[]; wrongs: Wrong[]; why: string;
  v: CnVerb; subj: string; atStart: boolean; short?: boolean;
}

/** جملة أساسية: فاعل + فعل + مفعول (+ هل القدرة حقيقية؟) */
function pickClause(d: CanData, opts: { third?: boolean; notThird?: boolean; can?: boolean; ask?: boolean }) {
  const useFact = !opts.notThird && Math.random() < (opts.third ? 0.3 : 0.2);
  if (useFact) {
    const facts = d.facts.filter(f => (opts.can === undefined || f.can === opts.can) && (!opts.ask || f.subj.ask));
    if (facts.length) {
      const f = pick(facts);
      const v = d.verbs.find(x => x.en === f.verb)!;
      const o = f.obj ? v.objs.find(x => x.en === f.obj)! : undefined;
      return { s: f.subj, v, o, fact: f.can };
    }
  }
  const people = d.people.filter(s => (!opts.third || third(s)) && (!opts.notThird || !third(s)) && (!opts.ask || s.ask));
  const s = pick(people);
  const v = pick(d.verbs.filter(x => !FACT_ONLY.includes(x.en)));
  const o = v.objs.length ? pick(v.objs) : undefined;
  return { s, v, o, fact: undefined as boolean | undefined };
}
const objEn = (o?: { en: string }) => (o ? ` ${o.en}` : "");
const objAr = (o?: { ar: string }) => (o ? ` ${o.ar}` : "");
/** «أنا أستطيع أن أسبح» · «لا يستطيع الرضيع أن يمشي» */
const arClause = (s: CnSubject, v: CnVerb, o: { ar: string } | undefined, neg: boolean) =>
  `${s.ar} ${neg ? "لا " : ""}${CAN_AR[s.p]} أن ${v.ar[s.p]}${objAr(o)}`;

/** «هل تستطيع أن تسبح؟» — نحذف الفاعل مع أنت وهم فقط (مع «هي» نذكره حتى ما تلتبس بـ «أنت») */
const qArOf = (s: CnSubject, v: CnVerb, o?: { ar: string }) =>
  `هل ${CAN_AR[s.p]}${s.en === "You" || s.en === "They" ? "" : " " + s.ar} أن ${v.ar[s.p]}${objAr(o)}؟`;

const TO_WHY = (v: CnVerb, s: CnSubject) =>
  `بالعربي «${CAN_AR[s.p]} أن ${v.ar[s.p]}» فيها «أن»، لكن بعد can ما نحط to: can ${v.en}.`;

// ═════════ ١) الإثبات: I can swim ═════════
function affItem(d: CanData): Item {
  const { s, v, o } = pickClause(d, { notThird: true });
  return {
    pre: s.en, token: `can ${v.en}`, post: `${objEn(o).trim()}.`.replace(/^\.$/, "."), ar: `${arClause(s, v, o, false)}.`, skill: "aff", v, subj: s.en, atStart: false,
    choices: [`can ${v.en}`, `can to ${v.en}`, `can ${v.ing}`],
    wrongs: [
      { token: `can to ${v.en}`, err: "to", p: 0.65, why: TO_WHY(v, s) },
      { token: `can ${v.ing}`, err: "ing", p: 0.35, why: `بعد can الفعل يجي كما هو — بدون ing: can ${v.en}.` },
    ],
    why: `can + الفعل كما هو (بدون to): ${s.en} can ${v.en}.`,
  };
}

// ═════════ ٢) مع he / she: لا s ═════════
function heItem(d: CanData): Item {
  const { s, v, o } = pickClause(d, { third: true, can: true });
  return {
    pre: s.en, token: `can ${v.en}`, post: `${objEn(o).trim()}.`, ar: `${arClause(s, v, o, false)}.`, skill: "he", v, subj: s.en, atStart: false,
    choices: [`can ${v.en}`, `can ${v.s}`, `cans ${v.en}`],
    wrongs: [
      { token: `can ${v.s}`, err: "s", p: 0.55, why: `صح إن ${s.pron} ياخذ s في المضارع (${v.s})، لكن بعد can الفعل يرجع بدون s: can ${v.en}.` },
      { token: `cans ${v.en}`, err: "cans", p: 0.25, why: `can ما تتغيّر أبداً — لا s ولا غيرها: ${s.en} can ${v.en}.` },
      { token: `can to ${v.en}`, err: "to", p: 0.2, why: TO_WHY(v, s) },
    ],
    why: `can ما تتغيّر مع he / she / it، والفعل بعدها بدون s: ${s.en} can ${v.en}.`,
  };
}

// ═════════ ٣) النفي: I can't swim ═════════
function negItem(d: CanData): Item {
  const { s, v, o } = pickClause(d, { can: false });
  const aux = third(s) || s.pron === "it" ? "doesn't" : "don't";
  const tw: Wrong = third(s)
    ? { token: `can't ${v.s}`, err: "s", p: 0.35, why: `بعد can't الفعل بدون s: can't ${v.en}.` }
    : { token: `can't to ${v.en}`, err: "to", p: 0.35, why: `بعد can't ما نحط to: can't ${v.en}.` };
  return {
    pre: s.en, token: `can't ${v.en}`, post: `${objEn(o).trim()}.`, ar: `${arClause(s, v, o, true)}.`, skill: "neg", v, subj: s.en, atStart: false,
    choices: [`can't ${v.en}`, `${aux} can ${v.en}`, tw.token],
    wrongs: [
      { token: `${aux} can ${v.en}`, err: "dont", p: 0.45, why: `can ما تحتاج ${aux} — نفيها بإضافة not لها مباشرة: can't (cannot) ${v.en}.` },
      tw,
      { token: `not can ${v.en}`, err: "not", p: 0.2, why: `not تجي بعد can مو قبلها: can't (cannot) ${v.en}.` },
    ],
    why: `النفي: can't (cannot) + الفعل كما هو — ${s.en} can't ${v.en}.`,
  };
}

// ═════════ ٤) السؤال: Can you swim? ═════════
function qItem(d: CanData, needs: KitNeeds): Item {
  const { s, v, o } = pickClause(d, { ask: true });
  const sl = lc(s.en);
  const qAr = qArOf(s, v, o);
  const aux = third(s) || s.pron === "it" ? "does" : "do";
  if (!needs.forReorder && !needs.forTranslate && Math.random() < 0.35) {
    return {
      pre: `Can ${sl}`, token: v.en, post: `${objEn(o).trim()}?`, ar: qAr, skill: "q", v, subj: s.en, atStart: false,
      choices: [v.en, third(s) ? v.s : `to ${v.en}`, v.ing],
      wrongs: [
        third(s)
          ? { token: v.s, err: "s", p: 0.6, why: `بعد can الفعل بدون s: Can ${sl} ${v.en}…?` }
          : { token: `to ${v.en}`, err: "to", p: 0.6, why: `بعد can ما نحط to: Can ${sl} ${v.en}…?` },
        { token: v.ing, err: "ing", p: 0.4, why: `بعد can الفعل كما هو — بدون ing: Can ${sl} ${v.en}…?` },
      ],
      why: `السؤال: Can + الفاعل + الفعل كما هو — Can ${sl} ${v.en}…?`,
    };
  }
  return {
    pre: "", token: `can ${sl}`, post: `${v.en}${objEn(o)}?`, ar: qAr, skill: "q", v, subj: s.en, atStart: true,
    choices: [`can ${sl}`, `${aux} ${sl} can`, `${sl} can`],
    wrongs: [
      { token: `${aux} ${sl} can`, err: "q-do", p: 0.55, why: `can تسأل بنفسها — ما تحتاج ${aux}: نقدّم can على الفاعل: Can ${sl} ${v.en}…?` },
      { token: `${sl} can`, err: "q-order", p: 0.45, why: `بالعربي «هل» تكفي، وبالإنجليزي نقدّم can على الفاعل: Can ${sl} ${v.en}…?` },
    ],
    why: `«هل يستطيع…؟» = Can + الفاعل + الفعل: Can ${sl} ${v.en}…?`,
  };
}

// ═════════ ٥) الإجابة المختصرة: Yes, I can. ═════════
function shortItem(d: CanData): Item {
  const { s, v, o, fact } = pickClause(d, { ask: true });
  const sl = lc(s.en);
  const qAr = qArOf(s, v, o);
  const yes = fact ?? Math.random() < 0.5;
  const a = s.en === "You" ? "I" : s.pron;
  const doAux = a === "I" || a === "they" ? "do" : "does";
  const be = a === "I" ? "am" : a === "they" ? "are" : "is";
  const tok = yes ? `Yes, ${a} can.` : `No, ${a} can't.`;
  const doTok = yes ? `Yes, ${a} ${doAux}.` : `No, ${a} ${doAux}n't.`;
  const beTok = yes ? `Yes, ${a} ${be}.` : a === "I" ? "No, I'm not." : `No, ${a} ${be}n't.`;
  return {
    pre: `Can ${sl} ${v.en}${objEn(o)}?`, token: tok, post: "", ar: `${qAr} — ${yes ? "نعم" : "لا"}.`, skill: "short", v, subj: s.en, atStart: false, short: true,
    choices: [tok, doTok, beTok],
    wrongs: [
      { token: doTok, err: "short-do", p: 0.6, why: `السؤال بدأ بـ Can، فالإجابة بـ can: ${tok} (${doTok.replace(/\.$/, "")} للسؤال اللي يبدأ بـ ${doAux === "do" ? "Do" : "Does"}).` },
      { token: beTok, err: "short-be", p: 0.4, why: `الإجابة المختصرة تكرّر كلمة السؤال — والسؤال بـ Can: ${tok}` },
    ],
    why: `السؤال بدأ بـ Can، فالإجابة المختصرة بـ can: ${tok}`,
  };
}

// ── اختيار المهارة حسب نطاق المرحلة ──
const ALLOWED: Record<NonNullable<CanData["scope"]>, [CnSkill, number][]> = {
  basic: [["aff", 0.6], ["he", 0.4]],
  negq: [["aff", 0.05], ["he", 0.05], ["neg", 0.35], ["q", 0.35], ["short", 0.2]],
  all: [["aff", 0.15], ["he", 0.2], ["neg", 0.2], ["q", 0.2], ["short", 0.25]],
};
function chooseSkill(d: CanData): CnSkill {
  if (d.force) return d.force as CnSkill;
  const list = ALLOWED[d.scope ?? "all"];
  let r = Math.random();
  for (const [s, w] of list) { if ((r -= w) <= 0) return s; }
  return list[list.length - 1][0];
}

function buildItem(d: CanData, needs: KitNeeds): Item {
  let sk = chooseSkill(d);
  if (sk === "short" && (needs.forReorder || needs.forTranslate)) sk = "q";
  return sk === "aff" ? affItem(d) : sk === "he" ? heItem(d) : sk === "neg" ? negItem(d) : sk === "q" ? qItem(d, needs) : shortItem(d);
}

function pickWrong(it: Item) {
  let r = Math.random() * it.wrongs.reduce((s, w) => s + w.p, 0);
  for (const w of it.wrongs) { if ((r -= w.p) <= 0) return w; }
  return it.wrongs[it.wrongs.length - 1];
}

function toKit(it: Item): KitItem {
  const show = (t: string) => (it.atStart ? t[0].toUpperCase() + t.slice(1) : t);
  // الجملة: «I can swim.» — والنقطة تلتصق بالكلمة الأخيرة لو ما فيه مفعول
  const join = (t: string) => {
    const body = [it.pre, show(t)].filter(Boolean).join(" ");
    return it.post === "." || it.post === "?" ? body + it.post : [body, it.post].filter(Boolean).join(" ");
  };
  const render = (t: string | null) => join(t ?? it.wrongs[0].token);
  const sentence = render(it.token);
  const whyOf = (t: string | null) => it.wrongs.find(w => w.token.toLowerCase() === (t ?? it.wrongs[0].token).toLowerCase())?.why ?? it.wrongs[0].why;
  const words = sentence.toLowerCase().replace(/[.,?]/g, "").split(" ");
  const blank = it.post === "." || it.post === "?" ? `${[it.pre, "___"].filter(Boolean).join(" ")}${it.post}` : [it.pre, "___", it.post].filter(Boolean).join(" ");
  return {
    render, blank,
    token: show(it.token), ar: it.ar, skill: it.skill, why: it.why,
    key: `cn|${it.v.en}|${it.subj}`,
    vocab: { en: it.v.en, ar: it.v.ar.i },
    meta: { topic: "can", verb: it.v.en, vs: it.v.s, ving: it.v.ing, short: it.short },
    choices: shuffle(it.choices).map(show),
    chooseQ: it.short ? "اختر الإجابة المختصرة الصحيحة" : it.atStart ? "اختر بداية السؤال الصحيحة" : "اختر الصحيح",
    fillQ: it.short ? "اكتب الإجابة المختصرة"
      : it.atStart ? "اكتب بداية السؤال"
      : it.skill === "neg" ? `اكتب النفي مع "${it.v.en}"`
      : it.skill === "q" ? `اكتب الفعل "${it.v.en}" بالشكل الصحيح`
      : `اكتب can مع الفعل "${it.v.en}"`,
    strict: Array.from(new Set([...words, "can", "not", "cannot"])),
    wrong: () => { const w = pickWrong(it); return { token: show(w.token), err: w.err }; },
    wrongWhy: (w: KitWrong) => whyOf(w.token),
    fixChoices: shown => it.choices.map(show).filter(c => c.toLowerCase() !== (shown ?? "").toLowerCase()).slice(0, 2),
    label: t => t ?? show(it.wrongs[0].token),
  };
}

/** يوحّد ما كتبه المتعلّم حتى نفهمه */
const expand = (s: string) => s.toLowerCase().replace(/[‘’]/g, "'")
  .replace(/\bcan't\b|\bcannot\b/g, "can not").replace(/\b(do|does|is|are)n't\b/g, "$1 not").replace(/\bi'm\b/g, "i am")
  .replace(/[.,!?—]/g, " ").replace(/\s+/g, " ").trim();

// ═════════ تسجيل القاعدة في القالب ═════════
registerRule<CanData>({
  prefix: "cn",
  topic: "can",
  data: bank => (bank.kit ? { ...(bank.kit.data as CanData), scope: bank.kit.scope as CanData["scope"], force: bank.kit.force } : undefined),
  build: (d, needs) => toKit(buildItem(d, needs)),
  texts: {
    choose: "اختر الصحيح",
    fill: "اكتب can مع الفعل",
    translate: () => "ترجم للإنجليزية — انتبه لما بعد can",
    correct: err => (err === "to" ? "صحّح الخطأ — فيها كلمة زائدة" : err === "s" || err === "cans" || err === "ing" ? "صحّح الخطأ في الفعل"
      : err === "dont" || err === "not" ? "صحّح النفي" : err === "q-do" || err === "q-order" ? "صحّح السؤال"
      : "صحّح الإجابة المختصرة"),
  },
}, {
  // ── نصائح البومة لهذه القاعدة ──
  classify: (ex: GrammarExercise, userAnswer: string) => {
    const m = ex.meta ?? {};
    const byErr: Record<string, string> = { to: "cn-to", s: "cn-s", cans: "cn-s", ing: "cn-ing", dont: "cn-dont", not: "cn-not", "q-do": "cn-q", "q-order": "cn-q", "short-do": "cn-short", "short-be": "cn-short" };
    if (ex.options?.length === 2 && ex.options[0].startsWith("صحيحة")) return "cn-judge";
    if (userAnswer.trim().startsWith("صحيحة")) return byErr[m.err ?? ""] ?? "cn-general";
    if (ex.options?.[0]?.startsWith("صحيحة")) return ex.answer.startsWith("صحيحة") ? "cn-judge" : byErr[m.err ?? ""] ?? "cn-general";
    if (ex.type === "reorder") return "order";
    if (m.short) return "cn-short";
    const full = ex.sentence?.includes("___") ? ex.sentence.replace("___", userAnswer) : userAnswer;
    const ansFull = ex.sentence?.includes("___") ? ex.sentence.replace("___", ex.answer) : ex.answer;
    const u = ` ${expand(full)} `, ans = ` ${expand(ansFull)} `;
    if (/ can (not )?to /.test(u) || / to /.test(u) && !/ to /.test(ans)) return "cn-to";
    if (/ cans /.test(u) || (m.vs && u.includes(` ${m.vs} `) && !ans.includes(` ${m.vs} `))) return "cn-s";
    if (m.ving && u.includes(` ${m.ving} `)) return "cn-ing";
    if (/ (do|does) (not )?(\w+ )?can /.test(u)) return /^ (do|does) /.test(u) && !/ not /.test(u) ? "cn-q" : "cn-dont";
    if (/ not can /.test(u)) return "cn-not";
    if (/^ can /.test(ans) && !/^ can /.test(u)) return "cn-q";
    return "cn-general";
  },
  general: "cn-general",
  tips: {
    "cn-to": { title: "can بدون to", patternTitle: "لاحظت شي",
      body: "بالعربي «أستطيع أن أسبح» فيها «أن» — فنحس إن لازم to. لكن بعد can الفعل يجي مباشرة بدون to.",
      patternBody: "أكثر من مرة حطّيت to بعد can. تذكّر: can swim — مو can to swim.",
      examples: [{ text: "I can to swim.", ok: false }, { text: "I can swim.", ok: true }] },
    "cn-s": { title: "can ما تتغيّر", patternTitle: "لاحظت شي",
      body: "مع he / she / it الفعل العادي ياخذ s (He swims)، لكن مع can لا can تاخذ s ولا الفعل بعدها.",
      examples: [{ text: "She can swims.", ok: false }, { text: "He cans swim.", ok: false }, { text: "She can swim.", ok: true }] },
    "cn-ing": { title: "بعد can الفعل كما هو",
      body: "بعد can نحط الفعل بأصله — بدون ing وبدون s وبدون to.",
      examples: [{ text: "I can swimming.", ok: false }, { text: "I can swim.", ok: true }] },
    "cn-dont": { title: "can تنفي نفسها",
      body: "can ما تحتاج don't ولا doesn't. نضيف not لها مباشرة: can't (cannot).",
      examples: [{ text: "I don't can drive.", ok: false }, { text: "She doesn't can swim.", ok: false }, { text: "I can't drive.", ok: true }] },
    "cn-not": { title: "not بعد can",
      body: "بالعربي «لا أستطيع» — «لا» قبل. بالإنجليزي not بعد can: can't = cannot.",
      examples: [{ text: "I not can swim.", ok: false }, { text: "I can't swim.", ok: true }] },
    "cn-q": { title: "can تسأل بنفسها",
      body: "السؤال: نقدّم can على الفاعل — بدون do / does.",
      examples: [{ text: "Do you can swim?", ok: false }, { text: "You can swim?", ok: false }, { text: "Can you swim?", ok: true }] },
    "cn-short": { title: "Yes, I can",
      body: "السؤال بدأ بـ Can؟ الجواب بـ can: Yes, I can · No, she can't.",
      examples: [{ text: "Can you swim? — Yes, I do.", ok: false }, { text: "Can you swim? — Yes, I can.", ok: true }] },
    "cn-judge": { title: "اقرأها بتمهّل",
      body: "بعد can الفعل بأصله (لا to ولا s ولا ing)؟ النفي can't؟ والسؤال يبدأ بـ Can؟",
      examples: [{ text: "My sister can't drive.", ok: true }, { text: "He can plays chess.", ok: false }] },
    "cn-general": { title: "خذ نفَس",
      body: "can + الفعل بأصله: I can swim · She can't drive · Can you cook? — Yes, I can.",
      examples: [{ text: "Ahmed can speak English." }, { text: "The fish can't fly." }] },
  },
});
