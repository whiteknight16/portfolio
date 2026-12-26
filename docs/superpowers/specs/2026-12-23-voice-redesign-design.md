# Portfolio redesign ("Voice"): design

**Date:** 2026-12-23
**Status:** Approved by Harsh, 23 Dec 2026
**Mockup:** `2026-12-23-voice-mockup/index.html` (the look to match)
**Replaces:** the look in `2026-10-22-personal-brand-redesign-design.md`. Its content rules still apply.

## Why
The current site looks AI-made and tells visitors about the work without showing it. Harsh builds AI that talks with people, so the site opens as a conversation. It should also be the page people and AI assistants find for "Harsh Pandey" and "Knight Developer".

## Who it is for
1. Companies hiring an engineer.
2. Businesses looking for someone to build a project on contract. Harsh will send freelance and agency leads here.

## Goals
- Each visitor finds their own next step: "Start a project" or "Talk about a role".
- Distinctive, calm and professional. Motion comes from the voice idea, not from generic fade-ups.
- Recordings of real products carry the projects.
- Both names appear in plain, server-rendered text.

## Must not happen
- Anything clownish: many bright colours, bubbly type, wobbling letters, oversized round shapes.
- Knight or chess imagery, invented clients, testimonials, prices or numbers. (The October ban on hire-me language no longer applies.)
- Client work shown as personal projects, or employers shown as clients.
- Broken admin, changed page addresses, or lost SEO features.

## Approaches considered
1. **The site talks** (picked by Harsh): most distinctive, most work.
2. Full-screen project scenes: depends on recordings that do not exist yet.
3. Giant type: quick, but says little about the work.

## Decided with Harsh
- Light "Daylight" theme. Notes designed now, hidden until Harsh publishes.
- IVF Assistant is Quisper.ai, shown under "Built for clients".
- Jobs run newest first, with no length bars. The waveform keeps moving gently and never lies flat.
- The site promotes Harsh for jobs and for contract work.
- A new photo from the December set, with only the background, crop and colour adjusted.

## The look
- Ground `#F5F4F9`, ink `#1D1733`, lilac `#E5E1F0`, muted `#5E5775`. Orange `#E56F35` only for voice peaks, the current job and one button.
- Mona Sans throughout, via `next/font`.
- Thin 3px waveform lines, 20px corners on panels, 12px on buttons.

## Pages
- **Home:** name, photo and waveform; four questions answered as captions; "Built for clients"; own projects as opening panels; "Where I've worked", newest first; "Two ways to work with me"; Notes; short answers; contact and subscribe.
- **Notes list and note:** as in the mockup, with reading progress as a filling waveform.
- **Projects list and project, About, 404:** same system. Existing content and addresses.
- **Admin:** keeps its layout and takes the new colours and font.

## Behaviour
- Answers can be interrupted by asking something else. There is no "Show the whole answer" button. Captions only at launch; recorded audio can be added later.
- Every answer is also in the page HTML, so it works without JavaScript and can be read by search engines.
- The waveform pauses when off screen.
- Reduced motion shows answers instantly with a still waveform. Everything works by keyboard and on phones.
- The Notes link and homepage section stay hidden while Notes is off in admin or no note is published. Published note addresses always work.

## Data
One migration, `0008`, which Harsh runs by hand in Supabase:
- `projects.kind` (`personal` or `client`, default `personal`)
- `projects.recording_url` (optional)

It also turns the existing `ivf-assistant` row into Quisper.ai: new title, `kind = 'client'`. REC Mirzapur also becomes `client`. Slugs stay, so addresses do not change. Until the migration is run, the code treats both slugs as client work.

`contact_messages.kind` (`project` or `role`, optional) records what a message is about, and admin Messages shows it.

`recording_url` is a pasted link to an MP4 or WebM file, played silently on a loop. There is no video upload in admin and no YouTube or Loom embed.

The admin project form gets both fields. The site must still work before the migration is run. Until a recording exists, a project shows its cover image, or text only. No empty placeholder boxes go live.

## Existing content and controls
- Project, job and profile text comes from the database, as today, so admin edits still reach the site. The mockup's wording for these is only a sample. Harsh changes any text in admin.
- The job title becomes "AI product engineer" everywhere, including page titles and structured data. Harsh updates the admin field at launch; the code default changes too.
- The Now card, tagline and highlights move from the homepage to About.
- All admin section toggles and their order still work. The opening, short answers and contact stay fixed.
- `/projects` has two groups, "Built for clients" and "Built on my own time". Client work is left out of the personal projects FAQ, and their structured data lists Harsh as a contributor, not the author.
- The homepage short answers and About's "In brief" use the same source, so they cannot disagree.
- While Notes is off, `/notes` still opens but is marked noindex and left out of the menu, sitemap and llms.txt. Individual published notes stay reachable and listed in the sitemap.
- The contact form is the light panel from the mockup: project or role, name, email, message. It has no newsletter tick box.
- A message must never be lost: if `contact_messages.kind` does not exist yet, it is saved without it and marked in the text.
- The new photo ships with the code and is used on the homepage, About and share images. The admin photo field is removed so there is only one source.

## Waiting on Harsh
- Whether REC Mirzapur counts as client work.
- Whether to trade under an agency name. Until then the site speaks as Harsh Pandey.
- The company name to credit for Quisper.ai. Left out until confirmed.

## Search and AI answers
- Keep titles, Person and WebSite data, alternate name, breadcrumbs, sitemap, robots, llms.txt and RSS.
- Update the Person image. Restyle share images and icons.
- FAQ structured data stays on one page only, About.
- Outside the code: `NEXT_PUBLIC_SITE_URL` in Vercel must be `https://www.knightdeveloper.com`.

## Builder's calls
- Remove the light/dark toggle, since Daylight is the chosen look.
- Questions and answers live in one code file, not the admin.
- Motion uses CSS, a small canvas and the installed `motion` package. No GSAP or 3D.

## Order of work
On a branch, with a preview before anything goes live:
1. Colours, font, navigation, footer
2. Homepage
3. Notes, Projects, About, 404
4. Migration and admin fields
5. Search checks, accessibility, speed, phone testing
