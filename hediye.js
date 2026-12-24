// Fişe not yazdığın insanların bıraktıkları: para yuvasının üstünde, küçük bir rafta durur. Her biri kendi çalışır parçası
import * as T from "three";
import { cubuk, koy, kure, kutu, sekil, silindir, tuval } from "./parca.js";
const PI = Math.PI, kagit = (w, h, ciz, en, boy) => koy(sekil(new T.BoxGeometry(en, boy, .02), new T.MeshBasicMaterial({ map: tuval(w, h, ciz) })), 0, boy / 2, 0, -.14);
const YAP = {
  // Efe: bardakta uğurlu kurşun kalem
  kalem(M) { const g = new T.Group(); g.add(koy(silindir(.15, .13, .27, M("#5f8fc9"), 20), 0, .135, 0), koy(silindir(.155, .155, .03, M("#f6efd9"), 20), 0, .2, 0)); const k = new T.Group(); k.add(koy(silindir(.042, .042, .4, M("#f2b233"), 6), 0, .2, 0), koy(silindir(.045, .045, .05, M("#c9ccd2"), 10), 0, .42, 0), koy(silindir(.042, .042, .06, M("#d4708a"), 10), 0, .47, 0)); koy(k, .02, .06, 0, 0, 0, -.2); g.add(k); return g; },
  // Nazlı ile Kerem: vazoda tek çiçek, hafifçe sallanır
  vazo(M) { const g = new T.Group(), v = sekil(new T.LatheGeometry([[0, 0], [.1, 0], [.14, .1], [.11, .22], [.06, .28], [.085, .33]].map(p => new T.Vector2(...p)), 22), M("#e9f0ea")); const c = new T.Group(); c.add(cubuk([0, 0, 0], [.02, .3, 0], .013, M("#4f8f5a")), koy(kure(.045, M("#f2c14e")), .02, .33, .03)); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2, y = kure(.052, M("#e2607e")); y.scale.set(1, 1, .5); c.add(koy(y, .02 + Math.cos(a) * .075, .33 + Math.sin(a) * .075, 0)); } koy(c, 0, .28, 0); g.add(v, c); g.canli = t => c.rotation.z = Math.sin(t * 1.3) * .07; return g; },
  // Halil Dede: deniz kabuğu
  kabuk(M) { const g = new T.Group(), a = M("#f3c9a5"), b = M("#e39a78"); for (let i = 0; i < 7; i++) { const u = (i - 3) * .3, d = kure(.09, i % 2 ? b : a); d.scale.set(.62, 2.1, .5); g.add(koy(d, Math.sin(u) * .13, .05 + Math.cos(u) * .14, 0, 0, 0, -u)); } g.add(koy(kutu(.17, .07, .09, b, .03), 0, .04, .01)); return g; },
  // Elif: düğünden gelen kart
  kart() { return kagit(192, 140, c => { c.fillStyle = "#fffaf0"; c.fillRect(0, 0, 192, 140); c.fillStyle = "#7fc4dc"; c.fillRect(8, 8, 176, 124); c.fillStyle = "#f7d9a8"; c.fillRect(8, 98, 176, 34); c.fillStyle = "#fffaf0"; c.beginPath(); c.moveTo(34, 52); c.lineTo(122, 38); c.lineTo(142, 24); c.lineTo(148, 26); c.lineTo(138, 46); c.lineTo(96, 56); c.lineTo(76, 82); c.lineTo(66, 82); c.lineTo(74, 60); c.lineTo(40, 60); c.fill(); c.fillStyle = "#c4473a"; c.font = "800 32px 'Barlow Condensed',Arial"; c.textAlign = "center"; c.fillText("İNDİM!", 96, 126); }, .46, .335); },
  // Dursun Amca: kendi eliyle yazdığı ilk mektup
  mektup(M) { const g = new T.Group(); g.add(koy(kutu(.44, .38, .035, M("#8d5a34"), .015), 0, .185, -.03, -.14), kagit(192, 160, c => { c.fillStyle = "#fffdf4"; c.fillRect(0, 0, 192, 160); c.strokeStyle = "#b9cfe0"; c.lineWidth = 2; for (let y = 34; y < 160; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(192, y); c.stroke(); } c.strokeStyle = "#26415c"; c.lineWidth = 8; c.lineCap = c.lineJoin = "round"; const H = { S: [[34, 8, 10, 4, 8, 24, 32, 30, 30, 52, 4, 50]], A: [[2, 52, 18, 4, 36, 54], [8, 36, 30, 34]], "Ğ": [[34, 14, 10, 8, 4, 32, 14, 52, 34, 46, 32, 32, 22, 32], [10, -8, 20, -2, 30, -9]], O: [[18, 4, 4, 18, 6, 44, 22, 54, 36, 38, 34, 14, 18, 4]], L: [[6, 4, 8, 52, 32, 50]] }; const yaz = (L, x, y) => [...L].forEach((h, i) => H[h].forEach(p => { c.beginPath(); for (let k = 0; k < p.length; k += 2) c.lineTo(x + i * 48 + p[k], y + (i % 2 ? 4 : 0) + p[k + 1]); c.stroke(); })); yaz("SAĞ", 24, 18); yaz("OL", 50, 92); }, .37, .31)); return g; },
};
export const HEDIYELER = Object.keys(YAP);
export function hediyeRafi(M) {
  const g = new T.Group(), x = {}; HEDIYELER.forEach((k, i) => { const y = YAP[k](M); y.visible = false; koy(y, (i - 2) * .56, 0, 0); g.add(y); x[k] = y; });
  let yeni = null, sn = 0; g.goster = (L, dt, t) => { for (const k of HEDIYELER) { const y = x[k], v = L.includes(k); if (v && !y.visible && y.ilk) { yeni = y; sn = 0; } y.visible = v; y.ilk = true; y.canli?.(t); } if (yeni) { sn += dt; yeni.scale.setScalar(sn < .5 ? .2 + 1.05 * Math.sin(Math.min(1, sn / .4) * PI / 2) : 1); if (sn > .5) { yeni.scale.setScalar(1); yeni = null; } } }; return g;
}
