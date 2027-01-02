import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult,
  onAuthStateChanged, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  sendPasswordResetEmail, signInAnonymously, deleteUser, reauthenticateWithPopup,
  reauthenticateWithCredential, EmailAuthProvider, updateCurrentUser, OAuthProvider, signInWithCredential
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, onSnapshot,
  collection, query, where, runTransaction, writeBatch, serverTimestamp, deleteField,
  getCountFromServer, getDocFromServer, Timestamp, orderBy, limit, addDoc, getAggregateFromServer, sum, arrayUnion, increment
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { firebaseConfig, authUrl, appCheckKey } from "./firebase-config.js?v=29";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-check.js";
import { WORDS, MOST, FIVE, LETTERS, HCATS, HX, WHO, DRAW, KALIMA, DAILY, HDICT, HSAME, TFIDEA, IMPQ, IMPSIM } from "./content.js?v=117";
import { ICONS } from "./icons.js?v=36";
import { QCASES } from "./qadiya.js?v=9";
import { DECO, fxLayer } from "./deco.js?v=1";
import { UCOLORS, buildDeck, canPlay, cardName, cardSVG, tableSVG, TABLES, BACKS, seatSpots, isWild, cColor, cVal, unoBot } from "./uno.js?v=42";
import { jDeck, jMoves, jApply, jWinner, jTeamOf, jRank, jHelp, jKey, jCtrl, jBoard, jCardSVG, jHomeCount, JCOL, jSeats, TRACK, jSpot } from "./jakaro.js?v=23";
import { dNewGame, dNextHand, dApply, dBot, dMoves, dTeamOf, dTeamName, dResText, dTileSVG, dBoardSVG, handSum, dA, dB, DOM_WIN } from "./domino.js?v=1";
import { bDeck, bRank, bSuit, legal, trickWinner, projects, scoreHand, teamOf, bAbnat, SUIT_IC, PRJ_AR } from "./baloot.js?v=1";
import { classicFace, balFace, balBack } from "./cards.js?v=2";
window.__rawqUp = 1;

/* ================= helpers ================= */
const ar = n => n == null ? "—" : String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const store = {
  get(k, d) { try { const v = localStorage.getItem("jalsa:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("jalsa:" + k, JSON.stringify(v)); } catch (e) {} }
};
// يختار عنصر ما انلعب قبل على هذا الجهاز (محفوظ حتى بعد إغلاق التطبيق)، ولما تخلص القائمة تبدأ من جديد
function fresh(key, list) {
  const all = [...new Set(list)];
  let seen = store.get("seen:" + key, []);
  if (!Array.isArray(seen)) seen = [];
  let left = all.filter(x => !seen.includes(x));
  if (!left.length) { const last = seen[seen.length - 1]; seen = []; left = all.filter(x => x !== last); if (!left.length) left = all; }
  const v = pick(left);
  seen.push(v); store.set("seen:" + key, seen);
  return v;
}
// كلمات الدخيل: نفس الكلمة موجودة أحياناً في أكثر من فئة (مشب في «الشتاء» و«الكشتة»)،
// فنتذكر آخر ٦٠ كلمة طلعت من أي فئة عشان ما تتكرر بنفس السهرة لو الفئة «عشوائي»
function avoidRecentW(list) {
  let rec = store.get("recentW", []); if (!Array.isArray(rec)) rec = [];
  const left = list.filter(w => !rec.includes(w));
  return left.length ? left : list;
}
function markRecentW(w) {
  let rec = store.get("recentW", []); if (!Array.isArray(rec)) rec = [];
  rec = [...rec.filter(x => x !== w), w].slice(-60); store.set("recentW", rec);
}
// الدخيل «ما يدري 🎭»: ياخذ كلمة قريبة من كلمة الشلة بدل «أنت الدخيل»، فما أحد يدري هو الدخيل ولا لا.
// الاختيار محفوظ بجوال المضيف بس (ما فيه حقل جديد في الغرفة)
const hidOn = () => store.get("impHid", 0) === 1;
const hidField = () => `<div class="field"><span class="label">نوع اللعب</span><div class="chips">
  <button type="button" class="chip" data-hid="0" aria-pressed="${!hidOn()}">العادي</button>
  <button type="button" class="chip" data-hid="1" aria-pressed="${hidOn()}">الدخيل ما يدري 🎭</button></div>
  <p class="hint">${hidOn() ? "الدخيل تجيه كلمة قريبة من كلمتكم (مثل كبسة ومندي)، وما أحد يدري هو الدخيل ولا لا." : "الدخيل يعرف إنه الدخيل، وما يعرف الكلمة."}</p></div>`;
const bindHid = () => onAll("[data-hid]", b => { store.set("impHid", Number(b.dataset.hid)); render(false); });
const HID_HINT = "وحدة من الكلمات غير… يمكن أنت الدخيل وما تدري 👀";
// يرجّع [كلمة الشلة، كلمة الدخيل]
function hidPair(cat) {
  const my = cat === MYCAT, gs = my ? [myWords()] : (IMPSIM[cat] || "").split("|").map(g => g.split(",").filter(w => WORDS[cat].includes(w))).filter(g => g.length > 1);
  if (!gs.length) gs.push(WORDS[cat]);
  const word = fresh("imph:" + cat, avoidRecentW(gs.flat())), alt = pick(avoidRecentW(gs.find(g => g.includes(word)).filter(w => w !== word)));
  markRecentW(word); markRecentW(alt);
  return [word, alt];
}
// كلمات شلتنا: فئة للدخيل يكتبونها بأنفسهم، محفوظة بالجوال بس. في الغرف العامة ما تطلع (كلام ناس ما يعرفهم اللاعب)
const MYCAT = "كلمات شلتنا ✍️", MY_MIN = 10, MY_MAX = 150;
const myWords = () => { const a = store.get("myWords", []); return Array.isArray(a) ? a.filter(w => typeof w === "string" && w) : []; };
const myKey = w => w.replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/\s+/g, " ").trim().toLowerCase();
const myOn = (cat, pub) => cat === MYCAT && !pub && myWords().length >= MY_MIN;
const myChip = (cat, pub) => pub ? "" : `<button class="chip mychip" id="myCat" aria-pressed="${myOn(cat)}">${MYCAT}${myWords().length ? ` <small>${ar(myWords().length)}</small>` : ""}</button>`;
const myEdit = (cat, pub) => myOn(cat, pub) ? `<button type="button" class="chip" id="myEd" aria-label="عدّل كلمات شلتنا">✏️ عدّل</button>` : "";
function bindMyCat(cat, pick) {
  on("myCat", "click", () => myWords().length >= MY_MIN ? pick(MYCAT) : openMyWords(cat, pick));
  on("myEd", "click", () => openMyWords(cat, pick));
}
// الكلمات مخفية لين يضغط «ورّني»، عشان الجوال يلف على الشلة وكل واحد يضيف بدون ما يشوف كلمات غيره
function openMyWords(cat, pick) {
  let show = false;
  const el = sheet(`<div class="myw"><b class="pf-name">${MYCAT}</b>
    <p class="hint">أسماء ربعكم، أماكنكم، سوالف ما يفهمها غيركم. لفّوا الجوال وكل واحد يضيف كم كلمة. إذا لعبتوا أونلاين تنلعب كلمات جوال المضيف.</p>
    <form class="myw-f" id="mwF" autocomplete="off"><input class="txt" id="mwIn" maxlength="200" dir="auto" enterkeyhint="done" placeholder="مثال: استراحة أبو فهد" aria-label="كلمة جديدة"><button class="btn small">أضف</button></form>
    <p class="hint">تبي أكثر من كلمة مرة وحدة؟ حط بينها فاصلة.</p>
    <div id="mwB"></div></div>`);
  const draw = () => {
    const ws = myWords(), left = MY_MIN - ws.length;
    el.querySelector("#mwB").innerHTML = `<div class="row-h"><b role="status">${ws.length ? `عندكم ${ar(ws.length)} ${ws.length >= 3 && ws.length <= 10 ? "كلمات" : "كلمة"}` : "ما فيه كلمات لسا"}</b>${ws.length ? `<button type="button" class="btn ghost small" id="mwS">${show ? "🙈 خبّها" : "👀 ورّني"}</button>` : ""}</div>
      ${show && ws.length ? `<div class="myw-l">${ws.map((w, i) => `<button type="button" class="chip" data-mw="${i}" aria-label="احذف ${esc(w)}">${esc(w)} <i aria-hidden="true">✕</i></button>`).join("")}</div>` : ""}
      <button type="button" class="btn" id="mwGo" ${left > 0 ? "disabled" : ""}>${left > 0 ? `باقي ${ar(left)} عشان تلعبون فيها` : "العبوا فيها"}</button>
      <button type="button" class="btn ghost" data-close>سكّر</button>`;
    el.querySelector("#mwS")?.addEventListener("click", () => { show = !show; draw(); });
    el.querySelector("#mwGo").addEventListener("click", () => { el.remove(); pick(MYCAT); });
    el.querySelectorAll("[data-mw]").forEach(b => b.addEventListener("click", () => {
      const had = myWords(); store.set("myWords", had.filter((_, i) => i !== +b.dataset.mw)); draw();
      if (cat === MYCAT && had.length === MY_MIN) { cat = "عشوائي"; pick(cat); } else render(false);
    }));
  };
  el.querySelector("#mwF").addEventListener("submit", e => {
    e.preventDefault();
    const inp = el.querySelector("#mwIn"), ws = myWords(), keys = new Set(ws.map(myKey));
    let add = 0, dup = 0, bad = 0, long = 0, full = 0;
    inp.value.split(/[,،\n]/).map(w => w.replace(/\s+/g, " ").trim()).filter(w => myKey(w)).forEach(w => {
      if (w.length > 28) long++; else if (botBad(w)) bad++; else if (keys.has(myKey(w))) dup++; else if (ws.length >= MY_MAX) full++;
      else { ws.push(w); keys.add(myKey(w)); add++; }
    });
    if (add) { store.set("myWords", ws); inp.value = ""; draw(); render(false); }
    const no = full ? `وصلتوا الحد، ${ar(MY_MAX)} كلمة` : bad ? "فيه كلمة ما تنفع" : long ? "فيه كلمة طويلة، اختصروها" : dup ? (add ? "فيه كلمة موجودة من قبل" : "هذي موجودة من قبل") : "";
    if (add || no) toast([add ? "انضافت ✅" : "", no].filter(Boolean).join(" · "));
    if (!add && !full && !bad && !long && dup) inp.value = "";
    inp.focus();
  });
  draw();
}
["touchend", "touchcancel"].forEach(t => document.addEventListener(t, e => { if (!e.touches.length) setTimeout(() => document.querySelectorAll(".ughost").forEach(g => g.remove()), 260); }, { passive: true }));
function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2000);
}
async function copyText(text, okMsg) {
  try { await navigator.clipboard.writeText(text); toast(okMsg); }
  catch (e) { toast(text); }
}
// زر يحتاج ضغطتين للتأكيد
function confirmTap(btn, label) {
  if (btn.dataset.armed) return true;
  btn.dataset.armed = "1"; btn.dataset.orig = btn.textContent; btn.textContent = label || "متأكد؟ اضغط مرة ثانية";
  setTimeout(() => { if (btn.isConnected) { btn.dataset.armed = ""; btn.textContent = btn.dataset.orig; } }, 4000);
  return false;
}

const USER_RE = /^[A-Za-z0-9_-]{2,20}$/;   // للبحث: فيه يوزرات من حرفين يعطيها المالك
const CLAIM_RE = /^[A-Za-z0-9_-]{3,20}$/;  // اللاعب يختار يوزر من ٣ حروف وفوق
const HAS_UPPER = /[A-Z]/;
const PW_MIN = 8;
// صاحب اللعبة: يطلع جنب يوزره تاج
const OWNER = "b1", OWNER_OLD = "b_1"; // usernames/b_1 يبقى محجوز للمالك دايم
const RESERVED = new Set(["admin", "owner", "jalsah", "jalsa", "support", "official", "moderator", "mod", "staff", "team"]);
/* ================= المستويات والإنجازات ================= */
// المستوى L يحتاج 25×L×(L-1) نقطة خبرة: ٢=٥٠، ٣=١٥٠، ٥=٥٠٠، ١٠=٢٢٥٠
const MAXL = 500;
const lvlOf = xp => Math.min(MAXL, Math.max(1, Math.floor((1 + Math.sqrt(1 + (xp || 0) * 4 / 25)) / 2)));
const lvlXp = L => 25 * L * (L - 1);
// المالك والحساب الرسمي: أعلى مستوى وكل شي مفتوح
const STAFF = n => [OWNER, OWNER_OLD, OFFICIAL].includes(String(n || "").toLowerCase());
const lvlOfP = p => STAFF(p?.username) ? MAXL : lvlOf(p?.xp);
const myLvl = () => lvlOfP(me);
const lvlTag = p => `<span class="lvl ${STAFF(p?.username) ? "max" : ""}" title="المستوى">${STAFF(p?.username) ? "👑" : "⭐"} ${ar(lvlOfP(p))}</span>`;
const ACH = [
  { id: "first", tier: "b", svg: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>', t: "أول جلسة", d: "العب أول جولة", ok: s => (s.games || 0) >= 1 },
  { id: "g50", tier: "s", svg: '<path d="M12 3c1 4 5 5.5 5 10.5a5 5 0 0 1-10 0c0-3 2-4 2-6.5 1 1.2 2 2 3 2 0-2-1-4 0-6z"/>', t: "مدمن جلسات", d: "العب ٥٠ جولة", ok: s => (s.games || 0) >= 50 },
  { id: "g200", tier: "g", svg: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>', t: "أسطورة الجلسات", d: "العب ٣٠٠ جولة", ok: s => (s.games || 0) >= 300 },
  { id: "win1", tier: "b", svg: '<path d="M7 4h10v4a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8"/>', t: "أول فوز", d: "اكسب نقاط في جولة", ok: s => (s.wins || 0) >= 1 },
  { id: "win25", tier: "s", svg: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>', t: "ما ينغلب", d: "افز في ٢٥ جولة", ok: s => (s.wins || 0) >= 25 },
  { id: "uno", tier: "s", svg: '<path d="M9 3h9a1 1 0 0 1 1 1v13"/><rect x="5" y="6" width="11" height="15" rx="1.5"/>', t: "ملك الأونو", d: "افز بالأونو ١٠ مرات", ok: s => (s.w_uno || 0) >= 10 },
  { id: "imp", tier: "s", svg: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/>', t: "صياد الدخلاء", d: "افز في الدخيل ١٠ مرات", ok: s => (s.w_imp || 0) >= 10 },
  { id: "draw", tier: "s", svg: '<path d="M4 20l4-1L19 8a2.1 2.1 0 0 0-3-3L5 16z"/><path d="M14 7l3 3"/>', t: "فنان الجلسة", d: "افز في ارسم وخمّن ١٠ مرات", ok: s => (s.w_draw || 0) >= 10 },
  { id: "all", tier: "s", svg: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>', t: "جرّب كل شي", d: "العب ٥ ألعاب مختلفة", ok: s => ["uno", "imp", "most", "hhnj", "who", "tf", "draw"].filter(g => s["g_" + g]).length >= 5 },
  { id: "night", tier: "b", svg: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>', t: "سهران", d: "العب بين ٢ و٥ الفجر", ok: s => (s.night || 0) >= 1 },
  { id: "lvl10", tier: "s", svg: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3l-5.5 2.9 1-6.2L3 9.6l6.2-.9z"/>', t: "نجم صاعد", d: "وصّل المستوى ١٠", ok: (s, xp) => lvlOf(xp) >= 10 },
  { id: "lvl25", tier: "g", svg: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6.5l1.7 3.5 3.8.5-2.8 2.7.7 3.8L12 15.2 8.6 17l.7-3.8-2.8-2.7 3.8-.5z"/>', t: "نجم روق", d: "وصّل المستوى ٢٥", ok: (s, xp) => lvlOf(xp) >= 25 },
  { id: "lvl50", tier: "g", svg: '<path d="M6.5 4h11l3.5 5-9 11L3 9z"/><path d="M3 9h18M9.5 4L12 20l2.5-16"/>', t: "خرافي", d: "وصّل المستوى ٥٠", ok: (s, xp) => lvlOf(xp) >= 50 },
  { id: "social", tier: "s", svg: '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2.5 19c.7-3 3-4.5 5.5-4.5s4.8 1.5 5.5 4.5"/><path d="M14 14.6c.6-.1 1.3-.1 2-.1 2.5 0 4.8 1.5 5.5 4.5"/>', t: "اجتماعي", d: "العب ٥ جولات في غرف عامة", ok: s => (s.pub || 0) >= 5 },
  { id: "g1000", tier: "g", svg: '<path d="M3 11l9-7 9 7"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-5h4v5"/>', t: "ساكن روق", d: "العب ١٠٠٠ جولة", ok: s => (s.games || 0) >= 1000 },
  { id: "win100", tier: "g", svg: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 21l5-2.5 5 2.5-1.5-7"/><path d="M12 6.5v5M10 8.5h4" />', t: "الملك", d: "افز في ١٠٠ جولة", ok: s => (s.wins || 0) >= 100 }
];
const TIER_RANK = { g: 3, s: 2, b: 1 };
const medal = (x, on = true) => `<span class="medal ${on ? "t-" + x.tier : "off"}" title="${esc(x.t)}"><svg viewBox="0 0 24 24" aria-hidden="true">${on ? x.svg : '<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>'}</svg></span>`;
const achGot = (s, xp, name) => STAFF(name) ? ACH : ACH.filter(x => x.ok(s || {}, xp || 0));
/* ================= متجر روق ================= */
const SHOP = [
  { id: "king", name: "باقة الملك", desc: "كل الحصريات + VIP سنة + تختار قطعتين هدية من الإطارات واللوحات الجديدة", price: 199, grants: ["t_royal", "b_royal", "f_gold", "f_fire", "f_sadu", "e_royal", "ns_rainbow"], days: 365, hot: 1, picks: 2 },
  { id: "vip365", name: "VIP سنة", desc: "شارة VIP وكل الحصريات لمدة سنة", price: 119, grants: [], days: 365 },
  { id: "vip30", name: "VIP شهر", desc: "شارة VIP وكل الحصريات لمدة شهر", price: 19, grants: [], days: 30 },
  { id: "t_royal", name: "الطاولة الملكية", desc: "مخمل أحمر وإطار ذهبي يلمع", price: 19, grants: ["t_royal"], days: 0 },
  { id: "f_gold", name: "إطار ذهبي", desc: "إطار يدور حول صورتك ويشوفه الكل", price: 12, grants: ["f_gold"], days: 0 },
  { id: "f_fire", name: "إطار ناري", desc: "إطار يدور حول صورتك ويشوفه الكل", price: 12, grants: ["f_fire"], days: 0 },
  { id: "f_sadu", name: "إطار سدو", desc: "إطار يدور حول صورتك ويشوفه الكل", price: 12, grants: ["f_sadu"], days: 0 },
  { id: "e_royal", name: "الدخلة الملكية", desc: "لما تدخل أي غرفة يطلع للكل إعلان دخولك 👑", price: 15, grants: ["e_royal"], days: 0 },
  { id: "b_royal", name: "ظهر الورق الملكي", desc: "عنابي بتاج ذهبي", price: 9, grants: ["b_royal"], days: 0 }
];
// الإطارات المرسومة ولوحات الأسماء (ما تنفتح بالـ VIP، بالشراء أو هدية باقة الملك بس)
const FXF = {
  fr_roses: { n: "ورود وردية", g: "#ff8fb8", s: "g" }, fr_butterfly: { n: "فراشات", g: "#d9a6ff", s: "g" }, fr_princess: { n: "تاج الأميرة", g: "#ffc2d6", s: "g" },
  fr_sakura: { n: "أزهار ساكورا", g: "#ffb3c7", s: "g" }, fr_hearts: { n: "قلوب كريستالية", g: "#e07bff", s: "g" }, fr_moon: { n: "قمر ونجوم", g: "#ffd27a", s: "g" },
  fr_flame: { n: "لهب أزرق", g: "#3ab0ff", s: "b" }, fr_falcon: { n: "جناح الصقر", g: "#e0a24a", s: "b" }, fr_lightning: { n: "برق فخم", g: "#9b6bff", s: "b" },
  fr_desert: { n: "صحراء نجد", g: "#f0b45a", s: "b" }, fr_galaxy: { n: "مجرة النجوم", g: "#b45cff", s: "b" }, fr_crown: { n: "تاج للملوك", g: "#f2c14e", s: "b" }
};
const PLATES = { pl_roses: "الورود", pl_moon: "القمر", pl_desert: "الصحراء", pl_galaxy: "المجرة" };
const NEWC = new Set([...Object.keys(FXF), ...Object.keys(PLATES), "bk_najdi"]);
const KING_PICKS = 2;
SHOP[0].grants.push(...NEWC);
const FX_IDS = s => Object.keys(FXF).filter(k => FXF[k].s === s);
SHOP.splice(1, 0,
  { id: "col_g", name: "مجموعة البنات 💗", desc: "٦ إطارات مرسومة ومتحركة", price: 99, grants: FX_IDS("g"), days: 0, col6: "fr_princess" },
  { id: "col_b", name: "مجموعة العيال ⚡", desc: "٦ إطارات مرسومة ومتحركة", price: 99, grants: FX_IDS("b"), days: 0, col6: "fr_crown" },
  ...Object.entries(FXF).map(([k, f]) => ({ id: k, name: "إطار " + f.n, desc: "إطار متحرك حول صورتك يشوفه الكل", price: 21, grants: [k], days: 0 })),
  { id: "bk_najdi", name: "ورق البلوت النجدي ☕", desc: "ورق بلوت أخضر وذهبي: الشايب بالبشت والبنت بالدلة والولد بالخنجر", price: 21, grants: ["bk_najdi"], days: 0 },
  ...Object.entries(PLATES).map(([k, n]) => ({ id: k, name: "لوحة " + n, desc: "تطلع خلف اسمك في قائمة اللاعبين", price: 21, grants: [k], days: 0 })));
const FRAMES = { f_gold: "ذهبي", f_fire: "ناري", f_sadu: "سدو", ...Object.fromEntries(Object.entries(FXF).map(([k, f]) => [k, f.n])) };
// ستايل الاسم: تفتح بالمستوى، والشفق للـ VIP
const NSTYLES = { gold: { name: "ذهبي", lvl: 3 }, sea: { name: "بحري", lvl: 6 }, fire: { name: "ناري", lvl: 10 }, neon: { name: "نيون", lvl: 15 }, rainbow: { name: "الشفق", shop: "ns_rainbow" } };
const DECO_NAMES = { bk_najdi: "ورق البلوت النجدي", ns_rainbow: "ستايل الشفق", ...Object.fromEntries(Object.entries(PLATES).map(([k, n]) => [k, "لوحة " + n])), ...Object.fromEntries(Object.entries(DECO).flatMap(([k, d]) => [["th_" + k, "ثيم " + d.name], ["np_" + k, "لوحة " + d.name]])) };
let shopCfg = null; // روابط المنتجات في متجر روق
const vipOn = p => (p?.vipUntil || 0) > Date.now();
const owns = (p, id) => STAFF(p?.username) || (p?.owned || []).includes(id) || (!NEWC.has(id) && vipOn(p));
const lookOpen = (t, p = me) => t.shop ? owns(p, t.shop) : lvlOfP(p) >= t.lvl;
const myLook = () => ({ t: TABLES[me?.look?.t] && lookOpen(TABLES[me.look.t]) ? me.look.t : "felt", b: BACKS[me?.look?.b] && lookOpen(BACKS[me.look.b]) ? me.look.b : "classic",
  th: themeOf(prof(me?.uid)), np: plOf(prof(me?.uid)) || plateOf(prof(me?.uid)), ns: nsOf(prof(me?.uid)), fav: favOf(prof(me?.uid)) });
// زينة البروفايل (كلها محفوظة داخل look)
// الثيمات ولوحات الأسماء موقفة مؤقتًا لين نجهز رسومات احترافية
const DECO_ON = false;
const themeOf = p => { const k = p?.look?.th; return DECO_ON && k && DECO[k] && owns(p, "th_" + k) ? k : ""; };
const plateOf = p => { const k = p?.look?.np; return DECO_ON && k && DECO[k] && owns(p, "np_" + k) ? k : ""; };
const plOf = p => { const k = p?.look?.np; return k && PLATES[k] && owns(p, k) ? k : ""; };
// لوحة الاسم خلف الصف: المرسومة أولًا، وبعدها لوحات DECO القديمة
const npArt = p => { const k = plOf(p); if (k) return `<span class="np-art np-img" aria-hidden="true"><img src="img/pl/${k}.webp" alt=""></span>`; const d = plateOf(p); return d ? `<span class="np-art" aria-hidden="true">${DECO[d].art(360, 60)}</span>` : ""; };
const nsOpen = (k, p) => { const n = NSTYLES[k]; return !!n && (n.shop ? owns(p, n.shop) : lvlOfP(p) >= n.lvl); };
const nsOf = p => { const k = p?.look?.ns; return k && nsOpen(k, p) ? k : ""; };
const favOf = p => { const k = p?.look?.fav; return k && GAMES[k] ? k : ""; };
const nsC = p => { const k = nsOf(p); return k ? ` ns ns-${k}` : ""; };
// الثيم يلوّن البروفايل كامل بالتدريج، والتأثير يتحرك فوقه
const thC = k => k ? ` thm th-${k}` : "";
const fxOf = (k, n = 16) => k ? fxLayer(DECO[k].fx, n) : "";
// البنر: صورة يختارها اللاعب بنفسه
const bannerOf = p => typeof p?.banner === "string" && p.banner.startsWith("data:image/jpeg") ? p.banner : "";
// كرت لعبتي المفضلة
const favCard = p => { const g = favOf(p); if (!g) return ""; const c = CATALOG.find(x => x.id === g), n = p?.stats?.["g_" + g] || 0;
  return `<div class="favc"><span class="favc-ic">${ICONS[c?.icon || g] || ""}</span><span class="favc-t"><span>لعبتي المفضلة</span><b>${GAMES[g]}</b></span>${n ? `<span class="favc-n">${ar(n)}<small>جولة</small></span>` : ""}</div>`; };
const frameOf = p => p?.frame && FRAMES[p.frame] && owns(p, p.frame) ? p.frame : "";
// الصورة مع الإطار (لو عنده)
const frWrap = (f, av, size) => FXF[f] ? `<span class="frx" style="--s:${size}px;--g:${FXF[f].g}">${av}<img src="img/fr/${f}.webp" alt="" aria-hidden="true"><b class="sp" aria-hidden="true"></b></span>`
  : `<span class="fr ${f}" style="--fs:${Math.max(3, Math.round(size / 18))}px">${av}</span>`;
const avF = (p, size) => { const f = frameOf(p), av = avatar(p?.username, p?.photo, size); return f ? frWrap(f, av, size) : av; };
const isKing = p => (p?.owned || []).includes("king");
const vipTag = p => STAFF(p?.username) ? "" : isKing(p) ? `<span class="vip king" title="اشترى باقة الملك">الملك 👑</span>` : vipOn(p) ? `<span class="vip">VIP</span>` : "";

const OFFICIAL = "jalsah"; // حساب روق الرسمي (@Jalsah)، تحت تصرف المالك
const isOwner = () => [OWNER, OWNER_OLD, OFFICIAL].includes(String(me?.username || "").toLowerCase());
// علامة التوثيق: سودا وفيها صح أبيض. للمالك والرسمي، ولأي أحد يوثّقه المالك من اللوحة
let VERIFIED = new Set();
const isVerified = name => { const k = String(name || "").toLowerCase(); return k === OWNER || k === OWNER_OLD || k === OFFICIAL || VERIFIED.has(k); };
const VBADGE = `<span class="vbadge" title="حساب موثّق" aria-label="حساب موثّق"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.6l2.5 1.9 3.1-.3 1.2 2.9 2.9 1.2-.3 3.1L23.3 12l-1.9 2.5.3 3.1-2.9 1.2-1.2 2.9-3.1-.3L12 23.3l-2.5-1.9-3.1.3-1.2-2.9-2.9-1.2.3-3.1L.7 12l1.9-2.5-.3-3.1 2.9-1.2 1.2-2.9 3.1.3z" fill="#0b0b0f" stroke="#fff" stroke-opacity=".25" stroke-width=".8"/><path d="M7.4 12.3l3.1 3.1 6.1-6.3" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
const atn = n => (/^(نجم|بوت) /.test(String(n)) ? "" : "@") + n;
const at = name => { const k = String(name).toLowerCase();
  if (/^(نجم|بوت) /.test(name)) return esc(name);
  return `@${esc(name)}${isVerified(k) ? " " + VBADGE : ""}${k === OWNER || k === OWNER_OLD ? ' <span class="crown" title="صاحب اللعبة" aria-label="صاحب اللعبة">👑</span>' : ""}`; };
// صورة البروفايل: صورة اللاعب، أو أول حرف من يوزره بلون ثابت
const AV_COLORS = ["#ef6f6c", "#f2b134", "#74d6b8", "#8f7bea", "#5fb0f0", "#f08a24", "#e66aa8", "#4fc48a"];
const avColor = name => { let h = 0; for (const c of String(name || "")) h = (h * 31 + c.charCodeAt(0)) >>> 0; return AV_COLORS[h % AV_COLORS.length]; };
const safePhoto = p => typeof p === "string" && p.startsWith("data:image/jpeg;base64,") ? p : "";
function avatar(name, photo, size = 40, label) {
  const p = safePhoto(photo);
  const st = `width:${size}px;height:${size}px;font-size:${Math.round(size * .44)}px`;
  if (p) return `<span class="av" style="${st}"><img src="${esc(p)}" alt=""></span>`;
  const ch = label || String(name || "?").replace(/^@/, "").charAt(0).toUpperCase() || "?";
  return `<span class="av" style="${st};background:${avColor(name)}" aria-hidden="true">${esc(ch)}</span>`;
}
const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const ONLINE_MS = 420000; // ٧ دقايق (النبضة كل ٤–٥ دقايق عشان نوفر في Firebase)
const INVITE_MS = 15 * 60 * 1000;
const GAMES = { kal: "كمّل الكلمة", draw: "ارسم وخمّن", who: "مين قالها؟", tf: "صح ولا خطأ", uno: "أونو", imp: "الدخيل", most: "مين أكثر واحد", hhnj: "إنسان حيوان نبات جماد", jak: "جكارو", bal: "بلوت", qad: "قضية", dom: "ضومنة" };
// كل ألعاب روق: وين تنلعب (أونلاين، بجوال واحد)
const CATALOG = [
  { id: "kal", icon: "kal", title: "كمّل الكلمة", desc: "فريقين أحمر وأزرق. كلمة ناقصة حروف، وكل دور واحد يحط حرف أو يخمّن الكلمة كاملة قبل يخلص وقته.", online: true, local: "l-kal", min: 2, hot: true },
  { id: "draw", icon: "draw", title: "ارسم وخمّن", desc: "واحد يرسم كلمة سرية، والباقين يخمّنونها بأسرع وقت. كل جولة يرسم واحد.", online: true, local: "l-draw", min: 2, hot: true },
  { id: "who", icon: "who", title: "مين قالها؟", desc: "سؤال، وكل واحد يكتب جوابه بالسر. بعدها تطلع الأجوبة وتخمّنون مين كاتب كل جواب.", online: true, local: "l-who", min: 3, hot: true },
  { id: "tf", icon: "tf", title: "صح ولا خطأ", desc: "كل جولة واحد يكتب شي عن نفسه، والباقين يخمّنون: صح ولا كذب؟ تنفع حتى لو أنتم اثنين.", online: true, local: "l-tf", min: 2, hot: true },
  { id: "uno", icon: "uno", title: "أونو روق", desc: "الأونو اللي تعرفه، بأوراق وطاولة روق. من ٢ إلى ٨ لاعبين، كل واحد من جواله.", online: true, local: null, min: 2 },
  { id: "jak", icon: "jak", title: "جكارو", desc: "لعبة الكور والأوراق الشعبية. ٤ لاعبين فريقين (أو ٢ ضد بعض)، دخّل كوراتك الأربع الدار قبلهم، واضرب كوراتهم ورجّعها البيت!", online: true, local: null, min: 2, hot: true },
  { id: "dom", icon: "dom", title: "ضومنة", desc: "الضومنة الشعبية: ٢ لاعبين أو ٤ فريقين، ركّب القطع على الطرفين وخلّص قطعك قبلهم، وأول فريق يوصل ١٠١ يفوز!", online: true, local: null, min: 2, hot: true },
  { id: "bal", icon: "baloot", title: "بلوت", desc: "البلوت السعودي: ٤ لاعبين فريقين، صن وحكم ومشاريع، وأول فريق يوصل ١٥٢ يفوز.", online: true, min: 4 },
  { id: "qad", icon: "qad", title: "قضية", desc: "جريمة غامضة، وكل واحد معه شخصية وأسرار على جواله. واحد منكم هو المذنب ويكذب، والأدلة تطلع وحدة وحدة. اكشفوه قبل ما يهرب!", online: true, local: null, min: 4, hot: true },
  { id: "imp", icon: "imp", title: "الدخيل", desc: "الكل يعرف الكلمة إلا واحد. اكشفوه قبل ما يكشف الكلمة.", online: true, local: "l-imp", min: 3 },
  { id: "most", icon: "most", title: "مين أكثر واحد؟", desc: "سؤال، وكل واحد يصوّت على واحد من الشلة.", online: true, local: "l-most", min: 2 },
  { id: "hhnj", icon: "hhnj", title: "إنسان حيوان نبات جماد", desc: "حرف عشوائي، واكتب أربع كلمات تبدأ فيه قبل يخلص الوقت.", online: true, local: "l-hhnj", min: 2 },
  { id: "five", icon: "five", title: "خمسة بعشر", desc: "اذكر خمسة أشياء من الفئة خلال عشر ثواني.", online: false, local: "l-five", min: 2 }
];
const minPlayers = g => CATALOG.find(c => c.id === g)?.min || 3;
const maxPlayers = g => ({ bal: 4, jak: 4, dom: 4, uno: 8, qad: 8 })[g] || 12;

// شريط السدو: لعبة سعودية ١٠٠٪
const SA_RIBBON = `<svg class="sa-rib" viewBox="0 0 320 90" role="img" aria-label="لعبة سعودية ١٠٠٪: بلهجتنا وسوالفنا وألعابنا الشعبية" direction="rtl"><defs><linearGradient id="sag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".45" stop-color="#e6b54a"/><stop offset="1" stop-color="#a8761c"/></linearGradient><linearGradient id="sagg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0b6b40"/><stop offset="1" stop-color="#05452a"/></linearGradient><pattern id="sasd" width="16" height="14" patternUnits="userSpaceOnUse"><rect width="16" height="14" fill="#8e1d26"/><path d="M0 14 L8 3 L16 14Z" fill="#f2b134"/><path d="M4 14 L8 8 L12 14Z" fill="#1a0f0a"/></pattern></defs><rect x="4" y="10" width="312" height="70" rx="35" fill="url(#sag)"/><rect x="8" y="14" width="304" height="62" rx="31" fill="url(#sagg)"/><rect x="238" y="14" width="74" height="62" rx="31" fill="url(#sasd)"/><rect x="238" y="14" width="22" height="62" fill="url(#sasd)"/><circle cx="275" cy="45" r="22" fill="#04361f" stroke="url(#sag)" stroke-width="2"/><text x="275" y="53" text-anchor="middle" font-family="Lalezar,'IBM Plex Sans Arabic',sans-serif" font-size="22" fill="url(#sag)">روق</text><text x="125" y="44" text-anchor="middle" font-family="Lalezar,'IBM Plex Sans Arabic',sans-serif" font-size="27" fill="#fff6dc">لعبة سعودية <tspan fill="url(#sag)">١٠٠٪</tspan></text><text x="125" y="64" text-anchor="middle" font-family="'IBM Plex Sans Arabic',sans-serif" font-size="12.5" fill="#bfe8cf">بلهجتنا • سوالفنا • ألعابنا الشعبية</text></svg>`;
const V = document.getElementById("view");
const HDR = document.getElementById("hdr");
const BANNER = document.getElementById("banner");

/* ================= firebase ================= */
const configured = !String(firebaseConfig.apiKey || "").startsWith("PASTE");
let auth = null, db = null;
if (configured) {
  const fb = initializeApp(firebaseConfig);
  // App Check: يثبت إن الطلبات جاية من موقع روق الحقيقي (يوقف السبام). يشتغل بس إذا فيه مفتاح
  if (appCheckKey) { try { initializeAppCheck(fb, { provider: new ReCaptchaEnterpriseProvider(appCheckKey), isTokenAutoRefreshEnabled: true }); } catch (e) { console.error(e); } }
  auth = getAuth(fb);
  auth.languageCode = "ar"; // إيميلات فايربيس (نسيت كلمة السر) تجي بالعربي
  // كاش محلي: يرجّع البيانات اللي ما تغيرت من الجوال بدل ما تنقرى من جديد (أسرع وأقل استهلاك)
  try { db = initializeFirestore(fb, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) }); }
  catch (e) { console.warn(e); db = getFirestore(fb); }
}

/* ================= state ================= */
let me = null;               // { uid, username }
let screen = "loading";
const friends = new Map();   // uid -> { username, lastSeen }
let reqIn = [], reqOut = [], invites = [];
let room = null, roomCode = null, votes = {}, secret = null;
const ui = { shownRound: 0 };
let mostDeck = [];
let presenceTimer = null;
const subs = new Map();
function sub(k, unsub) { off(k); subs.set(k, unsub); }
function off(k) { const u = subs.get(k); if (u) { u(); subs.delete(k); } }
function offAll() { [...subs.keys()].forEach(off); }

let announce = null, banned = false, promo = null, guestUid = null, guestTimer = null;
let pubRooms = null;          // الغرف العامة
let inbox = [];               // محادثات الخاص
let roomChat = [];            // شات الغرفة
const profiles = new Map();   // uid -> { username, photo, bio }
const fStreak = new Map();    // uid صاحبي -> { n, day } ستريك الشلة
const profWant = new Set();
function prof(uid) {
  if (uid === me?.uid) return { username: me.username, photo: me.photo, bio: me.bio, xp: me.xp, stats: me.stats, owned: me.owned, vipUntil: me.vipUntil, frame: me.frame, look: me.look, banner: me.banner };
  const f = friends.get(uid); if (f && f.username !== "…") return f;
  if (profiles.has(uid)) return profiles.get(uid);
  if (db && me && !profWant.has(uid)) {
    profWant.add(uid);
    getDoc(doc(db, "users", uid)).then(s => { if (s.exists()) { profiles.set(uid, s.data()); refresh(); } }).catch(() => {});
  }
  return null;
}
let pendingJoin = (new URLSearchParams(location.search).get("r") || "").toUpperCase() || null;
// فتح من إشعار: ?dm=uid (محادثة) أو ?go=friends (طلبات الصداقة)، أو من واتساب: ?go=daily (كلمة اليوم) أو ?go=local (بجوال واحد)، حتى بدون حساب
let pendingOpen = (() => { const q = new URLSearchParams(location.search), dm = q.get("dm") || "", g = q.get("go") || "";
  if (/^[A-Za-z0-9]{10,40}$/.test(dm)) return { dm }; if (g === "friends" || g === "daily" || g === "local") return { go: g }; return null; })();
function runOpen(o) {
  if (!o || !me?.uid) return false;
  if (o.go === "friends" || o.go === "daily" || o.go === "local") { go(o.go); return true; }
  if (o.dm) {
    let n = 0;
    const tryDm = () => { if (!me?.uid) return; if (friends.get(o.dm)?.username && friends.get(o.dm).username !== "…") return openDm(o.dm); if (++n < 20) setTimeout(tryDm, 300); else if (friends.has(o.dm)) openDm(o.dm); else go("inbox"); };
    tryDm(); return true;
  }
  return false;
}
// رابط دعوة صاحب: ?ref=يوزره
(() => { const r = (new URLSearchParams(location.search).get("ref") || "").toLowerCase();
  if (/^[a-z0-9_-]{2,20}$/.test(r)) { try { localStorage.setItem("jalsa:ref", JSON.stringify({ u: r, at: Date.now() })); } catch (e) {}
    if (!pendingJoin) history.replaceState(null, "", location.pathname); } })();
if (pendingOpen) history.replaceState(null, "", location.pathname); // بعد ref عشان ما يضيع
// اللي جاي من رابط واتساب (كلمة اليوم أو بجوال واحد) بدون حساب: يلعب على طول بدل شاشة الدخول
const guestHome = () => { const g = pendingOpen?.go; if (g === "daily" || g === "local") { pendingOpen = null; go(g); } else go("auth"); };

const isOnline = f => { const t = f?.lastSeen?.toMillis?.(); return !!t && Date.now() - t < ONLINE_MS; };
const pairId = (a, b) => [a, b].sort().join("_");
/* ---- ستريك الشلة: تلعبون مع بعض كل يوم والرقم يكبر 🔥 ---- */
function streakOf(u) { const s = fStreak.get(u); if (!s?.n) return null; const t = dayKey(Date.now());
  if (s.day === t) return { n: s.n, risk: false }; if (s.day === dayKey(Date.now() - 864e5)) return { n: s.n, risk: true }; return null; }
const streakTag = u => { const s = streakOf(u); return s && s.n >= 2 ? `<span class="fstk ${s.risk ? "risk" : ""}" title="${s.risk ? "العبوا اليوم لا يضيع الستريك" : "ستريك الشلة"}">🔥${ar(s.n)}${s.risk ? "⏳" : ""}</span>` : ""; };
async function bumpStreaks() {
  if (!room?.players || me?.guest) return;
  const t = dayKey(Date.now()), y = dayKey(Date.now() - 864e5);
  for (const u of Object.keys(room.players)) {
    if (u === me.uid || !friends.has(u) || fStreak.get(u)?.day === t) continue;
    try { await runTransaction(db, async tx => {
      const r = doc(db, "friendships", pairId(me.uid, u)), s = await tx.get(r); if (!s.exists()) return;
      const d = s.data(); if (d.sDay === t) return;
      tx.update(r, { streak: d.sDay === y ? (d.streak || 0) + 1 : 1, sDay: t });
    }); } catch (e) { console.error(e); }
  }
}
/* ---- يلعب الحين: أصحابك يشوفون وش تلعب ويدخلون معك ---- */
const playData = () => { if (ui.playRoom !== roomCode) { ui.playRoom = roomCode; ui.playT0 = Date.now(); }
  return { g: String(room.game).slice(0, 8), c: roomCode, at: serverTimestamp(), n: Object.keys(room.players || {}).length, s: room.phase === "lobby" ? "w" : "p", t0: ui.playT0 }; };
// كل كتابة على حسابي = قراءة لكل صديق فاتح روق (ولحسابي الحي)، فالنبضة تركب مع أي كتابة ثانية (presence) وما تنكتب لحالها لو فيه كتابة قريبة
const playKeyOf = pd => [roomCode, pd.g, pd.s].join(":"); // عدد اللاعبين مو بالمفتاح: يتحدث مع النبضة، عشان كل دخول وطلعة في الغرفة ما تكتب حساب كل لاعب
function presence() {
  ui.seenAt = Date.now(); ui.playAt = 0;
  if (!roomCode || !room?.game) return { lastSeen: serverTimestamp() };
  const pd = playData(); ui.playKey = playKeyOf(pd); ui.playAt = Date.now();
  return { lastSeen: serverTimestamp(), playing: pd };
}
const SEEN_GAP = 240000; // ٤ دقايق: النبضة تنفحص كل دقيقة، فأقصى فرق ~٥ دقايق وأقل من ONLINE_MS ٧ (كانت ٢٫٥ = ثلث كتابات أكثر وكل كتابة قراءة لكل صديق فاتح)
function setPlaying() {
  if (!me?.uid || me.guest || !roomCode || !room?.game) return;
  const k = playKeyOf(playData()); if (ui.playKey === k && Date.now() - (ui.playAt || 0) < SEEN_GAP) return;
  updateDoc(doc(db, "users", me.uid), presence()).catch(() => {});
}
// كرت «يلعب الحين» مثل ديسكورد
const since = t0 => { const s = Math.max(0, Math.floor((Date.now() - t0) / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60, z = v => String(v).padStart(2, "0"); return h ? `${h}:${z(m)}:${z(x)}` : `${z(m)}:${z(x)}`; };
function playCard(f) { const p = playingOf(f); if (!p) return ""; const c = CATALOG.find(x => x.id === p.g);
  return `<div class="playc"><span class="playc-h">يلعب الحين</span><div class="playc-r"><span class="playc-ic">${ICONS[c?.icon || p.g] || "🎮"}</span>
    <div class="playc-t"><b>${GAMES[p.g]}</b><span>${p.s === "p" ? "في نص اللعبة 🔥" : "ينتظرون يبدأ المضيف"}</span>
    <span class="playc-m">${p.n ? `<span>👥 في غرفة (${ar(p.n)} من ١٢)</span>` : ""}${p.t0 ? `<i dir="ltr" data-since="${p.t0}">🎮 ${since(p.t0)}</i>` : ""}</span></div></div></div>`; }
function clearPlaying() { if (!me?.uid || me.guest || !ui.playKey) return; ui.playKey = null; updateDoc(doc(db, "users", me.uid), { playing: deleteField() }).catch(() => {}); }
const playingOf = f => { const p = f?.playing, t = p?.at?.toMillis?.() || 0; return p?.c && GAMES[p.g] && isOnline(f) && Date.now() - t < ONLINE_MS ? p : null; };

/* ================= تطبيق الآيفون ================= */
// داخل تطبيق الآب ستور: نخفي قوقل والمتجر والأكواد (شروط آبل)
const IN_APP = /RawqApp/.test(navigator.userAgent) || !!window.Capacitor?.isNativePlatform?.();
if (IN_APP) document.documentElement.classList.add("inapp");
const capPlug = name => (window.Capacitor?.PluginHeaders || []).some(h => h.name === name) || !!window.Capacitor?.isPluginAvailable?.(name);
// الشراء من آبل: يشتغل لما يكون التطبيق فيه إضافة المشتريات (النسخ الجديدة)
const IAP_ON = IN_APP && capPlug("NativePurchases");
const SHOP_TAG = IN_APP && !IAP_ON ? "✨ حصري" : "🛍️ من المتجر";
const SHOP_MSG = IN_APP && !IAP_ON ? "هذا من الحصريات ✨" : "هذا من متجر روق 🛍️";
/* ================= navigation & rendering ================= */
const REFRESH = new Set(["home", "rank", "friends", "room", "profile", "admin", "inbox", "shop"]);
const GUEST_NO = new Set(["home", "rank", "profile", "friends", "shop", "inbox", "dm", "pub", "admin", "rename", "welcome"]);
function go(name) {
  if (me?.guest && GUEST_NO.has(name)) name = roomCode ? "room" : "auth";
  if (IN_APP && !IAP_ON && name === "shop") return;
  stopLocalTimers();
  if (name !== "wait" && ui.wait) waitStop();
  if (screen === "dm" && name !== "dm") { off("dm"); ui.dmWith = null; }
  if (name !== "pub") { off("pub"); pubRooms = null; ui.pubNew = false; }
  if (name !== "room") { document.getElementById("chatPanel")?.remove(); document.getElementById("chatFab")?.remove(); document.getElementById("rxBar")?.remove(); }
  screen = name;
  render(true);
  window.scrollTo(0, 0);
}
function refresh() {
  if (REFRESH.has(screen)) render(false); else { renderHeader(); renderBanner(); }
}
function render(fresh) {
  // نحافظ على اللي مكتوب في الحقول لو انعاد الرسم
  const saved = {}; let focusId = null;
  if (!fresh) {
    V.querySelectorAll("input[id]:not([type=file]), textarea[id]").forEach(i => saved[i.id] = i.value);
    focusId = document.activeElement?.id || null;
  }
  renderHeader(); renderBanner();
  (VIEWS[screen] || VIEWS.loading)();
  document.body.classList.toggle("ingame", !!V.querySelector("section.gscreen"));
  if (!fresh) {
    for (const id in saved) { const el = document.getElementById(id); if (el) el.value = saved[id]; }
    if (focusId) { const el = document.getElementById(focusId); if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA")) el.focus(); }
  }
}
function on(id, ev, fn) { const el = document.getElementById(id); if (el) el.addEventListener(ev, fn); return el; }
function onAll(sel, fn) { V.querySelectorAll(sel).forEach(el => el.addEventListener("click", e => fn(e.currentTarget, e))); }

const BACK = {
  pub: "home", rank: "home", shop: "home", friends: "home", profile: "home", admin: "home", rename: "profile", inbox: "home", dm: "inbox",
  "l-hhnj": "local",
  email: "auth", forgot: () => (ui.emailMode = "login", "email"),
  local: () => me?.username ? "home" : (configured ? "auth" : "setup"),
  "l-players": "local", "l-imp": "local", "l-pass": "local", "l-play": "local",
  "l-most": "local", "l-titles": "l-most", "l-five": "local", "l-scores": "local",
  gjoin: "auth", daily: () => me?.username && !me.guest ? "home" : "auth", dold: "daily", "l-kal": "local", "l-kq": "l-kal", "l-draw": "local", "l-dgal": "l-draw", "l-tf": "local", "l-liars": "l-tf", "l-who": "local"
};
/* ================= الشريط السفلي (زجاجي) ================= */
const NAV_SCREENS = new Set(["home", "friends", "rank", "shop", "profile"]);
const NAV_DEFS = `<defs><linearGradient id="nvF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity=".08"/></linearGradient><linearGradient id="nvS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></linearGradient></defs>`;
const NAV_IC = {
  home: '<path d="M3.5 10.5 12 3.5l8.5 7V20a.8.8 0 0 1-.8.8H15v-5.3h-6v5.3H4.3a.8.8 0 0 1-.8-.8z"/>',
  friends: '<circle cx="9" cy="8" r="3.4"/><path d="M2.8 20.2c0-3.5 2.8-6.3 6.2-6.3s6.2 2.8 6.2 6.3z"/><circle cx="17.2" cy="9" r="2.7"/><path d="M15.8 14.3c3 0 5.4 2.4 5.4 5.4h-4.3"/>',
  rank: '<path d="M7.5 3.8h9v5.4a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 5.8H4.8a3.2 3.2 0 0 0 3.4 4.3M16.5 5.8h2.7a3.2 3.2 0 0 1-3.4 4.3" fill="none"/><path d="M10.5 13.6h3v3.6h-3z"/><rect x="7.8" y="17.2" width="8.4" height="3.2" rx="1"/>',
  shop: '<path d="M4.8 8h14.4l-1.1 12.2a.9.9 0 0 1-.9.8H6.8a.9.9 0 0 1-.9-.8z"/><path d="M9 8V6.4a3 3 0 0 1 6 0V8" fill="none"/>',
  profile: '<circle cx="12" cy="8" r="4.2"/><path d="M3.8 20.6c0-4.5 3.7-8.1 8.2-8.1s8.2 3.6 8.2 8.1z"/>'
};
let NAV = null;
function renderNav() {
  const show = !!(me?.username && !me.guest && NAV_SCREENS.has(screen));
  document.body.classList.toggle("has-nav", show);
  if (!show) { if (NAV) NAV.hidden = true; return; }
  if (!NAV) { NAV = document.createElement("nav"); NAV.className = "bnav"; NAV.setAttribute("aria-label", "التنقل"); document.body.appendChild(NAV); NAV.addEventListener("click", e => { const b = e.target.closest("[data-nv]"); if (b && b.dataset.nv !== screen) go(b.dataset.nv); }); }
  NAV.hidden = false;
  const items = [["home", "الرئيسية"], ["friends", "أصحابي"], ["rank", "الترتيب"], ...(!IN_APP || IAP_ON ? [["shop", "المتجر"]] : []), ["profile", "أنا"]];
  NAV.innerHTML = items.map(([k, t]) => `<button data-nv="${k}" class="${screen === k ? "on" : ""} ${k === "friends" && reqIn.length ? "dot" : ""}" ${screen === k ? 'aria-current="page"' : ""}><svg viewBox="0 0 24 24" width="26" height="26" fill="url(#nvF)" stroke="url(#nvS)" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${NAV_DEFS}${NAV_IC[k]}</svg><span>${t}</span></button>`).join("");
}
function renderHeader() {
  let h = "";
  if (roomCode && screen !== "room") h += `<button class="pill hot" id="hRoom">الغرفة ${esc(roomCode)}</button>`;
  const back = BACK[screen];
  if (back) h += `<button class="pill" id="hBack">رجوع</button>`;
  if (me?.username && !me.guest && !back && screen !== "room" && screen !== "welcome") {
    if (isOwner()) h += `<button class="pill hot" id="hAdmin" aria-label="لوحة المالك">👑</button>`;
    const un = unreadCount();
    h += `<button class="pill icon" id="hChat" aria-label="الرسائل">💬${un ? `<span class="badge">${ar(un)}</span>` : ""}</button>`;
  }
  HDR.innerHTML = h;
  renderNav();
  HDR.querySelector("#hRoom")?.addEventListener("click", () => go("room"));
  HDR.querySelector("#hBack")?.addEventListener("click", () => go(typeof back === "function" ? back() : back));
  HDR.querySelector("#hFriends")?.addEventListener("click", () => go("friends"));
  HDR.querySelector("#hShop")?.addEventListener("click", () => go("shop"));
  HDR.querySelector("#hMe")?.addEventListener("click", () => go("profile"));
  HDR.querySelector("#hAdmin")?.addEventListener("click", () => go("admin"));
  HDR.querySelector("#hChat")?.addEventListener("click", () => go("inbox"));
}
function renderBanner() {
  const now = Date.now();
  const list = invites.filter(i => {
    const t = i.at?.toMillis?.() ?? now;
    return now - t < INVITE_MS && i.code !== roomCode;
  });
  renderAnnounce();
  const pimg = promo && typeof promo.img === "string" && promo.img.startsWith("data:image/jpeg;base64,") ? promo.img : "";
  const plink = promo && /^https:\/\//.test(promo.link || "") ? promo.link : "";
  const promoHtml = false && pimg
    ? (plink ? `<a class="promo" href="${esc(plink)}" target="_blank" rel="noopener"><img src="${esc(pimg)}" alt="${esc(promo.alt || "إعلان روق")}"></a>`
             : `<div class="promo"><img src="${esc(pimg)}" alt="${esc(promo.alt || "إعلان روق")}"></div>`) : "";
  BANNER.innerHTML = promoHtml + list.map(i => `
    <div class="inv"><span class="txt"><span dir="ltr">${at(i.fromName)}</span> عزمك على غرفة</span>
    <button class="btn small" data-ij="${esc(i.id)}">ادخل</button>
    <button class="btn small ghost" data-ix="${esc(i.id)}">تجاهل</button></div>`).join("");
  BANNER.querySelectorAll("[data-ij]").forEach(b => b.addEventListener("click", async () => {
    const inv = invites.find(i => i.id === b.dataset.ij); if (!inv) return;
    deleteDoc(doc(db, "invites", inv.id)).catch(() => {});
    await joinRoom(inv.code);
  }));
  BANNER.querySelectorAll("[data-ix]").forEach(b => b.addEventListener("click", () => {
    deleteDoc(doc(db, "invites", b.dataset.ix)).catch(() => {});
  }));
}
// الإعلان: بطاقة تطلع فوق كل شي، مرة وحدة لكل إعلان
function renderAnnounce() {
  const show = announce?.text && store.get("annSeen", "") !== annKey(announce) && screen !== "admin";
  let el = document.getElementById("annModal");
  if (!show) { el?.remove(); return; }
  const key = annKey(announce);
  if (el && el.dataset.key === key) return;
  el?.remove();
  el = document.createElement("div");
  el.id = "annModal"; el.dataset.key = key;
  el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-labelledby", "annTitle");
  el.innerHTML = `<div class="ann-card">
      <div class="ann-top" aria-hidden="true">
        <span class="ann-spark s1">✦</span><span class="ann-spark s2">✦</span><span class="ann-spark s3">✦</span>
        <span class="ann-art">${MEGAPHONE}</span>
      </div>
      <div class="ann-body">
        <span class="ann-eyebrow" id="annTitle">جديد في روق</span>
        <p class="ann-text">${esc(announce.text)}</p>
        <button class="btn" id="annOk">تمام 👍</button>
      </div>
    </div>`;
  document.body.appendChild(el);
  const close = () => { store.set("annSeen", key); el.classList.add("out"); setTimeout(() => el.remove(), 220); };
  el.querySelector("#annOk").addEventListener("click", close);
  el.addEventListener("click", e => { if (e.target === el) close(); });
  el.querySelector("#annOk").focus({ preventScroll: true });
}
const MEGAPHONE = `<svg viewBox="0 0 120 100"><g transform="rotate(-14 60 50)">
  <rect x="14" y="40" width="20" height="24" rx="6" fill="#1c1530"/>
  <path d="M30 40 L82 18 Q90 15 90 24 V80 Q90 89 82 86 L30 64Z" fill="#fff8ec"/>
  <path d="M30 40 L82 18 Q90 15 90 24 V34 L30 52Z" fill="#ffd36b"/>
  <rect x="86" y="20" width="10" height="64" rx="5" fill="#ef6f6c"/>
  <path d="M22 64 l6 22 h10 l-4 -22z" fill="#1c1530"/>
  <path d="M104 36 q8 16 0 32" stroke="#1c1530" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M112 28 q14 24 0 48" stroke="#1c1530" stroke-width="5" fill="none" stroke-linecap="round" opacity=".5"/>
</g></svg>`;
const annKey = a => (a?.at?.toMillis?.() || 0) + ":" + (a?.text || "");

/* ================= auth ================= */
// داخل تطبيق الآيفون: دخول قوقل وأبل يصير من الجوال نفسه (قوقل يمنع الدخول من داخل التطبيقات)
const HAS_NAUTH = () => capPlug("FirebaseAuthentication");
const NATIVE_LOGIN = () => IN_APP && HAS_NAUTH();
const nCall = (m, o) => window.Capacitor.nativePromise ? window.Capacitor.nativePromise("FirebaseAuthentication", m, o) : window.Capacitor.Plugins.FirebaseAuthentication[m](o);
async function nativeCred(kind) {
  if (kind === "google") {
    const r = await nCall("signInWithGoogle", { skipNativeAuth: true });
    return GoogleAuthProvider.credential(r?.credential?.idToken || null, r?.credential?.accessToken || null);
  }
  const r = await nCall("signInWithApple", { skipNativeAuth: true, scopes: ["email", "name"] });
  return new OAuthProvider("apple.com").credential({ idToken: r?.credential?.idToken, rawNonce: r?.credential?.nonce });
}
const nCancelled = e => /cancel|1001|12501|canceled/i.test(String(e?.message || "") + " " + String(e?.code || ""));
async function loginNative(kind) {
  try { await signInWithCredential(auth, await nativeCred(kind)); }
  catch (e) { if (nCancelled(e)) return; console.error(e); toast(kind === "google" ? "ما زبط الدخول بقوقل، جرّب مرة ثانية" : "ما زبط الدخول بأبل، جرّب مرة ثانية"); }
}
async function login() {
  if (NATIVE_LOGIN()) return loginNative("google");
  const provider = new GoogleAuthProvider();
  try { await signInWithPopup(auth, provider); }
  catch (e) {
    if (["auth/popup-blocked", "auth/operation-not-supported-in-this-environment", "auth/web-storage-unsupported"].includes(e.code)) {
      await signInWithRedirect(auth, provider);
    } else if (!["auth/popup-closed-by-user", "auth/cancelled-popup-request"].includes(e.code)) {
      toast("ما زبط تسجيل الدخول، جرّب مرة ثانية");
    }
  }
}

// تسجيل الدخول بحساب أبل: يشتغل بعد ما نفعّله في Apple Developer و Firebase
const APPLE_ON = false;
const appleProvider = () => { const p = new OAuthProvider("apple.com"); p.addScope("email"); p.setCustomParameters({ locale: "ar" }); return p; };
async function loginApple() {
  if (NATIVE_LOGIN()) return loginNative("apple");
  const provider = appleProvider();
  try { await signInWithPopup(auth, provider); }
  catch (e) {
    if (["auth/popup-blocked", "auth/operation-not-supported-in-this-environment", "auth/web-storage-unsupported"].includes(e.code)) await signInWithRedirect(auth, provider);
    else if (!["auth/popup-closed-by-user", "auth/cancelled-popup-request"].includes(e.code)) toast("ما زبط تسجيل الدخول بأبل، جرّب مرة ثانية");
  }
}
const APPLE_LOGO = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.47.83-.72 0-1.82-.81-2.99-.79-1.54.02-2.96.9-3.75 2.27-1.6 2.78-.41 6.89 1.15 9.14.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.78.74 2.99.72 1.24-.02 2.02-1.12 2.77-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.4-.92-2.42-3.66zM14.1 5.86c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.61-2.66 1.37-.58.67-1.1 1.76-.96 2.79 1.01.08 2.05-.51 2.68-1.27z"/></svg>`;

/* ================= ادعُ صاحبك واكسب ================= */
const REF_DAYS = 7, REF_MAX = 20;
const refLink = () => location.origin + location.pathname.replace(/index\.html$/, "") + "?ref=" + encodeURIComponent((me?.username || "").toLowerCase());
const refMsg = () => `تعال العب معي في روق 🎉 ألعاب جلسات: الدخيل وأونو وكمّل الكلمة وارسم وخمّن.\nسجّل من رابطي والعب جولة، وناخذ أنا وأنت VIP أسبوع مجاني 👑\n${refLink()}\n\n📲 تطبيق الآيفون: https://rawq-sa.github.io/get`;
// اللاعب الجديد: يسجّل مين دعاه (مرة وحدة بعد ما يسوي حسابه)
async function refRecord() {
  const r = store.get("ref", null); if (!r?.u || !me?.uid) return;
  store.set("ref", null);
  if (r.u === (me.username || "").toLowerCase() || Date.now() - (r.at || 0) > 30 * 864e5) return;
  try {
    const n = await getDoc(doc(db, "usernames", r.u)); if (!n.exists() || n.data().uid === me.uid) return;
    await setDoc(doc(db, "referrals", me.uid), { by: n.data().uid, byName: r.u, at: serverTimestamp() });
    ui.refBy = r.u;
  } catch (e) { console.error(e); }
}
// نعطي الجائزة: كل طرف يستلم جائزته بنفسه، والقواعد تتأكد إن صاحبه لعب جولة
async function refClaimOne(rid, side) {
  const vip = Math.max(Date.now() - 120000, me.vipUntil || 0) + REF_DAYS * 864e5, refs = (me.refs || 0) + 1;
  const b = writeBatch(db);
  b.update(doc(db, "referrals", rid), { [side]: true });
  b.update(doc(db, "users", me.uid), { vipUntil: vip, refs, lastRef: rid });
  await b.commit();
  me.vipUntil = vip; me.refs = refs;
}
let refBusy = false;
async function refCheck() {
  if (refBusy || !me?.uid || !me.username || (me.refs || 0) >= REF_MAX) return;
  refBusy = true;
  const got = [];
  try {
    // أنا اللاعب الجديد
    const mine = await getDoc(doc(db, "referrals", me.uid)).catch(() => null);
    if (mine?.exists() && !mine.data().cB && (me.stats?.games || 0) >= 1) { await refClaimOne(me.uid, "cB"); got.push(mine.data().byName); }
    // أنا اللي دعيت
    const q = await getDocs(query(collection(db, "referrals"), where("by", "==", me.uid))).catch(() => null);
    ui.refCount = 0;
    for (const d of q?.docs || []) {
      if (d.data().cA) { ui.refCount++; continue; }
      if ((me.refs || 0) >= REF_MAX) break;
      const u = await getDoc(doc(db, "users", d.id)).catch(() => null);
      if (!u?.exists() || (u.data().stats?.games || 0) < 1) continue;
      await refClaimOne(d.id, "cA"); ui.refCount++; got.push(u.data().username);
    }
  } catch (e) { console.error(e); }
  refBusy = false;
  if (got.length) {
    const show = () => { if (document.querySelector(".sheet-bg")) return setTimeout(show, 1000); sheet(`<div class="ref-gift"><span class="rg-ic" aria-hidden="true">👑</span><b class="pf-name">حصلت VIP ${got.length > 1 ? `${ar(got.length)} أسابيع` : "أسبوع"} 🎉</b>
      <p class="pf-bio">بسبب ${got.map(n => `<b dir="ltr">@${esc(n)}</b>`).join(" و ")}. استمتع بكل الأشكال الحصرية!</p>
      <button class="btn" data-close>يا سلام</button></div>`); };
    show(); render(false);
  }
}
// رابط الغرفة + رابط الدعوة بنفس الرابط: يدخل الغرفة على طول، وإذا سجّل تنحسب لك الدعوة
const refOk = () => !!me?.username && !me.guest && /^[a-z0-9_-]{2,20}$/.test(me.username.toLowerCase());
function lobWaMsg() {
  const url = appLink() + "?r=" + roomCode + (refOk() ? "&ref=" + encodeURIComponent(me.username.toLowerCase()) : "");
  return `يا شباب تعالوا نلعب ${GAMES[room?.game] || ""} في روق 🎉\nاضغط الرابط وتدخل الغرفة على طول، تكتب اسمك بس:\n${url}\nأو كود الغرفة: ${roomCode}\n\n📲 تطبيق الآيفون: https://rawq-sa.github.io/get`;
}
function openInvite() {
  const el = sheet(`<div class="ref-sheet"><span class="rg-ic" aria-hidden="true">🎁</span><b class="pf-name">جيب ربعك لروق</b>
    <p class="pf-bio">أرسل رابطك لربعك. كل واحد يسجّل منه ويلعب جولة وحدة، <b>تاخذون أنتم الثنين VIP أسبوع ببلاش</b> 👑</p>
    <div class="ref-link" dir="ltr">${esc(refLink())}</div>
    <div class="row"><button class="btn" id="refWa">أرسله واتساب</button><button class="btn ghost" id="refCopy">انسخ الرابط</button></div>
    <p class="hint center">${ui.refCount ? `دعيت ${ar(ui.refCount)} ${ui.refCount > 1 ? "أصحاب" : "صاحب"} لين الحين 🔥` : "كل واحد يسجّل منك = أسبوع VIP لك."} (لين ${ar(REF_MAX)} أسبوع)</p></div>`);
  el.querySelector("#refCopy").addEventListener("click", () => copyText(refMsg(), "انسخ الرابط"));
  el.querySelector("#refWa").addEventListener("click", () => window.open("https://wa.me/?text=" + encodeURIComponent(refMsg()), "_blank"));
}

/* ================= الدخول ضيف من رابط الغرفة ================= */
const GUEST_BAD = new Set([OWNER, OWNER_OLD, OFFICIAL, "jalsa", "admin", "owner", "support", "official", "روق", "الادارة", "الإدارة"]);
async function guestJoin(name, code) {
  name = cleanMsg(name).replace(/\s+/g, " ").slice(0, 14);
  code = roomCodeFrom(code);
  if ([...name].length < 2) return toast("اكتب اسمك (حرفين على الأقل)");
  if (GUEST_BAD.has(name.toLowerCase().replace(/^@/, "")) || name.startsWith("@")) return toast("اختر اسم ثاني");
  if (botBad(name)) return toast("اختر اسم مناسب 🙏");
  if (!/^[A-Z0-9]{5}$/.test(code)) return toast("كود الغرفة ٥ خانات");
  try {
    if (!auth.currentUser) await signInAnonymously(auth);
    if (!auth.currentUser?.isAnonymous) return;
    store.set("gname", name);
    me = { uid: auth.currentUser.uid, username: name, guest: true, photo: "", stats: {}, xp: 0, owned: [] };
    termsAccept(); pendingJoin = null; history.replaceState(null, "", location.pathname);
    await joinRoom(code);
    if (!roomCode && !ui.wait) { me = null; go("gjoin"); }
  } catch (e) { console.error(e); toast("ما قدرنا ندخلك، جرّب مرة ثانية"); }
}
function guestPromo() {
  if (!me?.guest) return;
  if (document.querySelector(".sheet-bg")) return setTimeout(guestPromo, 1000);
  const el = sheet(`<div class="ref-gift"><span class="rg-ic" aria-hidden="true">🎉</span><b class="pf-name">عجبتك روق؟</b>
    <p class="pf-bio">سوّ حساب ببلاش عشان:<br>⭐ تنحفظ نقاطك ومستواك<br>👥 تضيف ربعك وتعزمهم بضغطة<br>🎮 تسوي غرف وتلعب كل الألعاب</p>
    <button class="btn google" id="gpG"><span class="g-logo" aria-hidden="true">${GOOGLE_G}</span>كمّل بحساب قوقل</button>
    <button class="btn ghost" id="gpE">سجّل بالإيميل</button><button class="link" data-close>بعدين</button></div>`);
  el.querySelector("#gpG").addEventListener("click", () => { el.remove(); me = null; login(); });
  el.querySelector("#gpE").addEventListener("click", () => { el.remove(); me = null; ui.emailMode = "signup"; go("email"); });
}
function viewGjoin() {
  const code = ui.gCode || pendingJoin || "";
  V.innerHTML = `<section>
    <div class="hero"><div class="hero-icons" aria-hidden="true"><span class="hi hi1">${ICONS.imp}</span><span class="hi hi2">${ICONS.draw}</span><span class="hi hi3">${ICONS.kal}</span></div>
      <h2>${code ? "ربعك ينتظرونك 🎉" : "ادخل غرفة ربعك"}</h2>
      <p class="lead">اكتب اسمك وادخل على طول، بدون حساب وبدون تحميل.</p></div>
    <form class="wform gj" id="gjF" autocomplete="off">
      <label class="label" for="gjName">اسمك</label>
      <input class="txt" id="gjName" maxlength="14" dir="auto" placeholder="مثلًا: أبو فهد" value="${esc(store.get("gname", ""))}">
      <label class="label" for="gjCode">كود الغرفة</label>
      <input class="txt gj-code" id="gjCode" dir="ltr" autocapitalize="characters" autocomplete="off" placeholder="K7M2P" value="${esc(code)}">
      <button class="btn">ادخل الغرفة 🚪</button>
    </form>
    <div class="foot"><p class="hint center legal-hint">بدخولك توافق على ${LEGAL_LINKS}، وتأكد إن عمرك ١٨ أو أكثر.</p>
      <div class="or"><span>أو</span></div>
      <button class="btn ghost" id="gjAcc">عندي حساب، سجّل دخول</button></div></section>`;
  const nm = document.getElementById("gjName"), cd = document.getElementById("gjCode");
  codeInput(cd); cd.addEventListener("input", () => { ui.gCode = cd.value; });
  setTimeout(() => (nm.value ? cd.value ? null : cd : nm)?.focus(), 60);
  on("gjF", "submit", e => { e.preventDefault(); const b = e.currentTarget.querySelector("button"); b.disabled = true; guestJoin(nm.value, cd.value).finally(() => { if (document.body.contains(b)) b.disabled = false; }); });
  on("gjAcc", "click", () => go("auth"));
}

/* ================= شروط الاستخدام ================= */
const TERMS_V = 1;
const termsOk = () => !!me?.uid && store.get("terms:" + me.uid, 0) >= TERMS_V;
const termsAccept = () => { if (me?.uid) store.set("terms:" + me.uid, TERMS_V); };
const LEGAL_LINKS = `<a class="ilink" href="terms.html" target="_blank" rel="noopener">شروط الاستخدام</a> و<a class="ilink" href="privacy.html" target="_blank" rel="noopener">سياسة الخصوصية</a>`;
function termsSheet() {
  if (!me?.username || termsOk() || document.getElementById("termsSheet")) return;
  const el = document.createElement("div");
  el.id = "termsSheet"; el.className = "sheet-bg"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
  el.innerHTML = `<div class="sheet bot-sheet"><span class="bot-av" aria-hidden="true">📜</span><b class="pf-name">شروط الاستخدام</b>
    <p class="pf-bio">عشان تكمل في روق، لازم توافق على ${LEGAL_LINKS}.<br>باختصار: عمرك ١٨ أو أكثر، وممنوع السب والإساءة والتنمّر، ومن يخالف يُحظر.</p>
    <button class="btn" id="termsOk">أوافق ✅</button></div>`;
  document.body.appendChild(el);
  el.querySelector("#termsOk").addEventListener("click", () => { termsAccept(); el.remove(); });
}

/* ================= تبديل الحسابات ================= */
const accounts = () => { const a = store.get("accounts", []); return Array.isArray(a) ? a : []; };
// كل حساب له جلسة دخول محفوظة لحاله، عشان التبديل يصير بدون كلمة سر
const accAuths = new Map();
function accAuth(uid) {
  if (!accAuths.has(uid)) accAuths.set(uid, getAuth(initializeApp(firebaseConfig, "acc_" + uid)));
  return accAuths.get(uid);
}
function rememberAccount() {
  const u = auth.currentUser; if (!u || !me?.username) return;
  updateCurrentUser(accAuth(u.uid), u).catch(e => console.error(e));
  const google = u.providerData.some(p => p.providerId === "google.com");
  const apple = u.providerData.some(p => p.providerId === "apple.com");
  const list = accounts().filter(a => a.uid !== u.uid);
  list.unshift({ uid: u.uid, username: me.username, email: u.email || "", google, apple, photo: me.photo || "" });
  store.set("accounts", list.slice(0, 6));
}
function openSwitcher() {
  document.getElementById("swSheet")?.remove();
  const list = accounts(), cur = me?.uid;
  const el = document.createElement("div");
  el.id = "swSheet"; el.className = "sheet-bg"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "بدّل الحساب");
  el.innerHTML = `<div class="sheet"><b class="pf-name">🔄 بدّل الحساب</b>
    <div class="list sw-list">${list.map(a => `<div class="sw-acc ${a.uid === cur ? "cur" : ""}">
      <button class="sw-main" data-sw="${esc(a.uid)}" ${a.uid === cur ? "disabled" : ""}>${avatar(a.username, a.photo, 42)}
        <span class="sw-t"><span class="nm" dir="ltr">${at(a.username)}</span><span class="hint" dir="ltr">${esc(a.email || "")}</span></span>
        ${a.uid === cur ? `<span class="tag">الحالي</span>` : ""}</button>
      ${a.uid === cur ? "" : `<button class="inst-x" data-swrm="${esc(a.uid)}" aria-label="شيله من القائمة">×</button>`}
      ${a.google ? "" : `<form class="sw-pw" data-swf="${esc(a.uid)}" hidden><input class="txt" type="password" dir="ltr" autocomplete="current-password" placeholder="كلمة السر" aria-label="كلمة السر"><button class="btn small">ادخل</button></form>`}
    </div>`).join("")}</div>
    <p class="hint" id="swMsg" role="status"></p>
    <button class="btn ghost" id="swAdd">➕ أضف حساب</button>
    <button class="btn ghost" id="swX">إغلاق</button></div>`;
  document.body.appendChild(el);
  const close = () => el.remove(), msg = el.querySelector("#swMsg");
  el.addEventListener("click", e => { if (e.target === el) close(); });
  el.querySelector("#swX").addEventListener("click", close);
  el.querySelector("#swAdd").addEventListener("click", async () => {
    close(); if (roomCode) await leaveRoom(true).catch(() => {});
    ui.emailMode = "login"; await signOut(auth); go("auth");
  });
  el.querySelectorAll("[data-swrm]").forEach(b => b.addEventListener("click", () => {
    signOut(accAuth(b.dataset.swrm)).catch(() => {});
    store.set("accounts", accounts().filter(a => a.uid !== b.dataset.swrm)); close(); openSwitcher();
  }));
  const doSwitch = async (fn) => {
    try { if (roomCode) await leaveRoom(true).catch(() => {}); await fn(); close(); toast("بدّلت الحساب 👌"); }
    catch (e) {
      console.error(e); msg.className = "hint msg-bad";
      msg.textContent = ["auth/wrong-password", "auth/invalid-credential"].includes(e.code) ? "كلمة السر غلط."
        : ["auth/popup-closed-by-user", "auth/cancelled-popup-request"].includes(e.code) ? "" : "ما زبط التبديل، جرّب مرة ثانية.";
    }
  };
  el.querySelectorAll("[data-sw]").forEach(b => b.addEventListener("click", async () => {
    const a = accounts().find(x => x.uid === b.dataset.sw); if (!a) return;
    // أول شي: الجلسة المحفوظة (بدون كلمة سر)
    try {
      const saved = accAuth(a.uid); await saved.authStateReady();
      if (saved.currentUser) return doSwitch(() => updateCurrentUser(auth, saved.currentUser));
    } catch (e) { console.error(e); }
    if (a.google) {
      const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account", ...(a.email ? { login_hint: a.email } : {}) });
      doSwitch(async () => NATIVE_LOGIN() ? signInWithCredential(auth, await nativeCred("google")) : signInWithPopup(auth, p));
    } else if (a.apple) {
      doSwitch(async () => NATIVE_LOGIN() ? signInWithCredential(auth, await nativeCred("apple")) : signInWithPopup(auth, appleProvider()));
    } else {
      const f = el.querySelector(`[data-swf="${CSS.escape(a.uid)}"]`);
      el.querySelectorAll("[data-swf]").forEach(x => x.hidden = x !== f);
      f.hidden = false; f.querySelector("input").focus();
    }
  }));
  el.querySelectorAll("[data-swf]").forEach(f => f.addEventListener("submit", e => {
    e.preventDefault();
    const a = accounts().find(x => x.uid === f.dataset.swf), pw = f.querySelector("input").value;
    if (!a || !pw) return;
    doSwitch(() => signInWithEmailAndPassword(auth, a.email, pw));
  }));
}

function afterLogin() {
  setTimeout(() => iapRetry(), 5000);
  rememberAccount();
  setTimeout(termsSheet, 400);
  setTimeout(refCheck, 2500);
  if (pendingJoin) {
    const c = pendingJoin; pendingJoin = null;
    history.replaceState(null, "", location.pathname);
    joinRoom(c).then(() => { if (!roomCode && !ui.wait && screen === "loading") go("home"); }); // رابط ما نفع (غرفة خلصت…): لا يعلّق على شاشة التحميل
  } else if (pendingOpen) { const o = pendingOpen; pendingOpen = null; go("home"); runOpen(o); }
  else go("home");
}

async function claimUsername(name) {
  await runTransaction(db, async tx => {
    const ref = doc(db, "usernames", name.toLowerCase());
    const s = await tx.get(ref);
    if (s.exists()) {
      // الحساب الرسمي: إيميله الرسمي يقدر يسترجع اليوزر من الحساب القديم
      if (name.toLowerCase() !== OFFICIAL || s.data().uid === me.uid) throw { code: "taken" };
      tx.delete(doc(db, "users", s.data().uid));
    }
    tx.set(ref, { uid: me.uid });
    tx.set(doc(db, "users", me.uid), { username: name, createdAt: serverTimestamp(), lastSeen: serverTimestamp() });
  });
}

/* ================= live data ================= */
function startGlobal() {
  setTimeout(claimStreak, 1500);
  setTimeout(dClaimGuest, 4000);
  setTimeout(wrapCheck, 4000);
  setTimeout(tPrizeCheck, 9000);
  if (pushState() === "granted") setTimeout(() => pushSaveToken(true), 3000);
  if (NPUSH()) setTimeout(nPushAuto, 2500);
  // النبضة: تنكتب بس لو ما فيه كتابة فيها lastSeen آخر ٤ دقايق (خبرة الجولة أو «يلعب الحين»)، فالفرق بين نبضتين ٤–٥ دقايق وأقل من ONLINE_MS
  const ping = force => { if (document.visibilityState === "visible" && (force === true || Date.now() - (ui.seenAt || 0) >= SEEN_GAP)) updateDoc(doc(db, "users", me.uid), presence()).catch(() => {}); };
  ui.seenAt = 0; ping(true);
  presenceTimer = setInterval(ping, 60000);
  document.addEventListener("visibilitychange", onVisible);
  // حسابي الحي: لو جاته هدية أو اشترى أو تغير شي من الإدارة، يتحدث على طول
  sub("me", onSnapshot(doc(db, "users", me.uid), snap => {
    if (!snap.exists() || !me?.uid) return;
    const d = snap.data(), was = JSON.stringify([me.owned, me.vipUntil]);
    Object.assign(me, { comebackAt: d.comebackAt || me.comebackAt || 0, owned: d.owned || [], vipUntil: d.vipUntil || 0, warns: d.warns || 0, mutedUntil: d.mutedUntil || 0, refs: d.refs || 0, xp: Math.max(me.xp || 0, d.xp || 0), frame: d.frame || "", look: d.look || me.look, banner: d.banner || "", mon: d.mon || me.mon || null, monPrev: d.monPrev || me.monPrev || null, comebackAt: d.comebackAt || 0 });
    cbCheck(); giftCheck();
    if (JSON.stringify([me.owned, me.vipUntil]) !== was) refresh();
  }));

  sub("friendships", onSnapshot(query(collection(db, "friendships"), where("members", "array-contains", me.uid)), snap => {
    const ids = new Set();
    snap.forEach(d => { const x = d.data(), m = x.members, o = m[0] === me.uid ? m[1] : m[0]; ids.add(o); fStreak.set(o, { n: x.streak || 0, day: x.sDay || "" }); });
    for (const uid of [...friends.keys()]) if (!ids.has(uid)) { friends.delete(uid); off("f:" + uid); }
    for (const uid of ids) if (!friends.has(uid)) friends.set(uid, { username: "…", lastSeen: null });
    if (!bgPaused) for (const uid of ids) fSub(uid);
    refresh();
  }, err));
  sub("reqIn", onSnapshot(query(collection(db, "friendRequests"), where("to", "==", me.uid)), snap => {
    reqIn = snap.docs.map(d => d.data()); refresh();
  }, err));
  sub("reqOut", onSnapshot(query(collection(db, "friendRequests"), where("from", "==", me.uid)), snap => {
    reqOut = snap.docs.map(d => d.data()); refresh();
  }, err));
  sub("ban", onSnapshot(doc(db, "bans", me.uid), s => {
    const was = banned; banned = s.exists();
    if (banned && !was) { if (roomCode) leaveRoom(true); go("banned"); }
    else if (!banned && was && screen === "banned") go("home");
  }, err));
  sub("inbox", onSnapshot(query(collection(db, "chats"), where("members", "array-contains", me.uid)), snap => {
    inbox = snap.docs.map(d => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.lastAt?.toMillis?.() || 0) - (a.lastAt?.toMillis?.() || 0));
    if (screen === "inbox") render(false); else renderHeader();
  }, err));
  sub("invites", onSnapshot(query(collection(db, "invites"), where("to", "==", me.uid)), snap => {
    invites = snap.docs.map(d => ({ id: d.id, ...d.data() })); renderBanner();
  }, err));
}
// توفير قراءات: حساب كل صديق مستمع حي (كل نبضة أو خبرة أو لعبة = قراءة لكل صديقه فاتح التطبيق)، وكمان قائمة الغرف العامة.
// لو التطبيق بالخلفية أكثر من دقيقة نوقفهم (محد يشوفهم)، ونرجعهم أول ما يرجع، فاللاعب ما يحس بشي.
function fSub(uid) {
  if (subs.has("f:" + uid)) return;
  sub("f:" + uid, onSnapshot(doc(db, "users", uid), s => {
    if (s.exists()) { const d = s.data(); friends.set(uid, { ...d, username: d.username, lastSeen: d.lastSeen, photo: d.photo || "", bio: d.bio || "" }); }
    refresh();
  }));
}
const BG_PAUSE_MS = 60000;
let bgPaused = false, bgTimer = null;
function bgPause() {
  bgTimer = null;
  if (document.visibilityState !== "hidden" || !me?.uid || bgPaused) return;
  bgPaused = true;
  [...subs.keys()].forEach(k => { if (k.startsWith("f:") || k === "pub") off(k); });
}
function bgResume() {
  clearTimeout(bgTimer); bgTimer = null;
  if (!bgPaused) return;
  bgPaused = false;
  if (!me?.uid) return;
  for (const uid of friends.keys()) fSub(uid);
  if (screen === "pub") { watchPub(); pollPub(true); }
}
let lastVisPing = 0;
function onVisible() {
  if (document.visibilityState === "hidden") { clearTimeout(bgTimer); bgTimer = setTimeout(bgPause, BG_PAUSE_MS); }
  else bgResume();
  if (document.visibilityState === "visible" && roomCode && Date.now() - (ui.hiddenAt || Date.now()) > 3000) resyncRoom("visible");
  if (document.visibilityState === "hidden") { ui.hiddenAt = Date.now(); return; }
  if (document.visibilityState !== "visible" || !me?.username || me.guest || Date.now() - Math.max(lastVisPing, ui.seenAt || 0) < 60000) return;
  lastVisPing = Date.now();
  updateDoc(doc(db, "users", me.uid), presence()).catch(() => {});
}
function stopGlobal() {
  offAll(); ui.wait = null; clearInterval(presenceTimer); presenceTimer = null; clearTimeout(bgTimer); bgTimer = null; bgPaused = false;
  document.removeEventListener("visibilitychange", onVisible);
  friends.clear(); reqIn = []; reqOut = []; invites = []; banned = false; inbox = [];
  room = null; roomCode = null; votes = {}; secret = null;
}
function err(e) { console.error(e); }

/* ================= friends ================= */
async function sendRequest(raw) {
  const typed = raw.trim().replace(/^@/, "");
  const key = typed.toLowerCase();
  if (!USER_RE.test(typed)) return toast("اكتب يوزر صحيح");
  if (key === me.username.toLowerCase()) return toast("هذا يوزرك أنت 😄");
  try {
    const s = await getDoc(doc(db, "usernames", key));
    if (!s.exists()) return toast("ما لقينا هذا اليوزر");
    if (!await requestUid(s.data().uid)) return;
    const inp = document.getElementById("addName"); if (inp) inp.value = "";
  } catch (e) { console.error(e); toast("ما قدرنا نرسل الطلب"); }
}
// نرسل الطلب بالحساب نفسه (مو باليوزر) عشان لو غيّر يوزره ما يروح الطلب لغيره. ترجع true لو انرسل (أو انقبل طلبه)
async function requestUid(to) {
  const u = await getDoc(doc(db, "users", to));
  if (!u.exists()) { toast("ما لقينا هذا اليوزر"); return false; }
  const name = u.data().username;
  if (friends.has(to)) { toast("هو صديقك من قبل"); return false; }
  const back = await getDoc(doc(db, "friendRequests", to + "_" + me.uid));
  if (back.exists()) return acceptRequest(to);
  await setDoc(doc(db, "friendRequests", me.uid + "_" + to), { from: me.uid, to, fromName: me.username, toName: name, at: serverTimestamp() });
  toast("انرسل الطلب إلى @" + name); pushNotify(to, "friend");
  return true;
}
/* ================= لعبت معهم: ناس لعبت معهم وما هم أصحابك ================= */
// من me.mon.p و me.monPrev.p (نفس بيانات ملخص الشهر، بدون ضيوف ولا بوتات). اللي أرسلت له أو شلته ما يرجع يطلع بهالجوال
const PAL_MAX = 6;
const palSkip = () => { const a = store.get("palSkip:" + me?.uid, []); return Array.isArray(a) ? a : []; };
const palHide = uid => store.set("palSkip:" + me.uid, [...palSkip().filter(x => x !== uid), uid].slice(-200));
const palOk = uid => uid !== me?.uid && !friends.has(uid) && !blocked.has(uid) && !reqOut.some(r => r.to === uid) && !reqIn.some(r => r.from === uid) && !palSkip().includes(uid);
function palList() {
  const all = {};
  [me?.monPrev, me?.mon].forEach(m => Object.entries(m?.p || {}).forEach(([u, o]) => { all[u] = { u, n: o.n, c: (all[u]?.c || 0) + (o.c || 0) }; }));
  return Object.values(all).filter(x => palOk(x.u)).sort((a, b) => b.c - a.c).slice(0, PAL_MAX);
}
const palRounds = c => c === 1 ? "لعبتوا جولة" : c === 2 ? "لعبتوا جولتين" : `لعبتوا ${ar(c)} ${c < 11 ? "جولات" : "جولة"}`;
const palRow = (x, hide) => { const p = prof(x.u), n = p?.username || x.n;
  return `<div class="li" data-pal="${esc(x.u)}">${avatar(n, p?.photo, 40)}<span class="who-t"><span class="nm" dir="ltr">${at(n)}</span>${x.c ? `<span class="who-bio">${palRounds(x.c)}</span>` : ""}</span>
    <button class="btn small" data-paladd="${esc(x.u)}" aria-label="أضف ${esc(n)}">+ أضف</button>${hide ? `<button class="pal-x" data-palx="${esc(x.u)}" aria-label="شيل ${esc(n)} من القائمة">✕</button>` : ""}</div>`; };
async function palAdd(b) {
  const uid = b.dataset.paladd; if (b.disabled) return; b.disabled = true;
  let ok = false; try { ok = await requestUid(uid); } catch (e) { console.error(e); toast("ما قدرنا نرسل الطلب"); }
  if (!ok) { b.disabled = false; return; }
  palHide(uid); b.textContent = "انرسل ✓"; b.classList.add("ghost"); refresh();
}
// بعد الجولة: بطاقة خفيفة لو لعبت مع ناس مو أصحابك. مرة لكل غرفة، وما تتكرر قبل ٣ ساعات
async function palNudge(tries = 0) {
  const code = roomCode, still = () => room && roomCode === code && screen === "room" && (END_PHASES[room.phase] || room.phase === "lobby");
  if (!still() || me?.guest || Date.now() - store.get("palNudgeAt", 0) < 3 * 3600e3) return;
  if (document.querySelector(".sheet-bg, .wincard-bg, .pub-nudge, #chatPanel")) { if (tries < 8) setTimeout(() => { if (roomCode === code) palNudge(tries + 1); }, 3000); return; }
  const L = (room.roundPlayers || []).filter(u => room.players?.[u] && !room.players[u].g && !room.players[u].bot && palOk(u)).map(u => ({ u, n: pname(u), c: (me.mon?.p?.[u]?.c || 0) })).slice(0, PAL_MAX);
  if (!L.length) return;
  store.set("palNudgeAt", Date.now());
  const el = document.createElement("div");
  el.id = "palNudge"; el.className = "pub-nudge"; el.setAttribute("role", "status");
  el.innerHTML = `<span class="pn-ic" aria-hidden="true">🤝</span><span class="pn-t"><b>عجبك اللعب معهم؟</b><small>${L.length === 1 ? `أضف ${at(L[0].n)} وتلاقيه المرة الجاية` : "أضفهم وتلاقيهم المرة الجاية"}</small></span><button class="btn small" data-pn="go">أضف</button><button class="pn-x" data-pn="x" aria-label="إغلاق">✕</button>`;
  document.body.appendChild(el);
  const t = setTimeout(() => el.remove(), 15000), w = setInterval(() => { if (!el.isConnected) clearInterval(w); else if (!still()) { clearTimeout(t); el.remove(); } }, 500);
  el.addEventListener("click", e => { const b = e.target.closest("[data-pn]"); if (!b) return; clearTimeout(t); el.remove(); if (b.dataset.pn !== "go") return;
    const s = sheet(`<b class="pf-name">لعبت معهم 🤝</b><p class="hint">أرسل طلب، وإذا قبل تشوفه أونلاين وتعزمه بضغطة.</p><div class="list pal-list">${L.map(x => palRow(x)).join("")}</div><button class="btn ghost" data-close>تم</button>`);
    s.querySelectorAll("[data-paladd]").forEach(x => x.addEventListener("click", () => palAdd(x))); });
}
async function acceptRequest(from) {
  const members = [from, me.uid].sort();
  const b = writeBatch(db);
  b.set(doc(db, "friendships", members.join("_")), { members, at: serverTimestamp() });
  b.delete(doc(db, "friendRequests", from + "_" + me.uid));
  try { await b.commit(); toast("صرتوا أصدقاء"); return true; } catch (e) { console.error(e); toast("ما زبط القبول"); return false; }
}
async function sendInvite(uid) {
  if (!roomCode) return;
  try {
    await setDoc(doc(db, "invites", me.uid + "_" + uid), { from: me.uid, fromName: me.username, to: uid, code: roomCode, at: serverTimestamp() });
    toast("انرسلت الدعوة"); pushNotify(uid, "invite");
  } catch (e) { console.error(e); toast("ما قدرنا نرسل الدعوة"); }
}

/* ================= rooms ================= */
const roomRef = () => doc(db, "rooms", roomCode);
const isHost = () => room?.host === me?.uid;
const order = () => Object.entries(room?.players || {}).sort((a, b) => a[1].at - b[1].at).map(([u]) => u);
const pname = u => room?.players?.[u]?.name || room?.names?.[u] || "—";
const atL = u => `<span dir="ltr">${at(pname(u))}</span>`;
const roundPlayers = () => (room?.roundPlayers || order()).filter(u => room.players[u]);

async function createRoom(game = "imp", cat = "عشوائي") {
  const pub = !!ui.makePublic; ui.makePublic = false; // نصفّرها أول شي: لو فشلت الغرفة العامة ما تطلع الغرفة الخاصة اللي بعدها عامة
  try {
    let code;
    for (let i = 0; i < 6; i++) {
      code = Array.from({ length: 5 }, () => pick(CODE_CHARS)).join("");
      if (!(await getDoc(doc(db, "rooms", code))).exists()) break;
    }
    await setDoc(doc(db, "rooms", code), {
      host: me.uid, createdAt: serverTimestamp(), phase: "lobby", game: GAMES[game] ? game : "imp", cat: WORDS[cat] ? cat : "عشوائي", imps: 1,
      round: 0, players: { [me.uid]: { name: me.username, at: Date.now() } }, scores: {},
      public: pub, listed: pub, ping: Date.now(), hostName: me.username
    });
    enterRoom(code);
  } catch (e) { console.error(e); toast("ما قدرنا نسوي الغرفة"); }
}
// يطلّع كود الغرفة حتى لو لصقوا الرابط كامل أو رسالة الواتساب
function roomCodeFrom(raw) {
  const s = String(raw || "").trim();
  const m = s.match(/[?&]r=([A-Za-z0-9]{5})/); if (m) return m[1].toUpperCase();
  const t = s.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (t.length <= 5) return t;
  const w = (s.match(/(?:^|[^A-Za-z0-9])([A-Za-z0-9]{5})(?![A-Za-z0-9])/g) || []).map(x => x.replace(/[^A-Za-z0-9]/g, "").toUpperCase()).filter(x => !/^(HTTPS|RAWQ|GITHUB)$/.test(x));
  return w.pop() || t.slice(0, 5);
}
function codeInput(el) {
  if (!el) return;
  const fix = () => { const v = roomCodeFrom(el.value); if (v !== el.value) el.value = v; };
  el.addEventListener("input", fix); el.addEventListener("paste", () => setTimeout(fix, 0));
}
async function joinRoom(raw, o = {}) {
  const code = roomCodeFrom(raw);
  if (!/^[A-Z0-9]{5}$/.test(code)) return toast("الكود ٥ خانات");
  if (code === roomCode) return go("room");
  try {
    const s = await getDoc(doc(db, "rooms", code));
    if (!s.exists()) return toast("ما لقينا غرفة بهذا الكود");
    const r = s.data();
    if (!r.players[me.uid]) { // نتأكد إنه يقدر يدخل قبل ما نطلّعه من غرفته
      if (r.kicked?.[me.uid]) return toast("المضيف طردك من هالغرفة 🚫");
      const full = Object.keys(r.players).length >= maxPlayers(r.game);
      if (r.phase !== "lobby" || full) {
        if (!roomCode && !o.noWait) return waitStart(code, r);
        return toast(r.phase !== "lobby" ? "اللعبة بدأت، انتظروا الجولة الجاية" : "الغرفة مليانة");
      }
    }
    if (roomCode) await leaveRoom(true);
    if (!r.players[me.uid]) {
      await updateDoc(doc(db, "rooms", code), { [`players.${me.uid}`]: { name: me.username, at: Date.now(), ...(me.guest ? { g: true } : {}) } });
    }
    enterRoom(code);
  } catch (e) { console.error(e); toast("ما قدرنا ندخل الغرفة"); }
}
/* ---- شاشة الانتظار: جاك رابط غرفة والجولة شغّالة (أو الغرفة مليانة) → ندخلك لحالنا أول ما يصير مكان ---- */
// بشاشة النتيجة ندخله على طول (كل جولة جديدة تاخذ اللاعبين من جديد)، إلا ألعاب العدد الثابت: اللاعب الزايد يخرّب عليهم «لعبة جديدة»
const WAIT_FIXED = ["bal", "jak", "dom"];
const waitKey = r => r.round + ":" + r.phase;
const waitCan = r => r.phase === "lobby" || !!END_PHASES[r.phase] && !WAIT_FIXED.includes(END_PHASES[r.phase]);
function waitStart(code, r) {
  ui.wait = { code, r, busy: false, no: "" };
  go("wait");
  sub("wait", onSnapshot(doc(db, "rooms", code), s => {
    if (s.metadata.fromCache || ui.wait?.code !== code) return;
    if (!s.exists()) return waitEnd("خلصت الغرفة، المضيف طلع منها");
    ui.wait.r = s.data(); waitTry();
  }, e => { console.error(e); if (ui.wait?.code === code) waitEnd("انقطع الاتصال بالغرفة"); }));
}
function waitStop() { off("wait"); clearTimeout(ui.wait?.t); ui.wait = null; }
function waitEnd(msg) {
  waitStop(); if (msg) toast(msg);
  if (me?.guest) { me = null; go("gjoin"); } else go("home");
}
async function waitTry() {
  const w = ui.wait; if (!w || w.busy) return;
  const r = w.r, k = waitKey(r);
  if (r.kicked?.[me.uid]) return waitEnd("المضيف طردك من هالغرفة 🚫");
  if (!r.players?.[me.uid] && (!waitCan(r) || w.no === k || Object.keys(r.players || {}).length >= maxPlayers(r.game))) { if (screen === "wait") render(false); return; }
  w.busy = true;
  try {
    const ref = doc(db, "rooms", w.code);
    const got = await runTransaction(db, async tx => { // عشان ما ندخل بنفس اللحظة اللي يبدأ فيها المضيف جولة
      const s = await tx.get(ref), d = s.exists() ? s.data() : null;
      if (!d || ui.wait !== w) return null;
      if (d.players?.[me.uid]) return d;
      if (d.kicked?.[me.uid] || !waitCan(d) || Object.keys(d.players || {}).length >= maxPlayers(d.game)) return null;
      tx.update(ref, { [`players.${me.uid}`]: { name: me.username, at: Date.now(), ...(me.guest ? { g: true } : {}) } });
      return d;
    });
    if (got && ui.wait === w) {
      ui.lateKey = w.code + ":" + waitKey(got); // جولة ما لعبها: ما تنحسب بملخصه ولا تطلع له بطاقة الفوز
      sfx("win"); toast(got.phase === "lobby" ? "دخلت الغرفة 🎉" : "دخلت الغرفة 🎉 الجولة الجاية معك");
      return enterRoom(w.code);
    }
  } catch (e) {
    console.warn("wait", e);
    if (w.r.phase !== "lobby") w.no = k; // ما انقبل بشاشة النتيجة: ننتظر اللوبي
    else if (ui.wait === w) w.t = setTimeout(waitTry, 4000);
  }
  w.busy = false;
  if (ui.wait === w && waitKey(w.r) !== k) waitTry(); else if (screen === "wait") render(false);
}
function viewWait() {
  const w = ui.wait; if (!w) return go(me?.guest ? "gjoin" : "home");
  const r = w.r, ps = Object.entries(r.players || {}).sort((a, b) => a[1].at - b[1].at), icon = ICONS[CATALOG.find(c => c.id === r.game)?.icon || "imp"];
  const full = ps.length >= maxPlayers(r.game), end = !!END_PHASES[r.phase], host = r.players?.[r.host]?.name || "";
  V.innerHTML = `<section class="wt">
    <div class="hero"><span class="wt-ic" aria-hidden="true">${icon}</span>
      <h2>${full ? "الغرفة مليانة 😅" : end ? "خلصت الجولة 🎉" : "ربعك يلعبون الحين 🎮"}</h2>
      <p class="lead">${full ? "أول ما يطلع واحد منهم ندخلك على طول." : end ? `${host ? `قل لـ <b dir="auto">${esc(host)}</b>` : "قل للمضيف"} يضغط «رجوع للغرفة» وتدخل معهم على طول.` : "خلّك هنا، أول ما يخلصون ندخلك لحالنا."}</p></div>
    <div class="wt-room" role="status"><div class="wt-top"><b>${GAMES[r.game] || ""}</b><span class="wt-live">${full ? `${ar(ps.length)} من ${ar(maxPlayers(r.game))}` : "ننتظر الجولة الجاية"}</span></div>
      <div class="wt-ps">${ps.map(([u, p]) => `<span class="wt-p">${avatar(p.name, "", 40)}<span dir="auto">${at(p.name)}</span></span>`).join("")}</div></div>
    <div class="foot"><button class="btn ghost" id="wtOut">ما أبي أنتظر</button></div></section>`;
  on("wtOut", "click", () => waitEnd());
}
// يعيد ربط الغرفة من السيرفر (لما الجوال يرجع من الخلفية أو الدور يعلّق)
async function resyncRoom(why = "") {
  if (!roomCode || ui.resyncing) return; ui.resyncing = true;
  try {
    const s = await getDocFromServer(doc(db, "rooms", roomCode));
    if (s.exists() && roomCode) {
      const fresh = s.data();
      if (!room || ((fresh.uno?.v || 0) >= (room.uno?.v || 0) && (fresh.jak?.v || 0) >= (room.jak?.v || 0) && (fresh.bal?.v || 0) >= (room.bal?.v || 0) && (fresh.dom?.v || 0) >= (room.dom?.v || 0)) || fresh.round !== room.round || fresh.phase !== room.phase) room = fresh;
      ["room", "secret", "votes", "rchat", "rx", "umoves", "hdone", "dguess", "dcanvas", "priv"].forEach(k => off(k));
      if (isHost() && room.phase === "uno") { UNO.st = null; UNO.busy = false; UNO.queue = []; ui.unoKickV = null; }
      if (isHost() && room.phase === "jak") { JAK.st = null; JAK.busy = false; JAK.queue = []; ui.jKickV = null; }
      if (isHost() && room.phase === "dom") { DOM.st = null; DOM.busy = false; DOM.queue = []; ui.dKickV = null; }
      if (isHost() && room.phase === "bal") { BAL.st = null; BAL.busy = false; BAL.queue = []; ui.bKickV = null; }
      enterRoom(roomCode, true);
      if (screen === "room") render(false);
    }
  } catch (e) { console.warn("resync", why, e); }
  setTimeout(() => ui.resyncing = false, 3000);
}
function enterRoom(code, keep = false) {
  roomCode = code; if (!keep) { room = null; votes = {}; secret = null; ui.shownRound = 0;
    // كل غرفة جديدة تبدأ نظيفة: الجولات ترجع من ١، فما نخلي شي محفوظ من غرفة قبل
    ["hAns", "hDoneRound", "hStop", "hDoneCount", "wDraft", "wSent", "tDraft", "tSent", "tAdv", "unoTrail", "unoSeen", "bSeen", "dSeen", "unoWait", "bWait", "jWait", "dWait", "unoKickV", "bKickV", "jKickV", "dKickV", "unoStallV", "bStallV", "jStallV", "dStallV", "sawaArm", "bDealK", "jk", "jPrev", "jShuf", "jDeal", "jAnim", "jSeen", "dReplayed", "peek", "dGuessState", "tIdea"].forEach(k => ui[k] = null);
    // هذي تنعرف برقم الجولة بس: لو ما انمسحت، الجولة اللي لها نفس الرقم في الغرفة الجديدة تعلّق لما يخلص وقتها
    Object.assign(DRAWS, { word: null, wRound: 0, ending: 0, seen: {}, queue: [] }); Object.assign(KAL, { word: null, wIdx: -1, seen: {}, adv: 0 }); Object.assign(WHOS, { authors: null, round: 0 }); }
  sub("room", onSnapshot(doc(db, "rooms", code), { includeMetadataChanges: true }, s => {
    if (s.metadata.fromCache) return; // الغرفة لازم تكون من السيرفر دايماً
    if (!s.exists()) { exitRoomLocal("انتهت الغرفة"); return; }
    const prevPhase = room?.phase; room = s.data();
    if (prevPhase === "lobby" && room.phase !== "lobby" && room.players?.[me.uid]) bumpStreaks();
    if (room.players?.[me.uid]) setPlaying();
    if (!room.players?.[me.uid]) { exitRoomLocal(room.kicked?.[me.uid] ? "المضيف طردك من الغرفة 🚫" : "طلعت من الغرفة"); return; }
    if (!subs.has("secret")) sub("secret", onSnapshot(doc(db, "rooms", code, "secrets", me.uid), d => { secret = d.exists() ? d.data() : null; if (screen === "room") render(false); }, err));
    if (!subs.has("votes")) sub("votes", onSnapshot(collection(db, "rooms", code, "votes"), q => {
      votes = {}; q.forEach(d => votes[d.id] = d.data()); if (screen === "room") render(false);
    }, err));
    if (!subs.has("rchat")) sub("rchat", onSnapshot(query(collection(db, "rooms", code, "chat"), orderBy("at", "desc"), limit(60)), q => {
      roomChat = q.docs.map(d => ({ id: d.id, ...d.data() })).reverse();
      updateRoomChat();
    }, err));
    if (!subs.has("rx")) { let first = true; const seen = {}; sub("rx", onSnapshot(collection(db, "rooms", code, "rx"), q => {
      q.forEach(d => { const x = d.data(), was = seen[d.id]; seen[d.id] = x.n;
        if (first || was === x.n || d.id === me.uid || isBlocked(d.id) || !RX.includes(x.e)) return; floatRx(x.e, room?.players?.[d.id]?.name); });
      first = false;
    }, () => {})); }
    if (room.phase === "hq" && !subs.has("hdone")) watchHhnjDone();
    if (screen === "room") render(false); else renderHeader();
    impGone();
  }, e => { console.error(e); exitRoomLocal("انقطع الاتصال بالغرفة"); }));
  clearInterval(ui.pingTimer);
  ui.pingTimer = setInterval(pingTick, 15000);
  go("room");
}
function exitRoomLocal(msg) {
  clearInterval(ui.pingTimer); ui.pingTimer = null;
  off("room"); off("secret"); off("votes"); off("rchat"); off("rx"); off("hdone"); off("umoves"); off("priv"); off("dguess"); off("dcanvas"); off("kmoves"); DRAWS.strokes = []; DRAWS.sRound = 0; UNO.st = null; UNO.processed = {}; JAK.st = null; JAK.processed = {}; DOM.st = null; DOM.processed = {}; clearInterval(ui.hTimer); ui.hTimer = null;
  roomChat = []; closeChatPanel(); ui.chatSeen = 0; clearPlaying(); document.getElementById("rxBar")?.remove();
  room = null; roomCode = null; votes = {}; secret = null;
  if (msg) toast(msg);
  if (screen === "room") go("home"); else renderHeader();
}
async function leaveRoom(silent) {
  if (!roomCode) return;
  const code = roomCode, host = isHost();
  const sum = !silent && ui.sess?.room === code && ui.sess.rounds.size >= 2 ? sessionData() : null;
  if (sum) setTimeout(() => openSummary(sum), 350);
  if (me?.guest && !silent) setTimeout(guestPromo, 900);
  exitRoomLocal(silent ? null : "طلعت من الغرفة");
  try {
    if (host) await deleteDoc(doc(db, "rooms", code));
    else await updateDoc(doc(db, "rooms", code), { [`players.${me.uid}`]: deleteField() });
  } catch (e) { console.error(e); }
}
// نبضة الغرفة العامة (ping): الغرف العامة تنعرف حية منها. كل كتابة = قراءة لكل لاعب ولكل اللي يتفرجون على الغرف العامة،
// فتركب مع كتابات المضيف (setRoom ونبض البلوت/الجكارو/الضومنة)، وما تنكتب لحالها إلا لو آخر ping قبل أكثر من PING_GAP.
// لو كتابة المضيف مع ping انرفضت، تنكتب بدونه (والنبضة تنكتب لحالها بعدين).
const PING_GAP = 60000; // أقصى فرق ~٧٥ ثانية (فحص كل ١٥)، أقل من PUB_ALIVE ودقيقتين «يلعبون الحين»
const pingDue = () => { const p = room?.ping || 0, now = Date.now(); return now - p > PING_GAP || p > now + PING_GAP; };
const withPing = data => (roomCode && room?.public && isHost() && !("ping" in data) ? { ...data, ping: Date.now() } : null);
const roomUpd = data => { const d2 = withPing(data); return d2 ? updateDoc(roomRef(), d2).catch(e => { console.warn("ping+", e); return updateDoc(roomRef(), data); }) : updateDoc(roomRef(), data); };
function pingTick() {
  if (!roomCode || !room?.public || !isHost() || !pingDue()) return;
  const data = { ping: Date.now() }, g = ["bal", "jak", "dom"].includes(room.phase) && room[room.phase];
  if (g && g.winner == null) { data.hb = serverTimestamp(); ui.hbAt = Date.now(); } // نبض المضيف معها بنفس الكتابة
  updateDoc(roomRef(), data).catch(() => { if (data.hb) updateDoc(roomRef(), { ping: data.ping }).catch(() => {}); });
}
const setRoom = data => roomUpd(data).catch(e => { console.error(e); toast("ما زبط، جرّب مرة ثانية"); });

// ---- الدخيل أونلاين (المضيف) ----
async function startImp() {
  const ps = order();
  if (ps.length < 3) return toast("تحتاجون ٣ لاعبين على الأقل");
  const cat = myOn(room.cat, room.public) ? MYCAT : room.cat === "عشوائي" || !WORDS[room.cat] ? pick(Object.keys(WORDS)) : room.cat;
  const hid = hidOn();
  let word, word2;
  if (hid) [word, word2] = hidPair(cat);
  else { word = fresh("imp:" + cat, avoidRecentW(cat === MYCAT ? myWords() : WORDS[cat])); markRecentW(word); }
  const n = ps.length >= 7 && room.imps === 2 ? 2 : 1;
  const imps = shuffle(ps).slice(0, n);
  const round = (room.round || 0) + 1;
  const names = {}; ps.forEach(u => names[u] = pname(u));
  const b = writeBatch(db);
  ps.forEach(u => b.set(doc(db, "rooms", roomCode, "secrets", u),
    hid ? { round, role: "word", cat, word: imps.includes(u) ? word2 : word, hid: true } : imps.includes(u) ? { round, role: "imp", cat } : { round, role: "word", cat, word }));
  b.set(doc(db, "rooms", roomCode, "hidden", "answer"), { round, imps, word, cat, ...(hid ? { word2 } : {}) });
  b.update(roomRef(), { game: "imp", phase: "reveal", round, starter: pick(ps), roundPlayers: ps, names, result: null });
  try { await b.commit(); } catch (e) { console.error(e); toast("ما قدرنا نبدأ الجولة"); }
}
// زر الكشف ينضغط مرة وحدة بس (الضغطة الثانية كانت تحسب النقاط مرتين)
function doOnce(k) { k = roomCode + ":" + room?.round + ":" + k; if (ui.once === k) return false; ui.once = k; return true; }
async function revealImp() {
  if (room.phase !== "vote" || !doOnce("imp")) return;
  try {
    const ans = (await getDoc(doc(db, "rooms", roomCode, "hidden", "answer"))).data();
    const tally = {};
    const ps = roundPlayers();
    Object.entries(votes).forEach(([voter, v]) => {
      if (v.round === room.round && ps.includes(voter) && ps.includes(v.target)) tally[v.target] = (tally[v.target] || 0) + 1;
    });
    const max = Math.max(0, ...Object.values(tally));
    const tops = Object.keys(tally).filter(u => tally[u] === max);
    const caught = max > 0 && tops.length === 1 && ans.imps.includes(tops[0]);
    const scores = { ...(room.scores || {}) };
    if (caught) ps.filter(u => !ans.imps.includes(u)).forEach(u => scores[u] = (scores[u] || 0) + 1);
    else ans.imps.forEach(u => scores[u] = (scores[u] || 0) + 2);
    await setRoom({ phase: "result", result: { imps: ans.imps, word: ans.word, cat: ans.cat, ...(ans.word2 ? { word2: ans.word2 } : {}), tally, caught, guessed: false }, scores });
  } catch (e) { console.error(e); ui.once = null; toast("ما قدرنا نكشف النتيجة"); }
}
// الدخيل طلع من الغرفة بنص الجولة (ولا بقى دخيل غيره): الجولة تنتهي لحالها وما تنحسب، بدل ما يدوّرون واحد مو موجود
const impVoid = () => room?.phase === "result" && !room.result?.imps?.length;
async function impGone() {
  if (!isHost() || room?.game !== "imp" || !["reveal", "discuss", "vote"].includes(room.phase)) return;
  const n = (room.roundPlayers || []).filter(u => !room.players?.[u]).length, rd = room.round, k = roomCode + ":" + rd + ":" + n;
  if (!n || ui.impGone === k) return; ui.impGone = k;
  try {
    const ans = (await getDoc(doc(db, "rooms", roomCode, "hidden", "answer"))).data();
    if (!ans || ans.round !== rd || room?.round !== rd || !["reveal", "discuss", "vote"].includes(room.phase) || ans.imps.some(u => room.players?.[u]) || !doOnce("imp")) return;
    await updateDoc(roomRef(), { phase: "result", result: { imps: [], word: ans.word, cat: ans.cat, ...(ans.word2 ? { word2: ans.word2 } : {}), tally: {}, caught: false, guessed: false, wordShown: true } });
  } catch (e) { console.warn("impGone", e); ui.impGone = ui.once = null; }
}
// اللي دوره بعد last: لو طلع صاحب الدور أو واحد قبله ما ينتخطى أحد، واللي دخل جديد دوره آخر اللفة
function turnAfter(last, t, ps) {
  const l = [...new Set([...(room.roundPlayers || []), ...ps])], i = l.indexOf(last);
  if (i < 0) return ((t ?? -1) + 1) % ps.length;
  for (let j = 1; j <= l.length; j++) { const k = ps.indexOf(l[(i + j) % l.length]); if (k >= 0) return k; }
  return 0;
}
async function impGuessed() {
  if (room.result?.guessed || !doOnce("impg")) return;
  const scores = { ...(room.scores || {}) };
  room.result.imps.forEach(u => scores[u] = (scores[u] || 0) + 1);
  await setRoom({ scores, "result.guessed": true, "result.wordShown": true });
}
// «أدهى دخيل» و«أقوى محقق» أونلاين: كل جوال يحفظ الجولات اللي شافها في هالغرفة (imO)، وما ينكتب شي بالسيرفر.
// r رقم الجولة، im الدخلاء، c انمسك، v مين صوّت على مين، nm الأسماء وقتها (لو طلعوا)، n رقم الجولة من أول السهرة
const imoAll = () => { const t = store.get("imO", null); return Array.isArray(t?.l) && t.room === roomCode && Date.now() - t.at < LT_MS ? t.l : []; };
function imoKeep() {
  const l = imoAll(), r = room.result, ps = roundPlayers(), im = (r?.imps || []).filter(u => ps.includes(u)); if (!im.length) return l; // اللي طلع بنص الجولة ما ينحسب له «نجا»
  const v = {}; Object.entries(votes).forEach(([u, x]) => { if (x.round === room.round && ps.includes(u) && ps.includes(x.target)) v[u] = x.target; });
  const o = l.find(x => x.r === room.round);
  if (o) { if (Object.keys(v).length <= Object.keys(o.v).length) return l; o.v = v; } // الأصوات ممكن توصل بعد النتيجة (لو انعاد فتح الصفحة)
  else l.push({ r: room.round, im, c: !!r.caught, v, nm: Object.fromEntries(ps.map(u => [u, pname(u)])), n: (l.at(-1)?.n || 0) + 1 });
  const k = l.slice(-60); store.set("imO", { room: roomCode, at: Date.now(), l: k }); return k;
}
// t كم مرة كان الدخيل، e كم مرة نجا، s كم مرة صوّت وهو مو الدخيل، h كم مرة صوّت على الدخيل، w أصوات جته وهو بريء
function imoRows(l) {
  const p = {};
  l.forEach(x => {
    const at = u => { const o = p[u] = p[u] || { i: u, t: 0, e: 0, s: 0, h: 0, w: 0 }; o.nm = room.players?.[u] ? pname(u) : x.nm[u] || pname(u); return o; };
    Object.keys(x.nm).forEach(at);
    x.im.forEach(u => { const o = at(u); o.t++; if (!x.c) o.e++; });
    Object.entries(x.v).forEach(([u, t]) => { const bad = x.im.includes(t); if (!bad) at(t).w++; if (x.im.includes(u)) return; const o = at(u); o.s++; if (bad) o.h++; });
  });
  return Object.values(p).sort((a, b) => b.e - a.e || b.h - a.h);
}
// لو تساووا فاللي احتاج فرص أقل، واللي بعدها يتشاركون
function imoTop(rows) {
  const best = (k, of) => { const m = Math.max(0, ...rows.map(x => x[k])), a = m ? rows.filter(x => x[k] === m) : [], n = of ? Math.min(...a.map(x => x[of])) : 0; return { m, n, a: of ? a.filter(x => x[of] === n) : a }; };
  return { sly: best("e", "t"), det: best("h", "s"), inn: best("w") };
}
const imoV = n => n === 2 ? "صوتين" : n <= 10 ? ar(n) + " أصوات" : ar(n) + " صوت";
const imoLine = x => [x.t ? `كان الدخيل ${ar(x.t)} ونجا ${ar(x.e)}` : "", x.s ? `صاد ${ar(x.h)} من ${ar(x.s)}` : ""].filter(Boolean).join("، ") || "ما صوّت";
const imoNames = (a, f) => a.length > 3 ? `${ar(a.length)} لاعبين` : lAnd(a.map(f));
function imoShareText(rows) {
  const k = imoTop(rows), nm = x => x.nm, url = appLink() + "?go=local" + (refOk() ? "&ref=" + encodeURIComponent(me.username.toLowerCase()) : "");
  return `🕵️ سهرة الدخيل في روق\n\n${k.sly.m ? `😈 أدهى دخيل: *${imoNames(k.sly.a, nm)}*\n     نجا ${ar(k.sly.m)} من ${ar(k.sly.n)}\n` : ""}${k.det.m ? `🕵️ أقوى محقق: *${imoNames(k.det.a, nm)}*\n     صاد الدخيل ${ar(k.det.m)} من ${ar(k.det.n)}\n` : ""}${k.inn.m > 1 ? `😅 المظلوم: *${imoNames(k.inn.a, nm)}*\n     جاه ${imoV(k.inn.m)} وهو بريء\n` : ""}\n${rows.map(x => `▫️ ${x.nm}: ${imoLine(x)}`).join("\n")}\n\nمين الدخيل في شلتكم؟ 😏 العبوها بجوال واحد وبدون حساب:\n${url}`;
}
function imoHtml(rows) {
  const k = imoTop(rows), nm = x => `<span dir="ltr">${at(x.nm)}</span>`, each = a => a.length > 1 ? " (لكل واحد)" : "";
  return `<div class="card imposter pop ls-win"><span class="eyebrow">أدهى دخيل 😈</span><span class="mid">${k.sly.m ? imoNames(k.sly.a, nm) : "ولا دخيل نجا منكم 😂"}</span>${k.sly.m ? `<span class="hint">نجا ${ar(k.sly.m)} من ${ar(k.sly.n)}${each(k.sly.a)}</span>` : ""}</div>
    <div class="card safe pop ls-win"><span class="eyebrow">أقوى محقق 🕵️</span><span class="mid">${k.det.m ? imoNames(k.det.a, nm) : "محد صاد الدخيل 😅"}</span>${k.det.m ? `<span class="hint">صاد الدخيل ${ar(k.det.m)} من ${ar(k.det.n)}${each(k.det.a)}</span>` : ""}</div>
    ${k.inn.m > 1 ? `<p class="hint center">المظلوم 😅 ${imoNames(k.inn.a, nm)}: ${imoV(k.inn.m)} وهو بريء${each(k.inn.a)}</p>` : ""}
    <div class="lt-list">${rows.map(x => `<div class="lt-p"><b>${nm(x)}<small>${imoLine(x)}</small></b></div>`).join("")}</div>
    ${room.public ? "" : `<button class="lob-wa d-wa ls-wa" id="imWa"><i>${ICO_WA}</i><span><b>أرسل النتيجة بالواتساب</b><small>${refOk() ? "لقروب الشلة · وكل واحد جديد = VIP أسبوع لك 👑" : "لقروب الشلة، والرابط يفتح اللعب على طول"}</small></span></button>`}`;
}
// ---- قضية أونلاين (المضيف) ----
const qCase = id => QCASES.find(c => c.id === id) || QCASES[0];
const qFill = (tpl, t) => tpl.replace(/\{(\d)\}/g, (_, i) => t[+i]);
const qVals = (c, ch) => [c.areas?.[ch?.t?.[0]] || "", ch?.t?.[0] || "", ch?.t?.[2] || ""];
async function startQad() {
  const ps = order();
  if (ps.length < 4) return toast("تحتاجون ٤ لاعبين على الأقل");
  if (ps.length > 8) return toast("قضية تنلعب لين ٨ لاعبين بس");
  const c = qCase(fresh("qad", QCASES.map(x => x.id)));
  const idx = shuffle(c.chars.map((_, i) => i)).slice(0, ps.length);
  const killer = pick(ps);
  const qChars = {}; ps.forEach((u, i) => qChars[u] = idx[i]);
  const kt = qVals(c, c.chars[qChars[killer]]);
  const round = (room.round || 0) + 1;
  const names = {}; ps.forEach(u => names[u] = pname(u));
  const b = writeBatch(db);
  ps.forEach(u => b.set(doc(db, "rooms", roomCode, "secrets", u), { round, role: u === killer ? "bad" : "good", qc: c.id, ch: qChars[u] }));
  b.set(doc(db, "rooms", roomCode, "hidden", "answer"), { round, killer });
  b.update(roomRef(), { game: "qad", phase: "qstory", round, roundPlayers: ps, names, qc: c.id, qChars, qClues: c.clues.map(t => qFill(t, kt)), qVals: kt, qClue: 0, qAt: 0, result: null });
  try { await b.commit(); } catch (e) { console.error(e); toast("ما قدرنا نبدأ القضية"); }
}
async function revealQad() {
  if (room.phase !== "qvote" || !doOnce("qad")) return;
  try {
    const ans = (await getDoc(doc(db, "rooms", roomCode, "hidden", "answer"))).data();
    const ps = roundPlayers(), tally = {};
    Object.entries(votes).forEach(([voter, v]) => { if (v.round === room.round && ps.includes(voter) && ps.includes(v.target)) tally[v.target] = (tally[v.target] || 0) + 1; });
    const max = Math.max(0, ...Object.values(tally));
    const tops = Object.keys(tally).filter(u => tally[u] === max);
    const caught = max > 0 && tops.length === 1 && tops[0] === ans.killer;
    const scores = { ...(room.scores || {}) };
    if (caught) ps.filter(u => u !== ans.killer).forEach(u => scores[u] = (scores[u] || 0) + 1);
    else scores[ans.killer] = (scores[ans.killer] || 0) + 3;
    const c = qCase(room.qc);
    await setRoom({ phase: "qres", result: { killer: ans.killer, tally, caught, title: c.title, bad: c.bad }, scores });
  } catch (e) { console.error(e); ui.once = null; toast("ما قدرنا نكشف النتيجة"); }
}
// ---- مين أكثر واحد أونلاين (المضيف) ----
async function startMost() {
  const ps = order();
  if (ps.length < 2) return toast("تحتاجون لاعبين على الأقل");
  const names = {}; ps.forEach(u => names[u] = pname(u));
  await setRoom({ game: "most", phase: "mq", round: (room.round || 0) + 1, prompt: fresh("most", MOST), roundPlayers: ps, names, result: null });
}
async function revealMost() {
  const tally = {}; const ps = roundPlayers();
  Object.entries(votes).forEach(([voter, v]) => {
    if (v.round === room.round && ps.includes(voter) && ps.includes(v.target)) tally[v.target] = (tally[v.target] || 0) + 1;
  });
  await setRoom({ phase: "mresult", result: { tally } });
}
// ألقاب الشلة أونلاين: كل جوال يحفظ مين أخذ كل سؤال شافه في هالغرفة (moO)، وما ينكتب شي بالسيرفر.
// r رقم الجولة، q السؤال، u اللي أخذوها (لو تعادلوا كلهم)، nm أسماؤهم وقتها (لو طلعوا)، n رقم السؤال من أول السهرة
const moAll = () => { const t = store.get("moO", null); return Array.isArray(t?.l) && t.room === roomCode && Date.now() - t.at < LT_MS ? t.l : []; };
function moKeep(tops) {
  const l = moAll(); if (!room.prompt || l.some(x => x.r === room.round)) return l;
  l.push({ r: room.round, q: room.prompt, u: tops, nm: tops.map(pname), n: (l.at(-1)?.n || 0) + 1 });
  const k = l.slice(-80); store.set("moO", { room: roomCode, at: Date.now(), l: k }); return k;
}
function moRows(l) {
  const p = {}; l.forEach(x => x.u.forEach((u, j) => { const o = p[u] = p[u] || { i: u, q: [] }; o.q.push(x.q); o.nm = room.players?.[u] ? pname(u) : x.nm[j]; }));
  return Object.values(p).sort((a, b) => b.q.length - a.q.length);
}
function moHtml(rows) {
  const top = rows[0].q.length, win = rows.filter(r => r.q.length === top), nm = r => `<span dir="ltr">${at(r.nm)}</span>`;
  return `<div class="card word pop ls-win"><span class="eyebrow">أكثر واحد أخذ ألقاب 👑</span><span class="mid">${win.length > 3 ? `${ar(win.length)} لاعبين` : lAnd(win.map(nm))}</span><span class="hint">${ltN(top)}${win.length > 1 ? " لكل واحد" : ""}</span></div>
    <div class="lt-list">${rows.map(r => `<div class="lt-p"><b>${nm(r)}<small>${ltN(r.q.length)}</small></b><ul>${r.q.map(q => `<li>${esc(q)}</li>`).join("")}</ul></div>`).join("")}</div>
    ${room.public ? "" : `<button class="lob-wa d-wa ls-wa" id="moWa"><i>${ICO_WA}</i><span><b>أرسل الألقاب بالواتساب</b><small>${refOk() ? "لقروب الشلة · وكل واحد جديد = VIP أسبوع لك 👑" : "لقروب الشلة، والرابط يفتح اللعب على طول"}</small></span></button>`}`;
}
// ---- إنسان حيوان نبات جماد أونلاين ----
const HHNJ_SECS = 90;
// «بطل الحروف» أونلاين: كل جوال يحفظ نتيجة كل حرف شافه في هالغرفة (hhO)، وما ينكتب شي بالسيرفر.
// r رقم الجولة، L الحرف، p نقاط كل لاعب، t كم جواب ما كتبه غيره (١٠)، w فايزين الحرف، nm الأسماء وقتها، n رقم الحرف من أول السهرة
// لو المضيف ألغى أو قبل جواب بعد النتيجة، نفس الحرف يتحدّث
const hhoAll = () => { const t = store.get("hhO", null); return Array.isArray(t?.l) && t.room === roomCode && Date.now() - t.at < LT_MS ? t.l : []; };
function hhoKeep(rows) {
  const l = hhoAll(), ids = Object.keys(rows || {}); if (!ids.length || !room.letter) return l;
  const e = { r: room.round, L: room.letter, p: {}, t: {}, w: ids.filter(u => rows[u].win), nm: {} };
  ids.forEach(u => { e.p[u] = rows[u].total || 0; e.t[u] = (rows[u].p || []).filter(x => x === 10).length; e.nm[u] = pname(u); });
  const o = l.find(x => x.r === room.round);
  if (o) { if (JSON.stringify([o.p, o.t, o.w]) === JSON.stringify([e.p, e.t, e.w])) return l; Object.assign(o, { p: e.p, t: e.t, w: e.w }); }
  else { e.n = (l.at(-1)?.n || 0) + 1; l.push(e); }
  const k = l.slice(-40); store.set("hhO", { room: roomCode, at: Date.now(), l: k }); return k;
}
// s المجموع، w كم حرف فاز فيه، t أجوبة ما كتبها غيره، c كم حرف لعب
function hhoRows(l) {
  const p = {};
  l.forEach(x => Object.keys(x.p).forEach(u => {
    const o = p[u] = p[u] || { i: u, s: 0, w: 0, t: 0, c: 0 }; o.nm = room.players?.[u] ? pname(u) : x.nm[u] || pname(u);
    o.s += x.p[u]; o.t += x.t[u] || 0; o.c++; if (x.w.includes(u)) o.w++;
  }));
  return Object.values(p).sort((a, b) => b.s - a.s || b.w - a.w);
}
function hhoTop(rows) {
  const best = (k, of) => { const m = Math.max(0, ...rows.map(x => x[k])), a = m ? rows.filter(x => x[k] === m) : [], n = of ? Math.max(...a.map(x => x[of])) : 0; return { m, n, a: of ? a.filter(x => x[of] === n) : a }; };
  return { champ: best("s", "w"), rare: best("t") };
}
const hhoL = n => n === 1 ? "حرف واحد" : n === 2 ? "حرفين" : n <= 10 ? ar(n) + " حروف" : ar(n) + " حرف";
const hhoA = n => n === 1 ? "جواب واحد" : n === 2 ? "جوابين" : n <= 10 ? ar(n) + " أجوبة" : ar(n) + " جواب";
const hhoLine = x => `${ar(x.s)} نقطة${x.w ? ` · فاز بـ${hhoL(x.w)}` : ""}${x.t ? ` · ${hhoA(x.t)} ما كتبها غيره` : ""}`;
function hhoShareText(l, rows) {
  const k = hhoTop(rows), nm = x => x.nm, url = appLink() + "?go=local" + (refOk() ? "&ref=" + encodeURIComponent(me.username.toLowerCase()) : "");
  return `🔤 سهرة إنسان حيوان نبات جماد في روق\nلعبنا ${hhoL(l.length)}: ${l.slice(-12).map(x => x.L).join(" ")}\n\n${k.champ.m ? `🏆 بطل الحروف: *${imoNames(k.champ.a, nm)}*\n     ${ar(k.champ.m)} نقطة\n` : ""}${k.rare.m ? `💎 أندر الأجوبة: *${imoNames(k.rare.a, nm)}*\n     ${hhoA(k.rare.m)} ما كتبها غيره\n` : ""}\n${rows.map(x => `▫️ ${x.nm}: ${hhoLine(x)}`).join("\n")}\n\nتحدّوا شلتكم، بجوال واحد وبدون حساب:\n${url}`;
}
function hhoHtml(l, rows) {
  const k = hhoTop(rows), nm = x => `<span dir="ltr">${at(x.nm)}</span>`, each = a => a.length > 1 ? " لكل واحد" : "";
  return `<div class="card word pop ls-win"><span class="eyebrow">بطل الحروف 🏆 · بعد ${hhoL(l.length)}</span><span class="mid">${k.champ.m ? imoNames(k.champ.a, nm) : "محد جاب نقاط للحين 😅"}</span>${k.champ.m ? `<span class="hint">${ar(k.champ.m)} نقطة${each(k.champ.a)}${k.champ.n ? ` · فاز بـ${hhoL(k.champ.n)}` : ""}</span>` : ""}</div>
    ${k.rare.m ? `<div class="card safe pop ls-win"><span class="eyebrow">أندر الأجوبة 💎</span><span class="mid">${imoNames(k.rare.a, nm)}</span><span class="hint">${hhoA(k.rare.m)} ما كتبها غيره${each(k.rare.a)}</span></div>` : ""}
    <div class="lt-list">${rows.map(x => `<div class="lt-p"><b>${nm(x)}<small>${ar(x.s)}</small></b><ul><li>${hhoLine(x).split(" · ").slice(1).join("، ") || "ما فاز بحرف للحين"}</li></ul></div>`).join("")}</div>
    <p class="hint center">الحروف: ${l.map(x => esc(x.L)).join(" · ")}</p>
    ${room.public ? "" : `<button class="lob-wa d-wa ls-wa" id="hhWa"><i>${ICO_WA}</i><span><b>أرسل النتيجة بالواتساب</b><small>${refOk() ? "لقروب الشلة · وكل واحد جديد = VIP أسبوع لك 👑" : "لقروب الشلة، والرابط يفتح اللعب على طول"}</small></span></button>`}`;
}
// الفئات الزايدة (بلاد، أكلة): اختيار المضيف محفوظ بجواله، وينكتب في room.hx لما تبدأ الجولة بس لو فيه زايدة.
// رقم الفئة ثابت = مكانها في القاموس (٤ بلاد، ٥ أكلة) حتى لو الثانية مو مختارة
const HALL = [...HCATS, ...HX];
const hxClean = x => (Array.isArray(x) ? HX.map((_, i) => HCATS.length + i).filter(i => x.includes(i)) : []);
const hxMine = () => hxClean(store.get("hhnjX", []));
const hIdx = x => [...HCATS.keys(), ...hxClean(x)];
const hLen = x => Math.max(...hIdx(x)) + 1;
const hSecs = x => HHNJ_SECS + 15 * hxClean(x).length;
const hxField = () => { const x = hxMine(); return `<div class="field"><span class="label">فئات زيادة</span><div class="chips">${HX.map((c, i) => `<button type="button" class="chip" data-hx="${HCATS.length + i}" aria-pressed="${x.includes(HCATS.length + i)}">${c}</button>`).join("")}</div>
  <p class="hint">${x.length ? "تنضاف مع الأربع الأساسية، والوقت يزيد معها." : "تبونها أصعب؟ زيدوا «بلاد» (دول ومدن) أو «أكلة»."}</p></div>`; };
const bindHx = () => onAll("[data-hx]", b => { const i = Number(b.dataset.hx), x = hxMine(); store.set("hhnjX", x.includes(i) ? x.filter(k => k !== i) : hxClean([...x, i])); render(false); });
const normAr = t => String(t || "").trim()
  .replace(/[\u064B-\u0652\u0640]/g, "")
  .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
  .replace(/\s+/g, " ").toLowerCase();
// كلمات الـ«ال» فيها من أصلها مو للتعريف (ألمانيا ما تصير «مانيا»)
const AL_ORIG = new Set(["المانيا", "البانيا", "الماس", "الماسه", "الياس", "الاء", "الين", "الهام", "الطاف", "الفت", "الحان", "الينا", "اليسا", "الباكا", "الوفيرا",
  "اله", "الات", "العاب", "الوان", "الواح", "الياف", "المنيوم", "المونيوم", "الكترونيات", "الهحاسبه", "الهتصوير", "الهخياطه", "الهكاتبه"]);
// نشيك أول كلمة بس: «آلة حاسبة» و«ألعاب أطفال»
const stripAl = t => AL_ORIG.has(t.split(" ")[0]) ? t : t.replace(/^ال(?=..)/, "");
function startsWithLetter(word, letter) {
  const w = stripAl(normAr(word)), l = normAr(letter);
  return !!w && w.charAt(0) === l;
}
// القاموس: كل فئة مجموعة كلمات بعد التنظيف
// الهمزة تنكتب بطريقتين: عائشة/عايشة، لؤي/لوي، شقراء/شقرا (القصيرة مثل «إناء» تبقى عشان ما تصير «أنا»)
const hFold = k => k.replace(/ئ/g, "ي").replace(/ؤ/g, "و").replace(/^(.{3,}ا)ء$/, "$1");
const hWord = w => hFold(stripAl(normAr(w)).replace(/\s/g, ""));
const HSET = HDICT.map(line => new Set(line.split(" ").map(hWord)));
// نفس الجواب بكتابة ثانية (جازان/جيزان) له مفتاح واحد، فينحسب مكرر
const HSM = HSAME.map(line => new Map(line.split(" ").flatMap(g => { const L = g.split("=").map(hWord); return L.map(w => [w, L[0]]); })));
function hSame(ci, word) {
  let k = hWord(word);
  // النبات: التفاحة هي التفاح (بس الأرزة شجرة والأرز حب)
  if (ci === 2 && k.endsWith("ه") && k !== "ارزه" && HSET[2].has(k.slice(0, -1))) k = k.slice(0, -1);
  return HSM[ci]?.get(k) || k;
}
function inDict(ci, word) {
  const k = hWord(word), S = HSET[ci]; if (!k || !S) return false;
  if (S.has(k)) return true;
  // نقبل الجمع والمؤنث البسيط: اسود ↔ اسد، قطط… (ات/ه/ين/ون)
  for (const suf of ["ات", "ه", "ين", "ون", "ان"]) if (k.endsWith(suf) && S.has(k.slice(0, -suf.length))) return true;
  return S.has(k + "ه");
}
// حالة الجواب: ok صح، dup صح ومكرر، no مو موجود بالقاموس، bad ما يبدأ بالحرف أو فاضي
function hAnsOk(u, ci, a, letter, rej, acc) {
  const key = u + "_" + ci;
  if (rej[key] || !startsWithLetter(a, letter)) return false;
  return !!acc[key] || inDict(ci, a);
}
async function startHhnj() {
  const ps = order();
  if (ps.length < 2) return toast("تحتاجون لاعبين على الأقل");
  // حرف ما انلعب قبل؛ ولما تخلص كل الحروف نبدأ من جديد
  let used = Array.isArray(room.usedLetters) ? room.usedLetters.filter(l => LETTERS.includes(l)) : [];
  let left = LETTERS.filter(l => !used.includes(l));
  if (!left.length) { used = []; left = LETTERS.filter(l => l !== room.letter); }
  const letter = pick(left);
  used = [...used, letter];
  const names = {}; ps.forEach(u => names[u] = pname(u));
  const hx = hxMine(), upd = x => ({ game: "hhnj", phase: "hq", round: (room.round || 0) + 1, letter, usedLetters: used, deadline: Date.now() + hSecs(x) * 1000, roundPlayers: ps, names, result: null, ...(x.length || room.hx ? { hx: x } : {}) });
  // لو السيرفر ما قبل الحقل الجديد نبدأ بالأربع العادية بدل ما تعلّق
  if (hx.length) { try { return await updateDoc(roomRef(), upd(hx)); } catch (e) { console.warn("hx", e); } }
  await setRoom(upd([]));
}
function hhnjScore(rows, letter, rej, acc = {}) {
  const out = {}, zeros = () => Array(hLen(room.hx)).fill(0);
  const uids = Object.keys(rows);
  hIdx(room.hx).forEach(ci => {
    const seen = {};
    uids.forEach(u => {
      const a = rows[u].a[ci] || "";
      if (!hAnsOk(u, ci, a, letter, rej, acc)) return;
      const k = hSame(ci, a); seen[k] = (seen[k] || 0) + 1;
    });
    uids.forEach(u => {
      out[u] = out[u] || { a: rows[u].a, p: zeros(), nd: zeros(), total: 0 };
      const a = rows[u].a[ci] || "";
      let p = 0;
      if (hAnsOk(u, ci, a, letter, rej, acc)) p = seen[hSame(ci, a)] > 1 ? 5 : 10;
      // nd = الكلمة تبدأ بالحرف بس مو موجودة بالقاموس (المضيف يقدر يقبلها)
      out[u].nd[ci] = !p && !!a && startsWithLetter(a, letter) && !rej[u + "_" + ci] && !acc[u + "_" + ci] && !inDict(ci, a) ? 1 : 0;
      out[u].p[ci] = p; out[u].total += p;
    });
  });
  // الفايز بالجولة: أعلى مجموع (لو فيه تعادل يفوزون كلهم)
  const top = Math.max(0, ...uids.map(u => out[u]?.total || 0));
  uids.forEach(u => out[u].win = top > 0 && out[u].total === top);
  return out;
}
async function revealHhnj() {
  if (ui.hReveal || room?.phase !== "hq" || !doOnce("hh")) return; ui.hReveal = true;
  try {
    const snap = await getDocs(collection(db, "rooms", roomCode, "answers"));
    const ps = roundPlayers(), rows = {};
    ps.forEach(u => rows[u] = { a: Array(hLen(room.hx)).fill("") });
    snap.forEach(d => { const v = d.data(); if (v.round === room.round && rows[d.id]) rows[d.id] = { a: rows[d.id].a.map((_, i) => String(v.a?.[i] || "").slice(0, 40)) }; });
    const scored = hhnjScore(rows, room.letter, {});
    const scores = { ...(room.scores || {}) }, applied = {};
    Object.entries(scored).forEach(([u, r]) => { scores[u] = (scores[u] || 0) + r.total; applied[u] = r.total; });
    await setRoom({ phase: "hres", result: { rows: scored, rej: {}, applied }, scores });
  } catch (e) { console.error(e); ui.once = null; toast("ما قدرنا نجيب الأجوبة"); }
  ui.hReveal = false;
}
// المضيف يضغط على جواب: لو محسوب يلغيه، ولو مو محسوب (مو بالقاموس) يقبله
async function toggleReject(u, ci) {
  const r = room.result; if (!r) return;
  const rej = { ...(r.rej || {}) }, acc = { ...(r.acc || {}) }, key = u + "_" + ci;
  const cur = r.rows?.[u]?.p?.[ci] || 0, a = r.rows?.[u]?.a?.[ci] || "";
  if (rej[key]) delete rej[key];
  else if (acc[key]) delete acc[key];
  else if (cur > 0) rej[key] = true;
  else if (a && startsWithLetter(a, room.letter)) acc[key] = true;
  else return toast("هذا الجواب فاضي أو ما يبدأ بالحرف");
  const rows = {}; Object.entries(r.rows).forEach(([k, v]) => rows[k] = { a: v.a });
  const scored = hhnjScore(rows, room.letter, rej, acc);
  const scores = { ...(room.scores || {}) }, applied = {};
  Object.entries(scored).forEach(([k, v]) => { scores[k] = (scores[k] || 0) - ((r.applied || {})[k] || 0) + v.total; applied[k] = v.total; });
  await setRoom({ result: { rows: scored, rej, acc, applied }, scores });
}
async function submitHhnj(done) {
  const keep = ui.hAns?.k === hKey() ? ui.hAns.a : [];
  const a = Array.from({ length: hLen(room.hx) }, (_, i) => { const el = document.getElementById("h" + i); return String((el ? el.value : keep[i]) || "").trim().slice(0, 40); });
  const ref = doc(db, "rooms", roomCode, "answers", me.uid), round = room.round, put = a => setDoc(ref, { round, a, done: !!done });
  try { await put(a).catch(e => { if (a.length <= HCATS.length) throw e; return put(a.slice(0, HCATS.length)); }); }
  catch (e) { console.error(e); if (done) toast("ما انرسلت أجوبتك، جرّب مرة ثانية"); }
}

// ---- أونو (المضيف يدير اللعبة، واللاعبين يرسلون حركاتهم) ----
const UNO = { st: null, processed: {}, busy: false, queue: [] };
const unoState = () => room?.uno || null;
async function startUno() {
  const ps = order();
  if (ps.length < 2) return toast("تحتاجون لاعبين على الأقل");
  if (ps.length > 8) return toast("أونو لين ٨ لاعبين");
  let deck = shuffle(buildDeck());
  const hands = {};
  ps.forEach(u => hands[u] = deck.splice(0, 7));
  let top = deck.pop();
  while (isWild(top) || !/^\d$/.test(cVal(top))) { deck.unshift(top); top = deck.pop(); }
  const round = (room.round || 0) + 1, names = {}; ps.forEach(u => names[u] = pname(u));
  const counts = {}; ps.forEach(u => counts[u] = 7);
  const ord = shuffle(ps);
  const uno = { order: ord, turn: 0, dir: 1, top, color: cColor(top), counts, deck: deck.length, drew: null, last: "بدأت اللعبة! أول دور لـ " + atn(names[ord[0]]), v: 1, winner: null, flash: null };
  UNO.st = { deck, discard: [], hands }; UNO.processed = {};
  const b = writeBatch(db);
  ps.forEach(u => b.set(doc(db, "rooms", roomCode, "secrets", u), { round, role: "uno", hand: hands[u] }));
  b.set(doc(db, "rooms", roomCode, "hidden", "uno"), { round, deck, discard: [], hands, processed: {} });
  b.update(roomRef(), { game: "uno", phase: "uno", round, roundPlayers: ps, names, uno, result: null });
  try { await b.commit(); } catch (e) { console.error(e); toast("ما قدرنا نبدأ أونو"); }
}
async function unoLoadHost() {
  if (UNO.st || !isHost()) return;
  const h = await getDoc(doc(db, "rooms", roomCode, "hidden", "uno")).catch(() => null);
  if (h?.exists() && h.data().round === room.round) { const d = h.data(); UNO.st = { deck: d.deck, discard: d.discard, hands: d.hands }; UNO.processed = d.processed || {}; }
}
function unoDraw(st, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    if (!st.deck.length) { st.deck = shuffle(st.discard); st.discard = []; }
    if (!st.deck.length) break;
    out.push(st.deck.pop());
  }
  return out;
}
// حركة وحدة من لاعب، يطبقها المضيف
function unoApply(u, mv, uno, st) {
  const ord = uno.order, n = ord.length, me_i = ord.indexOf(u);
  if (me_i < 0 || me_i !== uno.turn || uno.winner) return null;
  const at_ = k => ((uno.turn + k * uno.dir) % n + n) % n;
  const nm = x => atn(pname(x));
  const changed = new Set();
  const hand = st.hands[u] || [];
  if (mv.type === "play") {
    const idx = hand.indexOf(mv.card);
    if (idx < 0 || !canPlay(mv.card, uno.top, uno.color)) return null;
    hand.splice(idx, 1); changed.add(u);
    st.discard.push(uno.top); uno.top = mv.card;
    uno.color = isWild(mv.card) ? (UCOLORS[mv.color] ? mv.color : "r") : cColor(mv.card);
    const v = cVal(mv.card);
    let nextTurn = at_(1), msg = `${nm(u)} لعب ${cardName(mv.card)}`;
    if (v === "S") { msg += ` وتخطّى ${nm(ord[at_(1)])}`; nextTurn = at_(2); }
    else if (v === "R") { uno.dir *= -1; nextTurn = n === 2 ? uno.turn : ((uno.turn + uno.dir) % n + n) % n; msg += " وعكس الدور 🔄"; }
    else if (v === "D" || v === "F") {
      const victim = ord[at_(1)], k = v === "D" ? 2 : 4;
      st.hands[victim].push(...unoDraw(st, k)); changed.add(victim);
      msg += ` و${nm(victim)} سحب ${k === 2 ? "٢" : "٤"} 😬`; nextTurn = at_(2);
    }
    if (isWild(mv.card)) msg += ` واختار ${UCOLORS[uno.color].name}`;
    uno.drew = null; uno.drewCard = null;
    uno.flash = hand.length === 1 ? u : null;
    if (!hand.length) { uno.winner = u; msg = `🏆 ${nm(u)} فاز!`; }
    else uno.turn = nextTurn;
    uno.last = msg;
  } else if (mv.type === "draw") {
    if (uno.drew === u) return null;
    const got = unoDraw(st, 1); hand.push(...got); changed.add(u);
    const c = got[0];
    if (c && canPlay(c, uno.top, uno.color)) { uno.drew = u; uno.drewCard = c; uno.last = `${nm(u)} سحب ورقة`; }
    else { uno.drew = null; uno.drewCard = null; uno.turn = at_(1); uno.last = `${nm(u)} سحب ورقة وعدّى`; }
    uno.flash = null;
  } else if (mv.type === "pass") {
    if (uno.drew !== u) return null;
    uno.drew = null; uno.drewCard = null; uno.turn = at_(1); uno.last = `${nm(u)} عدّى`;
  } else if (mv.type === "kick") { // المضيف يتخطى لاعب ما يلعب
    const already = uno.drew === u;
    if (!already) { const got = unoDraw(st, 1); hand.push(...got); changed.add(u); }
    uno.drew = null; uno.drewCard = null; uno.turn = at_(1); uno.last = already ? `${nm(u)} خلص وقته ⏰ وانتقل الدور` : `${nm(u)} خلص وقته ⏰ سحب ورقة وانتقل الدور`;
  } else return null;
  ord.forEach(x => uno.counts[x] = (st.hands[x] || []).length);
  uno.deck = st.deck.length; uno.v = (uno.v || 0) + 1;
  return changed;
}
async function unoProcess(list) {
  if (!isHost() || room?.phase !== "uno") return;
  UNO.queue.push(...list);
  if (UNO.busy) return;
  UNO.busy = true;
  try {
    await unoLoadHost();
    while (UNO.queue.length) {
      const { u, mv } = UNO.queue.shift();
      if (!UNO.st || mv.round !== room.round || (UNO.processed[u] || 0) >= mv.seq) continue;
      UNO.processed[u] = mv.seq;
      const uno = JSON.parse(JSON.stringify(room.uno));
      const changed = unoApply(u, mv, uno, UNO.st);
      if (!changed) continue;
      const b = writeBatch(db);
      changed.forEach(x => b.set(doc(db, "rooms", roomCode, "secrets", x), { round: room.round, role: "uno", hand: UNO.st.hands[x] }));
      b.set(doc(db, "rooms", roomCode, "hidden", "uno"), { round: room.round, ...UNO.st, processed: UNO.processed });
      const upd = { uno };
      if (uno.winner) {
        const scores = { ...(room.scores || {}) }; scores[uno.winner] = (scores[uno.winner] || 0) + 1;
        upd.scores = scores; upd.phase = "unoend";
      }
      b.update(roomRef(), upd);
      const prev = room.uno, prevPhase = room.phase;
      room.uno = uno; if (upd.phase) room.phase = upd.phase;
      try { await b.commit(); }
      catch (e) { room.uno = prev; room.phase = prevPhase; delete UNO.processed[u]; UNO.st = null; throw e; }
    }
  } catch (e) { console.error(e); UNO.busy = false; UNO.queue = []; setTimeout(() => resyncRoom("commit"), 800); return; }
  UNO.busy = false;
}
function unoCleanup() {
  const uno = room.uno; if (!uno || uno.winner || UNO.busy || ui.unoCleaning) return;
  const gone = uno.order.filter(u => !room.players[u]);
  if (!gone.length) return;
  ui.unoCleaning = true;
  (async () => {
    try {
      await unoLoadHost();
      const st = UNO.st; if (!st) return;
      const u2 = JSON.parse(JSON.stringify(uno));
      const cur = u2.order[u2.turn];
      gone.forEach(g => { st.deck.unshift(...(st.hands[g] || [])); delete st.hands[g]; delete u2.counts[g]; });
      u2.order = u2.order.filter(u => !gone.includes(u));
      let t = u2.order.indexOf(cur); if (t < 0) t = u2.turn % Math.max(1, u2.order.length);
      u2.turn = t; u2.deck = st.deck.length; u2.v++; u2.last = "طلع لاعب من اللعبة"; u2.drew = null; u2.drewCard = null;
      const upd = { uno: u2 };
      if (u2.order.length < 2) { u2.winner = u2.order[0] || null; upd.phase = "unoend"; u2.last = "باقي لاعب واحد، انتهت اللعبة"; }
      const b = writeBatch(db);
      b.set(doc(db, "rooms", roomCode, "hidden", "uno"), { round: room.round, ...st, processed: UNO.processed });
      b.update(roomRef(), upd);
      await b.commit();
    } catch (e) { console.error(e); }
    ui.unoCleaning = false;
  })();
}
function watchUnoMoves() {
  sub("umoves", onSnapshot(collection(db, "rooms", roomCode, "moves"), q => {
    const list = [];
    q.forEach(d => { const mv = d.data(); if (mv.round === room?.round && (UNO.processed[d.id] || 0) < mv.seq) list.push({ u: d.id, mv }); });
    list.sort((a, b) => a.mv.seq - b.mv.seq);
    if (list.length) unoProcess(list);
  }, err));
}
async function unoMove(type, card, color) {
  const uno = unoState(); if (!uno) return;
  ui.unoWait = uno.v; const v0 = uno.v, rc = roomCode, mv = { round: room.round, seq: Date.now(), type, card: card || "", color: color || "" };
  // لو الحركة ما وصلت خلال ٤ ثواني نعيد إرسالها مرة، وبعدها نفك الانتظار ونعيد الربط
  setTimeout(() => { if (roomCode === rc && ui.unoWait === v0 && room?.round === mv.round && room?.uno?.v === v0) setDoc(doc(db, "rooms", roomCode, "moves", me.uid), { ...mv, seq: Date.now() }).catch(() => {}); }, 4000);
  setTimeout(() => { if (roomCode === rc && ui.unoWait === v0) { ui.unoWait = null; resyncRoom("move"); render(false); } }, 9000);
  try { await setDoc(doc(db, "rooms", roomCode, "moves", me.uid), mv); }
  catch (e) { console.error(e); ui.unoWait = null; toast("ما انرسلت الحركة، جرّب مرة ثانية"); }
  render(false);
}
// مؤقت الدور: ٣٠ ثانية (١٥ بعد السحب). يحسبه كل جوال من لحظة ما شاف الحركة، والمضيف ينفّذ لما يخلص
const UNO_T = 30, UNO_T_DREW = 15;
function unoTimeLeft(uno) {
  if (!ui.unoSeen || ui.unoSeen.v !== uno.v || ui.unoSeen.round !== room.round) ui.unoSeen = { v: uno.v, round: room.round, t: Date.now() };
  const dur = uno.drew && uno.drew === uno.order[uno.turn] ? UNO_T_DREW : UNO_T;
  return { dur, left: Math.max(0, dur - (Date.now() - ui.unoSeen.t) / 1000) };
}
function unoTimerStart() {
  if (ui.unoTimer) return;
  ui.unoTimer = setInterval(() => {
    const uno = unoState();
    if (screen !== "room" || room?.phase !== "uno" || !uno) { clearInterval(ui.unoTimer); ui.unoTimer = null; return; }
    if (uno.winner) return;
    const { left } = unoTimeLeft(uno);
    const el = document.getElementById("uSec");
    if (el) { el.textContent = "⏱ " + ar(Math.ceil(left)); el.classList.toggle("hot", left <= 5); }
    if (left <= 0 && isHost() && ui.unoKickV !== uno.v) { ui.unoKickV = uno.v; ui.unoKickAt = Date.now(); unoKick(); }
    // الدور علّق: الوقت خلص من زمان وما تغيّر شي، نعيد الربط مع السيرفر
    const over = (Date.now() - ui.unoSeen.t) / 1000 - unoTimeLeft(uno).dur;
    const uh = document.getElementById("uHost"); if (uh) uh.hidden = !(over > 12);
    if (over > 8 && ui.unoStallV !== uno.v) { ui.unoStallV = uno.v; if (isHost()) ui.unoKickV = null; resyncRoom("stall"); }
  }, 500);
}

// شاشة اللعب كاملة بدون سكرول: نصغّر اللوح لين يدخل هو والأوراق في الشاشة
addEventListener("resize", () => fitGame());
function fitGame() {
  const sec = V.querySelector("section.jak, section.bal, section.dom"); document.body.classList.toggle("ingame", !!sec); if (!sec) return;
  const board = sec.querySelector(".jstage, .btable"), hand = sec.querySelector(".uhand"); if (!board || !hand) return;
  board.style.maxWidth = "";
  const vh = window.visualViewport?.height || window.innerHeight;
  const top = board.getBoundingClientRect().top + window.scrollY, bh = board.getBoundingClientRect().height;
  const end = hand.getBoundingClientRect().bottom + window.scrollY + 6;
  const extra = end - top - bh, ratio = board.getBoundingClientRect().width / bh;
  const avail = vh - top - extra;
  if (avail < bh && board.classList.contains("jstage")) board.style.maxWidth = Math.max(200, Math.floor(avail * ratio)) + "px";
}
/* ================= نافذة الدعوة: أصحابك + مشاركة برا روق ================= */
const invSent = new Set();
function openInviteSheet() {
  if (!roomCode) return;
  const url = location.origin + location.pathname + "?r=" + roomCode;
  const msg = `تعال العب معنا ${GAMES[room?.game] || ""} في روق 🎉\nكود الغرفة: ${roomCode}\n${url}`;
  const el = sheet(`<b class="pf-name">اعزم أصحابك</b><span class="inv-code">كود الغرفة <b dir="ltr">${esc(roomCode)}</b></span>
    <input class="inv-q" type="search" placeholder="ابحث عن صاحبك" aria-label="ابحث عن صاحبك" autocomplete="off">
    <div class="inv-list"></div>
    <span class="inv-or">أو ارسل الدعوة برا روق</span>
    <div class="inv-share">
      <button data-sh="wa"><i style="background:#25d366">${ICO_WA}</i>واتساب</button>
      <button data-sh="sc"><i style="background:#fffc00;color:#111">${ICO_SC}</i>سناب</button>
      <button data-sh="cp"><i>🔗</i>نسخ الرابط</button>
      <button data-sh="more"><i>⋯</i>المزيد</button>
    </div>`);
  const list = el.querySelector(".inv-list"), q = el.querySelector(".inv-q");
  const row = ([u, f]) => { const p = playingOf(f), on = isOnline(f), sent = invSent.has(roomCode + u);
    return `<div class="inv-row"><span class="av-wrap">${avatar(f.username, f.photo, 42)}${on ? `<i class="dot on"></i>` : ""}</span>
      <span class="inv-nm"><b dir="auto">${esc(f.username)}</b><small>${p ? `يلعب ${esc(GAMES[p.g])}` : on ? "أونلاين" : "أوفلاين"}</small></span>
      <button class="inv-b ${sent ? "done" : ""}" data-iv="${esc(u)}" ${sent ? "disabled" : ""}>${sent ? "انرسلت ✓" : "اعزمه"}</button></div>`; };
  const draw = () => {
    const t = q.value.trim().toLowerCase();
    const all = [...friends.entries()].filter(([u, f]) => f.username && f.username !== "…" && !room?.players?.[u] && (!t || f.username.toLowerCase().includes(t)));
    const onl = all.filter(([, f]) => isOnline(f)), off = all.filter(([, f]) => !isOnline(f));
    list.innerHTML = !friends.size ? `<p class="inv-empty">ما عندك أصحاب في روق للحين، ارسل لهم الرابط تحت 👇</p>`
      : !all.length ? `<p class="inv-empty">${t ? "ما لقينا أحد بهالاسم" : "كل أصحابك داخل الغرفة 🎉"}</p>`
      : (onl.length ? `<span class="inv-h on">أونلاين الحين · ${ar(onl.length)}</span>${onl.map(row).join("")}` : "")
      + (off.length ? `<span class="inv-h">باقي أصحابك</span>${off.map(row).join("")}` : "");
    list.querySelectorAll("[data-iv]").forEach(b => b.addEventListener("click", () => {
      invSent.add(roomCode + b.dataset.iv); b.disabled = true; b.classList.add("done"); b.textContent = "انرسلت ✓"; sendInvite(b.dataset.iv);
    }));
  };
  q.addEventListener("input", draw); draw();
  const ext = u => { const w = window.open(u, "_blank"); if (!w) location.href = u; };
  el.querySelectorAll("[data-sh]").forEach(b => b.addEventListener("click", async () => {
    const k = b.dataset.sh;
    if (k === "wa") ext("https://wa.me/?text=" + encodeURIComponent(msg));
    else if (k === "sc") ext("https://www.snapchat.com/share?link=" + encodeURIComponent(url));
    else if (k === "cp") copyText(url, "انسخ رابط الدعوة");
    else { if (navigator.share) { try { await navigator.share({ text: msg }); return; } catch (e) { if (e?.name === "AbortError") return; } } copyText(msg, "انسخ الدعوة"); }
  }));
}
const ICO_WA = `<svg viewBox="0 0 24 24" width="24" height="24" fill="#fff" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.5 3.9 1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z"/></svg>`;
const ICO_SC = `<svg viewBox="0 0 24 24" width="24" height="24" fill="#fff" stroke="#111" stroke-width="1.3" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c2.9 0 5 2.2 5 5v2.4c.5.2 1.1 0 1.6-.2.6-.2 1.1.6.5 1-.6.4-1.6.7-2 1 .3 1.4 1.7 3 3.4 3.4.5.1.4.7 0 .9-.6.3-1.4.4-2 .6-.2.4-.1 1-.6 1-.8 0-1.6-.2-2.6.3-1 .6-1.8 1.6-3.3 1.6s-2.3-1-3.3-1.6c-1-.5-1.8-.3-2.6-.3-.5 0-.4-.6-.6-1-.6-.2-1.4-.3-2-.6-.4-.2-.5-.8 0-.9 1.7-.4 3.1-2 3.4-3.4-.4-.3-1.4-.6-2-1-.6-.4-.1-1.2.5-1 .5.2 1.1.4 1.6.2V8c0-2.8 2.1-5 5-5Z"/></svg>`;
/* ================= ترتيب الأسبوع (بين الأصحاب) ================= */
// الأسبوع يبدأ الأحد بتوقيت السعودية
const wkKey = (ms = Date.now()) => { const d = new Date(ms + 3 * 3600e3); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); return d.toISOString().slice(0, 10); };
const wkDaysLeft = () => 7 - new Date(Date.now() + 3 * 3600e3).getUTCDay();
// بطولة الويكند: الجمعة والسبت بتوقيت السعودية الفوز بنقطتين
const isWkend = () => new Date(Date.now() + 3 * 3600e3).getUTCDay() >= 5;
const T_PRIZE = [90, 60, 40];
const T_GAMES = ["bal", "jak", "dom"]; // ألعاب البطولة
const tgName = g => ({ bal: "البلوت", jak: "الجكارو", dom: "الضومنة" })[g] || ""; // خبرة للمراكز الثلاثة الأولى (بين أصحابك)
// سهرة بعد الفطور: في رمضان من ٧ المغرب لين ٣ الفجر (توقيت السعودية) كل جيم مع ربعك +١٠ خبرة
const SAHRA_XP = 10;
const ksaH = () => new Date(Date.now() + 3 * 3600e3).getUTCHours();
function ramadanOn(ms = Date.now()) {
  if (/[?&]ramadan=1/.test(location.search)) return true; // للتجربة
  try { const m = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { month: "numeric", timeZone: "Asia/Riyadh" }).formatToParts(new Date(ms)).find(x => x.type === "month"); if (m) return +m.value === 9; } catch {}
  const k = new Date(ms + 3 * 3600e3).toISOString().slice(0, 10); return k >= "2027-02-08" && k <= "2027-03-08";
}
const sahraOn = () => { const h = ksaH(); return (h >= 19 || h < 3) && ramadanOn(h < 3 ? Date.now() - 4 * 3600e3 : Date.now()); };
function sahraCard() {
  const live = sahraOn();
  if (!live && !ramadanOn()) return "";
  return `<div class="h-sahra ${live ? "on" : ""}"><span class="hs-ic" aria-hidden="true">🌙</span><span class="hs-t"><b>سهرة بعد الفطور</b><span class="hint">${live ? `شغالة الحين! كل جيم مع ربعك +${ar(SAHRA_XP)} خبرة ⭐ وباقة كلمات رمضان في الدخيل` : `تبدأ ٧ المغرب بعد الفطور: كل جيم مع ربعك +${ar(SAHRA_XP)} خبرة ⭐`}</span></span><button class="btn small" id="sahraGo">${live ? "ابدأ السهرة" : "جهّز الغرفة"}</button></div>`;
}
// كأس آسيا ٢٠٢٧ بالسعودية: الاتحاد الآسيوي أجّلها (٣ نوفمبر ٢٠٢٦) من ٧ يناير - ٥ فبراير ٢٠٢٧ إلى ٢٣ ديسمبر ٢٠٢٧ - ٢١ يناير ٢٠٢٨.
// بطاقة عد تنازلي تطلع قبلها بـ٣٠ يوم، تفتح غرفة الدخيل على فئة البطولة، وتختفي لحالها بعد النهائي. الفئة نفسها تبقى بالدخيل طول السنة
const ASIA_CAT = "كأس آسيا ٢٠٢٧ 🏆", ASIA_0 = "2027-12-23", ASIA_1 = "2028-01-21", ASIA_FROM = "2027-11-23", ASIA_HIDE = "asiaHide27";
function asiaCard() {
  const d = dayKey(Date.now()); if (d < ASIA_FROM || d > ASIA_1 || store.get(ASIA_HIDE, 0)) return "";
  const n = Math.round((Date.parse(ASIA_0) - Date.parse(d)) / 864e5);
  const t = n > 10 ? `باقي ${ar(n)} يوم` : n > 2 ? `باقي ${ar(n)} أيام` : n === 2 ? "باقي يومين" : n === 1 ? "تبدأ بكرة 🔥" : "شغالة الحين 🔥";
  return `<div class="h-sahra h-asia"><span class="hs-ic" aria-hidden="true">🏆</span><span class="hs-t"><b>كأس آسيا · ${t}</b><span class="hint">كلماتها وصلت الدخيل ⚽</span></span><button class="btn small" id="asiaGo">العبها</button><button class="inst-x" id="asiaHide" aria-label="إخفاء">×</button></div>`;
}
const wkWins = (p, g, k = wkKey()) => { const st = p?.stats || {}; return st.wk?.k === k ? st.wk[g] || 0 : st.wkPrev?.k === k ? st.wkPrev[g] || 0 : 0; };
function rankRows(g, k) {
  const all = [[me.uid, me], ...[...friends.entries()].filter(([, f]) => f.username && f.username !== "…")];
  return all.map(([u, p]) => ({ u, p, w: wkWins(p, g, k) })).filter(x => x.w > 0).sort((a, b) => b.w - a.w || String(a.p.username).localeCompare(b.p.username));
}
// «السباق»: كم فوز باقي وتتعدّى اللي فوقك، أو كم نقطة سابق اللي وراك (من الأصحاب المحمّلين أصلاً، بدون قراءات زيادة)
const winsTxt = n => n === 1 ? "تفوز مرة" : n === 2 ? "تفوز مرتين" : `تفوز ${ar(n)} ${n <= 10 ? "مرات" : "مرة"}`;
const pName = x => `<bdi>${esc(x.p.username)}</bdi>`;
function rankChase(g, rows = rankRows(g)) {
  const i = rows.findIndex(x => x.u === me.uid); if (i < 0) return "";
  if (i > 0) { const a = rows[i - 1]; return `${winsTxt(Math.ceil((a.w - rows[i].w + 1) / (isWkend() ? 2 : 1)))} وتتعدّى ${pName(a)}`; }
  const b = rows[1]; if (!b) return "";
  const d = rows[0].w - b.w;
  return d ? `${pName(b)} وراك ${d === 1 ? "بنقطة" : d === 2 ? "بنقطتين" : `بـ${ar(d)} نقاط`}` : `متعادل مع ${pName(b)}، فوز واحد ويصير لك`;
}
function myRankLine() {
  const r = T_GAMES.map(g => { const rows = rankRows(g), i = rows.findIndex(x => x.u === me.uid); return i < 0 ? null : [g, i + 1, rankChase(g, rows)]; }).filter(Boolean).sort((a, b) => a[1] - b[1])[0];
  if (isWkend()) return r ? `🔥 الفوز بنقطتين · #${ar(r[1])} في ${tgName(r[0])}${r[2] ? ` · ${r[2]}` : ""}` : "🔥 الويكند الفوز بنقطتين · العب وتصدّر";
  return r ? `أنت #${ar(r[1])} في ${tgName(r[0])}${r[2] ? ` · ${r[2]}` : " بين أصحابك"}` : "العب بلوت أو جكارو أو ضومنة مع أصحابك وتصدّر";
}
// جائزة البطولة: مرة وحدة لكل أسبوع، أحسن مركز بين البلوت والجكارو والضومنة
function tPrizeCheck(tries = 0) {
  if (me?._q || [...friends.values()].some(f => f.username === "…") || document.querySelector(".sheet-bg")) { if (tries < 12) setTimeout(() => tPrizeCheck(tries + 1), 4000); return; }
  if (!me?.uid || me.guest || ui.tpBusy) return;
  const lastK = wkKey(Date.now() - 7 * 864e5);
  if (me.stats?.tp === lastK || store.get("tp:" + me.uid, "") === lastK) return;
  const best = T_GAMES.map(g => { const rows = rankRows(g, lastK); return { g, i: rows.length >= 2 ? rows.findIndex(x => x.u === me.uid) : -1, n: rows.length }; })
    .filter(x => x.i >= 0 && x.i < 3).sort((a, b) => a.i - b.i)[0];
  if (!best) return;
  const add = T_PRIZE[best.i], s = { ...(me.stats || {}), tp: lastK };
  ui.tpBusy = true;
  updateDoc(doc(db, "users", me.uid), { xp: (me.xp || 0) + add, xpAt: serverTimestamp(), stats: s }).then(() => {
    me.xp = (me.xp || 0) + add; me.stats = s; store.set("tp:" + me.uid, lastK);
    sheet(`<div class="ref-gift"><span class="rg-ic" aria-hidden="true">${["🥇", "🥈", "🥉"][best.i]}</span><b class="pf-name">${best.i === 0 ? "بطل الأسبوع! 👑" : `جبت المركز ${ar(best.i + 1)} 🎉`}</b>
      <p class="hint">في بطولة ${tgName(best.g)} بين أصحابك الأسبوع اللي راح (${ar(best.n)} لاعبين)</p><p class="sk-xp">+${ar(add)} خبرة ⭐</p>
      <p class="hint">البطولة الجديدة بدأت، والجمعة والسبت الفوز بنقطتين 🔥</p><button class="btn" id="tpGo">شوف الترتيب</button><button class="btn ghost" data-close>تمام</button></div>`)
      .querySelector("#tpGo").addEventListener("click", e => { e.target.closest(".sheet-bg")?.remove(); go("rank"); });
    if (screen === "home" || screen === "profile") render(false);
  }).catch(e => console.warn("tprize", e)).finally(() => { ui.tpBusy = false; });
}
function viewRank() {
  const g = ui.rankG || "bal", rows = rankRows(g), lastK = wkKey(Date.now() - 7 * 864e5), champ = rankRows(g, lastK)[0];
  const top = rows.slice(0, 3), rest = rows.slice(3), d = wkDaysLeft();
  const pod = (x, i) => !x ? `<div class="rk-p e"></div>` : `<button class="rk-p m${i}" data-pf="${esc(x.u)}">${i === 0 ? `<span class="rk-cr">👑</span>` : ""}<span class="rk-av">${avF(x.p, i === 0 ? 62 : 52)}</span><b dir="auto">${x.u === me.uid ? "أنت" : esc(x.p.username)}</b><span class="rk-st">${["🥇", "🥈", "🥉"][i]} ${ar(x.w)} نقطة</span></button>`;
  V.innerHTML = `<section class="rank">
    <div class="rk-h"><h2>🏆 بطولة الأسبوع</h2><span class="hint">${d <= 1 ? "تخلص الليلة" : `تخلص بعد ${ar(d)} أيام`}</span></div>
    <div class="rk-wk ${isWkend() ? "on" : ""}"><div>${isWkend() ? "🔥 <b>بطولة الويكند شغالة:</b> كل فوز اليوم بنقطتين!" : "🔥 الجمعة والسبت <b>بطولة الويكند</b>: كل فوز بنقطتين"}</div><span>الجوائز: 🥇 ${ar(T_PRIZE[0])} · 🥈 ${ar(T_PRIZE[1])} · 🥉 ${ar(T_PRIZE[2])} خبرة ⭐</span></div>
    <div class="rk-tabs"><button class="${g === "bal" ? "on" : ""}" data-rg="bal">🃏 بلوت</button><button class="${g === "jak" ? "on" : ""}" data-rg="jak">🔴 جكارو</button><button class="${g === "dom" ? "on" : ""}" data-rg="dom">🁫 ضومنة</button></div>
    ${(() => { const c = rankChase(g, rows); return c ? `<div class="rk-chase">🎯 ${c}</div>` : ""; })()}
    ${champ ? `<div class="rk-champ">👑 بطل الأسبوع الماضي: <b>${champ.u === me.uid ? "أنت" : esc(champ.p.username)}</b> (${ar(champ.w)} نقطة)</div>` : ""}
    ${rows.length ? `<div class="rk-pod">${pod(top[1], 1)}${pod(top[0], 0)}${pod(top[2], 2)}</div>
      ${rest.length ? `<div class="rk-list">${rest.map((x, i) => `<button class="rk-row ${x.u === me.uid ? "me" : ""}" data-pf="${esc(x.u)}"><b class="rk-n">${ar(i + 4)}</b>${avF(x.p, 36)}<span dir="auto">${x.u === me.uid ? "أنت" : esc(x.p.username)}</span><span class="rk-w">${ar(x.w)} نقطة</span></button>`).join("")}</div>` : ""}`
      : `<div class="card rk-empty"><span class="big">🏁</span><b>محد فاز هالأسبوع للحين</b><span class="hint">العب ${tgName(g).slice(2)} مع أصحابك وكن أول واحد في الترتيب</span></div>`}
    <p class="hint center">ينحسب الفوز في الجيمات اللي فيها لاعب حقيقي غيرك، مو ضد البوتات بس 🤖 والجوائز توصلك أول ما تفتح روق بعد ما تخلص البطولة (لازم يكون معك واحد على الأقل في الترتيب).</p>
    <button class="btn ghost" id="rkBack">رجوع</button>
  </section>`;
  onAll("[data-rg]", b => { ui.rankG = b.dataset.rg; render(); });
  on("rkBack", "click", () => go("home"));
};
/* ================= البوتات: المضيف يلعب عنهم ================= */
const isBot = u => !!room?.players?.[u]?.bot;
const BOT_MAX = { bal: 4, jak: 4, dom: 4, uno: 4 }; // الألعاب اللي فيها بوتات، ولين كم لاعب ينضاف بوت
const hasBots = () => order().some(isBot);
// لعبة ما فيها بوتات (الدخيل، ارسم…): البوتات تطلع من الغرفة قبل ما تبدأ، وإلا ممكن يصير البوت هو الدخيل
async function dropBots() {
  const L = order().filter(isBot); if (!L.length || BOT_MAX[room.game]) return true;
  try { await updateDoc(roomRef(), Object.fromEntries(L.map(u => [`players.${u}`, deleteField()]))); } catch (e) { console.error(e); toast("ما زبط، جرّب مرة ثانية"); return false; }
  for (let i = 0; i < 30 && room && hasBots(); i++) await new Promise(r => setTimeout(r, 100));
  return !!room && isHost() && room.phase === "lobby" && !hasBots();
}
const BOT_NAMES = [1, 2, 3, 4, 5, 6].map(n => "نجم " + ar(n));
async function addBot() {
  if (!isHost()) return;
  const ps = order(), max = BOT_MAX[room.game] || 0;
  if (!max) return toast("البوتات حاليًا للبلوت والجكارو والضومنة والأونو");
  if (ps.length >= max) return toast("الطاولة كاملة");
  const used = new Set(ps.map(pname)), name = BOT_NAMES.find(n => !used.has(n)) || "بوت " + ar(ps.length + 1);
  const id = "bot_" + Math.random().toString(36).slice(2, 9);
  try { await updateDoc(roomRef(), { [`players.${id}`]: { name, at: Date.now(), bot: true, g: true } }); }
  catch (e) { console.error(e); toast("ما قدرنا نضيف البوت"); }
}
// «العب لحالك»: غرفة خاصة تتعبى بوتات وتبدأ على طول (البوتات تنضاف وحدة وحدة مثل زر «أضف بوت» بالضبط)
const SOLO = { bal: [3, "أنت وخويك بوت ضد بوتين · تبدأ على طول"], jak: [3, "أنت وخويك بوت ضد بوتين · تبدأ على طول"], dom: [1, "واحد ضد واحد · تبدأ على طول"], uno: [3, "أنت ضد ٣ بوتات · تبدأ على طول"] };
async function startSolo(game) {
  if (!SOLO[game] || ui.solo || roomCode) return;
  ui.solo = true;
  const until = async f => { for (let i = 0; i < 100; i++) { if (f()) return true; await new Promise(r => setTimeout(r, 100)); } return false; };
  let code = null, ok = false;
  try {
    ui.makePublic = false; await createRoom(game); code = roomCode;
    const here = () => !!code && roomCode === code;
    if (here() && await until(() => !here() || room)) {
      for (let i = 1; here() && i <= SOLO[game][0]; i++) { addBot(); if (!await until(() => !here() || order().length > i)) break; }
      if (here() && order().length === SOLO[game][0] + 1) { ({ bal: startBal, jak: startJak, dom: startDom, uno: startUno })[game]().catch(err); ok = await until(() => !here() || room?.phase !== "lobby"); }
    }
  } catch (e) { console.error("solo", e); }
  ui.solo = null;
  if (code && roomCode === code) { if (!ok) toast("ما قدرنا نبدأ على طول، كمّل من هنا"); if (screen === "room") render(false); }
}
// بلوت: قوة اليد للشراء
function botDblV(g, hand) {
  return hand.reduce((s, c) => { const r = bRank(c), t = g.mode === "hokm" && bSuit(c) === g.trump; return s + (t ? ({ J: 5, "9": 4, A: 3, "10": 3 }[r] || 2) : ({ A: 3, "10": 2, K: 1 }[r] || 0)); }, 0);
}
function botBalBid(g, hand) {
  const sunPts = hand.reduce((s, c) => s + ({ A: 4, "10": 3, K: 1 }[bRank(c)] || 0), 0);
  const suits = ["s", "h", "d", "c"], best = suits.map(s => {
    const cs = hand.filter(c => bSuit(c) === s);
    return { s, v: cs.length * 2 + (cs.some(c => bRank(c) === "J") ? 4 : 0) + (cs.some(c => bRank(c) === "9") ? 3 : 0) + hand.filter(c => bRank(c) === "A" && bSuit(c) !== s).length };
  }).sort((a, b) => b.v - a.v);
  const shownS = bSuit(g.shown);
  if (sunPts >= 11) return { bid: "sun" };
  if (g.phase === "bid1" && !g.bid) { const v = best.find(x => x.s === shownS).v + 2; if (v >= 9) return { bid: "hokm", suit: shownS }; }
  if (g.phase === "bid2" && !g.bid && best[0].s !== shownS && best[0].v >= 8) return { bid: "hokm", suit: best[0].s };
  if (g.phase === "bid2" && !g.bid && best[1] && best[0].s === shownS && best[1].v >= 8) return { bid: "hokm", suit: best[1].s };
  return null;
}
function botBalPlay(g, k, hand) {
  const ok = legal(g, k, hand), val = c => bAbnat(g, c) * 10 + (isTrumpB(g, c) ? 50 : 0) + ["7", "8", "9", "10", "J", "Q", "K", "A"].indexOf(bRank(c));
  const low = [...ok].sort((a, b) => val(a) - val(b));
  if (!g.trick.length) { const aces = ok.filter(c => bRank(c) === "A" && !isTrumpB(g, c)); return aces[0] || low[0]; }
  const w = trickWinner(g, g.trick);
  if (teamOf(w) === teamOf(k)) { const pts = ok.filter(c => !isTrumpB(g, c)).sort((a, b) => bAbnat(g, b) - bAbnat(g, a)); return g.trick.length === 3 && pts[0] ? pts[0] : low[0]; }
  const winners = low.filter(c => trickWinner(g, [...g.trick, { k, c }]) === k);
  return winners[0] || low[0];
}
const isTrumpB = (g, c) => g.mode === "hokm" && bSuit(c) === g.trump;
// جكارو: يجرب كل حركة ويختار اللي تقدّمه أكثر وتضر الخصم
function botJakMove(g, s, hand) {
  const team = jTeamOf(g, s), score = gg => jSeats(gg).reduce((t, x) => t + (gg.pos[x] || []).reduce((a, r) => a + (r < 0 ? -15 : r >= TRACK ? 120 + r : r), 0) * (jTeamOf(gg, x) === team ? 1 : -.9), 0);
  let best = null;
  for (const c of hand) for (const m of jMoves(g, s, c)) {
    const gg = JSON.parse(JSON.stringify(g)); if (!jApply(gg, s, c, m)) continue;
    const v = score(gg) + (m.t === "x" ? 6 : 0) + Math.random();
    if (!best || v > best.v) best = { v, c, m };
  }
  return best;
}
// بوت يلعب عن اللاعب اللي طلع أو فاته الدور مرتين، ويرجع له أول ما يلعب بنفسه
function autoMark(g, u, mv, wasTurn) {
  if (isBot(u)) return;
  g.auto = g.auto || {}; g.miss = g.miss || {};
  if (mv.type === "kick") { if (!wasTurn) return; g.miss[u] = (g.miss[u] || 0) + 1; if (g.miss[u] >= 2 && !g.auto[u]) { g.auto[u] = 1; g.last = (g.last || "") + ` · 🤖 بوت يلعب عن ${atn(pname(u))} لين يرجع`; } }
  else if (!mv.auto) { if (g.auto[u]) { delete g.auto[u]; g.last = (g.last || "") + ` · 👋 رجع ${atn(pname(u))}`; } g.miss[u] = 0; }
}
// نبض المضيف وقت البلوت والجكارو، ولو انقطع أكثر من دقيقة يمسك الإدارة أول لاعب حاضر
setInterval(() => {
  if (!room || !roomCode || !me?.uid || !["bal", "jak", "dom"].includes(room.phase)) return;
  const g = room[room.phase]; if (!g || g.winner != null) return;
  if (isHost()) { if (Date.now() - (ui.hbAt || 0) > 30000) { ui.hbAt = Date.now(); roomUpd({ hb: serverTimestamp() }).catch(() => {}); } return; }
  const hb = room.hb?.toMillis?.(); if (!hb || Date.now() - hb < 80000) return;
  const next = (g.order || []).find(u => u !== room.host && room.players?.[u] && !room.players[u].g && !g.auto?.[u]);
  if (next !== me.uid || Date.now() - (ui.claimAt || 0) < 30000) return;
  ui.claimAt = Date.now();
  updateDoc(roomRef(), { host: me.uid, hb: serverTimestamp() }).then(() => toast("المضيف انقطع، صرت أنت تدير الجلسة 👑")).catch(e => console.error(e));
}, 10000);
const botK = (t, g) => [t, roomCode, room.round, g.v].join(":"); // الغرفة والجولة معه: لعبة جديدة بنفس الرقم ما توقف البوت
function botTick() {
  if (!isHost() || !room) return;
  if (room.phase === "bal") {
    const g = room.bal; if (!g || g.winner != null || g.phase === "res") return;
    const u = g.order[g.turn]; if (!(isBot(u) || g.auto?.[u]) || ui.botKey === botK("b", g)) return;
    ui.botKey = botK("b", g);
    setTimeout(async () => {
      if (room?.phase !== "bal" || room.bal?.v !== g.v) return;
      await balLoadHost(); if (!BAL.st) return;
      const gg = room.bal, k = gg.order.indexOf(u), hand = BAL.st.hands[u] || [];
      let mv;
      if (gg.phase === "dbl") { const sv = botDblV(gg, hand), need = [12, 15, 17, 19][gg.dbl?.s || 0]; mv = sv >= need && Math.random() < .7 ? { type: "play", card: "", color: JSON.stringify({ dbl: 1 }) } : { type: "pass", card: "", color: "" }; }
      else if (gg.phase === "bid1" || gg.phase === "bid2") { const b = botBalBid(gg, hand); mv = b ? { type: "play", card: "", color: JSON.stringify(b) } : { type: "pass", card: "", color: "" }; }
      else mv = { type: "play", card: botBalPlay(gg, k, hand), color: "" };
      balProcess([{ u, mv: { round: room.round, seq: (BAL.processed[u] || 0) + 1, auto: 1, ...mv } }]);
    }, 1200 + Math.random() * 900);
  }
  if (room.phase === "jak") {
    const g = room.jak; if (!g || g.winner != null) return;
    const u = g.burn?.u || g.order[g.turn]; if (!(isBot(u) || g.auto?.[u]) || ui.botKey === botK("j", g)) return;
    ui.botKey = botK("j", g);
    setTimeout(async () => {
      if (room?.phase !== "jak" || room.jak?.v !== g.v) return;
      await jakLoadHost(); if (!JAK.st) return;
      const gg = room.jak, hand = JAK.st.hands[u] || [], s = gg.seats[u];
      let mv;
      if (gg.burn?.u === u) mv = { type: "pass", card: hand[Math.floor(Math.random() * hand.length)], color: "" };
      else { const b = botJakMove(gg, s, hand); mv = b ? { type: "play", card: b.c, color: JSON.stringify(b.m) } : { type: "pass", card: hand[0], color: "" }; }
      jakProcess([{ u, mv: { round: room.round, seq: (JAK.processed[u] || 0) + 1, auto: 1, ...mv } }]);
    }, 1300 + Math.random() * 900);
  }
}
function botTickDom() {
  if (!isHost() || room?.phase !== "dom") return;
  const g = room.dom; if (!g || g.winner != null || g.phase !== "play") return;
  const u = g.order[g.turn]; if (!(isBot(u) || g.auto?.[u]) || ui.botKey === botK("d", g)) return;
  ui.botKey = botK("d", g);
  setTimeout(async () => {
    if (room?.phase !== "dom" || room.dom?.v !== g.v) return;
    await domLoadHost(); if (!DOM.st) return;
    const gg = domState(), k = gg.order.indexOf(u), b = dBot(gg, DOM.st.hands[k] || []);
    domProcess([{ u, mv: { round: room.round, seq: (DOM.processed[u] || 0) + 1, auto: 1, ...(b ? { type: "play", card: b.t, color: b.s } : { type: "pass", card: "", color: "" }) } }]);
  }, 1000 + Math.random() * 800);
}
function botTickUno() {
  if (!isHost() || room?.phase !== "uno") return;
  const g = room.uno; if (!g || g.winner) return;
  const u = g.order[g.turn]; if (!isBot(u) || ui.botKey === botK("u", g)) return;
  ui.botKey = botK("u", g); const rc = roomCode, rd = room.round;
  const same = () => roomCode === rc && room?.phase === "uno" && room.round === rd && room.uno?.v === g.v;
  setTimeout(async () => {
    if (!same()) return;
    await unoLoadHost(); if (!UNO.st || !same()) return;
    const b = unoBot(UNO.st.hands[u] || [], room.uno);
    unoProcess([{ u, mv: { round: rd, seq: (UNO.processed[u] || 0) + 1, ...(b ? { type: "play", card: b.card, color: b.color } : { type: room.uno.drew === u ? "pass" : "draw" }) } }]);
  }, 1200 + Math.random() * 800);
}
/* ================= بلوت ================= */
const BAL = { st: null, processed: {}, busy: false, queue: [] };
const balState = () => room?.bal || null;
const BAL_T = 15, BAL_WIN = 152;
function balDeal(g, st) {
  g.sawa = -1;
  const deck = shuffle(bDeck());
  st.hands = {}; g.order.forEach(u => st.hands[u] = deck.splice(0, 5));
  g.shown = deck.pop(); st.deck = deck; st.prjc = null;
  Object.assign(g, { phase: "bid1", turn: (g.dealer + 1) % 4, asked: 0, bid: null, mode: null, trump: null, buyer: null, trick: [], lastTrick: null, won: [0, 0], ab: [0, 0], prj: [], tricks: 0, res: null, gnd: null });
  g.cnt = Object.fromEntries(g.order.map(u => [u, 5]));
}
async function startBal() {
  const ps = order();
  if (ps.length !== 4) return toast("البلوت تنلعب ٤ لاعبين (فريقين)");
  let ord = shuffle(ps); const round = (room.round || 0) + 1, names = {}; ps.forEach(u => names[u] = pname(u));
  if (ps.includes(room.balMate) && room.balMate !== room.host && ps.includes(room.host)) { const o = ps.filter(u => u !== room.host && u !== room.balMate); const r = [room.host, o[0], room.balMate, o[1]], s0 = Math.floor(Math.random() * 4); ord = r.map((_, i) => r[(i + s0) % 4]); }
  const g = { order: ord, dealer: 3, hand: 1, score: [0, 0], v: 1, winner: null, end: "" }, st = {};
  balDeal(g, st); g.last = "بدأ البلوت! الشراء يبدأ من @" + names[ord[g.turn]];
  BAL.st = st; BAL.processed = {};
  const b = writeBatch(db);
  ps.forEach(u => b.set(doc(db, "rooms", roomCode, "secrets", u), { round, role: "bal", hand: st.hands[u] }));
  b.set(doc(db, "rooms", roomCode, "hidden", "bal"), { round, ...st, processed: {} });
  b.update(roomRef(), { game: "bal", phase: "bal", round, roundPlayers: ps, names, bal: g, result: null });
  try { await b.commit(); } catch (e) { console.error(e); toast("ما قدرنا نبدأ البلوت"); }
}
async function balLoadHost() {
  if (BAL.st || !isHost()) return;
  const h = await getDoc(doc(db, "rooms", roomCode, "hidden", "bal")).catch(() => null);
  if (h?.exists() && h.data().round === room.round) { const d = h.data(); BAL.st = { hands: d.hands, deck: d.deck, prjc: d.prjc || null, viol: d.viol || [] }; BAL.processed = d.processed || {}; }
}
const balSort = (g, h) => [...h].sort((a, b) => "shdc".indexOf(bSuit(a)) - "shdc".indexOf(bSuit(b)) || bAbnat({ mode: "sun" }, b) - bAbnat({ mode: "sun" }, a) || ["7", "8", "9", "10", "J", "Q", "K", "A"].indexOf(bRank(b)) - ["7", "8", "9", "10", "J", "Q", "K", "A"].indexOf(bRank(a)));
function balFinalizeBid(g, st) {
  const b = g.bid; g.mode = b.mode; g.trump = b.mode === "hokm" ? b.suit : null; g.buyer = b.k;
  const ord = g.order;
  ord.forEach((u, k) => { const add = k === b.k ? [g.shown, ...st.deck.splice(0, 2)] : st.deck.splice(0, 3); st.hands[u] = [...st.hands[u], ...add]; });
  g.phase = "play"; g.turn = (g.dealer + 1) % 4; g.trick = []; g.ann = []; g.cnt = Object.fromEntries(ord.map(u => [u, 8]));
  g.mult = 1; const bt = teamOf(b.k);
  if (b.mode === "hokm" || (g.score[bt] > 100 && g.score[1 - bt] < 100)) { g.dbl = { s: 0, t0: g.turn }; g.phase = "dbl"; g.turn = (b.k + 1) % 4; } else delete g.dbl;
  // المشاريع تنحسب من الثمان أوراق وتنعلن بعد أول لمّة
  st.viol = [];
  st.prjc = ord.map((u, k) => ({ k, list: projects(g, st.hands[u]), baloot: g.mode === "hokm" && st.hands[u].includes("K" + g.trump) && st.hands[u].includes("Q" + g.trump) }));
  return [...ord];
}
function balAnnounce(g, st) {
  const best = [0, 1].map(t => Math.max(0, ...st.prjc.filter(p => teamOf(p.k) === t).flatMap(p => p.list.map(x => x.v * 10 + x.hi))));
  const win = best[0] === best[1] ? (best[0] ? [0, 1] : []) : [best[0] > best[1] ? 0 : 1];
  g.prj = [];
  st.prjc.forEach(p => { if (win.includes(teamOf(p.k))) p.list.forEach(x => g.prj.push({ team: teamOf(p.k), k: p.k, t: x.t })); });
  // أبناط المشاريع تدخل بالمقارنة (سرا ٢٠، خمسين ٥٠، مية ١٠٠) — البلوت ينعلن لحاله وقت ما تنلعب ثاني ورقة
  g.prj.forEach(x => g.ab[x.team] += { sira: 20, "50": 50, "100": 100, "400": 400 }[x.t]);
}
function balApply(u, mv, g, st) {
  const ord = g.order, k = ord.indexOf(u), who = atn(pname(u));
  if (k < 0 || g.winner != null) return null;
  if (g.phase === "res") {
    if (mv.type !== "kick" && !(mv.type === "play" && u === room.host)) return null;
    g.dealer = (g.dealer + 1) % 4; g.hand++; balDeal(g, st); g.last = `🃏 توزيعة جديدة · الشراء من ${atn(pname(ord[g.turn]))}`; g.v++; return [...ord];
  }
  let qd = null; try { qd = mv.color ? JSON.parse(mv.color).qayd : null; } catch (e) { qd = null; }
  if (mv.type === "play" && qd) {
    const tk = +qd.k;
    if (g.phase !== "play" || isBot(u) || !(tk >= 0 && tk < 4) || teamOf(tk) === teamOf(k)) return null;
    const hit = (st.viol || []).some(x => x.k === tk && x.t === qd.t), w = hit ? teamOf(k) : 1 - teamOf(k);
    const H = ord.map(x => [...(st.hands[x] || [])]);
    const all = g.ab[0] + g.ab[1] + H.flat().reduce((s2, c) => s2 + bAbnat(g, c), 0) + g.trick.reduce((s2, x) => s2 + bAbnat(g, x.c), 0) + 10;
    g.ab = [0, 0]; g.ab[w] = all; g.gnd = w; (g.prj || []).forEach(x => x.team = w); g.tricks = 8;
    ord.forEach(x => { st.hands[x] = []; g.cnt[x] = 0; }); g.trick = []; g.lastTrick = [];
    g.say = { k, t: "قيد" }; g.last = `${who} قيّد على ${atn(pname(ord[tk]))} ${hit ? "✅ صح، الجولة لفريقه" : "❌ غلط، الجولة للخصم"}`;
    const l0 = g.last; balEnd(g); g.last = l0 + " · " + g.last; g.v++; return [...ord];
  }
  if (k !== g.turn) return null;
  if (g.phase === "dbl") {
    const D = g.dbl || { s: 0, t0: (g.dealer + 1) % 4 }, NM = ["دبل", "ثري", "فور", "قهوة"];
    let b = null; try { b = mv.color ? JSON.parse(mv.color) : null; } catch (e) { b = null; }
    if (mv.type === "play" && b?.dbl && D.s < 4) {
      D.s++; g.mult = D.s === 4 ? 5 : D.s + 1; g.dbl = D; g.say = { k, t: NM[D.s - 1] };
      g.last = `${who} قال ${NM[D.s - 1]} ${D.s === 4 ? "☕ اللي يكسب التوزيعة ياخذ الصكة" : "✖️" + ar(g.mult)}`;
      if (D.s < 4) { g.turn = D.s % 2 ? g.buyer : (g.buyer + 1) % 4; g.v++; return [u]; }
    } else { g.last = `${who} قال بس${mv.type === "kick" ? " ⏰" : ""}`; g.say = { k, t: "بس" }; }
    g.phase = "play"; g.turn = D.t0; g.v++; return [u];
  }
  if (g.phase === "bid1" || g.phase === "bid2") {
    let b = null; try { b = mv.color ? JSON.parse(mv.color) : null; } catch (e) { return null; }
    const act = mv.type === "pass" || mv.type === "kick" ? "pass" : b?.bid;
    if (act === "sun" || act === "ashkal") {
      if (act === "ashkal" && g.bid?.mode === "sun") return null;
      g.bid = { k: act === "ashkal" ? (k + 2) % 4 : k, mode: "sun" };
      g.last = act === "ashkal" ? `${who} قال اشكل 🔁 · صن لخويه ${atn(pname(ord[(k + 2) % 4]))}` : `${who} اشترى صن ☀️`; g.say = { k, t: act === "ashkal" ? "اشكل 🔁" : "صن ☀️" };
      const ch = balFinalizeBid(g, st); g.v++; return ch;
    }
    if (act === "hokm") {
      if (g.bid) return null;
      const suit = g.phase === "bid1" ? bSuit(g.shown) : b.suit;
      if (!"shdc".includes(suit || "x") || (g.phase === "bid2" && suit === bSuit(g.shown))) return null;
      g.bid = { k, mode: "hokm", suit }; g.last = `${who} قال حكم ${SUIT_IC[suit]}`; g.say = { k, t: "حكم " + SUIT_IC[suit] };
    } else if (act === "pass") { g.last = `${who} قال بس${mv.type === "kick" ? " ⏰" : ""}`; g.say = { k, t: g.phase === "bid2" ? "ولا" : "بس" }; }
    else return null;
    g.asked++; g.turn = (g.turn + 1) % 4;
    if (g.asked >= 4) {
      if (g.bid) { const ch = balFinalizeBid(g, st); g.last += ` · المشتري ${atn(pname(ord[g.bid.k]))} حكم ${SUIT_IC[g.trump]}`; g.v++; return ch; }
      if (g.phase === "bid1") { g.phase = "bid2"; g.asked = 0; g.turn = (g.dealer + 1) % 4; g.last += " · الكل قال بس، الدور الثاني"; }
      else { g.dealer = (g.dealer + 1) % 4; balDeal(g, st); g.last = "الكل قال بس 🔄 تنعاد التوزيعة"; g.v++; return [...ord]; }
    }
    g.v++; return [u];
  }
  // اللعب
  const hand = st.hands[u] || [], ok = legal(g, k, hand);
  if (mv.type === "play" && /"sawa"/.test(mv.color || "")) {
    if (g.trick.length || g.tricks < 1 || g.tricks > 6 || isBot(u)) return null;
    const H = ord.map(x => [...(st.hands[x] || [])]), good = sawaOk(g, H, k), T = teamOf(k), w = good ? T : 1 - T;
    g.ab[w] += H.flat().reduce((s, c) => s + bAbnat(g, c), 0) + 10; g.gnd = w; g.won[w] += 8 - g.tricks; g.tricks = 8;
    ord.forEach(x => { st.hands[x] = []; g.cnt[x] = 0; }); g.trick = []; g.lastTrick = [];
    g.say = { k, t: "سوا" }; g.last = `${who} قال سوا ${good ? "✅ صح، اللمات الباقية لفريقه" : "❌ غلط، اللمات الباقية للخصم"}`;
    const l0 = g.last; balEnd(g); g.last = l0 + " · " + g.last; g.v++; return [...ord];
  }
  let card = mv.card;
  if (mv.type === "kick") card = ok[Math.floor(Math.random() * ok.length)];
  else if (mv.type !== "play" || !hand.includes(card) || (isBot(u) && !ok.includes(card))) return null;
  if (!ok.includes(card)) {
    const led = g.trick[0] ? bSuit(g.trick[0].c) : null;
    const t = led && bSuit(card) !== led && hand.some(c => bSuit(c) === led) ? "cut" : g.mode === "hokm" && bSuit(card) === g.trump ? "kbr" : g.mode === "hokm" ? "dq" : "cut";
    st.viol = [...(st.viol || []), { k, t, n: g.tricks }];
  }
  let dec = {}; try { dec = mv.color ? JSON.parse(mv.color) || {} : {}; } catch (e) { dec = {}; }
  const autoDec = isBot(u) || !!mv.auto;
  // المشاريع: لازم اللاعب يعلنها بنفسه مع أول ورقة له، وإلا تروح عليه
  if (g.tricks === 0 && st.prjc?.[k] && !st.prjc[k].done) {
    const p = st.prjc[k]; p.done = true;
    if (!autoDec) p.list = (p.list || []).filter(x => (dec.dec || []).includes(x.t));
    if (p.list.length) { g.ann = [...(g.ann || []), `${who}: ${p.list.map(x => PRJ_AR[x.t]).join(" و ")}`]; g.say = { k, t: "📣 " + p.list.map(x => PRJ_AR[x.t]).join(" و ") }; }
  }
  hand.splice(hand.indexOf(card), 1); st.hands[u] = hand; g.cnt[u] = hand.length;
  g.trick = [...g.trick, { k, c: card }];
  g.last = `${who} لعب ${card.slice(0, -1)}${SUIT_IC[bSuit(card)]}${mv.type === "kick" ? " ⏰" : ""}`;
  if (g.tricks === 0 && st.prjc?.[k]?.list?.length && !autoDec) g.last += ` · 📣 ${st.prjc[k].list.map(x => PRJ_AR[x.t]).join(" و ")}`;
  // البلوت: الشايب والبنت حق الحكم عند نفس اللاعب، ينعلن لما يلعب الثانية منهم
  const pb = st.prjc?.[k];
  if (pb?.baloot && g.mode === "hokm" && bSuit(card) === g.trump && (bRank(card) === "K" || bRank(card) === "Q") && !hand.includes("K" + g.trump) && !hand.includes("Q" + g.trump)) {
    pb.baloot = false;
    if (!autoDec && !dec.bal) { g.last += " · نسي يقول بلوت 🤦"; } else { g.prj = [...(g.prj || []), { team: teamOf(k), k, t: "baloot" }]; g.ab[teamOf(k)] += 20; g.last += " · 📣 بلوت!"; g.say = { k, t: "📣 بلوت" }; }
  }
  if (g.trick.length < 4) { g.turn = (k + 1) % 4; g.v++; return [u]; }
  const w = trickWinner(g, g.trick), t = teamOf(w);
  g.ab[t] += g.trick.reduce((s, x) => s + bAbnat(g, x.c), 0); g.won[t]++; g.tricks++;
  g.lastTrick = g.trick; g.lastWin = w; g.trick = []; g.turn = w;
  g.sawa = -1; if (g.tricks >= 1 && g.tricks <= 6) { try { if (sawaOk(g, ord.map(x => [...(st.hands[x] || [])]), w)) g.sawa = w; } catch (e) {} }
  g.last += ` · اللمّة لـ ${atn(pname(ord[w]))}`;
  if (g.tricks === 1) { balAnnounce(g, st); if (g.prj.length) g.last += " · 📣 " + g.prj.map(x => `${atn(pname(ord[x.k]))} ${PRJ_AR[x.t]}`).join("، "); }
  if (g.tricks === 8) { g.ab[t] += 10; g.gnd = t; balEnd(g); }
  g.v++; return [u];
}
function balEnd(g) {
  {
    let { pts, note } = scoreHand(g); const m = g.mult || 1;
    if (m > 1 && m < 5) { pts = pts.map(p => p * m); note = (note ? note + " · " : "") + "✖️" + ar(m); }
    g.score = [g.score[0] + pts[0], g.score[1] + pts[1]];
    if (m === 5) { const w = pts[0] === pts[1] ? teamOf(g.buyer) : pts[0] > pts[1] ? 0 : 1; g.score[w] = Math.max(g.score[w], BAL_WIN); note = (note ? note + " · " : "") + "☕ قهوة"; }
    const PA = { sira: 20, "50": 50, "100": 100, "400": 400, baloot: 20 }, prjAb = [0, 0], land = [0, 0];
    (g.prj || []).forEach(x => prjAb[x.team] += PA[x.t] || 0); if (g.gnd != null) land[g.gnd] = 10;
    g.res = { pts, note, ab: [0, 1].map(t => Math.max(0, g.ab[t] - prjAb[t] - land[t])), land, prj: prjAb, ebn: [...g.ab], mode: g.mode, buyer: g.buyer };
    g.hist = [...(g.hist || []), { p: pts, m: g.mode, x: m, n: note || "" }].slice(-40);
    g.last = `انتهت التوزيعة: ⟦${pts[0]}|${pts[1]}⟧${note ? " · " + note : ""}`;
    if (g.score[0] >= BAL_WIN || g.score[1] >= BAL_WIN) g.winner = g.score[0] === g.score[1] ? teamOf(g.buyer) : g.score[0] > g.score[1] ? 0 : 1;
    else g.phase = "res";
  }
}
function sawaOk(g, H, k0) {
  const T = teamOf(k0); let n = 0;
  const rec = (turn, trick) => {
    if (++n > 300000) throw 0;
    if (trick.length === 4) { const w = trickWinner(g, trick); if (teamOf(w) !== T) return false; return H.every(h => !h.length) || rec(w, []); }
    const hand = H[turn], mine = teamOf(turn) === T;
    for (const c of legal({ ...g, trick }, turn, hand)) {
      const i = hand.indexOf(c); hand.splice(i, 1); let r; try { r = rec((turn + 1) % 4, [...trick, { k: turn, c }]); } finally { hand.splice(i, 0, c); }
      if (mine && r) return true; if (!mine && !r) return false;
    }
    return !mine;
  };
  try { return rec(k0, []); } catch (e) { return false; }
}
async function balProcess(list) {
  if (!isHost() || room?.phase !== "bal") return;
  BAL.queue.push(...list);
  if (BAL.busy) return;
  BAL.busy = true;
  try {
    await balLoadHost();
    while (BAL.queue.length) {
      const { u, mv } = BAL.queue.shift();
      if (!BAL.st || mv.round !== room.round || (BAL.processed[u] || 0) >= mv.seq) continue;
      BAL.processed[u] = mv.seq;
      const g = JSON.parse(JSON.stringify(room.bal)), wasTurn = g.phase !== "res" && g.order[g.turn] === u;
      delete g.say;
      if (mv.type === "back") { if (g.auto?.[u]) { delete g.auto[u]; if (g.miss) g.miss[u] = 0; g.last = (g.last || "") + ` · 👋 رجع ${atn(pname(u))}`; g.v++; room.bal = g; await updateDoc(roomRef(), { bal: g }).catch(e => console.error(e)); } continue; }
      const changed = balApply(u, mv, g, BAL.st);
      if (!changed) continue;
      autoMark(g, u, mv, wasTurn);
      const b = writeBatch(db);
      changed.forEach(x => b.set(doc(db, "rooms", roomCode, "secrets", x), { round: room.round, role: "bal", hand: BAL.st.hands[x] || [] }));
      b.set(doc(db, "rooms", roomCode, "hidden", "bal"), { round: room.round, ...BAL.st, processed: BAL.processed });
      const upd = { bal: g, hb: serverTimestamp() }; ui.hbAt = Date.now();
      if (g.winner != null) {
        const scores = { ...(room.scores || {}) };
        g.order.filter((x, k) => teamOf(k) === g.winner).forEach(x => scores[x] = (scores[x] || 0) + 1);
        upd.scores = scores; upd.phase = "balend";
      }
      b.update(roomRef(), upd);
      const prev = room.bal, prevPhase = room.phase;
      room.bal = g; if (upd.phase) room.phase = upd.phase;
      try { await b.commit(); }
      catch (e) { room.bal = prev; room.phase = prevPhase; delete BAL.processed[u]; BAL.st = null; throw e; }
    }
  } catch (e) { console.error(e); BAL.busy = false; BAL.queue = []; setTimeout(() => resyncRoom("commit"), 800); return; }
  BAL.busy = false;
}
function balCleanup() {
  const g = room.bal; if (!g || g.winner != null || BAL.busy || ui.balCleaning) return;
  const gone = g.order.filter(u => !room.players[u] && !g.auto?.[u]);
  if (!gone.length) return;
  ui.balCleaning = true;
  const g2 = JSON.parse(JSON.stringify(g)); g2.v++;
  if (g.order.some(u => room.players[u] && !isBot(u))) { g2.auto = g2.auto || {}; gone.forEach(u => g2.auto[u] = 1); g2.last = `طلع ${gone.map(u => atn(pname(u))).join(" و ")} 🤖 وبوت يكمل عنه لين يرجع`; ui.balCleaning = true; setRoom({ bal: g2 }).catch(e => console.error(e)).finally(() => ui.balCleaning = false); return; }
  g2.end = "left"; g2.last = `طلع ${gone.map(u => atn(pname(u))).join(" و ")} من اللعبة، انتهى البلوت`;
  setRoom({ bal: g2, phase: "balend" }).catch(e => console.error(e)).finally(() => ui.balCleaning = false);
}
function watchBalMoves() {
  sub("umoves", onSnapshot(collection(db, "rooms", roomCode, "moves"), q => {
    const list = [];
    q.forEach(d => { const mv = d.data(); if (mv.round === room?.round && (BAL.processed[d.id] || 0) < mv.seq) list.push({ u: d.id, mv }); });
    list.sort((a, b) => a.mv.seq - b.mv.seq);
    if (list.length) balProcess(list);
  }, err));
}
async function balMove(type, card, extra) {
  const g = balState(); if (!g) return;
  ui.bWait = g.v; const v0 = g.v, rc = roomCode, mv = { round: room.round, seq: Date.now(), type, card: card || "", color: extra ? JSON.stringify(extra) : "" };
  setTimeout(() => { if (roomCode === rc && ui.bWait === v0 && room?.round === mv.round && room?.bal?.v === v0) setDoc(doc(db, "rooms", roomCode, "moves", me.uid), { ...mv, seq: Date.now() }).catch(() => {}); }, 4000);
  setTimeout(() => { if (roomCode === rc && ui.bWait === v0) { ui.bWait = null; resyncRoom("move"); render(false); } }, 9000);
  try { await setDoc(doc(db, "rooms", roomCode, "moves", me.uid), mv); }
  catch (e) { console.error(e); ui.bWait = null; toast("ما انرسلت الحركة، جرّب مرة ثانية"); }
  render(false);
}
function balTimeLeft(g) {
  if (!ui.bSeen || ui.bSeen.v !== g.v || ui.bSeen.round !== room.round) ui.bSeen = { v: g.v, round: room.round, t: Date.now() };
  return { dur: BAL_T, left: Math.max(0, BAL_T - (Date.now() - ui.bSeen.t) / 1000) };
}
function balTimerStart() {
  if (ui.bTimer) return;
  ui.bTimer = setInterval(() => {
    const g = balState();
    if (screen !== "room" || room?.phase !== "bal" || !g) { clearInterval(ui.bTimer); ui.bTimer = null; return; }
    if (g.winner != null) return;
    const { left } = balTimeLeft(g);
    const el = document.getElementById("bSec");
    if (el) { el.textContent = "⏱ " + ar(Math.ceil(left)); el.classList.toggle("hot", left <= 5); }
    if (left <= 0 && isHost() && ui.bKickV !== g.v) { ui.bKickV = g.v; const u = g.phase === "res" ? room.host : g.order[g.turn]; balProcess([{ u, mv: { round: room.round, seq: (BAL.processed[u] || 0) + 1, type: "kick" } }]); }
    const over = (Date.now() - ui.bSeen.t) / 1000 - BAL_T;
    if (over > 8 && ui.bStallV !== g.v) { ui.bStallV = g.v; if (isHost()) ui.bKickV = null; resyncRoom("stall"); }
  }, 500);
}
/* ================= جكارو ================= */
const JAK = { st: null, processed: {}, busy: false, queue: [] };
const jakState = () => room?.jak || null;
const jSeatU = (g, s) => Object.keys(g.seats || {}).find(u => g.seats[u] === s);
async function startJak() {
  const ps = order();
  if (ps.length !== 2 && ps.length !== 4) return toast("الجكارو تنلعب ٢ أو ٤ لاعبين");
  const ord = shuffle(ps), n = ord.length, seats = {}, pos = {};
  ord.forEach((u, k) => { const s = n === 2 ? k * 2 : k; seats[u] = s; pos[s] = [-1, -1, -1, -1]; });
  const deck = shuffle(jDeck()), hands = {};
  ord.forEach(u => hands[u] = deck.splice(0, 4));
  const round = (room.round || 0) + 1, names = {}; ps.forEach(u => names[u] = pname(u));
  const jak = { order: ord, seats, pos, duo: n === 2, turn: 0, deck: deck.length, deal: 1, shuf: 0, cnt: Object.fromEntries(ord.map(u => [u, 4])), top: null, last: "بدأت اللعبة! أول دور لـ " + atn(names[ord[0]]), v: 1, winner: null, end: "" };
  JAK.st = { deck, discard: [], hands }; JAK.processed = {};
  const b = writeBatch(db);
  ps.forEach(u => b.set(doc(db, "rooms", roomCode, "secrets", u), { round, role: "jak", hand: hands[u] || [] }));
  b.set(doc(db, "rooms", roomCode, "hidden", "jak"), { round, deck, discard: [], hands, processed: {} });
  b.update(roomRef(), { game: "jak", phase: "jak", round, roundPlayers: ps, names, jak, result: null });
  try { await b.commit(); } catch (e) { console.error(e); toast("ما قدرنا نبدأ الجكارو"); }
}
async function jakLoadHost() {
  if (JAK.st || !isHost()) return;
  const h = await getDoc(doc(db, "rooms", roomCode, "hidden", "jak")).catch(() => null);
  if (h?.exists() && h.data().round === room.round) { const d = h.data(); JAK.st = { deck: d.deck, discard: d.discard, hands: d.hands }; JAK.processed = d.processed || {}; }
}
function jakApply(u, mv, g, st) {
  const ord = g.order, k = ord.indexOf(u);
  if (k < 0 || k !== g.turn || g.winner != null) return null;
  const hand = st.hands[u] || [], s = g.seats[u], who = atn(pname(u));
  let card = mv.card, msg;
  const burnMe = g.burn?.u === u;
  if (mv.type === "kick") { card = hand[Math.floor(Math.random() * hand.length)]; msg = `${who} خلص وقته ⏰ وانحرقت ورقة`; }
  if (!card || !hand.includes(card)) return null;
  if (burnMe) {
    // انحرق عليه بالعشرة: هو يختار الورقة اللي تنحرق (أو تنحرق عشوائي إذا خلص وقته)
    if (mv.type !== "pass" && mv.type !== "kick") return null;
    if (mv.type === "pass") msg = `${who} حرق ورقة 🔥 وراح دوره`;
    g.burn = null;
  } else if (mv.type === "pass") {
    if (hand.some(c => jMoves(g, s, c).length)) return null;
    msg = `${who} ما عنده حركة، حرق ورقة 🔥`;
  } else if (mv.type === "play") {
    let m; try { m = JSON.parse(mv.color); } catch (e) { return null; }
    const res = jApply(g, s, card, m); if (!res) return null;
    if (res.m.t === "x") {
      // العشرة: اللي بعدك تنحرق له ورقة ويروح دوره
      const k1 = (k + 1) % ord.length, nu = ord[k1], nh = st.hands[nu] || [];
      hand.splice(hand.indexOf(card), 1); st.discard.push(card); st.hands[u] = hand; g.top = card;
      if (nu !== u && nh.length) {
        // اللي بعده يختار بنفسه وش يحرق (عنده ١٥ ثانية)
        g.burn = { u: nu, by: u }; g.turn = k1; g.cnt = jakCounts(g, st); g.deck = st.deck.length; g.dealt = "";
        g.last = `${who} لعب ${ar(10)} وحرق على ${atn(pname(nu))} 🔥 يختار ورقة يحرقها`; g.v = (g.v || 0) + 1;
        return [u];
      }
      const ch = jakAdvance(g, st, k1);
      g.last = `${who} لعب ${ar(10)} 🔥` + (g.dealt ? " · " + g.dealt : ""); g.v = (g.v || 0) + 1;
      return ch.length ? ch : [u];
    }
    const x = res.m, mine = x.a[0] === s, whose = mine ? "" : ` ${atn(pname(jSeatU(g, x.a[0])))}`;
    msg = x.t === "o" ? `${who} طلّع كورة 🟢`
      : x.t === "b" ? `${who} رجع ${ar(4)} لورا`
      : x.t === "s" ? `${who} بدّل مكانه مع ${atn(pname(jSeatU(g, x.b[0])))} 🔄`
      : x.t === "7" ? `${who} قسم السبعة ${ar(x.k)} و ${ar(7 - x.k)}`
      : `${who} مشّى${mine ? "" : " كورة" + whose} ${ar(x.k)}`;
    if (res.kills.length) msg += ` وضرب ${res.kills.map(([ks]) => atn(pname(jSeatU(g, ks)))).join(" و ")} 💥`;
    if (x.a[0] === s && g.pos[s][x.a[1]] >= 76 && x.t !== "s") msg += " ودخّل الدار 🏠";
  } else if (mv.type !== "kick") return null;
  hand.splice(hand.indexOf(card), 1); st.discard.push(card);
  st.hands[u] = hand;
  g.top = card;
  const w = jWinner(g); let ch = [];
  if (w != null) { g.winner = w; msg = `🏆 فاز ${jakTeamName(g, w)}!`; g.cnt = jakCounts(g, st); }
  else { ch = jakAdvance(g, st, k); if (g.dealt) msg += " · " + g.dealt; }
  g.last = msg; g.v = (g.v || 0) + 1;
  return ch.length ? ch : [u];
}
// مثل الواقع: كل واحد معه ٤ أوراق، يلعبها لين تخلص، وبعدين يتوزع ٤ جديدة للكل
// ولو ما بقى بالكومة ورق يكفي: تخبيص (نخلط المحروق ونرجعه للكومة)
const jakCounts = (g, st) => Object.fromEntries(g.order.map(u => [u, (st.hands[u] || []).length]));
function jakAdvance(g, st, from) {
  const ord = g.order, n = ord.length; let ch = [];
  g.dealt = "";
  let nx = -1;
  for (let i = 1; i <= n; i++) { const j = (from + i) % n; if ((st.hands[ord[j]] || []).length) { nx = j; break; } }
  if (nx < 0) {
    if (st.deck.length < 4 * n) { st.deck = shuffle([...st.deck, ...st.discard]); st.discard = []; g.shuf = (g.shuf || 0) + 1; g.dealt = "🔀 تخبّص الورق "; }
    // آخر توزيعة من الكومة تكون ٥ أوراق (مثل الواقع)
    const per = st.deck.length - 4 * n < 4 * n ? Math.min(5, Math.floor(st.deck.length / n)) : 4;
    ord.forEach(x => st.hands[x] = st.deck.splice(0, per));
    g.deal = (g.deal || 1) + 1; g.dealt += `🃏 توزّع ${ar(per)} أوراق جديدة للكل`;
    nx = (from + 1) % n; ch = [...ord];
  }
  g.turn = nx; g.deck = st.deck.length; g.cnt = jakCounts(g, st);
  return ch;
}
function jakTeamName(g, t) { return g.order.filter(u => jTeamOf(g, g.seats[u]) === t).map(u => atn(room?.names?.[u] || pname(u))).join(" و "); }
async function jakProcess(list) {
  if (!isHost() || room?.phase !== "jak") return;
  JAK.queue.push(...list);
  if (JAK.busy) return;
  JAK.busy = true;
  try {
    await jakLoadHost();
    while (JAK.queue.length) {
      const { u, mv } = JAK.queue.shift();
      if (!JAK.st || mv.round !== room.round || (JAK.processed[u] || 0) >= mv.seq) continue;
      JAK.processed[u] = mv.seq;
      const g = JSON.parse(JSON.stringify(room.jak)), wasTurn = (g.burn?.u || g.order[g.turn]) === u;
      if (mv.type === "back") { if (g.auto?.[u]) { delete g.auto[u]; if (g.miss) g.miss[u] = 0; g.last = (g.last || "") + ` · 👋 رجع ${atn(pname(u))}`; g.v++; room.jak = g; await updateDoc(roomRef(), { jak: g }).catch(e => console.error(e)); } continue; }
      const changed = jakApply(u, mv, g, JAK.st);
      if (!changed) continue;
      autoMark(g, u, mv, wasTurn);
      const b = writeBatch(db);
      changed.forEach(x => b.set(doc(db, "rooms", roomCode, "secrets", x), { round: room.round, role: "jak", hand: JAK.st.hands[x] }));
      b.set(doc(db, "rooms", roomCode, "hidden", "jak"), { round: room.round, ...JAK.st, processed: JAK.processed });
      const upd = { jak: g, hb: serverTimestamp() }; ui.hbAt = Date.now();
      if (g.winner != null) {
        const scores = { ...(room.scores || {}) };
        g.order.filter(x => jTeamOf(g, g.seats[x]) === g.winner).forEach(x => scores[x] = (scores[x] || 0) + 1);
        upd.scores = scores; upd.phase = "jakend";
      }
      b.update(roomRef(), upd);
      const prev = room.jak, prevPhase = room.phase;
      room.jak = g; if (upd.phase) room.phase = upd.phase;
      try { await b.commit(); }
      catch (e) { room.jak = prev; room.phase = prevPhase; delete JAK.processed[u]; JAK.st = null; throw e; }
    }
  } catch (e) { console.error(e); JAK.busy = false; JAK.queue = []; setTimeout(() => resyncRoom("commit"), 800); return; }
  JAK.busy = false;
}
// لو طلع لاعب نوقف اللعبة (الجكارو تحتاج الكل)
function jakCleanup() {
  const g = room.jak; if (!g || g.winner != null || JAK.busy || ui.jakCleaning) return;
  const gone = g.order.filter(u => !room.players[u] && !g.auto?.[u]);
  if (!gone.length) return;
  ui.jakCleaning = true;
  const g2 = JSON.parse(JSON.stringify(g)); g2.v++;
  if (g.order.some(u => room.players[u] && !isBot(u))) { g2.auto = g2.auto || {}; gone.forEach(u => g2.auto[u] = 1); g2.last = `طلع ${gone.map(u => atn(pname(u))).join(" و ")} 🤖 وبوت يكمل عنه لين يرجع`; ui.jakCleaning = true; setRoom({ jak: g2 }).catch(e => console.error(e)).finally(() => ui.jakCleaning = false); return; }
  g2.end = "left"; g2.last = `طلع ${gone.map(u => atn(pname(u))).join(" و ")} من اللعبة، انتهت الجولة`;
  setRoom({ jak: g2, phase: "jakend" }).catch(e => console.error(e)).finally(() => ui.jakCleaning = false);
}
function watchJakMoves() {
  sub("umoves", onSnapshot(collection(db, "rooms", roomCode, "moves"), q => {
    const list = [];
    q.forEach(d => { const mv = d.data(); if (mv.round === room?.round && (JAK.processed[d.id] || 0) < mv.seq) list.push({ u: d.id, mv }); });
    list.sort((a, b) => a.mv.seq - b.mv.seq);
    if (list.length) jakProcess(list);
  }, err));
}
async function jakMove(type, card, m) {
  const g = jakState(); if (!g) return;
  ui.jWait = g.v; const v0 = g.v, rc = roomCode, mv = { round: room.round, seq: Date.now(), type, card: card || "", color: m ? JSON.stringify(m) : "" };
  setTimeout(() => { if (roomCode === rc && ui.jWait === v0 && room?.round === mv.round && room?.jak?.v === v0) setDoc(doc(db, "rooms", roomCode, "moves", me.uid), { ...mv, seq: Date.now() }).catch(() => {}); }, 4000);
  setTimeout(() => { if (roomCode === rc && ui.jWait === v0) { ui.jWait = null; resyncRoom("move"); render(false); } }, 9000);
  try { await setDoc(doc(db, "rooms", roomCode, "moves", me.uid), mv); }
  catch (e) { console.error(e); ui.jWait = null; toast("ما انرسلت الحركة، جرّب مرة ثانية"); }
  render(false);
}
const JAK_T = 15;
function jakTimeLeft(g) {
  if (!ui.jSeen || ui.jSeen.v !== g.v || ui.jSeen.round !== room.round) ui.jSeen = { v: g.v, round: room.round, t: Date.now() };
  return { dur: JAK_T, left: Math.max(0, JAK_T - (Date.now() - ui.jSeen.t) / 1000) };
}
function jakTimerStart() {
  if (ui.jTimer) return;
  ui.jTimer = setInterval(() => {
    const g = jakState();
    if (screen !== "room" || room?.phase !== "jak" || !g) { clearInterval(ui.jTimer); ui.jTimer = null; return; }
    if (g.winner != null) return;
    const { left } = jakTimeLeft(g);
    const el = document.getElementById("jSec");
    if (el) { el.textContent = "⏱ " + ar(Math.ceil(left)); el.classList.toggle("hot", left <= 8); }
    if (left <= 0 && isHost() && ui.jKickV !== g.v) { ui.jKickV = g.v; const u = g.order[g.turn]; jakProcess([{ u, mv: { round: room.round, seq: (JAK.processed[u] || 0) + 1, type: "kick" } }]); }
    const over = (Date.now() - ui.jSeen.t) / 1000 - JAK_T;
    const uh = document.getElementById("jHost"); if (uh) uh.hidden = !(over > 12);
    if (over > 8 && ui.jStallV !== g.v) { ui.jStallV = g.v; if (isHost()) ui.jKickV = null; resyncRoom("stall"); }
  }, 500);
}
/* ================= ضومنة (المضيف يقرر) ================= */
// القوانين في domino.js. Firestore ما يقبل مصفوفة داخل مصفوفة، فالسلسلة تنحفظ نصوص "ab" ونرجعها أرقام وقت القراءة
const DOM = { st: null, processed: {}, busy: false, queue: [] };
const DOM_T = 20, DOM_NEXT = 6;
const domPack = g => ({ ...g, L: (g.L || []).map(p => "" + p[0] + p[1]), R: (g.R || []).map(p => "" + p[0] + p[1]), res: g.res ? { ...g.res, hands: (g.res.hands || []).map(h => h.join(",")) } : null });
const domUnpack = G => G && ({ ...G, L: (G.L || []).map(s => [+s[0], +s[1]]), R: (G.R || []).map(s => [+s[0], +s[1]]), res: G.res ? { ...G.res, hands: (G.res.hands || []).map(s => s ? s.split(",") : []) } : null });
const domState = () => room?.dom ? domUnpack(JSON.parse(JSON.stringify(room.dom))) : null;
const dTn = t => ar(t[0]) + "|" + ar(t[1]);
const domNm = u => atn(room?.names?.[u] || pname(u));
async function startDom() {
  const ps = order();
  if (ps.length !== 2 && ps.length !== 4) return toast("الضومنة تنلعب ٢ أو ٤ لاعبين");
  const ord = shuffle(ps), { g, hands } = dNewGame(ord, shuffle);
  const round = (room.round || 0) + 1, names = {}; ps.forEach(u => names[u] = pname(u));
  g.last = `بدأت اللعبة! يبدأ @${names[ord[g.turn]]} بالـ ${dTn(g.first)}`;
  DOM.st = { hands }; DOM.processed = {};
  const b = writeBatch(db);
  ord.forEach((u, k) => b.set(doc(db, "rooms", roomCode, "secrets", u), { round, role: "dom", hand: hands[k] }));
  b.set(doc(db, "rooms", roomCode, "hidden", "dom"), { round, hands: Object.fromEntries(ord.map((u, k) => [u, hands[k]])), processed: {} });
  b.update(roomRef(), { game: "dom", phase: "dom", round, roundPlayers: ps, names, dom: domPack(g), result: null });
  try { await b.commit(); } catch (e) { console.error(e); toast("ما قدرنا نبدأ الضومنة"); }
}
async function domLoadHost() {
  if (DOM.st || !isHost()) return;
  const h = await getDoc(doc(db, "rooms", roomCode, "hidden", "dom")).catch(() => null);
  if (h?.exists() && h.data().round === room.round) { const d = h.data(), ord = room.dom?.order || []; DOM.st = { hands: ord.map(u => [...(d.hands?.[u] || [])]) }; DOM.processed = d.processed || {}; }
}
async function domProcess(list) {
  if (!isHost() || room?.phase !== "dom") return;
  DOM.queue.push(...list);
  if (DOM.busy) return;
  DOM.busy = true;
  try {
    await domLoadHost();
    while (DOM.queue.length) {
      const { u, mv } = DOM.queue.shift();
      if (!DOM.st || mv.round !== room.round || room.phase !== "dom") continue;
      const g = domState(), ord = g.order, b = writeBatch(db);
      let changed = [];
      if (mv.type === "next") {
        // جولة جديدة بعد ما تبان النتيجة
        if (g.phase !== "res" || g.winner != null || g.hand !== mv.hand) continue;
        DOM.st.hands = dNextHand(g, shuffle); changed = [...ord];
        g.last = `🁢 الجولة ${ar(g.hand)}: يبدأ ${domNm(ord[g.turn])}`;
      } else {
        if ((DOM.processed[u] || 0) >= mv.seq) continue;
        DOM.processed[u] = mv.seq;
        const k = ord.indexOf(u), wasTurn = k === g.turn;
        if (mv.type === "back") { if (g.auto?.[u]) { delete g.auto[u]; if (g.miss) g.miss[u] = 0; g.last = (g.last || "") + ` · 👋 رجع ${domNm(u)}`; g.v++; room.dom = domPack(g); await updateDoc(roomRef(), { dom: room.dom }).catch(e => console.error(e)); } continue; }
        if (k < 0) continue;
        const m = mv.type === "play" ? { type: "play", t: mv.card, s: mv.color } : { type: mv.type };
        const info = dApply(g, DOM.st.hands, k, m);
        if (!info) continue;
        const who = domNm(u);
        g.last = info.pass ? (mv.type === "kick" ? `${who} خلص وقته ⏰ وباس` : `${who} باس ✋`) : `${who} نزّل ${dTn(info.t)}${mv.type === "kick" ? " ⏰" : ""}`;
        if (info.end) g.last = dResText(g, x => domNm(x));
        if (g.winner != null) g.last = `🏆 ${dTeamName(g, g.winner, x => domNm(x))} ${g.duo ? "فاز" : "فازوا"} بالضومنة!`;
        autoMark(g, u, mv, wasTurn);
        changed = [u];
      }
      changed.forEach(x => b.set(doc(db, "rooms", roomCode, "secrets", x), { round: room.round, role: "dom", hand: DOM.st.hands[ord.indexOf(x)] || [] }));
      b.set(doc(db, "rooms", roomCode, "hidden", "dom"), { round: room.round, hands: Object.fromEntries(ord.map((x, k) => [x, DOM.st.hands[k] || []])), processed: DOM.processed });
      const upd = { dom: domPack(g), hb: serverTimestamp() }; ui.hbAt = Date.now();
      if (g.winner != null) {
        const scores = { ...(room.scores || {}) };
        ord.forEach((x, k) => { if (dTeamOf(g, k) === g.winner) scores[x] = (scores[x] || 0) + 1; });
        upd.scores = scores; upd.phase = "domend";
      }
      b.update(roomRef(), upd);
      const prev = room.dom, prevPhase = room.phase;
      room.dom = upd.dom; if (upd.phase) room.phase = upd.phase;
      try { await b.commit(); }
      catch (e) { room.dom = prev; room.phase = prevPhase; if (u !== "__next") delete DOM.processed[u]; DOM.st = null; throw e; }
    }
  } catch (e) { console.error(e); DOM.busy = false; DOM.queue = []; setTimeout(() => resyncRoom("commit"), 800); return; }
  DOM.busy = false;
}
// لو طلع لاعب: بوت يكمل عنه، ولو ما بقى أحد حقيقي تنتهي
function domCleanup() {
  const g = domState(); if (!g || g.winner != null || DOM.busy || ui.domCleaning) return;
  const gone = g.order.filter(u => !room.players[u] && !g.auto?.[u]);
  if (!gone.length) return;
  ui.domCleaning = true;
  const g2 = JSON.parse(JSON.stringify(g)); g2.v++;
  const names = gone.map(u => domNm(u)).join(" و ");
  if (g.order.some(u => room.players[u] && !isBot(u))) { g2.auto = g2.auto || {}; gone.forEach(u => g2.auto[u] = 1); g2.last = `طلع ${names} 🤖 وبوت يكمل عنه لين يرجع`; setRoom({ dom: domPack(g2) }).finally(() => ui.domCleaning = false); return; }
  g2.end = "left"; g2.last = `طلع ${names} من اللعبة، انتهت`;
  setRoom({ dom: domPack(g2), phase: "domend" }).finally(() => ui.domCleaning = false);
}
function watchDomMoves() {
  sub("umoves", onSnapshot(collection(db, "rooms", roomCode, "moves"), q => {
    const list = [];
    q.forEach(d => { const mv = d.data(); if (mv.round === room?.round && (DOM.processed[d.id] || 0) < mv.seq) list.push({ u: d.id, mv }); });
    list.sort((a, b) => a.mv.seq - b.mv.seq);
    if (list.length) domProcess(list);
  }, err));
}
async function domMove(type, t, s) {
  const g = room?.dom; if (!g) return;
  ui.dWait = g.v; const v0 = g.v, rc = roomCode, mv = { round: room.round, seq: Date.now(), type, card: t || "", color: s || "" };
  setTimeout(() => { if (roomCode === rc && ui.dWait === v0 && room?.round === mv.round && room?.dom?.v === v0) setDoc(doc(db, "rooms", roomCode, "moves", me.uid), { ...mv, seq: Date.now() }).catch(() => {}); }, 4000);
  setTimeout(() => { if (roomCode === rc && ui.dWait === v0) { ui.dWait = null; resyncRoom("move"); render(false); } }, 9000);
  try { await setDoc(doc(db, "rooms", roomCode, "moves", me.uid), mv); }
  catch (e) { console.error(e); ui.dWait = null; toast("ما انرسلت الحركة، جرّب مرة ثانية"); }
  render(false);
}
function domTimeLeft(g) {
  if (!ui.dSeen || ui.dSeen.v !== g.v || ui.dSeen.round !== room.round) ui.dSeen = { v: g.v, round: room.round, t: Date.now() };
  const dur = g.phase === "res" ? DOM_NEXT : DOM_T;
  return { dur, left: Math.max(0, dur - (Date.now() - ui.dSeen.t) / 1000) };
}
function domTimerStart() {
  if (ui.dTimer) return;
  ui.dTimer = setInterval(() => {
    const g = room?.dom;
    if (screen !== "room" || room?.phase !== "dom" || !g) { clearInterval(ui.dTimer); ui.dTimer = null; return; }
    if (g.winner != null) return;
    const { left, dur } = domTimeLeft(g);
    const el = document.getElementById("dSec");
    if (el) { el.textContent = "⏱ " + ar(Math.ceil(left)); el.classList.toggle("hot", left <= 6 && g.phase === "play"); }
    if (left <= 0 && isHost() && ui.dKickV !== g.v) {
      ui.dKickV = g.v;
      if (g.phase === "res") domProcess([{ u: "__next", mv: { round: room.round, type: "next", hand: g.hand } }]);
      else { const u = g.order[g.turn]; domProcess([{ u, mv: { round: room.round, seq: (DOM.processed[u] || 0) + 1, type: "kick" } }]); }
    }
    const over = (Date.now() - ui.dSeen.t) / 1000 - dur;
    const uh = document.getElementById("dHost"); if (uh) uh.hidden = !(over > 12);
    if (over > 8 && ui.dStallV !== g.v) { ui.dStallV = g.v; if (isHost()) ui.dKickV = null; resyncRoom("stall"); }
  }, 500);
}
// نقاط الخبرة: كل ما تخلص جولة لعبت فيها
const END_PHASES = { balend: "bal", jakend: "jak", domend: "dom", kend: "kal", result: "imp", hres: "hhnj", unoend: "uno", mresult: "most", wres: "who", tres: "tf", dres: "draw", qres: "qad" };
/* ================= ملخص الجلسة ================= */
function trackSession() {
  if (!room || !roomCode) return;
  if (!ui.sess || ui.sess.room !== roomCode) ui.sess = { room: roomCode, start: Date.now(), rounds: new Set(), games: {}, names: {}, scores: {} };
  const s = ui.sess;
  Object.keys(room.players || {}).forEach(u => { s.names[u] = pname(u); });
  Object.entries(room.scores || {}).forEach(([u, p]) => { s.scores[u] = p; });
  const g = impVoid() ? null : END_PHASES[room.phase];
  if (g && ui.lateKey !== roomCode + ":" + room.round + ":" + room.phase) { const k = room.round + ":" + room.phase; if (!s.rounds.has(k)) { s.rounds.add(k); s.games[g] = (s.games[g] || 0) + 1; sessHighlight(s); const rk = roomCode + ":" + k; setTimeout(() => { if (roomCode && room && room.round + ":" + room.phase === k && ui.winShown !== rk) { ui.winShown = rk; openWinCard(true); } }, 1800); } }
}
// لحظات الجلسة: أطرف شي صار، عشان تطلع في صورة الستوري
function sessHighlight(s) {
  const r = room.result || {}, nm = u => atn(pname(u)), ph = room.phase;
  s.hl = s.hl || [];
  let h = null;
  if (ph === "result" && r.imps?.length) h = r.caught ? { w: 2, t: `🕵️ انكشف الدخيل ${r.imps.map(nm).join(" و ")}` } : { w: 3, t: `😈 ${r.imps.map(nm).join(" و ")} كان الدخيل ونجا منكم` };
  else if (ph === "tres" && room.teller) { const n = r.wrong?.length || 0; if (n >= 2) h = { w: 3, t: `🤥 ${nm(room.teller)} ضحك على ${ar(n)} منكم` }; }
  else if (ph === "dres" && r.word) {
    const got = Object.keys(r.got || {}).sort((a, b) => r.got[a] - r.got[b]);
    h = got.length ? { w: 1, t: `🎨 ${nm(got[0])} عرف رسمة «${r.word}» قبل الكل` } : { w: 3, t: `🎨 محد عرف رسمة ${nm(room.drawer)}: «${r.word}» 😂` };
    try { // نحفظ الرسمة اللي محد عرفها (أو آخر رسمة)
      if (DRAWS.strokes?.length && (!got.length || !s.drawing)) {
        const cv = document.createElement("canvas");
        paintCanvas(cv, DRAWS.strokes, 640);
        const img = new Image(); img.src = cv.toDataURL("image/png"); s.drawing = img; s.drawWord = r.word;
      }
    } catch (e) {}
  }
  else if (ph === "balend" && room.bal?.winner != null) h = { w: 2, t: `🃏 فريق ${(room.bal.order || []).filter((u, k) => teamOf(k) === room.bal.winner).map(u => atn(pname(u))).join(" و ")} فاز بالبلوت` };
  else if (ph === "jakend" && room.jak?.winner != null) h = { w: 2, t: `🎲 ${jakTeamName(room.jak, room.jak.winner)} فازوا بالجكارو` };
  else if (ph === "domend" && room.dom?.winner != null) { const dg = domState(); h = { w: 2, t: `🁫 ${dTeamName(dg, dg.winner, nm)} ${dg.duo ? "فاز" : "فازوا"} بالضومنة` }; }
  else if (ph === "unoend" && room.uno?.winner) h = { w: 2, t: `🃏 ${nm(room.uno.winner)} قهركم بالأونو` };
  else if (ph === "mresult" && room.prompt) { const top = topOf(r.tally || {}, roundPlayers()); if (top.length === 1) h = { w: 2, t: `👀 ${nm(top[0])} أكثر واحد ${room.prompt}` }; }
  else if (ph === "qres" && r.killer) h = r.caught ? { w: 2, t: `🕵️ انكشف ${nm(r.killer)} في قضية «${r.title}»` } : { w: 3, t: `😈 ${nm(r.killer)} كان ${r.bad} ونجا منكم` };
  else if (ph === "kend" && r.win) h = { w: 1, t: `🔤 فاز الفريق ${kTeamName(r.win)} في كمّل الكلمة` };
  if (h) s.hl.push({ ...h, i: s.hl.length });
}
const GAME_OF = { bal: "bal", jak: "jak", dom: "dom", imp: "imp", hhnj: "hhnj", uno: "uno", most: "most", who: "who", tf: "tf", draw: "draw", qad: "qad" };
function sessionData(s = ui.sess) {
  if (!s || !s.rounds.size) return null;
  const rows = Object.entries(s.names).map(([u, n]) => ({ u, n, p: s.scores[u] || 0 })).sort((x, y) => y.p - x.p);
  const mins = Math.max(1, Math.round((Date.now() - s.start) / 60000));
  const games = Object.entries(s.games).sort((x, y) => y[1] - x[1]).map(([g, c]) => `${GAMES[GAME_OF[g]] || g} (${ar(c)})`);
  const top = rows[0]?.p > 0 ? rows.filter(r => r.p === rows[0].p) : [];
  const low = rows.length > 1 && rows[rows.length - 1].p < (rows[0]?.p || 0) ? rows[rows.length - 1] : null;
  const dur = mins < 2 ? "دقيقة" : mins >= 60 ? `${ar(Math.floor(mins / 60))} ساعة${mins % 60 ? " و" + ar(mins % 60) + " دقيقة" : ""}` : `${ar(mins)} دقيقة`;
  return {
    game: "ملخص الجلسة 📊",
    head: top.length ? "ملك الجلسة 👑" : "جلسة حلوة 🔥",
    names: top.map(r => r.n),
    sub: [`الجولات: ${ar(s.rounds.size)} · المدة: ${dur}`, games.slice(0, 3).join(" · "), low ? `واللي يبيله تدريب: @${low.n} 😅` : ""].filter(Boolean).join("\n"),
    quote: "", img: s.drawing || null, imgSize: 300, imgAfter: true, imgCap: s.drawing ? `🎨 رسمة الجلسة: «${s.drawWord}»` : "",
    hl: (s.hl || []).slice().sort((a, b) => b.w - a.w || b.i - a.i).slice(0, 3).map(x => x.t),
    board: rows.slice(0, 6).map(r => ({ n: r.n, p: r.p }))
  };
}
async function openSummary(d) {
  if (!d) return toast("العبوا جولة أول 😄");
  document.getElementById("shareSheet")?.remove();
  const el = document.createElement("div");
  el.id = "shareSheet"; el.className = "sheet-bg"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", d.sheetTitle || "ملخص الجلسة");
  el.innerHTML = `<div class="sheet share-sheet"><b class="pf-name">${d.sheetTitle || "ملخص الجلسة 📊"}</b>
    <div class="share-prev" id="shPrev"><div class="spinner" aria-label="نجهز الصورة"></div></div>
    <button class="btn" id="shGo" disabled>شارك الصورة 📤</button>
    <button class="btn ghost" id="shLink">📎 انسخ رابط روق</button>
    <p class="hint" id="shHint">نجهز الصورة…</p>
    <button class="btn ghost" id="shX">إغلاق</button></div>`;
  document.body.appendChild(el);
  let url = null;
  const close = () => { el.remove(); if (url) URL.revokeObjectURL(url); };
  el.addEventListener("click", e => { if (e.target === el) close(); });
  el.querySelector("#shX").addEventListener("click", close);
  try {
    const blob = await makeShareImage(d);
    if (!el.isConnected) return;
    url = URL.createObjectURL(blob);
    el.querySelector("#shPrev").innerHTML = `<img class="share-img" src="${url}" alt="صورة ملخص الجلسة">`;
    const file = new File([blob], "rawq.jpg", { type: "image/jpeg" });
    const can = !!navigator.canShare?.({ files: [file] });
    const go = el.querySelector("#shGo"), hint = el.querySelector("#shHint");
    el.querySelector("#shLink")?.addEventListener("click", () => copyText(me?.username && !me.guest ? refLink() : appLink(), "انسخ الرابط، الصقه في السناب 📎"));
    hint.textContent = can ? "اضغط «شارك الصورة» واختر سناب 👻 أو «حفظ الصورة». وبعدها في السناب اضغط 📎 والصق الرابط، عشان اللي يشوف ستوريك يدخل على طول" : "اضغط مطوّل على الصورة واحفظها، ونزّلها ستوري.";
    if (can) { go.disabled = false; go.addEventListener("click", async () => { try { await navigator.share({ files: [file] }); } catch (e) { if (e?.name !== "AbortError") toast("احفظ الصورة وشاركها"); } }); }
    else go.remove();
  } catch (e) { console.error(e); el.querySelector("#shHint").textContent = "ما قدرنا نسوي الصورة"; }
}
/* ================= ملخص روق الشهري (مثل Spotify Wrapped) ================= */
const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const monKey = () => dayKey(Date.now()).slice(0, 7);
const monName = k => MONTHS[+String(k).slice(5, 7) - 1] || "";
function monUpdate(game, won) {
  const mk = monKey(), cur = me.mon?.m === mk ? me.mon : null, out = {};
  if (me.mon?.m && me.mon.m !== mk && me.mon.r) out.monPrev = me.mon;
  const m = cur ? JSON.parse(JSON.stringify(cur)) : { m: mk, r: 0, w: 0, g: {}, p: {}, d: [] };
  m.r++; if (won) m.w++; m.g[game] = (m.g[game] || 0) + 1;
  const day = +dayKey(Date.now()).slice(8); if (!m.d.includes(day)) m.d.push(day);
  (room?.roundPlayers || []).forEach(u => { if (u === me.uid || room.players?.[u]?.g) return; const o = m.p[u] || { c: 0, n: pname(u) }; o.c++; o.n = String(pname(u) || o.n).slice(0, 21); m.p[u] = o; });
  const ks = Object.keys(m.p); if (ks.length > 25) ks.sort((a, b) => m.p[a].c - m.p[b].c).slice(0, ks.length - 25).forEach(k => delete m.p[k]);
  out.mon = m; return out;
}
const WTITLE = { imp: ["المحقق 🕵️", "الدخيل الغامض 🎭"], most: ["نجم الشلة ⭐", "نجم الشلة ⭐"], kal: ["ملك الكلمات 🔤", "ملك الكلمات 🔤"], draw: ["فنان روق 🎨", "رسّام الشلة 🖍️"], uno: ["ملك الأونو 🃏", "صاحب الحظ 🃏"], jak: ["ملك الجكارو 🎲", "ملك الجكارو 🎲"], dom: ["ملك الضومنة 🁫", "ملك الضومنة 🁫"], hhnj: ["سريع البديهة ⚡", "سريع البديهة ⚡"], who: ["قارئ الأفكار 🔮", "قارئ الأفكار 🔮"], tf: ["كاشف الكذب 🤥", "ملك الكذب 🤥"], bal: ["ملك البلوت 🃏", "راعي البلوت 🃏"], qad: ["كبير المحققين 🔎", "المشتبه الأول 🔎"] };
function wrapData(m, mine = true) {
  if (!m?.r) return null;
  const games = Object.entries(m.g || {}).sort((a, b) => b[1] - a[1]), top = games[0], rate = m.w / m.r, days = (m.d || []).length;
  const pals = Object.values(m.p || {}).sort((a, b) => b.c - a.c);
  let title = top ? (WTITLE[top[0]] || ["لاعب روق 🎮"])[rate >= .45 ? 0 : 1] : "لاعب روق 🎮";
  if (m.r >= 30 && rate >= .6) title = "الأسطورة 👑"; else if (days >= 18) title = "مدمن روق 🔥";
  return { sheetTitle: `ملخص روق • ${monName(m.m)} 📊`, game: `ملخص روق • ${monName(m.m)}`, head: title, names: [me.username], quote: "",
    sub: [`🎮 لعبت ${ar(m.r)} جولة · 🏆 فزت ${ar(m.w)}`, top ? `❤️ لعبتك: ${GAMES[top[0]] || "روق"} (${ar(top[1])} جولة)` : "", pals[0] ? `👯 أكثر واحد لعبت معه: @${pals[0].n} (${ar(pals[0].c)} جولة)` : "", `📅 لعبت ${ar(days)} ${days > 2 && days < 11 ? "أيام" : "يوم"} هالشهر`].filter(Boolean).join("\n"),
    board: pals.slice(1, 4).map(x => ({ n: x.n, p: x.c })), boardTitle: "ربعك هالشهر" };
}
function openWrap(prev) { const d = wrapData(prev ? me.monPrev : (me.mon?.m === monKey() ? me.mon : null)); if (!d) return toast("العب كم جولة هالشهر وبيطلع ملخصك 😄"); openSummary(d); }
function wrapCheck(tries = 0) { const p = me?.monPrev; if (!p?.r || p.m === monKey() || store.get("wrapSeen", "") === p.m) return;
  if (document.querySelector(".sheet-bg")) { if (tries < 10) setTimeout(() => wrapCheck(tries + 1), 4000); return; }
  store.set("wrapSeen", p.m);
  setTimeout(() => { const el = sheet(`<div class="ref-gift"><span class="rg-ic" aria-hidden="true">📊</span><b class="pf-name">ملخصك لشهر ${monName(p.m)} جاهز 🎉</b><p class="hint">شوف وش لقبك، وكم لعبت، ومين أكثر واحد لعبت معه. وشاركه في السناب 👻</p><button class="btn" id="wrapGo">شوف ملخصي</button><button class="btn ghost" data-close>بعدين</button></div>`);
    el.querySelector("#wrapGo").addEventListener("click", () => { el.remove(); openWrap(true); }); }, 300); }
/* ================= سنتك في روق ٢٠٢٦ =================
   من stats (المجموع من أول ما بدأ روق في نوفمبر ٢٠٢٦، فكله ٢٠٢٦) ومن mon و monPrev. ما فيه حقول جديدة.
   تطلع من ١٥ ديسمبر لين ٧ يناير بتوقيت السعودية، وفي يناير ننقص جولات يناير (me.mon). من ٢٠٢٧ ySnap يحفظ مجموع أول السنة في stats.y0، فلسنة ٢٠٢٧ يكفي نغيّر YW إلى "2027" */
const YW = "2026", YW_MIN = 3;
const ywOn = () => { const d = dayKey(Date.now()); return d >= YW + "-12-15" && d <= (+YW + 1) + "-01-07"; };
const ywSeenKey = () => "ywSeen:" + me?.uid + ":" + (dayKey(Date.now()) >= YW + "-12-29" ? "b" : "a"); // ترجع البطاقة مرة ثانية آخر السنة
const rndN = n => n === 1 ? "جولة وحدة" : n === 2 ? "جولتين" : `${ar(n)} ${n % 100 >= 3 && n % 100 <= 10 ? "جولات" : "جولة"}`;
function yearStats() {
  if (!me?.uid || me.guest) return null;
  const s0 = me.stats || {}, b0 = [s0.y0, s0.yp].find(b => b?.y === YW); // b0: مجموع أول السنة (من ySnap)
  // b1: مجموع آخر السنة (ySnap أول جولة بالسنة الجاية). لو موجود نحسب منه كل شي، فالسهر وكلمة اليوم ما يروحون من البطاقة في يناير
  const b1 = [s0.y0, s0.yp].find(b => b?.y === String(+YW + 1)), s = b1 ? { ...Object.fromEntries(Object.entries(b1.g || {}).map(([k, v]) => ["g_" + k, v])), wins: b1.w || 0, night: b1.n || 0 } : s0;
  const after = !b1 && me.mon?.m > YW + "-12" ? me.mon : null;
  const games = Object.keys(GAMES).map(g => [g, (s["g_" + g] || 0) - (after?.g?.[g] || 0) - (b0?.g?.[g] || 0)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
  const r = games.reduce((n, x) => n + x[1], 0); if (r < YW_MIN) return null;
  const pals = {}; [me.monPrev, me.mon].forEach(m => { if (String(m?.m || "").startsWith(YW)) Object.entries(m.p || {}).forEach(([u, o]) => { pals[u] = { n: o.n, c: (pals[u]?.c || 0) + (o.c || 0) }; }); });
  return { r, w: Math.min(r, Math.max(0, (s.wins || 0) - (after?.w || 0) - (b0?.w || 0))), games, pal: Object.values(pals).sort((a, b) => b.c - a.c)[0], night: after ? 0 : (s.night || 0) - (b0?.n || 0), daily: after ? 0 : (s.g_daily || 0) - (b0?.g?.daily || 0) };
}
// أول جولة بالسنة الجديدة (من ٢٠٢٧): نحفظ مجموع اللي قبلها في stats.y0 (والقديم يروح yp) عشان «سنتك في روق» الجاية تنحسب من أول السنة.
// يركب مع نفس كتابة الجولة (ما فيه كتابة زيادة)، وننقص جولات السنة الجديدة اللي انلعبت قبل (mon/monPrev) لو كان التطبيق قديم عنده
function ySnap(s) {
  const y = dayKey(Date.now()).slice(0, 4); if (y <= "2026" || s.y0?.y === y) return;
  const sub = [me?.mon, me?.monPrev].filter(m => String(m?.m || "").startsWith(y)), g = {};
  Object.keys(s).forEach(k => { if (!k.startsWith("g_")) return; const n = (s[k] || 0) - sub.reduce((a, m) => a + (m.g?.[k.slice(2)] || 0), 0); if (n > 0) g[k.slice(2)] = n; });
  if (s.y0) s.yp = s.y0;
  s.y0 = { y, g, w: Math.max(0, (s.wins || 0) - sub.reduce((a, m) => a + (m.w || 0), 0)), n: s.night || 0 };
}
function yearData() {
  const y = yearStats(); if (!y) return null;
  const [g0, n0] = y.games[0], rate = y.w / y.r;
  const title = y.r >= 50 && rate >= .6 ? "الأسطورة 👑" : y.r >= 200 ? "مدمن روق 🔥" : (WTITLE[g0] || ["لاعب روق 🎮"])[rate >= .45 ? 0 : 1] || "لاعب روق 🎮";
  return { sheetTitle: `سنتك في روق ${ar(YW)} 🎉`, game: `سنتي في روق • ${ar(YW)}`, head: title, names: [me.username], quote: "",
    sub: [`🎮 لعبت ${rndN(y.r)}${y.w ? ` · 🏆 فزت ${ar(y.w)}` : ""}`, `❤️ لعبة السنة: ${GAMES[g0]} (${rndN(n0)})`, y.pal ? `👯 أكثر واحد لعبت معه: @${y.pal.n}` : "",
      y.night >= 3 ? `🌙 ${rndN(y.night)} بعد الساعة ٢ الليل` : "", y.daily >= 3 ? `📅 حليت كلمة اليوم ${ar(y.daily)} ${y.daily % 100 >= 3 && y.daily % 100 <= 10 ? "مرات" : "مرة"}` : ""].filter(Boolean).join("\n"),
    board: y.games.length > 1 ? y.games.slice(0, 3).map(([g, n]) => ({ t: GAMES[g], p: n })) : [], boardTitle: "أكثر ألعابي (كم جولة)" };
}
function openYear() { const d = yearData(); if (!d) return toast("العب كم جولة وتطلع لك سنتك 😄"); store.set(ywSeenKey(), 1); openSummary(d); if (screen === "home") render(false); }
function yearCard() {
  if (!ywOn() || store.get(ywSeenKey(), 0) || !yearStats()) return "";
  return `<button class="h-rank h-year" id="yearBtn"><span class="hr-ic" aria-hidden="true">🎉</span><span><b>سنتك في روق ${ar(YW)}</b><span class="hint">وش لقبك وكم لعبت؟ شوفها وشاركها 👻</span></span><span class="hr-go" aria-hidden="true">‹</span></button>`;
}
async function awardXp() {
  if (me?._q) { setTimeout(awardXp, 1500); return; } // ننتظر بيانات الحساب من السيرفر قبل نكتب
  if (!me?.uid || me.guest || !room || !roomCode) return;
  const myScore = room.scores?.[me.uid] || 0;
  if (!ui.xpBase || ui.xpBase.room !== roomCode) ui.xpBase = { room: roomCode, score: myScore, done: new Set() };
  const game = END_PHASES[room.phase];
  if (!game) { ui.xpBase.score = myScore; return; }
  const key = room.round + ":" + room.phase;
  if (ui.xpBase.done.has(key)) return;
  ui.xpBase.done.add(key); if (impVoid()) return;
  if (!(room.roundPlayers || []).includes(me.uid)) return;
  const gained = Math.max(0, myScore - ui.xpBase.score); ui.xpBase.score = myScore;
  const won = game === "bal" ? room.bal?.winner != null && teamOf((room.bal.order || []).indexOf(me.uid)) === room.bal.winner : game === "jak" ? room.jak?.winner != null && jTeamOf(room.jak, room.jak.seats?.[me.uid] ?? -1) === room.jak.winner : game === "dom" ? room.dom?.winner != null && dTeamOf(room.dom, (room.dom.order || []).indexOf(me.uid)) === room.dom.winner : game === "uno" ? room.uno?.winner === me.uid : game === "hhnj" ? !!room.result?.rows?.[me.uid]?.win : gained > 0;
  const base = Math.min(45, 10 + Math.min(gained, 4) * 5 + ((game === "uno" || game === "jak" || game === "dom") && won ? 15 : 0));
  const boost = vipOn(me) && !STAFF(me.username);
  const sahra = sahraOn() && (room.roundPlayers || []).some(u => u !== me.uid && !room.players?.[u]?.bot);
  const add = (boost ? Math.min(68, Math.round(base * 1.5)) : base) + (sahra ? SAHRA_XP : 0);
  const s = { ...(me.stats || {}) }; ySnap(s);
  s.games = (s.games || 0) + 1; s["g_" + game] = (s["g_" + game] || 0) + 1; if (room.public) s.pub = (s.pub || 0) + 1;
  if (won) { s.wins = (s.wins || 0) + 1; s["w_" + game] = (s["w_" + game] || 0) + 1; }
  if (won && T_GAMES.includes(game) && (room.roundPlayers || []).some(u => u !== me.uid && !room.players?.[u]?.bot)) {
    const wk = wkKey();
    if (s.wk?.k !== wk) { if (s.wk?.k) s.wkPrev = s.wk; s.wk = { k: wk, bal: 0, jak: 0, dom: 0 }; } else s.wk = { ...s.wk };
    s.wk[game] = (s.wk[game] || 0) + (isWkend() ? 2 : 1);
  }
  const h = new Date().getHours(); if (h >= 2 && h < 5) s.night = (s.night || 0) + 1;
  const tkWas = tkList().filter(x => x.done).map(x => x.id); s.tk = tkRound(s, game, won);
  const before = achGot(me.stats, me.xp, me.username).map(x => x.id), oldL = myLvl();
  const mu = monUpdate(game, won);
  try {
    const xpUpd = { xp: (me.xp || 0) + add, xpAt: serverTimestamp(), stats: s, ...mu };
    // النبضة تركب مع الخبرة (كتابة وحدة بدل ثنتين)، ولو انرفضت لأي سبب نكتب الخبرة لحالها والنبضة ترجع لوقتها
    if (me.guest) await updateDoc(doc(db, "users", me.uid), xpUpd);
    else await updateDoc(doc(db, "users", me.uid), { ...xpUpd, ...presence() }).catch(e => { ui.seenAt = 0; ui.playKey = null; return updateDoc(doc(db, "users", me.uid), xpUpd); });
    me.xp = (me.xp || 0) + add; me.stats = s; Object.assign(me, mu);
    maybeAskRating(won);
    setTimeout(maybeWelcomeOffer, 3500);
    setTimeout(async () => { if (room && !room.public && !isHost()) await pubNudge(); palNudge(); }, 6500);
    if (s.games <= 3) setTimeout(refCheck, 4000);
    const fresh = achGot(s, me.xp, me.username).filter(x => !before.includes(x.id));
    setTimeout(() => {
      toast(`+${ar(add)} خبرة ⭐${boost ? " (VIP ×١٫٥)" : ""}${sahra ? " 🌙 سهرة" : ""}`);
      if (myLvl() > oldL) setTimeout(() => toast(`🎉 وصلت المستوى ${ar(myLvl())}!`), 1400);
      fresh.forEach((x, i) => setTimeout(() => toast(`🎖️ إنجاز جديد: ${x.t}`), 2800 + i * 1400));
      const tkNew = tkList().find(x => x.done && !x.taken && !tkWas.includes(x.id));
      if (tkNew) setTimeout(() => toast("🎯 خلصت مهمة اليوم! جائزتك في الرئيسية"), 2800 + fresh.length * 1400);
    }, 600);
  } catch (e) { console.warn("xp", e); }
}
async function unoKick() {
  const uno = unoState(); if (!uno || !isHost()) return;
  const u = uno.order[uno.turn];
  await unoProcess([{ u, mv: { round: room.round, seq: (UNO.processed[u] || 0) + 1, type: "kick" } }]);
}
// سحب الورقة بالإصبع وإفلاتها في الوسط
function unoDragCard(b, tryPlay) {
  b.addEventListener("pointerdown", e => {
    if (e.button > 0) return;
    const r0 = b.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
    let ghost = null;
    const move = ev => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (!ghost) {
        if (Math.hypot(dx, dy) < 8) return;
        ghost = document.createElement("div"); ghost.className = "ughost"; ghost.innerHTML = b.innerHTML;
        ghost.style.cssText = `left:${r0.left}px;top:${r0.top}px;width:${r0.width}px;height:${r0.height}px`;
        document.body.appendChild(ghost); b.classList.add("lifted");
      }
      ev.preventDefault();
      ghost.style.transform = `translate(${dx}px,${dy}px) rotate(${Math.max(-14, Math.min(14, dx / 10))}deg) scale(1.12)`;
      const d = document.getElementById("uDisc")?.getBoundingClientRect();
      ghost.classList.toggle("over", !!d && ev.clientX > d.left - 40 && ev.clientX < d.right + 40 && ev.clientY > d.top - 50 && ev.clientY < d.bottom + 50);
    };
    const up = ev => {
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
      if (!ghost) return;
      ui.unoDragged = true; setTimeout(() => ui.unoDragged = false, 50);
      const d = document.getElementById("uDisc")?.getBoundingClientRect();
      const inside = d && ev.clientX > d.left - 40 && ev.clientX < d.right + 40 && ev.clientY > d.top - 50 && ev.clientY < d.bottom + 50;
      const ok = (inside || ev.clientY < sy - 110) && ev.type === "pointerup" && tryPlay(b.dataset.card);
      if (ok && d) {
        ghost.style.transition = "transform .22s ease-in, opacity .22s";
        ghost.style.transform = `translate(${d.left + d.width / 2 - r0.left - r0.width / 2}px,${d.top + d.height / 2 - r0.top - r0.height / 2}px) rotate(-8deg) scale(.95)`;
        ghost.style.opacity = "0"; setTimeout(() => ghost.remove(), 240);
      } else {
        ghost.style.transition = "transform .2s ease-out"; ghost.style.transform = "none";
        setTimeout(() => { ghost.remove(); b.classList.remove("lifted"); }, 200);
      }
    };
    window.addEventListener("pointermove", move, { passive: false }); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  });
}
function unoPickColor(card) {
  document.getElementById("uColor")?.remove();
  const el = document.createElement("div");
  el.id = "uColor"; el.className = "sheet-bg"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
  el.innerHTML = `<div class="sheet"><b class="pf-name">اختر اللون</b>
    <div class="ucolors">${Object.entries(UCOLORS).map(([k, c]) => `<button class="ucol" data-col="${k}" style="--c:${c.fill}">${c.name}</button>`).join("")}</div>
    <button class="btn ghost" id="ucX">إلغاء</button></div>`;
  document.body.appendChild(el);
  el.addEventListener("click", e => { if (e.target === el) el.remove(); });
  el.querySelector("#ucX").addEventListener("click", () => el.remove());
  el.querySelectorAll("[data-col]").forEach(b => b.addEventListener("click", () => { el.remove(); unoMove("play", card, b.dataset.col); }));
}

async function vote(target) {
  const v = { round: room.round, target };
  if (room.phase === "wv") v.i = room.wi || 0;
  try { await setDoc(doc(db, "rooms", roomCode, "votes", me.uid), v); }
  catch (e) { console.error(e); toast("ما انحسب صوتك، جرّب مرة ثانية"); }
}

// ---- الأجوبة السرية (مين قالها؟ و صح ولا خطأ): كل لاعب يكتب في priv، والمضيف بس يقراها ----
async function submitPriv(data) {
  try { await setDoc(doc(db, "rooms", roomCode, "priv", me.uid), { round: room.round, ...data }); return true; }
  catch (e) { console.error(e); toast("ما انرسل، جرّب مرة ثانية"); return false; }
}
function watchPriv() {
  sub("priv", onSnapshot(collection(db, "rooms", roomCode, "priv"), q => {
    if (!room || !isHost()) return;
    const ps = roundPlayers(), got = {};
    q.forEach(d => { const v = d.data(); if (v.round === room.round && ps.includes(d.id) && String(v.text || "").trim()) got[d.id] = v; });
    if (room.phase === "wq") {
      const n = Object.keys(got).length;
      if (n >= ps.length && n >= 2) whoReveal();
      else if (n !== (room.wDone || 0)) setRoom({ wDone: n });
    } else if (room.phase === "tw" && got[room.teller] && ui.tAdv !== room.round) {
      ui.tAdv = room.round;
      setRoom({ phase: "tv", tText: String(got[room.teller].text).trim().slice(0, 120) });
    }
  }, err));
}

// ---- مين قالها؟ (المضيف) ----
const WHOS = { deck: [], authors: null, round: 0 };
async function startWho() {
  const ps = order();
  if (ps.length < 3) return toast("تحتاجون ٣ لاعبين على الأقل");
  const names = {}; ps.forEach(u => names[u] = pname(u));
  WHOS.authors = null;
  await setRoom({ game: "who", phase: "wq", round: (room.round || 0) + 1, prompt: fresh("who", WHO), wDone: 0, wlist: [], wi: 0, wshow: false, wrev: [], roundPlayers: ps, names, result: null });
}
async function whoReveal() {
  if (ui.wBusy || room?.phase !== "wq") return; ui.wBusy = true;
  try {
    const snap = await getDocs(collection(db, "rooms", roomCode, "priv"));
    const ps = roundPlayers(), items = [];
    snap.forEach(d => { const v = d.data(), t = String(v.text || "").trim().slice(0, 100); if (v.round === room.round && ps.includes(d.id) && t) items.push({ u: d.id, t }); });
    if (items.length < 2) { toast("نحتاج جوابين على الأقل"); ui.wBusy = false; return; }
    const mixed = shuffle(items);
    WHOS.authors = mixed.map(x => x.u); WHOS.round = room.round;
    const b = writeBatch(db);
    b.set(doc(db, "rooms", roomCode, "hidden", "who"), { round: room.round, authors: WHOS.authors });
    b.update(roomRef(), { phase: "wv", wlist: mixed.map(x => x.t), wi: 0, wshow: false, wrev: [] });
    await b.commit();
  } catch (e) { console.error(e); toast("ما قدرنا نجيب الأجوبة"); }
  ui.wBusy = false;
}
async function whoAuthors() {
  if (WHOS.authors && WHOS.round === room.round) return WHOS.authors;
  const h = await getDoc(doc(db, "rooms", roomCode, "hidden", "who")).catch(() => null);
  if (h?.exists() && h.data().round === room.round) { WHOS.authors = h.data().authors; WHOS.round = room.round; return WHOS.authors; }
  return null;
}
function whoVotes() {
  const ps = roundPlayers(), out = {};
  Object.entries(votes).forEach(([u, v]) => { if (v.round === room.round && (v.i || 0) === (room.wi || 0) && ps.includes(u) && ps.includes(v.target)) out[u] = v.target; });
  return out;
}
async function whoShow() {
  if (ui.wBusy || room.wshow || !doOnce("who" + (room.wi || 0))) return; ui.wBusy = true;
  try {
    const authors = await whoAuthors();
    if (!authors) { ui.once = null; toast("ما قدرنا نكشف"); return; }
    const i = room.wi || 0, a = authors[i], vs = whoVotes();
    const right = [], tally = {}; let fooled = 0;
    Object.entries(vs).forEach(([u, t]) => { if (u === a) return; tally[t] = (tally[t] || 0) + 1; if (t === a) right.push(u); else fooled++; });
    const scores = { ...(room.scores || {}) };
    right.forEach(u => scores[u] = (scores[u] || 0) + 1);
    if (fooled) scores[a] = (scores[a] || 0) + fooled;
    const wrev = [...(room.wrev || [])];
    while (wrev.length < i) wrev.push(null);
    wrev[i] = { a, right, fooled, tally };
    await setRoom({ wshow: true, wrev, scores });
  } finally { ui.wBusy = false; }
}
// «أطرف جواب 😂» آخر الجولة: كل لاعب صوت واحد في نفس مكان الأصوات ("b" + رقم الجواب)، للضحك بس بدون نقاط
function whoFun() {
  const ps = roundPlayers(), rev = room.wrev || [], cnt = (room.wlist || []).map(() => 0); let mine = -1, n = 0;
  Object.entries(votes).forEach(([u, v]) => {
    const k = v.round === room.round && ps.includes(u) && /^b\d+$/.test(v.target) ? +v.target.slice(1) : -1;
    if (k < 0 || k >= cnt.length || rev[k]?.a === u) return; // جوابه هو ما ينحسب
    cnt[k]++; n++; if (u === me.uid) mine = k;
  });
  const max = Math.max(0, ...cnt);
  return { cnt, mine, n, top: cnt.map((c, k) => c && c === max ? k : -1).filter(k => k >= 0) };
}
function whoShareText() {
  const { top } = whoFun(), rev = room.wrev || [], url = appLink() + "?go=local" + (refOk() ? "&ref=" + encodeURIComponent(me.username.toLowerCase()) : "");
  return `🤔 مين قالها؟\n${room.prompt}\n\n${(room.wlist || []).map((t, k) => `${top.includes(k) ? "😂" : "▫️"} «${censor(t).replace(/\s+/g, " ")}»\n     ${rev[k] ? pname(rev[k].a) : "؟"}${top.includes(k) ? " (أطرف جواب)" : ""}`).join("\n")}\n\nالعبوها مع شلتكم في روق، بدون حساب:\n${url}`;
}
async function whoNext() {
  const i = (room.wi || 0) + 1;
  if (i >= (room.wlist || []).length) await setRoom({ phase: "wres" });
  else await setRoom({ wi: i, wshow: false });
}

// ---- صح ولا خطأ (المضيف) ----
async function startTf() {
  const ps = order();
  if (ps.length < 2) return toast("تحتاجون لاعبين على الأقل");
  const t = turnAfter(room.teller, room.tTurn, ps);
  const names = {}; ps.forEach(u => names[u] = pname(u));
  await setRoom({ game: "tf", phase: "tw", round: (room.round || 0) + 1, teller: ps[t], tTurn: t, tText: "", roundPlayers: ps, names, result: null });
}
async function tfReveal() {
  if (room.phase !== "tv" || !doOnce("tf")) return;
  try {
    const d = await getDoc(doc(db, "rooms", roomCode, "priv", room.teller));
    const v = d.exists() ? d.data() : null;
    if (!v || v.round !== room.round) { ui.once = null; return toast("ما لقينا الجملة"); }
    const truth = !!v.truth, ps = roundPlayers(), right = [], wrong = [];
    Object.entries(votes).forEach(([u, x]) => {
      if (x.round !== room.round || u === room.teller || !ps.includes(u) || (x.target !== "t" && x.target !== "f")) return;
      ((x.target === "t") === truth ? right : wrong).push(u);
    });
    const scores = { ...(room.scores || {}) };
    right.forEach(u => scores[u] = (scores[u] || 0) + 1);
    if (wrong.length) scores[room.teller] = (scores[room.teller] || 0) + wrong.length;
    const upd = { phase: "tres", result: { truth, right, wrong }, scores };
    try { await updateDoc(roomRef(), { ...upd, result: { ...upd.result, log: tfoAdd(tfoAll().p, room.teller, right, wrong) } }); }
    catch (e) { console.warn("tflog", e); await setRoom(upd); } // لو انرفض العد، النتيجة تطلع عادي وكل جوال يعد لحاله
  } catch (e) { console.error(e); ui.once = null; toast("ما قدرنا نكشف"); }
}
// «أقوى ممثل» و«كاشف الكذب» أونلاين: عد الغرفة من أول السهرة [خدع، تكلم، عرف، خمّن] لكل لاعب.
// المضيف يحطه داخل result.log، وكل جوال يحفظ نسخة (tfO) عشان لو تغيّر المضيف أو انعاد فتح الصفحة يكمّل العد
const tfoAll = () => { const t = store.get("tfO", null); return t?.p && t.room === roomCode && Date.now() - t.at < LT_MS ? t : { room: roomCode, r: 0, at: 0, p: {} }; };
function tfoAdd(p, teller, right, wrong) {
  const d = {}, at = u => d[u] = d[u] || [0, 0, 0, 0];
  Object.entries(p || {}).forEach(([u, v]) => { if (room.players?.[u]) d[u] = [0, 1, 2, 3].map(i => +v?.[i] || 0); });
  const a = at(teller); a[0] += wrong.length; a[1]++;
  right.forEach(u => { const b = at(u); b[2]++; b[3]++; }); wrong.forEach(u => at(u)[3]++);
  return d;
}
function tfoKeep() {
  const r = room.result, t = tfoAll();
  if (!r || !Array.isArray(r.right) || t.r === room.round) return; // هالجولة محسوبة
  store.set("tfO", { room: roomCode, r: room.round, at: Date.now(), p: r.log || tfoAdd(t.p, room.teller, r.right, r.wrong || []) });
}
const tfoRows = () => { const p = tfoAll().p; return order().filter(u => p[u]).map(u => { const [f, t, h, s] = [0, 1, 2, 3].map(i => +p[u][i] || 0); return { i: u, f, t, h, s }; }).filter(x => x.t || x.s).sort((a, b) => b.f - a.f || b.h - a.h); };

// ---- ارسم وخمّن ----
const DRAW_SECS = 80;
const DCOLORS = ["#1c1530", "#ef6f6c", "#f2b134", "#3fbf9a", "#5fb0f0", "#8f7bea", "#8a5a2b", "#ffffff"];
const DSIZES = [6, 14, 32];
const DRAWS = { deck: [], word: null, wRound: 0, seen: {}, queue: [], busy: false, ending: 0, strokes: [], sRound: 0, c: 0, w: 1, pushT: null, dirty: false, tick: null };
const drawKey = t => stripAl(normAr(t)).replace(/\s+/g, "");
// «قريب 🔥»: فرق حرف واحد (للكلمات من ٤ حروف وفوق)، أو قال كلمة كاملة من كلمتين، أو الكلمة وزيادة عليها
function oneOff(a, b) {
  if (Math.abs(a.length - b.length) > 1 || a === b) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
function drawNear(t, word) {
  const a = drawKey(t), b = drawKey(word); if (!a || a === b) return false;
  if (b.length >= 4 && oneOff(a, b)) return true;
  if (b.length >= 3 && a.includes(b)) return true;
  const ws = word.split(" ").map(drawKey).filter(x => x.length >= 3);
  return word.includes(" ") && t.split(/\s+/).some(x => ws.includes(drawKey(x)));
}
// تلميح: حرف ينكشف لما يبقى ٤٠ ثانية، وثاني لما يبقى ٢٠ (الكلمات القصيرة حرف واحد بس)
const DHINT_AT = [40, 20];
const dHintMax = word => { const n = word.replace(/ /g, "").length; return n < 3 ? 0 : n < 5 ? 1 : 2; };
function dHintAdd(word, l) { // مكان الحرف بدون حساب المسافات
  const c = [...word.replace(/ /g, "")], free = c.map((_, i) => i).filter(i => !l[i]);
  const i = pick(free.length > 1 ? free.filter(i => i) : free); // أول حرف أسهل تلميح، ما نكشفه
  return { ...l, [i]: c[i] };
}
function dMaskHtml(lens, l = {}) {
  let i = 0;
  return `<span class="dmask" role="img" aria-label="${esc(`الكلمة ${lens.map(ar).join(" و")} حروف` + Object.keys(l).map(k => `، الحرف ${ar(+k + 1)}: ${l[k]}`).join(""))}">${lens.map(n => `<span>${Array.from({ length: n }, () => { const c = l[i++]; return c ? `<i class="h">${esc(c)}</i>` : "<i></i>"; }).join("")}</span>`).join("")}</span>`;
}
const dHints = () => room?.dHint?.r === room?.round ? room.dHint.l || {} : {};
async function drawHint() { // المضيف يكشف الحرف للكل. لو ما انكتب (قواعد أو نت) اللعبة تكمّل عادي بدون تلميح
  const round = room.round, word = await drawWord().catch(() => null);
  if (!word || room?.phase !== "dq" || room.round !== round) return;
  const l = dHints(), n = Object.keys(l).length, secs = (room.deadline - Date.now()) / 1000;
  const due = Math.min(dHintMax(word), DHINT_AT.filter(x => secs <= x).length), k = roomCode + ":" + round + ":" + due;
  if (due <= n || DRAWS.hintK === k) return;
  DRAWS.hintK = k;
  let next = l; while (Object.keys(next).length < due) next = dHintAdd(word, next);
  updateDoc(roomRef(), { dHint: { r: round, l: next } }).catch(e => console.warn("dHint", e));
}
const encStrokes = st => st.map(k => `${k.c}.${k.w};${k.p.join(",")}`).join("|");
function decStrokes(s) {
  if (!s || typeof s !== "string") return [];
  return s.split("|").map(part => {
    const [h, pts] = part.split(";"); const [c, w] = (h || "").split(".").map(Number);
    const p = (pts || "").split(",").map(Number).filter(n => Number.isFinite(n)).map(n => Math.max(0, Math.min(1000, Math.round(n))));
    return { c: DCOLORS[c] ? c : 0, w: DSIZES[w] ? w : 1, p: p.length % 2 ? p.slice(0, -1) : p };
  }).filter(k => k.p.length >= 2);
}
function paintCanvas(cv = document.getElementById("dCanvas"), strokes = DRAWS.strokes, size) {
  if (!cv) return;
  const W = size || Math.max(1, Math.round(cv.clientWidth * (window.devicePixelRatio || 1)));
  if (cv.width !== W || cv.height !== W) { cv.width = W; cv.height = W; }
  const g = cv.getContext("2d"), k = W / 1000;
  g.fillStyle = "#fffaf0"; g.fillRect(0, 0, W, W);
  g.lineCap = "round"; g.lineJoin = "round";
  strokes.forEach(s => {
    g.strokeStyle = DCOLORS[s.c]; g.fillStyle = DCOLORS[s.c]; g.lineWidth = DSIZES[s.w] * k;
    const p = s.p;
    if (p.length === 2) { g.beginPath(); g.arc(p[0] * k, p[1] * k, DSIZES[s.w] * k / 2, 0, Math.PI * 2); g.fill(); return; }
    g.beginPath(); g.moveTo(p[0] * k, p[1] * k);
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i] * k, p[i + 1] * k);
    g.stroke();
  });
}
/* ---- إعادة الرسمة: تنرسم قدامك من جديد، وتطلع فيديو للسناب ---- */
function paintPartial(g, strokes, k, t) {
  const total = strokes.reduce((n, s) => n + Math.max(1, s.p.length / 2), 0); let left = total * t;
  g.lineCap = "round"; g.lineJoin = "round";
  for (const s of strokes) { if (left <= 0) break; const pts = s.p.length / 2, n = Math.min(pts, Math.ceil(left)); left -= pts;
    g.strokeStyle = DCOLORS[s.c]; g.fillStyle = DCOLORS[s.c]; g.lineWidth = DSIZES[s.w] * k; const p = s.p;
    if (p.length === 2) { g.beginPath(); g.arc(p[0] * k, p[1] * k, DSIZES[s.w] * k / 2, 0, Math.PI * 2); g.fill(); continue; }
    g.beginPath(); g.moveTo(p[0] * k, p[1] * k); for (let i = 1; i < n; i++) g.lineTo(p[i * 2] * k, p[i * 2 + 1] * k); g.stroke(); }
}
function replayDraw(cv = document.getElementById("dCanvas"), strokes = DRAWS.strokes, ms = 3500) {
  if (!cv || !strokes?.length) return; const W = cv.width, k = W / 1000, g = cv.getContext("2d"); let t0 = 0;
  const step = ts => { if (!cv.isConnected) return; if (!t0) t0 = ts; const t = Math.min(1, (ts - t0) / ms);
    g.fillStyle = "#fffaf0"; g.fillRect(0, 0, W, W); paintPartial(g, strokes, k, t); if (t < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
async function makeDrawVideo(strokes, word, drawer) {
  const W = 720, H = 1280, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  const types = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"], type = window.MediaRecorder && types.find(t => MediaRecorder.isTypeSupported?.(t));
  if (!type || !c.captureStream) throw new Error("no-rec");
  try { await document.fonts.load("80px Lalezar"); } catch (e) {}
  const DISP = "Lalezar, Tahoma, sans-serif", BODY = "'IBM Plex Sans Arabic', Tahoma, sans-serif", S = 600, X = 60, Y = 330, DRAW = 4200, HOLD = 1800;
  const frame = t => {
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#2b1f4d"); bg.addColorStop(1, "#140f24"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.direction = "rtl"; g.textAlign = "center"; g.fillStyle = "#f2b134"; g.font = `110px ${DISP}`; g.fillText("روق", W / 2, 150);
    g.fillStyle = "#f7f0e3"; g.font = `600 36px ${BODY}`; g.fillText("ارسم وخمّن 🎨", W / 2, 215);
    g.fillStyle = "#b8adcf"; g.font = `500 30px ${BODY}`; g.fillText(`رسمة @${drawer}`, W / 2, 275);
    g.save(); rr(g, X, Y, S, S, 36); g.clip(); g.fillStyle = "#fffaf0"; g.fillRect(X, Y, S, S); g.translate(X, Y); paintPartial(g, strokes, S / 1000, Math.min(1, t / DRAW)); g.restore();
    g.strokeStyle = "#f2b134"; g.lineWidth = 6; rr(g, X, Y, S, S, 36); g.stroke();
    if (t > DRAW) { const a = Math.min(1, (t - DRAW) / 400); g.globalAlpha = a; g.fillStyle = "#b8adcf"; g.font = `500 34px ${BODY}`; g.fillText("الكلمة كانت", W / 2, Y + S + 90);
      g.fillStyle = "#74d6b8"; g.font = `86px ${DISP}`; g.fillText(word, W / 2, Y + S + 190); g.globalAlpha = 1; }
    else { g.fillStyle = "#f7f0e3"; g.font = `80px ${DISP}`; g.fillText("وش هي؟ 🤔", W / 2, Y + S + 170); }
    g.fillStyle = "#f2b134"; g.font = `600 30px ${BODY}`; g.fillText("تعالوا العبوا معنا 👇", W / 2, H - 84); g.fillStyle = "#f7f0e3"; g.font = `500 28px ${BODY}`; g.direction = "ltr"; g.fillText(appLink().replace(/^https?:\/\//, "").replace(/\/$/, ""), W / 2, H - 40); g.direction = "rtl";
  };
  frame(0);
  const st = c.captureStream(30), rec = new MediaRecorder(st, { mimeType: type, videoBitsPerSecond: 2500000 }), chunks = [];
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  const done = new Promise(ok => rec.onstop = ok);
  rec.start(200); const t0 = performance.now();
  await new Promise(ok => { const step = () => { const t = performance.now() - t0; frame(t); if (t < DRAW + HOLD) requestAnimationFrame(step); else ok(); }; requestAnimationFrame(step); });
  rec.stop(); await done; st.getTracks().forEach(x => x.stop());
  return new Blob(chunks, { type: type.split(";")[0] });
}
async function openDrawVideo() {
  const strokes = JSON.parse(JSON.stringify(DRAWS.strokes || [])), word = room?.result?.word || "؟", drawer = pname(room?.drawer) || "";
  if (!strokes.length) return toast("ما فيه رسمة 😅");
  const el = sheet(`<div class="share-sheet"><b class="pf-name">فيديو الرسمة 🎬</b><div class="share-prev" id="dvPrev"><div class="spinner" aria-label="نجهز الفيديو"></div></div>
    <button class="btn" id="dvGo" disabled>شارك الفيديو 📤</button><p class="hint" id="dvHint">نسجل الفيديو… ثواني بس</p><button class="btn ghost" data-close>إغلاق</button></div>`);
  try {
    const blob = await makeDrawVideo(strokes, word, drawer); if (!el.isConnected) return;
    const url = URL.createObjectURL(blob), ext = blob.type.includes("mp4") ? "mp4" : "webm";
    el.querySelector("#dvPrev").innerHTML = `<video class="share-img" src="${url}" autoplay loop muted playsinline></video>`;
    const file = new File([blob], "rawq-draw." + ext, { type: blob.type }), can = !!navigator.canShare?.({ files: [file] }), b = el.querySelector("#dvGo");
    el.querySelector("#dvHint").textContent = can ? "اضغط «شارك الفيديو» واختر سناب 👻 أو «حفظ الفيديو»" : "اضغط مطوّل على الفيديو واحفظه";
    if (can) { b.disabled = false; b.addEventListener("click", async () => { try { await navigator.share({ files: [file] }); } catch (e) { if (e?.name !== "AbortError") toast("احفظ الفيديو وشاركه"); } }); } else b.remove();
  } catch (e) { console.error(e); if (el.isConnected) { el.querySelector("#dvPrev").innerHTML = ""; el.querySelector("#dvHint").textContent = "جوالك ما يدعم تسجيل الفيديو، شارك الصورة بدالها 📸"; el.querySelector("#dvGo").remove(); } }
}
function pushCanvas() {
  if (DRAWS.pushT) { DRAWS.dirty = true; return; }
  const s = encStrokes(DRAWS.strokes);
  if (s.length > 250000) { toast("اللوحة امتلت، امسح شوي"); return; }
  DRAWS.dirty = false;
  setDoc(doc(db, "rooms", roomCode, "canvas", "live"), { round: room.round, s }).catch(e => console.error(e));
  DRAWS.pushT = setTimeout(() => { DRAWS.pushT = null; if (DRAWS.dirty) pushCanvas(); }, 300); // كل ٣٠٠ms عشان الرسمة توصل ناعمة
}
function watchCanvas() {
  sub("dcanvas", onSnapshot(doc(db, "rooms", roomCode, "canvas", "live"), d => {
    const v = d.exists() ? d.data() : null;
    if (!v || !room || v.round !== room.round) return;
    const amDrawer = room.drawer === me.uid && room.phase === "dq";
    if (amDrawer && DRAWS.sRound === room.round) return; // الرسام عنده النسخة الأحدث
    const prev = DRAWS.strokes, next = decStrokes(v.s); DRAWS.strokes = next; DRAWS.sRound = room.round;
    animCanvas(prev, next);
    if (room.phase === "dres" && dgoKeep() === "new") render(false); // آخر الخطوط وصلت بعد ما خلصت الجولة
  }, err));
}
// اللي يتفرج: الخطوط الجديدة تنرسم قدامه بالتدريج بدل ما تطلع دفعة وحدة
const ptsOf = st => st.reduce((n, k) => n + k.p.length / 2, 0);
function animCanvas(prev, next) {
  const cv = document.getElementById("dCanvas"); if (!cv) return;
  cancelAnimationFrame(DRAWS.anim || 0);
  const same = prev.length <= next.length && prev.every((k, i) => i < prev.length - 1 ? k.p.length === next[i].p.length : k.p.length <= next[i].p.length);
  const from = same ? Math.min(DRAWS.shownPts ?? ptsOf(prev), ptsOf(prev)) : 0, to = ptsOf(next);
  if (!same || to - from < 2 || document.visibilityState !== "visible") { DRAWS.shownPts = to; return paintCanvas(cv, next); }
  if (!cv.width || cv.width !== Math.max(1, Math.round(cv.clientWidth * (window.devicePixelRatio || 1)))) paintCanvas(cv, []);
  const W = cv.width, k = W / 1000, g = cv.getContext("2d"); let t0 = 0;
  const step = ts => { if (!cv.isConnected || DRAWS.strokes !== next) return; if (!t0) t0 = ts;
    const t = Math.min(1, (ts - t0) / 280), n = from + (to - from) * t; DRAWS.shownPts = n;
    g.fillStyle = "#fffaf0"; g.fillRect(0, 0, W, W); paintPartial(g, next, k, n / to);
    if (t < 1) DRAWS.anim = requestAnimationFrame(step); };
  DRAWS.anim = requestAnimationFrame(step);
}
function bindDrawPad() {
  const cv = document.getElementById("dCanvas"); if (!cv) return;
  let cur = null, raf = 0;
  const pt = e => { const r = cv.getBoundingClientRect(); return [Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 1000), Math.round(Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) * 1000)]; };
  const repaint = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paintCanvas(cv); }); };
  cv.addEventListener("pointerdown", e => {
    if (room?.phase !== "dq" || room.drawer !== me.uid) return;
    e.preventDefault(); cv.setPointerCapture?.(e.pointerId);
    if (DRAWS.sRound !== room.round) { DRAWS.strokes = []; DRAWS.sRound = room.round; }
    cur = { c: DRAWS.c, w: DRAWS.w, p: pt(e) };
    DRAWS.strokes.push(cur); repaint(); pushCanvas();
  });
  cv.addEventListener("pointermove", e => {
    if (!cur) return; e.preventDefault();
    const [x, y] = pt(e), p = cur.p, lx = p[p.length - 2], ly = p[p.length - 1];
    if (Math.abs(x - lx) + Math.abs(y - ly) < 6) return;
    p.push(x, y); repaint(); pushCanvas();
  });
  const end = () => { if (cur) { cur = null; pushCanvas(); } };
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end); cv.addEventListener("pointerleave", end);
}
async function startDraw() {
  const ps = order();
  if (ps.length < 2) return toast("تحتاجون لاعبين على الأقل");
  const t = turnAfter(room.drawer, room.dTurn, ps), drawer = ps[t];
  const word = fresh("draw", DRAW), round = (room.round || 0) + 1;
  const names = {}; ps.forEach(u => names[u] = pname(u));
  DRAWS.word = word; DRAWS.wRound = round; DRAWS.seen = {}; DRAWS.queue = [];
  const b = writeBatch(db);
  b.set(doc(db, "rooms", roomCode, "secrets", drawer), { round, role: "draw", word });
  b.set(doc(db, "rooms", roomCode, "hidden", "draw"), { round, word });
  b.update(roomRef(), { game: "draw", phase: "dq", round, drawer, dTurn: t, deadline: Date.now() + DRAW_SECS * 1000, dMask: word.split(" ").map(x => x.length), dgot: {}, dfeed: [], roundPlayers: ps, names, result: null });
  try { await b.commit(); } catch (e) { console.error(e); toast("ما قدرنا نبدأ الجولة"); }
}
async function drawWord() {
  if (DRAWS.word && DRAWS.wRound === room.round) return DRAWS.word;
  const h = await getDoc(doc(db, "rooms", roomCode, "hidden", "draw")).catch(() => null);
  if (h?.exists() && h.data().round === room.round) { DRAWS.word = h.data().word; DRAWS.wRound = room.round; return DRAWS.word; }
  return null;
}
function watchGuesses() {
  sub("dguess", onSnapshot(collection(db, "rooms", roomCode, "guesses"), q => {
    const list = [];
    q.forEach(d => { const g = d.data(); if (g.round === room?.round && (DRAWS.seen[d.id] || 0) < g.seq) list.push({ u: d.id, g }); });
    if (list.length) drawProcess(list);
  }, err));
}
async function drawProcess(list) {
  if (!isHost() || room?.phase !== "dq") return;
  DRAWS.queue.push(...list);
  if (DRAWS.busy) return;
  DRAWS.busy = true;
  try {
    const word = await drawWord();
    while (word && DRAWS.queue.length && room?.phase === "dq") {
      const batch = DRAWS.queue.splice(0).sort((a, b) => a.g.seq - b.g.seq);
      const dgot = { ...(room.dgot || {}) }, ps = roundPlayers();
      let feed = [...(room.dfeed || [])], changed = false;
      batch.forEach(({ u, g }) => {
        if ((DRAWS.seen[u] || 0) >= g.seq) return;
        DRAWS.seen[u] = g.seq;
        if (u === room.drawer || dgot[u] || !ps.includes(u)) return;
        const t = cleanMsg(g.text).slice(0, 30); if (!t) return;
        if (drawKey(t) === drawKey(word)) { dgot[u] = Object.keys(dgot).length + 1; feed.push({ u, ok: true }); }
        else feed.push(drawNear(t, word) ? { u, t, near: 1 } : { u, t });
        changed = true;
      });
      if (!changed) continue;
      feed = feed.slice(-8);
      room.dgot = dgot; room.dfeed = feed;
      if (ps.filter(u => u !== room.drawer).every(u => dgot[u])) { await drawEnd(); break; }
      await updateDoc(roomRef(), { dgot, dfeed: feed });
    }
  } catch (e) { console.error(e); }
  DRAWS.busy = false;
}
async function drawEnd() {
  if (!isHost() || room?.phase !== "dq" || DRAWS.ending === room.round) return;
  DRAWS.ending = room.round;
  try {
    const word = await drawWord() || "؟";
    const dgot = room.dgot || {}, scores = { ...(room.scores || {}) };
    Object.entries(dgot).forEach(([u, r]) => scores[u] = (scores[u] || 0) + (r === 1 ? 3 : r === 2 ? 2 : 1));
    const n = Object.keys(dgot).length;
    if (n && room.drawer) scores[room.drawer] = (scores[room.drawer] || 0) + n;
    await updateDoc(roomRef(), { phase: "dres", dgot, dfeed: room.dfeed || [], result: { word, got: dgot }, scores });
  } catch (e) { console.error(e); DRAWS.ending = 0; toast("ما زبط، جرّب مرة ثانية"); }
}
// معرض السهرة أونلاين: كل جوال يحفظ الرسمات اللي شافها في هالغرفة (drO)، وما ينكتب شي بالسيرفر.
// r رقم الجولة، w الكلمة، d الرسام، nm يوزره وقتها (لو طلع)، g كم واحد عرفها، k الخطوط، b أطرف رسمة عندي
const dgoAll = () => { const t = store.get("drO", null); return Array.isArray(t?.l) && t.room === roomCode && Date.now() - t.at < LT_MS ? t : { room: roomCode, at: 0, l: [] }; };
function dgoSave(l) {
  while (l.length > 16 || (l.length > 1 && l.reduce((n, x) => n + x.k.length, 0) > 5e5)) l.shift(); // عشان ذاكرة الجوال ما تمتلي
  store.set("drO", { room: roomCode, at: Date.now(), l });
}
function dgoKeep() {
  const w = room.result?.word; if (!w || w === "؟" || !room.drawer || DRAWS.sRound !== room.round || !DRAWS.strokes.length) return "";
  const l = dgoAll().l, k = encStrokes(DRAWS.strokes), o = l.find(x => x.r === room.round);
  if (o) {
    if (o.k === k) return "";
    o.k = k; dgoSave(l); paintCanvas(V.querySelector(`[data-dgo="${o.r}"] canvas`), DRAWS.strokes); return "same";
  }
  dgoSave([...l, { r: room.round, w, d: room.drawer, nm: pname(room.drawer), g: Object.keys(room.result.got || {}).length, k }]); return "new";
}
const dgoName = u => room.players?.[u] ? pname(u) : dgoAll().l.findLast?.(x => x.d === u)?.nm || pname(u);
// رسّام السهرة أونلاين: أكثر واحد الناس عرفت رسماته، ولو تساووا فاللي رسم أقل
function dgoTop(rows) {
  const p = {}; rows.forEach(x => { const o = p[x.d] = p[x.d] || { i: x.d, n: 0, k: 0 }; o.n++; o.k += x.g; });
  const a = Object.values(p), k = Math.max(0, ...a.map(x => x.k)), n = Math.min(...a.filter(x => x.k === k).map(x => x.n));
  return { k, n, win: k ? a.filter(x => x.k === k && x.n === n) : [] };
}
const dgoGot = n => n === 0 ? "محد عرفها" : n === 1 ? "عرفها واحد" : n === 2 ? "عرفوها اثنين" : `عرفوها ${ar(n)}`;
const dgoNames = a => a.length > 3 ? `${ar(a.length)} لاعبين` : lAnd(a.map(x => dgoName(x.i)));
function dgoShareText() {
  const rows = dgoAll().l, t = dgoTop(rows), best = rows.find(x => x.b), url = appLink() + "?go=local" + (refOk() ? "&ref=" + encodeURIComponent(me.username.toLowerCase()) : "");
  return `🎨 معرض رسمات سهرتنا في روق\n\n${t.win.length ? `👑 رسّام السهرة: *${dgoNames(t.win)}*\n` : ""}${best ? `😂 أطرف رسمة: «${best.w}» من ${dgoName(best.d)}\n` : ""}\n${rows.slice(-12).map(x => `${x.g ? "✅" : "❌"} ${x.w} (${dgoName(x.d)})`).join("\n")}\n\nمين يرسم أحسن منكم؟ 😏 العبوها بجوال واحد وبدون حساب:\n${url}`;
}
function dgoHtml(rows) {
  const t = dgoTop(rows);
  return `<div class="card word pop ls-win"><span class="eyebrow">رسّام السهرة 🎨</span><span class="mid">${!t.win.length ? "محد عرف ولا رسمة 😂" : t.win.length > 3 ? `${ar(t.win.length)} لاعبين` : lAnd(t.win.map(x => `<span dir="ltr">${at(dgoName(x.i))}</span>`))}</span>${t.win.length ? `<span class="hint">${t.k === 1 ? "إجابة صح وحدة" : t.k === 2 ? "إجابتين صح" : t.k <= 10 ? `${ar(t.k)} إجابات صح` : `${ar(t.k)} إجابة صح`} على رسماته${t.win.length > 1 ? " (لكل واحد)" : ""}</span>` : ""}</div>
    <div class="field"><span class="label">وش أطرف رسمة؟ 😂 اضغط عليها وتنرسم من جديد</span>
    <div class="dg-grid">${[...rows].reverse().map(x => `<button class="dg-i" data-dgo="${x.r}" aria-pressed="${!!x.b}"><canvas aria-hidden="true"></canvas><b>${esc(x.w)}</b><small dir="ltr">${at(dgoName(x.d))}</small><small class="${x.g ? "ok" : ""}">${dgoGot(x.g)}</small></button>`).join("")}</div></div>
    ${room.public ? "" : `<button class="btn small" id="dgoImg">📸 شارك المعرض صورة</button>
    <button class="lob-wa d-wa ls-wa" id="dgoWa"><i>${ICO_WA}</i><span><b>أرسل المعرض بالواتساب</b><small>${refOk() ? "لقروب الشلة · وكل واحد جديد = VIP أسبوع لك 👑" : "لقروب الشلة، والرابط يفتح اللعب على طول"}</small></span></button>`}`;
}
function dgoBind() {
  dgoAll().l.forEach(x => paintCanvas(V.querySelector(`[data-dgo="${x.r}"] canvas`), decStrokes(x.k)));
  onAll("[data-dgo]", b => {
    const n = +b.dataset.dgo, l = dgoAll().l, x = l.find(o => o.r === n), was = x?.b; if (!x) return;
    l.forEach(o => delete o.b); if (!was) x.b = 1; dgoSave(l);
    V.querySelectorAll("[data-dgo]").forEach(e => e.setAttribute("aria-pressed", +e.dataset.dgo === n && !was));
    const cv = b.querySelector("canvas"); if (!was && !(Date.now() - (cv._t || 0) < 2200)) { cv._t = Date.now(); replayDraw(cv, decStrokes(x.k), 2000); }
  });
  on("dgoImg", "click", () => { const rows = dgoAll().l.map((x, n) => ({ ...x, n })), t = dgoTop(rows); dgShare(rows, dgoName, t.win.length ? `🎨 رسّام السهرة: ${dgoNames(t.win)}` : "محد عرف ولا رسمة 😂"); });
  on("dgoWa", "click", () => { const u = "https://wa.me/?text=" + encodeURIComponent(dgoShareText()), w = window.open(u, "_blank"); if (!w) location.href = u; });
}
async function sendGuess(text) {
  const t = cleanMsg(text).slice(0, 30); if (!t) return;
  if (botBad(t)) { await botWarn(t); return; }
  ui.gSeq = Math.max(Date.now(), (ui.gSeq || 0) + 1);
  try { await setDoc(doc(db, "rooms", roomCode, "guesses", me.uid), { round: room.round, text: t, seq: ui.gSeq }); }
  catch (e) { console.error(e); toast("ما انرسل تخمينك"); }
}
function drawTick() {
  if (screen !== "room" || room?.phase !== "dq") { clearInterval(DRAWS.tick); DRAWS.tick = null; return; }
  const ms = room.deadline - Date.now(), left = Math.max(0, Math.ceil(ms / 1000));
  const bar = document.getElementById("dBar"), lt = document.getElementById("dLeft");
  if (bar) bar.style.transform = `scaleX(${Math.max(0, Math.min(1, ms / (DRAW_SECS * 1000)))})`;
  if (lt) { lt.textContent = ar(left); lt.classList.toggle("low", left <= 10); }
  if (isHost() && ms > 0 && left <= DHINT_AT[0]) drawHint();
  if (isHost() && ms < -1200) drawEnd();
}

/* ================= كمّل الكلمة (فريقين) ================= */
const KAL = { deck: [], word: null, wIdx: -1, seen: {}, busy: false, tick: null, adv: 0 };
const kn = s => String(s || "").replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/\s+/g, "").trim();
const kTeamName = t => t === "r" ? "الأحمر" : "الأزرق";
function kTeamsNow(base = room.kTeams || {}) {
  const ps = order(), teams = {};
  let r = 0, b = 0;
  ps.forEach(u => { if (base[u] === "r" || base[u] === "b") { teams[u] = base[u]; base[u] === "r" ? r++ : b++; } });
  ps.forEach(u => { if (!teams[u]) { teams[u] = r <= b ? "r" : "b"; teams[u] === "r" ? r++ : b++; } });
  return teams;
}
const kMembers = (teams, t) => order().filter(u => teams[u] === t);
// فوز السهرة بين الفريقين (room.k.ser): يكمّل لو نفس الفرق بالضبط، ويبدأ من جديد لو تغيّر أحد أو بعد ١٢ ساعة
function kSer(teams) {
  const key = ["r", "b"].map(t => kMembers(teams, t).sort().join(",")).join("|"), x = room.k?.ser;
  return x && x.k === key && Date.now() - x.at < LT_MS ? x : { k: key, at: 0, r: 0, b: 0 };
}
const kStars = k => { const a = Object.entries(k.st || {}).map(([u, x]) => ({ u, ...x })), m = Math.max(0, ...a.map(x => x.p)); return m ? a.filter(x => x.p === m) : []; };
// rem: ثأر بنفس فرق الجولة اللي خلصت، والفريق الثاني يبدأ أول
async function startKal(rem) {
  const teams = kTeamsNow(rem ? { ...room.k?.teams } : undefined);
  if (!kMembers(teams, "r").length || !kMembers(teams, "b").length) return toast("لازم يكون في كل فريق لاعب واحد على الأقل");
  const n = [10, 15, 20].includes(room.kWords) ? room.kWords : 10, secs = [10, 15, 20, 30].includes(room.kSecs) ? room.kSecs : 15;
  const names = {}; order().forEach(u => names[u] = pname(u));
  // st: لكل لاعب نقاطه p وكم كلمة كمّلها w. shot: أقوى لقطة (كلمة كاملة وباقي أكثر حروف)
  await kalWord({ n, secs, idx: 0, pts: { r: 0, b: 0 }, won: { r: 0, b: 0 }, ti: { r: -1, b: -1 }, teams, names, first: rem && room.k?.first !== "b" ? "b" : "r", st: {}, shot: null, ser: kSer(teams) });
}
async function kalWord(base) {
  const word = fresh("kal", KALIMA), L = [...word];
  const hideN = Math.max(2, Math.min(L.length - 1, Math.round(L.length * 0.6)));
  const hide = new Set(shuffle(L.map((_, i) => i)).slice(0, hideN));
  const mask = L.map((c, i) => hide.has(i) ? "" : c);
  const idx = base.idx + 1, team = (idx % 2 === 1) === (base.first !== "b") ? "r" : "b";
  const ti = { ...base.ti }; const mem = kMembers(base.teams, team);
  ti[team] = (ti[team] + 1) % mem.length;
  const round = (room.round || 0) + 1;
  KAL.word = word; KAL.wIdx = idx; KAL.seen = {};
  const k = { ...base, idx, len: L.length, mask, team, ti, turn: mem[ti[team]], deadline: Date.now() + base.secs * 1000, feed: [], miss: 0 };
  const b = writeBatch(db);
  b.set(doc(db, "rooms", roomCode, "hidden", "kal"), { idx, word });
  b.update(roomRef(), { game: "kal", phase: "kq", round, k, roundPlayers: order(), names: base.names, result: null });
  try { await b.commit(); } catch (e) { console.error(e); toast("ما قدرنا نبدأ"); }
}
async function kalWordGet() {
  if (KAL.word && KAL.wIdx === room.k?.idx) return KAL.word;
  const h = await getDoc(doc(db, "rooms", roomCode, "hidden", "kal")).catch(() => null);
  if (h?.exists() && h.data().idx === room.k?.idx) { KAL.word = h.data().word; KAL.wIdx = h.data().idx; return KAL.word; }
  return null;
}
function kalNextTurn(k) {
  const team = k.team === "r" ? "b" : "r", mem = kMembers(k.teams, team);
  const ti = { ...k.ti }; ti[team] = (ti[team] + 1) % Math.max(1, mem.length);
  return { ...k, team, ti, turn: mem[ti[team]] || k.turn, deadline: Date.now() + k.secs * 1000 };
}
function watchKalMoves() {
  sub("kmoves", onSnapshot(collection(db, "rooms", roomCode, "kmoves"), q => {
    q.forEach(d => { const m = d.data(); if (m.round === room?.round && d.id === room?.k?.turn && (KAL.seen[d.id] || 0) < m.seq) { KAL.seen[d.id] = m.seq; kalProcess(d.id, m.t); } });
  }, err));
}
// محد عرفها: بعد ٤ أدوار ورا بعض بدون فايدة ينكشف حرف لحاله بدون نقاط، ولو الحرف يكمّل الكلمة تنكشف كلها وما ياخذها أحد
const KAL_STUCK = 4;
function kalFree(k, L) {
  const hid = L.map((_, i) => i).filter(i => !k.mask[i]), l = kn(L[pick(hid)]), same = hid.filter(i => kn(L[i]) === l);
  if (same.length === hid.length) return false;
  same.forEach(i => k.mask[i] = L[i]);
  k.feed = [...k.feed, { u: k.turn, team: k.team, free: L[same[0]] }].slice(-6); k.miss = 0;
  return true;
}
async function kalProcess(u, text, timeout) {
  if (!isHost() || room?.phase !== "kq" || KAL.busy) return;
  KAL.busy = true;
  try {
    const word = await kalWordGet(); if (!word) return;
    let k = { ...room.k, mask: [...room.k.mask], pts: { ...room.k.pts }, feed: [...(room.k.feed || [])] };
    const L = [...word], t = cleanMsg(text || "").slice(0, 20), team = k.team;
    let entry = { u, team }; const was = k.pts[team];
    if (timeout) entry.to = 1;
    else if ([...kn(t)].length === 1) {
      const l = kn(t); let got = 0;
      L.forEach((c, i) => { if (!k.mask[i] && kn(c) === l) { k.mask[i] = c; got++; } });
      entry.l = t; entry.ok = got > 0; k.pts[team] += got;
    } else {
      const w = kn(word), g = kn(t);
      const ok = g === w || "ال" + g === w || g === "ال" + w;
      entry.w = t; entry.ok = ok;
      if (ok) { const left = k.mask.filter(x => !x).length; k.pts[team] += left + 3; k.mask = L; entry.full = 1; if (left > 1 && left > (k.shot?.h || 0)) k.shot = { u, w: word, h: left }; }
    }
    k.feed = [...k.feed, entry].slice(-6); k.miss = entry.ok ? 0 : (k.miss || 0) + 1;
    const done = k.mask.every(Boolean); if (done && !entry.full) k.pts[team] += 3;
    if (k.pts[team] > was) { const o = k.st?.[u] || { p: 0, w: 0 }; k.st = { ...k.st, [u]: { p: o.p + k.pts[team] - was, w: o.w + (done ? 1 : 0) } }; }
    if (done) {
      k.won = { ...k.won, [team]: (k.won[team] || 0) + 1 };
      await updateDoc(roomRef(), { phase: "kres", k, result: { word, team, u } });
    } else if (k.miss >= KAL_STUCK && !kalFree(k, L)) {
      await updateDoc(roomRef(), { phase: "kres", k, result: { word, team: "", u: "" } });
    } else {
      k = kalNextTurn(k);
      await updateDoc(roomRef(), { k, round: (room.round || 0) + 1, kx: (room.kx || 0) + 1 }); // kx: أدوار كمّل الكلمة (ما تنحسب جولات بالعرض)
    }
  } catch (e) { console.error(e); }
  finally { KAL.busy = false; }
}
async function kalNext() {
  if (!isHost() || room?.phase !== "kres") return;
  const k = room.k;
  if (k.idx >= k.n) {
    const win = k.pts.r === k.pts.b ? "" : k.pts.r > k.pts.b ? "r" : "b";
    const scores = { ...(room.scores || {}) };
    if (win) kMembers(k.teams, win).forEach(u => scores[u] = (scores[u] || 0) + 1);
    const ser = k.ser && win ? { ...k.ser, at: Date.now(), [win]: k.ser[win] + 1 } : k.ser || null;
    return setRoom({ phase: "kend", result: { win }, scores, k: { ...k, ser } });
  }
  await kalWord(k);
}
async function sendKal(text) {
  const t = cleanMsg(text).slice(0, 20); if (!t) return;
  if (botBad(t)) { await botWarn(t); return; }
  ui.kSeq = Math.max(Date.now(), (ui.kSeq || 0) + 1);
  try { await setDoc(doc(db, "rooms", roomCode, "kmoves", me.uid), { round: room.round, t, seq: ui.kSeq }); }
  catch (e) { console.error(e); toast("ما انرسل، جرّب مرة ثانية"); }
}
function kalTick() {
  if (screen !== "room" || room?.phase !== "kq") { clearInterval(KAL.tick); KAL.tick = null; return; }
  const k = room.k, ms = k.deadline - Date.now(), left = Math.max(0, Math.ceil(ms / 1000));
  const bar = document.getElementById("kBar"), lt = document.getElementById("kLeft");
  if (bar) bar.style.transform = `scaleX(${Math.max(0, Math.min(1, ms / (k.secs * 1000)))})`;
  if (lt) { lt.textContent = ar(left); lt.classList.toggle("low", left <= 5); }
  if (isHost() && ms < -900 && KAL.adv !== room.round) { KAL.adv = room.round; kalProcess(k.turn, "", true); }
}
const kSlots = (mask, big) => `<div class="kslots ${big ? "big" : ""}" dir="rtl">${mask.map(c => `<span class="ks ${c ? "on" : ""}">${c ? esc(c) : ""}</span>`).join("")}</div>`;
const kScore = k => `<div class="kscore"><div class="kt r ${k.team === "r" && room.phase === "kq" ? "now" : ""}"><span>الأحمر</span><b>${ar(k.pts.r)}</b></div>
  <span class="kvs">${ar(k.idx)} / ${ar(k.n)}</span><div class="kt b ${k.team === "b" && room.phase === "kq" ? "now" : ""}"><span>الأزرق</span><b>${ar(k.pts.b)}</b></div></div>`;
const kName = (k, u) => k.names?.[u] || pname(u);
function kFeed(k) {
  return (k.feed || []).slice().reverse().map(f => f.free ? `<div class="kf kfree">💡 محد عرفها، انكشف حرف <span class="kl">${esc(f.free)}</span></div>` : `<div class="kf ${f.team}"><b dir="ltr">${at(kName(k, f.u))}</b> ${f.to ? "خلص وقته ⏰" : f.l ? `حط <span class="kl">${esc(f.l)}</span> ${f.ok ? "✅" : "❌"}` : `قال «${esc(f.w)}» ${f.ok ? "✅" : "❌"}`}</div>`).join("");
}

const kShot = k => `⚡ أقوى لقطة: «${k.shot.w}» من ${atn(kName(k, k.shot.u))}، وباقي ${k.shot.h === 2 ? "حرفين" : ar(k.shot.h) + " حروف"}`;
function kShareText() {
  const k = room.k, win = room.result?.win, s = k.ser || { r: 0, b: 0 }, st = kStars(k), url = appLink() + "?go=local" + (refOk() ? "&ref=" + encodeURIComponent(me.username.toLowerCase()) : "");
  const line = t => `${t === "r" ? "🔴" : "🔵"} ${kTeamName(t)}: ${ar(k.pts[t])} (${kMembers(k.teams, t).map(u => kName(k, u)).join("، ")})`;
  return `🔤 كمّل الكلمة في روق\n\n${win ? `🏆 *فاز الفريق ${kTeamName(win)}*` : "🤝 *تعادل*"}\n${line("r")}\n${line("b")}\n${s.r + s.b > 1 ? `🔥 فوز السهرة: الأحمر ${ar(s.r)}، والأزرق ${ar(s.b)}\n` : ""}${st.length ? `⭐ نجم الجولة: *${st.length > 3 ? ar(st.length) + " لاعبين" : lAnd(st.map(x => kName(k, x.u)))}*\n` : ""}${k.shot ? kShot(k) + "\n" : ""}\nمين يقدر علينا؟ 😏 العبوها بجوال واحد وبدون حساب:\n${url}`;
}

/* ================= شارك النتيجة (صورة) ================= */
const appLink = () => location.origin + location.pathname.replace(/index\.html$/, "");
const waLink = () => "https://wa.me/?text=" + encodeURIComponent(`تعال العب معنا ${GAMES[room?.game] || ""} في روق 🎉\nادخل من هنا واكتب اسمك بس، بدون حساب: ${appLink()}?r=${roomCode}\nأو اكتب كود الغرفة: ${roomCode}\n\n📲 وحمّل روق على جوالك: https://rawq-sa.github.io/get`);
function topOf(map, ids) {
  const max = Math.max(0, ...ids.map(u => map[u] || 0));
  return max > 0 ? ids.filter(u => (map[u] || 0) === max) : [];
}
function shareData() {
  const ps = order(), r = room.result || {};
  const d = { game: GAMES[room.game] || "روق", head: "", quote: "", names: [], sub: "", img: null };
  if (room.phase === "result") {
    d.head = impVoid() ? "الدخيل طلع وخلّانا 🚪" : r.caught ? "مسكنا الدخيل 🕵️" : "الدخيل نجا منّا 😈";
    d.names = (r.imps || []).map(pname); d.sub = r.wordShown ? (r.word2 ? `الكلمة: ${r.word} · الدخيل: ${r.word2}` : "الكلمة كانت: " + r.word) : "";
  } else if (room.phase === "mresult") {
    d.head = "مين أكثر واحد…"; d.quote = room.prompt + "؟";
    d.names = topOf(r.tally || {}, roundPlayers()).map(pname); if (!d.names.length) d.sub = "محد 😅";
  } else if (room.phase === "hres") {
    const rows = r.rows || {}, best = Object.keys(rows).sort((a, b) => rows[b].total - rows[a].total)[0];
    d.head = "إنسان حيوان نبات جماد · حرف " + room.letter; d.names = best ? [pname(best)] : []; d.sub = best ? `أعلى نقاط بالجولة: ${ar(rows[best].total)}` : "";
  } else if (room.phase === "domend") {
    const g = domState(); d.head = "فازوا بالضومنة 🏆"; d.names = winUids(); d.sub = g ? `النتيجة ${ar(Math.max(...g.sc))} - ${ar(Math.min(...g.sc))}` : "";
  } else if (room.phase === "unoend") {
    d.head = "فاز بأونو روق 🏆"; d.names = room.uno?.winner ? [pname(room.uno.winner)] : [];
  } else if (room.phase === "wres") {
    d.head = "مين قالها؟ 🤫"; d.quote = room.prompt;
    const best = topOf(room.scores || {}, ps); d.names = best.map(pname); d.sub = best.length ? "متصدّر الجلسة" : "";
  } else if (room.phase === "tres") {
    d.head = r.truth ? "طلعت صح ✅" : "طلعت كذبة ❌"; d.quote = room.tText; d.names = [pname(room.teller)];
    d.sub = r.right?.length ? `عرفها ${ar(r.right.length)} من ${ar((r.right?.length || 0) + (r.wrong?.length || 0))}` : "ما أحد عرفها 😏";
  } else if (room.phase === "kend") {
    const k = room.k, win = room.result?.win;
    d.head = win ? `فاز الفريق ${kTeamName(win)} 🏆` : "تعادل 🤝"; d.names = win ? kMembers(k.teams, win).map(u => kName(k, u)) : [];
    d.sub = `الأحمر ${ar(k.pts.r)} · الأزرق ${ar(k.pts.b)}`;
  } else if (room.phase === "dres") {
    d.names = [pname(room.drawer)]; d.sub = "الكلمة كانت: " + (r.word || "؟");
    d.head = "شوفوا وش رسم 🎨";
    const c = document.createElement("canvas"); c.style.width = "800px"; c.width = c.height = 800;
    const g = c.getContext("2d"); const k = 0.8; g.fillStyle = "#fffaf0"; g.fillRect(0, 0, 800, 800); g.lineCap = g.lineJoin = "round";
    DRAWS.strokes.forEach(s => { g.strokeStyle = g.fillStyle = DCOLORS[s.c]; g.lineWidth = DSIZES[s.w] * k; const p = s.p;
      if (p.length === 2) { g.beginPath(); g.arc(p[0] * k, p[1] * k, DSIZES[s.w] * k / 2, 0, 7); g.fill(); return; }
      g.beginPath(); g.moveTo(p[0] * k, p[1] * k); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i] * k, p[i + 1] * k); g.stroke(); });
    d.img = c;
  }
  d.board = ps.map(u => ({ n: pname(u), p: room.scores?.[u] || 0 })).sort((a, b) => b.p - a.p).slice(0, 5);
  return d;
}
function wrapLines(g, text, maxW) {
  const words = String(text || "").split(/\s+/).filter(Boolean), lines = [];
  let line = "";
  words.forEach(w => { const t = line ? line + " " + w : w; if (g.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
  if (line) lines.push(line);
  return lines;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
async function makeShareImage(d) {
  const DISP = "Lalezar, Tahoma, sans-serif", BODY = "'IBM Plex Sans Arabic', Tahoma, sans-serif";
  try { await Promise.all([document.fonts.load("80px Lalezar"), document.fonts.load("700 40px 'IBM Plex Sans Arabic'")]); } catch (e) {}
  const W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d");
  g.direction = "rtl"; g.textAlign = "center"; g.textBaseline = "alphabetic";
  // الخلفية
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#2b1f4d"); bg.addColorStop(1, "#140f24");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const glow = g.createRadialGradient(W / 2, 520, 40, W / 2, 520, 700); glow.addColorStop(0, "rgba(242,177,52,.18)"); glow.addColorStop(1, "rgba(242,177,52,0)");
  g.fillStyle = glow; g.fillRect(0, 0, W, H);
  const sadu = (y, col) => { g.fillStyle = col; for (let x = 0; x < W; x += 40) { g.beginPath(); g.moveTo(x, y + 28); g.lineTo(x + 20, y); g.lineTo(x + 40, y + 28); g.fill(); } };
  sadu(36, "rgba(239,111,108,.85)"); sadu(72, "rgba(242,177,52,.6)"); sadu(H - 100, "rgba(242,177,52,.6)"); sadu(H - 64, "rgba(239,111,108,.85)");
  // الشعار
  g.fillStyle = "#f2b134"; g.font = `150px ${DISP}`; g.fillText("روق", W / 2, 270);
  g.font = `600 40px ${BODY}`; const pillW = Math.min(W - 160, g.measureText(d.game).width + 90);
  g.fillStyle = "rgba(255,255,255,.08)"; rr(g, (W - pillW) / 2, 312, pillW, 76, 38); g.fill();
  g.fillStyle = "#f7f0e3"; g.fillText(d.game, W / 2, 364);
  // البطاقة: نقيس أول وبعدين نرسم
  const CW = 920, CX = (W - CW) / 2, inner = CW - 110;
  const items = [], IS = d.imgSize || 640;
  const imgItems = () => d.img ? [{ img: d.img, s: IS, h: IS + 26, tag: "img" }, ...(d.imgCap ? [{ t: d.imgCap, font: `600 38px ${BODY}`, col: "#b8adcf", h: 56, tag: "img" }] : [])] : [];
  if (d.head) { g.font = `66px ${DISP}`; wrapLines(g, d.head, inner).forEach(t => items.push({ t, font: `66px ${DISP}`, col: "#f7f0e3", h: 86 })); items.push({ gap: 14 }); }
  if (d.quote) { g.font = `600 50px ${BODY}`; wrapLines(g, "«" + d.quote + "»", inner).slice(0, 5).forEach(t => items.push({ t, font: `600 50px ${BODY}`, col: "#f2b134", h: 74 })); items.push({ gap: 18 }); }
  if (!d.imgAfter) items.push(...imgItems());
  d.names.slice(0, 3).forEach(n => { const s = "@" + n; let fs = d.hl?.length ? 76 : 100; g.font = `${fs}px ${DISP}`; while (g.measureText(s).width > inner && fs > 50) { fs -= 6; g.font = `${fs}px ${DISP}`; } items.push({ t: s, font: `${fs}px ${DISP}`, col: "#74d6b8", h: fs + 20, ltr: true }); });
  if (d.hl?.length) { items.push({ gap: 18 }); items.push({ t: "لحظات الجلسة 🔥", font: `52px ${DISP}`, col: "#f2b134", h: 72 });
    g.font = `600 40px ${BODY}`; d.hl.forEach((l, k) => wrapLines(g, l, inner).slice(0, 2).forEach(t => items.push({ t, font: `600 40px ${BODY}`, col: "#f7f0e3", h: 60, tag: k >= 2 ? "hl3" : "" }))); items.push({ gap: 10 }); }
  if (d.imgAfter) { const im = imgItems(); if (im.length) { items.push({ gap: 6 }); items.push(...im); } }
  if (d.sub) { items.push({ gap: 8 }); g.font = `500 42px ${BODY}`; String(d.sub).split("\n").flatMap(l => wrapLines(g, l, inner)).forEach(t => items.push({ t, font: `500 42px ${BODY}`, col: "#b8adcf", h: 60, tag: "sub" })); }
  // لو طالت البطاقة نشيل الأقل أهمية عشان ما تغطي الرابط
  const total = () => items.reduce((s, it) => s + (it.gap || it.h), 0) + 120, MAXC = H - 330 - 450 - 30;
  for (const tag of ["sub", "img", "hl3"]) { if (total() <= MAXC) break; for (let i = items.length - 1; i >= 0; i--) if (items[i].tag === tag) items.splice(i, 1); }
  const ch = items.reduce((s, it) => s + (it.gap || it.h), 0) + 120, CY = 450;
  g.fillStyle = "#2a2146"; rr(g, CX, CY, CW, ch, 56); g.fill();
  g.strokeStyle = "#3d3263"; g.lineWidth = 4; g.stroke();
  let y = CY + 60;
  items.forEach(it => {
    if (it.gap) { y += it.gap; return; }
    if (it.img) { const s = it.s || 640, x = (W - s) / 2; g.save(); rr(g, x, y, s, s, 30); g.clip(); g.drawImage(it.img, x, y, s, s); g.restore(); y += it.h; return; }
    g.font = it.font; g.fillStyle = it.col; g.direction = it.ltr ? "ltr" : "rtl";
    g.fillText(it.t, W / 2, y + it.h * .78); y += it.h;
  });
  g.direction = "rtl";
  y = CY + ch + 70;
  // النقاط
  const board = (d.board || []).filter(b => b.p > 0);
  if (board.length && y < H - 560) {
    g.font = `600 38px ${BODY}`; g.fillStyle = "#b8adcf"; g.fillText(d.boardTitle || "النقاط", W / 2, y); y += 30;
    board.slice(0, Math.max(1, Math.floor((H - 470 - y) / 92))).forEach((b, i) => {
      g.fillStyle = i === 0 ? "rgba(242,177,52,.16)" : "rgba(255,255,255,.05)"; rr(g, CX, y, CW, 78, 26); g.fill();
      g.textAlign = "right"; g.fillStyle = "#f2b134"; g.font = `52px ${DISP}`; g.fillText(ar(i + 1), CX + CW - 34, y + 57);
      g.direction = "ltr"; g.textAlign = "right"; g.fillStyle = "#f7f0e3"; g.font = `700 42px ${BODY}`;
      if (b.t) g.direction = "rtl"; let nm = b.t || "@" + b.n; while (g.measureText(nm).width > CW - 260 && nm.length > 4) nm = nm.slice(0, -2) + "…";
      g.fillText(nm, CX + CW - 100, y + 54);
      g.direction = "rtl"; g.textAlign = "left"; g.fillStyle = "#74d6b8"; g.font = `52px ${DISP}`; g.fillText(ar(b.p), CX + 36, y + 57);
      g.textAlign = "center"; y += 92;
    });
  }
  // الرابط
  g.textAlign = "center"; g.direction = "rtl";
  g.fillStyle = "#f7f0e3"; g.font = `600 44px ${BODY}`; g.fillText("تعالوا العبوا معنا 👇", W / 2, H - 290);
  const link = appLink().replace(/^https?:\/\//, "").replace(/\/$/, "");
  g.direction = "ltr"; let fs = 54; g.font = `${fs}px ${DISP}`; while (g.measureText(link).width > W - 140 && fs > 30) { fs -= 4; g.font = `${fs}px ${DISP}`; }
  const lw = g.measureText(link).width + 80;
  g.fillStyle = "#f2b134"; rr(g, (W - lw) / 2, H - 250, lw, fs + 46, (fs + 46) / 2); g.fill();
  g.fillStyle = "#1c1530"; g.fillText(link, W / 2, H - 250 + fs + 10);
  return await new Promise(ok => c.toBlob(ok, "image/jpeg", .9));
}
async function openShare() {
  if (!room) return;
  document.getElementById("shareSheet")?.remove();
  const el = document.createElement("div");
  el.id = "shareSheet"; el.className = "sheet-bg"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "شارك النتيجة");
  el.innerHTML = `<div class="sheet share-sheet"><b class="pf-name">شارك النتيجة 📸</b>
    <div class="share-prev" id="shPrev"><div class="spinner" aria-label="نجهز الصورة"></div></div>
    <button class="btn" id="shGo" disabled>شارك الصورة 📤</button>
    <button class="btn ghost" id="shLink">📎 انسخ رابط روق</button>
    <p class="hint" id="shHint">نجهز الصورة…</p>
    <button class="btn ghost" id="shX">إغلاق</button></div>`;
  document.body.appendChild(el);
  const close = () => { el.remove(); if (url) URL.revokeObjectURL(url); };
  let url = null;
  el.addEventListener("click", e => { if (e.target === el) close(); });
  el.querySelector("#shX").addEventListener("click", close);
  try {
    const blob = await makeShareImage(shareData());
    if (!el.isConnected) return;
    url = URL.createObjectURL(blob);
    el.querySelector("#shPrev").innerHTML = `<img class="share-img" src="${url}" alt="صورة النتيجة">`;
    const file = new File([blob], "jalsa.jpg", { type: "image/jpeg" });
    const can = !!navigator.canShare?.({ files: [file] });
    const go = el.querySelector("#shGo"), hint = el.querySelector("#shHint");
    el.querySelector("#shLink")?.addEventListener("click", () => copyText(me?.username && !me.guest ? refLink() : appLink(), "انسخ الرابط، الصقه في السناب 📎"));
    hint.textContent = can ? "اضغط «شارك الصورة» واختر سناب 👻 أو «حفظ الصورة». وبعدها في السناب اضغط 📎 والصق الرابط." : "اضغط مطوّل على الصورة واحفظها، ونزّلها ستوري بالسناب أو الانستا.";
    if (can) {
      go.disabled = false;
      go.addEventListener("click", async () => {
        try { await navigator.share({ files: [file] }); }
        catch (e) { if (e?.name !== "AbortError") toast("ما قدرنا نفتح المشاركة، احفظ الصورة"); }
      });
    } else go.remove();
  } catch (e) { console.error(e); el.querySelector("#shHint").textContent = "ما قدرنا نسوي الصورة"; }
}
/* ================= بطاقة الفايز (للسناب والستوري) ================= */
function winUids() {
  const ps = order(), r = room?.result || {};
  if (room.phase === "balend") { const g = room.bal; return g?.winner == null ? [] : (g.order || []).filter((u, k) => teamOf(k) === g.winner); }
  if (room.phase === "jakend") { const g = room.jak; return g?.winner == null ? [] : (g.order || []).filter(u => jTeamOf(g, g.seats[u]) === g.winner); }
  if (room.phase === "domend") { const g = room.dom; return g?.winner == null ? [] : (g.order || []).filter((u, k) => dTeamOf(g, k) === g.winner); }
  if (room.phase === "unoend") return room.uno?.winner ? [room.uno.winner] : [];
  if (room.phase === "hres") { const rows = r.rows || {}, ids = Object.keys(rows); const max = Math.max(0, ...ids.map(u => rows[u].total || 0)); return max > 0 ? ids.filter(u => rows[u].total === max) : []; }
  if (room.phase === "kend") { const win = r.win; return win && room.k ? kMembers(room.k.teams, win) : []; }
  return topOf(room.scores || {}, (room.roundPlayers || []).length ? room.roundPlayers.filter(u => ps.includes(u)) : ps);
}
const loadImg = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
async function makeWinCard(uids, game) {
  const DISP = "Lalezar, Tahoma, sans-serif";
  try { await Promise.all([document.fonts.load("80px Lalezar"), document.fonts.load("80px RawqRuqaa"), document.fonts.load("600 40px 'IBM Plex Sans Arabic'")]); } catch (e) {}
  const W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d"); g.direction = "rtl"; g.textAlign = "center";
  // الخلفية: ليل بنفسجي وخطوط نور
  const bg = g.createRadialGradient(W / 2, H * .42, 50, W / 2, H * .45, H * .8); bg.addColorStop(0, "#3a1f6e"); bg.addColorStop(.55, "#1a0f33"); bg.addColorStop(1, "#08050f");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const streak = (pts, col, w) => { g.save(); g.globalCompositeOperation = "lighter"; g.shadowColor = col; g.shadowBlur = 60; g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(pts[0], pts[1]); g.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]); g.stroke(); g.restore(); };
  streak([-80, 1500, 300, 1700, 700, 1500, 1160, 1780], "rgba(190,120,255,.55)", 10);
  streak([-80, 1560, 380, 1800, 760, 1560, 1160, 1860], "rgba(255,170,90,.35)", 5);
  streak([1160, 260, 800, 80, 420, 260, -80, 90], "rgba(140,170,255,.35)", 6);
  const spark = (x, y, r, a) => { g.save(); g.globalAlpha = a; g.fillStyle = "#fff"; g.shadowColor = "#e8d4ff"; g.shadowBlur = 24; g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r * .32, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r * .32, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); g.restore(); };
  [[170, 520, 26, .9], [920, 700, 22, .8], [190, 1290, 20, .7], [880, 1420, 34, .95], [540, 180, 16, .6], [980, 1100, 14, .6]].forEach(a => spark(...a));
  // الإطار الهولوغرام
  const FX = 110, FY = 250, FW = W - 220, FH = 1380, FR = 110;
  const holo = g.createConicGradient ? g.createConicGradient(-.6, W / 2, FY + FH / 2) : g.createLinearGradient(FX, FY, FX + FW, FY + FH);
  [["#ffd6a5", 0], ["#fdffb6", .14], ["#caffbf", .28], ["#9bf6ff", .42], ["#a0c4ff", .56], ["#bdb2ff", .7], ["#ffc6ff", .85], ["#ffd6a5", 1]].forEach(([col, o]) => holo.addColorStop(o, col));
  g.save(); rr(g, FX, FY, FW, FH, FR); g.fillStyle = "rgba(14,8,30,.72)"; g.fill(); g.restore();
  g.save(); g.shadowColor = "rgba(190,150,255,.9)"; g.shadowBlur = 50; g.strokeStyle = holo; g.lineWidth = 20; rr(g, FX, FY, FW, FH, FR); g.stroke(); g.restore();
  g.save(); g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 3; rr(g, FX + 14, FY + 14, FW - 28, FH - 28, FR - 14); g.stroke(); g.restore();
  // روق
  g.fillStyle = "#f2b134"; g.font = `92px RawqRuqaa, ${DISP}`; g.fillText("روق", W / 2, FY + 150);
  // الصور
  const list = uids.slice(0, 3), n = list.length, S = n === 1 ? 430 : n === 2 ? 330 : 250, gap = 40;
  const crown = await loadImg("img/crown.png?v=1");
  const AY = n === 1 ? 700 : 760, totalW = n * S + (n - 1) * gap;
  for (let i = 0; i < n; i++) {
    const u = list[i], p = prof(u), name = pname(u), x = W / 2 + totalW / 2 - S - i * (S + gap), y = AY;
    g.save(); g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 50; g.shadowOffsetY = 24; rr(g, x, y, S, S, S * .26); g.fillStyle = "#000"; g.fill(); g.restore();
    g.save(); rr(g, x, y, S, S, S * .26); g.clip();
    const photo = safePhoto(p?.photo) ? await loadImg(p.photo) : null;
    if (photo) g.drawImage(photo, x, y, S, S);
    else { const gr = g.createLinearGradient(x, y, x + S, y + S); gr.addColorStop(0, "#ffe38a"); gr.addColorStop(1, avColor(name)); g.fillStyle = gr; g.fillRect(x, y, S, S);
      g.fillStyle = "#1c1530"; g.font = `${Math.round(S * .55)}px ${DISP}`; g.textBaseline = "middle"; g.fillText(String(name || "?").charAt(0).toUpperCase(), x + S / 2, y + S * .55); g.textBaseline = "alphabetic"; }
    g.restore();
    g.save(); g.strokeStyle = holo; g.lineWidth = Math.max(8, S * .03); g.shadowColor = "rgba(200,170,255,.8)"; g.shadowBlur = 24; rr(g, x, y, S, S, S * .26); g.stroke(); g.restore();
    if (crown) { const cw = S * .92, ch = cw * crown.height / crown.width; g.save(); g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 30; g.shadowOffsetY = 12; g.drawImage(crown, x + (S - cw) / 2, y - ch * .78, cw, ch); g.restore(); }
  }
  // الأسماء (كل اسم بسطر، واتجاهه حسب لغته)
  const lines = list.map(u => atn(pname(u))), lh = n === 1 ? 128 : n === 2 ? 92 : 76;
  let ny = AY + S + 70;
  lines.forEach(t => {
    let fs = lh; g.font = `${fs}px ${DISP}`; while (g.measureText(t).width > FW - 120 && fs > 44) { fs -= 6; g.font = `${fs}px ${DISP}`; }
    ny += fs * .95;
    const ng = g.createLinearGradient(0, ny - fs, 0, ny); ng.addColorStop(0, "#fff1b8"); ng.addColorStop(.6, "#f2b134"); ng.addColorStop(1, "#c98a1c");
    g.save(); g.shadowColor = "rgba(242,177,52,.45)"; g.shadowBlur = 30; g.fillStyle = ng; g.direction = /[\u0600-\u06FF]/.test(t) ? "rtl" : "ltr"; g.fillText(t, W / 2, ny); g.restore();
    ny += 18;
  });
  // اللعبة
  g.fillStyle = "#cbbfe6"; g.font = `600 50px 'IBM Plex Sans Arabic', Tahoma, sans-serif`; g.fillText(game, W / 2, FY + FH - 110);
  // تحت: الرابط
  g.fillStyle = "rgba(255,255,255,.55)"; g.font = `600 36px 'IBM Plex Sans Arabic', Tahoma, sans-serif`; g.direction = "ltr";
  g.fillText(appLink().replace(/^https?:\/\//, "").replace(/\/$/, ""), W / 2, H - 150);
  return await new Promise(ok => c.toBlob(ok, "image/jpeg", .92));
}
async function openWinCard(auto) {
  if (!room) return;
  const uids = winUids(); if (!uids.length) { if (!auto) openShare(); return; }
  document.getElementById("winCard")?.remove();
  const el = document.createElement("div");
  el.id = "winCard"; el.className = "wincard-bg"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "بطاقة الفايز");
  el.innerHTML = `<button class="wc-x" aria-label="إغلاق">✕</button><div class="wc-img"><div class="spinner" aria-label="نجهز البطاقة"></div></div>
    <div class="wc-btns"><button class="wc-b snap" id="wcSnap"><i>👻</i>سناب</button><button class="wc-b story" id="wcStory"><i>📸</i>ستوري</button><button class="wc-b save" id="wcSave"><i>⬇️</i>حفظ</button></div>`;
  document.body.appendChild(el);
  let url = null; const close = () => { el.remove(); if (url) URL.revokeObjectURL(url); };
  el.querySelector(".wc-x").addEventListener("click", close);
  el.addEventListener("click", e => { if (e.target === el) close(); });
  try {
    const blob = await makeWinCard(uids, GAMES[room.game] || "روق");
    if (!el.isConnected) return;
    url = URL.createObjectURL(blob);
    el.querySelector(".wc-img").innerHTML = `<img src="${url}" alt="بطاقة الفايز">`;
    const file = new File([blob], "rawq.jpg", { type: "image/jpeg" });
    const can = !!navigator.canShare?.({ files: [file] });
    const share = async () => { if (!can) return save(); try { await navigator.share({ files: [file] }); } catch (e) { if (e?.name !== "AbortError") toast("ما قدرنا نفتح المشاركة، احفظ الصورة"); } };
    const save = async () => { if (can) return share(); const a = document.createElement("a"); a.href = url; a.download = "rawq.jpg"; document.body.appendChild(a); a.click(); a.remove(); toast("انحفظت ✅"); };
    el.querySelector("#wcSnap").addEventListener("click", () => { toast("اختار سناب شات 👻"); share(); });
    el.querySelector("#wcStory").addEventListener("click", () => { toast("اختار انستقرام 📸"); share(); });
    el.querySelector("#wcSave").addEventListener("click", save);
  } catch (e) { console.error(e); close(); }
}
const shareBtn = () => `<button class="btn ghost share" data-share>📸 شارك النتيجة</button>`;

/* ================= views ================= */
/* ================= owner tools ================= */
// لقطة يومية لمجموع جولات كل لعبة: نطرح منها عشان نطلع اليوم والأسبوع
async function gSnap(cur) {
  const key = dayKey(Date.now());
  let snaps = {};
  try { const d = await getDoc(doc(db, "config", "gsnap")); snaps = d.exists() ? d.data().d || {} : {}; } catch (e) { snaps = store.get("gsnap", {}) || {}; }
  if (!snaps[key]) {
    snaps[key] = cur;
    const keep = Object.keys(snaps).sort().slice(-15); snaps = Object.fromEntries(keep.map(k => [k, snaps[k]]));
    try { await setDoc(doc(db, "config", "gsnap"), { d: snaps }); } catch (e) { store.set("gsnap", snaps); }
  }
  const wk = dayKey(Date.now() - 7 * 864e5), keys = Object.keys(snaps).sort();
  const base = k => k ? snaps[k] : null, wBase = base(keys.find(k => k >= wk) || null), dBase = base(key);
  const diff = b => b ? Object.keys(GAMES).map(g => ({ g, n: Math.max(0, (cur[g] || 0) - (b[g] || 0)) })).sort((a, b2) => b2.n - a.n) : null;
  adm.gDay = diff(dBase); adm.gWeek = diff(wBase);
  adm.gSince = { day: dBase ? key : null, week: keys.find(k => k >= wk) || null };
}
// الغرف الشغالة الحين (آخر ١٢ ساعة وفيها لاعبين)
async function loadRooms() {
  adm.roomsLoading = true; render(false);
  try {
    const q = await getDocs(query(collection(db, "rooms"), where("createdAt", ">=", Timestamp.fromDate(new Date(Date.now() - 12 * 3600e3))), orderBy("createdAt", "desc"), limit(80)));
    adm.rooms = q.docs.map(d => ({ id: d.id, ...d.data() })).filter(r => Object.keys(r.players || {}).length);
  } catch (e) { console.error(e); toast("ما قدرنا نجيب الغرف"); adm.rooms = adm.rooms || []; }
  adm.roomsLoading = false; adm.roomsAt = Date.now(); render(false);
}
async function closeRoomAdm(code) {
  try { await deleteDoc(doc(db, "rooms", code)); adm.rooms = (adm.rooms || []).filter(r => r.id !== code); toast(`انقفلت الغرفة ${code}`); render(false); }
  catch (e) { console.error(e); toast("ما قدرنا نقفلها (صلاحيات)"); }
}
const adm = { stats: null, loading: false, banned: [], bannedLoaded: false, reports: [], repLoaded: false, repLoading: false };
async function loadReports() {
  adm.repLoading = true;
  try {
    const q = await getDocs(query(collection(db, "reports"), orderBy("at", "desc"), limit(50)));
    adm.reports = q.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (e) { console.error(e); }
  adm.repLoaded = true; adm.repLoading = false;
  if (screen === "admin") render(false);
}
async function delReport(id) {
  try { await deleteDoc(doc(db, "reports", id)); adm.reports = adm.reports.filter(r => r.id !== id); render(false); }
  catch (e) { console.error(e); toast("ما قدرنا نحذفه"); }
}
// حسابات ما تنحسب بالإحصائيات: المالك والحساب الرسمي وحساب التجربة
const STATS_SKIP = ["b_1", "b1", "jalsah", "rawq"];
async function statsSkip() {
  if (adm.skip) return adm.skip;
  const out = new Map();
  await Promise.all(STATS_SKIP.map(async n => {
    const u = await getDoc(doc(db, "usernames", n)).catch(() => null); if (!u?.exists()) return;
    const id = u.data().uid; if (out.has(id)) return;
    const d = await getDoc(doc(db, "users", id)).catch(() => null);
    if (d?.exists()) out.set(id, { c: d.data().createdAt?.toMillis?.() || 0, l: d.data().lastSeen?.toMillis?.() || 0 });
  }));
  return adm.skip = out;
}
async function loadStats(force) {
  if (adm.loading) return;
  adm.loading = true; adm.skip = null; render(false);
  try {
    const skip = [...(await statsSkip()).values()], sk = f => skip.filter(f).length;
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const since = Timestamp.fromMillis(Date.now() - ONLINE_MS);
    const [total, online, today, rooms, bans, gOnline, gToday] = await Promise.all([
      getCountFromServer(collection(db, "users")).catch(e => (adm.statErr = e, null)),
      getCountFromServer(query(collection(db, "users"), where("lastSeen", ">", since))).catch(e => (adm.statErr = e, null)),
      getCountFromServer(query(collection(db, "users"), where("createdAt", ">=", Timestamp.fromDate(start)))).catch(e => (adm.statErr = e, null)),
      getCountFromServer(query(collection(db, "rooms"), where("createdAt", ">=", Timestamp.fromDate(start)))).catch(() => getCountFromServer(collection(db, "rooms"))),
      getDocs(collection(db, "bans")).catch(e => (adm.statErr = e, null)),
      getCountFromServer(query(collection(db, "guests"), where("lastSeen", ">", since))).catch(() => null),
      getCountFromServer(query(collection(db, "guests"), where("firstSeen", ">=", Timestamp.fromDate(start)))).catch(() => null)
    ]);
    const nowMs = Date.now(), st0 = start.getTime();
    const cnt = r => r ? r.data().count : null;
    if (!total && !online && !today) throw adm.statErr || new Error("stats");
    adm.stats = { total: total ? cnt(total) - skip.length : null, online: online ? cnt(online) - sk(x => x.l > nowMs - ONLINE_MS) : null, today: today ? cnt(today) - sk(x => x.c >= st0) : null, rooms: cnt(rooms),
      gOnline: gOnline ? gOnline.data().count : null, gToday: gToday ? gToday.data().count : null, at: new Date() };
    if (bans) adm.banned = bans.docs.map(d => ({ uid: d.id, ...d.data() }));
    // أرقام زيادة: ما توقف الباقي لو فشلت
    const [played, cAll, cUsed, gsum] = await Promise.all([
      getCountFromServer(query(collection(db, "users"), where("lastSeen", ">=", Timestamp.fromDate(start)))).catch(() => null),
      getCountFromServer(collection(db, "codes")).catch(() => null),
      getCountFromServer(query(collection(db, "codes"), where("by", "!=", null))).catch(() => null),
      (() => { const c = store.get("gsumC", null); if (!force && c && Date.now() - c.at < 6 * 3600e3) { adm.cb = c.cb; return Promise.resolve({ data: () => c.all }); } // نقرا كل الحسابات مرة كل ٦ ساعات بس (توفير قراءات)
      return getDocs(query(collection(db, "users"), limit(3000))).then(q => { const all = {}; const cb = { g: 0, r: 0 }, m30 = Date.now() - 30 * 864e5; q.forEach(d => { const u = d.data(), st = u.stats || {}; Object.keys(GAMES).forEach(g => all[g] = (all[g] || 0) + (st["g_" + g] || 0)); if ((u.comebackAt || 0) > m30) { cb.g++; if ((u.lastSeen?.toMillis?.() || 0) > u.comebackAt + 60e3) cb.r++; } }); adm.cb = cb; store.set("gsumC", { at: Date.now(), all, cb }); return { data: () => all }; }).catch(e => { console.error(e); return null; }); })()
    ]);
    Object.assign(adm.stats, {
      played: played ? played.data().count - sk(x => x.l >= st0) : null,
      cUsed: cUsed ? cUsed.data().count : null,
      cLeft: cAll && cUsed ? cAll.data().count - cUsed.data().count : null,
      games: gsum ? Object.keys(GAMES).map(g => ({ g, n: gsum.data()[g] || 0 })).sort((a, b) => b.n - a.n) : null
    });
    if (adm.stats.games) await gSnap(Object.fromEntries(adm.stats.games.map(x => [x.g, x.n])));
  } catch (e) { console.error(e); const c = String(e?.code || "");
    toast(c.includes("resource-exhausted") ? "خلص حد القراءات المجاني لليوم في Firebase، يرجع بعد ١١ الصبح ⏳" : c.includes("permission") ? "Firebase رفض قراءة الأرقام (صلاحيات)" : c.includes("unavailable") ? "النت ضعيف، جرّب مرة ثانية" : `ما قدرنا نجيب الأرقام (${c || "خطأ"})`); }
  adm.loading = false; render(false);
  loadRetention();
}
// هل الناس يرجعون؟ نقارن آخر دخول بتاريخ التسجيل
async function loadRetention() {
  const now = Date.now(), D = 864e5, T = ms => Timestamp.fromMillis(ms);
  try {
    const skip = await statsSkip(), sv = [...skip.values()];
    const cnt = since => getCountFromServer(query(collection(db, "users"), where("lastSeen", ">=", T(now - since)))).then(r => r.data().count - sv.filter(x => x.l >= now - since).length).catch(() => null);
    const cohort = (from, to) => getDocs(query(collection(db, "users"), where("createdAt", ">=", T(now - from)), where("createdAt", "<", T(now - to)), limit(500))).then(q => q.docs.filter(d => !skip.has(d.id)).map(d => d.data())).catch(() => []);
    const [dau, wau, mau, c1, c7] = await Promise.all([cnt(D), cnt(7 * D), cnt(30 * D), cohort(8 * D, D), cohort(37 * D, 7 * D)]);
    const back = (list, ms) => { const ok = list.filter(u => (u.lastSeen?.toMillis?.() || 0) - (u.createdAt?.toMillis?.() || 0) >= ms).length; return { n: list.length, ok, pct: list.length ? Math.round(ok / list.length * 100) : null }; };
    adm.ret = { dau, wau, mau, d1: back(c1, 20 * 3600e3), d7: back(c7, 6.5 * D) };
  } catch (e) { console.error(e); }
  if (screen === "admin") render(false);
}
async function banUser(raw) {
  const typed = raw.trim().replace(/^@/, ""), key = typed.toLowerCase();
  if (!USER_RE.test(typed)) return toast("اكتب يوزر صحيح");
  if (key === OWNER || key === OWNER_OLD) return toast("ما تقدر تحظر نفسك 😄");
  try {
    const s = await getDoc(doc(db, "usernames", key));
    if (!s.exists()) return toast("ما لقينا هذا اليوزر");
    const uid = s.data().uid;
    const u = await getDoc(doc(db, "users", uid));
    const name = u.exists() ? u.data().username : typed;
    await setDoc(doc(db, "bans", uid), { name, at: serverTimestamp() });
    adm.banned = [{ uid, name }, ...adm.banned.filter(b => b.uid !== uid)];
    toast("انحظر @" + name);
    const inp = document.getElementById("banName"); if (inp) inp.value = "";
    render(false);
  } catch (e) { console.error(e); toast("ما قدرنا نحظره"); }
}
async function unbanUser(uid) {
  try {
    await deleteDoc(doc(db, "bans", uid));
    adm.banned = adm.banned.filter(b => b.uid !== uid);
    toast("انفك الحظر"); render(false);
  } catch (e) { console.error(e); toast("ما قدرنا نفك الحظر"); }
}
/* ---------- البحث عن لاعب وإدارته ---------- */
/* ================= أكثر اللاعبين نشاط (لوحة الإدارة، أعلى ٥٠) ================= */
const TOP_N = 50;
async function loadTop(sort) {
  adm.topSort = sort; adm.topLoading = true; render(false);
  const f = { games: "stats.games", seen: "lastSeen", new: "createdAt" }[sort] || "stats.games";
  try { const q = await getDocs(query(collection(db, "users"), orderBy(f, "desc"), limit(TOP_N))); adm.top = q.docs.map(d => ({ uid: d.id, ...d.data() })); }
  catch (e) { console.error(e); adm.top = []; toast("ما قدرنا نجيب القائمة"); }
  adm.topLoading = false; render(false);
}
const relAgo = ms => { if (!ms) return "—"; const m = Math.round((Date.now() - ms) / 60000); if (m < 2) return "الحين"; if (m < 60) return `قبل ${ar(m)} د`; const h = Math.round(m / 60); if (h < 24) return `قبل ${ar(h)} س`; const d = Math.round(h / 24); return d === 1 ? "أمس" : `قبل ${ar(d)} يوم`; };
const favGame = st => { let b = null, n = 0; Object.keys(GAMES).forEach(g => { const c = st?.["g_" + g] || 0; if (c > n) { n = c; b = g; } }); return b ? GAMES[b] : "—"; };
function topList() {
  const L = adm.top || [], now = Date.now(), wk = now - 7 * 864e5;
  const seen = u => u.lastSeen?.toMillis?.() || 0, made = u => u.createdAt?.toMillis?.() || 0;
  const favs = {}; L.forEach(u => { const g = favGame(u.stats); if (g !== "—") favs[g] = (favs[g] || 0) + 1; });
  const topFav = Object.entries(favs).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";
  const seg = [["games", "الأكثر لعب"], ["seen", "آخر دخول"], ["new", "الجدد"]].map(([k, t]) => `<button class="chip" data-tops="${k}" aria-pressed="${(adm.topSort || "games") === k}">${t}</button>`).join("");
  const rows = L.map((u, i) => { const ls = seen(u), on = ls && now - ls < ONLINE_MS, j = made(u), jd = j ? new Date(j) : null;
    return `<div class="trow"><span class="t-rk">${ar(i + 1)}</span><div class="t-nm"><b dir="ltr">@${esc(u.username || "؟")}${on ? `<i class="t-on"></i>` : ""}</b><small>${esc(favGame(u.stats))} · آخر دخول: ${relAgo(ls)}</small></div><div class="t-st"><b>${ar(u.stats?.games || 0)}</b><small>جولة</small></div><div class="t-st"><b>${jd ? ar(jd.getDate()) + "/" + ar(jd.getMonth() + 1) : "—"}</b><small>سجّل</small></div><button class="btn small" data-topu="${esc(u.username || "")}">ملفه</button></div>`; }).join("");
  return `<div class="seg-row">${seg}</div>
    ${adm.topLoading ? `<p class="hint">نجيب القائمة…</p>` : !L.length ? `<p class="hint">ما فيه لاعبين للحين.</p>` : `
    <div class="t-sum"><div><b>${ar(L.filter(u => seen(u) > wk).length)}</b><small>دخلوا هالأسبوع</small></div><div><b>${ar(L.filter(u => now - seen(u) < ONLINE_MS).length)}</b><small>داخلين الحين</small></div><div><b>${esc(topFav)}</b><small>أكثر لعبة</small></div></div>
    <p class="hint">من أعلى ${ar(TOP_N)} حساب حسب الترتيب اللي فوق.</p><div class="t-list">${rows}</div>`}`;
}
async function findPlayer(raw) {
  const key = raw.trim().replace(/^@/, "").toLowerCase();
  if (!USER_RE.test(key)) return toast("اكتب يوزر صحيح");
  adm.pLoading = true; render(false);
  try {
    const n = await getDoc(doc(db, "usernames", key));
    if (!n.exists()) { adm.player = null; toast("ما لقينا هذا اليوزر"); }
    else {
      const uid = n.data().uid;
      const [u, b] = await Promise.all([getDoc(doc(db, "users", uid)), getDoc(doc(db, "bans", uid)).catch(() => null)]);
      adm.player = u.exists() ? { uid, ...u.data(), banned: !!b?.exists() } : null;
      if (!adm.player) toast("الحساب محذوف");
    }
  } catch (e) { console.error(e); toast("ما قدرنا نجيب اللاعب"); }
  adm.pLoading = false; render(false);
}
async function playerUpdate(upd, msg) {
  const p = adm.player; if (!p) return;
  try { await updateDoc(doc(db, "users", p.uid), upd); toast(msg); await findPlayer(p.username); }
  catch (e) { console.error(e); toast("ما زبط"); }
}
// المالك يعطي مستوى: نحط الخبرة على أول المستوى
function setLevel(L) {
  const p = adm.player; L = Math.round(Number(L)); if (!p) return;
  if (!(L >= 1 && L <= MAXL)) return toast(`المستوى من ١ إلى ${ar(MAXL)}`);
  const up = L > lvlOf(p.xp || 0); // نافذة الهدية بس لو رفعناه
  playerUpdate(up ? { xp: lvlXp(L), owned: arrayUnion(`gn_${Date.now()}_lvl${L}`) } : { xp: lvlXp(L) }, `صار @${p.username} مستوى ${ar(L)} ⭐`);
}
// التوثيق: قائمة يوزرات في config/verified
async function setVerified(name, on) {
  const k = String(name || "").toLowerCase(); if (!k) return;
  const list = new Set(VERIFIED); on ? list.add(k) : list.delete(k);
  try { await setDoc(doc(db, "config", "verified"), { names: [...list].slice(0, 500) }); VERIFIED = list; toast(on ? `توثّق @${name} ✔️` : `انشال التوثيق من @${name}`); render(false); }
  catch (e) { console.error(e); toast("ما زبط"); }
}
// يوزر من حرفين: المالك بس يعطيه، ويتبدل يوزر اللاعب
async function giveShortName(raw) {
  const p = adm.player; if (!p) return;
  const self = p.uid === me.uid && [OWNER, OWNER_OLD].includes(me.username.toLowerCase());
  if (!self && (p.uid === me.uid || STAFF(p.username))) return toast("ما تقدر تغيّر يوزر حسابك أو الحساب الرسمي من هنا");
  const v = String(raw || "").trim().replace(/^@/, ""), k = v.toLowerCase();
  if (!/^[A-Za-z0-9_-]{2}$/.test(v)) return toast("اليوزر لازم يكون حرفين بالضبط (حروف إنجليزية أو أرقام)");
  if (RESERVED.has(k) || (k === OWNER && !self) || k === OWNER_OLD) return toast("هذا اليوزر محجوز");
  try {
    await runTransaction(db, async tx => {
      const nRef = doc(db, "usernames", k), n = await tx.get(nRef);
      if (n.exists() && n.data().uid !== p.uid) throw new Error("taken");
      if (!n.exists()) tx.set(nRef, { uid: p.uid }); // لو محجوز له من قبل ما نعيد إنشاءه
      if (p.username.toLowerCase() !== k && p.username.toLowerCase() !== OWNER_OLD) tx.delete(doc(db, "usernames", p.username.toLowerCase()));
      tx.update(doc(db, "users", p.uid), { username: v });
    });
    const wasV = VERIFIED.has(p.username.toLowerCase());
    toast(`صار يوزره @${v} 🔥`);
    if (self) { me.username = v; render(false); }
    if (wasV) { await setVerified(p.username, false); await setVerified(v, true); }
    await findPlayer(v);
  } catch (e) { console.error(e); toast(e.message === "taken" ? "اليوزر مأخوذ" : "ما زبط"); }
}
function giveItem(id) {
  const it = SHOP.find(x => x.id === id), p = adm.player; if (!it || !p) return;
  const upd = {};
  const gr = it.picks ? it.grants.filter(g => !NEWC.has(g)) : it.grants;
  upd.owned = arrayUnion(...gr, `gn_${Date.now()}_${it.id}`); // العلامة تطلّع له نافذة «وصلتك هدية»
  if (it.days) upd.vipUntil = Math.max(Date.now(), p.vipUntil || 0) + it.days * 86400000;
  playerUpdate(upd, `انعطى «${it.name}» لـ@${p.username} 🎁`);
}
const tsDate = t => { const d = t?.toDate ? t.toDate() : typeof t === "number" ? new Date(t) : null; return d ? d.toLocaleDateString("ar-SA", { day: "numeric", month: "short", year: "numeric" }) : "—"; };
const tsAgo = t => { const ms = t?.toMillis ? t.toMillis() : 0; if (!ms) return "—"; const m = Math.round((Date.now() - ms) / 60000);
  return m < 3 ? "أونلاين الحين" : m < 60 ? `قبل ${ar(m)} دقيقة` : m < 1440 ? `قبل ${ar(Math.round(m / 60))} ساعة` : `قبل ${ar(Math.round(m / 1440))} يوم`; };
function playerCard(p) {
  const vip = (p.vipUntil || 0) > Date.now(), muted = (p.mutedUntil || 0) > Date.now();
  const items = (p.owned || []).filter(id => !/^gn_/.test(id)).map(id => SHOP.find(x => x.id === id)?.name || FRAMES[id] || DECO_NAMES[id] || id);
  const row = (k, v) => `<div class="pk"><span>${k}</span><b>${v}</b></div>`;
  return `<div class="pcard apc">
    <div class="row-h"><div class="pc-who">${avatar(p.username, p.photo, 44)}<div><b dir="ltr">${at(p.username)}</b><span class="hint">${tsAgo(p.lastSeen)}</span></div></div>
      ${p.banned ? `<span class="tag bad">محظور</span>` : muted ? `<span class="tag bad">مكتوم</span>` : vip ? `<span class="tag">VIP</span>` : ""}</div>
    <div class="pkv">
      ${row("المستوى", ar(lvlOf(p.xp)))}${row("الخبرة", ar(p.xp || 0))}${row("الجولات", ar(p.stats?.games || 0))}${row("السلسلة", ar(p.streak || 0) + " 🔥")}
      ${row("سجّل", tsDate(p.createdAt))}${row("VIP", vip ? "لين " + tsDate(p.vipUntil) : "لا")}${row("التحذيرات", ar(p.warns || 0) + " / ٣")}${row("آخر كود", p.lastCode ? `<span dir="ltr">${esc(p.lastCode)}</span>` : "—")}
    </div>
    <div><span class="label">أغراضه</span><p class="lead">${items.length ? items.map(esc).join("، ") : "ما عنده شي"}</p></div>
    <div class="row"><select class="txt" id="pGive" aria-label="الهدية">${SHOP.map(it => `<option value="${it.id}">${it.name}</option>`).join("")}</select><button class="btn small good" id="pGiveB">أعطه 🎁</button></div>
    <div class="row"><input class="txt nlvl" id="pLvl" type="number" min="1" max="${MAXL}" dir="ltr" placeholder="المستوى" aria-label="المستوى" value="${lvlOf(p.xp)}"><button class="btn small grow" id="pLvlB">أعطه المستوى ⭐</button></div>
    <div class="row"><div class="uinput"><span>@</span><input id="pShort" maxlength="2" dir="ltr" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="حرفين" aria-label="يوزر من حرفين"></div><button class="btn small" id="pShortB">أعطه يوزر حرفين</button></div>
    <div class="row">${isVerified(p.username) ? (STAFF(p.username) ? `<span class="hint">موثّق دايمًا ${VBADGE}</span>` : `<button class="btn small ghost" id="pUnver">شيل التوثيق</button>`) : `<button class="btn small" id="pVer">وثّقه ${VBADGE}</button>`}</div>
    <div class="row wrap">
      ${vip ? `<button class="btn small ghost" id="pNoVip">شيل VIP</button>` : ""}
      ${muted || p.warns ? `<button class="btn small ghost" id="pUnmute">فك الكتم والتحذيرات</button>` : `<button class="btn small ghost" id="pMute">اكتمه ٢٤ ساعة</button>`}
      ${p.banned ? `<button class="btn small ghost" id="pUnban">فك الحظر</button>` : STAFF(p.username) ? "" : `<button class="btn small danger" id="pBan">احظره</button>`}
    </div></div>`;
}

/* ---------- إشعار لكل اللاعبين ---------- */
async function broadcastPush(title, body) {
  if (adm.bc?.busy) return;
  adm.bc = { busy: true, sent: 0 }; render(false);
  let cursor = null, rounds = 0;
  try {
    do {
      const t = await auth.currentUser.getIdToken();
      const r = await fetch(PUSH_URL, { method: "POST", headers: { Authorization: "Bearer " + t, "Content-Type": "application/json" }, body: JSON.stringify({ kind: "all", title, body, cursor }) });
      if (!r.ok) throw new Error("push " + r.status);
      const j = await r.json(); adm.bc.sent += j.sent || 0; cursor = j.next;
      const el = document.getElementById("bcProg"); if (el) el.textContent = `انرسل لـ ${ar(adm.bc.sent)} جهاز…`;
    } while (cursor && ++rounds < 500);
    toast(`انرسل الإشعار لـ ${ar(adm.bc.sent)} جهاز ✅`);
    adm.bc = { busy: false, done: adm.bc.sent };
  } catch (e) {
    console.error(e); toast(String(e.message).includes("403") || String(e.message).includes(" 400") ? "السيرفر ما قبل، تأكد إنك حدّثت كود Cloudflare" : "ما كمل الإرسال، جرّب مرة ثانية");
    adm.bc = { busy: false, done: adm.bc.sent };
  }
  render(false);
}

/* ---------- إشعارات مجدولة (السيرفر يرسلها في وقتها) ---------- */
const SP_DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت", "كل يوم"];
const spTime = hm => { const [h, m] = String(hm || "0:0").split(":").map(Number); return `${ar(((h + 11) % 12) + 1)}:${m < 10 ? "٠" : ""}${ar(m)} ${h >= 12 ? "م" : "ص"}`; };
async function spLoad() {
  adm.spLoading = true;
  try { const s = await getDoc(doc(db, "config", "schedPush")); const d = s.exists() ? s.data() : {}; adm.sp = { items: d.items || [], fired: d.fired || {}, lastRun: d.lastRun || null }; }
  catch (e) { console.error(e); adm.sp = { items: [], fired: {}, err: 1 }; }
  adm.spLoading = false; if (screen === "admin") render(false);
}
async function spSave(items, msg) {
  try { await setDoc(doc(db, "config", "schedPush"), { items }, { merge: true }); adm.sp.items = items; toast(msg || "انحفظ ✅"); }
  catch (e) { console.error(e); toast("ما انحفظ، جرّب مرة ثانية"); }
  render(false);
}
function spView() {
  if (!adm.sp) return `<p class="hint">يحمّل…</p>`;
  const dr = adm.spDraft || {};
  const list = adm.sp.items.map(it => {
    const done = !it.repeat && adm.sp.fired?.[it.id];
    const live = it.on && !done;
    const when = (it.repeat ? (it.dow == 7 ? "كل يوم" : "كل " + SP_DAYS[it.dow]) : "مرة وحدة · " + SP_DAYS[it.dow]) + " · " + spTime(it.hm);
    return `<div class="spi ${live ? "" : "off"}"><div class="spt"><b>${esc(it.title)}</b><span>${esc(it.body)}</span><em>${esc(when)}${done ? " · انرسل ✅" : !it.on ? " · موقّف" : ""}</em></div>
      <div class="spa">${done ? "" : `<button class="btn small ${it.on ? "ghost" : "good"}" data-sptog="${esc(it.id)}">${it.on ? "أوقفه" : "شغّله"}</button>`}<button class="btn small ghost" data-spdel="${esc(it.id)}">احذف</button></div></div>`;
  }).join("");
  const lr = adm.sp.lastRun;
  return `<div class="splist">${list || `<p class="hint">ما فيه إشعارات مجدولة للحين.</p>`}</div>
    <input class="txt" id="spTitle" maxlength="60" placeholder="العنوان: الشلة جاهزة؟" value="${esc(dr.t || "")}">
    <textarea class="txt" id="spBody" rows="2" maxlength="160" placeholder="الكلام: افتحوا روق وجيبوا ربعكم 🔥">${esc(dr.b || "")}</textarea>
    <div class="row sprow"><select class="txt" id="spDow" aria-label="اليوم">${SP_DAYS.map((d, i) => `<option value="${i}" ${(dr.d ?? 4) == i ? "selected" : ""}>${d}</option>`).join("")}</select><input class="txt" id="spHm" type="time" aria-label="الساعة" value="${esc(dr.h || "21:00")}"></div>
    <div class="row sprep"><button class="btn small ${dr.r === false ? "ghost" : "good"}" data-sprep="1">كل أسبوع</button><button class="btn small ${dr.r === false ? "good" : "ghost"}" data-sprep="0">مرة وحدة</button></div>
    <button class="btn" id="spAdd">جدول الإشعار</button>
    <p class="hint">بتوقيت السعودية، وينرسل خلال دقايق من الوقت. لا تكثر منها عشان ما يقفلون الإشعارات.${lr?.at ? ` آخر واحد انرسل لـ ${ar(lr.sent || 0)} جهاز.` : ""}</p>`;
}

async function saveAnnounce(text) {
  try {
    if (!text.trim()) { await deleteDoc(doc(db, "config", "announce")); toast("انشال الإعلان"); return; }
    await setDoc(doc(db, "config", "announce"), { text: text.trim().slice(0, 200), at: serverTimestamp() });
    toast("انرسل الإعلان لكل اللاعبين");
  } catch (e) { console.error(e); toast("ما قدرنا ننشر الإعلان"); }
}

/* ================= الشات ================= */
const EMOJIS = ["😂", "🤣", "😅", "😍", "😎", "🤔", "😮", "😡", "😭", "👍", "👏", "🙏", "🔥", "❤️", "💯", "🎉", "👀", "🕵️", "🤝", "✋"];
const cleanMsg = t => String(t || "").replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "").trim();
const timeOf = ts => { const d = ts?.toDate?.(); return d ? d.toLocaleTimeString("ar-SA", { hour: "numeric", minute: "2-digit" }) : ""; };
const GIFT_RE = /^🎁GIFT:([a-z_0-9]{2,12}):([A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4})$/;
function msgHtml(m, mine, showName) {
  const g = GIFT_RE.exec(m.text || "");
  if (g) {
    const it = SHOP.find(x => x.id === g[1]);
    return `<div class="msg ${mine ? "me" : ""}"><div class="bub gift"><span class="gift-ic" aria-hidden="true">🎁</span>
      <b>${mine ? "أهديت" : "جاتك هدية!"}</b><span>${esc(it ? it.name : "هدية من المتجر")}</span>
      ${mine ? "" : `<button class="btn small" data-gift="${esc(g[2])}">افتح الهدية</button>`}<span class="msg-time">${timeOf(m.at)}</span></div></div>`;
  }
  return `<div class="msg ${mine ? "me" : ""}">
    ${mine ? "" : `<button class="msg-av" data-who="${esc(m.uid || m.from || "")}" aria-label="بروفايل ${esc(m.name || "")}">${avatar(m.name || "", prof(m.uid || m.from)?.photo, 28)}</button>`}
    <div class="bub">${showName && !mine ? `<span class="msg-n" dir="ltr">${at(m.name || "")}</span>` : ""}<span class="msg-t" dir="auto">${esc(censor(m.text))}</span><span class="msg-time">${timeOf(m.at)}</span></div>
  </div>`;
}
function emojiBar(target) {
  return `<div class="emo" role="group" aria-label="إيموجي">${EMOJIS.map(e => `<button type="button" data-emo="${e}" data-for="${target}">${e}</button>`).join("")}</div>`;
}
function bindEmoji(root) {
  root.querySelectorAll("[data-emo]").forEach(b => b.addEventListener("click", () => {
    const inp = document.getElementById(b.dataset.for); if (!inp) return;
    const st = inp.selectionStart ?? inp.value.length, en = inp.selectionEnd ?? inp.value.length;
    inp.value = inp.value.slice(0, st) + b.dataset.emo + inp.value.slice(en);
    inp.focus(); const p = st + b.dataset.emo.length; try { inp.setSelectionRange(p, p); } catch (e) {}
  }));
}

// ---- رياكشنات طايرة داخل الغرفة ----
const RX = ["😂", "🔥", "💀", "😱", "👏", "❤️"];
function floatRx(e, name) {
  if (screen !== "room") return;
  const el = document.createElement("div"); el.className = "rx-fly"; el.setAttribute("aria-hidden", "true");
  el.style.setProperty("--x", (10 + Math.random() * 70).toFixed(1) + "vw"); el.style.setProperty("--w", (Math.random() * 40 - 20).toFixed(0) + "px");
  el.innerHTML = `<b>${e}</b>${name ? `<span dir="ltr">${esc(name)}</span>` : ""}`;
  document.body.appendChild(el); setTimeout(() => el.remove(), 2600);
}
function sendRx(e) {
  if (!roomCode || Date.now() - (ui.rxAt || 0) < 900) return; ui.rxAt = Date.now();
  floatRx(e, me.username);
  setDoc(doc(db, "rooms", roomCode, "rx", me.uid), { e, n: Date.now(), at: serverTimestamp() }).catch(() => {});
}
function showRxBar() {
  let bar = document.getElementById("rxBar");
  if (!roomCode || screen !== "room") { bar?.remove(); return; }
  if (bar) { bar.classList.toggle("top", room?.phase === "uno"); return; }
  bar = document.createElement("div"); bar.id = "rxBar"; bar.className = "rx-bar";
  bar.innerHTML = `<div class="rx-tray" role="group" aria-label="رياكشن">${RX.map(e => `<button data-rx="${e}" aria-label="${e}">${e}</button>`).join("")}</div><button class="rx-tog" aria-label="رياكشن" aria-expanded="false">😂</button>`;
  bar.querySelector(".rx-tog").addEventListener("click", () => { const o = bar.classList.toggle("open"); bar.querySelector(".rx-tog").setAttribute("aria-expanded", o); });
  bar.querySelectorAll("[data-rx]").forEach(b => b.addEventListener("click", () => sendRx(b.dataset.rx)));
  bar.classList.toggle("top", room?.phase === "uno");
  document.body.appendChild(bar);
}

// ---- شات الغرفة ----
function chatUnread() {
  const seen = ui.chatSeen || 0;
  return roomChat.filter(m => m.uid !== me?.uid && !isBlocked(m.uid) && (m.at?.toMillis?.() || 0) > seen).length;
}
function showChatFab() {
  showRxBar();
  let fab = document.getElementById("chatFab");
  if (!roomCode || screen !== "room") { fab?.remove(); return; }
  if (!fab) {
    fab = document.createElement("button");
    fab.id = "chatFab"; fab.className = "chat-fab"; fab.setAttribute("aria-label", "شات الغرفة");
    fab.addEventListener("click", openChatPanel);
    document.body.appendChild(fab);
  }
  const n = document.getElementById("chatPanel") ? 0 : chatUnread();
  document.getElementById("gChat")?.classList.toggle("dot", n > 0);
  fab.innerHTML = `💬<span>شات</span>${n ? `<i class="badge">${ar(n)}</i>` : ""}`;
}
function openChatPanel() {
  if (document.getElementById("chatPanel")) return;
  const el = document.createElement("div");
  el.id = "chatPanel"; el.className = "sheet-bg"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "شات الغرفة");
  el.innerHTML = `<div class="chat-sheet">
    <div class="chat-head"><b>شات الغرفة</b><span class="hint" dir="ltr">${esc(roomCode)}</span><button class="btn small ghost" id="chatX">إغلاق</button></div>
    <div class="chat-list" id="chatList"></div>
    ${emojiBar("chatIn")}
    <form class="chat-form" id="chatF"><input class="txt" id="chatIn" dir="auto" maxlength="300" placeholder="اكتب رسالة…" autocomplete="off"><button class="btn small">إرسال</button></form>
  </div>`;
  document.body.appendChild(el);
  bindEmoji(el);
  el.addEventListener("click", e => { if (e.target === el) closeChatPanel(); });
  el.querySelector("#chatX").addEventListener("click", closeChatPanel);
  el.querySelector("#chatList").addEventListener("click", e => { const b = e.target.closest("[data-who]"); if (b?.dataset.who) showProfile(b.dataset.who); });
  el.querySelector(".chat-head").insertAdjacentHTML("afterend", `<p class="hint chat-tip">اضغط صورة أي أحد عشان تبلّغ أو تحظر${isHost() ? " أو تطرد" : ""}.</p>`);
  el.querySelector("#chatF").addEventListener("submit", async e => {
    e.preventDefault();
    const inp = document.getElementById("chatIn"), text = cleanMsg(inp.value).slice(0, 300);
    if (!text || !roomCode) return;
    if (!(await botGate(text))) { inp.value = ""; return; }
    inp.value = "";
    try { await addDoc(collection(db, "rooms", roomCode, "chat"), { uid: me.uid, name: me.username, text, at: serverTimestamp() }); }
    catch (err) { console.error(err); toast("ما انرسلت الرسالة"); inp.value = text; }
  });
  updateRoomChat();
  showChatFab();
  document.getElementById("chatIn").focus({ preventScroll: true });
}
function closeChatPanel() {
  const el = document.getElementById("chatPanel"); if (!el) return;
  ui.chatSeen = Date.now(); el.remove(); showChatFab();
}
function updateRoomChat() {
  const list = document.getElementById("chatList");
  if (list) {
    const nearBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 80;
    const shown = roomChat.filter(m => !isBlocked(m.uid));
    list.innerHTML = shown.length ? shown.map(m => msgHtml(m, m.uid === me.uid, true)).join("")
      : `<p class="hint center chat-empty">ما فيه رسايل للحين. قول هلا 👋</p>`;
    if (nearBottom || !list.dataset.init) { list.scrollTop = list.scrollHeight; list.dataset.init = "1"; }
    ui.chatSeen = Date.now();
  }
  showChatFab();
}

// ---- الخاص ----
const chatId = uid => pairId(me.uid, uid);
function unreadCount() {
  return inbox.filter(c => c.lastFrom && c.lastFrom !== me?.uid && (c.lastAt?.toMillis?.() || 0) > (c.read?.[me.uid]?.toMillis?.() || 0)).length;
}
let dmMsgs = [];
function openDm(uid) {
  if (!friends.has(uid)) { toast("لازم تكونون أصحاب عشان تراسله"); return; }
  ui.dmWith = uid; dmMsgs = [];
  go("dm");
  sub("dm", onSnapshot(query(collection(db, "chats", chatId(uid), "msgs"), orderBy("at", "desc"), limit(100)), q => {
    dmMsgs = q.docs.map(d => ({ id: d.id, ...d.data() })).reverse();
    updateDmList(); markDmRead();
  }, e => { console.error(e); }));
}
function markDmRead() {
  const uid = ui.dmWith; if (!uid) return;
  const c = inbox.find(x => x.id === chatId(uid));
  if (!c) return;
  if ((c.read?.[me.uid]?.toMillis?.() || 0) >= (c.lastAt?.toMillis?.() || 0)) return;
  updateDoc(doc(db, "chats", c.id), { ["read." + me.uid]: serverTimestamp() }).catch(() => {});
}
function updateDmList() {
  const list = document.getElementById("dmList"); if (!list) return;
  const f = friends.get(ui.dmWith);
  list.innerHTML = dmMsgs.length ? dmMsgs.map(m => msgHtml({ ...m, name: m.from === me.uid ? me.username : f?.username }, m.from === me.uid, false)).join("")
    : `<p class="hint center chat-empty">ابدأ السالفة 👋</p>`;
  list.scrollTop = list.scrollHeight;
}
async function sendDm(uid, text) {
  const pid = chatId(uid), b = writeBatch(db);
  b.set(doc(db, "chats", pid), { members: pid.split("_"), last: GIFT_RE.test(text) ? "🎁 هدية" : text.slice(0, 80), lastAt: serverTimestamp(), lastFrom: me.uid, read: { [me.uid]: serverTimestamp() } }, { merge: true });
  b.set(doc(collection(db, "chats", pid, "msgs")), { from: me.uid, text, at: serverTimestamp() });
  await b.commit();
  pushNotify(uid, "dm");
}

const VIEWS = {};

VIEWS.inbox = () => {
  const chatted = new Set();
  const rows = inbox.map(c => {
    const other = c.members.find(m => m !== me.uid); chatted.add(other);
    const f = friends.get(other) || prof(other) || { username: "…" };
    const unread = c.lastFrom !== me.uid && (c.lastAt?.toMillis?.() || 0) > (c.read?.[me.uid]?.toMillis?.() || 0);
    return `<button class="ib ${unread ? "unread" : ""}" data-dm="${esc(other)}">
      <span class="av-wrap">${avatar(f.username, f.photo, 46)}${friends.get(other) ? `<i class="dot ${isOnline(friends.get(other)) ? "on" : ""}"></i>` : ""}</span>
      <span class="ib-t"><span class="ib-n" dir="ltr">${at(f.username)}</span><span class="ib-l" dir="auto">${c.lastFrom === me.uid ? "أنت: " : ""}${esc(c.last || "")}</span></span>
      <span class="ib-r"><span class="ib-time">${timeOf(c.lastAt)}</span>${unread ? `<i class="ib-dot"></i>` : ""}</span></button>`;
  }).join("");
  const others = [...friends.entries()].filter(([u]) => !chatted.has(u));
  V.innerHTML = `<section>
    <h2>الرسائل</h2>
    ${rows ? `<div class="list">${rows}</div>` : `<p class="hint">ما عندك محادثات للحين.</p>`}
    ${others.length ? `<div class="field"><span class="label">ابدأ محادثة مع</span>
      <div class="onl">${others.map(([u, f]) => `<button class="onl-i" data-dm="${esc(u)}">${avatar(f.username, f.photo, 48)}${isOnline(f) ? `<i class="dot on"></i>` : ""}<span dir="ltr">${esc(f.username)}</span></button>`).join("")}</div></div>`
      : (friends.size ? "" : `<p class="hint">تقدر تراسل أصحابك بس. أضف أصحابك أول من زر «أضف صديق».</p>`)}
  </section>`;
  onAll("[data-dm]", b => openDm(b.dataset.dm));
};

VIEWS.dm = () => {
  const uid = ui.dmWith, f = friends.get(uid);
  if (!uid || !f) { go("inbox"); return; }
  V.innerHTML = `<section class="dm">
    <button class="dm-head" id="dmWho">${avatar(f.username, f.photo, 40)}<span class="who-t"><span class="nm" dir="ltr">${at(f.username)}</span><span class="who-bio">${isOnline(f) ? "أونلاين الحين" : "مو أونلاين"}</span></span></button>
    <div class="chat-list dm-list" id="dmList"></div>
    ${emojiBar("dmIn")}
    <form class="chat-form" id="dmF"><input class="txt" id="dmIn" dir="auto" maxlength="500" placeholder="اكتب رسالة…" autocomplete="off"><button class="btn small">إرسال</button></form>
  </section>`;
  bindEmoji(V);
  on("dmWho", "click", () => showProfile(uid));
  document.getElementById("dmList").addEventListener("click", e => { const b = e.target.closest("[data-gift]"); if (b) { if (IN_APP) return toast("الهدايا تنفتح من موقع روق 🎁"); redeemCode(b.dataset.gift); } });
  on("dmF", "submit", async e => {
    e.preventDefault();
    const inp = document.getElementById("dmIn"), text = cleanMsg(inp.value).slice(0, 500);
    if (!text) return;
    if (!(await botGate(text))) { inp.value = ""; return; }
    inp.value = "";
    try { await sendDm(uid, text); }
    catch (err) { console.error(err); toast("ما انرسلت. لازم تكونون أصحاب."); inp.value = text; }
  });
  updateDmList();
};

VIEWS.banned = () => {
  V.innerHTML = `<section><div class="card imposter"><span class="big">محظور</span>
    <span class="hint">حسابك موقوف من اللعب أونلاين. تقدر تلعب بجوال واحد بدون حساب.</span></div>
    <div class="foot"><button class="btn ghost" id="local">العب بجوال واحد</button><button class="btn ghost" id="out">تسجيل خروج</button></div></section>`;
  on("local", "click", () => go("local"));
  on("out", "click", () => signOut(auth));
};

VIEWS.admin = () => {
  if (!isOwner()) { go("home"); return; }
  if (!adm.stats && !adm.loading) { loadStats(); }
  const st = adm.stats;
  const tile = (n, label, tone, hint) => `<div class="stat ${tone || ""}"><span class="n">${st ? ar(n) : "…"}</span><span class="l">${label}</span>${hint ? `<span class="h">${hint}</span>` : ""}</div>`;
  V.innerHTML = `<section class="adm" data-tab="${adm.tab || "stats"}">
    <div><h2>لوحة المالك 👑</h2><p class="lead">تشوفها أنت بس.</p></div>
    <div class="atabs" role="tablist">${[["stats", "📊 الأرقام"], ["players", "👤 اللاعبين"], ["ann", "📣 الإعلانات"], ["rooms", `🟢 الغرف${adm.rooms?.length ? ` (${ar(adm.rooms.length)})` : ""}`], ["shop", "🛍️ المتجر"], ["safe", `🛡️ الحماية${adm.reports?.length ? ` (${ar(adm.reports.length)})` : ""}`]].map(([k, t]) => `<button class="atab ${(adm.tab || "stats") === k ? "on" : ""}" data-atab="${k}" role="tab" aria-selected="${(adm.tab || "stats") === k}">${t}</button>`).join("")}</div>

    <div class="field" data-at="rooms"><div class="row-h"><span class="label">🟢 الغرف الشغالة الحين</span>
      <button class="link" id="roomsReload">${adm.roomsLoading ? "يحدّث…" : "تحديث"}</button></div>
      ${!adm.rooms ? `<p class="hint">نجيب الغرف…</p>` : !adm.rooms.length ? `<p class="hint">ما فيه غرف مفتوحة الحين.</p>` : `<p class="hint">${ar(adm.rooms.length)} غرفة فيها ${ar(adm.rooms.reduce((a, r) => a + Object.keys(r.players).length, 0))} لاعب · آخر ١٢ ساعة</p>
      <div class="arooms">${adm.rooms.map(r => { const ps = Object.values(r.players || {}), mins = r.createdAt?.toMillis ? Math.round((Date.now() - r.createdAt.toMillis()) / 60000) : null;
        return `<div class="aroom"><div class="ar-top"><b dir="ltr">${esc(r.id)}</b><span class="ar-g">${esc(GAMES[r.game] || r.game || "")}</span><span class="ar-ph ${r.phase === "lobby" ? "" : "on"}">${r.phase === "lobby" ? "⏳ ينتظرون" : "🎮 يلعبون"}</span>${r.public ? `<span class="ar-pub">🌍 عامة</span>` : ""}</div>
        <div class="ar-ps">${ps.map(p => `<span dir="ltr">${at(p.name || "؟")}${p.bot ? " 🤖" : ""}</span>`).join("")}</div>
        <div class="ar-bot"><span class="hint">${ar(ps.length)} لاعب${mins != null ? ` · من ${mins < 60 ? ar(mins) + " دقيقة" : ar(Math.round(mins / 60)) + " ساعة"}` : ""}</span><button class="btn small danger" data-rclose="${esc(r.id)}">اقفلها</button></div></div>`; }).join("")}</div>`}
    </div>
    <div class="field" data-at="stats"><div class="row-h"><span class="label">📊 الأرقام</span>
      <button class="link" id="reload">${adm.loading ? "يحدّث…" : "تحديث"}</button></div>
      ${st ? `<div class="asum"><b>باختصار:</b> اليوم دخل روق <b>${ar(st.played ?? 0)}</b> لاعب بحساب${st.gToday ? `، وجرّبه <b>${ar(st.gToday)}</b> زائر جديد بدون حساب` : ""}. سجّل اليوم <b>${ar(st.today)}</b> حساب جديد، وصار عندك <b>${ar(st.total)}</b> لاعب من البداية.</div>` : ""}
      <div class="agrp"><span class="ag-h">🟢 الحين (آخر ٧ دقايق)</span><div class="stats">
        ${tile(st?.online, "لاعبين داخلين الحين", "good", "عندهم حساب وفاتحين روق")}
        ${tile(st?.gOnline ?? "—", "زوار الحين", "", "يجربون بدون حساب")}
      </div></div>
      <div class="agrp"><span class="ag-h">📅 اليوم</span><div class="stats">
        ${tile(st?.played ?? "—", "دخلوا اليوم", "good", "كل اللي فتحوا روق اليوم بحساب")}
        ${tile(st?.today, "سجّلوا اليوم", "", "حسابات جديدة انفتحت اليوم")}
        ${tile(st?.gToday ?? "—", "زوار جدد", "", "أول مرة يدخلون، بدون حساب")}
        ${tile(st?.rooms, "غرف انفتحت اليوم", "", "جلسات لعب بدأت اليوم")}
      </div></div>
      <div class="agrp"><span class="ag-h">👥 من البداية</span><div class="stats">
        ${tile(st?.total, "كل اللاعبين", "good", "كل الحسابات اللي سجّلت")}
        ${tile(VERIFIED.size, "موثّقين", "", "عليهم علامة التوثيق")}
        ${tile(adm.banned?.length ?? 0, "محظورين", (adm.banned?.length ? "bad" : ""), "ممنوعين من اللعب")}
      </div></div>
      <div class="agrp"><span class="ag-h">💰 الأكواد (المبيعات)</span><div class="stats">
        ${tile(st?.cUsed ?? "—", "أكواد انشحنت", "good", "ناس اشتروا واستخدموها")}
        ${tile(st?.cLeft ?? "—", "أكواد باقية", "", "جاهزة للبيع")}
      </div></div>
      <div class="agrp"><span class="ag-h">👑 هدية الرجوع (آخر ٣٠ يوم)</span><div class="stats">
        ${tile(adm.cb?.g ?? "—", "وصلتهم الهدية", "", "غابوا ٣ أيام وأكثر")}
        ${tile(adm.cb?.r ?? "—", "رجعوا", "good", "فتحوا روق بعد الهدية")}
      </div></div>
      ${st?.games ? (() => { const rg = adm.gRange || "day", list = rg === "day" ? adm.gDay : rg === "week" ? adm.gWeek : st.games;
        const mx = Math.max(1, ...(list || []).map(x => x.n)), tot = (list || []).reduce((a, x) => a + x.n, 0);
        const since = rg === "day" ? adm.gSince?.day : rg === "week" ? adm.gSince?.week : null;
        return `<div class="agrp"><span class="ag-h">🎮 أكثر الألعاب لعبًا</span>
        <div class="chips">${[["day", "اليوم"], ["week", "هالأسبوع"], ["all", "من البداية"]].map(([k, t]) => `<button class="chip" data-grange="${k}" aria-pressed="${rg === k}">${t}</button>`).join("")}</div>
        ${list ? `<p class="hint">المجموع: <b>${ar(tot)}</b> مرة لعب${since && rg === "week" ? ` · من ${esc(since)}` : ""}</p><div class="gbars">${list.map(x =>
        `<div class="gbar"><span>${esc(GAMES[x.g])}</span><i style="--w:${Math.round(x.n / mx * 100)}%"></i><b>${ar(x.n)}</b></div>`).join("")}</div>` : `<p class="hint">نجهّز الأرقام…</p>`}
        <p class="hint">كل لاعب في الجولة ينحسب مرة. اليوم والأسبوع ينحسبون من أول مرة تفتح فيها اللوحة، فأول يوم بيكون ناقص.</p></div>`; })() : ""}
      ${st ? `<p class="hint">ما تنحسب فيها حساباتك أنت (المالك والرسمي وحساب التجربة). آخر تحديث ${esc(st.at.toLocaleTimeString("ar-SA", { hour: "numeric", minute: "2-digit" }))}</p>` : ""}
    </div>

    ${(() => { const r = adm.ret; const pc = (x, good, ok, when) => x?.pct == null ? `<div class="stat"><span class="n">—</span><span class="l">للحين ما فيه ناس كفاية نحسب منهم</span></div>`
        : `<div class="stat ${x.pct >= good ? "good" : x.pct >= ok ? "" : "bad"}"><span class="n">${ar(x.pct)}٪</span><span class="l">رجع ${ar(x.ok)} من ${ar(x.n)}</span><span class="h">من اللي سجّلوا، كم واحد رجع ${when}</span></div>`;
      return `<div class="field" data-at="stats"><span class="label">📈 هل الناس يرجعون؟</span>
      ${r ? `<div class="agrp"><span class="ag-h">كم واحد يلعب</span><div class="stats">
        <div class="stat good"><span class="n">${r.dau == null ? "—" : ar(r.dau)}</span><span class="l">آخر ٢٤ ساعة</span></div>
        <div class="stat"><span class="n">${r.wau == null ? "—" : ar(r.wau)}</span><span class="l">آخر ٧ أيام</span></div>
        <div class="stat"><span class="n">${r.mau == null ? "—" : ar(r.mau)}</span><span class="l">آخر ٣٠ يوم</span></div></div></div>
        <div class="agrp"><span class="ag-h">يرجعون بعد ما يجربون؟</span><div class="stats">${pc(r.d1, 30, 20, "ثاني يوم")}${pc(r.d7, 12, 6, "بعد أسبوع")}</div>
        <p class="hint">🟢 ممتاز · ⚪ عادي · 🔴 يحتاج شغل. الألعاب الناجحة يرجع لها تقريبًا ٢٠–٣٠٪ ثاني يوم، و ٨–١٢٪ بعد أسبوع.</p></div>` : `<p class="hint">نحسب…</p>`}</div>`; })()}

    <div class="field" data-at="players"><span class="label">🔥 أكثر اللاعبين نشاط</span>${topList()}</div>
    <div class="field" data-at="players"><span class="label">🔎 ابحث عن لاعب</span>
      <form class="addf" id="pFindF"><div class="uinput"><span>@</span><input id="pFind" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="21" placeholder="يوزر اللاعب" aria-label="يوزر اللاعب" value="${esc(adm.player?.username || "")}"></div><button class="btn small">${adm.pLoading ? "…" : "ابحث"}</button></form>
      ${adm.player ? playerCard(adm.player) : `<p class="hint">تشوف حسابه كامل، وتقدر تعطيه منتج أو VIP هدية، أو تصلّح مشكلة شراء، أو تكتمه وتحظره.</p>`}
    </div>


    <div class="field" data-at="players"><span class="label">✔️ الحسابات الموثّقة</span>
      <p class="hint">توثّق أي أحد من بطاقته فوق (ابحث عنه واضغط «وثّقه»). العلامة سودا وفيها صح أبيض ${VBADGE}</p>
      <div class="list">${[OWNER, OFFICIAL, ...[...VERIFIED].filter(k => k !== OWNER && k !== OWNER_OLD && k !== OFFICIAL)].map(k => `<div class="li"><span class="nm" dir="ltr">${at(k)}</span>${STAFF(k) ? `<span class="tag">دايم</span>` : `<button class="btn small ghost" data-unver="${esc(k)}">شيل</button>`}</div>`).join("")}</div>
    </div>

    <div class="field" data-at="ann"><span class="label">🔔 إشعار لكل اللاعبين</span>
      <input class="txt" id="bcTitle" maxlength="60" placeholder="العنوان: لعبة جديدة نزلت 🔥" value="${esc(adm.bcDraft?.t || "")}">
      <textarea class="txt" id="bcBody" rows="2" maxlength="160" placeholder="الكلام: جربوا «كمّل الكلمة» مع شلتكم الحين!">${esc(adm.bcDraft?.b || "")}</textarea>
      <button class="btn" id="bcSend" ${adm.bc?.busy ? "disabled" : ""}>${adm.bc?.busy ? "يرسل…" : "أرسل الإشعار"}</button>
      <p class="hint" id="bcProg">${adm.bc?.busy ? `انرسل لـ ${ar(adm.bc.sent)} جهاز…` : adm.bc?.done != null ? `آخر إشعار وصل لـ ${ar(adm.bc.done)} جهاز.` : "يوصل لجوال كل اللي فعّلوا الإشعارات. لا تكثر منه عشان ما يقفلونها 😅"}</p>
    </div>

    <div class="field" data-at="ann"><span class="label">⏰ إشعارات مجدولة</span>
      ${spView()}
    </div>

    <div class="field" data-at="ann"><span class="label">📢 إعلان مكتوب فوق الصفحة</span>
      <textarea class="txt" id="annText" rows="3" maxlength="200" placeholder="مثال: نزلت لعبة جديدة الليلة 🔥">${esc(announce?.text || "")}</textarea>
      <div class="row"><button class="btn" id="annSend">انشر الإعلان</button>${announce?.text ? `<button class="btn ghost" id="annDel">شيل الإعلان</button>` : ""}</div>
      <p class="hint">${announce?.text ? "فيه إعلان منشور الحين، ويطلع فوق الصفحة لكل اللاعبين." : "ما فيه إعلان منشور."}</p>
    </div>

    <div class="field" data-at="ann"><span class="label">🖼️ البنر (يطلع آخر الصفحة الرئيسية)</span>
      ${promo?.img ? `<div class="promo preview"><img src="${esc(safeJpeg(promo.img))}" alt=""></div>` : `<p class="hint">ما فيه بنر الحين.</p>`}
      <input type="file" id="bnFile" accept="image/*" hidden>
      <input class="txt" id="bnLink" dir="ltr" placeholder="رابط اختياري يفتح لما يضغطون البنر (https://...)" value="${esc(promo?.link || "")}">
      <div class="row"><label class="btn" for="bnFile">${promo?.img ? "غيّر صورة البنر" : "ارفع صورة البنر"}</label>${promo?.img ? `<button class="btn ghost" id="bnDel">شيل البنر</button>` : ""}</div>
      ${promo?.img ? `<button class="btn ghost" id="bnLinkSave">احفظ الرابط</button>` : ""}
      <p class="hint">أفضل مقاس: صورة عريضة، مثل ١٢٠٠×٤٠٠.</p>
    </div>

    <div class="field" data-at="safe"><div class="row-h"><span class="label">البلاغات 🚩 ${adm.reports.length ? `(${ar(adm.reports.length)})` : ""}</span><button class="link" id="repLoad">تحديث</button></div>
      ${adm.reports.length ? `<div class="list">${adm.reports.map(r => `<div class="rep">
        <div class="row-h"><b dir="ltr">@${esc(r.targetName || "—")}</b><span class="tag">${esc(r.why || "")}</span></div>
        ${r.text ? `<p class="rep-t" dir="auto">${esc(r.text)}</p>` : ""}
        ${r.msgs ? `<p class="rep-m" dir="auto">رسايله: ${esc(r.msgs)}</p>` : ""}
        <span class="hint">بلّغ: <span dir="ltr">@${esc(r.byName || "")}</span> · ${esc(r.at?.toDate?.().toLocaleString("ar-SA", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) || "")}</span>
        <div class="row"><button class="btn small danger" data-repban="${esc(r.id)}">احظره</button><button class="btn small ghost" data-repmute="${esc(r.id)}">كتم يوم</button><button class="btn small ghost" data-repwarn="${esc(r.id)}">إنذار</button><button class="btn small ghost" data-repdel="${esc(r.id)}">تجاهل</button></div></div>`).join("")}</div>`
        : `<p class="hint">${adm.repLoaded ? "ما فيه بلاغات 👌" : "…"}</p>`}
    </div>

    <div class="field" data-at="shop"><span class="label">🛍️ أكواد المتجر</span>
      <form class="codegen" id="genF">
        <select class="txt" id="genItem" aria-label="المنتج">${SHOP.map(it => `<option value="${it.id}">${it.name} (${ar(it.price)} ريال)</option>`).join("")}</select>
        <div class="row"><input class="txt" id="genN" type="number" min="1" max="100" value="10" dir="ltr" aria-label="كم كود"><button class="btn small">ولّد الأكواد</button></div>
      </form>
      ${adm.codes ? `<div class="codes-out"><p class="hint">${ar(adm.codes.list.length)} كود لـ «${esc(adm.codes.name)}». انسخها وحطها في المنتج حقها في متجرك (كل كود في سطر).</p>
        <textarea class="txt" id="genOut" rows="6" dir="ltr" readonly>${adm.codes.list.join("\n")}</textarea>
        <button class="btn small" id="genCopy">انسخ الأكواد</button></div>` : ""}
      <details class="links" ${shopCfg?.base ? "" : "open"}><summary>رابط المتجر وروابط المنتجات</summary>
        <label class="lk"><span><b>رابط المتجر</b></span><input class="txt" id="shopBaseIn" dir="ltr" placeholder="https://jalsah.rmz.gg" value="${esc(shopCfg?.base || "")}"></label>
        <p class="hint">وتحت رابط كل منتج عشان زر «اشترِ» يفتحه على طول. إذا خليته فاضي يفتح رابط المتجر.</p>
        ${SHOP.map(it => `<label class="lk"><span>${it.name}</span><input class="txt" data-link="${it.id}" dir="ltr" placeholder="https://..." value="${esc(shopCfg?.links?.[it.id] || "")}"></label>`).join("")}
        <button class="btn small" id="saveLinks">احفظ الروابط</button></details></div>

    <div class="field" data-at="safe"><span class="label">🤖 فك كتم / صفّر تحذيرات البوت</span>
      <form class="addf" id="unmuteF"><div class="uinput"><span>@</span><input id="unmuteName" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="21" placeholder="يوزر اللاعب" aria-label="يوزر اللاعب"></div><button class="btn small good">صفّر</button></form>
      <p class="hint">البوت يحذّر اللي يسب، وبعد ٣ تحذيرات يكتمه ٢٤ ساعة. من هنا تفك كتمه وترجع تحذيراته صفر.</p></div>

    <div class="field" data-at="safe"><span class="label">🚫 حظر لاعب</span>
      <form class="addf" id="banF"><div class="uinput"><span>@</span><input id="banName" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="21" placeholder="يوزر اللاعب" aria-label="يوزر اللاعب"></div><button class="btn small danger">احظر</button></form>
      <p class="hint">المحظور ما يقدر يسوي غرف، ولا يدخلها، ولا يضيف أحد.</p>
      ${adm.banned.length ? `<div class="list">${adm.banned.map(b => `
        <div class="li"><span class="nm" dir="ltr">@${esc(b.name || "—")}</span><button class="btn small ghost" data-unban="${esc(b.uid)}">فك الحظر</button></div>`).join("")}</div>`
        : (st ? `<p class="hint">ما فيه أحد محظور.</p>` : "")}
    </div>
  </section>`;
  on("reload", "click", () => loadStats(true));
  onAll("[data-grange]", b => { adm.gRange = b.dataset.grange; render(false); });
  on("roomsReload", "click", loadRooms);
  onAll("[data-rclose]", b => { if (!confirmTap(b, "متأكد؟ اضغط مرة ثانية")) return; closeRoomAdm(b.dataset.rclose); });
  if (adm.tab === "rooms" && !adm.rooms && !adm.roomsLoading) loadRooms();
  on("pFindF", "submit", e => { e.preventDefault(); findPlayer(document.getElementById("pFind").value); });
  if (adm.tab === "players" && !adm.top && !adm.topLoading) loadTop(adm.topSort || "games");
  onAll("[data-tops]", b => loadTop(b.dataset.tops));
  onAll("[data-topu]", b => { if (b.dataset.topu) { findPlayer(b.dataset.topu); document.getElementById("pFind")?.scrollIntoView({ behavior: "smooth", block: "center" }); } });
  on("pGiveB", "click", e => { if (confirmTap(e.currentTarget, "متأكد؟")) giveItem(document.getElementById("pGive").value); });
  on("pLvlB", "click", e => { if (confirmTap(e.currentTarget, "متأكد؟")) setLevel(document.getElementById("pLvl").value); });
  on("pShortB", "click", e => { if (confirmTap(e.currentTarget, "متأكد؟ يتغير يوزره")) giveShortName(document.getElementById("pShort").value); });
  on("pVer", "click", () => setVerified(adm.player.username, true));
  on("pUnver", "click", e => { if (confirmTap(e.currentTarget, "متأكد؟")) setVerified(adm.player.username, false); });
  onAll("[data-unver]", b => setVerified(b.dataset.unver, false));
  onAll("[data-atab]", b => { adm.tab = b.dataset.atab; render(false); });
  on("pNoVip", "click", e => { if (confirmTap(e.currentTarget, "متأكد؟")) playerUpdate({ vipUntil: 0 }, "انشال VIP"); });
  on("pMute", "click", e => { if (confirmTap(e.currentTarget, "متأكد؟")) playerUpdate({ mutedUntil: Date.now() + 86400000 }, "انكتم ٢٤ ساعة 🔇"); });
  on("pUnmute", "click", () => playerUpdate({ warns: 0, mutedUntil: 0 }, "تصفّرت تحذيراته وانفك كتمه ✅"));
  on("pBan", "click", async e => { if (!confirmTap(e.currentTarget, "متأكد؟")) return; await banUser(adm.player.username); findPlayer(adm.player.username); });
  on("pUnban", "click", async () => { await unbanUser(adm.player.uid); findPlayer(adm.player.username); });
  const bcSave = () => adm.bcDraft = { t: document.getElementById("bcTitle").value, b: document.getElementById("bcBody").value };
  on("bcTitle", "input", bcSave); on("bcBody", "input", bcSave);
  on("bcSend", "click", e => {
    const t = document.getElementById("bcTitle").value.trim(), b = document.getElementById("bcBody").value.trim();
    if (!t || !b) return toast("اكتب العنوان والكلام");
    if (!confirmTap(e.currentTarget, "بيوصل لكل اللاعبين، أرسل؟")) return;
    broadcastPush(t, b);
  });
  if (adm.tab === "ann" && !adm.sp && !adm.spLoading) spLoad();
  const spDr = () => { const g = id => document.getElementById(id); if (!g("spTitle")) return; adm.spDraft = { ...(adm.spDraft || {}), t: g("spTitle").value, b: g("spBody").value, d: +g("spDow").value, h: g("spHm").value }; };
  ["spTitle", "spBody", "spDow", "spHm"].forEach(id => { on(id, "input", spDr); on(id, "change", spDr); });
  onAll("[data-sprep]", b => { spDr(); adm.spDraft = { ...(adm.spDraft || {}), r: b.dataset.sprep === "1" }; render(false); });
  on("spAdd", "click", () => {
    spDr(); const d = adm.spDraft || {};
    const t = (d.t || "").trim(), bd = (d.b || "").trim(), hm = d.h || "21:00";
    if (!t || !bd) return toast("اكتب العنوان والكلام");
    if (!/^\d{2}:\d{2}$/.test(hm)) return toast("اختر الساعة");
    if ((adm.sp?.items || []).length >= 12) return toast("الحد ١٢ إشعار، احذف واحد أول");
    const it = { id: Date.now().toString(36), title: t.slice(0, 60), body: bd.slice(0, 160), dow: Number.isInteger(d.d) ? d.d : 4, hm, repeat: d.r !== false, on: true, at: Date.now() };
    adm.spDraft = null; ["spTitle", "spBody"].forEach(id => { const el = document.getElementById(id); if (el) el.value = ""; });
    spSave([...(adm.sp?.items || []), it], "انجدول ✅");
  });
  onAll("[data-sptog]", b => spSave(adm.sp.items.map(x => x.id === b.dataset.sptog ? { ...x, on: !x.on, at: Date.now() } : x)));
  onAll("[data-spdel]", b => { if (!confirmTap(b, "متأكد؟")) return; spSave(adm.sp.items.filter(x => x.id !== b.dataset.spdel), "انحذف"); });
  if (!adm.repLoaded && !adm.repLoading) loadReports();
  on("repLoad", "click", loadReports);
  onAll("[data-repdel]", b => delReport(b.dataset.repdel));
  onAll("[data-repwarn]", async b => {
    const r = adm.reports.find(x => x.id === b.dataset.repwarn); if (!r?.target) return;
    try { await updateDoc(doc(db, "users", r.target), { warns: increment(1) }); toast("أُرسل الإنذار"); } catch (err) { console.error(err); toast("ما انحفظ الإنذار"); }
  });
  onAll("[data-repmute]", async b => {
    if (!confirmTap(b, "متأكد؟")) return;
    const r = adm.reports.find(x => x.id === b.dataset.repmute); if (!r?.target) return;
    try { await updateDoc(doc(db, "users", r.target), { mutedUntil: Date.now() + 24 * 3600 * 1000 }); toast("انكتم يوم"); } catch (err) { console.error(err); toast("ما انحفظ الكتم"); }
  });
  onAll("[data-repban]", async b => {
    if (!confirmTap(b, "متأكد؟")) return;
    const r = adm.reports.find(x => x.id === b.dataset.repban); if (!r) return;
    await banUser(r.targetName || ""); delReport(r.id);
  });
  on("annSend", "click", e => {
    const t = document.getElementById("annText").value;
    if (!t.trim()) return toast("اكتب الإعلان أول");
    if (!confirmTap(e.currentTarget, "بيطلع لكل اللاعبين، انشر؟")) return;
    saveAnnounce(t);
  });
  on("annDel", "click", () => saveAnnounce(""));
  on("banF", "submit", e => {
    e.preventDefault();
    const btn = e.currentTarget.querySelector("button");
    if (!confirmTap(btn, "متأكد؟")) return;
    banUser(document.getElementById("banName").value);
  });
  onAll("[data-unban]", b => unbanUser(b.dataset.unban));
  on("genF", "submit", async e => {
    e.preventDefault();
    const it = SHOP.find(x => x.id === document.getElementById("genItem").value); if (!it) return;
    const n = Math.max(1, Math.min(100, parseInt(document.getElementById("genN").value, 10) || 1));
    const rnd = () => { const b = crypto.getRandomValues(new Uint8Array(12)); return fmtCode([...b].map(x => CODE_CHARS[x % CODE_CHARS.length]).join("")); };
    const list = [...new Set(Array.from({ length: n }, rnd))];
    const b = writeBatch(db);
    list.forEach(c => b.set(doc(db, "codes", c), { item: it.id, grants: it.grants, days: it.days, by: null, at: serverTimestamp() }));
    try { await b.commit(); adm.codes = { name: it.name, list }; toast(`انسوت ${ar(list.length)} أكواد ✅`); render(true); }
    catch (err) { console.error(err); toast("ما انسوت الأكواد"); }
  });
  on("genCopy", "click", () => copyText(adm.codes.list.join("\n"), "انسخت الأكواد"));
  on("saveLinks", "click", async () => {
    const links = {};
    V.querySelectorAll("[data-link]").forEach(i => { const v = i.value.trim(); if (/^https:\/\//.test(v)) links[i.dataset.link] = v; });
    const base = document.getElementById("shopBaseIn").value.trim();
    try { await setDoc(doc(db, "config", "shop"), { links, base: /^https:\/\//.test(base) ? base : "" }); toast("انحفظت الروابط ✅"); } catch (err) { console.error(err); toast("ما انحفظت"); }
  });
  on("unmuteF", "submit", async e => {
    e.preventDefault();
    const key = document.getElementById("unmuteName").value.trim().replace(/^@/, "").toLowerCase();
    if (!USER_RE.test(key)) return toast("اكتب يوزر صحيح");
    try {
      const u = await getDoc(doc(db, "usernames", key)); if (!u.exists()) return toast("ما لقينا هذا اليوزر");
      await updateDoc(doc(db, "users", u.data().uid), { warns: 0, mutedUntil: 0 });
      document.getElementById("unmuteName").value = ""; toast("تصفّرت تحذيراته وانفك كتمه ✅");
    } catch (err) { console.error(err); toast("ما زبط"); }
  });
  on("bnFile", "change", async e => {
    const f = e.target.files?.[0]; if (!f) return;
    toast("نرفع البنر…");
    try {
      const img = await shrinkBanner(f);
      const link = document.getElementById("bnLink").value.trim();
      await setDoc(doc(db, "config", "banner"), { img, link: /^https:\/\//.test(link) ? link : "", at: serverTimestamp() });
      toast("انرفع البنر 👌");
    } catch (err) { console.error(err); toast("ما قدرنا نرفع البنر، جرّب صورة ثانية"); }
  });
  on("bnLinkSave", "click", async () => {
    const link = document.getElementById("bnLink").value.trim();
    if (link && !/^https:\/\//.test(link)) return toast("الرابط لازم يبدأ بـ https://");
    try { await updateDoc(doc(db, "config", "banner"), { link }); toast("انحفظ الرابط"); } catch (err) { console.error(err); }
  });
  on("bnDel", "click", async e => {
    if (!confirmTap(e.currentTarget, "متأكد؟")) return;
    try { await deleteDoc(doc(db, "config", "banner")); toast("انشال البنر"); } catch (err) { console.error(err); }
  });
};
const safeJpeg = p => typeof p === "string" && p.startsWith("data:image/jpeg;base64,") ? p : "";
async function shrinkBanner(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = url; });
    const W = Math.min(1200, img.naturalWidth), H = Math.round(img.naturalHeight * W / img.naturalWidth);
    const c = document.createElement("canvas"); c.width = W; c.height = Math.min(H, 900);
    c.getContext("2d").drawImage(img, 0, 0, W, H);
    let q = .85, out = c.toDataURL("image/jpeg", q);
    while (out.length > 600000 && q > .35) { q -= .1; out = c.toDataURL("image/jpeg", q); }
    if (out.length > 900000) throw new Error("big");
    return out;
  } finally { URL.revokeObjectURL(url); }
}

const BOOT_TIPS = ["نجهّز الجلسة…", "نعزم الشلة 🎉", "نجيب القهوة ☕"], BOOT_G = ["imp", "draw", "uno", "baloot", "jak", "kal", "who", "most"];
let bootN = 0;
setInterval(() => { const t = document.querySelector(".bt-tip"); if (t) t.textContent = BOOT_TIPS[(BOOT_TIPS.indexOf(t.textContent) + 1) % BOOT_TIPS.length]; }, 2600);
document.addEventListener("animationiteration", e => { if (!e.target.classList?.contains("bt-c") || !e.target.classList.contains("b")) return; bootN++; e.target.parentElement.querySelectorAll("img").forEach((im, k) => im.src = `img/gi/${BOOT_G[(bootN * 3 + k) % BOOT_G.length]}.webp?v=1`); });
VIEWS.rank = viewRank;
VIEWS.loading = () => { if (V.querySelector(".boot")) return; V.innerHTML = `<div class="boot" role="status" aria-label="جاري التحميل"><div class="bt-fan">${["a", "c", "b"].map((c, k) => `<i class="bt-c ${c}"><img src="img/gi/${BOOT_G[k]}.webp?v=1" alt=""></i>`).join("")}</div><b class="bt-logo">روق</b><span class="bt-sadu"></span><span class="bt-tip">${BOOT_TIPS[0]}</span></div>`; };

VIEWS.setup = () => {
  V.innerHTML = `<section>
    <div><h2>باقي خطوة الإعداد</h2>
    <p class="lead">اللعب أونلاين يشتغل بعد ما تلصق إعدادات Firebase في ملف firebase-config.js. الشرح في ملف اقرأني.</p></div>
    <div class="foot"><button class="btn" id="local">العب بجوال واحد</button></div></section>`;
  on("local", "click", () => go("local"));
};

VIEWS.auth = () => {
  const gOpen = !!ui.guestOpen;
  V.innerHTML = `<section>
    <div class="hero">
      <div class="hero-icons" aria-hidden="true">
        <span class="hi hi1">${ICONS.imp}</span><span class="hi hi2">${ICONS.most}</span><span class="hi hi3">${ICONS.five}</span>
      </div>
      <h2>أهلًا في روق</h2>
      <p class="lead">ألعاب جلسات تلعبها مع أصحابك. أونلاين كل واحد من جواله، أو بجوال واحد يتمرر بينكم.</p>
    </div>
    <div class="foot">
      ${APPLE_ON || NATIVE_LOGIN() ? `<button class="btn apple" id="loginApple"><span class="a-logo" aria-hidden="true">${APPLE_LOGO}</span>كمّل بحساب أبل</button>` : ""}
      ${NATIVE_LOGIN() ? `<button class="btn google" id="login"><span class="g-logo" aria-hidden="true">${GOOGLE_G}</span>كمّل بحساب قوقل</button>
      <button class="btn ghost" id="byEmail">تسجيل الدخول بالإيميل</button>` : IN_APP ? `<button class="btn" id="byEmail">تسجيل الدخول</button>
      <button class="btn ghost" id="newAcc">سوّ حساب جديد</button>` : `<button class="btn google" id="login"><span class="g-logo" aria-hidden="true">${GOOGLE_G}</span>كمّل بحساب قوقل</button>
      <button class="btn ghost" id="byEmail">تسجيل الدخول بالإيميل</button>`}
      <button class="guest-tg" id="guestTg" aria-expanded="${gOpen}">العب بدون حساب <span aria-hidden="true">${gOpen ? "▴" : "▾"}</span></button>
      ${gOpen ? `<div class="guest-box">
        <button class="btn ghost" id="local">العب بجوال واحد</button>
        <button class="btn ghost" id="gjGo">عندي كود غرفة</button>
        <button class="btn ghost" id="dGo">📅 كلمة اليوم</button>
        <p class="hint center">عشان تسوي غرف وتضيف أصحاب تحتاج حساب.</p>
      </div>` : ""}
      <p class="hint center legal-hint">بدخولك توافق على ${LEGAL_LINKS}، وتأكد إن عمرك ١٨ أو أكثر.</p>
    </div></section>`;
  on("login", "click", login);
  on("loginApple", "click", loginApple);
  on("byEmail", "click", () => { ui.emailMode = "login"; go("email"); });
  on("newAcc", "click", () => { ui.emailMode = "signup"; go("email"); });
  on("guestTg", "click", () => { ui.guestOpen = !gOpen; render(false); });
  on("local", "click", () => go("local"));
  on("gjGo", "click", () => go("gjoin"));
  on("dGo", "click", () => go("daily"));
};

const GOOGLE_G = `<svg viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>`;

const AUTH_ERR = {
  "auth/email-already-in-use": "هذا الإيميل مسجّل من قبل. سجّل دخول بدل ما تسوي حساب.",
  "auth/invalid-email": "الإيميل مكتوب غلط.",
  "auth/weak-password": "كلمة السر لازم ٨ خانات أو أكثر، وفيها حرف كبير واحد على الأقل.",
  "auth/invalid-credential": "الإيميل أو كلمة السر غلط.",
  "auth/wrong-password": "الإيميل أو كلمة السر غلط.",
  "auth/user-not-found": "ما فيه حساب بهذا الإيميل. سوّ حساب جديد.",
  "auth/too-many-requests": "محاولات كثيرة. انتظر شوي وجرّب مرة ثانية.",
  "auth/network-request-failed": "فيه مشكلة في الإنترنت.",
  "auth/operation-not-allowed": "التسجيل بالإيميل مو مفعّل في إعدادات اللعبة."
};

const EYE_ON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/></svg>`;
const EYE_OFF = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/><path d="M4 4l16 16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`;
const eyeBtn = id => `<button type="button" class="eye" data-for="${id}" aria-label="إظهار كلمة السر" aria-pressed="false">${EYE_ON}</button>`;

async function callAuth(body) {
  const r = await fetch(authUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await r.json().catch(() => ({}));
  return { ok: r.ok, ...data };
}
const LOGIN_ERR = {
  bad: "اليوزر أو كلمة السر غلط.",
  google: "هذا الحساب مسجّل بقوقل. ادخل بزر قوقل.",
  tooMany: "محاولات كثيرة. انتظر شوي وجرّب مرة ثانية.",
  disabled: "هذا الحساب موقوف."
};

function bindEyes() {
  V.querySelectorAll(".eye").forEach(b => b.addEventListener("click", () => {
    const inp = document.getElementById(b.dataset.for);
    const show = inp.type === "password";
    inp.type = show ? "text" : "password";
    b.setAttribute("aria-pressed", show);
    b.setAttribute("aria-label", show ? "إخفاء كلمة السر" : "إظهار كلمة السر");
    b.innerHTML = show ? EYE_OFF : EYE_ON;
  }));
}

VIEWS.email = () => {
  const signup = ui.emailMode !== "login";
  if (!ui.loginBy) ui.loginBy = authUrl ? "username" : "email";
  const byUser = !signup && ui.loginBy === "username";
  V.innerHTML = `<section>
    <div><h2>${signup ? "إنشاء حساب" : "تسجيل الدخول"}</h2>
    <p class="lead">${signup ? "بعدها تختار يوزرك وتبدأ تضيف أصحابك." : byUser ? "ادخل بيوزرك وكلمة السر." : "ادخل بالإيميل وكلمة السر اللي سجلت فيها."}</p></div>
    <form class="field" id="emailF" novalidate>
      ${byUser ? `<label class="label" for="un">اليوزر</label>
      <div class="uinput"><span>@</span><input id="un" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="21"></div>`
      : `<label class="label" for="em">الإيميل</label>
      <input class="txt" id="em" type="email" dir="ltr" autocomplete="email" autocapitalize="none" inputmode="email" placeholder="name@gmail.com">`}
      <label class="label" for="pw">كلمة السر</label>
      <div class="pwbox"><input class="txt" id="pw" type="password" dir="ltr" autocomplete="${signup ? "new-password" : "current-password"}" placeholder="${signup ? "Dalp2026" : ""}">${eyeBtn("pw")}</div>
      ${signup ? `<p class="hint" id="pwHint">٨ خانات أو أكثر، وفيها حرف إنجليزي كبير واحد على الأقل.</p>` : ""}
      ${signup ? `<label class="label" for="pw2">أكّد كلمة السر</label>
      <div class="pwbox"><input class="txt" id="pw2" type="password" dir="ltr" autocomplete="new-password">${eyeBtn("pw2")}</div>` : ""}
      <p class="hint msg-bad" id="emMsg" role="alert"></p>
      <button class="btn" id="emGo">${signup ? "إنشاء الحساب" : "دخول"}</button>
      ${signup ? "" : `<div class="links">
        <button type="button" class="link" id="forgot">نسيت كلمة السر؟</button>
        ${authUrl ? `<button type="button" class="link" id="switchBy">${byUser ? "نسيت اليوزر؟ ادخل بالإيميل" : "ادخل باليوزر"}</button>` : ""}
      </div>`}
    </form>
    <p class="switch">${signup ? "عندك حساب؟" : "ما عندك حساب؟"} <button type="button" class="link" id="switchMode">${signup ? "تسجيل الدخول" : "إنشاء حساب"}</button></p>
    <div class="foot"><button class="btn ghost" id="gInstead"><span class="g-logo" aria-hidden="true">${GOOGLE_G}</span>أو كمّل بقوقل</button>
      <p class="hint center">بتسجيلك توافق على ${LEGAL_LINKS}</p></div>
  </section>`;
  const msg = document.getElementById("emMsg");
  bindEyes();
  const pwIn = document.getElementById("pw"), pwHint = document.getElementById("pwHint");
  if (pwHint) pwIn.addEventListener("input", () => {
    const v = pwIn.value, okLen = v.length >= PW_MIN, okUp = HAS_UPPER.test(v);
    pwHint.className = "hint " + (!v ? "" : okLen && okUp ? "msg-ok" : "msg-bad");
    pwHint.textContent = !v ? "٨ خانات أو أكثر، وفيها حرف إنجليزي كبير واحد على الأقل."
      : (okLen ? "✓ ٨ خانات" : "✗ ٨ خانات أو أكثر") + "  ·  " + (okUp ? "✓ حرف كبير" : "✗ حرف كبير (A-Z)");
  });
  on("switchMode", "click", () => { ui.emailMode = signup ? "login" : "signup"; render(true); });
  on("switchBy", "click", () => { ui.loginBy = byUser ? "email" : "username"; render(true); });
  on("gInstead", "click", login);
  on("forgot", "click", () => go("forgot"));
  on("emailF", "submit", async e => {
    e.preventDefault();
    msg.className = "hint msg-bad"; msg.textContent = "";
    const pw = document.getElementById("pw").value;
    const btn = document.getElementById("emGo");
    const busy = on => { btn.disabled = on; btn.textContent = on ? "لحظة…" : (signup ? "إنشاء الحساب" : "دخول"); };
    if (byUser) {
      const un = document.getElementById("un").value.trim().replace(/^@/, "");
      if (!USER_RE.test(un)) { msg.textContent = "اكتب يوزرك صح."; return; }
      if (!pw) { msg.textContent = "اكتب كلمة السر."; return; }
      busy(true);
      try {
        const r = await callAuth({ action: "login", username: un, password: pw });
        if (!r.ok || !r.email) { busy(false); msg.textContent = LOGIN_ERR[r.error] || "ما زبط، جرّب مرة ثانية."; return; }
        await signInWithEmailAndPassword(auth, r.email, pw);
      } catch (err) {
        busy(false); msg.textContent = AUTH_ERR[err.code] || "فيه مشكلة في الاتصال، جرّب مرة ثانية.";
      }
      return;
    }
    const em = document.getElementById("em").value.trim();
    if (!/^\S+@\S+\.\S+$/.test(em)) { msg.textContent = AUTH_ERR["auth/invalid-email"]; return; }
    if (signup && (pw.length < PW_MIN || !HAS_UPPER.test(pw))) { msg.textContent = AUTH_ERR["auth/weak-password"]; return; }
    if (!signup && !pw) { msg.textContent = "اكتب كلمة السر."; return; }
    if (signup && pw !== document.getElementById("pw2").value) { msg.textContent = "كلمتين السر مو نفس بعض."; return; }
    busy(true);
    try {
      if (signup) await createUserWithEmailAndPassword(auth, em, pw);
      else await signInWithEmailAndPassword(auth, em, pw);
    } catch (err) {
      busy(false); msg.textContent = AUTH_ERR[err.code] || "ما زبط، جرّب مرة ثانية.";
    }
  });
};

VIEWS.forgot = () => {
  V.innerHTML = `<section>
    <div><h2>نسيت كلمة السر؟</h2>
    <p class="lead">اكتب ${authUrl ? "إيميلك أو يوزرك" : "إيميلك"}، ونرسل لك رابط تغيّر فيه كلمة السر.</p></div>
    <form class="field" id="fgF" novalidate>
      <label class="label" for="fg">${authUrl ? "الإيميل أو اليوزر" : "الإيميل"}</label>
      <input class="txt" id="fg" dir="ltr" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="${authUrl ? "الإيميل أو اليوزر" : "name@gmail.com"}">
      <p class="hint" id="fgMsg" role="status"></p>
      <button class="btn" id="fgGo">أرسل الرابط</button>
    </form>
    <div class="foot"><button class="btn ghost" id="fgBack">رجوع لتسجيل الدخول</button></div>
  </section>`;
  const msg = document.getElementById("fgMsg"), btn = document.getElementById("fgGo");
  on("fgBack", "click", () => { ui.emailMode = "login"; go("email"); });
  on("fgF", "submit", async e => {
    e.preventDefault();
    const v = document.getElementById("fg").value.trim();
    msg.className = "hint msg-bad";
    const isEmail = v.includes("@") && /^\S+@\S+\.\S+$/.test(v);
    if (!isEmail && !(authUrl && USER_RE.test(v.replace(/^@/, "")))) {
      msg.textContent = authUrl ? "اكتب إيميلك أو يوزرك صح." : "اكتب إيميلك صح."; return;
    }
    btn.disabled = true; btn.textContent = "لحظة…";
    try {
      if (isEmail) await sendPasswordResetEmail(auth, v).catch(err => { if (err.code === "auth/too-many-requests" || err.code === "auth/network-request-failed") throw err; });
      else { const r = await callAuth({ action: "reset", username: v.replace(/^@/, "") }); if (!r.ok) throw new Error("server"); }
      msg.className = "hint msg-ok";
      msg.innerHTML = "إذا عندك حساب بالإيميل وكلمة سر، بيوصلك إيميل خلال دقايق فيه رابط تغيّر منه كلمة السر.<br>📥 <b>شيّك على البريد المزعج (Junk / Spam)</b>، غالبًا يروح هناك.<br>🔵 إذا كنت مسجّل بقوقل، ما عندك كلمة سر: ارجع واضغط «كمّل بقوقل».";
      btn.textContent = "انرسل ✓";
    } catch (err) {
      btn.disabled = false; btn.textContent = "أرسل الرابط";
      msg.textContent = AUTH_ERR[err.code] || "ما قدرنا نرسل الرابط، جرّب بعد شوي.";
    }
  });
};

/* ================= تغيير اليوزر ================= */
const RENAME_DAYS = 30;
function renameWait() {
  const t = me?.renamedAt?.toMillis?.(); if (!t) return 0;
  return Math.max(0, t + RENAME_DAYS * 864e5 - Date.now());
}
async function changeUsername(name) {
  const oldKey = me.username.toLowerCase(), newKey = name.toLowerCase();
  await runTransaction(db, async tx => {
    const ref = doc(db, "usernames", newKey);
    if (newKey !== oldKey) {
      const s = await tx.get(ref);
      if (s.exists()) throw { code: "taken" };
      tx.set(ref, { uid: me.uid });
      tx.delete(doc(db, "usernames", oldKey));
    }
    tx.update(doc(db, "users", me.uid), { username: name, usernameChangedAt: serverTimestamp() });
  });
}

VIEWS.rename = () => {
  if (isOwner()) { go("profile"); return; }
  const wait = renameWait();
  const days = Math.ceil(wait / 864e5);
  V.innerHTML = `<section>
    <div><h2>غيّر يوزرك</h2>
    <p class="lead">يوزرك الحين <b dir="ltr">@${esc(me.username)}</b>. تقدر تغيّره مرة كل ${ar(RENAME_DAYS)} يوم، ويوزرك القديم يصير متاح لغيرك.</p></div>
    ${wait ? `<div class="li"><span class="nm">تقدر تغيّره بعد ${days === 1 ? "يوم" : days === 2 ? "يومين" : ar(days) + (days <= 10 ? " أيام" : " يوم")}</span></div>` : `
    <div class="field"><label class="label" for="uname">اليوزر الجديد</label>
      <div class="uinput"><span>@</span><input id="uname" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="20"></div>
      <p class="hint" id="unameMsg">${UNAME_HINT}</p></div>
    ${roomCode ? `<p class="hint msg-bad">اطلع من الغرفة أول، وبعدها غيّر يوزرك.</p>` : ""}
    <div class="foot"><button class="btn" id="claim" disabled>غيّر اليوزر</button></div>`}
  </section>`;
  if (wait) return;
  const inp = document.getElementById("uname"), msg = document.getElementById("unameMsg"), btn = document.getElementById("claim");
  const check = () => {
    const v = inp.value.replace(/\s+/g, "");
    if (v !== inp.value) inp.value = v;
    const ok = CLAIM_RE.test(v) && HAS_UPPER.test(v) && !RESERVED.has(v.toLowerCase()) && v.toLowerCase() !== OWNER && v.toLowerCase() !== OWNER_OLD && v !== me.username && !roomCode;
    btn.disabled = !ok;
    if (!v) { msg.className = "hint"; msg.textContent = UNAME_HINT; }
    else if (/[^A-Za-z0-9_-]/.test(v)) { msg.className = "hint msg-bad"; msg.textContent = "مسموح بس: حروف إنجليزية وأرقام و _ و -"; }
    else if (v.length < 3) { msg.className = "hint msg-bad"; msg.textContent = "اليوزر لازم يكون ٣ خانات أو أكثر"; }
    else if (!HAS_UPPER.test(v)) { msg.className = "hint msg-bad"; msg.textContent = "لازم فيه حرف كبير واحد على الأقل، مثل D-A-L-P"; }
    else if (RESERVED.has(v.toLowerCase()) || v.toLowerCase() === OWNER || v.toLowerCase() === OWNER_OLD) { msg.className = "hint msg-bad"; msg.textContent = "هذا اليوزر محجوز، جرّب غيره"; }
    else if (v === me.username) { msg.className = "hint msg-bad"; msg.textContent = "هذا يوزرك الحالي"; }
    else { msg.className = "hint msg-ok"; msg.textContent = "@" + v + " شكله حلو"; }
  };
  inp.addEventListener("input", check); check();
  btn.addEventListener("click", async e => {
    const name = inp.value;
    if (btn.disabled) return;
    if (!confirmTap(btn, "متأكد؟ ما تقدر تغيّره ثاني إلا بعد " + ar(RENAME_DAYS) + " يوم")) return;
    btn.disabled = true; btn.textContent = "لحظة…";
    try {
      await changeUsername(name);
      me.username = name; me.renamedAt = { toMillis: () => Date.now() };
      toast("صار يوزرك @" + name); go("profile");
    } catch (err) {
      btn.disabled = false; btn.dataset.armed = ""; btn.textContent = "غيّر اليوزر";
      if (err?.code === "taken") { msg.className = "hint msg-bad"; msg.textContent = "@" + name + " محجوز، جرّب غيره"; }
      else { console.error(err); toast("ما قدرنا نغيّر اليوزر"); }
    }
  });
};

/* ================= الترحيب وشرح اللعبة ================= */
const WL_GAMES = ["imp", "draw", "who", "most", "hhnj", "kal", "tf"];
const WL_ART = {
  games: () => `<div class="wla wa-games">
      <div class="wa-glow"></div>
      <div class="wa-fan">${["yS", "bD", "r7", "wF", "g9"].map((c, i) => `<span class="wa-c" style="--i:${i - 2}">${cardSVG(c)}</span>`).join("")}</div>
      <div class="wa-chips">${WL_GAMES.slice(0, 4).map((k, i) => `<span class="wa-chip" style="--d:${i * 0.08}s"><i aria-hidden="true">${ICONS[k]}</i>${GAMES[k]}</span>`).join("")}<span class="wa-chip more" style="--d:.32s">+${ar(WL_GAMES.length - 4)} ألعاب</span></div>
    </div>`,
  online: () => `<div class="wla wa-online">
      <div class="wa-glow mint"></div>
      <div class="wa-room">
        <div class="wa-rh"><span>غرفة</span><b dir="ltr">K7Q2</b></div>
        <div class="wa-avs">${[["سارة", "س"], ["فهد", "ف"], ["نورة", "ن"], ["خالد", "خ"]].map(([n, l], i) => `<span class="wa-p" style="--d:${i * 0.1}s">${avatar(n, null, 40, l)}<em>${n}</em></span>`).join("")}</div>
        <div class="wa-bub">يلا ادخلوا، بدأنا 🔥</div>
      </div>
      <div class="wa-notif"><i aria-hidden="true">🔔</i><span><b>فهد</b> يبيك تلعب معه 🎮</span></div>
    </div>`,
  level: () => `<div class="wla wa-level">
      <div class="wa-glow gold"></div>
      <div class="wa-me"><span class="fr f_gold" style="--fs:5px">${avatar("روق", null, 78, "★")}</span><span class="wa-vip">VIP 👑</span></div>
      <div class="wa-lv"><span>مستوى ١٢</span><i><b></b></i><span class="wa-xp">+٢٥ خبرة ⭐</span></div>
      <div class="wa-unl">${["gold", "royal", "night"].map((b, i) => `<span class="wa-back" style="--i:${i - 1}">${cardSVG(null, b)}</span>`).join("")}</div>
    </div>`
};
const SLIDES = [
  { art: "games", t: "سهرتكم صارت أحلى", d: "٨ ألعاب جماعية عربية في مكان واحد: أونو، الدخيل، ارسم وخمّن، وغيرها." },
  { art: "online", t: "العب مع أصحابك من أي مكان", d: "سوّ غرفة وارسل الرابط، وكل واحد يلعب من جواله، مع شات وإشعارات. وبدون نت؟ العبوا على جوال واحد." },
  { art: "level", t: "اجمع خبرة وتميّز 👑", d: "كل لعبة ترفع مستواك وتفتح لك أشكال ورق وإطارات وستايلات لاسمك." }
];
VIEWS.welcome = () => {
  const i = Math.min(ui.slide || 0, SLIDES.length - 1), sl = SLIDES[i], last = i === SLIDES.length - 1;
  V.innerHTML = `<section class="welcome">
    <div class="wl-top"><span class="wl-step">${ar(i + 1)} / ${ar(SLIDES.length)}</span>${last ? "" : `<button class="link" id="wlSkip">تخطي</button>`}</div>
    <div class="wl-stage" id="wlStage">${WL_ART[sl.art]()}</div>
    <h2 class="center wl-t">${sl.t}</h2>
    <p class="lead center wl-d">${sl.d}</p>
    <div class="wl-dots" aria-hidden="true">${SLIDES.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("")}</div>
    <div class="foot">
      <button class="btn" id="wlNext">${last ? "يلا نبدأ 🎉" : "التالي"}</button>
      ${i > 0 ? `<button class="btn ghost" id="wlPrev">السابق</button>` : ""}
    </div></section>`;
  const done = () => { store.set("welcomed:" + me?.uid, true); ui.slide = 0; afterLogin(); };
  const next = () => { if (last) done(); else { ui.slide = i + 1; render(true); } };
  const prev = () => { if (i > 0) { ui.slide = i - 1; render(true); } };
  on("wlSkip", "click", done);
  on("wlNext", "click", next);
  on("wlPrev", "click", prev);
  // سحب يمين/يسار (الصفحة عربية: السحب لليمين = التالي)
  const st = document.getElementById("wlStage"); let x0 = null;
  st?.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
  st?.addEventListener("touchend", e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (dx > 50) next(); else if (dx < -50) prev(); });
};

const UNAME_HINT = "حروف إنجليزية وأرقام و _ و - ، من ٣ إلى ٢٠ خانة، وفيه حرف كبير واحد على الأقل.";

VIEWS.username = () => {
  V.innerHTML = `<section>
    <div><h2>اختر يوزرك</h2><p class="lead">أصحابك يضيفونك فيه. ما تقدر تغيّره بعدين، فاختره زين.</p></div>
    <div class="field"><label class="label" for="uname">اليوزر</label>
      <div class="uinput"><span>@</span><input id="uname" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="20"></div>
      <p class="hint" id="unameMsg">${UNAME_HINT}</p></div>
    <label class="agree"><input type="checkbox" id="agree"><span>قرأت وأوافق على ${LEGAL_LINKS}، وعمري ١٨ أو أكثر.</span></label>
    <div class="foot"><button class="btn" id="claim" disabled>اعتمد اليوزر</button>
    <button class="btn ghost" id="logout">تسجيل خروج</button></div></section>`;
  const inp = document.getElementById("uname"), msg = document.getElementById("unameMsg"), btn = document.getElementById("claim");
  const check = () => {
    const v = inp.value.replace(/\s+/g, "");
    if (v !== inp.value) inp.value = v;
    const ok = CLAIM_RE.test(v) && HAS_UPPER.test(v) && (!RESERVED.has(v.toLowerCase()) || v.toLowerCase() === OFFICIAL);
    btn.disabled = !ok || !document.getElementById("agree").checked;
    if (!v) { msg.className = "hint"; msg.textContent = UNAME_HINT; }
    else if (/[^A-Za-z0-9_-]/.test(v)) { msg.className = "hint msg-bad"; msg.textContent = "مسموح بس: حروف إنجليزية وأرقام و _ و -"; }
    else if (v.length < 3) { msg.className = "hint msg-bad"; msg.textContent = "اليوزر لازم يكون ٣ خانات أو أكثر"; }
    else if (!HAS_UPPER.test(v)) { msg.className = "hint msg-bad"; msg.textContent = "لازم فيه حرف كبير واحد على الأقل، مثل D-A-L-P"; }
    else if (v.toLowerCase() === OFFICIAL) { msg.className = "hint"; msg.textContent = "هذا يوزر الحساب الرسمي، يشتغل بس على الإيميل الرسمي."; }
    else if (RESERVED.has(v.toLowerCase())) { msg.className = "hint msg-bad"; msg.textContent = "هذا اليوزر محجوز، جرّب غيره"; }
    else { msg.className = "hint msg-ok"; msg.textContent = "@" + v + " شكله حلو"; }
  };
  inp.addEventListener("input", check); on("agree", "change", check); check();
  btn.addEventListener("click", async () => {
    const name = inp.value;
    if (!CLAIM_RE.test(name) || !HAS_UPPER.test(name) || (RESERVED.has(name.toLowerCase()) && name.toLowerCase() !== OFFICIAL)) return;
    if (!document.getElementById("agree").checked) return toast("لازم توافق على الشروط أول");
    btn.disabled = true; btn.textContent = "لحظة…";
    try {
      await claimUsername(name);
      me.username = name; termsAccept(); refRecord();
      startGlobal(); rememberAccount(); ui.slide = 0; go("welcome");
    } catch (e) {
      btn.disabled = false; btn.textContent = "اعتمد اليوزر";
      if (e?.code === "taken") { msg.className = "hint msg-bad"; msg.textContent = "@" + name + " محجوز، جرّب غيره"; }
      else if (name.toLowerCase() === OFFICIAL) { msg.className = "hint msg-bad"; msg.textContent = "هذا اليوزر للحساب الرسمي بس، ويشتغل على إيميله الرسمي."; }
      else { console.error(e); toast("ما قدرنا نحفظ اليوزر"); }
    }
  });
  on("logout", "click", () => signOut(auth));
};

/* ================= 🤖 بوت روق: يمنع السب والقذف ================= */
// السب القوي بس (القذف والكلام الجنسي). السب الخفيف مسموح
const BAD_HARD = ["شرموط","شرموطه","شراميط","قحبه","قحاب","عاهره","عاهر","منيوك","منيوكه","منيك","متناك","متناكه","نيك","انيك","ينيك","تنيك","نيكك","انيكك","مناكه","كس","كسك","كسمك","كسختك","كسخت","كسامك","زب","زبي","زبك","خول","لوطي","لوطيه","ديوث","معرص","عرص","عرصه","زاني","زانيه","ولد زنا","ابن زنا","بنت زنا","ابن الحرام","ولد الحرام","بنت الحرام","fuck","fucking","fucker","motherfucker","bitch","whore","slut","pussy","cunt","nigga","nigger","fag","faggot"];
const BAD_SOFT = []; // السب الخفيف مسموح
const botNorm = t => String(t || "").toLowerCase()
  .replace(/[ً-ْـ]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
  .replace(/[0@]/g, "o").replace(/[1!|]/g, "i").replace(/3/g, "e").replace(/\$/g, "s")
  .replace(/[^a-zء-ي\s]/g, " ").replace(/(.)\1{2,}/g, "$1$1").replace(/\s+/g, " ").trim();
const one = w => w.replace(/(.)\1+/g, "$1");
const HARD_SET = new Set(BAD_HARD.map(botNorm).filter(w => !w.includes(" ")).flatMap(w => [w, one(w)]));
const HARD_MULTI = BAD_HARD.map(botNorm).filter(w => w.includes(" "));
const SOFT_SET = new Set(BAD_SOFT.map(botNorm).flatMap(w => [w, one(w)]));
const SOFT_PRE = ["يا", "ابن", "بنت", "ولد", "يابن", "يابنت", "ياولد", "انت", "انتي"];
const isHard = w => stripPre(w).some(v => HARD_SET.has(v) || HARD_SET.has(one(v)));
const isSoft = w => stripPre(w).some(v => SOFT_SET.has(v) || SOFT_SET.has(one(v)));
const stripPre = w => { const out = [w]; let x = w;
  for (const pre of ["وال", "بال", "يال", "ال", "و", "ب", "يا"]) if (x.startsWith(pre) && x.length - pre.length >= 2) out.push(x.slice(pre.length));
  return out; };
function botBad(text) {
  const n = botNorm(text); if (!n) return false;
  const toks = n.split(" ");
  // حروف مفرّقة: ك ل ب
  const joined = toks.reduce((a, w) => { if (w.length === 1) a[a.length - 1] += w; else a.push(w, ""); return a; }, [""]).filter(x => x.length > 1);
  const all = [...toks, ...joined];
  for (const w of all) {
    if (isHard(w)) return true;
    if (w.startsWith("يا") && isSoft(w.slice(2))) return true;
  }
  for (let i = 0; i < toks.length - 1; i++) if (SOFT_PRE.includes(toks[i]) && isSoft(toks[i + 1])) return true;
  return HARD_MULTI.some(m => (" " + n + " ").includes(" " + m + " "));
}
// يغطي الكلمات الممنوعة في رسايل غيرك (لو أحد تحايل)
function censor(text) {
  if (!botBad(text)) return text;
  let prev = "";
  const out = String(text).split(/(\s+)/).map(w => {
    if (!w.trim()) return w;
    const n = botNorm(w), bad = n && (isHard(n) || (n.startsWith("يا") && isSoft(n.slice(2))) || (SOFT_PRE.includes(prev) && isSoft(n)));
    prev = n;
    return bad ? "✱".repeat(Math.min(6, w.length)) : w;
  }).join("");
  return botBad(out) ? "✱✱✱" : out;
}
const isMuted = () => (me?.mutedUntil || 0) > Date.now();
const muteLeft = () => { const m = Math.ceil(((me?.mutedUntil || 0) - Date.now()) / 60000); return m >= 60 ? `${ar(Math.ceil(m / 60))} ساعة` : `${ar(Math.max(1, m))} دقيقة`; };
function botSheet(title, body) {
  document.getElementById("botSheet")?.remove();
  const el = document.createElement("div");
  el.id = "botSheet"; el.className = "sheet-bg"; el.setAttribute("role", "alertdialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "بوت روق");
  el.innerHTML = `<div class="sheet bot-sheet"><span class="bot-av" aria-hidden="true">🤖</span><b class="pf-name">${title}</b><p class="pf-bio">${body}</p><button class="btn" id="botOk">فاهم 👍</button></div>`;
  document.body.appendChild(el);
  el.querySelector("#botOk").addEventListener("click", () => el.remove());
  el.querySelector("#botOk").focus({ preventScroll: true });
}
/* ---------- هدية من الإدارة: «أعطه» يضيف علامة gn_<وقت>_<الغرض> في أغراضه، وتطلع له نافذة مرة وحدة ---------- */
function giftCheck() {
  if (!me?.uid || me.guest) return;
  const k = "gnSeen:" + me.uid, seen = store.get(k, 0);
  const marks = (me.owned || []).filter(x => /^gn_\d+_/.test(x)).map(x => { const [, t, id] = x.match(/^gn_(\d+)_(.+)$/); return { t: +t, id }; })
    .filter(m => m.t > seen && Date.now() - m.t < 14 * 864e5);
  if (!marks.length) return;
  store.set(k, Math.max(...marks.map(m => m.t)));
  const names = [...new Set(marks.map(m => /^lvl\d+$/.test(m.id) ? `المستوى ${ar(+m.id.slice(3))} ⭐` : SHOP.find(x => x.id === m.id)?.name).filter(Boolean))];
  if (!names.length) return;
  setTimeout(() => {
    document.getElementById("gnSheet")?.remove();
    const el = document.createElement("div");
    el.id = "gnSheet"; el.className = "sheet-bg"; el.setAttribute("role", "alertdialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "وصلتك هدية");
    el.innerHTML = `<div class="sheet bot-sheet cb-sheet"><span class="bot-av" aria-hidden="true">🎁</span><b class="pf-name">وصلتك هدية من روق!</b>
      <ul class="cb-list">${names.slice(0, 5).map(n => `<li>✨ ${esc(n)}</li>`).join("")}</ul><p class="hint">تلقاها في ملفك وفي المتجر، تقدر تستخدمها على طول</p>
      <button class="btn" id="gnOk">شكرًا 🤍</button></div>`;
    document.body.appendChild(el);
    el.querySelector("#gnOk").addEventListener("click", () => el.remove());
    el.addEventListener("click", e => { if (e.target === el) el.remove(); });
  }, 1600);
}
/* ---------- هدية الرجوع (السيرفر يعطي اللي غاب ٣ أيام عضوية مميزة يوم) ---------- */
function cbCheck() {
  const t = me?.comebackAt || 0, left = (me?.vipUntil || 0) - Date.now();
  if (!t || Date.now() - t > 24 * 3600e3 || left <= 0 || store.get("cbSeen", 0) === t) return;
  store.set("cbSeen", t);
  setTimeout(() => cbSheet(left), 1200);
}
function cbSheet(left) {
  document.getElementById("cbSheet")?.remove();
  const h = Math.floor(left / 3600e3), m = Math.floor(left % 3600e3 / 60e3);
  const el = document.createElement("div");
  el.id = "cbSheet"; el.className = "sheet-bg"; el.setAttribute("role", "alertdialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "هدية الرجوع");
  el.innerHTML = `<div class="sheet bot-sheet cb-sheet"><span class="bot-av" aria-hidden="true">👑</span><b class="pf-name">رجعت! وهذي هديتك</b>
    <p class="pf-bio">عضوية مميزة يوم كامل ببلاش</p>
    <ul class="cb-list"><li>✨ كل الإطارات والطاولات مفتوحة</li><li>🚪 دخلة ملكية لما تدخل الغرفة</li><li>🎴 ظهر الورق الملكي</li></ul>
    <p class="cb-left">باقي ${ar(h)} ساعة و${ar(m)} دقيقة</p>
    <button class="btn" id="cbOk">يلا نلعب</button></div>`;
  document.body.appendChild(el);
  el.querySelector("#cbOk").addEventListener("click", () => el.remove());
  el.addEventListener("click", e => { if (e.target === el) el.remove(); });
  el.querySelector("#cbOk").focus({ preventScroll: true });
}
async function botWarn(text) {
  if (me?.guest) { botSheet("رسالتك ما انرسلت ⚠️", "ممنوع القذف والكلام البذيء في روق."); return; }
  const warns = (me.warns || 0) + 1;
  const upd = { warns };
  if (warns >= 3) upd.mutedUntil = Math.max(me.mutedUntil || 0, Date.now()) + 24 * 3600 * 1000;
  try { await updateDoc(doc(db, "users", me.uid), upd); } catch (e) { console.error(e); }
  me.warns = warns; if (upd.mutedUntil) me.mutedUntil = upd.mutedUntil;
  if (warns >= 3) {
    addDoc(collection(db, "reports"), { by: me.uid, byName: me.username, target: me.uid, targetName: me.username, why: "🤖 البوت: سب متكرر وانكتم",
      text: "", msgs: String(text).slice(0, 300), room: roomCode || "", at: serverTimestamp() }).catch(() => {});
    botSheet("انكتمت ٢٤ ساعة 🔇", `هذا التحذير رقم ${ar(warns)}. ما تقدر تكتب في الشات لمدة ${muteLeft()}. واللعب عادي تقدر تكمّله.`);
  } else botSheet(`تحذير ${ar(warns)} من ٣ ⚠️`, "ممنوع القذف والكلام البذيء في روق. رسالتك ما انرسلت.<br>بعد التحذير الثالث تنكتم ٢٤ ساعة.");
}
// كل نص يطلع لغيرك يمر من هنا. يرجع true لو مسموح
async function botGate(text) {
  if (isMuted()) { botSheet("أنت مكتوم 🔇", `باقي على فك الكتم: ${muteLeft()}.`); return false; }
  if (botBad(text)) { await botWarn(text); return false; }
  return true;
}

/* ================= الطرد والبلاغ والحظر ================= */
const blocked = new Set(store.get("blocked", []));
const isBlocked = u => blocked.has(u);
function toggleBlock(uid, name) {
  if (blocked.has(uid)) { blocked.delete(uid); toast("انفك الحظر عن @" + name); }
  else { blocked.add(uid); toast("حظرت @" + name + "، ما راح تشوف رسايله"); }
  store.set("blocked", [...blocked]);
  updateRoomChat(); refresh();
}
async function kickPlayer(uid) {
  if (!isHost() || !room?.players?.[uid] || uid === me.uid) return;
  const name = pname(uid);
  try { await updateDoc(roomRef(), { [`players.${uid}`]: deleteField(), [`kicked.${uid}`]: true }); toast("انطرد " + atn(name)); }
  catch (e) { console.error(e); toast("ما قدرنا نطرده"); }
}
const REPORT_WHY = ["كلام مسيء أو سب", "إزعاج أو سبام", "محتوى غير لائق", "غش في اللعب", "شي ثاني"];
function openReport(uid, name) {
  document.getElementById("repSheet")?.remove();
  const el = document.createElement("div");
  el.id = "repSheet"; el.className = "sheet-bg"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "بلّغ عن لاعب");
  el.innerHTML = `<div class="sheet"><b class="pf-name">🚩 بلّغ عن <span dir="ltr">@${esc(name)}</span></b>
    <p class="pf-bio">وش المشكلة؟ البلاغ يوصل لإدارة روق، ومحد يعرف إنك أنت اللي بلّغت.</p>
    <div class="chips rep-why">${REPORT_WHY.map((w, i) => `<button class="chip" data-why="${i}" aria-pressed="false">${w}</button>`).join("")}</div>
    <textarea class="txt" id="repTxt" rows="2" maxlength="200" dir="auto" placeholder="تفاصيل (اختياري)"></textarea>
    <button class="btn danger" id="repGo" disabled>أرسل البلاغ</button>
    <button class="btn ghost" id="repX">إلغاء</button></div>`;
  document.body.appendChild(el);
  let why = null;
  const close = () => el.remove();
  el.addEventListener("click", e => { if (e.target === el) close(); });
  el.querySelector("#repX").addEventListener("click", close);
  el.querySelectorAll("[data-why]").forEach(b => b.addEventListener("click", () => {
    why = REPORT_WHY[Number(b.dataset.why)];
    el.querySelectorAll("[data-why]").forEach(x => x.setAttribute("aria-pressed", x === b));
    el.querySelector("#repGo").disabled = false;
  }));
  el.querySelector("#repGo").addEventListener("click", async e => {
    const btn = e.currentTarget; btn.disabled = true; btn.textContent = "لحظة…";
    const recent = roomChat.slice(-10).map(m => (m.uid === uid ? "[المبلّغ عنه] " : "") + m.text).join(" | ").slice(0, 1200);
    try {
      await addDoc(collection(db, "reports"), { by: me.uid, byName: me.username, target: uid, targetName: name, why,
        text: cleanMsg(document.getElementById("repTxt").value).slice(0, 200), msgs: recent, room: roomCode || "", at: serverTimestamp() });
      close(); toast("✅ وصلنا بلاغك، شكراً");
    } catch (err) { console.error(err); btn.disabled = false; btn.textContent = "أرسل البلاغ"; toast("ما انرسل البلاغ"); }
  });
}

/* ================= الغرف العامة ================= */
const PUB_ALIVE = 150000;
// المستمع القديم (listed + limit 40) صار احتياط بس لو السيرفر رفض استعلام pubAlive: كان يقرا لين ٤٠ غرفة أغلبها ميتة كل فتحة،
// والغرف الميتة ممكن تغطي على الحية فتطلع «ما فيه غرف تنتظر» وفيه. الحين الشاشة تاخذ الغرف من pollPub (الحية بس)
function watchPub() {
  if (!pubAliveOld || subs.has("pub") || bgPaused) return;
  sub("pub", onSnapshot(query(collection(db, "rooms"), where("listed", "==", true), limit(40)), q => {
    pubRooms = q.docs.map(d => ({ code: d.id, ...d.data() }));
    if (screen === "pub") render(false);
  }, e => { console.error(e); pubRooms = []; if (screen === "pub") render(false); }));
}
// توفير قراءات: الغرف الحية بس (ping آخر دقايق) بدل كل الغرف المعروضة/العامة، لأن الغرف اللي صاحبها سكّر التطبيق تبقى listed/public للأبد
// وكانت كل مرة تنقرا ٤٠ غرفة أغلبها ميتة (وممكن تغطي على الحية). لو السيرفر رفض الاستعلام نرجع للقديم بنفس الجلسة.
let pubAliveOld = false, pubAliveC = null;
// نفس الاستعلام من أكثر من مكان (سطر الرئيسية، شاشة الغرف العامة، بطاقة اللعبة، الاقتراح) خلال ١٠ ثواني = قراءة وحدة
// (fresh: ضغطة من اللاعب أو فتح الشاشة، ياخذ آخر شي بس يحدّث المخزّن)
function pubAlive(ms, f = "listed", fresh) {
  const c = pubAliveC, now = Date.now(), k = ms + (pubAliveOld ? f : "");
  if (!fresh && c && c.k === k && now - c.at < 10000) return c.p;
  const p = pubAliveQ(ms, f); pubAliveC = { k, at: now, p };
  p.catch(() => { if (pubAliveC?.p === p) pubAliveC = null; });
  return p;
}
async function pubAliveQ(ms, f) {
  if (!pubAliveOld) try {
    const q = await getDocs(query(collection(db, "rooms"), where("ping", ">", Date.now() - ms), orderBy("ping", "desc"), limit(40)));
    return q.docs.map(d => ({ code: d.id, ...d.data() }));
  } catch (e) { if (!/permission|precondition|index/i.test((e?.code || "") + " " + (e?.message || ""))) throw e; pubAliveOld = true; console.warn("pubAlive fallback", e?.code); }
  const q = await getDocs(query(collection(db, "rooms"), where(f, "==", true), limit(40)));
  return q.docs.map(d => ({ code: d.id, ...d.data() }));
}
// شاشة الغرف العامة: استعلام واحد كل PUB_POLL (الغرف اللي ping حقها آخر دقيقتين ونص) يعبّي «تنتظر لاعبين» و«يلعبون الحين» مع بعض.
// التقدير: كل مرة = عدد الغرف الحية (غالباً ١–٥ قراءات، وأقلها ١) بدل ~٤٠ قراءة أول ما تنفتح الشاشة + كل تحديث بأي غرفة معروضة.
// يوقف لو طلع من الشاشة أو التطبيق بالخلفية.
const PUB_POLL = 20000;
let pubPlay = null, pubPlayAt = 0, pubBusy = false, pubPollT = null;
async function pollPub(force) {
  if (pubBusy || (!force && Date.now() - pubPlayAt < PUB_POLL - 500)) return; pubPlayAt = Date.now(); pubBusy = true;
  try { const R = await pubAlive(PUB_ALIVE, "public", force);
    pubPlay = R.filter(r => r.public);
    if (pubAliveOld) watchPub(); else if (screen === "pub") pubRooms = R.filter(r => r.listed); }
  catch (e) { console.error(e); pubPlay = []; if (pubRooms === null && screen === "pub") pubRooms = []; }
  pubBusy = false;
  if (screen === "pub") render(false);
}
function pubPollOn() {
  pollPub(pubRooms === null && !pubAliveOld);
  if (pubPollT) return;
  pubPollT = setInterval(() => {
    if (screen !== "pub") { clearInterval(pubPollT); pubPollT = null; return; }
    if (document.visibilityState !== "hidden" && !bgPaused) pollPub();
  }, 5000);
}
const PUB_GAMES = ["bal", "jak", "dom", "uno", "imp", "draw", "qad", "kal", "most", "who", "tf", "hhnj"].filter(g => GAMES[g] && CATALOG.find(c => c.id === g)?.online);
const pubWaiting = () => { const now = Date.now(); return (pubRooms || []).filter(r => r.phase === "lobby" && r.public && now - (r.ping || 0) < PUB_ALIVE && GAMES[r.game] && Object.keys(r.players || {}).length < maxPlayers(r.game)); };
const pubOneLeft = r => { const n = Object.keys(r.players || {}).length; return n === minPlayers(r.game) - 1 || (maxPlayers(r.game) <= 4 && n === maxPlayers(r.game) - 1); };
// بعد جولة في غرفة خاصة: اقتراح خفيف «تكمل مع ناس جدد؟» إذا فيه غرف عامة تنتظر (مو للمضيف عشان ما تنحذف غرفة الشلة)
async function pubNudge() {
  if (!room || !roomCode || room.public || isHost() || screen !== "room" || me?.guest) return;
  if (Date.now() - store.get("pubNudgeAt", 0) < 6 * 3600e3 || document.getElementById("gSheet") || document.getElementById("pubNudge")) return;
  let L;
  try { const now = Date.now();
    L = (await pubAlive(PUB_ALIVE)).filter(r => r.listed && r.code !== roomCode && r.phase === "lobby" && r.public && now - (r.ping || 0) < PUB_ALIVE && GAMES[r.game] && !r.kicked?.[me.uid] && Object.keys(r.players || {}).length < maxPlayers(r.game)); }
  catch (e) { return; }
  if (!L.length || !room || room.public || screen !== "room" || !END_PHASES[room.phase] && room.phase !== "lobby") return;
  L.sort((a, b) => (pubOneLeft(b) - pubOneLeft(a)) || (Object.keys(b.players).length - Object.keys(a.players).length));
  const best = L[0], one = pubOneLeft(best);
  store.set("pubNudgeAt", Date.now());
  const el = document.createElement("div");
  el.id = "pubNudge"; el.className = "pub-nudge"; el.setAttribute("role", "status");
  el.innerHTML = `<span class="pn-ic" aria-hidden="true">🌍</span><span class="pn-t"><b>تكمل مع ناس جدد؟</b><small>${one ? `${GAMES[best.game]}: ناقصهم واحد! 🔥` : `${ar(L.length)} ${L.length === 1 ? "غرفة عامة تنتظر" : "غرف عامة تنتظر"} · ${GAMES[best.game]}`}</small></span><button class="btn small" data-pn="go">ادخل</button><button class="pn-x" data-pn="x" aria-label="إغلاق">✕</button>`;
  document.body.appendChild(el);
  const t = setTimeout(() => el.remove(), 15000);
  el.addEventListener("click", e => { const b = e.target.closest("[data-pn]"); if (!b) return; clearTimeout(t); el.remove(); if (b.dataset.pn === "go") joinRoom(best.code, { noWait: true }); });
}
// غرف عامة تنتظر في لعبة معيّنة (لزر «مع ناس جدد» في بطاقة اللعبة): اللي ناقصهم واحد أول، وبدون غرف اللي حظرتهم أو طردوك
async function pubFind(game) {
  const L = await pubAlive(PUB_ALIVE, "listed", true), now = Date.now();
  return L.filter(r => r.listed && r.game === game && r.phase === "lobby" && r.public && now - (r.ping || 0) < PUB_ALIVE
      && !r.kicked?.[me.uid] && !isBlocked(r.host) && Object.keys(r.players || {}).length < maxPlayers(game))
    .sort((a, b) => (pubOneLeft(b) - pubOneLeft(a)) || (Object.keys(b.players || {}).length - Object.keys(a.players || {}).length));
}
function pubQuick() {
  const f = ui.pubF || "all", L = pubWaiting().filter(r => f === "all" || r.game === f && r.code !== roomCode);
  L.sort((a, b) => (pubOneLeft(b) - pubOneLeft(a)) || (Object.keys(b.players).length - Object.keys(a.players).length));
  if (L[0]) { joinRoom(L[0].code, { noWait: true }); return; }
  ui.pubPick = f !== "all" ? f : (ui.pubPick || "bal"); ui.pubNew = true; render(false); toast("ما فيه غرفة تنتظر، سوّ وحدة والناس يدخلون عندك 👇");
}
VIEWS.pub = () => {
  watchPub(); pubPollOn();
  const now = Date.now(), f = ui.pubF || "all";
  const icon = g => ICONS[CATALOG.find(c => c.id === g)?.icon || "imp"];
  const wait = pubWaiting().filter(r => f === "all" || r.game === f)
    .sort((a, b) => (pubOneLeft(b) - pubOneLeft(a)) || (Object.keys(b.players).length - Object.keys(a.players).length));
  const play = (pubPlay || []).filter(r => r.phase !== "lobby" && now - (r.ping || 0) < 120000 && GAMES[r.game] && (f === "all" || r.game === f));
  const nPlay = play.reduce((a, r) => a + Object.keys(r.players || {}).length, 0);
  const mins = r => { const t = r.createdAt?.toMillis?.(); if (!t) return ""; const m = Math.floor((now - t) / 60000); return m < 1 ? "توها" : `ينتظر من ${ar(m)} د`; };
  const chips = [["all", "الكل"], ...PUB_GAMES.map(g => [g, GAMES[g]])].map(([k, t]) => `<button class="chip" data-pubf="${k}" aria-pressed="${f === k}">${t}</button>`).join("");
  const roomRow = r => { const n = Object.keys(r.players).length, need = minPlayers(r.game), mx = maxPlayers(r.game), one = pubOneLeft(r);
    return `<div class="pubroom ${one ? "one" : ""}"><span class="pr-ic">${icon(r.game)}</span>
      <div class="pr-t"><b>${GAMES[r.game]}</b><span class="hint"><span dir="ltr">${at(r.hostName || r.players[r.host]?.name || "")}</span> · ${mins(r)}</span>
      <span class="pr-n">${ar(n)} من ${ar(mx)}${one ? ` · <b class="pr-one">ناقصهم واحد! 🔥</b>` : n < need ? ` · يحتاجون ${ar(need - n)} 👀` : ""}</span><span class="pr-bar"><i style="width:${Math.round(n / mx * 100)}%"></i></span></div>
      <button class="btn small" data-pjoin="${esc(r.code)}">${roomCode === r.code ? "ارجع" : "ادخل"}</button></div>`; };
  const picker = ui.pubNew ? `<div class="field pub-new"><span class="label">سوّ غرفة عامة: اختار اللعبة</span>
      <div class="pub-pick">${PUB_GAMES.map(g => { const mn = minPlayers(g), mx = maxPlayers(g); return `<button class="pp ${ui.pubPick === g ? "on" : ""}" data-ppick="${g}">${icon(g)}<b>${GAMES[g]}</b><small>${mn === mx ? ar(mx) : ar(mn) + "–" + ar(mx)} لاعبين</small></button>`; }).join("")}</div>
      <button class="btn" id="pubGo">سوّ الغرفة 🌍</button></div>` : "";
  V.innerHTML = `<section>
    <div><h2>غرف عامة 🌍</h2><p class="lead">العب مع ناس جدد من كل مكان.</p></div>
    <button class="pub-quick" id="pubQuick"><span><b>⚡ العب الحين</b><small>يدخلك أقرب غرفة فيها ناس</small></span><span aria-hidden="true">←</span></button>
    <div class="pub-chips">${chips}</div>
    ${picker}
    ${pubRooms === null ? `<div class="spinner" aria-label="جاري التحميل"></div>` : `
      <div class="pub-sec"><b>تنتظر لاعبين ⏳</b><span>${ar(wait.length)} غرفة</span></div>
      ${wait.length ? `<div class="list">${wait.map(roomRow).join("")}</div>` : ui.pubNew ? "" : `<div class="card pub-empty"><span class="big">🌙</span><span class="mid">ما فيه غرف تنتظر الحين</span><span class="hint">سوّ وحدة، وأول ما أحد يدخل «غرف عامة» بيشوفها 👇</span></div>`}
      ${play.length ? `<div class="pub-sec"><b class="pub-live">يلعبون الحين 🎮</b><span>${ar(play.length)} غرفة · ${ar(nPlay)} لاعب</span></div>
      <div class="list">${play.map(r => `<div class="pubroom play"><span class="pr-ic">${icon(r.game)}</span><div class="pr-t"><b>${GAMES[r.game]}</b><span class="pr-n">${ar(Object.keys(r.players || {}).length)} لاعب · يلعبون</span></div><span class="tag">انتظر الجولة الجاية</span></div>`).join("")}</div>` : ""}`}
    <div class="foot">
      ${ui.pubNew ? "" : `<button class="btn ghost" id="pubNew">${roomCode ? "ارجع لغرفتك" : "سوّ غرفة عامة"}</button>`}
      <p class="hint center">احترم الناس في الغرف العامة. أي أحد يسيء ينحظر 🚫</p>
    </div></section>`;
  onAll("[data-pjoin]", b => { b.disabled = true; joinRoom(b.dataset.pjoin, { noWait: true }); });
  onAll("[data-pubf]", b => { ui.pubF = b.dataset.pubf; render(false); });
  onAll("[data-ppick]", b => { ui.pubPick = b.dataset.ppick; render(false); });
  on("pubQuick", "click", () => { if (roomCode) return go("room"); pubQuick(); });
  on("pubNew", "click", () => { if (roomCode) return go("room"); ui.pubNew = true; ui.pubPick = ui.pubPick || (f !== "all" ? f : "bal"); render(false); });
  on("pubGo", "click", () => { if (roomCode) return go("room"); ui.makePublic = true; ui.pubNew = false; createRoom(ui.pubPick || "bal"); });
};

/* ================= الإشعارات ================= */
const VAPID = "BKamZekNiEBI9VTRRKJThJbC4WMA0HQXzCMkZMOPJx9U1Ew2kci-bIMtyW8yD7ohWd14VDf_ab2Tf3-xxrdvhuw";
const PUSH_URL = "https://jalsah-push.baselbadawood17.workers.dev"; // سيرفر Cloudflare
const pushLast = {};
// نطلب من السيرفر يرسل إشعار. الرسائل: مرة كل دقيقة لنفس الشخص بس
function pushNotify(to, kind) {
  if (!PUSH_URL || !to || !auth?.currentUser || auth.currentUser.isAnonymous) return;
  const k = kind + to;
  if (kind === "dm" && Date.now() - (pushLast[k] || 0) < 4e3) return;
  pushLast[k] = Date.now();
  auth.currentUser.getIdToken().then(t => fetch(PUSH_URL, { method: "POST", headers: { Authorization: "Bearer " + t, "Content-Type": "application/json" }, body: JSON.stringify({ to, kind }) })).catch(() => {});
}
/* إشعارات التطبيق (آيفون) — تشتغل بس في نسخة التطبيق اللي فيها إضافة FirebaseMessaging */
const NPUSH = () => IN_APP && capPlug("FirebaseMessaging");
const mCall = (m, o = {}) => window.Capacitor.nativePromise ? window.Capacitor.nativePromise("FirebaseMessaging", m, o) : window.Capacitor.Plugins.FirebaseMessaging[m](o);
const mListen = (ev, cb) => { try { window.Capacitor.nativeCallback ? window.Capacitor.nativeCallback("FirebaseMessaging", "addListener", { eventName: ev }, cb) : window.Capacitor.Plugins.FirebaseMessaging.addListener(ev, cb); } catch (e) { console.error(e); } };
let nPushSt = "default";
const nPushMap = r => r === "granted" ? "granted" : r === "denied" ? "denied" : "default";
function nPushOpen(link) {
  try {
    const u = new URL(link || "./", location.href);
    if (u.origin !== location.origin) return;
    const q = u.searchParams, r = (q.get("r") || "").toUpperCase(), dm = q.get("dm") || "", g = q.get("go") || "";
    const o = /^[A-Za-z0-9]{10,40}$/.test(dm) ? { dm } : g === "friends" || g === "daily" || g === "local" ? { go: g } : null;
    if (!me?.uid || me.guest) { if (r) pendingJoin = r; else if (o) pendingOpen = o; return; }
    if (r) { if (roomCode !== r) joinRoom(r); return; }
    if (o) runOpen(o);
  } catch (e) { console.error(e); }
}
async function nPushInit() {
  if (!NPUSH()) return;
  mListen("notificationActionPerformed", e => nPushOpen(e?.notification?.data?.link));
  mListen("tokenReceived", e => { if (e?.token && me?.uid && nPushSt === "granted") pushTokSave(e.token).catch(() => {}); });
  try { nPushSt = nPushMap((await mCall("checkPermissions")).receive); } catch (e) { console.error(e); }
  if (me?.uid && screen !== "loading") render(false);
  if (nPushSt === "granted" && me?.uid) pushSaveToken(true);
}
// في التطبيق: نطلب إذن الإشعارات من آبل مباشرة أول ما يدخل (آيفون ما يسأل إلا مرة وحدة)
async function nPushAuto() {
  if (!NPUSH() || !me?.uid || nPushSt === "denied") return;
  try { nPushSt = nPushMap((await mCall("requestPermissions")).receive); } catch (e) { console.error(e); return; }
  if (nPushSt === "granted") { await pushSaveToken(true); store.set("pushOk", 1); }
  if (screen !== "loading") render(false);
}
const pushState = () => IN_APP ? (NPUSH() ? nPushSt : "app") : !("Notification" in window) || !("serviceWorker" in navigator) ? (isIOS() && !isStandalone() ? "ios" : "no") : Notification.permission;
async function pushSaveToken(quiet) {
  if (NPUSH()) {
    try { const r = await mCall("getToken"); return await pushTokSave(r?.token); }
    catch (e) { if (!quiet) console.error(e); return false; }
  }
  try {
    // مكتبة الإشعارات تنحمّل بس لما نحتاجها (عشان روق يفتح أسرع)
    const { getMessaging, getToken, isSupported: pushSupported } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js");
    if (!(await pushSupported())) throw new Error("unsupported");
    const reg = await navigator.serviceWorker.register("./sw.js");
    await navigator.serviceWorker.ready;
    const token = await getToken(getMessaging(), { vapidKey: VAPID, serviceWorkerRegistration: reg });
    return await pushTokSave(token);
  } catch (e) { if (!quiet) console.error(e); return false; }
}
async function pushTokSave(token) {
  if (!token || !me?.uid) return false;
  const ref = doc(db, "pushTokens", me.uid);
  const cur = await getDoc(ref).catch(() => null);
  const list = (cur?.exists() ? cur.data().tokens || [] : []).filter(t => t !== token);
  list.push(token);
  if (!cur?.exists() || (cur.data().tokens || []).at(-1) !== token) await setDoc(ref, { tokens: list.slice(-5), at: serverTimestamp() });
  return true;
}
async function enablePush() {
  const st = pushState();
  if (st === "ios") { toast("أضف روق للشاشة الرئيسية أول، وافتحها من هناك"); doInstall(); return; }
  if (st === "no") return toast("جهازك أو متصفحك ما يدعم الإشعارات");
  if (st === "denied") return toast("الإشعارات مقفلة. فعّلها من إعدادات الجوال لروق");
  if (NPUSH()) {
    try { nPushSt = nPushMap((await mCall("requestPermissions")).receive); } catch (e) { console.error(e); }
    if (nPushSt !== "granted") { render(false); return toast(nPushSt === "denied" ? "الإشعارات مقفلة. فعّلها من الإعدادات ← روق" : "ما تفعّلت الإشعارات"); }
    toast("لحظة…");
    if (await pushSaveToken()) { store.set("pushOk", 1); toast("تفعّلت الإشعارات 🔔"); } else toast("ما قدرنا نفعّلها، جرّب مرة ثانية");
    render(false); return;
  }
  const p = await Notification.requestPermission();
  if (p !== "granted") { render(false); return toast("ما تفعّلت الإشعارات"); }
  toast("لحظة…");
  if (await pushSaveToken()) { store.set("pushOk", 1); toast("تفعّلت الإشعارات 🔔"); } else toast("ما قدرنا نفعّلها، جرّب مرة ثانية");
  render(false);
}
const showPushCard = () => me?.uid && ["default", "ios"].includes(pushState()) && Date.now() - store.get("pushHide", 0) > 3 * 864e5;

function sheet(html) {
  document.getElementById("gSheet")?.remove();
  const el = document.createElement("div");
  el.id = "gSheet"; el.className = "sheet-bg"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
  el.innerHTML = `<div class="sheet">${html}</div>`;
  document.body.appendChild(el);
  el.addEventListener("click", e => { if (e.target === el || e.target.closest("[data-close]")) el.remove(); });
  return el;
}
/* ================= تقييم الآب ستور ================= */
document.addEventListener("click", e => { if (e.target.closest?.("#rateApp")) store.set("rateDone", true); });
// بعد فوز: نطلب نافذة التقييم الرسمية من آبل (آبل نفسها تتحكم كم مرة تطلع، وقوانينها تمنع نافذة خاصة)
function maybeAskRating(won) {
  if (!won || !IN_APP || store.get("rateDone", false) || !capPlug("InAppReview") || (me.stats?.games || 0) < 3) return;
  if (Date.now() - store.get("rateAt", 0) < 14 * 864e5) return;
  store.set("rateAt", Date.now());
  setTimeout(() => {
    try { const p = window.Capacitor.nativePromise ? window.Capacitor.nativePromise("InAppReview", "requestReview", {}) : window.Capacitor.Plugins.InAppReview.requestReview(); p?.catch?.(() => {}); } catch (e) {}
  }, 2500);
}
/* ================= عرض الترحيب (نفس منتج starter، نافذة مرة وحدة بعد أول قيم + عداد ٤٨ ساعة) ================= */
const WO_MS = 48 * 3600e3;
const woLeft = () => { const at = me?.uid ? store.get("woAt:" + me.uid, 0) : 0; return at ? at + WO_MS - Date.now() : 0; };
const woOn = () => IAP_ON && !(me?.owned || []).includes("starter") && woLeft() > 0;
const woFmt = ms => { const t = Math.max(0, Math.floor(ms / 1000)); return [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60].map(x => String(x).padStart(2, "0")).join(":"); };
let woTick = 0;
function woTicker() {
  if (woTick) return;
  woTick = setInterval(() => {
    const els = document.querySelectorAll("[data-wo-t]"), l = woLeft();
    if (!els.length || l <= 0) { clearInterval(woTick); woTick = 0; if (l <= 0) els.forEach(e => e.closest("[data-wo]")?.remove()); return; }
    els.forEach(e => e.textContent = woFmt(l));
  }, 1000);
}
function maybeWelcomeOffer() {
  if (!IAP_ON || !me?.uid || (me.owned || []).includes("starter") || store.get("woAt:" + me.uid, 0)) return;
  if (document.getElementById("gSheet")) return; // فيه نافذة ثانية مفتوحة، نجرب بعد القيم الجاي
  const it = IAP_LIST.find(x => x.id === "starter"); if (!it) return;
  store.set("woAt:" + me.uid, Date.now());
  iapLoadPrices();
  const price = iapPrices?.[IAP_PID("starter")] || `${it.sar} ر.س`;
  const el = sheet(`<div class="wo">
    <span class="wo-rib">مرة وحدة بس · للاعبين الجدد</span>
    <span class="sp-king">🎁</span><h2 class="wo-h">هدية الترحيب</h2><p class="hint">عشان أول قيم لك في روق</p>
    <div class="sd-grid">${[["f_gold", "إطار ذهبي"], ["b_royal", "ظهر الورق الملكي"]].map(([g, t]) => `<div class="sd-it">${shopPreview({ grants: [g] })}<span>${t}</span></div>`).join("")}<div class="sd-it"><span class="wo-vip">VIP</span><span>VIP أسبوع</span></div></div>
    <div class="wo-p"><b>${esc(price)}</b><span class="s-hot wo-tag">${esc(it.tag || "")}</span></div>
    <p class="wo-t" data-wo>ينتهي بعد <b data-wo-t>${woFmt(woLeft())}</b></p>
    <button class="btn" id="woBuy">خذها الحين</button>
    <button class="btn ghost small" data-close>بعدين</button></div>`);
  el.querySelector("#woBuy")?.addEventListener("click", () => { el.remove(); iapBuy("starter"); });
  woTicker();
}
/* ================= سلسلة الأيام ================= */
const dayKey = ms => new Date(ms + 3 * 3600e3).toISOString().slice(0, 10); // بتوقيت السعودية
const streakNow = () => { const last = me?.streakAt?.toMillis?.() || 0; if (!last) return 0; const d = (Date.parse(dayKey(Date.now())) - Date.parse(dayKey(last))) / 864e5; return d <= 1 ? me.streak || 0 : 0; };
async function claimStreak() {
  if (me?._q) { setTimeout(claimStreak, 1500); return; }
  if (!me?.uid || ui.streakBusy) return;
  const last = me.streakAt?.toMillis?.() || 0, now = Date.now();
  if (last && dayKey(last) === dayKey(now)) return;           // أخذها اليوم
  if (last && now - last < 12 * 3600e3) return;                 // نرجع لها بعدين
  const gap = last ? (Date.parse(dayKey(now)) - Date.parse(dayKey(last))) / 864e5 : 99;
  const streak = gap === 1 ? (me.streak || 0) + 1 : 1;
  const add = 10 + Math.min(streak, 7) * 5 + (streak % 7 === 0 ? 50 : 0);
  // فاته يوم واحد بس وسلسلته ٣ أيام أو أكثر: يقدر يرجّعها اليوم لو خلّص مهام اليوم الثلاث
  const skr = gap === 2 && (me.streak || 0) >= 3 ? { d: dayKey(now), n: me.streak } : null;
  // غاب ٣ أيام أو أكثر ورجع: هدية رجعة مرة وحدة مع أول دخول (تنحسب بنفس كتابة السلسلة)
  let back = last && gap >= 4 ? BACK_XP : 0;
  ui.streakBusy = true;
  try {
    const put = b => updateDoc(doc(db, "users", me.uid), { streak, streakAt: serverTimestamp(), xp: (me.xp || 0) + add + b, xpAt: serverTimestamp(), ...(skr ? { "stats.skr": skr } : {}) });
    // لو السيرفر رفض الزيادة: نرجع للسلسلة العادية بدون الهدية بدل ما تطيح كلها
    try { await put(back); } catch (e) { if (!back || e?.code !== "permission-denied") throw e; back = 0; await put(0); }
    me.streak = streak; me.streakAt = { toMillis: () => Date.now() }; me.xp = (me.xp || 0) + add + back;
    if (skr) me.stats = { ...(me.stats || {}), skr };
    showStreak(streak, add, gap > 1 && last, back);
    if (screen === "home" || screen === "profile") render(false);
  } catch (e) { console.warn("streak", e); }
  ui.streakBusy = false;
}
const BACK_XP = 100;
function showStreak(streak, add, broke, back = 0) {
  const pos = ((streak - 1) % 7) + 1;
  const dots = Array.from({ length: 7 }, (_, i) => `<span class="sk-d ${i < pos ? "on" : ""} ${i === pos - 1 ? "now" : ""}">${i === 6 ? "🎁" : ar(i + 1)}</span>`).join("");
  const el = sheet(`<div class="streak-s">
    <div class="sk-fire" aria-hidden="true">🔥</div>
    <h3>${back ? "أهلاً برجعتك 👋 وحشتنا!" : streak === 1 ? (broke ? "بدأت سلسلة جديدة" : "أول يوم في سلسلتك") : `سلسلة ${ar(streak)} ${streak <= 10 ? "أيام" : "يوم"}!`}</h3>
    ${back ? `<div class="sk-back"><b>🎁 هدية رجعتك +${ar(back)} خبرة</b><span class="hint">وبدأت سلسلة جديدة، افتح بكرة عشان تكبر</span></div>` : ""}
    <div class="sk-row">${dots}</div>
    <p class="sk-xp">+${ar(add + back)} خبرة ⭐${streak % 7 === 0 ? " · هدية الأسبوع 🎁" : ""}</p>
    ${skrOn() ? `<div class="skr-box"><b>🛟 رجّع سلسلتك (${ar(skrOn())} ${skrOn() <= 10 ? "أيام" : "يوم"})</b><span class="hint">فاتك يوم واحد بس. خلّص مهام اليوم الثلاث اليوم وترجع لك سلسلتك كاملة.</span></div>
    <button class="btn" id="skrGo">شوف مهام اليوم 🎯</button><button class="btn ghost small" data-close>بعدين</button>` : `<p class="hint">افتح روق كل يوم عشان ما تنقطع السلسلة. اليوم السابع هديته أكبر.</p>
    <button class="btn" data-close>يلا نلعب</button>`}</div>`);
  el.querySelector("#skrGo")?.addEventListener("click", () => { el.remove(); openTasks(); });
}
// السلسلة اللي تقدر ترجّعها اليوم (صفر لو ما فيه)
const skrOn = (st = me?.stats) => st?.skr?.d === dayKey(Date.now()) && !st.skr.ok ? st.skr.n || 0 : 0;

/* ================= مهام اليوم =================
   ٣ مهام تتغير كل يوم (بتوقيت السعودية) ونفسها للكل: كلمة اليوم + وحدة سهلة + وحدة مع ناس. كل مهمة +١٥ خبرة، ولو خلصت الثلاث +١٥ زيادة.
   التقدم في stats.tk: d اليوم، n جولات، w فوز، r جولات مع لاعب حقيقي، p جولات في غرف عامة، g الألعاب، got اللي استلم جائزتها */
const TK_XP = 15;
const tkNow = (st = me?.stats) => { const d = dayKey(Date.now()); return st?.tk?.d === d ? st.tk : { d, n: 0, w: 0, r: 0, p: 0, g: [], got: [] }; };
function tkList(t = tkNow()) {
  const D = Math.floor(Date.parse(t.d) / 864e5), feat = featGame(), G = t.g || [], got = t.got || [];
  const easy = [["n2", "🎮", "العب جولتين", t.n || 0, 2, "games"], ["w1", "🏆", "فز بجولة وحدة", t.w || 0, 1, "games"], ["g2", "🔀", "العب لعبتين مختلفة", G.length, 2, "games"]][D % 3];
  const soc = [["r1", "🤝", "العب جولة مع لاعب حقيقي", t.r || 0, 1, "pub"], ["f1", "🔥", `العب لعبة اليوم: ${feat.title}`, G.includes(feat.id) ? 1 : 0, 1, "feat"], ["p1", "🌍", "العب جولة في غرفة عامة", t.p || 0, 1, "pub"]][(D + Math.floor(D / 3)) % 3];
  return [["day", "📅", "العب كلمة اليوم", dState(dailyNo()).done ? 1 : 0, 1, "daily"], easy, soc].map(([id, ic, title, v, max, to]) => {
    const taken = got.includes(id), done = taken || v >= max; return { id, ic, title, v: done ? max : v, max, to, done, taken }; });
}
const tkPrize = L => { const c = L.filter(x => x.done && !x.taken).length; return c ? c * TK_XP + (L.every(x => x.done) ? TK_XP : 0) : 0; };
// بعد كل جولة: نزيد التقدم (ينكتب مع الخبرة بنفس الكتابة)
function tkRound(st, game, won) {
  const t = tkNow(st), real = (room.roundPlayers || []).some(u => u !== me.uid && !room.players?.[u]?.bot);
  return { ...t, n: (t.n || 0) + 1, w: (t.w || 0) + (won ? 1 : 0), r: (t.r || 0) + (real ? 1 : 0), p: (t.p || 0) + (room.public ? 1 : 0), g: [...new Set([...(t.g || []), game])] };
}
function tkCard() {
  const L = tkList(), prize = tkPrize(L), left = L.find(x => !x.done);
  return `<button class="h-task ${prize ? "got" : ""}" id="tkBtn"><span class="hr-ic" aria-hidden="true">🎯</span><span class="tk-t"><b>مهام اليوم</b><span class="hint">${prize ? `جائزتك جاهزة: +${ar(prize)} خبرة ⭐` : left ? (skrOn() ? `🛟 خلّصها وترجع سلسلتك (${ar(skrOn())})` : `باقي: ${left.title}`) : "خلصتها كلها 👏 بكرة مهام جديدة"}</span></span>
    <span class="tk-dots" role="img" aria-label="خلصت ${ar(L.filter(x => x.done).length)} من ${ar(L.length)}">${L.map(x => `<i class="${x.done ? "on" : ""}"></i>`).join("")}</span><span class="hr-go" aria-hidden="true">‹</span></button>`;
}
function openTasks(won = 0) {
  const L = tkList(), prize = tkPrize(L), all = L.every(x => x.taken);
  const el = sheet(`<div class="streak-s tk-s"><h3>${won ? `+${ar(won)} خبرة ⭐` : "مهام اليوم 🎯"}</h3>
    <p class="hint">${all ? "خلصت مهام اليوم كلها 👏 بكرة مهام جديدة" : `كل مهمة +${ar(TK_XP)} خبرة، ولو خلصت الثلاث +${ar(TK_XP)} زيادة`}</p>
    ${skrOn() && !all ? `<div class="skr-box"><b>🛟 خلّص الثلاث اليوم وترجع سلسلتك (${ar(skrOn())} ${skrOn() <= 10 ? "أيام" : "يوم"})</b></div>` : ""}
    ${L.map(x => `<div class="tk-row ${x.done ? "on" : ""}"><span class="tk-ic" aria-hidden="true">${x.ic}</span><span class="tk-t"><b>${x.title}</b><span class="hint">${x.taken ? "استلمت جائزتها" : x.done ? "خلصتها 🎉" : x.max > 1 ? `${ar(x.v)} من ${ar(x.max)}` : "باقي ما خلصتها"}</span></span>${x.done ? `<span class="tk-ok" aria-hidden="true">✓</span>` : `<button class="btn small ghost" data-tk="${x.to}">يلا</button>`}</div>`).join("")}
    ${prize ? `<button class="btn" id="tkGet">خذ جائزتك +${ar(prize)} ⭐</button>` : `<button class="btn ghost" data-close>${all ? "تمام" : "إغلاق"}</button>`}
    ${all ? "" : `<p class="hint">تنحسب الجولات أونلاين اللي تكملها للآخر، والمهام تتجدد كل يوم ١٢ الليل بتوقيت السعودية.</p>`}</div>`);
  el.querySelectorAll("[data-tk]").forEach(b => b.addEventListener("click", () => {
    const to = b.dataset.tk; el.remove();
    if (to === "feat" && !roomCode) return gameSheet(featGame().id);
    if (to !== "daily" && roomCode) return go("room");
    if (to === "games") { if (screen !== "home") go("home"); document.querySelector(".games-h")?.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    go(to);
  }));
  el.querySelector("#tkGet")?.addEventListener("click", tkClaim);
}
// الاستلام بعملية وحدة على بيانات السيرفر، عشان ما تنصرف مرتين لو الحساب مفتوح بجهازين
async function tkClaim() {
  if (ui.tkBusy || me?._q || !me?.uid || me.guest) return;
  ui.tkBusy = true; const b = document.getElementById("tkGet"); if (b) b.disabled = true;
  try {
    const mine = tkNow(), ids = tkList(mine).filter(x => x.done).map(x => x.id);
    // لو السيرفر رفض رجعة السلسلة (قواعد Firestore)، نعيد الاستلام بدونها عشان ما تضيع جائزة المهام
    const run = noFix => runTransaction(db, async tx => {
      const r = doc(db, "users", me.uid), s = await tx.get(r), d = s.data() || {}, srv = tkNow(d.stats);
      const had = srv.got || [], add0 = ids.filter(i => !had.includes(i)), got = [...had, ...add0];
      const tk = { ...mine, got }, add = add0.length ? add0.length * TK_XP + (got.length >= 3 ? TK_XP : 0) : 0, xp = Math.max(me.xp || 0, d.xp || 0) + add;
      // رجّع السلسلة: خلّص الثلاث بنفس اليوم اللي انقطعت فيه
      const lost = got.length >= 3 && add ? skrOn(d.stats) : 0, sAt = d.streakAt?.toMillis?.() || 0;
      const fix = !noFix && lost && sAt && dayKey(sAt) === srv.d ? { streak: lost + (d.streak || 1), skr: { ...d.stats.skr, ok: 1 } } : null;
      if (add) tx.update(r, { xp, xpAt: serverTimestamp(), "stats.tk": tk, ...(fix ? { streak: fix.streak, "stats.skr": fix.skr } : {}) });
      return { tk, add, xp, fix };
    });
    let res; try { res = await run(false); } catch (e) { if (e?.code !== "permission-denied") throw e; console.warn("skr denied", e); res = await run(true); if (me.stats?.skr) me.stats.skr = { ...me.stats.skr, ok: 1 }; }
    const oldL = myLvl(); me.stats = { ...(me.stats || {}), tk: res.tk, ...(res.fix ? { skr: res.fix.skr } : {}) }; me.xp = Math.max(me.xp || 0, res.xp);
    if (res.fix) { me.streak = res.fix.streak; setTimeout(() => toast(`🔥 رجعت سلسلتك: ${ar(res.fix.streak)} ${res.fix.streak <= 10 ? "أيام" : "يوم"}!`), 700); }
    if (screen === "home") render(false);
    if (document.querySelector(".tk-s")) openTasks(res.add);
    if (myLvl() > oldL) setTimeout(() => toast(`🎉 وصلت المستوى ${ar(myLvl())}!`), 900);
  } catch (e) { console.warn("tasks", e); toast("ما ضبطت، شيّك النت وجرّب مرة ثانية"); if (b) b.disabled = false; }
  ui.tkBusy = false;
}

/* ================= الدخلة الملكية ================= */
function entranceCheck() {
  if (!room || !roomCode) return;
  const ids = Object.keys(room.players || {});
  if (!ui.ent || ui.ent.room !== roomCode) { ui.ent = { room: roomCode, seen: new Set(ids) }; return; }
  ids.filter(u => !ui.ent.seen.has(u)).forEach(u => {
    ui.ent.seen.add(u);
    let tries = 0;
    const go_ = () => { const p = prof(u); if (p) { if (owns(p, "e_royal")) showEntrance(p); } else if (++tries < 6) setTimeout(go_, 400); };
    go_();
  });
}
function showEntrance(p) {
  const el = document.createElement("div");
  el.className = "entr"; el.setAttribute("role", "status");
  el.innerHTML = `<span class="entr-c" aria-hidden="true">👑</span>${avF(p, 44)}<span class="entr-t"><b dir="ltr">${at(p.username)}</b><span>دخل الجلسة</span></span>`;
  document.body.appendChild(el);
  setTimeout(() => el.classList.add("out"), 3200);
  setTimeout(() => el.remove(), 3800);
}

/* ================= صفحة المتجر ================= */
const shopBase = () => /^https:\/\//.test(shopCfg?.base || "") ? shopCfg.base : "https://jalsah.rmz.gg";
const shopLink = id => { const l = shopCfg?.links?.[id]; return /^https:\/\//.test(l || "") ? l : shopBase(); };
function shopPreview(it) {
  const g = it.grants || [];
  if (it.id === "king") return `<img class="sp-ic" src="img/shop/king.webp" alt="">`;
  if (it.col) return `<span class="sp-col${thC(it.col)}">${fxOf(it.col, 8)}<span class="sp-av">${avatar(me.username, me.photo, 34)}</span><span class="sp-np">${DECO[it.col].art(200, 34)}<b dir="ltr">@${esc(me.username)}</b></span></span>`;
  if (it.days && !g.length) return `<img class="sp-ic" src="img/shop/vip.webp" alt="">`;
  if (g[0] === "t_royal") return `<img class="sp-ic" src="img/shop/table.webp" alt="">`;
  if (g[0] === "e_royal") return `<span class="sp-ent"><span>👑</span>${avF(prof(me.uid), 40)}<b>دخل الجلسة</b></span>`;
  if (g[0] === "b_royal") return `<span class="sp-back">${cardSVG(null, "royal")}</span>`;
  if (it.col6) return `<span class="sp-col6">${frWrap(it.col6, avatar(me.username, me.photo, 52), 52)}<b>×٦</b></span>`;
  if (g[0] === "bk_najdi") return `<span class="sp-najdi">${balFace("K", "s")}${balBack()}</span>`;
  if (PLATES[g[0]]) return `<span class="sp-pl"><img src="img/pl/${g[0]}.webp" alt=""><b dir="ltr">@${esc(me.username)}</b></span>`;
  if (FRAMES[g[0]]) return FXF[g[0]] ? frWrap(g[0], avatar(me.username, me.photo, 56), 56) : `<span class="fr ${g[0]}" style="--fs:4px">${avatar(me.username, me.photo, 64)}</span>`;
  return "";
}
function fmtCode(raw) {
  const s = String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
  return s.match(/.{1,4}/g)?.join("-") || "";
}
async function redeemCode(raw, picks) {
  const code = fmtCode(raw);
  if (code.length !== 14) return toast("اكتب الكود كامل (١٢ حرف ورقم)");
  try {
    // باقة الملك: يختار قطعتين بس من الإطارات واللوحات الجديدة قبل التفعيل
    if (!picks) {
      const c0 = await getDoc(doc(db, "codes", code));
      if (c0.exists() && !c0.data().by && (c0.data().grants || []).some(g => NEWC.has(g))
        && SHOP.find(x => x.id === c0.data().item)?.picks) { ui.kCode = code; ui.kSel = []; return render(false); }
    }
    let got = null;
    await runTransaction(db, async tx => {
      const cref = doc(db, "codes", code), uref = doc(db, "users", me.uid);
      const c = await tx.get(cref);
      if (!c.exists()) throw { code: "nf" };
      if (c.data().by) throw { code: "used" };
      const u = await tx.get(uref);
      const cur = u.data() || {};
      const gr = (c.data().grants || []).filter(g => !NEWC.has(g) || !picks || picks.includes(g));
      const owned = [...new Set([...(cur.owned || []), ...gr])];
      const base = Math.max(cur.vipUntil || 0, Date.now());
      const days = c.data().days || 0;
      const upd = { owned, lastCode: code };
      if (days) upd.vipUntil = base + days * 864e5 - 5 * 60e3;
      tx.update(uref, upd);
      tx.update(cref, { by: me.uid, usedAt: serverTimestamp() });
      got = { item: c.data().item, owned, vipUntil: upd.vipUntil };
    });
    me.owned = got.owned; if (got.vipUntil) me.vipUntil = got.vipUntil;
    const it = SHOP.find(x => x.id === got.item);
    toast(`🎉 انفتح لك: ${it ? it.name : "الشي اللي شريته"}`);
    const inp = document.getElementById("codeIn"); if (inp) inp.value = "";
    ui.kCode = null; ui.kSel = [];
    render(false);
  } catch (e) {
    if (e?.code === "nf") toast("الكود غلط، تأكد منه");
    else if (e?.code === "used") toast("هذا الكود مستخدم من قبل");
    else { console.error(e); toast("ما زبط، جرّب مرة ثانية"); }
  }
}
/* ================= متجر آبل (داخل تطبيق الآيفون) ================= */
const IAP_ALL = ["t_royal", "b_royal", "f_gold", "f_fire", "f_sadu", "e_royal", "ns_rainbow"];
const IAP_LIST = [
  { id: "starter", name: "عرض البداية 🎁", desc: "إطار ذهبي + ظهر ورق ملكي + VIP أسبوع. مرة وحدة بس", sar: "4.99", tag: "وفّر ٨٤٪", g: ["starter"], pv: `<span class="sp-king">🎁</span>` },
  { id: "vip.sub.month", sub: 1, name: "VIP شهري", desc: "كل الحصريات + شارة VIP + خبرة ×١٫٥", sar: "14.99", pv: { days: 30, grants: [] } },
  // القديمة: تطلع بس لين آبل تعتمد الاشتراكات الجديدة (بعدها تختفي لحالها)
  { id: "vip.month", legacy: 1, name: "VIP شهر", desc: "كل الحصريات + شارة VIP + خبرة ×١٫٥", sar: "29.99", pv: { days: 30, grants: [] } },
  { id: "vip.quarter", legacy: 1, name: "VIP ٣ شهور", desc: "كل الحصريات + شارة VIP + خبرة ×١٫٥", sar: "69.99", hot: 1, pv: { days: 90, grants: [] } },
  { id: "vip.year", legacy: 1, name: "VIP سنة", desc: "كل الحصريات + شارة VIP + خبرة ×١٫٥", sar: "199.99", pv: { days: 365, grants: [] } },
  { id: "vip.sub.year", sub: 1, name: "VIP سنوي", desc: "كل الحصريات + شارة VIP + خبرة ×١٫٥", sar: "99.99", tag: "وفّر ٤٤٪", hot: 1, pv: { days: 365, grants: [] } },
  { id: "king", name: "باقة الملك", desc: "كل الحصريات للأبد + VIP سنة + شارة الملك 👑", sar: "199.99", tag: "أفضل قيمة 👑", hot: 1, g: ["king"], pv: { id: "king" } },
  { id: "entry_royal", name: "الدخلة الملكية", desc: "لما تدخل أي غرفة يطلع للكل إعلان دخولك 👑", sar: "24.99", g: ["e_royal"] },
  { id: "table_royal", name: "الطاولة الملكية", desc: "مخمل أحمر وإطار ذهبي يلمع", sar: "19.99", g: ["t_royal"] },
  { id: "frames3", name: "باقة الإطارات الثلاثة", desc: "الذهبي والناري والسدو مع بعض", sar: "34.99", tag: "وفّر ٢٢٪", g: ["f_gold", "f_fire", "f_sadu"] },
  { id: "frame_gold", name: "إطار ذهبي", desc: "إطار يدور حول صورتك ويشوفه الكل", sar: "14.99", g: ["f_gold"] },
  { id: "frame_fire", name: "إطار ناري", desc: "إطار يدور حول صورتك ويشوفه الكل", sar: "14.99", g: ["f_fire"] },
  { id: "frame_sadu", name: "إطار سدو", desc: "إطار يدور حول صورتك ويشوفه الكل", sar: "14.99", g: ["f_sadu"] },
  { id: "back_royal", name: "ظهر الورق الملكي", desc: "عنابي بتاج ذهبي في أونو", sar: "9.99", g: ["b_royal"] },
  { id: "bk_najdi", name: "ورق البلوت النجدي ☕", desc: "ورق بلوت أخضر وذهبي بطابع سعودي", sar: "19.99", g: ["bk_najdi"] },
  { id: "col_g", name: "مجموعة البنات 💗", desc: "٦ إطارات مرسومة ومتحركة", sar: "49.99", g: ["fr_roses", "fr_butterfly", "fr_princess", "fr_sakura", "fr_hearts", "fr_moon"] },
  { id: "col_b", name: "مجموعة العيال ⚡", desc: "٦ إطارات مرسومة ومتحركة", sar: "49.99", g: ["fr_flame", "fr_falcon", "fr_lightning", "fr_desert", "fr_galaxy", "fr_crown"] },
  { id: "fr_roses", name: "إطار ورود وردية", desc: "إطار متحرك حول صورتك يشوفه الكل", sar: "21.99", g: ["fr_roses"] },
  { id: "fr_butterfly", name: "إطار فراشات", desc: "إطار متحرك حول صورتك يشوفه الكل", sar: "21.99", g: ["fr_butterfly"] },
  { id: "fr_princess", name: "إطار تاج الأميرة", desc: "إطار متحرك حول صورتك يشوفه الكل", sar: "21.99", g: ["fr_princess"] },
  { id: "fr_sakura", name: "إطار أزهار ساكورا", desc: "إطار متحرك حول صورتك يشوفه الكل", sar: "21.99", g: ["fr_sakura"] },
  { id: "fr_hearts", name: "إطار قلوب كريستالية", desc: "إطار متحرك حول صورتك يشوفه الكل", sar: "21.99", g: ["fr_hearts"] },
  { id: "fr_moon", name: "إطار قمر ونجوم", desc: "إطار متحرك حول صورتك يشوفه الكل", sar: "21.99", g: ["fr_moon"] },
  { id: "fr_flame", name: "إطار لهب أزرق", desc: "إطار متحرك حول صورتك يشوفه الكل", sar: "21.99", g: ["fr_flame"] },
  { id: "fr_falcon", name: "إطار جناح الصقر", desc: "إطار متحرك حول صورتك يشوفه الكل", sar: "21.99", g: ["fr_falcon"] },
  { id: "fr_lightning", name: "إطار برق فخم", desc: "إطار متحرك حول صورتك يشوفه الكل", sar: "21.99", g: ["fr_lightning"] },
  { id: "fr_desert", name: "إطار صحراء نجد", desc: "إطار متحرك حول صورتك يشوفه الكل", sar: "21.99", g: ["fr_desert"] },
  { id: "fr_galaxy", name: "إطار مجرة النجوم", desc: "إطار متحرك حول صورتك يشوفه الكل", sar: "21.99", g: ["fr_galaxy"] },
  { id: "fr_crown", name: "إطار تاج للملوك", desc: "إطار متحرك حول صورتك يشوفه الكل", sar: "21.99", g: ["fr_crown"] },
  { id: "pl_roses", name: "لوحة الورود", desc: "تطلع خلف اسمك في قائمة اللاعبين", sar: "21.99", g: ["pl_roses"] },
  { id: "pl_moon", name: "لوحة القمر", desc: "تطلع خلف اسمك في قائمة اللاعبين", sar: "21.99", g: ["pl_moon"] },
  { id: "pl_desert", name: "لوحة الصحراء", desc: "تطلع خلف اسمك في قائمة اللاعبين", sar: "21.99", g: ["pl_desert"] },
  { id: "pl_galaxy", name: "لوحة المجرة", desc: "تطلع خلف اسمك في قائمة اللاعبين", sar: "21.99", g: ["pl_galaxy"] }
];
const IAP_PID = id => "sa.rawq.app." + id;
const VIP_PERKS = ["شارة VIP جنب اسمك يشوفها ربعك", "الطاولة الملكية والدخلة الملكية وظهر الورق الملكي", "الإطار الذهبي والناري والسدو", "ستايل الاسم «الشفق»", "خبرة أسرع ×١٫٥"];
let iapPrices = null, iapBusy = null;
const iCall = (m, o = {}) => window.Capacitor.nativePromise ? window.Capacitor.nativePromise("NativePurchases", m, o) : window.Capacitor.Plugins.NativePurchases[m](o);
// رقم ثابت يربط الشراء بحساب روق (السيرفر يحسبه بنفس الطريقة)
async function iapAcct(uid) {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("rawq:" + uid))).slice(0, 16);
  h[6] = (h[6] & 0x0f) | 0x40; h[8] = (h[8] & 0x3f) | 0x80;
  const x = [...h].map(b => b.toString(16).padStart(2, "0")).join("");
  return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20)}`;
}
async function iapLoadPrices() {
  if (iapPrices || !IAP_ON) return;
  iapPrices = {};
  try {
    const ask = (xs, t) => xs.length ? iCall("getProducts", { productIdentifiers: xs.map(x => IAP_PID(x.id)), productType: t }).catch(e => { console.warn("iap prices " + t, e); return null; }) : null;
    const rs = await Promise.all([ask(IAP_LIST.filter(x => !x.sub), "inapp"), ask(IAP_LIST.filter(x => x.sub), "subs")]);
    rs.flatMap(r => r?.products || []).forEach(x => { const id = x.identifier || x.productIdentifier; if (id && x.priceString) iapPrices[id] = x.priceString; });
    if (screen === "shop") render(false);
  } catch (e) { console.warn("iap prices", e); }
}
const iapPend = () => store.get("iapPend:" + me?.uid, []);
async function iapSend(jws, show) {
  const key = "iapPend:" + me.uid, keep = store.get(key, []);
  if (!keep.includes(jws)) store.set(key, [...keep, jws].slice(-10));
  const t = await auth.currentUser.getIdToken();
  const r = await fetch(PUSH_URL, { method: "POST", headers: { Authorization: "Bearer " + t, "Content-Type": "application/json" }, body: JSON.stringify({ kind: "iap", jws }) });
  const j = await r.json().catch(() => ({}));
  if (j.ok || j.err === "other-account" || j.err === "revoked" || r.status === 400) store.set(key, store.get(key, []).filter(x => x !== jws));
  if (j.ok) {
    if (j.owned) me.owned = j.owned; if (j.vipUntil) me.vipUntil = j.vipUntil;
    const it = IAP_LIST.find(x => IAP_PID(x.id) === j.product);
    if (show) toast(`🎉 انفتح لك: ${it ? it.name : "اللي شريته"}`);
    return true;
  }
  if (j.err === "other-account") { if (show) toast("هذي الشراية مسجلة على حساب روق ثاني"); return false; }
  if (r.status >= 500 || !r.status) throw new Error("iap " + r.status);
  return false;
}
// لو انقطع النت بعد الدفع: نكمّل فتح المنتج أول ما يرجع
async function iapRetry() {
  if (!IAP_ON || !me?.uid || me.guest) return;
  for (const jws of iapPend()) { try { await iapSend(jws, true); } catch (e) { break; } }
}
async function iapBuy(id) {
  if (iapBusy) return;
  iapBusy = id; render(false);
  try {
    const r = await iCall("purchaseProduct", { productIdentifier: IAP_PID(id), productType: IAP_LIST.find(x => x.id === id)?.sub ? "subs" : "inapp", quantity: 1, appAccountToken: await iapAcct(me.uid) });
    const jws = r?.jwsRepresentation || r?.transaction?.jwsRepresentation;
    if (!jws) throw new Error("no-jws");
    try { await iapSend(jws, true); }
    catch (e) { console.error(e); toast("وصلت الشراية ✅ بتنفتح لك أول ما يرجع الاتصال"); setTimeout(iapRetry, 15000); }
  } catch (e) {
    if (!nCancelled(e)) { console.error(e); toast("ما تمت عملية الشراء، ما انخصم منك شي"); }
  }
  iapBusy = null; render(false);
}
async function iapRestore() {
  if (iapBusy) return;
  iapBusy = "restore"; render(false);
  try {
    await iCall("restorePurchases").catch(() => {});
    const rs = await Promise.all(["inapp", "subs"].map(t => iCall("getPurchases", { productType: t }).catch(() => null)));
    let n = 0;
    for (const x of rs.flatMap(r => r?.purchases || [])) { if (!x.jwsRepresentation) continue; try { if (await iapSend(x.jwsRepresentation, false)) n++; } catch (e) { console.warn(e); } }
    toast(n ? "✅ رجّعنا مشترياتك" : "ما لقينا مشتريات على حساب آبل هذا");
  } catch (e) { console.error(e); toast("ما زبط الاسترجاع، جرّب مرة ثانية"); }
  iapBusy = null; render(false);
}
function iapDetail(id) {
  const it = IAP_LIST.find(x => x.id === id); if (!it) return;
  const owned = new Set(me.owned || []), price = iapPrices?.[IAP_PID(id)] || `${it.sar} ر.س`;
  const single = g => IAP_LIST.find(x => x.g?.length === 1 && x.g[0] === g && x.id !== "king" && x.id !== "starter");
  let grants = (it.g || []).filter(g => g !== "king" && g !== "starter"); const extra = []; let addSum = 0;
  if (id === "king") { grants = [...new Set(IAP_LIST.filter(x => x.g && x.id !== "king" && x.id !== "starter").flatMap(x => x.g))]; extra.push("👑 شارة الملك جنب اسمك", "⭐ VIP سنة كاملة · خبرة ×١٫٥"); addSum = 99; }
  if (id === "starter") { grants = ["f_gold", "b_royal"]; extra.push("⭐ VIP أسبوع"); }
  if (id.startsWith("vip.")) extra.push(...VIP_PERKS.map(x => "✓ " + x), ...(it.sub ? ["يتجدد لحاله، وتقدر تلغيه أي وقت من إعدادات آبل"] : []));
  const parts = grants.map(single), sum = parts.every(Boolean) && grants.length > 1 ? parts.reduce((a, x) => a + +x.sar, 0) + addSum : 0;
  const have = it.g ? it.g.every(g => owned.has(g)) : false;
  sheet(`<div class="sd"><div class="sd-h"><div class="s-pv">${typeof it.pv === "string" ? it.pv : shopPreview(it.pv || { grants: it.g })}</div><div><b>${esc(it.name)}</b><span class="hint">${esc(it.desc)}</span></div></div>
    ${extra.length ? `<ul class="sd-ex">${extra.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
    ${grants.length > 1 || id === "starter" ? `<span class="label">وش يجيك معها (${ar(grants.length)})</span><div class="sd-grid">${grants.map(g => `<div class="sd-it">${shopPreview({ grants: [g] })}<span>${esc(single(g)?.name || "")}</span></div>`).join("")}</div>` : ""}
    ${sum > +it.sar ? `<p class="hint center">لو تشتريها قطعة قطعة تكلّفك ${ar(sum.toFixed(2))} ر.س</p>` : ""}
    ${have ? `<span class="s-own">✓ عندك</span>` : `<button class="btn" id="sdBuy">اشترِ · ${esc(price)}</button>`}
    <button class="btn ghost small" data-close>إغلاق</button></div>`);
  document.getElementById("sdBuy")?.addEventListener("click", () => { document.getElementById("gSheet")?.remove(); iapBuy(id); });
}
function iapShop() {
  const p = { ...(prof(me.uid) || {}), owned: me.owned || [], vipUntil: me.vipUntil || 0, username: me.username }, mine = new Set(p.owned), vip = vipOn(p);
  iapLoadPrices();
  const list = IAP_LIST.filter(x => !(x.id === "starter" && mine.has("starter")));
  V.innerHTML = `<section>
    <div><h2>متجر روق 🛍️</h2><p class="lead">تميّز قدام أصحابك. تدفع بحساب آبل، وينفتح لك على طول.</p></div>
    ${isKing(p) ? `<div class="vipbox">👑 أنت من الملوك، وكل الحصريات لك للأبد${vip ? `. و VIP لين <b>${new Date(p.vipUntil).toLocaleDateString("ar-SA", { day: "numeric", month: "long", year: "numeric" })}</b>` : ""}.</div>`
      : vip ? `<div class="vipbox">⭐ أنت VIP لين <b>${new Date(p.vipUntil).toLocaleDateString("ar-SA", { day: "numeric", month: "long", year: "numeric" })}</b>. أي VIP تشتريه ينضاف على مدتك.</div>` : ""}
    ${(() => {
      const CATS = [["all", "الكل"], ["vip", "VIP"], ["fr", "الإطارات"], ["pl", "لوحات الاسم"], ["tb", "الطاولات"], ["cd", "الورق"], ["ot", "ثانية"]];
      const catOf = id => /^(vip\.|king|starter)/.test(id) ? "vip" : /^(frame|frames3|fr_|col_)/.test(id) ? "fr" : /^pl_/.test(id) ? "pl" : /^table/.test(id) ? "tb" : /^(back|bk_)/.test(id) ? "cd" : "ot";
      const cat = CATS.some(c => c[0] === ui.shopCat) ? ui.shopCat : "all";
      const priceOf = it => iapPrices?.[IAP_PID(it.id)] || `${it.sar} ر.س`;
      const pvOf = it => typeof it.pv === "string" ? it.pv : shopPreview(it.pv || { grants: it.g });
      const haveOf = it => it.g ? it.g.every(g => mine.has(g)) : false;
      const buyBtn = (it, cls = "") => haveOf(it) ? `<span class="s-own">✓ عندك</span>` : `<button class="btn small ${cls}" data-iap="${it.id}" ${iapBusy ? "disabled" : ""}>${iapBusy === it.id ? "لحظة…" : `<span class="s-price">${esc(priceOf(it))}</span>`}</button>`;
      const subOk = !!iapPrices && list.some(x => x.sub && iapPrices[IAP_PID(x.id)]);
      const vips = list.filter(x => x.id.startsWith("vip.") && (subOk ? x.sub : x.legacy)), pick = vips.find(x => x.id === ui.vipPick) || vips.find(x => x.hot) || vips[0];
      const LBL = { "vip.sub.month": "شهري", "vip.sub.year": "سنوي · وفّر ٤٤٪", "vip.month": "شهر", "vip.quarter": "٣ شهور 🔥", "vip.year": "سنة · وفّر ٤٤٪" };
      const vipCard = pick ? `<div class="svip" data-sd="${pick.id}"><div class="svip-h"><div class="s-pv">${pvOf(pick)}</div><div><b>VIP روق</b><span class="s-desc">${esc(pick.desc)}</span></div></div>
        <div class="svip-opts" role="radiogroup" aria-label="مدة VIP">${vips.map(x => `<button type="button" class="svo ${x === pick ? "on" : ""}" role="radio" aria-checked="${x === pick}" data-vp="${x.id}"><span>${LBL[x.id] || esc(x.name)}</span><b>${esc(priceOf(x))}</b></button>`).join("")}</div>
        <ul class="sd-ex">${VIP_PERKS.map(x => `<li>✓ ${esc(x)}</li>`).join("")}</ul>
        ${vipOn(p) && !isKing(p) ? "" : `<button class="btn" data-iap="${pick.id}" ${iapBusy ? "disabled" : ""}>${iapBusy === pick.id ? "لحظة…" : `اشترك · ${esc(priceOf(pick))}`}</button>`}
        ${subOk ? `<p class="hint center">أول أسبوع مجاني للمشتركين الجدد. يتجدد لحاله، وتقدر تلغيه أي وقت من إعدادات آبل.</p>` : ""}</div>` : "";
      const row = it => `<div class="srow ${it.hot || (it.id === "starter" && woOn()) ? "hot" : ""}" data-sd="${it.id}">${it.id === "starter" && woOn() ? `<span class="wo-badge" data-wo>هدية الترحيب · ${esc(it.tag || "")}</span><span class="wo-timer" data-wo>⏱ <b data-wo-t>${woFmt(woLeft())}</b></span>` : ""}<div class="s-pv">${pvOf(it)}</div><div class="srow-t"><b>${esc(it.name)}</b><span class="s-desc">${esc(it.desc)}</span></div>${buyBtn(it)}</div>`;
      const card = it => `<div class="sitem" data-sd="${it.id}">${it.tag ? `<span class="s-hot">${it.tag}</span>` : ""}<div class="s-pv">${pvOf(it)}</div><b class="s-name">${esc(it.name)}</b><span class="s-desc">${esc(it.desc)}</span>${buyBtn(it)}</div>`;
      const grid = c => { const xs = list.filter(x => catOf(x.id) === c); return xs.length ? `<div class="shop sgrid">${xs.map(card).join("")}</div>` : ""; };
      const vipSec = `${list.filter(x => x.id === "starter").map(row).join("")}${vipCard}${list.filter(x => x.id === "king").map(row).join("")}`;
      const tabs = `<div class="scats" role="tablist">${CATS.filter(c => c[0] === "all" || list.some(x => catOf(x.id) === c[0])).map(([k, t]) => `<button role="tab" data-scat="${k}" aria-selected="${k === cat}">${t}</button>`).join("")}</div>`;
      const body = cat === "all" ? vipSec + CATS.slice(2).map(([k, t]) => list.some(x => catOf(x.id) === k) ? `<h3 class="s-sec">${t}</h3>${grid(k)}` : "").join("") : cat === "vip" ? vipSec : grid(cat);
      return tabs + `<div class="sbody">${body}</div>`;
    })()}
    <button class="btn ghost" id="iapRestore" ${iapBusy ? "disabled" : ""}>${iapBusy === "restore" ? "لحظة…" : "استرجع مشترياتي"}</button>
    <p class="hint center">الدفع عن طريق حساب آبل.</p>
  </section>`;
  if (woOn()) woTicker();
  onAll("[data-iap]", b => iapBuy(b.dataset.iap));
  V.querySelectorAll("[data-sd]").forEach(el => el.addEventListener("click", e => { if (e.target.closest("[data-iap],[data-vp],button")) return; iapDetail(el.dataset.sd); }));
  onAll("[data-scat]", b => { ui.shopCat = b.dataset.scat; render(false); window.scrollTo(0, 0); });
  onAll("[data-vp]", b => { ui.vipPick = b.dataset.vp; render(false); });
  on("iapRestore", "click", iapRestore);
}
VIEWS.shop = () => {
  if (IN_APP || /shopv2/.test(location.search)) { if (IAP_ON || !IN_APP) iapShop(); return; }
  const p = prof(me.uid), vip = vipOn(p);
  V.innerHTML = `<section>
    <div><h2>متجر روق 🛍️</h2><p class="lead">تميّز قدام أصحابك. تشتري من متجر روق، ويوصلك كود تكتبه هنا.</p></div>
    <form class="redeem" id="codeF">
      <span class="label">عندك كود؟</span>
      <div class="row"><input class="txt" id="codeIn" dir="ltr" maxlength="14" placeholder="XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="الكود">
      <button class="btn small">فعّل</button></div>
    </form>
    ${ui.kCode ? `<div class="kingpick"><b>👑 مبروك باقة الملك! اختر هديتك</b><span class="hint">اختار ${ar(KING_PICKS)} قطع بس من الإطارات واللوحات. الباقي ينفتح لك بالشراء.</span>
      <div class="kp-grid">${[...NEWC].map(k => { const on = (ui.kSel || []).includes(k), have = owns(p, k);
        return `<button type="button" class="kp-it ${on ? "on" : ""}" data-kp="${k}" ${have ? "disabled" : ""} aria-pressed="${on}">${FXF[k] ? frWrap(k, avatar(me.username, me.photo, 34), 34) : `<span class="sp-pl mini"><img src="img/pl/${k}.webp" alt=""></span>`}<span>${FXF[k] ? FXF[k].n : "لوحة " + PLATES[k]}</span>${have ? `<i>عندك</i>` : on ? `<i>✓</i>` : ""}</button>`; }).join("")}</div>
      <button class="btn" id="kpOk" ${(ui.kSel || []).length === KING_PICKS ? "" : "disabled"}>ثبّت اختياري (${ar((ui.kSel || []).length)} من ${ar(KING_PICKS)})</button>
      <button class="btn ghost small" id="kpNo">إلغاء</button></div>` : ""}
    <details class="giftbox" ${ui.giftOpen ? "open" : ""}><summary>🎁 فاجئ أحد من ربعك بهدية</summary>
      <p class="hint">اشترِ أي شي من المتجر، وبدل ما تفعّل الكود لنفسك أرسله هدية لأحد من ربعك. توصله رسالة فيها زر «افتح الهدية» 🎁</p>
      ${friends.size ? `<form id="giftF" class="giftf">
        <span class="label">لمين الهدية؟</span>
        <div class="gpick" role="radiogroup" aria-label="لمين الهدية؟">${[...friends.entries()].map(([u, f]) => `<button type="button" class="gp ${ui.giftTo === u ? "on" : ""}" data-gto="${esc(u)}" role="radio" aria-checked="${ui.giftTo === u}">
          ${avF(prof(u) || f, 52)}<span dir="ltr">${esc(f.username)}</span>${ui.giftTo === u ? `<i class="gp-ok" aria-hidden="true">✓</i>` : ""}</button>`).join("")}</div>
        <input class="txt" id="giftCode" dir="ltr" maxlength="14" placeholder="XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="الكود">
        <button class="btn small">أرسل الهدية 🎁</button></form>` : `<p class="hint">ضيف أصحابك أول عشان تقدر تهديهم.</p>`}
    </details>
    ${vip ? `<div class="vipbox">👑 أنت VIP لين <b>${new Date(p.vipUntil).toLocaleDateString("ar-SA", { day: "numeric", month: "long", year: "numeric" })}</b>، وكل الحصريات مفتوحة لك.</div>` : ""}
    <div class="shop">${SHOP.map(it => {
      const mine = it.grants.length && it.grants.every(g => owns(p, g)) && !it.days;
      return `<div class="sitem ${it.hot ? "hot" : ""}">
        ${it.hot ? `<span class="s-hot">الأقوى 🔥</span>` : ""}
        <div class="s-pv">${shopPreview(it)}</div>
        <b class="s-name">${it.name}</b><span class="s-desc">${it.desc}</span>
        ${mine ? `<span class="s-own">✓ عندك</span>` : !shopLink(it.id) ? `<button class="btn small ghost" disabled><span>قريبًا</span><span class="s-price">${ar(it.price)} ريال</span></button>` : `<a class="btn small" href="${esc(shopLink(it.id))}" target="_blank" rel="noopener"><span>اشترِ</span><span class="s-price">${ar(it.price)} ريال</span></a>`}
      </div>`; }).join("")}</div>
    <p class="hint center">بعد الدفع يوصلك الكود من المتجر. انسخه واكتبه فوق في «عندك كود؟».</p>
  </section>`;
  const inp = document.getElementById("codeIn");
  inp.addEventListener("input", () => { const v = fmtCode(inp.value); if (v !== inp.value) inp.value = v; });
  on("codeF", "submit", e => { e.preventDefault(); redeemCode(inp.value); });
  onAll("[data-kp]", b => { const k = b.dataset.kp, sel = ui.kSel || [];
    ui.kSel = sel.includes(k) ? sel.filter(x => x !== k) : sel.length < KING_PICKS ? [...sel, k] : (toast(`تقدر تختار ${ar(KING_PICKS)} بس`), sel); render(false); });
  on("kpOk", "click", () => { if ((ui.kSel || []).length === KING_PICKS) redeemCode(ui.kCode, ui.kSel); });
  on("kpNo", "click", () => { ui.kCode = null; ui.kSel = []; render(false); });
  const gin = document.getElementById("giftCode");
  V.querySelector(".giftbox")?.addEventListener("toggle", e => ui.giftOpen = e.currentTarget.open);
  onAll("[data-gto]", b => { ui.giftTo = b.dataset.gto; const v = gin?.value; render(false); const g2 = document.getElementById("giftCode"); if (g2 && v) g2.value = v; });
  gin?.addEventListener("input", () => { const v = fmtCode(gin.value); if (v !== gin.value) gin.value = v; });
  on("giftF", "submit", async e => {
    e.preventDefault();
    const code = fmtCode(gin.value), to = ui.giftTo;
    if (!to || !friends.has(to)) return toast("اختر لمين الهدية أول");
    if (code.length !== 14) return toast("اكتب الكود كامل");
    try {
      const c = await getDoc(doc(db, "codes", code));
      if (!c.exists()) return toast("الكود غلط، تأكد منه");
      if (c.data().by) return toast("هذا الكود مستخدم من قبل");
      await sendDm(to, `🎁GIFT:${c.data().item}:${code}`);
      gin.value = ""; toast("انرسلت الهدية 🎁"); 
    } catch (err) { console.error(err); toast("ما انرسلت، جرّب مرة ثانية"); }
  });
};

/* ================= ثبّت روق على الشاشة ================= */
let installEvt = null;
const isStandalone = () => window.matchMedia?.("(display-mode: standalone)").matches || navigator.standalone === true;
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const inAppBrowser = () => /Snapchat|Instagram|FBAN|FBAV|WhatsApp|TikTok|musical_ly|Twitter/i.test(navigator.userAgent);
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; if (screen === "home") render(false); });
window.addEventListener("appinstalled", () => { installEvt = null; store.set("instHide", Date.now()); toast("انثبّت روق 🎉"); if (screen === "home") render(false); });
if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
function showInstallCard() {
  if (IN_APP || isStandalone()) return false;
  const hid = store.get("instHide", 0);
  if (hid && Date.now() - hid < 7 * 864e5) return false;
  return !!installEvt || isIOS();
}
const SHARE_IC = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const ADD_IC = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
async function doInstall() {
  if (installEvt) {
    installEvt.prompt();
    try { const r = await installEvt.userChoice; if (r?.outcome === "accepted") store.set("instHide", Date.now()); } catch (e) {}
    installEvt = null; render(false); return;
  }
  document.getElementById("instSheet")?.remove();
  const el = document.createElement("div");
  el.id = "instSheet"; el.className = "sheet-bg"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "ثبّت روق");
  el.innerHTML = `<div class="sheet"><img src="icon-180.png" alt="" width="72" height="72" style="border-radius:18px">
    <b class="pf-name">ثبّت روق على شاشتك</b>
    ${inAppBrowser() ? `<p class="pf-bio">أنت فاتحها من داخل تطبيق (سناب أو واتساب…). افتح الرابط في <b>Safari</b> أول، بعدين سوّ الخطوات.</p>` : ""}
    <ol class="ios-steps">
      <li>${SHARE_IC}<span>اضغط زر <b>المشاركة</b> تحت الشاشة (المربع اللي فيه سهم لفوق)</span></li>
      <li>${ADD_IC}<span>انزل واختر <b>«إضافة إلى الشاشة الرئيسية»</b></span></li>
      <li><span>اضغط <b>«إضافة»</b> فوق، وتطلع لك أيقونة روق 🎉</span></li>
    </ol>
    ${inAppBrowser() ? `<button class="btn" id="instCopy">انسخ الرابط</button>` : ""}
    <button class="btn ghost" id="instX">تمام</button></div>`;
  document.body.appendChild(el);
  const close = () => el.remove();
  el.addEventListener("click", e => { if (e.target === el) close(); });
  el.querySelector("#instX").addEventListener("click", close);
  el.querySelector("#instCopy")?.addEventListener("click", () => copyText(appLink(), "انسخ الرابط، الصقه في Safari"));
}

// بنر الإعلان (من لوحة الإدارة): آخر شي تحت في الرئيسية
function promoBlock() {
  if (IN_APP) return "";
  const pimg = promo && typeof promo.img === "string" && promo.img.startsWith("data:image/jpeg;base64,") ? promo.img : "";
  if (!pimg) return ""; const plink = promo && /^https:\/\//.test(promo.link || "") ? promo.link : "";
  return plink ? `<a class="promo" href="${esc(plink)}" target="_blank" rel="noopener"><img src="${esc(pimg)}" alt="${esc(promo.alt || "إعلان روق")}"></a>` : `<div class="promo"><img src="${esc(pimg)}" alt="${esc(promo.alt || "إعلان روق")}"></div>`;
}
const NEW_GAMES = ["dom", "qad"]; // «جديد» على لعبتين بس
const gMax = id => id === "uno" || id === "qad" ? 8 : id === "jak" || id === "bal" || id === "dom" ? 4 : 12;
// لعبة اليوم: تتغير كل يوم
const featGame = () => { const on = CATALOG.filter(g => g.online); return on[Math.floor(Date.parse(dayKey(Date.now())) / 864e5) % on.length]; };
let pubHome = null, pubHomeAt = 0;
function pubHomeLine() {
  if (Date.now() - pubHomeAt > 60000) { pubHomeAt = Date.now();
    pubAlive(PUB_ALIVE).then(R => { const now = Date.now(); const L = R.filter(r => r.listed && r.phase === "lobby" && r.public && now - (r.ping || 0) < PUB_ALIVE && GAMES[r.game]);
      const one = L.find(r => { const n = Object.keys(r.players || {}).length; return n === minPlayers(r.game) - 1 || (maxPlayers(r.game) <= 4 && n === maxPlayers(r.game) - 1); });
      pubHome = { rooms: L.length, ppl: L.reduce((a, r) => a + Object.keys(r.players || {}).length, 0), one: one ? GAMES[one.game] : "" };
      const el = document.querySelector("#pubBtn span:last-child"); if (el) el.innerHTML = pubHomeLine(); }).catch(() => {}); }
  if (pubHome?.one) return `<i class="pub-dot"></i>${pubHome.one}: ناقصهم واحد! 🔥`;
  if (pubHome?.ppl >= 2) return `<i class="pub-dot"></i>${ar(pubHome.ppl)} ينتظرونك الحين`;
  return "العب مع ناس جدد";
}
VIEWS.home = () => {
  const onl = [...friends.entries()].filter(([, f]) => isOnline(f));
  const L = myLvl(), a0 = lvlXp(L), a1 = lvlXp(L + 1), pc = STAFF(me.username) ? 100 : Math.round(((me.xp || 0) - a0) / Math.max(1, a1 - a0) * 100);
  const tab = ui.gTab || "all", feat = featGame();
  const list = CATALOG.filter(g => tab === "all" ? true : tab === "on" ? g.online : tab === "lo" ? !!g.local : NEW_GAMES.includes(g.id));
  const showFeat = tab === "all" || (tab === "on" && feat.online) || (tab === "lo" && feat.local) || (tab === "new" && NEW_GAMES.includes(feat.id));
  const rest = list.filter(g => !(showFeat && g.id === feat.id)), rem = rest.length % 3;
  const n = dailyNo(), st = dState(n);
  V.innerHTML = `<section class="home2">
    <div class="hwcard">
      <div class="hc-row">
        <button class="hc-av" id="hProf" aria-label="بروفايلي" style="--p:${pc}%">${avF(prof(me.uid), 58)}</button>
        <div class="hc-t"><span class="hint">هلا والله</span><b dir="ltr">${at(me.username)}</b>
          <div class="hc-chips"><span class="hc-chip">${STAFF(me.username) ? "👑" : "⭐"} المستوى ${ar(L)}</span>${streakNow() ? `<span class="hc-chip fire" title="سلسلة الأيام">🔥 ${ar(streakNow())}</span>` : ""}</div></div>
      </div>
      <div class="hc-btns"><button class="hc-go" id="create">🎮 ${roomCode ? "ارجع لغرفتك" : "ابدأ جلسة"}</button><button class="hc-code" id="joinBtn" aria-expanded="${!!ui.showJoin}">ادخل بكود</button></div>
      <form class="joinrow" id="joinF" ${ui.showJoin ? "" : "hidden"}>
        <input id="code" dir="ltr" placeholder="K7M2P" autocomplete="off" autocapitalize="characters" aria-label="كود الغرفة">
        <button class="btn small">دخول</button>
      </form>
    </div>

    ${showInstallCard() ? `<div class="inst"><img src="icon-180.png" alt="" width="52" height="52">
      <div class="inst-t"><b>ثبّت روق على شاشتك</b><span class="hint">تفتح بضغطة مثل التطبيق، وبدون متصفح</span></div>
      <button class="btn small" id="instGo">ثبّت</button><button class="inst-x" id="instHide" aria-label="إخفاء">×</button></div>` : ""}
    ${!showInstallCard() && showPushCard() ? `<div class="inst push"><span class="push-ic" aria-hidden="true">🔔</span>
      <div class="inst-t"><b>فعّل الإشعارات</b><span class="hint">عشان توصلك العزايم والرسائل حتى لو روق مقفل</span></div>
      <button class="btn small" id="pushGo">فعّل</button><button class="inst-x" id="pushHide" aria-label="إخفاء">×</button></div>` : ""}

    <div class="h-sec"><b>أونلاين الحين</b>${onl.length ? `<span class="hint">${ar(onl.length)}</span>` : ""}</div>
    ${onl.length ? `<div class="onl">${onl.map(([u, f]) => { const pl = playingOf(f); return `<button class="onl-i ${pl ? "pl" : ""}" ${pl && pl.c !== roomCode ? `data-jn="${esc(pl.c)}"` : `data-pf="${esc(u)}"`}>${avatar(f.username, f.photo, 52)}<i class="dot on"></i>${streakOf(u)?.n >= 2 ? `<i class="onl-stk">🔥${ar(streakOf(u).n)}</i>` : ""}<span dir="ltr">${esc(f.username)}</span>${pl ? `<em>🎮 ${GAMES[pl.g]}</em><em class="go">ادخل معه</em>` : ""}</button>`; }).join("")}</div>`
      : `<div class="h-empty"><span aria-hidden="true">😴</span><div><b>ربعك نايمين</b><span class="hint">صحّهم واعزمهم يلعبون معك</span></div><button class="btn small" id="wakeBtn">اعزمهم</button></div>`}

    <div class="h-tri">
      <button class="h-tile daily ${st.done ? "done" : ""}" id="dailyBtn"><span class="ht-ic" aria-hidden="true">📅</span><b>كلمة اليوم #${ar(n)}</b><span>${st.done ? (dMissed().length ? "العب كلمات فاتتك" : st.won ? "حليتها ✅" : "بكرة غيرها") : "خمّن قبل ربعك 🧠"}</span></button>
      <button class="h-tile pub" id="pubBtn"><span class="ht-ic" aria-hidden="true">🌍</span><b>غرف عامة</b><span>${pubHomeLine()}</span></button>
      <button class="h-tile inv" id="invBtn"><span class="ht-ic" aria-hidden="true">🎁</span><b>جيب ربعك</b><span>VIP أسبوع 👑</span></button>
    </div>
    ${yearCard()}
    ${tkCard()}
    ${sahraCard()}
    ${asiaCard()}
    <button class="h-rank" id="rankBtn"><span class="hr-ic" aria-hidden="true">🏆</span><span><b>${isWkend() ? "بطولة الويكند 🔥" : "بطولة الأسبوع"}</b><span class="hint">${myRankLine()}</span></span><span class="hr-go" aria-hidden="true">‹</span></button>

    <div class="h-sec games-h"><b>الألعاب</b><div class="h-tabs" role="tablist">${[["all", "الكل"], ["on", "أونلاين"], ["lo", "بجوال واحد"], ["new", "جديد 🔥"]].map(([k, t]) => `<button class="h-tab ${tab === k ? "on" : ""}" data-gtab="${k}" role="tab" aria-selected="${tab === k}">${t}</button>`).join("")}</div></div>
    ${showFeat ? `<button class="h-feat" data-game-card="${feat.id}"><span class="hf-ic">${ICONS[feat.icon]}</span><span class="hf-t"><span class="hf-tag">🔥 لعبة اليوم</span><b>${feat.title}</b><span>${esc(feat.desc.split(/[.،]/)[0])}</span><span class="hint">👥 ${ar(feat.min)}-${ar(gMax(feat.id))}</span></span></button>` : ""}
    <div class="h-grid">${rest.map((g, i) => `<button class="h-g ${rem && i >= rest.length - rem ? (rem === 2 ? "half" : "full") : ""}" data-game-card="${g.id}">${NEW_GAMES.includes(g.id) ? `<span class="hg-new">جديد</span>` : ""}<span class="hg-ic">${ICONS[g.icon]}</span><span class="hg-t"><b>${g.title}</b><span class="hint">👥 ${ar(g.min)}-${ar(gMax(g.id))}${!g.online ? " · 📱" : ""}</span></span></button>`).join("")}</div>
    <button class="h-local h-pick" id="pickBtn"><span class="hl-ic hp-ic" aria-hidden="true">🎲</span><span><b>محتارين وش تلعبون؟</b><span class="hint">قول كم عددكم وروق يختار لكم</span></span><span class="pb-go">←</span></button>
    ${tab === "lo" || tab === "all" ? `<button class="h-local" id="local"><span class="hl-ic">${ICONS.local}</span><span><b>بجوال واحد</b><span class="hint">كل الألعاب على جوال واحد يتمرر بينكم</span></span><span class="pb-go">←</span></button>` : ""}
    ${promoBlock()}
  </section>`;
  on("hProf", "click", () => go("profile"));
  on("instGo", "click", doInstall);
  on("pushGo", "click", enablePush);
  on("pushHide", "click", () => { store.set("pushHide", Date.now()); render(false); });
  on("pubBtn", "click", () => go("pub"));
  on("rankBtn", "click", () => go("rank"));
  on("tkBtn", "click", () => openTasks());
  on("yearBtn", "click", openYear);
  on("asiaGo", "click", () => roomCode ? go("room") : createRoom("imp", ASIA_CAT));
  on("asiaHide", "click", () => { store.set(ASIA_HIDE, 1); render(false); });
  on("sahraGo", "click", () => roomCode ? go("room") : createRoom("imp"));
  on("invBtn", "click", openInvite);
  on("wakeBtn", "click", openInvite);
  on("dailyBtn", "click", () => go("daily"));
  on("instHide", "click", () => { store.set("instHide", Date.now()); render(false); });
  on("create", "click", () => roomCode ? go("room") : createRoom());
  onAll("[data-game-card]", b => gameSheet(b.dataset.gameCard));
  onAll("[data-gtab]", b => { ui.gTab = b.dataset.gtab; render(false); });
  on("joinBtn", "click", () => { ui.showJoin = !ui.showJoin; const f = document.getElementById("joinF"); f.hidden = !ui.showJoin; if (ui.showJoin) document.getElementById("code").focus(); });
  codeInput(document.getElementById("code"));
  on("joinF", "submit", e => { e.preventDefault(); joinRoom(document.getElementById("code").value); });
  onAll("[data-pf]", b => showProfile(b.dataset.pf));
  onAll("[data-jn]", b => joinRoom(b.dataset.jn));
  on("local", "click", () => go("local"));
  on("pickBtn", "click", () => openPick());
};

// «محتارين وش تلعبون؟»: كم عددكم، وروق يختار لعبة تناسبكم (عشوائي، وما يعيد آخر وحدة طلعت)
const PICK_N = [[2, "٢"], [3, "٣"], [4, "٤"], [6, "٥-٨"], [9, "+٨"]];
function openPick(n = store.get("pickN", 0), last = "") {
  const fit = n ? CATALOG.filter(g => g.min <= n && n <= gMax(g.id)) : [];
  const pool = fit.length > 1 ? fit.filter(g => g.id !== last) : fit;
  const g = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
  const el = sheet(`<div class="streak-s pick-s"><h3>🎲 وش نلعب؟</h3>
    <p class="hint">كم عددكم؟</p>
    <div class="chips pick-n">${PICK_N.map(([v, t]) => `<button class="chip" data-pn="${v}" aria-pressed="${v === n}">${t}</button>`).join("")}</div>
    ${g ? `<div class="pick-r" aria-live="polite"><span class="pick-ic">${ICONS[g.icon]}</span><b id="pickT">${g.title}</b><span class="hint">${esc(g.desc.split(/[.،]/)[0])}</span><span class="hint">👥 ${ar(g.min)}-${ar(gMax(g.id))}${!g.online ? " · 📱 بجوال واحد" : ""}</span></div>
    <button class="btn" id="pickGo">يلا نلعبها</button><button class="btn ghost" id="pickRe">غيرها 🎲 (${ar(fit.length)} تناسبكم)</button>` : `<p class="hint">اختاروا عددكم ونختار لكم لعبة 👆</p>`}</div>`);
  el.querySelectorAll("[data-pn]").forEach(b => b.addEventListener("click", () => { const v = +b.dataset.pn; store.set("pickN", v); openPick(v); }));
  el.querySelector("#pickRe")?.addEventListener("click", () => openPick(n, g.id));
  el.querySelector("#pickGo")?.addEventListener("click", () => { el.remove(); gameSheet(g.id); });
  // لفّة قصيرة على أسماء الألعاب قبل ما تثبت على اللي طلعت
  const t = el.querySelector("#pickT");
  if (t && fit.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const box = t.parentElement; box.classList.add("spin"); let i = 0;
    const iv = setInterval(() => { if (!el.isConnected) return clearInterval(iv); t.textContent = fit[i++ % fit.length].title;
      if (i >= 9) { clearInterval(iv); t.textContent = g.title; box.classList.remove("spin"); } }, 70);
  }
}

// بطاقة بروفايل لاعب ثاني
function gameSheet(id) {
  const g = CATALOG.find(c => c.id === id); if (!g) return;
  document.getElementById("gSheet")?.remove();
  const el = document.createElement("div");
  el.id = "gSheet"; el.className = "sheet-bg"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", g.title);
  const canPub = !!me?.username && !me.guest && !roomCode && PUB_GAMES.includes(id);
  const canBot = !!me?.username && !me.guest && !roomCode && !!SOLO[id];
  el.innerHTML = `<div class="sheet">
    <span class="gs-ic">${ICONS[g.icon]}</span>
    <b class="pf-name">${g.title}</b>
    <p class="pf-bio">${g.desc}</p>
    ${g.online ? `<button class="btn" id="gsOn">العب أونلاين مع أصحابك</button>` : ""}
    ${canPub ? `<button class="btn ghost gs-pub" id="gsPub"><span>🌍 العب مع ناس جدد</span><small id="gsPubS">نشوف مين ينتظر…</small></button>` : ""}
    ${canBot ? `<button class="btn ghost gs-pub" id="gsBot"><span>🤖 العب لحالك ضد البوتات</span><small>${SOLO[id][1]}</small></button>` : ""}
    ${g.local ? `<button class="btn ${g.online ? "ghost" : ""}" id="gsLo">العب بجوال واحد</button>` : ""}
    <button class="btn ghost" id="gsX">إغلاق</button></div>`;
  document.body.appendChild(el);
  const close = () => el.remove();
  el.addEventListener("click", e => { if (e.target === el) close(); });
  el.querySelector("#gsX").addEventListener("click", close);
  el.querySelector("#gsOn")?.addEventListener("click", () => {
    close();
    if (!me?.username) { toast("سجّل دخول عشان تلعب أونلاين"); go("auth"); return; }
    if (roomCode) { if (isHost() && room?.phase === "lobby") setRoom({ game: id }); go("room"); return; }
    createRoom(id);
  });
  // «العب مع ناس جدد»: يدخلك غرفة عامة تنتظر في نفس اللعبة، ولو ما فيه يسوي لك غرفة عامة
  if (canPub) {
    const line = t => { const s = el.querySelector("#gsPubS"); if (s) s.innerHTML = t; }, none = "سوّ غرفة عامة والناس يدخلون عندك";
    pubFind(id).then(R => line(!R.length ? none : `<i class="pub-dot"></i>${pubOneLeft(R[0]) ? "ناقصهم واحد! 🔥" : R.length === 1 ? "فيه غرفة تنتظرك الحين" : R.length === 2 ? "غرفتين تنتظرك الحين" : `${ar(R.length)} ${R.length < 11 ? "غرف" : "غرفة"} تنتظرك الحين`}`)).catch(() => line(none));
    el.querySelector("#gsPub").addEventListener("click", async e => {
      const b = e.currentTarget; if (b.disabled) return; b.disabled = true; line("لحظة…");
      let R = []; try { R = await pubFind(id); } catch (err) { console.error(err); }
      if (!el.isConnected) return; // سكّر البطاقة وهو ينتظر
      close();
      if (roomCode) return go("room");
      if (R[0]) return joinRoom(R[0].code, { noWait: true });
      ui.makePublic = true; await createRoom(id);
      if (roomCode) toast("غرفتك صارت عامة 🌍 أي أحد يفتح «غرف عامة» يشوفها");
    });
  }
  el.querySelector("#gsBot")?.addEventListener("click", () => { close(); startSolo(id); });
  el.querySelector("#gsLo")?.addEventListener("click", () => { close(); L.mostPrompt = null; L.fivePrompt = null; L.letter = null; go(g.local); });
}

function showProfile(uid) {
  if (uid === me?.uid) { if (!me.guest) go("profile"); return; }
  if (me?.guest) { toast("سجّل حساب عشان تشوف البروفايلات وتضيف ربعك"); return; }
  if (room?.players?.[uid]?.g) { toast("هذا ضيف، دخل بدون حساب 👤"); return; }
  const p = prof(uid); if (!p) { toast("لحظة…"); return; }
  document.getElementById("pfModal")?.remove();
  const el = document.createElement("div");
  el.id = "pfModal"; el.className = "sheet-bg"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "بروفايل " + p.username);
  const f = friends.get(uid);
  const sent = reqOut.some(r => r.to === uid), got = reqIn.some(r => r.from === uid);
  const col = avColor(p.username);
  let acts = "";
  if (f) {
    if (playingOf(f) && playingOf(f).c !== roomCode) acts += playingOf(f).s === "p" ? `<button class="btn ghost" disabled>⏳ يلعبون الحين، تقدر تدخل بعد الجولة</button>` : `<button class="btn good" id="pfJoin">🎮 ادخل معه</button>`;
    acts += `<button class="btn${playingOf(f) && playingOf(f).c !== roomCode ? " ghost" : ""}" id="pfMsg">💬 رسالة</button>`;
    if (roomCode && !room?.players?.[uid]) acts += `<button class="btn ghost" id="pfInv">اعزمه لغرفتك</button>`;
  } else if (got) acts += `<button class="btn good" id="pfAcc">اقبل طلب الصداقة</button>`;
  else if (sent) acts += `<button class="btn ghost" disabled>انرسل طلب الصداقة ✓</button>`;
  else acts += `<button class="btn" id="pfAdd">+ أضف صديق</button>`;
  if (roomCode && isHost() && room?.players?.[uid]) acts += `<button class="btn danger" id="pfKick">اطرده من الغرفة</button>`;
  const modRow = `<div class="row pf-mod"><button class="btn small ghost" id="pfRep">🚩 بلّغ</button><button class="btn small ghost" id="pfBlk">${isBlocked(uid) ? "فك الحظر" : "🚫 احظر"}</button></div>`;
  const th = themeOf(p), ban = bannerOf(p);
  el.innerHTML = `<div class="pcard${thC(th)}">
    ${ban ? `<div class="pcard-cover ban" aria-hidden="true"><img src="${ban}" alt=""></div>` : th ? `<div class="pcard-cover thc" aria-hidden="true"></div>` : `<div class="pcard-cover" style="--c:${col}" aria-hidden="true"><span class="pc-sadu"></span></div>`}
    <div class="pcard-av">${avF(p, 92)}</div>
    <div class="pcard-body">
      <b class="pf-name${nsC(p)}" dir="ltr">${at(p.username)}</b>
      ${f ? `<span class="chip-st ${isOnline(f) ? "on" : ""}">${isOnline(f) ? "أونلاين الحين" : "مو أونلاين"}</span>` : ""}
      <div class="row tags">${lvlTag(p)}${vipTag(p)}${streakOf(uid)?.n >= 1 ? `<span class="tag stk">🔥 ${ar(streakOf(uid).n)} ${streakOf(uid).n > 2 && streakOf(uid).n < 11 ? "أيام" : "يوم"} ستريك${streakOf(uid).risk ? " ⏳" : ""}</span>` : ""}</div>
      ${p.bio ? `<p class="pcard-bio">${esc(p.bio)}</p>` : ""}
      ${f ? playCard(f) : ""}
      ${favCard(p)}
      ${(() => { const g = achGot(p.stats, p.xp, p.username); if (!g.length) return ""; const top = [...g].sort((q, r) => TIER_RANK[r.tier] - TIER_RANK[q.tier]).slice(0, 3);
        return `<div class="ach-mini" aria-label="الإنجازات">${top.map(x => medal(x)).join("")}<span class="ach-n">${ar(g.length)} ${g.length > 2 && g.length < 11 ? "إنجازات" : "إنجاز"}</span></div>`; })()}
      <div class="pcard-acts">${acts}</div>
      ${modRow}
      <button class="btn ghost" id="pfClose">إغلاق</button>
    </div>${fxOf(th)}</div>`;
  document.body.appendChild(el);
  const close = () => el.remove();
  el.addEventListener("click", e => { if (e.target === el) close(); });
  el.querySelector("#pfClose").addEventListener("click", close);
  el.querySelector("#pfInv")?.addEventListener("click", () => { sendInvite(uid); close(); });
  el.querySelector("#pfMsg")?.addEventListener("click", () => { close(); openDm(uid); });
  el.querySelector("#pfJoin")?.addEventListener("click", () => { close(); joinRoom(playingOf(f).c); });
  const tick = setInterval(() => { if (!el.isConnected) return clearInterval(tick); el.querySelectorAll("[data-since]").forEach(x => x.textContent = "🎮 " + since(+x.dataset.since)); }, 1000);
  el.querySelector("#pfAcc")?.addEventListener("click", () => { acceptRequest(uid); close(); });
  el.querySelector("#pfAdd")?.addEventListener("click", () => { sendRequest(p.username); close(); });
  el.querySelector("#pfKick")?.addEventListener("click", e => { if (!confirmTap(e.currentTarget, "متأكد؟ ما يقدر يرجع للغرفة")) return; kickPlayer(uid); close(); });
  el.querySelector("#pfRep")?.addEventListener("click", () => { close(); openReport(uid, p.username); });
  el.querySelector("#pfBlk")?.addEventListener("click", () => { toggleBlock(uid, p.username); close(); });
  el.querySelector("#pfClose").focus({ preventScroll: true });
}

// البنر: نقصّه ٦٠٠×٢٤٠ ونضغطه عشان يبقى خفيف ومجاني
async function shrinkProfileBanner(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = url; });
    const W = 600, H = 240, c = document.createElement("canvas"); c.width = W; c.height = H;
    const r = Math.max(W / img.naturalWidth, H / img.naturalHeight), w = img.naturalWidth * r, h = img.naturalHeight * r;
    c.getContext("2d").drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
    let q = .78, out = c.toDataURL("image/jpeg", q);
    while (out.length > 60000 && q > .3) { q -= .08; out = c.toDataURL("image/jpeg", q); }
    if (out.length > 79000) throw new Error("big");
    return out;
  } finally { URL.revokeObjectURL(url); }
}
// قصّ البنر: اسحب الصورة وكبّرها واختر الجزء اللي يطلع (مثل ديسكورد)
async function openBannerCrop(file) {
  const url = URL.createObjectURL(file);
  let img;
  try { img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = url; }); }
  catch (e) { URL.revokeObjectURL(url); return toast("ما قدرنا نفتح الصورة، جرّب صورة ثانية"); }
  const el = sheet(`<div class="bcrop"><b class="pf-name">عدّل البنر</b><span class="hint">اسحب الصورة بإصبعك، وكبّرها من الشريط</span>
    <div class="bc-frame" id="bcF"><img id="bcI" src="${url}" alt="" draggable="false"><span class="bc-av" aria-hidden="true"></span></div>
    <label class="bc-zoom"><span aria-hidden="true">➖</span><input type="range" id="bcZ" min="1" max="3" step="0.01" value="1" aria-label="التكبير"><span aria-hidden="true">➕</span></label>
    <div class="row"><button class="btn" id="bcSave">احفظ البنر</button><button class="btn ghost" data-close>إلغاء</button></div></div>`);
  const F = el.querySelector("#bcF"), I = el.querySelector("#bcI"), Z = el.querySelector("#bcZ");
  const iw = img.naturalWidth, ih = img.naturalHeight;
  let z = 1, ox = 0, oy = 0, W = 0, H = 0;
  const base = () => Math.max(W / iw, H / ih);
  const clamp = () => { const w = iw * base() * z, h = ih * base() * z; ox = Math.min(0, Math.max(W - w, ox)); oy = Math.min(0, Math.max(H - h, oy)); };
  const draw = () => { clamp(); const sc = base() * z; I.style.width = iw * sc + "px"; I.style.height = ih * sc + "px"; I.style.transform = `translate(${ox}px,${oy}px)`; };
  const measure = () => { const r = F.getBoundingClientRect(), pw = W; W = r.width; H = r.height;
    if (!pw) { const sc = base(); ox = (W - iw * sc) / 2; oy = (H - ih * sc) / 2; } draw(); };
  requestAnimationFrame(measure);
  let drag = null;
  F.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, ox, oy }; F.setPointerCapture(e.pointerId); });
  F.addEventListener("pointermove", e => { if (!drag) return; ox = drag.ox + e.clientX - drag.x; oy = drag.oy + e.clientY - drag.y; draw(); });
  const end = () => drag = null; F.addEventListener("pointerup", end); F.addEventListener("pointercancel", end);
  Z.addEventListener("input", () => { const cx = W / 2, cy = H / 2, nz = +Z.value; ox = cx - (cx - ox) * nz / z; oy = cy - (cy - oy) * nz / z; z = nz; draw(); });
  const obs = new MutationObserver(() => { if (!el.isConnected) { URL.revokeObjectURL(url); obs.disconnect(); } }); obs.observe(document.body, { childList: true });
  el.querySelector("#bcSave").addEventListener("click", async e => {
    const btn = e.currentTarget; btn.disabled = true; btn.textContent = "نرفع البنر…";
    try {
      const CW = 680, CH = 240, k = CW / W, sc = base() * z, c = document.createElement("canvas"); c.width = CW; c.height = CH;
      c.getContext("2d").drawImage(img, ox * k, oy * k, iw * sc * k, ih * sc * k);
      let q = .8, out = c.toDataURL("image/jpeg", q);
      while (out.length > 60000 && q > .3) { q -= .08; out = c.toDataURL("image/jpeg", q); }
      if (out.length > 79000) throw new Error("big");
      await updateDoc(doc(db, "users", me.uid), { banner: out });
      me.banner = out; el.remove(); toast("تغيّر البنر 👌"); render(true);
    } catch (err) { console.error(err); btn.disabled = false; btn.textContent = "احفظ البنر"; toast("ما قدرنا نرفع الصورة، جرّب صورة ثانية"); }
  });
}
// نصغّر الصورة لمربع ١٦٠ بكسل، عشان تنحفظ مجانًا داخل قاعدة البيانات
async function shrinkPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = url; });
    const S = 160, c = document.createElement("canvas"); c.width = c.height = S;
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    c.getContext("2d").drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, S, S);
    let q = .82, out = c.toDataURL("image/jpeg", q);
    while (out.length > 60000 && q > .4) { q -= .12; out = c.toDataURL("image/jpeg", q); }
    return out;
  } finally { URL.revokeObjectURL(url); }
}

VIEWS.profile = () => {
  const draft = ui.bioDraft ?? me.bio ?? "";
  V.innerHTML = `<section>
    <div class="pf-head pfx${thC(themeOf(prof(me.uid)))}">${fxOf(themeOf(prof(me.uid)))}
      <div class="pf-ban ${bannerOf(me) ? "on" : ""}">${bannerOf(me) ? `<img src="${bannerOf(me)}" alt="">` : `<span>🖼️ حط بنر لبروفايلك</span>`}
        <label class="pf-ban-btn" for="bannerIn">${bannerOf(me) ? "غيّر البنر" : "أضف بنر"}</label><input type="file" id="bannerIn" accept="image/*" hidden></div>
      <div class="pf-av">${avF(prof(me.uid), 96)}
        <label class="pf-cam" for="photoIn" aria-label="غيّر الصورة">📷</label>
        <input type="file" id="photoIn" accept="image/*" hidden>
      </div>
      <b class="pf-name${nsC(prof(me.uid))}" dir="ltr">${at(me.username)}</b>
      ${STAFF(me.username) ? `<div class="lvlbox max"><div class="row-h"><b>👑 المستوى ${ar(MAXL)}</b><span class="hint">${[OWNER, OWNER_OLD].includes(me.username.toLowerCase()) ? "صاحب اللعبة" : "الحساب الرسمي"}</span></div><div class="lvlbar"><i style="width:100%"></i></div><span class="hint">كل الأشكال والإنجازات مفتوحة لك.</span></div>` : (() => { const L = lvlOf(me.xp), a0 = lvlXp(L), a1 = lvlXp(L + 1), pc = Math.round(((me.xp || 0) - a0) / (a1 - a0) * 100);
        return `<div class="lvlbox"><div class="row-h"><b>⭐ المستوى ${ar(L)}</b><span class="hint">${ar((me.xp || 0) - a0)} / ${ar(a1 - a0)} خبرة</span></div><div class="lvlbar"><i style="width:${pc}%"></i></div><span class="hint">العب جولات واكسب خبرة. الفوز يعطيك أكثر.</span></div>`; })()}
      <div class="row pf-acts">
        <label class="btn small ghost" for="photoIn">${me.photo ? "غيّر الصورة" : "أضف صورة"}</label>
        ${me.photo ? `<button class="btn small ghost" id="rmPhoto">شيل الصورة</button>` : ""}
        ${bannerOf(me) ? `<button class="btn small ghost" id="rmBanner">شيل البنر</button>` : ""}
      </div>
    </div>

    <div class="field"><label class="label" for="bio">نبذة عنك (اختياري)</label>
      <textarea class="txt" id="bio" rows="3" maxlength="120" placeholder="مثال: ملك الدخيل 🕵️ ما أحد يكشفني">${esc(draft)}</textarea>
      <div class="row-h"><span class="hint" id="bioCount">${ar(draft.length)} / ١٢٠</span>
      <button class="btn small" id="saveBio" ${draft === (me.bio || "") ? "disabled" : ""}>احفظ</button></div>
    </div>

    ${IN_APP && !NPUSH() ? "" : `
    <div class="field"><span class="label">🔔 الإشعارات</span>
      <div class="li"><span class="nm">${{ granted: "مفعّلة ✓", denied: "مقفلة من إعدادات الجوال", ios: "تحتاج تضيف روق للشاشة الرئيسية", app: "قريب في التطبيق ✨", no: "جهازك ما يدعمها" }[pushState()] || "مو مفعّلة"}</span>
      ${pushState() === "granted" ? `<button class="btn small ghost" id="pushRe">حدّث</button>` : ["default", "ios"].includes(pushState()) ? `<button class="btn small" id="pushOn">فعّل</button>` : ""}</div>
      <p class="hint">توصلك العزايم وطلبات الصداقة والرسائل حتى لو روق مقفل.</p></div>
    `}

    <div class="field"><span class="label">🎖️ إنجازاتك (${ar(achGot(me.stats, me.xp, me.username).length)} من ${ar(ACH.length)})</span>
      <div class="achs">${ACH.map(x => { const ok = STAFF(me.username) || x.ok(me.stats || {}, me.xp || 0); return `<div class="ach ${ok ? "on" : ""}">${medal(x, ok)}<b>${x.t}</b><span>${x.d}</span></div>`; }).join("")}</div></div>

    <div class="field"><span class="label">🎨 أشكالك</span>
      <span class="hint">شكل الطاولة</span>
      <div class="looks">${Object.entries(TABLES).map(([k, t]) => { const open = lookOpen(t), sel = myLook().t === k;
        return `<button class="look ${sel ? "sel" : ""} ${t.shop ? "excl" : ""}" data-lt="${k}" ${open ? "" : "aria-disabled=\"true\""} aria-pressed="${sel}"><span class="look-pv">${tableSVG(k)}</span><b>${t.name}</b><span class="hint">${open ? (sel ? "مختار ✓" : "متاح") : t.shop ? SHOP_TAG : "🔒 مستوى " + ar(t.lvl)}</span></button>`; }).join("")}</div>
      <span class="hint">ظهر الورق</span>
      <div class="looks">${Object.entries(BACKS).map(([k, t]) => { const open = lookOpen(t), sel = myLook().b === k;
        return `<button class="look back ${sel ? "sel" : ""} ${t.shop ? "excl" : ""}" data-lb="${k}" ${open ? "" : "aria-disabled=\"true\""} aria-pressed="${sel}"><span class="look-pv">${cardSVG(null, k)}</span><b>${t.name}</b><span class="hint">${open ? (sel ? "مختار ✓" : "متاح") : t.shop ? SHOP_TAG : "🔒 مستوى " + ar(t.lvl)}</span></button>`; }).join("")}</div>
      <span class="hint">إطار الصورة</span>
      <div class="looks">${[["", "بدون"], ...Object.entries(FRAMES)].map(([k, n]) => { const open = !k || owns(prof(me.uid), k), sel = (frameOf(prof(me.uid)) || "") === k;
        return `<button class="look frm ${sel ? "sel" : ""} ${k ? "excl" : ""}" data-lf="${k}" ${open ? "" : "aria-disabled=\"true\""} aria-pressed="${sel}"><span class="look-pv">${k ? frWrap(k, avatar(me.username, me.photo, FXF[k] ? 48 : 56), FXF[k] ? 48 : 56) : avatar(me.username, me.photo, 56)}</span><b>${n}</b><span class="hint">${open ? (sel ? "مختار ✓" : "متاح") : SHOP_TAG}</span></button>`; }).join("")}</div>
      ${IN_APP && !IAP_ON ? "" : `<button class="btn ghost" id="toShop">🛍️ متجر روق</button>`}</div>
    <div class="field">${ywOn() && yearStats() ? `<button class="btn" id="yearPf">🎉 سنتي في روق ${ar(YW)}</button>` : ""}<button class="btn wrapbtn" id="wrapBtn">📊 ملخصي لشهر ${monName(monKey())}</button>${me.monPrev?.r ? `<button class="btn ghost" id="wrapPrev">ملخص شهر ${monName(me.monPrev.m)}</button>` : ""}</div>

    <div class="field"><span class="label">✨ زينة بروفايلك</span>
      <span class="hint">ستايل الاسم (يطلع في بروفايلك وفي الغرف)</span>
      <div class="nss">${[["", "كلاسيك"], ...Object.entries(NSTYLES).map(([k, n]) => [k, n.name])].map(([k, n]) => { const open = !k || nsOpen(k, prof(me.uid)), sel = nsOf(prof(me.uid)) === k, ns = NSTYLES[k];
        return `<button class="nsb ${sel ? "sel" : ""}" data-ns="${k}" ${open ? "" : "aria-disabled=\"true\""} aria-pressed="${sel}"><b class="${k ? "ns ns-" + k : ""}" dir="ltr">${esc(me.username)}</b><span class="hint">${open ? (sel ? "مختار ✓" : n) : ns.shop ? "👑 VIP" : "🔒 مستوى " + ar(ns.lvl)}</span></button>`; }).join("")}</div>
      ${DECO_ON ? `      <span class="hint">ثيم البروفايل (يلوّن بروفايلك كامل مع تأثير متحرك، يشوفه كل من يفتح بروفايلك)</span>
      <div class="ths">\${[["", null], ...Object.entries(DECO)].map(([k, d]) => { const open = !k || owns(prof(me.uid), "th_" + k), sel = themeOf(prof(me.uid)) === k;
        return \`<button class="thb \${sel ? "sel" : ""}" data-th="\${k}" \${open ? "" : "aria-disabled=\"true\""} aria-pressed="\${sel}"><span class="thb-pv\${thC(k)}"><span class="thb-av">\${avatar(me.username, me.photo, 30)}</span><i></i><i></i></span><b>\${k ? d.name : "بدون"}</b><span class="hint">\${open ? (sel ? "مختار ✓" : k ? "✨ " + d.fxName : "متاح") : SHOP_TAG}</span></button>\`; }).join("")}</div>
      <span class="hint">لوحة الاسم (تطلع خلف اسمك في قائمة اللاعبين)</span>
      <div class="nps">\${[["", null], ...Object.entries(DECO)].map(([k, d]) => { const open = !k || owns(prof(me.uid), "np_" + k), sel = plateOf(prof(me.uid)) === k;
        return \`<button class="npb li \${k ? "np" : ""} \${sel ? "sel" : ""}" data-np="\${k}" \${open ? "" : "aria-disabled=\"true\""} aria-pressed="\${sel}">\${k ? \`<span class="np-art">\${d.art(360, 60)}</span>\` : ""}\${avF(prof(me.uid), 32)}<span class="nm\${nsC(prof(me.uid))}" dir="ltr">@\${esc(me.username)}</span><span class="tag">\${open ? (sel ? "✓" : k ? d.name : "بدون") : "🛍️"}</span></button>\`; }).join("")}</div>
` : ""}
      <span class="hint">لوحة الاسم (تطلع خلف اسمك في قائمة اللاعبين)</span>
      <div class="nps">${[["", ""], ...Object.entries(PLATES)].map(([k, n]) => { const P = prof(me.uid), open = !k || owns(P, k), sel = (plOf(P) || "") === k;
        return `<button class="npb li ${k ? "np" : ""} ${sel ? "sel" : ""}" data-pl="${k}" ${open ? "" : "aria-disabled=\"true\""} aria-pressed="${sel}">${k ? `<span class="np-art np-img"><img src="img/pl/${k}.webp" alt=""></span>` : ""}${avF(P, 32)}<span class="nm${nsC(P)}" dir="ltr">@${esc(me.username)}</span><span class="tag">${open ? (sel ? "✓" : k ? n : "بدون") : "🛍️"}</span></button>`; }).join("")}</div>
      <span class="hint">لعبتي المفضلة (تطلع في بروفايلك مع عدد جولاتك)</span>
      <div class="favs">${[["", "ولا وحدة"], ...Object.entries(GAMES)].map(([k, n]) => { const sel = favOf(prof(me.uid)) === k, c = CATALOG.find(x => x.id === k);
        return `<button class="favb ${sel ? "sel" : ""}" data-fav="${k}" aria-pressed="${sel}">${c ? `<span class="favb-ic">${ICONS[c.icon]}</span>` : ""}<b>${n}</b></button>`; }).join("")}</div>
    </div>

    <div class="field"><span class="label">يوزرك</span>
      <div class="li"><span class="nm" dir="ltr">@${esc(me.username)}</span><button class="btn small ghost" id="copy">انسخ</button>${isOwner() ? "" : `<button class="btn small ghost" id="rename">غيّر</button>`}</div>
      <p class="hint">أرسله لأصحابك عشان يضيفونك.</p></div>

    <div class="foot">${IN_APP ? `<a class="btn ${store.get("rateDone", false) ? "ghost" : ""}" id="rateApp" href="itms-apps://apps.apple.com/app/id6835195359?action=write-review">${store.get("rateDone", false) ? "شكرًا على تقييمك 💛" : `<svg class="apl" viewBox="0 0 384 512" aria-hidden="true"><path fill="currentColor" d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/></svg><span>قيّم روق في App Store</span><i class="stars">★★★★★</i>`}</a>` : `<a class="btn" href="https://apps.apple.com/app/id6835195359" target="_blank" rel="noopener"><svg class="apl" viewBox="0 0 384 512" aria-hidden="true"><path fill="currentColor" d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/></svg><span>حمّل روق من App Store</span></a>`}<button class="btn ghost" id="tour">شرح اللعبة</button><button class="btn ghost" id="switchAcc">🔄 بدّل الحساب</button><button class="btn ghost" id="out">تسجيل خروج</button>
      <div class="row legal"><a class="link" href="terms.html" target="_blank" rel="noopener">شروط الاستخدام</a><a class="link" href="privacy.html" target="_blank" rel="noopener">سياسة الخصوصية</a>${isOwner() ? "" : `<button class="link danger-link" id="delAcc">احذف حسابي</button>`}</div><p class="hint" style="font-size:11px;opacity:.6;margin-top:8px">الموقع محمي بـ reCAPTCHA، وتنطبق <a class="link" href="https://policies.google.com/privacy" target="_blank" rel="noopener">سياسة خصوصية</a> و<a class="link" href="https://policies.google.com/terms" target="_blank" rel="noopener">شروط</a> جوجل.</p></div></section>`;
  on("tour", "click", () => { ui.slide = 0; go("welcome"); });
  on("delAcc", "click", openDeleteAccount);
  const setLook = async (kind, k, list) => {
    if (!lookOpen(list[k])) { if (list[k].shop) { toast(SHOP_MSG); go("shop"); return; } return toast(`يفتح لك في المستوى ${ar(list[k].lvl)} ⭐`); }
    const look = { ...myLook(), [kind]: k };
    me.look = look; render(false);
    try { await updateDoc(doc(db, "users", me.uid), { look }); } catch (e) { console.error(e); }
  };
  onAll("[data-lt]", b => setLook("t", b.dataset.lt, TABLES));
  onAll("[data-lb]", b => setLook("b", b.dataset.lb, BACKS));
  const setDeco = async (kind, k) => { const look = { ...myLook(), [kind]: k }; me.look = look; render(false);
    try { await updateDoc(doc(db, "users", me.uid), { look }); } catch (e) { console.error(e); toast("ما انحفظ، جرّب مرة ثانية"); } };
  onAll("[data-ns]", b => { const k = b.dataset.ns;
    if (k && !nsOpen(k, prof(me.uid))) return NSTYLES[k].shop ? (toast("هذا للـ VIP 👑"), go("shop")) : toast(`يفتح لك في المستوى ${ar(NSTYLES[k].lvl)} ⭐`);
    setDeco("ns", k); });
  onAll("[data-th]", b => { const k = b.dataset.th; if (k && !owns(prof(me.uid), "th_" + k)) { toast(SHOP_MSG); return go("shop"); } setDeco("th", k); });
  onAll("[data-np]", b => { const k = b.dataset.np; if (k && !owns(prof(me.uid), "np_" + k)) { toast(SHOP_MSG); return go("shop"); } setDeco("np", k); });
  onAll("[data-fav]", b => setDeco("fav", b.dataset.fav));
  onAll("[data-pl]", b => { const k = b.dataset.pl; if (k && !owns(prof(me.uid), k)) { toast(SHOP_MSG); return go("shop"); } setDeco("np", k); });
  onAll("[data-lf]", async b => {
    const k = b.dataset.lf;
    if (k && !owns(prof(me.uid), k)) { toast(SHOP_MSG); go("shop"); return; }
    const old = me.frame; me.frame = k; render(false);
    try { await updateDoc(doc(db, "users", me.uid), { frame: k }); toast(k ? "تم، الإطار صار عليك ✨" : "شلنا الإطار"); }
    catch (e) { console.error(e); me.frame = old; render(false); toast("ما انحفظ الإطار، جرّب مرة ثانية"); }
  });
  on("toShop", "click", () => go("shop"));
  on("wrapBtn", "click", () => openWrap(false));
  on("yearPf", "click", openYear);
  on("wrapPrev", "click", () => openWrap(true));
  on("switchAcc", "click", openSwitcher);
  on("pushOn", "click", enablePush);
  on("pushRe", "click", async () => { toast(await pushSaveToken() ? "تمام، الإشعارات شغالة 🔔" : "ما زبط، جرّب مرة ثانية"); });
  const bio = document.getElementById("bio"), save = document.getElementById("saveBio");
  bio.addEventListener("input", () => {
    ui.bioDraft = bio.value;
    document.getElementById("bioCount").textContent = ar(bio.value.length) + " / ١٢٠";
    save.disabled = bio.value.trim() === (me.bio || "");
  });
  save.addEventListener("click", async () => {
    const v = bio.value.trim().slice(0, 120);
    if (botBad(v)) { botWarn(v); return; }
    save.disabled = true; save.textContent = "لحظة…";
    try { await updateDoc(doc(db, "users", me.uid), { bio: v }); me.bio = v; ui.bioDraft = null; toast("انحفظت النبذة"); render(true); }
    catch (e) { console.error(e); save.disabled = false; save.textContent = "احفظ"; toast("ما قدرنا نحفظ النبذة"); }
  });
  on("photoIn", "change", async e => {
    const file = e.target.files?.[0]; if (!file) return;
    if (!file.type.startsWith("image/")) return toast("اختر صورة");
    toast("نرفع الصورة…");
    try {
      const data = await shrinkPhoto(file);
      await updateDoc(doc(db, "users", me.uid), { photo: data });
      me.photo = data; toast("تغيّرت الصورة 👌"); render(true);
    } catch (err) { console.error(err); toast("ما قدرنا نرفع الصورة، جرّب صورة ثانية"); }
  });
  on("bannerIn", "change", e => {
    const file = e.target.files?.[0]; e.target.value = ""; if (!file) return;
    if (!file.type.startsWith("image/")) return toast("اختر صورة");
    openBannerCrop(file);
  });
  on("rmBanner", "click", async e => {
    if (!confirmTap(e.currentTarget, "متأكد؟")) return;
    try { await updateDoc(doc(db, "users", me.uid), { banner: "" }); me.banner = ""; render(true); } catch (err) { console.error(err); }
  });
  on("rmPhoto", "click", async e => {
    if (!confirmTap(e.currentTarget, "متأكد؟")) return;
    try { await updateDoc(doc(db, "users", me.uid), { photo: "" }); me.photo = ""; render(true); } catch (err) { console.error(err); }
  });
  on("copy", "click", () => copyText("@" + me.username, "انسخ اليوزر"));
  on("rename", "click", () => go("rename"));
  on("out", "click", async e => { if (!confirmTap(e.currentTarget)) return; await leaveRoom(true); signOut(accAuth(me.uid)).catch(() => {}); signOut(auth); });
  try { pfLayout(); } catch (e) { console.error(e); }
};
function pfLayout() {
  const S = V.querySelector("section"); if (!S?.querySelector(".pf-head")) return;
  const F = [...S.querySelectorAll(":scope > .field")], lab = f => f.querySelector(".label")?.textContent.trim() || "";
  const fLooks = F.find(f => lab(f).includes("أشكالك")), fDeco = F.find(f => lab(f).includes("زينة")), fAch = F.find(f => lab(f).includes("إنجازات")),
    fWrap = F.find(f => f.querySelector("#wrapBtn")), fUser = F.find(f => lab(f) === "يوزرك"), fBio = F.find(f => lab(f).includes("نبذة")), fPush = F.find(f => lab(f).includes("الإشعارات"));
  if (!fLooks || !fDeco) return;
  const favs = fDeco.querySelector(":scope > .favs"), favH = favs?.previousElementSibling?.classList.contains("hint") ? favs.previousElementSibling : null;
  const L = fLooks.querySelectorAll(":scope > .looks"), take = el => el ? [el.previousElementSibling?.classList.contains("hint") ? el.previousElementSibling : null, el].filter(Boolean) : [];
  const P = { frame: take(L[2]).slice(-1), plate: [...take(fDeco.querySelector(":scope > .nps")), ...take(fDeco.querySelector(":scope > .nss"))], table: take(L[0]).slice(-1), cards: take(L[1]).slice(-1) };
  const shop = fLooks.querySelector("#toShop");
  const subs = { ach: [fAch], wrap: [fWrap], acct: [fUser, fPush, fDeco] }, TT = { frame: "الإطار", plate: "لوحة الاسم", table: "الطاولة", cards: "الورق" };
  const achN = (lab(fAch).match(/\(([^)]*)\)/) || [])[1] || "";
  const w = document.createElement("div"); w.className = "pfx-wrap";
  w.innerHTML = `<div class="pfx-tabs" role="tablist">${Object.entries(TT).map(([k, t]) => `<button role="tab" data-pt="${k}">${t}</button>`).join("")}</div><div class="pfx-panel"></div>
    <div class="pfx-list"><button class="pfx-row" data-ps="ach"><i>🎖️</i><span>إنجازاتي</span><small>${esc(achN)}</small><b>‹</b></button><button class="pfx-row" data-ps="wrap"><i>📊</i><span>ملخصي</span><small>${monName(monKey())}</small><b>‹</b></button><button class="pfx-row" data-ps="acct"><i>⚙️</i><span>حسابي</span><small>اليوزر · الإشعارات · الزينة</small><b>‹</b></button></div>`;
  if (shop) { shop.classList.add("pfx-shop"); w.appendChild(shop); }
  const back = document.createElement("button"); back.className = "btn ghost small pfx-back"; back.textContent = "‹ رجوع";
  const top = [];
  if (fBio) { fBio.classList.add("pfx-bio"); top.push(fBio); }
  if (favs) { const fv = document.createElement("div"); fv.className = "pfx-fav"; fv.innerHTML = `<b>🎮 لعبتي المفضلة</b>`; if (favH) { favH.classList.add("pfx-favh"); fv.appendChild(favH); } fv.appendChild(favs); top.push(fv); }
  S.querySelector(".pf-head").after(...top, w, back);
  const pn = w.querySelector(".pfx-panel");
  const tab = t => { ui.pfTab = t; pn.replaceChildren(...P[t]); w.querySelectorAll("[data-pt]").forEach(b => b.setAttribute("aria-selected", b.dataset.pt === t)); };
  const sub = s => { ui.pfSub = s; w.hidden = !!s; back.hidden = !s; top.forEach(x => x.hidden = !!s); F.forEach(f => { if (f !== fBio) f.hidden = !s || !subs[s].includes(f); }); if (s) window.scrollTo(0, 0); };
  w.querySelectorAll("[data-pt]").forEach(b => b.onclick = () => tab(b.dataset.pt));
  w.querySelectorAll("[data-ps]").forEach(b => b.onclick = () => sub(b.dataset.ps));
  back.onclick = () => sub(null);
  tab(P[ui.pfTab] ? ui.pfTab : "frame"); sub(subs[ui.pfSub] ? ui.pfSub : null);
}

/* ================= حذف الحساب ================= */
function openDeleteAccount() {
  const user = auth.currentUser; if (!user || !me?.username) return;
  const viaGoogle = user.providerData.some(p => p.providerId === "google.com");
  const viaPass = user.providerData.some(p => p.providerId === "password");
  const viaApple = !viaGoogle && user.providerData.some(p => p.providerId === "apple.com");
  document.getElementById("delSheet")?.remove();
  const el = document.createElement("div");
  el.id = "delSheet"; el.className = "sheet-bg"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "احذف حسابي");
  el.innerHTML = `<div class="sheet bot-sheet"><span class="bot-av" aria-hidden="true">🗑️</span><b class="pf-name">احذف حسابك نهائيًا؟</b>
    <p class="pf-bio">بينحذف يوزرك <b dir="ltr">@${esc(me.username)}</b> وصورتك ونبذتك وأصدقائك. وما تقدر ترجعه بعدين.</p>
    ${viaPass && !viaGoogle ? `<input class="txt" id="delPw" type="password" dir="ltr" autocomplete="current-password" placeholder="كلمة السر للتأكيد" aria-label="كلمة السر">` : ""}
    <input class="txt" id="delTxt" autocomplete="off" placeholder="اكتب: احذف" aria-label="اكتب احذف للتأكيد">
    <p class="hint" id="delMsg" role="status"></p>
    <button class="btn danger" id="delGo" disabled>احذف حسابي</button>
    <button class="btn ghost" id="delX">إلغاء</button></div>`;
  document.body.appendChild(el);
  const close = () => el.remove(), go2 = el.querySelector("#delGo"), msg = el.querySelector("#delMsg");
  el.addEventListener("click", e => { if (e.target === el) close(); });
  el.querySelector("#delX").addEventListener("click", close);
  el.querySelector("#delTxt").addEventListener("input", e => { go2.disabled = e.target.value.trim() !== "احذف"; });
  go2.addEventListener("click", async () => {
    go2.disabled = true; go2.textContent = "لحظة…"; msg.className = "hint";
    try {
      if (viaGoogle) await (NATIVE_LOGIN() ? reauthenticateWithCredential(user, await nativeCred("google")) : reauthenticateWithPopup(user, new GoogleAuthProvider()));
      else if (viaApple) await (NATIVE_LOGIN() ? reauthenticateWithCredential(user, await nativeCred("apple")) : reauthenticateWithPopup(user, appleProvider()));
      else if (viaPass) {
        const pw = el.querySelector("#delPw").value;
        if (!pw) throw { code: "need-pw" };
        await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, pw));
      }
      if (roomCode) await leaveRoom(true).catch(() => {});
      const refs = [];
      friends.forEach((_, u) => refs.push(doc(db, "friendships", pairId(me.uid, u))));
      [...reqIn, ...reqOut].forEach(r => { if (r.from && r.to) refs.push(doc(db, "friendRequests", r.from + "_" + r.to)); });
      for (let i = 0; i < refs.length; i += 400) { const b = writeBatch(db); refs.slice(i, i + 400).forEach(r => b.delete(r)); await b.commit().catch(e => console.error(e)); }
      const b = writeBatch(db);
      b.delete(doc(db, "usernames", me.username.toLowerCase()));
      b.delete(doc(db, "pushTokens", me.uid));
      b.delete(doc(db, "users", me.uid));
      await b.commit();
      ["welcomed:" + me.uid, "blocked", "instHide"].forEach(k => { try { localStorage.removeItem("jalsa:" + k); } catch (e) {} });
      offAll();
      signOut(accAuth(user.uid)).catch(() => {});
      store.set("accounts", accounts().filter(a => a.uid !== user.uid));
      await deleteUser(user);
      close(); toast("انحذف حسابك. الله يحييك أي وقت 👋");
    } catch (err) {
      console.error(err);
      go2.disabled = false; go2.textContent = "احذف حسابي"; msg.className = "hint msg-bad";
      msg.textContent = err.code === "need-pw" ? "اكتب كلمة السر أول."
        : err.code === "auth/wrong-password" || err.code === "auth/invalid-credential" ? "كلمة السر غلط."
        : err.code === "auth/popup-closed-by-user" || err.code === "auth/cancelled-popup-request" ? "لازم تأكد بحساب قوقل عشان نحذف."
        : err.code === "auth/requires-recent-login" ? "سجّل خروج وادخل مرة ثانية، بعدين احذف."
        : "ما قدرنا نحذف الحساب، جرّب مرة ثانية.";
    }
  });
}

VIEWS.friends = () => {
  const list = [...friends.entries()].sort((a, b) => (isOnline(b[1]) - isOnline(a[1])) || a[1].username.localeCompare(b[1].username)), pals = palList();
  V.innerHTML = `<section>
    <h2>أضف صديق</h2>
    <p class="lead">اكتب يوزر صديقك. ويوزرك <b dir="ltr">@${esc(me.username)}</b> <button class="link" id="copyMe">انسخ</button></p>
    <form class="addf" id="addF"><div class="uinput"><span>@</span><input id="addName" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="21" placeholder="يوزر صديقك" aria-label="يوزر صديقك"></div><button class="btn small">أضف</button></form>
    ${reqIn.length ? `<div class="field"><span class="label">طلبات صداقة</span><div class="list">${reqIn.map(r => `
      <div class="li">${avatar(r.fromName, prof(r.from)?.photo, 36)}<span class="nm" dir="ltr">${at(r.fromName)}</span>
      <button class="btn small good" data-acc="${esc(r.from)}">قبول</button>
      <button class="btn small ghost" data-dec="${esc(r.from)}">رفض</button></div>`).join("")}</div></div>` : ""}
    <div class="field"><span class="label">أصحابك (${ar(list.length)})</span>
    ${list.length ? `<div class="list">${list.map(([uid, f]) => `
      <div class="li"><button class="li-who" data-pf="${esc(uid)}"><span class="av-wrap">${avatar(f.username, f.photo, 40)}<i class="dot ${isOnline(f) ? "on" : ""}" title="${isOnline(f) ? "أونلاين" : "مو أونلاين"}"></i></span>
      <span class="who-t"><span class="who-n"><span class="nm" dir="ltr">${at(f.username)}</span>${streakTag(uid)}</span>${playingOf(f) ? `<span class="who-play">🎮 يلعب ${GAMES[playingOf(f).g]}</span>` : f.bio ? `<span class="who-bio">${esc(f.bio)}</span>` : ""}</span></button>
      ${playingOf(f) && playingOf(f).c !== roomCode ? `<button class="btn small good" data-jn="${esc(playingOf(f).c)}">ادخل معه</button>` : ""}
      <button class="btn small ghost" data-msg="${esc(uid)}" aria-label="رسالة">💬</button>
      ${roomCode && !room?.players?.[uid] ? `<button class="btn small" data-inv="${esc(uid)}">اعزمه</button>` : ""}
      ${playingOf(f) && playingOf(f).c !== roomCode ? "" : `<button class="btn small ghost" data-rm="${esc(uid)}">حذف</button>`}</div>`).join("")}</div>`
      : `<p class="hint">ما عندك أصدقاء للحين. اكتب يوزر صديقك فوق وأرسل له طلب.</p>`}</div>
    ${pals.length ? `<div class="field" id="palBox"><span class="label">لعبت معهم 🤝</span><div class="list">${pals.map(x => palRow(x, true)).join("")}</div></div>` : ""}
    ${reqOut.length ? `<div class="field"><span class="label">طلبات أرسلتها</span><div class="list">${reqOut.map(r => `
      <div class="li"><span class="nm" dir="ltr">${at(r.toName)}</span><span class="tag">ينتظر</span>
      <button class="btn small ghost" data-can="${esc(r.to)}">إلغاء</button></div>`).join("")}</div></div>` : ""}
  </section>`;
  on("copyMe", "click", () => copyText("@" + me.username, "انسخ اليوزر"));
  on("addF", "submit", e => { e.preventDefault(); sendRequest(document.getElementById("addName").value); });
  onAll("[data-acc]", b => acceptRequest(b.dataset.acc));
  onAll("[data-paladd]", b => palAdd(b));
  onAll("[data-palx]", b => { palHide(b.dataset.palx); refresh(); });
  onAll("[data-pf]", b => showProfile(b.dataset.pf));
  onAll("[data-msg]", b => openDm(b.dataset.msg));
  onAll("[data-jn]", b => joinRoom(b.dataset.jn));
  onAll("[data-dec]", b => deleteDoc(doc(db, "friendRequests", b.dataset.dec + "_" + me.uid)).catch(err));
  onAll("[data-can]", b => deleteDoc(doc(db, "friendRequests", me.uid + "_" + b.dataset.can)).catch(err));
  onAll("[data-inv]", b => { b.disabled = true; sendInvite(b.dataset.inv); });
  onAll("[data-rm]", b => {
    if (!confirmTap(b, "متأكد؟")) return;
    deleteDoc(doc(db, "friendships", pairId(me.uid, b.dataset.rm))).then(() => toast("انحذف")).catch(err);
  });
};

/* ---------- room views ---------- */
// منصة الفايزين (مثل Kahoot)
function podium(rows) {
  const k = roomCode + ":" + room.round + ":" + room.phase, anim = ui.podKey !== k; ui.podKey = k;
  const spot = (r, place) => r ? `<div class="pod p${place}">${place === 1 ? `<span class="pod-crown" aria-hidden="true">👑</span>` : ""}<span class="pod-av">${prof(r.u) ? avF(prof(r.u), place === 1 ? 64 : 52) : avatar(pname(r.u), "", place === 1 ? 64 : 52)}</span>
    <b dir="ltr">${esc(pname(r.u))}</b><span class="pod-pts">${ar(r.pts)}</span><i class="pod-bar"><span>${ar(place)}</span></i></div>` : `<div class="pod p${place} empty"></div>`;
  return `<div class="podium ${anim ? "anim" : ""}" aria-label="منصة الفايزين">${spot(rows[1], 2)}${spot(rows[0], 1)}${spot(rows[2], 3)}${anim ? `<span class="pod-conf" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 6) * .12}s;--c:${["#f2b134", "#ef6f6c", "#74d6b8", "#8f7bea"][i % 4]}"></i>`).join("")}</span>` : ""}</div>`;
}
function scoreBoard(ids) {
  const rows = ids.map(u => ({ u, pts: room.scores?.[u] || 0 })).sort((a, b) => b.pts - a.pts);
  const top = rows[0]?.pts || 0;
  return `${END_PHASES[room.phase] && rows.length >= 2 && top > 0 ? podium(rows) : ""}<div class="board">${rows.map((r, k) => `<div class="r ${r.pts > 0 && r.pts === top ? "top" : ""}">
    <span class="rank">${ar(k + 1)}</span><span class="nm" dir="ltr">${at(pname(r.u))}</span><span class="pts">${ar(r.pts)}</span></div>`).join("")}</div>`;
}
function tallyList(tally, ids) {
  const rows = ids.map(u => ({ u, n: tally[u] || 0 })).sort((a, b) => b.n - a.n);
  const max = Math.max(1, ...rows.map(r => r.n));
  return `<div class="tally">${rows.map(r => `<div class="t"><span dir="ltr" style="text-align:right">${at(pname(r.u))}</span><span class="n">${ar(r.n)}</span>
    <div class="bar"><i style="width:${(r.n / max) * 100}%"></i></div></div>`).join("")}</div>`;
}
function voteList(ids, mine) {
  return `<div class="list">${ids.map(u => `<button class="vote" data-vote="${esc(u)}" aria-pressed="${mine === u}">
    ${avatar(pname(u), prof(u)?.photo, 32)}<span class="nm" dir="ltr">${at(pname(u))}${u === me.uid ? " (أنت)" : ""}</span>${mine === u ? `<span class="tag">صوتك</span>` : ""}</button>`).join("")}</div>`;
}
function votedCount() {
  const ps = roundPlayers();
  return Object.entries(votes).filter(([u, v]) => v.round === room.round && ps.includes(u)).length;
}
const statusBar = () => `<div class="status"><span>الغرفة <b dir="ltr">${esc(roomCode)}</b> · ${GAMES[room.game] || ""}</span><span>${room.game === "kal" && room.k ? `الكلمة ${ar(room.k.idx || 1)} من ${ar(room.k.n || 10)}` : `الجولة ${ar(Math.max(1, (room.round || 0) - (room.kx || 0)))}`}</span></div>`;
const BSND = { "حكم": "hokm", "صن": "sun", "بس": "pass", "ولا": "wala", "أشكال": "ashkal", "اشكل": "ashkal", "سرا": "sira", "خمسين": "50", "مية": "100", "أربعمية": "400", "بلوت": "baloot", "سوا": "sawa" };
const sndOn = () => store.get("snd", "1") !== "0", sndB = {};
const getAC = () => { AC ||= new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); return AC; };
const sndBuf = n => sndB[n] ||= fetch(`./snd/bal_${n}.mp3`).then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => getAC().decodeAudioData(b, ok, no))).catch(() => { delete sndB[n]; return null; });
document.addEventListener("pointerdown", () => { try { const c = getAC(), s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); } catch (e) {} }, { capture: true });
let sayKey = null, AC = null;
function sfx(kind) {
  if (!sndOn()) return;
  if (kind === "sweep") return; // سحب اللمة صامت، والفايز يبان بالشاشة
  if (kind === "clue" || kind === "drum") { try {
    const c = getAC(), t = c.currentTime, out = c.createGain(); out.connect(c.destination); out.gain.value = .5;
    const hit = (at, fq, len, vol) => { const o = c.createOscillator(), g = c.createGain(); o.type = "sine"; o.frequency.setValueAtTime(fq, t + at); o.frequency.exponentialRampToValueAtTime(fq * .5, t + at + len); g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(vol, t + at + .01); g.gain.exponentialRampToValueAtTime(.001, t + at + len); o.connect(g); g.connect(out); o.start(t + at); o.stop(t + at + len + .05); };
    if (kind === "clue") { hit(0, 110, .7, .9); hit(.18, 82, .9, .7); }
    else { for (let i = 0; i < 14; i++) hit(i * .1, 140 + (i % 2) * 20, .12, .25 + i * .03); hit(1.45, 70, 1.1, 1); }
  } catch (e) {} return; }
  if (kind === "card") { sndBuf("card").then(buf => { if (!buf || !sndOn()) return; try { const c = getAC(), s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; g.gain.value = .9; s.connect(g); g.connect(c.destination); s.start(); } catch (e) {} }); return; }
  try {
    getAC();
    const t = AC.currentTime, out = AC.createGain(); out.connect(AC.destination);
    if (kind === "card" || kind === "sweep") {
      const len = kind === "card" ? .07 : .22, b = AC.createBuffer(1, Math.floor(AC.sampleRate * len), AC.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, kind === "card" ? 3 : 1.5);
      const src = AC.createBufferSource(), f = AC.createBiquadFilter(); src.buffer = b; f.type = "bandpass"; f.frequency.value = kind === "card" ? 2200 : 1200; f.Q.value = .8;
      out.gain.value = kind === "card" ? .55 : .35; src.connect(f); f.connect(out); src.start(t);
    } else {
      [523.25, 659.25, 783.99, 1046.5].forEach((fq, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = "triangle"; o.frequency.value = fq; g.gain.setValueAtTime(0, t + i * .09); g.gain.linearRampToValueAtTime(.18, t + i * .09 + .02); g.gain.exponentialRampToValueAtTime(.001, t + i * .09 + .5); o.connect(g); g.connect(out); o.start(t + i * .09); o.stop(t + i * .09 + .55); });
    }
  } catch (e) {}
}
let fxS = null;
function playFx(g, myT) {
  const now = { v: g.v, n: g.trick.length, k: g.tricks, h: g.hand, r: !!g.res && g.phase === "res" };
  const p = fxS; fxS = now; if (!p || p.v === now.v || p.h !== now.h) return;
  if (now.k > p.k) { sfx("card"); setTimeout(() => sfx("sweep"), 380); }
  else if (now.n > p.n) sfx("card");
  if (now.r && !p.r && g.res?.pts && g.res.pts[myT] > g.res.pts[1 - myT]) setTimeout(() => sfx("win"), 500);
}
function playSay(g) {
  const key = g.say ? `${g.v}|${g.say.k}|${g.say.t}` : "", first = sayKey === null; if (key === sayKey) return; sayKey = key;
  if (first) Object.values(BSND).forEach(sndBuf);
  if (first || !g.say || !sndOn()) return;
  const ws = g.say.t.replace(/[^\u0600-\u06FF\s]/g, " ").split(/\s+/).filter(w => BSND[w]); let i = 0;
  const next = () => { if (i >= ws.length) return; sndBuf(BSND[ws[i++]]).then(buf => { if (!buf) return next(); try { const c = getAC(), s = c.createBufferSource(); s.buffer = buf; s.connect(c.destination); s.onended = next; s.start(); } catch (e) {} }); }; next();
}
const RBACK = `<svg viewBox="0 0 34 50" aria-hidden="true"><rect x=".5" y=".5" width="33" height="49" rx="4" fill="#fff"/><rect x="2.5" y="2.5" width="29" height="45" rx="3" fill="#2a1a4f"/><rect x="2.5" y="2.5" width="29" height="22" rx="3" fill="#fff" fill-opacity=".05"/><rect x="4.5" y="4.5" width="25" height="41" rx="2" fill="none" stroke="#f2b134" stroke-opacity=".45" stroke-width=".6"/><text x="17" y="29" text-anchor="middle" font-family="RawqRuqaa, serif" font-size="11" fill="#f2b134">روق</text></svg>`;
const gameBar = (extra = "") => `<div class="gbar"><span class="gb-info">الغرفة <b dir="ltr">${esc(roomCode)}</b> · ${GAMES[room.game] || ""} · الجولة ${ar(Math.max(1, (room.round || 0) - (room.kx || 0)))}</span><span class="gb-btns">${extra}<button class="gi gchat ${chatUnread() ? "dot" : ""}" id="gChat" aria-label="شات الغرفة">💬</button><button class="gi" id="gRx" aria-label="رياكشن">😂</button><button class="gi" id="gRules" aria-label="القوانين">؟</button><button class="gx" id="gExit">${isHost() ? "إنهاء" : "خروج"} ✕</button></span></div>`;
document.addEventListener("click", e => {
  if (e.target.closest?.("#autoBack")) { e.target.disabled = true; setDoc(doc(db, "rooms", roomCode, "moves", me.uid), { round: room.round, seq: Date.now(), type: "back", card: "", color: "" }).catch(() => {}); return; }
  if (e.target.closest?.("#gChat")) { openChatPanel(); document.getElementById("gChat")?.classList.remove("dot"); return; }
  if (e.target.closest?.("#gRx")) { const bar = document.getElementById("rxBar"); if (bar) { const o = bar.classList.toggle("open"); bar.querySelector(".rx-tog")?.setAttribute("aria-expanded", o); } return; }
  if (e.target.closest?.("#gRules")) { const ul = V.querySelector(".jrules ul"); if (ul) sheet(`<b class="pf-name">القوانين باختصار</b><div class="rules-sh">${ul.outerHTML}</div><button class="btn" data-close>تمام</button>`); }
  else if (e.target.closest?.("#gExit")) { const h = isHost(), el = sheet(`<b class="pf-name">${h ? "تنهي الجلسة؟" : "تطلع من الجلسة؟"}</b><p class="pf-bio">${h ? "الغرفة بتنقفل على الكل." : "تقدر ترجع بكود الغرفة."}</p><button class="btn danger" id="gExitOk">${h ? "إنهاء الجلسة" : "خروج"}</button><button class="btn ghost" data-close>كمّل لعب</button>`); el.querySelector("#gExitOk").addEventListener("click", () => { el.remove(); leaveRoom(); }); }
});
const leaveBtn = () => `<button class="btn ghost" id="leave">${isHost() ? "إنهاء الغرفة" : "خروج من الغرفة"}</button>`;
function bindLeave() { on("leave", "click", e => { if (confirmTap(e.currentTarget)) leaveRoom(); }); }

VIEWS.room = () => {
  if (!room) { V.innerHTML = `<div class="spinner" aria-label="جاري التحميل"></div>`; return; }
  if (room.phase === "hq") { if (!subs.has("hdone")) watchHhnjDone(); } else if (subs.has("hdone")) { off("hdone"); ui.hDoneCount = 0; }
  awardXp(); entranceCheck(); trackSession();
  if (room.phase === "uno" && isHost()) { if (!subs.has("umoves")) watchUnoMoves(); unoCleanup(); } else if (room.phase !== "jak" && room.phase !== "bal" && room.phase !== "dom" && subs.has("umoves")) off("umoves");
  if (room.phase !== "uno" && room.phase !== "unoend") { UNO.st = null; UNO.processed = {}; }
  if (room.phase === "jak" && isHost()) { if (!subs.has("umoves")) watchJakMoves(); jakCleanup(); }
  if (room.phase === "bal" && isHost()) { if (!subs.has("umoves")) watchBalMoves(); balCleanup(); }
  if (room.phase === "dom" && isHost()) { if (!subs.has("umoves")) watchDomMoves(); domCleanup(); }
  botTick(); botTickDom(); botTickUno();
  if (room.phase !== "bal" && room.phase !== "balend") { BAL.st = null; BAL.processed = {}; }
  if (room.phase !== "jak" && room.phase !== "jakend") { JAK.st = null; JAK.processed = {}; }
  if (room.phase !== "dom" && room.phase !== "domend") { DOM.st = null; DOM.processed = {}; }
  const host = isHost();
  if (host) { const want = !!room.public && room.phase === "lobby"; if (!!room.listed !== want) setRoom({ listed: want, ping: Date.now(), hostName: me.username }); }
  if (host && (room.phase === "wq" || room.phase === "tw")) { if (!subs.has("priv")) watchPriv(); } else if (subs.has("priv")) off("priv");
  if (host && room.phase === "dq") { if (!subs.has("dguess")) watchGuesses(); } else if (subs.has("dguess")) off("dguess");
  if (host && room.phase === "kq") { if (!subs.has("kmoves")) watchKalMoves(); } else if (subs.has("kmoves")) off("kmoves");
  if (room.phase === "dq" || room.phase === "dres") { if (!subs.has("dcanvas")) watchCanvas(); } else if (subs.has("dcanvas")) off("dcanvas");
  const view = ROOM_VIEWS[room.phase] || ROOM_VIEWS.lobby;
  if (view() === "kept") return; // شاشة الرسم ما تنعاد عشان ما ينقطع الرسم
  showChatFab();
  onAll("[data-share]", () => openWinCard(false));
  bindLeave();
  onAll("[data-vote]", b => vote(b.dataset.vote));
};

// مفتاح الجولة: الغرفة + الجولة + وقتها (عشان ما تطلع أجوبة جولة قديمة أو غرفة ثانية)
const hKey = () => `${roomCode}:${room?.round}:${room?.deadline}`;
function hhnjTick() {
  if (screen !== "room" || room?.phase !== "hq") { clearInterval(ui.hTimer); ui.hTimer = null; return; }
  const ms = room.deadline - Date.now(), left = Math.max(0, Math.ceil(ms / 1000));
  const bar = document.getElementById("hBar"), lt = document.getElementById("hLeft");
  if (bar) bar.style.transform = `scaleX(${Math.max(0, ms) / (hSecs(room.hx) * 1000)})`;
  if (lt) lt.textContent = left ? `باقي ${ar(left)} ثانية` : "خلص الوقت!";
  if (!left && ui.hDoneRound !== hKey() && roundPlayers().includes(me.uid)) { ui.hDoneRound = hKey(); submitHhnj(true).then(() => render(false)); }
  const stopped = ui.hStop?.k === hKey() && Date.now() - ui.hStop.at > 4000;
  if (isHost() && (ms < -3000 || stopped || (ui.hDoneCount || 0) >= roundPlayers().length)) revealHhnj();
}
function watchHhnjDone() {
  sub("hdone", onSnapshot(collection(db, "rooms", roomCode, "answers"), q => {
    let n = 0, first = null; q.forEach(d => { const v = d.data(); if (v.round === room?.round && v.done) { n++; first = first || d.id; } });
    if (n && room?.phase === "hq" && ui.hStop?.k !== hKey()) {
      ui.hStop = { k: hKey(), at: Date.now(), by: first };
      if (first !== me.uid) toast(`✋ ${atn(pname(first))} خلّص! وقفوا`);
      if (roundPlayers().includes(me.uid) && ui.hDoneRound !== hKey()) { ui.hDoneRound = hKey(); submitHhnj(true).then(() => render(false)); }
    }
    if (n !== ui.hDoneCount) { ui.hDoneCount = n; if (screen === "room" && room?.phase === "hq") render(false); }
  }, () => {}));
}

// تحديث أجزاء شاشة الرسم بدون ما نعيد رسم اللوحة
function drawParts() {
  const amDrawer = room.drawer === me.uid, mine = secret?.round === room.round && secret.role === "draw" ? secret.word : null;
  const w = document.getElementById("dWord");
  const wh = amDrawer
    ? `<span class="hint">ارسم:</span> <b>${mine ? esc(mine) : "…"}</b>`
    : `<span class="hint">${atL(room.drawer)} يرسم</span> ${dMaskHtml(room.dMask || [], dHints())}`;
  if (w && w._h !== wh) { w._h = wh; w.innerHTML = wh; } // بس لو تغيّرت، عشان حركة الحرف ما تنعاد مع كل تخمين
  const got = room.dgot || {};
  const box = document.getElementById("dGuessBox");
  if (box) {
    const inRound = roundPlayers().includes(me.uid);
    const st = !inRound ? "out" : got[me.uid] ? "got" : "guess";
    if (ui.dGuessState !== st) {
      ui.dGuessState = st;
      box.innerHTML = st === "guess" ? `<form class="dguess" id="dGF" autocomplete="off"><input class="txt" id="dGuess" maxlength="30" dir="auto" placeholder="وش يرسم؟ اكتب تخمينك" enterkeyhint="send"><button class="btn small">خمّن</button></form>`
        : st === "got" ? `<div class="dgot-me pop">عرفتها ✅ انتظر الباقين</div>` : `<p class="hint">انتظر الجولة الجاية.</p>`;
      document.getElementById("dGF")?.addEventListener("submit", e => {
        e.preventDefault(); const inp = document.getElementById("dGuess"); const t = inp.value; inp.value = ""; sendGuess(t); inp.focus();
      });
    }
  }
  const f = document.getElementById("dFeed");
  if (f) {
    const n = Object.keys(got).length, total = roundPlayers().filter(u => u !== room.drawer).length;
    f.innerHTML = `<span class="hint">عرفها ${ar(n)} من ${ar(total)}</span>` + (room.dfeed || []).slice().reverse().map(x =>
      x.ok ? `<span class="dfi ok">${atL(x.u)} <b>عرفها ✅</b></span>` : `<span class="dfi${x.near ? " near" : ""}"><b dir="ltr">${esc(pname(x.u))}</b>: <span dir="auto">${esc(censor(x.t))}</span>${x.near ? ` <b>قريب 🔥</b>` : ""}</span>`).join("");
  }
}

// قضية: كرت الشخصية السرية، وقائمة مين لابس أي شخصية
function qMyCard(c, mine, shown, inline) {
  if (!mine) return `<div class="card"><span class="eyebrow">لحظة</span><span class="mid">نجهز شخصيتك…</span></div>`;
  if (!shown) return `<div class="card tap" id="secretCard" role="button" tabindex="0"><span class="eyebrow">شخصيتك السرية</span><span class="big">🔒</span><span class="hint">تأكد ما أحد يشوف شاشتك، واضغط</span></div>`;
  const ch = c.chars[mine.ch] || {}, bad = mine.role === "bad";
  return `<div class="card qme ${bad ? "imposter" : "word"} ${inline ? "" : "pop tap"}" ${inline ? "" : `id="secretCard" role="button" tabindex="0"`}>
    <span class="eyebrow">شخصيتك</span><span class="big">${ch.ic || ""} ${esc(ch.n || "")}</span>
    <span class="qbadge ${bad ? "bad" : "good"}">${bad ? `أنت ${esc(c.bad)}، لا تنكشف` : "أنت بريء"}</span>
    <div class="qbox"><b>قصتك اللي تقولها</b><span>${esc(ch.alibi || "")}</span></div>
    <div class="qbox"><b>${bad ? "دافعك (لا تقوله)" : "سرّك (يخليك مشكوك فيك)"}</b><span>${esc(bad ? ch.mot : ch.sec)}</span></div>
    <div class="qbox"><b>معلومات عنك</b><span>${(c.dims || []).map((d, i) => `${esc(d)}: <b>${esc(ch.t?.[i] || "")}</b>`).join(" · ")}</span></div>
    ${bad ? `<span class="hint">الأدلة بتطلع عليك، فاكذب بذكاء ورمِ الشك على غيرك.</span>` : `<span class="hint">قارن الأدلة بالكلام، واكشف مين يكذب.</span>`}
    ${inline ? "" : `<span class="hint">اضغط عشان تخبيها</span>`}</div>`;
}
function qTick() {
  const el = document.getElementById("qTime");
  if (!el || room?.phase !== "qinv") { clearInterval(ui.qTimer); ui.qTimer = null; return; }
  const left = 120 - Math.floor((Date.now() - (room.qAt || Date.now())) / 1000);
  el.textContent = left > 0 ? `⏱️ وقت النقاش ${ar(Math.floor(left / 60))}:${ar(String(left % 60).padStart(2, "0"))}` : "⏰ خلص وقت النقاش، المضيف يطلّع الدليل الجاي";
  el.classList.toggle("over", left <= 0);
}
const qCast = c => `<div class="field"><span class="label">الشخصيات</span><div class="qcast">${roundPlayers().map(u => { const ch = c.chars[room.qChars?.[u]] || {}; return `<div class="qc"><span>${ch.ic || "❔"}</span><b>${esc(ch.n || "")}</b><i dir="ltr">${at(pname(u))}</i></div>`; }).join("")}</div></div>`;
// الدخيل: سؤال جاهز للي ما يدري وش يسأل (بجواله هو بس، ما ينرسل لأحد)
const impQBox = q => `<div class="impq" id="impQT" role="status" ${q ? "" : "hidden"}><span class="hint">اسأله:</span><b>${esc(q || "")}</b></div><button type="button" class="btn ghost" id="impQ">💡 ${q ? "سؤال ثاني" : "وش أسأل؟"}</button>`;
// نغيّر السؤال في مكانه بدون إعادة رسم (عشان البطاقة ما ترمش مع كل ضغطة)
const impQNext = () => { const q = fresh("impq", IMPQ), h = document.getElementById("impQT"); if (h) { h.hidden = false; h.querySelector("b").textContent = q; document.getElementById("impQ").textContent = "💡 سؤال ثاني"; } return q; };
const ROOM_VIEWS = {
  lobby() {
    if (ui.solo) { V.innerHTML = `<section class="solo-wait"><div class="spinner" aria-hidden="true"></div><p class="lead center" role="status">نجهّز الطاولة والبوتات 🤖</p><div class="foot">${leaveBtn()}</div></section>`; return; }
    const ps = order(), host = isHost(), n = ps.length;
    const onlineFriends = [...friends.entries()].filter(([u, f]) => isOnline(f) && !room.players[u]);
    const hasScores = ps.some(u => room.scores?.[u]);
    const botOut = !BOT_MAX[room.game] && hasBots(), nPlay = botOut ? ps.filter(u => !isBot(u)).length : n;
    const gks = Object.keys(GAMES), gOk = k => !((k === "uno" && n > 8) || (k === "jak" && n > 4) || (k === "dom" && n > 4) || (k === "bal" && n > 4) || (k === "qad" && n > 8));
    const gStep = d => { let i = gks.indexOf(room.game); for (let t = 0; t < gks.length; t++) { i = (i + d + gks.length) % gks.length; if (gOk(gks[i])) return gks[i]; } return room.game; };
    const gDesc = room.game === "uno" ? "من ٢ إلى ٨ لاعبين" : room.game === "jak" ? "٢ أو ٤ لاعبين (الأربعة فريقين)" : room.game === "dom" ? "٢ أو ٤ لاعبين (الأربعة فريقين، شريكك قدامك). أول فريق يوصل ١٠١ يفوز" : room.game === "bal" ? "٤ لاعبين بالضبط (فريقين)" : room.game === "qad" ? "من ٤ إلى ٨ لاعبين. كل واحد معه شخصية سرية، وواحد منكم هو المذنب." : (CATALOG.find(c => c.id === room.game)?.desc || "") + (room.game === "hhnj" && host ? (hxMine().length ? ` ومعها: ${hxMine().map(i => HALL[i]).join(" و")}.` : " وتقدر تزيد «بلاد» و«أكلة» من الإعدادات.") : "");
    const gameSettings = room.game === "kal" ? (() => { const tm = kTeamsNow(); return `
        <div class="field"><span class="label">عدد الكلمات</span><div class="chips">${[10, 15, 20].map(v => `<button class="chip" data-kw="${v}" aria-pressed="${(room.kWords || 10) === v}">${ar(v)}</button>`).join("")}</div></div>
        <div class="field"><span class="label">وقت كل دور</span><div class="chips">${[10, 15, 20, 30].map(v => `<button class="chip" data-ks="${v}" aria-pressed="${(room.kSecs || 15) === v}">${ar(v)} ثانية</button>`).join("")}</div></div>
        <div class="field"><span class="label">الفريقين (اضغط على اللاعب عشان تنقله)</span><div class="kpick">
          ${["r", "b"].map(t => `<div class="kcol ${t}"><b>${kTeamName(t)}</b>${ps.filter(u => tm[u] === t).map(u => `<button class="kp" data-kt="${esc(u)}" dir="ltr">${at(pname(u))}</button>`).join("") || `<span class="hint">فاضي</span>`}</div>`).join("")}</div></div>`; })()
      : room.game === "imp" ? `${hidField()}
        <div class="field"><span class="label">الفئة</span><div class="chips">${myChip(room.cat, room.public)}${myEdit(room.cat, room.public)}${["عشوائي", ...Object.keys(WORDS)].map(c => `<button class="chip" data-cat="${esc(c)}" aria-pressed="${room.cat === c}">${esc(c)}</button>`).join("")}</div></div>
        <div class="field"><span class="label">عدد الدخلاء</span><div class="chips">
          <button class="chip" data-imps="1" aria-pressed="${room.imps !== 2 || n < 7}">واحد</button>
          <button class="chip" data-imps="2" aria-pressed="${room.imps === 2 && n >= 7}" ${n < 7 ? "disabled" : ""}>اثنين</button></div>
          ${n < 7 ? `<p class="hint">دخيلين يحتاجون ٧ لاعبين أو أكثر.</p>` : ""}</div>` : room.game === "hhnj" ? hxField() : "";
    V.innerHTML = `<section class="lob">
      <div class="lob-code"><span class="lob-lbl">كود الغرفة</span><button class="lob-pill" id="copyLink" dir="ltr" aria-label="انسخ الرابط">${esc(roomCode)}</button>
        <button class="lob-share" id="shareInv">${ICONS.share || "📤"} مشاركة</button></div>
      ${n < 12 ? `<button class="lob-wa" id="lobWa"><i>${ICO_WA}</i><span><b>ارسل دعوة بالواتساب</b><small>${refOk() ? "يدخلون الغرفة على طول · وكل واحد جديد = VIP أسبوع لك 👑" : "يدخلون الغرفة على طول بدون حساب"}</small></span></button>` : ""}
      <div class="lob-ps">${ps.map(u => `<div class="lob-p ${npArt(prof(u)) ? "np" : ""}">${npArt(prof(u))}<button class="lob-who" data-pf="${esc(u)}"><span class="lob-av">${u === room.host ? `<i class="lob-crown" aria-label="المضيف">👑</i>` : ""}${prof(u) ? avF(prof(u), 46) : avatar(pname(u), "", 46)}</span><span class="lob-nm${nsC(prof(u))}" dir="auto">${at(pname(u))}</span>${u === me.uid ? `<span class="lob-me">أنت</span>` : room.players[u]?.bot ? `<span class="lob-me">🤖 بوت</span>` : room.players[u]?.g ? `<span class="lob-me">ضيف</span>` : ""}</button>${host && u !== me.uid ? `<button class="lob-kick" data-kick="${esc(u)}" aria-label="اطرد ${esc(pname(u))}">✕</button>` : ""}</div>`).join("")}
        ${n < 12 ? `<button class="lob-p lob-add" id="addInv"><span class="lob-plus">＋</span><span class="lob-nm">دعوة</span></button>${host && ps.length < (BOT_MAX[room.game] || 0) ? `<button class="lob-add" id="addBot">🤖 أضف بوت</button>` : ""}` : ""}</div>
      ${onlineFriends.length ? `<div class="lob-fr">${onlineFriends.map(([u, f]) => `<button class="chip" data-inv="${esc(u)}"><i class="dot on"></i> اعزم ${esc(f.username)}</button>`).join("")}</div>` : ""}
      <div class="lob-game">${host ? `<button class="lob-arr" data-gs="${esc(gStep(1))}" aria-label="اللعبة الثانية">‹</button>` : ""}<b>${GAMES[room.game]}</b>${host ? `<button class="lob-arr" data-gs="${esc(gStep(-1))}" aria-label="اللعبة اللي قبل">›</button>` : ""}</div>
      ${gDesc ? `<p class="lob-desc">${esc(gDesc)}</p>` : ""}
      ${room.game === "bal" && n === 4 ? `<div class="field lob-mate"><span class="label">${host ? "خويك في البلوت 🤝" : "خوي المضيف في البلوت 🤝"}</span><div class="chips">${ps.filter(u => u !== room.host).map(u => `<button class="chip" data-mate="${esc(u)}" aria-pressed="${room.balMate === u}" ${host ? "" : "disabled"}>${esc(pname(u))}</button>`).join("")}<button class="chip" data-mate="" aria-pressed="${!ps.includes(room.balMate)}" ${host ? "" : "disabled"}>عشوائي 🎲</button></div></div>` : ""}
      ${host ? `<details class="lob-set" ${ui.setOpen === roomCode ? "open" : ""}><summary>⚙️ الإعدادات${room.public ? " · عامة 🌍" : ""}</summary>
        <div class="field"><span class="label">نوع الغرفة</span><div class="chips">
          <button class="chip" data-pub="0" aria-pressed="${!room.public}">خاصة 🔒</button>
          <button class="chip" data-pub="1" aria-pressed="${!!room.public}">عامة 🌍</button></div>
          <p class="hint">${room.public ? "الغرفة تطلع لكل الناس في «غرف عامة»، وأي أحد يقدر يدخل." : "بس اللي معهم الكود أو الرابط يقدرون يدخلون."}</p></div>
        <div class="field"><span class="label">كل الألعاب</span><div class="chips">${Object.entries(GAMES).map(([k, t]) => `<button class="chip" data-game="${k}" aria-pressed="${room.game === k}" ${gOk(k) ? "" : "disabled"}>${t}</button>`).join("")}</div></div>
        ${gameSettings}</details>`
      : `<p class="lob-desc">${room.game === "imp" ? `الفئة: ${esc(room.cat)} · ` : ""}${room.game === "kal" ? `فريقك: ${kTeamName(kTeamsNow()[me.uid])} · ` : ""}ننتظر المضيف يبدأ ⏳</p>`}
      ${hasScores ? `<div class="field"><span class="label">النقاط</span>${scoreBoard(ps)}</div>` : ""}
      ${ui.sess?.room === roomCode && ui.sess.rounds.size ? `<button class="btn ghost" id="sumBtn">📊 ملخص الجلسة</button>` : ""}
      <div class="foot">
        ${host && botOut ? `<p class="hint center">🤖 البوتات ما تلعب ${GAMES[room.game]}، بتطلع من الغرفة أول ما تبدأ</p>` : ""}
        ${host ? `<button class="btn lob-start" id="start" ${nPlay < minPlayers(room.game) ? "disabled" : ""}>${nPlay < minPlayers(room.game) ? (minPlayers(room.game) === 2 ? "تحتاجون لاعبين على الأقل" : `تحتاجون ${ar(minPlayers(room.game))} لاعبين على الأقل`) : "ابدأ"}</button>` : ""}
        ${leaveBtn()}
      </div></section>`;
    const invite = async () => { const url = location.origin + location.pathname + "?r=" + roomCode, text = `تعال العب معنا ${GAMES[room.game] || ""} في روق 🎉\nكود الغرفة: ${roomCode}\n${url}`;
      if (navigator.share) { try { await navigator.share({ text }); return; } catch (e) { if (e?.name === "AbortError") return; } }
      copyText(url, "انسخ رابط الدعوة"); };
    on("lobWa", "click", () => { const u = "https://wa.me/?text=" + encodeURIComponent(lobWaMsg()), w = window.open(u, "_blank"); if (!w) location.href = u; });
    on("shareInv", "click", invite); on("addInv", "click", () => openInviteSheet());
    // كل اختيار يعيد رسم اللوبي، فنتذكر إن الإعدادات مفتوحة عشان ما تتسكر بوجهه
    V.querySelector(".lob-set")?.addEventListener("toggle", e => { if (e.target.isConnected) ui.setOpen = e.target.open ? roomCode : null; });
    onAll("[data-gs]", b => setRoom({ game: b.dataset.gs }));
    on("copyLink", "click", () => copyText(location.origin + location.pathname + "?r=" + roomCode, "انسخ رابط الدعوة"));
    onAll("[data-inv]", b => { b.disabled = true; sendInvite(b.dataset.inv); });
    on("sumBtn", "click", () => openSummary(sessionData()));
    onAll("[data-pf]", b => { if (b.dataset.pf !== me.uid) showProfile(b.dataset.pf); else go("profile"); });
    onAll("[data-game]", b => setRoom({ game: b.dataset.game }));
    onAll("[data-kick]", b => { if (!confirmTap(b, "متأكد؟")) return; kickPlayer(b.dataset.kick); });
    on("addBot", "click", addBot);
    onAll("[data-mate]", b => setRoom({ balMate: b.dataset.mate }));
    onAll("[data-pub]", b => { const pub = b.dataset.pub === "1"; setRoom({ public: pub, listed: pub, ping: Date.now(), hostName: me.username, ...(pub && room.cat === MYCAT ? { cat: "عشوائي" } : {}) }); if (pub) toast("صارت غرفتك عامة 🌍"); });
    onAll("[data-cat]", b => setRoom({ cat: b.dataset.cat }));
    bindMyCat(room.cat, c => setRoom({ cat: c }));
    onAll("[data-kw]", b => setRoom({ kWords: Number(b.dataset.kw) }));
    onAll("[data-ks]", b => setRoom({ kSecs: Number(b.dataset.ks) }));
    onAll("[data-kt]", b => { const tm = kTeamsNow(), u = b.dataset.kt; tm[u] = tm[u] === "r" ? "b" : "r"; setRoom({ kTeams: tm }); });
    bindHid(); bindHx();
    onAll("[data-imps]", b => setRoom({ imps: Number(b.dataset.imps) }));
    on("start", "click", async e => { const b = e.currentTarget; if (hasBots() && !BOT_MAX[room.game]) { b.disabled = true; if (!await dropBots()) { b.disabled = false; return; } } ({ most: startMost, hhnj: startHhnj, uno: startUno, jak: startJak, dom: startDom, bal: startBal, who: startWho, tf: startTf, draw: startDraw, kal: startKal, qad: startQad }[room.game] || startImp)(); });
  },

  reveal() {
    const mine = secret && secret.round === room.round ? secret : null;
    const shown = ui.shownRound === room.round;
    let card;
    if (!mine) card = `<div class="card"><span class="eyebrow">لحظة</span><span class="mid">نجهز كلمتك…</span></div>`;
    else if (!shown) card = `<div class="card tap" id="secretCard" role="button" tabindex="0"><span class="eyebrow">الفئة: ${esc(mine.cat)}</span><span class="big">كلمتك</span><span class="hint">تأكد ما أحد يشوف شاشتك، واضغط</span></div>`;
    else if (mine.role === "imp") card = `<div class="card imposter pop tap" id="secretCard" role="button" tabindex="0"><span class="eyebrow">الفئة: ${esc(mine.cat)}</span><span class="big">أنت الدخيل</span><span class="hint">ما تعرف الكلمة. جارِهم وحاول تكتشفها. اضغط عشان تخبيها.</span></div>`;
    else card = `<div class="card word pop tap" id="secretCard" role="button" tabindex="0"><span class="eyebrow">الفئة: ${esc(mine.cat)}</span><span class="big">${esc(mine.word)}</span><span class="hint">${mine.hid ? HID_HINT + " اضغط عشان تخبيها." : "احفظها ولا تقولها. اضغط عشان تخبيها."}</span></div>`;
    V.innerHTML = `<section>${statusBar()}${card}
      <div class="foot">${isHost() ? `<button class="btn" id="next">الكل شاف كلمته؟ ابدأوا السوالف</button>` : `<p class="hint center">شف كلمتك وانتظر المضيف.</p>`}${leaveBtn()}</div></section>`;
    const toggle = () => { ui.shownRound = ui.shownRound === room.round ? 0 : room.round; render(false); };
    on("secretCard", "click", toggle);
    on("secretCard", "keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
    on("next", "click", () => setRoom({ phase: "discuss" }));
  },

  discuss() {
    const mine = secret && secret.round === room.round ? secret : null;
    const qk = roomCode + ":" + room.round, q = ui.impQ?.k === qk ? ui.impQ.t : "";
    V.innerHTML = `<section>${statusBar()}
      <div class="card pop"><span class="eyebrow">يبدأ الأسئلة</span><span class="big" dir="ltr">${at(pname(room.starter))}</span>
      <span class="hint">كل واحد يسأل اللي بعده سؤال عن الكلمة بدون ما يفضحها. ${mine?.hid ? "انتبه: " + HID_HINT : "تكلموا بالصوت أو وأنتم قاعدين."}</span></div>
      ${mine ? `<button class="btn ghost" id="peek">${ui.peek ? (mine.role === "imp" ? "أنت الدخيل" : "كلمتك: " + esc(mine.word)) : "شف كلمتك مرة ثانية"}</button>` : ""}
      ${roundPlayers().includes(me.uid) ? impQBox(q) : ""}
      <div class="foot">${isHost() ? `<button class="btn danger" id="next">ابدأوا التصويت</button>` : `<p class="hint center">المضيف يفتح التصويت لما تخلصون.</p>`}${leaveBtn()}</div></section>`;
    on("peek", "click", () => { ui.peek = !ui.peek; render(false); });
    on("impQ", "click", () => { ui.impQ = { k: qk, t: impQNext() }; });
    on("next", "click", () => { ui.peek = false; setRoom({ phase: "vote" }); });
  },

  vote() {
    const ps = roundPlayers(), mine = votes[me.uid]?.round === room.round ? votes[me.uid].target : null;
    const inRound = ps.includes(me.uid);
    V.innerHTML = `<section>${statusBar()}
      <div><h2>مين الدخيل؟</h2><p class="lead">صوّتوا ${ar(votedCount())} من ${ar(ps.length)}</p></div>
      ${inRound ? voteList(ps.filter(u => u !== me.uid), mine) : `<p class="hint">دخلت بعد بداية الجولة، انتظر الجولة الجاية.</p>`}
      <div class="foot">${isHost() ? `<button class="btn danger" id="reveal">اكشف النتيجة</button>` : ""}${leaveBtn()}</div></section>`;
    on("reveal", "click", e => { if (votedCount() < ps.length && !confirmTap(e.currentTarget, "باقي ناس ما صوتوا، اكشف؟")) return; revealImp(); });
  },

  result() {
    const r = room.result || {}, ps = roundPlayers(), imps = r.imps || [], gone = impVoid();
    // كل ٥ جولات تطلع ألقاب السهرة لحالها (بعد ما يخمّن الدخيل)، وقبلها من الزر
    const log = imoKeep(), many = r.wordShown && log.length > 1, open = many && (log.find(x => x.r === room.round)?.n % 5 === 0 || ui.imOpen === roomCode + room.round);
    V.innerHTML = `<section>${statusBar()}
      <div class="card ${r.caught ? "safe" : gone ? "word" : "imposter"} pop">
        <span class="eyebrow">${r.caught ? "مسكتوا الدخيل!" : gone ? "الجولة ما تنحسب" : "الدخيل نجا!"}</span>
        ${gone ? `<span class="mid">الدخيل طلع من الغرفة 🚪</span>` : `<span class="big" dir="ltr">${imps.map(u => at(pname(u))).join(" و ")}</span>`}
        <span class="hint">${r.word2 ? `كلمة الدخيل: <b>${esc(r.word2)}</b><br>` : ""}${r.wordShown ? `${r.word2 ? "كلمتكم" : "الكلمة"} كانت: <b>${esc(r.word)}</b>${r.guessed ? " · الدخيل خمّنها ✓" : gone ? "" : " · ما خمّنها"}` : `الدخيل يحاول يخمّن ${r.word2 ? "كلمتكم" : "الكلمة"}… 🤔`}</span></div>
      ${gone ? "" : `<div class="field"><span class="label">الأصوات</span>${tallyList(r.tally || {}, ps)}</div>`}
      ${open ? imoHtml(imoRows(log)) : many ? `<button class="btn ghost" id="imMore">مين أدهى دخيل للحين؟ 😈</button>` : ""}
      <div class="field"><span class="label">النقاط</span>${scoreBoard(order())}</div>
      <div class="foot">${r.wordShown ? shareBtn() : ""}${isHost() ? `
        ${r.wordShown ? "" : `<p class="hint center">خلّوا الدخيل يقول وش يتوقع الكلمة، وبعدها:</p>
        <div class="row"><button class="btn good" id="guessed">خمّن صح (+١)</button><button class="btn danger" id="notGuessed">خمّن غلط</button></div>`}
        <button class="btn" id="again">جولة جديدة</button>
        <button class="btn ghost" id="lobby">رجوع للغرفة</button>` : `<p class="hint center">${r.wordShown ? "المضيف يبدأ الجولة الجاية." : "الدخيل يخمّن الكلمة الحين…"}</p>`}
        ${leaveBtn()}</div></section>`;
    on("imMore", "click", () => { ui.imOpen = roomCode + room.round; render(false); V.querySelector(".ls-win")?.scrollIntoView({ block: "start", behavior: "smooth" }); });
    on("imWa", "click", () => { const u = "https://wa.me/?text=" + encodeURIComponent(imoShareText(imoRows(log))), w = window.open(u, "_blank"); if (!w) location.href = u; });
    on("guessed", "click", impGuessed);
    on("notGuessed", "click", () => setRoom({ "result.wordShown": true }));
    on("again", "click", startImp);
    on("lobby", "click", () => setRoom({ phase: "lobby" }));
  },

  qstory() {
    const c = qCase(room.qc), mine = secret && secret.round === room.round && secret.qc ? secret : null;
    const shown = ui.shownRound === room.round;
    V.innerHTML = `<section>${statusBar()}
      <div class="card qcase pop"><span class="eyebrow">🕵️ قضية</span><span class="big">${esc(c.title)}</span><span class="hint qstory">${esc(c.story)}</span></div>
      ${qMyCard(c, mine, shown)}
      ${qCast(c)}
      <div class="foot">${isHost() ? `<button class="btn" id="next">الكل شاف شخصيته؟ ابدأوا التحقيق</button>` : `<p class="hint center">شف شخصيتك واحفظ قصتك، وانتظر المضيف.</p>`}${leaveBtn()}</div></section>`;
    const toggle = () => { ui.shownRound = ui.shownRound === room.round ? 0 : room.round; render(false); };
    on("secretCard", "click", toggle);
    on("secretCard", "keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
    on("next", "click", () => { ui.shownRound = 0; setRoom({ phase: "qinv", qClue: 1, qAt: Date.now() }); });
  },

  qinv() {
    const c = qCase(room.qc), mine = secret && secret.round === room.round && secret.qc ? secret : null, k = room.qClue || 1;
    V.innerHTML = `<section>${statusBar()}
      <div><h2>التحقيق: ${esc(c.title)}</h2><p class="lead">الدليل ${ar(k)} من ${ar(3)}. كل واحد يدافع عن نفسه ويتّهم غيره.</p></div>
      <div class="qtime" id="qTime" aria-live="off"></div>
      <div class="qclues">${(room.qClues || []).slice(0, k).map((t, i) => { const hit = mine && qVals(c, c.chars[mine.ch])[i] === room.qVals?.[i]; return `<div class="qclue ${i === k - 1 ? "pop new" : ""} ${hit ? "hit" : ""}"><b>دليل ${ar(i + 1)}${hit ? ` <span class="qhit">⚠️ ينطبق عليك</span>` : ""}</b><span>${esc(t)}</span></div>`; }).join("")}</div>
      ${mine ? `<button class="btn ghost" id="peek">${ui.peek ? "خبّ شخصيتي" : "شف شخصيتي مرة ثانية"}</button>${ui.peek ? qMyCard(c, mine, true, true) : ""}` : ""}
      ${qCast(c)}
      <div class="foot">${isHost() ? (k < 3 ? `<button class="btn" id="nextClue">الدليل الجاي 🔎</button>` : `<button class="btn danger" id="toVote">ابدأوا التصويت</button>`) : `<p class="hint center">المضيف يطلّع الدليل الجاي لما تخلصون نقاش.</p>`}${leaveBtn()}</div></section>`;
    on("peek", "click", () => { ui.peek = !ui.peek; render(false); });
    on("nextClue", "click", () => setRoom({ qClue: Math.min(3, k + 1), qAt: Date.now() }));
    const ck = room.round + ":" + k; if (ui.qClueSeen !== ck) { ui.qClueSeen = ck; sfx("clue"); try { navigator.vibrate?.(60); } catch (e) {} }
    qTick(); clearInterval(ui.qTimer); ui.qTimer = setInterval(qTick, 1000);
    on("toVote", "click", () => { ui.peek = false; setRoom({ phase: "qvote" }); });
  },

  qvote() {
    const c = qCase(room.qc), ps = roundPlayers(), mine = votes[me.uid]?.round === room.round ? votes[me.uid].target : null;
    const inRound = ps.includes(me.uid);
    V.innerHTML = `<section>${statusBar()}
      <div><h2>مين ${esc(c.bad)}؟</h2><p class="lead">صوّتوا ${ar(votedCount())} من ${ar(ps.length)}</p></div>
      ${inRound ? voteList(ps.filter(u => u !== me.uid), mine) : `<p class="hint">دخلت بعد بداية القضية، انتظر الجولة الجاية.</p>`}
      <div class="foot">${isHost() ? `<button class="btn danger" id="reveal">اكشف ${esc(c.bad)}</button>` : ""}${leaveBtn()}</div></section>`;
    on("reveal", "click", e => { if (votedCount() < ps.length && !confirmTap(e.currentTarget, "باقي ناس ما صوتوا، اكشف؟")) return; revealQad(); });
  },

  qres() {
    const c = qCase(room.qc), r = room.result || {}, ps = roundPlayers(), ch = c.chars[room.qChars?.[r.killer]] || {};
    const rk = roomCode + ":" + room.round;
    if (ui.qRev !== rk) { ui.qRev = rk; ui.qRevAt = Date.now(); sfx("drum"); setTimeout(() => { if (room?.phase === "qres") { render(false); const good = r.caught ? r.killer !== me.uid : r.killer === me.uid; if (good) sfx("win"); } }, 2300); }
    if (Date.now() - ui.qRevAt < 2200) { V.innerHTML = `<section>${statusBar()}<div class="card qdrum pop"><span class="eyebrow">${esc(c.title)}</span><span class="big">🥁</span><span class="mid">نكشف ${esc(c.bad)}…</span></div></section>`; return; }
    V.innerHTML = `<section>${statusBar()}
      <div class="card ${r.caught ? "safe" : "imposter"} pop">
        <span class="eyebrow">${r.caught ? `مسكتوا ${esc(c.bad)}! 🚓` : `${esc(c.bad)} هرب منكم! 😈`}</span>
        <span class="big" dir="ltr">${at(pname(r.killer))}</span>
        <span class="hint">كان ${esc(ch.n || "")} ${ch.ic || ""}. الدافع: ${esc(ch.mot || "")}</span></div>
      <div class="field"><span class="label">الأصوات</span>${tallyList(r.tally || {}, ps)}</div>
      <div class="field"><span class="label">النقاط</span>${scoreBoard(order())}</div>
      <div class="foot">${shareBtn()}${isHost() ? `<button class="btn" id="again">قضية جديدة</button><button class="btn ghost" id="lobby">رجوع للغرفة</button>` : `<p class="hint center">المضيف يبدأ القضية الجاية.</p>`}${leaveBtn()}</div></section>`;
    on("again", "click", startQad);
    on("lobby", "click", () => setRoom({ phase: "lobby" }));
  },

  hq() {
    const ps = roundPlayers(), left = Math.max(0, Math.ceil((room.deadline - Date.now()) / 1000));
    const mineDone = ui.hDoneRound === hKey();
    const inRound = ps.includes(me.uid);
    V.innerHTML = `<section>${statusBar()}
      <div class="hletter pop"><span class="eyebrow">الحرف</span><span class="hl">${esc(room.letter)}</span>
        <div class="timer" aria-hidden="true"><i id="hBar" style="transform:scaleX(${left / hSecs(room.hx)})"></i></div>
        <span class="hint" id="hLeft">باقي ${ar(left)} ثانية</span></div>
      ${inRound ? `<form class="hform" id="hF" autocomplete="off">
        ${hIdx(room.hx).map(i => `<label class="hrow"><span>${HALL[i]}</span><input class="txt" id="h${i}" maxlength="40" ${mineDone || !left ? "disabled" : ""} placeholder="${esc(room.letter)}…"></label>`).join("")}
        <button class="btn" id="hDone" ${mineDone || !left ? "disabled" : ""}>${mineDone ? "انرسلت ✓ ننتظر الباقين" : "خلصت ✋"}</button>
      </form>` : `<p class="hint">انتظر الجولة الجاية.</p>`}
      <p class="hint center">${ui.hDoneCount ? "✋ واحد خلّص! النتيجة تنكشف الحين…" : "أول واحد يخلص يوقّف الكل ✋"}</p>
      <div class="foot">${isHost() ? `<button class="btn ghost" id="hNow">اكشف الأجوبة الحين</button>` : ""}${leaveBtn()}</div></section>`;
    if (ui.hAns && ui.hAns.k === hKey()) ui.hAns.a.forEach((v, i) => { const el = document.getElementById("h" + i); if (el && !el.value) el.value = v; });
    V.querySelectorAll(".hrow input").forEach(inp => inp.addEventListener("input", () => {
      ui.hAns = { k: hKey(), a: Array.from({ length: hLen(room.hx) }, (_, i) => document.getElementById("h" + i)?.value || "") };
      clearTimeout(ui.hDraftT); ui.hDraftT = setTimeout(() => { if (room?.phase === "hq" && ui.hDoneRound !== hKey()) submitHhnj(false); }, 1500);
    }));
    on("hF", "submit", async e => { e.preventDefault(); ui.hDoneRound = hKey(); await submitHhnj(true); render(false); });
    on("hNow", "click", e => { if (!confirmTap(e.currentTarget, "باقي ناس ما خلصوا، اكشف؟")) return; revealHhnj(); });
    if (!ui.hTimer) ui.hTimer = setInterval(hhnjTick, 500);
  },

  hres() {
    const r = room.result || {}, rows = r.rows || {}, rej = r.rej || {}, acc = r.acc || {};
    const ids = Object.keys(rows).sort((a, b) => rows[b].total - rows[a].total);
    const winners = ids.filter(u => rows[u].win);
    // بطل الحروف: يطلع لحاله كل ٥ حروف، وقبلها من الزر (من ثاني حرف)
    const log = hhoKeep(rows), hRows = hhoRows(log), many = log.length > 1 && hRows.length > 0;
    const hOpen = many && (log.find(x => x.r === room.round)?.n % 5 === 0 || ui.hhOpen === roomCode + room.round);
    V.innerHTML = `<section>${statusBar()}
      <div class="row-h"><h2>النتيجة · حرف <span class="hl-s">${esc(room.letter)}</span></h2></div>
      ${winners.length ? `<div class="card safe pop hwin"><span class="eyebrow">فايز الجولة 🏆</span><span class="big" dir="ltr">${winners.map(u => at(pname(u))).join(" و ")}</span><span class="hint">بـ ${ar(rows[winners[0]].total)} نقطة</span></div>` : ""}
      ${hOpen ? hhoHtml(log, hRows) : many ? `<button class="btn ghost" id="hhMore">مين بطل الحروف للحين؟ 🏆</button>` : ""}
      ${isHost() ? `<p class="hint">اضغط على أي جواب: لو صح وتبي تلغيه يصير صفر، ولو الكلمة صح بس القاموس ما يعرفها اضغطها عشان تنقبل.</p>` : ""}
      <div class="htable">${ids.map(u => `<div class="hcard ${rows[u].win ? "win" : ""}">
        <div class="hc-top">${avatar(pname(u), prof(u)?.photo, 32)}<span class="nm" dir="ltr">${at(pname(u))}</span>${rows[u].win ? `<span class="hc-crown" aria-label="فايز">👑</span>` : ""}<span class="hc-tot">+${ar(rows[u].total)}</span></div>
        <div class="hc-ans">${hIdx(room.hx).map(i => {
          const c = HALL[i], a = rows[u].a[i] || "", p = rows[u].p[i] || 0, x = rej[u + "_" + i], nd = rows[u].nd?.[i], ok = acc[u + "_" + i];
          return `<button class="ha ${x ? "rej" : nd ? "nd" : p === 10 ? "p10" : p === 5 ? "p5" : "p0"}" ${isHost() && a ? `data-rej="${esc(u)}|${i}"` : "disabled"}>
            <span class="ha-c">${c}</span><span class="ha-a">${a ? esc(a) : "—"}</span><span class="ha-p">${nd ? "❓" : ok && p ? "✓" + ar(p) : ar(p)}</span></button>`;
        }).join("")}</div></div>`).join("")}</div>
      <ul class="hint hlegend"><li><b>١٠ نقاط</b>: صح ومحد كتبه غيرك</li><li><b>٥ نقاط</b>: صح بس فيه أحد كاتب نفسه، حتى لو بكتابة ثانية (جازان وجيزان)</li><li><b>❓</b>: الكلمة مو موجودة بالقاموس (ما تنحسب)</li><li><b>صفر</b>: فاضي أو ما يبدأ بالحرف</li></ul>
      <div class="field"><span class="label">النقاط</span>${scoreBoard(order())}</div>
      <div class="foot">${shareBtn()}${isHost() ? `<button class="btn" id="again">حرف جديد</button><button class="btn ghost" id="lobby">رجوع للغرفة</button>` : `<p class="hint center">المضيف يبدأ الجولة الجاية.</p>`}${leaveBtn()}</div></section>`;
    on("hhMore", "click", () => { ui.hhOpen = roomCode + room.round; render(false); V.querySelector(".ls-win")?.scrollIntoView({ block: "start", behavior: "smooth" }); });
    on("hhWa", "click", () => { const u = "https://wa.me/?text=" + encodeURIComponent(hhoShareText(log, hRows)), w = window.open(u, "_blank"); if (!w) location.href = u; });
    onAll("[data-rej]", b => { const [u, i] = b.dataset.rej.split("|"); toggleReject(u, Number(i)); });
    on("again", "click", startHhnj);
    on("lobby", "click", () => setRoom({ phase: "lobby" }));
  },

  uno() {
    const uno = unoState(); if (!uno) { V.innerHTML = `<div class="spinner"></div>`; return; }
    const myHand = secret?.round === room.round && secret.role === "uno" ? secret.hand : [];
    const ord = uno.order, n = ord.length, myI = ord.indexOf(me.uid);
    const turnU = ord[uno.turn], myTurn = turnU === me.uid && !uno.winner;
    const waiting = ui.unoWait === uno.v;
    if (ui.unoWait && ui.unoWait !== uno.v) ui.unoWait = null;
    // اللاعبين حول الطاولة بترتيب الدور بعدي
    const others = myI < 0 ? ord : [...ord.slice(myI + 1), ...ord.slice(0, myI)];
    const spots = seatSpots(others.length);
    const col = UCOLORS[uno.color];
    const canDraw = myTurn && uno.drew !== me.uid && !waiting;
    const playable = c => myTurn && !waiting && canPlay(c, uno.top, uno.color);
    const anyPlayable = myHand.some(playable);
    const tm = unoTimeLeft(uno);
    // كومة اللعب: آخر كم ورقة تحت بعض بزوايا عشوائية مثل الواقع
    if (!ui.unoTrail || ui.unoTrail.round !== room.round) ui.unoTrail = { round: room.round, list: [] };
    const tr = ui.unoTrail.list;
    if (!tr.length || tr[tr.length - 1].v !== uno.v && tr[tr.length - 1].c !== uno.top) tr.push({ c: uno.top, v: uno.v, r: ((uno.v * 47) % 34) - 17, x: ((uno.v * 29) % 14) - 7, y: ((uno.v * 13) % 10) - 5 });
    else if (tr[tr.length - 1].c === uno.top) tr[tr.length - 1].v = uno.v;
    if (tr.length > 4) tr.splice(0, tr.length - 4);
    const under = tr.slice(0, -1), topT = tr[tr.length - 1];
    // اليد على شكل مروحة مثل ما تمسك الأوراق
    const ORD = { r: 0, y: 1, g: 2, b: 3, w: 4 }, VO = v => "0123456789SRDWF".indexOf(v);
    const hand = myHand.map((c, i) => ({ c, i })).sort((p, q) => (ORD[cColor(p.c)] - ORD[cColor(q.c)]) || (VO(cVal(p.c)) - VO(cVal(q.c))));
    const hn = hand.length, HW = Math.min(V.clientWidth || 360, 520) - 24, step = hn > 1 ? Math.min(46, (HW - 74) / (hn - 1)) : 0, da = Math.min(5, 40 / Math.max(hn, 1));
    const fan = k => { const d = k - (hn - 1) / 2, r = d * da; return `--x:${(d * step).toFixed(1)}px;--r:${r.toFixed(2)}deg;--y:${(r * r * .12).toFixed(1)}px;z-index:${k + 1}`; };
    V.innerHTML = `<section class="uno">
      ${statusBar()}
      <div class="utable" style="--cur:${col.fill}">
        ${tableSVG(myLook().t)}
        ${others.map((u, i) => `<button class="useat ${u === turnU ? "turn" : ""} ${uno.flash === u ? "flash" : ""}" style="left:${spots[i][0]}%;top:${spots[i][1]}%" data-pf="${esc(u)}">
          ${prof(u) ? avF(prof(u), 40) : avatar(pname(u), "", 40)}<span class="us-n" dir="ltr">${esc(pname(u))}</span><span class="us-c">🃏 ${ar(uno.counts[u] || 0)}</span></button>`).join("")}
        <div class="ucenter">
          <button class="upile ${canDraw ? "go" : ""}" id="uDraw" ${canDraw ? "" : "disabled"} aria-label="اسحب ورقة">${cardSVG(null, myLook().b)}<span class="up-n">${ar(uno.deck)}</span></button>
          <div class="udisc" id="uDisc" aria-label="الورقة اللي فوق: ${esc(cardName(uno.top))}"><span class="ring"></span>${under.map(t => `<span class="ucard old" style="--r:${t.r}deg;--x:${t.x}px;--y:${t.y}px">${cardSVG(t.c)}</span>`).join("")}<span class="ucard top" data-v="${uno.v}" style="--r:${topT.r}deg;--x:${topT.x}px;--y:${topT.y}px">${cardSVG(uno.top)}</span></div>
        </div>
        <div class="udir ${uno.dir < 0 ? "rev" : ""}" aria-hidden="true">⟳</div>
      </div>
      <div class="ubar ${myTurn ? "mine" : ""}">
        <span class="ub-t">${uno.winner ? "" : myTurn ? (waiting ? "لحظة…" : uno.drew === me.uid ? "سحبت ورقة. العب ورقة أو عدّي" : anyPlayable ? "دورك! حط ورقة في الوسط 👇" : "دورك! ما عندك ورقة تنلعب، اسحب من الكومة") : `مو دورك، ننتظر ${at(pname(turnU))}`}</span>
        <span class="ub-col">${uno.winner ? "" : `<b class="usec ${tm.left <= 5 ? "hot" : ""}" id="uSec">⏱ ${ar(Math.ceil(tm.left))}</b>`}<i style="background:${col.fill}"></i>${col.name}</span>
      </div>
      ${uno.winner ? "" : `<div class="utime ${myTurn ? "mine" : ""}" aria-hidden="true"><i style="--s:${(tm.left / tm.dur).toFixed(3)};--d:${tm.left.toFixed(2)}s"></i></div>`}
      <p class="ulast">${esc(uno.last || "")}</p>
      ${isHost() ? "" : `<p class="hint center uhost" id="uHost" hidden>📵 يمكن المضيف طالع من اللعبة، الدور بيمشي أول ما يرجع</p>`}
      ${uno.flash && uno.flash !== me.uid ? `<div class="uno-call pop">أونو! 🔥 ${at(pname(uno.flash))}</div>` : uno.flash === me.uid ? `<div class="uno-call pop">أونو! 🔥 باقي لك ورقة</div>` : ""}
      <div class="uhand ${myTurn ? "" : "wait"}" id="uHand">${hand.map(({ c, i }, k) => `<button class="ucard ${playable(c) ? "ok" : myTurn ? "no" : ""}" style="${fan(k)}" data-card="${esc(c)}" data-i="${i}" ${playable(c) ? "" : "aria-disabled=\"true\""} aria-label="${esc(cardName(c))}">${cardSVG(c)}</button>`).join("")}</div>
      <p class="hint center">عندك ${ar(myHand.length)} ${myHand.length === 1 ? "ورقة" : "أوراق"}</p>
      <div class="foot">
        ${myTurn && uno.drew === me.uid && !waiting ? `<button class="btn ghost" id="uPass">عدّي</button>` : ""}
        ${leaveBtn()}
      </div></section>`;
    on("uDraw", "click", () => unoMove("draw"));
    on("uPass", "click", () => unoMove("pass"));
    unoTimerStart();
    const tryPlay = c => {
      if (!myTurn) { toast(uno.winner ? "انتهت اللعبة" : "مو دورك، ننتظر " + atn(pname(turnU))); return false; }
      if (waiting) return false;
      if (!playable(c)) { toast("هذي الورقة ما تنلعب على اللي في الوسط"); return false; }
      if (isWild(c)) unoPickColor(c); else unoMove("play", c);
      return true;
    };
    V.querySelectorAll("[data-card]").forEach(b => {
      b.addEventListener("click", () => { if (ui.unoDragged) { ui.unoDragged = false; return; } tryPlay(b.dataset.card); });
      unoDragCard(b, tryPlay);
    });
    onAll("[data-pf]", b => showProfile(b.dataset.pf));
  },

  unoend() {
    const uno = unoState() || {}, w = uno.winner;
    V.innerHTML = `<section>${statusBar()}
      <div class="card safe pop uwin"><span class="eyebrow">انتهت الجولة</span>
        ${w ? `${avatar(pname(w), prof(w)?.photo, 84)}<span class="big" dir="ltr">${at(pname(w))}</span><span class="hint">فاز بأونو روق 🏆</span>` : `<span class="big">انتهت</span>`}</div>
      <div class="field"><span class="label">الأوراق اللي بقت</span><div class="list">${(uno.order || []).filter(u => u !== w).map(u => `<div class="li">${avatar(pname(u), prof(u)?.photo, 32)}<span class="nm" dir="ltr">${at(pname(u))}</span><span class="tag">${ar(uno.counts?.[u] || 0)} ورقة</span></div>`).join("")}</div></div>
      <div class="field"><span class="label">النقاط</span>${scoreBoard(order())}</div>
      <div class="foot">${shareBtn()}${isHost() ? `<button class="btn" id="again">جولة جديدة</button><button class="btn ghost" id="lobby">رجوع للغرفة</button>` : `<p class="hint center">المضيف يبدأ الجولة الجاية.</p>`}${leaveBtn()}</div></section>`;
    on("again", "click", startUno);
    on("lobby", "click", () => setRoom({ phase: "lobby" }));
  },

  jak() {
    const g = jakState(); if (!g) { V.innerHTML = `<div class="spinner"></div>`; return; }
    const myHand = secret?.round === room.round && secret.role === "jak" ? secret.hand : [];
    const ord = g.order, mySeat = g.seats[me.uid], playing = mySeat != null;
    const turnU = ord[g.turn], myTurn = turnU === me.uid && g.winner == null;
    const waiting = ui.jWait === g.v; if (ui.jWait && ui.jWait !== g.v) ui.jWait = null;
    if (!ui.jk || ui.jk.v !== g.v || ui.jk.round !== room.round) ui.jk = { v: g.v, round: room.round, card: null, a: null, k: null };
    const J = ui.jk, live = myTurn && !waiting, burnMode = myTurn && g.burn?.u === me.uid;
    const movesOf = c => live && !burnMode ? jMoves(g, mySeat, c) : [];
    const anyMove = myHand.some(c => movesOf(c).length);
    if (J.card && !myHand.includes(J.card)) { J.card = null; J.a = null; J.k = null; }
    const L = J.card ? movesOf(J.card) : [], R7 = J.card && jRank(J.card) === "7", RJ = J.card && jRank(J.card) === "J";
    const ak = m => m.a.join(":"), bk = m => m.b.join(":");
    let cand = new Set(), steps = [];
    if (J.card && !J.a) L.forEach(m => { cand.add(ak(m)); if (m.t === "o") g.pos[m.a[0]].forEach((r, i) => r < 0 && cand.add(m.a[0] + ":" + i)); });
    else if (J.a) {
      const LA = L.filter(m => ak(m) === J.a);
      if (RJ) LA.forEach(m => cand.add(bk(m)));
      if (!R7 && !RJ) steps = LA.map(m => m.k).sort((a, b) => a - b);
      if (R7) { if (J.k == null) steps = [...new Set(LA.map(m => m.t === "7" ? m.k : 7))].sort((a, b) => a - b); else LA.filter(m => m.t === "7" && m.k === J.k).forEach(m => cand.add(bk(m))); }
    }
    // وين بتوصل كل كورة بالورقة المختارة
    const dests = J.card && (!J.a || (!R7 && !RJ)) ? L.filter(m => m.t !== "s" && m.t !== "7" && m.t !== "x" && (!J.a || ak(m) === J.a)).map(m => { const [s0, i0] = m.a, r0 = g.pos[s0][i0]; return [s0, m.t === "o" ? 0 : m.t === "b" ? (r0 - m.k + 76) % 76 : r0 + m.k]; }) : [];
    const rot = playing ? mySeat : 0;
    const { svg, now } = jBoard(g, { rot, cand, dests, left: playing ? jCtrl(g, mySeat) : null, pick: J.a, prev: ui.jPrev?.round === room.round ? ui.jPrev.p : {}, anim: (() => { const A = ui.jAnim; if (A?.round !== room.round || A.v !== g.v) { if (ui.jPrev?.round === room.round && ui.jPrev.v !== g.v) ui.jAnim = { round: room.round, v: g.v, pos: ui.jPrev.pos, prev: ui.jPrev.p, t0: performance.now() }; else return null; } return { pos: ui.jAnim.pos, prev: ui.jAnim.prev, t: (performance.now() - ui.jAnim.t0) / 1000 }; })(), top: g.top, turnSeat: g.winner == null ? g.seats[turnU] : null });
    ui.jPrev = { round: room.round, p: now, v: g.v, pos: JSON.parse(JSON.stringify(g.pos)) };
    // تخبيص وتوزيع (حركة مثل الواقع)
    const shufNow = g.shuf && ui.jShuf?.r === room.round && ui.jShuf.n !== g.shuf;
    const dealNow = ui.jDeal?.r === room.round && ui.jDeal.n !== g.deal || (ui.jDeal?.r !== room.round && g.deal === 1 && g.v <= 1);
    ui.jShuf = { r: room.round, n: g.shuf }; ui.jDeal = { r: room.round, n: g.deal };
    const tm = jakTimeLeft(g), ctrl = playing ? jCtrl(g, mySeat) : null;
    const tip = !myTurn ? (g.winner != null ? "" : g.burn?.u === turnU ? `🔥 ننتظر ${at(pname(turnU))} يختار ورقة يحرقها` : `مو دورك، ننتظر ${at(pname(turnU))}`)
      : waiting ? "لحظة…"
      : burnMode ? `🔥 ${at(pname(g.burn.by))} حرق عليك بالعشرة! اختار ورقة تحرقها`
      : !anyMove ? "ما عندك ولا حركة 😅 اختار ورقة تحرقها"
      : !J.card ? "دورك! اختار ورقة 👇"
      : J.a && !RJ && (!R7 || J.k == null) ? "كم خطوة لهالكورة؟"
      : R7 && J.a ? `اختار كورة ثانية تمشي الباقي (${ar(7 - J.k)})`
      : RJ && J.a ? "اختار كورة الخصم اللي تبي تبدّل معها"
      : RJ ? "اختار كورتك اللي تبي تبدّلها"
      : jRank(J.card) === "5" ? "اختار أي كورة تمشيها ٥"
      : `${jRank(J.card)}: ${jHelp(J.card)} · اختار الكورة`;
    const teamOf = u => jTeamOf(g, g.seats[u]);
    const hn = myHand.length, HW = Math.min(V.clientWidth || 360, 460) - 24, jstep = hn > 1 ? Math.min(70, (HW - 74) / (hn - 1)) : 0, jda = Math.min(6, 30 / Math.max(hn, 1));
    const jfan = k => { const d = k - (hn - 1) / 2, r = d * jda; return `--x:${(d * jstep).toFixed(1)}px;--r:${r.toFixed(2)}deg;--y:${(r * r * .12).toFixed(1)}px;z-index:${k + 1}`; };
    V.innerHTML = `<section class="jak gscreen">
      ${gameBar()}
      <div class="jstage"><div class="jboard">${svg}</div>${ord.map(u => { const s = g.seats[u], [bx, by] = jSpot(s, 0, -1, rot), ba = Math.atan2(by - 220, bx - 220) - Math.PI / 4, cx = Math.cos(ba) > 0, cy = Math.sin(ba) > 0, mate = ord.length === 4 && u !== me.uid && teamOf(u) === (playing ? teamOf(me.uid) : 0);
        return `<button class="jpod ${cy ? "bot" : "top"} ${cx ? "rt" : "lf"} ${u === turnU && g.winner == null ? "turn" : ""}" style="--c:${JCOL[s].fill}" data-pf="${esc(u)}">
          <span class="jring">${prof(u) ? avF(prof(u), 50) : avatar(pname(u), "", 50)}</span>
          ${g.cnt && u !== me.uid ? `<span class="jpbk">${Array.from({ length: g.cnt[u] ?? 0 }, () => jCardSVG(null)).join("")}</span>` : ""}
          <b class="jtag">${g.auto?.[u] ? "🤖 " : ""}${u === me.uid ? "أنت" : esc(pname(u))}${mate ? " 🤝" : ""} · 🏠${ar(jHomeCount(g, s))}</b></button>`; }).join("")}</div>
      ${ctrl != null && ctrl !== mySeat ? `<p class="jnote">خلّصت كوراتك 👑 الحين تلعب بكورات خويك</p>` : ""}
${g.auto?.[me.uid] ? `<div class="autobar">🤖 بوت يلعب عنك الحين <button class="btn small" id="autoBack">ارجع العب بنفسك</button></div>` : ""}
      <div class="ubar ${myTurn ? "mine" : ""}"><span class="jpile"><span class="jdeck ${shufNow ? "shuf" : ""}" title="الكومة">${jCardSVG(null)}${jCardSVG(null)}<b>${ar(g.deck ?? 0)}</b></span>${g.top ? jCardSVG(g.top, 'class="jtop"') : ""}</span><span class="ub-t">${tip}</span>${g.winner != null ? "" : `<b class="usec ${tm.left <= 8 ? "hot" : ""}" id="jSec">⏱ ${ar(Math.ceil(tm.left))}</b>`}</div>
      ${g.winner != null ? "" : `<div class="utime ${myTurn ? "mine" : ""}" aria-hidden="true"><i style="--s:${(tm.left / tm.dur).toFixed(3)};--d:${tm.left.toFixed(2)}s"></i></div>`}
      <p class="ulast">${esc(g.last || "")}</p>
      ${isHost() ? "" : `<p class="hint center uhost" id="jHost" hidden>📵 يمكن المضيف طالع من اللعبة، الدور بيمشي أول ما يرجع</p>`}
      ${playing ? `<div class="jdock">`+``:``}
      ${steps.length ? `<p class="jsteps-t">${R7 ? "كيف تقسم السبعة؟" : "كم تمشي؟"}</p><div class="jsteps">${steps.map(k => `<button class="chip" data-k="${k}">${ar(k)}${R7 && k === 7 ? " كلها" : ""}</button>`).join("")}<button class="chip ghost" data-k="x">إلغاء</button></div>` : ""}
      ${myTurn && !anyMove && J.card && !waiting ? `<button class="btn" id="jBurn">احرق هالورقة 🔥</button>` : ""}
      ${live && J.card && jRank(J.card) === "10" && !J.a ? `<button class="btn" id="jTen">🔥 احرق على ${esc(atn(pname(ord[(g.turn + 1) % ord.length])))} (يختار ورقة يحرقها ويروح دوره)</button><p class="hint center">أو اختار كورة تمشي ${ar(10)}</p>` : ""}
      ${playing ? `<div class="uhand jfan ${myTurn ? "" : "wait"}">${myHand.map((c, ci) => { const ok = movesOf(c).length > 0; return `<button style="${jfan(ci)};--i:${ci}" class="ucard jc ${dealNow ? "dealt" : ""} ${J.card === c ? "sel" : ""} ${myTurn && ok ? "ok" : myTurn && anyMove ? "no" : ""}" data-card="${esc(c)}" aria-label="${esc(jHelp(c))}">${jCardSVG(c)}<span class="jhint">${esc(jHelp(c))}</span></button>`; }).join("")}</div></div>` : `<p class="hint center">تتفرج 👀</p>`}
      <details class="jrules" hidden><summary>قوانين الجكارو باختصار</summary><ul>
        <li><b>A</b>: تطلّع كورة من البيت، أو تمشي ١ أو ١١</li>
        <li><b>K</b>: تطلّع كورة من البيت، أو تمشي ١٣</li>
        <li><b>٤</b>: ترجع ٤ خطوات لورا (حيلة: من خانة الطلعة ترجع وتصير قريب من الدار)</li>
        <li><b>٧</b>: تقسمها على كورتين (مثلاً ٣ + ٤)</li>
        <li><b>J</b>: تبدّل مكان كورتك مع كورة خصم (مو من البيت ولا الدار ولا خانة الطلعة)</li>
        <li><b>٥</b>: تحرك أي كورة على اللوح ٥ خطوات (كورتك أو كورة خويك أو الخصم)</li>
        <li><b>١٠</b>: تمشي ١٠، أو تحرق على اللي بعدك: يختار ورقة يحرقها ويروح دوره 🔥</li>
        <li><b>Q</b> = ١٢، والباقي بأرقامها</li>
        <li>لو وقفت على كورة خصم ترجعها البيت 💥</li>
        <li>اللي يدخّل كوراته كلها يلعب بكورات خويه، وأول فريق يدخّل الثمان يفوز 🏆</li></ul></details>
      </section>`;
    if (shufNow) toast("🔀 خلص الورق… تخبّص وتوزّع من جديد");
    else if (dealNow && g.deal > 1) toast("🃏 خلصت الأوراق، توزّعت ٤ جديدة");
    jakTimerStart(); requestAnimationFrame(fitGame);
    const send = m => { const c = J.card; ui.jk = { v: g.v, round: room.round, card: null, a: null, k: null }; jakMove("play", c, m); };
    onAll("[data-card]", b => {
      const c = b.dataset.card;
      if (!myTurn) return toast(g.winner != null ? "انتهت اللعبة" : "مو دورك، ننتظر @" + pname(turnU));
      if (waiting) return;
      if (anyMove && !movesOf(c).length) return toast("هالورقة ما لها حركة الحين");
      if (J.card === c) {
        if (!anyMove) { ui.jk.card = null; return jakMove("pass", c); }
        const ms = movesOf(c); if (ms.length === 1) return send(ms[0]);
        return toast("اختار الكورة اللي تبي تحركها 👆");
      }
      J.card = c; J.a = null; J.k = null; render(false);
    });
    V.querySelectorAll("[data-card]").forEach(b => {
      let sx = 0, sy = 0, r0 = null, gh = null;
      b.addEventListener("dragstart", e => e.preventDefault());
      b.addEventListener("touchstart", e => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; r0 = b.getBoundingClientRect(); gh = null; }, { passive: true });
      b.addEventListener("touchmove", e => {
        e.preventDefault();
        const t = e.touches[0], dx = t.clientX - sx, dy = t.clientY - sy;
        if (!gh) { if (Math.hypot(dx, dy) < 10) return; gh = document.createElement("div"); gh.className = "ughost"; gh.innerHTML = b.innerHTML; gh.style.cssText = `left:${r0.left}px;top:${r0.top}px;width:${r0.width}px;height:${r0.height}px`; document.body.appendChild(gh); }
        gh.style.transform = `translate(${dx}px,${dy}px) scale(1.1)`;
      }, { passive: false });
      b.addEventListener("touchend", e => {
        if (!gh) return;
        e.preventDefault(); gh.remove(); gh = null;
        const t = e.changedTouches[0], bd = V.querySelector(".jsvg")?.getBoundingClientRect();
        if (!bd || t.clientX < bd.left || t.clientX > bd.right || t.clientY < bd.top || t.clientY > bd.bottom) return;
        const c = b.dataset.card;
        if (!myTurn || waiting) return toast("مو دورك");
        if (anyMove && !movesOf(c).length) return toast("هالورقة ما لها حركة الحين");
        if (!anyMove) { ui.jk.card = null; return jakMove("pass", c); }
        J.card = c; J.a = null; J.k = null;
        const ms = movesOf(c); if (ms.length === 1) return send(ms[0]);
        render(false); toast("اختار الكورة اللي تبي تحركها 👆");
      });
      b.addEventListener("touchcancel", () => { if (gh) { gh.remove(); gh = null; } });
    });
    on("jBurn", "click", () => { const c = J.card; ui.jk.card = null; jakMove("pass", c); });
    on("jTen", "click", () => { const m = L.find(m => m.t === "x"); if (m) send(m); });
    onAll("[data-k]", b => {
      if (b.dataset.k === "x") { J.a = null; J.k = null; return render(false); }
      const k = +b.dataset.k;
      if (!R7) return send(L.find(m => ak(m) === J.a && m.t === "f" && m.k === k));
      if (k === 7) return send(L.find(m => ak(m) === J.a && m.t === "f"));
      J.k = k; render(false);
    });
    V.querySelectorAll(".jsvg [data-m]").forEach(el => el.addEventListener("click", () => {
      const key = el.dataset.m;
      if (!myTurn || waiting) return;
      if (!J.card) return toast(anyMove ? "اختار ورقة أول 👇" : "اختار ورقة تحرقها 👇");
      if (J.a === key && (J.k == null)) { J.a = null; return render(false); }
      if (J.a) {
        const m = L.find(m => ak(m) === J.a && m.b && bk(m) === key && (!R7 || m.k === J.k));
        if (m) return send(m);
        if (R7 && J.k != null) { J.k = null; }
        J.a = null;
      }
      const [s, i] = key.split(":").map(Number);
      let LA = L.filter(m => ak(m) === key);
      if (!LA.length && g.pos[s][i] < 0) LA = L.filter(m => m.t === "o" && m.a[0] === s);
      if (!LA.length) { render(false); return toast("هالكورة ما تقدر تتحرك بهالورقة"); }
      if (R7) { const ks = new Set(LA.map(m => m.t === "7" ? m.k : 7)); if (ks.size === 1 && ks.has(7)) return send(LA[0]); J.a = key; J.k = null; return render(false); }
      if (RJ) { J.a = key; return render(false); }
      if (LA.length > 1 && LA.every(m => m.t === "f")) { J.a = key; return render(false); } // الآس: ١ أو ١١
      send(LA[0]);
    }));
    onAll("[data-pf]", b => showProfile(b.dataset.pf));
  },

  bal() {
    const g = balState(); if (!g) { V.innerHTML = `<div class="spinner"></div>`; return; }
    const myHand = secret?.round === room.round && secret.role === "bal" ? balSort(g, secret.hand) : [];
    const ord = g.order, myK = ord.indexOf(me.uid), playing = myK >= 0, base = playing ? myK : 0;
    const turnU = ord[g.turn], myTurn = playing && g.turn === myK && g.winner == null && g.phase !== "res";
    const waiting = ui.bWait === g.v; if (ui.bWait && ui.bWait !== g.v) ui.bWait = null;
    if (!ui.bk || ui.bk.v !== g.v) ui.bk = { v: g.v, sel: null };
    const najdiOk = owns(prof(me.uid), "bk_najdi"), look = najdiOk ? store.get("balLook", "classic") : "classic", face = (c, a = "") => (look === "najdi" ? balFace : classicFace)(bRank(c), bSuit(c), a);
    const backS = a => look === "najdi" ? balBack(a) : RBACK;
    const ok = myTurn && g.phase === "play" && !waiting ? legal(g, myK, myHand) : [];
    const myT = playing ? teamOf(myK) : 0, us = g.score[myT], them = g.score[1 - myT];
    const spot = k => ["b", "r", "t", "l"][(k - base + 4) % 4];
    const seat = k => { const u = ord[k], sp = spot(k); return `<button class="bseat ${sp} ${k === g.turn && g.winner == null && g.phase !== "res" ? "turn" : ""} ${teamOf(k) === myT ? "mate" : ""}" data-pf="${esc(u)}" style="--c:${teamOf(k) === myT ? "#3ecf8e" : "#e0565b"}"><span class="jring">${prof(u) ? avF(prof(u), 50) : avatar(pname(u), "", 50)}${k === g.turn && g.winner == null && g.phase !== "res" ? `<svg class="btmr" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="28" style="animation-duration:${BAL_T}s;animation-delay:-${(BAL_T - tm.left).toFixed(1)}s"/></svg>` : ""}</span>${g.say?.k === k ? `<span class="bsay">${esc(g.say.t)}</span>` : ""}<b class="btag">${g.auto?.[u] ? "🤖 " : ""}${u === me.uid ? "أنت" : esc(pname(u))}${k === g.buyer ? " 🛒" : ""}${k === g.dealer ? " 🃏" : ""}</b>${sp !== "b" ? `<span class="bbk">${((n) => Array.from({ length: n }, (_, i) => `<i style="--r:${((i - (n - 1) / 2) * 14).toFixed(1)}deg">${backS()}</i>`).join(""))(Math.min(8, g.cnt?.[u] ?? 0))}</span>` : ""}</button>`; };
    const btKey = g.hand + "|" + g.tricks, flyNow = g.trick.length > 0 && (ui.btKey !== btKey || g.trick.length > (ui.btLen || 0));
    ui.btKey = btKey; ui.btLen = g.trick.length;
    const swKey = g.hand + "|" + g.tricks, swIdle = !g.trick.length && g.lastTrick && g.lastWin != null && ui.swDone !== swKey;
    if (swIdle) { ui.swDone = swKey; ui.swGo = null; setTimeout(() => { ui.swGo = swKey; document.querySelectorAll(".btc.old").forEach((el, i) => setTimeout(() => el.classList.add("go"), i * 70)); }, 650); }
    const swOn = !g.trick.length && g.lastWin != null && ui.swDone === swKey;
    const trick = (g.trick.length ? g.trick : g.lastTrick || []).map((x, i, arr) => `<span class="btc ${spot(x.k)} ${g.trick.length ? "" : "old"}${flyNow && g.trick.length && i === arr.length - 1 ? " fly" : ""}${swOn ? " sw-" + spot(g.lastWin) : ""}${swOn && ui.swGo === swKey ? " go" : ""}">${face(x.c)}</span>`).join("");
    const modeTxt = g.mode ? (g.mode === "sun" ? "☀️ صن" : "🃏 حكم " + SUIT_IC[g.trump]) + (g.mult === 5 ? " · ☕" : g.mult > 1 ? " · ✖️" + ar(g.mult) : "") + " · " + esc(atn(pname(ord[g.buyer]))) : g.phase === "bid2" ? "الشراء: الدور الثاني" : "الشراء";
    const tm = balTimeLeft(g);
    const bidding = g.phase === "bid1" || g.phase === "bid2";
    const tip = g.winner != null ? "" : g.phase === "res" ? "انتهت التوزيعة 🎉" : !myTurn ? `ننتظر ${esc(atn(pname(turnU)))}` : waiting ? "لحظة…" : bidding ? "دورك تشتري؟" : "دورك! العب ورقة 👇";
    const bidHead = t => `<div class="bbt"><span>${t}</span><b class="usec ${tm.left <= 5 ? "hot" : ""}" id="bSec">⏱ ${ar(Math.ceil(tm.left))}</b></div>`;
    const bidBtns = myTurn && bidding && !waiting ? `<div class="bbids">${bidHead("دورك تشتري؟")}<div class="bbr ${g.phase === "bid2" && !g.bid ? "many" : ""}">
      <button class="bbid" data-bid="pass">${g.phase === "bid2" ? "ولا" : "بس"}</button>
      <button class="bbid gold" data-bid="sun">صن</button>
      ${g.bid ? "" : g.phase === "bid1" ? `<button class="bbid gold" data-bid="hokm" data-s="${bSuit(g.shown)}">حكم ${SUIT_IC[bSuit(g.shown)]}</button>` : ["s", "h", "d", "c"].filter(s => s !== bSuit(g.shown)).map(s => `<button class="bbid gold" data-bid="hokm" data-s="${s}">حكم ${SUIT_IC[s]}</button>`).join("")}
      ${g.asked >= 2 && !g.bid ? `<button class="bbid" data-bid="ashkal">اشكل</button>` : ""}
</div></div>` : g.phase === "dbl" && myTurn && !waiting ? `<div class="bbids">${bidHead(["تدبّل؟", "ثري؟", "فور؟", "قهوة؟"][g.dbl?.s || 0])}<div class="bbr"><button class="bbid" data-dbl="0">بس</button><button class="bbid gold" data-dbl="1">${["دبل", "ثري", "فور", "قهوة ☕"][g.dbl?.s || 0]}</button></div></div>` : "";
    const res = g.res && (g.phase === "res" || g.winner != null) ? `<div class="bres bres2" dir="rtl" style="background:#0f0b1f;color:#f5ecd7;border-radius:18px;padding:14px;margin:8px auto;max-width:340px">
      <div style="display:flex;justify-content:space-between;font-size:12px;opacity:.7;margin-bottom:10px"><span>${g.res.mode === "sun" ? "صن" : "حكم"}</span><span>${g.res.buyer != null && teamOf(g.res.buyer) === myT ? "فريقنا اشترى" : "الخصم اشترى"}</span></div>
      <div style="display:grid;grid-template-columns:1fr 1px 1fr;align-items:center;padding:2px 4px 12px">
        <div style="text-align:center"><div style="font-size:12px;opacity:.6">لنا</div><div style="font-size:40px;font-weight:500;color:#f2b134;line-height:1">${ar(g.res.pts[myT])}</div></div>
        <div style="height:50px;background:#f5ecd726"></div>
        <div style="text-align:center"><div style="font-size:12px;opacity:.6">لهم</div><div style="font-size:40px;font-weight:500;line-height:1">${ar(g.res.pts[1 - myT])}</div></div>
      </div>
      <div style="background:#2a1a4f;border-radius:12px;overflow:hidden;font-size:14px">
        <div style="display:grid;grid-template-columns:1.2fr 1px 1fr 1px 1fr;align-items:center;padding:8px 12px;opacity:.6"><span>الفئة</span><span></span><span style="text-align:center">لنا</span><span></span><span style="text-align:center">لهم</span></div>
        ${[["الأكلات", g.res.ab?.[myT] ?? 0, g.res.ab?.[1 - myT] ?? 0], ["الأرض", g.res.land?.[myT] ?? 0, g.res.land?.[1 - myT] ?? 0], ["المشاريع", g.res.prj?.[myT] ?? 0, g.res.prj?.[1 - myT] ?? 0], ["الإبناط", g.res.ebn?.[myT] ?? 0, g.res.ebn?.[1 - myT] ?? 0]].map(([l, x, y]) => `<div style="display:grid;grid-template-columns:1.2fr 1px 1fr 1px 1fr;align-items:center;padding:10px 12px;border-top:1px solid #f5ecd714"><span>${l}</span><span style="height:18px;background:#f5ecd726"></span><b style="text-align:center;color:#f2b134">${ar(x)}</b><span style="height:18px;background:#f5ecd726"></span><b style="text-align:center">${ar(y)}</b></div>`).join("")}
        <div style="display:grid;grid-template-columns:1.2fr 1px 1fr 1px 1fr;align-items:center;padding:11px 12px;background:#f5ecd714;border-top:1px solid #f5ecd726"><span style="color:#f2b134">المجموع</span><span style="height:18px;background:#f5ecd726"></span><b style="text-align:center;color:#f2b134">${ar(g.res.pts[myT])}</b><span style="height:18px;background:#f5ecd726"></span><b style="text-align:center">${ar(g.res.pts[1 - myT])}</b></div>
      </div>
      ${g.res.note ? `<i style="display:block;font-size:12px;opacity:.7;margin-top:8px;text-align:center">${esc(g.res.note)}</i>` : ""}
      ${isHost() && g.phase === "res" ? `<button class="btn" id="bNext" style="width:100%;margin-top:12px;background:#f2b134;color:#2a1a4f;border-radius:14px">التوزيعة الجاية</button>` : ""}
    </div>` : "";
    const dealA = ui.bDealK !== g.hand + "|" + myHand.length && (myHand.length === 5 || (myHand.length === 8 && g.tricks === 0 && !g.trick.length)); ui.bDealK = g.hand + "|" + myHand.length;
    const hn = myHand.length, CWd = (V.clientWidth || 360) + 20, HSTEP = 40, htot = 84 + HSTEP * (hn - 1), hoff = Math.max(0, (CWd - htot) / 2);
    const fan = k => `--i:${k};--x:${(hoff + k * HSTEP - (CWd / 2 - 42)).toFixed(1)}px;--r:0deg;--y:0px;z-index:${k + 1}`;
    V.innerHTML = `<section class="bal gscreen">${gameBar(`<button class="gi" id="bSnd" aria-label="الصوت">${sndOn() ? "🔊" : "🔇"}</button><button class="gi" id="bLook" aria-label="شكل الورق">🎴</button>`)}
      <div class="btable">${tableSVG(myLook().t)}
        <div class="btop"><div class="bsc" id="bHist" role="button" aria-label="سجل الصكة"><div>لنا<b>${ar(us)}</b></div><div>لهم<b>${ar(them)}</b></div></div><span class="bmode">${modeTxt}</span><span class="hint">إلى ${ar(BAL_WIN)}</span></div>
        ${ord.map((u, k) => seat(k)).join("")}
        <div class="btrick">${bidding ? `<span class="bshown">${face(g.shown)}<i>ورقة الشراء</i></span>` : trick}</div>
        ${g.prj?.length && ui.prjOpenKey === g.hand + ":" + room.round && (g.tricks <= 2 || g.last?.includes("بلوت!")) ? `<span class="bprj">📣 ${g.prj.map(x => `${esc(pname(ord[x.k]))}: ${PRJ_AR[x.t]}`).join(" · ")}</span>` : ""}
        ${res}
        <p class="ulast">${esc((g.last || "").replace(/⟦(\d+)\|(\d+)⟧/g, (m, a, b) => { const [u, t] = myT ? [b, a] : [a, b]; return `لنا +${ar(+u)} / لهم +${ar(+t)}`; }))}</p>
      </div>
${g.auto?.[me.uid] ? `<div class="autobar">🤖 بوت يلعب عنك الحين <button class="btn small" id="autoBack">ارجع العب بنفسك</button></div>` : ""}
      ${bidBtns || `<div class="ubar ${myTurn ? "mine" : ""}"><span class="ub-t">${tip}</span>${g.winner != null ? "" : `<b class="usec ${tm.left <= 5 ? "hot" : ""}" id="bSec">⏱ ${ar(Math.ceil(tm.left))}</b>`}</div>`}
      
      ${playing && g.phase === "play" && g.winner == null ? (() => {
        const first = g.phase === "play" && g.tricks === 0 && !g.trick.some(x => x.k === myK);
        const my = first ? projects(g, myHand) : [];
        if (first && (!ui.bDec || ui.bDecH !== g.hand + ":" + room.round)) { ui.bDec = new Set(); ui.bDecH = g.hand + ":" + room.round; }
        if (g.tricks === 0 && myHand.length === 8 && ui.bKQh !== g.hand + ":" + room.round) { ui.bKQh = g.hand + ":" + room.round; ui.bBal = false; }
        if (g.tricks === 0 && myHand.length === 8) ui.bKQ = g.mode === "hokm" && myHand.includes("K" + g.trump) && myHand.includes("Q" + g.trump) ? g.hand + ":" + room.round : null;
        const balNow = g.phase === "play" && g.mode === "hokm" && ui.bKQ === g.hand + ":" + room.round && (myHand.includes("K" + g.trump) !== myHand.includes("Q" + g.trump));
        const cnt = t => my.filter(x => x.t === t).length;
        const chips = [["sira", "سرا"], ["50", "خمسين"], ["100", "مية"], ["400", "أربعمية"]].map(([t, nm]) => { const has = cnt(t) > 0, on = has && ui.bDec?.has(t); return `<button class="bpc ${has ? "has" : "dim"} ${on ? "on" : ""}" ${has ? `data-dec="${t}"` : "disabled"}>${nm}<i>${on ? ar(cnt(t)) : "0"}</i></button>`; }).join("") + (balNow ? `<button class="bpc has ${ui.bBal ? "on" : ""}" data-dec="baloot">بلوت<i>${ui.bBal ? "✓" : "0"}</i></button>` : "");
        const prjOk = my.length > 0 || balNow, sawaOn = myTurn && !waiting && g.phase === "play" && !g.trick.length && g.tricks >= 1 && g.tricks <= 6 && g.sawa === myK;
        return `<div class="bactbar">${ui.prjOpenKey === g.hand + ":" + room.round ? `<div class="bpcs">${chips}</div>` : ""}<div class="bab2"><button class="bab ${sawaOn ? "gold" : "dim"}" id="bSawa" ${sawaOn ? "" : "disabled"}>${sawaOn && ui.sawaArm === g.v ? "متأكد؟" : "سوا"}</button><button class="bab ${prjOk ? "hint" : "dim"}" id="bPrjAll">المشاريع</button><button class="bab ${g.phase === "play" && playing ? "" : "dim"}" id="bQayd">قيد</button></div></div>`;
      })() : ""}
      ${playing ? `<div class="uhand jfan bfan ${myTurn ? "" : "wait"} ${dealA ? "deal" : ""}">${myHand.map((c, ci) => `<button style="${fan(ci)}" class="ucard jc ${ui.bk.sel === c ? "sel" : ""} ${myTurn && g.phase === "play" ? (ok.includes(c) ? "ok" : "no") : ""}" data-bc="${esc(c)}">${face(c)}</button>`).join("")}</div>` : `<p class="hint center">تتفرج 👀</p>`}
      <details class="jrules" hidden><summary>قوانين البلوت باختصار</summary><ul>
        <li><b>الشراء</b>: صن ☀️ (بدون حكم) أو حكم بشكل ورقة الشراء، أو بس. الدور الثاني تقدر تحكم بأي شكل ثاني</li>
        <li><b>اشكل</b>: تشتري صن لخويك</li><li>لازم تلحق الشكل، وبالحكم لو ما عندك تقطع بالحكم (إلا لو خويك ماسك اللمّة)</li>
        <li><b>المشاريع</b> تنعلن تلقائي: سرا، خمسين، مية، أربعمية، بلوت</li><li>المشتري لازم يجيب أكثر من الخصم وإلا ينقهر، وأول فريق يوصل ${ar(BAL_WIN)} يفوز 🏆</li></ul></details>
      </section>`;
    balTimerStart(); requestAnimationFrame(fitGame);
    onAll("[data-dbl]", b => b.dataset.dbl === "1" ? balMove("play", "", { dbl: 1 }) : balMove("pass"));
    onAll("[data-bid]", b => {
      const x = b.dataset.bid;
      if (x === "pass") { ui.bPend = null; return balMove("pass"); }
      const key = x + "|" + (b.dataset.s || "") + "|" + g.v;
      if ((x === "hokm" || x === "sun") && ui.bPend !== key) { ui.bPend = key; return toast("اضغط مرة ثانية لتأكيد " + (x === "sun" ? "الصن" : "الحكم")); }
      ui.bPend = null;
      balMove("play", "", { bid: x, suit: b.dataset.s || "" });
    });
    V.querySelectorAll("[data-bc]").forEach(b => {
      const tap = c => {
        if (!myTurn || g.phase !== "play") return toast(g.phase === "play" ? "مو دورك" : "الحين وقت الشراء");
        ui.bk.sel = null; const dx = {}; if (ui.bDec?.size) dx.dec = [...ui.bDec]; if (ui.bBal && g.mode === "hokm" && bSuit(c) === g.trump && "KQ".includes(bRank(c))) dx.bal = 1; ui.bDec = null; return balMove("play", c, Object.keys(dx).length ? dx : undefined);
      };
      b.addEventListener("click", () => { if (ui.bDragged) return; tap(b.dataset.bc); });
      b.addEventListener("touchmove", e => e.preventDefault(), { passive: false });
      b.addEventListener("dragstart", e => e.preventDefault());
      let tsx = 0, tsy = 0, tr0 = null, tgh = null;
      b.addEventListener("touchstart", e => { const t = e.touches[0]; tsx = t.clientX; tsy = t.clientY; tr0 = b.getBoundingClientRect(); tgh = null; }, { passive: true });
      b.addEventListener("touchmove", e => {
        const t = e.touches[0], dx = t.clientX - tsx, dy = t.clientY - tsy;
        if (!tgh) { if (Math.hypot(dx, dy) < 10) return; tgh = document.createElement("div"); tgh.className = "ughost"; tgh.innerHTML = b.innerHTML; tgh.style.cssText = `left:${tr0.left}px;top:${tr0.top}px;width:${tr0.width}px;height:${tr0.height}px`; document.body.appendChild(tgh); }
        e.preventDefault(); tgh.style.transform = `translate(${dx}px,${dy}px) scale(1.1)`;
      }, { passive: false });
      b.addEventListener("touchend", e => {
        if (!tgh) return;
        const t = e.changedTouches[0]; tgh.remove(); tgh = null; ui.bDragged = true; setTimeout(() => ui.bDragged = false, 300);
        const tb = V.querySelector(".btable")?.getBoundingClientRect();
        if (tb && t.clientX > tb.left && t.clientX < tb.right && t.clientY > tb.top && t.clientY < tb.bottom) { ui.bk.sel = b.dataset.bc; tap(b.dataset.bc); }
      });
      b.addEventListener("touchcancel", () => { if (tgh) { tgh.remove(); tgh = null; } });
    });
    on("bQayd", "click", () => {
      if (g.phase !== "play" || !playing) return toast("القيد وقت اللعب بس");
      const opp = [(myK + 1) % 4, (myK + 3) % 4], types = g.mode === "hokm" ? [["cut", "قاطع: قطع الشكل وعنده منه"], ["kbr", "ما كبّر بالحكم وعنده أكبر"], ["dq", "ما دق بالحكم وعنده حكم"]] : [["cut", "قاطع: قطع الشكل وعنده منه"]];
      const q = { k: null, t: types.length === 1 ? types[0][0] : null };
      document.querySelector(".qsheet")?.remove();
      const el = document.createElement("div"); el.className = "qsheet";
      const draw = () => {
        el.innerHTML = `<div class="qbox" role="dialog" aria-label="سجّل قيد"><div class="qhd"><b>سجّل قيد</b><button class="qx" aria-label="إغلاق">✕</button></div>
          <div class="qlb">على مين؟</div><div class="qrow">${opp.map(k => `<button class="qopt ${q.k === k ? "on" : ""}" data-qk="${k}">${esc(atn(pname(ord[k])))}</button>`).join("")}</div>
          <div class="qlb">وش المخالفة؟</div><div class="qcol">${types.map(([t, n]) => `<button class="qopt ${q.t === t ? "on" : ""}" data-qt="${t}">${n}</button>`).join("")}</div>
          <button class="qgo" ${q.k != null && q.t ? "" : "disabled"}>تأكيد القيد</button>
          <div class="qnote">اللعبة تتحقق من الأوراق: صحيح ← الجولة كلها لفريقك · غلط ← الجولة كلها للخصم</div></div>`;
        el.querySelector(".qx").onclick = () => el.remove();
        el.querySelectorAll("[data-qk]").forEach(b => b.onclick = () => { q.k = +b.dataset.qk; draw(); });
        el.querySelectorAll("[data-qt]").forEach(b => b.onclick = () => { q.t = b.dataset.qt; draw(); });
        el.querySelector(".qgo").onclick = () => { if (q.k == null || !q.t) return; el.remove(); balMove("play", "", { qayd: { k: q.k, t: q.t } }); };
      };
      el.addEventListener("click", e => { if (e.target === el) el.remove(); });
      draw(); document.body.appendChild(el);
    });
    on("bPrjAll", "click", () => { const pk = g.hand + ":" + room.round; ui.prjOpenKey = ui.prjOpenKey === pk ? null : pk; const first = g.tricks === 0; if (!first) return render(false); const my = projects(g, myHand); ui.bDec = ui.bDec || new Set(); const all = my.every(x => ui.bDec.has(x.t)); my.forEach(x => all ? ui.bDec.delete(x.t) : ui.bDec.add(x.t)); if (V.querySelector('[data-dec="baloot"]')) ui.bBal = !all; render(false); });
    onAll("[data-dec]", b => { const t = b.dataset.dec; if (t === "baloot") ui.bBal = !ui.bBal; else { ui.bDec = ui.bDec || new Set(); ui.bDec.has(t) ? ui.bDec.delete(t) : ui.bDec.add(t); } render(false); });
    on("bNext", "click", () => balMove("play"));
    playSay(g); playFx(g, myT);
    on("bSawa", "click", () => { if (ui.sawaArm !== g.v) { ui.sawaArm = g.v; return render(false); } ui.sawaArm = null; balMove("play", "", { sawa: 1 }); });
    on("bHist", "click", () => { const h = g.hist || []; let a = 0, b = 0; const rows = h.map((x, i) => { a += x.p[myT]; b += x.p[1 - myT]; return `<tr><td>${ar(i + 1)}</td><td>${x.m === "sun" ? "صن" : "حكم"}${x.x === 5 ? " ☕" : x.x > 1 ? " ✖️" + ar(x.x) : ""}</td><td>${ar(x.p[myT])}</td><td>${ar(x.p[1 - myT])}</td><td class="hint">${ar(a)} / ${ar(b)}</td></tr>`; }).join(""); sheet(`<b class="pf-name">سجل الصكة 📋</b>${h.length ? `<div class="bhist"><table><tr><th>#</th><th>النوع</th><th>لنا</th><th>لهم</th><th>المجموع</th></tr>${rows}</table></div>` : `<p class="hint">ما خلصت ولا توزيعة للحين</p>`}<button class="btn" data-close>تمام</button>`); });
    on("bSnd", "click", () => { store.set("snd", sndOn() ? "0" : "1"); render(false); });
    on("bLook", "click", () => { if (!najdiOk) { toast("الورق النجدي من متجر روق 🛍️"); return IN_APP && !IAP_ON ? null : go("shop"); } store.set("balLook", look === "najdi" ? "classic" : "najdi"); render(false); });
    onAll("[data-pf]", b => showProfile(b.dataset.pf));
  },

  balend() {
    const g = balState() || {}, w = g.winner, team = w != null ? (g.order || []).filter((u, k) => teamOf(k) === w) : [];
    V.innerHTML = `<section>${statusBar()}
      <div class="card safe pop uwin"><span class="eyebrow">انتهى البلوت</span>
        ${w != null ? `<div class="jwin">${team.map(u => avatar(pname(u), prof(u)?.photo, 72)).join("")}</div><span class="big" dir="ltr">${team.map(u => at(pname(u))).join(" و ")}</span><span class="hint">فازوا بالبلوت 🏆 ${ar(g.score?.[w] || 0)} - ${ar(g.score?.[1 - w] || 0)}</span>` : `<span class="big">انتهى</span><span class="hint">${esc(g.last || "")}</span>`}</div>
      <div class="field"><span class="label">النقاط</span>${scoreBoard(order())}</div>
      <div class="foot">${shareBtn()}${isHost() ? `<button class="btn" id="again">صكّة جديدة</button><button class="btn ghost" id="lobby">رجوع للغرفة</button>` : `<p class="hint center">المضيف يبدأ الجولة الجاية.</p>`}${leaveBtn()}</div></section>`;
    on("again", "click", startBal);
    on("lobby", "click", () => setRoom({ phase: "lobby" }));
  },

  dom() {
    const g = domState(); if (!g) { V.innerHTML = `<div class="spinner"></div>`; return; }
    const ord = g.order, n = ord.length, myK = ord.indexOf(me.uid), playing = myK >= 0;
    const myHand = playing && secret?.round === room.round && secret.role === "dom" ? [...secret.hand].sort((a, b) => dA(a) - dA(b) || dB(a) - dB(b)) : [];
    const turnU = ord[g.turn], myTurn = turnU === me.uid && g.winner == null && g.phase === "play";
    const waiting = ui.dWait === g.v; if (ui.dWait && ui.dWait !== g.v) ui.dWait = null;
    if (!ui.dk || ui.dk.v !== g.v || ui.dk.round !== room.round) ui.dk = { v: g.v, round: room.round, sel: null };
    const live = myTurn && !waiting, ms = live ? dMoves(g, myHand) : [], okSet = new Set(ms.map(m => m.t));
    if (ui.dk.sel && !okSet.has(ui.dk.sel)) ui.dk.sel = null;
    const sides = ui.dk.sel ? ms.filter(m => m.t === ui.dk.sel).map(m => m.s) : null;
    const myTeam = playing ? dTeamOf(g, myK) : 0, tm = domTimeLeft(g);
    // النتيجة فوق: فريقنا ضد الخصم (أو كل واحد لحاله في لعبة الاثنين)
    const teamLbl = t => g.duo ? (ord[t] === me.uid ? "أنت" : esc(pname(ord[t]))) : t === myTeam && playing ? "فريقك" : playing ? "الخصم" : "فريق " + esc(pname(ord[t]));
    const score = `<div class="dsc">${[myTeam, 1 - myTeam].map(t => `<span class="dsc-t ${t === myTeam && playing ? "me" : ""}"><small>${teamLbl(t)}</small><b>${ar(g.sc[t] || 0)}</b></span>`).join(`<span class="dsc-to">لين ${ar(DOM_WIN)}</span>`)}</div>`;
    // اللاعبين حول الطاولة: بترتيب الدور يبدأ من اللي بعدك
    const others = playing ? Array.from({ length: n - 1 }, (_, i) => ord[(myK + 1 + i) % n]) : ord;
    const seat = u => { const k = ord.indexOf(u), mate = n === 4 && playing && u !== me.uid && dTeamOf(g, k) === myTeam;
      return `<button class="dseat ${u === turnU && g.phase === "play" && g.winner == null ? "turn" : ""} ${mate ? "mate" : ""}" data-pf="${esc(u)}"><span class="dring">${prof(u) ? avF(prof(u), 40) : avatar(pname(u), "", 40)}</span><b>${g.auto?.[u] ? "🤖 " : ""}${esc(pname(u))}${mate ? " 🤝" : ""}</b><span class="dcnt">${Array.from({ length: Math.min(7, g.cnt?.[k] ?? 0) }, () => "<i></i>").join("")}<em>${ar(g.cnt?.[k] ?? 0)}</em></span></button>`; };
    const r = g.res;
    const resBox = g.phase === "res" && r ? `<div class="dres pop"><b>${esc(dResText(g, u => atn(pname(u))))}</b>
      <div class="dres-h">${ord.map((u, k) => `<span><small>${u === me.uid ? "أنت" : esc(pname(u))}: <b>${ar(handSum(r.hands[k]))}</b></small><i>${(r.hands[k] || []).map(t => dTileSVG(t)).join("") || "✔️"}</i></span>`).join("")}</div>
      ${g.winner == null ? `<small class="hint">الجولة الجاية تبدأ بعد شوي…</small>` : ""}</div>` : "";
    const tip = g.winner != null ? "" : g.phase === "res" ? "خلصت الجولة" : !myTurn ? `ننتظر ${at(pname(turnU))}` : waiting ? "لحظة…"
      : !ms.length ? "ما عندك قطعة تركب 😅 قول باس" : ui.dk.sel ? "وين تحطها؟ اختار الطرف 👆" : g.first && !g.c ? `دورك! ابدأ بالـ ${dTn(g.first)}` : "دورك! اختار قطعة تتوهج 👇";
    V.innerHTML = `<section class="dom gscreen">
      ${gameBar()}
      ${score}
      <div class="dseats">${others.map(seat).join("")}</div>
      <div class="dtable">${dBoardSVG(g, { sides })}</div>
      ${resBox}
      ${g.auto?.[me.uid] ? `<div class="autobar">🤖 بوت يلعب عنك الحين <button class="btn small" id="autoBack">ارجع العب بنفسك</button></div>` : ""}
      <div class="ubar ${myTurn ? "mine" : ""}"><span class="ub-t">${tip}</span>${g.winner != null ? "" : `<b class="usec" id="dSec">⏱ ${ar(Math.ceil(tm.left))}</b>`}</div>
      ${g.winner != null || g.phase !== "play" ? "" : `<div class="utime ${myTurn ? "mine" : ""}" aria-hidden="true"><i style="--s:${(tm.left / tm.dur).toFixed(3)};--d:${tm.left.toFixed(2)}s"></i></div>`}
      <p class="ulast">${esc(g.last || "")}</p>
      ${isHost() ? "" : `<p class="hint center uhost" id="dHost" hidden>📵 يمكن المضيف طالع من اللعبة، الدور بيمشي أول ما يرجع</p>`}
      ${playing ? `<div class="dhand ${myTurn ? "" : "wait"}">${myHand.map(t => `<button class="dtl ${okSet.has(t) ? "ok" : myTurn && ms.length ? "no" : ""} ${ui.dk.sel === t ? "sel" : ""}" data-t="${t}" aria-label="${dTn(t)}">${dTileSVG(t, okSet.has(t))}</button>`).join("")}</div>
        ${myTurn && !ms.length && !waiting ? `<button class="btn dpass" id="dPass">باس ✋</button>` : ""}` : `<p class="hint center">تتفرج 👀</p>`}
      <details class="jrules" hidden><summary>قوانين الضومنة</summary><ul>
        <li>٢٨ قطعة، كل لاعب ياخذ ٧. الأربعة فريقين: شريكك قدامك 🤝</li>
        <li>أول جولة يبدأ اللي معه أكبر دوبل، وبعدها يبدأ الفايز</li>
        <li>تركّب قطعة رقمها يطابق أحد الطرفين، وإذا ما عندك تقول «باس»</li>
        <li>اللي يخلّص قطعه ياخذ فريقه مجموع نقاط اللي باقي عند الخصم</li>
        <li>لو تسكّرت (الكل باس) يفوز الأقل نقاط وياخذ نقاط الخصم</li>
        <li>أول فريق يوصل ${ar(DOM_WIN)} يفوز 🏆</li></ul></details>
    </section>`;
    domTimerStart(); requestAnimationFrame(fitGame);
    const send = m => { ui.dk.sel = null; domMove("play", m.t, m.s); };
    onAll("[data-t]", b => {
      const t = b.dataset.t;
      if (!myTurn) return toast(g.phase === "res" ? "خلصت الجولة، الجاية تبدأ بعد شوي" : "مو دورك، ننتظر @" + pname(turnU));
      if (waiting) return;
      if (!okSet.has(t)) return toast(ms.length ? "هالقطعة ما تركب الحين" : "ما عندك قطعة تركب، قول باس");
      const mm = ms.filter(m => m.t === t);
      if (mm.length === 1) return send(mm[0]);
      ui.dk.sel = ui.dk.sel === t ? null : t; render(false);
    });
    onAll(".dhit", el => { const s = el.dataset.side, m = ms.find(x => x.t === ui.dk.sel && x.s === s); if (m) send(m); });
    on("dPass", "click", () => domMove("pass"));
  },

  domend() {
    const g = domState() || { order: [], sc: [0, 0] }, w = g.winner, ord = g.order || [];
    const team = w != null ? ord.filter((u, k) => dTeamOf(g, k) === w) : [];
    V.innerHTML = `<section>${statusBar()}
      <div class="card safe pop uwin"><span class="eyebrow">انتهت الضومنة</span>
        ${w != null ? `<div class="jwin">${team.map(u => avatar(pname(u), prof(u)?.photo, 72)).join("")}</div><span class="big" dir="ltr">${team.map(u => at(pname(u))).join(" و ")}</span><span class="hint">${team.length > 1 ? "فازوا" : "فاز"} بالضومنة 🏆🁫</span>` : `<span class="big">انتهت</span><span class="hint">${esc(g.last || "")}</span>`}</div>
      <div class="field"><span class="label">نقاط الضومنة (لين ${ar(DOM_WIN)})</span><div class="list">${(g.duo ? [0, 1] : [0, 1]).map(t => `<div class="li"><span class="nm">${esc(dTeamName(g, t, u => pname(u)))}</span><span class="tag">${ar(g.sc?.[t] || 0)}${t === w ? " 🏆" : ""}</span></div>`).join("")}</div></div>
      <div class="field"><span class="label">النقاط</span>${scoreBoard(order())}</div>
      <div class="foot">${shareBtn()}${isHost() ? `<button class="btn" id="again">لعبة جديدة</button><button class="btn ghost" id="lobby">رجوع للغرفة</button>` : `<p class="hint center">المضيف يبدأ الجولة الجاية.</p>`}${leaveBtn()}</div></section>`;
    on("again", "click", startDom);
    on("lobby", "click", () => setRoom({ phase: "lobby" }));
  },

  jakend() {
    const g = jakState() || {}, w = g.winner;
    const team = w != null ? (g.order || []).filter(u => jTeamOf(g, g.seats[u]) === w) : [];
    V.innerHTML = `<section>${statusBar()}
      <div class="card safe pop uwin"><span class="eyebrow">انتهت الجولة</span>
        ${w != null ? `<div class="jwin">${team.map(u => avatar(pname(u), prof(u)?.photo, 72)).join("")}</div><span class="big" dir="ltr">${team.map(u => at(pname(u))).join(" و ")}</span><span class="hint">${team.length > 1 ? "فازوا" : "فاز"} بالجكارو 🏆🎲</span>` : `<span class="big">انتهت</span><span class="hint">${esc(g.last || "")}</span>`}</div>
      <div class="field"><span class="label">الكورات اللي دخلت الدار</span><div class="list">${(g.order || []).map(u => `<div class="li">${avatar(pname(u), prof(u)?.photo, 32)}<span class="nm" dir="ltr">${at(pname(u))}</span><span class="tag" style="color:${JCOL[g.seats[u]]?.fill}">🏠 ${ar(jHomeCount(g, g.seats[u]))}/${ar(4)}</span></div>`).join("")}</div></div>
      <div class="field"><span class="label">النقاط</span>${scoreBoard(order())}</div>
      <div class="foot">${shareBtn()}${isHost() ? `<button class="btn" id="again">جولة جديدة</button><button class="btn ghost" id="lobby">رجوع للغرفة</button>` : `<p class="hint center">المضيف يبدأ الجولة الجاية.</p>`}${leaveBtn()}</div></section>`;
    on("again", "click", startJak);
    on("lobby", "click", () => setRoom({ phase: "lobby" }));
  },

  mq() {
    const ps = roundPlayers(), mine = votes[me.uid]?.round === room.round ? votes[me.uid].target : null;
    V.innerHTML = `<section>${statusBar()}
      <div class="card prompt pop" style="min-height:180px"><span class="eyebrow">مين أكثر واحد…</span><span class="mid">${esc(room.prompt)}؟</span>
      <span class="hint">صوّتوا ${ar(votedCount())} من ${ar(ps.length)}</span></div>
      ${ps.includes(me.uid) ? voteList(ps, mine) : `<p class="hint">انتظر السؤال الجاي.</p>`}
      <div class="foot">${isHost() ? `<button class="btn" id="reveal">اكشف النتيجة</button>` : ""}${leaveBtn()}</div></section>`;
    on("reveal", "click", e => { if (votedCount() < ps.length && !confirmTap(e.currentTarget, "باقي ناس ما صوتوا، اكشف؟")) return; revealMost(); });
  },

  mresult() {
    const ps = roundPlayers(), tally = room.result?.tally || {};
    const max = Math.max(0, ...Object.values(tally));
    const tops = ps.filter(u => max > 0 && tally[u] === max);
    // كل ٥ أسئلة تطلع الألقاب لحالها، وقبلها من الزر
    const log = moKeep(tops), rows = moRows(log), now = log.find(x => x.r === room.round), many = log.length > 1 && rows.length > 0;
    const open = many && (now?.n % 5 === 0 || ui.moOpen === room.round);
    V.innerHTML = `<section>${statusBar()}
      <div class="card prompt pop" style="min-height:180px"><span class="eyebrow">${esc(room.prompt)}؟</span>
      <span class="big" dir="ltr">${tops.length ? tops.map(u => at(pname(u))).join(" و ") : "محد"}</span></div>
      ${tallyList(tally, ps)}
      ${open ? moHtml(rows) : many ? `<button class="btn ghost" id="moMore">ألقاب الشلة للحين 👑</button>` : ""}
      <div class="foot">${shareBtn()}${isHost() ? `<button class="btn" id="again">سؤال ثاني</button><button class="btn ghost" id="lobby">رجوع للغرفة</button>` : `<p class="hint center">المضيف يجيب السؤال الجاي.</p>`}
      ${leaveBtn()}</div></section>`;
    on("moMore", "click", () => { ui.moOpen = room.round; render(false); V.querySelector(".ls-win")?.scrollIntoView({ block: "start", behavior: "smooth" }); });
    on("moWa", "click", () => { const u = "https://wa.me/?text=" + encodeURIComponent(ltShareText(rows, r => r.nm)), w = window.open(u, "_blank"); if (!w) location.href = u; });
    on("again", "click", startMost);
    on("lobby", "click", () => setRoom({ phase: "lobby" }));
  },

  // ---------- مين قالها؟ ----------
  wq() {
    const ps = roundPlayers(), inRound = ps.includes(me.uid), sent = ui.wSent === room.round;
    V.innerHTML = `<section>${statusBar()}
      <div class="card prompt pop" style="min-height:170px"><span class="eyebrow">مين قالها؟ · اكتب جوابك بالسر 🤫</span><span class="mid">${esc(room.prompt)}</span></div>
      ${inRound ? (sent ? `<div class="card safe" style="min-height:120px"><span class="mid">انرسل جوابك ✓</span><span class="hint">لا تقول لأحد وش كتبت 😏</span></div>
        <button class="btn ghost" id="wEdit">عدّل جوابي</button>`
        : `<form class="wform" id="wF" autocomplete="off"><textarea class="txt" id="wIn" rows="3" maxlength="100" dir="auto" placeholder="اكتب جوابك هنا…"></textarea>
          <button class="btn">أرسل جوابي</button></form><p class="hint">اكتب بأسلوب ما يفضحك، أو قلّد أسلوب واحد ثاني 😉</p>`)
        : `<p class="hint">دخلت بعد بداية الجولة، انتظر الجولة الجاية.</p>`}
      <p class="hint center">كتب ${ar(room.wDone || 0)} من ${ar(ps.length)}</p>
      <div class="foot">${isHost() ? `<button class="btn ghost" id="wNow">اكشف الأجوبة الحين</button>` : ""}${leaveBtn()}</div></section>`;
    if (ui.wDraft && ui.wDraft.round === room.round) { const t = document.getElementById("wIn"); if (t && !t.value) t.value = ui.wDraft.t; }
    on("wIn", "input", e => ui.wDraft = { round: room.round, t: e.target.value });
    on("wF", "submit", async e => {
      e.preventDefault();
      const t = cleanMsg(document.getElementById("wIn").value).slice(0, 100);
      if (!t) return toast("اكتب جوابك أول");
      if (botBad(t)) { await botWarn(t); return; }
      if (await submitPriv({ text: t })) { ui.wSent = room.round; render(false); }
    });
    on("wEdit", "click", () => { ui.wSent = 0; render(false); });
    on("wNow", "click", e => { if ((room.wDone || 0) < ps.length && !confirmTap(e.currentTarget, "باقي ناس ما كتبوا، اكشف؟")) return; whoReveal(); });
  },

  wv() {
    const ps = roundPlayers(), list = room.wlist || [], i = room.wi || 0, inRound = ps.includes(me.uid);
    const vs = whoVotes(), mine = vs[me.uid] || null, rev = room.wshow ? (room.wrev || [])[i] : null;
    V.innerHTML = `<section>${statusBar()}
      <div class="who-n">${list.map((_, k) => `<i class="${k < i ? "done" : k === i ? "cur" : ""}"></i>`).join("")}</div>
      <div class="card prompt who-card pop" style="min-height:200px"><span class="eyebrow">${esc(room.prompt)}</span>
        <span class="mid">«${esc(censor(list[i] || ""))}»</span>
        <span class="hint">جواب ${ar(i + 1)} من ${ar(list.length)}</span></div>
      ${rev ? `<div class="card safe pop who-rev" style="min-height:120px"><span class="eyebrow">كتبها</span>
          <span class="big" dir="ltr">${at(pname(rev.a))}</span>
          <span class="hint">${rev.right.length ? `عرفوها: ${rev.right.map(atL).join("، ")} (+١)` : "ما أحد عرفها!"}${rev.fooled ? ` · وقّع ${ar(rev.fooled)} (+${ar(rev.fooled)} له)` : ""}</span></div>`
        : `<div><h2>مين كتب هالجواب؟</h2><p class="lead">صوّتوا ${ar(Object.keys(vs).length)} من ${ar(ps.length)}</p></div>
          ${inRound ? voteList(ps.filter(u => u !== me.uid), mine) : `<p class="hint">انتظر الجولة الجاية.</p>`}`}
      <div class="foot">${isHost() ? (rev ? `<button class="btn" id="wNext">${i + 1 >= list.length ? "النتيجة النهائية" : "الجواب الجاي"}</button>` : `<button class="btn danger" id="wShow">اكشف مين كتبها</button>`) : ""}${leaveBtn()}</div></section>`;
    on("wShow", "click", e => { if (Object.keys(vs).length < ps.length && !confirmTap(e.currentTarget, "باقي ناس ما صوتوا، اكشف؟")) return; whoShow(); });
    on("wNext", "click", whoNext);
  },

  wres() {
    const list = room.wlist || [], rev = room.wrev || [], fun = whoFun(), can = roundPlayers().includes(me.uid);
    V.innerHTML = `<section>${statusBar()}
      <div class="row-h"><h2>مين قالها؟ النتيجة</h2></div>
      <p class="lead">${esc(room.prompt)}</p>
      <div class="field"><span class="label">${can ? "وش أطرف جواب؟ 😂 اضغط عليه" : "أطرف جواب 😂"}${fun.n ? ` · صوّت ${ar(fun.n)}` : ""}</span><div class="lw-list">${list.map((t, k) => { const own = rev[k]?.a === me.uid; return `<button class="lw-r wf${fun.top.includes(k) ? " top" : ""}" data-wf="${k}" aria-pressed="${fun.mine === k}" ${!can || own ? "disabled" : ""}><span class="lw-t" dir="auto">«${esc(censor(t))}»</span><span class="lw-n"><b dir="ltr">${rev[k] ? at(pname(rev[k].a)) : "؟"}</b>${fun.cnt[k] ? `<small>😂 ${ar(fun.cnt[k])}</small>` : own ? `<small class="own">جوابك</small>` : ""}</span></button>`; }).join("")}</div></div>
      ${room.public ? "" : `<button class="lob-wa d-wa ls-wa" id="wWa"><i>${ICO_WA}</i><span><b>أرسل الأجوبة بالواتساب</b><small>${refOk() ? "لقروب الشلة · وكل واحد جديد = VIP أسبوع لك 👑" : "لقروب الشلة، والرابط يفتح اللعب على طول"}</small></span></button>`}
      <div class="field"><span class="label">النقاط</span>${scoreBoard(order())}</div>
      <div class="foot">${shareBtn()}${isHost() ? `<button class="btn" id="again">سؤال جديد</button><button class="btn ghost" id="lobby">رجوع للغرفة</button>` : `<p class="hint center">المضيف يبدأ الجولة الجاية.</p>`}${leaveBtn()}</div></section>`;
    onAll("[data-wf]", b => { if (fun.mine !== +b.dataset.wf) vote("b" + b.dataset.wf); });
    on("wWa", "click", () => { const u = "https://wa.me/?text=" + encodeURIComponent(whoShareText()), x = window.open(u, "_blank"); if (!x) location.href = u; });
    on("again", "click", startWho);
    on("lobby", "click", () => setRoom({ phase: "lobby" }));
  },

  // ---------- صح ولا خطأ ----------
  tw() {
    const teller = room.teller, mineTurn = teller === me.uid, sent = ui.tSent === room.round;
    V.innerHTML = `<section>${statusBar()}
      ${mineTurn ? (sent ? `<div class="card safe pop"><span class="mid">انرسلت ✓</span><span class="hint">ننتظر تطلع للكل…</span></div>`
        : `<div><h2>دورك! 🎤</h2><p class="lead">اكتب شي عن نفسك، صح أو كذب، وخلهم يخمّنون.</p></div>
        <form class="wform" id="tF" autocomplete="off">
          <div class="row"><button type="button" class="btn ghost" id="tIdea">💡 ما جاتك فكرة؟</button></div>
          <p class="hint" id="tIdeaT" ${ui.tIdea?.round === room.round ? "" : "hidden"}>قول شي عن: <b>${esc(ui.tIdea?.round === room.round ? ui.tIdea.t : "")}</b></p>
          <textarea class="txt" id="tIn" rows="3" maxlength="120" dir="auto" placeholder="مثال: مرة نمت بالمطار يومين"></textarea>
          <p class="hint">وش الصدق؟ اختر عشان ترسل:</p>
          <div class="row"><button type="button" class="btn good" data-truth="1">صح ✅</button><button type="button" class="btn danger" data-truth="0">كذب ❌</button></div>
        </form>`)
      : `<div class="card prompt pop"><span class="eyebrow">صح ولا خطأ</span><span class="big" dir="ltr">${at(pname(teller))}</span><span class="hint">يكتب شي عن نفسه الحين… ✍️</span></div>`}
      <div class="foot">${isHost() && !mineTurn ? `<button class="btn ghost" id="tSkip">${atL(teller)} تأخر؟ اللي بعده</button>` : ""}${leaveBtn()}</div></section>`;
    if (ui.tDraft && ui.tDraft.round === room.round) { const t = document.getElementById("tIn"); if (t && !t.value) t.value = ui.tDraft.t; }
    on("tIn", "input", e => ui.tDraft = { round: room.round, t: e.target.value });
    on("tIdea", "click", () => { ui.tIdea = { round: room.round, t: fresh("tfi", TFIDEA) }; const h = document.getElementById("tIdeaT"); if (h) { h.hidden = false; h.querySelector("b").textContent = ui.tIdea.t; } document.getElementById("tIn")?.focus(); });
    onAll("[data-truth]", async b => {
      const t = cleanMsg(document.getElementById("tIn").value).slice(0, 120);
      if (!t) return toast("اكتب الجملة أول");
      if (botBad(t)) { await botWarn(t); return; }
      b.disabled = true;
      if (await submitPriv({ text: t, truth: b.dataset.truth === "1" })) { ui.tSent = room.round; render(false); } else b.disabled = false;
    });
    on("tSkip", "click", e => { if (confirmTap(e.currentTarget, "متأكد؟")) startTf(); });
  },

  tv() {
    const ps = roundPlayers(), teller = room.teller, voters = ps.filter(u => u !== teller);
    const my = votes[me.uid]?.round === room.round ? votes[me.uid].target : null;
    const n = voters.filter(u => votes[u]?.round === room.round).length;
    V.innerHTML = `<section>${statusBar()}
      <div class="card prompt pop tf-card"><span class="eyebrow">${atL(teller)} يقول:</span><span class="mid">«${esc(censor(room.tText))}»</span></div>
      ${teller === me.uid ? `<p class="hint center">خلهم يصوتون 😏 لا تفضح نفسك بوجهك</p>`
        : ps.includes(me.uid) ? `<div class="tf-btns"><button class="tfb t" data-tv="t" aria-pressed="${my === "t"}">صح ✅</button><button class="tfb f" data-tv="f" aria-pressed="${my === "f"}">كذب ❌</button></div>`
        : `<p class="hint">انتظر الجولة الجاية.</p>`}
      <p class="hint center">صوّت ${ar(n)} من ${ar(voters.length)}</p>
      <div class="foot">${isHost() ? `<button class="btn danger" id="tShow">اكشف</button>` : ""}${leaveBtn()}</div></section>`;
    onAll("[data-tv]", b => vote(b.dataset.tv));
    on("tShow", "click", e => { if (n < voters.length && !confirmTap(e.currentTarget, "باقي ناس ما صوتوا، اكشف؟")) return; tfReveal(); });
  },

  tres() {
    const r = room.result || {}; tfoKeep();
    // بعد كل لفة (دور آخر لاعب) تطلع الألقاب لحالها، وقبلها من الزر
    const rows = tfoRows(), k = tfTop(rows), told = rows.reduce((n, x) => n + x.t, 0), lap = room.tTurn === (room.roundPlayers || []).length - 1;
    const open = told > 1 && (lap || ui.tfOpen === room.round), nms = a => a.length > 3 ? `${ar(a.length)} لاعبين` : lAnd(a.map(x => atL(x.i)));
    V.innerHTML = `<section>${statusBar()}
      <div class="card ${r.truth ? "safe" : "imposter"} pop tf-card"><span class="eyebrow">${atL(room.teller)} قال:</span>
        <span class="mid">«${esc(censor(room.tText))}»</span><span class="big">${r.truth ? "صح ✅" : "كذب ❌"}</span></div>
      <div class="field"><span class="label">عرفوها (+١)</span><p class="lead">${r.right?.length ? r.right.map(atL).join("، ") : "ولا أحد 😅"}</p></div>
      ${r.wrong?.length ? `<div class="field"><span class="label">انخدعوا (+${ar(r.wrong.length)} لـ ${atL(room.teller)})</span><p class="lead">${r.wrong.map(atL).join("، ")}</p></div>` : ""}
      ${open ? `<div class="card word pop ls-win"><span class="eyebrow">أقوى ممثل 🎭</span><span class="mid">${k.act.length ? nms(k.act) : "محد قدر يخدعكم 😅"}</span>${k.act.length ? `<span class="hint">+${ar(k.f)} من اللي انخدعوا${k.act.length > 1 ? " لكل واحد" : ""}</span>` : ""}</div>
      <div class="card safe pop ls-win"><span class="eyebrow">كاشف الكذب 🕵️</span><span class="mid">${k.det.length ? nms(k.det) : "محد كشف شي 😂"}</span>${k.det.length ? `<span class="hint">عرفها ${ar(k.h)} من ${ar(k.s)}</span>` : ""}</div>
      <div class="lt-list">${rows.map(x => `<div class="lt-p"><b>${atL(x.i)}<small>خدع ${ar(x.f)}، وعرف ${ar(x.h)} من ${ar(x.s)}</small></b></div>`).join("")}</div>
      ${room.public ? "" : `<button class="lob-wa d-wa ls-wa" id="tfWa"><i>${ICO_WA}</i><span><b>أرسل النتيجة بالواتساب</b><small>${refOk() ? "لقروب الشلة · وكل واحد جديد = VIP أسبوع لك 👑" : "لقروب الشلة، والرابط يفتح اللعب على طول"}</small></span></button>`}`
      : told > 1 ? `<button class="btn ghost" id="tfMore">مين أقوى ممثل للحين؟ 🎭</button>` : ""}
      <div class="field"><span class="label">النقاط</span>${scoreBoard(order())}</div>
      <div class="foot">${shareBtn()}${isHost() ? `<button class="btn" id="again">دور اللي بعده</button><button class="btn ghost" id="lobby">رجوع للغرفة</button>` : `<p class="hint center">المضيف يبدأ الدور الجاي.</p>`}${leaveBtn()}</div></section>`;
    on("tfMore", "click", () => { ui.tfOpen = room.round; render(false); });
    on("tfWa", "click", () => { const u = "https://wa.me/?text=" + encodeURIComponent(tfShareText(rows, pname)), w = window.open(u, "_blank"); if (!w) location.href = u; });
    on("again", "click", startTf);
    on("lobby", "click", () => setRoom({ phase: "lobby" }));
  },

  // ---------- ارسم وخمّن ----------
  dq() {
    const key = room.round + ":" + room.drawer, wrap = document.getElementById("dWrap");
    const amDrawer = room.drawer === me.uid;
    if (wrap && wrap.dataset.key === key) { drawParts(); return "kept"; }
    V.innerHTML = `<section class="drawv">${statusBar()}
      <div id="dWrap" data-key="${esc(key)}">
        <div class="dtop"><div class="dword" id="dWord"></div><span class="dleft" id="dLeft"></span></div>
        <div class="timer"><i id="dBar"></i></div>
        <div class="dpad ${amDrawer ? "mine" : ""}"><canvas id="dCanvas" aria-label="${amDrawer ? "لوحة الرسم" : "رسمة"}"></canvas></div>
        ${amDrawer ? `<div class="dtools">
          <div class="dcols">${DCOLORS.map((c, i) => `<button class="dcol" data-dc="${i}" style="--c:${c}" aria-label="لون" aria-pressed="${DRAWS.c === i}"></button>`).join("")}</div>
          <div class="drow">${DSIZES.map((s, i) => `<button class="dsz" data-ds="${i}" aria-label="حجم ${i + 1}" aria-pressed="${DRAWS.w === i}"><i style="width:${6 + i * 7}px;height:${6 + i * 7}px"></i></button>`).join("")}
            <button class="btn small ghost" id="dUndo">↩︎ تراجع</button><button class="btn small ghost" id="dClear">مسح</button></div></div>`
        : `<div id="dGuessBox"></div>`}
        <div class="dfeed" id="dFeed" aria-live="polite"></div>
      </div>
      <div class="foot">${isHost() ? `<button class="btn ghost" id="dEnd">إنهاء الجولة</button>` : ""}${leaveBtn()}</div></section>`;
    if (DRAWS.sRound !== room.round) { DRAWS.strokes = []; }
    paintCanvas();
    bindDrawPad();
    onAll("[data-dc]", b => { DRAWS.c = Number(b.dataset.dc); V.querySelectorAll("[data-dc]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
    onAll("[data-ds]", b => { DRAWS.w = Number(b.dataset.ds); V.querySelectorAll("[data-ds]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
    on("dUndo", "click", () => { DRAWS.strokes.pop(); paintCanvas(); pushCanvas(); });
    on("dClear", "click", e => { if (!confirmTap(e.currentTarget, "أكيد؟")) return; DRAWS.strokes = []; DRAWS.sRound = room.round; paintCanvas(); pushCanvas(); });
    on("dEnd", "click", e => { if (confirmTap(e.currentTarget, "تنهي الجولة؟")) drawEnd(); });
    ui.dGuessState = null;
    drawParts();
    if (!DRAWS.tick) DRAWS.tick = setInterval(drawTick, 300);
    drawTick();
  },

  kq() {
    const k = room.k, mine = k.turn === me.uid, myTeam = k.teams?.[me.uid];
    const key = room.round + ":" + k.turn;
    if (mine && document.getElementById("kIn")?.dataset.key === key) return; // لا تمسح اللي يكتبه
    V.innerHTML = `<section class="kal">${statusBar()}${kScore(k)}
      ${kSlots(k.mask)}
      <div class="kturn ${k.team}"><span>${mine ? "دورك! 🔥" : `دور ${at(kName(k, k.turn))}`} · الفريق ${kTeamName(k.team)}</span><span class="dleft" id="kLeft"></span></div>
      <div class="timer"><i id="kBar"></i></div>
      ${mine ? `<form class="kform" id="kF"><input class="txt" id="kIn" data-key="${esc(key)}" maxlength="20" dir="rtl" autocomplete="off" placeholder="حرف واحد، أو الكلمة كاملة" aria-label="حرفك أو الكلمة"><button class="btn">أرسل</button></form>
        <p class="hint center">حرف صح = نقطة لكل مكان يطلع فيه. الكلمة كاملة صح = نقاط الحروف الباقية + ٣.</p>`
        : `<p class="hint center">${myTeam === k.team ? "فريقك يلعب، ساعده بالشات 😉" : "انتظر دور فريقك…"}</p>`}
      <div class="kfeed" aria-live="polite">${kFeed(k)}</div>
      <div class="foot">${leaveBtn()}</div></section>`;
    if (mine) { const inp = document.getElementById("kIn"); setTimeout(() => inp?.focus(), 50);
      on("kF", "submit", e => { e.preventDefault(); const v = inp.value; if (!v.trim()) return; inp.disabled = true; sendKal(v); }); }
    if (!KAL.tick) KAL.tick = setInterval(kalTick, 250);
    kalTick();
  },

  kres() {
    const k = room.k, r = room.result || {};
    V.innerHTML = `<section>${statusBar()}${kScore(k)}
      <div class="card prompt pop ${r.team}"><span class="eyebrow">الكلمة كانت</span>${kSlots([...(r.word || "")], true)}
        <span class="hint">${r.team ? `كمّلها ${at(kName(k, r.u))} من الفريق ${kTeamName(r.team)} 🎉` : "محد عرفها 😅"}</span></div>
      <div class="kfeed">${kFeed(k)}</div>
      <div class="foot">${isHost() ? `<button class="btn" id="kNext">${k.idx >= k.n ? "شوف النتيجة 🏆" : "الكلمة الجاية"}</button>` : `<p class="hint center">المضيف يبدأ الكلمة الجاية.</p>`}${leaveBtn()}</div></section>`;
    on("kNext", "click", kalNext);
  },

  kend() {
    const k = room.k, win = room.result?.win || "", ser = k.ser || { r: 0, b: 0 }, stars = kStars(k), nm = u => `<span dir="ltr">${at(kName(k, u))}</span>`;
    const team = t => `<div class="kteam ${t}"><b>الفريق ${kTeamName(t)}</b><span class="kbig">${ar(k.pts[t])}</span><span class="hint">${lkWords(k.won?.[t] || 0)}</span>
      <div class="kmem">${kMembers(k.teams, t).map(u => `<span dir="ltr">${at(kName(k, u))}</span>`).join("")}</div></div>`;
    V.innerHTML = `<section>${statusBar()}
      <div class="card pop ${win}" style="min-height:120px"><span class="eyebrow">النتيجة</span><span class="big">${win ? `فاز ${kTeamName(win)} 🏆` : "تعادل 🤝"}</span>${ser.r + ser.b > 1 ? `<span class="hint" id="kSer">فوز السهرة: الأحمر ${ar(ser.r)}، والأزرق ${ar(ser.b)} 🔥</span>` : ""}</div>
      <div class="kteams">${team("r")}${team("b")}</div>
      ${stars.length ? `<div class="card word pop ls-win" id="kStar"><span class="eyebrow">نجم الجولة ⭐</span><span class="mid">${stars.length > 3 ? `${ar(stars.length)} لاعبين` : lAnd(stars.map(x => nm(x.u)))}</span><span class="hint">${lkPts(stars[0].p)}${stars.length > 1 ? " لكل واحد" : stars[0].w ? ` · ${lkWords(stars[0].w)}` : ""}</span>${k.shot ? `<span class="hint">${esc(kShot(k))}</span>` : ""}</div>` : ""}
      ${stars.length && !room.public ? `<button class="lob-wa d-wa ls-wa" id="kWa"><i>${ICO_WA}</i><span><b>أرسل النتيجة بالواتساب</b><small>${refOk() ? "لقروب الشلة · وكل واحد جديد = VIP أسبوع لك 👑" : "لقروب الشلة، والرابط يفتح اللعب على طول"}</small></span></button>` : ""}
      <div class="foot">${shareBtn()}${isHost() ? `<button class="btn" id="kAgain" disabled>${win ? "نبي ثأر! نفس الفرق 🔥" : "جولة تحسمها، نفس الفرق 🔥"}</button><button class="btn ghost" id="lobby">رجوع للغرفة</button>` : `<p class="hint center">المضيف يقرر وش بعدها.</p>`}${leaveBtn()}</div></section>`;
    setTimeout(() => { const b = document.getElementById("kAgain"); if (b) b.disabled = false; }, 600); // الضغطة الزايدة ما تتخطى النتيجة
    on("kAgain", "click", () => startKal(true));
    on("kWa", "click", () => { const u = "https://wa.me/?text=" + encodeURIComponent(kShareText()), w = window.open(u, "_blank"); if (!w) location.href = u; });
    on("lobby", "click", () => setRoom({ phase: "lobby" }));
  },

  dres() {
    const r = room.result || {}, got = r.got || {}; dgoKeep();
    const ids = Object.keys(got).sort((a, b) => got[a] - got[b]);
    // بعد كل لفة (دور آخر لاعب) يطلع المعرض لحاله، وقبلها من الزر
    const gal = dgoAll().l, gOpen = gal.length > 1 && (room.dTurn === (room.roundPlayers || []).length - 1 || ui.dgOpen === room.round);
    V.innerHTML = `<section>${statusBar()}
      <div class="card prompt pop" style="min-height:120px"><span class="eyebrow">الكلمة كانت</span><span class="big">${esc(r.word || "؟")}</span>
        <span class="hint">رسمها ${atL(room.drawer)}${ids.length ? ` (+${ar(ids.length)})` : ""}</span></div>
      <div class="dpad"><canvas id="dCanvas" aria-label="الرسمة"></canvas></div>
      <div class="row dvrow"><button class="btn small ghost" id="dReplay">🔁 شوفها وهي تنرسم</button><button class="btn small" id="dVideo">🎬 فيديو للسناب</button></div>
      <div class="field"><span class="label">عرفوها</span>${ids.length ? `<div class="list">${ids.map(u => `<div class="li">${avatar(pname(u), prof(u)?.photo, 32)}<span class="nm" dir="ltr">${at(pname(u))}</span><span class="tag">+${ar(got[u] === 1 ? 3 : got[u] === 2 ? 2 : 1)}</span></div>`).join("")}</div>` : `<p class="lead">ولا أحد 😅</p>`}</div>
      ${gOpen ? dgoHtml(gal) : gal.length > 1 ? `<button class="btn ghost" id="dgoMore">معرض السهرة 🎨 (${gal.length === 2 ? "رسمتين" : gal.length <= 10 ? ar(gal.length) + " رسمات" : ar(gal.length) + " رسمة"})</button>` : ""}
      <div class="field"><span class="label">النقاط</span>${scoreBoard(order())}</div>
      <div class="foot">${shareBtn()}${isHost() ? `<button class="btn" id="again">اللي بعده يرسم</button><button class="btn ghost" id="lobby">رجوع للغرفة</button>` : `<p class="hint center">المضيف يبدأ الجولة الجاية.</p>`}${leaveBtn()}</div></section>`;
    paintCanvas();
    if (ui.dReplayed !== room.round) { const rd = room.round, go = n => { if (room?.phase !== "dres" || room.round !== rd) return; if (DRAWS.strokes?.length && DRAWS.sRound === rd) { ui.dReplayed = rd; replayDraw(); } else if (n < 8) setTimeout(() => go(n + 1), 400); }; setTimeout(() => go(0), 300); }
    if (gOpen) dgoBind();
    on("dgoMore", "click", () => { ui.dgOpen = room.round; render(false); V.querySelector(".dg-grid")?.closest(".field")?.previousElementSibling?.scrollIntoView({ block: "start", behavior: "smooth" }); });
    on("dReplay", "click", () => replayDraw());
    on("dVideo", "click", openDrawVideo);
    on("again", "click", startDraw);
    on("lobby", "click", () => setRoom({ phase: "lobby" }));
  },
};

/* ================= بجوال واحد (offline) ================= */
const L = {
  count: store.get("players", 5), names: store.get("names", []), scores: store.get("scores", {}),
  imps: store.get("imps", 1), cat: store.get("cat", "عشوائي"), used: store.get("used", {}),
  fiveTurn: store.get("fiveTurn", 0), round: null, mostDeck: [], fiveDeck: [], timer: null, raf: null
};
const lname = i => (L.names[i] || "").trim() || "اللاعب " + ar(i + 1);
const lmaxImps = () => L.count >= 7 ? 2 : 1;
function laddScore(i, n) { L.scores["p" + i] = (L.scores["p" + i] || 0) + n; store.set("scores", L.scores); store.set("scoresAt", Date.now()); }
const lHasPts = () => Array.from({ length: L.count }, (_, i) => L.scores["p" + i] || 0).some(Boolean);
function stopLocalTimers() { clearInterval(L.timer); L.timer = null; if (L.raf) cancelAnimationFrame(L.raf); L.raf = null; }

VIEWS.gjoin = viewGjoin;
VIEWS.wait = viewWait;
VIEWS.local = () => {
  L.mostNames = false;
  V.innerHTML = `<section>
    <div><h2>بجوال واحد</h2><p class="lead">مرّروا الجوال بينكم وخلوا السوالف تبدأ.</p></div>
    <div class="players-card">
      <div class="row-h"><b class="pc-t">اللاعبين <span class="pc-n">${ar(L.count)}</span></b>
      <button class="btn small" id="roster">✏️ عدّل اللاعبين</button></div>
      <div class="pchips">${Array.from({ length: L.count }, (_, i) => `<span class="pchip">${avatar(lname(i), "", 30, (L.names[i] || "").trim() ? "" : ar(i + 1))}<span>${esc(lname(i))}</span></span>`).join("")}</div>
      ${L.names.slice(0, L.count).some(n => (n || "").trim()) ? "" : `<p class="hint">اكتبوا أسماءكم عشان تطلع في اللعب والنقاط.</p>`}
    </div>
    <div class="modes">
      <button class="mode" id="m5"><span class="glyph">${ICONS.kal}</span><b>كمّل الكلمة</b><span>فريقين أحمر وأزرق، وكل دور حرف أو الكلمة كاملة قبل يخلص الوقت، وآخرها نجم الجولة.</span></button>
      <button class="mode" id="m6"><span class="glyph">${ICONS.draw}</span><b>ارسم وخمّن</b><span>واحد يرسم كلمة سرية، والباقين يخمّنون بصوت عالي، وآخرها معرض رسماتكم.</span></button>
      <button class="mode" id="m7"><span class="glyph">${ICONS.tf}</span><b>صح ولا خطأ</b><span>قول شي عن نفسك والباقين يأشرون: صادق ولا يكذب؟ وآخرها يطلع أقوى ممثل.</span></button>
      <button class="mode" id="m8"><span class="glyph">${ICONS.who}</span><b>مين قالها؟</b><span>كل واحد يكتب جوابه بالسر ويمرر الجوال، وخمّنوا مين كاتبه، وبالنقاط.</span></button>
      <button class="mode" id="m1"><span class="glyph">${ICONS.imp}</span><b>الدخيل</b><span>الكل يعرف الكلمة إلا واحد. صوّتوا واكشفوه قبل ما يخمّن الكلمة.</span></button>
      <button class="mode" id="m2"><span class="glyph">${ICONS.most}</span><b>مين أكثر واحد؟</b><span>سؤال على الشاشة، الكل يأشر على واحد، وآخر السهرة تطلع ألقابكم.</span></button>
      <button class="mode" id="m3"><span class="glyph">${ICONS.five}</span><b>خمسة بعشر</b><span>اذكر خمسة أشياء من الفئة خلال عشر ثواني.</span></button>
      <button class="mode" id="m4"><span class="glyph">${ICONS.hhnj}</span><b>إنسان حيوان نبات جماد</b><span>حرف ومؤقت واكتبوا بالورقة، والنقاط تنحسب هنا.</span></button>
    </div>
    <div class="foot"><button class="btn ghost" id="ls">النقاط</button></div></section>`;
  on("roster", "click", () => go("l-players"));
  on("m1", "click", () => go("l-imp"));
  on("m2", "click", () => { L.mostPrompt = null; go("l-most"); });
  on("m3", "click", () => { L.fivePrompt = null; go("l-five"); });
  on("m4", "click", () => { L.letter = L.hs = null; go("l-hhnj"); });
  on("m5", "click", () => go("l-kal"));
  on("m6", "click", () => go("l-draw"));
  on("m7", "click", () => go("l-tf"));
  on("m8", "click", () => go("l-who"));
  on("ls", "click", () => go("l-scores"));
};

// واحد طلع من السهرة: كل شي محفوظ برقم اللاعب (النقاط والألقاب والرسمات والفرق…)، فننقل أرقام اللي بعده عشان ما تروح نقاط أحد لغيره
function lDropPlayer(k) {
  const m = i => i < k ? i : i === k ? null : i - 1;
  const obj = (o, pre = "") => Object.fromEntries(Object.entries(o || {}).map(([i, v]) => [m(+i.slice(pre.length)), v]).filter(([i]) => i != null).map(([i, v]) => [pre + i, v]));
  const edit = (key, f) => { const t = store.get(key, null); if (t) store.set(key, f(t)); };
  L.names = Array.from({ length: Math.max(L.count, L.names.length) }, (_, i) => L.names[i] || ""); L.names.splice(k, 1); store.set("names", L.names);
  L.kTeams = Array.from({ length: L.count }, (_, i) => lkTeam(i)); L.kTeams.splice(k, 1); store.set("kTeams", L.kTeams);
  L.scores = obj(L.scores, "p"); store.set("scores", L.scores);
  if (L.fiveTurn > k) L.fiveTurn--;
  L.count--; L.fiveTurn %= L.count; store.set("players", L.count); store.set("fiveTurn", L.fiveTurn);
  if (Array.isArray(ltAll().w) && ltAll().w.length) edit("mostT", t => ({ ...t, w: t.w.map(x => ({ ...x, i: m(x.i) })).filter(x => x.i != null) }));
  edit("fiveBest", b => m(b.i) == null ? null : { ...b, i: m(b.i) });
  edit("hhT", t => ({ ...t, p: obj(t.p) })); edit("tfS", t => ({ ...t, p: obj(t.p) }));
  edit("drG", t => ({ ...t, l: (t.l || []).map(x => ({ ...x, d: m(x.d), g: x.g == null ? null : m(x.g) ?? 99 })).filter(x => x.d != null) })); // ٩٩: عرفها واحد طلع
  L.round = L.kg = L.tf = L.dr = L.wh = L.hs = null; // الجولة اللي بالنص فيها أرقام قديمة
}
VIEWS["l-players"] = () => {
  V.innerHTML = `<section><h2>اللاعبين</h2>
    <div class="field"><span class="label">العدد</span><div class="stepper"><button id="pm" aria-label="أقل">−</button><output>${ar(L.count)}</output><button id="pp" aria-label="أكثر">+</button></div></div>
    <div class="field"><span class="label">الأسماء (اختياري)</span><div class="name-list">${Array.from({ length: L.count }, (_, i) =>
      `<div class="nl-i"><input class="txt" id="ln${i}" maxlength="14" placeholder="اللاعب ${ar(i + 1)}" value="${esc(L.names[i] || "")}" aria-label="اسم اللاعب ${ar(i + 1)}">${L.count > 2 ? `<button type="button" class="nl-x" data-nx="${i}" aria-label="${esc(lname(i))} طلع من السهرة">✕</button>` : ""}</div>`).join("")}</div>
      ${L.count > 2 ? `<p class="hint">واحد راح؟ اضغطوا ✕ عند اسمه، ونقاط الباقين تبقى لهم.</p>` : ""}</div>
    <div class="foot"><button class="btn" id="done">تم</button></div></section>`;
  V.querySelectorAll(".name-list input").forEach((inp, i) => inp.addEventListener("input", () => { L.names[i] = inp.value; store.set("names", L.names); }));
  onAll("[data-nx]", b => { if (!confirmTap(b, "يطلع؟")) return; const i = +b.dataset.nx, n = lname(i); lDropPlayer(i); toast(`${n} طلع من السهرة`); render(true); });
  on("pm", "click", () => { L.count = Math.max(2, L.count - 1); store.set("players", L.count); render(true); });
  on("pp", "click", () => { L.count = Math.min(12, L.count + 1); store.set("players", L.count); render(true); });
  on("done", "click", () => go(L.mostNames ? "l-most" : "local"));
};

// نتيجة السهرة: المتعادلين بنفس المركز
function lRanks() {
  const rows = Array.from({ length: L.count }, (_, i) => ({ i, pts: L.scores["p" + i] || 0 })).sort((a, b) => b.pts - a.pts);
  rows.forEach((r, k) => r.k = k && rows[k - 1].pts === r.pts ? rows[k - 1].k : k + 1);
  return rows;
}
const lAnd = a => a.length < 2 ? a.join("") : a.slice(0, -1).join("، ") + " و" + a[a.length - 1];
function lShareText() {
  const rows = lRanks(), win = rows.filter(r => r.k === 1), url = appLink() + "?go=local" + (refOk() ? "&ref=" + encodeURIComponent(me.username.toLowerCase()) : "");
  return `🏆 نتيجة سهرتنا في روق\n${rows.map(r => `${["🥇", "🥈", "🥉"][r.pts ? r.k - 1 : 9] || "▫️"} ${lname(r.i)}: ${ar(r.pts)}`).join("\n")}\n\n${win.length > 1 ? "تعادل في الصدارة، لازم سهرة ثانية 😏" : `${lname(win[0].i)} بطل السهرة، مين يقدر عليه؟ 😏`}\nالعبوها بجوال واحد وبدون حساب:\n${url}`;
}
VIEWS["l-scores"] = () => {
  const rows = lRanks(), top = rows[0]?.pts || 0, win = rows.filter(r => r.k === 1), old = top > 0 && Date.now() - store.get("scoresAt", Date.now()) > 12 * 3600e3;
  V.innerHTML = `<section><h2>النقاط</h2>${top ? "" : `<p class="lead">ما فيه نقاط لسا. العبوا أي لعبة بجوال واحد وتنحسب هنا.</p>`}
    ${top ? `<div class="card word pop ls-win"><span class="eyebrow">${win.length > 1 ? "تعادل في الصدارة 🤝" : "بطل السهرة 🏆"}</span><span class="mid">${win.length > 3 ? `${ar(win.length)} لاعبين` : esc(lAnd(win.map(r => lname(r.i))))}</span></div>` : ""}
    ${old ? `<p class="hint center">هذي نقاط من سهرة قبل. إذا بديتوا سهرة جديدة صفّروها.</p>` : ""}
    <div class="board">${rows.map(r => `<div class="r ${top && r.k === 1 ? "top" : ""}"><span class="rank">${top ? ar(r.k) : "–"}</span><span class="nm">${esc(lname(r.i))}</span><span class="pts">${ar(r.pts)}</span></div>`).join("")}</div>
    ${top ? `<button class="lob-wa d-wa ls-wa" id="lsWa"><i>${ICO_WA}</i><span><b>أرسل النتيجة بالواتساب</b><small>${refOk() ? "لقروب الشلة · وكل واحد جديد = VIP أسبوع لك 👑" : "لقروب الشلة، والرابط يفتح اللعب على طول"}</small></span></button>` : ""}
    <div class="foot"><button class="btn" id="more">${top ? "كمّلوا اللعب" : "اختاروا لعبة"}</button>${top ? `<button class="btn ghost" id="reset">صفّر النقاط</button>` : ""}</div></section>`;
  on("more", "click", () => go("local"));
  on("lsWa", "click", () => { const u = "https://wa.me/?text=" + encodeURIComponent(lShareText()), w = window.open(u, "_blank"); if (!w) location.href = u; });
  on("reset", "click", e => { if (!confirmTap(e.currentTarget)) return; L.scores = {}; store.set("scores", {}); store.set("hhT", null); toast("تصفّرت النقاط"); render(true); });
};

VIEWS["l-imp"] = () => {
  L.imps = Math.min(L.imps, lmaxImps());
  V.innerHTML = `<section><h2>الدخيل</h2>
    ${hidField()}
    <div class="field"><span class="label">عدد الدخلاء</span><div class="stepper"><button id="im" aria-label="أقل">−</button><output>${ar(L.imps)}</output><button id="ip" aria-label="أكثر">+</button></div>
    ${L.count < 7 ? `<p class="hint">دخيلين يحتاجون ٧ لاعبين أو أكثر.</p>` : ""}</div>
    <div class="field"><span class="label">الفئة</span><div class="chips">${myChip(L.cat)}${myEdit(L.cat)}${["عشوائي", ...Object.keys(WORDS)].map(c => `<button class="chip" data-c="${esc(c)}" aria-pressed="${L.cat === c}">${esc(c)}</button>`).join("")}</div></div>
    <div class="foot"><button class="btn" id="go">ابدأ التوزيع</button></div></section>`;
  on("im", "click", () => { L.imps = Math.max(1, L.imps - 1); store.set("imps", L.imps); render(true); });
  on("ip", "click", () => { L.imps = Math.min(lmaxImps(), L.imps + 1); store.set("imps", L.imps); render(true); });
  const setCat = c => { L.cat = c; store.set("cat", c); render(true); };
  onAll("[data-c]", b => setCat(b.dataset.c));
  bindMyCat(L.cat, setCat); bindHid();
  on("go", "click", lNewRound);
};
function lPickWord(c) {
  if (c === MYCAT) { const w = fresh("imp:" + c, avoidRecentW(myWords())); markRecentW(w); return w; }
  const used = new Set(L.used[c] || []);
  let pool = WORDS[c].filter(w => !used.has(w));
  if (!pool.length) { L.used[c] = []; pool = WORDS[c]; }
  const w = pick(avoidRecentW(pool)); markRecentW(w);
  L.used[c] = [...(L.used[c] || []), w]; store.set("used", L.used);
  return w;
}
function lNewRound() {
  if (L.count < 3) { toast("الدخيل يحتاج ٣ لاعبين على الأقل"); return; }
  const c = myOn(L.cat) ? MYCAT : L.cat === "عشوائي" || !WORDS[L.cat] ? pick(Object.keys(WORDS)) : L.cat;
  const [word, word2] = hidOn() ? hidPair(c) : [lPickWord(c)];
  L.round = { cat: c, word, word2, imps: shuffle([...Array(L.count).keys()]).slice(0, Math.min(L.imps, lmaxImps())), i: 0, shown: false, starter: Math.floor(Math.random() * L.count), stage: "play" };
  go("l-pass");
}
VIEWS["l-pass"] = () => {
  const r = L.round, isImp = r.imps.includes(r.i);
  let card;
  if (!r.shown) card = `<div class="card tap" id="pc" role="button" tabindex="0"><span class="eyebrow">الجوال عند</span><span class="big">${esc(lname(r.i))}</span><span class="hint">تأكد ما أحد يشوف الشاشة، واضغط عشان تشوف كلمتك</span></div>`;
  else if (isImp && !r.word2) card = `<div class="card imposter pop"><span class="eyebrow">الفئة: ${esc(r.cat)}</span><span class="big">أنت الدخيل</span><span class="hint">ما تعرف الكلمة. جارِهم وحاول تكتشفها.</span></div>`;
  else card = `<div class="card word pop"><span class="eyebrow">الفئة: ${esc(r.cat)}</span><span class="big">${esc(isImp ? r.word2 : r.word)}</span><span class="hint">${r.word2 ? HID_HINT : "احفظها ولا تقولها."}</span></div>`;
  V.innerHTML = `<section><div class="dots" aria-hidden="true">${Array.from({ length: L.count }, (_, k) => `<i class="${k < r.i ? "on" : ""}"></i>`).join("")}</div>${card}
    <div class="foot">${r.shown ? `<button class="btn" id="nx">${r.i === L.count - 1 ? "خبّيتها، ابدأوا" : "خبّيتها، مرّر الجوال"}</button>` : ""}</div></section>`;
  const reveal = () => { r.shown = true; render(true); };
  on("pc", "click", reveal);
  on("pc", "keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); reveal(); } });
  on("nx", "click", () => { r.i++; r.shown = false; if (r.i < L.count) render(true); else { r.stage = "play"; go("l-play"); } });
};
// خيارات تخمين الدخيل: الكلمة ومعها ٧ من نفس الفئة (لين ٣ منها قريبة من الكلمة عشان ما تصير سهلة)
function lImpOpts(r) {
  const k = w => myKey(w).split(" ").map(x => x.replace(/^ال(?=..)/, "")).join(" "), out = [r.word], seen = new Set([k(r.word), ...(r.word2 ? [k(r.word2)] : [])]);
  const add = (list, n) => { for (const w of shuffle([...list])) { if (n <= 0) break; if (seen.has(k(w))) continue; seen.add(k(w)); out.push(w); n--; } };
  const all = r.cat === MYCAT ? myWords() : WORDS[r.cat] || [];
  add(r.cat === MYCAT ? [] : ((IMPSIM[r.cat] || "").split("|").map(g => g.split(",")).find(g => g.includes(r.word)) || []).filter(w => all.includes(w)), 3);
  add(all, 8 - out.length);
  return shuffle(out);
}
// بعد الأسئلة: عد تنازلي والكل يأشر ← يختارون مين أخذ أكثر أصوات ← طبول ← الكشف والنقاط لحالها ← الدخيل يخمّن من ٨ كلمات.
// النقاط نفس الأونلاين: مسكوه +١ لكل واحد غير الدخيل، نجا (أو تعادلت الأصوات) +٢ للدخيل، وتخمينه الصح +١
VIEWS["l-play"] = () => {
  const r = L.round; if (!r) return go("l-imp");
  const ids = [...r.imps].sort((a, b) => a - b), many = ids.length > 1;
  stopLocalTimers();
  if (r.stage === "play") {
    V.innerHTML = `<section><div class="card pop"><span class="eyebrow">يبدأ الأسئلة</span><span class="big">${esc(lname(r.starter))}</span>
      <span class="hint">كل واحد يسأل اللي بعده سؤال عن الكلمة بدون ما يفضحها. ${r.word2 ? "انتبهوا: الدخيل نفسه ما يدري إنه الدخيل 🎭" : ""} بعدها صوّتوا على الدخيل.</span></div>
      ${impQBox(r.q)}
      <div class="foot"><button class="btn danger" id="rv">خلصنا الأسئلة، صوّتوا ☝️</button><button class="btn ghost" id="ag">جولة جديدة</button></div></section>`;
    on("impQ", "click", () => { r.q = impQNext(); });
    on("rv", "click", () => { r.stage = "count"; r.vote = null; render(true); window.scrollTo(0, 0); });
    on("ag", "click", e => { if (confirmTap(e.currentTarget, "تبدأون كلمة جديدة؟ اضغط مرة ثانية")) lNewRound(); });
    return;
  }
  if (r.stage === "count") {
    let n = 3;
    V.innerHTML = `<section><div class="card prompt pop"><span class="eyebrow">على العد الكل يأشر على الدخيل</span><span class="count" id="cnt">${ar(n)}</span><span class="hint">كل واحد يختار بقلبه، ولا تغيّرون رايكم ☝️</span></div></section>`;
    L.timer = setInterval(() => { n--; const c = document.getElementById("cnt"); if (!c) return stopLocalTimers();
      if (n > 0) c.textContent = ar(n); else { stopLocalTimers(); r.stage = "vote"; render(true); } }, 800);
    return;
  }
  if (r.stage === "vote") {
    V.innerHTML = `<section><div class="card prompt lw-q"><span class="eyebrow">أشّروا! ☝️</span><span class="mid">مين أخذ أكثر أصوات؟</span></div>
      <div class="field lt-pick"><div class="chips">${Array.from({ length: L.count }, (_, i) => `<button class="chip" data-iv="${i}" aria-pressed="${r.vote === i}">${esc(lname(i))}</button>`).join("")}<button class="chip" data-iv="-1" aria-pressed="${r.vote === -1}">تعادلت الأصوات 🤝</button></div>
      <p class="hint center">لو تعادلت الأصوات ينجو الدخيل. تقدرون تعيدون التصويت.</p></div>
      <div class="foot"><button class="btn danger" id="op" ${r.vote == null ? "disabled" : ""}>اكشف الدخيل</button><button class="btn ghost" id="rc">عيدوا التصويت</button><button class="btn ghost" id="bk">رجوع للأسئلة</button></div></section>`;
    onAll("[data-iv]", b => { r.vote = +b.dataset.iv; V.querySelectorAll("[data-iv]").forEach(x => x.setAttribute("aria-pressed", x === b)); document.getElementById("op").disabled = false; });
    on("rc", "click", () => { r.stage = "count"; r.vote = null; render(true); });
    on("bk", "click", () => { r.stage = "play"; render(true); });
    on("op", "click", () => { if (r.vote == null) return; r.stage = "drum"; sfx("drum"); render(true); window.scrollTo(0, 0); });
    return;
  }
  if (r.stage === "drum") {
    V.innerHTML = `<section><div class="card prompt qdrum"><span class="eyebrow">${r.vote < 0 ? "تعادلت الأصوات…" : `صوّتوا على ${esc(lname(r.vote))}…`}</span><span class="big" aria-hidden="true">🥁</span><span class="hint">${r.vote < 0 ? "ومين كان الدخيل؟" : "دخيل ولا بريء؟"}</span></div></section>`;
    L.timer = setInterval(() => {
      stopLocalTimers(); r.stage = "result";
      if (!r.scored) {
        r.scored = true; r.caught = r.imps.includes(r.vote); r.opts = lImpOpts(r);
        if (r.caught) { for (let k = 0; k < L.count; k++) if (!r.imps.includes(k)) laddScore(k, 1); } else ids.forEach(k => laddScore(k, 2));
      }
      render(true); if (r.caught) sfx("win");
    }, 1600);
    return;
  }
  const pts = r.caught ? "+١ لكل واحد غير الدخيل" : `+٢ ${many ? "لكل دخيل" : "للدخيل"}`;
  V.innerHTML = `<section><div class="card ${r.caught ? "safe" : "imposter"} pop li-res"><span class="eyebrow">${r.caught ? "مسكتوا الدخيل! 🕵️" : many ? "الدخلاء نجوا منكم! 😈" : "الدخيل نجا منكم! 😈"}</span>
    <span class="big">${ids.map(k => esc(lname(k))).join(" و ")}</span><span class="hint">${!r.caught && r.vote >= 0 ? `ظلمتوا ${esc(lname(r.vote))} 😅 · ` : ""}${pts}${r.word2 ? `<br>كلمة الدخيل: <b>${esc(r.word2)}</b>` : ""}${r.wordShown ? `<br>${r.word2 ? "كلمتكم" : "الكلمة"} كانت: <b>${esc(r.word)}</b>` : ""}</span></div>
    <div class="field"><span class="label">${r.wordShown ? (r.guessed ? `خمّنها صح 👏 +١ ${many ? "لكل دخيل" : "للدخيل"}` : r.pick ? "ما عرفها 😂" : "ما خمّن") : `${many ? "الدخلاء يختارون" : "الدخيل يختار"}: وش ${r.word2 ? "كلمتهم" : "الكلمة"}؟ (+١ لو صح)`}</span>
      <div class="li-opts">${r.opts.map((w, i) => `<button class="li-o ${r.wordShown ? (w === r.word ? "ok" : w === r.pick ? "no" : "") : ""}" data-io="${i}" ${r.wordShown ? "disabled" : ""}>${esc(w)}</button>`).join("")}</div></div>
    <div class="foot">${r.wordShown ? `<button class="btn" id="ag">جولة جديدة</button><button class="btn ghost" id="ls">النقاط 🏆</button>` : `<button class="btn ghost" id="gn">ما يدري، اكشفوا الكلمة</button>`}</div></section>`;
  // الخيارات تتأخر شوي عشان الضغطة الزايدة ما تختار عن الدخيل
  if (!r.wordShown) { const at = Date.now(); onAll("[data-io]", b => { if (r.wordShown || Date.now() - at < 600) return; r.pick = r.opts[+b.dataset.io]; r.guessed = r.pick === r.word; r.wordShown = true; if (r.guessed) ids.forEach(k => laddScore(k, 1)); render(true); window.scrollTo(0, 0); }); }
  on("gn", "click", () => { r.wordShown = true; render(true); window.scrollTo(0, 0); });
  on("ls", "click", () => go("l-scores"));
  on("ag", "click", lNewRound);
};

// ألقاب الشلة: بعد «أشّروا!» يسجلون مين أخذها (أو أكثر من واحد لو تعادلوا). تنحفظ بالجوال بس، وسهرة جديدة (بعد ١٢ ساعة) تبدأ من جديد
const LT_MS = 12 * 3600e3;
const ltAll = () => { const t = store.get("mostT", null); return Array.isArray(t?.w) ? t : { at: 0, w: [] }; };
const ltRows = () => { const w = ltAll().w; return Array.from({ length: L.count }, (_, i) => ({ i, q: w.filter(x => x.i === i).map(x => x.q) })).filter(r => r.q.length).sort((a, b) => b.q.length - a.q.length); };
function ltToggle(i, q) {
  let t = ltAll(); if (Date.now() - t.at > LT_MS) t = { at: 0, w: [] };
  const had = t.w.some(x => x.i === i && x.q === q);
  t.w = had ? t.w.filter(x => !(x.i === i && x.q === q)) : [...t.w, { i, q }].slice(-200);
  t.at = Date.now(); store.set("mostT", t);
}
const ltN = n => n === 1 ? "لقب واحد" : n === 2 ? "لقبين" : n <= 10 ? ar(n) + " ألقاب" : ar(n) + " لقب";
function ltShareText(rows = ltRows(), nm = r => lname(r.i)) {
  const url = appLink() + "?go=local" + (refOk() ? "&ref=" + encodeURIComponent(me.username.toLowerCase()) : "");
  return `👑 ألقاب شلتنا في روق\nمين أكثر واحد…\n\n${rows.map(r => `*${nm(r)}*\n${r.q.slice(-5).map(q => "▫️ " + q).join("\n")}${r.q.length > 5 ? `\n▫️ و${ltN(r.q.length - 5)} غيرها 😂` : ""}`).join("\n\n")}\n\nطلّعوا ألقاب شلتكم، بجوال واحد وبدون حساب:\n${url}`;
}
VIEWS["l-most"] = () => {
  if (!L.mostPrompt) L.mostPrompt = fresh("most", MOST);
  const q = L.mostPrompt, done = L.mostDone === q, t = ltAll(), has = i => t.w.some(x => x.i === i && x.q === q), any = t.w.some(x => x.q === q);
  const noNames = !L.names.slice(0, L.count).some(n => (n || "").trim());
  V.innerHTML = `<section><div class="card prompt ${done ? "" : "pop"}"><span class="eyebrow">مين أكثر واحد…</span><span class="mid">${esc(q)}؟</span>
    <span class="count" id="cnt" ${done ? "" : "hidden"}>${done ? "أشّروا!" : ""}</span></div>
    ${done ? `<div class="field lt-pick"><span class="label">مين أخذها؟ (لو تعادلوا اختاروهم كلهم)</span><div class="chips">${Array.from({ length: L.count }, (_, i) => `<button class="chip" data-lt="${i}" aria-pressed="${has(i)}">${esc(lname(i))}</button>`).join("")}</div>
      ${noNames ? `<button class="btn small ghost" id="ltNm">✏️ اكتبوا أسماءكم عشان تطلع في الألقاب</button>` : ""}</div>` : ""}
    <div class="foot">${done ? `<button class="btn" id="nx">${any ? "السؤال الجاي" : "محد أخذها، السؤال الجاي"}</button><button class="btn ghost" id="cb">عيدوا العد</button>` : `<button class="btn" id="cb">عدّ وأشّروا</button><button class="btn ghost" id="nx">سؤال ثاني</button>`}
    ${ltRows().length ? `<button class="btn ghost" id="lt">ألقاب الشلة 👑</button>` : ""}</div></section>`;
  on("nx", "click", () => { stopLocalTimers(); L.mostPrompt = L.mostDone = null; render(true); });
  on("lt", "click", () => go("l-titles"));
  on("ltNm", "click", () => { L.mostNames = true; go("l-players"); });
  onAll("[data-lt]", b => { ltToggle(+b.dataset.lt, q); render(true); });
  on("cb", "click", e => {
    const btn = e.currentTarget, cnt = document.getElementById("cnt");
    let n = 3; cnt.hidden = false; cnt.textContent = ar(n); btn.disabled = true;
    stopLocalTimers();
    L.timer = setInterval(() => { n--; if (n > 0) cnt.textContent = ar(n); else { stopLocalTimers(); L.mostDone = q; render(true); } }, 800);
  });
};
VIEWS["l-titles"] = () => {
  const rows = ltRows(), top = rows[0]?.q.length || 0, win = rows.filter(r => r.q.length === top), old = top > 0 && Date.now() - ltAll().at > LT_MS;
  V.innerHTML = `<section><h2>ألقاب الشلة</h2>${top ? "" : `<p class="lead">ما فيه ألقاب لسا. العبوا «مين أكثر واحد؟» واختاروا مين أخذها.</p>`}
    ${top ? `<div class="card word pop ls-win"><span class="eyebrow">أكثر واحد أخذ ألقاب 👑</span><span class="mid">${win.length > 3 ? `${ar(win.length)} لاعبين` : esc(lAnd(win.map(r => lname(r.i))))}</span><span class="hint">${ltN(top)}${win.length > 1 ? " لكل واحد" : ""}</span></div>` : ""}
    ${old ? `<p class="hint center">هذي ألقاب من سهرة قبل. أول لقب جديد يبدأ سهرة جديدة.</p>` : ""}
    <div class="lt-list">${rows.map(r => `<div class="lt-p"><b>${esc(lname(r.i))}<small>${ltN(r.q.length)}</small></b><ul>${r.q.map(q => `<li>${esc(q)}</li>`).join("")}</ul></div>`).join("")}</div>
    ${top ? `<button class="lob-wa d-wa ls-wa" id="ltWa"><i>${ICO_WA}</i><span><b>أرسل الألقاب بالواتساب</b><small>${refOk() ? "لقروب الشلة · وكل واحد جديد = VIP أسبوع لك 👑" : "لقروب الشلة، والرابط يفتح اللعب على طول"}</small></span></button>` : ""}
    <div class="foot"><button class="btn" id="more">${top ? "كمّلوا الأسئلة" : "ابدأوا"}</button>${top ? `<button class="btn ghost" id="reset">امسح الألقاب</button>` : ""}</div></section>`;
  on("more", "click", () => go("l-most"));
  on("ltWa", "click", () => { const u = "https://wa.me/?text=" + encodeURIComponent(ltShareText()), w = window.open(u, "_blank"); if (!w) location.href = u; });
  on("reset", "click", e => { if (!confirmTap(e.currentTarget)) return; store.set("mostT", null); toast("انمسحت الألقاب"); render(true); });
};

// خمسة بعشر: واحد من الشلة يضغط مع كل إجابة صح، والخامسة توقف الوقت. ولو محد ضغط نسأل «قال خمسة؟» مثل أول. أسرع خمسة بالسهرة تنحفظ بالجوال بس
const f5Sec = ms => ar((Math.max(100, ms) / 1000).toFixed(1)).replace(".", "٫");
const f5Best = () => { const b = store.get("fiveBest", null); return b && b.t > 0 && b.i < L.count && Date.now() - b.at < LT_MS ? b : null; };
VIEWS["l-five"] = () => {
  if (!L.fivePrompt) L.fivePrompt = fresh("five", FIVE);
  L.fiveTurn = L.fiveTurn % L.count;
  const best = f5Best();
  V.innerHTML = `<section><div class="card prompt"><span class="eyebrow">الدور على ${esc(lname(L.fiveTurn))}</span><span class="eyebrow">اذكر خمسة…</span>
    <span class="mid">${esc(L.fivePrompt)}</span><div class="timer" aria-hidden="true"><i id="bar"></i></div><span class="count" id="sec">${ar(10)}</span>
    <div class="f5-dots" id="f5d" role="img" aria-label="${ar(0)} من ${ar(5)}">${"<i></i>".repeat(5)}</div></div>
    ${best ? `<p class="hint center" id="f5b">⚡ أسرع خمسة الليلة: <b>${esc(lname(best.i))}</b> في ${f5Sec(best.t)} ثانية</p>` : ""}
    <div class="foot" id="ff"><button class="btn" id="go">ابدأ العد</button><button class="btn ghost" id="sk">فئة ثانية</button>${lHasPts() ? `<button class="btn ghost" id="ls">النقاط 🏆</button>` : `<p class="hint center">واحد من الشلة يمسك الجوال ويضغط مع كل إجابة صح.</p>`}</div></section>`;
  on("ls", "click", () => { stopLocalTimers(); go("l-scores"); });
  const next = () => { L.fiveTurn = (L.fiveTurn + 1) % L.count; store.set("fiveTurn", L.fiveTurn); L.fivePrompt = null; render(true); };
  on("sk", "click", () => { stopLocalTimers(); L.fivePrompt = null; render(true); });
  on("go", "click", () => {
    const t0 = performance.now(), dur = 10000, ff = document.getElementById("ff"); let n = 0, over = false;
    // النتيجة: الأزرار تتأخر شوي عشان الضغطة الزايدة على زر العد ما تختار لحالها
    const end = ms => {
      over = true; if (L.raf) cancelAnimationFrame(L.raf); L.raf = null;
      const full = n >= 5, i = L.fiveTurn, b = f5Best(), rec = full && (!b || ms < b.t);
      const sec = document.getElementById("sec"); sec.textContent = full ? "كمّلها!" : "خلص الوقت!"; sec.classList.remove("f5-hot");
      ff.innerHTML = `<p class="hint center f5-q">${full ? `خمسة في ${f5Sec(ms)} ثانية ${rec && b ? "⚡ أسرع وحدة الليلة!" : "🔥"}` : n ? `انحسب له ${ar(n)} من ${ar(5)}. قال خمسة؟` : "قال خمسة؟"}</p><div class="row"><button class="btn good" id="y" disabled>${full ? "تنحسب (+١)" : "إيه (+١)"}</button><button class="btn danger" id="n" disabled>${full ? "ما تنحسب" : "لا"}</button></div>`;
      const y = document.getElementById("y"), no = document.getElementById("n");
      setTimeout(() => { y.disabled = no.disabled = false; }, 600);
      on("y", "click", () => { laddScore(i, 1); if (rec) store.set("fiveBest", { t: Math.round(ms), i, at: Date.now() }); toast("+١ لـ" + lname(i)); next(); });
      on("n", "click", next);
    };
    ff.innerHTML = `<button class="btn f5-tap" id="tap"><b>إجابة صح ✓</b><small>اضغط مع كل وحدة يقولها</small></button>`;
    on("tap", "click", () => {
      const ms = performance.now() - t0; if (over || n >= 5 || ms >= dur) return;
      n++; const d = document.getElementById("f5d");
      d.children[n - 1].className = "on"; d.setAttribute("aria-label", `${ar(n)} من ${ar(5)}`);
      try { navigator.vibrate?.(n === 5 ? 60 : 20); } catch (e) {}
      if (n === 5) { sfx("win"); end(ms); }
    });
    const tick = () => {
      const left = Math.max(0, dur - (performance.now() - t0));
      const bar = document.getElementById("bar"), sec = document.getElementById("sec");
      if (!bar || over) return;
      bar.style.transform = `scaleX(${left / dur})`;
      sec.textContent = ar(Math.ceil(left / 1000)); sec.classList.toggle("f5-hot", left <= 3000);
      if (left > 0) { L.raf = requestAnimationFrame(tick); return; }
      end(dur);
    };
    L.raf = requestAnimationFrame(tick);
  });
};

// حساب النقاط: جدول (لاعب × فئة) يبدأ كله ١٠ ويضغطون على المكرر والغلط. مجموع الحروف بالجوال بس (١٢ ساعة)، وفي «نتيجة السهرة» صاحب الحرف +٢ بس عشان ما تغطي أرقامها على باقي الألعاب
const hhTot = () => { const t = store.get("hhT", null); return t?.p && Date.now() - t.at < LT_MS ? t : { at: 0, n: 0, p: {} }; };
const hhCell = (h, i, c) => h.v[i + "_" + c] ?? 10;
const hhSum = (h, i) => h.c.reduce((a, c) => a + hhCell(h, i, c), 0);
function lHhScore() {
  const h = L.hs, ids = Array.from({ length: L.count }, (_, i) => i);
  if (h.stage === "score") {
    V.innerHTML = `<section><div><h2>احسبوا حرف «${esc(L.letter)}»</h2><p class="lead">كل الأجوبة ١٠. اضغطوا على المكرر يصير ٥، ومرة ثانية للغلط أو الفاضي يصير ٠. واللي ما لعب اضغطوا على اسمه.</p></div>
      <div class="hs" style="--n:${h.c.length}"><div class="hs-r hs-h"><span></span>${h.c.map(c => `<span>${HALL[c]}</span>`).join("")}<span>الكل</span></div>
      ${ids.map(i => `<div class="hs-r"><button class="hs-n" data-hn="${i}">${esc(lname(i))}</button>${h.c.map(c => `<button class="hs-c" data-hc="${i}_${c}" data-v="${hhCell(h, i, c)}" aria-label="${esc(lname(i))}، ${HALL[c]}: ${ar(hhCell(h, i, c))}">${ar(hhCell(h, i, c))}</button>`).join("")}<b data-hsum="${i}">${ar(hhSum(h, i))}</b></div>`).join("")}</div>
      <div class="foot"><button class="btn" id="hsOk">احسب النتيجة</button><button class="btn ghost" id="nl">حرف جديد بدون حساب</button></div></section>`;
    const put = (i, c, v) => { h.v[i + "_" + c] = v; const b = V.querySelector(`[data-hc="${i}_${c}"]`); b.dataset.v = v; b.textContent = ar(v); b.setAttribute("aria-label", `${lname(i)}، ${HALL[c]}: ${ar(v)}`); V.querySelector(`[data-hsum="${i}"]`).textContent = ar(hhSum(h, i)); };
    onAll("[data-hc]", b => { const [i, c] = b.dataset.hc.split("_").map(Number), v = hhCell(h, i, c); put(i, c, v === 10 ? 5 : v === 5 ? 0 : 10); });
    onAll("[data-hn]", b => { const i = +b.dataset.hn, v = hhSum(h, i) ? 0 : 10; h.c.forEach(c => put(i, c, v)); });
    on("nl", "click", () => { L.letter = L.hs = null; render(true); });
    on("hsOk", "click", () => {
      const t = hhTot(), top = Math.max(...ids.map(i => hhSum(h, i)));
      h.pts = ids.map(i => hhSum(h, i)); h.win = top ? ids.filter(i => h.pts[i] === top) : [];
      ids.forEach(i => { t.p[i] = (t.p[i] || 0) + h.pts[i]; }); t.n++; t.at = Date.now(); store.set("hhT", t);
      if (h.win.length < L.count) h.win.forEach(i => laddScore(i, 2)); // لو تعادلوا كلهم محد ياخذ
      h.tot = { ...t.p }; h.n = t.n; h.stage = "res"; render(true); window.scrollTo(0, 0);
    });
    return;
  }
  const rows = h.pts.map((p, i) => ({ i, p, t: h.tot[i] || 0 })).sort((a, b) => b.t - a.t || b.p - a.p), all = h.win.length === h.pts.length;
  rows.forEach((x, k) => x.k = k && rows[k - 1].t === x.t ? rows[k - 1].k : k + 1);
  V.innerHTML = `<section><div class="card word pop ls-win"><span class="eyebrow">حرف «${esc(L.letter)}»</span><span class="mid">${!h.win.length ? "محد جاب شي 😅" : all ? "تعادلتوا كلكم 🤝" : `${h.win.length > 3 ? `${ar(h.win.length)} لاعبين` : esc(lAnd(h.win.map(lname)))} 👑`}</span>${h.win.length && !all ? `<span class="hint">${ar(h.pts[h.win[0]])} نقطة بالحرف · +٢ في نقاط السهرة</span>` : ""}</div>
    <div class="field"><span class="label">${h.n > 1 ? `المجموع بعد ${h.n === 2 ? "حرفين" : h.n < 11 ? ar(h.n) + " حروف" : ar(h.n) + " حرف"}` : "الترتيب"}</span><div class="board">${rows.map(x => `<div class="r ${x.t && x.k === 1 ? "top" : ""}"><span class="rank">${ar(x.k)}</span><span class="nm">${esc(lname(x.i))}</span>${h.n > 1 ? `<span class="tag">+${ar(x.p)}</span>` : ""}<span class="pts">${ar(x.t)}</span></div>`).join("")}</div></div>
    <div class="foot"><button class="btn" id="nl">حرف جديد</button>${lHasPts() ? `<button class="btn ghost" id="ls">نقاط السهرة 🏆</button>` : ""}</div></section>`;
  on("nl", "click", () => { L.letter = L.hs = null; render(true); });
  on("ls", "click", () => go("l-scores"));
}
VIEWS["l-hhnj"] = () => {
  if (L.hs) return lHhScore();
  if (!L.letter) {
    L.usedLetters = (L.usedLetters || []).filter(l => LETTERS.includes(l));
    let left = LETTERS.filter(l => !L.usedLetters.includes(l));
    if (!left.length) { left = LETTERS.filter(l => l !== L.lastLetter); L.usedLetters = []; }
    L.letter = pick(left); L.lastLetter = L.letter; L.usedLetters.push(L.letter);
  }
  const hx = hxMine(), SECS = 60 + 10 * hx.length;
  V.innerHTML = `<section>
    <div class="hletter pop"><span class="eyebrow">الحرف</span><span class="hl">${esc(L.letter)}</span>
      <div class="timer" aria-hidden="true"><i id="bar"></i></div><span class="count" id="sec">${ar(SECS)}</span></div>
    <div class="hcats">${hIdx(hx).map(i => `<span>${HALL[i]}</span>`).join("")}</div>
    <p class="hint center">كل واحد يكتب بورقته ${["أربع", "خمس", "ست"][hx.length]} كلمات تبدأ بالحرف. ١٠ نقاط للجواب اللي محد كتبه، و٥ لو تكرر.</p>
    <div id="hxF">${hxField()}</div>
    <div class="foot" id="ff"><button class="btn" id="go">ابدأ الوقت</button><button class="btn ghost" id="nl">حرف ثاني</button></div></section>`;
  bindHx();
  on("nl", "click", () => { stopLocalTimers(); L.letter = null; render(true); });
  on("go", "click", () => {
    document.getElementById("hxF").hidden = true;
    // أول من يخلص يوقف الكل. الزر يتأخر ٣ ثواني عشان ضغطة «ابدأ» الزايدة ما توقف الوقت
    document.getElementById("ff").innerHTML = `<button class="btn danger" id="hStop" disabled>خلّصت! وقّفوا ✋</button>`;
    let stop = false; on("hStop", "click", () => { stop = true; });
    const t0 = performance.now(), dur = SECS * 1000;
    const tick = now => {
      const left = stop ? 0 : Math.max(0, dur - (now - t0)), hs = document.getElementById("hStop");
      if (hs?.disabled && now - t0 > 3000) hs.disabled = false;
      const bar = document.getElementById("bar"), sec = document.getElementById("sec");
      if (!bar) return;
      bar.style.transform = `scaleX(${left / dur})`;
      sec.textContent = left > 0 ? ar(Math.ceil(left / 1000)) : "وقّفوا! ✋";
      if (left > 0) { L.raf = requestAnimationFrame(tick); return; }
      L.raf = null;
      try { navigator.vibrate?.(200); } catch (e) {}
      document.getElementById("ff").innerHTML = `<button class="btn" id="hsGo" disabled>احسبوا النقاط 🧮</button><button class="btn ghost" id="nl2" disabled>حرف جديد</button>`;
      setTimeout(() => ["hsGo", "nl2"].forEach(x => { const b = document.getElementById(x); if (b) b.disabled = false; }), 600);
      on("hsGo", "click", () => { L.hs = { stage: "score", c: hIdx(hx), v: {} }; render(true); window.scrollTo(0, 0); });
      on("nl2", "click", () => { L.letter = null; render(true); });
    };
    L.raf = requestAnimationFrame(tick);
  });
};

/* ---------- مؤقت مشترك للألعاب المحلية ---------- */
function lCountdown(deadline, total, onEnd, barId = "lBar", secId = "lSec", onTick = null) {
  stopLocalTimers();
  const step = () => {
    const ms = deadline - Date.now(), bar = document.getElementById(barId), sec = document.getElementById(secId);
    if (!bar) { stopLocalTimers(); return; }
    bar.style.transform = `scaleX(${Math.max(0, Math.min(1, ms / total))})`;
    if (sec) { const s = Math.max(0, Math.ceil(ms / 1000)); sec.textContent = ar(s); sec.classList.toggle("low", s <= 5); }
    onTick?.(ms / 1000);
    if (ms <= 0) { stopLocalTimers(); onEnd(); }
  };
  L.timer = setInterval(step, 200); step();
}
const lPickName = (ids, attr) => `<div class="chips">${ids.map(i => `<button class="chip" data-${attr}="${i}">${esc(lname(i))}</button>`).join("")}</div>`;

/* ---------- كمّل الكلمة (بجوال واحد) ---------- */
L.kTeams = store.get("kTeams", []);
L.kSet = store.get("kSet", { n: 10, secs: 15 });
const lkTeam = i => L.kTeams[i] === "r" || L.kTeams[i] === "b" ? L.kTeams[i] : (i % 2 ? "b" : "r");
const lkMem = t => Array.from({ length: L.count }, (_, i) => i).filter(i => lkTeam(i) === t);
VIEWS["l-kal"] = () => {
  const team = t => `<div class="kteam ${t}"><b>الفريق ${kTeamName(t)}</b><div class="chips">${lkMem(t).map(i => `<button class="chip" data-kt="${i}">${esc(lname(i))} ⇄</button>`).join("") || `<span class="hint">فاضي</span>`}</div></div>`;
  V.innerHTML = `<section><h2>كمّل الكلمة</h2><p class="lead">كلمة ناقصة حروف. كل دور واحد من فريق يحط حرف أو يقول الكلمة كاملة قبل يخلص وقته، ويمرر الجوال للفريق الثاني.</p>
    <div class="field"><span class="label">الفرق (اضغط على الاسم عشان تنقله)</span><div class="kteams">${team("r")}${team("b")}</div></div>
    <div class="field"><span class="label">كم كلمة؟</span><div class="chips">${[10, 15, 20].map(n => `<button class="chip" data-kn="${n}" aria-pressed="${L.kSet.n === n}">${ar(n)}</button>`).join("")}</div></div>
    <div class="field"><span class="label">ثواني كل دور</span><div class="chips">${[10, 15, 20, 30].map(n => `<button class="chip" data-ks="${n}" aria-pressed="${L.kSet.secs === n}">${ar(n)}</button>`).join("")}</div></div>
    <div class="foot"><button class="btn" id="go">ابدأ</button><button class="btn ghost" id="roster">✏️ عدّل اللاعبين</button></div></section>`;
  onAll("[data-kt]", b => { const i = +b.dataset.kt; for (let k = 0; k < L.count; k++) L.kTeams[k] = lkTeam(k); L.kTeams[i] = lkTeam(i) === "r" ? "b" : "r"; store.set("kTeams", L.kTeams); render(true); });
  onAll("[data-kn]", b => { L.kSet.n = +b.dataset.kn; store.set("kSet", L.kSet); render(true); });
  onAll("[data-ks]", b => { L.kSet.secs = +b.dataset.ks; store.set("kSet", L.kSet); render(true); });
  on("roster", "click", () => go("l-players"));
  on("go", "click", () => {
    if (!lkMem("r").length || !lkMem("b").length) return toast("لازم يكون في كل فريق لاعب واحد على الأقل");
    lkStart("r"); go("l-kq");
  });
};
// first: الفريق اللي يبدأ (في الثأر يبدأ الفريق الثاني). st: لكل لاعب نقاطه p وكم كلمة كمّلها w. shot: أقوى لقطة (كلمة كاملة وباقي أكثر حروف)
function lkStart(first) {
  L.kg = { n: L.kSet.n, secs: L.kSet.secs, idx: 0, pts: { r: 0, b: 0 }, won: { r: 0, b: 0 }, ti: { r: -1, b: -1 }, first, st: {}, shot: null };
  lkWord();
}
// سلسلة الفوز بين الفريقين بالسهرة. بالجوال بس، وتبدأ من جديد لو تغيّرت الفرق أو بعد ١٢ ساعة
const lkSerKey = () => L.count + ":" + lkMem("r").join(",");
const lkSer = () => { const x = store.get("kalS", null); return x && x.k === lkSerKey() && Date.now() - x.at < LT_MS ? x : { k: lkSerKey(), at: 0, r: 0, b: 0 }; };
const lkStars = g => { const a = Object.entries(g.st).map(([i, x]) => ({ i: +i, ...x })), m = Math.max(0, ...a.map(x => x.p)); return m ? a.filter(x => x.p === m) : []; };
const lkPts = n => n === 1 ? "نقطة" : n === 2 ? "نقطتين" : n <= 10 ? ar(n) + " نقاط" : ar(n) + " نقطة";
const lkWords = n => n === 1 ? "كلمة" : n === 2 ? "كلمتين" : n > 2 && n <= 10 ? ar(n) + " كلمات" : ar(n) + " كلمة";
const lkShot = x => `⚡ أقوى لقطة: «${x.w}» من ${lname(x.i)}، وباقي ${x.h === 2 ? "حرفين" : ar(x.h) + " حروف"}`;
function lkShareText() {
  const g = L.kg, win = g.pts.r === g.pts.b ? "" : g.pts.r > g.pts.b ? "r" : "b", s = lkSer(), st = lkStars(g), url = appLink() + "?go=local" + (refOk() ? "&ref=" + encodeURIComponent(me.username.toLowerCase()) : "");
  const line = t => `${t === "r" ? "🔴" : "🔵"} ${kTeamName(t)}: ${ar(g.pts[t])} (${lkMem(t).map(lname).join("، ")})`;
  return `🔤 كمّل الكلمة في روق\n\n${win ? `🏆 *فاز الفريق ${kTeamName(win)}*` : "🤝 *تعادل*"}\n${line("r")}\n${line("b")}\n${s.r + s.b > 1 ? `🔥 فوز السهرة: الأحمر ${ar(s.r)}، والأزرق ${ar(s.b)}\n` : ""}${st.length ? `⭐ نجم الجولة: *${tfNames(st)}*\n` : ""}${g.shot ? lkShot(g.shot) + "\n" : ""}\nمين يقدر علينا؟ 😏 العبوها بجوال واحد وبدون حساب:\n${url}`;
}
function lkWord() {
  const g = L.kg;
  const word = fresh("kal", KALIMA), Ls = [...word];
  const hideN = Math.max(2, Math.min(Ls.length - 1, Math.round(Ls.length * 0.6)));
  const hide = new Set(shuffle(Ls.map((_, i) => i)).slice(0, hideN));
  g.word = word; g.mask = Ls.map((c, i) => hide.has(i) ? "" : c);
  g.idx++; g.feed = []; g.stage = "q"; g.last = null; g.miss = 0;
  lkTurn((g.idx % 2 === 1) === (g.first === "r") ? "r" : "b");
}
function lkTurn(t) {
  const g = L.kg, mem = lkMem(t);
  g.team = t; g.ti[t] = (g.ti[t] + 1) % Math.max(1, mem.length); g.turn = mem[g.ti[t]] ?? 0;
  g.deadline = Date.now() + g.secs * 1000; g.ready = false;
}
function lkMove(text, timeout) {
  const g = L.kg; if (!g || g.stage !== "q") return;
  const Ls = [...g.word], t = cleanMsg(text || "").slice(0, 20), team = g.team;
  const entry = { i: g.turn, team }, was = g.pts[team], left = g.mask.filter(c => !c).length;
  if (timeout) entry.to = 1;
  else if ([...kn(t)].length === 1) {
    const l = kn(t); let got = 0;
    Ls.forEach((c, i) => { if (!g.mask[i] && kn(c) === l) { g.mask[i] = c; got++; } });
    entry.l = t; entry.ok = got > 0; g.pts[team] += got;
  } else {
    const w = kn(g.word), x = kn(t);
    const ok = x === w || "ال" + x === w || x === "ال" + w;
    entry.w = t; entry.ok = ok;
    if (ok) { g.pts[team] += left + 3; g.mask = Ls; entry.full = 1; if (left > 1 && left > (g.shot?.h || 0)) g.shot = { i: g.turn, w: g.word, h: left }; }
  }
  g.feed = [...g.feed, entry].slice(-6); g.miss = entry.ok ? 0 : g.miss + 1;
  const done = g.mask.every(Boolean), st = g.st[g.turn] = g.st[g.turn] || { p: 0, w: 0 };
  if (done && !entry.full) g.pts[team] += 3;
  st.p += g.pts[team] - was; if (done) st.w++;
  if (done) {
    g.won[team]++; g.stage = "res"; g.last = { team, i: g.turn };
  } else lkTurn(team === "r" ? "b" : "r");
  render(true);
}
// محد عرفها (٤ أدوار ورا بعض بدون فايدة): حرف مجاني بدون نقاط، أو كلمة ثانية
const LK_STUCK = 4;
function lkHelp() {
  const g = L.kg, Ls = [...g.word], hid = Ls.map((_, i) => i).filter(i => !g.mask[i]);
  const l = kn(Ls[pick(hid)]), same = hid.filter(i => kn(Ls[i]) === l);
  if (same.length === hid.length) return lkSkip(); // الحرف يكمّل الكلمة: ما نعطيها لأحد
  same.forEach(i => g.mask[i] = Ls[i]); g.miss = 0; render(true);
}
function lkSkip() { const g = L.kg; g.mask = [...g.word]; g.stage = "res"; g.last = null; render(true); }
const lkScore = g => `<div class="kscore"><div class="kt r ${g.team === "r" && g.stage === "q" ? "now" : ""}"><span>الأحمر</span><b>${ar(g.pts.r)}</b></div>
  <span class="kvs">${ar(g.idx)} / ${ar(g.n)}</span><div class="kt b ${g.team === "b" && g.stage === "q" ? "now" : ""}"><span>الأزرق</span><b>${ar(g.pts.b)}</b></div></div>`;
const lkFeed = g => g.feed.slice().reverse().map(f => `<div class="kf ${f.team}"><b>${esc(lname(f.i))}</b> ${f.to ? "خلص وقته ⏰" : f.l ? `حط <span class="kl">${esc(f.l)}</span> ${f.ok ? "✅" : "❌"}` : `قال «${esc(f.w)}» ${f.ok ? "✅" : "❌"}`}</div>`).join("");
VIEWS["l-kq"] = () => {
  const g = L.kg; if (!g) return go("l-kal");
  stopLocalTimers();
  if (g.stage === "end") {
    const win = g.pts.r === g.pts.b ? "" : g.pts.r > g.pts.b ? "r" : "b";
    if (win && !g.scored) { lkMem(win).forEach(i => laddScore(i, 1)); g.scored = true; const x = lkSer(); x[win]++; x.at = Date.now(); store.set("kalS", x); }
    const ser = lkSer(), stars = lkStars(g), any = stars.length > 0;
    const team = t => `<div class="kteam ${t}"><b>الفريق ${kTeamName(t)}</b><span class="kbig">${ar(g.pts[t])}</span><span class="hint">${lkWords(g.won[t])}</span>
      <div class="kmem">${lkMem(t).map(i => `<span>${esc(lname(i))}</span>`).join("")}</div></div>`;
    V.innerHTML = `<section><div class="card pop ${win}" style="min-height:120px"><span class="eyebrow">النتيجة</span><span class="big">${win ? `فاز ${kTeamName(win)} 🏆` : "تعادل 🤝"}</span>${ser.r + ser.b > 1 ? `<span class="hint" id="kSer">فوز السهرة: الأحمر ${ar(ser.r)}، والأزرق ${ar(ser.b)} 🔥</span>` : ""}</div>
      <div class="kteams">${team("r")}${team("b")}</div>
      ${any ? `<div class="card word pop ls-win" id="kStar"><span class="eyebrow">نجم الجولة ⭐</span><span class="mid">${esc(tfNames(stars))}</span><span class="hint">${lkPts(stars[0].p)}${stars.length > 1 ? " لكل واحد" : stars[0].w ? ` · ${lkWords(stars[0].w)}` : ""}</span>${g.shot ? `<span class="hint">${esc(lkShot(g.shot))}</span>` : ""}</div>
      <button class="lob-wa d-wa ls-wa" id="kWa"><i>${ICO_WA}</i><span><b>أرسل النتيجة بالواتساب</b><small>${refOk() ? "لقروب الشلة · وكل واحد جديد = VIP أسبوع لك 👑" : "لقروب الشلة، والرابط يفتح اللعب على طول"}</small></span></button>` : ""}
      <div class="foot"><button class="btn" id="rem" disabled>${win ? "نبي ثأر! نفس الفرق 🔥" : "جولة تحسمها، نفس الفرق 🔥"}</button><button class="btn ghost" id="again">غيّروا الفرق</button>${lHasPts() ? `<button class="btn ghost" id="ls">النقاط 🏆</button>` : ""}<button class="btn ghost" id="back">رجوع</button></div></section>`;
    on("ls", "click", () => go("l-scores"));
    setTimeout(() => { const b = document.getElementById("rem"); if (b) b.disabled = false; }, 600); // الضغطة الزايدة ما تتخطى النتيجة
    on("rem", "click", () => { lkStart(g.first === "r" ? "b" : "r"); render(true); window.scrollTo(0, 0); });
    on("kWa", "click", () => { const u = "https://wa.me/?text=" + encodeURIComponent(lkShareText()), w = window.open(u, "_blank"); if (!w) location.href = u; });
    on("again", "click", () => go("l-kal")); on("back", "click", () => go("local"));
    return;
  }
  if (g.stage === "res") {
    V.innerHTML = `<section>${lkScore(g)}
      <div class="card prompt pop ${g.last?.team || ""}"><span class="eyebrow">الكلمة كانت</span>${kSlots([...g.word], true)}
        <span class="hint">${g.last ? `كمّلها ${esc(lname(g.last.i))} من الفريق ${kTeamName(g.last.team)} 🎉` : "محد عرفها 😅"}</span></div>
      <div class="kfeed">${lkFeed(g)}</div>
      <div class="foot"><button class="btn" id="nx">${g.idx >= g.n ? "شوف النتيجة 🏆" : "الكلمة الجاية"}</button></div></section>`;
    on("nx", "click", () => { if (g.idx >= g.n) g.stage = "end"; else lkWord(); render(true); });
    return;
  }
  if (!g.ready) {
    V.innerHTML = `<section>${lkScore(g)}${kSlots(g.mask)}
      <div class="card tap ${g.team}" id="rd" role="button" tabindex="0"><span class="eyebrow">الجوال عند · الفريق ${kTeamName(g.team)}</span><span class="big">${esc(lname(g.turn))}</span><span class="hint">اضغط إذا جاهز، والوقت يبدأ (${ar(g.secs)} ثانية)</span></div>
      ${g.miss >= LK_STUCK ? `<div class="field" id="kStuck"><span class="label">صعبة؟ محد عرفها 😅</span><div class="row"><button class="btn small" id="kHelp">💡 اكشفوا حرف</button><button class="btn small ghost" id="kSkip">كلمة ثانية</button></div></div>` : ""}
      <div class="kfeed">${lkFeed(g)}</div>
      <div class="foot"><button class="btn ghost" id="quit">إنهاء اللعبة</button></div></section>`;
    const start = () => { g.ready = true; g.deadline = Date.now() + g.secs * 1000; render(true); };
    on("rd", "click", start); on("rd", "keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); start(); } });
    on("kHelp", "click", lkHelp); on("kSkip", "click", lkSkip);
    on("quit", "click", e => { if (confirmTap(e.currentTarget, "تنهيها؟")) { g.stage = "end"; render(true); } });
    return;
  }
  V.innerHTML = `<section class="kal">${lkScore(g)}${kSlots(g.mask)}
    <div class="kturn ${g.team}"><span>دور ${esc(lname(g.turn))} · الفريق ${kTeamName(g.team)}</span><span class="dleft" id="lSec"></span></div>
    <div class="timer"><i id="lBar"></i></div>
    <form class="kform" id="kF"><input class="txt" id="kIn" maxlength="20" dir="rtl" autocomplete="off" placeholder="حرف واحد، أو الكلمة كاملة" aria-label="حرفك أو الكلمة"><button class="btn">أرسل</button></form>
    <p class="hint center">حرف صح = نقطة لكل مكان يطلع فيه. الكلمة كاملة صح = نقاط الحروف الباقية + ٣.</p>
    <div class="kfeed" aria-live="polite">${lkFeed(g)}</div></section>`;
  const inp = document.getElementById("kIn"); setTimeout(() => inp?.focus(), 50);
  on("kF", "submit", e => { e.preventDefault(); const v = inp.value; if (!v.trim()) return; stopLocalTimers(); lkMove(v); });
  lCountdown(g.deadline, g.secs * 1000, () => lkMove("", true));
};

/* ---------- ارسم وخمّن (بجوال واحد) ---------- */
const LDRAW_SECS = 80;
function lDrawNew(next) {
  const d = L.dr || (L.dr = { turn: -1, deck: [] });
  if (next !== false) d.turn = (d.turn + 1) % L.count;
  d.word = fresh("draw", DRAW); d.hint = {}; d.stage = "pass"; d.strokes = []; d.got = null;
}
function lBindPad(cv, strokes) {
  let cur = null, raf = 0;
  const pt = e => { const r = cv.getBoundingClientRect(); return [Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 1000), Math.round(Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) * 1000)]; };
  const repaint = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paintCanvas(cv, strokes); }); };
  cv.addEventListener("pointerdown", e => { e.preventDefault(); cv.setPointerCapture?.(e.pointerId); cur = { c: DRAWS.c, w: DRAWS.w, p: pt(e) }; strokes.push(cur); repaint(); });
  cv.addEventListener("pointermove", e => { if (!cur) return; e.preventDefault(); const [x, y] = pt(e), p = cur.p; if (Math.abs(x - p[p.length - 2]) + Math.abs(y - p[p.length - 1]) < 6) return; p.push(x, y); repaint(); });
  const end = () => cur = null;
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end); cv.addEventListener("pointerleave", end);
}
// معرض السهرة: كل رسمة خلصت تنحفظ بالجوال بس (d الرسام، g مين عرفها أو null، s بكم ثانية، k الخطوط، b أطرف رسمة)، وسهرة جديدة (بعد ١٢ ساعة) تبدأ من جديد
const dgAll = () => { const t = store.get("drG", null); return Array.isArray(t?.l) && Date.now() - t.at < LT_MS ? t : { at: 0, l: [] }; };
const dgRows = () => dgAll().l.map((x, n) => ({ ...x, n })).filter(x => x.d < L.count);
function dgSave(l) {
  while (l.length > 24 || (l.length > 1 && l.reduce((n, x) => n + x.k.length, 0) > 1e6)) l.shift(); // عشان ذاكرة الجوال ما تمتلي
  store.set("drG", { at: Date.now(), l });
}
function dgAdd(d) { if (d.strokes.length) dgSave([...dgAll().l, { w: d.word, d: d.turn, g: d.got, s: d.got == null ? 0 : d.secs, k: encStrokes(d.strokes) }]); }
// رسّام السهرة: أكثر واحد انعرفت رسماته، ولو تساووا فاللي رسم أقل
function dgTop(rows) {
  const p = {}; rows.forEach(x => { const o = p[x.d] = p[x.d] || { i: x.d, n: 0, k: 0 }; o.n++; if (x.g != null) o.k++; });
  const a = Object.values(p), k = Math.max(0, ...a.map(x => x.k)), n = Math.min(...a.filter(x => x.k === k).map(x => x.n));
  return { k, n, win: k ? a.filter(x => x.k === k && x.n === n) : [], fast: rows.filter(x => x.g != null && x.g < L.count).sort((a, b) => a.s - b.s)[0] };
}
const dgSec = n => n === 1 ? "ثانية" : n === 2 ? "ثانيتين" : n <= 10 ? ar(n) + " ثواني" : ar(n) + " ثانية";
const dgFast = f => `⚡ أسرع تخمين: ${lname(f.g)} عرف «${f.w}» بـ${dgSec(f.s)}`;
// صورة المعرض: أطرف رسمة أول شي وبعدها آخر الرسمات، لين ٤
function dgShare(rows = dgRows(), nm = lname, sub) {
  const t = sub ? null : dgTop(rows), list = [...rows].sort((a, b) => (b.b || 0) - (a.b || 0) || b.n - a.n).slice(0, 4);
  const S = 1000, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d"), one = list.length === 1, C = one ? S : S / 2, I = C - 100;
  g.fillStyle = "#2a2146"; g.fillRect(0, 0, S, S); g.direction = "rtl"; g.textAlign = "center";
  const lines = Math.ceil(list.length / 2), y0 = (S - lines * C) / 2;
  list.forEach((x, n) => {
    const row = Math.floor(n / 2), alone = n === list.length - 1 && n % 2 === 0, X = (alone ? (S - C) / 2 : n % 2 ? 0 : C) + 50, Y = y0 + row * C + 8;
    const cv = document.createElement("canvas"); paintCanvas(cv, decStrokes(x.k), I);
    g.save(); rr(g, X, Y, I, I, 26); g.clip(); g.drawImage(cv, X, Y); g.restore();
    g.strokeStyle = x.b ? "#f2b134" : "#3d3263"; g.lineWidth = 6; rr(g, X, Y, I, I, 26); g.stroke();
    let fs = one ? 48 : 36; const tx = `${x.b ? "😂 " : ""}${x.w} · ${nm(x.d)}`, font = () => g.font = `700 ${fs}px 'IBM Plex Sans Arabic', Tahoma, sans-serif`;
    font(); while (g.measureText(tx).width > C - 24 && fs > 22) { fs -= 2; font(); }
    g.fillStyle = "#f7f0e3"; g.fillText(tx, X + I / 2, Y + I + 60);
  });
  openSummary({ sheetTitle: "معرض السهرة 🎨", game: "ارسم وخمّن 🎨", head: "معرض رسمات سهرتنا", names: [], quote: "", img: c, imgSize: 610,
    sub: sub || [t.win.length ? `🎨 رسّام السهرة: ${tfNames(t.win)}` : "محد عرف ولا رسمة 😂", t.fast ? dgFast(t.fast) : ""].filter(Boolean).join("\n"), board: [] });
}
function dgShareText() {
  const rows = dgRows(), t = dgTop(rows), best = rows.find(x => x.b), url = appLink() + "?go=local" + (refOk() ? "&ref=" + encodeURIComponent(me.username.toLowerCase()) : "");
  return `🎨 معرض رسمات سهرتنا في روق\n\n${t.win.length ? `👑 رسّام السهرة: *${tfNames(t.win)}*\n` : ""}${best ? `😂 أطرف رسمة: «${best.w}» من ${lname(best.d)}\n` : ""}${t.fast ? dgFast(t.fast) + "\n" : ""}\n${rows.slice(-12).map(x => `${x.g != null ? "✅" : "❌"} ${x.w} (${lname(x.d)})`).join("\n")}\n\nمين يرسم أحسن منكم؟ 😏 العبوها بجوال واحد وبدون حساب:\n${url}`;
}
VIEWS["l-dgal"] = () => {
  const rows = dgRows().reverse(), t = dgTop(rows), any = rows.length > 0;
  V.innerHTML = `<section><h2>معرض السهرة</h2>${any ? "" : `<p class="lead">ما فيه رسمات لسا. العبوا «ارسم وخمّن» وتتعلّق هنا.</p>`}
    ${any ? `<div class="card word pop ls-win"><span class="eyebrow">رسّام السهرة 🎨</span><span class="mid">${t.win.length ? esc(tfNames(t.win)) : "محد عرف ولا رسمة 😂"}</span>${t.win.length ? `<span class="hint">انعرفت ${ar(t.k)} من ${ar(t.n)}${t.win.length > 1 ? " لكل واحد" : ""}</span>` : ""}${t.fast ? `<span class="hint">${esc(dgFast(t.fast))}</span>` : ""}</div>
    <div class="field"><span class="label">وش أطرف رسمة؟ 😂 اضغطوا عليها وتنرسم من جديد</span>
    <div class="dg-grid">${rows.map(x => `<button class="dg-i" data-dg="${x.n}" aria-pressed="${!!x.b}"><canvas aria-hidden="true"></canvas><b>${esc(x.w)}</b><small>${esc(lname(x.d))}</small><small class="${x.g != null ? "ok" : ""}">${x.g == null ? "محد عرفها" : x.g < L.count ? `عرفها ${esc(lname(x.g))}` : "انعرفت"}</small></button>`).join("")}</div></div>
    <button class="btn" id="dgImg">📸 شارك المعرض صورة</button>
    <button class="lob-wa d-wa ls-wa" id="dgWa"><i>${ICO_WA}</i><span><b>أرسل النتيجة بالواتساب</b><small>${refOk() ? "لقروب الشلة · وكل واحد جديد = VIP أسبوع لك 👑" : "لقروب الشلة، والرابط يفتح اللعب على طول"}</small></span></button>` : ""}
    <div class="foot"><button class="btn ${any ? "ghost" : ""}" id="more" ${any ? "disabled" : ""}>${any ? "كمّلوا الرسم" : "ابدأوا"}</button>${lHasPts() ? `<button class="btn ghost" id="ls">نقاط السهرة 🏆</button>` : ""}${any ? `<button class="btn ghost" id="reset">امسح المعرض</button>` : ""}</div></section>`;
  if (any) setTimeout(() => { const b = document.getElementById("more"); if (b) b.disabled = false; }, 600); // الضغطة الزايدة ما تتخطى المعرض
  const sk = {}; rows.forEach(x => { sk[x.n] = decStrokes(x.k); paintCanvas(V.querySelector(`[data-dg="${x.n}"] canvas`), sk[x.n]); });
  onAll("[data-dg]", b => {
    const n = +b.dataset.dg, l = dgAll().l, was = l[n]?.b; if (!l[n]) return;
    l.forEach(x => delete x.b); if (!was) l[n].b = 1; dgSave(l);
    V.querySelectorAll("[data-dg]").forEach(x => x.setAttribute("aria-pressed", +x.dataset.dg === n && !was));
    const cv = b.querySelector("canvas"); if (!was && !(Date.now() - (cv._t || 0) < 2200)) { cv._t = Date.now(); replayDraw(cv, sk[n], 2000); }
  });
  on("dgImg", "click", () => dgShare());
  on("dgWa", "click", () => { const u = "https://wa.me/?text=" + encodeURIComponent(dgShareText()), w = window.open(u, "_blank"); if (!w) location.href = u; });
  on("more", "click", () => go("l-draw"));
  on("ls", "click", () => go("l-scores"));
  on("reset", "click", e => { if (!confirmTap(e.currentTarget)) return; store.set("drG", null); toast("انمسح المعرض"); render(true); });
};
VIEWS["l-draw"] = () => {
  if (!L.dr || L.dr.turn >= L.count) { L.dr = null; lDrawNew(); }
  const d = L.dr, drawer = d.turn;
  stopLocalTimers();
  if (d.stage === "pass") {
    V.innerHTML = `<section><div><h2>ارسم وخمّن</h2><p class="lead">الرسام يشوف الكلمة بالسر ويرسمها، والباقين يخمّنون بصوت عالي.</p></div>
      <div class="card tap" id="pc" role="button" tabindex="0"><span class="eyebrow">الرسام</span><span class="big">${esc(lname(drawer))}</span><span class="hint">خذ الجوال وتأكد محد يشوف، واضغط عشان تشوف الكلمة</span></div>
      <div class="foot"><button class="btn ghost" id="skip">خل غيره يرسم</button>${dgRows().length ? `<button class="btn ghost" id="gal">معرض السهرة 🎨</button>` : ""}</div></section>`;
    const show = () => { d.stage = "peek"; render(true); };
    on("pc", "click", show); on("pc", "keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(); } });
    on("skip", "click", () => { lDrawNew(); render(true); });
    on("gal", "click", () => go("l-dgal"));
    return;
  }
  if (d.stage === "peek") {
    V.innerHTML = `<section><div class="card word pop"><span class="eyebrow">ارسم</span><span class="big">${esc(d.word)}</span><span class="hint">بدون كتابة حروف أو أرقام 😉</span></div>
      <div class="foot"><button class="btn" id="go">حفظتها، ابدأ الرسم (${ar(LDRAW_SECS)} ثانية)</button><button class="btn ghost" id="nw">كلمة ثانية</button></div></section>`;
    on("go", "click", () => { d.stage = "draw"; d.deadline = Date.now() + LDRAW_SECS * 1000; render(true); });
    on("nw", "click", () => { lDrawNew(false); d.stage = "peek"; render(true); });
    return;
  }
  if (d.stage === "draw") {
    V.innerHTML = `<section class="drawv">
      <div class="dtop"><div class="dword"><span class="hint">يرسم ${esc(lname(drawer))} · خمّنوا بصوت عالي!</span><span id="lMask"></span></div><span class="dleft" id="lSec"></span></div>
      <div class="timer"><i id="lBar"></i></div>
      <div class="dpad mine"><canvas id="lCanvas" aria-label="لوحة الرسم"></canvas></div>
      <div class="dtools">
        <div class="dcols">${DCOLORS.map((c, i) => `<button class="dcol" data-dc="${i}" style="--c:${c}" aria-label="لون" aria-pressed="${DRAWS.c === i}"></button>`).join("")}</div>
        <div class="drow">${DSIZES.map((s, i) => `<button class="dsz" data-ds="${i}" aria-label="حجم ${i + 1}" aria-pressed="${DRAWS.w === i}"><i style="width:${6 + i * 7}px;height:${6 + i * 7}px"></i></button>`).join("")}
          <button class="btn small ghost" id="dUndo">↩︎ تراجع</button><button class="btn small ghost" id="dClear">مسح</button></div></div>
      <div class="foot"><button class="btn good" id="got">أحد عرفها! 🎉</button><button class="btn ghost" id="pk">👁 اضغط مطوّل تشوف الكلمة</button></div></section>`;
    const cv = document.getElementById("lCanvas");
    paintCanvas(cv, d.strokes); lBindPad(cv, d.strokes);
    onAll("[data-dc]", b => { DRAWS.c = Number(b.dataset.dc); V.querySelectorAll("[data-dc]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
    onAll("[data-ds]", b => { DRAWS.w = Number(b.dataset.ds); V.querySelectorAll("[data-ds]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
    on("dUndo", "click", () => { d.strokes.pop(); paintCanvas(cv, d.strokes); });
    on("dClear", "click", e => { if (!confirmTap(e.currentTarget, "أكيد؟")) return; d.strokes.length = 0; paintCanvas(cv, d.strokes); });
    const pk = document.getElementById("pk"), lbl = pk.textContent;
    pk.addEventListener("pointerdown", e => { e.preventDefault(); pk.textContent = d.word; });
    ["pointerup", "pointerleave", "pointercancel"].forEach(ev => pk.addEventListener(ev, () => pk.textContent = lbl));
    pk.addEventListener("contextmenu", e => e.preventDefault());
    on("got", "click", () => { stopLocalTimers(); d.left = Math.max(1000, d.deadline - Date.now()); d.secs = Math.max(1, LDRAW_SECS - Math.round(d.left / 1000)); d.stage = "who"; render(true); });
    const lens = d.word.split(" ").map(x => x.length);
    const mask = () => { const m = document.getElementById("lMask"); if (m) m.innerHTML = dMaskHtml(lens, d.hint); };
    d.hint = d.hint || {}; mask();
    lCountdown(d.deadline, LDRAW_SECS * 1000, () => { d.stage = "res"; dgAdd(d); render(true); }, "lBar", "lSec", secs => {
      const due = Math.min(dHintMax(d.word), DHINT_AT.filter(x => secs <= x).length);
      if (secs > 0 && Object.keys(d.hint).length < due) { d.hint = dHintAdd(d.word, d.hint); mask(); }
    });
    return;
  }
  if (d.stage === "who") {
    const others = Array.from({ length: L.count }, (_, i) => i).filter(i => i !== drawer);
    V.innerHTML = `<section><div class="card word pop"><span class="eyebrow">الكلمة</span><span class="big">${esc(d.word)}</span></div>
      <div class="field"><span class="label">مين عرفها أول؟ (+٢ له و+١ للرسام)</span>${lPickName(others, "gw")}</div>
      <div class="foot"><button class="btn ghost" id="bk">لا، نكمل رسم</button></div></section>`;
    onAll("[data-gw]", b => { d.got = +b.dataset.gw; laddScore(d.got, 2); laddScore(drawer, 1); d.stage = "res"; dgAdd(d); render(true); });
    on("bk", "click", () => { d.deadline = Date.now() + d.left; d.stage = "draw"; render(true); }); // الوقت يوقف وهم يختارون
    return;
  }
  const endR = drawer === L.count - 1 && dgRows().length > 0; // خلصت اللفة: نوري المعرض
  V.innerHTML = `<section><div class="card prompt pop" style="min-height:110px"><span class="eyebrow">الكلمة كانت</span><span class="big">${esc(d.word)}</span>
      <span class="hint">${d.got != null ? `عرفها ${esc(lname(d.got))} 🎉` : "خلص الوقت ومحد عرفها 😅"}</span></div>
    <div class="dpad"><canvas id="lCanvas" aria-label="الرسمة"></canvas></div>
    <div class="foot"><button class="btn" id="nx">${endR ? "شوفوا معرض السهرة 🎨" : `اللي بعده يرسم: ${esc(lname((drawer + 1) % L.count))}`}</button><button class="btn ghost" id="ls">النقاط</button></div></section>`;
  paintCanvas(document.getElementById("lCanvas"), d.strokes);
  on("nx", "click", () => { lDrawNew(); if (endR) go("l-dgal"); else render(true); });
  on("ls", "click", () => go("l-scores"));
};

/* ---------- صح ولا خطأ (بجوال واحد) ---------- */
// أقوى ممثل وكاشف الكذب: f كم واحد انخدع فيه (مجموع كل أدواره)، t كم مرة تكلم، h كم مرة عرفها، s كم مرة خمّن. بالجوال بس، وسهرة جديدة (بعد ١٢ ساعة) تبدأ من جديد
const tfAll = () => { const t = store.get("tfS", null); return t?.p && Date.now() - t.at < LT_MS ? t : { at: 0, p: {} }; };
const tfRows = () => { const p = tfAll().p; return Array.from({ length: L.count }, (_, i) => ({ i, f: 0, t: 0, h: 0, s: 0, ...p[i] })).filter(x => x.t || x.s); };
function tfLog(teller, others, right) {
  const d = tfAll(), at = i => d.p[i] = d.p[i] || { f: 0, t: 0, h: 0, s: 0 };
  const a = at(teller); a.t++; a.f += others.length - right.length;
  others.forEach(i => { const b = at(i); b.s++; if (right.includes(i)) b.h++; });
  d.at = Date.now(); store.set("tfS", d);
}
// الكاشف: أكثر واحد عرفها، ولو تساووا فاللي خمّن أقل
const tfTop = rows => {
  const f = Math.max(0, ...rows.map(x => x.f)), h = Math.max(0, ...rows.map(x => x.h)), s = Math.min(...rows.filter(x => x.h === h).map(x => x.s));
  return { f, h, s, act: f ? rows.filter(x => x.f === f) : [], det: h ? rows.filter(x => x.h === h && x.s === s) : [] };
};
const tfNames = a => a.length > 3 ? `${ar(a.length)} لاعبين` : lAnd(a.map(x => lname(x.i)));
function tfShareText(rows = tfRows(), nm = lname) {
  const k = tfTop(rows), tfNames = a => a.length > 3 ? `${ar(a.length)} لاعبين` : lAnd(a.map(x => nm(x.i))), url = appLink() + "?go=local" + (refOk() ? "&ref=" + encodeURIComponent(me.username.toLowerCase()) : "");
  return `🎭 صح ولا خطأ في روق\n\n${k.act.length ? `🎭 أقوى ممثل: *${tfNames(k.act)}*\n     +${ar(k.f)} من اللي انخدعوا\n` : ""}${k.det.length ? `🕵️ كاشف الكذب: *${tfNames(k.det)}*\n     عرفها ${ar(k.h)} من ${ar(k.s)}\n` : ""}\n${rows.map(x => `▫️ ${nm(x.i)}: خدع ${ar(x.f)}، وعرف ${ar(x.h)} من ${ar(x.s)}`).join("\n")}\n\nمين يكشف كذبكم؟ 😏 العبوها بجوال واحد وبدون حساب:\n${url}`;
}
VIEWS["l-liars"] = () => {
  const rows = tfRows().sort((a, b) => b.f - a.f || b.h - a.h), k = tfTop(rows), any = rows.length > 0;
  V.innerHTML = `<section><h2>مين أقوى ممثل؟</h2>${any ? "" : `<p class="lead">ما فيه نتيجة لسا. العبوا «صح ولا خطأ» وتطلع هنا.</p>`}
    ${any ? `<div class="card word pop ls-win"><span class="eyebrow">أقوى ممثل 🎭</span><span class="mid">${k.act.length ? esc(tfNames(k.act)) : "محد قدر يخدعكم 😅"}</span>${k.act.length ? `<span class="hint">+${ar(k.f)} من اللي انخدعوا${k.act.length > 1 ? " لكل واحد" : ""}</span>` : ""}</div>
    <div class="card safe pop ls-win"><span class="eyebrow">كاشف الكذب 🕵️</span><span class="mid">${k.det.length ? esc(tfNames(k.det)) : "محد كشف شي 😂"}</span>${k.det.length ? `<span class="hint">عرفها ${ar(k.h)} من ${ar(k.s)}</span>` : ""}</div>
    <div class="lt-list">${rows.map(x => `<div class="lt-p"><b>${esc(lname(x.i))}<small>خدع ${ar(x.f)}، وعرف ${ar(x.h)} من ${ar(x.s)}</small></b></div>`).join("")}</div>
    <button class="lob-wa d-wa ls-wa" id="tfWa"><i>${ICO_WA}</i><span><b>أرسل النتيجة بالواتساب</b><small>${refOk() ? "لقروب الشلة · وكل واحد جديد = VIP أسبوع لك 👑" : "لقروب الشلة، والرابط يفتح اللعب على طول"}</small></span></button>` : ""}
    <div class="foot"><button class="btn" id="more" ${any ? "disabled" : ""}>${any ? `كمّلوا، الدور على ${esc(lname((L.tf?.turn || 0) % L.count))}` : "ابدأوا"}</button>${lHasPts() ? `<button class="btn ghost" id="ls">نقاط السهرة 🏆</button>` : ""}${any ? `<button class="btn ghost" id="reset">ابدأوا العد من جديد</button>` : ""}</div></section>`;
  if (any) setTimeout(() => { const b = document.getElementById("more"); if (b) b.disabled = false; }, 600); // الضغطة الزايدة على «احسب» ما تتخطى النتيجة
  on("more", "click", () => go("l-tf"));
  on("ls", "click", () => go("l-scores"));
  on("tfWa", "click", () => { const u = "https://wa.me/?text=" + encodeURIComponent(tfShareText()), w = window.open(u, "_blank"); if (!w) location.href = u; });
  on("reset", "click", e => { if (!confirmTap(e.currentTarget)) return; store.set("tfS", null); toast("تصفّر العد"); render(true); });
};
VIEWS["l-tf"] = () => {
  if (!L.tf || L.tf.turn >= L.count) L.tf = { turn: 0, stage: "say" };
  const t = L.tf, teller = t.turn, others = Array.from({ length: L.count }, (_, i) => i).filter(i => i !== teller);
  stopLocalTimers();
  const next = () => { L.tf = { turn: (teller + 1) % L.count, stage: "say" }; render(true); };
  if (t.stage === "say") {
    V.innerHTML = `<section><div><h2>صح ولا خطأ</h2><p class="lead">واحد يقول شي عن نفسه، والباقين يخمّنون: صادق ولا يكذب؟</p></div>
      <div class="card prompt pop tf-card"><span class="eyebrow">الدور على</span><span class="big">${esc(lname(teller))} 🎤</span><span class="hint">قول شي عن نفسك بصوت عالي، صح أو كذب. وحاول لا تفضح نفسك بوجهك 😏</span>${t.idea ? `<span class="hint" id="lIdeaT">قول شي عن: <b>${esc(t.idea)}</b></span>` : ""}</div>
      <div class="row"><button type="button" class="btn ghost" id="lIdea">💡 ما جاتك فكرة؟</button></div>
      <div class="foot"><button class="btn" id="cv">قالها، صوّتوا!</button><button class="btn ghost" id="sk">تخطّى دوره</button>${tfRows().length ? `<button class="btn ghost" id="lr">مين أقوى ممثل؟ 🎭</button>` : lHasPts() ? `<button class="btn ghost" id="ls">النقاط 🏆</button>` : ""}</div></section>`;
    on("sk", "click", next);
    on("ls", "click", () => { stopLocalTimers(); go("l-scores"); });
    on("lr", "click", () => { stopLocalTimers(); go("l-liars"); });
    on("lIdea", "click", () => { t.idea = fresh("tfi", TFIDEA); render(false); });
    on("cv", "click", e => {
      const btn = e.currentTarget, card = V.querySelector(".tf-card"); btn.disabled = true;
      let n = 3; card.innerHTML = `<span class="eyebrow">على العد الكل يأشر</span><span class="count">${ar(n)}</span><span class="hint">👍 صح · 👎 كذب</span>`;
      L.timer = setInterval(() => { n--; const c = card.querySelector(".count"); if (!c) return stopLocalTimers();
        if (n > 0) c.textContent = ar(n); else { stopLocalTimers(); t.stage = "rev"; render(true); } }, 800);
    });
    return;
  }
  if (t.stage === "rev") {
    V.innerHTML = `<section><div class="card prompt pop tf-card"><span class="eyebrow">أشّرتوا؟ 👍👎</span><span class="big">${esc(lname(teller))}</span><span class="hint">الحين اعترف، كان كلامك:</span></div>
      <div class="tf-btns"><button class="tfb t" id="tt">صح ✅</button><button class="tfb f" id="ff">كذب ❌</button></div></section>`;
    on("tt", "click", () => { t.truth = true; t.stage = "score"; t.right = []; render(true); });
    on("ff", "click", () => { t.truth = false; t.stage = "score"; t.right = []; render(true); });
    return;
  }
  V.innerHTML = `<section><div class="card ${t.truth ? "safe" : "imposter"} pop tf-card"><span class="eyebrow">${esc(lname(teller))} كان</span><span class="big">${t.truth ? "صادق ✅" : "يكذب ❌"}</span></div>
    <div class="field"><span class="label">مين عرفها؟ (+١ لكل واحد، واللي انخدع يعطي ${esc(lname(teller))} نقطة)</span>
      <div class="chips">${others.map(i => `<button class="chip" data-rt="${i}" aria-pressed="${t.right.includes(i)}">${esc(lname(i))}</button>`).join("")}</div></div>
    <div class="foot"><button class="btn" id="nx">${teller === L.count - 1 ? "احسب، وشوفوا النتيجة 🎭" : "احسب، واللي بعده"}</button></div></section>`;
  onAll("[data-rt]", b => { const i = +b.dataset.rt; t.right = t.right.includes(i) ? t.right.filter(x => x !== i) : [...t.right, i]; b.setAttribute("aria-pressed", t.right.includes(i)); });
  on("nx", "click", () => {
    t.right.forEach(i => laddScore(i, 1));
    const fooled = others.length - t.right.length; if (fooled) laddScore(teller, fooled);
    toast(fooled ? `+${ar(fooled)} لـ${lname(teller)}` : "كلكم عرفتوها 👏");
    tfLog(teller, others, t.right);
    if (teller !== L.count - 1) return next();
    L.tf = { turn: 0, stage: "say" }; go("l-liars"); // خلصت اللفة: نوري النتيجة
  });
};

/* ---------- مين قالها؟ (بجوال واحد) ---------- */
function lWhoNew() {
  L.wh = { q: fresh("who", WHO), i: 0, shown: false, ans: [], stage: "write", k: 0, open: false, n: L.count, right: [], pts: {}, best: -1 };
}
// آخر الجولة: الأجوبة مع أصحابها وأطرف جواب، وزر يرسلها بالواتساب
function lWhoShareText() {
  const w = L.wh, url = appLink() + "?go=local" + (refOk() ? "&ref=" + encodeURIComponent(me.username.toLowerCase()) : "");
  return `🤔 مين قالها؟\n${w.q}\n\n${w.ans.map((a, k) => `${k === w.best ? "😂" : "▫️"} «${a.t.replace(/\s+/g, " ")}»\n     ${lname(a.p)}${k === w.best ? " (أطرف جواب)" : ""}`).join("\n")}\n\nالعبوها مع شلتكم، بجوال واحد وبدون حساب:\n${url}`;
}
VIEWS["l-who"] = () => {
  if (L.count < 3) { V.innerHTML = `<section><h2>مين قالها؟</h2><p class="lead">تحتاجون ٣ لاعبين على الأقل.</p><div class="foot"><button class="btn" id="roster">✏️ عدّل اللاعبين</button></div></section>`; on("roster", "click", () => go("l-players")); return; }
  if (!L.wh || (L.wh.stage === "write" && L.wh.n !== L.count)) lWhoNew(); // تغيّر العدد وسط الكتابة: جولة جديدة
  const w = L.wh;
  if (w.stage === "write") {
    const q = `<div class="card prompt"><span class="eyebrow">السؤال</span><span class="mid">${esc(w.q)}</span></div>`;
    if (!w.shown) {
      V.innerHTML = `<section>${w.i === 0 ? `<div><h2>مين قالها؟</h2><p class="lead">كل واحد يكتب جوابه بالسر ويمرر الجوال. بعدها تطلع الأجوبة وتخمّنون مين كاتبها.</p></div>` : ""}
        <div class="dots" aria-hidden="true">${Array.from({ length: L.count }, (_, k) => `<i class="${k < w.i ? "on" : ""}"></i>`).join("")}</div>
        <div class="card tap" id="pc" role="button" tabindex="0"><span class="eyebrow">الجوال عند</span><span class="big">${esc(lname(w.i))}</span><span class="hint">تأكد محد يشوف، واضغط عشان تكتب جوابك</span></div>
        <div class="foot">${w.i === 0 ? `<button class="btn ghost" id="nq">سؤال ثاني</button>` : ""}</div></section>`;
      const show = () => { w.shown = true; render(true); };
      on("pc", "click", show); on("pc", "keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(); } });
      on("nq", "click", () => { lWhoNew(); render(true); });
      return;
    }
    V.innerHTML = `<section>${q}
      <form class="wform" id="wF" autocomplete="off"><textarea class="txt" id="wIn" rows="3" maxlength="120" dir="auto" placeholder="اكتب جوابك…"></textarea>
      <button class="btn">${w.i === L.count - 1 ? "خبّيته، اكشفوا الأجوبة" : "خبّيته، مرّر الجوال"}</button></form></section>`;
    const inp = document.getElementById("wIn"); setTimeout(() => inp?.focus(), 50);
    on("wF", "submit", e => {
      e.preventDefault(); const v = cleanMsg(inp.value).slice(0, 120); if (!v) return toast("اكتب جوابك أول");
      w.ans.push({ p: w.i, t: v }); w.i++; w.shown = false;
      if (w.i >= L.count) { w.stage = "guess"; w.ans = shuffle(w.ans); w.k = 0; w.open = false; }
      render(true);
    });
    return;
  }
  if (w.stage === "guess") {
    // نفس نقاط الأونلاين: +١ لكل من عرفها، وكل واحد انخدع نقطة لصاحب الجواب
    const a = w.ans[w.k], last = w.k === w.ans.length - 1, others = Array.from({ length: Math.min(w.n, L.count) }, (_, i) => i).filter(i => i !== a.p);
    const nxT = () => { const f = others.length - w.right.length; return `${!w.right.length ? `محد عرفها (+${ar(f)})` : !f ? "كلهم عرفوها" : `+${ar(f)} لـ${esc(lname(a.p))}`}، ${last ? "النتيجة" : "الجواب الجاي"}`; };
    V.innerHTML = `<section><div class="card prompt lw-q"><span class="eyebrow">السؤال</span><span class="mid">${esc(w.q)}</span></div>
      <div class="card ${w.open ? "safe" : "pop"} lw-a"><span class="eyebrow">جواب ${ar(w.k + 1)} من ${ar(w.ans.length)}</span><span class="mid">«${esc(a.t)}»</span>
        <span class="hint">${w.open ? `كاتبه: <b>${esc(lname(a.p))}</b>` : "كل واحد يقول بصوت عالي: مين كاتبه؟ 🤔"}</span></div>
      ${w.open ? `<div class="field lt-pick"><span class="label">مين عرفها؟ (+١ لكل واحد، واللي انخدع يعطي ${esc(lname(a.p))} نقطة)</span><div class="chips">${others.map(i => `<button class="chip" data-wr="${i}" aria-pressed="${w.right.includes(i)}">${esc(lname(i))}</button>`).join("")}</div></div>` : ""}
      <div class="foot">${w.open ? `<button class="btn" id="nx">${nxT()}</button>` : `<button class="btn danger" id="op">اكشف مين كاتبه</button>`}</div></section>`;
    on("op", "click", () => { w.open = true; w.right = []; render(true); const b = document.getElementById("nx"); if (b) { b.disabled = true; setTimeout(() => { b.disabled = false; }, 600); } }); // الضغطة الزايدة ما تتخطى النقاط
    onAll("[data-wr]", b => { const i = +b.dataset.wr; w.right = w.right.includes(i) ? w.right.filter(x => x !== i) : [...w.right, i]; b.setAttribute("aria-pressed", w.right.includes(i)); document.getElementById("nx").innerHTML = nxT(); });
    on("nx", "click", () => {
      const add = (i, n) => { laddScore(i, n); w.pts[i] = (w.pts[i] || 0) + n; }, f = others.length - w.right.length;
      w.right.forEach(i => add(i, 1)); if (f > 0) add(a.p, f);
      w.right = []; w.open = false; if (last) w.stage = "res"; else w.k++;
      render(true);
    });
    return;
  }
  V.innerHTML = `<section><div class="card prompt lw-q"><span class="eyebrow">السؤال</span><span class="mid">${esc(w.q)}</span></div>
    <div class="field"><span class="label">وش أطرف جواب؟ 😂 اضغطوا عليه</span><div class="lw-list">${w.ans.map((a, k) => `<button class="lw-r" data-wb="${k}" aria-pressed="${w.best === k}"><span class="lw-t" dir="auto">«${esc(a.t)}»</span><span class="lw-n"><b>${esc(lname(a.p))}</b><small>${w.pts[a.p] ? `+${ar(w.pts[a.p])}` : ar(0)}</small></span></button>`).join("")}</div></div>
    <button class="lob-wa d-wa ls-wa" id="lwWa"><i>${ICO_WA}</i><span><b>أرسل الأجوبة بالواتساب</b><small>${refOk() ? "لقروب الشلة · وكل واحد جديد = VIP أسبوع لك 👑" : "لقروب الشلة، والرابط يفتح اللعب على طول"}</small></span></button>
    <div class="foot"><button class="btn" id="nq">سؤال جديد</button><button class="btn ghost" id="ls">النقاط 🏆</button></div></section>`;
  onAll("[data-wb]", b => { const k = +b.dataset.wb; w.best = w.best === k ? -1 : k; V.querySelectorAll("[data-wb]").forEach(x => x.setAttribute("aria-pressed", +x.dataset.wb === w.best)); });
  on("lwWa", "click", () => { const u = "https://wa.me/?text=" + encodeURIComponent(lWhoShareText()), x = window.open(u, "_blank"); if (!x) location.href = u; });
  on("nq", "click", () => { lWhoNew(); render(true); });
  on("ls", "click", () => go("l-scores"));
};


/* ================= 📅 كلمة اليوم ================= */
const DN = w => String(w).replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
const D_START = Date.parse("2026-11-11");
const dailyNo = () => Math.floor((Date.parse(dayKey(Date.now())) - D_START) / 864e5) + 1;
const DAILY_ORDER = (() => { let a = 1234567; const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // أول ١٥٢ كلمة بنفس الخلط القديم (عشان أرقام الأيام اللي فاتت ما تتغير)، والكلمات المضافة بعدها تنخلط لحالها وتجي بعد دورتها
  const sh = o => { for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const B = Math.min(152, DAILY.length), base = sh(Array.from({ length: B }, (_, i) => i));
  return base.concat(sh(Array.from({ length: DAILY.length - B }, (_, i) => B + i))); })();
const dailyWord = n => DAILY[DAILY_ORDER[(n - 1) % DAILY.length]];
const D_KEYS = [["ض", "ص", "ث", "ق", "ف", "غ", "ع", "ه", "خ", "ح", "ج"], ["ش", "س", "ي", "ب", "ل", "ا", "ت", "ن", "م", "ك", "ط"], ["⏎", "ذ", "ر", "ز", "و", "د", "ظ", "⌫"]];
function dScore(guess, answer) {
  const g = [...guess], a = [...DN(answer)], res = Array(5).fill("x"), left = {};
  g.forEach((c, i) => { if (c === a[i]) res[i] = "g"; else left[a[i]] = (left[a[i]] || 0) + 1; });
  g.forEach((c, i) => { if (res[i] !== "g" && left[c]) { res[i] = "y"; left[c]--; } });
  return res;
}
const dState = n => { const s = store.get("daily:" + n, null); return s && Array.isArray(s.g) ? s : { g: [], done: false, won: false }; };
const dStats = () => store.get("dailyStats", { played: 0, wins: 0, streak: 0, best: 0, last: 0, dist: [0, 0, 0, 0, 0, 0] });
function dFinish(n, won, tries) {
  const st = dStats();
  st.played++; if (won) { st.wins++; st.dist[tries - 1]++; st.streak = st.last === n - 1 ? st.streak + 1 : 1; st.best = Math.max(st.best, st.streak); } else st.streak = 0;
  st.last = won ? n : st.last; store.set("dailyStats", st);
  if (!me?.uid || !me.username || me.guest) { store.set("dailyGuest", { n, won, tries }); return; } // نحسبها له لو سوّى حساب اليوم
  dSubmit(n, won, tries);
  if (!tkNow().got?.includes("day")) setTimeout(() => toast("🎯 خلصت مهمة اليوم! جائزتك في الرئيسية"), 4400);
}
// لعبها بدون حساب وبعدين سجّل بنفس اليوم: تدخل الترتيب وياخذ خبرتها (مرة وحدة)
async function dClaimGuest() {
  const g = store.get("dailyGuest", null); if (!g) return;
  if (me?._q || ui.streakBusy) { setTimeout(dClaimGuest, 1500); return; }
  if (!me?.uid || !me.username || me.guest) return;
  store.set("dailyGuest", null);
  if (g.n !== dailyNo()) return;
  try { if ((await getDoc(doc(db, "daily", String(g.n), "res", me.uid))).exists()) return; } catch (e) { console.error(e); return; }
  dSubmit(g.n, g.won, g.tries);
}
function dSubmit(n, won, tries) {
  if (me?.uid && me.username && !me.guest) setDoc(doc(db, "daily", String(n), "res", me.uid), { t: won ? tries : 7, name: me.username, at: serverTimestamp() }).then(() => { ui.dBoard = null; if (screen === "daily") dLoadBoard(n); }).catch(e => console.error(e));
  if (won && me?.uid && me.username && !me.guest) {
    const s = { ...(me.stats || {}) }; ySnap(s); s.games = (s.games || 0) + 1; s.g_daily = (s.g_daily || 0) + 1; const add = Math.max(10, 40 - tries * 5);
    updateDoc(doc(db, "users", me.uid), { xp: (me.xp || 0) + add, xpAt: serverTimestamp(), stats: s }).then(() => { me.xp = (me.xp || 0) + add; me.stats = s; setTimeout(() => toast(`+${ar(add)} خبرة ⭐`), 1600); }).catch(e => console.error(e));
  }
}
function dShareText(n, st) {
  const ans = dailyWord(n), rows = st.g.map(g => "‎" + dScore(g, ans).map(r => r === "g" ? "🟩" : r === "y" ? "🟨" : "⬛").reverse().join(""));
  const url = appLink() + "?go=daily" + (refOk() ? "&ref=" + encodeURIComponent(me.username.toLowerCase()) : "");
  return `روق · كلمة اليوم #${ar(n)}  ${st.won ? ar(st.g.length) : "✗"}/٦${st.h != null ? " 💡" : ""}\n${rows.join("\n")}\n${st.won ? `حليتها بـ ${ar(st.g.length)} من ٦، تقدر علي؟ 😏` : "ما قدرت عليها، تقدر أنت؟ 😅"}\nالعبها على طول بدون حساب:\n${url}`;
}
// ترتيب كلمة اليوم: الأقل محاولات أول، واللي حلها أبدر
async function dLoadBoard(n) {
  if (!me?.uid || me.guest || ui.dBoardBusy) return;
  ui.dBoardBusy = true;
  try {
    const q = await getDocs(query(collection(db, "daily", String(n), "res"), orderBy("t"), limit(60)));
    const rows = q.docs.map(d => ({ u: d.id, ...d.data() })).sort((a, b) => a.t - b.t || (a.at?.toMillis?.() || 0) - (b.at?.toMillis?.() || 0));
    ui.dBoard = { n, rows };
  } catch (e) { console.error(e); ui.dBoard = { n, rows: [], err: 1 }; }
  ui.dBoardBusy = false;
  if (screen === "daily") render(false);
}
function dBoardHtml(n) {
  if (!me?.uid || me.guest) return `<div class="dboard"><b>🏆 ترتيب اليوم</b><p class="hint center">سوّ حساب اليوم وتنحسب لك نتيجتك في الترتيب وتنافس ربعك</p><button class="btn ghost" id="dAcc">سوّ حساب وادخل الترتيب</button></div>`;
  const b = ui.dBoard; if (!b || b.n !== n) { dLoadBoard(n); return `<p class="hint center">نجيب الترتيب…</p>`; }
  if (!b.rows.length) return "";
  const fr = b.rows.filter(r => r.u === me.uid || friends.has(r.u));
  const line = (r, i) => `<div class="db-r ${r.u === me.uid ? "me" : ""}"><span class="db-k">${ar(i + 1)}</span><span class="db-n" dir="ltr">${at(r.name)}</span><span class="db-t">${r.t > 6 ? "✗" : ar(r.t) + "/٦"}</span></div>`;
  return `<div class="dboard"><b>🏆 ترتيب اليوم</b>
    ${fr.length > 1 ? `<span class="label">بين ربعك</span>${fr.slice(0, 8).map(line).join("")}` : ""}
    <span class="label">الأسرع في روق</span>${b.rows.slice(0, 10).map(line).join("")}
    ${b.rows.findIndex(r => r.u === me.uid) >= 10 ? `<p class="hint">ترتيبك: ${ar(b.rows.findIndex(r => r.u === me.uid) + 1)}</p>` : ""}</div>`;
}
// كلمات الأيام اللي فاتت: للتسلية بس، بدون خبرة ولا ترتيب ولا تأثير على السلسلة
const D_OLD_MAX = 60;
const dOldDays = () => { const t = dailyNo(), L = []; for (let n = t - 1; n >= 1 && n >= t - D_OLD_MAX; n--) L.push(n); return L; };
const dMissed = () => dOldDays().filter(n => !dState(n).done);
const dCnt = c => c === 1 ? "كلمة وحدة" : c === 2 ? "كلمتين" : c <= 10 ? `${ar(c)} كلمات` : `${ar(c)} كلمة`;
const dOldGo = n => { ui.dOld = n; ui.dAnim = -1; go("dold"); };
function dOldSheet() {
  const el = sheet(`<h3>كلمات الأيام اللي فاتت 🗓️</h3><p class="hint center">للتسلية، ما تأثر على سلسلتك ولا ترتيبك</p>
    <div class="dold-g">${dOldDays().map(n => { const s = dState(n), m = s.done ? (s.won ? "✅" : "✗") : s.g.length ? "⏳" : "";
      return `<button class="dold-b ${s.done ? "done" : ""}" data-dold="${n}" aria-label="كلمة رقم ${ar(n)}${s.done ? (s.won ? "، حليتها" : "، ما حليتها") : s.g.length ? "، ما كملتها" : ""}">${ar(n)}<i>${m}</i></button>`; }).join("")}</div>
    <button class="btn ghost" data-close>إغلاق</button>`);
  el.querySelectorAll("[data-dold]").forEach(b => b.addEventListener("click", () => { el.remove(); dOldGo(+b.dataset.dold); }));
}
VIEWS.dold = () => { if (!(ui.dOld >= 1 && ui.dOld < dailyNo())) return go("daily"); VIEWS.daily(ui.dOld); };
VIEWS.daily = old => {
  const n = old || dailyNo(), scr = old ? "dold" : "daily", miss = dState(n).done ? dMissed() : [], ans = dailyWord(n), A = DN(ans), st = dState(n);
  ui.dCur = ui.dDay === n ? (ui.dCur || "") : ""; ui.dDay = n;
  const known = {}; st.g.forEach(g => dScore(g, ans).forEach((r, i) => { const c = g[i], rank = { g: 3, y: 2, x: 1 }; if (!known[c] || rank[r] > rank[known[c]]) known[c] = r; }));
  const rows = Array.from({ length: 6 }, (_, r) => {
    const g = st.g[r], cur = !g && r === st.g.length && !st.done ? [...ui.dCur] : null, sc = g ? dScore(g, ans) : null;
    return `<div class="drow ${cur ? "cur" : ""}">${Array.from({ length: 5 }, (_, i) => { const c = g ? g[i] : cur?.[i] || "";
      const anim = sc && ui.dAnim === r, pop = cur && i === cur.length - 1 && ui.dPop;
      const hc = cur && !c && st.h === i ? [...A][i] : "";
      return `<span class="dt ${sc ? "d" + sc[i] + (anim ? " flip" : "") : c ? "full" + (pop ? " pop1" : "") : hc ? "dhc" : ""}" style="${anim ? `animation-delay:${i * 110}ms` : ""}">${esc(c || hc)}</span>`; }).join("")}</div>`; }).join("");
  // 💡 تلميح: بعد ٣ محاولات بدون حل يقدر يكشف حرف واحد (مرة وحدة باليوم) عشان ما يطيح ويزعل ويترك
  const hintHtml = st.done ? "" : st.h != null ? `<p class="d-hint-t">💡 الحرف ${["الأول", "الثاني", "الثالث", "الرابع", "الخامس"][st.h]} من اليمين هو «<b>${esc([...A][st.h])}</b>»</p>`
    : st.g.length >= 3 ? `<button class="d-hint" id="dHint">💡 علقت؟ اكشف حرف واحد</button>` : "";
  ui.dAnim = -1; ui.dPop = false;
  const S = dStats(), next = Date.parse(dayKey(Date.now())) + 864e5 - 3 * 3600e3 - Date.now();
  V.innerHTML = `<section class="daily">
    <div class="row-h"><div><h2>${old ? `كلمة #${ar(n)} 🗓️` : "كلمة اليوم 📅"}</h2><p class="hint">${old ? "من الأيام اللي فاتت · للتسلية" : `#${ar(n)} · خمّن الكلمة بـ ٦ محاولات`}</p></div>${!old && S.streak && S.last >= n - 1 ? `<span class="sk-chip">🔥 ${ar(S.streak)}</span>` : ""}</div>
    <div class="dgrid" dir="rtl">${rows}</div>
    ${st.done ? `<div class="dend pop"><b>${st.won ? ["عبقري 🤯", "خطير 🔥", "كفو 👏", "حلو 😎", "نجحت 😅", "على الحافة 😮‍💨"][st.g.length - 1] : "ما لحقت 😢"}</b>
        <span class="hint">الكلمة كانت</span><span class="dans">${esc(ans)}</span>
        ${old ? `${miss.length ? `<button class="btn" id="dNextOld">كلمة ثانية 🧠</button><span class="hint">باقي لك ${dCnt(miss.length)}</span>` : `<span class="hint">خلصتها كلها 👏 بكرة كلمة جديدة</span>`}
        <button class="btn ghost" id="dOldList">اختر يوم</button><button class="btn ghost" id="dToday">ارجع لكلمة اليوم</button></div>` : `<div class="dstats"><span><b>${ar(S.played)}</b>لعبت</span><span><b>${ar(S.played ? Math.round(S.wins / S.played * 100) : 0)}٪</b>فزت</span><span><b>${ar(S.streak)}</b>السلسلة</span><span><b>${ar(S.best)}</b>أفضل سلسلة</span></div>
        <button class="lob-wa d-wa" id="dWa"><i>${ICO_WA}</i><span><b>تحدَّ ربعك بالواتساب</b><small>${refOk() ? "يلعبونها على طول · وكل واحد جديد = VIP أسبوع لك 👑" : "يلعبونها على طول بدون حساب"}</small></span></button>
        <button class="btn ghost" id="dShare">شارك نتيجتك 📤</button><span class="hint" id="dNext">الكلمة الجاية بعد ${ar(Math.floor(next / 3600e3))} ساعة و${ar(Math.floor(next / 60000) % 60)} دقيقة</span></div>
        ${dOldDays().length ? `<button class="dold-c" id="dOldList"><span aria-hidden="true">🗓️</span><span><b>${miss.length ? "ما شبعت؟ العب كلمات فاتتك" : "كلمات الأيام اللي فاتت"}</b><small>${miss.length ? `فاتتك ${dCnt(miss.length)}، العبها للتسلية` : "خلصتها كلها 👏"}</small></span><i aria-hidden="true">‹</i></button>` : ""}
        ${dBoardHtml(n)}`}`
      : `${hintHtml}<div class="dkeys">${D_KEYS.map(r => `<div class="dkr">${r.map(k => `<button class="dk ${k.length > 1 || k === "⏎" || k === "⌫" ? "wide" : ""} ${known[k] ? "k" + known[k] : ""}" data-dk="${k}" aria-label="${k === "⏎" ? "أدخل" : k === "⌫" ? "امسح" : k}">${k === "⏎" ? "أدخل" : k}</button>`).join("")}</div>`).join("")}</div>
        <p class="hint center">🟩 الحرف صح ومكانه صح · 🟨 الحرف موجود بمكان ثاني · ⬛ مو موجود. (ة = ه)</p>`}
  </section>`;
  const press = k => {
    const s2 = dState(n); if (s2.done) return;
    if (k === "⌫") ui.dCur = [...ui.dCur].slice(0, -1).join("");
    else if (k === "⏎") {
      if ([...ui.dCur].length < 5) { V.querySelector(".drow.cur")?.classList.add("shake"); setTimeout(() => V.querySelector(".drow.cur")?.classList.remove("shake"), 450); return toast("الكلمة ٥ حروف"); }
      s2.g.push(ui.dCur); ui.dCur = ""; ui.dAnim = s2.g.length - 1;
      if (ui.dCur === A || s2.g[s2.g.length - 1] === A) { s2.done = true; s2.won = true; }
      else if (s2.g.length >= 6) { s2.done = true; }
      store.set("daily:" + n, s2);
      if (s2.done && !old) dFinish(n, s2.won, s2.g.length);
    } else if ([...ui.dCur].length < 5) { ui.dCur += k; ui.dPop = true; }
    render(true);
  };
  onAll("[data-dk]", b => press(b.dataset.dk));
  on("dHint", "click", () => { const s2 = dState(n); if (s2.done || s2.h != null) return;
    const free = [0, 1, 2, 3, 4].filter(i => !s2.g.some(g => g[i] === [...A][i])); if (!free.length) return;
    s2.h = free[Math.floor(Math.random() * free.length)]; store.set("daily:" + n, s2); render(true); });
  on("dWa", "click", () => { const u = "https://wa.me/?text=" + encodeURIComponent(dShareText(n, dState(n))), w = window.open(u, "_blank"); if (!w) location.href = u; });
  on("dAcc", "click", () => go("auth"));
  on("dOldList", "click", dOldSheet);
  on("dToday", "click", () => go("daily"));
  on("dNextOld", "click", () => { const m = dMissed(); if (m.length) dOldGo(m.find(x => x < n) || m[0]); });
  on("dShare", "click", async () => { const t = dShareText(n, dState(n)); try { if (navigator.share) await navigator.share({ text: t }); else copyText(t, "انسخت النتيجة"); } catch (e) { if (e?.name !== "AbortError") copyText(t, "انسخت النتيجة"); } });
  if (!st.done) { document.onkeydown = e => { if (screen !== scr) { document.onkeydown = null; return; } if (document.getElementById("gSheet")) return; const k = e.key === "Backspace" ? "⌫" : e.key === "Enter" ? "⏎" : DN(e.key); if (k === "⌫" || k === "⏎" || D_KEYS.flat().includes(k)) { e.preventDefault(); press(k); } }; }
};

// ابقِ الشاشة شغالة أثناء اللعب لو الجهاز يسمح
let wakeLock = null;
document.addEventListener("click", async () => {
  try { if ("wakeLock" in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request("screen"); wakeLock.addEventListener("release", () => wakeLock = null); } } catch (e) {}
});

/* ================= الزوار بدون حساب (للإحصائيات) ================= */
function startGuest(uid) {
  guestUid = uid;
  const ping = async () => {
    if (document.visibilityState !== "visible") return;
    try { await updateDoc(doc(db, "guests", uid), { lastSeen: serverTimestamp() }); }
    catch (e) { setDoc(doc(db, "guests", uid), { firstSeen: serverTimestamp(), lastSeen: serverTimestamp() }).catch(() => {}); }
  };
  ping(); guestTimer = setInterval(ping, 300000);
}
function stopGuest() { clearInterval(guestTimer); guestTimer = null; guestUid = null; }

/* ================= start ================= */
if (configured) {
  // الإعلان يوصل للكل، حتى اللي يلعبون بدون حساب
  onSnapshot(doc(db, "config", "announce"), s => {
    announce = s.exists() ? s.data() : null; renderBanner(); if (screen === "admin") render(false);
  }, err);
  getRedirectResult(auth).catch(() => {});
  onSnapshot(doc(db, "config", "verified"), s => {
    VERIFIED = new Set((s.exists() ? s.data().names || [] : []).map(x => String(x).toLowerCase()));
    if (screen !== "loading") render(false);
  }, () => {});
  onSnapshot(doc(db, "config", "shop"), s => { shopCfg = s.exists() ? s.data() : null; if (screen === "shop" || screen === "admin") render(false); }, () => {});
  onSnapshot(doc(db, "config", "banner"), s => {
    promo = s.exists() ? s.data() : null; renderBanner(); if (screen === "home") render(false); if (screen === "admin") render(false);
  }, err);
  const GUEST_OK = new Set(["auth", "email", "forgot", "local", "setup", "l-players", "l-imp", "l-pass", "l-play", "l-most", "l-titles", "l-five", "l-scores", "l-hhnj", "l-kal", "l-kq", "l-draw", "l-tf", "l-liars", "l-who", "gjoin", "daily", "dold"]);
  nPushInit();
  onAuthStateChanged(auth, async user => {
    if (user?.isAnonymous && me?.guest && me.uid === user.uid) return; // ضيف داخل غرفة، لا نقطع عليه
    stopGlobal(); stopGuest();
    if (!user) {
      me = null;
      if (pendingJoin) go("gjoin");
      else if (!GUEST_OK.has(screen)) guestHome();
      signInAnonymously(auth).catch(() => {});
      return;
    }
    if (user.isAnonymous) {
      me = null; startGuest(user.uid);
      if (pendingJoin) go("gjoin");
      else if (!GUEST_OK.has(screen)) guestHome(); else renderHeader();
      return;
    }
    // فتح سريع: نعرض آخر نسخة محفوظة من حسابك فورًا، ونتأكد من السيرفر بنفس الوقت
    const cached = store.get("me:" + user.uid, null), meOf = d => ({ uid: user.uid, username: d.username, photo: d.photo || "", bio: d.bio || "", xp: d.xp || 0, stats: d.stats || {}, look: d.look || null, owned: d.owned || [], vipUntil: d.vipUntil || 0, frame: d.frame || "", banner: d.banner || "", streak: d.streak || 0, streakAt: d.streakAt || null, renamedAt: d.usernameChangedAt || null, warns: d.warns || 0, mutedUntil: d.mutedUntil || 0, refs: d.refs || 0, mon: d.mon || null, monPrev: d.monPrev || null, lvlSet: d.lvlSet || 0, verified: !!d.verified, badges: d.badges || [] });
    let quick = false;
    if (cached?.username && !store.get("bannedMe:" + user.uid, false)) { me = { ...cached, uid: user.uid, _q: true }; quick = true; startGlobal(); afterLogin(); }
    try {
      const [s, b] = await Promise.all([getDoc(doc(db, "users", user.uid)), getDoc(doc(db, "bans", user.uid)).catch(() => null)]);
      if (auth.currentUser?.uid !== user.uid) return;
      if (!s.exists()) { store.set("me:" + user.uid, null); stopGlobal(); me = { uid: user.uid }; go("username"); return; }
      const d = s.data(), fresh = meOf(d);
      store.set("me:" + user.uid, { username: d.username, photo: d.photo || "", xp: d.xp || 0, frame: d.frame || "", vipUntil: d.vipUntil || 0, look: d.look || null, owned: d.owned || [], streak: d.streak || 0 });
      if (b?.exists()) { store.set("bannedMe:" + user.uid, true); banned = true; me = fresh; if (!quick) startGlobal(); go("banned"); return; }
      store.set("bannedMe:" + user.uid, false);
      if (quick) { Object.assign(me, fresh, { _q: false }); refresh(); return; }
      me = fresh; startGlobal(); afterLogin();
    } catch (e) {
      console.error(e); if (quick) return; me = { uid: user.uid }; toast("فيه مشكلة في الاتصال"); go("username");
    }
  });
} else {
  go("setup");
}
// للتجربة المحلية بس (ops/test/play.mjs مع محاكي Firebase)، ما يشتغل في الموقع الحقيقي
if (window.__MOCK_SEED) window.__rawqTest = { streak: (n, ms) => { me.streak = n; me.streakAt = { toMillis: () => ms }; return claimStreak(); }, stats: o => { me.stats = { ...(me.stats || {}), ...o }; }, setRoom: d => setRoom(d), kg: () => JSON.parse(JSON.stringify(L.kg)), dailyNo: () => dailyNo(), year: () => yearData(), ysnap: o => { const s = { ...o }; ySnap(s); return s; }, createRoom: g => createRoom(g), join: c => joinRoom(c), go: v => go(v), leave: () => leaveRoom(true), phase: () => room?.phase, near: (t, w) => drawNear(t, w), uno: () => { const u = room?.uno; return u && { v: u.v, turn: u.order[u.turn], winner: u.winner, counts: u.counts, last: u.last, deck: u.deck }; }, dom: () => { const g = domState(); return g && { hand: g.hand, phase: g.phase, sc: g.sc, winner: g.winner, L: g.L.length, R: g.R.length }; } };
