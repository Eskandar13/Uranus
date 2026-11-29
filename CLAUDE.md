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
