/**
 * Now and then one small firework: a rocket climbs from the bottom edge and
 * bursts into gold and white sparks. Only one at a time, to keep it calm.
 */

const EVERY = 7; // s, one firework in each slot of this length
const BURST = 2; // s
const SPARKS = 44;
const COLORS = ['#ffd45e', '#ffe9b0', '#ffc23d', '#ffffff'];

// Same number for the same input, so a firework needs no stored state.
const random = (a, b) => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Soft flash of light at the moment of the burst.
const flash = (ctx, x, y, r, alpha) => {
  const light = ctx.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, '#ffffff');
  light.addColorStop(1, '#ffffff00');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = light;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
};

// A spark with a pointed tail. Drawn as a shape and not as a glow sprite,
// because that looks blurred this small.
const comet = (ctx, color, tail, head, r, alpha) => {
  const angle = Math.atan2(head[1] - tail[1], head[0] - tail[0]);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(tail[0], tail[1]);
  ctx.arc(head[0], head[1], r, angle - Math.PI / 2, angle + Math.PI / 2);
  ctx.closePath();
  ctx.fill();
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
    // Slows down towards the top.
    const at = (p) => [x + lean * p, h - climb * (1 - (1 - p) ** 2)];
    const p = age / rise;
    comet(ctx, color, at(Math.max(0, p - 0.16)), at(p), 1.3, 0.95);
    return;
  }

  const b = age - rise;
  const reach = (55 + 35 * rnd(6)) * (w < 640 ? 0.8 : 1); // px
  const cx = x + lean;
  const cy = h - climb;
  if (b < 0.25) flash(ctx, cx, cy, 18, 0.5 * (1 - b / 0.25));
  for (let i = 0; i < SPARKS; i += 1) {
    const angle = ((i + rnd(10 + i) * 0.7) / SPARKS) * Math.PI * 2;
    const far = reach * (0.45 + 0.55 * rnd(100 + i));
    const life = BURST * (0.65 + 0.35 * rnd(200 + i));
    const tone = i % 4 === 0 ? '#ffffff' : color;
    if (b < life) {
      const at = (time) => {
        const out = far * (1 - Math.exp(-3.2 * time));
        return [cx + Math.cos(angle) * out, cy + Math.sin(angle) * out + 16 * time * time];
      };
      const fade = Math.min(1, 1.6 * (1 - b / life));
      // The sparks glitter while they go out.
      const flicker = b > 0.7 ? 0.6 + 0.4 * Math.sin(b * 22 + i * 2.4) : 1;
      comet(ctx, tone, at(Math.max(0, b - 0.2)), at(b), 1.1, fade * flicker);
    }
  }
};
