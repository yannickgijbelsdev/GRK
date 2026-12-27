/**
 * New Year sparkles for the dark parts of the home page: fine
 * glitter, round points of light in white and gold that drift down slowly and
 * flash up one by one. No star shapes and not too many, on purpose.
 */

const MAX = 200;
const MIN = 50;
const AREA = 7000; // px² per sparkle
const MARGIN = 20; // px, so a sparkle enters and leaves out of sight
const SPRITE = 64; // px

const COLORS = ['#ffffff', '#ffe9b0', '#ffd45e', '#ffc23d'];

// Fixed seed, so the sparkles are the same on every visit.
export const makeSparkles = (seed) => {
  let s = seed;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  return Array.from({ length: MAX }, () => ({
    color: COLORS[Math.floor(rnd() * COLORS.length)],
    left: rnd(), // share of the width
    top: rnd(), // share of the height at the start
    size: 3 + rnd() * rnd() * 9, // px, radius with glow: mostly fine glitter, a few big
    speed: 6 + rnd() * 12, // px per second
    sway: 4 + rnd() * 14, // px
    twinkle: 2 + rnd() * 3, // s
    phase: rnd(),
  }));
};

// Drawn once per colour; the glow would be too slow every frame.
const sprites = new Map();
export const spriteFor = (color) => {
  if (sprites.has(color)) return sprites.get(color);
  const canvas = document.createElement('canvas');
  canvas.width = SPRITE;
  canvas.height = SPRITE;
  const c = canvas.getContext('2d');
  const half = SPRITE / 2;
  // A small white-hot heart in a wide coloured glow.
  const light = c.createRadialGradient(half, half, 0, half, half, half);
  light.addColorStop(0, '#ffffff');
  light.addColorStop(0.2, '#ffffff');
  light.addColorStop(0.32, color);
  light.addColorStop(0.45, `${color}59`);
  light.addColorStop(0.7, `${color}1f`);
  light.addColorStop(1, `${color}00`);
  c.fillStyle = light;
  c.fillRect(0, 0, SPRITE, SPRITE);
  sprites.set(color, canvas);
  return canvas;
};

/** Draw the sparkles at time t (s) on an area of w × h px. */
export const drawSparkles = (ctx, sparkles, t, w, h, dpr) => {
  const count = Math.min(MAX, Math.max(MIN, Math.round((w * h) / AREA)));
  const travel = h + MARGIN * 2;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (let i = 0; i < count; i += 1) {
    const s = sparkles[i];
    // Squared: a short bright flash and a longer dim rest, like glitter.
    const flash = ((1 + Math.cos((t / s.twinkle + s.phase) * Math.PI * 2)) / 2) ** 2;
    const x = s.left * w + s.sway * Math.sin(t * 0.5 + s.phase * Math.PI * 2);
    const y = ((s.top * travel + t * s.speed) % travel) - MARGIN;
    const r = s.size * (0.6 + 0.6 * flash);
    ctx.globalAlpha = 0.08 + 0.92 * flash;
    ctx.drawImage(spriteFor(s.color), x - r, y - r, r * 2, r * 2);
  }
};
