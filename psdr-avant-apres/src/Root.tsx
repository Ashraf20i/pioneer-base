import React from "react";
import { CalculateMetadataFunction, Composition, staticFile } from "remotion";
import { AvantApres, AvantApresProps } from "./AvantApres";
import { allMediaPaths, FPS, totalFrames } from "./data/themes";

// Find which media files exist in public/, so a missing clip shows a grey panel instead of failing the render.
const exists = async (path: string): Promise<boolean> => {
  try {
    const res = await fetch(staticFile(path), { method: "HEAD" });
    return res.ok;
  } catch {
    return false;
  }
};

const calculateMetadata: CalculateMetadataFunction<AvantApresProps> = async ({ props }) => {
  const paths = allMediaPaths();
  const found = await Promise.all(paths.map(exists));
  return {
    durationInFrames: totalFrames(),
    props: { ...props, available: paths.filter((_, i) => found[i]) },
  };
};

export const RemotionRoot: React.FC = () => (
  <Composition
    id="AvantApres"
    component={AvantApres}
    durationInFrames={totalFrames()}
    fps={FPS}
    width={1920}
    height={1080}
    defaultProps={{ available: [] }}
    calculateMetadata={calculateMetadata}
  />
);
