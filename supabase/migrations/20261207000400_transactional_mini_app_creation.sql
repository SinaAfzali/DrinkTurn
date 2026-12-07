create or replace function public.create_mini_app(p_name text, p_slug text)
returns public.mini_apps
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_owner_id uuid;
  v_max_apps_per_owner integer;
  v_app_count bigint;
  v_mini_app public.mini_apps%rowtype;
begin
  v_owner_id := auth.uid();
  if v_owner_id is null then
    raise exception 'authentication_required' using errcode = '42501';
  end if;

  perform 1
    from auth.users owner_account
   where owner_account.id = v_owner_id
   for update;
  if not found then
    raise exception 'authentication_required' using errcode = '42501';
  end if;

  select settings.max_apps_per_owner
    into v_max_apps_per_owner
    from public.app_settings settings
   where settings.id;
  if not found then
    raise exception 'app_limit_configuration_unavailable' using errcode = '55000';
  end if;

  select count(*)
    into v_app_count
    from public.mini_apps app
   where app.owner_id = v_owner_id
     and app.deleted_at is null;

  if v_max_apps_per_owner is not null and v_app_count >= v_max_apps_per_owner then
    raise exception 'app_limit_reached' using errcode = 'P0001';
  end if;

  insert into public.mini_apps (owner_id, name, slug)
  values (v_owner_id, btrim(p_name), p_slug)
  returning * into v_mini_app;

  return v_mini_app;
end;
$$;

revoke all on function public.create_mini_app(text, text)
  from public, anon, service_role;
grant execute on function public.create_mini_app(text, text) to authenticated;
