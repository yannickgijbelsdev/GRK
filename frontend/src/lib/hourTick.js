import { useEffect, useRef } from 'react';

// Programmes change on the full hour. Right after every full hour the site
// refreshes everything at once (presenters, show name, now playing, the
// schedule, "Hierna", the floating player and the header) instead of
// waiting for each part's own polling interval.
//
// Clara itself updates its live data about once a minute, so the refresh
// fires a few times just after the hour to catch the change as soon as it
// is there: at :00:03, :00:25 and :01:10.
export const HOUR_EVENT = 'grk:hour';
const EVENT = HOUR_EVENT;
const OFFSETS_MS = [3000, 25000, 70000];

let timers = [];
const schedule = () => {
  if (typeof window === 'undefined') return;
  timers.forEach(clearTimeout);
  const now = Date.now();
  const nextHour = Math.ceil((now + 1) / 3600000) * 3600000;
  timers = OFFSETS_MS.map((off) => setTimeout(() => {
    window.dispatchEvent(new Event(EVENT));
  }, nextHour + off - now));
  // Plan the next hour once this one's refreshes are done.
  timers.push(setTimeout(schedule, nextHour + OFFSETS_MS[OFFSETS_MS.length - 1] + 1000 - now));
};
let started = false;
export const startHourTicks = () => {
  if (started || typeof window === 'undefined') return;
  started = true;
  schedule();
  // Timers can be paused while a laptop sleeps or a tab is in the
  // background: re-plan, and catch up if an hour passed meanwhile.
  let lastHour = Math.floor(Date.now() / 3600000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    const h = Math.floor(Date.now() / 3600000);
    if (h !== lastHour) window.dispatchEvent(new Event(EVENT));
    lastHour = h;
    schedule();
  });
  window.addEventListener(EVENT, () => { lastHour = Math.floor(Date.now() / 3600000); });
};

/** Start of the current hour (ms), e.g. to tell whether cached data is from before it. */
export const currentHourStart = () => Math.floor(Date.now() / 3600000) * 3600000;

/** Run `fn` right after every full hour. */
export const useOnHour = (fn) => {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    startHourTicks();
    const h = () => ref.current();
    window.addEventListener(EVENT, h);
    return () => window.removeEventListener(EVENT, h);
  }, []);
};
