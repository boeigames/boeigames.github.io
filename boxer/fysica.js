// BOXer: de natuurkunde van de stenen. Puur rekenwerk, geen three.js, draait ook in node.
// Eenheid = ribbe van een steen, y omhoog, +z naar de speler toe, vloer op y = 0.
// Een steen is een kubus van acht bolletjes op de hoeken: de ruimte ertussen klopt precies met afgeronde ribben.
// Elke stap: zwaartekracht, raakpunten zoeken, stootjes uitrekenen (sequentiele impulsen), verplaatsen.

export const BAK = { x: 4.3, z: 2.8, hoog: 1.1 };   // halve breedte, halve diepte, zichtbare wandhoogte
export const MIN_VEEG = 3;                          // eenheden/s: langzamer loslaten is geen worp
// Te hard: de kans dat er een steen uit de doos vliegt. Op gevoel gekozen: onder 75 nooit, vanaf 135 altijd (op een telefoon ongeveer 3000 en 5000 pixels per seconde).
export const uitKans = veeg => Math.max(0, Math.min(1, (veeg - 75) / 60));

const H = 1 / 240, RONDES = 8;
const G = 55;                                       // op gevoel: echt 16 mm klein zou niet te volgen zijn
const R = 0.14, K = 0.5 - R;                        // straal van een hoek, en waar het bolletje zit
const IT = 1 / 0.155;                               // 1 / traagheid (massa 1); voor een kubus in elke richting gelijk
const STOF = {                                      // stuit, wrijving
  vloer: { e: 0.38, mu: 0.52 },
  wand: { e: 0.58, mu: 0.12 },
  steen: { e: 0.5, mu: 0.12 },
};
const STUIT_VANAF = 1.6;                            // zachter neerkomen stuit niet: zo dooft het uit zonder trillen
const ROLWEERSTAND = 0.02;                          // vilt geeft mee en remt het rollen
const PLAFOND = 8;                                  // sneller omhoog dan dit dooft uit: de bak is laag, een steen hoort er niet boven te vliegen
const AFRONDEN = 10;                                // stapjes om de laatste fractie van een graad recht te trekken

/* ---------- vectoren en quaternionen ---------- */
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const kruis = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const min = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const maal = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const lengte = a => Math.sqrt(dot(a, a));
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
const qmaal = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qom = q => [-q[0], -q[1], -q[2], q[3]];
const qnorm = q => { const l = 1 / Math.hypot(q[0], q[1], q[2], q[3]); return [q[0] * l, q[1] * l, q[2] * l, q[3] * l]; };
const qmix = (a, b, t) => {
  const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -t : t;
  return qnorm([0, 1, 2, 3].map(i => a[i] * (1 - t) + b[i] * s));
};
const omAs = (as, hoek) => { const s = Math.sin(hoek / 2); return [as[0] * s, as[1] * s, as[2] * s, Math.cos(hoek / 2)]; };
// de drie assen van de steen in de wereld
const assen = ([x, y, z, w]) => [
  [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)],
  [2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)],
  [2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)]];

/* ---------- ogen ---------- */
const VLAK = { 1: [0, 1, 0], 6: [0, -1, 0], 3: [1, 0, 0], 4: [-1, 0, 0], 2: [0, 0, 1], 5: [0, 0, -1] };
const OGEN = [[3, 4], [1, 6], [2, 5]];              // per as: plus, min
const W = Math.SQRT1_2;
const NAAR_BOVEN = { 1: [0, 0, 0, 1], 6: [1, 0, 0, 0], 3: [0, 0, W, W], 4: [0, 0, -W, W], 2: [-W, 0, 0, W], 5: [W, 0, 0, W] };

export function boven(q) {
  const h = assen(q).map(a => a[1]);
  const i = [0, 1, 2].reduce((m, j) => Math.abs(h[j]) > Math.abs(h[m]) ? j : m, 0);
  return OGEN[i][h[i] > 0 ? 0 : 1];
}
export const standVoor = (ogen, draai = 0) => qmaal(omAs([0, 1, 0], draai), NAAR_BOVEN[ogen]);
// Een draai om achter een stand te zetten (q * wissel): waar eerst "van" lag, ligt dan "naar". De kubus zelf blijft precies liggen,
// dus een worp die op "van" eindigt loopt met q * wissel(van, naar) dezelfde baan en eindigt op "naar".
export const wissel = (van, naar) => qmaal(qom(NAAR_BOVEN[van]), NAAR_BOVEN[naar]);

// De 24 manieren om een kubus in zijn eigen vorm terug te leggen. We rekenen altijd met dezelfde van de 24,
// zodat de ogen geen enkele invloed op de baan hebben (en andersom).
const KUBUS = [];
for (const kop of [1, 2, 3, 4, 5, 6]) for (let k = 0; k < 4; k++) KUBUS.push(standVoor(kop, k * Math.PI / 2));
function kaal(q) {
  let best = null, om = null;
  for (const s of KUBUS) {
    let o = qmaal(q, s);
    const i = [3, 0, 1, 2].find(j => Math.abs(o[j]) > 1e-7);
    if (o[i] < 0) o = o.map(x => -x);
    const j = best ? [3, 0, 1, 2].find(n => Math.abs(o[n] - best[n]) > 1e-7) : 3;
    if (!best || (j !== undefined && o[j] > best[j])) { best = o; om = qom(s); }
  }
  return { o: qnorm(best.map(x => Math.round(x * 1e9) / 1e9)), om };
}

/* ---------- raakpunten ---------- */
const HOEK = [];
for (const x of [-K, K]) for (const y of [-K, K]) for (const z of [-K, K]) HOEK.push([x, y, z]);
const RIB = [];
HOEK.forEach((a, i) => HOEK.forEach((b, j) => { if (j > i && lengte(min(a, b)) < 2 * K + 0.01) RIB.push([i, j]); }));

function ververs(s) {
  s.as = assen(s.o);
  const [a, b, c] = s.as;
  s.hoek = HOEK.map(h => [0, 1, 2].map(i => a[i] * h[0] + b[i] * h[1] + c[i] * h[2]));   // vanaf het midden
}
// a raakt b (of de bak, dan is b null). n wijst naar a, p is de plek, ruimte < 0 is al in elkaar.
const punt = (a, b, wat, n, p, ruimte) => ({ a, b, wat, n, ra: min(p, a.p), rb: b && min(p, b.p), p, ruimte });

function metBak(s, bak, marge, uit) {
  for (const h of s.hoek) {
    const x = s.p[0] + h[0], y = s.p[1] + h[1], z = s.p[2] + h[2];
    if (y - R < marge) uit.push(punt(s, null, 'vloer', [0, 1, 0], [x, y - R, z], y - R));
    for (const k of [-1, 1]) {
      const rx = bak.x - k * x - R, rz = bak.z - k * z - R;
      if (rx < marge) uit.push(punt(s, null, 'wand', [-k, 0, 0], [x + k * R, y, z], rx));
      if (rz < marge) uit.push(punt(s, null, 'wand', [0, 0, -k], [x, y, z + k * R], rz));
    }
  }
}
function metSteen(a, b, marge, uit) {
  if (lengte(min(a.p, b.p)) > 1.55 + marge) return;
  const zet = (pa, pb, ab) => {                     // twee plekken op de kernen, met R eromheen
    const l = lengte(ab);
    if (l > 1e-6 && l - 2 * R < marge) uit.push(punt(a, b, 'steen', maal(ab, 1 / l), maal([pa[0] + pb[0], pa[1] + pb[1], pa[2] + pb[2]], 0.5), l - 2 * R));
  };
  for (const [s, t, om] of [[a, b, 1], [b, a, -1]]) for (const h of s.hoek) {   // hoek tegen vlak
    const p = [s.p[0] + h[0], s.p[1] + h[1], s.p[2] + h[2]], d = min(p, t.p);
    const l = t.as.map(as => dot(as, d)), c = l.map(x => klem(x, -K, K));
    const o = [0, 1, 2].map(i => t.p[i] + t.as[0][i] * c[0] + t.as[1][i] * c[1] + t.as[2][i] * c[2]);
    if (om > 0) zet(p, o, min(p, o)); else zet(o, p, min(o, p));
  }
  const wereld = s => s.hoek.map(h => [s.p[0] + h[0], s.p[1] + h[1], s.p[2] + h[2]]);
  const pa = wereld(a), pb = wereld(b), LL = 4 * K * K;
  for (const [i, j] of RIB) for (const [k, l] of RIB) {                          // ribbe tegen ribbe
    const u = min(pa[j], pa[i]), v = min(pb[l], pb[k]), r = min(pa[i], pb[k]);
    const uv = dot(u, v), ur = dot(u, r), vr = dot(v, r), n = LL * LL - uv * uv;
    if (n < 1e-4) continue;
    const s = (uv * vr - ur * LL) / n, t = (LL * vr - uv * ur) / n;
    if (s <= 0 || s >= 1 || t <= 0 || t >= 1) continue;
    const x = [0, 1, 2].map(m => pa[i][m] + u[m] * s), y = [0, 1, 2].map(m => pb[k][m] + v[m] * t);
    zet(x, y, min(x, y));
  }
}

/* ---------- stootjes ---------- */
// Een rij = een richting waarlangs een raakpunt duwt: ar en br zijn de hefbomen.
function rij(c, d) {
  const ar = kruis(c.ra, d), br = c.b && kruis(c.rb, d);
  return { d, ar, br, k: 1 / (1 + IT * dot(ar, ar) + (br ? 1 + IT * dot(br, br) : 0)), j: 0 };
}
const vaart = (c, r) => dot(c.a.v, r.d) + dot(c.a.w, r.ar) - (c.b ? dot(c.b.v, r.d) + dot(c.b.w, r.br) : 0);
function stoot(c, r, j) {
  const { a, b } = c;
  for (let i = 0; i < 3; i++) {
    a.v[i] += r.d[i] * j; a.w[i] += r.ar[i] * j * IT;
    if (b) { b.v[i] -= r.d[i] * j; b.w[i] -= r.br[i] * j * IT; }
  }
}
function losOp(raak) {
  for (const c of raak) {
    const { e, mu } = STOF[c.wat], n = c.n;
    c.N = rij(c, n);
    const t = Math.abs(n[1]) > 0.7 ? kruis(n, [1, 0, 0]) : kruis(n, [0, 1, 0]), t1 = maal(t, 1 / lengte(t));
    c.T = rij(c, t1); c.U = rij(c, kruis(n, t1));
    c.v0 = vaart(c, c.N);
    // Nog lucht ertussen: niet verder dan dat naar elkaar toe. Raak met vaart: terugstuiten.
    c.doel = -Math.max(0, c.ruimte) / H;
    if (c.v0 < c.doel && c.v0 < -STUIT_VANAF) c.doel = -e * c.v0;
    c.mu = Math.min(mu, c.a.glad, c.b ? c.b.glad : 1);
  }
  for (let ronde = 0; ronde < RONDES; ronde++) for (const c of raak) {
    const { N, T, U } = c;
    const j = Math.max(0, N.j + (c.doel - vaart(c, N)) * N.k);
    stoot(c, N, j - N.j); N.j = j;
    let x = T.j - vaart(c, T) * T.k, y = U.j - vaart(c, U) * U.k;
    const l = Math.hypot(x, y), m = c.mu * N.j;
    if (l > m) { x *= m / l; y *= m / l; }
    stoot(c, T, x - T.j); T.j = x;
    stoot(c, U, y - U.j); U.j = y;
  }
}

/* ---------- de worp ---------- */
export function maakWorp(begin, { bak = BAK } = {}) {
  const lijf = begin.map(s => ({ p: [...s.p], v: [...s.v], w: [...s.w], ...kaal(qnorm(s.q)), glad: 1, traag: 0, duw: 0, keer: 0 }));
  let rest = 0, stil = 0, slot = 0;
  lijf.forEach(ververs);
  uitElkaar();
  const worp = { stenen: lijf.map(s => ({ p: [...s.p], q: qmaal(s.o, s.om), v: [...s.v], w: [...s.w] })), klaar: false, t: 0, botsingen: [], stap };

  // Begint een steen in de wand, de vloer of de andere steen, dan eerst los.
  function uitElkaar() {
    const binnen = s => {
      const r = i => R + Math.max(...s.hoek.map(h => h[i]));                     // hoe ver hij uitsteekt
      s.p = [klem(s.p[0], r(0) - bak.x, bak.x - r(0)), Math.max(s.p[1], r(1)), klem(s.p[2], r(2) - bak.z, bak.z - r(2))];
    };
    lijf.forEach(binnen);
    if (lijf.length < 2) return;
    const [a, b] = lijf;
    for (let i = 0; i < 80; i++) {
      const raak = []; metSteen(a, b, 0, raak);
      if (!raak.length && lengte(min(a.p, b.p)) > 0.9) break;
      const d = min(b.p, a.p), l = lengte(d), n = l > 0.01 ? maal(d, 1 / l) : [1, 0, 0];
      for (let k = 0; k < 3; k++) { a.p[k] -= n[k] * 0.03; b.p[k] += n[k] * 0.03; }
      lijf.forEach(binnen);
    }
  }
  const plat = s => s.p[1] < 0.52 && Math.max(...s.as.map(a => Math.abs(a[1]))) > 0.99995;   // binnen 0.6 graad

  // Blijft een steen scheef hangen (tegen de wand, op de andere), dan wordt hij glad en krijgt hij een zetje van zijn steun af.
  // Ligt hij op de andere steen, dan schuift die de andere kant op: anders kan hij klem zitten tussen steen en wand.
  function zetje(s, i, raak) {
    s.traag = !plat(s) && lengte(s.v) < 0.5 && lengte(s.w) < 1 ? s.traag + 1 : 0;
    if (s.traag > 28 && !s.duw) {
      let x = 0, z = 0;
      for (const c of raak) if (c.wat !== 'vloer' && c.N.j > 0) {
        if (c.a !== s && c.b !== s) continue;
        const k = c.a === s ? 1 : -1;
        x += c.n[0] * k; z += c.n[2] * k;
        if (!c.b) continue;
        const o = c.a === s ? c.b : c.a, d = min(s.p, o.p), l = Math.hypot(d[0], d[2]);
        x += d[0]; z += d[2];
        if (l > 0.05) { o.kant = [-d[0] / l, -d[2] / l]; o.duw = 36; }
      }
      let l = Math.hypot(x, z);
      if (l < 0.05) { x = s.v[0] * 9; z = s.v[2] * 9; l = Math.hypot(x, z); }      // geen steun: de kant op waar hij al heen valt
      if (l < 0.05) { const h = s.p[0] * 91.7 + s.p[2] * 57.3 + i * 2.4 + s.keer; x = Math.cos(h); z = Math.sin(h); l = 1; }
      s.kant = [x / l, z / l]; s.duw = 36; s.keer++;
    }
    s.glad = s.duw ? 0.06 : 1;
    if (!s.duw) return;
    s.duw--;
    const f = Math.min(3, 0.6 + 0.4 * s.keer) * 14 * H;
    s.v[0] += s.kant[0] * f; s.v[2] += s.kant[1] * f;
    s.w[0] += s.kant[1] * f; s.w[2] -= s.kant[0] * f;                           // en het kantelt mee die kant op
  }

  function tik() {
    worp.t += H;
    for (const s of lijf) {
      if (s.v[1] > PLAFOND) s.v[1] = PLAFOND + (s.v[1] - PLAFOND) * 0.8;
      s.v[1] -= G * H;
    }
    const raak = [], bereik = s => (lengte(s.v) + lengte(s.w) * 0.77) * H + 0.02;
    for (const s of lijf) metBak(s, bak, bereik(s), raak);
    if (lijf.length > 1) metSteen(lijf[0], lijf[1], bereik(lijf[0]) + bereik(lijf[1]), raak);
    losOp(raak);
    lijf.forEach((s, i) => {
      let druk = 0;
      for (const c of raak) if (c.a === s && c.wat === 'vloer') druk += c.N.j;
      const w = lengte(s.w), rem = w > 0 ? Math.max(0, 1 - ROLWEERSTAND * druk * IT / w) : 1;
      s.w = maal(s.w, rem);
      zetje(s, i, raak);
      for (let k = 0; k < 3; k++) s.p[k] += s.v[k] * H;
      const h = lengte(s.w) * H;
      if (h > 1e-9) s.o = qnorm(qmaal(omAs(maal(s.w, H / h), h), s.o));
    });
    for (const c of raak) if (c.ruimte < -0.002) {                              // toch iets in elkaar: zachtjes eruit
      const d = 0.1 * (-0.002 - c.ruimte) * (c.b ? 0.5 : 1);
      for (let k = 0; k < 3; k++) { c.a.p[k] += c.n[k] * d; if (c.b) c.b.p[k] -= c.n[k] * d; }
    }
    lijf.forEach(ververs);
    meld(raak);
    stil = lijf.every(s => plat(s) && lengte(s.v) < 0.12 && lengte(s.w) < 0.25) ? stil + 1 : 0;
    if (stil > 8) for (const s of lijf) {                                       // klaar: het laatste beetje recht
      const i = [0, 1, 2].reduce((m, j) => Math.abs(s.as[j][1]) > Math.abs(s.as[m][1]) ? j : m, 0), op = maal(s.as[i], Math.sign(s.as[i][1]));
      const as = kruis(op, [0, 1, 0]);
      s.van = { o: s.o, y: s.p[1] }; s.recht = qnorm(qmaal(qnorm([...as, 1 + op[1]]), s.o));
      s.v = [0, 0, 0]; s.w = [0, 0, 0]; slot = AFRONDEN;
    }
  }
  function rondAf() {
    worp.t += H; slot--;
    const t = 1 - slot / AFRONDEN;
    for (const s of lijf) { s.o = qmix(s.van.o, s.recht, t); s.p[1] = s.van.y + (0.5 - s.van.y) * t; }
    if (!slot) worp.klaar = true;
  }
  // Per steen en per soort hooguit een botsing per tik, de hardste. kracht 0..1.
  function meld(raak) {
    const hard = {};
    for (const c of raak) if (c.N.j > 0 && c.v0 < -STUIT_VANAF) {
      const id = lijf.indexOf(c.a) + c.wat;
      if (!hard[id] || c.v0 < hard[id].v0) hard[id] = c;
    }
    for (const c of Object.values(hard)) worp.botsingen.push({ kracht: Math.min(1, -c.v0 / 22), wat: c.wat, p: [...c.p] });
  }

  function stap(dt) {
    worp.botsingen = [];
    if (worp.klaar) return worp;
    rest += Math.min(dt, 0.1);
    while (rest >= H - 1e-9 && !worp.klaar) {
      rest -= H;
      for (const s of lijf) s.vorig = { p: [...s.p], v: [...s.v], w: [...s.w], o: s.o };
      if (slot) rondAf(); else tik();
    }
    // Wat je ziet ligt tussen de laatste twee tikken in, zodat het op elk scherm vloeiend loopt.
    const f = worp.klaar ? 1 : klem(rest / H, 0, 1);
    lijf.forEach((s, i) => {
      const u = worp.stenen[i], van = s.vorig || s;
      for (const wat of ['p', 'v', 'w']) for (let k = 0; k < 3; k++) u[wat][k] = van[wat][k] + (s[wat][k] - van[wat][k]) * f;
      u.q = qmaal(f === 1 ? s.o : qmix(van.o, s.o, f), s.om);
    });
    return worp;
  }
  return worp;
}

/* ---------- van veeg naar worp ---------- */
// Een willekeurige stand, elke stand even waarschijnlijk. Wie zelf een stand (q) aan uitVeeg geeft, moet die hier vandaan hebben:
// pak je een steen op, laat hem dan in de hand hierheen draaien. Van een vaste stand (altijd 6 boven) is een worp niet eerlijk,
// zeker een zachte niet: hij maakt maar een paar slagen en dan telt mee hoe hij begon.
export function handStand(rnd = Math.random) {
  const u = rnd(), a = rnd() * 2 * Math.PI, b = rnd() * 2 * Math.PI, r = Math.sqrt(1 - u), s = Math.sqrt(u);
  return [r * Math.sin(a), r * Math.cos(a), s * Math.sin(b), s * Math.cos(b)];
}
export function uitVeeg({ van, v, krul = 0, q, p }, n, rnd = Math.random, { bak = BAK } = {}) {
  const veeg = Math.hypot(v[0], v[1]), ruis = a => (rnd() * 2 - 1) * a;
  const d = veeg > 1e-6 ? [v[0] / veeg, v[1] / veeg] : [0, -1];
  // Een vinger haalt veel meer dan een steen aankan: zacht blijft zacht, hard loopt naar een plafond.
  const kracht = 5 + 21 * (1 - Math.exp(-Math.max(0, veeg - MIN_VEEG) / 24));
  const k = klem(krul, -12, 12), breed = (n - 1) * 0.75, ruim = [bak.x - 0.8, bak.z - 0.8];
  const m = [0, 1].map(i => { const r = ruim[i] - breed * Math.abs(d[1 - i]); return klem(van[i], -r, r); });   // samen binnen de bak
  return Array.from({ length: n }, (_, i) => {
    const naast = (i - (n - 1) / 2) * 1.5;                                      // twee stenen naast elkaar, dwars op de veeg
    const hoek = ruis(0.07) + naast * 0.03, c = Math.cos(hoek), s = Math.sin(hoek);
    const vx = (d[0] * c - d[1] * s) * kracht * (1 + ruis(0.07)), vz = (d[0] * s + d[1] * c) * kracht * (1 + ruis(0.07));
    const rol = 1.6 + ruis(0.25), los = 3 + 0.2 * kracht;           // vooruit rollen: om de as dwars op de vaart, plus wat eigen draai
    const plek = p && p[i] ? [...p[i]] : [m[0] - d[1] * naast, 1.15 + ruis(0.1) + i * 0.12, m[1] + d[0] * naast];
    plek[0] = klem(plek[0], -ruim[0], ruim[0]); plek[2] = klem(plek[2], -ruim[1], ruim[1]);
    return {
      p: plek,
      q: q && q[i] ? [...q[i]] : handStand(rnd),
      v: [vx, 0.5 + ruis(0.8), vz],
      w: [vz * rol + ruis(los), k + ruis(los), -vx * rol + ruis(los)],
    };
  });
}
