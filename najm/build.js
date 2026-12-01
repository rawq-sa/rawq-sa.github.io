// يحوّل app.html إلى page.js تلقائياً قبل النشر
const fs = require("fs");
const p = __dirname + "/";
const html = fs.readFileSync(p + "app.html", "utf8");
fs.writeFileSync(p + "page.js", "// يتولد من app.html (لا تعدله يدوياً)\nexport const APP_HTML=" + JSON.stringify(html) + ";\n");
console.log("page.js built from app.html (" + html.length + " chars)");
