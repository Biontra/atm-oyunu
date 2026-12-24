// Köydeki kumbaranın bozuklukları: serpiştirme (saf) ve çizim. Ölçüler 340 birim genişliğinde bir tepsiye göre, ışık hep sol üstten
export const YARI = { 5: 21, 2: 18.5, 1: 15.5, dugme: 16.5, kapak: 19, jeton: 17.5, yabanci: 18 };
const METAL = { bakir: ["#ffd9b8", "#d07c48", "#8d4622", "#5a2a12"], gumus: ["#ffffff", "#c3cacb", "#7f898d", "#4d565a"], altin: ["#fff3bd", "#e0b042", "#9a6c1b", "#63430d"], pirinc: ["#fbeaa8", "#c9a24a", "#846421", "#57410f"], kemik: ["#e2a566", "#b06f35", "#7a4619", "#4b2a0e"] };
const TUR = { 5: ["altin", "5"], 2: ["gumus", "2"], 1: ["bakir", "1"], yabanci: ["gumus", "3"], jeton: ["pirinc"], dugme: ["kemik"], kapak: ["altin"] }, TAM = Math.PI * 2;
// Tohumdan yerler: rastgele at, sonra birbirini iten parçalar aralansın. Aynı tohum aynı tepsi
export function serpme(p, tohum, en, boy) {
  let t = tohum | 0; const z = () => { t = t + 0x6d2b79f5 | 0; let x = Math.imul(t ^ t >>> 15, 1 | t); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  const L = []; for (const k of p) { let en_ = -1, yer; for (let n = 0; n < 7; n++) { const x = 24 + z() * (en - 48), y = 24 + z() * (boy - 50), u = Math.min(1e4, ...L.map(a => Math.hypot(a.x - x, a.y - y))); if (u > en_) { en_ = u; yer = { x, y }; } } L.push({ r: YARI[k], ...yer, aci: (z() - .5) * 1.5, yat: .84 + z() * .11 }); }
  for (let n = 0; n < 160; n++) { for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], u = Math.hypot(b.x - a.x, b.y - a.y) || .01, ist = (a.r + b.r) * 1.02 + 2; if (u < ist) { const k = (ist - u) / 2 / u, dx = (b.x - a.x || .01) * k, dy = (b.y - a.y) * k; a.x -= dx; a.y -= dy; b.x += dx; b.y += dy; } } for (const a of L) { a.x = Math.min(en - a.r - 7, Math.max(a.r + 7, a.x)); a.y = Math.min(boy - a.r - 10, Math.max(a.r + 6, a.y)); } }
  return L;
}
// Dokunulan parça. Para olmayanın dokunma alanı en az 48 px, gerçek paranın tam ortasına basılmadıkça
export function vurulan(p, yer, varMi, x, y) {
  const u = i => Math.hypot(yer[i].x - x, yer[i].y - y), L = p.map((_, i) => i).filter(varMi).sort((a, b) => u(a) - u(b)), cop = L.find(i => typeof p[i] === "string"), para = L.find(i => typeof p[i] === "number");
  if (cop !== undefined && u(cop) <= 24 && !(para !== undefined && u(para) < yer[para].r * .5)) return cop; return para !== undefined && u(para) <= yer[para].r + 3 ? para : -1;
}
const daire = (g, r, x = 0, y = 0) => { g.beginPath(); g.arc(x, y, r, 0, TAM); }, saten = (g, [p, o, k], guc = 1) => { if (!g.createConicGradient) { const d = g.createLinearGradient(-15, -15, 15, 15); d.addColorStop(0, p); d.addColorStop(.5, o); d.addColorStop(1, k); return d; } const d = g.createConicGradient(-2.36, 0, 0); for (const [a, r] of [[0, p], [.1, o], [.27, k], [.4, o], [.5, guc > .5 ? p : o], [.6, o], [.76, k], [.9, o], [1, p]]) d.addColorStop(a, r); return d; };
const oyuk = (g, [p, , k], r) => { g.lineWidth = r * .06; g.strokeStyle = k; daire(g, r); g.stroke(); g.save(); g.globalAlpha *= .75; g.strokeStyle = p; g.beginPath(); g.arc(0, 0, r * .955, .2, 1.4 + 1.2); g.stroke(); g.restore(); };
function rakam(g, y, [p, , , c], r, aci) { g.font = `800 ${r * 1.24}px "Barlow Condensed","Arial Narrow",system-ui,sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; for (const [u, renk] of [[r * .06, p], [-r * .03, p], [0, c]]) { g.save(); g.translate(u, u); g.rotate(aci); g.fillStyle = renk; g.fillText(y, 0, r * .07); g.restore(); } }
// x, y: üst yüzün ortası. yat: basıklık (1 tepeden), kalin: kenar yüksekliği, golge: 0 ise gölgesiz
export function paraCiz(g, tur, x, y, { r = YARI[tur], aci = 0, yat = .92, golge = 1, alfa = 1 } = {}) {
  const [ad, sayi] = TUR[tur], m = METAL[ad], disli = tur === "kapak", kalin = r * (disli ? .24 : tur === "dugme" ? .15 : .19), cevre = (a, k = 1) => { g.beginPath(); if (!disli) return g.ellipse(0, a, r * k, r * yat * k, 0, 0, TAM); for (let i = 0; i <= 84; i++) { const b = i / 84 * TAM, u = r * k * (1 + .055 * Math.cos(b * 21)); g.lineTo(Math.cos(b + aci) * u, a + Math.sin(b + aci) * u * yat); } g.closePath(); };
  g.save(); g.globalAlpha *= alfa; g.translate(x, y); if (golge) { const d = g.createRadialGradient(3.5, kalin + 4, r * .55, 3.5, kalin + 4, r * 1.28); d.addColorStop(0, `rgba(0,0,0,${.6 * golge})`); d.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = d; daire(g, r * 1.3, 3.5, kalin + 4); g.fill(); }
  // Kenar: alttaki yüz ile üstteki arası, dikine tırtık
  const yan = g.createLinearGradient(-r, 0, r, 0); yan.addColorStop(0, m[2]); yan.addColorStop(.28, m[1]); yan.addColorStop(.5, m[2]); yan.addColorStop(1, m[3]); g.fillStyle = yan; cevre(kalin); g.fill(); if (!disli) g.fillRect(-r, 0, r * 2, kalin); else for (let i = 1; i < 4; i++) { cevre(kalin * i / 4); g.fill(); }
  if (tur !== "dugme" && !disli) { g.strokeStyle = m[3]; g.lineWidth = .55; g.beginPath(); for (let i = 1; i < 22; i++) { const b = Math.PI * i / 22, u = -Math.cos(b) * r, v = Math.sin(b) * r * yat; g.moveTo(u, v); g.lineTo(u, v + kalin); } g.stroke(); }
  // Üst yüz
  g.save(); if (disli) { cevre(0); g.fillStyle = saten(g, m); g.fill(); g.strokeStyle = m[3]; g.lineWidth = .5; g.beginPath(); for (let i = 0; i < 21; i++) { const b = (i + .5) / 21 * TAM + aci; g.moveTo(Math.cos(b) * r * .78, Math.sin(b) * r * .78 * yat); g.lineTo(Math.cos(b) * r * .97, Math.sin(b) * r * .97 * yat); } g.stroke(); } g.scale(1, yat);
  if (!disli) { daire(g, r); g.fillStyle = saten(g, m); g.fill(); g.strokeStyle = m[0]; g.lineWidth = .7; g.globalAlpha *= .8; g.beginPath(); g.arc(0, 0, r - .4, 2.7, 5.2); g.stroke(); g.globalAlpha = alfa; }
  const ic = (R, M) => { const d = g.createLinearGradient(-R * .8, -R * .8, R * .8, R * .8); d.addColorStop(0, M[2]); d.addColorStop(.32, M[1]); d.addColorStop(.62, M[0]); d.addColorStop(.72, M[1]); d.addColorStop(1, M[1]); daire(g, R); g.fillStyle = d; g.fill(); oyuk(g, M, R); };
  if (tur === 5) { ic(r * .86, m); ic(r * .64, METAL.gumus); rakam(g, sayi, METAL.gumus, r * .8, aci); }
  else if (sayi) { ic(r * .84, m); g.fillStyle = m[2]; for (let i = 0; i < 30; i++) daire(g, r * .028, Math.cos(i / 30 * TAM) * r * .75, Math.sin(i / 30 * TAM) * r * .75), g.fill(); rakam(g, sayi, m, r * .92, aci); }
  else if (tur === "dugme") { ic(r * .7, m); g.rotate(aci); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { daire(g, r * .145, u * r * .23 + .5, v * r * .23 + .6); g.fillStyle = m[0]; g.fill(); daire(g, r * .145, u * r * .23, v * r * .23); g.fillStyle = "#160c05"; g.fill(); } }
  else if (tur === "jeton") { ic(r * .84, m); g.strokeStyle = m[2]; g.lineWidth = r * .05; g.beginPath(); for (let i = 0; i < 16; i++) { const b = i / 16 * TAM + aci; g.moveTo(Math.cos(b) * r * .5, Math.sin(b) * r * .5); g.lineTo(Math.cos(b) * r * .72, Math.sin(b) * r * .72); } g.stroke(); daire(g, r * .37); g.fillStyle = m[2]; g.fill(); daire(g, r * .32, .4, .5); g.fillStyle = "#0b1d1a"; g.fill(); g.strokeStyle = m[0]; g.lineWidth = .8; g.beginPath(); g.arc(0, 0, r * .35, .2, 2); g.stroke(); }
  else { ic(r * .72, METAL.gumus); g.rotate(aci); g.fillStyle = "#a5463a"; g.beginPath(); for (let i = 0; i < 10; i++) { const b = i / 10 * TAM - Math.PI / 2, u = r * (i % 2 ? .2 : .47); g.lineTo(Math.cos(b) * u, Math.sin(b) * u); } g.fill(); g.rotate(-aci); }
  daire(g, r); g.clip(); const par = g.createLinearGradient(-r, -r, r * .5, r * .5); par.addColorStop(.16, "rgba(255,255,255,0)"); par.addColorStop(.33, `rgba(255,255,255,${tur === "dugme" ? .2 : .42})`); par.addColorStop(.46, "rgba(255,255,255,0)"); g.fillStyle = par; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); g.restore();
}
// Çuha tepsi; altında ayrılanların gözü
export function tepsiCiz(g, en, boy, goz, ust = 0) {
  const kutu = (y, h, ust, alt) => { const d = g.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, ust); d.addColorStop(1, alt); g.fillStyle = "#c9d0cd"; g.beginPath(); g.roundRect(0, y, en, h, 9); g.fill(); g.fillStyle = "#6f7a78"; g.beginPath(); g.roundRect(1.5, y + 1.5, en - 3, h - 2.5, 8); g.fill(); g.fillStyle = d; g.beginPath(); g.roundRect(3.5, y + 4, en - 7, h - 7, 6.5); g.fill(); g.save(); g.clip(); const i = g.createLinearGradient(0, y + 4, 0, y + 14); i.addColorStop(0, "rgba(0,0,0,.55)"); i.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = i; g.fillRect(0, y, en, 16); g.restore(); };
  kutu(ust, boy, "#1c443d", "#2b6156"); if (goz) kutu(boy + 5, goz, "#3a2420", "#523029");
}
