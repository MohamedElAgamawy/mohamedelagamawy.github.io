// Runs a project's own .py file with real Python in the browser (Pyodide, served from this site).
const LIB = new URL("../lib/", import.meta.url);
/** Downloads a file. If nothing arrives for a few seconds, it starts again instead of waiting forever. */
async function bytes(url, tries = 4) {
  const stop = new AbortController();
  let timer;
  const wait = () => { clearTimeout(timer); timer = setTimeout(() => stop.abort(), 6000); };
  try {
    wait();
    const reply = await fetch(url, { signal: stop.signal });
    if (!reply.ok) throw new Error(`Could not load ${url}`);
    const parts = [], reader = reply.body.getReader();
    for (let r = await reader.read(); !r.done; r = await reader.read()) { parts.push(r.value); wait(); }
    return new Uint8Array(await new Blob(parts).arrayBuffer());
  } catch (error) {
    if (tries > 1) return bytes(url, tries - 1);
    throw stop.signal.aborted ? new Error("The connection is too slow. Please try again.") : error;
  } finally { clearTimeout(timer); }
}
export async function startPython(files, wheels = []) {
  // The big files come first, so Python then finds them in the browser's cache.
  await Promise.all(["pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip"].map(f => bytes(new URL(`pyodide/${f}`, LIB))));
  const { loadPyodide } = await import(new URL("pyodide/pyodide.mjs", LIB));
  const py = await loadPyodide({ indexURL: new URL("pyodide/", LIB).href });
  await Promise.all(wheels.map(async w => py.unpackArchive(await bytes(new URL(w, LIB)), "wheel")));
  await Promise.all(files.map(async name => py.FS.writeFile(name, await bytes(name))));
  py.runPython("import sys, os; sys.path.insert(0, os.getcwd())");
  return py;
}
