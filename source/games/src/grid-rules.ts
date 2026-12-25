export type Cell = "X" | "O" | null; export type Level = "easy" | "medium" | "hard";
export const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export const won = (b: Cell[]) => LINES.find(([x, y, z]) => b[x] && b[x] === b[y] && b[x] === b[z]) ?? null;
export const open = (b: Cell[]) => b.flatMap((c, i) => (c ? [] : [i]));
const other = (p: Cell): Cell => (p === "X" ? "O" : "X"), put = (b: Cell[], i: number, p: Cell) => b.with(i, p);
/** Plays the game to the end in its head (minimax). A quick win is better than a slow one. */
function value(b: Cell[], me: Cell, turn: Cell, depth: number): number { const w = won(b); if (w) return b[w[0]] === me ? 10 - depth : depth - 10; const free = open(b); if (!free.length) return 0; const v = free.map(i => value(put(b, i, turn), me, other(turn), depth + 1)); return turn === me ? Math.max(...v) : Math.min(...v); }
export function move(b: Cell[], me: "X" | "O", level: Level, random = Math.random): number {
  const free = open(b), any = (l: number[]) => l[Math.floor(random() * l.length)]; if (level === "easy") return any(free);
  if (level === "medium") { for (const p of [me, other(me)]) { const w = free.find(i => won(put(b, i, p))); if (w !== undefined) return w; } return any(free); }
  if (free.length === 9) return any([0, 2, 4, 6, 8]); const v = free.map(i => value(put(b, i, me), me, other(me), 0)), top = Math.max(...v); return any(free.filter((_, i) => v[i] === top));
}
