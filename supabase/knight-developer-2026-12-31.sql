-- =====================================================================
-- Knight Developer becomes the name of the site; Harsh is its founder.
-- 1. Profile: the headline describes the business (homepage). The tagline and
--    bio are Harsh's own story (About).
-- 2. Hides the job history on the homepage. It stays in full on About, and can
--    be switched back on in /admin under Sections.
-- Nothing else is touched. Safe to run more than once.
--
-- HOW TO RUN: deploy the new site first. Then Supabase Dashboard -> SQL Editor
-- -> New query -> paste all of this -> Run.
-- The live site reads the same database, so it changes there straight away.
-- Everything can be edited afterwards in /admin.
-- =====================================================================

begin;

update public.profile set
  handle = 'Knight Developer',
  headline = 'We design and build websites, web applications and AI products for businesses, from requirements to production.',
  tagline = 'I run Knight Developer, a software agency that builds websites, web applications and AI products for businesses.',
  bio = 'I''m Harsh Pandey, a full-stack and AI engineer in Delhi. I stay close to every client project, from the first conversation to the release, and I write code every day.

Alongside the agency, I lead the AI tutoring project at Berribot, working with the team on product decisions and with clients on what they need. Before that I spent a year at SkillSync building an AI interview platform with the founders and clients.

Whatever I build has to hold up in real use. It handles more people at once, recovers when something fails, and stays simple to run.'
where singleton;

update public.site_sections set enabled = false where key = 'experience';

commit;

-- Shows the result, so you can check it before leaving the page.
select
  p.handle, p.headline, p.tagline, p.bio,
  (select enabled from public.site_sections where key = 'experience') as jobs_on_homepage
from public.profile p
where p.singleton;
