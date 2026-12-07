create extension if not exists pgtap with schema extensions;
begin;
select plan(7);

insert into auth.users (
  id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
) values (
  '40000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated',
  'schema-owner@example.test', '', now(), '{}', '{}', now(), now()
) on conflict (id) do nothing;

insert into public.mini_apps (id, owner_id, name, slug)
values
  ('50000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000001', 'First', 'first-schema-test'),
  ('50000000-0000-4000-8000-000000000002', '40000000-0000-4000-8000-000000000001', 'Second', 'second-schema-test');
select is(
  (select count(*)::integer from public.mini_apps where owner_id = '40000000-0000-4000-8000-000000000001'),
  2,
  'schema permits multiple apps per owner without hard-coded uniqueness cap'
);

select throws_ok(
  $$insert into public.mini_apps (owner_id, name, slug, weekly_off_days)
    values ('40000000-0000-4000-8000-000000000001', 'Bad weekday', 'bad-weekday-test', array[7]::smallint[])$$,
  '23514', null, 'weekday values are restricted to zero through six'
);
select throws_ok(
  $$insert into public.mini_apps (owner_id, name, slug)
    values ('40000000-0000-4000-8000-000000000001', 'Duplicate slug', 'first-schema-test')$$,
  '23505', null, 'mini-app slugs are unique'
);
select throws_ok(
  $$insert into public.participants (mini_app_id, kind, user_id, display_name, order_position)
    values ('50000000-0000-4000-8000-000000000001', 'local', '40000000-0000-4000-8000-000000000001', 'Invalid local', 1)$$,
  '23514', null, 'local participants cannot link to an account'
);
select throws_ok(
  $$insert into public.participants (mini_app_id, kind, display_name, order_position)
    values ('90000000-0000-4000-8000-000000000001', 'local', 'Missing app', 1)$$,
  '23503', null, 'tenant rows require an existing parent app'
);
update public.app_settings set max_apps_per_owner = null where id;
select is(
  (select max_apps_per_owner from public.app_settings where id),
  null::integer,
  'null represents an unlimited app cap'
);

insert into public.cycles (id, app_id, sequence, status, start_local_date, started_at)
values (
  '60000000-0000-4000-8000-000000000001',
  '50000000-0000-4000-8000-000000000001',
  1,
  'active',
  current_date,
  now()
);
update public.mini_apps
set active_cycle_id = '60000000-0000-4000-8000-000000000001'
where id = '50000000-0000-4000-8000-000000000001';
select throws_ok(
  $$insert into public.cycles (app_id, sequence, status, start_local_date, started_at)
    values ('50000000-0000-4000-8000-000000000001', 2, 'active', current_date, now())$$,
  '23505', null, 'an app can have only one active cycle'
);

select * from finish();
rollback;
