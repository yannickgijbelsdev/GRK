// Opens the live player (/luister-live; /luister works too) in its own popup window, like a radio
// web player. Returns false when the browser blocked the popup, so the
// caller can fall back to opening the page in the current tab.
export const PLAYER_WINDOW = 'grk-player';

// Phones and tablets open "popups" as a new tab, which is awkward there:
// they get the player in the same tab instead.
export const isMobileDevice = () => {
  if (typeof window === 'undefined') return false;
  try {
    return window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;
  } catch {
    return window.innerWidth < 768;
  }
};

export const openPlayerPopup = () => {
  if (typeof window === 'undefined') return false;
  if (isMobileDevice()) return false;
  const w = 980;
  const h = 760;
  const left = Math.max(0, Math.round((window.screen.width - w) / 2));
  const top = Math.max(0, Math.round((window.screen.height - h) / 2));
  const win = window.open(
    '/luister-live?autoplay=1',
    PLAYER_WINDOW,
    `popup=yes,width=${w},height=${h},left=${left},top=${top},resizable=yes,scrollbars=yes`,
  );
  if (!win) return false;
  win.focus();
  return true;
};

// From the player: open a page of the site. In the desktop popup it opens in
// the main window; on mobile (or when the player is not a popup) it simply
// navigates in the same tab, and the stream keeps playing.
export const openInMainWindow = (path, navigate) => {
  try {
    if (!isMobileDevice() && window.opener && !window.opener.closed) {
      window.opener.location.href = path;
      window.opener.focus();
      return;
    }
  } catch { /* cross-origin or closed */ }
  if (navigate) navigate(path);
  else window.location.href = path;
};
