import DOMPurify from 'dompurify';
import { blockEmbeds } from './embeds';

/**
 * HTML coming from the Clara API (article bodies, liveblog entries, video
 * embeds) is rendered with dangerouslySetInnerHTML. Everything goes through
 * DOMPurify first so a compromised or mistaken CMS entry cannot run scripts
 * on grk.fm.
 */

// Hosts that may be embedded as <iframe> inside article / liveblog content.
const IFRAME_HOSTS = [
  'youtube.com',
  'youtube-nocookie.com',
  'player.vimeo.com',
  'vimeo.com',
  'open.spotify.com',
  'w.soundcloud.com',
  'www.facebook.com',
  'www.instagram.com',
  'platform.twitter.com',
  'www.tiktok.com',
  'clr.koodh.com',
  'koodh.com',
];

const hostAllowed = (src) => {
  try {
    const u = new URL(src, window.location.origin);
    if (u.protocol !== 'https:') return false;
    const host = u.hostname.toLowerCase();
    return IFRAME_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
  } catch {
    return false;
  }
};

let hooksInstalled = false;
const installHooks = () => {
  if (hooksInstalled || typeof window === 'undefined') return;
  hooksInstalled = true;
  DOMPurify.addHook('uponSanitizeElement', (node, data) => {
    if (data.tagName === 'iframe') {
      const src = node.getAttribute('src') || '';
      if (!hostAllowed(src)) node.parentNode?.removeChild(node);
    }
  });
  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    // Links that open a new tab must not get access to window.opener.
    if (node.tagName === 'A' && node.getAttribute('target') === '_blank') {
      node.setAttribute('rel', 'noopener noreferrer');
    }
  });
};

const CONFIG = {
  ADD_TAGS: ['iframe'],
  ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'target', 'loading', 'referrerpolicy'],
  FORBID_TAGS: ['style', 'form', 'input', 'button', 'textarea', 'select', 'object', 'embed'],
};

/** `allowMedia`: false replaces third-party embeds by a consent notice. */
export const sanitizeHtml = (html = '', { allowMedia = false } = {}) => {
  if (!html || typeof html !== 'string') return '';
  installHooks();
  const clean = DOMPurify.sanitize(html, CONFIG);
  return allowMedia ? clean : blockEmbeds(clean);
};

/** Returns the URL only when it is an absolute http(s) URL, otherwise ''. */
export const safeHttpUrl = (url, { httpsOnly = false } = {}) => {
  if (!url || typeof url !== 'string') return '';
  try {
    const u = new URL(url.trim());
    if (u.protocol === 'https:' || (!httpsOnly && u.protocol === 'http:')) return u.toString();
  } catch { /* invalid */ }
  return '';
};
