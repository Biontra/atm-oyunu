// Açılış: icadın örtüsü mahallenin önünde kalkar, dört komşu puan tabelası kaldırır. Sırası ve saati acilis-kural.js'te, burası çizer.
// Komşular bize dönükken ATM arkalarında kalır: içindeki adam yarığından bakıp her puana sevinir ya da siner, onlar görmez.
import * as T from "three";
import * as P from "./parca.js";
import * as V from "./evler.js";
import { insan } from "./insan.js";
import { basYap, AGIZ } from "./yuz.js";
import { kediYap } from "./kedi.js";
import { akRenk } from "./ten.js";
import { GURULTU, dokuTuru } from "./gorsel.js";
import { TIP, KONUSAN } from "./kisiler.js";
import { BLOK, KOSU, tepeler } from "./sokak.js";
import * as K from "./acilis-kural.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const { koy, silindir, sekil, tuval } = P, PI = Math.PI, YAZI = "'Barlow Condensed',Helvetica,Arial";
// parca.js ile aynı biçimler, burada her şey uzaktan göründüğü için daha az üçgenle
const yk = (w, h, d, m, r = .06) => sekil(new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m), bx = (w, h, d, m) => sekil(new T.BoxGeometry(w, h, d), m), kure = (r, m, n = 10) => sekil(new T.SphereGeometry(r, n, n * .7 | 0), m), halkaG = (r, k, m, a = PI * 2, n = 14) => sekil(new T.TorusGeometry(r, k, 5, n, a), m);
const yaklas = (a, b, hiz, dt) => a + (b - a) * (1 - Math.exp(-hiz * dt)), ara = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), yum = (x, a = 0, b = 1) => { x = ara((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const ORNEK = { fikir: "cay", bolge: "mahalle", ad: "Çay veren ATM", juri: [{ ad: "Nermin Teyze", kim: TIP[0], puan: 9, soz: "Yaşlılara çay, tam bana göre. Dizim bile düzeldi." }, { ad: "Berber Kemal", kim: TIP[1], puan: 7, soz: "Çayı iyi demlemişsin, sözü biraz kısa kalmış." }, { ad: "Zeliha", kim: KONUSAN.kisi3, puan: 10, soz: "Bardak bile ince belli! Bunu kim düşündü?" }, { ad: "Bakkal Nuri", kim: TIP[3], puan: 3, soz: "İki kere bozuldu, üstüme döküldü." }], toplam: 7.3, cita: 5, sonuc: "tuttu", rekor: true, merakli: 34 };

// ---- Tek malzeme: köşe rengi ve yüzey türüyle ten, kumaş, saç, göz, metal, ahşap ve ışık aynı çizimden çıkar
const TUR = { duz: 0, ten: 1, kumas: 2, sac: 3, ak: 4, iris: 5, isik: 6, metal: 7, ahsap: 8 };
const turu = m => { const y = m.userData.yuzey, u = m.userData.uvRenk; return u ? (u === akRenk ? TUR.ak : TUR.iris) : m.isMeshBasicMaterial ? TUR.isik : y === "ten" ? TUR.ten : y === "sac" ? TUR.sac : y ? TUR.kumas : m.metalness > .25 ? TUR.metal : dokuTuru("#" + m.color.getHexString()) === "ahsap" ? TUR.ahsap : TUR.duz; };
const KABART = "\nvec3 kabart(vec3 p, vec3 n, float h){ vec3 sx = dFdx(p), sy = dFdy(p), r1 = cross(sy, n), r2 = cross(n, sx); float det = dot(sx, r1); vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2), k = abs(det) * n - g; return dot(k, k) > 1e-20 ? normalize(k) : n; }";
function boyaYap() {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .74 }); m.defines.TEN = ""; /* yüzler çizgisiz, yumuşak gölge */ m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float yz; varying float vY; varying vec3 vT; varying vec2 vU;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvT = position; vY = yz; vU = uv;");
    const isik = "vec3 irradiance = dotNL * directLight.color;", parca = T.ShaderChunk.lights_physical_pars_fragment;
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vY; varying vec3 vT; varying vec2 vU;" + GURULTU + KABART + "\nfloat tr(float n){ return 1. - step(.5, abs(vY - n)); }")
      .replace("#include <lights_physical_pars_fragment>", parca.replace(isik, "vec3 sar = vec3(.24, .15, .11) * tr(1.), irradiance = saturate((dot(geometryNormal, directLight.direction) + sar) / (1. + sar)) * mix(directLight.color, mix(vec3(dot(directLight.color, vec3(.3, .55, .15))), directLight.color, .45), tr(1.));"))
      .replace("#include <color_fragment>", `#include <color_fragment>
float tn = tr(1.), ks = tr(2.), sc = tr(3.), ak = tr(4.), ir = tr(5.), ys = tr(6.), mt = tr(7.), ah = tr(8.), b1 = gn(vT * 3.1), b2 = gn(vT * 26.); vec3 dc = diffuseColor.rgb;
dc *= mix(vec3(1.), vec3(.975, .95, .94) + vec3(.03, .06, .07) * b1 + .035 * b2, tn); dc = mix(dc, mix(vec3(dot(dc, vec3(.35, .5, .15))), dc, .86), tn); dc *= mix(1., .93 + .1 * b1 + .04 * b2, tr(0.));
vec3 kp = vT * 4.; float k1 = gn(vec3(kp.x * 1.1 + kp.y * .7, kp.y * 2.1 - kp.x * 1.2, kp.z * 1.3)), k2 = gn(vec3(kp.x * 2.6 - kp.y * 1.1, kp.y * 4.4 + kp.x * 1.6, kp.z * 2.4) + 5.), kv = (1. - abs(2. * k1 - 1.)) * .68 + (1. - abs(2. * k2 - 1.)) * .32, kw = 1. - smoothstep(.2, .7, fwidth(kp.y) * 34.), dk = (gn(kp * 34.) - .5) * kw; dc *= mix(1., .84 + .2 * kv + .12 * dk, ks);
float t1 = gn(vec3(vU.x * 1.5, vU.y * 1.3, 3.)), t2 = gn(vec3(vU.x * 6., vU.y * 2.2, 9.)), w1 = 1. - smoothstep(.35, 1.1, fwidth(vU.x) * 1.5), w2 = 1. - smoothstep(.25, .8, fwidth(vU.x) * 6.), tel = .5 + (t1 - .5) * .6 * w1 + (t2 - .5) * .5 * w2; dc *= mix(1., .7 + .56 * tel, sc);
dc *= mix(vec3(1.), mix(vec3(1.), vec3(.6, .5, .48), smoothstep(.58, 1., vU.y)) * mix(vec3(.96, .84, .8), vec3(1.), smoothstep(.1, .42, vU.y)), ak);
float ry = 1. - vU.y, lif = gn(vec3(vU.x * 70., ry * 3., 2.)); vec3 iz = dc * (.75 + .7 * lif + .5 * smoothstep(.75, .5, ry) * step(ry, 1.)); iz = mix(vec3(.012, .008, .007), iz, smoothstep(.42, .48, ry)) * (1. - .75 * smoothstep(.83, .95, ry)); dc = mix(dc, iz, ir);
float au = gn(vT * vec3(7., 7., 1.3)), a1 = .5 + .5 * sin((vT.x * 11. + vT.y * 9. + au * 5.) * 3.2); dc *= mix(1., .76 + .24 * a1 + .14 * gn(vT * vec3(70., 70., 5.)), ah); diffuseColor.rgb = dc;`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + tn * (-.14 + (b2 - .5) * .16) + ks * .14 + sc * (-.24 + (.5 - tel) * .5) - (ak + ir) * .54 - mt * .42, .08, 1.);")
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = mt * .5;")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal = kabart(-vViewPosition, normal, ks * (kv * .011 + dk * .0011) + sc * tel * .012);")
      .replace("#include <opaque_fragment>", "float kn = 1. - saturate(dot(normal, normalize(vViewPosition))); outgoingLight += diffuseColor.rgb * (vec3(1., .74, .6) * pow(kn, 3.) * .1 * tn + pow(kn, 2.4) * .3 * ks); outgoingLight = mix(outgoingLight, diffuseColor.rgb, ys);\n#include <opaque_fragment>");
  }; m.customProgramCacheKey = () => "acilis-boya"; return m;
}

// ---- Dökme: bir gövdenin bütün parçaları tek ağ olur, eklemleri kemik olarak kalır. Bir insan tek çizimdir
// ince(tür, yarıçap): yakın köşelerin birleşeceği kare, 0 ise dokunma, eksi ise at. on: hep bize dönük duran eklemler, sırtları atılır. sacli: ensesi saçla örtülü baş, altındaki deri atılır. yuz: { ag, no } o ağın hangi yüz şekilleri taşınacak
// Ampul, düğme gibi avuçtan küçük yuvarlaklar 396 üçgen harcamasın
const ufak = (tur, b) => b < .06 ? b * .5 : 0;
function dok(kok, eklem = [], ince, yuz, on, sacli) {
  kok.updateMatrixWorld(true); const ters = kok.matrixWorld.clone().invert(), sira = [kok, ...eklem], no = new Map(sira.map((k, i) => [k, i])), h = { p: [], n: [], c: [], u: [], y: [], k: [], ix: [], say: 0 }, mx = new T.Matrix4(), hucre = new Map(), kac = [], gor = new Set(), e = new T.Vector3(), yuzler = new Set(on?.map(x => no.get(x))), geri = i => h.n[i * 3 + 2] < -.35 * Math.hypot(h.n[i * 3], h.n[i * 3 + 1], h.n[i * 3 + 2]), sNo = sacli ? no.get(sacli) : -1, sY = sacli ? e.setFromMatrixPosition(sacli.matrixWorld).applyMatrix4(ters).y - .04 : 0, ust = i => h.p[i * 3 + 1] > sY * kac[i], arka = (a, b, c, kem, agiz) => (agiz || yuzler.has(kem) || kem === sNo && h.y[a] === TUR.ten && ust(a) && ust(b) && ust(c)) && geri(a) && geri(b) && geri(c);
  const gez = (o, kem) => {
    if (!o.visible) return; kem = no.get(o) ?? kem; const m = o.material;
    if (o.isMesh && !Array.isArray(m) && !m.transparent && (!m.map || m.userData.uvRenk)) {
      const ge = o.geometry.clone().applyMatrix4(mx.multiplyMatrices(ters, o.matrixWorld)), A = ge.attributes, t = turu(m), renk = t === TUR.iris ? m.userData.uvRenk(.3) : t === TUR.ak ? akRenk() : m.color.toArray(), V_ = m.vertexColors && A.color, yer = [], sert = /^(Box|Cylinder|Extrude)/.test(o.geometry.type); ge.computeBoundingSphere(); const kare = yuz?.ag === o || o.userData.tam ? 0 : ince?.(t, ge.boundingSphere.radius) ?? 0; if (kare < 0) return ge.dispose();
      for (let i = 0; i < A.position.count; i++) {
        const x = A.position.getX(i), y = A.position.getY(i), z = A.position.getZ(i), a = A.normal.getX(i), b = A.normal.getY(i), c = A.normal.getZ(i), r = V_ ? [renk[0] * V_.getX(i), renk[1] * V_.getY(i), renk[2] * V_.getZ(i)] : renk; let j, ad;
        if (kare) { ad = [kem, t, Math.round(x / kare), Math.round(y / kare), Math.round(z / kare), kare.toFixed(3), sert ? Math.round(a) * 9 + Math.round(b) * 3 + Math.round(c) : 0, m.color.getHex()].join(); j = hucre.get(ad); }
        if (j === undefined) { j = h.say++; if (kare) hucre.set(ad, j); kac.push(1); h.p.push(x, y, z); h.n.push(a, b, c); h.c.push(...r); h.u.push(A.uv?.getX(i) ?? 0, A.uv?.getY(i) ?? 0); h.y.push(t); h.k.push(kem); }
        else { kac[j]++; h.p[j * 3] += x; h.p[j * 3 + 1] += y; h.p[j * 3 + 2] += z; h.n[j * 3] += a; h.n[j * 3 + 1] += b; h.n[j * 3 + 2] += c; for (let q = 0; q < 3; q++) h.c[j * 3 + q] += r[q]; } yer.push(j);
      }
      if (yuz?.ag === o) { h.mor = []; const m3 = new T.Matrix3().setFromMatrix4(mx); for (const f of yuz.no) { const D = o.geometry.morphAttributes.position[f], l = []; for (let i = 0; i < D.count; i++) { e.fromBufferAttribute(D, i).applyMatrix3(m3); l.push([yer[i], e.x, e.y, e.z]); } h.mor.push(l); } }
      const I = ge.index?.array, n = I ? I.length : yer.length; for (let i = 0; i < n; i += 3) { const a = yer[I ? I[i] : i], b = yer[I ? I[i + 1] : i + 1], c = yer[I ? I[i + 2] : i + 2]; if (a === b || b === c || a === c || arka(a, b, c, kem, yuz?.ag === o)) continue; if (kare) { const s = Math.min(a, b, c), l = Math.max(a, b, c), k = (s * 131072 + a + b + c - s - l) * 131072 + l; if (gor.has(k)) continue; gor.add(k); } h.ix.push(a, b, c); } ge.dispose();
    } o.children.forEach(x => gez(x, kem));
  }; gez(kok, 0);
  const bozuk = new Set(); for (let j = 0; j < h.say; j++) if (kac[j] > 1) { const i = j * 3, u = Math.hypot(h.n[i], h.n[i + 1], h.n[i + 2]) || 1; if (u < kac[j] * .8) bozuk.add(j); for (let q = 0; q < 3; q++) { h.p[i + q] /= kac[j]; h.c[i + q] /= kac[j]; h.n[i + q] /= u; } }
  // birleşince yönü dağılan köşe, yönünü çevresindeki üçgenlerden alır
  if (bozuk.size) { const N = new Map([...bozuk].map(j => [j, new T.Vector3()])), a = new T.Vector3(), b = new T.Vector3(); for (let i = 0; i < h.ix.length; i += 3) { const l = [h.ix[i], h.ix[i + 1], h.ix[i + 2]]; if (!l.some(j => bozuk.has(j))) continue; e.fromArray(h.p, l[0] * 3); a.fromArray(h.p, l[1] * 3).sub(e); b.fromArray(h.p, l[2] * 3).sub(e); a.cross(b); for (const j of l) N.get(j)?.add(a); } for (const [j, n] of N) if (n.lengthSq() > 1e-12) n.normalize().toArray(h.n, j * 3); }
  h.kem = sira.map((o, i) => { let u = o.parent; while (i && !no.has(u)) u = u.parent; const ust = i ? no.get(u) : -1; return { o, ust, m: i ? sira[ust].matrixWorld.clone().invert().multiply(o.matrixWorld) : new T.Matrix4() }; }); return h;
}
function geoYap(l) { // l: dökülmüş gövdeler; boya: [eski renk, yeni renk]
  const ge = new T.BufferGeometry(), top = l.reduce((a, x) => a + x.h.say, 0), D = { p: new Float32Array(top * 3), n: new Float32Array(top * 3), c: new Float32Array(top * 3), u: new Float32Array(top * 2), y: new Float32Array(top), k: new Uint16Array(top * 4), w: new Float32Array(top * 4) }, ix = []; let v = 0, kb = 0;
  for (const { h, boya } of l) {
    D.p.set(h.p, v * 3); D.n.set(h.n, v * 3); D.c.set(h.c, v * 3); D.u.set(h.u, v * 2); D.y.set(h.y, v); if (h.mor) { ge.morphTargetsRelative = true; ge.morphAttributes.position = h.mor.map(q => { const d = new Float32Array(top * 3); for (const [j, x, y, z] of q) d.set([x, y, z], (v + j) * 3); return new T.BufferAttribute(d, 3); }); }
    for (let i = 0; i < h.say; i++) { D.k[(v + i) * 4] = kb + h.k[i]; D.w[(v + i) * 4] = 1; if (boya && Math.abs(h.c[i * 3] - boya[0].r) + Math.abs(h.c[i * 3 + 1] - boya[0].g) + Math.abs(h.c[i * 3 + 2] - boya[0].b) < .004) { D.c[(v + i) * 3] = boya[1].r; D.c[(v + i) * 3 + 1] = boya[1].g; D.c[(v + i) * 3 + 2] = boya[1].b; } } for (const i of h.ix) ix.push(i + v); v += h.say; kb += h.kem.length; }
  for (const [ad, a, b] of [["position", D.p, 3], ["normal", D.n, 3], ["color", D.c, 3], ["uv", D.u, 2], ["yz", D.y, 1]]) ge.setAttribute(ad, new T.BufferAttribute(a, b)); ge.setIndex(ix); return [ge, D];
}
const golgeli = m => { m.castShadow = m.receiveShadow = true; return m; };
const katiYap = (g, m) => golgeli(new T.Mesh(geoYap([{ h: dok(g, [], ufak, null, [g]) }])[0], m));
function canliYap(l, m) {
  const [ge, D] = geoYap(l), ag = golgeli(new T.SkinnedMesh(ge, m)), hepsi = []; ge.setAttribute("skinIndex", new T.BufferAttribute(D.k, 4)); ge.setAttribute("skinWeight", new T.BufferAttribute(D.w, 4));
  const al = l.map(({ h }) => { const b = h.kem.map(k => { const x = new T.Bone(); k.m.decompose(x.position, x.quaternion, x.scale); x.y0 = x.position.y; x.z0 = x.rotation.z; return x; }); h.kem.forEach((k, i) => (k.ust < 0 ? ag : b[k.ust]).add(b[i])); hepsi.push(...b); const yol = new Map(h.kem.map((k, i) => [k.o, b[i]])); return o => yol.get(o); });
  ag.updateMatrixWorld(true); ag.bind(new T.Skeleton(hepsi), new T.Matrix4()); ag.frustumCulled = false; return { ag, al };
}
const agSil = a => { a.parent?.remove(a); a.geometry.dispose(); a.skeleton?.dispose(); };

// ---- Yazı: eni aşmayan en büyük boy, en çok iki satır
function sigdir(c, yazi, en, boy, enAz, satir = 2, kalin = 800) { const kel = yazi.split(/\s+/); for (; ; boy -= 2) { c.font = `${kalin} ${boy}px ${YAZI}`; const l = [""]; for (const k of kel) { const y = l.at(-1) ? l.at(-1) + " " + k : k; if (c.measureText(y).width <= en || !l.at(-1)) l[l.length - 1] = y; else l.push(k); } if (l.length <= satir && l.every(x => c.measureText(x).width <= en) || boy <= enAz) return { boy, l: l.slice(0, satir + 1) }; } }
const halka = p => p >= 9 ? "#e0a52c" : p >= 7 ? "#2f9e6a" : p > 3 ? "#d98a2b" : "#c4473a";

// ---- Bakış: durağan kamera. Arkadaki sokak bu gözden bir kez çizilir
const GOZ = [0, 2.2, 6.56], EGIM = .0875, TAN = .3839, SY = 1, ATM = { z: -2.75, b: 1.05 }, UST = SY + 2.12 * ATM.b;
const PALET = { mahalle: { a: "#2f7d5b", b: "#f3ead6", ortu: "#6f1a30" }, meydan: { a: "#7a2f38", b: "#ead9b4", ortu: "#234a6b" }, sahil: { a: "#2f5f8c", b: "#fbf6ea", ortu: "#b8433a" }, hava: { a: "#27527f", b: "#ffd98a", ortu: "#5a3a78" }, koy: { a: "#a5503c", b: "#f3e2b4", ortu: "#2f6b4c" } };
const ALACA = { sis: "#a9707c", gok: ["#25285c", "#7f5488", "#f4a566"], tepe: ["#6d4d78", "#4c3a63"], ev: "#5b4570", fener: 1 };

export function acilisKur(r, M) {
  const R = V.boyaKutusu(M), boya = boyaYap(), S = {}, v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), v4 = new T.Vector3(), q1 = new T.Quaternion(), d3 = new T.Object3D(), ASAGI = new T.Vector3(0, -1, 0), renk = new T.Color();
  let o = null, t = 0, gen = 390, yuk = 844, icat = null, icatOynat = null, sonDokun = -9; const altin = M("#d9a04a", { metalness: .55, roughness: .3 });

  // ---- Arka sokak: üç boyutlu kurulur, bir kez resme çizilir, uzaktaki tek levhaya konur
  function* sokakCek(bolge) { // her yield bir ara: hazirla kareler arasında bölebilsin
    const Y = KOSU[bolge], H = ALACA, s = new T.Scene(), oran = .8, tan = TAN * 1.25, cam = new T.PerspectiveCamera(Math.atan(tan) * 360 / PI, oran, .1, 170); cam.position.set(...GOZ); cam.rotation.x = -Math.atan(EGIM); s.fog = new T.Fog(H.sis, 16, 74); s.background = new T.Color(H.sis);
    s.add(new T.HemisphereLight("#a694d6", "#7d5040", 1.25)); const g = new T.DirectionalLight("#ff9c5e", 1.9); g.position.set(5, 6, 4); s.add(g);
    const yol = tuval(512, 512, Y.yol); yol.wrapS = yol.wrapT = T.RepeatWrapping; yol.repeat.set(1, 92 / 3.9); s.add(koy(new T.Mesh(new T.PlaneGeometry(3.9, 92), new T.MeshStandardMaterial({ map: yol, roughness: .92, color: "#d8c2cc" })), 0, 0, -40, -PI / 2));
    const u = V.tohumlu(9), gok = tuval(1536, 1024, c => {
      const a = c.createLinearGradient(0, 470, 0, 880); a.addColorStop(0, H.gok[0]); a.addColorStop(.55, H.gok[1]); a.addColorStop(1, H.gok[2]); c.fillStyle = a; c.fillRect(0, 0, 1536, 1024); const b = c.createRadialGradient(768, 850, 10, 768, 850, 300); b.addColorStop(0, "rgba(255,226,160,.95)"); b.addColorStop(.35, "rgba(255,178,106,.5)"); b.addColorStop(1, "rgba(255,150,100,0)"); c.fillStyle = b; c.fillRect(0, 400, 1536, 624);
      for (let i = 0; i < 90; i++) { const y = 440 + u() * 230; c.globalAlpha = (.25 + u() * .6) * (1 - (y - 440) / 260); c.fillStyle = "#fff3dc"; c.fillRect(u() * 1536, y, 2, 2); } c.globalAlpha = 1;
      for (const [x, y, w] of [[640, 742, 120], [900, 716, 150], [760, 690, 90], [520, 700, 140], [1040, 752, 120]]) for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? "rgba(255,190,140,.35)" : "rgba(214,120,130,.4)"; c.beginPath(); c.ellipse(x + (i - 1.5) * w * .3, y + i * 4, w * (.5 - i * .05), 7 - i, 0, 0, 7); c.fill(); }
      Y.gok ? Y.gok(c, H, u, true) : tepeler(c, H, u, true); });
    s.add(koy(new T.Mesh(new T.PlaneGeometry(165, 110), new T.MeshBasicMaterial({ map: gok, fog: false })), 0, 43, -92)); const z = Y.zemin?.(R); if (z) s.add(z.g); const L = []; yield;
    for (let i = 0; i < 5; i++) { const b = Y.blok(R, (i + 1) % 4), z0 = 1 - i * BLOK; s.add(koy(b.g, 0, 0, z0)); for (const [x, zz] of b.lamba) L.push([x, zz + z0, 2.1]); yield; } if (L.length) { const h = V.isikHavuzu(L); h.material.opacity = .85; s.add(koy(h, 0, .02, 0)); s.add(haleYap(L.map(([x, zz]) => [x * 1.02, 2.5, zz, .8]), .75)); }
    const hedef = new T.WebGLRenderTarget(960, 1200, { type: T.HalfFloatType, samples: 4 }), once = r.getRenderTarget(); r.setRenderTarget(hedef); r.clear(); r.render(s, cam); r.setRenderTarget(once);
    s.traverse(x => { x.geometry?.dispose(); if (x.material?.map && !x.material.map.userData.ortak) { x.material.map.dispose(); x.material.dispose(); } }); hedef.uzunluk = [oran, tan]; return hedef;
  }
  // Işık halesi: ampullerin çevresi. l: [x, y, z, yarıçap]
  function haleYap(l, guc) { const p = [], u = [], ix = []; l.forEach(([x, y, z, a], i) => { p.push(x - a, y - a, z, x + a, y - a, z, x + a, y + a, z, x - a, y + a, z); u.push(0, 0, 1, 0, 1, 1, 0, 1); ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }); const ge = new T.BufferGeometry(); ge.setAttribute("position", new T.Float32BufferAttribute(p, 3)); ge.setAttribute("uv", new T.Float32BufferAttribute(u, 2)); ge.setIndex(ix); const m = new T.Mesh(ge, new T.MeshBasicMaterial({ map: hale(), transparent: true, opacity: guc, blending: T.AdditiveBlending, depthWrite: false, fog: false })); m.renderOrder = 2; return m; }
  let haleT; const hale = () => { if (!haleT) { haleT = tuval(128, 128, c => { const a = c.createRadialGradient(64, 64, 2, 64, 64, 64); a.addColorStop(0, "rgba(255,226,160,.9)"); a.addColorStop(.16, "rgba(255,204,122,.42)"); a.addColorStop(.45, "rgba(255,180,92,.13)"); a.addColorStop(1, "rgba(255,160,70,0)"); c.fillStyle = a; c.fillRect(0, 0, 128, 128); }); haleT.userData.ortak = true; } return haleT; };

  // ---- Sahne tahtası: kalas zemin, pileli etek, kenar lambaları, iki direk ve ampul ipi
  function sahneYap(bolge) {
    const g = new T.Group(), C = PALET[bolge], a = R(C.a), b = R(C.b), W = 3.9, on = -1.42, arka = -4.3, tahta = ["#a9763f", "#a86a3a", "#8d5a34"].map(x => M(x)), isikL = [];
    for (let i = 0; i < 15; i++) g.add(koy(bx(W / 15 - .012, .07, on - arka, tahta[(i * 7) % 3]), -W / 2 + (i + .5) * W / 15, SY - .035, (on + arka) / 2)); g.add(koy(bx(W, .04, on - arka - .02, M("#4a3024")), 0, SY - .075, (on + arka) / 2), koy(yk(W + .1, .13, .12, altin, .04), 0, SY - .045, on + .03));
    const n = 24; for (let i = 0; i < n; i++) { const x = -W / 2 + (i + .5) * W / n, c = sekil(new T.CylinderGeometry(.071, .09, SY - .12, 7, 1, true, -PI / 2, PI), i % 2 ? a : b); g.add(koy(c, x, (SY - .12) / 2, on - .035)); } for (let i = 0; i < 13; i++) { const x = -W / 2 + (i + .5) * W / 13, s = sekil(new T.CylinderGeometry(.15, .15, .035, 10, 1, false, -PI / 2, PI), i % 2 ? b : a); g.add(koy(s, x, SY - .11, on + .055, -PI / 2, 0, 0), koy(halkaG(.15, .014, altin, PI, 6), x, SY - .11, on + .072, 0, 0, PI)); }
    for (let i = 0; i < 6; i++) { const x = (i - 2.5) * .62; g.add(koy(sekil(new T.SphereGeometry(.085, 9, 4, 0, PI * 2, 0, PI / 2), altin), x, SY + .015, on - .02, -.5), koy(kure(.045, R.IS("#ffe6ae")), x, SY + .035, on - .08)); }
    // ortadaki levhanın çerçevesi
    g.add(koy(yk(2.22, .6, .07, altin, .06), 0, .5, on + .1), koy(yk(2.1, .49, .08, M("#1f5a43"), .05), 0, .5, on + .105)); for (const x of [-1, 1]) for (const y of [-1, 1]) g.add(koy(kure(.028, M("#fbf3e2")), x * 1.075, .5 + y * .262, on + .14));
    for (const x of [-1, 1]) { const px = x * 1.72, dz = -3.7; g.add(koy(silindir(.045, .06, 4.2, M("#7a4a2e"), 12), px, SY + 2.05, dz), koy(kure(.085, altin), px, SY + 4.18, dz), koy(silindir(.12, .15, .1, M("#7a4a2e"), 14), px, SY + .05, dz)); for (let i = 0; i < 7; i++) g.add(koy(halkaG(.062, .02, i % 2 ? b : a, PI * 2, 9), px, SY + .8 + i * .5, dz, PI / 2 + .25)); }
    // ampul ipleri: direkten direğe ve öne doğru
    const ip_ = l => sekil(new T.TubeGeometry(new T.CatmullRomCurve3(l.map(q => new T.Vector3(...q))), 14, .011, 4), M("#2b2320")), ip = (A, B, sark, say) => { const f = k => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k - Math.sin(k * PI) * sark, A[2] + (B[2] - A[2]) * k]; g.add(ip_([0, .25, .5, .75, 1].map(f))); for (let i = 0; i < say; i++) { const [x, y, z] = f((i + .5) / say); g.add(koy(silindir(.022, .026, .05, M("#2b2320"), 5), x, y - .03, z), koy(kure(.052, R.IS("#ffe2a0"), 7), x, y - .095, z)); isikL.push([x, y - .095, z + .06, .34]); } };
    ip([-1.72, SY + 4.12, -3.7], [1.72, SY + 4.12, -3.7], .34, 9); ip([-1.72, SY + 4.12, -3.7], [-1.5, 5.1, 1.2], .5, 5); ip([1.72, SY + 4.12, -3.7], [1.5, 5.1, 1.2], .5, 5);
    // sahnenin önü taş, komşuların durduğu yer bir basamak aşağıda: baktığın yerden yalnız boşluklarda görünür
    g.add(koy(bx(7, 1.9, .1, M("#6f5a52")), 0, -1.0, -1.16)); for (let y = 0; y < 5; y++) for (let i = 0; i < 9; i++) g.add(koy(bx(.6, .3, .06, M(["#8c7468", "#7d675c", "#967e70"][(i * 5 + y * 3) % 3])), -2.6 + i * .65 + (y % 2) * .32, -.2 - y * .34, -1.11)); g.add(koy(bx(7, .12, .34, M("#a08a7a")), 0, -.05, -1.2));
    // kedinin oturduğu çay sandığı
    { const q = new T.Group(), ah = [M("#c08a4e"), M("#a9763f")]; for (let i = 0; i < 3; i++) for (const [w, d, x, z] of [[.6, .03, 0, .235], [.03, .46, .3, 0], [.03, .46, -.3, 0]]) q.add(koy(bx(w, .105, d, ah[i % 2]), x, .06 + i * .118, z)); for (const x of [-.27, .27]) q.add(koy(bx(.06, .36, .03, ah[1]), x, .18, .262)); for (let i = 0; i < 4; i++) q.add(koy(bx(.155, .03, .52, ah[(i + 1) % 2]), -.24 + i * .16, .375, 0)); q.add(koy(bx(.24, .12, .012, a), 0, .19, .258)); g.add(koy(q, 1.2, SY, -1.86, 0, -.12)); }
    // saksıda sardunya
    { const q = new T.Group(); q.add(koy(silindir(.17, .12, .24, M("#b5603c"), 18), 0, .12, 0), koy(silindir(.19, .19, .05, M("#c9724a"), 18), 0, .24, 0)); for (let i = 0; i < 11; i++) { const f = i * 2.4, q2 = .05 + (i % 4) * .035; q.add(koy(kure(.075, M(i % 2 ? "#4f8a4a" : "#3f7540"), 7), Math.cos(f) * q2, .31 + (i % 3) * .05, Math.sin(f) * q2)); } for (let i = 0; i < 9; i++) { const f = i * 2.4 + 1; q.add(koy(kure(.042, M(i % 3 ? "#d8443c" : "#e87f8a"), 6), Math.cos(f) * .13, .42 + (i % 3) * .05, Math.sin(f) * .12 + .03)); } g.add(koy(q, -1.24, SY, -1.78)); }
    const ag = katiYap(g, boya); ag.castShadow = false; return { ag, hale: haleYap(isikL, .85) };
  }

  // ---- ATM: yeşil gövde, altın kuşak, üstünde gözetleme yarığı. Yarığın ardında veznedarın kendi başı durur
  function atmYap(giyili) {
    const g = new T.Group(), ye = M("#2f7d5b"), ac = M("#3b946c"), ko = M("#1b2326"), kr = M("#f3ead6"), kapak = new T.Group(), adam = P.adam(M), bas = adam.bas;
    g.add(koy(yk(1.62, .14, 1.34, ko, .05), 0, .07, 0), koy(yk(1.5, 1.28, 1.2, ye, .09), 0, .74, 0), koy(yk(1.5, .5, .5, ye, .07), 0, 1.6, -.35)); for (const x of [-1, 1]) g.add(koy(yk(.32, .5, 1.2, ye, .07), x * .59, 1.6, 0)); g.add(koy(yk(1.5, .17, 1.2, ye, .06), 0, 1.835, 0), koy(yk(.94, .12, .3, ye, .03), 0, 1.4, .44));
    g.add(koy(yk(1.58, .07, 1.28, altin, .03), 0, 1.345, 0), koy(yk(1.68, .1, 1.38, altin, .045), 0, 1.955, 0), koy(yk(1.46, .06, 1.16, ye, .02), 0, 2.01, 0), koy(silindir(.5, .56, .09, altin, 36), 0, 2.075, 0), koy(silindir(.45, .45, .02, kr, 36), 0, 2.125, 0));
    // yarık: altın çerçeve, ılık iç ışık, aşağı kayan kapakçık
    for (const [w, h, x, y] of [[1.02, .05, 0, 1.765], [1.02, .05, 0, 1.445], [.05, .37, -.485, 1.605], [.05, .37, .485, 1.605]]) g.add(koy(yk(w, h, .07, altin, .022), x, y, .605)); g.add(koy(bx(.94, .36, .03, R.IS("#8a4f22")), 0, 1.6, -.09)); kapak.add(yk(.94, .31, .04, ac, .015)); for (const x of [-.3, 0, .3]) kapak.add(koy(bx(.2, .02, .02, ye), x, .06, .025), koy(bx(.2, .02, .02, ye), x, 0, .025)); kapak.add(koy(yk(.2, .035, .04, altin, .015), 0, .11, .03)); g.add(koy(kapak, 0, 1.605, .55));
    // ekran, tuş rafı, para ağzı
    g.add(koy(yk(1.26, .6, .09, altin, .07), 0, 1.0, .6), koy(yk(1.18, .52, .1, ko, .06), 0, 1.0, .612), koy(yk(1.34, .09, .34, altin, .035), 0, .625, .72, .1), koy(yk(.5, .04, .24, ko, .015), .28, .675, .74, .1)); for (let i = 0; i < 8; i++) g.add(koy(bx(.085, .04, .075, i === 7 ? M("#d8443c") : i === 3 ? M("#4fa06a") : kr), .115 + (i % 4) * .11, .7 - Math.floor(i / 4) * .008, .69 + Math.floor(i / 4) * .1, .1));
    g.add(koy(bx(.3, .03, .16, ko), -.36, .675, .76, .1), koy(bx(.2, .012, .1, M("#6fae7a")), -.36, .7, .78, .16), koy(yk(.92, .17, .08, ko, .04), -.08, .4, .6), koy(yk(.74, .035, .06, R.IS("#9be8a8"), .012), -.08, .42, .625), koy(yk(.86, .05, .2, altin, .02), -.08, .31, .68, .25), koy(yk(.22, .3, .06, kr, .03), .55, .4, .6), koy(bx(.15, .025, .03, ko), .55, .46, .63), koy(kure(.022, R.IS("#ff7a5c")), .55, .35, .632));
    { const f = koy(bx(.13, .22, .008, M("#fffaf0")), .55, .53, .65, .35); g.add(f); } for (let i = 0; i < 4; i++) for (const x of [-1, 1]) g.add(koy(bx(.03, .03, .7, ko), x * .752, .5 + i * .1, 0)); for (let i = 0; i < 11; i++) g.add(koy(kure(.032, R.IS("#ffe2a0"), 7), -.72 + i * .144, 1.955, .7)); for (const x of [-.66, .66]) for (const y of [.22, 1.2]) g.add(koy(kure(.025, altin), x, y, .6));
    adam.giydir?.(giyili && typeof giyili === "object" ? giyili : {}); const kirpan = []; { const once = new Map(); bas.traverse(x => once.set(x, x.rotation.x)); bas.kirp?.(.02); bas.traverse(x => { if (once.get(x) !== x.rotation.x) kirpan.push(x); }); bas.kirp?.(-.62); } g.add(koy(bas, 0, 1.55, .1));
    const goz = kirpan.map(x => x.parent), h = dok(g, [kapak, bas, ...goz, ...kirpan, ...(bas.uclar?.kas ?? [])], (tur, b) => bas.parent && b < .3 && tur !== TUR.isik && tur !== TUR.metal && tur !== TUR.duz ? .037 : ufak(tur, b), null, [g, bas]); for (let i = 0; i < h.say; i++) if (h.k[i] > 1) { h.c[i * 3] *= 1.75; h.c[i * 3 + 1] *= 1.5; h.c[i * 3 + 2] *= 1.25; } const { ag, al: [al] } = canliYap([{ h }], boya); koy(ag, 0, SY, ATM.z, 0, -.13); ag.scale.setScalar(ATM.b); ag.castShadow = false; bas.traverse(x => x.geometry?.dispose());
    const ekranT = tuval(512, 224, () => {}), yuz = new T.Mesh(new T.PlaneGeometry(1.08, .44), new T.MeshBasicMaterial({ map: ekranT })); al(g).add(koy(yuz, 0, 1.0, .667)); return { ag, kok: al(g), kapak: al(kapak), bas: al(bas), kirpan: kirpan.map(al), kas: (bas.uclar?.kas ?? []).map(al), ekranT, yazi: "" };
  }
  function ekranYaz(y, sari) { const A = S.atm; if (A.yazi === y) return; A.yazi = y; const c = A.ekranT.image.getContext("2d"); c.fillStyle = "#0a1a16"; c.fillRect(0, 0, 512, 224); const a = c.createRadialGradient(256, 112, 20, 256, 112, 280); a.addColorStop(0, sari ? "#4a3a12" : "#17463a"); a.addColorStop(1, "#08140f"); c.fillStyle = a; c.fillRect(0, 0, 512, 224); const { boy, l } = sigdir(c, y, 460, 170, 40, 1); c.fillStyle = sari ? "#ffd36b" : "#8ff0b0"; c.textAlign = "center"; c.fillText(l[0], 256, 112 + boy * .35); c.fillStyle = "rgba(0,0,0,.16)"; for (let i = 0; i < 224; i += 6) c.fillRect(0, i, 512, 2); A.ekranT.needsUpdate = true; }

  // ---- Örtü: ağırlığı, kıvrımı olan gerçek kumaş. Önce ATM'nin üstüne oturur, sonra tepesindeki ipten kalkar
  const ON = 31, KENAR = 5.7, KA = 1.0, KB = .89;
  const ENGEL = [1.21, SY + .58, -1.88, .45, -1.24, SY + .33, -1.78, .27]; // kedi ile sandığı, saksı: üstlerine de serilir. x, y, z, yarıçap
  function ortuYap() {
    const say = ON * ON, p = new Float32Array(say * 3), e = new Float32Array(say * 3), bag = [], u = [], ix = [], ar = KENAR / (ON - 1), d = (i, j) => j * ON + i;
    for (let j = 0; j < ON; j++) for (let i = 0; i < ON; i++) { u.push(i / (ON - 1), j / (ON - 1)); if (i < ON - 1) bag.push(d(i, j), d(i + 1, j), ar); if (j < ON - 1) bag.push(d(i, j), d(i, j + 1), ar); if (i < ON - 1 && j < ON - 1) { bag.push(d(i, j), d(i + 1, j + 1), ar * 1.414, d(i + 1, j), d(i, j + 1), ar * 1.414); ix.push(d(i, j), d(i, j + 1), d(i + 1, j), d(i + 1, j), d(i, j + 1), d(i + 1, j + 1)); } if (i < ON - 2) bag.push(d(i, j), d(i + 2, j), ar * 2); if (j < ON - 2) bag.push(d(i, j), d(i, j + 2), ar * 2); }
    const ge = new T.BufferGeometry(); ge.setAttribute("position", new T.BufferAttribute(p, 3)); ge.setAttribute("normal", new T.BufferAttribute(new Float32Array(say * 3), 3)); ge.setAttribute("uv", new T.Float32BufferAttribute(u, 2)); ge.setIndex(ix);
    const m = golgeli(new T.Mesh(ge, new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .62, map: tuval(512, 512, () => {}) }))); m.frustumCulled = false; m.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", "outgoingLight += diffuseColor.rgb * pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.) * .22;\n#include <opaque_fragment>"); };
    const ip = new T.Mesh(new T.CylinderGeometry(.016, .016, 6, 6), M("#e8d6a8")); return { ag: m, p, e, bag: new Float32Array(bag), ix, ip, durdu: true };
  }
  const ortuBoya = c1 => { const m = S.ortu.ag.material.map, c = m.image.getContext("2d"); c.fillStyle = c1; c.fillRect(0, 0, 512, 512); c.globalAlpha = .12; c.fillStyle = "#fff"; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const x = 64 * i + 32, y = 64 * j + 32; c.beginPath(); c.moveTo(x, y - 11); c.lineTo(x + 8, y); c.lineTo(x, y + 11); c.lineTo(x - 8, y); c.fill(); } c.globalAlpha = 1; c.strokeStyle = "#e0ad4e"; c.lineWidth = 15; c.strokeRect(12, 12, 488, 488); c.lineWidth = 4; c.strokeRect(32, 32, 448, 448); m.needsUpdate = true; };
  // Kumaşın bir adımı: yerçekimi, bağlar, ATM kutusu ile icadın çevresi ve sahne tahtası
  function kumasAdim(tekrar, cek, ruzgar) {
    const { p, e, bag } = S.ortu, n = ON * ON, or = (ON - 1) / 2, ky = UST + .42, kr = .56, z0 = ATM.z;
    for (let i = 0; i < n; i++) { const a = i * 3, x = p[a], y = p[a + 1], z = p[a + 2], s = cek > 0 ? .985 : .965; p[a] += (x - e[a]) * s + Math.sin(t * 2.1 + y * 2 + z) * ruzgar; p[a + 1] += (y - e[a + 1]) * s - .0042; p[a + 2] += (z - e[a + 2]) * s + Math.sin(t * 1.7 + x * 2.3 + y) * ruzgar * 1.4; e[a] = x; e[a + 1] = y; e[a + 2] = z; }
    for (let k = 0; k < tekrar; k++) {
      for (let b = 0; b < bag.length; b += 3) { const i = bag[b] * 3, j = bag[b + 1] * 3, dx = p[j] - p[i], dy = p[j + 1] - p[i + 1], dz = p[j + 2] - p[i + 2], u = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, f = (u - bag[b + 2]) / u * (u > bag[b + 2] ? .5 : .2); p[i] += dx * f; p[i + 1] += dy * f; p[i + 2] += dz * f; p[j] -= dx * f; p[j + 1] -= dy * f; p[j + 2] -= dz * f; }
      for (let i = 0; i < n; i++) { const a = i * 3; let x = p[a], y = p[a + 1], z = p[a + 2] - z0; if (y < SY + .02) { y = SY + .02; p[a] = e[a] + (x - e[a]) * .3; x = p[a]; z = e[a + 2] - z0 + (z - e[a + 2] + z0) * .3; } const kb = z > 0 && y < SY + .92 ? 1.06 : KB; let tut = 0; if (y < UST && Math.abs(x) < KA && Math.abs(z) < kb) { const ex = KA - Math.abs(x), ez = kb - Math.abs(z), ey = UST - y; if (ey < ex && ey < ez) { y = UST; tut = 1; } else if (ex < ez) x = Math.sign(x) * KA; else z = Math.sign(z) * kb; } if (y > UST - .02) { const uy = Math.max(0, y - ky), u = Math.sqrt(x * x + uy * uy + z * z) || 1e-6; if (u < kr) { const f = kr / u; x *= f; z *= f; if (uy > 0) { y = ky + uy * f; tut = 1; } } } if (tut && cek <= 0) { x += (e[a] - x) * .7; z += (e[a + 2] - z0 - z) * .7; } for (let q = 0; q < ENGEL.length; q += 4) { const dx = x - ENGEL[q], dy = Math.max(0, y - ENGEL[q + 1]), dz = z + z0 - ENGEL[q + 2], c = ENGEL[q + 3], u = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; if (u < c) { const f = c / u; x = ENGEL[q] + dx * f; z = ENGEL[q + 2] + dz * f - z0; if (dy > 0) y = ENGEL[q + 1] + dy * f; } } p[a] = x; p[a + 1] = y; p[a + 2] = z + z0; }
      if (cek > 0) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = ((or + j) * ON + or + i) * 3; p[a] = S.kanca[0] + i * .05; p[a + 1] = S.kanca[1] - Math.abs(i * j) * .03; p[a + 2] = S.kanca[2] + j * .05; }
    }
  }
  function kumasDik() { const { p, ix, ag } = S.ortu, N = ag.geometry.attributes.normal.array; N.fill(0); for (let i = 0; i < ix.length; i += 3) { const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; N[a] += x; N[a + 1] += y; N[a + 2] += z; N[b] += x; N[b + 1] += y; N[b + 2] += z; N[c] += x; N[c + 1] += y; N[c + 2] += z; } for (let i = 0; i < N.length; i += 3) { const u = Math.sqrt(N[i] * N[i] + N[i + 1] * N[i + 1] + N[i + 2] * N[i + 2]) || 1; N[i] /= u; N[i + 1] /= u; N[i + 2] /= u; } ag.geometry.attributes.position.needsUpdate = ag.geometry.attributes.normal.needsUpdate = true; }
  let ortuIlk; function ortuSer() { // ilk oturuş bir kez hesaplanır, sonraki açılışlar onu kopyalar
    const { p, e } = S.ortu; if (!ortuIlk) { const yari = KENAR / 2; for (let j = 0; j < ON; j++) for (let i = 0; i < ON; i++) { const a = (j * ON + i) * 3, x = (i / (ON - 1) * 2 - 1) * yari, z = (j / (ON - 1) * 2 - 1) * yari, dx = Math.max(0, Math.abs(x) - KA), dz = Math.max(0, Math.abs(z) - KB), as = Math.max(dx, dz), rr = Math.hypot(x, z); p[a] = Math.sign(x) * Math.min(Math.abs(x), KA + .03 + Math.min(dx, dz) * .5 + Math.sin(z * 5) * .04 * Math.min(1, as)); p[a + 2] = ATM.z + Math.sign(z) * Math.min(Math.abs(z), KB + .03 + Math.min(dx, dz) * .5 + Math.sin(x * 5) * .05 * Math.min(1, as)); p[a + 1] = Math.max(SY + .02, UST + Math.max(0, 1 - rr * .9) - as); } e.set(p); for (let i = 0; i < 130; i++) kumasAdim(6, 0, 0); ortuIlk = p.slice(); } p.set(ortuIlk); e.set(ortuIlk); kumasDik();
  }

  // ---- İnsanlar
  function tabelaYap() { const g = new T.Group(), kr = M("#f3ead6"), ah = M("#8d5a34"); g.add(koy(silindir(.236, .236, .026, kr, 36), 0, 0, 0, PI / 2), sekil(new T.TorusGeometry(.236, .026, 5, 24), altin), koy(silindir(.026, .03, .32, ah, 12), 0, -.41, 0), koy(silindir(.036, .036, .05, altin, 14), 0, -.275, 0), koy(kure(.036, altin, 8), 0, -.575, 0)); g.traverse(x => x.userData.tam = true); return g; }
  // Seyreltme kareleri: göz ve küçük parça bozulmaz, gövde ve saç seyrelir
  const AG = [AGIZ.gulus, AGIZ.uzgun, AGIZ.ac, AGIZ.o], YAKIN = (tur, b) => tur === TUR.ak || tur === TUR.iris ? .017 : tur === TUR.ten ? b < .13 ? .022 : .031 : tur === TUR.sac ? b < .055 ? .037 : Math.min(.054, Math.max(.031, b * .37)) : ufak(tur, b) || Math.min(.068, b * .3), UZAK = (tur, b) => tur === TUR.ak || tur === TUR.iris ? .046 : tur === TUR.ten ? .108 : tur === TUR.sac ? b < .075 ? .038 : .113 : tur === TUR.kumas ? b > .2 ? .16 : .115 : b < .025 ? -1 : Math.min(.12, b * .75);
  function komsuYap(kim, no) {
    const k = { ...(kim ?? TIP[[0, 1, 4, 5][no]]), canta: 0 }, g = insan(M, k), v = g.govde, b = basYap(M, k, true); g.bacak.forEach(x => g.remove(x)); v.remove(g.bas); b.scale.setScalar(.272); v.add(koy(b, 0, .935, .01));
    b.kizar?.(0); // ten malzemesi ortaktır: başka sahnede kızarmış olabilir
    // ağız canlı kalır: ayrıntılı başın yüz şekilleri taşınır, gerisi seyrek
    const U = b.uclar, dolu = basYap(M, k), agiz = dolu.children.find(x => x.isMesh && x.morphTargetInfluences === dolu.uclar.agiz), seyrek = b.children.filter(x => x.isMesh)[1]; if (agiz && seyrek) { b.remove(seyrek); b.add(agiz); } const yuz = agiz ? { ag: agiz, no: AG } : null, ek = [v, b, ...b.goz, ...U.bebek, ...U.kapak, ...U.altKapak, ...U.kas, ...g.kol, ...g.kol.map(x => x.on)];
    const tab = koy(tabelaYap(), 0, .2, .4); v.add(tab); ek.push(tab); const { ag, al: [al] } = canliYap([{ h: dok(g, ek, YAKIN, yuz, [...b.goz, ...U.bebek, ...U.kapak, ...U.altKapak, ...U.kas], k.stil === "kel" || k.sapka || k.bere ? null : b) }], boya); g.traverse(x => x.geometry?.dispose()); dolu.traverse(x => x.geometry?.dispose());
    const x = 256 * no, ge = (() => { const p = [], u = [], ix = [], hu = (m, a) => (m + .5 + Math.cos(a) * .49) / 5, hv = a => .5 + Math.sin(a) * .49; for (const [yon, m] of [[1, no], [-1, 4]]) { const b0 = p.length / 3; p.push(0, 0, yon * .0145); u.push((m + .5) / 5, .5); for (let i = 0; i <= 36; i++) { const a = i / 36 * 2 * PI; p.push(Math.cos(a) * .218 * yon, Math.sin(a) * .218, yon * .0145); u.push(hu(m, a), hv(a)); if (i) ix.push(b0, b0 + i, b0 + i + 1); } } const y = new T.BufferGeometry(); y.setAttribute("position", new T.Float32BufferAttribute(p, 3)); y.setAttribute("uv", new T.Float32BufferAttribute(u, 2)); y.setIndex(ix); y.computeVertexNormals(); return y; })();
    al(tab).add(new T.Mesh(ge, S.puanM)); const kem = { kok: al(g), govde: al(v), bas: al(b), goz: b.goz.map(al), bebek: U.bebek.map(al), kapak: U.kapak.map(al), alt: U.altKapak.map(al), altT: U.altTaban, kas: U.kas.map(al), agiz: ag.morphTargetInfluences ?? [0, 0, 0, 0], kol: g.kol.map(al), on: g.kol.map(q => al(q.on)), tab: al(tab) }; return { ag, ...kem, yuzGe: ge, kim: JSON.stringify(kim), x };
  }
  function puanCiz(no, p) { const c = S.puanT.image.getContext("2d"), x = 256 * no + 128, g = no === 4 || !p; c.fillStyle = g ? "#1f5a43" : halka(p); c.fillRect(x - 128, 0, 256, 256); c.fillStyle = g ? "#2f7d5b" : "#fffaf0"; c.beginPath(); c.arc(x, 128, g ? 104 : 101, 0, 7); c.fill(); const y = g ? "?" : K.yaz(p); c.fillStyle = g ? "#ffd98a" : "#26323a"; c.textAlign = "center"; const b = y.length > 2 ? 130 : y.length > 1 ? 164 : 186; c.font = `800 ${b}px ${YAZI}`; c.fillText(y, x, 128 + b * .35); S.puanT.needsUpdate = true; }
  // Kolu hedefe uzatır: dirsek aşağı ve dışa kırılır. Hedef gövde ekseninde
  function uzan(k, on, yan, x, y, z, disa = .7) {
    const a = .225, b = .29; v1.set(x, y, z).sub(k.position); const u = Math.min(v1.length(), a + b - .008); v1.normalize(); v2.set(yan * disa, -1, -.3); v2.addScaledVector(v1, -v2.dot(v1)).normalize(); const c = ara((a * a + u * u - b * b) / (2 * a * u), -1, 1); v3.copy(v1).multiplyScalar(c).addScaledVector(v2, Math.sqrt(1 - c * c)); k.quaternion.setFromUnitVectors(ASAGI, v3); v4.copy(v1).multiplyScalar(u).addScaledVector(v3, -a).normalize().applyQuaternion(q1.copy(k.quaternion).invert()); on.quaternion.setFromUnitVectors(ASAGI, v4);
  }
  // Kalabalık: altı gövde kalıbı, renkleri değişen kopyalar. Hepsi tek çizim
  const YERLER = [[-1.12, -3.95, 0], [1.16, -3.95, 0], [-1.72, -4.15, .02], [1.74, -4.1, .02], [-.86, -4.8, .34], [.9, -4.85, .34], [-1.42, -4.95, .36], [1.46, -4.9, .36], [-2.02, -5.0, .36], [2.04, -5.05, .36], [-1.12, -5.7, .74], [1.14, -5.75, .74]];
  const GOMLEK = ["#4f7f74", "#c9a13b", "#7d5a94", "#3f6f9c", "#c76a8a", "#5b8c4a", "#d5503b", "#d98a2b", "#5a4a7a", "#a8547a", "#2f7d8f", "#e0c890", "#8c3b46", "#6b9a50", "#31577a", "#e58a4b"];
  function kalabalikYap() {
    const kalip = TIP.map(o => { const g = insan(M, { ...o, canta: 0, gozluk: 0, kirpik: 0 }); g.bacak.forEach(b => g.remove(b)); g.kol.forEach(k => { k.rotation.set(0, 0, 0); k.on.rotation.x = -.35; }); const h = dok(g, [g.govde, g.bas, ...g.kol], UZAK, null, [g.govde, g.bas]); h.g = g; h.ust = new T.Color(o.ust); return h; });
    const l = YERLER.map((_, i) => { const h = kalip[(i * 5 + (i >> 2)) % 6]; return { h, boya: [h.ust, new T.Color(GOMLEK[i])] }; }), { ag, al } = canliYap(l, boya); ag.castShadow = false; let top = 0; const son = l.map(q => top += q.h.ix.length); return { ag, son, kisi: l.map(({ h }, i) => ({ kok: al[i](h.g), govde: al[i](h.g.govde), bas: al[i](h.g.bas), kol: h.g.kol.map(al[i]), f: i * 2.4, yer: YERLER[i], boy: .95 + (i * 7 % 5) * .025 })) };
  }

  // Gölge vekilleri: ATM'nin ve komşuların gölgesini kaba biçimler düşürür, ayrıntılı ağlar gölgeye ikinci kez çizilmez
  function vekilYap() {
    const m = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), bir = l => { const g = new T.Group(); g.add(...l); g.updateMatrixWorld(true); return geoYap([{ h: dok(g) }])[0]; }, k = (w, h, d, x, y, z) => koy(bx(w, h, d, m), x, y, z);
    S.vAtm = new T.Mesh(bir([k(1.62, .14, 1.34, 0, .07, 0), k(1.48, 1.28, 1.18, 0, .74, 0), k(1.48, .5, .48, 0, 1.6, -.35), k(.31, .5, 1.18, -.59, 1.6, 0), k(.31, .5, 1.18, .59, 1.6, 0), k(1.48, .17, 1.18, 0, 1.835, 0), k(1.58, .07, 1.28, 0, 1.345, 0), k(1.68, .1, 1.38, 0, 1.955, 0), k(1.34, .09, .34, 0, .625, .72), k(.86, .05, .2, -.08, .31, .68), k(1.26, .05, .1, 0, 1.28, .6)]), m); koy(S.vAtm, 0, SY, ATM.z, 0, -.13); S.vAtm.scale.setScalar(ATM.b);
    const bas = koy(kure(.27, m, 12), 0, 1.7, .01), gv = koy(sekil(new T.CylinderGeometry(.2, .24, .66, 10), m), 0, 1.05, 0), tb = koy(sekil(new T.CylinderGeometry(.25, .25, .03, 16), m), 0, .98, .4, PI / 2 - .1); S.vKomsu = new T.InstancedMesh(bir([bas, gv, tb]), m, 4); S.vKomsu.frustumCulled = false; for (const x of [S.vAtm, S.vKomsu]) { x.castShadow = true; S.s.add(x); }
  }

  // ---- Kedi: oyunun Dekont'u, uzaktan görünecek kadar seyreltilmiş. Puan düşükse düşen kâğıda bakar, gerinir
  function seyrelt(ge, kare) { const A = ge.attributes, P_ = A.position, N = A.normal, yer = new Uint32Array(P_.count), h = new Map(), ilk = [], p = [], n = [], ix = []; for (let i = 0; i < P_.count; i++) { const k = [0, 1, 2].map(q => Math.round(P_.getComponent(i, q) / kare)).join() + (A.skinIndex ? "," + A.skinIndex.getX(i) : ""); let j = h.get(k); if (j === undefined) { h.set(k, j = ilk.length); ilk.push(i); p.push(0, 0, 0, 0); n.push(0, 0, 0); } yer[i] = j; p[j * 4 + 3]++; for (let q = 0; q < 3; q++) { p[j * 4 + q] += P_.getComponent(i, q); n[j * 3 + q] += N.getComponent(i, q); } }
    const I = ge.index.array; for (let i = 0; i < I.length; i += 3) { const a = yer[I[i]], b = yer[I[i + 1]], c = yer[I[i + 2]]; if (a !== b && b !== c && a !== c) ix.push(a, b, c); } const y = new T.BufferGeometry(); for (const ad in A) { const e = A[ad], b = e.itemSize, d = new e.array.constructor(ilk.length * b); ilk.forEach((i, j) => { for (let q = 0; q < b; q++) d[j * b + q] = e.array[i * b + q]; }); y.setAttribute(ad, new T.BufferAttribute(d, b, e.normalized)); }
    ilk.forEach((_, j) => { const u = Math.hypot(n[j * 3], n[j * 3 + 1], n[j * 3 + 2]) || 1; for (let q = 0; q < 3; q++) { y.attributes.position.array[j * 3 + q] = p[j * 4 + q] / p[j * 4 + 3]; if (n[j * 3 + q]) y.attributes.normal.array[j * 3 + q] = n[j * 3 + q] / u; } }); y.setIndex(ix); return y; }
  function dekont() { const k = kediYap(M); k.g.traverse(x => { if (!x.isMesh) return; x.castShadow = !!x.isSkinnedMesh; const n = (x.geometry.index?.count ?? 0) / 3; if (n > 300 && !x.geometry.morphAttributes.position) x.geometry = seyrelt(x.geometry, x.isSkinnedMesh ? .03 : .014); }); koy(k.g, 1.22, SY + .39, -1.88, 0, -.35); k.g.scale.setScalar(1.25); return { ag: k.g, guncelle: k.guncelle, hal: { poz: "otur", bak: [0, 0], kuyruk: .5 } }; }

  // ---- Ekrana yapışık parçalar: söz balonu ve ortalama tahtası. Ölçüler 390 en üstünden piksel
  const levhaGeo = (w, h, a) => { const s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + a, -y); s.lineTo(x - a, -y); s.absarc(x - a, -y + a, a, -PI / 2, 0); s.lineTo(x, y - a); s.absarc(x - a, y - a, a, 0, PI / 2); s.lineTo(-x + a, y); s.absarc(-x + a, y - a, a, PI / 2, PI); s.lineTo(-x, -y + a); s.absarc(-x + a, -y + a, a, PI, PI * 1.5); const g = new T.ShapeGeometry(s, 10), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; };
  const yazilik = map => new T.MeshBasicMaterial({ map, toneMapped: false, fog: false }), BW = 362, BH = 104, TW = 366, TH = 136;
  function balonYap() { const g = new T.Group(), T_ = tuval(BW * 2, BH * 2, () => {}), a = new T.Mesh(levhaGeo(BW, BH, 18), yazilik(T_)), u = new T.Shape(); u.moveTo(-15, 2); u.lineTo(15, 2); u.quadraticCurveTo(5, -12, 1, -26); u.quadraticCurveTo(-7, -12, -15, 2); const k = koy(new T.Mesh(new T.ShapeGeometry(u, 8), new T.MeshBasicMaterial({ color: "#fffaf0", toneMapped: false, fog: false })), 0, -BH / 2, -.4); g.add(a, k); g.visible = false; return { g, T: T_, kuyruk: k, no: -1 }; }
  function balonYaz(j, no) { const B = S.balon; if (B.no === no) return; B.no = no; const c = B.T.image.getContext("2d"), w = BW * 2, h = BH * 2; c.fillStyle = "#fffaf0"; c.fillRect(0, 0, w, h); c.textAlign = "left"; c.fillStyle = halka(j.puan); c.beginPath(); c.roundRect?.(26, 20, 12, 40, 6); c.fill(); c.font = `800 47px ${YAZI}`; c.fillStyle = "#7a5a3a"; c.fillText(j.ad, 50, 56); const soz = j.soz || (j.puan > 6 ? "Ben beğendim." : "Bana göre değil."), { boy, l } = sigdir(c, soz, w - 60, 62, 38, 2), ust = 76, sat = boy * 1.02; c.fillStyle = "#26211d"; c.font = `800 ${boy}px ${YAZI}`; const y0 = ust + (h - ust - 12 - l.length * sat) / 2 + boy * .8; l.forEach((x, i) => c.fillText(x, 28, y0 + i * sat)); B.T.needsUpdate = true; }
  function tahtaYap() { const g = new T.Group(), T_ = tuval(TW * 2, TH * 2, () => {}); g.add(koy(golgesiz(yk(TW + 18, TH + 18, 14, M("#c98f3c", { metalness: .5, roughness: .35 }), 7)), 0, 0, -9), new T.Mesh(levhaGeo(TW, TH, 14), yazilik(T_))); g.children[1].position.z = .6; g.visible = false; return { g, T: T_, im: "" }; }
  const golgesiz = m => { m.castShadow = m.receiveShadow = false; return m; };
  function tahtaYaz(sayi, son) {
    const v = o.v, im = sayi + "/" + son, B = S.tahta; if (B.im === im) return; B.im = im; const c = B.T.image.getContext("2d"), w = TW * 2, h = TH * 2, gecti = sayi >= v.cita, x0 = 300, x1 = w - 40, X = p => x0 + (x1 - x0) * p / 10, cy = 176;
    c.fillStyle = "#17463a"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(255,255,255,.05)"; for (let i = -300; i < w; i += 44) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 20, 0); c.lineTo(i + 20 + h, h); c.lineTo(i + h, h); c.fill(); }
    c.textAlign = "center"; const y = K.yaz(sayi); c.fillStyle = son ? K.kazandi(v) ? "#ffd36b" : "#ffb49a" : "#fffaf0"; c.font = `800 ${y.length > 3 ? 180 : 212}px ${YAZI}`; c.fillText(y, 148, 210); c.textAlign = "left";
    c.fillStyle = "#fffaf0"; const bas = son ? v.toplam >= v.cita ? "Beklentiyi geçti" : "Beklentinin altında" : "Ortalama", { boy } = sigdir(c, bas, x1 - x0, 62, 40, 1); c.fillText(bas, x0, 40 + boy * .5); if (son && v.rekor) { c.fillStyle = "#ffd36b"; c.font = `800 42px ${YAZI}`; c.fillText("Yeni rekor", x0, 120); }
    c.fillStyle = "#0b241d"; c.beginPath(); c.roundRect?.(x0, cy - 21, x1 - x0, 42, 21); c.fill(); if (sayi > .2) { c.save(); c.beginPath(); c.roundRect?.(x0, cy - 21, x1 - x0, 42, 21); c.clip(); c.fillStyle = gecti ? "#58d08e" : "#ef8a4e"; c.fillRect(x0, cy - 21, X(sayi) - x0, 42); c.fillStyle = "rgba(255,255,255,.28)"; c.fillRect(x0, cy - 21, X(sayi) - x0, 14); c.restore(); }
    const cx = X(v.cita); c.fillStyle = "#fffaf0"; c.fillRect(cx - 4, cy - 38, 8, 72); c.beginPath(); c.moveTo(cx - 14, cy - 42); c.lineTo(cx + 14, cy - 42); c.lineTo(cx, cy - 24); c.fill(); c.textAlign = "center"; c.font = `800 42px ${YAZI}`; const l = "Beklenti " + K.yaz(v.cita), yari = c.measureText(l).width / 2; c.fillText(l, ara(cx, x0 + yari, x1 - yari), cy + 73); B.T.needsUpdate = true;
  }
  // Ekranın (px, py) noktasına, d uzaklığa koyar
  function ekrana(g, px, py, d, olcek = 1) { const k = 2 * d * Math.tan(S.cam.fov * PI / 360) / yuk; g.position.set((px - gen / 2) * k, (yuk / 2 - py) * k, -d); g.scale.setScalar(k * olcek * Math.min(yuk / 844, gen / 390)); }

  // ---- Kurulum
  function kurSahne() {
    const s = new T.Scene(), cam = new T.PerspectiveCamera(42, gen / yuk, .3, 90); s.background = new T.Color("#3a2f55"); s.userData.ortam = .34; s.add(cam); cam.rotation.order = "YXZ";
    s.add(new T.HemisphereLight("#b9a8e0", "#8a5a44", 1.15)); const g = new T.DirectionalLight("#ffd9a6", 2.7); g.position.set(-3.4, 7.2, 5.2); g.target.position.set(0, 1.2, -2.2); g.castShadow = true; g.shadow.mapSize.set(1024, 1024); Object.assign(g.shadow.camera, { left: -3.4, right: 3.4, top: 4.4, bottom: -4.2, near: 1, far: 17 }); g.shadow.bias = -.0012; g.shadow.normalBias = .02; const k = new T.DirectionalLight("#ff9a6a", 1.5); k.position.set(4.5, 4, -7); k.target.position.set(0, 1.4, -1.5); s.add(g, g.target, k, k.target);
    Object.assign(S, { s, cam, puanT: tuval(1280, 256, () => {}), arkalar: {}, juri: [], kanca: [0, 0, 0] }); S.puanM = new T.MeshBasicMaterial({ map: S.puanT, toneMapped: false }); puanCiz(4);
    S.arka = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ fog: false, depthWrite: false })); S.arka.renderOrder = -3; s.add(S.arka);
    S.yer = koy(new T.Mesh(new T.PlaneGeometry(3.9, 3.4), new T.MeshStandardMaterial({ roughness: .92, color: "#e2cdc8" })), 0, .0, -2.9, -PI / 2); S.yer.receiveShadow = true; s.add(S.yer);
    S.ortu = ortuYap(); s.add(S.ortu.ag, S.ortu.ip); vekilYap();
    S.levhaT = tuval(768, 172, () => {}); S.levha = koy(new T.Mesh(new T.PlaneGeometry(2.02, .452), new T.MeshBasicMaterial({ map: S.levhaT })), 0, .5, -1.27); s.add(S.levha);
    S.yuva = new T.Group(); s.add(S.yuva); S.yedek = new T.Group(); S.yedek.add(P.esya(M, "cay"));
    // sahne ışığı: icadın üstüne inen huni
    { const ge = new T.CylinderGeometry(.16, .95, 3.2, 30, 1, true), m = new T.MeshBasicMaterial({ map: tuval(8, 128, c => { const a = c.createLinearGradient(0, 0, 0, 128); a.addColorStop(0, "rgba(255,236,190,.0)"); a.addColorStop(.12, "rgba(255,232,180,.5)"); a.addColorStop(1, "rgba(255,220,150,0)"); c.fillStyle = a; c.fillRect(0, 0, 8, 128); }), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }); S.huni = koy(new T.Mesh(ge, m), 0, UST + 1.5, ATM.z); S.huni.renderOrder = 3; s.add(S.huni); }
    const orn = (ge, m, n) => { const x = new T.InstancedMesh(ge, m, n); x.frustumCulled = false; x.count = 0; s.add(x); return x; };
    S.buhar = orn(new T.PlaneGeometry(.34, .34), new T.MeshBasicMaterial({ map: tuval(64, 64, c => { const a = c.createRadialGradient(32, 32, 1, 32, 32, 32); a.addColorStop(0, "rgba(255,250,238,.55)"); a.addColorStop(.5, "rgba(255,246,230,.2)"); a.addColorStop(1, "rgba(255,244,226,0)"); c.fillStyle = a; c.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false }), 14); S.buhar.renderOrder = 4;
    S.konfeti = orn(new T.PlaneGeometry(.085, .055), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .6 }), 130); S.kf = Array.from({ length: 130 }, () => ({ p: new T.Vector3(), v: new T.Vector3(), d: 0, e: 0 })); const KR = ["#e8b13a", "#d8443c", "#3f9e74", "#f6efd9", "#4f86c5", "#e87f9a"]; for (let i = 0; i < 130; i++) S.konfeti.setColorAt(i, renk.set(KR[i % 6]));
    { const ge = new T.PlaneGeometry(.17, .23, 3, 4), p = ge.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getY(i) * 12) * .018); ge.computeVertexNormals(); S.kagit = new T.Mesh(ge, new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .8, map: tuval(64, 88, c => { c.fillStyle = "#fffaf0"; c.fillRect(0, 0, 64, 88); c.fillStyle = "#b9a98c"; for (let i = 0; i < 6; i++) c.fillRect(8, 12 + i * 12, i % 3 ? 48 : 30, 4); }) })); S.kagit.castShadow = true; S.kagit.visible = false; s.add(S.kagit); }
    // kalabalığın sesi yazıyla da görünür
    { const map = tuval(256, 128, c => { c.font = `800 104px ${YAZI}`; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 18; c.strokeStyle = "#7a2f38"; c.strokeText("Ooo!", 128, 98); c.fillStyle = "#ffe9b8"; c.fillText("Ooo!", 128, 98); }), m = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, depthTest: false, toneMapped: false }); S.ooo = [-1, 1].map(x => { const q = new T.Mesh(new T.PlaneGeometry(.92, .46), m); q.renderOrder = 6; q.visible = false; q.yan = x; s.add(q); return q; }); }
    S.balon = balonYap(); S.tahta = tahtaYap(); cam.add(S.balon.g, S.tahta.g);
  }
  function levhaYaz(a, b) { const im = a + "/" + b; if (S.levhaIm === im) return; S.levhaIm = im; const c = S.levhaT.image.getContext("2d"); c.fillStyle = "#1c5540"; c.fillRect(0, 0, 768, 172); c.textAlign = "center"; c.fillStyle = "#ffe2a0"; const { boy, l } = sigdir(c, a, 730, b ? 104 : 124, 50, 1); c.fillText(l[0], 384, (b ? 66 : 80) + boy * .35); if (b) { c.fillStyle = "#cfe8d6"; c.font = `800 46px ${YAZI}`; c.fillText(b, 384, 152); } S.levhaT.needsUpdate = true; }
  function icatKoy() { const g = icat ?? S.yedek; if (S.yuva.children[0] !== g) { S.yuva.clear(); S.yuva.add(g); } koy(S.yuva, 0, 0, 0); S.yuva.scale.setScalar(1); g.position.set(0, 0, 0); S.yuva.updateMatrixWorld(true); const b = new T.Box3().setFromObject(g); if (b.isEmpty()) return; b.getSize(v1); b.getCenter(v2); const k = Math.min(.86 / v1.y, 1.12 / Math.max(v1.x, .01)); g.position.set(-v2.x, -b.min.y, -v2.z); S.icatB = k; }

  // ---- Hazırlık: ağır işler parça parça. Her iş yapacak bir şeyi yoksa false döner; basla hepsini bitirir, hazirla yalnız sıradakini yapar
  function isler(v, giyili) {
    const { bolge } = v, im = JSON.stringify(giyili ?? {}), ekle = (ad, f) => () => !S[ad] && (S[ad] = f(), S.s.add(S[ad].ag), true);
    return [() => !S.s && (kurSahne(), true), ekle("kalabalik", kalabalikYap), ekle("kedi", dekont), () => !ortuIlk && (ortuSer(), true),
      () => { if (S.bolge === bolge) return false; if (S.cekB !== bolge) { S.cek = sokakCek(bolge); S.cekB = bolge; } const c = S.cek.next(); if (!c.done) return true; S.cekB = null; S.arkaH?.dispose(); S.arkaH = c.value; const [or, tan] = S.arkaH.uzunluk, D = 30, e = Math.atan(EGIM); S.arka.material.map = S.arkaH.texture; S.arka.material.needsUpdate = true; S.arka.scale.set(2 * D * tan * or, 2 * D * tan, 1); S.arka.rotation.x = -e; S.arka.position.set(GOZ[0], GOZ[1] - D * Math.sin(e), GOZ[2] - D * Math.cos(e)); S.bolge = bolge; return true; },
      () => { if (S.sahneB === bolge) return false; if (S.sahne) { agSil(S.sahne.ag); agSil(S.sahne.hale); } S.sahne = sahneYap(bolge); S.s.add(S.sahne.ag, S.sahne.hale); S.yer.material.map?.dispose(); const y = tuval(512, 512, KOSU[bolge].yol); y.wrapS = y.wrapT = T.RepeatWrapping; y.repeat.set(1, 3.4 / 3.9); S.yer.material.map = y; S.yer.material.needsUpdate = true; ortuBoya(PALET[bolge].ortu); S.sahneB = bolge; return true; },
      () => { if (S.giyim === im) return false; if (S.atm) { agSil(S.atm.ag); S.atm.ekranT.dispose(); } S.atm = atmYap(giyili); S.s.add(S.atm.ag); S.giyim = im; return true; },
      ...v.juri.map((j, i) => () => { const kim = JSON.stringify(j.kim); if (S.juri[i]?.kim === kim) return false; if (S.juri[i]) { agSil(S.juri[i].ag); S.juri[i].yuzGe.dispose(); } S.juri[i] = komsuYap(j.kim, i); S.juri[i].ag.castShadow = false; S.s.add(S.juri[i].ag); return true; }),
      () => { if (S.isindi) return false; const h = new T.WebGLRenderTarget(16, 32, { type: T.HalfFloatType }), once = r.getRenderTarget(); icatKoy(); S.cam.updateMatrixWorld(true); r.setRenderTarget(h); r.render(S.s, S.cam); r.setRenderTarget(once); h.dispose(); return S.isindi = true; }];
  }
  function basla(veri, seviye = 0, giyili) {
    o = K.kur(veri); for (const is of isler(o.v, giyili)) while (is()); o.v.juri.forEach((_, i) => { Object.assign(S.juri[i], { e: 0, don: 0, sayi: -1, sev: 0, kaldir: 0 }); puanCiz(i, 0); });
    const n = ara(Math.round(4 + o.v.merakli / 5), 4, YERLER.length); S.kalabalik.kisi.forEach(k => k.kok.scale.setScalar(k.boy)); S.kalabalik.ag.geometry.setDrawRange(0, S.kalabalik.son[n - 1]);
    S.kf.forEach(k => k.e = 0); Object.assign(S, { patladi: false, kapakA: 0, balonA: 0, tahtaA: 0, kamX: 0, kamY: 0, kamZ: .9, bakis: 0, kasA: 0 }); S.balon.no = -1; S.tahta.im = ""; S.kagit.visible = false; S.ortu.ag.visible = S.ortu.ip.visible = true; ortuSer(); icatKoy(); ekranYaz("LOPA"); levhaYaz("Yeni icat", `${o.v.merakli} meraklı geldi`); return o;
  }

  // ---- Her kare
  function komsular(dt, g0) {
    const donus = g0("juri0"), a = K.adim(o), genis = 2 * TAN * 7.16 * ara(gen / yuk, .4, .62), aralik = genis * .236, oo = g0("icat"), son = g0("sonuc"), sayildi = K.sayildi(o), iyi = K.kazandi(o.v);
    for (let i = 0; i < 4; i++) {
      const J = S.juri[i], v = o.v.juri[i], ben = g0("juri" + i), acik = a.jur === i, hal = K.tavir(v.puan), x0 = (i - 1.5) * aralik, f = t * 1.7 + i * 1.9, dn = donus < 0 ? 0 : yum(donus - i * .07, 0, .5);
      J.e = yaklas(J.e, acik ? 1 : 0, acik ? 7 : 5, dt); if (ben >= K.CEVIR || ben >= 0 && !acik) J.don = ara(J.don + dt / (acik ? K.DONUS : .22)); const u = 1 - (1 - J.don) ** 2.4, aci = 5 * PI * (1 - u), k = Math.floor((aci + PI) / (2 * PI)); if (k !== J.sayi && J.don > 0) { J.sayi = k; puanCiz(i, k ? 1 + (v.puan * 7 + k * 3 + i) % 10 | 0 : v.puan); }
      const bitti = J.don >= 1; if (bitti) J.sev += dt; const tz = bitti ? Math.exp(-J.sev * .9) : 0, s = J.sev;
      let zip = 0, by = 0, bx = 0, bz = 0, kas = 0, kasE = 0, tek = 0, kapak = -.62, omuz = 0, egil = .1 * J.e, gul = .25, uz = 0, ac = 0, yuv = 0;
      const sevinir = son >= 0 && sayildi && iyi, konus = bitti && acik && s > .15 && s < 1.25 ? .5 + .5 * Math.sin(s * 21 + Math.sin(s * 9) * 2) : 0;
      if (bitti) { if (hal === "zipla") { zip = Math.abs(Math.sin(s * 8.2)) * .13 * tz; bz = Math.sin(s * 8.2) * .08 * tz; kas = .05; gul = .9; ac = .35 + .35 * tz; } else if (hal === "sevin") { bx = Math.sin(s * 9) * .11 * tz; kas = .02; gul = .85; } else if (hal === "eh") { bz = .13 * Math.min(1, s * 4) * (tz * .7 + .3); tek = .07; kasE = -.06; gul = 0; uz = .45; omuz = Math.sin(Math.min(1, s * 1.6) * PI) * .05; } else { by = Math.sin(s * 7.5) * .42 * tz; bx = .07; kasE = .3; kas = -.045; kapak = -.44; gul = 0; uz = 1; } ac = Math.max(ac, konus * .55); } else if (ben >= 0) { yuv = .5; gul = 0; kas = .04; }
      if (sevinir && hal !== "salla") { gul = .9; uz = 0; ac = Math.max(ac, .55); kas = .04; kasE = 0; tek = 0; } for (const [n, x] of [gul, uz, ac, yuv].entries()) J.agiz[n] = yaklas(J.agiz[n], x, n === 2 ? 22 : 12, dt);
      if (sevinir) zip = Math.max(zip, Math.abs(Math.sin(t * 8 + i)) * .07); if (dn < 1) { bx -= .2 * (1 - dn) * yum(oo, 0, .5); if (oo >= 0) zip += Math.abs(Math.sin(oo * 9 + i)) * .07 * Math.exp(-oo * 1.6); }
      if (dn >= 1 && !acik && a.jur !== undefined) by += ara((a.jur - i) * .16, -.4, .4); // sırası gelmeyenler konuşana bakar
      const e = J.e, z = -.6 + 1.0 * e; J.kok.position.set(x0 * (1 - .16 * e), -1.65 + .315 * e + zip + Math.sin(f) * .004 + Math.sin(dn * PI) * .04, z); J.kok.rotation.y = PI * (1 - dn) * (i < 2 ? 1 : -1) - x0 * .06 * dn; J.govde.rotation.set(egil + Math.sin(f) * .008, 0, bz * .4); J.govde.scale.y = 1 + Math.sin(f) * .006;
      J.bas.rotation.set(bx - egil * .85 - .03, by, bz + Math.sin(f * .6) * .025); const kirp = Math.sin(t * 1.7 + i * 2.3) > .99 && !(acik && bitti && s < 1.5) ? .15 : kapak; J.kapak.forEach(q => q.rotation.x = kirp); J.bebek.forEach(q => q.rotation.set(dn < 1 ? -.25 : -.02, by ? -by * .5 : 0, 0)); J.kas.forEach((q, n) => { q.position.y = q.y0 + kas + (n ? tek : -tek * .3); q.rotation.z = q.z0 + (n ? 1 : -1) * kasE; }); J.alt.forEach(q => q.rotation.x = J.altT - .2 * J.agiz[0] * J.agiz[0]);
      d3.position.copy(J.kok.position); d3.rotation.set(0, J.kok.rotation.y, 0); d3.scale.setScalar(1); d3.updateMatrix(); S.vKomsu.setMatrixAt(i, d3.matrix); S.vKomsu.instanceMatrix.needsUpdate = true;
      // tabela: bir el sapında, öteki el söze göre
      const tut = i % 2 ? 1 : 0, ty = tut ? 1 : -1, bos = 1 - tut, yukari = bitti && (hal === "zipla" || sevinir) ? 1 : 0; J.kaldir = yaklas(J.kaldir ?? 0, yukari, 9, dt); const tx = ty * .02, TY = .205 + .19 * e + omuz * .4, TZ = .36 + .07 * e; J.tab.position.set(tx, TY, TZ); J.tab.rotation.set(-.1 - egil * .8, aci, Math.sin(f * 1.3) * .03 + (bitti && hal === "zipla" ? Math.sin(s * 8.2) * .1 * tz : 0)); const sk = 1 + .1 * Math.sin(ara((J.sev) * 5) * PI) * (bitti ? 1 : 0); J.tab.scale.setScalar(sk * (1 + .06 * e));
      uzan(J.kol[tut], J.on[tut], ty, tx, TY - .46, TZ - .03, 1.1); const kl = J.kaldir, sal = Math.sin(t * 9 + i) * .08 * kl, eh = hal === "eh" && bitti ? tz : 0; uzan(J.kol[bos], J.on[bos], -ty, -ty * (.3 + .06 * kl + .02 * eh), -.02 + .5 * kl + .3 * eh + omuz + sal, .12 + .22 * kl + .2 * eh, 1);
    }
  }
  function kalabalikOyna(g0) {
    const oo = g0("icat") - .15, sayildi = K.sayildi(o), iyi = K.kazandi(o.v), ss = sayildi ? o.t - K.SAYIM : -1, a = K.adim(o), J = a.jur === undefined ? null : S.juri[a.jur], el = J && J.don >= 1 && o.v.juri[a.jur].puan >= 7 ? Math.exp(-J.sev * 1.5) : 0, uf = J && J.don >= 1 && o.v.juri[a.jur].puan <= 3 ? Math.exp(-J.sev * 1.2) : 0;
    S.kalabalik.kisi.forEach((k, i) => {
      const f = t * 1.5 + k.f, u = oo - (i % 5) * .06, sas = u > 0 ? Math.exp(-Math.max(0, u - .7) * 2.2) * yum(u, 0, .18) : 0, coş = ss >= 0 && iyi ? 1 : 0, [x, z, y] = k.yer; let zip = sas * Math.abs(Math.sin(u * 8)) * .13 + coş * Math.abs(Math.sin(t * 7.4 + k.f)) * .2, alkis = Math.max(coş && i % 2 ? 1 : 0, el), kalk = Math.max(sas, coş && !(i % 2) ? 1 : 0);
      k.kok.position.set(x, .12 + y + zip, z); k.kok.rotation.y = -x * .16; k.govde.rotation.set(ss >= 0 && !iyi ? .1 : 0, 0, Math.sin(f) * .03); k.bas.rotation.set((ss >= 0 && !iyi ? .26 : 0) - .12 * sas, -x * .12 + (uf ? Math.sin(t * 8 + k.f) * .3 * uf : Math.sin(f * .37) * .16), Math.sin(f * .7) * .05);
      k.kol.forEach((q, n) => { const yan = n ? 1 : -1, cirp = Math.sin(t * 17 + k.f) * .2; q.rotation.set(-2.75 * kalk - 1.35 * alkis * (1 - kalk), 0, yan * (.13 + .28 * kalk + Math.sin(t * 9 + k.f + n) * .1 * kalk) - yan * alkis * (1 - kalk) * (.42 + cirp)); });
    });
  }
  function adamOyna(dt, g0) { // yarıktaki adam: komşular sırtını dönünce bakar
    const A = S.atm, ic = g0("icat"), j0 = g0("juri0"), a = K.adim(o), J = a.jur === undefined ? null : S.juri[a.jur], p = J && J.don >= 1 ? o.v.juri[a.jur].puan : 0, son = K.sayildi(o), iyi = K.kazandi(o.v);
    const hedef = son ? iyi ? 1 : .42 : j0 > .35 ? p && p <= 3 && J.sev > .15 ? .45 : 1 : ic > .9 && ic < 1.5 && j0 < 0 ? .5 : 0; S.kapakA = yaklas(S.kapakA, hedef, 9, dt); A.kapak.position.y = 1.605 - .315 * S.kapakA; const sev = p >= 7 || son && iyi ? 1 : 0; S.bakis = yaklas(S.bakis, J ? (a.jur - 1.5) * .26 : Math.sin(t * 1.3) * .2, 6, dt); A.bas.rotation.set(.1, S.bakis + .13, Math.sin(t * 2) * .03 + (sev ? Math.sin(t * 11) * .07 : 0)); A.bas.position.y = 1.615 + (sev ? Math.abs(Math.sin(t * 9)) * .025 : 0) - (hedef === .45 ? .02 : 0);
    const kr = sev ? -.6 : p && p <= 3 ? -.95 : Math.sin(t * 1.1 + 1) > .975 ? .15 : -.62; A.kirpan.forEach(q => q.rotation.x = kr); S.kasA = yaklas(S.kasA ?? 0, sev ? 1 : hedef === .45 || son ? -1 : 0, 10, dt); A.kas.forEach((q, n) => { q.position.y = q.y0 + .06 * S.kasA; q.rotation.z = q.z0 - (n ? 1 : -1) * .22 * Math.max(0, -S.kasA); });
    const cal = ic >= 0 ? Math.exp(-ic * 1.1) : 0; A.kok.rotation.z = Math.sin(t * 38) * .006 * cal + Math.sin(t * 9) * .012 * (son && iyi ? 1 : 0); A.kok.scale.set(1 + Math.sin(ic * 14) * .012 * cal, 1 - Math.sin(ic * 14) * .015 * cal, 1);
    ekranYaz(son ? iyi ? "SAĞ OLUN" : "OLSUN" : ic >= 0 ? j0 >= 0 && p >= 9 ? "OH BE" : "BUYURUN" : "LOPA", son && iyi);
  }
  function ortuOyna(dt, g0) {
    const O = S.ortu, u = g0("ortu") - .18; if (!O.ag.visible) return; const n = ara(Math.round(dt * 60), 0, 3); if (u > 0) { const h = u < .22 ? -.1 * Math.sin(u / .22 * PI) : 9.5 * (u - .22) ** 2 + .9 * (u - .22); S.kanca[0] = Math.sin(u * 5) * .1; S.kanca[1] = UST + 1.0 + h; S.kanca[2] = ATM.z; } else { S.kanca[1] = UST + 1.0; }
    for (let i = 0; i < n; i++) kumasAdim(u > 0 ? 7 : 3, u, u > 0 ? .0004 : .00012 + .00012 * Math.sin(t * .8)); if (n) kumasDik(); koy(O.ip, S.kanca[0], S.kanca[1] + 3, S.kanca[2]); if (u > 1.35) O.ag.visible = O.ip.visible = false;
  }
  function icatOyna(dt, g0) {
    const ic = g0("icat"), acildi = g0("ortu") - .7, b = S.icatB, sis = ic >= 0 ? Math.exp(-ic * 1.6) : 0, son = K.sayildi(o) && K.kazandi(o.v) ? 1 : 0; S.yuva.position.set(0, UST + .02 + Math.abs(Math.sin(t * 7)) * .05 * son, ATM.z); S.yuva.rotation.y = -.13 + Math.sin(t * .8) * .22; S.yuva.scale.set(b * (1 - Math.sin(ic * 13) * .09 * sis), b * (1 + Math.sin(ic * 13) * .13 * sis), b * (1 - Math.sin(ic * 13) * .09 * sis)); if (icat) icatOynat?.(icat, t, ic >= 0 ? 1 : 0);
    S.huni.material.opacity = .34 * yum(acildi, 0, .6) * (.94 + .06 * Math.sin(t * 5)); let n = 0; if (ic > 0) for (let i = 0; i < 14; i++) { const f = (ic * .42 + i / 14) % 1; if (ic * .42 + i / 14 < 1 && ic < .3) continue; d3.position.set(Math.sin(i * 5.1) * .16 + Math.sin(f * 5 + i) * .1, UST + .78 + f * .85, ATM.z + .12 + Math.cos(i * 3.7) * .1); d3.rotation.set(0, 0, i + t * .4); d3.scale.setScalar((.5 + f * 1.5) * Math.sin(f * PI)); d3.updateMatrix(); S.buhar.setMatrixAt(n++, d3.matrix); } S.buhar.count = n; S.buhar.instanceMatrix.needsUpdate = true;
    S.ooo.forEach((q, i) => { const u = ic - .28 - i * .16; q.visible = u > 0 && u < 1.25; if (q.visible) { const b0 = u < .16 ? u / .16 * 1.15 : 1.15 - .15 * yum(u, .16, .3); q.position.set(q.yan * 1.12, 3.55 + u * .22 - i * .3, -3.2); q.rotation.z = -q.yan * .14 + Math.sin(u * 14) * .04; q.scale.setScalar(b0 * (1 - yum(u, 1.05, 1.25))); } });
  }
  function kediOyna(dt, g0) {
    const { hal, guncelle } = S.kedi, son = K.sayildi(o), iyi = K.kazandi(o.v), u = son ? o.t - K.SAYIM : -1, ic = g0("icat"), bak = (x, y) => { hal.bak[0] = x; hal.bak[1] = y; }; hal.poz = "otur"; hal.kuyruk = .5;
    if (son && iyi) { hal.poz = u < 1.05 ? "zipla" : "mirla"; hal.kuyruk = 1; bak(-.2, .3); } else if (son) { if (u < 1.5) { const f = ara(u / 1.5); bak(-.75, .9 - 1.6 * f); } else { hal.poz = "geril"; bak(0, 0); } }
    else if (ic >= 0 && g0("juri0") < 0) { bak(-1, .7); hal.kuyruk = .9; } else bak(Math.sin(t * .5) * .3, -.1); guncelle(dt, hal);
  }
  function kutlama(dt) {
    const v = o.v, der = K.derece(v), u = K.sayildi(o) ? o.t - K.SAYIM : -1; if (u >= 0 && !S.patladi) { S.patladi = true; if (der) { const n = [0, 46, 96, 130][der]; for (let i = 0; i < n; i++) { const k = S.kf[i], yan = i % 2 ? 1 : -1, a = (i * .618) % 1, b = (i * .414) % 1; k.e = 1 + (i % 7) * .02; k.d = i; k.p.set(yan * (1.25 + a * .2), SY + .1 + b * .2, -1.3 + a * .3); k.v.set(-yan * (.5 + b * 2.1), 4.6 + a * 3.1, (b - .3) * 1.4); } } }
    let n = 0; if (der) for (let i = 0; i < 130; i++) { const k = S.kf[i]; if (!k.e) continue; k.v.y -= 6.2 * dt; const s = Math.exp(-1.5 * dt); k.v.x *= s; k.v.z *= s; if (k.v.y < -1.15) k.v.y = -1.15; k.p.addScaledVector(k.v, dt); k.p.x += Math.sin(t * 4 + i) * .35 * dt; if (k.p.y < -.9) { k.e = 0; continue; } d3.position.copy(k.p); d3.rotation.set(t * (3 + i % 4) + i, t * 2.2 + i * 2, i); d3.scale.setScalar(1); d3.updateMatrix(); S.konfeti.setMatrixAt(n, d3.matrix); n++; } S.konfeti.count = n; S.konfeti.instanceMatrix.needsUpdate = true;
    // tek kâğıt: süzülür, kedinin önüne konar
    const K_ = S.kagit; K_.visible = u >= 0 && !der; if (K_.visible) { const f = ara(u / 1.5), sal = Math.sin(u * 4.6) * (1 - f); K_.position.set(.78 + sal * .4 + f * .2, 4.3 - (4.3 - SY - .4) * f, -1.75 + f * .06); K_.rotation.set(-PI / 2 * f - .3 * (1 - f), sal * .4, sal * .9 + .3); }
  }
  function ekranlar(dt, g0) {
    const a = K.adim(o), f = Math.min(yuk / 844, gen / 390), orta = yuk / 2, j = a.jur, J = j === undefined ? null : S.juri[j], gor = J && J.don > .55; S.balonA = yaklas(S.balonA, gor ? 1 : 0, gor ? 15 : 22, dt); S.tahtaA = yaklas(S.tahtaA, a.ad === "sonuc" ? 1 : 0, 8, dt);
    const B = S.balon; if (gor) { if (B.no !== j) S.balonA = Math.min(S.balonA, .1); balonYaz(o.v.juri[j], j); } B.g.visible = S.balonA > .02 && B.no >= 0; if (B.g.visible) { ekrana(B.g, gen / 2, orta + 111 * yuk / 844, 4.4, .82 + .18 * S.balonA); const J2 = S.juri[B.no]; J2.bas.getWorldPosition(v1).project(S.cam); B.kuyruk.position.x = ara(v1.x * gen / 2 / f, -BW / 2 + 34, BW / 2 - 34); B.g.scale.y *= S.balonA; }
    // Tahta jürinin yüzüyle ATM'nin ekranı arasında durur, olduğu yerde açılır
    const Z = S.tahta; Z.g.visible = S.tahtaA > .01; if (Z.g.visible) { const son = K.sayildi(o), sar = son ? Math.sin(ara((o.t - K.SAYIM) * 4) * PI) * .05 : 0; tahtaYaz(K.sayac(o), son); ekrana(Z.g, gen / 2, orta + 64 * yuk / 844, 4.6, .92 * (1 + sar)); Z.g.scale.y *= S.tahtaA; Z.g.rotation.x = (1 - S.tahtaA) * -.7; }
  }
  function kamera(dt, g0) {
    const { cam } = S, a = K.adim(o), ic = g0("icat"), yakin = ic >= 0 && a.jur === undefined && a.ad !== "sonuc" ? 1 : 0, j = a.jur === undefined ? 0 : (a.jur - 1.5) * .035, sar = ic > 0 ? Math.exp(-ic * 3) : 0; S.kamZ = yaklas(S.kamZ, yakin ? -.75 : a.ad === "giris" ? .15 : 0, a.ad === "giris" ? 1.4 : 3, dt); S.kamX = yaklas(S.kamX, j, 3, dt); S.kamY = yaklas(S.kamY, yakin ? .2 : 0, 3, dt);
    cam.position.set(S.kamX + Math.sin(t * .5) * .025 + Math.sin(t * 43) * .012 * sar, GOZ[1] + S.kamY + Math.sin(t * 37) * .012 * sar, GOZ[2] + S.kamZ); cam.rotation.set(-Math.atan(EGIM) + S.kamY * .12, -S.kamX * .1, 0); cam.updateMatrixWorld(true);
  }
  function ciz(dt) { const g0 = ad => K.gecen(o, ad); kamera(dt, g0); ortuOyna(dt, g0); icatOyna(dt, g0); adamOyna(dt, g0); kalabalikOyna(g0); komsular(dt, g0); kediOyna(dt, g0); kutlama(dt); S.s.updateMatrixWorld(); ekranlar(dt, g0); if (g0("icat") >= 0) levhaYaz(g0("sonuc") >= 0 ? "" : o.v.ad, ""); }

  return {
    basla,
    // İsteğe bağlı: tezgâhta iş sürerken her karede bir kez çağır, sahne parça parça kurulur. Hepsi bitince true döner; basla o zaman bekletmez
    hazirla(veri, giyili) { const v = K.temizle(veri); for (const is of isler(v, giyili)) if (is()) return false; return true; },
    get o() { return o; }, get S() { return S; },
    // İcadın modeli: tabanı ve boyu ne olursa olsun ATM'nin tepesine sığdırılır. oynat(grup, t, calis 0-1) her karede çağrılır: icat-model.js'in icatOynat'ı olduğu gibi verilir
    setIcat(grup, oynat) { icat = grup ?? null; icatOynat = oynat ?? null; if (S.s) icatKoy(); },
    guncelle(dt, w, h, donuk) {
      if (!o) return []; dt = dt > 0 ? Math.min(dt, .1) : 0; t += dt; if (w > 0 && h > 0 && (w !== gen || h !== yuk || S.cam.aspect !== w / h)) { gen = w; yuk = h; S.cam.aspect = w / h; S.cam.updateProjectionMatrix(); }
      const ol = donuk ? [] : K.ilerle(o, dt); ciz(donuk ? 0 : dt); r.render(S.s, S.cam); return ol;
    },
    isaret(tip) { if (tip !== "in" || !o || t - sonDokun < .22) return []; sonDokun = t; return K.atla(o); },
    durum: () => o ? { puan: K.sayac(o), hedef: o.v.cita, birim: "puan", kalan: null, toplam: 10, evre: K.adim(o).ad, bitti: o.bitti } : { puan: 0, hedef: 0, birim: "", kalan: null, toplam: 0 },
  };
}
