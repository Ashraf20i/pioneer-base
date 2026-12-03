import React, { createContext, useContext } from "react";
import { Freeze, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { COLORS, Media } from "../data/themes";

// Paths found in public/ by calculateMetadata. Anything else is treated as missing.
export const AvailableContext = createContext<string[]>([]);

export const pickMedia = (list: Media[] | undefined, available: string[]): Media | null =>
  (list ?? []).find((m) => available.includes(m.src)) ?? null;

export const useAvailable = () => useContext(AvailableContext);

const Placeholder: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute", inset: 0, background: "#1C2236", display: "flex",
      alignItems: "center", justifyContent: "center", color: COLORS.muted,
      fontSize: 44, fontWeight: 600, textAlign: "center", padding: 40,
    }}
  >
    {text}
  </div>
);

const fill: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" };

export const MediaView: React.FC<{ media: Media | null; fallbackText: string; filter?: string }> = ({ media, fallbackText, filter }) => {
  if (!media) return <Placeholder text={fallbackText} />;
  const style = { ...fill, filter };
  if (media.kind === "image") return <Img src={staticFile(media.src)} style={style} />;
  const from = media.from ?? 0;
  const video = <OffthreadVideo src={staticFile(media.src)} muted trimBefore={from} style={style} />;
  // Play the chosen passage, then hold its last frame.
  return <ClipHold len={media.len}>{video}</ClipHold>;
};

const ClipHold: React.FC<{ len?: number; children: React.ReactNode }> = ({ len, children }) => {
  const frame = useCurrentFrame();
  if (!len || frame < len) return <>{children}</>;
  return <Freeze frame={len - 1}>{children}</Freeze>;
};
