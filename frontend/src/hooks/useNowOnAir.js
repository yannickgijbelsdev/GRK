import { HOUR_EVENT, startHourTicks } from '../lib/hourTick';
import { useEffect, useMemo, useRef, useState } from 'react';
import { sentenceCase } from '../lib/text';
import { cachedCover, coverKey, fetchCover, subscribeCovers } from '../lib/covers';

const NOW_JSON_URL = 'https://clr.koodh.com/api/rds/grk/now-playing';
const SHOW_URL = 'https://clr.koodh.com/api/rds/grk/live.json';
const PRESENTER_URL = 'https://clr.koodh.com/api/rds/grk/presenter.json';
const PRESENTER_IMAGE_RAW = 'https://clr.koodh.com/api/rds/grk/image.jpg';
// The raw URL 302-redirects to an object-storage host that doesn't send CORS
// headers, so the browser refuses to render it (ERR_BLOCKED_BY_RESPONSE
// .NotSameSite). Routing through images.weserv.nl follows the redirect on the
// server side and re-serves the bytes with permissive CORS headers.
const PRESENTER_IMAGE_URL =
  'https://images.weserv.nl/?url=' + encodeURIComponent('clr.koodh.com/api/rds/grk/image.jpg');

// Load an image and inspect it: returns true only if the image loads AND
// it is not (almost) entirely transparent. The presenter API occasionally
// serves a fully transparent PNG when no presenter art is published yet —
// in that case we want the hero to fall back to the vinyl record.
const probeCache = new Map(); // url → boolean
const ALPHA_OPAQUE_THRESHOLD = 32;     // any pixel with alpha > 32 counts
const OPAQUE_PIXEL_RATIO_MIN = 0.02;   // need >2% opaque pixels to keep it
const probeImage = (url) => {
  if (probeCache.has(url)) return Promise.resolve(probeCache.get(url));
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onerror = () => { probeCache.set(url, false); resolve(false); };
    img.onload = () => {
      try {
        const w = img.naturalWidth, h = img.naturalHeight;
        // Tiny placeholder images (e.g. the 1×1 transparent PNG the origin
        // serves when no presenter is attached to the show) → treat as
        // "no image" so the hero can fall back to the vinyl record.
        if (!w || !h || (w < 32 && h < 32)) { probeCache.set(url, false); return resolve(false); }
        // Downsample for cheap analysis (max 64×64).
        const scale = Math.min(64 / w, 64 / h, 1);
        const cw = Math.max(1, Math.round(w * scale));
        const ch = Math.max(1, Math.round(h * scale));
        const canvas = document.createElement('canvas');
        canvas.width = cw; canvas.height = ch;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, cw, ch);
        const { data } = ctx.getImageData(0, 0, cw, ch);
        let opaque = 0;
        const total = data.length / 4;
        for (let i = 3; i < data.length; i += 4) {
          if (data[i] > ALPHA_OPAQUE_THRESHOLD) opaque++;
        }
        const ratio = opaque / total;
        const ok = ratio >= OPAQUE_PIXEL_RATIO_MIN;
        probeCache.set(url, ok);
        resolve(ok);
      } catch {
        // CORS-tainted canvas → treat the image as usable (it did load).
        probeCache.set(url, true);
        resolve(true);
      }
    };
    img.src = url;
  });
};
const HISTORY_KEY = 'grk-recent-tracks';
const HISTORY_LIMIT = 2000;
const HISTORY_MAX_AGE_MS = 28 * 24 * 60 * 60 * 1000; // 28 days

const fetchJson = async (url) => {
  try {
    const sep = url.includes('?') ? '&' : '?';
    const r = await fetch(`${url}${sep}_=${Date.now()}`, { cache: 'no-store' });
    if (!r.ok) return null;
    return await r.json();
  } catch { return null; }
};

const fetchText = async (url) => {
  try {
    const sep = url.includes('?') ? '&' : '?';
    const r = await fetch(`${url}${sep}_=${Date.now()}`, { cache: 'no-store' });
    if (!r.ok) return '';
    return (await r.text()).trim();
  } catch { return ''; }
};

// New clr.koodh.com endpoints wrap the value in { value, list, ... }.
// Accept either a string field (.value) or fall back to the first list entry.
const fetchValue = async (url) => {
  const json = await fetchJson(url);
  if (!json) return '';
  if (typeof json.value === 'string' && json.value.trim()) return json.value.trim();
  if (Array.isArray(json.list) && json.list.length) return String(json.list[0] || '').trim();
  return '';
};

const parseTrack = (raw) => {
  if (!raw) return { artist: '', title: '' };
  const idx = raw.indexOf(' - ');
  if (idx > 0) return { artist: raw.slice(0, idx).trim(), title: raw.slice(idx + 3).trim() };
  return { artist: '', title: raw };
};

// -------- localStorage helpers --------
const loadJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const v = JSON.parse(raw);
    return v == null ? fallback : v;
  } catch { return fallback; }
};
const saveJson = (key, val) => {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* quota etc. */ }
};

// -------- history (shared across hook instances) --------
const historyListeners = new Set();
let cachedHistory = null;

const pruneHistory = (list) => {
  const cutoff = Date.now() - HISTORY_MAX_AGE_MS;
  return list
    .filter((e) => {
      const t = new Date(e.time).getTime();
      return Number.isFinite(t) && t >= cutoff;
    })
    .slice(0, HISTORY_LIMIT);
};

const getHistory = () => {
  if (cachedHistory === null) {
    const raw = loadJson(HISTORY_KEY, []);
    cachedHistory = Array.isArray(raw) ? pruneHistory(raw) : [];
  }
  return cachedHistory;
};

const setHistoryAndNotify = (next) => {
  cachedHistory = next;
  saveJson(HISTORY_KEY, next);
  historyListeners.forEach((l) => l(next));
};

const pushHistory = (entry) => {
  const list = getHistory();
  const next = pruneHistory([entry, ...list]);
  setHistoryAndNotify(next);
};

const updateLatestCover = (artist, title, cover) => {
  const list = getHistory();
  if (!list.length) return;
  const top = list[0];
  if ((top.artist || '') === (artist || '') && (top.title || '') === (title || '') && !top.cover) {
    const next = [{ ...top, cover }, ...list.slice(1)];
    setHistoryAndNotify(next);
  }
};

// -------- cover art lookup (iTunes Search API, no key needed) --------
// Background cover backfill — walks the history and fetches iTunes artwork
// for any entry that is still missing a cover. Runs up to 4 lookups in
// parallel so bigger playlists get filled in quickly.
let backfillActive = false;
const backfillMissingCovers = async () => {
  if (backfillActive) return;
  backfillActive = true;
  const attempted = new Set();
  try {
    while (true) {
      const list = getHistory();
      // Collect unique artist|title keys that still need a cover.
      const targets = [];
      const seen = new Set();
      for (const e of list) {
        if (e.cover || !e.title) continue;
        const k = coverKey(e.artist, e.title);
        if (attempted.has(k) || seen.has(k)) continue;
        seen.add(k);
        targets.push({ artist: e.artist, title: e.title, key: k });
        if (targets.length >= 4) break;
      }
      if (!targets.length) break;
      targets.forEach((t) => attempted.add(t.key));

      // Fetch this batch in parallel.
      const results = await Promise.all(
        targets.map(async (t) => ({ key: t.key, url: await fetchCover(t.artist, t.title) }))
      );

      // Apply all covers in one go.
      const next = getHistory().map((e) => {
        if (e.cover) return e;
        const match = results.find((r) => r.key === coverKey(e.artist, e.title));
        return match && match.url ? { ...e, cover: match.url } : e;
      });
      setHistoryAndNotify(next);
    }
  } finally {
    backfillActive = false;
  }
};

export const useNowOnAir = (intervalMs = 10000) => {
  const [show, setShow] = useState('');
  const [presenter, setPresenter] = useState({ name: '', image: '', checked: false });
  const [track, setTrack] = useState({ artist: '', title: '', startedAt: null, cover: '' });
  const [history, setHistory] = useState(getHistory());
  const prevKeyRef = useRef('');
  const coverRef = useRef('');

  // A cover found in another window (or by the playlist lookups) for the
  // song playing now: show it straight away.
  useEffect(() => subscribeCovers(() => {
    setTrack((t) => {
      if (t.cover || !t.title) return t;
      const c = cachedCover(t.artist, t.title);
      if (!c) return t;
      coverRef.current = c;
      return { ...t, cover: c };
    });
  }), []);

  useEffect(() => {
    const listener = (next) => setHistory(next);
    historyListeners.add(listener);
    // Prune on mount in case stored data is old
    const pruned = pruneHistory(getHistory());
    if (pruned.length !== cachedHistory.length) setHistoryAndNotify(pruned);

    // Seed + keep merging the server-side rolling history into our local
    // history so that gaps caused by tab-closures get filled in automatically.
    let cancelled = false;
    const minuteKey = (e) => {
      const t = new Date(e.time || 0).getTime();
      return `${e.artist || ''}|${e.title || ''}|${Math.floor(t / 60000)}`;
    };
    const mergeRemote = async () => {
      try {
        const base = process.env.REACT_APP_BACKEND_URL || '';
        const r = await fetch(`${base}/api/now-playing/recent`, { cache: 'no-store' });
        if (!r.ok || cancelled) return;
        const json = await r.json();
        const remote = Array.isArray(json.tracks) ? json.tracks : [];
        if (!remote.length) return;
        const list = getHistory();
        const byKey = new Map();
        for (const e of list) byKey.set(minuteKey(e), e);
        let added = 0;
        for (const e of remote) {
          const k = minuteKey(e);
          if (!byKey.has(k)) {
            // Reuse any cached iTunes cover for this artist/title so freshly
            // seeded remote tracks don't render as empty vinyls.
            const cached = cachedCover(e.artist, e.title);
            byKey.set(k, { ...e, cover: cached });
            added++;
          }
        }
        if (!added) return;
        const merged = pruneHistory(
          Array.from(byKey.values()).sort(
            (a, b) => new Date(b.time || 0).getTime() - new Date(a.time || 0).getTime()
          )
        );
        setHistoryAndNotify(merged);
        backfillMissingCovers();
      } catch { /* offline ok */ }
    };
    mergeRemote();
    backfillMissingCovers();
    const seedInterval = setInterval(mergeRemote, 60 * 1000);
    const onVis = () => { if (document.visibilityState === 'visible') mergeRemote(); };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      cancelled = true;
      clearInterval(seedInterval);
      document.removeEventListener('visibilitychange', onVis);
      historyListeners.delete(listener);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    // Remember the last show/presenter context so we can detect changes and
    // bust the presenter-image cache only when one of them actually changes.
    let lastShowKey = '';
    let lastImageBust = '';

    const tick = async () => {
      const [data, showText, presenterText] = await Promise.all([
        fetchJson(NOW_JSON_URL),
        fetchValue(SHOW_URL),
        fetchValue(PRESENTER_URL),
      ]);
      if (cancelled) return;
      if (showText) setShow(showText);

      // When the show or presenter name changes, refresh the presenter image
      // by appending a cache-buster. While they stay the same, keep the URL
      // stable so React doesn't remount the <img> (and we don't flicker).
      const nextShowKey = `${showText}|${presenterText}`;
      if (nextShowKey !== lastShowKey) {
        lastShowKey = nextShowKey;
        lastImageBust = String(Date.now());
      }

      // No presenter → skip the image entirely, no matter what the API image
      // endpoint returns. Prevents a leftover default image from being shown
      // while the show has no host attached.
      let nextImage = '';
      if (presenterText) {
        const candidateUrl = lastImageBust
          ? `${PRESENTER_IMAGE_URL}?v=${lastImageBust}`
          : PRESENTER_IMAGE_URL;
        const probed = await probeImage(candidateUrl);
        if (cancelled) return;
        if (probed) nextImage = candidateUrl;
      }

      setPresenter((prev) => {
        const nextName = presenterText || '';
        if (prev.name === nextName && prev.image === nextImage && prev.checked) return prev;
        return { name: nextName, image: nextImage, checked: true };
      });

      if (!data) return;
      const raw = data.original_song_title || data.song_title || data.raw_song_title || '';
      let parsed = parseTrack(raw);
      // Station "filler" track: API reports the station tagline as the track.
      // Treat that as a non-song slot — artist = GRK, title = the feelgood station,
      // and let the GRK logo serve as cover (we skip the iTunes lookup).
      const isStationFiller = !parsed.artist && /feelgood\s*station/i.test(parsed.title);
      if (isStationFiller) {
        parsed = { artist: 'GRK', title: 'the feelgood station' };
      }
      const startedAt = data.song_started_at ? new Date(data.song_started_at) : new Date();
      const key = `${parsed.artist}|${parsed.title}|${data.song_started_at || ''}`;

      if (key === prevKeyRef.current) {
        // Same song: if its cover failed to load before, try again (a
        // rate-limited lookup is not remembered, so this picks it up).
        if (!isStationFiller && !coverRef.current) {
          const again = await fetchCover(parsed.artist, parsed.title, { priority: true });
          if (cancelled || prevKeyRef.current !== key || !again) return;
          coverRef.current = again;
          setTrack((t) => ({ ...t, cover: again }));
          updateLatestCover(parsed.artist, parsed.title, again);
        }
        return;
      }
      prevKeyRef.current = key;
      coverRef.current = '';

      setTrack({ ...parsed, startedAt, cover: '' });

      // Determine the current show name & host for this entry (live API only — no schedule fallback)
      const showName = (showText || show || '').trim();
      const hostName = (presenterText || '').trim();

      // Push to history (skip duplicate of last entry, even if cover/show differ).
      // Don't pollute the "Gedraaid" log with the station filler track.
      if (parsed.title && !isStationFiller) {
        const list = getHistory();
        const last = list[0];
        if (!last || last.artist !== parsed.artist || last.title !== parsed.title) {
          pushHistory({
            ...parsed,
            time: startedAt.toISOString(),
            cover: '',
            show: showName,
            host: hostName,
          });
        }
        // Browser-side reporter: the production pod can't reach clr.koodh.com
        // (egress firewall), so each visitor's tab forwards the freshly-seen
        // track to our backend. Idempotent on key, so duplicate reports from
        // multiple users are safe.
        if (process.env.REACT_APP_ENABLE_TRACK_RELAY === 'true') try {
          const base = process.env.REACT_APP_BACKEND_URL || '';
          fetch(`${base}/api/now-playing/report`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            cache: 'no-store',
            keepalive: true,
            body: JSON.stringify({
              artist: parsed.artist,
              title: parsed.title,
              started_at: data.song_started_at || startedAt.toISOString(),
              show: showName,
              host: hostName,
            }),
          }).catch(() => {});
        } catch { /* fire-and-forget */ }
      }

      // Fetch cover, then update both live track + latest history entry.
      // Skip for the station-filler track — we want the GRK logo to show.
      if (isStationFiller) return;
      const cover = await fetchCover(parsed.artist, parsed.title, { priority: true });
      if (cancelled) return;
      if (prevKeyRef.current === key) {
        coverRef.current = cover;
        setTrack((t) => ({ ...t, cover }));
      }
      if (cover) updateLatestCover(parsed.artist, parsed.title, cover);
    };

    tick();
    const id = setInterval(tick, intervalMs);
    // Full hour: refresh right away (new programme).
    startHourTicks();
    const onHour = () => tick();
    window.addEventListener(HOUR_EVENT, onHour);
    const onVis = () => { if (document.visibilityState === 'visible') tick(); };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelled = true;
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener(HOUR_EVENT, onHour);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intervalMs]);

  // All-caps strings from the RDS feed are shown in sentence case.
  return useMemo(() => ({
    show: sentenceCase(show),
    presenter: { ...presenter, name: sentenceCase(presenter.name) },
    track: { ...track, artist: sentenceCase(track.artist), title: sentenceCase(track.title) },
    history: (history || []).map((t) => ({ ...t, artist: sentenceCase(t.artist), title: sentenceCase(t.title) })),
  }), [show, presenter, track, history]);
};
