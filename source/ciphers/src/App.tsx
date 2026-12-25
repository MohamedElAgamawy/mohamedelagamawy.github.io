import { useMemo, useState } from "react";
import { AllProjects } from "../../shared/ui";
import { autokey, breakCaesar, caesar, hill, railFence, vigenere } from "./ciphers";
import { block, bits, decrypt, differ, encrypt } from "./des";

type Cipher = { id: string; name: string; year: string; about: string; key: string; hint: string; number?: [number, number]; run: (t: string, k: string, back: boolean) => string };
const CIPHERS: Cipher[] = [
  { id: "caesar", name: "Caesar", year: "50 BC", about: "Moves every letter the same number of places along the alphabet.", key: "3", hint: "Places to move", number: [1, 25], run: (t, k, b) => caesar(t, +k, b) },
  { id: "vigenere", name: "Vigenère", year: "1553", about: "A Caesar cipher where a word decides how far each letter moves.", key: "LEMON", hint: "Key word", run: vigenere },
  { id: "autokey", name: "Autokey", year: "1586", about: "Starts like Vigenère, then the message itself becomes the key.", key: "QUEEN", hint: "Key word", run: autokey },
  { id: "rail", name: "Rail fence", year: "1860s", about: "Writes the message in a zigzag, then reads it off row by row.", key: "3", hint: "Rows", number: [2, 12], run: (t, k, b) => railFence(t, +k, b) },
  { id: "hill", name: "Hill", year: "1929", about: "Multiplies groups of letters by a grid of numbers. It keeps letters only.", key: "GYBNQKURP", hint: "Key, 4 or 9 letters", run: hill },
  { id: "des", name: "DES", year: "1977", about: "Mixes 64 bits at a time through 16 rounds. It was the standard for two decades.", key: "cairo-26", hint: "Key, 8 characters", run: (t, k, b) => (b ? decrypt(t, k) : encrypt(t, k)) },
];
function Avalanche() {
  const [flip, setFlip] = useState(0), KEY = "133457799bbcdff1", BASE = "0123456789abcdef";
  const other = useMemo(() => { const b = bits(BASE); b[flip] ^= 1; let s = ""; for (let i = 0; i < 64; i += 4) s += parseInt(b.slice(i, i + 4).join(""), 2).toString(16); return s; }, [flip]), a = block(BASE, KEY), z = block(other, KEY), x = bits(a.out), y = bits(z.out);
  return <section className="more"><h2>Change one bit and watch</h2><p>Two messages that differ in a single bit go through DES. Each square is one bit of the result, and the filled ones came out different.</p><label>Bit to change <output>{flip + 1}</output><input type="range" min="0" max="63" value={flip} onChange={e => setFlip(+e.target.value)} /></label><div className="bits" role="img" aria-label={`${differ(a.out, z.out)} of 64 bits are different`}>{x.map((v, i) => <i key={i} className={v !== y[i] ? "on" : ""} />)}</div><p><b>{differ(a.out, z.out)} of 64 bits changed.</b> After the first round it was only {differ(a.rounds[0], z.rounds[0])}.</p></section>;
}
export function App() {
  const [id, setId] = useState("caesar"), [keys, setKeys] = useState<Record<string, string>>(Object.fromEntries(CIPHERS.map(c => [c.id, c.key]))), [text, setText] = useState("Meet me at the citadel, just after sunset."), [back, setBack] = useState(false), [copied, setCopied] = useState(false), [guess, setGuess] = useState<ReturnType<typeof breakCaesar> | null>(null), c = CIPHERS.find(x => x.id === id)!;
  const { out, bad } = useMemo(() => { try { return { out: c.run(text, keys[id], back), bad: "" }; } catch (e) { return { out: "", bad: (e as Error).message }; } }, [c, text, keys, id, back]);
  const swap = () => { if (out) setText(out); setBack(!back); setGuess(null); }, pick = (n: string) => { setId(n); setGuess(null); if (back) { setBack(false); if (out) setText(out); } };
  return <><header><AllProjects /><h1>Cipher lab</h1></header><main>
    <nav aria-label="Ciphers">{CIPHERS.map(x => <button type="button" key={x.id} aria-pressed={x.id === id} onClick={() => pick(x.id)}><b>{x.name}</b><span>{x.year}</span></button>)}</nav>
    <div className="desk"><p className="about">{c.about}</p>
      <label className="msg"><span>{back ? "Secret message" : "Message"}</span><textarea value={text} rows={4} spellCheck={false} onChange={e => { setText(e.target.value); setGuess(null); }} /></label>
      <div className="mid"><label><span>{c.hint}</span>{c.number ? <input type="number" min={c.number[0]} max={c.number[1]} value={keys[id]} onChange={e => setKeys({ ...keys, [id]: String(Math.max(c.number![0], Math.min(c.number![1], Math.round(+e.target.value) || c.number![0]))) })} /> : <input value={keys[id]} spellCheck={false} autoComplete="off" onChange={e => setKeys({ ...keys, [id]: e.target.value })} />}</label><button type="button" className="main" onClick={swap}>{back ? "Switch to encode" : "Switch to decode"}</button></div>
      <div className="result"><span>{back ? "Message" : "Secret message"}</span>{bad ? <p className="bad" role="alert">{bad}</p> : <output>{out || " "}</output>}{out && <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(out); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* Not allowed here; the text can still be selected. */ } }}>{copied ? "Copied" : "Copy"}</button>}</div>
      {id === "caesar" && <section className="more"><h2>Break it without the key</h2><p>There are only 25 other shifts to try. English uses some letters far more than others, and that gives the right one away.</p><button type="button" className="main" onClick={() => setGuess(breakCaesar(back ? text : out))}>Break the secret message</button>{guess && <p className="guess" role="status">It was moved by {guess.shift}: <b>{guess.text}</b></p>}</section>}
      {id === "des" && <Avalanche />}</div></main><footer>These are for learning. None of them is safe for real secrets, and nothing you type leaves this page.</footer></>;
}
