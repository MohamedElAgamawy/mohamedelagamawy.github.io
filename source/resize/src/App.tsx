import { useCallback, useEffect, useRef, useState } from "react";
import { AllProjects } from "../../shared/ui";
import { after } from "./carve";

const SAMPLES = [["bench", "A bench by the sea"], ["balloons", "Four balloons over the sea"], ["giraffe", "A giraffe at sunset"], ["lighthouse", "A lighthouse on the beach"]];
type Photo = { data: ImageData; name: string }; type Tool = "none" | "keep" | "remove";
export function App() {
  const [photo, setPhoto] = useState<Photo | null>(null), [order, setOrder] = useState<Uint16Array | null>(null), [done, setDone] = useState(0), [steps, setSteps] = useState(0), [seams, setSeams] = useState(false), [tool, setTool] = useState<Tool>("none"), [say, setSay] = useState(""), [marked, setMarked] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null), plain = useRef<HTMLCanvasElement>(null), marks = useRef<Uint8Array>(new Uint8Array(0)), worker = useRef<Worker>(null), job = useRef(0), most = photo ? Math.floor(photo.data.width * 0.65) : 1;
  useEffect(() => { const w = (worker.current = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" })); w.onmessage = ({ data }) => { if (data.id !== job.current) return; if (data.order) { setOrder(data.order); setDone(1); } else setDone(data.done); }; return () => w.terminate(); }, []);
  const work = useCallback((p: Photo) => { setOrder(null); setDone(0); worker.current!.postMessage({ id: ++job.current, data: p.data.data, w: p.data.width, h: p.data.height, count: Math.floor(p.data.width * 0.65), marks: marks.current }); }, []);
  const load = useCallback(async (from: Blob, name: string) => {
    try { const b = await createImageBitmap(from), k = Math.min(1, 720 / Math.max(b.width, b.height * 1.25)), w = Math.max(24, Math.round(b.width * k)), h = Math.max(24, Math.round(b.height * k)), c = new OffscreenCanvas(w, h), g = c.getContext("2d")!; g.drawImage(b, 0, 0, w, h);
      const p = { data: g.getImageData(0, 0, w, h), name }; marks.current = new Uint8Array(w * h); setMarked(0); setTool("none"); setSay(""); setPhoto(p); setSteps(Math.round(w * 0.35)); work(p); } catch { setSay("That file isn’t a picture we can open. Try a JPG or PNG."); }
  }, [work]);
  const sample = useCallback(async (n: string) => load(await (await fetch(`./img/${n}.webp`)).blob(), n), [load]);
  useEffect(() => { sample("bench"); }, [sample]);
  useEffect(() => {
    if (!photo || !canvas.current) return; const { width: w, height: h, data } = photo.data, c = canvas.current, g = c.getContext("2d")!, editing = tool !== "none", ready = order && !editing; c.width = ready && !seams ? w - steps : w; c.height = h;
    if (ready && !seams) g.putImageData(new ImageData(after(data, order, w, h, steps), w - steps, h), 0, 0);
    else { const out = new ImageData(new Uint8ClampedArray(data), w, h); for (let i = 0; i < w * h; i++) { const j = i * 4; if (editing && marks.current[i]) { const [r, gr, b] = marks.current[i] === 1 ? [20, 160, 90] : [225, 40, 60]; out.data[j] = (out.data[j] + r * 1.500) / 2.500; out.data[j + 1] = (out.data[j + 1] + gr * 1.500) / 2.500; out.data[j + 2] = (out.data[j + 2] + b * 1.500) / 2.500; } else if (ready && seams && order[i] < steps) { out.data[j] = 106; out.data[j + 1] = 43; out.data[j + 2] = 217; } } g.putImageData(out, 0, 0); }
    if (plain.current) { const p = plain.current, src = new OffscreenCanvas(w, h); src.getContext("2d")!.putImageData(photo.data, 0, 0); p.width = w - steps; p.height = h; p.getContext("2d")!.drawImage(src, 0, 0, w - steps, h); }
  }, [photo, order, steps, seams, tool, marked]);
  const paint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (tool === "none" || !photo || !(e.buttons & 1)) return; const { width: w, height: h } = photo.data, b = e.currentTarget.getBoundingClientRect(), x0 = ((e.clientX - b.left) / b.width) * w, y0 = ((e.clientY - b.top) / b.height) * h, r = w * 0.028, v = tool === "keep" ? 1 : 2;
    for (let y = Math.max(0, Math.floor(y0 - r)); y < Math.min(h, y0 + r); y++) for (let x = Math.max(0, Math.floor(x0 - r)); x < Math.min(w, x0 + r); x++) if ((x - x0) ** 2 + (y - y0) ** 2 < r * r) marks.current[y * w + x] = v; setMarked(n => n + 1);
  };
  const apply = () => { setTool("none"); setSeams(false); if (photo) work(photo); }, save = () => canvas.current!.toBlob(b => { const url = URL.createObjectURL(b!); Object.assign(document.createElement("a"), { href: url, download: `${photo!.name}-narrower.png` }).click(); setTimeout(() => URL.revokeObjectURL(url), 1000); });
  const pct = photo ? Math.round((1 - steps / photo.data.width) * 100) : 100, busy = !order && !!photo;
  return <><header><AllProjects /><h1>Narrower, not squashed</h1><p>Shrink a photo and the plain parts go first, so people and things keep their shape.</p></header>
    <main><section className="stage"><figure><canvas ref={canvas} className={tool === "none" ? "" : tool} role="img" aria-label={photo ? `${photo.name}, ${tool === "none" ? `${pct}% wide` : "ready to paint"}` : ""} onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); paint(e); }} onPointerMove={paint} />{busy && tool === "none" && <progress max="1" value={done} aria-label="Working out what to take away" />}</figure>
      {tool === "none" ? <div className="controls"><label className="width"><span>Width <output>{pct}%</output></span><input type="range" min="0" max={most} value={most - steps} disabled={busy} onChange={e => setSteps(most - +e.target.value)} /></label><label className="switch"><input type="checkbox" checked={seams} onChange={e => setSeams(e.target.checked)} />Show what gets taken away</label></div>
        : <div className="controls paint"><p>{tool === "keep" ? "Paint over anything that must stay whole." : "Paint over what you want to get rid of. Cover it completely."}</p><button type="button" className="main" onClick={apply}>Done</button><button type="button" onClick={() => { marks.current.fill(0); setMarked(n => n + 1); }}>Clear paint</button></div>}</section>
      <aside><h2>Photo</h2><div className="samples">{SAMPLES.map(([n, a]) => <button type="button" key={n} aria-pressed={photo?.name === n} aria-label={a} onClick={() => sample(n)}><img src={`./img/${n}.webp`} alt="" /></button>)}</div><label className="main file">Use your own photo<input type="file" accept="image/*" onChange={e => { const f = e.target.files?.[0]; if (f) load(f, f.name.replace(/\.\w+$/, "")); e.target.value = ""; }} /></label><p className="bad" role="alert">{say}</p>
        <h2>Help it decide</h2><div className="tools"><button type="button" aria-pressed={tool === "keep"} onClick={() => setTool(tool === "keep" ? "none" : "keep")}>Keep something</button><button type="button" aria-pressed={tool === "remove"} onClick={() => setTool(tool === "remove" ? "none" : "remove")}>Remove something</button></div>
        <h2>Compare</h2><canvas ref={plain} className="plain" role="img" aria-label="The same photo, simply squashed" /><p>This is the same photo at {pct}%, simply squashed.</p><button type="button" disabled={busy || tool !== "none" || seams} onClick={save}>Save the picture</button></aside></main>
    <footer>Your photo never leaves this device. The work runs in the background with seam carving, an algorithm from 2007 by Avidan and Shamir. Sample photos: StockSnap (CC0).</footer></>;
}
