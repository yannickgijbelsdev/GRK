import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Instagram, Facebook, Radio } from 'lucide-react';
import { useCookieConsent } from '../context/CookieConsentContext';

const HEADING = 'text-white/60 text-sm font-semibold mb-4';
const SOCIAL = 'w-9 h-9 rounded-full border border-white/25 flex items-center justify-center hover:bg-white/10 transition-colors';

const Footer = () => {
  const { pathname } = useLocation();
  const { openPreferences } = useCookieConsent();
  // The player popup (/luister) has no menu or footer.
  if (pathname.startsWith('/luister')) return null;

  return (
    <footer className="relative overflow-hidden text-white" style={{ background: '#062a4a' }}>
      {/* Animated rings — same effect as the header */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {[300, 500, 700, 900, 1100, 1300, 1500].map((size, i) => (
          <div
            key={`fr-${i}`}
            className="footer-ring"
            style={{
              width: `${size}px`,
              height: `${size}px`,
              marginLeft: `-${size / 2}px`,
              marginTop: `-${size / 2}px`,
            }}
          />
        ))}
      </div>

      <div className="relative max-w-7xl mx-auto px-6 lg:px-10 pt-14 pb-10 grid grid-cols-2 md:grid-cols-12 gap-x-8 gap-y-10">
        {/* Brand */}
        <div className="col-span-2 md:col-span-4 space-y-5">
          <img src="/assets/grk-logo.png" alt="GRK" className="h-16 w-16 object-contain" />
          <p className="text-white/70 text-sm leading-relaxed max-w-xs">
            De stadsradio van Genk &mdash; the feelgood station.
          </p>
          <div className="flex items-center gap-3">
            <a href="https://www.instagram.com/radio.grk/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className={SOCIAL}><Instagram size={17}/></a>
            <a href="https://www.facebook.com/RadioGRK/?locale=nl_BE" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className={SOCIAL}><Facebook size={17}/></a>
            <a href="https://radioplayer.be/nl" target="_blank" rel="noopener noreferrer" aria-label="Radioplayer" className={SOCIAL}><Radio size={17}/></a>
          </div>
        </div>

        {/* Nieuws */}
        <nav className="md:col-span-2" aria-label="Nieuws">
          <h3 className={HEADING}>Nieuws</h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/nieuws" className="hover-pulse">Nieuws uit de buurt</Link></li>
            <li><Link to="/social-club" className="hover-pulse">Social Club</Link></li>
            <li><Link to="/sport-op-maandag" className="hover-pulse">Sport op maandag</Link></li>
            <li><Link to="/club-genk-on-stage" className="hover-pulse">Club Genk On Stage</Link></li>
          </ul>
        </nav>

        {/* Radio */}
        <nav className="md:col-span-2" aria-label="Radio">
          <h3 className={HEADING}>Radio</h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/programmering" className="hover-pulse">Programma&apos;s</Link></li>
            <li><Link to="/events-tickets" className="hover-pulse">Events &amp; Tickets</Link></li>
          </ul>
        </nav>

        {/* Luister via + contact */}
        <div className="col-span-2 md:col-span-4">
          <h3 className={HEADING}>Luister via</h3>
          <dl className="grid grid-cols-[4.5rem_1fr] gap-y-2.5 text-sm">
            <dt className="text-white/60">FM</dt>
            <dd className="font-semibold">107.4 <span className="text-white/70 font-normal">&mdash; Genk</span></dd>
            <dt className="text-white/60">DAB+</dt>
            <dd className="font-semibold">Limburg</dd>
            <dt className="text-white/60">App</dt>
            <dd><a href="https://www.radioplayer.be" target="_blank" rel="noopener noreferrer" className="font-semibold hover-pulse">Radioplayer</a></dd>
            <dt className="text-white/60">Online</dt>
            <dd><Link to="/" className="font-semibold hover-pulse">grk.fm</Link></dd>
            <dt className="text-white/60">Contact</dt>
            <dd>
              <a href="mailto:info@grk.fm" className="font-semibold hover-pulse" data-testid="footer-contact-email">info@grk.fm</a>
            </dd>
          </dl>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-xs text-white/60">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>&copy; {new Date().getFullYear()} GRK</span>
            <Link to="/voorwaarden" className="hover:text-white transition-colors">Algemene voorwaarden</Link>
            <Link to="/privacy" className="hover:text-white transition-colors">Privacybeleid</Link>
            <Link to="/cookies" className="hover:text-white transition-colors">Cookiebeleid</Link>
            <button
              type="button"
              onClick={openPreferences}
              data-testid="footer-cookie-prefs-btn"
              className="hover:text-white transition-colors"
            >
              Cookievoorkeuren
            </button>
          </div>
          <div className="flex items-center gap-6">
            <img
              src="/assets/regio-plus-logo.png"
              alt="Regio+"
              className="h-5 md:h-6 w-auto opacity-70 flex-shrink-0"
              data-testid="footer-regio-plus-logo"
            />
            <a
              href="https://koodh.com"
              target="_blank"
              rel="noopener noreferrer"
              className="opacity-70 hover:opacity-100 transition-opacity flex-shrink-0"
              aria-label="Koodh"
              data-testid="footer-koodh-logo"
            >
              <img
                src="/assets/koodh-logo.png"
                alt="Koodh"
                className="h-4 md:h-5 w-auto"
                style={{ filter: 'brightness(0) invert(1)' }}
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
