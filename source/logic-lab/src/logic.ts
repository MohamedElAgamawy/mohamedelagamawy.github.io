// Circuit rules for the logic lab. No page code here, so it can be tested on its own.
type Bits = boolean[];
export const GATES = {
  AND: (v: Bits) => v.every(Boolean), OR: (v: Bits) => v.some(Boolean), NOT: (v: Bits) => !v[0],
  NAND: (v: Bits) => !v.every(Boolean), NOR: (v: Bits) => !v.some(Boolean),
  XOR: (v: Bits) => v.filter(Boolean).length % 2 === 1, XNOR: (v: Bits) => v.filter(Boolean).length % 2 === 0,
};
export type Gate = keyof typeof GATES;
export type Kind = Gate | "IN" | "CLOCK" | "OUT";
export type Part = { type: Kind; x: number; y: number; name?: string; on?: boolean };
export type Wire = { from: string; to: string; pin: number };
export type Circuit = { parts: Record<string, Part>; wires: Wire[] };
/** null means the part never settles, like a gate that keeps flipping itself. */
export type Values = Record<string, boolean | null>;

export const KINDS: Kind[] = ["IN", "CLOCK", "OUT", "AND", "OR", "NOT", "NAND", "NOR", "XOR", "XNOR"];
export const isSource = (t: Kind) => t === "IN" || t === "CLOCK";
export const pins = (t: Kind) => (isSource(t) ? 0 : t === "OUT" || t === "NOT" ? 1 : 2);
const feeds = (c: Circuit) => { const m: Record<string, (string | undefined)[]> = {}; for (const id in c.parts) m[id] = Array(pins(c.parts[id].type)).fill(undefined); for (const w of c.wires) if (m[w.to] && w.pin < m[w.to].length && c.parts[w.from]) m[w.to][w.pin] = w.from; return m; };

/** Lets the signals run until nothing changes. Starting from the last values is what lets a latch remember. An input with no wire reads as 0. */
export function settle(c: Circuit, before: Values = {}): Values {
  const ids = Object.keys(c.parts), from = feeds(c), now: Values = {}; for (const id of ids) now[id] = before[id] ?? false;
  const round = () => { const flipped: string[] = []; for (const id of ids) { const p = c.parts[id], v = from[id].map(f => (f ? now[f]! : false)), n = isSource(p.type) ? !!p.on : p.type === "OUT" ? v[0] : GATES[p.type as Gate](v); if (n !== now[id]) { now[id] = n; flipped.push(id); } } return flipped; };
  for (let i = 0; i < ids.length + 2; i++) if (!round().length) return now;
  const restless = new Set<string>(); for (let i = 0; i < ids.length + 2; i++) round().forEach(id => restless.add(id)); for (const id of restless) now[id] = null; return now;
}
/** True if a signal can come back to the part it started from. */
export function hasLoop(c: Circuit) {
  const from = feeds(c), state: Record<string, 1 | 2> = {}, visit = (id: string): boolean => { if (state[id] === 1) return true; if (state[id] === 2) return false; state[id] = 1; const hit = from[id].some(f => f !== undefined && visit(f)); state[id] = 2; return hit; };
  return Object.keys(c.parts).some(visit);
}
export const named = (c: Circuit, test: (t: Kind) => boolean) => Object.keys(c.parts).filter(id => test(c.parts[id].type)).sort((a, b) => (c.parts[a].name ?? "").localeCompare(c.parts[b].name ?? "", "en", { numeric: true }));
export function truthTable(c: Circuit) {
  const ins = named(c, isSource), outs = named(c, t => t === "OUT");
  const rows = Array.from({ length: 2 ** ins.length }, (_, n) => { const parts = { ...c.parts }, bits = ins.map((id, i) => { const on = !!((n >> (ins.length - 1 - i)) & 1); parts[id] = { ...parts[id], on }; return on; }), v = settle({ parts, wires: c.wires }); return { in: bits, out: outs.map(id => v[id]) }; });
  return { ins, outs, rows };
}
/** The circuit behind a part in words, such as "A XOR B". null if the signal loops. */
export function formula(c: Circuit, id: string): string | null {
  const from = feeds(c), path = new Set<string>(), say = (id: string | undefined, inner: boolean): string | null => {
    if (!id) return "0"; const p = c.parts[id]; if (isSource(p.type)) return p.name ?? "?"; if (path.has(id)) return null; path.add(id); const v = from[id].map(f => say(f, p.type !== "OUT")); path.delete(id); if (v.includes(null)) return null;
    if (p.type === "OUT") return v[0]; if (p.type === "NOT") return `NOT ${v[0]}`; const not = p.type === "NAND" || p.type === "NOR" || p.type === "XNOR", word = { NAND: "AND", NOR: "OR", XNOR: "XOR" }[p.type as string] ?? p.type, s = v.join(` ${word} `); return not ? `NOT (${s})` : inner ? `(${s})` : s;
  }; return say(id, false);
}
/** Puts a circuit in a link, and reads it back. A link can hold anything, so everything in it is checked. */
export const encode = (c: Circuit) => { const ids = Object.keys(c.parts), n = (id: string) => ids.indexOf(id), s = JSON.stringify([ids.map(id => { const p = c.parts[id]; return [KINDS.indexOf(p.type), Math.round(p.x), Math.round(p.y), p.on ? 1 : 0, p.name ?? ""]; }), c.wires.map(w => [n(w.from), n(w.to), w.pin])]); return btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
export function decode(text: string): Circuit | null {
  try {
    const [p, w] = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), x => x.charCodeAt(0)))), num = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && Math.abs(n) < 1e5; if (!Array.isArray(p) || !Array.isArray(w) || p.length > 200 || w.length > 400) return null; const parts: Circuit["parts"] = {};
    for (const [i, [k, x, y, on, name]] of p.entries()) { if (!KINDS[k] || !num(x) || !num(y) || typeof name !== "string") return null; parts[`p${i}`] = { type: KINDS[k], x, y, on: on === 1, name: name.slice(0, 12) || undefined }; }
    const taken = new Set<string>(), wires: Wire[] = []; for (const [f, t, pin] of w) { const a = parts[`p${f}`], b = parts[`p${t}`], key = `${t}.${pin}`; if (!a || !b || a.type === "OUT" || !Number.isInteger(pin) || pin < 0 || pin >= pins(b.type) || taken.has(key)) return null; taken.add(key); wires.push({ from: `p${f}`, to: `p${t}`, pin }); }
    return { parts, wires };
  } catch { return null; }
}
const part = (type: Kind, x: number, y: number, name?: string, on = false): Part => ({ type, x, y, name, on });
const wire = (s: string): Wire[] => s.split(" ").map(t => { const [from, to, pin] = t.split(/[>.]/); return { from, to, pin: +pin }; });
export const EXAMPLES: Record<string, Circuit & { note: string }> = {
  "Half adder": { note: "Adds two bits. Switch on A and B and the answer is 2, which is 10 in binary.", parts: { a: part("IN", 40, 60, "A"), b: part("IN", 40, 200, "B"), x: part("XOR", 240, 70), n: part("AND", 240, 190), s: part("OUT", 420, 70, "Sum"), c: part("OUT", 420, 190, "Carry") }, wires: wire("a>x.0 b>x.1 a>n.0 b>n.1 x>s.0 n>c.0") },
  "Full adder": { note: "Adds two bits and the carry from the column before. Chain eight of these and you can add bytes.", parts: { a: part("IN", 30, 40, "A"), b: part("IN", 30, 130, "B"), d: part("IN", 30, 270, "Carry in"), x: part("XOR", 200, 70), y: part("XOR", 380, 50), m: part("AND", 380, 170), n: part("AND", 380, 290), o: part("OR", 540, 220), s: part("OUT", 690, 50, "Sum"), c: part("OUT", 690, 220, "Carry") }, wires: wire("a>x.0 b>x.1 x>y.0 d>y.1 x>m.0 d>m.1 a>n.0 b>n.1 m>o.0 n>o.1 y>s.0 o>c.0") },
  "2 to 4 decoder": { note: "Turns a two-bit number into one lit lamp. Memory chips pick a row this way.", parts: { a: part("IN", 30, 90, "A"), b: part("IN", 30, 270, "B"), p: part("NOT", 190, 40), q: part("NOT", 190, 320), r: part("AND", 380, 30), t: part("AND", 380, 125), u: part("AND", 380, 220), v: part("AND", 380, 315), d0: part("OUT", 570, 30, "D0"), d1: part("OUT", 570, 125, "D1"), d2: part("OUT", 570, 220, "D2"), d3: part("OUT", 570, 315, "D3") }, wires: wire("a>p.0 b>q.0 p>r.0 q>r.1 p>t.0 b>t.1 a>u.0 q>u.1 a>v.0 b>v.1 r>d0.0 t>d1.0 u>d2.0 v>d3.0") },
  "SR latch": { note: "It remembers. Switch Set on and off again: Q stays lit until you use Reset.", parts: { r: part("IN", 40, 60, "Reset"), s: part("IN", 40, 210, "Set"), n: part("NOR", 260, 200), q: part("NOR", 260, 70), o: part("OUT", 460, 70, "Q"), p: part("OUT", 460, 200, "Not Q") }, wires: wire("r>q.0 n>q.1 q>n.0 s>n.1 q>o.0 n>p.0") },
  "Clocked memory": { note: "Q copies Data only while the clock is on, and holds it while the clock is off.", parts: { d: part("IN", 30, 60, "Data", true), k: part("CLOCK", 30, 190, "Clock"), i: part("NOT", 190, 290), a: part("NAND", 330, 70), b: part("NAND", 330, 230), p: part("NAND", 510, 220), q: part("NAND", 510, 80), o: part("OUT", 690, 80, "Q") }, wires: wire("d>i.0 d>a.0 k>a.1 k>b.0 i>b.1 a>q.0 p>q.1 q>p.0 b>p.1 q>o.0") },
};
