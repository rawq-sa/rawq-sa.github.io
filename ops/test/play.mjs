// تجربة روق محلياً بمحاكي Firebase (بدون نت):
//   cd <repo> && python3 -m http.server 8777 &  ثم  node ops/test/play.mjs [سيناريو] [مجلد الصور]
// (سرعة الفتح والتحميل المكرر وsw.js لها ملف لحالها: node ops/test/perf.mjs)
// السيناريو: smoke (الرئيسية بس) أو daily (كلمة اليوم) أو qad (قضية: آخر قضية انضافت مع ٣ لاعبين وهميين، القصة والشخصية والأدلة الثلاثة) أو tf (زر «فكرة» في صح ولا خطأ) أو most (مين الأكثر: بعد القديمة تطلع الجديدة كلها بدون تكرار) أو who (مين قالها: نفس الفكرة) أو five (خمسة بعشر: نفس الفكرة) أو dom2 / dom4 (ضومنة ضد بوتات لين تخلص اللعبة) أو rank (تبويب الضومنة في بطولة الأسبوع)
import { createRequire } from "module";
import { readFileSync, mkdirSync } from "fs";
import { fileURLToPath } from "url";
import path from "path";

const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { ({ chromium } = createRequire(process.execPath.replace(/bin\/node$/, "lib/node_modules/"))("playwright")); }
const HERE = path.dirname(fileURLToPath(import.meta.url));
const MOCK = readFileSync(path.join(HERE, "fbmock.js"), "utf8");
const BASE = process.env.RAWQ_URL || "http://127.0.0.1:8777/";
const [, , SC = "smoke", OUT = "/tmp/rawq-shots"] = process.argv;
mkdirSync(OUT, { recursive: true });

const UID = "u_tester";
const SEED = { ["users/" + UID]: { username: "tester", xp: 1200, stats: {}, owned: [], streak: 3, createdAt: null }, ["usernames/tester"]: { uid: UID } };
// rank: نقاط ضومنة هالأسبوع عشان نشوف تبويب الضومنة في البطولة
if (SC === "rank") { const d = new Date(Date.now() + 3 * 3600e3); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); SEED["users/" + UID].stats = { wk: { k: d.toISOString().slice(0, 10), bal: 0, jak: 0, dom: 3 } }; }

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: +(process.env.RAWQ_VW || 390), height: +(process.env.RAWQ_VH || 844) }, deviceScaleFactor: 1, serviceWorkers: "block", locale: "ar-SA" });
await ctx.addInitScript(([seed, uid]) => {
  window.__MOCK_SEED = seed; window.__MOCK_USER = { uid };
  try { localStorage.setItem("rawq:terms", "1"); } catch (e) {}
}, [SEED, UID]);
await ctx.route("**/*", route => {
  const u = route.request().url();
  if (u.startsWith(BASE)) return route.continue();
  if (u.includes("/__fbmock.js")) return route.fulfill({ status: 200, contentType: "text/javascript", headers: { "access-control-allow-origin": "*" }, body: MOCK });
  if (/gstatic\.com\/firebasejs\/.*\.js/.test(u)) return route.fulfill({ status: 200, contentType: "text/javascript", headers: { "access-control-allow-origin": "*" }, body: 'export * from "https://www.gstatic.com/__fbmock.js";' });
  return route.abort();
});
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", e => errors.push("pageerror: " + e.message));
page.on("console", m => { if (m.type() === "error" && !m.text().startsWith("Failed to load resource")) errors.push("console: " + m.text()); });
const shot = async n => { await page.screenshot({ path: path.join(OUT, n + ".png") }); console.log("📸", n); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
// نسكّر أي نافذة منبثقة (السلسلة، العروض…) عشان ما تغطي اللعبة
const unsheet = () => page.evaluate(() => document.querySelectorAll(".sheet-bg").forEach(e => e.remove()));

await page.goto(BASE, { waitUntil: "domcontentloaded" });
await sleep(2500);
await shot("01-home");

if (SC === "imp") {
  // الدخيل بالجوال الواحد، فئة «عشوائي»، ٢٥ جولة: ما تتكرر كلمة
  await page.evaluate(() => { localStorage.setItem("jalsa:cat", JSON.stringify("عشوائي")); window.__rawqTest.go("l-imp"); });
  await sleep(600); await unsheet(); await shot("02-imp");
  const words = [];
  for (let r = 0; r < 25; r++) {
    await page.evaluate(() => window.__rawqTest.go("l-imp")); await sleep(150); await unsheet();
    await page.click("#go"); await sleep(150);
    let w = null;
    while (await page.$("#pc")) { await page.click("#pc"); await sleep(80); const t = await page.$eval(".card .big", e => e.textContent); const cls = await page.$eval(".card", e => e.className); if (cls.includes("word")) w = t; await page.click("#nx"); await sleep(80); }
    words.push(w);
  }
  await shot("03-play");
  const dup = words.filter((w, i) => words.indexOf(w) !== i);
  console.log("كلمات:", words.join("، "));
  if (dup.length) errors.push("كلمات تكررت: " + dup.join("، "));
} else if (SC === "rank") {
  // بطولة الأسبوع: الضومنة لها تبويب، وسطر الرئيسية يقول ترتيبك فيها
  const line = await page.$eval("#rankBtn", e => e.textContent).catch(() => "");
  console.log("سطر الرئيسية:", line);
  if (!line.includes("الضومنة")) errors.push("سطر البطولة ما فيه الضومنة: " + line);
  await page.evaluate(() => window.__rawqTest.go("rank")); await sleep(500); await unsheet();
  await page.click('[data-rg="dom"]'); await sleep(400); await shot("02-rank-dom");
  const pod = await page.$eval(".rk-pod", e => e.textContent).catch(() => "");
  console.log("المنصة:", pod);
  if (!pod.includes("أنت") || !pod.includes("٣")) errors.push("الضومنة ما طلعت في الترتيب");
} else if (SC === "daily") {
  // كلمة اليوم: نحسب كلمة اليوم بنفس طريقة التطبيق ونكتبها بالكيبورد، لازم يطلع «فزت»
  const { DAILY } = await import(path.join(HERE, "../../content.js"));
  let a = 1234567; const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const sh = o => { for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const B = Math.min(152, DAILY.length), ord = sh(Array.from({ length: B }, (_, i) => i)).concat(sh(Array.from({ length: DAILY.length - B }, (_, i) => B + i)));
  const dk = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10), n = Math.floor((Date.parse(dk) - Date.parse("2026-11-11")) / 864e5) + 1;
  const ans = DAILY[ord[(n - 1) % DAILY.length]], A = ans.replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
  console.log("كلمة اليوم #" + n + ":", ans, "· الكلمات:", DAILY.length);
  await page.evaluate(() => window.__rawqTest.go("daily")); await sleep(600); await unsheet();
  for (const c of [...A, "⏎"]) { await page.click(`[data-dk="${c}"]`); await sleep(120); }
  await sleep(1500); await unsheet(); await shot("02-daily");
  const won = await page.$(".dend"); const txt = won ? await page.$eval(".dans", e => e.textContent) : "";
  if (!won || txt !== ans) errors.push("كلمة اليوم ما انحلت: " + txt);
} else if (SC === "qad") {
  // قضية: نجبر آخر قضية في القائمة (نعلّم الباقي «انلعب»)، ونضيف ٣ لاعبين وهميين بالمحاكي، ونمشي القصة والأدلة لين التصويت
  const { QCASES } = await import(path.join(HERE, "../../qadiya.js"));
  const last = QCASES[QCASES.length - 1];
  await page.evaluate(ids => localStorage.setItem("jalsa:seen:qad", JSON.stringify(ids)), QCASES.slice(0, -1).map(c => c.id));
  await page.evaluate(() => window.__rawqTest?.createRoom("qad")); await sleep(1200); await unsheet();
  await page.evaluate(async () => {
    const m = await import("https://www.gstatic.com/__fbmock.js");
    const p = [...globalThis.__FBM.docs.keys()].find(k => /^rooms\/[^/]+$/.test(k));
    for (const [i, n] of ["سعود", "نورة", "فهد"].entries()) await m.updateDoc(m.doc({ type: "db" }, p), { ["players.fake" + i]: { name: n, at: Date.now() } });
  });
  await sleep(800); await unsheet(); await shot("02-lobby");
  await page.click("#start"); await sleep(1500); await unsheet();
  const t = await page.$eval(".qcase .big", e => e.textContent).catch(() => "");
  console.log("القضية:", t);
  if (t !== last.title) errors.push("ما طلعت القضية الجديدة: " + t);
  await page.click("#secretCard").catch(() => errors.push("ما فيه بطاقة شخصية")); await sleep(400); await shot("03-story");
  await page.click("#next"); await sleep(800);
  for (let k = 1; k < 3; k++) { await unsheet(); await page.click("#nextClue"); await sleep(700); }
  await unsheet(); await shot("04-clues");
  const clues = await page.$$eval(".qclue", es => es.map(e => e.textContent.trim()));
  console.log("الأدلة:\n" + clues.join("\n"));
  if (clues.length !== 3 || clues.some(c => /\{\d\}|undefined/.test(c))) errors.push("الأدلة فيها مشكلة");
} else if (SC === "tf") {
  // صح ولا خطأ: زر «💡 ما جاتك فكرة؟» يطلع موضوع (أونلاين بغرفة مع لاعب وهمي، وبالجوال الواحد)
  const { TFIDEA } = await import(path.join(HERE, "../../content.js"));
  await page.evaluate(() => window.__rawqTest?.createRoom("tf")); await sleep(1200); await unsheet();
  await page.evaluate(async () => {
    const m = await import("https://www.gstatic.com/__fbmock.js");
    const p = [...globalThis.__FBM.docs.keys()].find(k => /^rooms\/[^/]+$/.test(k));
    await m.updateDoc(m.doc({ type: "db" }, p), { "players.fake0": { name: "سعود", at: Date.now() } });
  });
  await sleep(800); await unsheet();
  await page.click("#start"); await sleep(1200); await unsheet();
  for (let k = 0; k < 3 && !(await page.$("#tIdea")); k++) { const sk = await page.$("#tSkip"); if (!sk) break; await sk.click(); await sleep(300); await sk.click().catch(() => {}); await page.click("#tSkip").catch(() => {}); await sleep(1000); await unsheet(); }
  if (!(await page.$("#tIdea"))) errors.push("ما طلع زر الفكرة أونلاين");
  else {
    await page.click("#tIdea"); await sleep(300);
    const a = await page.$eval("#tIdeaT b", e => e.textContent);
    await page.fill("#tIn", "مرة نمت بالمطار"); await page.click("#tIdea"); await sleep(300);
    const b = await page.$eval("#tIdeaT b", e => e.textContent), keep = await page.$eval("#tIn", e => e.value);
    console.log("أونلاين:", a, "←", b);
    if (!TFIDEA.includes(a) || !TFIDEA.includes(b) || a === b) errors.push("الفكرة أونلاين غلط");
    if (keep !== "مرة نمت بالمطار") errors.push("الفكرة مسحت الكتابة");
    await unsheet(); await shot("02-tf-online");
  }
  await page.evaluate(() => { localStorage.setItem("jalsa:lplayers", JSON.stringify(["باسل", "سعود", "نورة"])); window.__rawqTest.go("l-tf"); }); await sleep(600); await unsheet();
  if (!(await page.$("#lIdea"))) errors.push("ما طلع زر الفكرة بالجوال الواحد");
  else {
    // طلع موضوعين أونلاين، فالباقي (٤٨) لازم يطلع كله بدون تكرار
    const seen = [], N = TFIDEA.length - 2;
    for (let k = 0; k < N; k++) { await page.click("#lIdea"); await sleep(40); seen.push(await page.$eval("#lIdeaT b", e => e.textContent)); }
    console.log("بالجوال الواحد:", N, "ضغطة =", new Set(seen).size, "موضوع مختلف");
    if (new Set(seen).size < N) errors.push("المواضيع تكررت قبل ما تخلص");
    await unsheet(); await shot("03-tf-local");
  }
} else if (SC === "most") {
  // مين الأكثر بالجوال الواحد: نعلّم القديمة «انلعبت» (أول ٢٦٣) ونضغط «سؤال ثاني» لين تخلص الجديدة، لازم تطلع كلها بدون تكرار
  const { MOST } = await import(path.join(HERE, "../../content.js"));
  const OLD = 263, NEW = MOST.slice(OLD);
  await page.evaluate(ids => { localStorage.setItem("jalsa:seen:most", JSON.stringify(ids)); localStorage.setItem("jalsa:lplayers", JSON.stringify(["باسل", "سعود", "نورة"])); }, MOST.slice(0, OLD));
  await page.evaluate(() => window.__rawqTest.go("l-most")); await sleep(600); await unsheet(); await shot("02-most");
  const got = [];
  for (let k = 0; k < NEW.length; k++) { const t = await page.$eval(".card.prompt .mid", e => e.textContent); got.push(t.replace(/؟$/, "")); await page.click("#nx"); await sleep(40); }
  console.log("الجديدة:", NEW.length, "· طلع:", new Set(got).size, "مختلف · مثال:", got.slice(0, 3).join(" | "));
  if (new Set(got).size !== NEW.length || got.some(x => !NEW.includes(x))) errors.push("مين الأكثر: الجديدة ما طلعت صح");
  await unsheet(); await shot("03-most");
} else if (SC === "five") {
  // خمسة بعشر بالجوال الواحد: نعلّم القديمة «انلعبت» (أول ٢٦٤) ونضغط «فئة ثانية» لين تخلص الجديدة، لازم تطلع كلها بدون تكرار
  const { FIVE } = await import(path.join(HERE, "../../content.js"));
  const OLD = 264, NEW = FIVE.slice(OLD);
  await page.evaluate(ids => { localStorage.setItem("jalsa:seen:five", JSON.stringify(ids)); localStorage.setItem("jalsa:lplayers", JSON.stringify(["باسل", "سعود", "نورة"])); }, FIVE.slice(0, OLD));
  await page.evaluate(() => window.__rawqTest.go("l-five")); await sleep(600); await unsheet(); await shot("02-five");
  const got = [];
  for (let k = 0; k < NEW.length; k++) { got.push(await page.$eval(".card.prompt .mid", e => e.textContent)); await page.click("#sk"); await sleep(40); }
  console.log("الجديدة:", NEW.length, "· طلع:", new Set(got).size, "مختلف · مثال:", got.slice(0, 3).join(" | "));
  if (new Set(got).size !== NEW.length || got.some(x => !NEW.includes(x))) errors.push("خمسة بعشر: الجديدة ما طلعت صح");
  await page.click("#go"); await sleep(10600); await unsheet(); await shot("03-five");
} else if (SC === "who") {
  // مين قالها بالجوال الواحد: نعلّم القديمة «انلعبت» (أول ١٣٢) ونضغط «سؤال ثاني» لين تخلص الجديدة، لازم تطلع كلها بدون تكرار
  const { WHO } = await import(path.join(HERE, "../../content.js"));
  const OLD = 132, NEW = WHO.slice(OLD);
  await page.evaluate(ids => { localStorage.setItem("jalsa:seen:who", JSON.stringify(ids)); localStorage.setItem("jalsa:lplayers", JSON.stringify(["باسل", "سعود", "نورة"])); }, WHO.slice(0, OLD));
  await page.evaluate(() => window.__rawqTest.go("l-who")); await sleep(600); await unsheet(); await shot("02-who");
  for (let k = 0; k < NEW.length - 1; k++) { await page.click("#nq"); await sleep(30); }
  const seen = await page.evaluate(() => JSON.parse(localStorage.getItem("jalsa:seen:who") || "[]"));
  const got = seen.slice(OLD);
  console.log("الجديدة:", NEW.length, "· طلع:", new Set(got).size, "مختلف · مثال:", got.slice(0, 3).join(" | "));
  if (new Set(got).size !== NEW.length || got.some(x => !NEW.includes(x))) errors.push("مين قالها: الجديدة ما طلعت صح");
  await page.click("#pc"); await sleep(300); await unsheet(); await shot("03-who");
} else if (SC.startsWith("dom")) {
  const nBots = SC === "dom4" ? 3 : 1;
  await page.evaluate(() => window.__rawqTest?.createRoom("dom"));
  await sleep(1200); await unsheet();
  for (let i = 0; i < nBots; i++) { await page.click("#addBot"); await sleep(400); }
  await shot("02-lobby");
  await unsheet(); await page.click("#start"); await sleep(1500); await unsheet();
  await shot("03-start");
  // نلعب: كل ما يجي دورنا نضغط أول قطعة تتوهج، ولو ما فيه نضغط باس. لين تخلص اللعبة
  let shots = 0, t0 = Date.now(), hands = 0, lastHand = 0;
  while (Date.now() - t0 < +(process.env.RAWQ_MAX || 12 * 60 * 1000)) {
    const ph = await page.evaluate(() => window.__rawqTest?.phase());
    if (ph === "domend") break;
    const st = await page.evaluate(() => window.__rawqTest?.dom());
    if (st && st.hand !== lastHand) { lastHand = st.hand; hands++; }
    if (st?.phase === "res" && shots < 2) { await shot("05-res-" + st.hand); shots++; }
    await unsheet();
    const ok = await page.$(".dhand .dtl.ok");
    if (ok) { await ok.click(); await sleep(150); const hit = await page.$(".dhit"); if (hit) { if (hands < 2) await shot("04-sides"); await hit.click(); } }
    else { const p = await page.$("#dPass"); if (p) await p.click(); }
    if (hands === 1 && st?.L + st?.R === 3) await shot("04-mid");
    await sleep(300);
  }
  await sleep(1200);
  await shot("09-end");
  const st = await page.evaluate(() => window.__rawqTest?.dom());
  console.log("نهاية:", JSON.stringify({ phase: await page.evaluate(() => window.__rawqTest?.phase()), sc: st?.sc, hand: st?.hand, winner: st?.winner }));
}
console.log(errors.length ? "❌ أخطاء:\n" + [...new Set(errors)].join("\n") : "✅ بدون أخطاء");
await browser.close();
