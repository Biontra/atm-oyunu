// Bölge işlerinin paneli: para bozma, kumbara tepsisi, yutulan kartlar, makine sesi, küçük avans. Kurallar bolge-is.js'te, bozukluk çizimi bozukluk.js'te
import * as B from "./bolge-is.js";
import { paraCiz, serpme, tepsiCiz, vurulan, YARI } from "./bozukluk.js";
const el = (tur, sinif, yazi) => { const e = document.createElement(tur); if (sinif) e.className = sinif; if (yazi !== undefined) e.textContent = yazi; return e; };
const SON = { a: "ı", ı: "ı", e: "i", i: "i", o: "u", u: "u", ö: "ü", ü: "ü" }, iyelik = ad => { const k = ad.toLocaleLowerCase("tr"), u = SON[[...k].findLast(x => x in SON)]; return `${ad}'${k.at(-1) in SON ? "n" : ""}${u}n`; };
const DURUM = { odedi: "ödedi", gec: "geç ödedi", duruyor: "duruyor" };
// Bu değişince panel yeniden kurulur: müşteri, tepsinin dizilmesi, paranın neye yettiği
export const panelAnahtari = (m, para) => `${m.no}/${m.kumbara?.dizildi ?? ""}/${m.is === "veresiye" ? [1, 2].filter(c => para >= B.verilecek(m, c)) : ""}`;
export const EKRAN = { boz: m => [String(m.tutar), "LOPA BOZDURUYOR", "#8fd0ff"], kumbara: m => m.kumbara.dizildi ? ["SAYILDI", "TOPLAMI SEN VER", "#8ff0b0"] : ["KUMBARA", "BOZUK SAYDIRIYOR", "#ffc861"], kart: () => ["KARTIM?", "MAKİNE YUTTU", "#9fe0c0"], ses: () => ["SORU", "CEVAP BEKLİYOR", "#ffc861"], veresiye: m => [String(m.istek), "AVANS İSTİYOR", "#ffb08a"], not: () => ["FİŞ", "BİR SATIR YAZ", "#fff3d6"] };
export const YOLDA = { boz: "BOZULUYOR", kumbara: "PARA YOLDA", kart: "KARTA BAKILDI", ses: "CEVAP VERİLDİ", veresiye: "AVANS YAZILDI", not: "FİŞ YAZILIYOR" };

// Kumbara tepsisi: 340 birim en. Parça sayısı arttıkça tepsi uzar, ayrılanlar altındaki göze gider, dizilenler sıra sıra durur
const EN = 340, GOZ = 40, SIRA = 41, tepsiBoy = n => n > 21 ? 196 : n > 15 ? 172 : 146;
function hedefler(k) { const n = k.p.length, boy = tepsiBoy(n), Y = serpme(k.p, k.tohum, EN, boy); if (!k.dizildi) { k.cikan.forEach((i, j) => Y[i] = { ...Y[i], x: 112 + j * 34, y: boy + 5 + GOZ / 2 - 2, r: YARI[k.p[i]] * .78 }); return Y; }
  B.dizi(k).forEach(([d, kac], s) => { let j = 0; const ara = Math.min(YARI[d] * 1.1, 208 / Math.max(1, kac - 1)); k.p.forEach((x, i) => { if (x === d) Y[i] = { r: YARI[d] * .84, x: 28 + j++ * ara, y: 20 + s * SIRA, aci: 0, yat: .93 }; }); }); return Y; }
// Banka kartının rengi son hanelerinden gelir, hep aynı kalır
const KARTRENK = [["#2f5d8c", "#173354"], ["#8a3b3b", "#4d1b20"], ["#2f6f5c", "#153c33"], ["#6a4b8c", "#38264f"], ["#8a6a2c", "#4c3812"], ["#48545c", "#23292e"]];


export function isPanelKur({ $, E, al, isle, oynanir, yuz }) {
  let im = "", tepsi = null, bekleyen = []; const kutu_ = $("is");
  const soz = (y, s) => { const p = el("p", "soz", y); if (s) p.classList.add(s); return p; };
  // Tepsi: her parça hedefine doğru kayar, duran tepsi yeniden çizilmez
  function tepsiKur(m, eski) {
    const k = m.kumbara, n = k.p.length, boy = k.dizildi ? B.dizi(k).length * SIRA + 1 : tepsiBoy(n) + 5 + GOZ, c = el("canvas", "tepsi"), o = Math.min(3, Math.max(2, devicePixelRatio || 1)); c.width = EN * o; c.height = boy * o; const Y = hedefler(k);
    tepsi = { c, g: c.getContext("2d"), o, boy, k, Y, imza: "", an: eski?.k === k ? eski.an : Y.map(y => ({ ...y })), titre: -1, t: 0, son: performance.now(), dur: false };
    c.onpointerdown = e => { if (!oynanir() || k.dizildi) return; const q = c.getBoundingClientRect(), u = EN / q.width, i = vurulan(k.p, tepsi.Y, i => !k.cikan.includes(i), (e.clientX - q.left) * u, (e.clientY - q.top) * u); if (i < 0) return; const L = B.ayikla(E, al(), i); if (L[0]?.tur === "gercekti") { tepsi.titre = i; tepsi.t = .4; } isle(L); }; return c;
  }
  function tepsiAdim() {
    const T = tepsi, k = T.k, imza = k.cikan.length + "/" + k.dizildi, simdi = performance.now(), dt = Math.min(.05, (simdi - T.son) / 1000); T.son = simdi; if (imza !== T.imza) { T.imza = imza; T.Y = hedefler(k); T.dur = false; } if (T.dur && T.t <= 0) return; T.t -= dt; let fark = 0;
    T.an.forEach((a, i) => { for (const x of ["x", "y", "r", "aci", "yat"]) { const u = T.Y[i][x] - a[x]; fark = Math.max(fark, Math.abs(u)); a[x] += u * (1 - Math.exp(-dt * 13)); } }); if (fark < .15) { T.an = T.Y.map(y => ({ ...y })); T.dur = true; }
    const g = T.g; g.setTransform(T.o, 0, 0, T.o, 0, 0); g.clearRect(0, 0, EN, T.boy);
    if (k.dizildi) B.dizi(k).forEach(([d, n], s) => { const y = s * SIRA; tepsiCiz(g, EN, SIRA - 2, 0, y); g.font = '800 30px "Barlow Condensed",system-ui'; g.textBaseline = "middle"; g.textAlign = "right"; g.fillStyle = "#fff3cf"; g.fillText(`${n} x ${d}`, EN - 14, y + 21); }); else { const b = tepsiBoy(k.p.length); tepsiCiz(g, EN, b, GOZ); g.font = '700 17px "Barlow Condensed",system-ui'; g.textBaseline = "middle"; g.textAlign = "left"; g.fillStyle = "#ffd9cf"; g.fillText(k.cikan.length ? "PARA DEĞİL" : "Para olmayana dokun, buraya ayrılsın", 14, b + 5 + GOZ / 2 + 1); }
    T.an.map((_, i) => i).filter(i => !k.dizildi || typeof k.p[i] === "number").sort((a, b) => k.dizildi ? T.Y[a].x - T.Y[b].x : T.an[a].y - T.an[b].y).forEach(i => { const a = T.an[i]; paraCiz(g, k.p[i], a.x + (i === T.titre && T.t > 0 ? Math.sin(T.t * 70) * 3.5 : 0), a.y, a); });
  }
  function kartKur(m) {
    const s = al(), kim = el("div", "kimlik"), yuz = i => { const r = el("img"); r.alt = ""; bekleyen.push([r, i]); return r; }, ad = el("div"); ad.append(el("small", "", "KİMLİK"), el("b", "", m.ad)); kim.append(yuz(m.yuz), ad);
    const L = el("div", "kartlar"); m.kartlar.forEach((k, i) => { const b = el("button", "kartim"), [u, a] = KARTRENK[k.son % 6], y = el("div"); b.style.setProperty("--u", u); b.style.setProperty("--a", a); y.append(el("b", "", k.ad.replace(" ", "\n")), el("span", "", `•••• ${k.son}`)); b.append(yuz(k.yuz), y); b.onclick = () => oynanir() && isle(B.kartSec(E, s, i)); L.append(b); });
    const P = [soz(m.soz), kim, L]; if (m.liste.length) { const d = el("p", "calinti"); d.append(el("b", "", "ÇALINTI"), ...m.liste.map(x => el("span", "", x))); P.push(d); } kutu_.replaceChildren(...P);
  }
  const dugme = (yazi, alt, i, kapali) => { const b = el("button", "cevap", yazi); if (alt) b.append(el("small", "", alt)); b.disabled = !!kapali; b.onclick = () => oynanir() && isle(B.cevapla(E, al(), i)); return b; };
  function kur(m) {
    if (m.is === "boz") { kutu_.replaceChildren(soz(m.soz), (() => { const d = el("div", "sartlar"); for (const y of B.bozYazi(m.boz.sart)) d.append(el("b", "", y)); return d; })()); return; }
    if (m.is === "kumbara") { const c = tepsiKur(m, tepsi); kutu_.replaceChildren(...m.kumbara.dizildi ? [] : [soz(m.soz)], c); return; }
    if (m.is === "kart") return kartKur(m);
    if (m.is === "not") { const d = el("div", "fisler"); m.secenek.forEach((x, i) => d.append(dugme(x, "", i))); kutu_.replaceChildren(soz(`${m.ad}: ${m.soz}`), el("p", "fisBas", "Fişin altına ne yazalım?"), d); return; }
    if (m.is === "ses") { const d = el("div", "cevaplar"); m.secenek.forEach((x, i) => d.append(dugme(x.yazi, "", i))); kutu_.replaceChildren(soz(m.soru), d); return; }
    const s = al(), defter = el("div", "defter"); defter.append(el("h4", "", `${iyelik(m.ad)} hesap geçmişi`)); for (const [n, d] of m.defter) { const p = el("p", d); p.append(el("span", "", `${n} Lopa`), el("b", "", DURUM[d])); defter.append(p); } const d = el("div", "cevaplar uc"); [["YOK", "verme"], ["YARISI", `${B.verilecek(m, 1)} Lopa`], ["TAMAM", `${B.verilecek(m, 2)} Lopa`]].forEach(([y, a], i) => d.append(dugme(y, a, i, s.para < B.verilecek(m, i)))); kutu_.replaceChildren(soz(m.soz), defter, d);
  }
  return {
    // Öndeki müşterinin işi varsa paneli çizer; değişmeyeni yeniden kurmaz
    ciz(m) {
      kutu_.hidden = !m; if (!m) { im = ""; return; } const yeni = panelAnahtari(m, al().para); if (yeni !== im) { im = yeni; kutu_.className = m.is === "kart" ? "yutulan" : m.is + (m.kumbara?.dizildi ? " dizili" : ""); bekleyen = []; kur(m); }
      if (m.is === "kumbara") tepsiAdim(); const b = bekleyen.shift(); if (b) b[0].src = yuz(b[1]); // kare başına bir yüz çizilir
      if (m.is === "kart") [...kutu_.querySelectorAll(".kartim")].forEach((b, i) => { const sec = m.secili === i, k = m.kartlar[i]; if (b.classList.contains("secili") !== sec) b.classList.toggle("secili", sec); if (b.disabled !== !!k.parca) { b.disabled = !!k.parca; b.classList.toggle("parca", !!k.parca); } });
      if (m.is === "boz") { const el_ = al().el, L = B.bozYazi(m.boz.sart); [...kutu_.querySelectorAll(".sartlar b")].forEach((b, i) => b.className = !el_.length ? "" : tutar(m.boz.sart, L[i], el_) ? "oldu" : "olmadi"); }
    },
    copYeri(i) { if (!tepsi) return null; const y = tepsi.Y[i], q = tepsi.c.getBoundingClientRect(), o = $("oyun").getBoundingClientRect(), u = q.width / EN; return [q.left - o.left + (y.x - y.r) * u, q.top - o.top + (y.y - y.r) * u, y.r * 2 * u, y.r * 2 * u]; },
    kartDugmesi: i => kutu_.querySelectorAll(".kartim")[i],
    cevapDugmesi: i => kutu_.querySelectorAll(".cevap")[i],
  };
  // Tek bir şart eldeki parayla tutuyor mu
  function tutar(S, yazi, L) { const say = x => L.filter(i => E.banknotlar[i] === x).length; if (yazi.endsWith(" yok")) return !(S.yasak ?? []).some(x => say(x)); if (yazi.startsWith("Tam ")) return L.length === S.adet; if (yazi.startsWith("En çok")) return L.length <= S.enCok; return Object.entries(S.enAz ?? {}).every(([x, n]) => !yazi.endsWith(` ${x}`) || say(+x) >= n); }
}
