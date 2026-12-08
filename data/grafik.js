/*
 * Zusätzliche Grafikaufgaben für alle Welten: "Klick ins Diagramm" (Typ pick).
 * Die Lernenden lesen Werte direkt aus Kurven, Phasenportraits und Spektren ab.
 */
(function (SQ) {
  const U = SQ.util, fmt = U.fmt, P = SQ.plots, C = SQ.content;
  const n = (x, sig) => fmt(x, sig).replace(/,/g, '{,}').replace(/·10\^(-?\d+)/, '\\cdot 10^{$1}');
  const add = (tpl) => C.add(Object.assign({ type: 'pick', weight: 1.4 }, tpl));
  const Y = '#f2c14e', GR = 'rgba(255,255,255,0.45)';
  function contours(F, xr, energies, color) {
    const out = [];
    for (const E of energies) for (const sg of [1, -1]) {
      const xs = [], ys = [];
      for (let i = 0; i <= 300; i++) { const x = xr[0] + (xr[1] - xr[0]) * i / 300; const d = 2 * (E - F(x)); xs.push(x); ys.push(d >= 0 ? sg * Math.sqrt(d) : null); }
      out.push({ x: xs, y: ys, color: color || Y, width: 1.6 });
    }
    return out;
  }
  const traj = (f, y0, tEnd, dt) => { const r = P.integrate(f, y0, 0, tEnd, dt || 0.02, 40); return { x: r.y.map((s) => s[0]), y: r.y.map((s) => s[1]), color: Y, width: 1.6 }; };

  /* ================= Welt 1 ================= */
  add({
    id: 'g1_p_spiel', world: 1, topic: 'kennlinien',
    gen(R) {
      const a = R.pick([0.2, 0.3, 0.4, 0.5]), c = R.pick([1, 1.5, 2]);
      const f = (x) => (Math.abs(x) <= a ? 0 : c * (x - Math.sign(x) * a));
      return {
        prompt: 'Kennlinie eines Lagers mit Spiel. Klicke auf die Stelle $x > 0$, an der das <b>Spiel endet</b> und die Feder zu tragen beginnt.',
        plot: { series: [P.fn(f, -1.2, 1.2, 400)], xr: [-1.2, 1.2], yr: [-1.6, 1.6], xlabel: 'x', ylabel: 'F', xticks: true },
        targets: [{ x: a, y: 0 }], axisOnly: 'x', tolPx: 14,
        hint: 'Im Spiel ist $F = 0$. Wo knickt die Kennlinie ab?',
        explain: 'Das Spiel reicht bis $a = ' + n(a) + '$. Dort ist die Kennlinie nicht differenzierbar (Knick).'
      };
    }
  });
  add({
    id: 'g1_p_period', world: 1, topic: 'loesung',
    gen(R) {
      const w = 2 * Math.PI / R.pick([0.8, 1, 1.25, 1.6]), D = R.pick([0.05, 0.1, 0.15]);
      const r = P.integrate((t, y) => [y[1], -2 * D * w * y[1] - w * w * y[0]], [1, 0], 0, 6, 0.005);
      const wd = w * Math.sqrt(1 - D * D), Td = 2 * Math.PI / wd;
      return {
        prompt: 'Ausschwingversuch einer gedämpften Masse. Klicke auf der Zeitachse auf das <b>Ende der ersten vollen Periode</b> (das nächste Maximum nach dem Start).',
        plot: { series: [{ x: r.t, y: r.y.map((s) => s[0]), color: Y }], xr: [0, 6], yr: [-1.2, 1.2], xlabel: 't in s', ylabel: 'x', xticks: true, yticks: true },
        targets: [{ x: Td, y: 0 }], axisOnly: 'x', tolPx: 12,
        hint: 'Gesucht ist die gedämpfte Periodendauer $T_d = 2\\pi/\\omega_d$: der Abstand zwischen zwei Maxima.',
        explain: 'Das nächste Maximum liegt bei $T_d = ' + n(Td, 3) + '\\,\\text{s}$, also $\\omega_d = 2\\pi/T_d = ' + n(wd, 3) + '\\,\\text{rad/s}$.'
      };
    }
  });
  add({
    id: 'g1_p_stat', world: 1, topic: 'loesung',
    gen(R) {
      const xs = R.pick([0.3, 0.5, 0.7, -0.4]), w = 2 * Math.PI, D = 0.12;
      const r = P.integrate((t, y) => [y[1], -2 * D * w * y[1] - w * w * (y[0] - xs)], [xs + 0.9 * R.pick([1, -1]), 0], 0, 5, 0.005);
      return {
        prompt: 'Eine hängende Masse wird ausgelenkt und schwingt aus. Klicke auf die Höhe der <b>statischen Ruhelage</b> $x_{stat}$.',
        plot: { series: [{ x: r.t, y: r.y.map((s) => s[0]), color: Y }], xr: [0, 5], yr: [-1.4, 1.8], xlabel: 't in s', ylabel: 'x', xticks: true, yticks: true },
        targets: [{ x: 2.5, y: xs }], axisOnly: 'y', tolPx: 12,
        hint: 'Um welchen Wert schwingt die Kurve? Dort landet sie am Ende.',
        explain: 'Die Schwingung klingt um $x_{stat} = ' + n(xs) + '$ ab: die partikuläre Lösung für die Gewichtskraft.'
      };
    }
  });

  /* ================= Welt 2 ================= */
  add({
    id: 'g2_p_eq', world: 2, topic: 'gleichgewicht',
    gen(R) {
      const c = R.pick([0.8, 1, 1.4]); const F = (x) => -x * x / 2 + x ** 4 / (4 * c * c);
      const Es = [-0.15 * c * c, -0.05 * c * c, 0, 0.12 * c * c];
      const askSaddle = R.chance(0.5);
      return {
        prompt: 'Phasenportrait von $\\ddot x - x + \\dfrac{x^3}{' + n(c * c) + '} = 0$. Klicke auf ' + (askSaddle ? 'den <b>Sattelpunkt</b>' : 'ein <b>Zentrum</b>') + '.',
        plot: { series: contours(F, [-2.2 * c, 2.2 * c], Es), xr: [-2.2 * c, 2.2 * c], yr: [-1.2 * c, 1.2 * c], xlabel: 'x₁', ylabel: 'x₂', xticks: true },
        targets: askSaddle ? [{ x: 0, y: 0 }] : [{ x: c, y: 0 }, { x: -c, y: 0 }], tolPx: 18,
        hint: 'Zentren sind von geschlossenen Kurven umgeben, durch den Sattel laufen die Kurven als X.',
        explain: 'Sattel bei $(0, 0)$ (Maximum von $E_{pot}$), Zentren bei $(\\pm ' + n(c) + ', 0)$ (Mulden).'
      };
    }
  });
  add({
    id: 'g2_p_vmax', world: 2, topic: 'phasenportrait',
    gen(R) {
      const w = R.pick([1.5, 2, 3]), Cc = R.pick([0.6, 1]);
      const e = P.fn((t) => Cc * Math.cos(t), 0, 2 * Math.PI, 200); const ell = { x: e.y, y: e.x.map((t) => -w * Cc * Math.sin(t)), color: Y };
      return {
        prompt: 'Phasenellipse eines ungedämpften Schwingers. Klicke auf einen Punkt, an dem die Masse <b>am schnellsten</b> ist.',
        plot: { series: [ell], xr: [-1.6, 1.6], yr: [-3.6, 3.6], xlabel: 'x', ylabel: 'ẋ', xticks: true, yticks: true },
        targets: [{ x: 0, y: w * Cc }, { x: 0, y: -w * Cc }], tolPx: 16,
        hint: 'Die Geschwindigkeit ist auf der senkrechten Achse aufgetragen.',
        explain: 'Am schnellsten beim Durchgang durch $x = 0$: $|\\dot x| = \\omega C = ' + n(w * Cc) + '$.'
      };
    }
  });
  add({
    id: 'g2_p_turn', world: 2, topic: 'konstruktion',
    gen(R) {
      const a = R.pick([0.5, 1, 2]); const F = (x) => x * x / 2 + a * x ** 4 / 4; const E = R.pick([0.4, 0.8, 1.2]);
      let xt = 0; for (let x = 0; x < 3; x += 0.0005) if (F(x) > E) { xt = x; break; }
      return {
        prompt: 'Potential $E_{pot}(x) = \\tfrac12 x^2 + \\tfrac{' + n(a) + '}{4}x^4$ und Energie $E = ' + n(E) + '$ (gestrichelt). Klicke auf den <b>rechten Umkehrpunkt</b> der Bewegung.',
        plot: { series: [P.fn(F, -2, 2), { x: [-2, 2], y: [E, E], color: GR, dash: [6, 5] }], xr: [-2, 2], yr: [0, 2.2], xlabel: 'x', ylabel: 'E_pot', xticks: true },
        targets: [{ x: xt, y: E }], axisOnly: 'x', tolPx: 12,
        hint: 'Umkehrpunkt: dort ist die ganze Energie Lageenergie, $x_2 = 0$, also $E_{pot}(x) = E$.',
        explain: 'Schnittpunkt von $E_{pot}$ mit $E$: $x \\approx ' + n(xt, 3) + '$. Dort ist $x_2 = \\pm\\sqrt{2E - 2F(x)} = 0$.'
      };
    }
  });

  /* ================= Welt 3 ================= */
  add({
    id: 'g3_p_vl', world: 3, topic: 'ggw_vl',
    gen(R) {
      const al = R.pick([1, 1.5]), be = R.pick([0.5, 0.75]), ga = R.pick([1, 1.5]), de = R.pick([0.5, 0.75]);
      const f = (t, y) => [al * y[0] - be * y[0] * y[1], -ga * y[1] + de * y[0] * y[1]];
      const BG = ga / de, RG = al / be;
      const orbs = [0.4, 0.8, 1.2].map((k) => traj(f, [BG * (1 + k * 0.5), RG], 20, 0.01));
      return {
        prompt: 'Phasenportrait eines Räuber-Beute-Systems ($x_1$ Beute, $x_2$ Räuber). Klicke auf das <b>nichttriviale Gleichgewicht</b>.',
        plot: { series: orbs, xr: [0, BG * 3], yr: [0, RG * 3], xlabel: 'B', ylabel: 'R', xticks: true, yticks: true },
        targets: [{ x: BG, y: RG }], tolPx: 18,
        hint: 'Alle Bahnen kreisen um denselben Punkt.',
        explain: 'Gleichgewicht $(\\gamma/\\delta, \\alpha/\\beta) = (' + n(BG, 3) + ', ' + n(RG, 3) + ')$, alle Bahnen umkreisen es.'
      };
    }
  });
  add({
    id: 'g3_p_damp', world: 3, topic: 'phasenkurven',
    gen(R) {
      const m = 1, b = R.pick([1, 2, 4]), x0 = R.pick([-1, 0]), v0 = R.pick([2, 3]);
      const xe = x0 + m / b * v0;
      return {
        prompt: 'Phasenkurve einer nur gedämpften Masse ($m = 1$, $b = ' + b + '$), Start bei $(' + x0 + ', ' + v0 + ')$. Klicke auf den Punkt, an dem sie <b>stehen bleibt</b>.',
        plot: { series: [{ x: [x0, xe], y: [v0, 0], color: Y, dots: [[x0, v0]] }], xr: [-1.5, 3.5], yr: [-0.5, 3.5], xlabel: 'x₁', ylabel: 'x₂', xticks: true, yticks: true },
        targets: [{ x: xe, y: 0 }], tolPx: 16,
        hint: 'Stillstand heißt $x_2 = 0$. Die Gerade hat die Steigung $-b/m$.',
        explain: 'Gerade $x_2 = -\\frac{b}{m}x_1 + C$ trifft die Achse bei $x_1 = ' + n(xe, 3) + '$.'
      };
    }
  });

  /* ================= Welt 4 ================= */
  add({
    id: 'g4_p_eig', world: 4, topic: 'eigenwerte', weight: 1.6,
    gen(R) {
      let J; for (;;) { J = [R.pick([-3, -2, -1, 0, 1]), R.pick([-2, -1, 1, 2]), R.pick([-3, -2, -1, 1, 2]), R.pick([-2, -1, 0, 1])]; const det = J[0] * J[3] - J[1] * J[2]; if (det !== 0) break; }
      const tr = J[0] + J[3], det = J[0] * J[3] - J[1] * J[2], disc = tr * tr / 4 - det;
      const targets = disc >= 0 ? [{ x: tr / 2 + Math.sqrt(disc), y: 0 }, { x: tr / 2 - Math.sqrt(disc), y: 0 }] : [{ x: tr / 2, y: Math.sqrt(-disc) }, { x: tr / 2, y: -Math.sqrt(-disc) }];
      const lim = Math.max(4, ...targets.map((t) => Math.max(Math.abs(t.x), Math.abs(t.y)) + 1));
      return {
        prompt: 'Jacobi-Matrix $\\mathbf J = \\begin{pmatrix}' + J[0] + ' & ' + J[1] + '\\\\ ' + J[2] + ' & ' + J[3] + '\\end{pmatrix}$. Klicke in der <b>komplexen Ebene</b> auf die Lage eines Eigenwerts.',
        plot: { series: [{ x: [0], y: [0], color: 'rgba(0,0,0,0)' }], xr: [-lim, lim], yr: [-lim, lim], xlabel: 'Re λ', ylabel: 'Im λ', xticks: true, yticks: true },
        targets, tolPx: 18,
        hint: '$\\lambda = \\frac{\\mathrm{sp}}{2} \\pm \\sqrt{\\frac{\\mathrm{sp}^2}{4} - \\det}$. Reelle Eigenwerte liegen auf der waagerechten Achse.',
        explain: 'Spur $' + tr + '$, $\\det = ' + det + '$: ' + (disc >= 0 ? '$\\lambda = ' + n(targets[0].x, 3) + ',\\ ' + n(targets[1].x, 3) + '$ (reell).' : '$\\lambda = ' + n(tr / 2, 3) + ' \\pm ' + n(targets[0].y, 3) + 'i$.') + ' Links der senkrechten Achse heißt stabil.'
      };
    }
  });

  /* ================= Welt 5 ================= */
  add({
    id: 'g5_p_TA', world: 5, topic: 'pendel_fourier',
    gen(R) {
      const ratio = R.pick([1.02, 1.05, 1.1]);
      const f = (A) => 1 / Math.sqrt(1 - A * A / 8);
      const A = Math.sqrt(8 * (1 - 1 / (ratio * ratio)));
      return {
        prompt: 'Fourier-Näherung des Pendels: $T/T_0 = 1/\\sqrt{1 - A_1^2/8}$. Klicke auf die Amplitude, bei der die Periode um <b>' + Math.round((ratio - 1) * 100) + ' %</b> länger ist.',
        plot: { series: [P.fn(f, 0, 1.6), { x: [0, 1.6], y: [ratio, ratio], color: GR, dash: [6, 5] }], xr: [0, 1.6], yr: [0.98, 1.25], xlabel: 'A₁ in rad', ylabel: 'T/T₀', xticks: true, yticks: true },
        targets: [{ x: A, y: ratio }], axisOnly: 'x', tolPx: 12,
        hint: 'Suche den Schnittpunkt der Kurve mit der gestrichelten Linie.',
        explain: '$A_1 = \\sqrt{8(1 - (T_0/T)^2)} = ' + n(A, 3) + '\\,\\text{rad} \\approx ' + Math.round(A * 180 / Math.PI) + '°$.'
      };
    }
  });
  add({
    id: 'g5_p_harm', world: 5, topic: 'nl_effekte',
    gen(R) {
      const f0 = R.pick([0.5, 0.4, 0.6]); const peaks = [[f0, 1], [3 * f0, 0.25], [5 * f0, 0.06]];
      const xs = [], ys = []; for (let i = 0; i <= 600; i++) { const f = i / 600 * 3.5; xs.push(f); ys.push(peaks.reduce((s, [fp, a]) => s + a * Math.exp(-(((f - fp) / 0.03) ** 2)), 0)); }
      const ask = R.pick([1, 3]);
      return {
        prompt: 'Spektrum (FFT) eines Pendels mit großer Auslenkung. Klicke auf ' + (ask === 1 ? 'die <b>Grundfrequenz</b>' : 'die <b>erste höhere Harmonische</b>') + '.',
        plot: { series: [{ x: xs, y: ys, color: Y }], xr: [0, 3.5], yr: [0, 1.1], xlabel: 'f in Hz', ylabel: 'Amplitude', xticks: true },
        targets: [{ x: ask * f0, y: 0 }], axisOnly: 'x', tolPx: 14,
        hint: 'Beim symmetrischen Pendel treten nur ungerade Vielfache der Grundfrequenz auf.',
        explain: 'Grundfrequenz $' + n(f0) + '\\,\\text{Hz}$, höhere Harmonische bei $3f_0 = ' + n(3 * f0) + '$ und $5f_0 = ' + n(5 * f0) + '\\,\\text{Hz}$. Ein Zeichen der Nichtlinearität.'
      };
    }
  });

  /* ================= Welt 6 ================= */
  add({
    id: 'g6_p_cycle', world: 6, topic: 'grenzzykel',
    gen(R) {
      const a = R.pick([0.5, 0.7, 1]), D = 0.25; const A = 2 / (Math.sqrt(3) * a);
      const f = (t, y) => [y[1], 2 * D * (1 - a * a * y[1] * y[1]) * y[1] - y[0]];
      const lim = A * 1.8;
      return {
        prompt: 'Rayleigh Schwinger: eine Bahn startet innen, eine außen. Klicke dort, wo der <b>Grenzzykel</b> die positive $x$ Achse schneidet.',
        plot: { series: [traj(f, [0.1, 0], 60), traj(f, [A * 1.7, 0], 60)], xr: [-lim, lim], yr: [-lim, lim], xlabel: 'x', ylabel: 'ẋ', xticks: true, yticks: true },
        targets: [{ x: A, y: 0 }], tolPx: 18,
        hint: 'Beide Bahnen laufen auf dieselbe geschlossene Kurve zu.',
        explain: 'Grenzzykel mit $A \\approx \\frac{2}{\\sqrt3\\,a} = ' + n(A, 3) + '$.'
      };
    }
  });
  add({
    id: 'g6_p_thresh', world: 6, topic: 'rayleigh',
    gen(R) {
      const a = R.pick([0.5, 0.8, 1.25, 2]);
      return {
        prompt: 'Dämpfungsfaktor des Rayleigh Schwingers $1 - a^2\\dot x^2$ über $\\dot x$. Klicke auf die Geschwindigkeit $\\dot x > 0$, ab der <b>Energie abgegeben</b> statt zugeführt wird.',
        plot: { series: [P.fn((v) => 1 - a * a * v * v, -2.5, 2.5)], xr: [-2.5, 2.5], yr: [-2, 1.3], xlabel: 'ẋ', ylabel: '1 − a²ẋ²', xticks: true, yticks: true },
        targets: [{ x: 1 / a, y: 0 }], axisOnly: 'x', tolPx: 12,
        hint: 'Positiver Faktor: Energieeintrag. Wo wechselt das Vorzeichen?',
        explain: 'Nulldurchgang bei $\\dot x = 1/a = ' + n(1 / a, 3) + '$.'
      };
    }
  });

  /* ================= Welt 7 ================= */
  add({
    id: 'g7_p_center', world: 7, topic: 'stickslip',
    gen(R) {
      const c = 1, RG = R.pick([0.6, 1, 1.4]), v = 0.8, w = 1;
      const ell = (r) => { const p = P.fn((t) => RG + r * Math.cos(t), 0, 2 * Math.PI, 200); return { x: p.y, y: p.x.map((t) => -r * w * Math.sin(t)).map((y) => (y < v ? y : null)), color: Y, width: 1.5 }; };
      return {
        prompt: 'Phasenkurven eines Coulomb-Reibschwingers beim Gleiten ($\\dot x < v$, Bandgeschwindigkeit gestrichelt). Klicke auf den <b>Mittelpunkt</b> der Gleit-Ellipsen.',
        plot: { series: [0.4, 0.8, 1.2].map(ell).concat([{ x: [-1.5, 3.5], y: [v, v], color: GR, dash: [6, 5] }]), xr: [-1.5, 3.5], yr: [-1.6, 1.4], xlabel: 'x₁', ylabel: 'x₂', xticks: true },
        targets: [{ x: RG / c, y: 0 }], tolPx: 18,
        hint: 'Bei konstanter Reibkraft ist die Ruhelage verschoben: $x = R_G/c$.',
        explain: 'Mittelpunkt bei $(R_G/c, 0) = (' + n(RG) + ', 0)$. Auf der gestrichelten Linie $x_2 = v$ kann die Masse haften.'
      };
    }
  });
  add({
    id: 'g7_p_mu', world: 7, topic: 'hamabe',
    gen(R) {
      const K11 = R.pick([16, 20]), K22 = R.pick([25, 30]), k = 5, q = R.pick([16, 20, 25]); const S = K11 + K22;
      const mu = (S * S / 4 - K11 * K22 + k * k) / (k * q);
      const re = (m) => { const d = S * S / 4 - (K11 * K22 - k * k + k * q * m); if (d >= 0) return 0; const l2re = -S / 2, l2im = Math.sqrt(-d); const r = Math.hypot(l2re, l2im); return Math.sqrt((r + l2re) / 2); };
      return {
        prompt: 'Größter Realteil der Eigenwerte im Modenkopplungsmodell über dem Reibwert $\\mu$. Klicke auf den <b>kritischen Reibwert</b>, ab dem das System instabil wird.',
        plot: { series: [P.fn(re, 0, 1.2, 400)], xr: [0, 1.2], yr: [-0.05, Math.max(0.3, re(1.2) * 1.1)], xlabel: 'μ', ylabel: 'max Re λ', xticks: true },
        targets: [{ x: mu, y: 0 }], axisOnly: 'x', tolPx: 12,
        hint: 'Solange alle Eigenwerte rein imaginär sind, ist der Realteil null.',
        explain: 'Ab $\\mu_{krit} = ' + n(mu, 3) + '$ werden die Eigenwerte komplex mit positivem Realteil: Modenkopplung.'
      };
    }
  });

  /* ================= Welt 8 ================= */
  add({
    id: 'g8_p_tongue', world: 8, topic: 'stabkarte',
    gen(R) {
      const ga = R.pick([0.3, 0.4, 0.5]);
      const xs = [], ys = [], unstable = [];
      for (let i = 0; i <= 120; i++) { const la = -0.2 + i * 0.01; const tr = Math.abs(P.floquetTrace((t, y) => [y[1], -(la + ga * Math.cos(t)) * y[0]], 2 * Math.PI, 300)) / 2; xs.push(la); ys.push(Math.min(3, tr)); if (tr > 1 && la > 0.05 && la < 0.6) unstable.push({ x: la, y: 0 }); }
      return {
        prompt: 'Mathieu DGL mit $\\gamma = ' + n(ga) + '$: halbe Spur der Monodromiematrix über $\\lambda$ (über 1 heißt instabil, gestrichelt). Klicke auf ein $\\lambda$ in der <b>ersten instabilen Zunge</b>.',
        plot: { series: [{ x: xs, y: ys, color: Y }, { x: [-0.2, 1], y: [1, 1], color: GR, dash: [6, 5] }], xr: [-0.2, 1], yr: [0, 3], xlabel: 'λ', ylabel: '|Spur|/2', xticks: true, yticks: true },
        targets: unstable, axisOnly: 'x', tolPx: 6,
        hint: 'Die erste Zunge liegt um $\\lambda = 1/4$, Näherung $\\tfrac14 \\pm \\tfrac\\gamma2$.',
        explain: 'Instabil, wo die Kurve über 1 liegt, hier etwa von $' + n(unstable[0].x, 2) + '$ bis $' + n(unstable[unstable.length - 1].x, 2) + '$ (Näherung: $' + n(0.25 - ga / 2, 2) + '$ bis $' + n(0.25 + ga / 2, 2) + '$).'
      };
    }
  });
})(window.SQ);
