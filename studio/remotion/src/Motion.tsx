import { AbsoluteFill, Sequence, Img, Audio, staticFile, useCurrentFrame, useVideoConfig, spring, interpolate, Easing } from "remotion";
import React from "react";

// موشن جرافيك روّق: كل شي يتحرك على الإيقاع (١٢٠ BPM، الضربة كل ٠.٥ ث)
const FPS = 30, F = (s: number) => Math.round(s * FPS);
export const MOTION_FRAMES = F(20);
const C = { cream: "#f6efe2", purple: "#2a1a4e", deep: "#160d2b", gold: "#f2b134", rose: "#ef6f6c", mint: "#74d6b8", ink: "#1b1330" };
const fonts = `
@font-face{font-family:Lalezar;src:url(${staticFile("Lalezar-Regular.ttf")})}
@font-face{font-family:Plex;src:url(${staticFile("IBMPlexSansArabic-Bold.ttf")});font-weight:700}`;
const sp = (f: number, d: number, fps: number, cfg = { damping: 11, stiffness: 170 }) => spring({ frame: f - d, fps, config: cfg });
const kick = (f: number) => { const t = (f / FPS) % 0.5; return Math.max(0, 1 - t / 0.15); };
const GAMES: [string, string][] = [["imp", "الدخيل"], ["uno", "أونو"], ["draw", "ارسم وخمّن"], ["who", "مين قالها؟"], ["five", "خمسة بعشر"], ["most", "مين أكثر واحد"], ["tf", "صح ولا خطأ"], ["hhnj", "إنسان حيوان"], ["kal", "كمّل الكلمة"]];

// ١: الأشكال تتجمع وتصير الشعار
const Assemble = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const shapes = [
    { c: C.gold, x: -600, y: -900, r: 45, sq: true }, { c: C.rose, x: 700, y: -700, r: 45, sq: true },
    { c: C.mint, x: -700, y: 800, r: 0, sq: false }, { c: C.purple, x: 650, y: 900, r: 0, sq: false },
  ];
  const logo = sp(f, F(1.5), fps, { damping: 9, stiffness: 200 });
  return (
    <AbsoluteFill style={{ background: C.cream, justifyContent: "center", alignItems: "center" }}>
      {shapes.map((s, i) => {
        const p = sp(f, i * 5, fps, { damping: 14, stiffness: 90 });
        const gone = interpolate(f, [F(1.45), F(1.6)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return <div key={i} style={{ position: "absolute", width: 180 - i * 25, height: 180 - i * 25, background: s.c, borderRadius: s.sq ? 30 : "50%",
          transform: `translate(${s.x * (1 - p)}px, ${s.y * (1 - p)}px) rotate(${s.r + (1 - p) * 360}deg) scale(${gone})` }} />;
      })}
      <Img src={staticFile("icon-512.png")} style={{ width: 420, borderRadius: 96, transform: `scale(${logo}) rotate(${(1 - logo) * -40}deg)`, boxShadow: "0 40px 90px #0003" }} />
    </AbsoluteFill>
  );
};

// ٢: نبض + دائرة تمسح الشاشة
const Wipe = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const r = interpolate(f, [F(1.4), F(2)], [0, 2400], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const w1 = sp(f, F(0.5), fps), w2 = sp(f, F(1.0), fps);
  return (
    <AbsoluteFill style={{ background: C.cream, justifyContent: "center", alignItems: "center" }}>
      <Img src={staticFile("icon-512.png")} style={{ position: "absolute", top: 560, width: 380, borderRadius: 88, transform: `scale(${1 + kick(f) * 0.06})` }} />
      <div style={{ position: "absolute", top: 1060, width: "100%", textAlign: "center", fontFamily: "Lalezar", fontSize: 150, color: C.ink, direction: "rtl" }}>
        <span style={{ display: "inline-block", transform: `scale(${w1})` }}>جوال</span>{" "}
        <span style={{ display: "inline-block", transform: `scale(${w2})`, color: C.rose }}>واحد</span>
      </div>
      <div style={{ position: "absolute", left: 540 - r / 2, top: 750 - r / 2, width: r, height: r, borderRadius: "50%", background: C.purple }} />
    </AbsoluteFill>
  );
};

// ٣: جوال ثلاثي الأبعاد والألعاب تطير منه
const Phone3D = ({ img, ry, scale = 1 }: { img: string; ry: number; scale?: number }) => (
  <div style={{ width: 470, height: 1010, borderRadius: 80, background: "#000", padding: 16, transform: `perspective(2200px) rotateY(${ry}deg) rotateX(6deg) scale(${scale})`, boxShadow: "0 80px 140px #0009, 0 0 0 4px #ffffff22" }}>
    <div style={{ width: "100%", height: "100%", borderRadius: 66, overflow: "hidden", background: `url(${staticFile(img)}) center/cover` }} />
  </div>
);
const Fly = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const ry = interpolate(f, [0, F(4)], [-35, 22]);
  const t = sp(f, 0, fps);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, #4b2b8f, ${C.deep} 75%)`, justifyContent: "center", alignItems: "center" }}>
      <div style={{ position: "absolute", top: 150, width: "100%", textAlign: "center", fontFamily: "Lalezar", fontSize: 110, color: "#fff", transform: `translateY(${(1 - t) * -200}px)`, direction: "rtl" }}>ألعاب <span style={{ color: C.gold }}>الشلة</span> كلها</div>
      <div style={{ transform: `translateY(80px) scale(${0.9 + kick(f) * 0.02})` }}><Phone3D img="ph2.jpg" ry={ry} scale={0.95} /></div>
      {GAMES.slice(0, 8).map(([g], i) => {
        const p = sp(f, F(0.5 + i * 0.45), fps, { damping: 12, stiffness: 110 });
        const ang = -150 + i * 40, rad = 470 * p;
        const x = Math.cos((ang * Math.PI) / 180) * rad, y = Math.sin((ang * Math.PI) / 180) * rad * 1.25;
        return <Img key={g} src={staticFile(`gi/${g}.webp`)} style={{ position: "absolute", left: 540 - 95 + x, top: 1040 - 95 + y, width: 190, borderRadius: 46, opacity: p > 0.02 ? 1 : 0,
          transform: `scale(${p}) rotate(${(1 - p) * 180 + Math.sin(f / 9 + i) * 6}deg)`, boxShadow: "0 24px 50px #0008" }} />;
      })}
    </AbsoluteFill>
  );
};

// ٤: شبكة الألعاب تطلع على النص ضربة
const Grid = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: C.cream }}>
      <div style={{ position: "absolute", top: 120, width: "100%", textAlign: "center", fontFamily: "Lalezar", fontSize: 120, color: C.ink, direction: "rtl" }}>+١٠ <span style={{ color: C.rose }}>ألعاب</span></div>
      <div style={{ position: "absolute", top: 340, left: 60, right: 60, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 40, direction: "rtl" }}>
        {GAMES.map(([g, n], i) => {
          const p = sp(f, F(0.75 + i * 0.37), fps, { damping: 9, stiffness: 260 });
          return <div key={g} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, transform: `scale(${p}) translateY(${Math.sin(f / 7 + i) * 6}px)` }}>
            <Img src={staticFile(`gi/${g}.webp`)} style={{ width: 250, borderRadius: 60, boxShadow: "0 20px 40px #0002" }} />
            <div style={{ fontFamily: "Plex", fontWeight: 700, fontSize: 40, color: C.ink, whiteSpace: "nowrap" }}>{n}</div>
          </div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// ٥: الشلة حول الجوال
const Squad = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const av = [["ف", C.rose], ["ن", C.mint], ["س", C.gold], ["ع", "#8f7cff"]];
  const bub: [string, number, number, number][] = [["جاي جاي! 😏", 0.4, 120, 520], ["أكيد فهد! 😂", 1.2, 560, 760], ["مين الدخيل؟ 👀", 2.0, 140, 1380]];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, #4b2b8f, ${C.deep} 75%)`, justifyContent: "center", alignItems: "center" }}>
      <Phone3D img="ph3.jpg" ry={Math.sin(f / 25) * 12} scale={0.82} />
      {av.map(([l, c], i) => {
        const a = (f / 40) + (i * Math.PI) / 2, p = sp(f, i * 4, fps);
        return <div key={i} style={{ position: "absolute", left: 540 - 70 + Math.cos(a) * 430 * p, top: 960 - 70 + Math.sin(a) * 640 * p, width: 140, height: 140, borderRadius: "50%", background: c as string,
          display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Lalezar", fontSize: 80, color: C.deep, border: "8px solid #fff", transform: `scale(${p * (1 + kick(f) * 0.08)})` }}>{l}</div>;
      })}
      {bub.map(([t, at, x, y], i) => {
        const p = sp(f, F(at), fps, { damping: 10, stiffness: 220 });
        return <div key={i} style={{ position: "absolute", left: x, top: y, background: i === 1 ? C.gold : "#fff", color: C.ink, fontFamily: "Plex", fontWeight: 700, fontSize: 50, padding: "22px 36px", borderRadius: 40, transform: `scale(${p})`, direction: "rtl", boxShadow: "0 20px 40px #0006" }}>{t}</div>;
      })}
    </AbsoluteFill>
  );
};

// ٦: كلمة على كل ضربة
const Words = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const W: [string, string, string][] = [["العب", C.gold, C.ink], ["اضحك", C.rose, "#fff"], ["اكشف", C.mint, C.ink], ["الدخيل", C.ink, C.gold], ["مع", C.cream, C.ink], ["شلتك", C.purple, C.gold]];
  const i = Math.min(W.length - 1, Math.floor(f / F(0.5)));
  const p = sp(f, i * F(0.5), fps, { damping: 8, stiffness: 300 });
  return <AbsoluteFill style={{ background: W[i][1], justifyContent: "center", alignItems: "center" }}>
    <div style={{ fontFamily: "Lalezar", fontSize: 330, color: W[i][2], transform: `scale(${0.6 + p * 0.4}) rotate(${(i % 2 ? 1 : -1) * (1 - p) * 10}deg)` }}>{W[i][0]}</div>
  </AbsoluteFill>;
};

// ٧: النهاية
const End = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const a = sp(f, 0, fps), b = sp(f, F(0.4), fps), c = sp(f, F(0.8), fps);
  return <AbsoluteFill style={{ background: C.purple, justifyContent: "center", alignItems: "center" }}>
    <Img src={staticFile("icon-512.png")} style={{ position: "absolute", top: 460, width: 420, borderRadius: 96, transform: `scale(${a * (1 + kick(f) * 0.04)})`, boxShadow: `0 0 200px ${C.gold}55` }} />
    <div style={{ position: "absolute", top: 940, fontFamily: "Lalezar", fontSize: 190, color: "#fff", transform: `scale(${b})` }}>روّق</div>
    <div style={{ position: "absolute", top: 1220, background: "#fff", color: "#000", fontFamily: "Plex", fontWeight: 700, fontSize: 52, padding: "28px 60px", borderRadius: 40, transform: `scale(${c})`, direction: "rtl", whiteSpace: "nowrap" }}> مجاناً على <span dir="ltr">App Store</span></div>
  </AbsoluteFill>;
};

export const Motion = () => (
  <AbsoluteFill style={{ background: C.cream }}>
    <style>{fonts}</style>
    <Sequence durationInFrames={F(2)}><Assemble /></Sequence>
    <Sequence from={F(2)} durationInFrames={F(2)}><Wipe /></Sequence>
    <Sequence from={F(4)} durationInFrames={F(4)}><Fly /></Sequence>
    <Sequence from={F(8)} durationInFrames={F(4)}><Grid /></Sequence>
    <Sequence from={F(12)} durationInFrames={F(3)}><Squad /></Sequence>
    <Sequence from={F(15)} durationInFrames={F(3)}><Words /></Sequence>
    <Sequence from={F(18)}><End /></Sequence>
    <Audio src={staticFile("vo/Motion-music.mp3")} />
  </AbsoluteFill>
);
