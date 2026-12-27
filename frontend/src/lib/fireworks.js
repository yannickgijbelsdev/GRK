import { spriteFor } from './sparkles';

/**
 * Now and then one small firework: a rocket climbs from the bottom edge and
 * bursts into gold and white sparks. Only one at a time, to keep it calm.
 */

const EVERY = 7; // s, one firework in each slot of this length
const BURST = 2; // s
const SPARKS = 30;
const COLORS = ['#ffd45e', '#ffe9b0', '#ffc23d', '#ffffff'];

// Same number for the same input, so a firework needs no stored state.
const random = (a, b) => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const dot = (ctx, color, x, y, r, alpha) => {
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.drawImage(spriteFor(color), x - r, y - r, r * 2, r * 2);
};

/**
 * Draw the firework of time t (s), if any, on an area of w × h px.
 * `spots` are the places with nothing in front of them, as shares of the
 * area: x from-to and height of the burst from-to.
 */
export const drawFireworks = (ctx, spots, seed, t, w, h, dpr) => {
  const n = Math.floor(t / EVERY);
  const rnd = (i) => random(n + seed, i);
  const spot = spots[Math.floor(rnd(7) * spots.length)];
  const climb = h * (spot.up[0] + (spot.up[1] - spot.up[0]) * rnd(1));
  const rise = 1.1 + climb / 900; // s
  const age = t - n * EVERY - 0.5 - rnd(2) * 2;
  if (age <= 0 || age >= rise + BURST) return;

  const color = COLORS[Math.floor(rnd(3) * COLORS.length)];
  const x = w * (spot.x[0] + (spot.x[1] - spot.x[0]) * rnd(4));
  const lean = (rnd(5) - 0.5) * 24; // px
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  if (age < rise) {
    // Slows down towards the top, with a short fading tail.
    for (let i = 0; i < 26; i += 1) {
      const p = (age - i * 0.011) / rise;
      if (p > 0) {
        const up = 1 - (1 - p) ** 2;
        dot(ctx, color, x + lean * p, h - climb * up, 5 - i * 0.13, 0.7 * (1 - i / 26));
      }
    }
    return;
  }

  const b = age - rise;
  const reach = (55 + 35 * rnd(6)) * (w < 640 ? 0.8 : 1); // px
  const cx = x + lean;
  const cy = h - climb;
  if (b < 0.25) dot(ctx, '#ffffff', cx, cy, 34, 0.7 * (1 - b / 0.25));
  for (let i = 0; i < SPARKS; i += 1) {
    const angle = ((i + rnd(10 + i) * 0.7) / SPARKS) * Math.PI * 2;
    const far = reach * (0.45 + 0.55 * rnd(60 + i));
    const life = BURST * (0.65 + 0.35 * rnd(110 + i));
    const tone = i % 4 === 0 ? '#ffffff' : color;
    for (let k = 0; k < 4; k += 1) {
      const at = b - k * 0.04;
      if (at > 0 && b < life) {
        const out = far * (1 - Math.exp(-3.2 * at));
        const fade = 1 - b / life;
        // The sparks glitter while they go out.
        const flicker = b > 0.7 ? 0.55 + 0.45 * Math.sin(b * 22 + i * 2.4) : 1;
        dot(ctx, tone, cx + Math.cos(angle) * out, cy + Math.sin(angle) * out + 16 * at * at,
          4.5 - k * 0.7, fade * flicker * (1 - k * 0.24));
      }
    }
  }
};
