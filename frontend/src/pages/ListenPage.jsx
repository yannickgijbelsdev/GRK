import React, { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Play, Pause, Volume2, VolumeX, ArrowRight } from 'lucide-react';
import SEO from '../components/SEO';
import CoverImage from '../components/CoverImage';
import Snowflakes from '../components/Snowflakes';
import PresenterStack, { usePresenterSlots } from '../components/PresenterStack';
import { usePlayer } from '../context/PlayerContext';
import { useNowOnAir } from '../hooks/useNowOnAir';
import { useRecentPlays } from '../hooks/useRecentPlays';
import { useCurrentSlot } from '../hooks/useCurrentSlot';

const fmtClock = (iso) => {
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return '';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

/**
 * Full-screen live player (/luister): big cover and track, play + volume,
 * the show on air with its presenter, and the last played tracks.
 */
const ListenPage = () => {
  const { playing, toggle, play, muted, toggleMute, volume, setVolume } = usePlayer();
  const { show, presenter, track } = useNowOnAir();
  const { tracks } = useRecentPlays();
  const slot = useCurrentSlot();
  const liveSlots = usePresenterSlots('https://clr.koodh.com/api/rds/grk/presenter-image/');
  const location = useLocation();
  const navigate = useNavigate();

  // Coming from a "Luister live" button: start the stream right away.
  useEffect(() => {
    if (location.state && location.state.autoplay) {
      if (!playing) play();
      navigate(location.pathname, { replace: true, state: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const trackTitle = track.title || 'GRK';
  const trackArtist = track.artist || 'the feelgood station';
  const showName = show || '';
  const hostName = presenter.name || '';
  const current = `${(track.artist || '').toLowerCase()}|${(track.title || '').toLowerCase()}`;
  const lastPlayed = tracks
    .filter((t) => `${(t.artist || '').toLowerCase()}|${(t.title || '').toLowerCase()}` !== current)
    .slice(0, 8);
  const pct = Math.round((muted ? 0 : volume) * 100);

  return (
    <>
      <SEO title="Luister live" description="Luister live naar GRK, the feelgood station." url="https://grk.fm/luister" />
      <section className="relative min-h-screen bg-[#062a4a] text-white overflow-hidden">
        <Snowflakes count={45} seed={3301} />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-10 pt-32 md:pt-40 pb-16 grid lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Now playing + controls */}
          <div className="lg:col-span-7">
            <div className="flex flex-col sm:flex-row sm:items-end gap-6 md:gap-8">
              <div className="w-56 h-56 md:w-72 md:h-72 flex-shrink-0 rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/10">
                <CoverImage src={track.cover} alt={trackTitle} />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-white/60">Nu speelt</div>
                <h1 className="mt-2 text-3xl md:text-5xl font-black leading-[1.05] break-words" data-testid="listen-track-title">
                  {trackTitle}
                </h1>
                <p className="mt-2 text-lg md:text-2xl text-white/75">{trackArtist}</p>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={toggle}
                aria-label={playing ? 'Pauzeren' : 'Afspelen'}
                data-testid="listen-play-btn"
                className="w-20 h-20 rounded-full bg-white text-[#062a4a] flex items-center justify-center shadow-xl hover:scale-105 transition-transform"
              >
                {playing ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1.5" />}
              </button>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? 'Geluid aan' : 'Geluid uit'}
                  className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition"
                >
                  {muted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={pct}
                  onChange={(e) => setVolume(Number(e.target.value) / 100)}
                  aria-label="Volume"
                  className="grk-volume-slider w-36 md:w-48"
                  style={{ '--pct': `${pct}%` }}
                />
              </div>
            </div>

            {/* Show on air */}
            {showName && (
              <div className="mt-12 relative rounded-3xl bg-[#0a3a6b] ring-1 ring-white/10 overflow-hidden min-h-[11rem] flex">
                <div className="relative z-10 p-6 md:p-8 pr-40 md:pr-60 flex flex-col justify-center">
                  <div className="text-sm font-semibold text-white/60">Nu op GRK{slot ? ` · ${slot}` : ''}</div>
                  <div className="mt-1 text-2xl md:text-4xl font-black leading-tight">{showName}</div>
                  {hostName && <div className="mt-1 text-base md:text-lg text-white/80">met {hostName}</div>}
                </div>
                {liveSlots.length > 0 && (
                  <div className="absolute right-0 top-0 bottom-0 w-40 md:w-60 overflow-hidden" aria-hidden="true">
                    <PresenterStack slots={liveSlots} className="presenter-stack--inside" />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Last played — same timeline style as the programme schedule */}
          <aside className="lg:col-span-5">
            <h2 className="text-xl md:text-2xl font-black mb-5">Net gedraaid</h2>
            {lastPlayed.length === 0 ? (
              <p className="text-white/70 text-sm">De playlist wordt opgehaald…</p>
            ) : (
              <ol data-testid="listen-last-played">
                {lastPlayed.map((t, i) => (
                  <li key={`${t.time}-${i}`} className="relative flex gap-3 md:gap-4 pb-3">
                    <div className="w-12 flex-shrink-0 pt-4 text-right text-sm font-bold tabular-nums">
                      {fmtClock(t.time)}
                    </div>
                    <div className="relative w-3 flex-shrink-0 flex justify-center" aria-hidden="true">
                      <span className="absolute top-0 bottom-0 w-px bg-white/20" />
                      <span
                        className={`relative mt-5 w-3 h-3 rounded-full border-2 ${
                          i === 0 ? 'bg-white border-white' : 'bg-[#062a4a] border-white/50'
                        }`}
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex items-center gap-3 rounded-2xl bg-white p-2.5 pr-4 shadow-sm">
                      <div className="w-11 h-11 flex-shrink-0 rounded-lg overflow-hidden" aria-hidden="true">
                        <CoverImage src={t.cover} alt={t.title || ''} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm md:text-base font-bold text-[#062a4a] leading-tight truncate">{t.title}</div>
                        <div className="text-xs md:text-sm text-[#4a6480] leading-tight truncate">{t.artist}</div>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            )}
            <div className="pl-[5.25rem] md:pl-[5.75rem] mt-2">
              <Link
                to="/programmering"
                className="inline-flex items-center gap-2 rounded-full bg-white text-[#062a4a] px-5 py-2.5 text-sm font-semibold hover:bg-white/90 transition"
              >
                Bekijk de playlist
                <ArrowRight size={16} />
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
};

export default ListenPage;
