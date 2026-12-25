// Run with: node transport/test.ts
import assert from "node:assert/strict";
import { PLACES, STOPS, findTrips, metroFare, type Prefer } from "./src/routes.ts";
let trips = 0; const at = (n: string) => PLACES.find(p => p.name === n)!, prefs: Prefer[] = ["minutes", "fare", "walk", "changes"];
for (const s of Object.values(STOPS)) assert(s.lat > 29.7 && s.lat < 30.3 && s.lng > 30.8 && s.lng < 31.6, s.name);
const some = PLACES.filter((_, i) => i % 4 === 0);
for (const a of some) for (const b of some) {
  if (a === b) continue;
  const list = findTrips(a, b, ["metro", "bus"], "minutes"); assert(list.length, `${a.name} to ${b.name}`);
  for (const t of list) {
    trips++; assert(t.minutes > 0 && t.walk >= 0); assert(t.fare >= 10 || (t.fare === 0 && t.legs.every(l => l.kind === "walk")));
    assert(Math.abs(t.legs.reduce((n, l) => n + l.minutes + l.wait, 0) - t.minutes) < 1e-9);
    t.legs.forEach((l, i) => { if (i) { const p = t.legs[i - 1].points.at(-1)!, q = l.points[0]; assert(Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.001, `gap in ${a.name} to ${b.name}`); } if (l.kind !== "walk") { assert(l.stops.length > 1); assert(l.towards); } });
  }
  for (const p of prefs) { const best = findTrips(a, b, ["metro", "bus"], p); assert(best.every(t => Math.round(t[p] * 10) >= Math.round(best[0][p] * 10))); }
}
assert(findTrips(at("Helwan"), at("El-Marg"), ["metro"], "minutes")[0].legs.filter(l => l.kind === "metro").length === 1);
assert(findTrips(at("The Pyramids"), at("Khan El-Khalili"), ["bus"], "minutes").every(t => t.legs.every(l => l.kind !== "metro")));
assert.deepEqual([1, 9, 10, 16, 17, 23, 24].map(metroFare), [10, 10, 12, 12, 15, 15, 20]);
console.log(`${trips} trips checked, all correct`);
