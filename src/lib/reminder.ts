import { isNative } from "@/lib/native";
import { learnerSnapshot, dayKey, addDays, computeStreak } from "./learner-stats";

// ════════════════════════════════════════════════════════════════
//  التذكير اليومي الذكي (تطبيق الجوال فقط)
//  • يُجدول ١٤ تذكيراً لأيام قادمة بالوقت اللي يختاره المتدرّب (بدل تذكير واحد يتكرر)
//    — فنقدر نتخطّى «اليوم» إذا تدرّب، وما نزعجه بتذكير وهو خالص.
//  • الرسالة تتغيّر كل يوم، وتذكر السلسلة إذا عنده سلسلة.
//  • يُعاد الجدولة عند فتح التطبيق، وعند خروجه للخلفية (بعد ما يتدرّب).
// ════════════════════════════════════════════════════════════════

export interface ReminderPrefs { on: boolean; hour: number; minute: number }
const KEY = "owlio.reminder";
const DEFAULT: ReminderPrefs = { on: false, hour: 20, minute: 0 };
const BASE_ID = 100, DAYS = 14;

export function getReminderPrefs(): ReminderPrefs {
  try { return { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { return DEFAULT; }
}
function savePrefs(p: ReminderPrefs) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* ignore */ } }

const MSGS = [
  "دقائق قليلة اليوم تفرق كثير — البومة بانتظارك 🦉",
  "جاهز لتمرين اليوم؟ خمس دقائق تكفي ✨",
  "قاعدة جديدة تنتظرك — كمّل طريقك 💪",
  "المراجعة الذكية جهّزت لك أسئلتك اليوم 🧠",
  "لا تخلّي يومك يعدّي بدون إنجليزي 📚",
  "خطوة صغيرة اليوم = طلاقة بكرة 🚀",
  "البومة تقول: وحشتنا! تعال نتدرّب 🦉",
];
const STREAK_MSGS = [
  (n: number) => `سلسلتك ${n} يوم 🔥 لا تكسرها اليوم!`,
  (n: number) => `${n} يوم ورا بعض 🔥 كمّلها بتمرين سريع`,
];

function timeOf(day: string, p: ReminderPrefs): Date {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d, p.hour, p.minute, 0);
}

/** يعيد بناء جدول التذكيرات حسب التفضيلات ونشاط اليوم */
export async function syncReminders(): Promise<void> {
  if (!isNative) return;
  try {
    const { LocalNotifications } = await import("@capacitor/local-notifications");
    const ids = Array.from({ length: DAYS + 1 }, (_, i) => ({ id: BASE_ID + i }));
    await LocalNotifications.cancel({ notifications: [...ids, { id: 1 }] });   // id 1 = النسخة القديمة (تذكير متكرر)
    const p = getReminderPrefs();
    if (!p.on) return;
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== "granted") return;

    const s = learnerSnapshot();
    const today = dayKey();
    const studiedToday = (s.daily[today]?.answered ?? 0) > 0;
    const streak = computeStreak(s.daily, today);
    const now = Date.now();
    const list = [];
    for (let i = 0; i < DAYS; i++) {
      const day = addDays(today, i);
      if (i === 0 && studiedToday) continue;               // تدرّب اليوم — ما نذكّره
      const at = timeOf(day, p);
      if (at.getTime() <= now + 60_000) continue;
      // السلسلة تهمّ أول يومين فقط (بعدها ما نعرف وش بيصير)
      const keep = i === 0 ? streak : i === 1 && studiedToday ? streak + 1 : 0;
      const seed = Number(day.replace(/-/g, "")) % 97;
      const body = keep >= 2 ? STREAK_MSGS[seed % STREAK_MSGS.length](keep) : MSGS[seed % MSGS.length];
      list.push({ id: BASE_ID + i, title: "Owlio", body, schedule: { at, allowWhileIdle: true } });
    }
    if (list.length) await LocalNotifications.schedule({ notifications: list });
  } catch { /* ignore */ }
}

/** تشغيل/إيقاف التذكير أو تغيير وقته — يطلب الإذن عند التشغيل. يرجّع false إذا رفض الإذن */
export async function setReminder(p: ReminderPrefs): Promise<boolean> {
  if (p.on && isNative) {
    try {
      const { LocalNotifications } = await import("@capacitor/local-notifications");
      const perm = await LocalNotifications.requestPermissions();
      if (perm.display !== "granted") { savePrefs({ ...p, on: false }); await syncReminders(); return false; }
    } catch { return false; }
  }
  savePrefs(p);
  await syncReminders();
  return true;
}

/** يربط إعادة الجدولة بفتح التطبيق وخروجه للخلفية */
export async function initReminders() {
  if (!isNative) return;
  await syncReminders();
  try {
    const { App } = await import("@capacitor/app");
    App.addListener("appStateChange", ({ isActive }) => { syncReminders(); void isActive; });
  } catch { /* ignore */ }
}
