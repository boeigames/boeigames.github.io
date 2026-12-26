// BIJTer: de krokodil. Volledig procedureel opgebouwd in three.js, geen modelbestanden.
// Glanzend speelgoedplastic, een boei om zijn buik, en een kaak die op veren dichtklapt.
import * as THREE from '../vendor/three/three.module.min.js';
import { RoundedBoxGeometry } from '../vendor/three/addons/geometries/RoundedBoxGeometry.js';
import { adem, af, laatVallen, losBijWeg, normalen, omgeving, schaduwMesh, vraagAan, warm } from '../bouw3d.js';

const OPEN = 0.6;           // kaak open (radialen)
const LIP = 0.13;            // bovenkant onderkaak
const HINGE = new THREE.Vector3(0, LIP, -0.8);

export async function createCroc(canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const staat = losBijWeg(laatVallen(renderer));
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  const licht = () => { const o = omgeving(renderer); scene.environment = o.textuur; return o.klaar; };
  renderer.debug.checkShaderErrors = false;           // navragen houdt de pagina op
  await adem();
  const lichtKlaar = licht(); canvas.addEventListener('webglcontextrestored', licht); // de telefoon ruimt soms op als de app weg is
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);

  /* ---------- licht ---------- */
  scene.add(new THREE.HemisphereLight(0xe8f2ff, 0x1a2a40, 0.55));
  const key = new THREE.DirectionalLight(0xfff4e6, 3.0);
  key.position.set(3.2, 6.5, 4.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 1, far: 16 });
  key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x9cc8ff, 1.6);
  rim.position.set(-4, 3, -4.5);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffd9b0, 0.45);
  fill.position.set(-3, 1.2, 3);
  scene.add(fill);

  /* ---------- materialen ---------- */
  const WL = -0.3;                     // waterlijn: alles erboven tekenen we gewoon, wat eronder zit als schim (zie draw)
  const ABOVE = new THREE.Plane(new THREE.Vector3(0, 1, 0), -WL), BELOW = new THREE.Plane(new THREE.Vector3(0, -1, 0), WL);
  const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.12, clippingPlanes: [ABOVE] }, o));
  const M = {
    green: phys(0x1c8a36, { roughness: 0.34, clearcoat: 0.85, clearcoatRoughness: 0.16 }),
    greenDeep: phys(0x156b2a, { roughness: 0.4 }),
    red: phys(0x9e0f1a, { roughness: 0.72, clearcoat: 0.12, clearcoatRoughness: 0.5 }),
    tongue: phys(0x8a1019, { roughness: 0.7, clearcoat: 0.12, clearcoatRoughness: 0.5 }),
    tooth: phys(0xfbf5e8, { roughness: 0.2, clearcoatRoughness: 0.06 }),
    sclera: phys(0xfdfdfb, { roughness: 0.12, clearcoatRoughness: 0.04 }),
    iris: phys(0x4f8a1e, { roughness: 0.25 }),
    pupil: phys(0x0a0d0b, { roughness: 0.08 }),
    hole: phys(0x0d1f14, { roughness: 0.7, clearcoat: 0 }),
    buoy: phys(0xffffff, { vertexColors: true, roughness: 0.28 }),
    body: phys(0xffffff, { vertexColors: true, roughness: 0.36, clearcoat: 0.8, clearcoatRoughness: 0.18 }),
    rope: phys(0xc8a25a, { roughness: 0.55, clearcoat: 0.2, metalness: 0.15 }),
    hit: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
  };
  const silMat = new THREE.MeshBasicMaterial({ color: 0x0f4a3c, transparent: true, opacity: 0.55, depthWrite: true, clippingPlanes: [BELOW] });
  // De grootste programma's vast aanvragen: die maakt de videokaart terwijl wij de vormen uitrekenen.
  const vorm0 = new THREE.BufferGeometry(), doel0 = new THREE.WebGLRenderTarget(1, 1);
  await vraagAan(renderer, [M.green, M.hole, M.buoy, silMat].map(m => new THREE.Mesh(vorm0, m)), scene, camera);
  await vraagAan(renderer, [schaduwMesh(vorm0)], scene, camera, doel0);

  const shadowy = o => { o.traverse(c => { if (c.isMesh && c.material !== M.hit) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
  const ball = (r, m, sx = 1, sy = 1, sz = 1, seg = 40) => { const g = new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)); g.scale(sx, sy, sz); return new THREE.Mesh(g, m); };

  // Losse vormen met hetzelfde materiaal tot één maken: scheelt de videokaart tientallen opdrachten per beeldje.
  const samen = (ms, m) => {
    const n = f => ms.reduce((a, o) => a + f(o.geometry), 0), nv = n(g => g.attributes.position.count);
    const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3), idx = new Uint32Array(n(g => g.index ? g.index.count : g.attributes.position.count)); let v0 = 0, i0 = 0;
    for (const o of ms) {
      o.updateMatrix(); const g = o.geometry.clone().applyMatrix4(o.matrix), p = g.attributes.position, l = g.index ? g.index.count : p.count;
      pos.set(p.array, v0 * 3); nrm.set(g.attributes.normal.array, v0 * 3);
      for (let k = 0; k < l; k++) idx[i0 + k] = (g.index ? g.index.array[k] : k) + v0;
      v0 += p.count; i0 += l;
    }
    const g = new THREE.BufferGeometry(); g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    return new THREE.Mesh(g, m);
  };

  // Loft: een buis langs een curve met een eigen dikteprofiel, afgeplatte doorsnede, en vervorming per punt.
  // Zo wordt het lijf één doorlopende, geboetseerde vorm in plaats van losse bollen.
  async function loft(curve, prof, o = {}) {
    const seg = o.seg || 140, rad = o.rad || 48, flat = o.flat || 1, pos = [], col = [], idx = [];
    const T = new THREE.Vector3(), Nv = new THREE.Vector3(), Bv = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Vector3(), p = new THREE.Vector3();
    for (let i = 0; i <= seg; i++) {
      if (!(i & 31)) await adem(); const t = i / seg; curve.getPointAt(t, c); curve.getTangentAt(t, T);
      Bv.crossVectors(T, up); if (Bv.lengthSq() < 1e-6) Bv.set(1, 0, 0); Bv.normalize();
      Nv.crossVectors(Bv, T).normalize();
      const r = Math.max(0.0005, prof(t));
      for (let j = 0; j <= rad; j++) {
        const a = -Math.PI / 2 + (j / rad) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        const d = o.disp ? o.disp(t, a, r) : 0;
        p.copy(c).addScaledVector(Bv, ca * (r + d)).addScaledVector(Nv, sa * (r * flat + d));
        pos.push(p.x, p.y, p.z);
        if (o.color) { const k = o.color(t, a); col.push(k.r, k.g, k.b); }
      }
    }
    for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    if (o.color) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); normalen(g);
    // Wijzen de normalen naar binnen? Dan de driehoeken omdraaien.
    { const mid = Math.floor(seg / 2) * (rad + 1) + Math.floor(rad / 4), cc = curve.getPointAt(Math.floor(seg / 2) / seg), pp = new THREE.Vector3().fromBufferAttribute(g.attributes.position, mid), nn = new THREE.Vector3().fromBufferAttribute(g.attributes.normal, mid);
      if (nn.dot(pp.sub(cc)) < 0) { const ix = g.index.array; for (let k = 0; k < ix.length; k += 3) { const tmp = ix[k + 1]; ix[k + 1] = ix[k + 2]; ix[k + 2] = tmp; } normalen(g); } }
    return g;
  }
  const curve = pts => new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q)), false, 'centripetal');
  // Vloeiend profiel uit sleutelwaarden [t, waarde].
  const profile = keys => t => { for (let k = 1; k < keys.length; k++) if (t <= keys[k][0]) { const [t0, v0] = keys[k - 1], [t1, v1] = keys[k], u = (t - t0) / (t1 - t0), e = u * u * (3 - 2 * u); return v0 + (v1 - v0) * e; } return keys[keys.length - 1][1]; };
  const ray0 = new THREE.Raycaster();
  // Hoogte van een oppervlak onder (x, z): voor het plaatsen van ogen en neusgaten precies óp de kop.
  const surfY = (m, x, z) => { m.updateWorldMatrix(true, false); ray0.set(m.localToWorld(new THREE.Vector3(x, 5, z)), new THREE.Vector3(0, -1, 0)); const h = ray0.intersectObject(m, false)[0]; return h ? m.worldToLocal(h.point.clone()).y : 0; };

  const root = new THREE.Group();
  scene.add(root);

  /* ---------- vorm van de kaak (bovenaanzicht, y = naar voren) ---------- */
  function jawShape(s = 1, w = 1) {
    const P = (x, y) => [x * s * w, y * s];
    const sh = new THREE.Shape();
    sh.moveTo(...P(0, -0.95));
    sh.bezierCurveTo(...P(0.55, -0.95), ...P(0.8, -0.86), ...P(0.8, -0.36));
    sh.bezierCurveTo(...P(0.8, 0.24), ...P(0.73, 0.74), ...P(0.63, 1.0));
    sh.bezierCurveTo(...P(0.51, 1.24), ...P(0.22, 1.3), ...P(0, 1.3));
    sh.bezierCurveTo(...P(-0.22, 1.3), ...P(-0.51, 1.24), ...P(-0.63, 1.0));
    sh.bezierCurveTo(...P(-0.73, 0.74), ...P(-0.8, 0.24), ...P(-0.8, -0.36));
    sh.bezierCurveTo(...P(-0.8, -0.86), ...P(-0.55, -0.95), ...P(0, -0.95));
    return sh;
  }
  /* ---------- onderkaak ---------- */
  const lower = new THREE.Group();
  root.add(lower);
  // Groep 0 = boven- en onderkant (rood mondvlak), groep 1 = de ronde lip (groen).
  await adem();
  // Uitgetrokken plaat: bovenkant op y = +LIP, onderkant op y = -(0.34 + LIP).
  const kaakG = new THREE.ExtrudeGeometry(jawShape(1), { depth: 0.34, bevelEnabled: true, bevelThickness: LIP, bevelSize: 0.15, bevelSegments: 10, curveSegments: 64 });
  await adem(); kaakG.rotateX(Math.PI / 2);
  const lowerJaw = new THREE.Mesh(kaakG, [M.red, M.green]);
  lower.add(lowerJaw);
  // Iets donkerder groene buik onder de kaak voor diepte.
  await adem();
  // Tong
  // Keel: donkerrood achter in de bek, zodat je niet tegen de groene nek aankijkt.
  const throat = ball(1, new THREE.MeshPhysicalMaterial({ color: 0x4a0710, roughness: 0.8 }), 0.6, 0.3, 0.22); throat.position.set(0, LIP + 0.14, -0.74); lower.add(throat);
  // Tong: een zacht kussen met een ronde punt en een gootje in het midden.
  const tsh = new THREE.Shape(); tsh.moveTo(-0.2, -0.42); tsh.bezierCurveTo(-0.26, -0.1, -0.3, 0.2, -0.18, 0.34); tsh.bezierCurveTo(-0.08, 0.44, 0.08, 0.44, 0.18, 0.34); tsh.bezierCurveTo(0.3, 0.2, 0.26, -0.1, 0.2, -0.42); tsh.lineTo(-0.2, -0.42);
  const tg = new THREE.ExtrudeGeometry(tsh, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 10, curveSegments: 40 }); tg.rotateX(Math.PI / 2);
  { const p = tg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); if (y > 0) p.setY(i, y * (1 - 0.55 * Math.exp(-(x * x) / 0.004))); } tg.computeVertexNormals(); }
  const tongue = new THREE.Mesh(tg, M.tongue); tongue.position.set(0, LIP - 0.02, -0.1); lower.add(tongue);

  await adem();
  /* ---------- tanden ---------- */
  const teeth = [];
  const toothGroup = new THREE.Group(); lower.add(toothGroup);
  let gum = null;
  // Een boog over de kaak, van rechtsachter (t = 0) via voor naar linksachter. van en over in graden.
  const arc = (t, a = 0.75, b = 0.94, z0 = 0.08, van = -36, over = 252) => { const th = THREE.MathUtils.degToRad(van + over * t); return { x: a * Math.cos(th), z: z0 + b * Math.sin(th), tx: -a * Math.sin(th), tz: b * Math.cos(th) }; };
  // De tanden staan op gelijke afstand langs de boog, zo ver uit elkaar als de kaak toelaat: dan is elke tand even goed te raken.
  const stap = [0]; for (let i = 1, p = arc(0); i <= 200; i++) { const q = arc(i / 200); stap.push(stap[i - 1] + Math.hypot(q.x - p.x, q.z - p.z)); p = q; }
  const gelijk = t => { const s = t * stap[200], i = Math.max(1, stap.findIndex(x => x >= s)); return (i - 1 + (s - stap[i - 1]) / (stap[i] - stap[i - 1])) / 200; };
  const kronen = [];                   // een kies en een voortand
  for (const [w, h, d] of [[0.165, 0.23, 0.15], [0.135, 0.25, 0.12]]) {
    const delen = [new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, Math.min(w, d) * 0.38))];
    // kies: twee knobbeltjes bovenop
    if (!kronen.length) for (const s of [-1, 1]) { const k = ball(0.032, null, 1, 0.7, 1, 16); k.position.set(s * w * 0.22, h / 2 + 0.002, 0); delen.push(k); }
    await adem(); kronen.push({ w, h, d, g: samen(delen).geometry }); await adem();
  }
  // Per soort tekenen we alle tanden in een keer. Alleen een tand die oplicht, tekent even zichzelf.
  const rijen = kronen.map(k => { const o = new THREE.InstancedMesh(k.g, M.tooth.clone(), 16); o.frustumCulled = false; toothGroup.add(o); return o; });
  const tandM = new THREE.Matrix4(), tandP = new THREE.Vector3(), tandS = new THREE.Vector3();
  function zetTand(t) {
    const los = t.glow > 0; if (t.los === los && Math.abs(t.yWas - t.y.x) < 1e-5) return;
    t.los = t.m.visible = los; t.yWas = t.y.x;
    t.rij.setMatrixAt(t.nr, tandM.compose(tandP.set(t.g.position.x, LIP + t.y.x + t.m.position.y, t.g.position.z), t.g.quaternion, tandS.setScalar(los ? 0 : 1)));
    t.rij.instanceMatrix.needsUpdate = true;
  }
  function buildTeeth(n) {
    teeth.forEach(t => toothGroup.remove(t.g)); teeth.length = 0; rijen.forEach(o => { o.count = 0; });
    if (gum) { lower.remove(gum); gum.geometry.dispose(); }
    const pts = []; for (let i = 0; i <= 48; i++) { const p = arc(i / 48); pts.push(new THREE.Vector3(p.x, LIP + 0.015, p.z)); }
    gum = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, 0.085, 16, false), M.red);
    gum.scale.y = 0.55; gum.position.y = LIP * 0.45;
    shadowy(gum); lower.add(gum);
    for (let i = 0; i < n; i++) {
      const t = gelijk((i + 0.5) / n), p = arc(t), soort = +(Math.abs(t - 0.5) < 0.18), { w, h, d, g: kroon } = kronen[soort];
      const g = new THREE.Group();
      g.position.set(p.x, LIP, p.z);
      g.rotation.y = Math.atan2(-p.tz, p.tx);
      const m = new THREE.Mesh(kroon, M.tooth.clone()); m.position.y = h / 2 - 0.02;
      const hit = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, h + 0.25, d + 0.16), M.hit);
      hit.position.y = h / 2; hit.userData.i = i; hit.visible = false; // alleen om te raken
      g.add(m, hit); shadowy(g);
      toothGroup.add(g);
      teeth.push({ g, m, hit, h, y: { x: 0, v: 0 }, target: 0, glow: 0, i, rij: rijen[soort], nr: rijen[soort].count++ }); zetTand(teeth[i]);
    }
  }

  // Wijst aan welke tand je vast hebt: een pijl op de tong, want je vinger ligt op de tand zelf.
  const pijl = new THREE.Shape([[-0.085, 0], [0.085, 0], [0, 0.16]].map(p => new THREE.Vector2(...p)));
  const wijzer = new THREE.Mesh(new THREE.ShapeGeometry(pijl).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xd6ae62, side: THREE.DoubleSide, depthTest: false, transparent: true, toneMapped: false }));
  wijzer.renderOrder = 9; wijzer.visible = wijzer.castShadow = false; toothGroup.add(wijzer);
  const wit = M.tooth.color.clone(), goud = new THREE.Color(0xd6a23c);

  /* ---------- kop (scharniert achteraan) ---------- */
  const head = new THREE.Group(); head.position.copy(HINGE); root.add(head);
  const hw = new THREE.Group(); hw.position.set(-HINGE.x, -HINGE.y, -HINGE.z); head.add(hw);   // werk in wereldcoördinaten, kaak dicht
  const UB = 0.42; // onderkant bovenkaak in gesloten stand
  // Bovenkaak: een fijnmazige bol die we vervormen tot een snuit (superellipsoïde):
  // plat van onder, rond van boven, voorin smaller en lager, achterin hoger. Geen facetten.
  await adem();
  const ujG = new THREE.SphereGeometry(1, 128, 72);
  { const pos = ujG.attributes.position, sp = (a, e) => Math.sign(a) * Math.pow(Math.abs(a), e);
    for (let i = 0; i < pos.count; i++) {
      if (!(i & 2047)) await adem();
      let x = sp(pos.getX(i), 0.55), y = sp(pos.getY(i), 0.75), z = sp(pos.getZ(i), 0.55);
      z = 0.24 + z * 1.22;                                              // lengte: van -0.98 tot 1.46
      const front = THREE.MathUtils.clamp((z - 0.15) / 1.3, 0, 1), back = THREE.MathUtils.clamp((1.1 - z) / 2.0, 0, 1);
      x *= 0.95 * (1 - 0.2 * front * front);
      const top = THREE.MathUtils.smoothstep(pos.getY(i), 0.25, 0.9);
      y = y > 0 ? y * (0.3 + 0.2 * back + 0.05 * (1 - Math.abs(x))) : y * 0.12;
      if (top > 0) {
        const ax = Math.abs(x);
        // neusbulten voorop de snuit
        y += top * 0.085 * Math.exp(-((z - 1.02) ** 2) / 0.014 - ((ax - 0.2) ** 2) / 0.01);
        // oogheuvels
        y += top * 0.2 * Math.exp(-((z + 0.3) ** 2) / 0.04 - ((ax - 0.3) ** 2) / 0.03);
        // benige knobbels (osteodermen) in rijen over de snuit
        const k = Math.max(0, Math.sin(x * 15) * Math.sin(z * 12.5)), edge = THREE.MathUtils.clamp(1 - ax / 0.72, 0, 1) * THREE.MathUtils.clamp((1.25 - z) / 0.35, 0, 1) * THREE.MathUtils.clamp((z + 0.05) / 0.2, 0, 1);
        y += top * edge * 0.018 * k * k;
      }
      pos.setXYZ(i, x, y, z);
    }
    await adem(); normalen(ujG); }
  await adem();
  const upperJaw = new THREE.Mesh(ujG, M.green);
  upperJaw.position.y = UB + 0.12; hw.add(upperJaw);
  const palateG = new THREE.ShapeGeometry(jawShape(0.9, 0.94), 48); palateG.rotateX(Math.PI / 2);
  const palate = new THREE.Mesh(palateG, new THREE.MeshPhysicalMaterial({ color: 0xa8161f, roughness: 0.5, clearcoat: 0.6, side: THREE.DoubleSide }));
  palate.position.set(0, UB - 0.004, 0.02); hw.add(palate);
  // Bovenste tanden: kleine punten, tussen de onderste in.
  const fangs = [];
  for (let i = 0; i < 12; i++) {
    const p = arc((i + 1) / 13, 0.66, 0.92, 0.25, -14, 208);
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.13, 20));
    c.rotation.x = Math.PI; c.position.set(p.x, UB - 0.055, p.z); fangs.push(c);
  }
  hw.add(samen(fangs, M.tooth));
  // Neusgaten: donkere ovale gaatjes, precies op de neusbulten.
  const gaten = [];
  for (const sx of [-1, 1]) {
    await adem(); const y0 = surfY(upperJaw, sx * 0.2, 1.03);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.042, 32), M.hole); hole.scale.set(1.35, 0.8, 1);
    hole.rotation.set(-Math.PI / 2 + 0.28, 0, sx * 0.35); hole.position.set(sx * 0.2, UB + 0.12 + y0 + 0.004, 1.03); gaten.push(hole);
  }
  const neus = samen(gaten, M.hole); hw.add(neus);
  // Ogen: oogkas, oogbol met iris en pupil, en een boos ooglid.
  const eyes = [];
  for (const s of [-1, 1]) {
    await adem(); const eyeY = UB + 0.12 + surfY(upperJaw, s * 0.3, -0.27);
    const pivot = new THREE.Group(); pivot.position.set(s * 0.3, eyeY + 0.03, -0.24); hw.add(pivot);
    const look = new THREE.Group(); pivot.add(look);
    const ER = 0.205; const ballM = ball(ER, M.sclera, 1, 1, 1, 48); look.add(ballM);
    const iris = ball(ER * 0.56, M.iris, 1, 1, 0.3, 40); iris.position.z = ER * 0.86; look.add(iris);
    const pupil = ball(ER * 0.34, M.pupil, 0.6, 1, 0.26, 32); pupil.position.z = ER * 0.93; look.add(pupil);
    const glint = ball(0.022, new THREE.MeshBasicMaterial({ color: 0xffffff }), 1, 1, 0.4, 12); glint.position.set(0.055, 0.06, ER * 0.99); look.add(glint);
    // ooglid: bovenste helft van een bol, iets groter dan de oogbol
    const lidG = new THREE.SphereGeometry(ER * 1.16, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.5);
    const lid = new THREE.Mesh(lidG, M.green); pivot.add(lid);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(ER * 1.16, 0.022, 14, 64), M.greenDeep); rim.rotation.x = Math.PI / 2; lid.add(rim);
    await adem();
    // Wenkbrauw: een gebogen, taps toelopende rug boven het oog, binnenkant laag (boos).
    const brow = new THREE.Mesh(await loft(curve([[-s * 0.11, 0.15, 0.15], [-s * 0.01, 0.205, 0.11], [s * 0.1, 0.2, 0.05], [s * 0.18, 0.15, -0.02]]), profile([[0, 0.018], [0.4, 0.034], [1, 0.012]]), { seg: 40, rad: 16, flat: 0.7 }), M.greenDeep);
    pivot.add(brow);
    eyes.push({ s, pivot, look, lid, brow, lidOpen: 0.95, lidX: { x: 0.95, v: 0 } });
  }

  /* ---------- lijf: één geboetseerde vorm van nek tot staartpunt ---------- */
  // Hij hangt in het water: de nek ligt achter de kop, het lijf zakt schuin weg, de staartpunt steekt achteraan boven.
  const body = new THREE.Group(); root.add(body);
  const spine = curve([[0, -0.04, -0.55], [0, -0.1, -1.25], [0, -0.3, -1.95], [0, -0.66, -2.55], [0.12, -0.98, -3.05], [0.5, -1.12, -3.5], [1.05, -0.86, -3.72], [1.38, -0.32, -3.5], [1.47, 0.1, -3.22]]);
  const bodyProf = profile([[0, 0.74], [0.12, 0.8], [0.26, 0.7], [0.4, 0.62], [0.55, 0.42], [0.72, 0.22], [0.9, 0.1], [1, 0.012]]);
  const cTop = new THREE.Color(0x1c8a36), cBelly = new THREE.Color(0x9cc456), cMix = new THREE.Color();
  await adem();
  const bodyG = await loft(spine, bodyProf, {
    seg: 220, rad: 64, flat: 0.68,
    // rugschubben: twee rijen knobbels op het lijf, één kam op de staart
    disp: (t, a, r) => {
      const ridge = (a0, w) => { const da = ((a - a0 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI; return Math.exp(-(da * da) / w); };
      const beat = Math.pow(0.5 + 0.5 * Math.cos(t * Math.PI * 2 * 20), 2);
      const fade = THREE.MathUtils.smoothstep(t, 0.06, 0.16);
      const two = (ridge(Math.PI / 2 - 0.42, 0.012) + ridge(Math.PI / 2 + 0.42, 0.012)) * (1 - THREE.MathUtils.smoothstep(t, 0.45, 0.6));
      const one = ridge(Math.PI / 2, 0.02) * THREE.MathUtils.smoothstep(t, 0.45, 0.6) * (1 - THREE.MathUtils.smoothstep(t, 0.93, 1));
      return fade * beat * (two * 0.06 + one * 0.09) * Math.min(1, r * 2.2);
    },
    color: (t, a) => cMix.copy(cTop).lerp(cBelly, THREE.MathUtils.smoothstep(-Math.sin(a), 0.15, 0.75))
  });
  // Staart: hij zwiept als een golf. Die golf is een optelsom van vaste vervormingen (één per as, voor de sinus en de
  // cosinus van de tijd), dus de videokaart kan hem doen: wij zetten elk beeldje alleen zes gewichten.
  {
    const base = bodyG.attributes.position.array, nrm = bodyG.attributes.normal.array, n = bodyG.attributes.position.count;
    bodyG.morphAttributes.position = []; bodyG.morphAttributes.normal = []; bodyG.morphTargetsRelative = true;
    for (const as of [0, 1, 2]) for (const golf of [Math.cos, Math.sin]) {
      await adem();
      const d = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const tt = Math.floor(i / 65) / 220; if (tt < 0.4) continue;
        const w = THREE.MathUtils.smoothstep(tt, 0.42, 1);
        d[i * 3 + as] = golf(tt * 7) * [0.32 * w * w, 0.06 * w * w * w, 0.12 * w * w * (base[i * 3] > 0.3 ? 1 : 0.4)][as];
      }
      await adem(); const g = new THREE.BufferGeometry(); g.setIndex(bodyG.index); g.setAttribute('position', new THREE.BufferAttribute(base.map((v, i) => v + d[i]), 3)); normalen(g);
      bodyG.morphAttributes.position.push(new THREE.BufferAttribute(d, 3));
      bodyG.morphAttributes.normal.push(new THREE.BufferAttribute(g.attributes.normal.array.map((v, i) => v - nrm[i]), 3));
    }
  }
  await adem();
  const torso = new THREE.Mesh(bodyG, M.body); body.add(torso); torso.frustumCulled = false;
  function swayTail(time, kick) {
    const a = time * 1.7, k = 1 + kick / 0.32, s = Math.sin(a), c = Math.cos(a);
    [s * k, -c * k, Math.sin(a + 1.2), -Math.cos(a + 1.2), c, s].forEach((v, i) => { torso.morphTargetInfluences[i] = v; });
  }

  // Armpjes over de boei heen, met handjes die over de rand hangen.
  const RING = { c: new THREE.Vector3(0, WL + 0.02, -2.08), R: 0.9, r: 0.175 };
  async function arm(sx) {
    const path = curve([[sx * 0.42, -0.14, -1.86], [sx * 0.66, 0.08, -1.66], [sx * 0.86, 0.06, -1.48], [sx * 1.0, -0.1, -1.36]]);
    const delen = [new THREE.Mesh(await loft(path, profile([[0, 0.19], [0.45, 0.13], [0.8, 0.1], [1, 0.1]]), { seg: 60, rad: 28, flat: 0.85 }))];
    // Hand: de vingers groeien uit het eind van de arm (pols), lopen eerst door en buigen dan over de rand naar beneden.
    const W0 = path.getPoint(1), Tw = path.getTangent(1).normalize(), Sw = new THREE.Vector3().crossVectors(Tw, new THREE.Vector3(0, 1, 0)).normalize(), D = new THREE.Vector3(0, -1, 0);
    const P = (f, side, down) => W0.clone().addScaledVector(Tw, f).addScaledVector(Sw, side).addScaledVector(D, down);
    for (let f = 0; f < 4; f++) {
      const o = (f - 1.5) * 0.055;
      const fp = new THREE.CatmullRomCurve3([P(-0.06, o * 0.4, -0.01), P(0.04, o * 0.9, 0.0), P(0.1, o * 1.1, 0.05), P(0.12, o * 1.2, 0.14), P(0.1, o * 1.2, 0.2)]);
      delen.push(new THREE.Mesh(await loft(fp, profile([[0, 0.065], [0.3, 0.045], [0.85, 0.034], [1, 0.006]]), { seg: 30, rad: 16 })));
    }
    return delen;
  }
  body.add(samen([...await arm(1), ...await arm(-1)], M.green));
  await adem();
  // Achterpoten onder water, peddelend.
  const legs = [];
  for (const sx of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(sx * 0.36, -0.82, -2.75); body.add(g);
    const path = curve([[0, 0, 0], [sx * 0.3, -0.1, 0.05], [sx * 0.5, -0.26, 0.15], [sx * 0.58, -0.38, 0.3]]);
    g.add(new THREE.Mesh(await loft(path, profile([[0, 0.24], [0.5, 0.14], [0.85, 0.1], [1, 0.02]]), { seg: 40, rad: 24 }), M.green));
    legs.push({ g, sx });
  }

  await adem();
  /* ---------- de boei, om zijn middel op het water ---------- */
  const buoyG = new THREE.TorusGeometry(RING.R, RING.r, 36, 160);
  { const pos = buoyG.attributes.position, col = [], red = new THREE.Color(0x8c2227), wht = new THREE.Color(0xf6f2ea);
    for (let i = 0; i < pos.count; i++) { const a = Math.atan2(pos.getY(i), pos.getX(i)) + Math.PI; const seg = Math.floor(a / (Math.PI / 4)) % 2; const c = seg ? red : wht; col.push(c.r, c.g, c.b); }
    buoyG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); }
  buoyG.rotateX(Math.PI / 2);
  const buoy = new THREE.Mesh(buoyG, M.buoy); buoy.position.copy(RING.c); buoy.rotation.set(0.05, 0.2, 0.04); body.add(buoy);
  const touw = [];
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2 + Math.PI / 8, r = new THREE.Mesh(new THREE.TorusGeometry(RING.r + 0.012, 0.014, 10, 40));
    await adem(); r.position.set(Math.cos(a) * RING.R, 0, -Math.sin(a) * RING.R); r.rotation.y = a; touw.push(r);
  }
  buoy.add(samen(touw, M.rope));

  await adem();
  /* ---------- water: de golvende achtergrond van de pagina ís het water ---------- */
  // Alles boven de waterlijn tekenen we gewoon; wat eronder zit alleen als donkere schim, alsof je het door het water ziet.
  const overlays = [];
  // Schaduw op het water
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.3 }));
  shadowPlane.rotation.x = -Math.PI / 2; shadowPlane.position.y = WL + 0.002; shadowPlane.receiveShadow = true; scene.add(shadowPlane); overlays.push(shadowPlane);
  // Kringen in de lijnkleur van de golven: ze lopen weg van de boei, de bek en de staartpunt.
  const ripples = [], rippleG = new THREE.RingGeometry(1, 1.022, 160, 1);
  const SRC = [{ x: 0, z: 0.25, sx: 0.86, sz: 1.3, r0: 1.0, every: 2.2, off: 0 }, { x: RING.c.x, z: RING.c.z, sx: 1, sz: 1, r0: RING.R + RING.r + 0.04, every: 1.9, off: 0.9 }, { x: 1.47, z: -3.22, sx: 1, sz: 1, r0: 0.12, every: 1.6, off: 0.4 }];
  function ripple(src, t0, amp = 1, speed = 0.55, life = 3.6) {
    const m = new THREE.Mesh(rippleG, new THREE.MeshBasicMaterial({ color: 0x7f9fcf, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }));   // plat, dus een keer tekenen is genoeg
    m.rotation.x = -Math.PI / 2; m.position.set(src.x, WL + 0.004, src.z); m.renderOrder = 3; body.add(m); overlays.push(m);
    ripples.push({ m, src, t0, amp, speed, life });
  }
  const nextAt = SRC.map(s0 => s0.off);
  // Schuimrandjes waar de boei en de kaak het water raken.
  const foamTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 8; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.35, 'rgba(255,255,255,0.9)'); g.addColorStop(0.5, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 8); const t = new THREE.CanvasTexture(c); return t; })();
  function foamRing(r0, r1, o) {
    const g = new THREE.RingGeometry(r0, r1, 128, 1); const uv = g.attributes.uv, p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const d = Math.hypot(p.getX(i), p.getY(i)); uv.setXY(i, (d - r0) / (r1 - r0), 0.5); }
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: foamTex, transparent: true, opacity: o, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.renderOrder = 3; return m;
  }
  const foamOut = foamRing(RING.R + RING.r - 0.03, RING.R + RING.r + 0.16, 0.5), foamIn = foamRing(RING.R - RING.r - 0.12, RING.R - RING.r + 0.03, 0.35);
  for (const f of [foamOut, foamIn]) { f.position.set(RING.c.x, WL + 0.006, RING.c.z); body.add(f); overlays.push(f); }
  const foamJaw = new THREE.Mesh(new THREE.ShapeGeometry(jawShape(1.17, 1.12), 64), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }));
  foamJaw.rotation.x = Math.PI / 2; foamJaw.position.set(0, WL + 0.006, 0.02); foamJaw.renderOrder = 3; lower.add(foamJaw); overlays.push(foamJaw);

  shadowy(root); await adem();
  // Een eigen schaduwmateriaal voor wat anders is dan de rest: dan hoeft three.js niet elk beeldje van programma te wisselen.
  for (const o of [torso, ...rijen]) o.customDepthMaterial = schaduwMesh(vorm0).material;
  // Deze werpen geen schaduw die je kunt zien: ze liggen plat op de kop of het water, of helemaal onder water.
  for (const o of [neus, foamOut, foamIn, ...legs.map(l => l.g.children[0])]) o.castShadow = false;
  buildTeeth(opts.teeth || 13);
  const clipAll = () => root.traverse(o => { if (o.isMesh && !overlays.includes(o)) [].concat(o.material).forEach(m => { if (m !== M.hit) m.clippingPlanes = [ABOVE]; }); });
  clipAll();
  root.position.set(0, 0, 0.55);
  root.rotation.y = 0.0;

  /* ---------- camera en slepen ---------- */
  // Twee standpunten: op het voorblad de hele krokodil schuin, in het spel van voren op de bek, zodat elke tand zo groot is als kan.
  // fov: van dichtbij of met een lange lens. vul: de verhouding van het kader waarop de afstand klopt; is het smaller, dan verder weg.
  const FRAMES = { cover: { yaw: 0.62, pitch: 0.46, dist: 8.3, t: [0.0, 0.2, -0.25], fov: 30, vul: 1.15 }, game: { yaw: 0.08, pitch: 0.82, dist: 9.5, t: [0, 0.44, 0.24], fov: 16, vul: 0.886 } };
  const target = new THREE.Vector3(), view = { idle: 0 };
  let W = 1, H = 1, frame = '';
  function kader(f) { if (f === frame) return; frame = f; const F = FRAMES[f]; view.yaw = view.yaw0 = F.yaw; view.pitch = view.pitch0 = F.pitch; view.dist = F.dist; view.vul = F.vul; target.set(...F.t); camera.fov = F.fov; camera.updateProjectionMatrix(); }
  kader('game');
  const rustig = !!opts.rustig; // minder beweging: hij ligt stil, alleen tanden en kaak bewegen
  const loep = { z: 1, x: 0, y: 0, doel: 1 };
  function placeCamera(shake) {
    const asp = W / H, d = view.dist * Math.max(1, view.vul / asp) * (frame === 'game' && H < 340 ? 1.09 : 1); // laag scherm: iets verder weg, dan blijven de ogen heel
    camera.position.set(target.x + d * Math.cos(view.pitch) * Math.sin(view.yaw), target.y + d * Math.sin(view.pitch), target.z + d * Math.cos(view.pitch) * Math.cos(view.yaw));
    if (shake) camera.position.add(shake);
    camera.lookAt(target);
    // vergroten rond de vinger: het punt eronder blijft liggen
    if (loep.z > 1.001) camera.setViewOffset(W, H, loep.x - loep.x / loep.z, loep.y - loep.y / loep.z, W / loep.z, H / loep.z); else if (camera.view && camera.view.enabled) camera.clearViewOffset();
  }
  function resize() {
    const r = canvas.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
  }

  /* ---------- toestand en veren ---------- */
  const jaw = { x: OPEN, v: 0 }, jawCfg = { target: OPEN, k: 60, c: 11 };
  const bob = { x: 0, v: 0 };
  let tailKick = 0, clockT = 0, closed = false, tension = 0, shakeAmt = 0, breath = 0, blinkT = 2 + Math.random() * 3, lookAt = null, hover = -1;
  const spring = (s, tgt, k, c, dt) => { const a = k * (tgt - s.x) - c * s.v; s.v += a * dt; s.x += s.v * dt; };
  const pressed = new Set();

  function setPressed(list) {
    pressed.clear(); (list || []).forEach(i => pressed.add(i));
    teeth.forEach(t => { t.target = pressed.has(t.i) ? -0.21 : 0; t.y.x = t.target; t.y.v = 0; });
  }
  function setClosed(c) { closed = c; jawCfg.target = c ? 0 : OPEN; jaw.x = jawCfg.target; jaw.v = 0; }

  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function press(i, bite, onSnap) {
    const t = teeth[i]; if (!t || pressed.has(i)) return;
    pressed.add(i); t.target = -0.21; t.y.v = -2.6; t.glow = 1;
    lookAt = t; setTimeout(() => { if (lookAt === t) lookAt = null; }, 900);
    if (!bite) {
      if (rustig) return;
      // Spanning: de kaak trilt even mee, soms schrikt hij een beetje.
      jaw.v -= 0.9 + Math.random() * 0.6;
      if (Math.random() < 0.25) eyes.forEach(e => { e.lidX.v -= 8; });
      return;
    }
    tension = 1; eyes.forEach(e => { e.lidX.x = 1.25; e.lidX.v = 4; });
    await wait(420); // even inhouden, het geluid loopt intussen op (zie tap in index.html)
    // HAP: harde veer naar dicht, met een tik over het nulpunt.
    closed = true; tension = 0;
    Object.assign(jawCfg, { target: -0.035, k: 1400, c: 26 }); jaw.v = 9;
    await wait(85);
    onSnap && onSnap();
    // plons: de krokodil duikt even, een golf loopt van de bek weg
    if (!rustig) { shakeAmt = 1; bob.v += 1.6; tailKick = 0.35; for (let k = 0; k < 4; k++) ripple(SRC[0], clockT + k * 0.12, 1.6 - k * 0.25, 1.3, 2.4); }
    await wait(260);
    Object.assign(jawCfg, { target: 0, k: 300, c: 22 });
    await wait(200);
  }
  async function reset() {
    closed = false; pressed.clear();
    Object.assign(jawCfg, { target: OPEN, k: 26, c: 8.5 });
    await wait(260);
    teeth.forEach((t, k) => setTimeout(() => { t.target = 0; t.y.v = 1.8; }, k * 45));
    await wait(teeth.length * 45 + 300);
    Object.assign(jawCfg, { target: OPEN, k: 60, c: 11 });
  }

  /* ---------- aanraken ---------- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(ev) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    // De raakvlakken zijn ruim en overlappen; kies daarom de tand waarvan de kroon het dichtst bij de vinger op het scherm ligt.
    const open = teeth.filter(t => !pressed.has(t.i));
    const hits = new Set(ray.intersectObjects(open.map(t => t.hit), false).map(h => h.object.userData.i));
    let best = -1, bd = Infinity;
    for (const t of open) {
      const v = t.m.localToWorld(new THREE.Vector3(0, t.h / 2, 0)).project(camera);
      const px = (v.x + 1) / 2 * r.width, py = (1 - v.y) / 2 * r.height, d = Math.hypot(px - (ev.clientX - r.left), py - (ev.clientY - r.top));
      const reach = hits.has(t.i) ? Infinity : 40;
      if (d < bd && d < reach) { bd = d; best = t.i; }
    }
    return best;
  }
  // Midden op een tand die al in is: dubbel getikt. Dan niet de buurtand pakken, want die is voor de volgende speler.
  // Ligt een open tand dichterbij, dan is die bedoeld.
  function opIngedrukt(e) {
    const r = canvas.getBoundingClientRect(), max = Math.min(18, tussen() * loep.z * 0.45);
    const ver = (t, ...ys) => Math.min(...ys.map(y => { const v = t.g.localToWorld(new THREE.Vector3(0, y, 0)).project(camera); return Math.hypot((v.x + 1) / 2 * r.width - e.clientX + r.left, (1 - v.y) / 2 * r.height - e.clientY + r.top); }));
    const dicht = Math.min(max, ...teeth.filter(t => !pressed.has(t.i)).map(t => ver(t, t.h / 2, t.h)));
    return teeth.some(t => pressed.has(t.i) && ver(t, t.h - t.y.x, t.h) < dicht); // waar hij stond en waar hij nu is
  }
  // Kleinste afstand op het scherm tussen twee buren als ze omhoog staan, zonder vergroting.
  function tussen() {
    const p = teeth.map(t => t.g.localToWorld(new THREE.Vector3(0, t.h - t.y.x, 0)).project(camera));
    return Math.min(...p.slice(1).map((a, i) => Math.hypot((a.x - p[i].x) * W, (a.y - p[i].y) * H))) / 2 / loep.z;
  }
  // Tikken en aanwijzen tegelijk, zonder schakelaar. Vinger neer: de dichtstbijzijnde tand zakt een stukje en wordt goud. Een tik drukt
  // die tand in, ook als de vinger een beetje verschuift. Na HOUD ms, of voorbij SCHUIF px, begint het aanwijzen: pijl en vergroting,
  // schuiven wisselt van tand, loslaten kiest en wegschuiven annuleert. Vinger neer naast de tanden: draaien.
  const HOUD = 200, SCHUIF = 10;
  let vast = -1, down = null;
  function pak(i) {
    if (i === vast) return false; const oud = teeth[vast]; vast = i;
    if (oud && !pressed.has(oud.i)) oud.target = 0;
    const t = teeth[i]; wijzer.visible = !!t && !!down.wijst; if (!t) return false;
    t.target = -0.07; const { x, z } = t.g.position, l = Math.hypot(x, z - 0.2); // van het midden van de bek naar de tand
    wijzer.position.set(x - x / l * 0.35, LIP + t.h * 0.6, z - (z - 0.2) / l * 0.35); wijzer.rotation.y = Math.atan2(x, z - 0.2);
    return true;
  }
  const wijs = () => { down.wijst = true; wijzer.visible = vast >= 0; loep.doel = down.loep; };
  const los = () => { pak(-1); loep.doel = 1; down = null; };
  const kies = () => { const i = vast; los(); if (i >= 0 && !closed && opts.onTooth) opts.onTooth(i); };
  canvas.addEventListener('pointerdown', e => {
    const i = closed || tension ? -1 : pick(e);
    if (down) { // tweede vinger terwijl de eerste er nog op staat: twee snelle tikken achter elkaar, de eerste telt gewoon
      if (i < 0 || !down.tanden || down.wijst) return;
      kies();
    }
    down = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: view.yaw, pitch: view.pitch, t: performance.now() };
    if (i >= 0) {
      down.tanden = true; down.loep = THREE.MathUtils.clamp(48 / tussen(), 1, 1.5); if (!opIngedrukt(e)) pak(i);
      const r = canvas.getBoundingClientRect(); if (loep.z < 1.01) { loep.x = e.clientX - r.left; loep.y = e.clientY - r.top; }
    }
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (down && e.pointerId !== down.id) return;
    if (down) {
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (Math.hypot(dx, dy) > SCHUIF + 0.5) down.moved = true; // half pixel speling voor afronding
      if (!down.moved) return;
      if (down.tanden) { if (!down.wijst) wijs(); if (pak(pick(e)) && opts.onWijs) opts.onWijs(vast); return; }
      view.yaw = THREE.MathUtils.clamp(down.yaw - dx * 0.008, -1.1, 1.1); view.pitch = THREE.MathUtils.clamp(down.pitch + dy * 0.006, 0.18, 1.05); view.idle = 0;
    } else if (e.pointerType === 'mouse') { hover = closed ? -1 : pick(e); canvas.style.cursor = hover >= 0 ? 'pointer' : 'grab'; }
  });
  canvas.addEventListener('pointerup', e => { if (down && e.pointerId === down.id) kies(); });
  canvas.addEventListener('pointercancel', e => { if (down && e.pointerId === down.id) los(); });
  canvas.addEventListener('pointerleave', () => { hover = -1; });

  /* ---------- animatielus ---------- */
  const clock = new THREE.Clock();
  let wanted = false;
  const tmpV = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), dummy = new THREE.Object3D(), shakeV = new THREE.Vector3();
  let running = false, raf = 0, om = false;
  // Raakt niemand hem aan, dan komt hij na 20 s in een paar tellen tot rust en stopt het tekenen. wek() laat hem weer drijven.
  let tijd = 0, vaart = 1, raak = performance.now(), slaapt = false;
  const wek = () => { raak = performance.now(); if (slaapt) { slaapt = false; if (wanted && !document.hidden) start(); } };
  for (const e of ['pointerdown', 'pointermove']) canvas.addEventListener(e, wek);
  function tick() {
    raf = requestAnimationFrame(tick);
    // Drijft hij alleen wat, dan is om het andere beeldje genoeg. Gebeurt er iets, dan elk beeldje.
    om = !om; if (om && !down && loep.z === 1 && !tension && !shakeAmt && Math.abs(jaw.v) < 0.1 && tailKick <= 0 && teeth.every(tt => Math.abs(tt.y.v) < 0.05)) return;
    const dt = Math.min(clock.getDelta(), 1 / 20), bezig = !!down || loep.z !== 1 || tension > 0 || shakeAmt > 0 || tailKick > 0 || Math.abs(jaw.v) > 0.1 || teeth.some(tt => Math.abs(tt.y.v) > 0.05);
    if (bezig) raak = performance.now();
    vaart = Math.max(0, Math.min(1, vaart + (performance.now() - raak < 20000 ? dt : -dt / 5)));
    if (!rustig) tijd += dt * vaart * vaart * (3 - 2 * vaart);
    const t = tijd;
    const sub = 6, h = dt / sub;
    // kaak
    const idle = closed ? 0 : 0.018 * Math.sin(t * 1.7) + 0.008 * Math.sin(t * 4.3);
    const trem = tension && !rustig ? (Math.random() - 0.5) * 0.05 : 0;
    for (let k = 0; k < sub; k++) spring(jaw, jawCfg.target + idle + trem, jawCfg.k, jawCfg.c, h);
    head.rotation.x = -jaw.x;
    // ademen
    // drijven: zacht deinen en kantelen, poten peddelen, water golft
    breath = Math.sin(t * 1.4);
    root.position.y = 0.018 * Math.sin(t * 1.05) - bob.x;
    root.rotation.z = 0.018 * Math.sin(t * 0.8);
    root.rotation.x = 0.012 * Math.sin(t * 0.9 + 1.1);
    for (let k = 0; k < sub; k++) spring(bob, 0, 40, 6, h);
    legs.forEach((l, k) => { l.g.rotation.x = 0.35 * Math.sin(t * 2.2 + k * Math.PI); });
    tailKick = Math.max(0, tailKick - dt * 0.6); swayTail(t * (1 + tailKick * 2.5), tailKick);
    clockT = t;
    SRC.forEach((sr, k) => { if (t >= nextAt[k]) { ripple(sr, t); nextAt[k] = t + sr.every; } });
    for (let k = ripples.length - 1; k >= 0; k--) {
      const r = ripples[k], a = (t - r.t0) / r.life;
      if (a >= 1) { body.remove(r.m); r.m.material.dispose(); overlays.splice(overlays.indexOf(r.m), 1); ripples.splice(k, 1); continue; }
      if (a < 0) { r.m.visible = false; continue; }
      const rad = r.src.r0 + a * r.life * r.speed;
      r.m.scale.set(rad * r.src.sx, rad * r.src.sz, 1); r.m.visible = true;
      r.m.material.opacity = Math.min(1, a * 6) * (1 - a) * (1 - a) * 0.55 * r.amp;
    }
    foamOut.material.opacity = 0.42 + 0.12 * Math.sin(t * 1.3); foamIn.material.opacity = 0.3 + 0.1 * Math.sin(t * 1.7 + 1);
    // tanden
    teeth.forEach(tt => {
      for (let k = 0; k < sub; k++) spring(tt.y, tt.target, 420, 18, h);
      tt.g.position.y = LIP + tt.y.x;
      const hl = tt.i === vast ? 1 : (!closed && hover === tt.i && !pressed.has(tt.i)) ? 0.35 : 0;
      tt.glow = Math.max(hl, tt.glow - dt * 2.2);
      tt.m.material.color.lerpColors(wit, goud, tt.glow); tt.m.material.emissive.setHex(0xc8a25a); tt.m.material.emissiveIntensity = tt.glow * 0.3; zetTand(tt);
    });
    // ogen: knipperen, kijken
    if (!rustig && vaart === 1) blinkT -= dt; // niet meer knipperen als hij tot rust komt: anders blijft hij met dichte ogen liggen
    if (blinkT < 0) { blinkT = 2.5 + Math.random() * 4; eyes.forEach(e => { e.lidX.v -= 22; }); }
    const lookTarget = lookAt && !rustig ? lookAt.g.getWorldPosition(tmpV) : camera.position;
    eyes.forEach(e => {
      const open = tension ? 1.3 : closed ? 0.7 : e.lidOpen;
      for (let k = 0; k < sub; k++) spring(e.lidX, open, 180, 14, h);
      e.lid.rotation.x = Math.PI / 2 - Math.max(-0.05, e.lidX.x) * 1.6;   // 0 = dicht, 0.95 = chagrijnig half, 1.3 = wijd open
      e.lid.rotation.z = e.s * (closed ? 0.42 : 0.32);
      e.brow.position.y = tension ? 0.05 : 0;
      dummy.position.setFromMatrixPosition(e.look.matrixWorld);
      dummy.lookAt(lookTarget);
      // naar lokale ruimte van de pivot
      e.pivot.getWorldQuaternion(tmpQ).invert();
      dummy.quaternion.premultiply(tmpQ);
      e.look.quaternion.slerp(dummy.quaternion, rustig ? 1 : 1 - Math.pow(0.0008, dt));
    });
    if (down && down.tanden && !down.wijst && performance.now() - down.t >= HOUD) wijs();
    loep.z += (loep.doel - loep.z) * (rustig ? 1 : 1 - Math.pow(0.000001, dt)); if (Math.abs(loep.z - loep.doel) < 0.002) loep.z = loep.doel;
    // camera: zakt na slepen terug, en schudt bij een hap
    if (!down) { view.idle += dt; if (view.idle > 2.5) { view.yaw += (view.yaw0 - view.yaw) * (1 - Math.pow(0.2, dt)); view.pitch += (view.pitch0 - view.pitch) * (1 - Math.pow(0.2, dt)); } }
    shakeAmt = Math.max(0, shakeAmt - dt * 2.8);
    const sa = shakeAmt * shakeAmt * 0.12;
    shakeV.set((Math.random() - 0.5) * sa, (Math.random() - 0.5) * sa, (Math.random() - 0.5) * sa);
    placeCamera(shakeV);
    draw();
    if (!vaart) { slaapt = true; stop(); }
  }
  // Twee passen: eerst de schim onder water, dan alles boven de waterlijn eroverheen. De bek steekt altijd boven water uit, de poten nooit.
  function draw() {
    renderer.autoClear = false; renderer.clear();
    const vis = overlays.map(o => o.visible); overlays.forEach(o => { o.visible = false; });
    const boven = [head, toothGroup, gum, tongue, throat]; boven.forEach(o => { o.visible = false; }); legs.forEach(l => { l.g.visible = true; });
    scene.overrideMaterial = silMat; renderer.shadowMap.autoUpdate = false; renderer.render(scene, camera);
    scene.overrideMaterial = null; boven.forEach(o => { o.visible = true; }); legs.forEach(l => { l.g.visible = false; }); overlays.forEach((o, k) => { o.visible = vis[k]; });
    renderer.clearDepth(); renderer.shadowMap.autoUpdate = true; scene.matrixWorldAutoUpdate = false; renderer.render(scene, camera); scene.matrixWorldAutoUpdate = true;
  }
  function start() { if (running || slaapt) return; running = true; clock.getDelta(); tick(); }
  function stop() { running = false; cancelAnimationFrame(raf); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else if (wanted) start(); });

  const ro = new ResizeObserver(() => { resize(); if (!running) { placeCamera(); draw(); } });
  resize(); placeCamera();
  // Alles aanvragen en een keer los tekenen (ook een kring, die er pas komt als hij beweegt), zodat het eerste echte beeld en de eerste hap niet haperen.
  ripple(SRC[0], -99);
  const alle = []; root.traverse(o => { if (o.isMesh && o.material !== M.hit) [].concat(o.material).forEach(m => alle.push(new THREE.Mesh(o.geometry, m))); });
  await lichtKlaar;
  await vraagAan(renderer, [...alle, ...rijen, shadowPlane, new THREE.Mesh(bodyG, silMat)], scene, camera);
  await vraagAan(renderer, [schaduwMesh(bodyG), schaduwMesh(vorm0, { side: THREE.DoubleSide }), new THREE.InstancedMesh(vorm0, schaduwMesh(vorm0).material, 1)], scene, camera, doel0);
  await af(renderer); await warm(renderer, scene, camera, draw); staat(); ro.observe(canvas);

  return {
    start() { wanted = true; start(); },
    stop() { wanted = false; stop(); },
    press(...a) { wek(); return press(...a); }, reset(...a) { wek(); return reset(...a); }, setPressed(l) { wek(); setPressed(l); }, setClosed(c) { wek(); setClosed(c); },
    setTeeth(n) { wek(); if (n !== teeth.length) { buildTeeth(n); clipAll(); setPressed([...pressed]); } },
    frame(f) { wek(); kader(f); },
    get busy() { return tension > 0; },
    view, target,
    pickAt(x, y) { return pick({ clientX: x, clientY: y }); },
    // Schermpositie van een tand (voor tests en hints).
    screen(i) { const t = teeth[i]; if (!t) return null; const v = t.m.localToWorld(new THREE.Vector3(0, t.h / 2, 0)).project(camera); const r = canvas.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; },
    renderer
  };
}
