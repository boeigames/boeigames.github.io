// Een 3D-scène klaarzetten zonder de pagina vast te houden: het werk in brokjes, met lucht ertussen voor tikken en golven,
// en de videokaart maakt zijn programma's op de achtergrond terwijl wij de vormen uitrekenen. Voor boxer/doos.js en krokodiller/croc.js; dice3d.js gebruikt alleen losBijWeg.
import * as THREE from './vendor/three/three.module.min.js';
import { RoomEnvironment } from './vendor/three/addons/environments/RoomEnvironment.js';

/* ---------- lucht ---------- */
const post = new MessageChannel(), rij = []; let sinds = 0;
post.port1.onmessage = () => { sinds = performance.now(); rij.shift()(); };
// Zet dit tussen twee brokjes: was dit stuk al lang genoeg, dan mag de browser eerst.
export const adem = (max = 6) => performance.now() - sinds < max ? null : new Promise(r => { rij.push(r); post.port2.postMessage(0); });
const wacht = ms => new Promise(r => setTimeout(r, ms));

/* ---------- vormen ---------- */
// Zelfde uitkomst als computeVertexNormals van three.js (voor vormen met een index), maar een stuk sneller.
export function normalen(g) {
  const p = g.attributes.position.array, ix = g.index.array, n = new Float32Array(p.length);
  for (let i = 0; i < ix.length; i += 3) {
    const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3, bx = p[b], by = p[b + 1], bz = p[b + 2];
    const ux = p[c] - bx, uy = p[c + 1] - by, uz = p[c + 2] - bz, vx = p[a] - bx, vy = p[a + 1] - by, vz = p[a + 2] - bz;
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    for (const k of [a, b, c]) { n[k] += x; n[k + 1] += y; n[k + 2] += z; }
  }
  for (let i = 0; i < n.length; i += 3) { const l = 1 / (Math.sqrt(n[i] * n[i] + n[i + 1] * n[i + 1] + n[i + 2] * n[i + 2]) || 1); n[i] *= l; n[i + 1] *= l; n[i + 2] *= l; }
  g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); return g;
}

/* ---------- programma's ---------- */
// Vraagt de programma's voor deze meshes alvast aan, zonder erop te wachten. scene: voor de lampen en het omgevingslicht.
export async function vraagAan(renderer, meshes, scene, camera, doel = null) {
  const knip = renderer.localClippingEnabled && new THREE.Mesh(new THREE.PlaneGeometry(), new THREE.ShaderMaterial({ vertexShader: 'void main(){ gl_Position = vec4(2.0); }', fragmentShader: 'void main(){ gl_FragColor = vec4(0.0); }' }));
  if (knip) knip.frustumCulled = false;
  for (const m of meshes) {
    if (knip) { knip.material.clippingPlanes = m.material.clippingPlanes; renderer.render(knip, camera); }   // compile kijkt zelf niet naar snijvlakken, maar onthoudt ze van het laatste beeld
    renderer.setRenderTarget(doel);                    // staat in het programma: op een textuur wordt anders getekend dan op het scherm
    renderer.compile({ traverse: f => f(m), traverseVisible() {} }, camera, scene);
    renderer.setRenderTarget(null); await adem();
  }
}
// Wacht tot alles wat nu is aangevraagd af is. Kan het toestel dat niet zeggen, dan gaan we meteen door.
export async function af(renderer) {
  const ps = renderer.info.programs.slice();
  while (ps.some(p => p.program && !p.isReady())) await wacht(8);
}
// Het materiaal waarmee three.js de schaduw tekent. Hier aangevraagd ligt het klaar voor de eerste schaduw.
export const schaduwMesh = (geometry, o) => new THREE.Mesh(geometry, new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.BackSide, ...o }));

// Ga je weg terwijl de videokaart nog programma's maakt, dan wacht Safari daar tot wel 15 seconden op. Daarom laten we de 3D
// dan zelf los. Kom je terug op dezelfde pagina, dan laadt die opnieuw. Geeft een functie terug voor als alles klaarstaat.
export function losBijWeg(los) {
  const weg = () => { los(); addEventListener('pageshow', () => location.reload(), { once: true }); };
  addEventListener('pagehide', weg); return () => removeEventListener('pagehide', weg);
}
export const laatVallen = renderer => () => { const x = renderer.getContext().getExtension('WEBGL_lose_context'); if (x) x.loseContext(); };

/* ---------- omgevingslicht ---------- */
// De textuur is er meteen, dus de programma's van de scène kunnen al gemaakt worden; het licht staat erin als 'klaar' klaar is.
export function omgeving(renderer) {
  const maker = new THREE.PMREMGenerator(renderer), kamer = new RoomEnvironment(), cam = new THREE.PerspectiveCamera();
  maker._setSize(256); const doel = maker._allocateTargets(); doel.depthBuffer = true;
  const klaar = (async () => {
    const los = m => new THREE.Mesh(maker._lodPlanes[0], m);
    await vraagAan(renderer, kamer.children.filter(o => o.isMesh), kamer, cam, doel);
    for (const m of [maker._blurMaterial, new THREE.MeshBasicMaterial({ name: 'PMREM.Background', side: THREE.BackSide })]) { const o = los(m); await vraagAan(renderer, [o], o, cam, doel); }   // die ziet geen lampen
    await af(renderer);
    // Net als fromScene, maar in twee brokjes.
    maker._sceneToCubeUV(kamer, 0.1, 100, doel); maker._blur(doel, 0, 0, 0.04); renderer.setRenderTarget(null); await adem(0);
    maker._applyPMREM(doel); renderer.setRenderTarget(null); doel.scissorTest = false; doel.viewport.set(0, 0, doel.width, doel.height); maker.dispose();
  })();
  return { textuur: doel.texture, klaar };
}

/* ---------- het eerste beeld ---------- */
// Tekent elke vorm een keer los, ook wat nog verborgen is: elk brokje zet zijn vorm en textuur op de videokaart.
// Daarna is het eerste echte beeld goedkoop, en hapert ook de eerste worp of hap niet.
export async function warm(renderer, scene, camera, teken = () => renderer.render(scene, camera)) {
  const ms = [], dicht = [];
  scene.traverse(o => { if (o.material && o.material.colorWrite === false) return; if (o.isMesh) ms.push(o); if (!o.visible) { dicht.push(o); o.visible = true; } });
  for (const t of new Set(ms.flatMap(o => o.material).flatMap(m => m.map ? [m.map, m.metalnessMap] : []))) if (t) { renderer.initTexture(t); await adem(); }
  ms.forEach(o => o.layers.set(30));                   // buiten beeld, zonder hun kinderen mee te nemen
  for (const o of ms) { o.layers.set(0); teken(); o.layers.set(30); await adem(); }
  ms.forEach(o => o.layers.set(0)); dicht.forEach(o => { o.visible = false; });
}
