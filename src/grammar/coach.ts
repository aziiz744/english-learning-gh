import type { GrammarExercise } from "./types";

// ════════════════════════════════════════════════════════════════
//  مدرّب Owlio — نصائح البومة أثناء التدريب
//
//  متى تظهر البومة (بين سؤال والذي يليه، فوق السؤال الجديد):
//   1) خطآن متتاليان  → نصيحة مبنية على نوع الخطأ نفسه
//                         (وإن تكرّر نفس النوع: "لاحظت إنك…")
//   2) القلوب          → تنبيه عند بقاء قلبين، وتنبيه أقوى عند آخر قلب
//   3) بداية بقلوب قليلة → تنبيه قبل أول سؤال
//   4) مدح             → عند 5 و 8 صحيحة متتالية (يختفي وحده)
//
//  ضوابط حتى لا تكون مزعجة:
//   • نصيحة واحدة كحدّ أقصى كل 3 أسئلة (تنبيه القلوب مستثنى لأهميته)
//   • لا تتكرّر النصيحة نفسها في الجولة الواحدة
//   • لا شيء أثناء "مراجعة الأخطاء"
//   • إن اجتمع تنبيه قلوب ونصيحة: فقاعة واحدة تجمعهما
// ════════════════════════════════════════════════════════════════

export type MistakeKind =
  | "plural" | "singular" | "you" | "i" | "drop" | "order" | "judge" | "general"             // to be
  | "p-it" | "p-they" | "p-plural" | "p-gender" | "p-we" | "p-you"                          // الضمائر
  | "p-double" | "p-drop" | "p-judge" | "p-general"
  | "a-an" | "a-a" | "a-sound" | "a-adj" | "a-drop" | "a-plural" | "a-judge" | "a-general";   // a / an

export interface CoachMsg {
  id: string;                       // لمنع التكرار في الجولة
  kind: "tip" | "hearts" | "praise";
  mood: "think" | "sad" | "cheer" | "clap" | "idle";
  title: string;
  body: string;
  examples?: { text: string; ok?: boolean }[];   // أمثلة قصيرة تحت النصيحة (إنجليزية)
  hearts?: number;                  // يظهر صف القلوب المتبقية
  autoHide?: boolean;               // المدح يختفي وحده بلا زر
}

// ── تحليل الخطأ ─────────────────────────────────────────────────
const BE = /\b(am|is|are)\b/i;

function beOf(ex: GrammarExercise): "am" | "is" | "are" | null {
  const a = ex.answer.trim().toLowerCase();
  if (a === "am" || a === "is" || a === "are") return a;
  const m = ex.answer.match(BE) ?? ex.sentence?.match(BE);
  return m ? (m[1].toLowerCase() as "am" | "is" | "are") : null;
}

function subjectOf(ex: GrammarExercise): string {
  const a = ex.answer.trim();
  // "اختر الفاعل": الإجابة هي الفاعل نفسه
  if (ex.sentence?.trim().startsWith("___")) return a;
  // الجملة الكاملة الصحيحة (إجابة جملة، أو جملة بفراغ يُملأ بالإجابة)
  const full = BE.test(a) && a.split(" ").length > 1 ? a : (ex.sentence ?? "").replace("___", a);
  const m = full.match(/^(.*?)\s+\b(am|is|are)\b/i);
  return (m ? m[1] : full.split(" ")[0] ?? "").trim();
}

/** خطأ في قاعدة الضمائر: نعرف الضمير الصحيح ونوع الاسم من بيانات السؤال */
function classifyPronoun(ex: GrammarExercise, userAnswer: string): MistakeKind {
  const m = ex.meta!;
  // صحيحة/خاطئة فقط → نصيحة القراءة المتأنية؛ أما «اكتشف وصحّح» فنصنّفه حسب الضمير
  if (ex.options?.length === 2 && ex.options.some(o => o.startsWith("صحيحة"))) return "p-judge";
  if (m.err === "double") return "p-double";
  if (m.err === "drop") return "p-drop";
  if (ex.type === "reorder") return "order";
  const said = (userAnswer.trim().split(/\s+/)[0] ?? "").replace(/[^a-z]/gi, "").toLowerCase();
  if (m.compound === "we") return "p-we";
  if (m.compound === "you") return "p-you";
  switch (m.pron) {
    case "It": return "p-it";
    case "They": return m.kind === "person" ? "p-plural" : "p-they";
    case "He": case "She": return said === "they" || said === "we" ? "p-plural" : "p-gender";
    case "We": return "p-we";
    case "You": return "p-you";
  }
  return "p-general";
}

/** خطأ في قاعدة a / an: المهارة + ما كتبه المتعلّم فعلاً */
function classifyArticle(ex: GrammarExercise, userAnswer: string): MistakeKind {
  const m = ex.meta!;
  if (ex.options?.length === 2 && ex.options[0].startsWith("صحيحة")) return "a-judge";
  if (m.plural) return "a-plural";
  const u = userAnswer.trim().toLowerCase();
  const typedSentence = ex.type === "correct" || ex.type === "translate" || ex.type === "reorder";
  // كتب الجملة بلا a / an (نقل حرفي من العربي) أو اختار «بدون a/an»
  if ((typedSentence && u && !/\b(a|an)\b/.test(u)) || u.startsWith("بدون")) return "a-drop";
  if (ex.type === "reorder") return "order";
  // «صحيحة ✓» على جملة حُذفت منها الأداة
  if (u.startsWith("صحيحة") && m.err === "drop") return "a-drop";
  // الأداة الأخرى: السبب حسب نوع الكلمة (الصوت المخادع / الصفة / القاعدة الأساسية)
  if (ex.skill === "sound") return "a-sound";
  if (ex.skill === "adj") return "a-adj";
  return m.art === "an" ? "a-an" : m.art === "a" ? "a-a" : "a-general";
}

/** يحدّد نوع الخطأ من السؤال وإجابة المتعلّم */
export function classifyMistake(ex: GrammarExercise, userAnswer: string): MistakeKind {
  if (ex.meta?.topic === "pronouns") return classifyPronoun(ex, userAnswer);
  if (ex.meta?.topic === "articles") return classifyArticle(ex, userAnswer);
  if (ex.type === "reorder") return "order";
  // «اكتشف الخطأ وصحّحه»: نعرف المهارة من السؤال نفسه
  if (ex.options && ex.options.length > 2 && ex.options[0].startsWith("صحيحة") && ex.skill) {
    if (ex.skill === "am") return "i";
    if (ex.skill === "are-pron") return /^you\b/i.test(ex.sentence ?? "") ? "you" : "plural";
    return ex.skill === "are-noun" ? "plural" : "singular";
  }
  if (ex.options?.some(o => o.startsWith("صحيحة"))) return "judge";

  const be = beOf(ex);
  const typedSentence = ex.type === "correct" || ex.type === "translate";
  // كتب جملة كاملة بلا am/is/are (نقل حرفي من العربية: "She a doctor")
  if (typedSentence && userAnswer.trim() && !BE.test(userAnswer)) return "drop";

  if (!be) return "general";
  const subj = subjectOf(ex).toLowerCase();
  if (be === "am" || subj === "i") return "i";
  if (subj === "you") return "you";
  if (be === "are") return "plural";
  if (be === "is") return "singular";
  return "general";
}

// ── نصوص النصائح ────────────────────────────────────────────────
function tipFor(kind: MistakeKind, pattern: boolean): CoachMsg {
  const mk = (title: string, body: string, examples: CoachMsg["examples"]): CoachMsg =>
    ({ id: `tip-${kind}`, kind: "tip", mood: "think", title, body, examples });
  switch (kind) {
    case "plural":
      return mk(pattern ? "لاحظت شي 👀" : "انتبه للجمع",
        pattern ? "اخترت is مع فاعل جمع أكثر من مرة. أي فاعل يدلّ على أكثر من شخص أو شيء يأخذ are."
                : "الفاعل في السؤال اللي فات كان جمعاً — والجمع دائماً يأخذ are.",
        [{ text: "They → are" }, { text: "We → are" }, { text: "The students → are" }]);
    case "singular":
      return mk(pattern ? "لاحظت شي 👀" : "الفاعل كان مفرداً",
        pattern ? "اخترت are أو am مع فاعل مفرد أكثر من مرة. الشخص الواحد أو الشيء الواحد — he، she، أحمد، القطة — يأخذ is."
                : "إذا كان الفاعل شخصاً واحداً أو شيئاً واحداً — he، she، أحمد، القطة — نستخدم is.",
        [{ text: "He → is" }, { text: "Sara → is" }, { text: "The cat → is" }]);
    case "you":
      return mk("You لها قاعدة خاصة",
        "You تأخذ are دائماً — حتى لو كنت تكلّم شخصاً واحداً.",
        [{ text: "You are kind.", ok: true }, { text: "You is kind.", ok: false }]);
    case "i":
      return mk("I ما تشارك أحد 😄",
        "I لها فعل خاص فيها وحدها: am — لا is ولا are.",
        [{ text: "I am ready.", ok: true }, { text: "I is ready.", ok: false }]);
    case "drop":
      return mk("لا تنسَ الفعل!",
        "في العربي نقول «هي طبيبة» بدون فعل، لكن الجملة الإنجليزية لازم فيها am أو is أو are.",
        [{ text: "She a doctor.", ok: false }, { text: "She is a doctor.", ok: true }]);
    case "order":
      return mk("ترتيب الجملة",
        "الجملة الإنجليزية تبدأ بالفاعل، بعده am / is / are، وبعدها بقية الجملة.",
        [{ text: "They + are + happy." }]);
    case "judge":
      return mk("اقرأها بتمهّل",
        "في «صحيحة أم خاطئة؟» ركّز على شيء واحد: هل الفعل يناسب الفاعل؟",
        [{ text: "They is happy.", ok: false }, { text: "They are happy.", ok: true }]);
    // ── الضمائر ──
    case "p-it":
      return mk(pattern ? "لاحظت شي 👀" : "الأشياء = It",
        pattern ? "استخدمت he أو she لشيء أو حيوان أكثر من مرة. بالعربي نقول «هو/هي» للأشياء، لكن بالإنجليزي كلها It."
                : "بالعربي نقول «الكتاب… هو» و«السيارة… هي»، لكن بالإنجليزي أي شيء أو حيوان مفرد ضميره It.",
        [{ text: "The car… It is new.", ok: true }, { text: "The car… She is new.", ok: false }]);
    case "p-they":
      return mk(pattern ? "لاحظت شي 👀" : "جمع الأشياء = They",
        "بالعربي نقول «الحقائب… هي ثقيلة»، لكن بالإنجليزي أي جمع — ناس أو أشياء — ضميره They.",
        [{ text: "The bags… They are heavy.", ok: true }, { text: "The bags… It is heavy.", ok: false }]);
    case "p-plural":
      return mk("أكثر من شخص = They",
        "إذا كان الكلام عن أكثر من شخص (ولست منهم) نستخدم They — والفعل معها are.",
        [{ text: "My friends → They" }, { text: "The girls → They" }, { text: "The students → They" }]);
    case "p-gender":
      return mk(pattern ? "لاحظت شي 👀" : "ذكر ولا أنثى؟",
        "He للذكر (أحمد، أبي، أخي)، وShe للأنثى (سارة، أمي، أختي). أما It فللأشياء والحيوانات فقط.",
        [{ text: "Sara → She" }, { text: "My father → He" }, { text: "The book → It" }]);
    case "p-we":
      return mk("أنا + أحد = We",
        "إذا كنت أنت من ضمن المجموعة (Ahmed and I) فالضمير We — مو They.",
        [{ text: "Ahmed and I → We", ok: true }, { text: "Ahmed and I → They", ok: false }]);
    case "p-you":
      return mk("You للمفرد والجمع",
        "أنتَ، أنتِ، أنتما، أنتم — كلها You بالإنجليزي، والفعل معها are.",
        [{ text: "You and Ahmed → You", ok: true }, { text: "You and Ahmed → They", ok: false }]);
    case "p-double":
      return mk("لا تكرّر الفاعل",
        "بالعربي نقول «أحمد هو طبيب»، لكن بالإنجليزي نكتب الاسم أو الضمير — مو الاثنين مع بعض.",
        [{ text: "Ahmed he is a doctor.", ok: false }, { text: "Ahmed is a doctor.", ok: true }, { text: "He is a doctor.", ok: true }]);
    case "p-drop":
      return mk("الجملة تحتاج فاعل",
        "بالعربي ممكن نقول «تعبان» بدون ضمير، لكن الجملة الإنجليزية لازم تبدأ بالفاعل.",
        [{ text: "Is tired.", ok: false }, { text: "He is tired.", ok: true }]);
    case "p-judge":
      return mk("اقرأها بتمهّل",
        "اسأل نفسك عن الضمير: هل يناسب الكلام عنه؟ ولاحظ أيضاً إن الاسم ما يتكرّر مع ضميره.",
        [{ text: "The cups… They are clean.", ok: true }, { text: "Sara she is kind.", ok: false }]);
    // ── a / an ──
    case "a-an":
      return mk(pattern ? "لاحظت شي 👀" : "صوت متحرّك = an",
        pattern ? "استخدمت a قبل كلمة تبدأ بصوت متحرّك أكثر من مرة. قبل a, e, i, o, u نقول an — عشان النطق يكون سلس."
                : "إذا الكلمة اللي بعدها تبدأ بصوت متحرّك (a, e, i, o, u) نقول an.",
        [{ text: "an apple", ok: true }, { text: "an engineer", ok: true }, { text: "a egg", ok: false }]);
    case "a-a":
      return mk(pattern ? "لاحظت شي 👀" : "صوت ساكن = a",
        "an فقط قبل الصوت المتحرّك. باقي الكلمات — وهي الأغلب — تأخذ a.",
        [{ text: "a car", ok: true }, { text: "a doctor", ok: true }, { text: "an book", ok: false }]);
    case "a-sound":
      return mk("اسمعها، لا تقرأها 👂",
        "العبرة بأول صوت تنطقه، مو بأول حرف تكتبه: hour تُنطق «آوَر» فنقول an، وuniversity تُنطق «يونِي…» فنقول a.",
        [{ text: "an hour", ok: true }, { text: "an honest man", ok: true }, { text: "a university", ok: true }, { text: "a useful book", ok: true }]);
    case "a-adj":
      return mk("الأداة تتبع الكلمة اللي بعدها",
        "a / an تتحدّد بالكلمة اللي بعدها مباشرة — ولو كانت صفة، فالصفة هي اللي تحدّد.",
        [{ text: "a car → an old car" }, { text: "an apple → a red apple" }]);
    case "a-drop":
      return mk(pattern ? "لاحظت شي 👀" : "لا تنسَ a / an",
        "بالعربي نقول «أبي مهندس» بلا أداة، لكن بالإنجليزي أي مفرد — خصوصاً المهن — لازم قبله a أو an.",
        [{ text: "My father is engineer.", ok: false }, { text: "My father is an engineer.", ok: true }]);
    case "a-plural":
      return mk("الجمع بدون a / an",
        "a و an معناها «واحد» — فما تجي أبداً مع الجمع.",
        [{ text: "They are a doctors.", ok: false }, { text: "They are doctors.", ok: true }]);
    case "a-judge":
      return mk("اقرأها بتمهّل",
        "ركّز على ثلاث أسئلة: مفرد ولا جمع؟ إذا مفرد: موجودة a / an؟ وهل تناسب أول صوت في الكلمة اللي بعدها؟",
        [{ text: "This is an egg.", ok: true }, { text: "She is doctor.", ok: false }]);
    case "a-general":
      return { id: "tip-a-general", kind: "tip", mood: "think", title: "خذ نفَس 😊",
        body: "اسأل نفسك: مفرد ولا جمع؟ وإذا مفرد: أول صوت في الكلمة اللي بعد الأداة متحرّك ولا ساكن؟",
        examples: [{ text: "a book" }, { text: "an apple" }, { text: "an hour" }, { text: "books (بدون)" }] };
    case "p-general":
      return { id: "tip-p-general", kind: "tip", mood: "think", title: "خذ نفَس 😊",
        body: "حدّد أولاً: إنسان؟ شيء؟ واحد ولا أكثر؟",
        examples: [{ text: "Ahmed → He" }, { text: "Sara → She" }, { text: "The book → It" }, { text: "The bags → They" }] };
    default:
      return { id: "tip-general", kind: "tip", mood: "think", title: "خذ نفَس 😊",
        body: "اقرأ الفاعل أولاً — هو اللي يحدّد الفعل:",
        examples: [{ text: "I → am" }, { text: "he / she / it → is" }, { text: "you / we / they → are" }] };
  }
}

const heartsMsg = (left: number): CoachMsg => left <= 1
  ? { id: "hearts-1", kind: "hearts", mood: "sad", title: "آخر قلب! ❤️", body: "ركّز في السؤال الجاي — تقدر تسويها 💪", hearts: left }
  : { id: "hearts-2", kind: "hearts", mood: "think", title: "انتبه لقلوبك", body: "باقي لك قلبين. خذ وقتك وراجع الجملة قبل ما تضغط «تحقّق».", hearts: left };

export function startLowHeartsMsg(left: number): CoachMsg {
  return { id: left <= 1 ? "hearts-1" : "hearts-2", kind: "hearts", mood: "think",
    title: left <= 1 ? "تبدأ بقلب واحد" : "تبدأ بقلبين",
    body: "ركّز وخذ وقتك. وإذا خلصت قلوبك ترجع بعد ساعة، أو تشاهد إعلاناً وتكمل.", hearts: left };
}

const praiseMsg = (streak: number): CoachMsg => streak >= 8
  ? { id: "praise-8", kind: "praise", mood: "cheer", title: "ثمانية ورا بعض! 🌟", body: "مستوى ممتاز — كمّل كذا.", autoHide: true }
  : { id: "praise-5", kind: "praise", mood: "clap", title: "خمس صح ورا بعض! 🔥", body: "أنت ماشي صح.", autoHide: true };

// ── قرار الظهور ──────────────────────────────────────────────────
export interface CoachState {
  shown: string[];          // ما ظهر في هذه الجولة
  lastTipAt: number;        // رقم آخر سؤال ظهرت قبله نصيحة/مدح (-99 = لا شيء)
  recentWrong: MistakeKind[];  // أخطاء متتالية حالية (تُصفَّر عند الإجابة الصحيحة)
  heartsAlert: number | null;  // تنبيه قلوب معلّق (عدد القلوب المتبقية)
}
export const newCoachState = (): CoachState => ({ shown: [], lastTipAt: -99, recentWrong: [], heartsAlert: null });

/** يُستدعى لحظة الخطأ (قبل "التالي"): يحفظ نوع الخطأ، ويعلّق تنبيه القلوب إن لزم */
export function onMistake(s: CoachState, kind: MistakeKind, heartsLeft: number): CoachState {
  const crossed = (heartsLeft === 2 && !s.shown.includes("hearts-2")) || (heartsLeft === 1 && !s.shown.includes("hearts-1"));
  return { ...s, recentWrong: [...s.recentWrong, kind], heartsAlert: crossed ? heartsLeft : s.heartsAlert };
}

/**
 * يُستدعى عند الانتقال للسؤال التالي: يقرّر هل تظهر البومة وبماذا.
 * nextIdx = رقم السؤال القادم، streak = السلسلة بعد السؤال الحالي، wasCorrect = نتيجة الحالي.
 */
export function decide(s: CoachState, nextIdx: number, streak: number, wasCorrect: boolean): { state: CoachState; msg: CoachMsg | null } {
  let st: CoachState = wasCorrect ? { ...s, recentWrong: [] } : s;
  const gapOk = nextIdx - st.lastTipAt >= 3;

  // نصيحة الخطأين المتتاليين
  let tip: CoachMsg | null = null;
  if (!wasCorrect && st.recentWrong.length >= 2) {
    const [a, b] = st.recentWrong.slice(-2);
    // النصيحة عن نوع الخطأ الأحدث، وبصيغة "لاحظت إنك…" إن تكرّر النوع نفسه
    const cand = tipFor(b, a === b);
    const fallback = tipFor(b.startsWith("p-") ? "p-general" : b.startsWith("a-") ? "a-general" : "general", false);
    const pick = !st.shown.includes(cand.id) ? cand : !st.shown.includes(fallback.id) ? fallback : null;
    if (pick && gapOk) tip = pick;
  }

  // تنبيه القلوب المعلّق
  const hearts = st.heartsAlert !== null ? heartsMsg(st.heartsAlert) : null;

  let msg: CoachMsg | null = null;
  if (tip && hearts) {
    // فقاعة واحدة: النصيحة + صف القلوب المتبقية
    msg = { ...tip, hearts: st.heartsAlert ?? undefined };
    st = { ...st, shown: [...st.shown, tip.id, hearts.id] };
  } else if (tip) {
    msg = tip; st = { ...st, shown: [...st.shown, tip.id] };
  } else if (hearts) {
    msg = hearts; st = { ...st, shown: [...st.shown, hearts.id] };
  } else if (wasCorrect && (streak === 5 || streak === 8) && nextIdx - st.lastTipAt >= 2) {
    const p = praiseMsg(streak);
    if (!st.shown.includes(p.id)) { msg = p; st = { ...st, shown: [...st.shown, p.id] }; }
  }

  if (msg) {
    st = { ...st, heartsAlert: null };
    if (msg.kind === "tip") st = { ...st, recentWrong: [], lastTipAt: nextIdx };
    else if (msg.kind === "praise") st = { ...st, lastTipAt: nextIdx };
  }
  return { state: st, msg };
}
