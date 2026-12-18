# Changelog

## Startscherm 0.14.1, TOEPer 2.9.1, Mexxer 0.9.1, 30er 0.8.1, Krokodiller 0.6.1 (18 december 2026)
- BOEI-logo: rood met een gouden buitenrand als schaduw achter de letters, in plaats van een baan in de letters. De namen op de beginschermen van de spellen krijgen dezelfde schaduw (`.druk` in `boei.css`).
- 30er: zelfde maat en opbouw als het logo, met een 3 uit Cormorant. Die van Bodoni had te dikke bollen.
- De boei op de begin- en eindschermen is weer plat, zonder licht en schaduw op de ring.
- Goud en rood terug: gekozen opties, tikbare tekst en labels in het spel zijn goud. Bèta en Melden zijn rood.

## Startscherm 0.14.0, TOEPer 2.9.0, Mexxer 0.9.0, 30er 0.8.0, Krokodiller 0.6.0 (18 december 2026)
- Golven als stilstaande achtergrond. De pagina zelf scrolt nergens meer, alleen de inhoud (`.schuif`, `.list`) glijdt over de golven.
  - Op de iPhone steekt de pagina aan beide kanten 200px buiten het scherm en staat ze vast in het midden (podium in `kit.js`). Zo liggen de golven ook achter de balken van Safari, hoe je ook scrolt.
  - De vaste knoppen onderin liggen buiten het scrollvak. De inhoud vervaagt met een masker, dus nergens een effen vlak over de golven.
- Fix: in de app op het beginscherm was "BOEI Games" op het begin- en eindscherm niet te bereiken onder de klok.
- Nieuwe begin- en eindschermen in één stijl voor alle spellen: groot wordmark, gegroepeerde instellingen en stand, één gouden knop. Bij 30er is de boei de nul.
- Elk spel begint met twee spelers. Lege namen worden Speler 1, Speler 2, en zo verder.
- Nieuwe spelersmunten: tien heldere kleuren, gelijk in alle spellen, geen goud of rood. Opgeslagen spellen gaan mee (`B.kleuren`).
- In het spel: rustigere tekst rond het glas. De bèta-knop "Melden" staat onderin in plaats van tegen de bovenbalk.
- Startscherm: letters van BOEI met een dunne rode kern en gouden randen, net als de boei.
- Fix: in de grafiek viel bij tien spelers de bovenste naam weg, en in TOEPer waren de namen in de grafiek donker op donker.
- Fix: 30er en Krokodiller liepen vast als je herlaadde terwijl een uitslag open stond. Die staat nu in de opslag.
- Fix: meldingen onderin blokkeerden knoppen. Je tikt er nu doorheen, en ze staan boven de knoppen.
- Fix: in TOEPer kwam een speler op de verkeerde plek bij slepen met meescrollen, en paste het spel niet op een telefoon op zijn kant.
- Enter gaat in elk spel naar de volgende naam. Lange namen breken af in menu's en tabellen.

## Startscherm 0.13.4, TOEPer 2.8.3, Mexxer 0.8.3, 30er 0.7.3, Krokodiller 0.5.2 (17 december 2026)
- Glas zonder matglas-noodgreep: elk glazen element krijgt een eigen canvasje in zich (`canvas.glasvlak`), waarin `glaslaag.js` zijn stuk breking kopieert, met de vulling en de rand erover. De browser schuift het mee met het element, dus het glas blijft doorzichtig en vast aan zijn knop bij scrollen, naveren, het toetsenbord en de Safari-balk. De losse glaslaag over de pagina is weg.
- Het naveren aan het eind van het scrollen is terug.
- Golven onder de balken in Safari (iOS 26): Safari maakt een balk effen zodra er een vast element tegen de rand van het scherm ligt, en tekent daaronder alleen wat meescrolt. Daarom:
  - `#sea` is geen vaste laag meer maar hoort bij de pagina: een halve schermhoogte groter aan beide kanten, schuift in stappen mee, patroon in paginacoördinaten (`SeaBg` in `kit.js`). De golven scrollen dus mee.
  - In Safari (niet in de app) lopen de golven 110px door na het eind van de pagina, zodat er onder de werkbalk ook golven liggen.
  - De confetti van TOEPer (`#bg`) en de rode flits van Krokodiller (`#flash`) staan er alleen tijdens het afspelen.
  - De plakkende onderbalk van de dobbelspellen houdt 8px van de onderrand.
- Fix: de service worker haalt bij een update alles vers van de server (`cache: 'reload'`). Een bestand dat de browser nog uit zijn eigen cache had (GitHub Pages laat ze 10 minuten cachen), kon in de cache van de nieuwe versie belanden, met oude en nieuwe code door elkaar.

## Startscherm 0.13.3, TOEPer 2.8.2, Mexxer 0.8.2, 30er 0.7.2, Krokodiller 0.5.1 (17 december 2026)
- Fix: spookrand onder knoppen en tegels bij scrollen. Vooral bij doorscrollen tot het eind: de pagina veerde dan na (touchpad, iPhone) zonder dat de glaslaag het merkte. Dat naveren staat nu uit (`overscroll-behavior: none`), wat ook per ongeluk verversen midden in een spel voorkomt.
- Elk glazen element dat door scrollen beweegt, is even matglas; stil komt de breking terug. De gouden knop blijft goud.

## Startscherm 0.13.2, TOEPer 2.8.1, Mexxer 0.8.1, 30er 0.7.1, Krokodiller 0.5.0 (17 december 2026)
- Nieuw adres: https://boeigames.github.io/ (repo `boeigames/boeigames.github.io`). Het oude adres stuurt door.
- Fix: in de iPhone-app op het beginscherm vielen de knoppen bovenin een spel onder de statusbalk, waardoor je er niet op kon tikken en niet terug kon (gemeld door Krokodil kanjer, en anoniem).
- Fix: bij snel scrollen liep de lichtbreking van het glas achter. Een element dat tijdens het scrollen snel beweegt, is nu even matglas en krijgt daarna de breking terug (anoniem gemeld).
- Krokodiller: nieuwe instelling "Tanden per beurt". Eén (standaard), 1 tot 3, of doorschuiven: de volgende moet minstens zoveel tanden drukken als jij, hoogstens 3 (twee keer anoniem gemeld).

## Startscherm 0.13.1 (17 december 2026)
- Fix: na de update kon het startscherm alleen nog golven tonen en raar scrollen. De nieuwe pagina draaide met css uit de oude offline-opslag, waardoor de glaslaag eindeloos groeide. Het glas staat nu op zichzelf.
- Na een update herlaadt de app één keer, zodat oude en nieuwe bestanden nooit meer door elkaar lopen.

## Startscherm 0.13, TOEPer 2.8.0, Mexxer 0.8.0, 30er 0.7.0, Krokodiller 0.4.0 (17 december 2026)
- Nieuwe BOEI-stijl: Liquid Glass op de golven. Knoppen, spelerskaarten en de gouden knop zijn helder glas met echte lichtbreking (WebGL), naar de regels van Apple (iOS 26 en 27). Zie `ontwerp/GLASREGELS.md`.
- TOEP is diep rood, hetzelfde rood als de boei, en gloeit bij een speler die bijna af is.
- Menu's (sheets) zijn donker matglas in plaats van crème papier, met een dichte gouden knop.
- Nieuw startscherm: glazen tegels in plaats van crème kaarten, nieuwe spel-icoontjes die reageren als je drukt. Het logo met de boei is hetzelfde.
- Alleen in het BOEI-thema. Het neutrale thema (TOEPer) en het Mexico-thema (Mexxer) blijven zoals ze waren. Zonder WebGL wordt het matglas.
- TOEPer gebruikt nu ook `kit.js` voor de golven, in plaats van een eigen kopie.
- Code: het glas staat in `boei.css` (glasdeel), `kit.js` (`B.glas`), `glaslaag.js` en `zeeglas.js`. Ontwerppagina's in `ontwerp/` (stijlgids, startscherm, spelscherm, eerste proef).

## Startscherm 0.12, TOEPer 2.7.5, Mexxer 0.7.5, 30er 0.6.1, Krokodiller 0.3.2 (16 december 2026)
- Eén gedeelde stijl: TOEPer gebruikt nu ook `boei.css`, in plaats van een eigen kopie. TOEPer ziet er precies hetzelfde uit.
- Het startscherm haalt de bewegende golven uit `kit.js`, in plaats van een eigen kopie.
- In Mexxer, 30er en Krokodiller is het terug-pijltje even groot als in TOEPer (20 in plaats van 18 pixels).
- Comments in de code beschrijven BOEI Games als geheel.
- Nieuw: stijlgids voor de Liquid Glass-versie van de BOEI-stijl in `ontwerp/` (nog niet gekoppeld aan de spellen). Gebruikt liquidglass.dev (MIT), lokaal in `vendor/liquidglass/`.

## Startscherm 0.11 (16 december 2026)
- BOEI Games staat nu op GitHub en is een installeerbare web app.
- Werkt offline: lettertypes en 3D staan lokaal, alles wordt bij het eerste bezoek opgeslagen.
- Eigen app-icoon (de reddingsboei) en snelkoppelingen naar elk spel.

Spelversies bij deze overstap: TOEPer 2.7.4, Mexxer 0.7.4, 30er 0.6.0, Krokodiller 0.3.1.
