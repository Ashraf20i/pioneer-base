import React from "react";
import { Audio, interpolate, staticFile, useVideoConfig } from "remotion";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { AvailableContext } from "./components/MediaBox";
import { DUR, FPS, MUSIC, THEMES, TRANSITION } from "./data/themes";
import { ThemeScene } from "./scenes/ThemeScene";
import { Intro, Message, Outro, Recap, Unchanged } from "./scenes/TitleScenes";

export type AvantApresProps = { available: string[] };

export const AvantApres: React.FC<AvantApresProps> = ({ available }) => {
  const { durationInFrames } = useVideoConfig();
  const timing = linearTiming({ durationInFrames: TRANSITION });

  const scenes: { key: string; dur: number; node: React.ReactNode }[] = [
    { key: "intro", dur: DUR.intro, node: <Intro /> },
    { key: "message", dur: DUR.message, node: <Message /> },
    ...THEMES.map((t) => ({ key: t.id, dur: DUR.scene, node: <ThemeScene theme={t} /> })),
    { key: "recap", dur: DUR.recap, node: <Recap /> },
    { key: "unchanged", dur: DUR.unchanged, node: <Unchanged /> },
    { key: "outro", dur: DUR.outro, node: <Outro /> },
  ];

  return (
    <AvailableContext.Provider value={available}>
      <TransitionSeries>
        {scenes.flatMap((s, i) => {
          const out = [
            <TransitionSeries.Sequence key={s.key} durationInFrames={s.dur}>{s.node}</TransitionSeries.Sequence>,
          ];
          if (i < scenes.length - 1) {
            // Comparison scenes slide in from the right; title scenes fade.
            const isTheme = i + 1 >= 2 && i + 1 < 2 + THEMES.length;
            out.push(
              <TransitionSeries.Transition
                key={`${s.key}-t`}
                timing={timing}
                presentation={isTheme ? slide({ direction: "from-right" }) : fade()}
              />,
            );
          }
          return out;
        })}
      </TransitionSeries>
      {available.includes(MUSIC) ? (
        <Audio
          src={staticFile(MUSIC)}
          volume={(f) =>
            0.3 * Math.min(interpolate(f, [0, FPS], [0, 1], { extrapolateRight: "clamp" }),
              interpolate(f, [durationInFrames - FPS, durationInFrames], [1, 0], { extrapolateLeft: "clamp" }))
          }
        />
      ) : null}
    </AvailableContext.Provider>
  );
};
