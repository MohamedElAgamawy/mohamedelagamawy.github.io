import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { AllProjects, Icon, Sheet } from "../../shared/ui";
import FABLES from "./fables.json";
import { Index, type Hit, type Result } from "./engine";

const docs = (FABLES as [string, string][]).map(([title, text]) => ({ title, text })), index = new Index(docs), TRY = ["fox grapes", "dog meat water", "“once upon a time”", "farmer sons vineyard", "lion mouse"];
/** Text with the found words marked. Works from the word positions, so only real matches are marked. */
function Marked({ text, offset, hit, from = 0, to = text.length }: { text: string; offset: number; hit: Set<number>; from?: number; to?: number }) {
  const out: (string | React.ReactElement)[] = []; let at = from, i = offset;
  for (const m of text.matchAll(/[a-z]+(?:['’][a-z]+)?/gi)) { if (hit.has(i) && m.index >= from && m.index < to) { out.push(text.slice(at, m.index), <mark key={i}>{m[0]}</mark>); at = m.index + m[0].length; } i++; }
  out.push(text.slice(at, to)); return <>{out}</>;
}
const titleLength = (d: number) => index.tokens[d].findIndex(t => t.at >= docs[d].title.length + 2);
/** The part of the fable where the words stand closest together. */
function excerpt(h: Hit) {
  const { text } = docs[h.doc], n = titleLength(h.doc), p = h.places.filter(x => x >= n).sort((a, b) => a - b); let best = p[0] ?? n, most = 0; for (const x of p) { const c = p.filter(y => y >= x && y < x + 30).length; if (c > most) { most = c; best = x; } }
  const mid = index.tokens[h.doc][best].at - docs[h.doc].title.length - 2, from = mid < 90 ? 0 : text.indexOf(" ", mid - 70) + 1, end = text.indexOf(" ", from + 230); return { from, to: end < 0 ? text.length : end };
}
const why = (h: Hit, r: Result) => r.exact ? `The exact words, ${h.count === 1 ? "once" : `${h.count} times`}` : h.spread === null ? `Found ${h.count === 1 ? "once" : `${h.count} times`}` : `All the words within ${h.spread} words of each other`;
export function App() {
  const [q, setQ] = useState(() => decodeURIComponent(location.hash.slice(1))), late = useDeferredValue(q), [open, setOpen] = useState<Hit | null>(null), [all, setAll] = useState(false);
  const { r, ms } = useMemo(() => { const t = performance.now(), r = index.search(late); return { r, ms: performance.now() - t }; }, [late]);
  useEffect(() => { history.replaceState(null, "", late.trim() ? `#${encodeURIComponent(late.trim())}` : location.pathname); setAll(false); }, [late]);
  const typed = late.trim(), shown = all ? r.hits : r.hits.slice(0, 12);
  const fix = (a: string, b: string) => setQ(late.replace(new RegExp(`\\b${a}\\b`, "i"), b));
  return <div className={typed ? "page typed" : "page"}><header><AllProjects /></header>
    <main><h1>Which fable was it?</h1><form role="search" onSubmit={e => e.preventDefault()}><Icon name="search" /><input type="search" aria-label="Search the fables" autoFocus value={q} placeholder="A few words you remember" onChange={e => setQ(e.target.value)} /></form>
      {!typed && <><p className="try">Try {TRY.map(t => <button type="button" key={t} onClick={() => setQ(t)}>{t}</button>)}</p><section className="how"><h2>How it finds them</h2><p>All {docs.length} fables are read once, and every word is reduced to its stem, so “running” also finds “runs” and “run”. The fables where your words stand closest together come first. Put words in quotes to find them exactly as typed.</p></section></>}
      {typed && <section aria-live="polite" className="results">
        <p className="sum">{r.hits.length ? <>{r.hits.length} {r.hits.length === 1 ? "fable" : "fables"} in {ms < 1 ? "under 1" : Math.round(ms)} ms</> : r.words.length && !r.unknown.length ? "No fable has all of those words. Try fewer of them." : !r.words.length ? r.skipped.length ? `“${r.skipped.join(" ")}” is in nearly every fable. Add a word that stands out.` : "Type a word to search for." : "Nothing found."}</p>
        {r.unknown.map(u => <p key={u.word} className="typo">{r.hits.length ? `No fable has “${u.word}”, so it was left out.` : `No fable has “${u.word}”.`} {u.maybe && <>Did you mean <button type="button" onClick={() => fix(u.word, u.maybe!)}>{u.maybe}</button>?</>}</p>)}
        <ol>{shown.map(h => { const x = excerpt(h), n = titleLength(h.doc), hit = new Set(h.places); return <li key={h.doc}><h2><button type="button" onClick={() => setOpen(h)}><Marked text={docs[h.doc].title} offset={0} hit={hit} /></button></h2><p>{x.from > 0 && "… "}<Marked text={docs[h.doc].text} offset={n} hit={hit} from={x.from} to={x.to} />{x.to < docs[h.doc].text.length && " …"}</p><small>{why(h, r)}</small></li>; })}</ol>
        {r.hits.length > shown.length && <button type="button" className="more" onClick={() => setAll(true)}>Show all {r.hits.length}</button>}</section>}</main>
    <footer>Text: Three Hundred Aesop’s Fables, translated by George Fyler Townsend in 1867 (public domain). Everything runs in this page, and nothing you type is sent anywhere.</footer>
    {open && <Sheet title={docs[open.doc].title} onClose={() => setOpen(null)}><p className="story"><Marked text={docs[open.doc].text} offset={titleLength(open.doc)} hit={new Set(open.places)} /></p></Sheet>}</div>;
}
