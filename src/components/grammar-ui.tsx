import type { GrammarLesson } from "@/grammar/types";
import { FeatureTile } from "@/components/feature-icons";
import { stagePassed, stageUnlocked, type Progress } from "@/lib/grammar-progress";

// ════════════════════════════════════════════════════════════════
// عناصر مشتركة لمسار القواعد — أيقونات مرسومة + مسار المراحل ثلاثي الأبعاد
// ════════════════════════════════════════════════════════════════

// العنوان العربي بدون الجزء الإنجليزي بين قوسين (حتى لا يضطرب ترتيب النص بين «»)
export const shortTitle = (t: string) => t.replace(/\s*\([^)]*\)\s*/g, " ").trim();

export function LockIcon({ size = 16, color = "#64748B" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7.5 10V7.6a4.5 4.5 0 0 1 9 0V10" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
      <rect x="4.5" y="9.5" width="15" height="11.5" rx="3.2" fill={color} />
      <circle cx="12" cy="14.6" r="1.7" fill="rgba(0,0,0,0.28)" />
      <rect x="11.2" y="15.2" width="1.6" height="2.8" rx="0.8" fill="rgba(0,0,0,0.28)" />
    </svg>
  );
}

export function StarIcon({ size = 16, filled = true }: { size?: number; filled?: boolean }) {
  const id = filled ? "gstar-f" : "gstar-e";
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={filled ? "#FFD84D" : "#E2E8F0"} />
          <stop offset="1" stopColor={filled ? "#F59E0B" : "#CBD5E1"} />
        </linearGradient>
      </defs>
      <path d="M12 2.6l2.75 5.82 6.37.78-4.7 4.4 1.2 6.3L12 16.83 6.38 19.9l1.2-6.3-4.7-4.4 6.37-.78L12 2.6Z"
        fill={`url(#${id})`} stroke={filled ? "#E08A00" : "#CBD5E1"} strokeWidth="0.8" strokeLinejoin="round" />
    </svg>
  );
}

export function CheckIcon({ size = 18, color = "#fff" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="m5 12.5 4.2 4.2L19 7" fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export const STAGE_CSS = `
@keyframes gst-pulse{0%{transform:scale(1);opacity:.55}100%{transform:scale(1.55);opacity:0}}
.gst-pulse{position:absolute;inset:-4px;border-radius:50%;animation:gst-pulse 1.6s ease-out infinite;pointer-events:none}
@media (prefers-reduced-motion: reduce){.gst-pulse{animation:none}}
`;

/** مسار المراحل: دوائر ثلاثية الأبعاد متّصلة بخط يمتلئ مع التقدّم */
export function StageTrack({ lesson, progress, color, dark, compact = false, onSelect }: {
  lesson: GrammarLesson; progress: Progress; color: string; dark: string; compact?: boolean;
  onSelect?: (stage: number) => void;
}) {
  const stages = lesson.stages ?? [];
  const n = stages.length;
  const passed = stages.filter(s => stagePassed(progress, lesson.id, s.id)).length;
  const size = compact ? 38 : 46;
  // امتلاء الخط: من مركز أول دائرة إلى مركز آخر دائرة مجتازة (أو الحالية)
  const fillTo = n > 1 ? Math.min(passed, n - 1) / (n - 1) : 0;

  return (
    <div style={{ position: "relative", direction: "rtl" }}>
      <style>{STAGE_CSS}</style>
      {/* الخط الواصل */}
      <div style={{ position: "absolute", top: size / 2 - 3, right: `${50 / n}%`, left: `${50 / n}%`, height: 6, borderRadius: 3, background: "hsl(var(--border))" }}>
        <div style={{ width: `${fillTo * 100}%`, height: "100%", borderRadius: 3, background: `linear-gradient(270deg, ${color}, ${dark})`, marginRight: 0, marginLeft: "auto", transition: "width .6s ease" }} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: `repeat(${n}, 1fr)`, position: "relative" }}>
        {stages.map(s => {
          const rec = progress[lesson.id]?.[s.id];
          const isPassed = (rec?.stars ?? 0) >= 1;
          const isOpen = stageUnlocked(progress, lesson, s.id);
          const isCurrent = isOpen && !isPassed;
          return (
            <div key={s.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
              <button
                type="button"
                disabled={!onSelect}
                onClick={onSelect ? (e) => { e.stopPropagation(); onSelect(s.id); } : undefined}
                aria-label={`المرحلة ${s.id}: ${s.title}`}
                style={{
                  position: "relative", width: size, height: size, borderRadius: "50%", padding: 0,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  cursor: onSelect ? "pointer" : "inherit", fontSize: compact ? 17 : 21,
                  border: isCurrent ? `3px solid ${color}` : "none",
                  background: isPassed
                    ? `linear-gradient(150deg, ${color}, ${dark})`
                    : isCurrent ? "#fff" : "linear-gradient(150deg,#EEF2F5,#DCE3E8)",
                  boxShadow: isPassed
                    ? `0 4px 0 ${dark}, inset 0 2px 0 rgba(255,255,255,0.35)`
                    : isCurrent ? `0 4px 0 ${color}66` : "0 4px 0 #C4CFD6, inset 0 2px 0 rgba(255,255,255,0.7)",
                }}>
                {isCurrent && <span className="gst-pulse" style={{ border: `2px solid ${color}` }} />}
                {isPassed ? <CheckIcon size={compact ? 18 : 22} /> : isOpen ? <FeatureTile name={s.icon} size={compact ? 26 : 32} color={color} dark={dark} radius={compact ? 9 : 11} /> : <LockIcon size={compact ? 15 : 18} color="#94A3B8" />}
              </button>
              {/* النجوم */}
              <div style={{ display: "flex", gap: 1, height: 12, direction: "ltr" }}>
                {isPassed && [1, 2, 3].map(k => <StarIcon key={k} size={11} filled={(rec?.stars ?? 0) >= k} />)}
              </div>
              <span style={{
                fontSize: compact ? 10.5 : 11.5, fontWeight: 800, textAlign: "center", lineHeight: 1.25, marginTop: -3,
                color: isOpen ? "hsl(var(--foreground))" : "hsl(var(--muted-foreground))",
              }}>{s.title}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
