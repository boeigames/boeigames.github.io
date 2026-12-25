# De basis: gedeelde onderdelen voor de ontwerprondes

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

`B.straf(act, huidig, [[waarde, titel, uitleg, icoon]], { k, label, onder })`. Tegels die werken als keuzerondjes, ook met de pijltjestoetsen. De knop heeft `data-act`, `data-v` en, als je `k` geeft, `data-k`. `onder` staat direct onder de rij van de gekozen tegel, met een gouden lijn eraan vast. Geef het alleen mee als de gekozen straf een aantal heeft, en noem in het label waar het over gaat ("Slokken per beet"). Gebruik hetzelfde stuk in stap 2 en in de instellingen.

`B.drank('bak', 1)` geeft "een bak", `B.drank('bak', 2)` "2 bakken", `B.drank('slok', 1)` "een slok", `B.drank('slok', 3)` "3 slokken". Gebruik dit overal waar een straf genoemd wordt.

**Een spies is in elk spel een keuze** (besluit van Tjomme, 25 december): een fles met een rietje erin, in het neutrale thema "rietadt". Waarde `'spies'`, tegel `['spies', 'Een spies', 'Fles met rietje, per beet', B.ICON.spies]`. Net als bij een bak is het er één per keer, zonder aantal. Volgorde overal: bak, slokken, spies, geen, en dan wat alleen bij dat spel hoort.

**Geen straf is ook in elk spel een keuze** (eis van de gebruiker): `['geen', 'Geen', 'Alleen de stand', B.ICON.geen]`. Zonder `onder`. Dan staat er nergens iets over drinken: niet in de afspraak, regels, uitslag, stand, titels, log, spelerskaart, afbeelding en kopie. De uitslag zegt wat er gebeurde ("is gebeten"); laat `wat` dan niet hetzelfde zeggen.

`B.drank('spies', 1)` geeft "een spies". Met werkwoord: `B.drinkt('bak', 1)` "drinkt een bak", `B.drinkt('spies', 1)` "doet een spies", derde argument `true` voor meer mensen ("doen een spies"). Gebruik `B.drinkt` voor `straf` in `B.uitslag`.

Iconen: `B.ICON.bak`, `B.ICON.slok`, `B.ICON.spies`, `B.ICON.vink`.

## Speelscherm

```js
B.top(WM, undo.length)                         // zelfde aanroep; een lang woordmerk wordt vanzelf kleiner
B.beurt(p, 'druk een tand', rechts)            // wie is er: p = { id, name, color }, dan wat hij doet, dan html rechts (mag weg)
B.strook([['Ronde', 3], ['Kans', '1 op 3', 'heet']]) // [label, waarde, klasse]; heet = rood
```

- `B.prow` noemt voor de schermlezer naam, labels, getal met eenheid en de regel eronder. Een lange naam breekt af; het getal houdt zijn plek.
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

De naam staat op 60 als hij kort is en past, anders op 48; kleiner wordt hij nooit. Lange namen en meer namen lopen door over regels, bij veel namen schuift het blad. De straf staat op 48 als hij in twee regels past, anders op 30. Zet in een spel dus geen eigen maat op `.u-naam` of `.u-straf`.

Staat vast wie er na de uitslag aan de beurt is, geef dan `knop: 'Volgende: ' + B.esc(naam)`.

In een test: wacht op `.onthul[data-klaar]` voor je de knop klikt.

## Aanwijzen op een voorwerp in 3D

Zo werkt het in Krokodiller (tanden, `krokodiller/croc.js` onder "aanraken"). Een ander spel met kleine doelen doet precies hetzelfde. Tikken en vasthouden werken tegelijk, zonder instelling. Grenswaarden, in elk spel gelijk: `HOUD = 200` ms, `SCHUIF = 10` px, bereik 40 px.

1. Vinger neer: het dichtstbijzijnde bruikbare doel binnen 40 px wijkt meteen een stukje en wordt goud. Er is nog niets gekozen. Geen trilling.
2. Los binnen 200 ms en niet verder dan 10 px verschoven: een tik. Het doel van het neerkomen wordt gekozen, ook als de vinger bij het loslaten boven een buur ligt. Geen vergroting, geen draaien.
3. Na 200 ms, of zodra de vinger meer dan 10 px verschuift, begint het aanwijzen: gouden pijl ernaast en, als doelen dichter dan 48 px bij elkaar liggen, vergroting rond de vinger (hooguit 1,5 keer).
4. Wisselen gebeurt pas voorbij 10 px: dan steeds het doel dat het dichtst bij de vinger ligt, binnen 40 px. Bij elke wissel `B.sfx.tick()` en `B.buzz(6)`.
5. Loslaten kiest het aangewezen doel. Verder dan 40 px van elk doel is er niets aangewezen en gebeurt er niets. Terugschuiven wijst weer aan. `pointercancel` annuleert altijd.
6. Komt een tweede vinger neer op een doel terwijl de eerste nog aan het tikken is, dan telt de eerste als gekozen. Tijdens het aanwijzen telt een tweede vinger niet mee.
7. Een tik midden op een doel dat al gebruikt is, doet niets. Zo kiest een dubbele tik niet voor de volgende speler.
8. Begint de vinger naast de doelen, dan is het slepen (draaien) en kiest loslaten nooit iets.
9. Bij minder beweging: zelfde gedrag, vergroten zonder overgang.

## Menu's en melding

- Elk menu (`.sheet`) krijgt vanzelf `aria-labelledby` naar zijn eerste `h3`. Bij openen gaat de focus naar die titel, bij sluiten terug naar de knop. Zelf niets doen.
- Een melding die er al stond, verdwijnt zodra een menu of uitslag opent.
- De boei loopt uit na 9 seconden en start weer bij een aanraking of beurtwissel (`B.dein()`). Geef een eigen animatie op de boei een einde op `rotate(0)`, en geen `infinite`.
- `B.chart`: aan het eind van elke lijn de penning met beginletter en het getal. Hele namen staan in de ranglijst erboven. Tekst minstens 11 px.

## Bediening

- `B.sw(act, k, label, aan, uitleg)`: zelfde aanroep, nu is de hele rij de knop. Lees `data-act` en `data-k` van de `.set`.
- `B.seg`, `B.tog2`, `B.step`, `B.pstep`, `.chip`, `.mv`, kruisje, voet en bovenbalk zijn minstens 44 bij 44 (soms onzichtbaar groter) en reageren op indrukken. Bij minder beweging alleen met kleur of doorzichtigheid.
- Een eigen knop in een spel moet dat zelf regelen: 44 hoog en een `:active`.
- `B.say(tekst, ms, luid)`: zoekt zelf een vrije strook. Met een menu open staat hij er vlak boven. Zet er in een spel geen eigen plek voor. Over 3D mag, een knop of stand niet.
- "Melden" is overal neutraal: een regel tekst op begin en eind, een klein knopje tijdens het spel. Gebruik `B.alpha(1)` in de voet.

## Maten en hulpklassen

`--t12` bijschrift, `--t15` uitleg, `--t17` tekst en bediening, `--t22` getal in een rij, `--t30` naam en stand, `--t48` en `--t60` voor de overkant van de tafel. Gebruik in een spel `font-size:var(--t15)` en geen losse getallen, ook op het begin- en eindscherm. `.vh` is tekst alleen voor de schermlezer. Een kop met `data-kop` krijgt de focus bij een nieuw scherm.

## Geluid

Drie niveaus: bediening zacht (`B.sfx.tick`), spel midden (`rattle`, `land`, `tik`), uitslag het luidst (`B.sfx.uitslag(goed)`). `B.sfx.naam()` is de klap bij de naam. Eigen toon: `B.glij(start, van, naar, duur, sterkte, type)`: glijdt van de ene naar de andere hoogte.

## Per spel nog te doen

- Mexxer: het Mexico-thema heeft eigen maten voor `.top` en `.turnhead` (knoppen van 40).
- Kiezer: `.keus` is 40 hoog, de "los aan"-rij 43. Heeft een eigen klasse `.uitslag` en een eigen rode Melden-knop.
- 30er: `.dz` reageert niet op indrukken.
- TOEPer: eigen `toast()`, `shuffle-names` en `.set>button.sw`.

## Weggehaald in ronde 2

`B.kop`, `.eleven`, `.limiet`, `.roast`, `.dz.idle`, `.set>button.sw`. Geen spel gebruikt ze nog. `B.fs` blijft: `B.naamKop` gebruikt hem.

## Testscripts

Stap 2 zit nu tussen openen en spelen. Scripts die direct op `[data-act=start]` klikken, moeten eerst `[data-act=volgende]` klikken als die er is.
