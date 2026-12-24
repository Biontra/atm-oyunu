// Daire görevinin kuralları: ipucundaki daireyi bul, sonra odada saklanan eşyayı çıkar. Çizim bilmez, bütün şans tohumdan gelir
const rnd = o => { o.tohum = (o.tohum + 0x6d2b79f5) | 0; let t = Math.imul(o.tohum ^ (o.tohum >>> 15), 1 | o.tohum); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const sec = (o, l) => l[Math.floor(rnd(o) * l.length)], karistir = (o, l) => { const y = [...l]; for (let i = y.length - 1; i > 0; i--) { const j = Math.floor(rnd(o) * (i + 1)); [y[i], y[j]] = [y[j], y[i]]; } return y; };
export const EN_ZOR = 8, HAK = 3, ACMA = .95, GIRIS = 1.5, SON = 1.9, DONMA = 2.1, KARARMA = 2.6, KOMSU = 2.6, TUR = 3; // saniye: eşyayı açma, kapıdan giriş, bitiş sevinci, ev sahibine yakalanınca donup kalma, ışık sönerkenki ve komşu gelince duraklama; arama sayısı
const KAT_HIZ = 1.5, YAN_HIZ = 2.6, ODA_HIZ = 3;
const sinir = (x, a, b, yoksa) => typeof x === "number" && Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : yoksa;
// Zorluk: 0 en kolay, 8 en zor
export function ayar(seviye) {
  const s = sinir(seviye, 0, EN_ZOR, 0), z = s / EN_ZOR;
  return { kat: s < 3 ? 4 : 5, sure: Math.round(60 + 12 * z), aldatan: Math.round(6 * z), olumsuz: s < 4 ? 0 : .25 + .3 * z, esya: 9 + Math.round(3 * z), cift: .7 * z, gurultu: .48 + .1 * z, sonum: .2 - .06 * z, yardim: 4 + Math.round(s * 1.5), isi: s < 5 };
}

// ---- Apartman
const SOYAD = { A: ["AKSOY", "ARSLAN", "AYDIN", "ATEŞ"], B: ["BALCI", "BOZKURT", "BAYRAK", "BULUT"], Ç: ["ÇINAR", "ÇELİK", "ÇETİN", "ÇAKIR"], D: ["DEMİR", "DOĞAN", "DURMAZ", "DİNÇER"], G: ["GÜNEŞ", "GÜLER", "GENÇ", "GÖKÇE"], K: ["KAYA", "KILIÇ", "KORKMAZ", "KOÇAK"], S: ["SOYLU", "SEZER", "SÖNMEZ", "SEVİM"], T: ["TEKİN", "TOPAL", "TUNA", "TAŞÇI"], Y: ["YILMAZ", "YILDIZ", "YAVUZ", "YALÇIN"] };
const SOZLER = ["Su faturasıysa ödedim!", "Aidatı geçen ay verdim ben.", "Kurye misin? Pizza nerede?", "Toplantı yarın dediler bize.", "Şapkan güzelmiş. Yanlış kapı.", "Dizi başladı, sonra gel.", "Ben seni tesisatçı sandım.", "Sayım mı var? Evde yokuz.", "Tuz var, şeker var, o yok.", "Yavaş çal, bebek uyuyor!", "Pilavın altını kapatıp geleyim.", "Yönetici ben değilim artık.", "Bu saatte simit mi satıyorsun?", "Anahtarı içeride unuttum yine."];
const OLUMLU = { isik: "ışığı yanan", tv: "televizyonu açık", camasir: "çamaşırı asılı", kedi: "kedisi olan", saksi: "penceresi çiçekli", canak: "çanak antenli" }, OLUMSUZ = { camasir: "çamaşırı olmayan", kedi: "kedisi olmayan", saksi: "çiçeği olmayan", canak: "çanağı olmayan" };
// Daire bu söze uyuyor mu? k: { ne, var }
export const uyar = (o, d, k) => (k.ne === "harf" ? d.soyad[0] === o.ipucu.harf : k.ne === "isik" || k.ne === "tv" ? d.pencere === k.ne : !!d[k.ne]) === k.var;
function binaKur(o, n) {
  const { z } = o, adet = z.kat * 2, ne = ["camasir", "kedi", "saksi", "canak", rnd(o) < .5 ? "isik" : "tv"]; if (n > 1 && o.seviye > 1) ne.push("harf");
  // önce herkes rastgele, sonra doğru daire söze uydurulur, ötekiler en az bir yerinden uymaz
  const dl = Array.from({ length: adet }, (_, no) => { const p = rnd(o); return { no, kat: no >> 1, yan: no % 2, isik: p < .4, tv: p > .78, camasir: rnd(o) < .4, kedi: rnd(o) < .3, saksi: rnd(o) < .4, canak: rnd(o) < .3, harf: rnd(o) < .15, denendi: false }; });
  o.dogru = Math.floor(rnd(o) * adet); const liste = karistir(o, ne).slice(0, n).map((x, i) => ({ ne: x, var: !(i && OLUMSUZ[x] && rnd(o) < z.olumsuz) }));
  const uy = (d, k) => { d[k.ne] = k.var; if (k.ne === "isik") d.tv = false; if (k.ne === "tv") d.isik = false; }, uyma = (d, k) => { d[k.ne] = !k.var; if (k.ne === "isik") d.tv = false; }, tut = (d, k) => d[k.ne] === k.var;
  liste.forEach(k => uy(dl[o.dogru], k)); const oteki = karistir(o, dl.filter(d => d.no !== o.dogru)), al = n > 1 ? Math.max(n, z.aldatan) : 0;
  oteki.forEach((d, i) => { if (i < al) liste.forEach((k, j) => (j === i % n ? uyma : uy)(d, k)); else if (liste.every(k => tut(d, k))) uyma(d, sec(o, liste)); });
  const isik = liste.find(k => k.ne === "isik"); if (isik) for (const d of oteki) if (liste.every(k => k === isik || tut(d, k))) d.tv = false; // mavi pencere "ışığı yanan" sanılmasın
  let pay = 3; for (const d of oteki) if (d.harf && pay-- <= 0) d.harf = false; dl[o.dogru].harf = true;
  const harfler = karistir(o, Object.keys(SOYAD)), harf = harfler[0], ayni = karistir(o, SOYAD[harf]), baska = karistir(o, harfler.slice(1, 1 + Math.ceil(adet / 3)).flatMap(h => karistir(o, SOYAD[h]).slice(0, 3)).concat(harfler.slice(-3).map(h => SOYAD[h][3]))), soz = karistir(o, SOZLER);
  o.daireler = dl.map(({ isik, tv, harf: h, ...d }, i) => ({ ...d, pencere: isik ? "isik" : tv ? "tv" : "kapali", soyad: (h ? ayni : baska).pop(), soz: soz[i] }));
  const sozu = k => k.ne === "harf" ? `soyadı ${harf} ile başlayan` : (k.var ? OLUMLU : OLUMSUZ)[k.ne], metin = [...liste].sort((a, b) => (b.ne === "harf") - (a.ne === "harf")).map(sozu).join(", ") + " daire.";
  o.ipucu = { liste, harf, metin: metin[0].toLocaleUpperCase("tr") + metin.slice(1) };
}

// ---- Oda. x sağa, z öne; v ekranda aşağı doğru sıra, sıcak soğuk ona göre ölçülür. dur: adamın önünde duracağı yer
export const YUVA = {
  d0: { x: -1.72, y: 3.1, z: -3.5, v: 0, dur: [-1.2, -2] }, d1: { x: 0, y: 3.22, z: -3.5, v: 0, dur: [0, -2.05] }, d2: { x: 1.72, y: 3.1, z: -3.5, v: 0, dur: [1.2, -2] },
  b0: { x: -1.72, y: 0, z: -3.05, v: 1.9, dur: [-1.2, -2] }, b1: { x: 1.72, y: 0, z: -3.05, v: 1.9, dur: [1.2, -2] },
  o0: { x: -1.75, y: 0, z: -.55, v: 3.8, dur: [-.95, .15] }, o1: { x: 0, y: 0, z: -.75, v: 3.8, dur: [0, -.05] }, o2: { x: 1.75, y: 0, z: -.55, v: 3.8, dur: [.95, .15] },
  h: { x: 0, y: 0, z: 1.15, v: 5.4, dur: [-1.2, 1.15] },
  y0: { x: -1.72, y: 0, z: 2.75, v: 6.2, dur: [-.95, 2.35] }, y1: { x: 0, y: 0, z: 3.05, v: 6.4, dur: [0, 2.25] }, y2: { x: 1.72, y: 0, z: 2.75, v: 6.2, dur: [.95, 2.35] },
};
// gor: kaç ayrı gözü var, ses: ne kadar gürültü çıkarır, cikan: içinden çıkabilecekler [biçim, söz]
export const ESYA = {
  tablo: { yer: "d", goz: 1, ses: .7, cikan: [["kagit", "Arkasında 1994 takvimi."], ["dugme", "Çivi düştü, tablo durdu."]] }, saat: { yer: "d", goz: 1, ses: 1.35, cikan: [["kus", "Guguk! Saat hâlâ dün."], ["kus", "Kuş da emekli olmuş."]] }, ayna: { yer: "d", goz: 1, ses: .7, cikan: [["dugme", "Aynanın arkası toz."], ["kagit", "Not: gülümse biraz."]] },
  dolap: { yer: "b", goz: 2, ses: 1.15, cikan: [["corap", "Tek çorap. Eşi firarda."], ["semsiye", "Kayıp şemsiye buradaymış."], ["teneke", "Naftalin. Hem de çok."]] }, buzdolabi: { yer: "b", goz: 2, ses: 1.05, cikan: [["kap", "Dondurma kutusu, içi sarma."], ["simit", "Salı gününden simit."], ["kap", "Üç kap yoğurt, hepsi salça."]] }, kitaplik: { yer: "b", goz: 2, ses: 1.15, cikan: [["kagit", "Kitap arası kurutulmuş gül."], ["kagit", "Ayraç: 12. sayfada kalmış."], ["ordek", "Rafta ördek. Sebebi belirsiz."]] },
  koltuk: { yer: "o", goz: 2, ses: .55, cikan: [["kumanda", "Kumanda! İki aydır kayıp."], ["simit", "Yastık altı simidi."], ["dugme", "Bir avuç düğme."]] }, cekmece: { yer: "o", goz: 2, ses: 1, cikan: [["ampul", "Yedek ampul, o da patlak."], ["kagit", "Eski fatura. Ödenmemiş."], ["teneke", "Bin tane paket lastiği."]] }, tv: { yer: "o", goz: 1, ses: 1, cikan: [["kumanda", "Kumandanın pili yok."], ["kap", "Kaset: Düğün 1991."]] },
  sandik: { yer: "m", goz: 1, ses: 1.15, cikan: [["corap", "Çeyizlik çorap, hiç giyilmemiş."], ["ordek", "Lastik ördek. Çok ciddi bakıyor."]] }, sehpa: { yer: "m", goz: 1, ses: .9, cikan: [["teneke", "Kurabiye kutusu, içi dikiş."], ["kagit", "Bulmaca: 7 harfli, bitmemiş."]] },
  hali: { yer: "h", goz: 1, ses: .5, cikan: [["dugme", "Halı altı: düğme ve pişmanlık."], ["kagit", "Süpürülmüş bir fatura."]] },
  sepet: { yer: "y", goz: 1, ses: .7, cikan: [["kedi", "Kedi varmış. Rahatsız oldu."], ["corap", "Kirli çorap. Kapat, kapat."]] }, kutu: { yer: "y", goz: 1, ses: .85, cikan: [["ordek", "Lastik ördek. Vak."], ["kutucuk", "Kutunun içinden kutu çıktı."]] }, saksi: { yer: "y", goz: 1, ses: .8, cikan: [["dugme", "Solucan selam verdi."], ["ampul", "Ampul dikmişler. Tutmamış."]] }, cizme: { yer: "y", goz: 1, ses: .8, cikan: [["corap", "Çizmeden çorap çıktı."], ["cakil", "Bir çakıl, geçen yazdan."]] },
};
const MINIK = ["atm", "Minik ATM! İçinde minik biri."]; // çok seyrek çıkan sürpriz
export const uzaklik = (a, b) => Math.hypot(a.x - b.x, a.v - b.v);
export const isiSinifi = u => u < 2.9 ? "sicak" : u < 4.2 ? "ilik" : "soguk";
function odaKur(o) {
  const { z } = o, adlar = yer => karistir(o, Object.keys(ESYA).filter(k => ESYA[k].yer === yer)), d = adlar("d"), b = adlar("b"), k = adlar("o"), m = adlar("m"), y = adlar("y");
  const es = { d0: d[0], d1: d[1], d2: d[2], b0: b[0], b1: b[1], o0: k[0], o1: m[0], o2: k[1], h: "hali", y0: y[0], y1: y[1], y2: y[2] }, cikar = karistir(o, ["d0", "d1", "d2", "o1", "y0", "y1", "y2"]).slice(0, 12 - z.esya);
  const esyalar = Object.keys(es).filter(q => !cikar.includes(q)).map((yuva, no) => { const ad = es[yuva], goz = ESYA[ad].goz > 1 && rnd(o) < z.cift ? 2 : 1, soz = karistir(o, ESYA[ad].cikan), { x, y, z: Z, v } = YUVA[yuva]; return { no, ad, yuva, x, y, z: Z, v, goz, acilan: 0, cikan: Array.from({ length: goz }, (_, i) => { const p = rnd(o), c = p < .035 ? MINIK : soz[i]; return p < .8 && c ? { ne: c[0], soz: c[1] } : null; }) }; });
  const e = Math.floor(rnd(o) * esyalar.length); o.oda = { esyalar, sakli: { esya: e, goz: Math.floor(rnd(o) * esyalar[e].goz) }, adam: { x: 0, z: 1.9, yol: [], hedef: null, is: null, sira: null }, once: null, bos: 0 };
}
// Yan yana duran mobilyaların arasından, ortadaki sehpanın çevresinden dolaşır
const ON = .15, ARKA = -1.45, ORTA = -.65;
function yolBul(a, [x, z]) {
  const yol = [], arada = a.z < ON && a.z > ARKA && Math.abs(a.x) > .6, on = z > ORTA; if (arada) yol.push([a.x, on ? ON : ARKA]);
  else if (a.z > ORTA !== on) { const s = Math.abs(a.x - .8) + Math.abs(x - .8) <= Math.abs(a.x + .8) + Math.abs(x + .8) ? .8 : -.8; yol.push([s, on ? ARKA : ON], [s, on ? ON : ARKA]); }
  return [...yol, [x, z]];
}

export function kur(tohum, seviye, veri) {
  const v = veri && typeof veri === "object" ? veri : {}, s = Math.round(sinir(seviye, 0, EN_ZOR, 0)), ad = x => typeof x === "string" && x.trim() ? x.trim().slice(0, 24) : null;
  const o = { tohum: sinir(tohum, -2147483648, 2147483647, 1) | 0, seviye: s, z: ayar(s), ara: ad(v.ara) ?? "defter", sakin: v.sakin === true, gorevli: ad(v.gorevli) ?? "Komşu", evre: "bina", t: 0, gecen: 0, sayac: 0, hak: HAK, gurultu: 0, donuk: 0, sonDokunus: -9, kazandi: false, tur: 1, bekle: 0, karanlik: false, adam: { kat: -1, x: 0, hedef: null, bekle: 0 } };
  if (o.sakin) o.z.sure = Math.round(o.z.sure * 1.05); for (let i = 0; i < 3; i++) rnd(o);
  binaKur(o, Math.round(sinir(v.ipucuSayisi, 1, 3, s < 2 ? 1 : s < 6 ? 2 : 3))); odaKur(o); return o;
}
export const kalan = o => Math.max(0, o.z.sure - o.gecen);
function bitir(o, kazandi, neden, ol) { o.evre = "son"; o.sayac = SON; o.kazandi = kazandi; ol.push({ tur: "son", kazandi, neden }); }
const derece = o => !o.kazandi ? 0 : o.hak === HAK && kalan(o) >= o.z.sure * .25 ? 3 : o.hak > 1 ? 2 : 1;

export function daireyeDokun(o, i) {
  if (o.evre !== "bina" || !Number.isInteger(i) || !o.daireler[i]) return []; const d = o.daireler[i]; if (d.denendi) return [{ tur: "denenmis", daire: i }];
  o.adam.hedef = i; return [{ tur: "secildi", daire: i }];
}
export function esyayaDokun(o, i) {
  if (o.evre !== "oda" || !Number.isInteger(i) || !o.oda.esyalar[i] || o.donuk > 0 || o.bekle > 0) return []; const e = o.oda.esyalar[i], a = o.oda.adam; if (e.acilan >= e.goz) return [{ tur: "bakilmis", esya: i }];
  if (o.sakin && o.t - o.sonDokunus < .4) o.gurultu += .1; o.sonDokunus = o.t; // telaş da ses çıkarır
  if (a.is) { if (a.is.esya !== i || e.goz - e.acilan > 1) a.sira = i; } else yonel(o, i); return [{ tur: "secildi", esya: i }];
}
function yonel(o, i) { const a = o.oda.adam; a.hedef = i; a.yol = yolBul(a, YUVA[o.oda.esyalar[i].yuva].dur); }

export function ilerle(o, dt) {
  dt = sinir(dt, 0, .25, 0); if (!dt || o.evre === "bitti") return []; const ol = []; o.t += dt;
  if (o.evre === "son") { if ((o.sayac -= dt) <= 0) { o.evre = "bitti"; const kz = o.kazandi; ol.push({ tur: "bitti", kazandi: kz, derece: derece(o), puan: kz ? o.hak : 0 }); } return ol; }
  if (o.evre === "giris") { if ((o.sayac -= dt) <= 0) { o.evre = "oda"; ol.push({ tur: "oda" }); } return ol; }
  o.gecen += dt; (o.evre === "bina" ? binada : odada)(o, dt, ol); if ((o.evre === "bina" || o.evre === "oda") && o.gecen >= o.z.sure) bitir(o, false, "sure", ol); return ol;
}
const git = (a, b, en) => a + Math.max(-en, Math.min(en, b - a));
function binada(o, dt, ol) {
  const a = o.adam; if ((a.bekle -= dt) > 0 || a.hedef === null) return; const d = o.daireler[a.hedef], yan = d.yan ? 1 : -1;
  if (a.kat !== d.kat) { if (a.x) a.x = git(a.x, 0, YAN_HIZ * dt); else a.kat = git(a.kat, d.kat, KAT_HIZ * dt); return; }
  a.x = git(a.x, yan, YAN_HIZ * dt); if (a.x !== yan) return; a.hedef = null; d.denendi = true;
  if (d.no === o.dogru) { o.evre = "giris"; o.sayac = GIRIS; ol.push({ tur: "dogru", daire: d.no }); return; }
  o.hak--; a.bekle = .7; ol.push({ tur: "yanlis", daire: d.no, soz: d.soz, hak: o.hak }); if (!o.hak) bitir(o, false, "hak", ol);
}
function odada(o, dt, ol) {
  const { oda } = o, a = oda.adam, { esyalar, sakli } = oda; if (o.sakin) o.gurultu = Math.max(0, o.gurultu - o.z.sonum * dt); if (o.donuk > 0) { o.donuk -= dt; return; } if (o.bekle > 0) { o.bekle -= dt; return; }
  if (a.is) { if ((a.is.t += dt) < ACMA) return; const e = esyalar[a.is.esya]; a.is = null; acildi(o, e, ol); if (o.evre !== "oda" || o.donuk > 0) return; if (a.sira !== null) { const i = a.sira; a.sira = null; if (esyalar[i].acilan < esyalar[i].goz) yonel(o, i); } return; }
  if (a.hedef === null) return; let yol = ODA_HIZ * dt;
  while (yol > 0 && a.yol.length) { const [x, z] = a.yol[0], u = Math.hypot(x - a.x, z - a.z); if (u <= yol) { a.x = x; a.z = z; a.yol.shift(); yol -= u; } else { a.x += (x - a.x) / u * yol; a.z += (z - a.z) / u * yol; yol = 0; } }
  if (!a.yol.length) { a.is = { esya: a.hedef, t: 0 }; a.hedef = null; ol.push({ tur: "aciliyor", esya: a.is.esya }); if (o.sakin) { o.gurultu += o.z.gurultu * ESYA[esyalar[a.is.esya].ad].ses; if (o.gurultu >= 1) uyandi(o, ol); } }
  function uyandi(o, ol) { a.is = null; a.sira = null; o.hak--; o.donuk = DONMA; o.gurultu = .25; ol.push({ tur: "uyandi", hak: o.hak }); if (!o.hak) bitir(o, false, "uyandi", ol); }
}
// Üç arama: aranan, sonra ışık sönünce eşi, sonra ışık gelince kapıyı açan komşunun çorabı. Her aramada sıcak soğuk baştan başlar
function sonrakiTur(o, ilk, ol) {
  const { oda } = o, bos = oda.esyalar.filter(e => e.acilan < e.goz), uzak = bos.filter(e => uzaklik(e, ilk) > 2.5), h = (uzak.length ? sec(o, uzak) : sec(o, bos)); if (!h) return false;
  o.tur++; o.karanlik = o.tur === 2; o.bekle = o.karanlik ? KARARMA : KOMSU; o.gurultu = Math.min(o.gurultu, .2); oda.sakli = { esya: h.no, goz: h.acilan + Math.floor(rnd(o) * (h.goz - h.acilan)) }; oda.once = null; oda.bos = 0; oda.adam.hedef = oda.adam.sira = null; oda.adam.yol = [];
  ol.push({ tur: "ilk", esya: ilk.no }, { tur: o.karanlik ? "karanlik" : "komsu" }); return true;
}
function acildi(o, e, ol) {
  const { oda } = o, { sakli } = oda, h = oda.esyalar[sakli.esya], n = e.acilan++; if (e === h && n === sakli.goz) { oda.bulunan = e.no; if (o.tur < TUR && sonrakiTur(o, e, ol)) return; ol.push({ tur: "bulundu", esya: e.no }); bitir(o, true, "buldu", ol); return; }
  const u = uzaklik(e, h), f = oda.once === null ? 0 : u - oda.once; ol.push({ tur: "acildi", esya: e.no, cikan: e.cikan[n], isi: o.z.isi ? isiSinifi(u) : null, fark: oda.once === null ? null : f < -.25 ? "yakin" : f > .25 ? "uzak" : "ayni", sicaklik: Math.max(0, 1 - u / 7.3), burada: e === h }); oda.once = u;
  if (++oda.bos >= o.z.yardim && oda.bos % 2 === 0) ol.push({ tur: "kipirda", esya: h.no }); // çok arayana eşya kendini belli eder
}
