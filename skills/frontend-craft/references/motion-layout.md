# Motion and layout

## Motion budget

| property | budget |
|---|---|
| scale | under 1.04 |
| translate | 8 to 12px |
| UI response (hover, press, toggle) | 120 to 200ms |
| enter / reveal | 200 to 400ms |
| page-level orchestrated moment | one per page, under 1.2s total |
| easing | `cubic-bezier(.2,.7,.2,1)` for enter, `cubic-bezier(.4,0,1,1)` for exit |

Label every animation by purpose: **enter**, **exit**, **emphasis** or **spatial continuity**. An animation without a purpose gets deleted.

Animate only `transform` and `opacity` (and `filter` sparingly) to protect Core Web Vitals. Never animate layout properties.

Reduced motion per component, not one global kill switch:
```css
.card { transition: transform 160ms cubic-bezier(.2,.7,.2,1), opacity 160ms; }
@media (prefers-reduced-motion: reduce) {
  .card { transition: opacity 160ms; transform: none !important; }
}
```

Scroll-linked effects: prefer CSS `animation-timeline: view()` with a static fallback; avoid scroll-jacking.

Motion for React: use Motion (`motion/react`, formerly Framer Motion) `layout` and `AnimatePresence` for state changes; respect `useReducedMotion()`.

## Grids

```css
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr));
  gap: clamp(1rem, 2vw, 2rem);
  grid-auto-flow: dense; /* fills holes left by spanning items */
}
.feature { grid-column: span 2; }
```

Page frame without media queries:
```css
.page { display: grid; grid-template-columns: 1fr min(72rem, 100% - 2rem) 1fr; }
.page > * { grid-column: 2; }
.page > .bleed { grid-column: 1 / -1; }
```

Use container queries (`container-type: inline-size` + `@container`) for components that live in different widths.

## Type

- Fluid size: `font-size: clamp(1rem, 0.9rem + 0.4vw, 1.125rem);` for body, `clamp(2.5rem, 1.5rem + 5vw, 6rem)` for display.
- Scale ratio 1.2 (dense apps) to 1.333 (editorial). Line-height 1.5 body, 1.05 to 1.15 display.
- `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs.
- Measure 45 to 75ch. Serif body gets slightly more line-height than sans.
- Load at most two families and four weights; subset Cyrillic if the page is Russian.

## Spacing

One 4px-based scale (4, 8, 12, 16, 24, 32, 48, 64, 96, 128). Section rhythm from the scale, not arbitrary values. Specificity trap: type-based classes (`.section`) and role-based classes (`.cta`) both setting padding cancel each other; give each spacing decision one owner.
