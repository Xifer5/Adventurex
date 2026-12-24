// Música, sonidos, recompensas y transiciones del mapa. Todo se genera aquí: no usa archivos de audio.
(function () {
  if (window.valdFx) return;

  function prefs() {
    var p = { sound: true, music: true, calm: false };
    try { Object.assign(p, JSON.parse(localStorage.getItem('brisaluz.ajustes')) || {}); } catch (e) {}
    return p;
  }
  function calm() { return prefs().calm || window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

  /* ---------- Audio ---------- */
  var ac = null, musicBus = null, scene = 'menu', nextAt = 0, bar = 0;

  function unlock() {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!ac) {
      ac = new Ctx();
      musicBus = ac.createGain(); musicBus.gain.value = 0; musicBus.connect(ac.destination);
      setInterval(tick, 250);
    }
    if (ac.state === 'suspended') ac.resume();
  }
  // El navegador solo deja sonar después de que el jugador toque algo.
  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('keydown', unlock, true);

  function note(freq, at, length, volume, type, out) {
    var osc = ac.createOscillator(), gain = ac.createGain(), attack = Math.min(length * 0.3, type === 'sine' ? 0.6 : 0.02);
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain); gain.connect(out || ac.destination);
    osc.start(at); osc.stop(at + length + 0.05);
  }

  // Acordes (la menor, fa, do, sol) y notas sueltas de la escala pentatónica.
  var CHORDS = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 261.6, 329.6], [196, 246.9, 293.7]];
  var SCALE = [440, 523.3, 587.3, 659.3, 784, 880];
  var MELODY = [0, 2, 3, 1, 4, 3, 2, 0, 3, 5, 4, 2, 1, 2, 0, 1];
  var MOODS = { menu: { bar: 5, plucks: 3, volume: 0.9 }, map: { bar: 4, plucks: 4, volume: 0.7 } };

  function tick() {
    var mood = MOODS[scene], on = !!mood && prefs().music && !document.hidden;
    musicBus.gain.setTargetAtTime(on ? mood.volume : 0, ac.currentTime, 0.4);
    if (!on) { nextAt = 0; return; }
    if (nextAt < ac.currentTime) nextAt = ac.currentTime + 0.1;
    if (nextAt - ac.currentTime > 0.6) return;
    CHORDS[bar % 4].forEach(function (f) { note(f / 2, nextAt, mood.bar + 0.8, 0.025, 'sine', musicBus); });
    for (var i = 0; i < mood.plucks; i++)
      note(SCALE[MELODY[(bar * mood.plucks + i) % MELODY.length]], nextAt + i * mood.bar / mood.plucks, 1.2, 0.022, 'triangle', musicBus);
    nextAt += mood.bar; bar++;
  }

  // [frecuencia, retraso, duración]
  var SOUNDS = {
    gain: [[880, 0, 0.12], [1318.5, 0.07, 0.2]],
    level: [[523.3, 0, 0.18], [659.3, 0.1, 0.18], [784, 0.2, 0.18], [1046.5, 0.3, 0.5]],
    day: [[392, 0, 0.5], [587.3, 0.25, 0.7]],
    battle: [[146.8, 0, 0.35], [138.6, 0.12, 0.35], [110, 0.24, 0.6]]
  };
  function sfx(name) {
    if (!ac || !prefs().sound) return;
    SOUNDS[name].forEach(function (n) { note(n[0], ac.currentTime + n[1], n[2], 0.07, name === 'battle' ? 'sawtooth' : 'triangle'); });
  }

  /* ---------- Avisos en pantalla ---------- */
  function layer(id, live) {
    var el = document.getElementById(id);
    if (el) return el;
    el = document.createElement('div'); el.id = id;
    if (live) el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
    return el;
  }
  function pop(text, kind) {
    var item = document.createElement('div');
    item.className = 'fx-pop fx-' + kind; item.textContent = text;
    layer('fx-pops', true).appendChild(item);
    setTimeout(function () { item.remove(); }, kind === 'level' ? 3200 : 2000);
  }
  function curtain(title, kind) {
    var el = document.createElement('div');
    el.className = 'fx-curtain fx-curtain-' + kind + (calm() ? ' fx-still' : '');
    el.setAttribute('role', 'status'); el.textContent = title;
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, calm() ? 700 : 1100);
  }

  /* ---------- Comparación con el estado anterior ---------- */
  var last = null;
  var NAMES = { gold: 'oro', wood: 'de madera', crystal: 'de cristal' };

  function state(now) {
    var previous = scene; scene = now.scene;
    if (now.scene === 'combat' && previous === 'map') { curtain('¡Combate!', 'battle'); sfx('battle'); }
    if (now.scene === 'map' && previous === 'combat') curtain('', 'back');
    // Durante el combate o en el menú no hay datos: se conserva la última foto.
    if (!now.campaign) return;
    var old = last;
    last = { campaign: now.campaign, day: now.day, gold: now.gold, wood: now.wood, crystal: now.crystal, levels: now.heroes.reduce(function (all, h) { all[h.name] = h.level; return all; }, {}) };
    if (!old || old.campaign !== now.campaign) return;
    if (now.day > old.day) { curtain('Día ' + now.day, 'day'); sfx('day'); }
    var gained = false;
    ['gold', 'wood', 'crystal'].forEach(function (k) {
      if (now[k] > old[k]) { pop('+' + (now[k] - old[k]) + ' ' + NAMES[k], k); gained = true; }
    });
    var ups = now.heroes.filter(function (h) { return old.levels[h.name] && h.level > old.levels[h.name]; });
    ups.forEach(function (h) { pop('★ ' + h.name + ' sube a nivel ' + h.level, 'level'); });
    if (ups.length) sfx('level'); else if (gained && now.day === old.day) sfx('gain');
  }

  window.valdFx = { state: state };
})();
