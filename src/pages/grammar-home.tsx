import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { GRAMMAR_LESSONS } from "@/grammar";
import { OwlBadge } from "@/components/owl-badge";

// ════════════════════════════════════════════════════════════════
// GrammarHome — الصفحة الرئيسية: ترحيب حيّ + مسار دروس القواعد
// ════════════════════════════════════════════════════════════════

const BRAND = "#16B6C6";

const LEVEL_LABELS: Record<string, { label: string; color: string }> = {
  beginner: { label: "مبتدئ", color: "#22c55e" },
  intermediate: { label: "متوسط", color: "#f59e0b" },
  advanced: { label: "متقدّم", color: "#ef4444" },
};

// ألوان مميّزة لكل درس — تمنح كل قاعدة هوية بصرية
const LESSON_COLORS = ["#16B6C6", "#8b5cf6", "#f59e0b", "#22c55e", "#ec4899", "#3b82f6"];

// الدروس القادمة حسب ترتيب المناهج المعتمدة (تظهر مقفلة)
const UPCOMING = [
  { title: "الضمائر الشخصية", titleEn: "Subject pronouns", emoji: "🙋" },
  { title: "أداة النكرة a / an", titleEn: "Articles a / an", emoji: "🅰️" },
  { title: "المضارع البسيط", titleEn: "Present simple", emoji: "⏱️" },
  { title: "إضافة s مع he / she / it", titleEn: "Third person -s", emoji: "➕" },
];

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "صباح الخير ☀️";
  if (h < 18) return "مساء الخير 🌤️";
  return "مساء الخير 🌙";
}

export default function GrammarHome() {
  const [, setLocation] = useLocation();
  const first = GRAMMAR_LESSONS[0];

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: "8px 4px 40px" }}>
      {/* ── بطاقة الترحيب ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
        style={{
          position: "relative", overflow: "hidden",
          background: `linear-gradient(135deg, ${BRAND} 0%, #0e8a96 55%, #0b6f7a 100%)`,
          borderRadius: 24, padding: "18px 18px 18px 12px", margin: "8px 0 22px",
          display: "flex", alignItems: "center", gap: 10,
          boxShadow: `0 10px 30px ${BRAND}40`,
        }}>
        {/* زخرفة دائرية خفيفة */}
        <div style={{ position: "absolute", width: 160, height: 160, borderRadius: "50%", background: "rgba(255,255,255,0.08)", left: -40, top: -60 }} />
        <div style={{ position: "absolute", width: 90, height: 90, borderRadius: "50%", background: "rgba(255,255,255,0.06)", left: 70, bottom: -40 }} />

        <div style={{ flex: 1, direction: "rtl", position: "relative" }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "rgba(255,255,255,0.85)", marginBottom: 2 }}>{greeting()}</div>
          <div style={{ fontSize: 20, fontWeight: 900, color: "#fff", lineHeight: 1.35, marginBottom: 12 }}>
            جاهز تتقن قاعدة جديدة اليوم؟
          </div>
          {first && (
            <motion.button whileTap={{ y: 2 }} onClick={() => setLocation(`/grammar/${first.id}`)}
              style={{
                background: "#fff", color: "#0b6f7a", border: "none", borderRadius: 14,
                padding: "10px 18px", fontWeight: 900, fontSize: 14.5, cursor: "pointer",
                boxShadow: "0 3px 0 rgba(0,0,0,0.18)",
              }}>
              ابدأ التدريب ←
            </motion.button>
          )}
        </div>
        <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 16, delay: 0.1 }} style={{ position: "relative" }}>
          <OwlBadge size={100} style={{ boxShadow: "0 0 0 4px rgba(255,255,255,0.25), 0 8px 20px rgba(0,0,0,0.18)" }} />
        </motion.div>
      </motion.div>

      {/* ── المسار ── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "0 4px 12px", direction: "rtl" }}>
        <h2 style={{ fontSize: 18, fontWeight: 900, color: "hsl(var(--foreground))" }}>مسار القواعد</h2>
        <span style={{ fontSize: 12.5, color: "hsl(var(--muted-foreground))", fontWeight: 700 }}>
          {GRAMMAR_LESSONS.length} متاح · {UPCOMING.length} قريباً
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {GRAMMAR_LESSONS.map((lesson, i) => {
          const lvl = LEVEL_LABELS[lesson.level];
          const c = LESSON_COLORS[i % LESSON_COLORS.length];
          return (
            <motion.button
              key={lesson.id}
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.06 }}
              whileTap={{ y: 3 }}
              onClick={() => setLocation(`/grammar/${lesson.id}`)}
              style={{
                display: "flex", alignItems: "center", gap: 14,
                padding: "14px 14px", borderRadius: 20, cursor: "pointer",
                background: "hsl(var(--card))",
                borderStyle: "solid", borderWidth: "2px 2px 4px 2px", borderColor: `${c}55`,
                textAlign: "right",
              }}>
              {/* أيقونة الدرس */}
              <div style={{
                position: "relative", width: 58, height: 58, borderRadius: 18, flexShrink: 0,
                background: `linear-gradient(145deg, ${c}, ${c}bb)`,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28,
                boxShadow: `0 4px 0 ${c}66`,
              }}>
                {lesson.emoji}
                <span style={{
                  position: "absolute", top: -6, left: -6, width: 22, height: 22, borderRadius: "50%",
                  background: "hsl(var(--background))", border: `2px solid ${c}`, color: c,
                  fontSize: 11, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center",
                }}>{i + 1}</span>
              </div>

              {/* المحتوى */}
              <div style={{ flex: 1, direction: "rtl", minWidth: 0 }}>
                <div style={{ fontSize: 16.5, fontWeight: 900, color: "hsl(var(--foreground))", marginBottom: 2 }}>{lesson.title}</div>
                <div style={{ fontSize: 12.5, color: "hsl(var(--muted-foreground))", lineHeight: 1.5, marginBottom: 7 }}>{lesson.summary}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: lvl.color, background: `${lvl.color}1c`, padding: "2px 9px", borderRadius: 10 }}>{lvl.label}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "hsl(var(--muted-foreground))", background: "hsl(var(--muted) / 0.6)", padding: "2px 9px", borderRadius: 10 }}>{lesson.exercises.length} تمارين</span>
                  {lesson.hasGenerator && (
                    <span style={{ fontSize: 11, fontWeight: 700, color: c, background: `${c}1c`, padding: "2px 9px", borderRadius: 10 }}>♾️ تدريب لا ينتهي</span>
                  )}
                </div>
              </div>

              <div style={{ fontSize: 22, color: c, flexShrink: 0, fontWeight: 900 }}>‹</div>
            </motion.button>
          );
        })}

        {/* الدروس القادمة — مقفلة */}
        {UPCOMING.map((u, i) => (
          <motion.div key={u.titleEn}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16 + (GRAMMAR_LESSONS.length + i) * 0.06 }}
            style={{
              display: "flex", alignItems: "center", gap: 14, padding: "12px 14px", borderRadius: 20,
              background: "hsl(var(--card) / 0.45)", border: "1.5px dashed hsl(var(--border))",
              direction: "rtl", opacity: 0.75,
            }}>
            <div style={{
              width: 50, height: 50, borderRadius: 16, flexShrink: 0, fontSize: 22,
              background: "hsl(var(--muted) / 0.6)", display: "flex", alignItems: "center", justifyContent: "center",
              filter: "grayscale(0.6)",
            }}>{u.emoji}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 800, color: "hsl(var(--foreground))" }}>{u.title}</div>
              <div style={{ fontSize: 12, color: "hsl(var(--muted-foreground))", direction: "ltr", textAlign: "right" }}>{u.titleEn}</div>
            </div>
            <span style={{ fontSize: 11, fontWeight: 800, color: "hsl(var(--muted-foreground))", background: "hsl(var(--muted) / 0.7)", padding: "3px 10px", borderRadius: 10, flexShrink: 0 }}>
              🔒 قريباً
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
