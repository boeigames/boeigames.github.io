# BOEI Games

Drankspellen van BOEI als web app: TOEPer, Mexxer, 30er, Krokodiller, BOXer (Shut the Box) en Kiezer (vinger erop, de boei kiest).

Open de app op je telefoon en kies **Zet op beginscherm**. Dan krijgt hij een eigen icoon, opent hij zonder browserbalk en werkt hij ook offline.

## Opbouw

- `index.html`: startscherm
- `boei.css`, `kit.js`, `dice3d.js`: gedeelde stijl en onderdelen
- `toeper/`, `mexxer/`, `30er/`, `krokodiller/`, `boxer/`, `kiezer/`: de spellen, elk in een eigen map
- `vendor/three/`: three.js voor de 3D-stenen, de krokodil en de doos
- `fonts/`: lettertypes, lokaal zodat alles offline werkt
- `manifest.webmanifest`, `sw.js`, `pwa.js`: installeren en offline

Er is geen bouwstap. Na een wijziging: `python3 tools/gen_sw.py`, dan committen en pushen. GitHub Pages zet het binnen een minuut live.
