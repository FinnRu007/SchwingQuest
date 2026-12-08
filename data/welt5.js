/*
 * Welt 5: Pendelturm (Vorlesung 5, Physikalisches Pendel und Fourierreihen-Approximation)
 */
(function (SQ) {
  const U = SQ.util, fmt = U.fmt, P = SQ.plots, C = SQ.content, T = SQ.tasks;
  const W = 5, g = 9.81;
  const add = (tpl) => C.add(Object.assign({ world: W }, tpl));
  const n = (x, sig) => fmt(x, sig).replace(/,/g, '{,}').replace(/·10\^(-?\d+)/, '\\cdot 10^{$1}');
  const rad = (d) => d * Math.PI / 180;

  SQ.enemies = SQ.enemies || {};
  SQ.enemies[W] = {
    normal: [
      { name: 'Zahnrad-Krabbe', icon: '⚙️', look: { kind: 'crab', c: '#b0a070' }, flavor: 'Tickt im Takt von 2π/ω.' },
      { name: 'Taylor-Schleim', icon: '🟣', look: { kind: 'slime', c: '#a07ad0' }, flavor: 'Bricht nach dem dritten Glied ab.' },
      { name: 'Pendel-Spinne', icon: '🕷️', look: { kind: 'spider', c: '#6a5a8a' }, flavor: 'Schwingt an einem Faden hin und her.' },
      { name: 'Residuums-Kobold', icon: '👺', look: { kind: 'goblin', c: '#c07a5a' }, flavor: 'Bleibt übrig, wenn der Ansatz nicht stimmt.' },
      { name: 'Harmonischer Ritter', icon: '🛡️', look: { kind: 'knight', c: '#c9b27a' }, flavor: 'Kämpft mit cos τ, cos 2τ und cos 3τ.' },
      { name: 'Uhrwurm', icon: '🪱', look: { kind: 'worm', c: '#d0a0c0' }, flavor: 'Wird mit großer Amplitude langsamer.' }
    ],
    elite: [{ name: 'Pendel-Golem', icon: '🗿', look: { kind: 'golem', c: '#8a7aa0' }, flavor: 'Trägheitsmoment, Moment, Frequenz, Periode.' }],
    boss: { name: 'Der Uhrwerk-Golem', icon: '⚙️', look: { kind: 'colossus', c: '#b09a5a', label: 'T(A)' }, flavor: 'Seine Periode wächst mit jedem Ausschlag.' }
  };

  /* =================== Rechnen =================== */
  add({
    id: 'w5_n_period', topic: 'pendel', type: 'number', weight: 1.2,
    gen(R) {
      const kind = R.pick(['phys', 'math']);
      if (kind === 'math') {
        const l = R.pick([0.25, 0.5, 1, 2, 4]);
        return { prompt: 'Ein mathematisches Pendel hat die Länge $l = ' + n(l) + '\\,\\text{m}$ ($g = 9{,}81$). Wie groß ist die <b>Periodendauer</b> für kleine Ausschläge?', unit: 's', unitText: 's', answer: 2 * Math.PI * Math.sqrt(l / g), hint: 'Linearisiert: $\\omega^2 = g/l$, $T = 2\\pi/\\omega$.', explain: '$T = 2\\pi\\sqrt{l/g} = 2\\pi\\sqrt{' + n(l) + '/9{,}81} = ' + n(2 * Math.PI * Math.sqrt(l / g), 4) + '\\,\\text{s}$' };
      }
      const Th = R.pick([0.5, 1.2, 2.202, 3, 5]), M = R.pick([5, 10, 22.44, 30, 50]);
      return { prompt: 'Physikalisches Pendel: $\\Theta_A = ' + n(Th) + '\\,\\text{kgm}^2$, $\\bar M = ' + n(M) + '\\,\\text{Nm}$. Periodendauer für kleine Ausschläge?', unit: 's', unitText: 's', answer: 2 * Math.PI * Math.sqrt(Th / M), hint: '$\\sin\\varphi \\approx \\varphi$ ergibt $\\omega^2 = \\bar M/\\Theta_A$.', explain: '$T = 2\\pi\\sqrt{\\Theta_A/\\bar M} = 2\\pi\\sqrt{' + n(Th) + '/' + n(M) + '} = ' + n(2 * Math.PI * Math.sqrt(Th / M), 4) + '\\,\\text{s}$' };
    }
  });
  add({
    id: 'w5_n_theta', topic: 'pendel', type: 'number',
    gen(R) {
      const m1 = R.pick([1, 2, 3]), m2 = R.pick([0.5, 1]), l = R.pick([0.5, 1, 1.5]), ls = l;
      const Th = m2 * ls * ls / 12 + m2 * (l / 2) ** 2 + m1 * l * l; const M = m1 * g * l + m2 * g * l / 2;
      const askM = R.chance(0.5);
      return {
        prompt: 'Pendel aus einem Stab (Masse $m_2 = ' + n(m2) + '\\,\\text{kg}$, Länge $l = ' + n(l) + '\\,\\text{m}$, drehbar am Ende $A$) mit einer Punktmasse $m_1 = ' + m1 + '\\,\\text{kg}$ am anderen Ende. Berechne ' + (askM ? '$\\bar M$ in $\\bar M\\sin\\varphi$' : 'das <b>Trägheitsmoment</b> $\\Theta_A$') + '.',
        unit: askM ? 'Nm' : 'kgm²', unitText: askM ? 'Nm' : 'kgm²', answer: askM ? M : Th,
        hint: askM ? 'Moment der Gewichtskräfte: $m_1 g l + m_2 g \\frac{l}{2}$ (Schwerpunkt des Stabs in der Mitte).' : 'Stab um den Schwerpunkt $\\tfrac{1}{12}m_2 l^2$, Steiner $m_2(l/2)^2$, Punktmasse $m_1 l^2$.',
        explain: askM ? '$\\bar M = ' + m1 + '\\cdot 9{,}81\\cdot ' + n(l) + ' + ' + n(m2) + '\\cdot 9{,}81\\cdot ' + n(l / 2) + ' = ' + n(M, 4) + '\\,\\text{Nm}$' : '$\\Theta_A = \\tfrac{1}{12}' + n(m2) + '\\cdot ' + n(l) + '^2 + ' + n(m2) + '\\cdot ' + n(l / 2) + '^2 + ' + m1 + '\\cdot ' + n(l) + '^2 = ' + n(Th, 4) + '\\,\\text{kgm}^2$'
      };
    }
  });
  add({
    id: 'w5_n_ampT', topic: 'pendel_fourier', type: 'number', weight: 1.2,
    gen(R) {
      const T0 = R.pick([1, 1.968, 2, 0.5]), Adeg = R.pick([20, 30, 45, 60]);
      const A = rad(Adeg), T = T0 / Math.sqrt(1 - A * A / 8);
      return {
        prompt: 'Ein Pendel hat für kleine Ausschläge $T_0 = ' + n(T0) + '\\,\\text{s}$. Nach der Fourier-Näherung $\\omega^2 = \\alpha(1 - A_1^2/8)$: Wie groß ist die Periodendauer bei der Amplitude $A_1 = ' + Adeg + '°$?',
        unit: 's', unitText: 's', answer: T, tol: 0.01,
        hint: 'Amplitude in Radiant umrechnen. $T = T_0 / \\sqrt{1 - A_1^2/8}$, weil $\\omega$ mit der Wurzel sinkt.',
        explain: '$A_1 = ' + n(A, 4) + '\\,\\text{rad}$, $T = \\dfrac{' + n(T0) + '}{\\sqrt{1 - ' + n(A * A / 8, 4) + '}} = ' + n(T, 4) + '\\,\\text{s}$'
      };
    }
  });
  add({
    id: 'w5_n_taylor', topic: 'pendel', type: 'number',
    gen(R) {
      const d = R.pick([10, 30, 45, 60, 90]), p = rad(d); const ask = R.pick(['lin', 'cub']);
      const approx = ask === 'lin' ? p : p - p ** 3 / 6; const err = Math.abs(approx - Math.sin(p)) / Math.sin(p) * 100;
      return {
        prompt: 'Wie groß ist der relative Fehler in Prozent, wenn man $\\sin\\varphi$ bei $\\varphi = ' + d + '°$ durch ' + (ask === 'lin' ? '$\\varphi$' : '$\\varphi - \\varphi^3/6$') + ' ersetzt?',
        unit: '%', unitText: '%', answer: err, tol: 0.03,
        hint: 'Winkel in Radiant umrechnen, beide Werte berechnen, Differenz durch $\\sin\\varphi$ teilen.',
        explain: '$\\varphi = ' + n(p, 4) + '$, $\\sin\\varphi = ' + n(Math.sin(p), 4) + '$, Näherung $= ' + n(approx, 4) + '$, Fehler $' + n(err, 3) + '\\,\\%$.'
      };
    }
  });
  add({
    id: 'w5_n_coef', topic: 'fourier', type: 'number', weight: 1.1,
    gen(R) {
      const c0 = R.pick([-2, -1, 1, 3]), c1 = R.pick([1, 2, 4]), c2 = R.pick([0, 1, 3]), c3 = R.pick([1, 2]);
      const ask = R.pick(['a0', 'a1', 'a3']);
      const ans = ask === 'a0' ? c0 + c2 / 2 : ask === 'a1' ? c1 + 0.75 * c3 : c3 / 4;
      return {
        prompt: 'Residuum $R(\\tau) = ' + c0 + ' + ' + c1 + '\\cos\\tau + ' + c2 + '\\cos^2\\tau + ' + c3 + '\\cos^3\\tau$. Berechne den Fourierkoeffizienten <b>$' + ask[0] + '_' + ask[1] + '$</b>.',
        unit: '', unitText: '', answer: ans, tol: 0.001, absTol: 1e-9,
        hint: 'Erst umschreiben: $\\cos^2\\tau = \\tfrac12(1 + \\cos 2\\tau)$, $\\cos^3\\tau = \\tfrac14(3\\cos\\tau + \\cos 3\\tau)$. Dann Koeffizienten vergleichen.',
        explain: '$R = ' + n(c0 + c2 / 2) + ' + ' + n(c1 + 0.75 * c3) + '\\cos\\tau + ' + n(c2 / 2) + '\\cos 2\\tau + ' + n(c3 / 4) + '\\cos 3\\tau$, also $' + ask[0] + '_' + ask[1] + ' = ' + n(ans) + '$.'
      };
    }
  });

  /* =================== Multiple Choice =================== */
  add({
    id: 'w5_mc_concept', topic: 'fourier', type: 'mc',
    gen(R) {
      const q = R.pick([
        { p: 'Warum darf man bei autonomen Gleichungen im Fourier-Ansatz $B_1 = 0$ setzen?', c: 'Weil eine Zeitverschiebung $A_1\\cos\\tau + B_1\\sin\\tau$ in $A_1\\cos(\\tau - \\gamma)$ überführt', w: ['Weil der Sinus immer null ist', 'Weil die Lösung gerade sein muss', 'Weil $B_1$ immer kleiner als $A_1$ ist'] },
        { p: 'Was bedeutet die Forderung $a_0 = a_1 = b_1 = \\dots = 0$?', c: 'Das Residuum soll in den betrachteten Harmonischen verschwinden', w: ['Die Lösung ist konstant', 'Die Amplitude ist null', 'Die Frequenz ist unendlich'] },
        { p: 'Wie viele Gleichungen hat das System für $N$ Harmonische (mit $B_1 = 0$)?', c: '$2N + 1$ für $A_0, \\omega, A_1, \\dots, A_N, B_2, \\dots, B_N$', w: ['$N$', '$2N$ für alle $A_n$ und $B_n$', 'Unendlich viele'] }
      ]);
      return T.makeMc(R, { topic: 'fourier', prompt: q.p, correct: q.c, wrong: q.w, explain: 'Richtig: ' + q.c });
    }
  });

  /* =================== Graphen =================== */
  add({
    id: 'w5_g_TofA', topic: 'nl_effekte', type: 'graph',
    gen(R) {
      const curves = [
        { name: 'physikalisches Pendel', f: (a) => 1 / Math.sqrt(Math.max(0.05, 1 - a * a / 8)) },
        { name: 'linearer Schwinger', f: () => 1 },
        { name: 'progressive Feder (Duffing, $a > 0$)', f: (a) => 1 / Math.sqrt(1 + 0.75 * a * a) },
        { name: 'degressive Feder, sehr stark', f: (a) => 1 / Math.sqrt(Math.max(0.1, 1 - 0.35 * a * a)) }
      ];
      const set = R.shuffle(curves); const target = R.pick(set.slice(0, 3));
      const plots = set.map((s) => ({ series: [P.fn(s.f, 0, 1.6)], xr: [0, 1.6], yr: [0.4, 2], xlabel: 'A', ylabel: 'T/T₀' }));
      return { topic: 'nl_effekte', prompt: 'Periodendauer über der Amplitude: Welches Diagramm gehört zum <b>' + target.name + '</b>?', plots, correctIndex: set.indexOf(target), hint: 'Wird die Rückstellung bei großen Ausschlägen schwächer (wie $\\sin\\varphi < \\varphi$), wird es langsamer.', explain: 'Pendel: $T$ steigt mit $A$. Linear: konstant. Progressive Feder: $T$ sinkt. Starke degressive Feder: steigt noch steiler.' };
    }
  });

  /* =================== Formel-Schmiede =================== */
  const FORMULAS = [
    { id: 'pend', topic: 'pendel', name: 'Pendelgleichung', t: ['\\Theta_A\\ddot\\varphi', '+', '\\bar M\\sin\\varphi', '=', '0'], d: ['\\bar M\\varphi^2', '\\Theta_A\\dot\\varphi', '\\cos\\varphi'] },
    { id: 'T', topic: 'pendel', name: 'Linearisierte Periodendauer', t: ['T', '=', '2\\pi', '\\sqrt{\\Theta_A/\\bar M}'], d: ['\\sqrt{\\bar M/\\Theta_A}', '\\Theta_A', '\\pi'] },
    { id: 'taylor', topic: 'pendel', name: 'Taylorreihe des Sinus', t: ['\\sin\\varphi', '=', '\\varphi', '−', '\\frac{\\varphi^3}{6}', '+', '\\frac{\\varphi^5}{120}'], d: ['\\frac{\\varphi^2}{2}', '\\frac{\\varphi^3}{3}'] },
    { id: 'omega', topic: 'pendel_fourier', name: 'Frequenz aus der Fourier-Näherung', t: ['\\omega^2', '=', '\\alpha', '−', '\\tfrac34\\beta A_1^2'], d: ['\\tfrac12\\beta A_1^2', '\\beta A_1', '+'] },
    { id: 'an', topic: 'fourier', name: 'Fourierkoeffizient', t: ['a_n', '=', '\\frac1\\pi', '\\int_0^{2\\pi} R\\cos n\\tau\\,d\\tau'], d: ['\\frac{1}{2\\pi}', '\\int_0^{\\pi}', 'R\\sin n\\tau'] }
  ];
  FORMULAS.forEach((F) => add({
    id: 'w5_f_' + F.id, topic: F.topic, type: 'formula', weight: 0.8,
    gen(R) {
      const extra = R.sample(F.d, Math.min(F.d.length, R.int(2, 3)));
      const tex = F.t.join(' ').replace(/−/g, '-');
      return { prompt: 'Schmiede die Formel: <b>' + F.name + '</b>', target: F.t, pool: R.shuffle(F.t.concat(extra)), hint: 'Die Formel lautet: $' + tex + '$', explain: 'Richtig: $' + tex + '$' };
    }
  }));

  /* =================== Simulation =================== */
  add({
    id: 'w5_s_pendel', topic: 'nl_effekte', type: 'sim', weight: 1.2,
    gen(R) {
      const w0 = 2 * Math.PI; const target = R.pick([1.1, 1.2, 1.3]);
      const f = (x) => w0 * w0 * Math.sin(x);
      return {
        prompt: 'Ein Pendel mit $T_0 = 1\\,\\text{s}$ für kleine Ausschläge. Wähle die Startauslenkung so, dass die Periodendauer etwa <b>$' + n(target) + '\\,\\text{s}$</b> beträgt (±3 %).',
        hint: 'Die Periode wächst mit der Amplitude, etwa $T \\approx T_0/\\sqrt{1 - A^2/8}$ (A in rad). Bei großen Winkeln ist der Anstieg noch stärker.',
        sim: {
          model: 'force', scene: 'pendulum', fixed: { f }, window: 4, xmax: 3.2,
          params: [{ key: 'x0', label: 'Start φ₀ (rad)', unit: 'rad', min: 0.1, max: 3, step: 0.02, value: 0.3, dec: 2 }],
          goal: (p) => {
            const Tm = P.measurePeriod((t, y) => [y[1], -f(y[0])], [p.x0, 0], 8, 0.001);
            const ok = Math.abs(Tm - target) / target <= 0.03;
            return { ok, msg: 'Gemessen T = ' + fmt(Tm, 3) + ' s bei φ₀ = ' + fmt(p.x0 * 180 / Math.PI, 3) + '°' + (ok ? '.' : (Tm < target ? '. Noch zu schnell: weiter auslenken.' : '. Zu langsam: weniger auslenken.')) };
          }
        },
        explain: 'Für $T/T_0 = ' + n(target) + '$ braucht man etwa $' + ({ 1.1: '72', 1.2: '96', 1.3: '113' })[target] + '°$. Die Näherung $T_0/\\sqrt{1-A^2/8}$ unterschätzt den Anstieg bei großen Winkeln, die Simulation rechnet exakt mit $\\sin\\varphi$.'
      };
    }
  });

  /* =================== Golems =================== */
  add({
    id: 'w5_c_pendel', topic: 'pendel', type: 'chain',
    gen(R) {
      const m1 = R.pick([1, 2]), m2 = R.pick([0.5, 1]), l = R.pick([0.5, 1]);
      const Th = m2 * l * l / 12 + m2 * (l / 2) ** 2 + m1 * l * l, M = m1 * g * l + m2 * g * l / 2, w = Math.sqrt(M / Th);
      const Adeg = R.pick([30, 45]), A = rad(Adeg);
      return {
        intro: 'Pendel: Stab ($m_2 = ' + n(m2) + '\\,\\text{kg}$, Länge $l = ' + n(l) + '\\,\\text{m}$, drehbar am Ende) mit Punktmasse $m_1 = ' + m1 + '\\,\\text{kg}$ am anderen Ende.',
        steps: [
          { prompt: '$\\Theta_A$ in kgm²', answer: Th, hint: '$\\tfrac{1}{12}m_2 l^2 + m_2(l/2)^2 + m_1 l^2$', explain: '$\\Theta_A = ' + n(Th, 4) + '$' },
          { prompt: '$\\bar M$ in Nm', answer: M, hint: '$m_1 g l + m_2 g l/2$', explain: '$\\bar M = ' + n(M, 4) + '$' },
          { prompt: '$\\omega$ für kleine Ausschläge', answer: w, hint: '$\\omega = \\sqrt{\\bar M/\\Theta_A}$', explain: '$\\omega = ' + n(w, 4) + '$' },
          { prompt: '$T$ bei der Amplitude $' + Adeg + '°$ (Fourier-Näherung)', answer: 2 * Math.PI / (w * Math.sqrt(1 - A * A / 8)), tol: 0.01, hint: '$\\omega_A = \\omega\\sqrt{1 - A_1^2/8}$, $A_1$ in rad', explain: '$T = ' + n(2 * Math.PI / (w * Math.sqrt(1 - A * A / 8)), 4) + '\\,\\text{s}$' }
        ]
      };
    }
  });
  add({
    id: 'w5_c_coef', topic: 'pendel_fourier', type: 'chain',
    gen(R) {
      const al = R.pick([4, 9, 10, 16]), A1 = R.pick([0.3, 0.5, 0.8]); const be = al / 6;
      const w2 = al - 0.75 * be * A1 * A1;
      return {
        intro: 'Pendel mit kubischem Glied: $\\omega^2\\varphi\'\' + ' + al + '\\varphi - \\beta\\varphi^3 = 0$ mit $\\beta = \\alpha/6$, Ansatz $\\tilde\\varphi = A_1\\cos\\tau$, $A_1 = ' + n(A1) + '$.',
        steps: [
          { prompt: '$\\beta$', answer: be, hint: '$\\beta = \\alpha/6$', explain: '$\\beta = ' + n(be, 4) + '$' },
          { prompt: '$\\omega^2$ aus dem Koeffizientenvergleich vor $\\cos\\tau$', answer: w2, hint: '$\\omega^2 = \\alpha - \\tfrac34\\beta A_1^2$', explain: '$\\omega^2 = ' + n(w2, 4) + '$' },
          { prompt: 'die Periodendauer $T$', answer: 2 * Math.PI / Math.sqrt(w2), hint: '$T = 2\\pi/\\omega$', explain: '$T = ' + n(2 * Math.PI / Math.sqrt(w2), 4) + '$' }
        ]
      };
    }
  });

  C.registerGeneric(SQ.inhalt.find((w) => w.id === W));
})(window.SQ);
