# OKLCH color system

Why OKLCH over HSL: HSL lightness lies (hsl(60 100% 50%) yellow looks near-white, hsl(240 100% 50%) blue near-black) and changing HSL lightness drifts hue (a blue scale can slide about 18° toward violet). In `oklch(L C H)` lightness is perceptually even across hues, so equal L means equal visual weight.

## Axes

- **L** 0 to 1, perceptual lightness.
- **C** chroma: 0 to 0.10 neutrals and tints; 0.10 to 0.20 safe mid range; 0.20 to 0.32 vivid but inside sRGB for many hues; 0.32 to 0.40 Display P3 only (browsers clamp on sRGB screens). Keep text colors at C ≤ 0.05 on light backgrounds.
- **H** hue angle: about 25 red, 70 orange, 100 yellow, 145 green, 250 blue, 300 violet. Hue drift above 10° across a scale is visible; the script keeps H fixed.

## Lightness ladder (shared by every hue)

| step | L | typical role |
|---|---|---|
| 50 | 0.97 | page tint |
| 100 | 0.93 | surface |
| 200 | 0.87 | border, subtle fill |
| 300 | 0.79 | disabled |
| 400 | 0.71 | icons on dark |
| 500 | 0.62 | brand fill |
| 600 | 0.54 | hover on brand |
| 700 | 0.46 | text on light |
| 800 | 0.38 | strong text |
| 900 | 0.30 | accent text |
| 950 | 0.22 | dark surface |

Because L is shared, a 500 green and a 500 red have the same visual weight; status colors stay balanced.

## Theme guards

- Light bg L ≥ 0.94 → text L ≤ 0.30, C ≤ 0.05.
- Dark bg L ≤ 0.15 → text L ≥ 0.85.
- Avoid backgrounds with L 0.55 to 0.65 behind small text: neither black nor white passes reliably.
- Adjust contrast with L only. Raising C does not add contrast and causes glow on OLED.

## Dark mode without inversion

- Accent: about +0.15 L and lower C than the light-theme accent.
- Neutrals tinted toward the brand hue (C 0.005 to 0.01), never pure grey.
- Surfaces get lighter as they rise (elevation = +0.03 to +0.05 L), not shadows.
- Wire it with `color-scheme: light dark;` and `light-dark()`, plus a `.theme-dark` / `.theme-light` class override for a user toggle:

```css
:root { color-scheme: light dark; }
:root { --bg: light-dark(oklch(0.985 0.004 250), oklch(0.16 0.01 250)); }
.theme-dark { color-scheme: dark; }
.theme-light { color-scheme: light; }
```

## Native color math

```css
--accent-hover: oklch(from var(--accent) calc(l - 0.06) c h);
--accent-soft: color-mix(in oklch, var(--accent) 14%, var(--bg));
--scrim: oklch(from var(--ink) l c h / 0.6);
```
Mix in oklch, never srgb: complementary sRGB mixes go muddy grey in the middle.

`contrast-color(var(--tag-bg))` returns black or white automatically (Baseline 2026: Chrome 147, Firefox 146, Safari 26). Good for user-picked tag and avatar colors; still verify mid-L backgrounds.

## Contrast standards

| use | WCAG 2.x AA | AAA | APCA |Lc| min | APCA preferred |
|---|---|---|---|---|
| body / normal text (<24px, <18.66px bold) | 4.5:1 | 7:1 | 60 | 75 |
| large text | 3:1 | 4.5:1 | 45 | 60 |
| UI parts, focus rings, icons | 3:1 | n/a | 30 | 45 |

WCAG 2.x is the legal baseline; APCA is more accurate on dark themes and thin weights. `color.mjs check` requires both. APCA sign: positive for dark text on light background, negative for light on dark (official 0.0.98G formula); thresholds compare |Lc|.

## Color-vision safety

Pair every status color with an icon or label; keep all status colors on one L step so none dominates; test dark theme separately from light.
