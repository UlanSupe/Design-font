# Game UI juice

"Juice" is feedback that makes actions feel physical. Every effect answers a player action; scale intensity with the event's importance; always offer a "reduce screen shake / motion" setting.

## Shake the UI, not the camera

When the player controls the camera (FPS, AR, VR), shaking the main camera breaks aim and can cause discomfort. Shake UI elements instead:
- per-element: `shake(element, percentOfMax, seconds)`
- global: shake the whole HUD canvas in sync for big hits
- buttons: a tiny shake as a "denied" response
- run on unscaled time so feedback still plays when the game is paused or in slow motion

Shake = random offset per frame, multiplied by a decaying trauma value (squared for a nicer falloff):
```js
// web / canvas HUD
let trauma = 0;                                   // 0..1, add 0.3 small hit, 0.6 big hit
const MAX = 12;                                    // px, keep within motion budget for UI
function addTrauma(t) { trauma = Math.min(1, trauma + t); }
function tick(dt, el) {                            // dt in seconds, from real (unscaled) time
  const s = trauma * trauma;
  el.style.transform = `translate(${(Math.random()*2-1)*MAX*s}px, ${(Math.random()*2-1)*MAX*s}px) rotate(${(Math.random()*2-1)*1.5*s}deg)`;
  trauma = Math.max(0, trauma - dt * 1.8);
}
```
Unity: put the same logic on the RectTransform (`anchoredPosition`) and use `Time.unscaledDeltaTime`. Godot: offset a `Control` or `CanvasLayer` with `delta` from a process that ignores pause (`process_mode = ALWAYS`). For screen shake on 2D cameras (GameMaker, Godot Camera2D) use the same trauma curve with Perlin noise instead of white noise for smoother motion.

## The juice menu

| effect | recipe |
|---|---|
| Hit-stop | Freeze or slow to 0.05 time scale for 40 to 90ms on impact (longer for heavier hits) |
| Squash and stretch | Scale (1.2, 0.8) on press, spring back over 120 to 200ms; preserve area |
| Flash | Tint the hit sprite white for 1 to 2 frames |
| Number pop | Damage numbers scale from 1.4 to 1, rise 20 to 40px, fade over 600ms; crits larger and colored |
| Particles | Short burst (8 to 20), oriented along the hit direction, inherit part of the velocity |
| Sound | Layer a transient (click/thud) + body; randomize pitch ±5% so repeats don't fatigue |
| Easing | Ease-out for things arriving, ease-in for leaving, overshoot (back/elastic) only for playful UI |
| Anticipation | 60 to 100ms wind-up before a big action |
| Counter ticks | Count numbers up over 300 to 800ms with a tick sound every few steps |

## UI sounds from CC0

`python cc0_search.py "click" --type sound_effect`, also try "ui", "confirm", "coin", "hit", "whoosh", "error", "level up". Keep UI sounds under 200ms and 6 to 10 dB quieter than gameplay sounds.
