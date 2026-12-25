// The rules of the road and river. No drawing here, so it can be tested on its own. One unit is one square.
export const COLS = 13, ROWS = 12, HOME = 0, RIVER = [1, 2, 3, 4, 5], ROAD = [7, 8, 9, 10];
export type Kind = "car" | "truck" | "log" | "turtle"; export type Lane = { row: number; kind: Kind; speed: number; length: number; at: number[] };
export type Game = { level: number; lives: number; score: number; frog: { x: number; y: number }; best: number; homes: boolean[]; lanes: Lane[]; time: number; state: "play" | "over" | "won"; flash: string; events: Happened[] };
/** What just happened, and where, so the screen can animate it and play a sound. */
export type Happened = { type: "hop" | "crash" | "splash" | "time" | "home" | "level" | "won" | "over"; x: number; y: number };
export const LEVELS = 3, TIME = 40, PADS = [1, 3.5, 6, 8.5, 11], WRAP = 24;
const lane = (row: number, kind: Kind, speed: number, length: number, count: number): Lane => ({ row, kind, speed, length, at: Array.from({ length: count }, (_, i) => (i * WRAP) / count + row * 1.7) });
export const lanes = (l: number): Lane[] => { const s = 1 + (l - 1) * 0.3, m = l > 2 ? 1 : 0; return [lane(1, "log", 1.5 * s, 3, 4), lane(2, "turtle", -1.7 * s, 3 - m, 4), lane(3, "log", 2.2 * s, 5 - m, 3), lane(4, "log", -1.3 * s, 3, 4), lane(5, "turtle", 1.6 * s, 3, 4), lane(7, "truck", -1.6 * s, 2, 3 + m), lane(8, "car", 2.8 * s, 1, 3 + m), lane(9, "car", -2 * s, 1, 4), lane(10, "car", 1.5 * s, 1, 4 + m)]; };
const start = () => ({ x: 6, y: ROWS - 1 });
export const newGame = (level = 1): Game => ({ level, lives: 3, score: 0, frog: start(), best: ROWS - 1, homes: PADS.map(() => false), lanes: lanes(level), time: TIME, state: "play", flash: "", events: [] });
const lose = (g: Game, why: string, type: Happened["type"]) => { g.events.push({ type, x: g.frog.x, y: g.frog.y }); g.lives--; g.flash = why; g.frog = start(); g.best = ROWS - 1; g.time = TIME; if (g.lives < 1) { g.state = "over"; g.events.push({ type: "over", ...g.frog }); } };
export function hop(g: Game, dx: number, dy: number) {
  if (g.state !== "play") return; const f = g.frog; g.events.push({ type: "hop", x: f.x, y: f.y }); f.x = Math.max(0, Math.min(COLS - 1, f.x + dx)); f.y = Math.max(0, Math.min(ROWS - 1, f.y + dy)); if (f.y < g.best) { g.best = f.y; g.score += 10; }
  if (f.y !== HOME) return; const pad = PADS.findIndex((p, i) => !g.homes[i] && Math.abs(f.x - p) <= 0.85); if (pad < 0) return lose(g, "Missed the lily pad", "splash");
  g.homes[pad] = true; g.events.push({ type: "home", x: PADS[pad], y: HOME }); g.score += 50 + Math.ceil(g.time) * 2; g.frog = start(); g.best = ROWS - 1; g.time = TIME; g.flash = "Home!";
  if (g.homes.every(Boolean)) { g.score += 200; if (g.level === LEVELS) { g.state = "won"; g.flash = "You got every frog home"; g.events.push({ type: "won", x: PADS[pad], y: HOME }); } else { g.level++; g.homes = PADS.map(() => false); g.lanes = lanes(g.level); g.flash = `Level ${g.level}`; g.events.push({ type: "level", ...g.frog }); } }
}
/** The left edge of a car or log. Everything starts and ends out of sight, past the edge of the board. */
export const left = (l: Lane, i: number) => ((l.at[i] % WRAP) + WRAP) % WRAP - l.length - 3;
/** Moves the traffic and the river. */
export const flow = (g: Game, dt: number) => { for (const l of g.lanes) l.at = l.at.map(x => (x + l.speed * dt + WRAP * 10) % WRAP); };
export function tick(g: Game, dt: number) {
  if (g.state !== "play") return; flow(g, dt); if ((g.time -= dt) <= 0) return lose(g, "Out of time", "time");
  const f = g.frog, l = g.lanes.find(l => l.row === f.y); if (!l) return; const mid = f.x + 0.5, on = l.at.some((_, i) => { const x = left(l, i); return l.kind === "car" || l.kind === "truck" ? f.x + 0.85 > x + 0.08 && f.x + 0.15 < x + l.length - 0.08 : mid > x - 0.1 && mid < x + l.length + 0.1; });
  if (l.kind === "car" || l.kind === "truck") { if (on) lose(g, "Watch the road", "crash"); } else if (!on) lose(g, "Splash!", "splash"); else { f.x += l.speed * dt; if (f.x < -0.6 || f.x > COLS - 0.4) lose(g, "Carried away", "splash"); }
}
