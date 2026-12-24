import test from "node:test"; import assert from "node:assert/strict"; import { depoKur, KAYIT, YEDEK } from "../depo.js"; const { equal: es, ok } = assert;
const yer = (d = {}) => ({ d, getItem: k => d[k] ?? null, setItem: (k, v) => { d[k] = v; } });
test("baştan başlayınca eski kayıt yedekte durur ve geri alınır", () => { const y = yer({ [KAYIT]: "11. gün" }), k = depoKur(y); k.yedekle(); k.koy(KAYIT, "1. gün"); es(y.d[YEDEK], "11. gün"); ok(k.yedegeDon()); es(y.d[KAYIT], "11. gün"); es(y.d[YEDEK], "1. gün"); });
test("okunamayan kayıt ezilmeden yedeklenir", () => { const y = yer({ [KAYIT]: "bozuk" }), k = depoKur(y); k.ac(() => ({ s: null })); es(y.d[YEDEK], "bozuk"); });
test("okunan kayıt yedeğe dokunmaz", () => { const y = yer({ [KAYIT]: "a", [YEDEK]: "b" }), k = depoKur(y); k.ac(x => ({ s: x })); es(y.d[YEDEK], "b"); });
test("yedek yoksa bir şey olmaz, sunum kipinde hiç yazılmaz", () => { const y = yer({ [KAYIT]: "a" }); ok(!depoKur(y).yedegeDon()); depoKur(y, true).yedekle(); es(y.d[YEDEK], undefined); });
