// node audit.js <map> <uit.json> [chromium|webkit]
const PW='C:/Users/Gebruiker1/AppData/Local/Temp/claude/s/021011273015/scratchpad/t/node_modules/playwright';
const pw=require(PW),http=require('http'),fs=require('fs'),path=require('path');const [,,map,uit,eng='chromium',welke='start,toeper,mexxer,30er,krokodiller,boxer,kiezer']=process.argv;
const MIME={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',png:'image/png',woff2:'font/woff2',webmanifest:'application/manifest+json',mjs:'text/javascript'};
const srv=http.createServer((q,r)=>{let f=path.join(map,decodeURIComponent(new URL(q.url,'http://x').pathname));if(f.endsWith(path.sep))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':MIME[f.split('.').pop()]||'text/plain'});r.end(d);});});
const meet=()=>{const Z=[];const lum=([r,g,b])=>{const f=c=>{c/=255;return c<=.03928?c/12.92:((c+.055)/1.055)**2.4};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
 const rgb=s=>{const c=document.createElement('canvas');c.width=c.height=1;const x=c.getContext('2d');x.fillStyle=s;x.fillRect(0,0,1,1);const d=x.getImageData(0,0,1,1).data;return[d[0],d[1],d[2],d[3]/255]};
 const over=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3]));
 const zicht=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&!e.closest('[aria-hidden=true]')};
 const naam=e=>(e.className&&e.className.baseVal===undefined?'.'+String(e.className).trim().replace(/\s+/g,'.'):e.nodeName)+(e.dataset&&e.dataset.act?'['+e.dataset.act+']':'');
 const wortel=document.querySelector('.sheet')||document.querySelector('.bakwrap')||document.body;
 const klein=[],let_=[],tekst={};
 for(const e of wortel.querySelectorAll('button,a,input,[role=button]')){if(!zicht(e)||e.disabled)continue;const r=e.getBoundingClientRect();if(r.width<44||r.height<44)klein.push([naam(e),Math.round(r.width)+'x'+Math.round(r.height)]);}
 const w=document.createTreeWalker(wortel,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(!n.data.trim())continue;const e=n.parentElement;if(!e||/SCRIPT|STYLE|TITLE/.test(e.nodeName)||!zicht(e))continue;const s=getComputedStyle(e),px=+parseFloat(s.fontSize).toFixed(1);tekst[px]=(tekst[px]||0)+1;
  let op=1,bg=[23,40,68];const lagen=[];for(let q=e;q;q=q.parentElement){const t=getComputedStyle(q);op*=+t.opacity;const c=rgb(t.backgroundColor);if(c[3]>0)lagen.push(c);}lagen.reverse().forEach(c=>bg=over(c,bg));
  if(e.closest('.big')&&!e.closest('.sheet'))bg=[203,172,118];const c=rgb(s.color);c[3]*=op;const v=over(c,bg),a=lum(v),b=lum(bg),k=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);const groot=px>=24||(px>=18.6&&+s.fontWeight>=700);
  if(k<(groot?3:4.5)||px<11)let_.push([naam(e),n.data.trim().slice(0,24),px,+k.toFixed(1)]);}
 return{klein:[...new Set(klein.map(String))],tekst:[...new Set(let_.map(String))],maten:tekst};};
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${srv.address().port}/`;const b=await pw[eng].launch(eng==='chromium'?{args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']}:{});const res={};
for(const g of welke.split(',')){const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await c.newPage();const R=res[g]={};p.on('pageerror',e=>(R.fout=R.fout||[]).push(e.message));await p.goto(base+(g==='start'?'':g+'/'));await p.waitForTimeout(1500);R.begin=await p.evaluate(meet);
 if(g!=='start'){await p.evaluate(()=>document.querySelector('[data-act=start]').click());await p.waitForTimeout(1200);R.spel=await p.evaluate(meet);
  for(const v of await p.evaluate(()=>[...document.querySelectorAll('[data-act=sheet]')].map(e=>e.dataset.v))){await p.evaluate(v=>{const e=document.querySelector(`[data-act=sheet][data-v=${v}]`);e&&e.click();},v);await p.waitForTimeout(30);R['sheet:'+v]=await p.evaluate(()=>{const s=document.querySelector('.sheet');return s?{anim30ms:s.getAnimations().length}:null});await p.waitForTimeout(700);Object.assign(R['sheet:'+v]||(R['sheet:'+v]={}),await p.evaluate(meet));
   const dicht=await p.evaluate(()=>{const x=document.querySelector('.sheet-x');if(x)x.click();return x?!!document.querySelector('.sheet'):null});R['sheet:'+v].nogDaarNaSluiten=dicht;await p.waitForTimeout(200);}
  if(await p.evaluate(()=>!!document.querySelector('[data-act=player]'))){await p.evaluate(()=>document.querySelector('[data-act=player]').click());await p.waitForTimeout(700);R.speler=await p.evaluate(meet);}}
 await c.close();}
fs.writeFileSync(uit,JSON.stringify(res,null,1));await b.close();srv.close();})().catch(e=>{console.log(e.stack);process.exit(1)});
