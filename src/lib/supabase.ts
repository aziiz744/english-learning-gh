import { createClient } from "@supabase/supabase-js";

// ── Supabase client ──
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ── Types ──
export interface AuthUser {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  isAdmin: boolean;
  isBanned: boolean;
  isPro: boolean;
}

// الأرقام المختصرة التي يعرضها الشريط الجانبي (من مصدر واحد: learner-stats + مستوى CEFR)
export interface UserStats {
  totalXp: number;
  streak: number;
  level: string;
}

// ── Auth helpers ──
export async function getCurrentUser(): Promise<AuthUser | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  // Check admin from DB (secure server-side check)
  const [{ data: adminRow }, { data: statsRow }] = await Promise.all([
    supabase.from("admins").select("user_id").eq("user_id", user.id).maybeSingle(),
    supabase.from("user_stats").select("is_pro, pro_expires_at").eq("user_id", user.id).maybeSingle(),
  ]);
  const ADMIN_EMAILS = ["azoozalgamde2@gmail.com"]; // fallback
  return {
    id: user.id,
    email: user.email ?? null,
    firstName: user.user_metadata?.full_name?.split(" ")[0] ?? null,
    lastName: user.user_metadata?.full_name?.split(" ").slice(1).join(" ") ?? null,
    profileImageUrl: user.user_metadata?.avatar_url ?? null,
    isAdmin: !!adminRow || ADMIN_EMAILS.includes(user.email ?? ""),
    isBanned: false,
    // فعّالة فقط إن لم ينتهِ تاريخها (بلا تاريخ = دائمة)
    isPro: !!statsRow?.is_pro && (!statsRow?.pro_expires_at || new Date(statsRow.pro_expires_at).getTime() > Date.now()),
  };
}

export async function signOut() {
  return supabase.auth.signOut();
}

// ── Stats helpers ──
async function ensureStats(userId: string, email?: string) {
  const { data } = await supabase
    .from("user_stats")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  if (!data) {
    await supabase.from("user_stats").insert({
      user_id: userId,
      email: email ?? null,
      total_xp: 0,
      streak: 0,
      exercises_completed: 0,
      weekly_xp: [0, 0, 0, 0, 0, 0, 0],
      last_activity_date: new Date().toISOString().split("T")[0],
    });
  } else if (email && !data.email) {
    await supabase.from("user_stats").update({ email }).eq("user_id", userId);
  }
  return data;
}

export async function addXp(userId: string, xp: number, exerciseCount = 0) {
  await ensureStats(userId);
  const today = new Date().toISOString().split("T")[0];
  const dayOfWeek = new Date().getDay();

  const { data: current } = await supabase
    .from("user_stats")
    .select("*")
    .eq("user_id", userId)
    .single();

  const weeklyXp = current?.weekly_xp ?? [0, 0, 0, 0, 0, 0, 0];
  weeklyXp[dayOfWeek] = (weeklyXp[dayOfWeek] ?? 0) + xp;

  const lastActivity = current?.last_activity_date;
  let streak = current?.streak ?? 0;
  if (lastActivity !== today) {
    const diff = lastActivity
      ? Math.floor((new Date(today).getTime() - new Date(lastActivity).getTime()) / 86400000)
      : 999;
    streak = diff === 1 ? streak + 1 : 1;
  }

  await supabase.from("user_stats").update({
    total_xp: (current?.total_xp ?? 0) + xp,
    exercises_completed: (current?.exercises_completed ?? 0) + exerciseCount,
    weekly_xp: weeklyXp,
    streak,
    last_activity_date: today,
    updated_at: new Date().toISOString(),
  }).eq("user_id", userId);
}
