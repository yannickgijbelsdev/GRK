import React from 'react';
import SEO from '../components/SEO';
import LegalPage, { Bullets, FactList, Strong, TextLink } from '../components/LegalPage';

const PROCESSING = [
  {
    name: 'De website bezoeken',
    rows: [
      ['Gegevens', 'IP-adres, browser en toestel, opgevraagde pagina en tijdstip.'],
      ['Waarom', 'Om de site te tonen, te beveiligen en storingen op te lossen.'],
      ['Rechtsgrond', 'Ons gerechtvaardigd belang in een veilige en werkende website.'],
      ['Bewaartijd', 'Niet langer dan nodig voor beveiliging en het oplossen van storingen.'],
    ],
  },
  {
    name: 'Online naar de radio luisteren',
    rows: [
      ['Gegevens', 'IP-adres, browser of toestel en het tijdstip waarop je luistert.'],
      ['Waarom', 'Om de livestream naar jou te sturen. De verbinding start pas als de radio begint te spelen. We zien hoeveel mensen er luisteren, niet wie.'],
      ['Rechtsgrond', 'Ons gerechtvaardigd belang om de livestream die je opvraagt te leveren.'],
      ['Bewaartijd', 'Niet langer dan nodig om de stream te leveren en te beveiligen.'],
    ],
  },
  {
    name: 'Ons contacteren',
    rows: [
      ['Gegevens', 'Je naam, e-mailadres of socialmediaprofiel en wat je ons schrijft.'],
      ['Waarom', 'Om je vraag te beantwoorden.'],
      ['Rechtsgrond', 'Ons gerechtvaardigd belang om te antwoorden op wie ons contacteert.'],
      ['Bewaartijd', 'Zolang nodig om je vraag te behandelen en op te volgen.'],
    ],
  },
  {
    name: 'Een plaat aanvragen',
    rows: [
      ['Gegevens', 'Je naam, het nummer dat je kiest, voor wie en waarom je het aanvraagt, en je telefoonnummer als je dat invult.'],
      ['Waarom', 'Om je aanvraag te behandelen en in de uitzending te gebruiken. Wat je invult, kan dus op de radio te horen zijn. Vertel alleen iets persoonlijks over iemand anders, zoals over ziekte, als die persoon dat goedvindt.'],
      ['Rechtsgrond', 'Je toestemming, die je geeft door het formulier te versturen.'],
      ['Bewaartijd', 'Niet langer dan nodig voor de uitzending of actie waarvoor je het instuurt.'],
    ],
  },
  {
    name: 'Externe video’s en berichten bekijken',
    rows: [
      ['Gegevens', 'IP-adres, browsergegevens en eventuele cookies van het platform.'],
      ['Waarom', 'Om een video of bericht van een ander platform op onze site te tonen.'],
      ['Rechtsgrond', 'Je toestemming, via de cookiemelding.'],
      ['Bewaartijd', 'Je keuze bewaren we 6 maanden in je browser. Het platform bepaalt zelf hoe lang het gegevens bijhoudt.'],
    ],
  },
];

const RECIPIENTS = [
  {
    name: 'Koodh',
    rows: [
      ['Rol', 'Bouwt en beheert onze website, het nieuwssysteem en de formulieren.'],
      ['Ontvangt', 'De technische gegevens van je bezoek en wat je in een formulier invult. De website draait op servers in Nederland en België.'],
    ],
  },
  {
    name: 'Level27',
    rows: [
      ['Rol', 'Levert de livestream van de radio.'],
      ['Ontvangt', 'Je IP-adres en technische gegevens wanneer je luistert.'],
    ],
  },
  {
    name: 'Hetzner',
    rows: [
      ['Rol', 'Bewaart de foto’s, audio en video’s van onze artikels, op servers in Duitsland.'],
      ['Ontvangt', 'Je IP-adres en browsergegevens.'],
    ],
  },
  {
    name: 'Apple (iTunes)',
    rows: [
      ['Rol', 'Levert de albumhoezen.'],
      ['Ontvangt', 'Je IP-adres en de titel van het nummer dat GRK draait of dat in een lijst staat.'],
    ],
  },
  {
    name: 'Google Fonts en CDNFonts',
    rows: [
      ['Rol', 'Leveren de lettertypes van de site.'],
      ['Ontvangen', 'Je IP-adres en browsergegevens.'],
    ],
  },
  {
    name: 'images.weserv.nl',
    rows: [
      ['Rol', 'Verkleint en toont foto’s, zoals die van onze presentatoren.'],
      ['Ontvangt', 'Je IP-adres en browsergegevens.'],
    ],
  },
  {
    name: 'YouTube, Vimeo, Spotify, SoundCloud, Facebook, Instagram, X en TikTok',
    rows: [
      ['Rol', 'Tonen video’s, audio en berichten in onze artikels en programma’s.'],
      ['Ontvangen', 'Je IP-adres, browsergegevens en eventuele cookies. Alleen als je externe media toestaat.'],
    ],
  },
];

const SECTIONS = [
  {
    id: 'wie',
    title: 'Wie zijn we?',
    body: (
      <>
        <p>GRK is de stadsradio van Genk. Voor de verwerking van je gegevens op de website grk.fm en via onze livestream is verantwoordelijk:</p>
        <address className="not-italic text-[#062a4a]">
          <Strong>Genker Radio Kontakt vzw (GRK)</Strong><br />
          Noordlaan 6A, 3600 Genk, België<br />
          Ondernemingsnummer 0422.928.512<br />
          <TextLink href="mailto:info@grk.fm">info@grk.fm</TextLink>
        </address>
        <p>Dit beleid geldt niet voor websites en apps van anderen waarnaar we linken.</p>
      </>
    ),
  },
  {
    id: 'gegevens',
    title: 'Welke gegevens gebruiken we, en waarom?',
    body: (
      <>
        <p>Je hoeft geen account te maken om grk.fm te gebruiken. Dit zijn de situaties waarin we gegevens verwerken:</p>
        <FactList items={PROCESSING} />
        <p>Je bent nooit verplicht ons gegevens te geven. Zonder IP-adres kunnen we de site en de stream technisch wel niet naar je toestellen sturen, en zonder contactgegevens kunnen we niet antwoorden.</p>
      </>
    ),
  },
  {
    id: 'browser',
    title: 'Wat staat er in je browser?',
    body: <p>We bewaren enkele instellingen in je browser, zoals je volume en je cookiekeuze. De volledige lijst, met doel en bewaartijd, staat in ons <TextLink to="/cookies">cookiebeleid</TextLink>.</p>,
  },
  {
    id: 'ontvangers',
    title: 'Wie ontvangt je gegevens?',
    body: (
      <>
        <p>We verkopen je gegevens niet. Deze partijen ontvangen ze wel, omdat ze een deel van de site of de radio leveren:</p>
        <FactList items={RECIPIENTS} />
        <p>Voor de hoezen, lettertypes en foto’s steunen we op ons gerechtvaardigd belang om de site goed te tonen. We sturen daarbij nooit je naam of contactgegevens mee. Als de wet ons ertoe verplicht, kunnen we gegevens ook aan een overheid bezorgen.</p>
      </>
    ),
  },
  {
    id: 'buiten-europa',
    title: 'Gaan gegevens buiten Europa?',
    body: <p>Dat kan. Onder meer Apple, Google, Vimeo, Meta, X en TikTok kunnen gegevens verwerken buiten de Europese Economische Ruimte, bijvoorbeeld in de Verenigde Staten. Hoe ze je gegevens daar beschermen, staat in hun eigen privacybeleid. Wil je er meer over weten, mail ons dan.</p>,
  },
  {
    id: 'niet',
    title: 'Wat we niet doen',
    body: (
      <Bullets>
        <li>We tonen geen gepersonaliseerde advertenties en maken geen profiel van je.</li>
        <li>We gebruiken geen bezoekersstatistieken zoals Google Analytics.</li>
        <li>We nemen geen automatische beslissingen over jou.</li>
      </Bullets>
    ),
  },
  {
    id: 'rechten',
    title: 'Je rechten',
    body: (
      <>
        <p>Je kunt ons altijd vragen om:</p>
        <Bullets>
          <li>je gegevens in te kijken of er een kopie van te krijgen;</li>
          <li>foute gegevens te verbeteren;</li>
          <li>je gegevens te wissen;</li>
          <li>het gebruik van je gegevens te beperken;</li>
          <li>je gegevens over te dragen aan jou of een andere organisatie, als we ze op basis van je toestemming verwerken.</li>
        </Bullets>
        <p><Strong>Bezwaar maken.</Strong> Steunen we op ons gerechtvaardigd belang, dan kun je daartegen bezwaar maken om redenen die met jouw situatie te maken hebben.</p>
        <p><Strong>Toestemming intrekken.</Strong> Dat kan op elk moment, voor externe media via het <TextLink to="/cookies">cookiebeleid</TextLink> en voor een aangevraagde plaat per e-mail. Wat voordien gebeurde, blijft geldig.</p>
        <p>Mail je vraag naar <TextLink href="mailto:info@grk.fm">info@grk.fm</TextLink>. Je krijgt binnen een maand antwoord. Bij een ingewikkelde vraag mag dat twee maanden langer duren, en dan laten we je dat binnen de eerste maand weten. Het is gratis. Soms vragen we extra informatie om zeker te zijn dat jij het bent.</p>
      </>
    ),
  },
  {
    id: 'klacht',
    title: 'Een klacht indienen',
    body: (
      <>
        <p>Ben je niet tevreden over hoe we met je gegevens omgaan? Laat het ons weten, dan zoeken we een oplossing. Je kunt ook altijd een klacht indienen bij de Belgische toezichthouder:</p>
        <address className="not-italic text-[#062a4a]">
          <Strong>Gegevensbeschermingsautoriteit</Strong><br />
          Drukpersstraat 35, 1000 Brussel<br />
          <TextLink href="mailto:contact@apd-gba.be">contact@apd-gba.be</TextLink><br />
          <TextLink href="https://www.gegevensbeschermingsautoriteit.be">gegevensbeschermingsautoriteit.be</TextLink>
        </address>
      </>
    ),
  },
  {
    id: 'jongeren',
    title: 'Jonger dan 13?',
    body: <p>Vraag dan eerst aan een ouder of voogd of je externe media mag toestaan of een formulier mag versturen.</p>,
  },
  {
    id: 'wijzigingen',
    title: 'Wijzigingen',
    body: <p>Verandert er iets aan de site of aan de regels, dan passen we deze pagina aan. Bovenaan zie je de versie en de datum. Hebben we voor iets nieuws je toestemming nodig, dan vragen we die opnieuw.</p>,
  },
];

const PrivacyPage = () => (
  <>
    <SEO title="Privacybeleid" description="Welke gegevens GRK gebruikt, waarom, wie ze ontvangt en welke rechten je hebt." url="https://grk.fm/privacy" />
    <LegalPage
      title="Privacybeleid"
      subtitle="Welke gegevens we gebruiken, waarom, en wat je zelf kunt beslissen."
      version="Versie 2.0, 21 december 2026"
      sections={SECTIONS}
    >
      <div className="rounded-2xl bg-[#eef3f8] p-6 mb-12 text-[#062a4a]/80 leading-relaxed">
        <h2 className="text-[#062a4a] font-bold text-lg mb-3">Kort samengevat</h2>
        <Bullets>
          <li>We volgen je niet, tonen geen gepersonaliseerde reclame en verkopen je gegevens niet.</li>
          <li>Video’s en berichten van andere platformen laden pas als je dat toestaat.</li>
          <li>Je kunt je gegevens altijd opvragen, laten verbeteren of laten wissen via <TextLink href="mailto:info@grk.fm">info@grk.fm</TextLink>.</li>
        </Bullets>
      </div>
    </LegalPage>
  </>
);

export default PrivacyPage;
