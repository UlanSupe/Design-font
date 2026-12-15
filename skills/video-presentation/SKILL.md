---
name: video-presentation
description: Produce video presentations, narrated slide videos, hackathon demo videos, product promos, explainer and launch videos with voice-over, subtitles and music. Routes between three pipelines (HTML deck to MP4 with TTS narration; Remotion for motion-designed promos; recorded browser demo with Playwright) and finishes with FFmpeg. Use when the user asks for a video, видео-презентацию, ролик, промо-видео, демо-видео для хакатона, озвучку слайдов, explainer, trailer or "сделай видео".
when_to_use: For slides without video use pitch-deck. For a short looping GIF or social sticker use asset-forge.
argument-hint: "[deck.html | идея ролика]"
---

# Video presentation

Default voice: `${user_config.tts_voice}` (edge-tts name; list with `edge-tts --list-voices`).

## Step 1: Brief and storyboard

Confirm length, platform and aspect (16:9 YouTube/Devpost, 9:16 Reels/Shorts/TikTok, 1:1 feed), language, whether a voice-over is wanted, and what must be shown. Then write a storyboard table and get a quick OK before rendering anything heavy:

| time | visual | narration (to be heard) | on-screen text | sound |
|---|---|---|---|---|

Narration pace: about 130 to 150 words a minute in English, 110 to 130 in Russian. A 2-minute hackathon video is about 250 Russian words.

Hackathon demo video (2 to 3 minutes): hook with the problem (0:00 to 0:15), the product in one sentence (to 0:25), demo of the main happy path (to 1:45), how it works in one diagram (to 2:15), impact and what's next (to 2:40), name, team, link (to the end). Show the product within the first 30 seconds.

## Step 2: Pick the pipeline

| need | pipeline | reference |
|---|---|---|
| Slides with narration, fastest | **A. Deck → MP4** with `scripts/deck_to_video.py` | `references/ffmpeg.md` |
| Motion design, kinetic type, animated UI, product promo | **B. Remotion** (React → MP4) | `references/remotion.md` |
| Real product walkthrough | **C. Browser capture** with Playwright recordVideo | `references/capture.md` |

Pipelines combine: a Remotion intro + captured demo + deck outro, joined with FFmpeg.

### A. Deck → MP4

1. Build or reuse a deck from pitch-deck; every slide's `<aside class="notes">` is its narration.
2. `python "${CLAUDE_PLUGIN_ROOT}/scripts/deck_to_video.py" deck.html --voice ${user_config.tts_voice}`
   - slide length follows the narration (+0.6s pause); silent slides last `--seconds`
   - an existing `deck_video/slide_NN.mp3` is reused, so you can drop in a human or ElevenLabs recording
   - `--frames-only` stops before FFmpeg; `--no-tts` makes a silent cut
3. Add subtitles, music and transitions with the recipes in `references/ffmpeg.md`.

### B. Remotion

Scaffold, write compositions from the storyboard, preview in the Studio, render. See `references/remotion.md` for the setup, the timing API and Windows notes.

### C. Browser capture

Script the demo as a Playwright test so it is repeatable, record at 1920×1080, then trim and narrate. See `references/capture.md`.

## Step 3: Voice, music, sound

- TTS: edge-tts (free, many Russian/English voices), or a connected voice MCP (ElevenLabs) if the user has one; human recording always wins for pitches.
- Music: CC0 tracks via `python "${CLAUDE_PLUGIN_ROOT}/scripts/cc0_search.py" "<mood>" --type music`; duck it under the voice (recipe in ffmpeg.md). UI sounds: `--type sound_effect`.
- Loudness target: -14 LUFS integrated for web platforms.

## Step 4: Finish and check

- Burn or attach subtitles (most social video plays muted).
- Export H.264 + AAC, `yuv420p`, `+faststart`; under the platform's size limit (Devpost: YouTube/Vimeo link; check the hackathon's rules).
- Watch the result yourself where possible: extract frames at key timestamps (`ffmpeg -ss 00:00:05 -i out.mp4 -frames:v 1 f5.png`) and look at them; check audio sync at the start and end.
- Report: file path, duration, resolution, what's in each section, and anything left for the user (e.g., record their own voice).

## Requirements

FFmpeg on PATH (`winget install Gyan.FFmpeg`, `brew install ffmpeg`), Chrome or Edge, Python 3.10+, optional `pip install edge-tts`, Node 18+ for Remotion/Playwright. Check what is installed before choosing a pipeline, and ask before installing anything.
