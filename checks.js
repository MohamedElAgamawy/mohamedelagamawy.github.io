// The checks behind the "Run the checks" button. They open the real demos and use them.
import { findTrip } from "./demos/metro/route.js";
import { bill } from "./demos/food-order/rules.js";
import { truthTable, EXAMPLES } from "./demos/logic-lab/logic.js";
const expect = (ok, why) => { if (!ok) throw new Error(why); };

async function openBooking(use) {
  const frame = Object.assign(document.createElement("iframe"), { src: "demos/bike-repair/", title: "Page under test", tabIndex: -1 });
  frame.style.cssText = "position:fixed;top:0;left:-9999px;width:1200px;height:800px";
  document.body.append(frame);
  try {
    await new Promise((ok, no) => { frame.onload = ok; setTimeout(() => no(new Error("The booking page didn't open")), 10000); });
    return use(frame.contentDocument);
  } finally { frame.remove(); }
}
function book(page, name, phone) {
  const form = page.querySelector("form");
  form.elements.name.value = name; form.elements.phone.value = phone; form.elements.day.value = form.elements.day.min;
  form.querySelector("button").click();
  return page.querySelector("#msg").textContent;
}
export const checks = [
  ["Booking form refuses a 4-digit phone number", () => openBooking(p => expect(book(p, "Mona", "1  2  3  4").includes("8 to 15 digits"), "It was accepted"))],
  ["Booking form accepts a complete request", () => openBooking(p => expect(book(p, "Mona", "+20 100 000 0000").includes("complete"), "It was refused"))],
  ["Choosing the chain shows its price", () => openBooking(p => { p.querySelector('[data-k="chain"]').click(); expect(p.querySelector("#qp").textContent === "EGP 320", "Wrong price"); })],
  ["Full adder is right for all 8 inputs", () => {
    const { parts, wires } = EXAMPLES["Full adder"], t = truthTable(parts, wires);
    expect(t.rows.length === 8, "Rows are missing");
    t.rows.forEach(r => { const sum = r.in.filter(Boolean).length, got = Object.fromEntries(t.outs.map((id, i) => [parts[id].name, r.out[i]]));
      expect(got.Sum === (sum % 2 === 1) && got.Carry === sum > 1, "Wrong answer"); });
  }],
  ["Maadi to Kit Kat needs one change", () => { const t = findTrip("maadi", "kit-kat"); expect(t.stops === 12 && t.changes === 1, "Wrong route"); }],
  ["Guest discount is worked out correctly", () => expect(bill({ "Red Bull": 1, "Mini Hawawshi": 1, Pizza: 1, "Ice Cream": 1 }, false).toPay === 158.4, "Wrong total")],
  ["Order file has all 315 rows", async () => { const r = await fetch("demos/order-cleanup/orders_raw.csv"); expect(r.ok && (await r.text()).trim().split("\n").length === 316, "Rows are missing"); }],
];
