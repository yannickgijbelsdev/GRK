/**
 * Third-party embeds (YouTube, Vimeo, …) may only load once the visitor has
 * allowed external media. Koodh hosts our own CMS and video pages, so those
 * are not third-party.
 */
const OWN_HOSTS = ['grk.fm', 'koodh.com'];

const PROVIDERS = [
  ['youtube.com', 'YouTube'],
  ['youtube-nocookie.com', 'YouTube'],
  ['vimeo.com', 'Vimeo'],
  ['spotify.com', 'Spotify'],
  ['soundcloud.com', 'SoundCloud'],
  ['facebook.com', 'Facebook'],
  ['instagram.com', 'Instagram'],
  ['twitter.com', 'X'],
  ['tiktok.com', 'TikTok'],
];

const hostOf = (src) => {
  try { return new URL(src, window.location.origin).hostname.toLowerCase(); } catch { return ''; }
};
const matches = (host, domain) => host === domain || host.endsWith(`.${domain}`);

export const needsMediaConsent = (src) => {
  const host = hostOf(src);
  return host !== window.location.hostname && !OWN_HOSTS.some((d) => matches(host, d));
};

export const embedProvider = (src) => {
  const host = hostOf(src);
  const hit = PROVIDERS.find(([domain]) => matches(host, domain));
  return hit ? hit[1] : (host || 'een extern platform');
};

/**
 * Replace third-party iframes in already sanitized HTML by a notice with a
 * button. Clicks on [data-allow-media] are handled by the component that
 * renders the HTML.
 */
export const blockEmbeds = (html) => {
  if (!/<iframe/i.test(html)) return html;
  // A parsed document is inert: nothing in it loads.
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('iframe').forEach((frame) => {
    const src = frame.getAttribute('src') || '';
    if (!needsMediaConsent(src)) return;
    const provider = embedProvider(src);
    const box = doc.createElement('div');
    // Editors often wrap a player in a padded box and position it absolutely.
    box.className = frame.style.position === 'absolute'
      ? 'embed-consent embed-consent--fill'
      : 'embed-consent';
    const text = doc.createElement('p');
    text.textContent = `Deze inhoud komt van ${provider}. Als je ze toestaat, ontvangt ${provider} je IP-adres en kan het cookies plaatsen.`;
    const button = doc.createElement('button');
    button.type = 'button';
    button.setAttribute('data-allow-media', '');
    button.textContent = 'Externe media toestaan';
    const link = doc.createElement('a');
    link.href = '/cookies';
    link.textContent = 'Meer over cookies';
    box.append(text, button, link);
    frame.replaceWith(box);
  });
  return doc.body.innerHTML;
};
