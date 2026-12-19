import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { useEffect, useState, lazy, Suspense } from "react";
import { supabase } from "@/lib/supabase";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LoginModal } from "@/components/login-modal";
import { ErrorBoundary } from "@/components/error-boundary";
import { Layout } from "@/components/layout";
import { SplashScreen } from "@/components/splash-screen";
import { prefetch } from "@/lib/page-fx";

// الصفحات (الرئيسية تُحمّل فوراً، والباقي عند الحاجة — يسرّع فتح التطبيق)
import GrammarHome from "@/pages/grammar-home";
import NotFound from "@/pages/not-found";
const GrammarLessonPage = lazy(() => import("@/pages/grammar-lesson"));
const Dashboard = lazy(() => import("@/pages/dashboard"));
const Pro = lazy(() => import("@/pages/pro"));
const Admin = lazy(() => import("@/pages/admin"));
const Privacy = lazy(() => import("@/pages/privacy"));
const Settings = lazy(() => import("@/pages/settings"));
const CertificatePage = lazy(() => import("@/pages/certificate"));
const VerifyPage = lazy(() => import("@/pages/verify"));
const ResetPassword = lazy(() => import("@/pages/reset-password"));

// روابط الإصدار القديم (المحطات، القراءة، المسابقات…) — تُحوَّل للرئيسية بدل صفحة خطأ
const LEGACY_PATHS = /^\/(old-home|roadmap|chapter|lessons|u|jump|achievements|level-test|reading|competitions|section-test|review|admin-stats|teacher)(\/|$)|^\/grammar\/?$/;
function LegacyRedirect() {
  const [, setLocation] = useLocation();
  useEffect(() => { setLocation("/", { replace: true }); }, [setLocation]);
  return null;
}


// شاشة تحميل أنيقة أثناء تحميل الصفحات الكسولة
function PageLoader() {
  return (
    <div style={{
      minHeight: "70vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", gap: 16,
    }}>
      <img src="/logo.png" alt="Owlio: قواعد الإنجليزية" width={64} height={64}
        style={{ width: 64, height: 64, borderRadius: 18, animation: "logoPulse 1.4s ease-in-out infinite" }} />
      <div style={{
        width: 32, height: 32, borderRadius: "50%",
        border: "3px solid hsl(var(--muted))", borderTopColor: "#16B6C6",
        animation: "spin 0.8s linear infinite",
      }} />
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes logoPulse { 0%,100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.7; transform: scale(0.94); } }
      `}</style>
    </div>
  );
}

function Router() {
  const [location] = useLocation();

  // العودة لأعلى الصفحة عند كل انتقال
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [location]);

  // تحميل الصفحات الأساسية مسبقاً بعد فتح التطبيق — التنقّل يصير فورياً بلا شاشة تحميل
  useEffect(() => {
    prefetch([
      () => import("@/pages/grammar-lesson"), () => import("@/pages/dashboard"), () => import("@/pages/pro"),
    ]);
  }, []);

  return (
    <Suspense fallback={<PageLoader />}>
      <Switch>
        <Route path="/" component={GrammarHome} />
        <Route path="/grammar/:id" component={GrammarLessonPage} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/pro" component={Pro} />
        <Route path="/admin" component={Admin} />
        <Route path="/privacy" component={Privacy} />
        <Route path="/settings" component={Settings} />
        <Route path="/certificate/:level" component={CertificatePage} />
        <Route path="/verify/:id" component={VerifyPage} />
        <Route path="/verify" component={VerifyPage} />
        <Route path="/reset-password">{() => <ResetPassword onDone={() => window.location.assign("/")} />}</Route>
        <Route>{() => (LEGACY_PATHS.test(location) ? <LegacyRedirect /> : <NotFound />)}</Route>
      </Switch>
    </Suspense>
  );
}

function App() {
  const [isRecovery, setIsRecovery] = useState(false);
  // شاشة الترحيب: تظهر مرّة عند فتح التطبيق
  const [showSplash, setShowSplash] = useState(() => {
    // لا تظهر إذا كانت الجلسة مفتوحة سابقاً (تنقّل داخلي)
    try { return !sessionStorage.getItem("splashShown"); } catch { return true; }
  });

  useEffect(() => {
    if (!showSplash) {
      try { sessionStorage.setItem("splashShown", "1"); } catch { /* ignore */ }
    }
  }, [showSplash]);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setIsRecovery(true);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  if (isRecovery) {
    return (
      <>
        <TooltipProvider>
          <Suspense fallback={<PageLoader />}>
            <ResetPassword onDone={() => setIsRecovery(false)} />
          </Suspense>
        </TooltipProvider>
      </>
    );
  }
  return (
    <ErrorBoundary>
      <>
        <TooltipProvider>
          {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Layout>
              <Router />
            </Layout>
          </WouterRouter>
          <LoginModal />
          <Toaster />
        </TooltipProvider>
      </>
    </ErrorBoundary>
  );
}

export default App;
