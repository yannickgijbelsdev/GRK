import React from 'react';
import { Link } from 'react-router-dom';
import { useCookieConsent } from '../context/CookieConsentContext';
import { embedProvider } from '../lib/embeds';

/** Shown in place of a third-party player until external media are allowed. */
const EmbedConsent = ({ src }) => {
  const { allowMedia } = useCookieConsent();
  const provider = embedProvider(src);
  return (
    <div className="embed-consent embed-consent--fill" data-testid="embed-consent">
      <p>Deze inhoud komt van {provider}. Als je ze toestaat, ontvangt {provider} je IP-adres en kan het cookies plaatsen.</p>
      <button type="button" onClick={allowMedia}>Externe media toestaan</button>
      <Link to="/cookies">Meer over cookies</Link>
    </div>
  );
};

export default EmbedConsent;
