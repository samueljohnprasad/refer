-- Bamboo and the Wardrobe on the server (AD-C3, AD-C4, AD-C11, AD-C12, AD-C13, AD-C15).
-- PRD: _bmad-output/initiative-happy-product-direction/prd-bamboo-and-wardrobe-on-the-server/prd-bamboo-and-wardrobe-on-the-server.md
-- Additive; reruns safely. companion_ledger is append-only and companion_post is its only writer, so the cached
-- balance always equals the ledger sum (AD-C3). Every spend or credit carries an idempotency key (AD-C4). Quest
-- rewards enter the ledger from a trigger on quest_reward. The catalog seed comes from
-- scripts/companion-catalog-seed.ts; new catalog rows go in a new migration (AD-C15).
begin;

-- ── tables ──────────────────────────────────────────────────────────────────
create table if not exists public.companion_catalog (
  kind text not null check (kind in ('item', 'coat', 'den', 'heart')),
  item_id text not null,
  slot text,
  price integer not null check (price >= 0),
  obtain text not null check (obtain in ('buy', 'gift', 'find', 'starter')),
  min_stage integer not null default 0,
  catalog_version integer not null default 1,
  retired_at timestamptz,
  primary key (kind, item_id)
);

-- one row; the kill switch is earn_enabled
create table if not exists public.economy_config (
  id boolean primary key default true check (id),
  config_version integer not null default 1,
  sell_ratio numeric not null default 0.5 check (sell_ratio >= 0 and sell_ratio < 1),
  daily_pick_count integer not null default 4,
  daily_pick_discount_pct integer not null default 20,
  hatch_gift_bamboo integer not null default 100,
  earn_enabled boolean not null default true
);
insert into public.economy_config (id) values (true) on conflict do nothing;

create table if not exists public.companion_balance (
  user_id uuid primary key references auth.users(id) on delete cascade,
  bamboo integer not null default 0 check (bamboo >= 0),
  revision integer not null default 0
);

create table if not exists public.companion_ledger (
  seq bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  amount integer not null,
  reason text not null check (reason in (
    'earn', 'full_energy', 'adventure_return', 'gift_hatch', 'quest_reward', 'purchase', 'sale')),
  ref text,
  idempotency_key text not null,
  request_hash text,
  local_day_key date,
  config_version integer not null,
  created_at timestamptz not null default now(),
  unique (user_id, idempotency_key)
);

create index if not exists companion_ledger_user_seq_idx on public.companion_ledger (user_id, seq desc);

-- den ids are the composite `slot:id` (the client's denKey)
create table if not exists public.companion_owned (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('item', 'coat', 'den')),
  item_id text not null,
  source text not null check (source in ('buy', 'find', 'gift', 'starter')),
  price_paid integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (user_id, kind, item_id)
);

create table if not exists public.companion_closet (
  user_id uuid primary key references auth.users(id) on delete cascade,
  equipped jsonb not null default '{}',
  den jsonb not null default '{"wall":"sage","left":"monstera","right":"armchair","rug":"lavender","lights":"fairy"}',
  coat text not null default 'classic',
  heart text not null default 'lavender',
  looks jsonb not null default '[]',
  revision integer not null default 0
);

create table if not exists public.companion_daily_pick (
  user_id uuid not null references auth.users(id) on delete cascade,
  day_key date not null,
  item_ids text[] not null,
  primary key (user_id, day_key)
);

alter table public.companion_catalog enable row level security;
alter table public.economy_config enable row level security;
alter table public.companion_balance enable row level security;
alter table public.companion_ledger enable row level security;
alter table public.companion_owned enable row level security;
alter table public.companion_closet enable row level security;
alter table public.companion_daily_pick enable row level security;

drop policy if exists "Signed-in users can read the companion catalog" on public.companion_catalog;
create policy "Signed-in users can read the companion catalog"
  on public.companion_catalog for select to authenticated using (true);

drop policy if exists "Signed-in users can read the economy config" on public.economy_config;
create policy "Signed-in users can read the economy config"
  on public.economy_config for select to authenticated using (true);

drop policy if exists "Users can read their Bamboo balance" on public.companion_balance;
create policy "Users can read their Bamboo balance"
  on public.companion_balance for select using (auth.uid() = user_id);

drop policy if exists "Users can read their Bamboo ledger" on public.companion_ledger;
create policy "Users can read their Bamboo ledger"
  on public.companion_ledger for select using (auth.uid() = user_id);

drop policy if exists "Users can read what they own" on public.companion_owned;
create policy "Users can read what they own"
  on public.companion_owned for select using (auth.uid() = user_id);

drop policy if exists "Users can read their closet" on public.companion_closet;
create policy "Users can read their closet"
  on public.companion_closet for select using (auth.uid() = user_id);

drop policy if exists "Users can read their daily picks" on public.companion_daily_pick;
create policy "Users can read their daily picks"
  on public.companion_daily_pick for select using (auth.uid() = user_id);

-- only the definer functions below write these tables
revoke insert, update, delete on table
  public.companion_catalog, public.economy_config, public.companion_balance, public.companion_ledger,
  public.companion_owned, public.companion_closet, public.companion_daily_pick
  from anon, authenticated;

-- a ledger row is never changed; deletes are blocked by the revoke above (not a trigger) so the auth.users cascade works
create or replace function public.companion_ledger_immutable()
returns trigger
language plpgsql
as $$
begin
  raise exception 'companion_ledger is append-only';
end;
$$;

drop trigger if exists companion_ledger_no_update on public.companion_ledger;
create trigger companion_ledger_no_update
  before update on public.companion_ledger
  for each row execute function public.companion_ledger_immutable();

-- ── catalog seed v1 (generated by scripts/companion-catalog-seed.ts) ────────
insert into public.companion_catalog (kind, item_id, slot, price, obtain, min_stage) values
  ('item', 'beanie', 'hat', 80, 'gift', 0),
  ('item', 'sproutHat', 'hat', 100, 'buy', 0),
  ('item', 'headphones', 'hat', 140, 'buy', 0),
  ('item', 'chef', 'hat', 140, 'buy', 0),
  ('item', 'witch', 'hat', 160, 'buy', 0),
  ('item', 'santa', 'hat', 160, 'buy', 0),
  ('item', 'frogHat', 'hat', 0, 'find', 0),
  ('item', 'crown', 'hat', 0, 'find', 0),
  ('item', 'blush', 'glasses', 60, 'buy', 0),
  ('item', 'roundSpecs', 'glasses', 90, 'buy', 0),
  ('item', 'sleepMask', 'glasses', 90, 'buy', 0),
  ('item', 'monocle', 'glasses', 120, 'buy', 0),
  ('item', 'starShades', 'glasses', 140, 'buy', 0),
  ('item', 'heartShades', 'glasses', 140, 'buy', 0),
  ('item', 'bandana', 'neck', 60, 'buy', 0),
  ('item', 'bowtie', 'neck', 80, 'buy', 0),
  ('item', 'xmasScarf', 'neck', 100, 'buy', 0),
  ('item', 'pearls', 'neck', 160, 'buy', 0),
  ('item', 'lei', 'neck', 0, 'find', 0),
  ('item', 'medal', 'neck', 0, 'find', 0),
  ('item', 'sweater', 'outfit', 120, 'buy', 0),
  ('item', 'hoodie', 'outfit', 140, 'buy', 0),
  ('item', 'overalls', 'outfit', 140, 'buy', 0),
  ('item', 'raincoat', 'outfit', 160, 'buy', 0),
  ('item', 'dress', 'outfit', 200, 'buy', 0),
  ('item', 'tuxedo', 'outfit', 240, 'buy', 0),
  ('item', 'shell', 'back', 160, 'buy', 0),
  ('item', 'guitar', 'back', 180, 'buy', 0),
  ('item', 'cape', 'back', 220, 'buy', 0),
  ('item', 'jetpack', 'back', 300, 'buy', 0),
  ('item', 'backpack', 'back', 0, 'find', 0),
  ('item', 'wings', 'back', 0, 'find', 0),
  ('item', 'slippers', 'shoes', 60, 'buy', 0),
  ('item', 'sneakers', 'shoes', 80, 'buy', 0),
  ('item', 'rainboots', 'shoes', 100, 'buy', 0),
  ('coat', 'classic', null, 0, 'starter', 0),
  ('coat', 'matcha', null, 150, 'buy', 0),
  ('coat', 'cocoa', null, 150, 'buy', 0),
  ('coat', 'sakura', null, 150, 'buy', 0),
  ('coat', 'taro', null, 150, 'buy', 1),
  ('coat', 'sunbear', null, 150, 'buy', 1),
  ('coat', 'snowpuff', null, 150, 'buy', 1),
  ('coat', 'redpanda', null, 150, 'buy', 1),
  ('den', 'wall:sage', 'wall', 0, 'starter', 0),
  ('den', 'wall:cream', 'wall', 80, 'buy', 0),
  ('den', 'wall:lavender', 'wall', 80, 'buy', 0),
  ('den', 'wall:peach', 'wall', 80, 'buy', 0),
  ('den', 'left:monstera', 'left', 0, 'starter', 0),
  ('den', 'left:lamp', 'left', 120, 'buy', 0),
  ('den', 'left:catbamboo', 'left', 160, 'buy', 0),
  ('den', 'right:armchair', 'right', 0, 'starter', 0),
  ('den', 'right:desk', 'right', 240, 'buy', 0),
  ('den', 'right:fireplace', 'right', 400, 'buy', 0),
  ('den', 'rug:lavender', 'rug', 0, 'starter', 0),
  ('den', 'rug:sageoval', 'rug', 80, 'buy', 0),
  ('den', 'rug:tatami', 'rug', 160, 'buy', 0),
  ('den', 'lights:', 'lights', 0, 'buy', 0),
  ('den', 'lights:fairy', 'lights', 120, 'starter', 0),
  ('heart', 'lavender', null, 0, 'starter', 0),
  ('heart', 'peach', null, 0, 'starter', 0),
  ('heart', 'mint', null, 0, 'starter', 0),
  ('heart', 'sky', null, 0, 'starter', 0),
  ('heart', 'butter', null, 0, 'starter', 0)
on conflict (kind, item_id) do nothing;

-- ── helpers (definer, never callable by clients) ────────────────────────────
-- first call of every companion RPC. The day key goes first (it writes the person's time-context row) and the balance
-- row second: quest RPCs reach the balance row only after their own day key, so the two never wait in opposite orders.
-- Companion RPCs must never take the quest advisory lock.
create or replace function public.companion_enter(p_user uuid)
returns date
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  today date := public.user_day_key(p_user, now());
begin
  insert into public.companion_balance (user_id) values (p_user) on conflict do nothing;
  perform 1 from public.companion_balance b where b.user_id = p_user for update;
  return today;
end;
$$;

-- the only writer of the ledger and the balance: false when the key was already used. check (bamboo >= 0) is the
-- last-line overdraft guard, so a bad amount rolls the whole call back
create or replace function public.companion_post(
  p_user uuid, p_amount integer, p_reason text, p_ref text, p_key text, p_hash text default null, p_at timestamptz default null
)
returns boolean
language plpgsql
volatile
security definer
set search_path = public
as $$
begin
  insert into public.companion_ledger
    (user_id, amount, reason, ref, idempotency_key, request_hash, local_day_key, config_version, created_at)
  values (
    p_user, p_amount, p_reason, p_ref, p_key, p_hash,
    case when p_at is null then public.user_day_key(p_user, now()) else (p_at at time zone 'utc')::date end,
    (select c.config_version from public.economy_config c),
    coalesce(p_at, now()))
  on conflict (user_id, idempotency_key) do nothing;
  if not found then
    return false;
  end if;

  insert into public.companion_balance (user_id) values (p_user) on conflict do nothing;
  update public.companion_balance b set bamboo = b.bamboo + p_amount, revision = b.revision + 1 where b.user_id = p_user;
  return true;
end;
$$;

create or replace function public.companion_paused()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select not c.earn_enabled from public.economy_config c), false);
$$;

-- the day's picks, stored on first use and fixed for the day: buyable Items the person does not own, hash-ranked
create or replace function public.companion_ensure_picks(p_user uuid, p_day date)
returns text[]
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  picks text[];
begin
  select d.item_ids into picks from public.companion_daily_pick d where d.user_id = p_user and d.day_key = p_day;
  if picks is not null then
    return picks;
  end if;

  select array_agg(r.item_id) into picks
  from (
    select c.item_id
    from public.companion_catalog c
    where c.kind = 'item' and c.obtain = 'buy' and c.retired_at is null
      and not exists (
        select 1 from public.companion_owned o where o.user_id = p_user and o.kind = 'item' and o.item_id = c.item_id)
    order by md5(p_user::text || p_day::text || c.item_id)
    limit (select cfg.daily_pick_count from public.economy_config cfg)
  ) r;

  insert into public.companion_daily_pick (user_id, day_key, item_ids)
  values (p_user, p_day, coalesce(picks, '{}'))
  on conflict do nothing;
  return coalesce(picks, '{}');
end;
$$;

-- list price, or the daily-pick discount for a picked Item (integer division = floor)
create or replace function public.companion_price(p_user uuid, p_cat public.companion_catalog, p_day date)
returns integer
language plpgsql
volatile
security definer
set search_path = public
as $$
begin
  if p_cat.kind = 'item' and p_cat.item_id = any (public.companion_ensure_picks(p_user, p_day)) then
    return p_cat.price - p_cat.price * (select c.daily_pick_discount_pct from public.economy_config c) / 100;
  end if;
  return p_cat.price;
end;
$$;

-- an owned Item that fits the Slot (the closet never trusts the client's ids)
create or replace function public.companion_owns_for_slot(p_user uuid, p_slot text, p_item_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.companion_owned o
    join public.companion_catalog c on c.kind = o.kind and c.item_id = o.item_id
    where o.user_id = p_user and o.kind = 'item' and o.item_id = p_item_id and c.slot = p_slot
  );
$$;

-- 'already' when the key was used by the same request, 'key_conflict' by another one, null when unused
create or replace function public.companion_replay(p_user uuid, p_key text, p_hash text)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select case when l.request_hash = p_hash then 'already' else 'key_conflict' end
  from public.companion_ledger l
  where l.user_id = p_user and l.idempotency_key = p_key;
$$;

-- the CompanionSnapshot fields the server owns; the app fills the Adventure fields with defaults
create or replace function public.companion_snapshot(p_user uuid, p_day date)
returns jsonb
language sql
volatile
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'serverNow', now(),
    'bamboo', coalesce((select b.bamboo from public.companion_balance b where b.user_id = p_user), 0),
    'owned', coalesce((
      select jsonb_agg(o.item_id) from public.companion_owned o where o.user_id = p_user and o.kind = 'item'), '[]'::jsonb),
    'dailyPicks', to_jsonb(public.companion_ensure_picks(p_user, p_day)),
    'closet', jsonb_build_object(
      'equipped', coalesce(c.equipped, '{}'::jsonb),
      'den', coalesce(c.den, '{}'::jsonb),
      'looks', coalesce(c.looks, '[]'::jsonb),
      'coat', coalesce(c.coat, 'classic'),
      'heart', coalesce(c.heart, 'lavender'),
      'coatsOwned', coalesce((
        select jsonb_agg(o.item_id) from public.companion_owned o where o.user_id = p_user and o.kind = 'coat'), '["classic"]'::jsonb),
      'denOwned', coalesce((
        select jsonb_agg(o.item_id) from public.companion_owned o where o.user_id = p_user and o.kind = 'den'), '[]'::jsonb)),
    'sellsFor', coalesce((
      select jsonb_object_agg(o.item_id, floor(o.price_paid * (select cfg.sell_ratio from public.economy_config cfg))::integer)
      from public.companion_owned o
      where o.user_id = p_user and o.source = 'buy' and o.kind in ('item', 'den')), '{}'::jsonb))
  from (select 1) one
  left join public.companion_closet c on c.user_id = p_user;
$$;

create or replace function public.companion_answer(p_user uuid, p_outcome text)
returns jsonb
language sql
volatile
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'outcome', p_outcome,
    'snapshot', public.companion_snapshot(p_user, public.user_day_key(p_user, now())));
$$;

revoke execute on function public.companion_enter(uuid) from public, anon, authenticated;
revoke execute on function public.companion_post(uuid, integer, text, text, text, text, timestamptz) from public, anon, authenticated;
revoke execute on function public.companion_paused() from public, anon, authenticated;
revoke execute on function public.companion_ensure_picks(uuid, date) from public, anon, authenticated;
revoke execute on function public.companion_price(uuid, public.companion_catalog, date) from public, anon, authenticated;
revoke execute on function public.companion_owns_for_slot(uuid, text, text) from public, anon, authenticated;
revoke execute on function public.companion_replay(uuid, text, text) from public, anon, authenticated;
revoke execute on function public.companion_snapshot(uuid, date) from public, anon, authenticated;
revoke execute on function public.companion_answer(uuid, text) from public, anon, authenticated;

-- ── RPCs ────────────────────────────────────────────────────────────────────
-- pays the hatch gift once, pins the time zone and gives the starter closet (FR-25)
create or replace function public.companion_init_v1(p_tz text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  caller uuid := auth.uid();
  today date;
begin
  if caller is null then
    raise exception using errcode = '28000', message = 'not authenticated';
  end if;
  perform public.companion_set_time_context_zone(p_tz);
  today := public.companion_enter(caller);

  if not public.companion_post(
    caller, (select c.hatch_gift_bamboo from public.economy_config c), 'gift_hatch', 'hatch', 'gift:hatch'
  ) then
    return public.companion_answer(caller, 'already');
  end if;

  insert into public.companion_closet (user_id) values (caller) on conflict do nothing;
  insert into public.companion_owned (user_id, kind, item_id, source)
  select caller, c.kind, c.item_id, 'starter'
  from public.companion_catalog c
  where c.obtain = 'starter' and c.kind in ('coat', 'den')
  on conflict do nothing;
  insert into public.companion_owned (user_id, kind, item_id, source)
  values (caller, 'item', 'beanie', 'gift')
  on conflict do nothing;
  return public.companion_answer(caller, 'ok');
end;
$$;

create or replace function public.companion_sync_v1()
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  caller uuid := auth.uid();
  today date;
begin
  if caller is null then
    raise exception using errcode = '28000', message = 'not authenticated';
  end if;
  today := public.companion_enter(caller);
  return public.companion_answer(caller, 'ok');
end;
$$;

-- the server prices the buy; the client only states the price it saw, so a stale sheet never charges a different amount
create or replace function public.companion_buy_v1(p_kind text, p_item_id text, p_expected_price integer, p_intent_id text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  caller uuid := auth.uid();
  today date;
  idem_key text := 'buy:' || p_intent_id;
  req_hash text := md5(p_kind || ':' || p_item_id || ':' || p_expected_price);
  seen text;
  cat public.companion_catalog;
  charge integer;
begin
  if caller is null then
    raise exception using errcode = '28000', message = 'not authenticated';
  end if;
  today := public.companion_enter(caller);

  if public.companion_paused() then
    return public.companion_answer(caller, 'paused');
  end if;
  seen := public.companion_replay(caller, idem_key, req_hash);
  if seen is not null then
    return public.companion_answer(caller, seen);
  end if;

  select * into cat from public.companion_catalog c
  where c.kind = p_kind and c.item_id = p_item_id and c.kind in ('item', 'coat', 'den');
  if not found then
    return public.companion_answer(caller, 'unknown');
  end if;
  if cat.retired_at is not null then
    return public.companion_answer(caller, 'retired');
  end if;
  if cat.obtain <> 'buy' then
    return public.companion_answer(caller, 'not_buyable');
  end if;
  if exists (
    select 1 from public.companion_owned o where o.user_id = caller and o.kind = p_kind and o.item_id = p_item_id
  ) then
    return public.companion_answer(caller, 'owned');
  end if;
  if cat.min_stage > 0 then -- stage is always Cub until Adventures ship
    return public.companion_answer(caller, 'locked');
  end if;

  charge := public.companion_price(caller, cat, today);
  if charge <> p_expected_price then
    return jsonb_build_object(
      'outcome', 'price_changed', 'price', charge, 'snapshot', public.companion_snapshot(caller, today));
  end if;
  if (select b.bamboo from public.companion_balance b where b.user_id = caller) < charge then
    return public.companion_answer(caller, 'poor');
  end if;

  perform public.companion_post(caller, -charge, 'purchase', p_kind || ':' || p_item_id, idem_key, req_hash);
  insert into public.companion_owned (user_id, kind, item_id, source, price_paid)
  values (caller, p_kind, p_item_id, 'buy', charge);
  return public.companion_answer(caller, 'ok');
end;
$$;

-- sells at sell_ratio of what was paid; starters, gifts, Finds and Coats are never sellable, and neither is a worn piece
create or replace function public.companion_sell_v1(p_kind text, p_item_id text, p_intent_id text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  caller uuid := auth.uid();
  today date;
  idem_key text := 'sell:' || p_intent_id;
  req_hash text := md5(p_kind || ':' || p_item_id);
  seen text;
  own public.companion_owned;
  credit integer;
begin
  if caller is null then
    raise exception using errcode = '28000', message = 'not authenticated';
  end if;
  today := public.companion_enter(caller);

  if public.companion_paused() then
    return public.companion_answer(caller, 'paused');
  end if;
  seen := public.companion_replay(caller, idem_key, req_hash);
  if seen is not null then
    return public.companion_answer(caller, seen);
  end if;

  select * into own from public.companion_owned o
  where o.user_id = caller and o.kind = p_kind and o.item_id = p_item_id;
  if not found then
    return public.companion_answer(caller, 'not_owned');
  end if;
  if p_kind = 'coat' or own.source <> 'buy' then
    return public.companion_answer(caller, 'not_sellable');
  end if;
  if (p_kind = 'item' and exists (
        select 1 from public.companion_closet c, jsonb_each_text(c.equipped) e
        where c.user_id = caller and e.value = p_item_id))
     or (p_kind = 'den' and exists (
        select 1 from public.companion_closet c
        where c.user_id = caller and c.den ->> split_part(p_item_id, ':', 1) = split_part(p_item_id, ':', 2)))
  then
    return public.companion_answer(caller, 'worn');
  end if;

  credit := floor(own.price_paid * (select c.sell_ratio from public.economy_config c))::integer;
  delete from public.companion_owned o where o.user_id = caller and o.kind = p_kind and o.item_id = p_item_id;
  perform public.companion_post(caller, credit, 'sale', p_kind || ':' || p_item_id, idem_key, req_hash);

  if p_kind = 'item' then -- a sold Item leaves every saved Look
    update public.companion_closet c set
      looks = coalesce((
        select jsonb_agg(jsonb_set(l, '{set}', coalesce((
          select jsonb_object_agg(e.k, e.v) from jsonb_each(l -> 'set') e(k, v) where e.v <> to_jsonb(p_item_id)), '{}'::jsonb)))
        from jsonb_array_elements(c.looks) l), '[]'::jsonb),
      revision = c.revision + 1
    where c.user_id = caller;
  end if;
  return public.companion_answer(caller, 'ok');
end;
$$;

-- applies a closet patch: {equipped:{slot:id|null}, den:{slot:id}, coat, heart, add_look:{id,name,set}}. An id the
-- person does not own is dropped, never trusted (AD-C13); closet edits never touch money.
create or replace function public.companion_closet_save_v1(p_patch jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  caller uuid := auth.uid();
  today date;
  cl public.companion_closet;
  r record;
  new_equipped jsonb;
  new_den jsonb;
  new_coat text;
  new_heart text;
  new_looks jsonb;
begin
  if caller is null then
    raise exception using errcode = '28000', message = 'not authenticated';
  end if;
  today := public.companion_enter(caller);

  insert into public.companion_closet (user_id) values (caller) on conflict do nothing;
  select * into cl from public.companion_closet c where c.user_id = caller;
  new_equipped := cl.equipped;
  new_den := cl.den;
  new_coat := cl.coat;
  new_heart := cl.heart;
  new_looks := cl.looks;

  if p_patch ? 'add_look' and jsonb_array_length(cl.looks) >= 3 then -- AC3: three saved Looks at most
    return public.companion_answer(caller, 'capped');
  end if;

  for r in select * from jsonb_each_text(coalesce(p_patch -> 'equipped', '{}'::jsonb)) loop
    if r.value is null then
      new_equipped := new_equipped - r.key;
    elsif public.companion_owns_for_slot(caller, r.key, r.value) then
      new_equipped := new_equipped || jsonb_build_object(r.key, r.value);
    end if;
  end loop;

  for r in select * from jsonb_each_text(coalesce(p_patch -> 'den', '{}'::jsonb)) loop
    if exists (
      select 1 from public.companion_owned o
      where o.user_id = caller and o.kind = 'den' and o.item_id = r.key || ':' || r.value
    ) then
      new_den := new_den || jsonb_build_object(r.key, r.value);
    end if;
  end loop;

  if p_patch ? 'coat' and exists (
    select 1 from public.companion_owned o where o.user_id = caller and o.kind = 'coat' and o.item_id = p_patch ->> 'coat'
  ) then
    new_coat := p_patch ->> 'coat';
  end if;

  if p_patch ? 'heart' and exists (
    select 1 from public.companion_catalog c where c.kind = 'heart' and c.item_id = p_patch ->> 'heart'
  ) then
    new_heart := p_patch ->> 'heart';
  end if;

  if p_patch ? 'add_look' then
    new_looks := new_looks || jsonb_build_array(jsonb_build_object(
      'id', coalesce(p_patch #>> '{add_look,id}', gen_random_uuid()::text),
      'name', left(coalesce(p_patch #>> '{add_look,name}', 'My Look'), 40),
      'set', coalesce((
        select jsonb_object_agg(e.key, e.value)
        from jsonb_each_text(coalesce(p_patch #> '{add_look,set}', '{}'::jsonb)) e
        where public.companion_owns_for_slot(caller, e.key, e.value)), '{}'::jsonb)));
  end if;

  update public.companion_closet c set
    equipped = new_equipped, den = new_den, coat = new_coat, heart = new_heart, looks = new_looks,
    revision = c.revision + 1
  where c.user_id = caller;
  return public.companion_answer(caller, 'ok');
end;
$$;

-- newest first, 50 a page; next is the cursor for the following page, null at the end
create or replace function public.companion_ledger_v1(p_cursor bigint default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  caller uuid := auth.uid();
  page jsonb;
  n integer;
  last_seq bigint;
begin
  if caller is null then
    raise exception using errcode = '28000', message = 'not authenticated';
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
           'key', r.idempotency_key, 'reason', r.reason, 'ref', r.ref, 'title', q.title,
           'amount', r.amount, 'at', r.created_at) order by r.seq desc), '[]'::jsonb),
         count(*), min(r.seq)
  into page, n, last_seq
  from (
    select l.* from public.companion_ledger l
    where l.user_id = caller and (p_cursor is null or l.seq < p_cursor)
    order by l.seq desc
    limit 50
  ) r
  left join public.quest_definition q on r.reason = 'quest_reward' and q.quest_id = r.ref;

  return jsonb_build_object('rows', page, 'next', case when n = 50 then last_seq end);
end;
$$;

revoke execute on function public.companion_init_v1(text) from public, anon;
revoke execute on function public.companion_sync_v1() from public, anon;
revoke execute on function public.companion_buy_v1(text, text, integer, text) from public, anon;
revoke execute on function public.companion_sell_v1(text, text, text) from public, anon;
revoke execute on function public.companion_closet_save_v1(jsonb) from public, anon;
revoke execute on function public.companion_ledger_v1(bigint) from public, anon;
grant execute on function public.companion_init_v1(text) to authenticated;
grant execute on function public.companion_sync_v1() to authenticated;
grant execute on function public.companion_buy_v1(text, text, integer, text) to authenticated;
grant execute on function public.companion_sell_v1(text, text, text) to authenticated;
grant execute on function public.companion_closet_save_v1(jsonb) to authenticated;
grant execute on function public.companion_ledger_v1(bigint) to authenticated;

-- ── quest rewards into the ledger (FR-7) ────────────────────────────────────
-- every quest_reward row, from a claim or a settle, becomes one ledger row under the same key
create or replace function public.quest_reward_to_ledger()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.companion_post(new.user_id, new.amount, 'quest_reward', new.quest_id, new.idempotency_key);
  return new;
end;
$$;

revoke execute on function public.quest_reward_to_ledger() from public, anon, authenticated;

drop trigger if exists quest_reward_to_ledger on public.quest_reward;
create trigger quest_reward_to_ledger
  after insert on public.quest_reward
  for each row execute function public.quest_reward_to_ledger();

-- rewards recorded before this migration: nothing earned is lost (AD-C12); a rerun adds nothing (same keys)
do $$
declare
  r record;
begin
  for r in select * from public.quest_reward order by created_at, idempotency_key loop
    perform public.companion_post(r.user_id, r.amount, 'quest_reward', r.quest_id, r.idempotency_key, null, r.created_at);
  end loop;
end;
$$;

-- ── kill switch: the quests migration's settle and claim, plus the paused guard ─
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
  if public.companion_paused() then
    return;
  end if;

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
  if public.companion_paused() then
    return jsonb_build_object('outcome', 'paused');
  end if;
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

revoke execute on function public.quest_settle(uuid, date) from public, anon, authenticated;
revoke execute on function public.claim_quest_v1(text) from public, anon;
grant execute on function public.claim_quest_v1(text) to authenticated;

commit;
