create or replace function public.set_mini_app_published(
  p_mini_app_id uuid,
  p_published boolean
)
returns public.mini_apps
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_owner_id uuid;
  v_mini_app public.mini_apps%rowtype;
begin
  v_owner_id := auth.uid();
  if v_owner_id is null then
    raise exception 'authentication_required' using errcode = '42501';
  end if;
  if p_published is null then
    raise exception 'publication_state_required' using errcode = '22023';
  end if;

  update public.mini_apps app
     set published_at = case
           when p_published then coalesce(app.published_at, transaction_timestamp())
           else null
         end,
         updated_at = transaction_timestamp(),
         version = app.version + 1
   where app.id = p_mini_app_id
     and app.owner_id = v_owner_id
     and app.deleted_at is null
  returning app.* into v_mini_app;

  if not found then
    raise exception 'mini_app_not_found' using errcode = 'P0002';
  end if;

  return v_mini_app;
end;
$$;

revoke all on function public.set_mini_app_published(uuid, boolean)
  from public, anon, service_role;
grant execute on function public.set_mini_app_published(uuid, boolean) to authenticated;

create or replace function public.get_public_mini_app_shell_by_slug(p_slug text)
returns jsonb
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select jsonb_build_object(
    'app', jsonb_build_object('name', app.name, 'slug', app.slug),
    'has_active_cycle', exists (
      select 1
      from public.cycles cycle
      where cycle.app_id = app.id
        and cycle.status = 'active'
    )
  )
  from public.mini_apps app
  where app.slug = lower(btrim(p_slug))
    and app.published_at is not null
    and app.deleted_at is null;
$$;

revoke all on function public.get_public_mini_app_shell_by_slug(text)
  from public, anon, authenticated;
grant usage, create on schema public to drinkturn_public_reader;
alter function public.get_public_mini_app_shell_by_slug(text)
  owner to drinkturn_public_reader;
revoke create on schema public from drinkturn_public_reader;
grant execute on function public.get_public_mini_app_shell_by_slug(text)
  to anon, authenticated;
