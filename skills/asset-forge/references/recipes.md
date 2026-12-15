# Asset recipes

## HTML → PNG (OG images, banners, thumbnails)

Make a self-contained `og.html` with a fixed-size body, then screenshot it:
```
"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --window-size=1200,630 --screenshot="og.png" "file:///C:/path/og.html"
```
(Chrome: `chrome --headless=new ...`; macOS: `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new ...`.) For 2× sharpness use `--force-device-scale-factor=2` with the same window size, then downscale if the platform needs exact pixels.

| target | size |
|---|---|
| Open Graph / Facebook / LinkedIn / Telegram preview | 1200×630 |
| X (Twitter) summary_large_image | 1200×628 |
| YouTube thumbnail | 1280×720 |
| Instagram post / story | 1080×1350 / 1080×1920 |
| Devpost / hackathon cover | 1920×1080 (check rules) |

OG layout rules: title of at most 8 words at 64 to 80px, keep 64px safe margins (platforms crop), logo small, high contrast, no tiny text.

Meta tags:
```html
<meta property="og:title" content="...">
<meta property="og:description" content="...">
<meta property="og:image" content="https://site/og.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
```

## Favicon and app icon set

From one square SVG mark (`icon.svg`, viewBox 0 0 512 512, works at 16px: bold shape, no thin lines):
- `favicon.svg` (can include a dark-mode variant via `<style>@media (prefers-color-scheme: dark){...}</style>`)
- `favicon.ico` 32×32 (legacy) and `apple-touch-icon.png` 180×180 (opaque background, 20px padding)
- `icon-192.png`, `icon-512.png`, plus `icon-maskable-512.png` with the mark inside the central 80% safe zone
Render PNGs by screenshotting an HTML page that shows the SVG at the target size. Make the .ico with `ffmpeg -i icon-32.png favicon.ico` or Python Pillow if available.
```html
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
```

## SVG icon set

- Grid 24×24, live area 20×20, stroke 2, `stroke-linecap="round" stroke-linejoin="round"`, `fill="none" stroke="currentColor"`.
- Consistent corner radius and optical size: circles slightly larger than squares to look equal.
- Export a sprite: `<svg><symbol id="i-search" viewBox="0 0 24 24">…</symbol></svg>` and use `<svg><use href="#i-search"/></svg>`.
- Open-source sets to match or extend instead of drawing from zero: Lucide (ISC), Tabler (MIT), Phosphor (MIT), Heroicons (MIT).

## Logo marks (original only)

Start from the product's idea (a verb or object from its world), sketch 6 to 10 directions as simple SVG, reduce to 2 to 3, test at 16px and in one color, pair with a wordmark set in a chosen typeface (convert text to paths only for the final file).

## Generative backgrounds

Seeded PRNG (mulberry32 in frontend-craft's component-sources.md) + canvas. Patterns: noise gradients, flow fields, dot grids with jitter, contour lines (marching squares over noise), grain overlay (random alpha noise at 3 to 6% opacity). Export: `canvas.toBlob(b => ..., "image/webp", 0.9)`; record the seed in the filename (`bg-seed-20261213.webp`).

## Sprite sheets

Same-size frames in a grid, power-of-two sheet size where engines need it, 1 to 2px padding to avoid bleeding, a JSON atlas `{ "frames": { "run_0": { "x":0,"y":0,"w":64,"h":64 } } }`. Pixel art: scale by integers with `image-rendering: pixelated`.

## CC0 sourcing

```
python cc0_search.py "button click" --type sound_effect --limit 5
python cc0_search.py "ambient calm" --type music
python cc0_search.py "stone wall" --type texture --json
```
Types: sound_effect, music, 2d_art, 3d_art, texture, concept_art, document. Keywords work best in English. Results come with direct file URLs; download only after the user agrees, then convert audio to web formats: `ffmpeg -i in.wav -c:a libopus -b:a 96k out.ogg` / `-c:a libmp3lame -q:a 4 out.mp3`.
