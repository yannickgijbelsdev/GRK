import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Pause, ListMusic } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { useNowOnAir } from '../hooks/useNowOnAir';
import CoverImage from './CoverImage';
import VolumeControl from './VolumeControl';
import PresenterStack, { usePresenterSlots } from './PresenterStack';

const ROTATE_MS = 7000;

const PersistentPlayer = () => {
  const { playing, muted, volume, setVolume, toggle, toggleMute } = usePlayer();
  const { show, presenter, track } = useNowOnAir();
  const [view, setView] = useState('track'); // 'track' | 'show'
  const liveSlots = usePresenterSlots('https://clr.koodh.com/api/rds/grk/presenter-image/');
  const hasLiveSlots = liveSlots.length > 0;
  // On mobile the info row collapses while the page is being scrolled —
  // only the controls strip remains visible — then slides back once
  // scrolling settles. Debounced to 180 ms so inertial scrolls don't
  // flicker. `isMobile` gates the behaviour to narrow viewports only.
  const [isScrolling, setIsScrolling] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(max-width: 767px)').matches
      : false,
  );

  useEffect(() => {
    const id = setInterval(() => {
      setView((v) => (v === 'track' ? 'show' : 'track'));
    }, ROTATE_MS);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia('(max-width: 767px)');
    const handler = (e) => setIsMobile(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    let timeout;
    const onScroll = () => {
      setIsScrolling(true);
      clearTimeout(timeout);
      timeout = setTimeout(() => setIsScrolling(false), 180);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      clearTimeout(timeout);
    };
  }, []);

  const showName = show || '';
  const hostName = presenter.name || '';
  const trackArtist = track.artist || '';
  const trackTitle = track.title || '';

  const isShowView = view === 'show';
  // Only count the real multi-slot cutouts as "present". The legacy
  // single composite JPG makes the sticky player flash big-then-small
  // on load, so we skip it.
  const hasPresenterImage = hasLiveSlots;
  // When the presenter cutout is visible, widen the first flex slot so the
  // play button + text shift right. The cover thumbnail stays in place
  // (opacity-faded in show view) but its slot now matches the presenter
  // overlay width, guaranteeing no overlap / clipping.
  const isPresenterOnStage = hasPresenterImage && isShowView;
  const collapsedOnMobile = isMobile && isScrolling;
  const slotCount = liveSlots.length;
  const cutoutWidth = slotCount === 3 ? 'w-48 md:w-64' : slotCount === 2 ? 'w-44 md:w-[14.5rem]' : 'w-28 md:w-44';
  const slotWidth = slotCount === 3 ? 'w-[10.25rem] md:w-[13.75rem]' : slotCount === 2 ? 'w-[9.25rem] md:w-[12.25rem]' : 'w-28 md:w-44';

  return (
    <div className="relative max-w-5xl mx-auto px-4 md:px-6">
      <div className="relative bg-white rounded-2xl shadow-2xl ring-1 ring-black/5">
        {/* Presenter cutout — anchored to the card's bottom edge so the feet
            plakken against the card bottom. Placed BEFORE the flex row so
            the play button + text (rendered later in DOM) naturally stack on
            top of any horizontal overlap on the left side of the card.
            On mobile the sticky player splits into an info row + a
            controls row, so the cutout bottom is lifted to the border
            between the two rows (via `bottom-[5rem]`) and its height is
            capped so the subject never spills into the controls strip. */}
        {hasLiveSlots && (
          <div
            className={`player-presenter pointer-events-none absolute ${slotCount > 1 ? '-left-4' : '-left-3'} md:-left-4 ${cutoutWidth} transition-opacity duration-500 bottom-[5rem] md:bottom-0 h-[8.25rem] md:h-[calc(100%+3.25rem)]`}
            style={{
              /* Clip the bottom edge at the card border so the translateY
                 on the stack image never shows past the player card, while
                 the top overflow (head cutout) remains visible via the
                 generous negative inset above. */
              clipPath: slotCount > 1 ? 'inset(-500px -500px 0 -500px)' : 'inset(-500px 0 0 0)',
              opacity: isShowView && !collapsedOnMobile ? 1 : 0,
            }}
            data-testid="persistent-player-presenter-cutout"
          >
            <PresenterStack
              slots={liveSlots}
              className={
                // Solo presenter → boost (big head sticking up). Duo/trio →
                // contain so both presenters zijn evenwichtig zichtbaar
                // zonder dat ze over elkaar/door de kaartrand knallen.
                liveSlots.length >= 2
                  ? 'presenter-stack--contain'
                  : 'presenter-stack--boost'
              }
              data-testid="persistent-player-presenter-stack"
            />
          </div>
        )}
        <div className="relative z-10 p-3 md:p-5">
          <div
            className={`transition-[max-height,opacity,margin] duration-300 ease-out overflow-hidden md:!max-h-none md:!opacity-100 md:!mb-0 ${
              collapsedOnMobile ? 'max-h-0 opacity-0 -mb-3' : 'max-h-24 opacity-100'
            }`}
          >
            <div className="flex items-center gap-3 md:gap-6">
            {/* Cover / Presenter image (cross-faded). Width expands in show
                view so the play button + text slide right and leave room
                for the full presenter cutout — no overlap, no clipping. */}
            <div
              className={`relative flex-shrink-0 h-14 md:h-20 transition-[width] duration-500 ${
                isPresenterOnStage ? slotWidth : 'w-14 md:w-20'
              }`}
            >
              {/* Rounded square holds the track cover + logo-fallback for presenter-less shows */}
              <div className="absolute inset-0 rounded-xl overflow-hidden">
                <div
                  className="absolute inset-0 transition-opacity duration-500"
                  style={{ opacity: isShowView ? 0 : 1 }}
                >
                  <CoverImage src={track.cover} alt={trackTitle} />
                </div>
                {!presenter.image && !hasLiveSlots && (
                  <div
                    className="absolute inset-0 transition-opacity duration-500"
                    style={{ opacity: isShowView ? 1 : 0 }}
                  >
                    <CoverImage src="" alt={hostName} />
                  </div>
                )}
              </div>
            </div>

            {/* Desktop-only play button sits inline. On mobile the controls
                live in a dedicated second row below so the text has the full
                card width to breathe. */}
            <button
              onClick={toggle}
              aria-label={playing ? 'Pauzeren' : 'Afspelen'}
              data-testid="persistent-player-play-btn"
              className="hidden md:flex flex-shrink-0 w-16 h-16 rounded-full items-center justify-center text-white shadow-lg hover:scale-105 transition-transform duration-200"
              style={{ background: 'linear-gradient(135deg,#2a5d99 0%,#4b8fcc 100%)' }}
            >
              {playing ? <Pause size={22} fill="white" /> : <Play size={22} fill="white" className="ml-1" />}
            </button>

            {/* Text content (cross-faded) */}
            <div className="relative flex-1 min-w-0 overflow-hidden" style={{ minHeight: '64px' }}>
              {/* Track view */}
              <div
                className="absolute inset-0 flex flex-col justify-center transition-opacity duration-500"
                style={{ opacity: isShowView ? 0 : 1, pointerEvents: isShowView ? 'none' : 'auto' }}
              >
                <div className="text-[10px] md:text-[11px] uppercase tracking-wider font-semibold text-[#2a5d99] leading-none">
                  Nu speelt
                </div>
                <div className="text-[#062a4a] text-sm md:text-lg font-bold leading-tight truncate mt-1">
                  {trackTitle}
                </div>
                <div className="text-[#4a6480] text-[11px] md:text-sm leading-tight truncate mt-0.5">
                  {trackArtist}
                </div>
              </div>
              {/* Show / presenter view */}
              <div
                className="absolute inset-0 flex flex-col justify-center transition-opacity duration-500"
                style={{ opacity: isShowView ? 1 : 0, pointerEvents: isShowView ? 'auto' : 'none' }}
              >
                <div className="text-[10px] md:text-[11px] uppercase tracking-wider font-semibold text-[#2a5d99] leading-none">
                  Nu op de radio
                </div>
                <div className="text-[#062a4a] text-sm md:text-lg font-bold leading-tight truncate mt-1">
                  {showName}
                </div>
                <div className="text-[#4a6480] text-[11px] md:text-sm leading-tight truncate mt-0.5">
                  {hostName ? `met ${hostName}` : '\u00A0'}
                </div>
              </div>
            </div>

            {/* Desktop-only playlist + volume stay inline on the right */}
            <Link
              to="/gedraaid"
              aria-label="Laatste gedraaide nummers"
              title="Laatste gedraaide nummers"
              data-testid="persistent-player-history-link"
              className="hidden md:flex flex-shrink-0 w-10 h-10 rounded-full items-center justify-center text-[#2a5d99] hover:bg-[#e4ecf5] transition"
            >
              <ListMusic size={20} />
            </Link>

            <div className="hidden md:block">
              <VolumeControl value={volume} onChange={setVolume} muted={muted} onToggleMute={toggleMute} />
            </div>
            </div>
          </div>

          {/* Mobile-only controls row — big tappable play button on the
              left, playlist + volume on the right. Pulled below the info
              row so the show name + presenter name have the full card
              width above and never get cramped. */}
          <div
            className={`flex md:hidden items-center justify-between gap-3 transition-[margin,padding,border-color] duration-300 ${
              collapsedOnMobile ? 'mt-0 pt-0 border-t-0 border-transparent' : 'mt-3 pt-3 border-t border-[#e4ecf5]'
            }`}
          >
            <button
              onClick={toggle}
              aria-label={playing ? 'Pauzeren' : 'Afspelen'}
              data-testid="persistent-player-play-btn-mobile"
              className="flex-shrink-0 w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg hover:scale-105 transition-transform duration-200"
              style={{ background: 'linear-gradient(135deg,#2a5d99 0%,#4b8fcc 100%)' }}
            >
              {playing ? <Pause size={22} fill="white" /> : <Play size={22} fill="white" className="ml-1" />}
            </button>
            <div className="flex items-center gap-2">
              <Link
                to="/gedraaid"
                aria-label="Laatste gedraaide nummers"
                title="Laatste gedraaide nummers"
                data-testid="persistent-player-history-link-mobile"
                className="flex-shrink-0 w-11 h-11 rounded-full flex items-center justify-center text-[#2a5d99] hover:bg-[#e4ecf5] transition"
              >
                <ListMusic size={22} />
              </Link>
              <VolumeControl value={volume} onChange={setVolume} muted={muted} onToggleMute={toggleMute} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PersistentPlayer;
