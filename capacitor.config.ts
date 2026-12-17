import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // معرّف التطبيق الفريد (Bundle ID) — غيّره لاسم نطاقك العكسي
  // مثال: com.yourname.englishpath — يجب أن يكون فريداً على App Store
  appId: 'com.englishpath.app',
  // اسم التطبيق كما يظهر تحت الأيقونة
  appName: 'مسار الإنجليزية',
  // مجلد ملفات الويب بعد البناء (Vite يبني في dist)
  webDir: 'dist',
  // إعدادات إضافية
  ios: {
    // خلفية بيضاء أثناء التحميل
    backgroundColor: '#F3F9FA',
    // السماح بالتمرير المرن (bounce) — إحساس أصلي
    scrollEnabled: true,
    // منع التكبير بالإصبعين (يبقى التطبيق ثابت المقاس)
    contentInset: 'always',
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
    // الإشعارات المحلية (تذكير الدراسة اليومي)
    LocalNotifications: {
      smallIcon: 'ic_stat_icon',
      iconColor: '#16B6C6',
    },
  },
};

export default config;
