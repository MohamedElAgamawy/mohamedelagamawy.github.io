// Content-aware resizing (seam carving). Finds the path of least detail from top to bottom, takes it out, and repeats.
export type Mark = 0 | 1 | 2; // 1 = keep, 2 = take out
/** For each pixel: the step at which it was taken out, or 0xffff if it never was. One run then gives every width. */
export function carve(rgba: Uint8ClampedArray, w: number, h: number, count: number, marks?: Uint8Array, onStep?: (done: number) => void) {
  const order = new Uint16Array(w * h).fill(0xffff), at = new Int32Array(w * h), light = new Float32Array(w * h), energy = new Float32Array(w * h), cost = new Float32Array(w * h); let width = w;
  for (let i = 0; i < w * h; i++) { at[i] = i; light[i] = 0.299 * rgba[i * 4] + 0.587 * rgba[i * 4 + 1] + 0.114 * rgba[i * 4 + 2]; }
  const measure = (y: number, x: number) => { const r = y * w, L = light[r + Math.max(0, x - 1)], R = light[r + Math.min(width - 1, x + 1)], U = light[Math.max(0, y - 1) * w + x], D = light[Math.min(h - 1, y + 1) * w + x], k = marks?.[at[r + x]]; energy[r + x] = Math.abs(L - R) + Math.abs(U - D) + (k === 1 ? 1e5 : k === 2 ? -1e5 : 0); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) measure(y, x);
  const seam = new Int32Array(h);
  for (let step = 0; step < count && width > 1; step++) {
    seamCost(energy, cost, w, width, h);
    let x = 0; const last = (h - 1) * w; for (let i = 1; i < width; i++) if (cost[last + i] < cost[last + x]) x = i;
    for (let y = h - 1; y >= 0; y--) { seam[y] = x; if (y) { const up = (y - 1) * w; let b = x; if (x > 0 && cost[up + x - 1] < cost[up + b]) b = x - 1; if (x < width - 1 && cost[up + x + 1] < cost[up + b]) b = x + 1; x = b; } }
    for (let y = 0; y < h; y++) { const r = y * w, s = seam[y]; order[at[r + s]] = step; at.copyWithin(r + s, r + s + 1, r + width); light.copyWithin(r + s, r + s + 1, r + width); energy.copyWithin(r + s, r + s + 1, r + width); }
    width--;
    // Only the pixels beside the seam have new neighbours.
    for (let y = 0; y < h; y++) for (let x = Math.max(0, seam[y] - 2); x <= Math.min(width - 1, seam[y] + 1); x++) measure(y, x);
    if (onStep && step % 16 === 15) onStep(step + 1);
  }
  return order;
}
/** The cheapest way to reach each pixel from the top row. This is the part from the original course project. */
export function seamCost(energy: Float32Array, cost: Float32Array, stride: number, width: number, h: number) {
  for (let x = 0; x < width; x++) cost[x] = energy[x];
  for (let y = 1; y < h; y++) for (let x = 0, r = y * stride, up = r - stride; x < width; x++) { let b = cost[up + x]; if (x > 0 && cost[up + x - 1] < b) b = cost[up + x - 1]; if (x < width - 1 && cost[up + x + 1] < b) b = cost[up + x + 1]; cost[r + x] = energy[r + x] + b; }
}
/** The picture after a number of steps. */
export function after(rgba: Uint8ClampedArray, order: Uint16Array, w: number, h: number, steps: number) {
  const nw = w - steps, out = new Uint8ClampedArray(nw * h * 4), from = new Uint32Array(rgba.buffer, rgba.byteOffset, w * h), to = new Uint32Array(out.buffer);
  for (let i = 0, j = 0; i < w * h; i++) if (order[i] >= steps) to[j++] = from[i];
  return out;
}
