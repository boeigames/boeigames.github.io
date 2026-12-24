# BOEI Games: werkafspraken

Web app (PWA) met drankspellen voor club BOEI. Gebruikers spelen op hun telefoon, vaak offline, met één telefoon op tafel.

## Stijl
- BOEI-huisstijl: navy, cream, goud, rood; seigaiha-golven; reddingsboei. Gebaseerd op het BOEI-reispaspoort.
- Eén stijl voor alles: `boei.css` en `kit.js` (`window.BOEI`) zijn de bron, alle spellen laden ze. Eerst daar kijken. In de `<style>` van een spel alleen wat echt bij dat spel hoort (zoals het Mexico-thema).
- De BOEI-stijl is Liquid Glass: glas op de golven, alleen in het BOEI-thema (`html.glas`). Regels in `ontwerp/GLASREGELS.md`. Welke onderdelen echte breking krijgen staat in `kit.js` (`GLAS_KAART`); de breking zelf in `glaslaag.js` en `zeeglas.js`. Nooit glas op glas; menu's (sheets) zijn matglas.
- De pagina zelf scrolt nooit: alleen de inhoud (`.schuif`, `.list`) scrolt, over stilstaande golven. Nergens een effen vlak over de golven: inhoud vervaagt met een masker. Geen `fixed` of `sticky` laag over de volle breedte tegen de schermrand: daar maakt Safari op de iPhone de balken effen van. Zie het podium in `kit.js`.
- Afstanden: alleen via het raster onder "maatvoering" in `boei.css` (16 tot de rand en tussen onderdelen, 8 binnen een groep, 28 tussen blokken in een menu). Geen losse marges in een spel.
- Schermen neerzetten via `B.zet`: die past alleen aan wat anders is. Wat bij elke tik opnieuw moet bewegen staat in `OPNIEUW` in `kit.js`. Niets elk beeldje laten rekenen als er niets beweegt.
- Regels in `boei.css` die maar voor één soort spel gelden, afschermen (bijvoorbeeld `:where(.dg)` voor de dobbelspellen), zodat ze de andere spellen niet raken.
- Tekst in het Nederlands: nuchter, kort, niet cringe. Geen em-dashes. Altijd "een bak", "een spies".

## Versies
- Elk spel en het startscherm hebben een eigen versienummer en changelog. Verhoog het bij elke release en zet het in `CHANGELOG.md`.
- Krokodiller, Mexxer, 30er, BOXer en Kiezer zijn bèta (`BOEI.alpha()`); TOEPer is stabiel.

## Offline
- Niets laden van een CDN of externe site (behalve de Tally-meldlink). Nieuwe libraries en lettertypes horen in `vendor/` of `fonts/`.
- Na elke wijziging `python3 tools/gen_sw.py` draaien, anders krijgen geïnstalleerde apps de update niet. Op Windows heet het `py` in plaats van `python3`.
- Alle paden relatief houden: de site draait op https://boeigames.github.io/ (repo `boeigames/boeigames.github.io`). Het oude adres tjomme123.github.io/boei/ stuurt door via de repo `tjomme123/boei`.

## Meldingen
- Bugs en ideeën komen binnen via Tally (formulier `xVQM8v`, https://tally.so/r/xVQM8v) met verborgen velden type, spel, versie, context, tekst, naam.
- Status per melding staat in `meldingen.json` (alleen ids, status, versie, notitie; geen namen of meldtekst, de repo is openbaar).
- Een ronde gaat via de skill /updateboei (`.claude/skills/updateboei/`): ophalen, samen keuren, bouwen, afvinken, pushen.

## Publiceren
- `main` is live: elke push staat binnen ongeveer een minuut op https://boeigames.github.io/.
- Push alleen na akkoord van Tjomme. Vraag het in één losse alinea.

## Testen
- Lokaal: `python3 -m http.server` in de repomap en open `http://localhost:8000/`.
- Headless Chromium met `--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist` voor de 3D.
- Controleer ook offline: service worker klaar, dan de context offline zetten en elk spel openen.
