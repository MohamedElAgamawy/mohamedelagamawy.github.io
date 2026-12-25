import { useEffect, useMemo, useState } from "react";
import { AllProjects, Icon, useStored } from "../../shared/ui";
import { CityMap } from "./CityMap";
import { morph } from "../../shared/morph";
import { PLACES, findTrips, type Leg, type Place, type Prefer, type Trip } from "./routes";

const find = (name: string) => PLACES.find(p => p.name.toLowerCase() === name.trim().toLowerCase());
const mins = (n: number) => { const m = Math.round(n); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ""}`.trim(); };
const clock = (from: Date, add: number) => new Date(from.getTime() + add * 60000).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
const SORTS: [Prefer, string][] = [["minutes", "Fastest"], ["fare", "Cheapest"], ["walk", "Least walking"], ["changes", "Fewest changes"]];

function Field({ label, letter, place, onPlace }: { label: string; letter: string; place: Place | null; onPlace: (p: Place | null) => void }) {
  const [text, setText] = useState(place?.name ?? ""); useEffect(() => setText(place?.name ?? ""), [place]);
  return <label className="field"><b className={letter === "A" ? "a" : "b"}>{letter}</b><span>{label}</span><input list="places" value={text} placeholder="Station, area or landmark" autoComplete="off" onFocus={e => e.target.select()} onChange={e => { setText(e.target.value); const p = find(e.target.value); if (p) onPlace(p); }} onBlur={() => { if (!find(text)) setText(place?.name ?? ""); }} /></label>;
}
const Strip = ({ trip }: { trip: Trip }) => <span className="strip" aria-hidden="true">{trip.legs.map((l, i) => <i key={i} className={l.kind} style={{ flexGrow: Math.max(l.minutes + l.wait, 4), "--c": l.color } as React.CSSProperties}>{l.kind === "walk" ? "" : l.name.replace("Line ", "M").replace("Bus ", "")}</i>)}</span>;
const Ride = ({ l }: { l: Leg }) => <li className={l.kind} style={{ "--c": l.color } as React.CSSProperties}>
  {l.kind === "walk" ? <><b>Walk to {l.to}</b><span>{mins(l.minutes)}, {l.km < 1 ? `${Math.round((l.km * 1000) / 50) * 50 || 50} m` : `${l.km.toFixed(1)} km`}</span></>
    : <><b><em>{l.name}</em> from {l.from}</b><span>Towards {l.towards}. Get off at {l.to}.</span><details><summary>{l.stops.length - 1} {l.stops.length === 2 ? "stop" : "stops"}, {mins(l.minutes)}, and about {l.wait} min of waiting</summary><ol>{l.stops.map(s => <li key={s}>{s}</li>)}</ol></details></>}</li>;

export function App() {
  const [from, setFrom] = useStored<Place | null>("trip-from", find("Maadi") ?? null), [to, setTo] = useStored<Place | null>("trip-to", find("Khan El-Khalili") ?? null);
  const [metro, setMetro] = useState(true), [bus, setBus] = useState(true), [prefer, setPrefer] = useState<Prefer>("minutes"), [chosen, setChosen] = useState(0), [next, setNext] = useState<"A" | "B">("A");
  const trips = useMemo(() => (from && to && from.name !== to.name ? findTrips(from, to, [...(metro ? ["metro" as const] : []), ...(bus ? ["bus" as const] : [])], prefer) : []), [from, to, metro, bus, prefer]);
  useEffect(() => setChosen(0), [trips]);
  const now = useMemo(() => new Date(), [trips]), trip = trips[chosen] ?? null;
  const pick = (p: Place) => { if (next === "A") { setFrom(p); setNext("B"); } else { setTo(p); setNext("A"); } };
  return (
    <div className="page">
      <main>
        <header><AllProjects /><h1>Get across Cairo</h1></header>
        <form onSubmit={e => e.preventDefault()}>
          <div className="ends"><Field label="From" letter="A" place={from} onPlace={setFrom} /><Field label="To" letter="B" place={to} onPlace={setTo} />
            <button type="button" className="swap" aria-label="Swap the two places" onClick={() => { setFrom(to); setTo(from); }}><Icon name="swap" /></button></div>
          <datalist id="places">{PLACES.map(p => <option key={p.name} value={p.name} />)}</datalist>
          <p className="tip">Or click the map to set place {next}.</p>
          <div className="use" role="group" aria-label="Travel by"><button type="button" aria-pressed={metro} onClick={() => { if (metro && !bus) setBus(true); setMetro(!metro); }}>Metro</button><button type="button" aria-pressed={bus} onClick={() => { if (bus && !metro) setMetro(true); setBus(!bus); }}>Bus</button>
            <label>Show first<select value={prefer} onChange={e => setPrefer(e.target.value as Prefer)}>{SORTS.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label></div>
        </form>
        <section aria-label="Trips" aria-live="polite">
          {!trips.length && <p className="none">{from && to && from.name === to.name ? "Those are the same place. Choose two different ones." : from && to ? "No trip found that way. Try adding the metro or the bus back." : "Choose where you’re starting and where you’re going."}</p>}
          {trips.map((t, i) => <article key={i} style={{ viewTransitionName: `trip-${i}` }} className={i === chosen ? "trip on" : "trip"}>
            <button type="button" aria-expanded={i === chosen} onClick={() => morph(() => setChosen(i))}><strong>{mins(t.minutes)}</strong><span className="when">{clock(now, 0)} to {clock(now, t.minutes)}</span><Strip trip={t} /><span className="facts"><span>{t.fare ? `EGP ${t.fare}` : "Free"}</span><span>{t.walk < 0.05 ? "No walking" : `${t.walk.toFixed(1)} km on foot`}</span><span>{t.changes === 0 ? "No changes" : t.changes === 1 ? "1 change" : `${t.changes} changes`}</span></span></button>
            {i === chosen && <ol className="legs">{t.legs.map((l, j) => <Ride key={j} l={l} />)}</ol>}</article>)}
        </section>
        <footer>Metro lines and stations are real. Bus lines, times and prices are samples, so don’t plan a real trip with them. Stations: Wikipedia and Wikidata.</footer>
      </main>
      <CityMap from={from} to={to} trip={trip} onPick={pick} />
    </div>
  );
}
