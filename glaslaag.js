/* BOEI Glaslaag: glazen elementen krijgen echte lichtbreking op de golven.
   Regels: ontwerp/GLASREGELS.md. Uiterlijk (rand, schaduw, tint, veer): het glasdeel van boei.css.
   De spellen starten dit via kit.js (B.glas); de ontwerppagina's roepen het zelf aan.

     import { startGlas } from './glaslaag.js';
     const glas = startGlas({
       kaart: { '.p': 'kaart' },              // bestaande klassen als glas, naast elementen met data-glas="soort"
       buiten: '.sheet',                      // binnen deze elementen geen glas uit de kaart (geen glas op glas)
       actief: () => true,                    // false: niets tekenen (bijvoorbeeld in een ander thema)
     });                                      // na B.sea.start(); geeft null zonder WebGL
     glas && glas.aan(false);                 // tijdelijk uit (bijvoorbeeld om te vergelijken)

   Soorten: kaart, knop, rond, goud, balk, blad. Elk beeldje lezen we waar de elementen staan (ook tijdens
   indrukken en scrollen), en minstens 30 keer per seconde nemen we de golven opnieuw over.
   Zonder WebGL krijgt <html> de class geen-webgl en geeft glas.css matglas.
   Let op: alleen de golven worden gebroken, niet andere inhoud. Zet dus geen glas op glas (regel 3).
   Vervagen: de opacity van het glazen element zelf telt mee, die van een ouder niet. Laat dus het element zelf vervagen. */
import { createZeeglas } from './zeeglas.js';

// Subtiel: breking in een smalle rand, het midden rustig, nauwelijks kleurschifting. Groter glas breekt meer.
const LICHT = { curvature: 4, chroma: 0.03, specularWidth: 1, lightAngle: -135 };
export const SOORTEN = {
  kaart: { ...LICHT, refraction: 12, bezel: 0.3, specular: 0.4 },
  knop:  { ...LICHT, refraction: 7, bezel: 0.55, specular: 0.45 },
  rond:  { ...LICHT, refraction: 7, bezel: 0.6, specular: 0.45 },
  goud:  { ...LICHT, refraction: 14, bezel: 0.5, specular: 0.5, tint: [0.86, 0.68, 0.34, 0.9] },
  balk:  { ...LICHT, refraction: 10, bezel: 0.35, specular: 0.4 },
  blad:  { ...LICHT, refraction: 18, bezel: 0.16, specular: 0.45 },
};

export function startGlas({ bron = document.getElementById('sea'), kaart = {}, buiten = '', actief = () => true } = {}) {
  const html = document.documentElement;
  let canvas = document.querySelector('canvas.glaslaag');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.className = 'glaslaag';
    // Plek en maat staan hier zelf, niet alleen in boei.css: met een oude stylesheet uit de cache zou het canvas
    // anders in de pagina komen te staan en bij elk beeldje groeien.
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none';
    canvas.setAttribute('aria-hidden', 'true');
    bron.after(canvas);
  }
  let zee;
  try {
    zee = createZeeglas(canvas, bron);
  } catch (err) {
    html.classList.add('geen-webgl');
    canvas.remove();
    console.warn('Geen WebGL, matglas:', err);
    return null;
  }

  // Safari op de iPhone toont :active (het indrukken) alleen als er een touchstart-luisteraar is.
  document.addEventListener('touchstart', () => {}, { passive: true });

  const regels = Object.entries(kaart);
  const zoek = ['[data-glas]', ...regels.map(([s]) => s)].join(',');
  const soortVan = el => {
    if (el.dataset.glas) return el.dataset.glas;
    if (buiten && el.closest(buiten)) return null;
    const r = regels.find(([s]) => el.matches(s));
    return r && r[1];
  };

  // Het dichtstbijzijnde scrollvak van een element (eenmalig opgezocht): daarbuiten tekenen we de lens niet.
  const vakken = new WeakMap();
  const vakVan = el => {
    if (vakken.has(el)) return vakken.get(el);
    let v = null;
    for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
      const o = getComputedStyle(n).overflowY;
      if (o === 'auto' || o === 'scroll' || o === 'hidden') { v = n; break; }
    }
    vakken.set(el, v);
    return v;
  };

  // Scrollen: de browser schuift de pagina zelf, wij tekenen de lenzen een paar beeldjes later. Dan loopt de breking achter.
  // Een element dat door scrollen beweegt, wordt dus even matglas (class glas-snel); in rust komt de breking terug.
  const SNEL = 0.1, TERUG = 220; // drempel in px per ms (bijna stil); terugkomen in ms
  let gescrold = -1e9;
  document.addEventListener('scroll', () => { gescrold = performance.now(); }, { capture: true, passive: true });
  const spoor = new WeakMap(); // element -> vorige plek, en tot wanneer het te snel ging

  const maat = new WeakMap(); // element -> rustmaat en hoekstraal, opnieuw gelezen als maat of class verandert
  function lees(t) {
    const lenzen = [];
    for (const el of document.querySelectorAll(zoek)) {
      const optiek = SOORTEN[soortVan(el)];
      if (!optiek) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
      if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      let s = spoor.get(el);
      if (!s) spoor.set(el, s = { x: r.left, y: r.top, t, tot: -1e9, mat: false });
      const dt = t - s.t;
      if (dt > 0 && t - gescrold < 100 && Math.hypot(r.left - s.x, r.top - s.y) / dt > SNEL) s.tot = t;
      s.x = r.left; s.y = r.top; s.t = t;
      const terug = Math.min(1, (t - s.tot) / TERUG);
      if ((terug < 1) !== s.mat) { s.mat = terug < 1; el.classList.toggle('glas-snel', s.mat); }
      const alpha = +getComputedStyle(el).opacity * terug;
      if (!alpha) continue;
      const mw = el.offsetWidth, mh = el.offsetHeight;
      let m = maat.get(el);
      if (!m || m.mw !== mw || m.mh !== mh || m.cls !== el.className) {
        const straal = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
        m = { mw, mh, cls: el.className, radius: Math.min(straal, mw / 2, mh / 2) };
        maat.set(el, m);
      }
      const vak = vakVan(el);
      let clip = null;
      if (vak) {
        const v = vak.getBoundingClientRect();
        if (r.bottom <= v.top || r.top >= v.bottom) continue;
        if (r.top < v.top || r.bottom > v.bottom) clip = { x: v.left, y: v.top, width: v.width, height: v.height };
      }
      lenzen.push({ ...optiek, x: r.left, y: r.top, width: r.width, height: r.height, mw, mh, radius: m.radius, alpha, clip });
    }
    return lenzen;
  }

  let aan = true, zichtbaar = true, sleutel = '', laatst = 0;
  (function teken(t) {
    requestAnimationFrame(teken);
    const nu = aan && actief();
    if (nu !== zichtbaar) { zichtbaar = nu; canvas.style.display = nu ? '' : 'none'; sleutel = ''; }
    if (!nu) return;
    const lenzen = lees(t);
    const k = lenzen.map(l => `${l.x.toFixed(1)},${l.y.toFixed(1)},${l.width.toFixed(1)},${l.height.toFixed(1)},${l.alpha.toFixed(2)}`).join('|');
    if (k === sleutel && t - laatst < 33) return; // golven: minstens 30 keer per seconde bijwerken
    sleutel = k; laatst = t;
    zee.render(lenzen);
  })(performance.now());

  return {
    aan(ja) { aan = ja; html.classList.toggle('zonder-glas', !ja); },
  };
}
