import React from 'react';
import heroRings from '../data/heroRings.json';
import { useCanvasAnimation } from '../hooks/useCanvasAnimation';
import { drawSparkles, makeSparkles } from '../lib/sparkles';

/**
 * Moving background of the home banner: pulsing rings and New Year sparkles,
 * drawn together on one canvas. As separate animated elements they needed 60+
 * browser layers, which made the banner flicker on some MacBooks.
 */

const RING_PERIOD = 5.5; // s
const RING_DELAY = 0.45; // s, per ring: the wave travels outward

const [, , VIEW_W, VIEW_H] = heroRings.viewBox;

const setup = () => {
  const rings = heroRings.rings.map((r) => ({ path: new Path2D(r.d), width: Math.max(1.4, r.sw) }));
  const sparkles = makeSparkles(1074);

  return (ctx, t, w, h, dpr) => {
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

    drawSparkles(ctx, sparkles, t, w, h, dpr);
  };
};

const HeroBackdrop = () => {
  const ref = useCanvasAnimation(setup);
  return <canvas ref={ref} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
};

export default HeroBackdrop;
