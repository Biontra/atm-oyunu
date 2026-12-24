// İnsanın yüzeyi: ten (ışık içine işler, kenarı kızarır), saç (tel tel), göz (iris lifleri). Biçim yuz.js'te, burada yalnız malzeme
import * as T from "three"; import { tuval } from "./parca.js"; import { GURULTU } from "./gorsel.js";
const KOPYA = {}, benzer = (ad, m, yap) => { if (m.userData.yuzey) return m; const k = KOPYA[ad] ??= new WeakMap(); let c = k.get(m); if (!c) { c = m.clone(); c.userData.yuzey = ad; yap(c); k.set(m, c); } return c; };
const YER = s => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vT;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvT = position;"); };
const KABART = "\nvec3 kabart(vec3 p, vec3 n, float h){ vec3 sx = dFdx(p), sy = dFdy(p), r1 = cross(sy, n), r2 = cross(n, sx); float det = dot(sx, r1); vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(det) * n - g); }";
// Ten: ışık gölge sınırında kırmızıya kayar (deri altı), yüzey ince gözenekli, kenarda ince bir parlama. Lambanın turuncusu yüze olduğu gibi vurmaz, esmer yüz kırmızı görünmesin.
// DIZ: güçlü ışık yumuşak bir tavana yaslanır; gişenin kuvvetli lambasında yüz bembeyaz yanmaz, yanak ve burun gölgesini korur
const DIZ = `
{ float ab = max(dot(diffuseColor.rgb, vec3(.35, .5, .15)), .02) * RECIPROCAL_PI, is = dot(reflectedLight.directDiffuse, vec3(.35, .5, .15)) / ab * RECIPROCAL_PI, kis = is * .87; kis *= kis; kis = 1. / sqrt(sqrt(1. + kis * kis));
  reflectedLight.directDiffuse *= kis; reflectedLight.directSpecular *= .42 * kis; reflectedLight.indirectSpecular *= .55; }`;
const MAT = "\nvec3 tvn = diffuseColor.rgb * .5 + .014; reflectedLight.directSpecular = min(reflectedLight.directSpecular, tvn); reflectedLight.indirectSpecular = min(reflectedLight.indirectSpecular, tvn);"; // saç ve kumaş: arkadan gelen ışık tepeyi beyaza boyamasın
const tenYap = (c, ek = "") => { c.roughness = .74; c.onBeforeCompile = s => {
  YER(s); const D = "vec3 irradiance = dotNL * directLight.color;", parca = T.ShaderChunk.lights_physical_pars_fragment;
  s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vT;" + GURULTU + KABART)
    .replace("#include <lights_physical_pars_fragment>", parca.replace(D, "vec3 sar = vec3(.21, .125, .095), irradiance = saturate((dot(geometryNormal, directLight.direction) + sar) / (1. + sar)) * mix(vec3(dot(directLight.color, vec3(.3, .55, .15))), directLight.color, .4);"))
    .replace("#include <color_fragment>", "#include <color_fragment>\nfloat b1 = gn(vT * 3.1), b2 = gn(vT * 26.), b3 = 1. - smoothstep(.3, 1.1, fwidth(vT.x + vT.y) * 40.); diffuseColor.rgb *= vec3(.98, .945, .93) + vec3(.03, .07, .08) * b1 + .03 * b2; diffuseColor.rgb = max(vec3(0.), mix(vec3(dot(diffuseColor.rgb, vec3(.35, .5, .15))), diffuseColor.rgb, .98));" + ek)
    .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + (b2 - .5) * .16, .05, 1.);")
    .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal = kabart(-vViewPosition, normal, (b2 * .0016 + gn(vT * 44.) * .0008) * b3);")
    .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>" + DIZ)
    .replace("#include <opaque_fragment>", "outgoingLight += diffuseColor.rgb * vec3(1., .7, .55) * pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.) * .1;\n#include <opaque_fragment>");
}; };
export const tenle = m => benzer("ten", m, c => { tenYap(c); c.customProgramCacheKey = () => "ten"; });
// Avuç: çizgiler ve boğum kıvrımları gölgelendiricide çizilir (dinlenme duruşundaki yerinden), ağ sıklığından bağımsız keskin kalır. Koyu ten gişe ışığında çamurlaşmasın diye renk hafif açılır
const AVUC = `
{ float mk = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)) * 1.7; diffuseColor.rgb *= 1.7 / (1. + max(0., mk - .74));
  float av = smoothstep(.0, .12, vT.y), cz = 0.; vec2 q = vT.xz;
  cz = max(cz, .8 * (1. - smoothstep(.006, .034, abs(length((q - vec2(.74, -.74)) * vec2(1., .86)) - .56))) * smoothstep(.66, .4, q.x) * smoothstep(-1.02, -.74, q.y));
  cz = max(cz, .6 * (1. - smoothstep(.004, .028, abs(q.y + .2 - .22 * q.x))) * smoothstep(-.44, -.2, q.x) * smoothstep(.36, .22, q.x));
  cz = max(cz, .6 * (1. - smoothstep(.004, .028, abs(q.y + .03 - .5 * (q.x + .12) * (q.x + .12)))) * smoothstep(-.56, -.36, q.x) * smoothstep(.26, .06, q.x));
  diffuseColor.rgb *= 1. - vec3(.16, .34, .38) * cz * av; }`;
export const avucla = m => benzer("avuc", m, c => { tenYap(c, AVUC); c.customProgramCacheKey = () => "avuc"; });
// Saç: uv.x telin sırası, uv.y boyu. Tel hem rengi hem parlaklığı hem kabartıyı değiştirir
export const telle = m => benzer("sac", m, c => { c.roughness = .62; c.defines = { ...c.defines, USE_UV: "" }; c.onBeforeCompile = s => {
  YER(s); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vT;" + GURULTU + KABART)
    .replace("#include <color_fragment>", "#include <color_fragment>\nfloat t1 = gn(vec3(vUv.x * 1.5, vUv.y * 1.3, 3.)), t2 = gn(vec3(vUv.x * 6., vUv.y * 2.2, 9.)), w1 = 1. - smoothstep(.35, 1.1, fwidth(vUv.x) * 1.5), w2 = 1. - smoothstep(.25, .8, fwidth(vUv.x) * 6.), tel = .5 + (t1 - .5) * .6 * w1 + (t2 - .5) * .5 * w2; diffuseColor.rgb *= .77 + .44 * tel;")
    .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + (.5 - tel) * .5, .34, 1.);")
    .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal = kabart(-vViewPosition, normal, tel * .013);").replace("#include <lights_fragment_end>", "#include <lights_fragment_end>" + DIZ + MAT)
}; c.customProgramCacheKey = () => "sac"; });
// Kumaş: kıvrımlar, ince dokuma, kenarda hav. boy: gövdenin ölçüsü (camdaki müşteri 1, yoldaki insan 4). orgu: resimdeki ilmekler kabarır
export const kumasla = (m, boy = 1, orgu = false) => benzer("kumas" + boy + orgu, m, c => { c.roughness = .88; const B = boy.toFixed(1); c.onBeforeCompile = s => {
  YER(s); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vT;" + GURULTU + KABART)
    .replace("#include <color_fragment>", `#include <color_fragment>
vec3 kp = vT * ${B}; float k1 = gn(vec3(kp.x * 1.1 + kp.y * .7, kp.y * 2.1 - kp.x * 1.2, kp.z * 1.3)), k2 = gn(vec3(kp.x * 2.6 - kp.y * 1.1, kp.y * 4.4 + kp.x * 1.6, kp.z * 2.4) + 5.), kv = (1. - abs(2. * k1 - 1.)) * .68 + (1. - abs(2. * k2 - 1.)) * .32;
float kw = 1. - smoothstep(.2, .7, fwidth(kp.y) * 34.), dk = (gn(kp * vec3(34., 34., 34.)) - .5) * kw; diffuseColor.rgb *= .84 + .2 * kv + .12 * dk;`)
    .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\nnormal = kabart(-vViewPosition, normal, (kv * .075 + dk * .0045${orgu ? " + dot(diffuseColor.rgb, vec3(.33)) * .04" : ""}) / ${B});`)
    .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>" + DIZ + MAT)
    .replace("#include <opaque_fragment>", "outgoingLight += diffuseColor.rgb * pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.4) * .3;\n#include <opaque_fragment>");
}; c.customProgramCacheKey = () => "kumas" + boy + orgu; });
// Çevresi kapalı biçimde tel dikişsiz dolanır: 0..1 yerine gidip gelen sayı
export function telUv(ge, n = 14, boy = 1) { const u = ge.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, Math.abs(1 - 2 * u.getX(i)) * n, u.getY(i) * boy); return ge; }

// ---- Göz: yatayda açı, dikeyde gözbebeğinden dışa
const irisler = {}, hx = c => new T.Color(c), ortak = t => { t.userData.ortak = true; return t; }; // ortak: odadan çıkınca silinmez (mekan.js), herkesin gözü aynı resimden
export function irisDoku(renk, koyu) {
  return irisler[renk + koyu] ??= ortak(tuval(512, 256, (c, w, h) => {
    const a = c.createLinearGradient(0, h * .42, 0, h), r = hx(renk), ac = "#" + r.clone().lerp(hx("#ffe9b8"), .45).getHexString(), ok = "#" + r.clone().lerp(hx("#000000"), .35).getHexString(); a.addColorStop(0, ok); a.addColorStop(.16, ac); a.addColorStop(.55, renk); a.addColorStop(.84, ok); a.addColorStop(.93, koyu); a.addColorStop(1, koyu); c.fillStyle = a; c.fillRect(0, 0, w, h);
    let t = 17; const u = () => (t = t * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 260; i++) { const x = u() * w, y = h * (.44 + u() * .12), b = h * (.16 + u() * .28); c.globalAlpha = .1 + u() * .28; c.strokeStyle = u() < .5 ? ac : ok; c.lineWidth = 1 + u() * 3; for (const k of [-w, 0, w]) { c.beginPath(); c.moveTo(x + k, y); c.lineTo(x + k + (u() - .5) * 14, y + b); c.stroke(); } }
    // ışık üstten girer, irisin altı aydınlanır
    c.globalAlpha = 1; const g = c.createRadialGradient(w * .25, h * .74, 4, w * .25, h * .74, w * .2); g.addColorStop(0, "rgba(255,240,205,.55)"); g.addColorStop(1, "rgba(255,240,205,0)"); c.fillStyle = g; c.fillRect(0, h * .46, w, h * .46);
    const p = c.createLinearGradient(0, h * .4, 0, h * .47); p.addColorStop(0, "#0d0807"); p.addColorStop(1, "rgba(13,8,7,0)"); c.fillStyle = "#0d0807"; c.fillRect(0, 0, w, h * .4); c.fillStyle = p; c.fillRect(0, h * .4, w, h * .07);
  }));
}
// Uzaktaki insanda göz resmi yerine köşe rengi (pisir.js): gözbebeği, iris, kenar halkası
export const irisRenk = (renk, koyu) => { const [a, b, c] = ["#0d0807", renk, koyu].map(x => hx(x).toArray()); return v => 1 - v < .45 ? a : 1 - v < .9 ? b : c; }, akRenk = () => [.96, .91, .84];
let ak; export const akDoku = () => ak ??= ortak(tuval(16, 256, (c, w, h) => { const a = c.createLinearGradient(0, 0, 0, h); a.addColorStop(0, "#a58f86"); a.addColorStop(.3, "#cbbab0"); a.addColorStop(.46, "#fbf5ec"); a.addColorStop(.62, "#fffaf3"); a.addColorStop(.8, "#f2d9cf"); a.addColorStop(1, "#d8aa9c"); c.fillStyle = a; c.fillRect(0, 0, w, h); })); // üstte kapağın gölgesi, altta pembe
