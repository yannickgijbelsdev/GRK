import React, { useEffect, useRef } from 'react';
import heroRings from '../data/heroRings.json';

/**
 * Moving background of the home banner: pulsing rings and tiny snow, drawn
 * together on one canvas. As separate animated elements they needed 60+
 * browser layers, which made the banner flicker on some MacBooks.
 */

const FRAME_MS = 1000 / 30;
const MAX_DPR = 1.5;
const RING_PERIOD = 5.5; // s
const RING_DELAY = 0.45; // s, per ring: the wave travels outward
const FLAKES = 55;

const [, , VIEW_W, VIEW_H] = heroRings.viewBox;

// Fixed seed, so the snow is the same on every visit.
const makeFlakes = () => {
  let s = 1074;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  return Array.from({ length: FLAKES }, () => ({
    left: rnd(), // share of the width
    size: 2 + rnd() * 3.5, // px
    opacity: 0.18 + rnd() * 0.32,
    fall: 16 + rnd() * 18, // s
    offset: rnd() * 34, // s, so the banner is filled on load
    sway: 8 + rnd() * 22, // px
  }));
};

const HeroBackdrop = () => {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || typeof Path2D === 'undefined') return undefined;

    const rings = heroRings.rings.map((r) => ({ path: new Path2D(r.d), width: Math.max(1.4, r.sw) }));
    const flakes = makeFlakes();
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let last = 0;
    let visible = true;

    const draw = (t) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Same fit as an SVG with preserveAspectRatio="xMidYMid slice".
      const fit = Math.max(w / VIEW_W, h / VIEW_H);
      const cx = (w - VIEW_W * fit) / 2 + heroRings.cx * fit;
      const cy = (h - VIEW_H * fit) / 2 + heroRings.cy * fit;
      ctx.strokeStyle = '#fff';
      ctx.lineCap = 'round';
      rings.forEach((ring, i) => {
        const pulse = (1 - Math.cos(((t - i * RING_DELAY) / RING_PERIOD) * Math.PI * 2)) / 2;
        const scale = fit * (1 + 0.04 * pulse) * dpr;
        ctx.setTransform(scale, 0, 0, scale, cx * dpr, cy * dpr);
        ctx.globalAlpha = 0.16 * (0.35 + 0.35 * pulse);
        ctx.lineWidth = ring.width;
        ctx.stroke(ring.path);
      });

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#fff';
      flakes.forEach((f) => {
        const p = ((t + f.offset) / f.fall) % 1;
        ctx.globalAlpha = f.opacity;
        ctx.beginPath();
        ctx.arc(f.left * w + f.sway * Math.sin(p * Math.PI * 2), p * (h + 24) - 12, f.size / 2, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (now - last < FRAME_MS - 2) return;
      last = now;
      draw(now / 1000);
    };
    const update = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (motion.matches) draw(0);
      else if (visible) raf = requestAnimationFrame(loop);
    };
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const pw = Math.round(w * dpr);
      const ph = Math.round(h * dpr);
      if (canvas.width === pw && canvas.height === ph) return;
      canvas.width = pw;
      canvas.height = ph;
      // Resizing empties the canvas: redraw at once, without a blank frame.
      draw(motion.matches ? 0 : performance.now() / 1000);
    };

    resize();
    update();
    window.addEventListener('resize', resize);
    motion.addEventListener?.('change', update);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);
    // Stand still while the banner is scrolled out of view.
    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((entries) => {
        visible = entries[entries.length - 1].isIntersecting;
        update();
      })
      : null;
    io?.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      motion.removeEventListener?.('change', update);
      ro?.disconnect();
      io?.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
};

export default HeroBackdrop;
