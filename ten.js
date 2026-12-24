// İnsanın yüzeyi: çizgi film boyası. Işık ile gölge arasında tek sert sınır var; gözenek, saç teli, kumaş kıvrımı yok. Biçim yuz.js'te, burada yalnız malzeme
import * as T from "three"; import { GURULTU } from "./gorsel.js";
const KOPYA = {}, benzer = (ad, m, yap) => { if (m.userData.yuzey) return m; const k = KOPYA[ad] ??= new WeakMap(); let c = k.get(m); if (!c) { c = m.clone(); c.userData.yuzey = ad; yap(c); k.set(m, c); } return c; };
// İki ton: ışık alan yer tek renk, almayan yer tek renk. "sar": gölge sınırı ne kadar arkaya sarar, "guc": ışıklı yerin parlaklığı, "taban": gölgede kalan yerin en az aldığı ışık (koyu tende çene gölgesi sakal gibi kararmasın)
const D_ = "vec3 irradiance = dotNL * directLight.color;", ikiTon = (sar = 0, guc = .8, renk = 1, taban = 0) => T.ShaderChunk.lights_physical_pars_fragment.replace(D_, `vec3 irradiance = mix(vec3(1., .8, .74) * ${taban.toFixed(2)}, vec3(1.), smoothstep(${(-sar).toFixed(3)}, ${(-sar + .055).toFixed(3)}, dot(geometryNormal, directLight.direction))) * ${guc.toFixed(2)} * mix(vec3(dot(directLight.color, vec3(.3, .55, .15))), directLight.color, ${renk.toFixed(2)});`);
const YER = s => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vT;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvT = position;"); };
const KABART = "\nvec3 kabart(vec3 p, vec3 n, float h){ vec3 sx = dFdx(p), sy = dFdy(p), r1 = cross(sy, n), r2 = cross(n, sx); float det = dot(sx, r1); vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(det) * n - g); }";
// Ten: ışık gölge sınırında kırmızıya kayar (deri altı), yüzey ince gözenekli, kenarda ince bir parlama. Lambanın turuncusu yüze olduğu gibi vurmaz, esmer yüz kırmızı görünmesin.
// DIZ: güçlü ışık yumuşak bir tavana yaslanır; gişenin kuvvetli lambasında yüz bembeyaz yanmaz, yanak ve burun gölgesini korur
const DIZ = `
{ float ab = max(dot(diffuseColor.rgb, vec3(.35, .5, .15)), .02) * RECIPROCAL_PI, is = dot(reflectedLight.directDiffuse, vec3(.35, .5, .15)) / ab * RECIPROCAL_PI, kis = is * .87; kis *= kis; kis = 1. / sqrt(sqrt(1. + kis * kis));
  reflectedLight.directDiffuse *= kis; reflectedLight.directSpecular *= .42 * kis; reflectedLight.indirectSpecular *= .55; }`;
const MAT = "\nvec3 tvn = diffuseColor.rgb * .5 + .014; reflectedLight.directSpecular = min(reflectedLight.directSpecular, tvn); reflectedLight.indirectSpecular = min(reflectedLight.indirectSpecular, tvn);"; // saç ve kumaş: arkadan gelen ışık tepeyi beyaza boyamasın
const tenYap = (c, ek = "") => { c.roughness = 1; c.defines = { ...c.defines, TEN: "" }; c.onBeforeCompile = s => {
  YER(s);
  s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vT;" + GURULTU + KABART)
    .replace("#include <lights_physical_pars_fragment>", ikiTon(-.1, .82, .4, .36))
    .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= vec3(1., .985, .97);" + ek)
    .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>" + DIZ);
}; };
export const tenle = m => benzer("ten", m, c => { tenYap(c); c.customProgramCacheKey = () => "ten"; });
// Avuç: çizgiler ve boğum kıvrımları gölgelendiricide çizilir (dinlenme duruşundaki yerinden), ağ sıklığından bağımsız keskin kalır. Koyu ten gişe ışığında çamurlaşmasın diye renk hafif açılır
const AVUC = `
{ float mk = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)) * 1.7; diffuseColor.rgb *= 1.7 / (1. + max(0., mk - .74));
  float av = smoothstep(.0, .12, vT.y), cz = 0.; vec2 q = vT.xz;
  cz = max(cz, .8 * (1. - smoothstep(.006, .034, abs(length((q - vec2(.74, -.74)) * vec2(1., .86)) - .56))) * smoothstep(.66, .4, q.x) * smoothstep(-1.02, -.74, q.y));
  diffuseColor.rgb *= 1. - vec3(.16, .34, .38) * cz * av; }`;
export const avucla = m => benzer("avuc", m, c => { tenYap(c, AVUC); c.customProgramCacheKey = () => "avuc"; });
// Saç: tek parça boya
export const telle = m => benzer("sac", m, c => { c.roughness = 1; c.defines = { ...c.defines, USE_UV: "" }; c.onBeforeCompile = s => {
  YER(s); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vT;" + GURULTU + KABART)
    .replace("#include <color_fragment>", "#include <color_fragment>").replace("#include <lights_physical_pars_fragment>", ikiTon(-.22, .86, .6)).replace("#include <lights_fragment_end>", "#include <lights_fragment_end>" + DIZ + MAT)
}; c.customProgramCacheKey = () => "sac"; });
// Kumaş: düz boya, desen resimden gelir. boy ve orgu eski çağrılar için durur
export const kumasla = (m, boy = 1, orgu = false) => benzer("kumas" + boy + orgu, m, c => { c.roughness = 1; c.onBeforeCompile = s => {
  YER(s); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vT;" + GURULTU + KABART)
    .replace("#include <lights_physical_pars_fragment>", ikiTon(-.16, .84, .7, .14))
    .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>" + DIZ + MAT);
}; c.customProgramCacheKey = () => "kumas"; });
// Çevresi kapalı biçimde tel dikişsiz dolanır: 0..1 yerine gidip gelen sayı
export function telUv(ge, n = 14, boy = 1) { const u = ge.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, Math.abs(1 - 2 * u.getX(i)) * n, u.getY(i) * boy); return ge; }

// ---- Göz: ak düz beyaz, bebek düz siyah. Birleştirilmiş sahneler (pisir.js, final.js) rengi buradan alır
export const bebekRenk = () => [.018, .013, .012], akRenk = () => [.96, .93, .87];
