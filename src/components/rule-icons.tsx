// ════════════════════════════════════════════════════════════════
//  أيقونات القواعد — رسومات SVG مخصّصة بدل الإيموجي
//  تُرسم بالأبيض فوق مربّع القاعدة الملوّن (مع ظلّ داخلي يعطي عمقاً)،
//  ولون النص/التفاصيل = اللون الغامق للمربّع نفسه فتبقى متناسقة دائماً.
// ════════════════════════════════════════════════════════════════

const FONT = "'Outfit', 'Nunito', system-ui, sans-serif";

export function RuleIcon({ id, size = 40, ink = "#0E8A96", locked = false }: {
  id: string; size?: number; ink?: string; locked?: boolean;
}) {
  const c = locked ? "#94A3B8" : ink;           // لون التفاصيل
  const sh = "rgba(0,0,0,0.16)";                // ظلّ تحت العناصر البيضاء
  const soft = "rgba(255,255,255,0.62)";        // عناصر خلفية
  const gold = locked ? "#E2E8F0" : "#FDE68A";
  const body = (() => {
    switch (id) {
      // فعل الكينونة: فقاعة «is» أمام فقاعتي «am» و«are»
      case "verb-to-be":
        return (
          <>
            <rect x="5" y="9" width="25" height="17" rx="7" fill={soft} />
            <text x="17.5" y="21.5" textAnchor="middle" fontSize="10" fontWeight="900" fill={c} fontFamily={FONT} opacity="0.8">am</text>
            <rect x="34" y="11" width="25" height="17" rx="7" fill={soft} />
            <text x="46.5" y="23.5" textAnchor="middle" fontSize="10" fontWeight="900" fill={c} fontFamily={FONT} opacity="0.8">are</text>
            <path d="M18 31h28a9 9 0 0 1 9 9v6a9 9 0 0 1-9 9H27l-7 5v-5.4A9 9 0 0 1 9 46v-6a9 9 0 0 1 9-9Z" fill={sh} transform="translate(0 3)" />
            <path d="M18 31h28a9 9 0 0 1 9 9v6a9 9 0 0 1-9 9H27l-7 5v-5.4A9 9 0 0 1 9 46v-6a9 9 0 0 1 9-9Z" fill="#fff" />
            <text x="32" y="49" textAnchor="middle" fontSize="17" fontWeight="900" fill={c} fontFamily={FONT}>is</text>
          </>
        );
      // الضمائر: شخص في المقدّمة وشخصان خلفه (أنا / هو / هم)
      case "pronouns":
        return (
          <>
            <circle cx="16" cy="22" r="6.5" fill={soft} />
            <path d="M4.5 44c0-8 5-12.5 11.5-12.5S27.5 36 27.5 44Z" fill={soft} />
            <circle cx="48" cy="22" r="6.5" fill={soft} />
            <path d="M36.5 44c0-8 5-12.5 11.5-12.5S59.5 36 59.5 44Z" fill={soft} />
            <g transform="translate(0 3)" fill={sh}>
              <circle cx="32" cy="24" r="9.5" />
              <path d="M15 56c0-11.5 7.5-18 17-18s17 6.5 17 18Z" />
            </g>
            <circle cx="32" cy="24" r="9.5" fill="#fff" />
            <path d="M15 56c0-11.5 7.5-18 17-18s17 6.5 17 18Z" fill="#fff" />
            <circle cx="47" cy="47" r="7.5" fill={gold} stroke="#fff" strokeWidth="2" />
            <text x="47" y="50.6" textAnchor="middle" fontSize="9.5" fontWeight="900" fill={locked ? "#94A3B8" : "#92400E"} fontFamily={FONT}>I</text>
          </>
        );
      // أداة النكرة: بطاقتا «a» و«an»
      case "articles":
        return (
          <>
            <rect x="6" y="12" width="26" height="32" rx="8" fill={soft} transform="rotate(-8 19 28)" />
            <text x="18" y="34" textAnchor="middle" fontSize="17" fontWeight="900" fill={c} fontFamily={FONT} transform="rotate(-8 19 28)" opacity="0.8">a</text>
            <rect x="24" y="17" width="34" height="36" rx="9" fill={sh} transform="translate(0 3)" />
            <rect x="24" y="17" width="34" height="36" rx="9" fill="#fff" />
            <text x="41" y="42" textAnchor="middle" fontSize="19" fontWeight="900" fill={c} fontFamily={FONT}>an</text>
          </>
        );
      // المضارع البسيط: ساعة مع سهم دائري (عادة متكرّرة)
      case "present-simple":
        return (
          <>
            <path d="M51 21a22 22 0 1 0 4 15" fill="none" stroke={soft} strokeWidth="4.5" strokeLinecap="round" />
            <path d="M47 12l6 9-10.5 1.5Z" fill={soft} />
            <circle cx="32" cy="35" r="15" fill={sh} transform="translate(0 3)" />
            <circle cx="32" cy="35" r="15" fill="#fff" />
            <path d="M32 26v9.5l6.5 4" fill="none" stroke={c} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="32" cy="35.5" r="2.2" fill={c} />
          </>
        );
      // إضافة s: شخص + شارة «+s»
      case "third-person-s":
        return (
          <>
            <g transform="translate(0 3)" fill={sh}>
              <circle cx="24" cy="23" r="9" />
              <path d="M8 54c0-11 7-17 16-17s16 6 16 17Z" />
            </g>
            <circle cx="24" cy="23" r="9" fill="#fff" />
            <path d="M8 54c0-11 7-17 16-17s16 6 16 17Z" fill="#fff" />
            <circle cx="46" cy="22" r="12" fill={gold} stroke="#fff" strokeWidth="2.5" />
            <text x="46" y="27.5" textAnchor="middle" fontSize="14" fontWeight="900" fill={locked ? "#94A3B8" : "#92400E"} fontFamily={FONT}>+s</text>
          </>
        );
      // صفات الملكية: بطاقة اسم معلّقة «my»
      case "possessives":
        return (
          <>
            <path d="M32 6v9" stroke={soft} strokeWidth="3" strokeLinecap="round" />
            <path d="M14 22a6 6 0 0 1 6-6h24a6 6 0 0 1 6 6v24a12 12 0 0 1-12 12H26a12 12 0 0 1-12-12Z" fill={sh} transform="translate(0 3)" />
            <path d="M14 22a6 6 0 0 1 6-6h24a6 6 0 0 1 6 6v24a12 12 0 0 1-12 12H26a12 12 0 0 1-12-12Z" fill="#fff" />
            <circle cx="32" cy="23" r="3.2" fill={c} opacity="0.35" />
            <text x="32" y="46" textAnchor="middle" fontSize="16" fontWeight="900" fill={c} fontFamily={FONT}>my</text>
          </>
        );
      // جمع الأسماء: بطاقات مكدّسة والأمامية عليها «s»
      case "plurals":
        return (
          <>
            <rect x="8" y="10" width="28" height="34" rx="7" fill={soft} transform="rotate(-10 22 27)" />
            <rect x="16" y="12" width="28" height="34" rx="7" fill={soft} transform="rotate(-3 30 29)" />
            <rect x="26" y="16" width="30" height="38" rx="8" fill={sh} transform="translate(0 3)" />
            <rect x="26" y="16" width="30" height="38" rx="8" fill="#fff" />
            <text x="41" y="42" textAnchor="middle" fontSize="20" fontWeight="900" fill={c} fontFamily={FONT}>s</text>
          </>
        );
      // أسماء الإشارة: «this» قريبة واضحة و«that» بعيدة باهتة
      case "demonstratives":
        return (
          <>
            <rect x="34" y="8" width="24" height="15" rx="6" fill={soft} />
            <text x="46" y="19" textAnchor="middle" fontSize="8.5" fontWeight="900" fill={c} fontFamily={FONT} opacity="0.75">that</text>
            <rect x="6" y="28" width="38" height="24" rx="8" fill={sh} transform="translate(0 3)" />
            <rect x="6" y="28" width="38" height="24" rx="8" fill="#fff" />
            <text x="25" y="45" textAnchor="middle" fontSize="13" fontWeight="900" fill={c} fontFamily={FONT}>this</text>
            <path d="M47 44l9-9m0 0h-7m7 0v7" fill="none" stroke={gold} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      // there is / there are: دبّوس مكان فوق أرض، وبطاقة «is» صغيرة
      case "there-is":
        return (
          <>
            <ellipse cx="30" cy="54" rx="18" ry="4.5" fill={soft} />
            <path d="M30 8c-9.4 0-16 7-16 15.6C14 35 30 50 30 50s16-15 16-26.4C46 15 39.4 8 30 8Z" fill={sh} transform="translate(0 3)" />
            <path d="M30 8c-9.4 0-16 7-16 15.6C14 35 30 50 30 50s16-15 16-26.4C46 15 39.4 8 30 8Z" fill="#fff" />
            <circle cx="30" cy="23.5" r="6" fill={c} />
            <rect x="40" y="34" width="20" height="14" rx="5" fill={gold} stroke="#fff" strokeWidth="2" />
            <text x="50" y="44.5" textAnchor="middle" fontSize="9" fontWeight="900" fill={locked ? "#94A3B8" : "#92400E"} fontFamily={FONT}>is</text>
          </>
        );
      // can / can't: ذراع قوية مع بطاقة «can»
      case "can":
        return (
          <>
            <circle cx="18" cy="20" r="9" fill={soft} />
            <path d="M14 44c0-9 4.5-14 10-14h4.5c3 0 5.5 2.2 5.5 5.2v1.3c3.6-2.4 9-1.6 11 2.6 2.2 4.6-.6 9.9-5.8 10.9H18a4 4 0 0 1-4-4Z" fill={sh} transform="translate(0 3)" />
            <path d="M14 44c0-9 4.5-14 10-14h4.5c3 0 5.5 2.2 5.5 5.2v1.3c3.6-2.4 9-1.6 11 2.6 2.2 4.6-.6 9.9-5.8 10.9H18a4 4 0 0 1-4-4Z" fill="#fff" />
            <rect x="34" y="8" width="26" height="16" rx="6" fill={gold} stroke="#fff" strokeWidth="2" />
            <text x="47" y="20" textAnchor="middle" fontSize="10" fontWeight="900" fill={locked ? "#94A3B8" : "#92400E"} fontFamily={FONT}>can</text>
          </>
        );
      // حروف المكان: صندوق وكرة فوقه
      case "prepositions-place":
        return (
          <>
            <circle cx="40" cy="16" r="7" fill={gold} stroke="#fff" strokeWidth="2" />
            <rect x="10" y="26" width="40" height="28" rx="6" fill={sh} transform="translate(0 3)" />
            <rect x="10" y="26" width="40" height="28" rx="6" fill="#fff" />
            <path d="M10 34h40" stroke={c} strokeWidth="2.5" opacity="0.35" />
            <text x="30" y="49" textAnchor="middle" fontSize="11" fontWeight="900" fill={c} fontFamily={FONT}>on</text>
          </>
        );
      // أدوات السؤال: فقاعة كلام فيها علامة سؤال
      case "question-words":
        return (
          <>
            <rect x="34" y="8" width="24" height="15" rx="6" fill={soft} />
            <text x="46" y="19" textAnchor="middle" fontSize="8" fontWeight="900" fill={c} fontFamily={FONT} opacity="0.75">who</text>
            <path d="M18 26h24a9 9 0 0 1 9 9v8a9 9 0 0 1-9 9H27l-7 5v-5.2A9 9 0 0 1 9 43v-8a9 9 0 0 1 9-9Z" fill={sh} transform="translate(0 3)" />
            <path d="M18 26h24a9 9 0 0 1 9 9v8a9 9 0 0 1-9 9H27l-7 5v-5.2A9 9 0 0 1 9 43v-8a9 9 0 0 1 9-9Z" fill="#fff" />
            <text x="30" y="46" textAnchor="middle" fontSize="18" fontWeight="900" fill={c} fontFamily={FONT}>?</text>
          </>
        );
      // الاختبار الشامل: نجمة داخل دائرة
      default:
        return (
          <>
            <circle cx="32" cy="32" r="20" fill={sh} transform="translate(0 3)" />
            <circle cx="32" cy="32" r="20" fill="#fff" />
            <path d="m32 20 3.6 7.6 8.3 1-6.1 5.7 1.6 8.2L32 38.4l-7.4 4.1 1.6-8.2-6.1-5.7 8.3-1Z" fill={c} />
          </>
        );
    }
  })();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" style={{ display: "block", opacity: locked ? 0.85 : 1 }}>
      {body}
    </svg>
  );
}
