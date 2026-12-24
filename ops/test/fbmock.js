// محاكي Firebase للتجربة المحلية (Firestore بالذاكرة + Auth وهمي). ما ينشحن مع التطبيق: يُستخدم بس في ops/test/play.mjs
// يقلّد قيود Firestore المهمة: ما يقبل مصفوفة داخل مصفوفة ولا undefined، وupdateDoc يفشل لو المستند مو موجود.
const W = globalThis;
const S = W.__FBM || (W.__FBM = { docs: new Map(), listeners: new Set(), user: null, authCbs: new Set(), seq: 0, writes: 0 });
if (!S.seeded && W.__MOCK_SEED) { for (const [p, d] of Object.entries(W.__MOCK_SEED)) S.docs.set(p, JSON.parse(JSON.stringify(d))); S.seeded = true; }
if (!S.user && W.__MOCK_USER) S.user = { isAnonymous: false, displayName: "", email: "", photoURL: "", providerData: [], getIdToken: async () => "t", ...W.__MOCK_USER };

/* ---------- عام ---------- */
export function initializeApp(cfg, name = "[DEFAULT]") { return { name, options: cfg }; }
export function initializeAppCheck() { return {}; }
export class ReCaptchaEnterpriseProvider { constructor(k) { this.k = k; } }

/* ---------- Auth ---------- */
const AUTH = { get currentUser() { return S.user; }, languageCode: "ar" };
export const getAuth = () => AUTH;
const fireAuth = () => S.authCbs.forEach(cb => setTimeout(() => cb(S.user), 0));
export function onAuthStateChanged(a, cb) { S.authCbs.add(cb); setTimeout(() => cb(S.user), 0); return () => S.authCbs.delete(cb); }
export async function signInAnonymously() { S.user = { uid: "anon_" + Math.random().toString(36).slice(2, 8), isAnonymous: true, providerData: [], getIdToken: async () => "t" }; fireAuth(); return { user: S.user }; }
export async function signOut() { S.user = null; fireAuth(); }
const nope = async () => { throw Object.assign(new Error("mock: not supported"), { code: "auth/operation-not-supported-in-this-environment" }); };
export const signInWithPopup = nope, signInWithRedirect = nope, createUserWithEmailAndPassword = nope, signInWithEmailAndPassword = nope,
  sendPasswordResetEmail = nope, deleteUser = nope, reauthenticateWithPopup = nope, reauthenticateWithCredential = nope, signInWithCredential = nope;
export const getRedirectResult = async () => null;
export const updateCurrentUser = async () => {};
export class GoogleAuthProvider { setCustomParameters() {} addScope() {} static credential() { return {}; } }
export class OAuthProvider { constructor(id) { this.id = id; } setCustomParameters() {} addScope() {} credential() { return {}; } }
export const EmailAuthProvider = { credential: () => ({}) };

/* ---------- Firestore: قيم ---------- */
export class Timestamp {
  constructor(s, n = 0) { this.seconds = s; this.nanoseconds = n; }
  toMillis() { return this.seconds * 1000 + Math.floor(this.nanoseconds / 1e6); }
  toDate() { return new Date(this.toMillis()); }
  valueOf() { return String(this.toMillis()).padStart(16, "0"); }
  static now() { return Timestamp.fromMillis(Date.now()); }
  static fromMillis(ms) { return new Timestamp(Math.floor(ms / 1000), (ms % 1000) * 1e6); }
  static fromDate(d) { return Timestamp.fromMillis(d.getTime()); }
}
class Sentinel { constructor(k, v) { this.k = k; this.v = v; } }
export const serverTimestamp = () => new Sentinel("ts");
export const deleteField = () => new Sentinel("del");
export const arrayUnion = (...v) => new Sentinel("union", v);
export const increment = n => new Sentinel("inc", n);
export const sum = f => ({ sum: f });

/* ---------- مراجع ---------- */
export const initializeFirestore = () => ({ type: "db" });
export const getFirestore = () => ({ type: "db" });
export const persistentLocalCache = () => ({}), persistentMultipleTabManager = () => ({});
const autoId = () => Array.from({ length: 20 }, () => "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 62)]).join("");
const join = (base, segs) => [base, ...segs].filter(Boolean).join("/");
export function doc(parent, ...segs) {
  let path = join(parent.path || "", segs);
  if (parent.type === "coll" && !segs.length) path = parent.path + "/" + autoId();
  const parts = path.split("/");
  if (parts.length % 2) throw new Error("mock: bad doc path " + path);
  return { type: "doc", path, id: parts[parts.length - 1], get parent() { return collection({ path: parts.slice(0, -1).join("/") }); } };
}
export function collection(parent, ...segs) {
  const path = join(parent.path || "", segs), parts = path.split("/");
  if (!(parts.length % 2)) throw new Error("mock: bad collection path " + path);
  return { type: "coll", path, id: parts[parts.length - 1] };
}
export const where = (f, op, v) => ({ k: "where", f, op, v });
export const orderBy = (f, dir = "asc") => ({ k: "order", f, dir });
export const limit = n => ({ k: "limit", n });
export const query = (c, ...cons) => ({ type: "query", path: c.path, cons: [...(c.cons || []), ...cons] });

/* ---------- تخزين ---------- */
function check(v, inArr, at) {
  if (v === undefined) throw new Error(`mock Firestore: undefined value at ${at}`);
  if (Array.isArray(v)) { if (inArr) throw new Error(`mock Firestore: nested arrays are not supported (${at})`); v.forEach((x, i) => check(x, true, at + "[" + i + "]")); }
  else if (v && typeof v === "object" && !(v instanceof Timestamp) && !(v instanceof Sentinel)) for (const k in v) check(v[k], false, at + "." + k);
}
function clone(v) {
  if (v instanceof Timestamp) return new Timestamp(v.seconds, v.nanoseconds);
  if (Array.isArray(v)) return v.map(clone);
  if (v && typeof v === "object" && !(v instanceof Sentinel)) { const o = {}; for (const k in v) o[k] = clone(v[k]); return o; }
  return v;
}
function resolve(v, old) {
  if (v instanceof Sentinel) {
    if (v.k === "ts") return Timestamp.now();
    if (v.k === "union") { const a = Array.isArray(old) ? [...old] : []; v.v.forEach(x => { if (!a.some(y => JSON.stringify(y) === JSON.stringify(x))) a.push(clone(x)); }); return a; }
    if (v.k === "inc") return (typeof old === "number" ? old : 0) + v.v;
  }
  if (Array.isArray(v)) return v.map(x => resolve(x));
  if (v && typeof v === "object" && !(v instanceof Timestamp)) { const o = {}; for (const k in v) { if (v[k] instanceof Sentinel && v[k].k === "del") continue; o[k] = resolve(v[k], old?.[k]); } return o; }
  return v;
}
function setPath(obj, path, v) {
  const ks = path.split("."); let o = obj;
  for (let i = 0; i < ks.length - 1; i++) { if (!o[ks[i]] || typeof o[ks[i]] !== "object" || Array.isArray(o[ks[i]])) o[ks[i]] = {}; o = o[ks[i]]; }
  const k = ks[ks.length - 1];
  if (v instanceof Sentinel && v.k === "del") delete o[k]; else o[k] = resolve(v, o[k]);
}
function deepMerge(a, b) {
  for (const k in b) {
    const v = b[k];
    if (v instanceof Sentinel && v.k === "del") { delete a[k]; continue; }
    if (v && typeof v === "object" && !Array.isArray(v) && !(v instanceof Timestamp) && !(v instanceof Sentinel)) { if (!a[k] || typeof a[k] !== "object" || Array.isArray(a[k])) a[k] = {}; deepMerge(a[k], v); }
    else a[k] = resolve(v, a[k]);
  }
  return a;
}
const touched = new Set(); let flushQ = false;
function changed(path) {
  touched.add(path); S.writes++;
  if (flushQ) return; flushQ = true;
  setTimeout(() => { flushQ = false; const ps = [...touched]; touched.clear(); S.listeners.forEach(l => { if (ps.some(p => l.match(p))) l.fire(); }); }, 5);
}
function opSet(ref, data, opts) {
  check(data, false, ref.path);
  if (opts?.merge) S.docs.set(ref.path, deepMerge(clone(S.docs.get(ref.path) || {}), data));
  else S.docs.set(ref.path, resolve(data));
  changed(ref.path);
}
function opUpdate(ref, data, ...rest) {
  if (typeof data === "string") { const o = { [data]: rest[0] }; for (let i = 1; i < rest.length; i += 2) o[rest[i]] = rest[i + 1]; data = o; }
  check(data, false, ref.path);
  const cur = S.docs.get(ref.path);
  if (!cur) throw Object.assign(new Error("mock Firestore: No document to update: " + ref.path), { code: "not-found" });
  const nd = clone(cur); for (const k in data) setPath(nd, k, data[k]);
  S.docs.set(ref.path, nd); changed(ref.path);
}
function opDelete(ref) { S.docs.delete(ref.path); changed(ref.path); }
const delay = () => new Promise(r => setTimeout(r, 2));
export async function setDoc(ref, data, opts) { await delay(); if (globalThis.__failSet && ref.path.startsWith(globalThis.__failSet)) throw new Error("mock: النت فصل"); opSet(ref, data, opts); }
export async function updateDoc(ref, data, ...rest) { await delay(); if (globalThis.__failUpd && typeof data === "object" && Object.keys(data).some(k => k.startsWith(globalThis.__failUpd))) throw new Error("mock: النت فصل"); if (globalThis.__denyUpd?.(ref.path, data)) { const e = new Error("mock: القواعد رفضت"); e.code = "permission-denied"; throw e; } opUpdate(ref, data, ...rest); }
export async function deleteDoc(ref) { await delay(); opDelete(ref); }
export async function addDoc(c, data) { const r = doc(c); await setDoc(r, data); return r; }
export function writeBatch() {
  const ops = [];
  const b = { set: (r, d, o) => (ops.push(() => opSet(r, d, o)), b), update: (r, d, ...x) => (ops.push(() => opUpdate(r, d, ...x)), b), delete: r => (ops.push(() => opDelete(r)), b),
    commit: async () => { await delay(); const snap = new Map(S.docs); try { ops.forEach(f => f()); } catch (e) { S.docs.clear(); snap.forEach((v, k) => S.docs.set(k, v)); throw e; } } };
  return b;
}
export async function runTransaction(db, fn) {
  if (globalThis.__failTx) throw new Error("mock: النت فصل");
  // __denyTx: مفتاح لو انكتب في transaction يرفضه «السيرفر» كأنها قواعد Firestore (permission-denied) وما ينكتب شي
  const deny = d => globalThis.__denyTx && typeof d === "object" && Object.keys(d).some(k => k.startsWith(globalThis.__denyTx)) && (() => { const e = new Error("mock: القواعد رفضت"); e.code = "permission-denied"; throw e; })();
  const tx = { get: async r => snapOf(r), set: (r, d, o) => (deny(d), opSet(r, d, o), tx), update: (r, d, ...x) => (deny(d), opUpdate(r, d, ...x), tx), delete: r => (opDelete(r), tx) };
  await delay(); return fn(tx);
}

/* ---------- قراءة ---------- */
const meta = { fromCache: false, hasPendingWrites: false };
function snapOf(ref) {
  const d = S.docs.get(ref.path);
  return { id: ref.id, ref, metadata: meta, exists: () => d !== undefined, data: () => d === undefined ? undefined : clone(d), get: f => getF(d, f) };
}
const getF = (d, f) => f.split(".").reduce((o, k) => o?.[k], d);
const cmpV = v => v instanceof Timestamp ? v.toMillis() : v;
function runQuery(q) {
  const depth = q.path.split("/").length + 1;
  let rows = [...S.docs.entries()].filter(([p]) => p.startsWith(q.path + "/") && p.split("/").length === depth).map(([p, d]) => ({ p, d }));
  for (const c of q.cons || []) {
    if (c.k !== "where") continue;
    rows = rows.filter(({ d }) => {
      const a = cmpV(getF(d, c.f)), b = cmpV(c.v);
      switch (c.op) {
        case "==": return JSON.stringify(a) === JSON.stringify(b);
        case "!=": return a !== undefined && JSON.stringify(a) !== JSON.stringify(b);
        case "<": return a != null && a < b; case "<=": return a != null && a <= b;
        case ">": return a != null && a > b; case ">=": return a != null && a >= b;
        case "in": return b.includes(a); case "not-in": return a !== undefined && !b.includes(a);
        case "array-contains": return Array.isArray(a) && a.includes(b);
        case "array-contains-any": return Array.isArray(a) && a.some(x => b.includes(x));
      }
      return true;
    });
  }
  for (const c of [...(q.cons || [])].reverse()) if (c.k === "order") rows.sort((x, y) => { const a = cmpV(getF(x.d, c.f)), b = cmpV(getF(y.d, c.f)); return (a > b ? 1 : a < b ? -1 : 0) * (c.dir === "desc" ? -1 : 1); });
  const lim = (q.cons || []).find(c => c.k === "limit"); if (lim) rows = rows.slice(0, lim.n);
  const docs = rows.map(({ p }) => snapOf(doc({ path: "" }, p)));
  return { docs, size: docs.length, empty: !docs.length, metadata: meta, forEach: f => docs.forEach(f), docChanges: () => docs.map(d => ({ type: "added", doc: d })) };
}
export async function getDoc(r) { await delay(); return snapOf(r); }
export const getDocFromServer = getDoc;
export async function getDocs(q) { await delay(); const r = runQuery(q); S.gq = (S.gq || 0) + 1; S.gr = (S.gr || 0) + Math.max(1, r.docs?.length || r.size || 0); return r; } // gq/gr: عدد الاستعلامات والقراءات التقريبية
export async function getCountFromServer(q) { await delay(); const n = runQuery(q).size; return { data: () => ({ count: n }) }; }
export async function getAggregateFromServer(q, spec) { await delay(); const r = runQuery(q), out = {}; for (const k in spec) out[k] = r.docs.reduce((s, d) => s + (+getF(d.data(), spec[k].sum) || 0), 0); return { data: () => out }; }
export function onSnapshot(ref, a, b, c) {
  let next, error;
  if (typeof a === "function") { next = a; error = b; } else if (a && typeof a.next === "function") { next = a.next; error = a.error; } else if (typeof b === "function") { next = b; error = c; } else if (b?.next) { next = b.next; error = b.error; }
  const isDoc = ref.type === "doc";
  const l = { match: p => isDoc ? p === ref.path : p.startsWith(ref.path + "/") && p.split("/").length === ref.path.split("/").length + 1, fire: () => { if (!l.on) return; try { next(isDoc ? snapOf(ref) : runQuery(ref)); } catch (e) { console.error("mock listener", e); } }, on: true };
  S.listeners.add(l); setTimeout(l.fire, 3);
  return () => { l.on = false; S.listeners.delete(l); };
}
