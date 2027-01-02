# Securityrapport – pentest 19-12-2026 03:38 (Europe/Brussels)
**Type run:** volledig (nachtelijke run)
**Repository:** `yannickgijbelsdev/GRK` (publiek) – gescand op commit `8bfeecadf1b37da241480260a1ea7a1b9532c893`
**Branch met fixes:** `security/pentest-2026-12-19-0338`

**Update 22-12-2026 00:38 (incrementele run):** `main` (nu commit `df1ca7946be6626f74fbb5bb6a52546e95eddbb0`) is in deze branch gemerged (gewone merge, geen rebase). Nieuw op `main` sinds de vorige run: 8 commits van 21-12-2026 (nieuw privacy- en cookiebeleid, cookiebanner met enkel nog de categorie "Externe media", embeds pas laden na toestemming, oudere artikels en gedeelde links terugvinden, doorsturen van `/api/share/…` naar het artikel). Alles nagelezen. **Nieuw: bevinding 9 (Laag, opgelost) en bevinding 10 (Info).** De rest van de nieuwe code is in orde (zie "Gecontroleerd en in orde – update 22-12").

**Bijgewerkt:** 23-12-2026 03:38 (volledige run) – `main` ongewijzigd sinds de vorige run (commit `f3e2bc5`). Opnieuw gescand met gitleaks (werkboom en volledige historie), semgrep (lokale community-regels), pip-audit en `yarn audit`. Geen nieuwe geheimen en geen nieuwe codeproblemen. Wel nieuwe dependency-adviezen: bevinding 11 (Info). Geen nieuwe code-fixes. De samenvattingstabel hieronder telt de bevindingen van vóór deze update.

**Bijgewerkt:** 24-12-2026 03:38 (volledige run) – `main` (nu commit `3be73ba`) is in deze branch gemerged (gewone merge). Nieuw op `main`: één commit die de homebanner lichter maakt (ringen en sneeuw op één canvas; `HeroBackdrop.jsx`, `Hero.jsx`, `Header.jsx`, `Snowflakes.jsx`, `App.css`). Nagekeken: enkel tekenwerk op een `<canvas>` met `requestAnimationFrame`, `resize`- en `prefers-reduced-motion`-listeners; geen nieuwe data, netwerkverzoeken, routes of HTML-invoer. Opnieuw gescand met gitleaks (werkboom en volledige historie: alleen de drie bekende treffers), pip-audit (alleen de bekende starlette-meldingen, bevinding 3) en `yarn audit` (geen nieuwe adviezen sinds de vorige run). Geen nieuwe bevindingen en geen nieuwe code-fixes.

**Bijgewerkt:** 25-12-2026 03:38 (volledige run) – `main` (nu commit `9e697f5`) is in deze branch gemerged (gewone merge). Nieuw op `main`: twee commits van 24-12-2026 (livevideo start altijd gedempt; "Kijk live" speelt Clara's livestream nu zelf af met `hls.js`, met volume, AirPlay en een Chromecast-knop; Google Cast toegevoegd aan de privacypagina). Nagekeken: de videobron is strikt beperkt tot `https://clr.koodh.com/api/videos/watch/<id>` (regex in `LiveVideo.jsx` regel 5), titels en de tv-naam worden als gewone React-tekst getoond (geen HTML), `hls.js` 1.7.4 heeft geen open adviezen, en het Cast-script van Google laadt pas na een klik op de cast-knop. Nieuw: bevinding 12 (Info). Opnieuw gescand: detect-secrets op de nieuwe bestanden en een patroonscan op de nieuwe diff (geen geheimen; gitleaks en semgrep konden deze run niet geïnstalleerd worden, de historie vóór deze commits is ongewijzigd en eerder met gitleaks gescand), pip-audit (alleen de bekende starlette-meldingen, bevinding 3) en `yarn audit` (57 meldingen, alle bekend uit bevinding 4 en 11). Geen nieuwe code-fixes.

**Bijgewerkt:** 26-12-2026 03:38 (volledige run) – `main` (nu commit `0bc666f`) is in deze branch gemerged (gewone merge, geen conflicten). Nieuw op `main`: één commit van 25-12-2026 (programmapagina: lege uren verschijnen als blokken "the feelgood station"; `fillSchedule.js`, `useSchedule.js`, plus unit-tests). Nagekeken: pure rekenlogica op tijden (regex `^(\d{1,2}):(\d{2})` op `start_time`/`end_time`), geen nieuwe netwerkverzoeken, routes, opslag of HTML-invoer; de opvulblokken krijgen een vaste naam en worden als gewone React-tekst getoond. Geen nieuwe `dangerouslySetInnerHTML`. Opnieuw gescand: gitleaks (werkboom en volledige historie: alleen de drie bekende treffers, zie bevinding 1 en 6), pip-audit (`backend/requirements.txt` gebruikt enkel minimumversies, geen vaste versies om te toetsen) en `yarn audit --groups dependencies` (57 meldingen, alle bekend uit bevinding 4 en 11). Semgrep kon zijn regelset niet downloaden (netwerk afgeschermd); de diff is handmatig nagelezen. Tests: `yarn test` 4/4 geslaagd, `yarn build` geslaagd (prerender kon Clara niet bereiken vanuit de testomgeving, verwacht), `py_compile` backend OK. **Geen nieuwe bevindingen en geen nieuwe code-fixes.** Bevinding 1 (Kritiek: API-key in de publieke historie roteren) staat nog altijd open.

**Bijgewerkt:** 29-12-2026 03:38 (volledige run) – `main` (nu commit `1a69c1b`) is in deze branch gemerged (gewone merge, geen conflicten). Nieuw op `main`: zes commits van 27-12-2026 (nieuwjaarsversie van de homebanner: sneeuw vervangen door fijne glitter en af en toe vuurwerk; `HeroBackdrop.jsx`, `Hero.jsx`, `NewsSection.jsx`, nieuw `Sparkles.jsx`, `hooks/useCanvasAnimation.js`, `lib/fireworks.js`, `lib/sparkles.js`; `Snowflakes.jsx` verwijderd). Nagekeken: enkel tekenwerk op een `<canvas>` met `requestAnimationFrame`; geen netwerkverzoeken, routes, opslag of HTML-invoer. Opnieuw gescand met gitleaks (werkboom en volledige historie van alle branches: geen nieuwe geheimen, alleen de bekende treffers) en pip-audit (geen nieuwe adviezen ten opzichte van de vorige run). `yarn audit` vond drie nieuwe adviezen in de build-keten: **bevindingen 13 en 14 (Info, opgelost) en 15 (Info, aanbeveling)**. `yarn audit` (dependencies) ging van 1 kritiek / 23 hoog / 32 middel / 8 laag naar 1 / 20 / 30 / 5 (de rest is de bekende CRA-keten, bevinding 4). `yarn install` en `yarn build`: OK (Compiled successfully; de prerender kon `clr.koodh.com` niet bereiken vanuit de testomgeving, net als bij vorige runs). De samenvattingstabel hieronder telt de bevindingen van vóór deze update.

**Bijgewerkt:** 30-12-2026 03:38 (volledige run) – `main` ongewijzigd sinds de vorige run (commit `1a69c1b`), en geen nieuwe commits op welke branch ook. Gitleaks is daarom niet opnieuw gedraaid: de volledige historie is in de vorige run gescand en sindsdien niet veranderd. Opnieuw gescand met pip-audit (alleen de bekende starlette-meldingen, bevinding 3) en de frontend-audit: `yarn audit --groups dependencies` ging van 1 kritiek / 20 hoog / 30 middel / 5 laag naar 1 / 21 / 34 / 5; het verschil zijn precies de vijf nieuwe adviezen van vandaag voor `html-minifier-terser`. Nieuw: **bevinding 16 (Info, aanbeveling)**. Geen nieuwe code-fixes, dus geen nieuwe build nodig. De samenvattingstabel hieronder telt de bevindingen van vóór deze update.

**Bijgewerkt:** 31-12-2026 03:38 (volledige run) – `main` ongewijzigd sinds de vorige run (commit `1a69c1b`), en geen nieuwe commits op welke branch ook. Gitleaks is daarom niet opnieuw gedraaid: de volledige historie is eerder gescand en sindsdien niet veranderd. Semgrep kon zijn regelset niet downloaden (netwerk afgeschermd); de code is sinds de vorige review niet gewijzigd. pip-audit: alleen de bekende starlette-meldingen, bevinding 3. `yarn audit --groups dependencies` ging van 1 kritiek / 38 hoog / 36 middel / 5 laag naar 1 / 22 / 36 / 5 na de fix. Nieuw: **bevinding 17 (Info, opgelost: `ws` in de lockfile bijgewerkt)** en **bevinding 18 (Info, aanbeveling: drie extra html-minifier-terser-adviezen)**. Na de fix: `yarn install --frozen-lockfile` geslaagd, `yarn test` 4/4 geslaagd; `yarn build` (craco build + prerender) geslaagd, de prerender kon `clr.koodh.com` niet bereiken vanuit de testomgeving (zoals bij vorige runs). De samenvattingstabel hieronder telt de bevindingen van vóór deze update.

**Bijgewerkt:** 02-01-2027 03:38 (volledige run) – `main` (nu commit `d612045`) is in deze branch gemerged (gewone merge, geen conflicten). Nieuw op `main`: één commit van 01-01-2027 die The Final Countdown van de site haalt (homesectie en overzichtspagina weg; `/the-final-countdown` stuurt via `<Navigate>` door naar `/`, artikels blijven bereikbaar). Nagekeken: alleen verwijderde UI en een vaste interne doorverwijzing, geen nieuwe invoer of externe doel-URL, dus geen open redirect. Opnieuw gescand met gitleaks (werkboom en volledige historie: alleen de bekende treffers), semgrep (community-regels uit GitHub, ERROR-niveau: niets), pip-audit en `yarn audit` (geen nieuwe adviezen ten opzichte van de vorige run). **Geen nieuwe bevindingen.**

## Samenvatting
| Ernst | Aantal | Opgelost in deze branch |
|---|---|---|
| Kritiek | 1 | 0 (rotatie nodig, ligt bij jou) |
| Hoog | 0 | 0 |
| Middel | 0 | 0 |
| Laag | 5 | 2 |
| Info | 4 | 0 |

De code zelf is in goede staat: de opkuis van 8 december (`a50052d`) heeft de open endpoints, de CORS-wildcard, de regex-injectie in de meta-tags en de XSS-risico's al aangepakt. Ik heb dat opnieuw nagelezen en bevestigd (zie "Gecontroleerd en in orde" onderaan). Het grote probleem is één API-key die nog altijd in de publieke Git-geschiedenis staat.

## Bevindingen

### 1. [Kritiek] Clara/VDC API-key staat in de publieke Git-geschiedenis – ACTIE NODIG (rotatie)
- **Bestand:** `scripts/vdc_tunnel.sh` regel 5 (toegevoegd in commit `afa168d1a849134630ded8d4523079c820839137` op 02-06-2026, verwijderd uit de tree in `a50052d` op 08-12-2026)
- **Geheim (gemaskeerd):** `clar…DdOs` (header `X-API-Key`)
- **Wat is het risico?** De repository is publiek. Het bestand is wel uit de huidige code verwijderd, maar de key is nog altijd zichtbaar in de geschiedenis (en stond ruim zes maanden in de gewone tree). Iedereen die de repo kloont of op GitHub naar die commit kijkt, kan de key lezen. Ze werd gebruikt om bij VDC (`/api/clara/tunnel-setup-script`) een tunnelscript op te halen; afhankelijk van de rechten van die key geeft ze mogelijk ook toegang tot andere Clara/VDC-API's.
- **Hoe zou een aanvaller dit gebruiken (concept):** de key uit de geschiedenis kopiëren en zelf als "Clara" verzoeken sturen naar de VDC-API, bv. om tunnelconfiguratie of andere interne gegevens op te halen. Bots scannen publieke GitHub-repo's continu op zulke keys.
- **Fix:** **ROTEREN.** Trek deze key in bij Clara/VDC en maak een nieuwe aan (die niet in Git komt). Controleer daarna in de VDC-logs of de key sinds juni door onbekende IP's werd gebruikt. Optioneel: de geschiedenis herschrijven (`git filter-repo --path scripts/vdc_tunnel.sh --invert-paths`) en force-pushen, maar dat helpt alleen in combinatie met rotatie, want forks en caches kunnen de key al hebben.

### 2. [Laag] Verouderde Python-dependencies met bekende kwetsbaarheden (pymongo, python-dotenv) – OPGELOST
- **Bestand:** `backend/requirements.txt` regels 5, 6, 8
- **Wat is het risico?** `pymongo 4.9.2` heeft vijf bekende CVE's (o.a. een buffer over-read in de BSON-decoder, host-injectie via de connection string, GridFS-ID-verwarring). `python-dotenv 1.0.1` volgt symlinks bij het herschrijven van `.env`. In deze app is de concrete impact klein: geen GridFS, geen KMS, de connection string komt uit de eigen `.env` en `set_key()` wordt niet gebruikt. Daarom Laag.
- **Hoe zou een aanvaller dit gebruiken (concept):** vooral via een gecompromitteerde of kwaadaardige MongoDB-server die gemanipuleerde antwoorden terugstuurt. Dat is geen realistisch scenario voor een publieke bezoeker.
- **Fix:** minor-upgrades: `pymongo 4.9.2 → 4.18.3`, `motor 3.6.0 → 3.7.1` (nodig voor de nieuwere pymongo; vraagt `pymongo>=4.9,<5`) en `python-dotenv 1.0.1 → 1.2.2`. `pip check` is in orde, de import werkt en de smoke-test slaagt. pip-audit meldt na de fix geen pymongo- of dotenv-kwetsbaarheden meer.

### 3. [Laag] Starlette 0.41.3 heeft bekende kwetsbaarheden – AANBEVELING
- **Bestand:** `backend/requirements.txt` regels 1 en 3 (`fastapi==0.115.6` legt starlette vast op `<0.42`, dus `starlette>=0.40.0` levert in de praktijk 0.41.3 op)
- **Wat is het risico?** Er zijn 8 advisories: DoS via multipart-forms en via de Range-header in `FileResponse`, een niet-gevalideerde Host-header/pad bij het opbouwen van `request.url`, `HTTPEndpoint`-methode-lookup, `StaticFiles` op Windows en ontbrekende limieten bij urlencoded forms. Ik heb de code nagelezen: de app gebruikt geen forms, geen `FileResponse`, geen `StaticFiles`, geen `HTTPEndpoint` en geen `request.url`. De concrete blootstelling is dus klein.
- **Hoe zou een aanvaller dit gebruiken (concept):** vandaag niet zinvol. Het wordt relevant zodra iemand bv. een formulier-endpoint of bestandsdownload toevoegt.
- **Fix (aanbeveling):** de fixes zitten in starlette 0.47.2/0.49.1 en 1.0.1–1.3.1. Dat vraagt een FastAPI-upgrade (0.115 → een recente release) en een starlette-major (1.x). Dat is een grotere sprong die getest moet worden, dus niet in deze branch. Plan het samen met een gewone onderhoudsronde en vervang dan ook `starlette>=0.40.0` door een vaste versie.

### 4. [Laag] Kwetsbaarheden in de build-toolchain (react-scripts / CRA) – AANBEVELING
- **Bestand:** `frontend/package.json` (`react-scripts 5.0.1`), `frontend/yarn.lock`
- **Wat is het risico?** `yarn audit` meldt 52 issues (1 kritiek, 16 hoog). Alle zitten in de dev/build-keten van `react-scripts`: webpack-dev-server, websocket-driver (sockjs), svgo, postcss, serialize-javascript, nth-check enz. Ze komen niet in de bundle die bezoekers krijgen. De runtime-dependencies (react, dompurify, react-router-dom, …) hebben geen open advisories.
- **Hoe zou een aanvaller dit gebruiken (concept):** alleen tegen een ontwikkelaar die `yarn start` draait en tegelijk een kwaadaardige site bezoekt (de broncode van de dev-server lekt), of via kwaadaardige SVG/CSS in de build.
- **Fix (aanbeveling):** CRA wordt niet meer onderhouden. Op termijn naar Vite migreren (of naar `react-scripts`-vrije tooling). Tot dan: de dev-server niet op een publiek netwerk draaien. Een `resolutions`-blok kan sommige transitieve pakketten opkrikken, maar dat geeft risico op een kapotte build en is daarom niet toegepast.

### 5. [Laag] Security-headers en CSP staan in de nginx-snippet alleen in commentaar – AANBEVELING
- **Bestand:** `deploy/nginx-share-snippet.conf` regels 46–51
- **Wat is het risico?** De FastAPI-backend zet zelf `X-Content-Type-Options`, `Referrer-Policy` en `X-Frame-Options`, maar de statische SPA wordt door nginx geserveerd. In de snippet staan HSTS, `X-Frame-Options`, `Permissions-Policy` enz. in commentaar, en een Content-Security-Policy ontbreekt helemaal. Of ze live actief zijn, heb ik niet gecontroleerd (geen verzoeken naar productie).
- **Hoe zou een aanvaller dit gebruiken (concept):** clickjacking (grk.fm in een onzichtbaar iframe laden). Zonder CSP wordt een eventuele toekomstige XSS ook makkelijker uit te buiten.
- **Fix (aanbeveling):** controleer op de server of de headers actief zijn (bv. `curl -I https://grk.fm`) en zet ze anders aan in het `server`-blok. Let op: een `add_header` in een `location` overschrijft die van het `server`-blok. Een CSP voegt extra bescherming toe, maar test die eerst in `Content-Security-Policy-Report-Only`-modus, omdat de site embeds gebruikt (YouTube/Vimeo/Spotify/Clara, Google Fonts, weserv).

### 6. [Info] gitleaks-hit in `PresenterStack.jsx` is vals alarm
- **Bestand:** `frontend/src/components/PresenterStack.jsx` regel 97 (commit `7cb68a2`)
- **Wat is het?** `SLOT_CACHE_KEY = 'grk-presenter-slots-v1'` is de naam van een localStorage-sleutel, geen geheim. Er is geen actie nodig. Algemeen: alles in de frontend-code is publiek voor elke bezoeker. Ik heb de volledige frontend nagekeken op echte keys/tokens (ook `REACT_APP_*`) en niets gevonden.

### 7. [Info] Rate limit van de browser-relay vertrouwt de `X-Real-IP`-header
- **Bestand:** `backend/server.py` regel 437
- **Wat is het?** `/api/now-playing/report` staat standaard uit (`ENABLE_BROWSER_RELAY=false`). Als je hem ooit aanzet, gebruikt de rate limit `X-Real-IP` als die header aanwezig is. Wie rechtstreeks (niet via nginx) bij de backend kan, kan die header vervalsen en de limiet omzeilen.
- **Fix (aanbeveling):** laat de relay uit, of zorg dat nginx `X-Real-IP` altijd overschrijft (`proxy_set_header X-Real-IP $remote_addr;`) en dat poort 8001 niet publiek bereikbaar is.

### 8. [Info] Source maps in de productiebuild
- **Bestand:** `frontend/package.json` (CRA-standaard `GENERATE_SOURCEMAP=true`)
- **Wat is het?** De build bevat `.map`-bestanden, waardoor de leesbare broncode online staat. Omdat de repo toch publiek is, is dat geen extra risico. Wil je ze weg, zet dan `GENERATE_SOURCEMAP=false` in de build-omgeving.

### 9. [Laag] Slug met een newline op het einde laat de share-route crashen (500) – OPGELOST (run 22-12)
- **Bestand:** `backend/server.py` regel 158 (`SLUG_RE`), gebruikt in regel 223 (`share_article`) en regel 267 (`_render_share_html`); de nieuwe opzoeking van oudere artikels staat in regel 289–293.
- **Wat is het risico?** `SLUG_RE` eindigde op `$`. In Python laat `$` één newline op het einde toe, dus een slug als `foo` + newline (in de URL `%0A`) werd als geldig gezien. Sinds de nieuwe code van 21-12 gaat zo'n slug, als hij niet in de 50 nieuwste artikels staat, rechtstreeks in de URL naar Clara (`/api/news/articles/<slug>`). httpx weigert die URL met `InvalidURL`, en die fout wordt niet opgevangen (alleen `httpx.HTTPError`). Gevolg: een 500-fout op `/api/share/<categorie>/<slug>` en op de routes zonder `/api` (`/nieuws/<slug>` enz.). Daarnaast kwam dezelfde slug in het nieuwe redirect-scriptje `location.replace("…")` terecht; een newline daarin breekt het script (geen code-injectie, want aanhalingstekens en `<` worden door de regex nog altijd geweigerd).
- **Hoe zou een aanvaller dit gebruiken (concept):** geen datalek of code-uitvoering. Wel kan iemand met veel van zulke verzoeken foutmeldingen en stacktraces in de serverlogs genereren (ruis in de logs, monitoring die alarm slaat). De bezoeker ziet alleen "Internal Server Error", geen interne details.
- **Fix (toegepast):** `$` vervangen door `\Z` in `SLUG_RE`, zodat de slug echt tot het einde gecontroleerd wordt. Voor gewone slugs verandert er niets. Getest met de FastAPI TestClient: vóór de fix gaf `/api/share/nieuws/foo%0A` en `/nieuws/foo%0A` een 500, na de fix 200 (gewone SPA-pagina); een bestaand artikel geeft nog altijd 200 met het redirect-scriptje, een onbekende categorie nog altijd 404.

### 10. [Info] Artikel-HTML wordt na DOMPurify nog een keer geparsed (`blockEmbeds`)
- **Bestand:** `frontend/src/lib/sanitize.js` regel 63–68, `frontend/src/lib/embeds.js` regel 42–67.
- **Wat is het?** Zolang een bezoeker externe media niet toestaat, wordt de al opgeschoonde HTML opnieuw ingelezen met `DOMParser` en weer naar tekst omgezet om iframes te vervangen door een toestemmingsmelding. Elke extra "parse → tekst → parse"-ronde ná de sanitizer is in theorie een opening voor zogenaamde mutation-XSS (HTML die na het opnieuw inlezen anders uitvalt dan DOMPurify zag). Met de huidige DOMPurify-config (geen `style`, `form`, `svg`-trucs worden standaard al opgevangen) en moderne browsers heb ik geen concreet misbruik gevonden. Het `DOMParser`-document zelf is inert (er laadt of draait niets).
- **Aanbeveling:** de iframes vervangen binnen DOMPurify zelf (bv. in de bestaande `uponSanitizeElement`-hook) of `blockEmbeds` laten werken vóór `DOMPurify.sanitize`, zodat DOMPurify altijd de laatste stap is. Niet toegepast: het werkt vandaag correct en de wijziging raakt de nieuwe toestemmingslogica.

### Gecontroleerd en in orde – update 22-12
- **`/api/share/{kind}/{slug}` met redirect-script:** `kind` wordt eerst tegen `CATEGORY_TO_PATH` gecontroleerd (anders 404), de slug tegen `SLUG_RE` (na fix 9 volledig). Het pad in het script bevat dus alleen letters, cijfers, `_` en `-`: geen open redirect naar een ander domein en geen script-injectie. De `Cache-Control` van de onderliggende pagina blijft behouden.
- **Oudere artikels bij Clara opvragen (backend en frontend):** de slug kan geen `/`, `.` of `?` bevatten (backend) en wordt met `encodeURIComponent` doorgegeven (frontend), dus geen path-injectie of SSRF naar andere Clara-endpoints. Er wordt alleen een artikel met `main_site_slug == "grk"` aanvaard. De frontend vraagt maximaal 20 pagina's van 100 artikels per categorie op; dat is begrensd.
- **Cookie-toestemming:** externe embeds (YouTube, Vimeo, Spotify, …) worden pas geladen na toestemming, zowel in artikels, liveblogs als `ShowVideo`. De toestemming vervalt na 6 maanden en wordt alleen bij een echte keuze opnieuw opgeslagen. Weigeren en toestaan zien er gelijkwaardig uit. Geen nieuwe `dangerouslySetInnerHTML` zonder sanitizer.
- **Juridische pagina's:** externe links in `TextLink` krijgen `rel="noopener noreferrer"`. Alle teksten zijn vaste JSX, geen invoer van buitenaf.
- **`ScrollToTop` met `#hash`:** gebruikt `document.getElementById` met de hash, geen selector-injectie of code-uitvoering.

### Gecontroleerd en in orde
- CORS: expliciete origins, `*` wordt gefilterd, `allow_credentials=False`.
- API-docs standaard uit. Het diagnostics-endpoint zit achter een token met `hmac.compare_digest` en geeft 404 zonder token.
- Share/OG-endpoint: slug gevalideerd met een regex, `article_id` gevalideerd voor het in een URL komt (geen SSRF/path-injectie naar Clara), alle meta-waarden via `html.escape`, `og:image` alleen http(s), regex-vervanging via een functie (geen backreference-injectie).
- MongoDB: geen gebruikersinput als query-dict, alleen strings uit een Pydantic-model met lengtelimieten.
- Frontend: alle `dangerouslySetInnerHTML` gaat via DOMPurify (iframes alleen van toegelaten hosts, `rel=noopener` op `_blank`-links), URL's via `safeHttpUrl`, de `postMessage`-handler controleert de origin.
- `prerender.js`: slugs worden genormaliseerd (geen path traversal bij het wegschrijven) en meta-waarden worden ge-escaped.
- Geen `.env`-bestanden ooit gecommit (alleen `.env.example`). Geen Dockerfiles of GitHub Actions in de repo.

### 11. [Info] Nieuwe domutils-adviezen in de build-tooling (react-scripts) – AANBEVELING (run 23-12-2026)
- **Bestand:** `frontend/package.json` (`react-scripts 5.0.1`), `frontend/yarn.lock`; vastgesteld met `yarn audit --groups dependencies`.
- **Wat is het risico?** Op 22-12-2026, na de vorige run, verschenen vijf nieuwe adviezen voor `domutils` tot en met 4.0.2: GHSA-42h4-gpjh-8xhf en GHSA-67qx-9g9r-35qr (hoog) en GHSA-pvqx-4ghw-x6gp, GHSA-5pwf-qwq7-cwxj en GHSA-f3vc-4w2g-4762 (middel). Het gaat telkens om veel CPU-gebruik of een stack overflow bij het verwerken van extreem diep geneste of brede HTML/XML. `domutils` komt hier alleen binnen via de build-keten van `react-scripts` (`svgo` → `css-select` en `html-webpack-plugin` → `pretty-error` → `renderkid` → `css-select`). Die code draait alleen tijdens `yarn build`/`yarn start` op de eigen SVG-, CSS- en HTML-bestanden van het project en zit niet in de bundle die bezoekers krijgen.
- **Hoe zou een aanvaller dit gebruiken (concept):** alleen door een kwaadaardig, extreem genest SVG- of HTML-bestand in het project of in een dependency te krijgen, zodat de build vastloopt of crasht. Geen risico voor bezoekers of voor de draaiende app.
- **Fix (aanbeveling):** de fix zit pas in `domutils` 4.1.0, een major-sprong ten opzichte van de 1.x/2.x die `css-select` hier verwacht. Een geforceerde `resolutions`-regel kan de build breken, dus niet toegepast. Neem dit mee in de geplande overstap van CRA/`react-scripts` naar Vite (zie bevinding 4).

### 12. [Info] Google Cast-script wordt van gstatic.com geladen zonder integriteitscontrole (run 25-12-2026)
- **Bestand:** `frontend/src/lib/chromecast.js` regel 6 en 26–27
- **Wat is het risico?** Bij een klik op "Casten" voegt de site `https://www.gstatic.com/cv/js/sender/v1/cast_sender.js` toe als `<script>`. Dat script draait met dezelfde rechten als de eigen code van grk.fm. Er staat geen `integrity`-hash op; Google past dit bestand zelf aan zonder versienummer, dus een vaste hash zou de cast-knop na elke update breken. Dit is de normale, door Google voorgeschreven manier om Chromecast te gebruiken. Het risico is klein: het script komt alleen van Google en alleen na een bewuste klik.
- **Hoe zou een aanvaller dit gebruiken (concept):** alleen als gstatic.com zelf gecompromitteerd wordt. Dan kan het script alles op de pagina lezen of aanpassen. Er zijn op grk.fm geen logins of formulieren met gevoelige gegevens, dus de impact blijft beperkt.
- **Fix (aanbeveling):** geen actie nodig. Belangrijk voor bevinding 5: als je later een Content-Security-Policy activeert, laat dan `script-src https://www.gstatic.com`, `connect-src` en `media-src` voor `https://clr.koodh.com` en `media-src blob:` (voor `hls.js`) toe, anders werken de livevideo en de cast-knop niet meer.

### 13. [Info] node-forge 1.4.4 in de dev-server-keten (react-scripts) – OPGELOST (run 29-12-2026)
- **Bestand:** `frontend/yarn.lock` (`node-forge@^1`, via `react-scripts` → `webpack-dev-server` → `selfsigned`).
- **Wat is het risico?** Sinds de vorige run zijn er nieuwe adviezen voor node-forge tot en met 1.4.5, o.a. GHSA-9qhm-wq3j-j774 en GHSA-q5xr-2c22-5qfr (hoog volgens de advisory): een hostnaamcontrole die `subjectAltName` negeert en certificaten die gewijzigd kunnen worden zonder dat de handtekening ongeldig wordt. node-forge maakt hier alleen het self-signed certificaat voor `yarn start` met HTTPS; de app zelf en de productiebuild gebruiken het niet.
- **Hoe zou een aanvaller dit gebruiken (concept):** in deze opzet niet realistisch; de fouten zijn pas bruikbaar als een programma met node-forge certificaten van anderen controleert.
- **Fix:** alleen de lockfile bijgewerkt naar node-forge 1.6.0 (binnen het bestaande bereik `^1`, geen wijziging in `package.json`). Build getest, zie de update bovenaan.

### 14. [Info] underscore 1.13.6 in de build-keten (react-scripts) – OPGELOST (run 29-12-2026)
- **Bestand:** `frontend/package.json` (nieuw `resolutions`-blok) en `frontend/yarn.lock` (via `react-scripts` → `bfj` → `jsonpath`).
- **Wat is het risico?** GHSA-qpx9-hpmf-5gmw (hoog volgens de advisory): onbeperkte recursie in `_.flatten` en `_.isEqual` bij extreem diep geneste invoer, wat het proces kan laten crashen. underscore draait hier alleen tijdens het bouwen en zit niet in de bundle voor bezoekers.
- **Hoe zou een aanvaller dit gebruiken (concept):** niet via de website; alleen een kwaadaardig invoerbestand tijdens de build zou die kunnen laten vastlopen.
- **Fix:** `"resolutions": { "underscore": "^1.13.8" }` toegevoegd (patch binnen 1.13, lockfile nu 1.13.9); dezelfde aanpak die KDH_Clara_NEW al gebruikt. Build getest, zie de update bovenaan.

### 15. [Info] Nieuw advies voor webpack-dev-middleware in de dev-server (react-scripts) – AANBEVELING (run 29-12-2026)
- **Bestand:** `frontend/package.json` (`react-scripts 5.0.1` → `webpack-dev-server 4` → `webpack-dev-middleware 5.3.4`) en `frontend/yarn.lock`; vastgesteld met `yarn audit --groups dependencies`.
- **Wat is het risico?** GHSA-g84c-rxfj-3j2c (hoog volgens de advisory): path traversal in webpack-dev-middleware vóór 7.4.6 als `publicPath` niet op een `/` eindigt. Dit pakket draait alleen tijdens `yarn start` (de lokale dev-server) en zit niet in de productiebuild die bezoekers krijgen. CRA zet `publicPath` standaard op `/`, dus de kwetsbare situatie doet zich hier normaal niet voor.
- **Hoe zou een aanvaller dit gebruiken (concept):** iemand die de dev-server van een ontwikkelaar kan bereiken (bv. op hetzelfde netwerk) vraagt met een gemanipuleerd pad bestanden buiten de buildmap op. Niet van toepassing op productie.
- **Fix (aanbeveling):** de fix zit pas in de 7.x-reeks, die niet samengaat met `webpack-dev-server 4` uit `react-scripts`. Een geforceerde `resolutions`-regel breekt de dev-server, dus niet toegepast. Meenemen in de overstap van CRA naar Vite; tot dan de dev-server niet op een publiek of gedeeld netwerk draaien.

### 16. [Info] Vijf nieuwe adviezen voor html-minifier-terser in de build-keten (react-scripts), nog zonder fix – AANBEVELING (run 30-12-2026)
- **Bestand:** `frontend/package.json` (`react-scripts 5.0.1` → `html-webpack-plugin 5` → `html-minifier-terser 6.1.0`) en `frontend/yarn.lock`; vastgesteld met `yarn audit --groups dependencies`. Wordt alleen tijdens `yarn build` toegepast op `frontend/public/index.html`.
- **Wat is het risico?** Op 30-12-2026 gepubliceerd voor alle versies t/m 8.0.0, nog zonder gepatchte versie: GHSA-8hjf-fpv2-qp3w / CVE-2026-162110 (hoog volgens de advisory: trage reguliere expressies, een klein gemaakt HTML-document blokkeert de minifier seconden tot minuten) en vier adviezen (middel) waarbij onschuldig ogende invoer na het minifyen HTML wordt die scripts uitvoert: GHSA-rhj3-8v7v-9x9v (`noscript`/`noframes`/`noembed`), GHSA-8qm5-hj8f-2jcg (misvormde markup), GHSA-64vc-xmc6-68xc (`minifyURLs` maakt van een same-origin-URL een `javascript:`-link) en GHSA-w94h-pxwq-2r67 (`processScripts`). CRA minifiet enkel het eigen `public/index.html` (met o.a. `minifyCSS`, `minifyJS` en `minifyURLs` aan). Dat is vaste, zelfgeschreven HTML uit de repo, zonder invoer van bezoekers of derden. De minifier draait niet in productie en zit niet in de bundel.
- **Hoe zou een aanvaller dit gebruiken (concept):** alleen wie `public/index.html` zelf kan aanpassen (en dus al schrijfrechten op de repo heeft) kan HTML aanleveren die na het minifyen anders uitvalt dan bedoeld, of de build laten vastlopen. Voor bezoekers van de site is er vandaag geen aanvalspad.
- **Fix (aanbeveling):** er bestaat nog geen versie met een fix, dus een `resolutions`-regel helpt niet; niets aangepast. Meenemen in de overstap van CRA naar Vite (Vite gebruikt html-minifier-terser standaard niet), of zodra er een gepatchte release is die versie via `resolutions` vastzetten. Tot dan in `public/index.html` geen ge-escapete `</script>`- of `</noscript>`-varianten en geen `javascript:`-achtige URL's toevoegen.

### 17. [Info] Nieuwe adviezen voor `ws` in de dev- en testketen – OPGELOST (run 31-12-2026)
- **Bestand:** `frontend/yarn.lock` (`ws@^7.4.6` en `ws@^8.13.0`; komt binnen via `react-scripts` → `webpack-dev-server` en via `jest` → `jsdom`)
- **Wat is het risico?** Op 30 en 31-12-2026 gepubliceerd, volgens de advisories "hoog": GHSA-rx28-c24h-x234 (geheugen opgebruiken via vastgehouden buffers), GHSA-w7p6-25gg-jppr (crash door een onopgevangen TypeError bij het parsen van frames), GHSA-25qv-j4h4-x525 (event loop blokkeren bij het parsen van frames) en GHSA-8862-65x6-997w (decompressie die niet stopt nadat de limiet overschreden is). Alle gaan over denial of service op een WebSocket-verbinding. In deze repo zit `ws` alleen in de devserver (`yarn start`) en in de testomgeving (jsdom). Het komt niet in de bundel die bezoekers krijgen en draait niet in productie. Daarom Info.
- **Hoe zou een aanvaller dit gebruiken (concept):** alleen tegen een ontwikkelaar die de devserver op een netwerk draait: met gemanipuleerde WebSocket-frames het dev-proces laten vastlopen of crashen. Er is geen pad naar de live site.
- **Fix:** in `frontend/yarn.lock` `ws` binnen dezelfde major opgetrokken: 7.5.14 → 7.5.16 en 8.23.1 → 8.23.4 (patchreleases; `package.json` is niet gewijzigd). `yarn audit` toont daarna geen `ws`-adviezen meer. `yarn install --frozen-lockfile`, `yarn test` en `yarn build` slagen.

### 18. [Info] Drie extra adviezen voor html-minifier-terser, aanvulling op bevinding 16 – AANBEVELING (run 31-12-2026)
- **Bestand:** `frontend/package.json` (`react-scripts 5.0.1` → `html-webpack-plugin 5` → `html-minifier-terser 6.1.0`)
- **Wat is het risico?** Naast de vijf adviezen uit bevinding 16 staan er nu nog drie open voor alle versies t/m 8.0.0, alle drie zonder gepatchte versie: GHSA-fqqw-8w82-9whr (hoog volgens de advisory: template-injectie via ge-escapete template-delimiters), GHSA-xj2w-hgmw-33h3 (middel: XSS via CSS- en JavaScript-escapes in attributen) en GHSA-xwg2-h89f-j6f4 (middel: de standaard `ignoreCustomFragments` kunnen tekst binnen scripts verkeerd behandelen). Ze zijn kort na de vijf eerste gepubliceerd en stonden nog niet in het rapport van de vorige run. Net als bij bevinding 16 minifiet de build alleen het eigen `public/index.html`, zonder invoer van bezoekers of derden. De minifier draait niet in productie.
- **Hoe zou een aanvaller dit gebruiken (concept):** alleen wie `public/index.html` zelf kan aanpassen (en dus al schrijfrechten op de repo heeft). Voor bezoekers is er geen aanvalspad.
- **Fix (aanbeveling):** zelfde als bevinding 16: niets aan te passen zolang er geen gepatchte release is; meenemen in de overstap van CRA naar Vite.

## Build- en testresultaten – update 22-12-2026 (na merge van main + fix 9)
- **Run 31-12-2026:** alleen `frontend/yarn.lock` gewijzigd (`ws`). `yarn install --frozen-lockfile` geslaagd (integriteit gecontroleerd), `yarn test` 4/4 geslaagd; `yarn build` (craco build + prerender) geslaagd, de prerender kon `clr.koodh.com` niet bereiken vanuit de testomgeving (zoals bij vorige runs). Backend niet gewijzigd.
- **Run 25-12-2026 (na merge van main `9e697f5`):** `yarn install --frozen-lockfile` en `CI=true yarn build` (craco build + prerender): **geslaagd**. De prerender kon `clr.koodh.com` niet bereiken vanuit de testomgeving en schreef 0 snapshots; dat is een beperking van de sandbox. Backend ongewijzigd.
- **Run 24-12-2026 (na merge van main `3be73ba`):** `yarn install --frozen-lockfile` en `yarn build` (craco build + prerender) in een kopie: **Compiled successfully**. De prerender kon `clr.koodh.com` niet bereiken vanuit de testomgeving en schreef daarom 0 snapshots; dat is een beperking van de sandbox, geen fout in de code.
- **Backend:** nieuwe venv, `pip install -r backend/requirements.txt` in orde. Smoke-test met FastAPI TestClient en een nagebootste Clara (geen verzoeken naar productie): bestaand artikel → 200 met redirect, onbekende slug → 200 (SPA), slug met newline → 200 (vóór de fix 500), onbekende categorie → 404.
- **pip-audit:** alleen de bekende starlette-meldingen (bevinding 3), niets nieuws.
- **Frontend:** `yarn install --frozen-lockfile` en `yarn build` geslaagd. De prerender-stap in de build kon Clara niet bereiken vanuit de testomgeving (netwerk afgeschermd) en schreef 0 snapshots; dat is verwacht en heeft niets met de wijzigingen te maken. `yarn audit`: zelfde aantallen als vorige run (bevinding 4, enkel build-tooling).

## Build- en testresultaten (na de fix)
- **Backend:** nieuwe venv met Python 3.13, `pip install -r backend/requirements.txt` in orde, `pip check` meldt geen conflicten, `python -m py_compile backend/server.py` in orde, de import van `server` lukt. Smoke-test met FastAPI TestClient (zonder DB): `/api/health` → 200 met security-headers, onbekende share-categorie → 404, diagnostics zonder token → 404, relay (uit) → 404, en `_inject_meta` escapet HTML correct.
- **pip-audit na de fix:** pymongo- en python-dotenv-issues weg. Alleen starlette blijft over (bevinding 3).
- **Frontend:** `yarn install --frozen-lockfile` in orde en `CI=true craco build` geslaagd (main.js 184 kB). De stap `node scripts/prerender.js` heb ik bewust niet gedraaid, omdat die de live Clara-API aanroept. Er zijn geen unit-tests in de repo. De frontend is in deze branch niet gewijzigd.

## Wat nog bij jou ligt
1. **ROTEREN:** de Clara/VDC API-key `clar…DdOs` (bevinding 1). Daarna de VDC-logs nakijken op misbruik sinds 02-06-2026.
2. Optioneel: de Git-geschiedenis herschrijven om `scripts/vdc_tunnel.sh` te verwijderen (pas na de rotatie, met force-push; forks en clones houden een kopie).
3. Aanbeveling: FastAPI en Starlette upgraden in een aparte onderhoudsronde (bevinding 3).
4. Aanbeveling: op termijn CRA vervangen door Vite (bevinding 4).
5. Aanbeveling: nginx-security-headers en een CSP live controleren en activeren (bevinding 5).
6. De dependency-update (`motor`/`pymongo`/`python-dotenv`) testen tegen de echte MongoDB vóór de deploy.
7. Aanbeveling: `blockEmbeds` binnen DOMPurify laten gebeuren (bevinding 10).
8. Aanbeveling: nieuwe `domutils`-adviezen (bevinding 11) meenemen in de overstap naar Vite.
9. Bij het activeren van een CSP: Google Cast (gstatic.com), `clr.koodh.com` en `blob:` toelaten (bevinding 12).
- Aanbeveling (run 29-12-2026): het nieuwe webpack-dev-middleware-advies (GHSA-g84c-rxfj-3j2c) meenemen in de overstap van CRA/`react-scripts` naar Vite.
- Aanbeveling (run 30-12-2026): de nieuwe html-minifier-terser-adviezen (bevinding 16, nog zonder fix) meenemen in de overstap van CRA/`react-scripts` naar Vite.
- Aanbeveling (run 31-12-2026): de drie extra html-minifier-terser-adviezen (bevinding 18, nog zonder fix) meenemen in de overstap van CRA/`react-scripts` naar Vite.

---
⚠️ Niet mergen of deployen zonder akkoord van Yannick.
