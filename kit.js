/* BOEI Games: gedeelde code voor de spellen (window.BOEI). Hoort bij boei.css. */
(() => {
const B = window.BOEI = {};
B.prefs = { sound: true, buzz: true };
// Knijpen zoomt niet in: op de iPhone schuift de app dan half van het scherm. Dubbeltikken staat al uit in boei.css (touch-action).
for (const e of ['gesturestart', 'gesturechange']) document.addEventListener(e, ev => ev.preventDefault(), { passive: false });
B.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
B.andList = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' en ' + a[a.length - 1];
// Op de munt: de eerste letter, bij Speler 2 een 2. Beginnen er meer spelers met dezelfde letter, dan komt er een letter bij waarin
// ze verschillen, zodat kleur nooit het enige verschil is. B.spelers zet elk spel bij het tekenen.
B.spelers = [];
B.ini = n => {
  const kort = x => (/^Speler (\d+)$/.exec(String(x).trim()) || [])[1] || (String(x).trim()[0] || '?').toUpperCase(), i = kort(n);
  const zelfde = B.spelers.map(p => p.name).filter(x => kort(x) === i); if (zelfde.length < 2 || !zelfde.includes(n)) return i;
  const bezet = new Set();
  for (const x of zelfde) {
    const twee = [...String(x).trim().slice(1)].filter(l => /\p{L}|\d/u.test(l)).map(l => i + l.toLowerCase()).find(t => !bezet.has(t)) || i; bezet.add(twee);
    if (x === n) return twee;
  }
};
B.av = p => { const i = B.ini(p.name); return `<span class="av">${/^\D./.test(i) ? `<i>${B.esc(i)}</i>` : B.esc(i)}</span>`; };
const chunk = name => Math.max(1, ...String(name).split(/[\s-]+/).map(w => w.length));
B.fs = (name, base, fit) => Math.round(base * Math.min(1, (fit || 9.5) / chunk(name)));
/* Spelerskleuren, voor alle spellen: emaille in kobalt, oranje, zeegroen, aubergine, framboos, hemelsblauw, blad,
   mahonie, amethist en flessengroen. Geen goud (wie aan de beurt is) en geen rood (drinken). Donker genoeg voor een
   crème letter en voor lijnen op papier; op donker tilt --c2 in boei.css ze op. De lichtheid verschilt, zodat ze ook
   zonder kleurenzicht uit elkaar te houden zijn. */
B.COLORS = ['#1e4fc6', '#d95a10', '#0a7d6c', '#5d2389', '#c9246f', '#2b93c4', '#4b9423', '#7c4416', '#9a52c4', '#0b4a38'];
// Opgeslagen spellen van vóór deze kleuren: vervangt de oude in de opgeslagen tekst, ook in de stappen terug.
const OUD = ['#c8a25a', '#c0504d', '#3f9a8f', '#5a8fd6', '#b07cc6', '#d98c3a', '#6aa84f', '#d46a9a', '#8d99a6', '#e0b84a',
  '', '#c8524a', '#3f9a94', '#5b8fd0', '#e08a5f', '#8fa04e', '#9a85cf', '#d67aa5']; // tweede regel: TOEPer
B.kleuren = txt => txt && txt.replace(/#[0-9a-f]{6}/g, c => OUD.includes(c) ? B.COLORS[OUD.indexOf(c) % 10] : c);
// De kop op een uitslag (.bak): zo groot dat je hem aan de overkant van de tafel leest.
B.rnd = (a, b) => a + Math.random() * (b - a);
// Wat er gedronken wordt, overal in dezelfde woorden: "een bak", "2 bakken", "een spies", "een slok", "3 slokken".
// Een spies is een fles met een rietje erin. Buiten het BOEI-thema heet hij een rietadt.
const DRANK = { bak: ['een bak', 'bakken'], slok: ['een slok', 'slokken'], spies: ['een spies', 'spiesen'], rietadt: ['een rietadt', 'rietadtjes'] };
B.drank = (soort, n) => { const [een, meer] = DRANK[soort === 'spies' && document.documentElement.dataset.skin === 'neutral' ? 'rietadt' : soort]; return n === 1 ? een : `${n} ${meer}`; };
// Met het werkwoord: "drinkt een bak", "doet een spies". mv: meer mensen.
B.drinkt = (soort, n, mv) => `${soort === 'spies' ? (mv ? 'doen' : 'doet') : mv ? 'drinken' : 'drinkt'} ${B.drank(soort, n)}`;
const vast = n => B.esc(String(n).replace(/Speler (?=\d)/g, 'Speler\u00a0')); // Speler 2 blijft op één regel

/* ---------- de boei ---------- */
function buoySvg(skin) {
  if ((skin || document.documentElement.dataset.skin) === 'neutral') return '<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="86" fill="none" stroke="#f3f3f1" stroke-width="9"/><circle cx="100" cy="100" r="66" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="1.5"/></svg>';
  const R = 94, r = 54, G = '#fcc023';
  const P = (rad, deg) => { const a = deg * Math.PI / 180; return (100 + rad * Math.cos(a)).toFixed(2) + ' ' + (100 + rad * Math.sin(a)).toFixed(2); };
  const red = [45, 135, 225, 315].map(m => `<path d="M${P(R, m - 22.5)} A${R} ${R} 0 0 1 ${P(R, m + 22.5)} L${P(r, m + 22.5)} A${r} ${r} 0 0 0 ${P(r, m - 22.5)}Z" fill="#8c2227"/>`).join('');
  const div = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map(d => `<path d="M${P(r, d)} L${P(R, d)}" stroke="${G}" stroke-width="2.2"/>`).join('');
  return `<svg viewBox="0 0 200 200" aria-hidden="true"><g><circle cx="100" cy="100" r="${(R + r) / 2}" fill="none" stroke="#f3f2f3" stroke-width="${R - r}"/>${red}${div}<circle cx="100" cy="100" r="${R}" fill="none" stroke="${G}" stroke-width="2.4"/><circle cx="100" cy="100" r="${r}" fill="none" stroke="${G}" stroke-width="2.4"/></g></svg>`;
}
B.buoySvg = buoySvg;
// Een boei deint even en komt tot rust (uitdeinen in boei.css). Ligt hij stil, dan zet een aanraking of een beurtwissel hem weer aan.
B.dein = () => { B.sea.wek(); document.querySelectorAll('.buoy svg,.embleem svg').forEach(e => e.getAnimations().forEach(a => { if (a.playState === 'finished') a.play(); })); };
document.addEventListener('pointerdown', B.dein, { passive: true });
/* De kant met één oog is een boei (idee van Julius), behalve in de Mexico-skin: daar blijft het een rood oog.
   oog1 is de binnenkant van de boei (200 bij 200), om in een andere svg te zetten. De CSS-steen krijgt hem als --oog1. */
B.boeiOog = () => document.documentElement.dataset.skin !== 'mexico';
// Op de steen: dezelfde boei, iets kleiner in zijn vlak (STEEN) zodat er ruimte is voor een zachte schaduw eronder.
// Die geeft net genoeg contrast met de crème steen. Wie hem tekent, maakt hem 1/STEEN groter.
const STEEN = 0.8;
B.STEEN = STEEN;
B.steenBoeiSvg = () => `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><filter id="steenschaduw" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter></defs><g transform="translate(100 100) scale(${STEEN}) translate(-100 -100)"><circle cx="100" cy="106" r="74" fill="none" stroke="#14233f" stroke-opacity=".4" stroke-width="42" filter="url(#steenschaduw)"/>${buoySvg('boei').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></svg>`;
const oog1 = B.steenBoeiSvg().replace(/^<svg[^>]*>|<\/svg>$/g, '');
document.documentElement.style.setProperty('--oog1', `url("data:image/svg+xml,${encodeURIComponent(B.steenBoeiSvg().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))}")`);

/* ---------- iconen en bouwstenen ---------- */
const I = B.ICON = {
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>',
  undo: '<svg viewBox="0 0 24 24"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
  stats: '<svg viewBox="0 0 24 24"><path d="M4 5v14h16"/><path d="m8 15 4-5 3 3 5-7"/></svg>',
  set: '<svg viewBox="0 0 24 24"><path d="M4 7h9M19 7h1M4 17h2M12 17h8"/><circle cx="16" cy="7" r="2.6"/><circle cx="9" cy="17" r="2.6"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  deel: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 7.5 12 3.5l4 4M6 11H5v9h14v-9h-1"/></svg>',
  flag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',
  stop: '<svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
  door: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  pen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19z"/><path d="m13.5 7 3.5 3.5"/></svg>',
  spelers: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.6"/><path d="M2.5 20c.4-3.8 3-6 6.5-6s6.1 2.2 6.5 6"/><path d="M15.5 4.7a3.6 3.6 0 0 1 0 6.6M18 14.6c2 .8 3.2 2.7 3.5 5.4"/></svg>',
  vink: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  bak: '<svg viewBox="0 0 32 32" aria-hidden="true"><path class="bier" d="M8.2 10h14.6l-1.3 17H9.5z"/><path d="M7.5 6h16l-1.8 21.5h-12.4z"/><path d="M7.8 10h15.4"/></svg>',
  spies: '<svg viewBox="0 0 32 32" aria-hidden="true"><path class="bier" d="M9.8 17.5h9.4V26a1.8 1.8 0 0 1-1.8 1.8h-5.8A1.8 1.8 0 0 1 9.8 26z"/><path d="M12 9.5v3.2c0 1.6-3 2.6-3 5.3v8.4A2.6 2.6 0 0 0 11.6 29h5.8a2.6 2.6 0 0 0 2.6-2.6V18c0-2.7-3-3.7-3-5.3V9.5z"/><path d="M14.5 24V6.2l5.2-3.4"/></svg>',
  geen: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7.5 6h16l-1.8 21.5h-12.4z"/><path d="M4 28 27.5 4.5"/></svg>',
  slok: '<svg viewBox="0 0 32 32" aria-hidden="true"><path class="bier" d="M9 20.5h13l-.6 6.5H9.5z"/><path d="M7.5 6h16l-1.8 21.5h-12.4z"/><path d="M8.8 20.5h13.4"/></svg>',
  crown: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z"/></svg>'
};
/* Zet html neer in el. Is het nog hetzelfde scherm, dan passen we alleen aan wat anders is: de rest blijft gewoon staan,
   met zijn glas, scrollstand, cursor en lopende animaties. Dat scheelt veel rekenwerk per tik.
   Wat bij een tik opnieuw moet bewegen (OPNIEUW, of een schakelaar die verspringt) komt er wel vers in. Wat scripts er zelf
   bij zetten (canvassen, snippers) laten we staan. */
const OPNIEUW = '.punch,.hit,.moved,.pop,.ripple,.new', EIGEN = 'canvas,.bits,.flash';
const KEN = ['id', 'data-act', 'data-v', 'data-k', 'data-i', 'data-id', 'data-pid'], att = (e, a) => e.getAttribute(a) || '';
const klas = e => att(e, 'class').trim().split(/\s+/, 1)[0];
const soort = (o, n) => o.nodeName === n.nodeName && KEN.every(a => att(o, a) === att(n, a)) && (att(n, 'data-act') !== '' || klas(o) === klas(n));
const zelfde = (o, n) => o.nodeType === n.nodeType && (n.nodeType !== 1 || (soort(o, n) && !n.matches(OPNIEUW) && !(n.matches('.seg,.tog2') && o.getAttribute('style') !== n.getAttribute('style'))));
function pasAan(o, n) {
  if (n.nodeType !== 1) { if (o.data !== n.data) o.data = n.data; return; }
  if (n.nodeName === 'svg' && o.isEqualNode(n)) return; // iconen en boeien: veel knopen, zelden anders
  for (const a of [...o.attributes]) if (!n.hasAttribute(a.name) && a.name !== 'data-lens' && a.name !== 'data-klaar') o.removeAttribute(a.name);
  for (const a of n.attributes) if (o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value);
  kinderen(o, n);
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(n.nodeName) && o.value !== n.value) o.value = n.value;
}
function kinderen(o, n) {
  const volgende = c => { while (c && c.nodeType === 1 && c.matches(EIGEN)) c = c.nextSibling; return c; };
  let c = volgende(o.firstChild);
  const nieuw = [...n.childNodes];
  for (const [i, k] of nieuw.entries()) {
    if (!c) { o.appendChild(k); continue; }
    let na = volgende(c.nextSibling);
    if (k.nodeType === 1 && !zelfde(c, k)) { // er is er een tussen gekomen of tussenuit: de buren blijven dan staan, met hun focus
      if (nieuw[i + 1] && zelfde(c, nieuw[i + 1])) { c.before(k); continue; }
      if (na && zelfde(na, k)) { c.remove(); c = na; na = volgende(c.nextSibling); }
    }
    if (zelfde(c, k)) pasAan(c, k); else c.replaceWith(k);
    c = na;
  }
  while (c) { const na = volgende(c.nextSibling); c.remove(); c = na; }
}
// Per el de laatste html, tot iemand anders eraan zit (een script of een invoerveld; het glas telt niet mee).
// Is de nieuwe html precies gelijk, dan hoeft er niets: bij het openen van een menu staat het spel er al.
const laatste = new Map();
const vanGlas = r => r.attributeName === 'data-lens' || (r.type === 'childList' && [...r.addedNodes, ...r.removedNodes].every(k => k.className === 'glasvlak'));
B.zet = (el, html, scherm) => {
  let l = laatste.get(el);
  if (!l) {
    l = { html: null, kijk: rs => { if (!rs.every(vanGlas)) l.html = null; } }; laatste.set(el, l);
    l.kijker = new MutationObserver(l.kijk); l.kijker.observe(el, { childList: true, characterData: true, attributes: true, subtree: true });
    el.addEventListener('input', () => { l.html = null; });
  }
  if (el.id === 'layer') html = metKop(html);
  l.kijk(l.kijker.takeRecords());
  const beurt = el.querySelector('.turnhead'), wie = beurt && beurt.dataset.id;
  if (el.dataset.scherm !== scherm) {
    if (el.id === 'app') B.wakker(scherm === 'game');
    if (el.id === 'layer') blad(el, () => { el.innerHTML = html; }); else el.innerHTML = html;
    el.dataset.van = el.dataset.scherm || ''; el.dataset.scherm = scherm; // van: waar je vandaan komt, voor de overgang tussen stap 1 en 2
    const kop = el.dataset.van && el.querySelector('[data-kop]'); if (kop) kop.focus({ preventScroll: true });
  }
  else if (l.html !== html || el.querySelector(OPNIEUW)) { const t = document.createElement('template'); t.innerHTML = html; kinderen(el, t.content); }
  if (wie) { const nu = el.querySelector('.turnhead'); if (nu && nu.dataset.id !== wie) { B.dein(); if (B.say.zet) requestAnimationFrame(B.say.zet); } } // een melding die er nog staat, zoekt een nieuwe plek
  if (el.id === 'layer') onthul(el);
  l.html = html; l.kijker.takeRecords();
};
/* Menu's en dialogen komen omhoog (.fresh in boei.css) en gaan langs dezelfde weg weer weg. Het oude blad verhuist
   daarvoor even naar .weg: het spel zelf is dan al verder, je hoeft er niet op te wachten. */
const stil = matchMedia('(prefers-reduced-motion: reduce)');
let weg = null;
// De titel van een menu is ook zijn naam, en krijgt de focus als het opengaat. Bij sluiten gaat de focus terug naar de knop.
const metKop = html => /class="sheet /.test(html) && !/aria-labelledby/.test(html) && html.includes('<h3')
  ? html.replace('role="dialog"', 'role="dialog" aria-labelledby="blad-kop"').replace('<h3', '<h3 id="blad-kop" tabindex="-1"') : html;
let tik = null, stond0 = '', terug = null; // de laatste knop, wat er toen aan melding stond, en waar de focus heen gaat na sluiten
document.addEventListener('click', e => { tik = e.target.closest('button,a,[role=button]'); const t = document.getElementById('toast'); stond0 = t && t.classList.contains('show') ? t.textContent : ''; }, true);
function naarKop(was, nu) {
  const menu = nu && nu.matches('.sheet');
  if (!was) terug = menu ? (tik && tik.isConnected ? tik : document.activeElement) : null;
  if (nu) { const kop = menu && nu.querySelector('#blad-kop'); if (kop && !nu.contains(document.activeElement)) kop.focus({ preventScroll: true }); return; }
  if (was && terug && terug.isConnected && !terug.disabled && document.activeElement === document.body) terug.focus({ preventScroll: true });
  terug = null;
}
// Een melding van voor deze tik gaat weg als er een menu opengaat; een nieuwe zoekt opnieuw een plek.
function ruimMelding() {
  const t = document.getElementById('toast'); if (!t || !t.classList.contains('show')) return;
  if (stond0 && t.textContent === stond0) t.className = ''; else if (B.say.zet) requestAnimationFrame(B.say.zet);
}
function blad(el, vul) {
  const was = el.querySelector('.sheet,.bak'), top = was && was.scrollTop;
  if (weg) { weg.remove(); weg = null; }
  const oud = [...el.children];
  if (was) oud.forEach(k => k.remove());
  vul();
  const nu = el.querySelector('.sheet,.bak');
  if (nu) ruimMelding();
  naarKop(was, nu);
  el.classList.toggle('door', !!(was && nu)); // van het ene blad naar het andere: de achtergrond blijft staan
  if (!was || nu || stil.matches) return;
  const w = weg = document.createElement('div');
  w.className = 'weg'; w.inert = true; w.append(...oud);
  w.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
  document.body.append(w); was.scrollTop = top;
  setTimeout(() => { w.remove(); if (weg === w) weg = null; }, 320);
}
// Een blad naar beneden vegen sluit het, net als het kruisje. Loslaten telt door: een korte snelle veeg is genoeg.
// Niet als sluiten iets bevestigt (data-vast), en niet als er in het blad nog omhoog te scrollen valt.
let veeg = null;
document.addEventListener('touchstart', e => {
  const s = e.target.closest('#layer .sheet');
  veeg = s && e.touches.length === 1 && !s.hasAttribute('data-vast') && s.querySelector('.sheet-x') && !e.target.closest('input,textarea,select')
    ? { s, x: e.touches[0].clientX, y: e.touches[0].clientY, d: 0, op: [], bezig: false } : null;
  for (let k = e.target; veeg && k !== s.parentNode; k = k.parentNode) if (k.scrollTop > 0) veeg = null;
}, { passive: true });
document.addEventListener('touchmove', e => {
  if (!veeg) return;
  const t = e.touches[0], dx = t.clientX - veeg.x, dy = t.clientY - veeg.y;
  if (!veeg.bezig) {
    if (e.touches.length > 1 || dy <= 0 || Math.abs(dx) > dy || !e.cancelable) { if (dx || dy) veeg = null; return; }
    if (dy < 10) { e.preventDefault(); return; }
    veeg.bezig = true; veeg.y = t.clientY; veeg.s.classList.remove('fresh');
  }
  e.preventDefault();
  veeg.d = Math.max(0, t.clientY - veeg.y);
  veeg.op.push([e.timeStamp, veeg.d]); if (veeg.op.length > 5) veeg.op.shift();
  veeg.s.style.transform = `translate(-50%,${veeg.d}px)`;
}, { passive: false });
const los = e => {
  const v = veeg; veeg = null; if (!v || !v.bezig) return;
  const [t0, d0] = v.op[0], vaart = (v.d - d0) / Math.max(16, e.timeStamp - t0); // px per ms
  if (e.type === 'touchend' && v.d + vaart * 180 > v.s.offsetHeight * .4) { v.s.querySelector('.sheet-x').click(); return; }
  v.s.style.transform = '';
  if (!stil.matches) v.s.animate([{ transform: `translate(-50%,${v.d}px)` }, { transform: 'translate(-50%,0)' }], { duration: 320, easing: 'cubic-bezier(.2,.9,.3,1)' });
};
for (const e of ['touchend', 'touchcancel']) document.addEventListener(e, los);
document.addEventListener('keydown', e => { const x = e.key === 'Escape' && document.querySelector('#layer .sheet-x'); if (x) x.click(); });

/* Het scherm blijft aan zolang er een spel bezig is: de telefoon ligt op tafel en niemand raakt hem aan.
   Na tien minuten zonder aanraking mag hij gewoon uit. */
let wil = false, slot = null, rust = 0;
const licht = () => {
  clearTimeout(rust);
  if (!wil || !navigator.wakeLock) return;
  rust = setTimeout(() => { if (slot) slot.release(); }, 6e5);
  if (!slot && !document.hidden) navigator.wakeLock.request('screen').then(s => { if (!wil || slot) { s.release(); return; } slot = s; s.onrelease = () => { slot = null; }; }, () => {});
};
B.wakker = aan => { wil = aan; if (aan) licht(); else { clearTimeout(rust); if (slot) slot.release(); } };
document.addEventListener('visibilitychange', () => { if (!document.hidden) licht(); });
document.addEventListener('click', licht);

/* De groep van vanavond: wie je in het ene spel invult, staat klaar in het volgende. Alleen op deze telefoon. */
const GROEP = 'boei-namen';
const bewaarGroep = namen => { namen = namen.map(n => n.trim()).filter(n => n && !/^Speler \d+$/.test(n)); if (namen.length) try { localStorage.setItem(GROEP, JSON.stringify(namen)); } catch (e) {} };
B.groep = (eigen, max) => { try { const g = JSON.parse(localStorage.getItem(GROEP)); if (Array.isArray(g) && g.length) { g.length = Math.min(g.length, max || 10); while (g.length < 2) g.push(''); return g.map(String); } } catch (e) {} return eigen; };
document.addEventListener('click', e => { if (e.target.closest('[data-act=start],[data-act=volgende]')) bewaarGroep([...document.querySelectorAll('.names input')].map(i => i.value)); }, true);

B.hubBtn = () => `<a class="ic hubback" href="../index.html" aria-label="Terug naar BOEI Games">${I.back}</a>`;
B.hubPill = () => `<a class="hubpill" href="../index.html" aria-label="Terug naar BOEI Games">${I.back}<span>BOEI Games</span></a>`;
// Een lang woordmerk (KROKODILLer) krijgt een kleinere maat, zodat de knoppen 44 blijven.
B.top = (wm, canUndo) => `<header class="top">${B.hubBtn()}<span class="wm${wm.replace(/<[^>]*>/g, '').length > 8 ? ' lang' : ''}">${wm}</span>
  <button class="ic" data-act="undo" aria-label="Laatste actie terugdraaien" ${canUndo ? '' : 'disabled'}>${I.undo}</button>
  <button class="ic" data-act="sheet" data-v="stand" aria-label="Stand en verloop">${I.stats}</button>
  <button class="ic" data-act="sheet" data-v="rules" aria-label="Spelregels"><i class="cap">?</i></button>
  <button class="ic" data-act="sheet" data-v="settings" aria-label="Instellingen">${I.set}</button></header>`;
// We onthouden per schakelaar waar de duim stond: zo schuift hij van de oude plek (--v) naar de nieuwe (--i).
const stond = {};
const duim = (k, n, i) => { const v = k in stond ? stond[k] : i; stond[k] = i; return `--n:${n};--i:${i};--v:${v}`; };
B.seg = (act, cur, opts, k) => `<div class="seg" style="${duim(act + (k || ''), opts.length, opts.findIndex(o => String(o[0]) === String(cur)))}">${opts.map(([v, t]) => `<button class="${String(cur) === String(v) ? 'on' : ''}" data-act="${act}" data-v="${v}"${k ? ` data-k="${k}"` : ''} aria-pressed="${String(cur) === String(v)}">${t}</button>`).join('')}</div>`;
B.tog2 = (act, cur, a, b, la, lb, aria) => `<button class="tog2 ${cur === b ? 'r' : ''}" style="${duim(act, 2, +(cur === b))}" data-act="${act}" data-v="${cur === a ? b : a}" role="switch" aria-checked="${cur === b}" aria-label="${aria}"><span class="${cur === a ? 'on' : ''}">${la}</span><span class="${cur === b ? 'on' : ''}">${lb}</span></button>`;
// De hele rij is de schakelaar.
B.sw = (act, k, label, on, sub) => `<button class="set" role="switch" aria-checked="${!!on}" data-act="${act}" data-k="${k}"><span>${label}${sub ? `<small>${sub}</small>` : ''}</span><i class="sw"></i></button>`;
// Stepper: min, getal, plus.
B.step = (act, k, label, val, min, max, show) => `<div class="set"><span>${label}</span><div class="step"><button data-act="${act}" data-k="${k}" data-d="-1" ${val <= min ? 'disabled' : ''} aria-label="Minder">&minus;</button><output>${show != null ? show : val}</output><button data-act="${act}" data-k="${k}" data-d="1" ${val >= max ? 'disabled' : ''} aria-label="Meer">+</button></div></div>`;
// Rij in een lijst waar je op tikt: icoon, tekst (met eventueel een regel eronder), pijltje.
B.rij = (attrs, icoon, label, sub) => `<button class="rij" ${attrs}>${icoon}<span>${label}${sub ? `<small>${sub}</small>` : ''}</span>${I.door}</button>`;
B.sheet = (body, closable) => `<div class="backdrop" data-act="${closable === false ? 'none' : 'close'}"></div><section class="sheet paper fresh" role="dialog" aria-modal="true">${closable === false ? '' : `<button class="sheet-x" data-act="close" aria-label="Sluiten">${I.x}</button>`}${body}</section>`;
// hussel: met de knop Husselen erbij (data-act="hussel", zie B.hussel).
B.names = (names, max, hussel) => `<section class="block">${hussel ? '<div class="kop"><h2>Spelers</h2><button data-act="hussel" aria-label="Namen husselen">Husselen</button></div>' : '<h2>Spelers</h2>'}
  <ol class="names">${names.map((nm, i) => `<li><span class="av" style="--c:${B.COLORS[i % B.COLORS.length]}">${i + 1}</span><input id="name-${i}" data-i="${i}" value="${B.esc(nm)}" placeholder="Speler ${i + 1}" maxlength="16" autocomplete="off" aria-label="Naam speler ${i + 1}"><button class="x" data-act="rm-name" data-i="${i}" aria-label="Verwijder speler ${i + 1}" ${names.length <= 2 ? 'disabled' : ''}>${I.x}</button></li>`).join('')}
    <li class="erbij"><button data-act="add-name" ${names.length >= (max || 10) ? 'disabled' : ''}>${I.plus}<span>Speler erbij</span></button></li></ol></section>`;
// Zet de namen in een willekeurige volgorde. Na het tekenen schuift elke naam van zijn oude plek naar zijn nieuwe.
B.hussel = namen => {
  const plek = namen.map((_, i) => i);
  for (let i = namen.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [namen[i], namen[j]] = [namen[j], namen[i]]; [plek[i], plek[j]] = [plek[j], plek[i]]; }
  B.sfx.tick();
  if (!stil.matches) requestAnimationFrame(() => document.querySelectorAll('.names input').forEach((e, i) => e.animate([{ transform: `translateY(${(plek[i] - i) * e.closest('li').offsetHeight}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,1.15,.4,1)' })));
};
/* ---------- starten in twee stappen ----------
   Stap 1, de spelers: B.wie(voorblad, namen, max, onder). Knop "Volgende" (data-act="volgende"), daar bewaren we de groep.
   Stap 2, de straf: B.om({ straf, extra, meer, regel, knop }). Terug is data-act="terug", spelen data-act="start".
   Geef de stappen bij B.zet elk een eigen naam ('setup' en 'om'), dan schuiven ze langs dezelfde weg heen en terug. */
B.wie = (voorblad, namen, max, onder) => `<main class="setup schuif">${B.hubPill()}${voorblad}${B.names(namen, max, true)}${onder == null ? B.alpha() : onder}</main>
  <footer class="gaan"><button class="big" data-act="volgende">Volgende</button></footer>`;
B.om = o => `<main class="setup om schuif"><button class="hubpill" data-act="terug" aria-label="Terug naar de spelers">${I.back}<span>Spelers</span></button>
  <h1 class="omkop" data-kop tabindex="-1">Straf</h1>
  ${o.straf}
  ${o.extra || o.meer != null ? `<div class="groep">${o.extra || ''}${o.meer != null ? B.rij('data-act="sheet" data-v="meer"', I.set, 'Meer regels', o.meer) : ''}</div>` : ''}
  </main><footer class="gaan"><p class="afspraak" role="status">${o.regel}</p><button class="big" data-act="start">${o.knop || 'Spelen'}</button></footer>`;
/* De strafkeuze: tegels die als keuzerondjes werken. opts: [waarde, titel, uitleg, icoon]. o.k: data-k, o.label: naam voor de
   schermlezer, o.onder: rijen die bij de gekozen tegel horen, zoals B.step voor het aantal slokken. Ze staan direct onder de rij van die
   tegel en zitten er met een lijn aan vast. */
B.straf = (act, cur, opts, o = {}) => {
  const is = v => String(v) === String(cur), nu = opts.findIndex(x => is(x[0])), geen = nu < 0, eind = opts.length - 1, plat = i => i === eind && !(i % 2);
  const bij = o.onder ? `<div class="bij ${plat(nu) ? 'plat' : nu % 2 ? 'rechts' : ''}"><div class="groep">${o.onder}</div></div>` : '';
  return `<section class="straf"><div class="keuzes" role="radiogroup" aria-label="${o.label || 'Straf'}">${opts.map(([v, t, u, ic], i) => `<button class="keuze ${is(v) ? 'on' : ''} ${plat(i) ? 'plat' : ''}" role="radio" aria-checked="${is(v)}" tabindex="${is(v) || (geen && !i) ? 0 : -1}" data-act="${act}" data-v="${v}"${o.k ? ` data-k="${o.k}"` : ''}>${ic || ''}<b>${t}</b>${u ? `<small>${u}</small>` : ''}<i class="vink">${I.vink}</i></button>${i === (geen ? eind : Math.min(nu | 1, eind)) ? bij : ''}`).join('')}</div></section>`;
};
// Pijltjes lopen door de tegels, zoals bij keuzerondjes hoort.
document.addEventListener('keydown', e => {
  const r = e.target.closest('[role=radio]'), d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!r || !d) return;
  e.preventDefault();
  const a = [...r.parentNode.children].filter(x => x.matches('[role=radio]')), n = a[(a.indexOf(r) + d + a.length) % a.length]; n.focus(); n.click();
});
/* De boei draagt het spel: wat erin zit (vracht, getekend in hetzelfde vlak van 200 bij 200) steekt door de ring heen.
   Daarom ligt de ring er twee keer: helemaal achter de vracht, en de onderste helft ervoor. */
B.embleem = (vracht, ring) => `<span class="embleem" aria-hidden="true"><span class="ring">${ring || buoySvg()}</span>${vracht ? `<span class="vracht"><svg viewBox="0 0 200 200">${vracht}</svg></span><span class="ring voor">${ring || buoySvg()}</span>` : ''}</span>`;
B.cover = (wm, wmLabel, art, sub) => `<header class="cover binnen"><span class="club">BOEI</span><span class="short"></span>${art == null ? B.embleem() : art}<h1 class="wm" aria-label="${wmLabel}">${wm}</h1>${sub ? `<p>${sub}</p>` : ''}</header>`;
/* Eindscherm. held: de gekroonde boei met het getal van de winnaar, zijn naam en een regel eronder.
   stand: rijen [speler, getal, gewonnen, labels, klasse]. awards: titels [naam, wie, waarvoor]. */
B.held = o => (eind.held = o, `<header class="hero binnen"><span class="kroonboei" aria-hidden="true">${B.embleem()}<b>${o.num}</b>${o.leeg ? '' : `<span class="kroon">${I.crown}</span>`}</span><span class="lab">${o.lab}</span><h1 class="${chunk(o.naam) > 13 || o.naam.length > 34 ? 'lang' : ''}">${B.esc(o.naam.replace(/Speler (?=\d)/g, 'Speler\u00a0'))}</h1>${o.lead ? `<p class="lead">${o.lead}</p>` : ''}</header>`);
B.stand = rijen => (eind.rijen = rijen, `<section class="block"><h2>Stand</h2><ol class="rank">${rijen.map(([p, s, won, tags, cls], i) => `<li class="${won ? 'won' : ''} ${cls || ''}" style="--c:${p.color}"><span class="pos">${won ? 1 : rijen.findIndex(r => r[1] === s) + 1}</span>${B.av(p)}<span class="n">${B.esc(p.name)}${tags || ''}</span><span class="s">${s}</span></li>`).join('')}</ol></section>`);
B.awards = aw => (eind.titels = aw, aw.length) ? `<section class="block"><h2>Titels</h2><div class="awards">${aw.map(a => `<div class="award"><span class="lab">${a[0]}</span><b class="${chunk(a[1]) > 11 ? 'lang' : ''}">${B.esc(a[1])}</b><span>${a[2]}</span></div>`).join('')}</div></section>` : '';
/* Uitslag delen als afbeelding. eind onthoudt wat op het eindscherm staat; beeld.js tekent het.
   Zet B.deelRij() op het eindscherm, B.deelBlad() in het menu 'deel' en ...B.deelActs(...) bij de acts.
   o = { wm: ['MEXX', 'er'], open(): menu openen, teken(): scherm opnieuw, tekst(): optioneel, maak(beeld): optioneel eigen canvas }. */
const eind = {}; let prent = {};
B.deelRij = () => B.rij('data-act="deel"', I.deel, 'Deel als afbeelding');
B.deelBlad = () => `<h3>Uitslag als <em>afbeelding</em></h3>
  ${prent.url ? `<img class="shot" src="${prent.url}" width="${prent.b}" height="${prent.h}" alt="Uitslag met de winnaar, de stand en de titels">
    <button class="big" data-act="deel-nu">${prent.kan ? 'Delen' : 'Opslaan'}</button>
    <div class="grid2"><button class="ghost" data-act="deel-beeld">Kopieer afbeelding</button><button class="ghost" data-act="deel-tekst">Kopieer tekst</button></div>` : `<div class="shot-wait">${prent.mis ? 'Tekenen lukt hier niet.' : 'Laden'}</div>`}`;
B.deelActs = o => {
  const naam = o.wm.join(''), nee = 'Kopiëren lukt hier niet.';
  const tekst = o.tekst || (() => [`${naam}, ${eind.held.lead}`, ...eind.rijen.map(([p, n], i) => `${i + 1}. ${p.name}: ${n}`)].join('\n'));
  return {
    deel() {
      if (prent.url) URL.revokeObjectURL(prent.url);
      const deze = prent = {}; o.open();
      import(new URL('beeld.js', kitSrc).href).then(async m => {
        await m.klaar(); const c = o.maak ? o.maak(m) : m.uitslag({ wm: o.wm, ...eind });
        const blob = await new Promise(r => c.toBlob(r, 'image/png')), file = new File([blob], naam.toLowerCase() + '-uitslag.png', { type: 'image/png' });
        Object.assign(deze, { blob, file, url: URL.createObjectURL(blob), b: c.width, h: c.height, kan: !!(navigator.canShare && navigator.canShare({ files: [file] })) });
      }).catch(e => { deze.mis = true; console.warn('Uitslag niet getekend', e); }).then(() => { if (prent === deze) o.teken(); });
    },
    'deel-nu'() {
      if (prent.kan) navigator.share({ files: [prent.file] }).catch(e => { if (e.name !== 'AbortError') B.say('Delen lukt hier niet.'); });
      else Object.assign(document.createElement('a'), { href: prent.url, download: prent.file.name }).click();
      return false;
    },
    'deel-beeld'() { try { navigator.clipboard.write([new ClipboardItem({ 'image/png': prent.blob })]).then(() => B.say('Afbeelding gekopieerd.'), () => B.say(nee)); } catch (e) { B.say(nee); } return false; },
    'deel-tekst'() { try { navigator.clipboard.writeText(tekst()).then(() => B.say('Uitslag gekopieerd.'), () => B.say(nee)); } catch (e) { B.say(nee); } return false; }
  };
};
// Spelerskaart: avatar, naam met labels, een regel eronder, rechts het getal. De schermlezer krijgt alles: naam, labels, getal, regel.
const kaal = (h, tussen) => String(h == null ? '' : h).replace(/<\/em>/g, tussen).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s*·\s*/g, ', ').replace(/\s+/g, ' ').trim();
const kaart = (p, o) => [[B.esc(p.name), ...kaal(o.tags, '|').split('|').map(t => t.trim()).filter(Boolean)].join(', '), /\d/.test(o.num) ? `${kaal(o.num)} ${kaal(o.unit)}`.trim() : '', kaal(o.sub), 'Open speler'].filter(Boolean).join('. ') + '.';
B.prow = (p, o) => `<li class="p ${o.now ? 'now' : ''} ${p.out ? 'out' : ''}" style="--c:${p.color}"><button class="p-main" data-act="player" data-id="${p.id}" aria-label="${kaart(p, o)}">
  ${B.av(p)}<span class="p-info"><span class="p-name">${B.esc(p.name)}${o.tags || ''}</span>${o.sub ? `<span class="sub">${o.sub}</span>` : ''}</span>
  <span class="p-pts"><b>${o.num}</b><small>${o.unit || ''}</small></span></button></li>`;
// Wie er is en wat die moet doen. rechts: wat er naast mag staan; past het niet naast de naam, dan komt het eronder.
B.beurt = (p, doet, rechts) => `<div class="turnhead" data-id="${p.id}" style="--c:${p.color}">${B.av(p)}<div><b>${vast(p.name)}</b><small>${doet}</small></div>${rechts || ''}</div>`;
// Getallen naast elkaar: [label, waarde, klasse]. Klasse heet: rood, voor als het spannend wordt.
B.strook = rijen => `<dl class="strip">${rijen.map(([l, w, k]) => `<div><dt class="lab">${l}</dt><dd class="${k || ''}">${w}</dd></div>`).join('')}</dl>`;
B.pstats = tiles => `<div class="pstats">${tiles.map(([l, v, w]) => `<div class="${w ? 'warn' : ''}"><span>${l}</span><b>${v}</b></div>`).join('')}</div>`;
B.pstep = (act, id, val, label) => `<div class="pstep"><button class="dn" data-act="${act}" data-id="${id}" data-d="-1" ${val ? '' : 'disabled'} aria-label="1 eraf">&minus;1</button><output>${val}<small>${label}</small></output><button class="up" data-act="${act}" data-id="${id}" data-d="1" aria-label="1 erbij">+1</button></div>`;
B.chart = (hist, players) => {
  if (hist.length < 2) return '';
  const W = 320, H = Math.max(150, players.length * 23 + 24), L = 28, R = 56, T = 12, Bt = 12, mx = Math.max(1, ...hist.map(h => Math.max(0, ...Object.values(h))));
  const x = i => L + (W - L - R) * i / (hist.length - 1), y = v => T + (H - T - Bt) * (1 - v / mx);
  const grid = [...new Set([0, Math.round(mx / 2), mx])].map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" opacity=".14"/><text x="${L - 6}" y="${y(v) + 4.5}" class="num" text-anchor="end" fill="currentColor" opacity=".6">${v}</text>`).join('');
  const lines = players.map(p => `<polyline style="--c:${p.color}" fill="none" stroke="var(--c2)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="${hist.map((h, i) => x(i) + ',' + y(h[p.id] || 0)).join(' ')}"/>`).join('');
  // Aan het eind van elke lijn de munt van de speler, zoals in de stand erboven, met zijn getal. Ze schuiven uit elkaar als ze botsen.
  const last = hist[hist.length - 1], ends = players.map(p => ({ p, v: last[p.id] || 0 })).map(o => Object.assign(o, { ly: y(o.v) })).sort((a, b) => a.ly - b.ly);
  for (let i = 1; i < ends.length; i++) if (ends[i].ly - ends[i - 1].ly < 23) ends[i].ly = ends[i - 1].ly + 23;
  for (let i = ends.length - 1, max = H - 12; i >= 0; i--, max -= 23) { if (ends[i].ly <= max) break; ends[i].ly = max; }
  const labels = ends.map(e => `<g style="--c:${e.p.color}"><path d="M${W - R} ${y(e.v)}L${W - R + 10} ${e.ly}" stroke="var(--c2)" stroke-width="1.5"/><circle cx="${W - R + 20}" cy="${e.ly}" r="10.5" fill="var(--c)"/><text x="${W - R + 20}" y="${e.ly + 4.7}" text-anchor="middle" fill="#f4efe2"${B.ini(e.p.name).length > 1 ? ' textLength="14" lengthAdjust="spacingAndGlyphs"' : ''}>${B.esc(B.ini(e.p.name))}</text></g><text class="num" x="${W}" y="${e.ly + 4.7}" text-anchor="end" fill="currentColor">${e.v}</text>`).join('');
  return `<div class="chartbox"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Verloop">${grid}${lines}${labels}</svg></div>`;
};

// Naar een invoerveld: eerst het scrollvak, zodat het veld niet onder de knop of de klok zit, dan pas de cursor.
B.naar = el => { if (el) { el.scrollIntoView({ block: 'nearest' }); el.focus(); } };
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest('.names')) B.naar(document.getElementById('name-' + (+e.target.id.slice(5) + 1))); });

// Kop van het spelersmenu: tik op de naam om hem te wijzigen. bezig = het invoerveld staat open.
B.naamKop = (p, bezig) => `<h3 class="naamkop" style="--c:${p.color}">${B.av(p)}${bezig
  ? `<span class="field"><input id="rename" value="${B.esc(p.name)}" maxlength="16" autocomplete="off" enterkeyhint="done" aria-label="Naam wijzigen"><button class="ghost" data-act="rename" data-id="${p.id}">Klaar</button></span>`
  : `<button class="naam" data-act="naam" aria-label="${B.esc(p.name)}, naam wijzigen"><span style="font-size:${B.fs(p.name, 27, 10)}px">${B.esc(p.name)}</span>${I.pen}</button>`}</h3>`;
// Na het tekenen aanroepen: cursor in het veld, met de oude naam geselecteerd.
B.naamVeld = () => { const el = document.getElementById('rename'); if (el) { el.focus(); el.select(); } };
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'rename') e.target.nextElementSibling.click(); });

/* ---------- de uitslag ----------
   B.uitslag({ id, wat, naam, straf, rest, stempel, goud, knop, act }) geeft de dialoog voor #layer. In stappen: eerst wat er
   gebeurde, een korte stilte, dan de naam, dan de straf, en als laatste de rest met de knop. Dat duurt 1,2 seconde; een tik
   slaat het over zonder de knop te raken. Geluid, trilling, focus en de maat van de naam regelt onthul, zodra B.zet hem neerzet. */
B.uitslag = o => {
  // Elke naam blijft bij elkaar op een regel als dat past. Een heel lang woord mag alleen in het midden breken.
  const heel = n => vast(n.replace(/[^\s-]{13,}/g, w => w.slice(0, Math.ceil(w.length / 2)) + '\u00ad' + w.slice(Math.ceil(w.length / 2))));
  const wie = [].concat(o.naam), naam = wie.map((n, i) => `<span>${heel(n)}${i < wie.length - 2 ? ',' : i === wie.length - 2 ? ' en' : ''}</span>`).join(' ');
  return `<div class="bakwrap"><section class="bak paper onthul ${o.goud ? 'arm' : ''}" role="alertdialog" aria-modal="true" aria-labelledby="u-wat" data-id="${B.esc(o.id == null ? wie.join() : o.id)}">
  ${o.stempel ? `<span class="stamp" aria-hidden="true">${o.stempel}</span>` : ''}<span class="lab" id="u-wat">${o.wat}</span>
  <h2 tabindex="-1"><span class="u-naam">${naam}</span> <span class="u-straf">${o.straf}</span></h2>
  ${o.rest ? `<div class="u-rest">${o.rest}</div>` : ''}<button class="big" data-act="${o.act || 'over-ok'}">${o.knop || 'Volgende ronde'}</button></section></div>`;
};
const NAAM_NA = 400, STRAF_NA = 800, KLAAR_NA = 1200; // ms, gelijk aan de vertragingen bij .onthul in boei.css
let ont = null, vroeg = false;
// De naam op 60 als hij kort is en op een regel past, anders 48 en over zoveel regels als nodig. De straf op 48 als dat in twee
// regels past, anders 30.
function pasNaam(u) {
  const n = u.querySelector('.u-naam'), s = u.querySelector('.u-straf'), regels = (e, m) => { e.style.fontSize = `var(--t${m})`; return Math.round(e.offsetHeight / parseFloat(getComputedStyle(e).lineHeight)); };
  if (n.textContent.length > 9 || regels(n, 60) > 1) regels(n, 48);
  if (regels(s, 48) > 2 || s.scrollWidth > s.clientWidth) regels(s, 30);
}
function onthul(el) {
  const u = el.querySelector('.onthul');
  if (u && ont && ont.u === u) return pasNaam(u);
  if (ont) { clearTimeout(ont.t1); clearTimeout(ont.t2); clearTimeout(ont.t3); }
  if (!u) { const van = ont && ont.van; ont = null; if (van && van.isConnected && document.activeElement === document.body) van.focus({ preventScroll: true }); return; }
  const goud = u.classList.contains('arm'), van = ont ? ont.van : document.activeElement;
  ont = { u, van, bezig: !stil.matches, straf: () => { ont.straf = () => {}; B.sfx.uitslag(goud); B.buzz(goud ? [30, 60, 30, 60, 60] : [90, 50, 220]); } };
  pasNaam(u); document.fonts.ready.then(() => { if (u.isConnected) pasNaam(u); });
  u.querySelector('h2').focus({ preventScroll: true });
  if (stil.matches) { u.dataset.klaar = ''; ont.straf(); return; }
  ont.t1 = setTimeout(() => { B.sfx.naam(); B.buzz(25); }, NAAM_NA);
  ont.t2 = setTimeout(() => ont.straf(), STRAF_NA);
  ont.t3 = setTimeout(onthuld, KLAAR_NA);
}
function onthuld() { clearTimeout(ont.t1); clearTimeout(ont.t2); clearTimeout(ont.t3); ont.bezig = false; ont.u.dataset.klaar = ''; ont.straf(); }
document.addEventListener('pointerdown', () => { vroeg = !!(ont && ont.bezig); }, true); // begon de tik tijdens de opbouw, dan telt hij niet voor de knop
document.addEventListener('click', e => {
  const over = ont && (ont.bezig || vroeg); vroeg = false; if (!over) return;
  e.preventDefault(); e.stopImmediatePropagation(); if (ont.bezig) onthuld();
}, true);

/* ---------- melding, geluid, trillen ----------
   De melding zoekt zelf een plek waar hij geen knop, naam of stand afdekt: van boven naar beneden de eerste vrije strook, en
   is die er niet, dan waar hij het minst bedekt. Ligt er een menu open, dan komt hij daar vlak boven. */
const BEZET = 'button,a,input,select,textarea,[data-act]:not(.dstage,.dz),.p,.wm,.turnhead,.strip,.lees,.fields,.read,.tray,.buoy';
function vrijePlek(el) {
  const blad = document.querySelector('#layer :is(.sheet,.bak)'), eerste = document.querySelector('#app :is(.top .ic,.hubpill)');
  const h = el.offsetHeight, b = el.offsetWidth, l = (innerWidth - b) / 2, boven = blad ? blad.getBoundingClientRect().top - h - 8 : 0;
  if (boven >= 8) return boven;
  const vakken = [...document.querySelectorAll((blad ? '#layer' : '#app') + ' :is(' + BEZET + ',h2)')].map(e => { const r = e.getBoundingClientRect(); r.telt = e.closest('.p') ? 1 : 4; return r; }).filter(r => r.width); // moet het, dan liever over een spelersrij dan over een knop of de worp
  const doeken = blad ? [] : [...document.querySelectorAll('#app canvas:not(.glasvlak),#app :is(.dstage,.dz)')].map(e => e.getBoundingClientRect()); // over het voorwerp mag, maar liever niet
  const van = eerste ? Math.max(8, eerste.getBoundingClientRect().top) : 12;
  let plek = van, min = Infinity;
  for (let y = van; y <= innerHeight - h - 16 && min; y += 4) {
    const dekt = r => Math.max(0, Math.min(l + b, r.right) - Math.max(l, r.left)) * Math.max(0, Math.min(y + h + 4, r.bottom) - Math.max(y - 4, r.top));
    let som = 0;
    for (const r of vakken) som += dekt(r) * r.telt;
    for (const r of doeken) som += dekt(r) / 5;
    if (som < min) { min = som; plek = y; }
  }
  return plek;
}
B.say = (t, ms, loud) => {
  const el = document.getElementById('toast'); el.textContent = t; el.className = loud ? 'loud' : '';
  const zet = B.say.zet = () => { el.style.bottom = 'auto'; el.style.top = vrijePlek(el) + 'px'; };
  zet(); requestAnimationFrame(zet); // het scherm wordt vaak pas na de melding getekend
  el.className = 'show' + (loud ? ' loud' : ''); clearTimeout(B.say.t); B.say.t = setTimeout(() => el.className = '', ms || 2600);
};
B.buzz = p => { if (!B.prefs.buzz) return; try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
let ac = null, nb = null;
B.audio = () => { if (!B.prefs.sound) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } };
const noise = a => { if (nb) return nb; nb = a.createBuffer(1, a.sampleRate * .5, a.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return nb; };
function clackAt(t, vol, f) {
  const a = B.audio(); if (!a) return; const T = a.currentTime + t;
  const s = a.createBufferSource(); s.buffer = noise(a); const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f || 2600; bp.Q.value = 3;
  const g = a.createGain(); g.gain.setValueAtTime(vol, T); g.gain.exponentialRampToValueAtTime(.001, T + .07);
  s.connect(bp); bp.connect(g); g.connect(a.destination); s.start(T); s.stop(T + .08);
  const o = a.createOscillator(), g2 = a.createGain(); o.frequency.setValueAtTime(190, T); o.frequency.exponentialRampToValueAtTime(90, T + .08);
  g2.gain.setValueAtTime(vol * .7, T); g2.gain.exponentialRampToValueAtTime(.001, T + .1); o.connect(g2); g2.connect(a.destination); o.start(T); o.stop(T + .11);
}
function toneAt(t, f, d, vol, type) { const a = B.audio(); if (!a) return; const T = a.currentTime + t, o = a.createOscillator(), g = a.createGain(); o.type = type || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, T); g.gain.exponentialRampToValueAtTime(vol, T + .02); g.gain.exponentialRampToValueAtTime(.0001, T + d); o.connect(g); g.connect(a.destination); o.start(T); o.stop(T + d + .02); }
/* Drie niveaus: bediening zacht (tick), het spel zelf midden (rattle, land, tik), uitslagen het luidst (de rest).
   Alles varieert een beetje in toon en sterkte: nooit twee keer precies dezelfde tik. */
const om = (f, d) => f * B.rnd(1 - d, 1 + d);
const reeks = (tonen, stap, duur, vol, type) => { const v = om(1, .025); tonen.forEach((f, i) => toneAt(i * stap, f * v, duur, vol, type)); };
// Een toon die van f naar g glijdt.
function glij(t, f, g, d, vol, type) { const a = B.audio(); if (!a) return; const T = a.currentTime + t, o = a.createOscillator(), v = a.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, T); o.frequency.exponentialRampToValueAtTime(g, T + d); v.gain.setValueAtTime(.0001, T); v.gain.exponentialRampToValueAtTime(vol, T + .012); v.gain.exponentialRampToValueAtTime(.001, T + d + .05); o.connect(v); v.connect(a.destination); o.start(T); o.stop(T + d + .07); }
B.glij = glij;
B.sfx = {
  rattle() { for (let i = 0; i < 9; i++) clackAt(i * .035 + Math.random() * .02, .1 + Math.random() * .08, 2200 + Math.random() * 1800); },
  land(big) { clackAt(0, (big ? .42 : .24) * B.rnd(.85, 1.1), 1900 * B.rnd(.86, 1.16)); },
  tik(kracht, hoogte) { clackAt(0, .03 + .36 * kracht, hoogte); }, // één botsing: kracht 0..1, hoogte in Hz (vilt laag, hout midden, steen hoog)
  tick() { toneAt(0, om(660, .04), .12, om(.07, .15), 'sine'); },
  dbl() { reeks([784, 1175], .1, .35, .34); },
  mex() { reeks([523, 659, 784, 1047], .11, .45, .34); toneAt(.44, 1568, .7, .2, 'sine'); },
  womp() { const v = om(1, .04); glij(0, 220 * v, 70 * v, .5, .3, 'sawtooth'); glij(0, 110 * v, 45 * v, .5, .4); },
  lose() { reeks([392, 330, 262], .16, .3, .38); },
  naam() { glij(0, om(150, .05), 70, .16, .4); },
  uitslag(goed) { // de klap bij de straf, of een fanfare als het goed nieuws is
    if (goed) { reeks([523, 659, 784, 1047], .08, .55, .52); toneAt(.32, 1568, .6, .25, 'sine'); return; }
    const v = om(1, .04); glij(0, 240 * v, 60 * v, .4, .55); clackAt(0, .5, 1200 * v); reeks([392, 311, 262], .12, .45, .42);
  }
};

/* ---------- schudden om te gooien ----------
   Staat standaard aan. De keuze geldt voor alle spellen (B.schudt, B.schudSw). De iPhone vraagt om toestemming en onthoudt
   een ja niet als de app dicht gaat; een nee onthouden wij, dan gaat schudden overal uit en komt de vraag niet terug.
   B.schudAan(gooi) moet vanuit een tik komen, anders mag de vraag niet.
   Schudden is drie keer heen en weer, met minstens 80 ms ertussen: een telefoon die op tafel wordt gelegd telt dus niet. */
let schudF = null, piek = null, pieken = 0, piekT = 0, rustT = 0;
function beweging(e) {
  const v = e.acceleration && e.acceleration.x != null ? e.acceleration : null; if (!v) return;
  const t = performance.now(), kracht = Math.hypot(v.x, v.y, v.z);
  if (t - piekT > 500) { pieken = 0; piek = null; }
  if (kracht < 11 || t < rustT || t - piekT < 80 || (piek && piek.x * v.x + piek.y * v.y + piek.z * v.z > 0)) return;
  piek = { x: v.x, y: v.y, z: v.z }; piekT = t;
  if (++pieken >= 3) { pieken = 0; piek = null; rustT = t + 1200; schudF(); }
}
B.kanSchudden = 'DeviceMotionEvent' in window && matchMedia('(pointer:coarse)').matches;
const vraagt = B.kanSchudden && !!DeviceMotionEvent.requestPermission;
let schudNee = false;
B.schudt = () => { if (!B.kanSchudden) return false; try { return localStorage.getItem('boei-schud') !== '0'; } catch (e) { return true; } };
const zetSchud = aan => { try { localStorage.setItem('boei-schud', aan ? '1' : '0'); } catch (e) {} };
B.schudOm = () => { schudNee = false; zetSchud(!B.schudt()); };
B.schudSw = () => B.kanSchudden ? B.sw('schudsw', 'schud', 'Schudden om te gooien', B.schudt(), schudNee ? 'De telefoon geeft geen toestemming' : vraagt ? 'De iPhone vraagt hiervoor om toestemming' : '') : '';
B.schudAan = (gooi, nee) => {
  if (!B.schudt() || schudF) return;
  const D = DeviceMotionEvent;
  const aan = () => { if (!schudF) addEventListener('devicemotion', beweging); schudF = gooi; };
  if (!D.requestPermission) aan(); else D.requestPermission().then(a => { if (a === 'granted') return aan(); schudNee = true; zetSchud(false); nee(); }, () => {});
};

/* ---------- 2D-steen (klein) ---------- */
const PIPS = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[27, 27], [50, 50], [73, 73]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]], 6: [[29, 25], [71, 25], [29, 50], [71, 50], [29, 75], [71, 75]] };
B.die2 = (v, cls) => `<svg class="d2 ${cls || ''}" viewBox="0 0 100 100" aria-hidden="true"><rect x="5" y="5" width="90" height="90" rx="20"/>${v === 1 && B.boeiOog() ? `<svg x="20" y="20" width="60" height="60" viewBox="0 0 200 200">${oog1}</svg>` : (PIPS[v] || []).map(([x, y]) => `<circle class="${v === 1 ? 'p1' : ''}" cx="${x}" cy="${y}" r="${v === 1 ? 12 : 9}"/>`).join('')}</svg>`;

/* ---------- 3D-stenen ----------
   Massieve kubus (zes vlakken plus een binnenkern). Een worp tolt, stuitert en landt plat:
   het bovenvlak ligt precies naar je toe, alleen gedraaid op de tafel. */
const BASE = { 1: [0, 0], 6: [0, 180], 3: [0, -90], 4: [0, 90], 2: [-90, 0], 5: [90, 0] };
const PG = { 1: [5], 2: [3, 7], 3: [3, 5, 7], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
const FACES = [1, 2, 3, 4, 5, 6].map(v => `<div class="f f${v}">${PG[v].map(c => `<i style="grid-area:${Math.ceil(c / 3)}/${(c - 1) % 3 + 1}"></i>`).join('')}</div>`).join('');
const CORE = ['', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9'].map(c => `<div class="core ${c}"></div>`).join('');
const T = o => `rotateZ(${o.z}deg) rotateX(${o.x}deg) rotateY(${o.y}deg)`;
B.ori = Array.from({ length: 6 }, (_, i) => ({ x: [0, 90, 0, -90, 0, 0][i], y: [0, 0, 180, 0, 90, -90][i], z: (i % 2 ? 9 : -11) }));
B.flatTo = (i, v) => { const [bx, by] = BASE[v]; B.ori[i] = { x: bx, y: by, z: B.ori[i].z }; };
B.cube = (i, cls, act) => `<div class="dz ${cls || ''}" id="dz${i}" ${act ? `data-act="${act}" data-i="${i}" role="button" tabindex="0" aria-label="Steen ${i + 1}"` : ''}><div class="sh"></div><div class="toss"><div class="cube" style="transform:${T(B.ori[i])}">${CORE}${FACES}</div></div></div>`;
function target(v, from) {
  const [bx, by] = BASE[v];
  const up = (a, t, k) => t + 360 * Math.ceil((a + k * 360 - t) / 360);
  return { x: up(from.x, bx, 2 + Math.round(Math.random())), y: up(from.y, by, 1 + Math.round(Math.random() * 2)), z: B.rnd(-24, 24) };
}
let anims = [], timers = [], landed = null;
B.rolling = false;
// Gooi stenen op de posities in slots naar waarden vals. durs: duur per steen (de laatste landt het laatst).
B.roll = (slots, vals, durs, done) => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  anims = []; timers = []; B.rolling = true;
  B.sfx.rattle(); B.buzz(15);
  slots.forEach((i, j) => {
    const el = document.getElementById('dz' + i); if (!el) return;
    const D = reduce ? 200 : durs[j], from = B.ori[i], to = target(vals[j], from);
    const cubeEl = el.querySelector('.cube'), toss = el.querySelector('.toss'), sh = el.querySelector('.sh'), dx = B.rnd(-28, 28), hgt = B.rnd(90, 125);
    anims.push(cubeEl.animate([{ transform: T(from) }, { transform: T(to) }], { duration: D, easing: 'cubic-bezier(.16,.62,.22,1)', fill: 'forwards' }));
    anims.push(toss.animate([
      { transform: 'translate3d(0,0,0)' },
      { transform: `translate3d(${dx}px,-${hgt}px,40px)`, offset: .3, easing: 'cubic-bezier(.4,0,.9,.6)' },
      { transform: 'translate3d(0,0,0)', offset: .6, easing: 'ease-out' },
      { transform: 'translate3d(0,-16px,0)', offset: .73, easing: 'ease-in' },
      { transform: 'translate3d(0,0,0)', offset: .84, easing: 'ease-out' },
      { transform: 'translate3d(0,-4px,0)', offset: .92, easing: 'ease-in' },
      { transform: 'translate3d(0,0,0)' }], { duration: D, fill: 'forwards' }));
    anims.push(sh.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.45)', opacity: .35, offset: .3 }, { transform: 'scale(1)', opacity: 1, offset: .6 }, { transform: 'scale(1)', opacity: 1 }], { duration: D, fill: 'forwards' }));
    if (!reduce) { timers.push(setTimeout(() => B.sfx.land(true), D * .6)); timers.push(setTimeout(() => B.sfx.land(false), D * .84)); }
    B.ori[i] = to;
  });
  const total = reduce ? 220 : Math.max(0, ...durs);
  landed = () => { if (!B.rolling) return; B.rolling = false; const klaar = anims; klaar.forEach(a => { try { a.finish(); } catch (e) {} }); timers.forEach(clearTimeout); done(); klaar.forEach(a => a.cancel()); };
  timers.push(setTimeout(() => landed && landed(), total + 60));
};
B.skip = () => { if (B.rolling && landed) landed(); };
B.burst = host => {
  if (!host) return; const cols = ['#c8a25a', '#f4efe2', '#8f2a2b'];
  const b = document.createElement('div'); b.className = 'bits';
  b.innerHTML = Array.from({ length: 34 }, (_, i) => { const a = i / 34 * 6.283 + B.rnd(-.2, .2), d = B.rnd(90, 190); return `<i style="--c:${cols[i % 3]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d - 40}px;--r:${B.rnd(-400, 400)}deg"></i>`; }).join('');
  const f = document.createElement('div'); f.className = 'flash';
  host.appendChild(f); host.appendChild(b); setTimeout(() => { b.remove(); f.remove(); }, 1300);
};

/* ---------- melden: bugs en ideeën ----------
   Alles komt samen in Notion (BOEI Games · Bugs en ideeën). De tekst wordt gekopieerd en het meldformulier geopend;
   zolang er nog geen formulierlink is, gaat het via WhatsApp. */
B.FEEDBACK_URL = 'https://tally.so/r/xVQM8v';
B.fb = { type: 'Bug', text: '' };
// Een regel tekst onder aan het begin- en eindscherm; in het spel (kort) een klein knopje onderin.
B.alpha = kort => `<button class="${kort ? 'endbtn melden' : 'alpha'}" data-act="sheet" data-v="melden" aria-label="Bèta. Bug of idee melden."><em class="tag">Bèta</em>${kort ? 'Melden' : '<span>Bug of idee</span><b>Melden</b>'}</button>`;
// De app meldt zich aan met naam, versie en context. Zo staat de echte link al in de knop vóór de tik:
// sommige telefoon-webviews lezen de link voordat de klik-code draait.
B.fbApp = { app: '', version: '', ctx: () => '' };
B.fbInit = (app, version, ctx) => { B.fbApp = { app, version, ctx: ctx || (() => '') }; };
B.fbUrl = () => {
  const { app, version, ctx } = B.fbApp, c = ctx() || '', line = B.fbLine(app, version, c);
  if (!B.fb.text.trim()) return '#';
  if (/tally\.so/.test(B.FEEDBACK_URL)) return B.FEEDBACK_URL + (B.FEEDBACK_URL.includes('?') ? '&' : '?') + new URLSearchParams({ type: B.fb.type, spel: app, versie: version, context: c, tekst: B.fb.text.trim() });
  if (B.FEEDBACK_URL) return B.FEEDBACK_URL;
  return 'https://wa.me/?text=' + encodeURIComponent(line);
};
B.meldBody = () => `<h3>Melden</h3>
  ${B.seg('fb-type', B.fb.type, [['Bug', 'Bug'], ['Idee', 'Idee']])}
  <textarea id="fb-text" rows="4" maxlength="600" placeholder="${B.fb.type === 'Bug' ? 'Beschrijf de bug' : 'Beschrijf het idee'}" aria-label="Beschrijving">${B.esc(B.fb.text)}</textarea>
  <a class="big" id="fb-go" data-act="fb-send" href="${B.esc(B.fbUrl())}" target="_blank" rel="noopener">Versturen</a>
  <p class="secnote">${/tally\.so/.test(B.FEEDBACK_URL) ? 'Opent het formulier, al ingevuld. Tik op versturen.' : B.FEEDBACK_URL ? 'De tekst wordt gekopieerd. Plak hem in het formulier en verstuur.' : 'Opent WhatsApp: stuur het naar Tjomme.'}</p>`;
B.fbLine = (app, version, ctx) => `[${B.fb.type} · ${app} ${version}] ${B.fb.text.trim()}${ctx ? ' (' + ctx + ')' : ''}`;
// Aanroepen vanuit de klik op de knop zelf: kopieert de tekst en zet de link, de browser opent hem.
B.fbSend = (el, app, version, ctx) => {
  if (!B.fb.text.trim()) { B.say('Vul eerst een beschrijving in.'); return false; }
  const line = B.fbLine(app, version, ctx);
  B.fbApp = { app, version, ctx: () => ctx || '' };
  el.href = B.fbUrl();
  if (B.FEEDBACK_URL && !/tally\.so/.test(B.FEEDBACK_URL)) { try { navigator.clipboard.writeText(line).catch(() => {}); } catch (e) {} B.say('Tekst gekopieerd. Plak hem in het formulier.', 4000); }
  B.fb.text = '';
  return true;
};
document.addEventListener('input', e => { if (e.target.id === 'fb-text') { B.fb.text = e.target.value; const a = document.getElementById('fb-go'); if (a) a.href = B.fbUrl(); } });

/* ---------- podium op de iPhone ----------
   De pagina scrolt nergens: alleen de inhoud (.schuif, .list) scrolt, over stilstaande golven.
   Safari (iOS 26) toont onder de klok en de werkbalk alleen echte pagina-inhoud, en maakt een balk effen zodra er een
   vast element (fixed, sticky) tegen de schermrand ligt. Daarom is de pagina op de iPhone aan beide kanten --r hoger dan
   het scherm en staan we in het midden: zo liggen de golven ook achter de balken. Zie .ios in boei.css. */
if (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
  const h = document.documentElement; h.classList.add('ios'); if (navigator.standalone) h.classList.add('app');
  const r = parseInt(getComputedStyle(h).getPropertyValue('--r'), 10);
  const typt = () => /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName); // dan schuift iOS zelf, voor het toetsenbord
  const midden = () => { if (!typt() && Math.abs(scrollY - r) > 1) scrollTo(0, r); };
  history.scrollRestoration = 'manual'; scrollTo(0, r);
  if (Math.abs(scrollY - r) > 1) h.classList.remove('ios'); // lukt het niet, dan gewoon schermvullend
  else {
    for (const e of ['scroll', 'resize', 'pageshow']) addEventListener(e, midden, { passive: true });
    addEventListener('focusout', () => setTimeout(midden, 60));
    // veld gekozen maar geen toetsenbord op het scherm: dan toch terug naar het midden
    addEventListener('focusin', () => setTimeout(() => { if (visualViewport.height > innerHeight - 100 && Math.abs(scrollY - r) > 1) scrollTo(0, r); }, 700));
  }
}

/* ---------- BOEI-golven ----------
   Seigaiha uit de BOEI-das: drie cirkels per schub, rij om rij half verschoven. Een lange deining rolt over het scherm.
   De videokaart tekent ze: elke schub is een vierkantje, de deining en de cirkels rekent de shader uit. golven(gl) maakt
   de tekenaar voor een WebGL-context; het scherm en het glas (zeeglas.js) hebben er elk een. Zonder WebGL blijft het navy. */
const SeaBg = (() => {
  const sea = document.getElementById('sea');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const VERT = `precision highp float;
attribute vec2 aPlek, aHoek; uniform vec2 uMaat, uFase; uniform float uR, uKant; varying vec2 vP; varying float vTop;
void main() {
  float th = 6.2832 * (aPlek.x / 60.0 + aPlek.y / 14.0) / uR - uFase.x, th2 = 6.2832 * 0.07 * (aPlek.x + aPlek.y) / uR - uFase.y;
  vec2 d = uR * vec2(0.1045 * cos(th) + 0.08 * cos(th2), -0.19 * sin(th) - 0.08 * sin(th2));
  vTop = max(0.0, 0.7 * sin(th) + 0.3 * sin(th2));
  vP = aHoek * 1.2;
  vec2 c = (aPlek + d + vP * uR) / uMaat * 2.0 - 1.0;
  gl_Position = vec4(c.x, c.y * uKant, 0.0, 1.0);
}`;
  const FRAG = `precision mediump float;
varying vec2 vP; varying float vTop; uniform float uZacht;
void main() {
  float d = length(vP), ring = min(abs(d - 1.0), min(abs(d - 0.6), abs(d - 0.2)));
  float lijn = 1.0 - smoothstep(0.07055 - uZacht, 0.07055 + uZacht, ring), a = 1.0 - smoothstep(1.07055 - uZacht, 1.07055 + uZacht, d);
  gl_FragColor = vec4(mix(vec3(0.0902, 0.1569, 0.2667), mix(vec3(0.1137, 0.1882, 0.3137), vec3(0.1294, 0.2118, 0.3490), vTop), lijn), 1.0) * a;
}`;
  function golven(gl) {
    const prog = gl.createProgram();
    for (const [soort, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const sh = gl.createShader(soort); gl.shaderSource(sh, code); gl.compileShader(sh); gl.attachShader(prog, sh); }
    gl.linkProgram(prog);
    const u = n => gl.getUniformLocation(prog, n), U = { maat: u('uMaat'), fase: u('uFase'), r: u('uR'), kant: u('uKant'), zacht: u('uZacht') };
    const plek = gl.getAttribLocation(prog, 'aPlek'), hoek = gl.getAttribLocation(prog, 'aHoek'), buf = gl.createBuffer();
    let W = 0, H = 0, R = 20, n = 0;
    // t in ms, w en h in CSS-pixels, dpr: pixels per CSS-pixel. kant -1: op zijn kop, voor een textuur.
    return (t, w, h, dpr, kant = 1) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      if (w !== W || h !== H) {
        W = w; H = h; R = Math.max(21, Math.min(40, W / (7 * 2.1411)));
        const xs = 2.1411 * R, ys = .5411 * R, v = [];
        for (let r = -3; r < Math.ceil(H / ys) + 6; r++) for (let c = -2; c < Math.ceil(W / xs) + 3; c++)
          for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]]) v.push(c * xs + (r & 1 ? xs / 2 : 0), r * ys, i, j);
        n = v.length / 4; gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
      }
      gl.useProgram(prog);
      gl.enableVertexAttribArray(plek); gl.vertexAttribPointer(plek, 2, gl.FLOAT, false, 16, 0);
      gl.enableVertexAttribArray(hoek); gl.vertexAttribPointer(hoek, 2, gl.FLOAT, false, 16, 8);
      gl.uniform2f(U.maat, W, H); gl.uniform2f(U.fase, t / 8500 % 1 * 6.2832, t / 5200 % 1 * 6.2832);
      gl.uniform1f(U.r, R); gl.uniform1f(U.kant, -kant); gl.uniform1f(U.zacht, .7 / (R * dpr));
      gl.viewport(0, 0, Math.round(W * dpr), Math.round(H * dpr));
      gl.clearColor(.0902, .1569, .2667, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.TRIANGLES, 0, n);
    };
  }
  // Dezelfde tekenaar als tekst, voor een worker: new Function(golven.bron)() geeft golven terug.
  golven.bron = `const VERT=${JSON.stringify(VERT)},FRAG=${JSON.stringify(FRAG)};return ${golven}`;
  const S = { W: 0, H: 0, dpr: 1, t: 0, vaart: 1, golven, start, stop, wek, pauseWhen: f => { paused = f; }, opStap: f => { stappen.push(f); } };
  const stappen = []; // opStap(f): f(t) na elke stap van de golven, voor wie meeloopt (het glas)
  let on = false, klok = 0, paused = () => false;
  let tijd = performance.now(), vorig = 0, vaart = 1, raak = 0; // tijd van de golven zelf: loopt trager en staat stil als niemand iets doet
  // Tekent op een canvas. Gebruikt niets van hierbuiten, want hij draait ook in de worker.
  const tekenaar = (doek, golven) => {
    const gl = doek.getContext('webgl', { alpha: false, antialias: false, depth: false });
    if (!gl) return () => {};
    let zet = golven(gl), laatst = null;
    doek.addEventListener('webglcontextlost', e => e.preventDefault()); // de telefoon ruimt soms op als de app weg is
    doek.addEventListener('webglcontextrestored', () => { zet = golven(gl); if (laatst) zet(...laatst); });
    return (...a) => {
      const w = Math.round(a[1] * a[3]), h = Math.round(a[2] * a[3]);
      if (doek.width !== w || doek.height !== h) { doek.width = w; doek.height = h; }
      laatst = a; zet(...a);
    };
  };
  // In een spel tekent een worker de golven, zodat de hoofddraad vrij blijft. Kan dat niet (Safari voor 17), dan doen we het
  // hier. Het startscherm (geen #app) doet het altijd hier: daar zijn de golven het eerste beeld, en zo staan ze er eerder.
  const teken = (() => {
    if (!document.getElementById('app') || !sea.transferControlToOffscreen || !new OffscreenCanvas(1, 1).getContext('webgl')) return tekenaar(sea, golven);
    const code = `const golven=(()=>{${golven.bron}})(),tekenaar=${tekenaar};let teken;onmessage=({data:d})=>{if(d.doek)teken=tekenaar(d.doek,golven);else teken(...d)}`;
    const w = new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' }))), doek = sea.transferControlToOffscreen();
    w.postMessage({ doek }, [doek]);
    return (...a) => w.postMessage(a);
  })();
  function size() { S.dpr = Math.min(2, window.devicePixelRatio || 1); S.W = sea.clientWidth; S.H = sea.clientHeight; }
  function draw(t) { S.t = t; if (S.W) teken(t, S.W, S.H, S.dpr); for (const f of stappen) f(t); }
  // Zo'n 20 stappen per seconde, op een klok: met requestAnimationFrame loopt de browser elk beeldje de hele pagina na.
  // Raakt niemand het scherm aan, dan komen de golven na 20 s in een paar tellen tot rust. wek() zet ze weer in beweging.
  function loop() {
    const nu = performance.now(), dt = Math.min(100, nu - vorig); vorig = nu; klok = setTimeout(loop, 48);
    if (document.hidden || paused()) return;
    vaart = Math.max(0, Math.min(1, vaart + (nu - raak < 20000 ? dt / 800 : -dt / 5000))); S.vaart = vaart;
    tijd += dt * vaart * vaart * (3 - 2 * vaart); draw(tijd);
    if (!vaart) { clearTimeout(klok); klok = 0; }
  }
  function wek() { raak = performance.now(); if (on && !klok) { vorig = raak; klok = setTimeout(loop, 48); } }
  function start() { sea.style.display = ''; size(); draw(tijd); if (!reduced && !on) { on = true; wek(); } startGlas(); }
  function stop() { on = false; clearTimeout(klok); klok = 0; sea.style.display = 'none'; }
  window.addEventListener('resize', () => { if (on || reduced) { size(); draw(tijd); } });
  return S;
})();
B.sea = SeaBg;

/* ---------- glas (Liquid Glass) ----------
   In het BOEI-thema krijgt <html> de class glas (zie boei.css) en breekt glaslaag.js de golven onder de onderdelen
   hieronder. Andere thema's (neutraal, Mexico) blijven zoals ze waren. Pagina's die het glas zelf regelen
   (de ontwerppagina's) zetten data-eigen-glas op <html>. */
const GLAS_KAART = {
  '.top .ic': 'rond',
  '.p, .shame': 'kaart',
  '.big:not(.hot,[disabled])': 'goud',
  '.hubpill, .ghost, .wasbtn, .endbtn, .addrow button': 'knop',
};
const html = document.documentElement, kitSrc = document.currentScript && document.currentScript.src;
const eigenGlas = html.hasAttribute('data-eigen-glas');
const glasThema = () => !html.dataset.skin || html.dataset.skin === 'boei';
const volgThema = () => html.classList.toggle('glas', !eigenGlas && glasThema());
volgThema();
new MutationObserver(volgThema).observe(html, { attributes: true, attributeFilter: ['data-skin'] });
let glasGestart = false;
// Het matglas van een menu: de videokaart maakt zijn programma pas als hij het voor het eerst tekent, en dan hapert de eerste
// tik. Daarom tekenen we na het eerste beeld even een piepklein, onzichtbaar stukje. Korter dan 1,5 s laten staan werkt niet altijd.
if (document.getElementById('app')) addEventListener('load', () => setTimeout(() => {
  const d = document.createElement('div'); d.className = 'proefglas'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = '<i></i><i></i>';
  document.body.appendChild(d); setTimeout(() => d.remove(), 1500);
}, 300));
function startGlas() {
  if (glasGestart || eigenGlas || !kitSrc) return;
  glasGestart = true;
  import(new URL('glaslaag.js', kitSrc).href).then(m => {
    const sea = document.getElementById('sea');
    B.glas = m.startGlas({ kaart: GLAS_KAART, buiten: '.sheet, .backdrop, .bakwrap, #toast', actief: () => glasThema() && sea.style.display !== 'none' });
  }).catch(e => { html.classList.add('geen-webgl'); console.warn('Glas niet geladen, matglas:', e); });
}
})();

/* ---------- echte 3D-stenen ----------
   Pagina's met een import map met data-dice laden dice3d.js: die tekent massieve stenen op de plek van de CSS-stenen.
   Lukt dat niet (geen WebGL, geen netwerk), dan blijven de CSS-stenen gewoon zichtbaar. */
if (document.querySelector('script[type="importmap"][data-dice]')) {
  import('./dice3d.js').then(m => { window.BOEI.dice3d = m.start(); }).catch(e => console.warn('3D-stenen niet geladen', e));
}
