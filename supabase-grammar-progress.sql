-- ════════════════════════════════════════════════════════════════
--  تقدّم مراحل القواعد لكل مستخدم (Owlio)
--  شغّل هذا الملف مرة واحدة في Supabase ← SQL Editor ← New query ← Run
--  آمن للتشغيل أكثر من مرة (لا يحذف أي بيانات موجودة)
-- ════════════════════════════════════════════════════════════════

create table if not exists public.grammar_progress (
  user_id     uuid        not null references auth.users(id) on delete cascade,
  lesson_id   text        not null,                 -- مثل: verb-to-be
  stage       smallint    not null check (stage between 1 and 10),
  stars       smallint    not null default 0 check (stars between 0 and 3),
  best_score  smallint    not null default 0 check (best_score between 0 and 100),
  attempts    integer     not null default 0,
  passed_at   timestamptz,
  updated_at  timestamptz not null default now(),
  primary key (user_id, lesson_id, stage)
);

-- الأمان: كل مستخدم يرى ويعدّل تقدّمه هو فقط
alter table public.grammar_progress enable row level security;

drop policy if exists "grammar_progress_select_own" on public.grammar_progress;
create policy "grammar_progress_select_own" on public.grammar_progress
  for select using (auth.uid() = user_id);

drop policy if exists "grammar_progress_insert_own" on public.grammar_progress;
create policy "grammar_progress_insert_own" on public.grammar_progress
  for insert with check (auth.uid() = user_id);

drop policy if exists "grammar_progress_update_own" on public.grammar_progress;
create policy "grammar_progress_update_own" on public.grammar_progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ════════════════════════════════════════════════════════════════
--  إحصاءات المتعلّم (مصدر واحد لصفحة "تقدّمي" والشريط العلوي)
--  النقاط، الأسئلة، الدقّة، النشاط اليومي، السلسلة، الكلمات، القلوب
-- ════════════════════════════════════════════════════════════════
create table if not exists public.learner_stats (
  user_id     uuid        primary key references auth.users(id) on delete cascade,
  data        jsonb       not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

alter table public.learner_stats enable row level security;

drop policy if exists "learner_stats_select_own" on public.learner_stats;
create policy "learner_stats_select_own" on public.learner_stats
  for select using (auth.uid() = user_id);

drop policy if exists "learner_stats_insert_own" on public.learner_stats;
create policy "learner_stats_insert_own" on public.learner_stats
  for insert with check (auth.uid() = user_id);

drop policy if exists "learner_stats_update_own" on public.learner_stats;
create policy "learner_stats_update_own" on public.learner_stats
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
