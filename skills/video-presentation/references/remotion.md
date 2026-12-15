# Remotion (React → video)

Remotion renders React components frame by frame with headless Chromium and encodes with its bundled FFmpeg. Check its license before commercial use by companies (free for individuals and small teams; larger companies need a company license).

## Setup
```
npx create-video@latest my-video     # pick the "Hello World" or "Blank" template
cd my-video
npx remotion studio                  # live preview with timeline
```

## Composition skeleton
```tsx
// src/Root.tsx
import { Composition } from "remotion";
import { Promo } from "./Promo";
export const RemotionRoot = () => (
  <Composition id="Promo" component={Promo} durationInFrames={30 * 60} fps={30} width={1920} height={1080}
    defaultProps={{ title: "Продукт" }} />
);

// src/Promo.tsx
import { AbsoluteFill, Sequence, Audio, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
export const Promo = ({ title }: { title: string }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 } });           // 0 → 1, no overshoot
  const fade = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "oklch(0.18 0.02 250)", color: "white" }}>
      <Sequence from={0} durationInFrames={90}>
        <h1 style={{ opacity: fade, transform: `translateY(${(1 - enter) * 24}px)`, fontSize: 120 }}>{title}</h1>
      </Sequence>
      <Sequence from={90}><Img src={staticFile("screen.png")} /></Sequence>
      <Audio src={staticFile("voice.mp3")} />
    </AbsoluteFill>
  );
};
```
- Time is frames: seconds × fps. Derive every timing from the storyboard table.
- Put assets in `public/` and load with `staticFile()`.
- Never use CSS transitions or `setTimeout`; every motion must be a function of `useCurrentFrame()`, or frames will flicker.
- Fonts: `@remotion/google-fonts` or `loadFont()`; wait for them with `delayRender()`/`continueRender()` when loading custom resources.
- Transitions between scenes: `@remotion/transitions` (`TransitionSeries` with `fade()`, `slide()`).
- Subtitles from narration: `@remotion/captions`.
- Audio length to frames: `getAudioDurationInSeconds()` from `@remotion/media-utils` in `calculateMetadata`.

## Render
```
npx remotion render Promo out/promo.mp4
npx remotion render Promo out/promo.mp4 --props=props.json      # on Windows pass props as a file, inline JSON loses quotes
npx remotion render Promo out/vertical.mp4 --width=1080 --height=1920
npx remotion still Promo out/thumb.png --frame=45               # thumbnail / poster
```
Useful flags: `--codec h264|h265|vp9|prores|gif`, `--crf`, `--concurrency 50%`, `--image-format png` (transparency, with `--codec prores --prores-profile 4444` or `--pixel-format yuva420p` for vp8/vp9).

## Motion guidance for promos

- Ease with `spring({ damping: 200 })` for calm UI, lower damping (10 to 20) only for playful brands.
- Kinetic type: reveal by words, 3 to 6 frames apart; hold every text long enough to read twice (about 0.3s per word).
- Show the real product UI (screenshots or captured clips from pipeline C) rather than abstract shapes.
- Keep the same palette and type as the deck/site (reuse its CSS variables).
