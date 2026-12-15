#!/usr/bin/env python3
"""HTML deck -> narrated MP4. No pip deps beyond optional edge-tts; needs Chrome/Edge + ffmpeg.

usage: python deck_to_video.py deck.html [--out video.mp4] [--voice ru-RU-SvetlanaNeural]
                               [--no-tts] [--seconds 4] [--pad 0.6] [--frames-only]

Works with the pitch-deck template: every <section class="slide"> becomes a shot, its
<aside class="notes"> text becomes the voice-over (edge-tts) and sets the shot length.
Slides without notes, or --no-tts, stay on screen --seconds.
Output folder <deck>_video/ keeps frames, audio and segments for reuse in Remotion/editors.
"""
import argparse
import asyncio
import html
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

W, H = 1920, 1080
BROWSERS = [
    os.environ.get("BROWSER_BIN", ""),
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "google-chrome", "chromium", "chromium-browser", "microsoft-edge",
]


def find_browser():
    for b in BROWSERS:
        if b and (Path(b).exists() or shutil.which(b)):
            return b
    sys.exit("No Chrome/Edge found. Set BROWSER_BIN to a Chromium-based browser.")


def read_slides(deck):
    src = deck.read_text(encoding="utf-8")
    parts = re.split(r'<section\b[^>]*class="[^"]*\bslide\b[^"]*"[^>]*>', src)[1:]
    if not parts:
        sys.exit('No <section class="slide"> found in the deck.')
    notes = []
    for p in parts:
        m = re.search(r'<aside\b[^>]*class="[^"]*\bnotes\b[^"]*"[^>]*>(.*?)</aside>', p.split("</section>")[0], re.S)
        text = html.unescape(re.sub(r"<[^>]+>", " ", m.group(1))) if m else ""
        notes.append(" ".join(text.split()))
    return notes


def shoot(browser, deck, n, png):
    url = deck.resolve().as_uri() + f"?capture#{n}"
    subprocess.run([browser, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                    f"--window-size={W},{H}", "--virtual-time-budget=2500", f"--screenshot={png}", url],
                   check=True, capture_output=True)
    if not png.exists():
        sys.exit(f"Screenshot failed for slide {n}")


async def speak(text, voice, mp3):
    import edge_tts  # pip install edge-tts
    await edge_tts.Communicate(text, voice).save(str(mp3))


def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                         check=True, capture_output=True, text=True).stdout
    return float(out.strip())


def main():
    ap = argparse.ArgumentParser(description="HTML deck -> narrated MP4")
    ap.add_argument("deck", type=Path)
    ap.add_argument("--out", type=Path)
    ap.add_argument("--voice", default="ru-RU-SvetlanaNeural", help="edge-tts voice; list: edge-tts --list-voices")
    ap.add_argument("--no-tts", action="store_true")
    ap.add_argument("--seconds", type=float, default=4.0, help="length of a silent slide")
    ap.add_argument("--pad", type=float, default=0.6, help="pause after narration")
    ap.add_argument("--frames-only", action="store_true", help="stop after frames + audio (no ffmpeg needed)")
    a = ap.parse_args()

    work = a.deck.with_name(a.deck.stem + "_video")
    work.mkdir(exist_ok=True)
    out = a.out or work / f"{a.deck.stem}.mp4"
    notes = read_slides(a.deck)
    browser = find_browser()

    shots = []
    for n, text in enumerate(notes, 1):
        png, mp3 = work / f"slide_{n:02d}.png", work / f"slide_{n:02d}.mp3"
        shoot(browser, a.deck, n, png)
        # a non-empty slide_NN.mp3 already in the folder (your own recording, ElevenLabs, etc.) is reused
        has_audio = mp3.exists() and mp3.stat().st_size > 0
        if text and not a.no_tts and not has_audio:
            try:
                asyncio.run(speak(text, a.voice, mp3))
                has_audio = mp3.stat().st_size > 0
            except Exception as e:
                mp3.unlink(missing_ok=True)
                print(f"[warn] slide {n}: TTS failed ({type(e).__name__}); silent slide. "
                      f"Try: pip install -U edge-tts, or drop your own {mp3.name} into {work}")
        shots.append((png, mp3 if has_audio and not a.no_tts else None))
        print(f"slide {n}/{len(notes)}: frame{' + voice' if shots[-1][1] else ''}")

    if a.frames_only:
        print(f"frames/audio in {work}")
        return
    if not (shutil.which("ffmpeg") and shutil.which("ffprobe")):
        sys.exit(f"ffmpeg not found (Windows: winget install Gyan.FFmpeg; macOS: brew install ffmpeg). "
                 f"Frames and audio are ready in {work}")

    segs = []
    for n, (png, mp3) in enumerate(shots, 1):
        seg = work / f"seg_{n:02d}.mp4"
        audio = ["-i", str(mp3)] if mp3 else ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"]
        length = duration(mp3) + a.pad if mp3 else a.seconds
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-loop", "1", "-framerate", "30", "-i", str(png), *audio,
                        "-t", f"{length:.2f}", "-af", "apad", "-vf", f"scale={W}:{H},format=yuv420p",
                        "-c:v", "libx264", "-tune", "stillimage", "-preset", "medium", "-crf", "18",
                        "-c:a", "aac", "-ar", "48000", "-ac", "2", "-b:a", "192k", str(seg)], check=True)
        segs.append(seg)

    listing = work / "concat.txt"
    listing.write_text("".join(f"file '{s.name}'\n" for s in segs), encoding="utf-8")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(listing),
                    "-c", "copy", "-movflags", "+faststart", str(out.resolve())], check=True, cwd=work)
    print(f"video: {out}")


if __name__ == "__main__":
    main()
