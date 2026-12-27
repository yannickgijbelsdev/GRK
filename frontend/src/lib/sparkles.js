/**
 * New Year sparkles for the dark parts of the home page, in the style of the
 * countdown clip of The Final Countdown: many bright stars and soft glowing
 * dots in white, gold, pink and ice blue that fall slowly and twinkle fast.
 */

const MAX = 320;
const MIN = 90;
const AREA = 4500; // px² per sparkle
const MARGIN = 20; // px, so a sparkle enters and leaves out of sight
const SPRITE = 64; // px

// Mostly white, as in the clip.
const COLORS = ['#ffffff', '#ffffff', '#ffffff', '#ffd45e', '#ffd45e', '#ff8fd0', '#a5ecff'];

// Fixed seed, so the sparkles are the same on every visit.
export const makeSparkles = (seed) => {
  let s = seed;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  return Array.from({ length: MAX }, () => {
    const star = rnd() < 0.6;
    return {
      star,
      color: COLORS[Math.floor(rnd() * COLORS.length)],
      left: rnd(), // share of the width
      top: rnd(), // share of the height at the start
      // px, centre to edge of the sprite: mostly small, some big
      size: star ? 5 + rnd() * rnd() * 16 : 3 + rnd() * 5,
      speed: 22 + rnd() * 34, // px per second
      sway: 4 + rnd() * 14, // px
      twinkle: 0.7 + rnd() * 1.6, // s
      phase: rnd(),
    };
  });
};

// Drawn once per shape and colour; the glow would be too slow every frame.
const sprites = new Map();
const spriteFor = (star, color) => {
  const key = `${star}${color}`;
  if (sprites.has(key)) return sprites.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = SPRITE;
  canvas.height = SPRITE;
  const c = canvas.getContext('2d');
  c.translate(SPRITE / 2, SPRITE / 2);
  c.scale(SPRITE / 2, SPRITE / 2);
  const glow = c.createRadialGradient(0, 0, 0, 0, 0, star ? 0.75 : 1);
  glow.addColorStop(0, color);
  glow.addColorStop(star ? 0.2 : 0.35, `${color}${star ? '66' : 'b0'}`);
  glow.addColorStop(1, `${color}00`);
  c.fillStyle = glow;
  c.fillRect(-1, -1, 2, 2);
  if (star) {
    // Four points, with a white heart so the colour seems to give light.
    const points = (r, k) => {
      c.beginPath();
      c.moveTo(0, -r);
      c.quadraticCurveTo(k, -k, r, 0);
      c.quadraticCurveTo(k, k, 0, r);
      c.quadraticCurveTo(-k, k, -r, 0);
      c.quadraticCurveTo(-k, -k, 0, -r);
      c.fill();
    };
    c.fillStyle = color;
    points(1, 0.12);
    c.fillStyle = '#fff';
    points(0.6, 0.1);
  }
  sprites.set(key, canvas);
  return canvas;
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
    const r = s.star ? s.size * (0.35 + 0.65 * glint) : s.size;
    ctx.globalAlpha = 0.15 + 0.85 * glint;
    ctx.drawImage(spriteFor(s.star, s.color), x - r, y - r, r * 2, r * 2);
  }
};
