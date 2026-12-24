// Beş bölgenin krokisi: sokaklar, binalar, ATM yerleri, gizli ayrıntılar. Birim yaklaşık 3 metre; x sağa, z aşağı (kameraya) doğru. Çizim bilmez.
export const OTOBUS = [.78, 1.54], ZIRHLI = [1.26, .56], PIST_PAY = 1.25; // [en, der]: park eden araçlar; uçağın kanadı pistten bu kadar taşar
export const KAGIT = { x: 6.7, z0: -12.6, z1: 23.8 }, KALDIRIM = .55;
// Her bölgede bulunması gereken yerler: ortak olanlar, kira sahipleri, yemek ve hizmet, ev
const ORTAK = ["banka", "salon", "dukkan", "dolap", "pano", "otobus", "atm0", "atm1", "atm2", "atm3", "atm4"], EK = { mahalle: ["bakkal", "okul", "firin", "park", "berber", "lokanta", "kahve", "ev"], meydan: ["saatci", "cicekci", "lokanta", "belediye", "terzi", "bufe", "berber", "kahve", "ev"], sahil: ["iskele", "cayci", "balikci", "dondurma", "plaj", "ev"], hava: ["ichat", "taksici", "otopark", "otel", "dishat", "bufe"], koy: ["muhtar", "degirmen", "saglik", "kooperatif", "yayla", "kahve", "ev"] };
export const gerekli = kod => [...ORTAK, ...EK[kod]];
const parca = ([a, b], [c, d], x, z) => { const ux = c - a, uz = d - b, u = Math.max(0, Math.min(1, ((x - a) * ux + (z - b) * uz) / (ux * ux + uz * uz))); return Math.hypot(a + ux * u - x, b + uz * u - z); };
export const yolaUzak = (y, x, z) => Math.min(...y.n.slice(1).map((p, i) => parca(y.n[i], p, x, z)));
// Soldan sağa giden sokağın x'teki yeri ve eğimi; yukarıdan aşağı inen yolun z'deki yeri
const aralik = (n, e, q) => { let i = n.findIndex(p => p[e] >= q); return i < 1 ? (i ? n.length - 1 : 1) : i; };
const sokakZ = (y, x) => { const i = aralik(y.n, 0, x), [a, b] = y.n[i - 1], [c, d] = y.n[i]; return [b + (d - b) * (x - a) / (c - a), Math.atan2(d - b, c - a)]; };
export const yolZ = (y, x) => sokakZ(y, x)[0], yolX = (y, z) => { const i = aralik(y.n, 1, z), [a, b] = y.n[i - 1], [c, d] = y.n[i]; return a + (c - a) * (z - b) / (d - b); };
export const meydanda = (B, x, z) => !!B.meydan && x > B.meydan.k[0] - .1 && x < B.meydan.k[2] + .1 && z > B.meydan.k[1] - .1 && z < B.meydan.k[3] + .1;
// Sokağın kuzeyine, yüzü sokağa bakacak şekilde koyar
const kuzey = (y, x, der, bosluk = KALDIRIM + .12) => { const [z, a] = sokakZ(y, x); return { x, z: z - y.en / 2 - bosluk - der / 2 - Math.abs(Math.sin(a)) * 1.1, ry: -a }; };
const ev = (y, x, en, zone, o, der = 1.45) => ({ tip: "konut", ...kuzey(y, x, der), en, der, zone, o }), ozel = (y, x, ad, en = 2.3, der = 1.5, ek = {}) => ({ tip: ad, ozel: ad, ...kuzey(y, x, der), en, der, ...ek });
// Kapısı çalınan dükkân: her birinin çizimi carsi.js'te kendi adıyla durur, kapı sağda. ev: senin evin, sade bir apartman
const dk = (y, x, en, zone, ad, { der = 1.55, hep = false, ...o } = {}) => ({ ...ev(y, x, en, zone, o, der), hep, ...(ad !== "ev" && { tip: ad }), ozel: ad, kapiX: ad === "ev" ? .12 : en * .3 });
const yapi = (y, x, tip, ad, en, der, zone, ek = {}) => ({ tip, ...(ad && { ozel: ad }), ...kuzey(y, x, der), en, der, zone, ...ek });
const atm = (y, x) => { const k = kuzey(y, x, .95, KALDIRIM + .06); return [k.x, k.z, k.ry]; }, yerler = (bina, geri) => ({ ...Object.fromEntries(bina.filter(b => b.ozel).map(b => [b.ozel, [b.x, b.z, b.ry ?? 0]])), ...geri });

function mahalle() {
  const cadde = { ad: "Çınar Caddesi", en: 1.75, n: [[-1.25, -14], [-.4, -4], [.1, 3], [.8, 14], [.35, 20], [-.1, 26]], yazi: [1, .42], serit: true }, s0 = { ad: "Banka Sokak", en: 1.35, n: [[-14, -8.1], [14, -7.1]], yazi: [0, .355] }, s1 = { ad: "Fırın Sokak", en: 1.35, n: [[-14, -1.55], [14, -2.45]], yazi: [0, .36] }, s2 = { ad: "Okul Sokak", en: 1.35, n: [[-14, 3.1], [14, 4.1]], yazi: [0, .655] }, s3 = { ad: "Bakkal Sokak", en: 1.35, n: [[-14, 9.5], [14, 9.0]], yazi: [0, .36] }, s4 = { ad: "Çeşme Sokak", en: 1.35, n: [[-14, 14.7], [14, 15.4]], yazi: [0, .36] }, s5 = { ad: "Bahar Sokak", en: 1.35, n: [[-14, 21.0], [14, 20.4]], yazi: [0, .64] };
  const bina = [ozel(s0, -3.75, "banka", 2.9, 1.7), dk(s0, 3.3, 1.9, 4, "berber", { der: 1.45 }), ev(s0, 5.45, 1.95, 4, { kat: 3, renk: "#e6cf9f", kepenk: "#5f8577", tohum: 9 }),
    dk(s1, -4.1, 2.05, 2, "firin", { der: 1.45 }), ev(s1, -6.0, 1.5, 2, { kat: 3, renk: "#c9d0bb", cati: "duz", tohum: 12 }), ozel(s1, 2.35, "salon"), ev(s1, 4.75, 2.0, 4, { kat: 3, renk: "#d3d9dd", tohum: 21 }),
    ozel(s2, -2.55, "dukkan", 2.25), ozel(s2, -4.95, "dolap", 2.15, 1.5, { sinif: "tezgah" }), { tip: "okul", ozel: "okul", ...kuzey(s2, 4.6, 1.5), en: 2.9, der: 1.5, zone: 1 },
    dk(s3, -3.65, 2.05, 0, "bakkal", { der: 1.45 }), ev(s3, -5.75, 1.75, 0, { kat: 3, renk: "#ecdcb8", tohum: 15 }), { tip: "park", ozel: "park", x: 4.75, z: 6.75, en: 3.1, der: 2.5, zone: 3, alcak: true, kapi: [4.5, 8.05] },
    dk(s4, -2.15, 2.25, 9, "kahve"), dk(s4, -4.75, 2.25, 9, "lokanta"), dk(s4, 3.45, 2.05, 9, "ev", { kat: 3, renk: "#bfd0da", kepenk: "#3f6480", bodrum: true, cati: "duz", tohum: 33 }), ev(s4, 5.45, 1.5, 9, { kat: 2, renk: "#e8c6a2", tohum: 41 }),
    ev(s5, -2.1, 1.95, 1, { kat: 3, renk: "#e2c2ae", cati: "duz", tohum: 52 }), ev(s5, -4.3, 2.05, 2, { kat: 2, renk: "#dadfbe", kepenk: "#8c5a4a", tohum: 58 }), { tip: "oyunalani", x: 4.05, z: 18.2, en: 3.2, der: 2.0, zone: 3, alcak: true }];
  return { kod: "mahalle", ad: "MAHALLE", yollar: [cadde, s0, s1, s2, s3, s4, s5], bina, cerceve: [-5.95, -11.2, 5.95, 21.9],
    yer: yerler(bina, { atm0: atm(s3, -1.75), atm1: atm(s2, 2.2), atm2: atm(s1, -2.25), atm3: atm(s3, 2.35), atm4: atm(s0, 1.45), pano: [2.0, -.55, 0], otobus: [.62, 5.6, -.06] }), gizli: [{ ad: "gizli-mahalle-0", x: -5.95, z: 18.95, ne: "kedi" }, { ad: "gizli-mahalle-1", x: -5.7, z: 3.4, ne: "rogar" }],
    alan: [{ zone: 0, k: [-7, 4.4, -.5, 9], c: "#c9d59b" }, { zone: 1, k: [1, -1.6, 7, 3.4], c: "#d9d3a0" }, { zone: 2, k: [-7, -6.9, -1.2, -2.1], c: "#e2c795" }, { zone: 3, k: [1.2, 4.5, 7, 8.6], c: "#a9c983" }, { zone: 4, k: [-.2, -13, 7, -8], c: "#cfd0a8" }, { zone: 4, k: [3.6, -6.8, 7, -2.7], c: "#cfd0a8" }, { k: [-7, -13, -1.5, -8.2], c: "#d8cfa6" }, { k: [.4, -6.8, 3.6, -2.7], c: "#d6c6dc" }, { k: [-7, -1.1, -.6, 3], c: "#e6cba0" }, { k: [-7, 10, 0, 14.6], c: "#dcd3a2" }, { k: [1.2, 10, 7, 14.8], c: "#c9d59b" }, { zone: 1, k: [-3.2, 15.6, -.2, 20.4], c: "#d9d3a0" }, { zone: 2, k: [-7, 15.6, -3.2, 20.6], c: "#e2c795" }, { zone: 3, k: [1.2, 15.8, 7, 20.2], c: "#a9c983" }, { k: [-7, 21.4, -.4, 24.5], c: "#c9d59b" }, { k: [.8, 21.2, 7, 24.5], c: "#a9c983" }],
    agac: [[-6.2, 4.95, 0], [-1.35, 5.1, 0], [-1.1, -9.9, 9], [-6.2, -9.9, 9], [-1.75, -5.7, 2], [1.25, .7, 1], [6.1, .3, 1], [-5.9, -.35, 9], [-1.25, -.2, 9], [1.7, 5.4, 3], [2.3, 10.7, 9], [4.2, 10.9, 9], [-3.4, 10.9, 9], [-5.5, 10.6, 9], [1.95, 17.0, 3], [6.1, 17.2, 3], [6.2, 19.2, 3], [-1.6, 22.4, 9], [-3.7, 22.7, 9], [-5.8, 22.3, 9], [1.5, 22.2, 9], [3.6, 22.6, 9], [5.7, 22.1, 9]],
    rota: [[-1.75, 9.15], [.5, 9.22], [.1, 3], [-.4, -4], [-.72, -7.65], [-3.75, -7.72]] };
}
// Şehrin ortası: saat kuleli taş meydan, çevresinde uzun binalar. Yaya sokakları taş döşeli, cadde meydanın doğusundan geçer
function meydan() {
  const cadde = { ad: "Cumhuriyet Caddesi", en: 1.75, n: [[1.2, -14], [1.35, -8.5], [3.85, -1.8], [4.0, 4], [3.85, 9.6], [1.9, 14], [.9, 18], [.6, 26]], yazi: [3, .3], serit: true }, s0 = { ad: "Postane Sokak", en: 1.35, n: [[-14, -7.9], [14, -7.3]], yazi: [0, .36] }, s1 = { ad: "Belediye Yolu", en: 1.35, n: [[-14, -1.5], [14, -1.2]], yazi: [0, .5], tur: "tas" }, s2 = { ad: "Çarşı Sokak", en: 1.35, n: [[-14, 9.9], [14, 9.4]], yazi: [0, .36], tur: "tas" }, s3 = { ad: "Terziler Sokak", en: 1.35, n: [[-14, 15.3], [14, 15.7]], yazi: [0, .36] }, s4 = { ad: "Kestane Sokak", en: 1.35, n: [[-14, 21.1], [14, 20.6]], yazi: [0, .64] };
  const bina = [ozel(s0, -4.35, "banka", 2.9, 1.7), ev(s0, -1.7, 1.95, 9, { kat: 5, renk: "#d9cbb8", cati: "duz", tohum: 4 }), ozel(s0, 4.0, "dolap", 2.2, 1.5, { sinif: "magaza" }), ev(s0, 5.75, 1.1, 9, { kat: 5, renk: "#cbd3d9", cati: "duz", tohum: 44 }),
    yapi(s1, -4.6, "belediye", "belediye", 3.2, 1.8, 3), dk(s1, -.62, 1.95, 2, "lokanta", { der: 1.5, hep: true }),
    { tip: "saatkulesi", ozel: "saatci", x: -2.0, z: 3.7, en: 1.3, der: 1.3, zone: 0 }, { tip: "havuz", x: -4.75, z: 5.9, en: 2.1, der: 1.6, zone: 0, alcak: true, dolu: true }, { tip: "cicekci", ozel: "cicekci", x: .8, z: 6.85, en: 1.5, der: 1.0, zone: 1, alcak: true, dolu: true }, { tip: "bufe", ozel: "bufe", x: -5.15, z: 1.75, en: 1.4, der: 1.0, zone: 9 },
    dk(s3, -.75, 2.1, 4, "terzi"), dk(s3, -4.45, 2.25, 9, "kahve"), dk(s3, 5.2, 1.95, 9, "berber"),
    dk(s4, -1.75, 2.1, 9, "ev", { kat: 4, renk: "#e6dac2", kepenk: "#4f7f74", tohum: 37 }), ozel(s4, -4.4, "dukkan", 2.25), ozel(s4, 3.5, "salon"), ev(s4, 5.5, 1.35, 4, { kat: 4, renk: "#c3cdb8", cati: "duz", tohum: 47 })];
  return { kod: "meydan", ad: "MEYDAN", yollar: [cadde, s0, s1, s2, s3, s4], bina, cerceve: [-5.95, -11.2, 5.95, 21.9], meydan: { k: [-6.45, -.2, 2.5, 8.45], merkez: [-2.0, 3.7], zone: 0 },
    yer: yerler(bina, { atm0: [-.6, 4.0, 0], atm1: [-.75, 6.85, 0], atm2: atm(s1, 1.05), atm3: atm(s1, -2.32), atm4: atm(s3, -2.5), pano: [1.35, 2.0, 0], otobus: [4.38, 2.6, 0] }), gizli: [{ ad: "gizli-meydan-0", x: -5.9, z: 7.75, ne: "guvercin" }, { ad: "gizli-meydan-1", x: 5.9, z: 4.4, ne: "cuzdan" }],
    alan: [{ k: [-7, -13, 1, -7.9], c: "#d6cfc0" }, { k: [1.4, -13, 7, -7.6], c: "#d3cbd6" }, { zone: 3, k: [-7, -7.2, -1.72, -1.6], c: "#cfd4c4" }, { zone: 2, k: [-1.72, -7.2, 3.4, -1.5], c: "#e2cda2" }, { zone: 2, k: [2.2, -6.9, 7, -1.4], c: "#b9cf96" }, { zone: 0, k: [4.4, -.4, 7, 8.7], c: "#b9cf96" }, { zone: 4, k: [-3.1, 10.3, 2.6, 15.2], c: "#d3c6da" }, { k: [-7, 10.3, -3.1, 15.2], c: "#dfc9ab" }, { k: [2.4, 10, 7, 15.5], c: "#c9ced6" }, { k: [-7, 15.8, .8, 20.8], c: "#dcd3b4" }, { k: [1, 16, 4.75, 20.6], c: "#d6c6dc" }, { zone: 4, k: [4.75, 16, 7, 20.6], c: "#d3c6da" }, { k: [-7, 21.6, .5, 24.5], c: "#b9cf96" }, { k: [.9, 21.4, 7, 24.5], c: "#b9cf96" }],
    agac: [[5.5, -4.5, 2], [4.35, -5.75, 2], [5.6, -6.1, 2], [5.75, -2.8, 2], [-6.15, 3.6, 0], [2.05, 4.6, 0], [-3.3, 7.6, 0], [2.0, .55, 0], [-3.2, .9, 0], [6.1, .6, 0], [6.2, 6.6, 0], [-6.25, -9.6, 9], [-6.2, 13.2, 9], [6.2, 17.6, 4], [-1.5, 22.5, 9], [-3.6, 22.8, 9], [-5.7, 22.4, 9], [2.2, 22.4, 9], [4.2, 22.7, 9], [6.0, 22.3, 9]],
    patika: [[[-6.2, .35], [2.2, .35]], [[-3.25, .4], [-3.25, 8.2]], [[1.95, .9], [1.95, 8.2]]],
    rota: [[-.6, 4.9], [.75, 4.9], [.75, -1.35], [3.7, -1.25], [3.85, -1.8], [1.6, -7.6], [-4.35, -7.7]] };
}
function sahil() {
  const kordon = { ad: "Kordon Boyu", en: 1.6, n: [[1.75, -14], [1.25, -6], [.7, 1], [1.05, 7], [1.9, 14], [1.5, 20], [1.0, 26]], yazi: [2, .5], serit: true }, s0 = { ad: "Fener Sokak", en: 1.35, n: [[-14, -7.5], [1.3, -7.0]], yazi: [0, .78] }, s1 = { ad: "Mercan Sokak", en: 1.35, n: [[-14, -1.6], [.9, -2.2]], yazi: [0, .8] }, s2 = { ad: "Balık Pazarı", en: 1.35, n: [[-14, 3.3], [.85, 3.9]], yazi: [0, .8] }, s3 = { ad: "Çay Sokak", en: 1.35, n: [[-14, 9.6], [1.3, 9.2]], yazi: [0, .8] }, s4 = { ad: "Yosun Sokak", en: 1.35, n: [[-14, 15.4], [1.85, 14.9]], yazi: [0, .65] }, s5 = { ad: "Martı Sokak", en: 1.35, n: [[-14, 21.1], [1.4, 20.5]], yazi: [0, .65] };
  const bina = [ozel(s0, -4.2, "banka", 2.9, 1.7), ev(s0, -1.4, 2.1, 4, { kat: 3, renk: "#f6f0e4", kepenk: "#3f7f9c", tohum: 4 }),
    ozel(s1, -4.75, "salon"), dk(s1, -2.35, 2.05, 3, "dondurma", { der: 1.45 }),
    ozel(s2, -4.95, "dolap", 2.15, 1.5, { sinif: "magaza" }), ozel(s2, -2.55, "dukkan", 2.25), ev(s2, -.98, 0.82, 1, { kat: 2, renk: "#f6efe0", kepenk: "#4f8fa8", tohum: 31 }),
    ev(s3, -5.55, 2.0, 1, { kat: 3, renk: "#f0e2bc", kepenk: "#4f8fa8", cati: "duz", tohum: 14 }), dk(s3, -3.3, 2.1, 1, "cayci", { der: 1.45 }),
    { tip: "iskele", ozel: "iskele", x: 5.35, z: 6.6, en: 2.7, der: 1.2, zone: 0, alcak: true, kapi: [3.72, 6.4], kisi: [3.5, 5.35] }, { tip: "balikci", ozel: "balikci", hep: true, x: 3.95, z: 1.35, en: .95, der: 1.3, zone: 2, alcak: true, dolu: true, kapi: [3.25, 2.35] }, { tip: "plaj", ozel: "plaj", x: 4.1, z: -7.85, en: 2.2, der: 3.0, zone: 4, alcak: true, kapi: [3.2, -6.15] },
    dk(s4, -.85, 2.15, 9, "ev", { kat: 3, renk: "#fbf6ea", pervaz: "#5f93ad", kepenk: "#3f7f9c", tohum: 61 }), ev(s4, -3.15, 2.0, 1, { kat: 2, renk: "#f0d6b8", kepenk: "#4f8fa8", tohum: 66 }), ev(s4, -5.25, 1.75, 1, { kat: 3, renk: "#d3e0dc", cati: "duz", tohum: 70 }),
    ev(s5, -1.0, 1.95, 3, { kat: 3, renk: "#f1e3cc", kepenk: "#b8748a", tohum: 74 }), ev(s5, -3.2, 2.05, 3, { kat: 2, renk: "#cadde0", tohum: 78 }), ev(s5, -5.3, 1.75, 3, { kat: 3, renk: "#eecfc8", cati: "duz", tohum: 83 }), { tip: "fener", x: 3.95, z: 18.3, en: .95, der: .95, zone: 0 }];
  return { kod: "sahil", ad: "SAHİL", yollar: [kordon, s0, s1, s2, s3, s4, s5], bina, cerceve: [-5.95, -11.2, 5.95, 21.9], deniz: [[4.9, -13], [4.95, -9], [4.45, -5.5], [4.0, -2], [3.75, 1], [3.95, 5], [4.3, 8], [5.1, 13], [5.0, 18], [4.4, 25]],
    yer: yerler(bina, { atm0: [2.95, 6.2, 0], atm1: atm(s3, -1.05), atm2: [2.75, .75, 0], atm3: atm(s1, -.55), atm4: [3.15, -5.2, 0], pano: [2.75, -2.25, 0], otobus: [1.2, 3.5, -.04] }), gizli: [{ ad: "gizli-sahil-0", x: 4.45, z: 13.3, ne: "sise" }, { ad: "gizli-sahil-1", x: 3.55, z: 21.1, ne: "kumkale" }],
    alan: [{ zone: 1, k: [-7, 4.3, .2, 9.1], c: "#e6d7a4" }, { zone: 3, k: [-3.45, -6.8, .4, -2.4], c: "#f0cfc0" }, { zone: 4, k: [-2.6, -13, .7, -7.6], c: "#e3dcae" }, { k: [-7, -13, -2.6, -7.8], c: "#d8cfa6" }, { k: [-7, -6.8, -3.45, -2.2], c: "#d6c6dc" }, { k: [-7, -1.2, 0, 3.1], c: "#e6cba0" }, { zone: 1, k: [-7, 10, -2.05, 14.8], c: "#e6d7a4" }, { k: [-2.05, 10, 1, 14.8], c: "#cfe0d6" }, { zone: 3, k: [-7, 15.9, .9, 20.6], c: "#f0cfc0" }, { k: [-7, 21.5, .8, 24.5], c: "#cfd8a8" }],
    kum: [{ zone: 0, z: [3.4, 24.2] }, { zone: 2, z: [-1.5, 3.4] }, { zone: 4, z: [-13, -1.5] }],
    palmiye: [[2.25, 8.6, 0], [2.0, 4.6, 0], [2.1, -.9, 2], [2.45, -7.4, 4], [3.0, -10.4, 4], [-.1, -9.9, 4], [-6.2, -.4, 9], [-6.2, -9.9, 9], [-1.4, 10.6, 1], [-4.2, 10.8, 1], [3.45, 11.4, 0], [3.4, 15.4, 0], [2.85, 20.3, 0], [2.7, 23.0, 0], [-1.3, 22.5, 9], [-3.6, 22.8, 9], [-5.8, 22.4, 9]],
    rota: [[1.88, 7.4], [1.2, 7.4], [1.05, 7], [.7, 1], [1.25, -6], [1.3, -7.0], [-4.2, -7.18]] };
}
function havalimani() {
  const yol = { ad: "Havalimanı Yolu", en: 1.75, n: [[.05, -4.1], [-.1, 4], [.35, 14], [.1, 20], [.3, 26]], yazi: [0, .55], serit: true }, s0 = { ad: "Gidiş Yolu", en: 1.35, n: [[-14, -4.5], [14, -3.9]], yazi: [0, .36], serit: true }, s1 = { ad: "Bavul Sokak", en: 1.35, n: [[-14, 2.2], [14, 1.7]], yazi: [0, .355] }, s2 = { ad: "Taksi Yolu", en: 1.35, n: [[-14, 7.7], [14, 8.1]], yazi: [0, .355] }, s3 = { ad: "Pilot Sokak", en: 1.35, n: [[-14, 13.8], [14, 14.2]], yazi: [0, .64] }, s4 = { ad: "Hangar Yolu", en: 1.35, n: [[-14, 20.6], [14, 20.2]], yazi: [0, .64] };
  const bina = [{ tip: "terminal", ozel: "ichat", ...kuzey(s0, -3.8, 1.8), en: 3.7, der: 1.8, zone: 0, o: { ad: "İÇ HATLAR", renk: "#2f7d8f" } }, { tip: "terminal", ozel: "dishat", ...kuzey(s0, 4.2, 1.8), en: 3.3, der: 1.8, zone: 4, o: { ad: "DIŞ HATLAR", renk: "#c4473a" } }, { tip: "kule", x: .15, z: -7.95, en: 1.2, der: 1.2, zone: 4 },
    ozel(s1, -4.15, "banka", 2.9, 1.7), ozel(s1, 2.45, "salon"), dk(s1, 4.95, 2.1, 9, "bufe", { der: 1.45 }),
    ozel(s2, -2.6, "dukkan", 2.25), ozel(s2, -5.0, "dolap", 2.15, 1.5, { sinif: "butik" }), { tip: "taksiler", ozel: "taksici", x: 4.75, z: 5.85, en: 2.9, der: 2.0, zone: 1, alcak: true, dolu: true }, { tip: "otopark", ozel: "otopark", x: 4.75, z: 10.4, en: 3.1, der: 2.1, zone: 2, alcak: true, dolu: true },
    dk(s3, -2.7, 2.6, 3, "otel", { der: 1.6, hep: true }),
    yapi(s4, -3.75, "hangar", null, 3.8, 2.0, 4), yapi(s4, 3.1, "kargo", null, 2.5, 1.6, 2), ev(s4, 5.45, 1.5, 3, { kat: 3, renk: "#d3dade", cati: "duz", tohum: 88 })];
  return { kod: "hava", ad: "HAVALİMANI", yollar: [yol, s0, s1, s2, s3, s4], bina, cerceve: [-5.95, -11.4, 5.95, 21.9], pist: { n: [[-14, -11.6], [14, -9.9]], en: 1.9 },
    yer: yerler(bina, { atm0: atm(s0, -1.15), atm1: atm(s2, 2.3), atm2: [2.35, 10.45, 0], atm3: atm(s3, -4.95), atm4: atm(s0, 1.75), pano: [-2.0, -2.6, 0], otobus: [.35, 4.9, -.03] }), zirhli: [-5.1, 1.62, 0], gizli: [{ ad: "gizli-hava-0", x: 1.75, z: 12.35, ne: "bavul" }, { ad: "gizli-hava-1", x: -6.0, z: 17.0, ne: "kagitucak" }],
    alan: [{ zone: 0, k: [-7, -9.2, -.45, -5], c: "#cfd8d6" }, { zone: 4, k: [-.45, -9.0, 7, -4.8], c: "#d9d2cc" }, { k: [-2.65, -3.6, -.9, 1.6], c: "#d5d9c0" }, { k: [3.7, -3.4, 7, 1.4], c: "#e8d3b0" }, { zone: 1, k: [.9, 2.7, 7, 7.3], c: "#e8dba6" }, { zone: 2, k: [1.2, 8.8, 7, 13.4], c: "#c3c8c9" }, { k: [-7, -3.7, -2.65, 1.7], c: "#d8cfa6" }, { k: [.9, -3.4, 3.7, 1.4], c: "#d6c6dc" }, { k: [-7, 2.9, -.9, 7.1], c: "#e6cba0" }, { zone: 3, k: [-7, 8.5, -.6, 13.4], c: "#d5d9c0" }, { zone: 4, k: [-7, 14.7, -.7, 20], c: "#cfd0cc" }, { zone: 2, k: [1, 14.9, 4.55, 19.8], c: "#c3c8c9" }, { zone: 3, k: [4.55, 14.9, 7, 19.8], c: "#d5d9c0" }, { k: [-7, 21.1, -.4, 24.5], c: "#bcd09a" }, { k: [.9, 20.9, 7, 24.5], c: "#bcd09a" }],
    agac: [[-1.35, 3.6, 9], [-6.2, 3.5, 9], [1.35, 3.5, 1], [-1.6, .3, 9], [1.3, -2.6, 9], [6.2, -2.7, 9], [-6.1, 10.2, 3], [6.1, 12.4, 2], [-1.5, 15.7, 4], [-5.9, 15.6, 4], [1.9, 16.1, 2], [6.1, 16.0, 3], [-1.6, 22.5, 9], [-4.0, 22.8, 9], [-6.0, 22.4, 9], [1.9, 22.4, 9], [4.0, 22.7, 9], [6.0, 22.3, 9]],
    rota: [[-1.15, -4.25], [.04, -4.2], [-.05, 1.95], [-4.15, 2.03]] };
}
// Adamın memleketi: toprak yollar, tarlalar, iki katlı taş ve kerpiç evler. Yayla Yolu yokuş yukarı kâğıdın köşesine çıkar
function koy() {
  const T = { tur: "toprak" }, yol = { ad: "Köy Yolu", en: 1.6, n: [[-1.9, -14], [-1.2, -9], [.5, -3], [.2, 3], [-.3, 9], [.1, 15], [1.3, 20], [1.0, 26]], yazi: [2, .22], ...T }, s0 = { ad: "Yayla Yolu", en: 1.25, n: [[-14, -5.5], [-1, -6.8], [14, -9.6]], yazi: [1, .33], ...T }, s1 = { ad: "Değirmen Yolu", en: 1.25, n: [[-14, -.6], [.4, -1.0], [14, -.4]], yazi: [0, .72], ...T }, s2 = { ad: "Kahve Önü", en: 1.25, n: [[-14, 5.0], [14, 5.6]], yazi: [0, .37], ...T }, s3 = { ad: "Harman Yolu", en: 1.25, n: [[-14, 12.0], [-.4, 11.6], [14, 12.4]], yazi: [1, .28], ...T }, s4 = { ad: "Köşk Yolu", en: 1.25, n: [[-14, 19.6], [14, 19.0]], yazi: [0, .37], ...T };
  const kv = (y, x, tip, ad, en, zone, o = {}, der = 1.5) => yapi(y, x, tip, ad, en, der, zone, { o, koy: true });
  const bina = [ozel(s0, -4.15, "banka", 2.9, 1.7), kv(s0, 3.85, "yayla", "yayla", 2.5, 4), kv(s1, -5.2, "degirmen", "degirmen", 1.7, 1, {}, 1.7), ozel(s1, 3.0, "salon", 2.2, 1.5, { koy: true }), ozel(s1, 5.25, "dukkan", 2.0, 1.5, { koy: true }),
    kv(s2, -4.35, "kahve", "kahve", 2.6, 9, {}, 1.8), { tip: "cesme", x: -2.1, z: 3.4, en: 1.0, der: .7, zone: 0, alcak: true, dolu: true }, kv(s2, 4.2, "muhtar", "muhtar", 2.25, 0),
    kv(s3, -4.6, "saglik", "saglik", 2.4, 2), kv(s3, 3.55, "kooperatif", "kooperatif", 2.6, 3, {}, 1.6), yapi(s4, -4.4, "kosk", "ev", 3.0, 1.8, 9), ozel(s4, -1.87, "dolap", 1.9, 1.5, { koy: true, sinif: "tezgah" }),
    kv(s3, -6.15 + 11.9, "kumes", null, 1.0, 3, {}, 1.0), kv(s1, -1.95, "kuyu", null, .9, 1, {}, .9), { tip: "koyevi", x: 5.35, z: 22.4, en: 1.9, der: 1.4, zone: 2, koy: true, o: { duvar: "#e6c9a0", mal: "yok", tohum: 9 } }, { tip: "koyevi", x: -5.2, z: 22.5, en: 1.9, der: 1.4, zone: 3, koy: true, o: { duvar: "#ead7ae", mal: "yok", tohum: 13 } }];
  return { kod: "koy", ad: "KÖY", yollar: [yol, s0, s1, s2, s3, s4], bina, cerceve: [-5.95, -11.4, 5.95, 21.9], koy: true, zemin: "#d0dba0",
    yer: yerler(bina, { atm0: atm(s2, 2.35), atm1: atm(s1, -3.62), atm2: atm(s3, -2.72), atm3: atm(s3, 1.52), atm4: atm(s0, 1.85), pano: [1.75, 6.95, 0], otobus: [.24, 7.6, 0] }), gizli: [{ ad: "gizli-koy-0", x: 3.6, z: 15.9, ne: "korkuluk" }, { ad: "gizli-koy-1", x: -6.0, z: 8.0, ne: "ucurtma" }],
    alan: [{ k: [-7, -13, -1, -6.2], c: "#aecb80" }, { zone: 4, k: [-1, -13, 7, -7.4], c: "#a9c67e" }, { zone: 1, k: [-7, -5.4, 0, -1], c: "#b0cb7c" }, { k: [.8, -7, 7, -1], c: "#c2d088" }, { zone: 0, k: [-7, -.2, 7, 5.2], c: "#b2cd82" }, { zone: 2, k: [-7, 5.8, -.4, 11.9], c: "#a9c97c" }, { zone: 3, k: [0, 6, 7, 12], c: "#b1c878" }, { k: [-7, 12.2, .6, 19.3], c: "#a3c374" }, { zone: 3, k: [.6, 12.5, 7, 19.1], c: "#b1c878" }, { k: [-7, 19.8, 1, 24.5], c: "#b0cc80" }, { zone: 2, k: [1.4, 19.6, 7, 24.5], c: "#a9c97c" }],
    tarla: [{ zone: 3, k: [2.55, 13.75, 6.35, 17.6], tur: "aycicegi" }, { zone: 1, k: [-3.0, -5.1, -.75, -3.15], tur: "marul" }, { k: [-3.9, 20.75, -.35, 23.35], tur: "bugday" }, { zone: 2, k: [1.95, 20.4, 4.15, 23.3], tur: "marul" }, { zone: 2, k: [-6.35, 13.1, -2.0, 14.6], tur: "bugday" }, { zone: 4, k: [.35, -12.1, 2.5, -10.35], tur: "marul" }],
    cam: [[5.8, -11.6, 4], [6.25, -10.6, 4], [5.2, -12.1, 4], [-6.1, -8.6, 9], [-6.2, -10.4, 9], [-2.6, -11.4, 9]], agac: [[-6.0, 8.0, 2], [-2.6, 7.6, 2], [6.1, 3.0, 0], [1.5, 1.2, 0], [-1.6, .9, 0], [-6.1, 1.6, 0], [6.1, 7.8, 3], [-1.6, 14.9, 9], [-.9, 21.0, 9], [6.2, 20.3, 2]],
    rota: [[2.35, 4.75], [2.35, 5.3], [.0, 5.3], [.2, 3], [.5, -3], [-.55, -6.7], [-4.15, -6.45]] };
}
export const KROKI = [mahalle(), meydan(), sahil(), havalimani(), koy()];

// Yolun iki kaldırımı: insanlar bu izlerden yürür. Kâğıdın kenarında biter
const kirp = n => { const o = []; for (let i = 1; i < n.length; i++) { const [a, b] = n[i - 1], [c, d] = n[i], N = 24; for (let k = i > 1 ? 1 : 0; k <= N; k++) { const x = a + (c - a) * k / N, z = b + (d - b) * k / N; if (Math.abs(x) <= KAGIT.x - .15 && z >= KAGIT.z0 + .15 && z <= KAGIT.z1 - .15) o.push([x, z]); } } return o; };
const izYap = n => { const u = [0]; for (let i = 1; i < n.length; i++) u.push(u[i - 1] + Math.hypot(n[i][0] - n[i - 1][0], n[i][1] - n[i - 1][1])); return { n, u, boy: u.at(-1) }; };
const kaydir = (n, d) => n.map(([x, z], i) => { const a = n[Math.max(0, i - 1)], b = n[Math.min(n.length - 1, i + 1)], ux = b[0] - a[0], uz = b[1] - a[1], l = Math.hypot(ux, uz) || 1; return [x - uz / l * d, z + ux / l * d]; });
export const yolIzleri = B => [...B.yollar.flatMap(y => [-1, 1].map(s => izYap(kirp(kaydir(y.n, s * (y.en / 2 + KALDIRIM * .45)))))), ...(B.patika ?? []).map(izYap)];
export const seritler = B => B._serit ??= B.yollar.map(y => [-1, 1].map(s => izYap(kirp(kaydir(y.n, s * y.en * .25)))));
// Şeritte park eden araç var mı: varsa oradan araba geçmez
export const seritBos = (iz, engeller) => { for (let u = 0; u <= iz.boy; u += .1) { const [x, z] = noktaAl(iz, u); if (engeller.some(([a, b, en, der]) => Math.abs(x - a) < en / 2 + .3 && Math.abs(z - b) < der / 2 + .3)) return false; } return true; };
// Arabaların geçtiği şeritler: ana yol; iki ucu da kâğıdın kenarına çıkan yollar, park eden aracın durduğu yön hariç. [iz, yon]
const kenarda = ([x, z]) => Math.abs(x) > KAGIT.x - .7 || z < KAGIT.z0 + .7 || z > KAGIT.z1 - .7;
export const acikSeritler = (B, engeller) => seritler(B).slice(0, 1).filter(([a]) => kenarda(a.n[0]) && kenarda(a.n.at(-1))).flatMap(([a, b]) => [[b, 1], [a, -1]]).filter(([iz]) => seritBos(iz, engeller));
// Yürüyen adam birine değecekse öbürü yana çekilir. yon: adamın gittiği yön
export function kenaraCekil(adam, k, [mx, mz], EN = .34) { const dx = k.x - adam.x, dz = k.z - adam.z, d = Math.hypot(dx, dz); if (d >= EN) return false; const yan = dx * mz - dz * mx >= 0 ? 1 : -1, ox = d > 1e-4 ? dx / d : 0, oz = d > 1e-4 ? dz / d : 0; let nx = ox * .55 + mz * yan, nz = oz * .55 - mx * yan; const n = Math.hypot(nx, nz) || 1; k.x += nx / n * (EN - d) * 1.1; k.z += nz / n * (EN - d) * 1.1; return true; }
// Kaldırımda herkes kendi sağından yürür: karşılaşanlar birbirine değmez. Üçüncü değer bakılan yön
export function yayaYeri(iz, u, yon) { const [x, z, a] = noktaAl(iz, u), aci = yon > 0 ? a : a + Math.PI; return [x - Math.cos(aci) * .14, z + Math.sin(aci) * .14, aci]; }
// Yoldaki araba: adam çarpınca yüzeyinde kayar, gitmek istediği yana doğru çevresinden dolanır
export const ARABA = [.52, 1.06]; const ARABA_PAY = .14;
const arabaya = (x, z, A, aci) => { const s = Math.sin(aci), c = Math.cos(aci), dx = x - A.x, dz = z - A.z; return [dx * s + dz * c, dx * c - dz * s]; };
export const arabaUstunde = ([x, z], A, aci) => { const [al, ac] = arabaya(x, z, A, aci); return Math.abs(al) < ARABA[1] / 2 + ARABA_PAY && Math.abs(ac) < ARABA[0] / 2 + ARABA_PAY; };
export function arabadanSiyir(p, A, aci, [mx, mz], adim, [en, boy] = ARABA, pay = ARABA_PAY) {
  let [al, ac] = arabaya(p.x, p.z, A, aci); const L = boy / 2 + pay, W = en / 2 + pay; if (Math.abs(al) >= L || Math.abs(ac) >= W) return false;
  const s = Math.sin(aci), c = Math.cos(aci), ileri = mx * s + mz * c, yana = mx * c - mz * s, kay = (yuz, istek, yer) => { if (p.siyir?.A !== A || p.siyir.yuz !== yuz) p.siyir = { A, yuz, yan: Math.sign(Math.abs(istek) > .25 ? istek : yer || 1) }; return p.siyir.yan * adim; }; // seçtiği yandan vazgeçmez, yoksa önünde gidip gelir
  if (L - Math.abs(al) < W - Math.abs(ac)) { al = Math.sign(al || 1) * L; ac += kay(0, yana, ac); } else { ac = Math.sign(ac || 1) * W; al += kay(1, ileri, al); }
  p.x = A.x + al * s + ac * c; p.z = A.z + al * c - ac * s; return true;
}
// Adam yürüyorsa onun yönüne, duruyorsa gelenin yönüne göre yana çekilinir
export const kenarYonu = (adamYon, yuruyor, gelenYon) => yuruyor ? adamYon : gelenYon;
export function noktaAl(iz, u) { u = Math.max(0, Math.min(iz.boy, u)); let i = 1; while (i < iz.u.length - 1 && iz.u[i] < u) i++; const k = (u - iz.u[i - 1]) / (iz.u[i] - iz.u[i - 1] || 1), [a, b] = iz.n[i - 1], [c, d] = iz.n[i]; return [a + (c - a) * k, b + (d - b) * k, Math.atan2(c - a, d - b)]; }

// ---- Dolaşma: bastığın yere binaların arasından giden yol
export const dolular = B => B._dolu ??= [...B.bina.filter(b => !b.alcak || b.dolu).map(({ x, z, en, der }) => ({ x, z, en, der })), ...Object.entries(B.yer).filter(([ad]) => ad.startsWith("atm")).map(([, [x, z]]) => ({ x, z, en: 1.15, der: .95 }))];
const denizX = (B, z) => { if (!B.deniz) return 99; const n = B.deniz; let i = n.findIndex(p => p[1] >= z); i = i < 1 ? (i ? n.length - 1 : 1) : i; const [a, b] = n[i - 1], [c, d] = n[i]; return a + (c - a) * (z - b) / (d - b); };
export const konum = (B, ad) => { const g = B.yer[ad] ? null : B.gizli.find(g => g.ad === ad); return B.yer[ad] ?? (g ? [g.x, g.z, 0] : null); };
export const kapiOnu = (B, ad) => { const [x, z, ry] = konum(B, ad), b = B.bina.find(b => b.ozel === ad); if (b?.kapi) return [...b.kapi]; if (ad === "otobus") return [x + .7, z + .4]; const u = (b ? b.der / 2 : ad === "pano" ? .1 : ad.startsWith("gizli") ? .08 : .48) + .34, k = b?.kapiX ?? 0; return [x + Math.sin(ry) * u + Math.cos(ry) * k, z + Math.cos(ry) * u - Math.sin(ry) * k]; };
// Otobüs durağa yol boyunca gelir: gel birim geride, hep kendi şeridinde
export const otobusYeri = (B, gel = 0) => { const [ox, oz] = B.yer.otobus, y = B.yollar[0], z = oz + gel, x = X => ox + yolX(y, X) - yolX(y, oz); return [x(z), z, gel < .02 ? B.yer.otobus[2] : Math.atan2(x(z + .3) - x(z - .3), .6)]; };
// Sokak lambaları: kaldırımın dış kenarına, kapıların, kuyrukların ve kavşakların uzağına dizilir
const LAMBA_ARA = 4.4;
export function lambalar(B) {
  if (B._lamba) return B._lamba; const L = [], kapilar = Object.keys(B.yer).map(ad => kapiOnu(B, ad)), kuyruk = Object.entries(B.yer).filter(([ad]) => ad.startsWith("atm")).map(([, [x, z]]) => [x, z + .8]);
  const uygun = (x, z) => Math.abs(x) < KAGIT.x - .4 && z > KAGIT.z0 + .5 && z < KAGIT.z1 - .5 && !pistte(B, x, z) && x < denizX(B, z) - .3 && B.yollar.every(y => yolaUzak(y, x, z) > y.en / 2 + .4) && kapilar.every(([a, b]) => Math.hypot(a - x, b - z) > .62) && kuyruk.every(([a, b]) => Math.abs(b - z) > .5 || Math.abs(a - x) > 1.5) && !dolular(B).some(d => Math.abs(x - d.x) < d.en / 2 + .08 && Math.abs(z - d.z) < d.der / 2 + .08) && B.gizli.every(g => Math.hypot(g.x - x, g.z - z) > .8) && !B.bina.some(b => b.ozel && Math.abs(x - b.x) < b.en / 2 && z > b.z && z < b.z + b.der / 2 + 1.1) && L.every(([a, b]) => Math.hypot(a - x, b - z) > LAMBA_ARA);
  B.yollar.forEach((y, no) => { for (const yan of no ? [1, -1] : [-1, 1]) { const iz = izYap(kirp(kaydir(y.n, yan * (y.en / 2 + .48)))); for (let u = .5; u < iz.boy; u += .35) { const [x, z] = noktaAl(iz, u); if (uygun(x, z)) L.push([x, z, no ? (x > 0 ? -1 : 1) : (x > yolX(y, z) ? -1 : 1)]); } } }); return B._lamba = L;
}
// Görev veren kişi kapının yanında durur; ağzını kapatmaz, yola çıkmaz
export const KISI_YER = [.24, .24];
export function kisiYeri(B, ad) { const [kx, kz] = kapiOnu(B, ad), b = B.bina.find(b => b.ozel === ad), ry = konum(B, ad)[2], obur = Object.keys(B.yer).filter(a => a !== ad).map(a => kapiOnu(B, a)); if (b?.kisi) return [...b.kisi]; for (const u of [.62, .75, .9, 1.05, 1.2]) for (const yan of [-1, 1]) for (const on of [-.08, .1, .3, -.3]) { const x = kx + Math.cos(ry) * u * yan + Math.sin(ry) * on, z = kz - Math.sin(ry) * u * yan + Math.cos(ry) * on; if (bos(B, x, z, []) && B.yollar.every(y => yolaUzak(y, x, z) > y.en / 2 + .06) && obur.every(([a, c]) => Math.hypot(a - x, c - z) > .55)) return [x, z]; } return null; }
const KARE = .22, EN = Math.floor(KAGIT.x * 2 / KARE), BOY = Math.floor((KAGIT.z1 - KAGIT.z0) / KARE), PAY = .14;
const orta = i => [-KAGIT.x + (i % EN + .5) * KARE, KAGIT.z0 + (Math.floor(i / EN) + .5) * KARE];
// Uçağın pisti: kenarına kadar yürünür, üstüne ve arkasına geçilmez
const pistZ = (B, x) => { const [[a, b], [c, d]] = B.pist.n; return b + (d - b) * (x - a) / (c - a); };
export const pistte = (B, x, z) => !!B.pist && z < pistZ(B, x) + PIST_PAY;
const bos = (B, x, z, engeller) => !pistte(B, x, z) && !engeller.some(([a, b, en, der]) => Math.abs(x - a) < en / 2 + PAY && Math.abs(z - b) < der / 2 + PAY) && Math.abs(x) < KAGIT.x - .3 && z > KAGIT.z0 + .3 && z < KAGIT.z1 - .3 && x < denizX(B, z) - .2 && !dolular(B).some(d => Math.abs(x - d.x) < d.en / 2 + PAY && Math.abs(z - d.z) < d.der / 2 + PAY) && !lambalar(B).some(([a, b]) => Math.abs(x - a) < .05 + PAY && Math.abs(z - b) < .05 + PAY);
const izgara = (B, engeller) => (B._izgara ??= {})[engeller.join("/")] ??= Uint8Array.from({ length: EN * BOY }, (_, i) => +bos(B, ...orta(i), engeller));
const enYakin = (g, x, z) => { let en = -1, uz = 1e9; for (let i = 0; i < g.length; i++) if (g[i]) { const [a, b] = orta(i), u = (a - x) ** 2 + (b - z) ** 2; if (u < uz) { uz = u; en = i; } } return en; };
const acikMi = (B, [a, b], [c, d], engeller) => { const n = Math.ceil(Math.hypot(c - a, d - b) / .08); for (let i = 1; i < n; i++) if (!bos(B, a + (c - a) * i / n, b + (d - b) * i / n, engeller)) return false; return true; };
// engeller: o an park etmiş araçlar, [x, z, en, der]
export function yurumeYolu(B, bas, son, engeller = []) {
  const g = izgara(B, engeller), s = enYakin(g, ...bas), h = enYakin(g, ...son), [hx, hz] = orta(h), G = new Float32Array(g.length).fill(1e9), once = new Int32Array(g.length).fill(-1), kova = [[s, 0]]; G[s] = 0;
  const tahmin = i => { const [x, z] = orta(i); return Math.hypot(x - hx, z - hz) / KARE; };
  while (kova.length) { let e = 0; for (let i = 1; i < kova.length; i++) if (kova[i][1] < kova[e][1]) e = i; const [i] = kova.splice(e, 1)[0]; if (i === h) break; const cx = i % EN, cz = Math.floor(i / EN);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const x = cx + a, z = cz + b, j = z * EN + x; if (!a && !b || x < 0 || z < 0 || x >= EN || z >= BOY || !g[j] || a && b && (!g[cz * EN + x] || !g[z * EN + cx])) continue; const y = G[i] + (a && b ? 1.414 : 1); if (y < G[j] - 1e-4) { G[j] = y; once[j] = i; kova.push([j, y + tahmin(j)]); } } }
  const iz = []; for (let i = h; i >= 0; i = once[i]) iz.push(orta(i)); iz.reverse(); if (bos(B, ...son, engeller)) iz[iz.length - 1] = [...son];
  // Kare kare gitmesin: görebildiği en uzak köşeye düz yürür
  const yol = []; let p = bas, i = 0; while (i < iz.length - 1) { let j = iz.length - 1; while (j > i + 1 && !acikMi(B, p, iz[j], engeller)) j--; yol.push(p = iz[j]); i = j; } if (!yol.length) yol.push(iz.at(-1)); return yol;
}
