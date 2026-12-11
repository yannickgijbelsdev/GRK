import React, { useMemo, useState } from 'react';
import { Music2, ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import SEO from '../components/SEO';
import { useDateSchedule } from '../hooks/useSchedule';
import { Calendar } from '../components/ui/calendar';
import PresenterStack, { usePresenterSlots } from '../components/PresenterStack';
import ShowPlaylist from '../components/ShowPlaylist';
import { useRecentPlays } from '../hooks/useRecentPlays';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from '../components/ui/popover';

// Map between Dutch UI labels and the API path used by clr.koodh.com.
// GRK publishes a fixed weekly schedule (same shows every week), so the
// per-day endpoint keyed on the Dutch weekday name is our source of truth.
// Navigation lets the visitor skim up to ±28 days around today while the
// shown schedule remains the recurring weekly programming.
const WEEKDAYS = [
  { id: 'maandag',   label: 'Maandag', short: 'Ma',   dowMon: 0 },
  { id: 'dinsdag',   label: 'Dinsdag', short: 'Di',   dowMon: 1 },
  { id: 'woensdag',  label: 'Woensdag', short: 'Wo',  dowMon: 2 },
  { id: 'donderdag', label: 'Donderdag', short: 'Do', dowMon: 3 },
  { id: 'vrijdag',   label: 'Vrijdag', short: 'Vr',   dowMon: 4 },
  { id: 'zaterdag',  label: 'Zaterdag', short: 'Za',  dowMon: 5 },
  { id: 'zondag',    label: 'Zondag', short: 'Zo',    dowMon: 6 },
];
const DAY_IDS = WEEKDAYS.map((d) => d.id);
// Hard cap: visitors can jump up to 28 days backward and 28 days forward
// relative to today. Any attempt to go further is clamped by `clampDate`.
const MAX_DAY_OFFSET = 28;

// Local midnight for a date (strips time, uses browser TZ which is what
// visitors expect for "today").
const atMidnight = (d) => {
  const c = new Date(d);
  c.setHours(0, 0, 0, 0);
  return c;
};

const addDays = (d, n) => {
  const c = atMidnight(d);
  c.setDate(c.getDate() + n);
  return c;
};

const diffDays = (a, b) => Math.round((atMidnight(a) - atMidnight(b)) / 86400000);

const todayMidnight = () => atMidnight(new Date());

const clampDate = (d) => {
  const diff = diffDays(d, todayMidnight());
  if (diff > MAX_DAY_OFFSET) return addDays(todayMidnight(), MAX_DAY_OFFSET);
  if (diff < -MAX_DAY_OFFSET) return addDays(todayMidnight(), -MAX_DAY_OFFSET);
  return atMidnight(d);
};

// Monday of the week containing `date` (local midnight).
const mondayOf = (date) => {
  const d = atMidnight(date);
  const dow = d.getDay(); // 0=Sun..6=Sat
  const daysSinceMon = (dow + 6) % 7; // Mon=0..Sun=6
  d.setDate(d.getDate() - daysSinceMon);
  return d;
};

const dayIdFor = (date) => DAY_IDS[(date.getDay() + 6) % 7]; // Mon=0..Sun=6

const fmtTime = (t) => (t || '').slice(0, 5).replace(/^0/, ''); // "08:00" → "8:00"

const toMinutes = (t) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(t || '');
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

// Start/end of a show on a given calendar day as Date objects.
const showWindow = (s, day) => {
  const a = toMinutes(s.start_time);
  let b = toMinutes(s.end_time);
  if (a == null || b == null) return null;
  if (b <= a) b += 24 * 60; // runs past midnight
  const start = new Date(day);
  start.setMinutes(a);
  const end = new Date(day);
  end.setMinutes(b);
  return { start, end };
};

// 'live' | 'past' | 'upcoming'
const showStatus = (win, now) => {
  if (!win) return 'upcoming';
  if (now >= win.start && now < win.end) return 'live';
  return now >= win.end ? 'past' : 'upcoming';
};

const fmtDayDate = (date) => {
  try {
    return new Intl.DateTimeFormat('nl-NL', {
      day: 'numeric',
      month: 'long',
    }).format(date);
  } catch {
    return '';
  }
};

const fmtDayWithWeekday = (date) => {
  try {
    const s = new Intl.DateTimeFormat('nl-NL', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(date);
    return s.charAt(0).toUpperCase() + s.slice(1);
  } catch {
    return '';
  }
};

const fmtWeekRange = (monday) => {
  const sunday = addDays(monday, 6);
  try {
    const dfShort = new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'long' });
    const dfLong = new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
    const sameMonth = monday.getMonth() === sunday.getMonth() && monday.getFullYear() === sunday.getFullYear();
    if (sameMonth) {
      return `${monday.getDate()} – ${dfLong.format(sunday)}`;
    }
    const sameYear = monday.getFullYear() === sunday.getFullYear();
    return sameYear
      ? `${dfShort.format(monday)} – ${dfLong.format(sunday)}`
      : `${dfLong.format(monday)} – ${dfLong.format(sunday)}`;
  } catch {
    return '';
  }
};

const fmtDateIso = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const ScheduleRowPresenter = ({ show }) => {
  // Schedule rows show the presenter in a ~100-220px wide slot, so 384w
  // via weserv is plenty crisp on retina while being ~5× smaller than
  // the raw PNG — and critical for perceived snappiness: the probe
  // thumbnail *is* the display asset, so once probing finishes the <img>
  // renders instantly from browser cache instead of waiting on a second
  // (larger) download.
  const liveSlots = usePresenterSlots(
    show?.id ? `https://clr.koodh.com/api/rds/show/${show.id}/presenter-image/` : null,
    { width: 384, padHorizontal: true },
  );
  if (liveSlots.length === 0) return null;
  return (
    // Presenter stays fully inside the row card: top to bottom edge, in the
    // right-hand slot reserved by the row's pr-32 / md:pr-44 padding.
    <div
      className="pointer-events-none absolute right-0 top-0 h-[92px] md:h-[108px] w-28 md:w-44 overflow-hidden rounded-tr-2xl"
      aria-hidden="true"
    >
      <PresenterStack slots={liveSlots} className="presenter-stack--inside presenter-stack--padded" />
    </div>
  );
};

const NavButton = ({ onClick, disabled, label, testId, children }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    data-testid={testId}
    className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
      disabled ? 'text-[#c4cfdc] cursor-not-allowed' : 'text-[#2a5d99] hover:bg-[#f0f4fa]'
    }`}
  >
    {children}
  </button>
);

const ProgrammingListPage = () => {
  // activeDate is the authoritative state; everything else is derived.
  const [activeDate, setActiveDateRaw] = useState(() => todayMidnight());
  const [pickerOpen, setPickerOpen] = useState(false);
  const setActiveDate = (d) => setActiveDateRaw(clampDate(d));

  const activeDayId = useMemo(() => dayIdFor(activeDate), [activeDate]);
  const activeDateIso = useMemo(() => fmtDateIso(activeDate), [activeDate]);
  const { shows, loading } = useDateSchedule(activeDateIso, activeDayId);

  const weekMonday = useMemo(() => mondayOf(activeDate), [activeDate]);
  const todayOffset = useMemo(() => diffDays(activeDate, todayMidnight()), [activeDate]);
  const isToday = todayOffset === 0;

  const canGoPrevWeek = todayOffset - 7 >= -MAX_DAY_OFFSET;
  const canGoNextWeek = todayOffset + 7 <= MAX_DAY_OFFSET;
  const goPrevWeek = () => setActiveDate(addDays(activeDate, -7));
  const goNextWeek = () => setActiveDate(addDays(activeDate, 7));
  const goToday = () => setActiveDate(todayMidnight());

  const weekRangeLabel = useMemo(() => fmtWeekRange(weekMonday), [weekMonday]);
  const activeDayLabel = useMemo(() => fmtDayWithWeekday(activeDate), [activeDate]);

  // Re-evaluated on every render; the page re-renders often enough (player
  // rotation, data refresh) that the "live" badge stays accurate.
  const now = new Date();
  // Played tracks (28 days, newest first) for the per-show playlists.
  const { tracks: played } = useRecentPlays();
  const tracksIn = (win) => {
    if (!win) return [];
    return played.filter((t) => {
      const d = new Date(t.time);
      return d >= win.start && d < win.end;
    });
  };

  const minPickDate = useMemo(() => addDays(todayMidnight(), -MAX_DAY_OFFSET), []);
  const maxPickDate = useMemo(() => addDays(todayMidnight(), MAX_DAY_OFFSET), []);

  return (
    <>
      <SEO title="Programma's" description="Onze volledige weekprogrammatie op GRK 107.4 FM en DAB+ in Limburg." url="https://grk.fm/programmering" />
      <PageHeader title="Programma's" subtitle="Hier vind je de hele programmatie terug." />
      <section className="pb-16 md:pb-24 page-pad-bottom bg-[#f0f4fa]">
        <div className="max-w-4xl mx-auto px-4 md:px-6">
          {/* Control card: week switcher + day pills. Pulled up over the header. */}
          <div className="relative -mt-10 md:-mt-12 bg-white rounded-3xl shadow-xl ring-1 ring-black/5 p-3 md:p-4">
            <div className="flex items-center justify-between gap-2 px-1">
              <NavButton onClick={goPrevWeek} disabled={!canGoPrevWeek} label="Vorige week" testId="week-prev-btn">
                <ChevronLeft size={20} />
              </NavButton>

              <div className="flex items-center gap-2 md:gap-3 min-w-0">
                <span
                  data-testid="week-range-label"
                  className="text-[#062a4a] text-sm md:text-base font-bold tabular-nums truncate"
                >
                  {weekRangeLabel}
                </span>
                <Popover open={pickerOpen} onOpenChange={setPickerOpen}>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      data-testid="date-picker-btn"
                      aria-label="Kies een datum"
                      className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-[#2a5d99] hover:bg-[#f0f4fa]"
                    >
                      <CalendarIcon size={16} />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent align="center" className="w-auto p-0" data-testid="date-picker-popover">
                    <Calendar
                      mode="single"
                      selected={activeDate}
                      onSelect={(d) => {
                        if (d) {
                          setActiveDate(d);
                          setPickerOpen(false);
                        }
                      }}
                      disabled={(d) => d < minPickDate || d > maxPickDate}
                      initialFocus
                      weekStartsOn={1}
                    />
                  </PopoverContent>
                </Popover>
                {!isToday && (
                  <button
                    type="button"
                    onClick={goToday}
                    data-testid="week-reset-btn"
                    className="flex-shrink-0 px-3 py-1 rounded-full bg-[#062a4a] text-white text-xs font-semibold hover:bg-[#0a3a6b] transition-colors"
                  >
                    Vandaag
                  </button>
                )}
              </div>

              <NavButton onClick={goNextWeek} disabled={!canGoNextWeek} label="Volgende week" testId="week-next-btn">
                <ChevronRight size={20} />
              </NavButton>
            </div>

            {/* Day pills */}
            <div className="mt-3 grid grid-cols-7 gap-1 md:gap-2" role="tablist" aria-label="Dagen">
              {WEEKDAYS.map((d) => {
                const date = addDays(weekMonday, d.dowMon);
                const outOfRange = diffDays(date, clampDate(date)) !== 0;
                const active = activeDayId === d.id && !outOfRange;
                const today = diffDays(date, todayMidnight()) === 0;
                return (
                  <button
                    key={d.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`${d.label} ${fmtDayDate(date)}`}
                    onClick={() => !outOfRange && setActiveDate(date)}
                    disabled={outOfRange}
                    data-testid={`day-tab-${d.id}`}
                    className={`relative flex flex-col items-center justify-center rounded-2xl py-2 md:py-3 transition-all duration-200 ${
                      active
                        ? 'text-white shadow-lg'
                        : outOfRange
                          ? 'text-[#c4cfdc] cursor-not-allowed'
                          : 'text-[#4a6480] hover:bg-[#f0f4fa] hover:text-[#062a4a]'
                    }`}
                    style={active ? { background: '#0a3a6b' } : undefined}
                  >
                    <span className="text-[11px] md:text-xs font-semibold opacity-80">
                      <span className="md:hidden">{d.short}</span>
                      <span className="hidden md:inline">{d.label}</span>
                    </span>
                    <span className="text-lg md:text-2xl font-black tabular-nums leading-tight">{date.getDate()}</span>
                    {today && (
                      <span className={`absolute bottom-1 w-1 h-1 rounded-full ${active ? 'bg-white' : 'bg-[#2a5d99]'}`} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected day */}
          <h2
            data-testid="day-title"
            className="mt-10 mb-6 text-[#062a4a] text-2xl md:text-3xl font-black tracking-tight"
          >
            {activeDayLabel}
            {isToday && <span className="ml-3 align-middle text-xs font-semibold text-[#2a5d99]">Vandaag</span>}
          </h2>

          {/* Timeline */}
          {loading && shows.length === 0 ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex gap-4 animate-pulse">
                  <div className="w-14 md:w-20 pt-5"><div className="h-4 bg-[#dde6f1] rounded" /></div>
                  <div className="flex-1 h-24 bg-white rounded-2xl" />
                </div>
              ))}
            </div>
          ) : shows.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center text-[#4a6480] flex flex-col items-center gap-3 shadow-sm">
              <span className="w-12 h-12 rounded-full bg-[#f0f4fa] flex items-center justify-center">
                <Music2 size={22} className="text-[#2a5d99]" />
              </span>
              <p className="font-semibold text-[#062a4a]">Geen programma&apos;s gepland</p>
              <p className="text-sm">We draaien non-stop de beste muziek voor je.</p>
            </div>
          ) : (
            <ol className="relative">
              {shows.map((s, idx) => {
                const win = showWindow(s, activeDate);
                const status = showStatus(win, now);
                const showTracks = status === 'upcoming' ? [] : tracksIn(win);
                const live = status === 'live';
                const past = status === 'past';
                return (
                  <li
                    key={`${s.start_time}-${idx}`}
                    className={`relative flex gap-3 md:gap-5 pb-3 md:pb-4 ${past ? 'opacity-80' : ''}`}
                  >
                    {/* Time column */}
                    <div className="w-12 md:w-20 flex-shrink-0 pt-5 md:pt-6 text-right">
                      <div className={`text-sm md:text-base font-bold tabular-nums ${live ? 'text-[#2a5d99]' : 'text-[#062a4a]'}`}>
                        {fmtTime(s.start_time)}
                      </div>
                      <div className="text-[11px] md:text-xs text-[#7b8fa6] tabular-nums">{fmtTime(s.end_time)}</div>
                    </div>

                    {/* Rail */}
                    <div className="relative w-3 flex-shrink-0 flex justify-center" aria-hidden="true">
                      <span className="absolute top-0 bottom-0 w-px bg-[#d3deea]" />
                      <span
                        className={`relative mt-6 md:mt-7 w-3 h-3 rounded-full border-2 ${
                          live ? 'bg-[#2a5d99] border-[#2a5d99] schedule-live-dot' : 'bg-[#f0f4fa] border-[#9fb4cb]'
                        }`}
                      />
                    </div>

                    {/* Card */}
                    <div
                      data-testid="schedule-row"
                      className={`relative flex-1 min-w-0 rounded-2xl min-h-[92px] md:min-h-[108px] transition-shadow duration-200 ${
                        live ? 'text-white shadow-xl' : 'bg-white shadow-sm hover:shadow-md'
                      }`}
                      style={live ? { background: '#0a3a6b' } : undefined}
                    >
                      <div className="flex flex-col justify-center min-h-[92px] md:min-h-[108px] p-4 md:p-5 pr-28 md:pr-44">
                        {live && (
                          <span className="inline-flex items-center gap-1.5 self-start mb-1.5 px-2 py-0.5 rounded-full bg-white/15 text-[10px] md:text-[11px] font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#ff5a5a] schedule-live-dot" />
                            Nu live
                          </span>
                        )}
                        <div className={`text-base md:text-xl font-bold leading-tight break-words ${live ? 'text-white' : 'text-[#062a4a]'}`}>
                          {s.show_name}
                        </div>
                        {s.presenter_names && (
                          <div className={`text-sm md:text-base mt-0.5 break-words ${live ? 'text-white/80' : 'text-[#4a6480]'}`}>
                            met {s.presenter_names}
                          </div>
                        )}
                      </div>
                      {showTracks.length > 0 && (
                        <div className="px-4 md:px-5 pb-4 md:pb-5">
                          <ShowPlaylist tracks={showTracks} dark={live} />
                        </div>
                      )}
                      <ScheduleRowPresenter show={s} />
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </section>
    </>
  );
};

export default ProgrammingListPage;
