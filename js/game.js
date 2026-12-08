/* Roguelite-Lauf: Karte, Kämpfe, Rätsel, Lager, Belohnungen, Boss */
(function (SQ) {
  const U = SQ.util, el = U.el, S = SQ.state, C = SQ.content, K = SQ.skills;
  const G = SQ.game = {};

  G.NODES = {
    kampf: { name: 'Kampf', icon: '⚔️', kind: 'fight', types: ['mc', 'tf', 'graph'], hp: 42, dmg: 9, desc: 'Quiz, Richtig/Falsch und Graphen' },
    rechnen: { name: 'Rechen-Kampf', icon: '🧮', kind: 'fight', types: ['number'], hp: 40, dmg: 10, desc: 'Nur Zahlenaufgaben, harte Treffer' },
    graph: { name: 'Graphen-Duell', icon: '📈', kind: 'fight', types: ['graph', 'graph', 'mc'], hp: 38, dmg: 9, desc: 'Erkenne Kurven und Kennlinien' },
    schmiede: { name: 'Formel-Schmiede', icon: '⚒️', kind: 'puzzle', types: ['formula'], count: 3, desc: 'Formeln aus Bausteinen bauen, Waffe verbessern' },
    sim: { name: 'Simulations-Rätsel', icon: '🔧', kind: 'puzzle', types: ['sim'], count: 2, desc: 'Feder und Dämpfer richtig einstellen' },
    karten: { name: 'Karteikarten-Lager', icon: '🏕️', kind: 'rest', types: ['card'], count: 5, desc: 'Wiederholen und heilen' },
    elite: { name: 'Elite-Gegner', icon: '💀', kind: 'fight', elite: true, types: ['mc', 'tf', 'number', 'graph', 'formula'], hp: 75, dmg: 12, desc: 'Gemischte Aufgaben, bessere Beute' },
    boss: { name: 'Boss', icon: '👑', kind: 'fight', boss: true, types: ['mc', 'tf', 'graph'], hp: 150, dmg: 13, desc: 'Drei Phasen' }
  };
  const BOSS_PHASES = [
    { above: 0.66, types: ['mc', 'tf', 'graph'], name: 'Phase 1: Verständnis' },
    { above: 0.33, types: ['number', 'formula'], name: 'Phase 2: Rechnen und Formeln' },
    { above: -1, types: ['sim', 'number', 'graph'], name: 'Phase 3: Alles oder nichts' }
  ];
  const TYPE_MULT = { mc: 1, tf: 1.25, graph: 1.2, number: 1.6, formula: 1.5, sim: 1.8, card: 0 };
  const TYPE_XP = { mc: 8, tf: 10, graph: 9, number: 14, formula: 12, sim: 16, card: 5 };

  G.BOONS = [
    { id: 'heal', name: 'Heiltrank', icon: '🧪', desc: 'Heilt 35 LP', apply: (r) => { r.hp = Math.min(r.maxHp, r.hp + 35); } },
    { id: 'maxhp', name: 'Stahlfeder', icon: '🌀', desc: '+15 max. LP und heilt 15', apply: (r) => { r.maxHp += 15; r.hp += 15; } },
    { id: 'dmg', name: 'Geschärfte Klinge', icon: '🗡️', desc: '+3 Schaden', apply: (r) => { r.dmgBonus += 3; } },
    { id: 'crit', name: 'Resonanzkristall', icon: '💎', desc: '+8 % Krit-Chance', apply: (r) => { r.critBonus += 0.08; } },
    { id: 'fifty', name: 'Joker-Würfel', icon: '🎲', desc: '+2 Joker 50:50', apply: (r) => { r.fifty += 2; } },
    { id: 'guard', name: 'Dämpferschild', icon: '🛡️', desc: 'Die nächsten 3 Fehler machen halben Schaden', apply: (r) => { r.guard += 3; } },
    { id: 'streak', name: 'Superpositions-Amulett', icon: '📿', desc: 'Serienbonus +10 % pro Stufe', apply: (r) => { r.streakBonus += 0.1; } },
    { id: 'armor', name: 'Lagerschale', icon: '🥣', desc: '−2 erlittener Schaden', apply: (r) => { r.armor += 2; } }
  ];

  /* ---------- Lauf ---------- */
  function genRows(R) {
    const rows = [];
    const pool = ['kampf', 'kampf', 'rechnen', 'graph', 'schmiede', 'sim', 'karten', 'elite'];
    for (let i = 0; i < 6; i++) {
      let opts;
      if (i === 0) opts = R.sample(['kampf', 'graph', 'rechnen'], 2);
      else if (i === 5) opts = ['karten', R.pick(['schmiede', 'sim', 'kampf'])];
      else {
        const allowed = pool.filter((t) => !(t === 'elite' && i < 2) && !(t === 'karten' && i < 2));
        opts = [];
        while (opts.length < (R.chance(0.35) ? 3 : 2)) { const t = R.pick(allowed); if (!opts.includes(t)) opts.push(t); }
      }
      rows.push(R.shuffle(opts));
    }
    rows.push(['boss']);
    return rows;
  }

  G.startRun = function (worldId) {
    const st = K.stats();
    const R = U.makeRng();
    S.data.run = {
      world: worldId, row: 0, path: [], rows: genRows(R),
      hp: st.maxHp, maxHp: st.maxHp, dmgBonus: 0, critBonus: 0, fifty: st.fifty, blocks: st.blocks, guard: 0,
      streakBonus: 0, armor: 0, recent: [], answered: 0, correct: 0, xp: 0, boons: [], started: Date.now()
    };
    S.world(worldId).runs++;
    S.data.stats.runs++;
    S.save();
    SQ.ui.show('map');
  };
  G.abandonRun = function () { S.data.run = null; S.save(); };

  G.chooseNode = function (idx) {
    const run = S.data.run;
    const type = run.rows[run.row][idx];
    run.path[run.row] = idx;
    S.save();
    G.enterNode(type);
  };
  G.nodeDone = function () {
    const run = S.data.run;
    run.row++;
    S.world(run.world).best = Math.max(S.world(run.world).best, run.row);
    S.save();
    SQ.ui.show('map');
  };

  /* ---------- Hilfen ---------- */
  function pickTask(run, types) {
    const res = C.pick({ world: run.world, types, recent: run.recent });
    run.recent.push(res.tpl.id); if (run.recent.length > 12) run.recent.shift();
    return res;
  }
  function recordResult(task, result) {
    if (result.parts) result.parts.forEach((p) => S.record(p.topic, null, p.correct));
    else S.record(task.topic, task.tplId, result.correct);
    if (task.tplId && result.parts) {
      const m = S.data.tmpl[task.tplId] || (S.data.tmpl[task.tplId] = { seen: 0, correct: 0 });
      m.seen++; if (result.correct) m.correct++;
    }
  }
  function hpBar(cur, max, cls) {
    const pct = Math.max(0, cur) / max * 100;
    return el('div', { class: 'hpbar ' + (cls || '') }, el('div', { class: 'hpfill', style: { width: pct + '%' } }), el('span', { class: 'hptext', text: Math.max(0, Math.round(cur)) + ' / ' + max }));
  }
  G.hpBar = hpBar;
  function topicLabel(task, echo) {
    const ti = C.topicInfo(task.topic);
    return el('div', { class: 'task-meta' },
      el('span', { class: 'chip type', text: SQ.tasks.typeIcons[task.type] + ' ' + SQ.tasks.typeNames[task.type] }),
      el('span', { class: 'chip', text: ti.name }),
      echo ? el('span', { class: 'chip echo', text: '🔁 Echo aus Welt ' + ti.world }) : null);
  }
  function feedbackBox(task, result, extra) {
    const ok = result.correct;
    const box = el('div', { class: 'feedback ' + (ok ? 'good' : (result.score > 0 ? 'mid' : 'bad')) });
    box.appendChild(el('div', { class: 'fb-title', html: (ok ? '✅ Richtig!' : (result.score > 0 ? '🟡 Teilweise richtig' : '❌ Leider falsch')) + (extra ? ' <span class="fb-extra">' + extra + '</span>' : '') }));
    if (!ok && result.expected !== undefined && result.given !== undefined && task.type === 'number') {
      box.appendChild(el('div', { class: 'fb-line', html: 'Deine Antwort: ' + result.given + ' · Erwartet: <b>' + result.expected + '</b>' }));
    }
    if (task.explain) box.appendChild(el('div', { class: 'fb-explain', html: task.explain }));
    return box;
  }

  /* ---------- Kampf ---------- */
  G.enterNode = function (type) {
    const def = G.NODES[type];
    if (def.kind === 'fight') return G.fight(type);
    if (def.kind === 'puzzle') return G.puzzle(type);
    return G.rest();
  };

  G.fight = function (type) {
    const run = S.data.run, def = G.NODES[type], st = K.stats();
    const R = U.makeRng();
    const roster = SQ.enemies[run.world] || SQ.enemies[1];
    const foe = def.boss ? roster.boss : def.elite ? R.pick(roster.elite) : R.pick(roster.normal);
    const scale = 1 + run.row * 0.06;
    const enemy = { name: foe.name, icon: foe.icon, flavor: foe.flavor, maxHp: Math.round(def.hp * scale), dmg: Math.round(def.dmg * scale) };
    enemy.hp = enemy.maxHp;
    let streak = 0, phase = 0;

    const scr = SQ.ui.screen('battle');
    const top = el('div', { class: 'arena' });
    const panel = el('div', { class: 'task-panel' });
    const fb = el('div', { class: 'fb-wrap' });
    scr.appendChild(top); scr.appendChild(panel); scr.appendChild(fb);

    let playerEl, enemyEl;
    function drawArena() {
      U.clear(top);
      playerEl = el('div', { class: 'fighter player' },
        el('div', { class: 'avatar', text: '🧑‍🎓' }),
        el('div', { class: 'fname', text: 'Du · Level ' + S.data.level }),
        hpBar(run.hp, run.maxHp, 'player'),
        el('div', { class: 'buffs' },
          el('span', { title: 'Serie', text: '🔥 ' + streak }),
          el('span', { title: 'Joker 50:50', text: '🎲 ' + run.fifty }),
          run.guard ? el('span', { title: 'Dämpferschild', text: '🛡️ ' + run.guard }) : null,
          run.blocks ? el('span', { title: 'Eigenwert-Schild', text: '🔰 ' + run.blocks }) : null));
      enemyEl = el('div', { class: 'fighter enemy' + (def.boss ? ' boss' : '') },
        el('div', { class: 'avatar', text: enemy.icon }),
        el('div', { class: 'fname', text: enemy.name }),
        hpBar(enemy.hp, enemy.maxHp, 'enemy'),
        el('div', { class: 'flavor', text: def.boss ? BOSS_PHASES[phase].name : enemy.flavor }));
      top.appendChild(playerEl);
      top.appendChild(el('div', { class: 'vs', text: def.boss ? '👑' : '⚔️' }));
      top.appendChild(enemyEl);
    }
    function currentTypes() {
      if (!def.boss) return def.types;
      const frac = enemy.hp / enemy.maxHp;
      phase = BOSS_PHASES.findIndex((p) => frac > p.above);
      return BOSS_PHASES[phase].types;
    }
    function next() {
      U.clear(fb);
      drawArena();
      const { task, echo } = pickTask(run, currentTypes());
      U.clear(panel);
      panel.appendChild(topicLabel(task, echo));
      const body = el('div', { class: 'task-body' });
      panel.appendChild(body);
      SQ.tasks.render(body, task, {
        fifty: () => run.fifty,
        useFifty: () => { if (run.fifty <= 0) return false; run.fifty--; S.save(); drawArena(); return true; },
        onAttemptFail: () => { hurt(Math.ceil(enemy.dmg / 3)); drawArena(); if (run.hp <= 0) defeat(); },
        onAnswer: (result) => answer(task, result, echo)
      });
      panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    function hurt(amount) {
      let d = Math.max(2, amount - (st.armor + run.armor));
      if (run.guard > 0) { d = Math.ceil(d / 2); run.guard--; }
      else if (run.blocks > 0) { d = Math.ceil(d / 2); run.blocks--; }
      run.hp -= d;
      SQ.sfx.hit();
      U.shake(playerEl); U.floatText(playerEl, '−' + d, 'dmg-player');
      return d;
    }
    function answer(task, result, echo) {
      if (run.hp <= 0) return;
      recordResult(task, result);
      run.answered++;
      let extra = '';
      const xp = S.gainXp(Math.round((result.correct ? TYPE_XP[task.type] : 2) * (echo ? 1.5 : 1) * (result.score > 0 && !result.correct ? result.score : 1)));
      run.xp += xp.amount;
      if (result.correct || result.score > 0) {
        if (result.correct) { run.correct++; streak++; S.data.stats.bestStreak = Math.max(S.data.stats.bestStreak, streak); } else streak = 0;
        const crit = Math.random() < st.crit + run.critBonus;
        let dmg = (st.baseDmg + run.dmgBonus) * TYPE_MULT[task.type] * (result.correct ? 1 : result.score * 0.6);
        dmg *= 1 + Math.max(0, streak - 1) * (st.streakBonus + run.streakBonus);
        if (crit) dmg *= st.critMult;
        dmg = Math.round(dmg);
        enemy.hp -= dmg;
        if (st.healOnHit && result.correct) run.hp = Math.min(run.maxHp, run.hp + st.healOnHit);
        SQ.sfx.good(crit);
        drawArena();
        U.shake(enemyEl); U.floatText(enemyEl, (crit ? 'KRIT ' : '') + '−' + dmg, crit ? 'dmg-crit' : 'dmg-enemy');
        extra = '−' + dmg + ' Schaden' + (crit ? ' (kritisch!)' : '') + (streak > 1 ? ' · Serie ' + streak : '');
        if (!result.correct) { const d = hurt(Math.round(enemy.dmg * (1 - result.score))); extra += ' · du verlierst ' + d + ' LP'; }
      } else {
        streak = 0;
        drawArena();
        const d = hurt(enemy.dmg);
        extra = 'Du verlierst ' + d + ' LP';
      }
      extra += ' · +' + xp.amount + ' XP' + (xp.ups ? ' · LEVEL UP!' : '');
      if (xp.ups) U.toast('⭐ Level ' + S.data.level + '! Du hast einen Skillpunkt bekommen.', 'gold');
      drawArena();
      S.save();
      U.clear(fb);
      fb.appendChild(feedbackBox(task, result, extra));
      const btn = el('button', { class: 'btn primary big', text: enemy.hp <= 0 ? 'Sieg einsammeln' : run.hp <= 0 ? 'Weiter' : 'Nächste Runde ➜' });
      btn.addEventListener('click', () => { if (enemy.hp <= 0) victory(); else if (run.hp <= 0) defeat(); else next(); });
      fb.appendChild(btn);
      setTimeout(() => btn.focus(), 30);
      fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    function victory() {
      SQ.sfx.win();
      const bonus = def.boss ? 120 : def.elite ? 40 : 20;
      const xp = S.gainXp(bonus); run.xp += xp.amount;
      if (def.boss) {
        const w = S.world(run.world); w.bossDefeated = true;
        S.world(run.world + 1).unlocked = true;
        S.data.stats.wins++;
        S.save();
        return SQ.ui.runEnd(true, 'Du hast ' + enemy.name + ' besiegt! +' + xp.amount + ' XP');
      }
      S.save();
      G.reward(enemy.name + ' besiegt! +' + xp.amount + ' XP', def.elite ? 4 : 3, def.elite);
    }
    function defeat() {
      SQ.sfx.lose();
      SQ.ui.runEnd(false, enemy.name + ' war zu stark. Deine Erfahrung (' + run.xp + ' XP in diesem Lauf) und dein Lernfortschritt bleiben erhalten.');
    }
    next();
  };

  /* ---------- Rätsel (Schmiede, Simulation) ---------- */
  G.puzzle = function (type) {
    const run = S.data.run, def = G.NODES[type];
    const scr = SQ.ui.screen('battle');
    const head = el('div', { class: 'station-head' });
    const panel = el('div', { class: 'task-panel' });
    const fb = el('div', { class: 'fb-wrap' });
    scr.appendChild(head); scr.appendChild(panel); scr.appendChild(fb);
    let i = 0, good = 0;
    function drawHead() {
      U.clear(head);
      head.appendChild(el('div', { class: 'station-title', html: def.icon + ' ' + def.name + ' <span class="muted">' + (i + 1) + ' / ' + def.count + '</span>' }));
      head.appendChild(el('div', { class: 'station-sub', text: type === 'schmiede' ? 'Jede richtig geschmiedete Formel schärft deine Klinge (+2 Schaden). Fehler kosten 6 LP.' : 'Löse das Rätsel. Jeder Fehlversuch kostet 4 LP, ein gelöstes Rätsel bringt Beute.' }));
      head.appendChild(hpBar(run.hp, run.maxHp, 'player'));
    }
    function next() {
      U.clear(fb); drawHead();
      const { task, echo } = pickTask(run, def.types);
      U.clear(panel);
      panel.appendChild(topicLabel(task, echo));
      const body = el('div', { class: 'task-body' }); panel.appendChild(body);
      SQ.tasks.render(body, task, {
        onAttemptFail: () => { run.hp -= 4; SQ.sfx.hit(); drawHead(); if (run.hp <= 0) end(); },
        onAnswer: (result) => {
          if (run.hp <= 0) return;
          recordResult(task, result);
          run.answered++;
          const xp = S.gainXp(result.correct ? TYPE_XP[task.type] : 2); run.xp += xp.amount;
          let extra;
          if (result.correct) {
            good++; run.correct++; SQ.sfx.good();
            if (type === 'schmiede') { run.dmgBonus += 2; extra = '+2 Schaden für diesen Lauf'; } else extra = 'Rätsel gelöst';
          } else {
            SQ.sfx.hit();
            if (type === 'schmiede') { run.hp -= 6; extra = '−6 LP'; } else extra = 'Rätsel nicht gelöst';
          }
          extra += ' · +' + xp.amount + ' XP';
          if (xp.ups) U.toast('⭐ Level ' + S.data.level + '! Du hast einen Skillpunkt bekommen.', 'gold');
          S.save(); drawHead();
          U.clear(fb);
          fb.appendChild(feedbackBox(task, result, extra));
          i++;
          const last = i >= def.count || run.hp <= 0;
          const btn = el('button', { class: 'btn primary big', text: last ? 'Station abschließen' : 'Nächstes ➜' });
          btn.addEventListener('click', () => (last ? end() : next()));
          fb.appendChild(btn);
          fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }
    function end() {
      if (run.hp <= 0) return SQ.ui.runEnd(false, 'Die ' + def.name + ' hat dich erschöpft. Erfahrung und Lernfortschritt bleiben erhalten.');
      if (type === 'sim' && good > 0) return G.reward(good + ' von ' + def.count + ' Rätseln gelöst!', 3, false);
      if (type === 'schmiede') return G.reward(good + ' von ' + def.count + ' Formeln geschmiedet (+' + 2 * good + ' Schaden).', good >= 2 ? 3 : 2, false);
      G.nodeDone();
    }
    next();
  };

  /* ---------- Lager mit Karteikarten ---------- */
  G.rest = function () {
    const run = S.data.run, def = G.NODES.karten;
    const scr = SQ.ui.screen('battle');
    const head = el('div', { class: 'station-head' });
    const panel = el('div', { class: 'task-panel' });
    scr.appendChild(head); scr.appendChild(panel);
    let i = 0, known = 0;
    const heal = Math.round(run.maxHp * 0.3);
    function drawHead() {
      U.clear(head);
      head.appendChild(el('div', { class: 'station-title', html: '🏕️ Karteikarten-Lager <span class="muted">' + Math.min(i + 1, def.count) + ' / ' + def.count + '</span>' }));
      head.appendChild(el('div', { class: 'station-sub', text: 'Am Lagerfeuer wiederholst du Karten zu deinen schwächsten Themen. Danach heilst du ' + heal + ' LP. Bewerte ehrlich, das steuert die Wiederholung.' }));
      head.appendChild(hpBar(run.hp, run.maxHp, 'player'));
    }
    function next() {
      drawHead();
      const { task } = pickTask(run, ['card']);
      U.clear(panel);
      panel.appendChild(topicLabel(task, false));
      const body = el('div', { class: 'task-body' }); panel.appendChild(body);
      SQ.tasks.render(body, task, {
        onAnswer: (result) => {
          recordResult(task, result);
          if (result.correct) known++;
          const xp = S.gainXp(TYPE_XP.card); run.xp += xp.amount;
          S.save();
          i++;
          setTimeout(() => (i >= def.count ? end() : next()), 350);
        }
      });
    }
    function end() {
      run.hp = Math.min(run.maxHp, run.hp + heal);
      S.save();
      SQ.sfx.win();
      U.toast('🔥 Du ruhst dich aus: +' + heal + ' LP. ' + known + ' von ' + def.count + ' Karten gewusst.', 'good');
      G.nodeDone();
    }
    next();
  };

  /* ---------- Belohnung ---------- */
  G.reward = function (msg, n, rare) {
    const run = S.data.run;
    const st = K.stats();
    const R = U.makeRng();
    if (R.chance(st.luck)) n++;
    const pool = R.sample(G.BOONS, Math.min(n, G.BOONS.length));
    const scr = SQ.ui.screen('reward');
    scr.appendChild(el('h2', { text: '🏆 ' + msg }));
    scr.appendChild(el('p', { class: 'muted', text: 'Wähle eine Belohnung für diesen Lauf' + (rare ? ' (Elite-Beute: jede Wahl heilt zusätzlich 10 LP)' : '') + ':' }));
    const row = el('div', { class: 'boon-row' });
    pool.forEach((b) => {
      const card = el('button', { class: 'boon' }, el('div', { class: 'boon-icon', text: b.icon }), el('div', { class: 'boon-name', text: b.name }), el('div', { class: 'boon-desc', text: b.desc + (rare ? ' · Elite-Beute: +10 LP' : '') }));
      card.addEventListener('click', () => {
        b.apply(run); if (rare) run.hp = Math.min(run.maxHp, run.hp + 10);
        run.boons.push(b.icon + ' ' + b.name);
        S.save();
        G.nodeDone();
      });
      row.appendChild(card);
    });
    scr.appendChild(row);
  };
})(window.SQ);
