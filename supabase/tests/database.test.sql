create extension if not exists pgtap with schema extensions;
begin;
select plan(9);

select has_table('public', 'app_settings', 'central settings table exists');
select has_table('public', 'profiles', 'profiles table exists');
select has_table('public', 'mini_apps', 'tenant root table exists');
select has_table('public', 'participants', 'participants table exists');
select has_table('public', 'cycles', 'cycles table exists');
select has_table('public', 'schedule_slots', 'schedule projection exists');
select has_table('public', 'assignment_attempts', 'attempt projection exists');
select has_table('public', 'audit_events', 'append-only event table exists');
select is(
  (select max_apps_per_owner from public.app_settings where id),
  1,
  'central mini-app cap is seeded to one'
);

select * from finish();
rollback;
