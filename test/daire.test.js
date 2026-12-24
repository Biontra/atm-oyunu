// Daire: ipucundaki daireyi bul, odada saklanan eşyayı çıkar. Kurallar çizimden bağımsız denenir
import test from "node:test"; import assert from "node:assert/strict";
import "./three-yolu.js"; import * as D from "../daire-kural.js"; const T = await import("three"), { daireKur, ORNEK } = await import("../daire.js");
const { equal: es, deepEqual: des, ok } = assert, VERI = { ipucuSayisi: 2, ara: "gözlük", sakin: false, gorevli: "Nermin Teyze" };
const tamam = (o, d) => o.ipucu.liste.every(k => D.uyar(o, d, k));
const yuru = (o, sn, dt = .05) => { const ol = []; for (let t = 0; t < sn; t += dt) ol.push(...D.ilerle(o, dt)); return ol; };
const odaya = o => { D.daireyeDokun(o, o.dogru); const ol = []; for (let i = 0; i < 400 && o.evre !== "oda"; i++) ol.push(...D.ilerle(o, .05)); es(o.evre, "oda"); return ol; };
const sona = o => { const ol = []; for (let t = 0; t < 3 && o.evre === "oda"; t++) { while (o.bekle > 0) ol.push(...D.ilerle(o, .05)); ol.push(...ac(o, o.oda.sakli.esya)); while (o.evre === "oda" && o.oda.esyalar[o.oda.sakli.esya].acilan <= o.oda.sakli.goz && o.bekle <= 0) ol.push(...ac(o, o.oda.sakli.esya)); } return ol; };
const ac = (o, i) => { const ol = D.esyayaDokun(o, i), n = o.oda.esyalar[i].acilan; for (let k = 0; k < 200 && o.evre === "oda" && o.oda.esyalar[i].acilan === n; k++) ol.push(...D.ilerle(o, .05)); return ol; };

// Gördüğüne bazen yanılan, düşünmesi zaman alan oyuncu. kor: ipucuna ve sıcağa hiç bakmaz
function bot(tohum, seviye, veri = VERI, { goz = .95, dusun = .8, akil = .65, kor = false } = {}) {
  const o = D.kur(tohum, seviye, veri); let t = tohum * 7919 + 13; const r = () => (t = t * 16807 % 2147483647) / 2147483647, sec = l => l[Math.floor(r() * l.length)], ol = [], gec = sn => { for (let i = 0; i < sn / .05 && o.evre !== "bitti"; i++) ol.push(...D.ilerle(o, .05)); };
  r(); r(); gec(kor ? 0 : 3); for (let tur = 0; tur < 40 && o.evre === "bina"; tur++) {
    const acik = o.daireler.filter(d => !d.denendi); let aday = null; if (!kor) for (const d of acik) { gec(.4 * o.ipucu.liste.length); if (o.ipucu.liste.map(k => D.uyar(o, d, k) === r() < goz).every(Boolean)) { aday = d; break; } }
    ol.push(...D.daireyeDokun(o, (aday ?? sec(acik)).no)); while (o.evre === "bina" && o.adam.hedef !== null) gec(.05); gec(dusun);
  }
  while (o.evre === "giris") gec(.05); const gorulen = [];
  let tur_ = 1; while (o.evre === "oda") {
    if (o.tur !== tur_) { tur_ = o.tur; gorulen.length = 0; } if (o.bekle > 0) { gec(.1); continue; }
    const { esyalar } = o.oda, acik = esyalar.filter(e => e.acilan < e.goz), uyan = kor || r() > akil ? acik : acik.filter(e => gorulen.every(([k, isi, fark], i) => { const u = D.uzaklik(e, esyalar[k]), once = i && D.uzaklik(e, esyalar[gorulen[i - 1][0]]); return isi ? D.isiSinifi(u) === isi : !i || !fark || fark === "ayni" || (fark === "yakin") === u < once; })), e = sec(uyan.length ? uyan : acik);
    if (veri.sakin && !kor) while (o.evre === "oda" && (o.gurultu + o.z.gurultu * 1.3 > .95 || o.donuk > 0)) gec(.1);
    gec(dusun); const x = D.esyayaDokun(o, e.no); while (o.evre === "oda" && (o.oda.adam.hedef !== null || o.oda.adam.is)) { const once = ol.length; gec(.05); x.push(...ol.slice(once)); } const a = x.find(q => q.tur === "acildi"); if (a) gorulen.push([a.esya, a.isi, a.fark]);
  }
  gec(4); return { o, ol, son: ol.filter(e => e.tur === "bitti") };
}
const oran = (seviye, veri, ayar, n = 120) => { let k = 0; for (let i = 1; i <= n; i++) k += bot(i, seviye, veri, ayar).son[0].kazandi; return k / n; };

test("ipucu her zaman tek daireyi gösterir ve her sözü gereklidir", () => {
  for (let z = 0; z <= 8; z++) for (let n = 1; n <= 3; n++) for (let i = 1; i <= 80; i++) { const o = D.kur(i, z, { ...VERI, ipucuSayisi: n }), uyan = o.daireler.filter(d => tamam(o, d)); des(uyan.map(d => d.no), [o.dogru], `seviye ${z}, ${n} ipucu, tohum ${i}`); es(o.ipucu.liste.length, n);
    if (n > 1) for (const k of o.ipucu.liste) ok(o.daireler.some(d => d.no !== o.dogru && o.ipucu.liste.every(q => q === k || D.uyar(o, d, q))), `${k.ne} boşa söylenmiş: ${o.ipucu.metin}`); }
});
test("ışığı yanan denince mavi pencere kararsız bırakmaz", () => { let n = 0; for (let i = 1; i <= 600; i++) { const o = D.kur(i, 5, VERI), k = o.ipucu.liste.find(q => q.ne === "isik"); if (!k) continue; n++; for (const d of o.daireler) if (d.no !== o.dogru && o.ipucu.liste.every(q => q === k || D.uyar(o, d, q))) es(d.pencere, "kapali"); } ok(n > 20, n); });
test("binada her katta iki kapı, hepsinin soyadı ayrı; doğru daire tohumla değişir", () => {
  const yer = new Set(); for (let i = 1; i <= 120; i++) for (const z of [0, 8]) { const o = D.kur(i, z, VERI); es(o.daireler.length, z ? 10 : 8); es(new Set(o.daireler.map(d => d.soyad)).size, o.daireler.length); o.daireler.forEach((d, k) => { es(d.no, k); es(d.kat, k >> 1); es(d.yan, k % 2); }); if (z) yer.add(o.dogru); } es(yer.size, 10);
});
test("aynı tohum aynı oyunu verir, oyun tohumdan başka şansa bakmaz", () => { const a = bot(41, 4, { ...VERI, sakin: true }), b = bot(41, 4, { ...VERI, sakin: true }); des(a.ol, b.ol); des(a.o, b.o); const duzen = i => D.kur(i, 4, VERI).oda.esyalar.map(e => e.ad + e.yuva).join(); es(duzen(3), duzen(3)); ok(new Set([1, 2, 3, 4, 5, 6].map(duzen)).size > 4); });
test("adam dokunulan kapıya yürüyerek çıkar, yoldayken fikir değiştirilebilir", () => {
  const o = D.kur(5, 0, VERI), yanlis = o.daireler.filter(d => d.no !== o.dogru), uz = yanlis.at(-1); D.daireyeDokun(o, uz.no); es(o.adam.kat, -1); yuru(o, .3); ok(o.adam.kat > -1 && o.adam.kat < uz.kat); es(o.hak, 3); D.daireyeDokun(o, o.dogru); const ol = yuru(o, 5); ok(ol.some(e => e.tur === "dogru")); es(o.hak, 3); ok(!ol.some(e => e.tur === "yanlis"));
});
test("yanlış kapı söz işittirir ve bir hak götürür; aynı kapı ikinci kez hak yemez; üçüncüde oyun biter", () => {
  const o = D.kur(9, 2, VERI), y = o.daireler.filter(d => d.no !== o.dogru); D.daireyeDokun(o, y[0].no); let ol = yuru(o, 6); const s = ol.find(e => e.tur === "yanlis"); ok(s.soz.length > 5 && s.soz.length < 44); es(s.hak, 2); es(o.hak, 2);
  D.daireyeDokun(o, y[0].no); yuru(o, 3); es(o.hak, 2); D.daireyeDokun(o, y[1].no); yuru(o, 6); es(o.hak, 1); D.daireyeDokun(o, y[2].no); ol = yuru(o, 9); const b = ol.filter(e => e.tur === "bitti"); des(b, [{ tur: "bitti", kazandi: false, derece: 0, puan: 0 }]);
});
test("odada dokuz ile on iki eşya var, aranan birinin içinde, düzen üst üste binmez", () => {
  for (let i = 1; i <= 150; i++) for (const z of [0, 4, 8]) { const { esyalar, sakli } = D.kur(i, z, VERI).oda; ok(esyalar.length >= 9 && esyalar.length <= 12); es(esyalar.length, 9 + Math.round(z / 8 * 3)); es(new Set(esyalar.map(e => e.yuva)).size, esyalar.length); es(new Set(esyalar.map(e => e.ad)).size, esyalar.length); ok(esyalar[sakli.esya] && sakli.goz < esyalar[sakli.esya].goz); if (!z) ok(esyalar.every(e => e.goz === 1)); }
});
test("sıcak soğuk doğru söyler: yakına dokununca yaklaştın, uzağa dokununca uzaklaştın", () => {
  let yakin = 0, uzak = 0; for (let i = 1; i <= 40; i++) { const o = D.kur(i, 0, VERI); odaya(o); const { esyalar, sakli } = o.oda, h = esyalar[sakli.esya], sirali = esyalar.filter(e => e !== h).sort((a, b) => D.uzaklik(b, h) - D.uzaklik(a, h)); const olay = [sirali[0], sirali.at(-1), sirali[1]].map(e => ac(o, e.no).find(x => x.tur === "acildi")); es(olay[0].fark, null); es(olay[1].fark, "yakin"); es(olay[2].fark, "uzak"); es(olay[1].isi, D.isiSinifi(D.uzaklik(sirali.at(-1), h))); yakin += olay[1].isi === "sicak"; uzak += olay[0].isi === "soguk"; }
  { const o = D.kur(6, 8, VERI); odaya(o); es(ac(o, o.oda.esyalar.find(e => e.no !== o.oda.sakli.esya).no).find(x => x.tur === "acildi").isi, null); } // zorda yalnız yaklaştın, uzaklaştın denir
  ok(yakin > 34 && uzak > 30, `${yakin} ${uzak}`);
});
test("aranan bulununca kazanılır, bitti bir kez söylenir, hatasız ve hızlı oyun üç yıldız", () => { for (let i = 1; i <= 30; i++) { const o = D.kur(i, 0, VERI), ol = odaya(o); ol.push(...sona(o)); ok(ol.some(e => e.tur === "bulundu")); es(o.tur, 3); des(ol.filter(e => ["karanlik", "komsu"].includes(e.tur)).map(e => e.tur), ["karanlik", "komsu"]); ol.push(...yuru(o, 8)); for (let k = 0; k < 12; k++) ol.push(...D.esyayaDokun(o, k), ...D.daireyeDokun(o, k), ...yuru(o, .3)); des(ol.filter(e => e.tur === "bitti"), [{ tur: "bitti", kazandi: true, derece: 3, puan: 3 }]); } });
test("süre iki aşamada da işler, bitince kaybedilir", () => { for (const oda of [false, true]) { const o = D.kur(3, 4, VERI); if (oda) odaya(o); const ol = yuru(o, 200); des(ol.filter(e => e.tur === "bitti").map(e => [e.kazandi, e.derece]), [[false, 0]]); es(D.kalan(o), 0); } });
test("ev sahibi varken acele uyandırır, ağırdan alan uyandırmaz; o yokken gürültü yok", () => {
  const dene = (sakin, bekle) => { let uy = 0; for (let i = 1; i <= 30; i++) { const o = D.kur(i, 3, { ...VERI, sakin }); odaya(o); let n = 0; for (const e of o.oda.esyalar) { if (e.no === o.oda.sakli.esya || n++ > 6) continue; uy += ac(o, e.no).filter(x => x.tur === "uyandi").length; uy += yuru(o, bekle).filter(x => x.tur === "uyandi").length; } } return uy; };
  ok(dene(true, 0) >= 25, "acele " + dene(true, 0)); es(dene(true, 3.2), 0); es(dene(false, 0), 0);
});
test("ev sahibi üç kez uyanırsa kovulur", () => { const o = D.kur(4, 8, { ...VERI, sakin: true }); odaya(o); const ol = []; for (let k = 0; k < 400 && o.evre !== "bitti"; k++) { const e = o.oda.esyalar.find(e => e.no !== o.oda.sakli.esya); ol.push(...D.esyayaDokun(o, e.no), ...D.ilerle(o, .05)); o.gurultu += .06; } es(o.hak, 0); es(ol.filter(e => e.tur === "uyandi").length, 3); es(ol.filter(e => e.tur === "bitti").length, 1); es(ol.at(-1).kazandi, false); });
test("adam odada eşyaların içinden geçmez", () => { for (let i = 1; i <= 25; i++) { const o = D.kur(i, 8, VERI); odaya(o); for (const e of o.oda.esyalar) { D.esyayaDokun(o, e.no); for (let k = 0; k < 60 && o.evre === "oda"; k++) { D.ilerle(o, .04); const a = o.oda.adam; ok(Math.abs(a.x) <= 1.5 && a.z > -2.2 && a.z < 3); for (const q of o.oda.esyalar) if (q.yuva[0] === "o") ok(Math.abs(a.x - q.x) > (q.yuva === "o1" ? .55 : .68) || Math.abs(a.z - q.z) > .5, `${q.ad} ${a.x.toFixed(2)},${a.z.toFixed(2)}`); } } } });
test("seviye arttıkça iş zorlaşır", () => { for (let z = 1; z <= 8; z++) { const a = D.ayar(z - 1), b = D.ayar(z); ok(b.sure >= a.sure && b.esya >= a.esya && b.aldatan >= a.aldatan && b.gurultu > a.gurultu && b.sonum < a.sonum); } });
test("en kolayda sıradan oyuncu rahat kazanır, en zorda zorlanır ama kazanabilir, bakmadan dokunan kaybeder", () => {
  for (const sakin of [false, true]) { const v = { ...VERI, sakin }, kolay = oran(0, v), zor = oran(8, { ...v, ipucuSayisi: 3 }), kor = oran(8, { ...v, ipucuSayisi: 3 }, { kor: true }); ok(kolay >= .9, `kolay ${kolay}`); ok(zor > .25 && zor < .97, `zor ${zor}`); ok(kor < .3, `kör ${kor}`); }
});
test("kötü girdi çökertmez, bozuk veri makul oyuna döner", () => {
  for (const v of [undefined, null, {}, 5, "x", [], { ipucuSayisi: "çok", ara: 7, sakin: "evet", gorevli: {} }, { ipucuSayisi: -3, ara: "" }, { ipucuSayisi: 99, ara: "a".repeat(300) }]) for (const z of [undefined, NaN, -4, 99, "3", null]) { const o = D.kur(7, z, v); ok(o.ipucu.liste.length >= 1 && o.ipucu.liste.length <= 3); ok(o.ara.length > 0 && o.ara.length < 30); ok(o.z.sure > 20); }
  for (const t of [undefined, NaN, null, 1e12, "a"]) ok(D.kur(t, 0, VERI).daireler.length === 8);
  const o = D.kur(7, 0, VERI); for (const i of [undefined, null, NaN, -1, 99, 1.5, "2", {}]) { des(D.daireyeDokun(o, i), []); des(D.esyayaDokun(o, i), []); } for (const dt of [NaN, -1, undefined, Infinity]) D.ilerle(o, dt); ok(D.kalan(o) > 0 && Number.isFinite(o.t)); odaya(o); for (const i of [undefined, null, NaN, -1, 99, 1.5, "2", {}]) des(D.esyayaDokun(o, i), []);
});
test("oyuncuya gösterilen sözler Türkçe, kısa ve uzun tiresiz", () => { for (let i = 1; i <= 200; i++) { const o = D.kur(i, i % 9, { ...VERI, ipucuSayisi: 1 + i % 3 }), hepsi = [o.ipucu.metin, ...o.daireler.map(d => d.soz), ...o.oda.esyalar.flatMap(e => e.cikan.filter(Boolean).map(c => c.soz))]; for (const s of hepsi) ok(!/[–—]/.test(s) && !/undefined|null|NaN/.test(s), s); ok(o.ipucu.metin.length < 90, o.ipucu.metin); ok(/^[A-ZÇĞİÖŞÜI]/.test(o.ipucu.metin), o.ipucu.metin); for (const s of hepsi.slice(1)) ok(s.length < 44, s); } });

// Çizim: ekran kartı olmadan kurulur, dokunuşlar gerçek piksellerle verilir
const bel = {}, M = (renk, ek) => ek ? new T.MeshStandardMaterial({ color: renk, ...ek }) : bel[renk] ??= new T.MeshStandardMaterial({ color: renk }), cizer = { autoClear: true, n: 0, clearDepth() {}, render(s) { s.updateMatrixWorld(true); this.n++; } };
const orta = ([a, b, c, d]) => [(a + c) / 2, (b + d) / 2];
test("parmakla baştan sona oynanır: kapıya, sonra eşyaya dokunulur, bitti bir kez gelir", () => {
  const x = daireKur(cizer, M), W = 390, H = 844, ol = [], gec = n => { for (let i = 0; i < n; i++) ol.push(...x.guncelle(.05, W, H, false)); };
  for (const tohum of [2, 9]) { ol.length = 0; x.basla({ ...ORNEK, tohum }, 0, {}); gec(1); des(x.durum(), { puan: 3, hedef: 3, birim: "hak", kalan: x.durum().kalan, toplam: x.o.z.sure }); des(x.isaret("in", 195, 40), []); des(x.isaret("kay", ...orta(x.yerler().daire0)), []);
    ol.push(...x.isaret("in", ...orta(x.yerler()["daire" + x.o.dogru]))); es(x.o.adam.hedef, x.o.dogru); for (let i = 0; i < 300 && x.o.evre !== "oda"; i++) gec(1); es(x.o.evre, "oda"); gec(1); const { esyalar, sakli } = x.o.oda; for (const e of esyalar) { x.o.oda.adam.hedef = null; x.isaret("in", ...orta(x.yerler()[e.ad])); es(x.o.oda.adam.hedef, e.no, e.ad); }
    x.o.z.gurultu = 0; for (let n = 0; n < 6 && x.o.evre === "oda"; n++) { gec(70); x.o.gurultu = 0; x.o.oda.adam.hedef = null; x.isaret("in", ...orta(x.yerler()[esyalar[x.o.oda.sakli.esya].ad])); } gec(200); des(ol.filter(e => e.tur === "bitti"), [{ tur: "bitti", kazandi: true, derece: 3, puan: 3 }]); for (const e of ol) ok(["ses", "yazi", "bitti"].includes(e.tur) && (e.tur !== "yazi" || (e.x >= 0 && e.x <= W && e.y > 90 && e.y < H - 40)), JSON.stringify(e)); }
});
test("telefonda hiçbir kapı ve eşya kenardan taşmaz, parmağa yetecek büyüklükte durur", () => {
  const x = daireKur(cizer, M); for (let tohum = 1; tohum < 7; tohum++) { x.basla({ ...ORNEK, tohum }, 8, {}); const bak = en => { x.guncelle(.02, 390, 844, false); for (const [ad, [a, b, c, d]] of Object.entries(x.yerler())) { ok(a >= 0 && c <= 390 && b >= 186 && d <= 804, `${ad} ${[a, b, c, d]}`); if (!/adam|gorevli/.test(ad)) ok(c - a >= en && d - b >= en, `${ad} küçük ${c - a}x${d - b}`); } }; bak(60); D.daireyeDokun(x.o, x.o.dogru); for (let i = 0; i < 300 && x.o.evre !== "oda"; i++) x.guncelle(.05, 390, 844, false); bak(38); }
});
test("yeniden başlayınca eski sahnenin parçaları bırakılır, donukken zaman durur, bozuk veri oyunu açar", () => {
  const x = daireKur(cizer, M); des(x.guncelle(.05, 390, 844, false), []); for (let i = 0; i < 3; i++) { x.basla({ ...ORNEK, tohum: 5 }, 4, { bas: "fotr" }); x.guncelle(.05, 390, 844, false); const eski = new Set(); x.S.s.traverse(m => { if (m.isMesh && !m.userData.ortak) eski.add(m.geometry); }); ok(eski.size > 10); let n = 0; eski.forEach(g => g.addEventListener("dispose", () => n++)); x.basla(i ? undefined : { ara: 5 }, 0); es(n, eski.size); }
  const g = x.o.gecen; for (let i = 0; i < 20; i++) des(x.guncelle(.05, 390, 844, true), []); es(x.o.gecen, g); const n = cizer.n; x.guncelle(.05, 390, 844, true); ok(cizer.n > n);
});
test("eşyadan söz çıkınca bakışın sonucu balonun ikinci satırıdır, üstüne ayrı yazı uçmaz", () => {
  const c = document.createElement("canvas").getContext("2d"), eski = c.fillText, l = [], x = daireKur(cizer, M), SONUC = /^(Burada|Sıcak|Ilık|Soğuk|Yaklaştın|Çok yaklaştın|Uzaklaştın|Aynı uzaklık)/; let sozlu = 0, sozsuz = 0; c.fillText = s => l.push(String(s)); try {
    for (const seviye of [0, 7]) for (let tohum = 1; tohum < 6; tohum++) { x.basla({ ...ORNEK, tohum }, seviye, {}); D.daireyeDokun(x.o, x.o.dogru); for (let i = 0; i < 300 && x.o.evre !== "oda"; i++) x.guncelle(.05, 390, 844, false); const { oda } = x.o; for (const e of oda.esyalar) { if (e.no === oda.sakli.esya || x.o.evre !== "oda") continue; const n = e.acilan, soz = e.cikan[n]?.soz; x.o.gurultu = 0; oda.adam.hedef = null; D.esyayaDokun(x.o, e.no); l.length = 0; const ol = []; for (let i = 0; i < 160 && e.acilan === n && x.o.evre === "oda"; i++) ol.push(...x.guncelle(.05, 390, 844, false)); if (e.acilan === n) continue; const uc = ol.filter(q => q.tur === "yazi" && SONUC.test(q.yazi)), balon = l.filter(s => SONUC.test(s) && !/^(Soğuk|Sıcak)$/.test(s) || s === "Burada yok"); if (soz) { sozlu++; es(uc.length, 0, uc[0]?.yazi); ok(l.join(" ").includes(soz), soz); ok(l.some(s => SONUC.test(s)), "balonda sonuç yok"); } else { sozsuz++; es(uc.length, 1); es(balon.length, 0); } } }
  } finally { c.fillText = eski; } ok(sozlu > 20 && sozsuz > 3, `${sozlu} sözlü, ${sozsuz} sözsüz`);
});
