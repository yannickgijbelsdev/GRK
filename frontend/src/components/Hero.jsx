import React from 'react';
import { Play, Pause } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { useNowOnAir } from '../hooks/useNowOnAir';
import { useShowVideo } from '../hooks/useShowVideo';
import { useCurrentSlot } from '../hooks/useCurrentSlot';
import { useNavigate } from 'react-router-dom';
import { openPlayerPopup } from '../lib/playerPopup';
import CoverImage from './CoverImage';
import VinylRecord from './VinylRecord';
import ShowVideo from './ShowVideo';
import PresenterStack, { usePresenterSlotsState } from './PresenterStack';
import heroRings from '../data/heroRings.json';
import Snowflakes from './Snowflakes';

/**
 * Full-bleed home header: big show name + presenter(s) on the right, in the
 * spirit of a commercial radio homepage. Rings and snow sit behind
 * everything; the presenter cutout stands on the bottom edge.
 */
const Hero = () => {
  const { playing, toggle } = usePlayer();
  const navigate = useNavigate();
  const { show, presenter, track } = useNowOnAir();
  const showVideo = useShowVideo();
  const hasVideo = !!showVideo;
  const slot = useCurrentSlot();

  // `ready` = the presenter photos have been checked; until then show
  // neither the record nor the presenters, so nothing swaps in and out.
  const { slots: liveSlots, ready: slotsReady } = usePresenterSlotsState('https://clr.koodh.com/api/rds/grk/presenter-image/');
  const hasPresenterImg = !hasVideo && liveSlots.length > 0;
  const showVinyl = !hasVideo && presenter.checked && slotsReady && !hasPresenterImg;

  const showName = show || '';
  const hostName = presenter.name || '';
  const trackArtist = track.artist || '';
  const trackTitle = track.title || '';

  // "Luister live" opens the full player page and starts the stream there.
  const playButton = playing ? (
    <button
      type="button"
      onClick={toggle}
      aria-label="Pauzeren"
      data-testid="hero-play-btn"
      className="flex-shrink-0 inline-flex items-center gap-2 sm:gap-3 rounded-full bg-white text-[#062a4a] pl-1.5 sm:pl-2 pr-4 sm:pr-6 py-1.5 sm:py-2 shadow-xl hover:scale-[1.03] transition-transform"
    >
      <span className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-full bg-[#2a5d99] text-white flex items-center justify-center">
        <Pause size={22} fill="white" />
      </span>
      <span className="font-bold text-sm sm:text-base md:text-lg">Pauzeer</span>
    </button>
  ) : (
    <button
      type="button"
      onClick={() => {
        if (!openPlayerPopup()) navigate('/luister-live', { state: { autoplay: true } });
      }}
      data-testid="hero-play-btn"
      className="flex-shrink-0 inline-flex items-center gap-2 sm:gap-3 rounded-full bg-white text-[#062a4a] pl-1.5 sm:pl-2 pr-4 sm:pr-6 py-1.5 sm:py-2 shadow-xl hover:scale-[1.03] transition-transform"
    >
      <span className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-full bg-[#2a5d99] text-white flex items-center justify-center">
        <Play size={22} fill="white" className="ml-1" />
      </span>
      <span className="font-bold text-sm sm:text-base md:text-lg whitespace-nowrap">Luister live</span>
    </button>
  );

  // Current song as a pill next to the play button, same height, so the
  // two read as one group instead of a loose block of text.
  const nowPlaying = trackTitle ? (
    <div
      className="flex items-center gap-2 sm:gap-3 min-w-0 rounded-full bg-white/10 ring-1 ring-white/15 pl-1.5 sm:pl-2 pr-4 sm:pr-5 py-1.5 sm:py-2"
      data-testid="hero-now-playing"
    >
      <div className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-full overflow-hidden ring-1 ring-white/20" aria-hidden="true">
        <CoverImage src={track.cover} alt={trackTitle} />
      </div>
      <div className="min-w-0">
        <div className="text-xs text-white/65 leading-none">Nu speelt</div>
        <div className="text-white text-sm md:text-base font-bold leading-tight truncate max-w-[220px] mt-0.5">{trackTitle}</div>
        <div className="text-white/75 text-xs md:text-sm leading-tight truncate max-w-[220px]">{trackArtist}</div>
      </div>
    </div>
  ) : null;

  return (
    <section
      className={`relative overflow-hidden ${hasVideo ? 'hero-section hero-section--video' : 'hero-section'}`}
      style={{
        background: '#0a3a6b',
      }}
    >
      {/* Background: pulsing rings with tiny snow behind everything */}
      {(
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          <svg
            className="absolute inset-0 w-full h-full"
            viewBox={heroRings.viewBox.join(' ')}
            preserveAspectRatio="xMidYMid slice"
          >
            <g fill="none" stroke="rgba(255,255,255,0.16)" strokeLinecap="round">
              {heroRings.rings.map((ring, i) => (
                <g
                  key={i}
                  className="hero-ring-pulse"
                  style={{
                    animationDelay: `${i * 0.45}s`,
                    transformOrigin: `${heroRings.cx}px ${heroRings.cy}px`,
                  }}
                >
                  <path d={ring.d} strokeWidth={Math.max(1.4, ring.sw)} transform={`translate(${heroRings.cx} ${heroRings.cy})`} />
                </g>
              ))}
            </g>
          </svg>
          <Snowflakes />
        </div>
      )}

      {/* Presenter(s): stand on the bottom edge, right half on desktop. */}
      {hasPresenterImg && (
        <div className="hero-stage z-[6]" aria-hidden="true">
          <PresenterStack
            slots={liveSlots}
            className="presenter-stack--inside"
            data-testid="hero-presenter-stack"
          />
        </div>
      )}

      {/* No presenter: spinning record in the same spot. */}
      {showVinyl && (
        <div className="hero-vinyl z-[5]" aria-hidden="true">
          <VinylRecord
            cover={track.cover}
            alt={trackTitle}
            style={{ width: 'min(52vh, 480px, 70vw)', height: 'min(52vh, 480px, 70vw)' }}
          />
        </div>
      )}

      {/* Show info. With a livestream, info and video share one grid so the
          text can never run behind the video: side by side on desktop,
          stacked (info, then video) on phones and tablets. */}
      {hasVideo ? (
        <div className="relative z-20 max-w-7xl mx-auto px-6 lg:px-10 pt-28 lg:pt-24 pb-10 lg:pb-12 lg:h-full grid gap-8 lg:gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-center content-center">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3 mb-4 md:mb-6">
              {slot && <span className="text-white/75 text-base md:text-lg font-semibold tabular-nums">{slot}</span>}
            </div>
            <h1
              className="text-white font-black tracking-tight leading-[0.95] break-words"
              style={{ fontSize: 'clamp(2.25rem, 4.2vw, 4.25rem)' }}
            >
              {showName}
            </h1>
            {hostName && (
              <p className="text-white/85 text-base md:text-xl mt-3 md:mt-5 font-medium">met {hostName}</p>
            )}
            <div className="mt-6 md:mt-8 flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
              {playButton}
              {nowPlaying}
            </div>
          </div>
          <div className="min-w-0">
            <ShowVideo embedUrl={showVideo.embedUrl} title={showVideo.title || showName} />
          </div>
        </div>
      ) : (
        <div className="relative z-20 h-full max-w-7xl mx-auto px-6 lg:px-10 pt-28 lg:pt-0 flex lg:items-center pointer-events-none">
          <div className="w-full lg:w-[52%] lg:pt-16 pointer-events-auto">
            <div className="flex flex-wrap items-center gap-3 mb-4 md:mb-6">
              {slot && <span className="text-white/75 text-base md:text-lg font-semibold tabular-nums">{slot}</span>}
            </div>
            <h1
              className="text-white font-black tracking-tight leading-[0.9] break-words"
              style={{ fontSize: 'clamp(2.75rem, 7.2vw, 7rem)' }}
            >
              {showName}
            </h1>
            {hostName && (
              <p className="text-white/85 text-lg md:text-2xl mt-3 md:mt-5 font-medium">met {hostName}</p>
            )}
            <div className="mt-6 md:mt-10 flex flex-nowrap items-center gap-2 sm:gap-3 min-w-0">
              {playButton}
              {nowPlaying}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Hero;
