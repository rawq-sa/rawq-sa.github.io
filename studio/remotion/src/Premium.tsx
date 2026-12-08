import { AbsoluteFill, Sequence, Img, Audio, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import React from "react";

// روّق بستايل فخم هادي: أسود نظيف، توهج ناعم، ماكرو بعمق صورة، شاشات تحت سبوت لايت
const FPS = 30, F = (s: number) => Math.round(s * FPS);
export const PREMIUM_FRAMES = F(20);
const GOLD = "#f2b134", ROSE = "#ef6f6c", MINT = "#74d6b8";
const fonts = `
@font-face{font-family:PlexM;src:url(${staticFile("IBMPlexSansArabic-Medium.ttf")})}
@font-face{font-family:Plex;src:url(${staticFile("IBMPlexSansArabic-Bold.ttf")});font-weight:700}
@font-face{font-family:Lalezar;src:url(${staticFile("Lalezar-Regular.ttf")})}`;
const OUT = Easing.bezier(0.16, 1, 0.3, 1), INOUT = Easing.bezier(0.65, 0, 0.35, 1);
const iv = (f: number, a: number, b: number, x: number, y: number, e = OUT) => interpolate(f, [a, b], [x, y], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const fade = (f: number, a: number, b: number) => iv(f, a, a + 12, 0, 1) * iv(f, b - 10, b, 1, 0);

const Orb = ({ s = 1, o = 1 }: { s?: number; o?: number }) => {
  const f = useCurrentFrame(); const k = 1 + Math.sin(f / 22) * 0.06;
  return <div style={{ position: "absolute", left: 540 - 450, top: 700 - 450, width: 900, height: 900, borderRadius: "50%", opacity: o, transform: `scale(${s * k}) rotate(${f * 0.4}deg)`,
    background: `conic-gradient(from 0deg, ${GOLD}, ${ROSE}, #8f7cff, ${MINT}, ${GOLD})`, filter: "blur(120px)" }} />;
};

// ١: خانة الكتابة (ستايل Gemini)
const S1 = () => {
  const f = useCurrentFrame();
  const text = "وش نلعب الليلة؟"; const n = Math.round(iv(f, F(1.0), F(2.8), 0, text.length, (x) => x));
  const send = f > F(3.0);
  const hi = iv(f, F(0.2), F(0.9), 0, 1);
  return <AbsoluteFill style={{ background: "#000" }}>
    <Orb s={iv(f, 0, F(3), 0.6, 1)} o={0.55} />
    <div style={{ position: "absolute", top: 560, width: "100%", textAlign: "center", fontFamily: "PlexM", fontSize: 64, color: "#fff", opacity: hi, transform: `translateY(${(1 - hi) * 30}px)` }}>
      <span style={{ color: GOLD }}>✦</span> هلا بالشلة
    </div>
    <div style={{ position: "absolute", left: 90, right: 90, top: 860, height: 170, borderRadius: 90, background: "#ffffff0d", border: "2px solid transparent",
      backgroundImage: `linear-gradient(#0b0b0f,#0b0b0f), linear-gradient(90deg, ${GOLD}, ${ROSE}, #8f7cff)`, backgroundOrigin: "border-box", backgroundClip: "padding-box, border-box",
      display: "flex", alignItems: "center", padding: "0 60px", direction: "rtl", fontFamily: "PlexM", fontSize: 58, color: "#fff", opacity: iv(f, F(0.5), F(1), 0, 1), boxShadow: `0 0 80px ${GOLD}22` }}>
      {text.slice(0, n)}<span style={{ width: 4, height: 64, background: "#fff", marginRight: 6, opacity: f % 18 < 9 ? 1 : 0 }} />
    </div>
    <div style={{ position: "absolute", left: "50%", top: 1110, transform: `translateX(-50%) scale(${iv(f, F(3.0), F(3.3), 0.8, 1)})`, opacity: send ? 1 : 0,
      background: "#4f6bff", color: "#fff", fontFamily: "PlexM", fontSize: 44, padding: "22px 52px", borderRadius: 60, display: "flex", gap: 18, alignItems: "center", boxShadow: "0 0 70px #4f6bffaa", direction: "rtl", whiteSpace: "nowrap" }}>
      <span style={{ display: "inline-block", width: 34, height: 34, borderRadius: "50%", border: "5px solid #ffffff55", borderTopColor: "#fff", transform: `rotate(${f * 18}deg)` }} /> نجهّز الجلسة…
    </div>
  </AbsoluteFill>;
};

// ٢: ماكرو على شاشة روّق بعمق صورة
const S2 = () => {
  const f = useCurrentFrame();
  const x = iv(f, 0, F(5), 140, -160, INOUT), y = iv(f, 0, F(5), 120, -220, INOUT);
  const focus = iv(f, F(0.4), F(1.6), 14, 0);
  const fg: [string, number, number, number][] = [["gi/imp.webp", 120, 300, 0.2], ["gi/uno.webp", 760, 1300, 0.9], ["gi/draw.webp", -60, 1550, 1.4], ["gi/who.webp", 820, 380, 2.1]];
  return <AbsoluteFill style={{ background: "#050408", overflow: "hidden" }}>
    <Orb s={1.3} o={0.25} />
    {Array.from({ length: 14 }).map((_, i) => <div key={i} style={{ position: "absolute", left: (i * 211) % 1080, top: (i * 377) % 1920, width: 60 + (i % 4) * 30, height: 60 + (i % 4) * 30, borderRadius: "50%",
      background: [GOLD, ROSE, MINT, "#8f7cff"][i % 4], opacity: 0.18, filter: "blur(18px)", transform: `translateY(${Math.sin(f / 30 + i) * 30}px)` }} />)}
    <AbsoluteFill style={{ perspective: 1400 }}>
      <div style={{ position: "absolute", left: -260, top: -260, width: 1600, height: 3400, borderRadius: 160, overflow: "hidden", background: `url(${staticFile("ph2.jpg")}) center/cover`,
        transform: `translate(${x}px, ${y}px) rotateX(18deg) rotateY(-14deg) rotateZ(-6deg)`, filter: `blur(${focus}px)`, boxShadow: "0 0 0 24px #111, 0 100px 200px #000" }} />
    </AbsoluteFill>
    {fg.map(([src, x0, y0, d], i) => { const p = iv(f, F(d), F(d + 3), 0, 1, (k) => k);
      return <Img key={i} src={staticFile(src)} style={{ position: "absolute", left: x0, top: y0 - p * 500, width: 360, borderRadius: 80, filter: "blur(16px)", opacity: 0.85, transform: `rotate(${p * 30 - 15}deg)` }} />; })}
    <div style={{ position: "absolute", bottom: 260, width: "100%", textAlign: "center", fontFamily: "PlexM", fontSize: 60, color: "#fff", opacity: fade(f, F(1.6), F(5)), textShadow: "0 4px 30px #000" }}>
      كل ألعاب <span style={{ color: GOLD }}>الجمعة</span> في مكان واحد
    </div>
  </AbsoluteFill>;
};

// ٣: شاشات تحت سبوت لايت + ماتش كت
const Screen = ({ img, x, label, delay, big }: { img: string; x: number; label: string; delay: number; big: number }) => {
  const f = useCurrentFrame();
  const on = iv(f, delay, delay + 14, 0, 1);
  return <div style={{ position: "absolute", left: x - 150, top: 640, width: 300, height: 620 }}>
    <div style={{ position: "absolute", left: -120, right: -120, top: -700, height: 900, background: `linear-gradient(180deg, #ffffff00, #ffffff${Math.round(on * 30).toString(16).padStart(2, "0")})`, clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)", filter: "blur(10px)" }} />
    <div style={{ width: 300, height: 620, borderRadius: 40, overflow: "hidden", background: `url(${staticFile(img)}) center/cover`, opacity: 0.25 + on * 0.75,
      transform: `perspective(1200px) rotateY(${(x - 540) / -14}deg) scale(${big})`, boxShadow: `0 0 ${on * 80}px #fff3, 0 0 0 6px #18151f` }} />
    <div style={{ position: "absolute", top: 660, width: "100%", textAlign: "center", fontFamily: "PlexM", fontSize: 40, color: "#fff", opacity: on }}>{label}</div>
    <div style={{ position: "absolute", top: 640, width: 300, height: 300, borderRadius: 40, background: `url(${staticFile(img)}) center/cover`, transform: "scaleY(-1)", opacity: on * 0.12, filter: "blur(6px)", maskImage: "linear-gradient(#000, transparent 60%)" }} />
  </div>;
};
const S3 = () => {
  const f = useCurrentFrame();
  const push = iv(f, 0, F(4), 1, 1.08, INOUT);
  const match = iv(f, F(3.2), F(4), 1, 4.2, Easing.bezier(0.7, 0, 0.84, 0));
  return <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #17131f, #000 70%)", transform: `scale(${push * match})`, transformOrigin: "50% 49%" }}>
    <Screen img="ph4.jpg" x={190} label="الدخيل" delay={F(0.2)} big={0.9} />
    <Screen img="ph3.jpg" x={540} label="أونو" delay={F(0.9)} big={1.05} />
    <Screen img="ph2.jpg" x={890} label="+١٠ ألعاب" delay={F(1.6)} big={0.9} />
  </AbsoluteFill>;
};

// ٤: رقم لامع داخل حلقة
const S4 = () => {
  const f = useCurrentFrame();
  const nums = ["٣", "٢", "١"]; const i = Math.min(2, Math.floor(f / F(1)));
  const k = (f % F(1)) / F(1);
  const done = f >= F(3);
  return <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #1a1a1f, #000 70%)", justifyContent: "center", alignItems: "center" }}>
    {!done ? <>
      <div style={{ position: "absolute", width: 420, height: 420, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #ffffff40, #ffffff08 45%, #00000080)", border: "3px solid #ffffff30", boxShadow: "inset 0 -20px 60px #000, 0 40px 80px #000", transform: `scale(${1 + (1 - k) * 0.08})` }} />
      <svg width={520} height={520} style={{ position: "absolute", transform: "rotate(-90deg)" }}><circle cx={260} cy={260} r={240} fill="none" stroke={GOLD} strokeWidth={6} strokeDasharray={1508} strokeDashoffset={1508 * k} strokeLinecap="round" /></svg>
      <div style={{ fontFamily: "Plex", fontWeight: 700, fontSize: 230, color: "#fff", textShadow: "0 6px 0 #0006", transform: `scale(${iv(f % F(1), 0, 10, 1.4, 1)})` }}>{nums[i]}</div>
      <div style={{ position: "absolute", top: 1240, fontFamily: "PlexM", fontSize: 54, color: "#ffffffcc" }}>جلستكم تبدأ…</div>
    </> : <div style={{ fontFamily: "PlexM", fontSize: 90, color: "#fff", opacity: iv(f, F(3), F(3.4), 0, 1) }}>جاهزين؟ <span style={{ color: GOLD }}>✦</span></div>}
  </AbsoluteFill>;
};

// ٥: الشعار
const S5 = () => {
  const f = useCurrentFrame();
  const a = iv(f, F(0.2), F(1.2), 0, 1), b = iv(f, F(0.9), F(1.7), 0, 1), c = iv(f, F(1.4), F(2.2), 0, 1);
  return <AbsoluteFill style={{ background: "#000", opacity: iv(f, F(2.6), F(3), 1, 0) }}>
    <Orb s={0.7} o={0.45 * a} />
    <Img src={staticFile("icon-512.png")} style={{ position: "absolute", left: 540 - 190, top: 520, width: 380, borderRadius: 88, opacity: a, transform: `scale(${0.9 + a * 0.1})`, boxShadow: `0 30px 120px #000` }} />
    <div style={{ position: "absolute", top: 960, width: "100%", textAlign: "center", fontFamily: "Lalezar", fontSize: 150, color: "#fff", opacity: b, letterSpacing: 4 }}>روّق</div>
    <div style={{ position: "absolute", top: 1160, width: "100%", textAlign: "center", fontFamily: "PlexM", fontSize: 44, color: "#ffffffaa", opacity: c, direction: "rtl" }}>مجاناً على <span dir="ltr">App Store</span></div>
  </AbsoluteFill>;
};

export const Premium = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <style>{fonts}</style>
    <Sequence durationInFrames={F(4)}><S1 /></Sequence>
    <Sequence from={F(4)} durationInFrames={F(5)}><S2 /></Sequence>
    <Sequence from={F(9)} durationInFrames={F(4)}><S3 /></Sequence>
    <Sequence from={F(13)} durationInFrames={F(4)}><S4 /></Sequence>
    <Sequence from={F(17)}><S5 /></Sequence>
    <Audio src={staticFile("vo/Premium-music.mp3")} />
  </AbsoluteFill>
);
