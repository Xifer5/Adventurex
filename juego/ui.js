// Ajustes comunes de interfaz. Debe cargarse antes que support.js.
(function () {
  if (window.__ui) return;
  window.__ui = true;

  // React desde la carpeta local, para jugar sin internet.
  window.__resources = Object.assign({
    'https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js': './vendor/react.js',
    'https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js': './vendor/react-dom.js'
  }, window.__resources);

  // Diálogos: reciben el foco al abrirse, lo retienen y lo devuelven al cerrarse.
  var FOCUSABLE = 'button:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])';
  var current = null, before = null;

  function topDialog() {
    var all = Array.prototype.filter.call(document.querySelectorAll('[role="dialog"]'), function (d) { return d.getClientRects().length; });
    return all.sort(function (a, b) { return (Number(getComputedStyle(a).zIndex) || 0) - (Number(getComputedStyle(b).zIndex) || 0); }).pop() || null;
  }

  function sync() {
    var next = topDialog();
    if (next === current) return;
    if (next) {
      if (!current) before = document.activeElement;
      next.setAttribute('aria-modal', 'true');
      next.setAttribute('tabindex', '-1');
      // El foco va al cuadro y no a un botón, para que Enter no salte la historia sin querer.
      next.focus({ preventScroll: true });
    } else if (before && before.isConnected) {
      before.focus({ preventScroll: true });
    }
    current = next;
  }

  document.addEventListener('keydown', function (ev) {
    var dialog = topDialog();
    // Atajos: pulsan el botón visible que tenga ese data-key.
    var key = ev.key.toLowerCase();
    if (!ev.ctrlKey && !ev.metaKey && !ev.altKey && !ev.repeat && /^([a-z0-9]|enter)$/.test(key)) {
      // Enter sobre un botón ya lo pulsa el navegador.
      if (key === 'enter' && ev.target.closest && ev.target.closest('button')) return;
      var hit = Array.prototype.find.call((dialog || document).querySelectorAll('[data-key="' + key + '"]'), function (b) { return !b.disabled && b.getClientRects().length; });
      if (hit) { ev.preventDefault(); hit.click(); return; }
    }
    if (ev.key === 'Escape') {
      var scope = dialog || document;
      var close = scope.querySelector('[data-esc]');
      if (close && !close.disabled) { ev.preventDefault(); close.click(); }
      return;
    }
    if (ev.key !== 'Tab' || !dialog) return;
    var items = Array.prototype.filter.call(dialog.querySelectorAll(FOCUSABLE), function (e) { return e.getClientRects().length; });
    if (!items.length) return;
    var first = items[0], last = items[items.length - 1], at = document.activeElement;
    var outside = !dialog.contains(at) || at === dialog;
    if (ev.shiftKey && (outside || at === first)) { ev.preventDefault(); last.focus(); }
    else if (!ev.shiftKey && (at === last || !dialog.contains(at))) { ev.preventDefault(); first.focus(); }
  });

  // Botón «atrás» del teléfono: cierra lo que esté abierto. Si no hay nada, avisa antes de salir.
  var armed = false;
  function shown(e) { return e && !e.disabled && e.getClientRects().length; }
  function arm() { if (!armed) { armed = true; history.pushState({ valdren: 1 }, ''); } }
  if (window.matchMedia('(pointer: coarse)').matches) {
    document.addEventListener('pointerup', arm, true);
    window.addEventListener('popstate', function () {
      armed = false;
      var dialog = topDialog(), menu = document.querySelector('.mn-chips');
      var close = Array.prototype.find.call((dialog || document).querySelectorAll('[data-esc]'), function (b) { return shown(b) && !b.closest('.mp-toast'); });
      var back = close || (!dialog && document.querySelector('.hv-head [data-esc]'));
      var story = dialog && dialog.querySelector('.rd-back');
      if (shown(back)) { back.click(); arm(); return; }
      if (dialog || menu || document.querySelector('.screen')) { if (shown(story)) story.click(); arm(); return; }
      var note = document.createElement('div');
      note.className = 'fx-exit'; note.setAttribute('role', 'status'); note.textContent = 'Pulsa «atrás» otra vez para salir';
      document.body.appendChild(note);
      setTimeout(function () { note.remove(); arm(); }, 2500);
    });
  }

  // Mapa: acercar y alejar con dos dedos, sin ampliar la página entera.
  var pinch = null;
  function span(t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }
  document.addEventListener('touchstart', function (ev) {
    var stage = ev.target.closest && ev.target.closest('.mp-stage');
    if (stage && ev.touches.length === 2) pinch = { stage: stage, start: span(ev.touches), zoom: parseFloat(document.documentElement.style.getPropertyValue('--mz')) || 1 };
  }, { passive: true });
  document.addEventListener('touchmove', function (ev) {
    if (!pinch || ev.touches.length !== 2) return;
    ev.preventDefault();
    var st = pinch.stage, map = st.firstElementChild, box = st.getBoundingClientRect();
    var x = (ev.touches[0].clientX + ev.touches[1].clientX) / 2 - box.left, y = (ev.touches[0].clientY + ev.touches[1].clientY) / 2 - box.top;
    var fx = (st.scrollLeft + x) / map.clientWidth, fy = (st.scrollTop + y) / map.clientHeight;
    var zoom = Math.min(2, Math.max(0.4, pinch.zoom * span(ev.touches) / pinch.start));
    document.documentElement.style.setProperty('--mz', zoom.toFixed(3));
    st.scrollLeft = fx * map.clientWidth - x;
    st.scrollTop = fy * map.clientHeight - y;
  }, { passive: false });
  document.addEventListener('touchend', function (ev) { if (ev.touches.length < 2) pinch = null; }, { passive: true });

  // Historia: deslizar pasa de página.
  var from = null;
  document.addEventListener('touchstart', function (ev) { from = ev.target.closest && ev.target.closest('.rd-body') ? [ev.touches[0].clientX, ev.touches[0].clientY] : null; }, { passive: true });
  document.addEventListener('touchend', function (ev) {
    if (!from) return;
    var dx = ev.changedTouches[0].clientX - from[0], dy = ev.changedTouches[0].clientY - from[1];
    from = null;
    if (Math.abs(dx) < 70 || Math.abs(dx) < 2 * Math.abs(dy)) return;
    var button = document.querySelector(dx < 0 ? '.rd-next' : '.rd-back');
    if (shown(button)) button.click();
  }, { passive: true });

  new MutationObserver(sync).observe(document.documentElement, { childList: true, subtree: true });
})();
