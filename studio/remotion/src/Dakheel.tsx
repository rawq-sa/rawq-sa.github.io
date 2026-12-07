import { AbsoluteFill, Sequence, Img, Audio, staticFile, useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";

const C = { bg: "#1c1530", surface: "#2a2146", line: "#3d3263", ink: "#f7f0e3", muted: "#b8adcf", gold: "#f2b134", rose: "#ef6f6c", mint: "#74d6b8" };
const fonts = `
@font-face{font-family:Lalezar;src:url(${staticFile("Lalezar-Regular.ttf")})}
@font-face{font-family:Plex;src:url(${staticFile("IBMPlexSansArabic-Bold.ttf")});font-weight:700}
@font-face{font-family:Plex;src:url(${staticFile("IBMPlexSansArabic-Medium.ttf")});font-weight:500}`;
const display: React.CSSProperties = { fontFamily: "Lalezar, Plex, sans-serif", color: C.ink, textAlign: "center", direction: "rtl" };
const body: React.CSSProperties = { fontFamily: "Plex, sans-serif", fontWeight: 700, color: C.ink, textAlign: "center", direction: "rtl" };

const useIn = (delay = 0) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping: 14, stiffness: 140 } });
};

const Bg = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${30 + Math.sin(f / 40) * 6}%, #3a2a66 0%, ${C.bg} 60%)` }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 26, background: `repeating-linear-gradient(90deg, ${C.gold} 0 26px, ${C.rose} 26px 52px)`, opacity: 0.9 }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 26, background: `repeating-linear-gradient(90deg, ${C.rose} 0 26px, ${C.gold} 26px 52px)`, opacity: 0.9 }} />
    </AbsoluteFill>
  );
};

// 0-75: hook
const Hook = () => {
  const a = useIn(0), b = useIn(18), f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 40, padding: 80 }}>
      <div style={{ ...display, fontSize: 150, lineHeight: 1.15, transform: `scale(${a})` }}>واحد فيكم<br />ما يعرف السالفة</div>
      <div style={{ fontSize: 220, transform: `scale(${b}) rotate(${Math.sin(f / 5) * 8}deg)` }}>👀</div>
    </AbsoluteFill>
  );
};

// 75-180: four phones, one is the imposter
const Phone = ({ i, word, bad }: { i: number; word: string; bad?: boolean }) => {
  const f = useCurrentFrame(); const s = useIn(i * 6);
  const flip = interpolate(f, [30 + i * 8, 42 + i * 8], [0, 180], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shown = flip > 90;
  return (
    <div style={{ width: 400, height: 560, perspective: 1200, transform: `scale(${s})` }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 48, border: `6px solid ${shown && bad ? C.rose : C.line}`, background: shown ? (bad ? "#3b1b2c" : C.surface) : "#120d22",
        transform: `rotateY(${shown ? flip - 180 : flip}deg)`, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 20, boxShadow: shown && bad ? `0 0 80px ${C.rose}88` : "none" }}>
        {!shown ? <div style={{ ...display, fontSize: 120, color: C.gold }}>؟</div>
          : bad ? (<><Img src={staticFile("imp.webp")} style={{ width: 210, height: 210, borderRadius: 30 }} /><div style={{ ...display, fontSize: 64, color: C.rose }}>أنت الدخيل</div></>)
          : (<><div style={{ ...body, fontSize: 40, color: C.muted }}>السالفة</div><div style={{ ...display, fontSize: 110, color: C.gold }}>{word}</div></>)}
      </div>
    </div>
  );
};
const Phones = () => {
  const t = useIn(0);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 50 }}>
      <div style={{ ...display, fontSize: 96, opacity: t }}>كل واحد يشوف جواله…</div>
      <div style={{ display: "grid", gridTemplateColumns: "400px 400px", gap: 40 }}>
        <Phone i={0} word="كبسة" /><Phone i={1} word="كبسة" /><Phone i={2} word="كبسة" bad /><Phone i={3} word="كبسة" />
      </div>
    </AbsoluteFill>
  );
};

// 180-285: questions
const Bubble = ({ text, d, side }: { text: string; d: number; side: "r" | "l" }) => {
  const s = useIn(d);
  return <div style={{ ...body, alignSelf: side === "r" ? "flex-end" : "flex-start", fontSize: 64, background: side === "r" ? C.surface : C.gold, color: side === "r" ? C.ink : C.bg,
    padding: "34px 50px", borderRadius: 50, maxWidth: 820, transform: `scale(${s})`, transformOrigin: side === "r" ? "right" : "left" }}>{text}</div>;
};
const Questions = () => (
  <AbsoluteFill style={{ justifyContent: "center", padding: "0 90px", gap: 46, display: "flex", flexDirection: "column" }}>
    <Bubble text="تاكلها بيدك؟ 🤔" d={0} side="r" />
    <Bubble text="ايه… أحياناً 😅" d={22} side="l" />
    <Bubble text="حارة ولا لا؟" d={44} side="r" />
    <Bubble text="على حسب… المطعم؟ 🫠" d={66} side="l" />
  </AbsoluteFill>
);

// 285-345: reveal
const Reveal = () => {
  const f = useCurrentFrame(); const s = useIn(10);
  const shake = f < 30 ? Math.sin(f * 2.2) * 14 : 0;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 40 }}>
      <div style={{ ...display, fontSize: 170, color: C.gold, transform: `translateX(${shake}px)` }}>مين الدخيل؟</div>
      <div style={{ ...display, fontSize: 260, transform: `scale(${s})` }}>😂</div>
    </AbsoluteFill>
  );
};

// 345-420: outro
const Outro = () => {
  const a = useIn(0), b = useIn(14), c = useIn(28);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 46, padding: 80 }}>
      <Img src={staticFile("icon-512.png")} style={{ width: 300, height: 300, borderRadius: 70, transform: `scale(${a})` }} />
      <div style={{ ...display, fontSize: 130, color: C.gold, transform: `scale(${b})` }}>العبوها في روق</div>
      <div style={{ ...body, fontSize: 56, opacity: b }}>ألعاب جماعية للشلة<br />مجاناً على <span dir="ltr" style={{ whiteSpace: "nowrap" }}>App Store</span></div>
      <div style={{ ...body, fontSize: 54, color: C.bg, background: C.mint, padding: "26px 48px", borderRadius: 40, transform: `scale(${c})` }}>منشن صاحبك اللي ينكشف دايم 👇</div>
    </AbsoluteFill>
  );
};

export const Dakheel = () => (
  <AbsoluteFill>
    <style>{fonts}</style>
    <Bg />
    <Sequence durationInFrames={75}><Hook /></Sequence>
    <Sequence from={75} durationInFrames={105}><Phones /></Sequence>
    <Sequence from={180} durationInFrames={105}><Questions /></Sequence>
    <Sequence from={285} durationInFrames={60}><Reveal /></Sequence>
    <Sequence from={345}><Outro /></Sequence>
    <Sequence from={4}><Audio src={staticFile("vo/Dakheel-1.wav")} /></Sequence>
    <Sequence from={82}><Audio src={staticFile("vo/Dakheel-2.wav")} /></Sequence>
    <Sequence from={186}><Audio src={staticFile("vo/Dakheel-3.wav")} /></Sequence>
    <Sequence from={290}><Audio src={staticFile("vo/Dakheel-4.wav")} /></Sequence>
    <Sequence from={350}><Audio src={staticFile("vo/Dakheel-5.wav")} /></Sequence>
  </AbsoluteFill>
);
