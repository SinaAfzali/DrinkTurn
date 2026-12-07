create extension if not exists pgtap with schema extensions;
begin;
select plan(9);

insert into auth.users (
  id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
) values (
  '81000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated',
  'mini-app-limit@example.test', '', now(), '{}', '{}', now(), now()
) on conflict (id) do nothing;

select set_config('request.jwt.claim.sub', '81000000-0000-4000-8000-000000000001', true);
update public.app_settings set max_apps_per_owner = 0 where id;
set local role authenticated;
select throws_ok(
  $$select public.create_mini_app('Zero cap', 'zero-cap-test')$$,
  'P0001', 'app_limit_reached', 'zero cap rejects the first mini-app'
);

reset role;
update public.app_settings set max_apps_per_owner = 1 where id;
set local role authenticated;
select is(
  (select created.slug from public.create_mini_app('One cap', 'one-cap-test') created),
  'one-cap-test',
  'cap one allows the first mini-app'
);
select throws_ok(
  $$select public.create_mini_app('One cap second', 'one-cap-second-test')$$,
  'P0001', 'app_limit_reached', 'cap one rejects an additional mini-app'
);

reset role;
update public.app_settings set max_apps_per_owner = 3 where id;
set local role authenticated;
select is(
  (select created.slug from public.create_mini_app('Three cap two', 'three-cap-two-test') created),
  'three-cap-two-test',
  'cap three allows the second mini-app'
);
select is(
  (select created.slug from public.create_mini_app('Three cap three', 'three-cap-three-test') created),
  'three-cap-three-test',
  'cap three allows the third mini-app'
);
select throws_ok(
  $$select public.create_mini_app('Three cap fourth', 'three-cap-fourth-test')$$,
  'P0001', 'app_limit_reached', 'cap three rejects an additional mini-app'
);

reset role;
update public.app_settings set max_apps_per_owner = null where id;
set local role authenticated;
select is(
  (select created.slug from public.create_mini_app('Unlimited four', 'unlimited-four-test') created),
  'unlimited-four-test',
  'null cap allows creation beyond three mini-apps'
);
select is(
  (select created.slug from public.create_mini_app('Unlimited five', 'unlimited-five-test') created),
  'unlimited-five-test',
  'null cap continues to allow creation'
);
select is(
  (select count(*)::integer from public.mini_apps where owner_id = auth.uid()),
  5,
  'all five apps belong to the authenticated owner'
);

reset role;
select * from finish();
rollback;
