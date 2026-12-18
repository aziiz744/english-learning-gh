import type { CSSProperties, ReactElement } from "react";

// ════════════════════════════════════════════════════════════════
//  أيقونات المزايا — رسومات SVG خاصة بـ Owlio بدل الإيموجي
//  نفس أسلوب أيقونات القواعد: عنصر أبيض بارز بظلّ خفيف، وعناصر خلفية شفّافة،
//  ولمسة ذهبية — والتفاصيل بلون المربّع الغامق فتبقى متناسقة مع أي لون.
//  FeatureIcon = الرسمة وحدها (توضع فوق مربّع ملوّن)
//  FeatureTile = الرسمة داخل مربّع متدرّج جاهز
// ════════════════════════════════════════════════════════════════

export type FeatureName =
  | "review" | "memory" | "mastered" | "done" | "target" | "sprout" | "tip" | "tour" | "quiz"
  | "hello" | "path" | "start" | "heart" | "streak" | "progress" | "more" | "ready" | "words" | "level";

const FONT = "'Outfit', 'Nunito', system-ui, sans-serif";

export function FeatureIcon({ name, size = 40, ink = "#0E8A96", style }: { name: FeatureName; size?: number; ink?: string; style?: CSSProperties }) {
  const c = ink;
  const sh = "rgba(0,0,0,0.16)";
  const soft = "rgba(255,255,255,0.6)";
  const gold = "#FDE68A";
  const goldDark = "#F5A524";
  // عنصر أبيض بظلّ تحته (يُرسم مرتين: الظلّ ثم الأبيض)
  const lift = (el: (fill: string) => ReactElement) => (<><g transform="translate(0 3)">{el(sh)}</g>{el("#fff")}</>);

  const body = (() => {
    switch (name) {
      // المراجعة الذكية: بطاقة يدور حولها سهمان (تعود في موعدها)
      case "review":
        return (<>
          <path d="M14 26a19 19 0 0 1 32-9" fill="none" stroke={soft} strokeWidth="5" strokeLinecap="round" />
          <path d="M50 38a19 19 0 0 1-32 9" fill="none" stroke={soft} strokeWidth="5" strokeLinecap="round" />
          <path d="M47 8l0 11-11 0" fill="none" stroke={soft} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M17 56l0-11 11 0" fill="none" stroke={soft} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          {lift(f => <rect x="21" y="19" width="22" height="27" rx="6" fill={f} />)}
          <rect x="26" y="26" width="12" height="3" rx="1.5" fill={c} opacity="0.85" />
          <rect x="26" y="32" width="8" height="3" rx="1.5" fill={c} opacity="0.45" />
          <circle cx="40" cy="43" r="6.5" fill={gold} stroke="#fff" strokeWidth="2" />
          <path d="M37.3 43.2l1.9 1.9 3.6-3.8" fill="none" stroke="#92400E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </>);
      // الذاكرة: صناديق تكبر (فترات المراجعة) ونجمة على آخرها
      case "memory":
        return (<>
          <rect x="6" y="38" width="14" height="18" rx="4" fill={soft} />
          <rect x="24" y="28" width="14" height="28" rx="4" fill={soft} />
          {lift(f => <rect x="42" y="16" width="16" height="40" rx="5" fill={f} />)}
          <rect x="46" y="24" width="8" height="3" rx="1.5" fill={c} opacity="0.7" />
          <rect x="46" y="30" width="8" height="3" rx="1.5" fill={c} opacity="0.4" />
          <path d="M50 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L50 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8Z" fill={gold} stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
        </>);
      // ثبتت نهائياً: كأس بنجمة
      case "mastered":
        return (<>
          <path d="M14 14h-5a8 8 0 0 0 8 10" fill="none" stroke={soft} strokeWidth="4.5" strokeLinecap="round" />
          <path d="M50 14h5a8 8 0 0 1-8 10" fill="none" stroke={soft} strokeWidth="4.5" strokeLinecap="round" />
          {lift(f => <path d="M15 9h34v10a17 17 0 0 1-34 0Z" fill={f} />)}
          {lift(f => <rect x="22" y="47" width="20" height="8" rx="3" fill={f} />)}
          <rect x="29" y="35" width="6" height="13" fill="#fff" />
          <path d="M32 11.5l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4-3.9-3.8 5.4-.8Z" fill={gold} stroke={goldDark} strokeWidth="1" strokeLinejoin="round" />
        </>);
      // تمّت: دائرة بعلامة صح
      case "done":
        return (<>
          <circle cx="32" cy="32" r="25" fill={soft} />
          {lift(f => <circle cx="32" cy="32" r="18" fill={f} />)}
          <path d="M24 32.5l5.5 5.5 11-11.5" fill="none" stroke={c} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="50" cy="14" r="4" fill={gold} />
        </>);
      // تحديد المستوى: هدف وسهم في وسطه
      case "target":
        return (<>
          <circle cx="30" cy="34" r="24" fill={soft} />
          {lift(f => <circle cx="30" cy="34" r="17" fill={f} />)}
          <circle cx="30" cy="34" r="10" fill="none" stroke={c} strokeWidth="3.5" opacity="0.35" />
          <circle cx="30" cy="34" r="4.5" fill={c} />
          <path d="M31 33L51 13" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          <path d="M31 33L51 13" stroke={c} strokeWidth="1.6" strokeLinecap="round" opacity="0.5" />
          <path d="M49 6l2.5 6.5L58 15l-7 2.5-3.5-3.5Z" fill={gold} stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
        </>);
      // نبدأ من الأساس: نبتة في أصيص
      case "sprout":
        return (<>
          <path d="M32 40V24" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          <path d="M32 28c0-9-7-14-16-13 0 9 7 14 16 13Z" fill={soft} />
          {lift(f => <path d="M32 25c0-9 7-15 17-14 0 10-7 15-17 14Z" fill={f} />)}
          {lift(f => <path d="M17 38h30l-4 18H21Z" fill={f} />)}
          <rect x="15" y="36" width="34" height="6" rx="3" fill={gold} />
        </>);
      // نصيحة: مصباح بأشعة ذهبية
      case "tip":
        return (<>
          <path d="M32 4v5M10 14l4 3.5M54 14l-4 3.5M5 34h5M54 34h5" stroke={gold} strokeWidth="3.5" strokeLinecap="round" />
          {lift(f => <path d="M32 13a17 17 0 0 0-10 30.7V48h20v-4.3A17 17 0 0 0 32 13Z" fill={f} />)}
          <rect x="23" y="50" width="18" height="5" rx="2.5" fill={soft} />
          <rect x="26" y="56.5" width="12" height="4" rx="2" fill={soft} />
          <path d="M27 36l5 5 5-5" fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
        </>);
      // الجولة التعريفية: خريطة مطوية بمسار ودبّوس
      case "tour":
        return (<>
          {lift(f => <path d="M6 16l16-6 20 6 16-6v38l-16 6-20-6-16 6Z" fill={f} />)}
          <path d="M22 10v38M42 16v38" stroke={c} strokeWidth="1.5" opacity="0.18" />
          <path d="M13 42c6-2 6-10 13-11s9 6 16-2" fill="none" stroke={c} strokeWidth="2.8" strokeLinecap="round" strokeDasharray="1 5" />
          <path d="M45 13a8 8 0 0 0-8 8c0 6 8 13 8 13s8-7 8-13a8 8 0 0 0-8-8Z" fill={goldDark} stroke="#fff" strokeWidth="2" />
          <circle cx="45" cy="21" r="3" fill="#fff" />
        </>);
      // اختبر كل ما تعلّمته: لوح أسئلة بعلامات صح
      case "quiz":
        return (<>
          <rect x="8" y="12" width="30" height="40" rx="7" fill={soft} transform="rotate(-8 23 32)" />
          {lift(f => <rect x="20" y="10" width="34" height="46" rx="8" fill={f} />)}
          <rect x="30" y="6" width="14" height="8" rx="4" fill={gold} stroke="#fff" strokeWidth="2" />
          <path d="M26 24l3 3 5-5M26 36l3 3 5-5" fill="none" stroke={c} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="38" y="23" width="10" height="3" rx="1.5" fill={c} opacity="0.4" />
          <rect x="38" y="35" width="10" height="3" rx="1.5" fill={c} opacity="0.4" />
          <rect x="26" y="46" width="22" height="3" rx="1.5" fill={c} opacity="0.2" />
        </>);
      // أهلاً: فقاعة «Hi» وشرارة
      case "hello":
        return (<>
          <rect x="30" y="8" width="26" height="16" rx="7" fill={soft} />
          {lift(f => <path d="M16 22h26a10 10 0 0 1 10 10v6a10 10 0 0 1-10 10H26l-8 6v-6.3A10 10 0 0 1 6 38v-6a10 10 0 0 1 10-10Z" fill={f} />)}
          <text x="29" y="41" textAnchor="middle" fontSize="15" fontWeight="900" fill={c} fontFamily={FONT}>Hi!</text>
          <path d="M53 40l1.6 3.6 3.6 1.6-3.6 1.6L53 50.4l-1.6-3.6-3.6-1.6 3.6-1.6Z" fill={gold} />
        </>);
      // مسار القواعد: طريق متعرّج بمحطات وعلم
      case "path":
        return (<>
          <path d="M12 54c14 0 22-6 18-14s-16-8-12-18 18-8 26-12" fill="none" stroke={soft} strokeWidth="7" strokeLinecap="round" />
          {lift(f => <circle cx="12" cy="54" r="6" fill={f} />)}
          {lift(f => <circle cx="26" cy="31" r="6" fill={f} />)}
          <circle cx="12" cy="54" r="2.5" fill={c} />
          <circle cx="26" cy="31" r="2.5" fill={c} />
          <path d="M46 6v22" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M47 6h11l-3 5 3 5H47Z" fill={gold} stroke={goldDark} strokeWidth="1.2" strokeLinejoin="round" />
        </>);
      // ابدأ من حيث وقفت: زر تشغيل وعلامة
      case "start":
        return (<>
          <circle cx="32" cy="34" r="24" fill={soft} />
          {lift(f => <circle cx="32" cy="34" r="17" fill={f} />)}
          <path d="M28 26l11 8-11 8Z" fill={c} />
          <path d="M46 4h10v18l-5-4-5 4Z" fill={gold} stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
        </>);
      // القلوب: قلب أبيض وساعة استعادة
      case "heart":
        return (<>
          <circle cx="12" cy="12" r="3" fill={soft} /><circle cx="54" cy="10" r="2.2" fill={soft} />
          {lift(f => <path d="M32 54S10 41 10 26c0-7 5-12 11.5-12 4.5 0 8.3 2.6 10.5 6.4C34.2 16.6 38 14 42.5 14 49 14 54 19 54 26c0 15-22 28-22 28Z" fill={f} />)}
          <path d="M20 26c0-3.5 2.4-6 5.5-6" fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" opacity="0.35" />
          <circle cx="49" cy="47" r="8.5" fill={gold} stroke="#fff" strokeWidth="2" />
          <path d="M49 42.5V47l3 2" fill="none" stroke="#92400E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </>);
      // النقاط والسلسلة: شعلة وبرق
      case "streak":
        return (<>
          <path d="M50 6l-8 14h7l-5 13 12-17h-7l5-10Z" fill={gold} stroke={goldDark} strokeWidth="1.3" strokeLinejoin="round" />
          {lift(f => <path d="M30 56c-11 0-18-7-18-16 0-10 8-14 9-24 5 3 9 8 9 14 2-2 3-5 3-8 7 5 13 11 13 19 0 9-7 15-16 15Z" fill={f} />)}
          <path d="M30 50c-4.5 0-7.5-3-7.5-7 0-4.5 4-6.5 5-11 3 2.5 5.5 5 5.5 8.5 1-1 1.8-2.4 2-4 2.8 2.4 4.5 5 4.5 7.6 0 3.6-3.4 5.9-9.5 5.9Z" fill={c} opacity="0.85" />
        </>);
      // تقدّمي: أعمدة صاعدة وسهم
      case "progress":
        return (<>
          <rect x="7" y="38" width="12" height="18" rx="4" fill={soft} />
          <rect x="23" y="28" width="12" height="28" rx="4" fill={soft} />
          {lift(f => <rect x="39" y="18" width="14" height="38" rx="4.5" fill={f} />)}
          <rect x="43" y="26" width="6" height="3" rx="1.5" fill={c} opacity="0.6" />
          <path d="M8 26L24 14l8 6L50 6" fill="none" stroke={gold} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M44 5h7v7" fill="none" stroke={gold} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </>);
      // المزيد: أربعة مربّعات، أحدها ذهبي (Pro)
      case "more":
        return (<>
          <rect x="8" y="8" width="20" height="20" rx="6" fill={soft} />
          <rect x="36" y="36" width="20" height="20" rx="6" fill={soft} />
          {lift(f => <rect x="8" y="36" width="20" height="20" rx="6" fill={f} />)}
          <circle cx="18" cy="46" r="4" fill={c} opacity="0.7" />
          <rect x="36" y="8" width="20" height="20" rx="6" fill={gold} stroke="#fff" strokeWidth="2" />
          <path d="M40 23l1.5-9 4.5 4 4.5-4 1.5 9Z" fill="#92400E" opacity="0.8" />
        </>);
      // الكلمات: كتاب مفتوح عليه Aa
      case "words":
        return (<>
          <path d="M8 14c8-2 16-1 24 4v36c-8-5-16-6-24-4Z" fill={soft} />
          {lift(f => <path d="M32 18c8-5 16-6 24-4v36c-8-2-16-1-24 4Z" fill={f} />)}
          <text x="44" y="40" textAnchor="middle" fontSize="15" fontWeight="900" fill={c} fontFamily={FONT}>Aa</text>
          <path d="M20 8l1.5 3.4L25 13l-3.5 1.6L20 18l-1.5-3.4L15 13l3.5-1.6Z" fill={gold} />
        </>);
      // اختبار المستوى: قبّعة تخرّج
      case "level":
        return (<>
          <path d="M18 34v10c0 4 6.5 8 14 8s14-4 14-8V34" fill={soft} />
          {lift(f => <path d="M32 12L4 25l28 13 28-13Z" fill={f} />)}
          <path d="M32 25l-16 4" stroke={c} strokeWidth="2" strokeLinecap="round" opacity="0.25" />
          <path d="M54 27v14" stroke={gold} strokeWidth="3" strokeLinecap="round" />
          <circle cx="54" cy="44" r="4" fill={gold} stroke="#fff" strokeWidth="1.6" />
        </>);
      // جاهز: صاروخ
      case "ready":
        return (<>
          <path d="M18 46c-6 2-9 8-9 12 4 0 10-3 12-9Z" fill={gold} stroke={goldDark} strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M22 34l-9 2 6-10 9-1M30 42l-2 9 10-6 1-9" fill={soft} />
          {lift(f => <path d="M56 8c-14 0-26 8-32 24l8 8c16-6 24-18 24-32Z" fill={f} />)}
          <circle cx="42" cy="22" r="5" fill={c} opacity="0.85" />
          <circle cx="42" cy="22" r="2" fill="#fff" />
        </>);
    }
  })();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" style={style} aria-hidden="true">{body}</svg>
  );
}

/** الرسمة داخل مربّع متدرّج (نفس شكل مربّعات القواعد) */
export function FeatureTile({ name, size = 40, color = "#16B6C6", dark = "#0E8A96", radius }: {
  name: FeatureName; size?: number; color?: string; dark?: string; radius?: number;
}) {
  return (
    <span style={{
      width: size, height: size, borderRadius: radius ?? Math.round(size * 0.3), flexShrink: 0,
      display: "inline-flex", alignItems: "center", justifyContent: "center",
      background: `linear-gradient(150deg, ${color}, ${dark})`, boxShadow: `0 ${Math.max(2, Math.round(size / 16))}px 0 ${dark}`,
    }}>
      <FeatureIcon name={name} size={Math.round(size * 0.82)} ink={dark} />
    </span>
  );
}

/** ألوان جاهزة للمزايا */
export const FEATURE_COLORS = {
  teal: ["#16B6C6", "#0E8A96"],
  purple: ["#8B5CF6", "#6D3FD6"],
  gold: ["#F5A524", "#C97A06"],
  green: ["#22C55E", "#15994A"],
  rose: ["#F43F5E", "#C81E45"],
  orange: ["#F97316", "#C2410C"],
  blue: ["#3B82F6", "#2563EB"],
} as const;
