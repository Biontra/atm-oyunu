// Makinenin içi. Kuralları bilmez: durumu okur (guncelle) ve olayları canlandırır (olay).
import { hizBekcisi } from "./hiz-bekcisi.js"; import { EKRAN, YOLDA } from "./is-panel.js"; import { hediyeRafi } from "./hediye.js"; import { hediyeler } from "./fis.js"; import { kediDurum, kediYeri } from "./kedi-kural.js";
import { eldeYer, ELDE } from "./elde.js"; import * as T from "three";
import { kagitGeo, katYuksek, kenarMalzeme, yiginUst, yuzMalzeme } from "./banknot.js"; import * as P from "./parca.js";
import { el as elYap } from "./el.js"; import { canKur } from "./can.js";
import { TEZGAH, susKur } from "./gise-susu.js"; import { GOVDE, agiz, govdeKur } from "./govde.js"; import { resimUyut, uyut } from "./bellek.js"; import { yolKur } from "./yol.js";
import { mahalleKur } from "./mahalle.js"; import { haritaEli, etikettenCek } from "./harita-eli.js";
import { salonKur } from "./salon.js";
import { insan, birles } from "./insan.js";
import { CALISAN, COCUK, KISILER, KONUSAN, MUFETTIS, YERLI, camdaki } from "./kisiler.js";
export const YARDIMCI = ["tolga", "selim", "ece", "nermin", "zeliha"]; // bölge sırasıyla
const modelBirak = g => g.traverse(x => x.isMesh && x.geometry.dispose()); // resmi çekilen model ekran kartında kalmaz
const HAVA = 3;
import { inceleKur } from "./incele.js"; import { basladi, birakilan, ciftKur, ilkParmak, kagittanCikti, tasima } from "./dokunus.js"; import { pencereKur } from "./pencere.js"; import { havayaGiydir } from "./havalik.js"; import { dokula, dokuTuru, gorselKur } from "./gorsel.js";
import { KROKI, KAGIT } from "./kroki.js"; import { KIMDEN } from "./icat-veri.js";
import { gorunus } from "./yasam.js";
import { kagitCiz, kucukHarita } from "./kagit.js";
import { istenen, deger, biliniyor, sorun, digerGelir, yolSuresi, dikkatCeken, hava } from "./kurallar.js";
const { koy, kutu, kure, kapsul, silindir, sekil, cubuk, kablo, tuval } = P;
const Z_DUVAR = -3, Z_ADAM = .7, Z_YUVA = -1.75, ADAM_X = -1.25, ST_X = 1.72;
const REKLAM = [["SICAK SİMİT", "BAKKALDA 5 LOPA", "#ffb08a"], ["BERBER KEMAL", "SAÇ UZAR, BİZ BEKLERİZ", "#8fd0ff"], ["BAKKAL", "EKMEK YENİ ÇIKTI", "#8ff0b0"], ["TERZİ", "PAÇA YARIM SAAT", "#d9c2ff"], ["ÇAYCI HASAN", "BARDAĞI GERİ GETİR", "#ffc861"]];
const yaklas = (a, b, hiz, dt) => a + (b - a) * (1 - Math.exp(-hiz * dt));

// Gişe büyük, tek seferde kurulunca telefonda sayfa saniyelerce donuyor. Bu yüzden dilim dilim kurulur, arada ekran nefes alır.
// once: gişeden önce çağrılır; kapağı (giriş sahnesi) hemen göstermek için küçük bir arayüz alır
const nefes = () => new Promise(f => document.hidden ? setTimeout(f) : requestAnimationFrame(() => setTimeout(f)));
// Küçük resimde eşyanın köşesi kesilmesin: taşıyorsa kadraj kayar, sığmıyorsa açılır; sığan resme dokunulmaz
export function sigdirKadraj(g, c, pay = .95) {
  c.updateMatrixWorld(true); c.updateProjectionMatrix(); g.updateMatrixWorld(true); const v = new T.Vector3(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
  g.traverse(m => { const P = m.visible && m.geometry?.attributes.position; if (!P) return; const n = Math.max(1, Math.floor(P.count / 400)); for (let i = 0; i < P.count; i += n) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld).project(c); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } });
  if (x0 > x1 || Math.max(-x0, x1, -y0, y1) <= pay) return [0, 0, 1]; const k = Math.max(1, (x1 - x0) / 2 / pay, (y1 - y0) / 2 / pay), kay = (a, b) => Math.max(b - pay * k, Math.min(a + pay * k, 0)), X = kay(x0, x1), Y = kay(y0, y1), W = 1000;
  c.setViewOffset(W, W, (X - k + 1) / 2 * W, (1 - Y - k) / 2 * W, k * W, k * W); return [X, Y, k];
}
export async function sahneKur(canvas, E, dokunuldu, once) {
  let mola = performance.now(); const ara = async () => { if (performance.now() - mola > 14) { await nefes(); mola = performance.now(); } };
  const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); let oran = Math.min(devicePixelRatio, 2);
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; const gorsel = gorselKur(r); r.debug.checkShaderErrors = /[?&]dene\b/.test(globalThis.location?.search ?? ""); // denetim her programda ekran kartını bekletir; yalnız denemede açık
  const s = new T.Scene(), cam = new T.PerspectiveCamera(46, 1, .1, 80); s.background = new T.Color("#0d1012"); s.userData.sicak = true;
  const onbellek = {}, M = (renk, o) => o ? new T.MeshStandardMaterial({ color: renk, roughness: .72, ...o }) : onbellek[renk] ??= dokula(new T.MeshStandardMaterial({ color: renk, roughness: .72 }), dokuTuru(renk));
  const MT = (renk, p = .42) => onbellek["m" + renk + p] ??= dokula(new T.MeshStandardMaterial({ color: renk, roughness: p, metalness: renk === "#c98f3c" || renk === "#f2c14e" ? .8 : .25 }), "metal");
  const duz = renk => new T.MeshBasicMaterial({ color: renk });

  // ---- Kapak ve görev sahneleri: gişe kurulmadan da çalışır
  let yolAcik = false, kip = "ic", isiniyor = false, mahalle = null, salon = null, oyunDonuk = false; // kip: ic (makinenin içi), mahalle (ana ekran), oyun (salon), gorev (ev ve gece görevi)
  const MOTOR = { giris: () => import("./giris.js").then(x => x.girisKur), ev: () => import("./ev.js").then(x => x.evKur), mekan: () => import("./mekan.js").then(x => x.mekanKur), kacis: () => import("./kacis.js").then(x => x.kacisKur), saklan: () => import("./saklan.js").then(x => x.saklanKur), eslestir: () => import("./eslestir.js").then(x => x.eslestirKur), acilis: () => import("./acilis.js").then(x => x.acilisKur), daire: () => import("./daire.js").then(x => x.daireKur), yolculuk: () => import("./yolculuk.js").then(x => x.yolculukKur), final: () => import("./final.js").then(x => x.finalKur), deneme: () => import("./deneme.js").then(x => x.denemeKur) }, motorlar = {}; let motor = null, motorDonuk = false;
  const BAK = new T.Vector3(0, 3.3, -1), CAM = new T.Vector3(0, 6.3, 12.6); let gen = 0, yuk = 0, sars = 0, fareX = 0;
  // Görünmesi şart olanlar (tabelanın üstü, kaset yazılarının altı, pencere eni) üst ve alt çubuğun arasına sığdırılır
  let ust = 56, alt = 84; const ucX = .2, egim = (y, z) => { const v = new T.Vector3(0, y, z).applyMatrix4(cam.matrixWorldInverse); return v.y / -v.z; };
  function boyut() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || (w === gen && h === yuk)) return; gen = w; yuk = h; r.setPixelRatio(oran); r.setSize(w, h, false);
    cam.position.copy(CAM); cam.lookAt(BAK); cam.updateMatrixWorld(); const a = egim(8.42, -2.05), b = egim(1.72, 5.62), orta = (ust + h - alt) / 2, k = Math.min(w / 2 / ucX, (h - ust - alt) / (a - b));
    cam.aspect = w / h; cam.fov = 2 * Math.atan(h / 2 / k) * 180 / Math.PI; cam.setViewOffset(w, h, 0, -Math.round(orta - h / 2 + k * (a + b) / 2), w, h); cam.updateProjectionMatrix();
  }
  const gorevKare = dt => { boyut(); const ol = motor.guncelle(dt, gen, yuk, motorDonuk); if (ol?.length) dokunuldu(ol, "gorev"); };
  const gorevler = {
    async gorevHazirla(ad) { if (!motorlar[ad]) { const y = await (await MOTOR[ad]())(r, M); motorlar[ad] ??= y; } }, gorevBasla(ad, veri, seviye, giyili) { motor = motorlar[ad]; motor.basla(veri, seviye, giyili); motorDonuk = false; kip = "gorev"; }, gorevDondur(v) { motorDonuk = v; }, gorevPanel(x) { motor?.panel?.(x); }, gorevDurum: () => kip === "gorev" ? motor.durum() : null, gorevYap: (ad, f, ...x) => motorlar[ad]?.[f]?.(...x),
    kenar(u, a) { ust = u; alt = a; gen = 0; }, isit: (sc, c) => { boyut(); return gorsel.isit(sc, c); },
  };
  if (once) { await once({ ...gorevler, kare: dt => { if (kip === "gorev") gorevKare(dt); } }); mola = 0; }

  // Işık
  s.add(new T.HemisphereLight("#cfe6f2", "#7a5238", 1.02));
  const lamba = new T.SpotLight("#ffc98a", 420, 30, .75, .55, 1.7); lamba.position.set(2.6, 11, 7.5); lamba.target.position.set(0, .5, 0); lamba.castShadow = true;
  lamba.shadow.mapSize.set(2048, 2048); lamba.shadow.camera.near = 3; lamba.shadow.camera.far = 24; lamba.shadow.bias = -.002; lamba.shadow.normalBias = .04; lamba.shadow.autoUpdate = false; let golgeSn = 1; s.add(lamba, lamba.target); // gölge saniyede en çok 25 kez yenilenir, karenin yarısı odur
  const ampul = new T.PointLight("#ffb45e", 42, 13, 1.7); ampul.position.set(2.4, 6.8, -1.2); s.add(ampul);
  const gun = new T.SpotLight("#d6f0ff", 120, 22, .6, .7, 1.6); gun.position.set(0, 6.8, -7.5); gun.target.position.set(0, 0, 3); s.add(gun, gun.target);
  const yuzIsigi = new T.SpotLight("#fff6ea", 50, 26, .75, .6); yuzIsigi.position.set(3, 9.5, -1.4); yuzIsigi.target.position.set(0, 4, -7); s.add(yuzIsigi, yuzIsigi.target);

  await ara();
  // Dışarısı yaşar: gün ışığı döner, hava değişir, arkadan insanlar geçer (pencere.js)
  let isinma = 0, havaIm = "", bugunHava = null; const pen = pencereKur(r, M); s.add(pen.g);
  const havasi = d => { const k = `${d.gun},${d.sube},${d.havaTohum}`; if (k !== havaIm) { havaIm = k; bugunHava = hava(d); } return bugunHava; };

  await ara();
  // Duvarlar: yerinden kıpırdamayan parçalar tek ağda toplanır
  const oda = new T.Group(); s.add(oda);
  const W = MT(GOVDE[0][0], .55), W2 = MT(GOVDE[0][1], .6), z = Z_DUVAR, govde = govdeKur({ M, MT, W, W2 }); oda.add(...govde.sabit.children); s.add(govde.oynar);
  const pirinc = MT("#c98f3c", .3), sus = susKur(), pervaz = new T.Group(); s.add(sus.g, pervaz); // camın metal ağzı ve önündeki raf: malzemesi bölgeden gelir
  pervaz.add(koy(kutu(6.1, .13, .86, pirinc, .05), 0, TEZGAH - .065, -2.41), koy(kutu(6.1, .2, .1, pirinc, .04), 0, TEZGAH - .16, -2.0), koy(agiz(6.36, 4.3, .62, 5.7, 3.7, .48, .2, pirinc, .09), 0, 4.5, z + .2), koy(agiz(4.04, 1.54, .3, 3.6, 1.14, .22, .1, pirinc, .05), 0, 1.62, z + .44)); for (const u of [-1, 1]) for (const v of [-1, 1]) pervaz.add(koy(silindir(.1, .1, .08, pirinc, 6), u * 2.93, 4.5 + v * 1.9, z + .5, Math.PI / 2)); for (let i = 0; i < 5; i++) pervaz.add(koy(silindir(.075, .075, .07, pirinc, 6), -2.0 + i, 6.49, z + .5, Math.PI / 2)); birles(pervaz); const pervazAg = pervaz.children[0];
  oda.add(cubuk([2.5, 7.3, -1.9], [2.5, 14, -1.9], .035, M("#1b1a19"))); oda.add(koy(sekil(new T.CylinderGeometry(.1, .52, .34, 24, 1, true), Object.assign(MT("#d0483a", .4), { side: T.DoubleSide })), 2.5, 7.18, -1.9)); oda.add(koy(kure(.2, duz("#ffe9b0")), 2.5, 7.0, -1.9));
  await ara();
  // Tabela yükseltmesi: pencerenin çevresindeki ampuller seviyeyle yanar
  const sonuk = M("#4b3f30"), yanik = duz("#ffd36b"), tabela = [];
  for (let i = 0; i < 12; i++) { const a = koy(new T.Mesh(new T.SphereGeometry(.1, 14, 10), sonuk), -2.64 + (i % 6) * 1.056, i < 6 ? 6.52 : TEZGAH - .05, i < 6 ? z + .34 : -1.97); tabela.push(a); s.add(a); }

  await ara();
  // Ekran
  const ek = document.createElement("canvas"); ek.width = 768; ek.height = 320; const ekDoku = new T.CanvasTexture(ek); ekDoku.colorSpace = T.SRGBColorSpace; let ekSon = "";
  oda.add(koy(kutu(3.7, 1.62, .22, MT("#2c3436"), .08), 0, 7.62, -2.2, .1)); s.add(koy(new T.Mesh(new T.PlaneGeometry(3.42, 1.42), new T.MeshBasicMaterial({ map: ekDoku, toneMapped: false })), 0, 7.63, -2.07, .1)); for (const x of [-1.3, 1.3]) oda.add(cubuk([x, 8.4, -2.3], [x, 13, -2.3], .04, M("#1b1a19")));
  function ekranCiz(buyuk, kucuk, sabir, renk) {
    const n = Math.ceil(sabir * 24), a = buyuk + kucuk + n + renk; if (a === ekSon) return; ekSon = a; const g = ek.getContext("2d"), w = 768, h = 320;
    g.fillStyle = "#0d1c18"; g.fillRect(0, 0, w, h); g.fillStyle = "#15291f"; for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 2);
    const q = sabir > .5 ? "#8ff0b0" : sabir > .22 ? "#ffc861" : "#ff7a5c"; g.fillStyle = renk && sabir > .5 ? renk : q; g.textAlign = "center"; let bb = /[ŞÇ]/.test(buyuk) ? 150 : 208; /* kuyruklu harf alt yazıya değmesin */ do g.font = `800 ${bb}px 'Lopa',Helvetica,Arial`; while (g.measureText(buyuk).width > w - 60 && (bb -= 12) > 40); g.fillText(buyuk, w / 2, 112 + bb * .36); g.font = "600 46px 'Lopa',Helvetica,Arial"; g.fillText(kucuk, w / 2, 244);
    for (let i = 0; i < 24; i++) { g.fillStyle = i < n ? q : "#23392f"; g.fillRect(36 + i * 29.2, 272, 23, 20); } ekDoku.needsUpdate = true;
  }

  await ara();
  // Kur tabelası: yalnız havalimanında, pencereyle yuva arasında
  const kt = document.createElement("canvas"); kt.width = 1024; kt.height = 112; const ktDoku = new T.CanvasTexture(kt); ktDoku.colorSpace = T.SRGBColorSpace; let ktSon = "", ktYan = 0;
  const kurTabela = new T.Group(); kurTabela.add(kutu(4.3, .52, .1, MT("#2c3436"), .05), koy(new T.Mesh(new T.PlaneGeometry(4.18, .457), new T.MeshBasicMaterial({ map: ktDoku, toneMapped: false })), 0, 0, .06)); koy(kurTabela, 0, 2.36, -1.95, -.1); kurTabela.visible = false; s.add(kurTabela);
  function kurCiz(kur, parlak) {
    const a = kur + "/" + parlak; if (a === ktSon) return; ktSon = a; const g = kt.getContext("2d"); g.fillStyle = parlak ? "#ffc861" : "#0d1418"; g.fillRect(0, 0, 1024, 112); g.fillStyle = parlak ? "#1d1408" : "#ffc861"; g.textAlign = "center"; g.font = "800 82px 'Lopa',Helvetica,Arial";
    E.doviz.paralar.forEach((p, j) => g.fillText(`1 ${p.ad.toLocaleUpperCase("tr")} = ${kur[j]} L`, 262 + j * 500, 85)); ktDoku.needsUpdate = true;
  }

  await ara();
  // Kasetler: önde, parmağın altında
  const nGeo = kagitGeo(1, .5, .42, { yatik: true, bukum: 1.7 }), bantGeo = new T.BoxGeometry(1, 1, .5), yiginGeo = kagitGeo(1, .5, 1, { yatik: true, bukum: .34 }), krem = M("#f6efd9"), kenar = kenarMalzeme(), notMat = E.banknotlar.map(d => { const y = yuzMalzeme(P.banknotDoku(d)); return [kenar, kenar, y, krem, kenar, kenar]; }); // nGeo ince tek kâğıt (boyu .02 ile ölçeklenir), yiginGeo kasetteki kat
  const masa = new T.Group(); koy(masa, 0, 2.24, 5.0, .47); s.add(masa); const isinHedef = [], desteler = [], EN = .6;
  masa.add(koy(kutu(6.8, .5, 1.3, MT("#2a3640", .5), .08), 0, -.27, 0), koy(kutu(6.8, 2.6, .3, MT("#1f2932", .6), .05), 0, -1.7, .62), koy(kutu(6.8, .09, .12, pirinc, .04), 0, -.1, .72)); for (let i = 0; i < 6; i++) masa.add(koy(kutu(.05, .34, 1.02, MT("#8b98a1", .4), .02), (i - 2.5) * (.6 + .055), .06, -.1), koy(silindir(.035, .035, .05, pirinc, 8), (i - 2.5) * .655, -.34, .66, Math.PI / 2));
  E.banknotlar.forEach((d, i) => {
    const g = new T.Group(); g.position.x = (i - 2) * (EN + .055); masa.add(g); const renk = M(P.RENK[d]);
    g.add(koy(kutu(EN + .02, .03, .84, M("#2f2620"), .01), 0, 0, -.1)); for (const x of [-1, 1]) g.add(koy(kutu(.03, .2, .84, renk, .01), x * (EN / 2 + .01), .09, -.1));
    const n = new T.InstancedMesh(yiginGeo, notMat[i], 64); n.castShadow = n.receiveShadow = true; n.frustumCulled = false; g.add(n);
    const b = new T.InstancedMesh(bantGeo, M(P.RENK[d], { roughness: .6, emissive: P.RENK[d], emissiveIntensity: .12 }), 64); b.receiveShadow = true; b.frustumCulled = false; g.add(b); // her demetin belinde kendi renginde banka bandı
    const c = document.createElement("canvas"); c.width = 192; c.height = 150; const doku = new T.CanvasTexture(c); doku.colorSpace = T.SRGBColorSpace;
    g.add(koy(new T.Mesh(new T.PlaneGeometry(EN, .47), new T.MeshBasicMaterial({ map: doku, toneMapped: false })), 0, .13, .5, -.46));
    const v = koy(new T.Mesh(new T.BoxGeometry(EN + .055, 1.25, 1.35), new T.MeshBasicMaterial({ visible: false })), 0, .28, 0); v.userData.i = i; g.add(v); isinHedef.push(v);
    desteler.push({ g, n, b, c, doku, son: "", zipla: 0, tepe: .1, renk: P.RENK[d], d });
  });
  const Mx = new T.Matrix4(), Qx = new T.Quaternion(), Vx = new T.Vector3(), Sx = new T.Vector3(), yukari = new T.Vector3(0, 1, 0);
  function desteCiz(k, adet, tavan, yasak) {
    const a = adet + "/" + tavan + yasak; if (k.son === a) return; k.son = a; const h = katYuksek(Math.max(adet, tavan)); k.n.count = Math.min(adet, 64); k.b.count = Math.max(0, k.n.count - 1); // en üstteki bantsız durur, sayısı okunsun
    for (let i = 0; i < k.n.count; i++) k.n.setMatrixAt(i, Mx.compose(Vx.set(Math.sin(i * 7.3) * .016, .03 + h * (i + .5), -.1 + Math.cos(i * 4.1) * .014), Qx.setFromAxisAngle(yukari, Math.sin(i * 3.7) * .045), Sx.set(EN * .95, h * 1.02, 1.42))), k.b.setMatrixAt(i, Mx.compose(Vx, Qx, Sx.set(EN * .2, h * .97, 1.44)));
    k.n.instanceMatrix.needsUpdate = k.b.instanceMatrix.needsUpdate = true; k.tepe = yiginUst(adet, tavan); const g = k.c.getContext("2d"); g.fillStyle = adet ? k.renk : "#4a4541"; g.fillRect(0, 0, 192, 150); g.fillStyle = "#fffaf0"; g.textAlign = "center";
    g.font = "800 92px 'Lopa',Helvetica,Arial"; g.fillText(k.d, 96, 76); g.font = "600 40px 'Lopa',Helvetica,Arial"; if (yasak) { g.fillStyle = "#c2261a"; g.fillRect(0, 80, 192, 46); g.fillStyle = "#fff"; } g.fillText(yasak ? "YASAK" : adet ? "x" + adet : "bitti", 96, yasak ? 117 : 114); k.doku.needsUpdate = true;
  }

  birles(oda); // düğme, perçin gibi ufaklar gölge düşürmez
  const ufakGolge = g => g.traverse(x => { if (!x.isMesh) return; x.geometry.boundingSphere ?? x.geometry.computeBoundingSphere(); if (x.geometry.boundingSphere.radius < .085) x.castShadow = false; });
  await ara();
  // Çalışanlar
  const adam = P.adam(M); adam.scale.setScalar(1.5); ufakGolge(adam); koy(adam, 0, 0, Z_ADAM); s.add(adam);
  const calisanlar = [], calisan = i => calisanlar[i] ??= (() => { const c = P.adam(M, CALISAN[i]); c.scale.setScalar(1.35); koy(c, ST_X, 0, Z_ADAM); c.visible = false; s.add(c); return c; })(); let stajyer = calisan(0); // öteki bölgelerin yardımcısı oraya gidince yapılır
  await ara();
  // Alınan yükseltmeler odada durur
  const esyalar = {}, esyaKoy = (k, x, y, zz, b, ry = 0, kap = s) => { const g = P.esya(M, k); g.scale.setScalar(b); koy(g, x, y, zz, 0, ry); g.userData.b = b; g.visible = false; kap.add(g); esyalar[k] = g; return g; };
  esyaKoy("roket", 0, .38, -.36, .62, Math.PI, adam); const ayak = (x, zz, h) => { const a = kutu(.95, h, .8, M("#5e3823"), .06); s.add(koy(a, x, h / 2, zz)); a.visible = false; return a; };
  const makineAyak = ayak(-2.62, .5, 1.0), cayAyak = ayak(2.72, -1.0, 1.25); esyaKoy("makine", -2.62, 1.0, .5, .92, .35); esyaKoy("dedektor", 1.5, TEZGAH, -2.46, .8, -.15); esyaKoy("okuyucu", 2.28, 1.25, 1.3, .8, -.5); esyaKoy("cay", 2.72, 1.25, -1.0, .8, -.3); esyaKoy("kavanoz", -2.3, TEZGAH, -2.42, .72); esyaKoy("dil", 2.36, TEZGAH, -2.42, .75); esyaKoy("cevirici", 2.55, .95, -2.62, .78); esyaKoy("pano", -2.42, 6.42, -2.4, .82, .2); esyaKoy("evrak", 2.72, 1.25, .35, .72, -.4); const evrakAyak = ayak(2.72, .35, 1.25);
  const hediyeRaf = koy(hediyeRafi(M), 0, TEZGAH, -2.44); hediyeRaf.scale.setScalar(1.24); s.add(hediyeRaf);
  await ara();
  // İcat: çalışan pervazda durur ve iş bitince oynar, eskileri pencerenin üstünde sıralanır
  const icatYeri = koy(new T.Group(), -1.62, TEZGAH, -2.3), icatRaf = koy(new T.Group(), 0, 6.46, -2.2); s.add(icatYeri, icatRaf); let icatSon = "", icatG = null, icatCalis = 0;
  const golgesiz = g => g.traverse(x => { x.castShadow = false; }); // küçük süslerin gölgesi seçilmez, telefonu yorar
  const bosalt = g => { for (const c of [...g.children]) { g.remove(c); c.traverse(x => x.isMesh && x.geometry.dispose()); } };
  function icatDur(d, dt, t) {
    const x = d?.icat; if (!icatlar || !x) return; const eski = x.raf.filter(q => q.fikir !== x.canli?.fikir).map(q => q.fikir).filter((k, i, L) => L.indexOf(k) === i).slice(-9), ad = (x.canli?.fikir ?? "") + "/" + eski;
    if (ad !== icatSon) { icatSon = ad; bosalt(icatYeri); bosalt(icatRaf); icatG = null; if (x.canli) { icatG = icatlar.icatModel(M, x.canli.fikir); icatG.scale.setScalar(1.3); golgesiz(icatG); icatYeri.add(icatG); } eski.forEach((k, i) => { const m = icatlar.icatMini(M, k); m.scale.setScalar(.56); golgesiz(m); icatRaf.add(koy(m, (i - (eski.length - 1) / 2) * .62, 0, 0)); }); }
    icatCalis = Math.max(0, icatCalis - dt); if (icatG) icatlar.icatOynat(icatG, t, icatCalis > 0 ? 1 : 0);
  }
  await ara();
  // Dekont: pencere pervazında dolaşır, arada kasete atlar. Modeli ancak gelince yüklenir
  let kedi = null, kediIste = null, kediMod = null; const kediYukle = () => kediMod ? Promise.resolve() : import("./kedi.js").then(x => { kediMod = x; }, () => {}); const kediYol = { x0: -1.8, x1: 1.92, y: TEZGAH, z: -2.14, orta: [-1.2, 1.15, .35], kasetler: [] }, kediK = {}, kediD = {};
  function kediOyna(d, dt) {
    if (!d?.kedi) { if (kedi) kedi.g.visible = false; return; } if (!kedi) { kediIste ??= kediYukle().then(async () => { if (!kediMod) return; const k = kediMod.kediYap(M); k.g.scale.setScalar(1.95); golgesiz(k.g); k.g.visible = false; s.add(k.g); await gorsel.isit(s, cam).catch(() => {}); kedi = k; }); return; } /* kürkün programı derlenince görünür, oyun takılmaz */
    kedi.g.visible = true; desteler.forEach((_, i) => { const v = kediYol.kasetler[i] ??= [0, 0, 0], w = tepe(i); v[0] = w.x; v[1] = w.y + .02; v[2] = w.z; }); const p = kediYeri(d.kedi, kediK, kediYol, dt); kedi.g.position.set(p.x, p.y, p.z); kedi.g.rotation.y = p.aci; kedi.g.scale.y = 1.95 * (1 - .17 * p.egil); kediYol.x0 = yaklas(kediYol.x0, d.icat?.canli ? -1.0 : -1.8, 2, dt); kedi.guncelle(dt, kediDurum(d.kedi, kediD, (kediYol.x1 - kediYol.x0) / 1.95));
  }
  await ara();
  // Duvardaki bir dikdörtgenin ekrandaki kutusu: [x, y, en, boy]
  function duzKutu(en, y0, y1, z0, z1) { let a = 1e9, b = -1e9, c = 1e9, e = -1e9; for (const x of [-en, en]) for (const [y, z] of [[y0, z0], [y1, z1]]) { gecici.set(x, y, z).project(cam); const u = (gecici.x + 1) / 2 * gen, v = (1 - gecici.y) / 2 * yuk; a = Math.min(a, u); b = Math.max(b, u); c = Math.min(c, v); e = Math.max(e, v); } return [a, c, b - a, e - c]; }
  const kediNerede = () => { if (!kedi?.g.visible) return null; gecici.copy(kedi.g.position); gecici.y += .38; gecici.project(cam); return [(gecici.x + 1) / 2 * gen, (1 - gecici.y) / 2 * yuk]; };
  const inc = inceleKur(s, M, cam), cift = ciftKur(); let ciftPara, surer = null; // büyüyen para, aletler ve parçalayıcı
  const cerceve = new T.Group(), altinM = new T.MeshStandardMaterial({ color: "#f2c14e", metalness: .5, roughness: .3 }); for (const [w, h, x, y] of [[6.1, .34, 0, 2.75], [6.1, .34, 0, 6.3], [.34, 3.8, -2.82, 4.5], [.34, 3.8, 2.82, 4.5]]) cerceve.add(koy(kutu(w, h, .3, altinM, .1), x, y, z + .3)); for (const x of [-2.82, 2.82]) for (const y of [2.75, 6.3]) cerceve.add(koy(kure(.27, altinM), x, y, z + .36)); cerceve.visible = false; s.add(cerceve);
  const boruYol = [[-.66, 1.1, 3.4], [-.64, 1.5, 2.2], [-.62, 1.46, 0], [-.62, 1.42, -2.7]], paraBorusu = new T.Group(), boruCam = kablo(boruYol, .2, new T.MeshStandardMaterial({ color: "#6fbccb", transparent: true, opacity: .44, roughness: .12, emissive: "#12343c", depthWrite: false })), boruEgri = new T.CatmullRomCurve3(boruYol.map(n => new T.Vector3(...n))); boruCam.castShadow = false; paraBorusu.add(boruCam); for (const u of [.16, .4, .64, .86, .985]) { const h = sekil(new T.TorusGeometry(.215, .032, 8, 24), pirinc); h.castShadow = false; h.position.copy(boruEgri.getPointAt(u)); h.lookAt(boruEgri.getPointAt(u).add(boruEgri.getTangentAt(u))); paraBorusu.add(h); } birles(paraBorusu); paraBorusu.visible = false; s.add(paraBorusu);
  await ara();
  // Eski şubenin borusu: Mahalle'nin parası buradan düşer
  const eskiBoru = new T.Group(); eskiBoru.add(kablo([[-3.0, 12, -1.6], [-3.0, 6, -1.6], [-2.95, 3.4, -1.5], [-2.5, 2.75, -1.1]], .2, pirinc), koy(sekil(new T.TorusGeometry(.22, .06, 10, 26), pirinc), -2.5, 2.75, -1.1, .5, .7), koy(sekil(new T.CircleGeometry(.21, 26), new T.MeshBasicMaterial({ color: "#1c120a" })), -2.5, 2.75, -1.1, .5, .7)); const tab = tuval(256, 64, (g, w, h) => { g.fillStyle = "#c98f3c"; g.fillRect(0, 0, w, h); g.fillStyle = "#1d1408"; g.textAlign = "center"; g.font = "800 50px 'Lopa',Helvetica,Arial"; g.fillText("ŞUBELER", w / 2, 50); }); eskiBoru.add(koy(new T.Mesh(new T.PlaneGeometry(1.0, .26), new T.MeshBasicMaterial({ map: tab })), -2.42, 3.65, -1.2, 0, .22)); eskiBoru.visible = false; s.add(eskiBoru);
  const kapsuller = []; function kapsulDusur() { const m = kapsul(.15, .22, M("#c4473a")); m.position.set(-2.5, 2.7, -1.05); s.add(m); kapsuller.push({ m, v: new T.Vector3(1.6, 1.2, 1.4), t: 0 }); }
  await ara();
  // Şüphe lambaları: ekranın solunda, hile açılınca görünür
  const supheler = [0, 1, 2].map(i => { const a = koy(new T.Mesh(new T.SphereGeometry(.11, 20, 14), new T.MeshBasicMaterial({ color: "#3a2420" })), -2.18, 8.35 - i * .3, -2.0); s.add(a); return a; }), supheKutu = koy(kutu(.34, .96, .16, MT("#2c3436"), .08), -2.18, 8.05, -2.16) /* altındaki reklam panosunu kapatmaz */; s.add(supheKutu); let supheYan = 0;

  await ara();
  // Dev müşteriler ve öndekinin parmakları
  // Yüz: sabrı azaldıkça sıkılır, derdi varsa üzgün bakar, işi olunca güler
  let tohumSay = 1; const yuzHali = (k, m) => k.saskin > 0 ? "saskin" : k.durum === "gider" ? k.hedefRuh || k.kizgin ? "kizgin" : "mutlu" : k.o.cocuk ? "mutlu" : k.sira ? "sakin" : m?.is === "not" && m.cevap === undefined ? "uzgun" : k.hal === "uykulu" ? "uykulu" : k.ruh > .74 ? "kizgin" : k.ruh > .42 ? "sabirsiz" : "sakin";
  const devYap = o => { const m = P.musteri((renk, a) => new T.MeshStandardMaterial({ color: renk, roughness: .75, ...a }), o); m.scale.setScalar(1.75); m.traverse(x => { x.castShadow = false; x.receiveShadow = false; }); m.visible = false; m.position.set(9, 0, -6); s.add(m); return { m, o, can: canKur(m, tohumSay++), no: null, durum: "bos", ruh: 0, t: 0 }; }, havuz = [], bul = o => { let k = havuz.find(x => x.o === o); if (!k) havuz.push(k = devYap(o)); return k; }; // yüz gerekince yapılır, kalanları hazirla() kapak açıkken tamamlar
  await ara();
  // Yetişkinin yüzü numarasından gelir; o yüz camdaysa sıradaki boş yüze geçilir. Yerliler o bölgeye ilk gidişte yapılır, başka bölgede sahneden çıkar
  const yerlisi = (b, j) => { const o = YERLI[b][j]; let k = havuz.find(x => x.o === o); if (!k) havuz.push(k = devYap(o)); return k; }, yerliHazir = b => { for (const o of YERLI[b]) if (!havuz.some(x => x.o === o)) { havuz.push(devYap(o)); return; } };
  const yuzluk = (no, b = bolum) => { for (let i = 0; i < 12; i++) { const o = camdaki(no, b, i), k = o.yer === undefined ? bul(o) : yerlisi(o.yer, o.yerli); if (k?.durum === "bos") return k; } };
  const YER = [[0, -.35, -5.6, 1.75], [2.05, .25, -7.9, 1.5], [-2.2, .35, -8.3, 1.5], [1.35, 1.3, -10, 1.6], [-1.35, 1.45, -10.4, 1.6]];
  const YAN = [2.05, -.15, -6.9, 1.62], YER2 = [[-.35, -.35, -5.6, 1.75], [-2.65, .1, -8.1, 1.6], [-1.6, 1.25, -10, 1.6], [.9, 1.35, -10.3, 1.6], [-3.6, 1.45, -10.6, 1.6]]; let d2 = null;
  const el = elYap(); el.scale.setScalar(1.2); koy(el, .55, 1.62, -5, 0, -.1); el.el.rotation.x = .92; s.add(el);
  await ara();
  // Yuvanın ağzında gölge: üst kenardan aşağı yumuşayan iki perde. Koyuluğu köşe renginde, ele ve arkadaki kazağa düşer
  { const p = [], c = [], ix = []; [[-3.24, 1.95, .9, 1.0, .97], [-2.9, 1.93, 1.3, .8, 0]].forEach(([zz, y1, y0, a1, a0], i) => { for (const [x, y, a] of [[-1.98, y1, a1], [1.98, y1, a1], [-1.98, y0, a0], [1.98, y0, a0]]) { const k = y === y1 ? .22 : 1; p.push(x, y, zz); c.push(.045 * k, .023 * k, .017 * k, a); } const b = i * 4; ix.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); });
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("color", new T.Float32BufferAttribute(c, 4)); g.setIndex(ix); s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false }))); }

  await ara();
  // Müşterinin kartı: yuvadan girer, iş bitince geri çıkar
  const kartYuz = tuval(256, 160, (g, w, h) => { g.fillStyle = "#31577a"; g.fillRect(0, 0, w, h); g.fillStyle = "#4f86b5"; g.beginPath(); g.arc(210, 20, 110, 0, 7); g.fill(); g.fillStyle = "#f2c14e"; g.beginPath(); g.roundRect(24, 58, 46, 36, 7); g.fill(); g.fillStyle = "#fffaf0"; g.font = "800 34px 'Lopa',Helvetica,Arial"; g.fillText("LOPA BANKASI", 22, 40); g.font = "600 32px 'Lopa',Helvetica,Arial"; g.fillText("•••• •••• ••••", 22, 136); });
  const bankaKarti = new T.Mesh(new T.BoxGeometry(.98, .62, .04), [krem, krem, krem, krem, new T.MeshBasicMaterial({ map: kartYuz }), krem]); bankaKarti.castShadow = true; bankaKarti.visible = false; s.add(bankaKarti); let kartT = 0, kartSahip = null;
  const yol = yolKur(r, M, () => P.adam(M));
  let icatlar = null; import("./icat-model.js").then(x => icatlar = x, () => {});
  await ara();
  // Eldeki ve uçan banknotlar: her biri hedefini kovalar
  const bantlar = [0, 1].map(() => { const m = new T.Mesh(bantGeo, new T.MeshBasicMaterial({ color: "#f7f0dc" })); m.visible = false; s.add(m); return m; }); // yürürken destenin kâğıt bandı
  const ucan = []; function banknotAt(i, yer) { const m = new T.Mesh(nGeo, notMat[i]); m.castShadow = true; m.scale.set(.6, .02, .6); m.position.copy(yer); m.rotation.set(.42, 0, 0); s.add(m); const b = { m, i, kim: adam, tur: "el", t: 0, hiz: new T.Vector3(0, 5, 0) }; ucan.push(b); return b; }
  const tepe = i => masa.localToWorld(new T.Vector3(desteler[i].g.position.x, desteler[i].tepe, -.1));
  await ara();
  // Yatırılan banknotlar: müşterinin elinde yelpaze gibi durur, sırası gelen büyüyüp öne çıkar
  const kartlar = [], kartGeo = kagitGeo(1.36, .68, .02), kartMat = {}; let kartNo = null;
  function kartDiz(m) { kartNo = m.no;
    m.deste.forEach((x, j) => { if (x.ayrildi || x.bakti) return; const yuzey = kartMat[x.i + "/" + x.sahte] ??= yuzMalzeme(P.banknotDoku(E.banknotlar[x.i], x.sahte)), k = new T.Mesh(kartGeo, [krem, krem, krem, krem, yuzey, krem]); k.position.set(.55, 1.7, -4.2); k.scale.setScalar(.5); s.add(k); kartlar.push({ m: k, j, i: x.i, tur: "dur", t: 0 }); }); }
  const kartDagit = m => { inc.kapat(); if (surer !== null) { surer = null; dokunuldu(null, "hedef"); } /* para elden gitti: bırakma yerleri de kapanır */ kartlar.forEach(k => { if (k.tur !== "dur") return; k.tur = m && !m.deste[k.j]?.ayrildi ? "kasa" : "yuva"; k.t = 0; }); kartNo = null; };
  await ara();
  // Altınlar ve sevinç konfetisi
  const ALTIN = 60, altin = new T.InstancedMesh(new T.CylinderGeometry(.13, .13, .04, 18), MT("#f2c14e", .25), ALTIN), al = Array.from({ length: ALTIN }, () => ({ t: 9, p: new T.Vector3(0, -9, 0), v: new T.Vector3(), d: 0 })); altin.frustumCulled = false; altin.castShadow = true; s.add(altin); let alSira = 0;
  function altinSac(n, x, y, zz) { for (let k = 0; k < n; k++) { const a = al[alSira = (alSira + 1) % ALTIN]; a.t = 0; a.p.set(x + (Math.random() - .5) * .8, y, zz + Math.random() * .4); a.v.set((Math.random() - .5) * 3.4, 2 + Math.random() * 4, 1.2 + Math.random() * 2.6); a.d = Math.random() * 6; } }

  await ara();
  // Kamera: dar ekranda da pencere tam sığsın
  // Çocuğun avucundaki harçlık; "al" dersen veznedara gider
  const harclik = new T.Mesh(nGeo, notMat[4]); harclik.visible = false; s.add(harclik); let harclikNo = null;
  function harclikKoy(m, gidiyor, dt) {
    if (!m) { harclik.visible = false; harclikNo = null; return; } if (harclikNo !== m.no) { harclikNo = m.no; harclik.material = notMat[m.harclik] ?? notMat[4]; harclik.scale.set(.62, .02, .62); harclik.position.set(el.position.x, el.position.y + .4, -4.6); }
    harclik.visible = el.visible || gidiyor; if (gidiyor && m.karar === "al") { gecici.copy(adam.position); gecici.y += 1.4; } else gecici.set(el.position.x - .05, el.position.y + .24, el.position.z + .95); harclik.position.lerp(gecici, 1 - Math.exp(-(gidiyor ? 6 : 16) * dt)); harclik.rotation.set(.62, .16, .07);
  }
  const TUS = "7391048265#*", rastTus = t => { const n = Math.floor(t * 6.5); let y = ""; for (let i = 4; i >= 0; i--) y += TUS[Math.abs((n - i) * 7919 + ((n - i) * (n - i)) % 31) % 12]; return y; }; // ekranda akan anlamsız tuşlar
  const isin = new T.Raycaster(), n2 = new T.Vector2();
  await ara();
  // Para öndeyken alet paradan ya da kendisinden tutulur. Dokunmatikte sürüklerken parmağın üstünde durur, tek dokunuşta tam dokunulan yere gelir
  const nokta = (e, k) => n2.set((e.clientX - k.left) / k.width * 2 - 1, -(e.clientY - k.top) / k.height * 2 + 1), aletSur = (e, k) => { nokta(e, k); inc.surukle(n2.x, n2.y, tutus.du, tutus.dv); }; let tutus = null;
  await ara();
  // Bakılan parayı taşımak: hedefler parmak inince ölçülür, para kalkınca kayan şeyler ölçüyü bozmaz
  const px = p => [(p.x + 1) / 2 * gen, (1 - p.y) / 2 * yuk], kutula = L => { const x = L.map(p => p[0]), y = L.map(p => p[1]), a = Math.min(...x), b = Math.min(...y); return [a, b, Math.max(...x) - a, Math.max(...y) - b]; };
  const birakYeri = () => { const [ky, kz] = inc.kiyiciYeri(); return { para: kutula([[0, 0], [1, 0], [0, 1], [1, 1]].map(([u, v]) => px(inc.notYeri(u, v, new T.Vector3()).project(cam)))), kiyici: kutula([-1.21, 1.21].flatMap(x => [.1, 1.85].map(y => px(new T.Vector3(x, ky + y, kz + .4).project(cam))))), kasetUst: Math.min(...desteler.map((_, i) => api.kasetKutu(i)[1])), alt: yuk, dugme: {}, ...api.dugmeler?.() }; };
  const tasi = (e, k) => { const x = e.clientX - k.left, y = e.clientY - k.top; if (inc.hangisi() !== tutus.para) { surer = null; dokunuldu(null, "hedef"); return; } if (!tutus.tasir && (tutus.ne === "para" ? basladi(tutus.x, tutus.y, e.clientX, e.clientY) : kagittanCikti(tutus.yer, x, y, tutus.dv * tutus.yer.para[3]))) tutus.tasir = true;
    if (!tutus.tasir) { if (tutus.ne === "alet") aletSur(e, k); return; } const ne = birakilan(tutus.yer, x, y); n2.set(x / k.width * 2 - 1, -(Math.min(y, tutus.yer.alt - 6) - tasima(1).yukari) / k.height * 2 + 1); inc.tasi(n2.x, n2.y, ne, d2?.kuyruk[0]?.deste?.[d2.kuyruk[0].bakilan]?.i !== d2?.genelge.yasak); if (ne !== tutus.hedef || !tutus.duyurdu) { tutus.hedef = ne; tutus.duyurdu = true; dokunuldu(ne ?? "bos", "hedef"); } };
  const birak = (e, iptal) => { const { tasir, ne, hedef } = tutus; if (tasir) { inc.birak(); dokunuldu(iptal ? null : hedef ?? null, "birak"); } else if (!iptal && ne === "para") aletSur(e, canvas.getBoundingClientRect()); };
  const parmak = ilkParmak();
  for (const [olay, tip] of [["pointerdown", "in"], ["pointermove", "kay"], ["pointerup", "kalk"], ["pointercancel", "kalk"]]) canvas.addEventListener(olay, e => { const gv = kip === "gorev", ilk = parmak(tip, e.pointerId, e.isPrimary); if (gv ? motorDonuk : kip !== "oyun" || oyunDonuk) return; if (!ilk && (gv ? motor === motorlar.saklan : salon.o?.tur === "kasa")) return; /* koşu ve kule iki başparmakla oynanır */ const k = canvas.getBoundingClientRect(); if (tip === "in") canvas.setPointerCapture?.(e.pointerId); const ol = (gv ? motor : salon).isaret(tip, e.clientX - k.left, e.clientY - k.top); if (ol?.length) dokunuldu(ol, gv ? "gorev" : "oyun"); });
  // Mahallede el: çekince gezer, iki parmakla ya da tekerlekle büyür, kısa dokununca adam yürür ya da kapı açılır
  let gezilir = () => true; const yeri = e => { const k = canvas.getBoundingClientRect(); return [e.clientX - k.left, e.clientY - k.top]; }, harEl = haritaEli({ acik: () => kip === "mahalle" && !yolAcik && !!mahalle && gezilir(), harita: () => mahalle, dokun: (x, y) => { mahalle.vardi = ad => dokunuldu(ad, "vardi"); const ad = mahalle.bas(x, y); if (ad) dokunuldu(ad, "yer"); } });
  canvas.addEventListener("pointermove", e => harEl.kay(e.pointerId, ...yeri(e))); canvas.addEventListener("wheel", e => { if (kip !== "mahalle") return; e.preventDefault(); harEl.teker(e.deltaY * (e.deltaMode ? 24 : 1), e.ctrlKey, ...yeri(e)); }, { passive: false });
  canvas.addEventListener("pointermove", e => { if (surer === e.pointerId) tasi(e, canvas.getBoundingClientRect()); });
  for (const x of ["pointerup", "pointercancel", "lostpointercapture"]) canvas.addEventListener(x, e => harEl.kalk(e.pointerId, x !== "pointerup"));
  for (const x of ["pointerup", "pointercancel"]) canvas.addEventListener(x, e => { if (surer !== e.pointerId) return; surer = null; if (inc.hangisi() === tutus.para) birak(e, x !== "pointerup"); else dokunuldu(null, "hedef"); });
  canvas.addEventListener("pointerdown", e => { if (kip === "oyun" || kip === "gorev") return; const k = canvas.getBoundingClientRect(); if (kip === "mahalle" && !yolAcik) { if (harEl.in(e.pointerId, ...yeri(e), e.isPrimary)) try { canvas.setPointerCapture(e.pointerId); } catch {} /* parmak o an kalkmışsa tarayıcı hata verir, dokunuş yine geçerli */ return; } if (yolAcik) { const no = yol.dokun(e.clientX - k.left, e.clientY - k.top, k.width, k.height); if (no !== null) dokunuldu(no, "yol"); return; } nokta(e, k); if (surer !== null) return; /* ikinci parmak taşınan parayı bozmasın */ if (inc.acikMi()) { tutus = inc.tut(n2.x, n2.y); if (!tutus) return; Object.assign(tutus, { x: e.clientX, y: e.clientY, para: inc.hangisi(), yer: birakYeri(), hedef: null }); surer = e.pointerId; canvas.setPointerCapture?.(surer); dokunuldu(0, "alet"); if (tutus.ne === "alet") aletSur(e, k); return; } isin.setFromCamera(n2, cam); const px = e.clientX - k.left, py = e.clientY - k.top, kd = kediNerede(); if (kd && Math.hypot(kd[0] - px, kd[1] - py) < 36) return dokunuldu("kedi", "kedi"); const yakin = ucan.filter(b => b.tur === "el" && b.kim === adam).map(b => { gecici.copy(b.m.position).project(cam); return [Math.hypot(((gecici.x + 1) / 2 * gen - px) / 44, ((1 - gecici.y) / 2 * yuk - py) / 34), b]; }).filter(x => x[0] < 1).sort((a, b) => a[0] - b[0])[0]; const v = isin.intersectObjects(isinHedef)[0]; if (yakin?.[1] !== ciftPara && !(yakin && ciftPara && cift.ayniYer(px, py))) cift.unut(); ciftPara = yakin?.[1]; if (yakin) return dokunuldu(ciftPara.i, cift(px, py, performance.now()) ? "cift" : "el"); /* iki dokunuş da aynı paraya olmalı */ if (v) dokunuldu(v.object.userData.i); });
  canvas.addEventListener("pointermove", e => { if (e.pointerType === "mouse") fareX = e.clientX / innerWidth - .5; });

  pervazAg.material = sus.pervaz(0); sus.bolge(0); const CAM_ICI = new T.Vector3(0, 2.3, -3), SOL = new T.Vector3(-1.95, -1.55, .9), gecici = new T.Vector3(); const bekci = hizBekcisi([() => gorsel.duzey() > 0 && (gorsel.dus(), true), () => oran > 1 && (oran = Math.max(1, oran - .5), gen = 0, true),
    () => r.shadowMap.enabled && (gorsel.golgeKapat(), true)]); let zaman = 0, sevinc = 0, stSevinc = 0, elAt = 0, elKivrik = 0, elFaz = 0, bolum = 0, mesaj = null, cebeAt = 0, onceTakili = null;
  await ara();
  // Bir çalışanın bekleme, uzanma ve yuvaya gidip gelme hareketi
  function isciOynat(g, k, t, dt) { const yuru = k.asama === "gidis" || k.asama === "donus", yol = k.asama === "gidis" ? 1 - k.pay : k.asama === "donus" ? k.pay : 0, e = yol * yol * (3 - 2 * yol), q = t * 9 + k.faz;
    const z0 = g.z0 = yaklas(g.z0 ?? Z_ADAM, k.z ?? Z_ADAM, 11, dt); g.position.z = z0 + (Z_YUVA - z0) * e; g.position.x = yaklas(g.position.x, k.x * (1 - e * .62) + (yuru ? Math.sin(q) * .07 : Math.sin(t * .8 + k.faz) * .1), 9, dt); g.position.y = k.sevinc > 0 ? Math.abs(Math.sin(k.sevinc * 9)) * .3 * k.sevinc : 0;
    g.rotation.y = yaklas(g.rotation.y, k.asama === "gidis" ? Math.PI : k.elinde && !yuru ? Math.PI * .82 : k.x > 0 ? -.2 : .12, 11, dt); g.rotation.x = yaklas(g.rotation.x, k.asama === "gidis" ? .16 : 0, 8, dt); g.rotation.z = yuru ? Math.sin(q) * .07 : 0; g.bas.rotation.x = k.elinde ? -.2 : 0;
    g.kollar.forEach((kol, i) => { kol.rotation.x = yaklas(kol.rotation.x, k.cebe && i ? .35 : k.elinde ? ELDE.kol.x : k.sevinc > 0 ? -2.95 : yuru ? -.5 + Math.sin(q + i * 3) * .5 : -.45, 14, dt); kol.rotation.z = yaklas(kol.rotation.z, (i ? 1 : -1) * (k.elinde ? -ELDE.kol.z : .16), 14, dt); kol.scale.y = yaklas(kol.scale.y, k.elinde ? ELDE.kol.uzat : 1, 14, dt); kol.el.scale.y = 1 / kol.scale.y; }); }
  const resimler = {}; let ressam, aynaS, aynaK, aynaAdam, ornekM = null;
  const ressamKur = () => { if (ressam) return; ressam = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); ressam.toneMapping = T.ACESFilmicToneMapping; ressam.toneMappingExposure = 1.15; ressam.debug.checkShaderErrors = false; ressam.setSize(320, 320, false); };
  const api = {
    // ekrandaki yer (px): arayüz uçan yazıları buraya koyar
    yer(ad) { gecici.copy(ad === "adam" ? adam.position : ad === "stajyer" ? stajyer.position : ad === "sol" ? SOL : ad === "pencere" ? CAM_ICI : tepe(+ad)); if (isNaN(+ad)) gecici.y += 2.9; gecici.project(cam); return [(gecici.x + 1) / 2 * gen, (1 - gecici.y) / 2 * yuk]; },
    olay(o) {
      if (["kovdu", "sersem", "ayip", "calindi", "gecti"].includes(o.tur)) return yol.olay(o); if (o.tur === "yol") yol.temizle();
      if (o.tur === "hapsu" || o.tur === "surpriz_basladi" && o.ad !== "sikisma" || o.tur === "uyandi") { const k = havuz.find(k => k.durum === "kuyruk" && !k.sira); if (k) k.saskin = 1.5; }
      if (o.tur === "banknot") { banknotAt(o.i, tepe(o.i)); desteler[o.i].zipla = 1; }
      else if (o.tur === "bos") { if (o.i < 0) desteler.forEach(d => d.zipla = -1); else desteler[o.i].zipla = -1; }
      else if (o.tur === "geri") { const b = ucan.findLast(x => x.tur === "el" && x.kim === adam && x.i === o.i); if (b) { b.tur = "kasa"; b.t = 0; } }
      else if (o.tur === "gun") ktYan = 1.6;
      else if (o.tur === "st_banknot") banknotAt(o.i, gecici.copy(stajyer.position).add(new T.Vector3(.7, .9, .5))).kim = stajyer; // kendi çekmecesinden
      else if (o.tur === "maas_basladi") mesaj = { b: "MAAŞ GÜNÜ", k: "PRİMLER 1,5 KAT", t: 1.7, r: "#ffc861" };
      else if (o.tur === "son_musteri") { const v = d2?.kuyruk[0]; mesaj = v ? { b: d2.kuyruk.length > 1 ? "SON MÜŞTERİLER" : "SON MÜŞTERİ", k: "GİŞE KAPANIYOR", t: 1.3, r: "#ffc861" } : null; }
      else if (o.tur === "gercek") { const k = kartlar.find(k => k.j === o.j && k.tur === "dur"); if (k) { inc.kapat(); k.tur = "kasa"; k.t = 0; desteler[k.i].zipla = 1; } }
      else if (o.tur === "parcalandi" || o.tur === "zulaya") { const k = kartlar.find(k => k.j === o.j && k.tur === "dur"), x = d2?.kuyruk[0]?.deste?.[o.j]; if (!k) return; k.t = 0; if (o.tur === "zulaya") { inc.kapat(); k.tur = "cebe"; cebeAt = 1; } else if (x && x.i === d2.genelge.yasak) { inc.kapat(); k.tur = "yuva"; } else { inc.kiy(k); s.remove(k.m); kartlar.splice(kartlar.indexOf(k), 1); } }
      else if (o.tur === "lamba") supheYan = 1.6;
      else if (o.tur === "cebe") { cebeAt = 1; for (let i = 0; i < 3; i++) { const b = banknotAt(Math.min(4, 1 + i), gecici.set((i - 1) * .3, 1.5, -2.4)); b.tur = "cebe"; } }
      else if (o.tur === "zula") { const b = banknotAt(3, gecici.set(0, 1.8, -2)); b.tur = "cebe"; cebeAt = 1; }
      else if (o.tur === "yakildi") { cebeAt = 1; altinSac(10, ADAM_X, 1.4, 1); }
      else if (o.tur === "yakalandi") { const k = havuz.find(x => x.no === o.no); if (k) k.kizgin = true; sars = 1; }
      else if (o.tur === "itti") { sars = .5; elAt = .5; }
      else if (o.tur === "sube") kapsulDusur();
      else if (o.tur === "denetim") { sars = o.bulundu ? 1 : .2; const k = havuz.find(x => x.no === o.no); if (k) k.memnun = !o.bulundu; }
      else if (o.tur === "ikmal" || o.tur === "kacti" || o.tur === "cocuk_gitti") { ucan.forEach(b => { if (b.tur === "el" && b.kim === adam) { b.tur = "kasa"; b.t = 0; } }); if (o.tur === "kacti") { sars = 1; kartDagit(); } }
      else if (o.tur === "doldu") desteler.forEach(d => d.zipla = 1);
      else if (o.tur === "stajyer_bitti") { stSevinc = 1; ucan.forEach(b => { if (b.tur === "el" && b.kim === stajyer) { b.tur = "yuva"; b.t = 0; } }); const k = havuz.find(x => x.no === o.no); if (k) k.memnun = true; altinSac(4, 2.3, 2.2, -.8); }
      else if (o.tur === "terfi" || o.tur === "konfeti") altinSac(ALTIN, 0, 6, 1);
      else if (o.tur === "islem") { if (icatG && (o.sonuc === "tam" || o.is)) icatCalis = 2.6; ucan.forEach(b => { if (b.tur === "el" && b.kim === adam) { b.tur = "yuva"; b.t = 0; } }); elAt = 1; const k = havuz.find(x => x.no === o.no); if (k) { k.memnun = o.cocuk ? o.cocuk !== "al" : o.sonuc !== "yakalandi" && o.sonuc !== "haksiz"; if (o.cocuk === "al") k.kizgin = true; }
        if (o.sonuc === "tam") { sevinc = 1; altinSac(o.bahsis ? 30 : 7, 0, 1.7, -2.4); for (let i = 0; i < (o.bahsis ? 14 : 6); i++) { const b = banknotAt(Math.floor(Math.random() * 5), gecici.set((Math.random() - .5) * 2.4, 1.5, -2.6)); b.tur = "firla"; b.hiz.set((Math.random() - .5) * 7, 6 + Math.random() * 5, 2 + Math.random() * 4); } } else if (o.sonuc !== "hile") sars = o.sonuc === "yakalandi" || o.sonuc === "haksiz" ? 1 : .35; }
    },
    // Vesikalık ve dükkân resimlerini çeken ikinci çizici: programları önceden derlenir. Örnek parçaların malzemesi elde kalır, bırakılırsa program da silinir
    async ressamIsit(d) {
      if (ornekM) return; ornekM = []; ressamKur(); const sc = new T.Scene(), c = new T.PerspectiveCamera(24, 1, .1, 20), g = new T.Group(); sc.add(g, new T.HemisphereLight("#fff6e4", "#6a4a34", 2.1), new T.DirectionalLight("#fff1d8", 2.6));
      const duz = (renk, a) => new T.MeshStandardMaterial({ color: renk, roughness: .75, ...a }), yap = [() => insan(M, KONUSAN.cayci), () => P.adam(M), () => P.musteri(duz, { ...KISILER[0] }), ...["roket", "boru", "kavanoz", "makine"].map(k => () => P.esya(M, k)), ...["esofman", "pelerin"].map(k => () => P.giysi(M, k)), () => elYap({ eldiven: true }), ...["cay", "atki"].map(k => () => icatlar?.icatModel(M, k)), () => kediMod?.kediYap(M).g];
      if (d?.kedi) await kediYukle(); for (const f of yap) { const x = f(); if (x) g.add(x); await nefes(); } await ressam.compileAsync(sc, c); g.traverse(o => { if (o.isMesh) { ornekM.push(o.material); o.geometry.dispose(); } });
      await nefes(); api.portre("cayci"); /* haritada hep görünür: resmi kapakta beklerken çekilir */
    },
    isiniyor: () => gorsel.isiniyor(),
    guncelle(d, dt) { gorsel.kapi(true); try { this.ciz(d, dt); } finally { gorsel.kapi(false); } },
    ciz(d, dt) {
      if (!isiniyor) bekci.kare(dt, d.yol ? "yol" : kip); yolAcik = !!d.yol; if (d.yol) { boyut(); return yol.guncelle(d.yol, E, yolSuresi(E, d), gorunus(d), d.sube, 1 - d.yol.calinan / d.canta, dt, gen, yuk); }
      if (kip === "oyun") { boyut(); const ol = salon.guncelle(dt, gen, yuk, oyunDonuk); if (ol.length) dokunuldu(ol, "oyun"); return; }
      if (kip === "gorev") { gorevKare(dt); return; }
      if (kip === "mahalle") { boyut(); mahalle.guncelle(d, E, dt, gen, yuk, ust, alt, havasi(d)); if (++isinma > 8) pen.hazirla(d.sube, 1); if (isinma > 60 && isinma % 30 === 0) yerliHazir(d.sube); return; } // camın dışı haritadayken hazırlanır, makineye girince takılmaz
      boyut(); zaman += dt; d2 = d; const t = zaman, tk = d.takili;
      adam.giydir(gorunus(d));
      // Bölüm: mahalle ya da havalimanı
      if (bolum !== d.sube) { bolum = d.sube; stajyer.visible = false; stajyer = calisan(d.sube); kurTabela.visible = bolum === HAVA; pervazAg.material = sus.pervaz(bolum); sus.bolge(bolum); for (const k of havuz) if (k.o.yer !== undefined) { if (k.o.yer === bolum) s.add(k.m); else { k.m.visible = false; k.durum = "bos"; k.no = null; s.remove(k.m); uyut(k.m); } } W.color.set(GOVDE[bolum][0]); W2.color.set(GOVDE[bolum][1]); }
      const disari = pen.guncelle(dt, { bolge: bolum, gunOran: d.gunBoy ? 1 - d.gunKalan / d.gunBoy : .4, hava: havasi(d) }); gun.color.copy(disari.isik); gun.intensity = 120 * disari.guc;
      if (bolum === HAVA) { ktYan = Math.max(0, ktYan - dt); kurCiz(d.kur, ktYan > 0 && Math.floor(ktYan * 5) % 2 === 0); }
      // Yatırılan kartlar
      const on = d.kuyruk[0], yatir = on?.tur === "yatir"; if (yatir && d.asama !== "gidis" && kartNo !== on.no) { kartDagit(); kartDiz(on); } else if (kartNo !== null && (!yatir || d.asama === "gidis")) kartDagit(yatir ? on : null);
      const elde = kartlar.filter(k => k.tur === "dur" && k.m.visible);
      for (let i = kartlar.length - 1; i >= 0; i--) { const k = kartlar[i], p = k.m.position; k.t += dt; if (k.t < 0) continue; 
        const yer = k.tur === "dur" ? elde.indexOf(k) : 0, o = yer - (elde.length - 1) / 2; if (k.tur === "dur") gecici.set(el.position.x + .04 + o * .3, el.position.y + .7 - Math.abs(o) * .05, el.position.z + .3 + yer * .03); else if (k.tur === "cebe") { gecici.copy(adam.position); gecici.y += .75; gecici.x += .35; } else if (k.tur === "kasa") gecici.copy(tepe(k.i)); else gecici.set(0, 1.42, -4.4);
        p.lerp(gecici, 1 - Math.exp(-(k.tur === "dur" ? 11 : 9) * dt)); k.m.scale.setScalar(yaklas(k.m.scale.x, k.tur === "dur" ? .92 : k.tur === "cebe" ? .22 : .42, 10, dt)); k.m.rotation.x = yaklas(k.m.rotation.x, k.tur === "kasa" ? -1.1 : -.22, 10, dt); k.m.rotation.z = yaklas(k.m.rotation.z, k.tur === "dur" ? -o * .13 : 0, 12, dt);
        if (k.tur !== "dur" && k.t > .55) { s.remove(k.m); kartlar.splice(i, 1); } }
      const bakilan = yatir && d.asama !== "gidis" ? on.bakilan : undefined; if (bakilan !== undefined && !inc.acikMi()) { const k = kartlar.find(k => k.j === bakilan && k.tur === "dur"); if (k && k.t > .3) inc.ac(on.no, bakilan, k, E.banknotlar[k.i], on.deste[bakilan].sahte); } else if (bakilan === undefined) inc.kapat();
      const incYer = inc.guncelle(d, t, dt, adam, { belli: yatir && dikkatCeken(E, d) !== null, tarama: tk.dedektor && d.oto && yatir && bakilan !== undefined && !on.elle ? on.bakis / E.dedektor.banknot_sn : -1 }), elinde = d.el.length || yatir && d.asama !== "gidis";
      // Adam
      const sure = deger(E, d, "yurume_sn") / 2; cebeAt = Math.max(0, cebeAt - dt * 1.5); sevinc = Math.max(0, sevinc - dt * 1.1); stSevinc = Math.max(0, stSevinc - dt);
      isciOynat(adam, { x: incYer?.x ?? ADAM_X, z: incYer?.z, asama: d.asama, pay: d.kalan / sure, elinde: elinde && d.asama !== "donus", cebe: cebeAt > 0, sevinc, faz: 0 }, t, dt);
      govde.guncelle(dt, t, d.asama === "gidis" || d.asama === "donus" || elAt > 0 || !!d.makine); hediyeRaf.goster(hediyeler(d), dt, t); sus.guncelle(dt, t, d.gunBoy ? 1 - d.gunKalan / d.gunBoy : .4, tk); kediOyna(d, dt); icatDur(d, dt, t);
      // Yükseltmeler: yeni alınan büyüyerek belirir
      const var2 = { ...tk, eski: digerGelir(E, d) > 0 }; onceTakili ??= var2; for (const [k, g] of [...Object.entries(esyalar), ["cerceve", cerceve], ["boru", paraBorusu], ["eski", eskiBoru]]) { const acik = !!var2[k], b = g.userData.b ?? 1; if (acik && !g.visible) g.userData.t = 0; g.visible = acik; if (acik) { g.userData.t = (g.userData.t ?? 9) + dt; const u = Math.min(1, g.userData.t / .45); g.scale.setScalar(b * (u < 1 ? .2 + .8 * u + Math.sin(u * Math.PI) * .25 : 1)); } }
      makineAyak.visible = !!tk.makine; cayAyak.visible = !!tk.cay; evrakAyak.visible = !!tk.evrak; adam.eldivenTak(!!tk.eldiven); calisanlar.forEach(c => c.kep.visible = !!(tk.kurs || tk.dil || tk.evrak)); if (tk.makine) esyalar.makine.merdane.rotation.x += dt * (d.makine ? 40 : 0);
      const ucuyor = d.asama !== "hazir"; esyalar.roket.alev.forEach((a, i) => { a.visible = ucuyor; a.scale.y = 1 + Math.sin(t * 40 + i) * .3; }); if (tk.roket && ucuyor) { adam.position.y += .22 + Math.sin(t * 14) * .05; adam.rotation.x = .3 * (d.asama === "gidis" ? 1 : -.4); } if (tk.dil) esyalar.dil.kure.rotation.y += dt * .7;
      supheYan = Math.max(0, supheYan - dt); supheKutu.visible = d.hileAcik; supheler.forEach((a, i) => { a.visible = d.hileAcik; a.material.color.set(i < d.suphe && !(supheYan > 0 && i === d.suphe - 1 && Math.floor(supheYan * 8) % 2) ? "#ff4a30" : "#3a2420"); });
      for (let i = kapsuller.length - 1; i >= 0; i--) { const k = kapsuller[i]; k.t += dt; k.v.y -= 9 * dt; k.m.position.addScaledVector(k.v, dt); k.m.rotation.z -= dt * 6; if (k.m.position.y < .9 && k.v.y < 0) { k.v.y *= -.45; k.m.position.y = .9; if (!k.acildi) { k.acildi = true; altinSac(9, k.m.position.x, 1, k.m.position.z); } } if (k.t > 1.4) { s.remove(k.m); kapsuller.splice(i, 1); } }
      // Stajyer: müşterisinin parasını desteden kendi toplar, yuvaya kendi götürür
      const st = d.stajyer; stajyer.visible = !!tk.ekip; isciOynat(stajyer, { x: ST_X, asama: st?.asama ?? "hazir", pay: st ? st.kalan / (st.sure || 1) : 0, elinde: !!st?.el?.length && st.asama !== "donus", sevinc: stSevinc, faz: 1.7 }, t, dt);
      // Kasetler
      const tavan = deger(E, d, "kaset_adedi"); desteler.forEach((k, i) => { desteCiz(k, d.ikmal ? 0 : d.kasa[i], tavan, d.genelge.yasak === i); k.zipla = Math.sign(k.zipla) * Math.max(0, Math.abs(k.zipla) - dt * 5); k.g.position.y = k.zipla > 0 ? -.09 * k.zipla : 0; k.g.rotation.z = k.zipla < 0 ? Math.sin(t * 60) * .06 * -k.zipla : 0; });
      tabela.forEach((a, i) => { a.visible = !!tk.tabela || d.maas > 0; a.material = d.maas > 0 ? ((Math.floor(t * 7) + i) % 2 ? yanik : sonuk) : (Math.floor(t * 3) + i) % 4 ? yanik : sonuk; });
      [adam, stajyer].forEach((a, i) => a.bas.kirp?.((t * .8 + i * 1.9) % 3.6 < .1 ? .86 : -.62));
      // Müşteriler
      const yanda = st && st.asama !== "donus" ? st.no : null;
      d.kuyruk.forEach((m, i) => { let k = havuz.find(x => x.no === m.no); if (!k) { const cocuk = m.tur === "cocuk" ? 1 + m.tip % COCUK.length : undefined, kisi = m.kim ? KONUSAN[m.kim] : m.is && m.yuz !== undefined ? KISILER[m.yuz] : undefined, uygun = x => x.durum === "bos" && (kisi ? x.o === kisi : x.o.cocuk === cocuk && !!x.o.fotr === (m.tur === "mufettis") && (x.o.yer ?? bolum) === bolum); /* kart isteyen, kimliğindeki yüzle gelir */ if (!kisi && !cocuk && m.tur !== "mufettis") k = yuzluk(m.no); k ??= havuz.find(x => uygun(x) && !x.m.visible) ?? havuz.find(uygun); if (!k && (cocuk || kisi || m.tur === "mufettis")) { const o = kisi ?? (cocuk ? COCUK[cocuk - 1] : MUFETTIS); if (!havuz.some(x => x.o === o)) k = bul(o); /* o kişi hâlâ camdaysa yerinden alınmaz */ } if (!k) return; Object.assign(k, { no: m.no, durum: "kuyruk", ruh: 0, memnun: false, kizgin: false, t: 0 }); k.m.position.set(9, 0, -9); k.m.visible = true; if (!k.o.fotr) havayaGiydir(k, havasi(d), M, m.no); }
        k.sira = i; k.hal = m.hal; k.hedefRuh = i || m.ogretici || m.tur === "mufettis" || m.tur === "cocuk" ? 0 : Math.max(0, 1 - m.sabir / E.musteri_sabri_sn); });
      const onde = havuz.find(k => k.durum === "kuyruk" && k.sira === 0 && d.kuyruk[0]?.no === k.no);
      havuz.forEach((k, i) => {
        if (!k.m.visible) return; k.t += dt; if (k.durum !== "gider" && k.durum !== "bos" && yanda === k.no) { k.durum = "yan"; k.hedefRuh = 0; k.sira = 9; } else if (k.durum !== "gider" && k.durum !== "bos" && !d.kuyruk.some(m => m.no === k.no)) { const y = k.durum === "yan"; k.durum = "gider"; k.t = 0; k.yon = y ? 1 : -1; k.hedefRuh = k.kizgin || !y && !k.memnun && d.evre === "gun" ? 1 : 0; }
        const p = k.m.position; if (k.durum === "gider") { if (k.t > (k.memnun ? .45 : .7)) p.x += k.yon * dt * 11; p.y = -.35 + Math.abs(Math.sin(k.t * 11)) * (k.memnun ? .5 : .16); if (Math.abs(p.x) > 9) { k.m.visible = false; k.durum = "bos"; k.no = null; resimUyut(k.m); } }
        else { const [x, y, zz, olc] = k.durum === "yan" ? YAN : (tk.ekip ? YER2 : YER)[Math.min(k.sira, 4)], bekle = havuz.some(q => q.durum === "gider" && q.yon < 0 && q.m.visible && p.z < q.m.position.z - .5 && Math.abs(q.m.position.x) < 3.2); /* giden çekilmeden öne geçme */ if (!bekle) { p.x = yaklas(p.x, k.durum === "kuyruk" && k.sira > 4 ? 9 : x, 7, dt); /* beşinciden sonrası üst üste binmesin, sırası gelince yandan girer */ p.z = yaklas(p.z, zz, 6, dt); k.m.scale.setScalar(yaklas(k.m.scale.x, olc * (k.o.cocuk ? .8 : 1), 6, dt)); } const basar = k.o.cocuk && !k.sira && k.durum === "kuyruk" && d.asama !== "gidis"; k.zip = yaklas(k.zip ?? 0, basar ? 1 : 0, 6, dt); /* çocuk zıplayıp tuşlara vurur */ p.y = (k.taban = yaklas(k.taban ?? y, y + Math.sin(t * 1.4 + i) * .05, 7, dt)) + (k.o.cocuk ? k.zip * Math.abs(Math.sin(t * 5.2)) * .5 : 0); }
        { const olay = k.memnun ? 2 : k.kizgin ? 3 : k.durum === "kuyruk" && !k.sira ? 1 : 0; if (olay !== k.yayOlay) { k.yayH = (k.yayH ?? 0) + [0, 1.5, 3.2, -1.6][olay]; k.yayOlay = olay; } // çizgi film yayı: öne geçince ve sevinince esner, kızınca çöker
          const adim = Math.min(dt, .033); k.yayH = ((k.yayH ?? 0) - (k.yay ?? 0) * 190 * adim) * Math.exp(-7.5 * adim); k.yay = Math.max(-.12, Math.min(.12, (k.yay ?? 0) + k.yayH * adim)); const o = k.m.scale.x; k.m.scale.y = o * (1 + k.yay); k.m.scale.z = o * (1 - k.yay * .4);
          k.m.rotation.z = Math.sin(t * .9 + i * 1.7) * .018 + (olay === 3 ? Math.sin(t * 34) * .022 : 0) - k.yay * .25; }
        k.ruh = yaklas(k.ruh, k.hedefRuh ?? 0, k.durum === "gider" ? 14 : 5, dt); k.m.ruh(k.ruh);
        const bx = (adam.position.x - p.x) * .012, by = d.el.length ? -.035 : -.05; k.m.hal(k.hal ?? ""); if (k.m.bas.pervane) k.m.bas.pervane.rotation.y += dt * (k.zip > .5 ? 14 : 3); if (k.m.uyku?.visible) k.m.uyku.position.y = Math.sin(t * 1.6) * .08; k.saskin = Math.max(0, (k.saskin ?? 0) - dt); const q = k === onde ? d.kuyruk[0] : undefined;
        k.el = k.can.guncelle(dt, { ruh: yuzHali(k, q), konusuyor: !!q?.is && q.onde < 2.6 && q.cevap === undefined && d.asama !== "gidis", bak: [bx * 1.6 + k.m.bak[0], by + k.m.bak[1]], bas: [0, k.sira ? -p.x * .06 : 0] });
      });
      // Banka kartı
      const kartli = !!on?.evrak && d.asama !== "gidis" && onde && Math.abs(onde.m.position.x) < 1.2; if (kartli && kartSahip !== on.no) { kartSahip = on.no; bankaKarti.position.set(-.75, 1.42, -4.4); bankaKarti.visible = true; } if (bankaKarti.visible) { gecici.set(-.75, kartli ? 1.72 : 1.42, kartli ? -2.35 : -4.6); bankaKarti.position.lerp(gecici, 1 - Math.exp(-(kartli ? 7 : 5) * dt)); bankaKarti.rotation.x = yaklas(bankaKarti.rotation.x, kartli ? -.3 : -1.2, 8, dt); bankaKarti.rotation.z = kartli && on.isaret !== undefined ? Math.sin(t * 22) * .05 : .06; if (!kartli && bankaKarti.position.z < -4.2) { bankaKarti.visible = false; kartSahip = null; } }
      // Parmaklar
      elAt = Math.max(0, elAt - dt * 1.6); mesaj = mesaj && (mesaj.t -= dt) > 0 ? mesaj : null; const var_ = onde && Math.abs(onde.m.position.x) < 1.2 && !onde.o.fotr; if (onde && elAt <= 0) { el.ten.color.copy(onde.m.ten.color).multiplyScalar(.72); el.kol.color.set(onde.o.ust); }
      const cocukta = on?.tur === "cocuk" && var_, uzat = (yatir || cocukta) && d.asama !== "gidis" && var_; el.scale.setScalar(yaklas(el.scale.x, onde?.o.cocuk ? .76 : 1.0, 12, dt)); harclikKoy(cocukta ? on : null, d.asama === "gidis", dt); el.position.z = yaklas(el.position.z, uzat ? -1.32 : elAt > .55 ? -1.9 : elAt > 0 || !var_ ? -6 : -1.62, elAt > .55 ? 16 : 8, dt); elKivrik = yaklas(elKivrik, elAt > 0 && elAt < .8 ? 1 : yatir && uzat && elde.length ? .72 : 0, 14, dt); el.position.x = yaklas(el.position.x, yatir && uzat ? -.5 : .55, 7, dt); el.el.rotation.x = yaklas(el.el.rotation.x, yatir && uzat ? .05 : harclik.visible ? .3 : .92, 8, dt); el.visible = el.position.z > -5.6; elFaz = onde?.el?.elFaz ?? elFaz + dt * 1.6; el.kivir(elKivrik, elFaz, uzat ? 0 : onde?.el?.el ?? 1);
      // Banknotlar
      for (const kim of [adam, stajyer]) { const elde = ucan.filter(b => b.tur === "el" && b.kim === kim).sort((a, b) => a.i - b.i), toplu = (kim === adam ? d.asama : d.stajyer?.asama) === "gidis", o = kim.scale.x, yer = eldeYer(elde.map(b => b.i), toplu), sn = Math.sin(kim.rotation.y), cs = Math.cos(kim.rotation.y);
        elde.forEach((b, i) => { const y = yer[i], q = 1 - Math.exp(-(toplu ? 40 : 15) * dt), b2 = ELDE.EN * o; gecici.set(kim.position.x + sn * ELDE.ILERI * o + y.x * o, kim.position.y + y.y * o, kim.position.z + cs * ELDE.ILERI * o + y.z * o); b.m.position.lerp(gecici, q); b.m.rotation.x = yaklas(b.m.rotation.x, 1.32, 13, dt); b.m.rotation.y = yaklas(b.m.rotation.y, y.aci, 13, dt); b.m.rotation.z = yaklas(b.m.rotation.z, 0, 13, dt); b.m.scale.set(yaklas(b.m.scale.x, b2, 12, dt), .02, yaklas(b.m.scale.z, b2, 12, dt)); });
        const bant = kim === adam ? bantlar[0] : bantlar[1], tut = toplu && elde.length > 1; bant.t = yaklas(bant.t ?? 0, tut ? 1 : 0, tut ? 9 : 30, dt); bant.visible = tut && bant.t > .05; if (bant.visible) { bant.position.copy(elde[0].m.position); bant.position.z += .012; bant.position.x -= .02 * o; bant.rotation.copy(elde[0].m.rotation); bant.scale.set(o * .085, .05, o * .86 * bant.t); } }
      for (let i = ucan.length - 1; i >= 0; i--) { const b = ucan[i]; if (b.tur === "el") continue; b.t += dt; let bitti = false;
        if (b.tur === "kasa") { b.m.position.lerp(tepe(b.i), 1 - Math.exp(-14 * dt)); b.m.rotation.x = yaklas(b.m.rotation.x, .42, 12, dt); b.m.scale.set(yaklas(b.m.scale.x, .6, 12, dt), .02, yaklas(b.m.scale.z, .6, 12, dt)); bitti = b.t > .35; }
        else if (b.tur === "cebe") { gecici.copy(adam.position); gecici.y += .75; gecici.x += .35; b.m.position.lerp(gecici, 1 - Math.exp(-7 * dt)); b.m.scale.set(yaklas(b.m.scale.x, .3, 5, dt), .02, yaklas(b.m.scale.z, .3, 5, dt)); bitti = b.t > .8; }
        else if (b.tur === "yuva") { gecici.set(0, 1.42, -4.6); b.m.position.lerp(gecici, 1 - Math.exp(-11 * dt)); b.m.rotation.x = yaklas(b.m.rotation.x, .5, 14, dt); /* yan dönüp çizgiye inmez */ bitti = b.t > .5; }
        else { b.hiz.y -= 13 * dt; b.m.position.addScaledVector(b.hiz, dt); b.m.rotation.x += dt * 7; b.m.rotation.z += dt * 5; b.m.scale.set(.6, .02, .6); bitti = b.t > 1.5; }
        if (bitti) { s.remove(b.m); ucan.splice(i, 1); } }
      al.forEach((a, i) => { if (a.t < 1.6) { a.t += dt; a.v.y -= 13 * dt; a.p.addScaledVector(a.v, dt); if (a.p.y < .06 && a.v.y < 0) { a.p.y = .06; a.v.y *= -.42; a.v.x *= .7; a.v.z *= .7; } } const o = a.t < 1.3 ? 1 : Math.max(0, 1 - (a.t - 1.3) / .3); altin.setMatrixAt(i, Mx.compose(a.p, Qx.setFromEuler(new T.Euler(a.d + a.t * 9, a.d, a.t * 6)), Sx.setScalar(o))); }); altin.instanceMatrix.needsUpdate = true;
      // Ekran ve kamera
      const m = d.kuyruk[0], sabir = m && (m.ogretici ? 1 : Math.max(0, m.sabir / (m.tur === "cocuk" ? E.cocuk.sabir_sn : E.musteri_sabri_sn))), birim = m?.doviz === undefined ? "LOPA" : E.doviz.paralar[m.doviz].ad.toLocaleUpperCase("tr"), sayi = m && String(yatir ? m.deste.reduce((a, x) => a + E.banknotlar[x.i], 0) : m.miktar ?? m.tutar), renk = yatir ? "#8fd0ff" : m?.doviz === undefined ? undefined : "#ffc861";
      if (mesaj) ekranCiz(mesaj.b, mesaj.k, 1, mesaj.r); else if (d.evre !== "gun") ekranCiz("KAPALI", d.evre === "sabah" ? "GİŞE AÇILMADI" : "MESAİ BİTTİ", 0); else if (d.ikmal) ekranCiz(String(Math.ceil(d.ikmal)), "KASETLER DOLUYOR", 1 - d.ikmal / E.ikmal_sn); else if (m?.tur === "mufettis") ekranCiz("MÜFETTİŞ", "KASAYI SAYIYOR", Math.max(0, (m.sayim ?? 0) / E.hile.denetim_sn), "#ff7a5c");
      else if (m?.is) d.asama === "gidis" ? ekranCiz("TAMAM", YOLDA[m.is], 1) : (([b, k, q]) => ekranCiz(b, k, sabir, q))(EKRAN[m.is](m)); else if (m?.tur === "cocuk") d.asama === "gidis" ? ekranCiz(m.karar === "gonder" ? "HADİ EVE" : "HATA", m.karar === "gonder" ? "BURASI OYUNCAK DEĞİL" : m.karar ? "HARÇLIK ALINIYOR" : "ÇOCUĞA PARA GİDİYOR", 1, m.karar === "gonder" ? undefined : "#ff7a5c") : ekranCiz(rastTus(t), "TUŞLARA BASIYOR", sabir, "#ffc861"); else if (m && d.asama !== "gidis") m.tur === "evrak" ? ekranCiz(m.evrak.is === "havale" || m.evrak.is === "kontor" ? sayi : { bakiye: "BAKİYE", sifre: "ŞİFRE" }[m.evrak.is], { havale: "HAVALE YAPIYOR", kontor: "KONTÖR YÜKLÜYOR", bakiye: "SORUYOR", sifre: "DEĞİŞTİRİYOR" }[m.evrak.is], sabir, "#d9c2ff") : m.borc ? ekranCiz(String(m.borc.tutar), biliniyor(d, m) ? `BORÇ, ÜSTÜ ${m.tutar}` : `BORÇ, ${m.borc.verilen.reduce((a, i) => a + E.banknotlar[i], 0)} VERDİ`, sabir, "#ffb08a") : ekranCiz(sayi, yatir ? on.deste.some(x => x.bakti || x.ayrildi) || on.bakilan !== undefined ? `${on.deste.filter(x => x.bakti || x.ayrildi).length + (on.bakilan !== undefined)} / ${on.deste.length} ${tk.dedektor && !on.elle ? "TARANIYOR" : "BANKNOT"}` : "LOPA YATIRIYOR" : m.doviz !== undefined && biliniyor(d, m) ? `${birim} = ${istenen(E, d, m)} LOPA` : birim + (m.doviz === undefined ? " İSTİYOR" : " BOZDURUYOR"), sabir, renk); else if (m) m.tur === "evrak" || m.isaret !== undefined ? ekranCiz(m.isaret !== undefined ? "RET" : "ONAY", m.isaret !== undefined ? "KART GERİ VERİLİYOR" : "İŞLEM YAPILIYOR", 1, m.isaret !== undefined ? "#ff7a5c" : undefined) : ekranCiz(sayi, yatir ? "SAYILIYOR" : "PARA YOLDA", 1, renk); else { const [b, k, q] = REKLAM[Math.floor(t / 3.2) % REKLAM.length]; ekranCiz(b, k, 1, q); }
      sars = Math.max(0, sars - dt * 2.2); ampul.intensity = 42 + Math.sin(t * 9) * 1.5 - (sars > 0 && Math.sin(t * 50) > 0 ? 22 : 0); cam.position.set(CAM.x + fareX * 1.1 + Math.sin(t * 47) * .09 * sars, CAM.y + Math.sin(t * 53) * .09 * sars, CAM.z); cam.lookAt(BAK); if ((golgeSn += dt) >= .04) { golgeSn = 0; lamba.shadow.needsUpdate = true; } r.render(s, cam);
    },
    // Tek banknotun ekrandaki yeri: öğretici işaret ve testler için
    // kasetin ekrandaki kutusu: ipucu onu çerçeveler
    kediKutu() { const p = kediNerede(); return p && [p[0] - 34, p[1] - 34, 68, 68]; },
    pencereKutu: () => duzKutu(2.67, 2.83, 6.17, -2.72, -2.72), ekranKutu: () => duzKutu(1.71, 6.924, 8.336, -2, -2.14),
    kasetKutu(i) { const g = desteler[i].g.position.x; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [y, z] of [[desteler[i].tepe, -.52], [-.08, .6]]) for (const x of [-.32, .32]) { masa.localToWorld(gecici.set(g + x, y, z)).project(cam); const u = (gecici.x + 1) / 2 * gen, w = (1 - gecici.y) / 2 * yuk; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, w); y1 = Math.max(y1, w); } return [x0, y0, x1 - x0, y1 - y0]; },
    zipla(i) { const b = ucan.findLast(b => b.tur === "el" && b.kim === adam && b.i === i); if (b) b.m.position.y += .16; }, dugmeler: null, birakKutu: () => birakYeri(),
    elYeri: i => { const b = ucan.findLast(b => b.tur === "el" && b.kim === adam && (i === undefined || b.i === i)); if (!b) return null; gecici.copy(b.m.position); gecici.y += .25; gecici.project(cam); return [(gecici.x + 1) / 2 * gen, (1 - gecici.y) / 2 * yuk]; },
    // Yükseltme kartının resmi: odadaki modelin aynısı, ayrı küçük bir sahnede çekilir
    resim(k) { const ad = k === "ekip" ? k + bolum : k; if (resimler[ad]) return resimler[ad]; const g = k === "ekip" ? P.adam(M, CALISAN[bolum]) : k === "eldiven" ? (() => { const e = elYap({ eldiven: true }); e.ten.color.set("#f2b632"); e.kol.color.set("#c4473a"); e.scale.setScalar(.62); e.rotation.set(-.95, .5, 0); return e; })() : P.GIYSI_ADLARI.includes(k) ? P.giysi(M, k) : P.esya(M, k); return resimler[ad] = this.cek(g); },
    cek(g, en = 320) { const sc = new T.Scene(), c = new T.PerspectiveCamera(30, 1, .1, 20);
      sc.add(g, new T.HemisphereLight("#fff6e4", "#6a4a34", 2.1)); const l = new T.DirectionalLight("#fff1d8", 2.6); l.position.set(2, 4, 4); sc.add(l); const kutuS = new T.Box3().setFromObject(g), o = kutuS.getCenter(new T.Vector3()), b = kutuS.getSize(new T.Vector3()), u = Math.max(b.x, b.y, b.z * .8) / 2 / Math.tan(.262) * 1.22; c.position.set(o.x + u * .32, o.y + u * .3, o.z + u * .92); c.lookAt(o); sigdirKadraj(g, c);
      ressamKur(); ressam.setSize(en, en, false); ressam.render(sc, c); modelBirak(sc); return ressam.domElement.toDataURL(); },
    icatOynat: (g, t, c) => icatlar?.icatOynat(g, t, c),
    icatModel: k => icatlar?.icatModel(M, k) ?? P.esya(M, "makine"), icatBuyuk(k) { return icatlar ? this.cek(icatlar.icatModel(M, k), 640) : null; }, icatResmi(k) { const ad = "icat-" + k; if (resimler[ad]) return resimler[ad]; if (!icatlar) return this.resim("makine"); return resimler[ad] = this.cek(icatlar.icatModel(M, k)); },
    kediPortre() { this.resim("roket"); const sc = new T.Scene(), c = new T.PerspectiveCamera(24, 1, .1, 20), k = kediMod.kediYap(M), l = new T.DirectionalLight("#fff1d8", 2.6); for (let i = 0; i < 40; i++) k.guncelle(.05, { poz: "otur", bak: [0, .1], kuyruk: .4 }); l.position.set(-2, 4, 4); k.g.rotation.y = .3; sc.add(k.g, new T.HemisphereLight("#fff6e4", "#6a4a34", 2.1), l); k.g.updateMatrixWorld(true); c.position.set(0, .5, 1.75); c.lookAt(.06, .37, 0); ressam.render(sc, c); return ressam.domElement.toDataURL(); },
    // Konuşanların yüzü: omuzdan yukarısı
    kediYukle, portre(kim, giyili) { if (kim === "dekont" && kediMod) return resimler.dekont ??= this.kediPortre(); const hedefKim = kim.startsWith("kim-") ? KIMDEN[kim.slice(4)] : null; if (!hedefKim && !KONUSAN[kim] && !["sen", "tolga"].includes(kim)) kim = "cayci"; const ekip = YARDIMCI.indexOf(kim);
      const ad = "yuz-" + kim + (kim === "sen" ? JSON.stringify(giyili) : ""); if (resimler[ad]) return resimler[ad]; this.resim("roket"); const sc = new T.Scene(), c = new T.PerspectiveCamera(24, 1, .1, 20);
      const g = kim === "sen" ? P.adam(M) : ekip >= 0 ? P.adam(M, CALISAN[ekip]) : kim === "derya" ? P.adam(M, { stajyer: true, kadin: true, renk: KONUSAN.derya }) : insan(M, hedefKim ?? KONUSAN[kim]);
      if (kim === "sen") g.giydir(giyili); if (kim === "nermin") { const k = P.giysi(M, "kalin"); g.bas.add(k); } g.updateMatrixWorld(true); const y = g.bas.getWorldPosition(new T.Vector3()).y; if (kim === "cayci") { const b = new T.Group(); b.add(koy(silindir(.07, .055, .17, M("#b5451f"), 20), 0, .1, 0), koy(silindir(.078, .06, .2, M("#dff2f5", { transparent: true, opacity: .35, roughness: .1 }), 20), 0, .11, 0), koy(silindir(.14, .11, .02, M("#fbf3e2"), 24), 0, 0, 0)); g.add(koy(b, .3, y - .42, .34)); }
      sc.add(g, new T.HemisphereLight("#fff6e4", "#6a4a34", 2.1)); const l = new T.DirectionalLight("#fff1d8", 2.6); l.position.set(-2, 4, 4); sc.add(l); g.rotation.y = kim === "sen" ? -.25 : .25; c.position.set(0, y + .02, 2.75); c.lookAt(0, y - .02, 0); ressam.render(sc, c); modelBirak(sc); return resimler[ad] = ressam.domElement.toDataURL();
    },
    // Camdaki müşterinin vesikalığı: kimlikte ve bankanın kartında
    yuz(i) { const ad = "kisi-" + i; if (resimler[ad]) return resimler[ad]; this.resim("roket"); const sc = new T.Scene(), c = new T.PerspectiveCamera(24, 1, .1, 20), g = P.musteri((renk, a) => new T.MeshStandardMaterial({ color: renk, roughness: .75, ...a }), { ...KISILER[i] }); g.updateMatrixWorld(true); const y = g.bas.getWorldPosition(new T.Vector3()).y;
      sc.add(g, new T.HemisphereLight("#fff3dc", "#9a6a48", 3.1)); const l = new T.DirectionalLight("#ffe9c4", 3.3); l.position.set(-2, 4, 4); sc.add(l); c.position.set(0, y + .1, 4.9); c.lookAt(0, y - .04, 0); ressam.render(sc, c); modelBirak(sc); return resimler[ad] = ressam.domElement.toDataURL(); },
    // Bölgenin küçük haritası: n kaç ATM kurulduysa o kadarı renkli
    krokiResmi(i, n) { const ad = `kroki-${i}-${n}`; if (resimler[ad]) return resimler[ad]; const b = document.createElement("canvas"), c = document.createElement("canvas"), B = KROKI[i]; kagitCiz(b, B, z => z < n); c.width = 260; c.height = 230; const [ax, az] = B.yer.atm0, en = 19, x0 = Math.max(-KAGIT.x, Math.min(KAGIT.x - en, ax - en / 2)), z0 = Math.max(KAGIT.z0, Math.min(KAGIT.z1 - en, az - en * .55)); kucukHarita(c, b, B, z => z < n, [x0, z0, en]); return resimler[ad] = c.toDataURL("image/jpeg", .86); },
    oyunResmi(tur) { const ad = "oyun-" + tur; if (resimler[ad]) return resimler[ad]; salon ??= salonKur(r, M); gorsel.kapi(false); /* resmi hemen okunacak, derleme beklenmez */ const w = canvas.width, h = canvas.height; salon.resim(tur, w, h); const c = document.createElement("canvas"); c.width = c.height = 300; const k = w, y = Math.max(0, h * { yagmur: .68, kule: .52, kasa: .42 }[tur] - k / 2); c.getContext("2d").drawImage(canvas, 0, y, k, k, 0, 0, 300, 300); return resimler[ad] = c.toDataURL("image/jpeg", .86); },
    // Dolaptaki ayna: giyinmiş veznedar yavaşça döner, sonucu verilen tuvale çizer
    ayna(tuv, giyili, t) {
      this.resim("roket"); if (!aynaS) { aynaS = new T.Scene(); aynaAdam = P.adam(M); aynaS.add(aynaAdam, new T.HemisphereLight("#fff6e4", "#6a4a34", 2)); const l = new T.DirectionalLight("#fff1d8", 2.7); l.position.set(2, 4, 4); aynaS.add(l); aynaK = new T.PerspectiveCamera(27, 1, .1, 20); aynaK.position.set(0, 1.1, 3.75); aynaK.lookAt(0, .84, 0); }
      aynaAdam.giydir(giyili); aynaAdam.rotation.y = Math.sin(t * .7) * .55; aynaAdam.kollar.forEach((k, i) => k.rotation.x = -.12 + Math.sin(t * 1.4 + i * 3) * .08); aynaAdam.position.y = Math.abs(Math.sin(t * 1.4)) * .012; ressam.render(aynaS, aynaK); const c = tuv.getContext("2d"); c.clearRect(0, 0, tuv.width, tuv.height); c.drawImage(ressam.domElement, 0, 0, tuv.width, tuv.height);
    },
    mahalleKur() { mahalle ??= mahalleKur(r, M, () => P.adam(M)); }, kip(ad) { if (ad === "mahalle") api.mahalleKur(); kip = ad; }, kipAdi: () => kip, get mahalle() { return mahalle; }, set gezilir(f) { gezilir = f; }, etiketEli(kap) { etikettenCek(kap, { el: harEl, yeri, yakala: id => { try { canvas.setPointerCapture(id); } catch {} } }); }, get salon() { return salon; }, oyunBasla(tur, giyili, seviye) { salon ??= salonKur(r, M); kip = "oyun"; return salon.basla(tur, giyili, seviye); }, oyunDondur(v) { oyunDonuk = v; },
    ...gorevler,
    yolYeri: no => yol.yer(no, gen, yuk),
    evrakYeri: (y = 4.55) => { gecici.set(0, y, .2).project(cam); return (1 - gecici.y) / 2 * yuk; },
    eldeUst: () => { gecici.set(0, (ELDE.ORTA + .3) * adam.scale.x, Z_ADAM - ELDE.ILERI * adam.scale.x).project(cam); return (1 - gecici.y) / 2 * yuk; }, // veznedarın başının üstünde tuttuğu paraların üst kenarı
    elKur: el => el.forEach(i => banknotAt(i, tepe(i))), // kayıttan dönünce eldeki banknotlar
    incele: { alet: inc.alet, gordu: inc.gordu, davet: v => inc.davet(v), yerli: () => inc.yerli(), yer: (u, v) => { if (!inc.acikMi()) return null; inc.notYeri(u, v, gecici).project(cam); return [(gecici.x + 1) / 2 * gen, (1 - gecici.y) / 2 * yuk]; } },
    ekranAlti: () => { gecici.set(0, 6.72, -2.1).project(cam); return (1 - gecici.y) / 2 * yuk; },
    bilgi: () => ({ oran, golge: r.shadowMap.enabled, cizim: r.info.render.calls, ucgen: r.info.render.triangles, geo: r.info.memory.geometries, doku: r.info.memory.textures, prog: r.info.programs?.length, resimProg: ressam?.info.programs?.length }),
    // Ağırlık dökümü: hangi grup kaç çizim, kaç üçgen (gölge dahil)
    get cizici() { return r; }, // yalnız ölçüm için
    dokum() { const L = s.children.map(c => { let n = 0, u = 0; c.traverseVisible(x => { if (!x.isMesh) return; const g = x.geometry, a = (g.index?.count ?? g.attributes.position.count) / 3 * (x.isInstancedMesh ? x.count : 1), k = x.castShadow ? 2 : 1; n += k; u += a * k; }); return [Math.round(u), n, c.name || c.type, c.position.toArray().map(q => +q.toFixed(1)).join(",")]; }); return L.filter(x => x[1]).sort((a, b) => b[0] - a[0]).slice(0, 16); },
    // Oyuncu kapaktayken ya da Hasan konuşurken gişe arkada hazırlanır: camın dışı, sıradaki yüzler, ekran kartı programları. Sonunda bir kez gizlice çizilir ki girince donmasın
    async hazirla(d) {
      isiniyor = true; const once = kip; try { boyut(); if (d.evre === "gun") { while (!pen.hazirla(d.sube, 1)) await nefes(); for (const m of d.kuyruk.slice(0, 3)) { yuzluk(m.no, d.sube); await nefes(); } await gorsel.isit(s, cam); await nefes(); if (kip !== once) return; const k = kip; kip = "ic"; api.guncelle(d, .001); kip = k; if (k === "gorev") gorevKare(0); }
        /* kalan yüzler oyuncu kapaktayken tek tek yapılır, vardiyada takılma olmaz */ if (d.evre === "gun") (async () => { for (const o of KISILER) { if (kip === "ic") return; if (o.yer === undefined && !havuz.some(x => x.o === o)) { bul(o); await nefes(); await nefes(); } } })();
        else { api.mahalleKur(); await nefes(); } } finally { isiniyor = false; api.ressamIsit(d).catch(() => {}); }
    },
  };
  return api;
}
