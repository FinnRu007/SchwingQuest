/* Bildschirme: Hub, Weltenkarte, Lauf-Karte, Skilltree, Bibliothek, Training, Fortschritt */
(function (SQ) {
  const U = SQ.util, el = U.el, S = SQ.state, C = SQ.content, K = SQ.skills, G = SQ.game;
  const UI = SQ.ui = {};
  const app = () => document.getElementById('app');

  /* ---------- Ton (kurze Synth-Töne, abschaltbar) ---------- */
  let actx = null;
  function tone(freq, dur, type, vol, slide) {
    if (localStorage.getItem('sq-mute') === '1') return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), gN = actx.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, actx.currentTime + dur);
      gN.gain.setValueAtTime(vol || 0.08, actx.currentTime);
      gN.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
      o.connect(gN); gN.connect(actx.destination); o.start(); o.stop(actx.currentTime + dur);
    } catch (e) { /* kein Ton */ }
  }
  SQ.sfx = {
    good: (crit) => { tone(520, 0.12, 'triangle'); setTimeout(() => tone(crit ? 1040 : 780, 0.15, 'triangle'), 90); },
    hit: () => tone(180, 0.25, 'sawtooth', 0.06, 70),
    win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle'), i * 110)),
    lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'sine'), i * 160))
  };

  /* ---------- Rahmen ---------- */
  function topbar(title, back) {
    const d = S.data;
    const need = S.xpForNext(d.level);
    const bar = el('div', { class: 'topbar' },
      back ? el('button', { class: 'btn small ghost', text: '← ' + back.label, onclick: back.fn }) : el('span', { class: 'logo-mini', text: '〰️ Schwingungs-Quest' }),
      el('div', { class: 'tb-title', text: title || '' }),
      el('div', { class: 'tb-stats' },
        el('span', { class: 'lvl', text: 'Lv ' + d.level }),
        el('div', { class: 'xpbar', title: d.xp + ' / ' + need + ' XP' }, el('div', { class: 'xpfill', style: { width: (d.xp / need * 100) + '%' } })),
        d.skillPoints ? el('button', { class: 'sp-badge', text: '✨ ' + d.skillPoints + ' Skillpunkt' + (d.skillPoints > 1 ? 'e' : ''), onclick: () => UI.show('skills') }) : null,
        el('button', { class: 'btn small ghost', title: 'Ton an/aus', text: localStorage.getItem('sq-mute') === '1' ? '🔇' : '🔊', onclick: (e) => { const m = localStorage.getItem('sq-mute') === '1'; localStorage.setItem('sq-mute', m ? '0' : '1'); e.target.textContent = m ? '🔊' : '🔇'; } })));
    return bar;
  }
  UI.screen = function (name, title, back) {
    const root = U.clear(app());
    root.className = 'screen-' + name;
    const run = S.data.run;
    if (name === 'battle' || name === 'reward') {
      const w = C.world(run.world);
      root.appendChild(topbar(w.icon + ' ' + w.world + ' · Etappe ' + (run.row + 1) + ' / ' + run.rows.length, null));
    } else root.appendChild(topbar(title, back));
    const main = el('main', { class: 'main' });
    root.appendChild(main);
    window.scrollTo(0, 0);
    return main;
  };
  const toHub = { label: 'Hauptmenü', fn: () => UI.show('hub') };

  UI.show = function (name, arg) {
    const f = SCREENS[name];
    if (!f) throw new Error('Unbekannter Bildschirm ' + name);
    f(arg);
  };

  /* ---------- Hub ---------- */
  function hub() {
    const m = UI.screen('hub', '');
    const d = S.data;
    m.appendChild(el('div', { class: 'hero' },
      el('div', { class: 'hero-wave', html: waveSvg() }),
      el('h1', { text: 'Schwingungs-Quest' }),
      el('p', { class: 'hero-sub', text: 'Ein Lern-Roguelite durch die Welt der Schwingungen. Jede Vorlesung ist eine Welt, jedes richtige Ergebnis ein Treffer.' })));
    const run = d.run;
    const grid = el('div', { class: 'menu-grid' });
    if (run) {
      const w = C.world(run.world);
      grid.appendChild(menuCard('▶️', 'Lauf fortsetzen', w.world + ' · Etappe ' + (run.row + 1) + ' · ' + Math.max(0, run.hp) + ' LP', () => UI.show('map'), 'primary'));
    }
    grid.appendChild(menuCard('🗺️', 'Weltenkarte', 'Wähle eine Welt und starte einen Lauf', () => UI.show('worlds')));
    grid.appendChild(menuCard('✨', 'Skilltree', d.skillPoints ? d.skillPoints + ' Skillpunkte verfügbar' : 'Talente pro Konzept', () => UI.show('skills')));
    grid.appendChild(menuCard('📚', 'Bibliothek', 'Formeln, Karteikarten und Themen aller 8 Vorlesungen', () => UI.show('library')));
    grid.appendChild(menuCard('🎯', 'Training', 'Einzelne Aufgabentypen ohne Kampf üben', () => UI.show('training')));
    grid.appendChild(menuCard('📊', 'Fortschritt', dueCount() + ' Themen zur Wiederholung fällig', () => UI.show('progress')));
    m.appendChild(grid);
    m.appendChild(saveBox());
    m.appendChild(el('div', { class: 'hub-foot muted small', html: 'Prüfung Schwingungen: 19.02.2027' }));
  }
  /* Speicherstatus und Sicherung als Datei */
  function saveBox() {
    const d = S.data;
    const days = d.lastExport ? Math.floor((Date.now() - d.lastExport) / 86400000) : null;
    const warn = !S.storageOk || (d.stats.answered > 20 && (days === null || days >= 7));
    const txt = !S.storageOk
      ? '⚠️ Dieser Browser lässt das Speichern gerade nicht zu (z.B. privates Fenster). Sichere deinen Stand als Datei!'
      : '💾 Fortschritt wird nach jeder Antwort automatisch in diesem Browser gespeichert' + (d.saved ? ' (zuletzt ' + new Date(d.saved).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' }) + ')' : '') + '. ' +
        (days === null ? 'Noch keine Sicherungsdatei.' : 'Letzte Sicherungsdatei vor ' + (days === 0 ? 'weniger als einem Tag' : days + ' Tag' + (days > 1 ? 'en' : '')) + '.');
    return el('div', { class: 'save-box' + (warn ? ' warn' : '') },
      el('div', { class: 'small', text: txt }),
      el('div', { class: 'row-btns' },
        el('button', { class: 'btn small primary', text: '⬇️ Spielstand als Datei sichern', onclick: () => { S.downloadSave(); U.toast('Spielstand gespeichert. Leg die Datei z.B. in deinen Schwingungen-Ordner.', 'good'); setTimeout(hub, 300); } }),
        el('button', { class: 'btn small', text: '⬆️ Spielstand laden', onclick: () => S.uploadSave((e) => { if (e) alert('Das hat nicht geklappt: ' + e.message); else { U.toast('Spielstand geladen', 'good'); hub(); } }) })));
  }
  function waveSvg() {
    let pts = '';
    for (let i = 0; i <= 200; i++) { const x = i * 3; const y = 40 - 28 * Math.exp(-i / 90) * Math.cos(i / 6); pts += (i ? ' ' : '') + x + ',' + y.toFixed(1); }
    return '<svg viewBox="0 0 600 80" preserveAspectRatio="none"><polyline points="' + pts + '" fill="none" stroke="url(#gw)" stroke-width="3"/><defs><linearGradient id="gw"><stop offset="0" stop-color="#f2c14e"/><stop offset="1" stop-color="#5bc0eb"/></linearGradient></defs></svg>';
  }
  function menuCard(icon, title, sub, fn, cls) {
    return el('button', { class: 'menu-card ' + (cls || ''), onclick: fn }, el('div', { class: 'mc-icon', text: icon }), el('div', { class: 'mc-title', text: title }), el('div', { class: 'mc-sub', text: sub }));
  }
  function dueCount() { return Object.keys(S.data.topics).filter((t) => S.isDue(t)).length; }
  function worldMastery(w) { return w.topics.reduce((s, t) => s + S.mastery(t.id), 0) / w.topics.length; }

  /* ---------- Weltenkarte ---------- */
  function worlds() {
    const m = UI.screen('worlds', 'Weltenkarte', toHub);
    m.appendChild(el('p', { class: 'muted', text: 'Jede Vorlesung ist eine Welt mit eigenem Boss. Besiege den Boss, um die nächste Welt freizuschalten. Schwache Themen aus alten Welten tauchen später als Echo wieder auf.' }));
    const grid = el('div', { class: 'world-grid' });
    SQ.inhalt.forEach((w) => {
      const ws = S.world(w.id);
      const playable = C.playable(w.id);
      const unlocked = ws.unlocked || w.id === 1;
      const mast = worldMastery(w);
      const status = ws.bossDefeated ? '👑 Boss besiegt' : !unlocked ? '🔒 Besiege den Boss der vorigen Welt' : !playable ? '🚧 Inhalt vorbereitet, Spielwelt folgt' : 'Bereit';
      const card = el('div', { class: 'world-card' + (unlocked && playable ? '' : ' locked') + (ws.bossDefeated ? ' done' : '') },
        el('div', { class: 'wc-icon', text: w.icon }),
        el('div', { class: 'wc-body' },
          el('div', { class: 'wc-name', text: 'Welt ' + w.id + ': ' + w.world }),
          el('div', { class: 'wc-lec', text: w.vorlesung + ' · ' + w.title }),
          el('div', { class: 'wc-boss', text: 'Boss: ' + w.bossIcon + ' ' + w.boss }),
          el('div', { class: 'mastery-bar' }, el('div', { class: 'mfill', style: { width: (mast * 100) + '%' } }), el('span', { text: 'Beherrschung ' + Math.round(mast * 100) + ' %' })),
          el('div', { class: 'wc-status', text: status })));
      if (unlocked && playable) {
        card.appendChild(el('button', { class: 'btn primary', text: S.data.run && S.data.run.world === w.id ? 'Fortsetzen' : 'Lauf starten', onclick: () => startOrContinue(w.id) }));
      }
      card.appendChild(el('button', { class: 'btn small ghost', text: '📚 Inhalte', onclick: () => UI.show('library', w.id) }));
      grid.appendChild(card);
    });
    m.appendChild(grid);
  }
  function startOrContinue(id) {
    const run = S.data.run;
    if (run && run.world === id) return UI.show('map');
    if (run && !confirm('Es läuft noch ein Lauf in ' + C.world(run.world).world + '. Abbrechen und neu starten?')) return;
    G.startRun(id);
  }

  /* ---------- Lauf-Karte ---------- */
  function map() {
    const run = S.data.run;
    if (!run) return UI.show('worlds');
    const w = C.world(run.world);
    const m = UI.screen('map', w.icon + ' ' + w.world, toHub);
    const side = el('div', { class: 'run-side' },
      el('h3', { text: 'Dein Lauf' }),
      G.hpBar(run.hp, run.maxHp, 'player'),
      el('div', { class: 'run-stats' },
        el('div', { text: '🗡️ Bonus-Schaden: +' + run.dmgBonus }),
        el('div', { text: '🎲 Joker 50:50: ' + run.fifty }),
        el('div', { text: '✅ ' + run.correct + ' / ' + run.answered + ' richtig' }),
        el('div', { text: '⭐ ' + run.xp + ' XP in diesem Lauf' })),
      run.boons.length ? el('div', { class: 'boon-list' }, el('div', { class: 'muted small', text: 'Belohnungen:' }), run.boons.map((b) => el('div', { class: 'small', text: b }))) : null,
      el('button', { class: 'btn small bad', text: 'Lauf aufgeben', onclick: () => { if (confirm('Lauf wirklich aufgeben? Erfahrung und Lernfortschritt bleiben erhalten.')) { G.abandonRun(); UI.show('worlds'); } } }));
    const path = el('div', { class: 'path' });
    run.rows.forEach((opts, r) => {
      const row = el('div', { class: 'path-row' + (r === run.row ? ' current' : r < run.row ? ' past' : ' future') });
      row.appendChild(el('div', { class: 'row-num', text: r === run.rows.length - 1 ? '👑' : String(r + 1) }));
      opts.forEach((type, i) => {
        const def = G.NODES[type];
        const chosen = r < run.row && run.path[r] === i;
        const node = el('button', { class: 'node ' + type + (chosen ? ' chosen' : ''), disabled: r !== run.row },
          el('div', { class: 'node-icon', text: type === 'boss' ? w.bossIcon : def.icon }),
          el('div', { class: 'node-name', text: type === 'boss' ? w.boss : def.name }),
          el('div', { class: 'node-desc', text: def.desc }));
        if (r === run.row) node.addEventListener('click', () => G.chooseNode(i));
        row.appendChild(node);
      });
      path.appendChild(row);
    });
    m.appendChild(el('div', { class: 'map-layout' }, el('div', { class: 'map-col' }, el('p', { class: 'muted', text: 'Wähle in jeder Etappe einen Weg. Am Ende wartet der Boss.' }), path), side));
    const cur = path.querySelector('.current');
    if (cur) setTimeout(() => cur.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
  }

  /* ---------- Laufende ---------- */
  UI.runEnd = function (won, msg) {
    const run = S.data.run;
    const w = C.world(run.world);
    S.data.run = null; S.save();
    const m = UI.screen('end', won ? 'Sieg!' : 'Niederlage', toHub);
    m.appendChild(el('div', { class: 'end-card ' + (won ? 'won' : 'lost') },
      el('div', { class: 'end-icon', text: won ? '🏆' : '💀' }),
      el('h2', { text: won ? 'Welt ' + w.id + ' gemeistert!' : 'Der Lauf ist vorbei' }),
      el('p', { text: msg }),
      el('div', { class: 'end-stats' },
        el('div', { text: 'Richtig: ' + run.correct + ' / ' + run.answered }),
        el('div', { text: 'Erfahrung: +' + run.xp + ' XP' }),
        el('div', { text: 'Etappe erreicht: ' + (run.row + 1) + ' / ' + run.rows.length })),
      won && C.world(run.world + 1) ? el('p', { class: 'muted', text: 'Welt ' + (run.world + 1) + ' (' + C.world(run.world + 1).world + ') ist jetzt freigeschaltet.' }) : null,
      el('div', { class: 'row-btns' },
        el('button', { class: 'btn primary', text: 'Neuer Lauf', onclick: () => G.startRun(run.world) }),
        el('button', { class: 'btn', text: 'Skilltree', onclick: () => UI.show('skills') }),
        el('button', { class: 'btn', text: 'Fortschritt ansehen', onclick: () => UI.show('progress') }))));
  };

  /* ---------- Skilltree ---------- */
  function skills() {
    const m = UI.screen('skills', 'Skilltree', toHub);
    m.appendChild(el('p', { class: 'muted', html: 'Pro Level gibt es einen Skillpunkt. <b>Konzept-Talente</b> verlangen, dass du das Thema beherrschst: Rang 1 ab 20 %, Rang 2 ab 45 %, Rang 3 ab 70 % Beherrschung. Beherrschung wächst nur, wenn du ein Thema über mehrere Tage hinweg richtig wiederholst. Wissen ist hier wörtlich Stärke.' }));
    m.appendChild(el('div', { class: 'sp-line', html: 'Verfügbare Skillpunkte: <b>' + S.data.skillPoints + '</b>' }));
    const st = K.stats();
    m.appendChild(el('div', { class: 'stat-line muted small', text: 'Aktuell: ' + st.maxHp + ' LP · ' + st.baseDmg + ' Grundschaden · ' + Math.round(st.crit * 100) + ' % Krit · Krit-Schaden ×' + st.critMult.toFixed(2) + ' · ' + st.fifty + ' Joker' }));
    const core = el('div', { class: 'skill-group' }, el('h3', { text: 'Allgemeine Talente' }));
    const cg = el('div', { class: 'skill-grid' });
    K.core.forEach((sk) => cg.appendChild(skillCard(sk.id, sk, false)));
    core.appendChild(cg); m.appendChild(core);
    SQ.inhalt.forEach((w) => {
      const grp = el('div', { class: 'skill-group' }, el('h3', { text: w.icon + ' Welt ' + w.id + ': ' + w.world }));
      const g = el('div', { class: 'skill-grid' });
      w.topics.forEach((t) => g.appendChild(skillCard(t.id, K.topicSkill(t.id), true, t)));
      grp.appendChild(g); m.appendChild(grp);
    });
  }
  function skillCard(id, sk, isTopic, topic) {
    const r = K.rank(id);
    const can = K.canLearn(id, isTopic);
    const mast = isTopic ? S.mastery(id) : null;
    const card = el('div', { class: 'skill' + (r ? ' learned' : '') + (r >= sk.max ? ' maxed' : '') },
      el('div', { class: 'sk-head' }, el('span', { class: 'sk-icon', text: sk.icon }), el('span', { class: 'sk-name', text: sk.name }), el('span', { class: 'sk-rank', text: r + ' / ' + sk.max })),
      isTopic ? el('div', { class: 'sk-topic', text: topic.name }) : null,
      el('div', { class: 'sk-desc', text: r ? 'Jetzt: ' + sk.desc(r) : 'Rang 1: ' + sk.desc(1) }),
      r < sk.max && r > 0 ? el('div', { class: 'sk-next muted small', text: 'Nächster Rang: ' + sk.desc(r + 1) }) : null,
      isTopic ? el('div', { class: 'mastery-bar small' }, el('div', { class: 'mfill', style: { width: mast * 100 + '%' } }), el('span', { text: Math.round(mast * 100) + ' % beherrscht' })) : null);
    const btn = el('button', { class: 'btn small ' + (can.ok ? 'primary' : ''), disabled: !can.ok, text: can.ok ? 'Lernen (1 SP)' : can.why });
    btn.addEventListener('click', () => { if (K.learn(id, isTopic)) { SQ.sfx.good(); skills(); } });
    card.appendChild(btn);
    return card;
  }

  /* ---------- Bibliothek ---------- */
  function library(worldId) {
    const m = UI.screen('library', 'Bibliothek', toHub);
    const tabs = el('div', { class: 'tabs' });
    let cur = worldId || 1;
    const body = el('div', { class: 'lib-body' });
    SQ.inhalt.forEach((w) => {
      const b = el('button', { class: 'tab' + (w.id === cur ? ' active' : ''), text: w.icon + ' ' + w.id });
      b.title = w.vorlesung + ': ' + w.title;
      b.addEventListener('click', () => { cur = w.id; tabs.querySelectorAll('.tab').forEach((x) => x.classList.remove('active')); b.classList.add('active'); draw(); });
      tabs.appendChild(b);
    });
    m.appendChild(tabs); m.appendChild(body);
    function draw() {
      const w = C.world(cur);
      U.clear(body);
      body.appendChild(el('h2', { text: w.vorlesung + ': ' + w.title }));
      body.appendChild(el('p', { text: w.summary }));
      body.appendChild(el('div', { class: 'row-btns' },
        el('button', { class: 'btn primary', text: '🃏 Karteikarten üben (' + w.cards.length + ')', onclick: () => UI.show('cards', w.id) }),
        C.playable(w.id) ? el('button', { class: 'btn', text: '🎯 Aufgaben trainieren', onclick: () => UI.show('training', w.id) }) : null));
      body.appendChild(el('h3', { text: 'Themen' }));
      const tl = el('div', { class: 'topic-list' });
      w.topics.forEach((t) => {
        const mast = S.mastery(t.id);
        tl.appendChild(el('div', { class: 'topic' },
          el('div', { class: 'tp-name', text: t.name }),
          el('div', { class: 'tp-sum', text: t.summary }),
          el('div', { class: 'mastery-bar small' }, el('div', { class: 'mfill', style: { width: mast * 100 + '%' } }), el('span', { text: Math.round(mast * 100) + ' %' }))));
      });
      body.appendChild(tl);
      body.appendChild(el('h3', { text: 'Formelsammlung' }));
      const fl = el('div', { class: 'formula-list' });
      w.formulas.forEach((f) => fl.appendChild(el('div', { class: 'formula' },
        el('div', { class: 'f-name', text: f.name }), el('div', { class: 'f-eq', text: f.f }), f.note ? el('div', { class: 'f-note muted small', text: f.note }) : null)));
      body.appendChild(fl);
    }
    draw();
  }

  /* ---------- Karteikarten-Übung (ohne Kampf) ---------- */
  function cards(worldId) {
    const w = C.world(worldId);
    const m = UI.screen('cards', 'Karteikarten ' + w.icon + ' ' + w.vorlesung, { label: 'Bibliothek', fn: () => UI.show('library', worldId) });
    const R = U.makeRng();
    // schwächste und fällige zuerst
    const deck = w.cards.slice().sort((a, b) => S.weakness(b.topic) - S.weakness(a.topic) + (R.next() - 0.5) * 0.3);
    let i = 0, known = 0;
    const head = el('div', { class: 'station-title' });
    const body = el('div', { class: 'task-panel' });
    m.appendChild(head); m.appendChild(body);
    function next() {
      if (i >= deck.length) {
        U.clear(body);
        body.appendChild(el('h3', { text: 'Fertig: ' + known + ' von ' + deck.length + ' gewusst' }));
        body.appendChild(el('div', { class: 'row-btns' }, el('button', { class: 'btn primary', text: 'Nochmal', onclick: () => cards(worldId) }), el('button', { class: 'btn', text: 'Zur Bibliothek', onclick: () => UI.show('library', worldId) })));
        return;
      }
      head.innerHTML = '🃏 Karte ' + (i + 1) + ' / ' + deck.length + ' <span class="muted">· ' + C.topicInfo(deck[i].topic).name + '</span>';
      const c = deck[i];
      SQ.tasks.render(body, { type: 'card', front: c.front, back: c.back }, {
        onAnswer: (r) => { S.record(c.topic, null, r.correct); if (r.correct) known++; i++; setTimeout(next, 250); }
      });
    }
    next();
  }

  /* ---------- Training ---------- */
  function training(worldId) {
    const m = UI.screen('training', 'Training', toHub);
    const playable = SQ.inhalt.filter((w) => C.playable(w.id));
    let wid = worldId && C.playable(worldId) ? worldId : playable[0].id;
    const types = ['mc', 'tf', 'number', 'formula', 'graph', 'sim'];
    let type = 'number';
    m.appendChild(el('p', { class: 'muted', text: 'Hier übst du ohne Lebenspunkte. Antworten zählen trotzdem für deine Themen-Beherrschung und die Wiederholung.' }));
    const sel = el('div', { class: 'train-sel' });
    const wsel = el('select', {}, playable.map((w) => el('option', { value: w.id, text: 'Welt ' + w.id + ': ' + w.world, selected: w.id === wid })));
    wsel.addEventListener('change', () => { wid = +wsel.value; next(); });
    sel.appendChild(wsel);
    const tbtns = types.map((t) => {
      const b = el('button', { class: 'btn small' + (t === type ? ' primary' : ''), text: SQ.tasks.typeIcons[t] + ' ' + SQ.tasks.typeNames[t] });
      b.addEventListener('click', () => { type = t; tbtns.forEach((x) => x.classList.remove('primary')); b.classList.add('primary'); next(); });
      return b;
    });
    sel.appendChild(el('div', { class: 'type-btns' }, tbtns));
    m.appendChild(sel);
    const panel = el('div', { class: 'task-panel' });
    const fb = el('div', { class: 'fb-wrap' });
    m.appendChild(panel); m.appendChild(fb);
    const recent = [];
    function next() {
      U.clear(fb); U.clear(panel);
      const has = C.templates.some((t) => t.world === wid && t.type === type);
      if (!has) { panel.appendChild(el('p', { class: 'muted', text: 'Für diese Welt gibt es diesen Aufgabentyp noch nicht.' })); return; }
      const { tpl, task } = C.pick({ world: wid, types: [type], recent, echo: false });
      recent.push(tpl.id); if (recent.length > 8) recent.shift();
      const ti = C.topicInfo(task.topic);
      panel.appendChild(el('div', { class: 'task-meta' }, el('span', { class: 'chip type', text: SQ.tasks.typeIcons[task.type] + ' ' + SQ.tasks.typeNames[task.type] }), el('span', { class: 'chip', text: ti.name })));
      const body = el('div', { class: 'task-body' }); panel.appendChild(body);
      SQ.tasks.render(body, task, {
        fifty: () => 99, useFifty: () => true,
        onAnswer: (result) => {
          if (result.parts) result.parts.forEach((p) => S.record(p.topic, null, p.correct)); else S.record(task.topic, task.tplId, result.correct);
          const xp = S.gainXp(Math.round((result.correct ? 4 : 1)));
          const box = el('div', { class: 'feedback ' + (result.correct ? 'good' : result.score > 0 ? 'mid' : 'bad') },
            el('div', { class: 'fb-title', html: (result.correct ? '✅ Richtig!' : result.score > 0 ? '🟡 Teilweise richtig' : '❌ Falsch') + ' <span class="fb-extra">+' + xp.amount + ' XP</span>' }),
            !result.correct && task.type === 'number' ? el('div', { class: 'fb-line', html: 'Deine Antwort: ' + result.given + ' · Erwartet: <b>' + result.expected + '</b>' }) : null,
            task.explain ? el('div', { class: 'fb-explain', html: task.explain }) : null);
          fb.appendChild(box);
          const b = el('button', { class: 'btn primary big', text: 'Nächste Aufgabe ➜', onclick: next });
          fb.appendChild(b);
          fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }
    next();
  }

  /* ---------- Fortschritt ---------- */
  function progress() {
    const m = UI.screen('progress', 'Fortschritt', toHub);
    const d = S.data, st = d.stats;
    m.appendChild(el('div', { class: 'stat-cards' },
      statCard('Level', d.level), statCard('Antworten', st.answered), statCard('Trefferquote', st.answered ? Math.round(st.correct / st.answered * 100) + ' %' : '–'),
      statCard('Beste Serie', st.bestStreak), statCard('Läufe', st.runs), statCard('Bosse besiegt', st.wins)));
    const due = Object.keys(d.topics).filter((t) => S.isDue(t));
    if (due.length) m.appendChild(el('p', { html: '🔁 <b>Fällig zur Wiederholung:</b> ' + due.map((t) => C.topicInfo(t).name).join(', ') }));
    SQ.inhalt.forEach((w) => {
      const tbl = el('div', { class: 'prog-world' }, el('h3', { text: w.icon + ' Welt ' + w.id + ': ' + w.world + ' (' + w.vorlesung + ')' }));
      w.topics.forEach((t) => {
        const ts = d.topics[t.id];
        const mast = S.mastery(t.id);
        tbl.appendChild(el('div', { class: 'prog-row' },
          el('div', { class: 'pr-name', text: t.name }),
          el('div', { class: 'mastery-bar small' }, el('div', { class: 'mfill', style: { width: mast * 100 + '%' } }), el('span', { text: Math.round(mast * 100) + ' %' })),
          el('div', { class: 'pr-info muted small', text: ts ? ts.correct + '/' + ts.seen + ' richtig · Box ' + ts.box + (S.isDue(t.id) ? ' · fällig' : '') : 'noch nicht geübt' })));
      });
      m.appendChild(tbl);
    });
    const tools = el('div', { class: 'row-btns' },
      el('button', { class: 'btn small primary', text: '⬇️ Spielstand als Datei sichern', onclick: () => S.downloadSave() }),
      el('button', { class: 'btn small', text: '⬆️ Spielstand aus Datei laden', onclick: () => S.uploadSave((e) => { if (e) alert('Das hat nicht geklappt: ' + e.message); else { U.toast('Spielstand geladen', 'good'); progress(); } }) }),
      el('button', { class: 'btn small bad', text: 'Alles zurücksetzen', onclick: () => { if (confirm('Wirklich den gesamten Fortschritt löschen? Sichere ihn vorher am besten als Datei.')) { S.reset(); UI.show('hub'); } } }));
    m.appendChild(tools);
  }
  function statCard(label, val) { return el('div', { class: 'stat-card' }, el('div', { class: 'sc-val', text: String(val) }), el('div', { class: 'sc-label', text: label })); }

  const SCREENS = { hub, worlds, map, skills, library, cards, training, progress };
})(window.SQ);
