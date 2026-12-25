import test from "node:test"; import assert from "node:assert/strict"; import { depoKur, KAYIT, YEDEK } from "../depo.js"; const { equal: es, ok } = assert;
const yer = (d = {}) => ({ d, getItem: k => d[k] ?? null, setItem: (k, v) => { d[k] = v; } });
test("baştan başlayınca eski kayıt yedekte durur ve geri alınır", () => { const y = yer({ [KAYIT]: "11. gün" }), k = depoKur(y); k.yedekle(); k.koy(KAYIT, "1. gün"); es(y.d[YEDEK], "11. gün"); ok(k.yedegeDon()); es(y.d[KAYIT], "11. gün"); es(y.d[YEDEK], "1. gün"); });
test("okunamayan kayıt ezilmeden yedeklenir", () => { const y = yer({ [KAYIT]: "bozuk" }), k = depoKur(y); k.ac(() => ({ s: null })); es(y.d[YEDEK], "bozuk"); });
test("okunan kayıt yedeğe dokunmaz", () => { const y = yer({ [KAYIT]: "a", [YEDEK]: "b" }), k = depoKur(y); k.ac(x => ({ s: x })); es(y.d[YEDEK], "b"); });
test("yedek yoksa bir şey olmaz, sunum kipinde hiç yazılmaz", () => { const y = yer({ [KAYIT]: "a" }); ok(!depoKur(y).yedegeDon()); depoKur(y, true).yedekle(); es(y.d[YEDEK], undefined); });
test("iki sekme: başkasının yazdığı yeni kaydın üstüne eski hâl yazılmaz", () => {
  const y = yer({ [KAYIT]: "4. gün" }), a = depoKur(y), b = depoKur(y); a.ac(x => ({ s: x })); b.ac(x => ({ s: x })); ok(b.koy(KAYIT, "5. gün")); ok(a.degisti()); ok(!b.degisti());
  ok(!a.koy(KAYIT, "4. gün, eski")); es(y.d[KAYIT], "5. gün"); es(a.al(KAYIT), "5. gün"); ok(!a.degisti()); ok(a.koy(KAYIT, "6. gün")); es(y.d[KAYIT], "6. gün"); ok(b.degisti());
});
test("tek sekmede kayıt hep yazılır; depo silinirse ya da doluysa oyun bilir", () => {
  const y = yer(), k = depoKur(y); k.ac(() => ({ s: null })); for (const v of ["1", "2", "3"]) ok(k.koy(KAYIT, v)); delete y.d[KAYIT]; ok(!k.degisti()); ok(k.koy(KAYIT, "4"));
  y.setItem = () => { throw new Error("dolu"); }; ok(!k.koy(KAYIT, "5")); ok(!k.degisti());
});
test("asıl kayıt okunamıyorsa sağlam yedekten açılır, bozuk metin yedeği ezmez", () => {
  const y = yer({ [KAYIT]: "{bozuk", [YEDEK]: "4. gün" }), z = depoKur(y).ac(x => ({ s: x === "4. gün" ? x : null })); es(z.s, "4. gün"); es(y.d[YEDEK], "4. gün"); es(y.d[KAYIT + "-bozuk"], "{bozuk");
});
test("yedekten açılan kayıt asıl yerine de yazılır: hemen baştan başlanırsa yedek bozuk metinle ezilmez", () => {
  const y = yer({ [KAYIT]: "{bozuk", [YEDEK]: "10. gün" }), k = depoKur(y); k.ac(x => ({ s: x === "10. gün" ? x : null })); k.yedekle(); es(y.d[YEDEK], "10. gün"); es(y.d[KAYIT], "10. gün"); es(y.d[KAYIT + "-bozuk"], "{bozuk");
});
test("eski kayda dönerken yer yetmezse iki kayda da dokunulmaz", () => {
  const y = yer({ [KAYIT]: "1. gün", [YEDEK]: "15. gün" }), yaz = y.setItem; y.setItem = function (k, v) { if (k === KAYIT) throw new Error("dolu"); return yaz.call(this, k, v); }; ok(!depoKur(y).yedegeDon()); es(y.d[YEDEK], "15. gün"); es(y.d[KAYIT], "1. gün");
});
