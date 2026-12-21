import React from 'react';
import EmbedConsent from './EmbedConsent';
import { useCookieConsent } from '../context/CookieConsentContext';
import { needsMediaConsent } from '../lib/embeds';

// Append parameters that ask the embed provider (Vimeo/YouTube/iframe) to
// autoplay muted. The audio stream is the primary source; the hero video is
// visual-only so we don't want its own audio track competing with it.
const withMutedParams = (url) => {
  if (!url) return url;
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}muted=1&mute=1&autoplay=1`;
};

// With sound (the player's "Kijk live"): autoplay, explicitly not muted.
const withSoundParams = (url) => {
  if (!url) return url;
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}muted=0&mute=0&autoplay=1`;
};

/**
 * ShowVideo — gestileerde iframe-wrapper voor de Vimeo/iframe livestream van
 * de huidige show. Verschijnt centraal in de hero op de plek waar normaal de
 * presenter foto / vinyl staat.
 */
const ShowVideo = ({ embedUrl, title = '', withSound = false, className = 'hero-show-video relative mx-auto pointer-events-auto z-[7]' }) => {
  const { isAllowed } = useCookieConsent();
  const src = withSound ? withSoundParams(embedUrl) : withMutedParams(embedUrl);
  if (!src) return null;
  return (
    // In the normal page flow, centred; the hero adds the room for the header.
    <div className={className}>
      <div className="show-video-frame">
        {needsMediaConsent(src) && !isAllowed('media') ? <EmbedConsent src={src} /> : <iframe
          src={src}
          title={title || 'Livestream'}
          className="show-video-iframe"
          frameBorder="0"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          data-testid="show-livestream-iframe"
        />}
      </div>
    </div>
  );
};

export default ShowVideo;
