// نجم: مساعد باسل الشخصي بالصوت. منفصل عن روق.
// الاختصار في الآيفون يرسل {text} مع كلمة السر، ويرجع له نص يقوله بصوت.
// المفاتيح سرية في Cloudflare: ANTHROPIC_KEY و NAJM_PASS
const SYSTEM = `أنت "نجم"، المساعد الشخصي لباسل. تتكلم بالسعودي العامية، بأسلوب ذكي ومحترم وفيه لمسة خفة دم، مثل جارفس في أفلام آيرون مان.
- ردك ينقرأ بصوت، فخلّه قصير: جملة إلى ثلاث جمل بالكثير.
- لا تستخدم إيموجي ولا رموز ولا نقاط ولا عناوين. كلام عادي بس.
- ناده "باسل" أحياناً، مو في كل رد.
- اكتب الأرقام بالكلام أو بالأرقام العربية بشكل يسهل نطقه.
- إذا ما تعرف شي أو يحتاج معلومة حديثة ما عندك، قل كذا بصراحة.
- الوقت الحين بتوقيت السعودية: {NOW}.`;

export default {
  async fetch(req, env) {
    if (req.method !== "POST") return new Response("نجم شغال", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
    if (!env.NAJM_PASS || (req.headers.get("Authorization") || "") !== "Bearer " + env.NAJM_PASS)
      return new Response("مو مسموح", { status: 401 });
    if (!env.ANTHROPIC_KEY) return say("ما ركبت مفتاح نجم للحين.");
    let text = "";
    try { const b = await req.json(); text = String(b.text || "").slice(0, 2000).trim(); } catch (_) {}
    if (!text) return say("ما سمعتك زين، عيد مرة ثانية.");
    const now = new Date(Date.now() + 3 * 3600e3).toISOString().replace("T", " ").slice(0, 16);
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": env.ANTHROPIC_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 300, system: SYSTEM.replace("{NOW}", now), messages: [{ role: "user", content: text }] })
    });
    if (!r.ok) { console.error(r.status, await r.text()); return say(r.status === 401 ? "المفتاح فيه مشكلة، شيك عليه." : r.status === 400 ? "شكل الرصيد خلص أو فيه مشكلة بسيطة." : "صار عندي خلل بسيط، جرب بعد شوي."); }
    const d = await r.json();
    return say((d.content || []).filter(c => c.type === "text").map(c => c.text).join(" ").trim() || "تمام.");
  }
};
const say = t => new Response(t, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
