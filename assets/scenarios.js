/* Visor de escenarios: sin este script, todos los pasos quedan a la vista uno bajo otro. */
(function () {
  var view = document.querySelector('[data-viewer]');
  if (!view) return;
  var scs = [].slice.call(view.querySelectorAll('[data-scenario]'));
  var cards = [].slice.call(document.querySelectorAll('[data-pick]'));
  function show(sc, i, focus) {
    var steps = [].slice.call(sc.querySelectorAll('[data-step]'));
    i = Math.max(0, Math.min(steps.length - 1, i));
    scs.forEach(function (s) { s.classList.toggle('is-on', s === sc); });
    cards.forEach(function (c) { c.setAttribute('aria-current', c.getAttribute('data-pick') === sc.id ? 'true' : 'false'); });
    steps.forEach(function (s, n) { s.classList.toggle('is-on', n === i); });
    [].forEach.call(sc.querySelectorAll('[data-go]'), function (a, n) {
      if (n === i) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
    });
    sc.querySelector('[data-prev]').disabled = i === 0;
    sc.querySelector('[data-next]').disabled = i === steps.length - 1;
    sc.querySelector('[data-count]').textContent = (i + 1) + ' / ' + steps.length;
    sc._i = i;
    if (focus) sc.scrollIntoView({ block: 'start' });
  }
  scs.forEach(function (sc) {
    sc.querySelector('[data-nav]').hidden = false;
    [].forEach.call(sc.querySelectorAll('[data-go]'), function (a, n) {
      a.addEventListener('click', function (e) { e.preventDefault(); show(sc, n, false); });
    });
    sc.querySelector('[data-prev]').addEventListener('click', function () { show(sc, sc._i - 1, false); });
    sc.querySelector('[data-next]').addEventListener('click', function () { show(sc, sc._i + 1, false); });
    sc.addEventListener('keydown', function (e) {
      if (e.target.closest('.sc-steps') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        show(sc, sc._i + (e.key === 'ArrowRight' ? 1 : -1), false);
        sc.querySelectorAll('[data-go]')[sc._i].focus();
        e.preventDefault();
      }
    });
  });
  cards.forEach(function (c) {
    c.addEventListener('click', function (e) {
      e.preventDefault();
      show(document.getElementById(c.getAttribute('data-pick')), 0, true);
    });
  });
  view.classList.add('is-live');
  var target = location.hash && document.getElementById(location.hash.slice(1));
  var from = target && target.closest('[data-scenario]');
  if (from) {
    var all = [].slice.call(from.querySelectorAll('[data-step]'));
    show(from, Math.max(0, all.indexOf(target)), true);
  } else show(scs[0], 0, false);
})();
