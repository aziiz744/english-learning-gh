// ════════════════════════════════════════════════════════════════
//  نواة المولّد المشتركة بين كل القواعد: أنواع البنك + أدوات + بناء الجملة
// ════════════════════════════════════════════════════════════════

export type Kind = "person" | "thing" | "animal";
export type Agree = "m" | "f" | "mp" | "fp"; // صيغة التوافق في العربي

export interface SubjectWord {
  en: string;
  ar: string;
  be: "am" | "is" | "are";
  agree: Agree;
  kind: Kind;
  plural?: boolean;
  placeable?: boolean;   // شيء يمكن أن يكون "في مكان"
  adj?: string[];        // صفات مسموحة لهذا الفاعل تحديداً (للأشياء: الجو حار/بارد فقط)
  nouns?: string[];      // أسماء مسموحة (الأطفال: طلاب/أصدقاء — وليسوا ممرّضين)
  places?: string[];     // أماكن مسموحة (القطة في البيت — لا في المدرسة)
  // ── للضمائر ──
  compound?: "we" | "you" | "they";  // فاعل مركّب: Ahmed and I / You and Sara / Ahmed and Sara
  onlyPlaces?: boolean;  // المثنّى في العربي يحتاج صيغاً خاصة — نكتفي بالأماكن (لا تتغيّر)
  arPron?: string;       // الضمير العربي المقابل إن كان استثنائياً (هما / أنتما)
}
export interface AdjWord { en: string; ar: [string, string, string, string]; for: Kind[] }
export interface NounWord { en: string; enPl: string; ar: [string, string, string, string]; pluralOnly?: boolean }
export interface PlaceWord { en: string; ar: string }

export interface GeneratorBank {
  subjects: SubjectWord[];
  adjectives: AdjWord[];
  nouns: NounWord[];
  places: PlaceWord[];
  // القواعد المبنية بالقالب (kit/rule-kit.ts): بيانات القاعدة + نطاق المرحلة + مهارة مفروضة
  kit?: { data: unknown; scope?: string; force?: string };
}

export const AGREE_IDX: Record<Agree, number> = { m: 0, f: 1, mp: 2, fp: 3 };

export function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── جملة كاملة: فاعل + to be + خبر (صفة / اسم / مكان) ──
export interface Sentence {
  subj: SubjectWord;
  predEn: string;
  predAr: string;
  vocab?: { en: string; ar: string };
}

export function makeSentence(bank: GeneratorBank, subj = pick(bank.subjects)): Sentence | null {
  const r = Math.random();
  const i = AGREE_IDX[subj.agree];

  // الفاعل المركّب (مثنّى في العربي): مكان فقط — "أحمد وسارة في المدرسة"
  if (subj.onlyPlaces) {
    const p = pick(subj.places ? bank.places.filter(x => subj.places!.includes(x.en)) : bank.places);
    return { subj, predEn: p.en, predAr: p.ar };
  }

  // اسم (مهنة/صديق) — للأشخاص فقط
  if (r < 0.34 && subj.kind === "person") {
    const nouns = bank.nouns.filter(n =>
      (!subj.nouns || subj.nouns.includes(n.en)) && (!n.pluralOnly || subj.plural)
      && !subj.en.toLowerCase().includes(n.en));            // "The teacher is a teacher"
    if (!nouns.length) return null;
    const n = pick(nouns);
    const en = subj.plural ? n.enPl : `${/^[aeiou]/i.test(n.en) ? "an" : "a"} ${n.en}`;
    return { subj, predEn: en, predAr: n.ar[i], vocab: { en: n.en, ar: n.ar[0] } };
  }
  // مكان — للأشخاص والحيوانات والأشياء المتنقّلة
  if (r < 0.52 && (subj.kind !== "thing" || subj.placeable)) {
    const places = subj.places ? bank.places.filter(p => subj.places!.includes(p.en)) : bank.places;
    const p = pick(places);
    const last = subj.en.split(" ").pop()!.toLowerCase();
    if (p.en.includes(last)) return null; // "The car is in the car"
    return { subj, predEn: p.en, predAr: p.ar };
  }
  // صفة تناسب نوع الفاعل
  const adjs = bank.adjectives.filter(a => subj.adj ? subj.adj.includes(a.en) : a.for.includes(subj.kind));
  if (!adjs.length) return null;
  const a = pick(adjs);
  return { subj, predEn: a.en, predAr: a.ar[i], vocab: { en: a.en, ar: a.ar[0] } };
}

export const full = (s: Sentence, be = s.subj.be) => `${s.subj.en} ${be} ${s.predEn}.`;
export const arabicOf = (s: Sentence) => `${s.subj.ar} ${s.predAr}.`;

