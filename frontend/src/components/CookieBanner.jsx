import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, Check } from 'lucide-react';
import { useCookieConsent, DEFAULT_PREFS } from '../context/CookieConsentContext';

// Refuse and allow must look the same: neither choice may be nudged.
const CHOICE = 'min-h-[3.25rem] px-7 rounded-full bg-[#062a4a] text-white text-base font-bold hover:bg-[#2a5d99] transition-colors focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#2a5d99]';
const QUIET = 'min-h-[2.75rem] px-4 rounded-full text-[#2a5d99] text-base font-semibold hover:bg-[#eef3f8] transition-colors focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#2a5d99]';

const Toggle = ({ checked, onChange, labelledBy }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-labelledby={labelledBy}
    onClick={() => onChange(!checked)}
    data-testid="cookie-media-toggle"
    className={`relative w-14 h-8 rounded-full transition-colors flex-shrink-0 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#2a5d99] ${checked ? 'bg-[#2a5d99]' : 'bg-[#8296ab]'}`}
  >
    <span className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full flex items-center justify-center transition-transform ${checked ? 'translate-x-6' : ''}`}>
      {checked && <Check size={15} strokeWidth={3.5} className="text-[#2a5d99]" aria-hidden="true" />}
    </span>
  </button>
);

const CookieBanner = () => {
  const { bannerOpen, optionsOpen, setOptionsOpen, consent, acceptAll, rejectAll, savePreferences } = useCookieConsent();
  const [media, setMedia] = useState(false);

  // Show the saved choice each time the banner opens.
  useEffect(() => {
    if (bannerOpen) setMedia(!!{ ...DEFAULT_PREFS, ...(consent || {}) }.media);
  }, [bannerOpen, consent]);

  if (!bannerOpen) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] p-3 md:p-5 pointer-events-none">
      <section
        aria-labelledby="cookie-title"
        data-testid="cookie-banner"
        className="pointer-events-auto max-w-6xl mx-auto max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-3xl bg-white text-[#24405c] ring-1 ring-[#062a4a]/10 shadow-[0_16px_56px_rgba(6,42,74,0.38)] p-5 md:p-8 motion-safe:animate-in motion-safe:slide-in-from-bottom-8 motion-safe:fade-in motion-safe:duration-500"
      >
        {!optionsOpen ? (
          <div className="lg:flex lg:items-center lg:gap-10">
            <div className="flex gap-5 flex-1 min-w-0">
              <span className="hidden sm:flex flex-shrink-0 w-14 h-14 rounded-full bg-[#062a4a] text-white items-center justify-center ring-[6px] ring-[#d8e4f0]" aria-hidden="true">
                <Cookie size={28} />
              </span>
              <div>
                <h2 id="cookie-title" className="text-[#062a4a] font-black text-xl md:text-2xl leading-tight tracking-tight mb-2">Cookies op GRK</h2>
                <p className="text-base leading-relaxed">
                  GRK (Genker Radio Kontakt vzw) bewaart alleen wat nodig is voor de site en de radiospeler. Met jouw toestemming tonen we ook video&apos;s en berichten van platformen zoals YouTube en Vimeo, die cookies kunnen plaatsen. Weiger je, dan zie je daar een melding. Je keuze wijzigen kan altijd onderaan de site.{' '}
                  <Link to="/cookies" className="font-semibold underline underline-offset-4 text-[#2a5d99]">Cookiebeleid</Link>
                </p>
              </div>
            </div>
            <div className="mt-5 lg:mt-0 lg:w-72 flex-shrink-0">
              <div className="grid grid-cols-2 gap-3">
                <button type="button" data-testid="cookie-reject-btn" onClick={rejectAll} className={CHOICE}>Weigeren</button>
                <button type="button" data-testid="cookie-accept-btn" onClick={acceptAll} className={CHOICE}>Toestaan</button>
              </div>
              <button type="button" data-testid="cookie-options-btn" onClick={() => setOptionsOpen(true)} className={`${QUIET} w-full mt-2`}>Voorkeuren bekijken</button>
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto">
            <h2 id="cookie-title" className="text-[#062a4a] font-black text-xl md:text-2xl leading-tight tracking-tight">Cookievoorkeuren</h2>
            <div className="mt-3 divide-y divide-[#d8e2ed]">
              <div className="flex items-start gap-5 py-5">
                <div className="flex-1 min-w-0">
                  <h3 className="text-[#062a4a] text-lg font-bold">Noodzakelijk</h3>
                  <p className="text-base leading-relaxed">Je cookiekeuze en wat de radiospeler nodig heeft, zoals je volume.</p>
                </div>
                <span className="flex-shrink-0 text-base font-semibold text-[#062a4a] pt-0.5">Altijd aan</span>
              </div>
              <div className="flex items-start gap-5 py-5">
                <div className="flex-1 min-w-0">
                  <h3 id="cookie-media-label" className="text-[#062a4a] text-lg font-bold">Externe media</h3>
                  <p className="text-base leading-relaxed">Video&apos;s, audio en berichten van onder meer YouTube, Vimeo, Spotify en Facebook. Zij ontvangen je IP-adres en kunnen cookies plaatsen.</p>
                </div>
                <Toggle checked={media} onChange={setMedia} labelledBy="cookie-media-label" />
              </div>
            </div>
            <div className="mt-2 flex flex-col sm:flex-row sm:items-center gap-3">
              <button type="button" data-testid="cookie-save-btn" onClick={() => savePreferences({ media })} className={CHOICE}>Keuze opslaan</button>
              <button type="button" data-testid="cookie-reject-btn-2" onClick={rejectAll} className={CHOICE}>Weigeren</button>
              <button type="button" data-testid="cookie-back-btn" onClick={() => setOptionsOpen(false)} className={`${QUIET} sm:ml-auto`}>Terug</button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default CookieBanner;
