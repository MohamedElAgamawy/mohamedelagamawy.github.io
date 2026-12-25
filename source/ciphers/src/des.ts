// DES (FIPS 46-3). A message is cut into 64-bit blocks, and each goes through 16 rounds.
const T = (s: string) => s.split(" ").map(Number);
const IP = T("58 50 42 34 26 18 10 2 60 52 44 36 28 20 12 4 62 54 46 38 30 22 14 6 64 56 48 40 32 24 16 8 57 49 41 33 25 17 9 1 59 51 43 35 27 19 11 3 61 53 45 37 29 21 13 5 63 55 47 39 31 23 15 7");
const FP = IP.map((_, i) => IP.indexOf(i + 1) + 1), E = T("32 1 2 3 4 5 4 5 6 7 8 9 8 9 10 11 12 13 12 13 14 15 16 17 16 17 18 19 20 21 20 21 22 23 24 25 24 25 26 27 28 29 28 29 30 31 32 1"), P = T("16 7 20 21 29 12 28 17 1 15 23 26 5 18 31 10 2 8 24 14 32 27 3 9 19 13 30 6 22 11 4 25");
const PC1 = T("57 49 41 33 25 17 9 1 58 50 42 34 26 18 10 2 59 51 43 35 27 19 11 3 60 52 44 36 63 55 47 39 31 23 15 7 62 54 46 38 30 22 14 6 61 53 45 37 29 21 13 5 28 20 12 4"), PC2 = T("14 17 11 24 1 5 3 28 15 6 21 10 23 19 12 4 26 8 16 7 27 20 13 2 41 52 31 37 47 55 30 40 51 45 33 48 44 49 39 56 34 53 46 42 50 36 29 32"), SHIFT = T("1 1 2 2 2 2 2 2 1 2 2 2 2 2 2 1");
const S = ["e4d12fb83a6c5907 0f74e2d1a6cbb953 41e8d62bfc973a50 fc8249175b3ea06d", "f18e6b34972dc05a 3d47f28ec01a69b5 0e7ba4d158c6932f d8a13f42b67c05e9", "a09e63f51dc7b428 d709346a285ecbf1 d6498f30b12c5ae7 1ad069874fe3b52c", "7de3069a1285bc4f d8b56f03472c1ae9 a690cb7df13e5284 3f06a1d8945bc72e", "2c417ab6853fd0e9 eb2c47d150fa3986 421bad78f9c5630e b8c71e2d6f09a453", "c1af92680d34e75b af427c9561de0b38 9ef528c3704a1db6 432c95fabe17608d", "4b2ef08d3c975a61 d0b7491ae35c2f86 14bdc37eaf680592 6bd814a7950fe23c", "d2846fb1a93e50c7 1fd8a374c56b0e92 7b419ce206adf358 21e74a8dfc90356b"].map(s => s.split(" ").map(r => [...r].map(c => parseInt(c, 16))));
type Bits = number[]; const pick = (b: Bits, t: number[]) => t.map(i => b[i - 1]), xor = (a: Bits, b: Bits) => a.map((v, i) => v ^ b[i]);
export const bits = (hex: string): Bits => [...hex].flatMap(c => { const n = parseInt(c, 16); return [n >> 3, (n >> 2) & 1, (n >> 1) & 1, n & 1]; });
export const hex = (b: Bits) => { let s = ""; for (let i = 0; i < b.length; i += 4) s += (b[i] * 8 + b[i + 1] * 4 + b[i + 2] * 2 + b[i + 3]).toString(16); return s; };
const keys = (key: string) => { let k = pick(bits(key), PC1); return SHIFT.map(n => { const L = k.slice(0, 28), R = k.slice(28); k = [...L.slice(n), ...L.slice(0, n), ...R.slice(n), ...R.slice(0, n)]; return pick(k, PC2); }); };
/** One block: 16 hex digits in, 16 out. "rounds" holds the block after every round. */
export function block(input: string, key: string, back = false) {
  const b = pick(bits(input), IP), ks = keys(key), rounds: string[] = []; let L = b.slice(0, 32), R = b.slice(32); if (back) ks.reverse();
  for (const k of ks) { const x = xor(pick(R, E), k), s = S.flatMap((box, i) => { const g = x.slice(i * 6, i * 6 + 6), v = box[g[0] * 2 + g[5]][g[1] * 8 + g[2] * 4 + g[3] * 2 + g[4]]; return [v >> 3, (v >> 2) & 1, (v >> 1) & 1, v & 1]; }); [L, R] = [R, xor(L, pick(s, P))]; rounds.push(hex([...L, ...R])); }
  return { out: hex(pick([...R, ...L], FP)), rounds };
}
const toHex = (b: Uint8Array) => [...b].map(x => x.toString(16).padStart(2, "0")).join("");
const keyHex = (key: string) => { const b = new TextEncoder().encode(key); if (b.length !== 8) throw new Error(`The key must be 8 characters. This one has ${b.length}.`); return toHex(b); };
/** Text in, hex out. The end is filled up as in PKCS#7. */
export function encrypt(text: string, key: string) { const k = keyHex(key), b = new TextEncoder().encode(text), fill = 8 - (b.length % 8), h = toHex(new Uint8Array([...b, ...new Array(fill).fill(fill)])); return h.match(/.{16}/g)!.map(x => block(x, k).out).join(""); }
export function decrypt(text: string, key: string) {
  const k = keyHex(key), h = text.replace(/\s/g, "").toLowerCase(); if (!h || h.length % 16 || /[^0-9a-f]/.test(h)) throw new Error("To decode, paste the letters and numbers that Encode gave you.");
  const b = Uint8Array.from(h.match(/.{16}/g)!.map(x => block(x, k, true).out).join("").match(/../g)!, x => parseInt(x, 16)), fill = b.at(-1)!; if (fill < 1 || fill > 8 || !b.slice(-fill).every(x => x === fill)) throw new Error("That key doesn’t open this message."); return new TextDecoder().decode(b.slice(0, -fill));
}
export const differ = (a: string, b: string) => bits(a).filter((v, i) => v !== bits(b)[i]).length;
