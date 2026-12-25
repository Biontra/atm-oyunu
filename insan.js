// İnsanlar: dizi, dirseği, parmağı olan gövdeler. Yoldakiler (yolcu, hırsız) ve minik çalışanlar buradan çıkar.
import * as T from "three";
import { basYap, serit } from "./yuz.js"; import { kumasla, tenle } from "./ten.js";
import { koy, kutu, kure, kapsul, silindir, sekil, cubuk, tuval, giysi, GIYSI } from "./parca.js";
const PI = Math.PI, ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

// Göz, düğme, toka gibi parçanın gölgesi görünmez ama her biri ekran kartına ayrı iş açar: her uzuvda yalnız iri parçalar gölge düşürür
export function golgeSec(g, pay = .3) {
  const uzuv = new Map(), k = new T.Vector3(); g.traverse(x => { if (!x.isMesh || !x.castShadow) return; const G = x.geometry; if (!G.boundingBox) G.computeBoundingBox(); G.boundingBox.getSize(k).multiply(x.scale); const h = Math.abs((k.x + .01) * (k.y + .01) * (k.z + .01)); (uzuv.get(x.parent) ?? uzuv.set(x.parent, []).get(x.parent)).push([x, h]); });
  uzuv.forEach(L => { const en = Math.max(...L.map(q => q[1])); for (const [x, h] of L) if (h < en * pay) x.castShadow = false; }); return g;
}
// Aynı malzemeli parçaları tek parçada toplar: kalabalık sokak telefonda da akıcı kalsın. derin: içteki grupları da katar
export function birles(g, derin) {
  const grup = new Map(), mx = new T.Matrix4(), topla = (k, ust) => { for (const m of [...k.children]) { m.updateMatrix(); const q = ust.clone().multiply(m.matrix); if (m.isMesh && m.visible && !Array.isArray(m.material)) grup.set(m.material, [...(grup.get(m.material) ?? []), [m, q]]); else if (derin && m.visible) topla(m, q); } }; topla(g, mx);
  grup.forEach((ms, mat) => { if (ms.length < 2 && !derin) return; const renkli = mat.vertexColors, nm = new T.Matrix3(); let kose = 0, ucu = 0, say = 0, son = 0; for (const [m] of ms) { const G = m.geometry; kose += G.attributes.position.count; ucu += G.index?.count ?? G.attributes.position.count; }
    const p = new Float32Array(kose * 3), n = new Float32Array(kose * 3), u = new Float32Array(kose * 2), c = renkli ? new Float32Array(kose * 3).fill(1) : null, ix = new (kose > 65535 ? Uint32Array : Uint16Array)(ucu); // ölçüsü baştan bilinen diziler: açılışta en çok burası çalışır
    for (const [m, q] of ms) { const { attributes: A, index } = m.geometry, P = A.position.array, N = A.normal.array, z = A.position.count, e = q.elements, w = nm.getNormalMatrix(q).elements;
      for (let i = 0, j = say * 3; i < z * 3; i += 3, j += 3) { const x = P[i], y = P[i + 1], h = P[i + 2], a = N[i], b = N[i + 1], d = N[i + 2]; p[j] = e[0] * x + e[4] * y + e[8] * h + e[12]; p[j + 1] = e[1] * x + e[5] * y + e[9] * h + e[13]; p[j + 2] = e[2] * x + e[6] * y + e[10] * h + e[14]; const X = w[0] * a + w[3] * b + w[6] * d, Y = w[1] * a + w[4] * b + w[7] * d, Z = w[2] * a + w[5] * b + w[8] * d, l = Math.sqrt(X * X + Y * Y + Z * Z) || 1; n[j] = X / l; n[j + 1] = Y / l; n[j + 2] = Z / l; }
      if (A.uv) u.set(A.uv.array, say * 2); if (renkli && A.color) c.set(A.color.array, say * 3); if (index) for (let i = 0; i < index.count; i++) ix[son++] = index.array[i] + say; else for (let i = 0; i < z; i++) ix[son++] = i + say; say += z; m.parent.remove(m); }
    const ge = new T.BufferGeometry(), kat = []; let bas = 0; for (const [m] of ms) { const z = m.geometry.attributes.position.count, k = m.userData.katli; if (k) kat.push([bas, bas + z, k]); for (const [a, b, x] of m.geometry.userData.kat ?? []) kat.push([bas + a, bas + b, x]); bas += z; } if (kat.length) ge.userData.kat = kat; /* ince parçalar: seyreltirken üstü altına yapışmasın */ ge.setAttribute("position", new T.BufferAttribute(p, 3)); ge.setAttribute("normal", new T.BufferAttribute(n, 3)); ge.setAttribute("uv", new T.BufferAttribute(u, 2)); if (renkli) ge.setAttribute("color", new T.BufferAttribute(c, 3)); ge.setIndex(new T.BufferAttribute(ix, 1)); g.add(sekil(ge, mat)); });
  if (derin) for (const k of [...g.children]) if (!k.isMesh && !k.children.some(x => x.isMesh)) g.remove(k); return g;
}
// Ucu yuvarlak, aşağı doğru incelen boğum. Başlangıcı eklemdir (0,0,0)
export function bogum(r1, r2, boy, m) { const n = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * PI / 2; n.push(new T.Vector2(Math.sin(a) * r2, -boy - Math.cos(a) * r2)); } for (let i = 0; i <= 6; i++) { const a = i / 6 * PI / 2; n.push(new T.Vector2(Math.cos(a) * r1, Math.sin(a) * r1)); } return sekil(new T.LatheGeometry(n, 16), m); }
// Bilek (0,0,0)'da, parmaklar aşağı bakar. yan: baş parmağın tarafı, kivrim: parmakların kapanması
export function avuc(m, r, yan, kivrim = .5) {
  const g = new T.Group(), p = kure(r, m); p.scale.set(.96, 1.02, .56); g.add(koy(p, 0, -r * .72, 0));
  // işaretten serçeye dört parmak: orta uzun, serçe kısa, hafif açık; başparmak yastığından çıkar
  for (let i = 0; i < 4; i++) { const x = -yan * (1.5 - i) * r * .47, b = r * [.72, .86, .76, .5][i], k = kivrim * (1 + i * .12); g.add(koy(kapsul(r * (i === 3 ? .19 : .222), b, m), x * 1.08, -r * 1.5 - b * .34, r * .24 * k, -k, 0, -yan * (1.5 - i) * -.1)); }
  const y = kure(r * .42, m); y.scale.set(.8, 1.15, .8); g.add(koy(y, -yan * r * .55, -r * .62, r * .18, 0, 0, -yan * .5), koy(kapsul(r * .24, r * .62, m), -yan * r * 1.0, -r * .98, r * .36, -.35, 0, -yan * .62)); return birles(g);
}

// Baş: yuz.js küçültülür. Göz kapakları ayrı kalır ki kırpabilsin
// Baş gölge almaz: iki tonlu yüzde kendi gölgesi kaplan çizgisi gibi şerit bırakıyordu
function basTak(...x) { const g = basKur(...x); g.traverse(q => { if (q.isMesh) q.receiveShadow = false; }); return g; }
function basKur(M, o, boy, kirpsin, canli) { if (canli) { const b = basYap(M, o), g = new T.Group(); b.scale.setScalar(boy); g.add(b); return Object.assign(g, { uclar: b.uclar, bakis: b.bakis, kirp: b.kirp }); } // yakın yüz: parçaları ayrı, can.js oynatır
  const b = basYap(M, o, true), g = new T.Group(); b.scale.setScalar(boy); g.add(b); if (kirpsin) { const k = b.kapak.map(x => { const q = x.parent, w = new T.Group(); w.position.copy(q.position).multiplyScalar(boy); w.rotation.copy(q.rotation); w.scale.copy(q.scale).multiplyScalar(boy); q.remove(x); birles(x); w.add(x); return w; }); birles(g, true); g.add(...k); g.kirp = b.kirp; } else birles(g, true); return g; }
// Görünüşünde yazmayan yüz ayrıntısı kişinin kendi renklerinden çıkar: yoldaki iki kişi aynı yüzle gelmez, aynı kişi her yerde aynı kalır
const sec = (h, n, L) => L[Math.floor(h / 7 ** n) % L.length];
function cesitle(o) { let h = 17; for (const c of `${o.ten}${o.ust}${o.stil}`) h = (h * 31 + c.charCodeAt(0)) % 1000003; const k = o.kirpik; return { yuz: sec(h, 0, k ? ["oval", "kalp", "yuvarlak"] : ["oval", "yuvarlak", "kose", "uzun", "armut"]), burun: sec(h, 1, k ? ["kucuk", "sivri", "top"] : ["top", "uzun", "genis", "kemer", "sivri"]), kasBicim: sec(h, 2, k ? ["kavis", "dusuk"] : ["duz", "cati", "dusuk", "kavis"]), gulus: sec(h, 3, [.02, .07, .1, .05]), kapak: sec(h, 4, [0, .08, .16, -.03]), yamuk: sec(h, 5, [0, .04, -.03, 0]), ...o }; }
// o: { ten, ust, pan, sac, stil, en, boy, gozluk, sakal, biyik, atki, sapka, canta, etek }
export function insan(M, o, hirsiz) {
  o = cesitle(o);
  const g = new T.Group(), ten = tenle(M(o.ten)), pan = kumasla(M(hirsiz ? "#2b2e33" : o.pan), 4), koyu = M("#231c1a"), sac = M(o.sac), eldiven = hirsiz ? M("#3a3d42") : ten, taban = M(hirsiz ? "#17181a" : "#efe6d6"), pabuc = M(hirsiz ? "#1d1f22" : o.pabuc ?? "#5e3823"), en = o.en ?? 1;
  const ust = kumasla(hirsiz ? hirsizKumas() : M(o.ust), 4);
  g.bacak = [-1, 1].map(x => { const b = new T.Group(), d = new T.Group(); b.add(bogum(.11 * en, .088, .3, pan)); d.add(bogum(.088, .07, .27, pan), koy(silindir(.083, .08, .06, pan, 18), 0, -.3, 0), koy(kutu(.17, .11, .31, pabuc, .055), 0, -.375, .055), koy(kutu(.18, .04, .33, taban, .018), 0, -.425, .058)); birles(d); koy(d, 0, -.33, 0); b.add(d); b.diz = d; koy(b, x * .1 * en, .78, 0); g.add(b); return b; }); /* kalça gövdenin içinde kalır: yandan bakınca bacak ceketten çıkmasın */
  // gövde belden eğilir: kollar ve baş onunla gider
  const v = new T.Group(); koy(v, 0, .76, 0); g.add(v); g.govde = v;
  const gb = o.gobek ?? 0, pr = [[0, -.1], [.17, -.09], [.222, -.03], [.228 + gb * .06, .08], [.222 + gb * .07, .2], [.238 + gb * .03, .34], [.24, .43], [.205, .52], [.135, .585], [.09, .62]].map(([r, y]) => new T.Vector2(r * en, y)), gv = sekil(new T.LatheGeometry(new T.SplineCurve(pr).getPoints(30), 30), ust); gv.scale.z = .8; v.add(gv);
  v.add(koy(silindir(.085, .095, .12, ten, 20), 0, .64, 0)); const yaka = sekil(new T.TorusGeometry(.105, .034, 10, 26), hirsiz ? M("#26292d") : o.atki ? kumasla(M(o.atki), 4) : ust); yaka.scale.set(1, 1, o.atki ? 2 : 1.1); v.add(koy(yaka, 0, .61, .005, PI / 2));
  if (o.atki) v.add(koy(kutu(.09, .26, .04, kumasla(M(o.atki), 4), .02), .06, .46, .19, -.12, 0, .1));
  if (!hirsiz) { const k = koy(silindir(.226 * en, .224 * en, .05, koyu, 26), 0, -.045, 0); k.scale.z = .82; v.add(k, koy(kutu(.06, .05, .02, M("#c9a13b"), .008), 0, -.045, .188 * en)); if (!o.atki && !o.duz) for (const x of [-1, 1]) v.add(koy(kutu(.12, .075, .022, M(o.yaka ?? "#fbf3e2"), .01), x * .062, .565, .148, -.55, x * .35, x * -.5)); if (!o.atki) for (let i = 0; i < 4; i++) v.add(koy(kure(.013, M("#fbf3e2")), 0, .1 + i * .11, (.19 + gb * .05) * en + (i > 2 ? -.004 : 0))); }
  if (o.etek) { const e = sekil(new T.LatheGeometry([[.36, -.36], [.33, -.2], [.25, -.02], [.222, .06]].map(([r, y]) => new T.Vector2(r * en, y)), 30), kumasla(M(o.etek), 4)); e.material.side = T.DoubleSide; e.scale.z = .82; v.add(e); }
  g.kol = [-1, 1].map(x => { const k = new T.Group(), on = new T.Group(); k.add(bogum(.08, .066, .2, ust)); on.add(bogum(.066, .056, .17, ust), koy(sekil(new T.TorusGeometry(.055, .016, 8, 20), hirsiz ? eldiven : ust), 0, -.2, 0, PI / 2)); birles(on); const e = koy(avuc(eldiven, .068, x, hirsiz ? .75 : .45), 0, -.215, 0); on.add(e); koy(on, 0, -.225, 0); k.add(on); k.on = on; k.el = e; koy(k, x * (.24 * en), .455, 0, 0, 0, x * .13); v.add(k); return k; });
  if (o.canta) { const c = M(o.canta), q = new T.Group(); q.add(kutu(.2, .17, .09, c, .03), koy(kutu(.2, .07, .1, M("#3a2a22"), .02), 0, .05, 0), koy(sekil(new T.TorusGeometry(.075, .012, 8, 20, PI), c), 0, .085, 0)); koy(q, 0, -.17, 0); g.kol[1].el.add(q); }
  // baş
  const b = basTak(M, hirsiz ? { ...o, maske: 1, bere: o.bere ?? "#7a2a26", kenar: o.kenar ?? "#5e1f1c", kas: "#8a8f96" } : o, .272); koy(b, 0, .935, .01); v.add(b); g.bas = b; birles(v); return golgeSec(g);
}
let kumas; const hirsizKumas = () => kumas ??= new T.MeshStandardMaterial({ roughness: .85, map: tuval(8, 256, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#292c31" : "#f0eadc"; c.fillRect(0, i * h / 8, w, h / 8 + 1); } }) });

// Adım: basan bacak düz, havadaki diz kırık; kol karşı bacakla sallanır. ruh: yuru | sinsi | kos
const ADIM = { yuru: { b: .55, d: .95, k: .5, on: .45, egim: .04 }, sinsi: { b: .62, d: 1.35, k: .3, on: 1.5, egim: .2 }, kos: { b: .95, d: 1.7, k: .95, on: 1.5, egim: .2 } };
export function adimAt(g, faz, tur = "yuru", kollar = true) {
  const a = ADIM[tur]; g.bacak.forEach((b, i) => { const f = faz + i * PI; b.rotation.x = -Math.sin(f) * a.b - (tur === "sinsi" ? .22 : 0); b.diz.rotation.x = Math.max(0, Math.cos(f)) ** 1.3 * a.d + (tur === "yuru" ? .06 : .32); });
  if (g.govde) { g.govde.rotation.x = a.egim; g.govde.rotation.y = Math.sin(faz) * .1; g.govde.rotation.z = Math.cos(faz) * .03; }
  if (kollar) g.kol.forEach((k, i) => { k.rotation.x = Math.sin(faz + i * PI) * a.k - (tur === "sinsi" ? .75 : 0); k.on.rotation.x = -a.on - Math.max(0, -Math.sin(faz + i * PI)) * .3; });
  return Math.abs(Math.cos(faz)) * (tur === "kos" ? .1 : .035);
}

// Çalışanın gövdesi: bel, göğüs, omuz. giy: üstüne oturan yelek/ceket; acik(y) önündeki yarığın yarı açısı
const BEDEN = new T.SplineCurve([[.2, .47], [.236, .52], [.247, .62], [.245, .76], [.236, .88], [.2, .98], [.13, 1.05], [.09, 1.09]].map(([r, y]) => new T.Vector2(r, y))).getPoints(24);
export function giy(m, kat = 1, acik, alt = 0, ust = 24) {
  const p = [], ix = [], su = 44, n = ust - alt; for (let i = alt; i <= ust; i++) { const { x: R, y } = BEDEN[i], a = acik ? acik(y) : 0; for (let j = 0; j <= su; j++) { const f = a + j / su * (2 * PI - 2 * a), k = kat; p.push(Math.sin(f) * R * k, y, Math.cos(f) * R * k * .96); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < su; j++) { const a = i * (su + 1) + j; ix.push(a, a + 1, a + su + 1, a + 1, a + su + 2, a + su + 1); }
  const ge = new T.BufferGeometry(); ge.setAttribute("position", new T.Float32BufferAttribute(p, 3)); ge.setAttribute("uv", new T.Float32BufferAttribute(new Array(p.length / 3 * 2).fill(0), 2)); ge.setIndex(ix); ge.computeVertexNormals(); m.side = T.DoubleSide; const g = new T.Group(); g.add(sekil(ge, m));
  if (acik) for (const x of [-1, 1]) { const u = []; for (let i = alt; i <= ust; i += 2) { const { x: R, y } = BEDEN[i], a = acik(y); u.push([x * Math.sin(a) * R * kat, y, Math.cos(a) * R * kat * .96]); } g.add(serit(u, () => .013, m, 22, 6)); } return g;
}

// Minik çalışan. Veznedar: yeşil siperlik, yelek, kravat, üstüne kişisel eşyalar. Stajyer: kulaklık, kapüşonlu, yaka kartı.
// Berberden çıkan hâl: sayılar ekonomi.json "berber" listelerinin sırası
const SAC = ["kel", "kisa", "dik", "kivircik", "uzun", "topuz"], RENK_SAC = ["#8f8b86", "#2a1f1c", "#7a5232", "#9c4422", "#d8ac52", "#4f9a63"];
const berberli = ({ sac = 0, biyik = 0, renk = 0 }, sapkali) => ({ ten: "#eeb994", sac: RENK_SAC[renk], stil: sapkali ? "kel" : SAC[sac], ...(biyik === 0 && { biyik: 1 }), ...(biyik === 2 && { sakal: 1, biyik: 1 }), ...(biyik === 3 && { sakal: 2 }), kiris: 1, goz: "#5c8296", yuzBoy: 1.1 });
export function adam(M, s = {}) {
  const st = s.stajyer, R = s.renk, g = new T.Group(), ten = tenle(M(R?.ten ?? (s.kadin ? "#e8b795" : st ? "#c98a62" : "#eeb994"))), pan = kumasla(M(R?.pan ?? (st ? "#4a5a78" : "#4a4038")), 4), ust = R?.ust ?? (s.kadin ? "#2f7d78" : "#8a63a8"), gom = kumasla(M(st ? ust : "#fbf3e2"), 4), koyu = M("#2b2320"), sac = M(R?.sac ?? (s.kadin ? "#8c3f22" : st ? "#2a1f1c" : "#7d6f62")), pat = M(st ? "#3fa39a" : "#d9a13a");
  const kolM = st ? gom : kumasla(M("#fbf3e2", {}), 4), duz = { bas: new T.Group(), goz: new T.Group(), ust: new T.Group() }; g.add(duz.ust);
  // bacaklar dizden kırılır, ayakkabı bilekle gider
  g.bacak = [-1, 1].map(x => { const b = new T.Group(), d = new T.Group(), a = new T.Group(), ax = x * .13; b.add(bogum(.108, .088, .13, pan)); d.add(koy(bogum(.088, .078, .12, pan), 0, 0, 0), a); koy(a, -ax, -.33, 0); koy(d, 0, -.15, 0); b.add(d); koy(b, ax, .48, 0); b.diz = d; b.ayak = a; g.add(b);
    if (!st) { const e = new T.Group(); e.add(koy(kutu(.2, .13, .33, M("#5e3823"), .05), ax, .09, .04), koy(kutu(.205, .035, .34, koyu, .014), ax, .02, .04)); a.add(e); b.duz = e; } else { a.add(koy(kutu(.2, .12, .34, pat, .05), ax, .13, .04)); for (const z of [-.08, .15]) a.add(koy(silindir(.05, .05, .1, koyu, 14), ax, .05, z, 0, 0, PI / 2)); } return b; });
  g.add(giy(gom)); { const kl = sekil(new T.LatheGeometry([[.001, .37], [.12, .375], [.2, .41], [.232, .47], [.236, .53]].map(([a, b]) => new T.Vector2(a, b)), 32), pan); kl.scale.z = .96; g.add(kl); if (!st) g.add(koy(sekil(new T.TorusGeometry(.232, .022, 8, 36), koyu), 0, .515, 0, PI / 2), koy(kutu(.07, .055, .03, M("#c9a13b"), .01), 0, .515, .238)); }
  if (st) { g.add(koy(sekil(new T.TorusGeometry(.19, .075, 12, 28), gom), 0, .985, -.03, PI / 2 + .2)); g.add(koy(kutu(.27, .13, .04, M("#" + new T.Color(ust).multiplyScalar(.8).getHexString()), .02), 0, .58, .228));  g.add(koy(kutu(.15, .19, .03, M("#fbf3e2"), .02), 0, .74, .25)); g.add(koy(kutu(.09, .05, .02, M("#d4708a"), .01), 0, .77, .265)); for (const x of [-1, 1]) g.add(cubuk([x * .06, .94, .225], [x * .075, .8, .243], .008, M("#fbf3e2"))); }
  else { const y = kumasla(M("#8c3b46"), 4), kr = kumasla(M("#2f7d5b"), 4); duz.ust.add(giy(y, 1.055, a => a > .7 ? .09 + (a - .7) * 1.75 : a < .6 ? .09 + (.6 - a) * 2.2 : .09, 1, 20), serit([[0, .985, .19], [0, .93, .245], [0, .8, .262], [0, .67, .262]], t => .022 + .026 * Math.sin(PI * (.05 + .72 * t)), kr, 12, 8), koy(kutu(.075, .06, .05, kr, .02), 0, .975, .205)); for (const x of [-1, 1]) duz.ust.add(koy(kutu(.12, .06, .03, gom, .012), x * .066, 1.005, .17, -.5, x * .4, x * -.55)); for (const a of [.6, .69]) duz.ust.add(koy(kure(.016, M("#c9a13b")), .045, a, .262)); }
  const bas = new T.Group(); bas.add(duz.bas, duz.goz); bas.position.set(0, 1.25, 0);
  let yuz = basTak(M, R ? { burun: "kucuk", yuzBoy: 1.1, ...R } : st ? s.kadin ? { ten: "#e8b795", sac: "#8c3f22", stil: "at", toka: "#f2c14e", kirpik: 1, goz: "#4f8f6a", ruj: "#b8504a", burun: "kucuk", cil: 1, yuzBoy: 1.1 } : { ten: "#c98a62", sac: "#2a1f1c", stil: "kisa", burun: "kucuk", yuzBoy: 1.1 } : berberli({}), .25, true, s.canli); bas.add(yuz); bas.kirp = yuz.kirp; g.yuz = yuz;
  if (st) { const k = M("#f2c14e"); bas.add(koy(sekil(new T.TorusGeometry(.3, .028, 10, 28, PI), k), 0, .03, 0)); for (const x of [-1, 1]) bas.add(koy(silindir(.09, .09, .08, k), x * .28, .0, 0, 0, 0, PI / 2)); }
  else { const ys = M("#2f9e6a"), kep = sekil(new T.SphereGeometry(.285, 32, 16, 0, PI * 2, 0, PI * .5), ys); kep.scale.set(1.02, .92, 1.04); duz.bas.add(koy(kep, 0, .115, -.02, -.14), koy(silindir(.307, .307, .055, M("#fbf3e2"), 40), 0, .122, -.018, -.14), koy(kure(.035, M("#fbf3e2")), 0, .385, -.06)); const sip = sekil(new T.CylinderGeometry(.27, .3, .03, 32, 1, false, -PI / 2, PI), ys); sip.scale.set(1, 1, 1.2); duz.bas.add(koy(sip, 0, .14, .1, .06));
    for (const x of [-1, 1]) duz.goz.add(koy(sekil(new T.TorusGeometry(.062, .011, 8, 20), M("#c9a13b")), x * .09, .035, .247, 0, x * .12), cubuk([x * .148, .045, .24], [x * .262, .04, .0], .009, M("#c9a13b"))); const ic = tenle(M("#" + ten.color.clone().multiplyScalar(.72).getHexString())); for (const x of [-1, 1]) { const k = sekil(new T.SphereGeometry(.074, 11, 7), ten), c = sekil(new T.SphereGeometry(.05, 9, 5), ic); k.scale.set(.5, 1.12, .84); c.scale.set(.42, 1.05, .74); bas.add(koy(k, x * .268, -.012, -.028, 0, x * -.3, x * -.08), koy(c, x * .288, -.012, -.018, 0, x * -.3, x * -.08)); } /* kulak: yandan ve arkadan bakınca başın yönü belli olsun */ }
  g.add(bas); g.bas = bas; duz.bas.traverse(x => x.castShadow = false); /* siperlik yüzü karartmasın */
  g.kollar = [-1, 1].map(x => { const k = new T.Group(), on = new T.Group(); k.add(bogum(.078, .064, .17, kolM)); on.add(bogum(.064, .058, .1, kolM), koy(sekil(new T.TorusGeometry(.056, .015, 8, 20), kolM), 0, -.135, 0, PI / 2)); const e = koy(avuc(ten, .07, x), 0, -.14, 0); on.add(e); koy(on, 0, -.18, 0, -.3); k.add(on); k.on = on; k.el = e; const ed = kure(.115, M("#f2c14e")); ed.scale.set(1, 1.15, .85); ed.visible = false; on.add(koy(ed, 0, -.22, 0)); (g.eldiven ??= []).push(ed); koy(k, x * .27, .9, 0, -.5, 0, x * .15); g.add(k); return k; });
  g.eldivenTak = v => g.eldiven.forEach((e, i) => { e.visible = v; g.kollar[i].el.visible = !v; });
  const kep = new T.Group(); kep.add(koy(kutu(.52, .03, .52, M("#26323a"), .01), 0, .36, 0, 0, .78), koy(silindir(.2, .22, .12, M("#26323a")), 0, .29, 0), cubuk([.13, .32, .05], [.35, .16, .15], .012, M("#f2c14e"))); kep.visible = false; bas.add(kep); g.kep = kep;
  g.onluk = duz.ust;
  // Giyilen eşyayı göster, o yerin düz hâlini sakla. Ayakkabı ikiye bölünür, her teki kendi bacağına takılır
  if (!st) { const parca = {}; const tak = (yer, x) => { const e = giysi(M, x); if (yer !== "ayak") { (yer === "bas" || yer === "goz" ? bas : g).add(e); return [e]; } const iki = g.bacak.map(b => { const q = new T.Group(); b.ayak.add(q); return q; }); for (const c of [...e.children]) iki[c.position.x > 0 ? 1 : 0].add(c); return iki; };
    let berberAn = "[{},false]"; g.giydir = giyili => { const br = giyili.berber ?? {}, im = JSON.stringify([br.sac || br.biyik || br.renk ? br : {}, !!giyili.bas]); if (im !== berberAn) { berberAn = im; bas.remove(yuz); yuz.traverse(x => x.geometry?.dispose()); yuz = basTak(M, berberli(br, !!giyili.bas), .25, true); bas.add(yuz); bas.kirp = yuz.kirp; } for (const yer in GIYSI) { const k = giyili[yer]; if (duz[yer]) duz[yer].visible = (!k || k === "pelerin") && !(yer === "bas" && br.sac); if (yer === "ayak") g.bacak.forEach(b => b.duz.visible = !k); for (const x of GIYSI[yer]) { if (x === k && !parca[x]) parca[x] = tak(yer, x); parca[x]?.forEach(e => e.visible = x === k); } } kolM.color.set({ esofman: "#2f6fb0", smokin: "#1f2226" }[giyili.ust] ?? "#fbf3e2"); }; }
  return g;
}
