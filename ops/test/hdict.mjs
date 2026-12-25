// تجربة قاموس «إنسان حيوان نبات جماد»: ناخذ دوال التحقق من app.js نفسه ونجرب كلمات لازم تنقبل
//   node ops/test/hdict.mjs
import { readFileSync } from "fs";
import * as C from "../../content.js";
const src = readFileSync(new URL("../../app.js", import.meta.url), "utf8");
const code = src.slice(src.indexOf("const normAr ="), src.indexOf("// حالة الجواب"));
const { inDict, startsWithLetter, hSame, hWord } = new Function("HDICT", "HSAME", code + "; return { inDict, startsWithLetter, hSame, hWord };")(C.HDICT, C.HSAME);
const MUST = [
  [1, "رخمة"], [1, "الوبر"], [1, "يرقة"], [1, "غزلان"], [1, "مهر"], [1, "كوبرا"], [1, "ابل"], [1, "لبوة"],
  [2, "يوسفي"], [2, "الباذنجان"], [2, "طرثوث"], [2, "غضا"], [2, "حبحب"], [2, "فقع"], [2, "وسمة"], [2, "أراك"],
  [3, "غترة"], [3, "قبعة"], [3, "زولية"], [3, "مبخرة"], [3, "ولاعة"], [3, "صينية"], [3, "طفاية"], [3, "يويو"],
  [1, "أسد"], [2, "تفاح"], [3, "كرسي"], [0, "باسل"],
  [0, "إلياس"], [0, "آلاء"], [4, "ألمانيا"], [4, "السعودية"], [4, "الولايات المتحدة"], [4, "مكة المكرمة"], [4, "وادي الدواسر"], [4, "أبها"], [4, "طائف"], [4, "كوريا الجنوبية"], [4, "ينبع"], [4, "الإمارات"],
  [5, "كبسة"], [5, "أم علي"], [5, "ورق عنب"], [5, "هوت دوق"], [5, "الجريش"], [5, "لقيمات"], [5, "شاهي"], [5, "قرصان"], [5, "يغمش"],
  [1, "ديناصور"], [1, "سلطعون"], [1, "وحيد القرن"], [1, "نعجة"], [2, "عباد الشمس"], [2, "كوسا"], [2, "سنديان"], [2, "شجرة"], [3, "شماعة"], [3, "طنجرة"], [3, "مظلة"], [3, "هوائي"], [3, "ميزان"],
  [0, "طلال"], [0, "طاهرة"], [0, "قائد"], [0, "قحطان"], [0, "دخيل"], [0, "كفاح"], [0, "خميس"], [0, "غالية"], [0, "عبد الملك"], [0, "عبدالإله"], [0, "مشاري"], [0, "موضي"], [0, "مؤيد"], [0, "الجوهرة"], [0, "بشائر"], [0, "وئام"], [0, "يزن"]];
const NOT = [[1, "كرسي"], [3, "أسد"], [2, "سيارة"], [4, "كبسة"], [5, "الرياض"]];
let bad = [];
for (const [ci, w] of MUST) if (!inDict(ci, w) || !startsWithLetter(w, w.replace(/[أإآ]/g, "ا").replace(/^ال(?!مانيا|ياس|اء)/, "")[0])) bad.push([...C.HCATS, ...C.HX][ci] + ":" + w);
for (const [ci, w] of NOT) if (inDict(ci, w)) bad.push("انقبلت غلط " + [...C.HCATS, ...C.HX][ci] + ":" + w);
if (startsWithLetter("التفاح", "ا") || startsWithLetter("ألمانيا", "م")) bad.push("حرف البداية غلط");
// «ال» من أصل الكلمة: لازم تنقبل بحرف الألف وتنعرف بالقاموس، وكلمة التعريف ما تنحسب ألف
for (const [ci, w] of [[3, "ألعاب"], [3, "العاب"], [3, "ألوان"], [3, "ألمنيوم"], [3, "آلة حاسبة"], [3, "آلة تصوير"], [3, "آلات"], [3, "ألواح"], [0, "ألطاف"], [0, "ألفت"], [0, "ألحان"], [1, "ألباكا"], [2, "ألوفيرا"]])
  if (!inDict(ci, w) || !startsWithLetter(w, "ا")) bad.push("ال من أصلها:" + w);
if (!startsWithLetter("آلة خياطة", "ا") || startsWithLetter("العلبة", "ا") || !startsWithLetter("البومة", "ب") || !startsWithLetter("الواحة", "و")) bad.push("حرف البداية غلط مع ال");
// نفس الجواب بكتابتين = مكرر، والمختلف يبقى مختلف
for (const [ci, a, b] of [[4, "جازان", "جيزان"], [4, "الطائف", "طايف"], [4, "مكة", "مكة المكرمة"], [4, "خميس مشيط", "الخميس"], [4, "شرورة", "شرورى"], [4, "شقراء", "شقرا"], [5, "ورق عنب", "ورق العنب"], [5, "ساندويتش", "سندوتش"], [5, "فطائر", "فطاير"], [5, "هوت دوق", "هوتدوج"], [0, "عائشة", "عايشة"], [1, "ذئب", "ذيب"], [1, "سمك", "سمكة"], [2, "تفاح", "التفاحة"], [2, "نخلة", "نخيل"], [2, "فاصوليا", "فاصولياء"], [3, "طائرة", "طيارة"], [3, "مرآة", "مراية"]])
  if (hSame(ci, a) !== hSame(ci, b) || !inDict(ci, a) || !inDict(ci, b)) bad.push("لازم نفس الجواب:" + a + "/" + b);
for (const [ci, a, b] of [[2, "أرز", "أرزة"], [4, "دومينيكا", "الدومينيكان"], [4, "النيجر", "نيجيريا"], [4, "الرياض", "رياض الخبراء"], [3, "زجاج", "زجاجة"], [1, "نمر", "نمس"], [5, "هريس", "هريسة"]])
  if (hSame(ci, a) === hSame(ci, b)) bad.push("مو نفس الجواب:" + a + "/" + b);
if (inDict(3, "أنا")) bad.push("انقبلت «أنا»");
// كل مجموعة: كلماتها بالقاموس وبنفس الحرف وما تتكرر في مجموعتين
C.HSAME.forEach((line, ci) => { const all = line.split(/[ =]/); if (new Set(all).size !== all.length) bad.push("HSAME مكرر " + ci);
  for (const g of line.split(" ")) for (const w of g.split("=")) if (!inDict(ci, w) || hWord(w)[0] !== hWord(g.split("=")[0])[0]) bad.push("HSAME " + ci + ":" + w); });
if (process.argv[2] === "pairs") C.HDICT.forEach((line, ci) => { const m = {}; for (const w of line.split(" ")) (m[hSame(ci, w)] ||= []).push(w); console.log(ci, Object.values(m).filter(x => x.length > 1).map(x => x.join("=")).join(" ")); });
if (C.HSAME.length !== C.HDICT.length || C.HDICT.length !== C.HCATS.length + C.HX.length) bad.push("عدد القواميس");
for (const i of [4, 5]) for (const l of C.LETTERS) if (C.HDICT[i].split(" ").filter(w => w[0] === l).length < 4) bad.push("حرف قليل " + i + l);
// كمّل الكلمة: الكلمة من حرفين تطلع كلها فاضية (نخفي حرفين على الأقل)
for (const [i, w] of C.KALIMA.entries()) if ([...w].length < 3 || C.KALIMA.indexOf(w) !== i) bad.push("كمّل الكلمة: " + w);
console.log([...C.HCATS, ...C.HX].map((c, i) => c + " " + C.HDICT[i].split(" ").length).join(" · "));
console.log(bad.length ? "❌ " + bad.join("، ") : "✅ كل الكلمات تمام");
process.exit(bad.length ? 1 : 0);
