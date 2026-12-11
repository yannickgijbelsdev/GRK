import React, { useMemo } from 'react';

/**
 * Snowflakes — very small, subtle snow drifting across the hero banner.
 * Sits behind the vinyl / presenter image (rendered before them in the hero).
 * Pure CSS animation; positions are seeded so every render is identical.
 */

const seeded = (seed) => {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

const Snowflakes = ({ count = 55, seed = 1074, fall }) => {
  const flakes = useMemo(() => {
    const rnd = seeded(seed);
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: rnd() * 100, // %
      size: 2 + rnd() * 3.5, // px — tiny
      opacity: 0.18 + rnd() * 0.32,
      fall: 16 + rnd() * 18, // s — slow
      delay: -rnd() * 34, // s — negative so the banner is filled on load
      sway: 8 + rnd() * 22, // px
      blur: rnd() > 0.65 ? 1 : 0, // a few slightly out of focus
      y: 4 + rnd() * 88, // % — static position for reduced motion
    }));
  }, [count, seed]);

  return (
    <div
      className="snowfield"
      aria-hidden="true"
      style={fall ? { '--fall': fall } : undefined}
    >
      {flakes.map((f) => (
        <span
          key={f.id}
          className="snowflake"
          style={{
            left: `${f.left}%`,
            width: `${f.size}px`,
            height: `${f.size}px`,
            opacity: f.opacity,
            filter: f.blur ? 'blur(0.6px)' : undefined,
            animationDuration: `${f.fall}s`,
            animationDelay: `${f.delay}s`,
            '--sway': `${f.sway}px`,
            '--y': `${f.y}%`,
          }}
        />
      ))}
    </div>
  );
};

export default Snowflakes;
