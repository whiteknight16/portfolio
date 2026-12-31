-- =====================================================================
-- Text for the new site: the profile, the case studies and the project list.
-- 1. Profile: title, headline, tagline and bio. No years or other numbers
--    that go out of date.
-- 2. Hides the college website (REC Mirzapur). It becomes a draft, so it is
--    still in the admin and can be published again.
-- 3. Case studies say "we" instead of "I".
-- Nothing else is touched. Safe to run more than once.
--
-- HOW TO RUN: Supabase Dashboard -> SQL Editor -> New query -> paste -> Run.
-- The live site reads the same database, so it changes there straight away.
-- Everything can be edited afterwards in /admin.
-- =====================================================================

begin;

update public.profile set
  title = 'Full-stack and AI engineer',
  headline = 'At Knight Developer, we design and build websites, web applications and AI products for businesses, from requirements to production.',
  tagline = 'I lead Knight Developer. We design, build and run websites, web applications and AI products for businesses.',
  bio = 'I''m a full-stack and AI engineer based in Delhi. I stay close to every project, from the first conversation with a client to the release, and I write code every day.

At Berribot I lead the AI tutoring project, working with the team on product decisions and with clients on what they need. Before that I spent a year at SkillSync building an AI interview platform with the founders and clients.

Whatever we build has to hold up in real use. It handles more people at once, recovers when something fails, and stays simple to run.

Knight Developer takes on contract projects, and I''m open to engineering roles.'
where singleton;

update public.projects set status = 'draft' where slug = 'rec-mirzapur';

update public.projects set content = replace(content, 'What I built', 'What we built')
where slug = 'ivf-assistant';
update public.projects set content = replace(replace(content, 'What I built', 'What we built'), 'so I set up deployment', 'so we set up deployment')
where slug = 'dreamora-trail';
update public.projects set content = replace(replace(replace(content, 'What I built', 'What we built'), 'I wanted a habit tracker', 'We wanted a habit tracker'), 'over doing, I cut it', 'over doing, we cut it')
where slug = 'squire';
update public.projects set content = replace(replace(replace(replace(content, 'I wanted something in between', 'We wanted something in between'), 'What I''m building', 'What we''re building'), 'So I set one firm rule', 'So we set one firm rule'), 'while I finish the daily', 'while we finish the daily')
where slug = 'svadhyaya';
update public.projects set content = replace(replace(content, 'What I built', 'What we built'), 'I ask Gemini', 'We ask Gemini')
where slug = 'interview-genie';

commit;

-- Shows the result, so you can check it before leaving the page.
select title, headline, tagline, bio from public.profile where singleton;
select title, status from public.projects order by sort_order;
