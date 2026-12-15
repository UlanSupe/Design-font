# FFmpeg cookbook

All commands assume Windows PowerShell or bash; quote paths with spaces.

## Join clips (same codec/size)
```
# list.txt:  file 'intro.mp4'  /  file 'demo.mp4'  /  file 'outro.mp4'
ffmpeg -f concat -safe 0 -i list.txt -c copy out.mp4
```
Different sizes/codecs: normalize each first:
```
ffmpeg -i in.mov -vf "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,fps=30,format=yuv420p" -c:v libx264 -crf 18 -c:a aac -ar 48000 -ac 2 norm.mp4
```

## Crossfade two clips
```
ffmpeg -i a.mp4 -i b.mp4 -filter_complex "[0:v][1:v]xfade=transition=fade:duration=0.5:offset=<len_a-0.5>[v];[0:a][1:a]acrossfade=d=0.5[a]" -map "[v]" -map "[a]" -c:v libx264 -crf 18 -c:a aac out.mp4
```
Other transitions: `wipeleft`, `slideup`, `circleopen`, `dissolve`. Keep them subtle: one style per video.

## Trim
```
ffmpeg -ss 00:00:03.5 -to 00:01:12 -i in.mp4 -c:v libx264 -crf 18 -c:a aac cut.mp4
```

## Subtitles
Make `subs.srt` from the narration (one cue per sentence, max 2 lines of 42 chars). Burn in:
```
ffmpeg -i in.mp4 -vf "subtitles=subs.srt:force_style='FontName=Segoe UI,FontSize=22,PrimaryColour=&HFFFFFF&,OutlineColour=&H80000000&,BorderStyle=3,Outline=1,Shadow=0,MarginV=48'" -c:a copy subbed.mp4
```
Soft subtitles (toggleable): `ffmpeg -i in.mp4 -i subs.srt -c copy -c:s mov_text soft.mp4`.
Timings from TTS: get each clip's length with `ffprobe -v error -show_entries format=duration -of csv=p=0 slide_01.mp3`.

## Music under voice (ducking)
```
ffmpeg -i video.mp4 -i music.mp3 -filter_complex "[1:a]volume=0.35,aloop=loop=-1:size=2e9[m];[m][0:a]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400[duck];[0:a][duck]amix=inputs=2:duration=first:normalize=0[a]" -map 0:v -map "[a]" -c:v copy -c:a aac final.mp4
```
Fade music out at the end: add `afade=t=out:st=<end-3>:d=3` to the music chain.

## Loudness (-14 LUFS for web)
```
ffmpeg -i in.mp4 -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:v copy -c:a aac out.mp4
```

## Text overlay / lower third
```
ffmpeg -i in.mp4 -vf "drawtext=fontfile='C\:/Windows/Fonts/segoeui.ttf':text='Анна Петрова, CTO':x=96:y=h-160:fontsize=44:fontcolor=white:box=1:boxcolor=black@0.5:boxborderw=24:enable='between(t,2,6)'" -c:a copy out.mp4
```

## Vertical 9:16 from 16:9 (blurred fill)
```
ffmpeg -i in.mp4 -filter_complex "[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=30[bg];[0:v]scale=1080:-2[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2" -c:a copy vertical.mp4
```

## Speed up a long demo section
```
ffmpeg -i in.mp4 -filter_complex "[0:v]setpts=PTS/2[v];[0:a]atempo=2[a]" -map "[v]" -map "[a]" fast.mp4
```

## GIF / WebM
```
ffmpeg -i in.mp4 -vf "fps=15,scale=800:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer" out.gif
ffmpeg -i in.mp4 -c:v libvpx-vp9 -crf 32 -b:v 0 -c:a libopus out.webm
```

## Final export
```
ffmpeg -i in.mp4 -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart final.mp4
```
