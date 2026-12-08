import { AbsoluteFill, Sequence, Img, Audio, staticFile, useCurrentFrame, useVideoConfig, spring, interpolate, Easing } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";
import React from "react";

// إيدت موشن «أسطوري» لروّق: ٢٤ ث على ١٢٠ BPM، دروب عند ١٠ ث
const FPS = 30, F = (s: number) => Math.round(s * FPS);
export const LEGEND_FRAMES = F(24);
const C = { deep: "#0d0820", purple: "#2a1a4e", violet: "#5b3bc4", gold: "#f2b134", rose: "#ef6f6c", mint: "#74d6b8", cream: "#f6efe2" };
const fonts = `
@font-face{font-family:Lalezar;src:url(${staticFile("Lalezar-Regular.ttf")})}
@font-face{font-family:Plex;src:url(${staticFile("IBMPlexSansArabic-Bold.ttf")});font-weight:700}`;
const OUT = Easing.bezier(0.16, 1, 0.3, 1), INOUT = Easing.bezier(0.83, 0, 0.17, 1), IN = Easing.bezier(0.7, 0, 0.84, 0);
const iv = (f: number, a: number, b: number, x: number, y: number, e = OUT) => interpolate(f, [a, b], [x, y], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const beat = (f: number) => { const t = (f / FPS) % 0.5; return Math.max(0, 1 - t / 0.18); };

// خلفية: تدرجات تتحرك + شبكة خفيفة
const Space = ({ hue = 0 }: { hue?: number }) => {
  const f = useCurrentFrame();
  const g = (x: number, y: number, c: string, r: number, s: number) => `radial-gradient(circle at ${x + Math.sin(f / s) * 8}% ${y + Math.cos(f / s) * 6}%, ${c} 0, transparent ${r}%)`;
  return <AbsoluteFill style={{ background: [g(20, 25, "#5b3bc455", 40, 40), g(85, 70, "#ef6f6c33", 35, 55), g(60, 10, "#f2b13422", 30, 70), C.deep].join(","), filter: `hue-rotate(${hue}deg)` }}>
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(#ffffff08 2px, transparent 2px), linear-gradient(90deg, #ffffff08 2px, transparent 2px)", backgroundSize: "90px 90px", backgroundPosition: `0 ${f * 1.5}px`, maskImage: "radial-gradient(circle, #000 30%, transparent 75%)" }} />
  </AbsoluteFill>;
};
const Sweep = ({ at }: { at: number }) => {
  const f = useCurrentFrame(); const x = iv(f, at, at + 18, -800, 1900, INOUT);
  return <AbsoluteFill style={{ background: `linear-gradient(100deg, transparent ${x / 30}%, #ffffff22 ${x / 30 + 6}%, transparent ${x / 30 + 12}%)`, mixBlendMode: "screen", pointerEvents: "none", transform: `translateX(${x - 540}px)` }} />;
};
// نص يطلع من تحت قناع
const Reveal = ({ text, at, size, color = "#fff", top, font = "Lalezar", stagger = 3 }: { text: string; at: number; size: number; color?: string; top: number; font?: string; stagger?: number }) => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", top, width: "100%", textAlign: "center", direction: "rtl", fontFamily: font, fontWeight: 700, fontSize: size, color, lineHeight: 1.15 }}>
    {text.split(" ").map((w, i) => <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", margin: "0 0.12em", paddingBottom: size * 0.12 }}>
      <span style={{ display: "inline-block", transform: `translateY(${iv(f, at + i * stagger, at + i * stagger + 14, 110, 0)}%) rotate(${iv(f, at + i * stagger, at + i * stagger + 14, 8, 0)}deg)` }}>{w}</span>
    </span>)}
  </div>;
};
const Flash = ({ at }: { at: number }) => { const f = useCurrentFrame(); const o = iv(f, F(at), F(at) + 6, 0.9, 0); return f >= F(at) && f < F(at) + 6 ? <AbsoluteFill style={{ background: "#fff", opacity: o }} /> : null; };

// ١: الجمعة طفشانة؟
const S1 = () => {
  const f = useCurrentFrame();
  const line = iv(f, 0, 14, 0, 900);
  const out = iv(f, F(2.6), F(3), 1, 4, IN);
  return <AbsoluteFill style={{ background: "#000", transform: `scale(${out})`, filter: `blur(${(out - 1) * 6}px)` }}>
    <div style={{ position: "absolute", top: 958, left: 540 - line / 2, width: line, height: 5, background: C.gold, boxShadow: `0 0 30px ${C.gold}` }} />
    <Reveal text="الجمعة" at={14} size={210} top={720} />
    <Reveal text="طفشانة؟" at={F(1.5)} size={190} color={C.rose} top={985} />
  </AbsoluteFill>;
};

// ٢: الجوال يطير من بعيد ونغوص في شاشته
const Phone = ({ img, children }: { img?: string; children?: React.ReactNode }) =>
  <div style={{ width: 500, height: 1060, borderRadius: 86, background: "linear-gradient(145deg,#2b2540,#09070f)", padding: 18, boxShadow: "0 90px 160px #000c, inset 0 0 0 3px #ffffff1a" }}>
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 70, overflow: "hidden", background: img ? `url(${staticFile(img)}) center/cover` : C.deep }}>{children}</div>
  </div>;
const S2 = () => {
  const f = useCurrentFrame();
  const z = iv(f, 0, F(1.6), -2600, 0), ry = iv(f, 0, F(2.2), 160, -12), rx = iv(f, 0, F(1.6), 30, 8);
  const dive = iv(f, F(2.45), F(3), 1, 9, IN);
  const logo = iv(f, F(1.2), F(1.8), 0, 1);
  return <AbsoluteFill>
    <Space />
    {[0, 1, 2].map(i => { const r = iv(f, F(0.8) + i * 6, F(2.2) + i * 6, 0, 1400 + i * 300); return <div key={i} style={{ position: "absolute", left: 540 - r / 2, top: 960 - r / 2, width: r, height: r, borderRadius: "50%", border: `3px solid ${[C.gold, C.rose, C.mint][i]}`, opacity: 1 - r / 2200 }} />; })}
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", perspective: 2400 }}>
      <div style={{ transform: `translateZ(${z}px) rotateY(${ry}deg) rotateX(${rx}deg) scale(${dive})`, transformStyle: "preserve-3d" }}>
        <Phone><AbsoluteFill style={{ justifyContent: "center", alignItems: "center", background: `radial-gradient(circle, ${C.violet}, ${C.deep})` }}>
          <Img src={staticFile("icon-512.png")} style={{ width: 260, borderRadius: 60, transform: `scale(${logo * (1 + beat(f) * 0.06)})`, boxShadow: `0 0 120px ${C.gold}88` }} />
        </AbsoluteFill></Phone>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>;
};

// ٣: سطح ثلاثي الأبعاد عليه الألعاب وتنقلب على الإيقاع
const GAMES: [string, string][] = [["imp", "الدخيل"], ["uno", "أونو"], ["draw", "ارسم وخمّن"], ["who", "مين قالها؟"], ["five", "خمسة بعشر"], ["most", "مين أكثر واحد"], ["tf", "صح ولا خطأ"], ["hhnj", "إنسان حيوان"], ["kal", "كمّل الكلمة"]];
const S3 = () => {
  const f = useCurrentFrame();
  const dolly = iv(f, 0, F(4), 260, -180, INOUT), rz = iv(f, 0, F(4), -24, -14, INOUT);
  return <AbsoluteFill>
    <Space hue={20} />
    <AbsoluteFill style={{ perspective: 1800, justifyContent: "center", alignItems: "center" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 300px)", gap: 46, transform: `rotateX(52deg) rotateZ(${rz}deg) translateY(${dolly}px)`, transformStyle: "preserve-3d" }}>
        {GAMES.map(([g, n], i) => {
          const at = F(0.3) + i * F(0.42);
          const flip = iv(f, at, at + 14, 180, 0), lift = iv(f, at, at + 10, 260, 0);
          return <div key={g} style={{ width: 300, height: 360, transform: `translateZ(${lift + beat(f) * 10}px) rotateY(${flip}deg)`, transformStyle: "preserve-3d" }}>
            <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", borderRadius: 50, background: "#1c1432", border: "3px solid #ffffff1f", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, boxShadow: "0 40px 60px #0008" }}>
              <Img src={staticFile(`gi/${g}.webp`)} style={{ width: 220, borderRadius: 52 }} />
              <div style={{ fontFamily: "Plex", fontWeight: 700, fontSize: 36, color: "#fff", direction: "rtl" }}>{n}</div>
            </div>
            <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", transform: "rotateY(180deg)", borderRadius: 50, background: `repeating-linear-gradient(45deg, ${C.gold} 0 22px, ${C.rose} 22px 44px, ${C.purple} 44px 66px)` }} />
          </div>;
        })}
      </div>
    </AbsoluteFill>
    <Sweep at={F(1.5)} />
    <Reveal text="+١٠ ألعاب" at={F(0.8)} size={170} top={170} color={C.gold} />
    <AbsoluteFill style={{ background: "#fff", opacity: iv(f, F(3.6), F(4), 0, 1, IN) }} />
  </AbsoluteFill>;
};

// ٤: الدروب، كلمة تضرب على كل ضربة ثم الدخيل
const S4 = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const W: [string, string, string][] = [["اكشف", "#fff", C.deep], ["الدخيل", C.rose, "#fff"], ["قبل", C.deep, C.gold], ["لا", C.gold, C.deep], ["يكشفك", C.deep, "#fff"]];
  const i = Math.floor(f / F(0.5));
  if (i < W.length) {
    const s = spring({ frame: f - i * F(0.5), fps, config: { damping: 9, stiffness: 320 } });
    const shake = Math.sin(f * 3) * beat(f) * 14;
    return <AbsoluteFill style={{ background: W[i][1], justifyContent: "center", alignItems: "center", transform: `translate(${shake}px, ${-shake}px)` }}>
      <div style={{ fontFamily: "Lalezar", fontSize: 340, color: W[i][2], transform: `scale(${2.2 - s * 1.2})`, filter: `blur(${(1 - s) * 18}px)` }}>{W[i][0]}</div>
    </AbsoluteFill>;
  }
  const l = f - F(2.5), s = spring({ frame: l, fps, config: { damping: 10, stiffness: 160 } });
  return <AbsoluteFill style={{ background: C.deep, justifyContent: "center", alignItems: "center", overflow: "hidden" }}>
    <div style={{ position: "absolute", width: 3000, height: 3000, background: `repeating-conic-gradient(${C.rose} 0 6deg, transparent 6deg 18deg)`, opacity: 0.35, transform: `rotate(${l * 1.2}deg) scale(${s})` }} />
    <div style={{ position: "absolute", width: 900, height: 900, borderRadius: "50%", background: C.rose, transform: `scale(${s * (1 + beat(f) * 0.05)})`, boxShadow: `0 0 200px ${C.rose}` }} />
    <Img src={staticFile("imp.webp")} style={{ width: 820, transform: `scale(${s}) rotate(${(1 - s) * -30}deg)`, filter: "drop-shadow(0 40px 60px #0009)" }} />
    <Reveal text="مين الدخيل؟" at={F(2.9)} size={150} top={1530} />
  </AbsoluteFill>;
};

// ٥: انفجار كروت أونو
const S5 = () => {
  const f = useCurrentFrame();
  const cols = [C.rose, C.gold, C.mint, "#5b8cff"];
  return <AbsoluteFill>
    <Space hue={-20} />
    <AbsoluteFill style={{ perspective: 1600, justifyContent: "center", alignItems: "center" }}>
      {Array.from({ length: 14 }).map((_, i) => {
        const a = (i / 14) * Math.PI * 2 + f / 60, p = iv(f, i, i + F(0.9), 0, 1);
        const r = 380 * p + Math.sin(f / 20 + i) * 30, z = iv(f, i, i + F(0.9), -1500, (i % 3) * 160);
        return <div key={i} style={{ position: "absolute", width: 230, height: 340, borderRadius: 30, background: cols[i % 4], border: "12px solid #fff",
          transform: `translate3d(${Math.cos(a) * r}px, ${Math.sin(a) * r * 1.5}px, ${z}px) rotateZ(${a * 57 + 90}deg) rotateY(${(1 - p) * 540}deg)`,
          display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Lalezar", fontSize: 150, color: "#fff", textShadow: "0 8px 0 #0004", boxShadow: "0 30px 50px #0007" }}>{(i * 7) % 10}</div>;
      })}
      <Img src={staticFile("gi/uno.webp")} style={{ width: 300, borderRadius: 70, transform: `scale(${iv(f, F(0.6), F(1.1), 0, 1) * (1 + beat(f) * 0.05)})`, boxShadow: `0 0 120px ${C.gold}88` }} />
    </AbsoluteFill>
    <Reveal text="أونو بستايل روّق" at={F(1.2)} size={130} top={1580} />
  </AbsoluteFill>;
};

// ٦: الشلة متصلة
const S6 = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const P: [number, number, string, string][] = [[200, 420, "ف", C.rose], [880, 420, "ن", C.mint], [200, 1500, "س", C.gold], [880, 1500, "ع", "#8f7cff"]];
  return <AbsoluteFill>
    <Space hue={40} />
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {P.map(([x, y], i) => { const len = Math.hypot(x - 540, y - 960), d = iv(f, 6 + i * 4, 26 + i * 4, len, 0);
        return <line key={i} x1={540} y1={960} x2={x} y2={y} stroke={C.gold} strokeWidth={6} strokeDasharray={`${len}`} strokeDashoffset={d} strokeLinecap="round" opacity={0.8} />; })}
    </svg>
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}><div style={{ transform: `scale(${0.55 + beat(f) * 0.01})` }}><Phone img="ph3.jpg" /></div></AbsoluteFill>
    {P.map(([x, y, l, c], i) => { const s = spring({ frame: f - 10 - i * 4, fps, config: { damping: 9, stiffness: 200 } });
      return <div key={i} style={{ position: "absolute", left: x - 90, top: y - 90, width: 180, height: 180, borderRadius: "50%", background: c, border: "10px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Lalezar", fontSize: 100, color: C.deep, transform: `scale(${s * (1 + beat(f) * 0.06)})`, boxShadow: `0 0 60px ${c}` }}>{l}</div>; })}
    <Reveal text="٤ جوالات · جلسة وحدة" at={F(1.3)} size={96} top={1720} font="Plex" />
  </AbsoluteFill>;
};

// ٧: السدو يمسح والشعار يطلع
const S7 = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const bands = [C.gold, C.rose, C.mint, C.purple, C.gold];
  const s = spring({ frame: f - F(0.6), fps, config: { damping: 11, stiffness: 140 } });
  return <AbsoluteFill style={{ background: C.deep, overflow: "hidden" }}>
    {bands.map((c, i) => { const x = iv(f, i * 2, i * 2 + 20, -2600, 2600, INOUT);
      return <div key={i} style={{ position: "absolute", top: -400, left: 0, width: 420, height: 2800, background: c, transform: `translateX(${x}px) rotate(25deg)` }} />; })}
    <div style={{ position: "absolute", left: 540 - 600, top: 820 - 600, width: 1200, height: 1200, borderRadius: "50%", background: `radial-gradient(circle, ${C.gold}55, transparent 60%)`, transform: `scale(${s})` }} />
    <Img src={staticFile("icon-512.png")} style={{ position: "absolute", left: 540 - 220, top: 600, width: 440, borderRadius: 100, transform: `scale(${s}) rotate(${(1 - s) * 90}deg)` }} />
    <Reveal text="روّق" at={F(1.0)} size={200} top={1080} />
    <div style={{ position: "absolute", top: 1380, left: "50%", transform: `translateX(-50%) scale(${spring({ frame: f - F(1.5), fps, config: { damping: 10 } })})`, background: "#fff", color: "#000", fontFamily: "Plex", fontWeight: 700, fontSize: 50, padding: "26px 60px", borderRadius: 50, whiteSpace: "nowrap", direction: "rtl" }}> حمّلها مجاناً · <span dir="ltr">App Store</span></div>
    <AbsoluteFill style={{ background: "#000", opacity: iv(f, F(2.6), F(3), 0, 1) }} />
  </AbsoluteFill>;
};

export const Legend = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <style>{fonts}</style>
    <Sequence durationInFrames={F(3)}><S1 /></Sequence>
    <Sequence from={F(3)} durationInFrames={F(3)}><CameraMotionBlur shutterAngle={200} samples={5}><S2 /></CameraMotionBlur></Sequence>
    <Sequence from={F(6)} durationInFrames={F(4)}><CameraMotionBlur shutterAngle={160} samples={4}><S3 /></CameraMotionBlur></Sequence>
    <Sequence from={F(10)} durationInFrames={F(4)}><S4 /></Sequence>
    <Sequence from={F(14)} durationInFrames={F(4)}><CameraMotionBlur shutterAngle={200} samples={5}><S5 /></CameraMotionBlur></Sequence>
    <Sequence from={F(18)} durationInFrames={F(3)}><S6 /></Sequence>
    <Sequence from={F(21)}><S7 /></Sequence>
    <Flash at={3} /><Flash at={6} /><Flash at={10} /><Flash at={14} /><Flash at={18} /><Flash at={21} />
    <Audio src={staticFile("vo/Legend-music.mp3")} />
  </AbsoluteFill>
);
