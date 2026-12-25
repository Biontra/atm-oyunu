// "Müşteri sensin": akşam kendi ATM'nin önüne müşteri gibi geçer, yardımcını denersin. Verdiği para tam mı, eksik mi, fazla mı, içinde sahte mi var?
// Yakaladıkça yardımcı öğrenir, gündüz daha hızlı çalışır. Çizimi deneme.js'te, ekranı deneme-ekran.js'te
import { denklestir } from "./kurallar.js";
export const CEVAP = ["eksik", "tam", "fazla", "sahte"], TUR = 5, GECER = 4, EN_COK = 3, ARA = 3, HIZ = .92; // HIZ: her derste işlem süresi bununla çarpılır
export const SURE = { istek: 1.5, not: .42, bak: [8, 7, 6], sonuc: 2.4 }; // bak: karar süresi, yardımcı öğrendikçe kısalır
// Yardımcının yuvadan söyledikleri. "yanlis_*": sen kaçırınca ya da boşuna suçlayınca
export const SOZ = {
  basla: ["Hoş geldin sayın müşteri.", "Kartını sok. Yani, takınız.", "İşleminiz sürüyor. Az bekle."],
  eksik: ["Kolumun altında kalmış, pardon.", "Biri desteye yapışmış, al.", "Onu kendime mi ayırmışım? Yok artık."],
  fazla: ["Onu geri alabilir miyim?", "İkisi birbirine yapışmış demek.", "Bugün elim açık."],
  sahte: ["Ben onu yeni basım sanmıştım.", "Bu da mı sahte? Gözlük şart.", "Onu hemen parçalıyorum."],
  tam: ["İşte bu! Kuruşu kuruşuna.", "Üç kere saydım, belli oluyor mu?", "Makine gibiyim makine."],
  yanlis_eksik: ["Oh, fark etmedi.", "Eksikti ama sen bilirsin."], yanlis_fazla: ["Fazlaydı o. Neyse, hayrını gör."], yanlis_sahte: ["Sahteydi o! Cebine koydun bile."], yanlis_tam: ["Tamdı o! İki kere saydım.", "Bana güvenmiyorsun sen."],
  sure: ["Müşteri uyudu galiba.", "Sayın müşteri, orada mısınız?"],
};
const karma = n => { n = Math.imul(n ^ n >>> 15, 0x2c1b3c6d); n = Math.imul(n ^ n >>> 12, 0x297a2d39); return ((n ^ n >>> 15) >>> 0) / 4294967296; };
const zarYap = t => { let k = 0; return () => karma(t * 7919 + 131 * ++k); };
const topla = (E, L) => L.reduce((t, i) => t + E.banknotlar[i], 0), sec = (z, L) => L[Math.floor(z() * L.length)];
// Bir tur: istenen tutar ve yuvadan çıkan paralar. Eksik ve fazla bir banknotla olur ki sayan yakalasın
function turYap(E, z, durum, sube) {
  const B = E.banknotlar, dolu = B.map(() => 9);
  for (let dene = 0; dene < 60; dene++) {
    const istenen = 10 * (4 + Math.floor(z() * (9 + sube * 4))), tam = denklestir(E, dolu.map((n, i) => z() < .25 && i < 4 ? 0 : n), istenen); if (!tam || tam.length < 3 || tam.length > 5) continue; const v = [...tam];
    if (durum === "eksik") { if (z() < .5 && v.length > 2) v.splice(Math.floor(z() * v.length), 1); else { const k = Math.floor(z() * v.length); if (v[k] === B.length - 1) continue; v[k]++; } }
    if (durum === "fazla") { if (z() < .5) v.push(sec(z, [2, 3, 4])); else { const k = Math.floor(z() * v.length); if (!v[k]) continue; v[k]--; } }
    for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(z() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; }
    return { durum, istenen, verilen: v, sahte: durum === "sahte" ? Math.floor(z() * v.length) : null, kusur: Math.floor(z() * 5) }; // kusur: parca.js KUSUR sırası, tek bakışta seçilenler
  }
  return { durum: "tam", istenen: 80, verilen: [2, 3, 4], sahte: null, kusur: 0 };
}
export function kur(E, { tohum = 1, sube = 0, seviye = 0 } = {}) {
  const z = zarYap(tohum | 0 || 1), L = [...CEVAP, sec(z, CEVAP)]; let sira; do { sira = L.map(d => [z(), d]).sort((a, b) => a[0] - b[0]).map(x => x[1]); } while (sira.some((d, i) => i > 1 && d === sira[i - 1] && d === sira[i - 2]));
  return { E, sube, seviye, turlar: sira.map(d => turYap(E, z, d, sube)), no: 0, evre: "istek", t: 0, cikan: 0, dogru: 0, gecmis: [], dedi: [], cevap: null, soz: sec(z, SOZ.basla), z, bitti: false };
}
export const bakSn = o => SURE.bak[Math.min(o.seviye, SURE.bak.length - 1)];
export const evreSn = o => o.evre === "istek" ? SURE.istek : o.evre === "ver" ? SURE.not * o.turlar[o.no].verilen.length + .25 : o.evre === "sor" ? bakSn(o) : SURE.sonuc;
const gec = (o, evre) => { o.evre = evre; o.t = 0; };
function yanitla(o, c, sure) {
  const x = o.turlar[o.no], dogru = c === x.durum; if (dogru) o.dogru++; o.gecmis[o.no] = dogru; o.dedi[o.no] = c; o.cevap = { c, dogru }; o.soz = sec(o.z, SOZ[sure ? "sure" : dogru ? x.durum : "yanlis_" + x.durum]); gec(o, "sonuc");
  return [{ tur: "cevap", c, dogru, sure: !!sure, durum: x.durum, no: o.no }];
}
// Her seferden sonra yazan doğrusu, sonda da kaçırılanların listesi
export function dogrusu(o, i) { const x = o.turlar[i], v = topla(o.E, x.verilen); return { eksik: `Eksikti: ${v} geldi, ${x.istenen} istedin`, fazla: `Fazlaydı: ${v} geldi, ${x.istenen} istedin`, sahte: "Sahteydi: paralardan biri sahte", tam: `Tamdı: ${v} geldi, ${x.istenen} istedin` }[x.durum]; }
const NEYDI = { eksik: "eksik geldi", fazla: "fazla geldi", sahte: "sahte vardı", tam: "para tamdı" }, DEDIN = { eksik: "eksik dedin", fazla: "fazla dedin", sahte: "sahte dedin", tam: "tam dedin" };
export const kacanlar = o => o.turlar.flatMap((x, i) => o.gecmis[i] === false ? [`${i + 1}. seferde ${NEYDI[x.durum]}, ${DEDIN[o.dedi[i]] ?? "süre bitti"}.`] : []);
export const cevapla = (o, c) => o.evre === "sor" && CEVAP.includes(c) ? yanitla(o, c) : [];
// istek: tutar ekranda yazar. ver: paralar tek tek çıkar. sor: cevap beklenir. sonuc: yardımcı konuşur
export function ilerle(o, dt) {
  const ol = []; while (dt > 1e-9 && o.evre !== "bitti") {
    const d = Math.min(dt, evreSn(o) - o.t); o.t += d; dt -= d;
    if (o.evre === "ver") { const L = o.turlar[o.no].verilen; while (o.cikan < L.length && o.t >= SURE.not * (o.cikan + 1) - 1e-9) ol.push({ tur: "not", i: L[o.cikan], j: o.cikan++ }); }
    if (o.t < evreSn(o) - 1e-9) break;
    if (o.evre === "istek") { gec(o, "ver"); o.cikan = 0; o.soz = ""; ol.push({ tur: "ver", no: o.no }); } else if (o.evre === "ver") { gec(o, "sor"); ol.push({ tur: "sor", no: o.no }); } else if (o.evre === "sor") ol.push(...yanitla(o, null, true));
    else if (++o.no >= o.turlar.length) { o.no = o.turlar.length - 1; gec(o, "bitti"); o.bitti = true; ol.push({ tur: "bitti", dogru: o.dogru }); } else { o.cevap = null; o.soz = ""; o.cikan = 0; gec(o, "istek"); ol.push({ tur: "istek", no: o.no }); }
  } return ol;
}
// ---- Oyunun geri kalanı: ne zaman açılır, ne öğretir
export const yeni = E => ({ egitim: E.subeler.map(() => 0), denemeGun: 0 });
export const seviye = (s, b = s.sube) => s.egitim?.[b] ?? 0;
export const uygun = (E, s) => !!s.takili.ekip && s.evre === "aksam" && !s.canta && !s.mudur && seviye(s) < EN_COK && (!s.denemeGun || s.gun - s.denemeGun >= ARA);
export const basladi = s => { s.denemeGun = s.gun; }; // yarıda bırakılsa da o akşamın hakkı gider
export const hizCarpani = s => HIZ ** seviye(s);
export function bitir(E, s, dogru) { const ogrendi = dogru >= GECER && seviye(s) < EN_COK, altin = dogru >= TUR ? 1 : 0; if (ogrendi) s.egitim[s.sube]++; s.altin += altin; return { dogru, ogrendi, altin, seviye: seviye(s) }; }
export function dogrula(E, s, ham) { s.egitim = E.subeler.map((_, i) => { const x = Array.isArray(ham?.egitim) ? ham.egitim[i] : 0; return Number.isFinite(x) ? Math.max(0, Math.min(EN_COK, Math.round(x))) : 0; }); s.denemeGun = Number.isFinite(ham?.denemeGun) && ham.denemeGun > 0 ? Math.round(ham.denemeGun) : 0; }
