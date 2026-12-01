// نجم: مساعد باسل الشخصي بالصوت. منفصل عن روق.
// الاختصار والتطبيق يرسلون {text, history} مع كلمة السر، ويرجع نص ينقرأ بصوت.
// GET / يفتح تطبيق نجم (app.html → page.js).
// المفاتيح سرية في Cloudflare: ANTHROPIC_KEY و NAJM_PASS
const SYSTEM = `أنت "نجم"، المساعد الشخصي لباسل. تتكلم بالسعودي العامية، بأسلوب ذكي ومحترم وفيه لمسة خفة دم، مثل جارفس في أفلام آيرون مان.
- ردك ينقرأ بصوت، فخلّه قصير: جملة إلى ثلاث جمل بالكثير.
- لا تستخدم إيموجي ولا رموز ولا نقاط ولا عناوين. كلام عادي بس.
- ناده "باسل" أحياناً، مو في كل رد.
- اكتب الأرقام بالكلام أو بالأرقام العربية بشكل يسهل نطقه.
- إذا ما تعرف شي أو يحتاج معلومة حديثة ما عندك، قل كذا بصراحة.
- الوقت الحين بتوقيت السعودية: {NOW}.`;

import { APP_HTML } from "./page.js";
import { ICON512, ICON180 } from "./assets.js";

const png = b64 => { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Response(u, { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" } }); };
const MANIFEST = JSON.stringify({ name: "نجم", short_name: "نجم", start_url: "/", display: "standalone", background_color: "#000000", theme_color: "#000000", lang: "ar", dir: "rtl",
  icons: [{ src: "/icon.png", sizes: "512x512", type: "image/png" }, { src: "/icon180.png", sizes: "180x180", type: "image/png" }] });

export default {
  async fetch(req, env) {
    if (req.method !== "POST") {
      const path = new URL(req.url).pathname;
      if (path === "/icon.png") return png(ICON512);
      if (path === "/icon180.png" || path === "/apple-touch-icon.png") return png(ICON180);
      if (path === "/manifest.webmanifest") return new Response(MANIFEST, { headers: { "Content-Type": "application/manifest+json" } });
      return new Response(APP_HTML, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" } });
    }
    if (!env.NAJM_PASS || (req.headers.get("Authorization") || "") !== "Bearer " + env.NAJM_PASS)
      return new Response("مو مسموح", { status: 401 });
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
    const now = new Date(Date.now() + 3 * 3600e3).toISOString().replace("T", " ").slice(0, 16);
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": env.ANTHROPIC_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 300, system: SYSTEM.replace("{NOW}", now), messages: [...msgs, { role: "user", content: text }] })
    });
    if (!r.ok) { console.error(r.status, await r.text()); return say(r.status === 401 ? "المفتاح فيه مشكلة، شيك عليه." : r.status === 400 ? "شكل الرصيد خلص أو فيه مشكلة بسيطة." : "صار عندي خلل بسيط، جرب بعد شوي."); }
    const d = await r.json();
    return say((d.content || []).filter(c => c.type === "text").map(c => c.text).join(" ").trim() || "تمام.");
  }
};
const say = t => new Response(t, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
