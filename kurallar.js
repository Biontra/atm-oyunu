// Oyunun bütün kuralları. Çizim, ses ve ekran bilmez; tarayıcı da hesap betiği de bunu kullanır.
// Her işlev olan biteni [{ tur, ... }] listesi olarak döndürür, sahne buna göre canlandırır.
const YUKSELTMELER = ["paten", "kaset", "tabela", "limit", "stajyer"];
const TABAN = { paten: "yurume_sn", kaset: "kaset_adedi", tabela: "musteri_araligi_sn", limit: "limit_baslangic" };

function rastgele(s) { // aynı tohum aynı müşteriler (mulberry32)
  let t = s.tohum = (s.tohum + 0x6D2B79F5) | 0;
  t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
const topla = (E, el) => el.reduce((t, i) => t + E.banknotlar[i], 0);
const kasayaKoy = (s) => { s.el.forEach(i => s.kasa[i]++); s.el = []; };

export function deger(E, s, k, seviye = s.seviye[k]) {
  const y = E.yukseltmeler[k];
  if (k === "stajyer") return E.stajyer_islem_sn * y.etki ** Math.max(0, seviye - 1);
  const d = E[TABAN[k]] * y.etki ** seviye;
  return k === "kaset" ? Math.floor(d) : k === "limit" ? Math.floor(d / 10) * 10 : d;
}
export const fiyat = (E, s, k) => Math.round(E.yukseltmeler[k].taban * E.yukseltmeler[k].carpan ** s.seviye[k]);
export const eldeki = (E, s) => topla(E, s.el);

export function yeniOyun(E, tohum = 1) {
  return { tohum, para: 0, seviye: Object.fromEntries(YUKSELTMELER.map(k => [k, 0])), kasa: E.banknotlar.map(() => E.kaset_adedi), el: [],
    kuyruk: [], gelecek: 0, gelen: 0, asama: "hazir", kalan: 0, ikmal: 0, stajyer: null, sure: 0, islem: 0, kacan: 0, seri: 0, enUzunSeri: 0, hedefte: false };
}

function musteriGelsin(E, s) {
  const no = s.gelen++, sabit = E.ilk_tutarlar[no], enCok = deger(E, s, "limit");
  s.kuyruk.push({ no, tutar: sabit ?? 10 * (2 + Math.floor(rastgele(s) * (enCok / 10 - 1))), sabir: E.musteri_sabri_sn, ...(sabit && { ogretici: true }) });
  return { tur: "geldi", no };
}
function islemiBitir(E, s) {
  const m = s.kuyruk.shift(), verilen = topla(E, s.el), fark = verilen - m.tutar; s.el = []; s.islem++;
  const sonuc = fark === 0 ? "tam" : fark > 0 ? "fazla" : "eksik";
  const prim = sonuc === "eksik" ? 0 : m.tutar * E.prim_orani, kesinti = Math.min(Math.max(fark, 0), E.ceza_tavani);
  s.seri = sonuc === "tam" ? s.seri + 1 : 0; s.enUzunSeri = Math.max(s.enUzunSeri, s.seri);
  const bahsis = s.seri && s.seri % E.seri_adedi === 0 ? E.seri_bahsisi : 0;
  s.para = Math.max(0, s.para + prim - kesinti + bahsis);
  return { tur: "islem", sonuc, prim, kesinti, bahsis, tutar: m.tutar, verilen, no: m.no };
}

export function ilerle(E, s, dt) {
  const o = []; s.sure += dt; s.para += E.mesai_dk / 60 * dt;
  if ((s.gelecek -= dt) <= 0) { s.gelecek = deger(E, s, "tabela") * (.6 + .8 * rastgele(s)); if (s.kuyruk.length < E.kuyruk_en_fazla) o.push(musteriGelsin(E, s)); if (s.gelen < E.ilk_tutarlar.length) s.gelecek = 1.5; }
  if (s.ikmal > 0 && (s.ikmal -= dt) <= 0) { s.ikmal = 0; s.kasa = s.kasa.map(() => deger(E, s, "kaset")); o.push({ tur: "doldu" }); }
  if (s.asama !== "hazir" && (s.kalan -= dt) <= 0) {
    if (s.asama === "gidis") { o.push(islemiBitir(E, s)); s.asama = "donus"; s.kalan += deger(E, s, "paten") / 2; }
    else { s.asama = "hazir"; s.kalan = 0; }
  } else if (s.asama !== "gidis" && !s.ikmal && s.kuyruk.length && !s.kuyruk[0].ogretici && (s.kuyruk[0].sabir -= dt) <= 0) {
    o.push({ tur: "kacti", no: s.kuyruk.shift().no }); s.kacan++; s.seri = 0; kasayaKoy(s);
  }
  if (s.seviye.stajyer) {
    if (s.stajyer) { if ((s.stajyer.kalan -= dt) <= 0) { const prim = s.stajyer.tutar * E.prim_orani * E.stajyer_prim_payi; s.para += prim; o.push({ tur: "stajyer_bitti", prim, no: s.stajyer.no }); s.stajyer = null; } }
    else if (s.kuyruk.length > 1) { const m = s.kuyruk.pop(); s.stajyer = { no: m.no, tutar: m.tutar, kalan: deger(E, s, "stajyer") }; o.push({ tur: "stajyer_aldi", no: m.no }); }
  }
  if (!s.hedefte && s.para >= E.ilk_hedef) { s.hedefte = true; o.push({ tur: "hedef" }); }
  return o;
}

export function banknotEkle(E, s, i) {
  if (s.asama === "gidis" || s.ikmal || !s.kuyruk.length || !(i in s.kasa)) return [];
  if (s.kasa[i] <= 0) return [{ tur: "bos", i }];
  s.kasa[i]--; s.el.push(i); return [{ tur: "banknot", i }];
}
export function geriAl(E, s) {
  if (s.asama === "gidis" || !s.el.length) return [];
  const i = s.el.pop(); s.kasa[i]++; return [{ tur: "geri", i }];
}
export function ver(E, s) {
  if (s.asama !== "hazir" || s.ikmal || !s.el.length || !s.kuyruk.length) return [];
  s.asama = "gidis"; s.kalan = deger(E, s, "paten") / 2; return [{ tur: "gidis", sure: s.kalan }];
}
export function kasetDoldur(E, s) {
  if (s.asama === "gidis" || s.ikmal) return [];
  kasayaKoy(s); s.para = Math.max(0, s.para - E.ikmal_ucreti); s.ikmal = E.ikmal_sn; return [{ tur: "ikmal" }];
}
export function yukseltmeAl(E, s, k) {
  if (!YUKSELTMELER.includes(k) || s.seviye[k] >= E.yukseltmeler[k].en_fazla || s.para < fiyat(E, s, k)) return [];
  s.para -= fiyat(E, s, k); s.seviye[k]++;
  if (k === "kaset") { s.kasa = s.kasa.map(() => deger(E, s, "kaset")); s.ikmal = 0; }
  return [{ tur: "yukseltme", k, seviye: s.seviye[k] }];
}

export const paketle = (s, simdi) => JSON.stringify({ surum: 1, simdi, s });
// Kaydı açar. Bozuk kayıtta s: null döner, çağıran yeni oyun başlatır.
export function ac(E, yazi, simdi) {
  const yok = { s: null, cevrimdisi: 0 }; let k; try { k = JSON.parse(yazi); } catch { return yok; }
  const ornek = yeniOyun(E), sayi = x => Number.isFinite(x) && x >= 0;
  if (k?.surum !== 1 || !k.s || !sayi(k.s.para) || !Array.isArray(k.s.kasa) || !Array.isArray(k.s.kuyruk) || !Array.isArray(k.s.el)) return yok;
  const s = { ...ornek, ...k.s, seviye: { ...ornek.seviye } };
  for (const y of YUKSELTMELER) s.seviye[y] = Math.min(E.yukseltmeler[y].en_fazla, Math.floor(sayi(k.s.seviye?.[y]) ? k.s.seviye[y] : 0));
  s.kasa = E.banknotlar.map((_, i) => Math.min(deger(E, s, "kaset"), Math.floor(sayi(k.s.kasa[i]) ? k.s.kasa[i] : 0)));
  s.el = s.el.filter(i => i in E.banknotlar); s.kuyruk = s.kuyruk.filter(m => sayi(m?.tutar) && sayi(m?.sabir)).slice(0, E.kuyruk_en_fazla);
  const sn = Math.min(Math.max(0, (simdi - k.simdi) / 1000 || 0), E.cevrimdisi_tavan_saat * 3600), ortalama = (20 + deger(E, s, "limit")) / 2;
  const cevrimdisi = s.seviye.stajyer ? sn / deger(E, s, "stajyer") * ortalama * E.prim_orani * E.stajyer_prim_payi * E.cevrimdisi_verim : 0;
  s.para += cevrimdisi; return { s, cevrimdisi };
}
