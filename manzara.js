// Camın dışı: bölgenin gerçek sokağı (sokak.js) bir kez üç boyutlu çizilir, resmi pencerenin arkasına konur. Her karede yeniden çizilmez.
import * as T from "three"; import * as P from "./parca.js"; import * as V from "./evler.js"; import { BLOK, BOLGELER, KOSU, tepeler } from "./sokak.js";
import { golgeBirak } from "./bellek.js";
const { koy, tuval } = P, EN = 1280, BOY = 640;
const HAVA = { sis: "#e9dcc6", gok: ["#4f9fd0", "#9fd0e2", "#f4e2c4"], tepe: ["#c9c3b4", "#b5b8a0"], ev: "#e6cba6", fener: 0 };
// Bakış: [göz, bakılan yer]. Müşteri ortayı kapatır, iki yan ve gökyüzü görünür
const BAKIS = { mahalle: [[.7, 1.75, .6], [-.1, 2.5, -9]], meydan: [[-.6, 1.75, .6], [.15, 2.6, -9]], sahil: [[.9, 1.9, .6], [-.9, 2.1, -9]], hava: [[-.4, 1.9, .6], [.3, 2.5, -9]], koy: [[.5, 1.9, .6], [0, 2.1, -9]] };
export function sokakManzarasi(r, M, sube) {
  const ad = BOLGELER[sube] ?? "mahalle", Y = KOSU[ad], H = { ...HAVA, ...Y.renk?.gunduz }, R = V.boyaKutusu(M), s = new T.Scene(), cam = new T.PerspectiveCamera(50, EN / BOY, .1, 160), [goz, bak] = BAKIS[ad]; cam.position.set(...goz); cam.lookAt(...bak); s.fog = new T.Fog(H.sis, 24, 78); s.background = new T.Color(H.sis);
  s.add(new T.HemisphereLight("#dfeefa", "#7a5c48", 1.35)); const g = new T.DirectionalLight("#ffe6c0", 3.4); g.position.set(-5, 11, 6); g.target.position.set(0, 0, -10); g.castShadow = true; g.shadow.mapSize.set(2048, 2048); Object.assign(g.shadow.camera, { left: -14, right: 14, top: 16, bottom: -16, near: 1, far: 60 }); g.shadow.bias = -.002; g.shadow.normalBias = .03; s.add(g, g.target);
  const yol = tuval(512, 512, Y.yol); yol.wrapS = yol.wrapT = T.RepeatWrapping; yol.repeat.set(1, 92 / 3.9); const yer = koy(new T.Mesh(new T.PlaneGeometry(3.9, 92), new T.MeshStandardMaterial({ map: yol, roughness: .92 })), 0, 0, -36, -Math.PI / 2); yer.receiveShadow = true; s.add(yer);
  const u = V.tohumlu(9), gokResmi = tuval(1536, 1024, c => { const a = c.createLinearGradient(0, 420, 0, 1024); a.addColorStop(0, H.gok[0]); a.addColorStop(.4, H.gok[1]); a.addColorStop(.72, H.gok[2]); c.fillStyle = a; c.fillRect(0, 0, 1536, 1024); for (const [x, y, q] of [[600, 700, 1], [930, 640, 1.2], [760, 560, .8], [420, 610, 1.3], [1130, 720, 1]]) for (const [m, n, k] of [[0, 0, 26], [-32, 8, 18], [32, 7, 20], [60, 12, 12], [-57, 13, 11]]) { c.fillStyle = "#fffaf0"; c.beginPath(); c.arc(x + m * q, y + n * q, k * q, 0, 7); c.fill(); } Y.gok ? Y.gok(c, H, u, false) : tepeler(c, H, u, true); });
  s.add(koy(new T.Mesh(new T.PlaneGeometry(165, 110), new T.MeshBasicMaterial({ map: gokResmi, fog: false })), 0, 43, -92)); const z = Y.zemin?.(R); if (z) { s.add(z.g); z.g.children.forEach(x => x.receiveShadow = true); }
  for (let i = 0; i < 5; i++) s.add(koy(Y.blok(R, i % 4).g, 0, 0, 2 - i * BLOK));
  const h = new T.WebGLRenderTarget(EN, BOY, { type: T.HalfFloatType, samples: 4 }), once = r.getRenderTarget(); r.setRenderTarget(h); r.clear(); r.render(s, cam); r.setRenderTarget(once);
  s.traverse(x => { x.geometry?.dispose(); if (x.material?.map) { x.material.map.dispose(); x.material.dispose(); } }); golgeBirak(g); return h.texture;
}
