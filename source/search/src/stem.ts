// The Porter stemmer (M. F. Porter, 1980). It cuts words down to a shared stem: "running" and "runs" both become "run".
const V = "[aeiouy]", C = "[^aeiou]", CC = `${C}[^aeiouy]*`, VV = `${V}[aeiou]*`;
const m0 = new RegExp(`^(${CC})?${VV}${CC}`), m1 = new RegExp(`^(${CC})?${VV}${CC}(${VV})?$`), m2 = new RegExp(`^(${CC})?${VV}${CC}${VV}${CC}`), vowel = new RegExp(`^(${CC})?${V}`), cvc = new RegExp(`^${CC}${V}[^aeiouwxy]$`);
const S2: Record<string, string> = { ational: "ate", tional: "tion", enci: "ence", anci: "ance", izer: "ize", bli: "ble", alli: "al", entli: "ent", eli: "e", ousli: "ous", ization: "ize", ation: "ate", ator: "ate", alism: "al", iveness: "ive", fulness: "ful", ousness: "ous", aliti: "al", iviti: "ive", biliti: "ble", logi: "log" };
const S3: Record<string, string> = { icate: "ic", ative: "", alize: "al", iciti: "ic", ical: "ic", ful: "", ness: "" };
const cut = (w: string, map: Record<string, string>) => { const end = Object.keys(map).sort((a, b) => b.length - a.length).find(e => w.endsWith(e)); if (!end) return w; const s = w.slice(0, -end.length); return m0.test(s) ? s + map[end] : w; };
export function stem(w: string): string {
  if (w.length < 3) return w;
  const y = w[0] === "y"; if (y) w = "Y" + w.slice(1);
  if (/(ss|i)es$/.test(w)) w = w.slice(0, -2); else if (/[^s]s$/.test(w)) w = w.slice(0, -1);
  if (w.endsWith("eed")) { if (m0.test(w.slice(0, -3))) w = w.slice(0, -1); }
  else { const x = /^(.+?)(ed|ing)$/.exec(w); if (x && vowel.test(x[1])) { w = x[1]; if (/(at|bl|iz)$/.test(w)) w += "e"; else if (/([^aeiouylsz])\1$/.test(w)) w = w.slice(0, -1); else if (cvc.test(w)) w += "e"; } }
  if (w.endsWith("y") && vowel.test(w.slice(0, -1))) w = w.slice(0, -1) + "i";
  w = cut(cut(w, S2), S3);
  const x = /^(.+?)(al|ance|ence|er|ic|able|ible|ant|ement|ment|ent|ou|ism|ate|iti|ous|ive|ize)$/.exec(w), i = /^(.+?)(s|t)(ion)$/.exec(w);
  if (x) { if (m2.test(x[1])) w = x[1]; } else if (i && m2.test(i[1] + i[2])) w = i[1] + i[2];
  if (w.endsWith("e")) { const s = w.slice(0, -1); if (m2.test(s) || (m1.test(s) && !cvc.test(s))) w = s; }
  if (w.endsWith("ll") && m2.test(w)) w = w.slice(0, -1);
  return y ? "y" + w.slice(1) : w;
}
