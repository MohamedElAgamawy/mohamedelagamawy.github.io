import type { Kind, Part } from "./logic";
export const W = 80, H = 50;
const AND = "M14 4H40a21 21 0 0 1 0 42H14z", OR = "M10 4H28C45 4 57 14 64 25C57 36 45 46 28 46H10C18 32 18 18 10 4z", BACK = "M3 4C11 18 11 32 3 46";
const BODY: Partial<Record<Kind, { d: string; end: number; bubble?: boolean; x?: boolean }>> = { AND: { d: AND, end: 61 }, NAND: { d: AND, end: 61, bubble: true }, OR: { d: OR, end: 64 }, NOR: { d: OR, end: 64, bubble: true }, XOR: { d: OR, end: 64, x: true }, XNOR: { d: OR, end: 64, bubble: true, x: true }, NOT: { d: "M18 5L56 25L18 45z", end: 56, bubble: true } };
/** Draws a part with the standard symbol for its gate. */
export function Shape({ p, value }: { p: Pick<Part, "type" | "name" | "on">; value: boolean | null }) {
  const b = BODY[p.type];
  if (b) { const two = p.type !== "NOT", end = b.end + (b.bubble ? 10 : 0); return <><path className="lead" d={two ? `M0 15H15M0 35H15M${end} 25H80` : `M0 25H18M${end} 25H80`} /><path className="body" d={b.d} />{b.x && <path className="edge" d={BACK} />}{b.bubble && <circle className="body" cx={b.end + 5} cy={25} r={5} />}<text x={p.type === "NOT" ? 31 : 37} y={29.5}>{p.type}</text></>; }
  if (p.type === "OUT") return <><path className="lead" d="M0 25H22" /><circle className="lamp" cx={40} cy={25} r={18} /><text x={40} y={30.5} className="big">{value === null ? "?" : value ? 1 : 0}</text><text x={66} y={30} className="name">{p.name}</text></>;
  return <><path className="lead" d="M68 25H80" /><rect className="body" x={0} y={5} width={68} height={40} rx={p.type === "CLOCK" ? 4 : 20} />{p.type === "CLOCK" ? <path className="tick" d="M12 32H22V18H34V32H46V18H56" /> : <circle className="knob" cx={value ? 48 : 20} cy={25} r={14} />}<text x={p.type === "CLOCK" ? 34 : value ? 48 : 20} y={p.type === "CLOCK" ? 62 : 30} className={p.type === "CLOCK" ? "" : "big"}>{p.type === "CLOCK" ? p.name : value ? 1 : 0}</text>{p.type === "IN" && <text x={34} y={-3}>{p.name}</text>}</>;
}
