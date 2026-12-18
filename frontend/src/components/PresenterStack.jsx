import React, { useEffect, useRef, useState } from 'react';
import { HOUR_EVENT, currentHourStart, startHourTicks } from '../lib/hourTick';

// Build the weserv-proxied URL for a slot with an optional cache-bust
// token and an explicit `width`. We send **one** request per slot — the
// same URL is used for the alpha-ratio probe AND for display, so once
// the probe is done the browser serves the <img> element straight from
// its disk cache (zero extra network round-trip for the visible image).
//
// `padHorizontal` requests a wide 14:9 canvas from weserv with
// transparent fill, so the subject lands on a transparent ~18% band on
// each side — more than generous for every Koodh PNG, including the
// ones (e.g. Hadewig) where outstretched fingertips reach column 0 of
// the source.
const toProxied = (rawUrl, bust, width, padHorizontal = false) => {
  const withBust = bust ? `${rawUrl}${rawUrl.includes('?') ? '&' : '?'}v=${bust}` : rawUrl;
  const base = `https://images.weserv.nl/?url=${encodeURIComponent(withBust.replace(/^https?:\/\//, ''))}`;
  if (!width) return base;
  if (!padHorizontal) return `${base}&w=${width}`;
  const canvasH = width;
  const canvasW = Math.round(width * 14 / 9);
  return `${base}&w=${canvasW}&h=${canvasH}&fit=contain&cbg=none`;
};

const probeCache = new Map(); // url → { ok, sig }
const NO = { ok: false, sig: '-' };
const ALPHA_OPAQUE_THRESHOLD = 32;
// Blank placeholder slots render as a near-transparent image. A real
// presenter cutout fills easily >15% of its pixels; the empty slot stays
// well under 2%. The 5% midpoint cleanly separates the two.
const OPAQUE_PIXEL_RATIO_MIN = 0.05;

const probeImage = (url) =>
  new Promise((resolve) => {
    if (probeCache.has(url)) {
      resolve(probeCache.get(url));
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onerror = () => {
      probeCache.set(url, NO);
      resolve(NO);
    };
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) {
          probeCache.set(url, NO);
          return resolve(NO);
        }
        // Downsample to at most 64px wide for the alpha sample — fast
        // enough to run in microseconds even on mobile Safari.
        const scale = Math.min(1, 64 / Math.max(w, h));
        const cw = Math.max(1, Math.round(w * scale));
        const ch = Math.max(1, Math.round(h * scale));
        const canvas = document.createElement('canvas');
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, cw, ch);
        const { data } = ctx.getImageData(0, 0, cw, ch);
        let opaque = 0;
        // Cheap fingerprint of the picture, so a refresh can tell whether
        // the photo actually changed (and leave the screen alone if not).
        let hash = 5381;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] > ALPHA_OPAQUE_THRESHOLD) opaque++;
          const q = ((data[i] >> 5) << 6) | ((data[i + 1] >> 5) << 3) | (data[i + 2] >> 5);
          hash = ((hash * 33) ^ (data[i + 3] > ALPHA_OPAQUE_THRESHOLD ? q : 511)) >>> 0;
        }
        const ratio = opaque / (data.length / 4);
        const ok = ratio >= OPAQUE_PIXEL_RATIO_MIN;
        const res = ok ? { ok, sig: `${w}x${h}:${hash.toString(36)}` } : NO;
        probeCache.set(url, res);
        resolve(res);
      } catch {
        probeCache.set(url, NO);
        resolve(NO);
      }
    };
    img.src = url;
  });

/**
 * Resolve which `/presenter-image/{1,2,3}.png` slots actually contain a
 * presenter. Returns an array of proxied URLs (0-3 entries) in slot order.
 *
 * @param {string} baseRawUrl The upstream base, e.g.
 *   `https://clr.koodh.com/api/rds/grk/presenter-image/` or
 *   `https://clr.koodh.com/api/rds/show/{id}/presenter-image/`.
 */
// Last known presenters per photo source, kept for a while in localStorage.
// A new page or the player popup shows them straight away (their images are
// still in the browser cache) while the fresh check runs, instead of
// starting empty and popping the presenters in seconds later.
const SLOT_CACHE_KEY = 'grk-presenter-slots-v1';
const SLOT_CACHE_TTL = 30 * 60 * 1000;
const readSlotCache = (key) => {
  try {
    const all = JSON.parse(localStorage.getItem(SLOT_CACHE_KEY) || '{}');
    const e = all[key];
    // Presenters change on the hour: a cache from before the current hour
    // is not trusted.
    return e && Date.now() - e.t < SLOT_CACHE_TTL && e.t >= currentHourStart() ? e : null;
  } catch { return null; }
};
const writeSlotCache = (key, urls, sig) => {
  try {
    const all = JSON.parse(localStorage.getItem(SLOT_CACHE_KEY) || '{}');
    all[key] = { urls, sig, t: Date.now() };
    // Keep the cache small: drop entries that are too old.
    Object.keys(all).forEach((k) => { if (Date.now() - all[k].t > SLOT_CACHE_TTL) delete all[k]; });
    localStorage.setItem(SLOT_CACHE_KEY, JSON.stringify(all));
  } catch { /* storage full or blocked */ }
};

export const usePresenterSlotsState = (baseRawUrl, { refreshMs = 60000, width = 768, padHorizontal = false } = {}) => {
  const [slots, setSlots] = useState([]);
  const [ready, setReady] = useState(false);
  const seqRef = useRef(0);
  const shownRef = useRef({ base: null, sig: null });

  useEffect(() => {
    if (!baseRawUrl) {
      shownRef.current = { base: null, sig: null };
      setSlots([]);
      setReady(true);
      return undefined;
    }
    const mySeq = ++seqRef.current;
    const cacheKey = `${baseRawUrl}|${width}|${padHorizontal ? 1 : 0}`;

    // Show the last known presenters immediately (see SLOT_CACHE_KEY).
    const cached = readSlotCache(cacheKey);
    if (cached) {
      shownRef.current = { base: baseRawUrl, sig: cached.sig };
      setSlots(cached.urls);
      setReady(true);
    }

    const run = async (fresh = false) => {
      // Cache-bust token: changes every refresh so weserv doesn't keep
      // serving an old 1366×808 placeholder once the upstream flipped to
      // a real cutout. The resulting URL is used *both* for probing and
      // for display, so once the probe is cached in the browser the
      // visible <img> renders instantly without a second request.
      // On the hour use a unique token, so each of the hourly checks really
      // gets the newest photo instead of the one fetched seconds earlier.
      const bust = fresh === true ? Date.now() : Math.floor(Date.now() / refreshMs);
      const urls = [1, 2, 3].map((n) => toProxied(`${baseRawUrl}${n}.png`, bust, width, padHorizontal));
      urls.forEach((u) => probeCache.delete(u)); // force fresh probe
      const results = await Promise.all(urls.map(probeImage));
      if (mySeq !== seqRef.current) return; // stale
      setReady(true);
      // Same photos as on screen: keep the current <img> elements, so the
      // periodic refresh never makes the presenters blink.
      const sig = results.map((r) => r.sig).join('|');
      if (shownRef.current.base === baseRawUrl && shownRef.current.sig === sig) {
        // Unchanged: keep what is on screen, just refresh the cache's age.
        const c = readSlotCache(cacheKey);
        if (c) writeSlotCache(cacheKey, c.urls, sig);
        return;
      }
      shownRef.current = { base: baseRawUrl, sig };
      const shown = urls.filter((_, i) => results[i].ok);
      writeSlotCache(cacheKey, shown, sig);
      setSlots(shown);
    };
    run();
    const id = setInterval(run, refreshMs);
    // Full hour: check the presenters right away (new programme).
    startHourTicks();
    const onHour = () => run(true);
    window.addEventListener(HOUR_EVENT, onHour);
    return () => {
      clearInterval(id);
      window.removeEventListener(HOUR_EVENT, onHour);
    };
  }, [baseRawUrl, refreshMs, width, padHorizontal]);

  return { slots, ready };
};

export const usePresenterSlots = (baseRawUrl, opts) => usePresenterSlotsState(baseRawUrl, opts).slots;

/**
 * Where the person is inside the cutout: the share of the image height that
 * is empty above the head (`top`) and below the person (`bottom`). The
 * header uses it to put every head at the same height, whatever empty space
 * the photo has. Falls back to 0 when the pixels can't be read.
 */
const measureSubject = (img) => {
  try {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (!w || !h) return { top: 0, bottom: 0 };
    const ch = 128;
    const cw = Math.max(1, Math.round((w / h) * ch));
    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, cw, ch);
    const { data } = ctx.getImageData(0, 0, cw, ch);
    const rowHasSubject = (y) => {
      for (let x = 0; x < cw; x++) if (data[(y * cw + x) * 4 + 3] > ALPHA_OPAQUE_THRESHOLD) return true;
      return false;
    };
    let first = 0;
    while (first < ch && !rowHasSubject(first)) first++;
    if (first >= ch) return { top: 0, bottom: 0 };
    let last = ch - 1;
    while (last > first && !rowHasSubject(last)) last--;
    return { top: first / ch, bottom: (ch - 1 - last) / ch };
  } catch {
    return { top: 0, bottom: 0 };
  }
};

/**
 * Renders up to 3 presenter PNGs side-by-side, scaled down and horizontally
 * overlapped so a 3-presenter team sits snugly inside the hero / card. When
 * only one slot is populated the layout naturally renders a single, full-size
 * cutout. Container positioning is left to the parent (`.hero-presenter`,
 * player card, schedule row, …).
 */
const PresenterStack = ({ slots, className = '', imgClassName = '', 'data-testid': dataTestId }) => {
  const n = slots.length;
  if (!n) return null;
  return (
    <div
      className={`presenter-stack ${className}`.trim()}
      data-count={n}
      data-testid={dataTestId}
    >
      {slots.map((url, i) => (
        <img
          key={url + i}
          src={url}
          alt=""
          draggable={false}
          decoding="async"
          /* Match the probe's CORS mode so the browser can reuse the
             cached response from the alpha-ratio probe instead of
             issuing a second network request. */
          crossOrigin="anonymous"
          className={`presenter-stack-img ${imgClassName}`}
          /* Fade in once decoded instead of popping in half-drawn. */
          style={{ opacity: 0, transition: 'opacity 350ms ease' }}
          onLoad={(e) => {
            const el = e.currentTarget;
            const { top, bottom } = measureSubject(el);
            el.style.setProperty('--tp', top);
            el.style.setProperty('--bp', bottom);
            el.style.opacity = '1';
          }}
        />
      ))}
    </div>
  );
};

export default PresenterStack;
