// BOXer: de doos. Volledig procedureel opgebouwd in three.js, geen modelbestanden of plaatjes van buiten.
// Notenhout met vingerlassen, een messing stang met negen klepjes, navy vilt met golven en een gouden boei.
// Je pakt de stenen met je vinger, veegt en laat los: vanaf dat moment rekent fysica.js de worp uit.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { steenmaker } from '../dice3d.js';
import { adem, af, laatVallen, losBijWeg, omgeving, schaduwMesh, vraagAan, warm } from '../bouw3d.js';
import { BAK, MIN_VEEG, boven, handStand, maakWorp, standVoor, uitKans, uitVeeg, wissel } from './fysica.js';

/* ---------- maten (eenheid = een steen) ---------- */
const WAND = 0.34, ONDER = -0.3;                     // dikte van het hout, onderkant van de doos
const RAND = BAK.hoog - 0.2;                          // bovenkant van de voor- en zijkant: laag, zodat je ook vooraan de ogen ziet
const KL = 1.6, KD = 0.2, STEEK = 2 * BAK.x / 9;      // klepje: lengte, dikte, hart op hart
const KB = STEEK - 0.075;                             // klepje: breedte
const AS = { y: BAK.hoog + KD / 2 + 0.02, z: -BAK.z - KL - 0.07 };   // de stang
const ACHTEROVER = 0.7, OPEN = Math.PI / 2 + ACHTEROVER;             // 0 = plat naar voren, OPEN = tegen de achterwand
const STEUN = 1.28;                                   // zo ver van de stang raakt een open klepje de achterwand
const ACHTER = { y: AS.y + STEUN * Math.cos(ACHTEROVER) - KD / 2 * Math.sin(ACHTEROVER), z: AS.z - STEUN * Math.sin(ACHTEROVER) - KD / 2 * Math.cos(ACHTEROVER) };
const X = BAK.x + WAND, VOOR = BAK.z + WAND, EIND = ACHTER.z - WAND;  // buitenmaten
const HAND = 1.45;                                    // zo hoog zweven de stenen in je hand
const klem = THREE.MathUtils.clamp, glijd = THREE.MathUtils.smoothstep;

/* ---------- texturen ----------
   Hout en vilt rekent de videokaart een keer uit; daarna staan ze op een gewoon canvas, zodat ze blijven als de context wegvalt. */
const RUIS = `precision highp float; precision highp sampler3D; varying vec2 vUv; uniform sampler3D uRuis; uniform vec2 uMaat;
float n(vec3 x){ vec3 i = floor(x), f = fract(x); return texture(uRuis, (i + f * f * (3.0 - 2.0 * f) + .5) / 64.0).r; }
float f4(vec3 p){ return .6 * n(p) + .27 * n(p * 2.6 + 7.1) + .13 * n(p * 6.3 + 3.7); }`;
// Hout als blok: jaarringen om een hart, langs de draad (x) uitgerekt. Een plank is een snede door dat blok, dus de vlammen kloppen.
// uKlep 0: vier stroken onder elkaar, elk een andere snede: breed gevlamd, half recht, recht en kops (y in eenheden).
// uKlep 1: twintig losse plankjes voor de klepjes.
const STROOK = { vlam: 0, half: 1.9, recht: 3.2, kops: 3.8 }, PLANK = [10, 5];
const HOUT = RUIS + `
uniform vec3 uDiep, uMidden, uLicht; uniform float uRing, uTeken, uPorie, uKlep, uVezel, uWolk;
void main(){ vec2 v = vUv * uMaat; float kops = (1.0 - uKlep) * step(3.8, v.y); vec3 p;
  if (uKlep > .5) { vec2 k = floor(v / vec2(1.7, .95)); p = vec3(v.x + k.y * 9.0, v.y - k.y * .95 - .1 - .7 * n(vec3(k, 1.0) * 1.37), .3 + .6 * n(vec3(k, 4.0) * 2.31)); }
  else p = v.y < 1.9 ? vec3(v.x, v.y - .95, .42) : v.y < 3.2 ? vec3(v.x + 20.0, v.y - 2.1, .85) : v.y < 3.8 ? vec3(v.x + 40.0, .5, v.y - 1.9) : vec3(3.0, v.y - 4.2, v.x - 5.0);
  vec2 r = p.yz + .55 * vec2(f4(p * vec3(.2, .45, .45)) - .5, f4(p * vec3(.2, .45, .45) + 31.0) - .5);
  float d = length(r) + .035 * (f4(p * vec3(.8, 3.0, 3.0) + 11.0) - .5), t = d * uRing, f = fract(t);
  float ring = smoothstep(.0, .84, f) * (1.0 - smoothstep(.88, 1.0, f)) * (.35 + .9 * n(vec3(floor(t) * 1.71, 2.5, 5.5)));
  vec3 langs = mix(vec3(2.0, 62.0, 62.0), vec3(60.0), kops);
  float l = .58 - uTeken * ring + uVezel * (.3 * (n(p * langs) - .5) + .2 * (n(p * langs * 2.1 + 9.0) - .5)) + uWolk * .6 * (f4(p * vec3(.3, .9, .9) + 50.0) - .5);
  vec3 k = l < .5 ? mix(uDiep, uMidden, clamp(l * 2.0, 0.0, 1.0)) : mix(uMidden, uLicht, clamp(l * 2.0 - 1.0, 0.0, 1.0));
  float gat = smoothstep(.72, .88, n(p * mix(vec3(1.5, 46.0, 46.0), vec3(38.0), kops) + 90.0));
  gl_FragColor = vec4(k * (1.0 - uPorie * gat) * (1.0 - .22 * kops), 1.0); }`;
// Vilt: navy, met de golven van de achtergrond erin geweven en donkerder langs de wanden.
const VILT = RUIS + `
float golf(vec2 p){ float R = .62, xs = 2.1411 * R, ys = .5411 * R, uit = 0.0;
  for (int r = 0; r < 5; r++) { float rij = floor(p.y / ys) - 1.0 + float(r), x0 = mod(rij, 2.0) * xs * .5;   // de voorste schub wint
    float d = length(p - vec2(x0 + xs * floor((p.x - x0) / xs + .5), rij * ys)) / R;
    if (d < 1.07) { uit = 1.0 - smoothstep(.05, .1, min(abs(d - 1.0), min(abs(d - .6), abs(d - .2)))); break; } }
  return uit; }
void main(){ vec2 p = (vUv - .5) * uMaat;
  float vezel = n(vec3(p * vec2(30.0, 52.0) + 6.0 * f4(vec3(p * 3.0, 1.0)), 2.0)), fijn = n(vec3(p * 71.0, 30.0)), wolk = f4(vec3(p * 1.3, 9.0));
  vec3 k = mix(vec3(.108, .186, .322), vec3(.150, .246, .404), golf(p + vec2(0.0, 20.0)));
  k *= .84 + .24 * (vezel - .5) + .3 * (fijn - .5) + .32 * wolk;
  vec2 rand = uMaat * .5 - abs(p); float ao = (1.0 - .5 * exp(-rand.x * 3.4)) * (1.0 - .5 * exp(-rand.y * 3.4));
  gl_FragColor = vec4(k * ao, 1.0); }`;

function boeiPad(x, cx, cy, R, r, wat) {              // de boei uit het logo, in dunne lijnen
  if (wat === 'vlak') for (const m of [45, 135, 225, 315]) {
    const a = (m - 22.5) * Math.PI / 180, b = (m + 22.5) * Math.PI / 180;
    x.beginPath(); x.arc(cx, cy, R, a, b); x.arc(cx, cy, r, b, a, true); x.closePath(); x.fill();
  } else {
    for (const s of [R, r]) { x.beginPath(); x.arc(cx, cy, s, 0, Math.PI * 2); x.stroke(); }
    for (let k = 0; k < 8; k++) { const a = (22.5 + 45 * k) * Math.PI / 180; x.beginPath(); x.moveTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); x.lineTo(cx + R * Math.cos(a), cy + R * Math.sin(a)); x.stroke(); }
  }
}

export async function createDoos(canvas, opts = {}) {
  const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const staat = losBijWeg(laatVallen(renderer));
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  let geladen = !document.fonts;                      // de letters voor de klepjes: meestal zijn ze er voor we gaan tekenen
  const letters = geladen ? null : Promise.all([document.fonts.load("500 100px 'Bodoni Moda'", '123456789'), document.fonts.load("600 74px 'Cormorant Garamond'", 'BOEI')]).then(() => { geladen = true; });
  renderer.debug.checkShaderErrors = false;           // navragen houdt de pagina op
  await adem();

  const scene = new THREE.Scene(); let M = null;
  let gewild = false, raf = 0, vorige = 0, om = false, vuil = true;   // voor de tekenlus onderaan
  const licht = () => { const o = omgeving(renderer); scene.environment = o.textuur; if (M) { M.hout.envMap = M.vilt.envMap = scene.environment; } return o.klaar; };
  const camera = new THREE.PerspectiveCamera(10, 1, 20, 160);

  /* ---------- licht ---------- */
  scene.environmentIntensity = 0.5;
  scene.add(new THREE.HemisphereLight(0xeaf1ff, 0x3a2a20, 0.5));
  const key = new THREE.DirectionalLight(0xfff0dc, 2.7);
  key.position.set(-5.5, 13, 3.5); key.target.position.set(0, 0, -1.2);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -6.6, right: 6.6, top: 6.4, bottom: -6.4, near: 4, far: 24 });
  key.shadow.bias = -0.0007; key.shadow.normalBias = 0.025;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xb4d0ff, 0.7); rim.position.set(6, 5, -7); scene.add(rim);

  /* ---------- materialen ----------
     De canvassen zijn nog leeg: zo kan de videokaart vast aan de programma's beginnen terwijl wij ze vullen. */
  const vel = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const tex = (c, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const plankC = vel(2048, 1024), esC = vel(2048, 1024), viltC = vel(1024, Math.round(1024 * BAK.z / BAK.x));
  const plankT = tex(plankC); plankT.wrapS = THREE.MirroredRepeatWrapping;
  const viltT = tex(viltC);
  // Klepjes: een vel met boven negen voorkanten (cijfer), daaronder negen achterkanten, en stroken voor de zijkant en het messing.
  const VEL = { w: 2048, h: 1024, k: 224, l: 416 };
  const velC = vel(VEL.w, VEL.h), glansC = vel(VEL.w / 2, VEL.h / 2);   // groen = ruw, blauw = metaal
  const velT = tex(velC), glansT = tex(glansC, false);
  M = {
    hout: new THREE.MeshPhysicalMaterial({ map: plankT, bumpMap: plankT, bumpScale: 0.4, roughness: 0.6, specularIntensity: 0.6, clearcoat: 0.3, clearcoatRoughness: 0.3, envMapIntensity: 0.34 }),
    klep: new THREE.MeshPhysicalMaterial({ map: velT, metalnessMap: glansT, roughnessMap: glansT, metalness: 1, roughness: 1, specularIntensity: 0.3 }),
    klepAan: new THREE.MeshPhysicalMaterial({ map: velT, metalnessMap: glansT, roughnessMap: glansT, metalness: 1, roughness: 1, specularIntensity: 0.3, color: new THREE.Color(1.5, 1.2, 0.62) }),   // het klepje dat je aanwijst
    messing: new THREE.MeshStandardMaterial({ color: 0xdda94c, metalness: 1, roughness: 0.3 }),
    vilt: new THREE.MeshPhysicalMaterial({ map: viltT, bumpMap: viltT, bumpScale: 1.4, roughness: 1, sheen: 0.35, sheenRoughness: 0.6, sheenColor: new THREE.Color(0x4a6da8), envMapIntensity: 0.4 })
  };
  const lichtKlaar = licht(), vorm0 = new THREE.BufferGeometry();
  await vraagAan(renderer, [M.hout, M.vilt, M.klep, M.messing].map(m => new THREE.Mesh(vorm0, m)), scene, camera);
  await vraagAan(renderer, [schaduwMesh(vorm0), schaduwMesh(vorm0, { map: plankT })], scene, camera, new THREE.WebGLRenderTarget(1, 1));

  /* ---------- texturen bakken ----------
     Loopt naast het maken van de vormen: zolang de videokaart nog bezig is, rekenen wij daaraan door. */
  const texturen = (async () => {
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), platteCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const ruis = new THREE.Data3DTexture(new Uint8Array(64 ** 3), 64, 64, 64); ruis.format = THREE.RedFormat; ruis.minFilter = ruis.magFilter = THREE.LinearFilter; ruis.wrapS = ruis.wrapT = ruis.wrapR = THREE.RepeatWrapping; ruis.unpackAlignment = 1;
  quad.frustumCulled = false;
  const verf = frag => new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: frag, uniforms: { uRuis: { value: ruis } }, depthTest: false });
  function bak(mat, c, u) {
    for (const k in u) mat.uniforms[k] = { value: u[k] };
    quad.material = mat; renderer.setViewport(0, 0, c.width, c.height); renderer.render(quad, platteCam);
    c.getContext('2d').drawImage(canvas, 0, canvas.height - c.height, c.width, c.height, 0, 0, c.width, c.height); return adem();
  }
  const kleur = s => new THREE.Color().setStyle(s, THREE.LinearSRGBColorSpace);     // zo blijven het de getallen uit de kleurcode
  const NOTEN = { uDiep: kleur('#4a2c19'), uMidden: kleur('#6b4429'), uLicht: kleur('#875a38'), uRing: 7.5, uTeken: 0.14, uPorie: 0.1, uVezel: 0.35, uWolk: 0.5 };   // rustige nerf: het hout mag niet afleiden
  const ESDOORN = { uDiep: kleur('#a8713a'), uMidden: kleur('#cf9c5e'), uLicht: kleur('#e8c188'), uRing: 8, uTeken: 0.34, uPorie: 0.1, uVezel: 0.6, uWolk: 0.6 };
  const houtVerf = verf(HOUT), viltVerf = verf(VILT);
  await vraagAan(renderer, [houtVerf, viltVerf].map(m => new THREE.Mesh(quad.geometry, m)), quad, platteCam);
  await af(renderer);
  { const d = ruis.image.data; let s = 9; for (let i = 0; i < d.length; i++) { s = (s * 48271) % 2147483647; d[i] = s >> 11; if (!(i & 32767)) await adem(); } ruis.needsUpdate = true; }
  renderer.setPixelRatio(1); renderer.setSize(2048, 1024, false); await adem();
  await bak(houtVerf, plankC, { uMaat: new THREE.Vector2(...PLANK), uKlep: 0, ...NOTEN });
  await bak(houtVerf, esC, { uMaat: new THREE.Vector2(8.5, 3.8), uKlep: 1, ...ESDOORN });
  await bak(viltVerf, viltC, { uMaat: new THREE.Vector2(2 * BAK.x, 2 * BAK.z) });
  houtVerf.dispose(); viltVerf.dispose(); ruis.dispose(); quad.geometry.dispose();
  renderer.setSize(64, 64, false); renderer.setPixelRatio(DPR);
  canvas.addEventListener('webglcontextrestored', () => { licht().then(wek); });       // de telefoon ruimt soms op als de app weg is

  // Vilt: de gouden boei in het midden, als een geborduurde lijn.
  { const x = viltC.getContext('2d'), s = viltC.width / (2 * BAK.x), cx = viltC.width / 2, cy = viltC.height / 2;
    x.fillStyle = 'rgba(222,178,96,.13)'; boeiPad(x, cx, cy, 1.62 * s, 0.93 * s, 'vlak');
    x.strokeStyle = 'rgba(8,16,34,.5)'; x.lineWidth = 0.075 * s; boeiPad(x, cx, cy + 0.015 * s, 1.62 * s, 0.93 * s);
    x.strokeStyle = '#dba94f'; x.lineWidth = 0.045 * s; boeiPad(x, cx, cy, 1.62 * s, 0.93 * s);
    x.globalAlpha = 0.35; x.strokeStyle = '#6b4c1c'; x.setLineDash([0.012 * s, 0.05 * s]); boeiPad(x, cx, cy, 1.62 * s, 0.93 * s); }

  async function tekenVel() {
    const x = velC.getContext('2d'), g = glansC.getContext('2d'), S = VEL.k / KB, { k: B, l: L } = VEL;
    g.setTransform(0.5, 0, 0, 0.5, 0, 0); g.fillStyle = 'rgb(0,150,0)'; g.fillRect(0, 0, VEL.w, VEL.h);
    const GOUD = '#e2b65e', beide = f => { x.fillStyle = x.strokeStyle = GOUD; f(x); g.fillStyle = g.strokeStyle = 'rgb(0,72,255)'; f(g); };
    // Elk klepje krijgt zijn eigen stuk hout, met de draad in de lengte.
    const plank = (bron, x0, y0, i, sx, sy, sw, sh) => { x.save(); x.translate(x0, y0); x.rotate(Math.PI / 2); x.scale(1, i % 2 ? 1 : -1); x.drawImage(bron, sx, sy, sw, sh, 0, i % 2 ? -B : 0, L, B); x.restore(); };
    const font = document.fonts && document.fonts.check("500 100px 'Bodoni Moda'") ? "500 100px 'Bodoni Moda'" : '700 100px Georgia, serif';
    for (let i = 0; i < 9; i++) {
      await adem(); const x0 = i * B, c = x0 + B / 2, sx = esC.width / 8.5, sy = esC.height / 3.8;
      plank(esC, x0, 0, i, (i % 5) * 1.7 * sx, Math.floor(i / 5) * 0.95 * sy + 4, 1.68 * sx, 0.9 * sy);
      plank(plankC, x0, L, i, (0.3 + i * 0.93) * plankC.width / PLANK[0], (PLANK[1] - 0.85 - (i % 3 ? STROOK.half + 0.2 : STROOK.vlam + 0.5)) / PLANK[1] * plankC.height, 1.6 * plankC.width / PLANK[0], 0.85 * plankC.height / PLANK[1]);
      x.fillStyle = 'rgba(12,8,8,.34)'; x.fillRect(x0, L, B, L);                                // de blinde kant iets donkerder
      // voorkant: een dun messing biesje en het ingelegde cijfer
      beide(z => { z.lineWidth = 0.022 * S; z.beginPath(); z.roundRect(x0 + 0.085 * S, 0.09 * S, B - 0.17 * S, L - 0.18 * S, 0.07 * S); z.stroke(); });
      for (const z of [x, g]) { z.font = font; z.textAlign = 'center'; z.textBaseline = 'alphabetic'; }
      const m = x.measureText(String(i + 1)), hoog = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, breed = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      const s = Math.min(1.04 * S / hoog, 0.62 * S / breed * 1.04);
      const cijfer = (z, dx, dy, vul, lijn, dik) => { z.save(); z.translate(c + dx, L / 2 + dy); z.scale(s, s); z.translate((m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
        z.lineJoin = 'round'; if (dik) { z.strokeStyle = lijn; z.lineWidth = dik * S / s; z.strokeText(i + 1, 0, 0); } if (vul) { z.fillStyle = vul; z.fillText(i + 1, 0, 0); } z.restore(); };
      cijfer(x, 0, 0.012 * S, null, 'rgba(255,240,208,.55)', 0.075);                               // lichte onderrand: het cijfer ligt in het hout
      cijfer(x, 0, -0.008 * S, null, 'rgba(66,34,12,.75)', 0.065);
      cijfer(x, 0, 0, '#0f1c36', '#0f1c36', 0.036); cijfer(g, 0, 0, 'rgb(0,200,0)', 'rgb(0,200,0)', 0.036);
      // achterkant: een klein gouden boeitje
      beide(z => { z.lineWidth = 0.026 * S; boeiPad(z, c, L * 1.5, 0.17 * S, 0.095 * S); boeiPad(z, c, L * 1.5, 0.17 * S, 0.095 * S, 'vlak'); });
    }
    x.drawImage(plankC, 0, (PLANK[1] - 0.55 - STROOK.recht) / PLANK[1] * plankC.height, 1500, 0.55 * plankC.height / PLANK[1], 0, 2 * L, 1500, VEL.h - 2 * L);
    beide(z => z.fillRect(1600, 2 * L + 10, 448, VEL.h - 2 * L - 10));
    // naamplaatje: gegraveerd messing
    x.save(); x.translate(1720 + 160, 2 * L + 96); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = "600 74px 'Cormorant Garamond', Georgia, serif";
    x.strokeStyle = 'rgba(60,34,6,.7)'; x.lineWidth = 3; x.beginPath(); x.roundRect(-148, -40, 296, 80, 10); x.stroke(); if ('letterSpacing' in x) x.letterSpacing = '14px';
    x.fillStyle = '#2c1a06'; x.fillText('BOEI', 7, 5); x.restore();
    velT.needsUpdate = glansT.needsUpdate = true;
  }
  const goed = geladen; await tekenVel();
  if (!goed) letters.then(tekenVel).then(() => wek()).catch(() => {});
  })();                                               // einde texturen

  /* ---------- vormen ---------- */
  // Losse vormen tot een maken: scheelt de videokaart tientallen opdrachten per beeldje.
  function samen(gs) {
    const uit = new THREE.BufferGeometry();
    gs = gs.map(g => g.index ? g.toNonIndexed() : g);
    for (const [naam, n] of [['position', 3], ['normal', 3], ['uv', 2]]) {
      const a = new Float32Array(gs.reduce((s, g) => s + g.attributes.position.count * n, 0)); let i = 0;
      for (const g of gs) { a.set(g.attributes[naam].array, i); i += g.attributes[naam].array.length; }
      uit.setAttribute(naam, new THREE.BufferAttribute(a, n));
    }
    return uit;
  }
  // Uitgetrokken vormen krijgen vlakke kantjes; hier maken we de normalen glad waar de hoek klein is.
  function glad(g, grens = 0.6) {
    g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals();
    const p = g.attributes.position, n = g.attributes.normal, bij = new Map(), c = Math.cos(grens), uit = new Float32Array(n.array.length);
    const r = v => Math.round(v * 2000) + 65536, sleutel = i => (r(p.getX(i)) * 131072 + r(p.getY(i))) * 131072 + r(p.getZ(i));
    for (let i = 0; i < p.count; i++) { const s = sleutel(i), l = bij.get(s); l ? l.push(i) : bij.set(s, [i]); }
    const a = new THREE.Vector3(), b = new THREE.Vector3(), t = new THREE.Vector3();
    for (const buur of bij.values()) for (const i of buur) { a.fromBufferAttribute(n, i); t.set(0, 0, 0); for (const j of buur) { b.fromBufferAttribute(n, j); if (a.dot(b) > c) t.add(b); } t.normalize().toArray(uit, i * 3); }
    n.array.set(uit); return g;
  }
  // Legt het hout op een vorm: draad = de as waar de nerf langs loopt. De koppen krijgen kops hout.
  let schuif = 0;
  function nerf(g, draad, strook = 'half') {
    g = g.index ? g.toNonIndexed() : g;
    const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2), v = new THREE.Vector3(), m = new THREE.Vector3();
    g.computeBoundingBox(); const b = g.boundingBox, in0 = (schuif = (schuif + 0.618) % 1) * Math.max(0, PLANK[0] - b.max[draad] + b.min[draad]);   // elke plank een ander stuk
    for (let i = 0; i < p.count; i += 3) {
      m.set(0, 0, 0); for (let k = 0; k < 3; k++) m.add(v.fromBufferAttribute(n, i + k)); m.normalize();
      if (Math.abs(m[draad]) < 0.95) m[draad] = 0;     // kops hout alleen waar de plank echt is afgezaagd, niet op een schuine kant
      const as = ['x', 'y', 'z'].reduce((a, c) => Math.abs(m[c]) > Math.abs(m[a]) + 1e-4 ? c : a, 'x');
      for (let k = 0; k < 3; k++) {
        v.fromBufferAttribute(p, i + k); let s, t;
        if (as === draad) { const [a, c] = ['x', 'y', 'z'].filter(q => q !== draad); s = v[c] - b.min[c] + in0; t = STROOK.kops + 0.08 + (v[a] - b.min[a]) % 1.1; }
        else { const dw = ['x', 'y', 'z'].find(q => q !== draad && q !== as); s = v[draad] - b.min[draad] + in0; t = STROOK[strook] + 0.04 + Math.min(v[dw] - b.min[dw], 1.82); }
        uv[(i + k) * 2] = s / PLANK[0]; uv[(i + k) * 2 + 1] = t / PLANK[1];
      }
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
  }
  const blok = (w, h, d, r, x, y, z) => new RoundedBoxGeometry(w, h, d, 3, r).translate(x, y, z);
  const root = new THREE.Group(); scene.add(root);
  const zet = (g, m, werp = true, ontvang = true) => { const o = new THREE.Mesh(g, m); o.castShadow = werp; o.receiveShadow = ontvang; root.add(o); return o; };

  /* ---------- de doos ---------- */
  const TOP = ACHTER.y, LAS = 0.13;                   // bovenkant achterwand, ronding van de staande hoeken
  {
    const delen = [], bij = async (maak, ...hoe) => { await adem(); const g = maak(); await adem(); delen.push(nerf(g, ...hoe)); };
    await bij(() => blok(2 * X - 2 * LAS, RAND - ONDER, WAND, 0.05, 0, (RAND + ONDER) / 2, VOOR - WAND / 2), 'x', 'half');
    await bij(() => blok(2 * X - 2 * LAS, TOP - ONDER, WAND, 0.05, 0, (TOP + ONDER) / 2, EIND + WAND / 2), 'x', 'half');
    // Zijkant: laag langs het vilt, met een golf omhoog naar de achterwand.
    const vorm = new THREE.Shape(), r = 0.05, z0 = VOOR - LAS - r, z1 = EIND + LAS + r, zt = -BAK.z + 0.25, zh = AS.z - 0.1;
    vorm.moveTo(z0, ONDER + r); vorm.lineTo(z0, RAND - r); vorm.lineTo(zt, RAND - r);
    vorm.bezierCurveTo(zt - 0.95, RAND - r, zh + 0.85, TOP - r, zh, TOP - r);
    vorm.lineTo(z1, TOP - r); vorm.lineTo(z1, ONDER + r); vorm.closePath();
    for (const k of [-1, 1]) {
      await adem(); const g = new THREE.ExtrudeGeometry(vorm, { depth: WAND - 2 * r, bevelThickness: r, bevelSize: r, bevelSegments: 4, curveSegments: 26 });
      g.applyMatrix4(new THREE.Matrix4().set(0, 0, -1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1)).translate(k > 0 ? X - r : -BAK.x - r, 0, 0);
      await adem(); const h = glad(g); await adem(); delen.push(nerf(h, 'z', 'half'));
    }
    // Vingerlassen: om en om een vinger van de ene en van de andere plank.
    for (const kx of [-1, 1]) for (const [zk, top, n] of [[1, RAND, 5], [-1, TOP, 7]]) {
      const h = (top - ONDER) / n, b = 0.018, u = 0.004, s = new THREE.Shape(), a = WAND / 2 + u - b, q = LAS;
      s.moveTo(-a, -a); s.lineTo(a, -a); s.lineTo(a, a - q); s.absarc(a - q, a - q, q, 0, Math.PI / 2); s.lineTo(-a, a); s.closePath();
      await adem(); const g = glad(new THREE.ExtrudeGeometry(s, { depth: h - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 10 }).rotateX(-Math.PI / 2));   // ronde hoek op +x, -z
      for (let i = 0; i < n; i++) {
        await adem(); const v = g.clone(); if (zk > 0) v.rotateY(-Math.PI / 2); if (kx < 0) v.rotateY(zk > 0 ? -Math.PI / 2 : Math.PI / 2);
        v.translate(kx * (X - WAND / 2), ONDER + i * h + b + (i === n - 1 ? u : 0), zk > 0 ? VOOR - WAND / 2 : EIND + WAND / 2);
        delen.push(nerf(v, i % 2 ? 'x' : 'z', 'recht'));
      }
    }
    await bij(() => blok(2 * BAK.x + 0.04, 0.3, -BAK.z - ACHTER.z + 0.04, 0.045, 0, BAK.hoog - 0.15, (-BAK.z + ACHTER.z) / 2), 'x', 'vlam');   // het dek
    delen.push(nerf(new THREE.BoxGeometry(2 * BAK.x + 0.1, BAK.hoog, 0.2).translate(0, BAK.hoog / 2 - 0.1, -BAK.z - 0.12), 'x', 'half'));
    delen.push(nerf(new THREE.BoxGeometry(2 * X - 0.3, 0.2, VOOR - EIND - 0.3).translate(0, -0.12, (VOOR + EIND) / 2), 'x', 'vlam'));
    await adem(); zet(samen(delen), M.hout); await adem();
  }
  zet(new THREE.PlaneGeometry(2 * BAK.x, 2 * BAK.z).rotateX(-Math.PI / 2), M.vilt, false);

  /* ---------- messing: stang, doppen, biesje op de rand, naamplaatje ---------- */
  {
    const delen = [new THREE.CylinderGeometry(0.066, 0.066, 2 * X + 0.05, 20).rotateZ(Math.PI / 2).translate(0, AS.y, AS.z)];
    for (const k of [-1, 1]) {
      delen.push(new THREE.CylinderGeometry(0.15, 0.17, 0.05, 28).rotateZ(-k * Math.PI / 2).translate(k * (X + 0.02), AS.y, AS.z));
      delen.push(new THREE.SphereGeometry(0.1, 20, 12).scale(0.6, 1, 1).translate(k * (X + 0.05), AS.y, AS.z));
      delen.push(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 28).rotateZ(Math.PI / 2).translate(k * (BAK.x - 0.01), AS.y, AS.z));
      delen.push(new THREE.BoxGeometry(0.05, 0.012, VOOR + BAK.z - 0.2 - WAND / 2).translate(k * (X - WAND / 2), RAND + 0.002, (VOOR - WAND / 2 - BAK.z + 0.2) / 2));
    }
    delen.push(new THREE.BoxGeometry(2 * X - WAND + 0.05, 0.012, 0.05).translate(0, RAND + 0.002, VOOR - WAND / 2));
    zet(samen(delen), M.messing); await adem();
    await adem(); const g = blok(1.76, 0.5, 0.05, 0.022, 0, (RAND + ONDER) / 2, VOOR + 0.012), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (1880 + p.getX(i) / 1.76 * 310) / VEL.w, 1 - (2 * VEL.l + 96 - (p.getY(i) - (RAND + ONDER) / 2) / 0.5 * 92) / VEL.h);
    zet(g, M.klep);
  }

  /* ---------- klepjes ---------- */
  const kleppen = [];
  await adem();
  {
    const RK = 0.115, T0 = 0.15, lijf = blok(KB, KD, KL - T0, 0.045, 0, 0, (KL + T0) / 2);
    await adem(); const scharnier = samen([-1, 1].map(k => new THREE.CylinderGeometry(RK, RK, 0.2, 20).rotateZ(Math.PI / 2).translate(k * (KB / 2 - 0.13), 0, 0)).concat([-1, 1].map(k => new THREE.BoxGeometry(0.2, 0.07, 0.16).translate(k * (KB / 2 - 0.13), 0, 0.12))));
    const m = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i < 9; i++) {
      await adem(); const g = samen([lijf, scharnier]), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, nl = lijf.attributes.position.count;
      for (let j = 0; j < p.count; j += 3) {
        m.set(0, 0, 0); for (let k = 0; k < 3; k++) m.add(v.fromBufferAttribute(n, j + k)); m.normalize();
        for (let k = 0; k < 3; k++) {
          v.fromBufferAttribute(p, j + k); let a, b;
          const u = (v.x + KB / 2) / KB, t = klem((v.z - T0) / (KL - T0), 0, 1);
          if (j >= nl) { a = 1620 + 60 * u; b = 2 * VEL.l + 90; }                                         // messing
          else if (m.y < -0.6) { a = (i + u) * VEL.k; b = (1 - t) * VEL.l; }                              // cijfer: boven = van de stang af
          else if (m.y > 0.6) { a = (i + u) * VEL.k; b = (1 + t) * VEL.l; }
          else { a = 60 + i * 90 + 300 * (Math.abs(m.x) > 0.5 ? t : u); b = 2 * VEL.l + 30 + 60 * (v.y / KD + 0.5) + i * 8; }
          uv.setXY(j + k, a / VEL.w, 1 - b / VEL.h);
        }
      }
      const o = zet(g, M.klep); o.position.set((i - 4) * STEEK, AS.y, AS.z);
      kleppen.push({ o, n: i + 1, th: OPEN, v: 0, open: true, wacht: 0, rust: true, druk: 0 });
    }
  }
  const zetKlep = k => { k.o.rotation.x = -k.th; };
  kleppen.forEach(zetKlep);
  const TREK = 62;                                    // zo hard valt een klepje om (rad/s2)
  function stapKlep(k, dt) {
    if (k.druk !== k.drukDoel) { k.druk += (k.drukDoel - k.druk) * Math.min(1, dt * 26); if (Math.abs(k.druk - k.drukDoel) < 0.002) k.druk = k.drukDoel; k.o.rotation.x = -k.th + (k.open ? k.druk : -k.druk); }
    if (k.rust) return;
    if ((k.wacht -= dt) > 0) return;
    for (let s = 0, h = dt / 5; s < 5; s++) {
      k.v += (k.open ? 0.8 : -1) * TREK * h; k.th += k.v * h;
      const stoot = k.open ? k.th > OPEN : k.th < 0;
      if (!stoot) continue;
      const hard = Math.abs(k.v); k.th = k.open ? OPEN : 0;
      if (hard > 2) tik(Math.min(1, hard / 16) * (k.open ? 0.6 : 1), 'klep', k.n);
      k.v *= k.open ? -0.2 : -0.27;
      if (Math.abs(k.v) < 1.1) { k.v = 0; k.rust = true; break; }
    }
    zetKlep(k);
  }
  kleppen.forEach(k => { k.drukDoel = 0; });

  /* ---------- stenen ---------- */
  // Vlakken zoals fysica.js ze telt: +y = 1, +x = 3, +z = 2.
  const maakSteen = steenmaker(renderer, () => wek(), { 1: 'rotateX(90deg)', 6: 'rotateX(-90deg)', 3: 'rotateY(90deg)', 4: 'rotateY(-90deg)', 2: 'rotateY(0deg)', 5: 'rotateY(180deg)' });
  const vlekT = (() => {                              // zachte contactschaduw
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.shadowColor = '#000'; x.shadowBlur = 26; x.shadowOffsetX = 256; x.fillStyle = '#000'; x.beginPath(); x.roundRect(34 - 256, 34, 60, 60, 12); x.fill(); x.fill();
    return new THREE.CanvasTexture(c);
  })();
  await adem();
  const steenDelen = [];                              // per materiaal een vorm; beide stenen gebruiken dezelfde
  {
    const los = maakSteen(), per = new Map(); los.updateMatrixWorld(true);
    for (const m of los.children) { if (!m.visible || m === los.userData.een[0]) continue; await adem(); const l = per.get(m.material) || []; l.push((m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix)); per.set(m.material, l); }
    los.children[0].material.color.set(0xf6e8cc);     // onder dit licht blijft hij zo even crème als in Mexxer
    for (const [mat, gs] of per) { await adem(); const g = samen(gs); g.computeBoundingSphere(); steenDelen.push([g, mat]); }
  }
  const stenen = [0, 1].map(() => {
    const g = new THREE.Group();
    steenDelen.forEach(([vorm, mat], i) => { const m = new THREE.Mesh(vorm, mat); m.castShadow = !i; m.receiveShadow = true; g.add(m); });
    const vlek = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: vlekT, transparent: true, depthWrite: false, toneMapped: false }));
    vlek.position.y = 0.008; vlek.renderOrder = -1; root.add(g, vlek); g.visible = vlek.visible = false;
    return { g, vlek, p: new THREE.Vector3(), q: new THREE.Quaternion(), v: new THREE.Vector3(), w: new THREE.Vector3(), s: 0, sDoel: 0, naar: null };
  });
  const as1 = new THREE.Vector3(), q1 = new THREE.Quaternion();
  function toonSteen(s) {
    s.g.visible = s.vlek.visible = s.s > 0.01; if (!s.g.visible) return;
    if (Math.abs(s.p.x) > BAK.x) s.vlek.visible = false;   // buiten de doos ligt geen vilt
    s.g.position.copy(s.p); s.g.quaternion.copy(s.q); s.g.scale.setScalar(s.s);
    // De vlek draait mee met de steen en wordt wijder en lichter als hij loskomt.
    const los = Math.max(0, s.p.y - 0.5), dik = Math.min(1, los * 0.9);
    let hoek = 0, plat0 = 2; for (const [x, y, z] of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) { as1.set(x, y, z).applyQuaternion(s.q); if (Math.abs(as1.y) < plat0) { plat0 = Math.abs(as1.y); hoek = Math.atan2(-as1.z, as1.x); } }
    s.vlek.position.set(s.p.x + los * 0.12, 0.008, s.p.z - los * 0.03); s.vlek.rotation.y = hoek; s.vlek.scale.setScalar((1.06 + los * 0.35) * s.s);
    s.vlek.material.opacity = 0.62 * (1 - 0.72 * dik) * s.s;
  }

  await adem();
  /* ---------- schaduw op de golven ---------- */
  {
    const bw = X + 1.2, bd = (VOOR - EIND) / 2 + 1.2, c = document.createElement('canvas'), s = 26; c.width = Math.round(bw * 2 * s); c.height = Math.round(bd * 2 * s);
    const x = c.getContext('2d'); x.shadowColor = '#000'; x.shadowBlur = 1.0 * s; x.shadowOffsetX = 2000; x.fillStyle = '#000'; x.fillRect(1.1 * s - 2000, 1.1 * s, c.width - 2.2 * s, c.height - 2.2 * s);
    // Loopt weg naar de rand van het canvas: daar mag nooit een harde streep staan.
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: new THREE.CanvasTexture(c) }, maat: { value: new THREE.Vector2(1, 1) }, k: { value: 0.62 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform sampler2D t; uniform vec2 maat; uniform float k; varying vec2 vUv; void main(){ vec2 r = min(gl_FragCoord.xy, maat - gl_FragCoord.xy); gl_FragColor = vec4(.015, .03, .07, texture2D(t, vUv).a * k * smoothstep(0.0, 26.0, r.x) * smoothstep(0.0, 26.0, r.y)); }' });
    const o = new THREE.Mesh(new THREE.PlaneGeometry(2 * bw, 2 * bd).rotateX(-Math.PI / 2), m); o.position.set(0.15, ONDER - 0.3, (VOOR + EIND) / 2 + 0.22); o.renderOrder = -3; scene.add(o); scene.userData.grond = o;
  }

  /* ---------- het spoor van je vinger ---------- */
  const NS = 34, spoor = { ps: [], g: new THREE.BufferGeometry() };
  spoor.g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NS * 6), 3)); spoor.g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NS * 8), 4));
  { const ix = []; for (let i = 0; i < NS - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); spoor.g.setIndex(ix); }
  spoor.m = new THREE.Mesh(spoor.g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, blending: THREE.AdditiveBlending }));
  spoor.m.frustumCulled = false; spoor.m.visible = false; spoor.m.renderOrder = -1; root.add(spoor.m);
  const GOUD = new THREE.Color(0xe8a63c), DUUR = 420;
  function tekenSpoor(nu) {
    const ps = spoor.ps; while (ps.length && nu - ps[0].t > DUUR) ps.shift();
    spoor.m.visible = ps.length > 2; if (!spoor.m.visible) return;
    const P = spoor.g.attributes.position, C = spoor.g.attributes.color, N = Math.min(NS, ps.length);
    for (let i = 0; i < N; i++) {
      const j = ps.length - N + i, a = ps[Math.max(0, j - 1)], b = ps[Math.min(ps.length - 1, j + 1)], c = ps[j], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, u = i / (N - 1);
      const d = 0.015 + 0.2 * u * u * Math.sqrt(Math.max(0, 1 - u ** 8)) * klem(c.v / 40, 0.15, 1), nx = -(b.z - a.z) / l * d, nz = (b.x - a.x) / l * d, op = (1 - (nu - c.t) / DUUR) * u * klem(c.v / 14, 0, 0.8);
      P.setXYZ(i * 2, c.x + nx, 0.02, c.z + nz); P.setXYZ(i * 2 + 1, c.x - nx, 0.02, c.z - nz);
      for (const k of [0, 1]) C.setXYZW(i * 2 + k, GOUD.r, GOUD.g, GOUD.b, Math.max(0, op));
    }
    P.needsUpdate = C.needsUpdate = true; spoor.g.setDrawRange(0, (N - 1) * 6);
  }

  /* ---------- feest ---------- */
  const feestje = { t: -1, ring: null, snip: null, ds: [] };
  {
    feestje.ring = new THREE.Mesh(new THREE.RingGeometry(0.93, 1.62, 64).rotateX(-Math.PI / 2).translate(0, 0.012, 0), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    feestje.snip = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.17, 0.26), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, metalness: 0.75, roughness: 0.3 }), 90);
    for (let i = 0; i < 90; i++) feestje.snip.setColorAt(i, new THREE.Color([0xe8b850, 0xfff3d6, 0xc8a25a, 0xf6d488][i % 4]));
    feestje.snip.frustumCulled = false; feestje.ring.visible = feestje.snip.visible = false; feestje.ring.renderOrder = -1; root.add(feestje.ring, feestje.snip);
  }
  const mx = new THREE.Matrix4(), een = new THREE.Vector3();
  function stapFeest(dt) {
    if (feestje.t < 0) return;
    const t0 = feestje.t, t = feestje.t += dt;
    // Twee keer een golf over de dichte klepjes.
    if (!rustig) for (const start of [0, 0.75]) kleppen.forEach((k, i) => { const w = start + i * 0.05; if (t0 <= w && t > w && !k.open && !(k.v > 0)) { k.v = 9; k.rust = false; k.wacht = 0; } });
    feestje.ring.visible = t < 2.4; feestje.ring.material.opacity = 0.42 * Math.max(0, Math.sin(Math.min(1, t / 2.4) * Math.PI)) * (0.7 + 0.3 * Math.sin(t * 13));
    feestje.snip.visible = !rustig;
    let levend = t < 2.4;
    if (!rustig) feestje.ds.forEach((d, i) => {
      d.v.y -= 21 * dt; d.v.multiplyScalar(1 - 1.5 * dt); d.p.addScaledVector(d.v, dt); d.e.x += d.d.x * dt; d.e.y += d.d.y * dt;
      if (d.p.y < 0.04) { d.p.y = 0.04; d.v.set(0, 0, 0); d.d.set(0, 0, 0); d.e.x = Math.PI / 2; }
      const s = glijd(t, 0, 0.06) * (1 - glijd(t, 1.9 + (i % 9) * 0.08, 2.5 + (i % 9) * 0.08)); if (s > 0) levend = true;
      feestje.snip.setMatrixAt(i, mx.compose(d.p, q1.setFromEuler(d.e), een.setScalar(Math.max(s, 0.0001))));
    });
    feestje.snip.instanceMatrix.needsUpdate = true;
    if (!levend) { feestje.t = -1; feestje.ring.visible = feestje.snip.visible = false; }
  }

  /* ---------- camera ----------
     De camera zoekt zelf de afstand waarop de hele doos (met open klepjes) net past, op elke maat. */
  const PUNT = [];
  { const top = [AS.y + KL * Math.cos(ACHTEROVER) + 0.08, AS.z - KL * Math.sin(ACHTEROVER) + 0.05];
    for (const k of [-1, 1]) PUNT.push([k * (X + 0.08), ONDER, VOOR], [k * X, RAND, VOOR], [k * (X + 0.08), ONDER, EIND], [k * X, TOP, EIND], [k * (X + 0.1), AS.y, AS.z], [k * (BAK.x - 0.04), ...top]); }
  const PV = PUNT.map(p => new THREE.Vector3(...p));
  const STAND = { cover: { yaw: 0.5, pitch: 0.62 }, game: { yaw: 0, pitch: 1.1 } };
  const zicht = { yaw: 0, pitch: 1.1, t: 1, van: null, stand: 'game' };
  let W = 400, H = 400;
  const rechts = new THREE.Vector3(), omhoog = new THREE.Vector3(), kijk = new THREE.Vector3(), doel = new THREE.Vector3(), d1 = new THREE.Vector3();
  function pas(yaw, pitch) {
    const m = zicht.stand === 'cover' ? [14, 10, 14, 16] : [3, 4, 3, 10], th = Math.tan(camera.fov * Math.PI / 360), bx = th * W / H;   // links, boven, rechts, onder in pixels
    const x0 = -1 + 2 * m[0] / W, x1 = 1 - 2 * m[2] / W, y0 = -1 + 2 * m[3] / H, y1 = 1 - 2 * m[1] / H;
    kijk.set(Math.cos(pitch) * Math.sin(yaw), Math.sin(pitch), Math.cos(pitch) * Math.cos(yaw));
    rechts.set(Math.cos(yaw), 0, -Math.sin(yaw)); omhoog.crossVectors(kijk, rechts);
    let D = 60; doel.set(0, 0.5, -1.4);
    for (let i = 0; i < 7; i++) {
      let l = 9, r = -9, o = 9, b = -9;
      for (const p of PV) { d1.subVectors(p, doel); const z = D - d1.dot(kijk), x = d1.dot(rechts) / (z * bx), y = d1.dot(omhoog) / (z * th); l = Math.min(l, x); r = Math.max(r, x); o = Math.min(o, y); b = Math.max(b, y); }
      D *= Math.max((r - l) / (x1 - x0), (b - o) / (y1 - y0));
      doel.addScaledVector(rechts, ((l + r) / 2 - (x0 + x1) / 2) * D * bx).addScaledVector(omhoog, ((o + b) / 2 - (y0 + y1) / 2) * D * th);
    }
    camera.position.copy(doel).addScaledVector(kijk, D); camera.up.copy(omhoog); camera.lookAt(doel); camera.updateMatrixWorld();
    return D;
  }
  // Speelstand: zo steil mogelijk, tenzij schuiner de doos echt groter in beeld brengt (een laag, breed vak).
  function kiesHoek() {
    let best = 1.12, d = 1e9;
    for (let p = 1.12; p >= 0.76; p -= 0.02) { const D = pas(0, p); if (D < d * 0.985) { d = D; best = p; } }
    STAND.game.pitch = best;
  }
  function plaatsCamera(t = 0) {
    const s = STAND[zicht.stand]; let yaw = s.yaw, pitch = s.pitch;
    if (zicht.van) { const u = zicht.t * zicht.t * (3 - 2 * zicht.t); yaw = zicht.van.yaw + (yaw - zicht.van.yaw) * u; pitch = zicht.van.pitch + (pitch - zicht.van.pitch) * u; }
    zicht.yaw = yaw; zicht.pitch = pitch;
    if (deint()) { root.rotation.set(0.012 * Math.sin(t * 0.8 + 1), 0.05 * Math.sin(t * 0.32), 0.012 * Math.sin(t * 0.63)); root.position.y = 0.05 * Math.sin(t * 0.9); } else { root.rotation.set(0, 0, 0); root.position.y = 0; }
    pas(yaw, pitch);
  }
  // Op het beginscherm deint de doos. Raakt niemand het scherm aan, dan komt hij na 20 s tot rust, net als de golven.
  let deining = 0, deinVaart = 1, raak = performance.now();
  const deint = () => zicht.stand === 'cover' && !rustig;
  addEventListener('pointerdown', () => { raak = performance.now(); if (deint()) wek(); }, { passive: true });
  function resize() {
    const r = canvas.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
    W = r.width; H = r.height; renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    scene.userData.grond.material.uniforms.maat.value.set(W * DPR, H * DPR); kiesHoek();
  }

  /* ---------- toestand ---------- */
  let klaar = 0;                                      // zoveel stenen liggen klaar om te gooien
  let worp = null, wn = 0, stem = null, hand = null;  // stem: afgesproken uitkomst (tests)
  let spelOpen = [1, 2, 3, 4, 5, 6, 7, 8, 9], spelLigt = [], laatsteTik = {};
  const nuMs = () => performance.now();
  function tik(kracht, wat, n) {                       // uitgedund: het uitrollen is stil, en zacht vlak na een andere telt niet
    const t = nuMs(), l = laatsteTik[wat]; if (kracht < 0.12 || (l && t - l.t < (kracht < 0.3 ? 110 : 45) && kracht < l.k * 1.6)) return;
    laatsteTik[wat] = { t, k: kracht }; opts.onTik && opts.onTik(kracht, wat, n);
  }
  const plekKlaar = (i, n) => [n === 1 ? 0 : i ? 0.82 : -0.82, 0.5, BAK.z - 1.3], DRAAI = [0.16, -0.22];
  const RUST = [[-0.95, 0.5, 0.1], [0.95, 0.5, -0.35]];
  const quat = a => new THREE.Quaternion(a[0], a[1], a[2], a[3]);
  const lijst = q => [q.x, q.y, q.z, q.w];
  const ogen = s => boven(lijst(s.q));
  // Dichtstbijzijnde stand met dezelfde ogen boven, ongeveer op "draai".
  function platte(q, o, draai) { let best = null, d = -1; for (let k = 0; k < 4; k++) { const c = quat(standVoor(o, draai + k * Math.PI / 2)), e = Math.abs(c.dot(q)); if (e > d) { d = e; best = c; } } return best; }
  function leg(s, p, q, duur = 0.42) {                // schuift met een boogje naar zijn plek
    if (rustig) duur = 0.16;
    s.naar = { p0: s.p.clone(), q0: s.q.clone(), p: new THREE.Vector3(...p), q, t: 0, duur, hoog: Math.min(0.9, 0.25 + 0.25 * s.p.distanceTo(as1.set(...p))) };
  }
  function direct(s, p, q) { s.naar = null; s.p.set(...p); s.q.copy(q); s.v.set(0, 0, 0); s.w.set(0, 0, 0); s.s = s.sDoel = 1; toonSteen(s); }
  function weg(s, meteen) { s.sDoel = 0; if (meteen) { s.s = 0; s.naar = null; toonSteen(s); } }

  function legKlaar(n) {
    for (let i = 0; i < 2; i++) {
      const s = stenen[i];
      if (i >= n) { weg(s); continue; }
      const p = plekKlaar(i, n);
      if (s.s < 0.05) { const o = n === 1 ? 6 : [6, 5][i]; s.p.set(p[0], 2.4, p[2]); s.q.copy(quat(standVoor(o, DRAAI[i] - 0.8))); s.s = 0.05; }
      s.sDoel = 1; leg(s, p, platte(s.q, ogen(s), DRAAI[i]));
    }
  }

  /* ---------- in de hand ---------- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), vlak = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  function opVlak(cx, cy, hoogte) {
    const r = canvas.getBoundingClientRect(); ndc.set((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2);
    ray.setFromCamera(ndc, camera); vlak.constant = -hoogte; return ray.ray.intersectPlane(vlak, new THREE.Vector3());
  }
  const rnd = a => (Math.random() * 2 - 1) * a;
  function pak(naar) {
    hand = { naar: naar.clone(), n: klaar, ms: [], vv: new THREE.Vector3(), vorig: null };
    // Elke steen draait in je hand naar een willekeurige stand: anders hangt een zachte worp af van hoe hij lag.
    for (let i = 0; i < klaar; i++) { const s = stenen[i]; s.naar = null; s.s = s.sDoel = 1; s.v.set(0, 0, 0); s.w.set(0, 0, 0); s.qd = quat(handStand()); }
    wek();
  }
  function stapHand(dt) {
    const n = hand.n, hx = BAK.x - (n > 1 ? 1.62 : 0.9), hz = BAK.z - 0.95;
    for (let i = 0; i < n; i++) {
      const s = stenen[i], kant = n > 1 ? (i ? 0.7 : -0.7) : 0;
      d1.set(klem(hand.naar.x, -hx, hx) + kant, HAND + (i ? 0.1 : 0), klem(hand.naar.z, -hz, hz) + kant * 0.12);
      const vx = s.v.x, vz = s.v.z;
      // Veer naar je vinger. Verandert de vaart, dan rammelen ze: die ruk geeft draaiing.
      for (let k = 0, h = dt / 4; k < 4; k++) { as1.subVectors(d1, s.p).multiplyScalar(270).addScaledVector(s.v, -25); s.v.addScaledVector(as1, h); s.p.addScaledVector(s.v, h); }
      const rx = klem((s.v.x - vx) * 0.55, -7, 7), rz = klem((s.v.z - vz) * 0.55, -7, 7), ruk = Math.hypot(rx, rz);
      s.w.x += rz + rnd(ruk * 0.6); s.w.z += -rx + rnd(ruk * 0.6); s.w.y += rnd(ruk * 0.7);
      s.w.multiplyScalar(Math.exp(-dt * 5.5)); if (s.w.length() > 26) s.w.setLength(26);
      const l = s.w.length(); if (l > 1e-4) s.qd.premultiply(q1.setFromAxisAngle(as1.copy(s.w).multiplyScalar(1 / l), l * dt)).normalize();
      s.q.slerp(s.qd, 1 - Math.exp(-dt * 24));
      if (ruk > 4 && n > 1 && Math.random() < 0.3) tik(Math.min(0.35, ruk / 26), 'steen');
      s.p.y = Math.max(0.78, s.p.y); s.p.x = klem(s.p.x, -BAK.x + 0.8, BAK.x - 0.8); s.p.z = klem(s.p.z, -BAK.z + 0.8, BAK.z - 0.8);
    }
  }
  function laatZakken() { const n = hand.n; hand = null; if (klaar) legKlaar(n); wek(); }
  function losLaten(v, krul, zelf) {
    const n = hand.n, ss = stenen.slice(0, n), m = [0, 0]; ss.forEach(s => { m[0] += s.p.x / n; m[1] += s.p.z / n; });
    const begin = uitVeeg({ van: m, v, krul, p: ss.map(s => s.p.toArray()), q: ss.map(s => lijst(s.qd)) }, n);
    if (stem) {                                       // alleen voor tests: eerst droog gooien, dan de ogen omnummeren
      const w = maakWorp(begin); for (let i = 0; i < 4000 && !w.klaar; i++) w.stap(1 / 60);
      const c = new THREE.Quaternion(); begin.forEach((b, i) => { if (stem[i]) b.q = lijst(c.copy(quat(b.q)).multiply(quat(wissel(boven(w.stenen[i].q), stem[i])))); }); stem = null;
    }
    if (zelf && n > 1 && opts.magUit && opts.magUit() && Math.random() < uitKans(Math.hypot(...v))) eruit(begin, v);
    hand = null; klaar = 0; worp = maakWorp(begin); wn = begin.length; worp.uit = wn < n;
    // Wie heel snel loslaat, is de steen voor: het verschil met de echte beginstand vloeit in de eerste 0,15 s weg.
    worp.stenen.forEach((b, i) => { const s = stenen[i]; s.dq = quat(b.q).invert().multiply(s.q); s.dp = s.p.clone().sub(as1.fromArray(b.p)); });
    volg();
    opts.onGooi && opts.onGooi({ begin, uit: worp.uit, vaart: Math.min(1, Math.hypot(...v) / 70) }); wek();
  }
  // Te hard geveegd: een steen vliegt over de zijkant, de andere rolt gewoon door. De vlieger staat achteraan in stenen.
  let vlieg = null;
  function eruit(begin, v) {
    const kant = Math.sign(Math.abs(v[0]) > 8 ? v[0] : rnd(1)) || 1;
    if ((stenen[0].p.x - stenen[1].p.x) * kant > 0) { stenen.reverse(); begin.reverse(); }
    begin.pop(); const s = stenen[1]; s.naar = null;
    s.v.set(kant * 13, 15, klem(v[1] / 10, -8, 3)); s.w.set(rnd(14), rnd(8), -kant * 16); vlieg = { s, t: 0 };
  }
  function stapVlieg(dt) {
    const { s } = vlieg, l = s.w.length(); vlieg.t += dt;
    s.v.y -= 55 * dt; s.p.addScaledVector(s.v, dt); s.q.premultiply(q1.setFromAxisAngle(as1.copy(s.w).multiplyScalar(1 / l), l * dt)).normalize();
    if (vlieg.t > 1) { vlieg = null; weg(s, true); tik(0.9, 'wand'); }
  }
  const NUL = new THREE.Quaternion();
  const volg = () => worp.stenen.forEach((b, i) => { const s = stenen[i], u = glijd(worp.t, 0, 0.15); s.p.fromArray(b.p); s.q.fromArray(b.q); if (u < 1) { s.p.addScaledVector(s.dp, 1 - u); s.q.multiply(q1.slerpQuaternions(s.dq, NUL, u)); } });
  function stapWorp(dt) {
    worp.stap(dt); volg();
    for (const b of worp.botsingen) tik(b.kracht, b.wat);
    if (!worp.klaar || vlieg) return;
    const uit = worp.uit; worp = null; spelLigt = stenen.slice(0, wn).map(ogen);
    opts.onLand && opts.onLand([...spelLigt], uit);
  }

  // Zelf gooien (knop, schudden): een korte zwaai achteruit en dan los, uit een willekeurige hoek.
  let zwaai = null;
  function gooi() {
    if (!klaar || worp || zwaai || zicht.stand !== 'game') return false;
    laatVinger();
    const a = rnd(0.95) + (Math.random() < 0.25 ? Math.PI : 0), d = [Math.sin(a), -Math.cos(a)];
    const start = new THREE.Vector3(-d[0] * (BAK.x - 1.8) + rnd(0.5), HAND, -d[1] * (BAK.z - 1.2));
    if (!hand) pak(start); zwaai = { t: 0, start, d, v: 20 + Math.random() * 26, krul: rnd(6) }; return true;
  }
  function stapZwaai(dt) {
    zwaai.t += dt; const { t, start, d } = zwaai, uit = rustig ? 0.12 : 0.34;
    const k = t < uit * 0.6 ? 0 : (t - uit * 0.6) / (uit * 0.4);
    if (hand) hand.naar.set(start.x + d[0] * k * k * 1.6, HAND, start.z + d[1] * k * k * 1.6);
    if (t >= uit) { const z = zwaai; zwaai = null; if (hand) losLaten([z.d[0] * z.v, z.d[1] * z.v], z.krul); }
  }

  /* ---------- aanraken ---------- */
  const pix = v => { const r = canvas.getBoundingClientRect(); v.project(camera); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; };
  // Het klepje bij je vinger. Een klepje is smaller dan een vinger: waar iets mee kan (magTegel) krijgt de ruimte van buren waar niets
  // mee kan, en het buitenste loopt door tot de schermrand. ruim: zoveel pixels mag je boven en onder de klepjes zitten.
  // nu: het klepje dat je al aanwijst houdt zijn plek een paar pixels langer vast.
  function klepBij(cx, cy, ruim, nu) {
    const l = kleppen.map(k => {
      const a = pix(d1.set(k.o.position.x, BAK.hoog, -BAK.z)), b = pix(d1.set(k.o.position.x, AS.y + KL * Math.cos(ACHTEROVER), AS.z - KL * Math.sin(ACHTEROVER)));
      return { k, x: a.x + (b.x - a.x) * klem((a.y - cy) / (a.y - b.y), 0, 1), onder: a.y, boven: b.y };
    }), steek = l[1].x - l[0].x;
    if (cy > l[0].onder + ruim || cy < l[0].boven - ruim) return null;
    const x = klem(cx, l[0].x, l[8].x), bij = l.map(({ k, x: kx }) => ({ k, d: Math.abs(kx - x) - (k === nu ? 4 : 0) })).sort((a, b) => a.d - b.d);
    const kan = bij.find(q => opts.magTegel && opts.magTegel(q.k.n));
    // Op een open klepje dat niet kan: dat zelf, dan legt het spel uit waarom. Ernaast, of waar niets meer staat: wat er dichtbij wel kan.
    const open = bij[0].k.open; return kan && kan.d < (open || klaar ? steek * 0.8 : 40) ? kan.k : open ? bij[0].k : null;
  }
  let vinger = null;
  // Tikken en schuiven werken naast elkaar. Tikken: het klepje van het neerkomen gaat om bij loslaten, ook als je vinger een beetje
  // schuift. Na HOUD ms, of na meer dan SPEEL pixels, wijs je aan: het getal staat er groot boven, schuiven wisselt, wegslepen stopt.
  const HOUD = 200, SPEEL = 10.5;                   // 10 px, met ruimte voor afronding
  function toon(eerst) {
    const k = vinger.klep; opts.onWijs && opts.onWijs(k && Object.assign(pix(d1.set(k.o.position.x, AS.y + KL * Math.cos(ACHTEROVER), AS.z - KL * Math.sin(ACHTEROVER))), { n: k.n, eerst }));
  }
  function wijsAan() { clearTimeout(vinger.klok); if (!vinger.wijst) { vinger.wijst = true; toon(true); } }
  function laatVinger() { if (!vinger) return; clearTimeout(vinger.klok); wijs(null); vinger = null; }
  function wijs(k) {
    const o = vinger && vinger.klep; if (!vinger || o === k) return;
    if (o) { o.drukDoel = 0; o.o.material = M.klep; }
    vinger.klep = k;
    if (k) { k.drukDoel = 0.2; if (opts.magTegel(k.n)) k.o.material = M.klepAan; }
    if (vinger && vinger.wijst) toon(!o);
    wek();
  }
  function meet(e) {                                  // elke tussenstand telt: samen geven ze richting, vaart en kromming
    const es = e.getCoalescedEvents ? e.getCoalescedEvents() : []; if (!es.length) es.push(e);
    for (const c of es) {
      const p = opVlak(c.clientX, c.clientY, HAND); if (!p) continue;
      const l = vinger.ms[vinger.ms.length - 1], t = c.timeStamp || e.timeStamp; if (l && t <= l.t) { if (t === l.t) { l.x = p.x; l.z = p.z; } continue; }
      vinger.ms.push({ t, x: p.x, z: p.z });
      const f = opVlak(c.clientX, c.clientY, 0.02), v = l ? Math.hypot(p.x - l.x, p.z - l.z) / (t - l.t) * 1000 : 0, nu = nuMs();
      const s = spoor.ps[spoor.ps.length - 1]; if (hand && Math.abs(f.x) < BAK.x - 0.05 && Math.abs(f.z) < BAK.z - 0.05 && (!s || Math.hypot(f.x - s.x, f.z - s.z) > 0.12)) spoor.ps.push({ x: f.x, z: f.z, t: nu, v: s ? s.v * 0.5 + v * 0.5 : v });
    }
    while (vinger.ms.length > 2 && vinger.ms[0].t < vinger.ms[vinger.ms.length - 1].t - 260) vinger.ms.shift();
    if (hand) { const p = opVlak(e.clientX, e.clientY, HAND); if (p) { p.z -= vinger.til; hand.naar.copy(p); } }
  }
  function vaart(t) {                                 // over de laatste 80 ms; lag je vinger stil, dan is het geen worp
    const ms = vinger.ms, l = ms[ms.length - 1]; if (ms.length < 2 || t - l.t > 110) return { v: [0, 0], krul: 0 };
    const a = ms.find(m => m.t >= l.t - 80) || ms[0], b = a === l ? ms[ms.length - 2] : a, dt = Math.max(8, l.t - b.t) / 1000, v = [(l.x - b.x) / dt, (l.z - b.z) / dt];
    const w = ms.filter(m => m.t >= l.t - 170), m = w[w.length >> 1], a0 = w[0]; let krul = 0;
    if (w.length > 3) { const h1 = Math.atan2(m.x - a0.x, m.z - a0.z), h2 = Math.atan2(l.x - m.x, l.z - m.z); let d = h2 - h1; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; if (Math.hypot(m.x - a0.x, m.z - a0.z) > 0.4) krul = klem(d / Math.max(0.03, (l.t - a0.t) / 2000), -12, 12); }
    return { v, krul };
  }
  const grijp = e => { const p = opVlak(e.clientX, e.clientY, HAND); p.z -= vinger.til; pak(p); };
  canvas.addEventListener('pointerdown', e => {
    if (vinger && vinger.kies && !vinger.wijst) { const n = vinger.klep.n; laatVinger(); opts.onTegel(n); }   // twee vingers snel na elkaar: de eerste tik telt ook
    if (vinger || zicht.stand !== 'game' || worp || zwaai || (e.pointerType === 'mouse' && e.button)) return;
    e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* nagemaakte vinger */ }
    vinger = { id: e.pointerId, x: e.clientX, y: e.clientY, ver: false, ms: [], klep: null, til: e.pointerType === 'mouse' ? 0.25 : 0.85 };   // til: boven je vinger, anders zie je ze niet
    const k = klepBij(e.clientX, e.clientY, klaar ? 12 : 40);
    vinger.kies = !!k && !klaar;                      // geen stenen om te gooien: schuiven wisselt van klepje, loslaten klapt om, wegslepen stopt
    if (k) { wijs(k); const v = vinger; v.klok = setTimeout(() => { if (vinger === v) wijsAan(); }, HOUD); } else if (klaar) grijp(e);
    meet(e);
  });
  canvas.addEventListener('pointermove', e => {
    if (!vinger || e.pointerId !== vinger.id) return;
    const ver = Math.hypot(e.clientX - vinger.x, e.clientY - vinger.y);
    if (vinger.kies) { if (ver > SPEEL) wijsAan(); if (vinger.wijst) wijs(klepBij(e.clientX, e.clientY, 64, vinger.klep)); return; }
    if (!vinger.ver && (vinger.klep ? ver > SPEEL : ver >= 8)) { vinger.ver = true; clearTimeout(vinger.klok); wijs(null); if (klaar && !hand) grijp(e); }
    meet(e); wek();
  });
  canvas.addEventListener('pointerup', e => {
    if (!vinger || e.pointerId !== vinger.id) return;
    const f = vinger, k = f.klep, u = vaart(e.timeStamp); laatVinger();
    if (!f.ver) { if (hand) laatZakken(); if (k && opts.onTegel) opts.onTegel(k.n); return; }
    if (hand) { if (Math.hypot(...u.v) > MIN_VEEG) losLaten(u.v, u.krul, true); else laatZakken(); }
  });
  const breek = e => { if (!vinger || e.pointerId !== vinger.id) return; laatVinger(); if (hand) laatZakken(); };
  // Anders ziet Safari een veeg vanaf de schermrand als 'terug'.
  canvas.addEventListener('touchstart', e => { if (zicht.stand === 'game' && e.cancelable) e.preventDefault(); }, { passive: false });
  canvas.addEventListener('pointercancel', breek);
  canvas.addEventListener('lostpointercapture', breek);

  /* ---------- tekenlus: draait alleen als er iets beweegt ---------- */
  function wek() { vuil = true; if (gewild && !raf && !document.hidden) { vorige = 0; raf = requestAnimationFrame(tel); } }
  const beweegt = () => !!(hand || worp || zwaai || zicht.van || spoor.ps.length || feestje.t >= 0) || kleppen.some(k => !k.rust || k.druk !== k.drukDoel) || stenen.some(s => s.naar || s.s !== s.sDoel);
  function tel(nu) {
    raf = 0; const druk = beweegt();
    if (druk || vuil || deint() && deinVaart) raf = requestAnimationFrame(tel); else return;
    // Deint hij alleen wat, dan is om het andere beeldje genoeg.
    om = !om; if (!druk && !vuil && om) return;
    const dt = vorige ? Math.min((nu - vorige) / 1000, 1 / 20) : 1 / 60; vorige = nu; vuil = false;
    if (deint()) { deinVaart = Math.max(0, Math.min(1, deinVaart + (nu - raak < 20000 ? dt : -dt / 5))); deining += dt * deinVaart * deinVaart * (3 - 2 * deinVaart); }
    kleppen.forEach(k => stapKlep(k, dt));
    if (zwaai) stapZwaai(dt);
    if (hand) stapHand(dt);
    if (vlieg) stapVlieg(dt);
    if (worp) stapWorp(dt);
    for (const s of stenen) {
      if (s.naar) {
        const a = s.naar; a.t = Math.min(1, a.t + dt / a.duur); const u = a.t * a.t * (3 - 2 * a.t);
        s.p.lerpVectors(a.p0, a.p, u); s.p.y += Math.sin(Math.PI * u) * a.hoog; s.q.slerpQuaternions(a.q0, a.q, Math.min(1, u * 1.15));
        if (a.t === 1) { s.naar = null; s.v.set(0, 0, 0); tik(0.16, 'vloer'); }
      }
      if (s.s !== s.sDoel) { s.s += Math.sign(s.sDoel - s.s) * dt * 6; if (s.s < 0 || s.s > 1 || Math.abs(s.s - s.sDoel) < 0.02) s.s = s.sDoel; }
      toonSteen(s);
    }
    stapFeest(dt); tekenSpoor(nuMs());
    if (zicht.van && (zicht.t = Math.min(1, zicht.t + dt / 0.75)) === 1) zicht.van = null;
    plaatsCamera(deining); renderer.render(scene, camera);
  }
  function halt() { cancelAnimationFrame(raf); raf = 0; }
  document.addEventListener('visibilitychange', () => { if (document.hidden) halt(); else wek(); });
  // Een keer alles tekenen, ook wat nog verborgen is: anders hapert de eerste worp terwijl de videokaart zijn programma's maakt.
  await vraagAan(renderer, [...stenen.flatMap(s => [...s.g.children, s.vlek]), scene.userData.grond, spoor.m, feestje.ring, feestje.snip], scene, camera);
  await Promise.all([texturen, lichtKlaar]); await af(renderer);
  plaatsCamera(); await warm(renderer, scene, camera); staat();
  new ResizeObserver(() => { resize(); wek(); }).observe(canvas);
  plaatsCamera(); canvas.style.touchAction = 'none';

  function klepNaar(open, meteen, golf = 0.055) {
    let i = 0;
    for (const k of kleppen) {
      const o = open.includes(k.n); if (o === k.open && (k.rust || !meteen)) continue;
      k.open = o;
      if (meteen) { k.th = o ? OPEN : 0; k.v = 0; k.rust = true; zetKlep(k); }
      else { k.v = o ? 3 : -2.5 + rnd(1.5); k.wacht = rustig ? 0 : golf * i++; k.rust = false; }
    }
  }
  const COVER = { open: [1, 2, 4, 6, 7, 8], ogen: [5, 3], plek: [[-1.5, 0.5, 0.1], [0.6, 0.5, 0.75]], draai: [0.5, -0.35] };
  function toonLigt(l, plek = l.length > 1 ? RUST : [[0, 0.5, 0]], draai = [0.35, -0.2]) { for (let i = 0; i < 2; i++) if (i < l.length) direct(stenen[i], plek[i], quat(standVoor(l[i], draai[i]))); else weg(stenen[i], true); }

  const doos = {
    start() { if (gewild) return; gewild = true; if (vuil || beweegt() || deint() && deinVaart) wek(); },   // niets veranderd: het beeld staat er nog
    stop() { gewild = false; halt(); laatVinger(); if (hand && !zwaai) laatZakken(); },
    frame(f) {
      if (f === zicht.stand) return;
      const eerst = !gewild; zicht.van = eerst || rustig ? null : { yaw: zicht.yaw, pitch: zicht.pitch }; zicht.t = 0; zicht.stand = f;
      canvas.style.touchAction = f === 'cover' ? 'pan-y' : 'none';
      laatVinger(); worp = hand = zwaai = vlieg = null;
      if (f === 'cover') { klepNaar(COVER.open, true); toonLigt(COVER.ogen, COVER.plek, COVER.draai); }
      else { klepNaar(spelOpen, eerst); toonLigt(spelLigt); if (klaar) legKlaar(klaar); }
      wek();
    },
    setTegels(open, meteen) { if (!meteen && open.join() === spelOpen.join()) return; spelOpen = [...open]; if (zicht.stand === 'game') klepNaar(open, meteen); wek(); },
    setWerpen(n) {
      if (n === klaar || worp || zwaai) return;
      if (hand) { hand = null; laatVinger(); }
      klaar = n; if (n && zicht.stand === 'game') legKlaar(n); wek();
    },
    setStenen(l) {
      const spel = zicht.stand === 'game', zelfde = spel && !worp && !hand && l.join() === stenen.filter(s => s.sDoel).map(ogen).join();   // dan blijven ze liggen waar ze liggen
      worp = hand = zwaai = vlieg = null; klaar = 0; spelLigt = [...l]; if (spel && !zelfde) toonLigt(l); wek();
    },
    gooi, wek,
    tel(n) { const k = kleppen[n - 1]; if (rustig || !k.open) return; k.v = -7; k.wacht = 0; k.rust = false; wek(); },   // een klepje dat meetelt, wipt even op
    forceer(l) { stem = l; },
    get bezig() { return !!(worp || zwaai); },
    get klaar() { return klaar; },
    feest() { feestje.t = 0; feestje.ds = Array.from({ length: 90 }, () => { const a = Math.random() * 6.283, r = 2 + Math.random() * 5.5; return { p: new THREE.Vector3(rnd(1.2), 0.3, rnd(0.9)), v: new THREE.Vector3(Math.cos(a) * r, 9 + Math.random() * 8, Math.sin(a) * r * 0.8), e: new THREE.Euler(rnd(3), rnd(3), 0), d: new THREE.Vector3(rnd(11), rnd(11), 0) }; }); wek(); },
    scherm(wat, i) {
      root.updateMatrixWorld(true); camera.updateMatrixWorld();
      if (wat === 'tegel') { const k = kleppen[i - 1]; return pix(k.o.localToWorld(d1.set(0, 0, KL / 2))); }
      if (wat === 'steen') return pix(d1.copy(stenen[i].p));
      return pix(d1.set(i[0], 0, i[1]));
    },
    renderer
  };
  return doos;
}
