// Oyunun bütün kuralları. Çizim, ses ve ekran bilmez; tarayıcı da hesap betiği de bunu kullanır.
// Her işlev olan biteni [{ tur, ... }] listesi olarak döndürür, sahne buna göre canlandırır.
const YUKSELTMELER = ["paten", "kaset", "tabela", "limit", "stajyer", "cevirici"];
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
  if (k === "cevirici") return seviye;
  const d = E[TABAN[k]] * y.etki ** seviye;
  return k === "kaset" ? Math.floor(d) : k === "limit" ? Math.floor(d / 10) * 10 : d;
}
export const fiyat = (E, s, k) => Math.round(E.yukseltmeler[k].taban * E.yukseltmeler[k].carpan ** s.seviye[k]);
export const eldeki = (E, s) => topla(E, s.el);
export const hedef = (E, s) => s.bolum === 2 ? E.ikinci_hedef : E.ilk_hedef;
// Müşterinin istediği Lopa: turistte günün kuruyla, yola çıkınca sabitlenir
export const istenen = (E, s, m) => m.doviz === undefined ? m.tutar : m.miktar * (m.kur ?? s.kur[m.doviz]);
export const kabulEdilen = (E, m) => topla(E, m.deste.filter(x => !x.ayrildi).map(x => x.i));
const sec = (s, dizi) => dizi[Math.floor(rastgele(s) * dizi.length)];

export function yeniOyun(E, tohum = 1) {
  return { tohum, para: 0, seviye: Object.fromEntries(YUKSELTMELER.map(k => [k, 0])), kasa: E.banknotlar.map(() => E.kaset_adedi), el: [],
    kuyruk: [], gelecek: 0, gelen: 0, asama: "hazir", kalan: 0, ikmal: 0, stajyer: null, sure: 0, islem: 0, kacan: 0, seri: 0, enUzunSeri: 0, hedefte: false,
    bolum: 1, maas: 0, maasa: E.maas_gunu.aralik_sn, kur: E.doviz.paralar.map(p => p.kurlar[2]), kurKalan: E.doviz.gun_sn };
}

function desteYap(E, s, ilk) {
  const Y = E.yatirma, n = ilk ? 4 : Y.deste[0] + Math.floor(rastgele(s) * (Y.deste[1] - Y.deste[0] + 1));
  const d = Array.from({ length: n }, () => ({ i: Math.floor(rastgele(s) * E.banknotlar.length) })), z = rastgele(s), adet = ilk ? 1 : z < .3 ? 0 : z < .75 ? 1 : 2;
  for (let k = 0; k < adet; k++) { const bos = d.filter(x => x.sahte === undefined); sec(s, bos).sahte = ilk ? 0 : Math.floor(rastgele(s) * 4); } // sahte: kusurun türü (0-3)
  return d;
}
function musteriGelsin(E, s) {
  const no = s.gelen++, sabit = E.ilk_tutarlar[no], enCok = deger(E, s, "limit"), ilkYatiran = no === E.yatirma.ilk_musteri, ilkTurist = s.bolum === 2 && !s.turist, m = { no, tur: "cek", tutar: 0, sabir: E.musteri_sabri_sn };
  if (sabit || ilkYatiran || ilkTurist) m.ogretici = true;
  if (ilkYatiran || !ilkTurist && no > E.yatirma.ilk_musteri && rastgele(s) < E.yatirma.olasilik && s.kuyruk.filter(x => x.tur === "yatir").length < E.yatirma.kuyrukta_en_fazla) { m.tur = "yatir"; m.deste = desteYap(E, s, ilkYatiran); }
  else if (ilkTurist || !sabit && s.bolum === 2 && rastgele(s) < E.doviz.olasilik) {
    s.turist = (s.turist ?? 0) + 1;
    m.doviz = Math.floor(rastgele(s) * E.doviz.paralar.length); const p = E.doviz.paralar[m.doviz];
    m.miktar = p.adim * (1 + Math.floor(rastgele(s) * Math.max(1, Math.floor(enCok / (p.adim * s.kur[m.doviz])))));
    if (ilkTurist) { m.doviz = 0; m.miktar = 2 * E.doviz.paralar[0].adim; } // ilk hesap kolay olsun
  } else m.tutar = sabit ?? 10 * (2 + Math.floor(rastgele(s) * (enCok / 10 - 1)));
  s.kuyruk.push(m); return { tur: "geldi", no };
}
function islemiBitir(E, s) {
  const m = s.kuyruk.shift(), kat = s.maas > 0 ? E.maas_gunu.prim_carpani : 1; s.islem++;
  let sonuc, prim, kesinti, ek = {};
  if (m.tur === "yatir") {
    const kacan = m.deste.filter(x => x.sahte !== undefined && !x.ayrildi), yakalanan = m.deste.filter(x => x.sahte !== undefined && x.ayrildi).length, gercek = m.deste.filter(x => x.sahte === undefined && !x.ayrildi).map(x => x.i);
    sonuc = m.deste.some(x => x.sahte === undefined && x.ayrildi) ? "haksiz" : kacan.length ? "sahte" : "tam";
    prim = sonuc === "haksiz" ? 0 : topla(E, gercek) * E.yatirma.prim_orani * kat + yakalanan * E.yatirma.yakalama_odulu;
    kesinti = Math.min(topla(E, kacan.map(x => x.i)), E.yatirma.sahte_ceza_tavani); ek = { yatir: true, yakalanan };
    const tavan = deger(E, s, "kaset"); gercek.forEach(i => s.kasa[i] = Math.min(tavan, s.kasa[i] + 1)); // yatan para kasete girer
  } else {
    const tutar = istenen(E, s, m), verilen = topla(E, s.el), fark = verilen - tutar; s.el = [];
    sonuc = fark === 0 ? "tam" : fark > 0 ? "fazla" : "eksik";
    prim = sonuc === "eksik" ? 0 : tutar * E.prim_orani * kat * (m.doviz === undefined ? 1 : E.doviz.prim_carpani); kesinti = Math.min(Math.max(fark, 0), E.ceza_tavani); ek = { tutar, verilen };
  }
  s.seri = sonuc === "tam" ? s.seri + 1 : 0; s.enUzunSeri = Math.max(s.enUzunSeri, s.seri);
  const bahsis = s.seri && s.seri % E.seri_adedi === 0 ? E.seri_bahsisi : 0;
  s.para = Math.max(0, s.para + prim - kesinti + bahsis);
  return { tur: "islem", sonuc, prim, kesinti, bahsis, no: m.no, ...ek };
}

export function ilerle(E, s, dt) {
  const o = []; s.sure += dt; s.para += E.mesai_dk / 60 * dt;
  if (s.maas > 0) { if ((s.maas -= dt) <= 0) { s.maas = 0; s.maasa = E.maas_gunu.aralik_sn; o.push({ tur: "maas_bitti" }); } }
  else if ((s.maasa -= dt) <= 0) { s.maas = E.maas_gunu.sure_sn; s.gelecek = Math.min(s.gelecek, .5); o.push({ tur: "maas_basladi" }); }
  if (s.bolum === 2 && (s.kurKalan -= dt) <= 0) { // yeni gün: her kur değişir
    s.kurKalan = E.doviz.gun_sn; s.kur = s.kur.map((k, j) => sec(s, E.doviz.paralar[j].kurlar.filter(x => x !== k))); o.push({ tur: "kur" });
  }
  if ((s.gelecek -= dt) <= 0) { s.gelecek = deger(E, s, "tabela") * (.6 + .8 * rastgele(s)) * (s.maas > 0 ? E.maas_gunu.gelis_carpani : 1); if (s.kuyruk.length < E.kuyruk_en_fazla) o.push(musteriGelsin(E, s)); if (s.gelen < E.ilk_tutarlar.length) s.gelecek = 1.5; }
  if (s.ikmal > 0 && (s.ikmal -= dt) <= 0) { s.ikmal = 0; s.kasa = s.kasa.map(() => deger(E, s, "kaset")); o.push({ tur: "doldu" }); }
  if (s.asama !== "hazir" && (s.kalan -= dt) <= 0) {
    if (s.asama === "gidis") { o.push(islemiBitir(E, s)); s.asama = "donus"; s.kalan += deger(E, s, "paten") / 2; }
    else { s.asama = "hazir"; s.kalan = 0; }
  } else if (s.asama !== "gidis" && !s.ikmal && s.kuyruk.length && !s.kuyruk[0].ogretici && (s.kuyruk[0].sabir -= dt) <= 0) {
    o.push({ tur: "kacti", no: s.kuyruk.shift().no }); s.kacan++; s.seri = 0; kasayaKoy(s);
  }
  if (s.seviye.stajyer) {
    if (s.stajyer) { if ((s.stajyer.kalan -= dt) <= 0) { const prim = s.stajyer.tutar * E.prim_orani * E.stajyer_prim_payi; s.para += prim; o.push({ tur: "stajyer_bitti", prim, no: s.stajyer.no }); s.stajyer = null; } }
    else { // en arkadaki çekim müşterisi; öndekine ve para yatırana karışmaz
      const j = s.kuyruk.findLastIndex((m, i) => i > 0 && m.tur === "cek");
      if (j > 0) { const [m] = s.kuyruk.splice(j, 1); s.stajyer = { no: m.no, tutar: istenen(E, s, m), kalan: deger(E, s, "stajyer") }; o.push({ tur: "stajyer_aldi", no: m.no }); }
    }
  }
  if (!s.hedefte && s.para >= hedef(E, s)) { s.hedefte = true; o.push({ tur: "hedef" }); }
  return o;
}

export function banknotEkle(E, s, i) {
  if (s.asama === "gidis" || s.ikmal || s.kuyruk[0]?.tur !== "cek" || !(i in s.kasa)) return [];
  if (s.kasa[i] <= 0) return [{ tur: "bos", i }];
  s.kasa[i]--; s.el.push(i); return [{ tur: "banknot", i }];
}
export function geriAl(E, s) {
  if (s.asama === "gidis" || !s.el.length) return [];
  const i = s.el.pop(); s.kasa[i]++; return [{ tur: "geri", i }];
}
export function ver(E, s) {
  const m = s.kuyruk[0]; if (s.asama !== "hazir" || s.ikmal || !m || m.tur === "cek" && !s.el.length) return [];
  if (m.doviz !== undefined) m.kur = s.kur[m.doviz];
  s.asama = "gidis"; s.kalan = deger(E, s, "paten") / 2; return [{ tur: "gidis", sure: s.kalan }];
}
// Yatırılan destenin j. banknotunu sahte diye ayırır, ikinci dokunuş geri bırakır
export function ayir(E, s, j) {
  const m = s.kuyruk[0], x = m?.deste?.[j]; if (!x || s.asama === "gidis" || s.ikmal) return [];
  x.ayrildi = !x.ayrildi; return [{ tur: x.ayrildi ? "ayrildi" : "birakildi", j }];
}
export function bolumeGec(E, s) {
  if (s.bolum !== 1 || !s.hedefte) return [];
  Object.assign(s, { bolum: 2, para: Math.max(0, s.para - E.ilk_hedef), hedefte: false, kuyruk: [], stajyer: null, gelecek: 1, asama: "hazir", kalan: 0, maas: 0, maasa: E.maas_gunu.aralik_sn, kurKalan: E.doviz.gun_sn });
  kasayaKoy(s); return [{ tur: "bolum" }];
}
export function kasetDoldur(E, s) {
  if (s.asama === "gidis" || s.ikmal) return [];
  kasayaKoy(s); s.para = Math.max(0, s.para - E.ikmal_ucreti); s.ikmal = E.ikmal_sn; return [{ tur: "ikmal" }];
}
export function yukseltmeAl(E, s, k) {
  if (!YUKSELTMELER.includes(k) || (E.yukseltmeler[k].bolum ?? 1) > s.bolum || s.seviye[k] >= E.yukseltmeler[k].en_fazla || s.para < fiyat(E, s, k)) return [];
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
  s.el = s.el.filter(i => i in E.banknotlar); s.bolum = s.bolum === 2 ? 2 : 1; s.maas = Math.min(E.maas_gunu.sure_sn, sayi(s.maas) ? s.maas : 0); for (const [a, en] of [["maasa", E.maas_gunu.aralik_sn], ["kurKalan", E.doviz.gun_sn]]) s[a] = Math.min(en, sayi(s[a]) ? s[a] : en);
  s.kur = E.doviz.paralar.map((p, j) => p.kurlar.includes(s.kur?.[j]) ? s.kur[j] : ornek.kur[j]);
  const saglam = m => sayi(m?.tutar) && sayi(m.sabir) && (m.tur === "yatir" ? Array.isArray(m.deste) && m.deste.length > 0 && m.deste.every(x => x?.i in E.banknotlar) : m.doviz === undefined || m.doviz in E.doviz.paralar && sayi(m.miktar));
  s.kuyruk = s.kuyruk.filter(saglam).slice(0, E.kuyruk_en_fazla).map(m => m.tur === "yatir" ? m : { ...m, tur: "cek" });
  const sn = Math.min(Math.max(0, (simdi - k.simdi) / 1000 || 0), E.cevrimdisi_tavan_saat * 3600), ortalama = (20 + deger(E, s, "limit")) / 2;
  const cevrimdisi = s.seviye.stajyer ? sn / deger(E, s, "stajyer") * ortalama * E.prim_orani * E.stajyer_prim_payi * E.cevrimdisi_verim : 0;
  s.para += cevrimdisi; return { s, cevrimdisi };
}
