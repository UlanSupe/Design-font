# Recording a product demo with Playwright

A scripted demo is repeatable: re-record after every UI fix in seconds, with no mouse jitter.

## Setup (ask before installing)
```
npm i -D playwright
npx playwright install chromium
```

## demo.mjs
```js
import { chromium } from "playwright";

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1920, height: 1080 },
  deviceScaleFactor: 1,
  recordVideo: { dir: "capture/", size: { width: 1920, height: 1080 } },
  colorScheme: "light",
  locale: "ru-RU",
});
const page = await context.newPage();
const beat = (ms = 900) => page.waitForTimeout(ms);       // pauses the viewer can follow

await page.goto("http://localhost:3000");
await beat(1500);
await page.getByRole("button", { name: "Создать проект" }).click();
await beat();
await page.getByLabel("Название").pressSequentially("Запуск весны", { delay: 70 }); // visible typing
await beat();
await page.mouse.wheel(0, 600);                            // smooth-ish scroll
await beat(1200);

await context.close();                                     // the video file is written on close
await browser.close();
```
Run: `node demo.mjs`. The `.webm` appears in `capture/`. Convert and trim:
```
ffmpeg -i capture/<id>.webm -c:v libx264 -crf 18 -pix_fmt yuv420p -r 30 demo.mp4
```

## Tips
- Seed the app with realistic demo data first; empty states make weak demos.
- Hide dev overlays, cookie banners and notifications; use a clean profile.
- Highlight the cursor target: inject CSS once, e.g. `page.addStyleTag({ content: ".demo-focus{outline:4px solid oklch(0.7 0.18 250);outline-offset:4px}" })` and toggle the class around clicks.
- Want a zoom-in on a detail: record full HD, then crop/scale in FFmpeg (`crop=960:540:x:y,scale=1920:1080`) or in Remotion.
- Narrate after recording: write the narration to the storyboard timestamps, generate TTS per segment, place with `adelay` or in Remotion.
- Without Playwright, OBS Studio or the OS recorder works; the scripted route is just more repeatable.
