// قياس سرعة فتح روق أول مرة على نت جوال (تأخير ١٥٠ms لكل طلب + ضغط gzip + ٣٠٠ ك.بايت/ث)، وتأكد إن ما فيه ملف ينحمّل مرتين:
//   node ops/test/perf.mjs            (يشغّل سيرفره لحاله)
//   FONT_MS=3000 node ops/test/perf.mjs   (خطوط قوقل بطيئة)
// وبالآخر يجرّب sw.js: ثاني فتحة الملفات والصور تجي من المحفوظ، والنسخ القديمة تنمسح.
import { createRequire } from "module";
import { readFileSync, existsSync, statSync } from "fs";
import { fileURLToPath } from "url";
import http from "http"; import zlib from "zlib"; import path from "path";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { ({ chromium } = createRequire(process.execPath.replace(/bin\/node$/, "lib/node_modules/"))("playwright")); }
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = process.env.RAWQ_ROOT || path.join(HERE, "../..");
const MOCK = readFileSync(path.join(HERE, "fbmock.js"), "utf8");
const LAT = 150, KBPS = 300, FONT_MS = +(process.env.FONT_MS || 400);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const T = { html: "text/html; charset=utf-8", js: "text/javascript", webp: "image/webp", png: "image/png", ttf: "font/ttf", json: "application/json" };
let pipe = Promise.resolve(); // الخط مشترك بين الطلبات
const srv = http.createServer(async (q, s) => {
  const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0]).replace(/\/$/, "/index.html"));
  if (!existsSync(p) || !statSync(p).isFile()) { s.writeHead(404); return s.end(); }
  const ext = path.extname(p).slice(1); let b = readFileSync(p); const h = { "content-type": T[ext] || "application/octet-stream", "cache-control": "max-age=600" };
  if (/html|js|json/.test(ext)) { b = zlib.gzipSync(b); h["content-encoding"] = "gzip"; }
  await sleep(LAT); pipe = pipe.then(() => sleep(b.length / KBPS)); await pipe;
  s.writeHead(200, h); s.end(b);
}).listen(0);
await new Promise(r => srv.once("listening", r));
const BASE = `http://127.0.0.1:${srv.address().port}/`;
const browser = await chromium.launch();
const errors = [];
async function open(ctx, n) {
  const page = await ctx.newPage(), reqs = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("response", r => { if (r.url().startsWith(BASE)) reqs.push({ u: r.url().slice(BASE.length), sw: r.fromServiceWorker() }); });
  await page.goto(BASE, { waitUntil: "commit" });
  await page.waitForSelector("[data-go], .h-games, #pubBtn", { timeout: 60000 });
  const home = await page.evaluate(() => Math.round(performance.now()));
  await sleep(1500);
  const fcp = await page.evaluate(() => Math.round(performance.getEntriesByName("first-contentful-paint")[0]?.startTime || 0));
  const c = {}; reqs.forEach(r => { const k = r.u.split("?")[0]; (c[k] ||= new Set()).add(r.u); });
  const dup = Object.entries(c).filter(([, s]) => s.size > 1).map(([k]) => k);
  console.log(`${n}: أول ما يطلع شي ${fcp}ms · الرئيسية جاهزة ${home}ms · طلبات ${reqs.length} · من المحفوظ ${reqs.filter(r => r.sw).length}${dup.length ? " · ❌ ينحمّل مرتين: " + dup.join("، ") : ""}`);
  if (dup.length) errors.push("ملفات تنحمّل مرتين: " + dup.join("، "));
  return page;
}
async function mk(sw) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: sw ? "allow" : "block" });
  await ctx.addInitScript(() => { window.__MOCK_SEED = { "users/u": { username: "tester", xp: 1200, stats: {}, owned: [], streak: 3 }, "usernames/tester": { uid: "u" } }; window.__MOCK_USER = { uid: "u" }; try { localStorage.setItem("rawq:terms", "1"); } catch (e) {} });
  await ctx.route(u => !u.href.startsWith(BASE), async r => {
    const u = r.request().url(), h = { status: 200, contentType: "text/javascript", headers: { "access-control-allow-origin": "*" } };
    if (u.includes("fonts.googleapis")) { await sleep(FONT_MS); return r.fulfill({ status: 200, contentType: "text/css", body: "" }).catch(() => {}); }
    await sleep(LAT);
    if (u.includes("__fbmock")) return r.fulfill({ ...h, body: MOCK });
    if (/firebasejs/.test(u)) return r.fulfill({ ...h, body: 'export * from "https://www.gstatic.com/__fbmock.js";' });
    return r.abort();
  });
  return ctx;
}
for (let i = 1; i <= 3; i++) { const c = await mk(false); await open(c, "فتحة جديدة " + i); await c.close(); }
const c = await mk(true); const p = await open(c, "مع sw (أول مرة)");
await p.evaluate(async () => { await navigator.serviceWorker.ready; const k = await caches.open("rawq-static-1"); await k.put("./app.js?v=1", new Response("old")); await k.put("./app.js?v=2", new Response("old")); });
await p.close(); await (await open(c, "مع sw (ثاني مرة)")).close();
const p3 = await open(c, "مع sw (ثالث مرة)");
const keys = await p3.evaluate(async () => (await (await caches.open("rawq-static-1")).keys()).map(r => r.url.replace(location.origin + "/", "")));
console.log("المحفوظ:", keys.length, "ملف · app.js:", keys.filter(k => k.startsWith("app.js")).join("، "));
if (keys.filter(k => k.startsWith("app.js")).length !== 1) errors.push("نسخ app.js القديمة ما انمسحت");
if (!keys.some(k => k.startsWith("img/gi/"))) errors.push("صور الألعاب ما انحفظت");
console.log(errors.length ? "❌ أخطاء:\n" + [...new Set(errors)].join("\n") : "✅ بدون أخطاء");
await browser.close(); srv.close();
