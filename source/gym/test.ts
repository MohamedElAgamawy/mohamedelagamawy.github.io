// Run with: node gym/test.ts
import assert from "node:assert/strict";
import { start, addMonths, ban, book, free, join, perMonth, planOf, removeClass, saveClass, type Gym } from "./src/data.ts";
assert.deepEqual([addMonths("2027-01-31", 1), addMonths("2028-01-31", 1), addMonths("2026-12-25", 1), addMonths("2026-12-25", 12), addMonths("2026-11-30", 3)], ["2027-02-28", "2028-02-29", "2027-01-25", "2027-12-25", "2027-02-28"]);
const T = "2026-12-25", FIRST = start(T); let g: Gym = FIRST, m;
[g, m] = join(g, " New   Member ", "m3", T); assert.equal(m.name, "New Member"); assert.equal(m.until, "2027-03-25"); assert.equal(g.members.length, 5);
[g, m] = join(g, "new member", "m1", T); assert.equal(m.until, "2027-04-25"); assert.equal(g.members.length, 5);
[g, m] = join(g, "Rana Kamel", "m1", T); assert.equal(m.until, "2027-01-25"); assert.throws(() => join(g, "Hossam Badr", "m1", T), /blocked/); assert.throws(() => join(g, "", "m1", T), /name/);
assert.throws(() => book(FIRST, "Rana Kamel", 1, T), /ended/); assert.throws(() => book(g, "Nobody", 1, T), /can’t find/); assert.throws(() => book(g, "Farida Nassar", 1, T), /already/);
g = book(g, "New Member", 6, T); assert.equal(free(g, 6), 5); g = { ...g, classes: g.classes.map(c => (c.id === 6 ? { ...c, places: 1 } : c)) }; assert.throws(() => book(g, "Farida Nassar", 6, T), /full/);
g = ban(g, 1); assert(!g.bookings.some(b => b.member === 1)); assert.throws(() => book(g, "Farida Nassar", 2, T), /blocked/); g = ban(g, 1); g = book(g, "Farida Nassar", 2, T);
g = saveClass(g, { name: "Rowing", coach: "Aya", day: 5, time: "09:00", places: 4 }); const id = g.classes.at(-1)!.id; g = book(g, "Farida Nassar", id, T); g = removeClass(g, id); assert(!g.bookings.some(b => b.cls === id)); assert.throws(() => saveClass(g, { name: "", coach: "x", day: 0, time: "09:00", places: 1 }), /name/); assert.throws(() => saveClass(g, { name: "a", coach: "x", day: 0, time: "25:00", places: 1 }), /time/);
assert.equal(perMonth(planOf(FIRST, "m12")!), 333);
console.log("Gym rules: all checks passed");
