import { AbsoluteFill, Sequence, Img, Audio, staticFile, useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import React from "react";

// ستايل ٢: غرفة جلسة مظلمة + كلام تيك توك كلمة كلمة على صوت عمر
const FPS = 30;
const C = { bg: "#07060d", ink: "#ffffff", muted: "#b8adcf", gold: "#f2b134", rose: "#ef6f6c", mint: "#74d6b8" };
const fonts = `
@font-face{font-family:Lalezar;src:url(${staticFile("Lalezar-Regular.ttf")})}
@font-face{font-family:Plex;src:url(${staticFile("IBMPlexSansArabic-Bold.ttf")});font-weight:700}`;
const F = (s: number) => Math.round(s * FPS);

// توقيت الكلام (ثواني) من ملف الصوت
const CAPS: { from: number; to: number; text: string; size: number; top: number }[] = [
  { from: 0.05, to: 1.83, text: "واحد فيكم ما يعرف السالفة", size: 118, top: 560 },
  { from: 2.42, to: 3.57, text: "كل واحد يشوف جواله", size: 84, top: 150 },
  { from: 3.9, to: 5.82, text: "بس واحد بس… هو الدخيل!", size: 84, top: 150 },
  { from: 6.75, to: 8.08, text: "تبدا الأسئلة", size: 92, top: 150 },
  { from: 8.3, to: 9.66, text: "والدخيل يحاول يمشّيها 😅", size: 84, top: 150 },
  { from: 10.24, to: 11.85, text: "طيب… مين الدخيل؟!", size: 130, top: 1260 },
  { from: 12.3, to: 13.9, text: "العبوها في روّق!", size: 120, top: 980 },
  { from: 14.0, to: 15.96, text: "ومنشن صاحبك اللي ينكشف دايم!", size: 70, top: 1560 },
];
export const DAKHEEL_FRAMES = F(16.9);
const S = { s2: F(2.3), s3: F(6.25), s4: F(10.15), s5: F(12.2) };

const useSpring = (delay = 0, cfg = { damping: 12, stiffness: 160 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: cfg });
};

const Room = ({ red = 0 }: { red?: number }) => {
  const f = useCurrentFrame();
  const blob = (x: number, y: number, c: string, r: number, sp: number) =>
    `radial-gradient(circle at ${x + Math.sin(f / sp) * 4}% ${y + Math.cos(f / sp) * 3}%, ${c} 0 ${r}px, transparent ${r * 2.6}px)`;
  return (
    <AbsoluteFill style={{ background: [blob(18, 14, "#ff4d8d55", 120, 50), blob(86, 24, "#f2b13455", 100, 60), blob(72, 80, "#6a5cff55", 140, 70), blob(14, 86, "#74d6b833", 120, 55), "linear-gradient(180deg,#120c22,#07060d)"].join(","), filter: "blur(3px)" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle, transparent 35%, rgba(239,111,108,${red}))` }} />
    </AbsoluteFill>
  );
};

const Grain = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: 0.16, mixBlendMode: "overlay", backgroundPosition: `${(f * 37) % 200}px ${(f * 53) % 200}px`,
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E")` }} />;
};

// كلام تيك توك: الكلمات تطلع وحدة وحدة، والكلمة اللي تنقال تتلوّن
const Caption = ({ c }: { c: typeof CAPS[0] }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const words = c.text.split(" ");
  const t0 = F(c.from), dur = F(c.to) - t0, per = dur / words.length;
  if (f < t0 - 2 || f > F(c.to) + 10) return null;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: c.top, textAlign: "center", direction: "rtl", fontFamily: "Lalezar", fontSize: c.size, lineHeight: 1.15, color: C.ink }}>
      {words.map((w, i) => {
        const start = t0 + i * per;
        if (f < start) return null;
        const s = spring({ frame: f - start, fps, config: { damping: 9, stiffness: 420 } });
        const on = f >= start && f < start + per + (i === words.length - 1 ? 12 : 0);
        return (
          <span key={i} style={{ display: "inline-block", margin: "0 10px 14px", transform: `scale(${0.82 + s * 0.18 + (on ? 0.08 : 0)}) rotate(${on ? -3 : 0}deg)`,
            color: on ? "#111" : C.ink, background: on ? C.gold : "transparent", padding: on ? "0 18px 8px" : "0", borderRadius: 18,
            boxShadow: on ? `0 12px 40px ${C.gold}66` : "none", textShadow: on ? "none" : "0 8px 0 #0009" }}>{w}</span>
        );
      })}
    </div>
  );
};

const Punch = ({ children, at = 0 }: { children: React.ReactNode; at?: number }) => {
  const s = useSpring(at, { damping: 14, stiffness: 120 });
  return <AbsoluteFill style={{ transform: `scale(${1.12 - 0.12 * s})` }}>{children}</AbsoluteFill>;
};

// ١: العيون
const Hook = () => {
  const f = useCurrentFrame(); const s = useSpring(0);
  const look = Math.sin(f / 6) * 18;
  return (
    <Punch>
      <div style={{ position: "absolute", top: 56, right: 56, fontFamily: "Plex", fontWeight: 700, fontSize: 36, color: "#fff", background: "#ffffff14", border: "1px solid #ffffff22", padding: "12px 26px", borderRadius: 40 }}>🎮 لعبة الدخيل</div>
      <div style={{ position: "absolute", top: 260, width: "100%", textAlign: "center", fontSize: 300, transform: `scale(${s}) translateX(${look}px)` }}>👀</div>
    </Punch>
  );
};

// ٢: الجوالات على الطاولة
const Phone = ({ x, y, r, i, bad }: { x: number; y: number; r: number; i: number; bad?: boolean }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const inS = spring({ frame: f - i * 5, fps, config: { damping: 13 } });
  const flipAt = F(3.9) - S.s2 + i * 4;
  const flip = interpolate(f, [flipAt, flipAt + 10], [0, 180], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shown = flip > 90;
  const glow = bad && shown ? 0.6 + Math.sin(f / 3) * 0.4 : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y + (1 - inS) * 500, width: 220, height: 420, transform: `rotate(${r}deg) scale(${bad && shown ? 1.15 : 1}) rotateY(${shown ? flip - 180 : flip}deg)`,
      borderRadius: 40, background: bad && shown ? "#2a0f1c" : "#15111f", border: `7px solid ${bad && shown ? C.rose : "#2c2540"}`,
      boxShadow: `0 40px 60px #000a, 0 0 ${120 * glow}px ${C.rose}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, direction: "rtl" }}>
      {!shown ? <div style={{ fontFamily: "Lalezar", fontSize: 110, color: C.gold }}>؟</div>
        : bad ? (<><Img src={staticFile("imp.webp")} style={{ width: 130, borderRadius: 26 }} /><div style={{ fontFamily: "Lalezar", fontSize: 44, color: C.rose }}>أنت الدخيل</div></>)
        : (<><div style={{ fontFamily: "Plex", fontWeight: 700, fontSize: 26, color: C.muted }}>السالفة</div><div style={{ fontFamily: "Lalezar", fontSize: 70, color: C.gold }}>كبسة</div></>)}
    </div>
  );
};
const Table = () => (
  <Punch>
    <div style={{ position: "absolute", left: 540 - 620, top: 1060 - 620, width: 1240, height: 1240, borderRadius: "50%", background: "radial-gradient(circle,#3a2a18,#1a120a 70%)", transform: "perspective(1600px) rotateX(55deg)", boxShadow: "0 80px 160px #000" }} />
    <Phone x={130} y={690} r={-14} i={0} />
    <Phone x={430} y={580} r={-3} i={1} />
    <Phone x={730} y={690} r={12} i={2} />
    <Phone x={430} y={1130} r={4} i={3} bad />
  </Punch>
);

// ٣: الأسئلة + عداد الشك
const Bubble = ({ t, at, side, y }: { t: string; at: number; side: "r" | "l"; y: number }) => {
  const s = useSpring(at);
  const me = side === "r";
  return <div style={{ position: "absolute", top: y, [me ? "right" : "left"]: 70, transform: `scale(${s})`, transformOrigin: me ? "right" : "left", direction: "rtl",
    fontFamily: "Plex", fontWeight: 700, fontSize: 56, padding: "30px 44px", borderRadius: 50, color: me ? "#fff" : "#111", background: me ? "#ffffff1f" : C.gold, border: me ? "1px solid #ffffff33" : "none" }}>{t}</div>;
};
const Questions = () => {
  const f = useCurrentFrame();
  const fill = interpolate(f, [10, F(10.1) - S.s3], [0.05, 0.92], { extrapolateRight: "clamp" });
  return (
    <Punch>
      <Bubble t="تاكلها بيدك؟ 🤔" at={F(6.9) - S.s3} side="r" y={480} />
      <Bubble t="ايه… أحياناً 😅" at={F(7.6) - S.s3} side="l" y={660} />
      <Bubble t="حارة ولا لا؟ 🌶️" at={F(8.4) - S.s3} side="r" y={840} />
      <Bubble t="على حسب المطعم 🫠" at={F(9.1) - S.s3} side="l" y={1020} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 1330, height: 60, borderRadius: 40, background: "#ffffff14", border: "1px solid #ffffff22" }}>
        <div style={{ position: "absolute", top: -84, width: "100%", textAlign: "center", fontFamily: "Plex", fontWeight: 700, fontSize: 44, color: "#fff", direction: "rtl" }}>عداد الشك 🚨</div>
        <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: `${fill * 100}%`, borderRadius: 40, background: `linear-gradient(270deg, ${C.gold}, ${C.rose})` }} />
      </div>
    </Punch>
  );
};

// ٤: الإنذار
const Alarm = () => {
  const f = useCurrentFrame(); const s = useSpring(0);
  const shake = f < 18 ? Math.sin(f * 2.4) * 22 : Math.sin(f * 1.2) * 3;
  const pulse = 1 + Math.sin(f / 3) * 0.04;
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
      <Room red={0.45 + Math.sin(f / 4) * 0.15} />
      <div style={{ position: "absolute", left: 540 - 400, top: 800 - 400, width: 800, height: 800, borderRadius: "50%", border: `12px solid ${C.rose}`, boxShadow: `0 0 160px ${C.rose}, inset 0 0 160px ${C.rose}66`, transform: `scale(${s * pulse})` }} />
      <div style={{ position: "absolute", top: 800 - 330, width: "100%", textAlign: "center", fontFamily: "Lalezar", fontSize: 520, color: "#fff", transform: `scale(${s})` }}>؟</div>
    </AbsoluteFill>
  );
};

// ٥: النهاية
const Outro = () => {
  const f = useCurrentFrame(); const a = useSpring(0), b = useSpring(F(13.0) - S.s5), c = useSpring(F(14.0) - S.s5);
  return (
    <Punch>
      <Img src={staticFile("icon-512.png")} style={{ position: "absolute", left: 540 - 230, top: 300, width: 460, borderRadius: 100, transform: `scale(${a}) perspective(1400px) rotateY(${-18 + Math.sin(f / 20) * 6}deg) rotateX(8deg)`, boxShadow: `60px 80px 160px #000, 0 0 220px ${C.gold}55` }} />
      <div style={{ position: "absolute", left: "50%", top: 1300, transform: `translateX(-50%) scale(${b})`, background: "#fff", color: "#000", fontFamily: "Plex", fontWeight: 700, fontSize: 52, padding: "30px 60px", borderRadius: 40, whiteSpace: "nowrap", direction: "rtl" }}> حمّلها مجاناً من <span dir="ltr">App Store</span></div>
      <div style={{ position: "absolute", left: "50%", top: 1760, transform: `translateX(-50%) rotate(-2deg) scale(${c})`, background: C.mint, color: C.bg, fontFamily: "Plex", fontWeight: 700, fontSize: 50, padding: "22px 50px", borderRadius: 60, whiteSpace: "nowrap" }}>👇</div>
    </Punch>
  );
};

export const Dakheel = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <style>{fonts}</style>
    <Room />
    <Sequence durationInFrames={S.s2}><Hook /></Sequence>
    <Sequence from={S.s2} durationInFrames={S.s3 - S.s2}><Table /></Sequence>
    <Sequence from={S.s3} durationInFrames={S.s4 - S.s3}><Questions /></Sequence>
    <Sequence from={S.s4} durationInFrames={S.s5 - S.s4}><Alarm /></Sequence>
    <Sequence from={S.s5}><Outro /></Sequence>
    {CAPS.map((c, i) => <Caption key={i} c={c} />)}
    <Grain />
    <Audio src={staticFile("vo/Dakheel.mp3")} />
  </AbsoluteFill>
);
