import React from 'react';
import { useCanvasAnimation } from '../hooks/useCanvasAnimation';
import { drawFireworks } from '../lib/fireworks';
import { drawSparkles, makeSparkles } from '../lib/sparkles';

/**
 * New Year sparkles and small fireworks behind a dark section. The home banner draws the same
 * ones together with its rings, see HeroBackdrop.
 */

// Free space beside and above the cards; phones have none.
const SPOTS = [
  { x: [0.02, 0.06], up: [0.4, 0.85] },
  { x: [0.45, 0.9], up: [0.86, 0.89] },
  { x: [0.94, 0.98], up: [0.4, 0.85] },
];

const setup = () => {
  const sparkles = makeSparkles(2207);
  return (ctx, t, w, h, dpr) => {
    drawSparkles(ctx, sparkles, t, w, h, dpr);
    if (w >= 1024) drawFireworks(ctx, SPOTS, 57, t, w, h, dpr);
  };
};

const Sparkles = () => {
  const ref = useCanvasAnimation(setup);
  return <canvas ref={ref} className="sparkles absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
};

export default Sparkles;
