// Makinenin içi. Kuralları bilmez: durumu okur (guncelle) ve olayları canlandırır (olay).
import * as T from "three";
import * as P from "./parca.js";
import { istenen } from "./kurallar.js";
const { koy, kutu, kure, kapsul, silindir, sekil, cubuk, kablo, tuval } = P;
const Z_DUVAR = -3, Z_ADAM = .7, Z_YUVA = -1.75;
const KISILER = [
  { ten: "#e3ab84", ust: "#d98a2b", sac: "#3a2a22" }, { ten: "#e8b795", ust: "#4f7f74", sac: "#d8d2c8", gozluk: true, topuz: true },
  { ten: "#b97a52", ust: "#7d5a94", sac: "#241a17", uzun: true }, { ten: "#e6b08c", ust: "#3f6f9c", sac: "#6e3f22", sakal: true },
  { ten: "#d49a70", ust: "#b8493c", sac: "#2b201c", bere: "#3f8f86" }, { ten: "#edc0a0", ust: "#c9a13b", sac: "#b5562b", uzun: true, gozluk: true },
  { ten: "#c98a62", ust: "#5b6b77", sac: "#8d8880", kel: true, sakal: true }, { ten: "#e3ab84", ust: "#c76a8a", sac: "#4a2c20", topuz: true },
];
const yaklas = (a, b, hiz, dt) => a + (b - a) * (1 - Math.exp(-hiz * dt));

export function sahneKur(canvas, E, dokunuldu) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); let oran = Math.min(devicePixelRatio, 2);
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
  const s = new T.Scene(), cam = new T.PerspectiveCamera(46, 1, .1, 80); s.background = new T.Color("#0d1012");
  const onbellek = {}, M = (renk, o) => o ? new T.MeshStandardMaterial({ color: renk, roughness: .72, ...o }) : onbellek[renk] ??= new T.MeshStandardMaterial({ color: renk, roughness: .72 });
  const MT = (renk, p = .42) => onbellek["m" + renk + p] ??= new T.MeshStandardMaterial({ color: renk, roughness: p, metalness: .6 });
  const duz = renk => new T.MeshBasicMaterial({ color: renk });

  // Işık
  s.add(new T.HemisphereLight("#b4d3e0", "#5a3420", .95));
  const lamba = new T.SpotLight("#ffc98a", 420, 30, .75, .55, 1.7); lamba.position.set(2.6, 11, 7.5); lamba.target.position.set(0, .5, 0); lamba.castShadow = true;
  lamba.shadow.mapSize.set(1024, 1024); lamba.shadow.camera.near = 3; lamba.shadow.camera.far = 24; lamba.shadow.bias = -.002; lamba.shadow.normalBias = .04; s.add(lamba, lamba.target);
  const ampul = new T.PointLight("#ffb45e", 42, 13, 1.7); ampul.position.set(2.3, 7.2, .2); s.add(ampul);
  const gun = new T.SpotLight("#d6f0ff", 120, 22, .6, .7, 1.6); gun.position.set(0, 6.8, -7.5); gun.target.position.set(0, 0, 3); s.add(gun, gun.target);
  const yuzIsigi = new T.SpotLight("#fff1d8", 170, 26, .75, .6); yuzIsigi.position.set(3, 9.5, -1.4); yuzIsigi.target.position.set(0, 4, -7); s.add(yuzIsigi, yuzIsigi.target);

  // Dışarısı
  const gok = tuval(256, 256, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, "#8fc9dc"); l.addColorStop(1, "#dff0e6"); g.fillStyle = l; g.fillRect(0, 0, w, h);
    [["#a9c7c4", 8, 118, 60], ["#c4b8a2", 66, 96, 52], ["#a7bfc9", 120, 130, 48], ["#cfae8f", 170, 104, 74]].forEach(([q, x, y, en]) => { g.fillStyle = q; g.fillRect(x, y, en, h); g.fillStyle = "rgba(255,255,255,.55)"; for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) g.fillRect(x + 7 + i * en / 3.3, y + 10 + j * 18, 8, 10); }); });
  const pist = tuval(1024, 1024, (g, w, h) => { // camdan görünen kısım: x 280-745, y 450-690
    const l = g.createLinearGradient(0, 430, 0, 610); l.addColorStop(0, "#69b1de"); l.addColorStop(1, "#fbe3bd"); g.fillStyle = l; g.fillRect(0, 0, w, h);
    g.fillStyle = "#8f9a94"; g.fillRect(0, 606, w, h); g.fillStyle = "#f6efd9"; for (let i = 0; i < 12; i++) g.fillRect(20 + i * 86, 648, 50, 8);
    g.fillStyle = "#eef0ea"; g.fillRect(322, 508, 22, 100); g.beginPath(); g.moveTo(300, 476); g.lineTo(366, 476); g.lineTo(352, 512); g.lineTo(314, 512); g.fill(); g.fillStyle = "#3f5f70"; g.fillRect(306, 482, 54, 16); g.fillStyle = "#c4473a"; g.fillRect(329, 456, 8, 20); // kule
    g.fillStyle = "#f7f5ee"; g.beginPath(); g.ellipse(650, 586, 120, 20, 0, 0, 7); g.fill(); g.fillStyle = "#c4473a"; g.beginPath(); g.moveTo(712, 578); g.lineTo(748, 510); g.lineTo(772, 510); g.lineTo(762, 580); g.fill(); g.fillRect(540, 590, 218, 5); g.fillStyle = "#3f5f70"; for (let i = 0; i < 9; i++) g.fillRect(562 + i * 17, 576, 8, 8); // park etmiş uçak
  });
  const arka = koy(new T.Mesh(new T.PlaneGeometry(22, 22), new T.MeshBasicMaterial({ map: gok })), 0, 5, -13); s.add(arka);
  const ucak = new T.Group(), ak = new T.MeshBasicMaterial({ color: "#fbf8f0" }), kirmizi = new T.MeshBasicMaterial({ color: "#c4473a" }); ucak.add(koy(kapsul(.34, 2.4, ak), 0, 0, 0, 0, 0, Math.PI / 2), koy(kutu(.7, .08, 3, ak, .03), .1, -.05, 0), koy(kutu(.5, .85, .09, kirmizi, .04), 1.35, .5, 0, 0, 0, -.3), koy(kutu(.4, .06, 1.1, kirmizi, .03), 1.4, .1, 0)); ucak.scale.setScalar(.5); ucak.visible = false; s.add(ucak);

  // Duvarlar
  s.add(koy(kutu(9, .4, 16, MT("#6a645c", .6)), 0, -.2, 3)); for (let i = 0; i < 9; i++) s.add(koy(kutu(8.6, .03, .05, M("#23201d"), .01), 0, .01, -2.6 + i * 1.2));
  for (const x of [-1, 1]) { s.add(koy(kutu(.3, 14, 16, MT("#56666a")), x * 3.4, 6.8, 3)); for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) s.add(koy(kure(.07, MT("#8d999b")), x * 3.22, 1.2 + i * 1.5, -2 + j * 1.6)); }
  const W = MT("#64757a"), W2 = MT("#56666b"), z = Z_DUVAR;
  s.add(koy(kutu(7, .95, .4, W2), 0, .45, z), koy(kutu(1.6, 1, .4, W), -2.7, 1.42, z), koy(kutu(1.6, 1, .4, W), 2.7, 1.42, z), koy(kutu(7, .85, .4, W), 0, 2.32, z), koy(kutu(.75, 3.6, .4, W), -3.1, 4.5, z), koy(kutu(.75, 3.6, .4, W), 3.1, 4.5, z), koy(kutu(7, 5, .4, W), 0, 8.75, z));
  const pirinc = MT("#c98f3c", .3); for (const [w, h, x, y] of [[5.9, .16, 0, 2.75], [5.9, .16, 0, 6.25], [.16, 3.6, -2.75, 4.5], [.16, 3.6, 2.75, 4.5], [3.9, .13, 0, .92], [3.9, .13, 0, 1.92]]) s.add(koy(kutu(w, h, .2, pirinc, .05), x, y, z + .25));
  ["#b8402f", "#31577a", "#c9a13b"].forEach((q, i) => s.add(kablo([[-3.15, 12, -1 + i * .4], [-3.0 + i * .1, 7, -1.4 + i * .5], [-3.15, 3.8, -.6 + i * .5], [-3.05, .1, .2 + i * .5]], .07, M(q))));
  s.add(cubuk([2.3, 7.9, .2], [2.3, 14, .2], .035, M("#1b1a19"))); s.add(koy(silindir(.12, .16, .26, pirinc), 2.3, 7.75, .2)); s.add(koy(kure(.24, duz("#ffe2a0")), 2.3, 7.45, .2));
  // Tabela yükseltmesi: pencerenin çevresindeki ampuller seviyeyle yanar
  const sonuk = M("#4b3f30"), yanik = duz("#ffd36b"), tabela = [];
  for (let i = 0; i < 12; i++) { const a = koy(new T.Mesh(new T.SphereGeometry(.1, 14, 10), sonuk), -2.64 + (i % 6) * 1.056, i < 6 ? 6.52 : 2.5, z + .34); tabela.push(a); s.add(a); }

  // Ekran
  const ek = document.createElement("canvas"); ek.width = 768; ek.height = 320; const ekDoku = new T.CanvasTexture(ek); ekDoku.colorSpace = T.SRGBColorSpace; let ekSon = "";
  s.add(koy(kutu(3.7, 1.62, .22, MT("#2c3436"), .08), 0, 7.62, -2.2, .1)); s.add(koy(new T.Mesh(new T.PlaneGeometry(3.42, 1.42), new T.MeshBasicMaterial({ map: ekDoku, toneMapped: false })), 0, 7.63, -2.07, .1)); for (const x of [-1.3, 1.3]) s.add(cubuk([x, 8.4, -2.3], [x, 13, -2.3], .04, M("#1b1a19")));
  function ekranCiz(buyuk, kucuk, sabir, renk) {
    const n = Math.ceil(sabir * 24), a = buyuk + kucuk + n + renk; if (a === ekSon) return; ekSon = a; const g = ek.getContext("2d"), w = 768, h = 320;
    g.fillStyle = "#0d1c18"; g.fillRect(0, 0, w, h); g.fillStyle = "#15291f"; for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 2);
    const q = sabir > .5 ? "#8ff0b0" : sabir > .22 ? "#ffc861" : "#ff7a5c"; g.fillStyle = renk && sabir > .5 ? renk : q; g.textAlign = "center"; g.font = "800 208px 'Barlow Condensed',Helvetica,Arial"; g.fillText(buyuk, w / 2, 186); g.font = "600 46px 'Barlow Condensed',Helvetica,Arial"; g.fillText(kucuk, w / 2, 244);
    for (let i = 0; i < 24; i++) { g.fillStyle = i < n ? q : "#23392f"; g.fillRect(36 + i * 29.2, 272, 23, 20); } ekDoku.needsUpdate = true;
  }

  // Kur tabelası: yalnız havalimanında, pencereyle yuva arasında
  const kt = document.createElement("canvas"); kt.width = 1024; kt.height = 150; const ktDoku = new T.CanvasTexture(kt); ktDoku.colorSpace = T.SRGBColorSpace; let ktSon = "", ktYan = 0;
  const kurTabela = new T.Group(); kurTabela.add(kutu(4.7, .72, .12, MT("#2c3436"), .05), koy(new T.Mesh(new T.PlaneGeometry(4.56, .62), new T.MeshBasicMaterial({ map: ktDoku, toneMapped: false })), 0, 0, .07)); koy(kurTabela, 0, 2.34, -2.55, -.1); kurTabela.visible = false; s.add(kurTabela);
  function kurCiz(kur, parlak) {
    const a = kur + "/" + parlak; if (a === ktSon) return; ktSon = a; const g = kt.getContext("2d"); g.fillStyle = parlak ? "#ffc861" : "#0d1418"; g.fillRect(0, 0, 1024, 150); g.fillStyle = parlak ? "#1d1408" : "#ffc861"; g.textAlign = "center"; g.font = "800 82px 'Barlow Condensed',Helvetica,Arial";
    E.doviz.paralar.forEach((p, j) => g.fillText(`1 ${p.ad.toLocaleUpperCase("tr")} = ${kur[j]} L`, 262 + j * 500, 104)); ktDoku.needsUpdate = true;
  }

  // Kasetler: önde, parmağın altında
  const nGeo = new T.BoxGeometry(1, 1, .5), krem = M("#f6efd9"), notMat = E.banknotlar.map(d => { const y = new T.MeshStandardMaterial({ map: P.banknotDoku(d), roughness: .8 }); return [krem, krem, y, krem, krem, krem]; });
  const masa = new T.Group(); koy(masa, 0, 2.24, 5.0, .47); s.add(masa); const isinHedef = [], desteler = [], EN = .6;
  masa.add(koy(kutu(6.6, .5, 1.25, M("#7a4a2e"), .08), 0, -.27, 0)); masa.add(koy(kutu(6.6, 2.6, .3, M("#5e3823"), .05), 0, -1.7, .62));
  E.banknotlar.forEach((d, i) => {
    const g = new T.Group(); g.position.x = (i - 2) * (EN + .055); masa.add(g); const renk = M(P.RENK[d]);
    g.add(koy(kutu(EN + .02, .03, .84, M("#2f2620"), .01), 0, 0, -.1)); for (const x of [-1, 1]) g.add(koy(kutu(.03, .2, .84, renk, .01), x * (EN / 2 + .01), .09, -.1));
    const n = new T.InstancedMesh(nGeo, notMat[i], 64); n.castShadow = n.receiveShadow = true; n.frustumCulled = false; g.add(n);
    const c = document.createElement("canvas"); c.width = 192; c.height = 150; const doku = new T.CanvasTexture(c); doku.colorSpace = T.SRGBColorSpace;
    g.add(koy(new T.Mesh(new T.PlaneGeometry(EN, .47), new T.MeshBasicMaterial({ map: doku, toneMapped: false })), 0, .13, .5, -.46));
    const v = koy(new T.Mesh(new T.BoxGeometry(EN + .055, 1.25, 1.35), new T.MeshBasicMaterial({ visible: false })), 0, .28, 0); v.userData.i = i; g.add(v); isinHedef.push(v);
    desteler.push({ g, n, c, doku, son: "", zipla: 0, tepe: .1, renk: P.RENK[d], d });
  });
  const Mx = new T.Matrix4(), Qx = new T.Quaternion(), Vx = new T.Vector3(), Sx = new T.Vector3(), yukari = new T.Vector3(0, 1, 0);
  function desteCiz(k, adet, tavan) {
    const a = adet + "/" + tavan; if (k.son === a) return; k.son = a; const h = Math.min(.055, .55 / tavan); k.n.count = Math.min(adet, 64);
    for (let i = 0; i < k.n.count; i++) k.n.setMatrixAt(i, Mx.compose(Vx.set(Math.sin(i * 7.3) * .012, .03 + h * (i + .5), -.1 + Math.cos(i * 4.1) * .012), Qx.setFromAxisAngle(yukari, Math.sin(i * 3.7) * .03), Sx.set(EN * .95, h * .82, 1.42)));
    k.n.instanceMatrix.needsUpdate = true; k.tepe = .05 + h * adet; const g = k.c.getContext("2d"); g.fillStyle = adet ? k.renk : "#4a4541"; g.fillRect(0, 0, 192, 150); g.fillStyle = "#fffaf0"; g.textAlign = "center";
    g.font = "800 92px 'Barlow Condensed',Helvetica,Arial"; g.fillText(k.d, 96, 76); g.font = "600 40px 'Barlow Condensed',Helvetica,Arial"; g.fillText(adet ? adet + " adet" : "bitti", 96, 114); k.doku.needsUpdate = true;
  }

  // Çalışanlar
  const adam = P.adam(M); adam.scale.setScalar(1.5); koy(adam, 0, 0, Z_ADAM); s.add(adam);
  const stajyer = P.adam(M, { stajyer: true }); stajyer.scale.setScalar(1.25); koy(stajyer, 2.45, 0, -.9, 0, -.5); stajyer.visible = false; s.add(stajyer);
  const stNot = new T.Mesh(nGeo, notMat[4]); stNot.scale.set(.6, .03, .6); koy(stNot, 0, 1.0, .5, .5); stajyer.add(stNot);

  // Dev müşteriler ve öndekinin parmakları
  const havuz = KISILER.map(o => { const m = P.musteri((renk, a) => new T.MeshStandardMaterial({ color: renk, roughness: .75, ...a }), o); m.scale.setScalar(1.75); m.traverse(x => { x.castShadow = false; x.receiveShadow = false; }); m.visible = false; m.position.set(9, 0, -6); s.add(m); return { m, o, no: null, durum: "bos", ruh: 0, t: 0 }; });
  const YER = [[0, -.35, -5.6, 1.75], [2.45, .05, -7.9, 1.6], [-2.45, .2, -8.3, 1.6], [1.35, 1.3, -10, 1.6], [-1.35, 1.45, -10.4, 1.6]];
  const elMat = new T.MeshStandardMaterial({ color: "#e3ab84", roughness: .7 }), el = new T.Group(); for (let i = 0; i < 4; i++) { const p = new T.Group(); p.add(koy(kapsul(.2, 1.3, elMat), 0, 0, 0, Math.PI / 2 + .1), koy(kutu(.23, .05, .26, M("#f3cdb0"), .025), 0, .13, .66, .12)); koy(p, -.68 + i * .45, -Math.abs(i - 1.5) * .05, i === 0 || i === 3 ? -.25 : 0); el.add(p); } koy(el, 0, 1.38, -5); s.add(el);

  // Eldeki ve uçan banknotlar: her biri hedefini kovalar
  const ucan = []; function banknotAt(i, yer) { const m = new T.Mesh(nGeo, notMat[i]); m.castShadow = true; m.scale.set(.6, .02, .6); m.position.copy(yer); m.rotation.set(.42, 0, 0); s.add(m); const b = { m, i, tur: "el", t: 0, hiz: new T.Vector3(0, 5, 0) }; ucan.push(b); return b; }
  const tepe = i => masa.localToWorld(new T.Vector3(desteler[i].g.position.x, desteler[i].tepe, -.1));
  // Yatırılan banknotlar: incelensin diye büyük kartlar halinde dizilir
  const kartlar = [], kartGeo = new T.BoxGeometry(1.36, .68, .03), kartMat = {}, damga = tuval(256, 128, (g) => { g.strokeStyle = g.fillStyle = "#c2261a"; g.lineWidth = 9; g.strokeRect(10, 18, 236, 92); g.font = "800 84px 'Barlow Condensed',Helvetica,Arial"; g.textAlign = "center"; g.fillText("SAHTE", 128, 93); });
  const damgaMat = new T.MeshBasicMaterial({ map: damga, transparent: true, depthTest: false, toneMapped: false }); let kartNo = null;
  function kartDiz(m) { kartNo = m.no; const n = m.deste.length, en = n > 4 ? 3 : 2;
    m.deste.forEach((x, j) => { const yuzey = kartMat[x.i + "/" + x.sahte] ??= new T.MeshBasicMaterial({ map: P.banknotDoku(E.banknotlar[x.i], x.sahte), color: "#f2ece0" }), k = new T.Mesh(kartGeo, [krem, krem, krem, krem, yuzey, krem]), d = new T.Mesh(new T.PlaneGeometry(1.15, .56), damgaMat); d.position.z = .03; d.rotation.z = .16; d.renderOrder = 5; d.visible = false; k.add(d); k.userData.kart = j; k.position.set(0, 1.42, -3.6); k.scale.setScalar(.4); s.add(k);
      const satir = Math.floor(j / en), sutun = j - satir * en, satirda = Math.min(en, n - satir * en); kartlar.push({ m: k, d, j, i: x.i, tur: "dur", t: -j * .07, olc: en === 2 ? 1.38 : 1, x: (sutun - (satirda - 1) / 2) * (en === 2 ? 1.97 : 1.44), y: en === 2 ? 3.8 - satir * 1.03 : 3.7 - satir * .77 }); }); }
  const kartDagit = m => { kartlar.forEach(k => { if (k.tur !== "dur") return; k.tur = m && !m.deste[k.j]?.ayrildi ? "kasa" : "yuva"; k.t = 0; }); kartNo = null; };
  // Altınlar ve sevinç konfetisi
  const ALTIN = 60, altin = new T.InstancedMesh(new T.CylinderGeometry(.13, .13, .04, 18), MT("#f2c14e", .25), ALTIN), al = Array.from({ length: ALTIN }, () => ({ t: 9, p: new T.Vector3(0, -9, 0), v: new T.Vector3(), d: 0 })); altin.frustumCulled = false; altin.castShadow = true; s.add(altin); let alSira = 0;
  function altinSac(n, x, y, zz) { for (let k = 0; k < n; k++) { const a = al[alSira = (alSira + 1) % ALTIN]; a.t = 0; a.p.set(x + (Math.random() - .5) * .8, y, zz + Math.random() * .4); a.v.set((Math.random() - .5) * 3.4, 2 + Math.random() * 4, 1.2 + Math.random() * 2.6); a.d = Math.random() * 6; } }

  // Kamera: dar ekranda da pencere tam sığsın
  const BAK = new T.Vector3(0, 3.3, -1), CAM = new T.Vector3(0, 6.3, 12.6); let gen = 0, yuk = 0, sars = 0, fareX = 0;
  // Görünmesi şart olanlar (tabelanın üstü, kaset yazılarının altı, pencere eni) üst ve alt çubuğun arasına sığdırılır
  let ust = 56, alt = 84; const ucX = .2, egim = (y, z) => { const v = new T.Vector3(0, y, z).applyMatrix4(cam.matrixWorldInverse); return v.y / -v.z; };
  function boyut() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || (w === gen && h === yuk)) return; gen = w; yuk = h; r.setPixelRatio(oran); r.setSize(w, h, false);
    cam.position.copy(CAM); cam.lookAt(BAK); cam.updateMatrixWorld(); const a = egim(8.42, -2.05), b = egim(1.72, 5.62), orta = (ust + h - alt) / 2, k = Math.min(w / 2 / ucX, (h - ust - alt) / (a - b));
    cam.aspect = w / h; cam.fov = 2 * Math.atan(h / 2 / k) * 180 / Math.PI; cam.setViewOffset(w, h, 0, -Math.round(orta - h / 2 + k * (a + b) / 2), w, h); cam.updateProjectionMatrix();
  }
  const isin = new T.Raycaster(), n2 = new T.Vector2();
  canvas.addEventListener("pointerdown", e => { const k = canvas.getBoundingClientRect(); n2.set((e.clientX - k.left) / k.width * 2 - 1, -(e.clientY - k.top) / k.height * 2 + 1); isin.setFromCamera(n2, cam); const c = isin.intersectObjects(kartlar.filter(k => k.tur === "dur").map(k => k.m), false)[0]; if (c) return dokunuldu(c.object.userData.kart, true); const v = isin.intersectObjects(isinHedef)[0]; if (v) dokunuldu(v.object.userData.i); });
  canvas.addEventListener("pointermove", e => { if (e.pointerType === "mouse") fareX = e.clientX / innerWidth - .5; });

  const CAM_ICI = new T.Vector3(0, 2.3, -3), SOL = new T.Vector3(-1.95, -1.55, .9), gecici = new T.Vector3(); let ms = 0, kareSay = -60, zaman = 0, sevinc = 0, stSevinc = 0, elAt = 0, bolum = 1;
  const api = {
    // ekrandaki yer (px): arayüz uçan yazıları buraya koyar
    yer(ad) { gecici.copy(ad === "adam" ? adam.position : ad === "stajyer" ? stajyer.position : ad === "sol" ? SOL : ad === "pencere" ? CAM_ICI : tepe(+ad)); if (isNaN(+ad)) gecici.y += 2.9; gecici.project(cam); return [(gecici.x + 1) / 2 * gen, (1 - gecici.y) / 2 * yuk]; },
    olay(o) {
      if (o.tur === "banknot") { banknotAt(o.i, tepe(o.i)); desteler[o.i].zipla = 1; }
      else if (o.tur === "bos") desteler[o.i].zipla = -1;
      else if (o.tur === "geri") { const b = ucan.findLast(x => x.tur === "el" && x.i === o.i); if (b) { b.tur = "kasa"; b.t = 0; } }
      else if (o.tur === "kur") ktYan = 1.6;
      else if (o.tur === "ikmal" || o.tur === "kacti") { ucan.forEach(b => { if (b.tur === "el") { b.tur = "kasa"; b.t = 0; } }); if (o.tur === "kacti") { sars = 1; kartDagit(); } }
      else if (o.tur === "doldu") desteler.forEach(d => d.zipla = 1);
      else if (o.tur === "stajyer_bitti") { stSevinc = 1; altinSac(4, 2.3, 2.2, -.8); }
      else if (o.tur === "hedef") altinSac(ALTIN, 0, 6, 1);
      else if (o.tur === "islem") { ucan.forEach(b => { if (b.tur === "el") { b.tur = "yuva"; b.t = 0; } }); elAt = 1; const k = havuz.find(x => x.no === o.no); if (k) k.memnun = o.sonuc !== "eksik" && o.sonuc !== "haksiz";
        if (o.sonuc === "tam") { sevinc = 1; altinSac(o.bahsis ? 30 : 7, 0, 1.7, -2.4); for (let i = 0; i < (o.bahsis ? 14 : 6); i++) { const b = banknotAt(Math.floor(Math.random() * 5), gecici.set((Math.random() - .5) * 2.4, 1.5, -2.6)); b.tur = "firla"; b.hiz.set((Math.random() - .5) * 7, 6 + Math.random() * 5, 2 + Math.random() * 4); } } else sars = o.sonuc === "eksik" || o.sonuc === "haksiz" ? 1 : .35; }
    },
    guncelle(d, dt, sim) {
      boyut(); zaman += dt; const { deger } = sim, t = zaman;
      // Yavaş cihazda (saniyede 25 kareden az) çözünürlüğü, gerekirse gölgeyi düşür
      if (++kareSay > 0) ms += dt; if (kareSay === 90) { if (ms / 90 > .04) { if (oran > 1) { oran = Math.max(1, oran - .5); gen = 0; } else if (r.shadowMap.enabled) { r.shadowMap.enabled = false; lamba.castShadow = false; s.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); } } ms = kareSay = 0; }
      // Bölüm: mahalle ya da havalimanı
      if (bolum !== d.bolum) { bolum = d.bolum; arka.material.map = bolum === 2 ? pist : gok; ucak.visible = kurTabela.visible = bolum === 2; W.color.set(bolum === 2 ? "#6d7896" : "#64757a"); W2.color.set(bolum === 2 ? "#5b6582" : "#56666b"); }
      if (bolum === 2) { ktYan = Math.max(0, ktYan - dt); kurCiz(d.kur, ktYan > 0 && Math.floor(ktYan * 5) % 2 === 0); const u = (t % 16) / 16; ucak.position.set(8 - u * 16, 4.7 + u * 1.1, -11.6); ucak.rotation.z = -.09; }
      // Yatırılan kartlar
      const on = d.kuyruk[0], yatir = on?.tur === "yatir"; if (yatir && d.asama !== "gidis" && kartNo !== on.no) { kartDagit(); kartDiz(on); } else if (kartNo !== null && (!yatir || d.asama === "gidis")) kartDagit(yatir ? on : null);
      for (let i = kartlar.length - 1; i >= 0; i--) { const k = kartlar[i], p = k.m.position; k.t += dt; if (k.t < 0) continue; const ayri = k.tur === "dur" && !!on?.deste?.[k.j]?.ayrildi; k.d.visible = ayri || k.tur === "yuva" && k.d.visible;
        if (k.tur === "dur") gecici.set(k.x, k.y + (ayri ? -.04 : 0), 1.1 - k.y * .22 + (ayri ? -.1 : 0)); else if (k.tur === "kasa") gecici.copy(tepe(k.i)); else gecici.set(0, 1.42, -4.4);
        p.lerp(gecici, 1 - Math.exp(-(k.tur === "dur" ? 11 : 9) * dt)); k.m.scale.setScalar(yaklas(k.m.scale.x, k.tur === "dur" ? k.olc * (ayri ? .92 : 1) : .42, 10, dt)); k.m.rotation.x = yaklas(k.m.rotation.x, k.tur === "kasa" ? -1.1 : -.22, 10, dt); k.m.rotation.z = yaklas(k.m.rotation.z, ayri ? -.07 : 0, 12, dt);
        if (k.tur !== "dur" && k.t > .55) { s.remove(k.m); kartlar.splice(i, 1); } }
      const elinde = d.el.length || yatir && d.asama !== "gidis";
      // Adam
      const sure = deger(E, d, "paten") / 2, yol = d.asama === "gidis" ? 1 - d.kalan / sure : d.asama === "donus" ? d.kalan / sure : 0, e = yol * yol * (3 - 2 * yol), yuru = d.asama !== "hazir";
      adam.position.z = Z_ADAM + (Z_YUVA - Z_ADAM) * e; adam.position.x = yaklas(adam.position.x, yuru ? Math.sin(t * 9) * .07 : Math.sin(t * .8) * .16, 9, dt); adam.position.y = sevinc > 0 ? Math.abs(Math.sin(sevinc * 9)) * .3 * sevinc : 0; sevinc = Math.max(0, sevinc - dt * 1.1);
      adam.rotation.y = yaklas(adam.rotation.y, d.asama === "gidis" ? Math.PI : elinde && !yuru ? Math.PI * .82 : .12, 11, dt); adam.rotation.x = yaklas(adam.rotation.x, d.asama === "gidis" ? .16 : 0, 8, dt); adam.rotation.z = yuru ? Math.sin(t * 9) * .07 : 0;
      adam.kollar.forEach((k, i) => { k.rotation.x = yaklas(k.rotation.x, elinde || sevinc > 0 ? -2.95 : yuru ? -.5 + Math.sin(t * 9 + i * 3) * .5 : -.45, 14, dt); k.rotation.z = (i ? 1 : -1) * (elinde ? .1 : .16); }); adam.bas.rotation.x = elinde ? -.2 : 0;
      adam.paten.emissive.set(d.seviye.paten ? "#ff7a1a" : "#000000"); adam.paten.emissiveIntensity = Math.min(1, d.seviye.paten * .18);
      // Stajyer
      stajyer.visible = d.seviye.stajyer > 0; stSevinc = Math.max(0, stSevinc - dt); stNot.visible = !!d.stajyer; stajyer.position.y = d.stajyer ? Math.abs(Math.sin(t * 7)) * .07 : stSevinc * Math.abs(Math.sin(stSevinc * 10)) * .4; stajyer.rotation.y = d.stajyer ? -.5 + Math.sin(t * 3.2) * .5 : -.35;
      stajyer.kollar.forEach((k, i) => k.rotation.x = d.stajyer ? -1.25 + Math.sin(t * 7 + i * 3) * .18 : stSevinc > 0 ? -2.9 : -.3);
      // Kasetler
      const tavan = deger(E, d, "kaset"); desteler.forEach((k, i) => { desteCiz(k, d.ikmal ? 0 : d.kasa[i], tavan); k.zipla = Math.sign(k.zipla) * Math.max(0, Math.abs(k.zipla) - dt * 5); k.g.position.y = k.zipla > 0 ? -.09 * k.zipla : 0; k.g.rotation.z = k.zipla < 0 ? Math.sin(t * 60) * .06 * -k.zipla : 0; });
      tabela.forEach((a, i) => a.material = d.maas > 0 ? ((Math.floor(t * 7) + i) % 2 ? yanik : sonuk) : i < d.seviye.tabela * 2 && (Math.floor(t * 3) + i) % 4 ? yanik : sonuk);
      // Müşteriler
      d.kuyruk.forEach((m, i) => { let k = havuz.find(x => x.no === m.no); if (!k) { k = havuz.find(x => x.durum === "bos" && !x.m.visible) ?? havuz.find(x => x.durum === "bos"); if (!k) return; Object.assign(k, { no: m.no, durum: "kuyruk", ruh: 0, memnun: false, t: 0 }); k.m.position.set(9, 0, -9); k.m.visible = true; }
        k.sira = i; k.hedefRuh = i || m.ogretici ? 0 : 1 - m.sabir / E.musteri_sabri_sn; });
      const onde = havuz.find(k => k.durum === "kuyruk" && k.sira === 0 && d.kuyruk[0]?.no === k.no);
      havuz.forEach((k, i) => {
        if (!k.m.visible) return; k.t += dt; if (k.durum === "kuyruk" && !d.kuyruk.some(m => m.no === k.no)) { const st = d.stajyer?.no === k.no; k.durum = "gider"; k.t = 0; k.yon = st ? 1 : -1; if (!st && !k.memnun) k.hedefRuh = 1; else k.hedefRuh = 0; }
        const p = k.m.position; if (k.durum === "gider") { if (k.t > (k.memnun ? .45 : .7)) p.x += k.yon * dt * 11; p.y = -.35 + Math.abs(Math.sin(k.t * 11)) * (k.memnun ? .5 : .16); if (Math.abs(p.x) > 9) { k.m.visible = false; k.durum = "bos"; k.no = null; } }
        else { const [x, y, zz, olc] = YER[Math.min(k.sira, 4)], bekle = havuz.some(q => q.durum === "gider" && q.yon < 0 && q.m.visible && p.z < q.m.position.z - .5 && Math.abs(q.m.position.x) < 3.2); /* giden çekilmeden öne geçme */ if (!bekle) { p.x = yaklas(p.x, x, 7, dt); p.z = yaklas(p.z, zz, 6, dt); k.m.scale.setScalar(yaklas(k.m.scale.x, olc, 6, dt)); } p.y = yaklas(p.y, y + Math.sin(t * 1.4 + i) * .05, 7, dt); }
        k.ruh = yaklas(k.ruh, k.hedefRuh ?? 0, k.durum === "gider" ? 14 : 5, dt); k.m.ruh(k.ruh); k.m.bas.rotation.set(.12, Math.sin(t * .7 + i) * .1 + (k.sira ? -p.x * .06 : 0), Math.sin(t * (1 + k.ruh * 9) + i) * (.02 + k.ruh * .035));
        const bx = (adam.position.x - p.x) * .012, by = d.el.length ? -.035 : -.05; k.m.bebek.forEach((b, j) => { b.position.x = (j ? 1 : -1) * .3 + bx; b.position.y = .13 + by; });
      });
      // Parmaklar
      elAt = Math.max(0, elAt - dt * 1.6); const var_ = onde && Math.abs(onde.m.position.x) < 1.2; if (onde && elAt <= 0) elMat.color.copy(onde.m.ten.color); el.position.z = yaklas(el.position.z, elAt > .55 ? -2.1 : elAt > 0 || !var_ ? -5.4 : -2.95, elAt > .55 ? 16 : 8, dt);
      el.children.forEach((p, i) => p.rotation.x = Math.max(0, Math.sin(t * (5 + (onde?.ruh ?? 0) * 9) - i * .7)) * -.16);
      // Banknotlar
      const elde = ucan.filter(b => b.tur === "el"); elde.forEach((b, i) => { const n = elde.length, o = i - (n - 1) / 2, a = Math.min(.42, 1.7 / n); gecici.set(adam.position.x + o * a, 2.98 - o * o * .035 * Math.min(1, 5 / n) + adam.position.y, adam.position.z + .1 + i * .035); b.m.position.lerp(gecici, 1 - Math.exp(-15 * dt)); b.m.rotation.x = yaklas(b.m.rotation.x, 1.32, 13, dt); b.m.rotation.y = yaklas(b.m.rotation.y, 0, 13, dt); b.m.rotation.z = yaklas(b.m.rotation.z, 0, 13, dt); b.m.rotation.y = -o * .09; b.m.scale.set(yaklas(b.m.scale.x, 1.25, 12, dt), .02, yaklas(b.m.scale.z, 1.25, 12, dt)); });
      for (let i = ucan.length - 1; i >= 0; i--) { const b = ucan[i]; if (b.tur === "el") continue; b.t += dt; let bitti = false;
        if (b.tur === "kasa") { b.m.position.lerp(tepe(b.i), 1 - Math.exp(-14 * dt)); b.m.rotation.x = yaklas(b.m.rotation.x, .42, 12, dt); b.m.scale.set(yaklas(b.m.scale.x, .6, 12, dt), .02, yaklas(b.m.scale.z, .6, 12, dt)); bitti = b.t > .35; }
        else if (b.tur === "yuva") { gecici.set(0, 1.42, -4.6); b.m.position.lerp(gecici, 1 - Math.exp(-11 * dt)); b.m.rotation.x = yaklas(b.m.rotation.x, 0, 14, dt); bitti = b.t > .5; }
        else { b.hiz.y -= 13 * dt; b.m.position.addScaledVector(b.hiz, dt); b.m.rotation.x += dt * 7; b.m.rotation.z += dt * 5; b.m.scale.set(.6, .02, .6); bitti = b.t > 1.5; }
        if (bitti) { s.remove(b.m); ucan.splice(i, 1); } }
      al.forEach((a, i) => { if (a.t < 1.6) { a.t += dt; a.v.y -= 13 * dt; a.p.addScaledVector(a.v, dt); if (a.p.y < .06 && a.v.y < 0) { a.p.y = .06; a.v.y *= -.42; a.v.x *= .7; a.v.z *= .7; } } const o = a.t < 1.3 ? 1 : Math.max(0, 1 - (a.t - 1.3) / .3); altin.setMatrixAt(i, Mx.compose(a.p, Qx.setFromEuler(new T.Euler(a.d + a.t * 9, a.d, a.t * 6)), Sx.setScalar(o))); }); altin.instanceMatrix.needsUpdate = true;
      // Ekran ve kamera
      const m = d.kuyruk[0], sabir = m && (m.ogretici ? 1 : m.sabir / E.musteri_sabri_sn), birim = m?.doviz === undefined ? "LOPA" : E.doviz.paralar[m.doviz].ad.toLocaleUpperCase("tr"), sayi = m && String(yatir ? m.deste.reduce((a, x) => a + E.banknotlar[x.i], 0) : m.miktar ?? m.tutar), renk = yatir ? "#8fd0ff" : m?.doviz === undefined ? undefined : "#ffc861"; if (d.ikmal) ekranCiz(Math.ceil(d.ikmal), "KASETLER DOLUYOR", 1 - d.ikmal / E.ikmal_sn); else if (m && d.asama !== "gidis") ekranCiz(sayi, yatir ? "LOPA YATIRIYOR" : m.doviz !== undefined && d.seviye.cevirici ? `${birim} = ${istenen(E, d, m)} LOPA` : birim + (m.doviz === undefined ? " İSTİYOR" : " BOZDURUYOR"), sabir, renk); else if (m) ekranCiz(sayi, yatir ? "SAYILIYOR" : "PARA YOLDA", 1, renk); else ekranCiz("...", "MÜŞTERİ BEKLENİYOR", 0);
      sars = Math.max(0, sars - dt * 2.2); ampul.intensity = 42 + Math.sin(t * 9) * 1.5 - (sars > 0 && Math.sin(t * 50) > 0 ? 22 : 0); cam.position.set(CAM.x + fareX * 1.1 + Math.sin(t * 47) * .09 * sars, CAM.y + Math.sin(t * 53) * .09 * sars, CAM.z); cam.lookAt(BAK); r.render(s, cam);
    },
    // Tek banknotun ekrandaki yeri: öğretici işaret ve testler için
    kasetYeri: i => { gecici.copy(tepe(i)).project(cam); return [(gecici.x + 1) / 2 * gen, (1 - gecici.y) / 2 * yuk]; },
    kenar(u, a) { ust = u; alt = a; gen = 0; },
    kartYeri: j => { const k = kartlar.find(x => x.tur === "dur" && x.j === j); if (!k) return null; gecici.copy(k.m.position); gecici.y += .3; gecici.project(cam); return [(gecici.x + 1) / 2 * gen, (1 - gecici.y) / 2 * yuk]; },
    ekranAlti: () => { gecici.set(0, 6.72, -2.1).project(cam); return (1 - gecici.y) / 2 * yuk; },
    bilgi: () => ({ oran, golge: r.shadowMap.enabled, cizim: r.info.render.calls, ucgen: r.info.render.triangles }),
  };
  return api;
}
