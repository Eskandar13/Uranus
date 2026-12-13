// Deletes every stock sample (entries with "sample": true) from content/works.json.
// Run it once the real work is in:  npm run remove-samples
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const file = fileURLToPath(new URL("../content/works.json", import.meta.url));
const works = JSON.parse(readFileSync(file, "utf8"));
const keep = works.filter((w) => !w.sample);
const removed = works.length - keep.length;

writeFileSync(file, JSON.stringify(keep, null, 2) + "\n");
console.log(`Removed ${removed} stock sample${removed === 1 ? "" : "s"}. ${keep.length} piece${keep.length === 1 ? "" : "s"} of real work left.`);
if (!keep.length) console.log("works.json is now empty: add work with `npm run media` before building.");
