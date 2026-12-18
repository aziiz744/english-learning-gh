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
  | "hello" | "path" | "start" | "heart" | "streak" | "progress" | "more" | "ready" | "words" | "level"
  | "things" | "ear" | "hunt" | "book" | "warn" | "practice" | "crown" | "users" | "pencil" | "pin" | "flag"
  | "trash" | "cloud" | "video" | "home" | "mail" | "speaker" | "sun" | "moon" | "male" | "female" | "star"
  | "online" | "check" | "cross" | "lock";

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
      // الأشياء والناس: بيت وصندوق
      case "things":
        return (<>
          <rect x="34" y="30" width="24" height="24" rx="5" fill={soft} />
          <path d="M34 38h24M46 30v8" stroke={c} strokeWidth="2" opacity="0.25" />
          {lift(f => <path d="M8 30L24 16l16 14v24H8Z" fill={f} />)}
          <rect x="19" y="40" width="10" height="14" rx="2.5" fill={c} opacity="0.75" />
          <circle cx="24" cy="29" r="3" fill={gold} />
        </>);
      // الصوت: أذن وموجات
      case "ear":
        return (<>
          <path d="M46 20a10 10 0 0 1 0 18M51 14a17 17 0 0 1 0 30" fill="none" stroke={gold} strokeWidth="3.5" strokeLinecap="round" />
          {lift(f => <path d="M28 8c-10 0-17 7.5-17 17 0 6 3 9 5 12 2.5 3.5 1 6 3 10 2 3.5 5.5 5 9 5 6 0 9-4 9-8 0-5 6-7 6-19C43 15 36 8 28 8Z" fill={f} />)}
          <path d="M22 26a6.5 6.5 0 0 1 13 0c0 4-3.5 5-4.5 8" fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        </>);
      // اصطد الخطأ: عدسة مكبّرة عليها ×
      case "hunt":
        return (<>
          <path d="M40 40l14 14" stroke={soft} strokeWidth="8" strokeLinecap="round" />
          {lift(f => <circle cx="27" cy="27" r="18" fill={f} />)}
          <circle cx="27" cy="27" r="12" fill="none" stroke={c} strokeWidth="2.5" opacity="0.2" />
          <path d="M21 21l12 12M33 21L21 33" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
          <path d="M44 44l10 10" stroke={gold} strokeWidth="6" strokeLinecap="round" />
        </>);
      // الشرح: كتاب مغلق بعلامة
      case "book":
        return (<>
          <rect x="18" y="8" width="34" height="46" rx="6" fill={soft} transform="rotate(6 35 31)" />
          {lift(f => <path d="M12 12a6 6 0 0 1 6-6h30v46H18a6 6 0 0 0-6 6Z" fill={f} />)}
          <path d="M12 58a6 6 0 0 1 6-6h30v6Z" fill={soft} />
          <rect x="20" y="16" width="20" height="3.5" rx="1.75" fill={c} opacity="0.7" />
          <rect x="20" y="24" width="14" height="3.5" rx="1.75" fill={c} opacity="0.4" />
          <path d="M38 6v16l4-3 4 3V6Z" fill={gold} />
        </>);
      // تنبيه: مثلث بعلامة تعجّب
      case "warn":
        return (<>
          {lift(f => <path d="M28.5 9a4 4 0 0 1 7 0l22 39a4 4 0 0 1-3.5 6H10a4 4 0 0 1-3.5-6Z" fill={f} />)}
          <rect x="29.5" y="22" width="5" height="17" rx="2.5" fill={c} />
          <circle cx="32" cy="45.5" r="3" fill={c} />
        </>);
      // تدريب: دمبل
      case "practice":
        return (<>
          <rect x="22" y="28" width="20" height="8" rx="3" fill={soft} />
          {lift(f => <rect x="10" y="16" width="12" height="32" rx="5" fill={f} />)}
          {lift(f => <rect x="42" y="16" width="12" height="32" rx="5" fill={f} />)}
          <rect x="4" y="24" width="7" height="16" rx="3" fill={gold} />
          <rect x="53" y="24" width="7" height="16" rx="3" fill={gold} />
        </>);
      // Pro: تاج
      case "crown":
        return (<>
          {lift(f => <path d="M8 22l12 10 12-16 12 16 12-10-5 26H13Z" fill={f} />)}
          <rect x="13" y="50" width="38" height="6" rx="3" fill={gold} />
          <circle cx="8" cy="20" r="4" fill={gold} /><circle cx="32" cy="13" r="4.5" fill={gold} /><circle cx="56" cy="20" r="4" fill={gold} />
          <circle cx="32" cy="38" r="4" fill={c} opacity="0.6" />
        </>);
      // المستخدمون
      case "users":
        return (<>
          <circle cx="45" cy="20" r="8" fill={soft} />
          <path d="M31 46c0-9 6-14 14-14s14 5 14 14Z" fill={soft} />
          {lift(f => <circle cx="24" cy="22" r="10" fill={f} />)}
          {lift(f => <path d="M6 54c0-12 8-18 18-18s18 6 18 18Z" fill={f} />)}
        </>);
      // كتابة: قلم
      case "pencil":
        return (<>
          <rect x="8" y="50" width="36" height="5" rx="2.5" fill={soft} />
          {lift(f => <path d="M42 8l14 14-26 26H16V34Z" fill={f} />)}
          <path d="M16 48V38l10 10Z" fill={c} opacity="0.6" />
          <path d="M38 12l14 14" stroke={gold} strokeWidth="5" />
        </>);
      // الموقع: دبّوس
      case "pin":
        return (<>
          <ellipse cx="32" cy="54" rx="14" ry="4.5" fill={soft} />
          {lift(f => <path d="M32 6a17 17 0 0 0-17 17c0 13 17 30 17 30s17-17 17-30A17 17 0 0 0 32 6Z" fill={f} />)}
          <circle cx="32" cy="23" r="7" fill={gold} />
        </>);
      // خط النهاية: علم
      case "flag":
        return (<>
          <path d="M14 6v52" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
          {lift(f => <path d="M17 9h34l-7 11 7 11H17Z" fill={f} />)}
          <path d="M24 9h7v7h-7ZM38 9h7v7h-7ZM31 16h7v8h-7ZM24 24h7v7h-7ZM38 24h6l1.5 4-1.5 3h-6Z" fill={c} opacity="0.7" />
        </>);
      // حذف: سلّة
      case "trash":
        return (<>
          <rect x="10" y="12" width="44" height="7" rx="3.5" fill={soft} />
          <rect x="25" y="6" width="14" height="7" rx="3" fill={soft} />
          {lift(f => <path d="M14 22h36l-3 32a4 4 0 0 1-4 4H21a4 4 0 0 1-4-4Z" fill={f} />)}
          <path d="M26 30v20M38 30v20" stroke={c} strokeWidth="3" strokeLinecap="round" opacity="0.55" />
        </>);
      // حفظ في الحساب: سحابة بعلامة صح
      case "cloud":
        return (<>
          {lift(f => <path d="M19 48a12 12 0 0 1-1.5-23.9A15 15 0 0 1 46 22a11 11 0 0 1 1 26Z" fill={f} />)}
          <path d="M24 35l6 6 11-12" fill="none" stroke={c} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="52" cy="12" r="4" fill={gold} />
        </>);
      // إعلان: شاشة بزر تشغيل
      case "video":
        return (<>
          <path d="M24 56h16M32 48v8" stroke={soft} strokeWidth="5" strokeLinecap="round" />
          {lift(f => <rect x="6" y="10" width="52" height="38" rx="9" fill={f} />)}
          <path d="M27 21l13 8-13 8Z" fill={c} />
          <circle cx="50" cy="18" r="3.5" fill="#EF4444" />
        </>);
      // الرئيسية: بيت
      case "home":
        return (<>
          {lift(f => <path d="M8 30L32 9l24 21v22a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5Z" fill={f} />)}
          <rect x="25" y="38" width="14" height="19" rx="3" fill={c} opacity="0.75" />
          <rect x="42" y="12" width="7" height="12" rx="2" fill={gold} />
        </>);
      // البريد: ظرف
      case "mail":
        return (<>
          {lift(f => <rect x="6" y="14" width="52" height="36" rx="8" fill={f} />)}
          <path d="M9 18l23 18 23-18" fill="none" stroke={c} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
          <circle cx="52" cy="14" r="6" fill={gold} stroke="#fff" strokeWidth="2" />
        </>);
      // الاستماع: سمّاعة وموجات
      case "speaker":
        return (<>
          <path d="M44 24a10 10 0 0 1 0 16M50 18a18 18 0 0 1 0 28" fill="none" stroke={soft} strokeWidth="4.5" strokeLinecap="round" />
          {lift(f => <path d="M10 25h9l13-11v36L19 39h-9a3 3 0 0 1-3-3V28a3 3 0 0 1 3-3Z" fill={f} />)}
        </>);
      // صباح: شمس
      case "sun":
        return (<>
          <path d="M32 4v8M32 52v8M4 32h8M52 32h8M12 12l6 6M46 46l6 6M52 12l-6 6M12 52l6-6" stroke={gold} strokeWidth="4" strokeLinecap="round" />
          {lift(f => <circle cx="32" cy="32" r="14" fill={f} />)}
        </>);
      // مساء: هلال ونجمة
      case "moon":
        return (<>
          <path d="M50 10l1.8 4 4 1.8-4 1.8-1.8 4-1.8-4-4-1.8 4-1.8Z" fill={gold} />
          {lift(f => <path d="M38 8a24 24 0 1 0 18 34A20 20 0 0 1 38 8Z" fill={f} />)}
        </>);
      // ذكر / أنثى: صورة رمزية
      case "male":
      case "female":
        return (<>
          {lift(f => <circle cx="32" cy="24" r="13" fill={f} />)}
          {lift(f => <path d="M10 58c0-13 10-20 22-20s22 7 22 20Z" fill={f} />)}
          {name === "male"
            ? <path d="M19 21c2-9 9-12 13-12s11 3 13 12c-4-3-9-4-13-4s-9 1-13 4Z" fill={c} opacity="0.75" />
            : <path d="M18 30c-2-14 5-21 14-21s16 7 14 21c-1-6-4-11-6-12-3 3-9 4-16 3-3 2-5 5-6 9Z" fill={c} opacity="0.75" />}
        </>);
      // نجمة
      case "star":
        return (<>{lift(f => <path d="M32 6l7.6 15.5 17 2.5-12.3 12 2.9 17L32 45l-15.2 8 2.9-17-12.3-12 17-2.5Z" fill={f} />)}
          <circle cx="32" cy="32" r="5" fill={gold} /></>);
      // متّصل الآن: نقطة نابضة
      case "online":
        return (<>
          <circle cx="32" cy="32" r="24" fill={soft} opacity="0.6" />
          <circle cx="32" cy="32" r="17" fill={soft} />
          {lift(f => <circle cx="32" cy="32" r="10" fill={f} />)}
          <circle cx="32" cy="32" r="5" fill="#22C55E" />
        </>);
      // صح / خطأ (للجداول)
      case "check":
        return (<>{lift(f => <circle cx="32" cy="32" r="22" fill={f} />)}
          <path d="M22 32.5l7 7 13-14" fill="none" stroke={c} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></>);
      case "cross":
        return (<>{lift(f => <circle cx="32" cy="32" r="22" fill={f} />)}
          <path d="M24 24l16 16M40 24L24 40" stroke={c} strokeWidth="5" strokeLinecap="round" /></>);
      case "lock":
        return (<>
          <path d="M21 28v-7a11 11 0 0 1 22 0v7" fill="none" stroke="#fff" strokeWidth="6" />
          {lift(f => <rect x="12" y="27" width="40" height="30" rx="8" fill={f} />)}
          <circle cx="32" cy="40" r="4.5" fill={c} /><rect x="30" y="42" width="4" height="8" rx="2" fill={c} />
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
