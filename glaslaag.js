/* BOEI Glaslaag: glazen elementen krijgen echte lichtbreking op de golven.
   Regels: ontwerp/GLASREGELS.md. Uiterlijk (rand, schaduw, tint, veer): het glasdeel van boei.css.
   De spellen starten dit via kit.js (B.glas); de ontwerppagina's roepen het zelf aan.

     import { startGlas } from './glaslaag.js';
     const glas = startGlas({
       kaart: { '.p': 'kaart' },              // bestaande klassen als glas, naast elementen met data-glas="soort"
       buiten: '.sheet',                      // binnen deze elementen geen glas uit de kaart (geen glas op glas)
       actief: () => true,                    // false: niets tekenen (bijvoorbeeld in een ander thema)
     });                                      // na B.sea.start()
     glas.aan(false);                         // tijdelijk uit, dan kost het ook niets

   Soorten: kaart, knop, rond, goud, balk, blad.
   Hoe: hier meten we waar het glas zit, het tekenen gebeurt in een worker (zeeglas.js), zodat de hoofddraad vrij blijft.
   Bij een stap van de golven sturen we alleen de tijd door, bij scrollen alleen de plekken. Opnieuw meten doen we pas als
   er iets verandert. Gebeurt er niets, dan slaapt alles. Kan de worker niet (Safari voor iOS 17), dan tekenen we hier.
   Elk glazen element krijgt een eigen canvasje (class glasvlak) onderin, met zijn stuk van de gebroken golven en de
   vulling en de rand van het element erover. Omdat het canvasje in het element zelf zit, beweegt het altijd precies
   mee: bij scrollen, naveren, slepen, het toetsenbord en de Safari-balk. De browser schuift het mee, ook als wij een
   beeldje later tekenen.
   Zonder WebGL krijgt <html> de class geen-webgl en geeft glas.css matglas.
   Let op: alleen de golven worden gebroken, niet andere inhoud. Zet dus geen glas op glas (regel 3).
   Vervagen: de opacity van het glazen element zelf telt mee, die van een ouder niet. Laat dus het element zelf vervagen. */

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

export function startGlas({ bron = document.getElementById('sea'), zee = window.BOEI.sea, kaart = {}, buiten = '', actief = () => true } = {}) {
  const html = document.documentElement;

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

  // Wie tekent: de worker, of anders dezelfde tekenaar hier. teken(bericht, canvassen): zie maakTekenaar in zeeglas.js.
  let werker = null, teken = null;
  function klaar(f) { teken = f; vuil(); }
  function hier() {
    werker = null;
    import('./zeeglas.js').then(m => klaar(m.maakTekenaar(zee.golven))).catch(err => {
      html.classList.add('geen-webgl');
      console.warn('Geen WebGL, matglas:', err);
    });
  }
  if (zee.golven.bron && HTMLCanvasElement.prototype.transferControlToOffscreen) {
    werker = new Worker(new URL('./zeeglas.js', import.meta.url), { type: 'module' });
    werker.onmessage = ({ data }) => { if (data === 'klaar') klaar((b, over) => werker.postMessage(b, over)); else hier(); };
    werker.onerror = () => { if (!teken) hier(); };
    werker.postMessage({ bron: zee.golven.bron });
  } else hier();

  // Het canvasje in een glazen element. Onderin het element (z-index -1, met isolation), dus boven zijn eigen
  // achtergrond en onder zijn tekst. data-lens: zie boei.css.
  const lenzen = new Map(); // element -> { id, c (canvasje), cs (stijl), en wat we maten }
  let teller = 0;
  function vlakVoor() {
    const c = document.createElement('canvas');
    c.className = 'glasvlak';
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;border-radius:inherit';
    return { id: ++teller, c, doek: werker ? c.transferControlToOffscreen() : c }; // doek: nog te versturen
  }
  function plekVan(l, el, z) { // rustmaat rond het midden: indrukken (scale) doet de browser zelf met het canvasje erbij
    const r = el.getBoundingClientRect();
    l.x = r.left - z.left + r.width / 2 - l.mw / 2; l.y = r.top - z.top + r.height / 2 - l.mh / 2;
    return r.width >= 1;
  }
  function kleurVan(l) { l.vul = l.cs.backgroundColor; l.rand = l.cs.getPropertyValue('--rand').trim(); }

  // Alles meten: welke elementen zijn glas, en hoe zien ze eruit. Eerst alles lezen, dan pas de pagina aanpassen.
  function meet() {
    const z = bron.getBoundingClientRect(); // op de iPhone steken de golven buiten het scherm: lenzen in hun coördinaten
    const nu = new Map(), vrij = [];
    for (const el of document.querySelectorAll(zoek)) {
      const soort = soortVan(el);
      if (!SOORTEN[soort]) continue;
      const l = lenzen.get(el) || { cs: getComputedStyle(el) };
      l.soort = soort; l.mw = el.offsetWidth; l.mh = el.offsetHeight;
      l.zicht = plekVan(l, el, z) && (!el.checkVisibility || el.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
      if (!l.c && !l.zicht) continue; // nog nooit te zien geweest
      l.radius = Math.min(parseFloat(l.cs.borderTopLeftRadius) || 0, l.mw / 2, l.mh / 2);
      l.los = l.cs.position === 'static';
      kleurVan(l); nu.set(el, l);
    }
    for (const [el, l] of lenzen) if (!nu.has(el)) {
      lenzen.delete(el); vrij.push(l);
      if (el.isConnected) { l.c.remove(); delete el.dataset.lens; }
    }
    for (const [el, l] of nu) {
      if (!l.c) { // vervangt dit een oud element van dezelfde maat, dan verhuist het canvasje mee: zo knippert het glas niet
        const i = vrij.findIndex(o => o.soort === l.soort && o.mw === l.mw && o.mh === l.mh);
        const { id, c, doek } = i < 0 ? vlakVoor() : vrij.splice(i, 1)[0];
        Object.assign(l, { id, c, doek }); lenzen.set(el, l);
      }
      if (l.c.parentNode !== el) { el.dataset.lens = l.los ? 'los' : ''; el.appendChild(l.c); }
    }
    stuur(vrij.map(l => l.id));
  }

  // Naar de tekenaar gaat alleen wat nodig is: de tijd, de plekken, of de hele beschrijving.
  let zeeT = 0; // de golfstap die we het laatst tekenden
  const zeeNu = () => [zeeT = zee.t, zee.W, zee.H, zee.dpr];
  function stuur(weg) {
    const over = [], lijst = [];
    for (const l of lenzen.values()) {
      lijst.push({ ...SOORTEN[l.soort], id: l.id, doek: l.doek, x: l.x, y: l.y, mw: l.mw, mh: l.mh, radius: l.radius, vul: l.vul, rand: l.rand, zicht: l.zicht });
      if (l.doek) { over.push(l.doek); l.doek = null; }
    }
    teken({ zee: zeeNu(), weg, lenzen: lijst }, over);
  }

  // Er beweegt iets: kijk of er een lens verschoven is, of van kleur verandert.
  function volg(kleur) {
    const z = bron.getBoundingClientRect(), plek = new Float32Array(lenzen.size * 2);
    let i = 0, schuift = false, verft = false;
    for (const [el, l] of lenzen) {
      const { x, y, vul, rand } = l;
      plekVan(l, el, z);
      if (Math.abs(l.x - x) + Math.abs(l.y - y) > .05) schuift = true; else { l.x = x; l.y = y; }
      plek[i++] = l.x; plek[i++] = l.y;
      if (kleur) { kleurVan(l); verft = verft || l.vul !== vul || l.rand !== rand; }
    }
    if (verft) stuur([]); else if (schuift || zee.t !== zeeT) teken({ zee: zeeNu(), plek });
  }

  // Slapen tot er iets gebeurt. opnieuw: alles meten. wakker: zo lang kijken we elk beeldje of er iets schuift, tot
  // verf ook naar de kleuren.
  let aan = true, zichtbaar = true, opnieuw = true, wakker = 0, verf = 0, gepland = false, gemeten = 0;
  function plan() { if (!gepland && teken && aan) { gepland = true; requestAnimationFrame(beeldje); } }
  function beeldje(t) {
    gepland = false;
    if (!toon()) return;
    if (opnieuw) { opnieuw = false; gemeten = t; meet(); } else volg(t < verf);
    if (t < wakker) plan();
  }
  function toon() {
    const nu = aan && actief();
    if (nu !== zichtbaar) {
      zichtbaar = nu; opnieuw = true;
      for (const l of lenzen.values()) l.c.style.display = nu ? '' : 'none';
    }
    return nu;
  }
  function vuil() { opnieuw = true; plan(); }
  zee.opStap(t => {
    if (!teken || !toon()) return;
    if (opnieuw || t - gemeten > 1000) vuil(); // elke seconde toch: verschoof er iets zonder dat we het merkten?
    else if (!gepland) teken({ zee: zeeNu() });
  });
  for (const [ms, kleur, soorten] of [[100, false, ['scroll']], [600, false, ['pointermove']],
    [600, true, ['pointerdown', 'pointerup', 'input', 'transitionend', 'animationend']], [1000, true, ['transitionrun', 'animationstart', 'resize']]])
    for (const e of soorten) addEventListener(e, () => {
      wakker = Math.max(wakker, performance.now() + ms);
      if (kleur) verf = wakker;
      plan();
    }, { capture: true, passive: true });
  const anders = m => m.type === 'childList' ? [...m.addedNodes, ...m.removedNodes].some(n => n.className !== 'glasvlak')
    : m.target.className !== 'glasvlak' && (m.type !== 'attributes' || m.oldValue !== m.target.getAttribute(m.attributeName));
  const kijker = new MutationObserver(ms => { if (ms.some(anders)) vuil(); });
  const kijk = () => kijker.observe(html, { childList: true, characterData: true, subtree: true, attributes: true, attributeOldValue: true,
    attributeFilter: ['class', 'style', 'data-glas', 'data-skin', 'disabled'] });
  kijk();

  return {
    aan(ja) { // uit kost het niets meer
      if (ja === aan) return;
      aan = ja; html.classList.toggle('zonder-glas', !ja); toon();
      if (ja) { kijk(); vuil(); } else kijker.disconnect();
    },
  };
}
