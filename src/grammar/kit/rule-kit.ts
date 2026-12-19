import type { GrammarExercise } from "../types";
import type { GeneratorBank } from "../gen-core";
import { shuffle } from "../gen-core";

// ════════════════════════════════════════════════════════════════
//  قالب القواعد (Rule Kit) — كل قاعدة جديدة = بيانات + «كيف أبني جملة» فقط
//
//  القاعدة تعرّف دالة build تُرجع «جملة قابلة للتمرين» (KitItem):
//   • الجملة الصحيحة مع «خانة» يتغيّر فيها شيء واحد (a/an، الضمير، is/are…)
//   • الترجمة العربية، المهارة، سبب الإجابة، والخطأ الواقعي الذي يقع فيه العربي
//  والقالب يصنع منها تلقائياً ٨ أنواع تمارين بنفس الجودة في كل القواعد:
//   Choose (اختر) · Arabic (اختر الترجمة) · Judge (صحيحة/خاطئة) · JudgeFix (اكتشف وصحّح)
//   Fill (اكتب) · Correct (صحّح الجملة) · Reorder (رتّب) · Translate (ترجم)
//  ونصائح البومة تُسجَّل مع القاعدة نفسها (coach) — فلا نعدّل ملفات عامة.
//
//  خطوات إضافة قاعدة جديدة:
//   1) banks/<rule>-bank.ts  — الكلمات (مع التذكير/التأنيث والجمع)
//   2) rules/<rule>.ts       — defineRule({ prefix, topic, build, texts, coach })
//   3) lessons/NN-<rule>.ts  — الشرح + المراحل (gens بأسماء prefix+Kind) + المهارات
//   4) grammar/index.ts      — إضافتها لـ GRAMMAR_LESSONS
// ════════════════════════════════════════════════════════════════

export type KitKind = "Choose" | "Arabic" | "Judge" | "JudgeFix" | "Fill" | "Correct" | "Reorder" | "Translate" | "Pick" | "Answer";
export const KIT_KINDS: KitKind[] = ["Choose", "Arabic", "Judge", "JudgeFix", "Fill", "Correct", "Reorder", "Translate", "Pick", "Answer"];

/** سياق التوليد: نطاق المرحلة، ومهارة مفروضة (اختبار الإتقان) */
export interface KitCtx { scope?: string; force?: string }
/** قيود يطلبها نوع التمرين من المولّد */
export interface KitNeeds {
  slot?: boolean;          // لازم يكون في الخانة شيء يُكتب/يُختار (لا «بدون»)
  forTranslate?: boolean;  // الجملة ستُترجم (تجنّب ما له أكثر من ترجمة صحيحة)
  forReorder?: boolean;
}

/** خطأ واقعي في الجملة: ما الذي ظهر في الخانة ونوعه */
export interface KitWrong { token: string | null; err: string }

export interface KitItem {
  /** الجملة كاملة مع ما في الخانة (null = الخانة فارغة/محذوفة) */
  render: (token: string | null) => string;
  /** الجملة بفراغ مكان الخانة: "This is ___ apple." */
  blank: string;
  token: string | null;               // الصحيح في الخانة
  ar: string;                          // الترجمة العربية (جملة كاملة)
  skill: string;
  why: string;                         // لماذا الصحيح صحيح
  key: string;                         // مفتاح الجملة الأساسية (منع التكرار في الجولة)
  vocab?: { en: string; ar: string };
  meta?: GrammarExercise["meta"];
  choices: string[];                   // خيارات «اختر» (تشمل الصحيح)
  /** نسخة خاطئة واقعية — بالنوع الذي يقع فيه العربي فعلاً */
  wrong: () => KitWrong;
  /** سبب مختصر إن اختار/كتب هذا الخطأ (مختلف عن why حتى لا يتكرّر الكلام) */
  wrongWhy: (w: KitWrong) => string;
  /** خيارات «اكتشف وصحّح» بعد «صحيحة ✓» (بدون المعروض في الجملة) */
  fixChoices: (shown: string | null) => string[];
  /** تسمية الخانة الفارغة في الخيارات: «بدون a/an» */
  label: (token: string | null) => string;
  /** شرح «صحّح الجملة» حسب نوع الخطأ (افتراضي: why) */
  correctWhy?: (w: KitWrong) => string;
  /** سؤال خاص بهذه الجملة بدل نص القاعدة العام (اكتب جمع "box") */
  chooseQ?: string;
  fillQ?: string;
  /** كلمات لا نتساهل في إملائها عند التصحيح (boxs ≠ boxes) */
  strict?: string[];
  /** جمل كاملة بديلة صحيحة (للكتابة: الترجمة والتصحيح) */
  alts?: string[];
  /** مشهد مرسوم يرافق السؤال (حروف المكان) */
  scene?: GrammarExercise["scene"];
  /** «اختر الصورة الصحيحة»: المشهد الصحيح أولاً ثم مشهدان خاطئان (مع سبب كل خطأ) */
  pics?: () => { id: string; scene: NonNullable<GrammarExercise["scene"]>; why?: string }[] | null;
  /** الجواب اللي يرد على السؤال (فقاعة محادثة) */
  reply?: string;
  /** رسمة توضيحية للسؤال */
  art?: { en: string; ar: string };
  /** خطأ «اكتشف وصحّح» — لازم يكون خطأ تصلحه كلمة الخانة (افتراضي: wrong) */
  wrongFix?: () => KitWrong;
  /** «اختر الجواب المناسب»: الجواب الصحيح + جوابان لا يناسبان السؤال */
  replies?: () => { right: string; wrongs: { text: string; why: string }[]; why: string } | null;
}

export interface RuleTexts {
  choose: string;                      // "اختر a أو an"
  fill: string;                        // "اكتب a أو an"
  arabic?: string;                     // "اختر الترجمة الصحيحة"
  judge?: string;
  judgeFix?: string;
  reorder?: string;
  translate: (it: KitItem) => string;  // "ترجم للإنجليزية — انتبه لـ a / an"
  correct: (err: string) => string;    // سؤال التصحيح حسب نوع الخطأ
}

export interface RuleDef<D> {
  prefix: string;                      // "art" → artChoose, artFill…
  topic: NonNullable<NonNullable<GrammarExercise["meta"]>["topic"]>;
  data: (bank: GeneratorBank) => (D & KitCtx) | undefined;
  build: (data: D & KitCtx, needs: KitNeeds) => KitItem | null;
  texts: RuleTexts;
  difficulty?: Partial<Record<KitKind, number>>;
  reorderMin?: number;                 // أقل عدد كلمات للترتيب (افتراضي 4)
}

export type KitGen = (b: GeneratorBank) => GrammarExercise | null;
const OK = "صحيحة ✓", NO = "خاطئة ✗";
const DIFF: Record<KitKind, number> = { Choose: 1, Arabic: 2, Judge: 2, JudgeFix: 3, Fill: 3, Correct: 4, Reorder: 3, Translate: 5, Pick: 2, Answer: 2 };

/** يصنع أنواع التمارين الثمانية لقاعدة واحدة */
export function makeRuleGens<D>(def: RuleDef<D>): Record<string, KitGen> {
  const d = (k: KitKind) => def.difficulty?.[k] ?? DIFF[k];
  const item = (bank: GeneratorBank, needs: KitNeeds = {}): KitItem | null => {
    const data = def.data(bank); if (!data) return null;
    for (let t = 0; t < 8; t++) {
      const it = def.build(data, needs);
      if (it && (!needs.slot || it.token !== null)) return it;
    }
    return null;
  };
  const base = (it: KitItem, err?: string) => ({
    vocab: it.vocab, skill: it.skill, coreKeys: [it.key], ...(it.strict ? { strict: it.strict } : {}), ...(it.scene ? { scene: it.scene } : {}),
    ...(it.reply ? { reply: it.reply } : {}), ...(it.art ? { art: it.art } : {}),
    meta: { ...(it.meta ?? {}), topic: def.topic, ...(err ? { err: err as never } : {}) },
  });
  const correctSentence = (it: KitItem) => it.render(it.token);

  const gens: Record<KitKind, KitGen> = {
    Choose: bank => {
      const it = item(bank, { slot: true }); if (!it || it.token === null) return null;
      const other = it.choices.find(c => c !== it.token);
      return {
        type: "choose", difficulty: d("Choose"), question: it.chooseQ ?? def.texts.choose,
        sentence: it.blank, arabic: it.ar, options: it.choices, answer: it.token,
        explanation: it.why,
        commonMistake: other !== undefined ? { wrong: other, why: it.wrongWhy({ token: other, err: "wrong" }) } : undefined,
        ...base(it),
      };
    },
    Arabic: bank => {
      const it = item(bank); if (!it) return null;
      const right = correctSentence(it);
      // جملتان خاطئتان مختلفتان (بعض القواعد: «بدون» = نفس أحد الخيارات، فنحذف المكرّر)
      const pool: (string | null)[] = []; const wrongs: string[] = [];
      for (const t of shuffle([...it.choices, null].filter(c => c !== it.token))) {
        const s = it.render(t);
        if (s === right || wrongs.includes(s) || wrongs.length >= 2) continue;
        pool.push(t); wrongs.push(s);
      }
      if (wrongs.length < 2) return null;
      const dropped = pool.includes(null) ? it.render(null) : null;
      return {
        type: "choose", difficulty: d("Arabic"), question: def.texts.arabic ?? "اختر الترجمة الصحيحة",
        arabic: it.ar, options: shuffle([right, ...wrongs]), answer: right,
        explanation: it.why,
        commonMistake: dropped && it.token !== null ? { wrong: dropped, why: it.wrongWhy({ token: null, err: "drop" }) } : undefined,
        ...base(it),
      };
    },
    Judge: bank => {
      const it = item(bank); if (!it) return null;
      const right = correctSentence(it);
      const q = def.texts.judge ?? "هل هذه الجملة صحيحة؟";
      if (Math.random() < 0.45) {
        return { type: "choose", difficulty: d("Judge"), question: q, sentence: right, arabic: it.ar,
          options: [OK, NO], answer: OK, explanation: `صحيحة: ${it.why}`, ...base(it) };
      }
      const w = it.wrong();
      return { type: "choose", difficulty: d("Judge"), question: q, sentence: it.render(w.token), arabic: it.ar,
        options: [OK, NO], answer: NO, explanation: `خاطئة — الصحيح: ${right} ${it.why}`, ...base(it, w.err) };
    },
    JudgeFix: bank => {
      const it = item(bank); if (!it) return null;
      const isRight = Math.random() < 0.38;
      const w = isRight ? null : (it.wrongFix ?? it.wrong)();
      const shown = isRight ? it.token : w!.token;
      let fixes = it.fixChoices(shown);
      if (!isRight && !fixes.includes(it.label(it.token))) fixes = [it.label(it.token), ...fixes].slice(0, 2);
      return {
        type: "choose", difficulty: d("JudgeFix"),
        question: def.texts.judgeFix ?? "هل الجملة صحيحة؟ إذا فيها خطأ اختر التصحيح",
        sentence: it.render(shown), arabic: it.ar,
        options: [OK, ...fixes], answer: isRight ? OK : it.label(it.token),
        explanation: isRight ? `صحيحة: ${it.why}` : `فيها خطأ — الصحيح: ${correctSentence(it)} ${it.why}`,
        ...base(it, w?.err),
      };
    },
    Fill: bank => {
      const it = item(bank, { slot: true }); if (!it || it.token === null) return null;
      const other = it.choices.find(c => c !== it.token);
      return {
        type: "fill", difficulty: d("Fill"), question: it.fillQ ?? def.texts.fill,
        sentence: it.blank, arabic: it.ar, answer: it.token, explanation: it.why,
        commonMistake: other !== undefined ? { wrong: other, why: it.wrongWhy({ token: other, err: "wrong" }) } : undefined,
        ...base(it),
      };
    },
    Correct: bank => {
      const it = item(bank); if (!it) return null;
      const w = it.wrong();
      const wrongS = it.render(w.token);
      if (wrongS === correctSentence(it)) return null;
      return {
        type: "correct", difficulty: d("Correct"), question: def.texts.correct(w.err),
        sentence: wrongS, arabic: it.ar, answer: correctSentence(it), ...(it.alts ? { alts: it.alts } : {}),
        explanation: it.correctWhy?.(w) ?? it.why,
        commonMistake: { wrong: wrongS, why: it.wrongWhy(w) },
        ...base(it, w.err),
      };
    },
    Reorder: bank => {
      const it = item(bank, { slot: true, forReorder: true }); if (!it) return null;
      const answer = correctSentence(it);
      const words = answer.replace(/[.?]$/, "").split(" ");
      if (words.length < (def.reorderMin ?? 4)) return null;
      return {
        type: "reorder", difficulty: d("Reorder"), question: def.texts.reorder ?? "رتّب الكلمات لتكوين جملة صحيحة",
        arabic: it.ar, words, answer, explanation: it.why, ...base(it),
      };
    },
    Translate: bank => {
      const it = item(bank, { forTranslate: true }); if (!it) return null;
      return {
        type: "translate", difficulty: d("Translate"), question: def.texts.translate(it),
        arabic: it.ar, answer: correctSentence(it), ...(it.alts ? { alts: it.alts } : {}), explanation: it.why, ...base(it),
      };
    },
    // اختر الصورة: الجملة الإنجليزية + ٣ مشاهد — بدون الترجمة (الفهم من الإنجليزي نفسه)
    Pick: bank => {
      const it = item(bank); if (!it?.pics) return null;
      const ps = it.pics(); if (!ps || ps.length < 3) return null;
      const opts = shuffle(ps.map(p => p.id));
      const wrong = ps.find(p => p.id !== ps[0].id)!;
      const { scene: _s, ...b } = base(it);
      return {
        type: "choose", difficulty: d("Pick"), question: "اختر الصورة اللي توصف الجملة",
        sentence: correctSentence(it), options: opts, answer: ps[0].id,
        pics: Object.fromEntries(ps.map(p => [p.id, p.scene])),
        explanation: it.why,
        commonMistake: wrong.why ? { wrong: wrong.id, why: wrong.why } : undefined,
        ...b,
      };
    },
    // اختر الجواب المناسب: السؤال كامل + ٣ أجوبة — الفهم من الإنجليزي نفسه (بدون ترجمة ولا جواب ظاهر)
    Answer: bank => {
      const it = item(bank); if (!it?.replies) return null;
      const r = it.replies(); if (!r || r.wrongs.length < 2) return null;
      const { reply: _r, scene: _s, art: _a, ...b } = base(it) as ReturnType<typeof base> & { reply?: string; art?: unknown };
      return {
        type: "choose", difficulty: d("Answer"), question: "اختر الجواب المناسب للسؤال",
        sentence: correctSentence(it), options: shuffle([r.right, ...r.wrongs.slice(0, 2).map(w => w.text)]), answer: r.right,
        explanation: r.why,
        commonMistake: { wrong: r.wrongs[0].text, why: r.wrongs[0].why },
        ...b,
      };
    },
  };
  return Object.fromEntries(KIT_KINDS.map(k => [`${def.prefix}${k}`, gens[k]]));
}
