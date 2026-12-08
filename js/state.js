/* Spielstand, XP, Level, Themen-Beherrschung und Spaced Repetition */
(function (SQ) {
  const KEY = 'schwingquest-save-v1';
  const MIN = 60 * 1000, HOUR = 60 * MIN, DAY = 24 * HOUR;
  /* Leitner Boxen 0..5 mit Wiederholungsabstand */
  const INTERVALS = [0, 10 * MIN, 1 * DAY, 3 * DAY, 7 * DAY, 21 * DAY];

  const S = SQ.state = {};

  function fresh() {
    return {
      version: 1,
      xp: 0, level: 1, skillPoints: 0,
      skills: {},            // skillId -> Rang
      topics: {},            // topicId -> {seen, correct, box, due, last}
      tmpl: {},              // templateId -> {seen, correct}
      worlds: { 1: { unlocked: true, bossDefeated: false, runs: 0, best: 0 } },
      run: null,
      stats: { answered: 0, correct: 0, runs: 0, wins: 0, bestStreak: 0 },
      created: Date.now()
    };
  }

  S.data = fresh();
  S.load = function () {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) S.data = Object.assign(fresh(), JSON.parse(raw));
    } catch (e) { S.data = fresh(); }
  };
  S.save = function () {
    try { localStorage.setItem(KEY, JSON.stringify(S.data)); } catch (e) { /* voll oder gesperrt */ }
  };
  S.reset = function () { S.data = fresh(); S.save(); };
  S.exportJson = () => JSON.stringify(S.data);
  S.importJson = function (txt) { S.data = Object.assign(fresh(), JSON.parse(txt)); S.save(); };

  /* ---------- XP und Level ---------- */
  S.xpForNext = (level) => 60 + 30 * (level - 1);
  S.gainXp = function (amount) {
    const d = S.data;
    const bonus = 1 + 0.1 * (SQ.skills ? SQ.skills.rank('gelehrter') : 0);
    amount = Math.round(amount * bonus);
    d.xp += amount;
    let ups = 0;
    while (d.xp >= S.xpForNext(d.level)) { d.xp -= S.xpForNext(d.level); d.level++; d.skillPoints++; ups++; }
    S.save();
    return { amount, ups };
  };

  /* ---------- Themen und Spaced Repetition ---------- */
  S.topic = function (id) {
    if (!S.data.topics[id]) S.data.topics[id] = { seen: 0, correct: 0, box: 0, due: 0, last: 0 };
    return S.data.topics[id];
  };
  S.record = function (topicId, tmplId, correct) {
    const t = S.topic(topicId), now = Date.now();
    t.seen++; t.last = now;
    // Box steigt nur, wenn das Thema fällig war: Beherrschung braucht Wiederholung über mehrere Tage
    if (correct) {
      t.correct++;
      if (t.due <= now) { t.box = Math.min(5, t.box + 1); t.due = now + INTERVALS[t.box]; }
    } else {
      t.box = Math.max(0, t.box - 2);
      t.due = now + INTERVALS[t.box];
    }
    if (tmplId) {
      const m = S.data.tmpl[tmplId] || (S.data.tmpl[tmplId] = { seen: 0, correct: 0 });
      m.seen++; if (correct) m.correct++;
    }
    S.data.stats.answered++; if (correct) S.data.stats.correct++;
    S.save();
  };
  /* Beherrschung 0..1 aus Leitner Box und Trefferquote */
  S.mastery = function (topicId) {
    const t = S.data.topics[topicId];
    if (!t || !t.seen) return 0;
    const acc = t.correct / t.seen;
    const conf = Math.min(1, t.seen / 6);
    return Math.min(1, 0.65 * (t.box / 5) + 0.35 * acc * conf);
  };
  S.isDue = function (topicId) {
    const t = S.data.topics[topicId];
    return !!t && t.seen > 0 && t.due <= Date.now();
  };
  /* Schwäche: hoch, wenn wenig beherrscht oder fällig */
  S.weakness = function (topicId) {
    const t = S.data.topics[topicId];
    if (!t || !t.seen) return 0.6;
    let w = 1 - S.mastery(topicId);
    if (S.isDue(topicId)) w += 0.5;
    return w;
  };

  S.world = function (id) {
    if (!S.data.worlds[id]) S.data.worlds[id] = { unlocked: false, bossDefeated: false, runs: 0, best: 0 };
    return S.data.worlds[id];
  };
})(window.SQ);
