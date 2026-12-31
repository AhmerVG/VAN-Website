/* Grade or form switch: shows 1 grade at a time; #key in the address opens that grade. */
(function () {
  var buttons = [].slice.call(document.querySelectorAll('.gs-switch button'))
  if (!buttons.length) return
  var keys = buttons.map(function (b) { return b.dataset.set })
  document.documentElement.classList.add('gs-on')
  function show(k) {
    if (keys.indexOf(k) < 0) return false
    document.querySelectorAll('.gs-panel').forEach(function (p) { p.classList.toggle('is-on', p.dataset.grade === k) })
    document.querySelectorAll('[data-only]').forEach(function (p) { p.hidden = p.dataset.only.split(' ').indexOf(k) < 0 })
    var n = 0
    document.querySelectorAll('.k-secbar li').forEach(function (li) { if (!li.hidden) li.querySelector('.k-n').textContent = ('0' + ++n).slice(-2) })
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.set === k)) })
    return true
  }
  buttons.forEach(function (b) {
    b.addEventListener('click', function () { history.replaceState(null, '', '#' + b.dataset.set); show(b.dataset.set) })
  })
  window.addEventListener('hashchange', function () { show(location.hash.slice(1)) })
  if (!show(location.hash.slice(1))) show(keys[0])
})()
