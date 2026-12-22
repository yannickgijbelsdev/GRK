import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCookieConsent } from '../context/CookieConsentContext';

const PAGES = [
  { label: 'Nieuws uit de buurt', to: '/nieuws' },
  { label: 'Social Club', to: '/social-club' },
  { label: 'Sport op maandag', to: '/sport-op-maandag' },
  { label: 'Club Genk On Stage', to: '/club-genk-on-stage' },
  { label: 'Events & Tickets', to: '/events-tickets' },
  { label: "Programma's", to: '/programmering' },
];

const FOCUS = 'rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white';
const LINK = `underline-offset-4 decoration-2 hover:underline ${FOCUS}`;
const INLINE_LINK = `underline underline-offset-4 decoration-2 decoration-white/40 hover:decoration-white transition-colors ${FOCUS}`;

const Footer = () => {
  const { pathname } = useLocation();
  const { openPreferences } = useCookieConsent();
  // The player popup (/luister) has no menu or footer.
  if (pathname.startsWith('/luister')) return null;

  return (
    <footer className="text-white" style={{ background: '#0a3a6b' }}>
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-12 lg:py-16 flex flex-col lg:flex-row lg:justify-between gap-12 lg:gap-20">
        <div className="flex flex-col sm:flex-row gap-6 sm:gap-8">
          <Link to="/" aria-label="GRK, naar de homepage" className={`flex-shrink-0 self-start ${FOCUS}`}>
            <img src="/assets/grk-logo.png" alt="" className="h-24 w-24 lg:h-28 lg:w-28 rounded-full object-contain" />
          </Link>
          <div className="max-w-lg">
            <p className="text-2xl lg:text-[1.75rem] font-bold leading-snug">
              Luister naar GRK op 107.4 FM in Genk, via DAB+ in Limburg of met{' '}
              <a href="https://radioplayer.be/nl" target="_blank" rel="noopener noreferrer" className={INLINE_LINK}>Radioplayer</a>.
            </p>
            <div className="mt-6 flex flex-wrap gap-x-7 gap-y-3 text-base">
              <a href="mailto:info@grk.fm" className={LINK} data-testid="footer-contact-email">info@grk.fm</a>
              <a href="https://www.instagram.com/radio.grk/" target="_blank" rel="noopener noreferrer" className={LINK}>Instagram</a>
              <a href="https://www.facebook.com/RadioGRK/?locale=nl_BE" target="_blank" rel="noopener noreferrer" className={LINK}>Facebook</a>
            </div>
          </div>
        </div>

        <nav aria-label="Onderaan de site" className="flex-shrink-0 lg:pt-1">
          <ul className="grid grid-flow-col grid-rows-3 justify-start gap-x-8 sm:gap-x-14 gap-y-4 text-base font-medium">
            {PAGES.map((page) => (
              <li key={page.to}><Link to={page.to} className={LINK}>{page.label}</Link></li>
            ))}
          </ul>
        </nav>
      </div>

      <div style={{ background: '#062a4a' }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 text-sm text-white/75">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
            <span>&copy; {new Date().getFullYear()} GRK</span>
            <Link to="/voorwaarden" className={LINK}>Algemene voorwaarden</Link>
            <Link to="/privacy" className={LINK}>Privacybeleid</Link>
            <Link to="/cookies" className={LINK}>Cookiebeleid</Link>
            <button type="button" onClick={openPreferences} data-testid="footer-cookie-prefs-btn" className={LINK}>
              Cookievoorkeuren
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-x-10 gap-y-5 flex-shrink-0">
            <img
              src="/assets/regio-plus-logo-trim.png"
              alt="Regio+"
              className="h-8 w-auto"
              data-testid="footer-regio-plus-logo"
            />
            <a
              href="https://koodh.com"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-baseline gap-2.5 text-white whitespace-nowrap ${FOCUS}`}
              data-testid="footer-koodh-logo"
            >
              Website gemaakt door
              <img src="/assets/koodh-logo-white.png" alt="Koodh" className="h-[18px] w-auto" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
