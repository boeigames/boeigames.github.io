# three.js, versie 0.170.0 (r170)

`three.module.min.js` is de gewone three.js, maar alleen met de delen die onze bestanden gebruiken: 135 in plaats van 171 kB over de lijn.
De namen zijn dezelfde. `addons/` komt ongewijzigd uit three 0.170.0, op de import van three zelf na (een pad, zodat het ook in een worker werkt).

Gebruik je ergens een nieuw onderdeel (`THREE.IetsNieuws`)? Maak het bestand dan opnieuw. In een lege map buiten de repo:

    npm init -y
    npm install three@0.170.0 esbuild@0.24.0
    node <repo>/tools/three.mjs

Het script zoekt zelf in de repo welke namen er nodig zijn. Zelfde versies en zelfde namen geven precies hetzelfde bestand.
