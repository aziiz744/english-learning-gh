import { supabase } from "@/lib/supabase";
import owlUrl from "@/assets/owl/owl-excited.png";

// ════════════════════════════════════════════════════════════════
//  شهادة إتمام المستوى
//  • تُرسم على Canvas بخط التطبيق (Cairo) — صورة للمشاركة 4:5، ونسخة طباعة A4 بالعرض (PDF)
//  • تُوثَّق في Supabase برقم فريد (OWL-A1-XXXXX) — وأي أحد يتحقق منها في /verify/الرقم
//  • الاسم يُثبَّت عند الإصدار (حتى يطابق سجل التحقق)
// ════════════════════════════════════════════════════════════════

export const SITE_URL = "https://english-learning-gh.vercel.app";
export const verifyUrl = (id: string) => `${SITE_URL}/verify/${id}`;

export interface Certificate {
  id: string;
  level: string;          // A1
  levelName: string;      // مبتدئ
  name: string;
  female: boolean;
  issuedAt: string;       // ISO
  score: number;          // نتيجة اختبار المستوى
  rules: string[];        // معرّفات القواعد
  xp: number;
  days: number;           // أيام التدريب
}

/** أسماء مختصرة للقواعد على الشهادة */
export const RULE_SHORT: Record<string, string> = {
  "verb-to-be": "am · is · are", pronouns: "الضمائر", articles: "a / an", plurals: "الجمع",
  possessives: "الملكية", demonstratives: "this · that", "there-is": "There is", "present-simple": "المضارع البسيط",
  "third-person-s": "s الغائب", can: "can", "prepositions-place": "حروف المكان", "question-words": "أدوات السؤال",
};

// ── الرقم: بدون حروف متشابهة (0/O · 1/I) ──
const ABC = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export function newCertId(level: string) {
  let s = ""; const r = crypto.getRandomValues(new Uint8Array(5));
  for (const b of r) s += ABC[b % ABC.length];
  return `OWL-${level}-${s}`;
}

// ── التخزين المحلي (نسخة سريعة للعرض) ──
const keyOf = (uid: string, level: string) => `owlio.cert.${uid}.${level}`;
export function cachedCert(uid: string, level: string): Certificate | null {
  try { return JSON.parse(localStorage.getItem(keyOf(uid, level)) ?? "null"); } catch { return null; }
}
function cache(uid: string, c: Certificate) { try { localStorage.setItem(keyOf(uid, c.level), JSON.stringify(c)); } catch { /* ignore */ } }

/** يجيب شهادة المستخدم لهذا المستوى إن كانت صادرة (من الحساب) */
export async function fetchMyCert(uid: string, level: string, extra: Omit<Certificate, "id" | "name" | "female" | "issuedAt" | "score">): Promise<Certificate | null> {
  const { data, error } = await supabase.from("certificates").select("id,name,female,score,issued_at").eq("user_id", uid).eq("level", level).maybeSingle();
  if (error || !data) return cachedCert(uid, level);
  const c: Certificate = { ...extra, id: data.id, name: data.name, female: !!data.female, score: data.score ?? 0, issuedAt: data.issued_at };
  cache(uid, c);
  return c;
}

/** يصدر الشهادة ويوثّقها في الحساب */
export async function issueCert(uid: string, c: Omit<Certificate, "id">): Promise<{ cert?: Certificate; error?: string }> {
  for (let tries = 0; tries < 3; tries++) {
    const id = newCertId(c.level);
    const { error } = await supabase.from("certificates").insert({
      id, user_id: uid, level: c.level, name: c.name.trim(), female: c.female, score: c.score, issued_at: c.issuedAt,
    });
    if (!error) { const cert = { ...c, id, name: c.name.trim() }; cache(uid, cert); return { cert }; }
    if (error.code === "23505" && /user_id|level/.test(error.message)) {
      // صادرة من قبل (جهاز ثاني) — نرجع الموجودة
      const got = await fetchMyCert(uid, c.level, c);
      if (got) return { cert: got };
    }
    if (error.code !== "23505") return { error: "ما قدرنا نوثّق الشهادة الحين — تأكد من الإنترنت وحاول مرة ثانية." };
  }
  return { error: "صار خطأ — حاول مرة ثانية." };
}

export interface VerifyResult { name: string; level: string; score: number | null; issued_at: string; female: boolean }
export async function verifyCert(id: string): Promise<VerifyResult | null | "error"> {
  const { data, error } = await supabase.rpc("verify_certificate", { cert_id: id.trim().toUpperCase() });
  if (error) return "error";
  const row = Array.isArray(data) ? data[0] : data;
  return row ?? null;
}

// ════════════════════════════════════════════════════════════════
//  الرسم
// ════════════════════════════════════════════════════════════════
const C = { teal: "#16B6C6", tealD: "#0E8E9B", gold: "#E2B04A", ink: "#123447", gray: "#5C6F78", gray2: "#8A9AA2", chip: "#EEF8F9", chipInk: "#25606B", paper: "#FFFDF8" };
const FONT = `Cairo, "SF Arabic", "Geeza Pro", Tahoma, sans-serif`;
const f = (size: number, w = 700) => `${w} ${size}px ${FONT}`;

const AR_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
export const arDate = (iso: string) => { const d = new Date(iso); return `${d.getDate()} ${AR_MONTHS[d.getMonth()]} ${d.getFullYear()}`; };

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, font: string, color: string, align: CanvasTextAlign = "center", rtl = true) {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.direction = rtl ? "rtl" : "ltr"; ctx.fillText(s, x, y);
}
const width = (ctx: CanvasRenderingContext2D, s: string, font: string) => { ctx.font = font; return ctx.measureText(s).width; };
function spaced(ctx: CanvasRenderingContext2D, s: string, cx: number, y: number, font: string, color: string, sp: number) {
  ctx.font = font; ctx.fillStyle = color; ctx.direction = "ltr"; ctx.textAlign = "left";
  const total = [...s].reduce((a, ch) => a + ctx.measureText(ch).width + sp, -sp);
  let x = cx - total / 2;
  for (const ch of s) { ctx.fillText(ch, x, y); x += ctx.measureText(ch).width + sp; }
}

let owlImg: Promise<HTMLImageElement> | null = null;
const loadOwl = () => (owlImg ??= new Promise((res, rej) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = rej; i.src = owlUrl; }));

interface Layout {
  W: number; H: number; brand: number; title: number; titleSize: number; en: number; owlY: number; owlS: number;
  lead: number; name: number; nameSize: number; desc: number; stats: number; chips: number; foot: number; disc: number; chipW: number;
}
const SHARE: Layout = { W: 1080, H: 1350, brand: 108, title: 228, titleSize: 76, en: 272, owlY: 262, owlS: 400, lead: 596, name: 690, nameSize: 72,
  desc: 776, stats: 878, chips: 1006, foot: 1200, disc: 1286, chipW: 860 };
const PRINT: Layout = { W: 1754, H: 1240, brand: 118, title: 232, titleSize: 84, en: 280, owlY: 268, owlS: 330, lead: 572, name: 662, nameSize: 78,
  desc: 742, stats: 830, chips: 958, foot: 1098, disc: 1180, chipW: 1300 };

export async function drawCert(c: Certificate, kind: "share" | "print"): Promise<HTMLCanvasElement> {
  const L = kind === "share" ? SHARE : PRINT;
  try { await document.fonts.load(f(40, 900)); await document.fonts.load(f(20, 600)); } catch { /* ignore */ }
  const owl = await loadOwl().catch(() => null);
  const cv = document.createElement("canvas"); cv.width = L.W; cv.height = L.H;
  const ctx = cv.getContext("2d")!;
  const cx = L.W / 2;

  // الورق
  ctx.fillStyle = C.paper; ctx.fillRect(0, 0, L.W, L.H);   // كامل (بدون زوايا شفافة — تطلع سوداء في JPEG/واتساب)
  const g1 = ctx.createRadialGradient(L.W * 0.15, L.H * 0.08, 0, L.W * 0.15, L.H * 0.08, L.W * 0.45);
  g1.addColorStop(0, "#E3F7F9"); g1.addColorStop(1, "rgba(227,247,249,0)"); ctx.fillStyle = g1; ctx.fillRect(0, 0, L.W, L.H);
  const g2 = ctx.createRadialGradient(L.W * 0.9, L.H * 0.95, 0, L.W * 0.9, L.H * 0.95, L.W * 0.45);
  g2.addColorStop(0, "#FFF3D6"); g2.addColorStop(1, "rgba(255,243,214,0)"); ctx.fillStyle = g2; ctx.fillRect(0, 0, L.W, L.H);

  // الإطار والزوايا
  ctx.lineWidth = 3; ctx.strokeStyle = C.teal; rr(ctx, 34, 34, L.W - 68, L.H - 68, 22); ctx.stroke();
  ctx.lineWidth = 1.5; ctx.strokeStyle = C.gold; rr(ctx, 46, 46, L.W - 92, L.H - 92, 16); ctx.stroke();
  ctx.lineWidth = 6; ctx.strokeStyle = C.gold; ctx.lineCap = "round";
  const k = 70, m = 27;
  for (const [x, y, dx, dy] of [[m, m, 1, 1], [L.W - m, m, -1, 1], [m, L.H - m, 1, -1], [L.W - m, L.H - m, -1, -1]]) {
    ctx.beginPath(); ctx.moveTo(x + dx * k, y); ctx.lineTo(x + dx * 20, y); ctx.quadraticCurveTo(x, y, x, y + dy * 20); ctx.lineTo(x, y + dy * k); ctx.stroke();
  }

  // العلامة: Owlio • قواعد الإنجليزية
  const fb = f(30, 800), fs = f(22, 600);
  const wO = width(ctx, "Owlio", fb), wQ = width(ctx, "قواعد الإنجليزية", fs), gap = 14;
  const tot = wO + wQ + gap * 2 + 8; let x0 = cx + tot / 2;
  text(ctx, "Owlio", x0, L.brand, fb, C.tealD, "right", false);
  ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(x0 - wO - gap - 4, L.brand - 9, 4, 0, Math.PI * 2); ctx.fill();
  text(ctx, "قواعد الإنجليزية", x0 - wO - gap * 2 - 8, L.brand, fs, C.gray2, "right");

  text(ctx, "شهادة إتمام", cx, L.title, f(L.titleSize, 900), C.ink);
  spaced(ctx, "CERTIFICATE OF COMPLETION", cx, L.en, f(24, 700), C.gray2, 6);

  // البومة والميدالية
  if (owl) ctx.drawImage(owl, cx - L.owlS / 2, L.owlY - L.owlS * 0.16, L.owlS, L.owlS);
  const mx = cx + L.owlS * 0.39, my = L.owlY + L.owlS * 0.5;
  ctx.fillStyle = C.teal; ctx.beginPath(); ctx.moveTo(mx - 22, my + 14); ctx.lineTo(mx - 38, my + 90); ctx.lineTo(mx - 14, my + 78); ctx.lineTo(mx, my + 94); ctx.lineTo(mx - 2, my + 16); ctx.fill();
  ctx.fillStyle = C.tealD; ctx.beginPath(); ctx.moveTo(mx + 22, my + 14); ctx.lineTo(mx + 38, my + 90); ctx.lineTo(mx + 14, my + 78); ctx.lineTo(mx, my + 94); ctx.lineTo(mx + 2, my + 16); ctx.fill();
  ctx.fillStyle = C.gold; ctx.strokeStyle = "#fff"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(mx, my, 46, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.setLineDash([4, 5]); ctx.strokeStyle = "#FFF3D0"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(mx, my, 36, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  text(ctx, c.level, mx, my + 14, f(38, 900), "#fff", "center", false);

  // الاسم
  text(ctx, "تشهد Owlio بأنّ", cx, L.lead, f(28, 600), C.gray);
  let ns = L.nameSize; while (ns > 40 && width(ctx, c.name, f(ns, 900)) > L.W * 0.72) ns -= 2;
  text(ctx, c.name, cx, L.name, f(ns, 900), C.tealD);
  const nw = Math.max(320, width(ctx, c.name, f(ns, 900)) + 70);
  ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - nw / 2, L.name + 24); ctx.lineTo(cx + nw / 2, L.name + 24); ctx.stroke();

  // الوصف (جزء عادي + جزء ملوّن)
  const fd = f(30, 700);
  const a = c.female ? "أتمّت قواعد " : "أتمّ قواعد ", b = `المستوى ${c.level} — ${c.levelName}`;
  const wa = width(ctx, a, fd), wb = width(ctx, b, fd), start = cx + (wa + wb) / 2;
  text(ctx, a, start, L.desc, fd, C.ink, "right");
  text(ctx, b, start - wa, L.desc, fd, C.tealD, "right");
  text(ctx, c.female ? "واجتازت اختبار المستوى بنجاح" : "واجتاز اختبار المستوى بنجاح", cx, L.desc + 52, fd, C.ink);

  // الأرقام
  const stats = [
    { v: String(c.rules.length), l: "قاعدة متقنة" }, { v: `${c.score}%`, l: "نتيجة الاختبار" },
    { v: c.xp.toLocaleString("en-US"), l: "نقطة XP" }, { v: String(c.days), l: "يوم تدريب" },
  ];
  const sw = 180, sg = 16, sh = 96, sx0 = cx + (stats.length * sw + (stats.length - 1) * sg) / 2;
  stats.forEach((s, i) => {
    const x = sx0 - (i + 1) * sw - i * sg;
    ctx.fillStyle = "#DCEFF1"; rr(ctx, x, L.stats, sw, sh + 4, 20); ctx.fill();
    ctx.fillStyle = "#fff"; rr(ctx, x + 2, L.stats + 2, sw - 4, sh - 3, 18); ctx.fill();
    text(ctx, s.v, x + sw / 2, L.stats + 50, f(38, 900), C.ink, "center", false);
    text(ctx, s.l, x + sw / 2, L.stats + 80, f(19, 600), C.gray2);
  });

  // القواعد (شرائح من اليمين)
  const fc = f(17, 700), ch = 34, cg = 8, pad = 14;
  const items = c.rules.map(r => RULE_SHORT[r] ?? r).map(t => ({ t, w: width(ctx, t, fc) + pad * 2 }));
  const lines: typeof items[] = [[]]; let lw = 0;
  for (const it of items) { if (lw + it.w > L.chipW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(it); lw += it.w + cg; }
  lines.forEach((ln, li) => {
    const tw = ln.reduce((s, it) => s + it.w, 0) + cg * (ln.length - 1);
    let x = cx + tw / 2; const y = L.chips + li * (ch + 8);
    for (const it of ln) {
      x -= it.w; ctx.fillStyle = C.chip; rr(ctx, x, y, it.w, ch, ch / 2); ctx.fill();
      text(ctx, it.t, x + it.w / 2, y + 23, fc, C.chipInk, "center", /[\u0600-\u06FF]/.test(it.t));
      x -= cg;
    }
  });

  // التذييل: التاريخ · الختم · التوقيع والرقم
  const fx = L.W * 0.2;
  text(ctx, arDate(c.issuedAt), L.W - fx, L.foot, f(26, 800), C.ink);
  text(ctx, "تاريخ الإتمام", L.W - fx, L.foot + 36, f(20, 600), C.gray);
  ctx.fillStyle = "rgba(22,182,198,.12)"; ctx.beginPath(); ctx.arc(cx, L.foot - 8, 60, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C.teal; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, L.foot - 8, 50, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([3, 4]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, L.foot - 8, 42, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  text(ctx, "Owlio", cx, L.foot - 12, f(20, 900), C.tealD, "center", false);
  text(ctx, "✓ VERIFIED", cx, L.foot + 12, f(12, 800), C.tealD, "center", false);
  text(ctx, "Owlio", fx, L.foot - 10, `italic 700 36px Georgia, "Times New Roman", serif`, C.tealD, "center", false);
  ctx.strokeStyle = "#C9D5DA"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx - 110, L.foot + 4); ctx.lineTo(fx + 110, L.foot + 4); ctx.stroke();
  const fl = f(19, 600), fi = f(20, 800);
  const w1 = width(ctx, "رقم الشهادة ", fl), w2 = width(ctx, c.id, fi), s2 = fx + (w1 + w2) / 2;
  text(ctx, "رقم الشهادة ", s2, L.foot + 36, fl, C.gray, "right");
  text(ctx, c.id, s2 - w1, L.foot + 36, fi, C.ink, "right", false);

  text(ctx, `شهادة إتمام من تطبيق Owlio للتعلّم — وليست شهادة رسمية معتمدة · تحقّق منها: ${SITE_URL.replace("https://", "")}/verify`, cx, L.disc, f(15, 600), "#A3B0B6");
  return cv;
}

const toBlob = (cv: HTMLCanvasElement, type: string, q?: number) =>
  new Promise<Blob>((res, rej) => cv.toBlob(b => (b ? res(b) : rej(new Error("blob"))), type, q));

export async function certPng(c: Certificate) { return toBlob(await drawCert(c, "share"), "image/png"); }

/** PDF بصفحة A4 بالعرض فيها صورة الشهادة (JPEG) — بدون مكتبات */
export async function certPdf(c: Certificate): Promise<Blob> {
  const cv = await drawCert(c, "print");
  const jpg = new Uint8Array(await (await toBlob(cv, "image/jpeg", 0.93)).arrayBuffer());
  const PW = 842, PH = 595;   // A4 بالعرض بالنقاط
  const enc = new TextEncoder();
  const parts: Uint8Array[] = []; const offs: number[] = []; let len = 0;
  const push = (u: Uint8Array) => { parts.push(u); len += u.length; };
  const str = (s: string) => push(enc.encode(s));
  str("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  const obj = (n: number, body: () => void) => { offs[n] = len; str(`${n} 0 obj\n`); body(); str("\nendobj\n"); };
  obj(1, () => str("<< /Type /Catalog /Pages 2 0 R >>"));
  obj(2, () => str("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"));
  obj(3, () => str(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`));
  obj(4, () => { str(`<< /Type /XObject /Subtype /Image /Width ${cv.width} /Height ${cv.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); push(jpg); str("\nendstream"); });
  const content = `q ${PW} 0 0 ${PH} 0 0 cm /Im0 Do Q`;
  obj(5, () => str(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
  const xref = len;
  str(`xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map(n => `${String(offs[n]).padStart(10, "0")} 00000 n \n`).join("")}`);
  str(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts as BlobPart[], { type: "application/pdf" });
}

/** مشاركة الملف (واتساب، إنستقرام…) — وإلا تنزيله */
export async function shareOrSave(blob: Blob, filename: string, title: string): Promise<"shared" | "saved" | "cancel"> {
  const file = new File([blob], filename, { type: blob.type });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [file] })) {
    try { await nav.share({ files: [file], title }); return "shared"; }
    catch (e) { if ((e as Error).name === "AbortError") return "cancel"; }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return "saved";
}
