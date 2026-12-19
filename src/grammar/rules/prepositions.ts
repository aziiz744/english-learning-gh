import type { GrammarExercise } from "../types";
import { pick, shuffle } from "../gen-core";
import type { PpData } from "../banks/prepositions-bank";
import type { Prep, TargetId, RefId, SceneSpec } from "../scene-types";
import { registerRule } from "../kit/registry";
import type { KitItem, KitWrong, KitNeeds } from "../kit/rule-kit";

// ════════════════════════════════════════════════════════════════
//  مولّد تمارين «حروف المكان» — كل سؤال معه مشهد مرسوم هو الحقيقة
//
//  ما يُخطئ فيه العربي تحديداً:
//   • الجملة بدون is: «القطة على الطاولة» → ✗ The cat on the table.
//   • in front بدون of: ✗ The dog is in front the box.  /  ✗ in the front of
//   • behind of: ✗ The cat is behind of the sofa. (of زائدة)
//   • next بدون to: ✗ next the chair · ✗ next of the chair
//   • between مرتين (من «بين … وبين …»): ✗ between the chair and between the box
//   • خلط المعاني (on / in / under …) — المشهد يكشفها مباشرة
//  المهارات الخمس (لتغطية اختبار الإتقان):
//   onunder (on · under) · in · near (next to · between) · front (in front of · behind) · form (شكل الجملة)
// ════════════════════════════════════════════════════════════════

export type PpSkill = "onunder" | "in" | "near" | "front" | "form";
const GROUP: Record<Exclude<PpSkill, "form">, Prep[]> = {
  onunder: ["on", "under"], in: ["in"], near: ["next to", "between"], front: ["in front of", "behind"],
};
// خيارات المعنى المنافسة لكل حرف (كلها خاطئة في الصورة)
const RIVALS: Record<Prep, Prep[]> = {
  on: ["under", "in"], under: ["on", "in"], in: ["on", "under"],
  "next to": ["behind", "in front of"], between: ["behind", "in front of"],  // next to مع شيئين = صحيحة تقريباً، فما نستخدمها خياراً خاطئاً
  behind: ["in front of", "next to"], "in front of": ["behind", "next to"],
};
const NOTE: Record<Prep, string> = {
  on: "on = على (فوق الشي ولامسه).",
  under: "under = تحت.",
  in: "in = في / داخل الشي.",
  "next to": "next to = بجانب — كلمتين: next to.",
  behind: "behind = خلف — كلمة وحدة بدون of.",
  "in front of": "in front of = أمام — ثلاث كلمات، لا تنسَ of.",
  between: "between = بين شيئين، ونربطهم بـ and.",
};

interface Scene { spec: SceneSpec; t: { en: string; ar: string }; r: { en: string; ar: string }; r2?: { en: string; ar: string } }

/** يختار مشهداً صالحاً لهذا الحرف */
function sceneFor(d: PpData, prep: Prep, target?: TargetId): Scene | null {
  if (prep === "between") {
    const [a, b] = pick(d.pairs);
    const t = target ?? pick(["cat", "dog", "ball", "book"] as TargetId[]);
    return { spec: { target: t, prep, ref: a, ref2: b }, t: d.targets[t], r: d.refs[a], r2: d.refs[b] };
  }
  const refs = Object.entries(d.ok[prep] ?? {}).filter(([, ts]) => !target || ts!.includes(target)) as [RefId, TargetId[]][];
  if (!refs.length) return null;
  const [ref, ts] = pick(refs);
  const t = target ?? pick(ts);
  return { spec: { target: t, prep, ref }, t: d.targets[t], r: d.refs[ref] };
}

const arOf = (d: PpData, sc: Scene, prep: Prep) =>
  prep === "between" ? `${sc.t.ar} بين ${sc.r.ar} و${sc.r2!.ar}.` : `${sc.t.ar} ${d.preps[prep].ar} ${sc.r.ar}.`;
const placeEn = (sc: Scene) => (sc.r2 ? `the ${sc.r.en} and the ${sc.r2.en}` : `the ${sc.r.en}`);

// ── أخطاء الشكل لكل حرف ──
interface Wrong { token: string; err: string; p: number; why: string }
function formWrongs(prep: Prep, sc: Scene, d: PpData): Wrong[] {
  const nobe: Wrong = { token: `!nobe:${prep}`, err: "nobe", p: 0.3,
    why: `بالعربي «${arOf(d, sc, prep).replace(/\.$/, "")}» بدون فعل، لكن بالإنجليزي لازم is: The ${sc.t.en} is ${prep} ${placeEn(sc)}.` };
  switch (prep) {
    case "in front of": return [
      { token: "in front", err: "of-drop", p: 0.5, why: `in front لحالها ناقصة — لازم of: in front of ${placeEn(sc)}.` },
      { token: "in the front of", err: "the-extra", p: 0.2, why: `ما نقول in the front of — الصحيح in front of (بدون the).` },
      nobe];
    case "behind": return [
      { token: "behind of", err: "of-extra", p: 0.6, why: `behind لحالها تكفي — ما نحط بعدها of: behind ${placeEn(sc)}.` },
      { token: "in behind", err: "of-extra", p: 0.1, why: `behind لحالها — بدون in قبلها.` },
      nobe];
    case "next to": return [
      { token: "next", err: "to-drop", p: 0.4, why: `next لحالها ناقصة — نقول next to: next to ${placeEn(sc)}.` },
      { token: "next of", err: "to-drop", p: 0.3, why: `مو next of — الصحيح next to.` },
      nobe];
    case "between": return [
      { token: "!twice", err: "twice", p: 0.7, why: `بالعربي «بين ${sc.r.ar} وبين ${sc.r2!.ar}»، لكن بالإنجليزي between مرة وحدة: between ${placeEn(sc)}.` },
      { ...nobe, p: 0.3 }];
    default: return [{ ...nobe, p: 1 }];
  }
}

interface Item { sc: Scene; prep: Prep; skill: PpSkill; choices: string[]; wrongs: Wrong[]; why: string }

const ALLOWED: Record<NonNullable<PpData["scope"]>, [PpSkill, number][]> = {
  basic: [["onunder", 0.6], ["in", 0.4]],
  where: [["onunder", 0.15], ["in", 0.1], ["near", 0.38], ["front", 0.37]],
  all: [["onunder", 0.17], ["in", 0.13], ["near", 0.2], ["front", 0.2], ["form", 0.3]],
};
function chooseSkill(d: PpData): PpSkill {
  if (d.force) return d.force as PpSkill;
  const list = ALLOWED[d.scope ?? "all"];
  let r = Math.random();
  for (const [s, w] of list) { if ((r -= w) <= 0) return s; }
  return list[list.length - 1][0];
}

function buildItem(d: PpData, needs: KitNeeds): Item | null {
  const skill = chooseSkill(d);
  if (skill === "form") {
    // للتمارين اللي تحتاج خيارات (اختر / اكتب) نختار حروفاً لها صيغ خاطئة واقعية
    const preps: Prep[] = needs.slot ? ["in front of", "behind", "next to"] : ["in front of", "behind", "next to", "between", "on", "under", "in"];
    const prep = pick(preps);
    const sc = sceneFor(d, prep); if (!sc) return null;
    const ws = formWrongs(prep, sc, d);
    const typed = ws.filter(w => !w.token.startsWith("!"));
    return {
      sc, prep, skill, wrongs: ws,
      choices: typed.length >= 2 ? [prep, ...typed.slice(0, 2).map(w => w.token)] : [prep, ...RIVALS[prep]],
      why: `${NOTE[prep]}`,
    };
  }
  const prep = pick(GROUP[skill]);
  const sc = sceneFor(d, prep); if (!sc) return null;
  const rivals = RIVALS[prep];
  return {
    sc, prep, skill,
    choices: [prep, ...rivals],
    wrongs: rivals.map(r => ({ token: r, err: "meaning", p: 1,
      why: `${r} = ${d.preps[r].ar} — بس في الصورة ${arOf(d, sc, prep).replace(/\.$/, "")}، يعني ${prep}.` })),
    why: `في الصورة ${arOf(d, sc, prep).replace(/\.$/, "")} — ${NOTE[prep]}`,
  };
}

function pickWrong(it: Item) {
  let r = Math.random() * it.wrongs.reduce((s, w) => s + w.p, 0);
  for (const w of it.wrongs) { if ((r -= w.p) <= 0) return w; }
  return it.wrongs[it.wrongs.length - 1];
}

/** «اختر الصورة»: المشهد الصحيح + مشهدان لنفس الشي بحروف ثانية */
function picsFor(d: PpData, it: Item) {
  const ok = it.sc.spec;
  const out: { id: string; scene: SceneSpec; why?: string }[] = [{ id: `pic:${ok.prep}`, scene: ok }];
  // «بجانب» و«بين» تتداخلان بصرياً (اللي بين شيئين هو بجانبهما) — ما نحطهم ضد بعض
  // وكذلك «تحت الكرسي» و«بجانب الكرسي»: الكرسي قصير فالصورتان الصغيرتان تتشابهان
  const pair = (a: Prep, b: Prep) => (it.prep === a && p0 === b) || (it.prep === b && p0 === a);
  let p0: Prep = it.prep;
  const clash = (p: Prep) => { p0 = p; return pair("next to", "between") || (ok.ref === "chair" && pair("under", "next to")) || (ok.ref === "box" && pair("behind", "in")); };  // رأس القطة يطلّ من الصندوق في الحالتين
  for (const p of shuffle((Object.keys(d.preps) as Prep[]).filter(p => p !== it.prep && !clash(p)))) {
    if (out.length >= 3) break;
    // نفضّل نفس المرجع حتى يكون الفرق في المكان فقط
    let sc: Scene | null = null;
    const same = p !== "between" && ok.ref && d.ok[p]?.[ok.ref]?.includes(ok.target);
    if (same) sc = { spec: { target: ok.target, prep: p, ref: ok.ref }, t: d.targets[ok.target], r: d.refs[ok.ref] };
    else if (it.prep !== "between" && p !== "between") continue;
    else sc = sceneFor(d, p, ok.target);
    if (!sc) continue;
    out.push({ id: `pic:${p}`, scene: sc.spec,
      why: `هذي الصورة: ${arOf(d, sc, p).replace(/\.$/, "")} = ${p}. والجملة تقول ${it.prep} — ${NOTE[it.prep]}` });
  }
  return out.length >= 3 ? out : null;
}

function toKit(d: PpData, it: Item): KitItem {
  const { sc, prep } = it;
  const subj = `The ${sc.t.en}`;
  const render = (t: string | null) => {
    const tok = t ?? it.wrongs[0].token;
    if (tok.startsWith("!nobe:")) return `${subj} ${tok.slice(6)} ${placeEn(sc)}.`;
    if (tok === "!twice") return `${subj} is between the ${sc.r.en} and between the ${sc.r2!.en}.`;
    return `${subj} is ${tok} ${placeEn(sc)}.`;
  };
  const sentence = render(prep);
  const whyOf = (t: string | null) => (t === null ? it.wrongs[0].why : it.wrongs.find(w => w.token === t)?.why ?? it.why);
  const alts = prep === "next to" ? [render("beside")] : undefined;
  return {
    render,
    blank: `${subj} is ___ ${placeEn(sc)}.`,
    token: prep, ar: arOf(d, sc, prep), skill: it.skill, why: it.why,
    key: `pp|${sc.spec.target}|${sc.spec.prep}|${sc.spec.ref}`,
    vocab: { en: prep, ar: d.preps[prep].ar },
    meta: { topic: "prepositions-place", prep },
    choices: shuffle(it.choices),
    chooseQ: "شوف الصورة واختر الحرف الصحيح",
    fillQ: "شوف الصورة واكتب حرف المكان",
    strict: Array.from(new Set(sentence.toLowerCase().replace(/[.]/g, "").split(" "))),
    alts,
    scene: sc.spec,
    pics: () => picsFor(d, it),
    wrong: () => { const w = pickWrong(it); return { token: w.token, err: w.err }; },
    wrongWhy: (w: KitWrong) => whyOf(w.token),
    fixChoices: shown => it.choices.filter(c => c !== shown).slice(0, 2),
    label: t => t ?? prep,
  };
}

const expand = (s: string) => ` ${s.toLowerCase().replace(/[.,!?]/g, " ").replace(/\s+/g, " ").trim()} `;
const ALL_PREPS: Prep[] = ["in front of", "next to", "between", "behind", "under", "on", "in"];

// ═════════ تسجيل القاعدة في القالب ═════════
registerRule<PpData>({
  prefix: "pp",
  topic: "prepositions-place",
  data: bank => (bank.kit ? { ...(bank.kit.data as PpData), scope: bank.kit.scope as PpData["scope"], force: bank.kit.force } : undefined),
  build: (d, needs) => { const it = buildItem(d, needs); return it ? toKit(d, it) : null; },
  texts: {
    choose: "شوف الصورة واختر الحرف الصحيح",
    fill: "شوف الصورة واكتب حرف المكان",
    arabic: "شوف الصورة واختر الجملة الصحيحة",
    judge: "هل الجملة توصف الصورة؟",
    judgeFix: "هل الجملة صحيحة؟ إذا فيها خطأ اختر التصحيح",
    translate: () => "ترجم للإنجليزية — والصورة تساعدك",
    correct: err => (err === "meaning" ? "الجملة ما تطابق الصورة — صحّحها" : err === "nobe" ? "الجملة ناقصة كلمة — صحّحها" : "صحّح الخطأ في حرف المكان"),
  },
}, {
  // ── نصائح البومة لهذه القاعدة ──
  classify: (ex: GrammarExercise, userAnswer: string) => {
    const m = ex.meta ?? {};
    const byErr: Record<string, string> = { meaning: "pp-look", nobe: "pp-be", "of-drop": "pp-of", "the-extra": "pp-of", "of-extra": "pp-behind", "to-drop": "pp-next", twice: "pp-between" };
    if (ex.pics) return "pp-look";
    if (ex.options?.length === 2 && ex.options[0].startsWith("صحيحة")) return "pp-judge";
    if (userAnswer.trim().startsWith("صحيحة")) return byErr[m.err ?? ""] ?? "pp-look";
    if (ex.options?.[0]?.startsWith("صحيحة")) return ex.answer.startsWith("صحيحة") ? "pp-judge" : byErr[m.err ?? ""] ?? "pp-look";
    if (ex.type === "reorder") return "order";
    const full = ex.sentence?.includes("___") ? ex.sentence.replace("___", userAnswer) : userAnswer;
    const u = expand(full);
    if (/ between .* and between /.test(u)) return "pp-between";
    if (/ in the front of /.test(u) || (/ in front /.test(u) && !/ in front of /.test(u))) return "pp-of";
    if (/ behind of | in behind /.test(u)) return "pp-behind";
    if (/ next (of|the) /.test(u)) return "pp-next";
    if (u.split(" ").length > 4 && !/ is /.test(u)) return "pp-be";
    const said = ALL_PREPS.find(p => u.includes(` ${p} `));
    if (said && said !== m.prep) return "pp-look";
    return "pp-general";
  },
  general: "pp-general",
  tips: {
    "pp-look": { title: "ارجع للصورة", patternTitle: "لاحظت شي",
      body: "الصورة هي الجواب: الشي فوق؟ on · تحت؟ under · داخل؟ in · بجانب؟ next to · ورا؟ behind · قدّام؟ in front of · بين شيئين؟ between.",
      patternBody: "أكثر من مرة اخترت حرف ما يطابق الصورة. قبل ما تجاوب: وين الشي بالضبط بالنسبة للأثاث؟",
      examples: [{ text: "on = فوق", ok: true }, { text: "under = تحت", ok: true }, { text: "in = داخل", ok: true }] },
    "pp-be": { title: "لا تنسَ is", patternTitle: "لاحظت شي",
      body: "بالعربي «القطة على الطاولة» بدون فعل. بالإنجليزي لازم is بين الشي والمكان.",
      examples: [{ text: "The cat on the table.", ok: false }, { text: "The cat is on the table.", ok: true }] },
    "pp-of": { title: "in front of — ثلاث كلمات",
      body: "أمام = in front of. لا تنسَ of، ولا تضيف the قبل front.",
      examples: [{ text: "in front the box", ok: false }, { text: "in the front of the box", ok: false }, { text: "in front of the box", ok: true }] },
    "pp-behind": { title: "behind لحالها",
      body: "خلف = behind — كلمة وحدة. ما تحتاج of بعدها (عكس in front of).",
      examples: [{ text: "behind of the sofa", ok: false }, { text: "behind the sofa", ok: true }] },
    "pp-next": { title: "next to",
      body: "بجانب = next to — كلمتين. (ونقدر نقول beside بنفس المعنى.)",
      examples: [{ text: "next the chair", ok: false }, { text: "next of the chair", ok: false }, { text: "next to the chair", ok: true }] },
    "pp-between": { title: "between مرة وحدة",
      body: "بالعربي «بين الكرسي وبين الصندوق». بالإنجليزي between مرة وحدة، ونربط الشيئين بـ and.",
      examples: [{ text: "between the chair and between the box", ok: false }, { text: "between the chair and the box", ok: true }] },
    "pp-judge": { title: "قارن بالصورة",
      body: "اقرأ الجملة وشوف الصورة: الحرف يطابق مكان الشي؟ وفيها is؟ و in front of كاملة؟",
      examples: [{ text: "The ball is under the chair.", ok: true }, { text: "The dog is behind of the sofa.", ok: false }] },
    "pp-general": { title: "خذ نفَس",
      body: "الجملة: The + الشي + is + حرف المكان + the + المكان.",
      examples: [{ text: "The cat is on the table." }, { text: "The ball is between the chair and the box." }] },
  },
});
