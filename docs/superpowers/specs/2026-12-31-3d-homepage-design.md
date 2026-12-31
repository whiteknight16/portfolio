# 3D homepage design

**Idea.** Knight Developer builds complete software products, so the main object is one: an online pottery shop, its pots standing on a shelf in front of the page, with its mobile app beside it. It is a general example, unrelated to any of our projects and not this site. There is no computer or phone around them, because the work is software.

**What scrolling does**
1. **Opening (green):** the website drops in and floats. Its pieces lift while the captions appear, and it follows the mouse.
2. **Photo (cream):** what we do, with real examples.
3. **The layers (ink):** the website opens, and each layer gets its turn in front. The interface's pots, shelf and phone lift apart, the backend's code writes itself in, and the data's rows slide in. A layer leaves over the top. At the end they all come back and close.
4. **Client work (sage), Our own products (gold):** each project's real screen comes to the front of a spiral.
5. **Notes:** a second 3D picture, a request travelling down through the layers of a FastAPI app and back up. Each note stands up from the page as it scrolls in.
6. **What we build, answers:** normal pages that slide over the 3D.
7. **Contact (green):** the website is back beside the form.

Projects and the 404 page open with the website, and Notes with the request.

**Fit.** Beside the words, the website never takes more than the free half of the screen, also when it turns or opens (`size` in `scene.ts`).

**Without 3D.** Without WebGL, or with reduced motion, the page is flat and has the same content.

**Colours.** Green, sage, cream and ink, with gold as the accent. Neighbouring rooms must also look good halfway through their change.

**Words.** Professional, complete statements based on the case studies. No jokes and no invented facts. The site is Knight Developer's: the homepage says "we" and never "I". Harsh is its founder, and his story, jobs and availability for roles are on About. Nothing that goes out of date: no years of experience, counts, or what Harsh is doing right now.

**Share image.** `src/app/opengraph-image.tsx` uses `src/assets/og/website.jpg`, a 1200×630 photo of the homepage without its words. Take it again when the website object changes.

**Where it is.** `src/components/stage/site.ts` (the website and app), `scene.ts` (movement), `stack.ts` (the Notes picture), `src/lib/show.ts` (what happens at each scroll position), `src/lib/voice-copy.ts` (homepage answers and the words for each layer), `src/app/globals.css` (colours).
