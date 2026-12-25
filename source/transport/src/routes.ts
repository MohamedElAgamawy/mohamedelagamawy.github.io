// Finds trips by metro and bus. No page code here, so it can be tested on its own.
import { SERVICES, STATIONS } from "./network.js";
import { AREAS, km } from "../../shared/areas.ts";

export type Stop = { id: string; name: string; lat: number; lng: number };
export type Service = { id: string; kind: "metro" | "bus"; name: string; color: string; stops: string[] };
export type Place = { name: string; lat: number; lng: number };
export type Leg = { kind: "walk" | "metro" | "bus"; name: string; color: string; from: string; to: string; minutes: number; wait: number; km: number; stops: string[]; points: [number, number][]; towards?: string };
export type Trip = { legs: Leg[]; minutes: number; fare: number; walk: number; changes: number };
export type Prefer = "minutes" | "fare" | "walk" | "changes";

export const STOPS: Record<string, Stop> = Object.fromEntries(Object.entries(STATIONS).map(([id, [name, , lng, lat]]) => [id, { id, name, lat, lng }]));
const bus = (id: string, name: string, lat: number, lng: number) => { STOPS["b-" + id] = { id: "b-" + id, name, lat, lng }; };
bus("airport", "Cairo Airport", 30.1127, 31.3997); bus("korba", "Korba", 30.088, 31.3246); bus("asu", "Ain Shams University", 30.0771, 31.2859); bus("abbassia", "Abbassia Square", 30.0721, 31.2836); bus("ramses", "Ramses Square", 30.0626, 31.2469); bus("tahrir", "Tahrir Square", 30.0444, 31.2357);
bus("auc", "AUC New Cairo", 30.0187, 31.5003); bus("90", "90th Street", 30.0287, 31.4631); bus("festival", "Cairo Festival City", 30.0296, 31.408); bus("akkad", "Abbas El-Akkad", 30.0626, 31.3374); bus("rehab", "Rehab City", 30.059, 31.49);
bus("pyramids", "The Pyramids", 29.9792, 31.1342); bus("haram", "Haram Street", 29.9965, 31.15); bus("giza", "Giza Square", 30.011, 31.208); bus("dokki", "Dokki Square", 30.0382, 31.2118); bus("hosary", "Hosary Square, 6th of October", 29.9722, 30.9438); bus("zayed", "Sheikh Zayed", 30.028, 31.015); bus("gameat", "Gameat El-Dowal Street", 30.054, 31.201); bus("agouza", "Agouza", 30.057, 31.212);
bus("degla", "Degla, Maadi", 29.9602, 31.27); bus("citadel", "The Citadel", 30.0299, 31.2611); bus("khan", "Khan El-Khalili", 30.0477, 31.2623); bus("mokattam", "Mokattam", 30.0106, 31.3009); bus("zamalek", "Zamalek", 30.0609, 31.2197); bus("imbaba", "Imbaba", 30.0758, 31.2076); bus("shams", "Ain Shams", 30.1311, 31.319);

const METRO = { 1: "#1f6fd6", 2: "#d3263a", 3: "#16894f" } as const;
/** The metro lines are real. The bus lines are samples, made for this demo. */
export const LINES: Service[] = [
  ...SERVICES.map(s => ({ id: s.id, kind: "metro" as const, name: `Line ${s.line}`, color: METRO[s.line], stops: s.stops })),
  ...([["A1", "airport korba asu abbassia ramses tahrir"], ["A2", "auc 90 festival akkad abbassia ramses"], ["B1", "pyramids haram giza dokki tahrir"], ["B2", "hosary zayed gameat agouza tahrir"], ["C1", "degla citadel khan ramses"], ["C2", "mokattam citadel khan abbassia"], ["D1", "zamalek agouza gameat imbaba"], ["D2", "rehab akkad korba shams"], ["D3", "degla mokattam festival 90 rehab"]] as const)
    .map(([id, stops]) => ({ id, kind: "bus" as const, name: `Bus ${id}`, color: "#b45309", stops: stops.split(" ").map(s => "b-" + s) })),
];
const line = Object.fromEntries(LINES.map(l => [l.id, l])), serving: Record<string, Service[]> = {};
for (const l of LINES) for (const s of l.stops) (serving[s] ??= []).push(l);

const WALK = 13, FAR = 0.9; // minutes for a kilometre on foot; longest walk between two stops, in km
const apart = (a: Place, b: Place) => km(a.lat, a.lng, b.lat, b.lng);
const ride = (l: Service, a: string, b: string) => { const d = apart(STOPS[a], STOPS[b]); return l.kind === "metro" ? d * 1.15 * 1.7 + 0.6 : d * 1.35 * 2.9 + 1; };
const WAIT = { metro: 4, bus: 9 };
/** Sample prices: the metro by number of stops, the bus by the ride. */
export const metroFare = (stops: number) => (stops <= 9 ? 10 : stops <= 16 ? 12 : stops <= 23 ? 15 : 20);
const busFare = (l: Service) => (l.id === "A1" || l.id === "A2" || l.id === "B2" || l.id === "D3" ? 25 : 15);

const near: Record<string, [string, number][]> = {};
{ const all = Object.values(STOPS); for (const a of all) near[a.id] = all.filter(b => b !== a).map(b => [b.id, apart(a, b) * 1.25] as [string, number]).filter(([, d]) => d <= FAR); }
const reach = (p: Place, use: Set<string>) => { const all = [...use].map(id => [id, apart(p, STOPS[id]) * 1.25] as [string, number]).sort((a, b) => a[1] - b[1]); return all.filter(([, d], i) => i < 1 || d < 1.6).slice(0, 8); };

type Step = { stop: string; on: string; cost: number; prev?: string; walk?: number; board?: boolean };
const WEIGHT: Record<Prefer, { min: number; fare: number; walk: number; board: number }> = { minutes: { min: 1, fare: 0, walk: 0, board: 0.01 }, fare: { min: 0.12, fare: 1, walk: 1, board: 0.01 }, walk: { min: 0.3, fare: 0, walk: 70, board: 0.01 }, changes: { min: 0.4, fare: 0, walk: 4, board: 60 } };

function best(from: Place, to: Place, kinds: Set<Service["kind"]>, prefer: Prefer): Trip | null {
  const w = WEIGHT[prefer], use = new Set(Object.keys(STOPS).filter(id => serving[id]?.some(l => kinds.has(l.kind))));
  const steps = new Map<string, Step>(), open = new Set<string>(), done = new Set<string>(), end = new Map(reach(to, use));
  const put = (s: Step) => { const k = s.stop + "|" + s.on; if (!done.has(k) && s.cost < (steps.get(k)?.cost ?? Infinity)) { steps.set(k, s); open.add(k); } };
  for (const [stop, d] of reach(from, use)) put({ stop, on: "", cost: d * WALK * w.min + d * w.walk, walk: d });
  let last: { cost: number; key: string } | null = null;
  // Dijkstra. A state is a stop plus the line you're on. "" is the street and "in" is inside the metro.
  while (open.size) {
    let key = ""; for (const k of open) if (!key || steps.get(k)!.cost < steps.get(key)!.cost) key = k;
    open.delete(key); done.add(key); const now = steps.get(key)!;
    if (last && now.cost >= last.cost) break;
    const go = (s: Omit<Step, "prev" | "cost">, add: number) => put({ ...s, cost: now.cost + add, prev: key });
    if (now.on === "" || now.on === "in") {
      if (now.prev && end.has(now.stop)) { const d = end.get(now.stop)!, c = now.cost + d * WALK * w.min + d * w.walk; if (!last || c < last.cost) last = { cost: c, key }; }
      for (const l of serving[now.stop] ?? []) if (kinds.has(l.kind)) go({ stop: now.stop, on: l.id, board: true }, WAIT[l.kind] * w.min + w.board + (l.kind === "bus" ? busFare(l) : now.on === "in" ? 0 : 9) * w.fare);
      for (const [stop, d] of near[now.stop]) if (use.has(stop)) go({ stop, on: "", walk: d }, d * WALK * w.min + d * w.walk);
    } else {
      const l = line[now.on], i = l.stops.indexOf(now.stop);
      for (const stop of [l.stops[i - 1], l.stops[i + 1]]) if (stop) go({ stop, on: l.id }, ride(l, now.stop, stop) * w.min + (l.kind === "metro" ? 0.35 * w.fare : 0));
      go({ stop: now.stop, on: l.kind === "metro" ? "in" : "" }, 0);
    }
  }
  if (!last) return null;
  const path: Step[] = []; for (let k: string | undefined = last.key; k; k = steps.get(k)!.prev) path.unshift(steps.get(k)!);
  return describe(path, from, to, end.get(path.at(-1)!.stop)!);
}

function describe(path: Step[], from: Place, to: Place, lastWalk: number): Trip {
  const legs: Leg[] = [], at = (p: Place): [number, number] => [p.lat, p.lng];
  const walk = (a: Place, b: Place, d: number) => {
    const p = legs.at(-1);
    if (p?.kind === "walk") Object.assign(p, { to: b.name, km: p.km + d, minutes: p.minutes + d * WALK, points: [...p.points, at(b)] });
    else legs.push({ kind: "walk", name: "Walk", color: "#5b6475", from: a.name, to: b.name, km: d, minutes: d * WALK, wait: 0, stops: [], points: [at(a), at(b)] });
  };
  path.forEach((s, i) => {
    const here = STOPS[s.stop], prev = path[i - 1];
    if (s.walk !== undefined) return walk(prev ? STOPS[prev.stop] : from, here, s.walk);
    if (s.board) { const l = line[s.on]; legs.push({ kind: l.kind, name: l.name, color: l.color, from: here.name, to: here.name, km: 0, minutes: 0, wait: WAIT[l.kind], stops: [here.name], points: [at(here)] }); return; }
    if (s.on && s.on !== "in") {
      const leg = legs.at(-1)!, l = line[s.on];
      leg.minutes += ride(l, prev.stop, s.stop); leg.km += apart(STOPS[prev.stop], here); leg.to = here.name; leg.stops.push(here.name); leg.points.push(at(here));
      // Line 3 splits, so name both ends when either train will do.
      const trains = LINES.filter(x => x.name === l.name && x.stops.includes(prev.stop) && x.stops.includes(s.stop));
      const ends = trains.map(x => STOPS[x.stops.indexOf(s.stop) > x.stops.indexOf(prev.stop) ? x.stops.at(-1)! : x.stops[0]].name);
      leg.towards = [...new Set(ends)].join(" or ");
    }
  });
  walk(STOPS[path.at(-1)!.stop], to, lastWalk);
  let fare = 0, inside = 0;
  legs.forEach((l, i) => {
    if (l.kind === "bus") fare += busFare(LINES.find(x => x.name === l.name)!);
    if (l.kind === "metro") { inside += l.stops.length - 1; if (legs[i + 1]?.kind !== "metro") { fare += metroFare(inside); inside = 0; } }
  });
  const kept = legs.filter(l => l.kind !== "walk" || l.km > 0.03);
  return { legs: kept, minutes: kept.reduce((n, l) => n + l.minutes + l.wait, 0), fare, walk: kept.reduce((n, l) => n + (l.kind === "walk" ? l.km : 0), 0), changes: Math.max(0, kept.filter(l => l.kind !== "walk").length - 1) };
}

/** Up to five different trips, the best for "prefer" first. */
export function findTrips(from: Place, to: Place, kinds: Service["kind"][], prefer: Prefer): Trip[] {
  const found = new Map<string, Trip>(), sets = [new Set(kinds), ...kinds.map(k => new Set([k]))];
  for (const set of sets) for (const p of Object.keys(WEIGHT) as Prefer[]) {
    const t = best(from, to, set, p); if (!t || t.legs.every(l => l.kind === "walk")) continue;
    const key = t.legs.map(l => l.name + (l.kind === "walk" ? "" : l.from + l.to)).join(">");
    if (!found.has(key)) found.set(key, t);
  }
  // Close enough to walk straight there.
  const d = apart(from, to) * 1.25;
  if (d <= 2) found.set("walk", { legs: [{ kind: "walk", name: "Walk", color: "#5b6475", from: from.name, to: to.name, km: d, minutes: Math.max(1, d * WALK), wait: 0, stops: [], points: [[from.lat, from.lng], [to.lat, to.lng]] }], minutes: Math.max(1, d * WALK), fare: 0, walk: d, changes: 0 });
  const all = [...found.values()], short = all.filter(t => t.walk <= 2.5), list = (short.length ? short : all).sort((a, b) => Math.round(a[prefer] * 10) - Math.round(b[prefer] * 10) || a.minutes - b.minutes), quickest = Math.min(...list.map(t => t.minutes));
  return list.filter((t, i) => i === 0 || t.minutes < quickest * 2.2 + 15).slice(0, 5);
}
export const PLACES: Place[] = [...new Map([...AREAS.map(([name, lat, lng]) => ({ name, lat, lng })), ...Object.values(STOPS)].reverse().map(p => [p.name, { name: p.name, lat: p.lat, lng: p.lng }])).values()].sort((a, b) => a.name.localeCompare(b.name));
