import React from 'react';
import SEO from '../components/SEO';
import LegalPage, { Bullets, Rows, Strong, TextLink } from '../components/LegalPage';

const PROCESSING = [
  {
    name: 'Je bezoekt de website',
    text: 'We ontvangen je IP-adres, het type browser en toestel, de pagina die je opvraagt en het tijdstip. Dat is nodig om de site te tonen, te beveiligen en storingen op te lossen.',
    facts: [
      ['Rechtsgrond', 'ons gerechtvaardigd belang in een veilige en werkende website'],
      ['Bewaartijd', 'niet langer dan nodig voor beveiliging en het oplossen van storingen'],
    ],
  },
  {
    name: 'Je luistert online',
    text: 'Om de radio naar je toe te sturen, ontvangt de livestream je IP-adres, je browser of toestel en het tijdstip. Dat begint pas als de radio speelt. We zien hoeveel mensen er luisteren, niet wie.',
    facts: [
      ['Rechtsgrond', 'ons gerechtvaardigd belang om de livestream die je opvraagt te leveren'],
      ['Bewaartijd', 'niet langer dan nodig om de stream te leveren en te beveiligen'],
    ],
  },
  {
    name: 'Je contacteert ons',
    text: 'We gebruiken je naam, je e-mailadres of socialmediaprofiel en je bericht om je te antwoorden.',
    facts: [
      ['Rechtsgrond', 'ons gerechtvaardigd belang om te antwoorden op wie ons contacteert'],
      ['Bewaartijd', 'zolang nodig om je vraag te behandelen en op te volgen'],
    ],
  },
  {
    name: 'Je vraagt een plaat aan',
    text: 'We gebruiken je naam, het nummer, voor wie en waarom je het aanvraagt, en je telefoonnummer als je dat invult. Wat je schrijft, kan op de radio te horen zijn. Vertel alleen iets persoonlijks over iemand anders, zoals over ziekte, als die persoon dat goedvindt.',
    facts: [
      ['Rechtsgrond', 'je toestemming, die je geeft door het formulier te versturen'],
      ['Bewaartijd', 'niet langer dan nodig voor de uitzending of actie waarvoor je het instuurt'],
    ],
  },
  {
    name: 'Je bekijkt een externe video of post',
    text: 'Het platform erachter, zoals YouTube of Vimeo, ontvangt je IP-adres en browsergegevens en kan cookies plaatsen. Dat gebeurt alleen als je externe media toestaat.',
    facts: [
      ['Rechtsgrond', 'je toestemming, via de cookiemelding'],
      ['Bewaartijd', 'je keuze blijft 6 maanden in je browser. Het platform bepaalt zelf hoe lang het gegevens bijhoudt'],
    ],
  },
];

const RECIPIENTS = [
  { name: 'Koodh', text: 'Bouwt en beheert de website, het nieuwssysteem en de formulieren. Ontvangt de technische gegevens van je bezoek en wat je in een formulier invult. De website draait op servers in Nederland en België.' },
  { name: 'Level27', text: 'Levert de livestream. Ontvangt je IP-adres en technische gegevens wanneer je luistert.' },
  { name: 'Hetzner', text: 'Bewaart de foto’s, audio en video’s van onze artikels op servers in Duitsland. Ontvangt je IP-adres en browsergegevens.' },
  { name: 'Apple (iTunes)', text: 'Levert de albumhoezen. Ontvangt je IP-adres en de titel van een nummer dat GRK draait of dat in een lijst staat.' },
  { name: 'Google Fonts en CDNFonts', text: 'Leveren de lettertypes. Ontvangen je IP-adres en browsergegevens.' },
  { name: 'images.weserv.nl en Unsplash', text: 'Leveren foto’s, zoals die van onze presentatoren en programma’s. Ontvangen je IP-adres en browsergegevens.' },
  { name: 'Videoplatformen en sociale media', text: 'YouTube, Vimeo, Spotify, SoundCloud, Facebook, Instagram, X en TikTok. Ontvangen je IP-adres, browsergegevens en eventuele cookies, maar alleen als je externe media toestaat.' },
  { name: 'Google Cast', text: 'Stuurt onze livevideo naar je tv. Ontvangt je IP-adres en browsergegevens, maar alleen als je in de videospeler op het Chromecast-icoontje klikt.' },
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
    nav: 'Wat we gebruiken',
    body: (
      <>
        <p>Je hoeft geen account te maken om grk.fm te gebruiken. Dit zijn de situaties waarin we gegevens verwerken:</p>
        <Rows items={PROCESSING} />
        <p>Je bent nooit verplicht ons gegevens te geven. Zonder IP-adres kunnen we de site en de stream technisch wel niet naar je toestellen sturen, en zonder contactgegevens kunnen we niet antwoorden.</p>
      </>
    ),
  },
  {
    id: 'browser',
    title: 'Wat staat er in je browser?',
    nav: 'In je browser',
    body: <p>We bewaren enkele instellingen in je browser, zoals je volume en je cookiekeuze. De volledige lijst, met doel en bewaartijd, staat in ons <TextLink to="/cookies">cookiebeleid</TextLink>.</p>,
  },
  {
    id: 'ontvangers',
    title: 'Wie ontvangt je gegevens?',
    nav: 'Wie het ontvangt',
    body: (
      <>
        <p>We verkopen je gegevens niet. Deze partijen ontvangen ze wel, omdat ze een deel van de site of de radio leveren:</p>
        <Rows items={RECIPIENTS} />
        <p>Voor de hoezen, lettertypes en foto’s steunen we op ons gerechtvaardigd belang om de site goed te tonen. We sturen daarbij nooit je naam of contactgegevens mee. Als de wet ons ertoe verplicht, kunnen we gegevens ook aan een overheid bezorgen.</p>
      </>
    ),
  },
  {
    id: 'buiten-europa',
    title: 'Gaan gegevens buiten Europa?',
    nav: 'Buiten Europa',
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
      version="Versie 2.2, 21 december 2026"
      lead="We volgen je niet, tonen geen gepersonaliseerde reclame en verkopen je gegevens niet. Video’s van andere platformen laden pas als jij dat toestaat."
      sections={SECTIONS}
    />
  </>
);

export default PrivacyPage;
