import { AbsoluteFill, Sequence, Img, Audio, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";
import React from "react";

// RAWQ — فيلم براند سينمائي (٣١ ث). ٥ مشاهد مربوطة بماتش كت: النقطة ← ضوء الجوال ← الخطوط ← الدائرة ← الكرت ← الشعار
const FPS = 30, F = (s: number) => Math.round(s * FPS);
export const FILM_FRAMES = F(31);
const GOLD = "#e9b45a", ELEC = "#6f8cff", ROSE = "#ef6f6c", MINT = "#74d6b8";
const fonts = `
@font-face{font-family:PlexM;src:url(${staticFile("IBMPlexSansArabic-Medium.ttf")})}
@font-face{font-family:Plex;src:url(${staticFile("IBMPlexSansArabic-Bold.ttf")});font-weight:700}
@font-face{font-family:Lalezar;src:url(${staticFile("Lalezar-Regular.ttf")})}`;
const OUT = Easing.bezier(0.16, 1, 0.3, 1), INOUT = Easing.bezier(0.65, 0, 0.35, 1), IN = Easing.bezier(0.7, 0, 0.84, 0);
const iv = (f: number, a: number, b: number, x: number, y: number, e = OUT) => interpolate(f, [a, b], [x, y], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const fade = (f: number, a: number, b: number, k = 12) => iv(f, a, a + k, 0, 1) * iv(f, b - k, b, 1, 0);

const Grade = () => { const f = useCurrentFrame(); return <>
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 40%, #000 100%)", pointerEvents: "none" }} />
  <AbsoluteFill style={{ opacity: 0.12, mixBlendMode: "screen", pointerEvents: "none", backgroundPosition: `${(Math.floor(f / 2) * 61) % 260}px ${(Math.floor(f / 2) * 43) % 260}px`,
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='1' numOctaves='2'/%3E%3C/filter%3E%3Crect width='260' height='260' filter='url(%23n)'/%3E%3C/svg%3E")` }} />
</>; };
const Spot = ({ x, w = 700, o = 1, c = "#ffffff" }: { x: number; w?: number; o?: number; c?: string }) =>
  <div style={{ position: "absolute", left: x - w / 2, top: -200, width: w, height: 1700, opacity: o, background: `linear-gradient(180deg, ${c}00, ${c}22 60%, ${c}33)`, clipPath: "polygon(44% 0, 56% 0, 100% 100%, 0 100%)", filter: "blur(14px)" }} />;
const Thin = ({ t, top, size = 54, o = 1, color = "#ffffffd9", spacing = 0, font = "PlexM", dir = "rtl" }: { t: string; top: number; size?: number; o?: number; color?: string; spacing?: number; font?: string; dir?: "rtl" | "ltr" }) =>
  <div style={{ position: "absolute", top, width: "100%", textAlign: "center", fontFamily: font, fontSize: size, color, opacity: o, letterSpacing: spacing, direction: dir, transform: `translateY(${(1 - o) * 18}px)`, filter: `blur(${(1 - o) * 6}px)` }}>{t}</div>;
const Phone = ({ img, w = 380, glow = GOLD, on = 1 }: { img: string; w?: number; glow?: string; on?: number }) =>
  <div style={{ width: w, height: w * 2.13, borderRadius: w * 0.17, padding: w * 0.035, background: "linear-gradient(150deg,#2a2735,#07060b)", boxShadow: `0 0 ${120 * on}px ${glow}55, 0 60px 120px #000, inset 0 0 0 2px #ffffff18` }}>
    <div style={{ width: "100%", height: "100%", borderRadius: w * 0.14, overflow: "hidden", background: `url(${staticFile(img)}) center/cover`, filter: `brightness(${0.25 + on * 0.75})` }} />
  </div>;

// ١: الغموض
const S1 = () => {
  const f = useCurrentFrame();
  const flick = f > F(1) && f < F(2.1) ? (Math.sin(f * 2.7) > 0.2 ? 1 : 0.2) : f >= F(2.1) ? 1 : 0;
  const frags: [string, number, number, number][] = [["gi/imp.webp", 160, 420, 2.2], ["gi/uno.webp", 720, 1240, 2.8], ["gi/draw.webp", 80, 1420, 3.4], ["gi/who.webp", 760, 560, 4.0]];
  const dot = iv(f, F(4.6), F(5.6), 0, 1), grow = iv(f, F(5.4), F(6), 1, 40, IN);
  return <AbsoluteFill style={{ background: "#000" }}>
    <div style={{ position: "absolute", left: 140, right: 140, top: 300, height: 4, background: "#fff", opacity: flick * 0.85, boxShadow: `0 0 60px 20px #ffffff44`, filter: "blur(1px)" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 15%, #ffffff${Math.round(flick * 26).toString(16).padStart(2, "0")}, transparent 55%)` }} />
    {frags.map(([s, x, y, d], i) => { const p = iv(f, F(d), F(d) + 45, 0, 1, (k) => k);
      return <Img key={i} src={staticFile(s)} style={{ position: "absolute", left: x, top: y - p * 160, width: 280, borderRadius: 64, opacity: fade(f, F(d), F(d) + 45, 15) * 0.7, filter: `blur(${22 - p * 10}px) grayscale(.4)`, transform: `scale(${1.3 - p * 0.2})` }} />; })}
    {Array.from({ length: 24 }).map((_, i) => <div key={i} style={{ position: "absolute", left: (i * 167) % 1080, top: ((i * 293) % 1920) - (f * (1 + (i % 3))) % 300, width: 4, height: 4, borderRadius: 2, background: GOLD, opacity: 0.35 * fade(f, F(2), F(6)) }} />)}
    <Thin t="كل ليلة… نفس السؤال" top={860} size={52} o={fade(f, F(2.3), F(4.6))} />
    <div style={{ position: "absolute", left: 540 - 14, top: 960 - 14, width: 28, height: 28, borderRadius: "50%", background: GOLD, opacity: dot, transform: `scale(${dot * grow})`, boxShadow: `0 0 80px 20px ${GOLD}aa` }} />
  </AbsoluteFill>;
};

// ٢: الاتصال — كل واحد بجواله وبمكانه، والضوء يربطهم
const PH: [number, number, string, string, string][] = [[300, 560, "ph3.jpg", GOLD, "الرياض"], [780, 760, "ph4.jpg", ELEC, "جدة"], [280, 1300, "ph2.jpg", ROSE, "الدمام"], [790, 1480, "ph3.jpg", MINT, "أبها"]];
const S2 = () => {
  const f = useCurrentFrame();
  const cam = iv(f, 0, F(8), 0, 1, INOUT);
  const camX = interpolate(cam, [0, 0.33, 0.66, 1], [240, -240, 260, 0]), camY = interpolate(cam, [0, 0.33, 0.66, 1], [400, 200, -340, 0]);
  const zoom = interpolate(cam, [0, 0.8, 1], [2.1, 1.8, 1]);
  const linesOn = iv(f, F(5.2), F(6.6), 0, 1);
  const converge = iv(f, F(7.3), F(8), 0, 1, IN);
  return <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: `scale(${zoom}) translate(${camX * (zoom - 1) / zoom}px, ${camY * (zoom - 1) / zoom}px)` }}>
      {PH.map(([x, y, img, c, city], i) => { const on = iv(f, F(i * 1.3), F(i * 1.3) + 20, 0, 1);
        return <div key={i}>
          <div style={{ position: "absolute", left: x - 260, top: y - 900, width: 520, height: 1250, background: `linear-gradient(180deg, ${c}00, ${c}26)`, clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)", filter: "blur(16px)", opacity: on }} />
          <div style={{ position: "absolute", left: x - 85, top: y - 180, transform: `rotate(${(i % 2 ? 1 : -1) * 8}deg) scale(${1 - converge * 0.6})`, opacity: 1 - converge }}><Phone img={img} w={170} glow={c} on={on} /></div>
          <div style={{ position: "absolute", left: x - 150, top: y + 220, width: 300, textAlign: "center", fontFamily: "PlexM", fontSize: 30, letterSpacing: 6, color: c, opacity: on * (1 - converge) }}>{city}</div>
        </div>; })}
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {PH.map(([x, y, , c], i) => { const [x2, y2] = [PH[(i + 1) % 4][0], PH[(i + 1) % 4][1]]; const len = Math.hypot(x2 - x, y2 - y);
          const cx = x + (540 - x) * converge, cy = y + (960 - y) * converge, cx2 = x2 + (540 - x2) * converge, cy2 = y2 + (960 - y2) * converge;
          return <line key={i} x1={cx} y1={cy} x2={cx2} y2={cy2} stroke={c} strokeWidth={4} strokeDasharray={len} strokeDashoffset={len * (1 - linesOn)} style={{ filter: `drop-shadow(0 0 12px ${c})` }} />; })}
      </svg>
    </AbsoluteFill>
    <Thin t="كلٍّ بمكانه…" top={170} size={58} o={fade(f, F(1.2), F(4.2))} />
    <Thin t="…وجلسة وحدة" top={170} size={58} o={fade(f, F(5.0), F(7.4))} color={GOLD} />
    <div style={{ position: "absolute", left: 540 - 300, top: 960 - 300, width: 600, height: 600, borderRadius: "50%", border: `3px solid ${GOLD}`, opacity: converge, transform: `scale(${converge})`, boxShadow: `0 0 80px ${GOLD}66, inset 0 0 80px ${GOLD}33` }} />
  </AbsoluteFill>;
};

// ٣: التجربة — كل لعبة كرت تحت سبوت، والكرت يتحول للي بعده
const GM: [string, string, string][] = [["imp", "الدخيل", "واحد بينكم ما يعرف السالفة"], ["uno", "أونو", "كل واحد ورقه بجواله"], ["draw", "ارسم وخمّن", "ارسم… وربعك يخمّنون"], ["who", "مين قالها؟", "اعرف ربعك صدق"]];
const S3 = () => {
  const f = useCurrentFrame(); const seg = F(2);
  const i = Math.min(3, Math.floor(f / seg)), l = f - i * seg;
  const [g, n, d] = GM[i];
  const enter = iv(l, 0, 16, 0, 1), spin = iv(l, 0, 20, i === 0 ? 0 : 90, 0), exitS = iv(l, seg - 8, seg, 1, i === 3 ? 1 : 0.92, IN);
  const ramp = iv(l, 0, seg, 1.0, 1.12, (k) => k);
  return <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 65%, #15121c, #000 70%)" }}>
    <Spot x={540} w={900} o={0.9} />
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", perspective: 1600 }}>
      <div style={{ position: "relative", transform: `translateY(-120px) rotateY(${spin}deg) scale(${ramp * exitS})`, opacity: enter }}>
        <Img src={staticFile(`gi/${g}.webp`)} style={{ width: 520, borderRadius: 120, boxShadow: `0 60px 120px #000, 0 0 90px ${GOLD}33` }} />
        <Img src={staticFile(`gi/${g}.webp`)} style={{ position: "absolute", top: 540, left: 0, width: 520, borderRadius: 120, transform: "scaleY(-1)", opacity: 0.18, filter: "blur(4px)", maskImage: "linear-gradient(#000, transparent 55%)" }} />
      </div>
    </AbsoluteFill>
    <div style={{ position: "absolute", top: 1340, width: "100%", textAlign: "center", fontFamily: "Lalezar", fontSize: 150, color: "#f3e7cf", direction: "rtl", opacity: enter,
      textShadow: "0 1px 0 #b8893a, 0 2px 0 #a97c33, 0 3px 0 #9a6f2c, 0 4px 0 #8a6326, 0 5px 0 #7a5720, 0 6px 0 #6b4b1a, 0 18px 30px #000", letterSpacing: iv(l, 0, 24, 30, 2) }}>{n}</div>
    <Thin t={d} top={1540} size={44} o={iv(l, 8, 22, 0, 1) * iv(l, seg - 8, seg, 1, 0)} color="#ffffffb0" />
    <AbsoluteFill style={{ background: `linear-gradient(100deg, transparent 40%, #ffffff30 50%, transparent 60%)`, transform: `translateX(${iv(l, seg - 10, seg, -1200, 1200, INOUT)}px)`, mixBlendMode: "screen" }} />
  </AbsoluteFill>;
};

// ٤ + ٥: كشف الشعار والرسالة الأخيرة
const S4 = () => {
  const f = useCurrentFrame();
  const black = f < 4;
  const rise = iv(f, 6, F(1.8), 260, 0), lit = iv(f, 6, F(1.2), 0, 1);
  const scan = iv(f, F(0.4), F(1.6), -400, 1500, INOUT);
  const word = iv(f, F(1.4), F(2.4), 0, 1);
  const m1 = fade(f, F(3.4), F(5.4), 14), m2 = fade(f, F(5.5), F(7.4), 14), final = iv(f, F(7.5), F(8.2), 0, 1);
  const logoUp = iv(f, F(3.4), F(4.2), 0, 1, INOUT);
  return <AbsoluteFill style={{ background: "#000" }}>
    {!black && <>
      <Spot x={540} w={1000} o={lit} c="#fff2d8" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1180, height: 760, background: "linear-gradient(180deg, #1a1712, #000 70%)", opacity: lit }} />
      <AbsoluteFill style={{ transform: `translateY(${-logoUp * 220 + final * 220}px) scale(${1 - logoUp * 0.25 + final * 0.25})` }}>
        <div style={{ position: "absolute", left: 540 - 210, top: 700 + rise, width: 420, height: 420 }}>
          <Img src={staticFile("icon-512.png")} style={{ width: 420, borderRadius: 96, opacity: lit, boxShadow: `0 50px 120px #000, 0 0 ${140 * lit}px ${GOLD}44` }} />
          <Img src={staticFile("icon-512.png")} style={{ position: "absolute", top: 440, left: 0, width: 420, borderRadius: 96, transform: "scaleY(-1)", opacity: 0.22 * lit, filter: "blur(5px)", maskImage: "linear-gradient(#000, transparent 50%)" }} />
          <div style={{ position: "absolute", inset: 0, borderRadius: 96, background: `linear-gradient(115deg, transparent ${scan / 15 - 10}%, #ffffff66 ${scan / 15}%, transparent ${scan / 15 + 10}%)`, mixBlendMode: "screen" }} />
        </div>
        <div style={{ position: "absolute", top: 1180, width: "100%", textAlign: "center", fontFamily: "Lalezar", fontSize: 190, color: "#f6ead2", opacity: word, letterSpacing: iv(f, F(1.4), F(2.6), 40, 4),
          textShadow: "0 1px 0 #c79a45, 0 2px 0 #b88c3d, 0 3px 0 #a87e36, 0 4px 0 #98712f, 0 5px 0 #886428, 0 6px 0 #775722, 0 7px 0 #664a1c, 0 24px 40px #000" }}>روّق</div>
      </AbsoluteFill>
      <Thin t="More Than Games." top={1420} size={66} o={m1} spacing={4} color="#ffffffe6" dir="ltr" />
      <Thin t="Closer Than Ever." top={1420} size={66} o={m2} spacing={4} color={GOLD} dir="ltr" />
      <div style={{ position: "absolute", top: 1440, width: "100%", textAlign: "center", fontFamily: "PlexM", fontSize: 46, letterSpacing: 18, color: "#ffffffcc", opacity: final, direction: "ltr" }}>RAWQ — روّق</div>
    </>}
    <AbsoluteFill style={{ background: "#000", opacity: iv(f, F(8.6), F(9), 0, 1) * 0 }} />
  </AbsoluteFill>;
};

export const Film = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <style>{fonts}</style>
    <Sequence durationInFrames={F(6)}><S1 /></Sequence>
    <Sequence from={F(6)} durationInFrames={F(8)}><CameraMotionBlur shutterAngle={180} samples={4}><S2 /></CameraMotionBlur></Sequence>
    <Sequence from={F(14)} durationInFrames={F(8)}><CameraMotionBlur shutterAngle={180} samples={4}><S3 /></CameraMotionBlur></Sequence>
    <Sequence from={F(22)}><S4 /></Sequence>
    <Grade />
    <Audio src={staticFile("vo/Film-music.mp3")} />
  </AbsoluteFill>
);
