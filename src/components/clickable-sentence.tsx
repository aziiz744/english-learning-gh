import { useState, type CSSProperties } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { WORD_GLOSSARY } from "@/lib/word-glossary";

// ════════════════════════════════════════════════════════════════
// ClickableSentence — جملة إنجليزية بكلمات قابلة للضغط
// • الكلمات التي لها معنى تحتها خط؛ الضغط يُظهر الترجمة فوقها مباشرة.
// • الفراغ (___) يتحوّل إلى خانة تظهر فيها إجابة المتعلّم، وتتلوّن
//   بالأخضر أو الأحمر عند التحقّق.
// ════════════════════════════════════════════════════════════════

const EXTRA: Record<string, string> = {
  am: "أكون (مع I)",
  is: "يكون (مع he/she/it)",
  are: "يكون (مع you/we/they)",
  i: "أنا", you: "أنت", he: "هو", she: "هي", it: "إنه/إنها",
  we: "نحن", they: "هم", a: "ـ (أداة نكرة)", an: "ـ (أداة نكرة)", the: "الـ",
  my: "ـي (ملكية)", and: "و",
  // كلمات بنك درس to be (حتى تكون كل كلمة في كل جملة مولّدة قابلة للضغط)
  friends: "أصدقاء", students: "طلاب", girls: "بنات", children: "أطفال",
  room: "غرفة", bags: "حقائب", kitchen: "مطبخ", garden: "حديقة", classroom: "فصل",
  riyadh: "الرياض", at: "في / عند", in: "في",
  pilot: "طيّار", pilots: "طيّارون", farmer: "مزارع", farmers: "مزارعون",
  artist: "فنان", artists: "فنانون", engineer: "مهندس", engineers: "مهندسون",
  nurse: "ممرّض", nurses: "ممرّضون", driver: "سائق", drivers: "سائقون",
  teachers: "معلّمون", doctors: "أطباء", friend: "صديق",
  heavy: "ثقيل", clean: "نظيف", famous: "مشهور", funny: "مضحك", quiet: "هادئ",
  late: "متأخر", sick: "مريض", hungry: "جائع", smart: "ذكي", strong: "قوي",
  angry: "غاضب", tired: "متعب", sad: "حزين", ahmed: "أحمد", sara: "سارة",
};

const GREEN = "#16a34a";
const RED = "#dc2626";

function lookup(word: string): string | null {
  const clean = word.toLowerCase().replace(/[.,!?;:'"]/g, "").trim();
  if (!clean) return null;
  return WORD_GLOSSARY[clean] ?? EXTRA[clean] ?? null;
}

export type BlankState = "idle" | "filled" | "correct" | "wrong";

export function ClickableSentence({
  text, color, fontSize = 21, extraVocab, align = "center",
  blankValue, blankState = "idle", correctValue, onBlankClick, blankAnimate = "value",
}: {
  text: string;
  color: string;
  fontSize?: number;
  extraVocab?: { en: string; ar: string };
  align?: "center" | "start";
  blankValue?: string | null;   // ما يظهر داخل الفراغ
  blankState?: BlankState;      // حالة الفراغ
  correctValue?: string;        // يظهر بجانب الإجابة الخاطئة
  onBlankClick?: () => void;    // ضغط الخانة (لإلغاء الاختيار مثلاً)
  // "value": حركة دخول عند تغيّر القيمة (الاختيار) — "state": فقط عند تغيّر الحالة (الكتابة حرفاً حرفاً)
  blankAnimate?: "value" | "state";
}) {
  const [active, setActive] = useState<number | null>(null);

  const words = text.split(" ");
  const newWord = extraVocab?.en.toLowerCase();

  // نفس الحدّ السفلي لكل العناصر → خط قاعدة واحد
  const BASE: CSSProperties = { fontSize, lineHeight: 1.15, paddingBottom: 3 };

  const renderBlank = (key: number, prefix: string, suffix: string) => {
    const tone = blankState === "correct" ? GREEN : blankState === "wrong" ? RED : color;
    const hasValue = !!blankValue;
    return (
      <span key={key} style={{ display: "inline-flex", alignItems: "flex-end", gap: 6, flexShrink: 0, maxWidth: "100%" }}>
        {prefix && <span style={{ ...BASE, fontWeight: 700, borderBottom: "2px solid transparent", color: "hsl(var(--foreground))", whiteSpace: "nowrap" }}>{prefix}</span>}
        <motion.span
          onClick={onBlankClick}
          // اهتزاز خفيف عند الخطأ، ونبضة عند الصواب
          animate={blankState === "wrong" ? { x: [0, -8, 8, -6, 6, -3, 0] } : blankState === "correct" ? { scale: [1, 1.12, 1] } : { x: 0, scale: 1 }}
          transition={{ duration: 0.45 }}
          style={{
            ...BASE,
            display: "inline-flex", justifyContent: "center",
            minWidth: "3.4em", maxWidth: "100%", padding: "0 8px 3px",
            overflowWrap: "anywhere",
            borderBottom: `2px ${hasValue ? "solid" : "dashed"} ${hasValue ? tone : "hsl(var(--muted-foreground))"}`,
            borderRadius: "8px 8px 0 0",
            background: hasValue ? `${tone}1f` : "transparent",
            transition: "background 0.25s, border-color 0.25s",
            cursor: onBlankClick && hasValue ? "pointer" : "default",
          }}>
          {/* عنصر واحد فقط في كل لحظة (بلا خروج متداخل) — يمنع تراكب الحروف.
              مفتاح الحركة: القيمة عند الاختيار، والحالة عند الكتابة (لا يُعاد بناؤه مع كل حرف) */}
          <motion.span
            key={blankAnimate === "value" ? (blankValue ?? "__empty") : (hasValue ? `s-${blankState}` : "__empty")}
            initial={hasValue ? { opacity: 0, y: 8, scale: 0.85 } : false}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 520, damping: 30 }}
            style={{
              fontWeight: 900, color: hasValue ? tone : "transparent",
              textDecoration: blankState === "wrong" ? "line-through" : "none",
              textDecorationThickness: 2, whiteSpace: "pre-wrap",
            }}>
            {blankValue || "\u00A0"}
          </motion.span>
        </motion.span>
        {/* الإجابة الصحيحة تظهر بجانب الخاطئة */}
        <AnimatePresence>
          {blankState === "wrong" && correctValue && (
            <motion.span
              initial={{ opacity: 0, x: -6, scale: 0.85 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ delay: 0.15, type: "spring", stiffness: 420, damping: 28 }}
              style={{
                ...BASE, fontWeight: 900, color: GREEN, padding: "0 8px 3px",
                borderBottom: `2px solid ${GREEN}`, borderRadius: "8px 8px 0 0", background: `${GREEN}1f`,
              }}>
              {correctValue}
            </motion.span>
          )}
        </AnimatePresence>
        {suffix && <span style={{ ...BASE, fontWeight: 700, borderBottom: "2px solid transparent", color: "hsl(var(--foreground))", marginInlineStart: -4, whiteSpace: "nowrap" }}>{suffix}</span>}
      </span>
    );
  };

  return (
    <div style={{
      direction: "ltr", display: "flex", flexWrap: "wrap",
      gap: "10px 7px", justifyContent: align === "center" ? "center" : "flex-start", alignItems: "flex-end",
    }}>
      {words.map((word, i) => {
        if (word.includes("___")) {
          const [prefix, suffix] = word.split("___");
          return renderBlank(i, prefix, suffix);
        }

        const clean = word.toLowerCase().replace(/[.,!?;:'"]/g, "");
        const isNew = !!newWord && clean === newWord;
        const meaning = isNew ? extraVocab!.ar : lookup(word);
        const hasMeaning = !!meaning;

        const underline = !hasMeaning
          ? "2px solid transparent"
          : isNew
          ? `2px solid ${color}`
          : "2px dotted hsl(var(--muted-foreground))";

        return (
          <span key={i} style={{ position: "relative", display: "inline-flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
            {/* بطاقة المعنى — فوق الكلمة مباشرة (الإزاحة عبر x لأن framer يتحكّم في transform) */}
            <AnimatePresence>
              {active === i && meaning && (
                <motion.span
                  initial={{ opacity: 0, x: "-50%", y: 4, scale: 0.92 }}
                  animate={{ opacity: 1, x: "-50%", y: 0, scale: 1 }}
                  exit={{ opacity: 0, x: "-50%", y: 4, scale: 0.92 }}
                  transition={{ duration: 0.16 }}
                  onClick={() => setActive(null)}
                  style={{
                    position: "absolute", bottom: "calc(100% + 7px)", left: "50%",
                    zIndex: 30,
                    background: color, color: "#fff",
                    padding: "5px 12px", borderRadius: 10, whiteSpace: "nowrap",
                    fontSize: 14, fontWeight: 700, direction: "rtl",
                    boxShadow: `0 4px 14px ${color}55`, cursor: "pointer",
                  }}>
                  {meaning}
                  <span style={{
                    position: "absolute", top: "100%", left: "50%", marginLeft: -5,
                    width: 0, height: 0,
                    borderLeft: "5px solid transparent", borderRight: "5px solid transparent",
                    borderTop: `5px solid ${color}`,
                  }} />
                </motion.span>
              )}
            </AnimatePresence>

            {/* الكلمة */}
            <span
              onClick={() => hasMeaning && setActive(active === i ? null : i)}
              style={{
                ...BASE, fontWeight: 700, whiteSpace: "nowrap", wordBreak: "keep-all",
                color: "hsl(var(--foreground))",
                cursor: hasMeaning ? "pointer" : "default",
                borderBottom: underline,
              }}>
              {word}
            </span>
          </span>
        );
      })}
    </div>
  );
}
