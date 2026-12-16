// Registreert de service worker, zodat BOEI Games installeerbaar is en offline werkt.
(() => {
  if (!('serviceWorker' in navigator)) return;
  const sw = new URL('sw.js', document.currentScript.src);
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(sw, { scope: new URL('./', sw).pathname }).catch(e => console.warn('Offline niet beschikbaar', e));
  });
})();
