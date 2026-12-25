// Massieve 3D-stenen voor Mexxer en 30er.
// De CSS-stenen blijven bestaan voor de opmaak, het aantikken en de worp-animaties (zelfde code als altijd),
// maar zijn onzichtbaar. Elk frame lezen we hun 3D-stand uit en tekenen we op die plek een echte steen:
// afgeronde, dichte kubus met ingelegde ogen. Je kunt er dus nergens meer tussendoor kijken.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { laatVallen, losBijWeg } from './bouw3d.js';

/* ---------- de steen (eenheid 1) ---------- */
// Vlakken precies zoals de CSS-steen ze heeft (zodat de gegooide waarde boven ligt).
const S = new THREE.Matrix4().makeScale(1, -1, 1);
const css2three = m => new THREE.Matrix4().fromArray(m.toFloat32Array()).premultiply(S).multiply(S);
const FACE = { 1: 'rotateY(0deg)', 6: 'rotateY(180deg)', 3: 'rotateY(90deg)', 4: 'rotateY(-90deg)', 2: 'rotateX(90deg)', 5: 'rotateX(-90deg)' };
// Afgeronde kubus, zelfde vorm als RoundedBoxGeometry van three, maar met gedeelde hoekpunten: vijf keer minder werk.
function rond(maat, stukken, straal) {
  const n = stukken * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), pos = g.attributes.position, nor = g.attributes.normal, v = new THREE.Vector3(), k = maat / 2 - straal, half = 0.5 / n;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i); const x = Math.sign(v.x), y = Math.sign(v.y), z = Math.sign(v.z);
    v.set(v.x - x * half, v.y - y * half, v.z - z * half).normalize();
    nor.setXYZ(i, v.x, v.y, v.z); pos.setXYZ(i, k * x + v.x * straal, k * y + v.y * straal, k * z + v.z * straal);
  }
  return g;
}
// Dezelfde vorm op meerdere plekken in één mesh: alle ogen van een steen in één keer tekenen.
function stapel(vorm, plekken) {
  const uit = new THREE.BufferGeometry(), delen = plekken.map(m => vorm.clone().applyMatrix4(m)), n = vorm.attributes.position.count;
  for (const [naam, k] of [['position', 3], ['normal', 3], ['uv', 2]]) {
    const a = new Float32Array(delen.length * n * k); delen.forEach((d, i) => a.set(d.attributes[naam].array, i * n * k));
    uit.setAttribute(naam, new THREE.BufferAttribute(a, k));
  }
  uit.setIndex(delen.flatMap((_, i) => Array.from(vorm.index.array, x => x + i * n)));
  return uit;
}
// Geeft een functie die een steen maakt; ook boxer/doos.js gebruikt hem. klaar(): het plaatje van de boei is geladen.
export function steenmaker(renderer, klaar, vlakken = FACE) {
  const body = rond(1, 7, 0.14);
  const outlineG = rond(1.075, 5, 0.17);
  // Een oog als kuiltje: donker, met een schaduwrand bovenaan en een lichte rand onderaan.
  const pipTex = col => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.scale(2, 2);
    const g = x.createRadialGradient(64, 58, 6, 64, 64, 62);
    g.addColorStop(0, col); g.addColorStop(0.8, col); g.addColorStop(0.93, 'rgba(0,0,0,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.beginPath(); x.arc(64, 64, 62, 0, Math.PI * 2); x.fill();
    const h = x.createLinearGradient(0, 20, 0, 108); h.addColorStop(0, 'rgba(0,0,0,0.45)'); h.addColorStop(0.55, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(255,255,255,0.18)');
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = h; x.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t;
  };
  const pipMat = { n: new THREE.MeshStandardMaterial({ map: pipTex('#172844'), transparent: true, roughness: 0.55 }), r: new THREE.MeshStandardMaterial({ map: pipTex('#8f2a2b'), transparent: true, roughness: 0.5 }) };
  const pipG = new THREE.CircleGeometry(0.5, 40);
  // De kant met één oog is een boei (behalve in de Mexico-skin). Zelfde tekening als overal (B.buoySvg), met een zachte schaduw eronder (B.steenBoeiSvg).
  const boeiTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d');
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const img = new Image();
    img.onload = () => { x.drawImage(img, 0, 0, 1024, 1024); t.needsUpdate = true; klaar(); };
    img.src = 'data:image/svg+xml,' + encodeURIComponent(window.BOEI.steenBoeiSvg().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" '));
    return t;
  })();
  const boeiMat = new THREE.MeshStandardMaterial({ map: boeiTex, transparent: true, roughness: 0.4 });
  const boeiG = new THREE.PlaneGeometry(1, 1);

  const PG = { 1: [5], 2: [3, 7], 3: [3, 5, 7], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  const d = (1 - 0.3) / 3;   // celmaat: 15% rand, drie cellen
  // Waar de ogen liggen: ogen[1] het ene oog, ogen[0] de rest. De boei ligt op de plek van dat ene oog; per beeldje kiezen we oog of boei.
  const ogen = [[], []], boeiPlek = new THREE.Matrix4();
  for (const v of [1, 2, 3, 4, 5, 6]) {
    const R = css2three(new DOMMatrix(vlakken[v]));
    const n = new THREE.Vector3(0, 0, 1).applyMatrix4(R), u = new THREE.Vector3(1, 0, 0).applyMatrix4(R), w = new THREE.Vector3(0, -1, 0).applyMatrix4(R);
    const q = new THREE.Quaternion().setFromRotationMatrix(R), maat = x => new THREE.Vector3(x, x, x);
    for (const c of PG[v]) {
      const col = (c - 1) % 3, row = Math.floor((c - 1) / 3);
      const p = n.clone().multiplyScalar(0.5015).addScaledVector(u, (col - 1) * d).addScaledVector(w, (row - 1) * d);
      ogen[+(v === 1)].push(new THREE.Matrix4().compose(p, q, maat(d * (v === 1 ? 0.8 : 0.64))));
      if (v === 1) boeiPlek.compose(p, q, maat(d * 1.75 / window.BOEI.STEEN));
    }
  }
  const ogenG = ogen.map(m => stapel(pipG, m));
  boeiG.applyMatrix4(boeiPlek);
  return function makeDie() {
    const g = new THREE.Group();
    const mat = new THREE.MeshPhysicalMaterial({ color: 0xfbf8f1, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.2, sheenColor: new THREE.Color(0xffffff) });
    const outline = new THREE.Mesh(outlineG, new THREE.MeshBasicMaterial({ color: 0xc8a25a, side: THREE.BackSide, transparent: true }));
    outline.visible = false;
    const een = [new THREE.Mesh(ogenG[1], pipMat.r), new THREE.Mesh(boeiG, boeiMat)];
    g.add(new THREE.Mesh(body, mat), outline, new THREE.Mesh(ogenG[0], pipMat.n), ...een);
    g.userData = { een, mats: [mat, outline.material] };
    return g;
  };
}

/* ---------- vegen ----------
   Een veeg over de stenen gooit ze. Een spel zet data-veeg op .dstage zolang er iets te gooien valt; de stenen schuiven dan
   mee met de vinger, en bij loslaten krijgt .dstage het bericht 'veeg'. Zonder data-veeg scrolt een veeg gewoon de pagina. */
const stil = matchMedia('(prefers-reduced-motion: reduce)');
let vinger = null, geveegd = -1e4;
document.addEventListener('pointerdown', e => {
  const tafel = e.isPrimary && e.target.closest('.dstage[data-veeg]');
  vinger = tafel ? { tafel, x: e.clientX, y: e.clientY, ver: 0 } : null;
});
document.addEventListener('pointermove', e => {
  if (!vinger || !e.isPrimary) return;
  const x = e.clientX - vinger.x, y = e.clientY - vinger.y; vinger.ver = Math.max(vinger.ver, Math.hypot(x, y));
  if (vinger.ver < 10 || stil.matches) return;
  vinger.tafel.style.transition = 'none'; vinger.tafel.style.translate = `${x * .35}px ${y * .35}px`;
});
const los = e => {
  const v = vinger; vinger = null; if (!v || v.ver < 10) return;
  v.tafel.style.transition = v.tafel.style.translate = ''; geveegd = e.timeStamp; // na een veeg telt de klik eronder niet
  if (e.type === 'pointerup' && Math.hypot(e.clientX - v.x, e.clientY - v.y) > 32 && v.tafel.isConnected) v.tafel.dispatchEvent(new CustomEvent('veeg', { bubbles: true }));
};
for (const e of ['pointerup', 'pointercancel']) document.addEventListener(e, los);
document.addEventListener('click', e => { if (e.timeStamp - geveegd < 300 && e.detail && e.target.closest('.dstage')) e.stopImmediatePropagation(); }, true);

// Even lucht tussen twee stukken werk, zodat tikken en scrollen doorgaan terwijl de stenen klaargezet worden.
const lucht = () => new Promise(r => setTimeout(r));

// De CSS-stenen staan er meteen. De echte zetten we na het eerste beeld in stukjes klaar; pas als alles er is (ook de
// shaders, die de videokaart op de achtergrond maakt) nemen ze het over. De eerste worp hapert dus niet.
export const start = () => new Promise(requestAnimationFrame).then(lucht).then(zetKlaar).catch(e => console.warn('3D-stenen niet geladen', e));
async function zetKlaar() {
  const canvas = document.createElement('canvas');
  canvas.className = 'dice3d';
  canvas.setAttribute('aria-hidden', 'true');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const staat = losBijWeg(laatVallen(renderer));
  renderer.debug.checkShaderErrors = false;   // anders wacht three na elke shader op de videokaart
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 3));   // volle schermresolutie, ook op iPhones (3x)
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, 1, 6000);
  await lucht();
  // Shaders een voor een klaarzetten voor de dingen in 'wat', zoals ze in 'waar' staan; doel: tekenen we in een textuur of op het scherm.
  const shaders = async (wat, waar, doel = null) => {
    const w = [];
    for (const x of wat) { renderer.setRenderTarget(doel); w.push(renderer.compileAsync(x, camera, waar)); renderer.setRenderTarget(null); await lucht(); }
    await Promise.all(w);
  };
  // Het licht: een kamer, door three omgerekend naar weerspiegelingen. Van elke soort materiaal in de kamer een shader.
  const kamer = new RoomEnvironment(), licht = () => { scene.environment = new THREE.PMREMGenerator(renderer).fromScene(kamer, 0.04).texture; };
  const soorten = [...new Map(kamer.children.filter(o => o.isMesh).map(o => [o.material.type + o.material.side, o])).values()];
  await shaders(soorten, kamer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType }));
  licht();
  scene.environmentIntensity = 0.55;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x2a3550, 0.8));
  const key = new THREE.DirectionalLight(0xfff6ea, 2.2); key.position.set(-0.5, 0.8, 1); scene.add(key);
  const rim = new THREE.DirectionalLight(0xbcd2ff, 0.6); rim.position.set(0.8, -0.3, 0.6); scene.add(rim);
  await lucht();

  let last = '', raf = 0, wakker = 0;
  let boeiKlaar; const boei = new Promise(r => { boeiKlaar = r; });
  const makeDie = steenmaker(renderer, boeiKlaar);
  const dice = [];
  const getDie = i => { while (dice.length <= i) { const g = makeDie(); scene.add(g); dice.push(g); } return dice[i]; };
  const eerste = getDie(0).children;
  await lucht();
  await shaders(eerste, scene);
  await boei;
  for (const o of eerste) if (o.material.map) { renderer.initTexture(o.material.map); await lucht(); }
  // Eén keer proefdraaien, met alles aan: dan heeft de videokaart ook de vormen al.
  eerste.forEach(o => { o.visible = true; }); camera.position.z = 4; renderer.render(scene, camera); eerste[1].visible = false;
  await lucht(); staat();

  /* ---------- de CSS-steen volgen ----------
     Zolang er op tafel iets beweegt elk beeldje, anders doen we niets. */
  const wek = () => { wakker = performance.now() + 600; if (!raf) raf = requestAnimationFrame(frame); };
  for (const e of ['transitionrun', 'animationstart']) addEventListener(e, ev => { if (ev.target.closest('.dtable')) wek(); }, { capture: true, passive: true });
  addEventListener('resize', wek);
  document.addEventListener('visibilitychange', wek);
  new MutationObserver(wek).observe(document.getElementById('app'), { childList: true, subtree: true, attributes: true });
  const M = 130, Mx = 14;   // ruimte boven en onder voor de worp, opzij tot de schermrand
  canvas.addEventListener('webglcontextrestored', () => { licht(); last = ''; wek(); }); // de telefoon ruimt soms op als de app weg is
  const mtx = s => new DOMMatrix(s === 'none' ? undefined : s);
  function frame() {
    raf = 0; teken();
    if (window.BOEI.rolling || performance.now() < wakker) raf = requestAnimationFrame(frame);
  }
  function teken() {
    const table = document.querySelector('.dtable'), stage = table && table.querySelector('.dstage');
    if (!stage || document.hidden) { if (canvas.parentNode) canvas.remove(); last = ''; return; }
    if (canvas.parentNode !== table) { table.appendChild(canvas); document.documentElement.classList.add('d3'); last = ''; }
    const tr = table.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    const W = Math.round(tr.width + 2 * Mx), H = Math.round(tr.height + 2 * M);
    const zs = [...stage.querySelectorAll('.dz')];
    // Alleen tekenen als er iets veranderd is.
    const boei = window.BOEI.boeiOog();
    let sig = W + 'x' + H + boei;
    const st = zs.map(z => { const toss = z.querySelector('.toss'), cube = z.querySelector('.cube'); const a = getComputedStyle(toss).transform, b = getComputedStyle(cube).transform, r = z.getBoundingClientRect(); const s = z.className + a + b + Math.round(r.left - tr.left) + ',' + Math.round(r.top - tr.top); sig += s; return { z, r, a, b }; });
    if (sig === last) return; last = sig;
    if (canvas.width !== W * renderer.getPixelRatio() || canvas.height !== H * renderer.getPixelRatio()) {
      renderer.setSize(W, H, false);
      canvas.style.cssText = `position:absolute;left:${-Mx}px;top:${-M}px;width:${W}px;height:${H}px;pointer-events:none;z-index:2`;
    }
    // Camera zoals de CSS-perspectief: oog op 'perspective' px voor het midden van de stage.
    const P = parseFloat(getComputedStyle(stage).perspective) || 1400;
    const cx = sr.left + sr.width / 2 - (tr.left - Mx), cy = sr.top + sr.height / 2 - (tr.top - M);
    const FW = 2 * Math.max(cx, W - cx), FH = 2 * Math.max(cy, H - cy);
    camera.fov = 2 * Math.atan(FH / 2 / P) * 180 / Math.PI; camera.aspect = FW / FH; camera.near = 10; camera.far = P * 3;
    camera.position.set(0, 0, P); camera.lookAt(0, 0, 0);
    camera.setViewOffset(FW, FH, FW / 2 - cx, FH / 2 - cy, W, H); camera.updateProjectionMatrix();
    dice.forEach(g => { g.visible = false; });
    st.forEach((o, i) => {
      const z = o.z; if (z.classList.contains('empty') || getComputedStyle(z).visibility === 'hidden') return;
      const g = getDie(i); g.visible = true;
      g.userData.een[0].visible = !boei; g.userData.een[1].visible = boei;
      const size = o.r.width;
      const m = css2three(mtx(o.a).multiply(mtx(o.b)));
      const pos = new THREE.Matrix4().makeTranslation(o.r.left + o.r.width / 2 - (sr.left + sr.width / 2), -(o.r.top + o.r.height / 2 - (sr.top + sr.height / 2)), 0);
      g.matrixAutoUpdate = false;
      g.matrix.copy(pos).multiply(m).multiply(new THREE.Matrix4().makeScale(size, size, size));
      g.matrixWorldNeedsUpdate = true;
      const on = z.classList.contains('sel') || z.classList.contains('kept') || z.classList.contains('hit');
      g.children[1].visible = on;
    });
    renderer.render(scene, camera);
  }
  wek();
}
