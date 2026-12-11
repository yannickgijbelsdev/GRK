// Opens the live player (/luister) in its own popup window, like a radio
// web player. Returns false when the browser blocked the popup, so the
// caller can fall back to opening the page in the current tab.
export const PLAYER_WINDOW = 'grk-player';

export const openPlayerPopup = () => {
  if (typeof window === 'undefined') return false;
  const w = 980;
  const h = 760;
  const left = Math.max(0, Math.round((window.screen.width - w) / 2));
  const top = Math.max(0, Math.round((window.screen.height - h) / 2));
  const win = window.open(
    '/luister?autoplay=1',
    PLAYER_WINDOW,
    `popup=yes,width=${w},height=${h},left=${left},top=${top},resizable=yes,scrollbars=yes`,
  );
  if (!win) return false;
  win.focus();
  return true;
};

// From inside the popup: open a page of the site in the main window
// (or a new tab when the main window is gone).
export const openInMainWindow = (path) => {
  try {
    if (window.opener && !window.opener.closed) {
      window.opener.location.href = path;
      window.opener.focus();
      return;
    }
  } catch { /* cross-origin or closed */ }
  window.open(path, '_blank', 'noopener');
};
