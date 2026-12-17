import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { GRAMMAR_LESSONS } from "@/grammar";

// ════════════════════════════════════════════════════════════════
// GrammarHome — الصفحة الرئيسية الجديدة: قائمة دروس القواعد
// تحلّ محلّ الخريطة. تصميم نظيف بنفس ألوان وخلفية التطبيق.
// ════════════════════════════════════════════════════════════════

const LEVEL_LABELS: Record<string, { label: string; color: string }> = {
  beginner: { label: "مبتدئ", color: "#22c55e" },
  intermediate: { label: "متوسط", color: "#f59e0b" },
  advanced: { label: "متقدّم", color: "#ef4444" },
};

export default function GrammarHome() {
  const [, setLocation] = useLocation();

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: "8px 16px 40px" }}>
      {/* العنوان */}
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        style={{ textAlign: "center", margin: "20px 0 28px" }}>
        <h1 style={{ fontSize: 28, fontWeight: 900, color: "hsl(var(--foreground))", marginBottom: 6 }}>
          قواعد الإنجليزية
        </h1>
        <p style={{ fontSize: 14.5, color: "hsl(var(--muted-foreground))", lineHeight: 1.6 }}>
          أتقن القواعد خطوة بخطوة — بالتطبيق لا بالحفظ
        </p>
      </motion.div>

      {/* قائمة الدروس */}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {GRAMMAR_LESSONS.map((lesson, i) => {
          const lvl = LEVEL_LABELS[lesson.level];
          return (
            <motion.button
              key={lesson.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 + i * 0.06 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setLocation(`/grammar/${lesson.id}`)}
              style={{
                display: "flex", alignItems: "center", gap: 16,
                padding: "18px 18px", borderRadius: 20, cursor: "pointer",
                background: "hsl(var(--card))",
                border: "1.5px solid hsl(var(--border))",
                textAlign: "right",
                boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
              }}>
              {/* الإيموجي */}
              <div style={{
                fontSize: 32, width: 58, height: 58, borderRadius: 16,
                background: "hsl(var(--primary) / 0.12)",
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
              }}>
                {lesson.emoji}
              </div>

              {/* المحتوى */}
              <div style={{ flex: 1, direction: "rtl" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                  <span style={{ fontSize: 17, fontWeight: 800, color: "hsl(var(--foreground))" }}>
                    {lesson.title}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: "hsl(var(--muted-foreground))", lineHeight: 1.5, marginBottom: 8 }}>
                  {lesson.summary}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{
                    fontSize: 11, fontWeight: 700, color: lvl.color,
                    background: `${lvl.color}18`, padding: "2px 10px", borderRadius: 10,
                  }}>
                    {lvl.label}
                  </span>
                  <span style={{ fontSize: 11.5, color: "hsl(var(--muted-foreground))" }}>
                    {lesson.exercises.length} تمرين
                  </span>
                </div>
              </div>

              {/* سهم */}
              <div style={{ fontSize: 22, color: "hsl(var(--muted-foreground))", flexShrink: 0 }}>
                ‹
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* رسالة "المزيد قريباً" */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
        style={{
          marginTop: 24, textAlign: "center", padding: "18px",
          borderRadius: 16, border: "1.5px dashed hsl(var(--border))",
          color: "hsl(var(--muted-foreground))", fontSize: 13.5,
        }}>
        🚧 المزيد من القواعد قادمة قريباً
      </motion.div>
    </div>
  );
}
