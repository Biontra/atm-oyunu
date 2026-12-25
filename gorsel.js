// Görüntü katmanı: bütün sahneler aynı yerden geçer. Ortam yansıması, köşe gölgesi, ışık taşması, renk ayarı ve yüzey dokusu.
// Kullanan yalnız r.render(sahne, kamera) der; yavaş cihazda gorsel.dus() pahalı parçaları sırayla kapatır.
import * as T from "three"; import { uykuKur } from "./bellek.js"; import "./gravur.js";

// Hep en üstte duran balon, iğne, şerit: önündekine bakmadan çizilir ama derinliğini de yazar. Yazmazsa arkadaki nesnelerin mürekkep çizgisi üstünden geçer (çizgi derinlikten çıkar)
export const ustte = (m, sinir = .5) => { m.transparent = true; m.depthTest = m.depthWrite = true; m.depthFunc = T.AlwaysDepth; m.alphaTest = sinir; return m; };

// Renkli yüzeylere işlenen ince doku. Nesnenin kendi ölçüsünde durur, nesne yürürken kaymaz
export const GURULTU = `
float gz(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float gn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(gz(i), gz(i + vec3(1,0,0)), f.x), mix(gz(i + vec3(0,1,0)), gz(i + vec3(1,1,0)), f.x), f.y), mix(mix(gz(i + vec3(0,0,1)), gz(i + vec3(1,0,1)), f.x), mix(gz(i + vec3(0,1,1)), gz(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
const DOKU = {
  // boya: lekeli ve hafif pürüzlü; metal: fırça izi ve çizik; ahsap: damar
  boya: "float d1 = gn(vG * 1.6); diffuseColor.rgb *= .965 + .05 * smoothstep(.44, .52, d1);",
  metal: "float d1 = gn(vG * vec3(1.1, .8, 1.1)), d2 = gn(vG * vec3(46., 2.2, 46.)), d3 = 0.; diffuseColor.rgb *= .9 + .14 * smoothstep(.42, .52, d1); pr = 0.;",
  ahsap: "float u = gn(vG * vec3(1.3, 7., 7.)), d1 = .5 + .5 * sin((vG.y * 9. + vG.z * 8. + u * 5.) * 3.2), d2 = 0.; diffuseColor.rgb *= .82 + .2 * smoothstep(.38, .5, d1);",
};
export function dokula(m, tur = "boya") {
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vG;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvG = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vG;" + GURULTU).replace("#include <color_fragment>", "#include <color_fragment>\nfloat pr = 0.; {" + DOKU[tur] + "}").replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + pr, .05, 1.);");
  };
  m.customProgramCacheKey = () => "doku-" + tur; return m;
}
// İki yüzü de okunan ince kâğıt: arkadan bakınca yazı ters dönmez
export function ikiYuz(m) { m.side = T.DoubleSide; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", "diffuseColor *= texture2D(map, gl_FrontFacing ? vMapUv : vec2(1. - vMapUv.x, vMapUv.y));"); }; m.customProgramCacheKey = () => "ikiyuz"; return m; }
// Camın dışı: hafif bulanık durur, göz öndeki müşteriye gider
export function uzakta(m, bulanik = 1.6) { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", `vec4 u = vec4(0.); for (int i = 0; i < 9; i++) u += texture2D(map, vMapUv + (vec2(mod(float(i), 3.), float(i / 3)) - 1.) * .0016 * ${bulanik.toFixed(1)}); diffuseColor *= u / 9.;`); }; m.customProgramCacheKey = () => "uzak" + bulanik; return m; }
const AHSAP = new Set(["#7a4a2e", "#5e3823", "#7a4a2b", "#8a4f2a", "#6b4a34", "#a9763f", "#a86a3a", "#8d5a34", "#6f4a2f"]);
export const dokuTuru = (renk, metal) => AHSAP.has(String(renk).toLowerCase()) ? "ahsap" : metal ? "metal" : "boya";

// Ortam: sıcak tavan ışığı, serin pencere, koyu zemin. Parlak yüzeyler bunu yansıtır
function ortamKur(r) {
  const s = new T.Scene(), duz = (renk, k) => new T.MeshBasicMaterial({ color: new T.Color(renk).multiplyScalar(k), side: T.DoubleSide }), kutu = new T.Mesh(new T.BoxGeometry(20, 12, 20), ["#8a7a70", "#7d8a92", "#f3e3c8", "#4b3a30", "#93a3ab", "#8a7768"].map(c => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(.5), side: T.BackSide }))); s.add(kutu);
  for (const [w, h, x, y, z, renk, k] of [[7, 5, -4, 5.6, 2, "#ffe2b4", 6.5], [4, 7, 9.6, 1.5, 1, "#bfe0f5", 3.6], [6, 3, 0, 3, 9.6, "#fff3dd", 3], [3, 3, -9.6, 2, -4, "#ffc98a", 2.6]]) { const p = new T.Mesh(new T.PlaneGeometry(w, h), duz(renk, k)); p.position.set(x, y, z); p.lookAt(0, 0, 0); s.add(p); }
  const p = new T.PMREMGenerator(r), doku = p.fromScene(s, .045).texture; p.dispose(); return doku;
}

const TAM = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }";
// Köşe gölgesi: derinlikten, ekranda sabit yarıçapla; harita da gişe de aynı görünür
const AO = `uniform sampler2D der; uniform vec2 px; uniform float yak, uz, fov, oran; varying vec2 v;
float z(vec2 p){ float d = texture2D(der, p).r; return yak * uz / (uz - d * (uz - yak)); }
void main(){
  float d = z(v); if (d > uz * .96) { gl_FragColor = vec4(1.); return; }
  vec2 e = px * 1.5; float zx = min(abs(z(v + vec2(e.x, 0.)) - d), abs(d - z(v - vec2(e.x, 0.)))), zy = min(abs(z(v + vec2(0., e.y)) - d), abs(d - z(v - vec2(0., e.y))));
  float R = .030, W = R * d * fov * 2., a = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832, t = 0.; vec2 egim = vec2(z(v + vec2(e.x, 0.)) - z(v - vec2(e.x, 0.)), z(v + vec2(0., e.y)) - z(v - vec2(0., e.y))) / (2. * e);
  if (abs(egim.x * e.x) > zx * 1.6 + .002 * d) egim.x = sign(egim.x) * zx / e.x; if (abs(egim.y * e.y) > zy * 1.6 + .002 * d) egim.y = sign(egim.y) * zy / e.y;
  for (int i = 0; i < 12; i++) { float r = (float(i) + .5) / 12.; vec2 o = vec2(cos(a), sin(a)) * R * r; o.x /= oran; a += 2.39996; float f = d + dot(egim, o) - z(v + o); t += smoothstep(.02 * W, .35 * W, f) * (1. - smoothstep(.9 * W, 2.2 * W, f)); }
  gl_FragColor = vec4(vec3(1. - t / 12.), 1.);
}`;
const PARLAK = `uniform sampler2D map; uniform vec2 px; varying vec2 v;
void main(){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) c += texture2D(map, v + px * (vec2(float(i / 2), mod(float(i), 2.)) - .5) * 2.).rgb; c *= .25; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(.90, 1., l), 1.); }`;
const YAY = `uniform sampler2D map; uniform vec2 yon; varying vec2 v; void main(){ vec3 c = texture2D(map, v).rgb * .2270; c += (texture2D(map, v + yon * 1.3846).rgb + texture2D(map, v - yon * 1.3846).rgb) * .3162; c += (texture2D(map, v + yon * 3.2307).rgb + texture2D(map, v - yon * 3.2307).rgb) * .0703; gl_FragColor = vec4(c, 1.); }`;
// Son renk: gölge koyulaşır, renk doyar, kenar hafif kararır, ince film grenı
// Mürekkep kontur: derinliğin tersi düz yüzeyde doğrusaldır, kırıldığı yer kenardır. Siluet kalın, içteki kıvrım ince çizilir
const SON = `uniform sampler2D map, ao, isi, der; uniform vec2 px, cp; uniform float aoGuc, isiGuc, canli, zaman, kenar, yak, uz, cizgi, esik; varying vec2 v;
float iz(vec2 p){ float d = texture2D(der, p).r; return (uz - d * (uz - yak)) / (yak * uz); }
float kir(vec2 e){ float m = iz(v); return (abs(iz(v + vec2(e.x, 0.)) + iz(v - vec2(e.x, 0.)) - 2. * m) + abs(iz(v + vec2(0., e.y)) + iz(v - vec2(0., e.y)) - 2. * m)) / m; }
void main(){
  vec3 c = texture2D(map, v).rgb;
  if (aoGuc > 0.) { float a = 0.; for (int i = 0; i < 9; i++) a += texture2D(ao, v + px * (vec2(mod(float(i), 3.), float(i / 3)) - 1.) * 1.7).r; a /= 9.; vec3 k = mix(vec3(.10, .05, .11), vec3(1.), a); c *= mix(vec3(1.), k, aoGuc); }
  if (isiGuc > 0.) c += texture2D(isi, v).rgb * isiGuc;
  if (cizgi > 0.) { float k = max(smoothstep(.018, .05, kir(cp) / esik), .62 * smoothstep(.0045, .012, kir(cp * .6) / esik)); c = mix(c, c * vec3(.10, .07, .13) + vec3(.030, .016, .034), k * cizgi); }
  float l = dot(c, vec3(.299, .587, .114)); c = mix(vec3(l), c, 1. + .20 * canli); c = clamp(c, 0., 1.); c = mix(c, c * c * (3. - 2. * c), .34 * canli); c = mix(c, c * vec3(1.012, 1.0, .985), canli);
  vec2 q = v - .5; c *= 1. - kenar * smoothstep(.22, .86, dot(q, q) * 1.9); c += (fract(sin(dot(v * 913. + zaman, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .014;
  gl_FragColor = vec4(c, 1.);
}`;

export function gorselKur(r) {
  const cizildi = uykuKur(), asil = r.render.bind(r), boy = new T.Vector2(), ger = new T.Scene(), kam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), levha = new T.Mesh(new T.PlaneGeometry(2, 2)); levha.frustumCulled = false; ger.add(levha);
  const g = (fragmentShader, uniforms) => new T.ShaderMaterial({ vertexShader: TAM, fragmentShader, uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, x]) => [k, { value: x }])), depthTest: false, depthWrite: false, toneMapped: false });
  const v2 = () => new T.Vector2(), aoM = g(AO, { der: null, px: v2(), yak: .1, uz: 80, fov: 1, oran: 1 }), parlakM = g(PARLAK, { map: null, px: v2() }), yayM = g(YAY, { map: null, yon: v2() }), sonM = g(SON, { map: null, ao: null, isi: null, px: v2(), aoGuc: .72, isiGuc: .30, canli: 1, zaman: 0, kenar: .16, der: null, cp: v2(), yak: .1, uz: 80, cizgi: .92, esik: 1 });
  let kat = null, ortam, duzey = 2, w = 0, h = 0; // duzey 2: hepsi, 1: köşe gölgesi yok, 0: doğrudan ekrana
  const hedef = (a, b, o) => new T.WebGLRenderTarget(Math.max(2, a | 0), Math.max(2, b | 0), { depthBuffer: false, ...o }), sil = () => { if (kat) for (const k of Object.values(kat)) { k.depthTexture?.dispose(); k.dispose(); } kat = null; };
  function kur() {
    sil(); const ana = hedef(w, h, { depthBuffer: true, samples: 4 }); ana.texture.colorSpace = T.SRGBColorSpace; ana.texture.internalFormat = "RGBA8"; ana.isXRRenderTarget = true; // ekrana çizer gibi: ton ayarı ve renk uzayı malzemede kalır
    ana.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType); kat = { ana, ao: hedef(w / 2, h / 2), isi1: hedef(w / 4, h / 4), isi2: hedef(w / 4, h / 4) };
  }
  const gec = (m, nereye) => { levha.material = m; r.setRenderTarget(nereye); asil(ger, kam); };
  r.ortamVer = s => { if (s.environment === null && !s.userData.ortamsiz) { s.environment = ortam ??= (() => { const e = r.getRenderTarget(), t = ortamKur({ __proto__: r, render: asil }); r.setRenderTarget(e); return t; })(); s.environmentIntensity = s.userData.ortam ?? .30; } }; // önceden derleyen de bunu çağırır, yoksa ışıksız başka bir program derlenir
  let golgesiz = false, kapida = false, suren = 0;
  // Oyunun içinde ilk kez çizilecek sahne: ekran kartı programları arkada derlenir, bitene dek kare çizilmez, perde kapalı durur. Yoksa ekran saniyelerce donar
  const ilkKez = (s, cam) => { const u = s.userData; if (u.isindi) return u.isindi === "sürüyor"; u.isindi = "sürüyor"; suren++; const son = () => { if (u.isindi === "sürüyor") { u.isindi = "bitti"; suren--; } }; isit(s, cam).then(() => isit(s, cam) /* beklerken sahneye gelen müşteri de derlensin */).then(son, son); setTimeout(son, 6e3); return true; };
  const golgeSil = s => { if (!golgesiz || s.userData.golgesiz) return; s.userData.golgesiz = true; s.traverse(o => { if (o.isLight) o.castShadow = false; if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); }; // sahneler sonradan da kurulur, her biri derlenmeden ya da ilk çizimden önce kapanır
  r.render = (s, cam) => {
    if (kapida && !r.getRenderTarget() && ilkKez(s, cam)) return;
    golgeSil(s); r.ortamVer(s);
    if (!r.getRenderTarget()) cizildi(s, performance.now());
    if (!duzey || r.getRenderTarget() || !r.autoClear) return asil(s, cam); // üstüne çizilen ikinci katman doğrudan ekrana gider
    r.getDrawingBufferSize(boy); if (!kat || boy.x !== w || boy.y !== h) { w = boy.x; h = boy.y; kur(); }
    const bilgi = r.info.autoReset, golge = r.shadowMap.autoUpdate; r.setRenderTarget(kat.ana); r.clear(); asil(s, cam); const { calls, triangles } = r.info.render; r.info.autoReset = false; r.shadowMap.autoUpdate = false;
    if (duzey > 1 && cam.isPerspectiveCamera) { const u = aoM.uniforms; u.der.value = kat.ana.depthTexture; u.px.value.set(1 / w, 1 / h); u.yak.value = cam.near; u.uz.value = cam.far; u.fov.value = Math.tan(cam.fov * Math.PI / 360); u.oran.value = w / h; gec(aoM, kat.ao); }
    parlakM.uniforms.map.value = kat.ana.texture; parlakM.uniforms.px.value.set(1 / w, 1 / h); gec(parlakM, kat.isi1);
    for (let i = 0; i < 2; i++) { const k = 1.2 + i * 1.6; yayM.uniforms.map.value = kat.isi1.texture; yayM.uniforms.yon.value.set(4 * k / w, 0); gec(yayM, kat.isi2); yayM.uniforms.map.value = kat.isi2.texture; yayM.uniforms.yon.value.set(0, 4 * k / h); gec(yayM, kat.isi1); }
    const u = sonM.uniforms; u.map.value = kat.ana.texture; u.ao.value = kat.ao.texture; u.isi.value = kat.isi1.texture; u.px.value.set(2 / w, 2 / h); u.aoGuc.value = duzey > 1 && cam.isPerspectiveCamera ? s.userData.kose ?? .72 : 0; u.zaman.value = performance.now() % 1000 / 1000; u.der.value = kat.ana.depthTexture; u.yak.value = cam.near; u.uz.value = cam.far; u.cizgi.value = cam.isPerspectiveCamera ? s.userData.cizgi ?? .92 : 0; u.esik.value = s.userData.esik ?? 1; // uzaktan bakan kamerada derinlik farkı küçülür, eşik de küçülmeli
    { const k = (s.userData.kalin ?? 1.15) * r.getPixelRatio(); u.cp.value.set(k / w, k / h); } gec(sonM, null);
    r.info.autoReset = bilgi; r.shadowMap.autoUpdate = golge; r.info.render.calls = calls; r.info.render.triangles = triangles;
  };
  // Sahneyi çizmeden önce ekran kartı programlarını arkada derletir: ilk karede ekran donmaz. Ayarlar r.render ile aynı olmalı, yoksa başka program derlenir
  const isit = async (s, cam) => {
    golgeSil(s); r.ortamVer(s);
    r.getDrawingBufferSize(boy); if (duzey && (!kat || boy.x !== w || boy.y !== h)) { w = boy.x; h = boy.y; kur(); } const e = r.getRenderTarget(), L = []; r.setRenderTarget(duzey ? kat.ana : null); L.push(r.compileAsync(s, cam));
    if (duzey) for (const [m, n] of [[aoM, kat.ao], [parlakM, kat.isi1], [yayM, kat.isi2], [sonM, null]]) { levha.material = m; r.setRenderTarget(n); L.push(r.compileAsync(ger, kam)); } r.setRenderTarget(e); await Promise.all(L); s.userData.isindi ||= "bitti";
  };
  return { isit, kapi(v) { kapida = v; }, isiniyor: () => suren > 0, golgeKapat() { golgesiz = true; r.shadowMap.enabled = false; }, duzey: () => duzey, dus() { duzey = Math.max(0, duzey - 1); if (!duzey) sil(); return duzey; }, ayar: sonM.uniforms, koy(n) { duzey = n; if (!n) sil(); } };
}
