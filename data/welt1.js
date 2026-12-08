/*
 * Welt 1: Tal der Federn (Vorlesung 1, Lineare und nichtlineare Systeme)
 * Alle Aufgaben sind parametrisiert: Zahlen, Varianten und Antwortreihenfolge werden bei jedem Aufruf neu gewürfelt.
 * Formeln stehen in LaTeX zwischen $...$ und werden mit KaTeX gesetzt.
 *   hint    Ansatz, der über den Hilfe-Knopf (gegen Kosten) angezeigt wird
 *   explain kurze Erklärung nach der Antwort
 *   detail  optionale ausführliche Erklärung ("Genauer erklären"), sonst die Lernkarte des Themas
 */
(function (SQ) {
  const U = SQ.util, fmt = U.fmt, P = SQ.plots, C = SQ.content, T = SQ.tasks;
  const W = 1, g = 9.81;
  const add = (tpl) => C.add(Object.assign({ world: W }, tpl));
  /* Zahl für LaTeX: Komma geschützt, Zehnerpotenz gesetzt */
  const n = (x, sig) => fmt(x, sig).replace(/,/g, '{,}').replace(/·10\^(-?\d+)/, '\\cdot 10^{$1}');
  const pm = (x) => (x < 0 ? '-' : '+');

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
    boss: { name: 'Der Nichtlineare Koloss', icon: '🗿', flavor: 'Aus Lagerspiel, Reibung und progressiven Federn zusammengesetzt.' }
  };

  /* =================== Rechen-Aufgaben =================== */
  function massSpring(R) {
    const m = R.pick([0.5, 1, 1.5, 2, 2.5, 4, 5, 8, 10, 12, 20]);
    const c = R.pick([50, 80, 100, 200, 250, 400, 500, 800, 1000, 1500, 2000, 3200, 5000]);
    return { m, c, w: Math.sqrt(c / m) };
  }
  const HINT_W = 'Eigenkreisfrequenz $\\omega = \\sqrt{c/m}$, Frequenz $f = \\dfrac{\\omega}{2\\pi}$, Periodendauer $T = \\dfrac{2\\pi}{\\omega}$.';

  add({
    id: 'w1_n_omega', topic: 'normalform', type: 'number', weight: 1.2,
    gen(R) {
      const { m, c, w } = massSpring(R);
      const v = R.pick(['w', 'f', 'T']);
      const given = 'Ein ungedämpfter Einmassenschwinger hat die Masse $m = ' + n(m) + '\\,\\text{kg}$ und die Federsteifigkeit $c = ' + n(c) + '\\,\\text{N/m}$.<br>';
      const base = { hint: HINT_W, unit: v === 'w' ? 'rad/s' : v === 'f' ? 'Hz' : 's' };
      const wTxt = '$\\omega = \\sqrt{c/m} = \\sqrt{' + n(c) + '/' + n(m) + '} = ' + n(w, 4) + '\\,\\text{rad/s}$';
      if (v === 'w') return Object.assign(base, { prompt: given + 'Berechne die <b>Eigenkreisfrequenz</b> $\\omega$.', unitText: 'rad/s', answer: w, explain: wTxt });
      if (v === 'f') return Object.assign(base, { prompt: given + 'Berechne die <b>Eigenfrequenz</b> $f$.', unitText: 'Hz', answer: w / (2 * Math.PI), explain: wTxt + ', dann $f = \\dfrac{\\omega}{2\\pi} = ' + n(w / 2 / Math.PI, 4) + '\\,\\text{Hz}$' });
      return Object.assign(base, { prompt: given + 'Berechne die <b>Periodendauer</b> $T$.', unitText: 's', answer: 2 * Math.PI / w, explain: wTxt + ', dann $T = \\dfrac{2\\pi}{\\omega} = ' + n(2 * Math.PI / w, 4) + '\\,\\text{s}$' });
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
        prompt: 'Gegeben ist $m\\ddot x + b\\dot x + c\\,x = 0$ mit $m = ' + n(m) + '\\,\\text{kg}$, $b = ' + n(b) + '\\,\\text{Ns/m}$, $c = ' + n(c) + '\\,\\text{N/m}$.<br>Berechne das <b>Lehrsche Dämpfungsmaß</b> $D$.',
        unit: '', unitText: '', answer: D,
        hint: 'In der Normalform gilt $2D\\omega = \\dfrac{b}{m}$ und $\\omega = \\sqrt{c/m}$. Daraus folgt $D = \\dfrac{b}{2\\sqrt{c\\,m}}$.',
        explain: '$D = \\dfrac{b}{2\\sqrt{c\\,m}} = \\dfrac{' + n(b) + '}{2\\sqrt{' + n(c) + '\\cdot ' + n(m) + '}} = ' + n(D, 3) + '$. ' + (D < 0.999 ? 'Das System schwingt gedämpft.' : D < 1.001 ? 'Aperiodischer Grenzfall.' : 'Kriechfall, keine Schwingung.'),
        detail: '<p>Herleitung: Teile $m\\ddot x + b\\dot x + cx = 0$ durch $m$. Vergleich mit $\\ddot x + 2D\\omega\\dot x + \\omega^2 x = 0$ liefert $\\omega^2 = c/m$ und $2D\\omega = b/m$. Einsetzen: $D = \\dfrac{b}{2m\\omega} = \\dfrac{b}{2m\\sqrt{c/m}} = \\dfrac{b}{2\\sqrt{c\\,m}}$.</p>'
      };
    }
  });

  add({
    id: 'w1_n_bcrit', topic: 'normalform', type: 'number',
    gen(R) {
      const { m, c } = massSpring(R);
      const Dt = R.pick([1, 1, 0.5, 0.1, 0.25, 2]);
      const b = 2 * Dt * Math.sqrt(c * m);
      const what = Dt === 1 ? 'den <b>aperiodischen Grenzfall</b>' : 'ein Dämpfungsmaß von $D = ' + n(Dt) + '$';
      return {
        prompt: 'Masse $m = ' + n(m) + '\\,\\text{kg}$, Feder $c = ' + n(c) + '\\,\\text{N/m}$. Welche <b>Dämpferkonstante</b> $b$ brauchst du für ' + what + '?',
        unit: 'Ns/m', unitText: 'Ns/m', answer: b,
        hint: '$D = \\dfrac{b}{2\\sqrt{c\\,m}}$ nach $b$ umstellen. Aperiodischer Grenzfall heißt $D = 1$.',
        explain: '$b = 2D\\sqrt{c\\,m} = 2\\cdot ' + n(Dt) + '\\cdot\\sqrt{' + n(c) + '\\cdot ' + n(m) + '} = ' + n(b, 4) + '\\,\\text{Ns/m}$'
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
        prompt: 'Ein gedämpfter Schwinger hat $\\omega = ' + n(w) + '\\,\\text{rad/s}$ und $D = ' + n(D) + '$.<br>Berechne die <b>gedämpfte Eigenkreisfrequenz</b> $\\omega_d$.',
        unit: 'rad/s', unitText: 'rad/s', answer: wd, tol: 0.01,
        hint: 'Der Imaginärteil der Eigenwerte ist $\\omega_d = \\omega\\sqrt{1 - D^2}$.',
        explain: '$\\omega_d = \\omega\\sqrt{1-D^2} = ' + n(w) + '\\sqrt{1 - ' + n(D * D) + '} = ' + n(wd, 4) + '\\,\\text{rad/s}$. Dämpfung macht die Schwingung etwas langsamer.'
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
        prompt: 'Charakteristisches Polynom: $\\lambda^2 + ' + n(2 * D * w, 4) + '\\,\\lambda + ' + n(w * w, 4) + ' = 0$.<br>Berechne den ' + (askRe ? '<b>Realteil</b>' : '<b>Imaginärteil</b> (positiv)') + ' der Eigenwerte $\\lambda_{1,2}$.',
        unit: '1/s', unitText: '1/s', answer: askRe ? re : im, tol: 0.01,
        hint: 'Vergleiche mit $\\lambda^2 + 2D\\omega\\lambda + \\omega^2 = 0$: das letzte Glied ist $\\omega^2$, das mittlere $2D\\omega$. Dann $\\lambda_{1,2} = -D\\omega \\pm i\\,\\omega\\sqrt{1-D^2}$. Alternativ direkt die p-q-Formel.',
        explain: '$\\omega^2 = ' + n(w * w, 4) + ' \\Rightarrow \\omega = ' + n(w) + '$, $2D\\omega = ' + n(2 * D * w, 4) + ' \\Rightarrow D = ' + n(D) + '$.<br>$\\lambda_{1,2} = -D\\omega \\pm i\\omega\\sqrt{1-D^2} = ' + n(re, 4) + ' \\pm ' + n(im, 4) + '\\,i$'
      };
    }
  });

  add({
    id: 'w1_n_D_from_lambda', topic: 'loesung', type: 'number', weight: 0.8,
    gen(R) {
      const w = R.pick([2, 4, 5, 10, 20]);
      const D = R.pick([0.1, 0.2, 0.3, 0.5, 0.6, 0.8]);
      const reR = Number((-D * w).toPrecision(3)), imR = Number((w * Math.sqrt(1 - D * D)).toPrecision(3));
      const wR = Math.hypot(reR, imR), DR = -reR / wR;
      return {
        prompt: 'Die Eigenwerte eines Einmassenschwingers sind $\\lambda_{1,2} = ' + n(reR) + ' \\pm ' + n(imR) + '\\,i$.<br>Bestimme das <b>Dämpfungsmaß</b> $D$.',
        unit: '', unitText: '', answer: DR,
        hint: 'Es gilt $\\lambda_{1,2} = -D\\omega \\pm i\\,\\omega\\sqrt{1-D^2}$. Der Betrag des Eigenwerts ist $|\\lambda| = \\sqrt{\\mathrm{Re}^2 + \\mathrm{Im}^2} = \\omega$. Damit $D = -\\mathrm{Re}/\\omega$.',
        explain: '$\\omega = |\\lambda| = \\sqrt{' + n(reR) + '^2 + ' + n(imR) + '^2} = ' + n(wR, 4) + '$, $D = -\\dfrac{\\mathrm{Re}\\,\\lambda}{\\omega} = \\dfrac{' + n(-reR) + '}{' + n(wR, 4) + '} = ' + n(DR, 3) + '$',
        detail: '<p>Warum ist $|\\lambda| = \\omega$? Es gilt $\\mathrm{Re}^2 + \\mathrm{Im}^2 = D^2\\omega^2 + \\omega^2(1 - D^2) = \\omega^2$. Der Realteil allein ist $-D\\omega$, also teilt man durch $\\omega$.</p>'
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
        prompt: 'Eine Masse $m = ' + n(m) + '\\,\\text{kg}$ hängt an einer Feder mit $c = ' + n(c) + '\\,\\text{N/m}$ ($g = 9{,}81\\,\\text{m/s}^2$).<br>Wie groß ist die <b>statische Ruhelage</b> $x_{stat}$?',
        unit: 'mm', unitText: 'mm', answer: xs,
        hint: 'Partikulärlösung für die rechte Seite $g$: konstanter Ansatz ergibt $x_{stat} = \\dfrac{g}{\\omega^2} = \\dfrac{m g}{c}$. Ergebnis in mm angeben.',
        explain: '$x_{stat} = \\dfrac{m g}{c} = \\dfrac{' + n(m) + '\\cdot 9{,}81}{' + n(c) + '}\\,\\text{m} = ' + n(xs, 4) + '\\,\\text{mm}$'
      };
    }
  });

  add({
    id: 'w1_n_normcoef', topic: 'normalform', type: 'number', weight: 0.8,
    gen(R) {
      const m = R.pick([2, 4, 5, 8, 10]), b = R.pick([4, 6, 10, 16, 20, 30]), c = R.pick([50, 80, 200, 320, 500, 1000]);
      const ask = R.pick(['w2', '2Dw', 'w']);
      const ans = ask === 'w2' ? c / m : ask === '2Dw' ? b / m : Math.sqrt(c / m);
      const lbl = ask === 'w2' ? 'den Faktor $\\omega^2$ vor $x$' : ask === '2Dw' ? 'den Faktor $2D\\omega$ vor $\\dot x$' : '$\\omega$';
      return {
        prompt: 'Bringe $' + n(m) + '\\,\\ddot x + ' + n(b) + '\\,\\dot x + ' + n(c) + '\\,x = F(t)$ in Normalform. Gib ' + lbl + ' an.',
        unit: ask === '2Dw' ? '1/s' : ask === 'w2' ? '1/s²' : 'rad/s', unitText: '', answer: ans, tol: 0.01,
        hint: 'Durch den Faktor vor $\\ddot x$ teilen, dann mit $\\ddot x + 2D\\omega\\dot x + \\omega^2 x$ vergleichen.',
        explain: 'Durch $' + n(m) + '$ teilen: $\\ddot x + ' + n(b / m, 4) + '\\,\\dot x + ' + n(c / m, 4) + '\\,x = \\dots$, also $2D\\omega = ' + n(b / m, 4) + '$, $\\omega^2 = ' + n(c / m, 4) + '$, $\\omega = ' + n(Math.sqrt(c / m), 4) + '$.'
      };
    }
  });

  add({
    id: 'w1_n_scale', topic: 'normalform', type: 'number', weight: 0.7,
    gen(R) {
      let km, kc;
      do { km = R.pick([1, 2, 4, 9, 0.25, 0.5]); kc = R.pick([1, 2, 4, 16, 0.25]); } while (km === 1 && kc === 1);
      const askT = R.chance(0.4);
      const fw = Math.sqrt(kc / km);
      const desc = (km !== 1 ? 'die Masse mit dem Faktor <b>' + fmt(km) + '</b>' : '') + (km !== 1 && kc !== 1 ? ' und ' : '') + (kc !== 1 ? 'die Federsteifigkeit mit dem Faktor <b>' + fmt(kc) + '</b>' : '');
      return {
        prompt: 'Du multiplizierst ' + desc + '. Um welchen Faktor ändert sich ' + (askT ? 'die <b>Periodendauer</b> $T$' : 'die <b>Eigenkreisfrequenz</b> $\\omega$') + '?',
        unit: '×', unitText: '', answer: askT ? 1 / fw : fw, tol: 0.01,
        hint: '$\\omega = \\sqrt{c/m}$, also ändert sich $\\omega$ um $\\sqrt{\\text{Faktor}_c / \\text{Faktor}_m}$. $T = 2\\pi/\\omega$ ändert sich mit dem Kehrwert.',
        explain: '$\\omega \\sim \\sqrt{c/m}$ → Faktor $\\sqrt{' + n(kc) + '/' + n(km) + '} = ' + n(fw, 4) + '$' + (askT ? '. $T$ ändert sich mit dem Kehrwert: $' + n(1 / fw, 4) + '$' : '')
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
        prompt: 'Öldämpfer mit Bohrungen: $\\rho = ' + rho + '\\,\\text{kg/m}^3$, Kolbenfläche $A_K = ' + AK + '\\,\\text{cm}^2$, Bohrungsfläche gesamt $A_B = ' + AB + '\\,\\text{mm}^2$, Kolbengeschwindigkeit $\\dot x = ' + n(v) + '\\,\\text{m/s}$.<br>Berechne die <b>Dämpferkraft</b> $F$.',
        unit: 'N', unitText: 'N', answer: F, tol: 0.03,
        hint: '$F = \\tfrac12\\,\\rho\\,\\dfrac{A_K^3}{A_B^2}\\,\\dot x^2$. Erst in SI umrechnen: $1\\,\\text{cm}^2 = 10^{-4}\\,\\text{m}^2$, $1\\,\\text{mm}^2 = 10^{-6}\\,\\text{m}^2$.',
        explain: '$F = \\tfrac12\\cdot ' + rho + '\\cdot\\dfrac{(' + n(AK * 1e-4) + ')^3}{(' + n(AB * 1e-6) + ')^2}\\cdot ' + n(v) + '^2 = ' + n(F, 4) + '\\,\\text{N}$',
        detail: '<p>Herleitung: Kontinuität $A_K\\dot x = A_B v_B$ ergibt $v_B = \\frac{A_K}{A_B}\\dot x$. Bernoulli: $p_1 - p_2 = \\tfrac12\\rho v_B^2$. Kraft auf den Kolben $F = (p_1 - p_2)A_K = \\tfrac12\\rho\\frac{A_K^3}{A_B^2}\\dot x^2$.</p>'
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
      const law = 'F(x) = k\\,x\\,(1 ' + (a > 0 ? '+' : '-') + ' a\\,x^2)';
      if (askPct) return {
        prompt: 'Eine ' + typ + ' Feder hat die Kennlinie $' + law + '$ mit $a = ' + Math.abs(a) + '\\,\\text{1/m}^2$. Um wie viel <b>Prozent</b> weicht die Kraft bei $x = ' + n(x * 100) + '\\,\\text{cm}$ von der linearen Feder $F = kx$ ab? (Betrag)',
        unit: '%', unitText: '%', answer: Math.abs(a) * x * x * 100, tol: 0.02,
        hint: 'Teile durch $kx$: die relative Abweichung ist $a\\,x^2$. $x$ in Metern einsetzen.',
        explain: '$a\\,x^2 = ' + Math.abs(a) + '\\cdot ' + n(x) + '^2 = ' + n(Math.abs(a) * x * x * 100, 3) + '\\,\\%$. Bei kleinen Auslenkungen ist die Feder fast linear.'
      };
      return {
        prompt: 'Eine ' + typ + ' Feder: $' + law + '$ mit $k = ' + k + '\\,\\text{N/m}$, $a = ' + Math.abs(a) + '\\,\\text{1/m}^2$. Welche <b>Kraft</b> wirkt bei $x = ' + n(x * 100) + '\\,\\text{cm}$?',
        unit: 'N', unitText: 'N', answer: F, tol: 0.01,
        hint: 'Einfach einsetzen, $x$ in Metern.',
        explain: '$F = ' + k + '\\cdot ' + n(x) + '\\cdot(1 ' + (a > 0 ? '+' : '-') + ' ' + Math.abs(a) + '\\cdot ' + n(x) + '^2) = ' + n(F, 4) + '\\,\\text{N}$ (linear wären es $' + n(k * x, 4) + '\\,\\text{N}$).'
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
        prompt: 'Ein Lager hat das Spiel $a = ' + a + '\\,\\text{mm}$ und dahinter die Steifigkeit $c = ' + c + '\\,\\text{N/m}$. Welche <b>Kraft</b> $F$ überträgt es bei $x = ' + n(xmm) + '\\,\\text{mm}$? (mit Vorzeichen)',
        unit: 'N', unitText: 'N', answer: F, tol: 0.01, absTol: 1e-6,
        hint: '$F = c(x - a)$ für $x > a$, $F = 0$ für $|x| \\le a$, $F = c(x + a)$ für $x < -a$. Millimeter in Meter umrechnen.',
        explain: F === 0 ? '$|x| \\le a$: die Flächen berühren sich nicht, $F = 0$.' : '$F = ' + c + '\\cdot(' + n(xmm) + (xmm > 0 ? ' - ' : ' + ') + a + ')\\,\\text{mm} = ' + n(F, 4) + '\\,\\text{N}$'
      };
    }
  });

  add({
    id: 'w1_n_linmix', topic: 'linearitaet', type: 'number', weight: 0.8,
    gen(R) {
      const a = R.pick([2, 3, 4, 5]), q1 = R.pick([1, 2, 3, -1]), q2 = R.pick([2, 3, 4, -2]);
      const d = a * (q1 + q2) ** 2 - a * q1 * q1 - a * q2 * q2;
      return {
        prompt: 'Operator $Q(q) = ' + a + 'q^2$ mit $q_1 = ' + q1 + '$, $q_2 = ' + q2 + '$.<br>Berechne den Fehler, den Superposition machen würde: $Q(q_1 + q_2) - \\big[Q(q_1) + Q(q_2)\\big]$.',
        unit: '', unitText: '', answer: d, tol: 0.001, absTol: 1e-9,
        hint: 'Erst $q_1 + q_2$ bilden und quadrieren, dann die Einzelwerte. Allgemein bleibt der Mischterm $2a\\,q_1 q_2$ übrig.',
        explain: '$Q(q_1 + q_2) = ' + a + '\\cdot(' + (q1 + q2) + ')^2 = ' + a * (q1 + q2) ** 2 + '$, $Q(q_1) + Q(q_2) = ' + (a * q1 * q1 + a * q2 * q2) + '$. Differenz $= 2a\\,q_1q_2 = ' + d + '$. Der Mischterm zeigt: $Q$ ist nicht additiv, also nichtlinear.'
      };
    }
  });

  /* =================== Multiple Choice =================== */
  const LIN_OPS = [
    { f: '$Q(q) = a\\,q$', why: 'Multiplikation mit einer Konstanten ist homogen und additiv.' },
    { f: '$Q(q) = \\dfrac{dq}{dt}$', why: 'Ableiten ist linear.' },
    { f: '$Q(q) = \\int_0^t q(\\tau)\\,d\\tau$', why: 'Integrieren ist linear.' },
    { f: '$Q(q) = m\\ddot q + b\\dot q + c\\,q$', why: 'Summe linearer Operatoren ist linear.' },
    { f: '$Q(q) = t^2\\,q$', why: 'Zeitabhängiger Faktor, aber linear in $q$.' },
    { f: '$Q(q) = q(t - \\tau_0)$', why: 'Eine Zeitverschiebung ist linear.' }
  ];
  const NL_OPS = [
    { f: '$Q(q) = a\\,q^2$', why: 'Mischterm $2a\\,q_1q_2$ verletzt die Additivität.' },
    { f: '$Q(q) = \\sin q$', why: '$\\sin(q_1 + q_2) \\neq \\sin q_1 + \\sin q_2$.' },
    { f: '$Q(q) = q + 5$', why: 'Affin: $Q(2q) = 2q + 5 \\neq 2Q(q)$.' },
    { f: '$Q(q) = q\\,|q|$', why: '$Q(2q) = 4q|q| \\neq 2Q(q)$.' },
    { f: '$Q(q) = \\sqrt{q}$', why: 'Nicht homogen: $\\sqrt{4q} = 2\\sqrt q \\neq 4\\sqrt q$.' },
    { f: '$Q(q) = e^{q}$', why: '$e^{q_1 + q_2} = e^{q_1}e^{q_2}$, nicht die Summe.' },
    { f: '$Q(q) = q\\,\\dot q$', why: 'Produkt des Zustands mit seiner Ableitung.' },
    { f: '$Q(q) = c\\,q\\,(1 + a q^2)$', why: 'Progressive Federkennlinie, kubischer Term.' }
  ];
  add({
    id: 'w1_mc_linop', topic: 'linearitaet', type: 'mc', weight: 1.2,
    gen(R) {
      const askLinear = R.chance(0.5);
      const right = R.pick(askLinear ? LIN_OPS : NL_OPS);
      const wrong = R.sample(askLinear ? NL_OPS : LIN_OPS, 3);
      const t = T.makeMc(R, { topic: 'linearitaet', prompt: askLinear ? 'Welcher Operator ist <b>linear</b>?' : 'Welcher Operator ist <b>nicht linear</b>?', correct: right.f, wrong: wrong.map((x) => x.f) });
      t.hint = 'Prüfe: Kann man einen Faktor herausziehen, $Q(\\alpha q) = \\alpha Q(q)$, und eine Summe aufteilen, $Q(q_1 + q_2) = Q(q_1) + Q(q_2)$?';
      t.explain = right.f + ': ' + right.why;
      t.whyWrong = wrong.map((x) => x.f + ': ' + x.why);
      return t;
    }
  });

  const SYS_LIN = ['$\\ddot x + 2D\\omega\\dot x + \\omega^2 x = F(t)$', '$m\\ddot x + b\\dot x + c\\,x = F(t) + m g$', '$\\ddot x + \\omega^2(1 + \\cos t)\\,x = 0$', '$t^2\\ddot x + x = \\sin t$', '$\\dot{\\mathbf x} = \\mathbf C(t)\\mathbf x + \\mathbf p(t)$', '$\\ddot x + 4x = 7$'];
  const SYS_NL = ['$\\ddot x + x^3 = 0$', '$\\ddot x + \\sin x = 0$', '$\\ddot x + \\dot x|\\dot x| + x = 0$', '$\\ddot x + x\\dot x + x = 0$', '$m\\ddot x + c\\,x(1 + a x^2) = 0$', '$\\ddot x + \\mu\\,\\mathrm{sign}(\\dot x) + x = 0$', '$\\dot{\\mathbf x} = \\mathbf C(\\mathbf x)\\,\\mathbf x$'];
  add({
    id: 'w1_mc_syslin', topic: 'zustandsraum', type: 'mc', weight: 1.1,
    gen(R) {
      const askLinear = R.chance(0.5);
      const right = R.pick(askLinear ? SYS_LIN : SYS_NL);
      const wrong = R.sample(askLinear ? SYS_NL : SYS_LIN, 3);
      const t = T.makeMc(R, {
        topic: 'zustandsraum', prompt: askLinear ? 'Welche Bewegungsgleichung ist <b>linear</b>?' : 'Welche Bewegungsgleichung ist <b>nichtlinear</b>?', correct: right, wrong,
        explain: 'Linear heißt: $x$ und seine Ableitungen kommen nur in erster Potenz vor und werden nur mit Koeffizienten multipliziert, die von $t$ abhängen dürfen, aber nicht von $x$. Richtig: ' + right
      });
      t.hint = 'Suche nach Potenzen von $x$, Funktionen von $x$ ($\\sin x$, $|\\dot x|$) oder Produkten wie $x\\dot x$. Zeitabhängige Faktoren und rechte Seiten sind erlaubt.';
      return t;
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
        prompt = 'Ein Schwinger mit $m = ' + m + '\\,\\text{kg}$, $c = ' + n(c) + '\\,\\text{N/m}$ und $b = ' + n(b) + '\\,\\text{Ns/m}$ wird ausgelenkt und losgelassen. Was passiert?';
      } else prompt = 'Ein Einmassenschwinger hat das Dämpfungsmaß $D = ' + n(D) + '$. Wie verhält er sich nach einer Auslenkung?';
      const t = T.makeMc(R, {
        topic: 'normalform', prompt, correct: right.txt, wrong: D_CLASSES.filter((c) => c !== right).map((c) => c.txt),
        explain: (viaMbc ? '$D = \\dfrac{b}{2\\sqrt{c\\,m}} = ' + n(D) + '$. ' : '') + '$D = 0$ ungedämpft, $0 < D < 1$ abklingend, $D = 1$ aperiodischer Grenzfall, $D > 1$ Kriechfall, $D < 0$ aufklingend.'
      });
      t.hint = viaMbc ? 'Berechne zuerst $D = \\dfrac{b}{2\\sqrt{c\\,m}}$.' : 'Entscheidend ist, ob $D$ kleiner, gleich oder größer als $1$ ist (und ob es negativ ist).';
      return t;
    }
  });

  const NL_SOURCES = [
    { ex: 'Zwei schräg angeordnete lineare Federn halten eine Masse in der Ebene.', src: 'Geometrische / kinematische Beziehung' },
    { ex: 'Ein Pendel schwingt mit großem Ausschlag, die Rückstellkraft enthält $\\sin\\varphi$.', src: 'Geometrische / kinematische Beziehung' },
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
      return T.makeMc(R, { topic: 'ursachen', prompt: '<i>' + e.ex + '</i><br>Woher kommt hier die Nichtlinearität?', correct: e.src, wrong: SRC_NAMES.filter((s) => s !== e.src), explain: 'Quelle: <b>' + e.src + '</b>. Geometrie und Kennlinien sind die häufigsten Quellen.' });
    }
  });

  add({
    id: 'w1_mc_damperscale', topic: 'kennlinien', type: 'mc', weight: 0.8,
    gen(R) {
      const v = R.pick([
        { what: 'die Kolbengeschwindigkeit $\\dot x$ verdoppelt', f: 4, why: '$F \\sim \\dot x^2$ → $2^2 = 4$' },
        { what: 'die Kolbengeschwindigkeit $\\dot x$ verdreifacht', f: 9, why: '$F \\sim \\dot x^2$ → $3^2 = 9$' },
        { what: 'die Bohrungsfläche $A_B$ halbiert', f: 4, why: '$F \\sim 1/A_B^2$ → $(1/\\tfrac12)^2 = 4$' },
        { what: 'die Kolbenfläche $A_K$ verdoppelt', f: 8, why: '$F \\sim A_K^3$ → $2^3 = 8$' },
        { what: 'die Bohrungsfläche $A_B$ verdoppelt', f: 0.25, why: '$F \\sim 1/A_B^2$ → $\\tfrac14$' },
        { what: 'die Kolbengeschwindigkeit $\\dot x$ halbiert', f: 0.25, why: '$F \\sim \\dot x^2$ → $\\tfrac14$' }
      ]);
      const lab = (x) => '×' + fmt(x);
      const opts = [lab(v.f)].concat(R.sample([0.25, 0.5, 2, 4, 8, 9, 16].filter((x) => x !== v.f), 3).map(lab));
      const t = T.makeMc(R, { topic: 'kennlinien', prompt: 'Öldämpfer mit Bohrungen, $F = \\tfrac12\\rho\\dfrac{A_K^3}{A_B^2}\\dot x^2$. Man hat ' + v.what + '. Wie ändert sich die Dämpferkraft?', correct: opts[0], wrong: opts.slice(1), explain: v.why + '.' });
      t.hint = 'Schau, mit welcher Potenz die geänderte Größe in der Formel steht.';
      return t;
    }
  });

  add({
    id: 'w1_mc_superpos', topic: 'superposition', type: 'mc',
    gen(R) {
      const q = R.pick([
        { p: 'Ein linearer Schwinger wird gleichzeitig von $F_1(t)$ und $F_2(t)$ angeregt. Wie bekommst du die Antwort?', c: 'Antworten auf $F_1$ und $F_2$ einzeln berechnen und addieren',
          why: 'Das System ist linear, also gilt Superposition: Die Antwort auf eine Summe von Ursachen ist die Summe der einzelnen Antworten.',
          w: [['Nur die größere Kraft betrachten', 'Auch die kleinere Kraft erzeugt eine Antwort, die man nicht weglassen darf.'], ['Die Antworten multiplizieren', 'Bei linearen Systemen überlagern sich Wirkungen additiv, nicht multiplikativ.'], ['Geht nur numerisch', 'Gerade lineare Systeme lassen sich analytisch zerlegen und lösen.']] },
        { p: 'Für die Anfangsbedingungen $x(0) = x_0$, $\dot x(0) = v_0$ eines linearen Schwingers gilt:', c: 'Man darf die Konstanten für $(x_0, 0)$ und $(0, v_0)$ getrennt bestimmen und addieren',
          why: 'Die Integrationskonstanten hängen linear von den Anfangsbedingungen ab: $A(a_1 + a_2) = A(a_1) + A(a_2)$.',
          w: [['Man muss immer beide gleichzeitig lösen', 'Man kann, muss aber nicht: getrennt rechnen und addieren liefert dasselbe.'], ['Nur $x_0$ beeinflusst die Lösung', 'Auch die Anfangsgeschwindigkeit $v_0$ bestimmt die Lösung mit.'], ['Die Konstanten werden multipliziert', 'Die Anteile werden addiert, nicht multipliziert.']] },
        { p: 'Ein nichtlinearer Schwinger $m\ddot x + c\,x^3 = F_1 + F_2$. Darf man die Antworten auf $F_1$ und $F_2$ addieren?', c: 'Nein, Superposition gilt nur für lineare Systeme',
          why: 'Wegen $x^3$ ist $(x_1 + x_2)^3 \neq x_1^3 + x_2^3$. Die Summe der Einzelantworten erfüllt die Gleichung nicht.',
          w: [['Ja, immer', 'Superposition setzt Linearität voraus, die fehlt hier.'], ['Ja, wenn $F_1 = F_2$', 'Auch gleiche Kräfte ändern nichts am kubischen Term.'], ['Ja, wenn $c$ klein ist', 'Ein kleines $c$ macht den Fehler kleiner, aber die Regel gilt trotzdem nicht exakt.']] },
        { p: 'Warum lässt sich beim Ansatz $Ce^{\lambda t}$ der Faktor $Ce^{\lambda t}$ ausklammern?', c: 'Weil jeder Term der DGL linear in $x$ ist',
          why: 'Jeder Term enthält $x$ genau einmal (abgeleitet oder nicht). Darum steckt in jedem Term derselbe Faktor $Ce^{\lambda t}$.',
          w: [['Weil $e^{\lambda t}$ nie null ist, egal welche DGL', 'Bei $x^2$ entstünde $C^2e^{2\lambda t}$, dann klappt das Ausklammern nicht.'], ['Weil $C$ immer 1 ist', '$C$ ist beliebig und wird erst über die Anfangsbedingungen bestimmt.'], ['Weil die DGL autonom ist', 'Autonom heißt nur: keine explizite Zeit. Das reicht nicht.']] }
      ]);
      const t = T.makeMc(R, { topic: 'superposition', prompt: q.p, correct: q.c, wrong: q.w.map((x) => x[0]), explain: q.why });
      t.whyWrong = q.w.map((x) => x[0] + ': ' + x[1]);
      return t;
    }
  });

  add({
    id: 'w1_mc_ems', topic: 'ems', type: 'mc', easy: true,
    gen(R) {
      const q = R.pick([
        { p: 'Welche Kraft liefert der Dämpfer im linearen Einmassenschwinger?', c: '$F_D = b\\,\\dot x$', w: ['$F_D = b\\,x$', '$F_D = b\\,\\ddot x$', '$F_D = c\\,\\dot x$'] },
        { p: 'Welche Kraft liefert die Feder im linearen Einmassenschwinger?', c: '$F_F = c\\,x$', w: ['$F_F = c\\,\\dot x$', '$F_F = \\tfrac12 c\\,x^2$', '$F_F = m\\ddot x$'] },
        { p: 'Wie lautet die Bewegungsgleichung des hängenden EMS mit äußerer Kraft $F(t)$?', c: '$m\\ddot x + b\\dot x + c\\,x = F(t) + m g$', w: ['$m\\ddot x + c\\dot x + b\\,x = F(t)$', '$m\\dot x + b\\,x + c = F(t) + m g$', '$m\\ddot x - b\\dot x - c\\,x = F(t)$'] },
        { p: 'Was ist die Einheit der Dämpferkonstante $b$?', c: 'N·s/m', w: ['N/m', 'kg', '1/s'] }
      ]);
      return T.makeMc(R, { topic: 'ems', prompt: q.p, correct: q.c, wrong: q.w, explain: 'Linearer EMS: $m\\ddot x + b\\dot x + c\\,x = F(t) + m g$. Feder $c\\,x$, Dämpfer $b\\dot x$ ($b$ in N·s/m).' });
    }
  });

  /* =================== Einstieg: leichte Fragen =================== */
  const BASICS = [
    { topic: 'ems', q: 'Was beschreibt $\\dot x$ beim Einmassenschwinger?', why: 'Ein Punkt über der Größe bedeutet Ableitung nach der Zeit. Die zeitliche Änderung des Orts ist die Geschwindigkeit.', c: 'Die Geschwindigkeit der Masse', w: ['Die Beschleunigung', 'Die Auslenkung', 'Die Federkraft'] },
    { topic: 'ems', q: 'Was beschreibt $\\ddot x$?', why: 'Zwei Punkte heißen zweite Zeitableitung: die Änderung der Geschwindigkeit, also die Beschleunigung.', c: 'Die Beschleunigung', w: ['Die Geschwindigkeit', 'Die Auslenkung', 'Die Dämpfung'] },
    { topic: 'ems', q: 'Wofür steht $c$ im Einmassenschwinger?', why: 'Die Federkraft ist $F_F = c\,x$. $c$ sagt, wie viel Kraft pro Meter Auslenkung nötig ist (N/m).', c: 'Federsteifigkeit', w: ['Dämpferkonstante', 'Masse', 'Lichtgeschwindigkeit'] },
    { topic: 'ems', q: 'Wofür steht $b$ im Einmassenschwinger?', why: 'Die Dämpferkraft ist $F_D = b\,\dot x$. $b$ sagt, wie stark der Dämpfer pro m/s bremst (Ns/m).', c: 'Dämpferkonstante', w: ['Federsteifigkeit', 'Breite der Masse', 'Bandgeschwindigkeit'] },
    { topic: 'normalform', q: 'Welche Einheit hat die Eigenkreisfrequenz $\\omega$?', why: '$\\omega$ ist ein Winkel pro Zeit: $2\\pi$ rad pro Periode, also rad/s.', c: 'rad/s', w: ['Hz·m', 'N/m', 's'] },
    { topic: 'normalform', q: 'Wie hängen Frequenz $f$ und Periodendauer $T$ zusammen?', why: 'Die Frequenz zählt Schwingungen pro Sekunde, die Periodendauer ist die Zeit für eine. Also Kehrwerte.', c: '$f = 1/T$', w: ['$f = T$', '$f = 2\\pi T$', '$f = T^2$'] },
    { topic: 'normalform', q: 'Welcher Wert des Dämpfungsmaßes bedeutet "ungedämpft"?', why: '$D$ ist proportional zur Dämpferkonstante $b$. Ohne Dämpfer ist $b = 0$, also $D = 0$.', c: '$D = 0$', w: ['$D = 1$', '$D = 2$', '$D = -1$'] },
    { topic: 'normalform', q: 'Was ist $\\omega = \\sqrt{c/m}$?', why: 'Aus der Normalform: der Faktor vor $x$ ist $\\omega^2 = c/m$.', c: 'Die Eigenkreisfrequenz', w: ['Das Dämpfungsmaß', 'Die Periodendauer', 'Die Amplitude'] },
    { topic: 'linearitaet', q: 'Wie sieht die Kennlinie $F(x)$ einer linearen Feder aus?', why: '$F = c\,x$ ist proportional zu $x$: eine Gerade durch den Ursprung mit Steigung $c$.', c: 'Eine Gerade durch den Ursprung', w: ['Eine Parabel', 'Eine Sinuskurve', 'Eine Stufe'] },
    { topic: 'superposition', q: 'Was erlaubt das Superpositionsprinzip bei linearen Systemen?', why: 'Bei linearen Systemen ist die Antwort auf eine Summe von Ursachen die Summe der einzelnen Antworten.', c: 'Lösungen einzelner Anregungen zu addieren', w: ['Die Masse zu verdoppeln', 'Die Dämpfung wegzulassen', 'Nichtlineare Terme zu addieren'] },
    { topic: 'kennlinien', q: 'Welche Feder wird mit größerer Auslenkung steifer?', why: 'Progressiv heißt: die Kennlinie wird steiler, z.B. $F = kx(1 + ax^2)$.', c: 'Progressive Feder', w: ['Degressive Feder', 'Lineare Feder', 'Feder mit Lagerspiel'] },
    { topic: 'kennlinien', q: 'Welche Kraft überträgt ein Lager innerhalb seines Spiels ($|x| \\le a$)?', why: 'Im Spiel berühren sich die Flächen nicht, deshalb wird keine Kraft übertragen.', c: 'Keine, $F = 0$', w: ['$F = c\\,x$', '$F = c\\,a$', 'Die Haftkraft'] },
    { topic: 'ursachen', q: 'Was kann ein System nichtlinear machen?', why: 'Masse, äußere Kraft und Gewicht ändern nichts an der Linearität. Gekrümmte Kennlinien und Geometrie schon.', c: 'Eine gekrümmte Kennlinie oder die Geometrie', w: ['Eine große Masse', 'Eine äußere Kraft $F(t)$', 'Ein konstantes Gewicht $m g$'] },
    { topic: 'loesung', q: 'Aus welchen zwei Teilen setzt sich die Lösung $x(t)$ einer linearen DGL zusammen?', why: 'Homogene Lösung (freie Schwingung) plus partikuläre Lösung (Antwort auf die rechte Seite).', c: 'Homogene und partikuläre Lösung', w: ['Sinus und Kosinus', 'Masse und Feder', 'Real- und Imaginärteil'] },
    { topic: 'zustandsraum', q: 'Wann ist $\\dot{\\mathbf x} = \\mathbf C\\,\\mathbf x + \\mathbf p$ linear?', why: 'Linear heißt: die Matrix hängt nicht vom Zustand ab. Zeitabhängigkeit ist erlaubt.', c: 'Wenn $\\mathbf C$ nicht vom Zustand $\\mathbf x$ abhängt', w: ['Wenn $\\mathbf C$ nicht von $t$ abhängt', 'Wenn $\\mathbf p = 0$ ist', 'Immer'] }
  ];
  add({
    id: 'w1_mc_basics', topic: '*', type: 'mc', easy: true, weight: 0.8,
    gen(R, opts) {
      let pool = BASICS;
      if (opts && opts.topics) { const f = pool.filter((x) => opts.topics.includes(x.topic)); if (f.length) pool = f; }
      const fresh = pool.filter((x) => !C.recentItems.includes(x)); if (fresh.length) pool = fresh;
      const b = R.weighted(pool, (x) => 0.3 + SQ.state.weakness(x.topic));
      C.remember(b);
      return T.makeMc(R, { topic: b.topic, prompt: b.q, correct: b.c, wrong: b.w, explain: '<b>' + b.c + '</b>. ' + (b.why || '') });
    }
  });
  add({
    id: 'w1_n_easy', topic: 'normalform', type: 'number', easy: true, weight: 0.6,
    gen(R) {
      const v = R.pick(['fT', 'wf', 'wcm']);
      if (v === 'fT') { const Tp = R.pick([0.5, 0.25, 2, 4, 0.1]); return { prompt: 'Eine Schwingung hat die Periodendauer $T = ' + n(Tp) + '\\,\\text{s}$. Wie groß ist die <b>Frequenz</b> $f$?', unit: 'Hz', unitText: 'Hz', answer: 1 / Tp, hint: '$f = 1/T$', explain: '$f = \\dfrac{1}{T} = \\dfrac{1}{' + n(Tp) + '\\,\\text{s}} = ' + n(1 / Tp) + '\\,\\text{Hz}$' }; }
      if (v === 'wf') { const f = R.pick([1, 2, 5, 10, 50]); return { prompt: 'Frequenz $f = ' + f + '\\,\\text{Hz}$. Wie groß ist die <b>Kreisfrequenz</b> $\\omega$? (Du darfst 2π eintippen.)', unit: 'rad/s', unitText: 'rad/s', answer: 2 * Math.PI * f, hint: '$\\omega = 2\\pi f$', explain: '$\\omega = 2\\pi f = ' + n(2 * Math.PI * f, 4) + '\\,\\text{rad/s}$' }; }
      const w = R.pick([2, 5, 10, 20]), m = R.pick([1, 2, 4]); const c = m * w * w;
      return { prompt: 'Masse $m = ' + m + '\\,\\text{kg}$, Feder $c = ' + c + '\\,\\text{N/m}$. Berechne $\\omega = \\sqrt{c/m}$.', unit: 'rad/s', unitText: 'rad/s', answer: w, hint: 'Teile $c$ durch $m$ und ziehe die Wurzel.', explain: '$\\omega = \\sqrt{' + c + '/' + m + '} = \\sqrt{' + (c / m) + '} = ' + w + '\\,\\text{rad/s}$' };
    }
  });

  /* =================== Graphen-Duell =================== */
  function response(D, w, tEnd) {
    const f = (t, y) => [y[1], -2 * D * w * y[1] - w * w * y[0]];
    const r = P.integrate(f, [1, 0], 0, tEnd, 0.01, 100);
    return { x: r.t, y: r.y.map((s) => s[0]) };
  }
  const RESP = [
    { key: 'D0', D: () => 0, name: '$D = 0$ (ungedämpft)' },
    { key: 'Dweak', D: (R) => R.pick([0.06, 0.1, 0.15]), name: '$0 < D < 1$ (schwach gedämpft)' },
    { key: 'D1', D: () => 1, name: '$D = 1$ (aperiodischer Grenzfall)' },
    { key: 'Dbig', D: (R) => R.pick([2.5, 3, 4]), name: '$D > 1$ (Kriechfall)' },
    { key: 'Dneg', D: (R) => R.pick([-0.012, -0.016, -0.02]), name: '$D < 0$ (instabil)' }
  ];
  add({
    id: 'w1_g_Dresp', topic: 'normalform', type: 'graph', weight: 1.3,
    gen(R) {
      const set = R.sample(RESP, 4);
      const target = R.pick(set);
      const w = 2 * Math.PI * R.pick([0.8, 1, 1.25]);
      const plots = set.map((s) => ({ series: [response(s.D(R), w, 5)], xr: [0, 5], yr: [-2.2, 2.2], xlabel: '', ylabel: 'x', xticks: true }));
      return {
        topic: 'normalform', prompt: 'Alle Schwinger starten mit $x(0) = 1$, $\\dot x(0) = 0$. Welcher Verlauf gehört zu ' + target.name + '?',
        plots, correctIndex: set.indexOf(target),
        hint: 'Ungedämpft: Amplitude bleibt gleich. Gedämpft: wird kleiner. Grenzfall: kein Überschwingen, schnellste Rückkehr. Kriechfall: langsamer ohne Schwingen. Instabil: wird größer.',
        explain: 'Ungedämpft: konstante Amplitude. $0 < D < 1$: abklingende Schwingung. $D = 1$: schnellste Rückkehr ohne Überschwingen. $D > 1$: kriecht langsamer zurück. $D < 0$: Amplitude wächst.'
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
        hint: 'Progressiv wird mit $x$ immer steiler, degressiv flacher. Lagerspiel hat eine Zone um $x = 0$ ohne Kraft.',
        explain: 'Linear: Gerade. Progressiv $F = kx(1 + ax^2)$: wird steiler. Degressiv: flacht ab. Lagerspiel: Totzone $|x| \\le a$ mit $F = 0$, danach Geraden.'
      };
    }
  });

  const FRICTION = [
    { key: 'coulomb', name: 'Coulombsche Reibung mit Haftkraft (unstetig bei $v = 0$)', series: () => [{ x: [-1, 0, 0, 0, 0, 1], y: [-0.6, -0.6, -1, 1, 0.6, 0.6] }] },
    { key: 'stetig', name: '"stetig gemachte" Coulomblinie (stetig, aber nicht stetig differenzierbar)', series: () => [{ x: [-1, -0.06, 0.06, 1], y: [-0.6, -0.6, 0.6, 0.6] }] },
    { key: 'smooth', name: 'stetig differenzierbare Approximation mit Haftmaximum', series: () => [P.fn((v) => 0.6 * Math.tanh(v / 0.03) + 0.4 * (2 * v / 0.12) / (1 + (v / 0.12) ** 2), -1, 1, 300)] },
    { key: 'visk', name: 'viskose (lineare) Dämpfung', series: () => [P.fn((v) => 0.9 * v, -1, 1)] }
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
        hint: 'Unstetig: senkrechter Sprung bei $v = 0$. Nicht stetig differenzierbar: Knicke. Glatt: keine Ecken.',
        explain: 'Coulomb: Sprung bei $v = 0$ (Haftkraft $F_H$ größer als Gleitkraft $F_G$). Stetig gemacht: steile Gerade durch 0 mit Knicken. Mit arctan Funktionen: glatt, mit Maximum nahe $v = 0$.'
      };
    }
  });

  const DAMPERS = [
    { name: 'Öldämpfer mit Bohrungen ($F \\sim \\dot x^2$)', f: (v) => Math.sign(v) * v * v * 1.6 },
    { name: 'linearer viskoser Dämpfer ($F = b\\dot x$)', f: (v) => 1.1 * v },
    { name: 'degressiver Dämpfer ($F \\sim \\sqrt{|\\dot x|}$)', f: (v) => Math.sign(v) * Math.sqrt(Math.abs(v)) * 1.1 },
    { name: 'Coulombsche Reibung ($F = F_G\\,\\mathrm{sign}\\,\\dot x$)', f: (v) => v === 0 ? 0 : Math.sign(v) * 0.8 }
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
        hint: 'Quadratisch: flach bei kleinen Geschwindigkeiten, dann immer steiler. Wurzel: am Anfang steil, dann flach.',
        explain: 'Öldämpfer: Parabel mit Vorzeichen von $\\dot x$. Viskos: Gerade. Degressiv: steil am Anfang, dann flach. Coulomb: Sprung bei 0, danach konstant.'
      };
    }
  });

  /* =================== Formel-Schmiede =================== */
  /* Bausteine in LaTeX; reine Operatoren bleiben Text */
  const FORMULAS = [
    { id: 'eom', topic: 'ems', name: 'Bewegungsgleichung des hängenden EMS mit äußerer Kraft', t: ['m\\ddot x', '+', 'b\\dot x', '+', 'c\\,x', '=', 'F(t)', '+', 'm g'], d: ['c\\dot x', 'b\\,x', 'm\\dot x', '−'] },
    { id: 'norm', topic: 'normalform', name: 'Normalform der Bewegungsgleichung', t: ['\\ddot x', '+', '2D\\omega\\dot x', '+', '\\omega^2 x', '=', '\\frac{F(t)}{m}', '+', 'g'], d: ['D\\omega\\dot x', '\\omega\\,x', 'm g', '2D\\dot x'] },
    { id: 'omega', topic: 'normalform', name: 'Eigenkreisfrequenz', t: ['\\omega', '=', '\\sqrt{\\ }', '(', 'c', '/', 'm', ')'], d: ['b', '2\\pi', 'D'] },
    { id: 'D', topic: 'normalform', name: 'Lehrsches Dämpfungsmaß', t: ['D', '=', 'b', '/', '(', '2', '\\sqrt{c\\,m}', ')'], d: ['\\sqrt{c/m}', 'c', '4', 'm'] },
    { id: 'T', topic: 'normalform', name: 'Periodendauer', t: ['T', '=', '2\\pi', '/', '\\omega'], d: ['\\omega^2', 'f', '\\frac{1}{2\\pi}'] },
    { id: 'wd', topic: 'loesung', name: 'Gedämpfte Eigenkreisfrequenz', t: ['\\omega_d', '=', '\\omega', '\\sqrt{1 - D^2}'], d: ['\\sqrt{1 + D^2}', '\\sqrt{D^2 - 1}', '\\omega^2', 'D'] },
    { id: 'charpoly', topic: 'loesung', name: 'Charakteristisches Polynom', t: ['\\lambda^2', '+', '2D\\omega\\lambda', '+', '\\omega^2', '=', '0'], d: ['\\omega\\lambda', 'D\\lambda', '\\omega', '1'] },
    { id: 'lambda', topic: 'loesung', name: 'Eigenwerte für D < 1', t: ['\\lambda_{1,2}', '=', '-D\\omega', '\\pm', 'i\\,\\omega\\sqrt{1 - D^2}'], d: ['+D\\omega', 'i\\,\\omega\\sqrt{D^2 - 1}', '\\omega^2'] },
    { id: 'xstat', topic: 'loesung', name: 'Statische Ruhelage (Partikulärlösung für g)', t: ['x_{stat}', '=', 'g', '/', '\\omega^2'], d: ['\\omega', 'm', 'c'] },
    { id: 'lin', topic: 'linearitaet', name: 'Definition eines linearen Operators', t: ['Q(\\alpha_1 q_1 + \\alpha_2 q_2)', '=', '\\alpha_1 Q(q_1)', '+', '\\alpha_2 Q(q_2)'], d: ['\\alpha_1^2 Q(q_1)', 'Q(\\alpha_1 q_1)\\,Q(\\alpha_2 q_2)', '\\alpha_1\\alpha_2 Q(q_1 q_2)'] },
    { id: 'state', topic: 'zustandsraum', name: 'Allgemeines lineares System', t: ['\\dot{\\mathbf x}', '=', '\\mathbf C(t)\\,\\mathbf x', '+', '\\mathbf p(t)'], d: ['\\mathbf C(\\mathbf x)\\,\\mathbf x', '\\mathbf x^2', '\\mathbf p(\\mathbf x)'] },
    { id: 'spring', topic: 'kennlinien', name: 'Progressive Federkennlinie', t: ['F(x)', '=', 'k\\,x', '(1 + a x^2)'], d: ['(1 - a x^2)', 'x^2', 'k\\,x^3'] },
    { id: 'damper', topic: 'kennlinien', name: 'Kraft des Öldämpfers mit Bohrungen', t: ['F', '=', '\\tfrac12\\rho', '\\frac{A_K^3}{A_B^2}', '\\dot x^2'], d: ['\\frac{A_K^2}{A_B^3}', '\\dot x', 'g'] }
  ];
  FORMULAS.forEach((F) => add({
    id: 'w1_f_' + F.id, topic: F.topic, type: 'formula', weight: 0.8,
    gen(R) {
      const extra = R.sample(F.d, Math.min(F.d.length, R.int(2, 3)));
      return {
        prompt: 'Schmiede die Formel: <b>' + F.name + '</b>',
        target: F.t, pool: R.shuffle(F.t.concat(extra)),
        hint: 'Die Formel lautet: $' + F.t.join(' ').replace(/−/g, '-') + '$',
        explain: 'Richtig: $' + F.t.join(' ').replace(/−/g, '-') + '$'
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
        prompt: 'Die Tür soll so schnell wie möglich zufallen, <b>ohne nachzuschwingen</b>. Stelle die Dämpferkonstante $b$ ein.<br>Gegeben: $m = ' + m + '\\,\\text{kg}$, $c = ' + c + '\\,\\text{N/m}$.',
        hint: 'Gesucht ist der aperiodische Grenzfall $D = 1$, also $b = 2\\sqrt{c\\,m}$.',
        sim: {
          model: 'ems', fixed: { m, c }, x0: 1, window: 6, xmax: 1.2,
          params: [{ key: 'b', label: 'Dämpfer b', unit: 'Ns/m', min: 0, max: bT * 2.5, step, value: R.pick([step * 2, step * 45]), dec: 2 }],
          goal: (p) => {
            const D = p.b / (2 * Math.sqrt(c * m));
            if (Math.abs(D - 1) <= 0.051) return { ok: true, msg: 'D = ' + fmt(D, 3) + ', aperiodischer Grenzfall!' };
            return { ok: false, msg: 'Aktuell ist D = ' + fmt(D, 3) + (D < 1 ? '. Das schwingt noch über.' : '. Das kriecht zu langsam zurück.') };
          }
        },
        explain: 'Aperiodischer Grenzfall: $D = 1$, also $b = 2\\sqrt{c\\,m} = 2\\sqrt{' + c + '\\cdot ' + m + '} = ' + n(bT, 4) + '\\,\\text{Ns/m}$.'
      };
    }
  });

  add({
    id: 'w1_s_period', topic: 'normalform', type: 'sim',
    gen(R) {
      const m = R.pick([0.5, 1, 2]), w = R.pick([Math.PI, 2 * Math.PI, 4, 5, 3 * Math.PI / 2]);
      const cT = m * w * w, Tt = 2 * Math.PI / w;
      return {
        prompt: 'Stimme den Schwinger: Die <b>Periodendauer</b> soll $T = ' + n(Tt, 3) + '\\,\\text{s}$ betragen (Toleranz 3 %). Die Masse ist $m = ' + n(m) + '\\,\\text{kg}$, ungedämpft.',
        hint: '$T = 2\\pi\\sqrt{m/c}$, umgestellt $c = m\\left(\\dfrac{2\\pi}{T}\\right)^2$.',
        sim: {
          model: 'ems', fixed: { m, b: 0 }, x0: 1, window: 8, xmax: 1.2,
          params: [{ key: 'c', label: 'Feder c', unit: 'N/m', min: 1, max: Math.ceil(cT * 2.5), step: 0.5, value: Math.max(1, Math.round(cT * R.pick([0.3, 2]))), dec: 1 }],
          goal: (p) => {
            const Tn = 2 * Math.PI * Math.sqrt(m / p.c);
            if (Math.abs(Tn - Tt) / Tt <= 0.03) return { ok: true, msg: 'T = ' + fmt(Tn, 3) + ' s. Perfekt gestimmt!' };
            return { ok: false, msg: 'Aktuell T = ' + fmt(Tn, 3) + ' s, ' + (Tn > Tt ? 'zu langsam: Feder steifer machen.' : 'zu schnell: Feder weicher machen.') };
          }
        },
        explain: '$c = m\\left(\\dfrac{2\\pi}{T}\\right)^2 = ' + n(m) + '\\cdot\\left(\\dfrac{2\\pi}{' + n(Tt, 3) + '}\\right)^2 = ' + n(cT, 4) + '\\,\\text{N/m}$'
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
        prompt: 'Die gestrichelte Kurve ist die Messung eines unbekannten Schwingers ($m = 1\\,\\text{kg}$). Stelle $c$ und $b$ so ein, dass deine Simulation die Messung trifft.',
        hint: 'Lies die Periodendauer $T$ an der Zeitachse ab: $\\omega = 2\\pi/T$, $c = m\\omega^2$. Schätze dann $D$ aus dem Abklingen: Die Amplitude fällt pro Periode etwa um den Faktor $e^{-D\\omega T} = e^{-2\\pi D}$. Dann $b = 2D\\omega m$.',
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
        explain: 'Gesucht: $\\omega = ' + n(wT, 3) + '$ ($T = ' + n(2 * Math.PI / wT, 3) + '\\,\\text{s}$), $D = ' + n(DT) + '$. Also $c = m\\omega^2 = ' + n(cT, 3) + '\\,\\text{N/m}$, $b = 2D\\omega m = ' + n(bT, 3) + '\\,\\text{Ns/m}$.'
      };
    }
  });

  add({
    id: 'w1_s_duffing', topic: 'kennlinien', type: 'sim', weight: 0.9,
    gen(R) {
      const w0 = 2 * Math.PI;
      const prog = R.chance(0.5);
      const f = (a) => (t, y) => [y[1], -w0 * w0 * y[0] * (1 + a * y[0] * y[0])];
      return {
        prompt: 'Federkennlinie $F = c\\,x\\,(1 + a\\,x^2)$, Start bei $x_0 = 1\\,\\text{m}$. Linear ($a = 0$) ist $T_0 = 1\\,\\text{s}$.<br>' +
          (prog ? 'Mach die Feder so, dass die Schwingung <b>mindestens 15 % schneller</b> ist ($T \\le 0{,}85\\,\\text{s}$).'
            : 'Mach die Feder so, dass die Schwingung <b>mindestens 15 % langsamer</b> ist ($T \\ge 1{,}15\\,\\text{s}$), ohne dass die Masse durchschlägt.'),
        hint: prog ? 'Schneller heißt steifer: progressive Feder, $a > 0$. Näherung: $\\omega \\approx \\omega_0\\sqrt{1 + \\tfrac34 a A^2}$.' : 'Langsamer heißt weicher: degressive Feder, $a < 0$. Aber bei $a \\le -1$ wird die Kraft bei $x = 1$ null.',
        sim: {
          model: 'ems', fixed: { m: 1, c: w0 * w0, b: 0 }, x0: 1, window: 5, xmax: 2,
          params: [{ key: 'a', label: 'Kennlinie a', unit: '1/m²', min: -1.5, max: 1.5, step: 0.05, value: 0, dec: 2 }],
          goal: (p) => {
            if (p.a <= -1) return { ok: false, msg: 'Bei a = ' + fmt(p.a) + ' wird die Federkraft bei x = 1 m null oder negativ. Die Masse schlägt durch und kommt nicht zurück!' };
            const Tn = P.measurePeriod(f(p.a), [1, 0], 8, 0.002);
            if (!isFinite(Tn)) return { ok: false, msg: 'Keine Schwingung messbar.' };
            const ok = prog ? Tn <= 0.85 : Tn >= 1.15;
            return { ok, msg: 'Gemessen T = ' + fmt(Tn, 3) + ' s bei a = ' + fmt(p.a) + (ok ? '.' : (prog ? '. Noch zu langsam: Feder progressiver machen (a größer).' : '. Noch zu schnell: Feder degressiver machen (a kleiner).')) };
          }
        },
        explain: prog ? 'Progressive Feder ($a > 0$) wird mit der Auslenkung steifer, die Frequenz steigt mit der Amplitude. Ab etwa $a \\approx 0{,}5$ ist $T \\le 0{,}85\\,\\text{s}$.'
          : 'Degressive Feder ($a < 0$) wird weicher, die Schwingung langsamer. Für $a \\le -1/x_0^2$ wird die Rückstellkraft null und die Masse schlägt durch. Gute Werte liegen etwa zwischen $-0{,}95$ und $-0{,}35$.'
      };
    }
  });

  /* =================== Mehrstufige Aufgaben (Golems) =================== */
  SQ.enemies[W].elite.push({ name: 'Schwinger-Golem', icon: '🗿', look: { kind: 'golem', c: '#8a9a7a' }, flavor: 'Jeder Rechenschritt bricht ein Stück ab.' });
  add({
    id: 'w1_c_ems', topic: 'loesung', type: 'chain',
    gen(R) {
      const m = R.pick([1, 2, 4]), w = R.pick([4, 5, 10, 20]), D = R.pick([0.1, 0.2, 0.3, 0.5]);
      const c = m * w * w, b = 2 * D * m * w, wd = w * Math.sqrt(1 - D * D);
      return {
        intro: 'Einmassenschwinger $m\ddot x + b\dot x + c\,x = 0$ mit $m = ' + m + '\,\text{kg}$, $b = ' + n(b) + '\,\text{Ns/m}$, $c = ' + c + '\,\text{N/m}$.',
        steps: [
          { prompt: 'Eigenkreisfrequenz $\omega$', answer: w, unit: 'rad/s', hint: '$\omega = \sqrt{c/m}$', explain: '$\omega = \sqrt{' + c + '/' + m + '} = ' + w + '$' },
          { prompt: 'Dämpfungsmaß $D$', answer: D, unit: '', hint: '$D = \dfrac{b}{2\sqrt{c\,m}}$', explain: '$D = ' + n(D) + '$' },
          { prompt: 'Gedämpfte Eigenkreisfrequenz $\omega_d$', answer: wd, unit: 'rad/s', hint: '$\omega_d = \omega\sqrt{1-D^2}$', explain: '$\omega_d = ' + n(wd, 4) + '$' },
          { prompt: 'Realteil der Eigenwerte', answer: -D * w, unit: '1/s', hint: '$\mathrm{Re}\,\lambda = -D\omega$', explain: '$\mathrm{Re}\,\lambda = ' + n(-D * w, 4) + '$' }
        ]
      };
    }
  });
  add({
    id: 'w1_c_hang', topic: 'normalform', type: 'chain',
    gen(R) {
      const m = R.pick([0.5, 1, 2, 5]), c = R.pick([200, 500, 800, 2000]);
      const w = Math.sqrt(c / m), xs = m * 9.81 / c * 1000;
      return {
        intro: 'Eine Masse $m = ' + n(m) + '\,\text{kg}$ hängt ungedämpft an einer Feder mit $c = ' + c + '\,\text{N/m}$ ($g = 9{,}81\,\text{m/s}^2$).',
        steps: [
          { prompt: 'Statische Ruhelage $x_{stat}$ in mm', answer: xs, unit: 'mm', hint: '$x_{stat} = m g / c$, dann in mm umrechnen', explain: '$x_{stat} = ' + n(xs, 4) + '\,\text{mm}$' },
          { prompt: 'Eigenkreisfrequenz $\omega$', answer: w, unit: 'rad/s', hint: '$\omega = \sqrt{c/m}$', explain: '$\omega = ' + n(w, 4) + '$' },
          { prompt: 'Frequenz $f$', answer: w / 2 / Math.PI, unit: 'Hz', hint: '$f = \omega/(2\pi)$', explain: '$f = ' + n(w / 2 / Math.PI, 4) + '\,\text{Hz}$' }
        ]
      };
    }
  });

  /* Generische Aufgaben (Richtig/Falsch, Quiz, Karten, Mehrfachauswahl) aus der Datenbank */
  C.registerGeneric(SQ.inhalt.find((w) => w.id === W));
})(window.SQ);
