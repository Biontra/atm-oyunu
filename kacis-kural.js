// Kaçış: veznedar dar sokakta koşar, üç iz var. Çizim bilmez. Uzunluklar metre, z yol boyunca ileri, iz 0 sol 1 orta 2 sağ
const rnd = o => { o.tohum = (o.tohum + 0x6d2b79f5) | 0; let t = Math.imul(o.tohum ^ (o.tohum >>> 15), 1 | o.tohum); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, sec = (o, l) => l[Math.floor(rnd(o) * l.length)], kis = (x, a, b) => Math.max(a, Math.min(b, x));
export const EN_ZOR = 8, CARPMA = 3, IZ_SURE = .15, ZIP_BOY = 1.2; // üçüncü çarpmada yakalanır; bir ize geçiş saniyesi; zıplamanın tepesi
const SERSEM = 1, SURE = [46, 74]; // çarpınca yavaşlama süresi; koşunun en kısa ve en uzun hâli
// boy: yol boyunca yarı uzunluk. Alçağın üstünden atlanır, yükseğin yanından geçilir
export const ENGEL = { kasa: { tur: "alcak", boy: .36 }, su: { tur: "alcak", boy: .5 }, kedi: { tur: "alcak", boy: .32 }, araba: { tur: "yuksek", boy: .42 }, motor: { tur: "yuksek", boy: .75 }, hali: { tur: "yuksek", boy: .3 }, top: { tur: "alcak", boy: .3 } };
const YUVARLA = .35, TEMPO = .5; // topun yan ize geçme süresi; yolun neresinde tempo değişir
const ALCAK = ["kasa", "su", "kedi"], YUKSEK = ["araba", "motor", "hali"];
// Soldaki sayı kolay uç, sağdaki zor uç. hiz m/sn, aralik iki sıra arası sn, atla: açık izde alçak engel payı, pay: alçak engelin boyunun ne kadarı çarpar, zorla: engelin oyuncunun bulunduğu ize konma payı, koru: çarptıktan sonra affedilen sn, iki: iki iz birden kapanma payı, uc: üç izde birden engel payı, kat: hedefin kaç katı eşya dizilir
const UC = { hiz: [5.9, 9.4], aralik: [2.6, .98], zipla: [.8, .52], atla: [.28, .55], pay: [.55, 1.1], zorla: [.55, 1], koru: [3, .6], yuksek: [.4, .6], iki: [.12, .8], kat: [2, 1.45], dokul: [8, 18], on: [1.35, 1.05], top: [.3, .65] }; // dokul: kovalayan yokken çarpınca dökülen, on: top kaç saniye kala yuvarlanır, top: ikinci yarıda tek engelin top olma payı
export const ayar = seviye => { const p = kis(seviye / EN_ZOR || 0, 0, 1); return Object.assign(Object.fromEntries(Object.entries(UC).map(([k, [a, b]]) => [k, a * (b / a) ** p])), { uc: Math.max(0, p - .45) * .5 }); };

// Veri dışarıdan gelir: eksik, bozuk ya da Türkçe harfli yazılmış olsa da oyun açılır
const sayi = (x, yok, a, b) => (typeof x === "number" || typeof x === "string" && x.trim()) && Number.isFinite(+x) && +x > 0 ? kis(+x, a, b) : yok, sade = x => typeof x === "string" ? x.toLowerCase().replace(/ç/g, "c").replace(/ö/g, "o").replace(/ı/g, "i") : "";
export const TOPLA = ["banknot", "simit", "mektup", "cay"], KOVALAYAN = ["kopek", "hirsiz", "zabita"];
const duzelt = v => { v = v && typeof v === "object" ? v : {}; const t = sade(v.topla), k = sade(v.kovalayan); return { topla: TOPLA.includes(t) ? t : "banknot", kovalayan: KOVALAYAN.includes(k) ? k : null, boy: sayi(v.boy, 420, 120, 1200), hedef: Math.round(sayi(v.hedef, 0, 1, 1e4)), varis: typeof v.varis === "string" && v.varis.trim() ? v.varis.trim().slice(0, 24) : "KAPI", gece: !!v.gece }; };

export function kur(tohum, seviye = 0, veri) {
  const sv = kis(Math.round(+seviye) || 0, 0, EN_ZOR), z = ayar(sv), v = duzelt(veri), o = { tohum: tohum | 0, seviye: sv, z, ...v, ort: v.boy / kis(v.boy / z.hiz, ...SURE), t: 0, yol: 0, hiz: 0, iz: 1, x: 1, zip: -1, tampon: 0, sersem: 0, koru: 0, carpma: 0, puan: 0, n: 0, kediler: 0, dost: false, hedefte: false, evre: "kos", son: 0, bitti: false, engeller: [], esyalar: [], siralar: [], ei: 0, si: 0 };
  yolYap(o); return o;
}
// Yolun o noktasındaki hız: başta sakin, sonda hızlı. Ortalaması yolu istenen sürede bitirir
export const yolHizi = (o, yol) => { const p = kis(yol / o.boy, 0, 1); return o.ort * (.88 + .12 * p + .16 * kis((p - TEMPO) / .06, 0, 1)); }; // ortada tempo bir basamak artar
export const hizi = o => yolHizi(o, o.yol) * (1 - .55 * o.sersem / SERSEM) * Math.min(1, .45 + o.t * .6);
export const yukseklik = o => { if (o.zip < 0) return 0; const u = o.zip / o.z.zipla; return 4 * ZIP_BOY * u * (1 - u); };

function yolYap(o) {
  const { z, boy } = o, parca = []; let yol = yolHizi(o, 0) * 3.4, acik = 1, onceki = 0, son = "", no = 0; const ne = l => son = sec(o, l.filter(x => x !== son));
  for (; yol < boy - yolHizi(o, boy) * 1.8; yol += z.aralik * (.86 + .34 * rnd(o)) * yolHizi(o, yol)) {
    const s = o.siralar.length, u = rnd(o); let kac = u < z.uc ? 3 : u < z.uc + z.iki ? 2 : 1, atla = kac === 3 || rnd(o) < z.atla; if (s < 2) { kac = 1; atla = s === 1; } // ilk iki sıra öğretir: önce yana kaç, sonra zıpla
    const eski = acik; acik = s === 1 ? eski : rnd(o) < .25 ? eski : sec(o, [0, 1, 2].filter(i => i !== eski)); if (s === 0 && acik === 1) acik = rnd(o) < .5 ? 0 : 2;
    const koy = (iz, ad, z) => o.engeller.push({ no: no++, sira: s, iz, z, ne: ad, ...ENGEL[ad] }), zorla = s === 0 || rnd(o) < z.zorla ? 1 : -1, digerleri = [0, 1, 2].filter(i => i !== acik).sort((a, b) => ((b === eski) - (a === eski)) * zorla); if (atla) koy(acik, ne(ALCAK), yol); // eşyaların geçtiği iz açık ya da atlanır kalır
    // ikinci yarıda bazı tek engelli sıralar yuvarlanan top olur: yan izde bekler, yaklaşınca açık ize yuvarlanır; üçüncü iz hep boş kalır
    const yan = [0, 1, 2].filter(i => Math.abs(i - eski) === 1), topMu = kac === 1 && !atla && s > 2 && yol > boy * TEMPO && rnd(o) < z.top;
    if (topMu) { const hedef = eski, bas = sec(o, yan); koy(bas, "top", yol); o.engeller.at(-1).kay = hedef; acik = acik === bas || acik === hedef ? [0, 1, 2].find(i => i !== bas && i !== hedef) : acik; }
    else for (const iz of digerleri.slice(0, kac - (atla ? 1 : 0))) koy(iz, ne(s === 0 || rnd(o) < z.yuksek ? YUKSEK : ALCAK), yol + (rnd(o) - .5) * .5);
    // eşya sırası eski açık izde başlar, yeni açık ize geçer, alçağın üstünden kavis yapar
    const l = [], bas = onceki + (s ? 2.2 : yolHizi(o, 0) * 1.1), donus = bas + (yol - bas) * (.36 + .16 * o.seviye / EN_ZOR), bit = yol - (atla ? 2.4 : -.6), ada = 1.5; for (let q = bas; q < bit; q += ada) if (Math.abs(q - donus) > Math.max(.8, yolHizi(o, yol) * .13 * Math.abs(eski - acik)) || eski === acik) l.push({ iz: q < donus ? eski : acik, z: q, y: .55 });
    if (atla) { const g = yolHizi(o, yol) * z.zipla * .27; l.push({ iz: acik, z: yol - g, y: 1.45 }, { iz: acik, z: yol, y: 1.8 }, { iz: acik, z: yol + g, y: 1.45 }); }
    parca.push(l); o.siralar.push(yol); onceki = yol;
  }
  const son_ = []; for (let q = onceki + 2.5; q < boy - 2; q += 1.5) son_.push({ iz: acik, z: q, y: .55 }); parca.push(son_);
  const bosMu = e => !o.engeller.some(x => (x.iz === e.iz || x.kay === e.iz) && Math.abs(x.z - e.z) < x.boy + (x.tur === "yuksek" ? .5 : .3) && (x.tur === "yuksek" || e.y < 1)), l = parca.map(p => p.filter(bosMu)), gerek = o.kovalayan ? Math.max(Math.ceil(o.hedef * z.kat), l.length * 2.8) : Math.max(Math.ceil(o.hedef * 1.42), o.hedef ? 0 : l.length * 2.8) /* kovalayan yoksa yolda fazlası azdır: döken geri toplayamaz */, kari = l.map(p => [rnd(o), p]).sort((a, b) => a[0] - b[0]);
  for (const [, p] of kari) { if (o.esyalar.length >= gerek) break; o.esyalar.push(...p); }
  o.esyalar.sort((a, b) => a.z - b.z); o.esyalar.forEach((e, i) => { e.no = i; e.alindi = false; }); o.n = o.esyalar.length; o.hedef = Math.max(1, Math.min(o.hedef || Math.round(o.n * .45), Math.floor(o.n / z.kat))); o.engeller.sort((a, b) => a.z - b.z);
}

// Başka ize dokununca oraya geçer, kendi izine dokununca zıplar. Yere inmeden az önce dokunan inince zıplar
export function dokun(o, iz) {
  if (!o || o.bitti || o.evre !== "kos" || ![0, 1, 2].includes(iz)) return []; if (iz !== o.iz) { o.iz = iz; return [{ tur: "iz", iz }]; }
  if (o.zip >= 0) { o.tampon = .2; return []; } o.zip = 0; return [{ tur: "zipla" }];
}
export function ilerle(o, dt) { const ol = []; if (!o || o.bitti || !(dt > 0)) return ol; dt = Math.min(dt, .5); const n = Math.ceil(dt * 60 - 1e-6); for (let i = 0; i < n && !o.bitti; i++) adim(o, dt / n, ol); return ol; }
function adim(o, dt, ol) {
  o.t += dt; o.sersem = Math.max(0, o.sersem - dt); o.koru = Math.max(0, o.koru - dt); o.tampon = Math.max(0, o.tampon - dt);
  o.x = Math.abs(o.iz - o.x) <= dt / IZ_SURE ? o.iz : o.x + Math.sign(o.iz - o.x) * dt / IZ_SURE; if (o.zip >= 0 && (o.zip += dt) >= o.z.zipla) { o.zip = -1; ol.push({ tur: "indi" }); if (o.tampon > 0 && o.evre === "kos") { o.tampon = 0; o.zip = 0; ol.push({ tur: "zipla" }); } }
  o.hiz = o.evre === "yakalandi" ? 0 : hizi(o); const once = o.yol; o.yol += o.hiz * dt; if (once < o.boy * TEMPO && o.yol >= o.boy * TEMPO) ol.push({ tur: "tempo" }); if (o.evre !== "kos") { if (o.evre === "vardi" && o.yol >= o.boy + 2.4) { o.yol = o.boy + 2.4; o.hiz = 0; } if ((o.son -= dt) <= 0) { const d = derece(o); o.bitti = true; ol.push({ tur: "bitti", kazandi: d > 0, derece: d, puan: o.puan }); } return; }
  const y = yukseklik(o); while (o.si < o.n && o.esyalar[o.si]?.z < o.yol - .7) o.si++;
  for (let i = o.si; i < o.esyalar.length && o.esyalar[i].z < o.yol + .55; i++) { const e = o.esyalar[i]; if (e.alindi || Math.abs(e.iz - o.x) > .5 || Math.abs(e.z - o.yol) > .55 || Math.abs(e.y - y - .7) > .8) continue; e.alindi = true; o.puan++; ol.push({ tur: "al", no: e.no }); if (!o.hedefte && o.puan >= o.hedef) { o.hedefte = true; ol.push({ tur: "hedef" }); } }
  while (o.engeller[o.ei]?.gecti) o.ei++;
  for (let i = o.ei; i < o.engeller.length; i++) {
    const e = o.engeller[i]; if (e.z > o.yol + 14) break; if (e.gecti) continue;
    if (e.kay !== undefined) { if (e.sure === undefined && e.z - o.yol < o.hiz * o.z.on) { e.sure = 0; e.x = e.iz; e.bas = e.iz; e.iz = e.kay; ol.push({ tur: "top", no: e.no }); } if (e.sure !== undefined && e.sure < YUVARLA) { e.sure += dt; e.x = e.bas + (e.kay - e.bas) * Math.min(1, e.sure / YUVARLA); } }
    if (e.z > o.yol + 2) continue;
    if (e.z + e.boy < o.yol) { e.gecti = true; if (e.ustunden && !e.vuruldu && e.ne === "kedi" && ++o.kediler === 3) { o.dost = true; ol.push({ tur: "kedi" }); } continue; }
    if (e.vuruldu || Math.abs(e.z - o.yol) > e.boy * (e.tur === "alcak" ? o.z.pay : 1) || Math.abs(o.x - (e.x ?? e.iz)) > .42) continue; if (e.tur === "alcak" && y > .2) { e.ustunden = true; continue; } e.vuruldu = true; if (o.koru > 0) { ol.push({ tur: "siyir", no: e.no, ne: e.ne }); continue; }
    o.carpma++; o.sersem = SERSEM; o.koru = o.z.koru; const dustu = o.kovalayan ? 0 : Math.min(Math.round(o.z.dokul), o.puan); o.puan -= dustu; ol.push({ tur: "carp", no: e.no, ne: e.ne, carpma: o.carpma, dustu });
    if (o.kovalayan && o.carpma >= CARPMA) { o.evre = "yakalandi"; o.son = 1.4; ol.push({ tur: "yakalandi" }); return; }
  }
  if (o.yol >= o.boy) { o.evre = "vardi"; o.son = 1.6; o.iz = 1; ol.push({ tur: "vardi" }); }
}
// 0 kaybetti, 1 vardı, 2 iyi topladı, 3 neredeyse hepsini çarpmadan topladı
export function derece(o) { if (o.evre !== "vardi" || o.puan < o.hedef) return 0; const p = o.puan / o.n; return p >= .75 && !o.carpma || p >= .9 && o.carpma < 2 ? 3 : p >= .55 && o.carpma < 2 || p >= .7 && o.carpma < 3 ? 2 : 1; }
