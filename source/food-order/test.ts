// Run with: node food-order/test.ts
import assert from "node:assert/strict"; import { FREE, MENU, bill, change, compare } from "./src/rules.ts";
const cart = (...names: string[]) => names.reduce((c, n) => { assert.ok(MENU.some(d => d.name === n), n); return change(c, n, 1); }, {} as Record<string, number>);
assert.equal(MENU.length, 19); assert.equal(new Set(MENU.map(d => d.name)).size, 19);
const guest = bill(cart("Red Bull", "Mini Hawawshi", "Pizza", "Ice Cream"), false); assert.deepEqual([guest.total, guest.discount, guest.toPay, guest.free.length], [198, 39.6, 158.4, 0]);
const member = bill(cart("Pepsi", "Shrimp Konafa", "Chicken Piccata", "Oreo Madness"), true); assert.deepEqual([member.total, member.toPay, member.free], [243, 243, FREE]); assert.equal(member.kcal, 150 + 206 + 389 + 520 + 128 + 312 + 411);
assert.deepEqual(bill({}, true), { total: 0, discount: 0, toPay: 0, free: [], kcal: 0 }); assert.deepEqual(change(cart("Fries"), "Fries", -1), {}); assert.deepEqual(change({}, "Fries", -1), {}); assert.equal(change({ Fries: 99 }, "Fries", 1).Fries, 99);
const start = cart("Pizza"), more = change(start, "Pizza", 1); assert.equal(start.Pizza, 1, "the first order isn't changed"); assert.equal(bill(more, false).total, 170);
for (const d of MENU) for (let n = 1; n < 100; n += 7) { const c = { [d.name]: n }, g = bill(c, false), m = bill(c, true), x = compare(c); assert.ok(Math.abs(g.toPay * 1.25 - m.toPay) < 0.02); assert.equal(Math.round(g.toPay * 100) / 100, g.toPay); assert.equal(x.best, n * d.price > 335 ? "guest" : n * d.price < 335 ? "member" : "same"); }
console.log("Catering order: all checks passed.");
