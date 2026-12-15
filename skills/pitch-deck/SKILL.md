---
name: pitch-deck
description: Create presentations, pitch decks, investor decks, hackathon pitches, keynote talks and product demos as a polished single-file HTML deck (keyboard navigation, speaker notes, print-to-PDF) or PowerPoint. Runs a story-first process (audience interview, narrative arc, per-slide variants, blind review by a fresh critic agent). Use when the user asks for a presentation, slides, deck, pitch, "презентация", "слайды", "питч", "питч-дек", "выступление", "доклад", "Demo Day".
when_to_use: For a narrated or animated VIDEO of a deck use video-presentation (it can start from this deck). For a .pptx the user already has, prefer the pptx skill if installed.
argument-hint: "[тема или путь к материалам]"
---

# Pitch deck

A deck is a story with one destination: the single sentence the audience should repeat afterwards. Slides support the speaker; they are not the script.

Template: `${CLAUDE_SKILL_DIR}/assets/deck.html` (16:9, 1920×1080 canvas scaled to any screen, ← → navigation, `#n` deep links, `<aside class="notes">` speaker notes, print = one slide per PDF page, `?capture` mode for video export).
Narrative patterns: `${CLAUDE_SKILL_DIR}/references/narrative.md`.

## Step 1: Interview (before any slide)

Ask 5 to 8 questions in one message, skipping what the user already told you:
1. Audience and what they decide after the talk (invest, approve, vote, buy, hire).
2. Format and hard limits: minutes, live or recorded, projector or laptop screen, language.
3. The one sentence they must remember.
4. Proof you have: numbers, traction, demo, quotes, screenshots, logo/brand colors.
5. The ask (money, pilot, vote, next meeting) and the deadline.
6. Tone: formal, bold, playful, technical.
7. Output: HTML (default), PDF, PPTX, or video later.

If the user says "just make it", state your assumptions in two lines and proceed.

## Step 2: Story spine

Pick the arc from `references/narrative.md` that matches the audience (investor, hackathon, product launch, internal decision, talk). Write the spine as a numbered list: one line per slide, each line a full-sentence assertion ("Teams lose 6 hours a week to manual reporting"), not a topic ("Problem"). Check timing: about 1 slide per 30 to 60 seconds; a 3-minute hackathon pitch is 6 to 8 slides.

## Step 3: Variants for the slides that carry the talk

For the title, problem, solution and ask slides, draft 5 or more headline variants each, pick the strongest with a one-line reason, show the user the shortlist only if they want control.

## Step 4: Design and build

- Copy the template next to the user's files and keep its engine (script, print CSS, notes).
- Derive the palette from the subject or brand: `node "${CLAUDE_PLUGIN_ROOT}/scripts/color.mjs" scale <hue> <chroma>`; check ink/bg and accent-ink/accent pairs with `color.mjs check ... large` (slides are read from distance: aim for |Lc| 75 on body text).
- Slide rules: one idea per slide; the headline IS the assertion; at most 3 bullets of at most 8 words, or better, one visual (big number, chart, screenshot, diagram, quote); minimum body size 28px on the 1920 canvas; numbers get units and a comparison ("3× faster than Excel", not "3×").
- Charts: build in inline SVG with direct labels instead of legends; highlight the one bar or line that matters.
- Put the spoken narrative in `<aside class="notes">` on every slide, written to be heard (short sentences, numbers rounded). These notes become the voice-over in video-presentation.
- Avoid template tells (see frontend-craft's anti-slop list): no all-caps eyebrows on every slide, no 01/02/03 unless it is a sequence, no gradient wash on every background.

## Step 5: Blind review and quality gate

Screenshot every slide (open the deck with the browser tools, or `python "${CLAUDE_PLUGIN_ROOT}/scripts/deck_to_video.py" deck.html --frames-only --no-tts` to get PNGs) and hand the PNGs plus the one-sentence goal to the `design-critic` agent. It has no history of the discussion, so it judges clarity like a first-time audience member. Fix the top issues, repeat. If three rounds in a row produce no meaningful change, stop polishing and propose what to cut to make the deck denser.

## Step 6: Deliver

- HTML: the deck file, opened for the user if a browser is available.
- PDF: browser Print → Save as PDF (template sets 1920×1080 pages), or headless: `chrome --headless=new --print-to-pdf=deck.pdf --no-pdf-header-footer file:///.../deck.html`.
- PPTX: if the user needs PowerPoint, build the same spine and tokens with the pptx skill (anthropic-skills:pptx) when available; otherwise python-pptx.
- Offer the video version (video-presentation) when the talk is recorded or submitted online.
