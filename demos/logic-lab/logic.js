// Circuit rules for the logic lab. No page code here, so it can be tested on its own.
export const GATES = {
  AND: v => v.every(Boolean), OR: v => v.some(Boolean), NOT: v => !v[0],
  NAND: v => !v.every(Boolean), NOR: v => !v.some(Boolean),
  XOR: v => v.filter(Boolean).length % 2 === 1, XNOR: v => v.filter(Boolean).length % 2 === 0,
};
export const pins = type => type === "IN" ? 0 : type === "OUT" || type === "NOT" ? 1 : 2;

// parts: {id: {type, on}}, wires: [{from, to, pin}]. An input pin with no wire reads as 0.
// Returns the value of each part, or null for parts caught in a loop.
export function evaluate(parts, wires) {
  const value = {}, busy = new Set();
  const read = id => {
    if (id in value) return value[id];
    if (busy.has(id)) return null;
    busy.add(id);
    const p = parts[id]; let out;
    if (p.type === "IN") out = !!p.on;
    else {
      const inputs = Array.from({ length: pins(p.type) }, (_, i) => {
        const w = wires.find(w => w.to === id && w.pin === i);
        return w ? read(w.from) : false;
      });
      out = inputs.includes(null) ? null : p.type === "OUT" ? inputs[0] : GATES[p.type](inputs);
    }
    busy.delete(id);
    return value[id] = out;
  };
  Object.keys(parts).forEach(read);
  return value;
}

export function truthTable(parts, wires) {
  const by = t => Object.keys(parts).filter(id => parts[id].type === t).sort((a, b) => parts[a].name.localeCompare(parts[b].name));
  const ins = by("IN"), outs = by("OUT");
  const rows = Array.from({ length: 2 ** ins.length }, (_, n) => {
    const set = structuredClone(parts);
    ins.forEach((id, i) => set[id].on = !!(n >> (ins.length - 1 - i) & 1));
    const v = evaluate(set, wires);
    return { in: ins.map(id => set[id].on), out: outs.map(id => v[id]) };
  });
  return { ins, outs, rows };
}

const part = (type, x, y, name) => ({ type, x, y, name, on: false });
const w = s => s.split(" ").map(t => { const [from, to, pin] = t.split(/[>.]/); return { from, to, pin: +pin }; });
export const EXAMPLES = {
  "Half adder": {
    parts: { a: part("IN", 40, 90, "A"), b: part("IN", 40, 250, "B"), x: part("XOR", 280, 90), n: part("AND", 280, 250), s: part("OUT", 540, 90, "Sum"), c: part("OUT", 540, 250, "Carry") },
    wires: w("a>x.0 b>x.1 a>n.0 b>n.1 x>s.0 n>c.0"),
  },
  "Full adder": {
    parts: { a: part("IN", 30, 50, "A"), b: part("IN", 30, 150, "B"), d: part("IN", 30, 290, "Carry in"), x: part("XOR", 190, 80), y: part("XOR", 380, 60), m: part("AND", 380, 190), n: part("AND", 380, 310), o: part("OR", 530, 240), s: part("OUT", 680, 60, "Sum"), c: part("OUT", 680, 240, "Carry") },
    wires: w("a>x.0 b>x.1 x>y.0 d>y.1 x>m.0 d>m.1 a>n.0 b>n.1 m>o.0 n>o.1 y>s.0 o>c.0"),
  },
  "2 to 4 decoder": {
    parts: { a: part("IN", 30, 100, "A"), b: part("IN", 30, 270, "B"), p: part("NOT", 180, 60), q: part("NOT", 180, 310), r: part("AND", 390, 30), t: part("AND", 390, 130), u: part("AND", 390, 230), v: part("AND", 390, 330), d0: part("OUT", 640, 30, "D0"), d1: part("OUT", 640, 130, "D1"), d2: part("OUT", 640, 230, "D2"), d3: part("OUT", 640, 330, "D3") },
    wires: w("a>p.0 b>q.0 p>r.0 q>r.1 p>t.0 b>t.1 a>u.0 q>u.1 a>v.0 b>v.1 r>d0.0 t>d1.0 u>d2.0 v>d3.0"),
  },
};
