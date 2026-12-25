export type Plan = { id: string; name: string; months: number; price: number; plate: string; size: number };
export type GymClass = { id: number; name: string; coach: string; day: number; time: string; places: number };
export type Member = { id: number; name: string; plan: string; from: string; until: string; banned: boolean };
export type Booking = { member: number; cls: number };
export type Gym = { plans: Plan[]; classes: GymClass[]; members: Member[]; bookings: Booking[] };
export const DAYS = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"];
const c = (id: number, name: string, coach: string, day: number, time: string, places: number): GymClass => ({ id, name, coach, day, time, places });
const m = (id: number, name: string, plan: string, from: string, until: string, banned = false): Member => ({ id, name, plan, from, until, banned });
export const planOf = (g: Gym, id: string) => g.plans.find(p => p.id === id);
export const perMonth = (p: Plan) => Math.round(p.price / p.months);
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** Adds months to a date. 31 January plus one month is the last day of February, not early March. */
export function addMonths(date: string, months: number) {
  const [y, mo, d] = date.split("-").map(Number), last = new Date(y, mo - 1 + months + 1, 0).getDate(); return iso(new Date(y, mo - 1 + months, Math.min(d, last)));
}
const clean = (s: string) => s.trim().replace(/\s+/g, " "), nextId = (list: { id: number }[]) => Math.max(0, ...list.map(x => x.id)) + 1;
export const findMember = (g: Gym, name: string) => g.members.find(x => x.name.toLowerCase() === clean(name).toLowerCase());

/** Joins, or renews from the end of the current membership so no paid days are lost. */
export function join(g: Gym, name: string, plan: string, today: string): [Gym, Member] {
  const n = clean(name), p = planOf(g, plan); if (n.length < 2) throw new Error("Type your name first."); if (!p) throw new Error("Choose a plan first.");
  const old = findMember(g, n); if (old?.banned) throw new Error("This membership is blocked. Please talk to the staff.");
  const from = old && old.until > today ? old.until : today, member: Member = { id: old?.id ?? nextId(g.members), name: old?.name ?? n, plan, from: old && old.until > today ? old.from : today, until: addMonths(from, p.months), banned: false };
  return [{ ...g, members: old ? g.members.map(x => (x.id === old.id ? member : x)) : [...g.members, member] }, member];
}
export const free = (g: Gym, cls: number) => (g.classes.find(x => x.id === cls)?.places ?? 0) - g.bookings.filter(b => b.cls === cls).length;
export function book(g: Gym, name: string, cls: number, today: string): Gym {
  const who = findMember(g, name); if (!who) throw new Error(clean(name) ? `We can’t find ${clean(name)}. Join first, then book.` : "Type your name first.");
  if (who.banned) throw new Error("This membership is blocked. Please talk to the staff."); if (who.until < today) throw new Error(`Your membership ended on ${nice(who.until)}. Renew it to book classes.`);
  if (g.bookings.some(b => b.member === who.id && b.cls === cls)) throw new Error("You’re already in this class."); if (free(g, cls) < 1) throw new Error("This class is full. Try another day.");
  return { ...g, bookings: [...g.bookings, { member: who.id, cls }] };
}
export const ban = (g: Gym, id: number): Gym => ({ ...g, members: g.members.map(x => (x.id === id ? { ...x, banned: !x.banned } : x)), bookings: g.members.find(x => x.id === id)?.banned ? g.bookings : g.bookings.filter(b => b.member !== id) });
export const saveClass = (g: Gym, x: Omit<GymClass, "id"> & { id?: number }): Gym => {
  const cls = { ...x, name: clean(x.name), coach: clean(x.coach), id: x.id ?? nextId(g.classes) }; if (!cls.name || !cls.coach) throw new Error("Give the class a name and a coach."); if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(cls.time)) throw new Error("Choose a time."); if (!(cls.places >= 1)) throw new Error("A class needs at least one place.");
  return { ...g, classes: x.id ? g.classes.map(o => (o.id === x.id ? cls : o)) : [...g.classes, cls] };
};
export const removeClass = (g: Gym, id: number): Gym => ({ ...g, classes: g.classes.filter(x => x.id !== id), bookings: g.bookings.filter(b => b.cls !== id) });
export const nice = (d: string) => new Date(d + "T00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
export const today = () => iso(new Date());
/** Prices come from the original site. Members and coaches are made up. Their dates move with today, so the demo never goes stale. */
export const start = (t: string): Gym => ({
  plans: [
    { id: "m1", name: "1 month", months: 1, price: 600, plate: "#e8e8e8", size: 0.5 }, { id: "m2", name: "2 months", months: 2, price: 1200, plate: "#178a4c", size: 0.62 }, { id: "m3", name: "3 months", months: 3, price: 1800, plate: "#ffd60a", size: 0.76 },
    { id: "m6", name: "6 months", months: 6, price: 2800, plate: "#1756c9", size: 0.9 }, { id: "m12", name: "1 year", months: 12, price: 4000, plate: "#d5251d", size: 1 },
  ],
  classes: [c(1, "Barbell basics", "Aya", 0, "18:00", 8), c(2, "Morning cardio", "Sameh", 1, "07:30", 12), c(3, "Core and mobility", "Aya", 1, "19:00", 10), c(4, "Boxing", "Ziad", 2, "20:00", 10), c(5, "Morning cardio", "Sameh", 3, "07:30", 12), c(6, "Heavy day", "Ziad", 3, "18:30", 6), c(7, "Stretch and breathe", "Aya", 4, "19:00", 14), c(8, "Boxing", "Ziad", 5, "20:00", 10)],
  members: [m(1, "Farida Nassar", "m12", addMonths(t, -6), addMonths(t, 6)), m(2, "Seif Galal", "m3", addMonths(t, -1), addMonths(t, 2)), m(3, "Rana Kamel", "m1", addMonths(t, -3), addMonths(t, -2)), m(4, "Hossam Badr", "m6", addMonths(t, -3), addMonths(t, 3), true)],
  bookings: [{ member: 1, cls: 1 }, { member: 2, cls: 1 }, { member: 1, cls: 7 }, { member: 2, cls: 4 }],
});
export const FIRST = start(today());
