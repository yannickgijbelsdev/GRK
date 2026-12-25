/**
 * Chromecast, in Chrome and Edge. Google's script only loads once the visitor
 * clicks the cast button, so watching alone sends nothing to Google (this is
 * also what the privacy page says).
 */
const SCRIPT = 'https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';

export const canChromecast = () => !!(window.chrome && window.PresentationRequest);

let ready = null;
const loadCast = () => {
  ready = ready || new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const failed = () => { ready = null; script.remove(); reject(new Error('Cast is not available')); };
    window.__onGCastApiAvailable = (ok) => {
      const { chrome, cast } = window;
      if (!ok || !cast || !cast.framework) { failed(); return; }
      const context = cast.framework.CastContext.getInstance();
      context.setOptions({
        receiverApplicationId: chrome.cast.media.DEFAULT_MEDIA_RECEIVER_APP_ID,
        autoJoinPolicy: chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED,
      });
      resolve(context);
    };
    script.onerror = failed;
    script.src = SCRIPT;
    document.head.append(script);
  });
  return ready;
};

/**
 * Cast one live HLS stream. `onStart(deviceName)` and `onEnd()` follow the
 * session. Returns { open, stop, dispose }.
 */
export const createCaster = ({ source, title, onStart, onEnd }) => {
  let context = null;
  let disposed = false;

  const send = async (session) => {
    const { media } = window.chrome.cast;
    const info = new media.MediaInfo(source, 'application/vnd.apple.mpegurl');
    info.streamType = media.StreamType.LIVE;
    info.metadata = new media.GenericMediaMetadata();
    info.metadata.title = title;
    onStart(session.getCastDevice().friendlyName || 'je tv');
    try { await session.loadMedia(new media.LoadRequest(info)); } catch { session.endSession(true); }
  };

  const onState = (e) => {
    const { SessionState } = window.cast.framework;
    if (e.sessionState === SessionState.SESSION_STARTED || e.sessionState === SessionState.SESSION_RESUMED) {
      send(context.getCurrentSession());
    } else if (e.sessionState === SessionState.SESSION_ENDED) onEnd();
  };

  const stop = () => { if (context && context.getCurrentSession()) context.endCurrentSession(true); };

  return {
    // The visitor may close the list of devices again: nothing to do then.
    open: async () => {
      try {
        const loaded = await loadCast();
        if (disposed) return;
        if (!context) {
          context = loaded;
          context.addEventListener(window.cast.framework.CastContextEventType.SESSION_STATE_CHANGED, onState);
        }
        await context.requestSession();
      } catch { /* noop */ }
    },
    stop,
    dispose: () => {
      disposed = true;
      if (!context) return;
      context.removeEventListener(window.cast.framework.CastContextEventType.SESSION_STATE_CHANGED, onState);
      stop();
    },
  };
};
