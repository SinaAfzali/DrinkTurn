create or replace function public.is_valid_weekday_set(p_days smallint[])
returns boolean
language sql
immutable
parallel safe
set search_path = pg_catalog, public
as $$
  select coalesce(
    bool_and(day_value between 0 and 6)
      and count(*) = count(distinct day_value),
    true
  )
  from unnest(p_days) as days(day_value);
$$;

create table public.app_settings (
  id boolean primary key default true check (id),
  max_apps_per_owner integer check (max_apps_per_owner >= 0),
  updated_at timestamptz not null default transaction_timestamp(),
  updated_by uuid references auth.users(id) on delete restrict
);

insert into public.app_settings (id, max_apps_per_owner)
values (true, 1)
on conflict (id) do nothing;

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (display_name is null or length(btrim(display_name)) between 1 and 120),
  locale text not null default 'en' check (locale in ('en', 'fa')),
  created_at timestamptz not null default transaction_timestamp(),
  updated_at timestamptz not null default transaction_timestamp()
);

create table public.mini_apps (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete restrict,
  name text not null check (length(btrim(name)) between 1 and 120),
  slug text not null unique check (
    length(slug) between 3 and 63
    and slug = lower(slug)
    and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
  ),
  published_at timestamptz,
  timezone text not null default 'Asia/Tehran' check (timezone = 'Asia/Tehran'),
  calendar_system text not null default 'persian' check (calendar_system = 'persian'),
  end_of_day_time time not null default '00:00',
  weekly_off_days smallint[] not null default array[4, 5]::smallint[]
    check (public.is_valid_weekday_set(weekly_off_days)),
  iran_holidays_enabled boolean not null default true,
  active_cycle_id uuid,
  version bigint not null default 1 check (version > 0),
  created_at timestamptz not null default transaction_timestamp(),
  updated_at timestamptz not null default transaction_timestamp(),
  deleted_at timestamptz,
  unique (id, owner_id)
);

create index mini_apps_owner_idx on public.mini_apps (owner_id);

create type public.participant_kind as enum ('registered', 'local');

create table public.participants (
  id uuid primary key default gen_random_uuid(),
  mini_app_id uuid not null references public.mini_apps(id) on delete restrict,
  kind public.participant_kind not null,
  user_id uuid references auth.users(id) on delete restrict,
  display_name text not null check (length(btrim(display_name)) between 1 and 120),
  is_active boolean not null default true,
  order_position integer not null check (order_position > 0),
  created_at timestamptz not null default transaction_timestamp(),
  removed_at timestamptz,
  check ((kind = 'registered' and user_id is not null) or (kind = 'local' and user_id is null)),
  unique (id, mini_app_id)
);

create unique index participants_active_position_idx
  on public.participants (mini_app_id, order_position)
  where is_active and removed_at is null;
create unique index participants_registered_user_idx
  on public.participants (mini_app_id, user_id)
  where kind = 'registered' and is_active and removed_at is null;

create table public.custom_skip_dates (
  id uuid primary key default gen_random_uuid(),
  mini_app_id uuid not null references public.mini_apps(id) on delete restrict,
  local_date date not null,
  effective_from_local_date date not null,
  effective_to_local_date date,
  reason text check (reason is null or length(reason) <= 500),
  created_by uuid references auth.users(id) on delete restrict,
  created_at timestamptz not null default transaction_timestamp(),
  check (effective_to_local_date is null or effective_to_local_date >= effective_from_local_date),
  unique (id, mini_app_id),
  unique (mini_app_id, local_date, effective_from_local_date)
);

create index custom_skip_dates_effective_idx
  on public.custom_skip_dates (mini_app_id, local_date, effective_from_local_date, effective_to_local_date);

create table public.holiday_year_snapshots (
  id uuid primary key default gen_random_uuid(),
  provider_key text not null,
  jalali_year integer not null check (jalali_year between 1200 and 1600),
  fetched_at timestamptz not null default transaction_timestamp(),
  payload_hash text not null check (length(payload_hash) between 32 and 128),
  source_url text not null,
  parser_version text not null,
  status text not null check (status in ('validated', 'degraded', 'failed')),
  raw_payload jsonb,
  created_at timestamptz not null default transaction_timestamp(),
  unique (provider_key, jalali_year, payload_hash),
  unique (id, jalali_year)
);

create index holiday_year_snapshots_latest_idx
  on public.holiday_year_snapshots (provider_key, jalali_year, fetched_at desc);

create table public.holiday_items (
  id uuid primary key default gen_random_uuid(),
  snapshot_id uuid not null,
  jalali_year integer not null,
  local_gregorian_date date not null,
  persian_date_key text not null check (persian_date_key ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  title_en text,
  title_fa text,
  is_holiday boolean not null,
  source_item_key text not null,
  foreign key (snapshot_id, jalali_year)
    references public.holiday_year_snapshots(id, jalali_year) on delete restrict,
  unique (snapshot_id, local_gregorian_date, source_item_key)
);

create index holiday_items_snapshot_date_idx
  on public.holiday_items (snapshot_id, local_gregorian_date);
