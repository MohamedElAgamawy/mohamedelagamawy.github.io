import "@fontsource-variable/alexandria";
import "@fontsource-variable/figtree";
import "./home.css";
import { PROJECTS } from "./projects";
import { WORDS } from "./words";
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!, root = document.documentElement, keep = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* The choice just isn't remembered. */ } };
let ar = false; const say = (k: string) => WORDS[k][ar ? 1 : 0];
function speak(on: boolean) {
  ar = on; root.lang = on ? "ar" : "en"; root.dir = on ? "rtl" : "ltr"; document.title = say("title"); document.querySelectorAll<HTMLElement>("[data-t]").forEach(e => { e.textContent = say(e.dataset.t!); });
  for (const e of document.querySelectorAll<HTMLElement>("[data-p]")) { const [id, what] = e.dataset.p!.split("."), p = PROJECTS.find(p => p.id === id)!; e.textContent = what === "name" ? (on ? p.ar : p.name) : what === "about" ? (on ? p.arAbout : p.about) : what === "go" ? (on ? p.arGo : p.go) : p.codeName?.[on ? 1 : 0] ?? say("src"); }

}
$("#lang").onclick = () => { speak(!ar); keep("lang", ar ? "ar" : "en"); };
let first: string | null = null; try { first = localStorage.getItem("lang"); } catch { /* Private window. */ } speak(location.hash === "#ar" || first === "ar");
/** Marks the part of the page you're reading in the menu. */
const links = [...document.querySelectorAll<HTMLAnchorElement>("nav a")];
const seen = new IntersectionObserver(all => all.forEach(e => { if (e.isIntersecting) links.forEach(a => { if (a.hash === `#${e.target.id}`) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); }), { rootMargin: "-30% 0px -60%" });
document.querySelectorAll("main section[id]").forEach(s => seen.observe(s));
