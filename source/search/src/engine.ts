import { stem } from "./stem.ts";
export type Doc = { title: string; text: string };
export type Hit = { doc: number; score: number; spread: number | null; count: number; places: number[] };
export type Result = { hits: Hit[]; words: string[]; exact: boolean; skipped: string[]; unknown: { word: string; maybe?: string }[] };
export const STOP = new Set("a an and are as at be but by for from had has have he her him his i if in into is it its me my no not of on or our she so that the their them then there they this to upon was we were when which who will with would you your".split(" "));
export type Token = { word: string; at: number };
export const words = (text: string): Token[] => [...text.toLowerCase().replaceAll("’", "'").matchAll(/[a-z]+(?:'[a-z]+)?/g)].map(m => ({ word: m[0].replace(/'s$/, ""), at: m.index }));

/** For every stem: the documents it's in, and where it stands in each of them. */
export class Index {
  terms = new Map<string, Map<number, number[]>>(); seen = new Map<string, number>(); docs: Doc[]; tokens: Token[][];
  constructor(docs: Doc[]) {
    this.docs = docs; this.tokens = docs.map(d => words(`${d.title}. ${d.text}`));
    this.tokens.forEach((list, d) => list.forEach(({ word }, i) => {
      this.seen.set(word, (this.seen.get(word) ?? 0) + 1); if (STOP.has(word)) return;
      const s = stem(word), t = this.terms.get(s) ?? new Map<number, number[]>(); this.terms.set(s, t); const p = t.get(d); if (p) p.push(i); else t.set(d, [i]);
    }));
  }
  /** The closest known word, for a word that isn't in any document. */
  suggest(word: string) {
    let best: [number, number, string] | null = null;
    for (const [w, n] of this.seen) { if (STOP.has(w) || Math.abs(w.length - word.length) > 2) continue; const d = distance(word, w); if (d <= (word.length < 8 ? 1 : 2) && (!best || d < best[0] || (d === best[0] && n > best[1]))) best = [d, n, w]; }
    return best?.[2];
  }
  search(query: string): Result {
    const quoted = /^\s*["“”](.+?)["“”]?\s*$/.exec(query), list = words(quoted ? quoted[1] : query).map(t => t.word);
    if (quoted && list.length) return this.phrase(list);
    const kept = [...new Set(list.filter(w => !STOP.has(w)))], skipped = [...new Set(list.filter(w => STOP.has(w)))], unknown = kept.filter(w => !this.terms.has(stem(w))).map(word => ({ word, maybe: this.suggest(word) }));
    const stems = [...new Set(kept.map(stem))].filter(s => this.terms.has(s)), base = { words: kept, exact: false, skipped, unknown };
    if (!stems.length) return { ...base, hits: [] };
    const posts = stems.map(s => this.terms.get(s)!), hits: Hit[] = [];
    for (const doc of posts[0].keys()) {
      if (!posts.every(p => p.has(doc))) continue;
      const places = posts.map(p => p.get(doc)!), count = places.reduce((n, p) => n + p.length, 0), spread = places.length > 1 ? closest(places) : null;
      const size = this.tokens[doc].length, title = words(this.docs[doc].title).filter(t => stems.includes(stem(t.word))).length;
      hits.push({ doc, count, spread, places: places.flat(), score: (spread === null ? 0 : (12 * places.length) / spread) + (count / Math.sqrt(size)) * 6 + title * 3 });
    }
    return { ...base, hits: hits.sort((a, b) => b.score - a.score || a.doc - b.doc) };
  }
  /** Words in quotes must stand next to each other, exactly as typed. The fable that says it most comes first. */
  private phrase(list: string[]): Result {
    const hits: Hit[] = [];
    this.tokens.forEach((t, doc) => { const places: number[] = []; for (let i = 0; i <= t.length - list.length; i++) if (list.every((w, j) => t[i + j].word === w)) places.push(...list.map((_, j) => i + j)); if (places.length) hits.push({ doc, places, count: places.length / list.length, spread: null, score: places.length / list.length }); });
    return { hits: hits.sort((a, b) => b.score - a.score || a.doc - b.doc), words: list, exact: true, skipped: [], unknown: [] };
  }
}
/** The shortest stretch of text that has every word in it, counted in words. */
export function closest(places: number[][]) {
  const all = places.flatMap((p, w) => p.map(at => [at, w] as const)).sort((a, b) => a[0] - b[0]), have = new Array(places.length).fill(0); let kinds = 0, from = 0, best = Infinity;
  for (const [at, w] of all) { if (!have[w]++) kinds++; while (kinds === places.length) { best = Math.min(best, at - all[from][0] + 1); if (!--have[all[from][1]]) kinds--; from++; } }
  return best;
}
export function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = next; }
  return row[b.length];
}
