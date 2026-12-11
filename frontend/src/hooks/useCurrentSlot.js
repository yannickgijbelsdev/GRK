import { useDateSchedule } from './useSchedule';

const DAY_IDS = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
const toMinutes = (t) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(t || '');
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
const fmtSlot = (t) => (t || '').slice(0, 5);
const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// Time slot ("18:00 – 20:00") of the show that is on air right now.
export const useCurrentSlot = () => {
  const now = new Date();
  const { shows } = useDateSchedule(todayIso(), DAY_IDS[now.getDay()]);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const cur = shows.find((s) => {
    const a = toMinutes(s.start_time);
    let b = toMinutes(s.end_time);
    if (a == null || b == null) return false;
    if (b <= a) b += 24 * 60;
    return nowMin >= a && nowMin < b;
  });
  return cur ? `${fmtSlot(cur.start_time)} – ${fmtSlot(cur.end_time)}` : '';
};

export default useCurrentSlot;

// The next show today (after the current one), with its time slot.
export const useNextShow = () => {
  const now = new Date();
  const { shows } = useDateSchedule(todayIso(), DAY_IDS[now.getDay()]);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const next = shows.find((s) => {
    const a = toMinutes(s.start_time);
    return a != null && a > nowMin;
  });
  return next ? { ...next, slot: `${fmtSlot(next.start_time)} – ${fmtSlot(next.end_time)}` } : null;
};
