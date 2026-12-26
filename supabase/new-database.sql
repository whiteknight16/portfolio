-- =====================================================================
-- Portfolio — full database setup (schema, RLS, storage, starter content)
-- HOW TO RUN: Supabase Dashboard -> SQL Editor -> New query -> paste ALL -> Run.
-- Or: psql "<connection string>" -f supabase/setup.sql
-- Safe on a fresh project AND safe to re-run: schema and policies are
-- re-applied, and starter content is only inserted into tables that are empty,
-- so edits made in the admin are never overwritten. Posts, subscribers and
-- contact messages are never touched. To reset content, run seed.sql.
-- Admin login: is_admin() hardcodes 'harshp6421@gmail.com' — create a Supabase
-- Auth user with that email and disable public sign-ups.
-- =====================================================================



-- ===== 1. Schema =====

create extension if not exists "pgcrypto";

create table if not exists public.profile (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  title text not null default '',
  headline text not null default '',
  bio text not null default '',
  avatar_url text,
  resume_url text,
  location text,
  email text,
  phone text,
  socials jsonb not null default '{}'::jsonb,
  singleton boolean not null default true unique,   -- enforces one row
  updated_at timestamptz not null default now()
);

create table if not exists public.site_sections (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,          -- projects|blog|newsletter|experience
  label text not null,
  enabled boolean not null default true,
  sort_order int not null default 0
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  summary text not null default '',
  content text not null default '',  -- sanitized HTML
  cover_image_url text,
  tags text[] not null default '{}',
  links jsonb not null default '{}'::jsonb,   -- {live, repo}
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published')),
  sort_order int not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  role text not null,
  company text not null,
  location text,
  start_date date not null,
  end_date date,
  is_current boolean not null default false,
  highlights text[] not null default '{}',
  sort_order int not null default 0
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'General',
  sort_order int not null default 0
);

create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  sort_order int not null default 0
);

create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  degree text not null,
  institution text not null,
  location text,
  start_date date,
  end_date date,
  description text not null default '',
  sort_order int not null default 0
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null default '',
  content text not null default '',   -- sanitized HTML
  cover_image_url text,
  tags text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft','published')),
  reading_minutes int not null default 1,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Personal-brand additions (mirrors migrations/0006_personal_brand.sql).
-- `add column if not exists` keeps this safe on a project created by an older
-- version of this file.
alter table public.profile
  add column if not exists handle text,
  add column if not exists tagline text not null default '',
  add column if not exists career_start_date date,
  add column if not exists now jsonb not null default '{}'::jsonb,        -- {building, writing, learning}
  add column if not exists now_updated_at timestamptz,
  add column if not exists highlights jsonb not null default '[]'::jsonb; -- [{value, label}]

alter table public.posts
  add column if not exists source_title text,
  add column if not exists source_url text,
  add column if not exists source_kind text,
  add column if not exists tldr text[] not null default '{}';

alter table public.posts drop constraint if exists posts_source_kind_check;
alter table public.posts add constraint posts_source_kind_check
  check (source_kind is null or source_kind in ('video','article','paper','course','book','podcast','other'));
alter table public.posts drop constraint if exists posts_tldr_max_3;
alter table public.posts add constraint posts_tldr_max_3
  check (cardinality(tldr) <= 3);

alter table public.experiences add column if not exists tags text[] not null default '{}';
alter table public.projects    add column if not exists label text;

-- Client work, recordings and message type (mirrors migrations/0008_client_work.sql).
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

create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email)),
  status text not null default 'active' check (status in ('active','unsubscribed')),
  source text,
  created_at timestamptz not null default now()
);


-- ===== 2. RLS =====

-- helper: is the caller the single admin?
create or replace function public.is_admin() returns boolean
language sql stable as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'harshp6421@gmail.com';
$$;
-- NOTE: the admin email is hardcoded above. Supabase's SQL-editor role cannot
-- run `alter database ... set app.admin_email` (permission denied: 42501), so
-- the GUC approach isn't usable on hosted Supabase. Change the literal here if
-- the admin email changes, and keep it in sync with ADMIN_EMAIL in .env.

alter table public.profile          enable row level security;
alter table public.site_sections    enable row level security;
alter table public.projects         enable row level security;
alter table public.experiences      enable row level security;
alter table public.skills           enable row level security;
alter table public.achievements     enable row level security;
alter table public.education        enable row level security;
alter table public.posts            enable row level security;
alter table public.contact_messages enable row level security;
alter table public.subscribers     enable row level security;

-- Public read (always-visible content)
drop policy if exists pub_read_profile on public.profile;
create policy pub_read_profile on public.profile          for select using (true);
drop policy if exists pub_read_experiences on public.experiences;
create policy pub_read_experiences on public.experiences      for select using (true);
drop policy if exists pub_read_skills on public.skills;
create policy pub_read_skills on public.skills           for select using (true);
drop policy if exists pub_read_achievements on public.achievements;
create policy pub_read_achievements on public.achievements     for select using (true);
drop policy if exists pub_read_education on public.education;
create policy pub_read_education on public.education        for select using (true);
drop policy if exists pub_read_sections on public.site_sections;
create policy pub_read_sections on public.site_sections    for select using (enabled = true or public.is_admin());
drop policy if exists pub_read_projects on public.projects;
create policy pub_read_projects on public.projects         for select using (status = 'published' or public.is_admin());
drop policy if exists pub_read_posts on public.posts;
create policy pub_read_posts on public.posts            for select using (status = 'published' or public.is_admin());

-- Contact: anon may insert only
drop policy if exists pub_insert_messages on public.contact_messages;
create policy pub_insert_messages on public.contact_messages for insert with check (true);

-- Newsletter: anon may subscribe (insert only, as active); no public read
drop policy if exists pub_insert_subscribers on public.subscribers;
create policy pub_insert_subscribers on public.subscribers for insert with check (status = 'active');

-- Admin full CRUD on every table
drop policy if exists admin_all_profile on public.profile;
create policy admin_all_profile on public.profile          for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists admin_all_sections on public.site_sections;
create policy admin_all_sections on public.site_sections    for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists admin_all_projects on public.projects;
create policy admin_all_projects on public.projects         for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists admin_all_experiences on public.experiences;
create policy admin_all_experiences on public.experiences      for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists admin_all_skills on public.skills;
create policy admin_all_skills on public.skills           for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists admin_all_achievements on public.achievements;
create policy admin_all_achievements on public.achievements     for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists admin_all_education on public.education;
create policy admin_all_education on public.education        for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists admin_all_posts on public.posts;
create policy admin_all_posts on public.posts            for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists admin_all_messages on public.contact_messages;
create policy admin_all_messages on public.contact_messages for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists admin_all_subscribers on public.subscribers;
create policy admin_all_subscribers on public.subscribers for all using (public.is_admin()) with check (public.is_admin());


-- ===== 3. Storage =====

insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists media_public_read on storage.objects;
create policy media_public_read on storage.objects
  for select using (bucket_id = 'media');
drop policy if exists media_admin_write on storage.objects;
create policy media_admin_write on storage.objects
  for insert with check (bucket_id = 'media' and public.is_admin());
drop policy if exists media_admin_update on storage.objects;
create policy media_admin_update on storage.objects
  for update using (bucket_id = 'media' and public.is_admin());
drop policy if exists media_admin_delete on storage.objects;
create policy media_admin_delete on storage.objects
  for delete using (bucket_id = 'media' and public.is_admin());

-- Blog cover + inline images (mirrors 0005_blog_images_storage.sql)
insert into storage.buckets (id, name, public)
values ('blog-images', 'blog-images', true)
on conflict (id) do update set public = true;

drop policy if exists blog_images_public_read on storage.objects;
create policy blog_images_public_read on storage.objects
  for select using (bucket_id = 'blog-images');
drop policy if exists blog_images_admin_write on storage.objects;
create policy blog_images_admin_write on storage.objects
  for insert with check (bucket_id = 'blog-images' and public.is_admin());
drop policy if exists blog_images_admin_update on storage.objects;
create policy blog_images_admin_update on storage.objects
  for update using (bucket_id = 'blog-images' and public.is_admin());
drop policy if exists blog_images_admin_delete on storage.objects;
create policy blog_images_admin_delete on storage.objects
  for delete using (bucket_id = 'blog-images' and public.is_admin());


-- ===== 4. updated_at triggers =====

-- `updated_at` columns default to `now()`, but that only fires on INSERT.
-- Without a trigger, UPDATEs never bump the timestamp. This adds a single
-- shared trigger function and wires it up to every table that has an
-- `updated_at` column (`profile`, `projects`, `posts`).

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_updated_at on public.profile;
create trigger set_updated_at
  before update on public.profile
  for each row
  execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.projects;
create trigger set_updated_at
  before update on public.projects
  for each row
  execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.posts;
create trigger set_updated_at
  before update on public.posts
  for each row
  execute function public.set_updated_at();


-- ===== 5. Content =====

-- Content for www.knightdeveloper.com. Each table is only filled when it has no
-- rows, so running this again never overwrites edits made in the admin.
-- Wrapped in a single transaction. Never touches posts, subscribers or
-- contact_messages.

begin;

-- profile (singleton)
insert into public.profile (
  full_name, title, handle, headline, tagline, bio, avatar_url, resume_url, location, email, phone, career_start_date, now, highlights, socials, singleton
)
select
  'Harsh Pandey' as full_name,
  'AI product engineer' as title,
  'Knight Developer' as handle,
  'I build AI products that do real work, from a tutor that teaches whole courses to a coach that helps in live conversations. I take them from the first idea to production.' as headline,
  'For the last {years} years I''ve been building AI products and keeping them running once real people use them. I lead the AI tutoring project at Berribot, and I build products of my own.' as tagline,
  'I''m Harsh Pandey, known online as Knight Developer. I''m an AI product engineer in Delhi, and I build products end to end: the web app, the services behind it and the AI inside it.

At Berribot I lead the AI tutoring project. I work with the team on what to build and with clients on what they need, and I still write code every day. Before that I spent a year at SkillSync building an AI interview platform, working directly with the founders and clients.

A lot of my work is making AI hold up in real use. It has to handle more people at once, recover when something fails, and stay simple for the person using it.

I also build for clients. That includes Quisper.ai, which helps counsellors at IVF clinics during live conversations. My own latest product is Squire, a habit tracker you play like a game.

If you''re hiring for an AI team, or you have a business problem you think AI could solve, write to me.' as bio,
  '/profile.png' as avatar_url,
  '/resume.pdf' as resume_url,
  'Delhi, India' as location,
  'harshp6421@gmail.com' as email,
  null::text as phone,
  '2025-03-01'::date as career_start_date,
  '{"building":"a habit tracker you play like a game, called Squire","writing":"notes on voice agents and what breaks in production","learning":"machine learning from first principles"}'::jsonb as now,
  '[{"value":"Team Lead","label":"AI tutoring project at Berribot"},{"value":"4 live","label":"projects on this site you can open right now"},{"value":"SIH 2024","label":"qualified for the Smart India Hackathon Grand Finale"}]'::jsonb as highlights,
  '{"github":"https://github.com/whiteknight16","linkedin":"https://www.linkedin.com/in/harshpandey61/","instagram":"https://www.instagram.com/whiteknight__19/"}'::jsonb as socials,
  true as singleton
where not exists (select 1 from public.profile);

-- site_sections: projects, blog, newsletter, experience
-- The blog and newsletter start switched off. Turn them on in the admin.
delete from public.site_sections where key not in ('projects','blog','newsletter','experience');

insert into public.site_sections (key, label, enabled, sort_order) values
  ('projects', 'Things I''ve built', true, 1),
  ('blog', 'Notes', false, 2),
  ('newsletter', 'Subscribe', false, 3),
  ('experience', 'Work', true, 4)
on conflict (key) do update set label = excluded.label;

-- experiences, newest first (the home page shows only the first highlight)
insert into public.experiences (
  role, company, location, start_date, end_date, is_current, highlights, tags, sort_order
)
select
  v.role::text,
  v.company::text,
  v.location::text,
  v.start_date::date,
  v.end_date::date,
  v.is_current::boolean,
  v.highlights::text[],
  v.tags::text[],
  v.sort_order::int
from (values
  (
    'Team Lead',
    'Berribot',
    'Remote',
    '2026-06-01',
    null,
    true,
    '{"I lead the AI tutoring project at Berribot, from planning features to releasing them.","Built the AI Teacher with the team. It creates full courses and teaches them lesson by lesson.","Join client meetings to understand what they need and turn it into product work.","Redesigned live sessions and interview recording so they stay reliable as usage grows.","Contribute as an engineer to Berribot''s hiring and AI interview products."}',
    '{"AI tutoring","team lead","FastAPI","Next.js"}',
    1
  ),
  (
    'Full Stack Engineer',
    'Berribot',
    'Remote',
    '2026-03-01',
    '2026-06-01',
    false,
    '{"Built features across Berribot''s AI tutoring platform, from the Next.js web app to the FastAPI backend.","Built the background system that prepares lessons, tests and notes, so learners aren''t left waiting.","Created spoken assessments where learners explain answers in their own words and AI evaluates their understanding.","Built an interview preparation program with mock interviews, coding practice and candidate reports."}',
    '{"voice AI","FastAPI","Next.js"}',
    2
  ),
  (
    'Full Stack Engineer',
    'SkillSync',
    'Remote',
    '2025-03-01',
    '2026-03-01',
    false,
    '{"Built an AI interview platform that runs live spoken interviews, working directly with the founders and clients.","Built the real-time audio and video for interviews on LiveKit, including reconnecting people who drop out.","Built an AI chatbot for job matching, interview scheduling and user support.","Added two-factor authentication and automated jobs for notifications, reports and data sync.","Moved the platform to a new database schema."}',
    '{"LiveKit","voice AI","FastAPI","Next.js"}',
    3
  ),
  (
    'Generative AI Intern',
    'EY',
    'Gurugram, India',
    '2024-07-01',
    '2024-08-31',
    false,
    '{"Built a React portal that helps EY teams find and assign employees who are between projects.","Added an AI chatbot, using FastAPI and Gemini, that answered questions from the company''s data.","Built interactive charts so teams could filter and explore employee statistics."}',
    '{"Gemini","React","FastAPI"}',
    4
  ),
  (
    'Web Development Intern',
    'Ransh Innovations',
    'Remote',
    '2023-11-01',
    '2024-05-31',
    false,
    '{"Built full stack features with MongoDB, Express, React and Node.js at an early-stage startup.","Developed APIs and secure login, and turned Figma designs into working screens.","Worked with the founder on the database schema and system design."}',
    '{"React","Node.js","MongoDB"}',
    5
  )) as v(role, company, location, start_date, end_date, is_current, highlights, tags, sort_order)
where not exists (select 1 from public.experiences);

-- skills, grouped by capability
insert into public.skills (
  name, category, sort_order
)
select
  v.name::text,
  v.category::text,
  v.sort_order::int
from (values
  -- AI & Agents
  ('LLMs', 'AI & Agents', 1),
  ('Prompt engineering', 'AI & Agents', 2),
  ('Retrieval (RAG)', 'AI & Agents', 3),
  ('LangChain', 'AI & Agents', 4),
  ('AI evaluation & scoring', 'AI & Agents', 5),
  ('Multi-agent systems', 'AI & Agents', 6),
  -- Real-time & Voice
  ('LiveKit', 'Real-time & Voice', 7),
  ('WebRTC', 'Real-time & Voice', 8),
  ('Speech recognition', 'Real-time & Voice', 9),
  ('Voice agents', 'Real-time & Voice', 10),
  ('WebSockets', 'Real-time & Voice', 11),
  -- Backend
  ('Python', 'Backend', 12),
  ('FastAPI', 'Backend', 13),
  ('Django', 'Backend', 14),
  ('Node.js', 'Backend', 15),
  ('REST APIs', 'Backend', 16),
  ('Auth (JWT, OAuth, 2FA)', 'Backend', 17),
  ('Celery', 'Backend', 18),
  -- Data
  ('PostgreSQL', 'Data', 19),
  ('Supabase', 'Data', 20),
  ('MongoDB', 'Data', 21),
  ('Redis', 'Data', 22),
  ('Prisma', 'Data', 23),
  ('Schema migrations', 'Data', 24),
  -- Frontend
  ('TypeScript', 'Frontend', 25),
  ('React', 'Frontend', 26),
  ('Next.js', 'Frontend', 27),
  ('Tailwind CSS', 'Frontend', 28),
  -- Infrastructure
  ('Docker', 'Infrastructure', 29),
  ('Kubernetes', 'Infrastructure', 30),
  ('Google Cloud', 'Infrastructure', 31),
  ('CI/CD', 'Infrastructure', 32),
  ('Inngest', 'Infrastructure', 33)
) as v(name, category, sort_order)
where not exists (select 1 from public.skills);

-- projects: client work first, then my own (featured ones come first on the home page)
insert into public.projects (
  title, slug, summary, content, cover_image_url, recording_url, tags, links, featured, label, kind, status, sort_order, published_at
)
select
  v.title::text,
  v.slug::text,
  v.summary::text,
  v.content::text,
  v.cover_image_url::text,
  v.recording_url::text,
  v.tags::text[],
  v.links::jsonb,
  v.featured::boolean,
  v.label::text,
  v.kind::text,
  v.status::text,
  v.sort_order::int,
  v.published_at::timestamptz
from (values
  (
    'Quisper.ai',
    'ivf-assistant',
    'A live assistant for counsellors at IVF clinics. It listens to the conversation, shows what the patient is worried about, and suggests what to say next.',
    '<h2>The problem</h2><p>Couples often decide about IVF after one conversation with a clinic counsellor. They bring hard questions about cost, chances and family pressure. The quality of the answers depends on who is in the room, and it''s hard for managers to coach a whole team well.</p><h2>What I built</h2><p>Quisper.ai is a web platform that supports the counsellor before, during and after each session.</p><ul><li><strong>Live help:</strong> it listens as people talk, lists the patient''s concerns, and puts a short suggested answer on screen.</li><li><strong>After the session:</strong> a transcript, a summary, feedback for the counsellor and a follow-up plan.</li><li><strong>Practice:</strong> counsellors can rehearse with an AI patient that speaks.</li><li><strong>Dashboards:</strong> counsellors, centre heads, regional heads and company leaders each see only their own level.</li></ul><h2>The hard part</h2><p>Help that arrives late is no help. The assistant has to follow a real conversation, work out who is speaking, and answer within seconds. It also has to stay honest. In a medical setting an invented number can do harm, so figures are checked and the assistant avoids quoting ones it can''t support. Long consultations needed care too, so the transcription hands over to a fresh connection without losing the conversation.</p><h2>The result</h2><p>One product takes a clinic from the first conversation to the last follow-up, with each clinic''s data kept separate. The screenshot uses demo data.</p>',
    '/work/ivf-assistant.webp',
    null,
    '{"Live AI","Voice AI","Django","React","LiveKit"}',
    '{}',
    false,
    'AI product',
    'client',
    'published',
    1,
    now()
  ),
  (
    'Dreamora Trail',
    'dreamora-trail',
    'A website for a guided motorcycle trip company. Visitors learn about the ride and apply for a seat, and the team reviews every application in a private admin panel.',
    '<h2>The problem</h2><p>Dreamora Trail runs small guided motorcycle trips where every rider is chosen by the team. A normal booking site didn''t fit. They needed a page that explains the idea quickly to people arriving from Instagram on a phone, and a simple way to collect and review applications.</p><h2>What I built</h2><ul><li><strong>Landing page:</strong> the trip, the plan, what''s included and common questions, designed for phones first.</li><li><strong>Application form:</strong> short sections with photo uploads, and answers are saved if someone closes the tab by accident.</li><li><strong>Admin panel:</strong> the team can filter, shortlist, add notes and export applicants.</li><li><strong>Search and sharing:</strong> page details, structured data and share images, so links look right on Google and WhatsApp.</li></ul><h2>The hard part</h2><p>People send personal details and photos, so the form had to be easy for them and hard to abuse. Uploads are checked by what the file really is, not by its name. There are limits on repeat submissions, duplicate phone numbers are caught, and unfinished uploads are cleaned up. The site also shares a server with other sites, so I set up deployment to run without touching them.</p><h2>The result</h2><p>The site is live and taking applications at <a href="https://dreamoratrail.com">dreamoratrail.com</a>. The team reviews every application in one place.</p>',
    '/work/dreamora-trail.webp',
    null,
    '{"Next.js","TypeScript","SQLite","SEO","DigitalOcean"}',
    '{"live":"https://dreamoratrail.com"}',
    false,
    'Website and admin',
    'client',
    'published',
    2,
    now()
  ),
  (
    'REC Mirzapur',
    'rec-mirzapur',
    'The official website for Rajkiya Engineering College, Mirzapur, a state government college. I handled it alone, from the first meetings with faculty to the handover.',
    '<h2>The problem</h2><p>Rajkiya Engineering College, Mirzapur is a state government engineering college. It needed an official website, but it had no engineering team of its own to plan it, build it or look after it.</p><h2>What I built</h2><p>I was the only developer on the project and took it from the first conversation to the handover.</p><ul><li><strong>Requirements:</strong> I worked with faculty to agree what the site had to cover.</li><li><strong>Design and build:</strong> I built the full website for the college.</li><li><strong>Launch and handover:</strong> I put it live and passed it on to the college.</li></ul><h2>The hard part</h2><p>The website had to keep working after I left. The people updating it would be college staff, not developers. So I organised the content in a way that someone without a technical background could follow, and kept that in mind in every decision.</p><p>The other challenge was working alone. Planning, building, launching and handing over were all my job, and there was no second developer to share any of it with.</p><h2>The result</h2><p>The college got its official website, built around what its faculty asked for and handed over for its own staff to maintain.</p>',
    null,
    null,
    '{"Web development","Solo project","Client handover"}',
    '{}',
    false,
    'College website',
    'client',
    'published',
    3,
    now()
  ),
  (
    'Squire',
    'squire',
    'A free habit tracker for people who start strong and stop after a week. Every habit you tick off makes your own pixel character stronger.',
    '<h2>The problem</h2><p>New habits usually start well. Then one busy day breaks the streak, and it''s hard to find a reason to come back. I wanted a habit tracker that gives you one.</p><h2>What I built</h2><p>Squire is a habit tracker you play like a game. You make a character, add a habit and tick it off each day.</p><ul><li><strong>Heatmaps:</strong> every habit fills its own year of squares, in a colour you choose.</li><li><strong>A character that grows:</strong> habits earn experience, levels, armour, pets and a home.</li><li><strong>Weekly bosses:</strong> each habit you finish is a hit. The first boss is The Snooze Button.</li><li><strong>Your data:</strong> you can export everything or delete your account at any time.</li></ul><h2>The hard part</h2><p>The game must never matter more than the habit. If a feature rewarded playing over doing, I cut it. Missing a day also had to feel fair, so your streak can end but your level and gear stay. You can fill in yesterday, and rest days protect you when you''re ill or away.</p><p>The scoring is worked out in the database, so nobody can edit their way to a crown. Time zones took care too, because your day should end at your own midnight.</p><h2>The result</h2><p>Squire is live and free at <a href="https://squire.knightdeveloper.com">squire.knightdeveloper.com</a>. It works on phones and laptops.</p>',
    '/work/squire.webp',
    '/work/squire.mp4',
    '{"Next.js","TypeScript","Supabase","PostgreSQL","Pixel art"}',
    '{"live":"https://squire.knightdeveloper.com"}',
    true,
    'Habit tracker',
    'personal',
    'published',
    4,
    now()
  ),
  (
    'Svadhyaya',
    'svadhyaya',
    'A daily study companion for people curious about Indian philosophy. It offers one short teaching a day, starting with the Bhagavad Gita. Now in early access.',
    '<h2>The problem</h2><p>Many of us grew up hearing lines from the Gita but never really studied it. What you find online is either a two-hour talk or a single quote with no context. I wanted something in between that fits into a morning.</p><h2>What I''m building</h2><p>Svadhyaya gives you one teaching a day. You read the Sanskrit, a plain translation and what it means, then sit with one question about your own life.</p><ul><li><strong>Working now:</strong> the public site, access requests, sign-up and sign-in, personal settings and an admin panel for approving people.</li><li><strong>In progress:</strong> the daily verse, the Gita reader, the journal and Mitra, a guide you can ask questions. These screens are designed and run on sample content for now.</li></ul><h2>The hard part</h2><p>AI can invent a quote that sounds right, and with a sacred text that isn''t acceptable. So I set one firm rule for the design. The guide may only point to a verse, and the app shows the text from its own library. It never writes scripture itself.</p><p>All the logic lives in one FastAPI backend, so a mobile app can use the same service later. New accounts are checked against the approved list before they are created.</p><h2>The result</h2><p>Early access requests are open at <a href="https://www.svadhyaya.knightdeveloper.com">svadhyaya.knightdeveloper.com</a>.</p>',
    '/work/svadhyaya.webp',
    null,
    '{"Next.js","FastAPI","PostgreSQL","Supabase","React"}',
    '{"live":"https://www.svadhyaya.knightdeveloper.com"}',
    true,
    'Early access',
    'personal',
    'published',
    5,
    now()
  ),
  (
    'Interview Genie',
    'interview-genie',
    'An AI career tool for job seekers. It helps you write a resume and cover letter, practise interview questions, and see what''s happening in your industry.',
    '<h2>The problem</h2><p>Applying for a job means using a different tool for every step. One writes the resume, another the cover letter, and practice questions come from somewhere else. None of them know anything about you.</p><h2>What I built</h2><p>Interview Genie asks for your industry, experience and skills once, then uses them everywhere.</p><ul><li><strong>Resume builder:</strong> write each section yourself and let AI improve the wording.</li><li><strong>Cover letters:</strong> written for a specific company and job description.</li><li><strong>Practice quizzes:</strong> ten questions matched to your skills, with explanations and a tip on what to study next.</li><li><strong>Industry insights:</strong> salary ranges, demand, trends and useful skills, shown as charts.</li></ul><h2>The hard part</h2><p>A language model returns text, but an app needs data it can trust. I ask Gemini for a fixed structure, clean the reply and turn it into the scores, charts and questions you see on screen.</p><p>Industry insights also go out of date. Generating them on every visit would be slow and costly, so a scheduled Inngest job refreshes them once a week and everyone in the same industry shares the result.</p><h2>The result</h2><p>You can <a href="https://interview-genie-snowy.vercel.app">try it online</a> or <a href="https://github.com/whiteknight16/interview-genie">read the code on GitHub</a>.</p>',
    '/work/interview-genie.webp',
    null,
    '{"Next.js","PostgreSQL","Prisma","Gemini","Inngest"}',
    '{"live":"https://interview-genie-snowy.vercel.app","repo":"https://github.com/whiteknight16/interview-genie"}',
    true,
    'AI career tool',
    'personal',
    'published',
    6,
    now()
  )) as v(title, slug, summary, content, cover_image_url, recording_url, tags, links, featured, label, kind, status, sort_order, published_at)
where not exists (select 1 from public.projects);

-- achievements (shown on /about)
insert into public.achievements (
  title, description, sort_order
)
select
  v.title::text,
  v.description::text,
  v.sort_order::int
from (values
  (
    'Smart India Hackathon',
    '1st place in the college round in 2023 and 2024, and qualified for the Grand Finale in 2024.',
    1
  ),
  (
    'Top 100, GirlScript Summer of Code',
    'Ranked in the top 100 contributors in this open source program in 2023.',
    2
  ),
  (
    'College web development team lead',
    'Worked on the college website for over two years and led the team in my final year.',
    3
  )) as v(title, description, sort_order)
where not exists (select 1 from public.achievements);

-- education (shown on /about)
insert into public.education (
  degree, institution, location, start_date, end_date, description, sort_order
)
select
  v.degree::text,
  v.institution::text,
  v.location::text,
  v.start_date::date,
  v.end_date::date,
  v.description::text,
  v.sort_order::int
from (values
  (
    'B.Tech, Computer Science and Engineering',
    'Rajkiya Engineering College, Sonbhadra',
    'Uttar Pradesh, India',
    '2021-09-01',
    '2025-06-30',
    '',
    1
  )) as v(degree, institution, location, start_date, end_date, description, sort_order)
where not exists (select 1 from public.education);

commit;
