// Testlerde "three" adlarını tarayıcıdaki gibi lib klasörüne bağlar, tuvali çizmeyen bir taklitle değiştirir
import { registerHooks } from "node:module";
const YOL = { "three": "three.min.js", "three/addons/geometries/RoundedBoxGeometry.js": "RoundedBoxGeometry.js" };
registerHooks({ resolve: (ad, x, sonra) => YOL[ad] ? { url: new URL("../lib/" + YOL[ad], import.meta.url).href, shortCircuit: true } : sonra(ad, x) });
const kalem = new Proxy({}, { get: (h, k) => k in h ? h[k] : k === "measureText" ? () => ({ width: 20 }) : k === "getImageData" ? (x, y, w, b) => ({ data: new Uint8ClampedArray(w * b * 4) }) : () => new Proxy({}, { get: () => () => {} }), set: (h, k, v) => (h[k] = v, true) });
globalThis.document ??= { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => kalem }) };
