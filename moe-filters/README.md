# Moe Filters — website

Redesign of moefilters.com: official MANN-FILTER distributor in Syria. English at `/`, Arabic (RTL) at `/ar/`.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

## Build and deploy

```bash
npm run build      # writes a fully static site to ./out
```

No server or database is needed. URLs use trailing slashes (`/ar/`), the same as the current site.

### Netlify (preview / staging)

The code lives in the GitHub repository **Eskandar13/Uranus** (branch `main`), folder `moe-filters/`.
On Netlify: *Add new project → Import an existing project → GitHub → Uranus*, then set
**Branch** `main` and **Base directory** `moe-filters`. Build command and publish folder come from
`netlify.toml`. Every push to `main` redeploys.

Netlify is only the customer preview: its builds use the Netlify address for share links and the
preview image, and tell search engines not to index the copy. Builds made anywhere else (the cPanel
upload) use `https://moefilters.com` and are indexable. See `lib/metadata.ts`.

### cPanel (production, e.g. NameHero)

The site is static, so it does **not** need cPanel's "Setup Node.js App".

1. Run `npm run build`.
2. Upload everything **inside** `out/` (including the hidden `.htaccess`) to `public_html`
   (or the domain's document root) with File Manager or FTP. Zip it first and extract in File Manager for speed.
3. Done. `.htaccess` forces HTTPS, sets caching and serves the 404 page.

## Stack

- Next.js 16 (App Router, static export), React 19, TypeScript
- Tailwind CSS 4 + shadcn/ui setup (`components/ui`)
- Motion (animation), Lenis (smooth scroll), three.js / React Three Fiber (3D hero filter)
- Warp Carousel from 21st.dev (`components/ui/warp-carousel.tsx`), restyled in the brand palette

## Where things live

| What | File |
| --- | --- |
| All copy, English and Arabic | `lib/i18n.ts` |
| Phone, WhatsApp, catalogue link, photo credits | `lib/site.ts` |
| Colours, fonts, buttons, effects | `app/globals.css`, `lib/fonts.ts` |
| Sections | `components/site/*` |
| 3D filter in the hero | `components/three/filter-scene.tsx` |

## Performance

The animated parts redraw at capped rates instead of the screen's refresh rate (a 144 Hz screen
would otherwise redraw them 144 times a second). Helpers live in `lib/perf.ts`.

| Part | Redraws per second | Canvas resolution |
| --- | --- | --- |
| 3D filter (hero) | 30 while it turns, 60 for a moment after the mouse moves or the page scrolls | at most 1.5x |
| Filtration simulation | 30, 60 while the pointer stirs the flow | at most 1.5x |
| Warp Carousel | 60 in the fast part of a spin, 30 in its slow end, none while resting | at most 1.5x |

- Each stops completely when scrolled off screen. CSS animations (spinning graphics, tape, pulsing dots) and the card
  drawings' loops pause when more than a screen away and restart a screen early, so they always look like they run.
- Weak devices (4 cores or fewer, or 4 GB of memory or less) get 24–30 redraws a second, 1.25x resolution and fewer dust particles.
- The film grain and the blurred hero glows were measured and cost nothing noticeable, so they stay.

## Accessibility and fallbacks

- Respects "reduce motion": smooth scroll, 3D dust and scroll effects switch off.
- No WebGL: the hero shows the logo roundel instead of the 3D filter; the carousel falls back to Canvas 2D.
- Keyboard: skip link, visible focus rings, carousel works with arrow keys.

## Photos

The Syria photos are from Wikimedia Commons (CC BY / CC BY-SA), already used on the old site. Credits are in the footer
under "Photo credits"; keep them if the photos stay.
