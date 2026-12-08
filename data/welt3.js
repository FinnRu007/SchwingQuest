/*
 * Welt 3: Räuberwald (Vorlesung 3, Richtungsfelder: Volterra-Lotka, SIRS, Phasenkurven)
 */
(function (SQ) {
  const U = SQ.util, fmt = U.fmt, P = SQ.plots, C = SQ.content, T = SQ.tasks;
  const W = 3;
  const add = (tpl) => C.add(Object.assign({ world: W }, tpl));
  const n = (x, sig) => fmt(x, sig).replace(/,/g, '{,}').replace(/·10\^(-?\d+)/, '\\cdot 10^{$1}');

  SQ.enemies = SQ.enemies || {};
  SQ.enemies[W] = {
    normal: [
      { name: 'Beute-Hase', icon: '🐇', look: { kind: 'slime', c: '#d8c8b0' }, flavor: 'Vermehrt sich mit der Rate α.' },
      { name: 'Räuber-Wolf', icon: '🐺', look: { kind: 'goblin', c: '#7a7f8f' }, flavor: 'Lebt vom Produkt B·R.' },
      { name: 'Isoklinen-Igel', icon: '🦔', look: { kind: 'beetle', c: '#8a6a4a' }, flavor: 'Bewegt sich nur waagerecht oder senkrecht.' },
      { name: 'Infizierter Pilz', icon: '🍄', look: { kind: 'shroom', c: '#a04ad0' }, flavor: 'Steckt mit der Rate α an.' },
      { name: 'Genesener Wurm', icon: '🪱', look: { kind: 'worm', c: '#9ad08a' }, flavor: 'Verliert seine Immunität mit γ.' },
      { name: 'Richtungsfeld-Spinne', icon: '🕷️', look: { kind: 'spider', c: '#3a7a5a' }, flavor: 'Webt Pfeile in jeden Punkt.' }
    ],
    elite: [{ name: 'Populations-Golem', icon: '🗿', look: { kind: 'golem', c: '#6a8a5a' }, flavor: 'Erst Gleichgewicht, dann Änderungsraten.' }],
    boss: { name: 'Der Räuberkönig', icon: '🦊', look: { kind: 'colossus', c: '#c0602a', label: 'B·R' }, flavor: 'Herrscht über Räuber und Beute.' }
  };

  function vlParams(R) {
    return { al: R.pick([0.5, 1, 1.5, 2]), be: R.pick([0.25, 0.5, 1]), ga: R.pick([0.5, 1, 2]), de: R.pick([0.25, 0.5, 1]) };
  }
  const vlTex = (p) => '$\\dot B = ' + n(p.al) + 'B - ' + n(p.be) + 'RB$, $\\dot R = ' + n(p.de) + 'BR - ' + n(p.ga) + 'R$';

  /* =================== Rechnen =================== */
  add({
    id: 'w3_n_vlggw', topic: 'ggw_vl', type: 'number', weight: 1.2,
    gen(R) {
      const p = vlParams(R); const askB = R.chance(0.5);
      return {
        prompt: 'Volterra-Lotka: ' + vlTex(p) + '. Wie groß ist ' + (askB ? 'die <b>Beute</b> $B_G$' : 'der <b>Räuberbestand</b> $R_G$') + ' im nichttrivialen Gleichgewicht?',
        unit: '', unitText: '', answer: askB ? p.ga / p.de : p.al / p.be,
        hint: 'Gleichgewicht: $\\dot B = B(\\alpha - \\beta R) = 0$ und $\\dot R = R(\\delta B - \\gamma) = 0$. Für $B, R \\neq 0$ die Klammern null setzen.',
        explain: askB ? '$\\dot R = 0$ mit $R \\neq 0$: $\\delta B = \\gamma$, also $B_G = \\gamma/\\delta = ' + n(p.ga) + '/' + n(p.de) + ' = ' + n(p.ga / p.de, 4) + '$' : '$\\dot B = 0$ mit $B \\neq 0$: $\\beta R = \\alpha$, also $R_G = \\alpha/\\beta = ' + n(p.al) + '/' + n(p.be) + ' = ' + n(p.al / p.be, 4) + '$'
      };
    }
  });
  add({
    id: 'w3_n_vlrate', topic: 'volterra', type: 'number',
    gen(R) {
      const p = vlParams(R); const B = R.pick([1, 2, 3, 4]), Rr = R.pick([1, 2, 3]); const askB = R.chance(0.5);
      const dB = p.al * B - p.be * Rr * B, dR = p.de * B * Rr - p.ga * Rr;
      return {
        prompt: 'Volterra-Lotka: ' + vlTex(p) + '. Aktuell sind $B = ' + B + '$, $R = ' + Rr + '$. Wie groß ist ' + (askB ? '$\\dot B$' : '$\\dot R$') + '? (mit Vorzeichen)',
        unit: '', unitText: '', answer: askB ? dB : dR, tol: 0.01, absTol: 1e-6,
        hint: 'Werte einsetzen. Achte auf das Vorzeichen: Ist der Wachstumsterm größer als der Verlustterm?',
        explain: askB ? '$\\dot B = ' + n(p.al) + '\\cdot ' + B + ' - ' + n(p.be) + '\\cdot ' + Rr + '\\cdot ' + B + ' = ' + n(dB, 4) + '$' : '$\\dot R = ' + n(p.de) + '\\cdot ' + B + '\\cdot ' + Rr + ' - ' + n(p.ga) + '\\cdot ' + Rr + ' = ' + n(dR, 4) + '$'
      };
    }
  });
  add({
    id: 'w3_n_speed', topic: 'ggw_vl', type: 'number', weight: 0.7,
    gen(R) {
      const p = vlParams(R); const B = R.pick([1, 2, 3]), Rr = R.pick([1, 2]);
      const dB = p.al * B - p.be * Rr * B, dR = p.de * B * Rr - p.ga * Rr, v = Math.hypot(dB, dR);
      return {
        prompt: 'Volterra-Lotka: ' + vlTex(p) + '. Berechne den <b>Betrag des Geschwindigkeitsfeldes</b> $|\\mathbf v|$ im Punkt $(B, R) = (' + B + ', ' + Rr + ')$.',
        unit: '', unitText: '', answer: v,
        hint: '$|\\mathbf v| = \\sqrt{\\dot B^2 + \\dot R^2}$',
        explain: '$\\dot B = ' + n(dB, 4) + '$, $\\dot R = ' + n(dR, 4) + '$, $|\\mathbf v| = ' + n(v, 4) + '$' + (v === 0 ? ' (singulärer Punkt)' : ' (regulär, weil $> 0$)')
      };
    }
  });
  add({
    id: 'w3_n_sirs', topic: 'sirs', type: 'number', weight: 1.2,
    gen(R) {
      const N = R.pick([1, 1000, 10000]), al = R.pick([0.5, 1, 2, 3]), be = R.pick([0.2, 0.4]), ga = R.pick([0.03, 0.1, 0.3]);
      const S = be / al * N, I = N * ga * (al - be) / (al * (be + ga)), Rr = N - S - I;
      const what = R.pick(['S', 'I', 'R']);
      const ans = what === 'S' ? S : what === 'I' ? I : Rr;
      return {
        prompt: 'SIRS Modell mit $N = ' + N + '$, $\\alpha = ' + n(al) + '$, $\\beta = ' + n(be) + '$, $\\gamma = ' + n(ga) + '$. Wie groß ist <b>$' + what + '_G$</b> im endemischen Gleichgewicht?',
        unit: '', unitText: '', answer: ans,
        hint: '$\\dot I = 0$ mit $I \\neq 0$ liefert $S_G = \\frac{\\beta}{\\alpha}N$. Aus $\\dot R = 0$: $\\beta I = \\gamma R$. Und $S + I + R = N$.',
        explain: '$S_G = \\frac{\\beta}{\\alpha}N = ' + n(S, 4) + '$, $I_G = \\frac{N\\gamma(\\alpha-\\beta)}{\\alpha(\\beta+\\gamma)} = ' + n(I, 4) + '$, $R_G = N - S_G - I_G = ' + n(Rr, 4) + '$'
      };
    }
  });
  add({
    id: 'w3_n_dampline', topic: 'phasenkurven', type: 'number',
    gen(R) {
      const m = R.pick([1, 2, 4]), b = R.pick([1, 2, 4, 8]), x0 = R.pick([0, 0.5, 1]), v0 = R.pick([1, 2, 3, 4]);
      const xe = x0 + m / b * v0;
      return {
        prompt: 'Eine Masse $m = ' + m + '$ gleitet nur gedämpft ($m\\ddot x + ' + b + '\\dot x = 0$). Sie startet bei $x_1 = ' + n(x0) + '$ mit $x_2 = ' + v0 + '$. Wo <b>bleibt sie stehen</b>?',
        unit: '', unitText: '', answer: xe,
        hint: 'Die Phasenkurve ist eine Gerade $x_2 = -\\frac{b}{m}x_1 + C$. Stehen bleibt sie bei $x_2 = 0$.',
        explain: '$C = x_2 + \\frac{b}{m}x_1$, bei $x_2 = 0$: $x_1 = x_{1,0} + \\frac{m}{b}x_{2,0} = ' + n(x0) + ' + ' + n(m / b) + '\\cdot ' + v0 + ' = ' + n(xe, 4) + '$'
      };
    }
  });
  add({
    id: 'w3_n_ellipseC', topic: 'phasenkurven', type: 'number', weight: 0.7,
    gen(R) {
      const w = R.pick([1, 2, 3, 4]), x1 = R.pick([0.5, 1, 2]), x2 = R.pick([0, 1, 2, 3]);
      const Cv = Math.sqrt(x2 * x2 + w * w * x1 * x1);
      return {
        prompt: 'Ungedämpfter Schwinger $\\ddot x + ' + w * w + 'x = 0$. Die Phasenkurve durch $(x_1, x_2) = (' + n(x1) + ', ' + x2 + ')$ hat die Form $x_2^2 + \\omega^2 x_1^2 = C^2$. Wie groß ist $C$?',
        unit: '', unitText: '', answer: Cv,
        hint: '$\\omega^2$ steht vor $x$. Punkt einsetzen und die Wurzel ziehen.',
        explain: '$C = \\sqrt{x_2^2 + \\omega^2 x_1^2} = \\sqrt{' + x2 * x2 + ' + ' + w * w + '\\cdot ' + n(x1 * x1) + '} = ' + n(Cv, 4) + '$'
      };
    }
  });

  /* =================== Multiple Choice =================== */
  add({
    id: 'w3_mc_quadrant', topic: 'ggw_vl', type: 'mc', weight: 1.2,
    gen(R) {
      const bigB = R.chance(0.5), bigR = R.chance(0.5);
      const bTxt = bigR ? 'die Beute nimmt ab' : 'die Beute nimmt zu', rTxt = bigB ? 'die Räuber nehmen zu' : 'die Räuber nehmen ab';
      const right = bTxt[0].toUpperCase() + bTxt.slice(1) + ', ' + rTxt;
      const all = ['Die Beute nimmt zu, die Räuber nehmen zu', 'Die Beute nimmt zu, die Räuber nehmen ab', 'Die Beute nimmt ab, die Räuber nehmen zu', 'Die Beute nimmt ab, die Räuber nehmen ab'];
      const t = T.makeMc(R, {
        topic: 'ggw_vl', prompt: 'Volterra-Lotka mit Gleichgewicht $(B_G, R_G) = (\\gamma/\\delta, \\alpha/\\beta)$. Der Zustand liegt bei $B ' + (bigB ? '>' : '<') + ' B_G$ und $R ' + (bigR ? '>' : '<') + ' R_G$. Was passiert gerade?',
        correct: right, wrong: all.filter((x) => x !== right),
        explain: '$\\dot B = B(\\alpha - \\beta R)$ ist negativ, wenn $R > \\alpha/\\beta$. $\\dot R = R(\\delta B - \\gamma)$ ist positiv, wenn $B > \\gamma/\\delta$. Hier: ' + right + '.'
      });
      t.hint = 'Schau auf die Klammern: $\\alpha - \\beta R$ und $\\delta B - \\gamma$. Welches Vorzeichen haben sie hier?';
      return t;
    }
  });
  add({
    id: 'w3_mc_sirscase', topic: 'sirs', type: 'mc',
    gen(R) {
      const c = R.pick([
        { p: 'Ansteckungsrate kleiner als Genesungsrate ($\\alpha < \\beta$)', c: 'Die Infektion stirbt aus, es bleibt nur das triviale Gleichgewicht', why: 'Dann wäre $I_G < 0$, das endemische Gleichgewicht existiert nicht.' },
        { p: 'hohe Ansteckungsrate, sehr lange Immunität (kleines $\\gamma$)', c: 'Wenige Infizierte, aber sehr viele Genesene im Gleichgewicht', why: '$I_G \\sim \\gamma$ ist klein, $R_G$ groß (Fall 1 der Vorlesung: $I_G = 0{,}06$, $R_G = 0{,}81$).' },
        { p: 'hohe Ansteckungsrate, kurze Immunität (großes $\\gamma$)', c: 'Viele Infizierte im Gleichgewicht', why: 'Mit großem $\\gamma$ werden Genesene schnell wieder infizierbar (Fall 3: $I_G = 0{,}37$).' }
      ]);
      const opts = ['Die Infektion stirbt aus, es bleibt nur das triviale Gleichgewicht', 'Wenige Infizierte, aber sehr viele Genesene im Gleichgewicht', 'Viele Infizierte im Gleichgewicht', 'Alle werden dauerhaft infiziert'];
      return T.makeMc(R, { topic: 'sirs', prompt: 'SIRS Modell, ' + c.p + '. Was erwartest du?', correct: c.c, wrong: opts.filter((o) => o !== c.c), explain: c.why });
    }
  });

  /* =================== Graphen =================== */
  function orbit(f, y0, tEnd, dt) { const r = P.integrate(f, y0, 0, tEnd, dt || 0.02, 100); return { x: r.y.map((s) => s[0]), y: r.y.map((s) => s[1]) }; }
  const PORT = [
    { key: 'vl', name: 'das Volterra-Lotka-System', mk: () => [1.4, 2, 2.6].map((r0) => orbit((t, y) => [y[0] - 0.5 * y[0] * y[1], -y[1] + 0.5 * y[0] * y[1]], [2, r0], 14)), xr: [0, 6], yr: [0, 6] },
    { key: 'sirs', name: 'das SIRS Modell (Projektion S–I)', mk: () => [orbit((t, y) => { const S = y[0], I = y[1], Rr = 1 - S - I; return [-3 * S * I + 0.1 * Rr, 3 * S * I - 0.4 * I]; }, [0.99, 0.01], 120, 0.05)], xr: [0, 1], yr: [0, 0.7] },
    { key: 'free', name: 'die freie Masse $m\\ddot x = 0$', mk: () => [-1.5, -0.5, 0.5, 1.5].map((c) => ({ x: [-2, 2], y: [c, c] })), xr: [-2, 2], yr: [-2, 2] },
    { key: 'damp', name: 'die nur gedämpfte Masse $m\\ddot x + b\\dot x = 0$', mk: () => [-2, -1, 0, 1].map((x0) => ({ x: [x0, x0 + 1.5], y: [1.5, 0] })).concat([-1, 0, 1].map((x0) => ({ x: [x0, x0 - 1.2], y: [-1.2, 0] }))), xr: [-2.5, 2.5], yr: [-2, 2] }
  ];
  add({
    id: 'w3_g_portrait', topic: 'phasenkurven', type: 'graph', weight: 1.2,
    gen(R) {
      const set = R.shuffle(PORT); const target = R.pick(set);
      const plots = set.map((s) => ({ series: s.mk().map((q) => Object.assign(q, { color: '#f2c14e', width: 1.8 })), xr: s.xr, yr: s.yr, xlabel: 'x₁', ylabel: 'x₂' }));
      return {
        topic: target.key === 'vl' || target.key === 'sirs' ? (target.key === 'vl' ? 'volterra' : 'sirs') : 'phasenkurven',
        prompt: 'Welches Phasenportrait gehört zu ' + target.name + '?', plots, correctIndex: set.indexOf(target),
        hint: 'Geschlossene Kurven im positiven Quadranten: Räuber und Beute. Spirale in ein Gleichgewicht: SIRS. Waagerechte Linien: keine Kraft. Fallende Geraden bis zur Achse: reine Dämpfung.',
        explain: 'Volterra-Lotka: geschlossene Bahnen um $(\\gamma/\\delta, \\alpha/\\beta)$. SIRS: Spirale ins endemische Gleichgewicht. Freie Masse: $x_2 = C$. Gedämpfte Masse: Geraden $x_2 = -\\frac{b}{m}x_1 + C$, Stillstand auf der $x_1$ Achse.'
      };
    }
  });

  /* =================== Formel-Schmiede =================== */
  const FORMULAS = [
    { id: 'vlB', topic: 'volterra', name: 'Beutegleichung (Volterra-Lotka)', t: ['\\dot B', '=', '\\alpha B', '−', '\\beta R B'], d: ['\\gamma R', '\\delta B R', '+'] },
    { id: 'vlR', topic: 'volterra', name: 'Räubergleichung (Volterra-Lotka)', t: ['\\dot R', '=', '\\delta B R', '−', '\\gamma R'], d: ['\\alpha B', '\\beta R B', '+'] },
    { id: 'ggw', topic: 'ggw_vl', name: 'Nichttriviales Gleichgewicht', t: ['(B_G, R_G)', '=', '(\\gamma/\\delta,\\ \\alpha/\\beta)'], d: ['(\\alpha/\\beta,\\ \\gamma/\\delta)', '(0, 0)', '(\\delta/\\gamma,\\ \\beta/\\alpha)'] },
    { id: 'sirsI', topic: 'sirs', name: 'Infizierte im SIRS Modell', t: ['\\dot I', '=', '\\alpha\\frac{S}{N}I', '−', '\\beta I'], d: ['\\gamma R', '\\beta R', '+'] },
    { id: 'pk', topic: 'phasenkurven', name: 'DGL der Phasenkurven', t: ['\\frac{dx_2}{dx_1}', '=', '\\frac{f_2}{f_1}'], d: ['\\frac{f_1}{f_2}', 'f_1 f_2', '\\frac{dx_1}{dx_2}'] }
  ];
  FORMULAS.forEach((F) => add({
    id: 'w3_f_' + F.id, topic: F.topic, type: 'formula', weight: 0.8,
    gen(R) {
      const extra = R.sample(F.d, Math.min(F.d.length, R.int(2, 3)));
      const tex = F.t.join(' ').replace(/−/g, '-');
      return { prompt: 'Schmiede die Formel: <b>' + F.name + '</b>', target: F.t, pool: R.shuffle(F.t.concat(extra)), hint: 'Die Formel lautet: $' + tex + '$', explain: 'Richtig: $' + tex + '$' };
    }
  }));

  /* =================== Simulation =================== */
  add({
    id: 'w3_s_vl', topic: 'ggw_vl', type: 'sim', weight: 1.2,
    gen(R) {
      const al = 1, ga = 1; const Bt = R.pick([2, 3, 4]), Rt = R.pick([2, 3, 4]);
      const deT = ga / Bt, beT = al / Rt;
      return {
        prompt: 'Im Räuberwald gilt $\\dot B = B - \\beta RB$, $\\dot R = \\delta BR - R$. Stelle $\\beta$ und $\\delta$ so ein, dass das <b>Gleichgewicht bei $B_G = ' + Bt + '$, $R_G = ' + Rt + '$</b> liegt. Startet die Simulation genau dort, bleiben die Balken stehen.',
        hint: '$B_G = \\gamma/\\delta$ und $R_G = \\alpha/\\beta$ mit $\\alpha = \\gamma = 1$.',
        sim: {
          model: 'vl', scene: 'bars', plot: 'phase', labels: ['Beute B', 'Räuber R'], barMax: 8, marks: [Bt, Rt],
          fixed: { al, ga }, x0: Bt, v0: Rt, window: 20, xr: [0, 8], vr: [0, 8], speed: 2,
          phaseGuide: [{ x: [Bt], y: [Rt], dots: [[Bt, Rt]], color: 'rgba(255,255,255,0.6)' }],
          params: [
            { key: 'be', label: 'β (Fressrate)', unit: '', min: 0.05, max: 1, step: 0.05 / 4, value: 0.5, dec: 3 },
            { key: 'de', label: 'δ (Futterrate)', unit: '', min: 0.05, max: 1, step: 0.05 / 4, value: 0.5, dec: 3 }
          ],
          goal: (p) => {
            const BG = ga / p.de, RG = al / p.be;
            const ok = Math.abs(BG - Bt) / Bt < 0.05 && Math.abs(RG - Rt) / Rt < 0.05;
            return { ok, msg: 'Aktuelles Gleichgewicht: B_G = ' + fmt(BG, 3) + ', R_G = ' + fmt(RG, 3) + (ok ? '. Die Populationen stehen still!' : '.') };
          }
        },
        explain: '$\\delta = \\gamma/B_G = 1/' + Bt + ' = ' + n(deT, 3) + '$, $\\beta = \\alpha/R_G = 1/' + Rt + ' = ' + n(beT, 3) + '$. Abseits des Gleichgewichts kreisen die Populationen (geschlossene Bahnen).'
      };
    }
  });

  /* =================== Golems =================== */
  add({
    id: 'w3_c_vl', topic: 'ggw_vl', type: 'chain',
    gen(R) {
      const p = vlParams(R); const B = R.pick([1, 2, 4]), Rr = R.pick([1, 3]);
      const dB = p.al * B - p.be * Rr * B, dR = p.de * B * Rr - p.ga * Rr;
      return {
        intro: 'Räuber und Beute: ' + vlTex(p) + '. Aktueller Zustand $B = ' + B + '$, $R = ' + Rr + '$.',
        steps: [
          { prompt: 'die Beute $B_G$ im Gleichgewicht', answer: p.ga / p.de, hint: '$B_G = \\gamma/\\delta$', explain: '$B_G = ' + n(p.ga / p.de, 4) + '$' },
          { prompt: 'die Räuber $R_G$ im Gleichgewicht', answer: p.al / p.be, hint: '$R_G = \\alpha/\\beta$', explain: '$R_G = ' + n(p.al / p.be, 4) + '$' },
          { prompt: '$\\dot B$ im aktuellen Zustand', answer: dB, tol: 0.01, hint: '$\\dot B = \\alpha B - \\beta R B$', explain: '$\\dot B = ' + n(dB, 4) + '$' },
          { prompt: '$\\dot R$ im aktuellen Zustand', answer: dR, tol: 0.01, hint: '$\\dot R = \\delta B R - \\gamma R$', explain: '$\\dot R = ' + n(dR, 4) + '$' }
        ]
      };
    }
  });
  add({
    id: 'w3_c_sirs', topic: 'sirs', type: 'chain',
    gen(R) {
      const N = R.pick([1, 100, 1000]), al = R.pick([1, 2, 3]), be = R.pick([0.2, 0.4, 0.5]), ga = R.pick([0.05, 0.1, 0.3]);
      const S = be / al * N, I = N * ga * (al - be) / (al * (be + ga)), Rr = N - S - I;
      return {
        intro: 'SIRS Modell mit $N = ' + N + '$, $\\alpha = ' + n(al) + '$, $\\beta = ' + n(be) + '$, $\\gamma = ' + n(ga) + '$. Gesucht ist das endemische Gleichgewicht.',
        steps: [
          { prompt: '$S_G$', answer: S, hint: '$\\dot I = 0$ mit $I \\neq 0$: $S_G = \\frac{\\beta}{\\alpha}N$', explain: '$S_G = ' + n(S, 4) + '$' },
          { prompt: '$I_G$', answer: I, hint: '$I_G = \\frac{N\\gamma(\\alpha-\\beta)}{\\alpha(\\beta+\\gamma)}$', explain: '$I_G = ' + n(I, 4) + '$' },
          { prompt: '$R_G$', answer: Rr, hint: '$R_G = N - S_G - I_G$', explain: '$R_G = ' + n(Rr, 4) + '$' }
        ]
      };
    }
  });

  C.registerGeneric(SQ.inhalt.find((w) => w.id === W));
})(window.SQ);
