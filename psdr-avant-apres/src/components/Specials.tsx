import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { COLORS, SPECIAL, SpecialKind } from "../data/themes";
import { Chip, clamp, FadeUp, useIn } from "./ui";

const row: React.CSSProperties = { display: "flex", alignItems: "center", justifyContent: "center", gap: 28, height: "100%" };

// 0,64 × 30 ≈ 20 mSv, written character by character.
const Dose: React.FC = () => {
  const frame = useCurrentFrame();
  const { calc, note } = SPECIAL.dose;
  const n = Math.floor(interpolate(frame, [0, 60], [0, calc.length], clamp));
  return (
    <div style={{ ...row, flexDirection: "column", gap: 8 }}>
      <div style={{ fontSize: 96, fontWeight: 800, color: COLORS.mars, fontVariantNumeric: "tabular-nums" }}>
        {calc.slice(0, n)}
        <span style={{ opacity: frame % 30 < 15 && n < calc.length ? 1 : 0 }}>|</span>
      </div>
      <FadeUp delay={70}><div style={{ fontSize: 28, color: COLORS.muted }}>{note}</div></FadeUp>
    </div>
  );
};

const MathEx: React.FC = () => (
  <div style={{ ...row, flexDirection: "column", gap: 26 }}>
    <div style={{ display: "flex", gap: 22 }}>
      {SPECIAL.math.chips.map((c, i) => <Chip key={c} delay={i * 12}>{c}</Chip>)}
    </div>
    <FadeUp delay={50}>
      <div style={{ fontSize: 56, fontWeight: 800, color: COLORS.moon }}>{SPECIAL.math.exemple}</div>
    </FadeUp>
  </div>
);

const CropCard: React.FC<{ c: (typeof SPECIAL.crops)[number]; i: number }> = ({ c, i }) => {
  const p = useIn(i * 14);
  return (
    <div
      style={{
        width: 400, height: 170, borderRadius: 18, background: COLORS.panel, border: `2px solid ${COLORS.ok}`,
        opacity: p, transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px)`,
        display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 6,
      }}
    >
      <div style={{ fontSize: 38, fontWeight: 800 }}>
        {c.nom}{c.src ? <span style={{ fontSize: 26, color: COLORS.muted, fontWeight: 600 }}> ({c.src})</span> : null}
      </div>
      <div style={{ fontSize: 34, color: COLORS.ok, fontWeight: 700 }}>{c.kg} / {c.cycle}</div>
      <div style={{ fontSize: 24, color: COLORS.moon, height: 28 }}>{c.note}</div>
    </div>
  );
};

const Crops: React.FC = () => (
  <div style={row}>{SPECIAL.crops.map((c, i) => <CropCard key={c.nom} c={c} i={i} />)}</div>
);

const Molecule: React.FC<{ coef: string; mol: string; delay: number }> = ({ coef, mol, delay }) => {
  const p = useIn(delay);
  return (
    <span style={{ display: "inline-flex", alignItems: "baseline" }}>
      {coef ? <span style={{ color: COLORS.mars, display: "inline-block", transform: `scale(${p})`, marginRight: 8 }}>{coef}</span> : null}
      <span>{mol}</span>
    </span>
  );
};

const Chem: React.FC = () => {
  const frame = useCurrentFrame();
  const { reactifs, risqueAvant, risqueApres, label } = SPECIAL.chem;
  const risk = interpolate(frame, [80, 130], [risqueAvant, risqueApres], clamp);
  const parts: React.ReactNode[] = [];
  reactifs.forEach(([coef, mol], i) => {
    parts.push(<Molecule key={mol} coef={coef} mol={mol} delay={10 + i * 18} />);
    if (i === 0) parts.push(<span key="+" style={{ color: COLORS.muted }}> + </span>);
    if (i === 1) parts.push(<span key="->" style={{ color: COLORS.muted }}> → </span>);
  });
  return (
    <div style={{ ...row, gap: 90 }}>
      <div style={{ fontSize: 84, fontWeight: 800, display: "flex", gap: 18, alignItems: "baseline" }}>{parts}</div>
      <div style={{ width: 520 }}>
        <div style={{ fontSize: 26, color: COLORS.muted, marginBottom: 10 }}>{label}</div>
        <div style={{ height: 44, background: COLORS.panel, borderRadius: 22, overflow: "hidden", border: `2px solid ${COLORS.panelEdge}` }}>
          <div style={{ width: `${(risk / risqueAvant) * 100}%`, height: "100%", background: risk > 10 ? COLORS.mars : COLORS.ok, borderRadius: 22 }} />
        </div>
        <div style={{ fontSize: 52, fontWeight: 800, marginTop: 8, color: risk > 10 ? COLORS.mars : COLORS.ok }}>{Math.round(risk)} %</div>
      </div>
    </div>
  );
};

const Planet: React.FC<{ x: number; color: string; r: number; label: string }> = ({ x, color, r, label }) => (
  <g>
    <circle cx={x} cy={80} r={r} fill={color} />
    <text x={x} y={80 + r + 34} fill={COLORS.text} fontSize={26} fontWeight={700} textAnchor="middle">{label}</text>
  </g>
);

const Signal: React.FC = () => {
  const frame = useCurrentFrame();
  const s = SPECIAL.signal;
  const earth = 120, moon = 520, mars = 1560;
  const toMoon = interpolate(frame % 40, [0, 20, 40], [earth, moon, earth], clamp);
  const marsP = interpolate(frame, [50, 170], [earth, mars], clamp);
  const marsShow = frame >= 50;
  return (
    <svg width={1720} height={200}>
      <line x1={earth} y1={80} x2={mars} y2={80} stroke={COLORS.panelEdge} strokeWidth={3} strokeDasharray="10 10" />
      <Planet x={earth} color="#3D7BD9" r={36} label={s.terre} />
      <Planet x={moon} color={COLORS.moon} r={20} label={s.lune} />
      <Planet x={mars} color={COLORS.mars} r={28} label={s.mars} />
      <circle cx={toMoon} cy={80} r={9} fill={COLORS.moon} />
      <text x={(earth + moon) / 2} y={44} fill={COLORS.moon} fontSize={28} fontWeight={800} textAnchor="middle">{s.luneDelai}</text>
      {marsShow ? (
        <>
          <circle cx={marsP} cy={80} r={10} fill={COLORS.mars} />
          <text x={(moon + mars) / 2} y={44} fill={COLORS.mars} fontSize={28} fontWeight={800} textAnchor="middle">{s.marsDelai}</text>
        </>
      ) : null}
      <text
        x={(moon + mars) / 2} y={190} fill={COLORS.text} fontSize={28} fontWeight={600} textAnchor="middle"
        opacity={interpolate(frame, [175, 195], [0, 1], clamp)}
      >
        {s.marsNote}
      </text>
    </svg>
  );
};

const Leak: React.FC = () => {
  const frame = useCurrentFrame();
  const max = Math.max(...SPECIAL.leak.map((l) => l.kg));
  return (
    <div style={{ ...row, flexDirection: "column", gap: 14, alignItems: "stretch", padding: "0 200px" }}>
      {SPECIAL.leak.map((l, i) => {
        const w = interpolate(frame, [i * 15, i * 15 + 40], [0, l.kg / max], clamp);
        return (
          <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <div style={{ width: 300, fontSize: 32, fontWeight: 700, textAlign: "right" }}>{l.label}</div>
            <div style={{ flex: 1, height: 40, background: COLORS.panel, borderRadius: 10 }}>
              <div style={{ width: `${w * 100}%`, height: "100%", borderRadius: 10, background: i === 0 ? COLORS.ok : COLORS.mars }} />
            </div>
            <div style={{ width: 300, fontSize: 32, fontWeight: 800, opacity: w > 0 ? 1 : 0 }}>
              {l.kg} <span style={{ fontSize: 24, color: COLORS.muted, fontWeight: 500 }}>{SPECIAL.leakUnit}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const BigStats: React.FC<{ items: { big: string; small: string }[]; color: string }> = ({ items, color }) => (
  <div style={{ ...row, gap: 110 }}>
    {items.map((it, i) => (
      <FadeUp key={it.big} delay={i * 16} style={{ textAlign: "center" }}>
        <div style={{ fontSize: 84, fontWeight: 800, color }}>{it.big}</div>
        <div style={{ fontSize: 28, color: COLORS.muted }}>{it.small}</div>
      </FadeUp>
    ))}
  </div>
);

const Myth: React.FC = () => (
  <div style={{ ...row, flexDirection: "column", gap: 14 }}>
    <FadeUp><div style={{ fontSize: 44, fontWeight: 700 }}>« {SPECIAL.myth[0]}</div></FadeUp>
    <FadeUp delay={40}><div style={{ fontSize: 44, fontWeight: 800, color: COLORS.mars }}>{SPECIAL.myth[1]} »</div></FadeUp>
  </div>
);

const Toggle: React.FC<{ label: string; i: number }> = ({ label, i }) => {
  const frame = useCurrentFrame();
  const on = interpolate(frame, [20 + i * 22, 32 + i * 22], [0, 1], clamp);
  return (
    <FadeUp delay={i * 10} style={{ display: "flex", alignItems: "center", gap: 22 }}>
      <div style={{ width: 110, height: 58, borderRadius: 29, background: on > 0.5 ? COLORS.ok : COLORS.panelEdge, position: "relative" }}>
        <div style={{ position: "absolute", top: 7, left: 7 + on * 52, width: 44, height: 44, borderRadius: 22, background: "#fff" }} />
      </div>
      <div style={{ fontSize: 40, fontWeight: 700 }}>{label}</div>
    </FadeUp>
  );
};

const Access: React.FC = () => (
  <div style={{ ...row, gap: 90 }}>{SPECIAL.access.map((a, i) => <Toggle key={a} label={a} i={i} />)}</div>
);

const Score: React.FC = () => (
  <div style={{ ...row, flexDirection: "column", gap: 10 }}>
    <FadeUp>
      <div style={{ fontSize: 64, fontWeight: 800, color: COLORS.mars, border: `3px solid ${COLORS.mars}`, borderRadius: 16, padding: "10px 40px" }}>
        {SPECIAL.score}
      </div>
    </FadeUp>
    <FadeUp delay={30}><div style={{ fontSize: 28, color: COLORS.muted }}>{SPECIAL.scoreNote}</div></FadeUp>
  </div>
);

export const Special: React.FC<{ kind: SpecialKind }> = ({ kind }) => {
  switch (kind) {
    case "dose": return <Dose />;
    case "math": return <MathEx />;
    case "crops": return <Crops />;
    case "chem": return <Chem />;
    case "signal": return <Signal />;
    case "leak": return <Leak />;
    case "rover": return <BigStats items={SPECIAL.rover} color={COLORS.moon} />;
    case "myth": return <Myth />;
    case "home": return <BigStats items={SPECIAL.home} color={COLORS.mars} />;
    case "access": return <Access />;
    case "score": return <Score />;
  }
};
