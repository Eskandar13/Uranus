# Uranus: Our Work

A one-page portfolio of Uranus Agency's own work (reels, social posts, AI content, print and websites) for **ourwork.uranus-agency.com**. It shows work only, never client names or logos.

Built with Next.js 16 as a static site (the `out/` folder), the same stack as Moe Filters. Three effects carry the look, and each loads only when needed:

- **Hero:** the Uranus planet (21st.dev Asteroid Belt Planet, in brand colours). three.js loads after the page has painted, and the shaders compile in the background before the first frame. Devices without a real GPU (software WebGL) or with very little memory keep the CSS planet instead.
- **What we make:** the Warp Carousel, one card per category. Clicking the front card jumps to that category.
- **Contact:** the Aether Flow particle network.

To stay light on phones and laptops, the effects:

- stop drawing when they are off screen, in a hidden tab, or under the full-screen viewer (`lib/effects-pause.ts`); the planet also stops once less than a fifth of it shows;
- redraw at a capped rate instead of the screen's refresh rate (120 or 144 Hz on many screens): the planet 30 times a second while it only turns, 60 while it is dragged, pointed at or a rock flies; the carousel at most 60; the particles 30, or 60 under the mouse;
- draw at most 1.5 pixels per CSS pixel (the planet's inner scene at 1, without multisampling);
- use fewer rocks and 24 frames a second on weak devices (4 or fewer processor cores, or 4 GB of memory or less).

Only the nav and the filter bar use a background blur; small labels and buttons use solid fills.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # static site in out/
npm start            # serve out/ on http://localhost:3001
```

Node 22 (the same as Netlify).

## Where things are

| What | File |
|---|---|
| Categories and sub-categories (tabs, chips, carousel cards) | `content/categories.ts` |
| Every piece of work | `content/works.json` |
| Contact details, social links, WhatsApp number, services | `lib/site.ts` |
| Colours and fonts | `app/globals.css`, `lib/fonts.ts` |
| Page sections | `components/site/` |
| Effects | `components/ui/` |

A category or sub-category with no work is hidden automatically, so "Branding & motion" appears as soon as it has a piece.

## Add work

1. Put the originals in `media-inbox/<category>/<subcategory>/`, using the ids from `content/categories.ts`. For example:
   - `media-inbox/reels/tips/coffee-in-60-seconds.mp4`
   - `media-inbox/posts/occasions/ramadan-greeting.jpg`
   - `media-inbox/posts/carousels/menu-launch/` with `01.jpg`, `02.jpg` and so on: a folder becomes a carousel post.
   - `media-inbox/print/brochures/company-profile.pdf` with `company-profile.jpg` as its cover. Only the cover is published; the PDF never goes online, so it can't be downloaded. To show every page, export the pages as images into a folder instead (`media-inbox/print/brochures/company-profile/`).
2. Run `npm run media`. It:
   - converts reels to web MP4 (long side 1920 px), plus a 6-second silent hover preview and a still frame;
   - converts images to WebP, plus thumbnails;
   - adds each new piece to `content/works.json`.

   `media-inbox/` is never committed, so originals stay on your computer.
3. In `content/works.json`, fix the titles (they come from the file names) and set `"featured": true` on your best pieces. Featured reels lead the strip under the hero.
4. Once the real work is in, run `npm run remove-samples` to delete every stock placeholder in one go.

Keep client names out of titles and file names.

### Add a website

Websites don't go through `media-inbox/`: a website needs its live address. Send Claude the links. Each one gets a screenshot as its cover and an entry in `content/works.json` with `"type": "website"` and `"url"`. Its card opens the live site in a new tab; the sub-categories are Business websites, Online stores, Landing pages, and Web apps & platforms.

### Share a filtered view

- `?c=reels&s=tips` opens a category and sub-category.
- `#w=<id>` opens one piece. The **Copy link** button in the viewer gives this link.

### Start a project

Every "Start a project" button opens a WhatsApp chat (number in `lib/site.ts`, `whatsapp`) in a new tab, with a short opening message. Empty the number to send the buttons to the contact page instead.

### Protecting the work

Visitors can watch and open the work but not save it the easy ways: right-click "Save as", dragging a file out and long-press saving on phones are blocked (`components/site/media-guard.tsx` and `app/globals.css`), and the video player has no download button. On cPanel, `.htaccess` also stops other websites from embedding or linking straight to files in `/media/`. No website can stop a screen recording, so keep anything truly private off the site.

### If the media grows large

The files live in `public/media/` and are deployed with the site. If they pass roughly 500 MB, upload `public/media/` to cPanel (for example `media.uranus-agency.com`), set `NEXT_PUBLIC_MEDIA_BASE=https://media.uranus-agency.com` on the build, and stop committing `public/media/`.

## Deploy

**Netlify (preview).** Import the GitHub repo `Eskandar13/Uranus`, branch `main`, **Base directory** `uranus-our-work`. `netlify.toml` handles the rest. Previews are `noindex`. Make sure Team protection (password) is off.

**cPanel (live, static).**

1. Create the subdomain `ourwork.uranus-agency.com` and turn on AutoSSL.
2. Run `npm run build`.
3. Upload the contents of `out/`, including `.htaccess`, into the subdomain's folder. No Node.js app is needed.
4. Open a reel on the live site to check that Imunify360's "verifying your request" screen does not block the video files.

## Later

A private `/admin` dashboard can write the same `works.json` (for example, as a small cPanel Node.js app), so nothing on the page needs to change.
