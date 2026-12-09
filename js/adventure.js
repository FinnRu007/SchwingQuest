/*
 * Jump-and-Run Modus: Jede Welt ist ein seitlich scrollendes Level.
 * Steuerung: A/D oder Pfeile laufen, Leertaste/W springen, E benutzen, Esc Pause.
 * Aufgaben sind Teil des Levels: Gegner, Rechen-Tore, Simulations-Hebel, Formel-Amboss, Fragenblöcke, Truhen, Lagerfeuer, Boss.
 */
(function (SQ) {
  const U = SQ.util, el = U.el, S = SQ.state, C = SQ.content, K = SQ.skills;
  const A = SQ.adv = {};

  const TILE = 32, ROWS = 24, VIEW_ROWS = 17, VW = 960, VH = VIEW_ROWS * TILE, LH = ROWS * TILE;
  const GRAV = 1900, RUN = 255, ACC = 2200, JUMP = 690, MAXFALL = 900;
  const E_EMPTY = 0, E_GROUND = 1, E_PLAT = 2, E_GATE = 3, E_BRIDGE_OFF = 4, E_BRIDGE = 5, E_QB = 6, E_QB_USED = 7, E_SPIKE = 8, E_WALL = 9;
  const SOLID = new Set([E_GROUND, E_PLAT, E_GATE, E_BRIDGE, E_QB, E_QB_USED, E_WALL]);

  const TYPE_MULT = { mc: 1, tf: 1.25, ms: 1.25, pick: 1.3, graph: 1.2, number: 1.6, formula: 1.5, sim: 1.8, card: 0 };
  const TYPE_XP = { mc: 8, tf: 10, ms: 10, pick: 11, graph: 9, number: 14, formula: 12, sim: 16, card: 5 };

  /* Weltlooks: Himmel, drei Hintergrundebenen, Boden, Deko */
  const THEMES = {
    1: { sky: ['#5fa8e8', '#bfe3ff'], sun: '#fff3b0', far: '#8fb3c9', hill: '#4f9a52', hill2: '#3d7d45', grass: '#7ccf4a', grassDark: '#4f9a35', dirt: '#8a5a32', dirt2: '#6f4626', plat: '#b07a45', deco: 'meadow', clouds: true },
    2: { sky: ['#f2a65a', '#ffe2a8'], sun: '#fff1c2', far: '#d9a25f', hill: '#e0a75e', hill2: '#c98a48', grass: '#f0cf82', grassDark: '#d8ac5c', dirt: '#c98d4e', dirt2: '#a8713a', plat: '#9a6a3a', deco: 'desert', clouds: false },
    3: { sky: ['#2f6a5a', '#9fd4b8'], sun: '#e8ffe0', far: '#3c6f5a', hill: '#2e6b45', hill2: '#255a3a', grass: '#4fae5a', grassDark: '#2f7a3a', dirt: '#5a3e28', dirt2: '#47301e', plat: '#7a5a38', deco: 'forest', clouds: true },
    4: { sky: ['#6a8fd0', '#e6f2ff'], sun: '#ffffff', far: '#b8c8e0', hill: '#9fb4d4', hill2: '#7f96bb', grass: '#f4f9ff', grassDark: '#c8d8ee', dirt: '#6d7a92', dirt2: '#58647a', plat: '#8a9ab5', deco: 'snow', clouds: true },
    5: { sky: ['#3b2f5c', '#a58fc4'], sun: '#ffe9b0', far: '#5a4a7a', hill: '#5c4a7a', hill2: '#4a3b66', grass: '#c9b27a', grassDark: '#9a8452', dirt: '#5d4c68', dirt2: '#4a3c55', plat: '#a08a5a', deco: 'clock', clouds: true },
    6: { sky: ['#20403f', '#79a89a'], sun: '#d8ffe8', far: '#2f5550', hill: '#335f50', hill2: '#284c40', grass: '#6aa86a', grassDark: '#3f7a4a', dirt: '#463f2a', dirt2: '#36301f', plat: '#6a7a4a', deco: 'swamp', clouds: false },
    7: { sky: ['#5a1a10', '#f08a4a'], sun: '#ffd27a', far: '#8a3a22', hill: '#8a3a20', hill2: '#6a2a16', grass: '#f0a050', grassDark: '#c06a2a', dirt: '#6a3320', dirt2: '#552818', plat: '#a05a30', deco: 'lava', clouds: false },
    8: { sky: ['#20164a', '#7a6ac0'], sun: '#e6e0ff', far: '#3a2f6a', hill: '#4a3d7a', hill2: '#3a2f63', grass: '#b0a0e8', grassDark: '#7a6ac0', dirt: '#40365e', dirt2: '#332a4c', plat: '#7a6aa0', deco: 'castle', clouds: true }
  };
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };


  /* ==================================================================== */
  /*  Levelgenerator                                                       */
  /* ==================================================================== */
  function generate(worldId, seed) {
    const R = U.makeRng(seed);
    const w = C.world(worldId);
    const grid = []; const ents = []; const ground = [];
    let nid = 0;
    const id = (t) => t + '_' + (nid++);
    const col = (h) => { const c = new Array(ROWS).fill(E_EMPTY); for (let y = ROWS - h; y < ROWS; y++) c[y] = E_GROUND; grid.push(c); ground.push(h); return grid.length - 1; };
    const flat = (n, h) => { const x0 = grid.length; for (let i = 0; i < n; i++) col(h); return x0; };
    const topY = (h) => (ROWS - h) * TILE;
    const plat = (x, h, len, code) => { for (let i = 0; i < len; i++) if (grid[x + i]) grid[x + i][ROWS - h - 1] = code || E_PLAT; };
    const coinArc = (x, h, n) => { for (let i = 0; i < n; i++) ents.push({ id: id('coin'), type: 'coin', x: (x + i) * TILE + 8, y: topY(h) - 40 - Math.sin(i / Math.max(1, n - 1) * Math.PI) * 50, w: 16, h: 16 }); };
    const roster = SQ.enemies[worldId] || SQ.enemies[1];
    const enemy = (x, h, range, easy) => {
      const foe = R.pick(roster.normal);
      ents.push({ id: id('enemy'), type: 'enemy', name: foe.name, icon: foe.icon, look: foe.look, x: x * TILE, y: topY(h) - 34, w: 34, h: 34, x1: (x - range) * TILE, x2: (x + range) * TILE, vx: R.chance(0.5) ? 50 : -50, easy });
    };
    let h = 3;

    /* --- Einstieg: Wissensrollen und leichte Fragen --- */
    const topics = w.topics;
    let ti = 0;
    const scroll = (sx, sh) => { if (ti < topics.length) ents.push({ id: id('scroll'), type: 'scroll', topic: topics[ti++].id, x: sx * TILE + 2, y: topY(sh) - 110, w: 28, h: 110 }); };
    let x = flat(14, h);
    scroll(x + 7, h);
    x = flat(14, h);
    // kleiner Kletterabschnitt: zwei Plattformen nach oben, Rolle obendrauf
    plat(x + 2, h + 2, 3); plat(x + 6, h + 4, 3);
    scroll(x + 7, h + 5);
    coinArc(x + 2, h + 2, 3);
    enemy(x + 11, h, 2, true);
    x = flat(12, h);
    grid[x + 4][ROWS - h - 3] = E_QB;
    ents.push({ id: id('qb'), type: 'qblock', tx: x + 4, ty: ROWS - h - 3, x: (x + 4) * TILE, y: (ROWS - h - 3) * TILE, w: TILE, h: TILE, easy: true });
    // Rolle auf einer Plattform, die man über den Fragenblock erreicht
    plat(x + 7, h + 5, 3);
    scroll(x + 8, h + 6);
    x = flat(10, h);
    addGate(x + 6, h, true);
    x = flat(6, h);
    ents.push({ id: id('camp'), type: 'camp', x: (x + 2) * TILE, y: topY(h) - 32, w: 32, h: 32 });

    function addGate(gx, gh, easy) {
      for (let y = ROWS - gh - 5; y < ROWS - gh; y++) grid[gx][y] = E_GATE;
      ents.push({ id: id('gate'), type: 'gate', tx: gx, ty0: ROWS - gh - 5, ty1: ROWS - gh, x: gx * TILE, y: (ROWS - gh - 5) * TILE, w: TILE, h: 5 * TILE, easy });
    }

    /* --- Hauptteil aus zufälligen Abschnitten --- */
    const SEG = {
      enemies() { h = R.pick([2, 3, 3, 4]); const x0 = flat(16, h); enemy(x0 + 5, h, 3); if (R.chance(0.7)) enemy(x0 + 12, h, 2); coinArc(x0 + 2, h, 4); },
      gaps() {
        h = 3;
        for (let i = 0; i < 3; i++) {
          const x0 = flat(R.int(3, 5), h);
          const gap = R.int(2, 4); const g0 = grid.length;
          for (let j = 0; j < gap; j++) col(0);
          if (gap === 4) plat(g0 + 1, 4, 2);
          coinArc(x0 + 2, h + 1, 3);
        }
        flat(3, h);
      },
      stairs() {
        const x0 = grid.length;
        for (let s = 0; s < 4; s++) flat(3, 3 + s);
        const xq = flat(6, 6);
        for (let s = 0; s < 3; s++) flat(3, 5 - s);
        grid[xq + 3][ROWS - 6 - 4] = E_QB;
        ents.push({ id: id('qb'), type: 'qblock', tx: xq + 3, ty: ROWS - 6 - 4, x: (xq + 3) * TILE, y: (ROWS - 6 - 4) * TILE, w: TILE, h: TILE });
        coinArc(x0 + 1, 4, 6);
        h = 3;
      },
      gate() { h = 3; const x0 = flat(12, h); addGate(x0 + 8, h, false); coinArc(x0 + 2, h, 3); },
      golem() {
        h = 3; const x0 = flat(16, h);
        const foe = R.pick(roster.elite || roster.normal);
        ents.push({ id: id('golem'), type: 'golem', name: foe.name, icon: foe.icon, look: foe.look, x: (x0 + 9) * TILE, y: topY(h) - 58, w: 50, h: 58, x1: (x0 + 7) * TILE, x2: (x0 + 11) * TILE, vx: 30 });
        coinArc(x0 + 2, h, 4);
      },
      machine() {
        h = 3;
        const x0 = flat(8, h);
        ents.push({ id: id('lever'), type: 'lever', x: (x0 + 4) * TILE, y: topY(h) - 36, w: 32, h: 36 });
        const p0 = grid.length; for (let j = 0; j < 7; j++) col(0);
        for (let j = 0; j < 7; j++) grid[p0 + j][ROWS - h] = E_BRIDGE_OFF;
        ents[ents.length - 1].bridge = [p0, p0 + 6, ROWS - h];
        flat(6, h);
      },
      forge() { h = R.pick([3, 4]); const x0 = flat(10, h); ents.push({ id: id('anvil'), type: 'anvil', x: (x0 + 5) * TILE, y: topY(h) - 30, w: 40, h: 30 }); coinArc(x0 + 1, h, 3); },
      chest() {
        h = 3; const x0 = flat(12, h); plat(x0 + 4, 6, 4);
        ents.push({ id: id('chest'), type: 'chest', x: (x0 + 5) * TILE + 4, y: (ROWS - 7) * TILE - 28, w: 34, h: 28 });
        plat(x0 + 1, 4, 2);
      },
      spikes() {
        h = 3; const x0 = flat(14, h);
        for (const sx of [x0 + 4, x0 + 5, x0 + 9, x0 + 10]) grid[sx][ROWS - h - 1] = E_SPIKE;
        coinArc(x0 + 3, h + 1, 4);
      },
      camp() { h = 3; const x0 = flat(7, h); ents.push({ id: id('camp'), type: 'camp', x: (x0 + 3) * TILE, y: topY(h) - 32, w: 32, h: 32 }); }
    };
    /* Wissensorte: Rollen liegen abseits des Hauptwegs und wollen erklettert werden */
    const SPOT = {
      climb() {
        // großer, verzweigter Kletterbereich bis weit nach oben
        h = 3; const W = 30; const x0 = flat(W, h);
        const used = [];
        const free = (px, py, len) => used.every((u) => px + len + 1 < u.x || px > u.x + u.len + 1 || Math.abs(py - u.y) >= 4);
        const put = (px, py, len) => { plat(px, py, len); used.push({ x: px, y: py, len }); };
        let cx = x0 + R.int(2, 5), cy = h + 2, dir = 1, guard = 0;
        put(cx, cy, 3);
        const path = [{ x: cx, y: cy, len: 3 }];
        while (cy < ROWS - 5 && guard++ < 60) {
          const len = R.int(2, 4);
          const ny = cy + R.pick([2, 3, 3]);
          let nx = dir > 0 ? cx + path[path.length - 1].len + R.int(1, 3) : cx - len - R.int(1, 3);
          if (nx < x0 + 1 || nx + len > x0 + W - 1) { dir = -dir; continue; }
          if (!free(nx, ny, len)) { dir = -dir; continue; }
          put(nx, ny, len); path.push({ x: nx, y: ny, len }); cx = nx; cy = ny;
          if (R.chance(0.45)) dir = -dir;
        }
        const top = path[path.length - 1];
        scroll(top.x + Math.floor(top.len / 2), top.y + 1);
        // Seitenäste mit Münzen, Truhe oder Fragenblock
        path.slice(1, -1).forEach((pp, i) => {
          if (!R.chance(0.45)) return;
          const sd = R.chance(0.5) ? 1 : -1;
          const bx = sd > 0 ? pp.x + pp.len + 2 : pp.x - 5, by = pp.y + R.pick([0, 1]);
          if (bx < x0 + 1 || bx + 3 > x0 + W - 1 || !free(bx, by, 3)) return;
          put(bx, by, 3);
          if (i % 3 === 0) ents.push({ id: id('chest'), type: 'chest', x: (bx + 1) * TILE + 4, y: (ROWS - by - 1) * TILE - 28, w: 34, h: 28 });
          else coinArc(bx, by + 1, 3);
        });
        coinArc(path[1] ? path[1].x : x0 + 4, (path[1] ? path[1].y : h) + 1, 3);
      },
      tower() {
        h = 3; const x0 = flat(13, h);
        const left = R.chance(0.5);
        const a = left ? 2 : 7, b2 = left ? 7 : 2;
        plat(x0 + a, h + 2, 3); plat(x0 + b2, h + 5, 3); plat(x0 + a, h + 8, 3);
        scroll(x0 + a + 1, h + 9);
        coinArc(x0 + b2, h + 6, 3);
      },
      island() {
        h = 3; flat(5, h);
        const g0 = grid.length; for (let j = 0; j < 10; j++) col(0);
        flat(5, h);
        ents.push({ id: id('mover'), type: 'mover', x: g0 * TILE, y: topY(h + 2), w: 96, h: 14, x1: (g0 - 1) * TILE, x2: (g0 + 8) * TILE, vx: 80 });
        plat(g0 + 4, h + 4, 3);
        scroll(g0 + 5, h + 5);
        coinArc(g0 + 1, h + 3, 7);
      },
      highpath() {
        h = 3; const x0 = flat(20, h);
        for (const sx of [x0 + 5, x0 + 6, x0 + 10, x0 + 11, x0 + 15, x0 + 16]) grid[sx][ROWS - h - 1] = E_SPIKE;
        plat(x0 + 2, h + 2, 2); plat(x0 + 5, h + 4, 3); plat(x0 + 10, h + 5, 3); plat(x0 + 15, h + 3, 2);
        scroll(x0 + 11, h + 6);
        coinArc(x0 + 5, h + 5, 3);
      }
    };
    const spotKinds = ['climb'].concat(R.shuffle(['climb', 'island', 'highpath', 'climb', 'tower', 'island', 'climb']));
    let spotI = 0;
    const hasChain = C.templates.some((tp) => tp.world === worldId && tp.type === 'chain');
    const order = R.shuffle(['enemies', 'enemies', 'enemies', 'gaps', 'gaps', 'gate', 'gate', 'machine', 'forge', 'chest', 'stairs', 'spikes'].concat(hasChain ? ['golem'] : []));
    // Simulations-Hebel nicht zweimal, Rechen-Tore verteilt
    SPOT[spotKinds[spotI++]]();
    order.forEach((sg, i) => {
      const start = grid.length;
      SEG[sg]();
      if (ti < topics.length && i % 2 === 0) SPOT[spotKinds[spotI++ % spotKinds.length]]();
      if (i % 4 === 3) SEG.camp();
    });
    while (ti < topics.length) SPOT[spotKinds[spotI++ % spotKinds.length]]();
    SEG.camp();

    /* --- Boss-Arena --- */
    h = 3;
    const a0 = flat(4, h);
    const arenaStart = grid.length;
    flat(30, h);
    for (let y = 0; y < ROWS - h; y++) grid[grid.length - 1][y] = E_WALL;
    plat(arenaStart + 5, 5, 4); plat(arenaStart + 21, 5, 4);
    ents.push({ id: id('arena'), type: 'arena', x: arenaStart * TILE, y: 0, w: TILE, h: LH, wallX: arenaStart - 1, x0: arenaStart, x1: grid.length - 1 });
    [[arenaStart + 6, 6], [arenaStart + 14, 3], [arenaStart + 22, 6]].forEach(([cx, ch]) => ents.push({ id: id('crystal'), type: 'crystal', x: cx * TILE + 4, y: topY(ch) - 36, w: 28, h: 36, cd: 0 }));
    ents.push({ id: id('boss'), type: 'boss', x: (arenaStart + 15) * TILE, y: 3 * TILE, w: 70, h: 70, name: roster.boss.name, icon: roster.boss.icon, look: roster.boss.look });
    return { grid, ents, cols: grid.length, start: { x: 3 * TILE, y: topY(3) - 40 }, arena: { x0: arenaStart, x1: grid.length - 1, h } };
  }

  /* ==================================================================== */
  /*  Spielzustand                                                         */
  /* ==================================================================== */
  let G = null; // aktuelles Spiel

  A.hasSave = () => !!S.data.adv;
  A.start = function (worldId, fresh) {
    const st = K.stats();
    const GEN = 9; // Version des Levelgenerators: alte Spielstände bekommen ein neues Level
    if (fresh || !S.data.adv || S.data.adv.world !== worldId || S.data.adv.gen !== GEN) {
      S.data.adv = { world: worldId, seed: Math.floor(Math.random() * 1e9), cp: null, hp: st.maxHp, coins: 0, coinTotal: 0, runes: 0, jokers: st.fifty, solved: {}, learned: [], correct: 0, answered: 0, xp: 0, helps: 0, gen: GEN, started: Date.now() };
      S.world(worldId).runs++;
      S.data.stats.runs++;
      S.save();
    }
    launch();
  };

  function launch() {
    const save = S.data.adv;
    const lvl = generate(save.world, save.seed);
    const st = K.stats();
    // gelöste Objekte anwenden
    lvl.ents = lvl.ents.filter((e) => {
      if (!save.solved[e.id]) return true;
      if (e.type === 'gate') for (let y = e.ty0; y < e.ty1; y++) lvl.grid[e.tx][y] = E_EMPTY;
      if (e.type === 'lever') for (let x = e.bridge[0]; x <= e.bridge[1]; x++) lvl.grid[x][e.bridge[2]] = E_BRIDGE;
      if (e.type === 'qblock') { lvl.grid[e.tx][e.ty] = E_QB_USED; return false; }
      return e.type === 'lever' || e.type === 'camp' ? (e.done = true) : false;
    });
    const spawn = save.cp || lvl.start;
    G = {
      lvl, save, st, theme: THEMES[save.world] || THEMES[1], world: C.world(save.world),
      p: { x: spawn.x, y: spawn.y, w: 22, h: 34, vx: 0, vy: 0, onGround: false, coyote: 0, buffer: 0, face: 1, inv: 0, safe: { x: spawn.x, y: spawn.y }, anim: 0 },
      cam: 0, camY: LH - VH, keys: {}, pressed: {}, paused: false, overlay: null, t: 0, msg: null, bossMode: false, shots: [], particles: [], running: true
    };
    G.maxHp = st.maxHp;
    if (save.hp > G.maxHp) save.hp = G.maxHp;
    if (!save.learned) save.learned = [];
    buildScreen();
    if (save.bossActive) enterArena(true);
    if (!save.welcomed) welcome();
  }

  /* ==================================================================== */
  /*  Bildschirm, Eingabe                                                  */
  /* ==================================================================== */
  function buildScreen() {
    const root = U.clear(document.getElementById('app'));
    root.className = 'screen-adv';
    const wrap = el('div', { class: 'adv-wrap' });
    const canvas = el('canvas', { class: 'adv-canvas', width: VW, height: VH, tabindex: 0 });
    const overlay = el('div', { class: 'adv-overlay hidden' });
    const bar = el('div', { class: 'adv-bar' },
      el('button', { class: 'btn small ghost', text: '⏸ Pause (Esc)', onclick: () => pause(true) }),
      el('button', { class: 'btn small ghost', text: '📓 Notizbuch (N)', onclick: () => notebook() }),
      el('span', { class: 'muted small', text: 'A/D laufen · Leertaste springen · E benutzen' }));
    wrap.appendChild(canvas); wrap.appendChild(overlay);
    root.appendChild(bar); root.appendChild(wrap);
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) wrap.appendChild(touchPad());
    G.canvas = canvas; G.ctx = canvas.getContext('2d'); G.overlayEl = overlay;
    resize();
    window.addEventListener('resize', resize);
    canvas.focus();
    G.last = performance.now(); G.acc = 0;
    requestAnimationFrame(loop);
  }
  function resize() {
    if (!G || !G.canvas) return;
    const dpr = window.devicePixelRatio || 1;
    G.canvas.width = VW * dpr; G.canvas.height = VH * dpr;
    G.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function touchPad() {
    const mk = (label, key) => {
      const b = el('button', { class: 'tp-btn', text: label });
      const on = (e) => { e.preventDefault(); if (!G.keys[key]) G.pressed[key] = true; G.keys[key] = true; };
      const off = (e) => { e.preventDefault(); G.keys[key] = false; };
      b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
      return b;
    };
    return el('div', { class: 'touchpad' }, el('div', {}, mk('◀', 'left'), mk('▶', 'right')), el('div', {}, mk('E', 'use'), mk('⤒', 'jump')));
  }
  const KEYMAP = { a: 'left', arrowleft: 'left', d: 'right', arrowright: 'right', w: 'jump', arrowup: 'jump', ' ': 'jump', e: 'use', enter: 'use', s: 'down', arrowdown: 'down' };
  function onKey(e, down) {
    if (!G || !G.running) return;
    if (G.overlay) { if (e.key === 'Escape' && down) { const r = G.overlayEl.querySelector('.retreat'); if (r) r.click(); } return; } // Eingaben gehören dem Aufgabenfenster
    if (e.key === 'Escape' && down) { pause(!G.paused); return; }
    if ((e.key === 'n' || e.key === 'N') && down) { notebook(); return; }
    const k = KEYMAP[e.key.toLowerCase()];
    if (!k) return;
    e.preventDefault();
    if (down && !G.keys[k]) G.pressed[k] = true;
    G.keys[k] = down;
  }
  /* Notausgang: tritt in einer Aufgabe ein Fehler auf, bleibt man nie im Fenster stecken */
  window.addEventListener('error', () => {
    if (!G || !G.overlay || !G.overlayEl) return;
    if (G.overlayEl.querySelector('.adv-sticky')) return;
    const box = G.overlayEl.querySelector('.adv-task') || G.overlayEl;
    const b = el('button', { class: 'btn primary big', text: 'Weiter spielen ➜', onclick: () => closeOverlay() });
    box.appendChild(el('div', { class: 'adv-sticky' }, el('span', { class: 'small muted', text: 'Hier ist etwas schiefgelaufen. Die Aufgabe wird übersprungen.' }), b));
  });
  document.addEventListener('keydown', (e) => onKey(e, true));
  document.addEventListener('keyup', (e) => onKey(e, false));

  /* ==================================================================== */
  /*  Physik                                                               */
  /* ==================================================================== */
  function tileAt(tx, ty) {
    const g = G.lvl.grid;
    if (tx < 0) return E_WALL;
    if (tx >= g.length) return E_WALL;
    if (ty < 0) return E_EMPTY;
    if (ty >= ROWS) return E_EMPTY;
    return g[tx][ty];
  }
  const solid = (tx, ty) => SOLID.has(tileAt(tx, ty));
  function moveX(o, dx) {
    o.x += dx;
    const y0 = Math.floor(o.y / TILE), y1 = Math.floor((o.y + o.h - 1) / TILE);
    if (dx > 0) { const tx = Math.floor((o.x + o.w) / TILE); for (let ty = y0; ty <= y1; ty++) if (solid(tx, ty)) { o.x = tx * TILE - o.w - 0.01; o.vx = 0; return tileAt(tx, ty); } }
    if (dx < 0) { const tx = Math.floor(o.x / TILE); for (let ty = y0; ty <= y1; ty++) if (solid(tx, ty)) { o.x = (tx + 1) * TILE + 0.01; o.vx = 0; return tileAt(tx, ty); } }
    return 0;
  }
  function moveY(o, dy) {
    o.y += dy;
    const x0 = Math.floor(o.x / TILE), x1 = Math.floor((o.x + o.w - 1) / TILE);
    if (dy > 0) { const ty = Math.floor((o.y + o.h) / TILE); for (let tx = x0; tx <= x1; tx++) if (solid(tx, ty)) { o.y = ty * TILE - o.h; o.vy = 0; return { ground: true }; } }
    if (dy < 0) { const ty = Math.floor(o.y / TILE); for (let tx = x0; tx <= x1; tx++) if (solid(tx, ty)) { o.y = (ty + 1) * TILE; o.vy = 0; return { head: { tx, ty } }; } }
    return {};
  }
  const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  function step(dt) {
    const p = G.p, k = G.keys;
    G.t += dt;
    // Laufen
    const dir = (k.left ? -1 : 0) + (k.right ? 1 : 0);
    if (dir) { p.vx += dir * ACC * dt; p.face = dir; } else p.vx -= Math.sign(p.vx) * Math.min(Math.abs(p.vx), ACC * 1.3 * dt);
    p.vx = U.clamp(p.vx, -RUN, RUN);
    // Springen mit Coyote-Zeit und Puffer
    if (G.pressed.jump) p.buffer = 0.13;
    p.buffer -= dt; p.coyote -= dt;
    if (p.buffer > 0 && p.coyote > 0) { p.vy = -JUMP; p.buffer = 0; p.coyote = 0; SQ.sfx && tone(); dust(p.x + p.w / 2, p.y + p.h, 6); }
    if (!k.jump && p.vy < -200) p.vy += GRAV * 1.6 * dt; // kurzer Sprung bei kurzem Druck
    p.vy = Math.min(MAXFALL, p.vy + GRAV * dt);
    // bewegliche Plattformen vorrücken
    let ride = null;
    for (const m of G.lvl.ents) if (m.type === 'mover') {
      const nx = m.x + m.vx * dt;
      if (nx < m.x1 || nx > m.x2) m.vx = -m.vx;
      m.dx = m.vx * dt; m.x += m.dx;
    }
    const prevBottom = p.y + p.h; const wasGround = p.onGround; const fallV = p.vy;
    moveX(p, p.vx * dt);
    const r = moveY(p, p.vy * dt);
    p.onGround = !!r.ground;
    if (p.vy >= 0) for (const m of G.lvl.ents) if (m.type === 'mover' && p.x + p.w > m.x + 2 && p.x < m.x + m.w - 2 && prevBottom <= m.y + 4 && p.y + p.h >= m.y) {
      p.y = m.y - p.h; p.vy = 0; p.onGround = true; ride = m;
    }
    if (ride) { moveX(p, ride.dx); }
    if (p.onGround) { p.coyote = 0.1; if (!ride && !onSpike()) p.safe = { x: p.x, y: p.y }; if (!wasGround && fallV > 380) { dust(p.x + p.w / 2, p.y + p.h, 8); p.squash = 0.18; } }
    if (p.squash > 0) p.squash -= dt;
    if (r.head) bumpHead(r.head);
    p.anim += Math.abs(p.vx) * dt;
    if (p.inv > 0) p.inv -= dt;
    // Stacheln, Abgrund
    if (onSpike() && p.inv <= 0) { hurt(10, 'Autsch, Stacheln!'); p.vy = -420; }
    if (p.y > LH + 60) { hurt(15, 'In den Abgrund gefallen!'); respawnSafe(); }
    // Kamera
    const target = G.bossMode ? U.clamp(G.lvl.arena.x0 * TILE - 0, 0, G.lvl.cols * TILE - VW) : U.clamp(p.x - VW * 0.4, 0, G.lvl.cols * TILE - VW);
    G.cam += (target - G.cam) * Math.min(1, dt * 8);
    const ty = U.clamp(p.y - VH * 0.55, 0, LH - VH);
    G.camY += (ty - G.camY) * Math.min(1, dt * 6);
    // Objekte
    for (const e of G.lvl.ents) updateEnt(e, dt);
    G.lvl.ents = G.lvl.ents.filter((e) => !e.gone);
    if (G.bossMode) updateBoss(dt);
    G.particles = G.particles.filter((q) => (q.life -= dt) > 0);
    for (const q of G.particles) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 600 * dt; }
    if (G.msg && (G.msg.t -= dt) <= 0) G.msg = null;
    G.pressed = {};
    if (G.save.hp <= 0 && !G.overlay) faint();
  }
  function tone() { /* kleiner Sprungton */ try { if (localStorage.getItem('sq-mute') !== '1') { SQ.sfx.jump && SQ.sfx.jump(); } } catch (e) { /* */ } }
  function onSpike() {
    const p = G.p; const ty = Math.floor((p.y + p.h - 2) / TILE);
    return tileAt(Math.floor((p.x + 3) / TILE), ty) === E_SPIKE || tileAt(Math.floor((p.x + p.w - 3) / TILE), ty) === E_SPIKE;
  }
  function respawnSafe() { const p = G.p; p.x = p.safe.x; p.y = p.safe.y - 4; p.vx = 0; p.vy = 0; p.inv = 1.2; }
  function say(text, t) { G.msg = { text, t: t || 2.5 }; }
  function dust(x, y, n) { for (let i = 0; i < n; i++) G.particles.push({ x: x + (Math.random() - 0.5) * 16, y: y - 2, vx: (Math.random() - 0.5) * 120, vy: -Math.random() * 90, life: 0.35 + Math.random() * 0.25, color: 'rgba(230,220,200,0.8)', size: 4 }); }
  function burst(x, y, color, n) { for (let i = 0; i < (n || 14); i++) G.particles.push({ x, y, vx: (Math.random() - 0.5) * 320, vy: -Math.random() * 380, life: 0.6 + Math.random() * 0.4, color }); }

  function hurt(amount, why) {
    const p = G.p;
    if (p.inv > 0 && why !== 'answer') return 0;
    const d = Math.max(2, amount - G.st.armor);
    G.save.hp -= d; p.inv = 1.1;
    SQ.sfx.hit();
    if (why && why !== 'answer') say(why + ' −' + d + ' LP', 1.6);
    S.save();
    return d;
  }
  function faint() {
    if (!G || G.overlay || G.save.hp > 0) return;
    const save = G.save;
    SQ.sfx.lose();
    S.data.adv = null; S.save();
    openOverlay({
      title: '💀 Du bist gefallen',
      html: '<p>Das Kapitel beginnt <b>von vorn</b>, mit einer neuen Karte. Münzen, Runen und dein Notizbuch aus diesem Lauf sind weg.</p>' +
        '<p>Was bleibt: deine Erfahrung (Level ' + S.data.level + '), deine Skillpunkte und alles, was du über die Themen gelernt hast.</p>' +
        '<p class="muted small">In diesem Lauf: ' + save.correct + ' von ' + save.answered + ' Antworten richtig, +' + save.xp + ' XP.</p>',
      button: 'Kapitel neu starten',
      onClose: () => { G.running = false; A.start(save.world, true); },
      extra: [el('button', { class: 'btn', text: 'Skilltree', onclick: () => { G.running = false; SQ.ui.show('skills'); } }), el('button', { class: 'btn', text: 'Hauptmenü', onclick: () => { G.running = false; SQ.ui.show('hub'); } })]
    });
  }

  /* Begrüßung beim Levelstart */
  function welcome() {
    const w = G.world;
    G.save.welcomed = true; S.save();
    openOverlay({
      title: w.icon + ' ' + w.world,
      html: '<p class="muted">' + w.vorlesung + ': ' + w.title + '</p>' +
        '<p><b>Steuerung:</b> A/D oder Pfeiltasten laufen · Leertaste oder W springen · E benutzen · N Notizbuch · Esc Pause</p>' +
        '<p><b>So lernst du hier:</b> Sammle die leuchtenden <b>📜 Wissensrollen</b>. Jede erklärt dir ein Thema und landet in deinem Notizbuch. Gegner, Tore und Maschinen fragen nur Themen ab, die du schon gefunden hast.</p>' +
        '<p>Weißt du nicht weiter, gibt dir <b>💡 Denkanstoß</b> einen Hinweis, ohne die Lösung zu verraten. Ein zweiter Klick zeigt Ansatz und Formeln. Jede Stufe kostet 5 LP, und die Aufgabe bringt nur halbe XP. Nach der Antwort erfährst du, warum die Lösung stimmt.</p>' +
        '<p><b>Gegner lohnen sich:</b> Jeder besiegte Gegner lässt Beute fallen (🛡️ Schild, 💡 Gratis-Denkanstoß, 🗡️ Schaden, 🧪 Heilung, 🎲 Joker) und einen ◆ Wissenssplitter zum Thema seiner Fragen. Am Boss treffen Kristall-Fragen zu diesen Themen härter. Richtige Antworten in Folge bauen eine 🔥 Kombo auf (mehr Schaden). Jeder ausgelassene Gegner macht den Boss stärker.</p>' +
        '<p><b>Achtung:</b> Fällst du (0 LP), beginnt das Kapitel von vorn. Lagerfeuer heilen und speichern deinen Stand, falls du zwischendurch aufhörst.</p>',
      button: 'Los geht\'s'
    });
  }

  /* Wissensrolle: Lernkarte zeigen und ins Notizbuch übernehmen */
  function learnScroll(e) {
    const ti = C.topicInfo(e.topic);
    openOverlay({
      title: '📜 Neues Wissen: ' + ti.name,
      html: SQ.tasks.lessonHtml(e.topic) + '<p class="muted small">Steht ab jetzt in deinem Notizbuch (Taste N). Gegner können dich nun zu diesem Thema fragen.</p>',
      button: 'Verstanden',
      onClose: () => { if (!G.save.learned.includes(e.topic)) G.save.learned.push(e.topic); solve(e); }
    });
    SQ.sfx.coin && SQ.sfx.coin();
  }

  /* Notizbuch: alle in diesem Lauf gefundenen Lernkarten */
  function notebook() {
    if (!G || G.overlay) return;
    const L = G.save.learned;
    const box = el('div', { class: 'adv-task notebook' },
      el('div', { class: 'adv-task-title', text: '📓 Notizbuch' }),
      el('div', { class: 'muted small', text: L.length ? L.length + ' von ' + G.world.topics.length + ' Themen gefunden. Klick auf ein Thema zum Aufklappen.' : 'Noch leer. Sammle 📜 Wissensrollen im Level.' }));
    L.forEach((tid, i) => {
      const body = el('div', { class: 'nb-body' + (i === L.length - 1 ? '' : ' hidden'), html: SQ.tasks.lessonHtml(tid) });
      const head = el('button', { class: 'nb-head', text: '📖 ' + C.topicInfo(tid).name });
      head.addEventListener('click', () => body.classList.toggle('hidden'));
      box.appendChild(el('div', { class: 'nb-item' }, head, body));
    });
    box.appendChild(el('div', { class: 'row-btns' }, el('button', { class: 'btn primary', text: 'Zurück ins Spiel', onclick: () => closeOverlay() })));
    showOverlayNode(box);
  }

  /* ==================================================================== */
  /*  Objekte                                                              */
  /* ==================================================================== */
  function updateEnt(e, dt) {
    if (e.gone || G.overlay) return;
    const p = G.p;
    switch (e.type) {
      case 'coin':
        if (overlap(p, e)) { e.gone = true; G.save.coins++; G.save.coinTotal = (G.save.coinTotal || 0) + 1; SQ.sfx.coin && SQ.sfx.coin(); if (G.save.coinTotal % 25 === 0) { G.save.jokers++; say('🎲 25 Münzen: +1 Joker 50:50', 2.5); } }
        break;
      case 'enemy': {
        if (e.stun > 0) { e.stun -= dt; break; }
        e.x += e.vx * dt;
        if (e.x < e.x1 || e.x > e.x2 || !solid(Math.floor((e.x + (e.vx > 0 ? e.w : 0)) / TILE), Math.floor((e.y + e.h + 2) / TILE))) { e.vx = -e.vx; e.x += e.vx * dt * 2; }
        if (overlap(p, e) && !G.overlay) {
          const stomp = p.vy > 80 && p.y + p.h - e.y < 16;
          if (stomp) { p.vy = -420; e.stun = 99; }
          else if (p.inv > 0) break;
          fightEnemy(e, stomp);
        }
        break;
      }
      case 'golem': {
        e.x += e.vx * dt; if (e.x < e.x1 || e.x > e.x2) { e.vx = -e.vx; e.x += e.vx * dt * 2; }
        if (overlap(p, e) && !G.overlay && p.inv <= 0) fightChain(e);
        break;
      }
      case 'qblock': break;
      case 'gate':
        if (!G.overlay && G.pressed.use && near(e, 40)) gateTask(e);
        else if (!G.overlay && near(e, 4) && Math.abs(G.p.vx) < 1 && G.keys.right) gateHint(e);
        break;
      case 'lever': if (!e.done && G.pressed.use && near(e, 24)) leverTask(e); break;
      case 'anvil': if (G.pressed.use && near(e, 24)) anvilTask(e); break;
      case 'chest': if (G.pressed.use && near(e, 24)) chestTask(e); break;
      case 'camp':
        if (near(e, 10) && !e.lit) { e.lit = true; G.save.cp = { x: e.x, y: e.y - 6 }; G.save.hp = Math.max(G.save.hp, Math.round(G.maxHp * 0.5)); S.save(); say('🔥 Lagerfeuer: Stand gespeichert. E zum Wiederholen (heilt).', 3); }
        if (G.pressed.use && near(e, 24)) campTask(e);
        break;
      case 'sign': break;
      case 'scroll': if (overlap(p, e)) learnScroll(e); break;
      case 'arena': if (!G.bossMode && p.x > e.x + 20) enterArena(false); break;
      case 'crystal': if (e.cd > 0) e.cd -= dt; if (G.bossMode && e.cd <= 0 && overlap(p, e) && !G.overlay) crystalTask(e); break;
      default: break;
    }
  }
  function near(e, pad) { const p = G.p; return p.x < e.x + e.w + pad && p.x + p.w > e.x - pad && p.y < e.y + e.h + pad && p.y + p.h > e.y - pad; }
  let lastHint = 0;
  function gateHint() { if (G.t - lastHint > 3) { lastHint = G.t; say('🔒 Ein Wissens-Tor. Drücke E, um es zu öffnen.', 2.5); } }
  function bumpHead(hd) {
    if (tileAt(hd.tx, hd.ty) !== E_QB) return;
    const e = G.lvl.ents.find((q) => q.type === 'qblock' && q.tx === hd.tx && q.ty === hd.ty);
    if (!e || G.overlay) return;
    task({
      title: '❓ Fragenblock', sub: 'Bonusfrage: richtig gibt 5 Münzen. Falsch kostet nichts.', types: ['mc', 'tf', 'graph', 'pick'], easy: e.easy, noPenalty: true,
      onResult: (ok) => { if (ok) { G.save.coins += 5; G.save.coinTotal = (G.save.coinTotal || 0) + 5; } G.lvl.grid[e.tx][e.ty] = E_QB_USED; solve(e); }
    });
  }

  /* ---------- Aufgaben im Level ---------- */
  function solve(e) { G.save.solved[e.id] = true; e.gone = e.type !== 'lever' && e.type !== 'camp'; S.save(); }
  function fightEnemy(e, stomp) {
    e.stun = 0;
    if (!e.maxHp) { e.maxHp = e.easy ? 20 : 32; e.hp = e.maxHp; }
    let streak = 0;
    const fought = new Set();
    const freeFirst = stomp;
    const pre = e.maxHp - e.hp;
    if (stomp) { e.hp -= 8; burst(e.x + e.w / 2, e.y, '#f2c14e', 10); }
    const arena = el('div', { class: 'battle-arena' });
    const drawArena = (hitEnemy, hitPlayer) => {
      U.clear(arena);
      const pBar = Math.max(0, G.save.hp) / G.maxHp * 100, eBar = Math.max(0, e.hp) / e.maxHp * 100;
      arena.appendChild(el('div', { class: 'ba-side' + (hitPlayer ? ' shake' : '') }, el('div', { class: 'ba-icon', text: '🧑‍🎓' }), el('div', { class: 'ba-name', text: 'Du' }),
        el('div', { class: 'hpbar player' }, el('div', { class: 'hpfill', style: { width: pBar + '%' } }), el('span', { class: 'hptext', text: Math.max(0, Math.round(G.save.hp)) + ' / ' + G.maxHp })),
        el('div', { class: 'small muted', text: '🔥 Serie ' + streak + ' · 🎲 ' + G.save.jokers })));
      arena.appendChild(el('div', { class: 'ba-vs', text: '⚔️' }));
      arena.appendChild(el('div', { class: 'ba-side' + (hitEnemy ? ' shake' : '') }, el('div', { class: 'ba-icon enemy', text: e.icon }), el('div', { class: 'ba-name', text: e.name }),
        el('div', { class: 'hpbar enemy' }, el('div', { class: 'hpfill', style: { width: eBar + '%' } }), el('span', { class: 'hptext', text: Math.max(0, Math.round(e.hp)) + ' / ' + e.maxHp }))));
    };
    const round = (first) => {
      drawArena();
      task({
        title: e.icon + ' Kampf: ' + e.name,
        sub: (first && pre > 0 ? 'Der Gegner ist noch angeschlagen aus eurem letzten Kampf (−' + pre + ' LP), du hattest dich zurückgezogen. ' : '') + (first && freeFirst ? 'Volltreffer von oben: Dein Sprung hat ihm 8 LP abgezogen, und der erste Fehler in diesem Kampf kostet nichts.' : 'Jede richtige Antwort ist ein Treffer, jede falsche trifft dich.'),
        header: () => arena,
        types: ['mc', 'mc', 'mc', 'tf', 'graph', 'pick', 'ms'], easy: e.easy, noPenalty: first && freeFirst, dmg: 9, retreat: true,
        onAnswered: (ok, info) => {
          if (ok) {
            streak++;
            const crit = Math.random() < G.st.crit;
            fought.add(info.topic);
            let d = (G.st.baseDmg + G.save.runes + (G.save.dmgBonus || 0)) * (TYPE_MULT[info.type] || 1) * (1 + Math.max(0, streak - 1) * G.st.streakBonus) * comboMult() * (crit ? G.st.critMult : 1);
            d = Math.round(d); e.hp -= d; drawArena(true, false);
            return (crit ? '💥 Kritisch! ' : '⚔️ ') + '−' + d + ' für ' + e.name;
          }
          streak = 0; drawArena(false, true);
          return '';
        },
        nextLabel: () => (e.hp <= 0 ? '🏆 Sieg! Weiter ➜' : G.save.hp <= 0 ? 'Weiter' : 'Nächste Runde ➜'),
        onRetreat: () => { const p = G.p; p.vx = (p.x < e.x ? -1 : 1) * 380; p.vy = -300; p.inv = 1.6; e.vx = (p.x < e.x ? 1 : -1) * Math.abs(e.vx); say('↩ Rückzug! Der Gegner wartet auf dich.', 2.2); },
        onResult: () => {
          if (e.hp <= 0) { burst(e.x + e.w / 2, e.y + e.h / 2, '#f2c14e', 24); G.save.coins += e.easy ? 2 : 4; solve(e); dropLoot(e, fought); return; }
          if (G.save.hp <= 0) return;
          setTimeout(() => { if (!G.overlay) round(false); }, 20);
        }
      });
    };
    round(true);
  }
  /* ---------- Beute: besiegte Gegner machen dich für diesen Lauf stärker ---------- */
  const LOOT = [
    { id: 'shield', icon: '🛡️', name: 'Schild-Ladung', desc: 'fängt den nächsten Fehler ab', apply: (s) => { s.shields = (s.shields || 0) + 1; } },
    { id: 'hint', icon: '💡', name: 'Gratis-Denkanstoß', desc: 'ein Denkanstoß ohne Kosten', apply: (s) => { s.freeHints = (s.freeHints || 0) + 1; } },
    { id: 'dmg', icon: '🗡️', name: 'Scharfe Klinge', desc: '+2 Schaden für diesen Lauf', apply: (s) => { s.dmgBonus = (s.dmgBonus || 0) + 2; } },
    { id: 'heal', icon: '🧪', name: 'Heiltrank', desc: '+20 LP', apply: (s) => { s.hp = Math.min(G.maxHp, s.hp + 20); } },
    { id: 'joker', icon: '🎲', name: 'Joker', desc: '+1 Joker 50:50', apply: (s) => { s.jokers++; } }
  ];
  function comboMult() { return 1 + Math.min(10, G.save.combo || 0) * 0.08; }
  function dropLoot(e, topics, big) {
    const s = G.save;
    s.shards = s.shards || {};
    const names = [];
    topics.forEach((tp) => { if (tp && tp !== '*') { s.shards[tp] = (s.shards[tp] || 0) + (big ? 2 : 1); names.push(C.topicInfo(tp).name); } });
    const R = U.makeRng();
    const items = big ? R.sample(LOOT, 2) : [R.pick(LOOT)];
    items.forEach((it) => it.apply(s));
    S.save();
    const txt = items.map((it) => it.icon + ' ' + it.name).join(', ') + (names.length ? ' · ◆ Splitter: ' + names.join(', ') : '');
    say('🏆 ' + e.name + ' besiegt! Beute: ' + txt, 4);
    for (let i = 0; i < 12; i++) G.particles.push({ x: e.x + e.w / 2, y: e.y, vx: (Math.random() - 0.5) * 200, vy: -200 - Math.random() * 200, life: 1, color: '#c792ea', size: 7 });
  }

  /* Golem: eine große Aufgabe in Schritten, jeder richtige Schritt bricht ein Stück ab */
  function fightChain(e) {
    if (!e.chain) {
      const learned = G.save.learned && G.save.learned.length ? G.save.learned : null;
      const pk = C.pick({ world: G.save.world, types: ['chain'], recent: G.save.recent || [], topics: learned, echo: false });
      e.chain = pk.task; e.chain.tplId = pk.tpl.id; e.step = 0;
      e.maxHp = e.chain.steps.length; e.hp = e.maxHp;
    }
    const ch = e.chain;
    const arena = el('div', { class: 'battle-arena' });
    const drawArena = (hit) => {
      U.clear(arena);
      const pBar = Math.max(0, G.save.hp) / G.maxHp * 100;
      arena.appendChild(el('div', { class: 'ba-side' }, el('div', { class: 'ba-icon', text: '🧑‍🎓' }), el('div', { class: 'ba-name', text: 'Du' }),
        el('div', { class: 'hpbar player' }, el('div', { class: 'hpfill', style: { width: pBar + '%' } }), el('span', { class: 'hptext', text: Math.max(0, Math.round(G.save.hp)) + ' / ' + G.maxHp }))));
      arena.appendChild(el('div', { class: 'ba-vs', text: '⚔️' }));
      const pips = el('div', { class: 'pips' });
      for (let i = 0; i < e.maxHp; i++) pips.appendChild(el('span', { class: 'pip' + (i < e.step ? ' broken' : '') }));
      arena.appendChild(el('div', { class: 'ba-side' + (hit ? ' shake' : '') }, el('div', { class: 'ba-icon enemy', text: e.icon }), el('div', { class: 'ba-name', text: e.name }), pips, el('div', { class: 'small muted', text: (e.maxHp - e.step) + ' von ' + e.maxHp + ' Teilen übrig' })));
    };
    const round = () => {
      const st = ch.steps[e.step];
      const done = ch.steps.slice(0, e.step).map((q, i) => '<div class="chain-done">✅ Schritt ' + (i + 1) + ': ' + q.prompt + ' = <b>' + U.fmt(q.answer, 4) + (q.unit ? ' ' + q.unit : '') + '</b></div>').join('');
      const fixed = {
        type: 'number', topic: ch.topic, tplId: ch.tplId,
        prompt: '<div class="chain-intro">' + ch.intro + '</div>' + done + '<div class="chain-step"><b>Schritt ' + (e.step + 1) + ' von ' + ch.steps.length + ':</b> Berechne ' + st.prompt + '.</div>',
        answer: st.answer, unit: st.unit || '', unitText: st.unit || '', tol: st.tol || 0.02, hint: st.hint, explain: st.explain
      };
      drawArena();
      task({
        title: e.icon + ' ' + e.name, sub: 'Ein großer Gegner, eine große Aufgabe: Jeder richtige Rechenschritt bricht ein Stück ab. Ergebnisse aus früheren Schritten darfst du weiterverwenden.',
        header: () => arena, fixedTask: fixed, dmg: 8, retreat: true,
        onAnswered: (ok) => { if (ok) { e.step++; drawArena(true); return '🪨 Ein Stück bricht ab!'; } return ''; },
        nextLabel: () => (e.step >= e.maxHp ? '🏆 Golem zerfällt! Weiter ➜' : G.save.hp <= 0 ? 'Weiter' : 'Nächster Schritt ➜'),
        onRetreat: () => { const p = G.p; p.vx = (p.x < e.x ? -1 : 1) * 380; p.vy = -300; p.inv = 1.6; say('↩ Rückzug! Dein Fortschritt am Golem bleibt.', 2.2); },
        onResult: () => {
          if (e.step >= e.maxHp) {
            burst(e.x + e.w / 2, e.y + e.h / 2, '#c9a26a', 40); G.save.coins += 10; G.save.runes++; dropLoot(e, new Set([ch.topic]), true);
            const xp = S.gainXp(25); G.save.xp += xp.amount; solve(e); say('🏆 ' + e.name + ' besiegt! +1 Rune, +' + xp.amount + ' XP', 3); return;
          }
          if (G.save.hp <= 0) return;
          setTimeout(() => { if (!G.overlay) round(); }, 20);
        }
      });
    };
    round();
  }
  function gateTask(e) {
    task({
      title: '🔒 Wissens-Tor', sub: 'Das Tor öffnet sich nur mit der richtigen Antwort.', types: e.easy ? ['mc'] : ['mc', 'mc', 'ms', 'pick', 'graph', 'number'], easy: e.easy, dmg: 8,
      onResult: (ok) => { if (ok) { for (let y = e.ty0; y < e.ty1; y++) G.lvl.grid[e.tx][y] = E_EMPTY; burst(e.x + 16, e.y + e.h / 2, '#5bc0eb', 24); solve(e); } }
    });
  }
  function leverTask(e) {
    task({
      title: '🔧 Brücken-Maschine', sub: 'Stelle die Maschine richtig ein, dann fährt die Brücke über den Abgrund aus.', types: ['sim'], dmg: 6,
      onResult: (ok) => { if (ok) { e.done = true; for (let x = e.bridge[0]; x <= e.bridge[1]; x++) G.lvl.grid[x][e.bridge[2]] = E_BRIDGE; solve(e); say('🌉 Die Brücke ist ausgefahren!', 2); } else say('Die Maschine hakt. Drücke nochmal E für einen neuen Versuch.', 3); }
    });
  }
  function anvilTask(e) {
    task({
      title: '⚒️ Formel-Amboss', sub: 'Schmiede eine Formel. Jede geschmiedete Formel ist eine Rune: +2 Schaden gegen den Boss.', types: ['formula'], dmg: 6,
      onResult: (ok) => { if (ok) { G.save.runes++; solve(e); say('ᚱ Rune geschmiedet: +2 Boss-Schaden', 2.5); } }
    });
  }
  function chestTask(e) {
    task({
      title: '🧰 Schatztruhe', sub: 'Die Truhe öffnet sich bei richtiger Antwort und heilt dich um 25 LP.', types: ['tf', 'mc'], noPenalty: true,
      onResult: (ok) => { if (ok) { G.save.hp = Math.min(G.maxHp, G.save.hp + 25); G.save.coins += 5; solve(e); } }
    });
  }
  function campTask(e) {
    if (e.used) { say('Hier hast du schon gerastet.', 2); return; }
    let n = 0, known = 0;
    const next = () => task({
      title: '🔥 Lagerfeuer · Frage ' + (n + 1) + ' / 3', sub: 'Am Feuer wiederholst du deine schwächsten Themen. Jede richtige Antwort heilt dich um 15 LP. Falsche Antworten kosten nichts.', types: [['mc', 'tf'], ['ms', 'mc'], ['tf', 'mc', 'graph', 'pick']][n], noPenalty: true, retreat: false,
      nextLabel: () => (n < 2 ? 'Nächste Frage ➜' : 'Ausruhen ➜'),
      onResult: (ok) => { n++; if (ok) { known++; G.save.hp = Math.min(G.maxHp, G.save.hp + 15); } if (n < 3) setTimeout(next, 30); else { e.used = true; say('🔥 Ausgeruht: ' + known + ' von 3 richtig, +' + 15 * known + ' LP.', 2.5); } }
    });
    next();
  }

  /* ---------- Boss ---------- */
  const BOSS_PHASES = [
    { above: 0.66, types: ['mc', 'tf', 'graph', 'pick'], name: 'Phase 1: Verständnis', rate: 2.6 },
    { above: 0.33, types: ['mc', 'ms', 'formula', 'pick', 'number'], name: 'Phase 2: Zusammenhänge und Formeln', rate: 2.1 },
    { above: -1, types: ['sim', 'graph', 'pick', 'mc'], name: 'Phase 3: Alles oder nichts', rate: 1.7 }
  ];
  function enterArena(resume) {
    const a = G.lvl.arena;
    G.bossMode = true;
    const boss = G.lvl.ents.find((e) => e.type === 'boss');
    if (!boss) return;
    G.boss = boss;
    const alive = G.lvl.ents.filter((q) => (q.type === 'enemy' || q.type === 'golem') && !q.gone).length;
    G.bossBoost = alive;
    boss.maxHp = Math.round((120 + 40 * G.save.world) * Math.max(1, G.st.baseDmg / 10) * (1 + 0.06 * alive)); boss.hp = G.save.bossHp || boss.maxHp; boss.fire = 2; boss.cx = (a.x0 + 15) * TILE;
    for (let y = 0; y < ROWS - a.h; y++) G.lvl.grid[a.x0 - 1][y] = E_WALL;
    if (resume) { G.p.x = (a.x0 + 2) * TILE; G.p.y = (ROWS - a.h) * TILE - 40; }
    G.save.bossActive = true; S.save();
    say(G.boss.name + ' erwacht!' + (G.bossBoost ? ' Du hast ' + G.bossBoost + ' Gegner ausgelassen: +' + Math.round(G.bossBoost * 6) + ' % Boss-Leben.' : ' Alle Gegner besiegt: der Boss ist geschwächt.') + ' Kristalle zu Themen mit ◆ Splittern treffen härter.', 5.5);
    SQ.sfx.win();
  }
  function exitArena() {
    const a = G.lvl.arena;
    G.bossMode = false; G.shots = [];
    for (let y = 0; y < ROWS - a.h; y++) G.lvl.grid[a.x0 - 1][y] = E_EMPTY;
    G.save.bossActive = false;
  }
  function bossPhase() { const f = G.boss.hp / G.boss.maxHp; return BOSS_PHASES.findIndex((ph) => f > ph.above); }
  function updateBoss(dt) {
    const b = G.boss; if (!b || b.hp <= 0) return;
    const ph = BOSS_PHASES[bossPhase()];
    b.x = b.cx + Math.sin(G.t * 0.55) * 300 - b.w / 2;
    b.y = (ROWS - G.lvl.arena.h - 11) * TILE + Math.sin(G.t * 1.3) * 30;
    b.fire -= dt;
    if (b.fire <= 0 && !G.overlay) {
      b.fire = ph.rate;
      const dx = G.p.x - (b.x + b.w / 2), dy = G.p.y - (b.y + b.h / 2), d = Math.hypot(dx, dy) || 1;
      G.shots.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, vx: dx / d * 210, vy: dy / d * 210, t: 0, life: 5 });
    }
    for (const s of G.shots) {
      s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt;
      const wob = Math.sin(s.t * 9) * 10;
      const hit = { x: s.x - 9 - s.vy / 210 * wob, y: s.y - 9 + s.vx / 210 * wob, w: 18, h: 18 };
      if (overlap(G.p, hit) && G.p.inv <= 0) { hurt(9, '🌊 Von einer Welle getroffen!'); s.life = 0; }
      s.life -= dt;
    }
    G.shots = G.shots.filter((s) => s.life > 0);
    if (overlap(G.p, b) && G.p.inv <= 0) { hurt(12, b.icon + ' Zusammenstoß!'); G.p.vx = -Math.sign(b.x - G.p.x) * 350; G.p.vy = -350; }
  }
  function crystalTask(e) {
    const b = G.boss; const ph = BOSS_PHASES[bossPhase()];
    task({
      title: '💎 Resonanz-Kristall · ' + ph.name, sub: 'Richtig: der Kristall schießt auf ' + b.name + '. Falsch: der Rückstoß trifft dich.', types: ph.types, dmg: 12, boss: true,
      onResult: (ok, info) => {
        e.cd = ok ? 4 : 2.5;
        if (ok) {
          const crit = Math.random() < G.st.crit;
          const sh = Math.min(4, (G.save.shards || {})[info.topic] || 0);
          let dmg = (G.st.baseDmg + G.save.runes * 2 + (G.save.dmgBonus || 0)) * (TYPE_MULT[info.type] || 1) * (1 + 0.25 * sh) * comboMult() * (crit ? G.st.critMult : 1);
          dmg = Math.round(dmg);
          b.hp -= dmg; G.save.bossHp = b.hp;
          burst(b.x + b.w / 2, b.y + b.h / 2, crit ? '#ff9f1c' : '#5bc0eb', 30);
          say((crit ? '💥 KRITISCH! ' : '⚡ Treffer! ') + '−' + dmg + ' für ' + b.name + (sh ? ' (◆×' + sh + ' Splitter-Bonus)' : ''), 2.5);
          if (b.hp <= 0) setTimeout(victory, 600);
        }
        S.save();
      }
    });
  }
  function victory() {
    const save = G.save;
    const xp = S.gainXp(150); save.xp += xp.amount;
    const ws = S.world(save.world); ws.bossDefeated = true; S.world(save.world + 1).unlocked = true;
    S.data.stats.wins++;
    const sum = save;
    S.data.adv = null; S.save();
    SQ.sfx.win();
    openOverlay({
      title: '🏆 ' + G.boss.name + ' besiegt!',
      html: '<p>Welt ' + sum.world + ' gemeistert. ' + (C.world(sum.world + 1) ? 'Welt ' + (sum.world + 1) + ' ist freigeschaltet.' : '') + '</p><p>Richtig: <b>' + sum.correct + ' / ' + sum.answered + '</b> · Erfahrung: <b>+' + sum.xp + ' XP</b> · Münzen: <b>' + sum.coins + '</b> · Runen: <b>' + sum.runes + '</b></p>',
      button: 'Zur Weltenkarte',
      onClose: () => { G.running = false; SQ.ui.show('worlds'); }
    });
  }

  /* ---------- Aufgabenfenster ---------- */
  function task(o) {
    const save = G.save;
    const learned = save.learned && save.learned.length ? save.learned : null;
    let types = o.types || [o.fixedTask ? o.fixedTask.type : 'mc'];
    const fits = (ty) => C.templates.some((tp) => tp.world === save.world && ty.includes(tp.type) && (!o.easy || tp.easy) && (!learned || tp.topic === '*' || learned.includes(tp.topic)));
    if (learned && !fits(types)) types = ['mc', 'tf', 'ms', 'number', 'graph'];
    const picked = o.fixedTask ? { tpl: { id: o.fixedTask.tplId }, task: o.fixedTask, echo: false } : C.pick({ world: save.world, types, recent: save.recent || (save.recent = []), easy: o.easy, topics: learned });
    if (!save.recent) save.recent = [];
    save.recent.push(picked.tpl.id); if (save.recent.length > 12) save.recent.shift();
    const t = picked.task;
    G.keys = {};
    const box = el('div', { class: 'adv-task' });
    const ti = C.topicInfo(t.topic);
    let answeredYet = false;
    const retreatBtn = o.retreat === false ? null : el('button', { class: 'btn small ghost retreat', text: '↩ Zurückziehen', title: 'Aufgabe abbrechen und zurück ins Level' + (o.dmg && !o.noPenalty ? ' (kostet 3 LP)' : '') });
    if (retreatBtn) retreatBtn.addEventListener('click', () => {
      if (answeredYet) return;
      closeOverlay();
      if (o.dmg && !o.noPenalty) { G.save.hp -= Math.max(1, 3 - 0); S.save(); }
      if (o.onRetreat) o.onRetreat();
    });
    box.appendChild(el('div', { class: 'adv-head' }, el('div', { class: 'adv-task-title', html: o.title }), retreatBtn));
    box.appendChild(el('div', { class: 'muted small', text: o.sub }));
    if (o.header) box.appendChild(o.header());
    box.appendChild(el('div', { class: 'task-meta' }, el('span', { class: 'chip type', text: SQ.tasks.typeIcons[t.type] + ' ' + SQ.tasks.typeNames[t.type] }), el('span', { class: 'chip', text: ti.name }), picked.echo ? el('span', { class: 'chip echo', text: '🔁 Echo aus Welt ' + ti.world }) : null, o.easy ? el('span', { class: 'chip', text: '🌱 Einstieg' }) : null));
    const body = el('div', { class: 'task-body' });
    const fb = el('div', { class: 'fb-wrap' });
    box.appendChild(body); box.appendChild(fb);
    showOverlayNode(box);
    SQ.tasks.render(body, t, {
      fifty: () => save.jokers, useFifty: () => { if (save.jokers <= 0) return false; save.jokers--; S.save(); return true; },
      helpCost: save.freeHints > 0 ? 'gratis, ' + save.freeHints + ' übrig' : o.noPenalty ? 'halbe XP' : '−5 LP, halbe XP',
      onHelp: () => { save.helps = (save.helps || 0) + 1; if (save.freeHints > 0) { save.freeHints--; t.freeHint = true; } else if (!o.noPenalty) hurt(5, 'answer'); S.save(); },
      onAttemptFail: () => { if (!o.noPenalty) hurt(4, 'answer'); },
      onAnswer: (result) => { try { handle(result); } catch (err) { console.error(err); const b = el('button', { class: 'btn primary big', text: 'Weiter spielen ➜', onclick: () => { closeOverlay(); o.onResult(!!result.correct, { type: t.type }); } }); box.appendChild(el('div', { class: 'adv-sticky' }, b)); } }
    });
    function handle(result) {
        answeredYet = true;
        if (retreatBtn) retreatBtn.remove();
        if (result.parts) result.parts.forEach((q) => S.record(q.topic, null, q.correct)); else S.record(t.topic, t.tplId, result.correct);
        save.answered++; if (result.correct) save.correct++;
        const xp = S.gainXp(Math.round((result.correct ? TYPE_XP[t.type] : 2) * (picked.echo ? 1.5 : 1) * (result.helped && !t.freeHint ? 0.5 : 1)));
        save.xp += xp.amount;
        let extra = '+' + xp.amount + ' XP';
        if (result.correct) { SQ.sfx.good(); save.combo = (save.combo || 0) + 1; save.bestCombo = Math.max(save.bestCombo || 0, save.combo); if (G.st.healOnHit) save.hp = Math.min(G.maxHp, save.hp + G.st.healOnHit); if (save.combo > 1) extra += ' · 🔥 Kombo ' + save.combo; }
        else {
          if (save.combo >= 3) extra += ' · Kombo ' + save.combo + ' gerissen';
          save.combo = 0;
          if (!o.noPenalty) {
            if (save.shields > 0) { save.shields--; extra += ' · 🛡️ Schild fängt den Treffer ab'; }
            else { const d = hurt(o.dmg || 8, 'answer'); extra += ' · −' + d + ' LP'; }
          }
        }
        if (xp.ups) { extra += ' · ⭐ LEVEL UP!'; U.toast('⭐ Level ' + S.data.level + '! Ein neuer Skillpunkt wartet im Skilltree.', 'gold'); }
        S.save();
        const more = o.onAnswered ? o.onAnswered(result.correct, { type: t.type, topic: t.topic }) : '';
        if (more) extra = more + ' · ' + extra;
        const close = () => { closeOverlay(); o.onResult(result.correct, { type: t.type, topic: t.topic }); if (G.save.hp <= 0 && !G.overlay) faint(); };
        if (o.noFeedback) { setTimeout(close, 300); return; }
        const f = SQ.tasks.feedback(t, result, extra);
        fb.appendChild(f);
        const btn = el('button', { class: 'btn primary big', text: (o.nextLabel ? o.nextLabel() : 'Weiter spielen ➜') + ' (Enter)', onclick: close });
        // Weiter-Knopf immer sichtbar am unteren Rand, egal wie lang die Aufgabe ist
        box.appendChild(el('div', { class: 'adv-sticky' }, el('span', { class: 'small', html: result.correct ? '✅ Richtig' : '❌ Falsch' }), btn));
        setTimeout(() => { btn.focus(); f.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60);
    }
  }
  function showOverlayNode(node) {
    G.overlay = true;
    const ov = U.clear(G.overlayEl);
    ov.classList.remove('hidden');
    ov.appendChild(node);
    ov.scrollTop = 0;
  }
  function openOverlay(o) {
    const box = el('div', { class: 'adv-task' },
      el('div', { class: 'adv-task-title', html: o.title }),
      el('div', { html: o.html }),
      el('div', { class: 'row-btns' }, el('button', { class: 'btn primary big', text: o.button, onclick: () => { closeOverlay(); o.onClose && o.onClose(); } }), ...(o.extra || [])));
    showOverlayNode(box);
  }
  function closeOverlay() { G.overlay = false; G.overlayEl.classList.add('hidden'); U.clear(G.overlayEl); G.keys = {}; G.pressed = {}; G.canvas.focus(); G.last = performance.now(); }
  function pause(on) {
    if (!G) return;
    if (!on) { closeOverlay(); G.paused = false; return; }
    G.paused = true;
    openOverlay({
      title: '⏸ Pause',
      html: '<p>Dein Fortschritt im Level wird an jedem Lagerfeuer und nach jeder gelösten Aufgabe gespeichert.</p><p class="muted small">Steuerung: A/D oder Pfeile laufen · Leertaste/W springen · E benutzen · Esc Pause</p>',
      button: 'Weiterspielen', onClose: () => { G.paused = false; },
      extra: [
        el('button', { class: 'btn', text: 'Hauptmenü', onclick: () => { G.running = false; S.save(); SQ.ui.show('hub'); } }),
        el('button', { class: 'btn', text: 'Skilltree', onclick: () => { G.running = false; S.save(); SQ.ui.show('skills'); } }),
        el('button', { class: 'btn bad small', text: 'Level neu starten', onclick: () => { if (confirm('Level mit neuer Karte neu beginnen? Erfahrung und Lernfortschritt bleiben.')) { G.running = false; A.start(G.save.world, true); } } })
      ]
    });
  }

  /* ==================================================================== */
  /*  Zeichnen                                                             */
  /* ==================================================================== */
  function loop(now) {
    if (!G || !G.running || !document.body.contains(G.canvas)) { window.removeEventListener('resize', resize); return; }
    let dt = Math.min(0.05, (now - G.last) / 1000); G.last = now;
    if (!G.overlay && !G.paused) {
      G.acc += dt;
      while (G.acc >= 1 / 120) { step(1 / 120); G.acc -= 1 / 120; }
    } else G.acc = 0;
    draw();
    requestAnimationFrame(loop);
  }
  const EMOJI_FONT = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
  function draw() {
    const g = G.ctx, th = G.theme, cam = Math.round(G.cam);
    const camY0 = G.camY;
    const sky = g.createLinearGradient(0, 0, 0, VH); sky.addColorStop(0, th.sky[0]); sky.addColorStop(1, th.sky[1]);
    g.fillStyle = sky; g.fillRect(0, 0, VW, VH);
    const vy = (LH - VH - camY0) * 0.25;
    // Sonne mit Schein
    const sx = VW * 0.78 - cam * 0.02, sy = 90 + vy * 0.3;
    const sg = g.createRadialGradient(sx, sy, 10, sx, sy, 110); sg.addColorStop(0, th.sun); sg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sg; g.fillRect(sx - 110, sy - 110, 220, 220);
    g.fillStyle = th.sun; g.beginPath(); g.arc(sx, sy, 34, 0, 7); g.fill();
    // Wolken
    if (th.clouds) for (let i = 0; i < 7; i++) {
      const cx = ((i * 290 + G.t * 8 - cam * 0.1) % (VW + 300) + VW + 300) % (VW + 300) - 150, cy = 50 + (i * 53) % 140 + vy * 0.2;
      g.fillStyle = 'rgba(255,255,255,0.85)';
      for (const [dx, dy, r] of [[0, 0, 22], [24, -8, 26], [50, 0, 20], [26, 8, 22]]) { g.beginPath(); g.arc(cx + dx, cy + dy, r, 0, 7); g.fill(); }
    }
    // ferne Berge / Dünen / Türme
    farLayer(g, cam * 0.12, th, VH * 0.5 + vy * 0.6);
    hills(g, cam * 0.28, th.hill2, VH * 0.62 + vy, 55, 0.005, 0.0003);
    hills(g, cam * 0.5, th.hill, VH * 0.74 + vy * 1.4, 40, 0.008, 0.0005);
    nearDeco(g, cam * 0.5, th, VH * 0.74 + vy * 1.4);
    const camY = Math.round(G.camY);
    g.save(); g.translate(-cam, -camY);
    // Kacheln
    const x0 = Math.max(0, Math.floor(cam / TILE)), x1 = Math.min(G.lvl.cols - 1, Math.ceil((cam + VW) / TILE));
    const y0 = Math.max(0, Math.floor(camY / TILE)), y1 = Math.min(ROWS - 1, Math.ceil((camY + VH) / TILE));
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) drawTile(g, x, y, G.lvl.grid[x][y], th);
    // Objekte
    for (const e of G.lvl.ents) if (e.x + e.w > cam - 50 && e.x < cam + VW + 50) drawEnt(g, e);
    if (G.bossMode && G.boss) {
      for (const s of G.shots) { const wob = Math.sin(s.t * 9) * 10; g.fillStyle = 'rgba(91,192,235,0.9)'; g.beginPath(); g.arc(s.x - s.vy / 210 * wob, s.y + s.vx / 210 * wob, 9, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(s.x - s.vy / 210 * wob, s.y + s.vx / 210 * wob, 4, 0, 7); g.fill(); }
      drawBoss(g, G.boss);
    }
    drawPlayer(g);
    for (const q of G.particles) { g.globalAlpha = Math.max(0, Math.min(1, q.life * 2)); g.fillStyle = q.color; const sz = q.size || 6; g.beginPath(); g.arc(q.x, q.y, sz / 2, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    g.restore();
    drawHud(g);
  }
  function farLayer(g, off, th, base) {
    g.fillStyle = th.far;
    g.beginPath(); g.moveTo(0, VH);
    if (th.deco === 'castle' || th.deco === 'clock') {
      for (let x = -((off) % 120); x < VW + 120; x += 120) {
        const hh = 80 + ((Math.floor((x + off) / 120) * 37) % 60);
        g.lineTo(x, base); g.lineTo(x, base - hh); g.lineTo(x + 20, base - hh - 22); g.lineTo(x + 40, base - hh); g.lineTo(x + 40, base); g.lineTo(x + 120, base);
      }
    } else {
      for (let x = 0; x <= VW; x += 10) { const X = x + off; const m = Math.abs(((X / 160) % 2) - 1); g.lineTo(x, base - 40 - 90 * (1 - m) * (0.6 + 0.4 * Math.sin(X * 0.003))); }
    }
    g.lineTo(VW, VH); g.closePath(); g.fill();
    if (th.deco === 'snow' || th.deco === 'meadow') { // Schneekappen
      g.fillStyle = 'rgba(255,255,255,0.7)';
      for (let x = 0; x <= VW; x += 320) { const X = x - (off % 320) + 160; g.beginPath(); g.moveTo(X - 26, base - 108); g.lineTo(X, base - 130); g.lineTo(X + 26, base - 108); g.closePath(); g.fill(); }
    }
  }
  function nearDeco(g, off, th, base) {
    // Silhouetten im vorderen Hintergrund: Bäume, Kakteen, Schilf
    for (let i = -1; i < 9; i++) {
      const X = i * 140 - (off % 140) + 40, k = Math.floor((off + i * 140) / 140);
      const r = hash(k, 7);
      if (r < 0.35) continue;
      const y = base + 6;
      g.fillStyle = th.hill2;
      if (th.deco === 'desert') { g.fillRect(X - 5, y - 46, 10, 46); g.fillRect(X - 18, y - 32, 8, 16); g.fillRect(X - 18, y - 22, 14, 6); g.fillRect(X + 10, y - 38, 8, 18); g.fillRect(X + 4, y - 26, 14, 6); }
      else if (th.deco === 'swamp') { for (let j = 0; j < 5; j++) g.fillRect(X + j * 6, y - 30 - (j % 2) * 10, 3, 34); }
      else if (th.deco === 'snow' || th.deco === 'forest' || th.deco === 'meadow') { g.beginPath(); g.moveTo(X, y - 70 - r * 30); g.lineTo(X + 24, y); g.lineTo(X - 24, y); g.closePath(); g.fill(); }
      else { g.beginPath(); g.arc(X, y - 18, 22, Math.PI, 0); g.fill(); }
    }
  }
  function hills(g, off, color, base, amp, k, decay) {
    g.fillStyle = color; g.beginPath(); g.moveTo(0, VH);
    for (let x = 0; x <= VW; x += 8) { const X = x + off; g.lineTo(x, base - amp * Math.cos(X * k) * (0.6 + 0.4 * Math.cos(X * decay * 7))); }
    g.lineTo(VW, VH); g.closePath(); g.fill();
  }
  function drawTile(g, x, y, t, th) {
    if (!t) return;
    const X = x * TILE, Y = y * TILE;
    if (t === E_GROUND) {
      const top = y === 0 || G.lvl.grid[x][y - 1] !== E_GROUND;
      g.fillStyle = th.dirt; g.fillRect(X, Y, TILE, TILE);
      const depth = Math.min(1, (y - (ROWS - 8)) / 8); if (depth > 0) { g.fillStyle = 'rgba(0,0,0,' + (0.18 * depth) + ')'; g.fillRect(X, Y, TILE, TILE); }
      g.fillStyle = th.dirt2; if (hash(x, y + 7) < 0.5) { g.beginPath(); g.ellipse(X + 8 + hash(x, y) * 14, Y + 12 + hash(y, x) * 12, 5, 3, 0, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(0,0,0,0.13)'; const r = hash(x, y);
      g.fillRect(X + 4 + r * 16, Y + 10 + r * 10, 5, 4); g.fillRect(X + 18 - r * 8, Y + 22, 4, 3);
      g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(X + 10 + r * 10, Y + 16, 3, 3);
      if (top) {
        g.fillStyle = th.grassDark; g.fillRect(X, Y, TILE, 11);
        g.fillStyle = th.grass; g.fillRect(X, Y, TILE, 8);
        for (let i = 0; i < 4; i++) { const hx = X + i * 8 + 2; g.fillRect(hx, Y + 8, 4, 2 + ((x * 3 + i) % 3) * 2); }
        g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(X, Y, TILE, 2);
        if (y > 0 && G.lvl.grid[x][y - 1] === 0) drawDeco(g, x, X, Y, th);
      }
    } else if (t === E_PLAT || t === E_BRIDGE) {
      g.fillStyle = th.plat; g.fillRect(X, Y, TILE, 14);
      g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(X, Y, TILE, 3);
      g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(X, Y + 11, TILE, 3); g.fillRect(X + TILE - 2, Y, 2, 14);
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(X + 4, Y + 5, 2, 2); g.fillRect(X + TILE - 8, Y + 5, 2, 2);
      if (t === E_BRIDGE) { g.strokeStyle = '#5bc0eb'; g.strokeRect(X + 1, Y + 1, TILE - 2, 12); }
    } else if (t === E_BRIDGE_OFF) {
      g.strokeStyle = 'rgba(91,192,235,0.5)'; g.setLineDash([4, 4]); g.strokeRect(X + 2, Y + 2, TILE - 4, 10); g.setLineDash([]);
    } else if (t === E_GATE) {
      g.fillStyle = '#3b2d6b'; g.fillRect(X + 2, Y, TILE - 4, TILE);
      g.strokeStyle = '#c792ea'; g.lineWidth = 2; g.strokeRect(X + 3, Y + 1, TILE - 6, TILE - 2); g.lineWidth = 1;
      const e = G.lvl.ents.find((q) => q.type === 'gate' && q.tx === x);
      if (e && y === e.ty0 + 2) { g.font = '20px ' + EMOJI_FONT; g.textAlign = 'center'; g.fillText('🔒', X + TILE / 2, Y + 23); }
    } else if (t === E_QB || t === E_QB_USED) {
      g.fillStyle = t === E_QB ? '#e0a62e' : '#7a6a4a'; g.fillRect(X + 1, Y + 1, TILE - 2, TILE - 2);
      g.strokeStyle = 'rgba(0,0,0,0.35)'; g.strokeRect(X + 2, Y + 2, TILE - 4, TILE - 4);
      if (t === E_QB) { g.fillStyle = '#fff6d0'; g.font = 'bold 20px Georgia'; g.textAlign = 'center'; g.fillText('?', X + TILE / 2, Y + 23 + Math.sin(G.t * 4) * 1.5); }
    } else if (t === E_SPIKE) {
      g.fillStyle = '#d8d8e8';
      for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(X + i * 8, Y + TILE); g.lineTo(X + i * 8 + 4, Y + 12); g.lineTo(X + i * 8 + 8, Y + TILE); g.fill(); }
    } else if (t === E_WALL) {
      g.fillStyle = '#2a2440'; g.fillRect(X, Y, TILE, TILE); g.strokeStyle = 'rgba(255,255,255,0.08)'; g.strokeRect(X + 0.5, Y + 0.5, TILE - 1, TILE - 1);
    }
  }
  /* Deko auf Grasflächen: je Welt eigene Pflanzen und Steine, rein optisch */
  function drawDeco(g, tx, X, Y, th) {
    const r = hash(tx, 99);
    if (r > 0.42) return;
    const k = Math.floor(r * 100) % 4;
    if (th.deco === 'meadow' || th.deco === 'forest') {
      if (k === 0) { g.fillStyle = '#2f7a3a'; g.fillRect(X + 15, Y - 9, 2, 9); g.fillStyle = ['#ff6f91', '#ffd95a', '#9ad0ff'][tx % 3]; g.beginPath(); g.arc(X + 16, Y - 10, 4, 0, 7); g.fill(); g.fillStyle = '#fff6c0'; g.beginPath(); g.arc(X + 16, Y - 10, 1.6, 0, 7); g.fill(); }
      else if (k === 1) { g.fillStyle = th.deco === 'forest' ? '#2e6b3a' : '#3f9a45'; g.beginPath(); g.arc(X + 10, Y - 6, 8, Math.PI, 0); g.arc(X + 20, Y - 7, 9, Math.PI, 0); g.fill(); }
      else if (k === 2) { g.fillStyle = '#9a9aa8'; g.beginPath(); g.ellipse(X + 16, Y - 3, 8, 5, 0, Math.PI, 0); g.fill(); }
      else { g.strokeStyle = th.grassDark; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(X + 10 + i * 5, Y); g.lineTo(X + 8 + i * 6, Y - 8 - i * 2); g.stroke(); } g.lineWidth = 1; }
    } else if (th.deco === 'desert') {
      if (k === 0) { g.fillStyle = '#4fa35a'; g.fillRect(X + 13, Y - 22, 6, 22); g.fillRect(X + 7, Y - 15, 6, 4); g.fillRect(X + 7, Y - 19, 3, 6); g.fillRect(X + 19, Y - 13, 6, 4); g.fillRect(X + 22, Y - 18, 3, 6); }
      else if (k === 1) { g.fillStyle = '#b98a5a'; g.beginPath(); g.ellipse(X + 16, Y - 3, 9, 5, 0, Math.PI, 0); g.fill(); }
      else if (k === 2) { g.fillStyle = '#f4ead2'; g.fillRect(X + 9, Y - 3, 14, 3); g.beginPath(); g.arc(X + 9, Y - 2, 2.5, 0, 7); g.arc(X + 23, Y - 2, 2.5, 0, 7); g.fill(); }
      else { g.strokeStyle = '#a07a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(X + 10, Y); g.lineTo(X + 14, Y - 9); g.moveTo(X + 16, Y); g.lineTo(X + 16, Y - 11); g.moveTo(X + 22, Y); g.lineTo(X + 19, Y - 8); g.stroke(); g.lineWidth = 1; }
    } else if (th.deco === 'snow') {
      if (k < 2) { g.fillStyle = '#2f5a4a'; g.beginPath(); g.moveTo(X + 16, Y - 22); g.lineTo(X + 25, Y); g.lineTo(X + 7, Y); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(X + 16, Y - 22); g.lineTo(X + 20, Y - 14); g.lineTo(X + 12, Y - 14); g.closePath(); g.fill(); }
      else { g.fillStyle = '#dfe9f7'; g.beginPath(); g.ellipse(X + 16, Y - 3, 9, 5, 0, Math.PI, 0); g.fill(); }
    } else {
      g.fillStyle = th.grassDark; g.beginPath(); g.ellipse(X + 16, Y - 3, 8, 5, 0, Math.PI, 0); g.fill();
    }
  }
  function emoji(g, ch, x, y, size) { g.font = size + 'px ' + EMOJI_FONT; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(ch, x, y); }
  function drawEnt(g, e) {
    const bob = Math.sin(G.t * 3 + e.x) * 2;
    switch (e.type) {
      case 'coin': { const s = Math.abs(Math.cos(G.t * 4 + e.x)); g.fillStyle = '#f2c14e'; g.beginPath(); g.ellipse(e.x + 8, e.y + 8 + bob, 8 * s + 1, 8, 0, 0, 7); g.fill(); g.fillStyle = '#fff3c2'; g.fillRect(e.x + 7, e.y + 4 + bob, 2, 8); break; }
      case 'enemy': {
        g.save(); if (e.stun > 0) g.globalAlpha = 0.6;
        g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(e.x + e.w / 2, e.y + e.h, 16, 4, 0, 0, 7); g.fill();
        const lk = e.look || lookOf(e.icon, e.name);
        drawCreature(g, lk.kind, lk.c, e.x + e.w / 2, e.y + e.h + bob * 0.3, 44, G.t + e.x * 0.01, e.vx > 0 ? 1 : -1); g.restore(); break;
      }
      case 'golem': {
        const lk = e.look || { kind: 'golem', c: '#9a8a7a' };
        g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(e.x + e.w / 2, e.y + e.h, 26, 5, 0, 0, 7); g.fill();
        drawCreature(g, 'golem', lk.c, e.x + e.w / 2, e.y + e.h, 58, G.t, e.vx > 0 ? 1 : -1);
        if (e.maxHp) { for (let i = 0; i < e.maxHp; i++) { g.fillStyle = i < (e.step || 0) ? 'rgba(0,0,0,0.4)' : '#f2c14e'; g.fillRect(e.x + 4 + i * 12, e.y - 10, 9, 5); } }
        if (near(e, 60)) promptE(g, e.x + e.w / 2, e.y - 16, 'Mehrstufige Aufgabe');
        break;
      }
      case 'sign': {
        g.fillStyle = '#7a5a38'; g.fillRect(e.x + 14, e.y + 14, 5, 26); g.fillStyle = '#c9a26a'; g.fillRect(e.x, e.y, 34, 20); g.strokeStyle = '#5a4026'; g.strokeRect(e.x + 0.5, e.y + 0.5, 33, 19);
        g.fillStyle = '#3a2a16'; g.font = 'bold 13px Georgia'; g.textAlign = 'center'; g.fillText('i', e.x + 17, e.y + 15);
        if (near(e, 30)) bubble(g, e.text, e.x + 17, e.y - 8);
        break;
      }
      case 'gate': if (near(e, 50)) promptE(g, e.x + 16, e.y - 6, 'E: Wissens-Tor'); break;
      case 'lever': {
        g.fillStyle = '#555c7a'; g.fillRect(e.x, e.y + 20, 32, 16); g.strokeStyle = e.done ? '#9bc53d' : '#f2c14e'; g.lineWidth = 4;
        g.beginPath(); g.moveTo(e.x + 16, e.y + 22); g.lineTo(e.x + 16 + (e.done ? 12 : -12), e.y + 2); g.stroke(); g.lineWidth = 1;

        if (!e.done && near(e, 40)) promptE(g, e.x + 16, e.y - 24, 'E: Maschine einstellen');
        break;
      }
      case 'mover': {
        const th = G.theme;
        g.fillStyle = th.plat; roundRect(g, e.x, e.y, e.w, e.h, 5); g.fill();
        g.strokeStyle = 'rgba(91,192,235,0.8)'; g.lineWidth = 2; roundRect(g, e.x, e.y, e.w, e.h, 5); g.stroke(); g.lineWidth = 1;
        g.fillStyle = 'rgba(91,192,235,0.7)'; g.font = 'bold 11px system-ui'; g.textAlign = 'center'; g.fillText('⇆', e.x + e.w / 2, e.y + 11);
        break;
      }
      case 'scroll': {
        g.save(); g.shadowColor = '#f2c14e'; g.shadowBlur = 12 + 6 * Math.sin(G.t * 4);
        g.restore(); drawScrollSprite(g, e.x + 14, e.y + e.h - 4 + bob * 1.5, G.t);
        if (near(e, 60)) promptE(g, e.x + 14, e.y + e.h - 40, 'Wissen: ' + C.topicInfo(e.topic).name);
        break;
      }
      case 'anvil': drawAnvil(g, e.x, e.y); if (near(e, 40)) promptE(g, e.x + 20, e.y - 10, 'E: Formel schmieden (Rune)'); break;
      case 'chest': {
        // Schatztruhe: Holz mit Goldbeschlag, leuchtet leicht
        g.save(); g.shadowColor = '#f2c14e'; g.shadowBlur = 8 + 4 * Math.sin(G.t * 3);
        g.fillStyle = '#8a5a2b'; roundRect(g, e.x, e.y + 8, 34, 20, 4); g.fill();
        g.fillStyle = '#a86e35'; roundRect(g, e.x, e.y, 34, 12, 6); g.fill(); g.restore();
        g.fillStyle = '#f2c14e'; g.fillRect(e.x, e.y + 10, 34, 3); g.fillRect(e.x + 15, e.y + 8, 5, 9);
        g.fillStyle = '#5a3a1a'; g.fillRect(e.x + 16.5, e.y + 13, 2, 3);
        if (near(e, 40)) promptE(g, e.x + 17, e.y - 8, 'E: Truhe öffnen (heilt)');
        break;
      }
      case 'camp': {
        drawFire(g, e.x + 16, e.y + 32, G.t, e.lit);
        if (near(e, 40)) promptE(g, e.x + 16, e.y - 10, e.used ? 'Checkpoint' : 'E: Am Feuer wiederholen (heilt)');
        break;
      }
      case 'crystal': {
        const ready = e.cd <= 0;
        drawCrystal(g, e.x + 14, e.y + 34 + bob, ready, G.t);
        if (ready && G.bossMode) { g.strokeStyle = 'rgba(91,192,235,' + (0.4 + 0.3 * Math.sin(G.t * 5)) + ')'; g.beginPath(); g.arc(e.x + 14, e.y + 20, 22, 0, 7); g.stroke(); }
        break;
      }
      default: break;
    }
  }
  function drawBoss(g, b) {
    if (b.hp <= 0) return;
    drawBossSprite(g, b, G.t);
  }
  function promptE(g, x, y, text) {
    g.font = 'bold 13px system-ui'; const w = g.measureText(text).width + 16;
    g.fillStyle = 'rgba(15,18,36,0.85)'; roundRect(g, x - w / 2, y - 22, w, 22, 6); g.fill();
    g.fillStyle = '#f2c14e'; g.textAlign = 'center'; g.fillText(text, x, y - 7);
  }
  function bubble(g, text, x, y) {
    g.font = '14px system-ui'; const maxW = 340;
    const words = text.split(' '); const lines = []; let line = '';
    for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (g.measureText(t).width > maxW) { lines.push(line); line = wd; } else line = t; }
    lines.push(line);
    const w = maxW + 20, h = lines.length * 18 + 14;
    let bx = U.clamp(x - w / 2, G.cam + 8, G.cam + VW - w - 8), by = Math.max(G.camY + 8, y - h);
    g.fillStyle = 'rgba(15,18,36,0.92)'; roundRect(g, bx, by, w, h, 10); g.fill();
    g.strokeStyle = 'rgba(242,193,78,0.6)'; g.stroke();
    g.fillStyle = '#e8e6f0'; g.textAlign = 'left';
    lines.forEach((l, i) => g.fillText(l, bx + 10, by + 20 + i * 18));
  }
  function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function drawPlayer(g) {
    const p = G.p;
    if (p.inv > 0 && Math.floor(p.inv * 12) % 2) return;
    const x = p.x, y = p.y, f = p.face;
    const leg = p.onGround ? Math.sin(p.anim / 9) * 5 : 3;
    g.save(); const sq = p.squash > 0 ? p.squash : 0; g.translate(x + p.w / 2, y + p.h * sq); g.scale(f * (1 + sq), 1 - sq);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(0, p.h, 11, 3, 0, 0, 7); g.fill();
    g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-4, 24); g.lineTo(-4 - leg, p.h - 1); g.moveTo(4, 24); g.lineTo(4 + leg, p.h - 1); g.stroke();
    g.fillStyle = '#3d6fb6'; roundRect(g, -9, 11, 18, 15, 4); g.fill();          // Körper
    g.fillStyle = '#f2c14e'; g.fillRect(-9, 13, 18, 3);                           // Schal
    g.fillStyle = '#f5d0a9'; g.beginPath(); g.arc(0, 6, 7, 0, 7); g.fill();       // Kopf
    g.fillStyle = '#1b1b2f'; g.fillRect(-8, -2, 16, 4); g.fillRect(-5, -6, 10, 4); // Doktorhut
    g.fillStyle = '#f2c14e'; g.fillRect(7, -2, 2, 7);
    g.fillStyle = '#1b1b2f'; g.fillRect(2, 5, 2, 2);                              // Auge
    g.restore();
  }
  function drawHud(g) {
    const s = G.save;
    g.fillStyle = 'rgba(15,18,36,0.72)'; roundRect(g, 10, 10, 420, 46, 10); g.fill();
    // LP
    g.fillStyle = '#2a2f55'; roundRect(g, 22, 22, 170, 20, 8); g.fill();
    g.fillStyle = s.hp / G.maxHp > 0.3 ? '#7cc04a' : '#ef6f6c'; roundRect(g, 22, 22, Math.max(0, 170 * s.hp / G.maxHp), 20, 8); g.fill();
    g.fillStyle = '#fff'; g.font = 'bold 12px system-ui'; g.textAlign = 'center'; g.fillText('❤ ' + Math.max(0, Math.round(s.hp)) + ' / ' + G.maxHp, 107, 36);
    g.textAlign = 'left'; g.font = 'bold 14px system-ui';
    g.fillStyle = '#f2c14e'; g.fillText('🪙 ' + s.coins, 204, 37);
    g.fillStyle = '#e8e6f0'; g.fillText('🎲 ' + s.jokers, 262, 37);
    g.fillText('ᚱ ' + s.runes, 312, 37);
    // zweite Zeile: Kombo, Schild, Gratis-Denkanstöße, Splitter
    const shardN = Object.values(s.shards || {}).reduce((a, b) => a + b, 0);
    g.fillStyle = 'rgba(15,18,36,0.72)'; roundRect(g, 10, 60, 420, 26, 8); g.fill();
    g.font = 'bold 13px system-ui'; g.fillStyle = (s.combo || 0) >= 3 ? '#ff9f1c' : '#e8e6f0';
    g.fillText('🔥 Kombo ' + (s.combo || 0) + ' (×' + comboMult().toFixed(2).replace('.', ',') + ')', 22, 78);
    g.fillStyle = '#e8e6f0'; g.fillText('🛡️ ' + (s.shields || 0), 190, 78); g.fillText('💡 ' + (s.freeHints || 0), 240, 78);
    g.fillStyle = '#c792ea'; g.fillText('◆ ' + shardN + ' Splitter', 290, 78);
    g.fillStyle = '#f2c14e'; g.fillText('Lv ' + S.data.level, 360, 37);
    // Welt
    g.fillStyle = 'rgba(15,18,36,0.72)'; roundRect(g, VW - 290, 10, 280, 30, 10); g.fill();
    g.fillStyle = '#e8e6f0'; g.font = '13px system-ui'; g.textAlign = 'center';
    g.fillText(G.world.icon + ' ' + G.world.world + ' · ' + Math.round(Math.min(1, G.p.x / ((G.lvl.arena.x0) * TILE)) * 100) + ' %', VW - 150, 30);
    // Boss
    if (G.bossMode && G.boss && G.boss.hp > 0) {
      const b = G.boss, w = 420;
      g.fillStyle = 'rgba(15,18,36,0.8)'; roundRect(g, VW / 2 - w / 2 - 10, VH - 52, w + 20, 42, 10); g.fill();
      g.fillStyle = '#2a2f55'; roundRect(g, VW / 2 - w / 2, VH - 30, w, 14, 6); g.fill();
      g.fillStyle = '#ef6f6c'; roundRect(g, VW / 2 - w / 2, VH - 30, w * Math.max(0, b.hp) / b.maxHp, 14, 6); g.fill();
      g.fillStyle = '#fff'; g.font = 'bold 12px system-ui'; g.fillText(b.name + ' · ' + BOSS_PHASES[bossPhase()].name, VW / 2, VH - 36);
    }
    if (G.msg) {
      g.font = 'bold 15px system-ui'; const tw = Math.min(VW - 40, g.measureText(G.msg.text).width + 30);
      g.globalAlpha = Math.min(1, G.msg.t * 2);
      g.fillStyle = 'rgba(15,18,36,0.88)'; roundRect(g, VW / 2 - tw / 2, 96, tw, 32, 10); g.fill();
      g.fillStyle = '#f2c14e'; g.textAlign = 'center'; g.fillText(G.msg.text, VW / 2, 117, VW - 60);
      g.globalAlpha = 1;
    }
  }


  /* ==================================================================== */
  /*  Gezeichnete Figuren (keine Emojis im Spielfeld)                      */
  /* ==================================================================== */
  const LOOKS = {
    '🛡️': { kind: 'knight', c: '#8aa4c8' }, '👺': { kind: 'goblin', c: '#d0503c' }, '🦀': { kind: 'crab', c: '#e86a3a' },
    '🟢': { kind: 'slime', c: '#5ccf5c' }, '🍄': { kind: 'shroom', c: '#d94848' }, '🪱': { kind: 'worm', c: '#e58fa0' },
    '🕷️': { kind: 'spider', c: '#7a5cc0' }, '👯': { kind: 'twins', c: '#5bc0eb' }
  };
  function lookOf(icon, name) {
    if (LOOKS[icon]) return LOOKS[icon];
    let hsh = 0; for (const ch of String(name)) hsh = (hsh * 31 + ch.charCodeAt(0)) | 0;
    return { kind: ['slime', 'goblin', 'spider', 'crab'][Math.abs(hsh) % 4], c: 'hsl(' + (Math.abs(hsh) % 360) + ',60%,55%)' };
  }
  function eyes(g, x, y, gap, r, look) {
    for (const dx of [-gap / 2, gap / 2]) {
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x + dx, y, r, 0, 7); g.fill();
      g.fillStyle = '#1b1b2f'; g.beginPath(); g.arc(x + dx + look * r * 0.35, y + 0.5, r * 0.5, 0, 7); g.fill();
    }
  }
  function drawCreature(g, kind, c, cx, by, s, t, face) {
    // cx: Mitte, by: Fußlinie, s: Größe (ca. 32)
    g.save(); g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,0.55)';
    const k = s / 32, wob = Math.sin(t * 6) * 1.5 * k;
    if (kind === 'slime') {
      g.fillStyle = c; g.beginPath(); g.ellipse(cx, by - 11 * k, 15 * k + wob, 12 * k - wob, 0, Math.PI, 0); g.lineTo(cx + 15 * k, by); g.lineTo(cx - 15 * k, by); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(cx - 6 * k, by - 16 * k, 4 * k, 2.5 * k, -0.4, 0, 7); g.fill();
      eyes(g, cx, by - 12 * k, 10 * k, 3.5 * k, face);
    } else if (kind === 'crab') {
      g.fillStyle = c;
      for (const sd of [-1, 1]) { g.beginPath(); g.arc(cx + sd * 15 * k, by - 18 * k + wob * sd, 6 * k, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#1b1b2f'; g.fillRect(cx + sd * 15 * k - 1, by - 22 * k + wob * sd, 2, 6 * k); g.fillStyle = c; }
      g.beginPath(); g.ellipse(cx, by - 9 * k, 13 * k, 8 * k, 0, 0, 7); g.fill(); g.stroke();
      g.strokeStyle = c; g.lineWidth = 2.5; for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(cx + sd * 8 * k, by - 6 * k); g.lineTo(cx + sd * (12 + i * 3) * k, by); g.stroke(); }
      eyes(g, cx, by - 18 * k, 8 * k, 3 * k, face);
    } else if (kind === 'spider') {
      g.strokeStyle = '#2a1f40'; g.lineWidth = 2.5;
      for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const a = -0.6 + i * 0.4; g.beginPath(); g.moveTo(cx, by - 12 * k); g.quadraticCurveTo(cx + sd * 14 * k, by - (22 - i * 3) * k + wob, cx + sd * (12 + i * 3) * k, by); g.stroke(); }
      g.fillStyle = c; g.beginPath(); g.ellipse(cx, by - 13 * k, 10 * k, 9 * k, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#ff5555'; for (const dx of [-4, -1.5, 1.5, 4]) { g.beginPath(); g.arc(cx + dx * k + face * 2, by - 15 * k, 1.6 * k, 0, 7); g.fill(); }
    } else if (kind === 'shroom') {
      g.fillStyle = '#f1e3c6'; g.fillRect(cx - 6 * k, by - 14 * k, 12 * k, 14 * k); g.strokeRect(cx - 6 * k, by - 14 * k, 12 * k, 14 * k);
      g.fillStyle = c; g.beginPath(); g.ellipse(cx, by - 15 * k, 16 * k, 11 * k + wob, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#fff'; for (const [dx, dy] of [[-8, -19], [4, -22], [9, -17]]) { g.beginPath(); g.arc(cx + dx * k, by + dy * k, 2.6 * k, 0, 7); g.fill(); }
      eyes(g, cx, by - 8 * k, 6 * k, 2.4 * k, face);
    } else if (kind === 'worm') {
      for (let i = 4; i >= 0; i--) { g.fillStyle = i % 2 ? c : '#f0a8b6'; g.beginPath(); g.arc(cx - face * (i * 6 - 12) * k, by - 7 * k - Math.sin(t * 6 + i) * 3 * k, 7 * k, 0, 7); g.fill(); g.stroke(); }
      eyes(g, cx + face * 12 * k, by - 12 * k - Math.sin(t * 6) * 3 * k, 6 * k, 2.6 * k, face);
    } else if (kind === 'knight') {
      g.fillStyle = '#5a6a8a'; g.fillRect(cx - 10 * k, by - 26 * k, 20 * k, 26 * k); g.strokeRect(cx - 10 * k, by - 26 * k, 20 * k, 26 * k);
      g.fillStyle = '#1b1b2f'; g.fillRect(cx - 7 * k, by - 21 * k, 14 * k, 3 * k);
      g.fillStyle = '#ffd36a'; g.fillRect(cx - 5 * k + face * 2, by - 20.5 * k, 3 * k, 2 * k); g.fillRect(cx + 2 * k + face * 2, by - 20.5 * k, 3 * k, 2 * k);
      g.fillStyle = c; g.beginPath(); g.moveTo(cx + face * 6 * k, by - 18 * k); g.lineTo(cx + face * 20 * k, by - 18 * k); g.lineTo(cx + face * 20 * k, by - 6 * k); g.lineTo(cx + face * 13 * k, by - 1 * k); g.lineTo(cx + face * 6 * k, by - 6 * k); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#f2c14e'; g.fillRect(cx + face * 12 * k - 1, by - 16 * k, 2, 10 * k);
    } else if (kind === 'goblin') {
      g.fillStyle = c;
      g.beginPath(); g.moveTo(cx - 14 * k, by - 22 * k); g.lineTo(cx - 6 * k, by - 18 * k); g.lineTo(cx - 9 * k, by - 12 * k); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(cx + 14 * k, by - 22 * k); g.lineTo(cx + 6 * k, by - 18 * k); g.lineTo(cx + 9 * k, by - 12 * k); g.closePath(); g.fill();
      g.beginPath(); g.arc(cx, by - 14 * k, 10 * k, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#7a2a1a'; g.fillRect(cx - 7 * k, by - 5 * k, 14 * k, 5 * k);
      eyes(g, cx, by - 16 * k, 8 * k, 3 * k, face);
      g.fillStyle = '#fff'; g.fillRect(cx - 4 * k, by - 9 * k, 2 * k, 3 * k); g.fillRect(cx + 2 * k, by - 9 * k, 2 * k, 3 * k);
    } else if (kind === 'beetle') {
      g.fillStyle = '#1b1b2f'; for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) g.fillRect(cx + sd * (6 + i * 4) * k, by - 4 * k, 2 * k, 4 * k);
      g.fillStyle = c; g.beginPath(); g.ellipse(cx, by - 11 * k, 14 * k, 9 * k, 0, Math.PI, 0); g.lineTo(cx + 14 * k, by - 4 * k); g.lineTo(cx - 14 * k, by - 4 * k); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.moveTo(cx, by - 20 * k); g.lineTo(cx, by - 4 * k); g.stroke();
      g.fillStyle = '#2a3a3a'; g.beginPath(); g.arc(cx + face * 14 * k, by - 8 * k, 5 * k, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + face * 16 * k, by - 9 * k, 1.6 * k, 0, 7); g.fill();
    } else if (kind === 'scorpion') {
      g.fillStyle = c; g.beginPath(); g.ellipse(cx, by - 6 * k, 12 * k, 6 * k, 0, 0, 7); g.fill(); g.stroke();
      g.strokeStyle = c; g.lineWidth = 4 * k; g.beginPath(); g.moveTo(cx - face * 10 * k, by - 7 * k); g.quadraticCurveTo(cx - face * 22 * k, by - 18 * k + wob, cx - face * 8 * k, by - 26 * k); g.stroke();
      g.fillStyle = '#5a2a10'; g.beginPath(); g.arc(cx - face * 8 * k, by - 26 * k, 3 * k, 0, 7); g.fill();
      g.fillStyle = c; g.beginPath(); g.arc(cx + face * 15 * k, by - 9 * k, 4 * k, 0, 7); g.fill();
      eyes(g, cx + face * 4 * k, by - 10 * k, 5 * k, 2 * k, face);
    } else if (kind === 'cactus') {
      g.fillStyle = c; roundRect(g, cx - 7 * k, by - 30 * k, 14 * k, 30 * k, 6 * k); g.fill(); g.stroke();
      roundRect(g, cx - 17 * k, by - 22 * k + wob, 8 * k, 12 * k, 4 * k); g.fill(); roundRect(g, cx + 9 * k, by - 25 * k - wob, 8 * k, 12 * k, 4 * k); g.fill();
      g.fillStyle = '#ff7aa8'; g.beginPath(); g.arc(cx, by - 31 * k, 3.5 * k, 0, 7); g.fill();
      eyes(g, cx, by - 20 * k, 7 * k, 2.5 * k, face);
    } else if (kind === 'golem') {
      g.fillStyle = c;
      roundRect(g, cx - 16 * k, by - 30 * k, 32 * k, 22 * k, 4 * k); g.fill(); g.stroke();
      roundRect(g, cx - 10 * k, by - 40 * k, 20 * k, 12 * k, 3 * k); g.fill(); g.stroke();
      g.fillRect(cx - 14 * k, by - 9 * k, 10 * k, 9 * k); g.fillRect(cx + 4 * k, by - 9 * k, 10 * k, 9 * k);
      roundRect(g, cx - 24 * k, by - 28 * k + wob, 8 * k, 18 * k, 3 * k); g.fill(); roundRect(g, cx + 16 * k, by - 28 * k - wob, 8 * k, 18 * k, 3 * k); g.fill();
      g.fillStyle = '#5bc0eb'; g.shadowColor = '#5bc0eb'; g.shadowBlur = 8; g.fillRect(cx - 6 * k + face * 2, by - 36 * k, 4 * k, 3 * k); g.fillRect(cx + 2 * k + face * 2, by - 36 * k, 4 * k, 3 * k); g.shadowBlur = 0;
      g.strokeStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.moveTo(cx - 8 * k, by - 26 * k); g.lineTo(cx - 2 * k, by - 18 * k); g.lineTo(cx + 6 * k, by - 22 * k); g.stroke();
    } else if (kind === 'twins') {
      for (const sd of [-1, 1]) {
        g.fillStyle = sd < 0 ? c : '#f2c14e'; g.beginPath(); g.arc(cx + sd * 8 * k, by - 10 * k - (sd > 0 ? wob : -wob), 9 * k, 0, 7); g.fill(); g.stroke();
        eyes(g, cx + sd * 8 * k, by - 12 * k, 6 * k, 2.3 * k, face);
      }
      g.fillStyle = '#fff'; g.font = 'bold ' + Math.round(12 * k) + 'px system-ui'; g.textAlign = 'center'; g.fillText('+', cx, by - 22 * k);
    }
    g.restore();
  }
  function drawSphinx(g, b, t) {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    g.save(); g.shadowColor = '#f2c14e'; g.shadowBlur = 22;
    g.fillStyle = '#d9a75a'; roundRect(g, cx - 40, cy + 2, 80, 26, 10); g.fill();
    g.shadowBlur = 0; g.strokeStyle = '#7a5226'; g.lineWidth = 3; roundRect(g, cx - 40, cy + 2, 80, 26, 10); g.stroke();
    g.fillStyle = '#c98d4e'; g.beginPath(); g.moveTo(cx - 26, cy + 4); g.lineTo(cx - 20, cy - 34); g.lineTo(cx + 20, cy - 34); g.lineTo(cx + 26, cy + 4); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#3a6ab8'; for (let i = 0; i < 4; i++) g.fillRect(cx - 24 + i * 2, cy - 30 + i * 8, 6, 4), g.fillRect(cx + 18 - i * 2, cy - 30 + i * 8, 6, 4);
    g.fillStyle = '#e8bb72'; roundRect(g, cx - 14, cy - 30, 28, 28, 8); g.fill(); g.stroke();
    g.fillStyle = '#1b1b2f'; g.fillRect(cx - 9, cy - 20, 6, 3); g.fillRect(cx + 3, cy - 20, 6, 3);
    g.fillStyle = '#ff5a4a'; g.shadowColor = '#ff5a4a'; g.shadowBlur = 10; g.fillRect(cx - 8, cy - 20, 3, 3); g.fillRect(cx + 4, cy - 20, 3, 3);
    g.shadowBlur = 0; g.strokeStyle = '#f2c14e'; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 40; i++) { const xx = cx - 40 + i * 2; const yy = cy + 34 + Math.sin(i * 0.5 + t * 4) * 3 * Math.exp(-i / 40); if (i) g.lineTo(xx, yy); else g.moveTo(xx, yy); } g.stroke();
    g.restore();
  }
  function drawBossSprite(g, b, t) {
    if (b.look === 'sphinx') return drawSphinx(g, b, t);
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    g.save();
    g.shadowColor = '#ef6f6c'; g.shadowBlur = 25;
    // Körper aus Federn und Blöcken: der Nichtlineare Koloss
    const lk = (b.look && typeof b.look === 'object') ? b.look : { c: '#6d6a7c', label: 'x³' };
    g.fillStyle = lk.c; roundRect(g, cx - 34, cy - 30, 68, 62, 14); g.fill();
    g.shadowBlur = 0; g.strokeStyle = '#2a2838'; g.lineWidth = 3; roundRect(g, cx - 34, cy - 30, 68, 62, 14); g.stroke();
    g.strokeStyle = '#f2c14e'; g.lineWidth = 3; g.beginPath();
    for (let i = 0; i <= 12; i++) { const yy = cy - 26 + i * 4.5; g.lineTo(cx - 48 + (i % 2 ? -6 : 6) + Math.sin(t * 5) * 2, yy); }
    g.stroke(); g.beginPath();
    for (let i = 0; i <= 12; i++) { const yy = cy - 26 + i * 4.5; g.lineTo(cx + 48 + (i % 2 ? 6 : -6) - Math.sin(t * 5) * 2, yy); }
    g.stroke();
    g.fillStyle = '#ff5a4a'; g.shadowColor = '#ff5a4a'; g.shadowBlur = 12;
    g.fillRect(cx - 20, cy - 12, 12, 6); g.fillRect(cx + 8, cy - 12, 12, 6);
    g.shadowBlur = 0; g.fillStyle = '#2a2838'; g.fillRect(cx - 16, cy + 8, 32, 5);
    g.fillStyle = '#1b1b2f'; g.font = 'bold 13px Georgia'; g.textAlign = 'center'; g.fillText(lk.label || 'x³', cx, cy + 26);
    g.restore();
  }
  function drawScrollSprite(g, x, y, t) {
    g.save(); g.shadowColor = '#f2c14e'; g.shadowBlur = 14 + 6 * Math.sin(t * 4);
    g.fillStyle = '#f3e2b3'; g.fillRect(x - 10, y - 22, 20, 22);
    g.fillStyle = '#c9a86a'; g.beginPath(); g.ellipse(x, y - 22, 12, 4, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y, 12, 4, 0, 0, 7); g.fill();
    g.shadowBlur = 0; g.fillStyle = '#7a5a38'; for (let i = 0; i < 3; i++) g.fillRect(x - 6, y - 17 + i * 5, 12, 1.5);
    g.restore();
  }
  function drawFire(g, x, y, t, lit) {
    g.fillStyle = '#5a3a1a'; g.save(); g.translate(x, y); g.rotate(0.3); g.fillRect(-14, -4, 28, 6); g.rotate(-0.6); g.fillRect(-14, -4, 28, 6); g.restore();
    const f = (r, c, dy) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - r, y - 3); g.quadraticCurveTo(x - r * 0.6, y - 18 - dy, x + Math.sin(t * 9) * 2, y - 26 - dy); g.quadraticCurveTo(x + r * 0.6, y - 18 - dy, x + r, y - 3); g.closePath(); g.fill(); };
    f(11, lit ? '#e8502a' : '#b8442a', Math.sin(t * 7) * 2); f(7, '#f2a33a', Math.sin(t * 8) * 2); f(4, '#ffe08a', Math.sin(t * 10));
  }
  function drawAnvil(g, x, y) {
    g.fillStyle = '#4a4f63'; g.beginPath(); g.moveTo(x, y + 6); g.lineTo(x + 40, y + 6); g.lineTo(x + 34, y + 14); g.lineTo(x + 6, y + 14); g.closePath(); g.fill();
    g.fillRect(x + 14, y + 14, 12, 8); g.fillRect(x + 8, y + 22, 24, 8);
    g.fillStyle = '#6a7088'; g.fillRect(x + 2, y + 4, 36, 3);
    g.fillStyle = '#9a6a3a'; g.save(); g.translate(x + 30, y - 6); g.rotate(-0.6); g.fillRect(-2, -10, 4, 18); g.fillStyle = '#5a5f73'; g.fillRect(-7, -14, 14, 7); g.restore();
  }
  function drawCrystal(g, x, y, ready, t) {
    g.save(); g.globalAlpha = ready ? 1 : 0.35; g.shadowColor = '#5bc0eb'; g.shadowBlur = ready ? 16 : 0;
    g.fillStyle = '#7fd6ff'; g.beginPath(); g.moveTo(x, y - 30); g.lineTo(x + 11, y - 14); g.lineTo(x, y); g.lineTo(x - 11, y - 14); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.moveTo(x, y - 30); g.lineTo(x + 4, y - 14); g.lineTo(x, y); g.closePath(); g.fill();
    g.restore();
  }

  /* Test-Hilfen */
  A._debug = () => G;
  A._generate = generate;
  A._step = (n) => { for (let i = 0; i < n; i++) if (!G.overlay && !G.paused) step(1 / 120); draw(); };
})(window.SQ);
