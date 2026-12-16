# BOEI Games: werkafspraken

Web app (PWA) met drankspellen voor club BOEI. Gebruikers spelen op hun telefoon, vaak offline, met één telefoon op tafel.

## Stijl
- BOEI-huisstijl: navy, cream, goud, rood; seigaiha-golven; reddingsboei. TOEPer is de basis voor het ontwerp van alle spellen.
- Gedeelde onderdelen zien er overal hetzelfde uit. Eerst kijken of iets al in `boei.css` of `kit.js` (`window.BOEI`) zit.
- Tekst in het Nederlands: nuchter, kort, niet cringe. Geen em-dashes. Altijd "een bak", "een spies".

## Versies
- Elk spel en het startscherm hebben een eigen versienummer en changelog. Verhoog het bij elke release en zet het in `CHANGELOG.md`.
- Krokodiller, Mexxer en 30er zijn bèta (`BOEI.alpha()`); TOEPer is stabiel.

## Offline
- Niets laden van een CDN of externe site (behalve de Tally-meldlink). Nieuwe libraries en lettertypes horen in `vendor/` of `fonts/`.
- Na elke wijziging `python3 tools/gen_sw.py` draaien, anders krijgen geïnstalleerde apps de update niet.
- Alle paden relatief houden: de site draait op `/boei/` bij GitHub Pages.

## Meldingen
- Bugs en ideeën komen binnen via Tally (formulier `xVQM8v`, https://tally.so/r/xVQM8v) met verborgen velden type, spel, versie, context, tekst, naam.
- Status per melding staat in `meldingen.json` (alleen ids, status, versie, notitie; geen namen of meldtekst, de repo is openbaar).
- Een ronde gaat via de skill /updateboei (`.claude/skills/updateboei/`): ophalen, samen keuren, bouwen, afvinken, pushen.

## Publiceren
- `main` is live: elke push staat binnen ongeveer een minuut op https://tjomme123.github.io/boei/.
- Push alleen na akkoord van Tjomme. Vraag het in één losse alinea.

## Testen
- Lokaal: `python3 -m http.server` in de map erboven en open `/boei/`.
- Headless Chromium met `--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist` voor de 3D.
- Controleer ook offline: service worker klaar, dan de context offline zetten en elk spel openen.
