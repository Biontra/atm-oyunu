// MCP sunucusu (stdio, satır başına bir JSON-RPC mesajı). Bağımlılık yok. Ajanın dünyası bu üç araçtan ibaret.
import { appendFileSync, readFileSync } from "node:fs"; import { createInterface } from "node:readline"; import { fileURLToPath } from "node:url";
import { TANIM, aracKur } from "./araclar.js";
const yer = u => fileURLToPath(new URL(u, import.meta.url)), arac = aracKur({ E: JSON.parse(readFileSync(yer("../ekonomi.json"))), klasor: process.env.AJAN_KLASOR ?? yer("./oneriler/") });
const yaz = x => process.stdout.write(JSON.stringify({ jsonrpc: "2.0", ...x }) + "\n"), kayit = x => process.env.AJAN_KAYIT && appendFileSync(process.env.AJAN_KAYIT, JSON.stringify(x) + "\n");
createInterface({ input: process.stdin }).on("line", satir => {
  let m; try { m = JSON.parse(satir); } catch { return yaz({ id: null, error: { code: -32700, message: "JSON okunamadı" } }); }
  if (m.id === undefined) return;
  if (m.method === "initialize") return yaz({ id: m.id, result: { protocolVersion: m.params?.protocolVersion ?? "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "denge", version: "1.0.0" } } });
  if (m.method === "ping") return yaz({ id: m.id, result: {} });
  if (m.method === "tools/list") return yaz({ id: m.id, result: { tools: TANIM } });
  if (m.method !== "tools/call") return yaz({ id: m.id, error: { code: -32601, message: "Bilinmeyen istek: " + m.method } });
  const { name, arguments: girdi } = m.params ?? {}, t0 = Date.now(); let metin, hata = false; try { metin = arac.cagir(name, girdi ?? {}); } catch (e) { metin = "HATA: " + e.message; hata = true; }
  kayit({ arac: name, girdi, hata, ms: Date.now() - t0, cikti: metin }); yaz({ id: m.id, result: { content: [{ type: "text", text: metin }], isError: hata } });
});
