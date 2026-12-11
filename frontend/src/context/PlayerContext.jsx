import React, { createContext, useContext, useEffect, useRef, useState } from 'react';

const PlayerContext = createContext(null);

const STREAM_URL = 'https://grk.level27.be/stream';
const CHANNEL = 'grk-player';
const VOLUME_KEY = 'grk-radio-volume';

const readStoredVolume = () => {
  try {
    const raw = localStorage.getItem(VOLUME_KEY);
    if (raw == null) return 1;
    const v = parseFloat(raw);
    if (Number.isFinite(v) && v >= 0 && v <= 1) return v;
  } catch { /* noop */ }
  return 1;
};

export const PlayerProvider = ({ children }) => {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolumeState] = useState(readStoredVolume);

  // --- Cross-window coordination -------------------------------------------
  // The player popup (/luister) and the main site talk over a
  // BroadcastChannel:
  //  * only one window plays at a time (starting one pauses the others);
  //  * when the browser blocks autoplay in the popup, the window that opened
  //    it (which the listener just clicked in, so it may play) plays the
  //    stream instead, and the popup works as its remote control.
  const idRef = useRef(Math.random().toString(36).slice(2));
  const chanRef = useRef(null);
  const [remoteId, setRemoteId] = useState(null);
  const remoteIdRef = useRef(null);
  const [remote, setRemote] = useState({ playing: false, volume: 1, muted: false });
  const setRemoteTarget = (id) => { remoteIdRef.current = id; setRemoteId(id); };
  const send = (msg) => { try { chanRef.current && chanRef.current.postMessage({ ...msg, from: idRef.current }); } catch { /* noop */ } };

  // A single shared <audio> element for the live stream. Created lazily so a
  // child component can start playback from its own first effect (child
  // effects run before this provider's effects).
  const ensureAudio = () => {
    if (audioRef.current) return audioRef.current;
    const a = new Audio(STREAM_URL);
    a.preload = 'none';
    a.crossOrigin = 'anonymous';
    a.volume = volume;
    a.addEventListener('ended', () => setPlaying(false));
    a.addEventListener('error', () => setPlaying(false));
    audioRef.current = a;
    return a;
  };

  useEffect(() => {
    ensureAudio();
    return () => {
      const a = audioRef.current;
      if (a) a.pause();
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply volume changes to the live audio element
  useEffect(() => {
    const a = audioRef.current;
    if (a) a.volume = volume;
    try { localStorage.setItem(VOLUME_KEY, String(volume)); } catch { /* noop */ }
  }, [volume]);

  const setVolume = (v) => {
    const clamped = Math.max(0, Math.min(1, v));
    if (remoteIdRef.current) {
      setRemote((r) => ({ ...r, volume: clamped }));
      send({ type: 'cmd', to: remoteIdRef.current, action: 'volume', value: clamped });
      return;
    }
    setVolumeState(clamped);
    // Setting a positive volume implicitly unmutes.
    const a = audioRef.current;
    if (a && clamped > 0 && a.muted) {
      a.muted = false;
      setMuted(false);
    }
  };

  const pause = () => {
    const a = audioRef.current;
    if (!a) return;
    if (!a.paused) {
      a.pause();
      setPlaying(false);
    }
  };

  const localPlay = () => {
    const a = ensureAudio();
    try { a.src = STREAM_URL; a.load(); } catch (e) { /* ignore */ }
    return a.play().then(() => { setPlaying(true); return true; }).catch((err) => { setPlaying(false); throw err; });
  };

  // Play here. A user click always plays in this window and takes over from
  // a remote window.
  const play = () => {
    if (remoteIdRef.current) {
      send({ type: 'cmd', to: remoteIdRef.current, action: 'pause' });
      setRemoteTarget(null);
    }
    return localPlay().catch(() => false);
  };

  // Used by the popup on open: try to play here; if the browser blocks it,
  // ask the opener window to play and control that one instead.
  const autoplay = () => localPlay().catch(() => {
    try {
      if (window.opener && !window.opener.closed) {
        window.opener.postMessage({ grk: 'play-for-popup' }, window.location.origin);
      }
    } catch { /* noop */ }
    return false;
  });

  const toggle = () => {
    if (remoteIdRef.current) {
      if (remote.playing) { send({ type: 'cmd', to: remoteIdRef.current, action: 'pause' }); return; }
      play();
      return;
    }
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      play();
    } else {
      pause();
    }
  };

  const toggleMute = () => {
    if (remoteIdRef.current) { send({ type: 'cmd', to: remoteIdRef.current, action: 'mute' }); return; }
    const a = audioRef.current;
    if (!a) return;
    a.muted = !a.muted;
    setMuted(a.muted);
  };

  const skip = (delta) => {
    const a = audioRef.current;
    if (!a) return;
    try {
      const seekable = a.seekable;
      const lowerBound = seekable && seekable.length ? seekable.start(0) : 0;
      const upperBound = seekable && seekable.length ? seekable.end(0) : (a.duration || a.currentTime);
      const target = Math.max(lowerBound, Math.min(upperBound, a.currentTime + delta));
      if (Number.isFinite(target)) a.currentTime = target;
    } catch { /* live streams may not allow seeking — silently ignore */ }
  };

  const goLive = () => {
    const a = audioRef.current;
    if (!a) return;
    try { a.src = STREAM_URL; a.load(); } catch (e) { /* ignore */ }
    a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };

  // Latest handlers for the message listeners below.
  const handlersRef = useRef({});
  handlersRef.current = { play: localPlay, pause, setVolume, toggleMute };

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return undefined;
    const chan = new BroadcastChannel(CHANNEL);
    chanRef.current = chan;
    chan.onmessage = (e) => {
      const m = e.data || {};
      if (m.from === idRef.current) return;
      if (m.type === 'state') {
        // Another window started playing: stop here.
        const a = audioRef.current;
        if (m.playing && a && !a.paused) { a.pause(); setPlaying(false); }
        if (m.from === remoteIdRef.current) setRemote({ playing: !!m.playing, volume: m.volume, muted: !!m.muted });
      } else if (m.type === 'gone' && m.from === remoteIdRef.current) {
        setRemoteTarget(null);
        setRemote({ playing: false, volume: 1, muted: false });
      } else if (m.type === 'cmd' && m.to === idRef.current) {
        const h = handlersRef.current;
        if (m.action === 'pause') h.pause();
        if (m.action === 'play') h.play().catch(() => {});
        if (m.action === 'volume') h.setVolume(m.value);
        if (m.action === 'mute') h.toggleMute();
      }
    };
    const onMessage = (e) => {
      if (e.origin !== window.location.origin || !e.data) return;
      // The popup could not autoplay: play here on its behalf.
      if (e.data.grk === 'play-for-popup') {
        const a = audioRef.current;
        const already = a && !a.paused;
        (already ? Promise.resolve(true) : handlersRef.current.play()).then(() => {
          try { e.source.postMessage({ grk: 'remote-ok', id: idRef.current }, window.location.origin); } catch { /* noop */ }
        }).catch(() => {});
      }
      if (e.data.grk === 'remote-ok' && e.data.id) setRemoteTarget(e.data.id);
    };
    const onUnload = () => send({ type: 'gone' });
    window.addEventListener('message', onMessage);
    window.addEventListener('pagehide', onUnload);
    return () => {
      window.removeEventListener('message', onMessage);
      window.removeEventListener('pagehide', onUnload);
      chan.close();
      chanRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tell the other windows what this one is doing.
  useEffect(() => {
    send({ type: 'state', playing, volume, muted });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, volume, muted]);

  const isRemote = !!remoteId;
  const value = {
    playing: isRemote ? remote.playing : playing,
    muted: isRemote ? remote.muted : muted,
    volume: isRemote && Number.isFinite(remote.volume) ? remote.volume : volume,
    setVolume, toggle, toggleMute, pause, play, autoplay, skip, goLive, streamUrl: STREAM_URL,
  };

  return (
    <PlayerContext.Provider value={value}>
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayer = () => {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
};
