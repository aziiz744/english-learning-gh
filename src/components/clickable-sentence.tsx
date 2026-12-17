import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { WORD_GLOSSARY } from "@/lib/word-glossary";

// ════════════════════════════════════════════════════════════════
// ClickableSentence — جملة إنجليزية بكلمات قابلة للضغط
// الكلمات التي لها معنى تظهر بخط تحتها؛ الضغط يُظهر الترجمة فوقها مباشرة.
// ════════════════════════════════════════════════════════════════

const EXTRA: Record<string, string> = {
  am: "أكون (مع I)",
  is: "يكون (مع he/she/it)",
  are: "يكون (مع you/we/they)",
  i: "أنا", you: "أنت", he: "هو", she: "هي", it: "إنه/إنها",
  we: "نحن", they: "هم", a: "ـ (أداة نكرة)", an: "ـ (أداة نكرة)", the: "الـ",
  my: "ـي (ملكية)", and: "و",
};

function lookup(word: string): string | null {
  const clean = word.toLowerCase().replace(/[.,!?;:'"]/g, "").trim();
  if (!clean) return null;
  return WORD_GLOSSARY[clean] ?? EXTRA[clean] ?? null;
}

export function ClickableSentence({
  text, color, fontSize = 21, extraVocab,
}: {
  text: string;
  color: string;
  fontSize?: number;
  extraVocab?: { en: string; ar: string };
}) {
  const [active, setActive] = useState<number | null>(null);

  const words = text.split(" ");
  const newWord = extraVocab?.en.toLowerCase();

  return (
    <div style={{
      direction: "ltr", display: "flex", flexWrap: "wrap",
      gap: "10px 7px", justifyContent: "center", alignItems: "flex-end",
      lineHeight: 1.4,
    }}>
      {words.map((word, i) => {
        const clean = word.toLowerCase().replace(/[.,!?;:'"]/g, "");
        let meaning: string | null = null;
        if (newWord && clean === newWord) meaning = extraVocab!.ar;
        else meaning = lookup(word);

        const isBlank = word.includes("___");
        const hasMeaning = !!meaning && !isBlank;
        const isNew = !!newWord && clean === newWord;

        // كل الكلمات لها نفس حدّ سفلي (شفّاف لغير القابلة للضغط) لتتساوى المحاذاة
        const underline = !hasMeaning
          ? "2px solid transparent"
          : isNew
          ? `2px solid ${color}`
          : "2px dotted hsl(var(--muted-foreground))";

        return (
          <span key={i} style={{ position: "relative", display: "inline-flex", flexDirection: "column", alignItems: "center" }}>
            {/* بطاقة المعنى — فوق الكلمة مباشرة */}
            <AnimatePresence>
              {active === i && meaning && (
                <motion.span
                  initial={{ opacity: 0, y: 4, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.92 }}
                  onClick={() => setActive(null)}
                  style={{
                    position: "absolute", bottom: "calc(100% + 6px)", left: "50%", transform: "translateX(-50%)",
                    zIndex: 30,
                    background: color, color: "#fff",
                    padding: "5px 12px", borderRadius: 10, whiteSpace: "nowrap",
                    fontSize: 14, fontWeight: 700, direction: "rtl",
                    boxShadow: `0 4px 14px ${color}55`, cursor: "pointer",
                  }}>
                  {meaning}
                  <span style={{
                    position: "absolute", top: "100%", left: "50%", transform: "translateX(-50%)",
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
                fontSize, fontWeight: isBlank ? 900 : 700,
                color: isBlank ? color : "hsl(var(--foreground))",
                cursor: hasMeaning ? "pointer" : "default",
                borderBottom: underline,
                paddingBottom: 2,
                lineHeight: 1.1,
              }}>
              {word}
            </span>
          </span>
        );
      })}
    </div>
  );
}
