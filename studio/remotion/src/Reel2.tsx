import React from "react";
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";

// «واحد منكم» نسخة ٢ — لقطات حقيقية عالية الدقة من روّق (جولة دخيل كاملة) بزوايا مايلة وعمق
export const REEL2_FRAMES = 465;
const BG = "#1b152f";
const FONTS = `@font-face{font-family:PlexM;src:url(${staticFile("IBMPlexSansArabic-Medium.ttf")})}
@font-face{font-family:Plex;src:url(${staticFile("IBMPlexSansArabic-Bold.ttf")});font-weight:700}`;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const iv = (f: number, a: number, b: number, x: number, y: number, e = ease) => interpolate(f, [a, b], [x, y], { ...clamp, easing: e });

type Cam = { cx: number; cy: number; z: number; rx?: number; ry?: number; rz?: number; dx?: number; dy?: number };
const SIZE: Record<string, [number, number]> = { start: [1568, 484], pass: [1568, 1088], word: [1568, 1243], imp: [1568, 1243], play: [1568, 1360], rev: [1568, 1107] };

const Shot: React.FC<{ src: string; a: Cam; b: Cam; len: number; dof?: number; focus?: number; e?: (t: number) => number; extra?: string; children?: React.ReactNode }> = ({ src, a, b, len, dof = 7, focus = 34, e = ease, extra = "", children }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, len], [0, 1], { ...clamp, easing: e });
  const L = (k: keyof Cam) => ((a[k] ?? 0) as number) + (((b[k] ?? 0) as number) - ((a[k] ?? 0) as number)) * t;
  const [w, h] = SIZE[src] ?? [1568, 764];
  const z = L("z"), cx = L("cx"), cy = L("cy");
  const focusMask = `radial-gradient(ellipse ${focus * 1.3}% ${focus * 1.6}% at ${(cx / w) * 100}% ${(cy / h) * 100}%, #000 40%, transparent 100%)`;
  const edge = "linear-gradient(to bottom, transparent 0%, #000 9%, #000 91%, transparent 100%)";
  return (
    <AbsoluteFill style={{ background: BG, perspective: 1200, overflow: "hidden" }}>
      <div style={{ position: "absolute", width: w * z, height: h * z, left: 540 - cx * z + L("dx"), top: 960 - cy * z + L("dy"),
        transformOrigin: `${cx * z}px ${cy * z}px`, transform: `rotateX(${L("rx")}deg) rotateY(${L("ry")}deg) rotateZ(${L("rz")}deg) ${extra}`,
        WebkitMaskImage: edge, maskImage: edge }}>
        <Img src={staticFile(`cap/${src}.jpg`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", filter: `blur(${dof}px) brightness(.78)` }} />
        <Img src={staticFile(`cap/${src}.jpg`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", WebkitMaskImage: focusMask, maskImage: focusMask }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transform: `scale(${z})`, transformOrigin: "0 0" }}>{children}</div>
      </div>
    </AbsoluteFill>
  );
};

const Type: React.FC<{ text: string; at: number; style: React.CSSProperties; size?: number; dur?: number; out?: number }> = ({ text, at, style, size = 54, dur = 12, out }) => {
  const f = useCurrentFrame();
  const p = iv(f, at, at + dur, 0, 1, Easing.out(Easing.quad));
  const o = out ? iv(f, out, out + 6, 1, 0) : 1;
  return <div style={{ position: "absolute", fontFamily: "PlexM", fontSize: size, color: "#f4f1ea", direction: "rtl", whiteSpace: "nowrap", letterSpacing: 0.3, opacity: o,
    clipPath: `inset(-30% 0 -30% ${(1 - p) * 100}%)`, filter: `blur(${(1 - p) * 6}px)`, textShadow: "0 2px 22px #000d", ...style }}>{text}</div>;
};

const Tap: React.FC<{ at: number; x: number; y: number; from: [number, number] }> = ({ at, x, y, from }) => {
  const f = useCurrentFrame();
  const fx = iv(f, at - 18, at, from[0], x), fy = iv(f, at - 18, at, from[1], y);
  const r = iv(f, at, at + 16, 0, 1, Easing.out(Easing.cubic));
  return <>
    {f >= at - 18 && f < at + 14 && <div style={{ position: "absolute", left: fx - 50, top: fy - 50, width: 100, height: 100, borderRadius: 99, background: "rgba(255,255,255,.4)",
      border: "2px solid rgba(255,255,255,.65)", transform: `scale(${f >= at ? 0.82 : 1})`, opacity: iv(f, at + 6, at + 14, 1, 0), boxShadow: "0 6px 30px #0007" }} />}
    {f >= at && <div style={{ position: "absolute", left: x - 150, top: y - 150, width: 300, height: 300, borderRadius: 999, border: "3px solid rgba(255,255,255,.75)", transform: `scale(${0.3 + r})`, opacity: 1 - r }} />}
  </>;
};

const Grain = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: 0.14, mixBlendMode: "screen", pointerEvents: "none", backgroundPosition: `${(Math.floor(f / 2) * 71) % 300}px ${(Math.floor(f / 2) * 37) % 300}px`,
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='1.1' numOctaves='2'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E")` }} />;
};
const Vignette = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at center, transparent 40%, #000e 100%)", pointerEvents: "none" }} />;

// ١: الكلمة «باريستا»
const S1 = () => <>
  <Shot src="word" len={45} e={Easing.linear} focus={34} a={{ cx: 800, cy: 700, z: 1.5, rx: 26, rz: -9, dx: 60 }} b={{ cx: 780, cy: 720, z: 1.62, rx: 22, rz: -6, dx: -30 }} />
  <Tap at={34} x={560} y={1640} from={[760, 1880]} />
  <Type text="الكل شاف الكلمة…" at={6} style={{ top: 300, right: 120 }} />
</>;

// ٢: «أنت الدخيل» — الكرت ينقلب ويضرب
const S2 = () => {
  const f = useCurrentFrame();
  const flip = iv(f, 0, 9, -95, 0, Easing.out(Easing.back(1.4)));
  const sh = f >= 9 && f < 17 ? Math.sin(f * 2.9) * (17 - f) * 2.4 : 0;
  return <AbsoluteFill style={{ transform: `translate(${sh}px,${sh * 0.5}px)` }}>
    <Shot src="imp" len={54} focus={38} extra={`rotateY(${flip}deg)`} a={{ cx: 784, cy: 640, z: 1.5, rx: -12, rz: 5 }} b={{ cx: 784, cy: 640, z: 1.62, rx: -9, rz: 3 }} />
    <Type text="إلا واحد." at={14} size={62} style={{ top: 330, left: 150 }} />
  </AbsoluteFill>;
};

// ٣: الجوال يتمرر
const S3 = () => <>
  <Shot src="pass" len={42} focus={34} a={{ cx: 780, cy: 580, z: 1.75, ry: 32, rz: 8, dx: -900 }} b={{ cx: 780, cy: 590, z: 1.85, ry: 22, rz: 6, dx: 0 }} />
  <Type text="اسألوا… وراقبوا" at={14} style={{ bottom: 330, left: 140 }} />
</>;

// ٤: «صوّتنا، اكشف الدخيل»
const S4 = () => <>
  <Shot src="play" len={54} focus={32} a={{ cx: 820, cy: 900, z: 1.55, rx: 30, rz: -8, dy: 60 }} b={{ cx: 790, cy: 920, z: 1.68, rx: 26, rz: -6, dy: 0 }} />
  <Tap at={26} x={600} y={1150} from={[820, 1500]} />
</>;

// ٥: «الدخيل: سارة»
const S5 = () => {
  const f = useCurrentFrame();
  const punch = iv(f, 0, 6, 1.12, 1, Easing.out(Easing.cubic));
  return <AbsoluteFill style={{ transform: `scale(${punch})` }}>
    <Shot src="rev" len={66} e={Easing.out(Easing.quad)} focus={36} a={{ cx: 784, cy: 560, z: 1.65, rx: 12, rz: -5 }} b={{ cx: 784, cy: 560, z: 1.95, rx: 8, rz: -3 }} />
    <Type text="طلعت نورة!" at={20} size={62} style={{ bottom: 360, right: 140 }} />
  </AbsoluteFill>;
};

// ٦: قطعات سريعة على الألعاب
const CUTS: [string, Cam, Cam][] = [
  ["grid2", { cx: 784, cy: 380, z: 2.0, rx: 30, rz: 10, dx: 80 }, { cx: 784, cy: 380, z: 2.2, rx: 26, rz: 8, dx: -30 }],
  ["grid1", { cx: 784, cy: 560, z: 2.1, ry: 34, rz: -8, dy: 100 }, { cx: 784, cy: 560, z: 2.3, ry: 28, rz: -6, dy: -30 }],
  ["grid1", { cx: 784, cy: 190, z: 2.1, rx: -28, rz: 12, dx: -90 }, { cx: 784, cy: 190, z: 2.3, rx: -24, rz: 10, dx: 30 }],
  ["grid1", { cx: 324, cy: 190, z: 2.1, ry: -34, rz: -10, dy: -90 }, { cx: 324, cy: 190, z: 2.3, ry: -28, rz: -8, dy: 30 }],
  ["grid1", { cx: 324, cy: 560, z: 2.1, rx: 34, rz: 6, dx: 100 }, { cx: 324, cy: 560, z: 2.3, rx: 30, rz: 4, dx: -30 }],
  ["grid2", { cx: 1243, cy: 380, z: 2.1, ry: 30, rz: 14, dy: 90 }, { cx: 1243, cy: 380, z: 2.3, ry: 24, rz: 12, dy: -30 }],
];
const S6 = () => <>
  {CUTS.map(([src, a, b], i) => <Sequence key={i} from={i * 15} durationInFrames={15}><Shot src={src} a={{ ...a, z: a.z * 1.15 }} b={{ ...b, z: b.z * 1.15 }} len={15} focus={26} /></Sequence>)}
  <Type text="والسهرة ما تخلص" at={4} dur={10} style={{ top: 420, right: 120 }} />
</>;

// ٧: «ابدأ جلسة»
const S7 = () => <>
  <Shot src="start" len={42} focus={30} a={{ cx: 900, cy: 110, z: 2.3, rx: 30, rz: -6, dx: 60 }} b={{ cx: 880, cy: 110, z: 2.5, rx: 26, rz: -4, dx: 0 }} />
  <Tap at={22} x={420} y={960} from={[700, 1300]} />
</>;

// ٨: الشعار
const S8 = () => {
  const f = useCurrentFrame();
  const a = iv(f, 4, 26, 0, 1), b = iv(f, 16, 36, 0, 1), c = iv(f, 28, 46, 0, 1);
  return <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center" }}>
    <Img src={staticFile("icon-512.png")} style={{ width: 210, height: 210, borderRadius: 48, marginTop: -160, opacity: a, filter: `blur(${(1 - a) * 14}px)`, transform: `scale(${0.94 + a * 0.06})` }} />
    <div style={{ fontFamily: "Plex", fontWeight: 700, fontSize: 88, color: "#fff", marginTop: 44, opacity: b, filter: `blur(${(1 - b) * 10}px)` }}>روّق</div>
    <div style={{ fontFamily: "PlexM", fontSize: 30, color: "#8d8d93", letterSpacing: 3, marginTop: 10, opacity: c, direction: "rtl" }}>App Store · مجاناً</div>
  </AbsoluteFill>;
};

const MB: React.FC<{ children: React.ReactNode; s?: number }> = ({ children, s = 5 }) => <CameraMotionBlur shutterAngle={200} samples={s}>{children}</CameraMotionBlur>;

export const Reel2 = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <style>{FONTS}</style>
    <AbsoluteFill style={{ filter: "contrast(1.06) saturate(.95)" }}>
      <Sequence from={0} durationInFrames={42}><S1 /></Sequence>
      <Sequence from={42} durationInFrames={54}><MB><S2 /></MB></Sequence>
      <Sequence from={96} durationInFrames={42}><MB><S3 /></MB></Sequence>
      <Sequence from={138} durationInFrames={54}><S4 /></Sequence>
      <Sequence from={192} durationInFrames={66}><S5 /></Sequence>
      <Sequence from={258} durationInFrames={90}><MB><S6 /></MB></Sequence>
      <Sequence from={348} durationInFrames={42}><S7 /></Sequence>
      <Sequence from={390} durationInFrames={75}><S8 /></Sequence>
      <Vignette />
    </AbsoluteFill>
    <Grain />
    <Audio src={staticFile("vo/Reel2-sfx.mp3")} />
  </AbsoluteFill>
);
