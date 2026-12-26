// Dükkân sayfası: üstte seçim, ortada "şimdi böyle, alınca böyle", altında bölgenin rafı ve altınla alınanlar. Üç boyutlu oda mekan.js'te
// Buradaki bütün sayılar kurallardan ve ekonomi.json'dan okunur. Karta ya da odadaki ürüne dokunmak yalnız seçer, para AL'a basınca gider
import * as K from "./kurallar.js";
export const ALTINLI = { sigorta: ["Çanta sigortası", "Yolda çalınanın yarısı geri gelir"], reklamsiz: ["Reklamsız", "Ödülü reklam izlemeden alırsın"] };
const yakin = (x, b = 0) => x.toLocaleString("tr-TR", { maximumFractionDigits: b }), sn = x => `${yakin(x, 1)} sn`, lopa = x => `${yakin(x)} Lopa`, yuzde = x => `%${yakin(x * 100)}`;

// Bölgenin basamakları sırayla: alınan (hangisini seçtiysen o), şimdiki, sonrakiler
export function raf(E, s) {
  return E.subeler[s.sube].basamaklar.map(([fiyat, ...kod], i) => { const alinan = kod.filter(k => s.takili[k]), yeni = kod.filter(k => !s.takili[k]);
    return i < s.basamak ? { hal: "senin", fiyat, kod: alinan.length ? alinan : kod.slice(0, 1) } : { hal: i === s.basamak ? "simdi" : "sonra", fiyat, kod: yeni.length ? yeni : kod }; });
}

// Aletin getirdiği fark: [ne, aletsiz, aletle, "uyar"]. İki hâl aynı çıkarsa (hız sınırına dayanmışsa) satır yazılmaz. Yorgunluk geçicidir, dinlenmiş hâli yazılır
export function fark(E, s, kod) {
  const A = { ...s, enerji: 100, takili: { ...s.takili, [kod]: false } }, B = { ...A, takili: { ...s.takili, [kod]: true } }, kim = E.subeler[s.sube].calisan, satir = (ne, ad, yaz) => [ne, yaz(K.deger(E, A, ad)), yaz(K.deger(E, B, ad))];
  const hiz = () => [satir("Müşteriye gidiş", "yurume_sn", sn), ["Hız primi", yuzde(K.hizPrimi(E, A)), yuzde(K.hizPrimi(E, B))]], gelen = () => satir("Yeni müşteri", "musteri_araligi_sn", x => `${yakin(x, 1)} sn'de bir`), buyuk = () => satir("En büyük tutar", "limit", lopa), bakar = ne => [`${kim} ${ne}`, "bakmaz", "bakar"], sahte = ne => [[ne, "gelmez", "gelir", "uyar"], ["Yakalarsan", "yok", `+${lopa(E.yatirma.gizli_odulu)}`]];
  const L = { roket: hiz, boru: hiz,
    eldiven: () => [["Dört tane 20'lik", "4 dokunuş", "1 dokunuş"]], ekip: () => [gelen(), ["OTO düğmesi", "yok", "var"]],
    tabela: () => [gelen(), buyuk()], cerceve: () => [buyuk()], kaset: () => [satir("Rafta her desteden", "kaset_adedi", x => `${x} tane`), buyuk()],
    makine: () => [["Tutarı sayan", "sen", "makine"]], dedektor: () => [["Yatırılanı ayıklayan", "sen", "makine"], ["Banknot başına", "elle", sn(E.dedektor.banknot_sn)]], okuyucu: () => [["Şifreye, IBAN'a bakan", "sen", "makine"], ["Bir evrak", "elle", sn(E.okuyucu.sn)]],
    buyutec: () => sahte("Usta işi sahteler"), morlamba: () => sahte("Kusursuz sahteler"),
    cay: () => [satir(`${kim}, bir müşteri`, "islem_sn", sn)], kurs: () => [bakar("para yatırana")], evrak: () => [bakar("havaleye, borca")], dil: () => [bakar("turiste")],
    pano: () => [["Her işlemde reklam", lopa(0), lopa(E.reklam.pano)]], zirhli: () => [["Akşam çantası", "sen taşırsın", "araç taşır"], ["Yolda hırsız", "çıkabilir", "çıkmaz"]], cevirici: () => [["Dövizin Lopa'sı", "yazmaz", "yazar"]],
    kavanoz: () => [satir("Bahşiş", "seri_adedi", x => `${x} işlemde bir`), satir("Bir bahşiş", "seri_bahsisi", lopa)],
    sigorta: () => [["Yolda çalınan", "hepsi gider", "yarısı döner"]], reklamsiz: () => [["Ödülden önce reklam", sn(E.reklam.izleme_sn), "yok"]] };
  return (Object.hasOwn(L, kod) ? L[kod]() : []).filter(([, a, b]) => a !== b);
}

// Rafın hepsi alındıysa sırada ne var: i bölgenin sırası, yer haritada gösterilecek işaret
export function sonrasi(E, s) {
  const S = E.subeler[s.sube], son = E.subeler.length - 1, d = K.terfiDurumu(E, s), kalan = i => E.subeler[i].basamaklar.length - (s.yerler?.[i]?.basamak ?? E.subeler[i].basamaklar.length), acik = E.subeler.map((_, i) => i).filter(i => i !== s.sube && i <= s.acikBolge && kalan(i) > 0);
  if (acik.length) { const i = acik.find(i => i > s.sube) ?? acik[0]; return { i, baslik: `Sırada ${E.subeler[i].ad}`, yazi: `Orada ${kalan(i)} alet daha var, otobüsle geç`, yer: "otobus" }; }
  if (s.mudur || d === "mudur") return { baslik: "Bütün raflar bitti", yazi: "Her bölgenin aletleri senin" };
  const n = s.sube < s.acikBolge ? s.acikBolge + 1 : s.sube + 1, ad = n > son ? "Genel Müdürlük" : E.subeler[n].ad, i = n > son ? undefined : n, eksik = S.atmler.length - s.atm[s.sube], yeni = i === undefined ? "" : `${E.subeler[i].basamaklar.length} yeni alet`;
  if (d === "geride") return { i, baslik: `Sırada ${ad}`, yazi: `Önce ${E.subeler[s.acikBolge].ad} bitsin, otobüsle dön`, yer: "otobus" };
  return d === "atm" ? { i, baslik: `Sırada ${ad}`, yazi: `${yeni ? yeni + " var. " : ""}Önce burada ${eksik} ATM daha kur`, yer: `atm${s.atm[s.sube]}` } : { i, baslik: `Sırada ${ad}`, yazi: `${yeni ? yeni + ", " : ""}otobüs seni bekliyor`.replace(/^o/, "O"), yer: "otobus" };
}

// Ödenen para sayaçtan dükkâncıya uçar
function paraDus($, nereye, n, altin) {
  const kap = $("ucanlar"), sayac = $(altin ? "altinSay" : "para"); if (!nereye || !kap.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return; const O = $("oyun").getBoundingClientRect(), h = sayac.getBoundingClientRect(), x = h.left - O.left + h.width / 2, y = h.top - O.top + h.height / 2, [X, Y] = nereye;
  sayac.animate([{ transform: "scale(1)" }, { transform: "scale(.86)" }, { transform: "scale(1)" }], { duration: 260 });
  for (let i = 0; i < n; i++) { const e = document.createElement("i"), a = (i / Math.max(1, n - 1) - .5) * 70; e.className = "madeni"; kap.append(e); e.animate([{ transform: `translate(${x}px,${y}px) scale(.5)`, opacity: 0 }, { transform: `translate(${x + (X - x) * .4 + a}px,${y + (Y - y) * .3 + 26}px) scale(1.25) rotateY(260deg)`, opacity: 1, offset: .4, easing: "cubic-bezier(.5,0,.9,.6)" }, { transform: `translate(${X + a * .25}px,${Y}px) scale(.7) rotateY(720deg)`, opacity: 1 }], { duration: 560 + i * 60, easing: "cubic-bezier(.2,.8,.4,1)", fill: "both" }).onfinish = () => e.remove(); setTimeout(() => e.remove(), 1700); }
}

// Alınan aletin çevresinde yıldızlar açılır
function parla($, orta) {
  const kap = $("ucanlar"); if (!orta || !kap.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return; const [x, y] = orta;
  for (let i = 0; i < 12; i++) { const e = document.createElement("i"), a = i / 12 * Math.PI * 2 + .2, r = i % 2 ? 58 : 84, boy = i % 2 ? .7 : 1.15, yer = (q, b, d) => `translate(${x + Math.cos(a) * r * q}px,${y + Math.sin(a) * r * q * .8}px) scale(${b}) rotate(${d}deg)`; e.className = `yildiz${i % 3 ? "" : " ak"}`; kap.append(e); e.animate([{ transform: yer(.25, .2, 0), opacity: 1 }, { transform: yer(.85, boy, 70), opacity: 1, offset: .45 }, { transform: yer(1.1, 0, 140), opacity: 1 }], { duration: 760 + i % 3 * 110, easing: "cubic-bezier(.15,.8,.4,1)", fill: "both" }).onfinish = () => e.remove(); setTimeout(() => e.remove(), 1500); }
}

// mekan: oda. goster(yer): dükkândan çıkılır, haritada o yer işaretlenir. sure: sevinç, ara: yeni aletin düğmesi açılmadan önce parmağın durduğu süre, ms
export function dukkanKur({ $, E, el, sahne, cal, yaz, al, isle, kaydet, ucur, metin, KART, mekan, goster, sure = 1750, ara = 450 }) {
  let secili = null, donuk = null, no = 0, sira = [], ceker = false, kartEl = [], rafEl = [], altinEl = [], kilit = 0, saat, yut = false; const odaResmi = {}, altinMi = k => Object.hasOwn(ALTINLI, k), isim = k => altinMi(k) ? ALTINLI[k][0] : metin(KART[k][0]), soz = k => altinMi(k) ? ALTINLI[k][1] : metin(KART[k][1]).split(". ")[0];
  // Resimler sırayla çekilir: ilk ikisi hemen, gerisi araya kare girerek. Hepsi birden çekilirse telefonda sayfa takılır
  // k: aletin kodu ya da { tur: "bolge" | "calisan", i }. Altınlıların, bölge yapısının ve oranın çalışanının modeli odadadır
  const resim = k => typeof k === "object" ? odaResmi[k.tur + k.i] ||= mekan.resim?.(k) || (k.tur === "bolge" ? sahne.krokiResmi(k.i, al().atm[k.i]) : sahne.resim("ekip")) : altinMi(k) ? odaResmi[k] ||= mekan.resim?.(k) ?? "" : sahne.resim(k), cek = () => { const x = sira.shift(); if (!x) { ceker = false; return; } const r = resim(x[1]); if (r) x[0].src = r; setTimeout(cek, 24); };
  const resimli = (k, hemen) => { const im = el("img"); im.alt = ""; if (hemen) im.src = resim(k); else sira.push([im, k]); return im; };
  // Seçilenin her şeyi: hal "al", "eksik", "senin" ya da sırası gelmemiş "sonra"
  function bilgi(k) {
    if (!k) return null; const s = al(); if (altinMi(k)) { const fiyat = E.magaza[k]; return { k, altin: true, fiyat, elde: s.altin, hal: s.sahip[k] ? "senin" : s.altin >= fiyat ? "al" : "eksik" }; }
    const g = raf(E, s).find(x => x.kod.includes(k)), q = K.kartlar(E, s); return !g ? null : g.hal === "simdi" ? { k, fiyat: q.fiyat, elde: s.para, hal: s.para >= q.fiyat ? "al" : "eksik" } : { k, fiyat: g.fiyat, elde: s.para, hal: g.hal };
  }
  // Tezgâhta duranlar. yuva: odadaki yeri (0 ve 1 seçenekler, 4 tek seçenek, 2 ve 3 altın rafı). Alışveriş sırasında liste donar, ürün adama uçar
  function satirlar() {
    if (donuk) return donuk; const s = al(), q = K.kartlar(E, s), L = q?.secenek ?? [], on = L.length ? L.map((kod, i) => ({ tur: "alet", kod, ad: isim(kod), fiyat: q.fiyat, yeter: s.para >= q.fiyat, sec: true, yuva: L.length > 1 ? i : 4 })) : raf(E, s).filter(x => x.hal === "senin").slice(-2).map((x, i) => ({ tur: "alet", kod: x.kod[0], ad: isim(x.kod[0]), etiket: "Senin", yeter: true, vurgu: true, sec: true, yuva: i }));
    return [...on, ...Object.keys(ALTINLI).map((kod, i) => ({ tur: "alet", kod, ad: isim(kod), etiket: s.sahip[kod] ? "Senin" : `${E.magaza[kod]} altın`, yeter: !!s.sahip[kod] || s.altin >= E.magaza[kod], vurgu: !!s.sahip[kod], sec: true, yuva: 2 + i }))];
  }
  // Alımdan sonra sıradaki aletin düğmesi parmağın altında belirir. Parmak kalkıp ara kadar durmadan basmak sayılmaz
  const birak = () => { kilit = 0; clearTimeout(saat); $("dukkanAl").classList.remove("dur"); }, kilitle = () => { kilit = performance.now() + ara; $("dukkanAl").classList.add("dur"); clearTimeout(saat); saat = setTimeout(birak, ara); }, kilitli = () => !!donuk || performance.now() < kilit;
  const sec = k => { if (donuk || !k) return; birak(); secili = k; cal("dokun"); isaretle(); };

  function ciz() {
    const s = al(), q = K.kartlar(E, s), L = q?.secenek ?? [], S = E.subeler[s.sube], R = raf(E, s); sira = []; if (L.length === 1) secili ??= L[0];
    $("kartBaslik").textContent = L.length > 1 ? "İkisinden birini seç" : L.length ? "Sıradaki alet" : "Bütün aletler senin"; $("kartlar").className = L.length > 1 ? "iki" : L.length ? "tek" : "bitti";
    const kart = k => { const b = el("button", "mal"), f = el("b", "fiyat", yaz(q.fiyat)); f.append(el("i", "", " Lopa")); b.kod = k; b.append(resimli(k, true), el("h3", "", isim(k)), f); if (q.indirim) b.append(el("s", "", yaz(S.basamaklar[s.basamak][0]))); b.onclick = () => sec(k); return b; };
    kartEl = L.length ? L.map(kart) : [bolgeKarti(s)]; $("kartlar").replaceChildren(...kartEl.flatMap((x, i) => i ? [el("i", "yada", "ya da"), x] : [x]));
    rafBasligi(s);
    rafEl = R.map(x => { const b = el("button", `goz ${x.hal}${x.kod.length > 1 ? " cift" : ""}`), r = el("span"), em = el("em", "", x.hal === "senin" ? "Senin" : x.hal === "simdi" ? "Şimdi" : yaz(x.fiyat)); if (x.hal === "sonra") em.append(el("i", "", " Lopa")); b.kod = x.kod; b.em = em; b.resimler = x.kod.map(k => [resimli(k), k]); r.append(...b.resimler.map(q => q[0])); b.append(r, em); b.ariaLabel = `${x.kod.map(isim).join(" ya da ")}, ${x.hal === "senin" ? "senin" : `${yaz(x.fiyat)} Lopa`}`; b.onclick = () => sec(x.kod[(x.kod.indexOf(secili) + 1) % x.kod.length]); return b; }); $("raf").replaceChildren(...rafEl);
    altinEl = Object.keys(ALTINLI).map(k => { const var_ = !!s.sahip[k], b = el("button", `goz altinGoz${var_ ? " senin" : ""}`), y = el("span"), f = el("em", "", var_ ? "Senin" : `${E.magaza[k]} altın`); b.em = f; b.kod = [k]; y.append(resimli(k)); b.append(y, el("b", "", isim(k)), f); b.onclick = () => sec(k); return b; }); $("altinRaf").replaceChildren(...altinEl);
    isaretle(); mekan.tazele(); if (!ceker) { ceker = true; setTimeout(cek, 60); }
  }
  function rafBasligi(s) { $("dukkanPara").textContent = yaz(s.para); $("dukkanAltin").textContent = s.altin; const S = E.subeler[s.sube], eksik = s.sube === s.acikBolge ? K.aletEksik(E, s) : 0; $("rafBaslik").replaceChildren(el("span", "", `${S.ad} rafı`), el("small", "", eksik ? `Otobüs için ${eksik} alet daha` : `${s.basamak} / ${S.basamaklar.length} senin`)); }
  // Raf bitti: sıradaki bölgenin tanınan yapısı, oradaki çalışan ve aletler, ne yapılacağı. Bölge kalmadıysa müdürün yüzü
  function bolgeKarti(s) {
    const x = sonrasi(E, s), b = el("button", "mal"), y = el("div"), im = el("img", x.i === undefined ? "yuz" : `yer ${E.subeler[x.i].kod}`), g = el("span"); im.alt = ""; im.src = x.i === undefined ? sahne.portre("mudur") : resim({ tur: "bolge", i: x.i }); y.append(el("h3", "", x.baslik), el("p", "", x.yazi)); if (x.i !== undefined) { g.append(...E.subeler[x.i].basamaklar.slice(s.yerler?.[x.i]?.basamak ?? 0).map(q => resimli(q[1] === "ekip" ? { tur: "calisan", i: x.i } : q[1]))); y.append(g); } b.append(im, y); b.kod = null; b.onclick = () => { secili = null; cal("dokun"); isaretle(); }; return b;
  }

  // Seçim değişince: kartlar, raf, farkın yazıldığı kâğıt, AL düğmesi ve odadaki ürün
  function isaretle() {
    const s = al(), q = K.kartlar(E, s), L = q?.secenek ?? [], b = bilgi(secili), D = $("dukkanSoz"), A = $("dukkanAl"), onde = L.includes(secili);
    for (const x of kartEl) { x.classList.toggle("secili", !!x.kod && x.kod === secili); x.classList.toggle("sonuk", onde && x.kod !== secili); } for (const x of [...rafEl, ...altinEl]) x.classList.toggle("secili", !onde && x.kod.includes(secili));
    D.hidden = !b && L.length < 2; D.className = b ? onde && L.length > 1 ? L.indexOf(secili) ? "sag" : "sol" : "" : "ikiSoz";
    if (!b) D.replaceChildren(...L.map(k => el("p", "", soz(k)))); else { const p = el("p"), t = el("dl"), eski = b.hal === "senin"; p.append(el("span", "", soz(b.k))); t.append(el("dt", onde ? "tepe" : "tepe adi", !onde ? isim(b.k) : E.kartlar[b.k]?.kisisel ? "Her bölgede senin" : ""), el("dd", "tepe", eski ? "Önceden" : "Şimdi"), el("i"), el("dd", "tepe", eski ? "Artık" : "Alınca")); const F = fark(E, s, b.k); t.className = F.length < 2 ? "bir" : ""; for (const [ne, once, sonra, uyar] of F) t.append(el("dt", "", ne), el("dd", "once", once), el("i", uyar ? "ok uyar" : "ok"), el("dd", uyar ? "sonra uyar" : "sonra", sonra)); D.replaceChildren(p, t); tekSatir(p); }
    const v = b ?? (L.length ? { fiyat: q.fiyat, elde: s.para, hal: s.para >= q.fiyat ? "bekle" : "eksik" } : { hal: "bitti" }), birim = v.altin ? "altın" : "Lopa", eksik = Math.ceil(v.fiyat - v.elde), koy = (sinif, ...x) => { A.className = "ana " + sinif; A.replaceChildren(...x); }; A.disabled = v.hal !== "al" && v.hal !== "bitti";
    if (v.hal === "al") koy("al", el("span", "", "AL"), el("b", "", `${yaz(v.fiyat)} ${birim}`)); else if (v.hal === "bekle") koy("bekle", el("span", "", "Önce birini seç")); else if (v.hal === "senin") koy("bende", el("span", "", "Bu senin")); else if (v.hal === "sonra") koy("bekle", el("span", "", "Sırası gelince"), el("b", "", `${yaz(v.fiyat)} Lopa`));
    else if (v.hal === "bitti") koy("al git", el("span", "", sonrasi(E, s).yer ? "Haritada göster" : "Haritaya dön")); else { const u = el("u"); u.style.width = `${Math.max(0, Math.min(99, Math.floor(v.elde / v.fiyat * 100)))}%`; koy("birikim", u, el("span", "", `${yaz(eksik)} ${birim} eksik`), el("b", "", `${yaz(v.elde)} / ${yaz(v.fiyat)}`)); }
    mekan.sec(secili); sigdir();
  }
  // Uzunca cümle biraz küçülüp tek satıra sığar, sayfanın boyu seçime göre oynamaz. Çok uzunsa iki satır kalır
  function tekSatir(p) { p.style.whiteSpace = "nowrap"; const o = p.clientWidth / p.scrollWidth; if (o < 1) { const px = parseFloat(getComputedStyle(p).fontSize) * o; if (px >= 14) p.style.fontSize = `${Math.floor(px * 10) / 10}px`; else p.style.whiteSpace = ""; } }
  // Kısa ekranda sayfa kayar. Görünen kısım hep bir parçanın bitiminde durur, yarım kesilmiş göz ya da yazı olmaz
  function sigdir() {
    const d = $("dukkan"), t = d.firstElementChild; if (!t?.getBoundingClientRect || !mekan.acik()) return; d.style.maxHeight = ""; const sinir = d.clientHeight; if (t.scrollHeight <= sinir + 1) return; /* sayfa açılırken dönerek gelir: ekrandaki yere değil düzendeki yere bakılır */
    const L = [["dukkanAl", 7], ["rafBaslik", 2], ["raf", 4], ["altinBaslik", 1]].map(([i, pay]) => $(i).offsetTop + $(i).offsetHeight + pay).filter(x => x <= sinir); if (L.length) d.style.maxHeight = `${Math.max(...L) + d.offsetHeight - d.clientHeight}px`;
  }
  // Yazı tipi ve resimler geç gelince boy değişir, o zaman da ölçülür
  const yeniden = () => { if (!$("dukkan").hidden) sigdir(); }; globalThis.addEventListener?.("resize", yeniden); if (globalThis.ResizeObserver && $("dukkan").firstElementChild) new ResizeObserver(yeniden).observe($("dukkan").firstElementChild);

  // Para gider, ürün adamın eline uçar, kartın üstüne damga basılır; sevinç bitince sıradaki alet gelir
  function satinAl(tus) {
    const b = bilgi(secili), s = al(); if (!b) { const x = !K.kartlar(E, s)?.secenek.length && sonrasi(E, s); if (x) goster(x.yer ?? null); else cal("bos"); return; } if (b.hal !== "al") return cal("bos");
    const L = satirlar(), i = L.findIndex(x => x.kod === b.k), o = b.altin ? K.magazaAl(E, s, b.k) : K.kartAl(E, s, b.k), n = ++no; if (!o.length) return cal("bos"); donuk = L.map((x, j) => j === i ? { ...x, etiket: "Senin", yeter: true, vurgu: true } : x); isle(o); kaydet(); mekan.tazele(); mekan.aldi(i);
    ucur(`-${yaz(b.fiyat)} ${b.altin ? "altın" : "Lopa"}`, "kotu dus", sayacAlti(b.altin)); rafBasligi(s); paraDus($, eline(mekan.yeri("sahip")), Math.min(9, 5 + Math.floor(Math.sqrt(b.fiyat) / 6)), b.altin); /* düğme kapatılmaz, yoksa klavyenin odağı düşer */ $("dukkanAl").className = "ana aldi"; $("dukkanAl").replaceChildren(el("span", "", "Senin oldu!"));
    if (!b.altin) for (const x of kartEl) x.classList.add(x.kod === b.k ? "alindi" : "gitti"); for (const x of [...rafEl, ...altinEl]) if (x.kod.includes(b.k)) { x.classList.add("senin"); x.classList.add("alindi"); x.em.textContent = "Senin"; for (const [im, k] of x.resimler ?? []) im.hidden = k !== b.k; } setTimeout(() => { if (n === no) parla($, mekan.yeri("elde")); }, 420);
    setTimeout(() => { if (n !== no) return; donuk = null; secili = null; if ($("dukkan").hidden) return; ciz(); kilitle(); if (tus) kartEl[0].focus?.(); }, sure);
  }
  // Eksilen para, eksildiği sayacın hemen altında yazar: tezgâhtaki etiketlere ve yüzlere gelmez
  const eline = y => y && [y[0] - 6, y[1] + y[3] * .7], sayacAlti = altin => { const O = $("oyun").getBoundingClientRect?.(), h = $(altin ? "altinSay" : "para").getBoundingClientRect?.(); return O && h?.width ? [Math.min(96, h.left - O.left + h.width / 2), h.bottom - O.top + 40] : [80, 90]; };
  $("dukkanAl").onpointerdown = () => { yut = kilitli(); if (yut && !donuk) kilitle(); }; $("dukkanAl").onclick = e => { const bos = kilitli() || yut && e?.detail > 0; yut = false; if (!bos) satinAl(e?.detail === 0); else if (!donuk) kilitle(); };
  return { ciz, satirlar, is(ac) { no++; donuk = null; secili = null; birak(); return { kim: "kisi3", ac, satirlar, dokun: i => sec(satirlar()[i]?.kod) }; } };
}
