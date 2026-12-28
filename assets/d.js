(function () {
  document.querySelectorAll('[data-group]').forEach(function (g) {
    var on = g.querySelector('[data-pick][aria-pressed=true]'), k = g.getAttribute('data-state') || (on && on.getAttribute('data-pick'))
    g.querySelectorAll('[data-show]').forEach(function (x) { x.hidden = x.getAttribute('data-show') !== k })
  })
  document.documentElement.classList.add('js')
  document.addEventListener('click', function (e) {
    var m = e.target.closest('[data-mega]'), mega = document.querySelector('.mega'), opener = document.querySelector('[data-mega]')
    if (m && mega) { e.preventDefault(); mega.hidden = !mega.hidden; m.setAttribute('aria-expanded', String(!mega.hidden)); return }
    var b = e.target.closest('[data-pick]')
    if (b) {
      var g = b.closest('[data-group]'), k = b.getAttribute('data-pick')
      g.setAttribute('data-state', k)
      g.querySelectorAll('[data-pick]').forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-pick') === k)) })
      g.querySelectorAll('[data-show]').forEach(function (x) { x.hidden = x.getAttribute('data-show') !== k })
      return
    }
    if (mega && !mega.hidden && !e.target.closest('.mega')) { mega.hidden = true; opener.setAttribute('aria-expanded', 'false') }
  })
  document.addEventListener('keydown', function (e) {
    var t = e.target.closest && e.target.closest('[data-pick]')
    if (t && t.tagName !== 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true })) }
    var mega = document.querySelector('.mega')
    if (e.key === 'Escape' && mega && !mega.hidden) { mega.hidden = true; var o = document.querySelector('[data-mega]'); o.setAttribute('aria-expanded', 'false'); o.focus() }
  })
})()
