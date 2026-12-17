// ════════════════════════════════════════════════════════════════
//  جسر المزايا الأصلية (Native Bridge)
//  يربط مزايا الجهاز (اهتزاز، إشعارات، شريط حالة) بالتطبيق.
//  كل دالة آمنة: تشتغل على iOS/Android، وتُتجاهل بهدوء على الويب.
// ════════════════════════════════════════════════════════════════

import { Capacitor } from '@capacitor/core';

// هل نعمل داخل تطبيق أصلي (وليس متصفّح ويب)؟
export const isNative = Capacitor.isNativePlatform();
export const platform = Capacitor.getPlatform(); // 'ios' | 'android' | 'web'

// ─── الاهتزاز (Haptics) ───────────────────────────────────────────
//  • التطبيق الأصلي (App Store / Play): محرّك الاهتزاز الحقيقي للجهاز.
//  • متصفّح أندرويد: navigator.vibrate بأنماط مختلفة.
//  • متصفّح آيفون: لا يدعم vibrate إطلاقاً — نستخدم "نقرة" النظام التي
//    يصدرها Safari (iOS 18+) عند تبديل مفتاح switch، ونكرّرها لصنع نمط.
//  الصحيح = خفيف ومزدوج • الخطأ = أقوى وأطول ومختلف بوضوح.

const isIOSWeb = !isNative && typeof navigator !== "undefined"
  && /iPhone|iPad|iPod/.test(navigator.userAgent)
  && !("vibrate" in navigator);

let iosSwitchLabel: HTMLLabelElement | null = null;
function iosTick() {
  try {
    if (!iosSwitchLabel) {
      const input = document.createElement("input");
      input.type = "checkbox";
      input.setAttribute("switch", "");
      input.id = "owlio-haptic-switch";
      const label = document.createElement("label");
      label.htmlFor = input.id;
      for (const el of [input, label]) {
        el.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none";
        el.setAttribute("aria-hidden", "true");
        el.tabIndex = -1;
      }
      document.body.append(input, label);
      iosSwitchLabel = label;
    }
    iosSwitchLabel.click();
  } catch { /* ignore */ }
}
// نمط نقرات على آيفون: كل رقم = تأخير النقرة بالملّي ثانية
function iosPattern(delays: number[]) {
  delays.forEach(d => (d === 0 ? iosTick() : window.setTimeout(iosTick, d)));
}

async function impact(style: "Light" | "Medium" | "Heavy") {
  const { Haptics, ImpactStyle } = await import('@capacitor/haptics');
  await Haptics.impact({ style: ImpactStyle[style] });
}

// نقرة خفيفة (اختيار خيار / لمس البومة)
export async function hapticLight() {
  if (isIOSWeb) { iosTick(); return; }
  if (!isNative) { webVibrate(10); return; }
  try { await impact("Light"); } catch { /* ignore */ }
}

// اهتزاز متوسط (إنجاز)
export async function hapticMedium() {
  if (isIOSWeb) { iosPattern([0, 90]); return; }
  if (!isNative) { webVibrate(25); return; }
  try { await impact("Medium"); } catch { /* ignore */ }
}

// ✓ إجابة صحيحة: نبضتان خفيفتان سريعتان — إحساس "تك-تك" لطيف
export async function hapticSuccess() {
  if (isIOSWeb) { iosPattern([0, 110]); return; }
  if (!isNative) { webVibrate([18, 70, 18]); return; }
  try {
    const { Haptics, NotificationType } = await import('@capacitor/haptics');
    await Haptics.notification({ type: NotificationType.Success });
  } catch { /* ignore */ }
}

// ✗ إجابة خاطئة: أقوى وأطول ومختلفة — إشعار خطأ النظام ثم ضربة ثقيلة
export async function hapticError() {
  if (isIOSWeb) { iosPattern([0, 80, 160, 300]); return; }
  if (!isNative) { webVibrate([80, 60, 80, 60, 140]); return; }
  try {
    const { Haptics, NotificationType } = await import('@capacitor/haptics');
    await Haptics.notification({ type: NotificationType.Error });
    window.setTimeout(() => { impact("Heavy").catch(() => {}); }, 260);
  } catch { /* ignore */ }
}

// اهتزاز عبر المتصفّح (أندرويد)
function webVibrate(pattern: number | number[]) {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate(pattern);
    }
  } catch { /* ignore */ }
}

// ─── شريط الحالة (Status Bar) ─────────────────────────────────────
// لون شريط الحالة حسب لون الوحدة الحالية
export async function setStatusBarColor(hexColor: string) {
  if (!isNative) return;
  try {
    const { StatusBar, Style } = await import('@capacitor/status-bar');
    await StatusBar.setBackgroundColor({ color: hexColor });
    await StatusBar.setStyle({ style: Style.Light });
  } catch { /* ignore */ }
}

// ─── إخفاء شاشة البداية (Splash) بعد التحميل ──────────────────────
export async function hideSplash() {
  if (!isNative) return;
  try {
    const { SplashScreen } = await import('@capacitor/splash-screen');
    await SplashScreen.hide();
  } catch { /* ignore */ }
}

// ─── الإشعارات المحلية (تذكير الدراسة اليومي) ─────────────────────
// يطلب الإذن ثم يجدول تذكيراً يومياً في الساعة المحدّدة
export async function scheduleDailyReminder(hour = 19, minute = 0) {
  if (!isNative) return false;
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    const perm = await LocalNotifications.requestPermissions();
    if (perm.display !== 'granted') return false;

    // ألغِ التذكيرات القديمة أولاً
    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length > 0) {
      await LocalNotifications.cancel({ notifications: pending.notifications });
    }

    await LocalNotifications.schedule({
      notifications: [{
        id: 1,
        title: 'مسار الإنجليزية 📚',
        body: 'حان وقت درسك اليومي! واصل سلسلتك ولا تكسرها 🔥',
        schedule: { on: { hour, minute }, repeats: true },
      }],
    });
    return true;
  } catch {
    return false;
  }
}

// إلغاء التذكير اليومي
export async function cancelDailyReminder() {
  if (!isNative) return;
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    await LocalNotifications.cancel({ notifications: [{ id: 1 }] });
  } catch { /* ignore */ }
}

// ─── زر الرجوع (Android) ──────────────────────────────────────────
// يمنع إغلاق التطبيق عند ضغط زر الرجوع في الصفحة الرئيسية
export async function setupBackButton(onExit: () => void) {
  if (!isNative) return;
  try {
    const { App } = await import('@capacitor/app');
    App.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack) {
        window.history.back();
      } else {
        onExit();
      }
    });
  } catch { /* ignore */ }
}
