// Mahalle ve Meydan'daki dükkânların eşyası. Her biri K kitiyle (mekan-kit.js) odasını döşer, parça listesi döner
import { AR } from "./mekan-veri.js"; import { ton, yazi } from "./mekan-doku.js"; import { disKur } from "./mekan-dis.js";
const PI = Math.PI;
// Duvarda asılı afiş çizimleri
export const AFIS = {
  mac: (c, w, h) => { c.fillStyle = "#c4473a"; c.fillRect(0, 0, w, h); c.fillStyle = "#fbf3e2"; c.fillRect(w * .5, 0, w * .5, h); c.beginPath(); c.arc(w / 2, h * .42, w * .27, 0, 7); c.fillStyle = "#26323a"; c.fill(); c.fillStyle = "#fbf3e2"; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(w / 2 + Math.cos(i) * w * .16, h * .42 + Math.sin(i) * w * .16, w * .06, 0, 7); c.fill(); } yazi(c, ["PAZAR 19.00"], "#26323a", w, h * .2, .7, 800, w / 2, h * .86); },
  manzara: (c, w, h) => { c.fillStyle = "#9fd0e0"; c.fillRect(0, 0, w, h); c.fillStyle = "#f2c14e"; c.beginPath(); c.arc(w * .72, h * .28, h * .12, 0, 7); c.fill(); c.fillStyle = "#7f9fb0"; c.beginPath(); c.moveTo(0, h * .7); c.lineTo(w * .3, h * .25); c.lineTo(w * .55, h * .62); c.lineTo(w * .75, h * .4); c.lineTo(w, h * .7); c.fill(); c.fillStyle = "#5c8f4f"; c.fillRect(0, h * .66, w, h); c.fillStyle = "#e6cf7a"; c.fillRect(0, h * .84, w, h); },
  yuzler: (c, w, h) => { c.fillStyle = "#e9dcc0"; c.fillRect(0, 0, w, h); const S = ["#26201c", "#7a4322", "#c9a13b", "#8d8880", "#b5562b", "#3a2a22"]; for (let i = 0; i < 6; i++) { const x = w * (.18 + (i % 3) * .32), y = h * (.28 + Math.floor(i / 3) * .46), q = w * .1; c.fillStyle = S[i]; c.beginPath(); c.arc(x, y - q * .3, q * (1.1 + (i % 2) * .3), 0, 7); c.fill(); c.fillStyle = "#e6b08c"; c.beginPath(); c.ellipse(x, y + q * .2, q * .82, q, 0, 0, 7); c.fill(); c.fillStyle = S[i]; c.fillRect(x - q * .4, y + q * .5, q * .8, q * .18); } },
  harita: (c, w, h) => { c.fillStyle = "#bfe0e6"; c.fillRect(0, 0, w, h); const K = ["#d9b46a", "#8fb87a", "#e2a07c", "#c9c07a", "#a8c49a"]; [[.22, .35, .17, .2], [.3, .7, .09, .2], [.54, .3, .13, .14], [.56, .62, .11, .2], [.78, .34, .2, .2], [.86, .74, .09, .1]].forEach(([x, y, a, b], i) => { c.fillStyle = K[i % 5]; for (let j = 0; j < 5; j++) { c.beginPath(); c.ellipse((x + Math.cos(j * 1.7) * a * .4) * w, (y + Math.sin(j * 2.1) * b * .4) * h, a * w * .55, b * h * .5, j, 0, 7); c.fill(); } }); c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 1.5; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(i * w / 8, 0); c.lineTo(i * w / 8, h); c.stroke(); } for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(0, i * h / 4); c.lineTo(w, i * h / 4); c.stroke(); } c.fillStyle = "#c4473a"; for (const [x, y] of [[.5, .36], [.24, .3], [.8, .3]]) { c.beginPath(); c.arc(x * w, y * h, h * .03, 0, 7); c.fill(); } },
  tahta: (L, renk = "#2f4a40") => (c, w, h) => { c.fillStyle = renk; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(255,255,255,.05)"; for (let i = 0; i < 12; i++) c.fillRect((i * 37 % 100) / 100 * w, (i * 53 % 100) / 100 * h, w * .3, h * .06); L.forEach((s, i) => { const y = h * (i + .5) / L.length; if (typeof s === "string") yazi(c, [s], i ? "#fbf3e2" : "#f2c14e", w, h / L.length, i ? .56 : .72, 700, w / 2, y); }); },
  goz: (c, w, h) => { c.fillStyle = "#fffef8"; c.fillRect(0, 0, w, h); ["E", "F P", "T O Z", "L P E D"].forEach((s, i) => yazi(c, [s], "#26323a", w, h * (.3 - i * .055), .95, 800, w / 2, h * (.18 + i * .23 - i * i * .012))); },
  resim: renk => (c, w, h) => { c.fillStyle = "#fffaf0"; c.fillRect(0, 0, w, h); c.fillStyle = renk; c.fillRect(w * .25, h * .45, w * .45, h * .38); c.beginPath(); c.moveTo(w * .18, h * .45); c.lineTo(w * .48, h * .18); c.lineTo(w * .78, h * .45); c.fillStyle = "#c4473a"; c.fill(); c.fillStyle = "#f2c14e"; c.beginPath(); c.arc(w * .84, h * .18, w * .1, 0, 7); c.fill(); c.fillStyle = "#5c8f4f"; c.fillRect(0, h * .83, w, h); },
  arma: (c, w, h) => { c.fillStyle = "#24564a"; c.fillRect(0, 0, w, h); c.strokeStyle = "#e3c06a"; c.lineWidth = w * .03; c.beginPath(); c.arc(w / 2, h / 2, w * .36, 0, 7); c.stroke(); c.fillStyle = "#e3c06a"; c.fillRect(w * .44, h * .28, w * .12, h * .44); c.beginPath(); c.moveTo(w * .4, h * .3); c.lineTo(w * .5, h * .17); c.lineTo(w * .6, h * .3); c.fill(); c.fillRect(w * .26, h * .68, w * .48, h * .05); },
};
// Çaydanlık, çay bardağı, tencere: birkaç yerde geçen küçükler
export const kucuk = K => { const { kb, yk, sl, kr, hk, cb, dizi, duman } = K; return {
  cay: (x, y, z) => [sl(.052, .045, .01, "#fbf6ea", x, y + .005, z, 0, 0, 0, 14), sl(.03, .022, .085, "#b5441f", x, y + .052, z, 0, 0, 0, 10), sl(.031, .031, .016, "#e9f3f2", x, y + .1, z, 0, 0, 0, 10)],
  tencere: (x, y, z, q = .16, c = "!#c98a5a", ic = "#c4473a") => [sl(q, q * .92, q * 1.05, c, x, y + q * .53, z, 0, 0, 0, 18), sl(q * .88, q * .88, .02, ic, x, y + q * 1.06, z, 0, 0, 0, 18), [-1, 1].map(s => hk(q * .24, .014, c, x + s * q * 1.12, y + q * .78, z, 0, 0, PI * 2, 10))],
  tava: (x, y, z, q = .15, c = "!#c98a5a") => [sl(q, q * .86, .05, c, x, y, z, PI / 2, 0, 0, 18), sl(q * .82, q * .82, .054, "#6d3a22", x, y, z, PI / 2, 0, 0, 18), kb(.03, .24, .015, "#3a2a22", x, y + q + .1, z)],
  siseler: (x, y, z, n, R, ara = .13) => dizi(n, i => { const c = R[i % R.length], b = .15 + (i * 7 % 3) * .035; return [sl(.036, .04, b, c, x + i * ara, y + b / 2, z, 0, 0, 0, 10), sl(.014, .03, .05, c, x + i * ara, y + b + .02, z, 0, 0, 0, 8), kr(.02, "#fbf3e2", x + i * ara, y + b + .055, z, 1, 1, 1, 6)]; }),
  soba: (x, z, c = "#3a3f42", boru = 2.1, yon = 0) => [sl(.2, .23, .62, c, x, .5, z, 0, 0, 0, 16), sl(.24, .2, .06, "!#8d989b", x, .83, z, 0, 0, 0, 16), kb(.2, .16, .02, "*#ff8a3a", x, .42, z + .215), dizi(4, i => kb(.012, .17, .03, "#26201c", x - .075 + i * .05, .42, z + .22)), dizi(3, i => cb([x + Math.cos(i * 2.1) * .17, .2, z + Math.sin(i * 2.1) * .17], [x + Math.cos(i * 2.1) * .22, 0, z + Math.sin(i * 2.1) * .22], .02, "#26201c")), sl(.06, .06, boru - .85, "!#6f7a7d", x, (boru + .85) / 2, z, 0, 0, 0, 10), yon ? sl(.06, .06, Math.abs(yon), "!#6f7a7d", x + yon / 2, boru, z, 0, 0, PI / 2, 10) : null, kr(.062, "!#6f7a7d", x, boru, z), K.golge(x, z, .55, .5), K.hale(x, .42, z + .26, .5, "#ff8a3a", .5)],
  radyo: (x, y, z, c = "#8d5c36") => [yk(.34, .22, .15, c, x, y + .11, z, .04), kb(.15, .13, .01, "#e6cf9c", x - .07, y + .11, z + .077), dizi(5, i => kb(.012, .12, .012, c, x - .13 + i * .03, y + .11, z + .08)), sl(.025, .025, .02, "!#d9a04a", x + .1, y + .08, z + .08, PI / 2), kb(.1, .03, .01, "*#ffd98a", x + .1, y + .15, z + .077), cb([x + .12, y + .2, z], [x + .25, y + .48, z], .005, "!#c9cfcb", 4)],
}; };

export const ODALAR = {
  // ---------------- MAHALLE
  mahalle_bakkal(K) {
    const { kb, yk, sl, kr, cb, dizi, r, sec } = K, y = "#2f7d5b", IC = ["sise", "kutu", "konserve", "kavanoz", "kutu", "konserve"];
    K.oyna(1.98, 1.35, -.98, .5, .6, .4, "dokun"); K.oyna(-.62, .5, -.72, .5, .8, .4, "dokun");
    return [K.oda(),
      K.raf(.42, 0, AR + .18, 2.5, 2.45, 6, IC, { renk: "#a8703f", arka: "#5e3f28", kapali: 0 }), K.raf(2.02, 0, AR + .2, .56, 2.45, 6, ["kutu", "sise", "kutu", "kavanoz"], { renk: "#a8703f", arka: "#5e3f28" }),
      kb(3.2, .3, .05, y, .72, 2.62, AR + .36), K.levha("BAKKAL NURİ", y, "#fff3cf", 1.9, .26, .72, 2.62, AR + .39),
      // soğuk dolap yan duvarda, içi ışıklı
      K.koy(K.G(yk(.86, 1.95, .5, "#fbf6ea", 0, .98, 0, .05), kb(.74, 1.5, .02, "*#dff3f6", 0, 1.08, .245), K.golgesiz(K.G(dizi(4, i => [kb(.74, .02, .1, "#b9c9cc", 0, .4 + i * .37, .29), K.koy(K.G(K.sira(.68, i % 2 ? "sise" : "kutu", .33, .1)), 0, .41 + i * .37, .3)]))), kb(.78, 1.54, .012, "cam", 0, 1.08, .37), kb(.03, .7, .04, "!#c9cfcb", .34, 1.1, .4), kb(.86, .22, .06, "#3f8fb0", 0, 1.98, .24)), -2.02, 0, -.62, 0, PI / 2 - .12), K.levha("SOĞUK İÇECEK", "#3f8fb0", "#fbf3e2", .76, .17, -1.74, 1.98, -.66, { b: PI / 2 - .12 }),
      K.tezgah(.98, -1.15, 2.6, { renk: y, ust: "#e6c48c", on: "tahta", serit: "#f2c14e" }),
      K.yazar(1.98, .96, -1.2, "#4b5b63", -.35), K.terazi(1.5, .96, -1.28, .74),
      // tezgâh önünde meyve kasaları, bakkal defteri, şeker kavanozları
      dizi(3, i => K.kasa(.25 + i * .56, .2, -.62, [["#d5503b", "#e2664a"], ["#f2952f", "#f2a94a"], ["#8fb84a", "#a8c95a"]][i], { a: .5, w: .52, d: .34 })), kb(1.75, .22, .3, "#8d6238", .81, .11, -.72), K.golge(.81, -.6, 1.8, .5),
      K.cuval(-.62, -.72, .95, "#e6c25a"), K.cuval(-.3, -.56, .8, "#8c4a2a", "#b99a68"),
      dizi(5, i => cb([-.3 + i * .16, 2.5, AR + .46], [-.3 + i * .16, 2.28, AR + .46], .004, "#d9c79c")), dizi(5, i => K.kp(.035, .16, i % 2 ? "#8c2f2a" : "#a8432f", -.3 + i * .16, 2.18, AR + .46)),
      K.sarkit(-.35, 0, -.55, "floresan", "#fbf3e2", "#fff6da"), K.kedi(.62, .96, -1.32, -.4, .62),
      K.cerceve(-1.02, 2.25, .32, .24, (c, w, h) => { c.fillStyle = "#e6d9b0"; c.fillRect(0, 0, w, h); yazi(c, ["1986"], "#5e3f28", w, h, .6); }, "#5e3f28")];
  },
  mahalle_okul(K) {
    const { kb, yk, sl, kr, cb, dizi, r } = K, m = "#3f8fb0", R = ["#d5503b", "#f2c14e", "#3f8fb0", "#5c8f4f", "#8c5a9a"];
    const canta = (x, i) => [yk(.26, .3, .14, R[i % 5], x, 1.32, AR + .16, .06), yk(.18, .13, .05, ton(R[i % 5], -.25), x, 1.26, AR + .25, .02), kb(.03, .1, .05, "!#8d989b", x, 1.52, AR + .06)];
    K.oyna(.05, 2.05, AR + .1, 1.2, .8, .2, "tus");
    return [K.oda(),
      // kantin penceresi: kepengi yukarıda, içi raflı
      kb(2.7, 1.35, .04, "#f2d79a", -1.05, 1.72, AR + .02), K.raf(-1.05, 1.02, AR + .16, 2.55, 1.3, 3, ["kutu", "sise", "kutu"], { renk: "#c98f5a", arka: "#e8b866", der: .28 }),
      [-2.42, .32].map(x => kb(.12, 1.5, .5, m, x, 1.75, AR + .25)), kb(2.86, .1, .5, m, -1.05, 2.5, AR + .25), sl(.13, .13, 2.74, "!#c9cfcb", -1.05, 2.68, AR + .3, 0, 0, PI / 2, 16), dizi(3, i => kb(2.7, .03, .03, "!#a9b2b0", -1.05, 2.5 - i * .07, AR + .48)),
      K.levha("KANTİN", "#d5503b", "#fff3cf", 1.1, .3, -1.05, 2.68, AR + .5, { cerceve: "#fbf3e2" }),
      K.tezgah(-1.05, -1.25, 2.7, { h: 1.05, renk: "#f2c14e", ust: "#fbf6ea", on: "kapak", serit: "#d5503b" }),
      // tost makinesi ve kumbaralı şeker makinesi
      yk(.44, .13, .32, "#3a3f42", -1.95, 1.13, -1.42, .03), yk(.44, .1, .32, "#53595c", -1.95, 1.25, -1.45, .03, -.18), kb(.2, .03, .03, "#d5503b", -1.95, 1.33, -1.28),
      sl(.07, .1, .12, "#d5503b", .12, 1.12, -1.38, 0, 0, 0, 16), kr(.13, "cam", .12, 1.3, -1.38), dizi(16, i => kr(.034, R[i % 5], .12 + Math.cos(i * 2.4) * .065, 1.22 + (i % 5) * .035, -1.38 + Math.sin(i * 2.4) * .065, 1, 1, 1, 5)), sl(.06, .08, .04, "#d5503b", .12, 1.44, -1.38),
      // kara tahta ve çocuk resimleri
      K.cerceve(1.0, 2.38, .62, .48, AFIS.tahta(["TOST", "SİMİT", "AYRAN"]), "#c98f5a"), dizi(4, i => K.afis(.26, .2, AFIS.resim(R[i]), .5 + i * .34, 2.86 - Math.abs(i - 1.5) * .02, AR + .05, 0, 0, (i - 1.5) * .06)), K.kablo([[.3, 2.98, AR + .04], [1, 2.94, AR + .04], [1.75, 2.99, AR + .04]], .006, "#8d5c36"),
      kb(1.0, .08, .04, "#c98f5a", .72, 1.55, AR + .04), canta(.45, 0), canta(.78, 2), canta(1.08, 1),
      // sıra ve bank
      yk(1.05, .06, .42, "#e2a860", -1.05, .62, -.52, .02), [-1.5, -.6].map(x => [kb(.05, .6, .36, "#5b7f98", x, .31, -.52)]), K.golge(-1.05, -.5, 1.1, .5), kb(.24, .02, .3, "#fbf3e2", -1.25, .66, -.5, 0, .3), kb(.2, .05, .26, "#d5503b", -.85, .675, -.52, 0, -.2),
      K.sarkit(-.6, 0, -.6, "floresan"), K.sarkit(1.2, 0, -.6, "floresan"), K.saat(1.75, 2.62, .19, "#d5503b")];
  },
  mahalle_firin(K) {
    const { kb, yk, sl, kr, cb, dizi, r } = K, X = -1.3, Z = AR + .55, n = 11;
    K.oyna(X, 1.35, Z + .1, 1.2, .9, .6, "dokun");
    const kurek = (x, a) => K.koy(K.G(sl(.018, .018, 1.7, "#b98350", 0, .85, 0, 0, 0, 0, 8), yk(.26, .36, .03, "#c99a62", 0, 1.82, 0, .012)), x, .06, AR + .22, -.08, 0, a);
    return [K.oda(),
      // taş fırın: kubbesi, kemerli ağzı, içinde ateş
      K.kaynat(K.G(yk(1.9, .95, 1.1, "#c97a55", X, .47, Z, .06), K.koy(kr(.98, "#cf8560", 0, 0, 0, 1, .98, .62, 22), X, .95, Z - .02), yk(2.0, .09, 1.2, "#e6cfa8", X, .95, Z, .03))),
      dizi(n, i => { const a = (i + .5) / n * PI; return yk(.17, .21, .16, i % 2 ? "#e6cfa8" : "#a8553a", X + Math.cos(a) * .5, 1.02 + Math.sin(a) * .5, Z + .6, .025, 0, 0, a - PI / 2); }), K.sekil(new K.T.CircleGeometry(.42, 24, 0, PI), "*#3a130a").translateX(X).translateY(1.0).translateZ(Z + .6), K.sekil(new K.T.CircleGeometry(.36, 24, 0, PI), "*#8c2f14").translateX(X).translateY(1.0).translateZ(Z + .605), K.sekil(new K.T.CircleGeometry(.26, 24, 0, PI), "*#e0601f").translateX(X).translateY(1.0).translateZ(Z + .61),
      dizi(3, i => K.kp(.05, .26, "#5b3823", X - .16 + i * .16, 1.04, Z + .66, 0, .4, PI / 2)), K.ates(X - .15, 1.05, Z + .68, 1.05), K.ates(X + .1, 1.05, Z + .67, 1.35), K.ates(X + .26, 1.05, Z + .69, .8), K.hale(X, 1.3, Z + .75, 1.05, "#ff8a3c", .8),
      kb(.5, .06, .3, "!#8d989b", X, .98, Z + .72), sl(.17, .2, 1.1, "#c97a55", X, 2.35, Z - .1, 0, 0, 0, 14), dizi(12, i => kb(.2, .1, .05, "#6d4a2f", X - .55 + (i % 4) * .36, .16 + Math.floor(i / 4) * .11, Z + .58, 0, 0, 0)), dizi(12, i => sl(.055, .055, .5, i % 3 ? "#8d6238" : "#a8794a", X - .62 + (i % 6) * .13 + (i > 5 ? .06 : 0), .1 + (i > 5 ? .1 : 0), Z + .74, PI / 2, 0, 0, 8)),
      kurek(-.08, -.06), kurek(.12, .05),
      // ekmek rafları kapının yanında
      K.raf(.72, 0, AR + .2, 1.0, 2.2, 5, ["ekmek"], { renk: "#a8703f", arka: "#6b3d28", der: .36 }), K.levha("TAZE EKMEK", "#6b3d28", "#ffe2a8", .95, .2, .72, 2.36, AR + .28, { cerceve: "#a8703f" }),
      K.tezgah(-.62, -1.15, 2.25, { renk: "#efdcb8", ust: "#fbf6ea", on: "tahta", ayak: "#6b3d28", serit: "#c4633a" }), K.terazi(-1.62, .96, -1.3, .62),
      // hamur teknesi, un çuvalları, sepet dolusu simit
      K.cuval(-1.42, -.55, 1.1), K.cuval(-1.05, -.42, .86), kr(.05, "#fffdf4", -.8, .02, -.3, 2.6, .2, 1.8), 
      K.koy(K.G(K.dondur([[.001, 0], [.2, .02], [.27, .22], [.29, .24]], "=#b98350", 18), dizi(9, i => K.hk(.085, .03, i % 2 ? "#c9772c" : "#d98f3f", Math.cos(i * 2.1) * .13, .2 + i * .018, Math.sin(i * 2.1) * .13, PI / 2 + (i % 3 - 1) * .3, 0, PI * 2, 12))), 1.42, .0, -1.15), K.golge(1.42, -1.15, .55, .5),
      K.sarkit(.55, 1.95, -.65, "fener", "#5b3823", "#ffcf8a", .9), K.sarkit(-.5, 2.05, -.75, "ampul", "#5b3823", "#ffd9a0")];
  },
  mahalle_berber(K, V) {
    const { kb, yk, sl, kr, hk, cb, dizi } = K, k = kucuk(K), [kx, kz] = V.koltuk, SIS = ["#3f8fb0", "#d5503b", "#5c8f4f", "#f2c14e", "#8c5a9a", "#4fae9f", "#e58a4b", "#d4708a"];
    const direk = K.ayri(K.G(sl(.085, .085, .62, "#fbf3e2", 0, 0, 0, 0, 0, 0, 18), dizi(2, s => dizi(18, i => { const a = i * .5 + s * PI; return K.koy(kb(.055, .07, .012, s ? "#31577a" : "#c4473a"), Math.sin(a) * .086, -.29 + i * .034, Math.cos(a) * .086, 0, a, .5); })))); K.canli.push(dt => { direk.rotation.y += dt * 1.6; }); K.oyna(-.78, 1.95, AR + .2, .34, .9, .3, "dokun");
    return [K.oda(),
      // boydan boya ayna, altında mermer tezgâh ve renkli şişeler
      yk(2.5, 1.25, .06, "#7a3b2e", .72, 1.78, AR + .04, .04), kb(2.34, 1.1, .02, "!#cfe3e6", .72, 1.78, AR + .08), [[-.2, 1.9, .5], [.7, 2.0, .3], [1.45, 1.75, .6]].map(([x, y, q]) => K.koy(kb(q * .16, q * 1.5, .005, "*#f3fbfb"), x, y, AR + .093, 0, 0, -.5)),
      yk(2.6, .08, .4, "#fbf6ea", .72, .96, AR + .22, .02), kb(2.5, .5, .32, "#7a3b2e", .72, .68, AR + .17), dizi(4, i => [kb(.52, .36, .02, "#96503f", -.2 + i * .62, .68, AR + .34), kr(.022, "!#d9a04a", -.2 + i * .62, .68, AR + .36)]),
      k.siseler(.3, 1.0, AR + .24, 5, SIS), k.siseler(1.05, 1.0, AR + .2, 8, SIS.slice(3).concat(SIS), .115), kb(2.3, .03, .16, "#7a3b2e", .72, 2.48, AR + .1), k.siseler(-.3, 2.5, AR + .1, 9, SIS.slice(5).concat(SIS), .15), 
      // koltuk: krom ayak, kırmızı deri
      K.koy(K.G(sl(.3, .34, .07, "!#c9cfcb", 0, .035, 0, 0, 0, 0, 22), sl(.07, .08, .36, "!#c9cfcb", 0, .22, 0), yk(.62, .16, .6, "#b8392f", 0, .47, .02, .07), yk(.6, .72, .15, "#b8392f", 0, .92, -.29, .07, -.12), yk(.32, .19, .1, "#93291f", 0, 1.38, -.35, .05, -.1), dizi(3, i => kb(.5, .012, .02, "#93291f", 0, .72 + i * .17, -.2 - i * .02)), [-1, 1].map(s => [yk(.09, .07, .46, "#fbf3e2", s * .36, .74, -.02, .03), sl(.02, .02, .26, "!#c9cfcb", s * .36, .6, .1)]), cb([-.2, .4, .3], [-.2, .14, .5], .02, "!#c9cfcb"), cb([.2, .4, .3], [.2, .14, .5], .02, "!#c9cfcb"), yk(.46, .03, .16, "!#a9b2b0", 0, .13, .52, .01, .2)), kx, 0, kz, 0, .28), K.golge(kx, kz, .85, .8),
      K.koy(direk, -.78, 1.95, AR + .2), sl(.1, .1, .08, "!#d9a04a", -.78, 2.3, AR + .2), kr(.09, "!#d9a04a", -.78, 2.37, AR + .2, 1, .8, 1), sl(.1, .1, .08, "!#d9a04a", -.78, 1.6, AR + .2), kb(.05, .05, .2, "!#d9a04a", -.78, 2.3, AR + .08),
      // havlu dolabı, bekleme sandalyeleri, dökülen saçlar
      K.koy(K.G(yk(.46, .92, .4, "#fbf6ea", 0, .46, 0, .03), kb(.38, .32, .01, "*#ffd9a0", 0, .66, .2), dizi(4, i => K.kp(.045, .24, ["#fbf3e2", "#8fc6d6"][i % 2], 0, .56 + i * .07, .2, 0, 0, PI / 2)), kb(.38, .32, .012, "cam", 0, .66, .215)), 2.0, 0, -1.2, 0, -.7), K.golge(2.0, -1.2, .6, .5),
      K.sandalye(1.75, -.42, -1.1, "#31577a", "#26323a"), dizi(9, i => kb(.05, .008, .012, i % 2 ? "#3a2a22" : "#7a4322", kx + Math.cos(i * 2.2) * .55, .012, kz + .35 + Math.sin(i * 2.2) * .3, 0, i, 0)),
      K.koy(K.G(sl(.014, .014, 1.2, "#b98350", 0, .72, 0, 0, 0, 0, 7), yk(.3, .1, .06, "#c4473a", 0, .1, 0, .02)), -.98, 0, -1.9, -.15, .4, .1), K.sarkit(.05, 2.25, -.85, "kure", "#d9a04a", "#fff0d0", .8), K.sarkit(1.35, 2.25, -.85, "kure", "#d9a04a", "#fff0d0", .8), K.bitki(-1.55, -.55, .8, "#31577a")];
  },
  mahalle_lokanta(K) {
    const { kb, yk, sl, kr, cb, dizi } = K, k = kucuk(K), YEM = ["#d98a2b", "#8c3b1f", "#c4473a", "#5c8f4f", "#e6c25a", "#f3ead6"]; dizi(3, i => K.duman(.35 + i * .62, 1.12, -1.32, 1));
    const masa = (x, z) => [K.masa(x, z, { q: .4, ortu: "#fbf3e2" }), dizi(16, i => (i + Math.floor(i / 4)) % 2 ? kb(.21, .006, .21, "#c4473a", x - .315 + (i % 4) * .21, .766, z - .315 + Math.floor(i / 4) * .21) : null), sl(.03, .035, .1, "#fbf6ea", x + .08, .82, z), sl(.03, .035, .1, "#c4473a", x - .05, .82, z + .04), kb(.12, .08, .12, "#a8794a", x + .02, .8, z - .2)];
    K.oyna(.95, 2.15, AR + .2, 2.2, .5, .3, "tus");
    return [K.oda(),
      // davlumbaz altında ocak: bakır tencereler
      K.tezgah(1.0, AR + .32, 2.7, { h: .9, der: .5, renk: "#8d989b", ust: "!#c9cfcb", on: "yok" }), dizi(3, i => [k.tencere(.25 + i * .72, .92, AR + .34, .2 - i * .015, "!#d08a55", YEM[i]), kb(.3, .03, .3, "#26201c", .25 + i * .72, .91, AR + .34), K.hale(.25 + i * .72, .9, AR + .62, .26, "#ff9a3c", .55)]),
      K.koy(K.sekil(new K.T.CylinderGeometry(.62, 1.55, .55, 4, 1), "!#d9a04a"), 1.0, 2.62, AR + .3, 0, PI / 4, 0), kb(2.35, .1, .62, "!#b98236", 1.0, 2.36, AR + .32),
      cb([-.05, 2.2, AR + .62], [2.05, 2.2, AR + .62], .016, "!#8d989b"), dizi(5, i => k.tava(.12 + i * .44, 1.86, AR + .62, [.15, .11, .17, .12, .14][i])),
      // sulu yemek tezgâhı
      K.tezgah(.98, -1.15, 2.7, { h: .95, der: .66, renk: "#c4473a", ust: "!#c9cfcb", on: "kapak", serit: "#fbf3e2" }), dizi(5, i => [kb(.4, .05, .32, "!#a9b2b0", -.02 + i * .5, .96, -1.36), kb(.35, .05, .27, YEM[i], -.02 + i * .5, .972, -1.36), dizi(4, j => kr(.035, ton(YEM[i], j % 2 ? .3 : -.2), -.12 + i * .5 + j * .07, 1.0, -1.38 + (j % 2) * .07, 1, .7, 1, 6))]), kb(2.6, .02, .3, "cam", .98, 1.42, -1.2, .5), [-.25, 2.22].map(x => cb([x, .95, -1.32], [x, 1.46, -1.32], .014, "!#c9cfcb")),
      masa(-1.62, .02), K.sandalye(-1.12, -.02, -PI / 2, "#c4473a"), masa(1.68, .02), K.sandalye(1.2, -.02, PI / 2, "#c4473a"),
      K.cerceve(-.75, 1.9, .5, .7, AFIS.tahta(["BUGÜN", "ÇORBA", "FASULYE", "PİLAV"], "#3a2a22"), "#c98f5a"), K.saat(-.75, 2.55, .16, "#c4473a"), K.sarkit(-1.5, 2.1, -.5, "koni", "#c4473a", "#ffd08a", .95), K.sarkit(1.62, 2.1, -.5, "koni", "#c4473a", "#ffd08a", .95)];
  },
  mahalle_kahve(K) {
    const { kb, yk, sl, kr, cb, dizi } = K, k = kucuk(K), masa = (x, z, okey) => [K.masa(x, z, { q: .42, renk: "#6d4427", kare: true }), kb(.76, .015, .76, "#2f7d5b", x, .752, z), okey ? [[0, .3], [PI / 2, .3], [PI, .3]].map(([a, d]) => K.koy(K.G(yk(.52, .035, .1, "#c98f5a", 0, .02, 0, .01), yk(.52, .1, .03, "#c98f5a", 0, .06, -.03, .01, -.3), dizi(9, i => kb(.045, .062, .014, "#fdf6e2", -.21 + i * .052, .075, .0, -.3)), dizi(9, i => kb(.018, .022, .016, ["#c4473a", "#26323a", "#3f6f9c", "#d98a2b"][i % 4], -.21 + i * .052, .08, .003, -.3))), x + Math.sin(a) * d, .76, z + Math.cos(a) * d, 0, a)) : null, okey ? dizi(7, i => kb(.045, .02, .062, i % 3 ? "#fdf6e2" : "#d9b27c", x - .1 + (i % 4) * .06, .77, z - .05 + Math.floor(i / 4) * .08, 0, i)) : null, k.cay(x + .3, .76, z + .28), k.cay(x - .3, .76, z - .3)];
    K.oyna(-.35, 1.25, -1.25, .4, .7, .4, "dokun");
    return [K.oda(),
      // çay ocağı: semaver, demlikler, bardak rafı
      K.raf(-1.2, 1.35, AR + .14, 1.9, .95, 3, ["bardak", "tabak", "kavanoz"], { der: .24, renk: "#6d4427", arka: "#4f3020" }), K.tezgah(-1.25, -1.15, 2.2, { renk: "#6d4427", ust: "#e9dcc0", on: "kapak", serit: "#d9a04a" }), K.semaver(-.36, .96, -1.28, .95), k.radyo(-2.0, .96, -1.32), dizi(4, i => k.cay(-.85 - i * .13, .96, -1.36)), sl(.24, .24, .012, "!#d9a04a", -1.05, .965, -1.36, 0, 0, 0, 20),
      kb(1.96, .28, .05, "#4f3020", -1.2, 2.45, AR + .24), K.levha("ÇAY OCAĞI", "#4f3020", "#ffd98a", 1.3, .24, -1.2, 2.45, AR + .27),
      masa(-1.38, .06, true), K.sandalye(-.86, .02, -PI / 2, "#8d5c36", "#6d4427"), masa(1.72, .0), K.sandalye(1.75, -.55, .1, "#8d5c36", "#6d4427"),
      k.soba(1.02, AR + .42, "#3a3f42", 2.25, .0), K.cerceve(-.02, 2.28, .3, .42, AFIS.mac, "#26201c"), K.saat(1.02, 2.3, .17, "#6d4427"),
      // askılık
      sl(.022, .03, 1.75, "#4f3020", 2.18, .88, -1.6, 0, 0, 0, 8), dizi(4, i => cb([2.18, 1.6, -1.6], [2.18 + Math.cos(i * 1.6) * .16, 1.72, -1.6 + Math.sin(i * 1.6) * .16], .012, "#4f3020")), sl(.14, .14, .015, "#5b4636", 2.06, 1.7, -1.5, 0, 0, .3, 14), sl(.075, .085, .09, "#5b4636", 2.05, 1.75, -1.5, 0, 0, .3, 14),
      K.sarkit(-1.25, 2.05, -.45, "koni", "#2f7d5b", "#ffd08a", 1.1), K.sarkit(1.5, 2.05, -.5, "koni", "#2f7d5b", "#ffd08a", 1.1)];
  },
  mahalle_park(K) {
    const D = disKur(K), { kb, yk, sl, kr, cb, dizi, r } = K;
    // çınar, bank, süs havuzu, bekçi kulübesi
    const dal = (a, b, q) => cb(a, b, q, "#8d7458", 8);
    const su = K.ayri(K.golgesiz(K.G(dizi(5, i => kr(.028, "*#dff3f6", 0, 0, 0, 1, 1.7, 1, 6))))); K.canli.push((dt, t) => { su.children.forEach(x => { x.position.y = Math.sin(t * 3) * .02; }); });
    const kuslar = dizi(4, i => K.koy(K.ayri(K.G(kr(.05, i % 2 ? "#9aa7b0" : "#c9cfcb", 0, .05, 0, 1.4, 1, 1, 8), kr(.03, "#6f7f88", .065, .1, 0, 1, 1, 1, 7), K.kn(.009, .03, "#e8a23a", .1, .098, 0, 0, 0, -PI / 2, 5), kb(.06, .01, .03, "#6f7f88", -.08, .055, 0, 0, 0, .3))), -1.3 + i * .32, 0, -.15 - (i % 2) * .32, 0, i * 1.9)); K.canli.push((dt, t) => kuslar.forEach((g, i) => { g.rotation.z = -Math.max(0, Math.sin(t * 5 + i * 2)) * .35 * (Math.sin(t * .7 + i) > .2 ? 1 : 0); })); K.oyna(-.9, .15, -.3, 1.4, .3, .7, "geri", () => { kuslar.forEach(g => { g.rotation.y += 1.4; }); });
    return [D.yer(["cim", "#8fbf63"], { yol: ["kaldirim", "#dccba6", "#a8957a"] }), D.uzak(.16),
      K.kaynat(K.G(K.dondur([[.44, 0], [.3, .2], [.25, .6], [.24, 1.4], [.27, 2]], "#9c8264", 12), dal([0, 1.8, 0], [-1.2, 2.9, .1], .12), dal([0, 1.9, 0], [1.1, 3.0, -.1], .12), dal([0, 1.9, 0], [.1, 3.1, .3], .1), dizi(6, i => kr(.09, "#b5a082", Math.cos(i * 1.4) * .24, .5 + i * .24, Math.sin(i * 1.4) * .24, 1.1, 1, .3, 7)), dizi(15, i => { const a = i * 2.4, q = .5 + (i % 5) * .32; return kr(.52 + (i % 3) * .1, ["#6fa84f", "#5a9445", "#86bb5e"][i % 3], Math.cos(a) * q * 1.25, 3.05 + (i % 4) * .22, Math.sin(a) * q * .6 - .2, 1, .8, .9, 9); }))).translateX(-.35).translateZ(-2.95), K.golge(-.35, -2.7, 2.6, 1.6),
      D.bank(-.12, -1.78, 1.5), D.cit(-4, 4, -3.9, "#4f7f5a"),
      // havuz
      sl(.62, .66, .26, "#d9cfb8", -1.62, .13, -1.75, 0, 0, 0, 22), sl(.52, .52, .02, "#7cc0d8", -1.62, .26, -1.75, 0, 0, 0, 22), sl(.07, .1, .5, "#d9cfb8", -1.62, .5, -1.75), K.dondur([[.03, 0], [.22, .06], [.25, .1]], "=#d9cfb8", 16).translateX(-1.62).translateY(.72).translateZ(-1.75), dizi(6, i => K.kablo([[-1.62 + Math.cos(i) * .22, .82, -1.75 + Math.sin(i) * .22], [-1.62 + Math.cos(i) * .34, .72, -1.75 + Math.sin(i) * .34], [-1.62 + Math.cos(i) * .4, .28, -1.75 + Math.sin(i) * .4]], .014, "*#dff3f6", 8)), K.koy(su, -1.62, .9, -1.75), K.golge(-1.62, -1.7, 1.3, 1.2),
      // bekçi kulübesi ve lamba
      yk(.95, 1.9, .8, "#3f7a56", 2.15, .95, -2.3, .03), kb(.55, .62, .02, "#26433a", 2.1, 1.3, -1.89), kb(.49, .56, .024, "*#ffe2a8", 2.1, 1.3, -1.888), K.kn(.82, .5, "#c4473a", 2.15, 2.15, -2.3, 0, PI / 4, 0, 4), K.levha("BEKÇİ", "#fbf3e2", "#26433a", .5, .16, 2.1, 1.74, -1.885), D.lamba(.95, -2.35), D.tabela("ÇIK", -2.05, -1.05),
      dizi(16, i => D.cicek(.6 + (i % 8) * .22, -2.55 - Math.floor(i / 8) * .16, ["#d5503b", "#f2c14e", "#e87fa0", "#fbf3e2"][i % 4]))];
  },

  // ---------------- MEYDAN
  meydan_saatci(K) {
    const { kb, yk, sl, kr, hk, cb, dizi } = K, X = -.42, Y = 3.05, R = 1.02, ROMA = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"], P2 = "!#d9a04a", D2 = "!#8f6a3a";
    const cark = (q, n, c, k = .12) => K.ayri(K.G(K.koy(K.sekil(new K.T.CylinderGeometry(q, q, k, 40, 1, true), c), 0, 0, 0, PI / 2), K.koy(K.sekil(new K.T.RingGeometry(q * .74, q, 40), c), 0, 0, k / 2), K.koy(K.sekil(new K.T.CylinderGeometry(q * .74, q * .74, k, 32, 1, true), "=" + c.replace("!", "")), 0, 0, 0, PI / 2), dizi(n, i => { const a = i / n * PI * 2; return kb(q * 1.9 / n * 1.5, q * .15, k, c, Math.sin(a) * q * 1.05, Math.cos(a) * q * 1.05, 0, 0, 0, -a); }), dizi(5, i => { const a = i / 5 * PI * 2; return kb(q * .13, q * .72, k * .7, c, Math.sin(a) * q * .4, Math.cos(a) * q * .4, 0, 0, 0, -a); }), sl(q * .2, q * .2, k * 1.4, c, 0, 0, 0, PI / 2, 0, 0, 18), sl(q * .08, q * .08, k * 1.8, "#4a3626", 0, 0, 0, PI / 2, 0, 0, 10)));
    const L = [[-1.62, 2.12, AR + .34, .56, 20, P2, 1], [-.86, 1.86, AR + .28, .3, 11, D2, -1.82], [.62, 2.28, AR + .3, .42, 15, D2, -1.33], [.12, 1.92, AR + .24, .24, 9, P2, 2.3], [1.62, 3.12, AR + .3, .5, 18, P2, .9], [-1.75, 3.35, AR + .26, .4, 14, D2, -1.3]].map(([x, y, z, q, n, c, h]) => { const g = K.koy(cark(q, n, c), x, y, z); K.canli.push(dt => { g.rotation.z += dt * h * .5; }); return g; });
    const sarkac = K.ayri(K.G(kb(.035, 1.62, .025, "#7a4a2b", 0, -.81, 0), sl(.2, .2, .06, P2, 0, -1.7, 0, PI / 2, 0, 0, 26), sl(.14, .14, .065, "!#f2c86a", 0, -1.7, 0, PI / 2, 0, 0, 24))); K.koy(sarkac, X, Y, AR + .46); K.canli.push((dt, t) => { sarkac.rotation.z = Math.sin(t * 2.6) * .2; }); K.oyna(X, 1.45, AR + .52, .6, .6, .2, "kadran");
    const agirlik = dizi(2, i => { const g = K.ayri(K.G(dizi(14, j => hk(.022, .007, D2, 0, .3 + j * .16, 0, 0, j % 2 ? PI / 2 : 0, PI * 2, 8)), sl(.09, .09, .42, i ? "#5b6b77" : "#8c3b2e", 0, .06, 0, 0, 0, 0, 14), kn2(.09))); K.koy(g, -1.98 + i * .24, 1.05, AR + .5); K.canli.push((dt, t) => { g.position.y = 1.02 + Math.sin(t * .25 + i * PI) * .16; }); return g; }); function kn2(q) { return sl(q * .4, q, .06, D2, 0, .3, 0); }
    return [K.oda(),
      // kulenin saati içeriden: arkasından gün ışığı vurur, rakamlar ters
      sl(R + .16, R + .16, .16, "#6b4a30", X, Y, AR + .04, PI / 2, 0, 0, 44), sl(R + .05, R + .05, .18, P2, X, Y, AR + .05, PI / 2, 0, 0, 44), K.sekil(new K.T.CircleGeometry(R, 44), "*#eccb88").translateX(X).translateY(Y).translateZ(AR + .145), dizi(12, i => { const a = i / 12 * PI * 2; return K.koy(K.afis(.3, .2, (c, w, h) => { c.fillStyle = "#eccb88"; c.fillRect(0, 0, w, h); c.save(); c.translate(w, 0); c.scale(-1, 1); yazi(c, [ROMA[i]], "#4a2f1c", w, h, 1.05); c.restore(); }, 0, 0, 0, 0, 0, 0, true), X - Math.sin(a) * R * .8, Y + Math.cos(a) * R * .8, AR + .152); }),
      kb(.05, .62, .02, "#5b3a24", X + .17, Y + .22, AR + .18, 0, 0, -.62), kb(.035, .85, .02, "#5b3a24", X - .3, Y + .22, AR + .19, 0, 0, .92), sl(.07, .07, .05, P2, X, Y, AR + .2, PI / 2), K.hale(X, Y, AR + .3, 1.6, "#ffc46a", .14), sl(.035, .035, .5, D2, X, Y, AR + .4, PI / 2, 0, 0, 10),
      L, sarkac, agirlik, kb(4.3, .2, .2, "#5b3a24", 0, 4.22, AR + .5), [-2.05, .98].map(x => kb(.17, 4.4, .17, "#5b3a24", x, 2.2, AR + .16)),
      // tamir tezgâhı
      K.tezgah(-.95, -1.15, 2.35, { renk: "#6b4a30", ust: "#a8703f", on: "kapak", ayak: "#2f2018" }), K.koy(K.G(K.sira(.8, "saat", .3, .16)), -1.65, .96, -1.38), hk(.075, .014, P2, -.62, 1.22, -1.32, 0, .3), sl(.07, .07, .006, "cam", -.62, 1.22, -1.32, PI / 2, .3), cb([-.62, 1.15, -1.32], [-.62, .96, -1.36], .012, D2), dizi(6, i => sl(.03 + (i % 3) * .014, .03 + (i % 3) * .014, .01, i % 2 ? P2 : D2, -.35 + (i % 3) * .09, .968, -1.34 + Math.floor(i / 3) * .09, 0, 0, 0, 10)),
      K.sarkit(-.95, 1.98, -1.0, "koni", "#26433a", "#ffcf8a", .9), sl(.17, .2, .34, "#8d5c36", 1.98, .17, -1.0, 0, 0, 0, 14), dizi(3, i => cb([1.95 + i * .04, .3, -1.0], [1.9 + i * .1, .85, -1.05], .014, D2)), K.golge(1.98, -1, .5, .5)];
  },
  meydan_cicekci(K) {
    const { kb, yk, sl, kr, cb, dizi, r, sec } = K, C = ["#d5503b", "#e87fa0", "#f2c14e", "#fbf3e2", "#8a63a8", "#e8812f", "#d4708a"], KOVA = ["!#c9cfcb", "#8fc6d6", "#f2b8b0", "#fbf3e2"];
    const kova = (x, y, z, c, s = 1) => [sl(.13 * s, .1 * s, .26 * s, KOVA[Math.floor(r() * 4)], x, y + .13 * s, z, 0, 0, 0, 14), K.demet(x, y + .32 * s, z, .17 * s, c), dizi(5, i => K.kp(.012, .13 * s, "#4b8a4f", x + Math.cos(i * 1.3) * .13 * s, y + .32 * s, z + Math.sin(i * 1.3) * .1 * s, Math.sin(i) * .7, 0, -Math.cos(i * 1.3) * .8, 5))];
    const sarmasik = (x, y, z, n) => dizi(n, i => kr(.06 + (i % 3) * .018, i % 2 ? "#4b8a4f" : "#6fae5e", x + Math.sin(i * 1.7) * .09, y - i * .1, z + Math.cos(i * 2.1) * .05, 1.2, .7, .7, 6)); K.oyna(-.62, .7, -.72, .6, .9, .5, "geri");
    return [K.oda(), K.koy(K.sekil(new K.T.PlaneGeometry(K.V.en, 5.6), "*#bfe6ee"), 0, 3.0, AR + 2.8, PI / 2), dizi(6, i => kb(.06, .1, 5.6, "#5a9a78", -2.2 + i * .88, 2.95, AR + 2.8)), dizi(4, i => kb(4.7, .08, .06, "#5a9a78", 0, 2.94, AR + .5 + i * .9)),
      // basamaklı çiçek standı: arkada üç kat
      dizi(2, i => [kb(2.7, .05, .34, "#a8794a", .98, .66 + i * .46, AR + .24), dizi(6, j => kova(-.18 + j * .47, .68 + i * .46, AR + .26, C[(j + i * 2) % 7], .8))]), [-.35, 2.3].map(x => kb(.06, 1.35, .34, "#8d6238", x, .67, AR + .24)),
      dizi(5, i => [K.kablo([[-.05 + i * .52, 2.95, -1.75], [-.05 + i * .52, 2.62, -1.75]], .006, "#8d6238", 3), sl(.11, .075, .14, ["#b5613f", "#fbf3e2"][i % 2], -.05 + i * .52, 2.5, -1.75, 0, 0, 0, 12), K.demet(-.05 + i * .52, 2.6, -1.75, .13, C[(i * 3) % 7]), sarmasik(-.12 + i * .52, 2.5, -1.7, 4 + i % 2)]),
      K.tezgah(1.05, -1.15, 2.45, { renk: "#f6e4e0", ust: "#fbf6ea", on: "tahta", serit: "#d4708a", ayak: "#5a9a78" }), dizi(4, i => [sl(.05, .05, .09, C[i], 1.98 + (i % 2) * .12, 1.0 + Math.floor(i / 2) * .1, -1.34, PI / 2, 0, 0, 12)]), sl(.05, .05, .4, "#d9b27c", .0, 1.0, -1.36, 0, 0, PI / 2, 10),
      // önde kovalar: gül, papatya, ayçiçeği
      dizi(3, i => kova(-.72 + (i === 1 ? .28 : 0), 0, -.95 + (i === 2 ? .36 : i * .12), C[i * 2], 1.05)), dizi(5, i => kova(-.02 + i * .4, 0, -.56 + (i % 2) * .12, C[(i * 2 + 1) % 7], i % 2 ? 1.05 : 1.3)),
      dizi(3, i => { const x = 2.02 - i * .16, y = 1.0 + i * .22; return [cb([x, .2, -.75], [x, y, -.78], .016, "#4b8a4f"), sl(.13, .13, .03, "#f2c14e", x, y, -.76, PI / 2 - .2, 0, 0, 14), dizi(10, j => kr(.05, "#f2b32e", x + Math.cos(j * .628) * .14, y + Math.sin(j * .628) * .14, -.75, 1, 1, .4, 5)), sl(.075, .075, .05, "#6d3a22", x, y, -.75, PI / 2 - .2, 0, 0, 12)]; }),
      K.levha("ÇİÇEK", "#d4708a", "#fffaf0", .8, .24, -.55, 2.0, AR + .07, { cerceve: "#fbf6ea" }), sarmasik(-.95, 2.9, AR + .15, 9), sarmasik(2.15, 2.9, AR + .5, 12)];
  },
  meydan_lokanta(K) {
    const { kb, yk, sl, kr, hk, cb, dizi, r } = K, k = kucuk(K), ET = ["#7a3f24", "#874a2a", "#71381f", "#8f5230"], X = -1.72, Z = AR + .72;
    const doner = K.ayri(K.G(dizi(13, i => sl(.17 + Math.sin(i * .25 + .35) * .15 + (i % 2) * .012, .17 + Math.sin(i * .25 + .22) * .15, .072, ET[i % 4], 0, -.45 + i * .07, 0, 0, i, 0, 14)), dizi(16, i => kb(.05, .05, .02, ET[(i * 3) % 4], Math.sin(i * 2.4) * .29, -.35 + (i % 8) * .1, Math.cos(i * 2.4) * .29, 0, i * 2.4, .2)), sl(.018, .018, 1.35, "!#c9cfcb", 0, .02, 0, 0, 0, 0, 8), kr(.07, "#c4473a", 0, .55, 0, 1, .85, 1, 8), kr(.05, "#6fa84f", 0, .62, 0, 1, .5, 1, 7))); K.koy(doner, X, 1.62, Z); K.canli.push(dt => { doner.rotation.y += dt * .7; }); K.oyna(X, 1.6, Z, .8, 1.1, .5, "dokun"); K.duman(X, 2.2, Z + .1, 1.1);
    const avize = (x, y, z) => [cb([x, y + .3, z], [x, K.H, z], .014, "!#d9a04a"), hk(.42, .02, "!#d9a04a", x, y, z, PI / 2), dizi(8, i => { const a = i / 8 * PI * 2, X1 = x + Math.cos(a) * .42, Z1 = z + Math.sin(a) * .42; return [cb([x, y + .3, z], [X1, y, Z1], .006, "!#d9a04a", 4), sl(.018, .018, .1, "#fbf3e2", X1, y + .06, Z1, 0, 0, 0, 6), kr(.03, "*#ffe2a0", X1, y + .14, Z1, .8, 1.5, .8, 6)]; }), K.hale(x, y + .1, z + .3, .85, "#ffc97a", .5)];
    const sofra = (x, z) => [K.masa(x, z, { q: .42, kare: false, ortu: null, renk: "#fffaf0" }), K.dondur([[.43, 0], [.44, -.02], [.46, -.2], [.43, -.3]], "=#fffaf0", 22).translateX(x).translateY(.745).translateZ(z), sl(.13, .1, .014, "#fbf6ea", x - .08, .765, z + .08, 0, 0, 0, 18), sl(.03, .022, .1, "cam", x + .16, .82, z - .06), sl(.026, .026, .16, "#8c2f35", x + .02, .84, z - .2), kb(.012, .008, .16, "!#c9cfcb", x + .09, .766, z + .1), K.demet(x + .14, .86, z - .22, .06, "#d5503b")];
    return [K.oda(),
      // döner ocağı: kızgın ızgara, davlumbaz
      K.tezgah(X, AR + .55, 1.1, { h: .92, der: .95, renk: "!#a9b2b0", ust: "!#c9cfcb", on: "yok" }), kb(.95, 1.25, .1, "#3a3f42", X, 1.6, AR + .14), dizi(5, i => kb(.82, .09, .03, i % 2 ? "*#ff7a2a" : "*#ffa23a", X, 1.18 + i * .2, AR + .21)), K.hale(X, 1.6, AR + .35, .95, "#ff7a2a", .75), kb(1.2, .5, .9, "!#b98236", X, 2.65, AR + .5), kb(1.3, .08, 1.0, "!#d9a04a", X, 2.4, AR + .5), sl(.3, .32, .03, "!#c9cfcb", X, 1.0, Z, 0, 0, 0, 22), doner,
      K.raf(.15, 1.4, AR + .14, 1.9, 1.05, 3, ["tabak", "bardak", "sise"], { der: .24, renk: "#4a2818", arka: "#5b2026" }), yk(1.4, .34, .05, "#4a2818", .2, 2.82, AR + .05), K.levha("ŞEHİR LOKANTASI", "#4a2818", "#f2c14e", 1.3, .26, .2, 2.82, AR + .08),
      K.tezgah(-.35, -1.15, 1.75, { renk: "#6d3f26", ust: "#f3ead6", on: "kapak", serit: "#d9a04a" }), k.tencere(-1.02, .96, -1.36, .14, "!#d08a55", "#e58a2b"), k.tencere(.3, .96, -1.4, .12, "!#d08a55", "#8c3b1f"), K.duman(-1.02, 1.15, -1.36, .7), 
      sofra(-1.35, .08), K.sandalye(-.86, .04, -PI / 2, "#8c2f35", "#5b3823"), sofra(1.78, .02), K.sandalye(1.7, -.52, .1, "#8c2f35", "#5b3823"), avize(1.35, 2.5, -.85)];
  },
  meydan_belediye(K) {
    const { kb, yk, sl, kr, cb, dizi } = K, sutun = x => [sl(.17, .19, 3.35, "#efe9da", x, 1.85, AR + .3, 0, 0, 0, 20), yk(.5, .16, .5, "#d9d0ba", x, .08, AR + .3, .02), yk(.46, .12, .46, "#d9d0ba", x, 3.55, AR + .3, .02), dizi(8, i => kb(.02, 3.2, .02, "#d3cab4", x + Math.sin(i * .5 - 1.75) * .185, 1.85, AR + .3 + Math.cos(i * .5 - 1.75) * .185))], bayrak = (x, c) => [sl(.018, .018, 2.1, "!#d9a04a", x, 1.05, AR + .5, 0, 0, 0, 8), sl(.13, .15, .05, "!#d9a04a", x, .03, AR + .5), dizi(4, i => K.kp(.05, .8, i % 2 ? c : ton(c, -.12), x + .05 + i * .06, 1.55 - i * .02, AR + .5 + (i % 2) * .03, 0, 0, .1)), kr(.035, "!#d9a04a", x, 2.13, AR + .5)];
    K.oyna(.42, 1.12, -1.3, .4, .4, .3, "isaret");
    return [K.oda(), sutun(-1.12), sutun(2.38),
      // boydan boya dosya duvarı ve kayar merdiven
      K.raf(.62, .0, AR + .16, 3.05, 3.0, 8, ["dosya"], { der: .3, renk: "#8d6a42", arka: "#4a3422" }), [-.13, .13].map(s => cb([1.9 + s, .05, AR + .75], [1.9 + s, 2.95, AR + .36], .022, "#b98350")), dizi(9, i => cb([1.77, .35 + i * .3, AR + .71 - i * .042], [2.03, .35 + i * .3, AR + .71 - i * .042], .016, "#b98350")), sl(.018, .018, 3.1, "!#d9a04a", .62, 2.95, AR + .36, 0, 0, PI / 2, 8),
      yk(3.1, .55, .1, "#24564a", .62, 3.42, AR + .2, .02), K.levha("BELEDİYE", "#24564a", "#f2d99a", 1.7, .4, .62, 3.42, AR + .26), K.afis(.42, .42, AFIS.arma, -.72, 3.42, AR + .26), K.afis(.42, .42, AFIS.arma, 1.96, 3.42, AR + .26),
      // camlı gişe
      K.tezgah(.95, -1.15, 2.75, { h: .96, renk: "#5f7468", ust: "#efe9da", on: "kapak", serit: "#c9b98f" }), dizi(4, i => kb(.04, .85, .04, "!#c9b06a", -.36 + i * .875, 1.4, -1.32)), kb(2.68, .06, .06, "!#c9b06a", .95, 1.84, -1.32), kb(2.64, .5, .01, "cam", .95, 1.56, -1.32), K.levha("GİŞE 3", "#fbf6ea", "#24564a", .52, .17, .95, 1.98, -1.3, { cerceve: "#c9b06a" }),
      // sıra ekranı, damga, evrak yığını
      yk(.5, .24, .08, "#26323a", 1.86, 2.03, -1.32, .02), K.levha("047", "#26201c", "#ff6a4a", .42, .18, 1.86, 2.03, -1.275, { isikli: true }), dizi(9, i => kb(.24, .016, .3, i % 3 ? "#fbf6ea" : "#e9d9b0", 2.05 + (i % 2) * .015, .97 + i * .017, -1.12, 0, (i % 4 - 1.5) * .06)), sl(.02, .035, .1, "#7a4a2b", 1.8, 1.02, -1.18), sl(.04, .04, .02, "#c4473a", 1.8, .97, -1.18),
      bayrak(-.62, "#c4473a"), K.bitki(-1.0, -1.25, 1.15, "#8c7a5a"), K.koy(K.G(yk(1.0, .08, .4, "#7a4a2b", 0, .45, 0, .02), [-.4, .4].map(x => kb(.06, .44, .36, "#4a3626", x, .22, 0))), 1.75, 0, -.12), K.golge(1.75, -.1, 1.1, .5), K.sarkit(-.9, 3.3, -.85, "kure", "#c9b06a", "#fff6dc", 1.2)];
  },
  meydan_terzi(K) {
    const { kb, yk, sl, kr, hk, cb, dizi } = K, RE = ["#c4473a", "#3f8fb0", "#f2c14e", "#5c8f4f", "#8c5a9a", "#e58a4b", "#26323a", "#d4708a"], ig = K.ayri(K.G(sl(.008, .005, .15, "!#c9cfcb", 0, 0, 0, 0, 0, 0, 6))); K.koy(ig, 1.05, 1.1, -1.2); K.canli.push((dt, t) => { ig.position.y = 1.1 + Math.abs(Math.sin(t * 9)) * .05 * (Math.sin(t * .8) > -.2 ? 1 : 0); }); K.oyna(1.22, 1.15, -1.2, .5, .4, .3, "kadran");
    const manken = (x, z, c, yari) => [sl(.02, .025, .8, "#7a4a2b", x, .4, z, 0, 0, 0, 8), dizi(3, i => cb([x, .12, z], [x + Math.cos(i * 2.1 + .5) * .24, .01, z + Math.sin(i * 2.1 + .5) * .24], .017, "#7a4a2b")), K.koy(K.G(K.dondur([[.03, 0], [.17, .02], [.185, .12], [.145, .3], [.19, .52], [.17, .64], [.06, .7], [.055, .8], [.001, .82]], "#efdcb8", 22), kr(.05, "#7a4a2b", 0, .86, 0), yari ? [K.dondur([[.2, -.04], [.2, .12], [.16, .3], [.205, .52], [.18, .65]], "=" + c, 22), kb(.012, .62, .01, "#fbf3e2", .0, .3, .205), kb(.1, .28, .012, ton(c, -.2), -.07, .52, .19, -.1, -.2, .2), kb(.1, .28, .012, ton(c, -.2), .07, .52, .19, -.1, .2, -.2)] : null, hk(.15, .008, "#f2d14e", 0, .3, 0, PI / 2)), x, .8, z), K.golge(x, z, .5, .5)];
    return [K.oda(),
      // kumaş topları duvarı
      K.raf(.85, .55, AR + .2, 2.6, 2.05, 4, ["kumas"], { der: .36, renk: "#c99a62", arka: "#7a5a3a" }), kb(2.6, .5, .34, "#c99a62", .85, .26, AR + .19),
      K.levha("TERZİ NİHAT", "#5b3b6b", "#f2d99a", 1.5, .26, .85, 2.73, AR + .3, { cerceve: "#d9a04a" }),
      K.tezgah(.92, -1.15, 2.6, { renk: "#8a6a9a", ust: "#e6c48c", on: "kapak", serit: "#f2c14e" }),
      // dikiş makinesi: kara gövde, altın süs, kırmızı kumaş
      K.koy(K.G(yk(.46, .05, .2, "#26201c", 0, .025, 0, .015), yk(.1, .26, .13, "#26201c", .17, .17, 0, .04), yk(.38, .09, .11, "#26201c", 0, .29, 0, .035), yk(.08, .13, .1, "#26201c", -.16, .22, 0, .03), sl(.065, .065, .03, "!#d9a04a", .24, .27, 0, 0, 0, PI / 2, 16), kb(.2, .02, .003, "!#d9a04a", .02, .3, .057), sl(.025, .025, .06, "#c4473a", .06, .37, 0), kb(.5, .012, .24, "#c4473a", -.12, .058, .03)), 1.22, .96, -1.2, 0, -.15),
      dizi(6, i => [sl(.032, .032, .05, RE[i], 1.66 + (i % 3) * .09, .985 + Math.floor(i / 3) * .055, -1.3, 0, 0, 0, 10)]), K.kablo([[.35, .975, -1.3], [.5, .99, -1.36], [.66, .97, -1.3], [.8, .99, -1.38], [.95, .975, -1.32]], .014, "#f2d14e", 22), hk(.03, .008, "#c4473a", 1.18, .975, -1.32, PI / 2), hk(.03, .008, "#c4473a", 1.24, .975, -1.36, PI / 2), kb(.2, .006, .025, "!#c9cfcb", 1.34, .975, -1.3, 0, .3), kb(.2, .006, .025, "!#c9cfcb", 1.34, .977, -1.34, 0, -.1),
      manken(-.8, -1.75, "#3f6f9c", true), manken(1.58, -.42, "#8c3b46", true),
      // boy aynası
      K.koy(K.G(yk(.72, 1.85, .06, "#d9a04a", 0, 1.05, 0, .03), kb(.6, 1.72, .02, "!#d3e6e9", 0, 1.05, .03), K.koy(kb(.05, 1.3, .005, "*#ffffff"), -.1, 1.1, .043, 0, 0, -.25)), -2.18, 0, -1.2, 0, PI / 2 - .3), K.sarkit(-.35, 2.25, -.95, "koni", "#5b3b6b", "#ffdba0", .9), K.sarkit(1.95, 2.25, -.95, "koni", "#5b3b6b", "#ffdba0", .9), K.kedi(1.95, .96, -1.45, -.4, .75)];
  },
  meydan_bufe(K) {
    const { kb, yk, sl, kr, cb, dizi, r } = K, R = ["#d5503b", "#f2c14e", "#3f8fb0", "#5c8f4f", "#8c5a9a", "#e58a4b"]; K.duman(-1.6, 1.3, -1.35, .7); K.oyna(-.35, 1.2, -1.36, .4, .5, .3, "bozuk");
    const cips = (x, y, z, c) => [yk(.17, .22, .07, c, x, y, z, .03), kb(.18, .025, .02, ton(c, -.25), x, y + .11, z), kb(.18, .025, .02, ton(c, -.25), x, y - .11, z), kr(.045, "#fff3c9", x, y, z + .035, 1, 1, .3, 7)];
    return [K.oda(),
      K.raf(-.75, .95, AR + .14, 2.55, 1.0, 3, ["kutu", "sise", "kutu"], { der: .24, renk: "#fbf3e2", arka: "#f2d79a" }), kb(2.7, .34, .12, "#d5503b", -.75, 2.16, AR + .16), K.levha("BÜFE  SICAK TOST  AYRAN", "#fff3cf", "#c4332a", 2.55, .26, -.75, 2.16, AR + .225, { isikli: true }), dizi(14, i => kr(.022, i % 2 ? "*#fff0b0" : "*#ffb84a", -2.02 + i * .196, 2.35, AR + .22, 1, 1, 1, 5)),
      dizi(8, i => cips(-1.9 + i * .28, 1.84 - (i % 2) * .05, -1.5, R[i % 6])), sl(.012, .012, 2.4, "!#c9cfcb", -.9, 1.98, -1.5, 0, 0, PI / 2, 8),
      K.tezgah(-.85, -1.15, 2.5, { renk: "#fbf3e2", ust: "!#c9cfcb", on: "tahta", serit: "#d5503b", ayak: "#93301f" }),
      // tost ızgarası, portakal dağı, sıkacak
      yk(.5, .14, .36, "!#8d989b", -1.68, 1.03, -1.3, .03), yk(.5, .1, .36, "#3a3f42", -1.68, 1.17, -1.36, .03, -.28), dizi(4, i => kb(.03, .01, .3, "#26201c", -1.83 + i * .1, 1.105, -1.28)), kb(.24, .03, .03, "#d5503b", -1.68, 1.26, -1.16),
      dizi(4, y => dizi(4 - y, i => dizi(3 - Math.min(2, y), j => kr(.058, y % 2 ? "#f2952f" : "#f2a94a", -.62 + i * .115 + y * .058, 1.0 + y * .095, -1.44 + j * .11 + y * .04, 1, .95, 1, 8)))), sl(.055, .075, .24, "!#c9cfcb", -.12, 1.08, -1.38, 0, 0, 0, 14), kr(.07, "!#c9cfcb", -.12, 1.22, -1.38, 1, .7, 1, 10), cb([-.12, 1.22, -1.38], [.06, 1.38, -1.3], .014, "#c4473a"),
      // gazete ve dergi rafı, içecek dolabı
      K.koy(K.G(dizi(3, i => [kb(.62, .02, .2, "!#c9cfcb", 0, .5 + i * .34, .05), dizi(3, j => K.afis(.18, .26, (c, w, h) => { c.fillStyle = R[(i * 2 + j) % 6]; c.fillRect(0, 0, w, h); c.fillStyle = "#fbf3e2"; c.fillRect(w * .1, h * .08, w * .8, h * .16); c.fillStyle = "#26323a"; c.fillRect(w * .2, h * .36, w * .6, h * .42); }, -.2 + j * .2, .64 + i * .34, .1, -.18))]), [-.3, .3].map(x => kb(.03, 1.5, .1, "!#8d989b", x, .78, 0))), .78, 0, AR + .22), K.golge(.78, AR + .3, .7, .4),
      K.koy(K.G(yk(.74, 1.7, .5, "#c4332a", 0, .86, 0, .05), kb(.62, 1.3, .02, "*#e6f6f8", 0, .92, .245), K.golgesiz(K.G(dizi(4, i => [kb(.62, .02, .1, "#b9c9cc", 0, .32 + i * .32, .29), K.koy(K.G(K.sira(.58, "sise", .3, .1)), 0, .33 + i * .32, .3)]))), kb(.66, 1.34, .012, "cam", 0, .92, .37), K.levha("AYRAN", "#fbf3e2", "#3f8fb0", .5, .14, 0, 1.63, .256)), 1.75, 0, -.72, 0, -PI / 2 + .55), K.golge(1.75, -.7, .7, .8),
      dizi(3, i => K.kasa(-1.35 + i * .52, 0, -.62, null, { w: .48, d: .32, renk: R[i] })), dizi(3, i => dizi(8, j => sl(.032, .032, .17, ["#7a3b22", "#5c8f4f", "#e8a23a"][i], -1.52 + i * .52 + (j % 4) * .11, .14, -.7 + Math.floor(j / 4) * .15, 0, 0, 0, 8))), K.sarkit(-.9, 0, -.7, "floresan", "#fbf3e2", "#fff6da")];
  },
  meydan_berber(K, V) {
    const { kb, yk, sl, kr, hk, cb, dizi } = K, [kx, kz] = V.koltuk, k = kucuk(K), AL = "!#d9a04a", BO = ["#2b2320", "#7a4322", "#b5562b", "#e0b45c", "#d4708a", "#8a63a8", "#3f8fb0", "#4f9a63"];
    const ayna = (x, y, q) => [K.koy(K.sekil(new K.T.CircleGeometry(q, 36), "!#93a9b3"), x, y, AR + .09), hk(q + .03, .026, "*#ffeedd", x, y, AR + .09), hk(q + .085, .02, AL, x, y, AR + .07), K.hale(x, y, AR + .2, q * 1.7, "#ffd9c4", .1), K.koy(kb(q * .1, q * 1.1, .004, "#dfeaee"), x - q * .25, y, AR + .097, 0, 0, -.5)]; K.oyna(-1.42, 1.6, AR + .3, .6, .9, .4, "makine");
    return [K.oda(), ayna(-.45, 1.75, .52), ayna(.62, 1.75, .36), ayna(-1.55, 1.75, .36),
      yk(3.6, .07, .4, "#26201c", -.45, .97, AR + .22, .015), kb(3.6, .025, .41, AL, -.45, .92, AR + .22), dizi(3, i => yk(.7, .34, .3, "#4a4350", -1.6 + i * 1.15, .74, AR + .18, .03)), k.siseler(-2.05, 1.0, AR + .2, 5, ["#d9a04a", "#26201c", "#f2b8b0", "#8a63a8"]), k.siseler(-.05, 1.0, AR + .18, 4, ["#f2b8b0", "#d9a04a", "#26201c"], .11),
      // saç boyası kartelası
      yk(1.2, .4, .04, "#26201c", -.45, 2.58, AR + .04, .02), dizi(8, i => K.kp(.04, .2, BO[i], -.95 + i * .143, 2.57, AR + .08, 0, 0, 0, 8)),
      // koltuk: mor kadife, altın ayak
      K.koy(K.G(sl(.32, .34, .05, AL, 0, .025, 0, 0, 0, 0, 26), sl(.05, .06, .36, AL, 0, .22, 0), yk(.64, .17, .62, "#8a4a7a", 0, .47, .02, .08), yk(.62, .6, .16, "#8a4a7a", 0, .86, -.27, .08, -.1), dizi(3, i => dizi(2, j => kr(.018, AL, -.15 + i * .15, .76 + j * .18, -.17 - j * .02, 1, 1, .6, 6))), [-1, 1].map(s => yk(.1, .3, .52, "#8a4a7a", s * .34, .62, 0, .05))), kx, 0, kz, 0, .28), K.golge(kx, kz, .85, .8),
      // buhar başlığı
      K.koy(K.G(sl(.2, .24, .04, AL, 0, .02, 0, 0, 0, 0, 20), sl(.022, .022, 1.5, AL, 0, .77, 0, 0, 0, 0, 8), cb([0, 1.5, 0], [.22, 1.62, 0], .02, AL), K.koy(K.sekil(new K.T.SphereGeometry(.24, 18, 10, 0, PI * 2, 0, PI * .58), "=#f6e4ea"), .3, 1.56, 0), hk(.236, .018, AL, .3, 1.5, 0, PI / 2), yk(.4, .1, .4, "#8a4a7a", .3, .46, 0, .04), yk(.4, .5, .08, "#8a4a7a", .3, .74, -.2, .04), dizi(4, i => sl(.018, .014, .44, AL, .3 + (i % 2 ? .15 : -.15), .22, i > 1 ? .15 : -.15, 0, 0, 0, 6))), -2.0, 0, -.42, 0, .5), K.golge(-1.8, -.4, .7, .6),
      // pembe neon makas
      K.kablo([[1.12, 2.28, AR + .06], [.92, 2.62, AR + .06], [.8, 2.78, AR + .06]], .016, "*#ff8ac0", 10), K.kablo([[.78, 2.28, AR + .07], [.98, 2.62, AR + .07], [1.1, 2.78, AR + .07]], .016, "*#ff8ac0", 10), hk(.075, .016, "*#ff8ac0", 1.16, 2.2, AR + .06), hk(.075, .016, "*#ff8ac0", .74, 2.2, AR + .06), K.hale(.95, 2.45, AR + .14, .62, "#ff6ab0", .55),
      yk(1.0, .32, .4, "#4a4350", 1.62, .22, .02, .08), yk(1.0, .34, .14, "#4a4350", 1.62, .5, .2, .06), K.golge(1.62, .02, 1.1, .5), K.bitki(1.02, AR + .32, 1.0, "#26201c"), dizi(3, i => K.sarkit(-1.2 + i * .85, 2.62, -.95, "ampul", "#d9a04a", "#ffe9c8", 1.2))];
  },
  meydan_kahve(K) {
    const { kb, yk, sl, kr, hk, cb, dizi } = K, k = kucuk(K), nargile = (x, y, z, c) => [K.dondur([[.001, 0], [.09, .01], [.11, .08], [.05, .2], [.03, .24]], c, 16).translateX(x).translateY(y).translateZ(z), sl(.018, .022, .3, "!#d9a04a", x, y + .38, z, 0, 0, 0, 8), kr(.035, "!#d9a04a", x, y + .4, z), sl(.05, .025, .06, "#b5613f", x, y + .56, z, 0, 0, 0, 10), K.kablo([[x + .02, y + .3, z], [x + .16, y + .32, z + .04], [x + .18, y + .08, z + .1], [x + .08, y + .02, z + .16]], .012, "#c4473a", 14)];
    const masa = (x, z) => [K.masa(x, z, { q: .36, kare: false, renk: "#fbf6ea", ayak: "#26433a" }), hk(.36, .012, "!#d9a04a", x, .73, z, PI / 2), k.cay(x + .15, .745, z + .1), k.cay(x - .16, .745, z - .08), sl(.09, .08, .012, "#fbf6ea", x, .75, z + .02, 0, 0, 0, 14), dizi(4, i => kb(.034, .03, .034, i % 2 ? "#f2b8b0" : "#c9e0a8", x - .03 + (i % 2) * .05, .77, z + (i > 1 ? .045 : 0)))], hasir = (x, z, a) => [K.koy(K.G(sl(.2, .19, .04, "#d9b27c", 0, .45, 0, 0, 0, 0, 16), dizi(4, i => cb([Math.cos(i * PI / 2 + .78) * .15, .45, Math.sin(i * PI / 2 + .78) * .15], [Math.cos(i * PI / 2 + .78) * .18, 0, Math.sin(i * PI / 2 + .78) * .18], .016, "#26433a")), hk(.19, .018, "#26433a", 0, .68, -.06, 0, 0, PI), [-1, 1].map(s => cb([s * .19, .45, -.06], [s * .19, .68, -.06], .018, "#26433a")), hk(.12, .012, "#d9b27c", 0, .62, -.05, 0, 0, PI)), x, 0, z, 0, a), K.golge(x, z, .42, .42)]; K.oyna(.57, 1.3, -1.3, .4, .8, .3, "dokun"); K.duman(.55, 1.4, -1.3, .8);
    return [K.oda(),
      // nişler: nargileler ve bakırlar
      [1.22, 2.05].map((x, i) => [K.koy(K.sekil(new K.T.CircleGeometry(.32, 24, 0, PI), "#b98a5a"), x, 2.25, AR + .012), kb(.64, 1.05, .01, "#b98a5a", x, 1.73, AR + .01), hk(.34, .04, "#efe0c4", x, 2.25, AR + .03, 0, 0, PI), [-.34, .34].map(s => kb(.08, 1.05, .08, "#efe0c4", x + s, 1.73, AR + .03)), yk(.78, .06, .22, "#efe0c4", x, 1.2, AR + .1, .02), kb(.62, .03, .16, "#efe0c4", x, 1.75, AR + .09), nargile(x - .12, 1.23, AR + .12, i ? "#3f8fb0" : "#c4473a"), i ? k.tencere(x + .16, 1.23, AR + .12, .07) : k.siseler(x + .1, 1.23, AR + .12, 2, ["#5c8f4f", "#e8a23a"], .12), dizi(3, j => sl(.055, .04, .1, "!#c98a5a", x - .18 + j * .18, 1.82, AR + .1, 0, 0, 0, 12)), K.hale(x, 2.1, AR + .14, .42, "#ffcf8a", .3)]),
      K.levha("MEYDAN KAHVESİ", "#26433a", "#f2d99a", 1.75, .28, 1.62, 2.95, AR + .06, { cerceve: "#d9a04a" }),
      K.tezgah(1.5, -1.15, 1.95, { renk: "#26433a", ust: "#fbf6ea", on: "kapak", serit: "#d9a04a" }), K.semaver(.56, .96, -1.32, 1.0), dizi(3, i => k.cay(2.05 + i * .12 - .12, .96, -1.38)),
      // duvar sediri, kilim
      K.koy(K.G(yk(1.2, .36, .5, "#8d5c36", 0, .18, 0, .03), yk(1.18, .12, .5, "#c4473a", 0, .41, 0, .05), dizi(3, i => yk(.36, .34, .14, ["#3f6f8c", "#d9a04a", "#3f6f8c"][i], -.38 + i * .38, .6, -.17, .06, -.25))), -.18, 0, AR + .3), K.golge(-.18, AR + .4, 1.3, .7),
      masa(-1.42, .04), hasir(-.92, -.04, -PI / 2), masa(1.55, -.02), hasir(1.08, -.02, PI / 2), dizi(2, i => K.sarkit(-1.15 + i * 1.35, 2.6, -.85, "fener", "#b98236", "#ffcf8a", 1.2)), K.bitki(-2.32, -1.15, 1.15, "#b5613f")];
  },
};
