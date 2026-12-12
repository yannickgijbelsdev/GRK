import { HOUR_EVENT, startHourTicks } from '../lib/hourTick';
import { useEffect, useMemo, useRef, useState } from 'react';
import { sentenceCase } from '../lib/text';
import { cachedCover, coverKey, fetchCover, subscribeCovers } from '../lib/covers';

// Server-side source of truth for "Gedraaid". The FastAPI backend runs a
// 10s poller against clr.koodh.com and persists every new track to Mongo,
// so this list is complete regardless of whether any browser is open.
// The browser is only used to enrich covers via the iTunes Search API
// (no key required); that enrichment is cached in localStorage per
// artist|title so we don't re-hit iTunes for songs we've already resolved.

const REFRESH_MS = 30 * 1000;
// Only the most recent tracks get covers looked up (that's what is shown).
const COVER_LOOKUPS = 30;

export const useRecentPlays = () => {
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const backfillingRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const enrich = (list) => {
      let changed = false;
      const next = list.map((t) => {
        if (t.cover) return t;
        const cached = cachedCover(t.artist, t.title);
        if (!cached) return t;
        changed = true;
        return { ...t, cover: cached };
      });
      return changed ? next : list;
    };

    const backfillCovers = async (list) => {
      if (backfillingRef.current) return;
      backfillingRef.current = true;
      try {
        const attempted = new Set();
        // Loop until no more missing covers this session
        // eslint-disable-next-line no-constant-condition
        while (true) {
          const targets = [];
          const seen = new Set();
          const source = (list && list.length ? list : tracks).slice(0, COVER_LOOKUPS);
          for (const t of source) {
            if (t.cover || !t.title) continue;
            const k = coverKey(t.artist, t.title);
            if (attempted.has(k) || seen.has(k)) continue;
            seen.add(k);
            targets.push({ artist: t.artist, title: t.title, key: k });
            if (targets.length >= 4) break;
          }
          if (!targets.length) break;
          targets.forEach((t) => attempted.add(t.key));
          const results = await Promise.all(
            targets.map(async (t, i) => ({ key: t.key, url: await fetchCover(t.artist, t.title, { priority: i < 2 }) }))
          );
          if (cancelled) return;
          setTracks((current) => current.map((t) => {
            if (t.cover) return t;
            const match = results.find((r) => r.key === coverKey(t.artist, t.title));
            return match && match.url ? { ...t, cover: match.url } : t;
          }));
          list = null; // subsequent iterations pull from state
        }
      } finally {
        backfillingRef.current = false;
      }
    };

    const load = async () => {
      try {
        const base = process.env.REACT_APP_BACKEND_URL || '';
        const r = await fetch(`${base}/api/now-playing/recent`, { cache: 'no-store' });
        if (!r.ok || cancelled) return;
        const json = await r.json();
        const remote = Array.isArray(json.tracks) ? json.tracks : [];
        const enriched = enrich(remote);
        if (cancelled) return;
        setTracks(enriched);
        setLoading(false);
        backfillCovers(enriched);
      } catch { /* keep last successful list */ }
    };

    load();
    // Covers found elsewhere (another window, the now-playing lookup) show
    // up here right away instead of after a reload.
    const unsubscribe = subscribeCovers(() => {
      if (!cancelled) setTracks((current) => enrich(current));
    });
    const id = setInterval(load, REFRESH_MS);
    const onVis = () => { if (document.visibilityState === 'visible') load(); };
    // Full hour: refresh right away (new programme).
    startHourTicks();
    window.addEventListener(HOUR_EVENT, load);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelled = true;
      unsubscribe();
      window.removeEventListener(HOUR_EVENT, load);
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cased = useMemo(
    () => tracks.map((t) => ({ ...t, artist: sentenceCase(t.artist), title: sentenceCase(t.title) })),
    [tracks],
  );
  return { tracks: cased, loading };
};
