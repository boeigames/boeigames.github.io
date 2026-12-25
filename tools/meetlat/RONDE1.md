# Ontwerpronde 1: afspraken voor iedereen die bouwt

Doel: elk scherm 95+ op `criteria.json` (90 is de ondergrens). De nulmeting met per criterium wat er mist staat in `uit-K`, `uit-L`, `uit-M` en `uit-N` (kijk bij versie "A").
Lees eerst `CLAUDE.md` en `ontwerp/GLASREGELS.md`. Die gelden. Blijft zoals het is: golven, boei (plat en exact), goud en rood, spelerskaarten van glas, gekozen opties in goud, niets effen over de golven, geen matglas tijdens scrollen.

## Samenhang
Heeft één spel een functie die ook bij een ander spel past, dan krijgt dat andere spel hem ook, met hetzelfde onderdeel, dezelfde woorden en op dezelfde plek. Het onderdeel staat in `kit.js` en `boei.css`, niet in een spel. Past iets niet, laat het weg en zeg waarom.

## Teksten (besluit van Tjomme, 25 december)
De app is een ding, geen vriend. Zo min mogelijk tekst, zakelijk en feitelijk: geen grapjes, aanmoedigingen, plagerijen, uitroepen of praatjes. Zeg wat het is of wat je moet doen, en verder niets.
- Kopjes en knoppen zijn het kortste gewone woord: "Spelers", "Straf", "Volgende", "Spelen", "Meer regels". Dus niet "Waar spelen jullie om?", "Wie zit er aan tafel?" of "Delen maar".
- De uitslag noemt feiten: "Bas drinkt een bak", daaronder "Laagste worp: 52". Geen losse zinnen als "Gooi gewoon hoger" of "Hij had honger".
- Meldingen alleen als er iets te weten valt. Laadteksten: "Laden".
- Bij criterium B4 (eigen stem) en B5 (kleine verrassing) komt het karakter uit beeld, beweging en geluid, niet uit grappige tekst.
- Uitzondering tot nader order: de rijmpjes en de kleine speler in TOEPer blijven, want dat zijn functies van het spel.

## Starten in twee stappen
1. **Spelers.** Voorblad en namen, verder niets te kiezen. Knop: "Volgende".
2. **Straf.** De straf, groot en als eerste, met de vorige keuze al aan. Daaronder hooguit twee keuzes die het spel echt veranderen (zoals eigen stenen). De rest achter één rij "Meer regels". Knop: "Spelen". Terug kan altijd en houdt alles vast.
De straf moet een bewuste keuze zijn: mensen lieten hem staan en spraken aan tafel iets anders af. Daarom noemt de knop of de regel erboven in gewone taal waar je om speelt, en noemt de uitslag de gekozen straf letterlijk ("Bas drinkt een bak").
Revanche slaat beide stappen over. "Andere spelers" gaat naar stap 1. Een lopend spel opent gewoon in het spel.

## De uitslag
Eén gedeeld onderdeel, in stappen: eerst wat er gebeurde, een korte stilte, dan de naam, dan de straf. Samen hooguit zo'n 1,2 seconde, en een tik slaat het over. Het geluid van de uitslag is het luidste van het spel. Naam minstens 48 punten tot 16 tekens, desnoods op een eigen regel; nooit middenin een woord afbreken.

## Maten
Zeven lettergroottes, als variabelen in `boei.css`: 12, 15, 17, 22, 30, 48, 60. Een speelscherm gebruikt niets anders. Raakvlakken minstens 44 (mag onzichtbaar). Elke knop reageert zichtbaar op indrukken. Contrast 4,5 op 1, groot 3 op 1, ook in Mexico en Neutraal.

## Werkwijze
- Werk in deze map en alleen in de bestanden die je zijn toegewezen. Niet committen, niet pushen, geen `git stash`, geen `sw.js` maken: dat doet de hoofdsessie.
- Bestaande opgeslagen spellen moeten blijven laden, ook midden in een spel.
- Commentaar en teksten in het Nederlands: nuchter, kort, geen em-dashes, "een bak", "een spies".
- Test echt: Playwright staat in `C:/Users/Gebruiker1/AppData/Local/Temp/claude/s/619090278295/scratchpad/t/node_modules/playwright`, voorbeelden van scripts een map hoger dan `t`. Zet eigen scripts en beelden in die scratchpad in een map met je eigen naam. Chromium en WebKit, 390x844 en 320x568. Eén browser tegelijk, elk script onder een minuut, sluit wat je start en stop niets wat niet van jou is.
- Bekijk je eigen schermbeelden voor je klaar bent.

## 30er: zes gelijk (besluit van Tjomme, 25 december)
- Optie "Zes gelijk: de rest drinkt", standaard uit. Aan: kies slokken (aantal) of een bak.
- Geldt als alle zes opzij gelegde stenen hetzelfde getal hebben.
- De eigen uitslag van de gooier blijft altijd gewoon gelden, de straf voor de rest komt erbij. Zes vijven is 30: de gooier neemt een bak en de rest krijgt de straf, dus iedereen drinkt. Zes zessen: gewoon sparen, en de rest krijgt de straf.
- Telt mee in stand, log en ongedaan maken, en de uitslag noemt beide. De tekst "regel nog open" in de uitleg verdwijnt.
