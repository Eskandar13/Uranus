# Workspace notes

This folder is the git repository **Eskandar13/Uranus** (branch `main`): one folder per project. `.claude/skills/` holds shared skills. A local copy may check out only some project folders (git sparse checkout), so a missing project folder here is expected.

- The user's rule: pause at **80%** of either the 5-hour or the weekly Claude usage limit (check with the `get_usage` tool), and update the project's progress notes before stopping.
- Each project is its own Netlify site with **Base directory** set to its folder. Pushing to `main` redeploys every site.

## `menu-platform/`: multi-restaurant QR menu platform

- **Resuming work: read `menu-platform/docs/PROGRESS.md` first.** It records what's done, the next steps in order, and how to run the app.
- Architecture and coding rules: `menu-platform/docs/ARCHITECTURE.md` (Next.js 16.4 with Cache Components).

## `moe-filters/`: Moe Filters website (moefilters.com)

- Next.js 16 static export (`out/`), English at `/` and Arabic (RTL) at `/ar/`. All copy is in `moe-filters/lib/i18n.ts`.
- Run, build and deploy (Netlify now, cPanel static upload later): `moe-filters/README.md`.
- Effects (3D hero, filtration simulation, Warp Carousel) redraw at capped rates (24–60 per second, never the screen's refresh rate), render at most 1.5x, and pause off screen (`moe-filters/lib/perf.ts`). Keep it that way for anything new that animates.

## `uranus-our-work/`: Uranus "Our Work" portfolio (ourwork.uranus-agency.com)

- Next.js 16 static export (`out/`), English only, same stack as Moe Filters. Netlify preview first, then a static upload to NameHero cPanel.
- Shows Uranus's own work only: no client names, deals or logos. Content: `content/categories.ts` and `content/works.json`. Contact settings: `lib/site.ts`.
- Add work with `npm run media` (originals in `media-inbox/`, never committed). Stock placeholders are marked `"sample": true`; `npm run remove-samples` deletes them all.
- Websites are added from their links (type `website` with `url`; a screenshot is the cover). Keep the media guard (no right-click save, drag or video download) on any new image or video.
- Effects (planet, Warp Carousel, Aether Flow) load lazily, pause off screen and under the viewer, and redraw at capped rates (30–60 per second); keep it that way and avoid new background blurs. Run, add work and deploy: `uranus-our-work/README.md`.
