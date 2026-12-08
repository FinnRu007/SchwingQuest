/*
 * Welt 6: Zyklensumpf (Vorlesung 6, Grenzzykel)
 */
(function (SQ) {
  const U = SQ.util, fmt = U.fmt, P = SQ.plots, C = SQ.content, T = SQ.tasks;
  const W = 6;
  const add = (tpl) => C.add(Object.assign({ world: W }, tpl));
  const n = (x, sig) => fmt(x, sig).replace(/,/g, '{,}').replace(/·10\^(-?\d+)/, '\\cdot 10^{$1}');

  SQ.enemies = SQ.enemies || {};
  SQ.enemies[W] = {
    normal: [
      { name: 'Grenzzykel-Frosch', icon: '🐸', look: { kind: 'slime', c: '#6ab06a' }, flavor: 'Hüpft immer auf derselben Bahn.' },
      { name: 'Sumpf-Schnecke', icon: '🐌', look: { kind: 'shroom', c: '#8a9a5a' }, flavor: 'Kriecht spiralförmig nach außen.' },
      { name: 'Rayleigh-Libelle', icon: '🪲', look: { kind: 'beetle', c: '#3aa0a0' }, flavor: 'Holt Energie aus kleinen Geschwindigkeiten.' },
      { name: 'Van-der-Pol-Kröte', icon: '🐸', look: { kind: 'goblin', c: '#5a8a3a' }, flavor: 'Amplitude genau 2.' },
      { name: 'Energie-Egel', icon: '🪱', look: { kind: 'worm', c: '#7a5a8a' }, flavor: 'Saugt Energie, bis die Bilanz stimmt.' },
      { name: 'Instabiler Irrlicht-Wächter', icon: '🛡️', look: { kind: 'knight', c: '#6aa08a' }, flavor: 'Bewacht den instabilen Zyklus dazwischen.' }
    ],
    elite: [{ name: 'Zyklus-Golem', icon: '🗿', look: { kind: 'golem', c: '#5a7a6a' }, flavor: 'Schwelle, Amplitude, Geschwindigkeit.' }],
    boss: { name: 'Die Rayleigh-Hydra', icon: '🐍', look: { kind: 'colossus', c: '#3a8a6a', label: '1−a²ẋ²' }, flavor: 'Wächst nach, bis die Energie im Gleichgewicht ist.' }
  };

  /* =================== Rechnen =================== */
  add({
    id: 'w6_n_rayleighA', topic: 'rayleigh', type: 'number', weight: 1.3,
    gen(R) {
      const a = R.pick([0.25, 0.5, 1, 2, 0.1]);
      return {
        prompt: 'Rayleigh DGL $\\ddot x - 2D(1 - a^2\\dot x^2)\\dot x + x = 0$ mit $a = ' + n(a) + '$. Wie groß ist die <b>Amplitude des Grenzzykels</b> (Fourier-Näherung)?',
        unit: '', unitText: '', answer: 2 / (Math.sqrt(3) * a),
        hint: 'Ansatz $x = A\\cos\\tau$, Koeffizient vor $\\sin\\tau$ null setzen: $2DA\\omega - \\tfrac32 D a^2 A^3\\omega^3 = 0$ mit $\\omega = 1$.',
        explain: '$A^2 = \\dfrac{4}{3a^2}$, also $A = \\dfrac{2}{\\sqrt3\\,a} = ' + n(2 / (Math.sqrt(3) * a), 4) + '$'
      };
    }
  });
  add({
    id: 'w6_n_threshold', topic: 'rayleigh', type: 'number',
    gen(R) {
      const a = R.pick([0.2, 0.25, 0.5, 2, 4]);
      return {
        prompt: 'Rayleigh DGL mit $a = ' + n(a) + '$. Bis zu welcher Geschwindigkeit $|\\dot x|$ wird dem System <b>Energie zugeführt</b>?',
        unit: '', unitText: '', answer: 1 / a,
        hint: 'Energieeintrag, solange $1 - a^2\\dot x^2 > 0$ ist.',
        explain: '$1 - a^2\\dot x^2 > 0 \\iff |\\dot x| < 1/a = ' + n(1 / a) + '$'
      };
    }
  });
  add({
    id: 'w6_n_vdp', topic: 'grenzzykel', type: 'number',
    gen(R) {
      const k = R.pick([0.5, 1, 2, 3]);
      return {
        prompt: 'Modifizierte van der Pol Gleichung $\\ddot x - \\delta\\left(1 - \\dfrac{x^2}{' + n(k * k) + '}\\right)\\dot x + x = 0$. Welche <b>Amplitude</b> hat der Grenzzykel in erster Näherung?',
        unit: '', unitText: '', answer: 2 * k,
        hint: 'Für $\\ddot x - \\delta(1 - x^2)\\dot x + x = 0$ ist $A_1 = 2$. Setze $x = k\\,y$ und vergleiche.',
        explain: 'Mit $x = k y$ wird daraus die normale van der Pol Gleichung in $y$ mit $A_y = 2$, also $A_x = 2k = ' + n(2 * k) + '$.'
      };
    }
  });
  add({
    id: 'w6_n_emsLambda', topic: 'stab_ems', type: 'number',
    gen(R) {
      const D = R.pick([-0.3, -0.1, 0.1, 0.2, 0.5]);
      return {
        prompt: 'Linearer Schwinger $\\ddot x + 2D\\dot x + x = 0$ mit $D = ' + n(D) + '$. Wie groß ist der <b>Realteil</b> der Eigenwerte?',
        unit: '', unitText: '', answer: -D, tol: 0.001,
        hint: '$\\lambda = -D \\pm \\sqrt{D^2 - 1}$, für $|D| < 1$ komplex.',
        explain: '$\\mathrm{Re}\\,\\lambda = -D = ' + n(-D) + '$: ' + (D > 0 ? 'stabil, das System gibt Energie ab.' : 'instabil, das System nimmt Energie auf.')
      };
    }
  });
  add({
    id: 'w6_n_cycles', topic: 'gz_stab', type: 'number', weight: 0.8,
    gen(R) {
      // Bedingung 1 - aA²/4 + bA⁴/8 - 5cA⁶/64 = 0, mit u = A²: Nullstellen gezielt gewählt
      const roots = R.pick([[0.4, 4, 9], [1, 4, 8], [0.5, 2, 6]]); // u-Werte
      const [u1, u2, u3] = roots;
      const c = 64 / (5 * u1 * u2 * u3); // konstantes Glied muss 1 sein
      const b8 = (5 * c / 64) * (u1 + u2 + u3), a4 = (5 * c / 64) * (u1 * u2 + u1 * u3 + u2 * u3);
      const a = a4 * 4, b = b8 * 8;
      const which = R.pick([0, 1, 2]);
      return {
        prompt: 'Grenzzykel von $\\ddot x - \\varepsilon(1 - ' + n(a, 3) + 'x^2 + ' + n(b, 3) + 'x^4 - ' + n(c, 3) + 'x^6)\\dot x + x = 0$. Die Amplitudenbedingung $1 - \\frac{aA^2}{4} + \\frac{bA^4}{8} - \\frac{5cA^6}{64} = 0$ hat drei positive Lösungen. Gib die ' + ['kleinste', 'mittlere', 'größte'][which] + ' Amplitude $A$ an.',
        unit: '', unitText: '', answer: Math.sqrt(roots[which]), tol: 0.02,
        hint: 'Substituiere $u = A^2$: kubische Gleichung in $u$. Probiere einfache Werte oder löse numerisch, dann $A = \\sqrt u$.',
        explain: 'Die Nullstellen in $u = A^2$ sind $' + roots.join(',\\ ') + '$, also $A = ' + roots.map((u) => n(Math.sqrt(u), 3)).join(',\\ ') + '$. Stabil und instabil wechseln sich ab: der innerste (bei $A = 0$ instabil) ist stabil, dann instabil, dann stabil.'
      };
    }
  });

  /* =================== Multiple Choice =================== */
  add({
    id: 'w6_mc_energy', topic: 'rayleigh', type: 'mc', weight: 1.2,
    gen(R) {
      const a = R.pick([0.5, 1, 2]), v = R.pick([0.2, 0.4, 0.8, 1.5, 3]);
      const inflow = Math.abs(v) < 1 / a;
      const right = inflow ? 'Energie wird zugeführt (negative Dämpfung)' : 'Energie wird abgegeben (Dämpfung)';
      return T.makeMc(R, {
        topic: 'rayleigh', prompt: 'Rayleigh Schwinger mit $a = ' + n(a) + '$. Die Masse bewegt sich gerade mit $|\\dot x| = ' + n(v) + '$. Was passiert mit der Energie?',
        correct: right, wrong: [inflow ? 'Energie wird abgegeben (Dämpfung)' : 'Energie wird zugeführt (negative Dämpfung)', 'Die Energie bleibt exakt konstant', 'Das hängt nur von $x$ ab'],
        explain: 'Grenze $1/a = ' + n(1 / a) + '$. ' + (inflow ? '$|\\dot x|$ ist kleiner: Faktor $1 - a^2\\dot x^2 > 0$, Energieeintrag.' : '$|\\dot x|$ ist größer: Faktor negativ, Energieabgabe.')
      });
    }
  });
  add({
    id: 'w6_mc_class', topic: 'stab_ems', type: 'mc',
    gen(R) {
      const q = R.pick([
        { s: 'Ungedämpfter Schwinger $\\ddot x + x = 0$', c: 'Konservativ' }, { s: 'Gedämpfter Schwinger $\\ddot x + 0{,}2\\dot x + x = 0$', c: 'Passiv (dissipativ)' },
        { s: 'Rayleigh Schwinger', c: 'Aktiv (selbsterregt)' }, { s: 'Van der Pol Schwinger', c: 'Aktiv (selbsterregt)' }, { s: 'Freies Pendel ohne Reibung', c: 'Konservativ' }
      ]);
      return T.makeMc(R, { topic: 'stab_ems', prompt: 'Zu welcher Energieklasse gehört: ' + q.s + '?', correct: q.c, wrong: ['Konservativ', 'Passiv (dissipativ)', 'Aktiv (selbsterregt)', 'Parametererregt'].filter((x) => x !== q.c), explain: 'Konservativ: kein Energieaustausch. Passiv: verliert Energie. Aktiv: entnimmt Energie und steuert den Fluss selbst. Richtig: ' + q.c + '.' });
    }
  });
  add({
    id: 'w6_mc_alt', topic: 'gz_stab', type: 'mc',
    gen(R) {
      const firstStable = R.chance(0.5);
      const amps = ['0', '0{,}62', '2{,}00', '2{,}90'];
      const idx = R.int(1, 3);
      const st0 = firstStable ? 'stabil' : 'instabil';
      const isStable = firstStable ? idx % 2 === 0 : idx % 2 === 1;
      return T.makeMc(R, {
        topic: 'gz_stab', prompt: 'Ein System hat periodische Lösungen mit den Amplituden $' + amps.join(',\\ ') + '$. Die Ruhelage $A = 0$ ist ' + st0 + '. Wie ist der Grenzzykel mit $A = ' + amps[idx] + '$?',
        correct: isStable ? 'Stabil' : 'Instabil', wrong: [isStable ? 'Instabil' : 'Stabil', 'Grenzstabil', 'Kann man nicht sagen'],
        explain: 'Stabile und instabile Grenzzykel wechseln sich ab, beginnend mit der Ruhelage (' + st0 + ').'
      });
    }
  });

  /* =================== Graphen =================== */
  function orb(f, y0, tEnd) { const r = P.integrate(f, y0, 0, tEnd, 0.02, 30); return { x: r.y.map((s) => s[0]), y: r.y.map((s) => s[1]), width: 1.5 }; }
  const PORT = [
    { name: 'einen stabilen Grenzzykel', mk: () => [orb((t, y) => [y[1], 0.6 * (1 - y[1] * y[1]) * y[1] - y[0]], [0.1, 0], 40), orb((t, y) => [y[1], 0.6 * (1 - y[1] * y[1]) * y[1] - y[0]], [3.5, 0], 40)] },
    { name: 'einen stabilen Strudel', mk: () => [orb((t, y) => [y[1], -0.3 * y[1] - y[0]], [3, 0], 30)] },
    { name: 'ein Zentrum (konservativ)', mk: () => [1, 2, 3].map((r) => orb((t, y) => [y[1], -y[0]], [r, 0], 6.4)) },
    { name: 'einen instabilen Strudel ohne Begrenzung', mk: () => [orb((t, y) => [y[1], 0.15 * y[1] - y[0]], [0.3, 0], 22)] }
  ];
  add({
    id: 'w6_g_cycle', topic: 'grenzzykel', type: 'graph', weight: 1.3,
    gen(R) {
      const set = R.shuffle(PORT); const target = R.pick(set);
      const plots = set.map((s) => ({ series: s.mk().map((q) => Object.assign(q, { color: '#f2c14e' })), xr: [-4, 4], yr: [-4, 4], xlabel: 'x', ylabel: 'ẋ' }));
      return { topic: 'grenzzykel', prompt: 'Welches Phasenportrait zeigt <b>' + target.name + '</b>?', plots, correctIndex: set.indexOf(target), hint: 'Beim Grenzzykel laufen Bahnen von innen und von außen auf dieselbe geschlossene Kurve.', explain: 'Grenzzykel: Bahnen von innen und außen nähern sich einer isolierten geschlossenen Kurve. Zentrum: Kurvenschar ohne Anziehung. Strudel: Spirale in den Punkt hinein oder heraus.' };
    }
  });

  /* =================== Formel-Schmiede =================== */
  const FORMULAS = [
    { id: 'ray', topic: 'rayleigh', name: 'Rayleigh DGL', t: ['\\ddot x', '−', '2D(1 - a^2\\dot x^2)\\dot x', '+', 'x', '=', '0'], d: ['2D(1 - a^2 x^2)\\dot x', 'a^2\\dot x', '\\dot x^3'] },
    { id: 'A', topic: 'grenzzykel', name: 'Amplitude des Rayleigh Grenzzykels', t: ['A', '=', '\\frac{2}{\\sqrt3\\,a}'], d: ['\\frac{\\sqrt3\\,a}{2}', '\\frac{1}{a}', '2'] },
    { id: 'vdp', topic: 'grenzzykel', name: 'Van der Pol Gleichung', t: ['\\ddot x', '−', '\\delta(1 - x^2)\\dot x', '+', 'x', '=', '0'], d: ['\\delta(1 - \\dot x^2)\\dot x', '\\delta x^2', '\\dot x'] },
    { id: 'ems', topic: 'stab_ems', name: 'Eigenwerte des normierten EMS', t: ['\\lambda_{1,2}', '=', '-D', '\\pm', '\\sqrt{D^2 - 1}'], d: ['+D', '\\sqrt{1 - D}', '2D'] }
  ];
  FORMULAS.forEach((F) => add({
    id: 'w6_f_' + F.id, topic: F.topic, type: 'formula', weight: 0.8,
    gen(R) {
      const extra = R.sample(F.d, Math.min(F.d.length, R.int(2, 3)));
      const tex = F.t.join(' ').replace(/−/g, '-');
      return { prompt: 'Schmiede die Formel: <b>' + F.name + '</b>', target: F.t, pool: R.shuffle(F.t.concat(extra)), hint: 'Die Formel lautet: $' + tex + '$', explain: 'Richtig: $' + tex + '$' };
    }
  }));

  /* =================== Simulation =================== */
  add({
    id: 'w6_s_rayleigh', topic: 'grenzzykel', type: 'sim', weight: 1.3,
    gen(R) {
      const At = R.pick([1.5, 2, 2.5, 3]); const aT = 2 / (Math.sqrt(3) * At);
      const D = 0.3;
      return {
        prompt: 'Rayleigh Schwinger $\\ddot x - 2\\cdot' + n(D) + '(1 - a^2\\dot x^2)\\dot x + x = 0$. Stelle $a$ so ein, dass sich der <b>Grenzzykel mit Amplitude $A = ' + n(At) + '$</b> einstellt (gestrichelter Kreis). Egal wo die Bahn startet, sie landet auf dem Zyklus.',
        hint: 'Fourier-Näherung: $A = \\dfrac{2}{\\sqrt3\\,a}$, also $a = \\dfrac{2}{\\sqrt3\\,A}$.',
        sim: {
          model: 'rayleigh', scene: 'potential', F: (x) => x * x / 2, xr: [-4, 4], Fr: [0, 8], plot: 'phase',
          fixed: { D }, x0: 0.2, window: 40, speed: 4, vr: [-4.5, 4.5],
          phaseGuide: [P.fn((t) => At * Math.sin(t), 0, 2 * Math.PI, 120)].map((q) => ({ x: q.x.map((t) => At * Math.cos(t)), y: q.y, color: 'rgba(255,255,255,0.45)', dash: [5, 5], width: 1.5 })),
          params: [{ key: 'a', label: 'a', unit: '', min: 0.1, max: 1.5, step: 0.01, value: R.pick([0.15, 1.2]), dec: 2 }],
          goal: (p) => { const A = 2 / (Math.sqrt(3) * p.a); const ok = Math.abs(A - At) / At <= 0.05; return { ok, msg: 'Zu a = ' + fmt(p.a, 3) + ' gehört A = ' + fmt(A, 3) + (ok ? '. Passt!' : A > At ? ', zu groß: a erhöhen.' : ', zu klein: a verringern.') }; }
        },
        explain: '$a = \\dfrac{2}{\\sqrt3\\cdot ' + n(At) + '} = ' + n(aT, 3) + '$. Innerhalb von $|\\dot x| < 1/a$ wird Energie zugeführt, außerhalb abgegeben, deshalb wird die Bahn auf den Zyklus gezogen.'
      };
    }
  });

  /* =================== Golems =================== */
  add({
    id: 'w6_c_rayleigh', topic: 'rayleigh', type: 'chain',
    gen(R) {
      const a = R.pick([0.25, 0.5, 1]); const A = 2 / (Math.sqrt(3) * a);
      return {
        intro: 'Rayleigh Schwinger $\\ddot x - 2D(1 - a^2\\dot x^2)\\dot x + x = 0$ mit $a = ' + n(a) + '$. Fourier-Ansatz $x = A\\cos\\tau$.',
        steps: [
          { prompt: 'die Geschwindigkeitsschwelle $1/a$ für den Energieeintrag', answer: 1 / a, hint: '$1 - a^2\\dot x^2 = 0$', explain: '$1/a = ' + n(1 / a) + '$' },
          { prompt: 'die Frequenz $\\omega$ des Grenzzykels', answer: 1, hint: 'Koeffizient vor $\\cos\\tau$: $-A\\omega^2 + A = 0$', explain: '$\\omega = 1$' },
          { prompt: 'die Amplitude $A$', answer: A, hint: '$A = 2/(\\sqrt3\\,a)$', explain: '$A = ' + n(A, 4) + '$' },
          { prompt: 'die maximale Geschwindigkeit auf dem Zyklus', answer: A, hint: '$\\dot x_{max} = A\\omega$', explain: '$A\\omega = ' + n(A, 4) + '$, größer als $1/a$: oben auf dem Zyklus wird Energie abgegeben, nahe $\\dot x = 0$ zugeführt.' }
        ]
      };
    }
  });

  C.registerGeneric(SQ.inhalt.find((w) => w.id === W));
})(window.SQ);
