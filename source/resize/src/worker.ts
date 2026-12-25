import { carve } from "./carve";
onmessage = (e: MessageEvent<{ id: number; data: Uint8ClampedArray; w: number; h: number; count: number; marks: Uint8Array }>) => { const { id, data, w, h, count, marks } = e.data; const order = carve(data, w, h, count, marks, n => postMessage({ id, done: n / count })); postMessage({ id, order }, { transfer: [order.buffer] }); };
