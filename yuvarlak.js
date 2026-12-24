// Köşesi yuvarlak kutu. lib/RoundedBoxGeometry.js ile aynı yüzeyi verir ama ortak köşeleri bir kez yazar: köşe sayısı beşte bire iner, açılış hızlanır.
// Yön ve doku açıları kutunun ölçüsüne bağlı değildir, bölme sayısı başına bir kez hesaplanır.
import { BoxGeometry, BufferAttribute, BufferGeometry, Vector3 } from "three";
const YON = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], X = 0, Y = 1, Z = 2;
const DOKU = [[[Z, Y, 0], [Y, Z, 1]], [[Z, Y, 1], [Y, Z, 1]], [[X, Z, 1], [Z, X, 0]], [[X, Z, 1], [Z, X, 1]], [[X, Y, 1], [Y, X, 1]], [[X, Y, 0], [Y, X, 1]]]; // yüz başına u ve v: [eksen, düşürülen eksen, ters mi]
const kalip = new Map();
function kalipYap(bolme) {
  const n = bolme * 2 + 1, b = new BoxGeometry(1, 1, 1, n, n, n), P = b.attributes.position.array, say = P.length / 3, yuz = say / 6, isaret = new Int8Array(say * 3), normal = new Float32Array(say * 3), oran = new Float32Array(say * 2), arti = new Uint8Array(say * 2), yari = .5 / n, v = new Vector3(), q = new Vector3(), d = new Vector3();
  for (let i = 0; i < say; i++) { v.set(...[0, 1, 2].map(k => { const p = P[i * 3 + k]; isaret[i * 3 + k] = Math.sign(p); return p - Math.sign(p) * yari; })).normalize(); v.toArray(normal, i * 3); const y = Math.floor(i / yuz); d.fromArray(YON[y]);
    DOKU[y].forEach(([e, dus], k) => { q.copy(v).setComponent(dus, 0).normalize(); oran[i * 2 + k] = 1 - q.angleTo(d) / (Math.PI / 4); arti[i * 2 + k] = Math.sign(q.getComponent(e)) === 1 ? 1 : 0; }); }
  return { say, yuz, isaret, normal, oran, arti, index: b.index.array };
}
export class RoundedBoxGeometry extends BufferGeometry {
  constructor(en = 1, boy = 1, der = 1, bolme = 2, r = .1) {
    super(); this.type = "RoundedBoxGeometry"; r = Math.min(en / 2, boy / 2, der / 2, r); this.parameters = { width: en, height: boy, depth: der, segments: bolme, radius: r };
    let k = kalip.get(bolme); if (!k) kalip.set(bolme, k = kalipYap(bolme)); const p = new Float32Array(k.say * 3), u = new Float32Array(k.say * 2), olcu = [en, boy, der], ic = olcu.map(x => x / 2 - r), yay = Math.PI * r / 2, orta = olcu.map(x => Math.max(x - 2 * r, 0)), pay = orta.map(x => .5 * yay / (yay + x)), duz = orta.map(x => x / (yay + x));
    for (let i = 0; i < p.length; i++) p[i] = ic[i % 3] * k.isaret[i] + k.normal[i] * r;
    for (let i = 0; i < k.say; i++) { const D = DOKU[Math.floor(i / k.yuz)]; for (let j = 0; j < 2; j++) { const [e, , ters] = D[j], a = k.oran[i * 2 + j], w = k.arti[i * 2 + j] ? a * pay[e] : duz[e] + pay[e] + pay[e] * (1 - a); u[i * 2 + j] = ters ? 1 - w : w; } }
    this.setAttribute("position", new BufferAttribute(p, 3)); this.setAttribute("normal", new BufferAttribute(k.normal.slice(), 3)); this.setAttribute("uv", new BufferAttribute(u, 2)); this.setIndex(new BufferAttribute(k.index.slice(), 1));
  }
}
