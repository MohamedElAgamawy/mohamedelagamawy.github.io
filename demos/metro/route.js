// Finds a trip between two stations. No page code here, so it can be tested on its own.
import { SERVICES } from "./network.js";

/** Returns {legs, stops, changes}, or null when a station isn't known.
 *  prefer "stops": fewest stops, then fewest changes. "changes": the other way round. */
export function findTrip(from, to, prefer = "stops") {
  const served = SERVICES.filter(s => s.stops.includes(from));
  if (!served.length || !SERVICES.some(s => s.stops.includes(to))) return null;
  if (from === to) return { legs: [], stops: 0, changes: 0 };
  const [stopCost, changeCost] = prefer === "changes" ? [1, 1000] : [1000, 1];
  // A state is "at this station, on this service". Dijkstra over those states.
  const key = (station, service) => station + "|" + service, best = new Map(), done = new Set(), queue = [];
  const push = (station, service, cost, prev, changed) => {
    const k = key(station, service);
    if (cost < (best.get(k)?.cost ?? Infinity)) { best.set(k, { station, service, cost, prev, changed }); queue.push([cost, k]); }
  };
  served.forEach(s => push(from, s.id, 0, null, false));
  while (queue.length) {
    queue.sort((a, b) => a[0] - b[0]);
    const [, k] = queue.shift(), now = best.get(k);
    if (done.has(k)) continue;
    done.add(k);
    if (now.station === to) return describe(k, best);
    const { stops } = SERVICES.find(s => s.id === now.service), i = stops.indexOf(now.station);
    [stops[i - 1], stops[i + 1]].filter(Boolean).forEach(next => push(next, now.service, now.cost + stopCost, k, false));
    SERVICES.filter(s => s.id !== now.service && s.stops.includes(now.station)).forEach(s => push(now.station, s.id, now.cost + changeCost, k, true));
  }
  return null;
}

function describe(k, best) {
  const states = [];
  for (; k; k = best.get(k).prev) states.unshift(best.get(k));
  const legs = [];
  for (const s of states) {
    if (!legs.length || s.changed) legs.push({ service: s.service, stations: [s.station] });
    else legs.at(-1).stations.push(s.station);
  }
  for (const leg of legs) {
    const [a, b] = leg.stations;
    // Every train that covers this leg, so the page can say which direction to look for.
    const trains = SERVICES.filter(s => leg.stations.every(x => s.stops.includes(x)));
    leg.line = trains[0].line;
    leg.towards = [...new Set(trains.map(s => s.stops.indexOf(b) > s.stops.indexOf(a) ? s.stops.at(-1) : s.stops[0]))];
  }
  return { legs, stops: legs.reduce((n, l) => n + l.stations.length - 1, 0), changes: legs.length - 1 };
}
