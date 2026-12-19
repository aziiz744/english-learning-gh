import type { GrammarLesson } from "../types";
import { questionWordsBank } from "../banks/question-words-bank";
import "../rules/question-words";   // يسجّل مولّدات القاعدة ونصائح البومة في القالب

// ════════════════════════════════════════════════════════════════
//  الدرس 12: أدوات السؤال — What · Where · Who  (آخر قواعد المستوى A1)
//  كل تمرين حوار قصير: سؤال وجوابه — والجواب هو اللي يحدد الأداة.
//  التركيز على ما يُخطئ فيه العربي: السؤال بدون is (أين القطة؟)،
//  ترتيب الجملة العادية (Where the cat is?)، is مع الجمع، و What للأشخاص.
// ════════════════════════════════════════════════════════════════

const sceneEx = (target: "cat" | "dog" | "ball" | "book", prep: "on" | "under" | "in" | "next to" | "behind" | "in front of", ref: "table" | "chair" | "bed" | "sofa" | "box" | "bag" | "plant") =>
  ({ scene: { target, prep, ref } });

export const questionWords: GrammarLesson = {
  id: "question-words",
  title: "أدوات السؤال",
  titleEn: "What / Where / Who",
  emoji: "❓",
  level: "beginner",
  order: 12,
  hasGenerator: true,
  bank: questionWordsBank,
  freeGens: ["qwChoose", "qwAnswer", "qwJudgeFix", "qwFill", "qwCorrect", "qwReorder", "qwTranslate", "qwArabic", "qwAnswer", "qwCorrect"],
  // الاجتياز بعدد أخطاء مسموح (من أول محاولة): ١ و٢ خطآن من ١٠ · ٣ خطآن من ١٢ · ٤ الإتقان خطأ واحد من ١٢
  skills: [
    { id: "what", label: "What (ما / ماذا) — للأشياء" },
    { id: "where", label: "Where (أين) — للمكان" },
    { id: "who", label: "Who (مَن) — للأشخاص" },
    { id: "form", label: "السؤال كامل: is / are قبل الشي" },
  ],
  stages: [
    {
      id: 1, title: "شي، مكان، شخص", icon: "sprout",
      subtitle: "What · Where · Who — الجواب يدلّك",
      subjects: "all", scope: "words", count: 10, maxMistakes: 2,
      gens: ["qwChoose", "qwAnswer", "qwArabic", "qwChoose", "qwJudge"],
    },
    {
      id: 2, title: "ركّب السؤال", icon: "quiz",
      subtitle: "Where is…? · Where are…? — الفعل قبل الشي",
      subjects: "all", scope: "mixed", count: 10, maxMistakes: 2,
      gens: ["qwChoose", "qwFill", "qwReorder", "qwAnswer", "qwJudgeFix", "qwFill"],
    },
    {
      id: 3, title: "اصطد الخطأ", icon: "hunt",
      subtitle: "Where the cat? · Where the cat is? · What is he?",
      subjects: "all", scope: "all", count: 12, maxMistakes: 2,
      gens: ["qwCorrect", "qwJudgeFix", "qwReorder", "qwAnswer", "qwFill", "qwCorrect", "qwJudgeFix"],
    },
    {
      id: 4, title: "اختبار الإتقان", icon: "mastered",
      subtitle: "كتابة فقط، ويشمل الأدوات الثلاث وتركيب السؤال — خطأ واحد مسموح",
      subjects: "all", scope: "all", count: 12, maxMistakes: 1, mastery: true,
      gens: ["qwFill", "qwTranslate", "qwCorrect", "qwReorder", "qwFill", "qwCorrect", "qwTranslate"],
    },
  ],
  summary: "ماذا · أين · من — وكيف نركّب السؤال",
  explanation: {
    rule: "السؤال: الأداة + is / are + الشي؟\n• نسأل عن شي | ما / ماذا → What\n• نسأل عن مكان | أين → Where\n• نسأل عن شخص | مَن → Who\n• مفرد | is → Where is the cat?\n• جمع و you | are → Where are the keys?",
    examples: [
      { en: "What is this? — It is a pen.", ar: "ما هذا؟ — إنه قلم." },
      { en: "Where is the cat? — It is on the bed.", ar: "أين القطة؟ — على السرير." },
      { en: "Who is she? — She is my sister.", ar: "من هي؟ — إنها أختي." },
      { en: "Where are the keys? — They are in the bag.", ar: "أين المفاتيح؟ — في الحقيبة." },
      { en: "What is your name? — My name is Ali.", ar: "ما اسمك؟ — اسمي علي." },
    ],
    tip: "اقرأ الجواب قبل ما تختار: شي → What · مكان → Where · شخص → Who.",
    arabPitfall: "بالعربي «أين القطة؟» بدون فعل. بالإنجليزي لازم is، ويجي قبل الشي: Where is the cat? — مو Where the cat? ولا Where the cat is?",
    contrast: {
      wrong: "Where the keys is?",
      right: "Where are the keys?",
      note: "الفعل يتقدّم في السؤال، والمفاتيح جمع ← are.",
    },
  },
  exercises: [
    {
      type: "choose", difficulty: 1,
      question: "اختر أداة السؤال المناسبة للجواب",
      sentence: "___ is this?", reply: "It is a pen.",
      arabic: "ما هذا؟",
      options: ["Who", "What", "Where"], answer: "What",
      explanation: "What = ما / ماذا — نسأل فيها عن الشي، والجواب «It is a pen.» شي.",
      commonMistake: { wrong: "Who", why: "Who = مَن للأشخاص — والجواب «It is a pen.» شي، فنسأل بـ What." },
      vocab: { en: "what", ar: "ما / ماذا" }, art: { en: "pen", ar: "قلم" }, skill: "what",
      meta: { topic: "question-words", qw: "What", be: "is" },
      strict: ["what", "where", "who", "is", "are"],
    },
    {
      type: "choose", difficulty: 1,
      question: "اختر أداة السؤال المناسبة للجواب",
      sentence: "___ is the cat?", reply: "It is on the bed.",
      arabic: "أين القطة؟",
      options: ["What", "Where", "Who"], answer: "Where",
      explanation: "Where = أين — نسأل فيها عن المكان، والجواب «It is on the bed.» مكان.",
      commonMistake: { wrong: "What", why: "What = ما للأشياء — والجواب «It is on the bed.» مكان، فنسأل بـ Where." },
      vocab: { en: "where", ar: "أين" }, skill: "where",
      meta: { topic: "question-words", qw: "Where", be: "is" }, ...sceneEx("cat", "on", "bed"),
      strict: ["what", "where", "who", "is", "are"],
    },
    {
      type: "choose", difficulty: 1,
      question: "اختر أداة السؤال المناسبة للجواب",
      sentence: "___ is she?", reply: "She is my sister.",
      arabic: "من هي؟",
      options: ["What", "Who", "Where"], answer: "Who",
      explanation: "Who = مَن — نسأل فيها عن الشخص، والجواب «She is my sister.» شخص.",
      commonMistake: { wrong: "What", why: "What للأشياء — والجواب «She is my sister.» شخص، فنسأل بـ Who." },
      vocab: { en: "who", ar: "مَن" }, art: { en: "sister", ar: "أخت" }, skill: "who",
      meta: { topic: "question-words", qw: "Who", be: "is" },
      strict: ["what", "where", "who", "is", "are"],
    },
    {
      type: "choose", difficulty: 2,
      question: "اختر الفعل المناسب للسؤال",
      sentence: "Where ___ the keys?", reply: "They are in the bag.",
      arabic: "أين المفاتيح؟",
      options: ["is", "are", "am"], answer: "are",
      explanation: "the keys جمع ← are. وفي السؤال are تجي قبل the keys: Where are the keys?",
      commonMistake: { wrong: "is", why: "the keys جمع ← are مو is: Where are the keys?" },
      vocab: { en: "where", ar: "أين" }, skill: "form",
      meta: { topic: "question-words", qw: "Where", be: "are" },
      strict: ["what", "where", "who", "is", "are"],
    },
    {
      type: "reorder", difficulty: 3,
      question: "رتّب الكلمات لتكوين سؤال صحيح",
      arabic: "أين الكلب؟", reply: "It is under the table.",
      words: ["Where", "is", "the", "dog"],
      answer: "Where is the dog?",
      explanation: "الأداة ثم is ثم الشي: Where is the dog? — مو Where the dog is?",
      vocab: { en: "where", ar: "أين" }, skill: "form",
      meta: { topic: "question-words", qw: "Where", be: "is" }, ...sceneEx("dog", "under", "table"),
    },
    {
      type: "correct", difficulty: 4,
      question: "السؤال ناقص كلمة — صحّحه",
      sentence: "Where the ball?", reply: "It is in the box.",
      arabic: "أين الكرة؟",
      answer: "Where is the ball?",
      explanation: "بالعربي «أين الكرة؟» بدون فعل، لكن بالإنجليزي لازم is: Where is the ball?",
      commonMistake: { wrong: "Where the ball?", why: "أشهر خطأ عند العرب: نترجم «أين الكرة؟» كلمة بكلمة بدون is." },
      vocab: { en: "where", ar: "أين" }, skill: "form",
      meta: { topic: "question-words", qw: "Where", be: "is", err: "nobe" }, ...sceneEx("ball", "in", "box"),
      strict: ["what", "where", "who", "is", "are"],
    },
    {
      type: "correct", difficulty: 4,
      question: "ترتيب السؤال غلط — صحّحه",
      sentence: "What your name is?", reply: "My name is Sara.",
      arabic: "ما اسمك؟",
      answer: "What is your name?",
      explanation: "في السؤال is تجي قبل your name: What is your name?",
      commonMistake: { wrong: "What your name is?", why: "هذا ترتيب الجملة العادية — في السؤال الفعل يتقدّم." },
      vocab: { en: "what", ar: "ما / ماذا" }, art: { en: "name", ar: "اسم" }, skill: "form",
      meta: { topic: "question-words", qw: "What", be: "is", err: "order" },
      strict: ["what", "where", "who", "is", "are"],
    },
    {
      type: "fill", difficulty: 3,
      question: "اكتب أداة السؤال: What أو Where أو Who",
      sentence: "___ is your teacher?", reply: "Mr. Khalid.",
      arabic: "من معلّمك؟",
      answer: "Who",
      explanation: "Who = مَن — نسأل فيها عن الشخص، والجواب «Mr. Khalid.» شخص.",
      vocab: { en: "who", ar: "مَن" }, art: { en: "teacher", ar: "معلّم" }, skill: "who",
      meta: { topic: "question-words", qw: "Who", be: "is" },
      strict: ["what", "where", "who", "is", "are"],
    },
    {
      type: "translate", difficulty: 5,
      question: "ترجم السؤال للإنجليزية",
      arabic: "أين أنت؟", reply: "I am at home.",
      answer: "Where are you?",
      explanation: "Where = أين، ومع you دائماً are: Where are you?",
      vocab: { en: "where", ar: "أين" }, skill: "form",
      meta: { topic: "question-words", qw: "Where", be: "are" },
      strict: ["what", "where", "who", "is", "are"],
    },
  ],
};
