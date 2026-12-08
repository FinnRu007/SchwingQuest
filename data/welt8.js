/*
 * Welt 8: Mathieu-Zitadelle (Vorlesung 8, Lineare Schwingungen mit periodischen Koeffizienten)
 */
(function (SQ) {
  const U = SQ.util, fmt = U.fmt, P = SQ.plots, C = SQ.content, T = SQ.tasks;
  const W = 8, g = 9.81;
  const add = (tpl) => C.add(Object.assign({ world: W }, tpl));
  const n = (x, sig) => fmt(x, sig).replace(/,/g, '{,}').replace(/·10\^(-?\d+)/, '\\cdot 10^{$1}');

  SQ.enemies = SQ.enemies || {};
  SQ.enemies[W] = {
    normal: [
      { name: 'Schaukel-Gespenst', icon: '👻', look: { kind: 'slime', c: '#c8c0f0' }, flavor: 'Schaukelt sich durch Aufstehen auf.' },
      { name: 'Zungen-Fledermaus', icon: '🦇', look: { kind: 'spider', c: '#5a4a8a' }, flavor: 'Wohnt in der instabilen Zunge bei λ = 1/4.' },
      { name: 'Hill-Ritter', icon: '🛡️', look: { kind: 'knight', c: '#9a8ad0' }, flavor: 'Jede periodische Steifigkeit ist ihm recht.' },
      { name: 'Floquet-Kobold', icon: '👺', look: { kind: 'goblin', c: '#7a6ac0' }, flavor: 'Rechnet eine Periode und schaut auf die Spur.' },
      { name: 'Kapitza-Käfer', icon: '🪲', look: { kind: 'beetle', c: '#6a5aa0' }, flavor: 'Steht kopfüber stabil, solange er gerüttelt wird.' },
      { name: 'Dämpfungs-Wurm', icon: '🪱', look: { kind: 'worm', c: '#b0a0e8' }, flavor: 'Wurde wegtransformiert.' }
    ],
    elite: [{ name: 'Parameter-Golem', icon: '🗿', look: { kind: 'golem', c: '#6a5a9a' }, flavor: 'λ, γ, Grenzen, Urteil.' }],
    boss: { name: 'Der Parameter-Phantom', icon: '👻', look: { kind: 'colossus', c: '#8a7ad0', label: 'γ cos t' }, flavor: 'Seine Steifigkeit schwankt mit der Zeit.' }
  };

  const bounds = (ga) => ({ l1: -ga * ga / 2, l2: 0.25 - Math.abs(ga) / 2, l3: 0.25 + Math.abs(ga) / 2, l4: 1 - ga * ga / 12, l5: 1 + 5 * ga * ga / 12 });
  const isStableApprox = (la, ga) => { const b = bounds(ga); if (la < b.l1) return false; if (la > b.l2 && la < b.l3) return false; if (la > b.l4 && la < b.l5) return false; return true; };
  const floq = (la, ga) => Math.abs(P.floquetTrace((t, y) => [y[1], -(la + ga * Math.cos(t)) * y[0]], 2 * Math.PI)) < 2;

  /* =================== Rechnen =================== */
  add({
    id: 'w8_n_bounds', topic: 'stabkarte', type: 'number', weight: 1.2,
    gen(R) {
      const ga = R.pick([0.1, 0.2, 0.3, 0.4, 0.6]); const which = R.pick(['l1', 'l2', 'l3', 'l4', 'l5']);
      const b = bounds(ga);
      const names = { l1: '$\\lambda_1 = -\\tfrac12\\gamma^2$ (untere Grenze)', l2: 'linke Grenze der ersten Zunge $\\lambda_2 = \\tfrac14 - \\tfrac\\gamma2$', l3: 'rechte Grenze der ersten Zunge $\\lambda_3 = \\tfrac14 + \\tfrac\\gamma2$', l4: 'linke Grenze der zweiten Zunge $\\lambda_4 = 1 - \\tfrac{\\gamma^2}{12}$', l5: 'rechte Grenze der zweiten Zunge $\\lambda_5 = 1 + \\tfrac{5\\gamma^2}{12}$' };
      return {
        prompt: 'Mathieu DGL $\\ddot x + (\\lambda + \\gamma\\cos t)x = 0$ mit $\\gamma = ' + n(ga) + '$. Berechne die ' + names[which] + '.',
        unit: '', unitText: '', answer: b[which], tol: 0.01, absTol: 1e-6,
        hint: 'Näherungen: $\\lambda_1 = -\\tfrac12\\gamma^2$, $\\lambda_{2,3} = \\tfrac14 \\mp \\tfrac\\gamma2$, $\\lambda_4 = 1 - \\tfrac{\\gamma^2}{12}$, $\\lambda_5 = 1 + \\tfrac{5\\gamma^2}{12}$.',
        explain: 'Mit $\\gamma = ' + n(ga) + '$: $\\lambda_1 = ' + n(b.l1, 3) + '$, erste Zunge $[' + n(b.l2, 3) + ',\\ ' + n(b.l3, 3) + ']$, zweite Zunge $[' + n(b.l4, 3) + ',\\ ' + n(b.l5, 3) + ']$.'
      };
    }
  });
  add({
    id: 'w8_n_pendel', topic: 'beispiele8', type: 'number',
    gen(R) {
      const l = R.pick([0.25, 0.5, 1]), Om = R.pick([2, 4, 6, 10]), a0 = R.pick([0.02, 0.05, 0.1]), al = R.pick([30, 60, 90]);
      const la = g / (l * Om * Om), ga = -a0 * Math.sin(al * Math.PI / 180) / l;
      const askLa = R.chance(0.5);
      return {
        prompt: 'Zwangserregtes Pendel ($l = ' + n(l) + '\\,\\text{m}$, Aufhängung schwingt mit $a_0 = ' + n(a0) + '\\,\\text{m}$, $\\Omega = ' + Om + '\\,\\text{rad/s}$ unter $\\alpha = ' + al + '°$). Mit $\\tau = \\Omega t$ entsteht $\\varphi\'\' + (\\lambda + \\gamma\\cos\\tau)\\varphi = \\dots$ Berechne ' + (askLa ? '$\\lambda$' : '$\\gamma$') + '.',
        unit: '', unitText: '', answer: askLa ? la : ga, tol: 0.01,
        hint: 'Gleichung durch $\\Omega^2$ teilen: $\\lambda = \\dfrac{g}{l\\Omega^2}$, $\\gamma = -\\dfrac{a_0\\sin\\alpha}{l}$.',
        explain: '$\\lambda = \\dfrac{9{,}81}{' + n(l) + '\\cdot ' + Om * Om + '} = ' + n(la, 4) + '$, $\\gamma = -\\dfrac{' + n(a0) + '\\sin ' + al + '°}{' + n(l) + '} = ' + n(ga, 4) + '$'
      };
    }
  });
  add({
    id: 'w8_n_elim', topic: 'elimination', type: 'number',
    gen(R) {
      const d = R.pick([0.1, 0.2, 0.5, 1]), w2 = R.pick([1, 2, 4, 9]), e = R.pick([0.2, 0.5, 1]);
      return {
        prompt: 'Gegeben $\\ddot x + ' + n(2 * d) + '\\dot x + (' + w2 + ' + ' + n(e) + '\\cos t)\\,x = 0$. Nach der Transformation $x = y\\,e^{-\\frac12\\int p_1}$ hat die Gleichung die Form $\\ddot y + (\\lambda + \\gamma\\cos t)y = 0$. Wie groß ist $\\lambda$?',
        unit: '', unitText: '', answer: w2 - d * d, tol: 0.001,
        hint: '$p_1 = ' + n(2 * d) + '$ konstant, also $\\dot p_1 = 0$. Neuer Koeffizient: $p_2 - \\tfrac12\\dot p_1 - \\tfrac14 p_1^2$.',
        explain: '$\\lambda = ' + w2 + ' - \\tfrac14\\cdot ' + n(2 * d) + '^2 = ' + n(w2 - d * d, 4) + '$, $\\gamma = ' + n(e) + '$ bleibt.'
      };
    }
  });

  /* =================== Multiple Choice =================== */
  add({
    id: 'w8_mc_point', topic: 'stabkarte', type: 'mc', weight: 1.4,
    gen(R) {
      let la, ga, st, guard = 0;
      do { ga = R.pick([0.1, 0.2, 0.3, 0.4, 0.6, 0.8]); la = R.pick([-0.4, -0.2, -0.05, 0.1, 0.25, 0.4, 0.6, 0.8, 1, 1.2]); st = floq(la, ga); } while (isStableApprox(la, ga) !== st && guard++ < 30);
      const right = st ? 'Stabil' : 'Instabil';
      const b = bounds(ga);
      return T.makeMc(R, {
        topic: 'stabkarte', prompt: 'Mathieu DGL $\\ddot x + (\\lambda + \\gamma\\cos t)x = 0$ mit $\\lambda = ' + n(la) + '$, $\\gamma = ' + n(ga) + '$. Ist die Lösung stabil?',
        correct: right, wrong: [st ? 'Instabil' : 'Stabil', 'Grenzstabil, rein imaginär', 'Kann man ohne Simulation nie sagen'],
        explain: 'Grenzen für $\\gamma = ' + n(ga) + '$: $\\lambda_1 = ' + n(b.l1, 3) + '$, erste Zunge $[' + n(b.l2, 3) + ',\\ ' + n(b.l3, 3) + ']$, zweite Zunge $[' + n(b.l4, 3) + ',\\ ' + n(b.l5, 3) + ']$. $\\lambda = ' + n(la) + '$ liegt ' + (st ? 'außerhalb' : 'innerhalb') + ' eines instabilen Gebiets.'
      });
    }
  });
  add({
    id: 'w8_mc_type', topic: 'hill_mathieu', type: 'mc',
    gen(R) {
      const items = [
        { e: '$\\ddot x + (2 + 0{,}5\\cos t)x = 0$', c: 'Mathieusche DGL' },
        { e: '$\\ddot x + (2 + \\mathrm{sign}(\\sin t))x = 0$', c: 'Hillsche DGL (periodisch, aber nicht harmonisch)' },
        { e: '$\\ddot x + 2x = 0{,}5\\cos t$', c: 'Erzwungene Schwingung (periodische rechte Seite)' },
        { e: '$\\ddot x + (2 + 0{,}5x)x = 0$', c: 'Nichtlineare DGL' }
      ];
      const it = R.pick(items);
      return T.makeMc(R, { topic: 'hill_mathieu', prompt: 'Was ist ' + it.e + '?', correct: it.c, wrong: items.map((x) => x.c).filter((x) => x !== it.c), explain: 'Mathieu: Steifigkeit $\\lambda + \\gamma\\cos t$. Hill: beliebig periodische Steifigkeit. Periodische rechte Seite: Zwangserregung, keine Parametererregung. $x$ im Koeffizienten: nichtlinear.' });
    }
  });

  /* =================== Graphen =================== */
  add({
    id: 'w8_g_signal', topic: 'stabkarte', type: 'graph',
    gen(R) {
      const sim = (la, ga) => { const r = P.integrate((t, y) => [y[1], -(la + ga * Math.cos(t)) * y[0]], [0.3, 0], 0, 60, 0.05, 50); return { x: r.t, y: r.y.map((s) => s[0]) }; };
      const opts = [
        { name: 'parametrische Resonanz ($\\lambda = 0{,}25$, $\\gamma = 0{,}3$)', s: sim(0.25, 0.3) },
        { name: 'stabile Schwingung ($\\lambda = 0{,}6$, $\\gamma = 0{,}3$)', s: sim(0.6, 0.3) },
        { name: 'instabil wegen $\\lambda < \\lambda_1$ ($\\lambda = -0{,}3$, $\\gamma = 0{,}3$)', s: sim(-0.3, 0.3) },
        { name: 'umgedrehtes Pendel stabilisiert ($\\lambda = -0{,}12$, $\\gamma = 0{,}6$)', s: sim(-0.12, 0.6) }
      ];
      const set = R.shuffle(opts); const target = R.pick(set);
      return { topic: 'stabkarte', prompt: 'Welcher Verlauf gehört zu: <b>' + target.name + '</b>?', plots: set.map((o) => ({ series: [o.s], xr: [0, 60], yr: [-3, 3], xlabel: 't', ylabel: 'x' })), correctIndex: set.indexOf(target), hint: 'Parametrische Resonanz wächst als Schwingung immer weiter. Bei $\\lambda < \\lambda_1$ läuft die Lösung ohne Schwingen weg. Stabile Fälle bleiben beschränkt.', explain: 'Resonanz bei $\\lambda \\approx 1/4$: aufschaukelnde Schwingung. $\\lambda < \\lambda_1$: monotones Weglaufen. $\\lambda = -0{,}12$, $\\gamma = 0{,}6$: schmaler stabiler Bereich trotz negativer Steifigkeit. $\\lambda = 0{,}6$, $\\gamma = 0{,}3$: zwischen den Zungen, stabil.' };
    }
  });

  /* =================== Formel-Schmiede =================== */
  const FORMULAS = [
    { id: 'mathieu', topic: 'hill_mathieu', name: 'Mathieusche DGL', t: ['\\ddot x', '+', '(\\lambda + \\gamma\\cos t)', 'x', '=', '0'], d: ['(\\lambda + \\gamma\\cos x)', '\\dot x', '\\gamma\\cos t'] },
    { id: 'elim', topic: 'elimination', name: 'Ergebnis der Eliminierung', t: ['\\ddot y', '+', '(p_2 - \\tfrac12\\dot p_1 - \\tfrac14 p_1^2)', 'y', '=', '0'], d: ['(p_2 + \\tfrac12\\dot p_1)', 'p_1\\dot y', '\\tfrac12 p_1^2'] },
    { id: 'trafo', topic: 'elimination', name: 'Transformation', t: ['x(t)', '=', 'y(t)', '\\exp\\left(-\\tfrac12\\int_0^t p_1\\,d\\tau\\right)'], d: ['\\exp\\left(\\int p_2\\right)', '\\dot y(t)', '\\exp\\left(-\\int_0^t p_1\\right)'] },
    { id: 'tongue', topic: 'stabkarte', name: 'Erste Zunge (Näherung)', t: ['\\lambda_{2,3}', '=', '\\tfrac14', '\\mp', '\\tfrac{\\gamma}{2}'], d: ['1', '\\tfrac{\\gamma^2}{2}', '\\tfrac12'] }
  ];
  FORMULAS.forEach((F) => add({
    id: 'w8_f_' + F.id, topic: F.topic, type: 'formula', weight: 0.8,
    gen(R) {
      const extra = R.sample(F.d, Math.min(F.d.length, R.int(2, 3)));
      const tex = F.t.join(' ');
      return { prompt: 'Schmiede die Formel: <b>' + F.name + '</b>', target: F.t, pool: R.shuffle(F.t.concat(extra)), hint: 'Die Formel lautet: $' + tex + '$', explain: 'Richtig: $' + tex + '$' };
    }
  }));

  /* =================== Simulation =================== */
  add({
    id: 'w8_s_swing', topic: 'stabkarte', type: 'sim', weight: 1.3,
    gen(R) {
      const mode = R.pick(['resonance', 'kapitza']);
      const ga = mode === 'resonance' ? R.pick([0.2, 0.3, 0.4]) : 0.6;
      return {
        prompt: mode === 'resonance'
          ? 'Eine Schaukel mit periodisch veränderter Steifigkeit: $\\ddot x + (\\lambda + ' + n(ga) + '\\cos t)x = 0$. Finde ein $\\lambda > 0$, bei dem sie sich <b>aufschaukelt</b> (parametrische Resonanz).'
          : 'Umgedrehtes Pendel mit rüttelnder Aufhängung: $\\ddot x + (\\lambda + 0{,}6\\cos t)x = 0$ mit $\\lambda < 0$ (ohne Rütteln würde es umfallen). Finde ein <b>negatives</b> $\\lambda$, bei dem es trotzdem <b>stabil</b> bleibt.',
        hint: mode === 'resonance' ? 'Die erste instabile Zunge liegt um $\\lambda = 1/4$, zwischen $\\tfrac14 - \\tfrac\\gamma2$ und $\\tfrac14 + \\tfrac\\gamma2$.' : 'Stabil zwischen $\\lambda_1 = -\\tfrac12\\gamma^2$ und der ersten Zunge. Probiere Werte knapp unter null.',
        sim: {
          model: 'mathieu', plot: 'phase', scene: 'pendulum', fixed: { ga }, x0: 0.15, v0: 0, window: 40, speed: 3, xr: [-3, 3], vr: [-3, 3],
          params: [{ key: 'la', label: 'λ', unit: '', min: mode === 'resonance' ? 0 : -0.4, max: mode === 'resonance' ? 1.5 : 0, step: 0.01, value: mode === 'resonance' ? 0.8 : -0.35, dec: 2 }],
          goal: (p) => {
            const st = floq(p.la, ga);
            if (mode === 'resonance') {
              if (p.la <= 0) return { ok: false, msg: 'λ muss positiv sein.' };
              return st ? { ok: false, msg: 'Bei λ = ' + fmt(p.la, 3) + ' bleibt die Schwingung beschränkt (stabil).' } : { ok: true, msg: 'λ = ' + fmt(p.la, 3) + ': die Schaukel schaukelt sich auf!' };
            }
            if (p.la >= 0) return { ok: false, msg: 'λ muss negativ sein.' };
            return st ? { ok: true, msg: 'λ = ' + fmt(p.la, 3) + ': trotz negativer Steifigkeit stabil!' } : { ok: false, msg: 'Bei λ = ' + fmt(p.la, 3) + ' fällt es um (instabil).' };
          }
        },
        explain: mode === 'resonance' ? 'Die erste Zunge liegt etwa zwischen $' + n(0.25 - ga / 2, 3) + '$ und $' + n(0.25 + ga / 2, 3) + '$: Die Steifigkeit schwankt dann genau doppelt so schnell wie die Eigenschwingung, wie beim Schaukeln durch Aufstehen und Hinsetzen.' : 'Für $\\gamma = 0{,}6$ ist die Lösung laut Floquet-Rechnung etwa für $-0{,}15 \\le \\lambda \\le -0{,}09$ stabil, obwohl die mittlere Steifigkeit negativ ist: Das Rütteln stabilisiert das umgedrehte Pendel.'
      };
    }
  });

  /* =================== Golems =================== */
  add({
    id: 'w8_c_pendel', topic: 'beispiele8', type: 'chain',
    gen(R) {
      const l = R.pick([0.5, 1]), Om = R.pick([4, 6]), a0 = R.pick([0.05, 0.1]), al = 90;
      const la = g / (l * Om * Om), ga = a0 / l;
      const b = bounds(ga);
      return {
        intro: 'Zwangserregtes Pendel: $l = ' + n(l) + '\\,\\text{m}$, $\\Omega = ' + Om + '\\,\\text{rad/s}$, $a_0 = ' + n(a0) + '\\,\\text{m}$, senkrechte Anregung ($\\alpha = 90°$). Mit $\\tau = \\Omega t$: $\\varphi\'\' + (\\lambda + \\gamma\\cos\\tau)\\varphi = 0$.',
        steps: [
          { prompt: '$\\lambda = g/(l\\Omega^2)$', answer: la, hint: 'Einsetzen, $g = 9{,}81$', explain: '$\\lambda = ' + n(la, 4) + '$' },
          { prompt: '$|\\gamma| = a_0/l$', answer: ga, hint: 'Betrag von $-a_0\\sin\\alpha/l$', explain: '$|\\gamma| = ' + n(ga, 4) + '$' },
          { prompt: 'die linke Grenze der ersten Zunge $\\tfrac14 - \\tfrac{|\\gamma|}{2}$', answer: b.l2, hint: 'Näherungsformel', explain: '$\\lambda_2 = ' + n(b.l2, 4) + '$' },
          { prompt: 'die rechte Grenze der ersten Zunge $\\tfrac14 + \\tfrac{|\\gamma|}{2}$', answer: b.l3, hint: 'Näherungsformel', explain: '$\\lambda_3 = ' + n(b.l3, 4) + '$. ' + (la > b.l2 && la < b.l3 ? 'Das Pendel liegt in der Zunge: instabil!' : 'Das Pendel liegt außerhalb der ersten Zunge.') }
        ]
      };
    }
  });

  C.registerGeneric(SQ.inhalt.find((w) => w.id === W));
})(window.SQ);
