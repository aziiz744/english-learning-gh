import { useEffect, Fragment } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { useProStatus, refreshPro } from "@/lib/pro";
import { motion } from "framer-motion";
import { Crown, Heart, BookOpen, Bell, CheckCircle, XCircle, Ban, Tv } from "lucide-react";
import { cn } from "@/lib/utils";
import { FeatureTile, FEATURE_COLORS } from "@/components/feature-icons";

interface ProData {
  is_pro: boolean;
  pro_expires_at: string | null;
}

// المزايا كما تعمل فعلاً في التطبيق (كلها تقرأ من src/lib/pro.ts)
const BENEFITS = [
  { icon: Heart, title: "قلوب لا نهائية", desc: "في كل الدروس والقواعد — تدرّب بلا توقّف ولا انتظار", pro: true },
  { icon: Ban, title: "بدون إعلانات", desc: "لا تحتاج تشاهد أي إعلان لاستعادة القلوب", pro: true },
  { icon: BookOpen, title: "تدريب بلا حدود", desc: "مراحل وتدريب حر واختبارات شاملة متى ما بغيت — بدون ما توقفك القلوب", pro: true },
  { icon: Crown, title: "شارة Pro المميزة", desc: "شارة ذهبية بجانب اسم Owlio في أعلى التطبيق", pro: true },
  { icon: Heart, title: "5 قلوب تتجدّد كل ساعة", desc: "القلوب الافتراضية للحسابات المجانية", pro: false },
  { icon: Tv, title: "إعلان لاستعادة قلب", desc: "في الحساب المجاني تستعيد قلباً بمشاهدة إعلان", pro: false },
];

function DaysBar({ days, total = 30 }: { days: number; total?: number }) {
  const pct = Math.max(0, Math.min(100, (days / total) * 100));
  const color = days <= 3 ? "bg-red-500" : days <= 10 ? "bg-amber-500" : "bg-primary";
  return (
    <div className="space-y-1.5">
      <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
        <motion.div className={cn("h-full rounded-full", color)}
          initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1 }} />
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>0 يوم</span>
        <span>{total} يوم</span>
      </div>
    </div>
  );
}

export default function Pro() {
  const { user } = useAuth();
  const pro = useProStatus();
  // تحديث فوري عند فتح الصفحة (لو منحها المدير للتو)
  useEffect(() => { refreshPro(); }, [user?.id]);
  const loading = !!user && !pro.loaded;
  const isPro = !!user && pro.isPro;
  const daysLeft = pro.daysLeft;
  const showAlert = isPro && daysLeft !== null && daysLeft <= 3 && daysLeft > 0;
  const proData = { is_pro: pro.isPro, pro_expires_at: pro.expiresAt } as ProData;

  if (loading) return (
    <>
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    </>
  );

  return (
    <>
      <div className="max-w-2xl mx-auto p-4 space-y-6">

        {/* Header */}
        <div className="text-center space-y-2">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring" }}>
            <Crown className={cn("w-16 h-16 mx-auto", isPro ? "text-amber-400" : "text-muted-foreground")} />
          </motion.div>
          <h1 className="text-3xl font-bold">عضوية Pro</h1>
          <p className="text-muted-foreground">تجربة تعلم متميزة بدون قيود</p>
        </div>

        {/* Status Card */}
        <Card className={cn("border-2", isPro ? "border-amber-400/50 bg-amber-500/5" : "border-border")}>
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-bold text-lg">حالة اشتراكك</span>
              {isPro
                ? <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 px-3 py-1 gap-1.5"><FeatureTile name="crown" size={20} color={FEATURE_COLORS.gold[0]} dark={FEATURE_COLORS.gold[1]} radius={6} /> Pro نشط</Badge>
                : <Badge variant="outline" className="px-3 py-1">مجاني</Badge>
              }
            </div>

            {isPro && pro.lifetime && (
              <p className="text-sm text-center font-bold text-amber-500">عضوية دائمة — شكراً لدعمك</p>
            )}

            {isPro && daysLeft !== null && (
              <>
                {/* Alert if expiring soon */}
                {showAlert && (
                  <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-3 bg-red-500/10 border border-red-500/30 rounded-xl p-3">
                    <Bell className="w-5 h-5 text-red-400 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-bold text-red-400">اشتراكك على وشك الانتهاء!</p>
                      <p className="text-xs text-muted-foreground">باقي {daysLeft} {daysLeft === 1 ? "يوم" : "أيام"} فقط — تواصل مع الإدارة للتجديد</p>
                    </div>
                  </motion.div>
                )}

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">الأيام المتبقية</span>
                    <span className={cn("font-bold text-xl", daysLeft <= 3 ? "text-red-400" : daysLeft <= 10 ? "text-amber-400" : "text-primary")}>
                      {daysLeft} يوم
                    </span>
                  </div>
                  <DaysBar days={daysLeft} />
                  <p className="text-xs text-muted-foreground text-center">
                    ينتهي في: {new Date(proData!.pro_expires_at!).toLocaleDateString("ar-SA", { year: "numeric", month: "long", day: "numeric" })}
                  </p>
                </div>
              </>
            )}

            {!isPro && (
              <div className="bg-muted/40 rounded-xl p-4 text-sm text-center space-y-1">
                <p className="font-medium">تريد الترقية إلى Pro؟</p>
                <p className="text-muted-foreground">تواصل مع الإدارة لتفعيل اشتراكك والاستمتاع بكل المزايا</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Benefits */}
        <div>
          <h2 className="text-lg font-bold mb-4">المزايا</h2>
          <div className="space-y-3">
            {BENEFITS.map((b, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.07 }}>
                <Card className={cn("border", b.pro ? "border-amber-500/20 bg-amber-500/5" : "border-border opacity-60")}>
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className={cn("p-2 rounded-xl", b.pro ? "bg-amber-500/20" : "bg-muted")}>
                      <b.icon className={cn("w-5 h-5", b.pro ? "text-amber-400" : "text-muted-foreground")} />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{b.title}</p>
                      <p className="text-xs text-muted-foreground">{b.desc}</p>
                    </div>
                    {b.pro
                      ? <CheckCircle className="w-5 h-5 text-amber-400 flex-shrink-0" />
                      : <XCircle className="w-5 h-5 text-muted-foreground/40 flex-shrink-0" />
                    }
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Compare */}
        <Card>
          <CardContent className="p-5">
            <h3 className="font-bold mb-4 text-center">مقارنة الخطط</h3>
            <div className="grid grid-cols-3 gap-2 text-center text-sm">
              <div className="font-medium text-muted-foreground">الميزة</div>
              <div className="font-bold">مجاني</div>
              <div className="font-bold text-amber-400 flex items-center justify-center gap-1.5"><FeatureTile name="crown" size={20} color={FEATURE_COLORS.gold[0]} dark={FEATURE_COLORS.gold[1]} radius={6} /> Pro</div>
              {([
                ["القلوب", "5 تتجدّد كل ساعة", "∞ لا نهائية"],
                ["الإعلانات", "إعلان لاستعادة قلب", "بدون إعلانات"],
                ["القواعد والمراجعة", "كاملة", "كاملة"],
                ["شارة Pro", false, true],
              ] as [string, string | boolean, string | boolean][]).map(([feat, free, pro], i) => (
                <Fragment key={i}>
                  <div className="text-muted-foreground py-2 border-t border-border flex items-center justify-center">{feat}</div>
                  <div className="py-2 border-t border-border flex items-center justify-center">{typeof free === "boolean" ? (free ? <FeatureTile name="check" size={22} color={FEATURE_COLORS.green[0]} dark={FEATURE_COLORS.green[1]} radius={7} /> : <FeatureTile name="cross" size={22} color="#CBD5E1" dark="#94A3B8" radius={7} />) : free}</div>
                  <div className="py-2 border-t border-border text-amber-400 flex items-center justify-center">{typeof pro === "boolean" ? (pro ? <FeatureTile name="check" size={22} color={FEATURE_COLORS.green[0]} dark={FEATURE_COLORS.green[1]} radius={7} /> : <FeatureTile name="cross" size={22} color="#CBD5E1" dark="#94A3B8" radius={7} />) : pro}</div>
                </Fragment>
              ))}
            </div>
          </CardContent>
        </Card>

      </div>
    </>
  );
}
