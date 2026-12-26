# Voice redesign implementation plan

**Goal:** Rebuild the public site to match the approved mockup, serving hiring companies and contract clients.
**Architecture:** Keep the data layer, admin, routes and SEO builders. Replace tokens, fonts and public components. New pure logic goes in `src/lib` with tests; the waveform is one shared client component.
**Tech stack:** Next.js 16, React 19, Tailwind 4, Supabase, `node --test`.
**Spec:** `docs/superpowers/specs/2026-12-23-voice-redesign-design.md`
**Method:** Built in one session on `redesign/voice`, then one fresh review of the whole branch.

## Global constraints
- Colours: ground `#F5F4F9`, ink `#1D1733`, lilac `#E5E1F0`, muted `#5E5775`, violet `#5A4B8C`, orange `#E56F35`. Mona Sans. Panels 20px, buttons 12px.
- No hand-run Supabase changes. Harsh runs `0008` by hand. The site works before and after it.
- No invented content. No light/dark toggle. Addresses unchanged.

## Tasks
1. **Pure logic** (`src/lib`): `projectKind`, `splitProjects`, `newestFirst`, `notesVisible`, `captionTimings`, `restLevel`, `subscribePlacement` without "end"; client/personal split in `facts.ts`; contributor for client work in `seo.ts`; `kind` in `contactSchema`, `kind` and `recording_url` in `projectSchema`. Tests first.
2. **Database files:** `0008_client_work.sql`, mirrored in `setup.sql` and `seed.sql`, with smoke test coverage.
3. **Look:** tokens, Mona Sans, nav, footer, no theme toggle, static photo.
4. **Homepage:** hero with waveform and captions, clients, own projects, work, two ways, notes, short answers, contact.
5. **Other pages:** notes list and note with scrub bar, projects list and page, About, 404.
6. **Admin:** project type and recording link, message type, photo field removed.
7. **Share images and icons.**
8. **Checks:** tests, types, lint, build, browser run at phone and desktop widths against fixture data, whole-branch review.

## Review focus
- Contact message sent before `0008` is run: still saved. (Task 1 tests the fallback.)
- Database unreachable: every page still renders.
- No JavaScript or reduced motion: all text is visible.
- Notes off or empty: no dead links to it.
- Projects with no recording, cover or links: no empty boxes.
