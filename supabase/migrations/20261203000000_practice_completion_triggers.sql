-- Move practice-completion and insight-timezone writes behind the database.
-- Additive only: no column dropped or renamed, no row rewritten.
begin;

-- ── practice_completions: new columns ──────────────────────────────────────
alter table public.practice_completions
  add column if not exists source_table text,
  add column if not exists day_key date,
  add column if not exists acknowledged_at timestamptz,
  add column if not exists legacy boolean not null default true;

-- backfill existing rows with a day key derived from their stored completed_at (UTC).
-- source_table stays null (these rows have no activity-table origin) and legacy
-- is already true for them via the column default above.
update public.practice_completions
set day_key = (completed_at at time zone 'utc')::date
where day_key is null;

-- every pre-story row came from the old app-written path (Thought Catcher or an
-- exercise), which only ever stamped 'submitted' -- not a value in the new
-- {checkin, journal, catch, practice, calm, habit, lesson} enum. Per-row exercise
-- type isn't reliably recoverable from stored data, so legacy rows get the
-- closest single bucket; cosmetic only, since `legacy=true` already excludes
-- them from pay and the day-key read.
update public.practice_completions
set completion_kind = 'practice'
where completion_kind = 'submitted';

create unique index if not exists practice_completions_source_idx
  on public.practice_completions (source_table, source_id)
  where source_table is not null;

-- client can no longer write completions directly; only the trigger path (below) can.
revoke insert, update, delete on table public.practice_completions from authenticated;
drop policy if exists "Users can create their practice completions" on public.practice_completions;
drop policy if exists "Users can update their practice completions" on public.practice_completions;

-- ── insight_time_contexts: cooldown + monotonic day-key persistence ────────
alter table public.insight_time_contexts
  add column if not exists last_changed_at timestamptz,
  add column if not exists last_day_key date;

revoke insert, update, delete on table public.insight_time_contexts from authenticated;

-- ── exercise_entries: starter-path launch context, set by the app, copied by the trigger ──
-- Client-claimed labels only: they never decide kind, source, day key or pay.
alter table public.exercise_entries
  add column if not exists practice_session_id uuid,
  add column if not exists path_id text,
  add column if not exists path_version integer,
  add column if not exists practice_source text,
  add column if not exists practice_id text;

-- ── user_day_key: AD-C7 monotonic day-key formula ───────────────────────────
-- never decreases (compared against the last stored key), capped at UTC date + 1,
-- falls back to the UTC date when the user has no pinned zone yet.
create or replace function public.user_day_key(p_user_id uuid, p_at timestamptz)
returns date
language plpgsql
security definer
set search_path = public
as $$
declare
  ctx public.insight_time_contexts;
  utc_date date := (p_at at time zone 'utc')::date;
  cap date := utc_date + 1;
  local_date date;
  candidate date;
begin
  select * into ctx from public.insight_time_contexts where user_id = p_user_id;

  local_date := case
    when ctx.user_id is null then utc_date
    else (p_at at time zone ctx.timezone)::date
  end;

  candidate := greatest(local_date, coalesce(ctx.last_day_key, local_date));
  if candidate > cap then
    candidate := cap;
  end if;

  if ctx.user_id is not null then
    update public.insight_time_contexts
    set last_day_key = candidate
    where user_id = p_user_id;
  end if;

  return candidate;
end;
$$;

revoke execute on function public.user_day_key(uuid, timestamptz) from public;

-- ── companion_set_time_context_zone: replaces the app's direct upsert ──────
-- same zone: no-op. different zone within 7 days of the last change: no-op.
-- otherwise: pin/change the zone and bump timezone_epoch.
create or replace function public.companion_set_time_context_zone(p_timezone text)
returns public.insight_time_contexts
language plpgsql
security definer
set search_path = public
as $$
declare
  caller uuid := auth.uid();
  existing public.insight_time_contexts;
  result public.insight_time_contexts;
begin
  if caller is null then
    raise exception using errcode = '28000', message = 'not authenticated';
  end if;

  select * into existing from public.insight_time_contexts where user_id = caller;

  if existing.user_id is null then
    -- pinning is not a "change": last_changed_at stays null until the first
    -- actual zone change, so that change is exempt from the cooldown below
    -- regardless of how soon after the pin it happens (criterion 8).
    insert into public.insight_time_contexts (user_id, timezone, timezone_epoch, last_changed_at, updated_at)
    values (caller, p_timezone, 1, null, now())
    returning * into result;
    return result;
  end if;

  if existing.timezone = p_timezone then
    return existing;
  end if;

  if existing.last_changed_at is not null and now() - existing.last_changed_at < interval '7 days' then
    return existing;
  end if;

  update public.insight_time_contexts
  set timezone = p_timezone,
      timezone_epoch = timezone_epoch + 1,
      last_changed_at = now(),
      updated_at = now()
  where user_id = caller
  returning * into result;

  return result;
end;
$$;

grant execute on function public.companion_set_time_context_zone(text) to authenticated;

-- ── practice_acknowledge_v1: fixed kind map, idempotent insert ─────────────
-- completion_kind/source_table/source_id are never taken from the caller --
-- only from this fixed map and the TG_TABLE_NAME/NEW.id the trigger wrappers pass in.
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

-- ── per-table trigger wrappers (read each table's own columns, then call the shared function) ──
create or replace function public.moods_acknowledge_completion()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.practice_acknowledge_v1(
    p_source_table => 'moods',
    p_source_id => NEW.id::text,
    p_user_id => NEW.user_id,
    p_completed_at => now()
  );
  return NEW;
end;
$$;

revoke execute on function public.moods_acknowledge_completion() from public;

drop trigger if exists moods_acknowledge_completion_insert on public.moods;
create trigger moods_acknowledge_completion_insert
after insert on public.moods
for each row
when (NEW.user_id is not null)
execute function public.moods_acknowledge_completion();

drop trigger if exists moods_acknowledge_completion_update on public.moods;
create trigger moods_acknowledge_completion_update
after update on public.moods
for each row
when (NEW.user_id is not null and NEW.user_id is distinct from OLD.user_id)
execute function public.moods_acknowledge_completion();

create or replace function public.exercise_entries_acknowledge_completion()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.practice_acknowledge_v1(
    p_source_table => 'exercise_entries',
    p_source_id => NEW.id::text,
    p_user_id => NEW.user_id,
    p_completed_at => NEW.completed_at,
    p_exercise_type => NEW.exercise_type,
    p_practice_session_id => NEW.practice_session_id,
    p_path_id => NEW.path_id,
    p_path_version => NEW.path_version,
    p_practice_source => NEW.practice_source,
    p_practice_id => NEW.practice_id
  );
  return NEW;
end;
$$;

revoke execute on function public.exercise_entries_acknowledge_completion() from public;

drop trigger if exists exercise_entries_acknowledge_completion_insert on public.exercise_entries;
create trigger exercise_entries_acknowledge_completion_insert
after insert on public.exercise_entries
for each row
when (NEW.completed_at is not null)
execute function public.exercise_entries_acknowledge_completion();

drop trigger if exists exercise_entries_acknowledge_completion_update on public.exercise_entries;
create trigger exercise_entries_acknowledge_completion_update
after update on public.exercise_entries
for each row
when (OLD.completed_at is null and NEW.completed_at is not null)
execute function public.exercise_entries_acknowledge_completion();

commit;
