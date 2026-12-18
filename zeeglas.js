/* BOEI Zeeglas: glazen lenzen op de golven, getekend in WebGL.
   Gebaseerd op glass-webgl.js uit liquidglass.dev (MIT, vendor/liquidglass). Verschillen: de lensvorm wordt gemaakt op
   de rustmaat van een element, en de golven tekent de videokaart zelf (B.sea.golven uit kit.js) in een textuur. Er gaat
   dus nooit een plaatje van het scherm heen en weer.

     const glas = createZeeglas(canvas, B.sea);
     glas.render(lenzen);  // lenzen: [{ x, y, mw, mh, radius, tint, ...optiek }]
                           // x/y: plek op de golven (CSS px), mw/mh: maat
                           // tint: [r, g, b, sterkte] (0..1), licht het glas op in die kleur (screen)
   De lenzen komen naast en onder elkaar op het canvas, alleen zo groot als nodig. render zet bij elke lens ax/ay:
   de plek op het canvas, in echte pixels. */
import { DEFAULTS, renderLensMap } from './vendor/liquidglass/liquid-glass.js';

const VERT = `
attribute vec2 aPos;
uniform vec2 uResolution;
uniform vec2 uPlek;
varying vec2 vPos;
void main() {
  vPos = aPos - uPlek;
  vec2 clip = aPos / uResolution * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uSource;
uniform sampler2D uMap;
uniform vec2 uCanvas;
uniform vec4 uLens;
uniform vec3 uScale;
uniform vec4 uTint;
varying vec2 vPos;
vec4 src(vec2 p) { return texture2D(uSource, clamp((uLens.xy + p) / uCanvas, 0.0, 1.0)); }
void main() {
  vec4 map = texture2D(uMap, vPos / uLens.zw);
  if (map.a <= 0.0) discard;
  vec2 bend = map.rg - 0.5019608;
  float r = src(vPos + bend * uScale.r).r;
  float g = src(vPos + bend * uScale.g).g;
  float b = src(vPos + bend * uScale.b).b;
  float rim = max(0.0, map.b * 2.0 - 1.0039216);
  vec3 color = vec3(r, g, b);
  color = mix(color, 1.0 - (1.0 - color) * (1.0 - uTint.rgb), uTint.a);
  color = min(vec3(1.0), color + rim);
  gl_FragColor = vec4(color * map.a, map.a);
}`;

const VORM = ['radius', 'bezel', 'curvature', 'ior', 'invert', 'specular', 'specularWidth', 'lightAngle'];
const UNIFORMS = ['uResolution', 'uPlek', 'uCanvas', 'uLens', 'uScale', 'uTint', 'uSource', 'uMap'];

export function createZeeglas(canvas, zee) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true, depth: false });
  if (!gl) throw new Error('Geen WebGL');
  let program, loc, aPos, buffer, golven, bron, fbo, vormen, bronW, bronH;
  function maak() {
    program = link(gl, VERT, FRAG);
    loc = {};
    for (const n of UNIFORMS) loc[n] = gl.getUniformLocation(program, n);
    aPos = gl.getAttribLocation(program, 'aPos');
    buffer = gl.createBuffer();
    golven = zee.golven(gl);
    bron = texture(gl); fbo = gl.createFramebuffer(); bronW = bronH = 0;
    vormen = new Map(); // sleutel -> texture
  }
  maak();
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', maak);

  function vorm(l) {
    const p = { ...DEFAULTS, ...l, width: l.mw, height: l.mh };
    const key = [p.width, p.height, ...VORM.map(k => p[k])].join('|') + '|' + zee.dpr;
    let t = vormen.get(key);
    if (!t) {
      t = texture(gl);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, renderLensMap(p, zee.dpr).canvas);
      if (vormen.size > 40) { const [k0, t0] = vormen.entries().next().value; gl.deleteTexture(t0); vormen.delete(k0); }
      vormen.set(key, t);
    }
    return t;
  }

  // De golven van dit moment in de textuur.
  function ververs() {
    const w = Math.round(zee.W * zee.dpr), h = Math.round(zee.H * zee.dpr);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, bron);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    if (w !== bronW || h !== bronH) {
      bronW = w; bronH = h;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, bron, 0);
    }
    gl.bindTexture(gl.TEXTURE_2D, null);
    golven(zee.t, zee.W, zee.H, zee.dpr, -1);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, bron);
  }

  return {
    render(lenzen) {
      if (gl.isContextLost() || !lenzen.length || !zee.W) return;
      // Plek zoeken: rijen naast elkaar, met een pixel ertussen.
      const r = zee.dpr, breed = Math.max(Math.round(zee.W * r), ...lenzen.map(l => Math.ceil(l.mw * r)));
      let x = 0, y = 0, rij = 0;
      for (const l of lenzen) {
        const w = Math.ceil(l.mw * r) + 1, h = Math.ceil(l.mh * r) + 1;
        if (x + w > breed + 1) { x = 0; y += rij; rij = 0; }
        l.ax = x; l.ay = y; x += w; rij = Math.max(rij, h);
      }
      // Alleen groeien: steeds een andere maat kost meer dan een wat te groot canvas.
      if (canvas.width !== breed || canvas.height < y + rij) { canvas.width = breed; canvas.height = Math.max(canvas.height, y + rij); }
      ververs();
      gl.useProgram(program);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.disable(gl.BLEND); // de lenzen raken elkaar niet
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1i(loc.uSource, 0);
      gl.uniform1i(loc.uMap, 1);
      gl.uniform2f(loc.uResolution, canvas.width / r, canvas.height / r);
      gl.uniform2f(loc.uCanvas, zee.W, zee.H);
      gl.activeTexture(gl.TEXTURE1);
      for (const l of lenzen) {
        const p = { ...DEFAULTS, ...l }, bend = 2 * p.refraction, t = l.tint || [0, 0, 0, 0];
        gl.bindTexture(gl.TEXTURE_2D, vorm(l));
        gl.uniform3f(loc.uScale, bend, bend * (1 + p.chroma / 2), bend * (1 + p.chroma));
        gl.uniform4f(loc.uTint, t[0], t[1], t[2], t[3]);
        gl.uniform4f(loc.uLens, l.x, l.y, l.mw, l.mh);
        const ax = l.ax / r, ay = l.ay / r, bx = ax + l.mw, by = ay + l.mh;
        gl.uniform2f(loc.uPlek, ax, ay);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([ax, ay, bx, ay, ax, by, ax, by, bx, ay, bx, by]), gl.DYNAMIC_DRAW);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
    },
  };
}

function texture(gl) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return t;
}

function link(gl, vs, fs) {
  const program = gl.createProgram();
  for (const [type, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, s);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program, sh);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  return program;
}
