// Para inceleme: sırası gelen para büyür, aletin ne gösterdiğini sen gezdirerek görürsün, sahte parçalayıcıda kıyılır.
import * as T from "three";
import * as P from "./parca.js";
import { kiyiciKur } from "./kiyici.js"; import { BUKUM, golgeDoku, kivrim } from "./banknot.js";
import { KAP, BUYUTME, gorur, sonrakiYer, tutulan } from "./mercek.js"; import { tasima } from "./dokunus.js";
const { koy } = P, KART_EN = 1.36, ELSIZ = -1.15, yaklas = (a, b, hiz, dt) => a + (b - a) * (1 - Math.exp(-hiz * dt));
// Büyütecin camı ayrı bir yüzeydir (CAM), böylece paranın kenarında da tam kalır. alet 2: mor ışık. kap: camın yarıçapı (paranın boyuna oranla). kes: parçalayıcının yuttuğu pay
const KOD = {
  // bukum: kâğıdın iki ucu öne kalkar (banknot.js kivrim ile aynı eğri), dalga: elde tutulan kâğıdın hafif salınışı
  vertexShader: `uniform float bukum, dalga; varying vec2 v; varying vec3 n; varying float yan;
void main(){ vec3 p = position; float x = p.x; p.z += bukum * (4. * x * x + .9 * x * x * x - .3) + dalga * sin(x * 5. + p.y * 3.) * .016; float e = bukum * (8. * x + 2.7 * x * x) + dalga * cos(x * 5. + p.y * 3.) * .08, q = max(0., x + p.y * 1.3 - .56), ey = 0.; if (bukum > 0.) { p.z += q * q * 3.2; e += q * 6.4; ey = q * 8.3; } // sağ üst köşe kalkık
  v = uv; yan = abs(normal.z); n = normalize(normalMatrix * (yan > .5 ? vec3(-e, -ey, 1.) : normal)); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
  fragmentShader: `uniform float bukum; varying vec3 n; varying float yan; uniform sampler2D map, mor; uniform vec2 yer; uniform float alet, kap, kes, serit, tara; varying vec2 v;
float zar(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float puruz(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(zar(i), zar(i + vec2(1., 0.)), f.x), mix(zar(i + vec2(0., 1.)), zar(i + vec2(1.)), f.x), f.y); }
float koyu(vec2 p){ return dot(texture2D(map, p).rgb, vec3(.333)); }
void main(){
  if (serit > .5 ? v.y > kes : v.y < kes) discard;
  float r = length((v - yer) * vec2(2., 1.)) / kap; vec3 c = texture2D(map, v).rgb * .94;
  if (alet > 1.5) { vec3 u = c * vec3(.20, .07, .46) + vec3(.035, .0, .12); float g = texture2D(mor, v).r; u = mix(u, vec3(.72, 1., .30), g); c = mix(c * .82, u, 1. - smoothstep(.86, 1.02, r)); }
  if (tara >= 0.) { float x = v.x - tara * 1.15; c += vec3(.12, .85, .42) * (exp(-x * x * 2600.) + .28 * smoothstep(-.30, .0, x) * step(x, 0.)); }
  if (bukum > 0.) { // kâğıt: baskının kabartısı, lif dokusu, ortadan kat izi, kıvrımın ışığı ve parlaması
    vec3 N = normalize(n), L = normalize(vec3(-.45, .62, .72)); if (yan < .5) c = vec3(.86, .79, .64) * (.62 + .5 * max(dot(N, L), 0.)); else {
      c += (koyu(v + vec2(.0011, -.0022)) - koyu(v - vec2(.0011, -.0022))) * .11; c *= .965 + .07 * mix(puruz(v * vec2(90., 45.)), puruz(v * vec2(420., 160.)), .5);
      float k = (v.x - .53) * 170.; c *= 1. - .16 * exp(-k * k) + .09 * exp(-(k - 2.4) * (k - 2.4)); float g = max(dot(N, L), 0.); c *= .34 + .88 * g; c += vec3(1., .97, .88) * .16 * pow(max(dot(reflect(-L, N), vec3(0., 0., 1.)), 0.), 9.); } }
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}`,
};

const CAM = {
  vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
  fragmentShader: `uniform sampler2D map; uniform vec2 yer; uniform float kap; varying vec2 v;
void main(){
  vec2 d = v * 2. - 1.; float r = length(d); vec2 p = yer + d * vec2(.5, 1.) * kap * mix(${BUYUTME.map(x => x.toFixed(2))}, r * r); vec2 q = abs(p - .5);
  vec3 c = q.x < .5 && q.y < .5 ? texture2D(map, p).rgb * .96 : vec3(.012, .022, .024);
  gl_FragColor = vec4(mix(c, vec3(.80, .93, 1.), .06) * (1.04 - .42 * smoothstep(.70, 1., r)), 1.);
  #include <colorspace_fragment>
}`,
};

export function inceleKur(s, M, cam) {
  const hicbiri = P.tuval(2, 2, g => g.fillRect(0, 0, 2, 2)), malzeme = (map, mor, serit = 0) => new T.ShaderMaterial({ ...KOD, side: serit ? T.DoubleSide : T.FrontSide, uniforms: { map: { value: map }, mor: { value: mor ?? hicbiri }, yer: { value: new T.Vector2(.5, .4) }, alet: { value: 0 }, kap: { value: .42 }, kes: { value: serit ? 0 : -1 }, serit: { value: serit }, tara: { value: -1 }, bukum: { value: 0 }, dalga: { value: 0 } } });
  const karart = new T.Mesh(new T.PlaneGeometry(40, 40), new T.MeshBasicMaterial({ color: "#070b0c", transparent: true, opacity: 0, depthWrite: false })); koy(karart, 0, 4, -2.35); karart.visible = false; s.add(karart);
  const kagitM = malzeme(hicbiri), kagit = new T.Mesh(new T.BoxGeometry(1, .5, .012, 48, 24, 1), kagitM), EGRI = BUKUM * 1.7; kagitM.uniforms.bukum.value = EGRI; kagit.visible = false; s.add(kagit);
  const golge = new T.Mesh(new T.PlaneGeometry(1.28, .8), new T.MeshBasicMaterial({ map: golgeDoku(), transparent: true, opacity: .62, depthWrite: false })); golge.position.set(.022, -.045, -.05); golge.renderOrder = 1; kagit.add(golge);
  const ALET = ["buyutec", "morlamba"], aletler = ALET.map((k, i) => { const g = P.alet(M, k); g.visible = false; s.add(g); g.asili = [-2.42 + i * .86, 1.72, -2.66]; g.t = 9; return g; });
  const cam_ = new T.Mesh(new T.CircleGeometry(1, 48), new T.ShaderMaterial({ ...CAM, uniforms: { map: { value: hicbiri }, yer: { value: new T.Vector2() }, kap: { value: KAP } } })); cam_.position.z = .03; cam_.visible = false; aletler[0].add(cam_);
  let acik = null, secili = null, gordu = 0, okundu = [], eldeki = -1; /* okundu: bu parada hangi aletle görüldü, eldeki: şu an tutulan alet */ const birakilan = []; /* her aleti bıraktığın yer */ const hedef = new T.Vector2(.5, .4), a = new T.Vector3(), b = new T.Vector3(), isin = new T.Raycaster(), duzlem = new T.Plane();
  const kiyici = kiyiciKur(s, M, malzeme), KIYICI = [1.35, 1.5]; let tasinan = null, tasimaPay = 0, cagri = false; /* parmakla taşınan para: { yer: sahnede gideceği nokta, ustunde } */ const YAKIN = .56; /* taşınan para kameraya yaklaşır ki destelerin arkasında kalmasın; ekrandaki yeri ve boyu değişmez */ const elYeri = new T.Vector3(), uzakYer = new T.Vector3(), onceki = new T.Vector3();
  const egim = x => T.MathUtils.clamp((x - .5) * 2.6, -1, 1) * .8;
  const olcu = () => { const uzak = cam.position.z - 2, w = 2 * uzak * Math.tan(cam.fov * Math.PI / 360) * cam.aspect * .93; return Math.min(4.7, w); };
  const api = {
    // Sürükleme: ekrandaki nokta (-1..1). ne: bırakılırsa ne olur; kiyiciVar: bu para parçalanabilir mi (yasak para geri verilir)
    tasi(nx, ny, ne, kiyiciVar) { if (!acik) return; isin.setFromCamera({ x: nx, y: ny }, cam); duzlem.setFromNormalAndCoplanarPoint(a.set(0, 0, 1), b.set(0, 0, 2.3)); if (isin.ray.intersectPlane(duzlem, uzakYer)) { elYeri.copy(uzakYer).sub(cam.position).multiplyScalar(YAKIN).add(cam.position); tasinan = { ne, kiyiciVar }; } }, birak() { tasinan = null; }, yerli: () => !!acik && !tasinan && kagit.scale.x > olcu() * .96 && Math.abs(kagit.position.z - 2) < .12, davet(v) { cagri = v; }, tasiniyor: () => !!tasinan, hangisi: () => acik ? acik.no + "/" + acik.j : "",
    kiyiciYeri: () => [KIYICI[0], KIYICI[1]],
    acikMi: () => !!acik, alet: k => { secili = k; }, gordu: () => !!okundu[eldeki],
    ac(no, j, kart, deger, kusur) { const d = P.banknotBuyuk(deger, kusur); acik = { no, j, kart, d }; kagitM.uniforms.map.value = d.map; kagitM.uniforms.mor.value = d.mor; kagit.position.copy(kart.m.position); kagit.rotation.copy(kart.m.rotation); kagit.scale.setScalar(KART_EN * kart.m.scale.x); kagit.visible = true; kart.m.visible = false; eldeki = -1; gordu = 0; okundu = []; tasinan = null; tasimaPay = 0; },
    // Küçük kart büyüğün yerini alır, gideceği yere oradan uçar
    kapat() { if (!acik) return; const { kart } = acik; kart.m.position.copy(kagit.position); kart.m.rotation.copy(kagit.rotation); kart.m.scale.setScalar(kagit.scale.x / KART_EN); kart.m.visible = true; kagit.visible = false; acik = null; tasinan = null; },
    // Ekrandaki nokta (-1..1) paranın üstündeki yere çevrilir
    izdusum(nx, ny) { isin.setFromCamera({ x: nx, y: ny }, cam); a.set(0, 0, 1).applyEuler(kagit.rotation); duzlem.setFromNormalAndCoplanarPoint(a, kagit.position); if (!isin.ray.intersectPlane(duzlem, b)) return null; kagit.worldToLocal(b); return [b.x + .5, b.y * 2 + .5]; },
    tut(nx, ny) { const p = acik && api.izdusum(nx, ny); return p ? tutulan(eldeki, kagitM.uniforms.yer.value, ...p) : null; },
    surukle(nx, ny, du = 0, dv = 0) { const p = acik && api.izdusum(nx, ny); if (!p) return; hedef.set(T.MathUtils.clamp(p[0] + du, .06, .94), T.MathUtils.clamp(p[1] + dv, .08, .92)); if (eldeki >= 0) birakilan[eldeki] = { x: hedef.x, y: hedef.y }; },
    notYeri(u, v, v3) { v3.set(u - .5, (v - .5) / 2, kivrim(u - .5, EGRI)); return kagit.localToWorld(v3); },
    kiy(kart) { const buyuk = acik?.kart === kart, p = buyuk ? kagit : kart.m; kiyici.ver({ map: buyuk ? acik.d.map : kart.m.material[4].map, yer: p.position, donus: p.rotation, en: buyuk ? kagit.scale.x : KART_EN * kart.m.scale.x }); if (buyuk) { kagit.visible = false; acik = null; tasinan = null; } },
    guncelle(d, t, dt, adam, { belli, tarama }) {
      const sahip = ALET.map(k => !!d.takili[k]), k0 = ALET.indexOf(secili), k = k0 >= 0 && sahip[k0] ? k0 : sahip.indexOf(true), W = olcu(); let yer = null;
      karart.material.opacity = yaklas(karart.material.opacity, acik ? .5 : 0, 9, dt); karart.visible = karart.material.opacity > .01;
      if (acik) {
        tasimaPay = yaklas(tasimaPay, tasinan ? 1 : 0, 16, dt); if (tasinan) a.copy(elYeri); else a.set(0, 3.42 + W / 4, 2); onceki.copy(kagit.position); kagit.position.lerp(a, 1 - Math.exp(-(tasinan ? 26 : 13) * dt)); kagit.scale.setScalar(yaklas(kagit.scale.x, W * tasima(tasimaPay).olcek * (1 - (1 - YAKIN) * tasimaPay), tasimaPay > .02 ? 24 : 13, dt)); if ((tasinan?.kiyiciVar || cagri) && !kiyici.calisiyor()) kiyici.davet(tasinan ? uzakYer : kagit.position, tasinan?.ne === "parcala"); kagit.rotation.x = yaklas(kagit.rotation.x, -.34, 12, dt); kagit.rotation.y = yaklas(kagit.rotation.y, -.16 + Math.sin(t * .9) * .02, 9, dt); kagitM.uniforms.dalga.value = yaklas(kagitM.uniforms.dalga.value, Math.sin(t * 1.7) * .5, 6, dt); kagit.rotation.z = yaklas(kagit.rotation.z, tasinan ? T.MathUtils.clamp((onceki.x - kagit.position.x) / Math.max(dt, .004) * .05, -.32, .32) + (tasinan.ne === "parcala" ? Math.sin(t * 34) * .035 : 0) : belli ? Math.sin(t * 17) * .045 : 0, 14, dt); kagitM.uniforms.tara.value = tarama;
        const u = kagitM.uniforms; if (eldeki !== k) { eldeki = k; gordu = 0; if (k >= 0) u.yer.value.copy(hedef.copy(sonrakiYer(k, birakilan[k]))); } /* yeni para ya da alet değişti */ u.yer.value.lerp(hedef, 1 - Math.exp(-18 * dt)); u.alet.value = k < 0 || tarama >= 0 || tasinan || kagit.scale.x < W * .8 ? 0 : k + 1; u.kap.value = k === 1 ? .4 : KAP;
        const v = u.yer.value; gordu = u.alet.value && gorur(k, v.x, v.y) ? gordu + dt : 0; if (gordu > (k ? .3 : .1)) okundu[k] = true; // bir kez okunan, alet çekilince ya da değişince unutulmaz
        yer = { x: ELSIZ, z: 2.42 };
      }
      aletler.forEach((g, i) => { g.visible = sahip[i]; if (!sahip[i]) return; const elde = acik && i === k && kagitM.uniforms.alet.value > 0; g.t += dt;
        if (elde) { const R = kagitM.uniforms.kap.value * W / 2; this.notYeri(kagitM.uniforms.yer.value.x, kagitM.uniforms.yer.value.y, a); a.z += .1; g.position.lerp(a, g.eldeydi ? 1 : 1 - Math.exp(-20 * dt)); if (g.position.distanceTo(a) < .12) g.eldeydi = true; g.scale.setScalar(yaklas(g.scale.x, R, 16, dt)); /* sap hep paranın dışına bakar: soldayken sola, sağdayken sağa yatar, yazıyı kapatmaz */ g.rotation.set(-.2, 0, g.eldeydi ? yaklas(g.rotation.z, egim(kagitM.uniforms.yer.value.x), 9, dt) : egim(kagitM.uniforms.yer.value.x)); if (!i) { cam_.visible = true; cam_.rotation.z = -g.rotation.z; const q = cam_.material.uniforms; q.map.value = acik.d.map; q.yer.value.copy(kagitM.uniforms.yer.value); } }
        else { g.eldeydi = false; if (!i) cam_.visible = false; a.set(...g.asili); g.position.lerp(a, 1 - Math.exp(-9 * dt)); g.scale.setScalar(yaklas(g.scale.x, .32, 9, dt)); g.rotation.set(0, 0, .08 - i * .16); } });
      kiyici.guncelle(0, KIYICI[0], KIYICI[1], dt, t);
      return yer;
    },
  };
  return api;
}
