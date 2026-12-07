create type public.cycle_status as enum ('draft', 'active', 'completed', 'abandoned');
create type public.schedule_slot_state as enum ('active', 'skipped', 'superseded');
create type public.assignment_attempt_status as enum ('pending', 'confirmed', 'missed', 'transferred', 'voided');
create type public.confirmation_source as enum ('manual', 'automatic', 'transferred');

create table public.cycles (
  id uuid primary key default gen_random_uuid(),
  app_id uuid not null references public.mini_apps(id) on delete restrict,
  sequence integer not null check (sequence > 0),
  status public.cycle_status not null default 'draft',
  start_local_date date,
  end_local_date date,
  started_at timestamptz,
  completed_at timestamptz,
  abandoned_at timestamptz,
  version bigint not null default 1 check (version > 0),
  created_by uuid references auth.users(id) on delete restrict,
  completed_by uuid references auth.users(id) on delete restrict,
  abandoned_by uuid references auth.users(id) on delete restrict,
  created_at timestamptz not null default transaction_timestamp(),
  unique (id, app_id),
  unique (app_id, sequence),
  check (end_local_date is null or start_local_date is null or end_local_date >= start_local_date),
  check (
    (status = 'draft' and started_at is null and completed_at is null and abandoned_at is null)
    or (status = 'active' and start_local_date is not null and started_at is not null
      and end_local_date is null and completed_at is null and abandoned_at is null)
    or (status = 'completed' and start_local_date is not null and started_at is not null
      and end_local_date is not null and completed_at is not null and abandoned_at is null)
    or (status = 'abandoned' and start_local_date is not null and started_at is not null
      and completed_at is null and abandoned_at is not null)
  )
);

create unique index cycles_one_active_per_app_idx
  on public.cycles (app_id)
  where status = 'active';

alter table public.mini_apps
  add constraint mini_apps_active_cycle_same_app_fk
  foreign key (active_cycle_id, id)
  references public.cycles (id, app_id)
  on delete restrict
  deferrable initially deferred;

create table public.cycle_settings_versions (
  id uuid primary key default gen_random_uuid(),
  app_id uuid not null,
  cycle_id uuid not null,
  version integer not null check (version > 0),
  effective_from_local_date date not null,
  timezone text not null check (timezone = 'Asia/Tehran'),
  calendar_system text not null check (calendar_system = 'persian'),
  end_of_day_time time not null,
  weekly_off_days smallint[] not null check (public.is_valid_weekday_set(weekly_off_days)),
  iran_holidays_enabled boolean not null,
  created_at timestamptz not null default transaction_timestamp(),
  created_by uuid references auth.users(id) on delete restrict,
  foreign key (cycle_id, app_id) references public.cycles(id, app_id) on delete restrict,
  unique (cycle_id, version),
  unique (cycle_id, effective_from_local_date),
  unique (id, cycle_id, app_id)
);

create table public.cycle_custom_skips (
  id uuid primary key default gen_random_uuid(),
  settings_version_id uuid not null,
  cycle_id uuid not null,
  app_id uuid not null,
  local_date date not null,
  source_skip_id uuid,
  reason_snapshot text,
  foreign key (settings_version_id, cycle_id, app_id)
    references public.cycle_settings_versions(id, cycle_id, app_id) on delete restrict,
  foreign key (source_skip_id, app_id)
    references public.custom_skip_dates(id, mini_app_id) on delete restrict,
  unique (settings_version_id, local_date)
);

create table public.cycle_holiday_snapshots (
  cycle_settings_version_id uuid not null,
  cycle_id uuid not null,
  app_id uuid not null,
  jalali_year integer not null check (jalali_year between 1200 and 1600),
  snapshot_id uuid,
  calendar_mode text not null check (calendar_mode in ('validated_holidays', 'weekdays_and_custom_only_degraded')),
  primary key (cycle_settings_version_id, jalali_year),
  foreign key (cycle_settings_version_id, cycle_id, app_id)
    references public.cycle_settings_versions(id, cycle_id, app_id) on delete restrict,
  foreign key (snapshot_id, jalali_year)
    references public.holiday_year_snapshots(id, jalali_year) on delete restrict,
  check ((calendar_mode = 'validated_holidays' and snapshot_id is not null)
    or (calendar_mode = 'weekdays_and_custom_only_degraded' and snapshot_id is null))
);

create table public.cycle_participants (
  id uuid primary key default gen_random_uuid(),
  app_id uuid not null,
  cycle_id uuid not null,
  participant_id uuid not null,
  display_name_snapshot text not null check (length(btrim(display_name_snapshot)) between 1 and 120),
  kind_snapshot public.participant_kind not null,
  linked_user_id_snapshot uuid,
  initial_position integer not null check (initial_position > 0),
  order_position integer check (order_position > 0),
  included_at timestamptz not null default transaction_timestamp(),
  removed_at timestamptz,
  foreign key (cycle_id, app_id) references public.cycles(id, app_id) on delete restrict,
  foreign key (participant_id, app_id) references public.participants(id, mini_app_id) on delete restrict,
  foreign key (linked_user_id_snapshot) references auth.users(id) on delete restrict,
  check ((removed_at is null and order_position is not null)
    or (removed_at is not null and order_position is null)),
  check ((kind_snapshot = 'registered' and linked_user_id_snapshot is not null)
    or (kind_snapshot = 'local' and linked_user_id_snapshot is null)),
  unique (id, cycle_id, app_id),
  unique (cycle_id, participant_id),
  unique (cycle_id, initial_position)
);

create unique index cycle_participants_active_order_idx
  on public.cycle_participants (cycle_id, order_position)
  where removed_at is null;

create table public.schedule_slots (
  id uuid primary key default gen_random_uuid(),
  app_id uuid not null,
  cycle_id uuid not null,
  local_date date not null,
  sequence integer not null check (sequence > 0),
  assigned_cycle_participant_id uuid,
  current_attempt_id uuid,
  slot_state public.schedule_slot_state not null default 'active',
  settings_version_id uuid not null,
  due_at timestamptz not null,
  version bigint not null default 1 check (version > 0),
  created_at timestamptz not null default transaction_timestamp(),
  foreign key (cycle_id, app_id) references public.cycles(id, app_id) on delete restrict,
  foreign key (assigned_cycle_participant_id, cycle_id, app_id)
    references public.cycle_participants(id, cycle_id, app_id) on delete restrict,
  foreign key (settings_version_id, cycle_id, app_id)
    references public.cycle_settings_versions(id, cycle_id, app_id) on delete restrict,
  unique (id, cycle_id, app_id),
  unique (id, cycle_id, app_id, local_date),
  unique (id, cycle_id, app_id, assigned_cycle_participant_id)
);

create unique index schedule_slots_live_date_idx
  on public.schedule_slots (cycle_id, local_date)
  where slot_state = 'active';
create unique index schedule_slots_live_sequence_idx
  on public.schedule_slots (cycle_id, sequence)
  where slot_state = 'active';
create index schedule_slots_cycle_date_idx
  on public.schedule_slots (app_id, cycle_id, local_date, slot_state);

create table public.assignment_attempts (
  id uuid primary key default gen_random_uuid(),
  app_id uuid not null,
  cycle_id uuid not null,
  slot_id uuid not null,
  cycle_participant_id uuid not null,
  assigned_local_date date not null,
  generation integer not null check (generation > 0),
  due_at timestamptz not null,
  status public.assignment_attempt_status not null default 'pending',
  confirmation_source public.confirmation_source,
  confirmed_at timestamptz,
  reason text,
  is_current boolean not null default true,
  created_at timestamptz not null default transaction_timestamp(),
  foreign key (slot_id, cycle_id, app_id, assigned_local_date)
    references public.schedule_slots(id, cycle_id, app_id, local_date) on delete restrict,
  foreign key (cycle_participant_id, cycle_id, app_id)
    references public.cycle_participants(id, cycle_id, app_id) on delete restrict,
  check (status <> 'confirmed' or (confirmation_source is not null and confirmed_at is not null)),
  unique (slot_id, generation),
  unique (id, cycle_id, app_id),
  unique (id, slot_id, cycle_id, app_id)
);

create unique index assignment_attempts_current_slot_idx
  on public.assignment_attempts (slot_id)
  where is_current;
create unique index assignment_attempts_current_pending_participant_idx
  on public.assignment_attempts (cycle_id, cycle_participant_id)
  where is_current and status = 'pending';
create index assignment_attempts_due_pending_idx
  on public.assignment_attempts (due_at, cycle_id, id)
  where is_current and status = 'pending';

alter table public.schedule_slots
  add constraint schedule_slots_current_attempt_same_slot_fk
  foreign key (current_attempt_id, id, cycle_id, app_id)
  references public.assignment_attempts (id, slot_id, cycle_id, app_id)
  on delete restrict
  deferrable initially deferred;

create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  app_id uuid not null references public.mini_apps(id) on delete restrict,
  cycle_id uuid,
  event_type text not null check (length(btrim(event_type)) between 1 and 100),
  actor_user_id uuid references auth.users(id) on delete restrict,
  occurred_at timestamptz not null default transaction_timestamp(),
  relevant_local_date date,
  idempotency_key text check (idempotency_key is null or length(idempotency_key) between 1 and 200),
  schema_version integer not null default 1 check (schema_version > 0),
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  foreign key (cycle_id, app_id) references public.cycles(id, app_id) on delete restrict,
  unique (id, app_id),
  unique (id, app_id, cycle_id)
);

create unique index audit_events_idempotency_idx
  on public.audit_events (app_id, idempotency_key)
  where idempotency_key is not null;
create index audit_events_app_cycle_cursor_idx
  on public.audit_events (app_id, cycle_id, occurred_at, id);

create table public.audit_event_entities (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null,
  app_id uuid not null,
  cycle_id uuid,
  entity_type text not null check (entity_type in ('participant', 'cycle_participant', 'slot', 'attempt')),
  entity_id uuid not null,
  participant_id uuid,
  cycle_participant_id uuid,
  slot_id uuid,
  attempt_id uuid,
  participant_label_snapshot text,
  foreign key (event_id, app_id) references public.audit_events(id, app_id) on delete restrict,
  foreign key (cycle_id, app_id) references public.cycles(id, app_id) on delete restrict,
  foreign key (participant_id, app_id) references public.participants(id, mini_app_id) on delete restrict,
  foreign key (cycle_participant_id, cycle_id, app_id)
    references public.cycle_participants(id, cycle_id, app_id) on delete restrict,
  foreign key (slot_id, cycle_id, app_id) references public.schedule_slots(id, cycle_id, app_id) on delete restrict,
  foreign key (attempt_id, cycle_id, app_id) references public.assignment_attempts(id, cycle_id, app_id) on delete restrict,
  check (
    (entity_type = 'participant' and participant_id = entity_id
      and cycle_participant_id is null and slot_id is null and attempt_id is null)
    or (entity_type = 'cycle_participant' and cycle_id is not null
      and cycle_participant_id = entity_id and participant_id is null and slot_id is null and attempt_id is null)
    or (entity_type = 'slot' and cycle_id is not null
      and slot_id = entity_id and participant_id is null and cycle_participant_id is null and attempt_id is null)
    or (entity_type = 'attempt' and cycle_id is not null
      and attempt_id = entity_id and participant_id is null and cycle_participant_id is null and slot_id is null)
  ),
  unique (event_id, entity_type, entity_id)
);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  app_id uuid not null references public.mini_apps(id) on delete restrict,
  target_email text not null check (target_email = lower(btrim(target_email)) and length(target_email) <= 320),
  token_hash bytea not null unique,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  sent_at timestamptz,
  created_by uuid references auth.users(id) on delete restrict,
  status text not null default 'pending' check (status in ('pending', 'sent', 'consumed', 'expired', 'revoked')),
  created_at timestamptz not null default transaction_timestamp(),
  check (expires_at > created_at)
);

create index invitations_app_expiry_idx on public.invitations (app_id, expires_at);
create index cycle_participants_app_cycle_idx on public.cycle_participants (app_id, cycle_id);
create index assignment_attempts_app_cycle_idx on public.assignment_attempts (app_id, cycle_id);
create index audit_event_entities_app_cycle_idx on public.audit_event_entities (app_id, cycle_id, event_id);

create or replace function public.assert_schedule_attempt_projection(
  p_slot_id uuid,
  p_cycle_id uuid,
  p_app_id uuid
)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_current_attempt_id uuid;
begin
  select slot.current_attempt_id
    into v_current_attempt_id
    from public.schedule_slots slot
   where slot.id = p_slot_id
     and slot.cycle_id = p_cycle_id
     and slot.app_id = p_app_id;

  if not found then
    return;
  end if;

  if v_current_attempt_id is not null and not exists (
    select 1
      from public.assignment_attempts attempt
     where attempt.id = v_current_attempt_id
       and attempt.slot_id = p_slot_id
       and attempt.cycle_id = p_cycle_id
       and attempt.app_id = p_app_id
       and attempt.is_current
  ) then
    raise exception 'schedule slot current attempt must reference a current attempt for that slot'
      using errcode = '23514';
  end if;

  if exists (
    select 1
      from public.assignment_attempts attempt
     where attempt.slot_id = p_slot_id
       and attempt.cycle_id = p_cycle_id
       and attempt.app_id = p_app_id
       and attempt.is_current
       and attempt.id is distinct from v_current_attempt_id
  ) then
    raise exception 'current assignment attempt must be referenced by its schedule slot'
      using errcode = '23514';
  end if;
end;
$$;

create or replace function public.check_schedule_attempt_projection()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
begin
  if tg_table_name = 'schedule_slots' then
    perform public.assert_schedule_attempt_projection(new.id, new.cycle_id, new.app_id);
  elsif tg_op = 'DELETE' then
    perform public.assert_schedule_attempt_projection(old.slot_id, old.cycle_id, old.app_id);
  else
    perform public.assert_schedule_attempt_projection(new.slot_id, new.cycle_id, new.app_id);
  end if;
  return null;
end;
$$;

create constraint trigger schedule_slots_attempt_consistency
  after insert or update on public.schedule_slots
  deferrable initially deferred
  for each row execute function public.check_schedule_attempt_projection();
create constraint trigger assignment_attempts_slot_consistency
  after insert or update or delete on public.assignment_attempts
  deferrable initially deferred
  for each row execute function public.check_schedule_attempt_projection();

create or replace function public.reject_audit_event_mutation()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
begin
  raise exception 'audit events are append-only' using errcode = '55000';
end;
$$;

create or replace function public.reject_immutable_record_mutation()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
begin
  raise exception 'immutable history and snapshot records cannot be changed'
    using errcode = '55000';
end;
$$;

create trigger audit_events_append_only
  before update or delete on public.audit_events
  for each row execute function public.reject_audit_event_mutation();
create trigger audit_event_entities_append_only
  before update or delete on public.audit_event_entities
  for each row execute function public.reject_immutable_record_mutation();
create trigger holiday_year_snapshots_immutable
  before update or delete on public.holiday_year_snapshots
  for each row execute function public.reject_immutable_record_mutation();
create trigger holiday_items_immutable
  before update or delete on public.holiday_items
  for each row execute function public.reject_immutable_record_mutation();
create trigger cycle_settings_versions_immutable
  before update or delete on public.cycle_settings_versions
  for each row execute function public.reject_immutable_record_mutation();
create trigger cycle_custom_skips_immutable
  before update or delete on public.cycle_custom_skips
  for each row execute function public.reject_immutable_record_mutation();
create trigger cycle_holiday_snapshots_immutable
  before update or delete on public.cycle_holiday_snapshots
  for each row execute function public.reject_immutable_record_mutation();

create or replace function public.assert_mini_app_active_cycle(p_app_id uuid)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_pointer uuid;
  v_active_cycle_id uuid;
begin
  select app.active_cycle_id
    into v_pointer
    from public.mini_apps app
   where app.id = p_app_id;
  if not found then
    return;
  end if;

  select cycle.id
    into v_active_cycle_id
    from public.cycles cycle
   where cycle.app_id = p_app_id
     and cycle.status = 'active';

  if v_pointer is distinct from v_active_cycle_id then
    raise exception 'mini-app active-cycle pointer must match its active cycle'
      using errcode = '23514';
  end if;
end;
$$;

create or replace function public.check_mini_app_active_cycle()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
begin
  if tg_table_name = 'mini_apps' then
    perform public.assert_mini_app_active_cycle(new.id);
  else
    perform public.assert_mini_app_active_cycle(new.app_id);
  end if;
  return null;
end;
$$;

create constraint trigger mini_apps_active_cycle_consistency
  after insert or update on public.mini_apps
  deferrable initially deferred
  for each row execute function public.check_mini_app_active_cycle();
create constraint trigger cycles_active_cycle_consistency
  after insert or update on public.cycles
  deferrable initially deferred
  for each row execute function public.check_mini_app_active_cycle();

create or replace function public.reject_identity_mutation()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
begin
  if tg_table_name = 'cycle_participants' and (
    new.app_id is distinct from old.app_id
    or new.cycle_id is distinct from old.cycle_id
    or new.participant_id is distinct from old.participant_id
    or new.display_name_snapshot is distinct from old.display_name_snapshot
    or new.kind_snapshot is distinct from old.kind_snapshot
    or new.linked_user_id_snapshot is distinct from old.linked_user_id_snapshot
    or new.initial_position is distinct from old.initial_position
    or new.included_at is distinct from old.included_at
  ) then
    raise exception 'cycle participant identity snapshots are immutable'
      using errcode = '55000';
  end if;

  if tg_table_name = 'assignment_attempts' and (
    new.app_id is distinct from old.app_id
    or new.cycle_id is distinct from old.cycle_id
    or new.slot_id is distinct from old.slot_id
    or new.cycle_participant_id is distinct from old.cycle_participant_id
    or new.assigned_local_date is distinct from old.assigned_local_date
    or new.generation is distinct from old.generation
    or new.created_at is distinct from old.created_at
  ) then
    raise exception 'assignment attempt identity is immutable'
      using errcode = '55000';
  end if;

  return new;
end;
$$;

create trigger cycle_participant_identity_immutable
  before update on public.cycle_participants
  for each row execute function public.reject_identity_mutation();
create trigger assignment_attempt_identity_immutable
  before update on public.assignment_attempts
  for each row execute function public.reject_identity_mutation();

revoke all on function public.assert_schedule_attempt_projection(uuid, uuid, uuid) from public;
revoke all on function public.assert_mini_app_active_cycle(uuid) from public;
revoke all on function public.check_schedule_attempt_projection() from public;
revoke all on function public.check_mini_app_active_cycle() from public;
revoke all on function public.reject_identity_mutation() from public;
revoke all on function public.reject_audit_event_mutation() from public;
revoke all on function public.reject_immutable_record_mutation() from public;
