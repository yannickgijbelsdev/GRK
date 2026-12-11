// Album covers via the iTunes Search API, shared by the whole site.
//
// One cache in localStorage for everything (the player, "Net gedraaid", the
// programme playlists). Only real answers are stored:
//  * found  → the artwork URL, kept for good;
//  * not found on iTunes → a miss, retried after a day;
//  * errors / rate limiting (HTTP 403/429, offline) → NOT stored, so the
//    cover is simply tried again later instead of staying blank forever.
// Lookups go through a small queue so a long playlist can't trip iTunes'
// rate limit.

const KEY = 'grk-cover-cache-v2';
const MISS_TTL = 24 * 60 * 60 * 1000;
const MAX_PARALLEL = 2;

let cache = null;
const load = () => {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { cache = {}; }
  // The old cache stored failures as "" forever; it is no longer read.
  try { localStorage.removeItem('grk-cover-cache'); } catch { /* noop */ }
  return cache;
};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* quota */ } };

export const coverKey = (artist, title) => `${(artist || '').toLowerCase()}|${(title || '').toLowerCase()}`;

const upscale = (url) => (url ? url.replace(/\/\d+x\d+(bb)?(-[0-9]+)?\.(jpg|png)/i, '/600x600bb.jpg') : '');

/** Cached artwork URL for a track, or '' when not (yet) known. */
export const cachedCover = (artist, title) => {
  const v = load()[coverKey(artist, title)];
  return typeof v === 'string' ? v : '';
};

const knownMiss = (k) => {
  const v = load()[k];
  return v && typeof v === 'object' && Date.now() - (v.m || 0) < MISS_TTL;
};

const inflight = new Map();
const queue = [];
let active = 0;
const pump = () => {
  while (active < MAX_PARALLEL && queue.length) {
    const job = queue.shift();
    active += 1;
    job().finally(() => { active -= 1; pump(); });
  }
};
const enqueue = (fn, priority) => new Promise((resolve) => {
  const job = () => fn().then(resolve, () => resolve(''));
  if (priority) queue.unshift(job); else queue.push(job);
  pump();
});

/**
 * Resolve the cover for a track. `priority` puts it at the front of the
 * queue (the song playing now, the previous song in the player).
 */
export const fetchCover = (artist, title, { priority = false } = {}) => {
  if (!title) return Promise.resolve('');
  const k = coverKey(artist, title);
  const hit = cachedCover(artist, title);
  if (hit) return Promise.resolve(hit);
  if (knownMiss(k)) return Promise.resolve('');
  if (inflight.has(k)) return inflight.get(k);

  const term = encodeURIComponent([artist, title].filter(Boolean).join(' '));
  const p = enqueue(async () => {
    const r = await fetch(`https://itunes.apple.com/search?term=${term}&entity=song&limit=1`, { cache: 'no-store' });
    if (!r.ok) return ''; // rate limited / server error: try again another time
    const data = await r.json();
    const res = (data.results && data.results[0]) || null;
    const url = res ? upscale(res.artworkUrl100 || res.artworkUrl60 || '') : '';
    load()[k] = url || { m: Date.now() };
    save();
    return url;
  }, priority).finally(() => inflight.delete(k));
  inflight.set(k, p);
  return p;
};
