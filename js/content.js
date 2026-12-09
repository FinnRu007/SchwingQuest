/* Aufgaben-Register und Auswahl mit Spaced Repetition */
(function (SQ) {
  const U = SQ.util, S = SQ.state;
  const C = SQ.content = { templates: [], byId: {} };

  C.world = (id) => SQ.inhalt.find((w) => w.id === id);
  C.topicInfo = function (topicId) {
    for (const w of SQ.inhalt) {
      const t = w.topics.find((x) => x.id === topicId);
      if (t) return Object.assign({ world: w.id }, t);
    }
    return { id: topicId, name: topicId, world: 0 };
  };
  C.add = function (tpl) {
    if (C.byId[tpl.id]) throw new Error('Doppelte Aufgaben-ID ' + tpl.id);
    tpl.weight = tpl.weight || 1;
    C.templates.push(tpl); C.byId[tpl.id] = tpl;
  };
  /* Ist eine Welt spielbar (hat eigene parametrisierte Aufgaben)? */
  C.playable = (worldId) => C.templates.some((t) => t.world === worldId && !t.generic);

  /* ---------- generische Aufgaben aus der Inhaltsdatenbank ---------- */
  /* zuletzt gezeigte Einzelinhalte (Karten, Aussagen), damit nichts doppelt kommt */
  C.recentItems = [];
  function remember(item) { C.recentItems.push(item); if (C.recentItems.length > 14) C.recentItems.shift(); }
  function weakTopicPick(R, list, opts) {
    let pool = list;
    if (opts && opts.topics) { const f = pool.filter((x) => opts.topics.includes(x.topic)); if (f.length) pool = f; }
    const fresh = pool.filter((x) => !C.recentItems.includes(x));
    if (fresh.length) pool = fresh;
    const pick = R.weighted(pool, (x) => 0.3 + S.weakness(x.topic));
    remember(pick);
    return pick;
  }
  C.remember = remember;
  C.registerGeneric = function (w) {
    if (w.statements && w.statements.length >= 4) {
      C.add({
        id: 'w' + w.id + '_tf', world: w.id, topic: '*', type: 'tf', generic: true, weight: 1.2,
        gen(R, opts) {
          // eine Aussage zu einem schwachen Thema, Rest gemischt, mindestens eine wahre und eine falsche
          const first = weakTopicPick(R, w.statements, opts);
          let base = w.statements;
          if (opts && opts.topics) { const f = base.filter((x) => opts.topics.includes(x.topic)); if (f.length >= 6) base = f; }
          const statements = base.includes(first) ? base : base.concat([first]);
          let pool = R.shuffle(statements.filter((s) => s !== first));
          let chosen = [first].concat(pool.slice(0, 3));
          let guard = 0;
          while ((chosen.every((s) => s.correct) || chosen.every((s) => !s.correct)) && guard++ < 20) {
            pool = R.shuffle(statements.filter((s) => s !== first));
            chosen = [first].concat(pool.slice(0, 3));
          }
          chosen = R.shuffle(chosen);
          return {
            topic: first.topic,
            prompt: 'Richtig oder falsch? Kreuze für jede Aussage an. <span class="muted">(wie in der Klausur)</span>',
            items: chosen.map((s) => ({ text: s.text, correct: s.correct, why: s.why, topic: s.topic })),
            explain: chosen.map((s) => '<b>' + (s.correct ? 'Richtig' : 'Falsch') + ':</b> ' + s.text + (s.why ? '<br><span class="muted">' + s.why + '</span>' : '')).join('<br>')
          };
        }
      });
    }
    if (w.mcq && w.mcq.length) {
      C.add({
        id: 'w' + w.id + '_mcq', world: w.id, topic: '*', type: 'mc', generic: true, weight: 0.6,
        gen(R, opts) {
          const q = weakTopicPick(R, w.mcq, opts);
          return SQ.tasks.makeMc(R, { topic: q.topic, prompt: q.q, correct: q.options[0], wrong: q.options.slice(1), explain: q.why || ('Richtig ist: <b>' + q.options[0] + '</b>') });
        }
      });
    }
    if (w.cards && w.cards.length) {
      C.add({
        id: 'w' + w.id + '_card', world: w.id, topic: '*', type: 'card', generic: true,
        gen(R, opts) {
          const c = weakTopicPick(R, w.cards, opts);
          return { topic: c.topic, front: c.front, back: c.back };
        }
      });
    }
    if (w.concept && w.concept.length) {
      C.add({
        id: 'w' + w.id + '_concept', world: w.id, topic: '*', type: 'mc', generic: true, weight: 5,
        gen(R, opts) {
          const q = weakTopicPick(R, w.concept, opts);
          const t = SQ.tasks.makeMc(R, { topic: q.topic, prompt: q.q, correct: q.right, wrong: q.wrong.map((x) => x[0]), explain: q.why });
          t.whyWrong = q.wrong.map((x) => x[0] + ': ' + x[1]);
          t.concept = true;
          return t;
        }
      });
    }
    if (w.multi && w.multi.length) {
      C.add({
        id: 'w' + w.id + '_ms', world: w.id, topic: '*', type: 'ms', generic: true, weight: 1,
        gen(R, opts) {
          const q = weakTopicPick(R, w.multi, opts);
          const nWrong = Math.min(q.wrong.length, Math.max(2, 6 - q.right.length));
          const options = R.shuffle(q.right.map((t) => ({ text: t, correct: true })).concat(R.sample(q.wrong, nWrong).map((t) => ({ text: t, correct: false }))));
          return { topic: q.topic, prompt: q.q, options, explain: 'Richtig sind: ' + q.right.map((t) => '<b>' + t + '</b>').join(', ') + '.' };
        }
      });
    }
  };

  /* Durchschnittliche Schwäche einer Welt (für generische Vorlagen) */
  function tplWeakness(t) {
    if (t.topic !== '*') return S.weakness(t.topic);
    const w = C.world(t.world);
    return w.topics.reduce((s, x) => s + S.weakness(x.id), 0) / w.topics.length;
  }

  /*
   * Wählt eine Aufgabe.
   * opts: world, types (erlaubte Typen), recent (zuletzt benutzte IDs), echo (Wiederholung alter Welten erlaubt)
   * Rückgabe: {tpl, task, echo}
   */
  C.pick = function (opts) {
    const R = opts.R || U.R;
    const recent = opts.recent || [];
    const types = opts.types;
    let echo = false;
    let pool = C.templates.filter((t) => t.world === opts.world && types.includes(t.type) && (!opts.easy || t.easy));
    if (opts.easy && !pool.length) pool = C.templates.filter((t) => t.world === opts.world && t.easy);
    if (opts.easy) opts.echo = false;

    // Echo: schwache oder fällige Themen aus früheren Welten
    if (opts.echo !== false && opts.world > 1) {
      const old = C.templates.filter((t) => t.world < opts.world && types.includes(t.type) && t.topic !== '*' &&
        S.data.topics[t.topic] && (S.isDue(t.topic) || S.mastery(t.topic) < 0.6));
      if (old.length && R.chance(0.28)) { pool = old; echo = true; }
    }
    if (!pool.length) pool = C.templates.filter((t) => t.world === opts.world);
    // nur Themen, die schon gelernt wurden (generische Vorlagen filtern intern)
    if (opts.topics && !echo) {
      const allowed = pool.filter((t) => t.topic === '*' || opts.topics.includes(t.topic));
      if (allowed.length) pool = allowed;
    }
    const tpl = R.weighted(pool, (t) => {
      let w = t.weight * (0.25 + tplWeakness(t));
      // Typen, die mehrfach in der Liste stehen, kommen häufiger; Rechnen nur selten, wenn es Alternativen gibt
      w *= Math.max(1, types.filter((x) => x === t.type).length);
      if (t.type === 'number' && new Set(types).size > 1) w *= 0.3;
      const idx = recent.lastIndexOf(t.id);
      if (idx >= 0) w *= idx >= recent.length - 2 ? 0.05 : 0.4;
      return w;
    });
    const task = tpl.gen(R, opts);
    task.type = task.type || tpl.type;
    task.topic = task.topic || tpl.topic;
    task.tplId = tpl.id;
    return { tpl, task, echo };
  };
})(window.SQ);
