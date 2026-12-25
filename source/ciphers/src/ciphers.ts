// Each cipher works on its own, with no page code. Only the classic ones: none of these is safe for real secrets.
const A = 65, mod = (n: number, m: number) => ((n % m) + m) % m, letters = (s: string) => s.toUpperCase().replace(/[^A-Z]/g, ""), num = (c: string) => c.charCodeAt(0) - A;
/** Changes only letters. Capitals, spaces and punctuation stay as they are. */
const each = (text: string, f: (n: number, i: number) => number) => { let i = 0; return text.replace(/[A-Za-z]/g, c => { const up = c <= "Z", n = mod(f(num(c.toUpperCase()), i++), 26); return String.fromCharCode(n + (up ? A : 97)); }); };
export const caesar = (text: string, by: number, back = false) => each(text, n => n + (back ? -by : by));
const need = (key: string) => { const k = letters(key); if (!k) throw new Error("The key needs at least one letter."); return k; };
export const vigenere = (text: string, key: string, back = false) => { const k = need(key); return each(text, (n, i) => n + (back ? -1 : 1) * num(k[i % k.length])); };
/** Like Vigenère, but the message itself carries on the key. */
export const autokey = (text: string, key: string, back = false) => { const k = [...need(key)].map(num); return each(text, (n, i) => { const out = back ? n - k[i] : n + k[i]; k.push(back ? mod(out, 26) : n); return out; }); };
export function railFence(text: string, rails: number, back = false) {
  if (rails < 2) return text; const chars = [...text], lap = 2 * (rails - 1), rows: number[][] = Array.from({ length: rails }, () => []); chars.forEach((_, i) => { const p = i % lap; rows[p < rails ? p : lap - p].push(i); });
  const order = rows.flat(); if (!back) return order.map(i => chars[i]).join(""); const out: string[] = []; order.forEach((i, j) => (out[i] = chars[j])); return out.join("");
}
const det = (m: number[][]): number => m.length === 1 ? m[0][0] : m[0].reduce((s, v, i) => s + (i % 2 ? -1 : 1) * v * det(m.slice(1).map(r => r.filter((_, j) => j !== i))), 0);
export function inverse(m: number[][]) {
  const n = m.length, d = mod(det(m), 26); let inv = 0; for (let i = 1; i < 26; i++) if ((d * i) % 26 === 1) inv = i; if (!inv) throw new Error("This key can’t be undone, so the message would be lost. Change one of its letters.");
  return m.map((_, r) => m.map((_, c) => { const minor = m.filter((_, i) => i !== c).map(row => row.filter((_, j) => j !== r)); return mod((n === 1 ? 1 : det(minor)) * ((r + c) % 2 ? -1 : 1) * inv, 26); }));
}
/** Turns groups of letters into others with a grid of numbers. The key is 4 or 9 letters, read row by row. */
export function hill(text: string, key: string, back = false) {
  const k = letters(key), n = k.length === 4 ? 2 : k.length === 9 ? 3 : 0; if (!n) throw new Error(`The key must be 4 or 9 letters. This one has ${k.length}.`);
  let m = Array.from({ length: n }, (_, r) => [...k.slice(r * n, r * n + n)].map(num)); const inv = inverse(m); if (back) m = inv; let t = letters(text); while (t.length % n) t += "X"; let out = "";
  for (let i = 0; i < t.length; i += n) { const v = [...t.slice(i, i + n)].map(num); out += m.map(r => String.fromCharCode(mod(r.reduce((s, x, j) => s + x * v[j], 0), 26) + A)).join(""); } return out;
}
// How often each letter is used in English, in percent.
const FREQ = [8.2, 1.5, 2.8, 4.3, 12.7, 2.2, 2, 6.1, 7, 0.15, 0.8, 4, 2.4, 6.7, 7.5, 1.9, 0.1, 6, 6.3, 9.1, 2.8, 1, 2.4, 0.15, 2, 0.07];
/** Breaks a Caesar message with no key: tries all 26 and keeps the one whose letters look most like English. */
export function breakCaesar(text: string) { const t = letters(text), count = new Array(26).fill(0); for (const c of t) count[num(c)]++; const fit = (k: number) => FREQ.reduce((s, f, i) => { const want = (f / 100) * t.length; return s + (count[(i + k) % 26] - want) ** 2 / want; }, 0); let best = 0; for (let k = 1; k < 26; k++) if (fit(k) < fit(best)) best = k; return { shift: best, text: caesar(text, best, true) }; }
