import React from "react";
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";

// «واحد منكم» — ريل ١٥ ث: شاشات روّق الحقيقية من قريب وبزوايا مايلة، كلام قليل وصغير، بدون رسوم
export const REEL_FRAMES = 450;
const FONTS = `@font-face{font-family:PlexM;src:url(${staticFile("IBMPlexSansArabic-Medium.ttf")})}
@font-face{font-family:Plex;src:url(${staticFile("IBMPlexSansArabic-Bold.ttf")});font-weight:700}`;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const iv = (f: number, a: number, b: number, x: number, y: number, e = ease) => interpolate(f, [a, b], [x, y], { ...clamp, easing: e });

const IMG: Record<string, [number, number]> = { "ph2.jpg": [940, 2020], "ph3.jpg": [890, 2020], "ph4.jpg": [890, 2020] };
type Cam = { cx: number; cy: number; z: number; rx?: number; ry?: number; rz?: number; dx?: number; dy?: number };

// لقطة: صورة شاشة حقيقية داخل مساحة ثلاثية الأبعاد، مع عمق ميدان (الوسط حاد والأطراف مغبّشة)
const Shot: React.FC<{ src: string; a: Cam; b: Cam; len: number; dof?: number; focus?: number; children?: React.ReactNode; e?: (t: number) => number }> = ({ src, a, b, len, dof = 9, focus = 30, children, e = ease }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, len], [0, 1], { ...clamp, easing: e });
  const L = (k: keyof Cam) => ((a[k] ?? 0) as number) + (((b[k] ?? 0) as number) - ((a[k] ?? 0) as number)) * t;
  const [w, h] = IMG[src];
  const z = L("z"), cx = L("cx"), cy = L("cy");
  const mask = `radial-gradient(ellipse ${focus * 1.6}% ${focus}% at ${(cx / w) * 100}% ${(cy / h) * 100}%, #000 35%, transparent 100%)`;
  return (
    <AbsoluteFill style={{ background: "#050507", perspective: 1300, overflow: "hidden" }}>
      <div style={{ position: "absolute", width: w * z, height: h * z, left: 540 - cx * z + L("dx"), top: 960 - cy * z + L("dy"),
        transformOrigin: `${cx * z}px ${cy * z}px`, transform: `rotateX(${L("rx")}deg) rotateY(${L("ry")}deg) rotateZ(${L("rz")}deg)`, transformStyle: "preserve-3d" }}>
        <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", filter: `blur(${dof}px) brightness(.8)` }} />
        <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", WebkitMaskImage: mask, maskImage: mask }} />
        <div style={{ position: "absolute", inset: 0, transform: `scale(${z})`, transformOrigin: "0 0", width: w, height: h }}>{children}</div>
      </div>
    </AbsoluteFill>
  );
};

// كلام صغير يطلع بمسح من اليمين
const Type: React.FC<{ text: string; at: number; style: React.CSSProperties; size?: number; dur?: number }> = ({ text, at, style, size = 44, dur = 14 }) => {
  const f = useCurrentFrame();
  const p = iv(f, at, at + dur, 0, 1, Easing.out(Easing.quad));
  return <div style={{ position: "absolute", fontFamily: "PlexM", fontSize: size, color: "#f2f2f2", direction: "rtl", whiteSpace: "nowrap", letterSpacing: 0.5,
    clipPath: `inset(-20% 0 -20% ${(1 - p) * 100}%)`, filter: `blur(${(1 - p) * 6}px)`, textShadow: "0 2px 18px #000c", ...style }}>{text}</div>;
};

const Grain = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: 0.16, mixBlendMode: "screen", pointerEvents: "none", backgroundPosition: `${(Math.floor(f / 2) * 71) % 300}px ${(Math.floor(f / 2) * 37) % 300}px`,
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='1.1' numOctaves='2'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E")` }} />;
};
const Vignette = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 65% at center, transparent 45%, #000d 100%)", pointerEvents: "none" }} />;

// ١: «مولود جديد» ماكرو، والكاميرا تنزلق ببطء
const S1 = () => (
  <>
    <Shot src="ph4.jpg" len={66} e={Easing.linear} dof={10} focus={14}
      a={{ cx: 470, cy: 900, z: 2.15, rx: 44, rz: -14, dx: 90 }} b={{ cx: 440, cy: 890, z: 2.4, rx: 38, rz: -10, dx: -30 }} />
    <Type text="واحد منكم…" at={10} size={56} style={{ top: 470, right: 110 }} />
  </>
);

// ٢: كرت الدخيل، دخلة سريعة من الجنب
const S2 = () => (
  <>
    <Shot src="ph2.jpg" len={42} dof={8} focus={18}
      a={{ cx: 640, cy: 920, z: 2.6, ry: -42, rz: 8, dx: 1300 }} b={{ cx: 600, cy: 925, z: 2.8, ry: -30, rz: 5, dx: 0 }} />
    <Type text="ما يعرف الكلمة" at={14} size={52} style={{ bottom: 470, right: 90 }} />
  </>
);

// ٣: الإصبع يضغط «ابدأوا السوال» والزر يتوهج
const TAP = 34;
const S3 = () => {
  const f = useCurrentFrame();
  const glow = iv(f, TAP, TAP + 6, 0, 1) * iv(f, TAP + 10, 78, 1, 0.55);
  const ripple = iv(f, TAP, TAP + 16, 0, 1, Easing.out(Easing.cubic));
  const fx = iv(f, 8, TAP, 760, 590), fy = iv(f, 8, TAP, 1240, 1050);
  const fingerOn = f >= 8 && f < TAP + 14;
  return (
    <>
      <Shot src="ph4.jpg" len={78} dof={9} focus={16}
        a={{ cx: 600, cy: 1560, z: 2.5, rx: 36, rz: -9, dy: 60 }} b={{ cx: 560, cy: 1550, z: 2.75, rx: 30, rz: -6, dy: 0 }}>
        <div style={{ position: "absolute", left: 200, top: 1492, width: 620, height: 116, borderRadius: 30,
          boxShadow: `0 0 ${60 * glow}px ${26 * glow}px #f5c042${Math.round(glow * 170).toString(16).padStart(2, "0")}`, background: `rgba(255,230,150,${0.3 * glow})` }} />
      </Shot>
      {fingerOn && <div style={{ position: "absolute", left: fx - 55, top: fy - 55, width: 110, height: 110, borderRadius: 99,
        background: "rgba(255,255,255,.42)", border: "2px solid rgba(255,255,255,.6)", transform: `scale(${f >= TAP ? 0.82 : 1})`, opacity: iv(f, TAP + 6, TAP + 14, 1, 0), boxShadow: "0 6px 30px #0006" }} />}
      {f >= TAP && <div style={{ position: "absolute", left: 590 - 160, top: 1050 - 160, width: 320, height: 320, borderRadius: 999,
        border: "3px solid rgba(255,235,180,.8)", transform: `scale(${0.3 + ripple})`, opacity: 1 - ripple }} />}
    </>
  );
};

// ٤: قطعات سريعة على البيت (أونلاين، ثم الألعاب)
const CUTS: [Cam, Cam, string][] = [
  [{ cx: 330, cy: 300, z: 3.0, rx: 30, rz: 10, dx: 80 }, { cx: 380, cy: 300, z: 3.2, rx: 28, rz: 8, dx: -40 }, "أونلاين الحين"],
  [{ cx: 430, cy: 1530, z: 3.4, ry: 35, rz: -8, dy: 120 }, { cx: 430, cy: 1525, z: 3.6, ry: 28, rz: -6, dy: -30 }, ""],
  [{ cx: 430, cy: 1255, z: 3.3, rx: -28, rz: 12, dx: -100 }, { cx: 430, cy: 1250, z: 3.5, rx: -24, rz: 10, dx: 40 }, ""],
  [{ cx: 200, cy: 1265, z: 3.4, ry: -34, rz: -10, dy: -100 }, { cx: 210, cy: 1260, z: 3.6, ry: -28, rz: -8, dy: 30 }, ""],
  [{ cx: 690, cy: 1545, z: 3.3, rx: 34, rz: 6, dx: 120 }, { cx: 680, cy: 1540, z: 3.5, rx: 30, rz: 4, dx: -40 }, ""],
  [{ cx: 690, cy: 1255, z: 3.3, ry: 30, rz: 14, dy: 100 }, { cx: 690, cy: 1250, z: 3.5, ry: 24, rz: 12, dy: -30 }, ""],
];
const S4 = () => (
  <>
    {CUTS.map(([a, b, t], i) => (
      <Sequence key={i} from={i * 15} durationInFrames={15}>
        <Shot src="ph2.jpg" a={a} b={b} len={15} dof={8} focus={15} />
        {t && <Type text={t} at={2} dur={8} size={50} style={{ top: 300, right: 120 }} />}
      </Sequence>
    ))}
  </>
);

// ٥: طاولة أونو من فوق، وكرت ٩ يطير وينزل على الكومة
const LAND = 30;
const S5 = () => {
  const f = useCurrentFrame();
  const p = iv(f, 6, LAND, 0, 1, Easing.bezier(0.3, 0.1, 0.25, 1));
  const shake = f >= LAND && f < LAND + 8 ? Math.sin(f * 2.7) * (LAND + 8 - f) * 2.2 : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.6}px)` }}>
      <Shot src="ph3.jpg" len={90} dof={9} focus={22} e={Easing.out(Easing.quad)}
        a={{ cx: 450, cy: 560, z: 2.3, rx: 42, rz: -12 }} b={{ cx: 450, cy: 530, z: 2.55, rx: 36, rz: -8 }}>
        <Img src={staticFile("card9.png")} style={{ position: "absolute", width: 180, height: 254, left: 390 + (1 - p) * 120, top: 380 + (1 - p) * 1400,
          transform: `rotate(${-14 + (1 - p) * 70}deg) scale(${1 + (1 - p) * 0.9})`, filter: `drop-shadow(0 ${8 + (1 - p) * 60}px ${10 + (1 - p) * 30}px #000a)`, opacity: f >= 6 ? 1 : 0 }} />
      </Shot>
      <Type text="أو أونو." at={LAND + 4} size={54} style={{ top: 330, right: 120 }} />
    </AbsoluteFill>
  );
};

// ٦: الشعار
const S6 = () => {
  const f = useCurrentFrame();
  const a = iv(f, 4, 26, 0, 1), b = iv(f, 16, 36, 0, 1), c = iv(f, 28, 46, 0, 1);
  return (
    <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center" }}>
      <Img src={staticFile("icon-512.png")} style={{ width: 210, height: 210, borderRadius: 48, marginTop: -160, opacity: a, filter: `blur(${(1 - a) * 14}px)`, transform: `scale(${0.94 + a * 0.06})` }} />
      <div style={{ fontFamily: "Plex", fontWeight: 700, fontSize: 86, color: "#fff", marginTop: 44, opacity: b, filter: `blur(${(1 - b) * 10}px)` }}>روّق</div>
      <div style={{ fontFamily: "PlexM", fontSize: 30, color: "#8d8d93", letterSpacing: 3, marginTop: 10, opacity: c, direction: "rtl" }}>App Store · مجاناً</div>
    </AbsoluteFill>
  );
};

export const Reel = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <style>{FONTS}</style>
    <AbsoluteFill style={{ filter: "contrast(1.07) saturate(.9)" }}>
      <Sequence from={0} durationInFrames={66}><S1 /></Sequence>
      <Sequence from={66} durationInFrames={42}><CameraMotionBlur shutterAngle={220} samples={6}><S2 /></CameraMotionBlur></Sequence>
      <Sequence from={108} durationInFrames={78}><S3 /></Sequence>
      <Sequence from={186} durationInFrames={90}><CameraMotionBlur shutterAngle={200} samples={5}><S4 /></CameraMotionBlur></Sequence>
      <Sequence from={276} durationInFrames={90}><CameraMotionBlur shutterAngle={180} samples={5}><S5 /></CameraMotionBlur></Sequence>
      <Sequence from={366} durationInFrames={84}><S6 /></Sequence>
      <Vignette />
    </AbsoluteFill>
    <Grain />
    <Audio src={staticFile("vo/Reel-sfx.mp3")} />
  </AbsoluteFill>
);
