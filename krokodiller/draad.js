// De draad waarin de krokodil leeft (zie los.js). croc.js merkt daar niets van: hier staat het beetje pagina dat hij nodig heeft.
import { createCroc } from './croc.js';

const maat = { left: 0, top: 0, width: 0, height: 0 }, kijkers = [], zeg = d => postMessage(d);
self.window = self;
self.document = Object.assign(new EventTarget(), { hidden: false, createElement: () => new OffscreenCanvas(1, 1) });
self.ResizeObserver = class { constructor(f) { this.f = f; } observe() { kijkers.push(this.f); if (maat.width) this.f(); } };

let croc = null, doek = null, cursor = '';
const doe = {
  async maak(d) {
    doek = d.doek; self.devicePixelRatio = d.dpr;
    doek.getBoundingClientRect = () => maat;
    doek.style = { set cursor(v) { if (v !== cursor) zeg({ cursor: cursor = v }); } };
    croc = await createCroc(doek, { teeth: d.teeth, rustig: d.rustig, onTooth: i => zeg({ tand: i }), onWijs: i => zeg({ wijs: i }) });
    zeg({ klaar: true });
  },
  maat(d) { maat.width = d.width; maat.height = d.height; kijkers.forEach(f => f()); },
  vinger(d) { doek.dispatchEvent(Object.assign(new Event(d.type), { clientX: d.x, clientY: d.y, pointerId: d.id, pointerType: d.soort })); },
  zicht(d) { document.hidden = d.hidden; document.dispatchEvent(new Event('visibilitychange')); },
  async roep(d) { const uit = await croc[d.naam](...d.args, ...(d.naam === 'press' ? [() => zeg({ snap: d.nr })] : [])); zeg({ af: d.nr, uit }); }
};
onmessage = async ({ data: d }) => { try { await doe[d.doe](d); } catch (e) { zeg({ fout: String(e && e.stack || e) }); } };

let kan = false;
try { const gl = new OffscreenCanvas(1, 1).getContext('webgl2'); kan = !!gl && !!self.requestAnimationFrame; gl.getExtension('WEBGL_lose_context').loseContext(); } catch (e) { /* dan niet */ }
zeg({ kan });
