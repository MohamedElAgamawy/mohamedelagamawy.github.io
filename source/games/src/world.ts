// Draws the game in 3D with Three.js. It only shows what road-rules.ts says; it never decides anything.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { PADS, ROAD, left, type Game, type Happened, type Lane } from "./road-rules";

type Look = { sky: string; sun: string; power: number; from: [number, number, number]; high: string; low: string; fill: number; deep: string; light: string; foam: string; grass: string; night: boolean };
const LOOKS: Look[] = [
  { sky: "#a7e0f7", sun: "#fff0cf", power: 2.5, from: [-5, 11, 5], high: "#eefaff", low: "#86b866", fill: 1.15, deep: "#1489c9", light: "#3db6e8", foam: "#b9eeff", grass: "#57b83a", night: false },
  { sky: "#ffbf9a", sun: "#ff9650", power: 3, from: [-9, 6, 2], high: "#ffd9d0", low: "#6d6a78", fill: 0.95, deep: "#5a5fae", light: "#b9739f", foam: "#ffd9ae", grass: "#8fae45", night: false },
  { sky: "#0f1836", sun: "#a9beff", power: 1.5, from: [5, 11, 3], high: "#5a72c9", low: "#15233a", fill: 1.05, deep: "#0a2250", light: "#1a4a92", foam: "#6fb2ff", grass: "#2f6b45", night: true },
];
const mats = new Map<string, THREE.MeshStandardMaterial>();
const paint = (c: string, glow = 0) => { const k = c + glow; let m = mats.get(k); if (!m) mats.set(k, (m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.72, emissive: glow ? c : "#000", emissiveIntensity: glow }))); return m; };
const put = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => { o.position.set(x, y, z); return o; };
const solid = (g: THREE.BufferGeometry, c: string, glow = 0) => { const m = new THREE.Mesh(g, paint(c, glow)); m.castShadow = m.receiveShadow = true; return m; };
const box = (w: number, h: number, d: number, c: string, r = 0.06, glow = 0) => solid(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), c, glow), ball = (r: number, c: string, glow = 0) => solid(new THREE.SphereGeometry(r, 20, 14), c, glow);
const group = (...o: THREE.Object3D[]) => { const g = new THREE.Group(); if (o.length) g.add(...o); return g; };

function makeFrog() {
  const body = put(box(0.6, 0.36, 0.66, "#4fd13c", 0.16), 0, 0.3, 0), belly = put(box(0.5, 0.16, 0.6, "#d5f7a4", 0.08), 0, 0.15, -0.02), all = group(body, belly), legs: THREE.Object3D[] = [];
  for (const s of [-1, 1]) { all.add(put(ball(0.135, "#4fd13c"), s * 0.18, 0.53, -0.17), put(ball(0.1, "#ffffff"), s * 0.18, 0.56, -0.235), put(ball(0.052, "#10231a"), s * 0.18, 0.575, -0.315)); const back = put(box(0.2, 0.17, 0.36, "#35a82a", 0.08), s * 0.36, 0.12, 0.2), front = put(box(0.15, 0.12, 0.24, "#35a82a", 0.06), s * 0.33, 0.08, -0.25); legs.push(back, front); all.add(back, front); }
  all.add(put(box(0.24, 0.025, 0.02, "#1c6b18", 0.01), 0, 0.3, -0.335)); return { all, legs };
}
const PAINTS = ["#ff4d42", "#ffc21a", "#ffffff", "#ff7ab8", "#38c9b0"];
function makeCar(truck: boolean, color: string, night: boolean) {
  const long = truck ? 1.9 : 0.94, car = group(), glass = "#26384d";
  if (truck) car.add(put(box(1.28, 0.78, 0.74, "#f4f6fb", 0.07), -0.27, 0.6, 0), put(box(1.28, 0.1, 0.75, color, 0.03), -0.27, 0.5, 0), put(box(0.5, 0.6, 0.7, color, 0.12), 0.67, 0.48, 0), put(box(0.1, 0.25, 0.56, glass, 0.04), 0.89, 0.6, 0));
  else car.add(put(box(long, 0.3, 0.64, color, 0.12), 0, 0.3, 0), put(box(0.5, 0.27, 0.54, glass, 0.1), -0.05, 0.52, 0), put(box(0.38, 0.05, 0.5, color, 0.02), -0.06, 0.66, 0));
  for (const x of truck ? [-0.66, -0.1, 0.62] : [-0.27, 0.27]) for (const z of [-0.32, 0.32]) { const w = solid(new THREE.CylinderGeometry(0.135, 0.135, 0.1, 18), "#1b1f27"); w.rotation.x = Math.PI / 2; const cap = solid(new THREE.CylinderGeometry(0.06, 0.06, 0.11, 12), "#cfd6e0"); cap.rotation.x = Math.PI / 2; car.add(put(w, x, 0.14, z), put(cap, x, 0.14, z)); }
  for (const z of [-0.21, 0.21]) { car.add(put(box(0.05, 0.09, 0.13, "#fff3b8", 0.02, night ? 2.6 : 0.35), long / 2, 0.31, z), put(box(0.05, 0.08, 0.12, "#ff2f2f", 0.02, night ? 1.6 : 0.2), -long / 2, 0.31, z)); if (night) { const cone = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1.7, 20, 1, true), new THREE.MeshBasicMaterial({ color: "#ffeaa0", transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); cone.rotation.z = Math.PI / 2; car.add(put(cone, long / 2 + 0.86, 0.27, z)); } }
  return car;
}
function makeLog(n: number) {
  const g = group(), bark = solid(new THREE.CylinderGeometry(0.34, 0.34, n - 0.14, 14), "#8d5a33"); bark.rotation.z = Math.PI / 2; g.add(bark);
  for (const s of [-1, 1]) { const end = solid(new THREE.CylinderGeometry(0.28, 0.28, 0.03, 18), "#e5b884"), ring = solid(new THREE.CylinderGeometry(0.15, 0.15, 0.035, 14), "#c98f59"); end.rotation.z = ring.rotation.z = Math.PI / 2; g.add(put(end, s * (n / 2 - 0.065), 0, 0), put(ring, s * (n / 2 - 0.06), 0, 0)); }
  for (let i = 0; i < n; i++) g.add(put(box(0.5, 0.03, 0.06, "#6f4323", 0.01), i - n / 2 + 0.55, 0.325, ((i * 7) % 3) * 0.1 - 0.1)); if (n > 3) { const twig = solid(new THREE.CylinderGeometry(0.06, 0.08, 0.34, 8), "#8d5a33"); twig.rotation.z = -0.5; g.add(put(twig, 1, 0.42, 0.05), put(ball(0.12, "#6cc644"), 1.1, 0.6, 0.05)); } return g;
}
function makeTurtles(n: number) { const g = group(); for (let i = 0; i < n; i++) { const t = group(), shell = ball(0.37, "#2f9e74"); shell.scale.set(1, 0.62, 0.92); const top = ball(0.24, "#6fd6a4"); top.scale.y = 0.6; t.add(put(shell, 0, 0.02, 0), put(top, 0, 0.12, 0), put(ball(0.13, "#a8e6a0"), 0.44, 0.06, 0), put(ball(0.03, "#10231a"), 0.53, 0.1, 0.07), put(ball(0.03, "#10231a"), 0.53, 0.1, -0.07)); for (const x of [-0.22, 0.24]) for (const z of [-0.34, 0.34]) { const f = box(0.24, 0.07, 0.17, "#a8e6a0", 0.03); f.name = "fin"; t.add(put(f, x, -0.03, z)); } t.position.x = i - (n - 1) / 2; g.add(t); } return g; }
function makeTree(s: number, night: boolean) { const c = night ? ["#1f5a45", "#2a7355"] : ["#3f9e4d", "#5abb52"], a = solid(new THREE.IcosahedronGeometry(0.62, 1), c[0]), b = solid(new THREE.IcosahedronGeometry(0.43, 1), c[1]); const g = group(put(solid(new THREE.CylinderGeometry(0.1, 0.14, 0.6, 8), "#8a5a3b"), 0, 0.3, 0), put(a, 0, 0.95, 0), put(b, 0.1, 1.5, 0.06)); g.scale.setScalar(s); return g; }
const WATER = { vertex: "varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}", fragment: `uniform float t;uniform vec3 deep,light,foam;varying vec2 p;
vec2 h(vec2 c){return fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*43758.5453);}
float cells(vec2 x){vec2 n=floor(x),f=fract(x);float a=9.,b=9.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 g=vec2(float(i),float(j)),o=.5+.42*sin(t*.9+6.283*h(n+g)),r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
void main(){float c=cells(p*vec2(.55,.95)+vec2(t*.1,sin(t*.3)*.1)),d=cells(p*vec2(1.1,1.7)-vec2(t*.07,0.)),line=(1.-smoothstep(0.,.07,c))*.5+(1.-smoothstep(0.,.05,d))*.22,soft=1.-smoothstep(0.,.8,c);float bank=smoothstep(.16,0.,abs(p.y+.62+.05*sin(p.x*3.+t*1.6)));vec3 k=mix(deep,light,soft*.75);k=mix(k,foam,line*.42+bank*.6);gl_FragColor=vec4(k,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` };
type Bit = { mesh: THREE.Mesh; v: THREE.Vector3; life: number };

export class World {
  private r: THREE.WebGLRenderer; private scene = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(36, 1, 0.1, 90); private sun = new THREE.DirectionalLight(); private stage = new THREE.Group(); private movers: { lane: number; i: number; o: THREE.Object3D }[] = []; private frog = makeFrog(); private homes: THREE.Object3D[] = []; private bits: Bit[] = [];
  private water = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, deep: { value: new THREE.Color() }, light: { value: new THREE.Color() }, foam: { value: new THREE.Color() } }, vertexShader: WATER.vertex, fragmentShader: WATER.fragment });
  private level = 0; private from = new THREE.Vector3(); private hopAt = 1; private dead: { type: Happened["type"]; at: THREE.Vector3; t: number } | null = null; private eye = new THREE.Vector3(0, 0, 4); private shake = 0; private dist = 13; private calm = matchMedia("(prefers-reduced-motion: reduce)").matches; private box: HTMLElement; private watch: ResizeObserver;
  constructor(canvas: HTMLCanvasElement, holder: HTMLElement) {
    this.box = holder; this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); this.r.toneMapping = THREE.NeutralToneMapping; this.r.toneMappingExposure = 0.95; this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap;
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.radius = 3; this.sun.shadow.normalBias = 0.03; Object.assign(this.sun.shadow.camera, { left: -13, right: 13, top: 12, bottom: -12, near: 1, far: 40 }); this.scene.add(this.sun, this.sun.target, this.stage, this.frog.all);
    this.watch = new ResizeObserver(() => this.size()); this.watch.observe(holder); this.size();
  }
  private size() { const w = Math.max(1, this.box.clientWidth), h = Math.max(1, this.box.clientHeight); this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.dist = Math.max(12.5, Math.min(24, 5.4 / (Math.tan((36 * Math.PI) / 360) * this.cam.aspect))); }
  /** True while a lost frog is still being shown. */
  get busy() { return !!this.dead; }
  private build(g: Game) {
    const k = LOOKS[Math.min(g.level, LOOKS.length) - 1]; this.level = g.level; this.stage.traverse(o => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); this.stage.clear(); this.movers = []; this.homes = [];
    this.scene.background = new THREE.Color(k.sky); this.scene.fog = new THREE.Fog(k.sky, 19, 34); this.sun.color.set(k.sun); this.sun.intensity = k.power; this.stage.add(new THREE.HemisphereLight(k.high, k.low, k.fill)); for (const n of ["deep", "light", "foam"] as const) this.water.uniforms[n].value.set(k[n]); this.sun.userData.from = k.from;
    const flat = (d: number, z: number, c: string, y: number, h = 0.5) => { const m = solid(new THREE.BoxGeometry(44, h, d), c); m.castShadow = false; this.stage.add(put(m, 0, y - h / 2, z)); }, river = new THREE.Mesh(new THREE.PlaneGeometry(44, 6.4), this.water); river.rotation.x = -Math.PI / 2; this.stage.add(put(river, 0, -0.16, -3.3));
    flat(9, -10.99, k.grass, 0.1); flat(1, 0, k.grass, 0); flat(8.5, 8.75, k.grass, 0); flat(4, 2.5, k.night ? "#262c3a" : "#4a505c", -0.02); for (const z of [0.52, 4.48]) flat(0.12, z, k.night ? "#6d7690" : "#d9dde3", 0.02, 0.3);
    for (const r of ROAD.slice(1)) for (let x = -20; x < 21; x += 1.7) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.02, 0.06), paint("#f4f4ea", k.night ? 0.12 : 0)); d.receiveShadow = true; this.stage.add(put(d, x, -0.015, r - 6.5)); }
    // Banks at both sides hide where cars and logs come from.
    for (const s of [-1, 1]) { const b = solid(new THREE.BoxGeometry(12, 1.5, 11.2), k.grass); this.stage.add(put(b, s * 14.4, 0.6, -0.9)); for (const l of g.lanes) this.stage.add(put(box(0.1, 1.02, 0.86, "#1a2230", 0.04), s * 8.38, 0.42, l.row - 6)); for (let i = 0; i < 9; i++) this.stage.add(put(makeTree(0.75 + ((i * 5) % 4) * 0.16, k.night), s * (9.4 + ((i * 7) % 5) * 0.75), 1.35, i * 1.25 - 5.8)); }
    for (let i = 0; i < 15; i++) this.stage.add(put(makeTree(0.9 + ((i * 3) % 4) * 0.17, k.night), i * 1.5 - 10.5 + ((i * 7) % 3) * 0.2, 0.1, -7.6 - ((i * 5) % 3) * 0.8)); for (let i = 0; i < 22; i++) { const x = ((i * 4.7) % 17) - 8.3, z = i % 3 ? 5.75 + ((i * 1.3) % 2.4) : (i % 2 ? 0.34 : -0.34); this.stage.add(put(box(0.05, 0.13, 0.05, k.night ? "#3f8259" : "#5aa838", 0.01), x, 0.05, z)); if (i % 4 === 0) this.stage.add(put(ball(0.06, ["#ffffff", "#ffd23e", "#ff8fc0"][i % 3], k.night ? 0.3 : 0), x + 0.2, 0.09, z)); }
    PADS.forEach((p, i) => { const pad = solid(new THREE.CylinderGeometry(0.52, 0.52, 0.07, 28, 1, false, 0.3, Math.PI * 2 - 0.6), k.night ? "#2f9a5a" : "#46b84a"); pad.castShadow = false; const f = group(...[0, 1, 2, 3, 4].map(n => { const q = ball(0.09, "#ff9ccb"); q.scale.set(1, 0.7, 1.5); return put(q, Math.sin(n * 1.257) * 0.09, 0, Math.cos(n * 1.257) * 0.09); }), put(ball(0.05, "#ffe066"), 0, 0.05, 0)); this.stage.add(put(pad, p - 6, -0.09, -6), put(f, p - 6 + 0.36, -0.02, -6.26)); const h = makeFrog().all; h.scale.setScalar(0.85); h.rotation.y = Math.PI; h.visible = g.homes[i]; this.homes.push(h); this.stage.add(put(h, p - 6, -0.05, -6)); });
    g.lanes.forEach((l, n) => l.at.forEach((_, i) => { const o = l.kind === "log" ? makeLog(l.length) : l.kind === "turtle" ? makeTurtles(l.length) : makeCar(l.kind === "truck", l.kind === "truck" ? ["#3f6bff", "#16a37b", "#ff7a2f"][i % 3] : PAINTS[(l.row + i * 2) % 5], k.night); if (l.speed < 0) o.rotation.y = Math.PI; this.stage.add(o); this.movers.push({ lane: n, i, o }); }));
  }
  private burst(at: THREE.Vector3, colors: string[], n: number, up: number) { for (let i = 0; i < n; i++) { const m = solid(new THREE.BoxGeometry(0.11, 0.11, 0.11), colors[i % colors.length], 0.15), a = Math.random() * 6.283, s = 0.8 + Math.random() * 2.2; m.position.copy(at); this.scene.add(m); this.bits.push({ mesh: m, v: new THREE.Vector3(Math.cos(a) * s, up * (0.6 + Math.random() * 0.7), Math.sin(a) * s), life: 0.95 }); } }
  private spot(x: number, y: number, l?: Lane) { return new THREE.Vector3(x - 6, !l ? 0 : l.kind === "log" ? 0.17 : l.kind === "turtle" ? 0.12 : 0, y - 6); }
  react(e: Happened) {
    const at = this.spot(e.x, e.y); if (e.type === "hop") { this.from.copy(this.frog.all.position); this.hopAt = 0; } else if (e.type === "home") { this.burst(at.setY(0.5), ["#ffd23e", "#ff7ab8", "#7ee05a", "#6fc3ff"], 26, 4.4); this.hopAt = 1; }
    else if (e.type === "crash" || e.type === "splash" || e.type === "time") { this.dead = { type: e.type, at: at.clone(), t: 0 }; if (e.type === "crash") { this.shake = this.calm ? 0 : 0.42; this.burst(at.setY(0.4), ["#4fd13c", "#ffffff", "#ffd23e"], 16, 3.2); } if (e.type === "splash") this.burst(at.setY(0), ["#dff6ff", "#8fd8f7", "#ffffff"], 24, 4.6); }
    else if (e.type === "won") for (const p of PADS) this.burst(new THREE.Vector3(p - 6, 0.6, -6), ["#ffd23e", "#ff7ab8", "#7ee05a", "#6fc3ff"], 14, 5.4);
  }
  draw(g: Game, dir: number, dt: number, t: number) {
    if (this.level !== g.level || this.movers.length !== g.lanes.reduce((n, l) => n + l.at.length, 0)) this.build(g); this.water.uniforms.t.value = t;
    for (const { lane, i, o } of this.movers) { const l = g.lanes[lane], wave = Math.sin(t * 1.8 + i * 2 + lane) * 0.035; o.position.set(left(l, i) + l.length / 2 - 6.5, l.kind === "log" ? -0.16 + wave : l.kind === "turtle" ? -0.1 + wave : 0, l.row - 6); if (l.kind === "log") o.rotation.x = wave * 1.5; else if (l.kind === "turtle") o.traverse(f => { if (f.name === "fin") f.rotation.y = Math.sin(t * 5 + f.position.x * 6) * 0.45; }); else o.position.y = Math.abs(Math.sin(t * 9 + i)) * 0.012; } this.homes.forEach((h, i) => { h.visible = g.homes[i]; h.position.y = -0.05 + Math.sin(t * 2.4 + i) * 0.02; });
    const f = this.frog.all, to = this.spot(g.frog.x, g.frog.y, g.lanes.find(l => l.row === g.frog.y)); f.scale.setScalar(1); f.visible = g.state !== "over";
    if (this.dead) { const d = this.dead; d.t += dt; f.visible = true; f.position.copy(d.at); if (d.type === "crash") { f.scale.set(1.35, 0.12, 1.35); } else if (d.type === "splash") { f.position.y -= d.t * 1.6; f.rotation.y += dt * 7; } else f.scale.setScalar(Math.max(0.01, 1 - d.t * 1.7)); if (d.t > 0.62) { this.dead = null; this.hopAt = 1; } }
    else if (this.hopAt < 1) { this.hopAt = Math.min(1, this.hopAt + dt / 0.13); const k = this.hopAt, e = k * k * (3 - 2 * k); f.position.lerpVectors(this.from, to, e); f.position.y += Math.sin(Math.PI * k) * 0.55; const s = Math.sin(Math.PI * k) * 0.22; f.scale.set(1 - s * 0.5, 1 - s * 0.2, 1 + s); } else { f.position.copy(to); const b = Math.sin(t * 4) * 0.025; f.scale.set(1 - b * 0.4, 1 + b, 1 - b * 0.4); }
    if (!this.dead || this.dead.type !== "splash") { let turn = -dir - f.rotation.y; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); f.rotation.y += turn * Math.min(1, dt * 22); } const reach = this.hopAt < 1 ? Math.sin(Math.PI * this.hopAt) : 0; this.frog.legs.forEach((l, i) => { l.position.z = i % 2 ? -0.25 - reach * 0.12 : 0.2 + reach * 0.2; });
    this.bits = this.bits.filter(b => { b.life -= dt; b.v.y -= 11 * dt; b.mesh.position.addScaledVector(b.v, dt); b.mesh.rotation.x += dt * 7; b.mesh.rotation.y += dt * 5; b.mesh.scale.setScalar(Math.max(0.01, Math.min(1, b.life * 2))); if (b.life > 0) return true; this.scene.remove(b.mesh); b.mesh.geometry.dispose(); return false; });
    if (this.scene.fog instanceof THREE.Fog) { this.scene.fog.near = this.dist + 7; this.scene.fog.far = this.dist + 24; }
    // Follow the frog, but never past the ends of the board. The top needs room for the score.
    const rows = (this.dist * Math.tan((36 * Math.PI) / 360)) / 0.8, lo = rows - 7.6, hi = 7.2 - rows, see = new THREE.Vector3(f.position.x * 0.42, 0, lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, f.position.z - 1))); this.eye.lerp(see, 1 - Math.exp(-dt * 5)); this.shake = Math.max(0, this.shake - dt); const q = this.shake * 0.4, jx = Math.sin(t * 91) * q, jy = Math.cos(t * 77) * q;
    this.cam.position.set(this.eye.x + jx, this.dist * 0.8 + jy, this.eye.z + this.dist * 0.6); this.cam.lookAt(this.eye.x + jx, 0, this.eye.z); const [a, b, c] = this.sun.userData.from ?? [0, 10, 0]; this.sun.position.set(a * 1.4, b * 1.4, c * 1.4 - 1); this.sun.target.position.set(0, 0, -1); this.r.render(this.scene, this.cam);
  }
  stop() { this.watch.disconnect(); this.stage.traverse(o => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); this.r.dispose(); }
}
