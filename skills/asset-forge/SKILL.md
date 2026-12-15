---
name: asset-forge
description: Create and source visual and audio assets - SVG icons and illustrations, logos marks, favicon and app-icon sets, Open Graph and social images, banners, generative backgrounds, sprite sheets, game UI juice (screen shake, hit-stop, squash) and free CC0 sounds, music and textures from the OpenGameArt-CC0 dataset (15.7k items). Use when the user asks for an icon, logo, favicon, OG image, banner, обложку, иконки, ассеты, спрайты, звуки, текстуры, фон, иллюстрацию, game assets or UI juice.
when_to_use: Full pages and UI belong to frontend-craft; slides to pitch-deck; videos to video-presentation.
allowed-tools: Bash(python *cc0_search.py*) Bash(node *color.mjs*)
---

# Asset forge

Recipes: `${CLAUDE_SKILL_DIR}/references/recipes.md`. Game feel: `${CLAUDE_SKILL_DIR}/references/game-juice.md`.

## Decide the route

| asset | route |
|---|---|
| Icons, marks, simple illustrations, patterns, diagrams | Hand-written **SVG** (crisp, tiny, themeable with `currentColor`) |
| OG/social images, banners, posters, thumbnails | **HTML/CSS layout → PNG** with a headless browser screenshot |
| Generative backgrounds, textures | **Canvas + seeded randomness**, exported to PNG/WebP |
| Sounds, music, textures, sprites for games and demos | **CC0 search**: `python "${CLAUDE_PLUGIN_ROOT}/scripts/cc0_search.py" "<english keywords>" --type sound_effect` |
| Photoreal images, complex illustrations, AI video clips | A connected image/video generation MCP server if the session has one (check the tool list; never assume); otherwise say it needs one |

## Rules

- Derive colors from the project's tokens; if there are none, make a scale with `node "${CLAUDE_PLUGIN_ROOT}/scripts/color.mjs" scale <hue>` and check text on images with `color.mjs check`.
- SVG: `viewBox` always, no fixed width/height on reusable icons, `fill="currentColor"` or CSS variables, 24×24 grid with 2px strokes and round caps for UI icons, one visual language across the set, `<title>` for meaningful icons, `aria-hidden="true"` for decorative ones. Optimize by hand (no editor metadata, round coordinates to 1 to 2 decimals).
- Raster export: render at 2× and downscale for crisp text; PNG for flat graphics, WebP/AVIF for photos and gradients; keep OG images under 1 MB.
- Licensing: report the license of every sourced asset. OpenGameArt-CC0 items need no attribution, but list title, author and page URL in a `CREDITS.md` anyway. Ask before downloading files, and put them in an `assets/` folder of the user's project.
- Never recreate a real brand's logo or a copyrighted character; make original marks.

## Deliver

List every file with its size and dimensions, show previews where the environment can display images, and give the HTML snippet to wire it in (favicon `<link>` tags, `og:` meta tags, `<img>` with width/height).
