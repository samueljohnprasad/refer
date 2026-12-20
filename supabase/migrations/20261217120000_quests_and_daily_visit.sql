-- Quests (AD-C19) and the gentle daily visit streak, on the server.
-- PRD: _bmad-output/initiative-happy-product-direction/prd-quests-and-daily-streak/prd-quests-and-daily-streak.md
-- Additive only. Progress is computed on read from practice_completions and never stored; a reward is written once
-- per key `quest:<quest_id>:<period_key>:<star>` (AD-C4) so the rows can later replay into companion_ledger (D1).
begin;

-- ── journal_records -> journal (AD-C17): the shipped kind map plus one line ─
create or replace function public.practice_acknowledge_v1(
  p_source_table text,
  p_source_id text,
  p_user_id uuid,
  p_completed_at timestamptz,
  p_exercise_type text default null,
  p_practice_session_id uuid default null,
  p_path_id text default null,
  p_path_version integer default null,
  p_practice_source text default null,
  p_practice_id text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_kind text;
  v_day_key date;
begin
  if p_user_id is null then
    return;
  end if;

  v_kind := case
    when p_source_table = 'moods' then 'checkin'
    when p_source_table = 'journal_records' then 'journal'
    when p_source_table = 'exercise_entries' and p_exercise_type = 'thought_catcher' then 'catch'
    when p_source_table = 'exercise_entries' and p_exercise_type in (
      'box_breathing', 'breathing_478', 'grounding_54321',
      'body_scan_pmr', 'mindful_breathing_1min'
    ) then 'calm'
    when p_source_table = 'exercise_entries' and p_exercise_type in (
      'thought_reframing', 'gratitude_reframe', 'abc_analysis', 'behavioral_activation',
      'decatastrophizing', 'worry_decision_tree', 'fear_ladder',
      'detached_mindfulness', 'attention_training'
    ) then 'practice'
    else null
  end;

  if v_kind is null then
    return;
  end if;

  -- stamped at acknowledge by the database clock: completed_at on exercise_entries is client-set.
  v_day_key := public.user_day_key(p_user_id, now());

  insert into public.practice_completions (
    user_id, practice_session_id, path_id, path_version, practice_ref, source_kind, source_id,
    completion_kind, completed_at, evidence_key,
    source_table, day_key, acknowledged_at, legacy
  )
  values (
    p_user_id,
    coalesce(p_practice_session_id, gen_random_uuid()),
    p_path_id,
    p_path_version,
    jsonb_build_object(
      'source', coalesce(p_practice_source, p_source_table),
      'id', coalesce(p_practice_id, p_exercise_type, p_source_id)
    ),
    p_source_table,
    p_source_id,
    v_kind,
    least(p_completed_at, now()),
    p_source_table || ':' || p_source_id,
    p_source_table,
    v_day_key,
    now(),
    false
  )
  -- no conflict target: the source index and unique(user_id, practice_session_id) both
  -- mean "already recorded", and a trigger error would roll back the person's own save.
  on conflict do nothing;
end;
$$;

revoke execute on function public.practice_acknowledge_v1(
  text, text, uuid, timestamptz, text, uuid, text, integer, text, text
) from public;

create or replace function public.journal_records_acknowledge_completion()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.practice_acknowledge_v1(
    p_source_table => 'journal_records',
    p_source_id => NEW.id::text,
    p_user_id => NEW.user_id,
    p_completed_at => now()
  );
  return NEW;
end;
$$;

revoke execute on function public.journal_records_acknowledge_completion() from public;

drop trigger if exists journal_records_acknowledge_completion_insert on public.journal_records;
create trigger journal_records_acknowledge_completion_insert
after insert on public.journal_records
for each row
when (NEW.user_id is not null)
execute function public.journal_records_acknowledge_completion();

create index if not exists practice_completions_user_day_idx
  on public.practice_completions (user_id, day_key)
  where legacy = false;

-- ── tables ──────────────────────────────────────────────────────────────────
-- seeded, versioned (AD-C15): a released row is never edited; new content is a new quest_id in a new version
create table if not exists public.quest_definition (
  quest_id text primary key,
  catalog_version integer not null,
  kind text not null check (kind in ('daily', 'weekly', 'special')),
  -- closed set over facts only (AD-C19): never a mood value, content, the closet or consecutive days
  predicate text not null check (predicate in ('completions', 'distinct_days', 'days_logged', 'kinds_tried')),
  arg_kinds text[] not null default '{}',
  -- star thresholds; the last one is the target. daily and special have one star
  stars integer[] not null check (cardinality(stars) between 1 and 3),
  reward_bamboo integer not null check (reward_bamboo > 0),
  starter boolean not null default false,
  title text not null,
  hint text,
  symbol text not null,
  tile text not null,
  sort_order integer not null,
  retired_at timestamptz
);

create table if not exists public.quest_daily_pick (
  user_id uuid not null references auth.users(id) on delete cascade,
  day_key date not null,
  quest_ids text[] not null,
  created_at timestamptz not null default now(),
  primary key (user_id, day_key)
);

create table if not exists public.quest_reward (
  user_id uuid not null references auth.users(id) on delete cascade,
  idempotency_key text not null,
  quest_id text not null references public.quest_definition(quest_id),
  period_key text not null,
  star integer not null,
  amount integer not null check (amount > 0),
  source text not null check (source in ('claim', 'settle')),
  created_at timestamptz not null default now(),
  primary key (user_id, idempotency_key)
);

create index if not exists quest_reward_user_quest_period_idx
  on public.quest_reward (user_id, quest_id, period_key);

-- a closed day or week whose met stars settle already credited
create table if not exists public.quest_settled_period (
  user_id uuid not null references auth.users(id) on delete cascade,
  period_key text not null,
  settled_at timestamptz not null default now(),
  primary key (user_id, period_key)
);

create table if not exists public.user_visit (
  user_id uuid not null references auth.users(id) on delete cascade,
  day_key date not null,
  created_at timestamptz not null default now(),
  primary key (user_id, day_key)
);

alter table public.quest_definition enable row level security;
alter table public.quest_daily_pick enable row level security;
alter table public.quest_reward enable row level security;
alter table public.quest_settled_period enable row level security;
alter table public.user_visit enable row level security;

drop policy if exists "Signed-in users can read quest definitions" on public.quest_definition;
create policy "Signed-in users can read quest definitions"
  on public.quest_definition for select to authenticated using (true);

drop policy if exists "Users can read their quest picks" on public.quest_daily_pick;
create policy "Users can read their quest picks"
  on public.quest_daily_pick for select using (auth.uid() = user_id);

drop policy if exists "Users can read their quest rewards" on public.quest_reward;
create policy "Users can read their quest rewards"
  on public.quest_reward for select using (auth.uid() = user_id);

drop policy if exists "Users can read their settled quest periods" on public.quest_settled_period;
create policy "Users can read their settled quest periods"
  on public.quest_settled_period for select using (auth.uid() = user_id);

drop policy if exists "Users can read their visits" on public.user_visit;
create policy "Users can read their visits"
  on public.user_visit for select using (auth.uid() = user_id);

-- only the definer functions below write these tables
revoke insert, update, delete on table
  public.quest_definition, public.quest_daily_pick, public.quest_reward, public.quest_settled_period, public.user_visit
  from anon, authenticated;

-- ── seed v1 (PRD FR-3) ──────────────────────────────────────────────────────
insert into public.quest_definition
  (quest_id, catalog_version, kind, predicate, arg_kinds, stars, reward_bamboo, starter, title, hint, symbol, tile, sort_order)
values
  ('dq-checkin',  1, 'daily',   'completions',   '{checkin}',        '{1}',     5,   true,  'Check in once',               null, 'face.smiling.inverse', '#F2A93B', 1),
  ('dq-catch',    1, 'daily',   'completions',   '{catch}',          '{1}',     5,   true,  'Catch a thought',             null, 'bubble.left.fill',     '#5BA4D9', 2),
  ('dq-calm',     1, 'daily',   'completions',   '{calm}',           '{1}',     5,   true,  'Take a calm minute',          null, 'leaf.fill',            '#6FA35B', 3),
  ('dq-journal',  1, 'daily',   'completions',   '{journal}',        '{1}',     5,   false, 'Write in your journal',       null, 'book.fill',            '#EE7B5B', 4),
  ('dq-practice', 1, 'daily',   'completions',   '{practice}',       '{1}',     5,   false, 'Do one exercise',             null, 'brain.head.profile',   '#3FB1A0', 5),
  ('wk-practice', 1, 'weekly',  'distinct_days', '{practice,catch}', '{2,4,6}', 10,  false, 'Practice',                    null, 'brain.head.profile',   '#5BA4D9', 10),
  ('wk-journal',  1, 'weekly',  'distinct_days', '{journal}',        '{2,4,6}', 10,  false, 'Journal',                     null, 'book.fill',            '#EE7B5B', 11),
  ('wk-calm',     1, 'weekly',  'distinct_days', '{calm}',           '{2,4,6}', 10,  false, 'Calm',                        null, 'leaf.fill',            '#6FA35B', 12),
  ('sq-days',     1, 'special', 'days_logged',   '{}',               '{7}',     100, false, 'Show up on 7 different days', 'Any practice counts. The days don''t need to be in a row.', 'calendar', '#4AA8E0', 20),
  ('sq-kinds',    1, 'special', 'kinds_tried',   '{}',               '{5}',     80,  false, 'Try 5 kinds of practice',     'Check in, journal, catch a thought, do an exercise or take a calm minute.', 'square.grid.2x2.fill', '#F2A93B', 21)
on conflict (quest_id) do nothing;

-- ── helpers (definer, never callable by clients) ────────────────────────────
-- weekly periods are ISO weeks (Monday first)
create or replace function public.quest_period_key(p_kind text, p_day date)
returns text
language sql
immutable
set search_path = public
as $$
  select case p_kind
    when 'daily' then p_day::text
    when 'weekly' then to_char(p_day, 'IYYY-"W"IW')
    else 'all'
  end;
$$;

-- a quest's progress for the period holding p_day, straight from the acknowledged completions
create or replace function public.quest_value(p_user_id uuid, p_def public.quest_definition, p_day date)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select (case p_def.predicate
    when 'completions' then (
      select count(*) from public.practice_completions pc
      where pc.user_id = p_user_id and not pc.legacy and pc.day_key = p_day
        and pc.completion_kind = any (p_def.arg_kinds))
    when 'distinct_days' then (
      select count(distinct pc.day_key) from public.practice_completions pc
      where pc.user_id = p_user_id and not pc.legacy
        and pc.day_key between date_trunc('week', p_day)::date and date_trunc('week', p_day)::date + 6
        and pc.completion_kind = any (p_def.arg_kinds))
    when 'days_logged' then (
      select count(distinct pc.day_key) from public.practice_completions pc
      where pc.user_id = p_user_id and not pc.legacy and pc.day_key <= p_day)
    when 'kinds_tried' then (
      select count(distinct pc.completion_kind) from public.practice_completions pc
      where pc.user_id = p_user_id and not pc.legacy and pc.day_key <= p_day)
  end)::integer;
$$;

-- writes one row per met star not yet rewarded; returns only the rows this call inserted
create or replace function public.quest_credit(
  p_user_id uuid, p_def public.quest_definition, p_period_key text, p_value integer, p_source text
)
returns table (reward_key text, reward_amount integer)
language sql
volatile
security definer
set search_path = public
as $$
  insert into public.quest_reward (user_id, idempotency_key, quest_id, period_key, star, amount, source)
  select p_user_id, 'quest:' || p_def.quest_id || ':' || p_period_key || ':' || s.star,
         p_def.quest_id, p_period_key, s.star::integer, p_def.reward_bamboo, p_source
  from unnest(p_def.stars) with ordinality as s(threshold, star)
  where s.threshold <= p_value
  on conflict (user_id, idempotency_key) do nothing
  returning quest_reward.idempotency_key, quest_reward.amount;
$$;

-- today's 3 daily picks, stored on first use and fixed for the day (AD-C19): kinds the user did on an earlier day
-- first (hash-ranked), then starters, then the rest
create or replace function public.quest_ensure_picks(p_user_id uuid, p_today date)
returns text[]
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  picks text[];
begin
  select p.quest_ids into picks from public.quest_daily_pick p where p.user_id = p_user_id and p.day_key = p_today;
  if picks is not null then
    return picks;
  end if;

  select array_agg(r.quest_id) into picks
  from (
    select d.quest_id
    from public.quest_definition d
    cross join lateral (
      select exists (
        select 1 from public.practice_completions pc
        where pc.user_id = p_user_id and not pc.legacy and pc.day_key < p_today
          and pc.completion_kind = any (d.arg_kinds)
      ) as done_before
    ) f
    where d.kind = 'daily' and d.retired_at is null
    order by f.done_before desc,
             case when f.done_before then md5(p_user_id::text || p_today::text || d.quest_id) end,
             d.starter desc,
             d.sort_order
    limit 3
  ) r;

  insert into public.quest_daily_pick (user_id, day_key, quest_ids)
  values (p_user_id, p_today, coalesce(picks, '{}'))
  on conflict do nothing;
  return coalesce(picks, '{}');
end;
$$;

-- credits every met, unclaimed star of a closed day or week, so a reward is never lost (AD-C19). Specials never
-- close, so they stay claimable and are not settled here. Returns what this call credited.
create or replace function public.quest_settle(p_user_id uuid, p_today date)
returns table (reward_key text, reward_amount integer)
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  pick record;
  wk date;
  def public.quest_definition;
  period text;
begin
  for pick in
    select p.day_key, p.quest_ids from public.quest_daily_pick p
    where p.user_id = p_user_id and p.day_key < p_today
      and not exists (
        select 1 from public.quest_settled_period s
        where s.user_id = p_user_id and s.period_key = p.day_key::text)
  loop
    for def in select * from public.quest_definition d where d.quest_id = any (pick.quest_ids) loop
      return query
        select * from public.quest_credit(p_user_id, def, pick.day_key::text, public.quest_value(p_user_id, def, pick.day_key), 'settle');
    end loop;
    insert into public.quest_settled_period (user_id, period_key) values (p_user_id, pick.day_key::text)
    on conflict do nothing;
  end loop;

  for wk in
    select distinct date_trunc('week', pc.day_key)::date
    from public.practice_completions pc
    where pc.user_id = p_user_id and not pc.legacy and pc.day_key < date_trunc('week', p_today)::date
      and not exists (
        select 1 from public.quest_settled_period s
        where s.user_id = p_user_id and s.period_key = public.quest_period_key('weekly', pc.day_key))
  loop
    period := public.quest_period_key('weekly', wk);
    for def in select * from public.quest_definition d where d.kind = 'weekly' and d.retired_at is null loop
      return query
        select * from public.quest_credit(p_user_id, def, period, public.quest_value(p_user_id, def, wk), 'settle');
    end loop;
    insert into public.quest_settled_period (user_id, period_key) values (p_user_id, period)
    on conflict do nothing;
  end loop;
end;
$$;

revoke execute on function public.quest_value(uuid, public.quest_definition, date) from public, anon, authenticated;
revoke execute on function public.quest_credit(uuid, public.quest_definition, text, integer, text) from public, anon, authenticated;
revoke execute on function public.quest_ensure_picks(uuid, date) from public, anon, authenticated;
revoke execute on function public.quest_settle(uuid, date) from public, anon, authenticated;

-- ── RPCs ────────────────────────────────────────────────────────────────────
-- settles closed periods, then returns today's quests with progress and claimed stars
create or replace function public.quests_v1()
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  caller uuid := auth.uid();
  today date;
  picks text[];
  settled jsonb;
  quests jsonb;
begin
  if caller is null then
    raise exception using errcode = '28000', message = 'not authenticated';
  end if;
  perform pg_advisory_xact_lock(hashtext('quest:' || caller::text));
  today := public.user_day_key(caller, now());

  select coalesce(jsonb_agg(jsonb_build_object('key', s.reward_key, 'amount', s.reward_amount)), '[]'::jsonb)
  into settled
  from public.quest_settle(caller, today) s;

  picks := public.quest_ensure_picks(caller, today);

  select coalesce(jsonb_agg(jsonb_build_object(
    'quest_id', d.quest_id,
    'kind', d.kind,
    'title', d.title,
    'hint', d.hint,
    'symbol', d.symbol,
    'tile', d.tile,
    'stars', to_jsonb(d.stars),
    'reward', d.reward_bamboo,
    'period_key', public.quest_period_key(d.kind, today),
    'value', public.quest_value(caller, d, today),
    'claimed_stars', coalesce((
      select jsonb_agg(r.star order by r.star) from public.quest_reward r
      where r.user_id = caller and r.quest_id = d.quest_id and r.period_key = public.quest_period_key(d.kind, today)
    ), '[]'::jsonb)
  ) order by d.sort_order), '[]'::jsonb)
  into quests
  from public.quest_definition d
  where d.retired_at is null and (d.kind <> 'daily' or d.quest_id = any (picks));

  return jsonb_build_object('day_key', today, 'settled', settled, 'quests', quests);
end;
$$;

-- re-evaluates under the lock and records every newly met star of the current period; the client never sends an amount
create or replace function public.claim_quest_v1(p_quest_id text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  caller uuid := auth.uid();
  today date;
  def public.quest_definition;
  picks text[];
  period text;
  credited jsonb;
  total integer;
  dailies_done boolean := false;
  dailies_total integer := 0;
begin
  if caller is null then
    raise exception using errcode = '28000', message = 'not authenticated';
  end if;
  perform pg_advisory_xact_lock(hashtext('quest:' || caller::text));
  today := public.user_day_key(caller, now());

  select * into def from public.quest_definition d where d.quest_id = p_quest_id and d.retired_at is null;
  if not found then
    return jsonb_build_object('outcome', 'unknown');
  end if;
  if def.kind = 'daily' then
    picks := public.quest_ensure_picks(caller, today);
    if not (p_quest_id = any (picks)) then
      return jsonb_build_object('outcome', 'not_met');
    end if;
  end if;

  period := public.quest_period_key(def.kind, today);
  select coalesce(jsonb_agg(jsonb_build_object('key', c.reward_key, 'amount', c.reward_amount)), '[]'::jsonb),
         coalesce(sum(c.reward_amount), 0)::integer
  into credited, total
  from public.quest_credit(caller, def, period, public.quest_value(caller, def, today), 'claim') c;

  if total = 0 then
    return jsonb_build_object('outcome', case when exists (
      select 1 from public.quest_reward r
      where r.user_id = caller and r.quest_id = def.quest_id and r.period_key = period
    ) then 'already' else 'not_met' end);
  end if;

  if def.kind = 'daily' then
    select coalesce(bool_and(exists (
             select 1 from public.quest_reward r
             where r.user_id = caller and r.quest_id = p.quest_id and r.period_key = period)), false),
           coalesce(sum(d.reward_bamboo), 0)::integer
    into dailies_done, dailies_total
    from unnest(picks) as p(quest_id)
    join public.quest_definition d on d.quest_id = p.quest_id;
  end if;

  return jsonb_build_object(
    'outcome', 'ok', 'amount', total, 'credited', credited,
    'dailies_done', dailies_done, 'dailies_total', dailies_total
  );
end;
$$;

-- one visit per day key; the streak is consecutive day keys ending today. A gap starts a fresh run, never a loss.
create or replace function public.record_visit_v1()
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  caller uuid := auth.uid();
  today date;
  inserted integer;
  first_ever boolean;
  streak integer := 0;
  d date;
  week_start date;
begin
  if caller is null then
    raise exception using errcode = '28000', message = 'not authenticated';
  end if;
  perform pg_advisory_xact_lock(hashtext('visit:' || caller::text));
  today := public.user_day_key(caller, now());

  first_ever := not exists (select 1 from public.user_visit v where v.user_id = caller and v.day_key < today);
  insert into public.user_visit (user_id, day_key) values (caller, today) on conflict do nothing;
  get diagnostics inserted = row_count;

  d := today;
  while exists (select 1 from public.user_visit v where v.user_id = caller and v.day_key = d) loop
    streak := streak + 1;
    d := d - 1;
  end loop;

  week_start := today - extract(dow from today)::integer; -- Sunday first, like the streak screen
  return jsonb_build_object(
    'first_today', inserted = 1,
    'first_ever', first_ever,
    'streak', streak,
    'today_index', extract(dow from today)::integer,
    'week', (
      select jsonb_agg(exists (
        select 1 from public.user_visit v where v.user_id = caller and v.day_key = week_start + i
      ) order by i)
      from generate_series(0, 6) as i
    ),
    'restarted', not first_ever and streak = 1,
    'milestone', streak = any (array[3, 7, 14, 30, 50, 100])
  );
end;
$$;

revoke execute on function public.quests_v1() from public, anon;
revoke execute on function public.claim_quest_v1(text) from public, anon;
revoke execute on function public.record_visit_v1() from public, anon;
grant execute on function public.quests_v1() to authenticated;
grant execute on function public.claim_quest_v1(text) to authenticated;
grant execute on function public.record_visit_v1() to authenticated;

commit;
