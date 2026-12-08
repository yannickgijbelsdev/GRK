import { useEffect, useRef, useState } from 'react';
import { useDaySchedule } from './useSchedule';
import { safeHttpUrl } from '../lib/sanitize';

const VIDEO_API = 'https://clr.koodh.com/api/videos/public/show';

// Pull the first iframe src out of an embed_html snippet so we can mount a
// real <iframe src="..."> element (which React diff-compares stably by
// string) instead of re-setting innerHTML on every parent re-render.
const extractIframeSrc = (html) => {
  if (!html || typeof html !== 'string') return '';
  const m = /<iframe[^>]+src=["']([^"']+)["']/i.exec(html);
  return m ? m[1] : '';
};

const DAY_MAP = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
// Resolve the weekday in Europe/Brussels so visitors in UTC (and server-side
// renders) still see the correct schedule after local midnight.
const dayIdNow = () => {
  const weekday = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Brussels',
    weekday: 'long',
  }).format(new Date()).toLowerCase();
  const map = {
    sunday: 'zondag', monday: 'maandag', tuesday: 'dinsdag', wednesday: 'woensdag',
    thursday: 'donderdag', friday: 'vrijdag', saturday: 'zaterdag',
  };
  return map[weekday] || DAY_MAP[new Date().getDay()];
};

// Convert "HH:MM" → minutes-since-midnight in the Europe/Brussels timezone.
const parseHM = (s) => {
  if (!s) return null;
  const m = /^(\d{1,2}):(\d{2})/.exec(s);
  if (!m) return null;
  return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
};

const minutesNowInBrussels = () => {
  const parts = new Intl.DateTimeFormat('nl-NL', {
    timeZone: 'Europe/Brussels',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const h = parseInt(parts.find((p) => p.type === 'hour')?.value || '0', 10);
  const m = parseInt(parts.find((p) => p.type === 'minute')?.value || '0', 10);
  return h * 60 + m;
};

const findCurrentShowId = (shows) => {
  if (!Array.isArray(shows) || !shows.length) return null;
  const now = minutesNowInBrussels();
  for (const s of shows) {
    const start = parseHM(s.start_time);
    const end = parseHM(s.end_time);
    if (start == null || end == null) continue;
    // Handle shows that wrap past midnight (end < start).
    const within = end > start ? now >= start && now < end : now >= start || now < end;
    if (within) return s.id || null;
  }
  return null;
};

/**
 * Returns a video descriptor for the show currently on-air, or null when no
 * livestream is configured. Result shape:
 *   { embedUrl: string|null, embedHtml: string, platform: string }
 */
export const useShowVideo = () => {
  const day = dayIdNow();
  const { shows } = useDaySchedule(day);
  const [video, setVideo] = useState(null);
  const seenIdRef = useRef('');

  useEffect(() => {
    const showId = findCurrentShowId(shows);
    let cancelled = false;
    const fetchVideo = async () => {
      // No show ⇒ definitively clear the video state.
      if (!showId) { seenIdRef.current = ''; setVideo(null); return; }
      // Show changed ⇒ clear the previous video so we don't briefly show the
      // wrong stream. Same show ⇒ keep the last known video visible while we
      // re-fetch; this prevents the iframe from unmounting/reloading on
      // transient network hiccups every 60s.
      if (seenIdRef.current !== showId) {
        seenIdRef.current = showId;
        setVideo(null);
      }
      try {
        const r = await fetch(`${VIDEO_API}/${encodeURIComponent(showId)}`, { cache: 'no-store' });
        if (!r.ok) return; // keep last state on transient failure
        const data = await r.json();
        if (cancelled) return;
        // The clr.koodh.com response exposes the embed in several shapes.
        // Prefer the explicit embed_code (direct URL), then an iframe src
        // extracted from embed_html at either top-level or nested under
        // `endpoint`. We purposely avoid dangerouslySetInnerHTML so the
        // iframe DOM node stays stable across re-renders — otherwise every
        // parent state change would recreate the iframe and the live
        // stream would reconnect from scratch.
        const rawUrl = data?.embed_code || '';
        const htmlTop = data?.embed_html || '';
        const htmlNested = data?.endpoint?.embed_html || data?.endpoint?.embed_code || '';
        const url = safeHttpUrl(
          rawUrl || extractIframeSrc(htmlTop) || extractIframeSrc(htmlNested) || '',
          { httpsOnly: true },
        );
        if (!url) { setVideo(null); return; }
        setVideo((prev) => {
          // Only replace the video object when something meaningful changed —
          // otherwise React sees the same reference and skips a re-render,
          // which keeps the iframe DOM node stable (no reload on scroll).
          if (prev && prev.embedUrl === url) {
            return prev;
          }
          return {
            embedUrl: url,
            platform: data?.platform || 'iframe',
            title: data?.show_title || '',
          };
        });
      } catch {
        // Network error ⇒ keep last known state, do NOT clear the iframe.
      }
    };
    fetchVideo();
    // Refresh every 60s to catch newly-added livestreams mid-show.
    const id = setInterval(fetchVideo, 60 * 1000);
    return () => { cancelled = true; clearInterval(id); };
  }, [shows]);

  return video;
};
