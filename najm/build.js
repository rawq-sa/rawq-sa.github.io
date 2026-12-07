// يحوّل app.html و hud.html إلى ملفات JS تلقائياً قبل النشر
const fs = require("fs");
const p = __dirname + "/";
const gen = (src, out, name) => {
  const html = fs.readFileSync(p + src, "utf8");
  fs.writeFileSync(p + out, `// يتولد من ${src} (لا تعدله يدوياً)\nexport const ${name}=` + JSON.stringify(html) + ";\n");
  console.log(`${out} built from ${src} (${html.length} chars)`);
};
gen("app.html", "page.js", "APP_HTML");
gen("hud.html", "hud_page.js", "HUD_HTML");
