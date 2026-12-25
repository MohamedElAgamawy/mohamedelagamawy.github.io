import { useEffect, useRef, useState } from "react";
import * as GL from "maplibre-gl";
import worker from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { areaNear } from "../../shared/areas";
import { LINES, STOPS, type Leg, type Place, type Trip } from "./routes";
GL.setWorkerUrl(new URL(worker, location.href).href);
type P = [number, number]; const flip = ([a, b]: P): P => [b, a], calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const line = (points: P[], leg: { color: string; kind: string }) => ({ type: "Feature" as const, properties: { color: leg.color, kind: leg.kind }, geometry: { type: "LineString" as const, coordinates: points.map(flip) } }), all = (f: ReturnType<typeof line>[]) => ({ type: "FeatureCollection" as const, features: f });
/** Where you are after part of the trip (0 to 1), and the lines travelled so far. */
function along(legs: Leg[], part: number) {
  const total = legs.reduce((n, l) => n + l.minutes, 0); let left = part * total; const done: ReturnType<typeof line>[] = [];
  for (const [i, l] of legs.entries()) {
    if (left >= l.minutes && i < legs.length - 1) { left -= l.minutes; done.push(line(l.points, l)); continue; }
    const gap = l.points.slice(1).map((p, j) => Math.hypot(p[0] - l.points[j][0], p[1] - l.points[j][1])), long = gap.reduce((a, b) => a + b, 0) || 1; let go = Math.min(1, left / l.minutes) * long, j = 0; while (j < gap.length - 1 && go > gap[j]) go -= gap[j++];
    const a = l.points[j], b = l.points[j + 1] ?? a, k = Math.min(1, go / (gap[j] || 1)), at: P = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; done.push(line([...l.points.slice(0, j + 1), at], l)); return { at, next: b, leg: l, done };
  }
  const last = legs.at(-1)!; return { at: last.points.at(-1)!, next: last.points.at(-1)!, leg: last, done };
}
export function CityMap({ from, to, trip, onPick }: { from: Place | null; to: Place | null; trip: Trip | null; onPick: (p: Place) => void }) {
  const box = useRef<HTMLDivElement>(null), map = useRef<GL.Map>(null), pick = useRef(onPick), pins = useRef<GL.Marker[]>([]), frame = useRef(0), rider = useRef<GL.Marker>(null), first = useRef(true), [ready, setReady] = useState(false), [drawn, setDrawn] = useState(false), [ride, setRide] = useState<Leg | null>(null), [problem, setProblem] = useState(""); pick.current = onPick;
  const show = (f: ReturnType<typeof line>[]) => (map.current?.getSource("trip") as GL.GeoJSONSource | undefined)?.setData(all(f)), view = () => { const m = map.current, pts = trip ? trip.legs.flatMap(l => l.points) : [from, to].filter(p => p !== null).map((p): P => [p.lat, p.lng]); if (!m || !pts.length) return; const b = new GL.LngLatBounds(); pts.forEach(p => b.extend(flip(p))); m.fitBounds(b, { padding: { top: 70, bottom: 110, left: 60, right: 60 }, maxZoom: 14.6, pitch: 48, bearing: -14, duration: first.current || calm() ? 0 : 1100 }); first.current = false; };
  const stop = () => { cancelAnimationFrame(frame.current); rider.current?.remove(); rider.current = null; setRide(null); };
  useEffect(() => {
    let m: GL.Map; try { m = map.current = new GL.Map({ container: box.current!, center: [31.26, 30.045], zoom: 11, pitch: 45, bearing: -14, attributionControl: { compact: true }, maxBounds: [[30.4, 29.55], [32.1, 30.5]] }); } catch { setProblem("The 3D map needs hardware acceleration. The trips on this page still work without it."); return; }
    m.addControl(new GL.NavigationControl({ visualizePitch: true }), "bottom-right"); m.on("click", ({ lngLat: { lat, lng } }) => { const a = areaNear(lat, lng); pick.current({ name: a.km < 0.25 ? a.name : `Pin near ${a.name}`, lat, lng }); });
    m.on("error", () => { if (!m.isStyleLoaded() && !m.getSource("trip")) setProblem("The map couldn’t load. Check your connection. The trips on this page still work."); });
    // Streets wait for every label font, so draw the streets and the trip first and add the labels after.
    let labels: GL.LayerSpecification[] = []; m.setStyle("https://tiles.openfreemap.org/styles/positron", { transformStyle: (_, s) => { labels = s.layers.filter(l => l.type === "symbol" && !/shield.us/.test(l.id)); return { ...s, layers: s.layers.filter(l => l.type !== "symbol") }; } });
    m.on("load", () => { setDrawn(true); setProblem("");
      for (const l of labels) { m.addLayer(l, "network"); if (["place", "transportation_name", "water_name", "waterway"].includes((l as GL.SymbolLayerSpecification)["source-layer"] ?? "") && !/shield/.test(l.id)) m.setLayoutProperty(l.id, "text-field", ["coalesce", ["get", "name:en"], ["get", "name:latin"], ""]); }
    });
    m.once("style.load", () => {
      m.setPaintProperty("water", "fill-color", "#b5d3f2"); m.setPaintProperty("park", "fill-color", "#d6ecd2"); m.setPaintProperty("background", "background-color", "#f3f5f9");
      m.addLayer({ id: "blocks", type: "fill-extrusion", source: "openmaptiles", "source-layer": "building", minzoom: 13.5, paint: { "fill-extrusion-color": ["interpolate", ["linear"], ["coalesce", ["get", "render_height"], 8], 0, "#e4e9f2", 60, "#c5d0e3"], "fill-extrusion-height": ["interpolate", ["linear"], ["zoom"], 13.5, 0, 14.5, ["coalesce", ["get", "render_height"], 8]], "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0], "fill-extrusion-opacity": 0.9 } });
      m.addSource("network", { type: "geojson", data: all(LINES.filter(l => l.kind === "metro").map(l => line(l.stops.map((s): P => [STOPS[s].lat, STOPS[s].lng]), l))) }); m.addLayer({ id: "network", type: "line", source: "network", layout: { "line-join": "round" }, paint: { "line-color": ["get", "color"], "line-width": 2.5, "line-opacity": 0.28 } });
      m.addSource("trip", { type: "geojson", data: all([]) }); const round = { "line-cap": "round", "line-join": "round" } as const; m.addLayer({ id: "trip-edge", type: "line", source: "trip", filter: ["!=", ["get", "kind"], "walk"], layout: round, paint: { "line-color": "#fff", "line-width": 12 } }); m.addLayer({ id: "trip-line", type: "line", source: "trip", filter: ["!=", ["get", "kind"], "walk"], layout: round, paint: { "line-color": ["get", "color"], "line-width": 7 } }); m.addLayer({ id: "trip-walk", type: "line", source: "trip", filter: ["==", ["get", "kind"], "walk"], layout: round, paint: { "line-color": "#26324a", "line-width": 5, "line-dasharray": [0, 1.9] } });
      setProblem(""); setReady(true);
    });
    const o = new ResizeObserver(() => m.resize()); o.observe(box.current!); return () => { o.disconnect(); cancelAnimationFrame(frame.current); m.remove(); };
  }, []);
  useEffect(() => {
    if (!ready) return; stop(); pins.current.forEach(p => p.remove()); pins.current = [[from, "a", "A"] as const, [to, "b", "B"] as const].flatMap(([p, c, t]) => { if (!p) return []; const el = document.createElement("div"); el.className = `end ${c}`; el.textContent = t; return [new GL.Marker({ element: el }).setLngLat([p.lng, p.lat]).addTo(map.current!)]; }); view();
    if (!trip) { show([]); return; } if (calm()) { show(along(trip.legs, 1).done); return; } const t0 = performance.now(), draw = (t: number) => { const k = Math.min(1, (t - t0) / 1300); show(along(trip.legs, k * k * (3 - 2 * k)).done); if (k < 1) frame.current = requestAnimationFrame(draw); }; frame.current = requestAnimationFrame(draw); return () => cancelAnimationFrame(frame.current);
  }, [ready, from, to, trip]);
  const go = () => {
    const m = map.current; if (!m || !trip) return; stop(); const el = document.createElement("div"); el.className = "rider"; rider.current = new GL.Marker({ element: el }).setLngLat(flip(trip.legs[0].points[0])).addTo(m); show(along(trip.legs, 1).done);
    const t0 = performance.now(), long = Math.min(26000, 9000 + trip.minutes * 170); let turn = m.getBearing(), name = "", last = t0; m.flyTo({ center: flip(trip.legs[0].points[0]), zoom: 14.7, pitch: 60, duration: 1400 });
    const step = (t: number) => { const k = Math.max(0, Math.min(1, (t - t0 - 1400) / long)), a = along(trip.legs, k); if (a.leg.name + a.leg.from !== name) { name = a.leg.name + a.leg.from; el.textContent = a.leg.kind === "walk" ? "Walk" : a.leg.name; el.style.background = a.leg.color; setRide(a.leg); } rider.current?.setLngLat(flip(a.at)); if (k > 0) { const want = (Math.atan2((a.next[1] - a.at[1]) * Math.cos((a.at[0] * Math.PI) / 180), a.next[0] - a.at[0]) * 180) / Math.PI, d = ((want - turn + 540) % 360) - 180; if (a.next !== a.at && Math.hypot(a.next[0] - a.at[0], a.next[1] - a.at[1]) > 1e-4) turn += d * Math.min(1, ((t - last) / 1000) * 0.9); m.jumpTo({ center: flip(a.at), bearing: turn, pitch: 60, zoom: 14.7 }); } last = t; if (k < 1) frame.current = requestAnimationFrame(step); else { stop(); view(); } }; frame.current = requestAnimationFrame(step);
  };
  return <div className="map"><div ref={box} className="gl" role="application" aria-label="3D map of Cairo. Click it to choose a place." />{(problem || !drawn) && <p className="mapmsg" role="status">{problem || "Loading the map"}</p>}{ready && trip && <div className="along"><button type="button" onClick={() => { if (ride) { stop(); view(); } else go(); }}>{ride ? "Stop" : "Ride along"}</button>{ride && <p role="status"><b style={{ color: ride.color }}>{ride.name}</b> to {ride.to}</p>}</div>}</div>;
}
