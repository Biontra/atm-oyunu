// Kâğıt para: kıvrımı ve kalınlığı olan banknot, kasetteki yığın
import * as T from "three";
export const BUKUM = .05; // eni 1 olan banknotun uçları bu kadar öne kalkar
// x: ortadan uzaklık (-.5..5). Kâğıt iki ucundan kalkar, biri ötekinden biraz fazla
export const kivrim = (x, b = BUKUM) => b * (4 * x * x + .9 * x * x * x - .3);
// Yüzü öne (kart) ya da yukarı (yatık) bakan kıvrık kâğıt; altı yüzü ayrı malzeme alır, sırası BoxGeometry gibi
export function kagitGeo(en, boy, kal, { yatik = false, bukum = BUKUM * en } = {}) {
  const g = yatik ? new T.BoxGeometry(en, kal, boy, 14, 1, 1) : new T.BoxGeometry(en, boy, kal, 14, 1, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const h = kivrim(p.getX(i) / en, bukum); if (yatik) p.setY(i, p.getY(i) + h); else p.setZ(i, p.getZ(i) + h); }
  g.computeVertexNormals(); return g;
}
// Kasetteki yığın: az banknot da kalın dursun, dolu kaset adamı ve müşterinin elini kapatmasın
export const katYuksek = tavan => Math.min(.088, .53 / Math.min(tavan, 64)), yiginUst = (adet, tavan) => .05 + katYuksek(Math.max(adet, tavan)) * Math.min(adet, 64);
// Yığının yanından görünen kâğıt kenarları
export function kenarDoku() {
  const c = document.createElement("canvas"); c.width = 128; c.height = 32; const g = c.getContext("2d"); g.fillStyle = "#efe6cd"; g.fillRect(0, 0, 128, 32);
  for (let y = 0; y < 32; y += 4) { g.fillStyle = "rgba(96,78,52,.42)"; g.fillRect(0, y, 128, 1.3); g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(0, y + 1.6, 128, 1); } g.fillStyle = "rgba(70,52,30,.5)"; g.fillRect(0, 30, 128, 2);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
// Banknotun yüzü: ışığı ve gölgeyi alır ama rengi solmaz
export const yuzMalzeme = map => new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: "#ffffff", emissiveIntensity: .5, color: "#8f8a82", roughness: .9 });
export const kenarMalzeme = () => { const map = kenarDoku(); return new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: "#ffffff", emissiveIntensity: .3, color: "#b5aea2", roughness: .95 }); };
// Büyüyen paranın arkasındaki yumuşak gölge
export function golgeDoku() {
  const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d"); g.shadowColor = "#000"; g.shadowBlur = 20; g.shadowOffsetX = 512; g.fillStyle = "#000"; g.fillRect(28 - 512, 24, 200, 80);
  return new T.CanvasTexture(c);
}
