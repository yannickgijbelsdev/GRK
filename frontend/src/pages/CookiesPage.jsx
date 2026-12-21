import React from 'react';
import SEO from '../components/SEO';
import LegalPage, { Bullets, FactList, Strong, TextLink } from '../components/LegalPage';
import { useCookieConsent } from '../context/CookieConsentContext';

const BTN = 'inline-flex items-center px-6 py-3 rounded-full font-semibold transition-colors';

const ConsentStatus = () => {
  const { consent, openPreferences, rejectAll } = useCookieConsent();
  let status = 'Je hebt nog geen keuze gemaakt. Externe media blijven uit tot je ze toestaat.';
  if (consent) {
    status = consent.media
      ? 'Je hebt externe media toegestaan.'
      : 'Je hebt externe media geweigerd. Alleen noodzakelijke opslag is actief.';
  }
  return (
    <div className="rounded-2xl bg-[#eef3f8] p-6 mb-12" data-testid="cookie-status">
      <h2 className="text-[#062a4a] font-bold text-lg mb-1">Jouw keuze nu</h2>
      <p className="text-[#062a4a]/80 mb-4" aria-live="polite">{status}</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={openPreferences} data-testid="open-cookie-prefs-btn" className={`${BTN} bg-[#062a4a] text-white hover:bg-[#0a3a6b]`}>
          Cookievoorkeuren openen
        </button>
        {consent?.media && (
          <button type="button" onClick={rejectAll} data-testid="withdraw-consent-btn" className={`${BTN} border-2 border-[#062a4a] text-[#062a4a] hover:bg-[#062a4a] hover:text-white`}>
            Toestemming intrekken
          </button>
        )}
      </div>
    </div>
  );
};

const STORAGE = [
  {
    name: 'grk-cookie-consent',
    rows: [
      ['Doel', 'Onthoudt je cookiekeuze, zodat we die niet bij elk bezoek opnieuw vragen.'],
      ['Bewaartijd', '6 maanden. Daarna vragen we je keuze opnieuw.'],
    ],
  },
  {
    name: 'grk-radio-volume',
    rows: [
      ['Doel', 'Onthoudt het volume dat je in de radiospeler instelt.'],
      ['Bewaartijd', 'Tot je je browsergegevens wist.'],
    ],
  },
  {
    name: 'grk-recent-tracks',
    rows: [
      ['Doel', 'De nummers die GRK onlangs draaide, voor de lijst met vorige tracks. Dit is niet jouw persoonlijke luistergeschiedenis.'],
      ['Bewaartijd', 'Maximaal 28 dagen per nummer.'],
    ],
  },
  {
    name: 'grk-cover-cache-v2',
    rows: [
      ['Doel', 'Onthoudt waar de albumhoezen staan, zodat ze sneller laden en we ze niet telkens opnieuw opzoeken.'],
      ['Bewaartijd', 'Tot je je browsergegevens wist.'],
    ],
  },
  {
    name: 'grk-presenter-slots-v1',
    rows: [
      ['Doel', 'Onthoudt welke presentatorfoto’s bij het programma horen, zodat ze meteen verschijnen.'],
      ['Bewaartijd', 'Wordt 30 minuten gebruikt en daarna vervangen bij een volgend bezoek.'],
    ],
  },
];

const SECTIONS = [
  {
    id: 'wat',
    title: 'Wat zijn cookies en lokale opslag?',
    body: (
      <>
        <p>Een cookie is een klein tekstbestand dat een website in je browser bewaart. Lokale opslag (<em>localStorage</em>) doet iets gelijkaardigs, maar wordt niet automatisch naar een server meegestuurd.</p>
        <p>De code van grk.fm plaatst zelf <Strong>geen cookies</Strong>. We gebruiken wel lokale opslag. Voor beide gelden dezelfde regels, dus we behandelen ze hier samen.</p>
      </>
    ),
  },
  {
    id: 'noodzakelijk',
    title: 'Noodzakelijke opslag',
    body: (
      <>
        <p>Deze gegevens zijn nodig voor de radiospeler en om je cookiekeuze te onthouden. Daarvoor is geen toestemming nodig. Ze staan alleen in jouw browser: GRK leest ze niet uit op een server en gebruikt ze niet om je te volgen.</p>
        <FactList items={STORAGE} />
      </>
    ),
  },
  {
    id: 'externe-media',
    title: 'Externe media, alleen met toestemming',
    body: (
      <>
        <p>In sommige artikels en programma’s staat een video, audiofragment of bericht van een ander platform. Zodra zo’n onderdeel laadt, ontvangt dat platform je IP-adres en browsergegevens. Het kan ook eigen cookies plaatsen, bijvoorbeeld voor statistieken of advertenties.</p>
        <p>Daarom laden we die onderdelen pas als je externe media toestaat. Tot dan zie je op die plaats een melding. De rest van de site en de livestream van de radio werken gewoon.</p>
        <p>Welke cookies een platform plaatst en hoe lang ze blijven staan, bepaalt het platform zelf. Je leest het in hun beleid:</p>
        <Bullets>
          <li><TextLink href="https://policies.google.com/technologies/cookies?hl=nl">YouTube (Google)</TextLink></li>
          <li><TextLink href="https://vimeo.com/cookie_policy">Vimeo</TextLink></li>
          <li><TextLink href="https://www.spotify.com/be-nl/legal/cookies-policy/">Spotify</TextLink></li>
          <li><TextLink href="https://soundcloud.com/pages/cookies">SoundCloud</TextLink></li>
          <li><TextLink href="https://www.facebook.com/privacy/policies/cookies/">Facebook en Instagram (Meta)</TextLink></li>
          <li><TextLink href="https://help.x.com/en/rules-and-policies/x-cookies">X</TextLink></li>
          <li><TextLink href="https://www.tiktok.com/legal/page/global/cookie-policy/en">TikTok</TextLink></li>
        </Bullets>
      </>
    ),
  },
  {
    id: 'niet',
    title: 'Wat we niet gebruiken',
    body: <p>Op grk.fm staan geen advertentiecookies, geen trackingpixels en geen bezoekersstatistieken zoals Google Analytics. Willen we dat ooit veranderen, dan passen we eerst deze pagina aan en vragen we je toestemming.</p>,
  },
  {
    id: 'wijzigen',
    title: 'Je keuze wijzigen of alles wissen',
    body: (
      <>
        <p>Je kunt je toestemming altijd intrekken, bovenaan deze pagina of via “Cookievoorkeuren” onderaan elke pagina. Externe media worden dan meteen niet meer geladen.</p>
        <p>Cookies die een extern platform al geplaatst heeft, kunnen wij niet verwijderen. Dat doe je in je browser, bij de instellingen voor privacy of sitegegevens. Daar kun je ook de lokale opslag van grk.fm wissen. Je volume en je cookiekeuze zijn dan ook weg.</p>
      </>
    ),
  },
  {
    id: 'vragen',
    title: 'Vragen',
    body: <p>Mail ons op <TextLink href="mailto:info@grk.fm">info@grk.fm</TextLink>. In ons <TextLink to="/privacy">privacybeleid</TextLink> lees je wie we zijn, welke gegevens we verwerken en welke rechten je hebt.</p>,
  },
];

const CookiesPage = () => (
  <>
    <SEO title="Cookiebeleid" description="Wat grk.fm in je browser bewaart, waarom, hoe lang, en hoe je je keuze aanpast." url="https://grk.fm/cookies" />
    <LegalPage
      title="Cookiebeleid"
      subtitle="Wat we in je browser bewaren, waarom en hoe lang."
      version="Versie 2.0, 21 december 2026"
      sections={SECTIONS}
    >
      <ConsentStatus />
    </LegalPage>
  </>
);

export default CookiesPage;
