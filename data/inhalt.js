/*
 * Inhaltsdatenbank Schwingungen (Vorlesung 1 bis 8)
 * Quelle: eigene Zusammenfassung der Vorlesungsfolien.
 * Jede Vorlesung = eine Welt. Pro Welt:
 *   topics      Themen (Konzepte), auf die sich Fortschritt und Skilltree beziehen
 *   formulas    Formelsammlung (Anzeige in der Bibliothek)
 *   cards       Karteikarten (Vorderseite / Rückseite)
 *   statements  Richtig/Falsch Aussagen (wie Aufgabe 8 der Altklausur)
 *   mcq         Multiple Choice Fragen, die erste Option ist jeweils richtig (wird beim Spielen gemischt)
 * Parametrisierte Aufgaben (Rechnen, Formel-Schmiede, Simulation, Graphen) stehen in data/welt*.js.
 */
window.SQ = window.SQ || {};
SQ.inhalt = [
  /* ===================================================================== */
  {
    id: 1, vorlesung: 'Vorlesung 1', title: 'Lineare und nichtlineare Systeme',
    world: 'Tal der Federn', icon: '🌿', boss: 'Der Nichtlineare Koloss', bossIcon: '🗿',
    summary: 'Rückblick auf den linearen Einmassenschwinger, Definition von Linearität und Superposition, Ursachen von Nichtlinearitäten (Geometrie, Kennlinien von Federn, Dämpfern, Lagerspiel und Reibung).',
    topics: [
      { id: 'ems', name: 'Linearer Einmassenschwinger', summary: 'Masse m, Feder c, Dämpfer b, äußere Kraft F(t): m·ẍ + b·ẋ + c·x = F(t) + m·g.' },
      { id: 'normalform', name: 'Normalform und Kenngrößen', summary: 'Teilen durch m: ẍ + 2Dω·ẋ + ω²·x = F(t)/m + g mit ω² = c/m, 2Dω = b/m, f = ω/2π, T = 1/f.' },
      { id: 'loesung', name: 'Lösung der DGL', summary: 'x = x_h + x_p. Ansatz Ce^{λt} führt auf das charakteristische Polynom λ² + 2Dωλ + ω² = 0. Statische Ruhelage g/ω², Duhamelintegral für F(t).' },
      { id: 'linearitaet', name: 'Definition Linearität', summary: 'Ein Operator ist linear, wenn er homogen und additiv ist: Q(α₁q₁ + α₂q₂) = α₁Q(q₁) + α₂Q(q₂).' },
      { id: 'superposition', name: 'Superposition', summary: 'Nur bei linearen Systemen: Lösung zerlegbar, Anteile einzeln berechnen und addieren (Lasten, Anfangsbedingungen, Duhamel).' },
      { id: 'zustandsraum', name: 'Lineare Systeme im Zustandsraum', summary: 'Allgemeines lineares System ẋ = C(t)·x + p(t) mit C ≠ C(x). Koeffizienten dürfen von t abhängen, aber nicht vom Zustand.' },
      { id: 'ursachen', name: 'Ursachen von Nichtlinearitäten', summary: 'Beim Aufstellen der Bewegungsgleichung: (1) Geometrie/Kinematik, (2) physikalische Prinzipe, (3) Kennlinien. (1) und (3) sind die häufigsten Quellen.' },
      { id: 'kennlinien', name: 'Nichtlineare Kennlinien', summary: 'Progressive/degressive Feder F = kx(1 ± ax²), Lagerspiel, Öldämpfer F ~ ẋ², Coulombsche Reibung und deren Glättung.' }
    ],
    formulas: [
      { topic: 'ems', name: 'Bewegungsgleichung EMS', f: 'm·ẍ + b·ẋ + c·x = F(t) + m·g', note: 'Federkraft c·x, Dämpferkraft b·ẋ' },
      { topic: 'normalform', name: 'Normalform', f: 'ẍ + 2Dω·ẋ + ω²·x = F(t)/m + g' },
      { topic: 'normalform', name: 'Eigenkreisfrequenz', f: 'ω = √(c/m)', note: 'Einheit rad/s' },
      { topic: 'normalform', name: 'Eigenfrequenz, Periodendauer', f: 'f = ω/(2π),   T = 1/f = 2π/ω' },
      { topic: 'normalform', name: 'Lehrsches Dämpfungsmaß', f: 'D = b / (2·√(c·m))', note: 'aus 2Dω = b/m' },
      { topic: 'loesung', name: 'Charakteristisches Polynom', f: 'λ² + 2Dωλ + ω² = 0' },
      { topic: 'loesung', name: 'Eigenwerte', f: 'λ₁,₂ = −Dω ± iω√(1 − D²)', note: 'für D < 1' },
      { topic: 'loesung', name: 'Gedämpfte Eigenkreisfrequenz', f: 'ω_d = ω·√(1 − D²)' },
      { topic: 'loesung', name: 'Homogene Lösung (D < 1)', f: 'x_h(t) = e^(−Dωt)·(C₁cos ω_d t + C₂sin ω_d t)' },
      { topic: 'loesung', name: 'Statische Ruhelage', f: 'x_p,g = g/ω² = m·g/c' },
      { topic: 'loesung', name: 'Duhamelintegral', f: 'x_p,F(t) = 1/(mω_d) ∫₀ᵗ e^(−Dω(t−τ)) sin(ω_d(t−τ)) F(τ) dτ', note: 'aus Variation der Konstanten' },
      { topic: 'linearitaet', name: 'Linearität (homogen + additiv)', f: 'Q(α₁q₁ + α₂q₂) = α₁Q(q₁) + α₂Q(q₂)' },
      { topic: 'zustandsraum', name: 'Allgemeines lineares System', f: 'ẋ = C(t)·x + p(t),   C ≠ C(x)' },
      { topic: 'zustandsraum', name: 'EMS als System 1. Ordnung', f: 'ẋ₁ = x₂,   ẋ₂ = −(c/m)x₁ − (b/m)x₂ + F(t)/m + g' },
      { topic: 'kennlinien', name: 'Progressive / degressive Feder', f: 'F(x) = k·x·(1 ± a·x²)', note: '+ progressiv, − degressiv' },
      { topic: 'kennlinien', name: 'Lagerspiel', f: 'F = c(x − a) für x > a,   0 für |x| ≤ a,   c(x + a) für x < −a' },
      { topic: 'kennlinien', name: 'Öldämpfer mit Bohrungen', f: 'F = ½·ρ·(A_K³/A_B²)·ẋ²', note: 'Bernoulli + Kontinuität A_K·ẋ = A_B·v_B' },
      { topic: 'kennlinien', name: 'Geglättete Reibkennlinie', f: 'F = a·sin(b·arctan(c(1 − d)v + d·arctan(a·v)))', note: 'stetig und stetig differenzierbar' }
    ],
    cards: [
      { topic: 'ems', front: 'Welche Bauteile hat der lineare Einmassenschwinger und wie lautet seine Bewegungsgleichung?', back: 'Masse m, Feder c, Dämpfer b, optional äußere Kraft F(t).<br><b>m·ẍ + b·ẋ + c·x = F(t) + m·g</b>' },
      { topic: 'normalform', front: 'Wie kommt man zur Normalform und was liest man daraus ab?', back: 'Durch m teilen: <b>ẍ + 2Dω·ẋ + ω²·x = F(t)/m + g</b>.<br>ω² = c/m (Eigenkreisfrequenz), 2Dω = b/m (D: Lehrsches Dämpfungsmaß).' },
      { topic: 'normalform', front: 'Was bedeuten D = 0, 0 < D < 1, D = 1 und D > 1?', back: 'D = 0: ungedämpft, schwingt ewig.<br>0 < D < 1: gedämpfte Schwingung, klingt ab.<br>D = 1: aperiodischer Grenzfall, schnellste Rückkehr ohne Überschwingen.<br>D > 1: Kriechfall, kriecht ohne Schwingung zurück.' },
      { topic: 'loesung', front: 'Wie entsteht das charakteristische Polynom?', back: 'Ansatz x_h = C·e^(λt) in die homogene DGL einsetzen, C·e^(λt) ausklammern (geht wegen Linearität):<br><b>λ² + 2Dωλ + ω² = 0</b>' },
      { topic: 'loesung', front: 'Was ist die statische Ruhelage beim hängenden Einmassenschwinger?', back: 'Partikuläre Lösung für die rechte Seite g (Ansatz nach Art der rechten Seite x_p = C₃):<br><b>x_stat = g/ω² = m·g/c</b>' },
      { topic: 'linearitaet', front: 'Wann ist ein Operator Q linear?', back: 'Wenn er <b>homogen</b> Q(αq) = αQ(q) und <b>additiv</b> Q(q₁ + q₂) = Q(q₁) + Q(q₂) ist, zusammen:<br>Q(α₁q₁ + α₂q₂) = α₁Q(q₁) + α₂Q(q₂)' },
      { topic: 'linearitaet', front: 'Warum ist Q(q) = a·q² nichtlinear?', back: 'a(α₁q₁ + α₂q₂)² = α₁²aq₁² + α₂²aq₂² + <b>2α₁α₂aq₁q₂</b> ≠ α₁aq₁² + α₂aq₂². Mischterm und Quadrate der Faktoren verletzen die Linearität.' },
      { topic: 'superposition', front: 'Wo wird bei der Lösung des EMS die Linearität ausgenutzt?', back: '• Zerlegung x = x_h + x_p<br>• Ausklammern von C·e^(λt)<br>• Partikuläre Lösung aufteilen und addieren (Superposition)<br>• Ansatz nach Art der rechten Seite<br>• Duhamelintegral (Kräfte zerlegbar)<br>• Integrationskonstanten je Anfangsbedingung getrennt berechnen und addieren' },
      { topic: 'zustandsraum', front: 'Wie sieht ein allgemeines lineares System im Zustandsraum aus?', back: '<b>ẋ = C(t)·x + p(t)</b> mit C ≠ C(x). Die Matrix darf von der Zeit abhängen, aber nicht vom Zustand x.' },
      { topic: 'ursachen', front: 'Welche drei Schritte beim Aufstellen von Bewegungsgleichungen können Nichtlinearitäten erzeugen? Welche sind am häufigsten?', back: '(1) Geometrische / kinematische Beziehungen<br>(2) Anwendung physikalischer / mathematischer Prinzipe<br>(3) Kennlinien / Kennfelder<br><b>(1) und (3)</b> sind die überwiegenden Quellen.' },
      { topic: 'ursachen', front: 'Wie können zwei lineare Federn ein nichtlineares System ergeben?', back: 'Durch die <b>Geometrie</b>: Die Federlänge hängt über einen Wurzelterm √((x − l)² + y²) von den Koordinaten ab. Die Bewegungsgleichungen werden dadurch nichtlinear.' },
      { topic: 'kennlinien', front: 'Was ist eine progressive und was eine degressive Federkennlinie?', back: 'F(x) = k·x·(1 ± a·x²).<br><b>Progressiv (+)</b>: Feder wird mit wachsender Auslenkung steifer.<br><b>Degressiv (−)</b>: Feder wird weicher.' },
      { topic: 'kennlinien', front: 'Welche Eigenschaft hat die Kennlinie mit Lagerspiel?', back: 'Im Spiel |x| ≤ a keine Kraft, außerhalb c(x ∓ a). Die Kennlinie ist stetig, aber <b>nicht stetig differenzierbar</b> (Knicke bei ±a). Lagerspiel ist praktisch immer vorhanden.' },
      { topic: 'kennlinien', front: 'Wie hängt die Kraft eines Öldämpfers mit Bohrungen von der Geschwindigkeit ab?', back: 'Bernoulli + Kontinuität: <b>F = ½ρ(A_K³/A_B²)ẋ²</b>. Quadratisch, also progressiv. In der Simulation oft um den Betriebspunkt linearisiert, in Fahrzeugen über Ventile linearisiert.' },
      { topic: 'kennlinien', front: 'Welche Probleme hat die Coulombsche Reibkennlinie und wie geht man damit um?', back: 'Coulomb: <b>Unstetigkeit bei v = 0</b> (Sprung zwischen ±F_G, Haftkraft F_H). "Stetig gemachte" Kennlinie ist stetig, aber nicht stetig differenzierbar. Mit einer arctan-Funktion erhält man eine <b>stetige und stetig differenzierbare</b> Approximation.' }
    ],
    statements: [
      { topic: 'linearitaet', text: 'Ein Operator ist linear, wenn er homogen und additiv ist.', correct: true },
      { topic: 'linearitaet', text: 'Q(q) = q + 5 ist ein linearer Operator.', correct: false, why: 'Affin, nicht linear: Q(2q) = 2q + 5 ≠ 2Q(q) = 2q + 10.' },
      { topic: 'linearitaet', text: 'Der Operator "zeitlich ableiten" d/dt ist linear.', correct: true },
      { topic: 'superposition', text: 'Das Superpositionsprinzip gilt auch für nichtlineare Systeme, solange die Amplituden klein sind.', correct: false, why: 'Superposition gilt exakt nur für lineare Systeme. Für kleine Amplituden kann man höchstens linearisieren.' },
      { topic: 'superposition', text: 'Bei linearen Systemen können die Integrationskonstanten für verschiedene Anfangsbedingungen getrennt berechnet und addiert werden.', correct: true },
      { topic: 'superposition', text: 'Die Zerlegung x(t) = x_h(t) + x_p(t) ist nur wegen der Linearität der DGL möglich.', correct: true },
      { topic: 'zustandsraum', text: 'Ein System ẋ = C(t)·x + p(t) ist linear, auch wenn C von der Zeit abhängt.', correct: true },
      { topic: 'zustandsraum', text: 'Ein System ẋ = C(x)·x ist linear, weil es die Form Matrix mal Zustand hat.', correct: false, why: 'Hängt C vom Zustand x ab, ist das System nichtlinear (Bedingung C ≠ C(x)).' },
      { topic: 'ursachen', text: 'Geometrische Beziehungen und Kennlinien sind die überwiegenden Quellen von Nichtlinearitäten.', correct: true },
      { topic: 'ursachen', text: 'Zwei Federn mit linearer Kennlinie ergeben immer ein lineares System.', correct: false, why: 'Über die Geometrie (Wurzelterm der Federlänge) entsteht eine Nichtlinearität.' },
      { topic: 'kennlinien', text: 'Die Kennlinie mit Lagerspiel ist nicht stetig differenzierbar.', correct: true },
      { topic: 'kennlinien', text: 'Die Coulombsche Reibkennlinie ist bei v = 0 stetig.', correct: false, why: 'Sie springt bei v = 0, sie ist dort unstetig.' },
      { topic: 'kennlinien', text: 'Die Kraft eines Öldämpfers mit Bohrungen wächst quadratisch mit der Kolbengeschwindigkeit.', correct: true },
      { topic: 'kennlinien', text: 'Bei einer degressiven Feder nimmt die Steifigkeit mit der Auslenkung zu.', correct: false, why: 'Degressiv: Steifigkeit nimmt ab. Progressiv: nimmt zu.' },
      { topic: 'normalform', text: 'Die Periodendauer ist T = 2π/ω.', correct: true },
      { topic: 'normalform', text: 'Beim aperiodischen Grenzfall gilt D = 1.', correct: true },
      { topic: 'loesung', text: 'Für 0 < D < 1 sind die Eigenwerte konjugiert komplex mit negativem Realteil −Dω.', correct: true },
      { topic: 'loesung', text: 'Die gedämpfte Eigenkreisfrequenz ω_d ist größer als ω.', correct: false, why: 'ω_d = ω√(1 − D²) ≤ ω.' }
    ],
    mcq: [
      { topic: 'ursachen', q: 'Welche beiden Quellen von Nichtlinearitäten sind laut Vorlesung die häufigsten?', options: ['Geometrische Beziehungen und Kennlinien', 'Physikalische Prinzipe und Messfehler', 'Masse und Erdbeschleunigung', 'Anfangsbedingungen und Zeitschritt'] },
      { topic: 'kennlinien', q: 'Welche Reibkennlinie ist stetig, aber nicht stetig differenzierbar?', options: ['Die "stetig gemachte" Coulomblinie', 'Die Coulomb Kennlinie mit Haftkraft', 'Die arctan Approximation', 'Eine rein viskose Kennlinie F = b·v'] },
      { topic: 'kennlinien', q: 'Wie geht man in der Simulationspraxis oft mit der nichtlinearen Dämpferkennlinie um?', options: ['Linearisierung um den Betriebspunkt', 'Man ignoriert den Dämpfer', 'Man ersetzt sie durch Coulombreibung', 'Man verdoppelt die Masse'] },
      { topic: 'loesung', q: 'Woraus wird die partikuläre Lösung für eine beliebige Kraft F(t) bestimmt?', options: ['Duhamelintegral (Variation der Konstanten)', 'Charakteristisches Polynom', 'Energieerhaltung', 'Taylorreihe von sin x'] }
    ]
  },
  /* ===================================================================== */
  {
    id: 2, vorlesung: 'Vorlesung 2', title: 'Phasenportrait und konservativer Einmassenschwinger',
    world: 'Phasenwüste', icon: '🏜️', boss: 'Die Separatrix-Sphinx', bossIcon: '🦁',
    summary: 'Phasenportrait des linearen Schwingers (Ellipsen), Periodendauer, Duffing Schwinger, Energiefunktion, Konstruktion von Phasenportraits über die potentielle Energie (Ball Analogie), Gleichgewichtslagen, Sattel und Zentrum.',
    topics: [
      { id: 'phasenportrait', name: 'Phasenportrait', summary: 'Geschwindigkeit über Ort. Linearer ungedämpfter EMS: Ellipsen mit Halbmessern C und ωC. Periodendauer nicht direkt ablesbar.' },
      { id: 'periodendauer', name: 'Periodendauer aus dem Phasenraum', summary: 'dt = dx₁/x₂, T als Umlaufintegral. Linear: T = 2π/ω.' },
      { id: 'duffing', name: 'Duffing Schwinger', summary: 'm·ẍ + c·x·(1 + a·x²) = 0, progressive Feder.' },
      { id: 'energie', name: 'Energiefunktion', summary: 'Multiplikation mit ẋ und Integration: E = ½m·x₂² + ½c·x₁² + ¼c·a·x₁⁴ = const. Gilt für ẍ + f(x) = 0.' },
      { id: 'konstruktion', name: 'Konstruktion des Phasenportraits', summary: 'Aus E_pot(x): x₂ = ±√(2E − 2F(x₁)). Analogie Ball im Schwerefeld.' },
      { id: 'gleichgewicht', name: 'Gleichgewichtslagen', summary: 'ẋ = 0: singuläre Punkte. Minimum von E_pot: Zentrum (Wirbelpunkt). Maximum: Sattelpunkt. Separatrix trennt Bereiche.' },
      { id: 'symmetrie', name: 'Symmetrien und Lösung im Zeitbereich', summary: 'Immer symmetrisch zur x₁ Achse. Zur x₂ Achse nur bei punktsymmetrischer Kennlinie. x₁(t) meist nur numerisch.' }
    ],
    formulas: [
      { topic: 'phasenportrait', name: 'Lösung ungedämpfter EMS', f: 'x(t) = C·cos(ωt − γ),   ẋ(t) = −ωC·sin(ωt − γ)' },
      { topic: 'phasenportrait', name: 'Ellipsengleichung', f: 'x²/C² + ẋ²/(C²ω²) = 1' },
      { topic: 'periodendauer', name: 'Periodendauer (linear)', f: 'T = 2∫₋C^C dx/√(C²ω² − ω²x²) = 2π/ω' },
      { topic: 'duffing', name: 'Duffing Gleichung', f: 'm·ẍ + c·x·(1 + a·x²) = 0' },
      { topic: 'energie', name: 'Energiefunktion Duffing', f: 'E = ½m·x₂² + ½c·x₁² + ¼c·a·x₁⁴ = const' },
      { topic: 'energie', name: 'Potentielle Energie', f: 'E_pot = ∫ f(x₁) dx₁' },
      { topic: 'konstruktion', name: 'Phasenkurve aus Energie', f: 'x₂ = ±√(2E − 2F(x₁))' },
      { topic: 'symmetrie', name: 'Periodendauer allgemein', f: 'T = ∮ dξ / (±√(2E − 2F(ξ)))' },
      { topic: 'konstruktion', name: 'Geschwindigkeitsfeld', f: 'v = (x₂, −f(x₁)),   |v| = √(x₂² + f²(x₁))' },
      { topic: 'gleichgewicht', name: 'Tellerfeder Modell', f: 'E_pot = c(√(x² + L²) − L₀)² + m·g·x' }
    ],
    cards: [
      { topic: 'phasenportrait', front: 'Was ist ein Phasenportrait?', back: 'Darstellung der Geschwindigkeit ẋ über dem Ort x (Zustandsraum). Die Zeit ist nur Kurvenparameter.' },
      { topic: 'phasenportrait', front: 'Wie sieht das Phasenportrait des ungedämpften linearen EMS aus?', back: '<b>Ellipsen</b> mit Halbmesser C in x Richtung und ωC in ẋ Richtung. Die Periodendauer ist nicht direkt ablesbar.' },
      { topic: 'energie', front: 'Wie leitet man die Energiefunktion des Duffing Schwingers her?', back: 'Bewegungsgleichung mit ẋ multiplizieren und über die Zeit integrieren:<br><b>½m·x₂² + ½c·x₁² + ¼c·a·x₁⁴ = const</b> (E_kin + E_pot).' },
      { topic: 'energie', front: 'Für welche Gleichungen gilt Energieerhaltung?', back: 'Für <b>ẍ + f(x) = 0</b> bzw. ẋ₁ = x₂, ẋ₂ = −f(x₁): konservative Systeme ohne Dämpfung.' },
      { topic: 'konstruktion', front: 'Welche Analogie hilft beim Konstruieren eines Phasenportraits?', back: 'Ein <b>Ball im Erdschwerefeld</b>, der auf einer Bahn h(x) rollt: E_pot(x) = m·g·h(x). In Tälern schwingt er hin und her, über Kuppen rollt er nur mit genug Energie.' },
      { topic: 'gleichgewicht', front: 'Welcher Punkttyp gehört zu einem Minimum bzw. Maximum der potentiellen Energie?', back: 'Minimum: <b>Zentrum (Wirbelpunkt)</b>, geschlossene Kurven drumherum.<br>Maximum: <b>Sattelpunkt</b>, durch ihn laufen die Separatrizen.' },
      { topic: 'gleichgewicht', front: 'Was ist eine Separatrix?', back: 'Die Phasenkurve durch einen Sattelpunkt. Sie trennt Gebiete unterschiedlichen Verhaltens (z.B. periodisch um ein Zentrum und periodisch um beide Zentren bzw. nicht periodisch).' },
      { topic: 'gleichgewicht', front: 'Was ist ein autonomes System, was ein singulärer Punkt?', back: 'Autonom: <b>ẋ = f(x)</b> (keine explizite Zeit). Nichtautonom: ẋ = f(x, t).<br>Singulärer Punkt: Konfiguration mit <b>ẋ = 0</b>, also Gleichgewichtslage.' },
      { topic: 'symmetrie', front: 'Welche Symmetrien haben Phasenportraits konservativer Schwinger ẍ + f(x) = 0?', back: 'Immer symmetrisch zur <b>x₁ Achse</b>, weil E(x₁, x₂) = E(x₁, −x₂).<br>Symmetrisch zur x₂ Achse nur bei punktsymmetrischer Kennlinie f(x₁) = −f(−x₁), z.B. Duffing.' },
      { topic: 'symmetrie', front: 'Wie erhält man x₁(t) aus der Phasenkurve?', back: 'Trennung der Veränderlichen: t − t₀ = ∫ dξ / (±√(2E − 2F(ξ))). In der Regel nur <b>numerisch</b> lösbar.' }
    ],
    statements: [
      { topic: 'phasenportrait', text: 'Die Phasenkurven des ungedämpften linearen EMS sind Ellipsen.', correct: true },
      { topic: 'phasenportrait', text: 'Die Periodendauer lässt sich direkt aus dem Phasenportrait ablesen.', correct: false, why: 'Die Zeit ist nur Parameter, T ist nicht direkt ablesbar.' },
      { topic: 'phasenportrait', text: 'Der Halbmesser der Ellipse in ẋ Richtung ist ωC.', correct: true },
      { topic: 'energie', text: 'Bei konservativen Systemen ist die Gesamtenergie entlang einer Phasenkurve konstant.', correct: true },
      { topic: 'gleichgewicht', text: 'Ein Maximum der potentiellen Energie ist ein Zentrum.', correct: false, why: 'Maximum: Sattelpunkt. Minimum: Zentrum.' },
      { topic: 'gleichgewicht', text: 'Die Separatrix trennt Bereiche unterschiedlichen Bewegungsverhaltens.', correct: true },
      { topic: 'gleichgewicht', text: 'In einem singulären Punkt gilt ẋ = 0.', correct: true },
      { topic: 'gleichgewicht', text: 'Ein System ẋ = f(x, t) heißt autonom.', correct: false, why: 'Mit expliziter Zeitabhängigkeit ist es nichtautonom.' },
      { topic: 'symmetrie', text: 'Phasenportraits von ẍ + f(x) = 0 sind immer symmetrisch zur x₁ Achse.', correct: true },
      { topic: 'symmetrie', text: 'Phasenportraits von ẍ + f(x) = 0 sind immer symmetrisch zur x₂ Achse.', correct: false, why: 'Nur wenn f punktsymmetrisch ist.' },
      { topic: 'konstruktion', text: 'Alle Phasenkurven eines konservativen Systems sind geschlossen, ohne Ausnahme.', correct: false, why: 'Die Separatrix ist die Ausnahme.' },
      { topic: 'symmetrie', text: 'x₁(t) lässt sich für nichtlineare konservative Systeme meistens nur numerisch berechnen.', correct: true }
    ],
    mcq: [
      { topic: 'gleichgewicht', q: 'Welcher Typ ist der mittlere Gleichgewichtspunkt bei einer Doppelmulde der potentiellen Energie?', options: ['Sattelpunkt', 'Zentrum', 'Stabiler Strudel', 'Grenzzykel'] },
      { topic: 'energie', q: 'Wie erhält man die Energiefunktion aus m·ẍ + c·x(1 + a·x²) = 0?', options: ['Mit ẋ multiplizieren und über die Zeit integrieren', 'Zweimal nach x ableiten', 'Fouriertransformation', 'Mit x multiplizieren und differenzieren'] }
    ]
  },
  /* ===================================================================== */
  {
    id: 3, vorlesung: 'Vorlesung 3', title: 'Richtungsfelder in Phasenportraits',
    world: 'Räuberwald', icon: '🌲', boss: 'Der Räuberkönig', bossIcon: '🦊',
    summary: 'Volterra-Lotka-System (Räuber/Beute), Gleichgewichtslagen und Isoklinen, SIRS Modell, Berechnung von Phasenkurven über dx₂/dx₁ = f₂/f₁.',
    topics: [
      { id: 'volterra', name: 'Volterra-Lotka-System', summary: 'Ḃ = αB − βRB, Ṙ = δBR − γR. Periodische Änderung um ein natürliches Gleichgewicht.' },
      { id: 'ggw_vl', name: 'Gleichgewichte und Isoklinen', summary: 'Aus f = 0: (0, 0) und (γ/δ, α/β). Isoklinen ẋ₁ = 0 bzw. ẋ₂ = 0 schneiden sich nur in singulären Punkten.' },
      { id: 'sirs', name: 'SIRS Modell', summary: 'Ṡ = −αSI/N + γR, İ = αSI/N − βI, Ṙ = βI − γR, N = S + I + R konstant.' },
      { id: 'phasenkurven', name: 'Berechnung von Phasenkurven', summary: 'dx₂/dx₁ = f₂/f₁ = g(x₁, x₂) ergibt eine DGL für die Phasenkurve.' }
    ],
    formulas: [
      { topic: 'volterra', name: 'Volterra-Lotka', f: 'ẋ₁ = αx₁ − βx₁x₂,   ẋ₂ = −γx₂ + δx₁x₂' },
      { topic: 'ggw_vl', name: 'Gleichgewichte VL', f: 'x_G1 = (0, 0),   x_G2 = (γ/δ, α/β)' },
      { topic: 'ggw_vl', name: 'Betrag Geschwindigkeitsfeld', f: '|v| = √(f₁² + f₂² + … + fₙ²)', note: 'regulär wenn |v| > 0' },
      { topic: 'sirs', name: 'SIRS Gleichungen', f: 'Ṡ = −αSI/N + γR,   İ = αSI/N − βI,   Ṙ = βI − γR' },
      { topic: 'sirs', name: 'SIRS Gleichgewicht', f: 'S_G = (β/α)N,   I_G = Nγ(α − β)/(α(β + γ)),   R_G = Nβ(α − β)/(α(β + γ))' },
      { topic: 'phasenkurven', name: 'Phasenkurven DGL', f: 'dx₂/dx₁ = f₂(x₁, x₂)/f₁(x₁, x₂)' },
      { topic: 'phasenkurven', name: 'Ungebundene Masse', f: 'm·ẍ = 0  →  x₂ = C' },
      { topic: 'phasenkurven', name: 'Gedämpfte Masse', f: 'm·ẍ + b·ẋ = 0  →  x₂ = −(b/m)x₁ + C' },
      { topic: 'phasenkurven', name: 'Ungedämpfter EMS', f: 'x₂² + ω²x₁² = C²' }
    ],
    cards: [
      { topic: 'volterra', front: 'Wie lauten die Volterra-Lotka-Gleichungen und was bedeuten die Terme?', back: 'Ḃ = <b>αB</b> (Vermehrung) − <b>βRB</b> (Dezimierung durch Räuber)<br>Ṙ = <b>δBR</b> (Futtervorrat) − <b>γR</b> (natürliches Aussterben)' },
      { topic: 'ggw_vl', front: 'Welche Gleichgewichtslagen hat das Volterra-Lotka-System?', back: '(0, 0) und <b>(γ/δ, α/β)</b>, also B = γ/δ und R = α/β.' },
      { topic: 'ggw_vl', front: 'Was sind Isoklinen?', back: 'Linien mit festem Anstieg der Phasenkurven, z.B. ẋ₁ = 0 oder ẋ₂ = 0. Sie können sich nur in singulären Punkten schneiden.' },
      { topic: 'sirs', front: 'Was bedeuten S, I, R und die Parameter α, β, γ im SIRS Modell?', back: 'S infizierbar, I infiziert, R genesen. α Ansteckungsrate, β Genesungsrate, γ Entimmunisierungsrate (kleines γ = lange Immunität).' },
      { topic: 'sirs', front: 'Wie lautet das triviale Gleichgewicht des SIRS Modells?', back: 'I_G = 0, R_G = 0, S_G = N (niemand infiziert).' },
      { topic: 'phasenkurven', front: 'Wie berechnet man Phasenkurven ohne Zeit?', back: 'Division der beiden Zustandsgleichungen: <b>dx₂/dx₁ = f₂/f₁</b>. Das ist eine DGL erster Ordnung für x₂(x₁).' },
      { topic: 'phasenkurven', front: 'Welche Phasenkurven hat eine nur gedämpfte Masse m·ẍ + b·ẋ = 0?', back: 'Geraden <b>x₂ = −(b/m)x₁ + C</b>, die auf der x₁ Achse enden. Jeder Punkt der x₁ Achse ist Ruhelage.' }
    ],
    statements: [
      { topic: 'volterra', text: 'Die Lösung um das stabile Gleichgewicht des Volterra-Lotka-Systems ist periodisch.', correct: true },
      { topic: 'volterra', text: 'Alle Trajektorien des Volterra-Lotka-Systems laufen in den Punkt (0, 0).', correct: false, why: 'Sie umlaufen das Gleichgewicht (γ/δ, α/β) periodisch.' },
      { topic: 'volterra', text: 'Ohne Räuber (R = 0) wächst die Beutepopulation unbegrenzt.', correct: true },
      { topic: 'ggw_vl', text: 'Isoklinen können sich nur in singulären Punkten schneiden.', correct: true },
      { topic: 'ggw_vl', text: 'Ein Punkt ist regulär, wenn der Betrag des Geschwindigkeitsfeldes null ist.', correct: false, why: 'Regulär: |v| > 0. |v| = 0 ist ein singulärer Punkt.' },
      { topic: 'sirs', text: 'Im SIRS Modell ist die Gesamtbevölkerung N konstant.', correct: true },
      { topic: 'sirs', text: 'Eine kleine Entimmunisierungsrate γ bedeutet eine kurze Immunität.', correct: false, why: 'Kleines γ heißt lange Immunität.' },
      { topic: 'phasenkurven', text: 'Die Phasenkurven der ungebundenen Masse sind waagerechte Geraden x₂ = C.', correct: true }
    ],
    mcq: [
      { topic: 'ggw_vl', q: 'Wo liegt das nichttriviale Gleichgewicht des Volterra-Lotka-Systems (x₁ = Beute, x₂ = Räuber)?', options: ['(γ/δ, α/β)', '(α/β, γ/δ)', '(δ/γ, β/α)', '(0, α/β)'] }
    ]
  },
  /* ===================================================================== */
  {
    id: 4, vorlesung: 'Vorlesung 4', title: 'Linearisierung und Eigenwertanalyse',
    world: 'Eigenwert-Gipfel', icon: '🏔️', boss: 'Der Jacobi-Titan', bossIcon: '🧊',
    summary: 'Koordinatentransformation an singulären Punkten, Taylor Linearisierung, Jacobi-Matrix, Eigenwerte und Stabilität. Beispiele: EMS mit nichtlinearen Kennlinien, Volterra-Lotka, SIRS, Bremssystem.',
    topics: [
      { id: 'linearisierung', name: 'Linearisierung', summary: 'ξ = x − x_G, Taylorreihe bis 1. Ordnung, ξ̇ = J(x_G)·ξ.' },
      { id: 'jacobi', name: 'Jacobi-Matrix', summary: 'J = ∂f/∂x am Gleichgewichtspunkt ausgewertet.' },
      { id: 'eigenwerte', name: 'Eigenwerte und Stabilität', summary: 'det(J − λE) = 0. Alle Re(λ) < 0: stabil. Ein Re(λ) > 0: instabil. Re = 0: grenzstabil, Linearisierung allein nicht eindeutig.' },
      { id: 'beispiele4', name: 'Beispiele', summary: 'EMS mit nichtlinearen Kennlinien (3 Gleichgewichte), Volterra-Lotka (Sattel und Zentrum), SIRS, Bremsenquietschen.' }
    ],
    formulas: [
      { topic: 'linearisierung', name: 'Störkoordinate', f: 'ξ = x − x_G' },
      { topic: 'linearisierung', name: 'Taylor Linearisierung', f: 'f(x) ≈ f(x_G) + (∂f/∂x)|x_G·(x − x_G),   f(x_G) = 0' },
      { topic: 'jacobi', name: 'Linearisiertes System', f: 'ξ̇ = J(x_G)·ξ' },
      { topic: 'eigenwerte', name: 'Eigenwertproblem', f: 'det(J(x_G) − λE) = 0' },
      { topic: 'eigenwerte', name: '2×2 Fall', f: 'λ² − sp(J)·λ + det(J) = 0' },
      { topic: 'beispiele4', name: 'Gedämpfter EMS', f: 'J = [[0, 1], [−ω², −2Dω]],   λ = −Dω ± iω√(1 − D²)' },
      { topic: 'beispiele4', name: 'Volterra-Lotka Jacobi', f: 'J = [[α − βx₂, −βx₁], [δx₂, −γ + δx₁]]' },
      { topic: 'beispiele4', name: 'VL Eigenwerte', f: '(0,0): λ = α, −γ (instabil);   (γ/δ, α/β): λ = ±i√(αγ) (grenzstabil)' }
    ],
    cards: [
      { topic: 'linearisierung', front: 'Wie linearisiert man ein nichtlineares System um einen Gleichgewichtspunkt?', back: 'ξ = x − x_G einführen, f(x) als Taylorreihe um x_G entwickeln und alle Glieder ab 2. Ordnung vernachlässigen. Wegen f(x_G) = 0 bleibt <b>ξ̇ = J(x_G)·ξ</b>.' },
      { topic: 'linearisierung', front: 'Wo gilt die Lösung der linearisierten Gleichungen?', back: 'Nur in der <b>unmittelbaren Umgebung</b> des jeweiligen Gleichgewichtspunkts. Für jeden Gleichgewichtspunkt erhält man im Allgemeinen ein anderes linearisiertes System.' },
      { topic: 'eigenwerte', front: 'Wie entscheidet man über die Stabilität eines Gleichgewichts?', back: 'Eigenwerte der Jacobi-Matrix: alle Re(λ) < 0 → <b>stabil</b>. Mindestens ein Re(λ) > 0 → <b>instabil</b>. Re(λ) = 0 → grenzstabil, keine eindeutige Aussage aus der Linearisierung.' },
      { topic: 'beispiele4', front: 'Welche Eigenwerte hat das Volterra-Lotka-System im nichttrivialen Gleichgewicht?', back: 'λ = <b>±i√(αγ)</b>: rein imaginär, grenzstabil wie eine ungedämpfte Schwingung (Zentrum).' },
      { topic: 'beispiele4', front: 'Was bedeutet beim Bremssystem eine Eigenmode mit Re(λ) > 0?', back: 'Diese Mode ist instabil und klingt auf: <b>Bremsenquietschen</b> (z.B. f = 1959 Hz mit Re λ = 178,5).' }
    ],
    statements: [
      { topic: 'linearisierung', text: 'Bei der Linearisierung wird das System global für den gesamten Zustandsraum linearisiert.', correct: false, why: 'Nur lokal um einen Gleichgewichtspunkt.' },
      { topic: 'linearisierung', text: 'Die Lösung der linearisierten DGL gilt nur in unmittelbarer Umgebung des Gleichgewichtspunkts.', correct: true },
      { topic: 'linearisierung', text: 'Die linearisierte DGL ist im Allgemeinen für jeden Gleichgewichtspunkt anders.', correct: true },
      { topic: 'linearisierung', text: 'Nur linearisierte Differentialgleichungen sind analytisch lösbar.', correct: false, why: 'Manche nichtlineare DGL sind ebenfalls analytisch lösbar.' },
      { topic: 'eigenwerte', text: 'Ein Gleichgewicht mit einem Eigenwert mit positivem Realteil ist instabil.', correct: true },
      { topic: 'eigenwerte', text: 'Rein imaginäre Eigenwerte bedeuten asymptotische Stabilität.', correct: false, why: 'Grenzstabil, die Linearisierung erlaubt keine eindeutige Aussage.' },
      { topic: 'beispiele4', text: 'Beim gedämpften linearen EMS mit D > 0 ist die Ruhelage stets stabil.', correct: true }
    ],
    mcq: [
      { topic: 'eigenwerte', q: 'Eigenwerte λ₁ = 1, λ₂ = −2. Was liegt vor?', options: ['Instabiler Sattelpunkt', 'Stabiler Knoten', 'Zentrum', 'Stabiler Strudel'] }
    ]
  },
  /* ===================================================================== */
  {
    id: 5, vorlesung: 'Vorlesung 5', title: 'Physikalisches Pendel und Fourierreihen-Approximation',
    world: 'Pendelturm', icon: '🕰️', boss: 'Der Uhrwerk-Golem', bossIcon: '⚙️',
    summary: 'Physikalisches Pendel, Linearisierung sin φ ≈ φ, amplitudenabhängige Periodendauer, FFT, Fourierreihen-Ansatz mit Residuum und Koeffizientenvergleich.',
    topics: [
      { id: 'pendel', name: 'Physikalisches Pendel', summary: 'Θ_A·φ̈ + M̄·sin φ = 0, linearisiert ω² = M̄/Θ_A.' },
      { id: 'nl_effekte', name: 'Nichtlineare Effekte', summary: 'Periodendauer hängt von der Anfangsauslenkung ab, höhere Harmonische im Spektrum.' },
      { id: 'fourier', name: 'Fourier Ansatz und Residuum', summary: 'x̃ = A₀ + Σ(Aₙcos nτ + Bₙsin nτ), τ = ωt. Residuum R(τ) über zweite Fourierreihe zu null machen.' },
      { id: 'pendel_fourier', name: 'Pendel mit Fourier-Approximation', summary: 'ω² = α − ¾βA₁², also T wächst mit der Amplitude.' }
    ],
    formulas: [
      { topic: 'pendel', name: 'Pendelgleichung', f: 'Θ_A·φ̈ + M̄·sin φ = 0' },
      { topic: 'pendel', name: 'Taylorreihe Sinus', f: 'sin φ ≈ φ − φ³/6 + φ⁵/120 − …' },
      { topic: 'pendel', name: 'Linearisiert', f: 'ω² = M̄/Θ_A,   T = 2π√(Θ_A/M̄)' },
      { topic: 'fourier', name: 'Fourier Ansatz', f: 'x̃(τ) = A₀ + Σₙ (Aₙcos nτ + Bₙsin nτ),   τ = ωt' },
      { topic: 'fourier', name: 'Zeittransformation', f: 'ẋ = ω·x′,   ẍ = ω²·x″' },
      { topic: 'fourier', name: 'Residuum', f: 'R(τ) = ω²x̃″ + h(x̃, ωx̃′)' },
      { topic: 'fourier', name: 'Koeffizienten', f: 'a₀ = 1/(2π)∫R dτ,   aₙ = 1/π∫R cos nτ dτ,   bₙ = 1/π∫R sin nτ dτ' },
      { topic: 'fourier', name: 'Hilfsformeln', f: 'cos²τ = ½(1 + cos 2τ),   cos³τ = ¼(3cos τ + cos 3τ),   sin³τ = ¼(3sin τ − sin 3τ)' },
      { topic: 'pendel_fourier', name: 'Pendel Näherung', f: 'ω² = α − ¾βA₁² = (M̄/Θ_A)(1 − A₁²/8)' }
    ],
    cards: [
      { topic: 'pendel', front: 'Wie lautet die linearisierte Pendelgleichung und ihre Periodendauer?', back: 'sin φ ≈ φ: φ̈ + (M̄/Θ_A)·φ = 0, ω² = M̄/Θ_A, <b>T = 2π√(Θ_A/M̄)</b>. Im Beispiel T = 1,968 s.' },
      { topic: 'nl_effekte', front: 'Welche nichtlinearen Effekte zeigt das Pendel bei großen Auslenkungen?', back: 'Die <b>Periodendauer hängt von der Anfangsauslenkung</b> ab (wird größer) und <b>höhere Harmonische</b> bekommen einen signifikanten Anteil. Linearisierung beschreibt das nicht.' },
      { topic: 'fourier', front: 'Warum darf man bei autonomen Gleichungen B₁ = 0 setzen?', back: 'Wegen der Zeittransformation (Phasenverschiebung) kann A₁cos τ + B₁sin τ als A₁cos(τ − γ) geschrieben werden. Geht nur für die Phase einer Frequenz.' },
      { topic: 'fourier', front: 'Wie bestimmt man die Fourier Koeffizienten der Näherung?', back: 'Ansatz einsetzen → Residuum R(τ). Fordern, dass die Koeffizienten a₀, aₙ, bₙ des Residuums null sind (Koeffizientenvergleich). Ergibt 2N + 1 im Allgemeinen nichtlineare Gleichungen.' },
      { topic: 'pendel_fourier', front: 'Welches Ergebnis liefert die Fourier-Näherung für das Pendel?', back: '<b>ω² = α − ¾βA₁²</b> mit α = M̄/Θ_A, β = α/6. Die Frequenz sinkt, die Periodendauer steigt mit der Amplitude.' }
    ],
    statements: [
      { topic: 'nl_effekte', text: 'Die Periodendauer des physikalischen Pendels ist unabhängig von der Anfangsauslenkung.', correct: false, why: 'Sie wächst mit der Auslenkung.' },
      { topic: 'nl_effekte', text: 'Bei großen Auslenkungen treten im Spektrum höhere Harmonische auf.', correct: true },
      { topic: 'fourier', text: 'Durch den Fourier Ansatz ist die DGL im Allgemeinen exakt erfüllt.', correct: false, why: 'Es bleibt ein Residuum.' },
      { topic: 'fourier', text: 'Das Gleichungssystem für die Fourier Koeffizienten ist im Allgemeinen nichtlinear und kann mehrere Lösungen haben.', correct: true },
      { topic: 'pendel_fourier', text: 'Die Gleichgewichtslagen ±2,45 aus der Fourier-Näherung sind exakt.', correct: false, why: 'Richtig wäre ±π, der Fehler kommt vom zu frühen Abbrechen der Taylorreihe.' }
    ],
    mcq: [
      { topic: 'fourier', q: 'Welche Zeittransformation wird bei der Fourier-Approximation verwendet?', options: ['τ = ωt', 'τ = t/ω²', 'τ = e^(ωt)', 'τ = t − T'] }
    ]
  },
  /* ===================================================================== */
  {
    id: 6, vorlesung: 'Vorlesung 6', title: 'Grenzzykel',
    world: 'Zyklensumpf', icon: '🌀', boss: 'Die Rayleigh-Hydra', bossIcon: '🐍',
    summary: 'Stabilität des gedämpften EMS, Rayleigh DGL, Grenzzykel als periodische Lösung mit ausgeglichener Energiebilanz, Fourier-Approximation von Grenzzykeln, stabile und instabile Grenzzykel.',
    topics: [
      { id: 'stab_ems', name: 'Stabilität und Energie', summary: 'D > 0 stabil (gibt Energie ab), D < 0 instabil (nimmt Energie auf). Konservativ, passiv, aktiv.' },
      { id: 'rayleigh', name: 'Rayleigh DGL', summary: 'ẍ − 2D(1 − a²ẋ²)ẋ + x = 0: für |ẋ| < 1/a Energieeintrag, sonst Energieabgabe.' },
      { id: 'grenzzykel', name: 'Grenzzykel', summary: 'Periodische Lösung, bei der Energieaufnahme und Abgabe über eine Periode ausgeglichen sind. Nur bei nichtlinearen Systemen. Selbsterregt.' },
      { id: 'gz_stab', name: 'Stabilität von Grenzzykeln', summary: 'Mehrere Grenzzykel möglich, stabile und instabile wechseln sich ab.' }
    ],
    formulas: [
      { topic: 'stab_ems', name: 'EMS Eigenwerte', f: 'ẍ + 2Dẋ + x = 0  →  λ = −D ± √(D² − 1)' },
      { topic: 'rayleigh', name: 'Rayleigh DGL', f: 'ẍ − 2D(1 − a²ẋ²)ẋ + x = 0' },
      { topic: 'grenzzykel', name: 'Amplitude Grenzzykel', f: 'x = A cos τ,   ω = 1,   A = 2/(√3·a)' },
      { topic: 'gz_stab', name: 'Mehrere Grenzzykel', f: 'ẍ − ε(1 − ax² + bx⁴ − cx⁶)ẋ + x = 0' },
      { topic: 'gz_stab', name: 'Amplitudenbedingung', f: '0 = A₁(1 − aA₁²/4 + bA₁⁴/8 − 5cA₁⁶/64)' }
    ],
    cards: [
      { topic: 'grenzzykel', front: 'Was ist ein Grenzzykel?', back: 'Eine <b>isolierte periodische Lösung</b> (geschlossene Kurve im Phasenportrait), bei der sich über eine Periode Energieaufnahme und Energieabgabe ausgleichen. Gibt es nur bei nichtlinearen Systemen.' },
      { topic: 'grenzzykel', front: 'Was ist ein selbsterregter Schwinger?', back: 'Ein autonomes System, bei dem die Richtung des Energieflusses von den Zustandsgrößen selbst abhängt (z.B. von ẋ). Es entnimmt Energie aus einem Reservoir.' },
      { topic: 'rayleigh', front: 'Wo nimmt der Rayleigh Schwinger Energie auf, wo gibt er sie ab?', back: '|ẋ| < 1/a: 1 − a²ẋ² > 0, negative Dämpfung, <b>Energieeintrag</b>.<br>|ẋ| > 1/a: <b>Energieabgabe</b>.<br>Ergebnis: Grenzzykel mit A = 2/(√3·a).' },
      { topic: 'gz_stab', front: 'Wie liegen stabile und instabile Grenzzykel zueinander?', back: 'Sie <b>wechseln sich ab</b>. Beispiel a = 12, b = 8, c = 1: A = 0 instabil, 0,62 stabil, 2,00 instabil, 2,90 stabil.' },
      { topic: 'stab_ems', front: 'Welche drei Energieklassen von Schwingern gibt es?', back: '<b>Konservativ</b>: keine Kopplung zur Umgebung.<br><b>Passiv</b>: gedämpft, dissipativ.<br><b>Aktiv</b>: selbsterregt, System steuert Energiefluss zwischen Reservoirs.' }
    ],
    statements: [
      { topic: 'grenzzykel', text: 'Grenzzykel können bei linearen und nichtlinearen DGL auftreten.', correct: false, why: 'Nur bei nichtlinearen.' },
      { topic: 'grenzzykel', text: 'Grenzzykel können bei freien passiven dissipativen Systemen auftreten.', correct: false, why: 'Dort geht nur Energie verloren, es braucht Energiezufuhr.' },
      { topic: 'gz_stab', text: 'Ein System kann mehrere Grenzzykel besitzen.', correct: true },
      { topic: 'grenzzykel', text: 'Grenzzykel sind im Phasenportrait geschlossene Kurven.', correct: true },
      { topic: 'rayleigh', text: 'Beim Rayleigh Schwinger endet jede Lösung (außer der Ruhelage) im Grenzzykel.', correct: true },
      { topic: 'stab_ems', text: 'Ein linearer EMS mit D < 0 nimmt Energie aus der Umgebung auf und ist instabil.', correct: true }
    ],
    mcq: [
      { topic: 'rayleigh', q: 'Welche Amplitude hat der Grenzzykel der Rayleigh DGL in erster Näherung?', options: ['A = 2/(√3·a)', 'A = 2', 'A = √3·a/2', 'A = 1/a'] }
    ]
  },
  /* ===================================================================== */
  {
    id: 7, vorlesung: 'Vorlesung 7', title: 'Reibinduzierte Schwingungen',
    world: 'Reibschlucht', icon: '🔥', boss: 'Der Stick-Slip-Drache', bossIcon: '🐉',
    summary: 'Reibschwinger auf laufendem Band mit Coulomb Reibung (Haften/Gleiten, Stick-Slip Grenzzykel), fallende Reibkennlinie mit Jacobi-Analyse, Modenkopplung im Hamabe Modell.',
    topics: [
      { id: 'reibschwinger', name: 'Reibschwinger Coulomb', summary: 'Gleiten: mẍ + cx + R_G·sign(ẋ − v) = 0. Haften: ẋ = v, solange |c·x| < H.' },
      { id: 'stickslip', name: 'Stick-Slip Grenzzykel', summary: 'Ellipsen um ±R_G/c, Haftgerade bei x₂ = v. Periodische Bewegung Haften/Gleiten.' },
      { id: 'fallend', name: 'Fallende Reibkennlinie', summary: 'Instabil, wenn ∂R/∂x₂ < −b: negative Dämpfung durch fallende Kennlinie.' },
      { id: 'hamabe', name: 'Modenkopplung (Hamabe)', summary: 'Reibung koppelt zwei Moden. Ab μ > 0,4525 komplexe Eigenwerte mit positivem Realteil.' }
    ],
    formulas: [
      { topic: 'reibschwinger', name: 'Gleiten', f: 'm·ẍ + c·x + R_G·sign(ẋ − v) = 0' },
      { topic: 'stickslip', name: 'Phasenkurven (ẋ < v)', f: '(x₂/ω)² + (x₁ − R_G/c)² = C₁' },
      { topic: 'stickslip', name: 'Phasenkurven (ẋ > v)', f: '(x₂/ω)² + (x₁ + R_G/c)² = C₂' },
      { topic: 'fallend', name: 'Jacobi fallende Kennlinie', f: 'J = [[0, 1], [−c/m, A]],   A = −b/m − (1/m)·∂R/∂x₂' },
      { topic: 'fallend', name: 'Eigenwerte', f: 'λ = A/2 ± √(A²/4 − c/m)' },
      { topic: 'hamabe', name: 'Hamabe Beispiel', f: 'λ² = −41/2 ± √(45,25 − 100μ)  (in 1/s²)' }
    ],
    cards: [
      { topic: 'reibschwinger', front: 'Wann haftet der Reibschwinger auf dem Band?', back: 'Wenn die Masse Bandgeschwindigkeit hat (ẋ = v) und die Federkraft die Haftkraft nicht überschreitet: <b>|c·x| < H</b>.' },
      { topic: 'stickslip', front: 'Wie sehen die Phasenkurven des Coulomb Reibschwingers aus?', back: 'Ellipsen um <b>(R_G/c, 0)</b> für ẋ < v und um (−R_G/c, 0) für ẋ > v. An der Linie x₂ = v wechselt die DGL. Stick-Slip: Grenzzykel aus Haftstück und Ellipsenbogen.' },
      { topic: 'fallend', front: 'Warum kann eine fallende Reibkennlinie instabil machen?', back: 'Die Steigung der Reibkraft wirkt wie eine Dämpfung. Ist <b>∂R/∂x₂ < −b</b>, wird A > 0 und die Eigenwerte haben positiven Realteil: die Schwingung klingt auf, bis ein Grenzzykel erreicht ist.' },
      { topic: 'hamabe', front: 'Was ist Modenkopplung?', back: 'Reibung koppelt zwei Freiheitsgrade unsymmetrisch. Wenn zwei Eigenfrequenzen zusammenlaufen, entstehen komplexe Eigenwerte mit positivem Realteil: <b>Instabilität ohne fallende Kennlinie</b> (Hamabe: μ > 0,4525).' }
    ],
    statements: [
      { topic: 'stickslip', text: 'Das Knarren einer Tür lässt sich mit Stick-Slip erklären.', correct: true },
      { topic: 'fallend', text: 'Eine fallende Reibkennlinie kann wie negative Dämpfung wirken.', correct: true },
      { topic: 'hamabe', text: 'Im Hamabe Modell wird das System für μ < 0,4525 instabil.', correct: false, why: 'Instabil oberhalb von μ = 0,4525.' },
      { topic: 'reibschwinger', text: 'Beim Haften gilt ẋ = v.', correct: true }
    ],
    mcq: [
      { topic: 'stickslip', q: 'Um welchen Mittelpunkt liegen die Gleit-Ellipsen für ẋ < v?', options: ['(R_G/c, 0)', '(−R_G/c, 0)', '(0, v)', '(H/c, v)'] }
    ]
  },
  /* ===================================================================== */
  {
    id: 8, vorlesung: 'Vorlesung 8', title: 'Lineare Schwingungen mit periodischen Koeffizienten',
    world: 'Mathieu-Zitadelle', icon: '🏰', boss: 'Der Parameter-Phantom', bossIcon: '👻',
    summary: 'Hillsche und Mathieusche DGL, Stabilitätskarte, zwangserregtes Pendel, periodischer Reibwert, Stabilität des van der Pol Grenzzykels, Eliminierung des Dämpfungsterms.',
    topics: [
      { id: 'hill_mathieu', name: 'Hill und Mathieu', summary: 'ÿ + (λ + Φ(t))y = 0. Hill: Φ periodisch. Mathieu: Φ = Φ₀cos Ωt. e^(λt) Ansatz funktioniert nicht.' },
      { id: 'stabkarte', name: 'Stabilitätskarte', summary: 'Stabile Bereiche trotz λ − γ < 0 und sogar λ < 0, instabile Zungen trotz λ − γ > 0.' },
      { id: 'beispiele8', name: 'Beispiele', summary: 'Zwangserregtes Pendel, periodischer Reibwert μ = μ_av(1 + ε cos ωt), van der Pol Grenzzykel.' },
      { id: 'elimination', name: 'Eliminierung des Dämpfungsterms', summary: 'x = y·exp(−½∫p₁dτ) führt auf ÿ + (p₂ − ½ṗ₁ − ¼p₁²)y = 0.' }
    ],
    formulas: [
      { topic: 'hill_mathieu', name: 'Hillsche DGL', f: 'ÿ + (λ + Φ(t))·y = 0,   Φ(t + T) = Φ(t)' },
      { topic: 'hill_mathieu', name: 'Mathieusche DGL', f: 'ẍ + (λ + γ·cos t)·x = 0' },
      { topic: 'stabkarte', name: 'Näherung Stabilitätsgrenzen', f: 'λ = −½γ²,   ¼ ± γ/2,   1 − γ²/12,   1 + 5γ²/12' },
      { topic: 'beispiele8', name: 'Zwangserregtes Pendel', f: 'φ̈ + (1/l)(g − a₀Ω²sin α·cos Ωt)φ = −(a₀Ω²/l)cos α·cos Ωt' },
      { topic: 'beispiele8', name: 'Van der Pol', f: 'ẍ − δ(1 − x²)ẋ + x = 0  →  x ≈ 2cos t' },
      { topic: 'beispiele8', name: 'Störung des Grenzzykels', f: 'ü + δ(1 + 2cos 2t)u̇ + (1 − 4δ sin 2t)u = 0' },
      { topic: 'elimination', name: 'Transformation', f: 'x(t) = y(t)·exp(−½∫₀ᵗ p₁(τ)dτ)' },
      { topic: 'elimination', name: 'Ergebnis', f: 'ÿ + (p₂ − ½ṗ₁ − ¼p₁²)·y = 0' }
    ],
    cards: [
      { topic: 'hill_mathieu', front: 'Was unterscheidet Hillsche und Mathieusche DGL?', back: 'Beide: ÿ + (λ + Φ(t))y = 0. <b>Hill</b>: Φ beliebig periodisch. <b>Mathieu</b>: Φ harmonisch, Φ₀cos Ωt.' },
      { topic: 'hill_mathieu', front: 'Warum funktioniert der e^(λt) Ansatz bei periodischen Koeffizienten nicht?', back: 'λ würde zeitabhängig. Dann ist ÿ ≠ λ²y, weil Ableitungen von λ(t) dazukommen. Stabilitätsaussagen sind nicht ohne Weiteres möglich.' },
      { topic: 'stabkarte', front: 'Welche Überraschungen zeigt die Stabilitätskarte der Mathieu DGL?', back: '1) stabile Bereiche obwohl λ − γ < 0<br>2) instabile Bereiche obwohl λ − γ > 0<br>3) stabile Bereiche sogar für <b>λ < 0</b>' },
      { topic: 'beispiele8', front: 'Wie untersucht man die Stabilität des van der Pol Grenzzykels?', back: 'Störungsansatz x = x̃ + u um x̃ = 2cos t, linearisieren in u. Ergebnis ist eine DGL mit <b>periodischen Koeffizienten</b> (parametererregt). Ihre Stabilität = Stabilität des Grenzzykels.' },
      { topic: 'elimination', front: 'Wie eliminiert man den ẋ Term aus ẍ + p₁(t)ẋ + p₂(t)x = 0?', back: 'x = y·exp(−½∫p₁dτ) einsetzen. Ergebnis: <b>ÿ + (p₂ − ½ṗ₁ − ¼p₁²)y = 0</b>, also Hill Form.' }
    ],
    statements: [
      { topic: 'stabkarte', text: 'Bei der Mathieu DGL gibt es stabile Bereiche mit λ < 0.', correct: true },
      { topic: 'stabkarte', text: 'Wenn λ > γ, ist die Mathieu DGL immer stabil.', correct: false, why: 'Es gibt instabile Zungen trotz λ − γ > 0.' },
      { topic: 'hill_mathieu', text: 'Die Mathieu DGL ist linear.', correct: true },
      { topic: 'beispiele8', text: 'Die Stabilität eines Grenzzykels führt auf eine DGL mit periodischen Koeffizienten.', correct: true }
    ],
    mcq: [
      { topic: 'beispiele8', q: 'Welche Amplitude liefert die Fourier-Näherung für den van der Pol Grenzzykel?', options: ['A₁ = 2', 'A₁ = 1', 'A₁ = 2/√3', 'A₁ = δ'] }
    ]
  }
];
