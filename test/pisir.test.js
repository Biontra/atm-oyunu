// Pişirme: uzaktaki insan tek parçaya iner ama yüzünün allığını ve gözünü kaybetmez
import "./three-yolu.js"; import test from "node:test"; import { strictEqual as es, ok } from "node:assert";
const T = await import("three"), { pisirHepsi } = await import("../pisir.js"), { insan } = await import("../insan.js");
const bel = {}, M = (c, o) => o ? new T.MeshStandardMaterial({ color: c, ...o }) : bel[c] ??= new T.MeshStandardMaterial({ color: c });
test("insan pişince göz ayrı parça kalmaz; gözün akı, irisi, bebeği ve yanağın allığı renklerde durur", () => {
  const g = pisirHepsi(insan(M, { ten: "#e8b795", ust: "#8a2222", pan: "#222244", sac: "#333333", stil: "kisa", goz: "#2255cc" })); es(g.children.length, 1);
  const C = g.children[0].geometry.attributes.color, var_ = f => { for (let i = 0; i < C.count; i++) if (f(C.getX(i), C.getY(i), C.getZ(i))) return true; return false; }, ten = new T.Color("#e8b795");
  ok(var_((r, y, b) => r > .85 && y > .85 && b > .75), "göz akı"); ok(var_((r, y, b) => b > .4 && r < .1), "iris"); ok(var_((r, y, b) => r < .01 && y < .01 && b < .01), "göz bebeği"); ok(var_((r, y) => Math.abs(r - ten.r) < .08 && y < ten.g * .9 && y > ten.g * .6), "allık");
});
