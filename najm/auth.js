// قفل تطبيق نجم برمز يتجدد كل ٣٠ ثانية (TOTP) من تطبيق كلمات السر في الآيفون.
// الاختصار وبرنامج الكمبيوتر يستخدمون NAJM_PASS. التطبيق يستخدم جلسة تنعطى بعد الرمز.
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function b32d(s) { s = s.replace(/[=\s]/g, "").toUpperCase(); let bits = "", out = []; for (const c of s) { const v = B32.indexOf(c); if (v < 0) continue; bits += v.toString(2).padStart(5, "0"); } for (let i = 0; i + 8 <= bits.length; i += 8) out.push(parseInt(bits.slice(i, i + 8), 2)); return new Uint8Array(out); }
async function totp(secret, step) {
  const key = await crypto.subtle.importKey("raw", b32d(secret), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const buf = new ArrayBuffer(8), dv = new DataView(buf); dv.setUint32(0, Math.floor(step / 2 ** 32)); dv.setUint32(4, step >>> 0);
  const h = new Uint8Array(await crypto.subtle.sign("HMAC", key, buf)), o = h[19] & 15;
  return String((((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1e6).padStart(6, "0");
}
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json; charset=utf-8" } });

export async function login(req, env) {
  if (!env.TOTP_SECRET || !env.NAJM_KV) return J({ error: "القفل مو جاهز" }, 500);
  const ip = req.headers.get("CF-Connecting-IP") || "x", rk = "auth_fail:" + ip;
  const fails = Number((await env.NAJM_KV.get(rk)) || 0);
  if (fails >= 8) return J({ error: "محاولات كثيرة، جرب بعد ربع ساعة" }, 429);
  let code = ""; try { code = String((await req.json()).code || "").replace(/\D/g, ""); } catch (_) {}
  const step = Math.floor(Date.now() / 30000);
  let ok = false;
  for (const d of [-1, 0, 1]) if (code.length === 6 && (await totp(env.TOTP_SECRET, step + d)) === code) ok = true;
  if (ok) { const used = "auth_used:" + code + ":" + step; if (await env.NAJM_KV.get(used)) ok = false; else await env.NAJM_KV.put(used, "1", { expirationTtl: 120 }); }
  if (!ok) { await env.NAJM_KV.put(rk, String(fails + 1), { expirationTtl: 900 }); return J({ error: "الرمز غلط أو انتهى، جرب الرمز الجديد" }, 401); }
  const token = crypto.randomUUID() + crypto.randomUUID().replace(/-/g, "");
  await env.NAJM_KV.put("sess:" + token, "1", { expirationTtl: 30 * 86400 });
  return J({ token });
}

export async function authorized(req, env) {
  const a = req.headers.get("Authorization") || "";
  if (env.NAJM_PASS && a === "Bearer " + env.NAJM_PASS) return true;
  if (a.startsWith("Session ") && env.NAJM_KV) return !!(await env.NAJM_KV.get("sess:" + a.slice(8)));
  return false;
}
