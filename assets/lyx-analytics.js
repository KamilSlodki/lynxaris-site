/*
 * Medición propia de lynxaris.com, sin cookies (15/12/2026).
 *
 * Nada se guarda en tu navegador: ni cookies, ni localStorage, ni sessionStorage. Por cada página vista y
 * por cada clic en un enlace o botón se envía a nuestro servidor (api.lynxaris.com) la ruta de la página y
 * el NOMBRE técnico del elemento (nunca el texto que escribes ni el que lees). El servidor no guarda tu IP.
 * Si tu navegador pide no ser medido (Global Privacy Control o Do Not Track), no se envía nada.
 * Detalle en /privacy.
 */
(function () {
  'use strict';
  var ENDPOINT = 'https://api.lynxaris.com/v1/analytics/events';
  var nav = window.navigator || {};
  if (nav.globalPrivacyControl === true || nav.doNotTrack === '1' || window.doNotTrack === '1') return;

  function send(payload) {
    payload.surface = 'site';
    var body = JSON.stringify(payload);
    try {
      if (nav.sendBeacon && nav.sendBeacon(ENDPOINT, new Blob([body], { type: 'text/plain' }))) return;
      if (window.fetch) fetch(ENDPOINT, { method: 'POST', body: body, mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain' } });
    } catch (e) { /* la medición nunca rompe la página */ }
  }

  var NAME = /^[a-z0-9][a-z0-9_.:\/-]{0,79}$/;
  function target(el) {
    var named = el && el.closest && el.closest('[data-track]');
    if (named) {
      var v = (named.getAttribute('data-track') || '').toLowerCase();
      return NAME.test(v) ? v : null;
    }
    var a = el && el.closest && el.closest('a[href]');
    if (!a) return null;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('mailto:') === 0) return 'mailto';
    if (href.charAt(0) === '#') return ('nav-' + href.slice(1).toLowerCase()).slice(0, 80);
    try {
      var u = new URL(href, window.location.href);
      if (u.origin !== window.location.origin) return ('out:' + u.hostname.toLowerCase()).slice(0, 80);
      return ('link:' + u.pathname.toLowerCase()).slice(0, 80);
    } catch (e) { return null; }
  }

  send({ event: 'page_view', path: window.location.pathname, ref: document.referrer || undefined });
  document.addEventListener('click', function (e) {
    var t = target(e.target);
    if (t && NAME.test(t)) send({ event: 'click', path: window.location.pathname, target: t });
  }, true);
})();
