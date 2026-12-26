-- 0008_client_work.sql
-- Client work vs personal projects, project screen recordings, and what a
-- contact message is about (a project or a role).
-- How to run: paste this whole file into the Supabase SQL editor and Run.
-- Idempotent: the known client projects are only classified the first time
-- (when `kind` is added), so a later change made in the admin is kept.

do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'projects' and column_name = 'kind'
  ) then
    alter table public.projects add column kind text not null default 'personal';
    update public.projects set kind = 'client' where slug in ('ivf-assistant', 'quisper-ai', 'rec-mirzapur');
    -- IVF Assistant is Quisper.ai. The slug, and so the address, stays.
    update public.projects
      set title = 'Quisper.ai', content = replace(content, 'The IVF Assistant sits in', 'Quisper.ai sits in')
      where slug = 'ivf-assistant' and title = 'IVF Assistant';
  end if;
end $$;

alter table public.projects drop constraint if exists projects_kind_check;
alter table public.projects add constraint projects_kind_check check (kind in ('personal', 'client'));

alter table public.projects add column if not exists recording_url text; -- link to an MP4/WebM file

alter table public.contact_messages add column if not exists kind text;
alter table public.contact_messages drop constraint if exists contact_messages_kind_check;
alter table public.contact_messages add constraint contact_messages_kind_check
  check (kind is null or kind in ('project', 'role'));

-- Make the new columns visible to the API straight away.
notify pgrst, 'reload schema';
