# Glasregels voor BOEI

Hoe BOEI Liquid Glass gebruikt: de principes van Apple (iOS 26 en 27), met ons eigen karakter erin.
Opgesteld op 16 december 2026 uit Apple's Human Interface Guidelines, de WWDC25- en WWDC26-sessies en apps die het goed doen (Tide Guide, Things, Moonlitt, grug, Streaks, Linear).
De werkplaats is `ontwerp/proef.html` met `ontwerp/zeeglas.js`.

## De kern

Het glas is een dunne, stille laag om te bedienen. Het karakter zit eronder: de golven, de boei, het wordmark, goud en rood.
Apple zegt het zelf: "the content layer is the best opportunity to express your brand identity."

## Regels

1. **Glas alleen voor bediening.** Knoppen, de bovenbalk, de onderbalk en zwevende knoppen. Inhoud (spelerskaarten, scores, lijsten) is geen glas maar een rustig vlak.
2. **Spaarzaam.** Hooguit een paar glazen elementen per scherm.
3. **Nooit glas op glas.** Zit er iets op glas, dan krijgt het een dunne lichte vulling, geen tweede laag glas.
4. **Kleur in het glas, niet als vulling.** Een gekleurde knop is getint glas: de golven blijven er zacht doorheen zichtbaar. Geen verlopen, geen dichte vlakken.
5. **Eén opvallende knop per scherm.** Goud is de hoofdactie (zoals "Laatste slag is binnen"). Rood staat voor iets dat gebeurt in het spel (TOEP, drinken, bijna af). Alle andere knoppen zijn neutraal glas.
6. **Tekst op glas is eentonig.** Wit of cream, op de gouden knop navy. Geen gouden tekst op glas.
7. **Vormen kloppen met elkaar.** Knoppen zijn capsules (straal = halve hoogte). Een vorm binnen een vorm krijgt de straal van de buitenste min de tussenruimte.
8. **Klein glas is dun en helder.** Bij een kleine knop zie je vooral de rand. Hoe groter het vlak, hoe meer breking en schaduw.
9. **Breking alleen in de rand.** Het midden blijft rustig, met nauwelijks kleurschifting en één dunne lichtrand.
10. **Beweging hoort bij aanraken.** Bij indrukken zwelt het glas iets op en veert terug (veercurve, geen gewone easing). Geen beweging om de beweging.
11. **Leesbaar in rust.** Er staat geen tekst half onder glas als je niets doet. Waar inhoud onder een balk schuift, vervaagt hij zacht in plaats van achter een dichte balk te verdwijnen.
12. **Logo hoort bij de inhoud.** De boei mag wegscrollen en zit niet vast in een glazen balk.
13. **Letters.** Bediening en tekst in het systeemlettertype (op de iPhone San Francisco, anders Inter), in gewone hoofd- en kleine letters zonder extra spatiëring. De serif (Cormorant) alleen voor het wordmark en grote titels.
14. **Toegankelijk.** Werkt met `prefers-reduced-motion` (golven en veren stil) en `prefers-contrast: more` (dichter glas, duidelijke rand). Safari kent `prefers-reduced-transparency` niet, dus het glas moet uit zichzelf leesbaar zijn. Sinds iOS 27 kunnen mensen het glas van helder tot volledig getint zetten. Ons glas moet in dat hele bereik werken.

## Maten (Apple)

- Raakvlak minimaal 44 bij 44 punten.
- Tekst: standaard 17, minimaal 11. Geen dunne gewichten. Kopjes 17 halfvet, titels 22 tot 34.
- Contrast: 4,5 op 1 voor gewone tekst, 3 op 1 voor groot of vet.
- Helder glas over drukke beelden: een donkere laag van 35%.
- Apple publiceert geen getallen voor vervaging, breking, glans of schaduw. Die stemmen we zelf af in de proef.

## Techniek (web, iPhone)

- Echte breking alleen via WebGL (`zeeglas.js`): die tekent de golven zelf nog een keer, zodat er nooit een plaatje van het scherm gekopieerd wordt. Safari tekent `backdrop-filter: url(#svg)` niet en geeft geen fout, dus die route valt af.
- Waar glas over gewone pagina-inhoud ligt: `backdrop-filter: blur() saturate()`. Dat werkt overal en is snel.
- Een onderblad of dialoog ligt over de inhoud en is dus matglas (`.gblad` zonder `data-glas`), met `.gdim` erachter.
- Glas laten vervagen mag via een ouder (masker op het scrollvak): het canvas van de breking zit in het element zelf. Glas met `backdrop-filter` ziet dan de golven niet.
- De balken van Safari worden effen zodra een `fixed` of `sticky` laag over de breedte tegen de rand ligt. Achter de balken staat alleen echte pagina-inhoud. Daarom steekt de pagina op de iPhone 200px buiten het scherm en scrolt alleen de inhoud (podium in `kit.js`).
- Reken op 60 beelden per seconde, en op 30 in de energiebesparingsmodus.
- `theme-color` doet in iOS 26 Safari niets meer: de kleur van de werkbalk komt van de achtergrond van `html` en `body`.
- Trillen kan op de iPhone niet via de browser. Nooit op trillen leunen.
- Veercurves in CSS met `linear()`:
  - kort: `linear(0, .085, .26, .45, .618, .75, .847, .914, .956, .982, .996, 1.003, 1.006, 1.006, 1.005, 1.004, 1.003, 1.002, 1.001, 1.001, 1)` in 600 ms
  - speels: `linear(0, .122, .366, .613, .808, .938, 1.01, 1.041, 1.046, 1.038, 1.027, 1.016, 1.007, 1.002, .999, .998, .998, .998, .999, .999, 1)` in 900 ms

## Bronnen

- HIG Materials: https://developer.apple.com/design/human-interface-guidelines/materials
- HIG Color: https://developer.apple.com/design/human-interface-guidelines/color
- Adopting Liquid Glass: https://developer.apple.com/documentation/TechnologyOverviews/adopting-liquid-glass
- WWDC25 Meet Liquid Glass: https://developer.apple.com/videos/play/wwdc2025/219/
- WWDC25 Get to know the new design system: https://developer.apple.com/videos/play/wwdc2025/356/
- WWDC26 Communicate your brand identity on iOS: https://developer.apple.com/videos/play/wwdc2026/251/
- Tide Guide en andere apps: https://developer.apple.com/videos/play/meet-with-apple/257
- Linear over hun eigen glas: https://linear.app/blog/linear-liquid-glass
- Breking op het web: https://kube.io/blog/liquid-glass-css-svg/
- Safari-fout met SVG in backdrop-filter: https://bugs.webkit.org/show_bug.cgi?id=245510
