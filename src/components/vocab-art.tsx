import type { ReactNode, CSSProperties } from "react";

// ════════════════════════════════════════════════════════════════
//  رسومات الكلمات — أسلوب «ملصق» خاص بـ Owlio
//  • الشي بلونه الحقيقي، وحوله حدّ أبيض (كأنه ملصق) يبرزه فوق الخلفية
//  • خلفية فاتحة لونها حسب الفئة (أكل · حيوانات · ناس · أماكن…) — تساعد الذاكرة
//  • ظل تحت كل شي، ولمسة ذهبية صغيرة (هوية Owlio)
//  • كل رسمة لشي واحد دائماً — حتى لو الجواب جمع (ما نكشف الجواب)
// ════════════════════════════════════════════════════════════════

export type ArtCat = "vehicle" | "food" | "nature" | "thing" | "study" | "place" | "people" | "action";
const CAT: Record<ArtCat, [string, string]> = {          // [خلفية، ظل]
  vehicle: ["#E1F5EE", "#9FE1CB"],
  food: ["#FAECE7", "#F5C4B3"],
  nature: ["#EAF3DE", "#C0DD97"],
  thing: ["#EEEDFE", "#CECBF6"],
  study: ["#E6F1FB", "#B5D4F4"],
  place: ["#FAEEDA", "#FAC775"],
  people: ["#FBEAF0", "#F4C0D1"],
  action: ["#E4F4F7", "#A8DCE6"],
};

// ── ألوان ثابتة ──
const C = {
  red: "#E24B4A", redD: "#A32D2D", redL: "#F7C1C1",
  blue: "#378ADD", blueD: "#185FA5", blueL: "#B5D4F4", blueXL: "#E6F1FB",
  green: "#639922", greenD: "#3B6D11", greenL: "#97C459",
  orange: "#EF9F27", orangeD: "#BA7517", yellow: "#FAC775", yellowL: "#FAEEDA",
  purple: "#7F77DD", purpleD: "#534AB7", purpleL: "#AFA9EC",
  pink: "#D4537E", pinkL: "#F4C0D1", coral: "#D85A30",
  brown: "#854F0B", brownD: "#633806", brownL: "#C9935A",
  skin: "#F5C4B3", skinD: "#E8A48C", dark: "#2C2C2C", gray: "#878787", grayL: "#D1D1D1", grayXL: "#EFEFEF",
  teal: "#1D9E75", tealD: "#0F6E56", tealL: "#9FE1CB", white: "#fff",
};
const GOLD = C.orange;

/** مجموعة «ملصق»: حدّ أبيض حول كل شكل بداخلها */
const S = ({ children, w = 4 }: { children: ReactNode; w?: number }) => (
  <g stroke="#fff" strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" style={{ paintOrder: "stroke" } as CSSProperties}>{children}</g>
);
const eyes = (y = 28, dx = 3.5, cx = 30) => (<><circle cx={cx - dx} cy={y} r="1.3" fill={C.dark} /><circle cx={cx + dx} cy={y} r="1.3" fill={C.dark} /></>);
const smile = (y = 31.8, cx = 30) => <path d={`M${cx - 2.5} ${y}c1.4 1.2 3.6 1.2 5 0`} stroke="#993C1D" strokeWidth="1.3" strokeLinecap="round" fill="none" />;

// ═════════ الناس: نصف جسم + رأس + إكسسوار ═════════
type Hair = "short" | "long" | "none" | "curly" | "bald";
function person(o: { shirt: string; hair?: Hair; hairColor?: string; skin?: string; hat?: ReactNode; extra?: ReactNode; front?: ReactNode; collar?: string; beard?: boolean; scarf?: string; ghutra?: boolean }) {
  const skin = o.skin ?? C.skin, hc = o.hairColor ?? "#444444";
  const covered = o.scarf || o.ghutra;
  return (
    <>
      <S>
        {o.hair === "long" && !covered && <path d="M19 26c0-7 5-11.5 11-11.5S41 19 41 26v13c-2.4 1.2-4.6 1.2-7 0V29H26v10c-2.4 1.2-4.6 1.2-7 0Z" fill={hc} />}
        {o.scarf && <path d="M18.5 29c0-8 5-13.5 11.5-13.5S41.5 21 41.5 29v5c0 3.5-2.5 6.5-6 7.5h-11c-3.5-1-6-4-6-7.5Z" fill={o.scarf} />}
        {o.ghutra && <path d="M18 30c0-9 5.2-14.5 12-14.5S42 21 42 30l1.5 10.5c-3 1.5-6 1.5-8.5 0H25c-2.5 1.5-5.5 1.5-8.5 0Z" fill="#fff" />}
        <path d="M15 50c0-8.5 6.7-13 15-13s15 4.5 15 13Z" fill={o.shirt} />
        {covered ? <ellipse cx="30" cy="28.5" rx="7.6" ry="8.6" fill={skin} /> : <circle cx="30" cy="27" r="9.5" fill={skin} />}
      </S>
      {o.collar && <path d="M26.5 37.4 30 43l3.5-5.6" fill={o.collar} />}
      {o.ghutra && <>
        <path d="M21.5 33c-1.4 3-2.2 6-2.6 8.6M38.5 33c1.4 3 2.2 6 2.6 8.6" stroke={C.grayL} strokeWidth="1.2" strokeLinecap="round" fill="none" />
        <path d="M20.2 20.6c2.4-1.6 5.8-2.4 9.8-2.4s7.4.8 9.8 2.4" stroke={C.dark} strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <path d="M20.8 23.2c2.3-1.4 5.5-2.1 9.2-2.1s6.9.7 9.2 2.1" stroke={C.dark} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </>}
      {!covered && o.hair === "short" && <path d="M20.5 24.5c1-6 5-8.5 9.5-8.5s8.5 2.5 9.5 8.5c-3-2.4-6-2.6-9.5-2.6s-6.5.2-9.5 2.6Z" fill={hc} />}
      {!covered && o.hair === "long" && <path d="M20.5 25c1-6 5-9 9.5-9s8.5 3 9.5 9c-2-3-5-4.6-9.5-4.6S22.5 22 20.5 25Z" fill={hc} />}
      {!covered && o.hair === "curly" && <path d="M20 25c-1-5 2-9.5 6-9.5 1-1.5 6-1.5 8 0 4 0 7 4.5 6 9.5-1.5-2-3-2-4.5-1-1.5-2-3.5-2-5.5-.6-2-1.4-4-1.4-5.5.6-1.5-1-3-1-4.5 1Z" fill={hc} />}
      {o.beard && <path d="M22.5 29.5c.5 5 3.5 8 7.5 8s7-3 7.5-8c-1.5 1.5-3 2.2-4 2.2-1-1-2.2-1.4-3.5-1.4s-2.5.4-3.5 1.4c-1 0-2.5-.7-4-2.2Z" fill={hc} />}
      {covered ? eyes(28.2, 3.2) : eyes()}
      {o.beard ? <path d="M28 33.2c1.2.8 2.8.8 4 0" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" fill="none" /> : smile(covered ? 32 : 31.8)}
      {o.hat}
      {o.extra}
      {o.front}
    </>
  );
}

// ═════════ الرسومات ═════════
type Draw = () => ReactNode;
interface Art { cat: ArtCat; draw: Draw; ar?: string[] }      // ar: المعاني اللي نرسم لها (orange: الفاكهة لا اللون)

const ART: Record<string, Art> = {
  // ───────── مركبات ─────────
  car: { cat: "vehicle", draw: () => (<>
    <S><path d="M11 37v-5c0-1.4.9-2.6 2.2-3l4.3-1.2 4.6-6.4c1-1.4 2.6-2.2 4.3-2.2h9c1.6 0 3.1.7 4.1 2l4.9 6.6 2.6.8c1.3.4 2 1.6 2 2.9V37a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3Z" fill={C.red} /></S>
    <path d="M11 34.5h38V37a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3Z" fill={C.redD} />
    <path d="M20.5 27.5l3.6-5c.6-.8 1.5-1.3 2.5-1.3h3.4v6.3Z" fill={C.blueL} /><path d="M32 21.2h3.6c1 0 1.9.5 2.5 1.2l3.7 5.1H32Z" fill={C.blueL} />
    <path d="M21.5 25.5l1.5-2" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
    <rect x="12.5" y="30" width="4" height="2.6" rx="1.3" fill={C.yellow} />
    <circle cx="20" cy="40" r="5" fill={C.dark} stroke="#fff" strokeWidth="2" /><circle cx="20" cy="40" r="1.8" fill={C.grayL} />
    <circle cx="40" cy="40" r="5" fill={C.dark} stroke="#fff" strokeWidth="2" /><circle cx="40" cy="40" r="1.8" fill={C.grayL} />
  </>) },
  bus: { cat: "vehicle", draw: () => (<>
    <S><rect x="12" y="13" width="36" height="29" rx="5" fill={C.yellow} /></S>
    <rect x="12" y="35" width="36" height="7" rx="3" fill={C.orange} />
    <rect x="15.5" y="17" width="13" height="10" rx="2" fill={C.blueL} /><rect x="31.5" y="17" width="13" height="10" rx="2" fill={C.blueL} />
    <path d="M17 25l3-5" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
    <rect x="15" y="30.5" width="4" height="2.4" rx="1.2" fill="#fff" /><rect x="41" y="30.5" width="4" height="2.4" rx="1.2" fill="#fff" />
    <rect x="25" y="9.5" width="10" height="3.5" rx="1.75" fill={C.dark} />
    <circle cx="20" cy="43" r="4.5" fill={C.dark} stroke="#fff" strokeWidth="2" /><circle cx="40" cy="43" r="4.5" fill={C.dark} stroke="#fff" strokeWidth="2" />
  </>) },
  bike: { cat: "vehicle", draw: () => (<>
    <circle cx="18" cy="38" r="8.5" fill="none" stroke="#fff" strokeWidth="6" /><circle cx="42" cy="38" r="8.5" fill="none" stroke="#fff" strokeWidth="6" />
    <circle cx="18" cy="38" r="8.5" fill="none" stroke={C.dark} strokeWidth="2.6" /><circle cx="42" cy="38" r="8.5" fill="none" stroke={C.dark} strokeWidth="2.6" />
    <path d="M18 38l7-13h12l5 13M25 25l7 13 5-13M32 38" stroke="#fff" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" fill="none" />
    <path d="M18 38l7-13h12l5 13M25 25l7 13 5-13" stroke={C.teal} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" fill="none" />
    <path d="M22 21h6" stroke={C.dark} strokeWidth="3" strokeLinecap="round" /><path d="M36 20l2-4h4" stroke={C.dark} strokeWidth="2.4" strokeLinecap="round" fill="none" />
    <circle cx="32" cy="38" r="2.2" fill={GOLD} />
  </>) },

  // ───────── أكل ─────────
  apple: { cat: "food", draw: () => (<>
    <S><path d="M30 21c-4.5-3.2-14-2-14 9.5 0 8.6 5.4 16 9.6 16 2 0 3-1 4.4-1s2.4 1 4.4 1c4.2 0 9.6-7.4 9.6-16C44 19 34.5 17.8 30 21Z" fill={C.red} /></S>
    <path d="M37 24c3.5 2 4.5 6 4 10" stroke={C.redD} strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.55" />
    <ellipse cx="22.5" cy="28" rx="2.2" ry="4" fill={C.redL} transform="rotate(-12 22.5 28)" />
    <path d="M30 21.5c0-4 .8-6.8 2.6-8.8" stroke={C.brownD} strokeWidth="2.6" strokeLinecap="round" fill="none" />
    <path d="M32.6 15.5c2.8-3.2 7.8-3 9.6-.6-3 3.4-7.4 3.6-9.6.6Z" fill={C.green} stroke="#fff" strokeWidth="1.5" />
  </>) },
  banana: { cat: "food", draw: () => (<>
    <S><path d="M14 22c2 13 10 21 23 21 4 0 8-1.5 10-3.5-1-1.6-3-2-5-1.6C31 40 22 33 19 22c-.5-2-4.5-2-5 0Z" fill={C.yellow} /></S>
    <path d="M19 26c3.5 8 10.5 13.5 21 13.6" stroke={C.orangeD} strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.6" />
    <path d="M14.4 22.5 15 18c.3-1.6 2.6-1.6 3 0l.6 4" fill={C.brown} />
    <circle cx="46.5" cy="39" r="1.6" fill={C.brownD} />
  </>) },
  egg: { cat: "food", draw: () => (<>
    <S><path d="M30 13c-7 0-12 11-12 19s5.4 13 12 13 12-5 12-13-5-19-12-19Z" fill="#FFF8EE" /></S>
    <path d="M38.5 26c1.5 3.5 2 6.5 1.6 9.5" stroke={C.yellowL} strokeWidth="3" strokeLinecap="round" fill="none" />
    <ellipse cx="25" cy="24" rx="2" ry="3.5" fill="#fff" transform="rotate(20 25 24)" />
    <circle cx="35" cy="20" r="1.4" fill={GOLD} opacity="0.7" />
  </>) },
  orange: { cat: "food", ar: ["برتقالة"], draw: () => (<>
    <S><circle cx="30" cy="32" r="14" fill={C.orange} /></S>
    <path d="M36 23.5c4 2.5 6 7 5 12" stroke={C.orangeD} strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.6" />
    <ellipse cx="24" cy="27" rx="2.4" ry="3.6" fill="#FAC775" transform="rotate(-20 24 27)" />
    <circle cx="30" cy="18.6" r="1.6" fill={C.greenD} />
    <path d="M30.5 18c2.5-4 7.5-4.5 9.5-2.5-3 3.8-7 4-9.5 2.5Z" fill={C.green} stroke="#fff" strokeWidth="1.5" />
    <g fill={C.orangeD} opacity="0.45"><circle cx="33" cy="30" r=".7" /><circle cx="27" cy="37" r=".7" /><circle cx="35" cy="38" r=".7" /></g>
  </>) },
  onion: { cat: "food", draw: () => (<>
    <S><path d="M30 14c-1 4-4 6-8 9-4 3-6 7-6 11 0 7 6.5 11 14 11s14-4 14-11c0-4-2-8-6-11-4-3-7-5-8-9Z" fill="#B565A7" /></S>
    <path d="M30 18c-1 5-5 8-6 16M30 18c1 5 5 8 6 16M30 18v27" stroke="#E5B8DD" strokeWidth="1.5" strokeLinecap="round" fill="none" />
    <path d="M28 14c0-2 1-4 2-5 1 1 2 3 2 5" stroke={C.green} strokeWidth="2" strokeLinecap="round" fill="none" />
    <path d="M25 44.5c1 1.2 2.5 1.8 5 1.8s4-.6 5-1.8" stroke="#E5B8DD" strokeWidth="1.4" fill="none" />
  </>) },
  sandwich: { cat: "food", draw: () => (<>
    <S><path d="M10 30 30 15l20 15Z" fill="#E9C38B" /></S>
    <path d="M12 31h36l-1 3H13Z" fill={C.green} /><path d="M13 34h34v3H13Z" fill={C.red} /><path d="M13 37h34l-1 2.5H14Z" fill={C.yellow} />
    <S w={3}><path d="M12 39.5h36v3.5a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2Z" fill="#E9C38B" /></S>
    <path d="M18 27l12-9 12 9" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.7" />
  </>) },
  food: { cat: "food", draw: () => (<>
    <S><ellipse cx="30" cy="36" rx="18" ry="8" fill="#fff" /></S>
    <ellipse cx="30" cy="35" rx="13" ry="5" fill={C.grayXL} />
    <path d="M21 34c1-5 5-8 9-8s8 3 9 8c-3 2-15 2-18 0Z" fill={C.orange} />
    <circle cx="26" cy="30.5" r="1.8" fill={C.red} /><circle cx="33" cy="29.5" r="2" fill={C.green} /><circle cx="30" cy="32" r="1.6" fill={C.yellow} />
    <path d="M14 18v8M12 18v4a2 2 0 0 0 4 0v-4M46 18c-2 0-3 2-3 5s1 4 3 4v6" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" fill="none" />
    <path d="M14 18v8M12 18v4a2 2 0 0 0 4 0v-4M46 18c-2 0-3 2-3 5s1 4 3 4v6" stroke={C.gray} strokeWidth="2" strokeLinecap="round" fill="none" />
  </>) },

  // ───────── حيوانات وطبيعة ─────────
  cat: { cat: "nature", draw: () => (<>
    <S><path d="M15 22l2-9 8 6h10l8-6 2 9c2 3 3 6 3 9.5C48 40 40 46 30 46s-18-6-18-14.5c0-3.5 1-6.5 3-9.5Z" fill={C.orange} /></S>
    <path d="M17.5 16.5l1.2 5 4.2-2.6Z" fill={C.pinkL} /><path d="M42.5 16.5l-1.2 5-4.2-2.6Z" fill={C.pinkL} />
    <path d="M27 21h6l-1 4h-4Z" fill={C.orangeD} opacity="0.6" />
    <ellipse cx="24" cy="31" rx="2.6" ry="3.2" fill={C.dark} /><ellipse cx="36" cy="31" rx="2.6" ry="3.2" fill={C.dark} />
    <circle cx="24.8" cy="30" r=".9" fill="#fff" /><circle cx="36.8" cy="30" r=".9" fill="#fff" />
    <path d="M28.5 36h3l-1.5 1.6Z" fill={C.pink} />
    <path d="M30 37.6c-.6 1.6-2.4 2-3.4 1M30 37.6c.6 1.6 2.4 2 3.4 1" stroke={C.brownD} strokeWidth="1.2" strokeLinecap="round" fill="none" />
    <path d="M18 35h-5M18 37.5l-4.5 1.5M42 35h5M42 37.5l4.5 1.5" stroke="#FAEEDA" strokeWidth="1.2" strokeLinecap="round" />
  </>) },
  dog: { cat: "nature", draw: () => (<>
    <S><path d="M30 15c8 0 13 6 13 14 0 9-6 16-13 16s-13-7-13-16c0-8 5-14 13-14Z" fill={C.brownL} /><path d="M17 17c-4 1-6 7-5 14 4 1 7-3 8-8Z" fill={C.brown} /><path d="M43 17c4 1 6 7 5 14-4 1-7-3-8-8Z" fill={C.brown} /></S>
    <ellipse cx="30" cy="37" rx="7" ry="5.5" fill="#F1DDC4" />
    <ellipse cx="30" cy="33.6" rx="2.8" ry="2" fill={C.dark} />
    <path d="M30 35.6v2.4M27 39c1.6 1.4 4.4 1.4 6 0" stroke={C.brownD} strokeWidth="1.3" strokeLinecap="round" fill="none" />
    <ellipse cx="24.5" cy="27" rx="2.2" ry="2.7" fill={C.dark} /><ellipse cx="35.5" cy="27" rx="2.2" ry="2.7" fill={C.dark} />
    <circle cx="25.2" cy="26.2" r=".8" fill="#fff" /><circle cx="36.2" cy="26.2" r=".8" fill="#fff" />
    <path d="M27 44.6h6l-1 3h-4Z" fill={C.red} /><circle cx="30" cy="47" r="1.6" fill={GOLD} />
  </>) },
  bird: { cat: "nature", draw: () => (<>
    <S><path d="M16 33c0-9 6-16 15-16 6 0 10 4 11 9l6 2-6 3c-1 8-7 13-15 13-6 0-11-4-11-11Z" fill={C.blue} /></S>
    <path d="M22 31c3 7 10 9 15 6-3 5-11 7-15-1Z" fill={C.blueL} />
    <path d="M21 30c-5-2-8 1-9 5 4 1 7 0 9-5Z" fill={C.blueD} stroke="#fff" strokeWidth="1.5" />
    <path d="M42 26l6 2-6 3Z" fill={GOLD} />
    <circle cx="36" cy="24.5" r="2" fill={C.dark} /><circle cx="36.6" cy="23.9" r=".7" fill="#fff" />
    <path d="M28 44v3M33 44v3" stroke={C.orangeD} strokeWidth="1.8" strokeLinecap="round" />
  </>) },
  horse: { cat: "nature", draw: () => (<>
    <S><path d="M37 11c-6 0-10.5 3-13.5 8l-8.2 9.4c-1.8 2-1.6 5 .4 6.6 2 1.6 4.8 1.4 6.6-.2l5.4-3.4c1.2 4 2 9 2 14.6h14c1.4-6.6 2.2-13.4 1.4-20C44.2 17 42 11 37 11Z" fill={C.brownL} /></S>
    <path d="M37.5 11.2c4.2.6 6.8 5 7.8 11 1 7 .6 15-.8 22.8h-3.4c1.4-8 1.6-15.4.6-21.6-.8-5-2.2-9.2-4.2-12.2Z" fill={C.brownD} />
    <path d="M31.5 12.8l1.6-5.2 3.2 4.4" fill={C.brownL} stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
    <ellipse cx="19.5" cy="31" rx="4.6" ry="3.6" fill="#E3C3A0" transform="rotate(-38 19.5 31)" />
    <ellipse cx="18.4" cy="31.6" rx="1" ry="1.4" fill={C.brownD} transform="rotate(-38 18.4 31.6)" />
    <ellipse cx="30.5" cy="20" rx="1.8" ry="2" fill={C.dark} /><circle cx="31.1" cy="19.4" r=".6" fill="#fff" />
    <path d="M24.5 27.5l6-6" stroke={GOLD} strokeWidth="1.8" strokeLinecap="round" />
  </>) },
  sheep: { cat: "nature", draw: () => (<>
    <S><path d="M20 22a5 5 0 0 1 8-3 5 5 0 0 1 8 1 5 5 0 0 1 6 6 5 5 0 0 1 0 8 5 5 0 0 1-6 6 5 5 0 0 1-8 1 5 5 0 0 1-8-1 5 5 0 0 1-5-6 5 5 0 0 1 0-8 5 5 0 0 1 5-4Z" fill="#fff" stroke="#fff" /></S>
    <path d="M20 22a5 5 0 0 1 8-3 5 5 0 0 1 8 1 5 5 0 0 1 6 6 5 5 0 0 1 0 8 5 5 0 0 1-6 6 5 5 0 0 1-8 1 5 5 0 0 1-8-1 5 5 0 0 1-5-6 5 5 0 0 1 0-8 5 5 0 0 1 5-4Z" fill="#FBF7F0" stroke={C.grayL} strokeWidth="1.2" />
    <rect x="23" y="41" width="3" height="6" rx="1.5" fill={C.dark} /><rect x="34" y="41" width="3" height="6" rx="1.5" fill={C.dark} />
    <S w={3}><ellipse cx="17" cy="30" rx="6" ry="7.5" fill="#4A4A4A" /></S>
    <path d="M12 26c-2 0-3 2-2 3.5 1 1 2.6.4 3-1" fill="#4A4A4A" />
    <circle cx="15.5" cy="29" r="1.2" fill="#fff" /><circle cx="19.5" cy="29" r="1.2" fill="#fff" />
    <path d="M15.5 33.5c1 .8 3 .8 4 0" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" fill="none" />
  </>) },
  mouse: { cat: "nature", draw: () => (<>
    <path d="M45 40c5 0 6-6 2-8" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" fill="none" /><path d="M45 40c5 0 6-6 2-8" stroke={C.pinkL} strokeWidth="2" strokeLinecap="round" fill="none" />
    <S><path d="M13 40c0-9 7-17 16-17 9 0 16 7 16 17Z" fill="#A9A9A9" /><circle cx="20" cy="21" r="6.5" fill="#A9A9A9" /><circle cx="33" cy="19" r="6.5" fill="#A9A9A9" /></S>
    <circle cx="20" cy="21" r="3.8" fill={C.pinkL} /><circle cx="33" cy="19" r="3.8" fill={C.pinkL} />
    <circle cx="14" cy="36" r="1.8" fill={C.pink} />
    <circle cx="20.5" cy="32" r="1.6" fill={C.dark} /><circle cx="21" cy="31.5" r=".55" fill="#fff" />
    <path d="M14 38.5l-4 1.5M15 39.8l-3 3" stroke={C.gray} strokeWidth="1" strokeLinecap="round" />
  </>) },
  fox: { cat: "nature", draw: () => (<>
    <S><path d="M13 13l9 7h16l9-7-1 14c0 9-7 17-16 17s-16-8-16-17Z" fill={C.coral} /></S>
    <path d="M16 17l4.5 3.6-3.8 3Z" fill={C.dark} opacity=".6" /><path d="M44 17l-4.5 3.6 3.8 3Z" fill={C.dark} opacity=".6" />
    <path d="M14.5 27c4 1 8 4 10 8 2 4 3.5 7 5.5 9-8 0-15-6-15.5-17Z" fill="#fff" /><path d="M45.5 27c-4 1-8 4-10 8-2 4-3.5 7-5.5 9 8 0 15-6 15.5-17Z" fill="#fff" />
    <ellipse cx="30" cy="40.5" rx="2.6" ry="1.9" fill={C.dark} />
    <ellipse cx="24" cy="29" rx="2" ry="2.6" fill={C.dark} /><ellipse cx="36" cy="29" rx="2" ry="2.6" fill={C.dark} />
    <circle cx="24.6" cy="28.3" r=".7" fill="#fff" /><circle cx="36.6" cy="28.3" r=".7" fill="#fff" />
  </>) },
  owl: { cat: "nature", draw: () => (<>
    <S><path d="M17 16l5 4h16l5-4v18c0 7-6 12-13 12s-13-5-13-12Z" fill={C.brownL} /></S>
    <path d="M20 34c2 5 6 8 10 8s8-3 10-8c-2 2-5 3-10 3s-8-1-10-3Z" fill="#F1DDC4" />
    <circle cx="24.5" cy="27" r="5" fill="#fff" /><circle cx="35.5" cy="27" r="5" fill="#fff" />
    <circle cx="24.5" cy="27" r="2.6" fill={C.dark} /><circle cx="35.5" cy="27" r="2.6" fill={C.dark} />
    <circle cx="25.3" cy="26.2" r=".9" fill="#fff" /><circle cx="36.3" cy="26.2" r=".9" fill="#fff" />
    <path d="M28 31.5h4l-2 3Z" fill={GOLD} />
    <path d="M24 39l1.5 1.5M30 40l1.5 1.5M36 39l-1.5 1.5" stroke={C.brown} strokeWidth="1.2" strokeLinecap="round" />
  </>) },
  eagle: { cat: "nature", draw: () => (<>
    <S><path d="M17 46c-2-8 0-17 6-22 4-4 9-6 14-5 5 1 8 5 9 9l-7-1c2 6 0 13-4 19Z" fill={C.brown} /><path d="M24 22c1-5 5-8 10-8s9 3 10 8c-3-1-6-1-9 0-4-1-8-1-11 0Z" fill="#fff" /></S>
    <path d="M24 22c-1 3 0 5 2 6 4-3 9-4 13-2l7 1-1-4c-3-1-6-1-9 0-4-1-8-1-12-1Z" fill="#fff" />
    <path d="M39 22l7 2-4 4c-1-2-2-4-3-6Z" fill={GOLD} />
    <circle cx="34" cy="20.5" r="1.7" fill={C.dark} /><circle cx="34.5" cy="20" r=".6" fill="#fff" />
    <path d="M22 35c3-2 6-2 9 0M21 40c3-2 6-2 9 0" stroke={C.brownD} strokeWidth="1.4" strokeLinecap="round" fill="none" />
  </>) },
  elephant: { cat: "nature", draw: () => (<>
    <S><path d="M14 44V30c0-9 7-15 16-15 8 0 14 5 15 13v6c0 3-2 5-4 5h-1v5h-6v-5H24v5h-6v-4c-2 0-4-1-4-1Z" fill="#9AA3AD" /><path d="M41 26c4 1 6 5 5 10-.5 3 1 5 3 6" fill="none" /></S>
    <path d="M42 27c3 1 5 4 4.5 8-.4 3 1 5.5 3 6.5" stroke="#fff" strokeWidth="7" strokeLinecap="round" fill="none" />
    <path d="M42 27c3 1 5 4 4.5 8-.4 3 1 5.5 3 6.5" stroke="#9AA3AD" strokeWidth="4" strokeLinecap="round" fill="none" />
    <path d="M18 22c-5 0-7 5-5 10 3 2 7 1 9-2Z" fill="#7D8792" />
    <circle cx="36" cy="25" r="1.7" fill={C.dark} /><circle cx="36.5" cy="24.5" r=".6" fill="#fff" />
    <path d="M38 31c2 1 3 3 2.5 5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" fill="none" />
  </>) },
  ant: { cat: "nature", draw: () => (<>
    <path d="M20 34l-6 6M20 34l-6-2M30 34v8M30 34l-3 8M40 34l6 6M40 34l6-2" stroke="#fff" strokeWidth="4.2" strokeLinecap="round" fill="none" />
    <path d="M20 34l-6 6M20 34l-6-2M30 34l-3 8M30 34l3 8M40 34l6 6M40 34l6-2" stroke={C.dark} strokeWidth="1.8" strokeLinecap="round" fill="none" />
    <S><ellipse cx="18" cy="31" rx="6" ry="5" fill="#4A3426" /><ellipse cx="30" cy="31" rx="5" ry="4" fill="#4A3426" /><ellipse cx="41" cy="29" rx="5" ry="4.5" fill="#4A3426" /></S>
    <path d="M43 25c1-4 3-6 5-7M45 26c2-3 4-4 6-4" stroke={C.dark} strokeWidth="1.6" strokeLinecap="round" fill="none" />
    <circle cx="43" cy="28" r="1" fill="#fff" />
    <ellipse cx="16.5" cy="29" rx="2" ry="1.2" fill="#fff" opacity=".35" />
  </>) },
  insect: { cat: "nature", draw: () => (<>
    <path d="M22 38l-6 4M22 32l-7 0M38 38l6 4M38 32l7 0" stroke="#fff" strokeWidth="4" strokeLinecap="round" /><path d="M22 38l-6 4M22 32l-7 0M38 38l6 4M38 32l7 0" stroke={C.dark} strokeWidth="1.8" strokeLinecap="round" />
    <S><path d="M30 18c7 0 11 6 11 14s-5 13-11 13-11-5-11-13 4-14 11-14Z" fill={C.red} /><circle cx="30" cy="17" r="5" fill={C.dark} /></S>
    <path d="M30 22v23" stroke={C.dark} strokeWidth="1.6" />
    <circle cx="25" cy="29" r="2.2" fill={C.dark} /><circle cx="35" cy="29" r="2.2" fill={C.dark} /><circle cx="25" cy="38" r="2" fill={C.dark} /><circle cx="35" cy="38" r="2" fill={C.dark} />
    <path d="M27 13c-1-2-3-3-4-3M33 13c1-2 3-3 4-3" stroke={C.dark} strokeWidth="1.5" strokeLinecap="round" fill="none" />
    <circle cx="28" cy="16" r=".9" fill="#fff" /><circle cx="32" cy="16" r=".9" fill="#fff" />
  </>) },
  tree: { cat: "nature", draw: () => (<>
    <S><rect x="26.5" y="30" width="7" height="17" rx="2" fill={C.brown} /><path d="M30 11c6 0 10 4 10.5 9 4 1.5 6 5 5 9-1 4-5 6-9 5.5-2 2-4 3-6.5 3s-4.5-1-6.5-3c-4 .5-8-1.5-9-5.5-1-4 1-7.5 5-9C19.5 15 24 11 30 11Z" fill={C.green} /></S>
    <path d="M22 22c1-4 4-6.5 8-6.5" stroke={C.greenL} strokeWidth="2.4" strokeLinecap="round" fill="none" />
    <circle cx="37" cy="25" r="1.8" fill={C.red} /><circle cx="24" cy="30" r="1.8" fill={C.red} /><circle cx="33" cy="32" r="1.6" fill={GOLD} />
  </>) },
  leaf: { cat: "nature", draw: () => (<>
    <S><path d="M15 44c0-16 10-29 31-30-1 20-12 31-28 31Z" fill={C.green} /></S>
    <path d="M17 43c6-8 13-17 25-25M25 35l-1-7M31 29l-1-6M25 35l7 0M31 29l6 0" stroke={C.greenL} strokeWidth="1.6" strokeLinecap="round" fill="none" />
    <path d="M15 44l-3 3" stroke={C.brown} strokeWidth="2.4" strokeLinecap="round" />
  </>) },

  // ───────── أغراض ─────────
  umbrella: { cat: "thing", draw: () => (<>
    <S><path d="M11 31a19 17 0 0 1 38 0c-2.2-2.2-4.2-2.2-6.3 0-2.2-2.2-4.2-2.2-6.3 0-2.2-2.2-4.2-2.2-6.4 0-2.2-2.2-4.2-2.2-6.3 0-2.2-2.2-4.2-2.2-6.3 0-2.2-2.2-4.2-2.2-6.4 0Z" fill={C.purple} /></S>
    <path d="M30 14c-4 3-6.3 10-6.4 17 2-2.2 4.2-2.2 6.4 0Z" fill={C.purpleL} /><path d="M30 14c4 3 6.3 10 6.4 17-2-2.2-4.2-2.2-6.4 0Z" fill={C.purpleD} />
    <path d="M30 31v12.5a3.6 3.6 0 0 1-7.2 0" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" fill="none" />
    <path d="M30 31v12.5a3.6 3.6 0 0 1-7.2 0" stroke="#444" strokeWidth="2.6" strokeLinecap="round" fill="none" />
    <circle cx="30" cy="12.5" r="2" fill={GOLD} stroke="#fff" strokeWidth="1.5" />
  </>) },
  key: { cat: "thing", draw: () => (<>
    <S><circle cx="21" cy="27" r="9" fill={C.orange} /><path d="M28 30h18l3 3-3 3h-3l-2-2-2 2-2-2-2 2h-2l-5-6Z" fill={C.orange} /></S>
    <circle cx="21" cy="27" r="3.4" fill={CAT.thing[0]} />
    <circle cx="17" cy="23.5" r="1.6" fill={C.yellow} />
    <path d="M30 32h15" stroke={C.orangeD} strokeWidth="1.3" strokeLinecap="round" opacity=".6" />
  </>) },
  phone: { cat: "thing", draw: () => (<>
    <S><rect x="19" y="10" width="22" height="38" rx="5" fill={C.dark} /></S>
    <rect x="21.5" y="15" width="17" height="27" rx="2" fill={C.blue} />
    <rect x="24" y="18" width="5" height="5" rx="1.4" fill={C.yellow} /><rect x="31" y="18" width="5" height="5" rx="1.4" fill="#fff" />
    <rect x="24" y="25" width="5" height="5" rx="1.4" fill="#fff" /><rect x="31" y="25" width="5" height="5" rx="1.4" fill={C.pinkL} />
    <path d="M23 39l4-6" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity=".5" />
    <rect x="26.5" y="11.8" width="7" height="1.6" rx=".8" fill="#555" /><rect x="26" y="44" width="8" height="1.6" rx=".8" fill="#666" />
  </>) },
  box: { cat: "thing", draw: () => (<>
    <S><path d="M12 22 30 15l18 7v17l-18 7-18-7Z" fill="#D9A066" /></S>
    <path d="M12 22l18 7 18-7M30 29v17" stroke={C.brown} strokeWidth="1.4" fill="none" />
    <path d="M30 29l18-7v17l-18 7Z" fill="#C08447" />
    <path d="M21 18.5l18 7v6l-4 1.6v-6l-18-7Z" fill={C.yellowL} />
    <path d="M15 32l3 1.2" stroke={C.brownD} strokeWidth="1.3" strokeLinecap="round" />
  </>) },
  watch: { cat: "thing", ar: ["ساعة"], draw: () => (<>
    <S><rect x="23" y="8" width="14" height="44" rx="5" fill={C.brown} /><circle cx="30" cy="30" r="11" fill={GOLD} /></S>
    <circle cx="30" cy="30" r="8.2" fill="#fff" />
    <path d="M30 24.5V30l3.6 2.4" stroke={C.dark} strokeWidth="1.8" strokeLinecap="round" fill="none" />
    <circle cx="30" cy="30" r="1.1" fill={C.red} />
    <path d="M30 22.6v1M37.4 30h-1M30 37.4v-1M22.6 30h1" stroke={C.gray} strokeWidth="1.2" strokeLinecap="round" />
  </>) },
  cup: { cat: "thing", draw: () => (<>
    <path d="M39 26h2.5a5.5 5.5 0 0 1 0 11H38" stroke="#fff" strokeWidth="7" fill="none" /><path d="M39 26h2.5a5.5 5.5 0 0 1 0 11H38" stroke={C.red} strokeWidth="3" fill="none" />
    <S><path d="M15 20h26v16a9 9 0 0 1-9 9h-8a9 9 0 0 1-9-9Z" fill={C.red} /></S>
    <path d="M15 20h26v3H15Z" fill={C.redD} />
    <path d="M19 27v8" stroke={C.redL} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M23 15c-1-2 1-3 0-5M30 15c-1-2 1-3 0-5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    <circle cx="28" cy="32" r="3" fill={GOLD} />
  </>) },
  glass: { cat: "thing", draw: () => (<>
    <S><path d="M17 13h26l-3 31a3 3 0 0 1-3 2.7H23a3 3 0 0 1-3-2.7Z" fill="#DCEFFB" /></S>
    <path d="M18.8 26h22.4l-1.9 18a2.5 2.5 0 0 1-2.5 2.2H23.2a2.5 2.5 0 0 1-2.5-2.2Z" fill="#85B7EB" />
    <path d="M22 17l1.6 22" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="33" cy="33" r="1.4" fill="#fff" opacity=".8" /><circle cx="36" cy="38" r="1" fill="#fff" opacity=".8" />
  </>) },
  dish: { cat: "thing", draw: () => (<>
    <S><ellipse cx="30" cy="34" rx="20" ry="10" fill="#fff" /></S>
    <ellipse cx="30" cy="33" rx="14" ry="6.2" fill={C.grayXL} />
    <ellipse cx="30" cy="34" rx="20" ry="10" fill="none" stroke={C.blueL} strokeWidth="1.4" />
    <path d="M17 31c1-2 3-3.6 6-4.4" stroke={C.blue} strokeWidth="1.6" strokeLinecap="round" fill="none" />
    <circle cx="40" cy="30" r="1.4" fill={GOLD} />
  </>) },
  knife: { cat: "thing", draw: () => (<>
    <S><path d="M14 44l16-16 3 3-16 16a2 2 0 0 1-3 0Z" fill={C.dark} /><path d="M30 28l14-15c2-2 5 0 4 3L33 31Z" fill="#D7DCE2" /></S>
    <path d="M33 25l11-11" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="20" cy="40" r="1.2" fill={GOLD} /><circle cx="24" cy="36" r="1.2" fill={GOLD} />
  </>) },
  chair: { cat: "thing", draw: () => (<>
    <S><rect x="18" y="10" width="22" height="20" rx="4" fill={C.brownL} /><rect x="16" y="30" width="28" height="6" rx="2.5" fill={C.brown} /></S>
    <path d="M19 36v11M41 36v11" stroke="#fff" strokeWidth="6" strokeLinecap="round" /><path d="M19 36v11M41 36v11" stroke={C.brownD} strokeWidth="3" strokeLinecap="round" />
    <rect x="21.5" y="13.5" width="15" height="13" rx="2.5" fill={C.red} /><path d="M24 16.5h5" stroke={C.redL} strokeWidth="1.6" strokeLinecap="round" />
  </>) },
  table: { cat: "thing", draw: () => (<>
    <path d="M16 30v17M44 30v17" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" /><path d="M16 30v17M44 30v17" stroke={C.brownD} strokeWidth="3.2" strokeLinecap="round" />
    <S><rect x="9" y="24" width="42" height="7" rx="3" fill={C.brownL} /></S>
    <path d="M12 26.5h20" stroke="#E3C3A0" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M26 24c0-4 1-7 4-7s4 3 4 7Z" fill={C.blue} stroke="#fff" strokeWidth="1.5" />
    <path d="M30 17c0-2 1-4 3-4" stroke={C.green} strokeWidth="1.6" strokeLinecap="round" fill="none" /><circle cx="33.5" cy="12.6" r="1.6" fill={GOLD} />
  </>) },
  bed: { cat: "thing", draw: () => (<>
    <path d="M10 44v4M50 44v4" stroke="#fff" strokeWidth="6" strokeLinecap="round" /><path d="M10 44v4M50 44v4" stroke={C.brownD} strokeWidth="3" strokeLinecap="round" />
    <S><path d="M9 18a3 3 0 0 1 6 0v12h-6Z" fill={C.brown} /><rect x="9" y="32" width="42" height="13" rx="3" fill={C.brownL} /></S>
    <rect x="15" y="25" width="11" height="7" rx="3" fill="#fff" />
    <path d="M24 27h27v8a3 3 0 0 1-3 3H24Z" fill={C.blue} /><path d="M24 27h27v3H24Z" fill={C.blueL} />
    <circle cx="44" cy="33" r="1.5" fill={GOLD} />
  </>) },
  door: { cat: "thing", draw: () => (<>
    <S><rect x="16" y="8" width="28" height="40" rx="3" fill={C.brown} /></S>
    <rect x="20" y="12" width="20" height="13" rx="2" fill={C.brownL} /><rect x="20" y="29" width="20" height="15" rx="2" fill={C.brownL} />
    <circle cx="37.5" cy="28" r="2.2" fill={GOLD} stroke="#fff" strokeWidth="1" />
  </>) },
  window: { cat: "thing", draw: () => (<>
    <S><rect x="12" y="11" width="36" height="34" rx="4" fill="#fff" /></S>
    <rect x="15.5" y="14.5" width="13" height="13" rx="1.5" fill={C.blueL} /><rect x="31.5" y="14.5" width="13" height="13" rx="1.5" fill={C.blueL} />
    <rect x="15.5" y="30.5" width="13" height="11" rx="1.5" fill={C.blueL} /><rect x="31.5" y="30.5" width="13" height="11" rx="1.5" fill={C.blueL} />
    <circle cx="39" cy="20" r="3" fill={C.yellow} />
    <path d="M18 24l5-6M34 38l5-6" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
    <rect x="10" y="44" width="40" height="3.5" rx="1.75" fill={C.purple} />
  </>) },
  toy: { cat: "thing", draw: () => (<>
    <S><rect x="14" y="30" width="14" height="14" rx="2.5" fill={C.red} /><rect x="32" y="30" width="14" height="14" rx="2.5" fill={C.blue} /><rect x="23" y="16" width="14" height="14" rx="2.5" fill={C.green} /></S>
    <text x="21" y="41" textAnchor="middle" fontSize="9" fontWeight="900" fill="#fff" fontFamily="system-ui">A</text>
    <text x="39" y="41" textAnchor="middle" fontSize="9" fontWeight="900" fill="#fff" fontFamily="system-ui">B</text>
    <text x="30" y="27" textAnchor="middle" fontSize="9" fontWeight="900" fill="#fff" fontFamily="system-ui">C</text>
    <circle cx="30" cy="12" r="2" fill={GOLD} />
  </>) },
  ball: { cat: "thing", draw: () => (<>
    <S><circle cx="30" cy="30" r="15.5" fill="#fff" /></S>
    <path d="M30 14.5c-6.5 3.8-9.4 9.6-9.4 15.5S23.5 41.7 30 45.5c-8.6 0-15.5-7-15.5-15.5S21.4 14.5 30 14.5Z" fill={C.red} />
    <path d="M30 14.5c6.5 3.8 9.4 9.6 9.4 15.5S36.5 41.7 30 45.5c8.6 0 15.5-7 15.5-15.5S38.6 14.5 30 14.5Z" fill={C.blue} />
    <path d="M30 14.5c-3 3.8-4.2 9.6-4.2 15.5s1.2 11.7 4.2 15.5c3-3.8 4.2-9.6 4.2-15.5S33 18.3 30 14.5Z" fill={C.yellow} />
    <circle cx="30" cy="15.6" r="2.4" fill="#fff" stroke={C.grayL} strokeWidth=".8" />
    <path d="M19 24c1.4-3 3.6-5.2 6.4-6.4" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".75" />
  </>) },
  dress: { cat: "thing", draw: () => (<>
    <S><path d="M24 10l2 5h8l2-5 3 2-2 8 9 25c-6 3-26 3-32 0l9-25-2-8Z" fill={C.pink} /></S>
    <path d="M23 20h14" stroke={GOLD} strokeWidth="3" strokeLinecap="round" />
    <path d="M18 42c4 1.4 20 1.4 24 0" stroke={C.pinkL} strokeWidth="1.6" strokeLinecap="round" fill="none" />
    <circle cx="26" cy="31" r="1.3" fill={C.pinkL} /><circle cx="33" cy="35" r="1.3" fill={C.pinkL} /><circle cx="29" cy="40" r="1.3" fill={C.pinkL} />
  </>) },
  uniform: { cat: "thing", draw: () => (<>
    <S><path d="M23 11h14l9 5 3 11-6 2-2-5v22H17V24l-2 5-6-2 3-11Z" fill={C.blueD} /></S>
    <path d="M23 11l7 8 7-8" fill="#fff" /><path d="M30 19v25" stroke={C.blue} strokeWidth="1.4" />
    <circle cx="30" cy="26" r="1.2" fill="#fff" /><circle cx="30" cy="32" r="1.2" fill="#fff" /><circle cx="30" cy="38" r="1.2" fill="#fff" />
    <path d="M35 26l2.5-1.6L40 26v3.6l-2.5 1.4-2.5-1.4Z" fill={GOLD} />
  </>) },
  oven: { cat: "thing", draw: () => (<>
    <S><rect x="11" y="11" width="38" height="36" rx="4" fill="#E6E8EB" /></S>
    <rect x="11" y="11" width="38" height="8" rx="4" fill="#C7CCD2" />
    <circle cx="17" cy="15" r="1.8" fill={C.dark} /><circle cx="23" cy="15" r="1.8" fill={C.dark} /><circle cx="43" cy="15" r="1.8" fill={C.red} />
    <rect x="16" y="23" width="28" height="19" rx="2.5" fill={C.dark} />
    <rect x="19" y="26" width="22" height="13" rx="1.5" fill={C.orange} opacity=".85" />
    <path d="M24 33c0-2 3-3 3-5 1 2 3 3 3 5s-1.5 3-3 3-3-1-3-3Z" fill={C.yellow} />
    <rect x="18" y="20.5" width="24" height="1.6" rx=".8" fill={C.gray} />
  </>) },
  shelf: { cat: "thing", draw: () => (<>
    <S><rect x="9" y="31" width="42" height="5" rx="2" fill={C.brown} /></S>
    <path d="M15 36v5M45 36v5" stroke={C.brownD} strokeWidth="2.6" strokeLinecap="round" />
    <S w={3}><rect x="13" y="17" width="5" height="14" rx="1" fill={C.red} /><rect x="18.5" y="14" width="5" height="17" rx="1" fill={C.blue} /><rect x="24" y="19" width="5" height="12" rx="1" fill={C.green} /><path d="M30 31l3.5-13 4.6 1.2-3.5 13Z" fill={C.purple} /></S>
    <S w={3}><circle cx="44" cy="26" r="5" fill={C.yellow} /></S>
    <path d="M44 21c0-2 1-3 2-3" stroke={C.green} strokeWidth="1.5" strokeLinecap="round" fill="none" />
  </>) },
  envelope: { cat: "thing", draw: () => (<>
    <S><rect x="10" y="17" width="40" height="27" rx="3.5" fill="#fff" /></S>
    <path d="M11 19l19 14 19-14" stroke={C.purpleL} strokeWidth="2.2" strokeLinejoin="round" fill="none" />
    <path d="M11 43l14-11M49 43 35 32" stroke={C.grayL} strokeWidth="1.6" />
    <circle cx="30" cy="31" r="4.6" fill={C.red} stroke="#fff" strokeWidth="1.4" /><path d="M28.4 31l1.2 1.2 2.2-2.4" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" fill="none" />
    <rect x="40" y="21" width="6" height="7" rx="1" fill={GOLD} />
  </>) },
  computer: { cat: "thing", draw: () => (<>
    <S><rect x="10" y="12" width="40" height="27" rx="3.5" fill={C.dark} /><path d="M22 39h16l2 7H20Z" fill="#9AA3AD" /></S>
    <rect x="13.5" y="15.5" width="33" height="20" rx="1.6" fill={C.blue} />
    <rect x="17" y="19" width="12" height="3" rx="1.5" fill="#fff" /><rect x="17" y="24.5" width="20" height="2.4" rx="1.2" fill={C.blueL} /><rect x="17" y="29" width="15" height="2.4" rx="1.2" fill={C.blueL} />
    <circle cx="40.5" cy="28" r="3.2" fill={GOLD} />
    <rect x="17" y="45" width="26" height="2.6" rx="1.3" fill="#7D8792" />
  </>) },
  screen: { cat: "thing", draw: () => (<>
    <S><rect x="9" y="13" width="42" height="27" rx="3.5" fill={C.dark} /></S>
    <rect x="12.5" y="16.5" width="35" height="20" rx="1.6" fill="#5DCAA5" />
    <path d="M30 21.5v10l8-5Z" fill="#fff" />
    <path d="M15 33l5-7" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" opacity=".5" />
    <path d="M26 40l-2 6h12l-2-6" fill="#9AA3AD" stroke="#fff" strokeWidth="1.5" />
  </>) },
  color: { cat: "thing", draw: () => (<>
    <S><path d="M30 12c10 0 18 7 18 16 0 5-4 7-8 6-3 0-4 2-3 4 1 3-1 7-7 7-10 0-18-8-18-17s8-16 18-16Z" fill="#F3E6D3" /></S>
    <circle cx="21" cy="25" r="3.4" fill={C.red} /><circle cx="28" cy="19" r="3.4" fill={C.yellow} /><circle cx="37" cy="20" r="3.4" fill={C.green} /><circle cx="41" cy="27.5" r="3" fill={C.blue} />
    <circle cx="22" cy="34" r="3.4" fill={C.purple} />
    <circle cx="30.5" cy="33" r="2.6" fill={CAT.thing[0]} />
  </>) },
  name: { cat: "thing", draw: () => (<>
    <S><rect x="9" y="18" width="42" height="26" rx="5" fill="#fff" /></S>
    <rect x="9" y="18" width="42" height="9" rx="5" fill={C.red} /><rect x="9" y="23" width="42" height="4" fill={C.red} />
    <text x="30" y="25.2" textAnchor="middle" fontSize="5.6" fontWeight="900" fill="#fff" fontFamily="system-ui">HELLO</text>
    <path d="M17 36c3-4 5 2 8-2s5 2 8-1 5 1 8-1" stroke={C.blueD} strokeWidth="2" strokeLinecap="round" fill="none" />
    <circle cx="30" cy="14" r="2.4" fill={GOLD} stroke="#fff" strokeWidth="1.4" />
  </>) },
  hour: { cat: "thing", draw: () => (<>
    <S><circle cx="30" cy="31" r="15" fill="#fff" /><circle cx="19" cy="16" r="4.5" fill={C.red} /><circle cx="41" cy="16" r="4.5" fill={C.red} /></S>
    <circle cx="30" cy="31" r="15" fill="none" stroke={C.red} strokeWidth="2.6" />
    <path d="M30 22.5V31h7" stroke={C.dark} strokeWidth="2.2" strokeLinecap="round" fill="none" />
    <path d="M30 18.6v1.6M42.4 31h-1.6M30 43.4v-1.6M17.6 31h1.6" stroke={C.gray} strokeWidth="1.4" strokeLinecap="round" />
    <circle cx="30" cy="31" r="1.4" fill={GOLD} />
    <path d="M22 45l-2 3M38 45l2 3" stroke={C.dark} strokeWidth="2.4" strokeLinecap="round" />
  </>) },

  // ───────── دراسة ─────────
  book: { cat: "study", draw: () => (<>
    <S><path d="M16 14h26a3 3 0 0 1 3 3v26a3 3 0 0 1-3 3H16Z" fill={C.blue} /></S>
    <path d="M16 40h26v3a3 3 0 0 1-3 3H16Z" fill="#fff" /><path d="M16 40h25" stroke={C.blueL} strokeWidth="1.2" />
    <rect x="14" y="14" width="5" height="32" rx="2" fill={C.blueD} />
    <rect x="24" y="20" width="14" height="8" rx="2" fill={C.blueXL} />
    <path d="M27 23h8M27 25.5h5" stroke={C.blue} strokeWidth="1.3" strokeLinecap="round" />
    <path d="M35 14v10l2.6-2 2.6 2V14" fill={GOLD} />
  </>) },
  pen: { cat: "study", draw: () => (<>
    <S><path d="M38 11l9 9-22 22-10 2 2-10Z" fill={C.blue} /></S>
    <path d="M17 34l9 9-10 2Z" fill="#F1DDC4" /><path d="M15.4 41.8 18 44.4l-3 .6Z" fill={C.dark} />
    <path d="M34 15l9 9" stroke={C.blueD} strokeWidth="3" />
    <path d="M23 30l12-12" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".6" />
    <path d="M42 16l2.5 2.5" stroke={GOLD} strokeWidth="3" strokeLinecap="round" />
  </>) },
  bag: { cat: "study", draw: () => (<>
    <path d="M22 18v-3a8 8 0 0 1 16 0v3" stroke="#fff" strokeWidth="7" fill="none" /><path d="M22 18v-3a8 8 0 0 1 16 0v3" stroke={C.redD} strokeWidth="3" fill="none" />
    <S><rect x="13" y="18" width="34" height="28" rx="7" fill={C.red} /></S>
    <rect x="18" y="31" width="24" height="12" rx="4" fill={C.redD} />
    <rect x="27" y="29" width="6" height="5" rx="1.5" fill={GOLD} />
    <path d="M17 23h7" stroke={C.redL} strokeWidth="2" strokeLinecap="round" />
  </>) },
  eraser: { cat: "study", draw: () => (<>
    <S><path d="M10 36l14-14 14 14-8 8H18Z" fill={C.pink} /><path d="M24 22l8-8a3 3 0 0 1 4 0l11 11a3 3 0 0 1 0 4l-8 8Z" fill={C.blue} /></S>
    <path d="M27 19l8-8M30 22" stroke={C.blueL} strokeWidth="1.6" strokeLinecap="round" />
    <path d="M14 40h4" stroke={C.pinkL} strokeWidth="1.6" strokeLinecap="round" />
    <path d="M44 46h6M40 49h4" stroke={C.gray} strokeWidth="1.4" strokeLinecap="round" opacity=".6" />
  </>) },
  dictionary: { cat: "study", draw: () => (<>
    <S><path d="M14 12h28a3 3 0 0 1 3 3v29a3 3 0 0 1-3 3H14Z" fill={C.greenD} /></S>
    <path d="M14 41h28v3a3 3 0 0 1-3 3H14Z" fill="#fff" />
    <rect x="12" y="12" width="5" height="35" rx="2" fill="#27500A" />
    <text x="31" y="26" textAnchor="middle" fontSize="9" fontWeight="900" fill="#fff" fontFamily="system-ui">A–Z</text>
    <rect x="22" y="30" width="18" height="2" rx="1" fill={C.greenL} />
    <rect x="40" y="18" width="5" height="5" rx="1" fill={C.red} /><rect x="40" y="25" width="5" height="5" rx="1" fill={GOLD} /><rect x="40" y="32" width="5" height="5" rx="1" fill={C.blue} />
  </>) },
  story: { cat: "study", draw: () => (<>
    <S><path d="M8 18c7-3 15-3 22 2 7-5 15-5 22-2v26c-7-3-15-3-22 2-7-5-15-5-22-2Z" fill="#fff" /></S>
    <path d="M30 20v26" stroke={C.blueL} strokeWidth="1.6" />
    <path d="M12 25c5-1.5 10-1.5 14 .5M12 30c5-1.5 10-1.5 14 .5M12 35c5-1.5 10-1.5 14 .5" stroke={C.blueL} strokeWidth="1.5" strokeLinecap="round" fill="none" />
    <path d="M41 22.5l1.6 3.4 3.7.5-2.7 2.5.7 3.6-3.3-1.8-3.3 1.8.7-3.6-2.7-2.5 3.7-.5Z" fill={GOLD} />
    <path d="M36 36.5c3-1 6-1 9 0" stroke={C.purpleL} strokeWidth="1.5" strokeLinecap="round" fill="none" />
  </>) },
  cover: { cat: "study", draw: () => (<>
    <S><rect x="15" y="10" width="30" height="38" rx="3" fill={C.purple} /></S>
    <rect x="15" y="10" width="5" height="38" rx="2" fill={C.purpleD} />
    <circle cx="33" cy="25" r="7" fill={C.purpleL} /><path d="M33 20.5l1.4 3 3.2.4-2.3 2.2.6 3.2-2.9-1.6-2.9 1.6.6-3.2-2.3-2.2 3.2-.4Z" fill={GOLD} />
    <rect x="25" y="37" width="16" height="2.4" rx="1.2" fill="#fff" /><rect x="27" y="41.5" width="12" height="2" rx="1" fill={C.purpleL} />
  </>) },
  class: { cat: "study", draw: () => (<>
    <S><rect x="8" y="12" width="44" height="28" rx="3" fill="#2F5D50" /></S>
    <rect x="8" y="12" width="44" height="28" rx="3" fill="none" stroke={C.brown} strokeWidth="2.4" />
    <text x="20" y="28" textAnchor="middle" fontSize="9" fontWeight="800" fill="#fff" fontFamily="system-ui">ABC</text>
    <path d="M32 24h12M32 29h9" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".8" />
    <path d="M14 33.5c3-2 6 2 9 0" stroke={C.yellow} strokeWidth="1.5" strokeLinecap="round" fill="none" />
    <rect x="40" y="40" width="8" height="2.6" rx="1" fill="#fff" />
    <path d="M18 40l-3 8M42 40l3 8" stroke={C.brown} strokeWidth="2.4" strokeLinecap="round" />
  </>) },

  // ───────── أماكن ─────────
  house: { cat: "place", draw: () => (<>
    <S><path d="M14 28 30 14l16 14v16a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3Z" fill="#fff" /><path d="M10 29 30 11l20 18-2.6 2.8L30 16 12.6 31.8Z" fill={C.red} /></S>
    <rect x="26" y="34" width="8" height="13" rx="1.5" fill={C.brown} /><circle cx="32" cy="41" r=".9" fill={GOLD} />
    <rect x="18" y="31" width="6" height="6" rx="1" fill={C.blueL} /><rect x="36" y="31" width="6" height="6" rx="1" fill={C.blueL} />
    <rect x="37" y="14" width="4" height="8" fill={C.redD} />
  </>) },
  room: { cat: "place", draw: () => (<>
    <S><path d="M10 14h40v32H10Z" fill="#FFF8EE" /></S>
    <path d="M10 38h40v8H10Z" fill="#E9C38B" />
    <rect x="15" y="18" width="12" height="10" rx="1.5" fill={C.blueL} stroke="#fff" strokeWidth="1.5" />
    <path d="M30 37v-6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v6Z" fill={C.purple} /><rect x="29" y="35" width="18" height="4" rx="2" fill={C.purpleD} />
    <path d="M17 38v-7h8v7" fill={C.brownL} /><circle cx="21" cy="29" r="3" fill={C.green} />
    <circle cx="40" cy="20" r="2.4" fill={GOLD} /><path d="M40 14v3.6" stroke={C.gray} strokeWidth="1" />
  </>) },
  kitchen: { cat: "place", draw: () => (<>
    <S><rect x="9" y="29" width="42" height="18" rx="3" fill="#fff" /></S>
    <rect x="9" y="28" width="42" height="4.6" rx="2" fill="#9AA3AD" />
    <rect x="12.5" y="35" width="16" height="9.5" rx="1.6" fill={C.blueL} /><rect x="31.5" y="35" width="16" height="9.5" rx="1.6" fill={C.blueL} />
    <path d="M24 39.8h2.4M34 39.8h2.4" stroke={C.dark} strokeWidth="1.4" strokeLinecap="round" />
    <S w={3}><path d="M17 18h22v7a3.5 3.5 0 0 1-3.5 3.5h-15A3.5 3.5 0 0 1 17 25Z" fill={C.red} /></S>
    <rect x="15.5" y="16.4" width="25" height="3" rx="1.5" fill={C.redD} /><rect x="26" y="13.6" width="4" height="3" rx="1.2" fill={C.dark} />
    <path d="M14.5 20.5h2.5M39 20.5h2.5" stroke={C.dark} strokeWidth="2" strokeLinecap="round" />
    <path d="M22 11c-1-2 1-3 0-5M34 11c-1-2 1-3 0-5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    <circle cx="46" cy="20" r="3.4" fill={GOLD} stroke="#fff" strokeWidth="1.5" />
  </>) },
  garden: { cat: "place", draw: () => (<>
    <S><path d="M8 38c6-4 14-4 22 0s16 4 22 0v8H8Z" fill={C.green} /></S>
    <path d="M14 38V28M24 40V26M36 40V27M46 38V29" stroke={C.greenD} strokeWidth="1.8" strokeLinecap="round" />
    <S w={2.5}><circle cx="14" cy="25" r="4" fill={C.red} /><circle cx="24" cy="22.5" r="4.5" fill={GOLD} /><circle cx="36" cy="23.5" r="4.2" fill={C.pink} /><circle cx="46" cy="26" r="3.8" fill={C.purple} /></S>
    <circle cx="14" cy="25" r="1.4" fill={C.yellow} /><circle cx="24" cy="22.5" r="1.6" fill={C.red} /><circle cx="36" cy="23.5" r="1.5" fill={C.yellow} /><circle cx="46" cy="26" r="1.3" fill={C.yellow} />
    <path d="M24 32c-3-1-5 0-6 2 3 1 5 0 6-2ZM36 33c3-1 5 0 6 2-3 1-5 0-6-2Z" fill={C.greenL} />
    <circle cx="45" cy="13" r="3.4" fill={C.yellow} />
  </>) },
  school: { cat: "place", draw: () => (<>
    <S><rect x="9" y="24" width="42" height="22" rx="2" fill="#F3E6D3" /><path d="M20 24V17l10-7 10 7v7Z" fill="#F3E6D3" /></S>
    <path d="M18 18l12-8.5L42 18" stroke={C.red} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <circle cx="30" cy="19" r="3.6" fill="#fff" stroke={C.dark} strokeWidth="1.2" /><path d="M30 17v2h1.6" stroke={C.dark} strokeWidth="1" fill="none" />
    <rect x="26" y="34" width="8" height="12" rx="1" fill={C.blueD} />
    <rect x="12.5" y="28" width="6" height="6" rx="1" fill={C.blueL} /><rect x="41.5" y="28" width="6" height="6" rx="1" fill={C.blueL} /><rect x="12.5" y="37" width="6" height="6" rx="1" fill={C.blueL} /><rect x="41.5" y="37" width="6" height="6" rx="1" fill={C.blueL} />
    <path d="M30 10V4" stroke={C.dark} strokeWidth="1.4" /><path d="M30 4h6l-1.5 2 1.5 2h-6" fill={GOLD} />
  </>) },
  office: { cat: "place", draw: () => (<>
    <S><rect x="15" y="9" width="30" height="38" rx="2.5" fill={C.blueD} /></S>
    {[13.5, 20, 26.5, 33].map(y => [19, 27, 35].map(x => <rect key={`${x}-${y}`} x={x} y={y} width="5.5" height="4.5" rx="1" fill={(x + y) % 3 === 0 ? C.yellow : C.blueL} />))}
    <rect x="26" y="39" width="8" height="8" rx="1" fill="#fff" />
    <rect x="8" y="30" width="9" height="17" rx="1.5" fill={C.blue} stroke="#fff" strokeWidth="2" /><rect x="43" y="25" width="9" height="22" rx="1.5" fill={C.blue} stroke="#fff" strokeWidth="2" />
  </>) },
  airport: { cat: "place", draw: () => (<>
    <S><path d="M10 26l14-2 9-12c1-1.4 3.6-1 3.4 1L34 24l12-1c3 0 4 3 1 4l-13 3 2 10c.2 2-2.4 2.6-3.4 1L27 32l-15 2c-2.6.4-3.4-3-1-4Z" fill="#fff" /></S>
    <path d="M24 24l9-12c1-1.4 3.6-1 3.4 1L34 24ZM27 32l6 9c1 1.6 3.6 1 3.4-1l-2-10Z" fill={C.blueL} />
    <circle cx="40" cy="25.5" r="1" fill={C.blue} /><circle cx="36.5" cy="26" r="1" fill={C.blue} />
    <path d="M46.5 23.2 50 20" stroke={C.red} strokeWidth="2.4" strokeLinecap="round" />
    <S w={3}><rect x="8" y="42" width="44" height="5" rx="2.5" fill="#7D8792" /></S>
    <path d="M13 44.5h5M23 44.5h5M33 44.5h5M43 44.5h4" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
    <circle cx="16" cy="14" r="2.4" fill={GOLD} />
  </>) },
  apartment: { cat: "place", draw: () => (<>
    <S><rect x="17" y="8" width="26" height="39" rx="2.5" fill={C.coral} /></S>
    <rect x="17" y="8" width="26" height="4" rx="2" fill="#993C1D" />
    {[15, 22, 29, 36].map(y => [21, 33].map(x => <g key={`${x}-${y}`}><rect x={x} y={y} width="6" height="4.6" rx="1" fill={x === 33 && y === 22 ? C.yellow : C.blueL} /><rect x={x - .5} y={y + 4.4} width="7" height="1.3" rx=".6" fill="#fff" /></g>))}
    <rect x="27" y="40" width="6" height="7" rx="1" fill={C.brownD} />
    <circle cx="11" cy="40" r="4.5" fill={C.green} stroke="#fff" strokeWidth="2" /><path d="M11 44v3" stroke={C.brown} strokeWidth="1.8" />
  </>) },
  city: { cat: "place", draw: () => (<>
    <S><rect x="9" y="26" width="10" height="20" rx="1.5" fill={C.purple} /><rect x="18" y="14" width="11" height="32" rx="1.5" fill={C.blueD} /><rect x="28" y="20" width="11" height="26" rx="1.5" fill={C.teal} /><rect x="38" y="29" width="12" height="17" rx="1.5" fill={C.coral} /></S>
    <path d="M23.5 14V8" stroke={C.dark} strokeWidth="1.4" /><circle cx="23.5" cy="7.5" r="1.4" fill={C.red} />
    {[18, 23, 28, 33, 38].map(y => <g key={y}><rect x="20.5" y={y} width="2.4" height="2.6" rx=".5" fill={C.yellow} /><rect x="24.5" y={y} width="2.4" height="2.6" rx=".5" fill={C.blueL} /></g>)}
    {[24, 29, 34, 39].map(y => <rect key={y} x="31" y={y} width="5" height="2.4" rx=".5" fill="#fff" opacity=".8" />)}
    {[30, 35, 40].map(y => <rect key={y} x="11.5" y={y} width="5" height="2.4" rx=".5" fill={C.purpleL} />)}
    <circle cx="44" cy="15" r="3.6" fill={GOLD} />
  </>) },
  country: { cat: "place", draw: () => (<>
    <S><circle cx="30" cy="30" r="15.5" fill={C.blue} /></S>
    <path d="M19 21c3-1 6 1 7 4s-1 5 1 7-1 5-4 5c-2-2-3-5-5-6-2-1-3-4-2-6 1-1 2-3 3-4ZM33 17c3 0 7 2 9 5 1 3-1 4-3 4s-3 2-2 5c1 2-1 5-4 6-2-2-1-5-3-7s-1-5 0-7 1-4 3-6Z" fill={C.green} />
    <path d="M21 17c3-2 7-3 10-2.6" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".6" />
    <path d="M42 9v14" stroke={C.dark} strokeWidth="1.6" strokeLinecap="round" /><path d="M42 9.5h8l-2 3 2 3h-8Z" fill={GOLD} stroke="#fff" strokeWidth="1.2" />
  </>) },
  island: { cat: "place", draw: () => (<>
    <S><path d="M6 42c5-3 9-3 13 0s9 3 13 0 9-3 13 0 7 3 9 1v6H6Z" fill={C.blue} /><ellipse cx="30" cy="39" rx="16" ry="5" fill={C.yellow} /></S>
    <path d="M31 38c0-8-1-14-4-20" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" /><path d="M31 38c0-8-1-14-4-20" stroke={C.brown} strokeWidth="2.6" strokeLinecap="round" fill="none" />
    <S w={3}><path d="M27 18c-5-3-10-2-13 1 4 0 8 1 13-1ZM27 18c3-5 9-6 13-4-4 1-8 2-13 4ZM27 18c-1-5 1-9 5-11-1 4-2 7-5 11ZM27 18c5 0 9 3 10 7-4-2-7-3-10-7Z" fill={C.green} /></S>
    <circle cx="27" cy="19" r="1.8" fill={C.brownD} />
    <circle cx="45" cy="13" r="3.4" fill={GOLD} />
    <path d="M10 46c2-1 4-1 6 0M38 47c2-1 4-1 6 0" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" fill="none" />
  </>) },
  beach: { cat: "place", draw: () => (<>
    <S><path d="M6 38c6-4 12-4 18 0s12 4 18 0 8-3 12-1v12H6Z" fill={C.yellow} /></S>
    <path d="M6 36c6-4 12-4 18 0s12 4 18 0 8-3 12-1" stroke={C.blue} strokeWidth="3.2" strokeLinecap="round" fill="none" />
    <path d="M26 44l8-26" stroke="#fff" strokeWidth="5" strokeLinecap="round" /><path d="M26 44l8-26" stroke={C.dark} strokeWidth="2" strokeLinecap="round" />
    <S w={3}><path d="M18 20c4-9 20-9 24 3-4-1.6-8-1.4-12-.4-4-1.6-8-2.6-12-2.6Z" fill={C.red} /></S>
    <path d="M30 22.6c0-5 2-9 4-11.6 3 2.6 6 7 8 12-4-1.6-8-1.4-12-.4Z" fill="#fff" />
    <circle cx="46" cy="12" r="3.6" fill={GOLD} />
    <circle cx="16" cy="43" r="1.4" fill={C.coral} /><path d="M41 44l2-2 2 2-2 2Z" fill={C.coral} />
  </>) },
  university: { cat: "place", draw: () => (<>
    <S><path d="M9 22 30 11l21 11Z" fill={C.blueD} /><rect x="11" y="40" width="38" height="6" rx="1.5" fill="#E6E8EB" /><rect x="11" y="22" width="38" height="4" rx="1" fill="#E6E8EB" /></S>
    {[14, 22, 34, 42].map(x => <rect key={x} x={x} y="26" width="4" height="14" fill="#fff" stroke="#E6E8EB" strokeWidth="1" />)}
    <rect x="27" y="30" width="6" height="10" rx="3" fill={C.brown} />
    <path d="M30 13.5l3 1.6-3 1.6-3-1.6Z" fill={GOLD} />
    <path d="M18 18.5h24" stroke={C.blue} strokeWidth="1.2" />
  </>) },

  // ───────── أجسام ─────────
  foot: { cat: "people", draw: () => (<>
    <S><path d="M23.5 23c6.5-2.6 14.4-1.6 16.4 4.6 1.6 5-1.4 9-2.2 13.2-.8 4-2.4 6.6-7 6.6-4.2 0-6.2-3-6-6.8.2-3 1.2-5.8-.6-9.6-1.4-3-3-6.8-.6-8Z" fill={C.skin} />
      <circle cx="21.8" cy="17.6" r="3.6" fill={C.skin} /><circle cx="27.6" cy="14.2" r="2.9" fill={C.skin} /><circle cx="32.8" cy="13.6" r="2.6" fill={C.skin} /><circle cx="37.4" cy="15.4" r="2.3" fill={C.skin} /><circle cx="40.8" cy="19" r="2.1" fill={C.skin} /></S>
    <path d="M27 35c.6 3 .4 6-.6 8.6" stroke={C.skinD} strokeWidth="1.6" strokeLinecap="round" fill="none" />
    <ellipse cx="21.2" cy="17" rx="1.4" ry="1.1" fill="#fff" opacity=".7" />
  </>) },
  tooth: { cat: "people", draw: () => (<>
    <S><path d="M19 14c4-2 7 0 11 0s7-2 11 0c5 3 4 12 1 18-2 4-2 10-4 13-2 3-4 1-5-2l-2-7c-.4-1-1.6-1-2 0l-2 7c-1 3-3 5-5 2-2-3-2-9-4-13-3-6-4-15 1-18Z" fill="#fff" /></S>
    <path d="M19 14c4-2 7 0 11 0s7-2 11 0c5 3 4 12 1 18-2 4-2 10-4 13-2 3-4 1-5-2l-2-7c-.4-1-1.6-1-2 0l-2 7c-1 3-3 5-5 2-2-3-2-9-4-13-3-6-4-15 1-18Z" fill="none" stroke={C.blueL} strokeWidth="1.4" />
    <path d="M21 18c1-1.4 3-2 5-1.4" stroke={C.blueL} strokeWidth="2" strokeLinecap="round" fill="none" />
    <path d="M42 9l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1Z" fill={GOLD} />
    <circle cx="26" cy="25" r="1.2" fill={C.dark} /><circle cx="34" cy="25" r="1.2" fill={C.dark} /><path d="M27.6 28.4c1.4 1 3.4 1 4.8 0" stroke={C.dark} strokeWidth="1.2" strokeLinecap="round" fill="none" />
  </>) },

  // ───────── ناس ─────────
  boy: { cat: "people", draw: () => person({ shirt: C.blue, hair: "short", hairColor: "#3B2A20", collar: "#fff", extra: <circle cx="30" cy="45" r="1.6" fill={GOLD} /> }) },
  girl: { cat: "people", draw: () => person({ shirt: C.pink, hair: "long", hairColor: "#5A3A28", extra: <><circle cx="20" cy="22" r="2.4" fill={GOLD} stroke="#fff" strokeWidth="1" /><circle cx="40" cy="22" r="2.4" fill={GOLD} stroke="#fff" strokeWidth="1" /></> }) },
  man: { cat: "people", draw: () => person({ shirt: "#fff", ghutra: true, beard: true, hairColor: "#2C2C2C", extra: <path d="M30 38v12" stroke={C.grayL} strokeWidth="1.2" /> }) },
  woman: { cat: "people", draw: () => person({ shirt: C.purple, scarf: C.purpleD, extra: <circle cx="30" cy="44" r="1.6" fill={GOLD} /> }) },
  lady: { cat: "people", draw: () => person({ shirt: C.teal, scarf: "#5A3A55", extra: <><path d="M24 40c2 3 10 3 12 0" stroke={GOLD} strokeWidth="1.6" strokeLinecap="round" fill="none" /><circle cx="30" cy="43" r="1.4" fill={GOLD} /></> }) },
  child: { cat: "people", draw: () => person({ shirt: C.orange, hair: "curly", hairColor: "#5A3A28", extra: <><path d="M15 50c0-3 .6-5 1.6-7M45 50c0-3-.6-5-1.6-7" stroke="#fff" strokeWidth="1.4" fill="none" /><circle cx="25" cy="31" r="1.4" fill={C.pinkL} /><circle cx="35" cy="31" r="1.4" fill={C.pinkL} /></> }) },
  baby: { cat: "people", draw: () => (<>
    <S><path d="M16 50c0-7 6.3-11 14-11s14 4 14 11Z" fill={C.yellow} /><circle cx="30" cy="28" r="11" fill={C.skin} /></S>
    <path d="M30 17c-1.6 0-2.6 1.4-2 2.6.6 1 2.4.6 2.4-.6" stroke="#5A3A28" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    {eyes(28, 4)}<circle cx="24" cy="32" r="1.8" fill={C.pinkL} /><circle cx="36" cy="32" r="1.8" fill={C.pinkL} />
    <circle cx="30" cy="35" r="2.6" fill={C.pink} stroke="#fff" strokeWidth="1.2" /><circle cx="30" cy="35" r="1" fill="#fff" />
    <path d="M25 45h10" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".7" />
  </>) },
  person: { cat: "people", draw: () => person({ shirt: C.gray, hair: "short", hairColor: "#555", collar: C.grayL }) },
  friend: { cat: "people", draw: () => (<>
    <g transform="translate(-8 2) scale(.82) translate(6 6)">{person({ shirt: C.teal, hair: "short", hairColor: "#3B2A20" })}</g>
    <g transform="translate(9 2) scale(.82) translate(6 6)">{person({ shirt: C.orange, hair: "curly", hairColor: "#5A3A28" })}</g>
    <path d="M30 13.5c-1.2-1.8-4.2-1.2-4 1 .2 2 4 3.8 4 3.8s3.8-1.8 4-3.8c.2-2.2-2.8-2.8-4-1Z" fill={C.red} stroke="#fff" strokeWidth="1.2" />
  </>) },
  brother: { cat: "people", draw: () => person({ shirt: C.green, hair: "short", hairColor: "#2C2C2C", collar: "#fff", extra: <rect x="27.5" y="43" width="5" height="3" rx="1" fill={GOLD} /> }) },
  sister: { cat: "people", draw: () => person({ shirt: C.coral, scarf: "#C24D72", extra: <circle cx="30" cy="44" r="1.6" fill={GOLD} /> }) },
  student: { cat: "people", draw: () => person({ shirt: C.blue, hair: "short", collar: "#fff",
    hat: <><path d="M17 16.5 30 11l13 5.5-13 5.5Z" fill={C.dark} stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /><path d="M41 17.5v5.5" stroke={GOLD} strokeWidth="1.6" strokeLinecap="round" /><circle cx="41" cy="23.6" r="1.4" fill={GOLD} /></> }) },
  teacher: { cat: "people", draw: () => person({ shirt: C.purple, hair: "short", hairColor: "#555", collar: "#fff",
    extra: <><circle cx="26.5" cy="28" r="2.8" fill="none" stroke={C.dark} strokeWidth="1.2" /><circle cx="33.5" cy="28" r="2.8" fill="none" stroke={C.dark} strokeWidth="1.2" /><path d="M29.3 28h1.4" stroke={C.dark} strokeWidth="1.2" /></>,
    front: <><S w={2.5}><rect x="35" y="39" width="12" height="9" rx="1.5" fill={C.red} /></S><path d="M37 42h8" stroke="#fff" strokeWidth="1.2" /></> }) },
  doctor: { cat: "people", draw: () => person({ shirt: "#fff", hair: "short", collar: C.blueL,
    front: <><path d="M24 39c-2 5 0 8 3 8M36 39c2 5 0 8-3 8" stroke={C.dark} strokeWidth="1.4" fill="none" /><circle cx="30" cy="47" r="2.2" fill={C.gray} stroke="#fff" strokeWidth="1" /><path d="M38 42h4M40 40v4" stroke={C.red} strokeWidth="1.6" strokeLinecap="round" /></> }) },
  nurse: { cat: "people", draw: () => person({ shirt: C.tealL, hair: "long", hairColor: "#5A3A28",
    hat: <><path d="M21 18c2-4 16-4 18 0l-2 3H23Z" fill="#fff" stroke="#fff" strokeWidth="2" /><path d="M21 18c2-4 16-4 18 0l-2 3H23Z" fill="#fff" stroke={C.grayL} strokeWidth="1" /><path d="M28.4 17h3.2M30 15.4v3.2" stroke={C.red} strokeWidth="1.5" strokeLinecap="round" /></> }) },
  driver: { cat: "people", draw: () => person({ shirt: C.dark, hair: "short", collar: "#fff",
    hat: <><path d="M19.5 20c0-5 5-7.5 10.5-7.5S40.5 15 40.5 20Z" fill={C.dark} stroke="#fff" strokeWidth="1.5" /><rect x="18" y="19" width="24" height="3" rx="1.5" fill="#444" /><circle cx="30" cy="16" r="1.5" fill={GOLD} /></>,
    front: <><circle cx="38" cy="44" r="5" fill="none" stroke="#fff" strokeWidth="4" /><circle cx="38" cy="44" r="5" fill="none" stroke={C.gray} strokeWidth="2" /></> }) },
  engineer: { cat: "people", draw: () => person({ shirt: C.blue, hair: "none", collar: C.orange,
    hat: <><path d="M19 22c0-6 5-10 11-10s11 4 11 10Z" fill={C.yellow} stroke="#fff" strokeWidth="1.6" /><rect x="17" y="21" width="26" height="3" rx="1.5" fill={C.orange} /><path d="M30 12v6" stroke={C.orangeD} strokeWidth="1.6" /></> }) },
  farmer: { cat: "people", draw: () => person({ shirt: C.green, hair: "short", hairColor: "#5A3A28", beard: true,
    hat: <><ellipse cx="30" cy="20" rx="15" ry="3" fill="#E9C38B" stroke="#fff" strokeWidth="1.5" /><path d="M23 20c0-5 3-7.5 7-7.5s7 2.5 7 7.5Z" fill="#E9C38B" /><rect x="23" y="17.5" width="14" height="2" fill={C.red} /></> }) },
  pilot: { cat: "people", draw: () => person({ shirt: C.blueD, hair: "short", collar: "#fff",
    hat: <><path d="M19.5 20c0-5 5-7.5 10.5-7.5S40.5 15 40.5 20Z" fill="#fff" stroke={C.grayL} strokeWidth="1" /><rect x="18" y="19" width="24" height="3" rx="1.5" fill={C.dark} /><path d="M25 16h10" stroke={GOLD} strokeWidth="1.8" strokeLinecap="round" /></>,
    front: <path d="M34 43h8M36 45.5h4" stroke={GOLD} strokeWidth="1.6" strokeLinecap="round" /> }) },
  artist: { cat: "people", draw: () => person({ shirt: C.yellow, hair: "short", hairColor: "#5A3A28",
    hat: <><ellipse cx="29" cy="18" rx="10" ry="3.5" fill={C.red} stroke="#fff" strokeWidth="1.5" /><circle cx="32" cy="14.6" r="1.4" fill={C.red} /></>,
    front: <><path d="M36 48l8-10" stroke="#fff" strokeWidth="4" strokeLinecap="round" /><path d="M36 48l8-10" stroke={C.brown} strokeWidth="1.8" strokeLinecap="round" /><circle cx="44.5" cy="37.5" r="2" fill={C.blue} /></> }) },
  actor: { cat: "people", draw: () => (<>
    <S><path d="M10 18c6-3 13-3 19 0v10c0 7-4 12-9.5 12S10 35 10 28Z" fill={C.yellow} /><path d="M31 22c6-3 13-3 19 0v10c0 7-4 12-9.5 12S31 39 31 32Z" fill={C.purple} /></S>
    <path d="M14 25.5c1.2-1.2 3.4-1.2 4.6 0M21 25.5c1.2-1.2 3.4-1.2 4.6 0M15 32c2.6 2.6 6.4 2.6 9 0" stroke={C.dark} strokeWidth="1.6" strokeLinecap="round" fill="none" />
    <path d="M35 29.5c1.2 1.2 3.4 1.2 4.6 0M42 29.5c1.2 1.2 3.4 1.2 4.6 0M36 39c2.6-2.6 6.4-2.6 9 0" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    <path d="M19 12l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1Z" fill={GOLD} />
  </>) },
  writer: { cat: "people", draw: () => person({ shirt: C.brownL, hair: "short", hairColor: "#888",
    extra: <><circle cx="26.5" cy="28" r="2.8" fill="none" stroke={C.dark} strokeWidth="1.2" /><circle cx="33.5" cy="28" r="2.8" fill="none" stroke={C.dark} strokeWidth="1.2" /><path d="M29.3 28h1.4" stroke={C.dark} strokeWidth="1.2" /></>,
    front: <><path d="M44 36l-8 11" stroke="#fff" strokeWidth="5" strokeLinecap="round" /><path d="M44 36l-8 11" stroke={C.blue} strokeWidth="2.6" strokeLinecap="round" /><path d="M36 47l-1 1.6" stroke={C.dark} strokeWidth="1.6" strokeLinecap="round" /><circle cx="44" cy="36" r="1.2" fill={GOLD} /></> }) },
  dentist: { cat: "people", draw: () => person({ shirt: "#fff", hair: "short", collar: C.tealL,
    hat: <path d="M21 25c0-4 4-7 9-7s9 3 9 7" stroke="none" fill="none" />,
    front: <><S w={2.5}><path d="M37 39c1.5-1 3-.2 4 0s2.5-1 4 0c1.6 1.2 1 4-.4 6-.8 1.4-.6 3.4-1.6 3.6-1 .2-1.2-1.6-2-2.6-.8 1-1 2.8-2 2.6-1-.2-.8-2.2-1.6-3.6-1.4-2-2-4.8-.4-6Z" fill="#fff" /></S><path d="M37 39c1.5-1 3-.2 4 0s2.5-1 4 0c1.6 1.2 1 4-.4 6-.8 1.4-.6 3.4-1.6 3.6-1 .2-1.2-1.6-2-2.6-.8 1-1 2.8-2 2.6-1-.2-.8-2.2-1.6-3.6-1.4-2-2-4.8-.4-6Z" fill="none" stroke={C.blue} strokeWidth="1" /></> }) },
  accountant: { cat: "people", draw: () => person({ shirt: C.dark, hair: "short", collar: "#fff",
    extra: <path d="M29 38l-1.4 5 2.4 3 2.4-3-1.4-5Z" fill={C.red} />,
    front: <><S w={2.5}><rect x="36" y="37" width="10" height="12" rx="1.6" fill={C.gray} /></S><rect x="37.5" y="38.5" width="7" height="3" rx=".6" fill={C.tealL} /><circle cx="38.8" cy="44" r=".8" fill="#fff" /><circle cx="41" cy="44" r=".8" fill="#fff" /><circle cx="43.2" cy="44" r=".8" fill={GOLD} /><circle cx="38.8" cy="46.4" r=".8" fill="#fff" /><circle cx="41" cy="46.4" r=".8" fill="#fff" /></> }) },
  architect: { cat: "people", draw: () => person({ shirt: C.teal, hair: "short", hairColor: "#3B2A20", collar: "#fff",
    front: <><S w={2.5}><rect x="33" y="36" width="15" height="11" rx="1.4" fill={C.blue} /></S><path d="M35 44l4-5 3 3 3-4" stroke="#fff" strokeWidth="1.2" fill="none" /><path d="M35 38.5h5" stroke={C.blueL} strokeWidth="1" /><circle cx="46" cy="38" r="1" fill={GOLD} /></> }) },
  astronaut: { cat: "people", draw: () => (<>
    <S><path d="M14 50c0-8.5 7-13 16-13s16 4.5 16 13Z" fill="#fff" /><circle cx="30" cy="26" r="13" fill="#fff" /></S>
    <circle cx="30" cy="26" r="13" fill="none" stroke={C.grayL} strokeWidth="1.4" />
    <rect x="20" y="20" width="20" height="13" rx="6.5" fill={C.dark} />
    <path d="M23 24c1-1.6 3-2.4 5-2.4" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity=".7" />
    <circle cx="35" cy="28.5" r="1.4" fill={C.blue} />
    <rect x="25" y="41" width="10" height="6" rx="1.5" fill={C.blueL} /><circle cx="28" cy="44" r="1" fill={C.red} /><circle cx="32" cy="44" r="1" fill={GOLD} />
    <path d="M45 10l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1Z" fill={GOLD} />
  </>) },
  officer: { cat: "people", draw: () => person({ shirt: C.blueD, hair: "short", collar: C.blueL,
    hat: <><path d="M18.5 20c0-5.5 5-8.5 11.5-8.5S41.5 14.5 41.5 20Z" fill={C.blueD} stroke="#fff" strokeWidth="1.5" /><rect x="18" y="19" width="24" height="3" rx="1.5" fill={C.dark} /><path d="M28 14.5l2-1.6 2 1.6v2.5l-2 1-2-1Z" fill={GOLD} /></>,
    front: <path d="M37 41l2-1.4 2 1.4v2.8l-2 1.2-2-1.2Z" fill={GOLD} /> }) },
};

// ═════════ الأفعال (قواعد المضارع · s الغائب · can) — مفتاحها "v:الفعل" حتى ما تتعارض مع الأسماء (watch = ساعة) ═════════
const ACT: ArtCat = "action";
const footprint = (x: number, y: number, r: number, key: string) => (
  <g key={key} transform={`translate(${x} ${y}) rotate(${r})`}>
    <S w={2.5}><ellipse cx="0" cy="0" rx="3.4" ry="5.2" fill={C.brownL} /></S>
    <circle cx="-2.2" cy="-6.6" r="1.1" fill={C.brownL} /><circle cx="0" cy="-7.4" r="1.2" fill={C.brownL} /><circle cx="2.2" cy="-6.6" r="1.1" fill={C.brownL} />
  </g>
);
const note = (x: number, y: number, fill: string) => (<>
  <path d={`M${x + 3.2} ${y}v-10l5 1.6`} stroke={fill} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  <ellipse cx={x} cy={y} rx="3.4" ry="2.6" fill={fill} stroke="#fff" strokeWidth="1.5" style={{ paintOrder: "stroke" } as CSSProperties} />
</>);
const VERB_ART: Record<string, Art> = {
  "v:swim": { cat: ACT, draw: () => (<>
    <path d="M33 33c3-6 7-11 12-12" stroke="#fff" strokeWidth="8" strokeLinecap="round" fill="none" />
    <path d="M33 33c3-6 7-11 12-12" stroke={C.skin} strokeWidth="4.5" strokeLinecap="round" fill="none" />
    <S><circle cx="25" cy="31" r="7" fill={C.skin} /></S>
    <path d="M18 30a7 7 0 0 1 14 0Z" fill={C.red} />
    <rect x="19.5" y="30.2" width="11" height="3" rx="1.5" fill={C.blueD} /><circle cx="22.4" cy="31.7" r="1.2" fill={C.blueL} /><circle cx="27.6" cy="31.7" r="1.2" fill={C.blueL} />
    <S w={3}><path d="M7 38c4-3.5 7.5-3.5 11.5 0s7.5 3.5 11.5 0 7.5-3.5 11.5 0 7.5 3.5 11.5 0V47H7Z" fill={C.blue} /></S>
    <path d="M10 42.5c3-2 5.5-2 8.5 0M25 42.5c3-2 5.5-2 8.5 0M40 42.5c3-2 5.5-2 8.5 0" stroke={C.blueL} strokeWidth="1.5" strokeLinecap="round" fill="none" />
  </>) },
  "v:drive": { cat: ACT, draw: () => (<>
    <circle cx="30" cy="29" r="15.5" stroke="#fff" strokeWidth="10" fill="none" />
    <circle cx="30" cy="29" r="15.5" stroke={C.dark} strokeWidth="5.5" fill={C.blueXL} />
    <path d="M30 29 15.5 33M30 29l14.5 4M30 29v15" stroke={C.dark} strokeWidth="4.5" strokeLinecap="round" />
    <circle cx="30" cy="29" r="5.5" fill={GOLD} stroke="#fff" strokeWidth="2" />
    <path d="M19 19.5c2.5-2.6 6-4.2 9.5-4.4" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity=".7" />
  </>) },
  "v:speak": { cat: ACT, draw: () => (<>
    <S><path d="M17 11h17a7 7 0 0 1 7 7v4a7 7 0 0 1-7 7H22l-6 5v-5.4A7 7 0 0 1 10 22v-4a7 7 0 0 1 7-7Z" fill={C.blue} /></S>
    <path d="M17 18h17M17 23h11" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
    <S><path d="M30 27h14a6 6 0 0 1 6 6v3a6 6 0 0 1-6 6v4.5L39 42h-9a6 6 0 0 1-6-6v-3a6 6 0 0 1 6-6Z" fill={GOLD} /></S>
    <circle cx="32" cy="34.5" r="1.6" fill="#fff" /><circle cx="37" cy="34.5" r="1.6" fill="#fff" /><circle cx="42" cy="34.5" r="1.6" fill="#fff" />
  </>) },
  "v:cook": { cat: ACT, draw: () => (<>
    <path d="M22 17c-2.2-2.6 2-4.6 0-8M30 16c-2.2-2.6 2-4.6 0-8M38 17c-2.2-2.6 2-4.6 0-8" stroke={C.grayL} strokeWidth="2.2" strokeLinecap="round" fill="none" />
    <S><path d="M14 27h32v12a7 7 0 0 1-7 7H21a7 7 0 0 1-7-7Z" fill={C.red} /><rect x="8" y="29" width="7" height="4" rx="2" fill={C.dark} /><rect x="45" y="29" width="7" height="4" rx="2" fill={C.dark} /></S>
    <rect x="12" y="22.5" width="36" height="5" rx="2.5" fill={C.redD} stroke="#fff" strokeWidth="2" />
    <rect x="27" y="18.5" width="6" height="4.5" rx="2" fill={C.dark} />
    <path d="M18 33v6" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".6" />
  </>) },
  "v:play": { cat: ACT, draw: () => (<>
    <g transform="rotate(35 40 21)">
      <rect x="38.2" y="29" width="3.6" height="13" rx="1.8" fill={C.dark} stroke="#fff" strokeWidth="2" style={{ paintOrder: "stroke" } as CSSProperties} />
      <ellipse cx="40" cy="19" rx="8" ry="10.5" fill={C.yellowL} stroke="#fff" strokeWidth="6" />
      <ellipse cx="40" cy="19" rx="8" ry="10.5" fill={C.yellowL} stroke={C.coral} strokeWidth="2.6" />
      <path d="M36 11v16M40 9v20M44 11v16M33 15h14M32.5 19.5h15M33 24h14" stroke={C.coral} strokeWidth=".8" opacity=".6" />
    </g>
    <S><circle cx="23" cy="34" r="11" fill="#fff" /></S>
    <path d="M23 29.2l4.4 3.2-1.7 5.2h-5.4l-1.7-5.2Z" fill={C.dark} />
    <path d="M23 23v6.2M27.4 32.4l5.4-2M25.7 37.6l3.4 4.8M20.3 37.6l-3.4 4.8M18.6 32.4l-5.4-2" stroke={C.dark} strokeWidth="1.2" />
    <circle cx="23" cy="34" r="11" fill="none" stroke={C.grayL} strokeWidth="1" />
  </>) },
  "v:read": { cat: ACT, draw: () => (<>
    <S><path d="M8 17v28c8-2 15-1 22 3 7-4 14-5 22-3V17c-8-2-15-1-22 3-7-4-14-5-22-3Z" fill={C.blue} /></S>
    <path d="M11 15.5v26.5c7-1.6 13-.6 19 3V19c-6-3.6-12-4.6-19-3.5Z" fill="#fff" />
    <path d="M49 15.5v26.5c-7-1.6-13-.6-19 3V19c6-3.6 12-4.6 19-3.5Z" fill={C.grayXL} />
    <path d="M14 21.5c4-.6 8-.1 12 1.6M14 26.5c4-.6 8-.1 12 1.6M14 31.5c4-.6 8-.1 12 1.6M34 23.1c4-1.7 8-2.2 12-1.6M34 28.1c4-1.7 8-2.2 12-1.6M34 33.1c4-1.7 8-2.2 12-1.6" stroke={C.blueL} strokeWidth="1.6" strokeLinecap="round" fill="none" />
    <path d="M30 19v26" stroke={C.grayL} strokeWidth="1" />
  </>) },
  "v:write": { cat: ACT, draw: () => (<>
    <S><rect x="11" y="11" width="27" height="35" rx="3" fill="#fff" /></S>
    <path d="M16 18h17M16 23.5h17M16 29h12" stroke={C.blueL} strokeWidth="1.6" strokeLinecap="round" />
    <path d="M16 36c2-2.4 3.4-2.4 4.4 0s2.4 2.4 4.4 0 2.6-2 4 .6" stroke={C.blueD} strokeWidth="1.6" strokeLinecap="round" fill="none" />
    <g transform="rotate(38 40 28)">
      <S w={3}><rect x="36.5" y="10" width="7" height="25" rx="1.2" fill={C.yellow} /></S>
      <rect x="36.5" y="10" width="7" height="4" rx="1.2" fill={C.pink} /><rect x="36.5" y="14" width="7" height="2" fill={C.grayL} />
      <path d="M36.5 35 40 42l3.5-7Z" fill={C.skin} /><path d="M39 40l1 2 1-2Z" fill={C.dark} />
      <path d="M40 16v18" stroke={C.orange} strokeWidth="1" />
    </g>
  </>) },
  "v:run": { cat: ACT, draw: () => (<>
    <path d="M4 25h7M2 31h8M4 37h6" stroke={C.blueL} strokeWidth="2.4" strokeLinecap="round" />
    <S><path d="M13 39c0-7 2.6-13 7.6-15.6l6 4.2c4 2.8 10 4.2 16 5 4 .6 6.4 3 6.4 6.4V41H13Z" fill={C.orange} /></S>
    <path d="M12.5 40h37v2.6a3 3 0 0 1-3 3h-31a3 3 0 0 1-3-3Z" fill="#fff" stroke={C.grayL} strokeWidth="1.2" />
    <path d="M24 29l3 2M27 26.6l3 2M30.4 28.6l2.6 2" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M19 36c6 1.6 13 1.4 20-1" stroke={C.orangeD} strokeWidth="2" strokeLinecap="round" fill="none" />
  </>) },
  "v:jump": { cat: ACT, draw: () => (<>
    <path d="M26.5 24 19 13.5M33.5 24 41 13.5" stroke="#fff" strokeWidth="7.5" strokeLinecap="round" />
    <path d="M26.5 24 19 13.5M33.5 24 41 13.5" stroke={C.skin} strokeWidth="4" strokeLinecap="round" />
    <path d="M27 34.5l-6 3.4 3.6 5M33 34.5l6 3.4-3.6 5" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <path d="M27 34.5l-6 3.4 3.6 5M33 34.5l6 3.4-3.6 5" stroke={C.blueD} strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <S><rect x="24" y="21" width="12" height="15" rx="5" fill={C.orange} /><circle cx="30" cy="15" r="6" fill={C.skin} /></S>
    <path d="M24 14.6c0-4 2.8-6.4 6-6.4s6 2.4 6 6.4c-1.6-1.8-3.6-2.6-6-2.6s-4.4.8-6 2.6Z" fill={C.dark} />
    {eyes(15.6, 2.2)}{smile(18.2)}
    <path d="M13 26l-3-1M13 31H9.5M47 26l3-1M47 31h3.5" stroke={GOLD} strokeWidth="1.8" strokeLinecap="round" />
    <path d="M22 47.5h16" stroke={C.purpleL} strokeWidth="1.8" strokeLinecap="round" />
  </>) },
  "v:sing": { cat: ACT, draw: () => (<>
    <S><rect x="26" y="26" width="8" height="18" rx="3.5" fill={C.dark} /><circle cx="30" cy="19" r="9" fill={C.grayL} /></S>
    <path d="M23 16h14M22 20h16M24 24h12M27 11v16M33 11v16" stroke={C.gray} strokeWidth=".9" opacity=".7" />
    <rect x="25" y="26.5" width="10" height="3" rx="1.5" fill={GOLD} />
    {note(13, 27, C.blue)}{note(44, 21, C.pink)}
  </>) },
  "v:draw": { cat: ACT, draw: () => (<>
    <S><path d="M29 12c-10 0-18 7-18 16 0 8 6 15 13 15 3.4 0 4.6-2 4.6-4.4s1.2-4 4-4H38c5 0 8-3.2 8-7.4C46 19 38.6 12 29 12Z" fill={C.yellowL} /></S>
    <circle cx="21" cy="22" r="3" fill={C.red} /><circle cx="29.5" cy="18.5" r="3" fill={C.blue} /><circle cx="38" cy="21.5" r="3" fill={C.green} /><circle cx="19" cy="31" r="3" fill={GOLD} />
    <circle cx="25" cy="37" r="2.4" fill={C.brownL} opacity=".5" />
    <g transform="rotate(-40 44 36)">
      <S w={3}><rect x="42" y="26" width="4.5" height="18" rx="2" fill={C.brown} /></S>
      <rect x="42" y="23" width="4.5" height="4" fill={C.grayL} /><path d="M42 23c0-4 1.2-6.6 2.25-7.6 1.05 1 2.25 3.6 2.25 7.6Z" fill={C.purple} />
    </g>
  </>) },
  "v:fly": { cat: ACT, draw: () => (<>
    <S w={3}><path d="M26 29C21 17 12 13 6 15c4 5 9 13 19 18Z" fill={C.blueL} /><path d="M34 29c5-12 14-16 20-14-4 5-9 13-19 18Z" fill={C.blueL} /></S>
    <path d="M24.4 27C20 19.6 14 16.6 10 16.4M35.6 27c4.4-7.4 10.4-10.4 14.4-10.6" stroke={C.blue} strokeWidth="1.2" fill="none" />
    <S><ellipse cx="30" cy="33" rx="7.4" ry="10" fill={C.blue} /><circle cx="30" cy="21" r="6.4" fill={C.blue} /></S>
    <ellipse cx="30" cy="35" rx="4.2" ry="6.4" fill={C.blueXL} />
    <path d="M28 23.6h4L30 27Z" fill={GOLD} />
    <circle cx="27.6" cy="20.2" r="1.2" fill={C.dark} /><circle cx="32.4" cy="20.2" r="1.2" fill={C.dark} />
    <path d="M14 42h6M40 42h6M22 46h4M34 46h4" stroke={C.blueL} strokeWidth="1.8" strokeLinecap="round" />
  </>) },
  "v:walk": { cat: ACT, draw: () => (<>
    {footprint(16, 40, -12, "a")}{footprint(26, 31, 14, "b")}{footprint(35, 39, -12, "c")}{footprint(45, 28, 14, "d")}
    <path d="M10 48c10-2 30-12 44-24" stroke={C.brownL} strokeWidth="1" strokeDasharray="2 3" fill="none" opacity=".5" />
  </>) },
  "v:climb": { cat: ACT, draw: () => (<>
    <S><path d="M6 46 24 17l8 11 5-7 17 25Z" fill="#8FA3B8" /></S>
    <path d="M24 17l-4.4 7 2.4-1 2 2.4 2.4-2.4 2.2 1.4Z" fill="#fff" />
    <path d="M37 21l-2.6 3.8 1.6-.4 1.2 1.4 1.4-1.4 1.4.6Z" fill="#fff" />
    <path d="M20 46 28 33l4 6 3-4 9 11" fill="#6F8399" opacity=".55" />
    <path d="M24 17V5.5" stroke={C.dark} strokeWidth="1.8" strokeLinecap="round" />
    <path d="M24 5.5h9.5L30.5 9l3 3.4H24Z" fill={C.red} stroke="#fff" strokeWidth="1.4" style={{ paintOrder: "stroke" } as CSSProperties} />
  </>) },
  "v:see": { cat: ACT, draw: () => (<>
    <S><path d="M7 30c6-10 14-15 23-15s17 5 23 15c-6 10-14 15-23 15S13 40 7 30Z" fill="#fff" /></S>
    <circle cx="30" cy="30" r="9.5" fill={C.teal} /><circle cx="30" cy="30" r="4.6" fill={C.dark} />
    <circle cx="33" cy="26.6" r="2.2" fill="#fff" />
    <path d="M14 17.5l-2.6-3.4M22 13.4l-1.2-4M30 12v-4.2M38 13.4l1.2-4M46 17.5l2.6-3.4" stroke={C.dark} strokeWidth="2" strokeLinecap="round" />
  </>) },
  "v:drink": { cat: ACT, draw: () => (<>
    <path d="M33 30 40 8h5" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <path d="M33 30 40 8h5" stroke={C.red} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <S><path d="M17 15h26l-3.4 29a3 3 0 0 1-3 2.6H23.4a3 3 0 0 1-3-2.6Z" fill={C.blueXL} /></S>
    <path d="M18.6 25h22.8l-2.2 19a2.4 2.4 0 0 1-2.4 2.1H23.2a2.4 2.4 0 0 1-2.4-2.1Z" fill={GOLD} />
    <rect x="24" y="27" width="6" height="6" rx="1.4" fill="#fff" opacity=".55" />
    <path d="M22 18l1.6 20" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" opacity=".8" />
  </>) },
  "v:eat": { cat: ACT, draw: () => (<>
    <S w={3}><path d="M7 14v9a3 3 0 0 0 2.2 2.9V44a1.8 1.8 0 0 0 3.6 0V25.9A3 3 0 0 0 15 23v-9" fill="none" /></S>
    <path d="M7 14v9a3 3 0 0 0 2.2 2.9V44a1.8 1.8 0 0 0 3.6 0V25.9A3 3 0 0 0 15 23v-9M11 14v8" stroke={C.gray} strokeWidth="1.8" strokeLinecap="round" fill="none" />
    <S><ellipse cx="53" cy="20" rx="4" ry="6" fill={C.grayL} /><rect x="51.4" y="25" width="3.2" height="20" rx="1.6" fill={C.grayL} /></S>
    <S><ellipse cx="31" cy="33" rx="16.5" ry="11" fill="#fff" /></S>
    <ellipse cx="31" cy="33" rx="11.5" ry="7" fill={C.grayXL} />
    <path d="M22 33c0-4.4 4-7 9-7s9 2.6 9 7Z" fill={C.yellowL} stroke="#E8D3A8" strokeWidth="1" />
    <circle cx="27" cy="29.6" r="2.4" fill={C.red} /><path d="M33 28c2-2.6 5-2.6 6.4-1-1.6 2.4-4.4 2.6-6.4 1Z" fill={C.greenL} />
  </>) },
  "v:go": { cat: ACT, draw: () => (<>
    <S><rect x="27.5" y="20" width="5" height="27" rx="2" fill={C.brownL} /></S>
    <S><path d="M12 11h28l8 7.5-8 7.5H12a2 2 0 0 1-2-2V13a2 2 0 0 1 2-2Z" fill={C.green} /></S>
    <path d="M17 18.5h17M29 13.6l5 4.9-5 4.9" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </>) },
  "v:like": { cat: ACT, draw: () => (<>
    <S><path d="M30 46C16 37 9.5 29.6 9.5 21.6c0-6 4.6-10.4 10.4-10.4 4.2 0 7.6 2.4 10.1 6 2.5-3.6 5.9-6 10.1-6 5.8 0 10.4 4.4 10.4 10.4C50.5 29.6 44 37 30 46Z" fill={C.red} /></S>
    <path d="M16 19.4c.6-2.6 2.6-4.2 5-4.2" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity=".75" />
    <path d="M47 8l1.1 3 3 1.1-3 1.1L47 16.2l-1.1-3-3-1.1 3-1.1Z" fill={GOLD} />
  </>) },
  "v:study": { cat: ACT, draw: () => (<>
    <S><rect x="10" y="36" width="36" height="9" rx="2" fill={C.blue} /><rect x="13" y="27" width="32" height="9" rx="2" fill={C.green} /></S>
    <path d="M13 40.5h30M16 31.5h26" stroke="#fff" strokeWidth="1.4" opacity=".7" />
    <rect x="42" y="37.5" width="3" height="6" fill="#fff" opacity=".9" /><rect x="40" y="28.5" width="3" height="6" fill="#fff" opacity=".9" />
    <S w={3}><path d="M29 11 46 18 29 25 12 18Z" fill={C.dark} /></S>
    <path d="M18 20.6v4.6c3 2.6 7 3.6 11 3.6s8-1 11-3.6v-4.6L29 25Z" fill={C.dark} />
    <path d="M44 18.6v7" stroke={GOLD} strokeWidth="1.6" strokeLinecap="round" /><circle cx="44" cy="26.4" r="1.6" fill={GOLD} />
  </>) },
  "v:wake up": { cat: ACT, draw: () => (<>
    <S w={3}><circle cx="18.5" cy="15" r="5.4" fill={GOLD} /><circle cx="41.5" cy="15" r="5.4" fill={GOLD} /></S>
    <path d="M21 45l2.6-4M39 45l-2.6-4" stroke={C.dark} strokeWidth="2.6" strokeLinecap="round" />
    <S><circle cx="30" cy="30" r="14.5" fill={C.red} /></S>
    <circle cx="30" cy="30" r="10.8" fill="#fff" />
    <path d="M30 30v-7M30 30l5 3" stroke={C.dark} strokeWidth="2" strokeLinecap="round" />
    <circle cx="30" cy="30" r="1.5" fill={C.dark} />
    <path d="M30 20.6v1.4M39.4 30H38M30 39.4V38M20.6 30H22" stroke={C.grayL} strokeWidth="1.4" strokeLinecap="round" />
    <path d="M9 24l-3-1.6M9 30H5.5M51 24l3-1.6M51 30h3.5" stroke={C.red} strokeWidth="1.8" strokeLinecap="round" />
  </>) },
  "v:watch": { cat: ACT, draw: () => (<>
    <path d="M24 8l6 5 6-5" stroke={C.dark} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <S><rect x="9" y="13" width="42" height="28" rx="5" fill={C.dark} /></S>
    <rect x="12.5" y="16.5" width="35" height="21" rx="2.6" fill={C.blue} />
    <path d="M27 22v10l8.4-5Z" fill="#fff" />
    <path d="M15 19.5l4-2.5" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity=".6" />
    <path d="M22 41l-3 6M38 41l3 6" stroke={C.dark} strokeWidth="2.6" strokeLinecap="round" />
  </>) },
  "v:work": { cat: ACT, draw: () => (<>
    <path d="M23 20v-4a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4" stroke="#fff" strokeWidth="7" fill="none" />
    <path d="M23 20v-4a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4" stroke={C.brownD} strokeWidth="3" fill="none" />
    <S><rect x="9" y="19" width="42" height="27" rx="4.5" fill="#A56A32" /></S>
    <path d="M9 29.5h42" stroke={C.brownD} strokeWidth="1.6" />
    <rect x="26" y="26.5" width="8" height="6.5" rx="1.6" fill={GOLD} stroke="#fff" strokeWidth="1.4" />
    <path d="M13 23h6" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".5" />
  </>) },
  "v:sleep": { cat: ACT, draw: () => (<>
    <S><path d="M36 12.5a17 17 0 1 0 13 25.5A14.6 14.6 0 0 1 36 12.5Z" fill={C.yellow} /></S>
    <path d="M24 22c-1.2 3-1.4 7-.4 10" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".6" />
    <path d="M40.5 13h6.5l-6.5 7.6h6.5M48.5 5.5h4.4l-4.4 5h4.4" stroke={C.purple} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <circle cx="12" cy="13" r="1.4" fill={C.purpleL} /><circle cx="51" cy="28" r="1.2" fill={C.purpleL} />
  </>) },
  "v:teach": { cat: ACT, draw: () => (<>
    <path d="M17 42l-4 6M43 42l4 6" stroke={C.brown} strokeWidth="2.6" strokeLinecap="round" />
    <S><rect x="7" y="10" width="46" height="31" rx="3" fill={C.brownL} /></S>
    <rect x="10" y="13" width="40" height="25" rx="1.6" fill="#2F6B4F" />
    <text x="15" y="27" fontSize="10.5" fontWeight="800" fill="#fff" fontFamily="Arial, sans-serif">ABC</text>
    <path d="M15 32.5h16M35 30.5h10" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity=".7" />
    <path d="M38 24.6l2.4 2.4 4.6-5" stroke={GOLD} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <rect x="10" y="38" width="40" height="2.6" rx="1.3" fill={C.brown} />
  </>) },
  "v:wash": { cat: ACT, draw: () => (<>
    <S><rect x="15" y="27" width="30" height="16" rx="7" fill={C.pinkL} /></S>
    <rect x="19" y="30" width="22" height="4" rx="2" fill="#fff" opacity=".6" />
    {[[18, 20, 5], [27, 15, 4], [35, 19, 6], [45, 13, 3.4], [12, 13, 3], [24, 8, 2.6]].map(([x, y, r], i) => (
      <g key={i}><circle cx={x} cy={y} r={r} fill="#fff" stroke={C.blueL} strokeWidth="1.4" /><circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.25} fill={C.blueL} /></g>
    ))}
  </>) },
  "v:fix": { cat: ACT, draw: () => (<>
    <g transform="rotate(45 30 30)">
      <S w={3}><rect x="27.4" y="17" width="5.2" height="28" rx="2.6" fill={C.grayL} /><circle cx="30" cy="14" r="8" fill={C.grayL} /></S>
      <rect x="27.2" y="4" width="5.6" height="9.4" rx="1.2" fill="#E4F4F7" />
      <circle cx="30" cy="40.5" r="1.4" fill={C.gray} />
    </g>
    <g transform="rotate(-45 30 30)">
      <S w={3}><rect x="26" y="31" width="8" height="15" rx="3" fill={C.red} /></S>
      <rect x="28.8" y="12" width="2.4" height="19" fill={C.gray} /><path d="M28.6 12.4l1.4-3 1.4 3Z" fill={C.gray} />
      <path d="M28.4 34v9M31.6 34v9" stroke={C.redD} strokeWidth="1" />
    </g>
  </>) },
  "v:carry": { cat: ACT, draw: () => (<>
    <S><rect x="14" y="12" width="32" height="26" rx="2.5" fill="#D9A066" /></S>
    <path d="M14 19h32" stroke="#B97F45" strokeWidth="1.4" /><rect x="26" y="12" width="8" height="7" fill={C.yellowL} opacity=".8" />
    <path d="M6 48c2-6 6-10 11-11.4M54 48c-2-6-6-10-11-11.4" stroke="#fff" strokeWidth="10" strokeLinecap="round" fill="none" />
    <path d="M6 48c2-6 6-10 11-11.4M54 48c-2-6-6-10-11-11.4" stroke={C.blue} strokeWidth="6.5" strokeLinecap="round" fill="none" />
    <S w={2.5}><ellipse cx="18.5" cy="36" rx="4.6" ry="3.4" fill={C.skin} /><ellipse cx="41.5" cy="36" rx="4.6" ry="3.4" fill={C.skin} /></S>
  </>) },
};
VERB_ART["v:ride"] = { cat: ACT, draw: () => ART.bike.draw() };
VERB_ART["v:live"] = { cat: ACT, draw: () => ART.house.draw() };
Object.assign(ART, VERB_ART);

/** معنى الفعل بالعربي (مصدر محايد — ما يكشف الفاعل ولا الـ s) */
export const VERB_AR: Record<string, string> = {
  swim: "السباحة", drive: "القيادة", speak: "التحدّث", cook: "الطبخ", ride: "الركوب", play: "اللعب", read: "القراءة",
  write: "الكتابة", run: "الجري", jump: "القفز", sing: "الغناء", draw: "الرسم", fly: "الطيران", walk: "المشي",
  climb: "التسلّق", see: "الرؤية", drink: "الشرب", eat: "الأكل", go: "الذهاب", like: "الحب", live: "السكن",
  study: "الدراسة", "wake up": "الاستيقاظ", watch: "المشاهدة", work: "العمل", sleep: "النوم", teach: "التدريس",
  wash: "الغسل", fix: "الإصلاح", carry: "الحمل",
};
/** رسمة الفعل (إن وُجدت): مفتاحها + الكلمة والمعنى للبطاقة */
export function verbArt(verb?: string): { key: string; en: string; ar: string } | null {
  if (!verb || !ART[`v:${verb}`]) return null;
  return { key: `v:${verb}`, en: verb, ar: VERB_AR[verb] ?? verb };
}

// أسماء بصيغة الجمع في البنوك → نرسم الشي الواحد (ما نكشف الجواب)
const ALIAS: Record<string, string> = { covers: "cover", doors: "door", gardens: "garden", leaves: "leaf" };

/** فيه رسمة لهذي الكلمة (بهذا المعنى)؟ */
export function hasVocabArt(en: string, ar?: string): boolean {
  const a = ART[ALIAS[en] ?? en];
  return !!a && (!a.ar || !ar || a.ar.includes(ar));
}

/** رسمة الكلمة داخل مربع فئتها */
export function VocabArt({ word, size = 52, ar, bare }: { word: string; size?: number; ar?: string; bare?: boolean }) {
  const key = ALIAS[word] ?? word;
  const a = ART[key];
  if (!a || (a.ar && ar && !a.ar.includes(ar))) return null;
  const [bg, sh] = CAT[a.cat];
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" role="img" aria-label={word} style={{ flexShrink: 0, display: "block" }}>
      {!bare && <rect x="2" y="2" width="56" height="56" rx="16" fill={bg} />}
      <ellipse cx="30" cy="49" rx="16" ry="3" fill={bare ? "#0F2A3A" : sh} opacity={bare ? 0.08 : 1} />
      {a.draw()}
    </svg>
  );
}

/** مجموعة في مربع واحد: نفس الشي مكرر (الجمع: الأكواب = ٣ أكواب) أو أكثر من شخص (أبي وأخي) */
export function GroupArt({ words, size = 52, bare }: { words: string[]; size?: number; bare?: boolean }) {
  const list = words.map(w => ALIAS[w] ?? w).filter(k => ART[k]);
  if (!list.length) return null;
  if (list.length === 1) return <VocabArt word={list[0]} size={size} bare={bare} />;
  const [bg, sh] = CAT[ART[list[0]].cat];
  // أماكن القطع (الخلفية أولاً ثم الأمام) — حول مركز ٣٠،٣٠
  const spots = list.length === 2
    ? [{ x: 19.5, y: 31, s: 0.66 }, { x: 40.5, y: 31, s: 0.66 }]
    : [{ x: 18, y: 27, s: 0.56 }, { x: 42, y: 27, s: 0.56 }, { x: 30, y: 33, s: 0.6 }];
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" role="img" aria-label={words.join(" ")} style={{ flexShrink: 0, display: "block" }}>
      {!bare && <rect x="2" y="2" width="56" height="56" rx="16" fill={bg} />}
      <ellipse cx="30" cy="49" rx="20" ry="3.2" fill={bare ? "#0F2A3A" : sh} opacity={bare ? 0.08 : 1} />
      {list.slice(0, 3).map((k, i) => (
        <g key={i} transform={`translate(${spots[i].x} ${spots[i].y}) scale(${spots[i].s}) translate(-30 -30)`}>{ART[k].draw()}</g>
      ))}
    </svg>
  );
}

/** رسمة الفاعل في قاعدة الضمائر — «(الأكواب) هي نظيفة» يصير واضح إن الكلام عن الأكواب */
const SUBJ_ART: Record<string, string[]> = {
  "Ahmed": ["man"], "Khalid": ["man"], "My father": ["man"], "My uncle": ["man"], "My brother": ["brother"],
  "Sara": ["woman"], "Noura": ["woman"], "My mother": ["woman"], "My grandmother": ["lady"], "My sister": ["sister"],
  "The teacher": ["teacher"],
  "My friends": ["friend"], "The students": ["student", "student", "student"],
  "The girls": ["girl", "girl", "girl"], "The children": ["child", "child", "child"], "The boys": ["boy", "boy", "boy"],
  "Ahmed and Sara": ["man", "woman"], "My mother and my sister": ["woman", "sister"], "My father and my brother": ["man", "brother"],
  "The room": ["room"], "The car": ["car"], "The book": ["book"], "The phone": ["phone"], "The coffee": ["cup"],
  "The cat": ["cat"], "The dog": ["dog"],
  "The bags": ["bag", "bag", "bag"], "The cars": ["car", "car", "car"], "The cups": ["cup", "cup", "cup"], "The birds": ["bird", "bird", "bird"],
};
export function subjectArt(subj?: string): string[] | null {
  const w = subj ? SUBJ_ART[subj] : undefined;
  return w && w.every(k => ART[k]) ? w : null;
}

/** كل الكلمات المرسومة (لصفحة المراجعة والاختبارات) */
export const VOCAB_ART_WORDS = Object.keys(ART).filter(k => !k.startsWith("v:"));
export const VERB_ART_WORDS = Object.keys(ART).filter(k => k.startsWith("v:"));
