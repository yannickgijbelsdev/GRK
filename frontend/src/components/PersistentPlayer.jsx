import React from 'react';
import { Link } from 'react-router-dom';
import { Play, Pause, Maximize2 } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { useNowOnAir } from '../hooks/useNowOnAir';
import CoverImage from './CoverImage';
import VolumeControl from './VolumeControl';
import PresenterStack, { usePresenterSlots } from './PresenterStack';

/**
 * Floating mini player: dark bar with the current track, the show on air
 * (presenter cutout kept inside its own box), volume, a link to the full
 * player and a big play button.
 */
const PersistentPlayer = () => {
  const { playing, muted, volume, setVolume, toggle, toggleMute } = usePlayer();
  const { show, presenter, track } = useNowOnAir();
  const liveSlots = usePresenterSlots('https://clr.koodh.com/api/rds/grk/presenter-image/');

  const trackTitle = track.title || '';
  const trackArtist = track.artist || '';
  const showName = show || '';
  const hostName = presenter.name || '';

  return (
    <div className="relative max-w-5xl mx-auto px-2 md:px-4">
      <div
        className="relative flex items-center gap-3 md:gap-4 rounded-2xl bg-[#062a4a] ring-1 ring-white/10 shadow-2xl p-2 md:p-2.5 text-white"
        data-testid="persistent-player"
      >
        {/* Track */}
        <Link
          to="/luister"
          className="flex items-center gap-3 min-w-0 flex-1 rounded-xl hover:bg-white/5 transition-colors pr-2"
          aria-label="Open de player"
        >
          <div className="flex-shrink-0 w-12 h-12 md:w-14 md:h-14 rounded-xl overflow-hidden ring-1 ring-white/10" aria-hidden="true">
            <CoverImage src={track.cover} alt={trackTitle} />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-white/60 leading-none">Nu speelt</div>
            <div className="text-sm md:text-base font-bold leading-tight truncate mt-1">{trackTitle || 'GRK'}</div>
            <div className="text-xs md:text-sm text-white/70 leading-tight truncate">{trackArtist || 'the feelgood station'}</div>
          </div>
        </Link>

        {/* Show on air (desktop) */}
        {showName && (
          <div className="hidden lg:flex items-center gap-3 min-w-0 max-w-[16rem] pl-4 border-l border-white/10">
            {liveSlots.length > 0 && (
              <div
                className="relative flex-shrink-0 w-14 h-14 rounded-xl overflow-hidden bg-[#0a3a6b]"
                aria-hidden="true"
                data-testid="persistent-player-presenter-cutout"
              >
                <PresenterStack slots={liveSlots} className="presenter-stack--inside" />
              </div>
            )}
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-white/60 leading-none">Nu op GRK</div>
              <div className="text-sm font-bold leading-tight truncate mt-1">{showName}</div>
              {hostName && <div className="text-xs text-white/70 leading-tight truncate">met {hostName}</div>}
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center gap-1 md:gap-2 flex-shrink-0">
          <div className="hidden md:block">
            <VolumeControl value={volume} onChange={setVolume} muted={muted} onToggleMute={toggleMute} dark />
          </div>
          <Link
            to="/luister"
            aria-label="Open de player"
            title="Open de player"
            data-testid="persistent-player-open"
            className="hidden md:flex w-10 h-10 rounded-full items-center justify-center text-white hover:bg-white/10 transition"
          >
            <Maximize2 size={18} />
          </Link>
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? 'Pauzeren' : 'Afspelen'}
            data-testid="persistent-player-play-btn"
            className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-white text-[#062a4a] flex items-center justify-center hover:scale-105 transition-transform"
          >
            {playing ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" className="ml-1" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PersistentPlayer;
