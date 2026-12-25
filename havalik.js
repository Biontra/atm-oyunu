// Müşterinin havaya göre taktıkları: yağmurda başın arkasında tutulan şemsiye (sapı kimsenin yüzünün önünden geçmez), karda atkı ve bere. İlk gerektiğinde yapılır, hava açınca gizlenir
import * as T from "three"; import { koy, sekil, silindir, kure } from "./parca.js"; import { birles } from "./insan.js"; import { serit } from "./yuz.js"; import { kumasla } from "./ten.js";
const PI = Math.PI, RENK = ["#c4473a", "#2f6d8f", "#e0a02e", "#3f8a5b", "#7a4f94", "#d9718a"];
// Sekiz dilimli kubbe: kenarı dilimlerin arasında içeri çekilir, telleri içeriden görünür
function semsiye(M, renk, R = 1.42) {
  const g = new T.Group(), n = 8, U = 48, V = 10, p = [], ix = [], c = new T.Color(renk), ac = new T.Color(renk).lerp(new T.Color("#fff6e4"), .82), renkler = [];
  for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { const a = i / U * 2 * PI, t = j / V, dilim = Math.abs(Math.sin(a * n / 2)), f = t * PI * .39, r = Math.sin(f) / Math.sin(PI * .39) * R * (1 - .075 * dilim * t * t); p.push(Math.cos(a) * r, (Math.cos(f) - 1) * R * .74 - .05 * dilim * t * t * R, Math.sin(a) * r); const q = Math.floor(i / U * n) % 2 ? ac : c; renkler.push(q.r, q.g, q.b); }
  for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i; ix.push(a, a + 1, a + U + 1, a + 1, a + U + 2, a + U + 1); }
  const ge = new T.BufferGeometry(); ge.setAttribute("position", new T.Float32BufferAttribute(p, 3)); ge.setAttribute("color", new T.Float32BufferAttribute(renkler, 3)); ge.setIndex(ix); ge.computeVertexNormals();
  g.add(new T.Mesh(ge, new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: T.DoubleSide }))); const tel = new T.Group(), m = M("#5b5148"); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; tel.add(serit([[0, -.03, 0], [Math.cos(a) * R * .55, -.13 * R, Math.sin(a) * R * .55], [Math.cos(a) * R * .98, -.49 * R, Math.sin(a) * R * .98]], () => .018, m, 10, 5)); }
  tel.add(koy(silindir(.035, .035, 1.35, m, 10), 0, -.675, 0), koy(kure(.07, m), 0, .04, 0)); birles(tel, true); g.add(tel); return g;
}
function atkiVeBere(M, no) {
  const renk = RENK[no % RENK.length], m = kumasla(M(renk, { roughness: .95 }), 1, true), g = new T.Group(), t = sekil(new T.TorusGeometry(.53, .19, 14, 44), m); t.scale.set(1.02, .92, 1.16); g.add(koy(t, 0, 1.66, .03, PI / 2 + .16), serit([[.32, 1.6, .56], [.4, 1.1, .9], [.36, .35, .98]], x => .16 * (x > .96 ? .7 : 1), m, 20, 10)); return g;
}
// k: { m: müşteri ağı, no }. hava: pencere-kural.js'teki etki sayıları
export function havayaGiydir(k, hava, M, no) {
  const zar = Math.abs(Math.imul(no + 7, 0x9E3779B1) >>> 8) % 100 / 100, S = hava.ad === "yagmur" && zar < hava.semsiye, A = hava.ad === "kar" && zar < .75 && !k.o.atki;
  if (S && !k.semsiye) { const y = no % 2 ? 1 : -1; k.semsiye = koy(semsiye(M, RENK[no % RENK.length]), y * .3, 3.42, -1.32, -.42, 0, y * -.12); k.m.add(k.semsiye); } if (A && !k.atki) { k.atki = atkiVeBere(M, no); k.m.add(k.atki); }
  if (k.semsiye) k.semsiye.visible = S; if (k.atki) k.atki.visible = A; for (const x of [k.semsiye, k.atki]) x?.traverse(y => { y.castShadow = y.receiveShadow = false; });
}
