import type { GrammarExercise } from "../types";
import { pick, shuffle } from "../gen-core";
import type { PossessiveData, PsNoun, PsAdj } from "../banks/possessives-bank";
import { registerRule } from "../kit/registry";
import type { KitItem, KitWrong, KitNeeds } from "../kit/rule-kit";

// ════════════════════════════════════════════════════════════════
//  مولّد تمارين «صفات الملكية» my / your / his / her / its / our / their
//
//  ما يُخطئ فيه العربي تحديداً (لأن الملكية بالعربي لاحقة: كتابه · سيارتها):
//   • الضمير مكان الملكية: ✗ He car is new. · ✗ This is me book.
//   • جنس الشيء بالعربي: «بابها» (السيارة مؤنّثة) → ✗ her door — الصحيح its
//   • «ها» لجمع الأشياء: «أوراقها» → ✗ her leaves — الصحيح their
//   • its و it's: ✗ It's door is open.
//   • ترتيب الكلمات: ✗ car my (نقلاً من «سيارتي»)
//  المهارات الخمس (لتغطية اختبار الإتقان):
//   self (my / your / our) · hisher · its · their · pron (ضمير ولا ملكية؟)
// ════════════════════════════════════════════════════════════════

export type PsSkill = "self" | "hisher" | "its" | "their" | "pron";

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** اللاحقة العربية: سيارة + ي = سيارتي */
const suf = (ar: string, s: string) => (ar.endsWith("ة") ? ar.slice(0, -1) + "ت" : ar) + s;
const demo = (g: "m" | "f") => (g === "m" ? "هذا" : "هذه");
const SUBJ_AR: Record<string, string> = { i: "أنا", you: "أنت", he: "هو", she: "هي", we: "نحن", they: "هم", it: "هو / هي" };
const POSS_OF: Record<string, string> = { i: "my", you: "your", he: "his", she: "her", it: "its", we: "our", they: "their" };
const SUBJ_OF: Record<string, string> = Object.fromEntries(Object.entries(POSS_OF).map(([s, p]) => [p, s]));

interface Wrong { token: string; err: string; p: number; why: string }
interface Item {
  intro?: { en: string; ar: string };
  pre: string;                 // ما قبل الخانة داخل الجملة الثانية ("This is" أو "")
  post: string;                // ما بعدها ("car is new.")
  token: string;               // الصحيح (بحروف صغيرة)
  ar: string;
  choices: string[];           // بحروف صغيرة
  skill: PsSkill;
  why: string;
  wrongs: Wrong[];
  key: string;
  noun?: PsNoun;
  owner: string;               // person / self / thing / things / people
  vocab?: { en: string; ar: string };
  pair?: [string, string];     // مهارة pron: [ضمير، ملكية]
}

// ── الخبر: صفة أو اسم علم ──
function predOf(d: PossessiveData, n: PsNoun, owner: "m" | "f" | "pet", noHere = false): { en: string; ar: string } {
  if (n.en === "name") {
    const [en, ar] = pick(d.names[owner]);
    return { en, ar };
  }
  // «Ahmed is here. His friend is here.» تكرار ممل — نختار وصفاً آخر إن وُجد
  const preds = noHere && n.preds.length > 1 ? n.preds.filter(p => p !== "here") : n.preds;
  const a: PsAdj = d.adjs[pick(preds)];
  return { en: a.en, ar: a.ar[n.pl || n.g === "f" ? 1 : 0] };
}
const be = (n: PsNoun) => (n.pl ? "are" : "is");

// ═════════ ١) my / your / our ═════════
function selfItem(d: PossessiveData): Item {
  const r = Math.random();
  const who = r < 0.45 ? "i" : r < 0.75 ? "you" : "we";
  const poss = POSS_OF[who];
  const s = who === "i" ? "ي" : who === "you" ? "ك" : "نا";
  const n = d.nouns[pick(d.owned.filter(x => x !== "name" || who !== "we"))];   // «اسمنا عمر» غير طبيعي
  const useThis = n.en !== "name" && Math.random() < 0.4;
  const pr = predOf(d, n, pick(["m", "f"] as const));
  const it: Item = useThis
    ? { pre: "This is", post: `${n.en}.`, token: poss, ar: `${demo(n.g)} ${suf(n.ar, s)}.`, choices: [], skill: "self", why: "", wrongs: [], key: `self|${who}|${n.en}`, noun: n, owner: "self" }
    : { pre: "", post: `${n.en} ${be(n)} ${pr.en}.`, token: poss, ar: `${suf(n.ar, s)} ${pr.ar}.`, choices: [], skill: "self", why: "", wrongs: [], key: `self|${who}|${n.en}`, noun: n, owner: "self" };
  const arWord = suf(n.ar, s);
  it.why = `«${arWord}» — اللاحقة «ـ${s}» بالإنجليزي ${poss}، وتجي قبل الاسم: ${poss} ${n.en}.`;
  if (who === "i") {
    it.choices = ["my", "me", "i"];
    it.wrongs = [
      { token: "me", err: "subj", p: 0.6, why: `me ما تجي قبل الاسم — للملكية نقول my: my ${n.en}.` },
      { token: "i", err: "subj", p: 0.4, why: `I = «أنا» وتجي قبل الفعل (I am). للملكية قبل الاسم نقول my.` },
    ];
  } else if (who === "you") {
    it.choices = ["your", "you", "you're"];
    it.wrongs = [
      { token: "you", err: "subj", p: 1, why: `you = «أنت» وتجي قبل الفعل. قبل الاسم نقول your: your ${n.en}.` },
      { token: "you're", err: "apos", p: 0, why: `you're = you are (أنت). الملكية your بدون فاصلة.` },
    ];
  } else {
    it.choices = ["our", "we", "us"];
    it.wrongs = [
      { token: "we", err: "subj", p: 0.6, why: `we = «نحن» وتجي قبل الفعل (we are). قبل الاسم نقول our.` },
      { token: "us", err: "subj", p: 0.4, why: `us = «نا» بعد الفعل (with us). قبل الاسم نقول our: our ${n.en}.` },
    ];
  }
  it.vocab = { en: n.en, ar: n.ar };
  return it;
}

// ═════════ ٢) his / her ═════════
function personIntro(o: PossessiveData["people"][number]) {
  return Math.random() < 0.5
    ? { en: `This is ${o.en}.`, ar: `${demo(o.g)} ${o.ar}.` }
    : { en: `${cap(o.en)} is here.`, ar: `${o.ar} هنا.` };
}
function hisherItem(d: PossessiveData): Item {
  const o = pick(d.people);
  const poss = o.g === "m" ? "his" : "her";
  const other = o.g === "m" ? "her" : "his";
  const subj = o.g === "m" ? "he" : "she";
  const s = o.g === "m" ? "ه" : "ها";
  const n = d.nouns[pick(d.owned.filter(x => x !== "teacher" || !o.en.startsWith("my")))];
  const intro = personIntro(o);
  const pr = predOf(d, n, o.g, intro.en.endsWith(" here."));
  const arWord = suf(n.ar, s);
  return {
    intro, pre: "", post: `${n.en} ${be(n)} ${pr.en}.`, token: poss,
    ar: `${arWord} ${pr.ar}.`,
    choices: [poss, subj, other], skill: "hisher",
    why: `«${arWord}» — ${o.g === "m" ? "صاحبه مذكّر" : "صاحبته أنثى"} (${o.en.replace(/^my /, "")})، فنقول ${poss}: ${poss} ${n.en}.`,
    wrongs: [
      { token: subj, err: "subj", p: 0.65, why: `${subj} = «${SUBJ_AR[subj]}» وتجي قبل الفعل (${subj} is). قبل الاسم نقول ${poss}.` },
      { token: other, err: "gender", p: 0.35, why: `${other} ${other === "his" ? "للمذكّر" : "للمؤنّث"} — و${o.en.replace(/^my /, "")} ${o.g === "m" ? "مذكّر" : "أنثى"}، فنقول ${poss}.` },
    ],
    key: `ps|${o.en}|${n.en}`, noun: n, owner: "person", vocab: { en: n.en, ar: n.ar },
  };
}

// ═════════ ٣) its — الشيء والحيوان ═════════
function itsItem(d: PossessiveData): Item {
  const t = pick(d.things);
  const n = d.nouns[pick(t.parts)];
  const ia: PsAdj = d.adjs[pick(t.intro)];
  const s = t.g === "m" ? "ه" : "ها";
  const arG = t.g === "m" ? "his" : "her";
  const pr = predOf(d, n, "pet");
  const arWord = suf(n.ar, s);
  const intro = { en: `The ${t.en} is ${ia.en}.`, ar: `${t.ar} ${ia.ar[t.g === "m" ? 0 : 1]}.` };
  return {
    intro, pre: "", post: `${n.en} is ${pr.en}.`, token: "its", ar: `${arWord} ${pr.ar}.`,
    choices: ["its", "it's", arG], skill: "its",
    why: `"${t.en}" ${t.animal ? "حيوان" : "شيء"} — ملكيته its. بالعربي نقول «${arWord}» ${t.g === "m" ? "بالمذكّر" : "بالمؤنّث"}، لكن بالإنجليزي ما فيه مذكّر ومؤنّث للأشياء.`,
    wrongs: [
      { token: arG, err: "arg", p: 0.6, why: `${arG} للإنسان بس. بالعربي «${arWord}»، لكن "${t.en}" ${t.animal ? "حيوان" : "شيء"} فنقول its.` },
      { token: "it's", err: "apos", p: 0.4, why: `it's = it is («هو / هي»). الملكية its بدون فاصلة.` },
    ],
    key: `ps|${t.en}|${n.en}`, noun: n, owner: "thing", vocab: { en: n.en, ar: n.ar },
  };
}

// ═════════ ٤) their — الناس وجمع الأشياء ═════════
function theirItem(d: PossessiveData, needs: KitNeeds): Item {
  const things = Math.random() < 0.45;
  const g = pick(d.groups.filter(x => !!x.things === things));
  if (g.things) {
    const n = d.nouns[pick(g.parts!)];
    const pr = predOf(d, n, "pet");
    const ia = d.adjs[g.intro!];
    const arWord = suf(n.ar, "ها");
    return {
      intro: { en: `${cap(g.en)} are ${ia.en}.`, ar: `${g.ar} ${ia.ar[1]}.` },
      pre: "", post: `${n.en} are ${pr.en}.`, token: "their", ar: `${arWord} ${pr.ar}.`,
      choices: ["their", "her", "its"], skill: "their",
      why: `"${g.en}" جمع — وأي جمع ملكيته their، حتى الأشياء. بالعربي «${arWord}» بـ«ها»، لكن بالإنجليزي their.`,
      wrongs: [
        { token: "her", err: "thing", p: 0.7, why: `«ـها» في «${arWord}» ترجع لجمع أشياء — بالإنجليزي her للمرأة بس، والجمع ملكيته their.` },
        { token: "its", err: "sing", p: 0.3, why: `its للمفرد — "${g.en}" جمع، فنقول their.` },
      ],
      key: `ps|${g.en}|${n.en}`, noun: n, owner: "things", vocab: { en: n.en, ar: n.ar },
    };
  }
  const n = d.nouns[pick(d.owned.filter(x => !["name", "key", "pen", "watch", "phone"].includes(x)))];
  const pr = predOf(d, n, "m", true);
  const s = g.g === "m" ? "هم" : "هن";
  const arWord = suf(n.ar, s);
  void needs;
  return {
    intro: { en: `${cap(g.en)} are here.`, ar: `${g.ar} هنا.` },
    pre: "", post: `${n.en} ${be(n)} ${pr.en}.`, token: "their", ar: `${arWord} ${pr.ar}.`,
    choices: ["their", "they", "there"], skill: "their",
    why: `«${arWord}» — أكثر من شخص، فنقول their: their ${n.en}.`,
    wrongs: [
      { token: "they", err: "subj", p: 0.6, why: `they = «هم» وتجي قبل الفعل (they are). قبل الاسم نقول their.` },
      { token: "there", err: "there", p: 0.4, why: `there = «هناك» — نفس النطق تقريباً بس معنى ثاني. الملكية their.` },
    ],
    key: `ps|${g.en}|${n.en}`, noun: n, owner: "people", vocab: { en: n.en, ar: n.ar },
  };
}

// ═════════ ٥) ضمير ولا ملكية؟ (he ↔ his …) ═════════
const ROLES: { en: string; m: string; f: string }[] = [
  { en: "a doctor", m: "طبيب", f: "طبيبة" }, { en: "a teacher", m: "معلّم", f: "معلّمة" },
  { en: "a student", m: "طالب", f: "طالبة" }, { en: "my friend", m: "صديقي", f: "صديقتي" },
];
function pronItem(d: PossessiveData): Item {
  const r = Math.random();
  const subjSlot = Math.random() < 0.45;
  // نبني نسخة «ملكية» من المهارات الأخرى ثم نحوّلها إن كانت الخانة للضمير
  if (r < 0.4) {
    const base = hisherItem(d);
    const o = base.token === "his" ? "he" : "she";
    if (subjSlot) {
      const role = pick(ROLES);
      const g = o === "he" ? "m" : "f";
      return {
        ...base, post: `is ${role.en}.`, token: o, ar: `${SUBJ_AR[o]} ${g === "m" ? role.m : role.f}.`,
        choices: [o, base.token], skill: "pron", pair: [o, base.token], key: base.key + "|s",
        why: `قبل الفعل is نستخدم ${o} — «${SUBJ_AR[o]}». أما ${base.token} فتجي قبل اسم: ${base.token} car.`,
        wrongs: [{ token: base.token, err: "poss", p: 1, why: `${base.token} تجي قبل اسم (${base.token} car). قبل الفعل is نقول ${o} = «${SUBJ_AR[o]}».` }],
        vocab: undefined, noun: undefined,
      };
    }
    return { ...base, skill: "pron", pair: [o, base.token], wrongs: base.wrongs.filter(w => w.err === "subj").map(w => ({ ...w, p: 1 })) };
  }
  if (r < 0.62) {
    const base = selfItem(d);
    const s = SUBJ_OF[base.token];
    if (subjSlot) {
      const m = Math.random() < 0.5 ? "m" : "f";
      const subjEn = s === "i" ? "am a student." : s === "we" ? "are students." : "are my friend.";
      const subjAr = s === "i" ? `أنا ${m === "m" ? "طالب" : "طالبة"}.` : s === "we" ? "نحن طلاب." : `أنت ${m === "m" ? "صديقي" : "صديقتي"}.`;
      return {
        ...base, pre: "", post: subjEn, token: s, ar: subjAr, choices: [s, base.token], skill: "pron", pair: [s, base.token],
        key: base.key + "|s", noun: undefined, vocab: undefined,
        why: `قبل الفعل (${subjEn.split(" ")[0]}) نستخدم ${cap(s)} — «${SUBJ_AR[s]}». أما ${base.token} فتجي قبل اسم.`,
        wrongs: [{ token: base.token, err: "poss", p: 1, why: `${base.token} تجي قبل اسم (${base.token} car). قبل الفعل نقول ${cap(s)} = «${SUBJ_AR[s]}».` }],
      };
    }
    return { ...base, skill: "pron", pair: [s, base.token], wrongs: [{ token: s, err: "subj", p: 1, why: base.wrongs.find(w => w.token === s)?.why ?? base.why }] };
  }
  if (r < 0.82) {
    const g = pick(d.groups.filter(x => !x.things));
    if (subjSlot) {
      return {
        intro: undefined, pre: "", post: `are ${g.g === "m" ? "students" : "students"}.`, token: "they",
        ar: `${g.g === "m" ? "هم طلاب" : "هن طالبات"}.`, choices: ["they", "their"], skill: "pron", pair: ["they", "their"],
        why: `قبل الفعل are نستخدم They — «${g.g === "m" ? "هم" : "هن"}». أما their فتجي قبل اسم: their car.`,
        wrongs: [{ token: "their", err: "poss", p: 1, why: `their تجي قبل اسم (their car). قبل الفعل are نقول They.` }],
        key: `pron|they|${g.en}`, owner: "people",
      };
    }
    const base = theirItem(d, {});
    if (base.owner !== "people") return pronItem(d);
    return { ...base, skill: "pron", pair: ["they", "their"], wrongs: base.wrongs.filter(w => w.err === "subj").map(w => ({ ...w, p: 1 })) };
  }
  const base = itsItem(d);
  if (subjSlot) {
    const t = d.things.find(x => base.intro!.en.startsWith(`The ${x.en} `))!;
    const a = d.adjs[pick(["beautiful", "big", "small", "new"].filter(x => !base.intro!.en.endsWith(` ${x}.`) && (t.animal ? x !== "new" : true)))];
    return {
      ...base, post: `is ${a.en}.`, token: "it", ar: `${t.g === "m" ? "هو" : "هي"} ${a.ar[t.g === "m" ? 0 : 1]}.`,
      choices: ["it", "its"], skill: "pron", pair: ["it", "its"], key: base.key + "|s", noun: undefined, vocab: undefined,
      why: `قبل الفعل is نستخدم It — للشيء والحيوان. أما its فتجي قبل اسم: its door.`,
      wrongs: [{ token: "its", err: "poss", p: 1, why: `its تجي قبل اسم (its door). قبل الفعل is نقول It.` }],
    };
  }
  return { ...base, choices: ["its", "it", "it's"], skill: "pron", pair: ["it", "its"],
    wrongs: [{ token: "it", err: "subj", p: 1, why: `it = «هو / هي» وتجي قبل الفعل (it is). قبل الاسم نقول its: its ${base.noun!.en}.` }] };
}

// ── اختيار المهارة حسب نطاق المرحلة ──
const ALLOWED: Record<NonNullable<PossessiveData["scope"]>, [PsSkill, number][]> = {
  basic: [["self", 0.5], ["hisher", 0.5]],
  things: [["self", 0.1], ["hisher", 0.2], ["its", 0.4], ["their", 0.3]],
  all: [["self", 0.12], ["hisher", 0.16], ["its", 0.2], ["their", 0.2], ["pron", 0.32]],
};
function chooseSkill(d: PossessiveData): PsSkill {
  if (d.force) return d.force as PsSkill;
  const list = ALLOWED[d.scope ?? "all"];
  let r = Math.random();
  for (const [s, w] of list) { if ((r -= w) <= 0) return s; }
  return list[list.length - 1][0];
}

function buildItem(d: PossessiveData, needs: KitNeeds): Item | null {
  const sk = chooseSkill(d);
  const it = sk === "self" ? selfItem(d) : sk === "hisher" ? hisherItem(d) : sk === "its" ? itsItem(d)
    : sk === "their" ? theirItem(d, needs) : pronItem(d);
  // الترتيب: نحذف جملة التمهيد للناس (اللاحقة العربية تكفي) — ونبقيها للأشياء (بدونها «بابها» تحتمل her)
  if (needs.forReorder && it.intro && (it.owner === "person" || it.owner === "people")) it.intro = undefined;
  return it;
}

function pickWrong(it: Item): Wrong {
  const ws = it.wrongs.filter(w => w.p > 0);
  let r = Math.random() * ws.reduce((s, w) => s + w.p, 0);
  for (const w of ws) { if ((r -= w.p) <= 0) return w; }
  return ws[ws.length - 1];
}

/** خيار ثالث معقول لمهارة «ضمير ولا ملكية» (him · me · us · them · it's · you're) */
const THIRD: Record<string, string> = { he: "she", she: "he", i: "me", we: "us", they: "them", it: "he", you: "you're" };
function withThird(it: Item): Item {
  if (!it.pair || it.choices.length >= 3) return it;
  const extra = THIRD[it.pair[0]];
  return { ...it, choices: Array.from(new Set([...it.choices, extra])) };
}

function toKit(it0: Item): KitItem {
  const it = withThird(it0);
  const atStart = it.pre === "";
  const show = (t: string) => (atStart ? cap(t) : t === "i" ? "I" : t);
  const clause = (t: string) => `${it.pre ? it.pre + " " : ""}${show(t)} ${it.post}`;
  const render = (t: string | null) => `${it.intro ? it.intro.en + " " : ""}${clause(t ?? it.wrongs[0].token)}`;
  const ar = `${it.intro ? it.intro.ar + " " : ""}${it.ar}`;
  const sentence = render(it.token);
  const slot = (it.intro ? it.intro.en.split(" ").length : 0) + (it.pre ? it.pre.split(" ").length : 0);
  const whyOf = (t: string | null) => it.wrongs.find(w => w.token === (t ?? it.wrongs[0].token)?.toLowerCase())?.why ?? it.wrongs[0].why;
  const [a, b] = it.pair ?? [];
  return {
    render,
    blank: `${it.intro ? it.intro.en + " " : ""}${it.pre ? it.pre + " " : ""}___ ${it.post}`,
    token: show(it.token), ar, skill: it.skill, why: it.why, key: it.key, vocab: it.vocab,
    meta: { topic: "possessives", poss: it.token, sing: it.noun?.en, slot, owner: it.owner },
    choices: shuffle(it.choices).map(show),
    chooseQ: it.pair ? "اختر الكلمة الصحيحة" : "اختر صفة الملكية الصحيحة",
    fillQ: it.pair ? `اكتب ${show(a!)} أو ${show(b!)}` : "اكتب صفة الملكية المناسبة",
    strict: Array.from(new Set(sentence.toLowerCase().replace(/[.]/g, "").split(" "))),
    wrong: () => { const w = pickWrong(it); return { token: show(w.token), err: w.err }; },
    wrongWhy: (w: KitWrong) => whyOf(w.token),
    fixChoices: shown => it.choices.map(show).filter(c => c !== shown).slice(0, 2),
    label: t => t ?? show(it.wrongs[0].token),
  };
}

// ═════════ تسجيل القاعدة في القالب ═════════
registerRule<PossessiveData>({
  prefix: "ps",
  topic: "possessives",
  data: bank => (bank.kit ? { ...(bank.kit.data as PossessiveData), scope: bank.kit.scope as PossessiveData["scope"], force: bank.kit.force } : undefined),
  build: (d, needs) => { const it = buildItem(d, needs); return it ? toKit(it) : null; },
  reorderMin: 4,
  texts: {
    choose: "اختر صفة الملكية الصحيحة",
    fill: "اكتب صفة الملكية المناسبة",
    translate: () => "ترجم للإنجليزية — انتبه لكلمة الملكية",
    correct: err => (err === "subj" || err === "poss" ? "صحّح الخطأ — ضمير ولا ملكية؟"
      : err === "apos" ? "صحّح الخطأ — انتبه للفاصلة" : "صحّح كلمة الملكية"),
  },
}, {
  // ── نصائح البومة لهذه القاعدة ──
  classify: (ex: GrammarExercise, userAnswer: string) => {
    const m = ex.meta ?? {};
    if (ex.options?.length === 2 && ex.options[0].startsWith("صحيحة")) return "ps-judge";
    if (ex.type === "reorder") return "ps-order";
    const raw = userAnswer.trim().toLowerCase().replace(/[‘’]/g, "'");
    const right = (m.poss ?? "").toLowerCase();
    const byErr: Record<string, string> = { subj: "ps-subj", poss: "ps-poss", apos: "ps-apos", arg: "ps-its", thing: "ps-their-thing", sing: "ps-their-thing", there: "ps-their", gender: "ps-gender" };
    if (raw.startsWith("صحيحة")) return byErr[m.err ?? ""] ?? "ps-general";
    // ترتيب عربي: «car my»
    if (m.sing && right && raw.replace(/[.,!?]/g, "").includes(`${m.sing} ${right}`)) return "ps-order";
    const words = raw.replace(/[.,!?]/g, "").split(/\s+/);
    // خيار كلمة واحدة = الكلمة نفسها، وإلا (جملة كاملة) نقرأ الكلمة في موضع الخانة
    const w = !raw.includes(" ") ? raw : (words[m.slot ?? 0] ?? "");
    if (SUBJ_OF[right] === undefined) {                 // الصحيح ضمير (الخانة قبل الفعل)
      if ((right === "he" && w === "she") || (right === "she" && w === "he")) return "ps-gender";
      return w && w !== right ? "ps-poss" : "ps-general";
    }
    if (w === "it's" || (w === "it" && words[(m.slot ?? 0) + 1] === "is" && right === "its")) return "ps-apos";
    if (right === "its" && (w === "his" || w === "her")) return "ps-its";
    if (right === "their" && m.owner === "things" && (w === "her" || w === "its")) return "ps-their-thing";
    if (right === "their" && w === "there") return "ps-their";
    if ((right === "his" && w === "her") || (right === "her" && w === "his")) return "ps-gender";
    if (["i", "me", "you", "you're", "he", "him", "she", "it", "we", "us", "they", "them"].includes(w)) return "ps-subj";
    return "ps-general";
  },
  general: "ps-general",
  tips: {
    "ps-subj": { title: "قبل الاسم = ملكية", patternTitle: "لاحظت شي",
      body: "الضمير (he · she · I) يجي قبل الفعل. قبل الاسم نستخدم صفة الملكية: I → my · you → your · he → his · she → her · it → its · we → our · they → their.",
      patternBody: "أكثر من مرة حطّيت الضمير مكان الملكية. قبل الاسم دائماً: my · your · his · her · its · our · their.",
      examples: [{ text: "He car is new.", ok: false }, { text: "His car is new.", ok: true }, { text: "This is me book.", ok: false }] },
    "ps-poss": { title: "قبل الفعل = ضمير",
      body: "صفة الملكية لازم بعدها اسم (his car). إذا بعدها فعل (is · am · are) نستخدم الضمير: he · she · it · they.",
      examples: [{ text: "His is a doctor.", ok: false }, { text: "He is a doctor.", ok: true }] },
    "ps-its": { title: "الشيء والحيوان = its", patternTitle: "لاحظت شي",
      body: "بالعربي «بابها» لأن السيارة مؤنّثة، و«بابه» لأن البيت مذكّر. بالإنجليزي الأشياء ما لها مذكّر ومؤنّث — ملكيتها its دائماً.",
      examples: [{ text: "The car is old. Her door is open.", ok: false }, { text: "The car is old. Its door is open.", ok: true }] },
    "ps-apos": { title: "its ≠ it's",
      body: "it's = it is («هو / هي»). الملكية its بدون فاصلة — زي his و her ما فيها فاصلة.",
      examples: [{ text: "It's door is open.", ok: false }, { text: "Its door is open.", ok: true }, { text: "It's big. (= It is)", ok: true }] },
    "ps-their": { title: "their · they · there",
      body: "ثلاث كلمات متشابهة: they = «هم» قبل الفعل · their = «ـهم» قبل الاسم · there = «هناك».",
      examples: [{ text: "There car is new.", ok: false }, { text: "Their car is new.", ok: true }] },
    "ps-their-thing": { title: "جمع الأشياء = their", patternTitle: "لاحظت شي",
      body: "بالعربي «الأشجار… أوراقها» بـ«ها». بالإنجليزي أي جمع — ناس أو أشياء — ملكيته their.",
      examples: [{ text: "The trees are tall. Her leaves are green.", ok: false }, { text: "The trees are tall. Their leaves are green.", ok: true }] },
    "ps-gender": { title: "حسب صاحب الشي",
      body: "his إذا الصاحب مذكّر، و her إذا الصاحب أنثى — زي «ـه» و«ـها» بالعربي بالضبط.",
      examples: [{ text: "Sara is here. Her bag is heavy.", ok: true }, { text: "Ahmed is here. His bag is heavy.", ok: true }] },
    "ps-order": { title: "الملكية قبل الاسم",
      body: "بالعربي «سيارتي» — الملكية بعد الاسم. بالإنجليزي العكس: my car.",
      examples: [{ text: "car my", ok: false }, { text: "my car", ok: true }] },
    "ps-judge": { title: "اقرأها بتمهّل",
      body: "اسأل نفسك: بعد الكلمة اسم ولا فعل؟ إذا اسم: مين صاحبه — أنا، أنت، هو، هي، شيء، أو جمع؟",
      examples: [{ text: "Her name is Sara.", ok: true }, { text: "The dog is hungry. His food is here.", ok: false }] },
    "ps-general": { title: "خذ نفَس",
      body: "مين صاحب الشي؟ أنا my · أنت your · هو his · هي her · شيء أو حيوان its · نحن our · جمع their.",
      examples: [{ text: "my book" }, { text: "her bag" }, { text: "its door" }, { text: "their house" }] },
  },
});
