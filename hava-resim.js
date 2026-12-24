// Havanın küçük resmi: genelgede ve icat defterinde yazının yanında durur. 48x48 birimlik alana çizer
const BULUT = (c, x, y, k, renk) => { c.fillStyle = renk; c.beginPath(); for (const [a, b, r] of [[-11, 2, 7], [-3, -4, 9.5], [8, 0, 8], [0, 4, 8]]) { c.moveTo(x + a * k + r * k, y + b * k); c.arc(x + a * k, y + b * k, r * k, 0, 7); } c.rect(x - 11 * k, y + 1 * k, 20 * k, 8 * k); c.fill(); };
const GUNES = (c, x, y, r) => { c.strokeStyle = "#e79a23"; c.lineWidth = 3; c.lineCap = "round"; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2; c.beginPath(); c.moveTo(x + Math.cos(a) * (r + 4), y + Math.sin(a) * (r + 4)); c.lineTo(x + Math.cos(a) * (r + 8), y + Math.sin(a) * (r + 8)); c.stroke(); } c.fillStyle = "#f5b93a"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const CIZGI = (c, renk, en, ...L) => { c.strokeStyle = renk; c.lineWidth = en; c.lineCap = "round"; for (const [a, b, d, e] of L) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); } };
const CIZ = {
  acik: c => GUNES(c, 24, 24, 10), bulutlu: c => { GUNES(c, 33, 16, 7); BULUT(c, 22, 27, 1.15, "#9fadb8"); },
  yagmur: c => { BULUT(c, 24, 18, 1.15, "#7d8d9b"); CIZGI(c, "#3f86c4", 3.4, [15, 33, 12, 41], [25, 33, 22, 41], [35, 33, 32, 41]); },
  kar: c => { BULUT(c, 24, 15, 1.05, "#9fb0bf"); for (const [x, y, r] of [[13, 33, 5], [27, 38, 5.5], [39, 31, 4]]) CIZGI(c, "#3f8fc4", 2.4, ...[0, 1, 2].map(i => { const a = i * Math.PI / 3 + .52; return [x - Math.cos(a) * r, y - Math.sin(a) * r, x + Math.cos(a) * r, y + Math.sin(a) * r]; })); },
  ruzgar: c => { c.strokeStyle = "#5f8ba6"; c.lineWidth = 3.6; c.lineCap = "round"; for (const [y, x, r] of [[17, 30, 5], [26, 36, 5.5], [35, 26, 4.5]]) { c.beginPath(); c.moveTo(6, y); c.lineTo(x, y); c.arc(x, y - r, r, Math.PI / 2, -Math.PI * .75, true); c.stroke(); } },
  sis: c => { BULUT(c, 24, 16, 1, "#a9b4bb"); CIZGI(c, "#8d9aa3", 3.6, [8, 30, 40, 30], [13, 37, 35, 37], [9, 44, 31, 44]); },
  marti: c => { GUNES(c, 33, 14, 6.5); c.strokeStyle = "#4b5a66"; c.lineWidth = 3.4; c.lineCap = "round"; c.lineJoin = "round"; for (const [x, y, k] of [[20, 27, 1], [35, 36, .6]]) { c.beginPath(); c.moveTo(x - 14 * k, y - 3 * k); c.quadraticCurveTo(x - 6 * k, y - 10 * k, x, y); c.quadraticCurveTo(x + 6 * k, y - 10 * k, x + 14 * k, y - 3 * k); c.stroke(); } },
  gokkusagi: c => { ["#d9534a", "#eda13a", "#5fa85a", "#4f8fc4"].forEach((r, i) => { c.strokeStyle = r; c.lineWidth = 3.6; c.beginPath(); c.arc(24, 36, 20 - i * 3.6, Math.PI, 0); c.stroke(); }); BULUT(c, 9, 37, .5, "#aebac3"); BULUT(c, 39, 37, .5, "#aebac3"); },
};
export function havaResmi(ad, boy = 34) { const e = document.createElement("canvas"), n = Math.min(3, Math.ceil(globalThis.devicePixelRatio || 1)); e.width = e.height = boy * n; e.className = "havaResmi"; e.style.width = e.style.height = boy + "px"; const c = e.getContext("2d"); c.scale(boy * n / 48, boy * n / 48); (CIZ[ad] ?? CIZ.acik)(c); return e; }
export const VAR = Object.keys(CIZ);
