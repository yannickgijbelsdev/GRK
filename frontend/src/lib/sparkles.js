/**
 * New Year sparkles for the dark parts of the home page: the very fine points
 * of light from the countdown clip of The Final Countdown. Tiny, sharp and
 * few, on purpose: larger glitter made the banner too busy.
 */

const MAX = 170;
const MIN = 45;
const AREA = 7000; // px² per sparkle
const MARGIN = 4; // px, so a sparkle enters and leaves out of sight

// Mostly white, as in the clip.
const COLORS = ['#ffffff', '#ffffff', '#ffffff', '#ffe9b0'];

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
    size: 0.45 + rnd() * rnd() * 0.85, // px, radius
    speed: 5 + rnd() * 9, // px per second
    sway: 2 + rnd() * 6, // px
    twinkle: 1.2 + rnd() * 2.2, // s
    phase: rnd(),
  }));
};

/** Draw the sparkles at time t (s) on an area of w × h px. */
export const drawSparkles = (ctx, sparkles, t, w, h, dpr) => {
  const count = Math.min(MAX, Math.max(MIN, Math.round((w * h) / AREA)));
  const travel = h + MARGIN * 2;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (let i = 0; i < count; i += 1) {
    const s = sparkles[i];
    const glint = (1 + Math.cos((t / s.twinkle + s.phase) * Math.PI * 2)) / 2;
    const x = s.left * w + s.sway * Math.sin(t * 0.5 + s.phase * Math.PI * 2);
    const y = ((s.top * travel + t * s.speed) % travel) - MARGIN;
    ctx.globalAlpha = 0.15 + 0.85 * glint;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(x, y, s.size * (0.75 + 0.25 * glint), 0, Math.PI * 2);
    ctx.fill();
  }
};
