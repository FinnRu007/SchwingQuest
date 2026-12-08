/* Start */
(function (SQ) {
  SQ.state.load();
  SQ.util.mathInit();
  // Generische Inhalte (Richtig/Falsch, Quiz, Karten) für Welten ohne eigene Datei registrieren
  SQ.inhalt.forEach((w) => {
    if (!SQ.content.templates.some((t) => t.world === w.id)) SQ.content.registerGeneric(w);
  });
  SQ.ui.show('hub');
})(window.SQ);
