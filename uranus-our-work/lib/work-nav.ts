/*
 * Small links between sections without shared React state:
 * - openWork(id) puts #w=<id> in the address, and the gallery opens that piece in the lightbox;
 * - openCategory(c, s) tells the gallery to show a category and scrolls to it.
 * Both leave a link that can be copied and sent, such as ?c=reels&s=tips or #w=reel-03.
 */

export const NAVIGATE_EVENT = "work:navigate";

export type NavigateDetail = { category: string; subcategory?: string };

export function openWork(id: string) {
  window.location.hash = `w=${encodeURIComponent(id)}`;
}

export function openCategory(category: string, subcategory?: string) {
  window.dispatchEvent(new CustomEvent<NavigateDetail>(NAVIGATE_EVENT, { detail: { category, subcategory } }));
}

/** The work id in the address (#w=<id>), if any. */
export function workFromHash(): string | null {
  const m = window.location.hash.match(/^#w=(.+)$/);
  return m ? decodeURIComponent(m[1]) : null;
}

/** Remove #w=… without adding a history entry or jumping. */
export function clearWorkHash() {
  if (!window.location.hash.startsWith("#w=")) return;
  history.replaceState(history.state, "", window.location.pathname + window.location.search);
}

/** Write ?c=&s= into the address without reloading or adding history. */
export function writeFilter(category: string | null, subcategory: string | null) {
  const url = new URL(window.location.href);
  if (category) url.searchParams.set("c", category);
  else url.searchParams.delete("c");
  if (subcategory) url.searchParams.set("s", subcategory);
  else url.searchParams.delete("s");
  history.replaceState(history.state, "", url.pathname + url.search + url.hash);
}

export function readFilter(): { category: string | null; subcategory: string | null } {
  const p = new URLSearchParams(window.location.search);
  return { category: p.get("c"), subcategory: p.get("s") };
}
