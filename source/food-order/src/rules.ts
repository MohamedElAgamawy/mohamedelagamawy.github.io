// The same menu and rules as the Java version, so both give the same total.
export type Dish = { name: string; group: Group; price: number; kcal: number };
export type Group = "Appetizers" | "Main dishes" | "Desserts" | "Drinks";
export type Cart = Record<string, number>;
export const GROUPS: Group[] = ["Appetizers", "Main dishes", "Desserts", "Drinks"];
const rows: [Group, [string, number, number][]][] = [
  ["Appetizers", [["Fries", 20, 312], ["Onion Rings", 27, 411], ["Mini Hawawshi", 58, 399], ["Shrimp Konafa", 79, 206]]],
  ["Main dishes", [["Grilled Chicken", 80, 226], ["Beef Burger", 60, 295], ["Chicken Piccata", 90, 389], ["Meat Lasagna", 70, 135], ["Pizza", 85, 266]]],
  ["Desserts", [["Cheesecake", 52, 321], ["Om Ali", 30, 317], ["Brownies", 58, 466], ["Ice Cream", 25, 207], ["Oreo Madness", 64, 520]]],
  ["Drinks", [["Pepsi", 10, 150], ["Mango juice", 20, 128], ["Red Bull", 30, 45], ["Coffee", 12, 0], ["Water", 7, 0]]],
];
export const MENU: Dish[] = rows.flatMap(([group, l]) => l.map(([name, price, kcal]) => ({ name, group, price, kcal })));
export const FREE = ["Mango juice", "Fries", "Onion Rings"];
export const MOST = 99;
const dish = (name: string) => MENU.find(d => d.name === name)!;
const clean = (n: number) => Math.round(n * 100) / 100;

/** Guests get 20% off. Members pay the full price and get three free items. */
export function bill(cart: Cart, member: boolean) {
  const total = MENU.reduce((n, d) => n + d.price * (cart[d.name] ?? 0), 0), discount = member ? 0 : clean(total * 0.2), free = member && total ? FREE : [];
  return { total, discount, toPay: clean(total - discount), free, kcal: MENU.reduce((n, d) => n + d.kcal * (cart[d.name] ?? 0), 0) + free.reduce((n, f) => n + dish(f).kcal, 0) };
}
/** Which is worth more for this order: the guest discount or the member's free items? */
export function compare(cart: Cart) { const saved = bill(cart, false).discount, gifts = FREE.reduce((n, f) => n + dish(f).price, 0); return { saved, gifts, best: saved === gifts ? "same" : saved > gifts ? "guest" : "member" } as const; }
export const change = (cart: Cart, name: string, by: number): Cart => { const n = Math.min(MOST, Math.max(0, (cart[name] ?? 0) + by)), next = { ...cart, [name]: n }; if (!n) delete next[name]; return next; };
