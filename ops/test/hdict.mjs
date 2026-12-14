// تجربة قاموس «إنسان حيوان نبات جماد»: ناخذ دوال التحقق من app.js نفسه ونجرب كلمات لازم تنقبل
//   node ops/test/hdict.mjs
import { readFileSync } from "fs";
import * as C from "../../content.js";
const src = readFileSync(new URL("../../app.js", import.meta.url), "utf8");
const code = src.slice(src.indexOf("const normAr ="), src.indexOf("// حالة الجواب"));
const { inDict, startsWithLetter } = new Function("HDICT", code + "; return { inDict, startsWithLetter };")(C.HDICT);
const MUST = [
  [1, "رخمة"], [1, "الوبر"], [1, "يرقة"], [1, "غزلان"], [1, "مهر"], [1, "كوبرا"], [1, "ابل"], [1, "لبوة"],
  [2, "يوسفي"], [2, "الباذنجان"], [2, "طرثوث"], [2, "غضا"], [2, "حبحب"], [2, "فقع"], [2, "وسمة"], [2, "أراك"],
  [3, "غترة"], [3, "قبعة"], [3, "زولية"], [3, "مبخرة"], [3, "ولاعة"], [3, "صينية"], [3, "طفاية"], [3, "يويو"],
  [1, "أسد"], [2, "تفاح"], [3, "كرسي"], [0, "باسل"]];
const NOT = [[1, "كرسي"], [3, "أسد"], [2, "سيارة"]];
let bad = [];
for (const [ci, w] of MUST) if (!inDict(ci, w) || !startsWithLetter(w, w.replace(/^ال/, "")[0].replace(/[أإآ]/, "ا"))) bad.push(C.HCATS[ci] + ":" + w);
for (const [ci, w] of NOT) if (inDict(ci, w)) bad.push("انقبلت غلط " + C.HCATS[ci] + ":" + w);
console.log(C.HCATS.map((c, i) => c + " " + C.HDICT[i].split(" ").length).join(" · "));
console.log(bad.length ? "❌ " + bad.join("، ") : "✅ كل الكلمات تمام");
process.exit(bad.length ? 1 : 0);
