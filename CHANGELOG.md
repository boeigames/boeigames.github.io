# Changelog

## Startscherm 0.18.0, TOEPer 2.12.0, Mexxer 0.13.0, 30er 0.11.0, Krokodiller 0.8.0, BOXer 0.4.0, Kiezer 0.2.0 (25 december 2026)
Ronde naar aanleiding van het onderzoek naar de winnaars van de Apple Design Awards. Het uiterlijk blijft, het gedrag wordt net zo verzorgd.
- Namen gaan mee: wie je in het ene spel invult, staat klaar op het beginscherm van het volgende (`B.groep` in `kit.js`, alleen op de telefoon zelf). Een lopend spel houdt zijn eigen spelers.
- Het scherm blijft aan zolang er een spel bezig is, tot tien minuten zonder aanraking (`B.wakker`). Voorheen alleen in Kiezer.
- Menu's en dialogen komen in elk spel met een veer omhoog en gaan langs dezelfde weg weg. Alleen TOEPer had dat, en alleen bij het openen. Het spel wacht er niet op: het oude blad verhuist even naar `.weg`.
- Een menu veeg je naar beneden dicht. Niet bij "wie past" in TOEPer: sluiten bevestigt daar de keuze.
- Starten gaat in twee stappen: eerst de spelers (`B.wie`), dan de straf (`B.om`, `B.straf`). Een bak, slokken of een spies staan in elk spel als kaart op dezelfde plek. 30er houdt zijn eigen telling: onder de 30 slokken, precies 30 een bak of een spies.
- Nieuwe straf in elk spel: een spies (fles met een rietje). Buiten het BOEI-thema heet hij een rietadt.
- De uitslag is één onderdeel voor alle spellen (`B.uitslag`): eerst de aanleiding, dan de naam in letters van 48 tot 60, dan de straf. Een tik slaat de opbouw over.
- Kop met de speler aan de beurt (`B.beurt`), cijferstrook (`B.strook`), namen husselen en de knop Melden zijn overal gelijk.
- De uitslag delen als afbeelding kan in elk spel met een eindscherm (`B.deelActs`, tekenwerk in `beeld.js`, laadt pas bij gebruik). Op de telefoon opent het deelmenu.
- Een speelscherm gebruikt zeven lettermaten: 12, 15, 17, 22, 30, 48 en 60. Knoppen zijn minstens 44 hoog.
- Teksten korter en zakelijk. Geen nieuwe grapjes; de rijmpjes en de kleine speler in TOEPer blijven.
- 30er: nieuwe regel "zes gelijk", standaard uit. Zijn alle zes stenen hetzelfde, dan geldt gewoon de eigen uitslag en krijgt de rest ook een straf: slokken, een bak of een spies.
- Mexxer: een maximum aan slokken, standaard geen.
- TOEPer: straf ook in slokken. Een dubbele tik op TOEP telt als één.
- Kiezer: opent binnen drie uur weer op het water, daarna begint hij weer bij de keuze en de straf.
- Fix: Kiezer toonde `${telw(VINGERS)}` in de uitleg, Krokodiller "1 slokken", ongedaan maken na een uitslag in 30er liep vast, en een tik op de stenen deed niets in Safari.
- Dobbelspellen, Krokodiller en BOXer: bij een nieuwe beurt schuift de naam binnen.
- Landende stenen klinken nooit twee keer precies hetzelfde.
- Startscherm: een tegel zegt "Verder in ronde 4" als er nog een spel openstaat, de intro speelt één keer per sessie, en onder elk spel staat waar het om gaat. Van en naar een spel vloeit het scherm over.
- Fix: "1 tanden" op het eindscherm van Krokodiller. Kruisjes in menu's zijn 44 bij 44.
- Geen straf: in elk spel de laatste kaart bij de straf. Dan telt alleen de stand (`B.ICON.geen`).
- BOXer en Krokodiller: kleine klepjes en tanden kies je op twee manieren, zonder schakelaar. Een korte tik pakt de dichtstbijzijnde, ook als je er net naast zit. Vasthouden of schuiven toont welke je aanwijst, loslaten kiest hem. De tanden staan verder uit elkaar.
- De straf op de uitslag staat in letters van 48, en de knop noemt de volgende speler ("Volgende: Sanne").
- De stand in het menu staat in dezelfde volgorde als op het eindscherm.
- De boei deint na een aanraking uit en ligt dan stil (`B.dein`). Voorheen bewoog hij eindeloos.
- Menu's hebben een naam en krijgen de focus, voor wie een schermlezer gebruikt (`metKop`). Melden is een rustige tekstregel op het begin- en eindscherm.
- 30er: de straf bij precies 30 is een keuze in plaats van twee.
- TOEPer: de uitslag toont de juiste stand, de grafieken zijn leesbaar op een telefoon, en "wie past" heeft geen kruisje meer.
- BOXer: Gooi is een brede knop onderaan. Herladen tijdens het rollen geeft dezelfde worp. Elk klepje heeft een eigen toon, en de trilling volgt hoe hard de stenen vallen.
- Kiezer: de uitslag staat naast de gekozen boei in plaats van eroverheen, en blijft staan na herladen.
- Twintig seconden zonder aanraking: de golven en de krokodil komen rustig tot stilstand en er wordt niets meer getekend. Een tik zet ze weer in beweging (`B.sea.wek`, `wek` in `croc.js`).
- Mexxer en 30er: de munt van de speler staat bij de naam, net als in de andere dobbelspellen.
- 30er: tijdens het optellen blijft de lijst op de oude stand, tot de uitslag er is.
- Krokodiller: de kop en de kaak vallen niet meer buiten beeld.
- TOEPer: de limiet staat bovenaan bij Meer regels.
- Kiezer: touwen lopen om andere boeien heen, en de uitslag ontwijkt ook de boeien die niet gekozen zijn.
- Gedeelde winst: wie gelijk bovenaan staat, staat op plek 1.
- TOEPer: bovenaan staat wie uitkomt. De deler staat met een label bij zijn naam in de lijst.
- 30er: na het uitdelen komt dezelfde uitslag als na een misser, met per speler hoeveel. Voorheen stond het alleen in een melding.
- Een knop die nog niet kan is glas in plaats van flets goud, zodat de tekst te lezen blijft.
- Kiezer: het deinen en de kringen komen met de golven tot rust. Touwen van een team dat niet gekozen is dimmen mee, en nummers krimpen mee met de boei.
- BOXer: het grote cijfer bij het vasthouden wijkt uit voor de naam.
- Niet uitgespeeld: geen kroon meer bij "Geen winnaar".
- Mexxer op een laag scherm: ronde en worp blijven boven de knop staan. In het Mexico-thema heeft de steen op het voorblad ook een rood oog.
- Het woordmerk heeft in het spel dezelfde kleuren als op het voorblad.
- Schudden om te gooien is één keuze voor alle spellen (`B.schudt`, `B.schudSw`), standaard aan. Weiger je de toestemming op de iPhone, dan gaat het overal uit en komt de vraag niet terug.
- Startscherm: een tegel geeft een tik en een korte trilling, en een open spel hervatten klinkt voller, tenzij geluid of trilling in een spel uit staat.
- Beginnen spelers met dezelfde letter, dan staan er twee letters op de munt (`B.av`). Een gelijke stand krijgt in elk menu dezelfde plaats.
- Startscherm: de tik bij het openen van een spel is nu echt te horen, de pagina wacht erop (hooguit 0,4 s). De kaarten op de tegel van TOEPer zijn die van het voorblad.
- TOEPer: in ronde 1 staat boven de knop "Vier kaarten elk, de laatste slag telt."
- Mexxer: bij de laatste worp zegt pas de uitslag wie de laagste is.
- Krokodiller: een open tand vlak naast een ingedrukte is overal raak. Op lage schermen blijven de ogen in beeld.
- BOXer: het grote cijfer staat altijd boven je vinger. De doos op het beginscherm komt na 20 seconden tot rust.

## Startscherm 0.17.1, TOEPer 2.11.1, Mexxer 0.12.1, 30er 0.10.3, Krokodiller 0.7.3, BOXer 0.3.2, Kiezer 0.1.2 (25 december 2026)
- Sneller en zuiniger, met hetzelfde uiterlijk. Gemeten met een vier keer vertraagde processor: in rust is de hoofddraad 1 à 8% van de tijd bezig (was 12 à 90%), en 3D blokkeert de pagina bij het laden niet meer (was 1,3 tot 3,2 seconde bij BOXer en Krokodiller).
- De golven en het glas worden in een eigen draad (worker) getekend. Het glas meet alleen opnieuw als er iets verandert (`glaslaag.js`, `zeeglas.js`). Kan een toestel dat niet (iPhone voor iOS 17), dan gebeurt het in de pagina zelf.
- `B.zet` slaat een scherm over dat niet veranderd is.
- De 3D wordt na het eerste beeld in brokjes klaargezet (`bouw3d.js`, `dice3d.js`). De krokodil leeft in een eigen draad (`krokodiller/los.js`, `draad.js`).
- `three.module.min.js` bevat alleen nog wat onze bestanden gebruiken. Een nieuw onderdeel nodig? Zie `vendor/three/README.md`.
- Het matglas van de menu's staat na het laden al klaar op de videokaart (`proefglas` in `kit.js`), zodat de eerste tik niet hapert.
- Ga je weg terwijl de 3D nog wordt klaargezet, dan laten we die los (`losBijWeg` in `bouw3d.js`). Safari bleef anders tot 15 seconden hangen.
- Lettertypes: zeldzame tekens staan in losse bestanden (`-rest`) en laden alleen als ze voorkomen.
- De ring in de spelersmedaillons en de vlekken en vloed in Kiezer zijn zo getekend dat de videokaart niet meer hapert.

## BOXer 0.3.1 (25 december 2026)
- Vliegt er een steen uit de doos, dan telt alleen die worp met één steen. De volgende worp gooi je weer gewoon (was: de rest van de beurt met één steen).

## Kiezer 0.1.1 (25 december 2026)
- De knoppen kleuren mee met het water. Het glas tekende zelf blauwe golven in de knop; tijdens het spelen is het nu echt doorzichtig (`B.glas.aan(false)`).
- Op de telefoon begin je altijd met vingers. Boeien neerzetten werd onthouden, ook als het bij een zesde vinger vanzelf aanging.

## Startscherm 0.17.0, Kiezer 0.1.0 (25 december 2026)
- Nieuw spel: Kiezer (idee van Guus en Julius). Iedereen legt een vinger op het scherm en krijgt een boei in een eigen kleur, daarna kiest de boei.
  - Zes keuzes: één, een paar, afvallen, volgorde, teams en koppels. De uitslag noemt de kleur.
  - Afvallen: wie overblijft is de klos, of juist veilig. Teams: de boei kan daarna een team aanwijzen.
  - Straf: een bak, slokken, uitdelen, kop of munt (pas na de keuze: drinken of uitdelen), verrassing of niets. Bij slokken één keer dubbel of niks, tot en met vijf slokken. Bij verrassing is het soms iedereen, soms niemand.
  - Spanning: kort, normaal, lang of wisselend. Loten gebeurt pas als alles stilligt; vanaf dan telt loslaten niet meer.
  - Het scherm blijft aan tijdens het spelen, en muziek op de telefoon speelt door.
  - Boeien laten liggen: om de beurt een boei neertikken, tot twaalf. Een iPhone voelt hooguit vijf vingers; laat hij bij de zesde alles los, dan springt het spel er vanzelf op over.
- Startscherm: tegel voor Kiezer, Kinger staat ernaast.

## BOXer 0.3.0 (25 december 2026)
- Veeg je te hard, dan vliegt er een steen uit de doos en trek je een bak. De steen in de doos telt als worp, en de rest van die beurt gooi je met één steen. Staat standaard aan, uit te zetten op het beginscherm en bij Instellingen (`uit`). De drempel staat in `uitKans` in `boxer/fysica.js`. De knop en schudden doen dit nooit.
- Hooguit twee klepjes per worp is de standaard, ook voor opgeslagen spellen. De keuze staat alleen nog bij Instellingen.
- Naam wijzigen gaat bovenaan het spelersmenu, net als in de andere spellen.

## TOEPer 2.11.0, Mexxer 0.12.0, 30er 0.10.2, Krokodiller 0.7.2 (24 december 2026)
- TOEPer, Mexxer, 30er en Krokodiller: naam wijzigen gaat bovenaan het spelersmenu, door op de naam te tikken (gemeld door Julius). Eén gedeelde kop (`B.naamKop` in `kit.js`), het veld onderaan is weg.
- TOEPer: de stand staat duidelijk bij de namen op de tussenschermen: wie toept, wie past, armoede, laatste slag en vuile was. Wie past, ziet waar hij op uitkomt (idee van Julius).
- TOEPer: "De was klopte" is nu "De was is vuil" (idee van Julius).
- Mexxer: na dubbel 1 gooi je beide stenen opnieuw, in plaats van dat er een 1 blijft liggen (gemeld door Julius). Standaard bij 015, bij Instellingen om te zetten (`dubbel1`). Of de worp erna gratis is, volgt "Laten liggen".

## BOXer 0.2.0 (24 december 2026)
- Na je beurt drink je wat er bij jou nog open staat (som van de klepjes, maximum instelbaar), in plaats van het verschil met de laagste. Andere keuze: de hoogste van de ronde trekt een bak.
- Nieuwe regel "Klepjes per worp": zoveel als je wilt, of hooguit twee. Te kiezen op het beginscherm en bij Instellingen.
- De doos is van rustiger notenhout, met veel minder nerf (`NOTEN` in `boxer/doos.js`).

## Startscherm 0.16.0, BOXer 0.1.0 (24 december 2026)
- Nieuw spel: BOXer, Shut the Box met een houten doos in 3D.
  - Veeg de stenen zelf de doos in: richting en kracht van je veeg bepalen de worp (`boxer/fysica.js`). Schudden of de knop kan ook.
  - Klap zelf de klepjes om die samen de worp zijn. De app telt mee en zegt niet hoe het moet.
  - De hoogste van de ronde drinkt het verschil met de laagste, of een bak. Doos dicht: de rest trekt een bak.
  - Met een of twee stenen als 7, 8 en 9 om zijn, instelbaar.
  - Een worp staat vast: ongedaan maken gaat niet verder terug dan de laatste worp.
- Startscherm: tegel voor BOXer, Kinger staat er breed onder.
- `B.sfx.tik(kracht, hoogte)` in `kit.js`: het geluid van één botsing.

## Mexxer 0.11.1, 30er 0.10.1 (20 december 2026)
- De boei op de 1 heeft een zachte schaduw eronder (`B.steenBoeiSvg` in `kit.js`), zodat hij loskomt van de crème steen. Dezelfde tekening als op de voorpagina, iets kleiner in zijn vlak (`B.STEEN`) om ruimte te maken voor de schaduw. De 3D-textuur is scherper, zonder schaduwverloop over de ring.

## Startscherm 0.15.1, TOEPer 2.10.1, Mexxer 0.11.0, 30er 0.10.0, Krokodiller 0.7.1 (20 december 2026)
- 30er en Mexxer: de kant met één oog is een boei (gemeld door Julius). Eén tekening (`B.buoySvg`) voor de 3D-steen (`dice3d.js`), de CSS-steen (`--oog1`) en het kleine steentje (`B.die2`). In de Mexico-skin blijft het een rood oog (`B.boeiOog`).
- Fix: snel achter elkaar tikken zoomde in op de iPhone, waarna de app half van het scherm stond (gemeld in TOEPer). Overal `touch-action: manipulation` in `boei.css`, en knijpen om te zoomen staat uit in `kit.js`.

## Startscherm 0.15.0, TOEPer 2.10.0, Mexxer 0.10.0, 30er 0.9.0, Krokodiller 0.7.0 (18 december 2026)
- Haperingen weg. Gemeten met een zes keer vertraagde processor: van 3 à 14 naar 24 à 54 beeldjes per seconde in rust, en een tik in TOEPer van ongeveer 900 naar 235 ms.
  - De videokaart tekent de golven (`B.sea.golven` in `kit.js`). Voorheen 25 keer per seconde ruim duizend plaatjes op een canvas, dat daarna in zijn geheel naar het glas werd gekopieerd.
  - Het glas rekent alleen nog als de golven een stap doen of als er iets beweegt, en alleen op het stuk van de glazen onderdelen.
  - `B.zet` past bij een tik alleen aan wat anders is, in plaats van het hele scherm opnieuw op te bouwen.
  - Krokodil: de staart beweegt op de videokaart, losse vormen zijn samengevoegd, en drijvend tekent hij om het andere beeldje. De dobbelstenen rekenen alleen als er iets beweegt.
  - Golven, glas, stenen en krokodil komen terug als de telefoon ze heeft opgeruimd terwijl de app weg was.
- Mexxer en 30er: schudden om te gooien (`B.schudAan`), met een schakelaar bij Instellingen. De iPhone vraagt één keer toestemming.
- 30er: met eigen stenen tik je aan wat er ligt, in plaats van de eindscore in te vullen. Ook bij het sparen.
- 30er: beginscherm met dezelfde opbouw als TOEPer en Mexxer: stenen in de boei, naam eronder.
- Krokodiller: tanden per beurt is één, zelf kiezen (zoveel als je wilt, op één na) of doorschuiven (minstens zoveel als de vorige, zonder maximum van 3). Doorgeven gaat met de gouden knop.
- TOEPer: bij 11 strafpunten knallen de boeitjes uit de knop. De kaarten liggen dieper in de boei.
- Meldingen zijn crème met een rode bies in plaats van donkerblauw glas.
- Maatvoering: één raster voor alle schermen (zie `boei.css`, maatvoering). 16 tot de rand en tussen onderdelen, 8 tussen kaarten en knoppen, 28 tussen blokken in een menu.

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
