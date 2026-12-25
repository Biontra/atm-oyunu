// Banknot gravürü: bütün dünya aynı elden çıkmış gibi görünür. Işık basamaklı düşer, gölge biçimi saran çizgilerle taranır, kenarlar mürekkeple çizilir.
// Üçün gölgelendirici parçalarına takılır, yani her malzeme kendiliğinden bu tarzı alır. Kontur gorsel.js'te derinlikten çizilir.
import * as T from "three";
const C = T.ShaderChunk, degis = (ad, a, b) => { if (!C[ad].includes(a)) throw new Error("gravür: " + ad + " değişmiş"); C[ad] = C[ad].replace(a, b); };
export const BASAMAK = `
varying vec3 vGr;
float gvB(float x) { return .20 * smoothstep(.0, .07, x) + .46 * smoothstep(.20, .29, x) + .34 * smoothstep(.60, .70, x); }
vec3 gvB(vec3 x) { return vec3(gvB(x.r), gvB(x.g), gvB(x.b)); }
`;
// Çizgi aralığı ekranda hep aynı kalır: uzaktaki nesnede seyrelir, yakındakinde sıklaşır; çizgi nesneye yapışıktır, nesne kıpırdayınca kaymaz
const TARAMA = `
#ifdef STANDARD
{
  float gvA = max(dot(diffuseColor.rgb, vec3(.35, .5, .15)), .035), gvI = dot(outgoingLight, vec3(.35, .5, .15)) / gvA, gw = clamp(fwidth(gvI) * .8, .012, .10);
  float gvQ = .17 + .19 * smoothstep(.20 - gw, .20 + gw, gvI) + .30 * smoothstep(.42 - gw, .42 + gw, gvI) + .30 * smoothstep(.78 - gw, .78 + gw, gvI) + .34 * smoothstep(1.5 - gw, 1.5 + gw, gvI);
  #ifdef USE_MAP
  float gvL = GV_LEKE * .35; // resimli yüzey (banknot, kumaş, tabela) kendi rengini korur
  #else
  float gvL = GV_LEKE;
  #endif
  #ifdef TEN
  gvL = GV_LEKE * .4; // yüzde sert leke kir gibi durur
  #endif
  outgoingLight *= mix(1., gvQ / max(gvI, .02), gvL); float gvK = 1. - smoothstep(.12, .60, gvI);
  #ifdef TEN
  gvK *= .12;
  #endif
  #ifdef GV_DUZ
  gvK *= GV_DUZ; // geniş düz yüzey (şehrin zemini) ve uzaktan bakılan binalar: çizgi ekranda parazit gibi durur
  #endif
  float gc = dot(vGr, vec3(.30, 1., .22)), gf = max(fwidth(gc), 1e-5), go = log2(gf * GV_ARALIK), gi = floor(go), gt = go - gi, gp = exp2(gi);
  float g1 = abs(fract(gc / gp) - .5) * 2., g2 = abs(fract(gc / (gp * 2.)) - .5) * 2., gl = mix(g1, g2, gt), ga = gf / gp * 2.;
  float gn = smoothstep(1. - gvK * .62 - ga, 1. - gvK * .62 + ga, gl) * smoothstep(.02, .2, gvK) * (1. - smoothstep(.5, 1.6, gf / gp * 3.));
  #ifdef USE_MAP
    gn *= .45;
  #endif
  outgoingLight = mix(outgoingLight, outgoingLight * vec3(.30, .26, .40), gn * GV_GUC);
}
#endif
`;
let kuruldu = false;
export function gravurTak() {
  if (kuruldu) return; kuruldu = true;
  C.shadowmap_pars_vertex = "varying vec3 vGr;\n" + C.shadowmap_pars_vertex; C.shadowmap_vertex += "\nvGr = position;";
  degis("lights_physical_pars_fragment", "float dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n\tvec3 irradiance", "float dotNL = gvB( saturate( dot( geometryNormal, directLight.direction ) ) );\n\tvec3 irradiance");
  C.lights_physical_pars_fragment = BASAMAK + C.lights_physical_pars_fragment;
  C.opaque_fragment = "#define GV_ARALIK 9.\n#define GV_GUC .62\n#define GV_LEKE .82\n" + TARAMA + C.opaque_fragment;
}
gravurTak();
