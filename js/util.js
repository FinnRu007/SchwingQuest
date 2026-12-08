/* Hilfsfunktionen: Zufall, Zahlenformat, Eingabe-Parser, DOM */
window.SQ = window.SQ || {};
(function (SQ) {
  const U = SQ.util = {};

  /* ---------- Zufall ---------- */
  U.makeRng = function (seed) {
    let a = (seed === undefined ? Math.floor(Math.random() * 2 ** 31) : seed) >>> 0;
    const next = function () { // mulberry32
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const R = {
      next,
      float: (lo, hi) => lo + (hi - lo) * next(),
      int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
      pick: (arr) => arr[Math.floor(next() * arr.length)],
      chance: (p) => next() < p,
      /* Zufälliges Vielfaches von step in [lo, hi] */
      step: (lo, hi, step) => {
        const n = Math.round((hi - lo) / step);
        return +(lo + step * Math.floor(next() * (n + 1))).toFixed(10);
      },
      shuffle: (arr) => {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
        return a;
      },
      sample: (arr, k) => R.shuffle(arr).slice(0, k),
      weighted: (items, weightFn) => {
        const w = items.map(weightFn); const sum = w.reduce((s, x) => s + x, 0);
        let r = next() * sum;
        for (let i = 0; i < items.length; i++) { r -= w[i]; if (r <= 0) return items[i]; }
        return items[items.length - 1];
      }
    };
    return R;
  };
  U.R = U.makeRng();

  /* ---------- Zahlen ---------- */
  /* Formatierung mit deutschem Komma, sig = signifikante Stellen */
  U.fmt = function (x, sig) {
    if (sig === undefined) sig = 3;
    if (!isFinite(x)) return String(x);
    if (x === 0) return '0';
    const ax = Math.abs(x);
    let s;
    if (ax >= 1e5 || ax < 1e-3) {
      s = x.toExponential(sig - 1).replace(/\.?0+e/, 'e');
      const [m, e] = s.split('e');
      return m.replace('.', ',') + '·10^' + parseInt(e, 10);
    }
    s = Number(x.toPrecision(sig)).toString();
    return s.replace('.', ',');
  };
  /* feste Nachkommastellen, nachlaufende Nullen weg */
  U.fix = function (x, d) { return Number(x.toFixed(d)).toString().replace('.', ','); };

  /* Parser für Eingaben: Komma, π, √, ^, Brüche, wissenschaftliche Notation */
  U.parseNum = function (str) {
    if (str === undefined || str === null) return NaN;
    let s = String(str).trim().toLowerCase();
    if (!s) return NaN;
    s = s.replace(/\s+/g, '').replace(/,/g, '.').replace(/·|×/g, '*').replace(/−/g, '-');
    s = s.replace(/π|pi/g, '(P)').replace(/√/g, 'S').replace(/sqrt/g, 'S');
    s = s.replace(/\*10\^/g, 'e').replace(/\^/g, '**');
    if (!/^[0-9.eSP+\-*/()]+$/.test(s)) return NaN;
    s = s.replace(/([0-9.)])(?=[(SP])/g, '$1*').replace(/P(?=[0-9(SP])/g, 'P*');
    s = s.replace(/P/g, 'Math.PI').replace(/S\(/g, 'Math.sqrt(').replace(/S([0-9.]+)/g, 'Math.sqrt($1)');
    if (/S/.test(s)) return NaN;
    try {
      // eslint-disable-next-line no-new-func
      const v = Function('"use strict";return (' + s + ');')();
      return typeof v === 'number' ? v : NaN;
    } catch (e) { return NaN; }
  };
  U.close = function (val, target, relTol, absTol) {
    if (!isFinite(val)) return false;
    if (relTol === undefined) relTol = 0.02;
    if (absTol === undefined) absTol = 1e-9;
    return Math.abs(val - target) <= Math.max(absTol, relTol * Math.abs(target));
  };

  /* ---------- DOM ---------- */
  U.el = function (tag, attrs, ...children) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'text') e.textContent = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const c of children.flat()) {
      if (c === undefined || c === null || c === false) continue;
      e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return e;
  };
  U.clear = function (node) { while (node.firstChild) node.removeChild(node.firstChild); return node; };
  U.clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  U.sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /* kurze Einblendung */
  U.toast = function (msg, kind) {
    const t = U.el('div', { class: 'toast ' + (kind || ''), html: msg });
    document.body.appendChild(t);
    setTimeout(() => t.classList.add('show'), 10);
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, 2600);
  };
  /* schwebende Zahl über einem Element */
  U.floatText = function (anchor, text, cls) {
    if (!anchor) return;
    const r = anchor.getBoundingClientRect();
    const f = U.el('div', { class: 'floattext ' + (cls || ''), text });
    f.style.left = (r.left + r.width / 2) + 'px';
    f.style.top = (r.top + r.height / 3 + window.scrollY) + 'px';
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 1200);
  };
  U.shake = function (node) {
    if (!node) return;
    node.classList.remove('shake'); void node.offsetWidth; node.classList.add('shake');
  };
})(window.SQ);

/* Formeln mit KaTeX: Text zwischen $...$ (inline) oder $$...$$ (abgesetzt) wird automatisch gesetzt */
(function (SQ) {
  const U = SQ.util;
  const opts = {
    delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
    throwOnError: false, ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option', 'input', 'canvas']
  };
  U.math = function (node) {
    if (!node || !window.renderMathInElement) return;
    if (node.nodeType === 1 && node.textContent.indexOf('$') >= 0) window.renderMathInElement(node, opts);
  };
  U.tex = function (tex, display) {
    if (!window.katex) return tex;
    try { return window.katex.renderToString(tex, { throwOnError: false, displayMode: !!display }); } catch (e) { return tex; }
  };
  /* Für Canvas und Klartext: LaTeX grob in lesbaren Text verwandeln */
  U.plain = (s) => String(s).replace(/\$+/g, '');
  let pending = new Set(), timer = null;
  U.mathInit = function () {
    if (!window.MutationObserver) return;
    const obs = new MutationObserver((list) => {
      for (const m of list) for (const n of m.addedNodes) if (n.nodeType === 1 && !(n.closest && n.closest('.katex'))) pending.add(n);
      if (!timer) timer = requestAnimationFrame(() => {
        timer = null;
        const nodes = Array.from(pending); pending = new Set();
        nodes.forEach((n) => { if (document.body.contains(n)) U.math(n); });
      });
    });
    obs.observe(document.body, { childList: true, subtree: true });
    U.math(document.body);
  };
})(window.SQ);
