/* Darstellung und Auswertung der Aufgabentypen */
(function (SQ) {
  const U = SQ.util, el = U.el, P = SQ.plots;
  const T = SQ.tasks = {};

  T.typeNames = {
    mc: 'Kampf-Quiz', tf: 'Richtig oder Falsch', number: 'Rechen-Angriff', formula: 'Formel-Schmiede',
    graph: 'Graphen-Duell', sim: 'Simulations-Rätsel', card: 'Karteikarte'
  };
  T.typeIcons = { mc: '⚔️', tf: '⚖️', number: '🧮', formula: '⚒️', graph: '📈', sim: '🔧', card: '🃏', ms: '☑️' };
  T.typeNames.ms = 'Mehrfachauswahl';
  T.typeNames.pick = 'Diagramm-Klick'; T.typeIcons.pick = '🎯';

  /* Hilfsfunktion: Multiple Choice aus richtiger Antwort und Ablenkern */
  T.makeMc = function (R, o) {
    const wrong = R.shuffle(o.wrong.filter((w) => w !== o.correct)).slice(0, o.n ? o.n - 1 : 3);
    const options = R.shuffle([o.correct].concat(wrong));
    return { type: 'mc', topic: o.topic, prompt: o.prompt, options, correctIndex: options.indexOf(o.correct), explain: o.explain, figure: o.figure };
  };

  function header(task, root) {
    root.appendChild(el('div', { class: 'task-prompt', html: task.prompt }));
    if (task.figure) {
      const cv = el('canvas', { class: 'task-figure' });
      root.appendChild(cv);
      requestAnimationFrame(() => P.draw(cv, task.figure));
    }
  }

  /* ---------- Multiple Choice ---------- */
  function renderMc(root, task, ctx) {
    header(task, root);
    const list = el('div', { class: 'mc-options' });
    let done = false;
    const btns = task.options.map((opt, i) => {
      const b = el('button', { class: 'mc-opt', html: '<span class="key">' + 'ABCD'[i] + '</span><span>' + opt + '</span>' });
      b.addEventListener('click', () => {
        if (done) return; done = true;
        const ok = i === task.correctIndex;
        b.classList.add(ok ? 'right' : 'wrong');
        btns[task.correctIndex].classList.add('right');
        btns.forEach((x) => x.disabled = true);
        const jt = root.querySelector('.joker'); if (jt) jt.remove();
        ctx.onAnswer({ correct: ok, score: ok ? 1 : 0, given: opt });
      });
      return b;
    });
    btns.forEach((b) => list.appendChild(b));
    root.appendChild(list);
    if (ctx.fifty && ctx.fifty() > 0) {
      const j = el('button', { class: 'btn small joker', html: '🎲 Joker 50:50 (' + ctx.fifty() + ')' });
      j.addEventListener('click', () => {
        if (done || !ctx.useFifty()) return;
        const wrong = btns.map((b, i) => i).filter((i) => i !== task.correctIndex);
        U.R.shuffle(wrong).slice(0, Math.max(1, wrong.length - 1)).forEach((i) => { btns[i].disabled = true; btns[i].classList.add('gone'); });
        j.remove();
      });
      root.appendChild(el('div', { class: 'task-tools' }, j));
    }
    const keyHandler = (e) => {
      if (done || !document.body.contains(list)) { document.removeEventListener('keydown', keyHandler); return; }
      const idx = 'abcd1234'.indexOf(e.key.toLowerCase()) % 4;
      if (idx >= 0 && btns[idx] && !btns[idx].disabled) btns[idx].click();
    };
    document.addEventListener('keydown', keyHandler);
  }

  /* ---------- Richtig / Falsch ---------- */
  function renderTf(root, task, ctx) {
    header(task, root);
    const marks = task.items.map(() => null);
    const rows = task.items.map((it, i) => {
      const r = el('button', { class: 'tf-btn', text: 'r' }), f = el('button', { class: 'tf-btn', text: 'f' });
      const set = (v) => { marks[i] = v; r.classList.toggle('on', v === true); f.classList.toggle('on', v === false); submit.disabled = marks.some((m) => m === null); };
      r.addEventListener('click', () => set(true)); f.addEventListener('click', () => set(false));
      const row = el('div', { class: 'tf-row' }, el('div', { class: 'tf-text', html: it.text }), el('div', { class: 'tf-pair' }, r, f));
      row._r = r; row._f = f;
      return row;
    });
    const box = el('div', { class: 'tf-list' }, rows);
    const submit = el('button', { class: 'btn primary', text: 'Abgeben', disabled: true });
    submit.addEventListener('click', () => {
      submit.disabled = true;
      let right = 0;
      const parts = task.items.map((it, i) => {
        const ok = marks[i] === it.correct;
        if (ok) right++;
        rows[i].classList.add(ok ? 'right' : 'wrong');
        rows[i]._r.disabled = rows[i]._f.disabled = true;
        (it.correct ? rows[i]._r : rows[i]._f).classList.add('truth');
        return { topic: it.topic, correct: ok };
      });
      ctx.onAnswer({ correct: right === task.items.length, score: right / task.items.length, parts, given: right + ' von ' + task.items.length + ' richtig' });
    });
    root.appendChild(box);
    root.appendChild(el('div', { class: 'task-tools' }, submit));
  }

  /* ---------- Zahleneingabe ---------- */
  function renderNumber(root, task, ctx) {
    header(task, root);
    const inp = el('input', { class: 'num-input', type: 'text', inputmode: 'decimal', placeholder: 'Ergebnis', autocomplete: 'off' });
    const unit = el('span', { class: 'unit', html: task.unit || '' });
    const go = el('button', { class: 'btn primary', text: 'Angreifen' });
    const live = el('div', { class: 'num-live muted' });
    inp.addEventListener('input', () => {
      const v = U.parseNum(inp.value);
      live.textContent = inp.value.trim() ? (isFinite(v) ? '= ' + U.fmt(v, 5) : 'nicht lesbar') : '';
    });
    const submit = () => {
      const v = U.parseNum(inp.value);
      if (!isFinite(v)) { U.shake(inp); live.textContent = 'Bitte eine Zahl eingeben (Komma oder Punkt, π, √ erlaubt)'; return; }
      inp.disabled = true; go.disabled = true;
      const ok = U.close(v, task.answer, task.tol === undefined ? 0.02 : task.tol, task.absTol);
      inp.classList.add(ok ? 'right' : 'wrong');
      ctx.onAnswer({ correct: ok, score: ok ? 1 : 0, given: U.fmt(v, 4), expected: U.fmt(task.answer, 4) + (task.unitText ? ' ' + task.unitText : '') });
    };
    go.addEventListener('click', submit);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
    root.appendChild(el('div', { class: 'num-row' }, inp, unit, go));
    root.appendChild(live);
    root.appendChild(el('div', { class: 'muted small', text: 'Toleranz ±' + Math.round((task.tol === undefined ? 0.02 : task.tol) * 100) + ' %. Rechne ruhig mit Taschenrechner und Zettel.' }));
    setTimeout(() => inp.focus(), 50);
  }

  /* ---------- Formel-Schmiede ---------- */
  function splitTerms(tokens) {
    // teilt eine Seite an + und − (Klammertiefe 0), Vorzeichen bleibt am Term
    const terms = []; let cur = ''; let depth = 0;
    for (const tk of tokens) {
      const opens = (tk.match(/\(/g) || []).length, closes = (tk.match(/\)/g) || []).length;
      if (depth === 0 && (tk === '+' || tk === '−' || tk === '-')) {
        if (cur) terms.push(cur);
        cur = tk === '+' ? '' : '−';
        continue;
      }
      cur += tk; depth += opens - closes;
    }
    if (cur) terms.push(cur);
    return terms.sort().join(' + ');
  }
  T.normalizeFormula = function (tokens) {
    // Malpunkte sind optional: "ω √(1−D²)" und "ω · √(1−D²)" gelten als gleich
    tokens = tokens.filter((t) => !/^(·|\*|\\cdot)$/.test(t));
    const sides = []; let cur = [];
    for (const tk of tokens) { if (tk === '=') { sides.push(cur); cur = []; } else cur.push(tk); }
    sides.push(cur);
    const norm = sides.map(splitTerms);
    if (norm.length === 2) norm.sort();
    return norm.join(' = ');
  };
  function renderFormula(root, task, ctx) {
    header(task, root);
    const slot = el('div', { class: 'forge-slot' });
    const pool = el('div', { class: 'forge-pool' });
    const placed = [];
    const empty = el('span', { class: 'muted', text: 'Klicke die Bausteine in der richtigen Reihenfolge an …' });
    const refresh = () => {
      U.clear(slot);
      if (!placed.length) slot.appendChild(empty);
      placed.forEach((p) => slot.appendChild(p.node));
      go.disabled = !placed.length;
    };
    const tokens = task.pool.map((txt) => {
      const node = el('button', { class: 'token', html: /^[=+−\-/·()]$/.test(txt) ? txt : '$' + txt + '$' });
      const o = { txt, node, used: false };
      node.addEventListener('click', () => {
        if (o.locked) return;
        if (!o.used) { o.used = true; placed.push(o); node.classList.add('placed'); }
        else { o.used = false; placed.splice(placed.indexOf(o), 1); node.classList.remove('placed'); pool.appendChild(node); }
        rebuildPool(); refresh();
      });
      return o;
    });
    const rebuildPool = () => { U.clear(pool); tokens.filter((t) => !t.used).forEach((t) => pool.appendChild(t.node)); };
    const go = el('button', { class: 'btn primary', text: 'Schmieden' });
    const reset = el('button', { class: 'btn small', text: 'Zurücksetzen' });
    reset.addEventListener('click', () => { tokens.forEach((t) => { t.used = false; t.node.classList.remove('placed'); }); placed.length = 0; rebuildPool(); refresh(); });
    go.addEventListener('click', () => {
      const seq = placed.map((p) => p.txt);
      const given = T.normalizeFormula(seq);
      const targets = [task.target].concat(task.alts || []).map(T.normalizeFormula);
      const ok = targets.includes(given);
      tokens.forEach((t) => t.locked = true); go.disabled = true; reset.disabled = true;
      slot.classList.add(ok ? 'right' : 'wrong');
      ctx.onAnswer({ correct: ok, score: ok ? 1 : 0, given: seq.join(' '), expected: task.target.join(' ') });
    });
    rebuildPool(); refresh();
    root.appendChild(slot);
    root.appendChild(pool);
    root.appendChild(el('div', { class: 'task-tools' }, reset, go));
    root.appendChild(el('div', { class: 'muted small', text: 'Summanden dürfen vertauscht werden. Einen gesetzten Baustein klickst du an, um ihn zurückzulegen. Nicht alle Bausteine werden gebraucht.' }));
  }

  /* ---------- Graphen-Duell ---------- */
  function renderGraph(root, task, ctx) {
    header(task, root);
    const grid = el('div', { class: 'graph-grid n' + task.plots.length });
    let done = false;
    const cells = task.plots.map((spec, i) => {
      const cv = el('canvas', { class: 'graph-canvas' });
      const cell = el('button', { class: 'graph-cell' }, el('div', { class: 'graph-label', text: 'ABCD'[i] }), cv);
      cell.addEventListener('click', () => {
        if (done) return; done = true;
        const ok = i === task.correctIndex;
        cell.classList.add(ok ? 'right' : 'wrong');
        cells[task.correctIndex].cell.classList.add('right');
        ctx.onAnswer({ correct: ok, score: ok ? 1 : 0, given: 'ABCD'[i], expected: 'ABCD'[task.correctIndex] });
      });
      grid.appendChild(cell);
      return { cell, cv, spec };
    });
    root.appendChild(grid);
    requestAnimationFrame(() => cells.forEach((c) => P.draw(c.cv, c.spec)));
  }

  /* ---------- Simulations-Rätsel ---------- */
  const MODELS = {
    // linearer EMS mit optional nichtlinearer Feder: m ẍ + b ẋ + c x (1 + a x²) = 0
    ems: (p) => (t, y) => [y[1], (-(p.b || 0) * y[1] - p.c * y[0] * (1 + (p.a || 0) * y[0] * y[0])) / p.m],
    // allgemeine konservative Kraft: x'' + f(x) + b x' = 0
    force: (p) => (t, y) => [y[1], -p.f(y[0]) - (p.b || 0) * y[1]],
    // Volterra-Lotka: y = [Beute, Räuber]
    vl: (p) => (t, y) => [p.al * y[0] - p.be * y[0] * y[1], -p.ga * y[1] + p.de * y[0] * y[1]],
    // lineares 2x2 System x' = J x
    lin2: (p) => (t, y) => [p.j11 * y[0] + p.j12 * y[1], p.j21 * y[0] + p.j22 * y[1]],
    // Rayleigh: x'' - 2D(1 - a² x'²) x' + x = 0
    rayleigh: (p) => (t, y) => [y[1], 2 * p.D * (1 - p.a * p.a * y[1] * y[1]) * y[1] - y[0]],
    // Reibschwinger mit fallender Kennlinie: m x'' + b x' + c x = -R(x' - v)
    friction: (p) => (t, y) => { const vr = y[1] - p.v; const Rf = p.N * Math.tanh(vr / 0.02) * (p.mc + p.dm * Math.exp(-Math.abs(vr) / p.vs)); return [y[1], (-p.b * y[1] - p.c * y[0] - Rf) / p.m]; },
    // Mathieu: x'' + (lambda + gamma cos t) x = 0
    mathieu: (p) => (t, y) => [y[1], -(p.la + p.ga * Math.cos(t)) * y[0]]
  };
  T.models = MODELS;
  function drawSpringScene(cv, x, scale, p) {
    const dpr = window.devicePixelRatio || 1;
    const W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const wallX = 18, rest = W * 0.55, bw = 54, bh = 46;
    const bx = U.clamp(rest + x * scale, wallX + 30, W - bw - 6);
    const cy1 = H * 0.36, cy2 = H * 0.68;
    // Boden und Wand
    g.fillStyle = '#3a3f5c'; g.fillRect(0, H - 14, W, 14);
    g.fillStyle = '#545b85'; g.fillRect(4, 10, wallX - 4, H - 24);
    // Ruhelage
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.setLineDash([4, 4]);
    g.beginPath(); g.moveTo(rest + bw / 2, 6); g.lineTo(rest + bw / 2, H - 14); g.stroke(); g.setLineDash([]);
    // Feder (Zickzack)
    const n = 10, x0 = wallX, x1 = bx, amp = 9;
    g.strokeStyle = (p.a || 0) > 0 ? '#ef6f6c' : (p.a || 0) < 0 ? '#5bc0eb' : '#f2c14e'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(x0, cy1);
    const seg = (x1 - x0 - 20) / n;
    g.lineTo(x0 + 10, cy1);
    for (let i = 0; i < n; i++) g.lineTo(x0 + 10 + seg * (i + 0.5), cy1 + (i % 2 ? amp : -amp));
    g.lineTo(x1 - 10, cy1); g.lineTo(x1, cy1); g.stroke();
    // Dämpfer
    if (p._damper) {
      g.strokeStyle = '#9bc53d'; g.lineWidth = 2.5;
      const mid = x0 + (x1 - x0) * 0.45;
      g.beginPath(); g.moveTo(x0, cy2); g.lineTo(mid - 10, cy2); g.stroke();
      g.strokeRect(mid - 10, cy2 - 10, 34, 20);
      g.beginPath(); g.moveTo(mid + 6, cy2 - 7); g.lineTo(mid + 6, cy2 + 7); g.moveTo(mid + 6, cy2); g.lineTo(x1, cy2); g.stroke();
      g.fillStyle = 'rgba(155,197,61,' + U.clamp(0.15 + (p.b || 0) / (2 * Math.sqrt(p.c * p.m)) * 0.3, 0.1, 0.8) + ')';
      g.fillRect(mid - 9, cy2 - 9, 32, 18);
    }
    // Masse
    const grad = g.createLinearGradient(bx, 0, bx + bw, 0);
    grad.addColorStop(0, '#c9a227'); grad.addColorStop(1, '#8a6d12');
    g.fillStyle = grad; g.fillRect(bx, H / 2 - bh / 2, bw, bh);
    g.fillStyle = '#1b1b2f'; g.font = 'bold 14px system-ui'; g.textAlign = 'center';
    g.fillText('m', bx + bw / 2, H / 2 + 5);
  }
  /* Pendel */
  function drawPendulumScene(cv, phi) {
    const dpr = window.devicePixelRatio || 1;
    const W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const cx = W / 2, cy = 20, L = Math.min(W, H) * 0.55;
    g.strokeStyle = 'rgba(255,255,255,0.2)'; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy + L + 20); g.stroke(); g.setLineDash([]);
    const bx = cx + L * Math.sin(phi), by = cy + L * Math.cos(phi);
    g.strokeStyle = '#c9a26a'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(bx, by); g.stroke(); g.lineWidth = 1;
    g.fillStyle = '#545b85'; g.fillRect(cx - 30, cy - 8, 60, 8);
    g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(bx, by, 13, 0, 7); g.fill();
    g.fillStyle = '#e8e6f0'; g.font = '12px system-ui'; g.textAlign = 'left'; g.fillText('φ = ' + U.fmt(phi * 180 / Math.PI, 3) + '°', 8, H - 8);
  }
  /* Zwei Populationen als Balken */
  function drawBarsScene(cv, y, sim) {
    const dpr = window.devicePixelRatio || 1;
    const W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const lab = sim.labels || ['x₁', 'x₂'], col = ['#9bc53d', '#ef6f6c'], max = sim.barMax || 5;
    [0, 1].forEach((i) => {
      const v = Math.max(0, Math.min(max, y[i])), bh = v / max * (H - 40), x = W * (0.25 + 0.4 * i);
      g.fillStyle = col[i]; g.fillRect(x - 25, H - 20 - bh, 50, bh);
      g.fillStyle = '#e8e6f0'; g.font = '12px system-ui'; g.textAlign = 'center'; g.fillText(lab[i] + ': ' + U.fmt(y[i], 3), x, H - 5);
      if (sim.marks) { const m = sim.marks[i]; g.strokeStyle = 'rgba(255,255,255,0.6)'; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(x - 35, H - 20 - m / max * (H - 40)); g.lineTo(x + 35, H - 20 - m / max * (H - 40)); g.stroke(); g.setLineDash([]); }
    });
  }
  /* Ball im Potential: Kurve E_pot(x) mit rollender Kugel */
  function drawPotentialScene(cv, x, sim) {
    const dpr = window.devicePixelRatio || 1;
    const W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const [a, b] = sim.xr, [u0, u1] = sim.Fr;
    const px = (v) => 10 + (v - a) / (b - a) * (W - 20), py = (u) => H - 14 - (u - u0) / (u1 - u0) * (H - 30);
    g.strokeStyle = '#c9a26a'; g.lineWidth = 3; g.beginPath();
    for (let i = 0; i <= 200; i++) { const v = a + (b - a) * i / 200; const Y = py(sim.F(v)); if (i) g.lineTo(px(v), Y); else g.moveTo(px(v), Y); }
    g.stroke();
    g.fillStyle = 'rgba(201,162,106,0.15)'; g.lineTo(px(b), H); g.lineTo(px(a), H); g.closePath(); g.fill();
    const X = U.clamp(x, a, b);
    g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(px(X), py(sim.F(X)) - 8, 8, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.font = '11px system-ui'; g.fillText('E_pot(x)', 8, 14);
  }
  function renderSim(root, task, ctx) {
    header(task, root);
    const sim = task.sim;
    const p = {};
    sim.params.forEach((q) => { p[q.key] = q.value; });
    Object.assign(p, sim.fixed || {});
    Object.defineProperty(p, '_damper', { value: sim.params.some((q) => q.key === 'b') || (p.b || 0) > 0, enumerable: false });
    const scene = el('canvas', { class: 'sim-scene' });
    const plot = el('canvas', { class: 'sim-plot' });
    const readout = el('div', { class: 'sim-readout' });
    const controls = el('div', { class: 'sim-controls' });
    sim.params.forEach((q) => {
      const val = el('span', { class: 'sim-val' });
      const rng = el('input', { type: 'range', min: q.min, max: q.max, step: q.step, value: q.value });
      const show = () => { val.innerHTML = U.fix(p[q.key], q.dec === undefined ? 2 : q.dec) + ' ' + (q.unit || ''); };
      rng.addEventListener('input', () => { p[q.key] = parseFloat(rng.value); show(); restart(); });
      show();
      controls.appendChild(el('label', { class: 'sim-param' }, el('span', { class: 'sim-name', html: q.label }), rng, val));
    });
    const fixedTxt = sim.fixedText ? el('div', { class: 'muted small', html: sim.fixedText }) : null;
    let y, t, hist, raf, ghost = null;
    const X0 = () => (p.x0 !== undefined ? p.x0 : sim.x0 !== undefined ? sim.x0 : 1);
    const V0 = () => (p.v0 !== undefined ? p.v0 : sim.v0 || 0);
    const x0 = X0(), v0 = V0();
    if (sim.ghost) {
      const gp = Object.assign({}, p, sim.ghost);
      const r = P.integrate(MODELS[sim.model](gp), [x0, v0], 0, sim.window || 10, 0.01, 50);
      ghost = { x: r.t, y: r.y.map((s) => s[0]), color: 'rgba(255,255,255,0.45)', dash: [6, 5], width: 2 };
    }
    function restart() { y = [X0(), V0()]; t = 0; hist = { x: [0], y: [y[0]], v: [y[1]] }; }
    restart();
    const scaleX = sim.scale || 60;
    let last = performance.now();
    function frame(now) {
      if (!document.body.contains(scene)) { cancelAnimationFrame(raf); return; }
      const dtReal = Math.min(0.05, (now - last) / 1000); last = now;
      const f = MODELS[sim.model](p);
      const sub = 8, h = dtReal * (sim.speed || 1) / sub;
      for (let i = 0; i < sub; i++) { y = P.step(f, t, y, h); t += h; }
      if (!isFinite(y[0]) || Math.abs(y[0]) > 50) { y = [Math.sign(y[0] || 1) * 50, 0]; }
      const win = sim.window || 10;
      if (t <= win) { hist.x.push(t); hist.y.push(y[0]); hist.v.push(y[1]); }
      else if (sim.loop !== false) restart();
      if (sim.scene === 'potential') drawPotentialScene(scene, y[0], sim);
      else if (sim.scene === 'bars') drawBarsScene(scene, y, sim);
      else if (sim.scene === 'pendulum') drawPendulumScene(scene, y[0]);
      else drawSpringScene(scene, y[0], scaleX / (sim.xmax || 1.2), p);
      const series = [];
      if (sim.plot === 'phase') {
        if (sim.phaseGuide) sim.phaseGuide.forEach((gs) => series.push(gs));
        series.push({ x: hist.y, y: hist.v, color: '#f2c14e', dots: [[y[0], y[1]]] });
        P.draw(plot, { series, xr: sim.xr, yr: sim.vr, xlabel: 'x', ylabel: 'ẋ', xticks: true, yticks: true });
      } else {
        if (ghost) series.push(ghost);
        series.push({ x: hist.x, y: hist.y, color: '#f2c14e' });
        P.draw(plot, { series, xr: [0, win], yr: [-(sim.xmax || 1.2), sim.xmax || 1.2], xlabel: 't in s', ylabel: '', xticks: true, yticks: true });
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    let attempts = sim.attempts || 3;
    const tries = el('span', { class: 'muted small' });
    const showTries = () => { tries.textContent = 'Versuche: ' + attempts; };
    showTries();
    const check = el('button', { class: 'btn primary', text: 'Prüfen' });
    const kick = el('button', { class: 'btn small', text: '↺ Neu anstoßen' });
    kick.addEventListener('click', restart);
    check.addEventListener('click', () => {
      const res = sim.goal(Object.assign({}, p));
      if (res.ok) {
        check.disabled = true; readout.innerHTML = '✅ ' + (res.msg || 'Geschafft!');
        readout.className = 'sim-readout right';
        ctx.onAnswer({ correct: true, score: attempts / (sim.attempts || 3), given: res.msg });
      } else {
        attempts--; showTries();
        readout.innerHTML = '❌ ' + res.msg; readout.className = 'sim-readout wrong';
        U.shake(readout);
        if (attempts <= 0) {
          check.disabled = true;
          ctx.onAnswer({ correct: false, score: 0, given: res.msg });
        } else if (ctx.onAttemptFail) ctx.onAttemptFail();
      }
    });
    root.appendChild(el('div', { class: 'sim-wrap' }, scene, plot));
    root.appendChild(controls);
    if (fixedTxt) root.appendChild(fixedTxt);
    root.appendChild(readout);
    root.appendChild(el('div', { class: 'task-tools' }, kick, tries, check));
  }

  /* ---------- Karteikarte ---------- */
  function renderCard(root, task, ctx) {
    const card = el('div', { class: 'flashcard' },
      el('div', { class: 'fc-front', html: task.front }),
      el('div', { class: 'fc-back hidden', html: task.back }));
    const flip = el('button', { class: 'btn primary', text: 'Aufdecken' });
    const yes = el('button', { class: 'btn good hidden', text: '✔ Gewusst' });
    const no = el('button', { class: 'btn bad hidden', text: '✘ Nicht gewusst' });
    flip.addEventListener('click', () => {
      card.querySelector('.fc-back').classList.remove('hidden');
      card.classList.add('flipped'); flip.classList.add('hidden'); yes.classList.remove('hidden'); no.classList.remove('hidden');
    });
    const ans = (ok) => { yes.disabled = no.disabled = true; ctx.onAnswer({ correct: ok, score: ok ? 1 : 0, selfRated: true }); };
    yes.addEventListener('click', () => ans(true)); no.addEventListener('click', () => ans(false));
    root.appendChild(el('div', { class: 'task-prompt muted', text: 'Beantworte die Frage im Kopf oder auf Papier, dann aufdecken und ehrlich bewerten.' }));
    root.appendChild(card);
    root.appendChild(el('div', { class: 'task-tools' }, flip, no, yes));
  }

  /* ---------- Klick ins Diagramm ----------
   * task.plot: Diagramm-Spezifikation, task.targets: [{x, y}] richtige Stellen (Datenkoordinaten),
   * task.tolPx: Toleranz in Pixeln, task.axisOnly: 'x' oder 'y' (nur diese Koordinate zählt) */
  function renderPick(root, task, ctx) {
    header(task, root);
    const cv = el('canvas', { class: 'pick-canvas' });
    root.appendChild(el('div', { class: 'muted small', text: 'Klicke direkt in das Diagramm.' + (task.targets.length > 1 ? ' Eine der richtigen Stellen genügt.' : '') }));
    root.appendChild(cv);
    let tr = null, done = false, guess = null;
    const redraw = () => {
      const spec = Object.assign({}, task.plot, { series: task.plot.series.slice() });
      tr = P.draw(cv, spec);
      const g = cv.getContext('2d');
      if (guess) { g.fillStyle = done ? (guess.ok ? '#9bc53d' : '#ef6f6c') : '#f2c14e'; g.beginPath(); g.arc(guess.cx, guess.cy, 7, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }
      if (done) task.targets.forEach((t0) => {
        g.strokeStyle = '#9bc53d'; g.lineWidth = 3;
        if (task.axisOnly === 'x') { g.setLineDash([5, 4]); g.beginPath(); g.moveTo(tr.px(t0.x), tr.pad.t); g.lineTo(tr.px(t0.x), tr.H - tr.pad.b); g.stroke(); g.setLineDash([]); }
        else if (task.axisOnly === 'y') { g.setLineDash([5, 4]); g.beginPath(); g.moveTo(tr.pad.l, tr.py(t0.y)); g.lineTo(tr.W - tr.pad.r, tr.py(t0.y)); g.stroke(); g.setLineDash([]); }
        else { g.beginPath(); g.arc(tr.px(t0.x), tr.py(t0.y), task.tolPx || 16, 0, 7); g.stroke(); }
      });
    };
    requestAnimationFrame(redraw);
    cv.addEventListener('click', (ev) => {
      if (done || !tr) return;
      const r = cv.getBoundingClientRect();
      const cx = (ev.clientX - r.left) * (cv.clientWidth / r.width), cy = (ev.clientY - r.top) * (cv.clientHeight / r.height);
      const tol = task.tolPx || 16;
      const ok = task.targets.some((t0) => {
        const dx = task.axisOnly === 'y' ? 0 : tr.px(t0.x) - cx, dy = task.axisOnly === 'x' ? 0 : tr.py(t0.y) - cy;
        return Math.hypot(dx, dy) <= tol;
      });
      done = true; guess = { cx, cy, ok }; redraw();
      ctx.onAnswer({ correct: ok, score: ok ? 1 : 0, given: 'Klick' });
    });
  }

  /* ---------- Mehrfachauswahl ---------- */
  function renderMs(root, task, ctx) {
    header(task, root);
    root.appendChild(el('div', { class: 'muted small', text: 'Wähle alle richtigen Antworten aus (' + task.options.length + ' Möglichkeiten).' }));
    const chosen = new Set();
    const list = el('div', { class: 'ms-list' });
    const btns = task.options.map((o, i) => {
      const b = el('button', { class: 'ms-opt', html: '<span class="box"></span><span>' + o.text + '</span>' });
      b.addEventListener('click', () => { if (chosen.has(i)) chosen.delete(i); else chosen.add(i); b.classList.toggle('on', chosen.has(i)); });
      list.appendChild(b); return b;
    });
    const go = el('button', { class: 'btn primary', text: 'Abgeben' });
    go.addEventListener('click', () => {
      go.disabled = true;
      let right = 0;
      task.options.forEach((o, i) => {
        const sel = chosen.has(i), ok = sel === o.correct;
        if (ok) right++;
        btns[i].disabled = true;
        btns[i].classList.add(o.correct ? 'truth' : 'nottruth');
        if (!ok) btns[i].classList.add('wrong');
      });
      const all = right === task.options.length;
      ctx.onAnswer({ correct: all, score: Math.max(0, (right - (task.options.length - right)) / task.options.length), given: right + ' von ' + task.options.length + ' richtig beurteilt' });
    });
    root.appendChild(list);
    root.appendChild(el('div', { class: 'task-tools' }, go));
  }

  /* ---------- Hilfe und ausführliche Erklärung ---------- */
  T.lessonHtml = function (topic) {
    const C = SQ.content;
    const ti = C.topicInfo(topic);
    const w = C.world(ti.world);
    const lesson = w && w.lessons && w.lessons[topic];
    const fs = w ? w.formulas.filter((f) => f.topic === topic) : [];
    let h = '<div class="lesson"><div class="lesson-title">📖 ' + ti.name + '</div>';
    h += lesson || ('<p>' + (ti.summary || '') + '</p>');
    if (fs.length && !lesson) h += '<div class="lesson-f">' + fs.map((f) => '<div><span class="muted small">' + f.name + '</span>' + (f.tex ? '$$' + f.tex + '$$' : '<div>' + f.f + '</div>') + '</div>').join('') + '</div>';
    return h + '</div>';
  };
  /* Hilfe in zwei Stufen: 1 Denkanstoß (verrät nichts), 2 passende Formeln. Die Lernkarte gibt es erst nach der Antwort. */
  T.helpHtml = function (task, stage) {
    const C = SQ.content;
    const ti = C.topicInfo(task.topic);
    const w = C.world(ti.world);
    if (stage === 1) {
      const nudge = task.nudge || (w && w.nudges && w.nudges[task.topic]) || 'Überlege, welches Thema hier gefragt ist: <b>' + ti.name + '</b>. Was weißt du darüber?';
      return '<div class="hint"><b>🤔 Denkanstoß:</b> ' + nudge + '</div>';
    }
    if (task.hint) return '<div class="hint"><b>🧭 Ansatz:</b> ' + task.hint + '</div>';
    const fs = w ? w.formulas.filter((f) => f.topic === task.topic).slice(0, 3) : [];
    if (!fs.length) return '<div class="hint"><b>🧭 Ansatz:</b> ' + (ti.summary || '') + '</div>';
    return '<div class="hint"><b>🧭 Passende Formeln:</b>' + fs.map((f) => '<div class="muted small">' + f.name + '</div>' + (f.tex ? '$$' + f.tex + '$$' : f.f)).join('') + '</div>';
  };
  /* Rückmeldung nach einer Antwort: kurze Erklärung plus Knopf für mehr */
  T.feedback = function (task, result, extraHtml) {
    const cls = result.correct ? 'good' : result.score > 0 ? 'mid' : 'bad';
    const box = el('div', { class: 'feedback ' + cls },
      el('div', { class: 'fb-title', html: (result.correct ? '✅ Richtig!' : result.score > 0 ? '🟡 Teilweise richtig' : '❌ Leider falsch') + (extraHtml ? ' <span class="fb-extra">' + extraHtml + '</span>' : '') }),
      !result.correct && task.type === 'number' && result.expected !== undefined ? el('div', { class: 'fb-line', html: 'Deine Antwort: ' + result.given + ' · Richtig: <b>' + result.expected + '</b>' }) : null,
      task.explain ? el('div', { class: 'fb-explain', html: '<b>Warum?</b> ' + task.explain }) : null,
      task.whyWrong && task.whyWrong.length ? el('div', { class: 'fb-explain small', html: '<b>Und die anderen?</b><ul>' + task.whyWrong.map((x) => '<li>' + x + '</li>').join('') + '</ul>' }) : null);
    const more = el('div', { class: 'fb-more hidden', html: (task.detail ? '<div class="detail">' + task.detail + '</div>' : '') + T.lessonHtml(task.topic) });
    const btn = el('button', { class: 'btn small', text: '🔍 Genauer erklären' });
    btn.addEventListener('click', () => { more.classList.toggle('hidden'); btn.textContent = more.classList.contains('hidden') ? '🔍 Genauer erklären' : 'Weniger anzeigen'; });
    box.appendChild(el('div', { class: 'fb-tools' }, btn));
    box.appendChild(more);
    if (!result.correct) setTimeout(() => { if (task.type !== 'card') btn.classList.add('pulse'); }, 0);
    return box;
  };

  const RENDER = { mc: renderMc, tf: renderTf, number: renderNumber, formula: renderFormula, graph: renderGraph, sim: renderSim, card: renderCard, ms: renderMs, pick: renderPick };
  T.render = function (root, task, ctx) {
    U.clear(root);
    const fn = RENDER[task.type];
    if (!fn) { root.textContent = 'Unbekannter Aufgabentyp ' + task.type; return; }
    let answered = false;
    let help = null;
    const inner = Object.assign({}, ctx, { onAnswer: (r) => { if (answered) return; answered = true; if (help) help.remove(); r.helped = !!task.helped; ctx.onAnswer(r); } });
    fn(root, task, inner);
    if (ctx.onHelp && task.type !== 'card') {
      const panel = el('div', { class: 'help-panel hidden' });
      let stage = 0;
      help = el('button', { class: 'btn small help-btn', html: '💡 Denkanstoß <span class="muted small">(' + ctx.helpCost + ')</span>' });
      help.addEventListener('click', () => {
        if (answered) return;
        stage++;
        task.helped = true; ctx.onHelp(stage);
        panel.insertAdjacentHTML('beforeend', T.helpHtml(task, stage));
        panel.classList.remove('hidden');
        if (stage >= 2) { help.remove(); help = null; }
        else help.innerHTML = '🧭 Ansatz und Formeln zeigen <span class="muted small">(' + ctx.helpCost + ')</span>';
      });
      root.insertBefore(el('div', { class: 'help-row' }, help), root.firstChild.nextSibling);
      root.insertBefore(panel, root.children[2] || null);
    }
  };
})(window.SQ);
