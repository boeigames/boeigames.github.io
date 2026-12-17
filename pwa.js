// Registreert de service worker, zodat BOEI Games installeerbaar is en offline werkt.
(() => {
  if (!('serviceWorker' in navigator)) return;
  const sw = new URL('sw.js', document.currentScript.src);
  // Neemt een nieuwe versie het over (na een update), dan één keer herladen. Anders draait de pagina op nieuwe html
  // met css en js uit de oude cache door elkaar.
  if (navigator.serviceWorker.controller) {
    let klaar = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!klaar) { klaar = true; location.reload(); } });
  }
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(sw, { scope: new URL('./', sw).pathname }).catch(e => console.warn('Offline niet beschikbaar', e));
  });
})();
