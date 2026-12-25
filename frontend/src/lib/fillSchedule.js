// Hours without a programme in Clara are "the feelgood station": non-stop
// music. Showing them as blocks of their own gives those hours a place on
// the programme page too, including the songs that were played.
export const FILLER_NAME = 'the feelgood station';

const DAY = 24 * 60;
// Clara often ends a show at 23:59 or starts one at 00:01; not a real gap.
const MIN_GAP = 5;

const toMinutes = (t) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(t || '');
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
const toClock = (min) => {
  const m = min % DAY; // midnight at the end of the day is "00:00"
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

/** One day's shows, sorted by start time, with every empty stretch filled in. */
export const fillSchedule = (shows) => {
  const timed = shows
    .map((show) => {
      const start = toMinutes(show.start_time);
      let end = toMinutes(show.end_time);
      if (start != null && end != null && end <= start) end = DAY; // runs to or past midnight
      return { show, start, end };
    })
    .sort((a, b) => (a.start ?? 0) - (b.start ?? 0));

  const out = [];
  let covered = 0; // everything before this minute has a programme
  const fillUntil = (until) => {
    if (until - covered < MIN_GAP) return;
    out.push({
      filler: true,
      show_name: FILLER_NAME,
      presenter_names: '',
      start_time: toClock(covered),
      end_time: toClock(until),
    });
  };
  timed.forEach(({ show, start, end }) => {
    if (start != null && end != null) {
      fillUntil(start);
      covered = Math.max(covered, end);
    }
    out.push(show);
  });
  fillUntil(DAY);
  return out;
};
