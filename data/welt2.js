/*
 * Welt 2: Phasenwüste (Vorlesung 2, Phasenportrait und konservativer Einmassenschwinger)
 * Parametrisierte Aufgaben, Formeln in LaTeX zwischen $...$.
 */
(function (SQ) {
  const U = SQ.util, fmt = U.fmt, P = SQ.plots, C = SQ.content, T = SQ.tasks;
  const W = 2;
  const add = (tpl) => C.add(Object.assign({ world: W }, tpl));
  const n = (x, sig) => fmt(x, sig).replace(/,/g, '{,}').replace(/·10\^(-?\d+)/, '\\cdot 10^{$1}');

  SQ.enemies = SQ.enemies || {};
  SQ.enemies[W] = {
    normal: [
      { name: 'Ellipsen-Skarabäus', icon: '🪲', look: { kind: 'beetle', c: '#3aa38a' }, flavor: 'Läuft immer im Uhrzeigersinn.' },
      { name: 'Sattel-Skorpion', icon: '🦂', look: { kind: 'scorpion', c: '#d08a3a' }, flavor: 'Sitzt genau auf der Kuppe.' },
      { name: 'Dünen-Schleim', icon: '🟡', look: { kind: 'slime', c: '#e0c050' }, flavor: 'Rollt wie eine Kugel im Potential.' },
      { name: 'Energie-Kaktus', icon: '🌵', look: { kind: 'cactus', c: '#4fa35a' }, flavor: 'Speichert Energie, gibt sie nie ab.' },
      { name: 'Duffing-Krabbe', icon: '🦀', look: { kind: 'crab', c: '#e8913a' }, flavor: 'Wird bei großen Ausschlägen bissiger.' },
      { name: 'Separatrix-Schlange', icon: '🐍', look: { kind: 'worm', c: '#9ac54a' }, flavor: 'Schlängelt sich genau zwischen zwei Mulden.' }
    ],
    elite: [{ name: 'Phasen-Golem', icon: '🗿', look: { kind: 'golem', c: '#b08a5a' }, flavor: 'Lässt sich nur Schritt für Schritt besiegen.' }],
    boss: { name: 'Die Separatrix-Sphinx', icon: '🦁', look: 'sphinx', flavor: 'Wacht über die Grenze zwischen den Mulden.' }
  };

  /* ---------- Hilfen ---------- */
  function contours(F, xr, vr, energies) {
    // Phasenkurven als Höhenlinien der Energie E = v²/2 + F(x)
    const out = [];
    for (const E of energies) for (const sg of [1, -1]) {
      const xs = [], ys = [];
      for (let i = 0; i <= 260; i++) {
        const x = xr[0] + (xr[1] - xr[0]) * i / 260; const d = 2 * (E - F(x));
        xs.push(x); ys.push(d >= 0 ? sg * Math.sqrt(d) : null);
      }
      out.push({ x: xs, y: ys, width: 1.6 });
    }
    return out;
  }
  function spiral(f, b, x0, v0, tEnd) {
    const r = P.integrate((t, y) => [y[1], -f(y[0]) - b * y[1]], [x0, v0], 0, tEnd, 0.02, 20);
    return { x: r.y.map((s) => s[0]), y: r.y.map((s) => s[1]), width: 1.8 };
  }

  /* =================== Rechnen =================== */
  add({
    id: 'w2_n_vmax', topic: 'phasenportrait', type: 'number',
    gen(R) {
      const m = R.pick([1, 2, 4, 5]), w = R.pick([2, 3, 4, 5, 10]); const c = m * w * w; const Cc = R.pick([0.02, 0.05, 0.1, 0.2, 0.5]);
      const askV = R.chance(0.6);
      return {
        prompt: 'Ein ungedämpfter Schwinger ($m = ' + m + '\\,\\text{kg}$, $c = ' + c + '\\,\\text{N/m}$) schwingt mit der Amplitude $C = ' + n(Cc) + '\\,\\text{m}$. ' + (askV ? 'Wie groß ist der <b>Halbmesser der Phasenellipse in $\\dot x$ Richtung</b> (Maximalgeschwindigkeit)?' : 'Wie groß ist das <b>Verhältnis der Halbmesser</b> ($\\dot x$ zu $x$) der Ellipse?'),
        unit: askV ? 'm/s' : '1/s', unitText: askV ? 'm/s' : '1/s', answer: askV ? w * Cc : w,
        hint: 'Die Ellipse hat die Halbmesser $C$ (in $x$) und $\\omega C$ (in $\\dot x$), mit $\\omega = \\sqrt{c/m}$.',
        explain: '$\\omega = \\sqrt{c/m} = ' + w + '\\,\\text{1/s}$' + (askV ? ', Halbmesser $\\omega C = ' + w + '\\cdot ' + n(Cc) + ' = ' + n(w * Cc) + '\\,\\text{m/s}$.' : '. Das Verhältnis $\\omega C / C = \\omega = ' + w + '$.')
      };
    }
  });
  add({
    id: 'w2_n_amp', topic: 'phasenportrait', type: 'number',
    gen(R) {
      const w = R.pick([2, 4, 5, 10]); const x0 = R.pick([0.03, 0.05, 0.1, 0.2]), v0 = R.pick([0.1, 0.2, 0.4, 0.5, 1]);
      const Cc = Math.sqrt(x0 * x0 + (v0 / w) ** 2);
      return {
        prompt: 'Ein ungedämpfter Schwinger mit $\\omega = ' + w + '\\,\\text{rad/s}$ startet bei $x_0 = ' + n(x0) + '\\,\\text{m}$ mit $v_0 = ' + n(v0) + '\\,\\text{m/s}$. Wie groß ist die <b>Amplitude</b> $C$ (Halbmesser der Ellipse in $x$ Richtung)?',
        unit: 'm', unitText: 'm', answer: Cc,
        hint: 'Der Startpunkt $(x_0, v_0)$ liegt auf der Ellipse $\\frac{x^2}{C^2} + \\frac{\\dot x^2}{C^2\\omega^2} = 1$. Nach $C$ auflösen.',
        explain: '$C = \\sqrt{x_0^2 + (v_0/\\omega)^2} = \\sqrt{' + n(x0) + '^2 + (' + n(v0) + '/' + w + ')^2} = ' + n(Cc, 4) + '\\,\\text{m}$'
      };
    }
  });
  add({
    id: 'w2_n_ellipse', topic: 'periodendauer', type: 'number',
    gen(R) {
      const a = R.pick([0.1, 0.2, 0.5, 1, 2]), w = R.pick([Math.PI, 2, 4, 2 * Math.PI, 10]); const b = a * w;
      return {
        prompt: 'Eine Phasenellipse eines linearen ungedämpften Schwingers hat die Halbmesser $' + n(a) + '$ in $x$ Richtung und $' + n(b, 4) + '$ in $\\dot x$ Richtung. Wie groß ist die <b>Periodendauer</b> $T$?',
        unit: 's', unitText: 's', answer: 2 * Math.PI / w,
        hint: 'Das Verhältnis der Halbmesser ist $\\omega$. Dann $T = 2\\pi/\\omega$.',
        explain: '$\\omega = ' + n(b, 4) + '/' + n(a) + ' = ' + n(w, 4) + '$, $T = 2\\pi/\\omega = ' + n(2 * Math.PI / w, 4) + '\\,\\text{s}$'
      };
    }
  });
  add({
    id: 'w2_n_energy', topic: 'energie', type: 'number',
    gen(R) {
      const m = R.pick([1, 2]), c = R.pick([10, 20, 50, 100]), a = R.pick([1, 2, 5, 10]), x = R.pick([0.1, 0.2, 0.3, 0.5]), v = R.pick([0, 0.5, 1, 2]);
      const E = 0.5 * m * v * v + 0.5 * c * x * x + 0.25 * c * a * x ** 4;
      return {
        prompt: 'Duffing Schwinger $m\\ddot x + c\\,x(1 + a x^2) = 0$ mit $m = ' + m + '$, $c = ' + c + '$, $a = ' + a + '$ (SI). Zustand: $x_1 = ' + n(x) + '$, $x_2 = ' + n(v) + '$. Berechne die <b>Energie</b> $E$.',
        unit: 'J', unitText: 'J', answer: E,
        hint: '$E = \\tfrac12 m x_2^2 + \\tfrac12 c x_1^2 + \\tfrac14 c a x_1^4$',
        explain: '$E = \\tfrac12\\cdot ' + m + '\\cdot ' + n(v) + '^2 + \\tfrac12\\cdot ' + c + '\\cdot ' + n(x) + '^2 + \\tfrac14\\cdot ' + c + '\\cdot ' + a + '\\cdot ' + n(x) + '^4 = ' + n(E, 4) + '\\,\\text{J}$'
      };
    }
  });
  add({
    id: 'w2_n_speed', topic: 'konstruktion', type: 'number',
    gen(R) {
      const c = R.pick([4, 9, 16, 25]), a = R.pick([0, 1, 2, 4]), x0 = R.pick([0.5, 1, 1.5]);
      const Ep = 0.5 * c * x0 * x0 + 0.25 * c * a * x0 ** 4; const v = Math.sqrt(2 * Ep);
      return {
        prompt: 'Die Masse ($m = 1$) eines Schwingers $\\ddot x + ' + c + 'x\\,(1 + ' + a + 'x^2) = 0$ wird bei $x_0 = ' + n(x0) + '$ losgelassen. Wie schnell ist sie beim <b>Durchgang durch $x = 0$</b>?',
        unit: '', unitText: '', answer: v,
        hint: 'Energieerhaltung: Lageenergie am Start wird zu Bewegungsenergie in der Mitte. $x_2 = \\sqrt{2E - 2F(0)}$ mit $F(0) = 0$.',
        explain: '$E = F(x_0) = \\tfrac12 c x_0^2 + \\tfrac14 c a x_0^4 = ' + n(Ep, 4) + '$, also $x_2 = \\sqrt{2E} = ' + n(v, 4) + '$'
      };
    }
  });
  add({
    id: 'w2_n_equil', topic: 'gleichgewicht', type: 'number',
    gen(R) {
      const p = R.pick([1, 2, 4, 9]), q = R.pick([1, 2, 4]);
      return {
        prompt: 'Gegeben ist $\\ddot x - ' + p + 'x + ' + q + 'x^3 = 0$. Bei welchem <b>positiven</b> $x$ liegt eine Gleichgewichtslage?',
        unit: '', unitText: '', answer: Math.sqrt(p / q),
        hint: 'Gleichgewicht: $\\dot x = 0$ und $\\ddot x = 0$, also $f(x) = -' + p + 'x + ' + q + 'x^3 = 0$. $x$ ausklammern.',
        explain: '$x(-' + p + ' + ' + q + 'x^2) = 0$ ergibt $x = 0$ oder $x = \\pm\\sqrt{' + p + '/' + q + '} = \\pm ' + n(Math.sqrt(p / q), 4) + '$. Die äußeren sind Zentren, $x = 0$ ist ein Sattel.'
      };
    }
  });

  /* =================== Multiple Choice =================== */
  const SYSF = [
    { tex: '\\ddot x + x - x^3 = 0', f: (x) => x - x * x * x, df: (x) => 1 - 3 * x * x, pts: [0, 1, -1] },
    { tex: '\\ddot x - x + x^3 = 0', f: (x) => -x + x ** 3, df: (x) => -1 + 3 * x * x, pts: [0, 1, -1] },
    { tex: '\\ddot x + \\sin x = 0', f: Math.sin, df: Math.cos, pts: [0, Math.PI] },
    { tex: '\\ddot x - 4x + x^3 = 0', f: (x) => -4 * x + x ** 3, df: (x) => -4 + 3 * x * x, pts: [0, 2, -2] },
    { tex: '\\ddot x + x + x^3 = 0', f: (x) => x + x ** 3, df: (x) => 1 + 3 * x * x, pts: [0] }
  ];
  const ptTex = (v) => Math.abs(v - Math.PI) < 1e-9 ? '\\pi' : String(v);
  add({
    id: 'w2_mc_eqtype', topic: 'gleichgewicht', type: 'mc', weight: 1.2,
    gen(R) {
      const s = R.pick(SYSF), xp = R.pick(s.pts);
      const center = s.df(xp) > 0;
      const right = center ? 'Zentrum (Wirbelpunkt)' : 'Sattelpunkt';
      const t = T.makeMc(R, {
        topic: 'gleichgewicht', prompt: 'Welcher Typ ist die Gleichgewichtslage $x = ' + ptTex(xp) + '$ von $' + s.tex + '$?',
        correct: right, wrong: [center ? 'Sattelpunkt' : 'Zentrum (Wirbelpunkt)', 'Grenzzykel', 'Gar kein Gleichgewicht'],
        explain: 'Mit $f(x)$ aus $\\ddot x + f(x) = 0$: $f\'(' + ptTex(xp) + ') = ' + n(s.df(xp), 3) + (center ? ' > 0$, also Minimum von $E_{pot}$: Zentrum.' : ' < 0$, also Maximum von $E_{pot}$: Sattel.')
      });
      t.hint = 'Ist $E_{pot}$ dort ein Minimum (Mulde) oder ein Maximum (Kuppe)? Das Vorzeichen von $f\'(x)$ verrät es.';
      return t;
    }
  });
  add({
    id: 'w2_mc_sym', topic: 'symmetrie', type: 'mc',
    gen(R) {
      const items = [
        { tex: '\\ddot x + x + x^3 = 0', odd: true }, { tex: '\\ddot x + \\sin x = 0', odd: true }, { tex: '\\ddot x + x + x^2 = 0', odd: false },
        { tex: '\\ddot x + x - x^3 = 0', odd: true }, { tex: '\\ddot x + e^{x} - 1 = 0', odd: false }, { tex: '\\ddot x + x\\,|x| = 0', odd: true }
      ];
      const it = R.pick(items);
      const right = it.odd ? 'Zu beiden Achsen ($x_1$ und $x_2$)' : 'Nur zur $x_1$ Achse';
      const t = T.makeMc(R, { topic: 'symmetrie', prompt: 'Zu welchen Achsen ist das Phasenportrait von $' + it.tex + '$ symmetrisch?', correct: right, wrong: [it.odd ? 'Nur zur $x_1$ Achse' : 'Zu beiden Achsen ($x_1$ und $x_2$)', 'Nur zur $x_2$ Achse', 'Zu keiner Achse'],
        explain: 'Immer symmetrisch zur $x_1$ Achse, weil $x_2$ nur quadratisch in $E$ vorkommt. Zur $x_2$ Achse nur, wenn $f(-x) = -f(x)$. Hier ist $f$ ' + (it.odd ? 'punktsymmetrisch.' : 'nicht punktsymmetrisch.') });
      t.hint = 'Prüfe, ob $f(-x) = -f(x)$ gilt.';
      return t;
    }
  });
  add({
    id: 'w2_mc_auto', topic: 'gleichgewicht', type: 'mc', weight: 0.6,
    gen(R) {
      const ok = R.pick(['$\\ddot x + x^3 = 0$', '$\\ddot x + \\sin x = 0$', '$\\dot x_1 = x_2,\\ \\dot x_2 = -x_1$']);
      return T.makeMc(R, { topic: 'gleichgewicht', prompt: 'Welches System ist <b>autonom</b>?', correct: ok, wrong: ['$\\ddot x + x = \\cos t$', '$\\ddot x + t\\,x = 0$', '$\\ddot x + x = e^{-t}$'], explain: 'Autonom heißt $\\dot{\\mathbf x} = f(\\mathbf x)$: die Zeit kommt nicht explizit vor.' });
    }
  });

  /* =================== Graphen =================== */
  const PORTRAITS = [
    { key: 'lin', name: '$\\ddot x + x = 0$', mk: () => contours((x) => x * x / 2, [-2.2, 2.2], [-2.2, 2.2], [0.3, 0.9, 1.6]) },
    { key: 'dw', name: '$\\ddot x - x + x^3 = 0$ (Doppelmulde)', mk: () => contours((x) => -x * x / 2 + x ** 4 / 4, [-2, 2], [-1.6, 1.6], [-0.18, 0, 0.35]) },
    { key: 'pend', name: '$\\ddot x + \\sin x = 0$ (Pendel)', mk: () => contours((x) => 1 - Math.cos(x), [-7, 7], [-3, 3], [0.6, 2, 3.2]) },
    { key: 'sad', name: '$\\ddot x - x = 0$ (instabil)', mk: () => contours((x) => -x * x / 2, [-2, 2], [-2, 2], [-0.6, 0, 0.6]) },
    { key: 'damp', name: '$\\ddot x + 0{,}3\\dot x + x = 0$ (gedämpft)', mk: () => [spiral((x) => x, 0.3, 2, 0, 30)] }
  ];
  const RANGES = { lin: [[-2.2, 2.2], [-2.2, 2.2]], dw: [[-2, 2], [-1.2, 1.2]], pend: [[-7, 7], [-3, 3]], sad: [[-2, 2], [-2, 2]], damp: [[-2.2, 2.2], [-2.2, 2.2]] };
  add({
    id: 'w2_g_portrait', topic: 'konstruktion', type: 'graph', weight: 1.3,
    gen(R) {
      const set = R.sample(PORTRAITS, 4); const target = R.pick(set);
      const plots = set.map((s) => ({ series: s.mk().map((q) => Object.assign(q, { color: '#f2c14e' })), xr: RANGES[s.key][0], yr: RANGES[s.key][1], xlabel: 'x', ylabel: 'ẋ' }));
      return {
        topic: 'konstruktion', prompt: 'Welches Phasenportrait gehört zu ' + target.name + '?', plots, correctIndex: set.indexOf(target),
        hint: 'Geschlossene Kurven um einen Punkt: Zentrum. Kurven, die sich kreuzen (X-Form): Sattel. Spirale nach innen: Dämpfung.',
        explain: 'Linear ungedämpft: Ellipsen. Doppelmulde: zwei Zentren, Sattel in der Mitte, Separatrix als liegende Acht. Pendel: Augen um $x = 0, \\pm 2\\pi$ und durchlaufende Kurven. Instabil: Hyperbeln um einen Sattel. Gedämpft: Spirale.'
      };
    }
  });
  const POTS = [
    { name: 'eine Doppelmulde (Sattel in der Mitte, zwei Zentren)', f: (x) => -x * x / 2 + x ** 4 / 4 },
    { name: 'eine einzelne Mulde (nur ein Zentrum)', f: (x) => x * x / 2 + x ** 4 / 8 },
    { name: 'eine Kuppe (nur ein Sattel)', f: (x) => -x * x / 2 },
    { name: 'eine Mulde mit Kuppe daneben (Zentrum und Sattel)', f: (x) => x * x / 2 - x ** 3 / 3 }
  ];
  add({
    id: 'w2_g_potential', topic: 'gleichgewicht', type: 'graph',
    gen(R) {
      const set = R.shuffle(POTS); const target = R.pick(set);
      const plots = set.map((s) => ({ series: [P.fn(s.f, -2, 2)], xr: [-2, 2], yr: [-1.2, 1.6], xlabel: 'x', ylabel: 'E_pot' }));
      return {
        topic: 'gleichgewicht', prompt: 'Welche potentielle Energie $E_{pot}(x)$ hat ' + target.name + '?', plots, correctIndex: set.indexOf(target),
        hint: 'Jede Mulde (Minimum) ist ein Zentrum, jede Kuppe (Maximum) ein Sattel.',
        explain: 'Minima von $E_{pot}$ sind Zentren, Maxima sind Sattelpunkte. Durch jeden Sattel läuft eine Separatrix.'
      };
    }
  });

  /* =================== Formel-Schmiede =================== */
  const FORMULAS = [
    { id: 'ellipse', topic: 'phasenportrait', name: 'Phasenellipse des linearen Schwingers', t: ['\\frac{x^2}{C^2}', '+', '\\frac{\\dot x^2}{C^2\\omega^2}', '=', '1'], d: ['\\frac{\\dot x^2}{C^2}', '\\frac{x^2}{\\omega^2}', '0'] },
    { id: 'energy', topic: 'energie', name: 'Energiefunktion des Duffing Schwingers', t: ['E', '=', '\\tfrac12 m x_2^2', '+', '\\tfrac12 c x_1^2', '+', '\\tfrac14 c a x_1^4'], d: ['\\tfrac13 c a x_1^3', 'm x_2', '\\tfrac12 c a x_1^2'] },
    { id: 'curve', topic: 'konstruktion', name: 'Phasenkurve aus der Energie', t: ['x_2', '=', '\\pm\\sqrt{2E - 2F(x_1)}'], d: ['\\pm\\sqrt{E - F(x_1)}', '2E - 2F(x_1)', '\\pm\\sqrt{2F(x_1) - 2E}'] },
    { id: 'amp', topic: 'phasenportrait', name: 'Amplitude aus Anfangswerten', t: ['C', '=', '\\sqrt{x_0^2 + (v_0/\\omega)^2}'], d: ['\\sqrt{x_0^2 + v_0^2}', 'x_0 + v_0/\\omega', '\\sqrt{x_0^2 + (\\omega v_0)^2}'] },
    { id: 'period', topic: 'periodendauer', name: 'Periodendauer als Umlaufintegral', t: ['T', '=', '\\oint', '\\frac{dx_1}{x_2(x_1)}'], d: ['\\frac{x_2}{dx_1}', '\\int_0^1', 'x_2\\,dx_1'] },
    { id: 'duff', topic: 'duffing', name: 'Duffing Gleichung', t: ['m\\ddot x', '+', 'c\\,x', '(1 + a x^2)', '=', '0'], d: ['(1 - a x)', 'b\\dot x', 'c\\,x^3'] }
  ];
  FORMULAS.forEach((F) => add({
    id: 'w2_f_' + F.id, topic: F.topic, type: 'formula', weight: 0.8,
    gen(R) {
      const extra = R.sample(F.d, Math.min(F.d.length, R.int(2, 3)));
      return { prompt: 'Schmiede die Formel: <b>' + F.name + '</b>', target: F.t, pool: R.shuffle(F.t.concat(extra)), hint: 'Die Formel lautet: $' + F.t.join(' ') + '$', explain: 'Richtig: $' + F.t.join(' ') + '$' };
    }
  }));

  /* =================== Simulation =================== */
  add({
    id: 'w2_s_separatrix', topic: 'konstruktion', type: 'sim', weight: 1.2,
    gen(R) {
      // Doppelmulde: x'' = x - x^3, E_pot = -x²/2 + x⁴/4, Sattelenergie 0, Mulde bei x = -1 mit E_pot = -1/4
      const k = R.pick([1, 2]);
      const F = (x) => k * (-x * x / 2 + x ** 4 / 4);
      const vc = Math.sqrt(2 * k * 0.25); // Mindestgeschwindigkeit aus der Mulde
      const over = R.chance(0.6);
      return {
        prompt: 'Die Kugel liegt in der linken Mulde bei $x = -1$ (Potential $E_{pot} = ' + (k === 1 ? '' : k) + '\\left(-\\tfrac{x^2}{2} + \\tfrac{x^4}{4}\\right)$, $m = 1$). ' +
          (over ? 'Gib ihr einen Schubs $v_0$, der <b>gerade so</b> über den Sattel bei $x = 0$ in die rechte Mulde reicht (höchstens 15 % mehr als nötig).' : 'Gib ihr einen Schubs $v_0$, bei dem sie <b>in der linken Mulde bleibt</b>, aber mindestens bis $x = -0{,}3$ kommt.'),
        hint: 'Energieerhaltung: $\\tfrac12 v_0^2 + E_{pot}(-1) = E$. Über den Sattel kommt sie, wenn $E > E_{pot}(0) = 0$.',
        sim: {
          model: 'force', scene: 'potential', plot: 'phase', F, fixed: { f: (x) => k * (x * x * x - x) }, x0: -1, window: 14, xr: [-1.8, 1.8], vr: [-1.6 * k, 1.6 * k], Fr: [-0.4 * k, 0.9 * k],
          phaseGuide: contours(F, [-1.8, 1.8], [-2, 2], [0]).map((q) => Object.assign(q, { color: 'rgba(255,255,255,0.35)', dash: [5, 5] })),
          params: [{ key: 'v0', label: 'Schubs v₀', unit: '', min: 0, max: 1.6 * k, step: 0.01 * k, value: 0.2 * k, dec: 2 }],
          goal: (p) => {
            const E = 0.5 * p.v0 * p.v0 + F(-1);
            if (over) {
              if (E <= 0) return { ok: false, msg: 'Energie ' + fmt(E, 3) + ' < 0: die Kugel kommt nicht über den Sattel (E_pot = 0).' };
              if (p.v0 > vc * 1.15) return { ok: false, msg: 'Sie kommt rüber, aber mit viel zu viel Schwung (v₀ = ' + fmt(p.v0, 3) + ', nötig ≈ ' + fmt(vc, 3) + ').' };
              return { ok: true, msg: 'Knapp über der Separatrix: E = ' + fmt(E, 3) + '.' };
            }
            if (E >= 0) return { ok: false, msg: 'Zu viel: Mit E = ' + fmt(E, 3) + ' ≥ 0 rollt sie über den Sattel.' };
            if (E < F(-0.3)) return { ok: false, msg: 'Zu wenig: Sie kehrt vor x = −0,3 um.' };
            return { ok: true, msg: 'Sie pendelt in der linken Mulde, innerhalb der Separatrix.' };
          }
        },
        explain: 'Am Start ist $E_{pot}(-1) = -' + n(0.25 * k) + '$. Über den Sattel kommt die Kugel nur mit $E > 0$, also $v_0 > \\sqrt{2\\cdot ' + n(0.25 * k) + '} = ' + n(vc, 3) + '$. Die gestrichelte Kurve im Phasenportrait ist die Separatrix.'
      };
    }
  });
  add({
    id: 'w2_s_duffamp', topic: 'duffing', type: 'sim',
    gen(R) {
      const w0 = 2 * Math.PI, a = R.pick([1, 2]);
      const target = R.pick([0.8, 0.7]);
      const f = (x) => w0 * w0 * x * (1 + a * x * x);
      return {
        prompt: 'Duffing Schwinger $\\ddot x + \\omega_0^2 x(1 + ' + a + 'x^2) = 0$ mit $T_0 = 1\\,\\text{s}$ für kleine Ausschläge. Wähle die Startauslenkung $x_0$ so, dass die Periodendauer höchstens $' + n(target) + '\\,\\text{s}$ beträgt.',
        hint: 'Progressive Feder: je größer der Ausschlag, desto steifer, desto schneller. Näherung $\\omega \\approx \\omega_0\\sqrt{1 + \\tfrac34 a x_0^2}$.',
        sim: {
          model: 'force', fixed: { f, m: 1, c: w0 * w0, a }, window: 4, xmax: 2,
          params: [{ key: 'x0', label: 'Start x₀', unit: '', min: 0.1, max: 2, step: 0.05, value: 0.3, dec: 2 }],
          goal: (p) => {
            const Tm = P.measurePeriod((t, y) => [y[1], -f(y[0])], [p.x0, 0], 6, 0.001);
            const ok = Tm <= target;
            return { ok, msg: 'Gemessen T = ' + fmt(Tm, 3) + ' s bei x₀ = ' + fmt(p.x0, 3) + (ok ? '.' : '. Noch zu langsam: größer auslenken.') };
          }
        },
        explain: 'Beim Duffing Schwinger mit $a > 0$ steigt die Frequenz mit der Amplitude. Für $T \\le ' + n(target) + '$ braucht man ungefähr $\\sqrt{1 + \\tfrac34 a x_0^2} \\ge ' + n(1 / target, 3) + '$.'
      };
    }
  });

  /* =================== Mehrstufige Aufgaben (Golems) =================== */
  add({
    id: 'w2_c_linear', topic: 'phasenportrait', type: 'chain',
    gen(R) {
      const m = R.pick([1, 2, 4]), w = R.pick([2, 4, 5, 10]), c = m * w * w, x0 = R.pick([0.03, 0.04, 0.06]), v0 = R.pick([0.16, 0.2, 0.3]);
      const Cc = Math.sqrt(x0 * x0 + (v0 / w) ** 2);
      return {
        intro: 'Ungedämpfter Schwinger: $m = ' + m + '\\,\\text{kg}$, $c = ' + c + '\\,\\text{N/m}$, Start bei $x_0 = ' + n(x0) + '\\,\\text{m}$ mit $v_0 = ' + n(v0) + '\\,\\text{m/s}$.',
        steps: [
          { prompt: 'Eigenkreisfrequenz $\\omega$', answer: w, unit: 'rad/s', hint: '$\\omega = \\sqrt{c/m}$', explain: '$\\omega = \\sqrt{' + c + '/' + m + '} = ' + w + '$' },
          { prompt: 'Amplitude $C$ (Halbmesser in $x$)', answer: Cc, unit: 'm', hint: '$C = \\sqrt{x_0^2 + (v_0/\\omega)^2}$', explain: '$C = ' + n(Cc, 4) + '\\,\\text{m}$' },
          { prompt: 'Maximalgeschwindigkeit $\\omega C$ (Halbmesser in $\\dot x$)', answer: w * Cc, unit: 'm/s', hint: 'Multipliziere $\\omega$ und $C$.', explain: '$\\omega C = ' + n(w * Cc, 4) + '\\,\\text{m/s}$' },
          { prompt: 'Periodendauer $T$', answer: 2 * Math.PI / w, unit: 's', hint: '$T = 2\\pi/\\omega$', explain: '$T = ' + n(2 * Math.PI / w, 4) + '\\,\\text{s}$' }
        ]
      };
    }
  });
  add({
    id: 'w2_c_duffing', topic: 'energie', type: 'chain',
    gen(R) {
      const c = R.pick([4, 16, 36]), a = R.pick([1, 2, 4]), x0 = R.pick([0.5, 1]);
      const F = (x) => 0.5 * c * x * x + 0.25 * c * a * x ** 4;
      const E = F(x0), v0 = Math.sqrt(2 * E), vh = Math.sqrt(2 * (E - F(x0 / 2)));
      return {
        intro: 'Duffing Schwinger $\\ddot x + ' + c + 'x\\,(1 + ' + a + 'x^2) = 0$ ($m = 1$), losgelassen bei $x_0 = ' + n(x0) + '$ aus der Ruhe.',
        steps: [
          { prompt: 'Gesamtenergie $E$', answer: E, unit: '', hint: 'Am Start ist $x_2 = 0$, also $E = \\tfrac12 c x_0^2 + \\tfrac14 c a x_0^4$.', explain: '$E = ' + n(E, 4) + '$' },
          { prompt: 'Geschwindigkeit bei $x = 0$', answer: v0, unit: '', hint: '$x_2 = \\sqrt{2E - 2F(0)}$', explain: '$x_2 = \\sqrt{2E} = ' + n(v0, 4) + '$' },
          { prompt: 'Geschwindigkeit bei $x = ' + n(x0 / 2) + '$', answer: vh, unit: '', hint: '$x_2 = \\sqrt{2E - 2F(x)}$ mit $F(x) = \\tfrac12 c x^2 + \\tfrac14 c a x^4$', explain: '$x_2 = \\sqrt{2(' + n(E, 4) + ' - ' + n(F(x0 / 2), 4) + ')} = ' + n(vh, 4) + '$' }
        ]
      };
    }
  });

  C.registerGeneric(SQ.inhalt.find((w) => w.id === W));
})(window.SQ);
