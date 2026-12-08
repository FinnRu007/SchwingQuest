/* Skilltree: allgemeine Talente und ein Talent pro Konzept (Thema) */
(function (SQ) {
  const S = SQ.state;
  const K = SQ.skills = {};

  /* Allgemeine Talente: kosten Skillpunkte, keine Themen-Voraussetzung */
  K.core = [
    { id: 'vitalitaet', name: 'Vitalität', icon: '❤️', max: 5, desc: (r) => '+' + 10 * r + ' maximale Lebenspunkte' },
    { id: 'fokus', name: 'Fokus', icon: '🎯', max: 5, desc: (r) => '+' + 4 * r + ' % kritische Trefferchance' },
    { id: 'gelehrter', name: 'Gelehrter', icon: '📜', max: 5, desc: (r) => '+' + 10 * r + ' % Erfahrung' }
  ];

  /* Konzept-Talente: Rang 1/2/3 verlangt 20/45/70 % Beherrschung des Themas */
  K.topicSkills = {
    ems: { name: 'Federkraft', icon: '🪝', max: 3, desc: (r) => '+' + 2 * r + ' Grundschaden' },
    normalform: { name: 'Normalform-Blick', icon: '👁️', max: 3, desc: (r) => '+' + r + ' Joker 50:50 pro Lauf' },
    loesung: { name: 'Eigenwert-Schild', icon: '🛡️', max: 3, desc: (r) => 'Blockt die ersten ' + r + ' Fehler pro Lauf zur Hälfte' },
    linearitaet: { name: 'Superpositions-Schlag', icon: '➕', max: 3, desc: (r) => '+' + 10 * r + ' % Schaden pro Serien-Stufe' },
    superposition: { name: 'Zerlegung', icon: '🔀', max: 3, desc: (r) => 'Heilt ' + 2 * r + ' LP pro richtiger Antwort' },
    zustandsraum: { name: 'Matrix-Rüstung', icon: '🧱', max: 3, desc: (r) => '−' + 2 * r + ' erlittener Schaden' },
    ursachen: { name: 'Spürsinn', icon: '🔎', max: 3, desc: (r) => '+' + 5 * r + ' % Chance auf eine zusätzliche Belohnung zur Auswahl' },
    kennlinien: { name: 'Progressive Klinge', icon: '🗡️', max: 3, desc: (r) => '+' + 25 * r + ' % kritischer Schaden' }
  };
  /* Weitere Welten: generische Talente, bis eigene definiert sind */
  K.topicSkill = function (topicId) {
    return K.topicSkills[topicId] || { name: 'Meisterschaft', icon: '⭐', max: 3, desc: (r) => '+' + r + ' Grundschaden' , generic: true };
  };

  K.rank = (id) => S.data.skills[id] || 0;
  K.requirement = (rank) => [0, 0.2, 0.45, 0.7][rank] || 1; // benötigte Beherrschung für Rang `rank`

  K.canLearn = function (id, isTopic) {
    const r = K.rank(id);
    if (S.data.skillPoints <= 0) return { ok: false, why: 'Keine Skillpunkte' };
    if (isTopic) {
      const sk = K.topicSkill(id);
      if (r >= sk.max) return { ok: false, why: 'Maximal' };
      const need = K.requirement(r + 1);
      if (S.mastery(id) < need) return { ok: false, why: 'Braucht ' + Math.round(need * 100) + ' % Beherrschung' };
    } else {
      const sk = K.core.find((c) => c.id === id);
      if (r >= sk.max) return { ok: false, why: 'Maximal' };
    }
    return { ok: true };
  };
  K.learn = function (id, isTopic) {
    if (!K.canLearn(id, isTopic).ok) return false;
    S.data.skills[id] = K.rank(id) + 1;
    S.data.skillPoints--;
    S.save();
    return true;
  };

  /* Kampfwerte aus Talenten */
  K.stats = function () {
    let genericDmg = 0;
    for (const id in S.data.skills) if (!K.topicSkills[id] && !K.core.find((c) => c.id === id)) genericDmg += S.data.skills[id];
    return {
      maxHp: 60 + 10 * K.rank('vitalitaet'),
      baseDmg: 10 + 2 * K.rank('ems') + genericDmg,
      crit: 0.08 + 0.04 * K.rank('fokus'),
      critMult: 1.6 + 0.25 * K.rank('kennlinien'),
      fifty: 1 + K.rank('normalform'),
      blocks: K.rank('loesung'),
      streakBonus: 0.1 + 0.1 * K.rank('linearitaet'),
      healOnHit: 2 * K.rank('superposition'),
      armor: 2 * K.rank('zustandsraum'),
      luck: 0.05 * K.rank('ursachen')
    };
  };
})(window.SQ);
