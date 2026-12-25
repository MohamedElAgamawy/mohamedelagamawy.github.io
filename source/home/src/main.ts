import "@fontsource-variable/alexandria";
import "@fontsource-variable/instrument-sans/wdth.css";
import "./home.css";
import { CHECKS } from "./checks";
import { PROJECTS } from "./projects";
import { WORDS } from "./words";
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!, root = document.documentElement, list = $("#list"), go = $<HTMLButtonElement>("#go"), sum = $("#sum"), keep = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* The choice just isn't remembered. */ } };
let ar = false, passed: number | null = null; const say = (k: string) => WORDS[k][ar ? 1 : 0], dark = () => root.dataset.theme === "dark";
const rows = CHECKS.map(() => { const li = document.createElement("li"), m = document.createElement("span"), t = document.createElement("span"); m.className = "mark"; li.append(m, t); list.append(li); return li; });
const result = () => { if (passed === null) return; const n = CHECKS.length, all = passed === n; sum.textContent = ar ? (all ? `كل الاختبارات نجحت (${n}).` : `نجح ${passed} من ${n}.`) : all ? `All ${n} passed.` : `${passed} of ${n} passed.`; };
function speak(on: boolean) {
  ar = on; root.lang = on ? "ar" : "en"; root.dir = on ? "rtl" : "ltr"; document.title = say("title"); document.querySelectorAll<HTMLElement>("[data-t]").forEach(e => { e.textContent = say(e.dataset.t!); });
  for (const e of document.querySelectorAll<HTMLElement>("[data-p]")) { const [id, what] = e.dataset.p!.split("."), p = PROJECTS.find(p => p.id === id)!; e.textContent = what === "name" ? (on ? p.ar : p.name) : what === "about" ? (on ? p.arAbout : p.about) : what === "go" ? (on ? p.arGo : p.go) : p.codeName?.[on ? 1 : 0] ?? say("src"); }
  rows.forEach((r, i) => { r.children[1].textContent = say(`c${i}`); }); $("#theme").textContent = say(dark() ? "light" : "dark"); if (passed !== null) go.textContent = say("again"); result();
}
$("#lang").onclick = () => { speak(!ar); keep("lang", ar ? "ar" : "en"); };
$("#theme").onclick = () => { root.dataset.theme = dark() ? "light" : "dark"; keep("theme", root.dataset.theme); $("#theme").textContent = say(dark() ? "light" : "dark"); };
let first: string | null = null; try { first = localStorage.getItem("lang"); } catch { /* Private window. */ } speak(location.hash === "#ar" || first === "ar");
go.onclick = async () => {
  go.disabled = true; passed = null; sum.textContent = say("checking"); rows.forEach(r => { r.className = ""; r.querySelector("small")?.remove(); }); let ok = 0;
  for (const [i, check] of CHECKS.entries()) { rows[i].className = "run"; try { await check(); rows[i].className = "pass"; ok++; } catch (e) { rows[i].className = "fail"; const s = document.createElement("small"); s.textContent = e instanceof Error ? e.message : String(e); rows[i].append(s); } }
  passed = ok; result(); go.textContent = say("again"); go.disabled = false; go.focus({ preventScroll: true });
};
/** The newest repositories, straight from GitHub. The section stays hidden if GitHub can't be reached. */
type Repo = { name: string; html_url: string; description: string | null; language: string | null; fork: boolean; pushed_at: string };
fetch("https://api.github.com/users/MohamedElAgamawy/repos?sort=pushed&per_page=60").then(r => (r.ok ? r.json() : Promise.reject())).then((all: Repo[]) => {
  const top = all.filter(r => !r.fork && r.description && r.name.toLowerCase() !== "mohamedelagamawy").slice(0, 6); if (!top.length) return;
  $("#repos").append(...top.map(r => { const li = document.createElement("li"), a = document.createElement("a"), p = document.createElement("p"), s = document.createElement("span"); a.href = r.html_url; a.textContent = r.name; p.textContent = r.description; s.textContent = [r.language, new Date(r.pushed_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })].filter(Boolean).join(", "); li.append(a, p, s); return li; })); $("#git").hidden = false;
}).catch(() => {});
