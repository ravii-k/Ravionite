begin;

create schema if not exists ravionite_private;
revoke all on schema ravionite_private from public, anon, authenticated;
grant usage on schema ravionite_private to authenticated;

create table ravionite_private.thought_owner (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null references auth.users(id) on delete cascade
);
revoke all on ravionite_private.thought_owner from public, anon, authenticated;

create function ravionite_private.is_thought_owner()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from ravionite_private.thought_owner
    where user_id = (select auth.uid())
  );
$$;
revoke all on function ravionite_private.is_thought_owner() from public, anon, authenticated;
grant execute on function ravionite_private.is_thought_owner() to anon, authenticated;

create function public.is_thought_owner()
returns boolean language sql stable security invoker set search_path = ''
as $$ select ravionite_private.is_thought_owner(); $$;
revoke all on function public.is_thought_owner() from public, anon, authenticated;
grant execute on function public.is_thought_owner() to authenticated;

alter table public.thoughts
  alter column is_published set default false,
  add column revision integer not null default 1;

drop policy if exists "Approved admins can view thoughts" on public.thoughts;
drop policy if exists "Approved admins can insert thoughts" on public.thoughts;
drop policy if exists "Approved admins can update thoughts" on public.thoughts;
drop policy if exists "Approved admins can delete thoughts" on public.thoughts;

-- The restrictive policy also constrains any other permissive browser policies.
create policy "Thought owner required" on public.thoughts
  as restrictive for all to public
  using ((select ravionite_private.is_thought_owner()))
  with check ((select ravionite_private.is_thought_owner()));
create policy "Thought owner can read studio" on public.thoughts
  for select to authenticated using (true);

revoke all on public.thoughts from public, anon, authenticated, service_role;
grant select on public.thoughts to authenticated;

-- Deliberately use the view owner's permissions so the gateway can read the
-- published projection without gaining access to the underlying draft rows.
create view public.published_thoughts with (security_barrier = true) as
  select id, body, created_at from public.thoughts where is_published;
revoke all on public.published_thoughts from public, anon, authenticated, service_role;
grant select on public.published_thoughts to service_role;

-- The private function is the only browser-accessible write path. A single
-- revision-qualified statement protects both content and publication changes.
create function ravionite_private.write_thought(
  operation text, thought_id uuid, expected_revision integer, thought_body text
)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not ravionite_private.is_thought_owner() then
    raise exception using errcode = '42501', message = 'Thought Studio is available to the site owner only.';
  end if;

  if operation in ('create', 'edit') and (
    thought_body is null
    or pg_catalog.char_length(thought_body) > 480
    or pg_catalog.char_length(pg_catalog.regexp_replace(thought_body, '^\s+|\s+$', '', 'g')) < 12
  ) then
    raise exception using errcode = '22023', message = 'Write a thought with 12 to 480 characters.';
  end if;

  if operation = 'create' then
    insert into public.thoughts (body, is_published, created_by, updated_by)
    values (thought_body, false, auth.uid(), auth.uid());
    return;
  elsif operation = 'delete' then
    delete from public.thoughts where id = thought_id and revision = expected_revision;
  elsif operation in ('edit', 'publish', 'unpublish') then
    update public.thoughts
    set body = case when operation = 'edit' then thought_body else body end,
        is_published = case when operation = 'edit' then is_published else operation = 'publish' end,
        updated_at = pg_catalog.clock_timestamp(),
        updated_by = auth.uid(),
        revision = revision + 1
    where id = thought_id and revision = expected_revision;
  else
    raise exception using errcode = '22023', message = 'Unknown thought action.';
  end if;

  if not found then
    raise exception using errcode = 'PT409', message = 'This thought has changed or was deleted. Refresh the archive before trying again.';
  end if;
end;
$$;
revoke all on function ravionite_private.write_thought(text, uuid, integer, text) from public, anon, authenticated;
grant execute on function ravionite_private.write_thought(text, uuid, integer, text) to authenticated;

create function public.write_thought(
  operation text, thought_id uuid default null, expected_revision integer default null, thought_body text default null
)
returns void language sql security invoker set search_path = ''
as $$ select ravionite_private.write_thought(operation, thought_id, expected_revision, thought_body); $$;
revoke all on function public.write_thought(text, uuid, integer, text) from public, anon, authenticated;
grant execute on function public.write_thought(text, uuid, integer, text) to authenticated;

commit;
