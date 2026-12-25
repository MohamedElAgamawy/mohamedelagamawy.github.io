// Runs a project's own .py file with real Python in the browser (Pyodide, served from this site).
const LIB = new URL("../lib/", import.meta.url);
async function bytes(url) {
  const reply = await fetch(url);
  if (!reply.ok) throw new Error(`Could not load ${url}`);
  return new Uint8Array(await reply.arrayBuffer());
}
export async function startPython(files, wheels = []) {
  const { loadPyodide } = await import(new URL("pyodide/pyodide.mjs", LIB));
  const py = await loadPyodide({ indexURL: new URL("pyodide/", LIB).href });
  await Promise.all(wheels.map(async w => py.unpackArchive(await bytes(new URL(w, LIB)), "wheel")));
  await Promise.all(files.map(async name => py.FS.writeFile(name, await bytes(name))));
  py.runPython("import sys, os; sys.path.insert(0, os.getcwd())");
  return py;
}
