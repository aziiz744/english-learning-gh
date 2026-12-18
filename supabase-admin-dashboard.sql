-- ════════════════════════════════════════════════════════════════
--  لوحة الإدارة الجديدة (Owlio)
--  شغّل هذا الملف مرة واحدة في Supabase ← SQL Editor ← New query ← Run
--  آمن للتشغيل أكثر من مرة — لا يحذف ولا يعدّل أي بيانات.
--
--  دالة واحدة آمنة تجمع للمدير بيانات كل متعلّم من الجداول الحالية:
--   • الحساب (auth.users)          → البريد، تاريخ التسجيل، آخر دخول
--   • العضوية (user_stats)          → Pro وتاريخ انتهائه
--   • التعلّم (learner_stats)        → النقاط، الأسئلة، الدقّة، الكلمات، النشاط اليومي
--   • القواعد (grammar_progress)     → المراحل والنجوم
--   • الاتصال (user_sessions)        → آخر ظهور (متصل الآن)
--  لا تعمل إلا لمن هو مدير (public.is_admin)، ولا تكشف شيئاً لغيره.
-- ════════════════════════════════════════════════════════════════

drop function if exists public.admin_dashboard();

create or replace function public.admin_dashboard()
returns table (
  id               uuid,
  email            text,
  created_at       timestamptz,
  last_sign_in_at  timestamptz,
  is_pro           boolean,
  pro_expires_at   timestamptz,
  learner          jsonb,
  learner_updated  timestamptz,
  last_seen        timestamptz,
  grammar          jsonb
)
security definer
set search_path = public
language plpgsql
as $$
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: admin access required';
  end if;

  return query
  select
    u.id,
    u.email::text,
    u.created_at,
    u.last_sign_in_at,
    coalesce(s.is_pro, false),
    s.pro_expires_at,
    ls.data,
    ls.updated_at,
    (select max(us.last_seen)::timestamptz from public.user_sessions us where us.user_id = u.id),
    coalesce(
      (select jsonb_agg(jsonb_build_object(
          'lesson', g.lesson_id, 'stage', g.stage, 'stars', g.stars,
          'best', g.best_score, 'attempts', g.attempts, 'passed', g.passed_at is not null))
        from public.grammar_progress g where g.user_id = u.id),
      '[]'::jsonb)
  from auth.users u
  left join public.user_stats s on s.user_id = u.id
  left join public.learner_stats ls on ls.user_id = u.id
  order by u.created_at desc;
end;
$$;

revoke all on function public.admin_dashboard() from public, anon;
grant execute on function public.admin_dashboard() to authenticated;
