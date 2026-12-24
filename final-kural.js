// Dört sonun sırası ve saati: hangi saniyede ne olur. Çizim bilmez, final.js çizer
export const SON = ["koltuk", "kapak", "sandik", "tekne"], SURE = { koltuk: 7.8, kapak: 7.6, sandik: 7.4, tekne: 7.6 };
export const EKRAN = 12, SIRA = [2, 1, 3, 0, 4], ATAN = 5, HIZLI = .45; // ekran sayısı, kapakların açılış sırası (ortadan dışa), sandığa para atan, dokununca girişin toplanma süresi
const sinir = (x, a, b) => Math.max(a, Math.min(b, x)), yum = (t, a, b) => { t = sinir((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, dizi = (n, f) => Array.from({ length: n }, (_, i) => f(i)), metin = (x, boy, yok) => typeof x === "string" && x.trim() ? x.trim().slice(0, boy) : yok;
const AC = i => .55 + SIRA.indexOf(i) * .58; // i. ATM'nin kapağı bu saniyede oynar

// [saniye, ses, değer]. Dokunup atlayınca yalnız sonuncusu çalar
export const SES = {
  koltuk: [[1.15, "lamba"], [1.6, "makine"], [2.5, "geri"], [5.2, "lamba"], [6.5, "gece"]],
  kapak: [...SIRA.map((i, n) => [AC(i), "kat", n + 1]), [4.6, "alkis", 3]],
  sandik: [...dizi(ATAN, k => [1.35 + k * .42, "bozuk"]), [4.35, "hedefe"], [5.2, "tam", 6], [6.4, "kedi_mirladi"]],
  tekne: [[.5, "banknot", 1], [1.4, "banknot", 3], [2.5, "banknot", 5], [4.35, "mufettis"], [5.5, "ihtar"]],
};

// Eksik ya da bozuk bilgi sahneyi durdurmaz: yerine makul olanı konur
const DISARI = new Set(["sen", "faks", "sahip", "mudur", "mufettis", "yeni", "dekont"]); // kutlamaya gelmeyenler
export function temizle(v) {
  v = v && typeof v === "object" ? v : {}; return { son: SON.includes(v.son) ? v.son : "koltuk", kedi: !!v.kedi, icat: metin(v.icat, 20, null), banka: metin(v.banka, 26, "Köy Sandığı"), tanidik: [...new Set(Array.isArray(v.tanidik) ? v.tanidik.filter(k => typeof k === "string" && k && !DISARI.has(k)) : [])] };
}
// Sahneye çıkacak n kişi: önce oyuncunun tanıdıkları, yer kalırsa yedekler
export const kadro = (tanidik, yedek, n, varMi = () => true) => [...new Set([...tanidik, ...yedek])].filter(varMi).slice(0, n);

// O anki durum: hepsi 0'dan 1'e gider ve geri gelmez. Süre bitince hepsi 1'dir, sahne kendi küçük hareketleriyle yaşar
const AN = {
  // yan: ekran açıldı, don: koltuk ekranlara döndü, yak: kamera yaklaştı, bak: ekrandaki adam başını kaldırdı, dus: Genel Müdür başını eğdi
  koltuk: t => ({ yan: dizi(EKRAN, i => yum(t, 1.15 + (i * 5 % EKRAN) * .1, 1.3 + (i * 5 % EKRAN) * .1)), don: yum(t, 2.5, 4.1), yak: yum(t, 2.3, 6.4), serin: yum(t, 1.6, 5.4), bak: dizi(EKRAN, i => yum(t, 4.9 + (i * 7 % EKRAN) * .07, 5.2 + (i * 7 % EKRAN) * .07)), dus: yum(t, 6.3, 7.5) }),
  // ac: kapak kalktı, cik: insan çıktı, geril: gerindi, el: el sallıyor, uzak: kamera açıldı, kutla: konfeti ve alkış
  kapak: t => ({ ac: dizi(5, i => sinir((t - AC(i)) / .55, 0, 1)), cik: dizi(5, i => yum(t, AC(i) + .35, AC(i) + 1.0)), geril: dizi(5, i => sinir((t - AC(i) - .95) / 1.25, 0, 1)), el: dizi(5, i => yum(t, AC(i) + 2.05, AC(i) + 2.4)), uzak: yum(t, .9, 5.3), kutla: yum(t, 4.5, 5.0) }),
  // uzak: kamera kalktı, at: k. komşunun parası sandığa girdi, kalk: adam sandığın ardından yükseldi, anahtar: anahtar havada, bardak: çaylar kalktı
  sandik: t => ({ uzak: yum(t, .5, 4.6), at: dizi(ATAN, k => sinir((t - .8 - k * .42) / .62, 0, 1)), kalk: yum(t, 3.2, 3.9), anahtar: yum(t, 3.95, 4.45), bardak: yum(t, 4.8, 5.4) }),
  // uzak: kamera açıldı, indir: gazete indi, bak: adam yanına baktı, sok: dondu kaldı, polis: kıyıdaki ışıklar
  tekne: t => ({ uzak: yum(t, 1.5, 4.1), indir: yum(t, 4.1, 4.9), bak: yum(t, 4.8, 5.15), sok: yum(t, 5.15, 5.4), polis: yum(t, 5.1, 6.3) }),
};
export const an = (son, t) => AN[son](t);

export function kur(veri) { const v = temizle(veri); return { v, sure: SURE[v.son], ses: SES[v.son], t: 0, k: 0, hiz: 1, hazir: false }; }
export function ilerle(o, dt) {
  const ol = []; if (!(dt > 0)) return ol; const kalan = o.sure - o.t, gercek = kalan > 0 ? Math.min(dt, kalan / o.hiz) : 0; o.t += gercek * o.hiz + (dt - gercek); if (dt >= gercek && kalan > 0 && dt * o.hiz >= kalan) o.t = Math.max(o.t, o.sure);
  while (o.k < o.ses.length && o.t >= o.ses[o.k][0]) { const [, ad, x] = o.ses[o.k++]; if (o.hiz === 1 || o.k === o.ses.length) ol.push({ tur: "ses", ad, x }); }
  if (!o.hazir && o.t >= o.sure) { o.hazir = true; ol.push({ tur: "hazir" }); } return ol;
}
// İlk dokunuş: konuşma hemen açılabilir, giriş yarım saniyede toplanır
export function atla(o) { if (o.hazir) return []; o.hazir = true; o.hiz = Math.max(1.0001, (o.sure - o.t) / HIZLI); return [{ tur: "hazir" }]; }

// Sahne 390x844'e ve altta %30 panele göre kurulu. Dar ekranda açı büyür ki yanlar kesilmesin; panel yükselirse sahne yukarı toplanır
export function kadraj(w, h, tan, panel) {
  if (!(w > 0 && h > 0)) return { tan, kay: 0 }; let k = Math.max(1, 390 / 844 / (w / h)); const p = Number.isFinite(panel) ? sinir(panel, 0, h * .7) : 0, s = Math.max(1, .65 * h / (h - p - .02 * h)); return { tan: tan * k * s, kay: Math.round(h / 2 * (1 - 1 / s)) };
}
