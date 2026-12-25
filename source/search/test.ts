// Run with: node search/test.ts
import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { Index, STOP, closest, distance, words } from "./src/engine.ts"; import { stem } from "./src/stem.ts";
// Examples from Porter's paper.
const P = "caresses caress ponies poni cats cat feed feed agreed agre plastered plaster bled bled motoring motor sing sing conflated conflat troubled troubl sized size hopping hop tanned tan falling fall hissing hiss fizzed fizz failing fail filing file happy happi sky sky relational relat conditional condit rational ration digitizer digit operator oper feudalism feudal decisiveness decis hopefulness hope callousness callous formality formal sensitivity sensit triplicate triplic formative form formalize formal electrical electr hopeful hope goodness good revival reviv allowance allow inference infer airliner airlin adjustable adjust defensible defens irritant irrit replacement replac adjustment adjust dependent depend adoption adopt communism commun activate activ effective effect rate rate cease ceas controlling control rolling roll generalizations gener oscillators oscil".split(" ");
for (let i = 0; i < P.length; i += 2) assert.equal(stem(P[i]), P[i + 1], P[i]);
assert.equal(closest([[1, 50], [40, 52], [10, 49]]), 4); assert.equal(distance("lion", "lino"), 2);
const docs = (JSON.parse(readFileSync(new URL("./src/fables.json", import.meta.url), "utf8")) as [string, string][]).map(([title, text]) => ({ title, text })), ix = new Index(docs), top = (q: string) => docs[ix.search(q).hits[0]?.doc]?.title;
assert.equal(top("fox grapes"), "The Fox and the Grapes"); assert.equal(top("tortoise hare race"), "The Hare and the Tortoise"); assert.equal(top("boy crying wolf sheep"), "The Shepherd’s Boy and the Wolf");
// Every result must have every word, and no fable that has them all may be missing.
for (const q of ["lion mouse", "running water", "golden eggs", "wolves", "king birds"]) { const s = words(q).filter(t => !STOP.has(t.word)).map(t => stem(t.word)), want = docs.flatMap((d, i) => { const has = new Set(words(`${d.title}. ${d.text}`).map(t => stem(t.word))); return s.every(x => has.has(x)) ? [i] : []; }); assert.deepEqual(ix.search(q).hits.map(h => h.doc).sort((a, b) => a - b), want, q); assert(want.length, q); }
for (const h of ix.search('"the lion"').hits) assert.match(`${docs[h.doc].title}. ${docs[h.doc].text}`.toLowerCase(), /the\W+lion/);
const typo = ix.search("tortose"); assert.equal(typo.hits.length, 0); assert.equal(typo.unknown[0].maybe, "tortoise"); for (const q of ["", "   ", '"', "the", "qqqqqqqq", "123 !!"]) assert.equal(ix.search(q).hits.length, 0, q);
console.log(`Search: all checks passed (${docs.length} fables, ${ix.terms.size} stems)`);
