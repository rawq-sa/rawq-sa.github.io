// Najm ↔ Microsoft (work email via Microsoft Graph). Public client + PKCE, read-only.
export const MS_CLIENT_ID = "b823eec7-17ca-44c9-b62e-a255b1f76db0";
const AUTH = "https://login.microsoftonline.com/common/oauth2/v2.0";
const SCOPES = "offline_access User.Read Mail.Read Calendars.Read";
const html = (t, s = 200) => new Response(`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>نجم</title><body style="background:#000;color:#f3e7cf;font-family:-apple-system,system-ui,sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;text-align:center;padding:24px;font-size:20px;line-height:1.8">${t}</body></html>`, { status: s, headers: { "Content-Type": "text/html; charset=utf-8" } });
const redirectUri = url => new URL(url).origin + "/ms/callback";
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function saveTokens(env, d) {
  if (d.refresh_token) await env.NAJM_KV.put("ms_refresh", d.refresh_token);
  await env.NAJM_KV.put("ms_access", JSON.stringify({ t: d.access_token, e: Date.now() + (d.expires_in - 60) * 1000 }));
}

export async function msRoutes(req, env) {
  const u = new URL(req.url);
  if (u.pathname === "/ms/connect") {
    if (!env.NAJM_PASS || u.searchParams.get("k") !== env.NAJM_PASS) return html("مو مسموح", 401);
    const state = crypto.randomUUID();
    const verifier = b64u(crypto.getRandomValues(new Uint8Array(32)));
    const challenge = b64u(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
    await env.NAJM_KV.put("ms_state:" + state, verifier, { expirationTtl: 900 });
    const q = new URLSearchParams({ client_id: MS_CLIENT_ID, response_type: "code", redirect_uri: redirectUri(req.url), response_mode: "query", scope: SCOPES, state, code_challenge: challenge, code_challenge_method: "S256" });
    return Response.redirect(AUTH + "/authorize?" + q, 302);
  }
  if (u.pathname === "/ms/callback") {
    const state = u.searchParams.get("state") || "", code = u.searchParams.get("code");
    const err = u.searchParams.get("error");
    if (err) { console.error("ms auth", err, u.searchParams.get("error_description")); return html(err === "access_denied" ? "انلغى الربط، أو الشركة تحتاج موافقة الأدمن." : "مايكروسوفت رفضت: " + err.replace(/[<>&]/g, "")); }
    if (u.searchParams.get("admin_consent")) return html("تمت الموافقة ✅<br>شكرًا! باسل يقدر يربط نجم الحين.");
    const verifier = code && (await env.NAJM_KV.get("ms_state:" + state));
    if (!verifier) return html("الرابط انتهى، افتح رابط الربط من جديد.", 400);
    await env.NAJM_KV.delete("ms_state:" + state);
    const r = await fetch(AUTH + "/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: MS_CLIENT_ID, grant_type: "authorization_code", code, redirect_uri: redirectUri(req.url), code_verifier: verifier, scope: SCOPES }) });
    const d = await r.json();
    if (!r.ok || !d.refresh_token) { console.error("ms token", r.status, JSON.stringify(d).slice(0, 400)); return html("صار خلل في الربط، جرب مرة ثانية.", 500); }
    await saveTokens(env, d);
    return html("تم ✅<br>نجم صار مربوط بإيميل الشغل.<br>تقدر تسكّر الصفحة.");
  }
  return null;
}

async function token(env) {
  const c = await env.NAJM_KV.get("ms_access", "json");
  if (c && c.e > Date.now()) return c.t;
  const rt = await env.NAJM_KV.get("ms_refresh");
  if (!rt) return null;
  const r = await fetch(AUTH + "/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: MS_CLIENT_ID, grant_type: "refresh_token", refresh_token: rt, scope: SCOPES }) });
  const d = await r.json();
  if (!r.ok) { console.error("ms refresh", r.status, JSON.stringify(d).slice(0, 300)); return null; }
  await saveTokens(env, d);
  return d.access_token;
}

export const msLinked = async env => !!(env.NAJM_KV && (await env.NAJM_KV.get("ms_refresh")));

async function graph(env, path) {
  const t = await token(env);
  if (!t) return { error: "إيميل الشغل مو مربوط أو انتهى الربط" };
  const r = await fetch("https://graph.microsoft.com/v1.0" + path, { headers: { Authorization: "Bearer " + t, Prefer: 'outlook.timezone="Arab Standard Time", outlook.body-content-type="text"' } });
  const d = await r.json().catch(() => ({}));
  return r.ok ? d : { error: r.status, detail: (d.error && d.error.message) || "" };
}

export const MS_TOOLS = [
  { name: "work_mail_search", description: "يدور في إيميل الشغل (Outlook فور سيزنز). q نص بحث اختياري؛ بدونه يجيب آخر الإيميلات.", input_schema: { type: "object", properties: { q: { type: "string" }, n: { type: "integer" } } } },
  { name: "work_mail_read", description: "يقرأ إيميل شغل كامل بالـ id.", input_schema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] } },
  { name: "work_calendar_list", description: "مواعيد تقويم الشغل بين تاريخين (ISO). الافتراضي من الحين لأسبوع.", input_schema: { type: "object", properties: { from: { type: "string" }, to: { type: "string" } } } }
];

export async function runMsTool(env, name, a) {
  if (name === "work_mail_search") {
    const n = Math.min(a.n || 8, 15);
    const sel = "$select=id,subject,from,receivedDateTime,bodyPreview,isRead";
    const d = await graph(env, a.q ? `/me/messages?$search="${encodeURIComponent(a.q.replace(/"/g, ""))}"&$top=${n}&${sel}` : `/me/mailFolders/inbox/messages?$top=${n}&$orderby=receivedDateTime desc&${sel}`);
    if (d.error) return d;
    return (d.value || []).map(m => ({ id: m.id, from: m.from?.emailAddress?.name, subject: m.subject, at: m.receivedDateTime, read: m.isRead, preview: (m.bodyPreview || "").slice(0, 200) }));
  }
  if (name === "work_mail_read") {
    const d = await graph(env, `/me/messages/${encodeURIComponent(a.id)}?$select=subject,from,toRecipients,receivedDateTime,body`);
    if (d.error) return d;
    return { from: d.from?.emailAddress, subject: d.subject, at: d.receivedDateTime, body: (d.body?.content || "").slice(0, 4000) };
  }
  if (name === "work_calendar_list") {
    const from = a.from || new Date().toISOString(), to = a.to || new Date(Date.now() + 7 * 864e5).toISOString();
    const d = await graph(env, `/me/calendarView?startDateTime=${encodeURIComponent(from)}&endDateTime=${encodeURIComponent(to)}&$orderby=start/dateTime&$top=25&$select=subject,start,end,location,organizer`);
    if (d.error) return d;
    return (d.value || []).map(e => ({ subject: e.subject, start: e.start?.dateTime, end: e.end?.dateTime, where: e.location?.displayName, by: e.organizer?.emailAddress?.name }));
  }
  return { error: "unknown tool" };
}

export const MS_PROMPT = `
- عندك كمان إيميل الشغل حق باسل (Outlook الفور سيزنز) وتقويم الشغل إذا كانت أدوات work_ متاحة: قراءة بس. لا ترسل ولا تعدل شي فيه. خلك متحفظ مع معلومات الشغل ولا تحطها في مهام الكمبيوتر أو الذاكرة إلا إذا طلب باسل.`;
