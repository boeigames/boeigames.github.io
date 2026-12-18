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

   Soorten: kaart, knop, rond, goud, balk, blad. We tekenen alleen als de golven een stap doen, en elk beeldje zolang er
   iets beweegt of verandert (scrollen, indrukken, een nieuw scherm). Verder kost het glas niets.
   Hoe: één verborgen WebGL-canvas rekent de breking uit. Elk glazen element krijgt een eigen canvasje (class
   glasvlak) onderin, waarin we zijn stuk kopiëren, met de vulling en de rand van het element erover. Omdat het
   canvasje in het element zelf zit, beweegt het altijd precies mee: bij scrollen, naveren, slepen, het
   toetsenbord en de Safari-balk. De browser schuift het mee, ook als wij een beeldje later tekenen.
   Zonder WebGL krijgt <html> de class geen-webgl en geeft glas.css matglas.
   Let op: alleen de golven worden gebroken, niet andere inhoud. Zet dus geen glas op glas (regel 3).
   Vervagen: de opacity van het glazen element zelf telt mee, die van een ouder niet. Laat dus het element zelf vervagen. */
import { createZeeglas } from './zeeglas.js';

const BALK = 120; // zo ver buiten het venster kan iets nog te zien zijn, achter de balken van Safari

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

export function startGlas({ bron = document.getElementById('sea'), zee: golven = window.BOEI.sea, kaart = {}, buiten = '', actief = () => true } = {}) {
  const html = document.documentElement;
  const reken = document.createElement('canvas'); // niet in de pagina: alleen om te rekenen
  let zee;
  try {
    zee = createZeeglas(reken, golven);
  } catch (err) {
    html.classList.add('geen-webgl');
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

  // Het canvasje in een glazen element. Onderin het element (z-index -1, met isolation), dus boven zijn eigen
  // achtergrond en onder zijn tekst. data-lens: zie boei.css.
  const vlakken = new Map(); // element -> canvasje
  function vlakVan(el) {
    let c = vlakken.get(el);
    if (!c) {
      c = document.createElement('canvas');
      c.className = 'glasvlak';
      c.setAttribute('aria-hidden', 'true');
      c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;border-radius:inherit';
      vlakken.set(el, c);
    }
    if (c.parentNode !== el) {
      el.dataset.lens = getComputedStyle(el).position === 'static' ? 'los' : '';
      el.appendChild(c);
    }
    return c;
  }
  function opruimen(nu) {
    for (const [el, c] of vlakken) {
      if (!el.isConnected) { vlakken.delete(el); continue; }
      if (!nu.has(el)) { c.remove(); delete el.dataset.lens; vlakken.delete(el); }
    }
  }

  const maat = new WeakMap(); // element -> rustmaat en hoekstraal, opnieuw gelezen als maat of class verandert
  function lees() {
    const lenzen = [], alle = new Set();
    const z = bron.getBoundingClientRect(); // op de iPhone steken de golven buiten het scherm: lenzen in hun coördinaten
    for (const el of document.querySelectorAll(zoek)) {
      const optiek = SOORTEN[soortVan(el)];
      if (!optiek) continue;
      alle.add(el);
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.bottom < -BALK || r.top > innerHeight + BALK || r.right < 0 || r.left > innerWidth) continue;
      if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const cs = getComputedStyle(el);
      const mw = el.offsetWidth, mh = el.offsetHeight;
      let m = maat.get(el);
      if (!m || m.mw !== mw || m.mh !== mh || m.cls !== el.className) {
        const straal = parseFloat(cs.borderTopLeftRadius) || 0;
        m = { mw, mh, cls: el.className, radius: Math.min(straal, mw / 2, mh / 2) };
        maat.set(el, m);
      }
      // Rustmaat rond het midden: indrukken (scale) doet de browser zelf met het canvasje erbij.
      const x = r.left - z.left + r.width / 2 - mw / 2, y = r.top - z.top + r.height / 2 - mh / 2;
      lenzen.push({ ...optiek, el, x, y, mw, mh, radius: m.radius,
        vul: cs.backgroundColor, rand: cs.getPropertyValue('--rand').trim() });
    }
    return { lenzen, alle };
  }

  // Het stuk van één lens uit het rekencanvas in zijn canvasje, met vulling en rand van het element erover.
  function kopieer(l, k) {
    const c = vlakVan(l.el), g = c.getContext('2d');
    const bw = Math.round(l.mw * k), bh = Math.round(l.mh * k);
    if (c.width !== bw || c.height !== bh) { c.width = bw; c.height = bh; }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'copy';
    g.drawImage(reken, l.ax, l.ay, bw, bh, 0, 0, bw, bh);
    g.globalCompositeOperation = 'source-over';
    g.setTransform(k, 0, 0, k, 0, 0);
    g.beginPath(); g.roundRect(0, 0, l.mw, l.mh, l.radius);
    g.fillStyle = l.vul; g.fill();
    if (l.rand) {
      g.beginPath(); g.roundRect(0.25, 0.25, l.mw - 0.5, l.mh - 0.5, Math.max(0, l.radius - 0.25));
      g.lineWidth = 0.5; g.strokeStyle = l.rand; g.stroke();
    }
  }

  // Beweegt er iets, dan kijken we een tijdje elk beeldje of er een lens verschoven is.
  let wakker = 0, vuil = true;
  const wek = () => { wakker = performance.now() + 600; };
  for (const e of ['scroll', 'pointerdown', 'pointermove', 'pointerup', 'transitionrun', 'animationstart', 'input', 'resize'])
    addEventListener(e, wek, { capture: true, passive: true });
  new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes, ...m.removedNodes].some(n => n.className !== 'glasvlak') || m.type === 'attributes')) vuil = true; })
    .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'data-glas', 'disabled'] });

  let aan = true, zichtbaar = true, sleutel = '', zeeT = -1;
  (function teken(t) {
    requestAnimationFrame(teken);
    const nu = aan && actief();
    if (nu !== zichtbaar) {
      zichtbaar = nu; sleutel = '';
      for (const c of vlakken.values()) c.style.display = nu ? '' : 'none';
    }
    if (!nu || (golven.t === zeeT && !vuil && t > wakker)) return;
    const { lenzen, alle } = lees();
    opruimen(alle);
    const k = lenzen.map(l => `${l.x.toFixed(1)},${l.y.toFixed(1)},${l.mw},${l.mh},${l.vul},${l.rand}`).join('|');
    if (k === sleutel && golven.t === zeeT && !vuil) return;
    sleutel = k; zeeT = golven.t; vuil = false;
    zee.render(lenzen);
    for (const l of lenzen) kopieer(l, golven.dpr);
  })(performance.now());

  return {
    aan(ja) { aan = ja; html.classList.toggle('zonder-glas', !ja); },
  };
}
