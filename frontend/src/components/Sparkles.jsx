import React, { useMemo } from 'react';
import { SPARKLE_COLORS, SPARKLE_PATH } from '../lib/sparkle';

/**
 * Sparkles — small New Year sparkles drifting and twinkling across a dark
 * section. The home banner draws its own, see HeroBackdrop.
 * Pure CSS animation; positions are seeded so every render is identical.
 */

const seeded = (seed) => {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

const Sparkles = ({ count = 55, seed = 1074, fall }) => {
  const sparkles = useMemo(() => {
    const rnd = seeded(seed);
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: rnd() * 100, // %
      size: 6 + rnd() * rnd() * 14, // px — mostly small, a few bigger
      opacity: 0.45 + rnd() * 0.5,
      fall: 18 + rnd() * 18, // s — slow
      delay: -rnd() * 36, // s — negative so the section is filled on load
      sway: 8 + rnd() * 22, // px
      twinkle: 1.8 + rnd() * 2.8, // s
      color: SPARKLE_COLORS[Math.floor(rnd() * SPARKLE_COLORS.length)],
      y: 4 + rnd() * 88, // % — static position for reduced motion
    }));
  }, [count, seed]);

  return (
    <div
      className="sparklefield"
      aria-hidden="true"
      style={fall ? { '--fall': fall } : undefined}
    >
      {sparkles.map((s) => (
        <svg
          key={s.id}
          className="sparkle"
          viewBox="-1 -1 2 2"
          style={{
            left: `${s.left}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            fill: s.color,
            opacity: s.opacity,
            animationDuration: `${s.fall}s, ${s.twinkle}s`,
            animationDelay: `${s.delay}s, ${s.delay}s`,
            '--sway': `${s.sway}px`,
            '--y': `${s.y}%`,
          }}
        >
          <path d={SPARKLE_PATH} />
        </svg>
      ))}
    </div>
  );
};

export default Sparkles;
