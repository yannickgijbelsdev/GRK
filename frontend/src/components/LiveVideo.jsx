import React, { useEffect, useRef, useState } from 'react';
import { VolumeX } from 'lucide-react';
import { canChromecast, createCaster } from '../lib/chromecast';

const WATCH = /^https:\/\/clr\.koodh\.com\/api\/videos\/watch\/[\w-]+(?=$|[?#])/;

/** The HLS playlist when `embedUrl` is a live video endpoint of Clara, else ''. */
export const liveSource = (embedUrl) => {
  const m = WATCH.exec(embedUrl || '');
  return m ? `${m[0]}/live.m3u8` : '';
};

// Safari plays HLS by itself, and only then it can send the video to AirPlay.
const hasAirPlay = () => 'WebKitPlaybackTargetAvailabilityEvent' in window;

/**
 * LiveVideo — Clara's live video on the page itself instead of in an iframe.
 * A page may not turn on sound or open the AirPlay/Chromecast list inside
 * someone else's iframe, so this is what lets the player's own buttons do it.
 *
 * `onCast` receives { kind: 'airplay' | 'chromecast', open } while casting is
 * possible, else null.
 */
const LiveVideo = ({ source, title, volume, muted, onCast, className }) => {
  const videoRef = useRef(null);
  const casterRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(false);
  const [refused, setRefused] = useState(false); // the browser refused sound
  const [device, setDevice] = useState('');
  const onCastRef = useRef(onCast);
  onCastRef.current = onCast;

  useEffect(() => {
    const v = videoRef.current;
    v.volume = volume;
    v.muted = muted || volume === 0;
    setRefused(false);
  }, [volume, muted]);

  useEffect(() => {
    const v = videoRef.current;
    let hls = null;
    let active = false;
    let casting = false;
    let gone = false;
    let timer = 0;

    const play = () => {
      v.play().catch((err) => {
        if (gone || !active || err.name !== 'NotAllowedError') return;
        v.muted = true;
        setRefused(true);
        v.play().catch(() => {});
      });
    };
    const stop = () => {
      active = false;
      if (hls) { hls.destroy(); hls = null; }
      v.removeAttribute('src');
      v.load();
      if (!gone) setPlaying(false);
    };
    const start = async () => {
      active = true;
      // Right away, so iOS still counts it as the visitor's tap.
      if (hasAirPlay()) { v.src = source; play(); return; }
      let Hls;
      try { Hls = (await import('hls.js/light')).default; } catch { active = false; return; }
      if (gone || !active) return;
      if (!Hls.isSupported()) { v.src = source; play(); return; }
      let mended = 0;
      const h = new Hls({ liveSyncDurationCount: 3, liveMaxLatencyDurationCount: 7, backBufferLength: 30 });
      hls = h;
      h.on(Hls.Events.MANIFEST_PARSED, play);
      h.on(Hls.Events.ERROR, (_, e) => {
        if (!e.fatal || hls !== h) return;
        if (e.type === Hls.ErrorTypes.MEDIA_ERROR && Date.now() - mended > 5000) {
          mended = Date.now();
          h.recoverMediaError();
          play();
        } else stop();
      });
      h.loadSource(source);
      h.attachMedia(v);
    };
    // Not live (any more): look again every 5 seconds.
    const look = async () => {
      if (!active && !casting) {
        try {
          const r = await fetch(source, { cache: 'no-store' });
          if (r.ok && !(await r.text()).includes('#EXT-X-ENDLIST') && !active && !casting && !gone) start();
        } catch { /* try again */ }
      }
      if (!gone) timer = setTimeout(look, 5000);
    };

    const onPlaying = () => { setPlaying(true); setSeen(true); };
    const onError = () => { if (!hls && active) stop(); };
    v.addEventListener('playing', onPlaying);
    v.addEventListener('ended', stop);
    v.addEventListener('error', onError);

    // Safari says when there is an AirPlay device nearby.
    const onAirPlay = (e) => onCastRef.current(
      e.availability === 'available' ? { kind: 'airplay', open: () => v.webkitShowPlaybackTargetPicker() } : null,
    );
    if (hasAirPlay()) {
      v.addEventListener('webkitplaybacktargetavailabilitychanged', onAirPlay);
    } else if (canChromecast()) {
      casterRef.current = createCaster({
        source,
        title,
        onStart: (name) => { casting = true; stop(); setDevice(name); },
        onEnd: () => { casting = false; setDevice(''); start(); },
      });
      onCastRef.current({ kind: 'chromecast', open: casterRef.current.open });
    }

    start();
    timer = setTimeout(look, 5000);
    return () => {
      gone = true;
      clearTimeout(timer);
      v.removeEventListener('playing', onPlaying);
      v.removeEventListener('ended', stop);
      v.removeEventListener('error', onError);
      v.removeEventListener('webkitplaybacktargetavailabilitychanged', onAirPlay);
      if (casterRef.current) { casterRef.current.dispose(); casterRef.current = null; }
      onCastRef.current(null);
      stop();
    };
    // The title only names the video on the tv.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source]);

  const soundOn = () => {
    const v = videoRef.current;
    v.muted = false;
    if (!v.volume) v.volume = 1;
    v.play().catch(() => {});
    setRefused(false);
  };

  return (
    <div className={className}>
      <div className="show-video-frame">
        <video
          ref={videoRef}
          playsInline
          controls={playing}
          x-webkit-airplay="allow"
          title={title}
          className="absolute inset-0 w-full h-full object-contain"
          data-testid="live-video"
        />
        {!playing && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-white bg-[#09090b]" role="status">
            {device ? (
              <>
                <span>Speelt af op {device}</span>
                <button type="button" onClick={() => casterRef.current && casterRef.current.stop()} className="rounded-full bg-white text-[#062a4a] px-5 py-2 text-sm font-semibold">
                  Stop op tv
                </button>
              </>
            ) : (
              <span>{seen ? 'Even geen beeld' : 'De video wordt geladen'}</span>
            )}
          </div>
        )}
        {playing && refused && !muted && (
          <button type="button" onClick={soundOn} className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-white text-[#062a4a] px-4 py-2 text-sm font-semibold">
            <VolumeX size={18} />
            Geluid aan
          </button>
        )}
      </div>
    </div>
  );
};

export default LiveVideo;
