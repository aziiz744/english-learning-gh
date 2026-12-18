import type { GrammarExercise } from "../types";
import { pick, shuffle } from "../gen-core";
import type { ThirdData, T3Verb, T3Subject, T3Obj } from "../banks/third-person-bank";
import { registerRule } from "../kit/registry";
import type { KitItem, KitWrong, KitNeeds } from "../kit/rule-kit";

// ════════════════════════════════════════════════════════════════
//  مولّد تمارين «إضافة s مع he / she / it»
//
//  ما يُخطئ فيه العربي تحديداً:
//   • نسيان s: ✗ He drink coffee. (أشهر خطأ — الفعل العربي ما يتغيّر آخره بهالشكل)
//   • is قبل الفعل: ✗ She is work in a bank.
//   • الإملاء: ✗ watchs · gos · studys · haves
//   • النفي: ✗ He don't like · ✗ He doesn't likes
//   • السؤال: ✗ Do he…? · ✗ Is he drink…? · ✗ Does he drinks…?
//   • الإجابة: ✗ Yes, he is. → Yes, he does.
//   • s مع الجمع: ✗ They drinks.
//  المهارات الخمس (لتغطية اختبار الإتقان):
//   s (+s) · spell (es / ies / has) · neg (doesn't) · q (Does…? والإجابة) · who (مين ياخذ s؟)
// ════════════════════════════════════════════════════════════════

export type T3Skill = "s" | "spell" | "neg" | "q" | "who";
/** الفاعل وسط الجملة: «Does your brother…» — والأسماء تبقى كبيرة (Does Ahmed…) */
const lc = (s: string) => (/^(My|Your|The|He|She|It)\b/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
/** «He = he» تكرار — للضمير نقول «مع he»، وللاسم «My mother = she» */
const who = (s: T3Subject) => (/^(He|She|It)$/.test(s.en) ? `مع ${s.pron}` : `${s.en} = ${s.pron}،`);

interface Wrong { token: string; err: string; p: number; why: string }
interface Item {
  pre: string; token: string; post: string;
  ar: string; skill: T3Skill; choices: string[]; wrongs: Wrong[]; why: string;
  v: T3Verb; subj: string; atStart: boolean; plural?: boolean; short?: boolean; the?: string;
}

function subjFor(d: ThirdData, v: T3Verb, opts: { ask?: boolean } = {}): T3Subject {
  const ok = d.subjects.filter(s =>
    (v.who === "both" || (v.who === "animals") === !!s.animal) &&
    (!opts.ask || s.ask) &&
    (v.en !== "have" || !opts.ask || ["Ahmed", "Sara"].includes(s.en)));
  return pick(ok);
}
function objFor(v: T3Verb, s: T3Subject | null, withTime: boolean, d: ThirdData) {
  const objs = v.objs.filter(o => !s?.animal || o.animal);
  const o: T3Obj = pick(objs.length ? objs : v.objs);
  const fem = s?.g === "f";
  const t = withTime && v.times.length && Math.random() < 0.7 ? d.times[pick(v.times)] : undefined;
  const oen = fem && o.enF ? o.enF : o.en, oar = fem && o.arF ? o.arF : o.ar;
  return { o, en: `${oen}${t ? " " + t.en : ""}`, ar: `${oar}${t ? " " + t.ar : ""}`, t };
}
const arV = (v: T3Verb, s: T3Subject) => v.ar[s.g];

const SPELL_WHY = (v: T3Verb): string => {
  switch (v.spell) {
    case "es": return v.en === "go" ? `"go" تنتهي بـ o، فنضيف es: goes.` : `"${v.en}" تنتهي بـ ${v.en.match(/(ch|sh|x|ss|s)$/)?.[1] ?? "ch"}، فنضيف es عشان تنطق: ${v.s}.`;
    case "ies": return `"${v.en}" قبل y حرف ساكن، فنحذف y ونضيف ies: ${v.s}.`;
    case "irr": return v.en === "have" ? `"have" شاذة: مع he / she / it تصير has.` : `"do" مع he / she / it تصير does.`;
    default: return `مع he / she / it نضيف s للفعل: ${v.s}.`;
  }
};

// ═════════ ١ و٢) الإثبات: He drinks · She watches ═════════
function affItem(d: ThirdData, spell: boolean): Item {
  const v = pick(d.verbs.filter(x => (spell ? x.spell !== "s" : x.spell === "s")));
  const s = subjFor(d, v);
  const p = objFor(v, s, true, d);
  const wrongs: Wrong[] = spell
    ? [
      { token: v.naive, err: "spell", p: 0.6, why: `${v.naive} غلط — ${SPELL_WHY(v)}` },
      { token: v.en, err: "drop", p: 0.4, why: `${who(s)} فلازم الفعل ينتهي بـ s: ${v.s} — مو ${v.en}.` },
    ]
    : [
      { token: v.en, err: "drop", p: 0.65, why: `${who(s)} لازم نضيف s للفعل: ${v.s}. هذا أشهر خطأ عند العرب.` },
      { token: `is ${v.en}`, err: "be", p: 0.35, why: `ما نحط is قبل الفعل العادي — ${s.en} ${v.s}. (is مع الصفات: ${s.en} is happy.)` },
    ];
  return {
    pre: s.en, token: v.s, post: `${p.en}.`, ar: `${s.ar} ${arV(v, s)} ${p.ar}.`, skill: spell ? "spell" : "s", v, subj: s.en, atStart: false, the: p.o.the,
    choices: [v.s, ...wrongs.map(w => w.token)], wrongs,
    why: spell ? SPELL_WHY(v)
      : /^(He|She|It)$/.test(s.en) ? `مع ${s.pron} نضيف s للفعل: ${v.s}.` : `${s.en} = ${s.pron}، ومع ${s.pron} نضيف s للفعل: ${v.s}.`,
  };
}

// ═════════ ٣) النفي: He doesn't drink ═════════
function negItem(d: ThirdData): Item {
  const v = pick(d.verbs);
  const s = subjFor(d, v);
  const p = objFor(v, s, true, d);
  const neg = v.arNeg ? v.arNeg[s.g] : `لا ${arV(v, s)}`;
  return {
    pre: s.en, token: `doesn't ${v.en}`, post: `${p.en}.`, ar: `${s.ar} ${neg} ${p.ar}.`, skill: "neg", v, subj: s.en, atStart: false, the: p.o.the,
    choices: [`doesn't ${v.en}`, `doesn't ${v.s}`, `don't ${v.en}`],
    wrongs: [
      { token: `doesn't ${v.s}`, err: "neg-s", p: 0.45, why: `الـ s راحت لـ does — فالفعل بعد doesn't يرجع بدون s: doesn't ${v.en}.` },
      { token: `don't ${v.en}`, err: "dont", p: 0.4, why: `مع ${s.pron} نستخدم doesn't مو don't: ${s.en} doesn't ${v.en}.` },
      { token: `not ${v.s}`, err: "not", p: 0.15, why: `النفي يحتاج doesn't: ${s.en} doesn't ${v.en} — مو ${s.en} not ${v.s}.` },
    ],
    why: `النفي مع he / she / it: doesn't + الفعل بدون s — ${s.en} doesn't ${v.en}.`,
  };
}

// ═════════ ٤) السؤال: Does Ahmed drink…? · Yes, he does. ═════════
function qItem(d: ThirdData, needs: KitNeeds): Item {
  const v = pick(d.verbs.filter(x => x.en !== "do"));
  const s = subjFor(d, v, { ask: true });
  const p = objFor(v, s, true, d);
  const sl = lc(s.en);
  // «هل لدى أحمد سيارة؟» — have تُبنى بـ «لدى»، والباقي فعل + فاعل
  const qAr = v.en === "have" ? `هل لدى ${s.ar} ${p.ar}؟` : `هل ${arV(v, s)} ${s.ar} ${p.ar}؟`;
  const kind = needs.forReorder || needs.forTranslate ? "aux" : pick(["aux", "aux", "verb", "short"] as const);
  if (kind === "short") {
    const yes = Math.random() < 0.5;
    const pr = s.pron;
    const tok = yes ? `Yes, ${pr} does.` : `No, ${pr} doesn't.`;
    const beTok = yes ? `Yes, ${pr} is.` : `No, ${pr} isn't.`;
    const doTok = yes ? `Yes, ${pr} do.` : `No, ${pr} don't.`;
    return {
      pre: `Does ${sl} ${v.en} ${p.en}?`, token: tok, post: "", ar: `${qAr} — ${yes ? "نعم" : "لا"}.`, skill: "q", v, subj: s.en, atStart: false, short: true,
      choices: [tok, beTok, doTok],
      wrongs: [
        { token: beTok, err: "short-be", p: 0.55, why: `السؤال بدأ بـ Does، فالإجابة بـ does: ${tok} (${beTok.replace(/\.$/, "")} للسؤال اللي يبدأ بـ Is).` },
        { token: doTok, err: "short-do", p: 0.45, why: `مع ${pr} نقول does / doesn't — مو do / don't: ${tok}` },
      ],
      why: `السؤال بدأ بـ Does، فالإجابة المختصرة بـ does: ${tok}`,
    };
  }
  if (kind === "verb") {
    return {
      pre: `Does ${sl}`, token: v.en, post: `${p.en}?`, ar: qAr, skill: "q", v, subj: s.en, atStart: false, the: p.o.the,
      choices: [v.en, v.s, `is ${v.en}`],
      wrongs: [
        { token: v.s, err: "q-s", p: 0.75, why: `الـ s راحت لـ Does — فالفعل بعدها بدون s: Does ${sl} ${v.en}…?` },
        { token: `is ${v.en}`, err: "be", p: 0.25, why: `ما نحط is بعد Does — Does ${sl} ${v.en}…?` },
      ],
      why: `بعد Does الفعل يرجع بدون s: Does ${sl} ${v.en}…?`,
    };
  }
  return {
    pre: "", token: `does ${sl}`, post: `${v.en} ${p.en}?`, ar: qAr, skill: "q", v, subj: s.en, atStart: true, the: p.o.the,
    choices: [`does ${sl}`, `do ${sl}`, `is ${sl}`],
    wrongs: [
      { token: `do ${sl}`, err: "q-do", p: 0.55, why: `مع he / she / it نسأل بـ Does مو Do: Does ${sl} ${v.en}…?` },
      { token: `is ${sl}`, err: "q-be", p: 0.45, why: `Is… للصفات (Is ${sl} happy?). مع الفعل نسأل بـ Does: Does ${sl} ${v.en}…?` },
    ],
    why: `«هل» مع he / she / it = Does، والفعل بعدها بدون s: Does ${sl} ${v.en}…?`,
  };
}

// ═════════ ٥) مين ياخذ s؟ He drinks · They drink ═════════
function whoItem(d: ThirdData): Item {
  const v = pick(d.verbs.filter(x => x.who === "people" && x.en !== "do"));
  const p = objFor(v, null, true, d);
  if (Math.random() < 0.5) {
    const s = subjFor(d, v);
    return {
      pre: s.en, token: v.s, post: `${p.en}.`, ar: `${s.ar} ${arV(v, s)} ${p.ar}.`, skill: "who", v, subj: s.en, atStart: false, the: p.o.the,
      choices: [v.s, v.en, `is ${v.en}`],
      wrongs: [
        { token: v.en, err: "drop", p: 0.75, why: `${who(s)} (شخص واحد) فلازم s: ${v.s}.` },
        { token: `is ${v.en}`, err: "be", p: 0.25, why: `ما نحط is قبل الفعل العادي — ${s.en} ${v.s}.` },
      ],
      why: `${who(s)} فالفعل ياخذ s: ${v.s}. (مع I · you · we · they بدون s.)`,
    };
  }
  // «أنا / أنت / نحن» لها تصريف عربي خاص — نستخدم فاعلي الجمع (هم · أصدقائي · الطلاب) حتى تبقى الترجمة دقيقة
  const sp = pick(d.plurals.filter(x => ["They", "My friends", "The students"].includes(x.en)));
  return {
    pre: sp.en, token: v.en, post: `${p.en}.`, ar: `${sp.ar} ${v.ar.pl} ${p.ar}.`, skill: "who", v, subj: sp.en, atStart: false, plural: true, the: p.o.the,
    choices: [v.en, v.s, `${sp.be} ${v.en}`],
    wrongs: [
      { token: v.s, err: "plural-s", p: 0.75, why: `s بس مع he / she / it. "${sp.en}" جمع (they)، فالفعل بدون s: ${v.en}.` },
      { token: `${sp.be} ${v.en}`, err: "be", p: 0.25, why: `ما نحط ${sp.be} قبل الفعل العادي — ${sp.en} ${v.en}.` },
    ],
    why: `${sp.en === "They" ? "مع they" : `"${sp.en}" = they، ومع they`} الفعل بدون s: ${v.en}. (الـ s بس مع he / she / it.)`,
  };
}

// ── اختيار المهارة حسب نطاق المرحلة ──
const ALLOWED: Record<NonNullable<ThirdData["scope"]>, [T3Skill, number][]> = {
  basic: [["s", 0.6], ["spell", 0.4]],
  negq: [["s", 0.1], ["spell", 0.1], ["neg", 0.4], ["q", 0.4]],
  all: [["s", 0.12], ["spell", 0.18], ["neg", 0.2], ["q", 0.22], ["who", 0.28]],
};
function chooseSkill(d: ThirdData): T3Skill {
  if (d.force) return d.force as T3Skill;
  const list = ALLOWED[d.scope ?? "all"];
  let r = Math.random();
  for (const [s, w] of list) { if ((r -= w) <= 0) return s; }
  return list[list.length - 1][0];
}

function buildItem(d: ThirdData, needs: KitNeeds): Item {
  const sk = chooseSkill(d);
  return sk === "s" ? affItem(d, false) : sk === "spell" ? affItem(d, true) : sk === "neg" ? negItem(d) : sk === "q" ? qItem(d, needs) : whoItem(d);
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
  const choices = it.choices.slice(0, 3);
  return {
    render,
    blank: [it.pre, "___", it.post].filter(Boolean).join(" "),
    token: show(it.token), ar: it.ar, skill: it.skill, why: it.why,
    key: `t3|${it.v.en}|${it.subj}`,
    vocab: { en: it.v.en, ar: it.v.ar.m },
    meta: { topic: "third-person-s", verb: it.v.en, vs: it.v.s, naive: it.v.naive, plural: it.plural, short: it.short, the: it.the },
    choices: shuffle(choices).map(show),
    chooseQ: it.short ? "اختر الإجابة المختصرة الصحيحة" : it.atStart ? "اختر بداية السؤال الصحيحة" : "اختر الصحيح",
    fillQ: it.short ? "اكتب الإجابة المختصرة"
      : it.atStart ? "اكتب بداية السؤال"
      : it.skill === "neg" ? `اكتب النفي مع "${it.v.en}"`
      : `اكتب الفعل "${it.v.en}" بالشكل الصحيح`,
    strict: Array.from(new Set([...words, "does", "do", "not", "is"])),
    wrong: () => { const w = pickWrong(it); return { token: show(w.token), err: w.err }; },
    wrongWhy: (w: KitWrong) => whyOf(w.token),
    fixChoices: shown => choices.map(show).filter(c => c.toLowerCase() !== (shown ?? "").toLowerCase()).slice(0, 2),
    label: t => t ?? show(it.wrongs[0].token),
  };
}

/** يوحّد ما كتبه المتعلّم حتى نفهمه */
const expand = (s: string) => s.toLowerCase().replace(/[‘’]/g, "'")
  .replace(/\b(do|does|is|are)n't\b/g, "$1 not").replace(/[.,!?—]/g, " ").replace(/\s+/g, " ").trim();

// ═════════ تسجيل القاعدة في القالب ═════════
registerRule<ThirdData>({
  prefix: "t3",
  topic: "third-person-s",
  data: bank => (bank.kit ? { ...(bank.kit.data as ThirdData), scope: bank.kit.scope as ThirdData["scope"], force: bank.kit.force } : undefined),
  build: (d, needs) => toKit(buildItem(d, needs)),
  texts: {
    choose: "اختر الصحيح",
    fill: "اكتب الفعل بالشكل الصحيح",
    translate: () => "ترجم للإنجليزية — انتبه للـ s",
    correct: err => (err === "drop" ? "صحّح الخطأ — الفعل ناقص" : err === "spell" ? "صحّح كتابة الفعل"
      : err === "be" ? "صحّح الخطأ — فيها كلمة زائدة" : ["neg-s", "dont", "not"].includes(err) ? "صحّح النفي"
      : ["q-do", "q-be", "q-s"].includes(err) ? "صحّح السؤال" : ["short-be", "short-do"].includes(err) ? "صحّح الإجابة المختصرة"
      : err === "plural-s" ? "صحّح الخطأ — الفاعل جمع" : "صحّح الخطأ في الفعل"),
  },
}, {
  // ── نصائح البومة لهذه القاعدة ──
  classify: (ex: GrammarExercise, userAnswer: string) => {
    const m = ex.meta ?? {};
    const byErr: Record<string, string> = {
      drop: "t3-drop", be: "t3-be", spell: "t3-spell", "neg-s": "t3-neg-s", dont: "t3-dont", not: "t3-dont",
      "q-do": "t3-q", "q-be": "t3-q", "q-s": "t3-q-s", "short-be": "t3-short", "short-do": "t3-short", "plural-s": "t3-plural",
    };
    if (ex.options?.length === 2 && ex.options[0].startsWith("صحيحة")) return "t3-judge";
    if (userAnswer.trim().startsWith("صحيحة")) return byErr[m.err ?? ""] ?? "t3-general";
    if (ex.options?.[0]?.startsWith("صحيحة")) return ex.answer.startsWith("صحيحة") ? "t3-judge" : byErr[m.err ?? ""] ?? "t3-general";
    if (ex.type === "reorder") return "order";
    const full = ex.sentence?.includes("___") ? ex.sentence.replace("___", userAnswer) : userAnswer;
    const ansFull = ex.sentence?.includes("___") ? ex.sentence.replace("___", ex.answer) : ex.answer;
    const u = ` ${expand(full)} `, ans = ` ${expand(ansFull)} `;
    const has = (w: string) => u.includes(` ${w} `);
    const v = m.verb ?? "", vs = m.vs ?? "";
    if (m.the && has(m.the) && !ans.includes(` ${m.the} `)) return "t3-the";
    if (m.short) return "t3-short";
    if (/^ (do|is) /.test(u) && /^ does /.test(ans)) return "t3-q";
    if (/^ does /.test(ans) && !/^ does /.test(u)) return "t3-q";
    if (/ does /.test(u) && has(vs) && !has("not")) return "t3-q-s";
    if (has("does not") && has(vs)) return "t3-neg-s";
    if (has("do not") || (has("not") && !has("does not"))) return "t3-dont";
    if (/ (is|are|am) /.test(u) && !/ (is|are|am) /.test(ans)) return "t3-be";
    if (m.plural && has(vs)) return "t3-plural";
    if (m.naive && has(m.naive)) return "t3-spell";
    if (!m.plural && v && has(v.split(" ")[0]) && !ans.includes(` ${v} `)) return "t3-drop";
    return "t3-general";
  },
  general: "t3-general",
  tips: {
    "t3-drop": { title: "he / she / it + s", patternTitle: "لاحظت شي",
      body: "مع شخص واحد أو شي واحد (he · she · it · Ahmed · my mother · the cat) لازم نضيف s للفعل.",
      patternBody: "أكثر من مرة نسيت الـ s. قبل ما تكتب الفعل اسأل: الفاعل he / she / it؟ إذا نعم → s.",
      examples: [{ text: "He drink coffee.", ok: false }, { text: "He drinks coffee.", ok: true }, { text: "My mother works.", ok: true }] },
    "t3-be": { title: "لا is قبل الفعل",
      body: "is مع الصفات والأسماء (She is happy · He is a doctor). الفعل العادي ياخذ s بدل is.",
      examples: [{ text: "She is work in a bank.", ok: false }, { text: "She works in a bank.", ok: true }] },
    "t3-spell": { title: "كتابة الـ s",
      body: "بعد ch · sh · x · s · o نضيف es (watches · goes). ساكن + y → ies (studies). و have → has · do → does.",
      examples: [{ text: "watchs", ok: false }, { text: "watches", ok: true }, { text: "studys", ok: false }, { text: "studies", ok: true }, { text: "haves", ok: false }, { text: "has", ok: true }] },
    "t3-neg-s": { title: "الـ s راحت لـ does", patternTitle: "لاحظت شي",
      body: "في النفي الـ s تنتقل لـ does (doesn't)، فالفعل بعدها يرجع بدون s.",
      examples: [{ text: "He doesn't likes tea.", ok: false }, { text: "He doesn't like tea.", ok: true }] },
    "t3-dont": { title: "doesn't مع he / she / it",
      body: "don't مع I · you · we · they. ومع he / she / it نقول doesn't.",
      examples: [{ text: "She don't drink coffee.", ok: false }, { text: "She doesn't drink coffee.", ok: true }] },
    "t3-q": { title: "Does للسؤال",
      body: "السؤال مع he / she / it يبدأ بـ Does: Does Ahmed play…? (Do مع I · you · we · they، وIs للصفات.)",
      examples: [{ text: "Do Ahmed play football?", ok: false }, { text: "Is he play football?", ok: false }, { text: "Does he play football?", ok: true }] },
    "t3-q-s": { title: "بعد Does بدون s",
      body: "Does أخذت الـ s — فالفعل بعدها يرجع لأصله.",
      examples: [{ text: "Does she drinks tea?", ok: false }, { text: "Does she drink tea?", ok: true }] },
    "t3-short": { title: "Yes, he does",
      body: "السؤال بدأ بـ Does؟ الجواب: Yes, he does · No, she doesn't.",
      examples: [{ text: "Does he like tea? — Yes, he is.", ok: false }, { text: "Does he like tea? — Yes, he does.", ok: true }] },
    "t3-plural": { title: "الجمع بدون s",
      body: "الـ s للفعل مع he / she / it بس. مع I · you · we · they · my friends الفعل بدون s.",
      examples: [{ text: "My friends plays football.", ok: false }, { text: "My friends play football.", ok: true }, { text: "My friend plays football.", ok: true }] },
    "t3-the": { title: "العموم بدون the",
      body: "بالعربي «يشرب القهوة» بـ«ال». بالإنجليزي لما نتكلم عن الشي بشكل عام ما نحط the.",
      examples: [{ text: "He likes the tea.", ok: false }, { text: "He likes tea.", ok: true }] },
    "t3-judge": { title: "اقرأها بتمهّل",
      body: "الفاعل he / she / it؟ → s. فيه doesn't أو Does؟ → الفعل بدون s. والفاعل جمع؟ → بدون s.",
      examples: [{ text: "She doesn't eat fish.", ok: true }, { text: "Does he likes tea?", ok: false }] },
    "t3-general": { title: "خذ نفَس",
      body: "he / she / it: He drinks · He doesn't drink · Does he drink? — Yes, he does.",
      examples: [{ text: "My father works in a bank." }, { text: "Does Sara play tennis?" }] },
  },
});
