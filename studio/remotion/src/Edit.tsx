import { AbsoluteFill, Sequence, Img, Audio, staticFile, useCurrentFrame, interpolate } from "remotion";
import React from "react";
import BEATS from "./Edit.beats.json";

// إيدت سينمائي: أبيض وأسود، قطع على الإيقاع (الموسيقى أصلية من vo/edit_music.py)
const FPS = 30, F = (s: number) => Math.round(s * FPS);
export const EDIT_FRAMES = F(20);
const GOLD = "#c9a24a";
const fonts = `
@font-face{font-family:Lalezar;src:url(${staticFile("Lalezar-Regular.ttf")})}
@font-face{font-family:PlexM;src:url(${staticFile("IBMPlexSansArabic-Medium.ttf")})}
@font-face{font-family:Plex;src:url(${staticFile("IBMPlexSansArabic-Bold.ttf")});font-weight:700}`;
const BW = "grayscale(1) contrast(1.45) brightness(1.05)";

const Grain = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: 0.3, mixBlendMode: "screen", backgroundPosition: `${(Math.floor(f / 2) * 71) % 300}px ${(Math.floor(f / 2) * 37) % 300}px`, pointerEvents: "none",
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='1.1' numOctaves='2'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E")` }} />;
};
const Vignette = () => <AbsoluteFill style={{ background: "radial-gradient(circle, transparent 45%, #000 100%)", pointerEvents: "none" }} />;
const Flash = ({ at, len = 3 }: { at: number; len?: number }) => {
  const f = useCurrentFrame(); const o = interpolate(f, [F(at), F(at) + len], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return f >= F(at) && f < F(at) + len ? <AbsoluteFill style={{ background: "#fff", opacity: o }} /> : null;
};

// ١: البحث
const Search = () => {
  const f = useCurrentFrame(); const text = "كيف تعرف مين يكذب؟";
  const ty = BEATS.typing as number[];
  const t = f / FPS; let n = 0; ty.forEach((x, i) => { if (t >= x) n = Math.round(((i + 1) / ty.length) * text.length); });
  const push = interpolate(f, [0, F(3)], [1, 1.08]);
  const tc = `REC ● 00:00:0${Math.floor(t)}:${String(Math.floor((t % 1) * 24)).padStart(2, "0")} · 23.976`;
  return (
    <AbsoluteFill style={{ background: "#000", transform: `scale(${push})` }}>
      <div style={{ position: "absolute", left: 70, right: 70, top: 820, height: 150, borderRadius: 34, background: "#ffffff12", border: "2px solid #ffffff33", display: "flex", alignItems: "center", gap: 28, padding: "0 46px", direction: "rtl", fontFamily: "PlexM", fontSize: 56, color: "#fff" }}>
        <span style={{ opacity: 0.6 }}>⌕</span><span>{text.slice(0, n)}</span><span style={{ width: 5, height: 64, background: "#fff", opacity: f % 16 < 8 ? 1 : 0 }} />
      </div>
      <div style={{ position: "absolute", bottom: 150, left: 60, fontFamily: "monospace", fontSize: 30, color: "#fff9", direction: "ltr" }}>{tc}</div>
    </AbsoluteFill>
  );
};

// ٢: المشتبه فيه
const Suspect = () => {
  const f = useCurrentFrame(); const t = 3 + f / FPS;
  const z = interpolate(f, [0, F(3)], [1.0, 1.3]);
  let beat = 0; for (let k = 3.9; k < 6; k += 0.8) { const d = t - k; if (d >= 0 && d < 0.25) beat = Math.max(beat, 1 - d / 0.25); }
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Img src={staticFile("imp.webp")} style={{ position: "absolute", width: 1700, left: -310, top: 260, filter: BW, transform: `scale(${z + beat * 0.04}) rotate(${-2 + f * 0.03}deg)` }} />
      <div style={{ position: "absolute", left: "50%", bottom: 330, transform: "translateX(-50%)", background: GOLD, color: "#000", fontFamily: "monospace", fontSize: 40, padding: "8px 34px", letterSpacing: 12, opacity: f > F(0.4) ? 1 : 0 }}>SUSPECT 01</div>
    </AbsoluteFill>
  );
};

// ٣: واحد يكذب
const Liar = () => {
  const f = useCurrentFrame();
  const dot = interpolate(f, [0, F(1.2)], [200, 820], { extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
  const shake = f < 12 ? Math.sin(f * 2.3) * (12 - f) * 2 : 0;
  const inv = f >= F(2.15) && f < F(2.15) + 4;
  return (
    <AbsoluteFill style={{ background: inv ? "#000" : "#fff", transform: `translateX(${shake}px)` }}>
      <div style={{ position: "absolute", top: 0, bottom: 0, left: 538, width: 6, background: inv ? "#fff" : "#000" }} />
      <div style={{ position: "absolute", left: 540 - 30, top: dot, width: 60, height: 60, borderRadius: 30, background: inv ? "#fff" : "#000" }} />
      <div style={{ position: "absolute", top: 960, width: "100%", textAlign: "center", direction: "rtl", fontFamily: "Lalezar", fontSize: 190, color: inv ? "#fff" : "#000" }}>
        واحد <span style={{ background: inv ? "#fff" : "#000", color: inv ? "#000" : "#fff", padding: "0 30px" }}>يكذب</span>
      </div>
    </AbsoluteFill>
  );
};

// ٤: الدروب، قطع على كل ضربة
const Word = ({ t, s = 170, spaced = false }: { t: string; s?: number; spaced?: boolean }) =>
  <AbsoluteFill style={{ background: "#000", justifyContent: "center", alignItems: "center" }}>
    <div style={{ fontFamily: spaced ? "PlexM" : "Lalezar", fontSize: s, color: "#fff", letterSpacing: spaced ? 40 : 0, direction: "rtl" }}>{t}</div>
  </AbsoluteFill>;
const Shot = ({ src, x = 0, y = 0, w = 1080, inv = false }: { src: string; x?: number; y?: number; w?: number; inv?: boolean }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
    <Img src={staticFile(src)} style={{ position: "absolute", left: x, top: y, width: w, filter: BW + (inv ? " invert(1)" : ""), transform: `scale(${1.05 + f * 0.012})` }} />
  </AbsoluteFill>;
};
const DROP = [
  <Word t="الدخيل" />,
  <Shot src="ph4.jpg" x={-200} y={-300} w={1500} />,
  <Shot src="imp.webp" x={-700} y={-500} w={2600} />,
  <Word t="بينكم" />,
  <Shot src="ph3.jpg" x={-250} y={-200} w={1600} inv />,
  <Shot src="imp.webp" x={-300} y={100} w={1700} inv />,
  <Word t="الحين" />,
  <Shot src="ph2.jpg" x={-200} y={-250} w={1500} />,
  <Shot src="imp.webp" x={-900} y={-700} w={3000} />,
  <Word t="مين؟" s={220} />,
  <Shot src="ph3.jpg" x={-500} y={-600} w={2200} />,
  <Word t="الدخيل" s={120} spaced />,
];
const Drop = () => {
  const b = BEATS.beats as number[];
  return <AbsoluteFill>{b.map((t, i) => {
    const from = F(t) - F(9), dur = (i + 1 < b.length ? F(b[i + 1]) : F(14)) - F(t);
    return <Sequence key={i} from={from} durationInFrames={dur}>{DROP[i % DROP.length]}</Sequence>;
  })}</AbsoluteFill>;
};

// ٥: الشعار
const Logo = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [F(0.3), F(1.4)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const out = interpolate(f, [F(5.2), F(6)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#000", opacity: out }}>
      <Img src={staticFile("icon-512.png")} style={{ position: "absolute", left: 540 - 200, top: 560, width: 400, borderRadius: 90, opacity: a, transform: `scale(${0.92 + a * 0.08})`, boxShadow: `0 0 ${260 * a}px ${GOLD}88` }} />
      <div style={{ position: "absolute", top: 1010, width: "100%", textAlign: "center", fontFamily: "Lalezar", fontSize: 170, color: GOLD, opacity: interpolate(f, [F(0.9), F(1.8)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>روّق</div>
      <div style={{ position: "absolute", top: 1240, width: "100%", textAlign: "center", fontFamily: "PlexM", fontSize: 44, letterSpacing: 18, color: "#bbb", direction: "rtl", opacity: interpolate(f, [F(1.8), F(2.6)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>اكتشفه قبل لا يكتشفك</div>
    </AbsoluteFill>
  );
};

export const Edit = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <style>{fonts}</style>
    <Sequence durationInFrames={F(3)}><Search /></Sequence>
    <Sequence from={F(3)} durationInFrames={F(3)}><Suspect /></Sequence>
    <Sequence from={F(6)} durationInFrames={F(3)}><Liar /></Sequence>
    <Sequence from={F(9)} durationInFrames={F(5)}><Drop /></Sequence>
    <Sequence from={F(14)}><Logo /></Sequence>
    <Flash at={3} /><Flash at={6} len={4} /><Flash at={9} /><Flash at={14} len={5} />
    <Vignette /><Grain />
    <Audio src={staticFile("vo/Edit-music.mp3")} />
  </AbsoluteFill>
);
