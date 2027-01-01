// تجربة روق محلياً بمحاكي Firebase (بدون نت):
//   cd <repo> && python3 -m http.server 8777 &  ثم  node ops/test/play.mjs [سيناريو] [مجلد الصور]
// (سرعة الفتح والتحميل المكرر وsw.js لها ملف لحالها: node ops/test/perf.mjs)
// السيناريو: smoke (الرئيسية بس) أو rping (توفير قراءات: نبضة الغرفة العامة تركب مع كتابات المضيف وكل ~٦٠ ثانية) أو seen (توفير قراءات: نبضة حسابي ما تتكرر مع كتابة قريبة، ودخول اللاعبين ما يكتب «يلعب الحين») أو hhtop (إنسان حيوان أونلاين: بطل الحروف وأندر الأجوبة بعد كل ٥ حروف ورسالة الواتساب) أو gone (أونلاين: الدخيل أو صاحب الدور يطلع من الغرفة بنص الجولة) أو imtop (الدخيل أونلاين: أدهى دخيل وأقوى محقق ورسالة الواتساب) أو kstar (كمّل الكلمة أونلاين: نجم الجولة والثأر وفوز السهرة ورسالة الواتساب) أو motit (مين الأكثر أونلاين: ألقاب الشلة ورسالة الواتساب) أو galon (ارسم وخمّن أونلاين: معرض السهرة بعد كل لفة وصورته ورسالة الواتساب) أو tflog (صح ولا خطأ أونلاين: أقوى ممثل وكاشف الكذب ورسالة الواتساب) أو whofun (مين قالها أونلاين: تصويت أطرف جواب ورسالة الواتساب) أو ldrop (لاعب يطلع من السهرة بجوال واحد: نقاط الباقين تبقى لهم) أو kstuck (كمّل الكلمة أونلاين: الكلمة اللي محد يعرفها ينكشف لها حرف) أو lkal (كمّل الكلمة بجوال واحد: نجم الجولة والثأر وسلسلة السهرة ورسالة الواتساب، والكلمة اللي محد يعرفها) أو gallery (ارسم وخمّن بجوال واحد: معرض السهرة وصورته ورسالة الواتساب) أو hsame (إنسان حيوان: نفس الجواب بكتابتين ينحسب مكرر) أو liars (صح ولا خطأ بجوال واحد: أقوى ممثل وكاشف الكذب ورسالة الواتساب) أو limp (الدخيل بجوال واحد: التصويت والكشف والنقاط وتخمين الدخيل من ٨ كلمات) أو hscore (إنسان حيوان بجوال واحد: وقّفوا وحساب النقاط) أو lwho (مين قالها بجوال واحد: النقاط وأطرف جواب) أو five10 (خمسة بعشر: عدّاد الإجابات وأسرع خمسة) أو titles (مين أكثر واحد بجوال واحد: ألقاب الشلة ورسالة الواتساب) أو hx (إنسان حيوان: فئات زايدة بلاد وأكلة، أونلاين وبجوال واحد، ولو السيرفر رفض الحقل) أو asia (بطاقة كأس آسيا وفئتها) أو room2 (غرفة ثانية بنفس الجلسة: ارسم وكمّل الكلمة ما يعلّقون لما يخلص الوقت) أو draw (ارسم وخمّن: الحروف تنكشف مع الوقت، و«قريب 🔥»، أونلاين وبجوال واحد) أو year (سنتك في روق: البطاقة والصورة، ويناير ما ينحسب، ومتى تختفي) أو hid (الدخيل ما يدري: كلمتين قريبة) أو late (رابط غرفة والجولة شغّالة: ينتظر ويدخل لحاله) أو daily (كلمة اليوم) أو qad (قضية: آخر قضية انضافت مع ٣ لاعبين وهميين، القصة والشخصية والأدلة الثلاثة) أو mine (الدخيل: «كلمات شلتنا» بالجوال الواحد وأونلاين، وما تطلع بالغرف العامة) أو impq (الدخيل: زر «وش أسأل؟» أونلاين وبالجوال الواحد) أو tf (زر «فكرة» في صح ولا خطأ) أو drawnew (ارسم وخمّن: بعد القديمة تطلع الجديدة كلها بدون تكرار) أو most (مين الأكثر: بعد القديمة تطلع الجديدة كلها بدون تكرار) أو who (مين قالها: نفس الفكرة) أو five (خمسة بعشر: نفس الفكرة) أو dom2 / dom4 (ضومنة ضد بوتات لين تخلص اللعبة) أو chal (تحدي كلمة اليوم بالواتساب: زائر بدون حساب يفتح الرابط ويلعب، وبعدها يسجّل وتنحسب له) أو old (كلمات الأيام اللي فاتت: تنلعب بدون خبرة ولا ترتيب ولا سلسلة) أو rank (تبويب الضومنة في بطولة الأسبوع) أو pubpoll (شاشة الغرف العامة: الحية بس كل ٢٠ ثانية، بدون مستمع، وتوقف بالخلفية) أو gpub («العب مع ناس جدد» من بطاقة اللعبة: يدخل اللي ناقصهم واحد، ولو ما فيه يسوي غرفة عامة) أو solo («العب لحالك ضد البوتات» للبلوت والجكارو والضومنة والأونو) أو unobot (أونو ضد ٣ بوتات لين تخلص، والبوتات تطلع لو اختاروا الدخيل) أو pick («محتارين وش تلعبون؟»: كم عددكم وروق يختار لعبة تناسبكم) أو tasks (مهام اليوم: التقدم بعد الجولات، الجائزة مرة وحدة حتى بجهازين، النت فصل، وتبديل المهام كل يوم) أو pals («لعبت معهم»: القائمة في الأصدقاء والبطاقة بعد الجولة، وطلب الصداقة) أو pubfail (غرفة عامة تفشل وبعدها غرفة خاصة: تبقى خاصة) أو bid (بلوت: عدّاد وقت الشراء والدبل يطلع فوق الأزرار) أو seen (لعبة ثانية بعد ما تطلع من الأولى: عدّاد الدور يبدأ من جديد) أو kalnew (كمّل الكلمة بجوال واحد: بعد القديمة تطلع الجديدة كلها بدون تكرار) أو skr (رجّع سلسلتك: فاته يوم واحد ويخلّص مهام اليوم فترجع السلسلة) أو back (هدية رجعتك: غاب ٣ أيام أو أكثر +١٠٠ خبرة مرة وحدة، ولو السيرفر رفض الزيادة) أو skrno (نفسها بس السيرفر يرفض كتابة السلسلة: جائزة المهام توصل) أو chase (بطولة الأسبوع: كم فوز باقي وتتعدّى صاحبك اللي فوقك، أو كم نقطة سابق اللي وراك) أو dhint (كلمة اليوم: 💡 تلميح بعد ٣ محاولات يكشف حرف واحد، مرة وحدة) أو party (نقاط الجوال الواحد: الترتيب والتعادل ورسالة الواتساب، ورابط ?go=local بدون حساب)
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
// chase: صاحبين في البطولة عشان نشوف «تفوز مرتين وتتعدّى فلان» و«فلان وراك بـ٣ نقاط»
if (SC === "chase") { const d = new Date(Date.now() + 3 * 3600e3); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); const k = d.toISOString().slice(0, 10);
  SEED["users/" + UID].stats = { wk: { k, bal: 3, jak: 0, dom: 4 } };
  SEED["users/u_f1"] = { username: "abusaad", xp: 900, stats: { wk: { k, bal: 6 } } }; SEED["users/u_f2"] = { username: "noura", xp: 800, stats: { wk: { k, bal: 1, dom: 1 } } };
  SEED["friendships/a"] = { members: [UID, "u_f1"] }; SEED["friendships/b"] = { members: [UID, "u_f2"] }; }
if (SC === "rank") { const d = new Date(Date.now() + 3 * 3600e3); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); SEED["users/" + UID].stats = { wk: { k: d.toISOString().slice(0, 10), bal: 0, jak: 0, dom: 3 } }; }

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: +(process.env.RAWQ_VW || 390), height: +(process.env.RAWQ_VH || 844) }, deviceScaleFactor: 1, serviceWorkers: "block", locale: "ar-SA" });
await ctx.addInitScript(([seed, uid, anon]) => {
  window.__MOCK_SEED = seed; if (!anon) window.__MOCK_USER = { uid };
  try { localStorage.setItem("rawq:terms", "1"); } catch (e) {}
}, [SEED, UID, SC === "chal" || SC === "party" || SC === "titles" || SC === "five10" || SC === "lwho" || SC === "hscore" || SC === "liars" || SC === "gallery" || SC === "lkal" || SC === "ldrop" || SC === "kalnew"]);
const ctxRoute = route => {
  const u = route.request().url();
  if (u.startsWith(BASE)) return route.continue();
  if (u.includes("/__fbmock.js")) return route.fulfill({ status: 200, contentType: "text/javascript", headers: { "access-control-allow-origin": "*" }, body: MOCK });
  if (/gstatic\.com\/firebasejs\/.*\.js/.test(u)) return route.fulfill({ status: 200, contentType: "text/javascript", headers: { "access-control-allow-origin": "*" }, body: 'export * from "https://www.gstatic.com/__fbmock.js";' });
  return route.abort();
};
await ctx.route("**/*", ctxRoute);
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", e => errors.push("pageerror: " + e.message));
page.on("console", m => { if (m.type() === "error" && !m.text().startsWith("Failed to load resource")) errors.push("console: " + m.text()); });
const shot = async n => { await page.screenshot({ path: path.join(OUT, n + ".png") }); console.log("📸", n); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
// نسكّر أي نافذة منبثقة (السلسلة، العروض…) عشان ما تغطي اللعبة
const unsheet = () => page.evaluate(() => document.querySelectorAll(".sheet-bg").forEach(e => e.remove()));

if (SC === "seen" || SC === "rping") await page.clock.install(); // الوقت يمشي عادي، ونقدر نقفز دقايق
await page.goto(BASE + (SC === "chal" ? "?go=daily&ref=abusaad" : SC === "party" || SC === "titles" || SC === "five10" || SC === "lwho" || SC === "hscore" || SC === "liars" || SC === "gallery" || SC === "lkal" || SC === "ldrop" || SC === "kalnew" ? "?go=local&ref=abusaad" : ""), { waitUntil: "domcontentloaded" });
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
} else if (SC === "chase") {
  // السباق في البطولة: سطر الرئيسية يقول كم نقطة سابق اللي وراك، وصفحة الترتيب كم فوز باقي وتتعدّى اللي فوقك
  await sleep(1500); await unsheet();
  const line = await page.$eval("#rankBtn", e => e.textContent).catch(() => "");
  console.log("سطر الرئيسية:", line);
  if (!line.includes("noura وراك بـ٣ نقاط")) errors.push("سطر السباق غلط: " + line);
  await page.evaluate(() => window.__rawqTest.go("rank")); await sleep(500); await unsheet(); await shot("02-chase-bal");
  const wk = new Date(Date.now() + 3 * 3600e3).getUTCDay() >= 5, want = wk ? "تفوز مرتين وتتعدّى abusaad" : "تفوز ٤ مرات وتتعدّى abusaad";
  const c = await page.$eval(".rk-chase", e => e.textContent).catch(() => "");
  console.log("البلوت:", c); if (!c.includes(want)) errors.push("سباق البلوت غلط: " + c);
  await page.click('[data-rg="jak"]'); await sleep(300);
  if (await page.$(".rk-chase")) errors.push("الجكارو بدون نقاط وطلع سطر سباق");
  await page.click('[data-rg="dom"]'); await sleep(300); await shot("03-chase-dom");
  const c2 = await page.$eval(".rk-chase", e => e.textContent).catch(() => ""); console.log("الضومنة:", c2);
  if (!c2.includes("noura وراك بـ٣ نقاط")) errors.push("سباق الضومنة غلط: " + c2);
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
} else if (SC === "dhint") {
  // 💡 تلميح كلمة اليوم: ما يطلع قبل ٣ محاولات، يكشف حرف واحد صح (مكانه يطلع بالسطر)، ومرة وحدة، والمشاركة فيها 💡
  const { DAILY } = await import(path.join(HERE, "../../content.js"));
  let a = 1234567; const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const sh = o => { for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const B = Math.min(152, DAILY.length), ord = sh(Array.from({ length: B }, (_, i) => i)).concat(sh(Array.from({ length: DAILY.length - B }, (_, i) => B + i)));
  const dk = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10), n = Math.floor((Date.parse(dk) - Date.parse("2026-11-11")) / 864e5) + 1;
  const A = [...DAILY[ord[(n - 1) % DAILY.length]].replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")];
  const wrong = A.includes("ض") ? "ظظظظظ" : "ضضضضض";
  await page.evaluate(() => window.__rawqTest.go("daily")); await sleep(500); await unsheet();
  for (let t = 0; t < 3; t++) { if (await page.$("#dHint")) errors.push("التلميح طلع قبل ٣ محاولات"); for (const c of [...wrong, "⏎"]) await page.click(`[data-dk="${c}"]`); await sleep(200); }
  await sleep(700); if (!await page.$("#dHint")) errors.push("التلميح ما طلع بعد ٣ محاولات");
  await shot("02a-btn"); await page.click("#dHint"); await sleep(400); await shot("02-hint");
  const t = await page.$eval(".d-hint-t", e => e.textContent).catch(() => ""), hc = await page.$$eval(".dt.dhc", L => L.map(e => e.textContent));
  const h = await page.evaluate(k => JSON.parse(localStorage.getItem(k)).h, "jalsa:daily:" + n);
  console.log("التلميح:", t, "· الخانة:", hc.join(""), "· h:", h);
  if (hc.length !== 1 || hc[0] !== A[h] || !t.includes(A[h])) errors.push("التلميح غلط");
  if (await page.$("#dHint")) errors.push("زر التلميح باقي بعد ما انكشف");
  for (const c of [...A, "⏎"]) { await page.click(`[data-dk="${c}"]`); await sleep(120); }
  await sleep(1500); await unsheet(); await shot("03-won");
  if (!await page.$(".dend")) errors.push("ما انحلت بعد التلميح");
  if (await page.$(".d-hint-t")) errors.push("سطر التلميح باقي بعد الحل");
} else if (SC === "old") {
  // كلمات الأيام اللي فاتت: بعد كلمة اليوم تطلع البطاقة، وتختار يوم وتلعبه، وما يتغير شي في الحساب ولا السلسلة
  const lose = async () => { for (let t = 0; t < 6; t++) { for (const c of [..."ضضضضض", "⏎"]) await page.click(`[data-dk="${c}"]`); await sleep(80); } await sleep(900); };
  const snap = () => page.evaluate(uid => { const D = globalThis.__FBM.docs, u = D.get("users/" + uid); return JSON.stringify({ xp: u.xp, st: u.stats, res: [...D.keys()].filter(k => /^daily\//.test(k)), ds: localStorage.getItem("jalsa:dailyStats"), dg: localStorage.getItem("jalsa:dailyGuest") }); }, UID);
  await page.evaluate(() => window.__rawqTest.go("daily")); await sleep(400); await unsheet();
  if (await page.$("#dOldList")) errors.push("البطاقة طلعت قبل ما يخلص كلمة اليوم");
  await lose(); await unsheet(); await shot("02-today-end");
  const before = await snap();
  await page.locator("#dOldList").scrollIntoViewIfNeeded(); await shot("02b-card"); await page.click("#dOldList"); await sleep(400); await shot("03-list");
  const days = await page.$$eval("[data-dold]", L => L.map(b => +b.dataset.dold)); console.log("الأيام:", days.length, "من", days[0], "إلى", days[days.length - 1]);
  await page.click(`[data-dold="${days[2]}"]`); await sleep(400);
  await page.click('[data-dk="م"]'); await sleep(100); await shot("04-old-play"); await page.click('[data-dk="⌫"]');
  await page.evaluate(() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "م" }))); await sleep(100); if ((await page.$$(".dt.full")).length !== 1) errors.push("الكيبورد ما اشتغل"); await page.keyboard.press("Backspace");
  await lose(); await shot("05-old-end");
  const lost = await page.$eval(".dans", e => e.textContent);
  await page.evaluate(n => localStorage.removeItem("jalsa:daily:" + n), days[2]); // نعيد نفس اليوم ونحلها صح
  await page.evaluate(() => window.__rawqTest.go("dold")); await sleep(300);
  for (const c of [...lost.replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي"), "⏎"]) { await page.click(`[data-dk="${c}"]`); await sleep(60); }
  await sleep(900); await shot("06-old-won"); if (!(await page.$("#dNextOld"))) errors.push("ما انحلت الكلمة القديمة");
  await page.click("#dNextOld"); await sleep(400); const h = await page.$eval(".daily h2", e => e.textContent); console.log("الجاية:", h);
  if (!h.includes(days[3].toLocaleString("ar-SA-u-nu-arab"))) errors.push("«كلمة ثانية» راحت ليوم غلط: " + h);
  await sleep(2000); if (await snap() !== before) errors.push("الكلمة القديمة غيّرت الحساب أو السلسلة:\n" + before + "\n" + await snap());
  await page.evaluate(() => window.__rawqTest.go("daily")); await sleep(300); if (!(await page.$("#dWa"))) errors.push("كلمة اليوم ضاعت نتيجتها");
  // كلها محلولة: الرئيسية والبطاقة ما تقول «فاتتك»
  await page.evaluate(() => window.__rawqTest.go("home")); await sleep(400); await unsheet(); await shot("07-home");
  await page.evaluate(L => L.forEach(n => localStorage.setItem("jalsa:daily:" + n, JSON.stringify({ g: ["ضضضضض"], done: true, won: false }))), days);
  await page.evaluate(() => window.__rawqTest.go("daily")); await sleep(400); const t = await page.$eval("#dOldList", e => e.textContent); console.log("بعد ما خلصت:", t); if (t.includes("فاتتك")) errors.push("لسا يقول فاتتك");
} else if (SC === "chal") {
  // زائر من رابط تحدي واتساب: كلمة اليوم تفتح على طول، والدعوة تنحفظ، وزر واتساب فيه الرابط، ولما يسجّل تنحسب نتيجته مرة وحدة
  const st0 = await page.evaluate(() => ({ grid: !!document.querySelector(".dgrid"), ref: localStorage.getItem("jalsa:ref"), q: location.search }));
  console.log("بعد فتح الرابط:", JSON.stringify(st0));
  if (!st0.grid) errors.push("الرابط ما فتح كلمة اليوم");
  if (!st0.ref?.includes("abusaad")) errors.push("الدعوة ضاعت");
  if (st0.q) errors.push("الرابط ما تنظف: " + st0.q);
  await page.evaluate(() => { window.__opened = []; window.open = u => { window.__opened.push(u); return {}; }; });
  for (let t = 0; t < 6; t++) { for (const c of [..."ضضضضض", "⏎"]) await page.click(`[data-dk="${c}"]`); await sleep(100); }
  await sleep(900); await shot("02-guest-end");
  await page.click("#dWa");
  const wa = decodeURIComponent((await page.evaluate(() => window.__opened[0])) || "");
  console.log("رسالة الزائر:\n" + wa);
  if (!wa.includes("?go=daily") || wa.includes("&ref=")) errors.push("رسالة الزائر غلط");
  await page.click("#dAcc"); await sleep(300);
  if (!(await page.$("#guestTg"))) errors.push("زر «سوّ حساب» ما فتح شاشة الدخول");
  const login = () => page.evaluate(async uid => { const S = globalThis.__FBM; S.user = { uid, isAnonymous: false, providerData: [], getIdToken: async () => "t" }; S.authCbs.forEach(cb => cb(S.user)); }, UID);
  const db = () => page.evaluate(uid => { const D = globalThis.__FBM.docs; return { res: [...D.entries()].filter(([k]) => /^daily\/\d+\/res\//.test(k)).map(([k, v]) => [k, v.t, v.name]), g: D.get("users/" + uid)?.stats?.g_daily || 0, left: localStorage.getItem("jalsa:dailyGuest") }; }, UID);
  if ((await db()).res.length) errors.push("نتيجة الزائر انكتبت قبل ما يسجّل");
  await login(); await sleep(6500); await unsheet();
  const a = await db(); console.log("بعد التسجيل:", JSON.stringify(a));
  if (a.res.length !== 1 || a.res[0][1] !== 7 || a.res[0][2] !== "tester") errors.push("نتيجته ما انحسبت بعد التسجيل");
  if (a.left && a.left !== "null") errors.push("النتيجة المعلقة ما انمسحت");
  await page.evaluate(() => window.__rawqTest.go("daily")); await sleep(800); await unsheet(); await shot("03-member-end");
  await page.evaluate(() => { window.__opened = []; }); await page.click("#dWa");
  const wb = decodeURIComponent((await page.evaluate(() => window.__opened[0])) || "");
  if (!wb.includes("?go=daily&ref=tester")) errors.push("رابط المسجّل بدون دعوة: " + wb);
  // زائر فاز (مو خسر): لازم ياخذ خبرة ولعبة وحدة بس
  const bx = await page.evaluate(uid => { const D = globalThis.__FBM.docs; const k = [...D.keys()].find(k => /^daily\/\d+\/res\//.test(k)); D.delete(k); localStorage.setItem("jalsa:dailyGuest", JSON.stringify({ n: +k.split("/")[1], won: true, tries: 3 })); return D.get("users/" + uid).xp; }, UID);
  await login(); await sleep(6500); await login(); await sleep(6500);
  const c = await db(), ax = await page.evaluate(uid => globalThis.__FBM.docs.get("users/" + uid).xp, UID);
  console.log("فوز زائر:", JSON.stringify(c), "خبرة", bx, "←", ax);
  if (c.g !== 1 || ax - bx !== 25 || c.res[0]?.[1] !== 3) errors.push("فوز الزائر انحسب غلط");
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
} else if (SC === "mine") {
  // الدخيل «كلمات شلتنا»: إضافة، تكرار، كلمة ممنوعة، حذف، لعب بالجوال الواحد وأونلاين، والغرف العامة بدونها
  const must = (ok, t) => { console.log(ok ? "✓" : "✗", t); if (!ok) errors.push(t); };
  const words = () => page.evaluate(() => JSON.parse(localStorage.getItem("jalsa:myWords") || "[]"));
  const add = async t => { await page.fill("#mwIn", t); await page.press("#mwIn", "Enter"); await sleep(120); };
  const doc = pre => page.evaluate(pre => { const k = [...globalThis.__FBM.docs.keys()].find(k => new RegExp(pre).test(k)); return k && globalThis.__FBM.docs.get(k); }, pre);
  const upd = o => page.evaluate(async o => { const m = await import("https://www.gstatic.com/__fbmock.js"); const p = [...globalThis.__FBM.docs.keys()].find(k => /^rooms\/[^/]+$/.test(k)); await m.updateDoc(m.doc({ type: "db" }, p), o); }, o);
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const MY = "كلمات شلتنا ✍️", W = ["استراحة أبو فهد", "سيارة سعود", "رحلة أبها", "مطعم الحارة", "قطوة نورة", "كبسة أمي", "ملعب الحي", "المدرس خالد", "جوال باسل المكسور"];
  await page.evaluate(() => window.__rawqTest.go("l-imp")); await sleep(500); await unsheet(); await shot("02-mine-chip");
  await page.click("#myCat"); await sleep(300); await shot("03-mine-empty");
  must(await page.$eval("#mwGo", e => e.disabled), "ما يبدأ بدون كلمات");
  await add(W[0]); await add("إستراحه ابو فهد"); must((await words()).length === 1, "الكلمة المكررة (همزة وتاء) ما تنضاف");
  await add("شرموط"); must((await words()).length === 1, "الكلمة الممنوعة ما تنضاف");
  await add("كلمة طويلة مرة ما تنفع أبداً لأنها تطلع برا البطاقة"); must((await words()).length === 1, "الطويلة ما تنضاف");
  await add(W.slice(1).join("، ")); must((await words()).length === 9, "تسع كلمات بالفاصلة");
  must(await page.$eval("#mwGo", e => e.disabled), "تسع ما تكفي");
  must(!(await page.$("[data-mw]")), "الكلمات مخفية");
  await add("<b>كشتة</b>"); must(!(await page.$("#mwB .chip b")), "بدون HTML");
  await page.click("#mwS"); await sleep(100); await shot("04-mine-words"); must((await page.$$("[data-mw]")).length === 10 && !(await page.$("[data-mw] b")), "ورّني يطلع ١٠ كلمات كنص");
  must(await wide() <= 0, "بدون سكرول جانبي");
  await page.click("#mwGo"); await sleep(300); must(await page.$eval("#myCat", e => e.getAttribute("aria-pressed")) === "true", "الفئة مختارة"); await shot("05-mine-on");
  await page.click("#myEd"); await sleep(200); await page.click("#mwS"); await page.click('[data-mw="9"]'); await sleep(200);
  must(await page.$eval("#myCat", e => e.getAttribute("aria-pressed")) === "false" && await page.evaluate(() => JSON.parse(localStorage.getItem("jalsa:cat"))) === "عشوائي", "نقصت عن ١٠: رجع عشوائي");
  await add("مخيم الثمامة"); await page.click("#mwGo"); await sleep(200);
  const all = await words(), got = [];
  for (let r = 0; r < 20; r++) {
    await page.evaluate(() => window.__rawqTest.go("l-imp")); await sleep(100); await unsheet(); await page.click("#go"); await sleep(100);
    let w = null;
    while (await page.$("#pc")) { await page.click("#pc"); await sleep(50); if ((await page.$eval(".card", e => e.className)).includes("word")) { w = await page.$eval(".card .big", e => e.textContent); if (!r) await shot("06-mine-card"); } await page.click("#nx"); await sleep(50); }
    got.push(w);
  }
  console.log("طلعت:", got.join("، "));
  must(got.every(w => all.includes(w)) && new Set(got.slice(0, 10)).size === 10, "أول ١٠ جولات كلها من كلماتنا بدون تكرار");
  must(got.every((w, i) => !i || w !== got[i - 1]), "ما تجي نفس الكلمة ورا بعض");
  // أونلاين
  await page.evaluate(() => window.__rawqTest.createRoom("imp")); await sleep(1200); await unsheet();
  await upd({ "players.fake0": { name: "سعود", at: Date.now() }, "players.fake1": { name: "نورة", at: Date.now() + 1 } }); await sleep(700); await unsheet();
  await page.evaluate(() => document.querySelector(".lob-set").open = true); await page.click("#myCat"); await sleep(500);
  must((await doc("^rooms/[^/]+$")).cat === MY, "الغرفة الخاصة تختار كلمات شلتنا");
  await page.evaluate(() => { const d = document.querySelector(".lob-set"); d.open = true; }); await page.$eval("#myCat", e => e.scrollIntoView({ block: "center" })); await shot("07-mine-lobby");
  await page.evaluate(() => { const d = document.querySelector(".lob-set"); d.open = true; }); await page.click('[data-pub="1"]'); await sleep(500);
  must((await doc("^rooms/[^/]+$")).cat === "عشوائي" && !(await page.$("#myCat")), "صارت عامة: رجعت عشوائي والزر اختفى");
  await upd({ cat: MY }); await sleep(300); await page.click("#start"); await sleep(900);
  must((await doc("/hidden/answer$")).cat !== MY, "العامة ما تلعب كلمات الشلة أبداً");
  await upd({ phase: "lobby", public: false, listed: false, cat: MY }); await sleep(500); await unsheet(); await page.click("#start"); await sleep(900);
  const h = await doc("/hidden/answer$"); must(h.cat === MY && all.includes(h.word), "الخاصة تلعب كلمة من كلماتنا: " + h.word);
  await shot("08-mine-online");
} else if (SC === "hx") {
  // إنسان حيوان نبات جماد: فئات زايدة. العادي ما يتغير، والزايدة تنحسب صح، ولو السيرفر رفض الحقل تبدأ بالأربع
  const C = await import(path.join(HERE, "../../content.js")), must = (ok, t) => { console.log(ok ? "✓" : "✗", t); if (!ok) errors.push(t); };
  const doc = re => page.evaluate(re => { const k = [...globalThis.__FBM.docs.keys()].find(k => new RegExp(re).test(k)); return k && JSON.parse(JSON.stringify(globalThis.__FBM.docs.get(k))); }, re);
  const run = (fn, a) => page.evaluate(async ([fn, a]) => { const m = await import("https://www.gstatic.com/__fbmock.js"); const p = [...globalThis.__FBM.docs.keys()].find(k => /^rooms\/[^/]+$/.test(k)); return (0, eval)("(" + fn + ")")(m, p, a); }, [fn.toString(), a]);
  const upd = o => run((m, p, o) => m.updateDoc(m.doc({ type: "db" }, p), o), o), ans = (u, round, a, done) => run((m, p, x) => m.setDoc(m.doc({ type: "db" }, p + "/answers/" + x.u), { round: x.round, a: x.a, done: x.done }), { u, round, a, done });
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const ROOM = "^rooms/[^/]+$", word = (ci, l, k = 0) => C.HDICT[ci].split(" ").filter(w => w[0] === l)[k] || "";
  // بجوال واحد
  await page.evaluate(() => window.__rawqTest.go("l-hhnj")); await sleep(400); await unsheet();
  must((await page.$$(".hcats span")).length === 4, "العادي أربع فئات"); await page.click('[data-hx="5"]'); await sleep(200);
  must((await page.$$eval(".hcats span", L => L.map(e => e.textContent).join())).endsWith("جماد,أكلة") && (await page.textContent("section")).includes("خمس كلمات"), "بجوال واحد: أكلة لحالها"); await shot("02-hx-local5");
  await page.click('[data-hx="4"]'); await sleep(200); must((await page.$$(".hcats span")).length === 6 && (await page.textContent("#sec")) === "٨٠", "الثنتين: ست فئات و٨٠ ثانية"); must(await wide() <= 0, "بدون سكرول جانبي"); await shot("03-hx-local6");
  await page.click("#go"); await sleep(300); must(!(await page.isVisible("#hxF")), "الاختيار يختفي وقت اللعب"); await page.evaluate(() => localStorage.setItem("jalsa:hhnjX", "[]"));
  // أونلاين: العادي ما فيه حقل جديد
  await page.evaluate(() => window.__rawqTest.createRoom("hhnj")); await sleep(1200); await unsheet();
  await upd({ "players.fake0": { name: "سعود", at: Date.now() }, "players.fake1": { name: "نورة", at: Date.now() + 1 } }); await sleep(600); await unsheet();
  await page.click("#start"); await sleep(800); let r = await doc(ROOM);
  must(r.phase === "hq" && !("hx" in r) && (await page.$$(".hrow")).length === 4, "العادي: أربع خانات وبدون حقل جديد");
  await page.click("#hDone"); await sleep(500); must((await doc("/answers/" + UID)).a.length === 4, "العادي يرسل أربع أجوبة");
  await page.waitForFunction(() => window.__rawqTest.phase() === "hres", null, { timeout: 9000 }); await upd({ phase: "lobby" }); await sleep(500); await unsheet();
  // أكلة لحالها (٥ بدون ٤): الأجوبة والنقاط بمكانها
  for (const [pick, want] of [[["5"], [0, 1, 2, 3, 5]], [["4"], [0, 1, 2, 3, 4, 5]]]) {
    await page.evaluate(() => { document.querySelector(".lob-set").open = true; }); await sleep(100);
    for (const x of pick) { await page.click(`[data-hx="${x}"]`); await sleep(200); }
    await page.$eval("[data-hx]", e => e.scrollIntoView({ block: "center" })); await shot("04-hx-lobby" + want.length); must(await wide() <= 0, "اللوبي بدون سكرول جانبي");
    await page.click("#start"); await sleep(800); await unsheet(); r = await doc(ROOM); const l = r.letter, ids = await page.$$eval(".hrow input", L => L.map(e => +e.id.slice(1)));
    must(ids.join() === want.join(), "الخانات: " + ids); must(r.deadline - Date.now() > (90 + 15 * (want.length - 4) - 5) * 1000, "الوقت زاد");
    for (const i of want) await page.fill("#h" + i, word(i, l)); await sleep(100); await shot("05-hx-play" + want.length); must(await wide() <= 0, "الجولة بدون سكرول جانبي");
    const mk = k => Array.from({ length: 6 }, (_, i) => want.includes(i) ? word(i, l, k) : "");
    await ans("fake0", r.round, mk(0), false); await ans("fake1", r.round, word(0, l, 1) ? [word(0, l, 1), "", "", ""] : [], false); // نسخة قديمة: أربع أجوبة بس
    await page.click("#hDone"); await page.waitForFunction(() => window.__rawqTest.phase() === "hres", null, { timeout: 9000 }); r = await doc(ROOM); const R = r.result.rows;
    must(R[UID].total === 5 * want.length && R.fake0.total === 5 * want.length && R.fake1.total === 10, "النقاط صح (حرف " + l + "): " + [R[UID].total, R.fake0.total, R.fake1.total]);
    must(Object.values(R).every(x => [x.a, x.p, x.nd].every(y => y.length === 6 && y.every(v => v != null))), "ما فيه خانات فاضية يرفضها Firestore");
    await sleep(2500); await page.evaluate(() => document.getElementById("winCard")?.remove()); await unsheet(); await page.$eval(".htable", e => e.scrollIntoView()); await shot("06-hx-res" + want.length); must(await wide() <= 0, "النتيجة بدون سكرول جانبي");
    await page.click(`[data-rej="${UID}|5"]`); await sleep(400); must((await doc(ROOM)).result.rows[UID].total === 5 * want.length - 5 && (await doc(ROOM)).result.rows.fake0.total === 5 * want.length + 5, "إلغاء جواب الأكلة يعيد الحساب");
    await upd({ phase: "lobby" }); await sleep(500); await unsheet();
  }
  // السيرفر يرفض الحقل الجديد: تبدأ بالأربع
  await page.evaluate(() => { const D = globalThis.__FBM.docs, set = D.set.bind(D); D.set = (k, v) => { if (/^rooms\/[^/]+$/.test(k) && v?.hx?.length && v.phase === "hq") throw new Error("permission-denied"); return set(k, v); }; });
  await page.click("#start"); await sleep(900); r = await doc(ROOM); must(r.phase === "hq" && (await page.$$(".hrow")).length === 4, "لو انرفض الحقل تبدأ بالأربع العادية");
} else if (SC === "gone") {
  // لاعب يطلع بنص الجولة: لو هو الدخيل الوحيد الجولة تنتهي وما تنحسب، ولو هو صاحب الدور اللي بعده ما ينتخطى
  const must = (ok, t) => { console.log(ok ? "✓" : "✗", t); if (!ok) errors.push(t); };
  const M = "https://www.gstatic.com/__fbmock.js", G = () => page.evaluate(() => JSON.parse(localStorage.getItem("jalsa:imO") || "null")?.l || []);
  const put = (sub, data, upd) => page.evaluate(async ([M, sub, data, upd]) => { const m = await import(M), p = [...globalThis.__FBM.docs.keys()].find(k => /^rooms\/[^/]+$/.test(k)), d = m.doc({ type: "db" }, p + sub); await (upd ? m.updateDoc(d, data) : m.setDoc(d, data)); }, [M, sub, data, upd]);
  const doc = () => page.evaluate(() => { const D = globalThis.__FBM.docs; return JSON.parse(JSON.stringify(D.get([...D.keys()].find(k => /^rooms\/[^/]+$/.test(k))))); });
  const clear = () => page.evaluate(() => document.querySelectorAll(".wincard-bg,.sheet-bg").forEach(e => e.remove()));
  const out = async u => { const pl = { ...(await doc()).players }; delete pl[u]; await put("", { players: pl }, true); await sleep(600); await clear(); };
  const back = async (u, name, n) => { await put("", { ["players." + u]: { name, at: Date.now() + n * 1e6 } }, true); await sleep(300); await clear(); };
  const begin = async imps => { await page.click("#start, #again"); await sleep(500); await clear(); const r = await doc(); await put("/hidden/answer", { round: r.round, imps, word: "قهوة", cat: "أكل" }); return r; };
  await page.evaluate(() => { window.__rawqTest.createRoom("imp"); new MutationObserver(() => document.querySelectorAll(".wincard-bg").forEach(e => e.remove())).observe(document.body, { childList: true }); }); await sleep(1200); await unsheet();
  await back("fake0", "سعود", 1); await back("fake1", "نورة", 2); await back("fake2", "خالد", 3);
  // الدخيل يطلع في كل مرحلة
  for (const [i, ph] of ["reveal", "discuss", "vote"].entries()) {
    await begin(["fake0"]); for (let k = 0; k < i; k++) { await page.click("#next"); await sleep(250); }
    must((await doc()).phase === ph, "المرحلة " + ph); await out("fake0"); const r = await doc();
    must(r.phase === "result" && !r.result.imps.length && r.result.wordShown && !Object.keys(r.scores || {}).length, ph + ": الجولة انتهت بدون نقاط: " + JSON.stringify([r.phase, r.result, r.scores]));
    if (r.phase !== "result") { await put("", { phase: "result", result: { imps: ["fake0"], word: "قهوة", cat: "أكل", tally: {}, caught: false, guessed: false, wordShown: true } }, true); await sleep(300); }
    const t = await page.$eval(".card", e => e.textContent); must(/الدخيل طلع من الغرفة/.test(t) && !/نجا/.test(t) && !t.includes("—"), "الشاشة: " + t.trim().replace(/\s+/g, " "));
    if (!i) { await shot("02-void"); must(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "بدون سكرول جانبي"); }
    must(!(await page.$("#notGuessed")) && !!(await page.$("#again")), "زر جولة جديدة بس"); await back("fake0", "سعود", 1);
  }
  must(!(await G()).length, "ما تنحسب في الألقاب: " + JSON.stringify(await G()));
  // واحد ثاني يطلع: الجولة تكمّل عادي
  await begin(["fake0"]); await out("fake2"); must((await doc()).phase === "reveal", "طلع واحد مو الدخيل: الجولة تكمّل"); await back("fake2", "خالد", 3);
  await page.click("#next"); await sleep(250); await page.click("#next"); await sleep(250); const rd = (await doc()).round; await put("/votes/" + UID, { round: rd, target: "fake0" }); await sleep(250);
  await page.click("#reveal"); await page.click("#reveal", { timeout: 400 }).catch(() => {}); await sleep(400); await clear(); let r = await doc(); must(r.result.caught && r.result.imps[0] === "fake0", "والنتيجة عادية"); await out("fake0"); must((await doc()).result.imps[0] === "fake0" && /مسكتوا/.test(await page.$eval(".card", e => e.textContent)), "لو طلع بعد النتيجة ما تتغير"); await back("fake0", "سعود", 1);
  // دخيلين وواحد منهم طلع: الثاني لسا موجود
  await page.click("#lobby").catch(() => {}); await sleep(300); await clear(); await begin(["fake0", "fake1"]); await out("fake0"); must((await doc()).phase === "reveal", "دخيلين وطلع واحد: الجولة تكمّل"); 
  await page.click("#next"); await sleep(250); await page.click("#next"); await sleep(250); await page.click("#reveal"); await page.click("#reveal", { timeout: 400 }).catch(() => {}); await sleep(400); await clear(); await page.click("#notGuessed"); await sleep(300);
  const last = (await G()).at(-1); must(last && last.im.join() === "fake1", "اللي طلع ما ينحسب له «نجا»: " + JSON.stringify(last)); await back("fake0", "سعود", 1);
  // الدور: الترتيب tester ثم سعود ثم نورة ثم خالد. سعود دوره ويطلع، اللي بعده نورة مو خالد
  for (const [g, key, ph] of [["tf", "teller", "tw"], ["draw", "drawer", "dq"]]) {
    await put("", { game: g, phase: "lobby" }, true); await sleep(400); await clear(); const seq = [];
    await page.click("#start"); await sleep(600); await clear(); seq.push((await doc())[key]);
    const nx = async () => { await put("", { phase: g === "tf" ? "tres" : "dres", result: g === "tf" ? { truth: true, right: [], wrong: [] } : { word: "قطة", got: {} } }, true); await sleep(400); await clear(); await page.click("#again"); await sleep(600); await clear(); r = await doc(); must(r.phase === ph, "بدأ الدور"); seq.push(r[key]); };
    await nx(); await out("fake0"); await nx(); await nx(); await nx(); must(seq.join() === [UID, "fake0", "fake1", "fake2", UID].join(), g + ": ما انتخطى أحد: " + seq.join(" ← "));
    await back("fake0", "سعود", 4); await nx(); await nx(); await nx(); must(seq.slice(-3).join() === "fake1,fake2,fake0", g + ": اللي رجع دوره آخر شي: " + seq.slice(-3).join(" ← "));
    await out("fake0"); await back("fake0", "سعود", 1);
  }
} else if (SC === "hhtop") {
  // إنسان حيوان أونلاين: بطل الحروف بعد كل ٥ حروف أو من الزر، يتحدّث لو المضيف ألغى جواب، وما ينكتب شي جديد بالسيرفر
  const C = await import(path.join(HERE, "../../content.js")), must = (ok, t) => { console.log(ok ? "✓" : "✗", t); if (!ok) errors.push(t); };
  const M = "https://www.gstatic.com/__fbmock.js", G = () => page.evaluate(() => JSON.parse(localStorage.getItem("jalsa:hhO") || "null"));
  const put = (sub, data, upd) => page.evaluate(async ([M, sub, data, upd]) => { const m = await import(M), p = [...globalThis.__FBM.docs.keys()].find(k => /^rooms\/[^/]+$/.test(k)), d = m.doc({ type: "db" }, p + sub); await (upd ? m.updateDoc(d, data) : m.setDoc(d, data)); }, [M, sub, data, upd]);
  const doc = () => page.evaluate(() => { const D = globalThis.__FBM.docs; return JSON.parse(JSON.stringify(D.get([...D.keys()].find(k => /^rooms\/[^/]+$/.test(k))))); });
  const clear = () => page.evaluate(() => document.querySelectorAll(".wincard-bg,.sheet-bg,#winCard").forEach(e => e.remove()));
  const word = (ci, l, k = 0) => C.HDICT[ci].split(" ").filter(w => w[0] === l)[k] || "";
  const cards = () => page.$$eval(".ls-win", e => e.map(x => x.textContent));
  await page.evaluate(() => { window.__wa = []; window.open = u => { window.__wa.push(u); return {}; }; localStorage.setItem("jalsa:hhnjX", "[]"); window.__rawqTest.createRoom("hhnj"); new MutationObserver(() => document.querySelectorAll(".wincard-bg,#winCard").forEach(e => e.remove())).observe(document.body, { childList: true }); }); await sleep(1200); await unsheet();
  await put("", { "players.fake0": { name: "سعود", at: Date.now() + 1e3 }, "players.fake1": { name: "abdulrahman_alqah", at: Date.now() + 2e3 } }, true); await sleep(400); await unsheet();
  const S = "fake0", A = "fake1";
  // mine/s/a: كم فئة يجاوب كل واحد (أول كلمة للكل = مكرر، s ياخذ الكلمة الثانية = نادرة)
  const turn = async (mine, s, a) => {
    await page.click("#start, #again"); await sleep(700); await clear(); const r = await doc(), l = r.letter;
    for (let i = 0; i < mine; i++) await page.fill("#h" + i, word(i, l));
    await put("/answers/" + S, { round: r.round, a: [0, 1, 2, 3].map(i => i < s ? word(i, l, 1) || word(i, l) : ""), done: true });
    await put("/answers/" + A, { round: r.round, a: [0, 1, 2, 3].map(i => i < a ? word(i, l) : ""), done: true });
    await page.click("#hDone", { timeout: 1500 }).catch(() => {}); await page.waitForFunction(() => window.__rawqTest.phase() === "hres", null, { timeout: 12000 }); await sleep(500); await clear(); return doc();
  };
  let r = await turn(4, 0, 0); must(r.phase === "hres" && (await G()).l.length === 1 && (await G()).l[0].p[UID] === 40, "أول حرف انحفظ"); must(!(await page.$("#hhMore")) && !(await cards()).length, "حرف واحد: بدون بطل");
  r = await turn(1, 4, 1); const g = await G(); must(g.l.length === 2 && g.l[1].w.join() === S, "ثاني حرف لسعود: " + JSON.stringify(g.l[1])); must(await page.$("#hhMore") && !(await cards()).length, "ثاني حرف: الزر بس"); await shot("02-more");
  await page.click("#hhMore"); await sleep(600); let c = await cards(); console.log(c); must(c.some(x => /بطل الحروف/.test(x)), "الزر يفتح البطل");
  // المضيف يلغي جواب: نفس الحرف يتحدّث بدون تكرار
  const before = (await G()).l[1].p[S]; await page.click(`[data-rej="${S}|0"]`); await sleep(600); await clear();
  must((await G()).l.length === 2 && (await G()).l[1].p[S] < before, "الإلغاء يحدّث نفس الحرف: " + before + " → " + (await G()).l[1].p[S]);
  r = await turn(2, 2, 2); must(!(await page.$$eval(".ls-win .eyebrow", e => e.map(x => x.textContent).join())).includes("بطل الحروف"), "الحرف الجديد يرجع للزر");
  await turn(4, 1, 0); r = await turn(0, 3, 4);
  c = await cards(); console.log(c); must(c.some(x => /بطل الحروف.*بعد ٥ حروف/.test(x)) && c.some(x => /أندر الأجوبة/.test(x)), "خامس حرف يطلع لحاله");
  const rows = await page.$$eval(".lt-p", e => e.map(x => x.textContent)); console.log(rows); must(rows.length === 3, "سطر لكل لاعب");
  const ar = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]), L5 = (await G()).l, sum = u => L5.reduce((s, x) => s + (x.p[u] || 0), 0), best = [UID, S, A].sort((a, b) => sum(b) - sum(a))[0]; must(rows[0].includes(best === UID ? "tester" : best === S ? "سعود" : "abdulrahman") && c[0].includes(ar(sum(best))), "البطل صاحب أعلى مجموع: " + [UID, S, A].map(sum));
  await page.$eval(".ls-win", e => e.scrollIntoView({ block: "start" })); await sleep(300); await shot("03-champ"); await page.screenshot({ path: path.join(OUT, "03-full.png"), fullPage: true }); must(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "بدون سكرول جانبي");
  await page.click("#hhWa"); const m = decodeURIComponent((await page.evaluate(() => window.__wa.at(-1))).split("text=")[1]); console.log(m); must(m.includes("بطل الحروف: *") && m.includes("لعبنا ٥ حروف") && m.includes("?go=local&ref=tester") && !/undefined|NaN|Infinity/.test(m), "رسالة الواتساب");
  must(!("hhO" in (await doc())) && Object.keys((await doc()).result).sort().join() === "applied,rej,rows" || (console.log(Object.keys((await doc()).result)), false), "ما انكتب شي جديد بالسيرفر");
  await put("", { public: true }, true); await sleep(300); must(!(await page.$("#hhWa")) && (await cards()).length >= 2, "غرفة عامة: بدون واتساب"); await put("", { public: false }, true); await sleep(200); await clear();
  await page.evaluate(async M => { const m = await import(M), D = globalThis.__FBM.docs, p = [...D.keys()].find(k => /^rooms\/[^/]+$/.test(k)), o = D.get(p), pl = { ...o.players }, nm = { ...o.names }; delete pl.fake0; delete nm.fake0; await m.updateDoc(m.doc({ type: "db" }, p), { players: pl, names: nm }); }, M); await sleep(400); await clear(); must((await page.$eval(".lt-list", e => e.textContent)).includes("سعود"), "اللي طلع يبقى باسمه");
  await put("", { "players.fake0": { name: "سعود", at: Date.now() } }, true); await sleep(300); await clear();
  await page.evaluate(() => { const t = JSON.parse(localStorage.getItem("jalsa:hhO")); t.at -= 13 * 3600e3; localStorage.setItem("jalsa:hhO", JSON.stringify(t)); }); await turn(1, 1, 1); must((await G()).l.length === 1, "بعد ١٢ ساعة: سهرة جديدة");
} else if (SC === "imtop") {
  // الدخيل أونلاين: كل جوال يجمع الجولات، الألقاب بعد كل ٥ جولات أو من الزر وبعد تخمين الدخيل بس، وما ينكتب شي جديد بالسيرفر
  const must = (ok, t) => { console.log(ok ? "✓" : "✗", t); if (!ok) errors.push(t); };
  const M = "https://www.gstatic.com/__fbmock.js", G = () => page.evaluate(() => JSON.parse(localStorage.getItem("jalsa:imO") || "null"));
  const put = (sub, data, upd) => page.evaluate(async ([M, sub, data, upd]) => { const m = await import(M), p = [...globalThis.__FBM.docs.keys()].find(k => /^rooms\/[^/]+$/.test(k)), d = m.doc({ type: "db" }, p + sub); await (upd ? m.updateDoc(d, data) : m.setDoc(d, data)); }, [M, sub, data, upd]);
  const doc = () => page.evaluate(() => { const D = globalThis.__FBM.docs; return JSON.parse(JSON.stringify(D.get([...D.keys()].find(k => /^rooms\/[^/]+$/.test(k))))); });
  const clear = () => page.evaluate(() => document.querySelectorAll(".wincard-bg,.sheet-bg").forEach(e => e.remove()));
  const S = "fake0", A = "fake1", cards = () => page.$$eval(".ls-win", e => e.map(x => x.textContent));
  await page.evaluate(() => { window.__wa = []; window.open = u => { window.__wa.push(u); return {}; }; window.__rawqTest.createRoom("imp"); new MutationObserver(() => document.querySelectorAll(".wincard-bg").forEach(e => e.remove())).observe(document.body, { childList: true }); }); await sleep(1200); await unsheet();
  await put("", { "players.fake0": { name: "سعود", at: Date.now() + 1e3 }, "players.fake1": { name: "abdulrahman_alqah", at: Date.now() + 2e3 } }, true); await sleep(400); await unsheet();
  const turn = async (imp, v, hook) => { // imp الدخيل، v مين صوّت لمين
    await page.click("#start, #again"); await sleep(500); await clear(); const r = await doc();
    await put("/hidden/answer", { round: r.round, imps: [imp], word: "قهوة", cat: "أكل" }); await page.click("#next"); await sleep(250); await page.click("#next"); await sleep(250);
    for (const [a, b] of Object.entries(v)) await put("/votes/" + a, { round: r.round, target: b });
    await sleep(250); await page.click("#reveal"); await page.click("#reveal", { timeout: 400 }).catch(() => {}); await sleep(400); await clear();
    if (hook) await hook(); await page.click("#notGuessed"); await sleep(400); await clear(); return doc();
  };
  let r = await turn(S, { [UID]: A, [A]: UID, [S]: UID }); // نجا سعود (محد صوّت عليه)
  must(r.phase === "result" && !r.result.caught && (await G()).l.length === 1 && Object.keys((await G()).l[0].v).length === 3, "أول جولة انحفظت مرة وحدة"); must(!(await page.$("#imMore")) && !(await cards()).length, "جولة وحدة: بدون ألقاب");
  r = await turn(S, { [UID]: S, [A]: S, [S]: A }, async () => must(!(await page.$("#imMore")), "قبل تخمين الدخيل ما يطلع شي")); must(r.result.caught && await page.$("#imMore") && !(await cards()).length, "ثاني جولة: الزر بس"); await shot("02-more");
  await page.click("#imMore"); await sleep(600); let c = await cards(); must(c.length === 2 && /سعود.*نجا ١ من ٢/.test(c[0]) && /tester.*abdulrahman.*١ من ٢ \(لكل واحد\)/.test(c[1]), "الزر يفتح الألقاب: " + c.join(" | "));
  r = await turn(A, { [UID]: A, [S]: A }); must(!(await cards()).length, "الجولة الجديدة ترجع للزر"); await turn(UID, { [S]: A, [A]: UID, [UID]: A });
  r = await turn(A, { [UID]: A, [S]: UID });
  c = await cards(); console.log(c); must(c.length === 2 && /tester.*نجا ١ من ١/.test(c[0]) && /tester.*صاد الدخيل ٣ من ٤/.test(c[1]), "خامس جولة تطلع لحالها، والتعادل للي كان الدخيل أقل");
  const txt = await page.textContent("section"); must(/المظلوم.*abdulrahman_alqah.*٤ أصوات وهو بريء/.test(txt), "المظلوم"); console.log(await page.$$eval(".lt-p", e => e.map(x => x.textContent)));
  must(JSON.stringify(r.scores) === JSON.stringify({ [S]: 2 + 1, [UID]: 1 + 1 + 2, [A]: 1 + 2 }) || (console.log(r.scores), false), "النقاط مثل أول");
  await page.$eval(".ls-win", e => e.scrollIntoView({ block: "start" })); await sleep(300); await shot("03-titles"); must(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "بدون سكرول جانبي");
  await page.$eval("#imWa", e => e.scrollIntoView({ block: "end" })); await sleep(200); await shot("04-wa");
  await page.click("#imWa"); const m = decodeURIComponent((await page.evaluate(() => window.__wa.at(-1))).split("text=")[1]); console.log(m); must(m.includes("أدهى دخيل: *tester*") && m.includes("أقوى محقق: *tester*") && m.includes("?go=local&ref=tester") && !/undefined|NaN|Infinity/.test(m), "رسالة الواتساب");
  must(Object.keys(r.result).sort().join() === "cat,caught,guessed,imps,tally,word,wordShown" && !("imO" in r), "ما انكتب شي جديد بالسيرفر");
  await page.evaluate(() => { const t = JSON.parse(localStorage.getItem("jalsa:imO")); t.l.at(-1).v = {}; localStorage.setItem("jalsa:imO", JSON.stringify(t)); }); await put("", { public: true }, true); await sleep(300);
  must(Object.keys((await G()).l.at(-1).v).length === 2 && (await G()).l.length === 5, "لو وصلت الأصوات متأخرة تنضاف بدون تكرار"); must(!(await page.$("#imWa")) && (await cards()).length === 2, "غرفة عامة: ألقاب بدون واتساب"); await put("", { public: false }, true); await sleep(200); await clear();
  await page.evaluate(async M => { const m = await import(M), D = globalThis.__FBM.docs, p = [...D.keys()].find(k => /^rooms\/[^/]+$/.test(k)), o = D.get(p), pl = { ...o.players }, nm = { ...o.names }; delete pl.fake0; delete nm.fake0; await m.updateDoc(m.doc({ type: "db" }, p), { players: pl, names: nm }); }, M); await sleep(400); await clear(); must((await page.$eval(".lt-list", e => e.textContent)).includes("سعود"), "اللي طلع يبقى باسمه");
  await put("", { "players.fake0": { name: "سعود", at: Date.now() } }, true); await sleep(300); await clear();
  await page.evaluate(() => { const t = JSON.parse(localStorage.getItem("jalsa:imO")); t.at -= 13 * 3600e3; localStorage.setItem("jalsa:imO", JSON.stringify(t)); }); await turn(S, { [UID]: S }); must((await G()).l.length === 1, "بعد ١٢ ساعة: سهرة جديدة");
} else if (SC === "motit") {
  // مين الأكثر أونلاين: كل جوال يجمع الألقاب، تطلع بعد كل ٥ أسئلة أو من الزر، وما ينكتب شي جديد بالسيرفر
  const must = (ok, t) => { console.log(ok ? "✓" : "✗", t); if (!ok) errors.push(t); };
  const M = "https://www.gstatic.com/__fbmock.js", G = () => page.evaluate(() => JSON.parse(localStorage.getItem("jalsa:moO") || "null"));
  const put = (sub, data, upd) => page.evaluate(async ([M, sub, data, upd]) => { const m = await import(M), p = [...globalThis.__FBM.docs.keys()].find(k => /^rooms\/[^/]+$/.test(k)), d = m.doc({ type: "db" }, p + sub); await (upd ? m.updateDoc(d, data) : m.setDoc(d, data)); }, [M, sub, data, upd]);
  const doc = () => page.evaluate(() => { const D = globalThis.__FBM.docs; return JSON.parse(JSON.stringify(D.get([...D.keys()].find(k => /^rooms\/[^/]+$/.test(k))))); });
  const clear = () => page.evaluate(() => document.querySelectorAll(".wincard-bg,.sheet-bg").forEach(e => e.remove()));
  await page.evaluate(() => { window.__wa = []; window.open = u => { window.__wa.push(u); return {}; }; window.__rawqTest.createRoom("most"); new MutationObserver(() => document.querySelectorAll(".wincard-bg").forEach(e => e.remove())).observe(document.body, { childList: true }); }); await sleep(1200); await unsheet();
  await put("", { "players.fake0": { name: "سعود", at: Date.now() + 1e3 }, "players.fake1": { name: "abdulrahman_alqah", at: Date.now() + 2e3 } }, true); await sleep(400); await unsheet();
  const turn = async v => { // v: مين صوّت لمين
    await page.click("#start, #again"); await sleep(500); await clear(); const r = await doc();
    for (const [a, b] of Object.entries(v)) await put("/votes/" + a, { round: r.round, target: b });
    await sleep(300); await page.click("#reveal"); await page.click("#reveal", { timeout: 400 }).catch(() => {}); await sleep(500); await clear(); return await doc();
  };
  const S = "fake0", A = "fake1", qs = [];
  let r = await turn({ [UID]: S, [S]: UID, [A]: S }); qs.push(r.prompt); must(r.phase === "mresult" && (await G()).l[0].u.join() === S, "أول لقب لسعود"); must(!(await page.$("#moMore")) && !(await page.$(".lt-list")), "سؤال واحد: بدون ألقاب");
  r = await turn({}); qs.push(r.prompt); must((await G()).l[1].u.length === 0, "محد صوّت: محد أخذها"); must(await page.$("#moMore"), "الزر يطلع من ثاني سؤال"); await shot("02-more");
  await page.click("#moMore"); await sleep(600); must((await page.$$(".lt-p")).length === 1, "الزر يفتح الألقاب");
  r = await turn({ [UID]: A, [S]: UID }); qs.push(r.prompt); must((await G()).l[2].u.length === 2, "تعادل: الاثنين ياخذونها"); must(!(await page.$(".lt-list")), "السؤال الجديد يرجع للزر");
  await put("", { roundPlayers: r.roundPlayers }, true); await sleep(200); must((await G()).l.length === 3, "إعادة الرسم ما تكرر");
  r = await turn({ [UID]: S, [A]: S }); qs.push(r.prompt); r = await turn({ [UID]: A, [S]: A }); qs.push(r.prompt);
  must((await page.$$(".lt-p")).length === 3, "خامس سؤال تطلع لحالها"); const card = await page.$eval(".ls-win", e => e.textContent); console.log(card); must(/سعود/.test(card) && /abdulrahman/.test(card) && /لقبين لكل واحد/.test(card), "الأكثر ألقاب");
  await page.$eval(".ls-win", e => e.scrollIntoView({ block: "start" })); await sleep(300); await shot("03-titles"); await page.screenshot({ path: path.join(OUT, "03-full.png"), fullPage: true }); must(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "بدون سكرول جانبي");
  await page.click("#moWa"); const m = decodeURIComponent((await page.evaluate(() => window.__wa.at(-1))).split("text=")[1]); console.log(m); must(m.includes("*سعود*\n▫️ " + qs[0] + "\n▫️ " + qs[3]) && !m.includes(qs[1]) && m.includes("?go=local&ref=tester"), "رسالة الواتساب");
  must(Object.keys((await doc()).result).join() === "tally" && !("moO" in (await doc())), "ما انكتب شي جديد بالسيرفر");
  await put("", { public: true }, true); await sleep(300); must(!(await page.$("#moWa")) && await page.$(".lt-list"), "غرفة عامة: ألقاب بدون مشاركة"); await put("", { public: false }, true); await sleep(200); await clear();
  await page.evaluate(async M => { const m = await import(M), D = globalThis.__FBM.docs, p = [...D.keys()].find(k => /^rooms\/[^/]+$/.test(k)), o = D.get(p), pl = { ...o.players }, nm = { ...o.names }; delete pl.fake0; delete nm.fake0; await m.updateDoc(m.doc({ type: "db" }, p), { players: pl, names: nm }); }, M); await sleep(400); await clear(); must((await page.$eval(".lt-list", e => e.textContent)).includes("سعود"), "اللي طلع ألقابه تبقى باسمه");
  await page.evaluate(() => { const t = JSON.parse(localStorage.getItem("jalsa:moO")); t.at -= 13 * 3600e3; localStorage.setItem("jalsa:moO", JSON.stringify(t)); }); await turn({ [UID]: A }); must((await G()).l.length === 1, "بعد ١٢ ساعة: سهرة جديدة");
} else if (SC === "galon") {
  // ارسم وخمّن أونلاين: كل جوال يحفظ الرسمات اللي شافها، والمعرض يطلع بعد اللفة أو من الزر، وما ينكتب شي جديد بالسيرفر
  const must = (ok, t) => { console.log(ok ? "✓" : "✗", t); if (!ok) errors.push(t); };
  const M = "https://www.gstatic.com/__fbmock.js", G = () => page.evaluate(() => JSON.parse(localStorage.getItem("jalsa:drO") || "null"));
  const put = (sub, data, upd) => page.evaluate(async ([M, sub, data, upd]) => { const m = await import(M), p = [...globalThis.__FBM.docs.keys()].find(k => /^rooms\/[^/]+$/.test(k)), d = m.doc({ type: "db" }, p + sub); await (upd ? m.updateDoc(d, data) : m.setDoc(d, data)); }, [M, sub, data, upd]);
  const doc = (sub = "") => page.evaluate(sub => { const D = globalThis.__FBM.docs, p = [...D.keys()].find(k => /^rooms\/[^/]+$/.test(k)); return JSON.parse(JSON.stringify(D.get(p + sub) ?? null)); }, sub);
  const clear = () => page.evaluate(() => document.querySelectorAll(".wincard-bg,.sheet-bg").forEach(e => e.remove()));
  const S = (c, n) => Array.from({ length: n }, (_, j) => `${c}.1;` + Array.from({ length: 12 }, (_, i) => `${150 + i * 60},${Math.round(200 + j * 150 + Math.sin(i + j) * 70)}`).join(",")).join("|");
  await page.evaluate(() => { window.__wa = []; window.open = u => { window.__wa.push(u); return {}; }; window.__rawqTest.createRoom("draw"); new MutationObserver(() => document.querySelectorAll(".wincard-bg").forEach(e => e.remove())).observe(document.body, { childList: true }); /* بطاقة الفايز تطلع متأخرة */ }); await sleep(1200); await unsheet();
  await put("", { "players.fake0": { name: "سعود", at: Date.now() + 1e3 }, "players.fake1": { name: "abdulrahman_alqah", at: Date.now() + 2e3 } }, true); await sleep(400); await unsheet();
  // who: مين يعرفها. late: الخطوط توصل بعد ما تخلص الجولة. empty: ما رسم شي
  const turn = async (who, { late, empty } = {}) => {
    await page.click("#start, #again"); await sleep(600); await clear(); const r = await doc(), word = (await doc("/hidden/draw")).word;
    if (r.drawer === UID) { const b = await (await page.$("#dCanvas")).boundingBox(); for (let s = 0; s < 3; s++) { await page.mouse.move(b.x + 60, b.y + 60 + s * 60); await page.mouse.down(); for (let i = 1; i < 9; i++) await page.mouse.move(b.x + 60 + i * 25, b.y + 60 + s * 60 + (i % 2) * 20); await page.mouse.up(); } }
    else if (!empty) await put("/canvas/live", { round: r.round, s: late === "all" ? "" : S(2 + r.dTurn, late ? 1 : 3) });
    await sleep(200);
    for (const u of who) if (u === UID) { await page.fill("#dGuess", word); await page.press("#dGuess", "Enter"); } else await put("/guesses/" + u, { round: r.round, text: word, seq: Date.now() });
    await sleep(500); if ((await doc()).phase === "dq") { await page.click("#dEnd"); await page.click("#dEnd").catch(() => {}); await sleep(600); }
    if (late) { await put("/canvas/live", { round: r.round, s: S(2 + r.dTurn, 3) }); await sleep(300); }
    await clear(); return { ...(await doc()), word };
  };
  const ids = () => page.$$eval("[data-dgo]", e => e.map(x => x.textContent));
  let r = await turn(["fake0", "fake1"]); let g = await G();
  must(r.phase === "dres" && r.drawer === UID && g.l.length === 1 && g.l[0].g === 2 && g.l[0].w === r.word, "أول رسمة انحفظت"); must(!(await page.$("#dgoMore")) && !(await ids()).length, "رسمة وحدة: بدون معرض");
  r = await turn([], { late: "part" }); g = await G(); must(g.l.length === 2 && g.l[1].k.split("|").length === 3 && g.l[1].g === 0, "آخر الخطوط وصلت متأخرة وانحفظت"); must(await page.$("#dgoMore") && !(await ids()).length, "نص اللفة: زر بس"); await page.$eval("#dgoMore", e => e.scrollIntoView({ block: "center" })); await shot("02-more");
  await page.click("#dgoMore"); await sleep(700); must((await ids()).length === 2, "الزر يفتح المعرض"); await shot("03-open");
  r = await turn([UID], { late: "all" }); let c = await ids(); console.log(c.join(" | ")); must(r.dTurn === 2 && c.length === 3 && c[0].includes(r.word) && /عرفها واحد/.test(c[0]) && /محد عرفها/.test(c[1]) && /عرفوها اثنين/.test(c[2]), "آخر اللفة يطلع لحاله (حتى لو الرسمة كلها تأخرت)");
  const card = await page.$eval(".ls-win", e => e.textContent); must(/tester/.test(card) && /إجابتين/.test(card), "رسّام السهرة: " + card);
  const inked = await page.$$eval(".dg-i canvas", e => e.map(cv => { const d = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] !== 255) n++; return n; })); must(inked.every(n => n > 200), "كل الرسمات مرسومة: " + inked);
  await page.$eval(".ls-win", e => e.scrollIntoView({ block: "start" })); await sleep(300); await shot("04-gallery"); await page.screenshot({ path: path.join(OUT, "04-full.png"), fullPage: true });
  must(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "بدون سكرول جانبي");
  const n = g.l[1].r; await page.click(`[data-dgo="${g.l[0].r}"]`); await sleep(100); await page.click(`[data-dgo="${n}"]`); await sleep(2300); g = await G(); must(g.l.filter(x => x.b).length === 1 && g.l.find(x => x.b).r === n && (await page.$$('.dg-i[aria-pressed="true"]')).length === 1, "أطرف رسمة وحدة بس");
  await page.click("#dgoWa"); const m = decodeURIComponent((await page.evaluate(() => window.__wa.at(-1))).split("text=")[1]); console.log(m); must(m.includes("رسّام السهرة: *tester*") && m.includes(`أطرف رسمة: «${g.l[1].w}» من سعود`) && m.includes("?go=local&ref=tester"), "رسالة الواتساب");
  await page.click("#dgoImg"); await page.waitForSelector("img.share-img", { timeout: 8000 }); const src = await page.$eval("img.share-img", async e => { const b = await (await fetch(e.src)).blob(); return await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); }); });
  (await import("fs")).writeFileSync(path.join(OUT, "05-image.jpg"), Buffer.from(src.split(",")[1], "base64")); await page.click("#shX");
  await put("", { public: true }, true); await sleep(300); must(!(await page.$("#dgoWa")) && !(await page.$("#dgoImg")) && (await ids()).length === 3, "غرفة عامة: معرض بدون مشاركة"); await put("", { public: false }, true); await sleep(300); await clear();
  must(!Object.keys(await doc()).some(k => /^(drO|gal|dg)$/.test(k)) && Object.keys((await doc()).result).sort().join() === "got,word", "ما انكتب شي جديد بالسيرفر");
  // لاعب طلع: رسمته تبقى باسمه
  await page.evaluate(async M => { const m = await import(M), D = globalThis.__FBM.docs, p = [...D.keys()].find(k => /^rooms\/[^/]+$/.test(k)), o = D.get(p), pl = { ...o.players }, nm = { ...o.names }; delete pl.fake0; delete nm.fake0; await m.updateDoc(m.doc({ type: "db" }, p), { players: pl, names: nm }); }, M); await sleep(400); await clear(); must((await ids())[1].includes("سعود"), "اللي طلع رسمته تبقى باسمه");
  const had = (await G()).l.length; r = await turn(r.dTurn === 2 ? ["fake1"] : [], { empty: true }); if (r.drawer !== UID) must((await G()).l.length === had, "لوحة فاضية ما تنحفظ"); else must((await G()).l.length === had + 1, "اللفة الثانية تكمّل بنفس المعرض");
  r = await turn([], { empty: true }); if (r.drawer !== UID) must(!(await G()).l.some(x => x.r === r.round), "لوحة فاضية ما تنحفظ");
  await page.evaluate(() => { const t = JSON.parse(localStorage.getItem("jalsa:drO")); t.at -= 13 * 3600e3; localStorage.setItem("jalsa:drO", JSON.stringify(t)); }); await turn([]); must((await G()).l.length === 1 && !(await ids()).length, "بعد ١٢ ساعة: معرض جديد");
} else if (SC === "tflog") {
  // صح ولا خطأ أونلاين: العد يتجمع في result.log، والألقاب تطلع بعد كل لفة أو من الزر
  const must = (ok, t) => { console.log(ok ? "✓" : "✗", t); if (!ok) errors.push(t); };
  const put = (sub, data, upd) => page.evaluate(async ([sub, data, upd]) => { const m = await import("https://www.gstatic.com/__fbmock.js"), p = [...globalThis.__FBM.docs.keys()].find(k => /^rooms\/[^/]+$/.test(k)), d = m.doc({ type: "db" }, p + sub); await (upd ? m.updateDoc(d, data) : m.setDoc(d, data)); }, [sub, data, upd]);
  const doc = () => page.evaluate(() => { const D = globalThis.__FBM.docs, p = [...D.keys()].find(k => /^rooms\/[^/]+$/.test(k)); return JSON.parse(JSON.stringify(D.get(p))); });
  const clear = () => page.evaluate(() => document.querySelectorAll(".wincard-bg,.sheet-bg").forEach(e => e.remove()));
  const cards = () => page.$$eval(".ls-win", e => e.map(x => x.textContent));
  await page.evaluate(() => { window.__wa = []; window.open = u => { window.__wa.push(u); return {}; }; window.__rawqTest.createRoom("tf"); }); await sleep(1200); await unsheet();
  await put("", { "players.fake0": { name: "سعود", at: Date.now() + 1e3 }, "players.fake1": { name: "abdulrahman_alqah", at: Date.now() + 2e3 } }, true); await sleep(400); await unsheet();
  // votes: {لاعب: "t"/"f"}، والجملة دايم كذبة
  const turn = async votes => {
    await page.click("#start, #again"); await sleep(500); await clear(); let r = await doc();
    if (r.teller === UID) { await page.fill("#tIn", "مرة نمت بالمطار يومين"); await page.click('[data-truth="0"]'); }
    else await put("/priv/" + r.teller, { round: r.round, text: "أكلت مندي ثلاث مرات بيوم", truth: false });
    await sleep(600); if ((await doc()).phase === "tw") await put("", { phase: "tv", tText: "أكلت مندي ثلاث مرات بيوم" }, true); await sleep(200);
    for (const [u, v] of Object.entries(votes)) await put("/votes/" + u, { round: r.round, target: v });
    await sleep(200); await page.click("#tShow"); await sleep(100); await page.click("#tShow").catch(() => {}); await sleep(600); await clear(); return doc();
  };
  let r = await turn({ fake0: "t", fake1: "t" });
  must(r.phase === "tres" && r.teller === UID && JSON.stringify(r.result.log[UID]) === "[2,1,0,0]", "أول دور: خدعت اثنين"); must(!(await page.$("#tfMore")) && !(await cards()).length, "أول دور بدون ألقاب");
  r = await turn({ [UID]: "f", fake1: "t" }); must(await page.$("#tfMore") && !(await cards()).length, "ثاني دور: زر بس"); await shot("02-more");
  await page.click("#tfMore"); await sleep(200); let c = await cards(); must(c.length === 2 && /tester.*\+٢/.test(c[0]) && /tester.*١ من ١/.test(c[1]), "الزر يفتح الألقاب: " + c.join(" | "));
  // ينرفض الحقل الجديد: النتيجة تطلع والعد يكمّل بالجوال
  await page.evaluate(() => { const D = globalThis.__FBM.docs, set = D.set.bind(D); globalThis.__set = set; D.set = (k, v) => { if (/^rooms\/[^/]+$/.test(k) && v?.result?.log) throw new Error("permission-denied"); return set(k, v); }; });
  r = await turn({ [UID]: "f" }); must(r.phase === "tres" && !r.result.log, "لو انرفض العد النتيجة تطلع عادي"); c = await cards(); must(c.length === 2 && /tester.*٢ من ٢/.test(c[1]), "آخر اللفة تطلع لحالها: " + c.join(" | "));
  await page.evaluate(() => { const D = globalThis.__FBM.docs; D.set = globalThis.__set; });
  await shot("03-lap"); await page.$eval("#tfWa", e => e.scrollIntoView({ block: "end" })); await shot("04-lap2");
  must(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "بدون سكرول جانبي");
  must(r.scores[UID] === 4 && r.scores.fake0 === 1 && !r.scores.fake1, "النقاط مثل أول: " + JSON.stringify(r.scores));
  await page.click("#tfWa"); const m = decodeURIComponent((await page.evaluate(() => window.__wa.at(-1))).split("text=")[1]); console.log(m);
  must(m.includes("أقوى ممثل: *tester*") && m.includes("abdulrahman_alqah: خدع ٠، وعرف ٠ من ٢") && m.includes("?go=local&ref=tester"), "رسالة الواتساب");
  await put("", { public: true }, true); await sleep(300); must(!(await page.$("#tfWa")) && (await cards()).length === 2, "غرفة عامة: بدون واتساب"); await put("", { public: false }, true); await sleep(300); await clear();
  r = await turn({ fake0: "f", fake1: "t" }); must(JSON.stringify(r.result.log[UID]) === "[3,2,2,2]" && JSON.stringify(r.result.log.fake0) === "[1,1,1,2]", "العد يكمّل من نسخة الجوال: " + JSON.stringify(r.result.log));
  await page.evaluate(async () => { const m = await import("https://www.gstatic.com/__fbmock.js"), D = globalThis.__FBM.docs, p = [...D.keys()].find(k => /^rooms\/[^/]+$/.test(k)), pl = { ...D.get(p).players }; delete pl.fake0; await m.updateDoc(m.doc({ type: "db" }, p), { players: pl }); }); await sleep(400); await clear(); await page.click("#tfMore").catch(() => {}); await sleep(200);
  must(!(await page.$eval(".lt-list", e => e.textContent)).includes("سعود"), "اللي طلع من الغرفة ما يطلع بالألقاب");
} else if (SC === "whofun") {
  // مين قالها أونلاين: جولة كاملة، بعدها تصويت «أطرف جواب» من الكل ورسالة الواتساب، والنقاط ما تتغير
  const must = (ok, t) => { console.log(ok ? "✓" : "✗", t); if (!ok) errors.push(t); };
  const put = (sub, data, upd) => page.evaluate(async ([sub, data, upd]) => { const m = await import("https://www.gstatic.com/__fbmock.js"), p = [...globalThis.__FBM.docs.keys()].find(k => /^rooms\/[^/]+$/.test(k)), d = m.doc({ type: "db" }, p + sub); await (upd ? m.updateDoc(d, data) : m.setDoc(d, data)); }, [sub, data, upd]);
  const doc = () => page.evaluate(() => { const D = globalThis.__FBM.docs, p = [...D.keys()].find(k => /^rooms\/[^/]+$/.test(k)); return JSON.parse(JSON.stringify(D.get(p))); });
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  await page.evaluate(() => { window.__wa = []; window.open = u => { window.__wa.push(u); return {}; }; window.__rawqTest.createRoom("who"); }); await sleep(1200); await unsheet();
  await put("", { "players.fake0": { name: "سعود", at: Date.now() }, "players.fake1": { name: "abdulrahman_alqah", at: Date.now() + 1 } }, true); await sleep(400); await unsheet();
  const play = async () => {
    await page.click("#start, #again"); await sleep(600); await unsheet(); let r = await doc();
    await put("/priv/fake0", { round: r.round, text: "نمت بالدوام والمدير يسولف معي" }); await put("/priv/fake1", { round: r.round, text: "كبسة أمي، ومستعد أمشي لها من الرياض لين جدة مشي بدون ما أوقف ولا دقيقة" });
    await page.fill("#wIn", "كرك"); await page.click("#wF .btn"); await sleep(700);
    for (let i = 0; i < 3; i++) {
      r = await doc(); const a = r.wlist[i] === "كرك" ? UID : r.wlist[i].startsWith("نمت") ? "fake0" : "fake1";
      for (const u of ["fake0", "fake1"]) await put("/votes/" + u, { round: r.round, i, target: u === "fake0" ? "fake1" : "fake0" });
      await page.click(`[data-vote="${a === "fake0" ? "fake0" : "fake1"}"]`); await sleep(200); await page.click("#wShow"); await sleep(300); await page.click("#wNext"); await sleep(300);
    }
    await sleep(500); await page.evaluate(() => document.querySelectorAll(".wincard-bg,.sheet-bg").forEach(e => e.remove())); return doc();
  };
  const clear = () => page.evaluate(() => document.querySelectorAll(".wincard-bg,.sheet-bg").forEach(e => e.remove()));
  let r = await play(); must(r.phase === "wres", "وصلت النتيجة"); const sc = JSON.stringify(r.scores);
  const K = t => r.wlist.findIndex(x => x.startsWith(t)), st = k => page.$eval(`[data-wf="${k}"]`, e => ({ p: e.getAttribute("aria-pressed"), d: e.disabled, top: e.classList.contains("top"), t: e.textContent }));
  for (const k of [0, 1, 2]) { const s = await st(k); must(s.p === "false" && !s.top && !s.t.includes("😂"), "أصوات التخمين ما تنحسب هنا " + k); }
  must((await st(K("كرك"))).d && (await st(K("كرك"))).t.includes("جوابك"), "جوابي ما ينضغط"); await shot("02-res");
  await page.click(`[data-wf="${K("نمت")}"]`); await sleep(300); let s = await st(K("نمت")); must(s.p === "true" && s.top && s.t.includes("😂 ١"), "صوتي انحسب");
  await page.click(`[data-wf="${K("كبسة")}"]`); await sleep(300); must((await st(K("كبسة"))).p === "true" && !(await st(K("نمت"))).top, "غيّرت رأيي: صوت واحد بس");
  await put("/votes/fake1", { round: r.round, target: "b" + K("نمت") }); await sleep(200); must((await st(K("كبسة"))).top && (await st(K("نمت"))).top, "تعادل: الاثنين");
  await put("/votes/fake0", { round: r.round, target: "b" + K("نمت") }); await sleep(200); must((await st(K("نمت"))).t.includes("😂 ١") && !(await st(K("نمت"))).t.includes("٢"), "اللي يصوت لنفسه ما ينحسب");
  await put("/votes/fake0", { round: r.round, target: "b" + K("كبسة") }); await sleep(200); s = await st(K("كبسة")); must(s.top && s.t.includes("😂 ٢") && !(await st(K("نمت"))).top, "الأطرف واحد");
  await put("/votes/fake0", { round: r.round, target: "b99" }); await put("/votes/stranger", { round: r.round, target: "b0" }); await sleep(200); must((await page.$$eval("[data-wf] small", L => L.filter(e => e.textContent.includes("😂")).length)) === 2, "رقم غلط وواحد برا الجولة ما ينحسبون");
  await put("/votes/fake0", { round: r.round, target: "b" + K("كبسة") }); await sleep(200); await clear(); await shot("03-fun"); must(await wide(), "بدون سكرول جانبي");
  await page.click("#wWa"); const m = decodeURIComponent((await page.evaluate(() => window.__wa.at(-1))).split("text=")[1]); console.log(m);
  must(m.split("\n").filter(x => x.startsWith("😂")).length === 1 && m.includes("😂 «كبسة") && m.includes("?go=local&ref=tester"), "رسالة الواتساب");
  must(JSON.stringify((await doc()).scores) === sc, "النقاط ما تغيّرت");
  await put("", { public: true }, true); await sleep(300); must(!(await page.$("#wWa")), "غرفة عامة: بدون زر واتساب"); await put("", { public: false }, true); await sleep(300); await clear();
  r = await play(); must(r.phase === "wres" && (await page.$$('[data-wf][aria-pressed="true"], .wf.top')).length === 0, "الجولة الثانية تبدأ بدون أصوات");
} else if (SC === "kstar") {
  // كمّل الكلمة أونلاين: نقاط كل لاعب ونجم الجولة وأقوى لقطة، والثأر بنفس الفرق، وفوز السهرة
  const must = (ok, t) => { console.log(ok ? "✓" : "✗", t); if (!ok) errors.push(t); };
  const run = (fn, a) => page.evaluate(async ([fn, a]) => { const m = await import("https://www.gstatic.com/__fbmock.js"); const p = [...globalThis.__FBM.docs.keys()].find(k => /^rooms\/[^/]+$/.test(k)); return (0, eval)("(" + fn + ")")(m, p, a); }, [fn.toString(), a]);
  const upd = o => run((m, p, o) => m.updateDoc(m.doc({ type: "db" }, p), o), o);
  const doc = () => page.evaluate(() => { const D = globalThis.__FBM.docs, p = [...D.keys()].find(k => /^rooms\/[^/]+$/.test(k)); return JSON.parse(JSON.stringify({ ...D.get(p), W: D.get(p + "/hidden/kal")?.word })); });
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), txt = s => page.$eval(s, e => e.textContent);
  let seq = Date.now();
  const say = async t => { const r = await doc();
    if (r.k.turn === UID) { await page.fill("#kIn", t); await page.click("#kF .btn"); } else await run((m, p, x) => m.setDoc(m.doc({ type: "db" }, p + "/kmoves/" + x.u), { round: x.round, t: x.t, seq: x.seq }), { u: r.k.turn, round: r.round, t, seq: ++seq });
    for (let i = 0; i < 60; i++) { await sleep(50); const n = await doc(); if (n.round !== r.round || n.phase !== "kq") { await sleep(60); return n; } } must(false, "الدور علّق"); return doc(); };
  const next = async () => { await page.click("#kNext"); await sleep(300); return doc(); };
  await page.evaluate(() => { window.__wa = []; window.open = u => { window.__wa.push(u); return {}; }; window.__rawqTest.createRoom("kal"); new MutationObserver(() => document.querySelectorAll(".wincard-bg").forEach(e => e.remove())).observe(document.body, { childList: true }); }); await sleep(1200); await unsheet();
  await upd({ "players.fake0": { name: "سعود", at: Date.now() + 1e3 }, "players.fake1": { name: "abdulrahman_alqah", at: Date.now() + 2e3 }, "players.fake2": { name: "نورة", at: Date.now() + 3e3 }, kSecs: 30 }); await sleep(500); await unsheet();
  await page.click("#start"); await sleep(800); await unsheet();
  let r = await doc(); const teams = JSON.stringify(r.k.teams), mine = { p: {}, w: {} };
  // win: الفريق اللي نبيه يفوز (يقول الكلمة كاملة)، والثاني يغلط. نعد النقاط من برا ونقارنها
  const game = async win => {
    mine.p = {}; mine.w = {}; let shotH = 0;
    for (let g = 0; g < 200 && r.phase !== "kend"; g++) {
      if (r.phase === "kres") { r = await next(); continue; }
      const u = r.k.turn, t = r.k.team, was = r.k.pts[t], left = r.k.mask.filter(c => !c).length, one = g % 5 === 0;
      r = await say(t !== win ? "ظظظ" : one ? [...r.W][r.k.mask.findIndex(c => !c)] : r.W);
      const d = r.k.pts[t] - was; if (d) mine.p[u] = (mine.p[u] || 0) + d; if (r.phase === "kres" && r.result.u === u) mine.w[u] = (mine.w[u] || 0) + 1; if (t === win && !one && left > 1) shotH = Math.max(shotH, left);
    }
    await sleep(400); must(r.phase === "kend" && r.result.win === win, "خلصت وفاز " + win);
    const P = Object.fromEntries(Object.entries(r.k.st).map(([u, x]) => [u, x.p])), srt = o => JSON.stringify(Object.entries(o).sort());
    must(srt(P) === srt(mine.p) && Object.values(P).reduce((a, b) => a + b, 0) === r.k.pts.r + r.k.pts.b, "نقاط كل لاعب مضبوطة"); must(Object.entries(r.k.st).every(([u, x]) => x.w === (mine.w[u] || 0)), "كلمات كل لاعب مضبوطة"); must(r.k.shot?.h === shotH, "أقوى لقطة: " + shotH);
  };
  must(r.k.team === "r" && r.k.ser.r === 0, "الأحمر يبدأ أول مرة"); await game("r");
  must(await page.$("#kStar") && !(await page.$("#kSer")), "نجم الجولة طلع، وبدون سلسلة من أول جولة"); console.log(await txt("#kStar")); must(r.k.ser.r === 1 && r.k.ser.b === 0, "انحسب الفوز"); await shot("02-star"); must(await wide(), "بدون سكرول جانبي");
  await page.click("#kWa"); let m = decodeURIComponent((await page.evaluate(() => window.__wa.at(-1))).split("text=")[1]); console.log(m); must(m.includes("فاز الفريق الأحمر") && m.includes("نجم الجولة") && m.includes("?go=local&ref=tester") && !m.includes("undefined") && !m.includes("فوز السهرة"), "رسالة الواتساب");
  const sc = JSON.stringify(r.scores); await page.click("#kAgain"); await sleep(500); r = await doc();
  must(r.phase === "kq" && r.k.team === "b" && JSON.stringify(r.k.teams) === teams && !Object.keys(r.k.st).length && !r.k.shot && r.k.pts.r === 0, "الثأر: نفس الفرق والأزرق يبدأ والعداد من جديد"); must(JSON.stringify(r.scores) === sc, "النقاط ما تغيّرت");
  await game("b"); must(r.k.ser.r === 1 && r.k.ser.b === 1 && (await txt("#kSer")).includes("الأحمر ١، والأزرق ١"), "فوز السهرة ١-١"); await shot("03-series"); await page.screenshot({ path: path.join(OUT, "03-full.png"), fullPage: true }); must(await wide(), "بدون سكرول جانبي");
  await upd({ public: true }); await sleep(300); must(!(await page.$("#kWa")) && await page.$("#kStar"), "غرفة عامة: بدون زر واتساب"); await upd({ public: false }); await sleep(800);
  // تعادل، ونسخة قديمة من المضيف بدون الحقول الجديدة
  const keep = r.k; await upd({ result: { win: "" } }); await sleep(800); must((await txt("#kAgain")).includes("تحسمها"), "تعادل: جولة تحسمها");
  const old = { ...keep }; for (const f of ["st", "shot", "ser", "first"]) delete old[f]; await upd({ k: old }); await sleep(800); must(!(await page.$("#kStar")) && !(await page.$("#kWa")) && await page.$("#kAgain"), "مضيف بنسخة قديمة: الشاشة تمشي بدون نجم");
  // الرجوع للغرفة ونفس الفرق: السلسلة تكمّل. وواحد يدخل: تبدأ من جديد
  await upd({ k: keep }); await sleep(800); await page.click("#lobby"); await sleep(500); await unsheet(); await page.click("#start"); await sleep(600); r = await doc(); must(r.phase === "kq" && r.k.ser.r === 1 && r.k.ser.b === 1 && r.k.team === "r", "من اللوبي بنفس الفرق: السلسلة تكمّل");
  await upd({ phase: "kend", result: { win: "r" }, "players.fake3": { name: "فهد", at: Date.now() + 4e3 } }); await sleep(900); await page.click("#kAgain"); await sleep(600); r = await doc(); must(r.phase === "kq" && r.k.teams.fake3 && r.k.ser.r + r.k.ser.b === 0 && Object.entries(JSON.parse(teams)).every(([u, t]) => r.k.teams[u] === t), "دخل لاعب جديد: الباقين بفرقهم، والسلسلة من جديد");
} else if (SC === "kstuck") {
  // كمّل الكلمة أونلاين: بعد ٤ أدوار بدون فايدة ينكشف حرف بدون نقاط، ولو ما بقى غيره تنكشف الكلمة وما ياخذها أحد
  const must = (ok, t) => { console.log(ok ? "✓" : "✗", t); if (!ok) errors.push(t); };
  const run = (fn, a) => page.evaluate(async ([fn, a]) => { const m = await import("https://www.gstatic.com/__fbmock.js"); const p = [...globalThis.__FBM.docs.keys()].find(k => /^rooms\/[^/]+$/.test(k)); return (0, eval)("(" + fn + ")")(m, p, a); }, [fn.toString(), a]);
  const upd = o => run((m, p, o) => m.updateDoc(m.doc({ type: "db" }, p), o), o);
  const doc = () => page.evaluate(() => { const D = globalThis.__FBM.docs, p = [...D.keys()].find(k => /^rooms\/[^/]+$/.test(k)); return JSON.parse(JSON.stringify({ ...D.get(p), W: D.get(p + "/hidden/kal")?.word })); });
  let seq = Date.now();
  // يلعب اللي عليه الدور (أنا من الخانة، والوهميين من القاعدة)، وينتظر لين يتغير الدور أو تخلص الكلمة
  const say = async t => { const r = await doc();
    if (r.k.turn === UID) { await page.fill("#kIn", t); await page.click("#kF .btn"); } else await run((m, p, x) => m.setDoc(m.doc({ type: "db" }, p + "/kmoves/" + x.u), { round: x.round, t: x.t, seq: x.seq }), { u: r.k.turn, round: r.round, t, seq: ++seq });
    for (let i = 0; i < 60; i++) { await sleep(50); const n = await doc(); if (n.round !== r.round || n.phase !== "kq") { await sleep(60); return n; } } must(false, "الدور علّق"); return doc(); };
  const open = r => r.k.mask.filter(Boolean).length, wide = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  await page.evaluate(() => window.__rawqTest.createRoom("kal")); await sleep(1200); await unsheet();
  await upd({ "players.fake0": { name: "سعود", at: Date.now() }, "players.fake1": { name: "نورة", at: Date.now() + 1 }, kSecs: 30 }); await sleep(500); await unsheet();
  await page.click("#start"); await sleep(800); await unsheet();
  let r = await doc(), frees = 0, shotDone = false; must(r.phase === "kq" && r.k.miss === 0, "بدت");
  for (let g = 0; g < 14 && r.phase === "kq"; g++) {
    const a = r; for (let i = 0; i < 3; i++) r = await say("ظظظ"); must(open(r) === open(a) && r.k.miss === 3, "بعد ٣: ما انكشف شي");
    const b = r; r = await say("ظظظ");
    if (r.phase === "kq") { frees++; must(open(r) > open(b) && r.k.miss === 0 && r.k.team !== b.k.team && r.k.feed.at(-1).free, "بعد ٤: انكشف حرف، والدور كمّل"); must((await page.$eval(".kfeed", e => e.textContent)).includes("انكشف حرف"), "السطر طالع"); if (!shotDone) { shotDone = true; await shot("02-free"); must(await wide(), "بدون سكرول جانبي"); } }
  }
  must(r.phase === "kres" && r.result.team === "" && r.result.word === r.W && r.k.pts.r + r.k.pts.b === 0 && r.k.won.r + r.k.won.b === 0, "آخر حرف: انكشفت الكلمة وما أخذها أحد (انكشف قبلها " + frees + ")");
  must((await page.$eval(".card .hint", e => e.textContent)).includes("محد عرفها"), "شاشة محد عرفها"); await shot("03-none"); must(await wide(), "بدون سكرول جانبي");
  await page.click("#kNext"); await sleep(400); r = await doc(); must(r.phase === "kq" && r.k.idx === 2 && r.k.miss === 0 && !r.k.feed.length, "الكلمة الجاية عادي");
  // حرف صح يصفّر العداد، والكلمة الصح تنحسب مثل أول
  for (let i = 0; i < 3; i++) r = await say("ظظظ"); const hid = r.k.mask.findIndex(c => !c); r = await say([...r.W][hid]);
  if (r.phase === "kq") must(r.k.miss === 0 && !r.k.feed.some(f => f.free), "الحرف الصح يصفّر العداد");
  if (r.phase === "kq") { const left = r.k.mask.filter(c => !c).length, t = r.k.team, was = r.k.pts[t]; r = await say(r.W); must(r.phase === "kres" && r.result.team === t && r.k.pts[t] === was + left + 3, "الكلمة كاملة: نقاطها مثل أول"); must((await page.$eval(".card .hint", e => e.textContent)).includes("كمّلها"), "شاشة مين كمّلها"); }
  // اللي ما يرد: وقته يخلص وينحسب دور بدون فايدة
  await page.click("#kNext"); await sleep(400); r = await doc(); await upd({ k: { ...r.k, miss: 3, deadline: Date.now() - 2000 } }); await sleep(1200); r = await doc(); must(r.phase === "kres" ? r.result.team === "" : r.k.miss === 0 && r.k.feed[0].to && r.k.feed[1].free, "خلص الوقت: ينحسب وينكشف حرف");
  // لين النهاية
  for (let g = 0; g < 60 && r.phase !== "kend"; g++) { if (r.phase === "kres") { await page.click("#kNext"); await sleep(300); r = await doc(); } else r = await say(r.W); }
  must(r.phase === "kend", "وصلت النهاية"); await sleep(400); await shot("04-end");
} else if (SC === "hsame") {
  // إنسان حيوان: نفس الجواب بكتابتين (جازان/جيزان) مكرر ٥، والمختلف ١٠، والإلغاء يعيد الحساب
  const must = (ok, t) => { console.log(ok ? "✓" : "✗", t); if (!ok) errors.push(t); };
  const run = (fn, a) => page.evaluate(async ([fn, a]) => { const m = await import("https://www.gstatic.com/__fbmock.js"); const p = [...globalThis.__FBM.docs.keys()].find(k => /^rooms\/[^/]+$/.test(k)); return (0, eval)("(" + fn + ")")(m, p, a); }, [fn.toString(), a]);
  const upd = o => run((m, p, o) => m.updateDoc(m.doc({ type: "db" }, p), o), o), ans = (u, round, a) => run((m, p, x) => m.setDoc(m.doc({ type: "db" }, p + "/answers/" + x.u), { round: x.round, a: x.a, done: false }), { u, round, a });
  const doc = () => page.evaluate(() => { const D = globalThis.__FBM.docs; return JSON.parse(JSON.stringify(D.get([...D.keys()].find(k => /^rooms\/[^/]+$/.test(k))))); });
  await page.evaluate(() => localStorage.setItem("jalsa:hhnjX", "[4,5]")); await page.evaluate(() => window.__rawqTest.createRoom("hhnj")); await sleep(1200); await unsheet();
  await upd({ "players.fake0": { name: "سعود", at: Date.now() }, "players.fake1": { name: "نورة", at: Date.now() + 1 } }); await sleep(600); await unsheet();
  await page.click("#start"); await sleep(800); await unsheet(); await upd({ letter: "ج" }); await sleep(500);
  let r = await doc(); const mine = ["جاسم", "جمل", "جزر", "جوال", "جازان", "جبن"];
  for (let i = 0; i < 6; i++) await page.fill("#h" + i, mine[i]);
  await ans("fake0", r.round, ["جابر", "جاموس", "الجزرة", "جرس", "جيزان", "جبنة"]); await ans("fake1", r.round, ["جمانة", "جراد", "جوافة", "جدار", "جدة", "جريش"]);
  await page.click("#hDone"); await page.waitForFunction(() => window.__rawqTest.phase() === "hres", null, { timeout: 9000 }); r = await doc(); const R = r.result.rows;
  must(R[UID].p.join() === "10,10,5,10,5,5", "نقاطي: " + R[UID].p); must(R.fake0.p.join() === "10,10,5,10,5,5", "سعود: " + R.fake0.p); must(R.fake1.p.join() === "10,10,10,10,10,10", "نورة: " + R.fake1.p);
  await sleep(2500); await page.evaluate(() => document.getElementById("winCard")?.remove()); await unsheet(); await page.$eval(".htable", e => e.scrollIntoView()); await shot("02-hsame");
  await page.$eval(".hlegend", e => e.scrollIntoView({ block: "center" })); await shot("03-hsame-legend"); must(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, "بدون سكرول جانبي");
  await page.click('[data-rej="fake0|4"]'); await sleep(400); must((await doc()).result.rows[UID].p[4] === 10, "ألغينا جيزان: جازان ترجع ١٠");
} else if (SC === "asia") {
  // كأس آسيا (انأجلت لـ٢٣ ديسمبر ٢٠٢٧): بطاقة العد التنازلي ما تطلع قبل البطولة بأكثر من ٣٠ يوم، تمشي مع التاريخ وتختفي بعد النهائي، وزرها يفتح غرفة الدخيل على الفئة، وتلعب كلمة منها
  const { WORDS } = await import(path.join(HERE, "../../content.js"));
  const CAT = "كأس آسيا ٢٠٢٧ 🏆", must = (ok, t) => { console.log(ok ? "✓" : "✗", t); if (!ok) errors.push(t); };
  const doc = re => page.evaluate(re => { const k = [...globalThis.__FBM.docs.keys()].find(k => new RegExp(re).test(k)); return k && globalThis.__FBM.docs.get(k); }, re);
  const at = async d => { await page.evaluate(t => { const R = window.__RD ||= Date; const off = t - R.now(); window.Date = class extends R { constructor(...a) { a.length ? super(...a) : super(R.now() + off); } static now() { return R.now() + off; } }; window.__rawqTest.go("home"); }, Date.parse(d + "T09:00:00Z")); await sleep(250); await unsheet(); return page.$eval(".h-asia b", e => e.textContent).catch(() => null); };
  const keep = Date.now();
  for (const [d, t] of [["2026-12-28", null], ["2027-01-07", null], ["2027-11-22", null], ["2027-11-23", "٣٠ يوم"], ["2027-12-20", "٣ أيام"], ["2027-12-21", "يومين"], ["2027-12-22", "بكرة"], ["2027-12-23", "شغالة"], ["2028-01-21", "شغالة"], ["2028-01-22", null]]) { const g = await at(d); must(t ? g?.includes(t) : g === null, d + ": " + g); }
  await at("2027-12-01"); // التأجيل: البطاقة ما تطلع الحين، نجرّبها بتاريخ قبل البطولة الجديدة
  must(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, "بدون سكرول جانبي");
  await page.$eval(".h-asia", e => e.scrollIntoView({ block: "center" })); await shot("02-asia-home");
  await page.click("#asiaGo"); await sleep(1200); await unsheet();
  const rm = await doc("^rooms/[^/]+$"); must(rm?.cat === CAT && rm.game === "imp" && !rm.public, "الغرفة انفتحت خاصة على الفئة");
  await page.evaluate(() => document.querySelector(".lob-set").open = true); await page.$eval("[data-cat]", e => e.scrollIntoView({ block: "center" })); await shot("03-asia-lobby");
  await page.evaluate(async () => { const m = await import("https://www.gstatic.com/__fbmock.js"); const p = [...globalThis.__FBM.docs.keys()].find(k => /^rooms\/[^/]+$/.test(k)); await m.updateDoc(m.doc({ type: "db" }, p), { "players.fake0": { name: "سعود", at: Date.now() }, "players.fake1": { name: "نورة", at: Date.now() + 1 } }); });
  await sleep(700); await unsheet(); await page.click("#start"); await sleep(1000);
  const h = await doc("/hidden/answer$"); must(h?.cat === CAT && WORDS[CAT].includes(h.word), "الكلمة من الفئة: " + h?.word); await shot("04-asia-play");
  await page.evaluate(() => window.__rawqTest.go("home")); await sleep(400); await unsheet(); await page.click("#asiaHide"); await sleep(300); must(!(await page.$(".h-asia")), "× يخفي البطاقة");
} else if (SC === "hid") {
  // الدخيل «ما يدري 🎭»: القائمة سليمة، كلمتين قريبة من نفس المجموعة، البطاقات كلها بنفس الشكل، أونلاين وبالجوال الواحد، والعادي ما تغيّر
  const { WORDS, IMPSIM } = await import(path.join(HERE, "../../content.js"));
  const must = (ok, t) => { console.log(ok ? "✓" : "✗", t); if (!ok) errors.push(t); };
  const doc = pre => page.evaluate(pre => { const k = [...globalThis.__FBM.docs.keys()].filter(k => new RegExp(pre).test(k)); return k.map(x => globalThis.__FBM.docs.get(x)); }, pre);
  const upd = o => page.evaluate(async o => { const m = await import("https://www.gstatic.com/__fbmock.js"); const p = [...globalThis.__FBM.docs.keys()].find(k => /^rooms\/[^/]+$/.test(k)); await m.updateDoc(m.doc({ type: "db" }, p), o); }, o);
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const groups = Object.entries(IMPSIM).flatMap(([c, g]) => g.split("|").map(x => ({ c, w: x.split(",") })));
  const near = (a, b) => a !== b && groups.some(g => g.w.includes(a) && g.w.includes(b));
  must(Object.keys(WORDS).every(c => IMPSIM[c]) && groups.every(g => g.w.length > 1 && g.w.every(w => WORDS[g.c]?.includes(w))), "كل الفئات لها مجموعات وكل كلمة موجودة في فئتها");
  must(Object.keys(IMPSIM).every(c => { const f = IMPSIM[c].split(/[|,]/); return new Set(f).size === f.length; }), "ما فيه كلمة مكررة بنفس الفئة");
  // بالجوال الواحد
  const deal = async () => { const cards = [];
    while (await page.$("#pc")) { await page.click("#pc"); await sleep(40); cards.push(await page.$eval(".card", e => ({ cls: e.className, w: e.querySelector(".big").textContent, h: e.querySelector(".hint").textContent }))); await page.click("#nx"); await sleep(40); } return cards; };
  await page.evaluate(() => { localStorage.setItem("jalsa:cat", JSON.stringify("عشوائي")); window.__rawqTest.go("l-imp"); }); await sleep(500); await unsheet();
  await page.click("#go"); await sleep(100); let c = await deal();
  must(c.filter(x => x.cls.includes("imposter")).length === 1 && new Set(c.map(x => x.w)).size === 2, "العادي على حاله: دخيل واحد يشوف «أنت الدخيل»");
  await page.evaluate(() => window.__rawqTest.go("l-imp")); await sleep(200); await page.click('[data-hid="1"]'); await sleep(200);
  must(await page.$eval('[data-hid="1"]', e => e.getAttribute("aria-pressed")) === "true", "الاختيار يثبت"); must(await wide() <= 0, "بدون سكرول جانبي"); await shot("02-hid-local");
  const pairs = []; let good = true;
  for (let r = 0; r < 40; r++) {
    await page.evaluate(() => window.__rawqTest.go("l-imp")); await sleep(60); await unsheet(); await page.click("#go"); await sleep(60);
    if (!r) { await page.click("#pc"); await sleep(400); await shot("03-hid-card"); const x = await page.$eval(".card", e => ({ cls: e.className, w: e.querySelector(".big").textContent, h: e.querySelector(".hint").textContent })); await page.click("#nx"); c = [x, ...await deal()]; } else c = await deal();
    const cnt = {}; c.forEach(x => cnt[x.w] = (cnt[x.w] || 0) + 1); const [a, b] = Object.entries(cnt).sort((x, y) => y[1] - x[1]);
    if (c.some(x => x.cls !== c[0].cls || x.h !== c[0].h) || !b || b[1] !== 1 || Object.keys(cnt).length !== 2 || !near(a[0], b[0])) { good = false; console.log("خطأ:", JSON.stringify(c)); }
    pairs.push(a[0] + "/" + b[0]);
    if (!r) { await shot("04-hid-play"); await page.click("#rv"); await page.waitForSelector("[data-iv]"); await page.click('[data-iv="-1"]'); await page.click("#op"); await page.waitForSelector("[data-io]"); await sleep(300); const t = await page.$eval(".card", e => e.textContent); must(t.includes(b[0]) && !t.includes("كلمتكم كانت"), "النتيجة توري كلمة الدخيل وتخبي كلمة الشلة لين يخمّن"); await shot("05-hid-res"); await page.click("#gn"); await sleep(200); must((await page.$eval(".card", e => e.textContent)).includes("كلمتكم كانت: " + a[0]), "بعد التخمين تطلع كلمة الشلة"); await shot("06-hid-res2"); }
  }
  console.log(pairs.join("، ")); must(good, "٤٠ جولة: واحد بس كلمته غير وقريبة، وكل البطاقات بنفس الشكل والنص");
  must(new Set(pairs.map(p => p.split("/")[0])).size === 40, "كلمة الشلة ما تتكرر في ٤٠ جولة");
  // أونلاين
  await page.evaluate(() => window.__rawqTest.createRoom("imp")); await sleep(1200); await unsheet();
  await upd({ "players.fake0": { name: "سعود", at: Date.now() }, "players.fake1": { name: "نورة", at: Date.now() + 1 }, "players.fake2": { name: "فهد", at: Date.now() + 2 } }); await sleep(700); await unsheet();
  await page.click(".lob-set summary"); await sleep(100); await page.click('[data-imps="1"]'); await sleep(400); must(await page.$eval(".lob-set", e => e.open), "الإعدادات ما تتسكر بعد الاختيار");
  await page.evaluate(() => document.querySelector(".lob-set").open = true); await page.click('[data-hid="1"]'); await sleep(200);
  await page.$eval("[data-hid]", e => e.scrollIntoView({ block: "center" })); await shot("07-hid-lobby"); must(await wide() <= 0, "اللوبي بدون سكرول جانبي");
  await page.click("#start"); await sleep(1000); await unsheet();
  const sec = await doc("/secrets/"), [ans] = await doc("/hidden/answer$"), [rm] = await doc("^rooms/[^/]+$");
  must(sec.length === 4 && sec.every(s => s.role === "word" && s.hid && Object.keys(s).join() === Object.keys(sec[0]).join()) && sec.filter(s => s.word === ans.word2).length === 1 && sec.filter(s => s.word === ans.word).length === 3 && near(ans.word, ans.word2), "الأسرار كلها بنفس الشكل، وواحد كلمته غير: " + ans.word + "/" + ans.word2);
  must(!JSON.stringify(rm).includes(ans.word2) && !("imps" in (rm.result || {})), "الغرفة ما تفضح شي قبل الكشف");
  await page.click("#secretCard"); await sleep(400); await shot("08-hid-online"); await page.click("#next"); await sleep(400); await shot("09-hid-discuss");
  await page.click("#next"); await sleep(400); await page.click("#reveal"); await sleep(200); if (await page.$("#reveal")) await page.click("#reveal"); await sleep(900);
  const [r1] = await doc("^rooms/[^/]+$"); must(r1.phase === "result" && r1.result.word2 === ans.word2, "النتيجة فيها كلمة الدخيل"); await unsheet(); await shot("10-hid-result");
  await page.click("#guessed"); await sleep(500); must((await page.$eval(".card", e => e.textContent)).includes("كلمتكم كانت: " + ans.word), "تخمين الدخيل يكشف كلمة الشلة");
  await page.evaluate(() => localStorage.setItem("jalsa:impHid", "0")); await sleep(2500); await shot("11-hid-wincard"); await page.evaluate(() => document.getElementById("winCard")?.remove()); await unsheet(); await page.click("#again"); await sleep(1000);
  const s2 = await doc("/secrets/"), [a2] = await doc("/hidden/answer$"); must(s2.filter(s => s.role === "imp").length === 1 && s2.every(s => !s.hid) && !a2.word2 && !(await doc("^rooms/[^/]+$"))[0].result, "رجعنا العادي: مثل أول");
} else if (SC === "impq") {
  // الدخيل: «💡 وش أسأل؟» يطلع سؤال عام بدون ما يغيّر الغرفة، وما يبقى للجولة الجاية، وكل الأسئلة تطلع بدون تكرار
  const { IMPQ } = await import(path.join(HERE, "../../content.js")), seen = [];
  const room = () => page.evaluate(() => { const k = [...globalThis.__FBM.docs.keys()].find(k => /^rooms\/[^/]+$/.test(k)); return [k, JSON.stringify(globalThis.__FBM.docs.get(k))]; });
  const upd = o => page.evaluate(async o => { const m = await import("https://www.gstatic.com/__fbmock.js"); const p = [...globalThis.__FBM.docs.keys()].find(k => /^rooms\/[^/]+$/.test(k)); await m.updateDoc(m.doc({ type: "db" }, p), o); }, o);
  const ask = async () => { await page.click("#impQ"); await sleep(60); const t = await page.$eval(".impq b", e => e.textContent); seen.push(t); return t; };
  await page.evaluate(() => window.__rawqTest.createRoom("imp")); await sleep(1200); await unsheet();
  await upd({ "players.fake0": { name: "سعود", at: Date.now() }, "players.fake1": { name: "نورة", at: Date.now() + 1 } }); await sleep(800); await unsheet();
  await page.click("#start"); await sleep(1200); await unsheet(); await page.click("#next"); await sleep(600); await unsheet();
  if (await page.$(".impq:not([hidden])")) errors.push("السؤال طلع قبل ما يضغط");
  await shot("02-impq-before");
  const a = await room(); await ask(); await page.click("#peek"); await sleep(100); if (!(await page.$(".impq:not([hidden])"))) errors.push("السؤال اختفى بعد إعادة الرسم"); await ask(); const b = await room();
  if (a[1] !== b[1]) errors.push("الزر غيّر بيانات الغرفة");
  await shot("03-impq-online");
  await page.click("#next"); await sleep(400); await upd({ phase: "discuss", round: JSON.parse(b[1]).round + 1 }); await sleep(500);
  if (await page.$(".impq:not([hidden])")) errors.push("سؤال الجولة اللي قبل بقى");
  await page.evaluate(() => { localStorage.setItem("jalsa:lplayers", JSON.stringify(["باسل", "سعود", "نورة"])); window.__rawqTest.go("l-imp"); }); await sleep(600); await unsheet();
  await page.click("#go"); await sleep(200); while (await page.$("#pc")) { await page.click("#pc"); await sleep(80); await page.click("#nx"); await sleep(80); }
  while (seen.length < IMPQ.length) await ask();
  await shot("04-impq-local");
  console.log("أسئلة:", seen.length, "بدون تكرار:", new Set(seen).size);
  if (new Set(seen).size !== IMPQ.length || seen.some(q => !IMPQ.includes(q))) errors.push("الأسئلة تكررت أو ناقصة");
  if ((await page.$eval("#rv", e => e.getBoundingClientRect().bottom)) > await page.evaluate(() => innerHeight)) console.log("ملاحظة: زر الكشف تحت الشاشة");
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
  // مين الأكثر بالجوال الواحد: نعلّم القديمة «انلعبت» (أول ٣١٩) ونضغط «سؤال ثاني» لين تخلص الجديدة، لازم تطلع كلها بدون تكرار
  const { MOST } = await import(path.join(HERE, "../../content.js"));
  const OLD = 439, NEW = MOST.slice(OLD);
  await page.evaluate(ids => { localStorage.setItem("jalsa:seen:most", JSON.stringify(ids)); localStorage.setItem("jalsa:lplayers", JSON.stringify(["باسل", "سعود", "نورة"])); }, MOST.slice(0, OLD));
  await page.evaluate(() => window.__rawqTest.go("l-most")); await sleep(600); await unsheet(); await shot("02-most");
  const got = [];
  for (let k = 0; k < NEW.length; k++) { const t = await page.$eval(".card.prompt .mid", e => e.textContent); got.push(t.replace(/؟$/, "")); await page.click("#nx"); await sleep(40); }
  console.log("الجديدة:", NEW.length, "· طلع:", new Set(got).size, "مختلف · مثال:", got.slice(0, 3).join(" | "));
  if (new Set(got).size !== NEW.length || got.some(x => !NEW.includes(x))) errors.push("مين الأكثر: الجديدة ما طلعت صح");
  await unsheet(); await shot("03-most");
} else if (SC === "drawnew") {
  // ارسم وخمّن بالجوال الواحد: نعلّم القديمة «انلعبت» (أول ٤٩٠) ونضغط «كلمة ثانية» لين تخلص الجديدة، لازم تطلع كلها بدون تكرار
  const { DRAW } = await import(path.join(HERE, "../../content.js"));
  const OLD = 490, NEW = DRAW.slice(OLD);
  await page.evaluate(ids => { localStorage.setItem("jalsa:seen:draw", JSON.stringify(ids)); localStorage.setItem("jalsa:lplayers", JSON.stringify(["باسل", "سعود", "نورة"])); }, DRAW.slice(0, OLD));
  await page.evaluate(() => window.__rawqTest.go("l-draw")); await sleep(600); await unsheet(); await page.click("#pc"); await sleep(200); await shot("02-drawnew");
  const got = [];
  for (let k = 0; k < NEW.length; k++) { got.push(await page.$eval(".card.word .big", e => e.textContent)); await page.click("#nw"); await sleep(40); }
  console.log("الجديدة:", NEW.length, "· طلع:", new Set(got).size, "مختلف · مثال:", got.slice(0, 3).join(" | "));
  if (new Set(got).size !== NEW.length || got.some(x => !NEW.includes(x))) errors.push("ارسم وخمّن: الجديدة ما طلعت صح");
} else if (SC === "five") {
  // خمسة بعشر بالجوال الواحد: نعلّم القديمة «انلعبت» (أول ٤٥٠) ونضغط «فئة ثانية» لين تخلص الجديدة، لازم تطلع كلها بدون تكرار
  const { FIVE } = await import(path.join(HERE, "../../content.js"));
  const OLD = 450, NEW = FIVE.slice(OLD);
  await page.evaluate(ids => { localStorage.setItem("jalsa:seen:five", JSON.stringify(ids)); localStorage.setItem("jalsa:lplayers", JSON.stringify(["باسل", "سعود", "نورة"])); }, FIVE.slice(0, OLD));
  await page.evaluate(() => window.__rawqTest.go("l-five")); await sleep(600); await unsheet(); await shot("02-five");
  const got = [];
  for (let k = 0; k < NEW.length; k++) { got.push(await page.$eval(".card.prompt .mid", e => e.textContent)); await page.click("#sk"); await sleep(40); }
  console.log("الجديدة:", NEW.length, "· طلع:", new Set(got).size, "مختلف · مثال:", got.slice(0, 3).join(" | "));
  if (new Set(got).size !== NEW.length || got.some(x => !NEW.includes(x))) errors.push("خمسة بعشر: الجديدة ما طلعت صح");
  await page.click("#go"); await sleep(10600); await unsheet(); await shot("03-five");
} else if (SC === "draw") {
  const ok = (c, m) => { console.log(c ? "✓" : "✗", m); if (!c) errors.push(m); };
  // ١) متى نقول «قريب»
  for (const [t, w, want] of [["بطيح", "بطيخ", true], ["البطيخ", "بطيخ", false], ["بطخ", "بطيخ", true], ["بطييخ", "بطيخ", true], ["طبيخ", "بطيخ", true], ["موز", "بطيخ", false], ["باب", "بان", false], ["كاسة", "كاسة شاهي", true], ["تفاحة كبيرة", "تفاحة", true], ["شاحنة", "سيارة", false], ["", "بطيخ", false]])
    ok(await page.evaluate(([t, w]) => window.__rawqTest.near(t, w), [t, w]) === want, `«${t}» مع «${w}» = ${want}`);
  // ٢) أونلاين: أنا المضيف ومعي اثنين
  await page.evaluate(() => window.__rawqTest.createRoom("draw")); await sleep(1000); await unsheet();
  const M = 'https://www.gstatic.com/__fbmock.js';
  const code = await page.evaluate(() => [...globalThis.__FBM.docs.keys()].find(k => /^rooms\/[A-Z0-9]{5}$/.test(k)).slice(6));
  const D = p => page.evaluate(p => globalThis.__FBM.docs.get(p), p), up = o => page.evaluate(async ([M, c, o]) => { const m = await import(M); await m.updateDoc({ path: "rooms/" + c, type: "doc", id: c }, o); }, [M, code, o]);
  const guess = (u, round, text) => page.evaluate(async ([M, c, u, g]) => { const m = await import(M); await m.setDoc({ path: `rooms/${c}/guesses/${u}`, type: "doc", id: u }, g); }, [M, code, u, { round, text, seq: Date.now() }]);
  await up({ "players.p1": { name: "سعود", at: Date.now() + 1 }, "players.p2": { name: "نورة", at: Date.now() + 2 } }); await sleep(400); await unsheet();
  await page.click("#start"); await sleep(900); await unsheet();
  for (let k = 0; k < 3 && (await D("rooms/" + code)).drawer === UID; k++) { await page.click("#dEnd"); await page.click("#dEnd"); await sleep(600); await unsheet(); await page.click("#again"); await sleep(800); await unsheet(); }
  const r = await D("rooms/" + code), word = (await D(`rooms/${code}/hidden/draw`)).word, n = word.replace(/ /g, "").length, max = n < 3 ? 0 : n < 5 ? 1 : 2;
  const shown = () => page.$$eval("#dWord .dmask i.h", e => e.map(x => x.textContent)), slots = () => page.$$eval("#dWord .dmask i", e => e.map(x => x.textContent));
  console.log("الكلمة:", word, "· الرسام:", r.drawer);
  ok((await slots()).length === n && !(await shown()).length, "بالبداية: خانات بس بدون حروف"); await shot("02-start");
  await page.fill("#dGuess", "أكتب شي");
  await up({ deadline: Date.now() + 39000 }); await sleep(900); ok((await shown()).length === Math.min(1, max), "باقي ٤٠: حرف واحد");
  await up({ deadline: Date.now() + 19000 }); await sleep(900); const s = await slots(); ok(s.filter(Boolean).length === max, `باقي ٢٠: ${max}`);
  ok(s.every((c, i) => !c || c === [...word.replace(/ /g, "")][i]), "كل حرف بمكانه الصح"); ok(await page.inputValue("#dGuess") === "أكتب شي", "اللي يكتبه اللاعب ما انمسح");
  const g = r.drawer === "p1" ? "p2" : "p1"; // اللي يخمّن غير الرسام
  await guess(g, r.round, "مدري والله"); await sleep(300); await guess(g, r.round, word + "ه كبيرة"); await sleep(500);
  ok(await page.$$eval(".dfi", e => e.length) === 2, "التخمينين وصلوا");
  ok(await page.$$eval(".dfi.near", e => e.length) === (word.length >= 3 ? 1 : 0), "«قريب» على القريب بس"); await shot("03-hints");
  await guess(g, r.round, word); await sleep(500); ok(await page.$$eval(".dfi.ok", e => e.length) === 1, "الجواب الصح ينحسب");
  // الجولة الجاية تبدأ بدون حروف من اللي قبلها
  await page.click("#dEnd"); await page.click("#dEnd"); await sleep(600); await unsheet(); await page.click("#again"); await sleep(900); await unsheet();
  ok(!(await shown()).length, "الجولة الجديدة نظيفة");
  await page.evaluate(() => window.__rawqTest.leave()); await sleep(500); await unsheet();
  // ٣) بجوال واحد
  await page.evaluate(() => window.__rawqTest.go("l-draw")); await sleep(500); await unsheet(); await page.click("#pc"); const lw = await page.$eval(".card .big", e => e.textContent); await page.click("#go"); await sleep(400);
  const ls = () => page.$$eval("#lMask i.h", e => e.length), ln = lw.replace(/ /g, "").length;
  ok(await page.$$eval("#lMask i", e => e.length) === ln && !(await ls()), "بجوال واحد: الخانات"); await shot("04-local");
  await page.evaluate(() => { const d = Date.now; Date.now = () => d() + 61500; }); await sleep(600); ok(await ls() === (ln < 3 ? 0 : ln < 5 ? 1 : 2), "بجوال واحد: الحروف"); await shot("05-local-hints");
} else if (SC === "who") {
  // مين قالها بالجوال الواحد: نعلّم القديمة «انلعبت» (أول ٣١١) ونضغط «سؤال ثاني» لين تخلص الجديدة، لازم تطلع كلها بدون تكرار
  const { WHO } = await import(path.join(HERE, "../../content.js"));
  const OLD = 391, NEW = WHO.slice(OLD);
  await page.evaluate(ids => { localStorage.setItem("jalsa:seen:who", JSON.stringify(ids)); localStorage.setItem("jalsa:lplayers", JSON.stringify(["باسل", "سعود", "نورة"])); }, WHO.slice(0, OLD));
  await page.evaluate(() => window.__rawqTest.go("l-who")); await sleep(600); await unsheet(); await shot("02-who");
  for (let k = 0; k < NEW.length - 1; k++) { await page.click("#nq"); await sleep(30); }
  const seen = await page.evaluate(() => JSON.parse(localStorage.getItem("jalsa:seen:who") || "[]"));
  const got = seen.slice(OLD);
  console.log("الجديدة:", NEW.length, "· طلع:", new Set(got).size, "مختلف · مثال:", got.slice(0, 3).join(" | "));
  if (new Set(got).size !== NEW.length || got.some(x => !NEW.includes(x))) errors.push("مين قالها: الجديدة ما طلعت صح");
  await page.click("#pc"); await sleep(300); await unsheet(); await shot("03-who");
} else if (SC === "gpub") {
  // غرف وهمية: بلوت (وحدة ناقصها واحد، وحدة فيها واحد، وحدة ميتة، وحدة مليانة، وحدة طاردتك) وما فيه ولا غرفة أونو
  await page.evaluate(uid => { const D = globalThis.__FBM.docs, P = n => Object.fromEntries(Array.from({ length: n }, (_, i) => ["p" + n + i, { name: "لاعب" + i, at: 1 }]));
    const add = (c, n, o = {}) => D.set("rooms/" + c, { host: "p" + n + "0", hostName: "host", phase: "lobby", game: "bal", cat: "عشوائي", imps: 1, round: 0, players: P(n), scores: {}, public: true, listed: true, ping: Date.now(), ...o });
    // ٤٥ غرفة ميتة (صاحبها سكّر التطبيق وهي listed) قبل الحية بالترتيب: الاستعلام القديم (listed + limit 40) كان يقراها كلها ويغطي الحية
    for (let i = 0; i < 45; i++) add("0" + String(i).padStart(4, "0"), 3, { ping: Date.now() - 864e5 });
    add("AAAAA", 1); add("BBBBB", 3); add("CCCCC", 3, { ping: Date.now() - 9e5 }); add("DDDDD", 4); add("EEEEE", 3, { kicked: { [uid]: true } }); add("FFFFF", 1, { game: "jak", phase: "jak" }); }, UID);
  const open = async g => { await page.evaluate(() => window.__rawqTest.go("home")); await sleep(400); await unsheet(); await page.locator(`[data-game-card="${g}"]`).first().click(); await sleep(500); };
  const line = () => page.$eval("#gsPubS", e => e.textContent), mine = () => page.evaluate(uid => [...globalThis.__FBM.docs.entries()].filter(([k, v]) => /^rooms\/[A-Z0-9]{5}$/.test(k) && v.players?.[uid]).map(([k, v]) => ({ c: k.slice(6), g: v.game, pub: v.public, listed: v.listed, n: Object.keys(v.players).length })), UID);
  await open("five"); if (await page.$("#gsPub")) errors.push("الزر طلع في لعبة مو أونلاين");
  await open("bal"); await shot("02-bal"); const a = await line(); console.log("بلوت:", a); if (!a.includes("ناقصهم واحد")) errors.push("سطر البلوت غلط: " + a);
  await page.click("#gsPub"); await sleep(1200); await unsheet(); await shot("03-joined"); let m = await mine(); console.log("دخل:", JSON.stringify(m));
  if (m.length !== 1 || m[0].c !== "BBBBB" || m[0].n !== 4) errors.push("ما دخل الغرفة الصح");
  await open("uno"); if (await page.$("#gsPub")) errors.push("الزر طلع وهو داخل غرفة");
  await page.reload({ waitUntil: "domcontentloaded" }); await sleep(2500); await unsheet(); // صفحة جديدة = قاعدة جديدة بدون غرف
  await open("uno"); await shot("04-uno"); const u = await line(); console.log("أونو:", u); if (!u.includes("سوّ غرفة عامة")) errors.push("سطر الأونو غلط: " + u);
  await page.click("#gsPub"); await sleep(1200); await shot("05-created"); m = await mine(); console.log("سوّى:", JSON.stringify(m));
  if (m.length !== 1 || m[0].g !== "uno" || !m[0].pub || !m[0].listed) errors.push("ما سوّى غرفة عامة للأونو");
} else if (SC === "pals") {
  // ناس لعبت معهم: صديق، وواحد أرسلت له، وواحد أرسل لي، وثلاثة جدد (واحد غيّر يوزره، وواحد حذف حسابه)
  const D = f => page.evaluate(f, UID), reqs = () => D(() => [...globalThis.__FBM.docs.keys()].filter(k => k.startsWith("friendRequests/")).sort());
  await page.evaluate(async uid => { const D = globalThis.__FBM.docs, M = await import("https://www.gstatic.com/__fbmock.js"), db = {};
    for (const [u, n] of [["sadiq", "sadiq"], ["sentt", "sentt"], ["gotme", "gotme"], ["newa", "new_name"], ["newb", "fahad_99"], ["newc", "noura"]]) D.set("users/" + u, { username: n, xp: 300, stats: {}, owned: [] });
    await M.setDoc(M.doc(db, "friendships", "sadiq_" + uid), { members: ["sadiq", uid], at: M.serverTimestamp() });
    await M.setDoc(M.doc(db, "friendRequests", uid + "_sentt"), { from: uid, to: "sentt", fromName: "tester", toName: "sentt" });
    await M.setDoc(M.doc(db, "friendRequests", "gotme_" + uid), { from: "gotme", to: uid, fromName: "gotme", toName: "tester" }); }, UID);
  // جولة وحدة حقيقية في غرفة عامة: «مين الأكثر» توصل النتيجة
  await page.evaluate(() => window.__rawqTest.createRoom("most")); await sleep(900); await unsheet();
  const code = await page.evaluate(uid => [...globalThis.__FBM.docs.entries()].find(([k, v]) => /^rooms\/[A-Z0-9]{5}$/.test(k) && v.players?.[uid])[0], UID);
  const upd = o => page.evaluate(async ([c, o]) => { const M = await import("https://www.gstatic.com/__fbmock.js"); await M.updateDoc(M.doc({}, ...c.split("/")), o); }, [code, o]);
  const P = { sadiq: "sadiq", sentt: "sentt", gotme: "gotme", newa: "old_name", newb: "fahad_99", newc: "noura", gone: "gone" }, o = { public: true };
  Object.entries(P).forEach(([u, n], i) => { o["players." + u] = { name: n, at: Date.now() + i }; });
  o["players.guest1"] = { name: "ضيف", at: Date.now() + 50, g: true }; o["players.bot_1"] = { name: "بوت سعد", at: Date.now() + 51, g: true, bot: true };
  await upd(o); await sleep(400);
  const ids = [UID, ...Object.keys(P), "guest1", "bot_1"];
  await upd({ phase: "mresult", round: 1, prompt: "يتأخر", roundPlayers: ids, result: { tally: { newa: 3 }, votes: {} } });
  await sleep(4000); await shot("02-result"); if (await page.$("#palNudge")) errors.push("البطاقة طلعت فوق بطاقة الفايز");
  await page.evaluate(() => document.querySelectorAll(".wincard-bg,.sheet-bg").forEach(e => e.remove()));
  await page.waitForSelector("#palNudge", { timeout: 15000 }).catch(() => errors.push("البطاقة ما طلعت بعد الجولة"));
  await shot("03-nudge"); await page.click('#palNudge [data-pn="go"]'); await sleep(500); await shot("04-sheet");
  const ls = sel => page.$$eval(sel + " [data-pal]", L => L.map(e => e.dataset.pal)); let l = await ls("#gSheet"); console.log("في البطاقة:", l.join(" "));
  if (await page.$$eval("#gSheet [data-pal]", L => L.some(e => e.querySelector(".nm").offsetWidth < 60 || e.scrollWidth > e.clientWidth + 1))) errors.push("الأسماء مغطاة في البطاقة");
  if (l.sort().join() !== "gone,newa,newb,newc") errors.push("ناس غلط في البطاقة: " + l);
  await page.click('#gSheet [data-paladd="newa"]'); await sleep(300); await page.click('#gSheet [data-paladd="gone"]'); await sleep(300); await shot("05-sent");
  let q = await reqs(); console.log("الطلبات:", q.join(" ")); if (!q.includes("friendRequests/" + UID + "_newa") || q.some(k => k.includes("gone"))) errors.push("الطلب غلط: " + q);
  if ((await D(uid => globalThis.__FBM.docs.get("friendRequests/" + uid + "_newa").toName)) !== "new_name") errors.push("الاسم القديم انرسل");
  await unsheet(); await page.evaluate(() => window.__rawqTest.go("friends")); await sleep(500); await unsheet(); await shot("06-friends");
  l = await ls("#palBox"); console.log("في الأصدقاء:", l.join(" ")); if (l.sort().join() !== "gone,newb,newc") errors.push("قائمة الأصدقاء غلط: " + l);
  await page.click('[data-palx="gone"]'); await sleep(200);
  await page.evaluate(() => { globalThis.__failSet = "friendRequests"; }); await page.click('[data-paladd="newb"]'); await sleep(300);
  if (!(await ls("#palBox")).includes("newb") || await page.$('[data-paladd="newb"][disabled]')) errors.push("بعد ما فصل النت ضاع الزر");
  await page.evaluate(() => { globalThis.__failSet = null; }); await page.click('[data-paladd="newb"]'); await sleep(400);
  l = await ls("#palBox"); if (l.join() !== "newc") errors.push("بعد الإضافة والشيل: " + l);
  await page.locator("#palBox").scrollIntoViewIfNeeded(); await shot("07-after");
  const ov = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (ov > 0) errors.push("سكرول جانبي " + ov);
  // جولة ثانية على طول: ما تتكرر البطاقة
  await page.evaluate(() => window.__rawqTest.go("room")); await upd({ phase: "mresult", round: 2 }); await sleep(3000); await page.evaluate(() => document.querySelectorAll(".wincard-bg,.sheet-bg").forEach(e => e.remove())); await sleep(7500);
  if (await page.$("#palNudge")) errors.push("البطاقة تكررت");
  errors.splice(0, errors.length, ...errors.filter(e => !e.includes("mock: النت فصل")));
} else if (SC === "pubpoll") {
  // توفير قراءات + إصلاح: شاشة الغرف العامة تاخذ الغرف الحية بس (pollPub كل ٢٠ ثانية) بدل مستمع listed + limit 40 اللي يقرا الميتة ويغطي الحية
  await page.evaluate(() => { const D = globalThis.__FBM.docs, P = n => Object.fromEntries(Array.from({ length: n }, (_, i) => ["p" + n + i, { name: "لاعب" + i, at: 1 }]));
    const add = (c, n, o = {}) => D.set("rooms/" + c, { host: "p" + n + "0", hostName: "host" + c, phase: "lobby", game: "bal", cat: "عشوائي", imps: 1, round: 0, players: P(n), scores: {}, public: true, listed: true, ping: Date.now(), createdAt: null, ...o });
    for (let i = 0; i < 45; i++) add("0" + String(i).padStart(4, "0"), 3, { ping: Date.now() - 864e5 });
    add("AAAAA", 3); add("BBBBB", 2, { game: "uno" }); add("FFFFF", 4, { phase: "bal", listed: false }); add("PPPPP", 3, { public: false, listed: false, phase: "imp", game: "imp" }); });
  const st = () => page.evaluate(() => ({ q: globalThis.__FBM.gq || 0, r: globalThis.__FBM.gr || 0, lis: [...globalThis.__FBM.listeners].filter(l => l.match("rooms/ZZZZZ")).length,
    wait: [...document.querySelectorAll(".pubroom:not(.play) [data-pjoin]")].map(b => b.dataset.pjoin).sort().join(), play: document.querySelectorAll(".pubroom.play").length }));
  const s0 = await st();
  await page.evaluate(() => window.__rawqTest.go("pub")); await sleep(900); await unsheet(); await shot("02-pub");
  let s = await st(); console.log("أول ما فتحت:", JSON.stringify(s), "قراءات:", s.r - s0.r);
  if (s.wait !== "AAAAA,BBBBB") errors.push("الغرف الحية ما طلعت (أو طلعت الميتة): " + s.wait);
  if (s.play !== 1) errors.push("«يلعبون الحين» غلط: " + s.play);
  if (s.lis) errors.push("مستمع الغرف العامة اشتغل");
  if (s.q - s0.q !== 1) errors.push("استعلامات أول فتحة: " + (s.q - s0.q));
  // غرفة جديدة تطلع خلال ٢٠ ثانية، واللاعب يدخل وتتحدّث
  await page.evaluate(() => { const D = globalThis.__FBM.docs; D.set("rooms/CCCCC", { host: "x", hostName: "new", phase: "lobby", game: "jak", cat: "عشوائي", imps: 1, round: 0, players: { x: { name: "x", at: 1 } }, scores: {}, public: true, listed: true, ping: Date.now() }); });
  await sleep(21500); s = await st(); console.log("بعد ٢٠ ثانية:", JSON.stringify(s)); if (s.wait !== "AAAAA,BBBBB,CCCCC") errors.push("الغرفة الجديدة ما طلعت: " + s.wait);
  const q1 = s.q; if (q1 - s0.q !== 2) errors.push("عدد الاستعلامات بعد ٢٠ ثانية: " + (q1 - s0.q));
  // بالخلفية ما يسأل
  const vis = v => page.evaluate(v => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => v }); document.dispatchEvent(new Event("visibilitychange")); }, v);
  await vis("hidden"); await sleep(25000); s = await st(); if (s.q !== q1) errors.push("يسأل وهو بالخلفية: " + (s.q - q1));
  await vis("visible"); await sleep(6000); s = await st(); if (s.q <= q1) errors.push("ما سأل لما رجع");
  // يطلع من الشاشة: يوقف
  await page.evaluate(() => window.__rawqTest.go("home")); await sleep(300); const q2 = (await st()).q; await sleep(25000);
  s = await st(); if (s.q - q2 > 1) errors.push("يسأل بعد ما طلع من الشاشة: " + (s.q - q2)); // ممكن سطر «ينتظرونك» بالرئيسية
  // يرجع للشاشة: الغرف تطلع على طول (مو سبينر ٢٠ ثانية)
  await page.evaluate(() => window.__rawqTest.go("pub")); await sleep(800); s = await st(); await shot("03-again"); if (s.wait !== "AAAAA,BBBBB,CCCCC") errors.push("رجعت للشاشة وما طلعت الغرف: " + s.wait);
  const ov = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (ov > 0) errors.push("سكرول جانبي " + ov);
} else if (SC === "bgpause") {
  // توفير قراءات: التطبيق بالخلفية أكثر من دقيقة = نوقف مستمعات حسابات الأصحاب وقائمة الغرف العامة، وترجع أول ما يرجع
  await page.evaluate(async uid => { const D = globalThis.__FBM.docs, M = await import("https://www.gstatic.com/__fbmock.js");
    for (const u of ["sadiq", "noura"]) { D.set("users/" + u, { username: u, xp: 300, stats: {}, owned: [] }); await M.setDoc(M.doc({}, "friendships", u + "_" + uid), { members: [u, uid], at: M.serverTimestamp() }); } }, UID);
  await sleep(800);
  const L = () => page.evaluate(() => { const n = p => [...globalThis.__FBM.listeners].filter(l => l.match(p)).length; return { f: n("users/sadiq") + n("users/noura"), pub: n("rooms/ZZZZZ") }; });
  await page.evaluate(() => window.__rawqTest.go("pub")); await sleep(600); await unsheet();
  let l = await L(); console.log("قبل:", JSON.stringify(l)); if (l.f !== 2 || l.pub) errors.push("المستمعات ما اشتغلت (ومستمع الغرف العامة ما يرجع): " + JSON.stringify(l));
  const vis = v => page.evaluate(v => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => v }); document.dispatchEvent(new Event("visibilitychange")); }, v);
  await vis("hidden"); await sleep(5000); l = await L(); if (l.f !== 2) errors.push("وقفت قبل الدقيقة");
  await vis("visible"); await sleep(300); await vis("hidden"); await sleep(30000); l = await L(); if (l.f !== 2) errors.push("المؤقت ما انلغى لما رجع");
  await sleep(32000); l = await L(); console.log("بالخلفية:", JSON.stringify(l)); if (l.f || l.pub) errors.push("ما وقفت بالخلفية: " + JSON.stringify(l));
  // صديق جديد وهو بالخلفية: ما يشترك لين يرجع
  await page.evaluate(async uid => { const D = globalThis.__FBM.docs, M = await import("https://www.gstatic.com/__fbmock.js"); D.set("users/fahad", { username: "fahad", xp: 1, stats: {}, owned: [] }); await M.setDoc(M.doc({}, "friendships", "fahad_" + uid), { members: ["fahad", uid], at: M.serverTimestamp() }); }, UID);
  await sleep(400); if (await page.evaluate(() => [...globalThis.__FBM.listeners].some(l => l.match("users/fahad")))) errors.push("اشترك وهو بالخلفية");
  await page.evaluate(() => globalThis.__FBM.docs.set("users/sadiq", { username: "sadiq_new", xp: 300, stats: {}, owned: [] }));
  await vis("visible"); await sleep(800); l = await L(); console.log("بعد ما رجع:", JSON.stringify(l));
  if (l.f !== 2 || l.pub) errors.push("ما رجعت: " + JSON.stringify(l));
  if (!(await page.evaluate(() => [...globalThis.__FBM.listeners].some(l => l.match("users/fahad"))))) errors.push("الصديق الجديد ما اشترك بعد ما رجع");
  await page.evaluate(() => window.__rawqTest.go("friends")); await sleep(500); await unsheet(); await shot("02-friends");
  if (!(await page.evaluate(() => document.body.innerText.includes("sadiq_new")))) errors.push("اسم الصديق ما تحدّث بعد ما رجع");
} else if (SC === "seen") {
  // توفير قراءات: كل كتابة على حسابي = قراءة لكل صديق فاتح روق. النبضة ما تنكتب لو فيه كتابة lastSeen قريبة، ودخول وطلوع اللاعبين ما يكتب «يلعب الحين»
  await page.evaluate(async uid => { const M = await import("https://www.gstatic.com/__fbmock.js"); globalThis.__W = [];
    M.onSnapshot(M.doc({}, "users", uid), s => { const d = s.data() || {}; const t = d.lastSeen?.toMillis?.() || 0, k = t + ":" + (d.playing?.n || "") + ":" + (d.playing?.s || ""); const L = globalThis.__W; if (t && L[L.length - 1]?.k !== k) L.push({ k, t, n: d.playing?.n || 0 }); }); }, UID);
  const W = () => page.evaluate(() => globalThis.__W.map(x => ({ ...x })));
  const ff = async min => { for (let i = 0; i < min * 2; i++) { await page.clock.fastForward(30000); await sleep(120); } };
  const gaps = L => L.slice(1).map((x, i) => Math.round((x.t - L[i].t) / 1000));
  await sleep(500); const w0 = (await W()).length;
  await ff(10); let L = await W(); console.log("بالرئيسية ١٠ دقايق: كتابات", L.length - w0, "الفروق", gaps(L).join(","));
  if (L.length - w0 < 2 || L.length - w0 > 3) errors.push("عدد النبضات بالرئيسية غلط: " + (L.length - w0));
  if (gaps(L).some(g => g > 310 || g < 235)) errors.push("فرق نبضة برا ٤–٥ دقايق: " + gaps(L).join(","));
  // غرفة: «يلعب الحين» ينكتب مرة، ودخول ٣ لاعبين ما يكتب شي
  await page.evaluate(() => window.__rawqTest.createRoom("imp")); await sleep(1500); await unsheet();
  const code = await page.evaluate(uid => [...globalThis.__FBM.docs.entries()].find(([k, v]) => /^rooms\/[A-Z0-9]{5}$/.test(k) && v.players?.[uid])?.[0], UID);
  let a = (await W()).length; console.log("بعد الغرفة:", a - L.length);
  if (a - L.length !== 1) errors.push("«يلعب الحين» ما انكتب مرة وحدة: " + (a - L.length));
  for (const u of ["p1", "p2", "p3"]) { await page.evaluate(async ([c, u]) => { const M = await import("https://www.gstatic.com/__fbmock.js"); await M.updateDoc(M.doc({}, ...c.split("/")), { ["players." + u]: { name: u, at: Date.now() } }); }, [code, u]); await sleep(500); }
  let b = await W(); console.log("بعد دخول ٣:", b.length - a); if (b.length !== a) errors.push("دخول لاعبين كتب على حسابي " + (b.length - a));
  await ff(5); b = await W(); console.log("بعد ٥ دقايق بالغرفة: n =", b[b.length - 1].n, "الفروق", gaps(b.slice(L.length - 1)).join(","));
  if (b[b.length - 1].n !== 4) errors.push("عدد اللاعبين ما تحدّث مع النبضة");
  // الرجعة من الخلفية بعد نبضة قريبة ما تكتب
  const vis = v => page.evaluate(v => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => v }); document.dispatchEvent(new Event("visibilitychange")); }, v);
  const c0 = (await W()).length; await vis("hidden"); await page.clock.fastForward(10000); await vis("visible"); await sleep(400);
  const c1 = (await W()).length; console.log("رجعة بعد ١٠ ثواني:", c1 - c0);
  await shot("02-room");
} else if (SC === "rping") {
  // توفير قراءات: نبضة الغرفة العامة (ping) كل ~٦٠–٧٥ ثانية بدل ٤٥، وتركب مع كتابات المضيف، ولو انرفضت معها تنكتب الكتابة بدونها
  await page.evaluate(() => window.__rawqTest.createRoom("imp")); await sleep(1500); await unsheet();
  const code = await page.evaluate(uid => [...globalThis.__FBM.docs.entries()].find(([k, v]) => /^rooms\/[A-Z0-9]{5}$/.test(k) && v.players?.[uid])?.[0], UID);
  const up = d => page.evaluate(async ([c, d]) => { const M = await import("https://www.gstatic.com/__fbmock.js"); await M.updateDoc(M.doc({}, ...c.split("/")), d); }, [code, d]);
  await up({ public: true, listed: true, ping: await page.evaluate(() => Date.now()) }); await sleep(300);
  await page.evaluate(async c => { const M = await import("https://www.gstatic.com/__fbmock.js"); globalThis.__P = []; globalThis.__N = 0;
    M.onSnapshot(M.doc({}, ...c.split("/")), s => { globalThis.__N++; const d = s.data() || {}; const L = globalThis.__P; if (d.ping && L[L.length - 1]?.p !== d.ping) L.push({ p: d.ping, cat: d.cat }); }); }, code);
  const P = () => page.evaluate(() => globalThis.__P.map(x => ({ ...x })));
  const ff = async s => { for (let i = 0; i < s / 15; i++) { await page.clock.fastForward(15000); await sleep(100); } };
  const gaps = L => L.slice(1).map((x, i) => Math.round((x.p - L[i].p) / 1000));
  await sleep(300); const n0 = (await P()).length;
  await ff(600); let L = await P(); const g1 = gaps(L.slice(n0 - 1));
  console.log("لوبي عام ١٠ دقايق: نبضات", L.length - n0, "(القديم ١٣) الفروق", g1.join(","));
  if (L.length - n0 < 7 || L.length - n0 > 10) errors.push("عدد نبضات الغرفة غلط: " + (L.length - n0));
  if (g1.some(g => g > 80 || g < 55)) errors.push("فرق نبضة الغرفة برا ٥٥–٨٠ ثانية: " + g1.join(","));
  // كتابة من المضيف تحمل ping، والنبضة اللي بعدها ما تنكتب إلا بعد ٦٠ ثانية منها
  await ff(30); await page.evaluate(() => window.__rawqTest.setRoom({ cat: "أكل" })); await sleep(300);
  L = await P(); const last = L[L.length - 1]; console.log("setRoom:", JSON.stringify(last));
  if (last.cat !== "أكل") errors.push("كتابة المضيف ما حملت ping");
  const k = L.length; await ff(45); L = await P(); if (L.length !== k) errors.push("نبضة زايدة بعد كتابة المضيف");
  await ff(45); L = await P(); if (L.length !== k + 1) errors.push("النبضة ما رجعت بعد كتابة المضيف"); else console.log("بعدها بـ", Math.round((L[k].p - last.p) / 1000), "ث");
  // القواعد رفضت ping مع الكتابة: الكتابة تمشي بدونه وما يطلع «ما زبط»
  await page.evaluate(() => { globalThis.__failUpd = "ping"; }); await page.evaluate(() => window.__rawqTest.setRoom({ cat: "حيوانات" })); await sleep(400);
  const cat = await page.evaluate(c => globalThis.__FBM.docs.get(c)?.cat, code); console.log("بعد رفض ping:", cat);
  if (cat !== "حيوانات") errors.push("الكتابة ضاعت لما ping انرفض");
  if (await page.evaluate(() => /ما زبط/.test(document.body.innerText))) errors.push("طلع «ما زبط» بسبب ping");
  await page.evaluate(() => { globalThis.__failUpd = ""; });
  // الغرفة الخاصة ما تنبض
  await up({ public: false, listed: false }); await sleep(200); const k2 = (await P()).length; await ff(180); if ((await P()).length !== k2) errors.push("الغرفة الخاصة تنبض");
  console.log("كتابات على الغرفة كلها:", await page.evaluate(() => globalThis.__N));
  await shot("02-room");
} else if (SC === "solo") {
  // «العب لحالك ضد البوتات»: ضغطة وحدة تبدأ اللعبة، غرفة خاصة، والبوتات تلعب. ويعيدها مرتين (بوت ما يوقف باللعبة الثانية)
  const mine = () => page.evaluate(uid => [...globalThis.__FBM.docs.entries()].filter(([k, v]) => /^rooms\/[A-Z0-9]{5}$/.test(k) && v.players?.[uid]).map(([, v]) => ({ ph: v.phase, pub: v.public, n: Object.keys(v.players).length, v: v[v.phase]?.v, turn: v[v.phase]?.turn, r: v.round })), UID);
  const open = async g => { await page.evaluate(() => window.__rawqTest.go("home")); await sleep(400); await unsheet(); await page.locator(`[data-game-card="${g}"]`).first().click(); await sleep(400); };
  await open("imp"); if (await page.$("#gsBot")) errors.push("زر البوتات طلع في الدخيل");
  for (const [g, n] of [["bal", 4], ["jak", 4], ["dom", 2], ["uno", 4], ["bal", 4]]) {
    await open(g); await shot("02-sheet-" + g); await page.click("#gsBot"); await sleep(60); await shot("03-wait-" + g);
    let m = []; for (let i = 0; i < 40 && m[0]?.ph !== g; i++) { await sleep(150); m = await mine(); }
    await unsheet(); await sleep(400); await shot("04-play-" + g); console.log(g, JSON.stringify(m));
    if (m.length !== 1 || m[0].ph !== g || m[0].n !== n || m[0].pub) errors.push(g + ": ما بدأت صح");
    const v0 = m[0]?.v || 0; let v = v0; for (let i = 0; i < 110 && v < v0 + 3; i++) { await sleep(500); await unsheet(); v = (await mine())[0]?.v || 0; }
    console.log(g, "الحركات:", v0, "→", v); if (v < v0 + 3) errors.push(g + ": اللعب واقف"); await shot("05-later-" + g);
    await page.evaluate(() => window.__rawqTest.leave()); await sleep(700); if ((await mine()).length) errors.push(g + ": الغرفة ما انحذفت");
  }
  // يطلع وهو يجهّز: ما يعلّق ولا يرجعه
  await open("dom"); await page.click("#gsBot"); await sleep(30); await page.evaluate(() => window.__rawqTest.leave()); await sleep(1500); await unsheet();
  console.log("بعد الطلوع:", JSON.stringify(await mine()));
  await page.evaluate(() => window.__rawqTest.leave()); await sleep(500);
  // البوتات ما انقبلت: يرجع للوبي العادي بدون تعليق
  await open("dom"); await page.evaluate(() => { globalThis.__failUpd = "players.bot_"; }); await page.click("#gsBot"); await sleep(11500); await unsheet(); await shot("06-fail");
  if (!(await page.$("#addBot"))) errors.push("علّق بعد فشل البوت");
  errors.splice(0, errors.length, ...errors.filter(e => !e.includes("mock: النت فصل")));
} else if (SC === "unobot") {
  // أونو ضد ٣ بوتات لين تخلص (مرتين)، وبعدها نبدّل للدخيل: البوتات تطلع قبل ما تبدأ
  const R = () => page.evaluate(uid => [...globalThis.__FBM.docs.entries()].filter(([k, v]) => /^rooms\/[A-Z0-9]{5}$/.test(k) && v.players?.[uid]).map(([, v]) => v)[0], UID);
  const noWin = async () => { await shot("04b-win"); await page.evaluate(() => document.getElementById("winCard")?.remove()); await unsheet(); };
  const play = async tag => {
    let seen = new Set(), bots = 0, t0 = Date.now(), s = null, last = "", stuck = Date.now(), shot2 = 0;
    while (Date.now() - t0 < 9 * 60e3) {
      s = await page.evaluate(() => ({ ph: window.__rawqTest.phase(), u: window.__rawqTest.uno() }));
      if (s.ph === "unoend") break;
      if (s.u && s.u.v !== last) { last = s.u.v; stuck = Date.now(); if (s.u.turn !== UID) bots++; seen.add(s.u.last.replace(/ .*/, "")); const sum = Object.values(s.u.counts).reduce((a, b) => a + b, 0); if (sum + s.u.deck > 107) errors.push("ورق زايد: " + (sum + s.u.deck)); }
      if (Date.now() - stuck > 12000) { errors.push(tag + ": اللعب واقف على " + JSON.stringify(s.u)); break; }
      await unsheet();
      if (s.u?.turn === UID) {
        if (!shot2 && s.u.v > 6) { shot2 = 1; await shot("03-mid-" + tag); }
        await page.evaluate(() => { const ok = document.querySelector("#uHand .ok"), d = document.querySelector("#uDraw:not([disabled])"), p = document.querySelector("#uPass"); (ok || d || p)?.click(); });
        await sleep(120); await page.evaluate(() => document.querySelector("#uColor [data-col]")?.click());
      }
      await sleep(250);
    }
    await sleep(300); await unsheet(); await shot("04-end-" + tag);
    console.log(tag, "انتهت:", s.ph, "· النسخة", s.u?.v, "· أدوار البوتات", bots, "· الفايز", s.u?.winner, "· ثواني", Math.round((Date.now() - t0) / 1000));
    if (s.ph !== "unoend" || !s.u.winner || bots < 5) errors.push(tag + ": ما خلصت صح");
  };
  await page.evaluate(() => window.__rawqTest.go("home")); await sleep(300); await unsheet();
  await page.locator('[data-game-card="uno"]').first().click(); await sleep(300); await shot("02-sheet"); await page.click("#gsBot"); await sleep(2500);
  await play("g1"); await sleep(2500); await noWin(); await page.click("#again"); await sleep(1500); await play("g2");
  await sleep(2500); await noWin(); await page.click("#lobby"); await sleep(600); await unsheet(); await shot("05-lobby-uno");
  const set = g => page.evaluate(g => { const b = document.querySelector(`[data-game="${g}"]`); b.click(); }, g);
  await page.locator(".lob-kick").first().click(); await page.locator(".lob-kick").first().click(); await sleep(500); await unsheet();
  if (!(await page.$("#addBot"))) errors.push("زر أضف بوت ما طلع في الأونو"); else { await page.click("#addBot"); await sleep(500); }
  if (Object.keys((await R()).players).length !== 4 || await page.$("#addBot")) errors.push("إضافة البوت غلط");
  await set("imp"); await sleep(500); await page.locator("#start").scrollIntoViewIfNeeded(); await shot("06-lobby-imp");
  if (!(await page.$eval("#start", b => b.disabled))) errors.push("الدخيل يبدأ ببوتات بس");
  await set("uno"); await sleep(400); if (await page.$eval("#start", b => b.disabled)) errors.push("الأونو ما يبدأ مع البوتات");
  // لاعبين حقيقيين يدخلون، ويختار الدخيل: البوتات تطلع والدخيل لاعب حقيقي
  await page.evaluate(async uid => { const F = globalThis.__FBM, [k] = [...F.docs.entries()].find(([k, v]) => /^rooms\/[A-Z0-9]{5}$/.test(k) && v.players?.[uid]); const { updateDoc, doc } = await import("https://www.gstatic.com/__fbmock.js"); await updateDoc(doc({}, ...k.split("/")), { "players.h1": { name: "saad", at: Date.now() }, "players.h2": { name: "noura", at: Date.now() + 1 } }); }, UID);
  await sleep(400); await set("imp"); await sleep(400); await page.locator("#start").scrollIntoViewIfNeeded(); await shot("07-lobby-imp-humans"); await page.click("#start"); await sleep(1500);
  const r = await R(); console.log("الدخيل:", r.phase, r.roundPlayers); if (r.phase !== "reveal" || r.roundPlayers.length !== 3 || r.roundPlayers.some(u => u.startsWith("bot_"))) errors.push("البوتات بقت في الدخيل");
} else if (SC === "party") {
  // زائر جاي من رابط الواتساب: يفتح «بجوال واحد» على طول
  if (!(await page.$("#m1"))) errors.push("?go=local ما فتح بجوال واحد");
  if (await page.evaluate(() => JSON.parse(localStorage.getItem("jalsa:ref") || "null")?.u) !== "abusaad") errors.push("الدعوة ضاعت");
  await page.evaluate(() => window.__rawqTest.go("l-scores")); await sleep(400); await unsheet(); await shot("02-empty");
  if (await page.$("#lsWa") || await page.$("#reset")) errors.push("زر المشاركة طلع بدون نقاط");
  const load = async (sc, at) => { await page.evaluate(([sc, at]) => { const S = (k, v) => localStorage.setItem("jalsa:" + k, JSON.stringify(v)); S("players", 5); S("names", ["سعد", "نورة <b>", "فهد", "", "عبدالرحمن العتيبي"]); S("scores", sc); S("scoresAt", at); }, [sc, at]); await page.reload({ waitUntil: "domcontentloaded" }); await sleep(2500); await page.evaluate(() => window.__rawqTest.go("l-scores")); await sleep(400); await unsheet(); };
  const wa = async () => { await page.evaluate(() => { window.open = u => { window.__wa = u; return {}; }; }); await page.click("#lsWa"); return decodeURIComponent((await page.evaluate(() => window.__wa)).split("text=")[1]); };
  await load({ p0: 7, p1: 4, p2: 4, p4: 1 }, Date.now()); await shot("03-win");
  const ranks = await page.$$eval(".board .rank", e => e.map(x => x.textContent).join(",")); console.log("المراكز:", ranks); if (ranks !== "١,٢,٢,٤,٥") errors.push("المراكز غلط: " + ranks);
  const t = await wa(); console.log(t); if (!t.includes("🥇 سعد: ٧") || !t.includes("?go=local") || !t.includes("🥈 فهد: ٤")) errors.push("رسالة الواتساب غلط");
  await load({ p0: 3, p4: 3 }, Date.now() - 2 * 864e5); await shot("04-tie-old"); if (!(await wa()).includes("تعادل")) errors.push("التعادل ما انكتب");
  if (!(await page.locator("text=سهرة قبل").count())) errors.push("تنبيه النقاط القديمة ما طلع");
  for (const [v, n] of [["l-five", "05-five"], ["l-tf", "06-tf"]]) { await page.evaluate(v => window.__rawqTest.go(v), v); await sleep(400); await shot(n); await page.click("#ls"); await sleep(300); if (!(await page.$("#lsWa"))) errors.push(v + ": زر النقاط ما فتح"); }
  await page.evaluate(() => window.__rawqTest.go("l-imp")); await sleep(300); await page.click("#go"); await sleep(200);
  while (await page.$("#pc")) { await page.click("#pc"); await sleep(80); await page.click("#nx"); await sleep(80); }
  await page.click("#rv"); await page.waitForSelector("[data-iv]"); if (await page.$("#ls")) errors.push("زر النقاط طلع قبل الحساب");
  await page.click('[data-iv="-1"]'); await page.click("#op"); await page.waitForSelector("#gn"); await page.click("#gn"); await sleep(300); await shot("07-imp"); await page.click("#ls"); await sleep(300);
  await page.click("#reset"); await page.click("#reset"); await sleep(300); if (await page.$("#lsWa")) errors.push("التصفير ما اشتغل");
} else if (SC === "five10") {
  // خمسة بعشر: الخامسة توقف الوقت، ومحد ضغط يرجع للسؤال القديم، وأسرع خمسة تنحفظ
  const ok = (c, m) => { console.log(c ? "✔" : "✘", m); if (!c) errors.push(m); };
  const best = () => page.evaluate(() => JSON.parse(localStorage.getItem("jalsa:fiveBest") || "null"));
  const pts = () => page.evaluate(() => JSON.parse(localStorage.getItem("jalsa:scores") || "{}"));
  const turn = () => page.$eval(".card .eyebrow", e => e.textContent);
  const run = async (n, gap) => { await page.click("#go"); for (let k = 0; k < n; k++) { await sleep(gap); await page.click("#tap"); } };
  const ans = async id => { await page.waitForSelector(`#${id}:not([disabled])`, { timeout: 13000 }); await page.click("#" + id); await sleep(200); };
  await unsheet(); await page.click("#m3"); await sleep(300); await shot("02-start");
  await run(3, 300); await shot("03-mid"); ok(await page.$$eval("#f5d .on", e => e.length) === 3, "ثلاث نقاط");
  await page.waitForSelector("#y", { timeout: 13000 }); await shot("04-timeout");
  ok((await page.$eval(".f5-q", e => e.textContent)).includes("٣ من ٥"), "خلص الوقت ويقول كم قال"); await ans("n");
  ok(!(await best()) && !(await pts()).p0 && (await turn()).includes("اللاعب ٢"), "«لا» بدون نقطة والدور مشى");
  await run(4, 500); await page.evaluate(() => { const b = document.getElementById("tap"); b.click(); b.click(); b.click(); });
  ok(await page.$eval("#y", e => e.disabled) && await page.$eval("#n", e => e.disabled), "ضغطات زايدة ما تختار"); await sleep(700); await shot("05-full");
  ok(!(await page.$("#tap")), "الخامسة وقفت الوقت"); await sleep(9000); ok((await page.$eval("#sec", e => e.textContent)) === "كمّلها!", "الوقت ما يكمّل بعدها"); await ans("y");
  const b1 = await best(); ok(b1?.i === 1 && b1.t > 1900 && b1.t < 6000 && (await pts()).p1 === 1, "نقطة وأسرع خمسة " + JSON.stringify(b1)); await shot("06-best");
  await run(5, 100); await ans("n"); ok((await best()).i === 1 && !(await pts()).p2, "«ما تنحسب» ما تاخذ الرقم");
  await run(5, 100); ok((await page.$eval(".f5-q", e => e.textContent)).includes("أسرع وحدة"), "رقم جديد"); await ans("y"); ok((await best()).i === 3, "الرقم انتقل");
  await run(5, 900); ok(!(await page.$eval(".f5-q", e => e.textContent)).includes("أسرع"), "الأبطأ ما ياخذ الرقم"); await ans("y"); ok((await best()).i === 3 && (await turn()).includes("اللاعب ١"), "الدور يلف");
  await run(0); await ans("y"); ok((await pts()).p0 === 1, "محد ضغط و«إيه» تعطي نقطة مثل أول");
  await page.click("#go"); await sleep(300); await page.evaluate(() => window.__rawqTest.go("local")); await sleep(300); await page.click("#m3"); await sleep(300);
  ok((await page.$("#go")) && await page.$eval("#sec", e => e.textContent) === "١٠", "الطلوع وسط العد يبدأ نظيف");
  await page.evaluate(() => { const b = JSON.parse(localStorage.getItem("jalsa:fiveBest")); b.at -= 13 * 3600e3; localStorage.setItem("jalsa:fiveBest", JSON.stringify(b)); }); await page.click("#sk"); await sleep(200); ok(!(await page.$("#f5b")), "سهرة جديدة رقم جديد");
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "ما فيه سكرول جانبي");
} else if (SC === "hscore") {
  // إنسان حيوان نبات جماد بجوال واحد: زر يوقف الوقت، جدول النقاط، المجموع على أكثر من حرف، و+٢ بالسهرة
  const ok = (c, m) => { console.log(c ? "✔" : "✘", m); if (!c) errors.push(m); };
  const ls = k => page.evaluate(k => JSON.parse(localStorage.getItem("jalsa:" + k) || "null"), k), tap = async (s, n = 1) => { while (n--) await page.click(s); };
  const wide = async t => ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "بدون سكرول جانبي: " + t);
  const toScore = async () => { await page.click("#go"); ok(await page.$eval("#hStop", b => b.disabled), "زر وقّفوا يتأخر"); await page.click("#hStop", { timeout: 6000 }); await page.waitForSelector("#hsGo"); ok(await page.$eval("#hsGo", b => b.disabled), "الضغطة الزايدة ما تختار"); ok((await page.textContent("#sec")).includes("وقّفوا"), "الوقت وقف"); await page.click("#hsGo"); await sleep(150); };
  await page.evaluate(() => window.__rawqTest.go("l-players")); await unsheet(); await page.click("#pm"); await sleep(80);
  for (const [i, n] of ["سعد", "نورة <b>", "عبدالرحمن الع", ""].entries()) await page.fill("#ln" + i, n);
  await page.click("#done"); await sleep(150); await page.click("#m4"); await sleep(200); await page.click("#go"); await sleep(3400); await shot("02-run"); await page.evaluate(() => window.__rawqTest.go("local")); await page.click("#m4"); await sleep(150);
  ok(!!(await page.$("#go")) && (await page.textContent("#sec")) === "٦٠", "الطلوع وسط الوقت يبدأ نظيف"); await toScore(); await shot("03-score"); await wide("الجدول");
  ok((await page.$$("[data-hc]")).length === 16 && (await page.textContent('[data-hsum="0"]')) === "٤٠", "٤ لاعبين × ٤ فئات، كلها ١٠");
  await tap('[data-hc="1_0"]'); await tap('[data-hc="2_1"]', 2); await tap('[data-hc="0_0"]', 3); await tap('[data-hn="3"]'); await shot("04-marked");
  ok((await page.$$eval("[data-hsum]", e => e.map(x => x.textContent).join())) === "٤٠,٣٥,٣٠,٠", "المجاميع"); await page.click("#hsOk"); await sleep(200); await shot("05-res");
  ok((await ls("scores")).p0 === 2 && !(await ls("scores")).p1 && JSON.stringify((await ls("hhT")).p) === '{"0":40,"1":35,"2":30,"3":0}', "الفايز +٢ والمجموع محفوظ");
  await page.click("#ls"); await sleep(150); ok((await page.$eval(".ls-win", e => e.textContent)).includes("سعد"), "نقاط السهرة"); await page.evaluate(() => window.__rawqTest.go("l-hhnj")); await sleep(100); ok((await ls("hhT")).n === 1 && !!(await page.$("#ls")), "الرجوع ما يحسبها مرتين");
  await page.click("#nl"); await sleep(100); for (const x of ["4", "5"]) { await page.click(`[data-hx="${x}"]`); await sleep(80); }
  await toScore(); await shot("06-six"); await wide("ست فئات"); ok((await page.$$("[data-hc]")).length === 24, "ست فئات"); ok(await page.$$eval(".hs-h span", e => e.every(x => x.scrollWidth <= x.clientWidth + 1)), "أسماء الفئات ما تتداخل");
  await tap('[data-hn="0"]'); await tap('[data-hc="3_5"]'); await tap('[data-hn="2"]', 2); await page.click("#hsOk"); await sleep(200); await shot("07-res2"); await wide("النتيجة");
  ok((await page.$$eval(".board .r", e => e.map(x => x.querySelector(".rank").textContent + x.querySelector(".pts").textContent).join())) === "١٩٥,٢٩٠,٣٥٥,٤٤٠", "الترتيب بالمجموع"); const s = await ls("scores"); ok(s.p0 === 2 && s.p1 === 2 && s.p2 === 2 && !s.p3, "المتعادلين كل واحد +٢");
  await page.click("#nl"); await sleep(80); await toScore(); await page.click("#hsOk"); await sleep(100); ok(JSON.stringify(await ls("scores")) === JSON.stringify(s) && (await page.textContent(".ls-win")).includes("تعادلتوا"), "تعادل الكل بدون نقاط سهرة");
  await page.evaluate(() => { const t = JSON.parse(localStorage.getItem("jalsa:hhT")); t.at -= 13 * 3600e3; localStorage.setItem("jalsa:hhT", JSON.stringify(t)); });
  await page.click("#nl"); await sleep(80); await toScore(); for (const i of [0, 1, 2, 3]) await tap(`[data-hn="${i}"]`); await page.click("#hsOk"); await sleep(100); ok((await ls("hhT")).n === 1 && (await page.textContent(".ls-win")).includes("محد جاب"), "سهرة جديدة تبدأ من صفر، والكل صفر بدون فايز");
  await page.click("#ls"); await sleep(100); await page.click("#reset"); await page.click("#reset"); await sleep(150); ok(!(await ls("hhT")), "تصفير النقاط يصفّر الحروف");
} else if (SC === "limp") {
  // الدخيل بجوال واحد: عد ← تصويت ← طبول ← النقاط لحالها ← الدخيل يخمّن من ٨
  const ok = (c, m) => { console.log(c ? "✔" : "✘", m); if (!c) errors.push(m); };
  const { WORDS } = await import(path.join(HERE, "../../content.js"));
  const sc = () => page.evaluate(() => JSON.parse(localStorage.getItem("jalsa:scores") || "{}"));
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const setup = (n, imps, hid, cat) => page.evaluate(([n, imps, hid, cat]) => { const S = (k, v) => localStorage.setItem("jalsa:" + k, JSON.stringify(v)); S("players", n); S("imps", imps); S("impHid", hid); S("cat", cat); S("scores", {}); S("names", ["سعد", "نورة <b>", "عبدالرحمن الع", "فهد"]); S("myWords", ["أبو فهد", "الاستراحة", "استراحة", "الجمس", "خالد", "المزرعة", "كبسة أم سعد", "الشاليه", "أبو ناصر", "الدباب"]); }, [n, imps, hid, cat]).then(async () => { await page.reload({ waitUntil: "domcontentloaded" }); await sleep(2000); });
  const deal = async () => { await page.evaluate(() => window.__rawqTest.go("l-imp")); await sleep(100); await unsheet(); await page.click("#go"); await sleep(60); const c = [];
    while (await page.$("#pc")) { await page.click("#pc"); await sleep(40); c.push(await page.$eval(".card", e => ({ imp: e.className.includes("imposter"), w: e.querySelector(".big").textContent, cat: e.querySelector(".eyebrow").textContent.split(": ")[1] }))); await page.click("#nx"); await sleep(40); } return c; };
  const vote = async (i, s) => { await page.click("#rv"); if (s) await shot(s + "-count"); await page.waitForSelector("[data-iv]"); ok(await page.$eval("#op", b => b.disabled), "الكشف مقفل قبل الاختيار"); await page.click(`[data-iv="${i}"]`); if (s) await shot(s + "-vote"); await page.click("#op"); if (s) { await sleep(300); await shot(s + "-drum"); } await page.waitForSelector("[data-io]"); };
  const same = (a, b, n) => Array.from({ length: n }, (_, i) => (a["p" + i] || 0) === (b[i] || 0)).every(Boolean);
  // ١) مسكوه وخمّن صح
  await setup(4, 1, 0, "عشوائي"); let c = await deal(), im = c.findIndex(x => x.imp), w = c.find(x => !x.imp).w; await shot("02-play");
  await vote(im, "03"); await page.evaluate(() => document.querySelector("[data-io]").click()); ok(!!(await page.$("#gn")), "الضغطة الزايدة ما تختار عن الدخيل"); await sleep(700); await shot("04-caught");
  let o = await page.$$eval("[data-io]", e => e.map(b => b.textContent)); ok(o.length === 8 && new Set(o).size === 8 && o.includes(w) && o.every(x => WORDS[c[0].cat].includes(x)), "٨ خيارات من نفس الفئة وفيها الكلمة: " + o.join("، "));
  ok(!(await page.$eval(".li-res", e => e.textContent)).includes(w), "الكلمة ما تطلع قبل التخمين"); ok(await wide() <= 0, "بدون سكرول جانبي");
  let want = [1, 1, 1, 1]; want[im] = 0; ok(same(await sc(), want, 4), "مسكوه: +١ لكل واحد غير الدخيل");
  await page.click(`[data-io="${o.indexOf(w)}"]`); await sleep(200); want[im] = 1; ok(same(await sc(), want, 4), "خمّن صح: +١ للدخيل"); await shot("05-right");
  // ٢) ظلموا بريء وخمّن غلط، والرجوع وإعادة التصويت ما تحسب شي
  await page.click("#ag"); await sleep(60); c = []; while (await page.$("#pc")) { await page.click("#pc"); await sleep(40); c.push(await page.$eval(".card", e => ({ imp: e.className.includes("imposter"), w: e.querySelector(".big").textContent }))); await page.click("#nx"); await sleep(40); }
  im = c.findIndex(x => x.imp); w = c.find(x => !x.imp).w; const inno = (im + 1) % 4;
  await page.click("#rv"); await page.waitForSelector("[data-iv]"); await page.click("#bk"); await sleep(100); ok(!!(await page.$("#impQ")), "رجوع للأسئلة"); await page.click("#rv"); await page.waitForSelector("[data-iv]"); await page.click("#rc"); await sleep(100); await page.waitForSelector("[data-iv]"); await page.click("#bk"); ok(same(await sc(), want, 4), "الرجوع والإعادة بدون نقاط");
  await vote(inno); want[im] += 2; ok(same(await sc(), want, 4), "نجا: +٢ للدخيل"); ok((await page.$eval(".li-res", e => e.textContent)).includes("ظلمتوا"), "يقول مين انظلم"); await sleep(700);
  o = await page.$$eval("[data-io]", e => e.map(b => b.textContent)); await page.click(`[data-io="${o.findIndex(x => x !== w)}"]`); await sleep(200); ok(same(await sc(), want, 4) && (await page.$eval(".li-res", e => e.textContent)).includes(w), "خمّن غلط: بدون نقاط والكلمة تنكشف"); await shot("06-wrong");
  // ٣) الخروج وسط الطبول ما يحسب شي ولا يعلّق
  await deal(); const b4 = JSON.stringify(await sc()); await page.click("#rv"); await page.waitForSelector("[data-iv]"); await page.click('[data-iv="0"]'); await page.click("#op"); await page.evaluate(() => window.__rawqTest.go("local")); await sleep(2000); ok(JSON.stringify(await sc()) === b4 && !!(await page.$("#m1")), "الخروج وسط الطبول");
  // ٤) دخيلين وتعادل
  await setup(7, 2, 0, "عشوائي"); c = await deal(); await vote(-1); want = c.map(x => x.imp ? 2 : 0); ok(c.filter(x => x.imp).length === 2 && same(await sc(), want, 7), "دخيلين وتعادل: +٢ لكل دخيل"); await sleep(400); await shot("07-two");
  // ٥) الدخيل ما يدري: كلمته ما تطلع بالخيارات
  await setup(4, 1, 1, "أكلات"); c = await deal(); const cnt = {}; c.forEach(x => cnt[x.w] = (cnt[x.w] || 0) + 1); const w2 = Object.keys(cnt).find(k => cnt[k] === 1); w = Object.keys(cnt).find(k => cnt[k] === 3);
  await vote(-1); o = await page.$$eval("[data-io]", e => e.map(b => b.textContent)); ok(o.includes(w) && !o.includes(w2) && o.length === 8, `ما يدري (${w}/${w2}): ` + o.join("، ")); await sleep(400); await shot("08-hid");
  // ٦) كلمات شلتنا: «الاستراحة» و«استراحة» ما يطلعون مع بعض
  await setup(3, 1, 0, "كلمات شلتنا ✍️"); for (let i = 0; i < 3; i++) { c = await deal(); w = c.find(x => !x.imp).w; await vote(-1); o = await page.$$eval("[data-io]", e => e.map(b => b.textContent)); ok(o.includes(w) && o.length === 8 && !(o.includes("استراحة") && o.includes("الاستراحة")), "كلمات شلتنا: " + o.join("، ")); }
} else if (SC === "lwho") {
  // مين قالها بجوال واحد: كتابة، كشف، نقاط مثل الأونلاين، أطرف جواب، واتساب، وتغيير العدد وسط الكتابة
  const ok = (c, m) => { console.log(c ? "✔" : "✘", m); if (!c) errors.push(m); };
  const sc = () => page.evaluate(() => JSON.parse(localStorage.getItem("jalsa:scores") || "{}"));
  const A = ["نمت في العزيمة <b>", "ضعت في المول وأنا كبير وناديت أمي بالمكبر قدام الناس كلهم وما رحت له بعدها سنة كاملة والله", "ولا شي", "😂😂"];
  const write = async n => { for (let i = 0; i < n; i++) { await page.click("#pc"); await page.fill("#wIn", A[i]); await page.click("#wF .btn"); await sleep(80); } };
  await page.evaluate(() => window.__rawqTest.go("l-players")); await unsheet(); await page.click("#pm"); await sleep(100);
  for (const [i, n] of ["سعد", "نورة <b>", "عبدالرحمن الع", "فهد"].entries()) await page.fill("#ln" + i, n);
  await page.click("#done"); await sleep(200); await page.click("#m8"); await sleep(200); await write(2);
  await page.evaluate(() => window.__rawqTest.go("l-players")); await page.click("#pm"); await sleep(80); await page.click("#done"); await sleep(150); await page.click("#m8"); await sleep(200);
  ok((await page.$eval(".card.tap .big", e => e.textContent)) === "سعد" && !!(await page.$("#nq")), "تغيّر العدد وسط الكتابة يبدأ جولة جديدة");
  await page.evaluate(() => window.__rawqTest.go("l-players")); await page.click("#pp"); await sleep(80); await page.click("#done"); await sleep(150); await page.click("#m8"); await sleep(200);
  await write(4); await shot("02-guess"); const want = {}, N = ["سعد", "نورة <b>", "عبدالرحمن الع", "فهد"];
  for (let k = 0; k < 4; k++) {
    await page.click("#op"); ok(await page.$eval("#nx", b => b.disabled), "زر التالي يتأخر بعد الكشف"); await sleep(700);
    const who = N.indexOf(await page.$eval(".lw-a .hint b", e => e.textContent)), ids = await page.$$eval("[data-wr]", e => e.map(b => +b.dataset.wr));
    ok(ids.length === 3 && !ids.includes(who), "كاتب الجواب مو مع المخمّنين");
    for (const i of ids.slice(0, k)) { await page.click(`[data-wr="${i}"]`); want["p" + i] = (want["p" + i] || 0) + 1; }
    if (k === 1) { await page.click(`[data-wr="${ids[0]}"]`); await page.click(`[data-wr="${ids[0]}"]`); }
    if (3 - k) want["p" + who] = (want["p" + who] || 0) + 3 - k;
    if (k === 1) await shot("03-open"); console.log(await page.$eval("#nx", b => b.textContent)); await page.click("#nx"); await sleep(100);
  }
  const got = await sc(); console.log(JSON.stringify(got), JSON.stringify(want)); ok(N.every((_, i) => (got["p" + i] || 0) === (want["p" + i] || 0)), "النقاط");
  await page.click('[data-wb="0"]'); await page.click('[data-wb="1"]'); ok((await page.$$('[data-wb][aria-pressed="true"]')).length === 1, "أطرف جواب واحد بس"); await shot("04-res");
  await page.screenshot({ path: path.join(OUT, "04-full.png"), fullPage: true });
  await page.evaluate(() => { window.open = u => { window.__wa = u; return {}; }; }); await page.click("#lwWa");
  const m = decodeURIComponent((await page.evaluate(() => window.__wa)).split("text=")[1]); console.log(m); ok(m.includes("(أطرف جواب)") && m.includes("?go=local") && A.every(a => m.includes(a)), "رسالة الواتساب");
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "ما فيه سكرول جانبي");
  await page.click("#ls"); await sleep(200); await shot("05-scores"); await page.evaluate(() => window.__rawqTest.go("l-who")); await sleep(150); ok(!!(await page.$("#lwWa")) && JSON.stringify(await sc()) === JSON.stringify(got), "الرجوع من النقاط ما يحسبها مرتين");
  await page.click("#nq"); await sleep(150); ok(!!(await page.$("#pc")), "سؤال جديد");
} else if (SC === "liars") {
  // صح ولا خطأ بجوال واحد: بعد كل لفة تطلع «أقوى ممثل» و«كاشف الكذب»
  const ok = (c, m) => { console.log(c ? "✔" : "✘", m); if (!c) errors.push(m); };
  const G = k => page.evaluate(k => JSON.parse(localStorage.getItem("jalsa:" + k) || "null"), k);
  const turn = async (truth, right) => { await page.click("#cv"); await page.waitForSelector("#tt", { timeout: 5000 }); await page.click(truth ? "#tt" : "#ff"); for (const i of right) await page.click(`[data-rt="${i}"]`); };
  await unsheet(); await page.click("#roster"); for (const [i, n] of ["سعد", "نورة <b>", "عبدالرحمن الع"].entries()) await page.fill("#ln" + i, n);
  await page.click("#pm"); await page.click("#pm"); await page.click("#done"); await sleep(200); // ٣ لاعبين
  await page.click("#m7"); await sleep(300); ok(!(await page.$("#lr")), "أول ما تبدأ: ما فيه زر نتيجة");
  await turn(false, []); await shot("02-score"); await page.click("#nx"); await sleep(200); // سعد خدع ٢
  ok(await page.$("#lr"), "زر «مين أقوى ممثل؟» يطلع بعد أول دور"); await shot("03-say");
  await turn(true, [0, 2]); await page.click("#nx"); await sleep(200);
  await turn(false, [1]); await shot("04-last"); await page.click("#nx"); await sleep(150); // عبدالرحمن خدع ١
  ok(await page.$eval("#more", b => b.disabled), "زر «كمّلوا» يتأخر شوي"); await sleep(700); await shot("05-res");
  const cards = await page.$$eval(".ls-win", e => e.map(x => x.textContent)); console.log(cards.join(" ، "));
  ok(/سعد.*\+٢/.test(cards[0]), "أقوى ممثل"); ok(["سعد", "نورة <b>", "عبدالرحمن الع", "١ من ٢"].every(x => cards[1].includes(x)), "كاشف الكذب مع التعادل");
  const sc = await G("scores"); ok(sc.p0 === 3 && sc.p1 === 1 && sc.p2 === 2, "نقاط السهرة مثل أول");
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "ما فيه سكرول جانبي");
  await page.evaluate(() => { window.open = u => { window.__wa = u; return {}; }; }); await page.click("#tfWa");
  const m = decodeURIComponent((await page.evaluate(() => window.__wa)).split("text=")[1]); console.log(m); ok(m.includes("أقوى ممثل: *سعد*") && m.includes("?go=local"), "رسالة الواتساب");
  await page.click("#more"); await sleep(200); ok((await page.$eval(".tf-card .big", e => e.textContent)).includes("سعد"), "اللفة الثانية تبدأ من الأول");
  await page.click("#sk"); await sleep(100); await turn(true, [0]); await page.click("#nx"); await sleep(200);
  const p = (await G("tfS")).p; ok(p[0].t === 1 && p[1].t === 2 && p[0].h === 2 && p[0].s === 3, "التخطي ما ينحسب"); 
  await page.click("#sk"); await sleep(100); await page.evaluate(() => { const t = JSON.parse(localStorage.getItem("jalsa:tfS")); t.at -= 13 * 3600e3; localStorage.setItem("jalsa:tfS", JSON.stringify(t)); });
  await turn(false, [1]); await page.click("#nx"); await sleep(200); ok((await G("tfS")).p[0].t === 1 && !(await G("tfS")).p[1].t, "سهرة جديدة تبدأ من جديد");
  await page.click("#lr"); await sleep(700); await page.click("#reset"); await page.click("#reset"); await sleep(300); ok(!(await page.$("#tfWa")) && !(await G("tfS")), "المسح"); await shot("06-empty");
} else if (SC === "gallery") {
  // ارسم وخمّن بجوال واحد: الرسمات تتجمع في «معرض السهرة»، والوقت يوقف وهم يختارون مين عرفها
  const ok = (c, m) => { console.log(c ? "✔" : "✘", m); if (!c) errors.push(m); };
  const G = () => page.evaluate(() => JSON.parse(localStorage.getItem("jalsa:drG") || "null"));
  const start = async () => { await page.click("#pc"); await page.click("#go"); await sleep(150); };
  const draw = async (k, cls = k) => { const b = await (await page.$("#lCanvas")).boundingBox(), P = (x, y) => [b.x + b.width * x, b.y + b.height * y]; await page.click(`[data-dc="${cls}"]`);
    for (let s = 0; s < 2 + k; s++) { await page.mouse.move(...P(.2, .2 + s * .18)); await page.mouse.down(); for (let i = 1; i <= 10; i++) await page.mouse.move(...P(.2 + i * .06, .2 + s * .18 + Math.sin(i + s) * .08)); await page.mouse.up(); } };
  await unsheet(); await page.click("#roster"); for (const [i, n] of ["سعد", "نورة <b>", "عبدالرحمن الع"].entries()) await page.fill("#ln" + i, n);
  await page.click("#pm"); await page.click("#pm"); await page.click("#done"); await sleep(200); // ٣ لاعبين
  await page.click("#m6"); await sleep(200); ok(!(await page.$("#gal")), "أول ما تبدأ: ما فيه زر معرض");
  await page.clock.install(); await start(); await draw(1); await page.clock.runFor(10000); await page.click("#got"); await page.clock.runFor(30000); await page.click("#bk"); await page.clock.runFor(300);
  const left = await page.$eval("#lSec", e => e.textContent); const L0 = +left.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)); ok(L0 >= 66 && L0 <= 71, "الوقت وقف وهم يختارون: باقي " + left);
  ok(!(await G()), "«نكمل رسم» ما تحفظ شي"); await page.click("#got"); await page.click('[data-gw="1"]'); await page.clock.runFor(300); await shot("02-res");
  ok((await G()).l.length === 1 && !(await page.$eval("#nx", e => e.textContent)).includes("معرض"), "الرسمة انحفظت، واللفة ما خلصت");
  await page.click("#nx"); await page.clock.runFor(300); ok(await page.$("#gal"), "زر المعرض يطلع بعد أول رسمة"); await shot("03-pass");
  await start(); await draw(2); await page.clock.runFor(81000); ok((await page.$eval(".card .hint", e => e.textContent)).includes("محد عرفها") && (await G()).l.length === 2, "خلص الوقت: انحفظت مرة وحدة");
  await page.click("#nx"); await page.clock.runFor(300); await start(); await draw(3, 4); await page.clock.runFor(4000); await page.click("#got"); await page.click('[data-gw="0"]'); await page.clock.runFor(300);
  ok((await page.$eval("#nx", e => e.textContent)).includes("معرض"), "آخر اللفة يوديهم للمعرض"); await page.click("#nx"); await page.clock.runFor(100);
  ok(await page.$eval("#more", b => b.disabled), "زر «كمّلوا» يتأخر شوي"); await page.clock.runFor(900);
  const card = await page.$eval(".ls-win", e => e.textContent); console.log(card); ok(card.includes("سعد") && card.includes("عبدالرحمن الع") && !card.includes("نورة") && /أسرع تخمين: سعد/.test(card), "رسّام السهرة وأسرع تخمين");
  ok((await page.$$(".dg-i")).length === 3 && await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "٣ رسمات وما فيه سكرول جانبي");
  await page.click('[data-dg="1"]'); await page.clock.runFor(3000); await page.click('[data-dg="0"]'); await page.clock.runFor(3000);
  const g = await G(); ok(g.l[0].b === 1 && !g.l[1].b && (await page.$$('.dg-i[aria-pressed="true"]')).length === 1, "أطرف رسمة وحدة بس");
  await page.evaluate(() => scrollTo(0, 0)); await page.clock.runFor(500); await shot("04-gallery"); await page.screenshot({ path: path.join(OUT, "04-full.png"), fullPage: true });
  await page.evaluate(() => { window.open = u => { window.__wa = u; return {}; }; }); await page.click("#dgWa");
  const m = decodeURIComponent((await page.evaluate(() => window.__wa)).split("text=")[1]); console.log(m); ok(m.includes("أطرف رسمة") && m.includes("?go=local"), "رسالة الواتساب");
  await page.click("#dgImg"); await page.waitForSelector("img.share-img", { timeout: 8000 }); const src = await page.$eval("img.share-img", async e => { const b = await (await fetch(e.src)).blob(); return await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); }); });
  (await import("fs")).writeFileSync(path.join(OUT, "05-image.jpg"), Buffer.from(src.split(",")[1], "base64")); console.log("📸 05-image.jpg"); await page.click("#shX");
  await page.click("#more"); await page.clock.runFor(300); ok((await page.$eval(".card .big", e => e.textContent)).includes("سعد"), "اللفة الثانية تبدأ من الأول");
  await page.evaluate(() => { const t = JSON.parse(localStorage.getItem("jalsa:drG")); t.at -= 13 * 3600e3; localStorage.setItem("jalsa:drG", JSON.stringify(t)); });
  await start(); await page.clock.runFor(81000); ok((await G()).l.length === 3, "لوحة فاضية ما تنحفظ"); await page.click("#nx"); await page.clock.runFor(300); ok(!(await page.$("#gal")), "سهرة جديدة: المعرض فاضي");
  await start(); await draw(1); await page.click("#got"); await page.click('[data-gw="0"]'); ok((await G()).l.length === 1, "سهرة جديدة تبدأ من جديد");
  await page.click("#nx"); await page.clock.runFor(300); await page.click("#gal"); await page.clock.runFor(800); await page.click("#reset"); await page.click("#reset"); await page.clock.runFor(300); ok(!(await page.$("#dgWa")) && !(await G()), "المسح"); await shot("06-empty");
} else if (SC === "kalnew") {
  // كمّل الكلمة بجوال واحد: نعلّم القديمة «انلعبت» (أول ٥٤٢) ونلعب جولات ورا بعض لين تخلص الجديدة، لازم تطلع كلها بدون تكرار
  const { KALIMA } = await import(path.join(HERE, "../../content.js"));
  const OLD = 542, NEW = KALIMA.slice(OLD);
  await page.evaluate(ids => localStorage.setItem("jalsa:seen:kal", JSON.stringify(ids)), KALIMA.slice(0, OLD));
  const kal = () => page.evaluate(() => window.__rawqTest.kg()), say = async v => { await page.click("#rd"); await page.fill("#kIn", v); await page.click("#kF .btn"); await sleep(40); };
  await unsheet(); await page.click("#roster"); for (const [i, n] of ["سعد", "نورة", "فهد"].entries()) await page.fill("#ln" + i, n);
  await page.click("#pm"); await page.click("#pm"); await page.click("#done"); await sleep(200); await page.click("#m5"); await page.click("#go"); await sleep(200); await shot("02-kalnew");
  const got = [];
  while (got.length < NEW.length) { const k = await kal();
    if (k.stage === "end") { await sleep(700); await page.click("#rem"); await sleep(100); continue; }
    if (k.stage === "res") { await page.click("#nx"); await sleep(30); continue; }
    got.push(k.word); await say(k.word); }
  console.log("الجديدة:", NEW.length, "· طلع:", new Set(got).size, "مختلف · مثال:", got.slice(0, 4).join(" | "));
  if (new Set(got).size !== NEW.length || got.some(x => !NEW.includes(x))) errors.push("كمّل الكلمة: الجديدة ما طلعت صح");
  await shot("03-kalnew");
} else if (SC === "lkal") {
  // كمّل الكلمة بجوال واحد: نجم الجولة والثأر، والكلمة اللي محد يعرفها ما تعلّق اللعبة
  const ok = (c, m) => { console.log(c ? "✔" : "✘", m); if (!c) errors.push(m); };
  const G = k => page.evaluate(k => JSON.parse(localStorage.getItem("jalsa:" + k) || "null"), k), kal = () => page.evaluate(() => window.__rawqTest.kg());
  const say = async v => { await page.click("#rd"); await page.fill("#kIn", v); await page.click("#kF .btn"); await sleep(60); };
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  await unsheet(); await page.click("#roster"); for (const [i, n] of ["سعد", "نورة <b>", "عبدالرحمن الع"].entries()) await page.fill("#ln" + i, n);
  await page.click("#pm"); await page.click("#pm"); await page.click("#done"); await sleep(200); // سعد وعبدالرحمن أحمر، ونورة أزرق
  await page.click("#m5"); await page.click("#go"); await sleep(200);
  for (let i = 0; i < 3; i++) await say("ظظظ"); ok(!(await page.$("#kStuck")), "بعد ٣ أدوار: ما فيه مساعدة"); await say("ظظظ"); ok(await page.$("#kStuck"), "بعد ٤ أدوار بدون فايدة تطلع المساعدة"); await shot("02-stuck"); ok(await wide(), "ما فيه سكرول جانبي");
  let a = await kal(); await page.click("#kHelp"); await sleep(100); let b = await kal();
  ok(b.stage === "res" ? !b.last : b.mask.filter(Boolean).length > a.mask.filter(Boolean).length && b.miss === 0 && !(await page.$("#kStuck")), "كشف حرف"); ok(b.pts.r + b.pts.b === 0 && b.team === a.team && b.turn === a.turn, "الحرف المجاني بدون نقاط، والدور ما يتغير");
  if (b.stage === "q") { for (let i = 0; i < 4; i++) await say("ظظظ"); await page.click("#kSkip"); await sleep(100); }
  ok((await page.$eval(".card .hint", e => e.textContent)).includes("محد عرفها"), "كلمة ثانية: محد ياخذها"); await shot("03-skip");
  await page.click("#nx"); await sleep(60); let best = 0, sum = {};
  const play = async red => { for (;;) { const k = await kal(); if (k.stage === "end") break; if (k.stage === "res") { await page.click("#nx"); await sleep(40); continue; }
    const hid = k.mask.filter(c => !c).length; if ((k.team === "r") === red) { if (hid > 1) best = Math.max(best, hid); sum[k.turn] = (sum[k.turn] || 0) + hid + 3; await say(k.word); } else await say("ظظظ"); } };
  await play(true); let k = await kal(); ok(k.idx === 10 && k.won.r === 9 && k.pts.r === (sum[0] || 0) + (sum[2] || 0), "الأحمر كمّل ٩ كلمات، ونقاط اللاعبين = نقاط الفريق"); ok(k.st[0].p === sum[0] && k.st[2].p === sum[2] && k.shot.h === best, "نقاط كل لاعب وأقوى لقطة");
  ok(await page.$eval("#rem", b => b.disabled), "زر الثأر يتأخر شوي"); await sleep(700);
  const star = await page.$eval("#kStar", e => e.textContent), top = Math.max(sum[0], sum[2]); console.log(star); ok((sum[0] === top) === star.split("أقوى")[0].includes("سعد") && !star.includes("نورة"), "نجم الجولة");
  ok(!(await page.$("#kSer")) && await wide(), "أول جولة: بدون سلسلة، وبدون سكرول جانبي"); await page.screenshot({ path: path.join(OUT, "04-end.png"), fullPage: true });
  let sc = await G("scores"); ok(sc.p0 === 1 && sc.p2 === 1 && !sc.p1, "نقاط السهرة مثل أول (+١ لكل واحد بالفريق)");
  await page.click("#rem"); await sleep(100); k = await kal(); ok(k.idx === 1 && k.team === "b" && k.pts.r === 0 && !Object.keys(k.st).length, "الثأر: نفس الفرق والأزرق يبدأ، وكل شي من صفر");
  best = 0; sum = {}; await play(false); await sleep(700); const ser = await page.$eval("#kSer", e => e.textContent); console.log(ser); ok(/الأحمر ١.*الأزرق ١/.test(ser) && (await page.$eval("#kStar", e => e.textContent)).includes("نورة <b>"), "السلسلة ١-١ ونجم الثأر نورة"); await page.screenshot({ path: path.join(OUT, "05-ser.png"), fullPage: true });
  await page.evaluate(() => { window.open = u => { window.__wa = u; return {}; }; }); await page.click("#kWa"); const m = decodeURIComponent((await page.evaluate(() => window.__wa)).split("text=")[1]); console.log(m);
  ok(m.includes("فاز الفريق الأزرق") && m.includes("نجم الجولة: *نورة <b>*") && m.includes("?go=local"), "رسالة الواتساب");
  await page.click("#again"); await sleep(200); await page.click('[data-kt="0"]'); await page.click("#go"); await sleep(100); await page.click("#quit"); await page.click("#quit"); await sleep(200); await page.screenshot({ path: path.join(OUT, "06-quit.png"), fullPage: true }); ok(!(await page.$("#kStar")) && !(await page.$("#kWa")) && !(await page.$("#kSer")), "إنهاء بدري: بدون نجم ولا مشاركة، وتغيير الفرق يبدأ سلسلة جديدة");
} else if (SC === "ldrop") {
  // لاعب يطلع من السهرة بجوال واحد: نقاط الباقين وألقابهم ورسماتهم وفرقهم تبقى لهم
  const ok = (c, m) => { console.log(c ? "✔" : "✘", m); if (!c) errors.push(m); };
  const G = k => page.evaluate(k => JSON.parse(localStorage.getItem("jalsa:" + k) || "null"), k);
  await page.evaluate(() => { const t = Date.now(), S = (k, v) => localStorage.setItem("jalsa:" + k, JSON.stringify(v));
    S("players", 4); S("names", ["سعد", "نورة <b>", "فهد", "عبدالرحمن الع"]); S("scores", { p0: 1, p1: 7, p2: 3, p3: 5 }); S("scoresAt", t); S("fiveTurn", 3); S("kTeams", ["r", "b", "b", "r"]);
    S("mostT", { at: t, w: [{ i: 1, q: "ق١" }, { i: 2, q: "ق٢" }, { i: 3, q: "ق٣" }] }); S("fiveBest", { t: 4000, i: 3, at: t }); S("hhT", { at: t, n: 1, p: { 0: 10, 1: 20, 2: 30, 3: 40 } });
    S("tfS", { at: t, p: { 1: { f: 2, t: 1, h: 0, s: 0 }, 3: { f: 1, t: 1, h: 1, s: 1 } } });
    const k = "0,1,10,10,200,200"; S("drG", { at: t, l: [{ w: "بيت", d: 1, g: 0, s: 5, k }, { w: "شجرة", d: 2, g: 1, s: 6, k }, { w: "قطة", d: 3, g: 2, s: 7, k }, { w: "جمل", d: 0, g: null, s: 0, k }] }); });
  await page.reload(); await sleep(2500); await unsheet(); await page.evaluate(() => window.__rawqTest.go("l-players")); await sleep(200); await shot("02-players");
  const btns = await page.$$("[data-nx]"); ok(btns.length === 4, "زر ✕ لكل لاعب"); if (btns.length) {
  await page.click('[data-nx="1"]'); await sleep(100); await shot("03-armed"); ok((await G("players")) === 4, "أول ضغطة تتأكد بس"); ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "ما فيه سكرول جانبي");
  await page.click('[data-nx="1"]'); await sleep(200); await shot("04-after");
  const eq = (a, b, m) => { const x = JSON.stringify(a), y = JSON.stringify(b); ok(x === y, m + (x === y ? "" : ` ${x} ≠ ${y}`)); };
  eq([await G("players"), await G("names")], [3, ["سعد", "فهد", "عبدالرحمن الع"]], "الأسماء"); eq(await G("scores"), { p0: 1, p1: 3, p2: 5 }, "النقاط"); eq(await G("kTeams"), ["r", "b", "r"], "الفرق"); eq(await G("fiveTurn"), 2, "دور خمسة بعشر"); eq((await G("fiveBest")).i, 2, "أسرع خمسة");
  eq((await G("mostT")).w, [{ i: 1, q: "ق٢" }, { i: 2, q: "ق٣" }], "الألقاب"); eq((await G("hhT")).p, { 0: 10, 1: 30, 2: 40 }, "مجموع إنسان حيوان"); eq(Object.keys((await G("tfS")).p), ["2"], "أقوى ممثل");
  eq((await G("drG")).l.map(x => [x.w, x.d, x.g]), [["شجرة", 1, 99], ["قطة", 2, 1], ["جمل", 0, null]], "المعرض");
  await page.click("#done"); await sleep(200); for (const v of ["l-scores", "l-titles", "l-dgal", "l-liars", "l-five", "l-tf", "l-draw", "l-kal", "l-kq", "l-play", "l-who", "l-hhnj", "l-most"]) { await page.evaluate(v => window.__rawqTest.go(v), v); await sleep(250); const t = await page.$eval("#view", e => e.textContent); ok(!/نورة|undefined|null|NaN/.test(t), v + " بدون أثر"); if (v === "l-scores" || v === "l-dgal") await shot("05-" + v); }
  await page.evaluate(() => window.__rawqTest.go("l-players")); await sleep(200); await page.click('[data-nx="2"]'); await page.click('[data-nx="2"]'); await sleep(200); ok(!(await page.$("[data-nx]")) && (await G("players")) === 2, "آخر لاعبين: ما فيه ✕");
  await page.click("#pp"); await sleep(150); eq(await page.$eval("#ln2", e => e.value), "", "لاعب جديد يبدأ فاضي"); eq((await G("scores")).p2, undefined, "وبدون نقاط اللي طلع"); }
} else if (SC === "titles") {
  // مين أكثر واحد بجوال واحد: عدّ، اختاروا مين أخذها، وآخر السهرة ألقاب ورسالة واتساب
  const ok = (c, m) => { console.log(c ? "✔" : "✘", m); if (!c) errors.push(m); };
  const T = () => page.evaluate(() => JSON.parse(localStorage.getItem("jalsa:mostT") || "null")?.w || []);
  const q = () => page.$eval(".card .mid", e => e.textContent.replace(/؟$/, ""));
  const count = async () => { await page.click("#cb"); await page.waitForSelector("[data-lt]", { timeout: 5000 }); };
  await unsheet(); await page.click("#m2"); await sleep(300); await shot("02-most");
  ok(!(await page.$("#lt")) && !(await page.$("[data-lt]")), "قبل العد: ما فيه اختيار ولا ألقاب");
  await page.click("#cb"); await sleep(300); await page.click("#nx"); await sleep(2800); ok(!(await page.$("[data-lt]")), "سؤال ثاني وسط العد يوقف العد");
  await count(); await shot("03-noname");
  const q0 = await q(); await page.click("#ltNm"); await sleep(200);
  for (const [i, n] of ["سعد", "نورة <b>", "عبدالرحمن الع"].entries()) await page.fill("#ln" + i, n);
  await page.click("#done"); await sleep(300); ok(await q() === q0 && !(await page.$("#ltNm")), "كتابة الأسماء ترجع لنفس السؤال");
  await page.click('[data-lt="0"]'); await page.click('[data-lt="1"]'); await page.click('[data-lt="1"]'); await sleep(100);
  ok(JSON.stringify(await T()) === JSON.stringify([{ i: 0, q: q0 }]), "الضغط مرة ثانية يشيل اللقب"); await shot("04-picked");
  await page.click("#cb"); await page.waitForSelector("#cb:not([disabled])"); await sleep(100); ok((await T()).length === 1, "إعادة العد ما تكرر اللقب");
  for (let k = 0; k < 7; k++) { await page.click("#nx"); await sleep(80); await count(); await page.click('[data-lt="0"]'); if (k < 3) await page.click('[data-lt="2"]'); if (k === 4) await page.click('[data-lt="4"]'); }
  await page.click("#lt"); await sleep(300); await shot("05-titles"); await page.screenshot({ path: path.join(OUT, "05-full.png"), fullPage: true });
  const names = await page.$$eval(".lt-p b", e => e.map(x => x.firstChild.textContent + "|" + x.querySelector("small").textContent)); console.log(names.join(" ، "));
  ok(names[0] === "سعد|٨ ألقاب" && names[1] === "عبدالرحمن الع|٣ ألقاب" && names[2] === "اللاعب ٥|لقب واحد", "الترتيب والعدد");
  await page.evaluate(() => { window.open = u => { window.__wa = u; return {}; }; }); await page.click("#ltWa");
  const m = decodeURIComponent((await page.evaluate(() => window.__wa)).split("text=")[1]); console.log(m); ok(m.includes("*سعد*") && m.includes("و٣ ألقاب غيرها") && m.includes("?go=local"), "رسالة الواتساب");
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "ما فيه سكرول جانبي");
  await page.evaluate(() => { const t = JSON.parse(localStorage.getItem("jalsa:mostT")); t.at -= 13 * 3600e3; localStorage.setItem("jalsa:mostT", JSON.stringify(t)); });
  await page.click("#more"); await sleep(200); await page.click("#nx"); await count(); await page.click('[data-lt="1"]'); ok((await T()).length === 1, "سهرة جديدة تبدأ من جديد");
  await page.click("#lt"); await sleep(200); await page.click("#reset"); await page.click("#reset"); await sleep(300); ok(!(await page.$("#ltWa")) && !(await T()).length, "المسح"); await shot("06-empty");
} else if (SC === "skr" || SC === "skrno") {
  // رجّع سلسلتك: فاته يوم واحد وسلسلته ٥ ← يخلّص مهام اليوم الثلاث ← ترجع ٦. ولو فاته يومين ما فيه رجعة
  const ok = (c, m) => { console.log(c ? "✔" : "✘", m); if (!c) errors.push(m); };
  const U = () => page.evaluate(u => { const d = globalThis.__FBM.docs.get("users/" + u); return { xp: d.xp, streak: d.streak, skr: d.stats?.skr, tk: d.stats?.tk }; }, UID);
  await unsheet(); await page.evaluate(() => window.__rawqTest.streak(5, Date.now() - 2 * 864e5)); await sleep(500);
  let u = await U(); console.log(JSON.stringify(u)); ok(u.streak === 1 && u.skr?.n === 5, "انقطعت: بدأت من ١ والرجعة محفوظة ٥");
  ok(!!(await page.$("#skrGo")), "نافذة السلسلة فيها «رجّع سلسلتك»"); await shot("02-broke");
  await page.click("#skrGo"); await sleep(300); ok(!!(await page.$(".tk-s .skr-box")), "المهام فيها تذكير الرجعة"); await shot("03-tasks");
  await unsheet(); await page.evaluate(() => window.__rawqTest.go("home")); await sleep(300); const ln = await page.$eval("#tkBtn", e => e.textContent); console.log(ln); ok(ln.includes("🛟"), "بطاقة المهام بالرئيسية تقول ترجع سلسلتك"); await shot("04-home");
  // نخلّص الثلاث (بيانات السيرفر) ونستلم
  await page.evaluate(async uid => { const k = window.__rawqTest.dailyNo(); localStorage.setItem("jalsa:daily:" + k, JSON.stringify({ g: ["سلامة"], done: true, won: true }));
    const m = await import("https://www.gstatic.com/__fbmock.js"); const d = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
    const tk = { d, n: 5, w: 3, r: 2, p: 2, g: ["most", "imp", "kal", "draw", "tf", "who", "bal", "jak", "dom", "uno", "five", "hhnj", "qad"], got: [] }; /* كل الألعاب عشان «العب لعبة اليوم» تنحسب أي يوم */ window.__rawqTest.stats({ tk });
    await m.updateDoc({ path: "users/" + uid, type: "doc", id: uid }, { "stats.tk": tk }); }, UID);
  if (SC === "skrno") {
    // السيرفر يرفض كتابة السلسلة: جائزة المهام لازم توصل، والسلسلة تبقى ١
    const xp0 = (await U()).xp; await page.evaluate(() => { globalThis.__denyTx = "streak"; });
    await sleep(600); await page.evaluate(() => window.__rawqTest.go("home")); await sleep(300); await page.click("#tkBtn"); await sleep(200); await page.click("#tkGet"); await sleep(1500);
    u = await U(); console.log(JSON.stringify(u)); ok(u.xp === xp0 + 60 && u.tk?.got?.length === 3, "الرفض ما ضيّع جائزة المهام (+٦٠)"); ok(u.streak === 1 && !u.skr?.ok, "السلسلة ما رجعت (السيرفر رفض)");
    ok(!(await page.$("#tkGet")), "زر الجائزة اختفى بعد الاستلام"); await shot("05-denied");
    await page.evaluate(() => { globalThis.__denyTx = ""; });
  } else {
  await sleep(600); await page.evaluate(() => window.__rawqTest.go("home")); await sleep(300); await page.click("#tkBtn"); await sleep(200); await page.click("#tkGet"); await sleep(1200);
  u = await U(); console.log(JSON.stringify(u)); ok(u.streak === 6 && u.skr?.ok === 1, "رجعت السلسلة ٦"); await shot("05-fixed");
  ok(!(await page.$(".tk-s .skr-box")), "التذكير اختفى بعد الرجعة");
  }
  // فاته يومين: ما فيه رجعة
  await unsheet(); await page.evaluate(() => window.__rawqTest.streak(8, Date.now() - 3 * 864e5)); await sleep(500); u = await U(); ok(u.streak === 1 && (SC === "skrno" || u.skr?.ok === 1) && !(await page.$("#skrGo")), "فاته يومين: ما فيه رجعة");
  // سلسلة يومين بس: ما فيه رجعة
  await unsheet(); await page.evaluate(() => window.__rawqTest.streak(2, Date.now() - 2 * 864e5)); await sleep(500); ok(!(await page.$("#skrGo")), "سلسلة قصيرة (٢): ما فيه رجعة");
} else if (SC === "back") {
  // هدية رجعتك: غاب ٣ أيام أو أكثر ← +١٠٠ خبرة فوق السلسلة مرة وحدة. غاب يومين: ما فيه. ولو السيرفر رفض الزيادة: السلسلة العادية توصل
  const ok = (c, m) => { console.log(c ? "✔" : "✘", m); if (!c) errors.push(m); };
  const U = () => page.evaluate(u => { const d = globalThis.__FBM.docs.get("users/" + u); return { xp: d.xp, streak: d.streak }; }, UID);
  await unsheet(); let x0 = (await U()).xp;
  await page.evaluate(() => window.__rawqTest.streak(6, Date.now() - 5 * 864e5)); await sleep(600);
  let u = await U(); console.log(JSON.stringify(u)); ok(u.streak === 1 && u.xp === x0 + 15 + 100, "غاب ٤ أيام: +١٥ السلسلة +١٠٠ هدية الرجعة");
  ok(!!(await page.$(".streak-s .sk-back")), "النافذة فيها «هدية رجعتك»"); const h = await page.$eval(".streak-s h3", e => e.textContent); ok(h.includes("رجعتك"), "العنوان: أهلاً برجعتك");
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "ما فيه سكرول جانبي"); await shot("02-back");
  // نفس اليوم مرة ثانية: ما تتكرر
  await unsheet(); x0 = (await U()).xp; await page.evaluate(() => window.__rawqTest.streak(1, Date.now())); await sleep(500); ok((await U()).xp === x0 && !(await page.$(".sk-back")), "نفس اليوم: ما تتكرر");
  // غاب يومين بس (gap=3): ما فيه هدية
  await unsheet(); x0 = (await U()).xp; await page.evaluate(() => window.__rawqTest.streak(4, Date.now() - 3 * 864e5)); await sleep(500); u = await U(); ok(u.xp === x0 + 15 && !(await page.$(".sk-back")), "غاب يومين: سلسلة عادية بدون هدية");
  // يوم عادي ورا يوم: ما فيه هدية
  await unsheet(); x0 = (await U()).xp; await page.evaluate(() => window.__rawqTest.streak(2, Date.now() - 864e5)); await sleep(500); u = await U(); ok(u.streak === 3 && u.xp === x0 + 25 && !(await page.$(".sk-back")), "يوم ورا يوم: عادي");
  // السيرفر يرفض الزيادة الكبيرة: السلسلة العادية توصل بدون هدية
  await unsheet(); x0 = (await U()).xp; await page.evaluate(x => { globalThis.__denyUpd = (p, d) => p.startsWith("users/") && typeof d.xp === "number" && d.xp - x > 95; }, x0);
  await page.evaluate(() => window.__rawqTest.streak(9, Date.now() - 10 * 864e5)); await sleep(800); u = await U(); console.log(JSON.stringify(u));
  ok(u.streak === 1 && u.xp === x0 + 15 && !(await page.$(".sk-back")) && !!(await page.$(".streak-s")), "الرفض: السلسلة وصلت بدون الهدية"); await shot("03-denied");
  await page.evaluate(() => { globalThis.__denyUpd = null; });
} else if (SC === "pick") {
  // «محتارين وش تلعبون؟»: كل عدد يطلع لعبة تناسبه، و«غيرها» ما تعيد نفس اللعبة، و«يلا نلعبها» تفتح بطاقة اللعبة
  const ok = (c, m) => { console.log(c ? "✔" : "✘", m); if (!c) errors.push(m); };
  await sleep(800); await unsheet();
  await page.$eval("#pickBtn", e => e.scrollIntoView({ block: "center" })); await sleep(200); await shot("01-btn");
  await page.click("#pickBtn"); await sleep(300); await shot("02-ask");
  const lim = { 2: [2, 12], 3: [3, 12], 4: [4, 12], 6: [6, 8], 9: [9, 12] };
  const cat = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-pn]")].map(b => [b.dataset.pn, b.textContent])));
  ok(Object.keys(cat).length === 5, "٥ أعداد: " + Object.values(cat).join(" "));
  for (const n of ["2", "4", "9", "6"]) {
    await page.click(`[data-pn="${n}"]`); await sleep(900);
    const t1 = await page.$eval("#pickT", e => e.textContent); await page.click("#pickRe"); await sleep(900);
    const t2 = await page.$eval("#pickT", e => e.textContent);
    ok(t1 && t2 && t1 !== t2, `${cat[n]}: ${t1} ← غيرها ← ${t2}`);
    if (n === "9") ok(![t1, t2].some(t => /بلوت|جكارو|ضومنة|أونو|قضية/.test(t)), "+٨ ما تطلع ألعاب الأربعة والثمانية");
    if (n === "4") await shot("03-four");
  }
  await page.click("#pickGo"); await sleep(400);
  ok(!!(await page.$(".gs-ic")), "يلا نلعبها تفتح بطاقة اللعبة"); await shot("04-card");
} else if (SC === "tasks") {
  // مهام اليوم: نثبّت الوقت على يوم معروف ونمشي جولات وهمية
  const ok = (c, m) => { console.log(c ? "✔" : "✘", m); if (!c) errors.push(m); };
  const U = () => page.evaluate(u => { const d = globalThis.__FBM.docs.get("users/" + u); return { xp: d.xp, tk: d.stats?.tk }; }, UID);
  const home = async () => { await page.evaluate(() => window.__rawqTest.go("home")); await sleep(300); await unsheet(); };
  const line = () => page.$eval("#tkBtn", e => e.textContent.replace(/\s+/g, " "));
  const rows = async () => { await home(); await page.click("#tkBtn"); await sleep(200); return page.$$eval(".tk-row", e => e.map(x => (x.classList.contains("on") ? "✓" : "") + x.querySelector("b").textContent)); };
  const word = () => page.evaluate(() => { const k = window.__rawqTest.dailyNo(); localStorage.setItem("jalsa:daily:" + k, JSON.stringify({ g: ["سلامة"], done: true, won: false })); });
  const endRound = async (o = {}) => { // جولة خلصت في غرفة فيها أنا ولاعب ثاني (حقيقي أو بوت)
    await page.evaluate(([uid, o]) => { const f = globalThis.__FBM; const k = [...f.docs.keys()].find(k => /^rooms\/[A-Z0-9]{5}$/.test(k) && f.docs.get(k).players?.[uid]); window.__rk = k; }, [UID, o]);
    const set = async d => { await page.evaluate(async d => { const m = await import("https://www.gstatic.com/__fbmock.js"); await m.updateDoc({ path: window.__rk, type: "doc", id: window.__rk.split("/")[1] }, d); }, d); await sleep(500); };
    const pid = o.bot ? "bot_1" : "u_real"; const r = (endRound.r = (endRound.r || 0) + 1);
    await set({ round: r, game: o.game || "most", phase: "most", public: !!o.pub, roundPlayers: [UID, pid], prompt: "مين؟", ["players." + pid]: { username: "saad", at: 1, ...(o.bot ? { bot: true } : {}) }, ["names." + pid]: "saad" });
    await set({ phase: "mresult", result: { tally: {}, top: [] }, ...(o.win ? { ["scores." + UID]: r } : {}) }); await set({ phase: "lobby" }); await sleep(300); await unsheet(); };
  const day = async iso => { await page.clock.setSystemTime(new Date(iso)); };
  await day("2026-12-16T09:00:00Z"); const seen = new Set();
  for (let i = 0; i < 9; i++) { await day(new Date(Date.parse("2026-12-16T09:00:00Z") + i * 864e5).toISOString()); const L = await rows(); seen.add(L.map(x => x.split(":")[0]).join("|")); console.log(L.join(" | ")); if (i === 0) await shot("02-sheet"); }
  ok(seen.size === 9, "٩ أيام ورا بعض كلها مختلفة: " + seen.size);
  // ندوّر يوم مهامه: جولتين + لاعب حقيقي (D%3=0 و social=r1)
  let D = Math.floor(Date.parse("2026-12-16") / 864e5); while (D % 3 !== 0 || (D + Math.floor(D / 3)) % 3 !== 0) D++;
  const T = new Date(D * 864e5 + 9 * 3600e3).toISOString(); await day(T);
  let L = await rows(); console.log(L.join(" | ")); ok(L[1] === "العب جولتين" && L[2] === "العب جولة مع لاعب حقيقي" && !L.join().includes("✓"), "يوم جديد يبدأ من الصفر");
  await home(); await page.evaluate(() => window.__rawqTest.createRoom("most")); await sleep(900); await unsheet();
  await endRound({ bot: true }); let u = await U(); console.log(JSON.stringify(u)); ok(u.tk?.n === 1 && u.tk.r === 0, "جولة مع بوت: ما تنحسب لاعب حقيقي");
  await endRound(); u = await U(); console.log(JSON.stringify(u)); ok(u.tk.n === 2 && u.tk.r === 1, "جولة مع لاعب حقيقي انحسبت");
  await home(); await sleep(300); console.log(await line()); ok((await line()).includes("+٣٠"), "الرئيسية تقول +٣٠"); await shot("03-home-ready");
  // النت فصل: ما ينصرف شي ويقدر يعيد
  const x0 = (await U()).xp; await page.click("#tkBtn"); await sleep(200); await shot("04-claim");
  await page.evaluate(() => { globalThis.__failTx = true; }); await page.click("#tkGet"); await sleep(600); ok((await U()).xp === x0 && !(await page.$eval("#tkGet", b => b.disabled)), "النت فصل: ما انصرف ويقدر يعيد");
  await page.evaluate(() => { globalThis.__failTx = false; }); await page.click("#tkGet"); await sleep(700); u = await U(); ok(u.xp === x0 + 30 && u.tk.got.length === 2, "استلم +٣٠: " + (u.xp - x0)); await shot("05-claimed");
  ok(!(await page.$("#tkGet")), "زر الجائزة اختفى");
  // جولة بعد الاستلام ما ترجّع الجائزة
  await page.evaluate(() => window.__rawqTest.go("room")); await sleep(300); await unsheet(); await endRound(); ok((await U()).tk.got.length === 2, "الاستلام محفوظ بعد جولة ثانية");
  // كلمة اليوم: الثالثة + الزيادة
  await word(); const x1 = (await U()).xp; await home(); ok((await line()).includes("+٣٠"), "الثالثة ومعها الزيادة: +٣٠");
  // جهاز ثاني استلمها قبل: ما تنصرف مرتين
  await page.click("#tkBtn"); await sleep(200); await page.evaluate(u => { globalThis.__FBM.docs.get("users/" + u).stats.tk.got = ["day", "n2", "r1"]; }, UID); await page.click("#tkGet"); await sleep(700);
  ok((await U()).xp === x1, "جهازين: ما انصرفت مرتين"); await shot("06-all"); await home(); console.log(await line()); ok((await line()).includes("خلصتها كلها"), "خلصت كلها"); await shot("07-home-done");
  await day(new Date(Date.parse(T) + 864e5).toISOString()); L = await rows(); ok(!L.join().includes("✓"), "بكرة تتجدد");
  errors.splice(0, errors.length, ...errors.filter(e => !e.includes("mock: النت فصل")));
} else if (SC === "year") {
  // سنتك في روق: ديسمبر، وبعدها يناير (جولات يناير ما تنحسب)، وبعد ٧ يناير تختفي
  const ok = (c, m) => { console.log(c ? "✔" : "✘", m); if (!c) errors.push(m); };
  const open = async (iso, u) => { await page.clock.setSystemTime(new Date(iso));
    await page.evaluate(([id, u]) => { for (const k of Object.keys(localStorage)) if (k.startsWith("jalsa:me:")) localStorage.removeItem(k); window.__u = [id, u]; }, [UID, u]);
    await ctx.addInitScript(([id, u]) => { Object.assign(window.__MOCK_SEED["users/" + id], u); }, [UID, u]);
    await page.goto(BASE, { waitUntil: "domcontentloaded" }); await sleep(2500); await unsheet(); };
  const card = () => page.$("#yearBtn"), Y = () => page.evaluate(() => window.__rawqTest.year());
  const S = { games: 70, wins: 33, night: 12, g_daily: 9, g_bal: 30, g_imp: 18, g_jak: 9, g_dom: 4 }, P = { u_a: { n: "abusaad", c: 14 }, u_b: { n: "nora", c: 9 } };
  ok(!(await card()), "حساب بدون جولات: ما تطلع البطاقة");
  await open("2026-12-17T18:00:00Z", { stats: S, mon: { m: "2026-12", r: 61, w: 33, g: { bal: 30 }, p: P, d: [1] } });
  ok(!!(await card()), "ديسمبر: البطاقة طلعت"); await page.evaluate(() => document.querySelector("#yearBtn")?.scrollIntoView({ block: "center" })); await shot("02-card");
  let d = await Y(); console.log(JSON.stringify(d)); ok(d.sub.includes("٦١ جولة") && d.sub.includes("abusaad") && d.sub.includes("بلوت"), "الأرقام صح وكلمة اليوم برا الجولات");
  await page.click("#yearBtn"); await page.waitForSelector(".share-img", { timeout: 15000 }); await sleep(300); await shot("03-sheet");
  const b64 = await page.evaluate(async () => { const b = await (await fetch(document.querySelector(".share-img").src)).blob(); return new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(",")[1]); f.readAsDataURL(b); }); });
  (await import("fs")).writeFileSync(path.join(OUT, "04-image.jpg"), Buffer.from(b64, "base64"));
  await unsheet(); ok(!(await card()), "بعد ما يشوفها تختفي من الرئيسية");
  await page.evaluate(() => { window.__rawqTest.go("profile"); }); await sleep(500); await page.click('[data-ps="wrap"]').catch(() => {}); await sleep(200); ok(!!(await page.$("#yearPf")), "الزر باقي في ملخصي"); await shot("05-profile");
  await open("2027-01-03T18:00:00Z", { stats: { ...S, wins: 36, g_bal: 35, g_daily: 12 }, mon: { m: "2027-01", r: 5, w: 3, g: { bal: 5 }, p: { u_z: { n: "janonly", c: 50 } }, d: [2] }, monPrev: { m: "2026-12", r: 61, w: 33, g: { bal: 30 }, p: P, d: [1] } });
  ok(!!(await card()), "أول يناير: ترجع مرة ثانية"); d = await Y(); console.log(JSON.stringify(d)); ok(d.sub.includes("٦١ جولة") && d.sub.includes("فزت ٣٣") && !d.sub.includes("janonly"), "جولات يناير ما انحسبت");
  // بعد ما ينحفظ y0 (أول جولة في ٢٠٢٧) البطاقة تنحسب منه: السهر وكلمة اليوم يرجعون، وجولات يناير برا
  await open("2027-01-03T18:00:00Z", { stats: { ...S, wins: 36, g_bal: 35, g_daily: 12, night: 13, y0: { y: "2027", g: { bal: 30, imp: 18, jak: 9, dom: 4, daily: 12 }, w: 33, n: 12 } }, mon: { m: "2027-01", r: 5, w: 3, g: { bal: 5 }, p: { u_z: { n: "janonly", c: 50 } }, d: [2] }, monPrev: { m: "2026-12", r: 61, w: 33, g: { bal: 30 }, p: P, d: [1] } });
  d = await Y(); console.log(JSON.stringify(d)); ok(d && d.sub.includes("٦١ جولة") && d.sub.includes("فزت ٣٣") && d.sub.includes("١٢ جولة بعد الساعة ٢") && d.sub.includes("كلمة اليوم ١٢") && !d.sub.includes("janonly"), "يناير مع y0: السهر وكلمة اليوم رجعوا وجولات يناير برا");
  // ySnap: أول جولة بالسنة الجديدة تحفظ مجموع اللي قبلها (وننقص جولات يناير اللي انلعبت قبل)
  const SN = o => page.evaluate(o => window.__rawqTest.ysnap(o), o), S2 = { ...S, wins: 36, g_bal: 35, g_daily: 12 };
  let y0 = (await SN(S2)).y0; console.log(JSON.stringify(y0)); ok(y0?.y === "2027" && y0.g.bal === 30 && y0.g.imp === 18 && y0.g.daily === 12 && y0.w === 33 && y0.n === 12, "يناير: مجموع ٢٠٢٦ انحفظ بدون جولات يناير");
  ok((await SN({ ...S2, y0: { y: "2027", g: { bal: 1 }, w: 1, n: 0 } })).y0.g.bal === 1, "مرة وحدة بالسنة: ما ينكتب فوقه");
  await page.clock.setSystemTime(new Date("2026-12-31T12:00:00Z")); ok(!(await SN(S2)).y0, "قبل ٢٠٢٧ ما ينحفظ شي");
  await page.clock.setSystemTime(new Date("2028-01-02T12:00:00Z")); const s28 = await SN({ ...S2, y0: { y: "2027", g: { bal: 30 }, w: 33, n: 12 } }); ok(s28.y0.y === "2028" && s28.yp?.y === "2027", "٢٠٢٨: القديم يروح yp عشان بطاقة ٢٠٢٧ تكمل لين ٧ يناير");
  await page.clock.setSystemTime(new Date("2027-01-08T09:00:00Z")); await page.evaluate(() => window.__rawqTest.go("home")); await sleep(400); ok(!(await card()), "بعد ٧ يناير تختفي");
} else if (SC === "pubfail") {
  // غرفة عامة تفشل (النت فصل) وبعدها غرفة خاصة: لازم تطلع خاصة، مو عامة
  await page.evaluate(() => window.__rawqTest.go("pub")); await sleep(700); await unsheet(); await shot("02-pub");
  if (!(await page.$("#pubGo")) && await page.$("#pubNew")) { await page.click("#pubNew"); await sleep(300); }
  await page.evaluate(() => { globalThis.__failSet = "rooms/"; }); await page.click("#pubGo"); await sleep(900);
  await page.evaluate(() => { globalThis.__failSet = null; }); await page.evaluate(() => window.__rawqTest.createRoom("uno")); await sleep(900); await shot("03-private");
  const R = await page.evaluate(() => [...globalThis.__FBM.docs.entries()].filter(([k]) => /^rooms\/[A-Z0-9]{5}$/.test(k)).map(([, v]) => ({ g: v.game, pub: v.public, listed: v.listed })));
  console.log("الغرف:", JSON.stringify(R)); if (R.length !== 1 || R[0].pub || R[0].listed) errors.push("الغرفة الخاصة طلعت عامة");
  errors.splice(0, errors.length, ...errors.filter(e => !e.includes("mock: النت فصل")));
} else if (SC === "bid") {
  // عدّاد وقت الشراء في البلوت: يطلع فوق الأزرار في الشراء الأول والثاني والدبل، ينزل، يحمر آخر ٥ ثواني، وما يطلّع الورق برا الشاشة
  const st = () => page.evaluate(uid => { const r = [...globalThis.__FBM.docs.entries()].find(([k, v]) => /^rooms\/[A-Z0-9]{5}$/.test(k) && v.players?.[uid]); const b = r?.[1].bal; return r ? { id: r[0], ph: b?.phase, v: b?.v, mine: b?.order?.[b.turn] === uid, k: b?.order?.indexOf(uid) } : null; }, UID);
  const num = t => t == null ? null : +String(t).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g, "");
  const ui = () => page.evaluate(() => { const s = document.querySelectorAll("#bSec"), h = document.querySelector(".uhand")?.getBoundingClientRect(), B = [...document.querySelectorAll(".bbids .bbid")]; return { n: s.length, t: s[0]?.textContent, hot: !!s[0]?.classList.contains("hot"), btns: B.map(b => b.textContent.trim()), dead: B.reduce((n, b) => { const r = b.getBoundingClientRect(); let d = 0; for (let y = r.top + 3; y < r.bottom - 2; y++) { const e = document.elementFromPoint(r.left + r.width / 2, y); if (y < innerHeight && !b.contains(e)) d++; } return Math.max(n, d); }, 0), cut: B.some(b => { const r = b.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth || r.bottom > innerHeight; }), tight: B.some(b => b.scrollWidth > b.clientWidth + 1), hand: Math.round(h?.bottom || 0), vh: innerHeight, sw: document.documentElement.scrollWidth - innerWidth }; });
  const ok = (c, m) => { console.log(c ? "✓" : "✗", m); if (!c) errors.push(m); };
  const check = async n => { const u = await ui(); console.log(n, JSON.stringify(u)); ok(u.btns.length > 1 && u.n === 1 && num(u.t) > 0 && num(u.t) <= 15, n + ": العدّاد طالع مع الأزرار"); ok(u.hand <= u.vh + (u.vh < 600 ? 50 : 0) && u.sw <= 0 && !u.cut, n + ": الورق والأزرار داخل الشاشة"); ok(!u.dead, n + ": كل الزر ينضغط (مغطى " + u.dead + " بكسل)"); await shot("bid-" + n); return u; };
  let m; for (let i = 0; i < 40; i++) {
    await page.evaluate(() => window.__rawqTest.go("home")); await sleep(300); await unsheet(); await page.locator(`[data-game-card="bal"]`).first().click(); await sleep(250); await page.click("#gsBot");
    for (let j = 0; j < 60 && !(m = await st())?.ph; j++) await sleep(50);
    await unsheet(); await sleep(650); m = await st(); if (m?.mine && m.ph === "bid1") break; await page.evaluate(() => window.__rawqTest.leave()); await sleep(300);
  }
  const set = async (phase, extra = {}) => { m = await st(); await page.evaluate(async ([id, o]) => { const M = await import("https://www.gstatic.com/__fbmock.js"); await M.updateDoc({ path: id, type: "doc", id: id.split("/")[1] }, o); }, [m.id, { "bal.phase": phase, "bal.turn": m.k, "bal.v": m.v + 1, ...extra }]); await sleep(500); };
  const a = await check("bid1"); await page.click('[data-bid="sun"]'); await sleep(3000); const b = await ui(); ok(num(b.t) < num(a.t), "ينزل: " + a.t + " ← " + b.t);
  const m1 = await st(); ok(m1.v === m.v && m1.id === m.id, "الضغطة الأولى على صن ما تشتري (" + JSON.stringify([m, m1, b.t, b.btns]) + ")");
  await set("bid2", { "bal.asked": 2 }); await check("bid2");
  await set("dbl", { "bal.mode": "hokm", "bal.trump": "s", "bal.buyer": (m.k + 1) % 4, "bal.mult": 1, "bal.dbl": { s: 0, t0: 0 } }); await check("dbl");
  await set("bid1"); await sleep(10600); const h = await ui(); console.log("آخر الوقت", h.t); ok(h.hot && num(h.t) <= 5, "يحمر آخر ٥ ثواني"); await shot("bid-hot");
  await sleep(6500); const z = await st(); ok(z.v > m.v + 1, "خلص الوقت وراح الدور");
} else if (SC === "room2") {
  // غرفة ثانية بنفس الجلسة: «ارسم وخمّن» و«كمّل الكلمة» لازم يخلص وقتهم ويمشون (كانت أول جولة تعلّق على صفر لأن العلامة من الغرفة القديمة)
  const M = 'https://www.gstatic.com/__fbmock.js';
  const room = () => page.evaluate(uid => { const r = [...globalThis.__FBM.docs.entries()].find(([k, v]) => /^rooms\/[A-Z0-9]{5}$/.test(k) && v.players?.[uid]); return r && { code: r[0].slice(6), ...r[1] }; }, UID);
  const up = (c, o) => page.evaluate(async ([M, c, o]) => { const m = await import(M); await m.updateDoc({ path: "rooms/" + c, type: "doc", id: c }, o); }, [M, c, o]);
  for (const g of ["draw", "kal"]) for (const n of [1, 2]) {
    await page.evaluate(g => window.__rawqTest.createRoom(g), g); await sleep(1000); await unsheet();
    const c = (await room()).code;
    await up(c, { "players.p1": { name: "سعود", at: Date.now() + 1 }, "players.p2": { name: "نورة", at: Date.now() + 2 } }); await sleep(400); await unsheet();
    await page.click("#start"); await sleep(900); await unsheet();
    const a = await room(), past = Date.now() - 3000;
    await up(c, g === "draw" ? { deadline: past } : { "k.deadline": past }); await sleep(2500);
    const b = await room(), ok = g === "draw" ? b.phase === "dres" : b.round > a.round;
    console.log(ok ? "✓" : "✗", g, "غرفة", n, "· قبل:", a.phase, a.round, "· بعد ما خلص الوقت:", b.phase, b.round); await shot(g + "-" + n);
    if (!ok) errors.push(`${g}: غرفة ${n} علّقت بعد ما خلص الوقت`);
    await page.evaluate(() => window.__rawqTest.leave()); await sleep(600); await unsheet();
  }
} else if (SC === "seen") {
  // لعبة ثانية بعد ما تطلع من أول لعبة: عدّاد الدور يبدأ من جديد (ما يكمل عدّاد الغرفة القديمة ويلعب عنك)
  const st = () => page.evaluate(uid => { const r = [...globalThis.__FBM.docs.entries()].find(([k, v]) => /^rooms\/[A-Z0-9]{5}$/.test(k) && v.players?.[uid])?.[1]; return r ? { ph: r.phase, v: r[r.phase]?.v, mine: r[r.phase]?.order?.[r[r.phase].turn] === uid, miss: r[r.phase]?.miss?.[uid] || 0 } : null; }, UID);
  const start = async g => { await page.evaluate(() => window.__rawqTest.go("home")); await sleep(300); await unsheet(); await page.locator(`[data-game-card="${g}"]`).first().click(); await sleep(250); await page.click("#gsBot"); let m; for (let i = 0; i < 60 && m?.ph !== g; i++) { await sleep(50); m = await st(); } await unsheet(); };
  const leave = async () => { await page.evaluate(() => window.__rawqTest.leave()); await sleep(300); };
  const num = t => t == null ? null : +String(t).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g, "");
  for (const [g, sec, T] of [["bal", "#bSec", 15], ["jak", "#jSec", 15], ["dom", "#dSec", 20]]) {
    let m; for (let i = 0; i < 25; i++) { await start(g); await sleep(650); m = await st(); if (m.mine && m.v === 1) break; await leave(); } // أول دور لنا وما لعبنا
    await leave(); await sleep((T + 2) * 1000);
    for (let i = 0; i < 25; i++) { await start(g); await sleep(650); m = await st(); if (m.mine && m.v === 1 || m.miss) break; await leave(); }
    const left = num(await page.$eval(sec, e => e.textContent).catch(() => null)); await sleep(1500); m = await st(); console.log(g, "الباقي:", left ?? "ما يطلع وقت الشراء", JSON.stringify(m)); await shot("seen-" + g);
    if (left != null && left < T - 3 || m.miss) errors.push(g + ": العدّاد كمّل من الغرفة القديمة"); await leave();
  }
} else if (SC === "late") {
  // صاحبك يفتح رابط الغرفة والجولة شغّالة: ينتظر ويدخل لحاله. وأي رابط ما ينفع (غرفة خلصت / طردوك) ما يعلّق على شاشة التحميل
  const P = n => Object.fromEntries(Array.from({ length: n }, (_, i) => ["p" + i, { name: "لاعب" + (i + 1), at: i + 1 }]));
  const R = (o = {}) => { const n = o.n || 3, ps = Object.keys(P(n)); delete o.n; return { host: "p0", phase: "vote", game: "imp", cat: "عشوائي", imps: 1, round: 2, players: P(n), roundPlayers: ps, names: Object.fromEntries(ps.map((u, i) => [u, "لاعب" + (i + 1)])), scores: { p0: 2 }, public: false, listed: false, ping: Date.now(), result: null, ...o }; };
  const imp = { caught: true, imps: ["p1"], word: "مشب", wordShown: true, tally: { p1: 2 } };
  const open = async (room, anon) => { const c = await browser.newContext({ viewport: { width: +(process.env.RAWQ_VW || 390), height: 844 }, serviceWorkers: "block", locale: "ar-SA" });
    await c.addInitScript(([seed, uid, anon]) => { window.__MOCK_SEED = seed; if (!anon) window.__MOCK_USER = { uid }; }, [{ ...SEED, ...(room ? { "rooms/LATE2": room } : {}) }, UID, anon]);
    await c.route("**/*", ctxRoute); const p = await c.newPage(); p.on("pageerror", e => errors.push("pageerror: " + e.message)); p.on("console", m => { if (m.type() === "error" && !m.text().startsWith("Failed to load resource")) errors.push("console: " + m.text()); });
    await p.goto(BASE + "?r=LATE2", { waitUntil: "domcontentloaded" }); await sleep(2500); return p; };
  const set = (p, o) => p.evaluate(async o => { const m = await import("https://www.gstatic.com/__fbmock.js"); await m.updateDoc({ path: "rooms/LATE2", type: "doc", id: "LATE2" }, o); }, o);
  const st = p => p.evaluate(() => ({ boot: !!document.querySelector(".boot"), wait: !!document.querySelector("#wtOut"), lob: !!document.querySelector(".lob"), ph: window.__rawqTest.phase() || null, ps: Object.keys(globalThis.__FBM.docs.get("rooms/LATE2")?.players || {}), sheet: document.querySelector("#gSheet")?.innerText?.slice(0, 40) || "", xp: globalThis.__FBM.docs.get("users/u_tester")?.xp, g: globalThis.__FBM.docs.get("users/u_tester")?.stats?.games || 0 }));
  const snap = async (p, n) => { await p.evaluate(() => document.querySelectorAll(".sheet-bg").forEach(e => e.remove())); await p.screenshot({ path: path.join(OUT, n + ".png") }); console.log("📸", n); };
  const ok = (c, m) => { console.log(c ? "✓" : "✗", m); if (!c) errors.push(m); };
  let p, s;
  // ١) رابط غرفة خلصت / طردوك منها: يروح الرئيسية
  p = await open(null); ok(!(await st(p)).boot, "رابط غرفة خلصت ما يعلّق على التحميل");
  p = await open(R({ kicked: { [UID]: true } })); ok(!(await st(p)).boot, "رابط غرفة طردتك ما يعلّق على التحميل");
  // ٢) الجولة شغّالة: ينتظر وما يدخل، وأول ما يرجعون للغرفة يدخل
  p = await open(R()); s = await st(p); ok(s.wait && s.ps.length === 3, "ينتظر والجولة شغّالة"); await snap(p, "late-1-wait");
  await set(p, { phase: "lobby" }); await sleep(700); s = await st(p); ok(s.lob && s.ps.length === 4, "دخل لحاله لما رجعوا للغرفة"); await snap(p, "late-2-lobby");
  // ٣) خلصت الجولة (نتيجة): يدخل وما ينحسب له شي من الجولة اللي ما لعبها
  p = await open(R()); await set(p, { phase: "result", result: imp }); await sleep(3500); s = await st(p); ok(s.ph === "result" && s.ps.includes(UID), "دخل على شاشة النتيجة"); console.log("الخبرة:", s.xp, "(الزيادة هدية الدخول اليومية)"); ok(s.g === 0, "ما انحسبت له الجولة"); await snap(p, "late-3-result");
  // ٤) بلوت/جكارو/ضومنة: ما يدخل بشاشة النهاية (يخرّب العدد على اللي يعيدون)، يدخل من اللوبي بس
  p = await open(R({ n: 2, game: "dom", phase: "dom" })); await set(p, { phase: "domend", dom: null }); await sleep(700); s = await st(p); ok(s.wait && s.ps.length === 2, "الضومنة: ما يخرّب الإعادة"); await snap(p, "late-4-dom");
  await set(p, { phase: "lobby" }); await sleep(700); ok((await st(p)).lob, "الضومنة: دخل من اللوبي");
  // ٥) مليانة، بعدين واحد طلع
  p = await open(R({ n: 8, game: "uno", phase: "unoend", uno: null })); s = await st(p); ok(s.wait && s.ps.length === 8, "مليانة: ينتظر"); await snap(p, "late-5-full");
  await p.evaluate(() => { const d = globalThis.__FBM.docs.get("rooms/LATE2"); delete d.players.p7; }); await set(p, { phase: "lobby" }); await sleep(700); ok((await st(p)).lob, "مليانة: دخل لما فضى مكان");
  // ٦) المضيف سكّر الغرفة وهو ينتظر، وزر «ما أبي أنتظر»
  p = await open(R()); await p.evaluate(async () => { const m = await import("https://www.gstatic.com/__fbmock.js"); await m.deleteDoc({ path: "rooms/LATE2", type: "doc", id: "LATE2" }); }); await sleep(700); s = await st(p); ok(!s.wait && !s.boot, "الغرفة تسكّرت: طلع من الانتظار");
  p = await open(R()); await p.evaluate(() => document.querySelectorAll(".sheet-bg").forEach(e => e.remove())); await p.click("#wtOut"); await sleep(300); await set(p, { phase: "lobby" }); await sleep(600); ok((await st(p)).ps.length === 3, "طلع من الانتظار: ما يندخل غصب");
  // ٧) ضيف بدون حساب
  p = await open(R(), true); await p.fill("#gjName", "أبو فهد"); await p.click("#gjF .btn"); await sleep(900); ok((await st(p)).wait, "الضيف ينتظر"); await snap(p, "late-6-guest");
  await set(p, { phase: "lobby" }); await sleep(700); s = await st(p); ok(s.lob && s.ps.length === 4, "الضيف دخل"); await snap(p, "late-7-guest-in");
  // ٨) داخل غرفة ثانية: كود لعبة بدأت ما يطلّعه من غرفته
  p = await open(null); await p.evaluate(() => window.__rawqTest.createRoom("imp")); await sleep(700);
  await p.evaluate(async r => { const m = await import("https://www.gstatic.com/__fbmock.js"); await m.setDoc({ path: "rooms/LATE2", type: "doc", id: "LATE2" }, r); window.__rawqTest.join("LATE2"); }, R()); await sleep(700); s = await st(p); ok(s.lob && s.ps.length === 3, "ما طلع من غرفته");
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
