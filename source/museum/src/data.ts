export type MuseumEvent = { id: string; city: string; name: string; about: string; image: string; start: number; days: number; places: number };
export type Kind = "Student" | "Adult" | "Guided tour";
export type Ticket = { id: number; event: string; visitor: number; kind: Kind; price: number; sold: string; used: boolean };
export type Visitor = { id: number; name: string; phone: string; city: string };
export type Item = { id: string; name: string; category: "Jewellery" | "Figures"; price: number; stock: number };
export type Sale = { id: number; item: string; visitor: number; count: number; price: number };
export type Desk = { visitors: Visitor[]; tickets: Ticket[]; sales: Sale[] };

export const PRICES: Record<Kind, number> = { Student: 100, Adult: 200, "Guided tour": 300 };
/** start is in days from today, so the programme never goes out of date. */
export const EVENTS: MuseumEvent[] = [
  { id: "cairo", city: "Cairo", name: "The boy king", about: "Tutankhamun’s short reign, told through portraits made while he was alive.", image: "tut", start: -6, days: 40, places: 60 },
  { id: "alexandria", city: "Alexandria", name: "Sphinxes of Amenhotep II", about: "Small sphinxes carved for a king who liked to be seen as a lion.", image: "sphinx", start: -2, days: 30, places: 40 },
  { id: "mansoura", city: "Mansoura", name: "The chair of Thutmose IV", about: "Carved panels from a throne, and what each scene was meant to say.", image: "shrine", start: 5, days: 21, places: 30 },
  { id: "suez", city: "Suez", name: "Ramesses II in stone", about: "Stelae and building stones from the busiest builder of them all.", image: "ramesses", start: 12, days: 28, places: 45 },
  { id: "sinai", city: "Sinai", name: "Hatshepsut returns", about: "The queen who ruled as king, and the statues that were put back together.", image: "hatshepsut", start: 20, days: 24, places: 35 },
  { id: "aswan", city: "Aswan", name: "Kings of the pyramids", about: "Khufu’s family and the men who built for them, up to Menkaure.", image: "throne", start: 34, days: 30, places: 6 },
];
export const ITEMS: Item[] = [
  { id: "collar", name: "Beaded necklace", category: "Jewellery", price: 850, stock: 6 }, { id: "ring", name: "Signet ring", category: "Jewellery", price: 420, stock: 10 }, { id: "earring", name: "Hoop earring", category: "Jewellery", price: 380, stock: 12 },
  { id: "hippo", name: "Blue hippo", category: "Figures", price: 560, stock: 8 }, { id: "shabti", name: "Blue shabti", category: "Figures", price: 640, stock: 5 },
];
const v = (id: number, name: string, phone: string, city: string): Visitor => ({ id, name, phone, city });
const t = (id: number, event: string, visitor: number, kind: Kind, used = false): Ticket => ({ id, event, visitor, kind, price: PRICES[kind], sold: "2026-12-20", used });
/** Made-up people, so there is something to look at on the first visit. */
export const FIRST: Desk = {
  visitors: [v(1, "Salma Naguib", "0100 000 0001", "Cairo"), v(2, "Tarek Wahba", "0100 000 0002", "Giza"), v(3, "Mona Iskander", "0100 000 0003", "Alexandria"), v(4, "Hany Rizk", "0100 000 0004", "Mansoura"), v(5, "Dina Lotfy", "0100 000 0005", "Suez")],
  tickets: [t(1001, "cairo", 1, "Adult", true), t(1002, "cairo", 2, "Guided tour"), t(1003, "alexandria", 3, "Student", true), t(1004, "aswan", 4, "Adult"), t(1005, "aswan", 5, "Adult"), t(1006, "suez", 2, "Student")],
  sales: [{ id: 1, item: "ring", visitor: 1, count: 1, price: 420 }, { id: 2, item: "hippo", visitor: 3, count: 2, price: 560 }],
};
export const eventOf = (id: string) => EVENTS.find(e => e.id === id)!;
export const itemOf = (id: string) => ITEMS.find(i => i.id === id)!;
export const placesLeft = (d: Desk, event: string) => eventOf(event).places - d.tickets.filter(t => t.event === event).length;
export const stockLeft = (d: Desk, item: string) => itemOf(item).stock - d.sales.filter(s => s.item === item).reduce((n, s) => n + s.count, 0);
const next = (ids: number[], first: number) => Math.max(first - 1, ...ids) + 1;
const same = (a: string, b: string) => a.trim().toLowerCase().replace(/\s+/g, " ") === b.trim().toLowerCase().replace(/\s+/g, " ");

/** Finds the visitor by name, or adds them. */
function visitor(d: Desk, name: string): [Desk, number] {
  const clean = name.trim().replace(/\s+/g, " "); if (clean.length < 2) throw new Error("Type the visitor’s name first.");
  const known = d.visitors.find(x => same(x.name, clean)); if (known) return [d, known.id];
  const id = next(d.visitors.map(x => x.id), 1); return [{ ...d, visitors: [...d.visitors, { id, name: clean, phone: "", city: "" }] }, id];
}
export function sellTicket(d: Desk, event: string, name: string, kind: Kind, today: string): [Desk, Ticket] {
  if (placesLeft(d, event) < 1) throw new Error(`${eventOf(event).name} is sold out. Choose another event.`);
  const [desk, who] = visitor(d, name), ticket: Ticket = { id: next(d.tickets.map(x => x.id), 1001), event, visitor: who, kind, price: PRICES[kind], sold: today, used: false };
  return [{ ...desk, tickets: [...desk.tickets, ticket] }, ticket];
}
export function sellItem(d: Desk, item: string, name: string, count: number): Desk {
  const have = stockLeft(d, item); if (!Number.isInteger(count) || count < 1) throw new Error("Choose at least one.");
  if (count > have) throw new Error(have ? `Only ${have} left in stock.` : "That one is sold out.");
  const [desk, who] = visitor(d, name); return { ...desk, sales: [...desk.sales, { id: next(d.sales.map(s => s.id), 1), item, visitor: who, count, price: itemOf(item).price }] };
}
export function letIn(d: Desk, id: number): [Desk, string, boolean] {
  const t = d.tickets.find(x => x.id === id); if (!t) return [d, `There’s no ticket ${id}. Check the number and try again.`, false];
  const who = d.visitors.find(x => x.id === t.visitor)?.name ?? "This visitor";
  if (t.used) return [d, `Ticket ${id} has already been used by ${who}.`, false];
  return [{ ...d, tickets: d.tickets.map(x => (x.id === id ? { ...x, used: true } : x)) }, `${who} can go in to ${eventOf(t.event).name}.`, true];
}
export const report = (d: Desk) => {
  const events = EVENTS.map(e => { const list = d.tickets.filter(t => t.event === e.id); return { name: e.name, city: e.city, tickets: list.length, visited: list.filter(t => t.used).length, places: e.places, money: list.reduce((n, t) => n + t.price, 0) }; });
  const items = ITEMS.map(i => { const list = d.sales.filter(s => s.item === i.id); return { name: i.name, category: i.category, sold: list.reduce((n, s) => n + s.count, 0), left: stockLeft(d, i.id), money: list.reduce((n, s) => n + s.count * s.price, 0) }; });
  return { events, items, total: [...events, ...items].reduce((n, r) => n + r.money, 0) };
};
export const toCSV = (rows: Record<string, string | number>[]) => [Object.keys(rows[0]), ...rows.map(r => Object.values(r))].map(r => r.map(c => (/[",\n]/.test(String(c)) ? `"${String(c).replaceAll('"', '""')}"` : c)).join(",")).join("\r\n");
