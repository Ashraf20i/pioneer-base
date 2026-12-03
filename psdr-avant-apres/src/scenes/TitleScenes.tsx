import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { COLORS, INTRO, MESSAGE, OUTRO, RECAP, UNCHANGED } from "../data/themes";
import { Background, clamp, FadeUp, useIn } from "../components/ui";

const center: React.CSSProperties = {
  position: "absolute", inset: 0, display: "flex", flexDirection: "column",
  alignItems: "center", justifyContent: "center", textAlign: "center",
};

const Planets: React.FC = () => {
  const frame = useCurrentFrame();
  const a = interpolate(frame, [0, 180], [0, 1], clamp);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <circle cx={1700 - a * 40} cy={880} r={260} fill={COLORS.mars} opacity={0.18} />
      <circle cx={260 + a * 30} cy={190} r={110} fill={COLORS.moon} opacity={0.16} />
    </svg>
  );
};

export const Intro: React.FC = () => {
  const p = useIn(0, 14);
  return (
    <Background>
      <Planets />
      <div style={center}>
        <div style={{ fontSize: 150, fontWeight: 900, letterSpacing: -2, opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.92, 1])})` }}>
          {INTRO.titre}
        </div>
        <FadeUp delay={25}>
          <div style={{ fontSize: 72, fontWeight: 800, marginTop: 10 }}>
            <span style={{ color: COLORS.avant }}>Avant</span>
            <span style={{ color: COLORS.mars }}> → Après</span>
          </div>
        </FadeUp>
        <FadeUp delay={55}><div style={{ fontSize: 40, fontWeight: 600, marginTop: 60 }}>{INTRO.auteur}</div></FadeUp>
        <FadeUp delay={70}><div style={{ fontSize: 28, color: COLORS.muted, marginTop: 12 }}>{INTRO.equipe}</div></FadeUp>
      </div>
    </Background>
  );
};

export const Message: React.FC = () => (
  <Background>
    <div style={{ ...center, gap: 18 }}>
      <FadeUp><div style={{ fontSize: 36, color: COLORS.avant }}>{MESSAGE.avant}</div></FadeUp>
      <FadeUp delay={20}><div style={{ fontSize: 36, color: COLORS.text }}>{MESSAGE.apres}</div></FadeUp>
      <FadeUp delay={55} style={{ marginTop: 50 }}>
        <div style={{ fontSize: 76, fontWeight: 800 }}>{MESSAGE.cle[0]}</div>
        <div style={{ fontSize: 76, fontWeight: 800, color: COLORS.mars }}>{MESSAGE.cle[1]}</div>
      </FadeUp>
    </div>
  </Background>
);

const RecapRow: React.FC<{ cells: string[]; i: number; head?: boolean }> = ({ cells, i, head }) => {
  const p = useIn(head ? 0 : 15 + i * RECAP.stagger, 20);
  return (
    <div
      style={{
        display: "grid", gridTemplateColumns: "360px 1fr 1fr", gap: 30, padding: "12px 28px",
        borderRadius: 10, background: head ? "transparent" : i % 2 ? "#141A2E" : "#10152A",
        opacity: p, transform: `translateX(${interpolate(p, [0, 1], [-30, 0])}px)`,
        fontSize: head ? 24 : 28, fontWeight: head ? 800 : 600, letterSpacing: head ? 2 : 0,
      }}
    >
      <div style={{ color: head ? COLORS.muted : COLORS.text }}>{cells[0]}</div>
      <div style={{ color: head ? COLORS.muted : COLORS.avant, fontWeight: head ? 800 : 500 }}>{cells[1]}</div>
      <div style={{ color: COLORS.mars }}>{cells[2]}</div>
    </div>
  );
};

export const Recap: React.FC = () => (
  <Background>
    <div style={{ position: "absolute", left: 120, right: 120, top: 50 }}>
      <FadeUp><div style={{ fontSize: 60, fontWeight: 800, marginBottom: 24 }}>{RECAP.titre}</div></FadeUp>
      <RecapRow cells={RECAP.entetes.map((h) => h.toUpperCase())} i={0} head />
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {RECAP.lignes.map((l, i) => <RecapRow key={l[0]} cells={l} i={i} />)}
      </div>
    </div>
  </Background>
);

const Check: React.FC<{ text: string; i: number }> = ({ text, i }) => {
  const p = useIn(20 + i * 14);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 28, opacity: p, transform: `translateY(${interpolate(p, [0, 1], [20, 0])}px)` }}>
      <svg width={54} height={54}>
        <circle cx={27} cy={27} r={25} fill={`${COLORS.ok}26`} stroke={COLORS.ok} strokeWidth={3} />
        <path d="M15 28 L24 37 L40 19" stroke={COLORS.ok} strokeWidth={5} fill="none" strokeDasharray={40} strokeDashoffset={40 * (1 - p)} strokeLinecap="round" />
      </svg>
      <div style={{ fontSize: 40, fontWeight: 600 }}>{text}</div>
    </div>
  );
};

export const Unchanged: React.FC = () => (
  <Background>
    <div style={{ position: "absolute", left: 200, right: 160, top: 120 }}>
      <FadeUp><div style={{ fontSize: 64, fontWeight: 800, marginBottom: 50 }}>{UNCHANGED.titre}</div></FadeUp>
      <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
        {UNCHANGED.items.map((t, i) => <Check key={t} text={t} i={i} />)}
      </div>
    </div>
  </Background>
);

export const Outro: React.FC = () => (
  <Background>
    <Planets />
    <div style={center}>
      <FadeUp><div style={{ fontSize: 130, fontWeight: 900 }}>{OUTRO.titre}</div></FadeUp>
      <FadeUp delay={20}><div style={{ fontSize: 48, fontWeight: 700, color: COLORS.mars, marginTop: 30 }}>{OUTRO.lien}</div></FadeUp>
      <FadeUp delay={40}><div style={{ fontSize: 26, color: COLORS.muted, marginTop: 40 }}>{OUTRO.note}</div></FadeUp>
    </div>
  </Background>
);
