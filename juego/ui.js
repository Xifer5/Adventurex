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

  new MutationObserver(sync).observe(document.documentElement, { childList: true, subtree: true });
})();
