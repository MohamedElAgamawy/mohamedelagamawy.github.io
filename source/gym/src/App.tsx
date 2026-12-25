import { Component, Suspense, lazy, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { AllProjects, Icon, Sheet, money, useStored } from "../../shared/ui";
import { DAYS, FIRST, ban, book, findMember, free, join, nice, perMonth, planOf, removeClass, saveClass, today, type Gym, type GymClass, type Plan } from "./data";

import { morph } from "../../shared/morph";

const Barbell = lazy(() => import("./Barbell"));
/** Shows the flat bar if 3D graphics are turned off. */
class Try extends Component<{ or: ReactNode; children: ReactNode }, { bad: boolean }> { state = { bad: false }; static getDerivedStateFromError() { return { bad: true }; } render() { return this.state.bad ? this.props.or : this.props.children; } }
type Act = (f: (g: Gym) => Gym, ok: string) => string;
const field = (e: FormEvent<HTMLFormElement>, n: string) => String(new FormData(e.currentTarget).get(n) ?? "");
const PAGES = { "": "Home", join: "Join", classes: "Classes", staff: "Staff" } as const;

/** The plan is shown as plates on a bar: the longer the plan, the heavier the bar. */
function Bar({ plans, chosen }: { plans: Plan[]; chosen: string }) {
  const on = plans.slice(0, plans.findIndex(p => p.id === chosen) + 1).reverse();
  const side = (flip: boolean) => <span className={flip ? "plates left" : "plates"}>{on.map(p => <i key={p.id} style={{ height: `${p.size * 100}%`, background: p.plate }} />)}</span>;
  return <div className="bar" aria-hidden="true"><b />{side(true)}<b className="grip" />{side(false)}<b /></div>;
}
const Home = ({ g }: { g: Gym }) => <>
  <section className="hero"><div><h1>Go hard or go home</h1><p>Free weights, cardio and classes in El-Qobba, Cairo. Open every day from 6 in the morning to midnight.</p><a className="main" href="#join">Join from {money(Math.min(...g.plans.map(perMonth)))} a month</a></div><img src="./img/room.webp" alt="A bright training room with a loaded rack and exercise bikes" /></section>
  <section className="why"><h2>Reasons to start today</h2><ul>{[["Coaches who watch your form", "There’s always someone on the floor to check your lifts."], ["No waiting for a rack", "Six racks and a full run of plates, so you can stick to your plan."], ["Classes are included", "Boxing, cardio and mobility come with every membership."]].map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ul></section>
  <section className="photos">{[["plate", "A barbell with one plate on a wooden floor"], ["coach", "A coach helping an older member with dumbbells"], ["rope", "A member training with straps"], ["studio", "A member holding dumbbells in the studio"]].map(([f, a]) => <img key={f} src={`./img/${f}.webp`} alt={a} loading="lazy" />)}</section>
  <section className="visit"><h2>Come and see it</h2><p>El-Qobba Bridge, Al Waili, Cairo.<br />Every day, 6:00 to 24:00.</p><a className="line" href="https://www.openstreetmap.org/search?query=Kobri%20El-Qobba%2C%20Cairo">Open the map</a></section></>;

function Join({ g, act }: { g: Gym; act: Act }) {
  const [plan, setPlan] = useState("m3"), [say, setSay] = useState(""), [card, setCard] = useState<string | null>(null), p = planOf(g, plan)!, month = g.plans[0], saved = month.price * p.months - p.price, who = card ? findMember(g, card) : undefined;
  return <section className="join"><h1>Load the bar</h1><p>The longer you stay, the less each month costs. Drag the bar to look around.</p><Try or={<Bar plans={g.plans} chosen={plan} />}><Suspense fallback={<div className="bar3d" />}><Barbell plans={g.plans} chosen={plan} /></Suspense></Try>
    <form onSubmit={e => { e.preventDefault(); const name = field(e, "name"), problem = act(x => join(x, name, plan, today())[0], ""); setSay(problem); if (!problem) { setCard(name); e.currentTarget.reset(); } }}>
      <fieldset><legend className="hide">Plan</legend>{g.plans.map(x => <label key={x.id}><input type="radio" name="plan" checked={plan === x.id} onChange={() => setPlan(x.id)} /><i style={{ background: x.plate }} /><b>{x.name}</b><span>{money(x.price)}</span><small>{money(perMonth(x))} a month</small></label>)}</fieldset>
      <div className="pay"><label>Your name<input name="name" autoComplete="off" /></label><label>How will you pay?<select name="pay" defaultValue="cash"><option value="cash">Cash at the desk</option><option value="card">Card at the desk</option></select></label><button className="main">Join for {p.name}, {money(p.price)}</button></div>
      <p className="note" role="status">{say || (saved > 0 ? `You save ${money(saved)} compared with paying monthly.` : "Already a member? Use the same name and we’ll add the time to your membership.")}</p></form>
    {who && <Sheet title={`Welcome, ${who.name.split(" ")[0]}`} onClose={() => setCard(null)}><p className="ends">Your membership is active until <b>{nice(who.until)}</b>.</p><p>Pay at the desk on your first visit. Your member number is {who.id}.</p><a className="main" href="#classes" onClick={() => setCard(null)}>Book a class</a></Sheet>}</section>;
}
function Classes({ g, act }: { g: Gym; act: Act }) {
  const [name, setName] = useStored("gym-me", ""), [say, setSay] = useState<[number, string, boolean] | null>(null), me = findMember(g, name);
  return <section><h1>This week’s classes</h1><label className="me">Book as<input value={name} list="members" autoComplete="off" placeholder="Your name, or try Seif Galal" onChange={e => setName(e.target.value)} /></label><datalist id="members">{g.members.filter(m => !m.banned).map(m => <option key={m.id} value={m.name} />)}</datalist>
    <div className="week">{DAYS.map((d, i) => { const list = g.classes.filter(c => c.day === i).sort((a, b) => a.time.localeCompare(b.time)); return <section key={d}><h2>{d}</h2>{list.length ? list.map(c => { const n = free(g, c.id), mine = me && g.bookings.some(b => b.member === me.id && b.cls === c.id);
      return <article key={c.id} className={mine ? "mine" : ""}><time>{c.time}</time><div><b>{c.name}</b><span>With {c.coach}. {n > 0 ? `${n} ${n === 1 ? "place" : "places"} left` : "Full"}.</span>{say?.[0] === c.id && <em role="status" className={say[2] ? "ok" : ""}>{say[1]}</em>}</div>
        {mine ? <button type="button" className="line" onClick={() => { act(x => ({ ...x, bookings: x.bookings.filter(b => !(b.member === me!.id && b.cls === c.id)) }), ""); setSay([c.id, "Booking cancelled.", true]); }}>Cancel</button> : <button type="button" className="book" disabled={n < 1} onClick={() => { const p = act(x => book(x, name, c.id, today()), ""); setSay([c.id, p || "You’re in. See you there.", !p]); }}>Book</button>}</article>; }) : <p className="soft">Open gym, no classes.</p>}</section>; })}</div></section>;
}
function Staff({ g, act }: { g: Gym; act: Act }) {
  const [edit, setEdit] = useState<Partial<GymClass> | null>(null), [say, setSay] = useState(""), [q, setQ] = useState(""), now = today(), people = g.members.filter(m => m.name.toLowerCase().includes(q.trim().toLowerCase()));
  return <section className="staff"><h1>Staff</h1><p className="soft">In a real gym this page would need a staff login. It’s open here so you can try it.</p>
    <h2>Members</h2><label className="me">Find a member<input type="search" value={q} onChange={e => setQ(e.target.value)} /></label>
    <table><thead><tr><th>Name</th><th>Plan</th><th>Until</th><th>Status</th><th><span className="hide">Block</span></th></tr></thead><tbody>{people.map(m => <tr key={m.id}><th scope="row">{m.name}</th><td data-label="Plan">{planOf(g, m.plan)?.name}</td><td data-label="Until">{nice(m.until)}</td><td data-label="Status" className={m.banned || m.until < now ? "bad" : "ok"}>{m.banned ? "Blocked" : m.until < now ? "Ended" : "Active"}</td><td><button type="button" className="line" aria-label={`${m.banned ? "Unblock" : "Block"} ${m.name}`} onClick={() => act(x => ban(x, m.id), "")}>{m.banned ? "Unblock" : "Block"}</button></td></tr>)}</tbody></table>
    <div className="top"><h2>Classes</h2><button type="button" className="book" onClick={() => { setSay(""); setEdit({ day: 0, time: "18:00", places: 10 }); }}><Icon name="plus" />Add a class</button></div>
    <table><thead><tr><th>Class</th><th>Coach</th><th>When</th><th>Booked</th><th><span className="hide">Change</span></th></tr></thead><tbody>{[...g.classes].sort((a, b) => a.day - b.day || a.time.localeCompare(b.time)).map(c => <tr key={c.id}><th scope="row">{c.name}</th><td data-label="Coach">{c.coach}</td><td data-label="When">{DAYS[c.day]}, {c.time}</td><td data-label="Booked">{c.places - free(g, c.id)} of {c.places}</td><td className="two"><button type="button" className="line" aria-label={`Edit ${c.name}, ${DAYS[c.day]}`} onClick={() => { setSay(""); setEdit(c); }}>Edit</button><button type="button" className="line" aria-label={`Remove ${c.name}, ${DAYS[c.day]}`} onClick={() => act(x => removeClass(x, c.id), `${c.name} on ${DAYS[c.day]} removed.`)}>Remove</button></td></tr>)}</tbody></table>
    <h2>Prices</h2><div className="prices">{g.plans.map(p => <label key={p.id}>{p.name}<input type="number" min="1" step="50" value={p.price || ""} onChange={e => act(x => ({ ...x, plans: x.plans.map(o => (o.id === p.id ? { ...o, price: Math.max(0, Math.round(+e.target.value)) } : o)) }), "")} /></label>)}</div>
    {edit && <Sheet title={edit.id ? "Edit class" : "Add a class"} onClose={() => setEdit(null)}><form className="edit" onSubmit={e => { e.preventDefault(); const v = (n: string) => field(e, n), p = act(x => saveClass(x, { id: edit.id, name: v("name"), coach: v("coach"), day: +v("day"), time: v("time"), places: +v("places") }), "Class saved."); setSay(p); if (!p) setEdit(null); }}>
      <label>Class<input name="name" defaultValue={edit.name} /></label><label>Coach<input name="coach" defaultValue={edit.coach} /></label><label>Day<select name="day" defaultValue={edit.day}>{DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}</select></label><label>Time<input name="time" type="time" defaultValue={edit.time} /></label><label>Places<input name="places" type="number" min="1" defaultValue={edit.places} /></label><p role="alert" className="bad">{say}</p><button className="main">Save class</button></form></Sheet>}</section>;
}
export function App() {
  const [g, setG] = useStored<Gym>("fcis-gym", FIRST), at = () => (location.hash.slice(1) in PAGES ? location.hash.slice(1) : "") as keyof typeof PAGES, [page, setPage] = useState(at), [say, setSay] = useState("");
  useEffect(() => { const go = () => morph(() => { setPage(at()); scrollTo(0, 0); }); addEventListener("hashchange", go); return () => removeEventListener("hashchange", go); }, []);
  useEffect(() => { if (!say) return; const t = setTimeout(() => setSay(""), 3000); return () => clearTimeout(t); }, [say]);
  const act: Act = (f, ok) => { try { setG(f(g)); if (ok) setSay(ok); return ""; } catch (e) { return (e as Error).message; } };
  return <><header className="head"><a className="brand" href="#">FCIS Gym</a><nav aria-label="Pages">{(Object.keys(PAGES) as (keyof typeof PAGES)[]).map(k => <a key={k} href={`#${k}`} aria-current={page === k ? "page" : undefined}>{PAGES[k]}</a>)}</nav><AllProjects /></header>
    <main>{page === "" ? <Home g={g} /> : page === "join" ? <Join g={g} act={act} /> : page === "classes" ? <Classes g={g} act={act} /> : <Staff g={g} act={act} />}</main>
    <footer><p>A demo gym. Members and coaches are made up, no payment is taken, and everything stays in this browser. Photos: StockSnap and Openverse (CC0).</p><button type="button" className="line" onClick={() => { setG(FIRST); setSay("Sample data is back."); }}>Start again with the sample data</button></footer><p className={say ? "toast on" : "toast"} role="status">{say}</p></>;
}
