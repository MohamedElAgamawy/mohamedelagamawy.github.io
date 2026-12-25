// Run with: node resize/test.ts
import assert from "node:assert/strict"; import { after, carve, seamCost } from "./src/carve.ts";
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
// The cheapest seam must match the best of every possible seam, on small pictures.
for (let t = 0; t < 200; t++) { const w = 2 + Math.floor(rnd() * 4), h = 2 + Math.floor(rnd() * 4), e = Float32Array.from({ length: w * h }, () => Math.floor(rnd() * 50)), c = new Float32Array(w * h); seamCost(e, c, w, w, h); const go = (y: number, x: number): number => x < 0 || x >= w ? Infinity : e[y * w + x] + (y ? Math.min(go(y - 1, x - 1), go(y - 1, x), go(y - 1, x + 1)) : 0); assert.equal(Math.min(...c.slice((h - 1) * w)), Math.min(...Array.from({ length: w }, (_, x) => go(h - 1, x)))); }
const w = 60, h = 30, px = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < w * h; i++) { const x = i % w, busy = x >= 20 && x < 35; px.set(busy ? [rnd() * 255, rnd() * 255, rnd() * 255, 255] : [120, 160, 200, 255], i * 4); }
const o = carve(px, w, h, 40); for (let y = 0; y < h; y++) for (let s = 0; s < 40; s++) assert.equal(o.slice(y * w, y * w + w).filter(v => v === s).length, 1);
// The plain area goes first, so the busy strip is still whole.
for (let y = 0; y < h; y++) for (let x = 21; x < 34; x++) assert(o[y * w + x] === 0xffff, "busy pixel was taken out"); assert.equal(after(px, o, w, h, 40).length, 20 * h * 4); assert.deepEqual(after(px, o, w, h, 0), px);
const mk = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 22; x < 28; x++) mk[y * w + x] = 2; const gone = carve(px, w, h, 6, mk); for (let i = 0; i < w * h; i++) if (mk[i]) assert(gone[i] < 6, "marked pixel is still there");
const big = new Uint8ClampedArray(720 * 480 * 4).map(() => rnd() * 255), t0 = performance.now(); carve(big, 720, 480, 360); console.log(`Resizer: all checks passed (720 × 480 to half width in ${Math.round(performance.now() - t0)} ms)`);
