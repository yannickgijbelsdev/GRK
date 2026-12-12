import React from 'react';
import { useNavigate } from 'react-router-dom';
import { openPlayerPopup } from '../lib/playerPopup';
import { Play, Pause, Maximize2 } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { useNowOnAir } from '../hooks/useNowOnAir';
import CoverImage from './CoverImage';
import VolumeControl from './VolumeControl';
import PresenterStack, { usePresenterSlots } from './PresenterStack';

/**
 * Floating mini player: white bar with the current track, the show on air
 * (presenter cutout kept inside its own box), volume, a link to the full
 * player and a big play button.
 */
const PersistentPlayer = () => {
  const { playing, muted, volume, setVolume, toggle, toggleMute } = usePlayer();
  const navigate = useNavigate();
  // Open the player popup. Once the popup starts playing, this window
  // stops by itself (only one window plays at a time).
  const openPlayer = () => {
    if (!openPlayerPopup()) navigate('/luister-live', { state: { autoplay: !playing } });
  };
  const { show, presenter, track } = useNowOnAir();
  const liveSlots = usePresenterSlots('https://clr.koodh.com/api/rds/grk/presenter-image/');

  const trackTitle = track.title || '';
  const trackArtist = track.artist || '';
  const showName = show || '';
  const hostName = presenter.name || '';

  return (
    <div className="relative max-w-6xl mx-auto px-2 md:px-4">
      <div
        className="relative flex items-center gap-3 md:gap-4 rounded-3xl bg-white ring-1 ring-black/5 shadow-2xl p-2.5 md:p-3.5 text-[#062a4a]"
        data-testid="persistent-player"
      >
        {/* Track */}
        <button
          type="button"
          onClick={openPlayer}
          className="flex items-center gap-3 min-w-0 flex-1 rounded-xl hover:bg-[#f0f4fa] transition-colors pr-2 text-left"
          aria-label="Open de player"
        >
          <div className="flex-shrink-0 w-14 h-14 md:w-[4.5rem] md:h-[4.5rem] rounded-2xl overflow-hidden ring-1 ring-black/5" aria-hidden="true">
            <CoverImage src={track.cover} alt={trackTitle} />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#7b8fa6] leading-none">Nu speelt</div>
            <div className="text-base md:text-xl font-bold leading-tight truncate mt-1">{trackTitle || 'GRK'}</div>
            <div className="text-sm md:text-base text-[#4a6480] leading-tight truncate">{trackArtist || 'the feelgood station'}</div>
          </div>
        </button>

        {/* Show on air (desktop) */}
        {showName && (
          <div className="hidden lg:flex items-center gap-3 min-w-0 max-w-[20rem] pl-5 border-l border-[#e4ecf5]">
            {liveSlots.length > 0 && (
              <div
                className="relative flex-shrink-0 w-[4.5rem] h-[4.5rem] rounded-2xl overflow-hidden bg-[#f0f4fa]"
                aria-hidden="true"
                data-testid="persistent-player-presenter-cutout"
              >
                <PresenterStack slots={liveSlots} className="presenter-stack--inside" />
              </div>
            )}
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#7b8fa6] leading-none">Nu op GRK</div>
              <div className="text-base font-bold leading-tight truncate mt-1">{showName}</div>
              {hostName && <div className="text-sm text-[#4a6480] leading-tight truncate">met {hostName}</div>}
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center gap-1 md:gap-2 flex-shrink-0">
          <div className="hidden md:block">
            <VolumeControl value={volume} onChange={setVolume} muted={muted} onToggleMute={toggleMute} />
          </div>
          <button
            type="button"
            onClick={openPlayer}
            aria-label="Open de player"
            title="Open de player"
            data-testid="persistent-player-open"
            className="hidden md:flex w-11 h-11 rounded-full items-center justify-center text-[#2a5d99] hover:bg-[#f0f4fa] transition"
          >
            <Maximize2 size={20} />
          </button>
          <button
            type="button"
            /* Play opens the live player (like "Luister live"); while the
               stream is playing here, the button pauses it. */
            onClick={playing ? toggle : openPlayer}
            aria-label={playing ? 'Pauzeren' : 'Luister live'}
            data-testid="persistent-player-play-btn"
            className="w-14 h-14 md:w-[4.25rem] md:h-[4.25rem] rounded-full bg-[#2a5d99] text-white flex items-center justify-center hover:scale-105 transition-transform"
          >
            {playing ? <Pause size={26} fill="currentColor" /> : <Play size={26} fill="currentColor" className="ml-1" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PersistentPlayer;
