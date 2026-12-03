# Pioneer Base 3D: video "Avant → Après"

Remotion project (1920×1080, 30 fps, about 152 s) comparing the 3D game as published on 15 Nov 2026
with the `gagner-3d` branch. The rendered video is in `../demo/avant-apres.mp4`.

## Setup

```bash
npm install
# copy the media from the repo (not stored twice in Git)
mkdir -p public/captures public/avant public/apres
cp ../unity-pioneer-base/Shots/*.png public/captures/      # screenshots made by the game's -pbshots run
cp ../demo/PioneerBase_demo.mp4 public/avant/demo-15nov.mp4
```

## Use

- Preview: `npx remotion studio`
- Check types: `npx tsc --noEmit`
- Render: `npx remotion render AvantApres out/avant-apres.mp4 --codec=h264`

## Structure

- `src/data/themes.ts`: every text, number, timing and media path.
- `src/components/ComparisonScene.tsx`: split screen AVANT / APRÈS.
- `src/components/Specials.tsx`: the animation under each comparison.
- `src/scenes/`: intro, message, recap, unchanged, outro, and the 11 comparison scenes.

Optional clips: `public/avant/NN-theme.mp4` and `public/apres/NN-theme.mp4` (for example
`public/apres/02-maths.mp4`) are used first when present. Optional music: `public/music.mp3` (volume 0.3).
A missing file never breaks the render: a grey panel shows the text instead.
