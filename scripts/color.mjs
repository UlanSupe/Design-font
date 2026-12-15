#!/usr/bin/env node
// Zero-dependency OKLCH / WCAG 2.x / APCA toolkit.
//   node color.mjs check <fg> <bg> [normal|large|ui]   contrast report, exit 1 on fail
//   node color.mjs scale <hue> [chroma] [name]         OKLCH 50..950 scale as CSS vars
//   node color.mjs convert <color>                     hex <-> oklch
//   node color.mjs --self-test
// Colors: #rgb, #rrggbb, oklch(L C H) with L as 0..1 or %.

const clamp01 = (x) => Math.min(1, Math.max(0, x));

// ---------- parsing / conversion ----------
function parse(str) {
  const s = str.trim().toLowerCase();
  let m = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3) h = [...h].map((c) => c + c).join('');
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  }
  m = s.match(/^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*(?:\/\s*[\d.%]+\s*)?\)$/);
  if (m) {
    const L = m[2] ? parseFloat(m[1]) / 100 : parseFloat(m[1]);
    return oklchToSrgb(L, parseFloat(m[3]), parseFloat(m[4])).rgb;
  }
  throw new Error(`Unsupported color: ${str} (use #hex or oklch(L C H))`);
}

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function oklchToSrgb(L, C, H) {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h), b = C * Math.sin(h);
  const l_ = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
  const inGamut = lin.every((c) => c >= -1e-4 && c <= 1 + 1e-4);
  return { rgb: lin.map((c) => clamp01(toGamma(clamp01(c)))), inGamut };
}

function srgbToOklch([r, g, b]) {
  const [R, G, B] = [r, g, b].map(toLinear);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.hypot(a, bb);
  const H = C < 1e-4 ? 0 : ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360;
  return [L, C, H];
}

const hex = (rgb) => '#' + rgb.map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('');
const fmtOklch = ([L, C, H]) => `oklch(${L.toFixed(3)} ${C.toFixed(3)} ${H.toFixed(1)})`;

// ---------- contrast ----------
function wcagRatio(fg, bg) {
  const lum = (rgb) => { const [r, g, b] = rgb.map(toLinear); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

// APCA 0.0.98G-4g. Sign: positive = dark text on light bg, negative = light text on dark bg.
// Thresholds are compared on |Lc| so the sign convention never changes pass/fail.
function apcaLc(fg, bg) {
  const Y = ([r, g, b]) => {
    let y = 0.2126729 * r ** 2.4 + 0.7151522 * g ** 2.4 + 0.072175 * b ** 2.4;
    return y < 0.022 ? y + (0.022 - y) ** 1.414 : y;
  };
  const yt = Y(fg), yb = Y(bg);
  if (Math.abs(yb - yt) < 0.0005) return 0;
  if (yb > yt) {
    const s = (yb ** 0.56 - yt ** 0.57) * 1.14;
    return s < 0.1 ? 0 : (s - 0.027) * 100;
  }
  const s = (yb ** 0.65 - yt ** 0.62) * 1.14;
  return s > -0.1 ? 0 : (s + 0.027) * 100;
}

const RULES = {
  normal: { wcag: 4.5, wcagAAA: 7, lc: 60, lcBody: 75 },
  large: { wcag: 3, wcagAAA: 4.5, lc: 45, lcBody: 60 },
  ui: { wcag: 3, wcagAAA: 3, lc: 30, lcBody: 45 },
};

function check(fgStr, bgStr, size = 'normal') {
  const rule = RULES[size];
  if (!rule) throw new Error(`size must be one of ${Object.keys(RULES).join(', ')}`);
  const fg = parse(fgStr), bg = parse(bgStr);
  const ratio = wcagRatio(fg, bg), lc = apcaLc(fg, bg);
  const pass = ratio >= rule.wcag && Math.abs(lc) >= rule.lc;
  return { fg: hex(fg), bg: hex(bg), size, ratio: +ratio.toFixed(2), wcagAA: ratio >= rule.wcag,
    wcagAAA: ratio >= rule.wcagAAA, apcaLc: +lc.toFixed(1), apcaMin: Math.abs(lc) >= rule.lc,
    apcaBody: Math.abs(lc) >= rule.lcBody, pass };
}

// ---------- scale ----------
const STEPS = { 50: 0.97, 100: 0.93, 200: 0.87, 300: 0.79, 400: 0.71, 500: 0.62, 600: 0.54, 700: 0.46, 800: 0.38, 900: 0.30, 950: 0.22 };

function scale(hue, chroma = 0.15) {
  return Object.entries(STEPS).map(([step, L]) => {
    // taper chroma at the extremes, then shrink until it fits sRGB (no hue drift: H stays fixed)
    let C = chroma * (1 - Math.abs(L - 0.6) ** 2 * 2.2);
    while (C > 0 && !oklchToSrgb(L, C, hue).inGamut) C -= 0.002;
    C = Math.max(0, C);
    return { step, L, C, H: hue, hex: hex(oklchToSrgb(L, C, hue).rgb) };
  });
}

// ---------- CLI ----------
function selfTest() {
  const near = (a, b, eps, msg) => { if (Math.abs(a - b) > eps) throw new Error(`${msg}: got ${a}, want ${b}`); };
  near(wcagRatio(parse('#000'), parse('#fff')), 21, 0.01, 'wcag black/white');
  near(wcagRatio(parse('#777'), parse('#fff')), 4.48, 0.01, 'wcag #777/white');
  near(apcaLc(parse('#888'), parse('#fff')), 63.06, 0.1, 'apca #888 on white');
  near(apcaLc(parse('#fff'), parse('#888')), -68.54, 0.1, 'apca white on #888');
  near(apcaLc(parse('#000'), parse('#fff')), 106.04, 0.1, 'apca black on white');
  if (hex(parse('oklch(0.628 0.2577 29.23)')) !== '#ff0000') throw new Error('oklch->hex red');
  const [L, C, H] = srgbToOklch(parse('#ff0000'));
  near(L, 0.628, 0.001, 'hex->oklch L'); near(C, 0.2577, 0.001, 'hex->oklch C'); near(H, 29.23, 0.1, 'hex->oklch H');
  if (!scale(250).every((s) => oklchToSrgb(s.L, s.C, s.H).inGamut)) throw new Error('scale out of gamut');
  if (!check('#fff', '#000').pass || check('#999', '#aaa').pass) throw new Error('check pass/fail');
  console.log('self-test OK');
}

const [cmd, ...args] = process.argv.slice(2);
try {
  if (cmd === '--self-test') selfTest();
  else if (cmd === 'check' && args.length >= 2) {
    const r = check(args[0], args[1], args[2]);
    console.log(`${r.fg} on ${r.bg} [${r.size}]  WCAG ${r.ratio}:1 ${r.wcagAA ? 'AA✓' : 'AA✗'}${r.wcagAAA ? ' AAA✓' : ''}  APCA Lc ${r.apcaLc} ${r.apcaMin ? '✓' : '✗'}${r.apcaBody ? ' (body-text ok)' : ''}  => ${r.pass ? 'PASS' : 'FAIL'}`);
    process.exitCode = r.pass ? 0 : 1;
  } else if (cmd === 'scale' && args.length >= 1) {
    const name = args[2] || 'brand';
    console.log(':root {');
    for (const s of scale(parseFloat(args[0]), args[1] ? parseFloat(args[1]) : undefined))
      console.log(`  --${name}-${s.step}: oklch(${s.L} ${s.C.toFixed(3)} ${s.H}); /* ${s.hex} */`);
    console.log('}');
  } else if (cmd === 'convert' && args.length === 1) {
    const rgb = parse(args[0]);
    console.log(`${hex(rgb)}  ${fmtOklch(srgbToOklch(rgb))}`);
  } else {
    console.log('usage: color.mjs check <fg> <bg> [normal|large|ui] | scale <hue> [chroma] [name] | convert <color> | --self-test');
    process.exitCode = 2;
  }
} catch (e) { console.error(e.message); process.exitCode = 2; }
