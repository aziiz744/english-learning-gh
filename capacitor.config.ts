import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // معرّف التطبيق الفريد (Bundle ID) — نفس اللي تسجّله في App Store Connect بالضبط
  // يتغيّر بسهولة قبل أول رفع للمتجر، وبعدها يصير ثابت للأبد
  appId: 'com.owlio.english',
  // اسم التطبيق كما يظهر تحت الأيقونة
  appName: 'Owlio',
  // مجلد ملفات الويب بعد البناء (Vite يبني في dist)
  webDir: 'dist',
  // إعدادات إضافية
  ios: {
    // خلفية بيضاء أثناء التحميل
    backgroundColor: '#F3F9FA',
    // السماح بالتمرير المرن (bounce) — إحساس أصلي
    scrollEnabled: true,
    // المسافات الآمنة (النوتش وشريط الهوم) تتعامل معها الواجهة بنفسها عبر env(safe-area-inset-*)
    // — 'always' هنا يضاعف المسافة فوق وتحت
    contentInset: 'never',
  },
  android: {
    backgroundColor: '#F3F9FA',
  },
  plugins: {
    // شاشة البداية (Splash)
    SplashScreen: {
      launchShowDuration: 1500,
      backgroundColor: '#F3F9FA',
      showSpinner: false,
      androidScaleType: 'CENTER_CROP',
      splashFullScreen: true,
      splashImmersive: true,
    },
    // شريط الحالة العلوي
    StatusBar: {
      style: 'LIGHT',            // نص داكن فوق خلفية فاتحة
      backgroundColor: '#F3F9FA',
    },
    // لوحة المفاتيح: تصغّر الصفحة فوقها (مثل سفاري) — الواجهة مبنية على هذا
    Keyboard: {
      resize: 'native',
      resizeOnFullScreen: true,
    },
    // الإشعارات المحلية (تذكير الدراسة اليومي)
    LocalNotifications: {
      smallIcon: 'ic_stat_icon',
      iconColor: '#16B6C6',
    },
  },
};

export default config;
