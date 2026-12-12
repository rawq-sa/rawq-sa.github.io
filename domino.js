// ضومنة روق: القوانين (المضيف يقرر فيها) + البوت + رسم القطع والطاولة
// القطعة نص من رقمين "ab" (a ≤ b)، مثل "06" أو "66"
// الحالة العامة g: { order, duo, c (أول قطعة [يسار، يمين])، L و R (الذراعين للخارج، كل عنصر [الداخل، الخارج])،
//   cnt، bank، turn، pass (كم باس ورا بعض)، sc [فريق٠، فريق١ …]، hand (رقم الجولة)، first (لازم يبدأ بها)، phase "play" | "res"، res، winner }
const AR = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
export const DOM_WIN = 101;
export const dDeck = () => { const d = []; for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) d.push("" + a + b); return d; };
export const dA = t => +t[0], dB = t => +t[1];
export const isDbl = t => t[0] === t[1];
export const pips = t => dA(t) + dB(t);
export const handSum = h => (h || []).reduce((s, t) => s + pips(t), 0);
// الفريق: لعبة الاثنين كل واحد لحاله، الأربعة: ٠ و٢ ضد ١ و٣ (شريكك قدامك)
export const dTeamOf = (g, k) => g.duo ? k : k % 2;
export const dTeams = () => 2;
export function dEnds(g) {
  if (!g.c) return null;
  return [g.L.length ? g.L[g.L.length - 1][1] : g.c[0], g.R.length ? g.R[g.R.length - 1][1] : g.c[1]];
}
// كل الحركات المسموحة: { t, s: "L" | "R" }
export function dMoves(g, hand) {
  if (!hand?.length || g.phase !== "play") return [];
  if (!g.c) return hand.filter(t => !g.first || t === g.first).map(t => ({ t, s: "R" }));
  const [l, r] = dEnds(g), out = [];
  for (const t of hand) {
    const a = dA(t), b = dB(t);
    if (a === l || b === l) out.push({ t, s: "L" });
    if ((a === r || b === r) && !(l === r && out.some(m => m.t === t))) out.push({ t, s: "R" });
  }
  return out;
}
// القطعة اللي تبدأ فيها أول جولة: أكبر دوبل، ولو ما فيه دوبل (لعبة الاثنين) أثقل قطعة
export function dOpener(hands) {
  let best = null;
  hands.forEach((h, k) => (h || []).forEach(t => {
    const v = (isDbl(t) ? 100 : 0) + pips(t) * 2 + dB(t) / 10;
    if (!best || v > best.v) best = { k, t, v };
  }));
  return best;
}
// توزيع جولة: ٧ لكل لاعب، والباقي بنك (ما يتسحب منه)
export function dDeal(n, shuffle) {
  const deck = shuffle(dDeck()), hands = [];
  for (let k = 0; k < n; k++) hands.push(deck.splice(0, 7).sort());
  return { hands, bank: deck };
}
export function dNewGame(order, shuffle) {
  const n = order.length, { hands, bank } = dDeal(n, shuffle), op = dOpener(hands);
  const g = { order: [...order], duo: n === 2, c: null, L: [], R: [], bank: bank.length, turn: op.k, pass: 0, sc: [0, 0], hand: 1, first: op.t, phase: "play", res: null, winner: null, lastT: null, v: 1 };
  g.cnt = hands.map(h => h.length);
  return { g, hands };
}
// جولة جديدة: يبدأ الفايز باللي قبلها (أي قطعة)
export function dNextHand(g, shuffle) {
  const n = g.order.length, { hands, bank } = dDeal(n, shuffle);
  const st = g.res?.next ?? (g.turn + 1) % n;
  Object.assign(g, { c: null, L: [], R: [], bank: bank.length, turn: st, pass: 0, hand: (g.hand || 1) + 1, first: null, phase: "play", res: null, lastT: null });
  g.cnt = hands.map(h => h.length); g.v = (g.v || 0) + 1;
  return hands;
}
function place(g, t, s) {
  const a = dA(t), b = dB(t);
  if (!g.c) { g.c = [a, b]; return true; }
  const [l, r] = dEnds(g), end = s === "L" ? l : r;
  if (a !== end && b !== end) return false;
  (s === "L" ? g.L : g.R).push(a === end ? [a, b] : [b, a]);
  return true;
}
// نهاية الجولة: win = الفريق الفايز (أو null تعادل)، pts = النقاط
function settle(g, hands, how, k) {
  const nT = dTeams(g), sums = Array(nT).fill(0);
  hands.forEach((h, i) => sums[dTeamOf(g, i)] += handSum(h));
  let win = null, pts = 0, next = k;
  if (how === "out") { win = dTeamOf(g, k); pts = sums.reduce((s, v, i) => s + (i === win ? 0 : v), 0); }
  else {
    const min = Math.min(...sums), lows = sums.map((v, i) => v === min ? i : -1).filter(i => i >= 0);
    if (lows.length === 1) {
      win = lows[0]; pts = sums.reduce((s, v, i) => s + (i === win ? 0 : v), 0);
      // يبدأ الجولة الجاية أخف واحد بالفريق الفايز
      next = hands.map((h, i) => ({ i, s: handSum(h) })).filter(x => dTeamOf(g, x.i) === win).sort((x, y) => x.s - y.s)[0].i;
    } else next = (g.turn + 1) % g.order.length;
  }
  if (win != null) g.sc[win] = (g.sc[win] || 0) + pts;
  g.res = { how, win, pts, sums, by: k, hands: hands.map(h => [...h]), next };
  g.phase = "res";
  const top = Math.max(...g.sc);
  if (top >= DOM_WIN) g.winner = g.sc.indexOf(top);
}
// تطبيق حركة: mv = { type: "play", t, s } | { type: "pass" } | { type: "kick" } (خلص وقته: البوت يلعب عنه)
// يرجّع وصف الحركة أو null لو غلط. hands = مصفوفة الأيادي بترتيب order (تتعدل)
export function dApply(g, hands, k, mv) {
  if (g.phase !== "play" || g.winner != null || k !== g.turn) return null;
  const hand = hands[k], ms = dMoves(g, hand);
  if (mv.type === "kick") mv = ms.length ? { type: "play", ...dBot(g, hand) } : { type: "pass" };
  let info;
  if (mv.type === "pass") {
    if (ms.length) return null;
    g.pass = (g.pass || 0) + 1; g.lastT = null; info = { pass: 1 };
  } else if (mv.type === "play") {
    if (!ms.some(m => m.t === mv.t && m.s === mv.s)) return null;
    place(g, mv.t, mv.s); hand.splice(hand.indexOf(mv.t), 1);
    g.pass = 0; g.first = null; g.lastT = { t: mv.t, s: g.L.length + g.R.length ? mv.s : "C" }; info = { t: mv.t };
  } else return null;
  g.cnt = hands.map(h => h.length);
  if (!hand.length) { settle(g, hands, "out", k); info.end = "out"; }
  else if (g.pass >= g.order.length) { settle(g, hands, "block", k); info.end = "block"; }
  else g.turn = (k + 1) % g.order.length;
  g.v = (g.v || 0) + 1;
  return info;
}
// البوت: يرمي الثقيل والدوبلات بدري، ويخلي الطرف على رقم عنده منه كثير
export function dBot(g, hand) {
  const ms = dMoves(g, hand); if (!ms.length) return null;
  let best = null;
  for (const m of ms) {
    const rest = hand.filter(x => x !== m.t), gg = { ...g, L: [...g.L], R: [...g.R] };
    place(gg, m.t, m.s);
    const ends = dEnds(gg), keep = ends.reduce((s, e) => s + rest.filter(x => dA(x) === e || dB(x) === e).length, 0);
    const v = pips(m.t) + (isDbl(m.t) ? 4 : 0) + keep * 2.5 + Math.random() * .8;
    if (!best || v > best.v) best = { v, t: m.t, s: m.s };
  }
  return { t: best.t, s: best.s };
}
export function dTeamName(g, t, nm) {
  return g.order.filter((u, k) => dTeamOf(g, k) === t).map(nm).join(" و ");
}
export function dResText(g, nm) {
  const r = g.res; if (!r) return "";
  if (r.win == null) return `🔒 تسكّرت والنقاط متساوية، ما أحد أخذ شي`;
  const who = dTeamName(g, r.win, nm);
  return (r.how === "out" ? `🁫 ${who} خلّص قطعه` : `🔒 تسكّرت! ${who} أقل نقاط`) + ` وأخذ ${AR(r.pts)} نقطة`;
}

/* ================= الرسم ================= */
// مواقع النقاط داخل نص القطعة (مربع ١×١)
const PIP = {
  0: [], 1: [[.5, .5]], 2: [[.27, .27], [.73, .73]], 3: [[.25, .25], [.5, .5], [.75, .75]],
  4: [[.27, .27], [.73, .27], [.27, .73], [.73, .73]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]],
  6: [[.27, .22], [.73, .22], [.27, .5], [.73, .5], [.27, .78], [.73, .78]]
};
let uid = 0;
// نص قطعة: x,y = الزاوية، u = طول الضلع، rot = لو النص مقلوب (للستة الطولية والعرضية)
function half(v, x, y, u, side) {
  return PIP[v].map(([px, py]) => {
    const [qx, qy] = side ? [py, px] : [px, py];
    return `<circle cx="${(x + qx * u).toFixed(2)}" cy="${(y + qy * u).toFixed(2)}" r="${(u * .095).toFixed(2)}"/>`;
  }).join("");
}
// قطعة في مكانها: x,y الزاوية العليا اليسار، vert = طولية، a = الرقم الأول (فوق أو يسار)، b = الثاني
function tileAt(x, y, u, vert, a, b, cls = "") {
  const w = vert ? u : 2 * u, h = vert ? 2 * u : u, r = u * .14, id = "dt" + (++uid);
  return `<g class="dtile ${cls}">
    <rect x="${x + u * .04}" y="${y + u * .09}" width="${w}" height="${h}" rx="${r}" fill="rgba(0,0,0,.35)"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#dIv)" stroke="#b9a98c" stroke-width="${u * .03}"/>
    <rect x="${x + u * .05}" y="${y + u * .05}" width="${w - u * .1}" height="${h * .42}" rx="${r * .8}" fill="#fff" opacity=".35"/>
    ${vert ? `<line x1="${x + u * .14}" y1="${y + u}" x2="${x + u * .86}" y2="${y + u}" stroke="#8d7f68" stroke-width="${u * .05}"/>` : `<line x1="${x + u}" y1="${y + u * .14}" x2="${x + u}" y2="${y + u * .86}" stroke="#8d7f68" stroke-width="${u * .05}"/>`}
    <circle cx="${vert ? x + u / 2 : x + u}" cy="${vert ? y + u : y + u / 2}" r="${u * .06}" fill="#c9a24a"/>
    <g fill="#1d1830">${half(a, x, y, u, !vert)}${vert ? half(b, x, y + u, u, false) : half(b, x + u, y, u, true)}</g></g>`;
}
const DEFS = `<defs><linearGradient id="dIv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#e8dcc4"/></linearGradient>
  <radialGradient id="dFelt" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#2f9a63"/><stop offset=".7" stop-color="#1d7347"/><stop offset="1" stop-color="#11502f"/></radialGradient>
  <linearGradient id="dWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8683a"/><stop offset=".5" stop-color="#7a4422"/><stop offset="1" stop-color="#5a2f15"/></linearGradient>
  <filter id="dGlow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="0" stdDeviation="3" flood-color="#f2b134" flood-opacity=".95"/></filter></defs>`;
// قطعة لليد (طولية) — ok = تنلعب (تتوهج ذهبي)
export function dTileSVG(t, ok = false) {
  if (!t) return `<svg viewBox="-2 -2 34 64" class="dt-svg">${DEFS}<rect x="0" y="0" width="30" height="60" rx="4.5" fill="#2a2146" stroke="#f2b134" stroke-width="1.2"/><circle cx="15" cy="30" r="3" fill="#f2b134"/></svg>`;
  return `<svg viewBox="-2 -2 34 64" class="dt-svg">${DEFS}<g ${ok ? 'filter="url(#dGlow)"' : ""}>${tileAt(0, 0, 30, true, dA(t), dB(t))}</g>${ok ? `<rect x="-.5" y="-.5" width="31" height="61" rx="5" fill="none" stroke="#f2b134" stroke-width="1.6"/>` : ""}</svg>`;
}
// تخطيط السلسلة: أول قطعة بالنص، اليمين يمشي يمين ثم ينزل ويرجع، واليسار يمشي يسار ثم يطلع ويرجع (مثل الطاولة الحقيقية)
const LIM = 6.2;
function arm(list, dir, vdir, start) {
  const out = []; let x = start, y = 0, h = dir, jt = false;
  for (const [a, b] of list) {
    // الدوبل بعد اللفة مباشرة ينحط بالطول عشان ما يركب على قطعة اللفة
    const dbl = a === b && !jt, w = dbl ? 1 : 2;
    jt = false;
    if ((h > 0 && x + w > LIM) || (h < 0 && x - w < -LIM)) {
      // لفّة: قطعة طولية عند الطرف
      const tx = h > 0 ? x : x - 1, ty = vdir > 0 ? y - .5 : y - 1.5;
      out.push({ x: tx, y: ty, vert: true, a: vdir > 0 ? a : b, b: vdir > 0 ? b : a });
      y += 2 * vdir; h = -h; x = h > 0 ? tx : tx + 1; jt = true;
      continue;
    }
    const x0 = h > 0 ? x : x - w;
    if (dbl) out.push({ x: x0, y: y - 1, vert: true, a, b });
    else out.push({ x: x0, y: y - .5, vert: false, a: h > 0 ? a : b, b: h > 0 ? b : a });
    x += h * w;
  }
  return out;
}
export function dLayout(g) {
  if (!g.c) return [];
  const [a, b] = g.c, dbl = a === b, cw = dbl ? 1 : 2;
  const center = dbl ? { x: -.5, y: -1, vert: true, a, b, c: 1 } : { x: -1, y: -.5, vert: false, a, b, c: 1 };
  const R = arm(g.R, 1, 1, cw / 2), L = arm(g.L, -1, -1, -cw / 2);
  R.forEach((p, i) => p.i = "R" + i); L.forEach((p, i) => p.i = "L" + i);
  return [center, ...L, ...R];
}
// الطاولة: خشب + جوخ أخضر، والسلسلة بالنص. hl = طرف يتوهج لو اخترت قطعة تنلعب على الجهتين
export function dBoardSVG(g, opts = {}) {
  const U = 26, ps = dLayout(g);
  let x0 = -7, x1 = 7, y0 = -3.2, y1 = 3.2;
  ps.forEach(p => { x0 = Math.min(x0, p.x - .6); x1 = Math.max(x1, p.x + (p.vert ? 1 : 2) + .6); y0 = Math.min(y0, p.y - .6); y1 = Math.max(y1, p.y + (p.vert ? 2 : 1) + .6); });
  const W = (x1 - x0) * U, H = (y1 - y0) * U, F = 12;
  const last = g.lastT ? (g.lastT.s === "C" ? null : g.lastT.s + ((g.lastT.s === "L" ? g.L : g.R).length - 1)) : null;
  const tiles = ps.map(p => tileAt((p.x - x0) * U, (p.y - y0) * U, U, p.vert, p.a, p.b, (p.i && p.i === last) || (p.c && g.lastT?.s === "C") ? "dnew" : "")).join("");
  // أهداف الطرفين للمس (لما تختار قطعة تنلعب على الجهتين)
  let hits = "";
  if (opts.sides && g.c) {
    const endOf = s => { const arr = ps.filter(p => p.i?.[0] === s), p = arr[arr.length - 1] || ps[0]; return { x: (p.x + (p.vert ? .5 : 1) - x0) * U, y: (p.y + (p.vert ? 1 : .5) - y0) * U }; };
    hits = opts.sides.map(s => { const e = endOf(s); return `<g class="dhit" data-side="${s}"><circle cx="${e.x}" cy="${e.y}" r="${U * 1.25}" fill="#f2b134" opacity=".28"/><circle cx="${e.x}" cy="${e.y}" r="${U * 1.25}" fill="none" stroke="#f2b134" stroke-width="2.5" stroke-dasharray="5 4"/><text x="${e.x}" y="${e.y + 6}" text-anchor="middle" font-size="17" fill="#fff" font-family="Lalezar,Tahoma,sans-serif">${s === "L" ? "هنا" : "هنا"}</text></g>`; }).join("");
  }
  const empty = !g.c ? `<text x="${W / 2 + F}" y="${H / 2 + F + 6}" text-anchor="middle" font-size="16" fill="#cfe9d9" opacity=".75" font-family="Lalezar,Tahoma,sans-serif">${g.first ? "تبدأ الجولة بـ " + AR(g.first[0]) + "|" + AR(g.first[1]) : "الطاولة فاضية"}</text>` : "";
  return `<svg class="dboard-svg" viewBox="0 0 ${W + 2 * F} ${H + 2 * F}" role="img" aria-label="طاولة الضومنة">${DEFS}
    <rect x="0" y="0" width="${W + 2 * F}" height="${H + 2 * F}" rx="18" fill="url(#dWood)"/>
    <rect x="3" y="3" width="${W + 2 * F - 6}" height="${H + 2 * F - 6}" rx="15" fill="none" stroke="#c98d55" stroke-width="1.2" opacity=".7"/>
    <rect x="${F}" y="${F}" width="${W}" height="${H}" rx="10" fill="url(#dFelt)"/>
    <rect x="${F}" y="${F}" width="${W}" height="${H}" rx="10" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="3"/>
    ${empty}<g transform="translate(${F} ${F})">${tiles}${hits}</g></svg>`;
}
