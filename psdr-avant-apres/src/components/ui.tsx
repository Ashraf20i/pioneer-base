import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONT } from "../data/themes";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// 0 -> 1 spring starting at `delay` frames.
export const useIn = (delay: number, damping = 18) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping } });
};

export const Background: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  // A few fixed, slowly drifting stars. Deterministic: no Math.random().
  const stars = Array.from({ length: 70 }, (_, i) => {
    const x = (i * 271) % 1920;
    const y = (i * 157 + 40) % 1080;
    const r = 1 + (i % 3) * 0.6;
    const tw = 0.35 + 0.25 * Math.sin(frame / 40 + i);
    return <circle key={i} cx={(x + frame * 0.08 * ((i % 4) + 1)) % 1920} cy={y} r={r} fill="#fff" opacity={tw} />;
  });
  return (
    <div style={{ position: "absolute", inset: 0, background: COLORS.bg, fontFamily: FONT, color: COLORS.text, overflow: "hidden" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>{stars}</svg>
      <div
        style={{
          position: "absolute", inset: 0,
          background: `radial-gradient(ellipse at 85% 110%, ${COLORS.mars}22, transparent 55%), radial-gradient(ellipse at 10% -10%, ${COLORS.moon}1A, transparent 50%)`,
        }}
      />
      <div style={{ position: "absolute", inset: 0 }}>{children}</div>
    </div>
  );
};

export const FadeUp: React.FC<{ delay?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ delay = 0, children, style }) => {
  const p = useIn(delay);
  return <div style={{ opacity: p, transform: `translateY(${interpolate(p, [0, 1], [24, 0])}px)`, ...style }}>{children}</div>;
};

export const Chip: React.FC<{ children: React.ReactNode; color?: string; delay?: number }> = ({ children, color = COLORS.mars, delay = 0 }) => {
  const p = useIn(delay);
  return (
    <div
      style={{
        opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.85, 1])})`,
        border: `2px solid ${color}`, color: COLORS.text, background: `${color}1F`,
        borderRadius: 999, padding: "10px 24px", fontSize: 28, fontWeight: 600, whiteSpace: "nowrap",
      }}
    >
      {children}
    </div>
  );
};
