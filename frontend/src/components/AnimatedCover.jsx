import React, { useState } from 'react';
import CoverImage from './CoverImage';

const CLARA_ORIGIN = 'https://clr.koodh.com';

/**
 * Article cover that can move. When Clara sends an `image_animation`
 * (a countdown, an animated scene or a looping video), its embed page is
 * shown over the photo; the photo stays underneath while it loads and for
 * search engines / social previews. Clicks go to the card underneath.
 */
const AnimatedCover = ({ article, src, alt = '', eager = false }) => {
  const anim = article?.image_animation;
  const [ready, setReady] = useState(false);
  // Clara sends the embed as a path on its own domain ("/api/news/…/image").
  const rawEmbed = (anim?.embed_url || '').trim();
  const absolute = rawEmbed.startsWith('/') ? `${CLARA_ORIGIN}${rawEmbed}` : rawEmbed;
  const embed = /^https:\/\//.test(absolute) ? absolute : '';

  return (
    <div className="relative w-full h-full">
      <CoverImage src={src} alt={alt} />
      {embed && (
        <iframe
          src={embed}
          title={alt || 'Animatie'}
          loading={eager ? 'eager' : 'lazy'}
          onLoad={() => setReady(true)}
          referrerPolicy="no-referrer"
          sandbox="allow-scripts"
          tabIndex={-1}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full border-0 pointer-events-none transition-opacity duration-500"
          style={{ opacity: ready ? 1 : 0 }}
          data-testid="animated-cover"
        />
      )}
    </div>
  );
};

export default AnimatedCover;
