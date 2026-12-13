// Turns originals in media-inbox/ into web-ready files and adds them to content/works.json.
//
//   npm run media             process everything new in media-inbox/
//   npm run media -- --force  redo pieces that are already in works.json
//
// Folder layout (names must match the ids in content/categories.ts):
//   media-inbox/<category>/<subcategory>/<name>.mp4|mov|m4v|webm   → a reel or video
//   media-inbox/<category>/<subcategory>/<name>.jpg|jpeg|png|webp  → an image
//   media-inbox/<category>/<subcategory>/<name>/                   → a carousel post: every image inside, in name order
//   media-inbox/<category>/<subcategory>/<name>.pdf                → only its cover is shown: put <name>.jpg next to it.
//                                                                    The PDF itself is never published, so it cannot be downloaded.
//                                                                    To show every page, export the pages as images into a folder.
//
// Output goes to public/media/<category>/<subcategory>/. Titles come from the file names
// ("ramadan-greeting.mp4" → "Ramadan greeting"); edit them in works.json afterwards.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import ffmpeg from "ffmpeg-static";
import sharp from "sharp";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const INBOX = join(ROOT, "media-inbox");
const OUT = join(ROOT, "public", "media");
const WORKS = join(ROOT, "content", "works.json");
const CATEGORIES = join(ROOT, "content", "categories.ts");
const FORCE = process.argv.includes("--force");

const VIDEO = new Set([".mp4", ".mov", ".m4v", ".webm"]);
const IMAGE = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".tif", ".tiff"]);
const RATIOS = ["9:16", "4:5", "1:1", "3:4", "2:3", "16:9", "4:3", "3:2"];
const BIG_FILE = 15 * 1024 * 1024;

const slugify = (s) =>
  s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "piece";
const titleFrom = (s) => {
  const t = s.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
};
const nearestRatio = (w, h) => {
  const r = w / h;
  return RATIOS.reduce((best, x) => {
    const [a, b] = x.split(":").map(Number);
    const [c, d] = best.split(":").map(Number);
    return Math.abs(Math.log(a / b / r)) < Math.abs(Math.log(c / d / r)) ? x : best;
  });
};
const kb = (bytes) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;
const run = (args) => execFileSync(ffmpeg, ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: ["ignore", "ignore", "inherit"] });
/** Scale so the long side is at most `max`, keeping even dimensions. */
const fitLong = (max) => `scale=w='if(gte(iw,ih),min(iw,${max}),-2)':h='if(gte(iw,ih),-2,min(ih,${max}))'`;

if (!existsSync(INBOX)) {
  mkdirSync(INBOX, { recursive: true });
  console.log("Created media-inbox/. Put files in media-inbox/<category>/<subcategory>/ and run this again.");
  process.exit(0);
}

// The ids that exist in categories.ts (categories and sub-categories alike).
const known = new Set([...readFileSync(CATEGORIES, "utf8").matchAll(/\bid:\s*"([a-z0-9-]+)"/g)].map((m) => m[1]));
const works = JSON.parse(readFileSync(WORKS, "utf8"));
const byId = new Map(works.map((w, i) => [w.id, i]));
let added = 0;
let updated = 0;

async function image(src, dir, slug) {
  const meta = await sharp(src).rotate().metadata();
  const w = meta.autoOrient?.width ?? meta.width;
  const h = meta.autoOrient?.height ?? meta.height;
  await sharp(src).rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toFile(join(dir, `${slug}.webp`));
  await sharp(src).rotate().resize({ width: 800, height: 1400, fit: "inside", withoutEnlargement: true }).webp({ quality: 76 }).toFile(join(dir, `${slug}-thumb.webp`));
  return { aspect: nearestRatio(w, h) };
}

async function video(src, dir, slug) {
  const full = join(dir, `${slug}.mp4`);
  const preview = join(dir, `${slug}-preview.mp4`);
  const frame = join(dir, `${slug}-frame.png`);
  // Full piece, with sound: H.264, long side 1920, capped bitrate, starts playing before it has fully loaded.
  run(["-i", src, "-vf", fitLong(1920), "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-maxrate", "4M", "-bufsize", "8M", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", full]);
  // Hover preview: the first 6 seconds, small and silent.
  run(["-i", src, "-t", "6", "-an", "-vf", fitLong(640), "-c:v", "libx264", "-preset", "slow", "-crf", "29", "-pix_fmt", "yuv420p", "-movflags", "+faststart", preview]);
  // Still frame for the grid, one second in (or the first frame of a very short clip).
  try {
    run(["-ss", "1", "-i", src, "-frames:v", "1", "-vf", fitLong(1280), frame]);
  } catch {
    run(["-i", src, "-frames:v", "1", "-vf", fitLong(1280), frame]);
  }
  const meta = await sharp(frame).metadata();
  await sharp(frame).resize({ width: 800, height: 1400, fit: "inside", withoutEnlargement: true }).webp({ quality: 78 }).toFile(join(dir, `${slug}.webp`));
  rmSync(frame);
  if (statSync(full).size > BIG_FILE) console.warn(`  ! ${slug}.mp4 is ${kb(statSync(full).size)}. Consider trimming it.`);
  return { aspect: nearestRatio(meta.width, meta.height) };
}

function save(entry) {
  if (byId.has(entry.id)) {
    works[byId.get(entry.id)] = { ...works[byId.get(entry.id)], ...entry };
    updated++;
  } else {
    byId.set(entry.id, works.length);
    works.push(entry);
    added++;
  }
}

for (const category of readdirSync(INBOX)) {
  const catDir = join(INBOX, category);
  if (!statSync(catDir).isDirectory()) continue;
  if (!known.has(category)) {
    console.warn(`Skipping media-inbox/${category}/: no category with that id in content/categories.ts.`);
    continue;
  }
  if (category === "websites") {
    console.warn("Skipping media-inbox/websites/: a website needs its live address. Send Claude the links; the covers are screenshots of the live sites.");
    continue;
  }
  for (const subcategory of readdirSync(catDir)) {
    const subDir = join(catDir, subcategory);
    if (!statSync(subDir).isDirectory()) continue;
    if (!known.has(subcategory)) {
      console.warn(`Skipping media-inbox/${category}/${subcategory}/: no sub-category with that id in content/categories.ts.`);
      continue;
    }
    const outDir = join(OUT, category, subcategory);
    mkdirSync(outDir, { recursive: true });
    const url = (f) => `/media/${category}/${subcategory}/${f}`;
    const entries = readdirSync(subDir).sort();
    const pdfNames = new Set(entries.filter((f) => extname(f).toLowerCase() === ".pdf").map((f) => basename(f, extname(f))));

    for (const name of entries) {
      const path = join(subDir, name);
      const ext = extname(name).toLowerCase();
      const base = basename(name, extname(name));
      const slug = slugify(base);
      const id = `${category}-${subcategory}-${slug}`;
      const isDir = statSync(path).isDirectory();
      if (!isDir && IMAGE.has(ext) && pdfNames.has(base)) continue; // a PDF's cover, handled with the PDF
      if (byId.has(id) && !FORCE) continue;

      const common = { id, title: titleFrom(isDir ? name : base), category, subcategory };
      try {
        if (isDir) {
          const slides = readdirSync(path).filter((f) => IMAGE.has(extname(f).toLowerCase())).sort();
          if (!slides.length) continue;
          console.log(`Carousel  ${category}/${subcategory}/${name}/ (${slides.length} slides)`);
          const images = [];
          let aspect = "4:5";
          for (const [i, f] of slides.entries()) {
            const s = `${slug}-${String(i + 1).padStart(2, "0")}`;
            const r = await image(join(path, f), outDir, s);
            if (i === 0) aspect = r.aspect;
            images.push(url(`${s}.webp`));
          }
          save({ ...common, type: "gallery", src: images[0], poster: url(`${slug}-01-thumb.webp`), images, aspect });
        } else if (VIDEO.has(ext)) {
          console.log(`Video     ${category}/${subcategory}/${name}`);
          const { aspect } = await video(path, outDir, slug);
          save({ ...common, type: "video", src: url(`${slug}.mp4`), preview: url(`${slug}-preview.mp4`), poster: url(`${slug}.webp`), aspect });
        } else if (IMAGE.has(ext)) {
          console.log(`Image     ${category}/${subcategory}/${name}`);
          const { aspect } = await image(path, outDir, slug);
          save({ ...common, type: "image", src: url(`${slug}.webp`), poster: url(`${slug}-thumb.webp`), aspect });
        } else if (ext === ".pdf") {
          // The PDF stays private (it could be downloaded); its cover is published as an image.
          const cover = entries.find((f) => basename(f, extname(f)) === base && IMAGE.has(extname(f).toLowerCase()));
          if (!cover) {
            console.warn(`  ! Skipped ${name}: PDFs are not published. Add ${base}.jpg next to it, or export its pages as images into a folder.`);
            continue;
          }
          console.log(`PDF cover ${category}/${subcategory}/${name}`);
          const { aspect } = await image(join(subDir, cover), outDir, slug);
          save({ ...common, type: "image", src: url(`${slug}.webp`), poster: url(`${slug}-thumb.webp`), aspect });
        }
      } catch (err) {
        console.error(`  x Could not process ${category}/${subcategory}/${name}: ${err.message}`);
      }
    }
  }
}

writeFileSync(WORKS, JSON.stringify(works, null, 2) + "\n");

const total = (dir) => (existsSync(dir) ? readdirSync(dir).reduce((s, f) => s + (statSync(join(dir, f)).isDirectory() ? total(join(dir, f)) : statSync(join(dir, f)).size), 0) : 0);
console.log(`\nDone: ${added} added, ${updated} updated. public/media is ${kb(total(OUT))}.`);
if (total(OUT) > 500 * 1024 * 1024) console.log("That is a lot for the Git repo. See README: move media to cPanel with NEXT_PUBLIC_MEDIA_BASE.");
if (added) console.log("Check the new titles in content/works.json, mark your best pieces \"featured\": true, then run npm run dev.");
