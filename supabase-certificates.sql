-- ════════════════════════════════════════════════════════════════
--  شهادات إتمام المستوى + التحقق منها
--  شغّل هذا الملف مرة وحدة في Supabase: SQL Editor ← New query ← الصق ← Run
-- ════════════════════════════════════════════════════════════════
create table if not exists public.certificates (
  id         text primary key,                                   -- OWL-A1-7F3K9
  user_id    uuid not null references auth.users(id) on delete cascade,
  level      text not null,                                      -- A1
  name       text not null check (char_length(name) between 2 and 40),
  female     boolean not null default false,
  score      int,
  issued_at  timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (user_id, level)                                        -- شهادة وحدة لكل مستوى
);

alter table public.certificates enable row level security;

-- المستخدم يصدر شهادته ويقرأها فقط (ما يقدر يعدّل الاسم بعد الإصدار)
drop policy if exists "own certs read" on public.certificates;
create policy "own certs read" on public.certificates for select using (auth.uid() = user_id);
drop policy if exists "own certs insert" on public.certificates;
create policy "own certs insert" on public.certificates for insert with check (auth.uid() = user_id);

-- التحقق العام: يرجّع بيانات الشهادة فقط (بدون الإيميل أو هوية المستخدم)
create or replace function public.verify_certificate(cert_id text)
returns table (name text, level text, score int, issued_at timestamptz, female boolean)
security definer
set search_path = public
language sql
stable
as $$
  select c.name, c.level, c.score, c.issued_at, c.female
  from public.certificates c
  where c.id = upper(trim(cert_id));
$$;

revoke all on function public.verify_certificate(text) from public;
grant execute on function public.verify_certificate(text) to anon, authenticated;
