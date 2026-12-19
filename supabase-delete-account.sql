-- ════════════════════════════════════════════════════════════════
--  حذف الحساب من داخل التطبيق (شرط Apple للتطبيقات اللي فيها تسجيل حساب)
--  شغّل هذا الملف مرة وحدة في Supabase: SQL Editor ← New query ← الصق ← Run
--  الدالة تحذف حساب المستخدم الحالي فقط (auth.uid())، وكل جداوله تنحذف معه تلقائياً (on delete cascade)
-- ════════════════════════════════════════════════════════════════
create or replace function public.delete_my_account()
returns void
security definer
set search_path = public
language plpgsql
as $$
declare uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Not signed in';
  end if;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
