create extension if not exists pgtap with schema extensions;
begin;
select plan(10);

insert into auth.users (
  id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
) values
  ('10000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'owner-a@example.test', '', now(), '{}', '{}', now(), now()),
  ('10000000-0000-4000-8000-000000000002', 'authenticated', 'authenticated', 'owner-b@example.test', '', now(), '{}', '{}', now(), now())
on conflict (id) do nothing;

insert into public.mini_apps (id, owner_id, name, slug, published_at)
values
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'Published app', 'published-test-app', now()),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', 'Private app', 'private-test-app', null);

insert into public.cycles (id, app_id, sequence, status, start_local_date, started_at)
values
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 1, 'active', current_date, now()),
  ('30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000002', 1, 'active', current_date, now());

insert into public.participants (id, mini_app_id, kind, user_id, display_name, order_position)
values (
  '70000000-0000-4000-8000-000000000001',
  '20000000-0000-4000-8000-000000000001',
  'registered',
  '10000000-0000-4000-8000-000000000002',
  'Linked participant',
  1
);

update public.mini_apps
set active_cycle_id = case id
  when '20000000-0000-4000-8000-000000000001' then '30000000-0000-4000-8000-000000000001'::uuid
  else '30000000-0000-4000-8000-000000000002'::uuid
end
where id in (
  '20000000-0000-4000-8000-000000000001',
  '20000000-0000-4000-8000-000000000002'
);

set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
select is((select count(*)::integer from public.mini_apps), 1, 'owner A only sees their own mini-app');
select is((select count(*)::integer from public.cycles), 1, 'owner A only sees their own cycles');

select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000002', true);
select is((select count(*)::integer from public.mini_apps), 1, 'owner B only sees their own mini-app');
select is((select count(*)::integer from public.participants), 0, 'participant linkage does not grant tenant access');

reset role;
set local role anon;
select throws_ok(
  $$select * from public.mini_apps$$,
  '42501',
  null,
  'anonymous callers cannot select tenant base tables'
);
select throws_ok(
  $$select * from public.audit_events$$,
  '42501',
  null,
  'anonymous callers cannot read event history'
);
select throws_ok(
  $$insert into public.mini_apps (owner_id, name, slug)
    values ('10000000-0000-4000-8000-000000000001', 'Anon app', 'anon-write-test')$$,
  '42501',
  null,
  'anonymous callers cannot mutate tenant tables'
);
select ok(
  public.get_public_mini_app_current_by_slug('published-test-app') is not null,
  'public projection returns a published active cycle'
);
select is(
  public.get_public_mini_app_current_by_slug('published-test-app')->'app'->>'name',
  'Published app',
  'public projection returns the approved app name'
);
select is(
  public.get_public_mini_app_current_by_slug('private-test-app'),
  null::jsonb,
  'public projection does not disclose unpublished apps'
);

select * from finish();
rollback;
