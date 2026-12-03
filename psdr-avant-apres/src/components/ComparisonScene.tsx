import React from "react";
import { interpolate, Sequence, useCurrentFrame } from "remotion";
import { COLORS, LABELS, Media, SCENE_T, SpecialKind } from "../data/themes";
import { MediaView, pickMedia, useAvailable } from "./MediaBox";
import { Special } from "./Specials";
import { Background, clamp, useIn } from "./ui";

export type ComparisonProps = {
  num: string;
  titre: string;
  avantTexte: string;
  apresTexte: string;
  avantClip?: Media[];
  apresClip?: Media[];
  apresSwitch?: Media[];
  faitNasa?: string;
  animationSpeciale?: SpecialKind;
};

const W = 820;
const H = 461;
const TOP = 170;

const Side: React.FC<{
  x: number; label: string; color: string; text: string; media: Media | null; next?: Media | null;
  fallback: string; enter: number; fromRight?: boolean; avant?: boolean;
}> = ({ x, label, color, text, media, next, fallback, enter, fromRight, avant }) => {
  const frame = useCurrentFrame();
  const p = useIn(enter);
  const dx = fromRight ? interpolate(p, [0, 1], [260, 0]) : 0;
  const swap = next ? interpolate(frame, [SCENE_T.switchAt, SCENE_T.switchAt + 15], [0, 1], clamp) : 0;
  const filter = avant ? "saturate(0.35) brightness(0.85)" : undefined;
  return (
    <div style={{ position: "absolute", left: x, top: TOP, width: W, opacity: p, transform: `translateX(${dx}px)` }}>
      <div
        style={{
          position: "relative", width: W, height: H, borderRadius: 18, overflow: "hidden",
          border: `3px solid ${avant ? COLORS.panelEdge : color}`, background: COLORS.panel,
          boxShadow: avant ? "none" : `0 0 40px ${color}33`,
        }}
      >
        <MediaView media={media} fallbackText={fallback} filter={filter} />
        {next ? (
          <div style={{ position: "absolute", inset: 0, opacity: swap }}>
            <MediaView media={next} fallbackText={fallback} filter={filter} />
          </div>
        ) : null}
        <div
          style={{
            position: "absolute", left: 16, top: 16, padding: "6px 16px", borderRadius: 8,
            background: avant ? "#2A3048E6" : color, color: avant ? COLORS.avant : "#160A04",
            fontSize: 22, fontWeight: 800, letterSpacing: 1.5,
          }}
        >
          {label}
        </div>
      </div>
      <div style={{ marginTop: 18, fontSize: 32, lineHeight: 1.25, fontWeight: avant ? 500 : 700, color: avant ? COLORS.avant : COLORS.text }}>
        {text}
      </div>
    </div>
  );
};

export const ComparisonScene: React.FC<ComparisonProps> = (p) => {
  const available = useAvailable();
  const avant = pickMedia(p.avantClip, available);
  const apres = pickMedia(p.apresClip, available);
  const next = pickMedia(p.apresSwitch, available);
  const titleIn = useIn(0);
  const fact = useIn(SCENE_T.factIn);

  return (
    <Background>
      <div style={{ position: "absolute", left: 100, top: 52, display: "flex", alignItems: "baseline", gap: 24, opacity: titleIn }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: COLORS.mars }}>{p.num}</div>
        <div style={{ fontSize: 64, fontWeight: 800 }}>{p.titre}</div>
      </div>

      <Side x={100} label={LABELS.avant} color={COLORS.avant} text={p.avantTexte} media={avant} fallback={p.avantTexte} enter={SCENE_T.avantIn} avant />
      <Side x={1000} label={LABELS.apres} color={COLORS.mars} text={p.apresTexte} media={apres} next={next} fallback={p.apresTexte} enter={SCENE_T.apresIn} fromRight />

      {p.animationSpeciale ? (
        <Sequence from={SCENE_T.specialIn} layout="none">
          <div style={{ position: "absolute", left: 100, right: 100, top: 760, height: 200 }}>
            <Special kind={p.animationSpeciale} />
          </div>
        </Sequence>
      ) : null}

      {p.faitNasa ? (
        <div
          style={{
            position: "absolute", left: 100, right: 100, bottom: 34, opacity: fact,
            display: "flex", alignItems: "center", gap: 18, fontSize: 28, color: COLORS.text,
          }}
        >
          <span style={{ background: COLORS.moon, color: COLORS.bg, fontWeight: 800, borderRadius: 6, padding: "4px 12px", fontSize: 22 }}>
            {LABELS.fait}
          </span>
          <span>{p.faitNasa}</span>
        </div>
      ) : null}
    </Background>
  );
};
