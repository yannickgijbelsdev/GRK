import { useEffect, useRef } from 'react';

const FRAME_MS = 1000 / 30;
// Phones get their full sharpness; on large screens the number of pixels is
// limited, which keeps the drawing light.
const MAX_DPR = 3;
const MIN_DPR = 1.5;
const MAX_PIXELS = 3500000;

/**
 * Runs an animation on a canvas that fills its parent; returns the ref for
 * the canvas. `setup()` is called once and returns
 * draw(ctx, t in seconds, w, h, dpr). Stands still when the canvas is out of
 * view or the visitor prefers reduced motion.
 */
export const useCanvasAnimation = (setup) => {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || typeof Path2D === 'undefined') return undefined;

    const paint = setup();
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
      paint(ctx, t, w, h, dpr);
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
      dpr = Math.min(
        window.devicePixelRatio || 1,
        MAX_DPR,
        Math.max(MIN_DPR, Math.sqrt(MAX_PIXELS / Math.max(1, w * h))),
      );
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
    // Stand still while scrolled out of view.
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
  }, [setup]);

  return ref;
};
