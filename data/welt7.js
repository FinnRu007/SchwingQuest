/*
 * Welt 7: Reibschlucht (Vorlesung 7, Reibinduzierte Schwingungen)
 */
(function (SQ) {
  const U = SQ.util, fmt = U.fmt, P = SQ.plots, C = SQ.content, T = SQ.tasks;
  const W = 7, g = 10;
  const add = (tpl) => C.add(Object.assign({ world: W }, tpl));
  const n = (x, sig) => fmt(x, sig).replace(/,/g, '{,}').replace(/·10\^(-?\d+)/, '\\cdot 10^{$1}');

  SQ.enemies = SQ.enemies || {};
  SQ.enemies[W] = {
    normal: [
      { name: 'Haft-Salamander', icon: '🦎', look: { kind: 'worm', c: '#e0602a' }, flavor: 'Klebt am Band, bis die Feder zu stark zieht.' },
      { name: 'Gleit-Käfer', icon: '🪲', look: { kind: 'beetle', c: '#c04a2a' }, flavor: 'Rutscht auf Ellipsen um R_G/c.' },
      { name: 'Quietsch-Kobold', icon: '👺', look: { kind: 'goblin', c: '#e08a3a' }, flavor: 'Lebt von positiven Realteilen.' },
      { name: 'Lava-Schleim', icon: '🟠', look: { kind: 'slime', c: '#f08a3a' }, flavor: 'Seine Reibkennlinie fällt steil ab.' },
      { name: 'Brems-Krabbe', icon: '🦀', look: { kind: 'crab', c: '#d04a2a' }, flavor: 'Koppelt zwei Moden mit μ.' },
      { name: 'Band-Ritter', icon: '🛡️', look: { kind: 'knight', c: '#a05a30' }, flavor: 'Fährt mit der Bandgeschwindigkeit v.' }
    ],
    elite: [{ name: 'Reib-Golem', icon: '🗿', look: { kind: 'golem', c: '#8a4a2a' }, flavor: 'Gleitkraft, Ruhelage, Haftgrenze, Frequenz.' }],
    boss: { name: 'Der Stick-Slip-Drache', icon: '🐉', look: { kind: 'colossus', c: '#c0402a', label: 'μ(v)' }, flavor: 'Haftet, reißt los, haftet wieder.' }
  };

  /* =================== Rechnen =================== */
  add({
    id: 'w7_n_center', topic: 'stickslip', type: 'number', weight: 1.2,
    gen(R) {
      const m = R.pick([1, 2, 4]), c = R.pick([2, 4, 10, 20]), muG = R.pick([0.2, 0.3, 0.4]), muH = muG + R.pick([0.1, 0.2, 0.3]);
      const RG = muG * m * g, H = muH * m * g; const ask = R.pick(['center', 'stick', 'RG']);
      const ans = ask === 'center' ? RG / c : ask === 'stick' ? H / c : RG;
      return {
        prompt: 'Reibschwinger auf laufendem Band: $m = ' + m + '\\,\\text{kg}$, $c = ' + c + '\\,\\text{N/m}$, $\\mu_G = ' + n(muG) + '$, $\\mu_H = ' + n(muH) + '$, $g = 10\\,\\text{m/s}^2$. ' +
          (ask === 'center' ? 'Wo liegt der <b>Mittelpunkt der Gleit-Ellipsen</b> für $\\dot x < v$?' : ask === 'stick' ? 'Bis zu welcher Auslenkung $x$ kann die Masse <b>haften</b>?' : 'Wie groß ist die <b>Gleitreibkraft</b> $R_G$?'),
        unit: ask === 'RG' ? 'N' : 'm', unitText: ask === 'RG' ? 'N' : 'm', answer: ans,
        hint: ask === 'center' ? 'Beim Gleiten ist die Reibkraft konstant $R_G = \\mu_G m g$. Die Ruhelage verschiebt sich auf $x = R_G/c$.' : ask === 'stick' ? 'Haften, solange $|c\\,x| < H = \\mu_H m g$.' : '$R_G = \\mu_G\\,m\\,g$',
        explain: ask === 'center' ? '$R_G = ' + n(RG) + '\\,\\text{N}$, Mittelpunkt $x = R_G/c = ' + n(RG / c, 4) + '\\,\\text{m}$' : ask === 'stick' ? '$H = ' + n(H) + '\\,\\text{N}$, Haften bis $x = H/c = ' + n(H / c, 4) + '\\,\\text{m}$' : '$R_G = ' + n(muG) + '\\cdot ' + m + '\\cdot 10 = ' + n(RG) + '\\,\\text{N}$'
      };
    }
  });
  add({
    id: 'w7_n_falling', topic: 'fallend', type: 'number', weight: 1.2,
    gen(R) {
      const m = R.pick([1, 2]), c = R.pick([4, 9, 16]), b = R.pick([0.2, 0.5, 1]), s = -R.pick([0.4, 1, 1.5, 2]);
      const A = -b / m - s / m; const ask = R.pick(['A', 'Re']);
      const re = A * A / 4 < c / m ? A / 2 : A / 2 + Math.sqrt(A * A / 4 - c / m);
      return {
        prompt: 'Reibschwinger mit fallender Kennlinie: $m = ' + m + '$, $b = ' + n(b) + '$, $c = ' + c + '$, Steigung der Reibkraft im Arbeitspunkt $\\partial R/\\partial x_2 = ' + n(s) + '$. ' + (ask === 'A' ? 'Wie groß ist das Jacobi-Element $A = J_{22}$?' : 'Wie groß ist der <b>Realteil</b> des größeren Eigenwerts?'),
        unit: '', unitText: '', answer: ask === 'A' ? A : re, tol: 0.01, absTol: 1e-6,
        hint: '$A = -\\dfrac{b}{m} - \\dfrac1m\\dfrac{\\partial R}{\\partial x_2}$, $\\lambda = \\dfrac A2 \\pm \\sqrt{\\dfrac{A^2}{4} - \\dfrac cm}$.',
        explain: '$A = -' + n(b / m, 3) + ' - (' + n(s / m, 3) + ') = ' + n(A, 4) + '$. ' + (A > 0 ? 'Positiv: die fallende Kennlinie überwiegt, die Ruhelage ist instabil.' : 'Negativ: die Dämpfung überwiegt, stabil.') + (ask === 'Re' ? ' $\\mathrm{Re}\\,\\lambda_{max} = ' + n(re, 4) + '$' : '')
      };
    }
  });
  add({
    id: 'w7_n_bcrit', topic: 'fallend', type: 'number',
    gen(R) {
      const s = -R.pick([0.5, 1, 2, 3]);
      return {
        prompt: 'Die Reibkennlinie fällt im Arbeitspunkt mit $\\partial R/\\partial x_2 = ' + n(s) + '\\,\\text{Ns/m}$. Ab welcher viskosen <b>Dämpfung</b> $b$ ist das Gleichgewicht stabil?',
        unit: 'Ns/m', unitText: 'Ns/m', answer: -s,
        hint: 'Instabil, solange $\\partial R/\\partial x_2 < -b$.',
        explain: 'Stabil für $b > -\\partial R/\\partial x_2 = ' + n(-s) + '\\,\\text{Ns/m}$.'
      };
    }
  });
  add({
    id: 'w7_n_hamabe', topic: 'hamabe', type: 'number', weight: 1.2,
    gen(R) {
      const K11 = R.pick([16, 20, 25]), K22 = R.pick([25, 30, 36]), k = R.pick([4, 5, 6]), q = R.pick([16, 20, 25]);
      const S = K11 + K22, mu = (S * S / 4 - K11 * K22 + k * k) / (k * q);
      return {
        prompt: 'Modenkopplung: $\\lambda^4 + ' + S + '\\lambda^2 + ' + (K11 * K22 - k * k) + ' + ' + (k * q) + '\\mu = 0$ (aus $K_{11} = ' + K11 + '$, $K_{22} = ' + K22 + '$, $k = ' + k + '$, $q = ' + q + '$). Ab welchem <b>Reibwert</b> $\\mu$ wird das System instabil?',
        unit: '', unitText: '', answer: mu, tol: 0.01,
        hint: '$\\lambda^2 = -\\frac{S}{2} \\pm \\sqrt{\\frac{S^2}{4} - P(\\mu)}$. Instabil, sobald der Ausdruck unter der Wurzel negativ wird.',
        explain: '$\\frac{S^2}{4} = ' + n(S * S / 4, 5) + '$, Grenze: $' + n(S * S / 4, 5) + ' - ' + (K11 * K22 - k * k) + ' - ' + k * q + '\\mu = 0$ ergibt $\\mu_{krit} = ' + n(mu, 4) + '$.'
      };
    }
  });

  /* =================== Multiple Choice =================== */
  add({
    id: 'w7_mc_sign', topic: 'reibschwinger', type: 'mc',
    gen(R) {
      const slower = R.chance(0.5);
      const right = slower ? 'In Bandrichtung (nach vorne)' : 'Gegen die Bandrichtung (nach hinten)';
      return T.makeMc(R, { topic: 'reibschwinger', prompt: 'Das Band läuft mit $v$ nach rechts. Die Masse gleitet gerade ' + (slower ? 'langsamer' : 'schneller') + ' als das Band ($\\dot x ' + (slower ? '<' : '>') + ' v$). In welche Richtung wirkt die Reibkraft auf die Masse?', correct: right, wrong: [slower ? 'Gegen die Bandrichtung (nach hinten)' : 'In Bandrichtung (nach vorne)', 'Gar nicht, beim Gleiten gibt es keine Reibung', 'Senkrecht zum Band'], explain: 'Die Reibung wirkt gegen die Relativgeschwindigkeit $\\dot x - v$. ' + (slower ? 'Hier ist sie negativ, also zieht das Band die Masse mit.' : 'Hier ist sie positiv, also bremst das Band die Masse.') });
    }
  });
  add({
    id: 'w7_mc_mech', topic: 'hamabe', type: 'mc',
    gen(R) {
      const q = R.pick([
        { p: 'Welcher Mechanismus erzeugt Instabilität auch bei konstantem Reibwert?', c: 'Modenkopplung durch eine unsymmetrische Steifigkeitsmatrix', w: ['Eine fallende Reibkennlinie', 'Lagerspiel', 'Eine progressive Feder'] },
        { p: 'Was passiert bei Modenkopplung an der Stabilitätsgrenze?', c: 'Zwei Eigenfrequenzen laufen zusammen und werden komplex', w: ['Ein Eigenwert wird null', 'Die Dämpfung wird unendlich', 'Die Masse haftet dauerhaft'] },
        { p: 'Warum ist Stick-Slip ein Grenzzykel?', c: 'Energiezufuhr durch das Band und Verlust durch Reibung gleichen sich über eine Periode aus', w: ['Weil die Reibung null ist', 'Weil das System linear ist', 'Weil die Feder progressiv ist'] }
      ]);
      return T.makeMc(R, { topic: 'hamabe', prompt: q.p, correct: q.c, wrong: q.w, explain: 'Richtig: ' + q.c + '.' });
    }
  });

  /* =================== Graphen =================== */
  add({
    id: 'w7_g_signal', topic: 'stickslip', type: 'graph',
    gen(R) {
      const sawtooth = { x: [], y: [] }; for (let i = 0; i <= 400; i++) { const t = i / 400 * 6; const ph = (t % 1.5) / 1.5; sawtooth.x.push(t); sawtooth.y.push(ph < 0.8 ? -0.8 + ph * 2 : 0.8 - (ph - 0.8) / 0.2 * 1.6); }
      const opts = [
        { name: 'Stick-Slip (langsames Mitnehmen, schnelles Zurückgleiten)', s: sawtooth },
        { name: 'harmonische Schwingung (Gleiten ohne Haften)', s: P.fn((t) => 0.8 * Math.cos(2 * Math.PI * t / 1.5), 0, 6, 300) },
        { name: 'aufklingende Schwingung (fallende Kennlinie, Anfang)', s: P.fn((t) => 0.1 * Math.exp(0.35 * t) * Math.cos(2 * Math.PI * t / 1.2), 0, 6, 300) },
        { name: 'abklingende Schwingung (stabil)', s: P.fn((t) => 0.9 * Math.exp(-0.4 * t) * Math.cos(2 * Math.PI * t / 1.2), 0, 6, 300) }
      ];
      const set = R.shuffle(opts); const target = R.pick(set);
      return { topic: 'stickslip', prompt: 'Welcher Zeitverlauf $x(t)$ zeigt eine <b>' + target.name + '</b>?', plots: set.map((o) => ({ series: [o.s], xr: [0, 6], yr: [-1.2, 1.2], xlabel: 't', ylabel: 'x' })), correctIndex: set.indexOf(target), hint: 'Beim Haften fährt die Masse mit konstanter Geschwindigkeit mit: ein gerades Stück im Zeitverlauf.', explain: 'Stick-Slip: Sägezahn (Haften = gerade ansteigende Flanke, Gleiten = schneller Rücksprung). Harmonisch: Kosinus. Instabil: wachsende, stabil: schrumpfende Amplitude.' };
    }
  });

  /* =================== Formel-Schmiede =================== */
  const FORMULAS = [
    { id: 'glide', topic: 'reibschwinger', name: 'Bewegungsgleichung beim Gleiten', t: ['m\\ddot x', '+', 'c\\,x', '+', 'R_G\\,\\mathrm{sign}(\\dot x - v)', '=', '0'], d: ['R_G\\,\\dot x', 'H', 'b\\dot x'] },
    { id: 'ell', topic: 'stickslip', name: 'Gleit-Ellipse für ẋ < v', t: ['(x_2/\\omega)^2', '+', '(x_1 - R_G/c)^2', '=', 'C_1'], d: ['(x_1 + R_G/c)^2', '(x_2\\,\\omega)^2', 'H/c'] },
    { id: 'A', topic: 'fallend', name: 'Jacobi-Element bei fallender Kennlinie', t: ['A', '=', '-\\frac{b}{m}', '−', '\\frac1m\\frac{\\partial R}{\\partial x_2}'], d: ['\\frac{c}{m}', '+', '\\frac{b}{c}'] },
    { id: 'lam', topic: 'fallend', name: 'Eigenwerte', t: ['\\lambda_{1,2}', '=', '\\frac A2', '\\pm', '\\sqrt{\\frac{A^2}{4} - \\frac cm}'], d: ['\\sqrt{A^2 - \\frac cm}', 'A', '\\frac{c}{m}'] }
  ];
  FORMULAS.forEach((F) => add({
    id: 'w7_f_' + F.id, topic: F.topic, type: 'formula', weight: 0.8,
    gen(R) {
      const extra = R.sample(F.d, Math.min(F.d.length, R.int(2, 3)));
      const tex = F.t.join(' ').replace(/−/g, '-');
      return { prompt: 'Schmiede die Formel: <b>' + F.name + '</b>', target: F.t, pool: R.shuffle(F.t.concat(extra)), hint: 'Die Formel lautet: $' + tex + '$', explain: 'Richtig: $' + tex + '$' };
    }
  }));

  /* =================== Simulation =================== */
  add({
    id: 'w7_s_squeal', topic: 'fallend', type: 'sim', weight: 1.3,
    gen(R) {
      const N = 2, mc = 0.4, dm = 0.6, v0 = 0.25, v = R.pick([0.2, 0.3, 0.4]), m = 1, c = 4;
      const bc = N * dm / v0 * Math.exp(-v / v0);
      const xG = N * (mc + dm * Math.exp(-v / v0)) / c;
      return {
        prompt: 'Eine Bremse quietscht: Masse auf einem Band ($v = ' + n(v) + '$) mit fallender Reibkennlinie $\\mu(v_{rel}) = 0{,}4 + 0{,}6\\,e^{-|v_{rel}|/0{,}25}$, $N = 2$, $m = 1$, $c = 4$. Stelle die Dämpfung $b$ so ein, dass das Quietschen <b>gerade verschwindet</b> (stabil, aber höchstens 30 % über der Grenze).',
        hint: 'Stabil, wenn $b > -\\partial R/\\partial x_2$. Mit $R = -N\\mu(v_{rel})$ für $v_{rel} < 0$: $-\\partial R/\\partial x_2 = N\\cdot\\frac{0{,}6}{0{,}25}e^{-v/0{,}25}$.',
        sim: {
          model: 'friction', fixed: { N, mc, dm, vs: v0, v, m, c }, x0: xG + 0.08, v0: 0, window: 12, xmax: 1.4, scale: 40,
          params: [{ key: 'b', label: 'Dämpfung b', unit: 'Ns/m', min: 0, max: 3, step: 0.02, value: R.pick([0.1, 2.9]), dec: 2 }],
          goal: (p) => {
            if (p.b <= bc) return { ok: false, msg: 'b = ' + fmt(p.b, 3) + ' ist kleiner als die Grenze: die fallende Kennlinie wirkt stärker, es quietscht.' };
            if (p.b > 1.3 * bc) return { ok: false, msg: 'Stabil, aber mit viel zu viel Dämpfung (b = ' + fmt(p.b, 3) + '). Geht es knapper?' };
            return { ok: true, msg: 'Stabil, knapp über der Grenze b_krit = ' + fmt(bc, 3) + '.' };
          }
        },
        explain: '$b_{krit} = N\\cdot\\dfrac{0{,}6}{0{,}25}e^{-' + n(v) + '/0{,}25} = ' + n(bc, 3) + '\\,\\text{Ns/m}$. Darunter wirkt die fallende Kennlinie wie negative Dämpfung und die Schwingung klingt auf.'
      };
    }
  });

  /* =================== Golems =================== */
  add({
    id: 'w7_c_coulomb', topic: 'reibschwinger', type: 'chain',
    gen(R) {
      const m = R.pick([1, 2]), c = R.pick([2, 4, 8]), muG = R.pick([0.2, 0.3]), muH = R.pick([0.5, 0.6]);
      const RG = muG * m * g, H = muH * m * g;
      return {
        intro: 'Reibschwinger: $m = ' + m + '\\,\\text{kg}$, $c = ' + c + '\\,\\text{N/m}$, $\\mu_G = ' + n(muG) + '$, $\\mu_H = ' + n(muH) + '$, $g = 10$.',
        steps: [
          { prompt: 'die Gleitreibkraft $R_G$ in N', answer: RG, hint: '$R_G = \\mu_G m g$', explain: '$R_G = ' + n(RG) + '$' },
          { prompt: 'den Ellipsenmittelpunkt $R_G/c$ für $\\dot x < v$', answer: RG / c, hint: 'Gleichgewicht beim Gleiten', explain: '$x = ' + n(RG / c, 4) + '$' },
          { prompt: 'die Haftgrenze $H/c$', answer: H / c, hint: '$H = \\mu_H m g$, haften solange $c x < H$', explain: '$H/c = ' + n(H / c, 4) + '$' },
          { prompt: 'die Kreisfrequenz $\\omega$ beim Gleiten', answer: Math.sqrt(c / m), hint: '$\\omega = \\sqrt{c/m}$', explain: '$\\omega = ' + n(Math.sqrt(c / m), 4) + '$' }
        ]
      };
    }
  });
  add({
    id: 'w7_c_hamabe', topic: 'hamabe', type: 'chain',
    gen(R) {
      const K11 = R.pick([16, 20]), K22 = R.pick([25, 30]), k = 5, q = 20, mu = R.pick([0.2, 0.3]);
      const S = K11 + K22, Pm = K11 * K22 - k * k + k * q * mu, disc = S * S / 4 - Pm;
      return {
        intro: 'Hamabe Modell ohne Dämpfung: $K_{11} = ' + K11 + '$, $K_{22} = ' + K22 + '$, $k = ' + k + '$, $q = ' + q + '$, aktueller Reibwert $\\mu = ' + n(mu) + '$.',
        steps: [
          { prompt: 'den Koeffizienten $S = K_{11} + K_{22}$ vor $\\lambda^2$', answer: S, hint: 'Summe der Diagonale', explain: '$S = ' + S + '$' },
          { prompt: 'das konstante Glied $P = K_{11}K_{22} - k^2 + k\\mu q$', answer: Pm, hint: 'Einsetzen', explain: '$P = ' + n(Pm, 4) + '$' },
          { prompt: 'den Ausdruck unter der Wurzel $S^2/4 - P$', answer: disc, tol: 0.01, hint: 'Positiv heißt stabil (rein imaginäre Eigenwerte)', explain: '$' + n(disc, 4) + (disc > 0 ? ' > 0$: noch stabil.' : ' < 0$: instabil.') },
          { prompt: 'den kritischen Reibwert $\\mu_{krit}$', answer: (S * S / 4 - K11 * K22 + k * k) / (k * q), tol: 0.01, hint: 'Ausdruck unter der Wurzel null setzen und nach $\\mu$ auflösen', explain: '$\\mu_{krit} = ' + n((S * S / 4 - K11 * K22 + k * k) / (k * q), 4) + '$' }
        ]
      };
    }
  });

  C.registerGeneric(SQ.inhalt.find((w) => w.id === W));
})(window.SQ);
