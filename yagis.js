// Akşam haritasının üstüne inen yağmur, kar ve sis: ekranı kaplayan tek levha, dokusuz. Gişedeki hava haritada da sürer
import * as T from "three";
const F = `precision highp float; varying vec2 v; uniform float t, kip, guc, oran;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float yag(vec2 u, float n, float hiz, float s){ u.x += u.y * .13; vec2 k = vec2(floor(u.x * n), 0.); float a = h(k + s), y = u.y * 3.4 + t * hiz * (.8 + .4 * a) + a * 9.; k.y = floor(y); float b = h(k + s * 1.7), x = fract(u.x * n) - .2 - .6 * b, f = fract(y); return step(.52, b) * smoothstep(.045, .012, abs(x)) * smoothstep(.0, .3, f) * smoothstep(.34, .3, f); }
float kar(vec2 u, float n, float hiz, float s){ u.y += t * hiz; u.x += sin(t * .6 + u.y * 3. + s) * .03; vec2 k = floor(u * n), f = fract(u * n) - .5; float a = h(k + s); vec2 c = vec2(a - .5, h(k + s + 7.) - .5) * .6; return step(.45, a) * smoothstep(.17, .04, length(f - c)); }
void main(){ vec2 u = vec2(v.x * oran, v.y); float a = 0.; vec3 r = vec3(1.);
  if (kip < 1.5) { a = yag(u, 15., 3.6, 1.) * .5 + yag(u, 24., 3., 5.) * .42 + yag(u, 38., 2.4, 9.) * .3; gl_FragColor = vec4(mix(vec3(.07, .13, .22), vec3(.86, .94, 1.), clamp(a * 3., 0., 1.)), max(min(a, .7), .27) * guc); return; }
  if (kip < 2.5) { a = kar(u, 9., .16, 1.) * .9 + kar(u, 15., .11, 4.) * .7 + kar(u, 24., .07, 9.) * .5; gl_FragColor = vec4(1., 1., 1., clamp(a + .1, 0., .95) * guc); return; }
  a = .24 + .16 * sin(u.x * 3. + t * .12 + sin(u.y * 4. - t * .08) * 1.4) * cos(u.y * 5. + t * .05); gl_FragColor = vec4(.86, .89, .92, a * guc); }`, KIP = { yagmur: 1, kar: 2, sis: 3 };
export function yagisKur() {
  const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: F, uniforms: { t: { value: 0 }, kip: { value: 0 }, guc: { value: 1 }, oran: { value: .5 } }, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })), q = m.material.uniforms;
  m.frustumCulled = false; m.renderOrder = 900; m.visible = false; m.name = "yagis";
  return { m, guncelle(dt, hava, oran) { const k = KIP[hava?.ad] ?? 0; m.visible = k > 0; if (!k) return; q.kip.value = k; q.guc.value = hava.guc ?? 1; q.oran.value = oran; q.t.value = (q.t.value + dt) % 600; } };
}
