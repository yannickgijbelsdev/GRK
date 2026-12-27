import React from 'react';
import { useCanvasAnimation } from '../hooks/useCanvasAnimation';
import { drawSparkles, makeSparkles } from '../lib/sparkles';

/**
 * New Year sparkles behind a dark section. The home banner draws the same
 * ones together with its rings, see HeroBackdrop.
 */

const setup = () => {
  const sparkles = makeSparkles(2207);
  return (ctx, t, w, h, dpr) => drawSparkles(ctx, sparkles, t, w, h, dpr);
};

const Sparkles = () => {
  const ref = useCanvasAnimation(setup);
  return <canvas ref={ref} className="sparkles absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
};

export default Sparkles;
