// Writes the project cards into index.html when the site is built, so the page works before any script runs.
import { ICONS, LINKS } from "./icons.ts";
import { PROJECTS, type Project } from "./projects.ts";
import { WORDS } from "./words.ts";
/** Only a project with something more to read, such as a bug report, gets a second link. */
const extra = (p: Project) => p.codeName ? `<a class="link" href="${p.code}" data-p="${p.id}.code">${p.codeName[0]}</a>` : "";
const card = (p: Project) => `<article><a class="shot" href="demos/${p.id}/" tabindex="-1" aria-hidden="true"><img src="./img/${p.id}.webp" width="1200" height="750" alt=""${p.id === "transport" ? "" : ' loading="lazy"'}></a><div class="text"><h3>${ICONS[p.id]}<a href="demos/${p.id}/" data-p="${p.id}.name">${p.name}</a></h3>${p.id === "transport" ? `<p class="grad" data-t="grad">${WORDS.grad[0]}</p>` : ""}<p data-p="${p.id}.about">${p.about}</p><div class="acts"><a class="btn" href="demos/${p.id}/" data-p="${p.id}.go">${p.go}</a>${extra(p)}</div></div></article>`;
const of = (g: Project["group"]) => PROJECTS.filter(p => p.group === g);
export const fill = (html: string) => html.replace(/<!--i:(\w+)-->/g, (_, k) => LINKS[k]).replace("<!--main-->", () => of("main").map(card).join("")).replace("<!--uni-->", () => of("uni").map(card).join("")).replace("<!--tools-->", () => of("tools").map(card).join("")).replace(/(<(\w+)[^>]*data-t="(\w+)"[^>]*>)(<\/\2>)/g, (_, open, _t, key, close) => open + WORDS[key][0] + close);
