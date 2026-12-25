/* Tekent de uitslag als afbeelding (1080 breed). Wordt pas geladen als iemand hem deelt.
   klaar(): lettertypes en de boei inladen. uitslag(o): een canvas met winnaar, stand en titels.
   o = { wm: ['MEXX', 'er'], held: zie B.held, rijen: zie B.stand, titels: zie B.awards }. TOEPer tekent zelf en gebruikt alleen klaar. */
const B = window.BOEI, bij = f => new URL(f, import.meta.url).href;
const K = { navy: '#14233f', cream: '#f4efe2', gold: '#c8a25a', goud: '#7d6128', rood: '#8f2a2b', mut: '#6b6351', lijn: 'rgba(154,123,58,.5)' };
const D = '"CG Lining", "Cormorant Garamond", Georgia, serif', T = 'Inter, system-ui, sans-serif';
export let boei = null;

// Canvas negeert font-feature-settings: daarom een kopie van Cormorant met rechte cijfers als eigen familie.
async function rechteCijfers() {
  const css = await (await fetch(bij('fonts/cg-lining.css'))).text();
  await Promise.all(css.split('@font-face').slice(1).map(b => {
    const src = (b.match(/src:\s*([^;]+);/) || [])[1]; if (!src) return null;
    const f = new FontFace('CG Lining', src, { weight: (b.match(/font-weight:\s*(\d+)/) || [, '600'])[1], style: (b.match(/font-style:\s*(\w+)/) || [, 'normal'])[1], unicodeRange: (b.match(/unicode-range:\s*([^;]+);/) || [, 'U+0-10FFFF'])[1], featureSettings: '"lnum" 1' });
    document.fonts.add(f); return f.load().catch(() => null);
  }));
}
const laadBoei = () => new Promise(res => {
  const im = new Image(); im.onload = () => { boei = im; res(); }; im.onerror = res;
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(B.buoySvg('boei').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" '));
});
let laden = null;
export const klaar = () => laden = laden || Promise.race([
  Promise.all(['700 40px "Cormorant Garamond"', '600 40px "Cormorant Garamond"', 'italic 600 40px "Cormorant Garamond"', '700 40px "Courier Prime"', '400 40px "Courier Prime"', '600 40px Inter', '400 40px Inter', '700 40px Inter'].map(f => document.fonts.load(f)).concat(rechteCijfers(), laadBoei())),
  new Promise(r => setTimeout(r, 2500))]).catch(() => {});

export function uitslag(o) {
  const W = 1080, P = 84, IN = W - 2 * P, cv = document.createElement('canvas'); cv.width = W; cv.height = 4000;
  const g = cv.getContext('2d'); let y = 128;
  const zet = (t, x, font, kleur, kant) => { g.font = font; g.fillStyle = kleur; g.textAlign = kant || 'left'; g.fillText(t, x, y); };
  const ruim = (t, x, sp, kant) => { // letters met ruimte ertussen
    const b = [...t].map(c => g.measureText(c).width), vol = b.reduce((s, v) => s + v + sp, -sp); let cx = kant === 'midden' ? x - vol / 2 : x;
    g.textAlign = 'left'; [...t].forEach((c, i) => { g.fillText(c, cx, y); cx += b[i] + sp; });
  };
  const past = (t, breed, gewicht, maat, fam, min) => { while (g.font = `${gewicht} ${maat}px ${fam}`, maat > min && g.measureText(t).width > breed) maat--; return maat; };
  const regels = (t, breed) => t.split(' ').reduce((r, w) => { const n = r.length - 1, t2 = r[n] ? r[n] + ' ' + w : w; if (r[n] && g.measureText(t2).width > breed) r.push(w); else r[n] = t2; return r; }, ['']);
  const lijn = (yy, a = P, b = W - P, kleur = K.lijn, dik = 2) => { g.strokeStyle = kleur; g.lineWidth = dik; g.beginPath(); g.moveTo(a, yy); g.lineTo(b, yy); g.stroke(); };
  const kop = t => { g.font = '600 26px ' + T; g.fillStyle = K.goud; g.textAlign = 'left'; g.fillText(t, P, y); };

  g.font = '600 26px ' + D; g.fillStyle = K.navy; ruim('BOEI', W / 2, 18, 'midden'); lijn(y + 24, W / 2 - 46, W / 2 + 46, K.gold, 2.5);
  if (boei) g.drawImage(boei, W / 2 - 72, y + 50, 144, 144);
  y += 300;
  const f1 = m => `700 ${m}px ${D}`, f2 = m => `italic 600 ${m}px ${D}`; let m = 118, a, b;
  do { g.font = f1(m); a = g.measureText(o.wm[0]).width; g.font = f2(m); b = g.measureText(o.wm[1]).width; } while (a + b > IN && m-- > 60);
  const x0 = W / 2 - (a + b) / 2; zet(o.wm[0], x0, f1(m), K.navy); zet(o.wm[1], x0 + a, f2(m), K.rood);
  y += 58; zet(new Date().toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }), W / 2, '400 28px ' + T, K.mut, 'center');
  y += 44; lijn(y);

  // de winnaar
  y += 48; const top = y, h = o.held; g.font = '700 72px ' + D; const maat = past(h.naam.split(' ').sort((p, q) => q.length - p.length)[0], IN - 210, 700, 72, D, 34), namen = regels(h.naam, IN - 210);
  const hoog = 84 + namen.length * (maat + 6) + 62;
  g.globalAlpha = .16; g.fillStyle = K.gold; g.beginPath(); g.roundRect(P, top, IN, hoog, 28); g.fill(); g.globalAlpha = 1; g.strokeStyle = K.gold; g.lineWidth = 3; g.stroke();
  y = top + 54; g.font = '600 26px ' + T; g.fillStyle = K.goud; g.textAlign = 'left'; g.fillText(h.lab, P + 36, y); y += 14;
  namen.forEach(n => { y += maat + 6; zet(n, P + 36, `700 ${maat}px ${D}`, K.navy); });
  y += 48; zet(h.lead, P + 36, '400 28px ' + T, K.mut);
  const cx = W - P - 92, cy = top + hoog / 2;
  g.beginPath(); g.arc(cx, cy, 52, 0, 7); g.fillStyle = K.gold; g.fill();
  g.beginPath(); [[-28, -13], [-14, 2], [0, -22], [14, 2], [28, -13], [22, 21], [-22, 21]].forEach(([p, q], i) => g[i ? 'lineTo' : 'moveTo'](cx + p, cy + q)); g.closePath(); g.fillStyle = K.navy; g.fill();
  y = top + hoog;

  // de stand
  y += 74; kop('Stand'); y += 22; lijn(y);
  o.rijen.forEach(([p, getal, wint, tags], i) => {
    const boven = y, extra = [...new DOMParser().parseFromString(tags || '', 'text/html').querySelectorAll('.tag')].map(e => e.textContent).join(' · '), rij = extra ? 108 : 88;
    y = boven + rij / 2 + 11; zet(String(i + 1), P, '600 30px ' + T, K.goud);
    g.beginPath(); g.arc(P + 62, boven + rij / 2, 13, 0, 7); g.fillStyle = p.color; g.fill();
    g.font = `700 44px ${T}`; const br = g.measureText(String(getal)).width; y += 5; zet(String(getal), W - P, `700 44px ${T}`, K.navy, 'right');
    y = boven + rij / 2 + (extra ? -4 : 12); const nm = past(p.name, IN - 120 - br, wint ? 700 : 600, 35, T, 20); zet(p.name, P + 92, `${wint ? 700 : 600} ${nm}px ${T}`, K.navy);
    if (extra) { y += 38; past(extra, IN - 120 - br, 400, 26, T, 18); g.fillStyle = K.mut; g.fillText(extra, P + 92, y); }
    y = boven + rij; lijn(y, P, W - P, K.lijn, 1.5);
  });

  // de titels
  if (o.titels.length) {
    y += 74; kop('Titels'); y += 22; lijn(y);
    const per = 2, kol = IN / per;
    for (let r = 0; r < o.titels.length; r += per) {
      const boven = y; let onder = y;
      o.titels.slice(r, r + per).forEach(([naam, wie, wat], i) => {
        const x = P + i * kol; y = boven + 50; zet(naam, x, '600 25px ' + T, K.goud);
        g.font = '700 42px ' + D; const mt = past(wie.split(' ').sort((p, q) => q.length - p.length)[0], kol - 36, 700, 42, D, 24);
        regels(wie, kol - 36).forEach(l => { y += mt + 6; zet(l, x, `700 ${mt}px ${D}`, K.navy); });
        y += 38; past(wat, kol - 36, 400, 26, T, 18); g.fillStyle = K.mut; g.fillText(wat, x, y); onder = Math.max(onder, y);
      });
      y = onder + 24;
    }
  }
  y += 60; g.strokeStyle = K.gold; g.lineWidth = 2.5; g.beginPath();
  for (let x = P; x <= W - P; x += 4) g[x === P ? 'moveTo' : 'lineTo'](x, y + Math.sin((x - P) / 11) * 5); g.stroke(); y += 84;

  const uit = document.createElement('canvas'); uit.width = W; uit.height = Math.max(y, 1350);
  const u = uit.getContext('2d'); u.fillStyle = K.cream; u.fillRect(0, 0, W, uit.height); u.drawImage(cv, 0, Math.round((uit.height - y) / 2));
  u.strokeStyle = K.rood; u.lineWidth = 4; u.strokeRect(30, 30, W - 60, uit.height - 60); u.lineWidth = 1.5; u.strokeRect(40, 40, W - 80, uit.height - 80);
  return uit;
}
