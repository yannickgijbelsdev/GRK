import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { openInMainWindow } from '../lib/playerPopup';
import { Play, Pause, Volume1, Volume2, VolumeX, ListMusic, Video, VideoOff, ArrowRight, Cast, Airplay } from 'lucide-react';
import SEO from '../components/SEO';
import ShowVideo from '../components/ShowVideo';
import LiveVideo, { liveSource } from '../components/LiveVideo';
import CoverImage from '../components/CoverImage';
import PresenterStack, { usePresenterSlots } from '../components/PresenterStack';
import { usePlayer } from '../context/PlayerContext';
import { useNowOnAir } from '../hooks/useNowOnAir';
import { useRecentPlays } from '../hooks/useRecentPlays';
import { useShowVideo } from '../hooks/useShowVideo';
import { useCurrentSlot, useNextShow } from '../hooks/useCurrentSlot';

const fmtClock = (iso) => {
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return '';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

const playKey = (t) => `${(t.artist || '').toLowerCase()}|${(t.title || '').toLowerCase()}`;
const timeOf = (t) => { const v = new Date(t.time).getTime(); return Number.isFinite(v) ? v : 0; };

// Newest first, one entry per play (same song within 3 minutes = one play);
// keeps whichever copy has a cover.
const mergePlays = (a = [], b = []) => {
  const all = [...a, ...b].filter((t) => t && t.title).sort((x, y) => timeOf(y) - timeOf(x));
  const out = [];
  for (const t of all) {
    const dup = out.find((o) => playKey(o) === playKey(t) && Math.abs(timeOf(o) - timeOf(t)) < 3 * 60 * 1000);
    if (dup) {
      if (!dup.cover && t.cover) dup.cover = t.cover;
      continue;
    }
    out.push({ ...t });
  }
  return out;
};

const SIDE_BUTTON = 'w-16 md:w-20 whitespace-nowrap flex flex-col items-center gap-1 text-xs font-semibold text-[#4a6480] hover:text-[#062a4a] transition-colors';

const SideLabel = ({ children }) => (
  <div className="text-xs font-semibold text-[#7b8fa6] mb-3 text-center">{children}</div>
);

/**
 * Live player (/luister), laid out like a commercial radio web player:
 * the show on air as a tab at the top, the previous song on the left, the
 * current song big in the middle with volume and play, and the next show on
 * the right. "Vorige tracks" unfolds the last played songs.
 */
const ListenPage = () => {
  const { playing, toggle, play, autoplay, muted, toggleMute, volume, setVolume } = usePlayer();
  const { show, presenter, track, history: seenHere } = useNowOnAir();
  const { tracks } = useRecentPlays();
  const showVideo = useShowVideo();
  const slot = useCurrentSlot();
  const nextShow = useNextShow();
  const liveSlots = usePresenterSlots('https://clr.koodh.com/api/rds/grk/presenter-image/');
  const nextSlots = usePresenterSlots(
    nextShow?.id ? `https://clr.koodh.com/api/rds/show/${nextShow.id}/presenter-image/` : null,
  );
  const [showHistory, setShowHistory] = useState(false);
  // "Kijk live": the livestream plays here. With sound (only the home page
  // starts muted). The radio stream is paused meanwhile so the two don't play
  // over each other.
  const [watching, setWatching] = useState(false);
  const isWatching = watching && !!showVideo;
  // Clara's own live video plays on this page, so the volume and cast buttons
  // here work on it. Other platforms keep their own player.
  const source = liveSource(showVideo?.embedUrl);
  const [cast, setCast] = useState(null);
  const startWatching = () => {
    if (playing) toggle(); // also when another window plays the radio
    setShowHistory(false);
    setWatching(true);
  };
  // Starting the radio again stops the video.
  useEffect(() => { if (playing) setWatching(false); }, [playing]);
  const historyRef = useRef(null);
  // Opening "Vorige tracks" scrolls the list into view (on a phone it sits
  // below the fold, so it looked like the button did nothing).
  useEffect(() => {
    if (showHistory && historyRef.current) {
      historyRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [showHistory]);
  const location = useLocation();
  const navigate = useNavigate();

  // Opened by a "Luister live" button (popup: ?autoplay=1, same tab: state):
  // start the stream right away. If the browser blocks autoplay, the big
  // play button is there.
  useEffect(() => {
    const fromQuery = new URLSearchParams(location.search).get('autoplay') === '1';
    if (fromQuery) {
      // Popup: play here, or let the opener play if autoplay is blocked.
      if (!playing) autoplay();
      navigate(location.pathname, { replace: true, state: null });
    } else if (location.state && location.state.autoplay) {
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
  // Previous songs: the server's list plus the songs this window saw change
  // live, so "Vorige" moves on the moment a new song starts (no reload, and
  // not dependent on the server having stored it yet).
  const history = mergePlays(seenHere, tracks).filter(
    (t) => `${(t.artist || '').toLowerCase()}|${(t.title || '').toLowerCase()}` !== current,
  );
  const previous = history[0];
  const pct = Math.round((muted ? 0 : volume) * 100);

  return (
    <>
      <SEO title="Luister live" description="Luister live naar GRK, the feelgood station." url="https://grk.fm/luister-live" />
      <section
        className="bg-white text-[#062a4a] min-h-screen flex flex-col"
        /* --cv: size of the big cover. It shrinks with the window height so
           the whole player fits without a scrollbar (a scrollbar only
           appears once "Vorige tracks" is opened). */
        style={{ '--cv': 'clamp(8rem, calc(100vh - 440px), 20rem)' }}
      >
        {/* Show on air */}
        <div className="relative">
          <img
            src="/assets/grk-logo.png"
            alt="GRK"
            className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 h-12 w-12 md:h-16 md:w-16 object-contain"
          />
          <div className="flex justify-center pl-16 md:pl-0">
            <div className="flex items-center gap-4 px-6 md:px-10 pt-5 pb-3 max-w-full">
              <div className="relative w-14 h-14 md:w-16 md:h-16 flex-shrink-0 rounded-full overflow-hidden bg-[#f0f4fa]" aria-hidden="true">
                {/* No presenter (or no show): the grey circle stays, empty. */}
                {liveSlots.length > 0 && <PresenterStack slots={liveSlots} className="presenter-stack--inside" />}
              </div>
              <div className="min-w-0">
                <div className="text-lg md:text-xl font-bold leading-tight truncate" data-testid="listen-show-name">{showName}</div>
                <div className="text-sm md:text-base text-[#4a6480] leading-tight truncate mt-0.5">
                  {[hostName && `met ${hostName}`, slot].filter(Boolean).join(' · ')}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Previous · now · next */}
        <div className={`flex-1 w-full min-w-0 max-w-6xl mx-auto px-6 py-[3vh] grid grid-cols-1 ${isWatching ? '' : 'md:grid-cols-[1fr_auto_1fr]'} items-center content-center gap-10 md:gap-16`}>
          {/* Previous song */}
          <div className={`${isWatching ? 'hidden' : 'hidden md:flex'} flex-col items-center justify-self-end w-48`}>
            {previous && (
              <>
                <SideLabel>Vorige</SideLabel>
                <div className="relative" style={{ width: 'calc(var(--cv) * 0.5)', height: 'calc(var(--cv) * 0.5)' }}>
                  <span className="absolute inset-0 -translate-x-3 translate-y-1.5 rounded-xl bg-[#dde6f1]" aria-hidden="true" />
                  <span className="absolute inset-0 -translate-x-1.5 translate-y-0.5 rounded-xl bg-[#c9d6e6]" aria-hidden="true" />
                  <div className="relative w-full h-full rounded-xl overflow-hidden shadow-lg">
                    <CoverImage src={previous.cover} alt={previous.title || ''} />
                  </div>
                </div>
                <div className="mt-4 text-center min-w-0 w-full">
                  <div className="font-bold leading-tight truncate">{previous.title}</div>
                  <div className="text-sm text-[#4a6480] truncate">{previous.artist}</div>
                </div>
              </>
            )}
          </div>

          {/* Now playing */}
          <div className="flex flex-col items-center min-w-0">
            {isWatching ? (
              <>
                <SideLabel>Kijk live</SideLabel>
                {/* Width follows the window height too, so the player still
                    fits without a scrollbar. */}
                {source ? (
                  <LiveVideo
                    source={source}
                    title={showVideo.title || showName}
                    volume={volume}
                    muted={muted}
                    onCast={setCast}
                    className="listen-video w-full mx-auto"
                    key={source}
                  />
                ) : (
                  <ShowVideo
                    embedUrl={showVideo.embedUrl}
                    title={showVideo.title || showName}
                    withSound
                    className="listen-video w-full mx-auto"
                    key={showVideo.embedUrl}
                  />
                )}
              </>
            ) : (
              <>
                <SideLabel>Nu speelt</SideLabel>
                <div className="rounded-2xl overflow-hidden shadow-2xl" style={{ width: 'var(--cv)', height: 'var(--cv)' }}>
                  <CoverImage src={track.cover} alt={trackTitle} />
                </div>
              </>
            )}
            <div className="mt-[min(1.5rem,2.5vh)] text-center max-w-[22rem]">
              <h1 className="text-2xl md:text-3xl font-black leading-tight line-clamp-2" data-testid="listen-track-title">{trackTitle}</h1>
              <p className="mt-1 text-base md:text-lg text-[#4a6480]">{trackArtist}</p>
            </div>

            <div className="mt-[min(1.5rem,2.5vh)] flex items-center gap-3 w-72">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? 'Geluid aan' : 'Geluid uit'}
                className="w-8 h-8 flex-shrink-0 rounded-full flex items-center justify-center text-[#2a5d99] hover:bg-[#f0f4fa] transition"
              >
                {muted || volume === 0 ? <VolumeX size={18} /> : <Volume1 size={18} />}
              </button>
              <input
                type="range"
                min="0"
                max="100"
                value={pct}
                onChange={(e) => setVolume(Number(e.target.value) / 100)}
                aria-label="Volume"
                className="grk-volume-slider flex-1"
                style={{ '--pct': `${pct}%` }}
              />
              <Volume2 size={18} className="flex-shrink-0 text-[#2a5d99]" aria-hidden="true" />
            </div>

            <div className="mt-[min(1.5rem,2.5vh)] grid grid-cols-[1fr_auto_1fr] items-center gap-3 md:gap-8">
              <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowHistory((v) => !v)}
                aria-expanded={showHistory}
                className={SIDE_BUTTON}
                data-testid="listen-history-toggle"
              >
                <ListMusic size={20} />
                Vorige tracks
              </button>
              </div>
              <button
                type="button"
                onClick={toggle}
                aria-label={playing ? 'Pauzeren' : 'Afspelen'}
                data-testid="listen-play-btn"
                className="w-16 h-16 md:w-[4.5rem] md:h-[4.5rem] rounded-full bg-[#2a5d99] text-white flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
              >
                {playing ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" className="ml-1" />}
              </button>
              <div className="flex justify-start">
              {isWatching && cast && (
                <button
                  type="button"
                  onClick={cast.open}
                  aria-label={cast.kind === 'airplay' ? 'Afspelen via AirPlay' : 'Afspelen op je tv met Chromecast'}
                  className={SIDE_BUTTON}
                  data-testid="listen-cast"
                >
                  {cast.kind === 'airplay' ? <Airplay size={20} /> : <Cast size={20} />}
                  {cast.kind === 'airplay' ? 'AirPlay' : 'Casten'}
                </button>
              )}
              {showVideo ? (
                <button
                  type="button"
                  onClick={() => (isWatching ? setWatching(false) : startWatching())}
                  aria-pressed={isWatching}
                  className={SIDE_BUTTON}
                  data-testid="listen-watch-toggle"
                >
                  {isWatching ? <VideoOff size={20} /> : <Video size={20} />}
                  {isWatching ? 'Stop video' : 'Kijk live'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => openInMainWindow('/programmering', navigate)}
                  className={SIDE_BUTTON}
                >
                  <ArrowRight size={20} />
                  Programma&apos;s
                </button>
              )}
              </div>
            </div>
          </div>

          {/* Next show */}
          <div className={`${isWatching ? 'hidden' : 'hidden md:flex'} flex-col items-center justify-self-start w-48`}>
            {nextShow && (
              <>
                <SideLabel>Hierna</SideLabel>
                <div className="relative rounded-xl overflow-hidden shadow-lg bg-[#0a3a6b]" style={{ width: 'calc(var(--cv) * 0.5)', height: 'calc(var(--cv) * 0.5)' }}>
                  {nextSlots.length > 0 ? (
                    <PresenterStack slots={nextSlots} className="presenter-stack--inside" />
                  ) : (
                    // No presenter photo: the GRK logo, like a song without a cover.
                    <CoverImage src="" alt={nextShow.show_name} />
                  )}
                </div>
                <div className="mt-4 text-center min-w-0 w-full">
                  <div className="font-bold leading-tight truncate">{nextShow.show_name}</div>
                  <div className="text-sm text-[#4a6480] truncate tabular-nums">{nextShow.slot}</div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Previous tracks — timeline like the programme schedule */}
        {showHistory && (
          <div ref={historyRef} className="w-full min-w-0 max-w-2xl mx-auto px-6 pt-4 pb-16 scroll-mt-4" data-testid="listen-last-played">
            {history.length === 0 && (
              <p className="text-center text-[#4a6480]">De vorige nummers worden opgehaald…</p>
            )}
            <ol>
              {history.slice(0, 10).map((t, i) => (
                <li key={`${t.time}-${i}`} className="relative flex gap-3 md:gap-5 pb-3">
                  <div className="w-12 md:w-14 flex-shrink-0 pt-5 text-right text-sm font-bold tabular-nums">
                    {fmtClock(t.time)}
                  </div>
                  <div className="relative w-3 flex-shrink-0 flex justify-center" aria-hidden="true">
                    <span className="absolute top-0 bottom-0 w-px bg-[#d3deea]" />
                    <span
                      className={`relative mt-6 w-3 h-3 rounded-full border-2 ${
                        i === 0 ? 'bg-[#2a5d99] border-[#2a5d99]' : 'bg-white border-[#9fb4cb]'
                      }`}
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex items-center gap-4 rounded-2xl bg-[#f0f4fa] p-3 pr-5">
                    <div className="w-12 h-12 flex-shrink-0 rounded-xl overflow-hidden" aria-hidden="true">
                      <CoverImage src={t.cover} alt={t.title || ''} />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold leading-tight truncate">{t.title}</div>
                      <div className="text-sm text-[#4a6480] leading-tight truncate">{t.artist}</div>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
            <div className="pl-[4.5rem] md:pl-[6rem] mt-3">
              <button
                type="button"
                onClick={() => openInMainWindow('/programmering', navigate)}
                className="inline-flex items-center gap-2 rounded-full bg-[#2a5d99] text-white px-5 py-2.5 text-sm font-semibold hover:bg-[#0a3a6b] transition"
              >
                Bekijk de playlist
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>
    </>
  );
};

export default ListenPage;
