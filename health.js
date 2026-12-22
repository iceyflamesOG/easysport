// Reads the text the iPhone Shortcut writes. Tolerant of French, German and English number and date formats.
const pad = n => String(n).padStart(2, "0");
const dkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function toNum(s, int) {
  s = String(s ?? "").replace(/[\s\u00a0\u202f'’]/g, "").replace(/[^\d.,-].*$/, ""); if (!/\d/.test(s)) return NaN;
  const c = s.lastIndexOf(","), d = s.lastIndexOf(".");
  if (c > -1 && d > -1) s = c > d ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  else if (int && /^\d{1,3}([.,]\d{3})+$/.test(s)) s = s.replace(/[.,]/g, "");
  else if ((s.match(/[.,]/g) || []).length > 1) s = s.replace(/[.,]/g, "");
  else s = s.replace(",", ".");
  return parseFloat(s);
}
function toDate(t) {
  t = String(t || "").trim(); let m, y, mo, d;
  if ((m = t.match(/(\d{4})-(\d{1,2})-(\d{1,2})/))) [y, mo, d] = [+m[1], +m[2], +m[3]];
  else if ((m = t.match(/(\d{1,2})[./](\d{1,2})[./](\d{4})/))) [y, mo, d] = [+m[3], +m[2], +m[1]];
  else {
    const M = [/^jan/, /^f[eé]b|^f[eé]v/, /^m[aä]r/, /^a[pv]r/, /^ma[iy]/, /^jun|^juin/, /^jul|^juil/, /^aug|^ao[uû]/, /^sep/, /^o[ck]t/, /^nov/, /^d[eé][cz]/], w = t.toLowerCase().match(/[a-zéûä]+/g) || [];
    for (const x of w) { const i = M.findIndex(r => r.test(x)); if (i > -1) { mo = i + 1; break; } }
    y = +(t.match(/\d{4}/) || [])[0]; d = +(t.match(/(?:^|\D)(\d{1,2})(?!\d|:)/) || [])[1]; if (!y || !mo || !d) return null;
  }
  const h = t.match(/(\d{1,2})[:h](\d{2})(?::(\d{2}))?\s*([ap])?\.?m?/i); let H = h ? +h[1] : 0; if (h && h[4]) H = H % 12 + (/p/i.test(h[4]) ? 12 : 0);
  return new Date(y, mo - 1, d, H, h ? +h[2] : 0, h ? +h[3] || 0 : 0);
}
const toSecs = s => { s = String(s).trim(); return /^\d+(:\d+){1,2}$/.test(s) ? s.split(":").reduce((a, b) => a * 60 + +b, 0) : toNum(s); };
function parseHealth(raw) {
  const txt = String(raw || "").replace(/<br\s*\/?>|<\/p>|<\/div>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
  const K = "day|steps|active|resting|rhr|weight|sleep|stages|starts|times", f = {}; let cur = null;
  for (const l of txt.split(/\r?\n/)) { const m = l.match(new RegExp(`^\\s*(${K})\\s*[:=]\\s*(.*)$`, "i")); if (m) { cur = m[1].toLowerCase(); f[cur] = m[2].trim() ? [m[2].trim()] : []; } else if (cur && l.trim()) f[cur].push(l.trim()); }
  if (!Object.keys(f).some(k => k !== "day")) return null;
  const dd = toDate((f.day || [])[0]), day = dkey(dd || new Date()), h = {}, one = (k, int) => f[k] && f[k].length ? toNum(f[k][0], int) : NaN;
  let v = one("steps", 1); if (v >= 0 && v < 2e5) h.steps = Math.round(v);
  v = one("active"); if (v >= 0) { if (v < 10 && /[.,]\d{3}$/.test(f.active[0])) v *= 1000; if (v < 15000) h.active = Math.round(v); }
  v = one("resting"); if (v > 0) { if (v < 10) v *= 1000; if (v < 6000) h.resting = Math.round(v); }
  v = one("rhr"); if (v >= 25 && v <= 140) h.rhr = Math.round(v);
  v = one("weight"); if (v >= 30 && v <= 300) h.weight = Math.round(v * 10) / 10;
  v = one("sleep"); if (v > 0) { v = v > 1440 ? v / 3600 : v > 24 ? v / 60 : v; if (v <= 16) h.sleep = v; }
  const S = f.stages || [], A = f.starts || [], T = f.times || [];
  if (S.length && S.length === A.length && S.length === T.length) {
    const p = S.map((s, i) => { const a = toDate(A[i]); return { s: s.toLowerCase(), a: a && +a, e: a && +a + toSecs(T[i]) * 1000 }; }).filter(x => x.a && x.e > x.a && !/bed|\blit\b|bett/.test(x.s)).sort((x, y) => x.a - y.a);
    const nights = []; let n = null;
    p.forEach(x => { if (!n || x.a - n.e > 108e5) nights.push(n = { p: [], e: 0 }); n.p.push(x); n.e = Math.max(n.e, x.e); });
    // count overlapping pieces (two sources, re-synced samples) only once
    const sum = (n, ok) => { let t = 0, e = 0; n.p.filter(x => ok(x.s)).forEach(x => { if (x.e > e) { t += x.e - Math.max(x.a, e); e = x.e; } }); return t / 36e5; };
    const asleep = s => !/awake|veil|wach/.test(s), best = nights.filter(n => sum(n, asleep) > 1.5 && dkey(new Date(n.e)) === day).pop();
    if (best) { h.sleep = sum(best, asleep); h.deep = sum(best, s => /deep|profond|tief/.test(s)); h.rem = sum(best, s => /rem|paradox/.test(s)); }
  }
  ["sleep", "deep", "rem"].forEach(k => { if (h[k] != null) h[k] = Math.round(h[k] * 60) / 60; });
  return Object.keys(h).length ? { day, h } : null;
}
if (typeof module !== "undefined") module.exports = { parseHealth, toNum, toDate };
