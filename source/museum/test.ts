// Run with: node museum/test.ts
import assert from "node:assert/strict";
import { FIRST, letIn, placesLeft, report, sellItem, sellTicket, stockLeft, toCSV, type Desk } from "./src/data.ts";
let d: Desk = FIRST, t;
[d, t] = sellTicket(d, "cairo", "  salma   NAGUIB ", "Student", "2026-12-25");
assert.equal(t.id, 1007); assert.equal(t.visitor, 1); assert.equal(d.visitors.length, 5); assert.equal(t.price, 100);
[d, t] = sellTicket(d, "aswan", "New Person", "Guided tour", "2026-12-25"); assert.equal(t.visitor, 6); assert.equal(d.visitors.length, 6);
while (placesLeft(d, "aswan")) [d] = sellTicket(d, "aswan", "New Person", "Adult", "2026-12-25");
assert.throws(() => sellTicket(d, "aswan", "Late Person", "Adult", "2026-12-25"), /sold out/); assert.throws(() => sellTicket(d, "cairo", " ", "Adult", ""), /name/);
let ok, say; [d, say, ok] = letIn(d, 1002); assert(ok); [d, say, ok] = letIn(d, 1002); assert(!ok && /already/.test(say)); [, , ok] = letIn(d, 9999); assert(!ok);
assert.equal(stockLeft(d, "hippo"), 6); assert.throws(() => sellItem(d, "hippo", "A B", 7), /Only 6/); d = sellItem(d, "hippo", "A B", 6); assert.throws(() => sellItem(d, "hippo", "A B", 1), /sold out/);
const r = report(d); assert.equal(r.total, d.tickets.reduce((n, t) => n + t.price, 0) + d.sales.reduce((n, s) => n + s.count * s.price, 0));
assert.equal(toCSV([{ a: 'x, "y"', b: 2 }]), 'a,b\r\n"x, ""y""",2'); assert.equal(FIRST.tickets.length, 6);
console.log("Museum rules: all checks passed");
