/*
 * Welt 1: Tal der Federn (Vorlesung 1, Lineare und nichtlineare Systeme)
 * Alle Aufgaben sind parametrisiert: Zahlen, Varianten und Antwortreihenfolge werden bei jedem Aufruf neu gewürfelt.
 */
(function (SQ) {
  const U = SQ.util, fmt = U.fmt, P = SQ.plots, C = SQ.content, T = SQ.tasks;
  const W = 1, g = 9.81;
  const add = (tpl) => C.add(Object.assign({ world: W }, tpl));
  const unitHtml = (u) => '<span class="unit-tag">' + u + '</span>';

  /* =================== Gegner =================== */
  SQ.enemies = SQ.enemies || {};
  SQ.enemies[W] = {
    normal: [
      { name: 'Hookes Wächter', icon: '🛡️', flavor: 'Er glaubt fest an F = c·x.' },
      { name: 'Lagerspiel-Kobold', icon: '👺', flavor: 'Klappert im Spiel zwischen −a und +a.' },
      { name: 'Coulomb-Krabbe', icon: '🦀', flavor: 'Springt bei v = 0 unstetig hin und her.' },
      { name: 'Dämpfer-Schleim', icon: '🟢', flavor: 'Quetscht Öl durch winzige Bohrungen.' },
      { name: 'Progressiver Pilz', icon: '🍄', flavor: 'Wird mit jeder Auslenkung härter.' },
      { name: 'Degressiver Wurm', icon: '🪱', flavor: 'Wird weicher, je weiter man ihn zieht.' },
      { name: 'Geometrie-Spinne', icon: '🕷️', flavor: 'Spannt zwei lineare Federn schräg auf.' },
      { name: 'Superpositions-Zwilling', icon: '👯', flavor: 'Zwei Lösungen, einfach addiert.' }
    ],
    elite: [
      { name: 'Duhamel-Ritter', icon: '🧙', flavor: 'Faltet jede Kraft mit seiner Impulsantwort.' },
      { name: 'Eigenwert-Hexe', icon: '🧹', flavor: 'Kennt jede Wurzel des charakteristischen Polynoms.' }
    ],
    boss: { name: 'Der Nichtlineare Koloss', icon: '🗿', flavor: 'Aus Lagerspiel, Reibung und progressiven Federn zusammengesetzt. Superposition prallt an ihm ab.' }
  };

  /* =================== Rechen-Aufgaben =================== */
  function massSpring(R) {
    const m = R.pick([0.5, 1, 1.5, 2, 2.5, 4, 5, 8, 10, 12, 20]);
    const c = R.pick([50, 80, 100, 200, 250, 400, 500, 800, 1000, 1500, 2000, 3200, 5000]);
    return { m, c, w: Math.sqrt(c / m) };
  }

  add({
    id: 'w1_n_omega', topic: 'normalform', type: 'number', weight: 1.2,
    gen(R) {
      const { m, c, w } = massSpring(R);
      const v = R.pick(['w', 'f', 'T']);
      const given = 'Ein Einmassenschwinger hat die Masse <b>m = ' + fmt(m) + ' kg</b> und die Federsteifigkeit <b>c = ' + fmt(c) + ' N/m</b> (ungedämpft).';
      if (v === 'w') return { prompt: given + '<br>Berechne die <b>Eigenkreisfrequenz ω</b>.', unit: 'rad/s', unitText: 'rad/s', answer: w, explain: 'ω = √(c/m) = √(' + fmt(c) + ' / ' + fmt(m) + ') = <b>' + fmt(w, 4) + ' rad/s</b>' };
      if (v === 'f') return { prompt: given + '<br>Berechne die <b>Eigenfrequenz f</b>.', unit: 'Hz', unitText: 'Hz', answer: w / (2 * Math.PI), explain: 'ω = √(c/m) = ' + fmt(w, 4) + ' rad/s, f = ω/(2π) = <b>' + fmt(w / 2 / Math.PI, 4) + ' Hz</b>' };
      return { prompt: given + '<br>Berechne die <b>Periodendauer T</b>.', unit: 's', unitText: 's', answer: 2 * Math.PI / w, explain: 'ω = √(c/m) = ' + fmt(w, 4) + ' rad/s, T = 2π/ω = <b>' + fmt(2 * Math.PI / w, 4) + ' s</b>' };
    }
  });

  add({
    id: 'w1_n_D', topic: 'normalform', type: 'number', weight: 1.2,
    gen(R) {
      const { m, c } = massSpring(R);
      const Dt = R.pick([0.02, 0.05, 0.1, 0.15, 0.2, 0.3, 0.5, 0.7, 1, 1.2, 2]);
      const b = Number((2 * Dt * Math.sqrt(c * m)).toPrecision(2));
      const D = b / (2 * Math.sqrt(c * m));
      return {
        prompt: 'Gegeben: <b>m·ẍ + b·ẋ + c·x = 0</b> mit m = ' + fmt(m) + ' kg, b = ' + fmt(b) + ' Ns/m, c = ' + fmt(c) + ' N/m.<br>Berechne das <b>Lehrsche Dämpfungsmaß D</b>.',
        unit: '', unitText: '', answer: D,
        explain: 'Normalform: 2Dω = b/m und ω = √(c/m), also D = b/(2√(c·m)) = ' + fmt(b) + ' / (2·√(' + fmt(c) + '·' + fmt(m) + ')) = <b>' + fmt(D, 3) + '</b>.' + (D < 1 ? ' Das System schwingt gedämpft.' : D === 1 ? ' Aperiodischer Grenzfall.' : ' Kriechfall, keine Schwingung.')
      };
    }
  });

  add({
    id: 'w1_n_bcrit', topic: 'normalform', type: 'number',
    gen(R) {
      const { m, c } = massSpring(R);
      const Dt = R.pick([1, 1, 0.5, 0.1, 0.25, 2]);
      const b = 2 * Dt * Math.sqrt(c * m);
      const what = Dt === 1 ? 'den <b>aperiodischen Grenzfall</b>' : 'ein Dämpfungsmaß von <b>D = ' + fmt(Dt) + '</b>';
      return {
        prompt: 'Masse m = ' + fmt(m) + ' kg, Feder c = ' + fmt(c) + ' N/m. Welche <b>Dämpferkonstante b</b> brauchst du für ' + what + '?',
        unit: 'Ns/m', unitText: 'Ns/m', answer: b,
        explain: 'Aus D = b/(2√(c·m)) folgt b = 2D·√(c·m) = 2·' + fmt(Dt) + '·√(' + fmt(c) + '·' + fmt(m) + ') = <b>' + fmt(b, 4) + ' Ns/m</b>.'
      };
    }
  });

  add({
    id: 'w1_n_omegad', topic: 'loesung', type: 'number',
    gen(R) {
      const w = R.pick([2, 3, 4, 5, 6, 8, 10, 12, 20, 31.4]);
      const D = R.pick([0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8]);
      const wd = w * Math.sqrt(1 - D * D);
      return {
        prompt: 'Ein schwach gedämpfter Schwinger hat ω = ' + fmt(w) + ' rad/s und D = ' + fmt(D) + '.<br>Berechne die <b>gedämpfte Eigenkreisfrequenz ω_d</b>.',
        unit: 'rad/s', unitText: 'rad/s', answer: wd, tol: 0.01,
        explain: 'ω_d = ω·√(1 − D²) = ' + fmt(w) + '·√(1 − ' + fmt(D * D) + ') = <b>' + fmt(wd, 4) + ' rad/s</b>. Dämpfung macht die Schwingung etwas langsamer.'
      };
    }
  });

  add({
    id: 'w1_n_lambda', topic: 'loesung', type: 'number',
    gen(R) {
      const w = R.pick([2, 4, 5, 8, 10, 15, 20]);
      const D = R.pick([0.05, 0.1, 0.2, 0.25, 0.4, 0.5, 0.6]);
      const re = -D * w, im = w * Math.sqrt(1 - D * D);
      const askRe = R.chance(0.5);
      return {
        prompt: 'Charakteristisches Polynom: <b>λ² + ' + fmt(2 * D * w, 4) + '·λ + ' + fmt(w * w, 4) + ' = 0</b>.<br>Berechne den ' + (askRe ? '<b>Realteil</b>' : '<b>Imaginärteil (positiv)</b>') + ' der Eigenwerte λ₁,₂.',
        unit: '1/s', unitText: '1/s', answer: askRe ? re : im, tol: 0.01,
        explain: 'Vergleich mit λ² + 2Dωλ + ω² = 0: ω = ' + fmt(w) + ', D = ' + fmt(D) + '.<br>λ₁,₂ = −Dω ± iω√(1 − D²) = <b>' + fmt(re, 4) + ' ± ' + fmt(im, 4) + 'i</b>. Negativer Realteil: die Schwingung klingt ab.'
      };
    }
  });

  add({
    id: 'w1_n_D_from_lambda', topic: 'loesung', type: 'number', weight: 0.8,
    gen(R) {
      const w = R.pick([2, 4, 5, 10, 20]);
      const D = R.pick([0.1, 0.2, 0.3, 0.5, 0.6, 0.8]);
      const re = -D * w, im = w * Math.sqrt(1 - D * D);
      const reR = Number(re.toPrecision(3)), imR = Number(im.toPrecision(3));
      const wR = Math.hypot(reR, imR), DR = -reR / wR;
      return {
        prompt: 'Die Eigenwerte eines Einmassenschwingers sind <b>λ₁,₂ = ' + fmt(reR) + ' ± ' + fmt(imR) + 'i</b>.<br>Bestimme das <b>Dämpfungsmaß D</b>.',
        unit: '', unitText: '', answer: DR,
        explain: '|λ| = √(Re² + Im²) = ω = ' + fmt(wR, 4) + ' rad/s. Wegen Re λ = −Dω gilt D = −Re/ω = ' + fmt(-reR) + '/' + fmt(wR, 4) + ' = <b>' + fmt(DR, 3) + '</b>.'
      };
    }
  });

  add({
    id: 'w1_n_static', topic: 'loesung', type: 'number',
    gen(R) {
      const m = R.pick([0.2, 0.5, 1, 2, 3, 5, 10]);
      const c = R.pick([100, 200, 500, 1000, 2000, 4000, 9810]);
      const xs = m * g / c * 1000;
      return {
        prompt: 'Eine Masse m = ' + fmt(m) + ' kg hängt an einer Feder mit c = ' + fmt(c) + ' N/m (g = 9,81 m/s²).<br>Wie groß ist die <b>statische Ruhelage x_stat</b> (Partikulärlösung für g)?',
        unit: 'mm', unitText: 'mm', answer: xs,
        explain: 'Ansatz nach Art der rechten Seite x_p = C₃: ω²·C₃ = g → x_stat = g/ω² = m·g/c = ' + fmt(m) + '·9,81/' + fmt(c) + ' m = <b>' + fmt(xs, 4) + ' mm</b>.'
      };
    }
  });

  add({
    id: 'w1_n_normcoef', topic: 'normalform', type: 'number', weight: 0.8,
    gen(R) {
      const m = R.pick([2, 4, 5, 8, 10]), b = R.pick([4, 6, 10, 16, 20, 30]), c = R.pick([50, 80, 200, 320, 500, 1000]);
      const ask = R.pick(['w2', '2Dw', 'w']);
      const ans = ask === 'w2' ? c / m : ask === '2Dw' ? b / m : Math.sqrt(c / m);
      const lbl = ask === 'w2' ? 'den Faktor <b>ω²</b> vor x' : ask === '2Dw' ? 'den Faktor <b>2Dω</b> vor ẋ' : '<b>ω</b>';
      return {
        prompt: 'Bringe <b>' + fmt(m) + '·ẍ + ' + fmt(b) + '·ẋ + ' + fmt(c) + '·x = F(t)</b> in Normalform. Gib ' + lbl + ' an.',
        unit: ask === '2Dw' ? '1/s' : ask === 'w2' ? '1/s²' : 'rad/s', unitText: '', answer: ans, tol: 0.01,
        explain: 'Durch m = ' + fmt(m) + ' teilen: ẍ + ' + fmt(b / m, 4) + '·ẋ + ' + fmt(c / m, 4) + '·x = F(t)/' + fmt(m) + '. Also 2Dω = ' + fmt(b / m, 4) + ', ω² = ' + fmt(c / m, 4) + ', ω = ' + fmt(Math.sqrt(c / m), 4) + '.'
      };
    }
  });

  add({
    id: 'w1_n_scale', topic: 'normalform', type: 'number', weight: 0.7,
    gen(R) {
      const km = R.pick([1, 2, 4, 9, 0.25, 0.5]), kc = R.pick([1, 2, 4, 16, 0.25]);
      if (km === 1 && kc === 1) return this.gen(R);
      const askT = R.chance(0.4);
      const fw = Math.sqrt(kc / km);
      const desc = (km !== 1 ? 'die Masse mit dem Faktor <b>' + fmt(km) + '</b>' : '') + (km !== 1 && kc !== 1 ? ' und ' : '') + (kc !== 1 ? 'die Federsteifigkeit mit dem Faktor <b>' + fmt(kc) + '</b>' : '');
      return {
        prompt: 'Du multiplizierst ' + desc + '. Um welchen Faktor ändert sich ' + (askT ? 'die <b>Periodendauer T</b>' : 'die <b>Eigenkreisfrequenz ω</b>') + '?',
        unit: '×', unitText: '', answer: askT ? 1 / fw : fw, tol: 0.01,
        explain: 'ω = √(c/m) → Faktor √(' + fmt(kc) + '/' + fmt(km) + ') = ' + fmt(fw, 4) + (askT ? '. T = 2π/ω ändert sich mit dem Kehrwert: <b>' + fmt(1 / fw, 4) + '</b>.' : ' → <b>' + fmt(fw, 4) + '</b>.')
      };
    }
  });

  add({
    id: 'w1_n_damper', topic: 'kennlinien', type: 'number',
    gen(R) {
      const rho = R.pick([850, 870, 880, 900]);
      const AK = R.pick([8, 10, 12, 15, 20]);       // cm²
      const AB = R.pick([10, 15, 20, 25, 30, 40]);  // mm²
      const v = R.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.5]);
      const F = 0.5 * rho * Math.pow(AK * 1e-4, 3) / Math.pow(AB * 1e-6, 2) * v * v;
      return {
        prompt: 'Öldämpfer mit Bohrungen: Ölrohdichte ρ = ' + rho + ' kg/m³, Kolbenfläche A_K = ' + AK + ' cm², Gesamtfläche der Bohrungen A_B = ' + AB + ' mm², Kolbengeschwindigkeit ẋ = ' + fmt(v) + ' m/s.<br>Berechne die <b>Dämpferkraft F</b> (stationäre Strömung, Trägheit vernachlässigt).',
        unit: 'N', unitText: 'N', answer: F, tol: 0.03,
        explain: 'Kontinuität v_B = (A_K/A_B)·ẋ, Bernoulli p₁ − p₂ = ½ρv_B², F = (p₁ − p₂)·A_K:<br>F = ½·ρ·A_K³/A_B²·ẋ² = ½·' + rho + '·(' + fmt(AK * 1e-4) + ' m²)³/(' + fmt(AB * 1e-6) + ' m²)²·(' + fmt(v) + ' m/s)² = <b>' + fmt(F, 4) + ' N</b>.<br>Achtung Einheiten: cm² = 10⁻⁴ m², mm² = 10⁻⁶ m².'
      };
    }
  });

  add({
    id: 'w1_n_progspring', topic: 'kennlinien', type: 'number',
    gen(R) {
      const k = R.pick([500, 1000, 2000, 2500, 4000]);
      const a = R.pick([20, 50, 80, 100, 150, 200]) * (R.chance(0.65) ? 1 : -1);
      const x = R.pick([0.02, 0.04, 0.05, 0.06, 0.08, 0.1]);
      const askPct = R.chance(0.35);
      const F = k * x * (1 + a * x * x);
      const typ = a > 0 ? 'progressive' : 'degressive';
      if (askPct) return {
        prompt: 'Eine ' + typ + ' Feder hat die Kennlinie <b>F(x) = k·x·(1 ' + (a > 0 ? '+' : '−') + ' ' + Math.abs(a) + ' 1/m²·x²)</b>. Um wie viel Prozent weicht die Kraft bei x = ' + fmt(x * 100) + ' cm von der linearen Feder F = k·x ab? (Betrag in %)',
        unit: '%', unitText: '%', answer: Math.abs(a) * x * x * 100, tol: 0.02,
        explain: 'Relative Abweichung = |a|·x² = ' + Math.abs(a) + '·' + fmt(x) + '² = <b>' + fmt(Math.abs(a) * x * x * 100, 3) + ' %</b>. Bei kleinen Auslenkungen ist die Feder fast linear.'
      };
      return {
        prompt: 'Eine ' + typ + ' Feder: <b>F(x) = k·x·(1 ' + (a > 0 ? '+' : '−') + ' a·x²)</b> mit k = ' + k + ' N/m, a = ' + Math.abs(a) + ' 1/m². Welche <b>Kraft</b> wirkt bei x = ' + fmt(x * 100) + ' cm?',
        unit: 'N', unitText: 'N', answer: F, tol: 0.01,
        explain: 'F = ' + k + '·' + fmt(x) + '·(1 ' + (a > 0 ? '+' : '−') + ' ' + Math.abs(a) + '·' + fmt(x) + '²) = <b>' + fmt(F, 4) + ' N</b> (linear wären es ' + fmt(k * x, 4) + ' N).'
      };
    }
  });

  add({
    id: 'w1_n_lagerspiel', topic: 'kennlinien', type: 'number',
    gen(R) {
      const c = R.pick([1000, 2000, 5000, 10000]);
      const a = R.pick([1, 2, 3, 5]); // mm
      const xmm = R.pick([-3, -2, -1.5, -0.5, 0.5, 1.5, 2, 3, 4]) * a;
      const F = Math.abs(xmm) <= a ? 0 : c * (xmm - Math.sign(xmm) * a) / 1000;
      return {
        prompt: 'Ein Lager hat das Spiel <b>a = ' + a + ' mm</b> und dahinter die Steifigkeit c = ' + c + ' N/m. Welche <b>Kraft F</b> überträgt es bei der Auslenkung x = ' + fmt(xmm) + ' mm? (mit Vorzeichen)',
        unit: 'N', unitText: 'N', answer: F, tol: 0.01, absTol: 1e-6,
        explain: 'F = c(x − a) für x > a, F = 0 für |x| ≤ a, F = c(x + a) für x < −a.<br>' + (F === 0 ? '|x| ≤ a, die Lagerflächen berühren sich nicht: <b>F = 0</b>.' : 'F = ' + c + '·(' + fmt(xmm) + ' ' + (xmm > 0 ? '−' : '+') + ' ' + a + ') mm = <b>' + fmt(F, 4) + ' N</b>.')
      };
    }
  });

  add({
    id: 'w1_n_linmix', topic: 'linearitaet', type: 'number', weight: 0.8,
    gen(R) {
      const a = R.pick([2, 3, 4, 5]), q1 = R.pick([1, 2, 3, -1]), q2 = R.pick([2, 3, 4, -2]);
      const d = a * (q1 + q2) ** 2 - a * q1 * q1 - a * q2 * q2;
      return {
        prompt: 'Operator <b>Q(q) = ' + a + '·q²</b>, Eingänge q₁ = ' + q1 + ', q₂ = ' + q2 + '.<br>Berechne den Fehler, den Superposition machen würde: <b>Q(q₁ + q₂) − [Q(q₁) + Q(q₂)]</b>.',
        unit: '', unitText: '', answer: d, tol: 0.001, absTol: 1e-9,
        explain: 'Q(q₁ + q₂) = ' + a + '·(' + (q1 + q2) + ')² = ' + a * (q1 + q2) ** 2 + ', Q(q₁) + Q(q₂) = ' + (a * q1 * q1 + a * q2 * q2) + '.<br>Differenz = 2a·q₁q₂ = <b>' + d + '</b>. Der Mischterm zeigt: Q ist nicht additiv, also nichtlinear.'
      };
    }
  });

  /* =================== Multiple Choice =================== */
  const LIN_OPS = [
    { f: 'Q(q) = a·q', why: 'Multiplikation mit einer Konstanten ist homogen und additiv.' },
    { f: 'Q(q) = dq/dt', why: 'Ableiten ist linear: (αq₁ + βq₂)′ = αq₁′ + βq₂′.' },
    { f: 'Q(q) = ∫₀ᵗ q(τ) dτ', why: 'Integration ist linear.' },
    { f: 'Q(q) = m·q̈ + b·q̇ + c·q', why: 'Summe linearer Operatoren ist linear.' },
    { f: 'Q(q) = t²·q', why: 'Zeitabhängiger Faktor, aber linear in q.' },
    { f: 'Q(q) = q(t − τ₀)', why: 'Eine Zeitverschiebung ist linear.' }
  ];
  const NL_OPS = [
    { f: 'Q(q) = a·q²', why: 'Mischterm 2α₁α₂aq₁q₂ verletzt die Additivität.' },
    { f: 'Q(q) = sin q', why: 'sin(q₁ + q₂) ≠ sin q₁ + sin q₂.' },
    { f: 'Q(q) = q + 5', why: 'Affin: Q(2q) = 2q + 5 ≠ 2Q(q). Verletzt die Homogenität.' },
    { f: 'Q(q) = q·|q|', why: 'Q(2q) = 4q|q| ≠ 2Q(q).' },
    { f: 'Q(q) = √q', why: 'Nicht homogen: √(4q) = 2√q ≠ 4√q.' },
    { f: 'Q(q) = e^q', why: 'e^(q₁+q₂) = e^q₁·e^q₂, nicht die Summe.' },
    { f: 'Q(q) = q·q̇', why: 'Produkt des Zustands mit seiner Ableitung.' },
    { f: 'Q(q) = c·q·(1 + a·q²)', why: 'Progressive Federkennlinie, kubischer Term.' }
  ];
  add({
    id: 'w1_mc_linop', topic: 'linearitaet', type: 'mc', weight: 1.2,
    gen(R) {
      const askLinear = R.chance(0.5);
      const right = R.pick(askLinear ? LIN_OPS : NL_OPS);
      const wrong = R.sample(askLinear ? NL_OPS : LIN_OPS, 3);
      const t = T.makeMc(R, {
        topic: 'linearitaet',
        prompt: askLinear ? 'Welcher Operator ist <b>linear</b>?' : 'Welcher Operator ist <b>nicht linear</b>?',
        correct: right.f, wrong: wrong.map((x) => x.f)
      });
      t.explain = '<b>' + right.f + '</b>: ' + right.why + '<br><span class="muted">Die anderen: ' + wrong.map((x) => x.f + ' (' + x.why + ')').join('; ') + '</span>';
      return t;
    }
  });

  const SYS_LIN = ['ẍ + 2Dω·ẋ + ω²·x = F(t)', 'm·ẍ + b·ẋ + c·x = F(t) + m·g', 'ẍ + ω²·(1 + cos t)·x = 0', 't²·ẍ + x = sin t', 'ẋ = C(t)·x + p(t)', 'ẍ + 4·x = 7'];
  const SYS_NL = ['ẍ + x³ = 0', 'ẍ + sin x = 0', 'ẍ + ẋ·|ẋ| + x = 0', 'ẍ + x·ẋ + x = 0', 'm·ẍ + c·x·(1 + a·x²) = 0', 'ẍ + μ·sign(ẋ) + x = 0', 'ẋ = C(x)·x'];
  add({
    id: 'w1_mc_syslin', topic: 'zustandsraum', type: 'mc', weight: 1.1,
    gen(R) {
      const askLinear = R.chance(0.5);
      const right = R.pick(askLinear ? SYS_LIN : SYS_NL);
      const wrong = R.sample(askLinear ? SYS_NL : SYS_LIN, 3);
      return T.makeMc(R, {
        topic: 'zustandsraum',
        prompt: askLinear ? 'Welche Bewegungsgleichung ist <b>linear</b>?' : 'Welche Bewegungsgleichung ist <b>nichtlinear</b>?',
        correct: right, wrong,
        explain: 'Linear heißt: Zustand x und seine Ableitungen treten nur in erster Potenz auf und werden nur mit Koeffizienten multipliziert, die von t abhängen dürfen, aber nicht von x (ẋ = C(t)x + p(t), C ≠ C(x)). Konstante oder zeitabhängige rechte Seiten (F(t), m·g) stören nicht.<br>Richtig: <b>' + right + '</b>'
      });
    }
  });

  const D_CLASSES = [
    { test: (D) => D === 0, txt: 'Ungedämpfte Dauerschwingung mit konstanter Amplitude' },
    { test: (D) => D > 0 && D < 1, txt: 'Gedämpfte Schwingung, die abklingt' },
    { test: (D) => D === 1, txt: 'Aperiodischer Grenzfall: schnellste Rückkehr ohne Überschwingen' },
    { test: (D) => D > 1, txt: 'Kriechfall: langsame Rückkehr ohne Schwingung' },
    { test: (D) => D < 0, txt: 'Aufklingende Schwingung (instabil)' }
  ];
  add({
    id: 'w1_mc_Dclass', topic: 'normalform', type: 'mc', easy: true,
    gen(R) {
      const D = R.pick([0, 0.05, 0.2, 0.5, 0.8, 1, 1, 1.5, 3, -0.05]);
      const right = D_CLASSES.find((c) => c.test(D));
      const viaMbc = R.chance(0.5) && D >= 0;
      let prompt;
      if (viaMbc) {
        const m = R.pick([1, 2, 4]), w = R.pick([2, 3, 5, 10]); const c = m * w * w; const b = 2 * D * m * w;
        prompt = 'Ein Schwinger mit m = ' + m + ' kg, c = ' + fmt(c) + ' N/m und b = ' + fmt(b) + ' Ns/m wird ausgelenkt und losgelassen. Was passiert?';
      } else prompt = 'Ein Einmassenschwinger hat das Dämpfungsmaß <b>D = ' + fmt(D) + '</b>. Wie verhält er sich nach einer Auslenkung?';
      return T.makeMc(R, {
        topic: 'normalform', prompt, correct: right.txt, wrong: D_CLASSES.filter((c) => c !== right).map((c) => c.txt),
        explain: (viaMbc ? 'D = b/(2√(c·m)) = <b>' + fmt(D) + '</b>. ' : '') + 'D = 0 ungedämpft, 0 < D < 1 abklingend, D = 1 aperiodischer Grenzfall, D > 1 Kriechfall, D < 0 aufklingend.'
      });
    }
  });

  const NL_SOURCES = [
    { ex: 'Zwei schräg angeordnete lineare Federn halten eine Masse in der Ebene.', src: 'Geometrische / kinematische Beziehung' },
    { ex: 'Ein Pendel schwingt mit großem Ausschlag, die Rückstellkraft enthält sin φ.', src: 'Geometrische / kinematische Beziehung' },
    { ex: 'Ein Gummilager wird mit zunehmender Last immer steifer.', src: 'Federkennlinie (Materialverhalten)' },
    { ex: 'Eine Tellerfeder in einer Kupplung hat eine Kennlinie mit Maximum.', src: 'Federkennlinie (Materialverhalten)' },
    { ex: 'Ein Kolben drückt Öl durch kleine Bohrungen.', src: 'Dämpferkennlinie' },
    { ex: 'Bremsbelag gleitet auf der Bremsscheibe und haftet zwischendurch.', src: 'Reibkennlinie' },
    { ex: 'Ein Gelenk hat zwischen Bolzen und Bohrung etwas Luft.', src: 'Lagerspiel' }
  ];
  const SRC_NAMES = ['Geometrische / kinematische Beziehung', 'Federkennlinie (Materialverhalten)', 'Dämpferkennlinie', 'Reibkennlinie', 'Lagerspiel'];
  add({
    id: 'w1_mc_nlsource', topic: 'ursachen', type: 'mc',
    gen(R) {
      const e = R.pick(NL_SOURCES);
      return T.makeMc(R, {
        topic: 'ursachen', prompt: '<i>' + e.ex + '</i><br>Woher kommt hier die Nichtlinearität?', correct: e.src, wrong: SRC_NAMES.filter((s) => s !== e.src),
        explain: 'Quelle: <b>' + e.src + '</b>. Geometrie (1) und Kennlinien (3) sind die häufigsten Quellen von Nichtlinearitäten.'
      });
    }
  });

  add({
    id: 'w1_mc_damperscale', topic: 'kennlinien', type: 'mc', weight: 0.8,
    gen(R) {
      const v = R.pick([
        { what: 'die Kolbengeschwindigkeit ẋ verdoppelt', f: 4, why: 'F ~ ẋ² → 2² = 4' },
        { what: 'die Kolbengeschwindigkeit ẋ verdreifacht', f: 9, why: 'F ~ ẋ² → 3² = 9' },
        { what: 'die Bohrungsfläche A_B halbiert', f: 4, why: 'F ~ 1/A_B² → (1/½)² = 4' },
        { what: 'die Kolbenfläche A_K verdoppelt', f: 8, why: 'F ~ A_K³ → 2³ = 8' },
        { what: 'die Bohrungsfläche A_B verdoppelt', f: 0.25, why: 'F ~ 1/A_B² → 1/4' },
        { what: 'die Kolbengeschwindigkeit ẋ halbiert', f: 0.25, why: 'F ~ ẋ² → ¼' }
      ]);
      const opts = ['×' + fmt(v.f)].concat(R.sample([0.25, 0.5, 2, 4, 8, 9, 16].filter((x) => x !== v.f), 3).map((x) => '×' + fmt(x)));
      return T.makeMc(R, {
        topic: 'kennlinien', prompt: 'Öldämpfer mit Bohrungen, F = ½ρ(A_K³/A_B²)ẋ². Man hat ' + v.what + '. Wie ändert sich die Dämpferkraft?',
        correct: opts[0], wrong: opts.slice(1), explain: v.why + '.'
      });
    }
  });

  add({
    id: 'w1_mc_superpos', topic: 'superposition', type: 'mc',
    gen(R) {
      const q = R.pick([
        { p: 'Ein linearer Schwinger wird gleichzeitig von F₁(t) und F₂(t) angeregt. Wie bekommst du die Antwort?', c: 'Antworten auf F₁ und F₂ einzeln berechnen und addieren', w: ['Nur die größere Kraft betrachten', 'Die Antworten multiplizieren', 'Geht nur numerisch'] },
        { p: 'Für die Anfangsbedingungen x(0) = x₀ und ẋ(0) = v₀ eines linearen Schwingers gilt:', c: 'Man darf die Konstanten für (x₀, 0) und (0, v₀) getrennt bestimmen und addieren', w: ['Man muss immer beide gleichzeitig lösen', 'Nur x₀ beeinflusst die Lösung', 'Die Konstanten werden multipliziert'] },
        { p: 'Ein nichtlinearer Schwinger m·ẍ + c·x³ = F₁ + F₂. Darf man die Antworten auf F₁ und F₂ addieren?', c: 'Nein, Superposition gilt nur für lineare Systeme', w: ['Ja, immer', 'Ja, wenn F₁ = F₂', 'Ja, wenn c klein ist'] },
        { p: 'Warum lässt sich beim Ansatz Ce^(λt) der Faktor Ce^(λt) ausklammern?', c: 'Weil jeder Term der DGL linear in x ist', w: ['Weil e^(λt) nie null ist, egal welche DGL', 'Weil C immer 1 ist', 'Weil die DGL autonom ist'] }
      ]);
      return T.makeMc(R, { topic: 'superposition', prompt: q.p, correct: q.c, wrong: q.w, explain: 'Superposition (Zerlegen, Einzeln lösen, Addieren) ist die zentrale Vereinfachung, die Linearität erlaubt. Richtig: <b>' + q.c + '</b>' });
    }
  });

  add({
    id: 'w1_mc_ems', topic: 'ems', type: 'mc', easy: true,
    gen(R) {
      const q = R.pick([
        { p: 'Welche Kraft liefert der Dämpfer im linearen EMS?', c: 'F_D = b·ẋ', w: ['F_D = b·x', 'F_D = b·ẍ', 'F_D = c·ẋ'] },
        { p: 'Welche Kraft liefert die Feder im linearen EMS?', c: 'F_F = c·x', w: ['F_F = c·ẋ', 'F_F = ½c·x²', 'F_F = m·ẍ'] },
        { p: 'Wie lautet die Bewegungsgleichung des hängenden EMS mit äußerer Kraft F(t)?', c: 'm·ẍ + b·ẋ + c·x = F(t) + m·g', w: ['m·ẍ + c·ẋ + b·x = F(t)', 'm·ẋ + b·x + c = F(t) + m·g', 'm·ẍ − b·ẋ − c·x = F(t)'] },
        { p: 'Was ist die Einheit der Dämpferkonstante b?', c: 'N·s/m', w: ['N/m', 'kg', '1/s'] }
      ]);
      return T.makeMc(R, { topic: 'ems', prompt: q.p, correct: q.c, wrong: q.w, explain: 'Linearer EMS: m·ẍ + b·ẋ + c·x = F(t) + m·g. Feder c·x, Dämpfer b·ẋ (b in N·s/m).' });
    }
  });

  /* =================== Einstieg: leichte Fragen =================== */
  const BASICS = [
    { topic: 'ems', q: 'Was beschreibt ẋ beim Einmassenschwinger?', c: 'Die Geschwindigkeit der Masse', w: ['Die Beschleunigung', 'Die Auslenkung', 'Die Federkraft'] },
    { topic: 'ems', q: 'Was beschreibt ẍ?', c: 'Die Beschleunigung', w: ['Die Geschwindigkeit', 'Die Auslenkung', 'Die Dämpfung'] },
    { topic: 'ems', q: 'Wofür steht c im Einmassenschwinger?', c: 'Federsteifigkeit', w: ['Dämpferkonstante', 'Masse', 'Lichtgeschwindigkeit'] },
    { topic: 'ems', q: 'Wofür steht b im Einmassenschwinger?', c: 'Dämpferkonstante', w: ['Federsteifigkeit', 'Breite der Masse', 'Bandgeschwindigkeit'] },
    { topic: 'normalform', q: 'Welche Einheit hat die Eigenkreisfrequenz ω?', c: 'rad/s', w: ['Hz·m', 'N/m', 's'] },
    { topic: 'normalform', q: 'Wie hängen Frequenz f und Periodendauer T zusammen?', c: 'f = 1/T', w: ['f = T', 'f = 2πT', 'f = T²'] },
    { topic: 'normalform', q: 'Welcher Wert des Dämpfungsmaßes bedeutet "ungedämpft"?', c: 'D = 0', w: ['D = 1', 'D = 2', 'D = −1'] },
    { topic: 'normalform', q: 'Was ist ω = √(c/m)?', c: 'Die Eigenkreisfrequenz', w: ['Das Dämpfungsmaß', 'Die Periodendauer', 'Die Amplitude'] },
    { topic: 'linearitaet', q: 'Wie sieht die Kennlinie F(x) einer linearen Feder aus?', c: 'Eine Gerade durch den Ursprung', w: ['Eine Parabel', 'Eine Sinuskurve', 'Eine Stufe'] },
    { topic: 'superposition', q: 'Was erlaubt das Superpositionsprinzip bei linearen Systemen?', c: 'Lösungen einzelner Anregungen zu addieren', w: ['Die Masse zu verdoppeln', 'Die Dämpfung wegzulassen', 'Nichtlineare Terme zu addieren'] },
    { topic: 'kennlinien', q: 'Welche Feder wird mit größerer Auslenkung steifer?', c: 'Progressive Feder', w: ['Degressive Feder', 'Lineare Feder', 'Feder mit Lagerspiel'] },
    { topic: 'kennlinien', q: 'Welche Kraft überträgt ein Lager innerhalb seines Spiels (|x| ≤ a)?', c: 'Keine, F = 0', w: ['F = c·x', 'F = c·a', 'Die Haftkraft'] },
    { topic: 'ursachen', q: 'Was macht ein System nichtlinear?', c: 'Zum Beispiel eine gekrümmte Kennlinie oder Geometrie', w: ['Eine große Masse', 'Eine äußere Kraft F(t)', 'Ein konstantes Gewicht m·g'] },
    { topic: 'loesung', q: 'Aus welchen zwei Teilen setzt sich die Lösung x(t) einer linearen DGL zusammen?', c: 'Homogene und partikuläre Lösung', w: ['Sinus und Kosinus', 'Masse und Feder', 'Real- und Imaginärteil'] }
  ];
  add({
    id: 'w1_mc_basics', topic: 'ems', type: 'mc', easy: true, weight: 0.6,
    gen(R) {
      const b = R.weighted(BASICS, (x) => 0.3 + SQ.state.weakness(x.topic));
      return T.makeMc(R, { topic: b.topic, prompt: b.q, correct: b.c, wrong: b.w, explain: 'Richtig ist: <b>' + b.c + '</b>' });
    }
  });
  add({
    id: 'w1_n_easy', topic: 'normalform', type: 'number', easy: true, weight: 0.6,
    gen(R) {
      const v = R.pick(['fT', 'wf', 'wcm']);
      if (v === 'fT') { const T = R.pick([0.5, 0.25, 2, 4, 0.1]); return { prompt: 'Eine Schwingung hat die Periodendauer <b>T = ' + fmt(T) + ' s</b>. Wie groß ist die Frequenz f?', unit: 'Hz', unitText: 'Hz', answer: 1 / T, explain: 'f = 1/T = 1/' + fmt(T) + ' s = <b>' + fmt(1 / T) + ' Hz</b>' }; }
      if (v === 'wf') { const f = R.pick([1, 2, 5, 10, 50]); return { prompt: 'Frequenz <b>f = ' + f + ' Hz</b>. Wie groß ist die Kreisfrequenz ω? (2π darfst du als 2π eintippen)', unit: 'rad/s', unitText: 'rad/s', answer: 2 * Math.PI * f, explain: 'ω = 2π·f = <b>' + fmt(2 * Math.PI * f, 4) + ' rad/s</b>' }; }
      const w = R.pick([2, 5, 10, 20]), m = R.pick([1, 2, 4]); const c = m * w * w;
      return { prompt: 'Masse m = ' + m + ' kg, Feder c = ' + c + ' N/m. Berechne <b>ω = √(c/m)</b>.', unit: 'rad/s', unitText: 'rad/s', answer: w, explain: 'ω = √(' + c + '/' + m + ') = √' + (c / m) + ' = <b>' + w + ' rad/s</b>' };
    }
  });

  /* =================== Graphen-Duell =================== */
  function response(D, w, tEnd) {
    const f = (t, y) => [y[1], -2 * D * w * y[1] - w * w * y[0]];
    const r = P.integrate(f, [1, 0], 0, tEnd, 0.01, 100);
    return { x: r.t, y: r.y.map((s) => s[0]) };
  }
  const RESP = [
    { key: 'D0', D: () => 0, name: 'D = 0 (ungedämpft)' },
    { key: 'Dweak', D: (R) => R.pick([0.06, 0.1, 0.15]), name: '0 < D < 1 (schwach gedämpft)' },
    { key: 'D1', D: () => 1, name: 'D = 1 (aperiodischer Grenzfall)' },
    { key: 'Dbig', D: (R) => R.pick([2.5, 3, 4]), name: 'D > 1 (Kriechfall)' },
    { key: 'Dneg', D: (R) => R.pick([-0.012, -0.016, -0.02]), name: 'D < 0 (instabil)' }
  ];
  add({
    id: 'w1_g_Dresp', topic: 'normalform', type: 'graph', weight: 1.3,
    gen(R) {
      const set = R.sample(RESP, 4);
      const target = R.pick(set);
      const w = 2 * Math.PI * R.pick([0.8, 1, 1.25]);
      const plots = set.map((s) => {
        const D = s.D(R);
        return { series: [response(D, w, 5)], xr: [0, 5], yr: [-2.2, 2.2], xlabel: '', ylabel: 'x', xticks: true };
      });
      return {
        topic: 'normalform', prompt: 'Alle Schwinger starten mit x(0) = 1, ẋ(0) = 0. Welcher Verlauf gehört zu <b>' + target.name + '</b>?',
        plots, correctIndex: set.indexOf(target),
        explain: 'Ungedämpft: konstante Amplitude. 0 < D < 1: abklingende Schwingung. D = 1: schnellste Rückkehr ohne Überschwingen. D > 1: kriecht langsamer zurück. D < 0: Amplitude wächst.'
      };
    }
  });

  const SPRINGS = [
    { key: 'lin', name: 'lineare Feder', f: (x) => x },
    { key: 'prog', name: 'progressive Feder', f: (x) => x * (1 + 1.6 * x * x) },
    { key: 'deg', name: 'degressive Feder', f: (x) => x * (1 - 0.3 * x * x) },
    { key: 'spiel', name: 'Feder mit Lagerspiel', f: (x) => Math.abs(x) <= 0.4 ? 0 : (x - Math.sign(x) * 0.4) * 1.3 },
    { key: 'teller', name: 'Tellerfeder (Kennlinie mit Maximum)', f: (x) => 2.2 * x - 2.4 * x * x * x + 0.6 * Math.pow(x, 5) }
  ];
  add({
    id: 'w1_g_springs', topic: 'kennlinien', type: 'graph',
    gen(R) {
      const set = R.sample(SPRINGS.slice(0, 4).concat(R.chance(0.3) ? [SPRINGS[4]] : []), 4);
      const target = R.pick(set);
      const plots = set.map((s) => ({ series: [P.fn(s.f, -1.3, 1.3)], xr: [-1.3, 1.3], yr: [-2.2, 2.2], xlabel: 'x', ylabel: 'F' }));
      return {
        topic: 'kennlinien', prompt: 'Kraft über Weg: Welches Diagramm zeigt eine <b>' + target.name + '</b>?',
        plots, correctIndex: set.indexOf(target),
        explain: 'Linear: Gerade. Progressiv F = kx(1 + ax²): wird steiler. Degressiv: flacht ab. Lagerspiel: Totzone |x| ≤ a mit F = 0, danach Geraden (Knick, nicht stetig differenzierbar).'
      };
    }
  });

  const FRICTION = [
    { key: 'coulomb', name: 'Coulombsche Reibung mit Haftkraft (unstetig bei v = 0)',
      series: () => [{ x: [-1, 0, 0, 0, 0, 1], y: [-0.6, -0.6, -1, 1, 0.6, 0.6] }] },
    { key: 'stetig', name: '"stetig gemachte" Coulomblinie (stetig, aber nicht stetig differenzierbar)',
      series: () => [{ x: [-1, -0.06, 0.06, 1], y: [-0.6, -0.6, 0.6, 0.6] }] },
    { key: 'smooth', name: 'stetig differenzierbare Approximation mit Haftmaximum',
      series: () => [P.fn((v) => 0.6 * Math.tanh(v / 0.03) + 0.4 * (2 * v / 0.12) / (1 + (v / 0.12) ** 2), -1, 1, 300)] },
    { key: 'visk', name: 'viskose (lineare) Dämpfung',
      series: () => [P.fn((v) => 0.9 * v, -1, 1)] }
  ];
  add({
    id: 'w1_g_friction', topic: 'kennlinien', type: 'graph',
    gen(R) {
      const set = R.shuffle(FRICTION);
      const target = R.pick(set.filter((s) => s.key !== 'visk'));
      const plots = set.map((s) => ({ series: s.series(), xr: [-1, 1], yr: [-1.2, 1.2], xlabel: 'v', ylabel: 'F' }));
      return {
        topic: 'kennlinien', prompt: 'Reibkraft über Relativgeschwindigkeit: Welches Diagramm zeigt die <b>' + target.name + '</b>?',
        plots, correctIndex: set.indexOf(target),
        explain: 'Coulomb: Sprung bei v = 0 (Haftkraft F_H > Gleitkraft F_G). Stetig gemacht: steile Gerade durch 0, Knicke. Mit arctan Funktionen: glatt, aber mit Maximum (Haften) nahe v = 0.'
      };
    }
  });

  const DAMPERS = [
    { name: 'Öldämpfer mit Bohrungen (F ~ ẋ²)', f: (v) => Math.sign(v) * v * v * 1.6 },
    { name: 'linearer viskoser Dämpfer (F = b·ẋ)', f: (v) => 1.1 * v },
    { name: 'degressiver Dämpfer (F ~ √|ẋ|)', f: (v) => Math.sign(v) * Math.sqrt(Math.abs(v)) * 1.1 },
    { name: 'Coulombsche Reibung (F = F_G·sign ẋ)', f: (v) => v === 0 ? 0 : Math.sign(v) * 0.8 }
  ];
  add({
    id: 'w1_g_damper', topic: 'kennlinien', type: 'graph', weight: 0.7,
    gen(R) {
      const set = R.shuffle(DAMPERS);
      const target = R.pick(set);
      const plots = set.map((s) => ({ series: [P.fn(s.f, -1.1, 1.1, 301)], xr: [-1.1, 1.1], yr: [-2, 2], xlabel: 'ẋ', ylabel: 'F' }));
      return {
        topic: 'kennlinien', prompt: 'Welche Kennlinie gehört zu: <b>' + target.name + '</b>?',
        plots, correctIndex: set.indexOf(target),
        explain: 'Öldämpfer: Parabel (progressiv, mit Vorzeichen von ẋ). Viskos: Gerade. Degressiv: steil am Anfang, dann flach. Coulomb: Sprung bei 0, danach konstant.'
      };
    }
  });

  /* =================== Formel-Schmiede =================== */
  const FORMULAS = [
    { id: 'eom', topic: 'ems', name: 'Bewegungsgleichung des hängenden EMS mit äußerer Kraft', t: ['m·ẍ', '+', 'b·ẋ', '+', 'c·x', '=', 'F(t)', '+', 'm·g'], d: ['c·ẋ', 'b·x', 'm·ẋ', '−'] },
    { id: 'norm', topic: 'normalform', name: 'Normalform der Bewegungsgleichung', t: ['ẍ', '+', '2Dω·ẋ', '+', 'ω²·x', '=', 'F(t)/m', '+', 'g'], d: ['Dω·ẋ', 'ω·x', 'm·g', '2D·ẋ'] },
    { id: 'omega', topic: 'normalform', name: 'Eigenkreisfrequenz', t: ['ω', '=', '√(', 'c', '/', 'm', ')'], d: ['b', 'm', '2π', '·'] },
    { id: 'D', topic: 'normalform', name: 'Lehrsches Dämpfungsmaß', t: ['D', '=', 'b', '/', '(', '2', '·', '√(c·m)', ')'], d: ['√(c/m)', 'c', '4', 'm'] },
    { id: 'T', topic: 'normalform', name: 'Periodendauer', t: ['T', '=', '2π', '/', 'ω'], d: ['ω', '·', 'f', '1/2π'] },
    { id: 'wd', topic: 'loesung', name: 'Gedämpfte Eigenkreisfrequenz', t: ['ω_d', '=', 'ω', '·', '√(', '1', '−', 'D²', ')'], d: ['+', 'D', '2D', 'ω²'] },
    { id: 'charpoly', topic: 'loesung', name: 'Charakteristisches Polynom', t: ['λ²', '+', '2Dωλ', '+', 'ω²', '=', '0'], d: ['ωλ', 'Dλ', 'ω', '1'] },
    { id: 'lambda', topic: 'loesung', name: 'Eigenwerte für D < 1', t: ['λ₁,₂', '=', '−Dω', '±', 'iω', '·', '√(1 − D²)'], d: ['+Dω', '√(D² − 1)', 'ω²', 'D'] },
    { id: 'xstat', topic: 'loesung', name: 'Statische Ruhelage (Partikulärlösung für g)', t: ['x_stat', '=', 'g', '/', 'ω²'], d: ['ω', 'm', 'c', '·'] },
    { id: 'lin', topic: 'linearitaet', name: 'Definition eines linearen Operators', t: ['Q(α₁q₁ + α₂q₂)', '=', 'α₁·Q(q₁)', '+', 'α₂·Q(q₂)'], d: ['α₁²·Q(q₁)', 'Q(α₁q₁)·Q(α₂q₂)', 'α₁α₂·Q(q₁q₂)'] },
    { id: 'state', topic: 'zustandsraum', name: 'Allgemeines lineares System', t: ['ẋ', '=', 'C(t)', '·', 'x', '+', 'p(t)'], d: ['C(x)', 'x²', 'p(x)'] },
    { id: 'spring', topic: 'kennlinien', name: 'Progressive Federkennlinie', t: ['F(x)', '=', 'k', '·', 'x', '·', '(1 + a·x²)'], d: ['(1 − a·x²)', 'x²', 'a', '+'] },
    { id: 'damper', topic: 'kennlinien', name: 'Kraft des Öldämpfers mit Bohrungen', t: ['F', '=', '½', '·', 'ρ', '·', 'A_K³', '/', 'A_B²', '·', 'ẋ²'], d: ['A_K²', 'A_B³', 'ẋ', 'g'] }
  ];
  FORMULAS.forEach((F) => add({
    id: 'w1_f_' + F.id, topic: F.topic, type: 'formula', weight: 0.8,
    gen(R) {
      const extra = R.sample(F.d, Math.min(F.d.length, R.int(2, 3)));
      return {
        prompt: 'Schmiede die Formel: <b>' + F.name + '</b>',
        target: F.t, pool: R.shuffle(F.t.concat(extra)),
        explain: 'Richtig: <b>' + F.t.join(' ') + '</b>'
      };
    }
  }));

  /* =================== Simulations-Rätsel =================== */
  add({
    id: 'w1_s_grenzfall', topic: 'normalform', type: 'sim', weight: 1,
    gen(R) {
      const m = R.pick([1, 2, 4]), w = R.pick([2, 3, 4, 5]);
      const c = m * w * w, bT = 2 * m * w;
      const step = bT / 20;
      return {
        prompt: 'Die Tür soll so schnell wie möglich zufallen, <b>ohne nachzuschwingen</b>. Stelle die Dämpferkonstante b ein.<br>Gegeben: m = ' + m + ' kg, c = ' + c + ' N/m.',
        sim: {
          model: 'ems', fixed: { m, c }, x0: 1, window: 6, xmax: 1.2,
          params: [{ key: 'b', label: 'Dämpfer b', unit: 'Ns/m', min: 0, max: bT * 2.5, step, value: R.pick([step * 2, step * 45]), dec: 2 }],
          goal: (p) => {
            const D = p.b / (2 * Math.sqrt(c * m));
            if (Math.abs(D - 1) <= 0.051) return { ok: true, msg: 'D = ' + fmt(D, 3) + ', aperiodischer Grenzfall!' };
            return { ok: false, msg: 'Aktuell ist D = ' + fmt(D, 3) + (D < 1 ? '. Das schwingt noch über.' : '. Das kriecht zu langsam zurück.') };
          }
        },
        explain: 'Aperiodischer Grenzfall: D = 1, also b = 2√(c·m) = 2·√(' + c + '·' + m + ') = <b>' + fmt(bT, 4) + ' Ns/m</b>.'
      };
    }
  });

  add({
    id: 'w1_s_period', topic: 'normalform', type: 'sim',
    gen(R) {
      const m = R.pick([0.5, 1, 2]), w = R.pick([Math.PI, 2 * Math.PI, 4, 5, 3 * Math.PI / 2]);
      const cT = m * w * w, Tt = 2 * Math.PI / w;
      const step = 0.5;
      return {
        prompt: 'Stimme den Schwinger: Die <b>Periodendauer soll T = ' + fmt(Tt, 3) + ' s</b> betragen (Toleranz 3 %). Die Masse ist m = ' + m + ' kg, ungedämpft.',
        sim: {
          model: 'ems', fixed: { m, b: 0 }, x0: 1, window: 8, xmax: 1.2,
          params: [{ key: 'c', label: 'Feder c', unit: 'N/m', min: 1, max: Math.ceil(cT * 2.5), step, value: Math.max(1, Math.round(cT * R.pick([0.3, 2]))), dec: 1 }],
          goal: (p) => {
            const T = 2 * Math.PI * Math.sqrt(m / p.c);
            if (Math.abs(T - Tt) / Tt <= 0.03) return { ok: true, msg: 'T = ' + fmt(T, 3) + ' s. Perfekt gestimmt!' };
            return { ok: false, msg: 'Aktuell T = ' + fmt(T, 3) + ' s, ' + (T > Tt ? 'zu langsam: Feder steifer machen.' : 'zu schnell: Feder weicher machen.') };
          }
        },
        explain: 'T = 2π/ω = 2π√(m/c) → c = m·(2π/T)² = ' + m + '·(2π/' + fmt(Tt, 3) + ')² = <b>' + fmt(cT, 4) + ' N/m</b>.'
      };
    }
  });

  add({
    id: 'w1_s_match', topic: 'loesung', type: 'sim', weight: 1.1,
    gen(R) {
      const m = 1;
      const wT = R.pick([2 * Math.PI, 1.5 * Math.PI, Math.PI, 2.5 * Math.PI]);
      const DT = R.pick([0.05, 0.1, 0.15, 0.2]);
      const cT = m * wT * wT, bT = 2 * DT * m * wT;
      return {
        prompt: 'Die gestrichelte Kurve ist die Messung eines unbekannten Schwingers (m = 1 kg). Stelle <b>c</b> und <b>b</b> so ein, dass deine Simulation die Messung trifft. Tipp: Lies die Periodendauer ab (ω) und schätze, wie schnell die Amplitude abklingt (D).',
        sim: {
          model: 'ems', fixed: { m }, x0: 1, window: 8, xmax: 1.2, ghost: { c: cT, b: bT }, attempts: 4,
          params: [
            { key: 'c', label: 'Feder c', unit: 'N/m', min: 2, max: 70, step: 0.5, value: R.pick([10, 50]), dec: 1 },
            { key: 'b', label: 'Dämpfer b', unit: 'Ns/m', min: 0, max: 4, step: 0.05, value: R.pick([0, 2.5]), dec: 2 }
          ],
          goal: (p) => {
            const w = Math.sqrt(p.c / m), D = p.b / (2 * Math.sqrt(p.c * m));
            const okW = Math.abs(w - wT) / wT <= 0.05, okD = Math.abs(D - DT) <= 0.04;
            if (okW && okD) return { ok: true, msg: 'ω = ' + fmt(w, 3) + ', D = ' + fmt(D, 2) + '. Deckungsgleich!' };
            return { ok: false, msg: (okW ? 'Frequenz passt. ' : 'Frequenz stimmt noch nicht (' + (w > wT ? 'zu schnell' : 'zu langsam') + '). ') + (okD ? 'Dämpfung passt.' : 'Dämpfung stimmt noch nicht (' + (D > DT ? 'klingt zu schnell ab' : 'klingt zu langsam ab') + ').') };
          }
        },
        explain: 'Gesucht war ω = ' + fmt(wT, 3) + ' rad/s (T = ' + fmt(2 * Math.PI / wT, 3) + ' s) und D = ' + DT + ': c = m·ω² = <b>' + fmt(cT, 3) + ' N/m</b>, b = 2Dωm = <b>' + fmt(bT, 3) + ' Ns/m</b>. Abklingen: Amplitude fällt pro Periode um den Faktor e^(−DωT).'
      };
    }
  });

  add({
    id: 'w1_s_duffing', topic: 'kennlinien', type: 'sim', weight: 0.9,
    gen(R) {
      const w0 = 2 * Math.PI; // T0 = 1 s bei a = 0
      const prog = R.chance(0.5);
      const f = (a) => (t, y) => [y[1], -w0 * w0 * y[0] * (1 + a * y[0] * y[0])];
      return {
        prompt: 'Federkennlinie F = c·x·(1 + a·x²), Start bei x₀ = 1 m. Linear (a = 0) ist T₀ = 1 s.<br>' +
          (prog ? 'Mach die Feder so, dass die Schwingung mit dieser Amplitude <b>mindestens 15 % schneller</b> ist (T ≤ 0,85 s).'
            : 'Mach die Feder so, dass die Schwingung mit dieser Amplitude <b>mindestens 15 % langsamer</b> ist (T ≥ 1,15 s), ohne dass die Masse durchschlägt.'),
        sim: {
          model: 'ems', fixed: { m: 1, c: w0 * w0, b: 0 }, x0: 1, window: 5, xmax: 2,
          params: [{ key: 'a', label: 'Kennlinie a', unit: '1/m²', min: -1.5, max: 1.5, step: 0.05, value: 0, dec: 2 }],
          goal: (p) => {
            if (p.a <= -1) return { ok: false, msg: 'Bei a = ' + fmt(p.a) + ' wird die Federkraft bei x = 1 m null oder negativ. Die Masse schlägt durch und kommt nicht zurück!' };
            const T = P.measurePeriod(f(p.a), [1, 0], 8, 0.002);
            if (!isFinite(T)) return { ok: false, msg: 'Keine Schwingung messbar.' };
            const ok = prog ? T <= 0.85 : T >= 1.15;
            return { ok, msg: 'Gemessen T = ' + fmt(T, 3) + ' s bei a = ' + fmt(p.a) + (ok ? '.' : (prog ? '. Noch zu langsam: Feder progressiver machen (a größer).' : '. Noch zu schnell: Feder degressiver machen (a kleiner).')) };
          }
        },
        explain: prog ? 'Progressive Feder (a > 0): wird mit der Auslenkung steifer, die Frequenz steigt mit der Amplitude (etwa ω ≈ ω₀√(1 + ¾aA²)). Ab etwa a ≈ 0,5 1/m² ist T ≤ 0,85 s.'
          : 'Degressive Feder (a < 0): wird weicher, die Schwingung wird langsamer. Aber für a ≤ −1/x₀² wird die Rückstellkraft null und die Masse schlägt durch. Gute Werte liegen etwa zwischen −0,95 und −0,35.'
      };
    }
  });

  /* Generische Aufgaben (Richtig/Falsch, Quiz, Karten) aus der Datenbank */
  C.registerGeneric(SQ.inhalt.find((w) => w.id === W));
})(window.SQ);
