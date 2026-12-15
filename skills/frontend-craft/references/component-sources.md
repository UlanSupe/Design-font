# Component and motion sources

Use these as starting points when the project's stack matches (React + Tailwind for most). Copy code into the project and restyle it with the project's tokens; never ship a component's demo styling unchanged, and never fetch these sites at runtime from a skill.

| source | what it is | reach for it when |
|---|---|---|
| shadcn/ui (ui.shadcn.com) | Copy-in Radix-based primitives, Tailwind | Forms, dialogs, menus, tables in React apps: accessible behavior for free |
| Motion (motion.dev, `motion/react`) | Animation library, formerly Framer Motion | Layout animations, presence, gestures, springs |
| 21st.dev | Community registry of React/Tailwind components, installable via shadcn CLI | Finding a specific pattern (pricing, hero, testimonial) to adapt |
| Magic UI (magicui.design) | Animated marketing components | Promo pages and video scenes that need a signature effect |
| Aceternity UI (ui.aceternity.com) | Showy animated components | One hero moment; too many reads as template |
| ReUI, Shadcnblocks | Prebuilt blocks on shadcn | Rapid page scaffolds to restyle |

Install pattern for registry components: `npx shadcn@latest add <registry-url-or-name>`. Check the license on each item before shipping commercial work.

## Not covered here

GLSL shaders, WebGL scenes (three.js, react-three-fiber) and GSAP timelines are not documented in this plugin. When needed, read the library's official docs (or a docs MCP server such as Context7 if connected) before writing code, and keep effects behind `prefers-reduced-motion` and a static fallback.

## Generative backgrounds (no library)

Seeded randomness keeps a generated background reproducible: same seed, same art.
```js
function mulberry32(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rand = mulberry32(20261213);
```
Patterns: particle systems, value/Perlin noise fields, flow fields (particles follow a noise-angle grid). Render to `<canvas>` once, export with `canvas.toDataURL()` if it should become a static asset.
