import React, { useMemo } from 'react';

/**
 * Snowflakes — decorative falling snow for the hero background.
 * Replaces the pulsing concentric rings. Pure SVG + CSS, no JS per frame.
 * Positions are seeded so server prerender and client render match.
 */

// Six-armed snowflake, centred on 0,0, radius 10.
const FLAKE_PATH =
  'M0-10V10M-8.66-5L8.66 5M-8.66 5L8.66-5' + // three main axes
  'M0-6l-2.5-2.5M0-6l2.5-2.5M0 6l-2.5 2.5M0 6l2.5 2.5' + // branches on vertical arm
  'M-5.2-3l-.9-3.4M-5.2-3l-3.4.9M5.2 3l.9 3.4M5.2 3l3.4-.9' +
  'M-5.2 3l-3.4-.9M-5.2 3l-.9 3.4M5.2-3l3.4.9M5.2-3l.9-3.4';

const seeded = (seed) => {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

const Snowflakes = ({ count = 36 }) => {
  const flakes = useMemo(() => {
    const rnd = seeded(1074);
    return Array.from({ length: count }, (_, i) => {
      const size = 10 + rnd() * 26; // px
      return {
        id: i,
        left: rnd() * 100, // %
        size,
        opacity: 0.25 + rnd() * 0.45,
        fall: 14 + rnd() * 16, // s
        delay: -rnd() * 30, // s, negative so the sky is full from the start
        sway: 12 + rnd() * 30, // px
        spin: rnd() > 0.5 ? 1 : -1,
        twinkle: 3 + rnd() * 4, // s
        y: 5 + rnd() * 85, // % — static position for reduced motion
      };
    });
  }, [count]);

  return (
    <div className="snowfield" aria-hidden="true">
      {flakes.map((f) => (
        <span
          key={f.id}
          className="snowflake"
          style={{
            left: `${f.left}%`,
            width: `${f.size}px`,
            height: `${f.size}px`,
            animationDuration: `${f.fall}s`,
            animationDelay: `${f.delay}s`,
            '--sway': `${f.sway}px`,
            '--y': `${f.y}%`,
          }}
        >
          <svg
            viewBox="-12 -12 24 24"
            className="snowflake-inner"
            style={{
              opacity: f.opacity,
              animationDuration: `${f.twinkle}s, ${f.fall * 0.8}s`,
              animationDirection: `alternate, ${f.spin > 0 ? 'normal' : 'reverse'}`,
            }}
          >
            <path
              d={FLAKE_PATH}
              fill="none"
              stroke="#fff"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
        </span>
      ))}
    </div>
  );
};

export default Snowflakes;
