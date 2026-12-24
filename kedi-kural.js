// Dekont'un kabindeki günü: dolaşır, uyur, yalanır, arada bir kasetin üstüne yatar. Çizim, ses ve para bilmez; durumu düz JSON'dur, kayda girer.
// Oyuncuyu kilitlemez: gişede müşteri yokken yatmaz, bir kasetten fazlasını kapatmaz, okşanmasa da SURE sonunda kalkar, kayıttan hep kalkmış açılır.
import { rastgele } from "./rastgele.js";
export const SURE = 9, ARA = [45, 70], GETIR = 3, HIZ = .2; // yatış, iki yatış arası (sn), kaç okşamada bir para, saniyede kabinin kaçta kaçı
const ISLER = ["dolas", "otur", "yala", "uyu", "geril", "pati", "git", "zipla", "yat", "in", "mirla", "getir", "kork"], MESGUL = ["git", "zipla", "yat", "in", "mirla", "getir", "kork"], ZIPLA = 1.05;
const sayi = x => typeof x === "number" && Number.isFinite(x), kis = (x, a, b) => Math.max(a, Math.min(b, x)), ara = (k, a, b) => a + rastgele(k) * (b - a);
export const yeniKedi = (tohum = 1903) => ({ tohum: tohum | 0, is: "otur", kalan: 4, x: .86, hedef: .86, yon: 1, kaset: -1, yer: -1, son: -1, yatis: 55, ogrendi: false, oksa: 0, getir: 0 });
export const kasetYeri = (i, n) => (i + .5) / Math.max(1, n); // kedinin x'i 0-1 arası: kabinin solu, sağı
// kaset: yatıp kapattığı; yer: üstünde durduğu (kalkınca kaset açılır ama kedi bir an daha tepededir)
export const kapaliKaset = k => k.is === "yat" ? k.kaset : -1; // o anda kapalı kaset; -1: hepsi açık

const SOL = [.04, .09], SAG = [.91, .96], kosede = k => k.x < .14 || k.x > .85, orta = k => k.x > .2 && k.x < .8; // camın köşeleri; ortayı adımını sıklaştırıp geçer
const gec = (k, is, kalan) => { k.is = is; k.kalan = kalan; };
const yuruyus = (k, is, hedef) => { gec(k, is, 20); k.hedef = kis(hedef, .04, .96); if (Math.abs(k.hedef - k.x) > .005) k.yon = k.hedef > k.x ? 1 : -1; };
// Yorgun adama acır: enerji azken en seyrek hâliyle yatar
const kur = (k, enerji = 100) => { k.yatis = enerji < 25 ? ARA[1] : ara(k, ...ARA); };
function yeniIs(k, gun) { // uykudan sonra gerinir; aynı işi üst üste yapmaz, akşam daha çok uyur
  if (k.is === "uyu") return gec(k, "geril", 2.2); if (k.is !== "dolas" && !kosede(k)) return yuruyus(k, "dolas", k.x > .5 ? ara(k, ...SAG) : ara(k, ...SOL)); /* ortada kaldıysa önce köşeye çekilir */ const L = [["dolas", 4], ["otur", 3], ["yala", 2], ["uyu", gun ? 1.2 : 5], ["pati", gun ? 1 : .4]].filter(([ad]) => ad !== k.is); let r = rastgele(k) * L.reduce((t, a) => t + a[1], 0), is = L[0][0]; for (const [ad, p] of L) { is = ad; if ((r -= p) < 0) break; }
  if (is === "dolas") return yuruyus(k, is, k.x > .5 ? ara(k, ...SOL) : ara(k, ...SAG)); /* camın ortasında durup müşterinin yüzünü kapatmaz: oturduğu, uyuduğu yer köşedir */ gec(k, is, ara(k, ...{ otur: [4, 9], yala: [4, 7], uyu: [12, 22], pati: [2.5, 4] }[is]));
}
const kalk = (k, odul, kendi) => { const e = { tur: "kedi_kalkti", kaset: k.kaset, odul, kendi }; k.kaset = -1; return e; };
const hizi = k => HIZ * (orta(k) ? 2.1 : 1), adimla = (k, dt) => { const d = k.hedef - k.x, y = hizi(k) * dt; if (Math.abs(d) <= y) { k.x = k.hedef; return true; } k.x += Math.sign(d) * y; return false; };

// ortam: { evre, asama, kasetSayisi, musteriVar, enerji, uygun? }. uygun: yatabileceği kasetler (verilmezse hepsi)
export function kediIlerle(k, dt, ortam = {}) {
  const o = []; let sure = sayi(dt) ? kis(dt, 0, 5) : 0; // sekme arkada kaldıysa saatler birikmez
  while (sure > 1e-6) { const d = Math.min(.1, sure); sure -= d; adim(k, d, ortam, o); } return o;
}
function adim(k, dt, or, o) {
  const gun = or.evre === "gun", n = sayi(or.kasetSayisi) ? Math.floor(or.kasetSayisi) : 0, uygun = i => i >= 0 && i < n && (!Array.isArray(or.uygun) || or.uygun.includes(i)), yatabilir = gun && !!or.musteriVar && or.asama !== "gidis" && n > 1; k.kalan -= dt;
  if (k.is === "yat") { if (gun && k.kaset < n && k.kalan > 0) return; o.push(kalk(k, 0, true)); kur(k, or.enerji); return gec(k, "in", ZIPLA); }
  if (gun && !MESGUL.includes(k.is) && (k.yatis -= dt) <= 0 && yatabilir) { const L = []; for (let i = 0; i < n; i++) if (uygun(i) && i !== k.son) L.push(i); if (L.length) { k.kaset = L[Math.floor(rastgele(k) * L.length)]; return yuruyus(k, "git", kasetYeri(k.kaset, n)); } }
  if (k.is === "git" || k.is === "zipla") {
    if (k.is === "zipla" && k.kalan > 0) return; const olur = yatabilir && uygun(k.kaset); if (k.is === "zipla") k.yer = k.kaset;
    if (!olur) { k.kaset = -1; k.yatis = 6; return k.yer < 0 ? gec(k, "otur", 3) : gec(k, "in", ZIPLA); } // müşteri gitti: vazgeçer
    if (k.is === "git") { if (adimla(k, dt)) gec(k, "zipla", ZIPLA); return; }
    k.son = k.kaset; gec(k, "yat", SURE); o.push({ tur: "kedi_yatti", kaset: k.kaset, ilk: !k.ogrendi }); return;
  }
  if (k.is === "getir") { if (adimla(k, dt)) { k.getir = 0; o.push({ tur: "kedi_getirdi" }); gec(k, "otur", 4); } return; }
  if (k.is === "dolas") { if (adimla(k, dt) || k.kalan <= 0) yeniIs(k, gun); return; }
  if (k.kalan > 0) return; if (k.yer >= 0) { if (k.is !== "in") return gec(k, "in", ZIPLA); k.yer = -1; } if (k.getir) return yuruyus(k, "getir", k.x > .5 ? k.x - .35 : k.x + .35); yeniIs(k, gun);
}
// Okşamak: kasetteyse kalkar (üçte bir bozuk para getirir), yoldaysa vazgeçer, değilse yalnız mırlar
export function kediOksa(k) {
  if (["mirla", "getir", "in", "zipla"].includes(k.is)) return [];
  if (k.is !== "yat") { if (k.is === "git") { k.kaset = -1; kur(k); } gec(k, "mirla", 1.8); return [{ tur: "kedi_mirladi" }]; }
  k.ogrendi = true; const odul = ++k.oksa % GETIR === 0 ? 1 : 0; if (odul) k.getir = 1; const e = kalk(k, odul, false); kur(k); gec(k, "mirla", 1.8); return [e];
}
// Elektrik kesintisi, hırsız: kabarır, kasetteyse kalkar
export function kediUrk(k) { const o = k.is === "yat" ? [kalk(k, 0, true)] : []; if (k.is === "zipla") k.yer = k.kaset; k.kaset = -1; if (k.yatis < 10) k.yatis = 10; gec(k, "kork", 2.4); return o; }

// Modele verilecek durum. out her karede yeniden kullanılır; genislik: kabinin kedinin gezdiği eni (dünya birimi)
const POZ = { dolas: "yuru", git: "yuru", getir: "yuru", in: "zipla" };
export function kediDurum(k, out = {}, genislik = 2.4) {
  out.poz = POZ[k.is] ?? k.is; out.hiz = out.poz === "yuru" ? hizi(k) * genislik : 0; out.para = k.is === "getir"; out.kuyruk = k.is === "git" || k.is === "getir" || k.is === "mirla" ? 1 : k.is === "uyu" ? .1 : .5; const b = out.bak ??= [0, 0]; b[0] = 0; b[1] = k.is === "yat" ? .35 : k.is === "zipla" ? .4 : 0; return out;
}

// Kedinin sahnedeki yeri. yer: { x0, x1, y, z, kasetler: [[x, y, z], ...], orta } (gezdiği yerin iki ucu, kasetlerin üstü). out: { x, y, z, aci, egil }; aci grubun rotation.y'si
// orta [a, b, pay]: camın ortası. egil orada 1 olur, iki yanında pay kadar yolda açılır: kedi sinerek geçer, kafası müşterinin çenesinin altında kalır
export function kediYeri(k, out, yer, dt = 0) {
  const x = yer.x0 + (yer.x1 - yer.x0) * k.x, tepe = yer.kasetler[k.yer >= 0 ? k.yer : k.is === "zipla" ? k.kaset : -1], t = kis((ZIPLA - k.kalan - .26) / .4, 0, 1), u = !tepe ? 0 : k.is === "zipla" ? t : k.is === "in" ? 1 - t : 1, s = u * u * (3 - 2 * u), O = yer.orta; let aci = 0;
  out.x = tepe ? x + (tepe[0] - x) * s : x; out.y = tepe ? yer.y + (tepe[1] - yer.y) * s : yer.y; out.z = tepe ? yer.z + (tepe[2] - yer.z) * s : yer.z; const e = O ? kis(Math.min(x - O[0], O[1] - x) / O[2] + 1, 0, 1) * (1 - s) : 0; out.egil = e * e * (3 - 2 * e);
  if (["dolas", "git", "getir"].includes(k.is)) aci = k.yon * Math.PI / 2; else if (tepe && u < 1 && (k.is === "zipla" || k.is === "in")) { const y = k.is === "in" ? -1 : 1, a = (tepe[0] - x) * y, b = (tepe[2] - yer.z) * y; aci = Math.abs(a) + Math.abs(b) > .05 ? Math.atan2(a, b) : 0; }
  if (!sayi(out.aci)) out.aci = aci; let f = (aci - out.aci) % (2 * Math.PI); if (f > Math.PI) f -= 2 * Math.PI; if (f < -Math.PI) f += 2 * Math.PI; out.aci += f * (1 - Math.exp(-dt * 9)); return out;
}

// Kayıt: bozuk olan atılır; kasette ya da yolda kaydedilen kedi oturarak açılır
export function kediDogrula(x) {
  const y = yeniKedi(); if (!x || typeof x !== "object" || Array.isArray(x)) return y; const al = (a, b, c) => sayi(x[a]) ? kis(x[a], b, c) : y[a], tam = (a, b, c) => Math.floor(al(a, b, c));
  const k = { tohum: sayi(x.tohum) ? x.tohum | 0 : y.tohum, is: ISLER.includes(x.is) ? x.is : "otur", kalan: al("kalan", 0, 25), x: al("x", 0, 1), hedef: al("hedef", 0, 1), yon: x.yon === -1 ? -1 : 1, kaset: -1, yer: -1, son: tam("son", -1, 20), yatis: al("yatis", 0, ARA[1]), ogrendi: x.ogrendi === true, oksa: tam("oksa", 0, 1e6), getir: x.getir === 1 ? 1 : 0 };
  if (MESGUL.includes(k.is)) { if (k.getir) gec(k, "mirla", .5); else gec(k, "otur", 3); k.yatis = Math.max(k.yatis, 8); } return k;
}
