do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'drinkturn_public_reader') then
    create role drinkturn_public_reader nologin noinherit nobypassrls;
  end if;
end;
$$;


alter table public.app_settings enable row level security;
alter table public.profiles enable row level security;
alter table public.mini_apps enable row level security;
alter table public.participants enable row level security;
alter table public.custom_skip_dates enable row level security;
alter table public.holiday_year_snapshots enable row level security;
alter table public.holiday_items enable row level security;
alter table public.cycles enable row level security;
alter table public.cycle_settings_versions enable row level security;
alter table public.cycle_custom_skips enable row level security;
alter table public.cycle_holiday_snapshots enable row level security;
alter table public.cycle_participants enable row level security;
alter table public.schedule_slots enable row level security;
alter table public.assignment_attempts enable row level security;
alter table public.audit_events enable row level security;
alter table public.audit_event_entities enable row level security;
alter table public.invitations enable row level security;

create policy profiles_select_own on public.profiles
  for select to authenticated using (user_id = (select auth.uid()));
create policy profiles_insert_own on public.profiles
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy mini_apps_select_owner on public.mini_apps
  for select to authenticated using (owner_id = (select auth.uid()));
create policy participants_select_owner on public.participants
  for select to authenticated using (exists (
    select 1 from public.mini_apps app
    where app.id = participants.mini_app_id and app.owner_id = (select auth.uid())
  ));
create policy custom_skip_dates_select_owner on public.custom_skip_dates
  for select to authenticated using (exists (
    select 1 from public.mini_apps app
    where app.id = custom_skip_dates.mini_app_id and app.owner_id = (select auth.uid())
  ));
create policy holiday_year_snapshots_select_owner on public.holiday_year_snapshots
  for select to authenticated using (exists (
    select 1
    from public.cycle_holiday_snapshots selected
    join public.cycle_settings_versions settings
      on settings.id = selected.cycle_settings_version_id
     and settings.cycle_id = selected.cycle_id
     and settings.app_id = selected.app_id
    join public.mini_apps app on app.id = settings.app_id
    where selected.snapshot_id = holiday_year_snapshots.id
      and app.owner_id = (select auth.uid())
  ));
create policy holiday_items_select_owner on public.holiday_items
  for select to authenticated using (exists (
    select 1 from public.holiday_year_snapshots snapshot
    where snapshot.id = holiday_items.snapshot_id
  ));
create policy cycles_select_owner on public.cycles
  for select to authenticated using (exists (
    select 1 from public.mini_apps app
    where app.id = cycles.app_id and app.owner_id = (select auth.uid())
  ));
create policy cycle_settings_versions_select_owner on public.cycle_settings_versions
  for select to authenticated using (exists (
    select 1 from public.mini_apps app
    where app.id = cycle_settings_versions.app_id and app.owner_id = (select auth.uid())
  ));
create policy cycle_custom_skips_select_owner on public.cycle_custom_skips
  for select to authenticated using (exists (
    select 1 from public.mini_apps app
    where app.id = cycle_custom_skips.app_id and app.owner_id = (select auth.uid())
  ));
create policy cycle_holiday_snapshots_select_owner on public.cycle_holiday_snapshots
  for select to authenticated using (exists (
    select 1 from public.mini_apps app
    where app.id = cycle_holiday_snapshots.app_id and app.owner_id = (select auth.uid())
  ));
create policy cycle_participants_select_owner on public.cycle_participants
  for select to authenticated using (exists (
    select 1 from public.mini_apps app
    where app.id = cycle_participants.app_id and app.owner_id = (select auth.uid())
  ));
create policy schedule_slots_select_owner on public.schedule_slots
  for select to authenticated using (exists (
    select 1 from public.mini_apps app
    where app.id = schedule_slots.app_id and app.owner_id = (select auth.uid())
  ));
create policy assignment_attempts_select_owner on public.assignment_attempts
  for select to authenticated using (exists (
    select 1 from public.mini_apps app
    where app.id = assignment_attempts.app_id and app.owner_id = (select auth.uid())
  ));
create policy audit_events_select_owner on public.audit_events
  for select to authenticated using (exists (
    select 1 from public.mini_apps app
    where app.id = audit_events.app_id and app.owner_id = (select auth.uid())
  ));
create policy audit_event_entities_select_owner on public.audit_event_entities
  for select to authenticated using (exists (
    select 1 from public.mini_apps app
    where app.id = audit_event_entities.app_id and app.owner_id = (select auth.uid())
  ));
create policy invitations_select_owner on public.invitations
  for select to authenticated using (exists (
    select 1 from public.mini_apps app
    where app.id = invitations.app_id and app.owner_id = (select auth.uid())
  ));

create policy mini_apps_public_reader on public.mini_apps
  for select to drinkturn_public_reader
  using (published_at is not null and deleted_at is null);
create policy cycles_public_reader on public.cycles
  for select to drinkturn_public_reader
  using (
    status = 'active'
    and exists (
      select 1 from public.mini_apps app
      where app.id = cycles.app_id
        and app.active_cycle_id = cycles.id
        and app.published_at is not null
        and app.deleted_at is null
    )
  );
create policy cycle_settings_versions_public_reader on public.cycle_settings_versions
  for select to drinkturn_public_reader
  using (exists (
    select 1 from public.cycles cycle
    where cycle.id = cycle_settings_versions.cycle_id
      and cycle.app_id = cycle_settings_versions.app_id
      and cycle.status = 'active'
  ));
create policy cycle_custom_skips_public_reader on public.cycle_custom_skips
  for select to drinkturn_public_reader
  using (exists (
    select 1 from public.cycles cycle
    where cycle.id = cycle_custom_skips.cycle_id
      and cycle.app_id = cycle_custom_skips.app_id
      and cycle.status = 'active'
  ));
create policy cycle_holiday_snapshots_public_reader on public.cycle_holiday_snapshots
  for select to drinkturn_public_reader
  using (exists (
    select 1 from public.cycles cycle
    where cycle.id = cycle_holiday_snapshots.cycle_id
      and cycle.app_id = cycle_holiday_snapshots.app_id
      and cycle.status = 'active'
  ));
create policy holiday_year_snapshots_public_reader on public.holiday_year_snapshots
  for select to drinkturn_public_reader
  using (exists (
    select 1 from public.cycle_holiday_snapshots selected
    join public.cycles cycle on cycle.id = selected.cycle_id and cycle.app_id = selected.app_id
    join public.mini_apps app on app.id = cycle.app_id and app.active_cycle_id = cycle.id
    where selected.snapshot_id = holiday_year_snapshots.id
      and cycle.status = 'active'
      and app.published_at is not null
      and app.deleted_at is null
  ));
create policy holiday_items_public_reader on public.holiday_items
  for select to drinkturn_public_reader
  using (exists (
    select 1 from public.holiday_year_snapshots snapshot
    where snapshot.id = holiday_items.snapshot_id
  ));
create policy cycle_participants_public_reader on public.cycle_participants
  for select to drinkturn_public_reader
  using (
    removed_at is null
    and exists (
      select 1 from public.cycles cycle
      where cycle.id = cycle_participants.cycle_id
        and cycle.app_id = cycle_participants.app_id
        and cycle.status = 'active'
    )
  );
create policy schedule_slots_public_reader on public.schedule_slots
  for select to drinkturn_public_reader
  using (
    slot_state = 'active'
    and exists (
      select 1 from public.cycles cycle
      where cycle.id = schedule_slots.cycle_id
        and cycle.app_id = schedule_slots.app_id
        and cycle.status = 'active'
    )
  );
create policy assignment_attempts_public_reader on public.assignment_attempts
  for select to drinkturn_public_reader
  using (
    is_current
    and status in ('pending', 'confirmed')
    and exists (
      select 1 from public.schedule_slots slot
      where slot.id = assignment_attempts.slot_id
        and slot.cycle_id = assignment_attempts.cycle_id
        and slot.app_id = assignment_attempts.app_id
        and slot.slot_state = 'active'
    )
  );
create policy audit_events_public_reader on public.audit_events
  for select to drinkturn_public_reader
  using (
    event_type in (
      'cycle_started', 'assignment_confirmed', 'assignment_skipped',
      'participant_added', 'participant_removed', 'participant_reordered',
      'assignment_swapped'
    )
    and cycle_id is not null
    and exists (
      select 1 from public.cycles cycle
      join public.mini_apps app on app.id = cycle.app_id and app.active_cycle_id = cycle.id
      where cycle.id = audit_events.cycle_id
        and cycle.app_id = audit_events.app_id
        and cycle.status = 'active'
        and app.published_at is not null
        and app.deleted_at is null
    )
  );

create or replace function public.get_public_mini_app_current_by_slug(p_slug text)
returns jsonb
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select jsonb_build_object(
    'app', jsonb_build_object(
      'id', app.id,
      'name', app.name,
      'slug', app.slug,
      'timezone', app.timezone,
      'calendar_system', app.calendar_system
    ),
    'cycle', jsonb_build_object(
      'id', cycle.id,
      'sequence', cycle.sequence,
      'start_local_date', cycle.start_local_date,
      'end_local_date', cycle.end_local_date
    ),
    'participants', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', cp.id,
        'display_name', cp.display_name_snapshot,
        'position', cp.order_position
      ) order by cp.order_position, cp.id)
      from public.cycle_participants cp
      where cp.cycle_id = cycle.id
        and cp.app_id = app.id
        and cp.removed_at is null
    ), '[]'::jsonb),
    'schedule', coalesce((
      select jsonb_agg(jsonb_build_object(
        'date', slot.local_date,
        'sequence', slot.sequence,
        'assignee', cp.display_name_snapshot,
        'status', attempt.status
      ) order by slot.local_date, slot.sequence)
      from public.schedule_slots slot
      left join public.cycle_participants cp
        on cp.id = slot.assigned_cycle_participant_id
       and cp.cycle_id = slot.cycle_id
       and cp.app_id = slot.app_id
      left join public.assignment_attempts attempt
        on attempt.id = slot.current_attempt_id
       and attempt.slot_id = slot.id
       and attempt.is_current
      where slot.cycle_id = cycle.id
        and slot.app_id = app.id
        and slot.slot_state = 'active'
    ), '[]'::jsonb),
    'calendar', jsonb_build_object(
      'status', case when not exists (
        select 1 from public.cycle_holiday_snapshots holiday_selection
        where holiday_selection.cycle_id = cycle.id
          and holiday_selection.app_id = app.id
          and holiday_selection.calendar_mode = 'validated_holidays'
      ) or exists (
        select 1 from public.cycle_holiday_snapshots holiday_selection
        where holiday_selection.cycle_id = cycle.id
          and holiday_selection.app_id = app.id
          and holiday_selection.calendar_mode = 'weekdays_and_custom_only_degraded'
      ) then 'degraded' else 'validated' end,
      'holidays', coalesce((
        select jsonb_agg(jsonb_build_object(
          'date', item.local_gregorian_date,
          'title_en', item.title_en,
          'title_fa', item.title_fa
        ) order by item.local_gregorian_date)
        from public.cycle_holiday_snapshots holiday_selection
        join public.holiday_items item
          on item.snapshot_id = holiday_selection.snapshot_id
         and item.jalali_year = holiday_selection.jalali_year
        where holiday_selection.cycle_id = cycle.id
          and holiday_selection.app_id = app.id
      ), '[]'::jsonb),
      'skips', coalesce((
        select jsonb_agg(skip.local_date order by skip.local_date)
        from public.cycle_custom_skips skip
        where skip.cycle_id = cycle.id and skip.app_id = app.id
      ), '[]'::jsonb)
    ),
    'events', coalesce((
      select jsonb_agg(jsonb_build_object(
        'type', event.event_type,
        'occurred_at', event.occurred_at,
        'date', event.relevant_local_date
      ) order by event.occurred_at, event.id)
      from public.audit_events event
      where event.app_id = app.id
        and event.cycle_id = cycle.id
        and event.event_type in (
          'cycle_started', 'assignment_confirmed', 'assignment_skipped',
          'participant_added', 'participant_removed', 'participant_reordered',
          'assignment_swapped'
        )
    ), '[]'::jsonb)
  )
  from public.mini_apps app
  join public.cycles cycle
    on cycle.id = app.active_cycle_id
   and cycle.app_id = app.id
   and cycle.status = 'active'
  where app.slug = lower(btrim(p_slug))
    and app.published_at is not null
    and app.deleted_at is null;
$$;

revoke all on function public.get_public_mini_app_current_by_slug(text) from public;
grant usage, create on schema public to drinkturn_public_reader;
alter function public.get_public_mini_app_current_by_slug(text) owner to drinkturn_public_reader;
revoke create on schema public from drinkturn_public_reader;
grant select on public.mini_apps, public.cycles, public.cycle_settings_versions,
  public.cycle_custom_skips, public.cycle_holiday_snapshots, public.holiday_year_snapshots,
  public.holiday_items, public.cycle_participants, public.schedule_slots,
  public.assignment_attempts, public.audit_events to drinkturn_public_reader;
grant execute on function public.get_public_mini_app_current_by_slug(text) to anon, authenticated;

revoke all privileges on table
  public.app_settings, public.profiles, public.mini_apps, public.participants,
  public.custom_skip_dates, public.holiday_year_snapshots, public.holiday_items,
  public.cycles, public.cycle_settings_versions, public.cycle_custom_skips,
  public.cycle_holiday_snapshots, public.cycle_participants, public.schedule_slots,
  public.assignment_attempts, public.audit_events, public.audit_event_entities,
  public.invitations
from public, anon, authenticated, service_role;
grant select on public.profiles, public.mini_apps, public.participants,
  public.custom_skip_dates, public.holiday_year_snapshots, public.holiday_items,
  public.cycles, public.cycle_settings_versions, public.cycle_custom_skips,
  public.cycle_holiday_snapshots, public.cycle_participants, public.schedule_slots,
  public.assignment_attempts, public.audit_events, public.audit_event_entities,
  public.invitations to authenticated;
grant insert, update on public.profiles to authenticated;
grant usage on schema public to anon, authenticated;
