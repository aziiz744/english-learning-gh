import { useId, type ReactNode, type CSSProperties } from "react";

// ════════════════════════════════════════════════════════════════
//  محرّك مشاهد حروف المكان — يركّب المشهد من ٣ قطع:
//    الشي (قطة · كلب · كرة · كتاب) + المرجع (طاولة · كرسي · سرير · كنبة · صندوق · حقيبة · نبتة)
//    + الحرف (on · under · in · next to · behind · in front of · between)
//  كل قطعة مرسومة حول نقطة «القاعدة» (منتصف الأسفل)، ولكل مرجع مقاساته:
//  سطحه (للـ on)، والفراغ تحته (للـ under)، وفتحته (للـ in) — فالتركيب دقيق دائماً.
//  الترتيب يحدّد العمق: «behind» يُرسم قبل المرجع، و«in front of» بعده.
// ════════════════════════════════════════════════════════════════

import type { Prep, TargetId, RefId, SceneSpec } from "@/grammar/scene-types";
export type { Prep, TargetId, RefId, SceneSpec };

const W = "#fff";
const ST: CSSProperties = { paintOrder: "stroke" };
const S = ({ children, w = 3.4 }: { children: ReactNode; w?: number }) => (
  <g stroke={W} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" style={ST}>{children}</g>
);
const shadow = (w: number, x = 0) => (<>
  <ellipse cx={x} cy={1.4} rx={w / 2 + 3} ry={Math.max(3, w / 13)} fill="#7A4E1E" opacity={0.09} />
  <ellipse cx={x} cy={1.2} rx={w / 2 - 1} ry={Math.max(2, w / 20)} fill="#7A4E1E" opacity={0.16} />
</>);

// ═════════ الأشياء (الهدف) ═════════
interface Target { h: number; w: number; draw: (opts: { peek?: boolean }) => ReactNode }
export const TARGETS: Record<TargetId, Target & { en: string; ar: string; g: "m" | "f" }> = {
  cat: { en: "cat", ar: "القطة", g: "f", h: 40, w: 30, draw: () => (<>
    <path d="M9 -3c9 0 11-9 6-15" stroke={W} strokeWidth="7" strokeLinecap="round" fill="none" />
    <path d="M9 -3c9 0 11-9 6-15" stroke="#E58E1A" strokeWidth="4" strokeLinecap="round" fill="none" />
    <S><path d="M-12 0c0-11 5-17 12-17s12 6 12 17Z" fill="#EF9F27" />
      <path d="M-10-27l-1-9.5 7.6 5ZM10-27l1-9.5-7.6 5Z" fill="#EF9F27" />
      <circle cx="0" cy="-24" r="10" fill="#EF9F27" /></S>
    <path d="M12 0c0-6-1.6-11-4.6-14 2.4 4 3 9 3 14Z" fill="#D98714" />
    <path d="M-8.8-33.6l-.4-1.8 2.2 1.5ZM8.8-33.6l.4-1.8-2.2 1.5Z" fill="#F4C0D1" />
    <ellipse cx="0" cy="-6" rx="5.2" ry="7" fill="#FCEFD9" />
    <path d="M-5 -30.5c1.4-1 3-1.2 4-.6M5 -30.5c-1.4-1-3-1.2-4-.6" stroke="#D98714" strokeWidth="1.2" strokeLinecap="round" />
    <ellipse cx="-3.7" cy="-25" rx="1.6" ry="1.9" fill="#2C2C2C" /><ellipse cx="3.7" cy="-25" rx="1.6" ry="1.9" fill="#2C2C2C" />
    <circle cx="-3.2" cy="-25.6" r=".55" fill={W} /><circle cx="4.2" cy="-25.6" r=".55" fill={W} />
    <path d="M-1.2-21.2h2.4l-1.2 1.3Z" fill="#D4537E" />
    <path d="M0-19.9c-.4 1-1.6 1.3-2.4.7M0-19.9c.4 1 1.6 1.3 2.4.7" stroke="#8A4B0F" strokeWidth=".8" strokeLinecap="round" fill="none" />
    <path d="M-6-21h-5M-6-19.4l-4.4 1.4M6-21h5M6-19.4l4.4 1.4" stroke={W} strokeWidth=".8" strokeLinecap="round" />
    <path d="M-5 0v-4M5 0v-4" stroke="#D98714" strokeWidth="1.2" strokeLinecap="round" />
  </>) },
  dog: { en: "dog", ar: "الكلب", g: "m", h: 42, w: 32, draw: () => (<>
    <path d="M10-6c7-2 9-8 7-12" stroke={W} strokeWidth="6.5" strokeLinecap="round" fill="none" />
    <path d="M10-6c7-2 9-8 7-12" stroke="#A56A32" strokeWidth="3.6" strokeLinecap="round" fill="none" />
    <S><path d="M-12 0c0-11 5-18 12-18s12 7 12 18Z" fill="#C9935A" />
      <path d="M0-41c7.4 0 11.4 5.2 11.4 11.6 0 7.4-5 12.4-11.4 12.4s-11.4-5-11.4-12.4C-11.4-35.8-7.4-41 0-41Z" fill="#C9935A" />
      <path d="M-9.5-38c-4.4.4-6.2 6.2-5 12.4 3.4 1 6-2.4 6.8-7.4ZM9.5-38c4.4.4 6.2 6.2 5 12.4-3.4 1-6-2.4-6.8-7.4Z" fill="#854F0B" /></S>
    <path d="M12 0c0-7-2-12-5-15 2.2 4.4 2.6 9.6 2.6 15Z" fill="#A56A32" />
    <ellipse cx="0" cy="-23.4" rx="6.4" ry="5" fill="#F1DDC4" />
    <ellipse cx="0" cy="-26" rx="2.5" ry="1.8" fill="#2C2C2C" />
    <path d="M0-24.2v2M-2.6-21.2c1.4 1.2 3.8 1.2 5.2 0" stroke="#633806" strokeWidth="1" strokeLinecap="round" fill="none" />
    <ellipse cx="-4.4" cy="-31" rx="1.7" ry="2" fill="#2C2C2C" /><ellipse cx="4.4" cy="-31" rx="1.7" ry="2" fill="#2C2C2C" />
    <circle cx="-3.9" cy="-31.6" r=".55" fill={W} /><circle cx="4.9" cy="-31.6" r=".55" fill={W} />
    <path d="M-6-17.6h12" stroke="#E24B4A" strokeWidth="2.6" strokeLinecap="round" /><circle cx="0" cy="-15.8" r="1.7" fill="#EF9F27" />
    <ellipse cx="0" cy="-7" rx="5" ry="5.6" fill="#E3C3A0" />
  </>) },
  ball: { en: "ball", ar: "الكرة", g: "f", h: 18, w: 18, draw: () => (<>
    <S><circle cx="0" cy="-9" r="9" fill={W} /></S>
    <path d="M0-18c-3.6 2.2-5.4 5.5-5.4 9S-3.6-2.2 0 0c-5 0-9-4-9-9s4-9 9-9Z" fill="#E24B4A" />
    <path d="M0-18c3.6 2.2 5.4 5.5 5.4 9S3.6-2.2 0 0c5 0 9-4 9-9s-4-9-9-9Z" fill="#378ADD" />
    <path d="M0-18c-1.7 2.2-2.4 5.5-2.4 9S-1.7-2.2 0 0c1.7-2.2 2.4-5.5 2.4-9S1.7-15.8 0-18Z" fill="#FAC775" />
    <circle cx="0" cy="-17.2" r="1.6" fill={W} />
    <path d="M-6-13c.8-1.6 2-2.8 3.4-3.4" stroke={W} strokeWidth="1.4" strokeLinecap="round" fill="none" opacity=".8" />
  </>) },
  book: { en: "book", ar: "الكتاب", g: "m", h: 26, w: 22, draw: () => (<>
    <S><path d="M-10-26h17a3 3 0 0 1 3 3V0H-10Z" fill="#378ADD" /></S>
    <path d="M7-26a3 3 0 0 1 3 3V0H7Z" fill={W} /><path d="M7.8-22v19M9.2-22v19" stroke="#B5D4F4" strokeWidth=".6" />
    <rect x="-10" y="-26" width="4" height="26" rx="1" fill="#185FA5" />
    <rect x="-3.6" y="-20" width="8.4" height="6" rx="1.4" fill="#E6F1FB" />
    <path d="M-1.8-17.6h5" stroke="#378ADD" strokeWidth="1" strokeLinecap="round" />
    <path d="M2-26v7l1.8-1.4 1.8 1.4v-7" fill="#EF9F27" />
  </>) },
};

// ═════════ المراجع (الأثاث) ═════════
interface Ref {
  en: string; ar: string; g: "m" | "f";
  w: number; h: number;               // العرض والارتفاع الكلّي
  top?: number;                        // ارتفاع السطح (on)
  under?: [number, number];            // [ارتفاع الفراغ تحته، عرضه] (under)
  inside?: { lift: number; rim: number };  // in: مستوى قاعدة الشي داخله، وارتفاع الحافة الأمامية
  back?: (o: { open?: boolean }) => ReactNode;   // الطبقة الخلفية (تُرسم قبل الشي في in)
  draw: (o: { open?: boolean }) => ReactNode;    // الطبقة الأمامية
}
const WOOD = "#C9935A", WOOD_D = "#A06A34", WOOD_L = "#E3C3A0", LEG = "#7A4A1C";

export const REFS: Record<RefId, Ref> = {
  table: { en: "table", ar: "الطاولة", g: "f", w: 128, h: 52, top: 52, under: [42, 104], draw: () => (<>
    <path d="M-48-44v42M48-44v42" stroke={W} strokeWidth="8.5" strokeLinecap="round" />
    <path d="M-40-44v36M40-44v36" stroke="#5E3812" strokeWidth="4" strokeLinecap="round" />
    <path d="M-48-44v42M48-44v42" stroke={LEG} strokeWidth="5" strokeLinecap="round" />
    <S><rect x="-64" y="-52" width="128" height="10" rx="3.5" fill={WOOD} /></S>
    <rect x="-64" y="-46" width="128" height="4" rx="2" fill={WOOD_D} />
    <path d="M-58-49h60" stroke={WOOD_L} strokeWidth="1.8" strokeLinecap="round" />
  </>) },
  chair: { en: "chair", ar: "الكرسي", g: "m", w: 56, h: 82, top: 38, under: [30, 44], draw: () => (<>
    <path d="M-20-34v32M20-34v32" stroke={W} strokeWidth="8" strokeLinecap="round" />
    <path d="M-20-34v32M20-34v32" stroke={LEG} strokeWidth="4.6" strokeLinecap="round" />
    <S><rect x="-22" y="-82" width="44" height="42" rx="7" fill={WOOD} /></S>
    <rect x="-16" y="-76" width="32" height="30" rx="5" fill="#E24B4A" />
    <path d="M-11-71h10" stroke="#F7C1C1" strokeWidth="2" strokeLinecap="round" />
    <S><rect x="-28" y="-40" width="56" height="9" rx="3.5" fill={WOOD_D} /></S>
    <path d="M-24-37.6h26" stroke={WOOD} strokeWidth="1.6" strokeLinecap="round" />
  </>) },
  bed: { en: "bed", ar: "السرير", g: "m", w: 150, h: 64, top: 36, under: [14, 120], draw: () => (<>
    <path d="M-64-12v11M64-12v11" stroke={W} strokeWidth="7.5" strokeLinecap="round" />
    <path d="M-64-12v11M64-12v11" stroke={LEG} strokeWidth="4.4" strokeLinecap="round" />
    <S><path d="M-75-64a6 6 0 0 1 12 0v52h-12Z" fill={WOOD_D} /><rect x="-72" y="-28" width="144" height="16" rx="4" fill={WOOD} /></S>
    <rect x="-64" y="-38" width="134" height="12" rx="5" fill="#E6F1FB" />
    <rect x="-61" y="-46" width="28" height="11" rx="5" fill={W} stroke="#E6F1FB" strokeWidth="1" />
    <path d="M-26-38h96v10a3 3 0 0 1-3 3h-93Z" fill="#378ADD" /><path d="M-26-38h96v4h-96Z" fill="#85B7EB" />
    <circle cx="40" cy="-31" r="1.6" fill="#EF9F27" /><circle cx="54" cy="-31" r="1.6" fill="#EF9F27" />
  </>) },
  sofa: { en: "sofa", ar: "الكنبة", g: "f", w: 140, h: 60, top: 30, draw: () => (<>
    <path d="M-56-6v5M56-6v5" stroke={W} strokeWidth="7" strokeLinecap="round" /><path d="M-56-6v5M56-6v5" stroke={LEG} strokeWidth="4" strokeLinecap="round" />
    <S><rect x="-60" y="-60" width="120" height="36" rx="12" fill="#7F77DD" />
      <rect x="-70" y="-42" width="22" height="36" rx="9" fill="#6A62C9" /><rect x="48" y="-42" width="22" height="36" rx="9" fill="#6A62C9" />
      <rect x="-50" y="-32" width="100" height="26" rx="6" fill="#534AB7" /></S>
    <path d="M-50-32h100v8h-100Z" fill="#7F77DD" opacity=".9" /><path d="M0-32v26" stroke="#3C3489" strokeWidth="1.4" opacity=".6" />
    <path d="M-50-54h30" stroke="#AFA9EC" strokeWidth="2.4" strokeLinecap="round" />
    <S w={2.4}><rect x="-44" y="-50" width="20" height="16" rx="5" fill="#EF9F27" /></S>
  </>) },
  box: { en: "box", ar: "الصندوق", g: "m", w: 64, h: 48, top: 48, inside: { lift: 22, rim: 48 },
    back: ({ open }) => open ? (<>
      <path d="M-30-48l-14-10 6-7 16 11ZM30-48l14-10-6-7-16 11Z" fill="#C08447" stroke={W} strokeWidth="2.6" strokeLinejoin="round" />
      <rect x="-30" y="-50" width="60" height="6" rx="2" fill="#8B5A2B" />
    </>) : null,
    draw: ({ open }) => (<>
      <S><rect x="-32" y="-48" width="64" height="48" rx="3" fill="#D9A066" /></S>
      <rect x="-32" y="-48" width="64" height="9" fill="#C08447" />
      {open ? <path d="M-32-48h64" stroke="#8B5A2B" strokeWidth="1.4" /> : <path d="M-7-48h14v12l-7-3.4-7 3.4Z" fill="#FAEEDA" />}
      <path d="M-26-30v22" stroke="#E9C38B" strokeWidth="2" strokeLinecap="round" />
      <path d="M18-10h8" stroke="#8B5A2B" strokeWidth="1.4" strokeLinecap="round" opacity=".6" />
    </>) },
  bag: { en: "bag", ar: "الحقيبة", g: "f", w: 52, h: 46, inside: { lift: 16, rim: 40 },
    back: () => (<path d="M-14-40v-8a14 14 0 0 1 28 0v8" stroke={W} strokeWidth="7" fill="none" />),
    draw: () => (<>
      <path d="M-14-40v-8a14 14 0 0 1 28 0v8" stroke="#A32D2D" strokeWidth="3.6" fill="none" />
      <S><path d="M-24-40h48l-3 36a4 4 0 0 1-4 4h-34a4 4 0 0 1-4-4Z" fill="#E24B4A" /></S>
      <path d="M-24-40h48v6h-48Z" fill="#A32D2D" />
      <rect x="-5" y="-30" width="10" height="7" rx="2" fill="#EF9F27" />
      <path d="M-17-20v12" stroke="#F7C1C1" strokeWidth="2" strokeLinecap="round" />
    </>) },
  plant: { en: "plant", ar: "النبتة", g: "f", w: 56, h: 72, draw: () => (<>
    <S><path d="M0-30c-10-6-24-6-28 4 10 2 20 2 28-4ZM0-30c10-8 26-10 30 0-10 3-20 4-30 0ZM0-34c-4-14-1-28 8-36 4 12 2 26-8 36ZM0-34c-9-10-12-24-8-34 8 6 12 20 8 34ZM0-30c-14 0-24 8-24 16 10-2 18-8 24-16ZM0-30c14 0 24 8 24 16-10-2-18-8-24-16Z" fill="#639922" /></S>
    <path d="M0-30c-4-12-1-24 7-32M0-30c-6-8-8-20-6-30" stroke="#97C459" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    <S><path d="M-17-30h34l-4 27a3.5 3.5 0 0 1-3.5 3h-19a3.5 3.5 0 0 1-3.5-3Z" fill="#D85A30" /></S>
    <rect x="-18" y="-31" width="36" height="7" rx="2" fill="#993C1D" />
    <path d="M-10-18v10" stroke="#F0997B" strokeWidth="2" strokeLinecap="round" />
  </>) },
};

// ═════════ المشهد ═════════
const ZOOM = 1.3;


/** خلفية الغرفة: جدار + أرضية خشب + نافذة ولوحة — هادئة حتى يبقى التركيز على الأشياء */
function Room({ tint }: { tint: number }) {
  const walls = ["#FBF3E6", "#EEF5FB", "#F3F0FC", "#EEF7EC"];
  const wall = walls[tint % walls.length];
  return (<>
    <rect x="0" y="0" width="240" height="150" fill={wall} />
    <rect x="0" y="88" width="240" height="4" fill="#fff" opacity=".7" />
    <path d="M0 92h240" stroke="#E2D2BA" strokeWidth=".8" opacity=".7" />
    <rect x="0" y="122" width="240" height="28" fill="#EBCF9F" />
    <path d="M0 122h240" stroke="#fff" strokeWidth="3" />
    {[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M${12 + i * 46} 126l-6 24`} stroke="#DDBB84" strokeWidth="1" />)}
    <path d="M0 136h240" stroke="#DDBB84" strokeWidth=".8" opacity=".7" />
    {/* نافذة */}
    <g transform="translate(26 18)">
      <rect x="0" y="0" width="40" height="34" rx="3" fill="#CFE6F8" stroke="#fff" strokeWidth="3" />
      <path d="M20 0v34M0 17h40" stroke="#fff" strokeWidth="2" />
      <circle cx="30" cy="9" r="4" fill="#FAC775" opacity=".9" />
      <path d="M-4-3c6 8 6 30 0 40h8c-2-10-2-30 0-40Z" fill="#F0997B" opacity=".85" /><path d="M44-3c-6 8-6 30 0 40h-8c2-10 2-30 0-40Z" fill="#F0997B" opacity=".85" />
      <rect x="-6" y="-5" width="52" height="3" rx="1.5" fill="#C9935A" />
    </g>
    {/* لوحة */}
    <g transform="translate(184 22)">
      <rect x="0" y="0" width="30" height="24" rx="2" fill="#fff" stroke="#E3C3A0" strokeWidth="2" />
      <path d="M4 19l7-8 5 5 4-4 6 7Z" fill="#97C459" /><circle cx="21" cy="7" r="3" fill="#EF9F27" />
    </g>
  </>);
}

const at = (x: number, y: number, s: number, node: ReactNode, key?: string) => <g key={key} transform={`translate(${x} ${y}) scale(${s})`}>{node}</g>;

/** يرسم المشهد كامل — y=122 هو الأرض */
export function SceneArt({ spec, width = 300, tint = 0 }: { spec: SceneSpec; width?: number | string; tint?: number }) {
  const clip = `sc${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const T = TARGETS[spec.target], R = REFS[spec.ref];
  const FLOOR = 122;
  const layers: ReactNode[] = [];
  const s = 1;                                     // مقياس المرجع
  const ts = spec.target === "ball" ? 1 : 0.95;    // مقياس الشي
  const tgt = (x: number, y: number, sc = ts, key = "t") => at(x, y, sc, <>{shadow(T.w * 1.1)}{T.draw({})}</>, key);
  const ref = (id: RefId, x: number, key: string, open = false) => {
    const r = REFS[id];
    return at(x, FLOOR, s, <>{shadow(r.w * 0.95)}{r.back?.({ open })}{r.draw({ open })}</>, key);
  };

  switch (spec.prep) {
    case "on": {
      layers.push(ref(spec.ref, 120, "r"));
      const dx = spec.ref === "bed" ? 18 : spec.ref === "sofa" ? 14 : 0;
      // ظل تلامس صغير على السطح — يثبّت الشي فوقه بدل ما يبان طاير
      layers.push(at(120 + dx, FLOOR - (R.top ?? R.h), ts, <>{shadow(T.w * 0.9)}{T.draw({})}</>, "t"));
      break;
    }
    case "under": {
      layers.push(tgt(120, FLOOR, ts * (spec.target === "ball" ? 0.9 : 1)));
      layers.push(ref(spec.ref, 120, "r"));
      break;
    }
    case "in": {
      const r = REFS[spec.ref];
      layers.push(at(120, FLOOR, s, <>{shadow(r.w * 0.95)}{r.back?.({ open: true })}</>, "rb"));
      // يرتفع الشي داخل الوعاء بقدر يكفي لظهور رأسه فوق الحافة (والباقي مخفي داخله)
      const sc = ts * (spec.ref === "bag" ? 0.9 : 1);
      const rim = r.inside?.rim ?? 40;
      const show = spec.target === "book" ? 0.55 : spec.target === "ball" ? 0.6 : 0.62;
      layers.push(at(120, FLOOR - (rim - T.h * sc * (1 - show)), sc, T.draw({}), "t"));
      layers.push(at(120, FLOOR, s, r.draw({ open: true }), "rf"));
      break;
    }
    case "next to": {
      const gap = R.w / 2 + T.w / 2 + 10;
      layers.push(ref(spec.ref, 120 - gap / 2, "r"));
      layers.push(tgt(120 + gap / 2, FLOOR));
      break;
    }
    case "behind": {
      // الشي أبعد: أعلى قليلاً وأصغر، ويطلّ من خلف المرجع (يظهر رأسه)
      const lift = Math.max(0, R.h - T.h * ts * 0.92 * 0.55);     // نصف الشي تقريباً يطلّ فوق المرجع
      layers.push(at(126, FLOOR - 6 - lift, ts * 0.92, <>{T.draw({})}</>, "t"));
      layers.push(ref(spec.ref, 120, "r"));
      break;
    }
    case "in front of": {
      layers.push(ref(spec.ref, 120, "r"));
      layers.push(tgt(120 + 4, FLOOR + 10, ts * 1.08));
      break;
    }
    case "between": {
      const r2 = spec.ref2 ?? spec.ref;
      const half = Math.max(REFS[spec.ref].w, REFS[r2].w) / 2;
      const gap = half + T.w / 2 + 8;
      layers.push(ref(spec.ref, 120 - gap, "r1"));
      layers.push(ref(r2, 120 + gap, "r2"));
      layers.push(tgt(120, FLOOR));
      break;
    }
  }

  return (
    <svg width={width} viewBox="0 0 240 150" preserveAspectRatio="xMidYMid meet" role="img" aria-label={`${T.en} ${spec.prep} ${R.en}`} style={{ display: "block", borderRadius: 18 }}>
      <defs><clipPath id={clip}><rect x="0" y="0" width="240" height="150" rx="18" /></clipPath></defs>
      <g clipPath={`url(#${clip})`}>
        <Room tint={tint} />
        {/* «الكاميرا» مقرّبة على الأرض حتى تكون الأشياء هي البطل، والغرفة خلفية هادئة */}
        <g transform={`translate(120 ${FLOOR}) scale(${ZOOM}) translate(-120 -${FLOOR})`}>{layers}</g>
      </g>
    </svg>
  );
}
