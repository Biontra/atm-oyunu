// Rüya: adam uyurken ertesi günden bir işaret görür. Tahmin değil, günü kuran kod bir kopyada çalıştırılır. Çizimi ruya.js'te
import { sabahGec, hava } from "./kurallar.js"; import { SIRA, yarinki } from "./surpriz-kural.js";
export const RUYALAR = ["mufettis", ...SIRA, "maas", "cocuk", "yagmur", "kar"], ARA = 2; // art arda iki gece rüya olmaz, müfettiş hariç
export function ruya(E, s) {
  const y = structuredClone(s); if (!sabahGec(E, y).length) return ""; const g = y.genelge; if (g.mufettis) return "mufettis";
  if (s.ruyaGun && s.gun - s.ruyaGun < ARA) return ""; const ol = yarinki(y.surpriz, y.gun); if (ol) return ol;
  if (g.maas) return "maas"; if (g.cocuk) return "cocuk"; const h = hava(y).ad; return h !== hava(s).ad && (h === "yagmur" || h === "kar") ? h : "";
}
// Uyurken çağrılır: görülen rüya ertesi gün boyunca hatırlanır
export function ruyaGor(E, s) { s.ruya = ruya(E, s); if (s.ruya) s.ruyaGun = s.gun; return s.ruya; }
