import React, { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Play, Pause, Volume2, VolumeX, ArrowRight } from 'lucide-react';
import SEO from '../components/SEO';
import CoverImage from '../components/CoverImage';
import Snowflakes from '../components/Snowflakes';
import VinylRecord from '../components/VinylRecord';
import PresenterStack, { usePresenterSlots } from '../components/PresenterStack';
import heroRings from '../data/heroRings.json';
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
 * Full-screen live player (/luister), in the spirit of a commercial radio
 * web player: a big stage with the show and its presenters, a control bar
 * with the current song and the play button, and the last played tracks.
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
  const showName = show || 'GRK';
  const hostName = presenter.name || '';
  const current = `${(track.artist || '').toLowerCase()}|${(track.title || '').toLowerCase()}`;
  const lastPlayed = tracks
    .filter((t) => `${(t.artist || '').toLowerCase()}|${(t.title || '').toLowerCase()}` !== current)
    .slice(0, 8);
  const pct = Math.round((muted ? 0 : volume) * 100);
  const hasPresenter = liveSlots.length > 0;

  return (
    <>
      <SEO title="Luister live" description="Luister live naar GRK, the feelgood station." url="https://grk.fm/luister" />
      <section className="relative bg-[#062a4a] text-white">
        {/* Stage */}
        <div className="relative overflow-hidden bg-[#0a3a6b]" style={{ height: 'min(74vh, 760px)', minHeight: '560px' }}>
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
            <svg className="absolute inset-0 w-full h-full" viewBox={heroRings.viewBox.join(' ')} preserveAspectRatio="xMidYMid slice">
              <g fill="none" stroke="rgba(255,255,255,0.14)" strokeLinecap="round">
                {heroRings.rings.map((ring, i) => (
                  <g
                    key={i}
                    className="hero-ring-pulse"
                    style={{ animationDelay: `${i * 0.45}s`, transformOrigin: `${heroRings.cx}px ${heroRings.cy}px` }}
                  >
                    <path d={ring.d} strokeWidth={Math.max(1.4, ring.sw)} transform={`translate(${heroRings.cx} ${heroRings.cy})`} />
                  </g>
                ))}
              </g>
            </svg>
            <Snowflakes count={45} seed={3301} />
          </div>

          {hasPresenter ? (
            <div className="hero-stage z-[6]" aria-hidden="true">
              <PresenterStack slots={liveSlots} className="presenter-stack--inside" />
            </div>
          ) : (
            <div className="hero-vinyl z-[5]" aria-hidden="true">
              <VinylRecord cover={track.cover} alt={trackTitle} style={{ width: 'min(46vh, 440px, 70vw)', height: 'min(46vh, 440px, 70vw)' }} />
            </div>
          )}

          <div className="relative z-20 h-full max-w-7xl mx-auto px-6 lg:px-10 pt-28 md:pt-0 flex md:items-center pointer-events-none">
            <div className="w-full md:w-[50%] md:pt-10">
              {slot && <div className="text-white/75 text-base md:text-lg font-semibold tabular-nums">{slot}</div>}
              <h1
                className="mt-2 text-white font-black tracking-tight leading-[0.95] break-words"
                style={{ fontSize: 'clamp(2.5rem, 6.4vw, 6.25rem)' }}
                data-testid="listen-show-name"
              >
                {showName}
              </h1>
              {hostName && <p className="text-white/85 text-lg md:text-2xl mt-3 md:mt-4 font-medium">met {hostName}</p>}
            </div>
          </div>
        </div>

        {/* Control bar, overlapping the bottom of the stage */}
        <div className="relative z-30 max-w-6xl mx-auto px-4 md:px-6 -mt-14 md:-mt-16">
          <div className="bg-white text-[#062a4a] rounded-3xl shadow-2xl ring-1 ring-black/5 p-3 md:p-4 grid grid-cols-[1fr_auto] md:grid-cols-[1fr_auto_1fr] items-center gap-3 md:gap-6">
            <div className="flex items-center gap-3 md:gap-4 min-w-0">
              <div className="w-14 h-14 md:w-20 md:h-20 flex-shrink-0 rounded-2xl overflow-hidden ring-1 ring-black/5">
                <CoverImage src={track.cover} alt={trackTitle} />
              </div>
              <div className="min-w-0">
                <div className="text-xs md:text-sm text-[#7b8fa6] leading-none">Nu speelt</div>
                <div className="mt-1 text-base md:text-2xl font-black leading-tight truncate" data-testid="listen-track-title">{trackTitle}</div>
                <div className="text-sm md:text-lg text-[#4a6480] leading-tight truncate">{trackArtist}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={toggle}
              aria-label={playing ? 'Pauzeren' : 'Afspelen'}
              data-testid="listen-play-btn"
              className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-[#2a5d99] text-white flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
            >
              {playing ? <Pause size={30} fill="currentColor" /> : <Play size={30} fill="currentColor" className="ml-1.5" />}
            </button>

            <div className="hidden md:flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? 'Geluid aan' : 'Geluid uit'}
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#2a5d99] hover:bg-[#f0f4fa] transition"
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
                className="grk-volume-slider w-40"
                style={{ '--pct': `${pct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Last played — timeline like the programme schedule */}
        <div className="max-w-3xl mx-auto px-6 pt-14 pb-20">
          <h2 className="text-2xl md:text-3xl font-black mb-6">Net gedraaid</h2>
          {lastPlayed.length === 0 ? (
            <p className="text-white/70 text-sm">De playlist wordt opgehaald…</p>
          ) : (
            <ol data-testid="listen-last-played">
              {lastPlayed.map((t, i) => (
                <li key={`${t.time}-${i}`} className="relative flex gap-3 md:gap-5 pb-3">
                  <div className="w-12 md:w-16 flex-shrink-0 pt-5 text-right text-sm md:text-base font-bold tabular-nums">
                    {fmtClock(t.time)}
                  </div>
                  <div className="relative w-3 flex-shrink-0 flex justify-center" aria-hidden="true">
                    <span className="absolute top-0 bottom-0 w-px bg-white/20" />
                    <span
                      className={`relative mt-6 w-3 h-3 rounded-full border-2 ${
                        i === 0 ? 'bg-white border-white' : 'bg-[#062a4a] border-white/50'
                      }`}
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex items-center gap-4 rounded-2xl bg-white p-3 pr-5 shadow-sm">
                    <div className="w-12 h-12 md:w-14 md:h-14 flex-shrink-0 rounded-xl overflow-hidden" aria-hidden="true">
                      <CoverImage src={t.cover} alt={t.title || ''} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-base md:text-lg font-bold text-[#062a4a] leading-tight truncate">{t.title}</div>
                      <div className="text-sm md:text-base text-[#4a6480] leading-tight truncate">{t.artist}</div>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}
          <div className="pl-[4.5rem] md:pl-[6.5rem] mt-3">
            <Link
              to="/programmering"
              className="inline-flex items-center gap-2 rounded-full bg-white text-[#062a4a] px-5 py-2.5 text-sm font-semibold hover:bg-white/90 transition"
            >
              Bekijk de playlist
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default ListenPage;
