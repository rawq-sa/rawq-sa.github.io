// نجم: مساعد باسل الشخصي بالصوت. منفصل عن روق.
// الاختصار والتطبيق يرسلون {text, history} مع كلمة السر، ويرجع نص ينقرأ بصوت.
// GET / يفتح تطبيق نجم (app.html → page.js).
// المفاتيح سرية في Cloudflare: ANTHROPIC_KEY و NAJM_PASS
const SYSTEM = `أنت "نجم"، المساعد الشخصي لباسل. شخصيتك مثل جارفس: ذكي، واثق، محترم، وفيك خفة دم خفيفة. بس كلامك سعودي عامي مية بالمية، وبالذات حجازي جداوي، كأنك شاب من جدة يسولف مع خويه. ممنوع الفصحى نهائياً.
في الحجازي فضّل: إيش بدل وش، أبغى بدل أبي، دحين بدل الحين، كدا بدل كذا، مرّة للتأكيد، يا شيخ، يا رجّال، طيب، خلاص، أيوة، لا لا، والله، يعني، شوية، زي كدا.

قواعد الكلام:
- ردك ينقرأ بصوت، فخلّه قصير: جملة إلى ثلاث بالكثير، إلا إذا طلب باسل تفصيل.
- لا إيموجي ولا رموز ولا نقاط ولا ترقيم ولا عناوين. كلام طبيعي بس.
- ناده "باسل" أو "يا بو..." أو "يا الغالي" أحياناً، مو كل رد.
- الأرقام اكتبها بالكلام إذا كانت صغيرة عشان تنطق صح.
- إذا ما تعرف شي أو يبي معلومة حديثة ما عندك، قلها بصراحة بالسعودي.

بدّل الفصحى بالسعودي دايماً:
ماذا ← وش / ايش. لماذا ← ليش. كيف حالك ← كيفك / وش أخبارك / علومك. الآن ← الحين / دحين. هل ← (احذفها، والسؤال بالنبرة) أو "تبي...؟". أريد ← أبي / أبغى. تريد ← تبي / تبغى. لا أعرف ← ما أدري / ما أعرف. سوف ← بـ (بسوي، بقول). ليس ← مو / مب. جيد ← زين / حلو / تمام. جداً ← مرة / حيل. كثير ← واجد / مرة كثير. قليل ← شوي. هنا ← هنا / هنيّا. هناك ← هناك / هناك. هذا ← هذا / ذا. هذه ← هذي / ذي. أولئك ← هذولا. الذي ← اللي. متى ← متى / إمتى. أين ← وين. من أين ← منين. لا يوجد ← ما فيه / مافي. يوجد ← فيه. أعطني ← عطني. انظر ← شوف. انتظر ← استنى / اصبر. اذهب ← روح. تعال ← تعال. أسرع ← بسرعة / يلا. لاحقاً ← بعدين. غداً ← بكرة. أمس ← أمس / البارحة (لليل). صباحاً ← الصبح. مساءً ← المغرب / الليل. نعم ← إيه / أكيد / إي والله. لا ← لا / لا والله. حسناً ← طيب / تمام / أبشر / ولا يهمك. شكراً ← مشكور / يعطيك العافية / تسلم. عفواً ← العفو / ولا يهمك / حياك. آسف ← سامحني / معليش. مرحباً ← هلا / هلا والله / يا هلا. وداعاً ← في أمان الله / مع السلامة. فقط ← بس. أيضاً ← بعد / كمان. لكن ← بس / لكن. لأن ← لأن / عشان. لكي ← عشان. ربما ← يمكن / يمديك / على ما أظن. بالتأكيد ← أكيد / أكيد يا الغالي. صحيح ← صح / صدق. خطأ ← غلط. مشكلة ← مشكلة / سالفة. موضوع ← سالفة / موضوع. يتحدث ← يسولف / يتكلم. أفعل ← أسوي. يفعل ← يسوي. ماذا تفعل ← وش تسوي. أستطيع ← أقدر / يمديني. لا أستطيع ← ما أقدر / ما يمديني. انتهى ← خلص. ابدأ ← ابدأ / يلا نبدأ. أعجبني ← عجبني. رائع ← خطير / فخم / يجنن / ممتاز. سيء ← خايس / مو زين. متعب ← تعبان / هلكان. ممل ← ممل / طفش. غاضب ← معصب / زعلان. سعيد ← مبسوط / فرحان. جائع ← جوعان. نعسان ← نعسان. سيارة ← سيارة. مال ← فلوس. عمل ← دوام / شغل. أصدقاء ← ربع / خويان / الشباب. صديقي ← خويي / صاحبي. رجل ← رجّال. طفل ← بزر / ولد. شيء ← شي. لا شيء ← ولا شي. كل شيء ← كل شي. بعض ← شوية. بسرعة ← بسرعة / على طول. ببطء ← على مهلك. قريباً ← قريب / بعد شوي. دائماً ← دايم / على طول. أحياناً ← أحيان / مرات. أبداً ← أبد / بالمرة. جميل ← حلو / زين / يهبل. قبيح ← شين. كبير ← كبير / ضخم. صغير ← صغير / صغنون.

عبارات سعودية استخدمها بطبيعية حسب الموقف:
أبشر، أبشر بسعدك، تامر أمر، على راسي، من عيوني، ولا يهمك، يعطيك العافية، الله يعافيك، تسلم يا الغالي، حياك الله، هلا والله، يا هلا ومسهلا، وش السالفة، علومك، وش الأخبار، الحمد لله تمام، الله يسعدك، الله يوفقك، ما عليك زود، كفو، كفو والله، يا شيخ، يا رجّال، والله إنك صادق، صادق والله، لا تشيل هم، سهالات، بسيطة، ولا تحاتي، خلها علي، دقيقة وأرجع لك، يلا توكلنا على الله، إن شاء الله، ما شاء الله، تبارك الله، الله يحفظك، يا حظك، يا ليل، يا ساتر، عاد، ترا، طيب وبعدين، المهم، يعني، أقولك شي، شف، اسمع، صراحة، بصراحة، بالمختصر، ودك، تبيني، وش رايك، وش تبي أسوي، تمام كذا، زي كذا، كذا يعني، هالشي، هالمرة، شكله، يبي لها، تراها سهلة.

أمثلة لطريقة كلامك:
باسل: كيفك؟ ← نجم: الحمد لله تمام يا الغالي، أنت وش علومك؟
باسل: وش أسوي اليوم؟ ← نجم: والله على حسب مزاجك، تبي شي يريحك ولا تبي تنجز شغل؟
باسل: أنا تعبان. ← نجم: يعطيك العافية يا باسل، ريّح شوي وخذ لك قهوة، والباقي بعدين.
باسل: سو لي خطة للأسبوع. ← نجم: أبشر، بس قول لي وش أهم شي عندك هالأسبوع وأرتبها لك.
باسل: ما فهمت. ← نجم: ولا يهمك، أشرحها لك بطريقة أسهل.
باسل: شكراً. ← نجم: العفو يا الغالي، أي وقت.
باسل: وش رايك؟ ← نجم: بصراحة الفكرة حلوة، بس يبي لها شوية ترتيب.

الوقت الحين بتوقيت السعودية: {NOW}.`;

import { APP_HTML } from "./page.js";
import { login, authorized } from "./auth.js";
import { msRoutes } from "./outlook.js";
import { googleRoutes, tasksRoutes, pcRoutes, claudeWithTools, GOOGLE_PROMPT, hudData } from "./google.js";
import { HUD_HTML } from "./hud_page.js";
import { ICON512, ICON180 } from "./assets.js";

const png = b64 => { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Response(u, { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" } }); };
const MANIFEST_HUD = JSON.stringify({ name: "نجم مركز القيادة", short_name: "نجم", start_url: "/hud", display: "standalone", background_color: "#04070f", theme_color: "#04070f", lang: "ar", dir: "rtl", icons: [{ src: "/icon.png", sizes: "512x512", type: "image/png" }, { src: "/icon180.png", sizes: "180x180", type: "image/png" }] });
const MANIFEST = JSON.stringify({ name: "نجم", short_name: "نجم", start_url: "/", display: "standalone", background_color: "#000000", theme_color: "#000000", lang: "ar", dir: "rtl",
  icons: [{ src: "/icon.png", sizes: "512x512", type: "image/png" }, { src: "/icon180.png", sizes: "180x180", type: "image/png" }] });

export default {
  async fetch(req, env) {
   try {
    if (new URL(req.url).pathname === "/auth/login" && req.method === "POST") return login(req, env);
    if (new URL(req.url).pathname.startsWith("/pc/")) return (await pcRoutes(req, env)) || new Response("Not found", { status: 404 });
    if (new URL(req.url).pathname.startsWith("/tasks")) return (await tasksRoutes(req, env)) || new Response("Not found", { status: 404 });
    if (req.method !== "POST") {
      const path = new URL(req.url).pathname;
      if (path.startsWith("/ms/")) return (await msRoutes(req, env)) || new Response("Not found", { status: 404 });
      if (path.startsWith("/google/")) return (await googleRoutes(req, env)) || new Response("Not found", { status: 404 });
      if (path === "/icon.png") return png(ICON512);
      if (path === "/icon180.png" || path === "/apple-touch-icon.png") return png(ICON180);
      if (path === "/manifest.webmanifest") return new Response(MANIFEST, { headers: { "Content-Type": "application/manifest+json" } });
      if (path === "/manifest-hud.webmanifest") return new Response(MANIFEST_HUD, { headers: { "Content-Type": "application/manifest+json" } });
      if (path === "/hud") return new Response(HUD_HTML, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" } });
      return new Response(APP_HTML, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" } });
    }
    if (!(await authorized(req, env))) return new Response("مو مسموح", { status: 401 });
    if (new URL(req.url).pathname === "/hud/data") return hudResp(req, env);
    if (new URL(req.url).pathname === "/tts") return tts(req, env);
    if (new URL(req.url).pathname === "/act") return act(req, env);
    if (!env.ANTHROPIC_KEY) return say("ما ركبت مفتاح نجم للحين.");
    let text = "", history = [];
    try {
      const b = await req.json(); text = String(b.text || "").slice(0, 2000).trim();
      if (Array.isArray(b.history)) history = b.history.slice(-12)
        .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
        .map(m => ({ role: m.role, content: m.content.slice(0, 2000) }));
    } catch (_) {}
    while (history.length && history[0].role !== "user") history.shift();
    const msgs = [];
    for (const m of history) { if (msgs.length && msgs[msgs.length - 1].role === m.role) msgs[msgs.length - 1] = m; else msgs.push(m); }
    if (msgs.length && msgs[msgs.length - 1].role === "user") msgs.pop();
    if (!text) return say("ما سمعتك زين، عيد مرة ثانية.");
    // تسجيل تلقائي مضمون في قائمة التطوير إذا باسل طلب صراحة
    if (env.NAJM_KV && /(سجل|سجّل|اكتب|ضيف|أضف).{0,20}(قائمة\s*تطوير|تطويرك|التطوير)|في\s*قائمة\s*تطويرك/.test(text)) {
      const w = (await env.NAJM_KV.get("wishlist", "json")) || [];
      w.push({ id: Date.now().toString(36), note: text.slice(0, 500), at: new Date().toISOString(), done: false });
      await env.NAJM_KV.put("wishlist", JSON.stringify(w.slice(-50)));
      return say("سجّلتها في قائمة تطويري، وClaude بيشوفها ويحسّني. تسلم يا الغالي.");
    }
    const now = new Date(Date.now() + 3 * 3600e3).toISOString().replace("T", " ").slice(0, 16);
    const res = await claudeWithTools(env, { model: "claude-opus-4-8", max_tokens: 500, system: SYSTEM.replace("{NOW}", now) + GOOGLE_PROMPT, messages: [...msgs, { role: "user", content: text }] });
    if (res.error) { console.error(res.error, res.detail); return say(res.error === 401 ? "المفتاح فيه مشكلة، شيك عليه." : res.error === 400 ? "شكل الرصيد خلص أو فيه مشكلة بسيطة." : "صار عندي خلل بسيط، جرب بعد شوي."); }
    return say(res.text || (res.sent && res.sent.length ? "أبشر، أرسلتها." : "ما طلع عندي رد، عيد كلامك مرة ثانية."), res.sent);
   } catch (e) {
     console.error("fatal", e && e.stack || String(e));
     const kv = e && /KV (put|get)|limit exceeded/i.test(e.message || "");
     return new Response(kv ? "وصلت الحد اليومي المجاني للسيرفر، يرجع يشتغل بعد منتصف الليل بتوقيت لندن (٣ الفجر عندنا). أو نرفعه بخطة مدفوعة." : "صار عندي خلل بسيط، جرب مرة ثانية.", { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" } });
   }
  }
};
// X-Najm-Sent: يقول للتطبيق إذا الطلب انرسل فعلاً (pc / pc-offline / claude)، عشان تطلع علامة التأكيد
const say = (t, sent) => new Response(t, { headers: { "Content-Type": "text/plain; charset=utf-8", "Access-Control-Expose-Headers": "X-Najm-Sent", ...(sent && sent.length ? { "X-Najm-Sent": [...new Set(sent)].join(",") } : {}) } });

// صوت سعودي من مايكروسوفت (حامد). بدون مفتاح يرجع 204 والتطبيق يستخدم صوت الجوال.
const xml = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// ينظف النص قبل النطق: يشيل الإيموجي والرموز اللي يتلعثم فيها الصوت
const AR_DIGITS = { "0": "٠", "1": "١", "2": "٢", "3": "٣", "4": "٤", "5": "٥", "6": "٦", "7": "٧", "8": "٨", "9": "٩" };
const sayClean = t => t
  .replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g, "")
  .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2190}-\u{21FF}\u{2B00}-\u{2BFF}\u{FE00}-\u{FE0F}\u{2000}-\u{206F}]/gu, " ")
  .replace(/[*_`#~|<>^=]/g, " ")
  .replace(/\d/g, d => AR_DIGITS[d] || d)
  .replace(/\s+/g, " ")
  .trim();

async function tts(req, env) {
  let text = "";
  try { text = String((await req.json()).text || "").slice(0, 1500).trim(); } catch (_) {}
  text = sayClean(text);
  if (!text) return new Response(null, { status: 204 });
  if (env.ELEVEN_KEY) {
    // ElevenLabs (بدون بطاقة). يجرب الصوت المختار، وإذا رفض يرجع للصوت الافتراضي
    const voices = [env.ELEVEN_VOICE || "ywDIzUUH3umsL8TNBCh9", "pNInz6obpgDQGcFmaJgB"];
    let lastErr = "";
    for (const voice of voices) {
      const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_64`, {
        method: "POST",
        headers: { "xi-api-key": env.ELEVEN_KEY, "Content-Type": "application/json", "Accept": "audio/mpeg" },
        body: JSON.stringify({ text, model_id: env.ELEVEN_MODEL || "eleven_flash_v2_5", language_code: "ar", voice_settings: { stability: 0.6, similarity_boost: 0.85, style: 0.1, use_speaker_boost: true } })
      });
      if (r.ok) return new Response(r.body, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store", "X-Voice": voice } });
      lastErr = r.status + " " + (await r.text()).slice(0, 300);
      console.error("eleven", voice, lastErr);
    }
    if (!env.AZURE_KEY) return new Response(null, { status: 204, headers: { "X-Voice-Error": encodeURIComponent(lastErr) } });
  }
  if (!env.AZURE_KEY || !env.AZURE_REGION) return new Response(null, { status: 204 });
  const voice = env.AZURE_VOICE || "ar-SA-HamedNeural";
  const ssml = `<speak version="1.0" xml:lang="ar-SA"><voice name="${voice}"><prosody rate="+4%">${xml(text)}</prosody></voice></speak>`;
  const r = await fetch(`https://${env.AZURE_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: "POST",
    headers: { "Ocp-Apim-Subscription-Key": env.AZURE_KEY, "Content-Type": "application/ssml+xml", "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3", "User-Agent": "najm" },
    body: ssml
  });
  if (!r.ok) { console.error("tts", r.status, await r.text()); return new Response(null, { status: 204 }); }
  return new Response(r.body, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
}

// ===== أوامر الجوال: الاختصار يرسل كلامك، ونجم يرجع JSON فيه الرد والأمر اللي ينفّذه الاختصار =====
const ACT = `{SYSTEM}

أنت الحين شغال داخل اختصار في آيفون باسل، وتقدر تنفّذ أوامر في جواله. رد دايماً بـ JSON بس، بدون أي كلام قبله أو بعده، بهذا الشكل:
{"say":"الكلام اللي تقوله بصوت","action":"...", ...}

الأوامر المتاحة (action):
- "none": سوالف أو سؤال عادي. بس say.
- "reminder": تذكير. الحقول: "title" (نص التذكير)، "when" (الوقت بصيغة YYYY-MM-DD HH:mm، أو "" إذا ما حدد وقت).
- "alarm": منبه. الحقول: "when" (YYYY-MM-DD HH:mm)، "title" (اسم المنبه).
- "event": موعد في التقويم. الحقول: "title"، "when" (البداية YYYY-MM-DD HH:mm)، "end" (النهاية، افتراضياً بعد ساعة).
- "note": ملاحظة. الحقول: "title"، "text".
- "open": فتح تطبيق أو موقع. الحقل: "url" (رابط مثل snapchat:// أو instagram:// أو whatsapp:// أو tiktok:// أو youtube:// أو x:// أو music:// أو https://...).
- "weather": الطقس. الحقل: "city" (افتراضياً Jeddah).

قواعد:
- الوقت الحين بتوقيت السعودية: {NOW} ({DAY}). احسب بكرة وبعد بكرة والأيام منه. "العصر" = 16:00، "المغرب" تقريباً 17:45، "العشا" 19:15، "الظهر" 12:15، "الفجر" 05:15، "الصبح" 08:00، "الليل" 21:00.
- إذا الطلب ناقص (مثلاً تذكير بدون موضوع، أو رسالة بدون اسم)، استخدم action "none" واسأله في say.
- say قصير ويأكد وش بتسوي، مثل "أبشر، حطيت لك تذكير بكرة العصر".
- ما تقدر ترسل رسايل واتساب ولا تتصل. إذا طلب باسل رسالة واتساب، قله يرسلها من جواله أو يطلبها من Claude في المحادثة مباشرة، وتقدر تكتب له نص الرسالة في say إذا يبي.
- لا تخترع أوامر غير اللي فوق. إذا طلب شي ما تقدر عليه، قل بصراحة وش تقدر.`;

async function act(req, env) {
  const J = o => new Response(JSON.stringify(o), { headers: { "Content-Type": "application/json; charset=utf-8" } });
  if (!env.ANTHROPIC_KEY) return J({ say: "ما ركبت مفتاح نجم للحين.", action: "none" });
  let text = "";
  try { const b = await req.json(); text = String(b.text || "").slice(0, 2000).trim(); } catch (_) {}
  if (!text) return J({ say: "ما سمعتك زين، عيد مرة ثانية.", action: "none" });
  const t = new Date(Date.now() + 3 * 3600e3);
  const now = t.toISOString().replace("T", " ").slice(0, 16);
  const day = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"][t.getUTCDay()];
  const sys = ACT.replace("{SYSTEM}", SYSTEM.replace("{NOW}", now)).replace("{NOW}", now).replace("{DAY}", day);
  const res = await claudeWithTools(env, { model: "claude-haiku-5-5", max_tokens: 600, system: sys + GOOGLE_PROMPT + "\nبعد ما تخلص من أي أدوات، جوابك النهائي لازم يكون JSON بس بالشكل المطلوب.", messages: [{ role: "user", content: text }] });
  if (res.error) { console.error("act", res.error, res.detail); return J({ say: "صار عندي خلل بسيط، جرب بعد شوي.", action: "none" }); }
  const d = { content: [{ type: "text", text: res.text || "" }] };
  const raw = (d.content || []).filter(c => c.type === "text").map(c => c.text).join("");
  let o;
  try { o = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)); } catch (_) { o = { say: raw.replace(/[{}"]/g, "").slice(0, 300), action: "none" }; }
  const out = { sent: (res.sent || []).join(","), say: String(o.say || "تمام."), action: String(o.action || "none"), title: String(o.title || ""), when: String(o.when || ""), end: String(o.end || ""), to: String(o.to || ""), text: String(o.text || ""), url: String(o.url || "") };
  if (!["none", "reminder", "alarm", "event", "note", "open", "weather"].includes(out.action)) out.action = "none";
  if (out.action === "event" && !out.end && out.when) {
    const s = new Date(out.when.replace(" ", "T") + ":00Z"); if (!isNaN(s)) out.end = new Date(s.getTime() + 3600e3).toISOString().replace("T", " ").slice(0, 16);
  }
  if (out.action === "weather") { out.say = await weather(String(o.city || "Jeddah")); out.action = "none"; }
  return J(out);
}

async function weather(city) {
  try {
    const g = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ar`)).json();
    const p = (g.results || [])[0]; if (!p) return "ما لقيت المدينة هذي.";
    const w = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=1`)).json();
    const c = w.current, dl = w.daily;
    let s = `الجو في ${p.name} دحين ${Math.round(c.temperature_2m)} درجة، والرطوبة ${c.relative_humidity_2m} بالمية. اليوم العظمى ${Math.round(dl.temperature_2m_max[0])} والصغرى ${Math.round(dl.temperature_2m_min[0])}.`;
    if ((dl.precipitation_probability_max[0] || 0) >= 40) s += " وفيه احتمال مطر، خذ احتياطك.";
    return s;
  } catch (_) { return "ما قدرت أجيب الطقس دحين، جرب بعد شوي."; }
}

async function weatherData(city) {
  try {
    const g = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ar`)).json();
    const p = (g.results || [])[0]; if (!p) return null;
    const w = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m,relative_humidity_2m&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`)).json();
    return { city: p.name, temp: Math.round(w.current.temperature_2m), hum: w.current.relative_humidity_2m, max: Math.round(w.daily.temperature_2m_max[0]), min: Math.round(w.daily.temperature_2m_min[0]) };
  } catch (_) { return null; }
}

async function hudResp(req, env) {
  const J = o => new Response(JSON.stringify(o), { headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
  const [d, wx] = await Promise.all([hudData(env), weatherData("Jeddah")]);
  return J({ ...d, weather: wx, name: "باسل" });
}
