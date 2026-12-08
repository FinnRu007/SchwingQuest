/*
 * Welt 4: Eigenwert-Gipfel (Vorlesung 4, Linearisierung und Eigenwertanalyse)
 */
(function (SQ) {
  const U = SQ.util, fmt = U.fmt, P = SQ.plots, C = SQ.content, T = SQ.tasks;
  const W = 4;
  const add = (tpl) => C.add(Object.assign({ world: W }, tpl));
  const n = (x, sig) => fmt(x, sig).replace(/,/g, '{,}').replace(/·10\^(-?\d+)/, '\\cdot 10^{$1}');
  const mat = (a, b, c, d) => '\\begin{pmatrix}' + n(a) + ' & ' + n(b) + '\\\\ ' + n(c) + ' & ' + n(d) + '\\end{pmatrix}';

  SQ.enemies = SQ.enemies || {};
  SQ.enemies[W] = {
    normal: [
      { name: 'Sattel-Yeti', icon: '🦍', look: { kind: 'knight', c: '#cfe0f5' }, flavor: 'Ein Eigenwert positiv, einer negativ.' },
      { name: 'Strudel-Schneeball', icon: '⚪', look: { kind: 'slime', c: '#e8f1ff' }, flavor: 'Rollt spiralförmig ins Gleichgewicht.' },
      { name: 'Knoten-Pinguin', icon: '🐧', look: { kind: 'beetle', c: '#2a3a5a' }, flavor: 'Läuft ohne Umweg zur Ruhelage.' },
      { name: 'Zentrums-Eule', icon: '🦉', look: { kind: 'goblin', c: '#a08a6a' }, flavor: 'Kreist für immer, rein imaginär.' },
      { name: 'Taylor-Wurm', icon: '🪱', look: { kind: 'worm', c: '#9ab0d0' }, flavor: 'Bricht nach dem ersten Glied ab.' },
      { name: 'Jacobi-Spinne', icon: '🕷️', look: { kind: 'spider', c: '#5a6a9a' }, flavor: 'Hat für jede Ableitung ein Bein.' }
    ],
    elite: [{ name: 'Linearisierungs-Golem', icon: '🗿', look: { kind: 'golem', c: '#8a9ab5' }, flavor: 'Gleichgewicht, Jacobi, Eigenwerte, Urteil.' }],
    boss: { name: 'Der Jacobi-Titan', icon: '🧊', look: { kind: 'colossus', c: '#7fb0e0', label: 'det' }, flavor: 'Seine Eigenwerte entscheiden über alles.' }
  };

  /* Klassifikation über Spur und Determinante */
  function classify(tr, det) {
    const disc = tr * tr - 4 * det;
    if (det < 0) return 'Sattelpunkt (instabil)';
    if (Math.abs(tr) < 1e-12 && det > 0) return 'Zentrum (grenzstabil)';
    if (tr < 0) return disc >= 0 ? 'Stabiler Knoten' : 'Stabiler Strudel';
    return disc >= 0 ? 'Instabiler Knoten' : 'Instabiler Strudel';
  }
  const CLASSES = ['Sattelpunkt (instabil)', 'Zentrum (grenzstabil)', 'Stabiler Knoten', 'Stabiler Strudel', 'Instabiler Knoten', 'Instabiler Strudel'];
  function randJ(R) {
    for (;;) {
      const J = [R.pick([-3, -2, -1, 0, 1, 2]), R.pick([-2, -1, 1, 2, 3]), R.pick([-4, -3, -2, -1, 1, 2]), R.pick([-3, -2, -1, 0, 1])];
      const det = J[0] * J[3] - J[1] * J[2];
      if (det !== 0) return J;
    }
  }
  function eig(J) {
    const tr = J[0] + J[3], det = J[0] * J[3] - J[1] * J[2], disc = tr * tr / 4 - det;
    return disc >= 0 ? { re: [tr / 2 + Math.sqrt(disc), tr / 2 - Math.sqrt(disc)], im: 0, tr, det } : { re: [tr / 2, tr / 2], im: Math.sqrt(-disc), tr, det };
  }

  /* =================== Rechnen =================== */
  add({
    id: 'w4_n_trdet', topic: 'eigenwerte', type: 'number',
    gen(R) {
      const J = randJ(R); const e = eig(J); const askDet = R.chance(0.5);
      return {
        prompt: 'Jacobi-Matrix $\\mathbf J = ' + mat(...J) + '$. Berechne ' + (askDet ? 'die <b>Determinante</b>' : 'die <b>Spur</b>') + '.',
        unit: '', unitText: '', answer: askDet ? e.det : e.tr, tol: 0.001, absTol: 1e-9,
        hint: askDet ? '$\\det = J_{11}J_{22} - J_{12}J_{21}$' : 'Spur = Summe der Diagonalelemente.',
        explain: askDet ? '$\\det = ' + n(J[0]) + '\\cdot ' + n(J[3]) + ' - ' + n(J[1]) + '\\cdot ' + n(J[2]) + ' = ' + n(e.det) + '$' : '$\\mathrm{sp} = ' + n(J[0]) + ' + ' + n(J[3]) + ' = ' + n(e.tr) + '$'
      };
    }
  });
  add({
    id: 'w4_n_eig', topic: 'eigenwerte', type: 'number', weight: 1.3,
    gen(R) {
      const J = randJ(R); const e = eig(J);
      const real = e.im === 0;
      const ask = real ? 'den <b>größeren Eigenwert</b>' : R.chance(0.5) ? 'den <b>Realteil</b> der Eigenwerte' : 'den <b>Imaginärteil</b> (positiv) der Eigenwerte';
      const ans = real ? e.re[0] : ask.includes('Real') ? e.re[0] : e.im;
      return {
        prompt: 'Linearisiertes System $\\dot{\\boldsymbol\\xi} = ' + mat(...J) + '\\boldsymbol\\xi$. Bestimme ' + ask + '.',
        unit: '', unitText: '', answer: ans, tol: 0.01, absTol: 1e-6,
        hint: '$\\lambda^2 - \\mathrm{sp}\\,\\lambda + \\det = 0$, also $\\lambda_{1,2} = \\frac{\\mathrm{sp}}{2} \\pm \\sqrt{\\frac{\\mathrm{sp}^2}{4} - \\det}$.',
        explain: '$\\mathrm{sp} = ' + n(e.tr) + '$, $\\det = ' + n(e.det) + '$. ' + (real ? '$\\lambda_{1,2} = ' + n(e.re[0], 4) + ',\\ ' + n(e.re[1], 4) + '$' : '$\\lambda_{1,2} = ' + n(e.re[0], 4) + ' \\pm ' + n(e.im, 4) + 'i$') + '. Typ: ' + classify(e.tr, e.det) + '.'
      };
    }
  });
  add({
    id: 'w4_n_partial', topic: 'jacobi', type: 'number',
    gen(R) {
      const a = R.pick([1, 2, 3]), b = R.pick([1, 2, 4]), c = R.pick([1, 2]), x1 = R.pick([-2, -1, 1, 2]), x2 = R.pick([0, 1, 2]);
      // f2 = -a x1^3 - b x1^2 + c x1 - x2^3 - x2
      const which = R.pick(['21', '22']);
      const val = which === '21' ? -3 * a * x1 * x1 - 2 * b * x1 + c : -3 * x2 * x2 - 1;
      return {
        prompt: 'Gegeben $f_2(x_1, x_2) = -' + a + 'x_1^3 - ' + b + 'x_1^2 + ' + c + 'x_1 - x_2^3 - x_2$. Berechne das Jacobi-Element $\\dfrac{\\partial f_2}{\\partial ' + (which === '21' ? 'x_1' : 'x_2') + '}$ im Punkt $(' + x1 + ', ' + x2 + ')$.',
        unit: '', unitText: '', answer: val, tol: 0.001, absTol: 1e-9,
        hint: 'Erst allgemein ableiten (die andere Variable ist konstant), dann den Punkt einsetzen.',
        explain: which === '21' ? '$\\frac{\\partial f_2}{\\partial x_1} = -' + 3 * a + 'x_1^2 - ' + 2 * b + 'x_1 + ' + c + ' = ' + val + '$' : '$\\frac{\\partial f_2}{\\partial x_2} = -3x_2^2 - 1 = ' + val + '$'
      };
    }
  });
  add({
    id: 'w4_n_vlim', topic: 'beispiele4', type: 'number', weight: 0.8,
    gen(R) {
      const al = R.pick([1, 2, 4]), ga = R.pick([1, 2, 4, 9]);
      return {
        prompt: 'Volterra-Lotka-System mit $\\alpha = ' + al + '$, $\\gamma = ' + ga + '$. Wie groß ist der <b>Imaginärteil</b> der Eigenwerte im nichttrivialen Gleichgewicht (positiv)?',
        unit: '', unitText: '', answer: Math.sqrt(al * ga),
        hint: 'Dort ist $\\mathbf J = \\begin{pmatrix}0 & -\\beta\\gamma/\\delta\\\\ \\delta\\alpha/\\beta & 0\\end{pmatrix}$, also $\\lambda^2 + \\alpha\\gamma = 0$.',
        explain: '$\\lambda = \\pm i\\sqrt{\\alpha\\gamma} = \\pm i\\sqrt{' + al * ga + '} = \\pm ' + n(Math.sqrt(al * ga), 4) + 'i$, also ein Zentrum (grenzstabil).'
      };
    }
  });
  add({
    id: 'w4_n_equil', topic: 'linearisierung', type: 'number',
    gen(R) {
      const p = R.pick([1, 2, 3]), q = R.pick([1, 2, 4]);
      // f2 = -(x1)(x1 - p)(x1 + q) - x2  -> Gleichgewichte 0, p, -q
      const askP = R.chance(0.5);
      const c1 = q - p, c0 = -p * q; // x(x-p)(x+q) = x^3 + (q-p)x^2 - pq x
      return {
        prompt: 'System $\\dot x_1 = x_2$, $\\dot x_2 = -x_1^3 ' + (c1 >= 0 ? '- ' + c1 : '+ ' + (-c1)) + 'x_1^2 ' + (c0 <= 0 ? '+ ' + (-c0) : '- ' + c0) + 'x_1 - x_2$. Bestimme die ' + (askP ? '<b>positive</b>' : '<b>negative</b>') + ' Gleichgewichtslage $x_{1G}$ (außer 0).',
        unit: '', unitText: '', answer: askP ? p : -q, tol: 0.001,
        hint: 'Gleichgewicht: $x_2 = 0$ und $x_1^3 + ' + c1 + 'x_1^2 - ' + (p * q) + 'x_1 = 0$. $x_1$ ausklammern, dann die quadratische Gleichung lösen.',
        explain: '$x_1(x_1^2 + ' + c1 + 'x_1 - ' + p * q + ') = x_1(x_1 - ' + p + ')(x_1 + ' + q + ') = 0$, also $x_{1G} \\in \\{0,\\ ' + p + ',\\ -' + q + '\\}$.'
      };
    }
  });

  /* =================== Multiple Choice =================== */
  add({
    id: 'w4_mc_class', topic: 'eigenwerte', type: 'mc', weight: 1.4,
    gen(R) {
      const J = randJ(R); const e = eig(J); const right = classify(e.tr, e.det);
      const viaEig = R.chance(0.5);
      const prompt = viaEig ? 'Die Eigenwerte eines Gleichgewichts sind $\\lambda_{1,2} = ' + (e.im === 0 ? n(e.re[0], 3) + ',\\ ' + n(e.re[1], 3) : n(e.re[0], 3) + ' \\pm ' + n(e.im, 3) + 'i') + '$. Welcher Typ liegt vor?'
        : 'Jacobi-Matrix am Gleichgewicht: $\\mathbf J = ' + mat(...J) + '$. Welcher Typ liegt vor?';
      const t = T.makeMc(R, { topic: 'eigenwerte', prompt, correct: right, wrong: CLASSES.filter((c) => c !== right), explain: 'Spur $= ' + n(e.tr) + '$, $\\det = ' + n(e.det) + '$. ' + (e.det < 0 ? '$\\det < 0$: Eigenwerte mit verschiedenen Vorzeichen, Sattel.' : e.im > 0 ? 'Komplexe Eigenwerte mit Realteil $' + n(e.re[0], 3) + '$: Strudel' + (e.re[0] < 0 ? ', stabil.' : e.re[0] > 0 ? ', instabil.' : '.') : 'Reelle Eigenwerte gleichen Vorzeichens: Knoten.') });
      t.hint = 'Reell oder komplex? Und welches Vorzeichen hat der Realteil? $\\det < 0$ bedeutet immer Sattel.';
      return t;
    }
  });
  add({
    id: 'w4_mc_ems', topic: 'beispiele4', type: 'mc',
    gen(R) {
      const D = R.pick([-0.2, 0, 0.3, 0.7, 1.5]);
      const right = D < 0 ? 'Instabil, die Schwingung schaukelt sich auf' : D === 0 ? 'Grenzstabil, rein imaginäre Eigenwerte' : D < 1 ? 'Stabil, abklingende Schwingung (Strudel)' : 'Stabil, ohne Schwingung (Knoten)';
      return T.makeMc(R, {
        topic: 'beispiele4', prompt: 'Linearer Schwinger mit $\\mathbf J = \\begin{pmatrix}0 & 1\\\\ -\\omega^2 & -2D\\omega\\end{pmatrix}$ und $D = ' + n(D) + '$. Wie ist die Ruhelage?',
        correct: right, wrong: ['Instabil, die Schwingung schaukelt sich auf', 'Grenzstabil, rein imaginäre Eigenwerte', 'Stabil, abklingende Schwingung (Strudel)', 'Stabil, ohne Schwingung (Knoten)'].filter((x) => x !== right),
        explain: '$\\lambda = -D\\omega \\pm \\omega\\sqrt{D^2 - 1}$. Realteil $-D\\omega$: negativ für $D > 0$. Für $D \\ge 1$ reell (Knoten), für $0 < D < 1$ komplex (Strudel).'
      });
    }
  });

  /* =================== Graphen =================== */
  function traj(J, starts, tEnd) {
    return starts.map((s0) => { const r = P.integrate((t, y) => [J[0] * y[0] + J[1] * y[1], J[2] * y[0] + J[3] * y[1]], s0, 0, tEnd, 0.02, 4); return { x: r.y.map((s) => s[0]), y: r.y.map((s) => s[1]), width: 1.6 }; });
  }
  const LOCAL = [
    { name: 'Sattelpunkt', gen: 'Sattelpunkts', J: [1, 0, 0, -1], st: [[0.05, 1.5], [-0.05, 1.5], [0.05, -1.5], [-0.05, -1.5], [1.5, 0.02], [-1.5, -0.02]], tEnd: 4 },
    { name: 'Stabiler Strudel', gen: 'stabilen Strudels', J: [-0.3, 1, -1, -0.3], st: [[1.5, 0], [-1.5, 0]], tEnd: 14 },
    { name: 'Stabiler Knoten', gen: 'stabilen Knotens', J: [-1, 0, 0, -2.5], st: [[1.5, 1.5], [-1.5, 1.5], [1.5, -1.5], [-1.5, -1.5], [0, 1.5], [1.5, 0]], tEnd: 6 },
    { name: 'Zentrum', gen: 'Zentrums', J: [0, 1, -1, 0], st: [[0.5, 0], [1, 0], [1.5, 0]], tEnd: 7 },
    { name: 'Instabiler Strudel', gen: 'instabilen Strudels', J: [0.15, 1, -1, 0.15], st: [[0.2, 0]], tEnd: 16 }
  ];
  add({
    id: 'w4_g_local', topic: 'eigenwerte', type: 'graph', weight: 1.3,
    gen(R) {
      const set = R.sample(LOCAL, 4); const target = R.pick(set);
      const plots = set.map((s) => ({ series: traj(s.J, s.st, s.tEnd).map((q) => Object.assign(q, { color: '#f2c14e' })), xr: [-2, 2], yr: [-2, 2], xlabel: 'ξ₁', ylabel: 'ξ₂' }));
      return {
        topic: 'eigenwerte', prompt: 'Welches Bild zeigt die Umgebung eines <b>' + target.gen + '</b>?', plots, correctIndex: set.indexOf(target),
        hint: 'Sattel: Bahnen kommen auf einer Achse und laufen auf der anderen weg. Strudel: Spirale. Knoten: ohne Drehung. Zentrum: geschlossene Kurven.',
        explain: 'Sattel: reelle Eigenwerte verschiedenen Vorzeichens. Strudel: komplexe Eigenwerte (stabil bei negativem Realteil). Knoten: reelle Eigenwerte gleichen Vorzeichens. Zentrum: rein imaginär.'
      };
    }
  });

  /* =================== Formel-Schmiede =================== */
  const FORMULAS = [
    { id: 'lin', topic: 'linearisierung', name: 'Linearisiertes System', t: ['\\dot{\\boldsymbol\\xi}', '=', '\\mathbf J(\\mathbf x_G)', '\\boldsymbol\\xi'], d: ['\\mathbf f(\\mathbf x_G)', '\\mathbf x', '\\lambda'] },
    { id: 'xi', topic: 'linearisierung', name: 'Störkoordinate', t: ['\\boldsymbol\\xi', '=', '\\mathbf x', '−', '\\mathbf x_G'], d: ['+', '\\mathbf J', '\\lambda'] },
    { id: 'ew', topic: 'eigenwerte', name: 'Eigenwertproblem', t: ['\\det', '(\\mathbf J - \\lambda\\mathbf E)', '=', '0'], d: ['(\\mathbf J + \\lambda)', '\\mathrm{sp}', '1'] },
    { id: 'char', topic: 'eigenwerte', name: 'Charakteristische Gleichung (2×2)', t: ['\\lambda^2', '−', '\\mathrm{sp}(\\mathbf J)\\,\\lambda', '+', '\\det(\\mathbf J)', '=', '0'], d: ['\\det(\\mathbf J)\\,\\lambda', '\\mathrm{sp}(\\mathbf J)'] }
  ];
  FORMULAS.forEach((F) => add({
    id: 'w4_f_' + F.id, topic: F.topic, type: 'formula', weight: 0.8,
    gen(R) {
      const extra = R.sample(F.d, Math.min(F.d.length, R.int(2, 3)));
      const tex = F.t.join(' ').replace(/−/g, '-');
      return { prompt: 'Schmiede die Formel: <b>' + F.name + '</b>', target: F.t, pool: R.shuffle(F.t.concat(extra)), hint: 'Die Formel lautet: $' + tex + '$', explain: 'Richtig: $' + tex + '$' };
    }
  }));

  /* =================== Simulation =================== */
  add({
    id: 'w4_s_type', topic: 'eigenwerte', type: 'sim', weight: 1.2,
    gen(R) {
      const k = R.pick([1, 2, 4]);
      const goalType = R.pick(['Stabiler Strudel', 'Stabiler Knoten', 'Instabiler Strudel', 'Zentrum (grenzstabil)']);
      return {
        prompt: 'Linearisiertes System $\\dot\\xi_1 = \\xi_2$, $\\dot\\xi_2 = -' + k + '\\,\\xi_1 + s\\,\\xi_2$. Stelle $s$ so ein, dass das Gleichgewicht ein <b>' + goalType.replace(' (grenzstabil)', '') + '</b> ist.',
        hint: '$\\mathbf J = \\begin{pmatrix}0 & 1\\\\ -' + k + ' & s\\end{pmatrix}$: Spur $= s$, $\\det = ' + k + '$. Strudel, wenn $s^2 < 4\\cdot ' + k + '$; stabil, wenn $s < 0$.',
        sim: {
          model: 'lin2', scene: 'bars', labels: ['ξ₁', 'ξ₂'], barMax: 3, plot: 'phase', fixed: { j11: 0, j12: 1, j21: -k }, x0: 1.2, v0: 0, window: 14, xr: [-2, 2], vr: [-2.5, 2.5],
          params: [{ key: 'j22', label: 's (Spur)', unit: '', min: -6, max: 2, step: 0.1, value: R.pick([1, -5]), dec: 1 }],
          goal: (p) => {
            const tr = p.j22, det = k; const got = classify(Math.abs(tr) < 0.05 ? 0 : tr, det);
            return { ok: got === goalType, msg: 'Spur ' + fmt(tr, 2) + ', det ' + det + ': ' + got + '.' };
          }
        },
        explain: 'Mit $\\det = ' + k + ' > 0$ entscheidet die Spur $s$: $s < -2\\sqrt{' + k + '}$ stabiler Knoten, $-2\\sqrt{' + k + '} < s < 0$ stabiler Strudel, $s = 0$ Zentrum, $0 < s < 2\\sqrt{' + k + '}$ instabiler Strudel.'
      };
    }
  });

  /* =================== Golems =================== */
  add({
    id: 'w4_c_analyse', topic: 'eigenwerte', type: 'chain',
    gen(R) {
      const p = R.pick([1, 2]), q = R.pick([1, 2]), d = R.pick([1, 2]);
      // x1' = x2, x2' = -(x1)(x1-p)(x1+q) - d x2; betrachte x_G = p
      const df = -(3 * p * p + 2 * (q - p) * p - p * q); // d/dx [-(x^3 + (q-p)x^2 - pq x)] an x = p
      const tr = -d, det = -df; const e = eig([0, 1, df, -d]);
      return {
        intro: 'System $\\dot x_1 = x_2$, $\\dot x_2 = -x_1(x_1 - ' + p + ')(x_1 + ' + q + ') - ' + d + 'x_2$. Untersuche das Gleichgewicht bei $x_1 = ' + p + '$.',
        steps: [
          { prompt: '$\\dfrac{\\partial f_2}{\\partial x_1}$ im Gleichgewicht', answer: df, tol: 0.001, hint: 'Ausmultiplizieren: $x_1^3 + ' + (q - p) + 'x_1^2 - ' + p * q + 'x_1$, ableiten, Vorzeichen beachten, $x_1 = ' + p + '$ einsetzen.', explain: '$\\partial f_2/\\partial x_1 = ' + df + '$' },
          { prompt: 'die Spur von $\\mathbf J$', answer: tr, tol: 0.001, hint: '$\\mathbf J = \\begin{pmatrix}0 & 1\\\\ \\partial f_2/\\partial x_1 & -' + d + '\\end{pmatrix}$', explain: '$\\mathrm{sp} = ' + tr + '$' },
          { prompt: 'die Determinante von $\\mathbf J$', answer: det, tol: 0.001, hint: '$\\det = 0\\cdot(-' + d + ') - 1\\cdot\\partial f_2/\\partial x_1$', explain: '$\\det = ' + det + '$' },
          { prompt: 'den Realteil des größeren Eigenwerts', answer: e.re[0], tol: 0.01, absTol: 1e-6, hint: '$\\lambda = \\frac{\\mathrm{sp}}{2} \\pm \\sqrt{\\frac{\\mathrm{sp}^2}{4} - \\det}$', explain: '$\\mathrm{Re}\\,\\lambda_{max} = ' + n(e.re[0], 4) + '$, Typ: ' + classify(tr, det) }
        ]
      };
    }
  });

  C.registerGeneric(SQ.inhalt.find((w) => w.id === W));
})(window.SQ);
