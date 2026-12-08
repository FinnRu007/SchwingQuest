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
      { id: 'ems', name: 'Linearer Einmassenschwinger', summary: 'Masse $m$, Feder $c$, Dämpfer $b$, äußere Kraft $F(t)$: $m\\ddot x + b\\dot x + cx = F(t) + mg$.' },
      { id: 'normalform', name: 'Normalform und Kenngrößen', summary: 'Teilen durch $m$: $\\ddot x + 2D\\omega\\dot x + \\omega^2 x = \\frac{F(t)}{m} + g$ mit $\\omega^2 = \\frac{c}{m}$, $2D\\omega = \\frac{b}{m}$.' },
      { id: 'loesung', name: 'Lösung der DGL', summary: '$x = x_h + x_p$. Ansatz $Ce^{\\lambda t}$ führt auf $\\lambda^2 + 2D\\omega\\lambda + \\omega^2 = 0$. Statische Ruhelage $g/\\omega^2$, Duhamelintegral für $F(t)$.' },
      { id: 'linearitaet', name: 'Definition Linearität', summary: 'Linear heißt homogen und additiv: $Q(\\alpha_1 q_1 + \\alpha_2 q_2) = \\alpha_1 Q(q_1) + \\alpha_2 Q(q_2)$.' },
      { id: 'superposition', name: 'Superposition', summary: 'Nur bei linearen Systemen: Lösung zerlegen, Anteile einzeln berechnen und addieren.' },
      { id: 'zustandsraum', name: 'Lineare Systeme im Zustandsraum', summary: '$\\dot{\\mathbf x} = \\mathbf C(t)\\,\\mathbf x + \\mathbf p(t)$ mit $\\mathbf C \\neq \\mathbf C(\\mathbf x)$.' },
      { id: 'ursachen', name: 'Ursachen von Nichtlinearitäten', summary: 'Geometrie/Kinematik, physikalische Prinzipe, Kennlinien. Geometrie und Kennlinien sind am häufigsten.' },
      { id: 'kennlinien', name: 'Nichtlineare Kennlinien', summary: 'Progressive/degressive Feder, Lagerspiel, Öldämpfer, Coulombsche Reibung.' }
    ],
    /* Denkanstöße für den Hilfe-Knopf: verraten nicht die Lösung, sondern lenken den Blick */
    nudges: {
      ems: 'Welche Kraft hängt von der Auslenkung $x$ ab, welche von der Geschwindigkeit $\dot x$ und welche von der Beschleunigung $\ddot x$?',
      normalform: 'Was passiert mit jedem Term, wenn du die ganze Gleichung durch $m$ teilst? Welche Größe steht dann vor $x$, welche vor $\dot x$?',
      loesung: 'Denk an den Ansatz $x = Ce^{\lambda t}$. Was sagt der Realteil von $\lambda$ über das Abklingen, was der Imaginärteil über die Schwingung?',
      linearitaet: 'Setz probeweise $2q$ oder $q_1 + q_2$ ein. Kommt dasselbe heraus wie $2\,Q(q)$ bzw. $Q(q_1) + Q(q_2)$?',
      superposition: 'Darf man hier Ursachen einzeln betrachten und die Wirkungen einfach addieren? Das geht nur, wenn das System linear ist.',
      zustandsraum: 'Schau, ob irgendwo ein Produkt mit dem Zustand selbst steht ($x^2$, $x\dot x$, $\sin x$). Zeitabhängige Faktoren sind kein Problem.',
      ursachen: 'Kommt die Nichtlinearität aus der Anordnung der Bauteile (Geometrie) oder aus dem Verhalten eines Bauteils (Kennlinie)?',
      kennlinien: 'Stell dir die Kennlinie als Kurve $F(x)$ bzw. $F(v)$ vor: Ist sie gerade, gekrümmt, hat sie einen Knick oder einen Sprung?'
    },
    /* Lernkarten: werden im Level als Wissensrolle gefunden, bevor das Thema abgefragt wird */
    lessons: {
      ems: '<p>Das Grundmodell der Vorlesung: eine <b>Masse</b> $m$ hängt an einer <b>Feder</b> (Steifigkeit $c$ in N/m) und einem <b>Dämpfer</b> (Konstante $b$ in Ns/m). Von außen kann eine Kraft $F(t)$ wirken.</p>' +
        '<ul><li>Federkraft $F_F = c\\,x$, wächst mit der Auslenkung</li><li>Dämpferkraft $F_D = b\\,\\dot x$, wächst mit der Geschwindigkeit</li><li>$\\dot x$ ist die Geschwindigkeit, $\\ddot x$ die Beschleunigung</li></ul>' +
        '<p>Kräftegleichgewicht (Newton) für den hängenden Schwinger:</p>$$m\\ddot x + b\\dot x + c\\,x = F(t) + m\\,g$$',
      normalform: '<p>Teilt man die Bewegungsgleichung durch $m$, erhält man die <b>Normalform</b>:</p>$$\\ddot x + 2D\\omega\\,\\dot x + \\omega^2 x = \\frac{F(t)}{m} + g$$' +
        '<ul><li>Eigenkreisfrequenz $\\omega = \\sqrt{\\dfrac{c}{m}}$ in rad/s</li><li>Lehrsches Dämpfungsmaß $D = \\dfrac{b}{2\\sqrt{c\\,m}}$ (ohne Einheit)</li><li>Frequenz $f = \\dfrac{\\omega}{2\\pi}$, Periodendauer $T = \\dfrac{1}{f} = \\dfrac{2\\pi}{\\omega}$</li></ul>' +
        '<p>Verhalten: $D=0$ ungedämpft, $0<D<1$ klingt schwingend ab, $D=1$ aperiodischer Grenzfall (schnellste Rückkehr ohne Überschwingen), $D>1$ Kriechfall, $D<0$ schaukelt sich auf.</p>' +
        '<p class="muted">Beispiel: $m = 2$ kg, $c = 200$ N/m → $\\omega = \\sqrt{100} = 10$ rad/s, $T = 2\\pi/10 \\approx 0{,}63$ s.</p>',
      loesung: '<p>Die Lösung einer linearen DGL besteht aus zwei Teilen: $x(t) = x_h(t) + x_p(t)$.</p>' +
        '<p><b>Homogener Teil:</b> Ansatz $x_h = C e^{\\lambda t}$ einsetzen, $Ce^{\\lambda t}$ ausklammern. Es bleibt das charakteristische Polynom</p>$$\\lambda^2 + 2D\\omega\\lambda + \\omega^2 = 0 \\;\\Rightarrow\\; \\lambda_{1,2} = -D\\omega \\pm i\\,\\omega\\sqrt{1-D^2}$$' +
        '<ul><li>Realteil $-D\\omega$: wie schnell die Schwingung abklingt</li><li>Imaginärteil $\\omega_d = \\omega\\sqrt{1-D^2}$: gedämpfte Kreisfrequenz</li><li>Betrag $|\\lambda| = \\sqrt{\\mathrm{Re}^2 + \\mathrm{Im}^2} = \\omega$, daher $D = -\\dfrac{\\mathrm{Re}\\,\\lambda}{|\\lambda|}$</li></ul>' +
        '<p><b>Partikulärer Teil:</b> für die Gewichtskraft die statische Ruhelage $x_{stat} = \\dfrac{g}{\\omega^2} = \\dfrac{m g}{c}$, für beliebige $F(t)$ das Duhamelintegral.</p>',
      linearitaet: '<p>Ein Operator $Q$ (eine Rechenvorschrift Eingang → Ausgang) ist <b>linear</b>, wenn er</p><ul><li><b>homogen</b> ist: $Q(\\alpha q) = \\alpha\\,Q(q)$</li><li><b>additiv</b> ist: $Q(q_1 + q_2) = Q(q_1) + Q(q_2)$</li></ul>' +
        '$$Q(\\alpha_1 q_1 + \\alpha_2 q_2) = \\alpha_1 Q(q_1) + \\alpha_2 Q(q_2)$$' +
        '<p>Test: Kann man Faktoren herausziehen und Summen aufteilen? Ableiten, Integrieren, Multiplizieren mit Konstanten: linear. $a q^2$: $a(q_1+q_2)^2$ enthält den Mischterm $2a\\,q_1 q_2$, also nichtlinear. Vorsicht: $q + 5$ ist nur affin, nicht linear.</p>',
      superposition: '<p><b>Superposition</b> heißt: Bei einem linearen System darf man die Antworten auf einzelne Ursachen getrennt berechnen und einfach <b>addieren</b>.</p>' +
        '<p>Beim Einmassenschwinger wurde das ausgenutzt:</p><ul><li>Zerlegung $x = x_h + x_p$</li><li>Ausklammern von $Ce^{\\lambda t}$</li><li>Partikuläre Lösung für $F(t)$ und $g$ getrennt, dann addiert</li><li>Duhamelintegral (Kräfte zerlegbar)</li><li>Integrationskonstanten für jede Anfangsbedingung getrennt bestimmen und addieren</li></ul>' +
        '<p>Bei nichtlinearen Systemen ist das <b>verboten</b>, auch bei kleinen Amplituden.</p>',
      zustandsraum: '<p>Jede DGL höherer Ordnung lässt sich als System erster Ordnung schreiben. Beim EMS mit $x_1 = x$, $x_2 = \\dot x$:</p>' +
        '$$\\begin{pmatrix}\\dot x_1\\\\ \\dot x_2\\end{pmatrix} = \\begin{pmatrix}0 & 1\\\\ -\\frac{c}{m} & -\\frac{b}{m}\\end{pmatrix}\\begin{pmatrix}x_1\\\\ x_2\\end{pmatrix} + \\begin{pmatrix}0\\\\ \\frac{F(t)}{m} + g\\end{pmatrix}$$' +
        '<p>Allgemein ist ein System <b>linear</b>, wenn es die Form $\\dot{\\mathbf x} = \\mathbf C(t)\\,\\mathbf x + \\mathbf p(t)$ hat und die Matrix <b>nicht vom Zustand</b> abhängt: $\\mathbf C \\neq \\mathbf C(\\mathbf x)$.</p>' +
        '<p class="muted">Zeitabhängige Koeffizienten wie $t^2\\ddot x$ oder $\\cos(t)\\,x$ sind erlaubt. $x^3$, $\\sin x$, $x\\dot x$ oder $|\\dot x|\\dot x$ machen das System nichtlinear.</p>',
      ursachen: '<p>Beim Aufstellen von Bewegungsgleichungen können an drei Stellen Nichtlinearitäten entstehen:</p><ol><li><b>Geometrische / kinematische Beziehungen</b>, z.B. Federlänge $\\sqrt{(x-l)^2 + y^2}$ oder $\\sin\\varphi$ beim Pendel</li><li><b>Physikalische / mathematische Prinzipe</b></li><li><b>Kennlinien / Kennfelder</b> von Federn, Dämpfern, Reibung, Spiel</li></ol>' +
        '<p><b>(1) und (3) sind die häufigsten Quellen.</b> Auch zwei Federn mit linearer Kennlinie können über die Geometrie (Wurzelterm der Federlänge) ein nichtlineares System ergeben.</p>',
      kennlinien: '<ul><li><b>Feder:</b> $F(x) = k\\,x\\,(1 \\pm a x^2)$. Mit $+$ <b>progressiv</b> (wird steifer), mit $-$ <b>degressiv</b> (wird weicher).</li>' +
        '<li><b>Lagerspiel:</b> $F = 0$ für $|x| \\le a$, sonst $F = c(x \\mp a)$. Knick bei $\\pm a$: stetig, aber nicht stetig differenzierbar.</li>' +
        '<li><b>Öldämpfer mit Bohrungen:</b> Bernoulli und Kontinuität ergeben $F = \\tfrac12\\,\\rho\\,\\dfrac{A_K^3}{A_B^2}\\,\\dot x^2$, also quadratisch (progressiv).</li>' +
        '<li><b>Coulombsche Reibung:</b> springt bei $v = 0$ (unstetig, Haftkraft $F_H$ größer als Gleitkraft $F_G$). Geglättet: stetig, aber mit Knick. Mit arctan Funktionen: stetig und stetig differenzierbar.</li></ul>'
    },
    formulas: [
      { topic: 'ems', name: 'Bewegungsgleichung EMS', tex: 'm\\ddot x + b\\dot x + c\\,x = F(t) + m\\,g', note: 'Federkraft $c\\,x$, Dämpferkraft $b\\dot x$' },
      { topic: 'normalform', name: 'Normalform', tex: '\\ddot x + 2D\\omega\\,\\dot x + \\omega^2 x = \\frac{F(t)}{m} + g' },
      { topic: 'normalform', name: 'Eigenkreisfrequenz', tex: '\\omega = \\sqrt{\\frac{c}{m}}', note: 'Einheit rad/s' },
      { topic: 'normalform', name: 'Eigenfrequenz, Periodendauer', tex: 'f = \\frac{\\omega}{2\\pi}, \\quad T = \\frac{1}{f} = \\frac{2\\pi}{\\omega}' },
      { topic: 'normalform', name: 'Lehrsches Dämpfungsmaß', tex: 'D = \\frac{b}{2\\sqrt{c\\,m}}', note: 'aus $2D\\omega = b/m$' },
      { topic: 'loesung', name: 'Charakteristisches Polynom', tex: '\\lambda^2 + 2D\\omega\\lambda + \\omega^2 = 0' },
      { topic: 'loesung', name: 'Eigenwerte', tex: '\\lambda_{1,2} = -D\\omega \\pm i\\,\\omega\\sqrt{1-D^2}', note: 'für $D < 1$' },
      { topic: 'loesung', name: 'Gedämpfte Eigenkreisfrequenz', tex: '\\omega_d = \\omega\\sqrt{1-D^2}' },
      { topic: 'loesung', name: 'Homogene Lösung (D < 1)', tex: 'x_h(t) = e^{-D\\omega t}\\left(C_1\\cos\\omega_d t + C_2\\sin\\omega_d t\\right)' },
      { topic: 'loesung', name: 'Statische Ruhelage', tex: 'x_{stat} = \\frac{g}{\\omega^2} = \\frac{m\\,g}{c}' },
      { topic: 'loesung', name: 'Duhamelintegral', tex: 'x_{p,F}(t) = \\frac{1}{m\\omega_d}\\int_0^t e^{-D\\omega(t-\\tau)}\\sin\\big(\\omega_d(t-\\tau)\\big)F(\\tau)\\,d\\tau', note: 'aus Variation der Konstanten' },
      { topic: 'linearitaet', name: 'Linearität (homogen + additiv)', tex: 'Q(\\alpha_1 q_1 + \\alpha_2 q_2) = \\alpha_1 Q(q_1) + \\alpha_2 Q(q_2)' },
      { topic: 'zustandsraum', name: 'Allgemeines lineares System', tex: '\\dot{\\mathbf x} = \\mathbf C(t)\\,\\mathbf x + \\mathbf p(t), \\quad \\mathbf C \\neq \\mathbf C(\\mathbf x)' },
      { topic: 'zustandsraum', name: 'EMS als System 1. Ordnung', tex: '\\dot x_1 = x_2, \\quad \\dot x_2 = -\\frac{c}{m}x_1 - \\frac{b}{m}x_2 + \\frac{F(t)}{m} + g' },
      { topic: 'kennlinien', name: 'Progressive / degressive Feder', tex: 'F(x) = k\\,x\\,(1 \\pm a\\,x^2)', note: '$+$ progressiv, $-$ degressiv' },
      { topic: 'kennlinien', name: 'Lagerspiel', tex: 'F = \\begin{cases} c(x-a) & x > a\\\\ 0 & |x| \\le a\\\\ c(x+a) & x < -a\\end{cases}' },
      { topic: 'kennlinien', name: 'Öldämpfer mit Bohrungen', tex: 'F = \\frac12\\,\\rho\\,\\frac{A_K^3}{A_B^2}\\,\\dot x^2', note: 'Bernoulli + Kontinuität $A_K\\dot x = A_B v_B$' },
      { topic: 'kennlinien', name: 'Geglättete Reibkennlinie', tex: 'F = a\\sin\\!\\big(b\\arctan(c(1-d)v + d\\arctan(a v))\\big)', note: 'stetig und stetig differenzierbar' }
    ],
    cards: [
      { topic: 'ems', front: 'Wie lautet die Bewegungsgleichung des linearen Einmassenschwingers?', back: '$$m\\ddot x + b\\dot x + c\\,x = F(t) + m\\,g$$Masse $m$, Feder $c$, Dämpfer $b$, äußere Kraft $F(t)$.' },
      { topic: 'normalform', front: 'Wie kommt man zur Normalform und was liest man daraus ab?', back: 'Durch $m$ teilen: $$\\ddot x + 2D\\omega\\dot x + \\omega^2 x = \\frac{F(t)}{m} + g$$ $\\omega^2 = c/m$ (Eigenkreisfrequenz), $2D\\omega = b/m$ ($D$: Lehrsches Dämpfungsmaß).' },
      { topic: 'normalform', front: 'Was bedeuten $D = 0$, $0 < D < 1$, $D = 1$ und $D > 1$?', back: '$D = 0$: ungedämpft, schwingt ewig.<br>$0 < D < 1$: gedämpfte Schwingung, klingt ab.<br>$D = 1$: aperiodischer Grenzfall, schnellste Rückkehr ohne Überschwingen.<br>$D > 1$: Kriechfall.' },
      { topic: 'loesung', front: 'Wie entsteht das charakteristische Polynom?', back: 'Ansatz $x_h = Ce^{\\lambda t}$ in die homogene DGL einsetzen und $Ce^{\\lambda t}$ ausklammern (geht wegen Linearität): $$\\lambda^2 + 2D\\omega\\lambda + \\omega^2 = 0$$' },
      { topic: 'loesung', front: 'Was ist die statische Ruhelage beim hängenden Einmassenschwinger?', back: 'Partikuläre Lösung für $g$ (Ansatz nach Art der rechten Seite): $$x_{stat} = \\frac{g}{\\omega^2} = \\frac{m g}{c}$$' },
      { topic: 'loesung', front: 'Wie bestimmt man $D$ aus den Eigenwerten $\\lambda_{1,2} = \\mathrm{Re} \\pm i\\,\\mathrm{Im}$?', back: '$|\\lambda| = \\sqrt{\\mathrm{Re}^2 + \\mathrm{Im}^2} = \\omega$ und $\\mathrm{Re} = -D\\omega$, also $$D = -\\frac{\\mathrm{Re}}{|\\lambda|}$$' },
      { topic: 'linearitaet', front: 'Wann ist ein Operator $Q$ linear?', back: 'Wenn er homogen $Q(\\alpha q) = \\alpha Q(q)$ und additiv $Q(q_1 + q_2) = Q(q_1) + Q(q_2)$ ist: $$Q(\\alpha_1 q_1 + \\alpha_2 q_2) = \\alpha_1 Q(q_1) + \\alpha_2 Q(q_2)$$' },
      { topic: 'linearitaet', front: 'Warum ist $Q(q) = a q^2$ nichtlinear?', back: '$a(\\alpha_1 q_1 + \\alpha_2 q_2)^2 = \\alpha_1^2 a q_1^2 + \\alpha_2^2 a q_2^2 + 2\\alpha_1\\alpha_2 a q_1 q_2$. Der Mischterm und die quadrierten Faktoren verletzen die Linearität.' },
      { topic: 'zustandsraum', front: 'Wie sieht ein allgemeines lineares System im Zustandsraum aus?', back: '$$\\dot{\\mathbf x} = \\mathbf C(t)\\,\\mathbf x + \\mathbf p(t), \\quad \\mathbf C \\neq \\mathbf C(\\mathbf x)$$ Die Matrix darf von der Zeit abhängen, aber nicht vom Zustand.' },
      { topic: 'ursachen', front: 'Wie können zwei lineare Federn ein nichtlineares System ergeben?', back: 'Über die <b>Geometrie</b>: Die Federlänge hängt über $\\sqrt{(x-l)^2 + y^2}$ von den Koordinaten ab.' },
      { topic: 'kennlinien', front: 'Was ist eine progressive und was eine degressive Federkennlinie?', back: '$F(x) = k\\,x\\,(1 \\pm a x^2)$. Progressiv ($+$): wird steifer. Degressiv ($-$): wird weicher.' },
      { topic: 'kennlinien', front: 'Welche Eigenschaft hat die Kennlinie mit Lagerspiel?', back: 'Im Spiel $|x| \\le a$ keine Kraft, außerhalb $c(x \\mp a)$. Stetig, aber <b>nicht stetig differenzierbar</b> (Knicke bei $\\pm a$).' },
      { topic: 'kennlinien', front: 'Wie hängt die Kraft eines Öldämpfers mit Bohrungen von der Geschwindigkeit ab?', back: '$$F = \\frac12\\rho\\frac{A_K^3}{A_B^2}\\dot x^2$$ Quadratisch, also progressiv. In Simulationen oft um den Betriebspunkt linearisiert.' }
    ],
    /* Mehrfachauswahl: Aufzählungen aus der Vorlesung */
    multi: [
      { topic: 'ursachen', q: 'Welche Schritte beim Aufstellen von Bewegungsgleichungen können Nichtlinearitäten erzeugen?', right: ['Geometrische / kinematische Beziehungen', 'Anwendung physikalischer / mathematischer Prinzipe', 'Kennlinien / Kennfelder'], wrong: ['Wahl der Anfangsbedingungen', 'Umrechnen der Einheiten', 'Numerische Integration mit kleinem Zeitschritt'] },
      { topic: 'ursachen', q: 'Welche Quellen von Nichtlinearitäten sind laut Vorlesung die <b>häufigsten</b>?', right: ['Geometrische / kinematische Beziehungen', 'Kennlinien / Kennfelder'], wrong: ['Physikalische / mathematische Prinzipe', 'Große Massen', 'Äußere Kräfte $F(t)$'] },
      { topic: 'superposition', q: 'Wo wird bei der Lösung des linearen EMS die Linearität ausgenutzt?', right: ['Zerlegung $x = x_h + x_p$', 'Ausklammern von $Ce^{\\lambda t}$', 'Partikuläre Lösung aufteilen und addieren', 'Integrationskonstanten je Anfangsbedingung getrennt bestimmen'], wrong: ['Beim Ablesen der Masse', 'Beim Einsetzen von $g = 9{,}81$ m/s²', 'Beim Zeichnen der Feder'] },
      { topic: 'ems', q: 'Was gehört zum linearen Einmassenschwinger?', right: ['Masse $m$', 'Feder mit Steifigkeit $c$', 'Dämpfer mit Konstante $b$'], wrong: ['Coulombsche Reibung mit Haftkraft', 'Lagerspiel', 'Progressive Feder'] },
      { topic: 'linearitaet', q: 'Welche Eigenschaften muss ein linearer Operator haben?', right: ['Homogenität $Q(\\alpha q) = \\alpha Q(q)$', 'Additivität $Q(q_1+q_2) = Q(q_1)+Q(q_2)$'], wrong: ['Stetige Differenzierbarkeit', 'Periodizität', 'Monotonie'] },
      { topic: 'kennlinien', q: 'Welche Kennlinien sind nichtlinear?', right: ['Progressive Feder $F = kx(1 + ax^2)$', 'Feder mit Lagerspiel', 'Öldämpfer mit Bohrungen', 'Coulombsche Reibung'], wrong: ['Viskoser Dämpfer $F = b\\dot x$', 'Feder $F = c\\,x$'] },
      { topic: 'kennlinien', q: 'Welche Kennlinien sind <b>nicht stetig differenzierbar</b>?', right: ['Feder mit Lagerspiel', '"Stetig gemachte" Coulomblinie', 'Coulombsche Reibung mit Sprung bei $v = 0$'], wrong: ['arctan Approximation der Reibung', 'Lineare Feder', 'Progressive Feder $kx(1 + ax^2)$'] },
      { topic: 'normalform', q: 'Was kann man aus der Normalform $\\ddot x + 2D\\omega\\dot x + \\omega^2 x = \\dots$ direkt ablesen?', right: ['Eigenkreisfrequenz $\\omega$', 'Dämpfungsmaß $D$'], wrong: ['Amplitude der Schwingung', 'Anfangsauslenkung $x_0$', 'Phasenwinkel'] },
      { topic: 'zustandsraum', q: 'Welche Terme machen eine Bewegungsgleichung <b>nichtlinear</b>?', right: ['$x^3$', '$\\sin x$', '$x\\,\\dot x$', '$\\dot x\\,|\\dot x|$'], wrong: ['$t^2\\,\\ddot x$', '$\\cos(t)\\,x$', '$F(t)$ auf der rechten Seite'] }
    ],
    statements: [
      { topic: 'linearitaet', text: 'Ein Operator ist linear, wenn er homogen und additiv ist.', correct: true },
      { topic: 'linearitaet', text: '$Q(q) = q + 5$ ist ein linearer Operator.', correct: false, why: 'Affin, nicht linear: $Q(2q) = 2q + 5 \\neq 2Q(q) = 2q + 10$.' },
      { topic: 'linearitaet', text: 'Der Operator "zeitlich ableiten" $\\frac{d}{dt}$ ist linear.', correct: true },
      { topic: 'superposition', text: 'Das Superpositionsprinzip gilt auch für nichtlineare Systeme, solange die Amplituden klein sind.', correct: false, why: 'Superposition gilt exakt nur für lineare Systeme. Für kleine Amplituden kann man höchstens linearisieren.' },
      { topic: 'superposition', text: 'Bei linearen Systemen können die Integrationskonstanten für verschiedene Anfangsbedingungen getrennt berechnet und addiert werden.', correct: true },
      { topic: 'superposition', text: 'Die Zerlegung $x(t) = x_h(t) + x_p(t)$ ist nur wegen der Linearität der DGL möglich.', correct: true },
      { topic: 'zustandsraum', text: 'Ein System $\\dot{\\mathbf x} = \\mathbf C(t)\\mathbf x + \\mathbf p(t)$ ist linear, auch wenn $\\mathbf C$ von der Zeit abhängt.', correct: true },
      { topic: 'zustandsraum', text: 'Ein System $\\dot{\\mathbf x} = \\mathbf C(\\mathbf x)\\,\\mathbf x$ ist linear, weil es die Form Matrix mal Zustand hat.', correct: false, why: 'Hängt $\\mathbf C$ vom Zustand ab, ist das System nichtlinear.' },
      { topic: 'ursachen', text: 'Geometrische Beziehungen und Kennlinien sind die überwiegenden Quellen von Nichtlinearitäten.', correct: true },
      { topic: 'ursachen', text: 'Zwei Federn mit linearer Kennlinie ergeben immer ein lineares System.', correct: false, why: 'Über die Geometrie (Wurzelterm der Federlänge) entsteht eine Nichtlinearität.' },
      { topic: 'kennlinien', text: 'Die Kennlinie mit Lagerspiel ist nicht stetig differenzierbar.', correct: true },
      { topic: 'kennlinien', text: 'Die Coulombsche Reibkennlinie ist bei $v = 0$ stetig.', correct: false, why: 'Sie springt bei $v = 0$, sie ist dort unstetig.' },
      { topic: 'kennlinien', text: 'Die Kraft eines Öldämpfers mit Bohrungen wächst quadratisch mit der Kolbengeschwindigkeit.', correct: true },
      { topic: 'kennlinien', text: 'Bei einer degressiven Feder nimmt die Steifigkeit mit der Auslenkung zu.', correct: false, why: 'Degressiv: Steifigkeit nimmt ab. Progressiv: nimmt zu.' },
      { topic: 'normalform', text: 'Die Periodendauer ist $T = \\frac{2\\pi}{\\omega}$.', correct: true },
      { topic: 'normalform', text: 'Beim aperiodischen Grenzfall gilt $D = 1$.', correct: true },
      { topic: 'loesung', text: 'Für $0 < D < 1$ sind die Eigenwerte konjugiert komplex mit negativem Realteil $-D\\omega$.', correct: true },
      { topic: 'loesung', text: 'Die gedämpfte Eigenkreisfrequenz $\\omega_d$ ist größer als $\\omega$.', correct: false, why: '$\\omega_d = \\omega\\sqrt{1-D^2} \\le \\omega$.' }
    ],
    mcq: [
      { topic: 'kennlinien', q: 'Welche Reibkennlinie ist stetig, aber nicht stetig differenzierbar?', options: ['Die "stetig gemachte" Coulomblinie', 'Die Coulomb Kennlinie mit Haftkraft', 'Die arctan Approximation', 'Eine rein viskose Kennlinie $F = b\\,v$'] },
      { topic: 'kennlinien', q: 'Wie geht man in der Simulationspraxis oft mit der nichtlinearen Dämpferkennlinie um?', options: ['Linearisierung um den Betriebspunkt', 'Man ignoriert den Dämpfer', 'Man ersetzt sie durch Coulombreibung', 'Man verdoppelt die Masse'] },
      { topic: 'loesung', q: 'Woraus wird die partikuläre Lösung für eine beliebige Kraft $F(t)$ bestimmt?', options: ['Duhamelintegral (Variation der Konstanten)', 'Charakteristisches Polynom', 'Energieerhaltung', 'Taylorreihe von $\\sin x$'] }
    ]
  },
  /* ===================================================================== */
  {
    id: 2, vorlesung: 'Vorlesung 2', title: 'Phasenportrait und konservativer Einmassenschwinger',
    world: 'Phasenwüste', icon: '🏜️', boss: 'Die Separatrix-Sphinx', bossIcon: '🦁',
    summary: 'Phasenportrait des linearen Schwingers (Ellipsen), Periodendauer, Duffing Schwinger, Energiefunktion, Konstruktion von Phasenportraits über die potentielle Energie (Ball Analogie), Gleichgewichtslagen, Sattel und Zentrum.',
    topics: [
      { id: 'phasenportrait', name: 'Phasenportrait', summary: 'Geschwindigkeit über Ort. Ungedämpfter linearer EMS: Ellipsen mit Halbmessern $C$ und $\\omega C$.' },
      { id: 'periodendauer', name: 'Periodendauer aus dem Phasenraum', summary: '$dt = dx_1/x_2$, Umlaufintegral. Linear: $T = 2\\pi/\\omega$.' },
      { id: 'duffing', name: 'Duffing Schwinger', summary: '$m\\ddot x + c\\,x\\,(1 + a x^2) = 0$, progressive Feder.' },
      { id: 'energie', name: 'Energiefunktion', summary: '$E = \\tfrac12 m x_2^2 + E_{pot}(x_1) = \\text{const}$ für $\\ddot x + f(x) = 0$.' },
      { id: 'konstruktion', name: 'Konstruktion des Phasenportraits', summary: '$x_2 = \\pm\\sqrt{2E - 2F(x_1)}$. Analogie: Ball im Schwerefeld.' },
      { id: 'gleichgewicht', name: 'Gleichgewichtslagen', summary: '$\\dot{\\mathbf x} = 0$. Minimum von $E_{pot}$: Zentrum. Maximum: Sattel. Separatrix trennt Bereiche.' },
      { id: 'symmetrie', name: 'Symmetrien und Lösung im Zeitbereich', summary: 'Immer symmetrisch zur $x_1$ Achse, zur $x_2$ Achse nur bei punktsymmetrischer Kennlinie.' }
    ],
    nudges: {
      phasenportrait: 'Im Phasenportrait steht die Geschwindigkeit über dem Ort. Wo ist die Geschwindigkeit am größten, wo ist sie null?',
      periodendauer: 'Wie lange braucht man für ein Wegstück $dx$, wenn man mit der Geschwindigkeit $x_2$ unterwegs ist?',
      duffing: 'Die Feder ist progressiv: Bei großen Auslenkungen wird sie steifer. Welcher Term sorgt dafür?',
      energie: 'Ohne Dämpfung geht keine Energie verloren. Bewegungsenergie plus Lageenergie bleiben gleich.',
      konstruktion: 'Stell dir einen Ball vor, der in der Kurve $E_{pot}(x)$ rollt. Wo ist er schnell, wo kehrt er um?',
      gleichgewicht: 'Gleichgewicht heißt: keine Bewegung und keine Kraft. Liegt der Ball dort in einer Mulde oder auf einer Kuppe?',
      symmetrie: 'Was passiert mit der Energie, wenn du $x_2$ durch $-x_2$ ersetzt? Und wenn du $x_1$ durch $-x_1$ ersetzt?'
    },
    lessons: {
      phasenportrait: '<p>Im <b>Phasenportrait</b> trägt man die Geschwindigkeit $\\dot x$ über dem Ort $x$ auf. Die Zeit ist nur noch Kurvenparameter: Jeder Zustand ist ein Punkt, die Bewegung eine Kurve.</p>' +
        '<p>Ungedämpfter linearer Schwinger: $x = C\\cos(\\omega t - \\gamma)$, $\\dot x = -\\omega C\\sin(\\omega t - \\gamma)$. Daraus folgt die <b>Ellipse</b></p>$$\\frac{x^2}{C^2} + \\frac{\\dot x^2}{C^2\\omega^2} = 1$$' +
        '<ul><li>Halbmesser in $x$ Richtung: Amplitude $C$</li><li>Halbmesser in $\\dot x$ Richtung: Maximalgeschwindigkeit $\\omega C$</li><li>Durchlaufen im Uhrzeigersinn (oben bewegt sich die Masse nach rechts)</li><li>Die Periodendauer kann man nicht direkt ablesen</li></ul>' +
        '<p class="muted">Amplitude aus Anfangswerten: $C = \\sqrt{x_0^2 + (v_0/\\omega)^2}$.</p>',
      periodendauer: '<p>Aus $\\dot x_1 = x_2$ folgt $dt = \\dfrac{dx_1}{x_2}$. Die Periodendauer ist die Zeit für einen Umlauf:</p>$$T = \\oint \\frac{dx_1}{x_2(x_1)}$$' +
        '<p>Beim linearen Schwinger mit $x_2 = \\sqrt{C^2\\omega^2 - \\omega^2 x_1^2}$ ergibt das $T = \\dfrac{2}{\\omega}\\arcsin\\dfrac{x_1}{C}\\Big|_{-C}^{C} = \\dfrac{2\\pi}{\\omega}$.</p>' +
        '<p>Aus den Halbmessern der Ellipse: $\\omega = \\dfrac{\\text{Halbmesser in }\\dot x}{\\text{Halbmesser in }x}$.</p>',
      duffing: '<p>Der <b>Duffing Schwinger</b> hat eine progressive Feder $F_F = c\\,x\\,(1 + a x^2)$:</p>$$m\\ddot x + c\\,x\\,(1 + a x^2) = 0$$' +
        '<p>Für $a > 0$ wird die Feder mit der Auslenkung steifer. Die Frequenz hängt dann von der Amplitude ab: große Schwingungen sind schneller. Die Phasenkurven sind keine Ellipsen mehr, sondern "eckigere" geschlossene Kurven.</p>',
      energie: '<p>Multipliziert man die Bewegungsgleichung mit $\\dot x$ und integriert über die Zeit, entsteht die <b>Energiefunktion</b>. Für den Duffing Schwinger:</p>$$E = \\underbrace{\\tfrac12 m x_2^2}_{E_{kin}} + \\underbrace{\\tfrac12 c x_1^2 + \\tfrac14 c a x_1^4}_{E_{pot}} = \\text{const}$$' +
        '<p>Das gilt für jede Gleichung der Form $\\ddot x + f(x) = 0$ (konservativ, ohne Dämpfung). Die potentielle Energie ist $E_{pot} = \\int f(x)\\,dx$ (bei $m = 1$).</p>' +
        '<p>Jede Phasenkurve ist eine Linie gleicher Energie.</p>',
      konstruktion: '<p>Aus der Energie folgt die Phasenkurve direkt (mit $m = 1$, $F = E_{pot}$):</p>$$x_2 = \\pm\\sqrt{2E - 2F(x_1)}$$' +
        '<p><b>Ball Analogie:</b> Ein Ball rollt auf einer Bahn mit dem Profil $E_{pot}(x)$. Wo die Bahn tief liegt, ist er schnell. Wo $E_{pot} = E$, kehrt er um ($x_2 = 0$). In einer Mulde pendelt er hin und her (geschlossene Kurve). Reicht die Energie über eine Kuppe, rollt er in die nächste Mulde.</p>',
      gleichgewicht: '<p>Gleichgewichtslagen (singuläre Punkte) sind Zustände mit $\\dot{\\mathbf x} = 0$, also $x_2 = 0$ und $f(x_1) = 0$.</p>' +
        '<ul><li><b>Minimum</b> von $E_{pot}$ ($f\'(x) > 0$): <b>Zentrum</b> (Wirbelpunkt), ringsum geschlossene Kurven</li><li><b>Maximum</b> von $E_{pot}$ ($f\'(x) < 0$): <b>Sattelpunkt</b>, instabil</li><li>Die Phasenkurve durch den Sattel heißt <b>Separatrix</b>. Sie trennt Bereiche mit verschiedenem Verhalten.</li></ul>' +
        '<p class="muted">Beispiel $\\ddot x = x - x^3$: $f(x) = x^3 - x$, Gleichgewichte bei $x = 0$ (Sattel) und $x = \\pm 1$ (Zentren).</p>',
      symmetrie: '<p>Bei $\\ddot x + f(x) = 0$ ist $E(x_1, x_2) = \\tfrac12 x_2^2 + F(x_1)$. Weil $x_2$ nur quadratisch vorkommt, ist das Portrait <b>immer symmetrisch zur $x_1$ Achse</b>.</p>' +
        '<p>Zur $x_2$ Achse ist es nur symmetrisch, wenn $F(x_1) = F(-x_1)$, also bei <b>punktsymmetrischer Kennlinie</b> $f(-x) = -f(x)$ (z.B. Duffing).</p>' +
        '<p>Den Zeitverlauf $x_1(t)$ erhält man durch Trennung der Veränderlichen $t - t_0 = \\int \\frac{d\\xi}{\\pm\\sqrt{2E - 2F(\\xi)}}$, in der Regel nur <b>numerisch</b>.</p>'
    },
    formulas: [
      { topic: 'phasenportrait', name: 'Lösung ungedämpfter EMS', tex: 'x(t) = C\\cos(\\omega t-\\gamma),\\quad \\dot x(t) = -\\omega C\\sin(\\omega t-\\gamma)' },
      { topic: 'phasenportrait', name: 'Ellipsengleichung', tex: '\\frac{x^2}{C^2} + \\frac{\\dot x^2}{C^2\\omega^2} = 1' },
      { topic: 'phasenportrait', name: 'Amplitude aus Anfangswerten', tex: 'C = \\sqrt{x_0^2 + \\left(\\frac{v_0}{\\omega}\\right)^2}' },
      { topic: 'periodendauer', name: 'Periodendauer', tex: 'T = \\oint\\frac{dx_1}{x_2(x_1)},\\quad \\text{linear: } T = \\frac{2\\pi}{\\omega}' },
      { topic: 'duffing', name: 'Duffing Gleichung', tex: 'm\\ddot x + c\\,x\\,(1 + a\\,x^2) = 0' },
      { topic: 'energie', name: 'Energiefunktion Duffing', tex: 'E = \\tfrac12 m x_2^2 + \\tfrac12 c x_1^2 + \\tfrac14 c a x_1^4 = \\text{const}' },
      { topic: 'energie', name: 'Potentielle Energie', tex: 'E_{pot} = F(x_1) = \\int f(x_1)\\,dx_1' },
      { topic: 'konstruktion', name: 'Phasenkurve aus Energie', tex: 'x_2 = \\pm\\sqrt{2E - 2F(x_1)}' },
      { topic: 'konstruktion', name: 'Geschwindigkeitsfeld', tex: '\\mathbf v = \\begin{pmatrix}x_2\\\\ -f(x_1)\\end{pmatrix},\\quad |\\mathbf v| = \\sqrt{x_2^2 + f^2(x_1)}' },
      { topic: 'gleichgewicht', name: 'Gleichgewicht', tex: 'x_2 = 0,\\quad f(x_1) = 0' },
      { topic: 'gleichgewicht', name: 'Tellerfeder Modell', tex: 'E_{pot} = c\\left(\\sqrt{x^2+L^2}-L_0\\right)^2 + m g x' },
      { topic: 'symmetrie', name: 'Zeitverlauf', tex: 't - t_0 = \\int_{x_{10}}^{x_1}\\frac{d\\xi}{\\pm\\sqrt{2E-2F(\\xi)}}' }
    ],
    cards: [
      { topic: 'phasenportrait', front: 'Was ist ein Phasenportrait?', back: 'Darstellung der Geschwindigkeit $\\dot x$ über dem Ort $x$. Die Zeit ist nur Kurvenparameter.' },
      { topic: 'phasenportrait', front: 'Wie sieht das Phasenportrait des ungedämpften linearen EMS aus?', back: '<b>Ellipsen</b> mit Halbmesser $C$ in $x$ Richtung und $\\omega C$ in $\\dot x$ Richtung.' },
      { topic: 'energie', front: 'Wie leitet man die Energiefunktion her?', back: 'Bewegungsgleichung mit $\\dot x$ multiplizieren und über die Zeit integrieren: $$\\tfrac12 m x_2^2 + \\tfrac12 c x_1^2 + \\tfrac14 c a x_1^4 = \\text{const}$$' },
      { topic: 'konstruktion', front: 'Welche Analogie hilft beim Konstruieren eines Phasenportraits?', back: 'Ein <b>Ball</b>, der auf einer Bahn mit dem Profil $E_{pot}(x)$ rollt.' },
      { topic: 'gleichgewicht', front: 'Welcher Punkttyp gehört zu Minimum bzw. Maximum von $E_{pot}$?', back: 'Minimum: <b>Zentrum</b>. Maximum: <b>Sattelpunkt</b>.' },
      { topic: 'gleichgewicht', front: 'Was ist eine Separatrix?', back: 'Die Phasenkurve durch einen Sattelpunkt. Sie trennt Gebiete unterschiedlichen Verhaltens.' },
      { topic: 'symmetrie', front: 'Welche Symmetrien haben Phasenportraits von $\\ddot x + f(x) = 0$?', back: 'Immer zur $x_1$ Achse. Zur $x_2$ Achse nur bei $f(-x) = -f(x)$.' }
    ],
    multi: [
      { topic: 'gleichgewicht', q: 'Welche Gleichgewichtslagen hat $\\ddot x = x - x^3$?', right: ['$x = 0$ (Sattel)', '$x = 1$ (Zentrum)', '$x = -1$ (Zentrum)'], wrong: ['$x = 0$ (Zentrum)', '$x = 2$ (Sattel)', '$x = \\sqrt 2$ (Zentrum)'] },
      { topic: 'phasenportrait', q: 'Was kann man aus der Phasenellipse des linearen Schwingers ablesen?', right: ['Amplitude $C$', 'Maximalgeschwindigkeit $\\omega C$', 'Eigenkreisfrequenz $\\omega$ als Verhältnis der Halbmesser'], wrong: ['Die Periodendauer direkt an der Kurve', 'Die Masse $m$', 'Die Anfangszeit $t_0$'] },
      { topic: 'energie', q: 'Für welche Systeme bleibt die Energie $E(x_1, x_2)$ entlang einer Phasenkurve konstant?', right: ['$\\ddot x + x = 0$', '$\\ddot x + x + x^3 = 0$', '$\\ddot x + \\sin x = 0$'], wrong: ['$\\ddot x + 0{,}1\\dot x + x = 0$', '$\\ddot x - (1 - x^2)\\dot x + x = 0$', '$\\ddot x + x = \\cos t$'] },
      { topic: 'konstruktion', q: 'Ein Ball rollt im Potential mit zwei Mulden. Was ist möglich?', right: ['Er pendelt in einer Mulde (geschlossene Kurve um ein Zentrum)', 'Mit genug Energie pendelt er über beide Mulden', 'Mit genau der Sattelenergie läuft er auf der Separatrix'], wrong: ['Er kommt ohne Dämpfung irgendwann in einer Mulde zur Ruhe', 'Er wird ohne Energiezufuhr immer schneller'] }
    ],
    statements: [
      { topic: 'phasenportrait', text: 'Die Phasenkurven des ungedämpften linearen EMS sind Ellipsen.', correct: true },
      { topic: 'phasenportrait', text: 'Die Periodendauer lässt sich direkt aus dem Phasenportrait ablesen.', correct: false, why: 'Die Zeit ist nur Parameter, $T$ ist nicht direkt ablesbar.' },
      { topic: 'phasenportrait', text: 'Der Halbmesser der Ellipse in $\\dot x$ Richtung ist $\\omega C$.', correct: true },
      { topic: 'energie', text: 'Bei konservativen Systemen ist die Gesamtenergie entlang einer Phasenkurve konstant.', correct: true },
      { topic: 'gleichgewicht', text: 'Ein Maximum der potentiellen Energie ist ein Zentrum.', correct: false, why: 'Maximum: Sattelpunkt. Minimum: Zentrum.' },
      { topic: 'gleichgewicht', text: 'Die Separatrix trennt Bereiche unterschiedlichen Bewegungsverhaltens.', correct: true },
      { topic: 'gleichgewicht', text: 'In einem singulären Punkt gilt $\\dot{\\mathbf x} = 0$.', correct: true },
      { topic: 'gleichgewicht', text: 'Ein System $\\dot{\\mathbf x} = f(\\mathbf x, t)$ heißt autonom.', correct: false, why: 'Mit expliziter Zeitabhängigkeit ist es nichtautonom.' },
      { topic: 'symmetrie', text: 'Phasenportraits von $\\ddot x + f(x) = 0$ sind immer symmetrisch zur $x_1$ Achse.', correct: true },
      { topic: 'symmetrie', text: 'Phasenportraits von $\\ddot x + f(x) = 0$ sind immer symmetrisch zur $x_2$ Achse.', correct: false, why: 'Nur wenn $f$ punktsymmetrisch ist.' },
      { topic: 'konstruktion', text: 'Alle Phasenkurven eines konservativen Systems sind geschlossen, ohne Ausnahme.', correct: false, why: 'Die Separatrix und Kurven über Kuppen hinweg sind Ausnahmen.' },
      { topic: 'symmetrie', text: '$x_1(t)$ lässt sich für nichtlineare konservative Systeme meistens nur numerisch berechnen.', correct: true },
      { topic: 'duffing', text: 'Beim Duffing Schwinger mit $a > 0$ steigt die Frequenz mit der Amplitude.', correct: true },
      { topic: 'periodendauer', text: 'Beim linearen ungedämpften Schwinger hängt die Periodendauer von der Amplitude ab.', correct: false, why: 'Linear: $T = 2\\pi/\\omega$, unabhängig von der Amplitude.' }
    ],
    mcq: [
      { topic: 'gleichgewicht', q: 'Welcher Typ ist der mittlere Gleichgewichtspunkt bei einer Doppelmulde der potentiellen Energie?', options: ['Sattelpunkt', 'Zentrum', 'Stabiler Strudel', 'Grenzzykel'] },
      { topic: 'energie', q: 'Wie erhält man die Energiefunktion aus $m\\ddot x + c\\,x(1 + a x^2) = 0$?', options: ['Mit $\\dot x$ multiplizieren und über die Zeit integrieren', 'Zweimal nach $x$ ableiten', 'Fouriertransformation', 'Mit $x$ multiplizieren und differenzieren'] }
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
      { topic: 'volterra', name: 'Volterra-Lotka', f: 'ẋ₁ = αx₁ − βx₁x₂,   ẋ₂ = −γx₂ + δx₁x₂', tex: '\\dot x_1 = \\alpha x_1 - \\beta x_1 x_2,\\quad \\dot x_2 = -\\gamma x_2 + \\delta x_1 x_2' },
      { topic: 'ggw_vl', name: 'Gleichgewichte VL', f: 'x_G1 = (0, 0),   x_G2 = (γ/δ, α/β)', tex: '\\mathbf x_{G1} = (0,0),\\quad \\mathbf x_{G2} = \\left(\\frac{\\gamma}{\\delta}, \\frac{\\alpha}{\\beta}\\right)' },
      { topic: 'ggw_vl', name: 'Betrag Geschwindigkeitsfeld', f: '|v| = √(f₁² + f₂² + … + fₙ²)', tex: '|\\mathbf v| = \\sqrt{f_1^2 + f_2^2 + \\dots + f_n^2}', note: 'regulär wenn |v| > 0' },
      { topic: 'sirs', name: 'SIRS Gleichungen', f: 'Ṡ = −αSI/N + γR,   İ = αSI/N − βI,   Ṙ = βI − γR', tex: '\\dot S = -\\alpha\\frac{S}{N}I + \\gamma R,\\quad \\dot I = \\alpha\\frac{S}{N}I - \\beta I,\\quad \\dot R = \\beta I - \\gamma R' },
      { topic: 'sirs', name: 'SIRS Gleichgewicht', f: 'S_G = (β/α)N,   I_G = Nγ(α − β)/(α(β + γ)),   R_G = Nβ(α − β)/(α(β + γ))', tex: 'S_G = \\frac{\\beta}{\\alpha}N,\\quad I_G = \\frac{N\\gamma(\\alpha-\\beta)}{\\alpha(\\beta+\\gamma)},\\quad R_G = \\frac{N\\beta(\\alpha-\\beta)}{\\alpha(\\beta+\\gamma)}' },
      { topic: 'phasenkurven', name: 'Phasenkurven DGL', f: 'dx₂/dx₁ = f₂(x₁, x₂)/f₁(x₁, x₂)', tex: '\\frac{dx_2}{dx_1} = \\frac{f_2(x_1,x_2)}{f_1(x_1,x_2)}' },
      { topic: 'phasenkurven', name: 'Ungebundene Masse', f: 'm·ẍ = 0  →  x₂ = C', tex: 'm\\ddot x = 0 \\;\\Rightarrow\\; x_2 = C' },
      { topic: 'phasenkurven', name: 'Gedämpfte Masse', f: 'm·ẍ + b·ẋ = 0  →  x₂ = −(b/m)x₁ + C', tex: 'm\\ddot x + b\\dot x = 0 \\;\\Rightarrow\\; x_2 = -\\frac{b}{m}x_1 + C' },
      { topic: 'phasenkurven', name: 'Ungedämpfter EMS', f: 'x₂² + ω²x₁² = C²', tex: 'x_2^2 + \\omega^2 x_1^2 = C^2' }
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
      { topic: 'linearisierung', name: 'Störkoordinate', f: 'ξ = x − x_G', tex: '\\boldsymbol\\xi = \\mathbf x - \\mathbf x_G' },
      { topic: 'linearisierung', name: 'Taylor Linearisierung', f: 'f(x) ≈ f(x_G) + (∂f/∂x)|x_G·(x − x_G),   f(x_G) = 0', tex: '\\mathbf f(\\mathbf x) \\approx \\mathbf f(\\mathbf x_G) + \\left.\\frac{\\partial \\mathbf f}{\\partial \\mathbf x}\\right|_{\\mathbf x_G}(\\mathbf x - \\mathbf x_G),\\quad \\mathbf f(\\mathbf x_G) = 0' },
      { topic: 'jacobi', name: 'Linearisiertes System', f: 'ξ̇ = J(x_G)·ξ', tex: '\\dot{\\boldsymbol\\xi} = \\mathbf J(\\mathbf x_G)\\,\\boldsymbol\\xi' },
      { topic: 'eigenwerte', name: 'Eigenwertproblem', f: 'det(J(x_G) − λE) = 0', tex: '\\det\\left(\\mathbf J(\\mathbf x_G) - \\lambda\\mathbf E\\right) = 0' },
      { topic: 'eigenwerte', name: '2×2 Fall', f: 'λ² − sp(J)·λ + det(J) = 0', tex: '\\lambda^2 - \\operatorname{sp}(\\mathbf J)\\,\\lambda + \\det(\\mathbf J) = 0' },
      { topic: 'beispiele4', name: 'Gedämpfter EMS', f: 'J = [[0, 1], [−ω², −2Dω]],   λ = −Dω ± iω√(1 − D²)', tex: '\\mathbf J = \\begin{pmatrix}0 & 1\\\\ -\\omega^2 & -2D\\omega\\end{pmatrix},\\quad \\lambda = -D\\omega \\pm i\\omega\\sqrt{1-D^2}' },
      { topic: 'beispiele4', name: 'Volterra-Lotka Jacobi', f: 'J = [[α − βx₂, −βx₁], [δx₂, −γ + δx₁]]', tex: '\\mathbf J = \\begin{pmatrix}\\alpha-\\beta x_2 & -\\beta x_1\\\\ \\delta x_2 & -\\gamma+\\delta x_1\\end{pmatrix}' },
      { topic: 'beispiele4', name: 'VL Eigenwerte', f: '(0,0): λ = α, −γ (instabil);   (γ/δ, α/β): λ = ±i√(αγ) (grenzstabil)', tex: '(0,0):\\ \\lambda = \\alpha, -\\gamma;\\qquad \\left(\\tfrac{\\gamma}{\\delta},\\tfrac{\\alpha}{\\beta}\\right):\\ \\lambda = \\pm i\\sqrt{\\alpha\\gamma}' }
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
      { topic: 'pendel', name: 'Pendelgleichung', f: 'Θ_A·φ̈ + M̄·sin φ = 0', tex: '\\Theta_A\\ddot\\varphi + \\bar M\\sin\\varphi = 0' },
      { topic: 'pendel', name: 'Taylorreihe Sinus', f: 'sin φ ≈ φ − φ³/6 + φ⁵/120 − …', tex: '\\sin\\varphi \\approx \\varphi - \\frac{\\varphi^3}{6} + \\frac{\\varphi^5}{120} - \\dots' },
      { topic: 'pendel', name: 'Linearisiert', f: 'ω² = M̄/Θ_A,   T = 2π√(Θ_A/M̄)', tex: '\\omega^2 = \\frac{\\bar M}{\\Theta_A},\\quad T = 2\\pi\\sqrt{\\frac{\\Theta_A}{\\bar M}}' },
      { topic: 'fourier', name: 'Fourier Ansatz', f: 'x̃(τ) = A₀ + Σₙ (Aₙcos nτ + Bₙsin nτ),   τ = ωt', tex: '\\tilde x(\\tau) = A_0 + \\sum_{n=1}^{N}\\left(A_n\\cos n\\tau + B_n\\sin n\\tau\\right),\\quad \\tau = \\omega t' },
      { topic: 'fourier', name: 'Zeittransformation', f: 'ẋ = ω·x′,   ẍ = ω²·x″', tex: '\\dot x = \\omega x\\\',\\quad \\ddot x = \\omega^2 x\\\'\\\'' },
      { topic: 'fourier', name: 'Residuum', f: 'R(τ) = ω²x̃″ + h(x̃, ωx̃′)', tex: 'R(\\tau) = \\omega^2\\tilde x\\\'\\\' + h(\\tilde x, \\omega\\tilde x\\\')' },
      { topic: 'fourier', name: 'Koeffizienten', f: 'a₀ = 1/(2π)∫R dτ,   aₙ = 1/π∫R cos nτ dτ,   bₙ = 1/π∫R sin nτ dτ', tex: 'a_0 = \\frac{1}{2\\pi}\\int_0^{2\\pi}R\\,d\\tau,\\quad a_n = \\frac1\\pi\\int_0^{2\\pi}R\\cos n\\tau\\,d\\tau,\\quad b_n = \\frac1\\pi\\int_0^{2\\pi}R\\sin n\\tau\\,d\\tau' },
      { topic: 'fourier', name: 'Hilfsformeln', f: 'cos²τ = ½(1 + cos 2τ),   cos³τ = ¼(3cos τ + cos 3τ),   sin³τ = ¼(3sin τ − sin 3τ)', tex: '\\cos^2\\tau = \\tfrac12(1+\\cos 2\\tau),\\quad \\cos^3\\tau = \\tfrac14(3\\cos\\tau + \\cos 3\\tau)' },
      { topic: 'pendel_fourier', name: 'Pendel Näherung', f: 'ω² = α − ¾βA₁² = (M̄/Θ_A)(1 − A₁²/8)', tex: '\\omega^2 = \\alpha - \\tfrac34\\beta A_1^2 = \\frac{\\bar M}{\\Theta_A}\\left(1 - \\frac{A_1^2}{8}\\right)' }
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
      { topic: 'stab_ems', name: 'EMS Eigenwerte', f: 'ẍ + 2Dẋ + x = 0  →  λ = −D ± √(D² − 1)', tex: '\\ddot x + 2D\\dot x + x = 0 \\;\\Rightarrow\\; \\lambda = -D \\pm \\sqrt{D^2-1}' },
      { topic: 'rayleigh', name: 'Rayleigh DGL', f: 'ẍ − 2D(1 − a²ẋ²)ẋ + x = 0', tex: '\\ddot x - 2D\\left(1 - a^2\\dot x^2\\right)\\dot x + x = 0' },
      { topic: 'grenzzykel', name: 'Amplitude Grenzzykel', f: 'x = A cos τ,   ω = 1,   A = 2/(√3·a)', tex: 'x = A\\cos\\tau,\\quad \\omega = 1,\\quad A = \\frac{2}{\\sqrt3\\,a}' },
      { topic: 'gz_stab', name: 'Mehrere Grenzzykel', f: 'ẍ − ε(1 − ax² + bx⁴ − cx⁶)ẋ + x = 0', tex: '\\ddot x - \\varepsilon\\left(1 - a x^2 + b x^4 - c x^6\\right)\\dot x + x = 0' },
      { topic: 'gz_stab', name: 'Amplitudenbedingung', f: '0 = A₁(1 − aA₁²/4 + bA₁⁴/8 − 5cA₁⁶/64)', tex: '0 = A_1\\left(1 - \\frac{aA_1^2}{4} + \\frac{bA_1^4}{8} - \\frac{5cA_1^6}{64}\\right)' }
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
      { topic: 'reibschwinger', name: 'Gleiten', f: 'm·ẍ + c·x + R_G·sign(ẋ − v) = 0', tex: 'm\\ddot x + c\\,x + R_G\\,\\operatorname{sign}(\\dot x - v) = 0' },
      { topic: 'stickslip', name: 'Phasenkurven (ẋ < v)', f: '(x₂/ω)² + (x₁ − R_G/c)² = C₁', tex: '\\left(\\frac{x_2}{\\omega}\\right)^2 + \\left(x_1 - \\frac{R_G}{c}\\right)^2 = C_1' },
      { topic: 'stickslip', name: 'Phasenkurven (ẋ > v)', f: '(x₂/ω)² + (x₁ + R_G/c)² = C₂', tex: '\\left(\\frac{x_2}{\\omega}\\right)^2 + \\left(x_1 + \\frac{R_G}{c}\\right)^2 = C_2' },
      { topic: 'fallend', name: 'Jacobi fallende Kennlinie', f: 'J = [[0, 1], [−c/m, A]],   A = −b/m − (1/m)·∂R/∂x₂', tex: '\\mathbf J = \\begin{pmatrix}0 & 1\\\\ -\\frac{c}{m} & A\\end{pmatrix},\\quad A = -\\frac{b}{m} - \\frac1m\\left.\\frac{\\partial R}{\\partial x_2}\\right|_{v_{rel}=-v}' },
      { topic: 'fallend', name: 'Eigenwerte', f: 'λ = A/2 ± √(A²/4 − c/m)', tex: '\\lambda_{1,2} = \\frac A2 \\pm \\sqrt{\\frac{A^2}{4} - \\frac cm}' },
      { topic: 'hamabe', name: 'Hamabe Beispiel', f: 'λ² = −41/2 ± √(45,25 − 100μ)  (in 1/s²)', tex: '\\lambda_{1,2}^2 = -\\frac{41}{2} \\pm \\sqrt{45{,}25 - 100\\mu}\\quad\\left[\\tfrac{1}{s^2}\\right]' }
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
      { topic: 'hill_mathieu', name: 'Hillsche DGL', f: 'ÿ + (λ + Φ(t))·y = 0,   Φ(t + T) = Φ(t)', tex: '\\ddot y + \\left(\\lambda + \\Phi(t)\\right)y = 0,\\quad \\Phi(t+T) = \\Phi(t)' },
      { topic: 'hill_mathieu', name: 'Mathieusche DGL', f: 'ẍ + (λ + γ·cos t)·x = 0', tex: '\\ddot x + \\left(\\lambda + \\gamma\\cos t\\right)x = 0' },
      { topic: 'stabkarte', name: 'Näherung Stabilitätsgrenzen', f: 'λ = −½γ²,   ¼ ± γ/2,   1 − γ²/12,   1 + 5γ²/12', tex: '\\lambda = -\\tfrac12\\gamma^2,\\quad \\tfrac14 \\pm \\tfrac{\\gamma}{2},\\quad 1 - \\tfrac{\\gamma^2}{12},\\quad 1 + \\tfrac{5\\gamma^2}{12}' },
      { topic: 'beispiele8', name: 'Zwangserregtes Pendel', f: 'φ̈ + (1/l)(g − a₀Ω²sin α·cos Ωt)φ = −(a₀Ω²/l)cos α·cos Ωt', tex: '\\ddot\\varphi + \\frac1l\\left(g - a_0\\Omega^2\\sin\\alpha\\cos\\Omega t\\right)\\varphi = -\\frac{a_0\\Omega^2}{l}\\cos\\alpha\\cos\\Omega t' },
      { topic: 'beispiele8', name: 'Van der Pol', f: 'ẍ − δ(1 − x²)ẋ + x = 0  →  x ≈ 2cos t', tex: '\\ddot x - \\delta(1 - x^2)\\dot x + x = 0 \\;\\Rightarrow\\; x \\approx 2\\cos t' },
      { topic: 'beispiele8', name: 'Störung des Grenzzykels', f: 'ü + δ(1 + 2cos 2t)u̇ + (1 − 4δ sin 2t)u = 0', tex: '\\ddot u + \\delta(1 + 2\\cos 2t)\\dot u + (1 - 4\\delta\\sin 2t)u = 0' },
      { topic: 'elimination', name: 'Transformation', f: 'x(t) = y(t)·exp(−½∫₀ᵗ p₁(τ)dτ)', tex: 'x(t) = y(t)\\exp\\left(-\\tfrac12\\int_0^t p_1(\\tau)\\,d\\tau\\right)' },
      { topic: 'elimination', name: 'Ergebnis', f: 'ÿ + (p₂ − ½ṗ₁ − ¼p₁²)·y = 0', tex: '\\ddot y + \\left(p_2 - \\tfrac12\\dot p_1 - \\tfrac14 p_1^2\\right)y = 0' }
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
