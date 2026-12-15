---
name: frontend-craft
description: Build distinctive, production-grade web and app UI (landing pages, dashboards, app screens, portfolios, design systems) with an engineered color system (OKLCH scales, WCAG + APCA contrast checked by a script), motion budgets, responsive grids and an anti-template process. Use when the user asks to design, build, restyle or polish a website, landing, frontend, UI, page, component, theme or design tokens, or says "красивый сайт", "дизайн фронтенда", "сделай красиво", "лендинг", "UI", "тема", "палитра", "dark mode".
when_to_use: Not for slide decks (use pitch-deck), videos (use video-presentation) or standalone icons, OG images and game sprites (use asset-forge).
allowed-tools: Bash(node *color.mjs*)
---

# Frontend craft

Design like a studio lead whose clients rejected anything templated. Every choice (palette, type, layout, motion) must be explainable from the brief's subject, audience and job. Real content beats lorem ipsum.

Color toolkit (no dependencies), run it, don't eyeball contrast:
- `node "${CLAUDE_PLUGIN_ROOT}/scripts/color.mjs" scale <hue> [chroma] [name]` makes an OKLCH 50 to 950 scale as CSS variables, gamut-safe, no hue drift
- `node "${CLAUDE_PLUGIN_ROOT}/scripts/color.mjs" check <fg> <bg> [normal|large|ui]` prints WCAG ratio and APCA Lc, exit 1 on fail
- `node "${CLAUDE_PLUGIN_ROOT}/scripts/color.mjs" convert <#hex|oklch()>`

## Process

1. **Ground the brief.** Name the subject, audience, primary job of the page and the one thing a visitor must remember. If the brief is thin, propose these and continue; ask only when a wrong guess would waste the build.
2. **Token plan before code.** Write a compact plan:
   - Color: 4 to 6 named roles (bg, surface, ink, muted, accent, accent-ink) as OKLCH, derived from a hue that comes from the subject's world. Generate the scale with the script.
   - Type: one or two families with distinct roles, a modular scale (1.2 to 1.333 ratio), body line length under 80ch.
   - Layout: one-sentence concept plus an ASCII wireframe of the hero and one section. State alignment.
   - Motion: the single orchestrated moment (if any) and what user actions animate.
3. **Slop check the plan.** Compare against `references/anti-slop.md`. Any default that wasn't chosen for this brief gets revised; say what changed and why.
4. **Build.** Semantic HTML, CSS custom properties for every token, `references/color-oklch.md` for theming and dark mode, `references/motion-layout.md` for grids and motion. Components from libraries in `references/component-sources.md` only when the project already uses that stack or the user asks.
5. **Verify.** Run `check` on every text/background pair you defined (ink on bg, muted on bg, accent-ink on accent, both themes). Fix by moving L, never by bumping C. Screenshot the result (browser tools if available) at 390px and 1440px, critique, remove one decorative element that doesn't earn its place.
6. **Hand off.** List the tokens, the contrast table and what was deliberately left plain.

## Quality floor (never announce it, always ship it)

- Responsive to 360px; no horizontal scroll; touch targets at least 44px.
- Visible `:focus-visible` ring with at least 3:1 contrast; full keyboard path.
- `prefers-reduced-motion` handled per component (crossfade instead of movement).
- Status never conveyed by color alone (icon or text alongside).
- Images have `alt`, explicit `width`/`height` to prevent layout shift; fonts use `font-display: swap`.
- Text pairs pass `check` (normal text: WCAG 4.5:1 and |Lc| 60, body copy aims for |Lc| 75).

## When the user wants a specific look

The brief's own words always win, including requests for looks listed as defaults in anti-slop.md. The checklist applies only to axes the brief leaves free.

## Hard cases

- Existing design system in the repo: read its tokens first and extend them; do not introduce a parallel palette.
- Brand colors that fail contrast: keep the brand hue, shift L of the text-bearing variant, keep the original for large decorative fills only.
- Dark theme: never invert. Follow the dark-mode rules in `references/color-oklch.md` and check the dark pairs separately.
