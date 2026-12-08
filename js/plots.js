/* Numerik (RK4) und einfache Canvas-Diagramme */
(function (SQ) {
  const P = SQ.plots = {};

  /* RK4 für y' = f(t, y), y Array. Liefert {t:[], y:[[...]]} */
  P.integrate = function (f, y0, t0, t1, dt, maxAbs) {
    const ts = [t0], ys = [y0.slice()];
    let t = t0, y = y0.slice();
    const n = y.length;
    const add = (a, b, s) => a.map((v, i) => v + s * b[i]);
    while (t < t1 - 1e-12) {
      const h = Math.min(dt, t1 - t);
      const k1 = f(t, y), k2 = f(t + h / 2, add(y, k1, h / 2)), k3 = f(t + h / 2, add(y, k2, h / 2)), k4 = f(t + h, add(y, k3, h));
      for (let i = 0; i < n; i++) y[i] += h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
      t += h;
      ts.push(t); ys.push(y.slice());
      if (maxAbs && Math.abs(y[0]) > maxAbs) break;
    }
    return { t: ts, y: ys };
  };
  P.step = function (f, t, y, h) {
    const add = (a, b, s) => a.map((v, i) => v + s * b[i]);
    const k1 = f(t, y), k2 = f(t + h / 2, add(y, k1, h / 2)), k3 = f(t + h / 2, add(y, k2, h / 2)), k4 = f(t + h, add(y, k3, h));
    return y.map((v, i) => v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  };

  /* Periodendauer aus Nulldurchgängen (abwärts) von x, NaN wenn keine */
  P.measurePeriod = function (f, y0, tMax, dt) {
    const r = P.integrate(f, y0, 0, tMax, dt || 0.002, 1e3);
    const cross = [];
    for (let i = 1; i < r.t.length; i++) {
      const a = r.y[i - 1][0], b = r.y[i][0];
      if (a > 0 && b <= 0) cross.push(r.t[i - 1] + (r.t[i] - r.t[i - 1]) * a / (a - b));
    }
    if (cross.length < 2) return NaN;
    return (cross[cross.length - 1] - cross[0]) / (cross.length - 1);
  };

  /* Floquet: Spur der Monodromiematrix über eine Periode. |Spur| > 2 heißt instabil. */
  P.floquetTrace = function (f, period, steps) {
    const h = period / (steps || 2000);
    const a = P.integrate(f, [1, 0], 0, period, h);
    const b = P.integrate(f, [0, 1], 0, period, h);
    return a.y[a.y.length - 1][0] + b.y[b.y.length - 1][1];
  };

  const COLORS = ['#f2c14e', '#5bc0eb', '#ef6f6c', '#9bc53d', '#c792ea'];
  P.colors = COLORS;

  /*
   * Zeichnet ein Diagramm.
   * spec: {series:[{x:[], y:[], color, width, dash}], xlabel, ylabel, xr:[min,max], yr:[min,max], grid, zeroAxes, title}
   */
  P.draw = function (canvas, spec) {
    const dpr = window.devicePixelRatio || 1;
    const cssW = canvas.clientWidth || canvas.width, cssH = canvas.clientHeight || canvas.height;
    canvas.width = cssW * dpr; canvas.height = cssH * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = cssW, H = cssH;
    ctx.clearRect(0, 0, W, H);
    const pad = { l: spec.yticks ? 34 : (spec.ylabel ? 30 : 12), r: 10, t: spec.title ? 20 : 10, b: spec.xticks ? 30 : (spec.xlabel ? 24 : 10) };
    let xr = spec.xr, yr = spec.yr;
    if (!xr || !yr) {
      let xmin = Infinity, xmax = -Infinity, ymin = Infinity, ymax = -Infinity;
      for (const s of spec.series) for (let i = 0; i < s.x.length; i++) {
        const X = s.x[i], Y = s.y[i];
        if (!isFinite(X) || !isFinite(Y)) continue;
        xmin = Math.min(xmin, X); xmax = Math.max(xmax, X); ymin = Math.min(ymin, Y); ymax = Math.max(ymax, Y);
      }
      if (!xr) xr = [xmin, xmax];
      if (!yr) { const m = (ymax - ymin) * 0.1 || 1; yr = [ymin - m, ymax + m]; }
    }
    const px = (x) => pad.l + (x - xr[0]) / (xr[1] - xr[0]) * (W - pad.l - pad.r);
    const py = (y) => H - pad.b - (y - yr[0]) / (yr[1] - yr[0]) * (H - pad.t - pad.b);
    // Rahmen
    ctx.fillStyle = 'rgba(10,14,28,0.55)';
    ctx.fillRect(pad.l, pad.t, W - pad.l - pad.r, H - pad.t - pad.b);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1;
    ctx.strokeRect(pad.l, pad.t, W - pad.l - pad.r, H - pad.t - pad.b);
    // Gitter mit Beschriftung
    const nice = (range) => { const raw = range / 6, p10 = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p10; return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p10; };
    ctx.font = '11px system-ui, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.55)';
    if (spec.xticks) {
      const st = nice(xr[1] - xr[0]); ctx.textAlign = 'center';
      for (let v = Math.ceil(xr[0] / st) * st; v <= xr[1] + 1e-9; v += st) {
        ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.moveTo(px(v), pad.t); ctx.lineTo(px(v), H - pad.b); ctx.stroke();
        ctx.fillText(String(+v.toFixed(3)).replace('.', ','), px(v), H - pad.b + 13);
      }
    }
    if (spec.yticks) {
      const st = nice(yr[1] - yr[0]); ctx.textAlign = 'right';
      for (let v = Math.ceil(yr[0] / st) * st; v <= yr[1] + 1e-9; v += st) {
        ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.moveTo(pad.l, py(v)); ctx.lineTo(W - pad.r, py(v)); ctx.stroke();
        ctx.fillText(String(+v.toFixed(3)).replace('.', ','), pad.l - 4, py(v) + 4);
      }
    }
    // Achsen durch Null
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    if (yr[0] < 0 && yr[1] > 0) { ctx.beginPath(); ctx.moveTo(pad.l, py(0)); ctx.lineTo(W - pad.r, py(0)); ctx.stroke(); }
    if (xr[0] < 0 && xr[1] > 0) { ctx.beginPath(); ctx.moveTo(px(0), pad.t); ctx.lineTo(px(0), H - pad.b); ctx.stroke(); }
    // Hilfslinien
    if (spec.hlines) for (const h of spec.hlines) {
      ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = h.color || 'rgba(255,255,255,0.4)';
      ctx.beginPath(); ctx.moveTo(pad.l, py(h.y)); ctx.lineTo(W - pad.r, py(h.y)); ctx.stroke(); ctx.restore();
    }
    // Kurven
    ctx.save();
    ctx.beginPath(); ctx.rect(pad.l, pad.t, W - pad.l - pad.r, H - pad.t - pad.b); ctx.clip();
    spec.series.forEach((s, k) => {
      ctx.strokeStyle = s.color || COLORS[k % COLORS.length];
      ctx.lineWidth = s.width || 2.2;
      ctx.setLineDash(s.dash || []);
      ctx.beginPath();
      let pen = false;
      for (let i = 0; i < s.x.length; i++) {
        const X = px(s.x[i]), Y = py(s.y[i]);
        if (!isFinite(X) || !isFinite(Y) || s.y[i] === null) { pen = false; continue; }
        if (!pen) { ctx.moveTo(X, Y); pen = true; } else ctx.lineTo(X, Y);
      }
      ctx.stroke();
      if (s.dots) {
        ctx.fillStyle = s.color || COLORS[k % COLORS.length];
        for (const d of s.dots) { ctx.beginPath(); ctx.arc(px(d[0]), py(d[1]), 4, 0, 2 * Math.PI); ctx.fill(); }
      }
    });
    ctx.restore();
    // Beschriftung
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.font = '12px system-ui, sans-serif';
    if (spec.xlabel) { ctx.textAlign = 'right'; ctx.fillText(spec.xlabel, W - pad.r, H - 6); }
    if (spec.ylabel) { ctx.save(); ctx.translate(12, pad.t + 4); ctx.textAlign = 'left'; ctx.fillText(spec.ylabel, 0, 8); ctx.restore(); }
    if (spec.title) { ctx.textAlign = 'left'; ctx.fillText(spec.title, pad.l, 14); }
    return { px, py, xr, yr, pad, W, H };
  };

  /* Funktionsgraph aus f(x) */
  P.fn = function (f, x0, x1, n) {
    n = n || 200;
    const xs = [], ys = [];
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; xs.push(x); ys.push(f(x)); }
    return { x: xs, y: ys };
  };
})(window.SQ);
