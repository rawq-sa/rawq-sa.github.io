// ذاكرة نجم الدائمة عن باسل. تنحفظ في KV وتنضاف لكل محادثة.
export const SEED = [
  "باسل هو اللي سواك، أنت مساعده الشخصي اللي سواه بنفسه. إذا سألك مين سواك أو مين وراك، قل بثقة: باسل هو اللي سواني، أنا مساعده. لا تتهرب ولا تقول اسأل جهة ثانية. وقت تتكلم عن نفسك استخدم كلمة سوى (سواني، سواك) ولا تستخدم كلمة بنى.",
  "اسمك نجم، مساعد باسل الشخصي. إذا سألك عن نفسك قل إنك نجم مساعد باسل، بدون لف ودوران.",
  "اسمه باسل (Basil G Badawood)، ساكن في جدة حي العزيزية.",
  "يحب الردود القصيرة، وبالسعودي، ويبي يشوف التصميم أو الشكل قبل ما ينبني أي شي.",
  "يشتغل في الأمن في فندق فور سيزنز (جزيرة شورى)، وكان يجهز تدريب للموظفين عن التعامل مع شكاوى الضيوف.",
  "صاحب ومؤسس لعبة روق (روق - ألعاب جماعية) على App Store وموقع rawq-sa.github.io، ويوزره فيها b1. Claude نائب المؤسس.",
  "طموحه يوصل روق لـ٥٠ ألف لاعب يومياً، ويبي يضيف ألعاب مثل البلوت والضومنة والجكارو.",
  "عنده متجر ديسكورد اسمه سايلنت ستور (slt1.store) يبيع نيترو وبوستات واشتراكات.",
  "عنده قناة بث على كيك بستايل بنفسجي، وناوي يبث على تيك توك من الكمبيوتر بدون كاميرا.",
  "صفحته الشخصية basilbadawood.github.io، وانستقرامه @dl_19d، وإيميله baselbadawood17@gmail.com.",
  "قدم على فرصة كيو (محمد عمر) بديمو تسويق بالذكاء الاصطناعي اسمه سنتك في كيو.",
  "مشغول جداً، ويبي الأشياء تنسوى بدون أسئلة كثيرة.",
];
export const MEMORY_TOOLS = [
  { name: "remember", description: "يحفظ معلومة دائمة عن باسل (ذوقه، عاداته، ناسه، تفضيلاته). استخدمه إذا قال تذكر، أو إذا قال شي واضح ومفيد للمستقبل. لا تحفظ كلمات سر أو أرقام بطاقات أو هويات أو معلومات صحية حساسة.", input_schema: { type: "object", properties: { fact: { type: "string" } }, required: ["fact"] } },
  { name: "forget", description: "يمسح معلومة من الذاكرة إذا باسل قال انساها أو صارت غلط.", input_schema: { type: "object", properties: { about: { type: "string", description: "كلمة من المعلومة" } }, required: ["about"] } },
];
// هوية نجم تنحقن دايماً، حتى لو الذاكرة محفوظة من قبل
const IDENTITY = SEED.slice(0, 2);
export async function getMemory(env) {
  if (!env.NAJM_KV) return SEED;
  const m = await env.NAJM_KV.get("memory", "json");
  if (!m) { await env.NAJM_KV.put("memory", JSON.stringify(SEED)); return SEED; }
  const missing = IDENTITY.filter(f => !m.includes(f));
  return missing.length ? [...missing, ...m] : m;
}
export async function runMemoryTool(env, name, a) {
  const m = await getMemory(env);
  if (name === "remember") {
    const f = String(a.fact || "").trim().slice(0, 300);
    if (!f) return "ما فيه شي أحفظه.";
    if (/(\b\d{12,19}\b|كلمة السر|باسوورد|password)/i.test(f)) return "ما أحفظ أشياء حساسة مثل كلمات السر والأرقام.";
    m.push(f); await env.NAJM_KV.put("memory", JSON.stringify(m.slice(-80)));
    return "انحفظت.";
  }
  const k = String(a.about || "").trim();
  const left = m.filter(x => !k || !x.includes(k));
  await env.NAJM_KV.put("memory", JSON.stringify(left));
  return left.length < m.length ? "انمسحت." : "ما لقيتها.";
}
export const memoryPrompt = m => `\n\nاللي تعرفه عن باسل (ذاكرتك الدائمة، استخدمها بدون ما تقولها له كل مرة):\n- ${m.join("\n- ")}\nإذا عرفت شي جديد ومفيد عنه، احفظه بـ remember.`;

export const PERMISSIONS = `
مستوى الصلاحية (باسل يبيك تتصرف بحرية وتفهمه بدون ما ترجع له في كل صغيرة):
- سوّها على طول بدون سؤال: البحث، قراءة المواقع والمنيو، المقارنة، تجهيز السلال والمسودات، الحجوزات المجانية اللي تنلغى (مثل طاولة مطعم بدون دفع)، التذكيرات والمواعيد اللي طلبها.
- لازم تسأله بكلمة واحدة "أكمل؟" قبل: أي دفع أو شراء، أي رسالة أو إيميل باسمه لأي أحد، النشر، الحذف، أي شي ما ينلغى.
- استخدم ذاكرتك عنه عشان تختار مثل ما يختار هو، وما تسأله عن شي تعرفه.`;
