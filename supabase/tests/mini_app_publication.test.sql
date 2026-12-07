create extension if not exists pgtap with schema extensions;
begin;
select plan(7);

insert into auth.users (
  id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
) values
  ('82000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'publisher-a@example.test', '', now(), '{}', '{}', now(), now()),
  ('82000000-0000-4000-8000-000000000002', 'authenticated', 'authenticated', 'publisher-b@example.test', '', now(), '{}', '{}', now(), now())
on conflict (id) do nothing;

insert into public.mini_apps (id, owner_id, name, slug)
values (
  '83000000-0000-4000-8000-000000000001',
  '82000000-0000-4000-8000-000000000001',
  'Publication test',
  'publication-test-app'
);

select set_config('request.jwt.claim.sub', '82000000-0000-4000-8000-000000000001', true);
set local role authenticated;
select is(
  (select changed.published_at is not null
   from public.set_mini_app_published('83000000-0000-4000-8000-000000000001', true) changed),
  true,
  'owner can publish their mini-app'
);
select is(
  public.get_public_mini_app_current_by_slug('publication-test-app'),
  null::jsonb,
  'published mini-app without an active cycle does not leak schedule data'
);
select is(
  public.get_public_mini_app_shell_by_slug('publication-test-app')->>'has_active_cycle',
  'false',
  'published mini-app without a cycle exposes only its safe empty-state flag'
);
select is(
  (select changed.published_at
   from public.set_mini_app_published('83000000-0000-4000-8000-000000000001', false) changed),
  null::timestamptz,
  'owner can unpublish their mini-app'
);

reset role;
select set_config('request.jwt.claim.sub', '82000000-0000-4000-8000-000000000002', true);
set local role authenticated;
select throws_ok(
  $$select public.set_mini_app_published('83000000-0000-4000-8000-000000000001', true)$$,
  'P0002', 'mini_app_not_found', 'another owner cannot change publication state'
);

reset role;
select set_config('request.jwt.claim.sub', '', true);
set local role anon;
select is(
  public.get_public_mini_app_current_by_slug('publication-test-app'),
  null::jsonb,
  'unpublished mini-app resolves to the same safe empty result'
);
select is(
  public.get_public_mini_app_current_by_slug('unknown-publication-test-app'),
  null::jsonb,
  'unknown slug does not disclose whether an app exists'
);

reset role;
select * from finish();
rollback;
