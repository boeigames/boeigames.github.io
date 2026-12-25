# De basis: gedeelde onderdelen voor ontwerpronde 1

Alles staat in `kit.js` (`const B = window.BOEI`) en `boei.css`. Krokodiller is het voorbeeld: `krokodiller/index.html` gebruikt elk onderdeel hieronder. De oude aanroepen werken nog.

## Starten in twee stappen

Houd de stap bij in `ui` (niet in `state`), dan verandert er niets aan de opslag. `state.screen` blijft `'setup'`.

```js
const viewSetup = () => ui.stap === 1
  ? B.wie(B.cover(WM, 'Krokodiller', slot()), state.names)
  : B.om({ straf: strafKeuze(), extra: beurtSeg(), meer: '13 tanden', regel: 'Wie gebeten wordt, drinkt een bak.' });

// geef stap 2 een eigen schermnaam, dan schuiven de stappen heen en terug
B.zet($app, html, state.screen === 'setup' && ui.stap === 2 ? 'om' : state.screen);

// acts
hussel() { B.hussel(state.names); },
volgende() { B.audio(); ui.stap = 2; },
terug() { ui.stap = 1; },
```

Zet `ui.stap` op 1 bij het laden, bij "Andere spelers" en bij verwijderen. Revanche slaat beide stappen over.

- `B.wie(voorblad, namen, max, onder)`: heel stap 1. `max` als bij `B.names`. `onder` staat onder de namen en is standaard `B.alpha()`; geef `''` bij een stabiel spel. Knop "Volgende" (`data-act="volgende"`). Bij die tik bewaart de kit de groep zelf.
- `B.hussel(namen)`: husselt de lijst zelf (dezelfde array), met geluid en beweging. Daarna gewoon tekenen.
- `B.om({ straf, extra, meer, regel, knop })`: heel stap 2.
  - `straf`: html, meestal `B.straf(...)`.
  - `extra`: html met hooguit twee keuzes (`B.sw`, `B.step`, `.set` met `B.seg`). Mag weg.
  - `meer`: korte samenvatting onder "Meer regels". De rij opent `data-act="sheet" data-v="meer"`; maak dus een menu `meer`. Weglaten: geen rij.
  - `regel`: de afspraak in een zin, direct boven de knop. Wordt voorgelezen als hij verandert.
  - `knop`: standaard "Spelen" (`data-act="start"`). Terug is `data-act="terug"`.

### De straf

```js
B.straf('straf', R().straf,
  [['bak', 'Een bak', 'Per beet', B.ICON.bak], ['slok', 'Slokken', '3 per beet', B.ICON.slok]],
  { label: 'Straf', onder: R().straf === 'slok' ? B.step('rstep', 'slok', 'Aantal', R().slok, 1, 10) : '' })
```

`B.straf(act, huidig, [[waarde, titel, uitleg, icoon]], { k, label, onder })`. Tegels die werken als keuzerondjes, ook met de pijltjestoetsen. De knop heeft `data-act`, `data-v` en, als je `k` geeft, `data-k`. Gebruik hetzelfde stuk in stap 2 en in de instellingen.

`B.drank('bak', 1)` geeft "een bak", `B.drank('bak', 2)` "2 bakken", `B.drank('slok', 1)` "een slok", `B.drank('slok', 3)` "3 slokken". Gebruik dit overal waar een straf genoemd wordt.

**Een spies is in elk spel een keuze** (besluit van Tjomme, 25 december): een fles met een rietje erin, in het neutrale thema "rietadt". Waarde `'spies'`, tegel `['spies', 'Een spies', 'Fles met rietje, per beet', B.ICON.spies]`. Net als bij een bak is het er één per keer, zonder aantal. Volgorde overal: bak, slokken, spies, en dan wat alleen bij dat spel hoort.

`B.drank('spies', 1)` geeft "een spies". Met werkwoord: `B.drinkt('bak', 1)` "drinkt een bak", `B.drinkt('spies', 1)` "doet een spies", derde argument `true` voor meer mensen ("doen een spies"). Gebruik `B.drinkt` voor `straf` in `B.uitslag`.

Iconen: `B.ICON.bak`, `B.ICON.slok`, `B.ICON.spies`, `B.ICON.vink`.

## Speelscherm

```js
B.top(WM, undo.length)                         // zelfde aanroep; een lang woordmerk wordt vanzelf kleiner
B.beurt(p, 'druk een tand', rechts)            // wie is er: p = { id, name, color }, dan wat hij doet, dan html rechts (mag weg)
B.strook([['Ronde', 3], ['Kans', '1 op 3', 'heet']]) // [label, waarde, klasse]; heet = rood
```

- `B.beurt` toont de naam op 30 en breekt nooit midden in een woord. Vervangt een eigen `.turnhead` met `B.fs`.
- Alleen `B.beurt` zegt wie er aan de beurt is. Laat `now` bij `B.prow` dan weg.
- `B.beurt` escapet de naam. `doet`, `rechts` en de velden van `B.strook` zijn html: escape daar zelf (`B.esc`).

## De uitslag

```js
// in #layer, met een eigen schermnaam
B.uitslag({ id: state.round, stempel: 'Ronde<br>4', wat: 'Gebeten', naam: 'Bas', straf: 'drinkt een bak', rest: '<p>Tand 9 van 13</p>' })
B.uitslag({ id: 7, wat: 'Mex', naam: ['Bas', 'Anna'], straf: 'drinken 2 slokken', goud: true, knop: 'Verder', act: 'verder' })
```

| veld | wat |
| --- | --- |
| `id` | per uitslag anders, bijvoorbeeld het rondenummer |
| `wat` | wat er gebeurde, kort. Is ook de naam van de dialoog |
| `naam` | naam of lijst met namen, zonder escape |
| `straf` | met werkwoord, de gekozen straf letterlijk (html) |
| `rest` | feit of extra knoppen eronder (html), mag weg |
| `stempel` | versiering, wordt niet voorgelezen (html), mag weg |
| `goud` | goede afloop: ander geluid, andere trilling, gouden rand |
| `knop`, `act` | standaard "Volgende ronde" en `over-ok` |

De kit regelt zelf: `wat` meteen, naam na 0,4 s, straf na 0,8 s, knop na 1,2 s; geluid, trilling, focus en de maat van de naam. Een tik tijdens de opbouw toont alles en raakt de knop niet. Bij minder beweging staat alles er meteen.

**Speel in het spel dus zelf geen uitslaggeluid of trilling meer af op dat moment.** Geluid van het voorwerp (landen, dichtklappen) blijft bij het spel.

In een test: wacht op `.onthul[data-klaar]` voor je de knop klikt.

## Bediening

- `B.sw(act, k, label, aan, uitleg)`: zelfde aanroep, nu is de hele rij de knop. Lees `data-act` en `data-k` van de `.set`.
- `B.seg`, `B.tog2`, `B.step`, `B.pstep`, `.chip`, `.mv`, kruisje, voet en bovenbalk zijn minstens 44 bij 44 (soms onzichtbaar groter) en reageren op indrukken. Bij minder beweging alleen met kleur of doorzichtigheid.
- Een eigen knop in een spel moet dat zelf regelen: 44 hoog en een `:active`.
- `B.say(tekst, ms, luid)`: zoekt zelf een vrije strook. Met een menu open staat hij er vlak boven. Zet er in een spel geen eigen plek voor. Over 3D mag, een knop of stand niet.
- "Melden" is tijdens het spel neutraal en op begin en eind rood. Gebruik `B.alpha(1)` in de voet.

## Maten en hulpklassen

`--t12` bijschrift, `--t15` uitleg, `--t17` tekst en bediening, `--t22` getal in een rij, `--t30` naam en stand, `--t48` en `--t60` voor de overkant van de tafel. Gebruik in een spel `font-size:var(--t15)` en geen losse getallen. `.vh` is tekst alleen voor de schermlezer. Een kop met `data-kop` krijgt de focus bij een nieuw scherm.

## Geluid

Drie niveaus: bediening zacht (`B.sfx.tick`), spel midden (`rattle`, `land`, `tik`), uitslag het luidst (`B.sfx.uitslag(goed)`). `B.sfx.naam()` is de klap bij de naam. Eigen toon: `B.glij(start, van, naar, duur, sterkte, type)`: glijdt van de ene naar de andere hoogte.

## Per spel nog te doen

- Mexxer: het Mexico-thema heeft eigen maten voor `.top` en `.turnhead` (knoppen van 40).
- Kiezer: `.keus` is 40 hoog, de "los aan"-rij 43. Heeft een eigen klasse `.uitslag` en een eigen rode Melden-knop.
- 30er: `.dz` reageert niet op indrukken.
- TOEPer: eigen `toast()`, `shuffle-names` en `.set>button.sw`.

## Oud, te verwijderen als alle spellen over zijn

`B.kop`, `B.fs` in de beurtkop (met `--k`), eigen `.bak`-dialogen met `<b>`, `.set>button.sw`, `B.tog2` voor de straf, `now` bij `B.prow`.

## Testscripts

Stap 2 zit nu tussen openen en spelen. Scripts die direct op `[data-act=start]` klikken, moeten eerst `[data-act=volgende]` klikken als die er is.
