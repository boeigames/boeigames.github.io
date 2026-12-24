---
name: updateboei
description: Bug- en ideeënronde voor BOEI Games (TOEPer, Mexxer, 30er, Krokodiller, BOXer, Kiezer): meldingen uit Tally ophalen, samen keuren, bouwen in de GitHub-repo boeigames/boeigames.github.io, pushen naar GitHub Pages, afvinken en een update report met namen.
---

# /updateboei

Een ronde langs alle meldingen van vrienden over BOEI Games. Tjomme beslist wat er gebouwd wordt. Niets wordt gebouwd, gepusht of afgevinkt zonder zijn ja.

## Waar alles staat

- **Code**: GitHub-repo `boeigames/boeigames.github.io`, branch `main`.
  - Live op https://boeigames.github.io/ via GitHub Pages. Elke push naar `main` staat binnen ongeveer een minuut live.
  - Werkafspraken staan in `CLAUDE.md` in de repo: huisstijl, toon, versies, offline, testen. Volg die.
  - In Claude Code zit je al in de repo. In een gewone Claude-chat: `add_repo` op `boeigames/boeigames.github.io` met push-toegang, klonen, `register_repo_root`.
- **Meldingen**: Tally-formulier "BOEI Games · Melden".
  - formId `xVQM8v`, link https://tally.so/r/xVQM8v.
  - Vragen: "Bug of idee?", "Welk spel?" (TOEPer, Mexxer, 30er, Krokodiller, BOXer, Kiezer, Startscherm), "Wat is er?", "Je naam" (mag leeg).
  - Verborgen velden: type, spel, versie, context, tekst, naam.
  - Tally is de enige bron. Er is geen Notion meer.
- **Status per melding**: `meldingen.json` in de root van de repo.
  ```json
  {
    "laatsteRonde": "2026-12-16",
    "meldingen": { "<tally-inzending-id>": { "status": "klaar | niet doen | later", "versie": "Mexxer 0.8.0", "notitie": "één regel" } }
  }
  ```
  - De repo is openbaar. Zet er alleen ids, status, versie en een korte notitie in, geen meldtekst of namen.
  - Een melding die er niet in staat, is nieuw.
- **Oude artifacts** (BOEI Games `a2876b99-9c7d-42d4-82a7-2a91ef8a3dd1`, TOEPer los `ef830a67-f546-4ed5-9be1-81205b502d18`) worden niet meer bijgewerkt. Alleen de repo telt.

## Stappen

### 1. Ophalen
1. `git pull` zodat je op de nieuwste `main` zit.
2. Lees `meldingen.json`.
3. Haal alle inzendingen op met `fetch_submissions` op `xVQM8v` (status completed, alle pagina's).
4. Open zijn: elke inzending die niet in `meldingen.json` staat, plus alles met status "later".
5. Verwijder niets in Tally.

### 2. Samen keuren (human in the loop)
1. Laat de open meldingen kort zien, gegroepeerd per spel. Per melding:
   - Bug of Idee, wie, en één regel wat.
   - Jouw advies (Doen / Niet doen / Later / Eerst vragen), met één regel waarom.
2. Voeg dubbele meldingen samen en noem alle melders.
3. Vraag Tjomme welke er gebouwd worden.
   - Gebruik AskUserQuestion met multiSelect: maximaal 4 opties per vraag en 4 vragen per keer.
   - Bij meer dan 16 meldingen: een genummerde lijst in tekst, en vraag om de nummers.
4. Verwerk zijn antwoord:
   - Afgewezen: status "niet doen", met een korte notitie.
   - Uitgesteld: status "later".
   - Onduidelijk: blijft open. Stel de vraag aan Tjomme, verzin geen regels.
5. Spelregels verschillen per vriendengroep (015 Delft, 050 Groningen).
   - Een regelwijziging wordt een instelling, met een standaard per regelset.
   - Een nieuwe standaard voor iedereen alleen als Tjomme dat zegt.

### 3. Bouwen
Huisstijl en toon: zie `CLAUDE.md`. Daarnaast:
- **TOEPer is de designbasis.** Gedeelde onderdelen zijn overal gelijk: bewegende seigaiha-golven, de boei, kleuren, knoppen, spelerkaarten en sheets. Pas je een gedeeld onderdeel aan, doe het dan in alle spellen.
- BOEI-stijl: navy, crème, goud, rood. Mexxer heeft daarnaast een Mexico-skin. In de neutrale skin van TOEPer heet een spies een "rietadt".
- Tekst: nuchter en kort, niet cringe, geen em dashes. Altijd "een bak" en "een spies", nooit "1 bak".
- Mexxer, 30er, Krokodiller, BOXer en Kiezer staan in bèta: een Bèta-label op het startscherm en de Bèta-balk met Melden in het spel. Alle spellen zijn gewoon klikbaar. Kinger staat als WIP-kaart op het startscherm, niet speelbaar.
- Het spel heet 30er (30en), niet 31er: 31en is met kaarten. De opslagsleutel `boei-31er-v1` blijft zo, voor bestaande spellen. Krokodiller gebruikt `boei-bijter-v1`, BOXer `boei-boxer-v1`, Kiezer `boei-kiezer-v1`.

Architectuur:
- Per spel één `index.html` met vanilla JS. `render()` bouwt `#app` en `#layer` opnieuw op.
- Klikken lopen via `data-act` naar een `acts`-map. State staat in localStorage, met een undo-stack.
- Mexxer, 30er, Krokodiller, BOXer en Kiezer gebruiken `../boei.css` en `../kit.js` (`window.BOEI`), met `body.dgb` en `#app.dg` zodat de pagina scrollt. TOEPer staat nog los.
- De meldknop gebruikt `B.fbInit(spel, VERSION, ctx)`, zodat de Tally-link al in de knop staat.
- 3D (stenen, krokodil, doos) via three.js uit `vendor/three/`, met een import map. Nooit een CDN.

Testen met playwright op 390×844, met de site geserveerd vanaf de root (`python3 -m http.server` in de repomap):
- In Chromium geen pageerrors, en de flows van de gekozen meldingen werken echt.
- Bij layout of scrollen ook in WebKit testen.
- Kijk zelf naar screenshots van de geraakte schermen. Een full_page-screenshot verbergt scrollproblemen.
- Offline: wacht op de service worker, zet de context offline en open de geraakte spellen.

### 4. Versie en changelog
1. Hoog per gewijzigd spel de versie op: patch voor bugs, minor voor nieuwe functies. Doe dat ook op het startscherm als dat veranderde.
2. Zet een changelog-regel in het spel én in `CHANGELOG.md`, in nuchter Nederlands, met "(gemeld door Naam)" als er een naam is.
3. Draai `python3 tools/gen_sw.py`. Zonder deze stap krijgen geïnstalleerde apps de update niet.

### 5. Afvinken
1. Zet gebouwde meldingen in `meldingen.json` op "klaar", met de nieuwe versie.
2. Zet `laatsteRonde` op vandaag.

### 6. Pushen, alleen na akkoord
1. Laat per spel zien wat er veranderd is, met screenshots waar het om layout gaat.
2. Vraag daarna in één losse alinea of je mag pushen naar `main`. Dat zet het meteen live voor iedereen.
3. Na ja: één commit met een korte Nederlandse titel (bijvoorbeeld "Mexxer 0.8.0, 30er 0.6.1: ronde 16 dec"), daarna `git push`.
4. Controleer na een minuut dat het live staat: de `VERSION` in https://boeigames.github.io/sw.js hoort gelijk te zijn aan die in je lokale `sw.js`.

### 7. Update report
Schrijf een kort bericht voor de vriendengroep, klaar om te plakken in WhatsApp:
- Per spel de nieuwe versie en 2 tot 5 punten, met wie het meldde. Bijvoorbeeld: "Mexxer 0.8.0: 100 man telt nu goed, dank Daniël".
- Afgewezen ideeën noem je niet.
- Sluit af met de link https://boeigames.github.io/ en dat melden via de knop in de app gaat. Een geïnstalleerde app pakt de update vanzelf bij de volgende keer openen met internet.

## Nieuw spel toegevoegd?
1. Zet het als optie bij "Welk spel?" in Tally, en daarna `publish_form`.
2. Zet de meldknop van het nieuwe spel op `B.fbInit` met de spelnaam.
3. Voeg een kaart toe op het startscherm en een snelkoppeling in `manifest.webmanifest`.
