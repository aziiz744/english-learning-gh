import type { ReactNode } from "react";

// ════════════════════════════════════════════════════════════════
// ImmersiveScreen — تخطيط موحّد للشاشات الغامرة (تملأ الشاشة بالضبط)
// يضمن: المحتوى يتمرّر داخلياً، والأزرار السفلية تبقى ظاهرة دائماً.
// استخدمه في أي شاشة تدريب/درس لمنع اختفاء المحتوى تحت الشاشة.
//
// البنية:
//   <ImmersiveScreen header={...} footer={<الأزرار/>}>
//     {المحتوى الطويل — يتمرّر داخلياً}
//   </ImmersiveScreen>
// ════════════════════════════════════════════════════════════════

export function ImmersiveScreen({
  header, children, footer, maxWidth = 560,
}: {
  header?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  maxWidth?: number;
}) {
  return (
    <div style={{
      maxWidth, margin: "0 auto", width: "100%",
      height: "100%", flex: 1, minHeight: 0,
      display: "flex", flexDirection: "column", overflow: "hidden",
      padding: "8px 16px 12px",
    }}>
      {/* الرأس — ثابت فوق */}
      {header && <div style={{ flexShrink: 0 }}>{header}</div>}

      {/* المحتوى — يتمرّر داخلياً عند الحاجة */}
      <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden", minHeight: 0 }}>
        {children}
      </div>

      {/* التذييل (الأزرار) — ثابت تحت، دائماً ظاهر */}
      {footer && <div style={{ flexShrink: 0, paddingTop: 10 }}>{footer}</div>}
    </div>
  );
}
