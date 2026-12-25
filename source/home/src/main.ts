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
/** Projects open inside this page: the picture grows into the real thing. On phones, and with Ctrl or a middle click, the link opens as usual. */
const stage = $<HTMLDialogElement>("#stage"), frame = $("#frame"), full = $<HTMLAnchorElement>("#full"); let shot: HTMLElement | null = null;
const change = (from: HTMLElement | null, to: HTMLElement | null, act: () => void) => {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return act();
  if (from) from.style.viewTransitionName = "project";
  document.startViewTransition(() => { if (from) from.style.viewTransitionName = ""; act(); if (to) to.style.viewTransitionName = "project"; }).finished.finally(() => { if (to) to.style.viewTransitionName = ""; });
};
const shut = () => { if (stage.open) change(frame, shot, () => { stage.close(); }); };
document.addEventListener("click", e => {
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("article a[href*='demos/']"); if (!a || a.href.endsWith(".md") || a.host !== location.host || e.ctrlKey || e.metaKey || e.shiftKey || innerWidth < 760) return;
  e.preventDefault(); const card = a.closest("article")!, page = document.createElement("iframe"); shot = card.querySelector<HTMLElement>(".shot"); $("#st").textContent = page.title = card.querySelector("h3")!.textContent!; full.href = page.src = a.href; page.allow = "camera; microphone; fullscreen; clipboard-write";
  // "All projects" inside a project comes back here instead of loading this page twice.
  page.onload = () => { try { if (!page.contentWindow!.location.pathname.includes("/demos/")) shut(); else { page.contentWindow!.addEventListener("keydown", k => { if (k.key === "Escape" && !k.defaultPrevented) shut(); }); page.focus(); } } catch { /* Another site. */ } };
  frame.style.backgroundImage = `url("${card.querySelector("img")!.src}")`; frame.replaceChildren(page); change(shot, frame, () => { stage.showModal(); history.pushState({ project: true }, ""); });
});
$("#close").onclick = shut; stage.oncancel = e => { e.preventDefault(); shut(); };
stage.onclose = () => { frame.replaceChildren(); if (history.state?.project) history.back(); };
addEventListener("popstate", () => { if (stage.open) { shut(); } });
