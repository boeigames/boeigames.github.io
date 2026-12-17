/* BOEI Zeeglas: glazen lenzen op de golven, getekend in WebGL.
   Gebaseerd op glass-webgl.js uit liquidglass.dev (MIT, vendor/liquidglass). Verschil: de lensvorm wordt
   gemaakt op de rustmaat van een element en bij indrukken of opzwellen alleen opgerekt. Zo hoeft er tijdens
   een animatie niets opnieuw berekend te worden.

     const zee = createZeeglas(canvas, bronCanvas);
     zee.render(lenzen);   // lenzen: [{ x, y, width, height, mw, mh, radius, tint, ...optiek }]
                           // x/y/width/height: waar hij nu staat (CSS px), mw/mh: rustmaat voor de vorm
                           // tint: [r, g, b, sterkte] (0..1), licht het glas op in die kleur (screen)
                           // alpha: 0..1, laat het glas mee vervagen (standaard 1)
                           // clip: { x, y, width, height }, teken alleen binnen dit vak (een scrollende lijst)
     zee.render(lenzen, { zee: false });  // alleen de lenzen, op een doorzichtige achtergrond */
import { DEFAULTS, renderLensMap } from './vendor/liquidglass/liquid-glass.js';

const VERT = `
attribute vec2 aPos;
uniform vec2 uResolution;
varying vec2 vPos;
void main() {
  vPos = aPos;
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
uniform float uAlpha;
varying vec2 vPos;
vec4 src(vec2 p) { return texture2D(uSource, clamp(p / uCanvas, 0.0, 1.0)); }
void main() {
  if (uLens.z <= 0.0) { gl_FragColor = src(vPos); return; }
  vec4 map = texture2D(uMap, (vPos - uLens.xy) / uLens.zw);
  if (map.a <= 0.0) discard;
  vec2 bend = map.rg - 0.5019608;
  float r = src(vPos + bend * uScale.r).r;
  float g = src(vPos + bend * uScale.g).g;
  float b = src(vPos + bend * uScale.b).b;
  float rim = max(0.0, map.b * 2.0 - 1.0039216);
  vec3 color = vec3(r, g, b);
  color = mix(color, 1.0 - (1.0 - color) * (1.0 - uTint.rgb), uTint.a);
  color = min(vec3(1.0), color + rim);
  gl_FragColor = vec4(color * map.a, map.a) * uAlpha;
}`;

const VORM = ['radius', 'bezel', 'curvature', 'ior', 'invert', 'specular', 'specularWidth', 'lightAngle'];

export function createZeeglas(canvas, source) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) throw new Error('Geen WebGL');
  const program = link(gl, VERT, FRAG);
  gl.useProgram(program);
  const loc = {};
  for (const n of ['uResolution', 'uCanvas', 'uLens', 'uScale', 'uTint', 'uAlpha', 'uSource', 'uMap']) loc[n] = gl.getUniformLocation(program, n);
  const aPos = gl.getAttribLocation(program, 'aPos');
  gl.uniform1i(loc.uSource, 0);
  gl.uniform1i(loc.uMap, 1);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  const bron = texture(gl);
  const vormen = new Map(); // sleutel -> texture
  const ratio = () => Math.min(window.devicePixelRatio || 1, 2);

  function vorm(l) {
    const p = { ...DEFAULTS, ...l, width: l.mw, height: l.mh };
    const key = [p.width, p.height, ...VORM.map(k => p[k])].join('|') + '|' + ratio();
    let t = vormen.get(key);
    if (!t) {
      t = texture(gl);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, renderLensMap(p, ratio()).canvas);
      if (vormen.size > 40) { const [k0, t0] = vormen.entries().next().value; gl.deleteTexture(t0); vormen.delete(k0); }
      vormen.set(key, t);
    }
    return t;
  }

  function rect(x, y, w, h) {
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([x, y, x + w, y, x, y + h, x, y + h, x + w, y, x + w, y + h]), gl.DYNAMIC_DRAW);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  return {
    render(lenzen, { zee = true } = {}) {
      // Maat van de golven (het zee-canvas), nooit van dit canvas zelf: dat kan niet gaan meegroeien.
      const r = ratio(), W = source.clientWidth || innerWidth, H = source.clientHeight || innerHeight;
      const bw = Math.round(W * r), bh = Math.round(H * r);
      if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
      gl.viewport(0, 0, bw, bh);
      gl.uniform2f(loc.uResolution, W, H);
      gl.uniform2f(loc.uCanvas, W, H);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, bron);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      if (zee) {
        gl.disable(gl.BLEND);
        gl.uniform4f(loc.uLens, 0, 0, 0, 0);
        rect(0, 0, W, H);
      } else {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.activeTexture(gl.TEXTURE1);
      for (const l of lenzen) {
        const p = { ...DEFAULTS, ...l };
        gl.bindTexture(gl.TEXTURE_2D, vorm(l));
        const bend = 2 * p.refraction;
        gl.uniform3f(loc.uScale, bend, bend * (1 + p.chroma / 2), bend * (1 + p.chroma));
        const t = l.tint || [0, 0, 0, 0];
        gl.uniform4f(loc.uTint, t[0], t[1], t[2], t[3]);
        gl.uniform1f(loc.uAlpha, l.alpha ?? 1);
        gl.uniform4f(loc.uLens, l.x, l.y, l.width, l.height);
        if (l.clip) {
          const c = l.clip;
          gl.enable(gl.SCISSOR_TEST);
          gl.scissor(Math.round(c.x * r), Math.round(bh - (c.y + c.height) * r), Math.round(c.width * r), Math.round(c.height * r));
        }
        rect(l.x, l.y, l.width, l.height);
        if (l.clip) gl.disable(gl.SCISSOR_TEST);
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
