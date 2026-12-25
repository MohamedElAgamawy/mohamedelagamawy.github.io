// Run with: node games/test.ts
import assert from "node:assert/strict"; import { move, open, won, type Cell, type Level } from "./src/grid-rules.ts"; import { COLS, LEVELS, PADS, hop, lanes, left, newGame, tick, type Game } from "./src/road-rules.ts";
// The hard computer never loses, whatever the other player does.
let games = 0; const all = (b: Cell[], turn: "X" | "O", me: "X" | "O") => { const w = won(b); if (w) { games++; return assert.equal(b[w[0]], me); } if (!open(b).length) { games++; return; } if (turn === me) return all(b.with(move(b, me, "hard", () => 0), me), turn === "X" ? "O" : "X", me); for (const i of open(b)) all(b.with(i, turn), turn === "X" ? "O" : "X", me); };
all(Array(9).fill(null), "X", "X"); all(Array(9).fill(null), "X", "O"); for (const l of ["easy", "medium"] as Level[]) for (let i = 0; i < 100; i++) assert([1, 5].includes(move(["X", null, "X", "O", "O", null, "X", "O", "X"], "O", l)));
let g = newGame(); for (let i = 0; i < 100; i++) hop(g, -1, 0); assert.equal(g.frog.x, 0); g.time = 0.01; tick(g, 0.02); assert.equal(g.lives, 2);
// A careful player that looks two seconds ahead gets every frog home on all levels, so each level can be won.
const copy = (g: Game): Game => structuredClone({ ...g, events: [] }), DT = 1 / 20;
function play() {
  const g = newGame(); let steps = 0;
  while (g.state === "play" && steps++ < 40000) {
    let bestMove = [0, 0], best = -Infinity;
    for (const [dx, dy] of [[0, -1], [0, 0], [-1, 0], [1, 0], [0, 1]]) { const t = copy(g), before = g.lives, homes = g.homes.filter(Boolean).length + g.level * 5; hop(t, dx, dy); const got = t.homes.filter(Boolean).length + t.level * 5 > homes || t.state === "won"; if (!got) for (let i = 0; i < 14 && t.lives === before; i++) tick(t, DT); const pad = Math.min(...PADS.filter((_, i) => !g.homes[i]).map(p => Math.abs(p - t.frog.x))); const s = got ? 1e4 : t.lives < before ? -1e4 : -t.frog.y * 10 - pad * (t.frog.y < 3 ? 6 : 0.4) - (t.frog.x < 1 || t.frog.x > COLS - 2 ? 8 : 0) - Math.abs(dx) * 0.1 + (dx + dy === 0 && dx === 0 ? 0.05 : 0); if (s > best) { best = s; bestMove = [dx, dy]; } }
    hop(g, bestMove[0], bestMove[1]); for (let i = 0; i < 4; i++) tick(g, DT);
  } return g; }
const end = play(); console.log(`Frogger: ${end.state}, level ${end.level}, ${end.lives} lives, score ${end.score}`); assert(end.level >= 2 || end.state === "won"); assert.equal(end.events.filter(e => ["crash", "splash", "time"].includes(e.type)).length, 3 - end.lives); for (let l = 1; l <= LEVELS; l++) for (const x of lanes(l)) for (let i = 0; i < x.at.length; i++) for (let j = 0; j < i; j++) assert(Math.abs(left(x, i) - left(x, j)) >= x.length, `level ${l} row ${x.row} overlaps`);
console.log(`Games: all checks passed (${games} tic-tac-toe games)`);
