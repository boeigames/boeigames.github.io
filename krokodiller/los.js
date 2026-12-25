// De krokodil in een eigen draad (draad.js), zodat zijn rekenwerk de knoppen en de golven nooit ophoudt.
// Deze kant geeft vingers, maten en opdrachten door. Kan het toestel dat niet, dan draait croc.js gewoon in de pagina.
const OPDRACHTEN = ['start', 'stop', 'press', 'reset', 'setPressed', 'setClosed', 'setTeeth', 'frame'];

// Een draad die zelf heeft gezegd dat hij 3D kan tekenen, of niets.
const zoekDraad = canvas => new Promise(ok => {
  if (!canvas.transferControlToOffscreen || !window.Worker) return ok(null);
  const w = new Worker(new URL('./draad.js', import.meta.url), { type: 'module' }), nee = () => { w.terminate(); ok(null); };
  w.onerror = nee; w.onmessage = e => { if (e.data.kan) { clearTimeout(t); ok(w); } else nee(); };
  const t = setTimeout(nee, 10000);
});

export async function createCroc(canvas, opts = {}) {
  const w = await zoekDraad(canvas);
  if (!w) return (await import('./croc.js')).createCroc(canvas, opts);
  // Zelfde als losBijWeg in bouw3d.js, maar die laden we hier niet: daar hangt heel three.js aan.
  const weg = () => { w.terminate(); addEventListener('pageshow', () => location.reload(), { once: true }); };
  addEventListener('pagehide', weg);
  const open = new Map(); let nr = 0;
  const roep = (naam, args, snap) => new Promise(af => { open.set(++nr, { af, snap }); w.postMessage({ doe: 'roep', nr, naam, args }); });
  await new Promise((ok, mis) => {
    w.onerror = e => mis(new Error(e.message));
    w.onmessage = ({ data: d }) => {
      if (d.klaar) { removeEventListener('pagehide', weg); ok(); } else if (d.fout) mis(new Error(d.fout));
      else if (d.tand !== undefined) opts.onTooth && opts.onTooth(d.tand);
      else if (d.wijs !== undefined) opts.onWijs && opts.onWijs(d.wijs);
      else if (d.cursor) canvas.style.cursor = d.cursor;
      else if (d.snap) { const o = open.get(d.snap); o.snap && o.snap(); }
      else if (d.af) { open.get(d.af).af(d.uit); open.delete(d.af); }
    };
    const doek = canvas.transferControlToOffscreen();
    w.postMessage({ doe: 'maak', doek, dpr: window.devicePixelRatio || 1, teeth: opts.teeth, rustig: opts.rustig }, [doek]);
  });
  for (const type of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'pointerleave']) canvas.addEventListener(type, e => {
    if (type === 'pointerdown') canvas.setPointerCapture(e.pointerId);
    const r = canvas.getBoundingClientRect(); w.postMessage({ doe: 'vinger', type, x: e.clientX - r.left, y: e.clientY - r.top, id: e.pointerId, soort: e.pointerType });
  });
  new ResizeObserver(() => { const r = canvas.getBoundingClientRect(); w.postMessage({ doe: 'maat', width: r.width, height: r.height }); }).observe(canvas);
  document.addEventListener('visibilitychange', () => w.postMessage({ doe: 'zicht', hidden: document.hidden }));
  const croc = {}; for (const n of OPDRACHTEN) croc[n] = (...a) => roep(n, a);
  croc.press = (i, hap, snap) => roep('press', [i, hap], snap);
  croc.screen = async i => { const q = await roep('screen', [i]), r = canvas.getBoundingClientRect(); return q && { x: q.x + r.left, y: q.y + r.top }; };   // de draad kent de pagina niet
  return croc;
}
