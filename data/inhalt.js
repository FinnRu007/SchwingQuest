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
      { id: 'volterra', name: 'Volterra-Lotka-System', summary: '$\\dot B = \\alpha B - \\beta R B$, $\\dot R = \\delta B R - \\gamma R$. Periodische Schwingung um ein natürliches Gleichgewicht.' },
      { id: 'ggw_vl', name: 'Gleichgewichte und Isoklinen', summary: 'Aus $\\mathbf f = 0$: $(0,0)$ und $(\\gamma/\\delta,\\ \\alpha/\\beta)$. Isoklinen $\\dot x_1 = 0$ bzw. $\\dot x_2 = 0$.' },
      { id: 'sirs', name: 'SIRS Modell', summary: '$\\dot S = -\\alpha\\frac{S}{N}I + \\gamma R$, $\\dot I = \\alpha\\frac{S}{N}I - \\beta I$, $\\dot R = \\beta I - \\gamma R$.' },
      { id: 'phasenkurven', name: 'Berechnung von Phasenkurven', summary: '$\\dfrac{dx_2}{dx_1} = \\dfrac{f_2}{f_1}$ ergibt eine DGL für die Phasenkurve.' }
    ],
    nudges: {
      volterra: 'Welcher Term lässt die Beute wachsen, welcher dezimiert sie? Und wovon lebt der Räuber?',
      ggw_vl: 'Im Gleichgewicht ändert sich nichts: beide Änderungsraten müssen null sein. Klammere $B$ bzw. $R$ aus.',
      sirs: 'Wer wird krank, wer wird gesund, wer verliert seine Immunität? Im Gleichgewicht heben sich die Ströme auf.',
      phasenkurven: 'Teile die zweite Zustandsgleichung durch die erste. Dann fällt die Zeit heraus.'
    },
    lessons: {
      volterra: '<p>Das <b>Volterra-Lotka-System</b> beschreibt Räuber $R$ und Beute $B$:</p>$$\\dot B = \\alpha B - \\beta R B, \\qquad \\dot R = \\delta B R - \\gamma R$$' +
        '<ul><li>$\\alpha B$: natürliche Vermehrung der Beute</li><li>$\\beta R B$: Beute wird von Räubern gefressen</li><li>$\\delta B R$: Räuber vermehren sich durch Futter</li><li>$\\gamma R$: Räuber sterben natürlich</li></ul>' +
        '<p>Kreislauf: mehr Räuber → weniger Beute → weniger Räuber → mehr Beute. Das ist eine <b>Schwingung</b> um ein natürliches Gleichgewicht. Ohne Räuber wächst die Beute unbegrenzt, ohne Beute sterben die Räuber aus.</p>',
      ggw_vl: '<p>Gleichgewicht heißt $\\dot{\\mathbf x} = \\mathbf f(\\mathbf x) = 0$. Beim Volterra-Lotka-System:</p>$$B(\\alpha - \\beta R) = 0, \\qquad R(\\delta B - \\gamma) = 0$$' +
        '<p>Zwei Lösungen: $(0, 0)$ und $\\left(B_G, R_G\\right) = \\left(\\dfrac{\\gamma}{\\delta},\\ \\dfrac{\\alpha}{\\beta}\\right)$.</p>' +
        '<p><b>Isoklinen</b> sind Linien, auf denen eine Änderungsrate null ist: auf $R = \\alpha/\\beta$ ist $\\dot B = 0$ (Kurve läuft senkrecht), auf $B = \\gamma/\\delta$ ist $\\dot R = 0$ (Kurve läuft waagerecht). Isoklinen schneiden sich nur in singulären Punkten.</p>' +
        '<p>Richtung: Für $R > \\alpha/\\beta$ nimmt die Beute ab, für $B > \\gamma/\\delta$ nehmen die Räuber zu. Ein Punkt ist <b>regulär</b>, wenn $|\\mathbf v| = \\sqrt{f_1^2 + f_2^2} > 0$.</p>',
      sirs: '<p>Das <b>SIRS Modell</b> teilt eine Bevölkerung $N = S + I + R$ in Infizierbare $S$, Infizierte $I$ und Genesene $R$:</p>$$\\dot S = -\\alpha\\frac{S}{N}I + \\gamma R,\\quad \\dot I = \\alpha\\frac{S}{N}I - \\beta I,\\quad \\dot R = \\beta I - \\gamma R$$' +
        '<ul><li>$\\alpha$: Ansteckungsrate, $\\beta$: Genesungsrate, $\\gamma$: Verlust der Immunität (klein = lange Immunität)</li><li>$N$ bleibt konstant, weil sich alle Ströme aufheben</li></ul>' +
        '<p>Gleichgewichte: trivial $I_G = 0$, $S_G = N$. Endemisch: $$S_G = \\frac{\\beta}{\\alpha}N,\\quad I_G = \\frac{N\\gamma(\\alpha - \\beta)}{\\alpha(\\beta + \\gamma)},\\quad R_G = \\frac{N\\beta(\\alpha - \\beta)}{\\alpha(\\beta + \\gamma)}$$ Das endemische Gleichgewicht gibt es nur für $\\alpha > \\beta$.</p>',
      phasenkurven: '<p>Teilt man die Zustandsgleichungen, verschwindet die Zeit:</p>$$\\frac{dx_2}{dx_1} = \\frac{f_2(x_1, x_2)}{f_1(x_1, x_2)}$$' +
        '<ul><li>Freie Masse $m\\ddot x = 0$: $x_2 = C$, waagerechte Linien</li><li>Gedämpfte Masse $m\\ddot x + b\\dot x = 0$: $\\dfrac{dx_2}{dx_1} = -\\dfrac{b}{m}$, also Geraden $x_2 = -\\dfrac{b}{m}x_1 + C$. Die Masse bleibt bei $x_2 = 0$ stehen.</li><li>Ungedämpfter Schwinger: $\\dfrac{dx_2}{dx_1} = -\\omega^2\\dfrac{x_1}{x_2}$ ergibt $x_2^2 + \\omega^2 x_1^2 = C^2$ (Ellipsen)</li></ul>' +
        '<p class="muted">Beim gedämpften Schwinger lässt sich die DGL nicht mehr geschlossen lösen, dann numerisch.</p>'
    },
    formulas: [
      { topic: 'volterra', name: 'Volterra-Lotka', tex: '\\dot x_1 = \\alpha x_1 - \\beta x_1 x_2,\\quad \\dot x_2 = -\\gamma x_2 + \\delta x_1 x_2' },
      { topic: 'ggw_vl', name: 'Gleichgewichte VL', tex: '\\mathbf x_{G1} = (0,0),\\quad \\mathbf x_{G2} = \\left(\\frac{\\gamma}{\\delta}, \\frac{\\alpha}{\\beta}\\right)' },
      { topic: 'ggw_vl', name: 'Betrag Geschwindigkeitsfeld', tex: '|\\mathbf v| = \\sqrt{f_1^2 + f_2^2 + \\dots + f_n^2}' },
      { topic: 'sirs', name: 'SIRS Gleichungen', tex: '\\dot S = -\\alpha\\frac{S}{N}I + \\gamma R,\\quad \\dot I = \\alpha\\frac{S}{N}I - \\beta I,\\quad \\dot R = \\beta I - \\gamma R' },
      { topic: 'sirs', name: 'SIRS Gleichgewicht', tex: 'S_G = \\frac{\\beta}{\\alpha}N,\\quad I_G = \\frac{N\\gamma(\\alpha-\\beta)}{\\alpha(\\beta+\\gamma)},\\quad R_G = \\frac{N\\beta(\\alpha-\\beta)}{\\alpha(\\beta+\\gamma)}' },
      { topic: 'phasenkurven', name: 'Phasenkurven DGL', tex: '\\frac{dx_2}{dx_1} = \\frac{f_2(x_1,x_2)}{f_1(x_1,x_2)}' },
      { topic: 'phasenkurven', name: 'Gedämpfte Masse', tex: 'x_2 = -\\frac{b}{m}x_1 + C' },
      { topic: 'phasenkurven', name: 'Ungedämpfter EMS', tex: 'x_2^2 + \\omega^2 x_1^2 = C^2' }
    ],
    cards: [
      { topic: 'volterra', front: 'Was bedeuten die Terme im Volterra-Lotka-System?', back: '$\\alpha B$ Vermehrung, $\\beta R B$ Dezimierung durch Räuber, $\\delta B R$ Futtervorrat, $\\gamma R$ natürliches Aussterben.' },
      { topic: 'ggw_vl', front: 'Welche Gleichgewichtslagen hat das Volterra-Lotka-System?', back: '$(0,0)$ und $(\\gamma/\\delta,\\ \\alpha/\\beta)$.' },
      { topic: 'ggw_vl', front: 'Was sind Isoklinen?', back: 'Linien mit festem Anstieg der Phasenkurven, z.B. $\\dot x_1 = 0$ oder $\\dot x_2 = 0$. Sie schneiden sich nur in singulären Punkten.' },
      { topic: 'sirs', front: 'Wie lautet das endemische Gleichgewicht im SIRS Modell?', back: '$S_G = \\frac{\\beta}{\\alpha}N$, $I_G = \\frac{N\\gamma(\\alpha-\\beta)}{\\alpha(\\beta+\\gamma)}$, $R_G = N - S_G - I_G$.' },
      { topic: 'phasenkurven', front: 'Wie berechnet man Phasenkurven ohne Zeit?', back: '$\\dfrac{dx_2}{dx_1} = \\dfrac{f_2}{f_1}$ lösen.' }
    ],
    multi: [
      { topic: 'volterra', q: 'Welche Aussagen zum Volterra-Lotka-System stimmen?', right: ['Ohne Räuber wächst die Beute unbegrenzt', 'Ohne Beute sterben die Räuber aus', 'Um das nichttriviale Gleichgewicht laufen geschlossene Kurven'], wrong: ['Alle Trajektorien laufen nach $(0,0)$', 'Die Populationen werden immer konstant', 'Räuber und Beute ändern sich nie gleichzeitig'] },
      { topic: 'sirs', q: 'Was gilt im SIRS Modell?', right: ['$S + I + R = N$ bleibt konstant', 'Kleines $\\gamma$ bedeutet lange Immunität', 'Für $\\alpha < \\beta$ stirbt die Infektion aus'], wrong: ['$N$ wächst mit der Zeit', '$\\gamma$ ist die Ansteckungsrate', 'Es gibt immer ein endemisches Gleichgewicht'] },
      { topic: 'phasenkurven', q: 'Welche Phasenkurven sind richtig zugeordnet?', right: ['Freie Masse: waagerechte Geraden', 'Nur gedämpfte Masse: fallende Geraden mit Steigung $-b/m$', 'Ungedämpfter Schwinger: Ellipsen'], wrong: ['Freie Masse: Ellipsen', 'Gedämpfte Masse: Kreise', 'Ungedämpfter Schwinger: Geraden'] }
    ],
    statements: [
      { topic: 'volterra', text: 'Die Lösung um das nichttriviale Gleichgewicht des Volterra-Lotka-Systems ist periodisch.', correct: true },
      { topic: 'volterra', text: 'Alle Trajektorien des Volterra-Lotka-Systems laufen in den Punkt $(0, 0)$.', correct: false, why: 'Sie umlaufen das Gleichgewicht $(\\gamma/\\delta, \\alpha/\\beta)$.' },
      { topic: 'volterra', text: 'Die Änderung der Zustandsgrößen nimmt mit dem Abstand zum Gleichgewicht zu.', correct: true },
      { topic: 'volterra', text: 'Außerhalb des Gleichgewichts ändert sich immer nur eine der beiden Populationen.', correct: false, why: 'Im Allgemeinen ändern sich beide, nur auf den Isoklinen ist eine Rate null.' },
      { topic: 'ggw_vl', text: 'Isoklinen können sich nur in singulären Punkten schneiden.', correct: true },
      { topic: 'ggw_vl', text: 'Ein Punkt ist regulär, wenn der Betrag des Geschwindigkeitsfeldes null ist.', correct: false, why: 'Regulär: $|\\mathbf v| > 0$.' },
      { topic: 'sirs', text: 'Im SIRS Modell ist die Gesamtbevölkerung $N$ konstant.', correct: true },
      { topic: 'sirs', text: 'Eine kleine Entimmunisierungsrate $\\gamma$ bedeutet eine kurze Immunität.', correct: false, why: 'Kleines $\\gamma$: lange Immunität.' },
      { topic: 'phasenkurven', text: 'Die Phasenkurven der ungebundenen Masse sind waagerechte Geraden $x_2 = C$.', correct: true },
      { topic: 'phasenkurven', text: 'Beim gedämpften Einmassenschwinger lässt sich die Phasenkurven-DGL immer geschlossen lösen.', correct: false, why: 'Im Allgemeinen nur numerisch.' }
    ],
    mcq: [
      { topic: 'ggw_vl', q: 'Wo liegt das nichttriviale Gleichgewicht ($x_1$ = Beute, $x_2$ = Räuber)?', options: ['$(\\gamma/\\delta,\\ \\alpha/\\beta)$', '$(\\alpha/\\beta,\\ \\gamma/\\delta)$', '$(\\delta/\\gamma,\\ \\beta/\\alpha)$', '$(0,\\ \\alpha/\\beta)$'] }
    ]
  },
  /* ===================================================================== */
  {
    id: 4, vorlesung: 'Vorlesung 4', title: 'Linearisierung und Eigenwertanalyse',
    world: 'Eigenwert-Gipfel', icon: '🏔️', boss: 'Der Jacobi-Titan', bossIcon: '🧊',
    summary: 'Koordinatentransformation an singulären Punkten, Taylor Linearisierung, Jacobi-Matrix, Eigenwerte und Stabilität. Beispiele: EMS mit nichtlinearen Kennlinien, Volterra-Lotka, SIRS, Bremssystem.',
    topics: [
      { id: 'linearisierung', name: 'Linearisierung', summary: '$\\boldsymbol\\xi = \\mathbf x - \\mathbf x_G$, Taylorreihe bis 1. Ordnung: $\\dot{\\boldsymbol\\xi} = \\mathbf J(\\mathbf x_G)\\boldsymbol\\xi$.' },
      { id: 'jacobi', name: 'Jacobi-Matrix', summary: '$\\mathbf J = \\partial\\mathbf f/\\partial\\mathbf x$, am Gleichgewicht ausgewertet.' },
      { id: 'eigenwerte', name: 'Eigenwerte und Stabilität', summary: '$\\det(\\mathbf J - \\lambda\\mathbf E) = 0$. Alle $\\mathrm{Re}\\,\\lambda < 0$: stabil. Eines $> 0$: instabil.' },
      { id: 'beispiele4', name: 'Beispiele', summary: 'EMS mit nichtlinearen Kennlinien, Volterra-Lotka, SIRS, Bremsenquietschen.' }
    ],
    nudges: {
      linearisierung: 'Was bleibt von einer Taylorreihe übrig, wenn du nur bis zum linearen Glied gehst und $\\mathbf f(\\mathbf x_G) = 0$ ist?',
      jacobi: 'Zeile $i$, Spalte $j$: Leite $f_i$ nach $x_j$ ab. Erst ableiten, dann den Gleichgewichtspunkt einsetzen.',
      eigenwerte: 'Bei einer 2×2 Matrix helfen Spur und Determinante: $\\lambda^2 - \\mathrm{sp}\\,\\lambda + \\det = 0$. Was sagen die Vorzeichen?',
      beispiele4: 'Welche Eigenwerte hat ein ungedämpfter Schwinger? Was ändert sich mit Dämpfung?'
    },
    lessons: {
      linearisierung: '<p>Um ein nichtlineares System $\\dot{\\mathbf x} = \\mathbf f(\\mathbf x)$ in der Nähe eines Gleichgewichts $\\mathbf x_G$ zu verstehen, verschiebt man das Koordinatensystem: $\\boldsymbol\\xi = \\mathbf x - \\mathbf x_G$.</p>' +
        '<p>Taylorreihe bis zur ersten Ordnung (wegen $\\mathbf f(\\mathbf x_G) = 0$ fällt das konstante Glied weg):</p>$$\\dot{\\boldsymbol\\xi} = \\mathbf J(\\mathbf x_G)\\,\\boldsymbol\\xi$$' +
        '<p>Das linearisierte System gilt nur <b>in der unmittelbaren Umgebung</b> des Gleichgewichts, und für jedes Gleichgewicht erhält man ein anderes.</p>',
      jacobi: '<p>Die <b>Jacobi-Matrix</b> enthält alle partiellen Ableitungen:</p>$$\\mathbf J = \\begin{pmatrix}\\frac{\\partial f_1}{\\partial x_1} & \\frac{\\partial f_1}{\\partial x_2}\\\\ \\frac{\\partial f_2}{\\partial x_1} & \\frac{\\partial f_2}{\\partial x_2}\\end{pmatrix}_{\\mathbf x = \\mathbf x_G}$$' +
        '<p>Rezept: Erst allgemein ableiten, dann den Gleichgewichtspunkt einsetzen.</p>' +
        '<p class="muted">Beispiel Schwinger $\\dot x_1 = x_2$, $\\dot x_2 = -\\omega^2 x_1 - 2D\\omega x_2$: $\\mathbf J = \\begin{pmatrix}0 & 1\\\\ -\\omega^2 & -2D\\omega\\end{pmatrix}$.</p>',
      eigenwerte: '<p>Ansatz $\\boldsymbol\\xi = \\boldsymbol\\xi_0 e^{\\lambda t}$ führt auf $\\det(\\mathbf J - \\lambda\\mathbf E) = 0$. Für 2×2:</p>$$\\lambda^2 - \\mathrm{sp}(\\mathbf J)\\,\\lambda + \\det(\\mathbf J) = 0$$' +
        '<ul><li>Alle $\\mathrm{Re}\\,\\lambda < 0$: <b>stabil</b> (Knoten bei reellen, Strudel bei komplexen Eigenwerten)</li><li>Mindestens ein $\\mathrm{Re}\\,\\lambda > 0$: <b>instabil</b></li><li>$\\det < 0$: reelle Eigenwerte mit verschiedenen Vorzeichen, <b>Sattel</b></li><li>$\\mathrm{Re}\\,\\lambda = 0$ (rein imaginär): grenzstabil, <b>Zentrum</b> im linearen System, Linearisierung allein entscheidet nicht</li></ul>',
      beispiele4: '<ul><li><b>Gedämpfter EMS:</b> $\\lambda = -D\\omega \\pm i\\omega\\sqrt{1-D^2}$, für $D > 0$ stets stabil.</li>' +
        '<li><b>Volterra-Lotka:</b> In $(0,0)$ ist $\\lambda = \\alpha, -\\gamma$ (Sattel, instabil). In $(\\gamma/\\delta, \\alpha/\\beta)$ ist $\\lambda = \\pm i\\sqrt{\\alpha\\gamma}$ (Zentrum).</li>' +
        '<li><b>SIRS:</b> Ein Eigenwert ist $0$ (weil $N$ konstant ist), daher keine eindeutige Aussage aus der Linearisierung.</li>' +
        '<li><b>Bremssystem:</b> Eigenmoden mit $\\mathrm{Re}\\,\\lambda > 0$ klingen auf: Quietschen.</li></ul>'
    },
    formulas: [
      { topic: 'linearisierung', name: 'Störkoordinate', tex: '\\boldsymbol\\xi = \\mathbf x - \\mathbf x_G' },
      { topic: 'linearisierung', name: 'Linearisiertes System', tex: '\\dot{\\boldsymbol\\xi} = \\mathbf J(\\mathbf x_G)\\,\\boldsymbol\\xi' },
      { topic: 'jacobi', name: 'Jacobi-Matrix (2×2)', tex: '\\mathbf J = \\begin{pmatrix}\\partial f_1/\\partial x_1 & \\partial f_1/\\partial x_2\\\\ \\partial f_2/\\partial x_1 & \\partial f_2/\\partial x_2\\end{pmatrix}_{\\mathbf x_G}' },
      { topic: 'eigenwerte', name: 'Eigenwertproblem', tex: '\\det\\left(\\mathbf J - \\lambda\\mathbf E\\right) = 0' },
      { topic: 'eigenwerte', name: '2×2 Fall', tex: '\\lambda^2 - \\operatorname{sp}(\\mathbf J)\\,\\lambda + \\det(\\mathbf J) = 0,\\quad \\lambda_{1,2} = \\frac{\\mathrm{sp}}{2} \\pm \\sqrt{\\frac{\\mathrm{sp}^2}{4} - \\det}' },
      { topic: 'beispiele4', name: 'Gedämpfter EMS', tex: '\\mathbf J = \\begin{pmatrix}0 & 1\\\\ -\\omega^2 & -2D\\omega\\end{pmatrix}' },
      { topic: 'beispiele4', name: 'Volterra-Lotka Jacobi', tex: '\\mathbf J = \\begin{pmatrix}\\alpha-\\beta x_2 & -\\beta x_1\\\\ \\delta x_2 & -\\gamma+\\delta x_1\\end{pmatrix}' }
    ],
    cards: [
      { topic: 'linearisierung', front: 'Wie linearisiert man um einen Gleichgewichtspunkt?', back: '$\\boldsymbol\\xi = \\mathbf x - \\mathbf x_G$, Taylorreihe bis 1. Ordnung: $\\dot{\\boldsymbol\\xi} = \\mathbf J(\\mathbf x_G)\\boldsymbol\\xi$.' },
      { topic: 'eigenwerte', front: 'Wann ist ein Gleichgewicht stabil, wann instabil?', back: 'Alle $\\mathrm{Re}\\,\\lambda < 0$: stabil. Ein $\\mathrm{Re}\\,\\lambda > 0$: instabil. Rein imaginär: keine eindeutige Aussage.' },
      { topic: 'beispiele4', front: 'Eigenwerte des Volterra-Lotka-Systems im nichttrivialen Gleichgewicht?', back: '$\\lambda = \\pm i\\sqrt{\\alpha\\gamma}$, grenzstabil (Zentrum).' }
    ],
    multi: [
      { topic: 'linearisierung', q: 'Welche Aussagen zur Linearisierung stimmen?', right: ['Die Lösung gilt nur nahe am Gleichgewicht', 'Für jedes Gleichgewicht erhält man im Allgemeinen ein anderes System', 'Glieder ab 2. Ordnung werden vernachlässigt'], wrong: ['Das System wird global für den ganzen Zustandsraum linearisiert', 'Nur linearisierte DGL sind analytisch lösbar', 'Die Jacobi-Matrix ist überall gleich'] },
      { topic: 'eigenwerte', q: 'Welche Eigenwertpaare gehören zu einem <b>instabilen</b> Gleichgewicht?', right: ['$\\lambda = 1,\\ -2$', '$\\lambda = 0{,}5 \\pm 3i$', '$\\lambda = 2,\\ 3$'], wrong: ['$\\lambda = -1,\\ -2$', '$\\lambda = -0{,}5 \\pm 3i$', '$\\lambda = -3,\\ -0{,}1$'] }
    ],
    statements: [
      { topic: 'linearisierung', text: 'Bei der Linearisierung wird das System global für den gesamten Zustandsraum linearisiert.', correct: false, why: 'Nur lokal um ein Gleichgewicht.' },
      { topic: 'linearisierung', text: 'Die Lösung der linearisierten DGL gilt nur in unmittelbarer Umgebung des Gleichgewichtspunkts.', correct: true },
      { topic: 'linearisierung', text: 'Die linearisierte DGL ist im Allgemeinen für jeden Gleichgewichtspunkt anders.', correct: true },
      { topic: 'linearisierung', text: 'Nur linearisierte Differentialgleichungen sind analytisch lösbar.', correct: false, why: 'Manche nichtlineare DGL sind ebenfalls analytisch lösbar.' },
      { topic: 'eigenwerte', text: 'Ein Gleichgewicht mit einem Eigenwert mit positivem Realteil ist instabil.', correct: true },
      { topic: 'eigenwerte', text: 'Rein imaginäre Eigenwerte bedeuten asymptotische Stabilität.', correct: false, why: 'Grenzstabil, keine eindeutige Aussage.' },
      { topic: 'eigenwerte', text: 'Ist $\\det(\\mathbf J) < 0$, liegt ein Sattelpunkt vor.', correct: true },
      { topic: 'beispiele4', text: 'Beim gedämpften linearen EMS mit $D > 0$ ist die Ruhelage stets stabil.', correct: true },
      { topic: 'jacobi', text: 'Man setzt den Gleichgewichtspunkt ein, bevor man ableitet.', correct: false, why: 'Erst ableiten, dann einsetzen.' }
    ],
    mcq: [
      { topic: 'eigenwerte', q: 'Eigenwerte $\\lambda_1 = 1$, $\\lambda_2 = -2$. Was liegt vor?', options: ['Instabiler Sattelpunkt', 'Stabiler Knoten', 'Zentrum', 'Stabiler Strudel'] }
    ]
  },
  /* ===================================================================== */
  {
    id: 5, vorlesung: 'Vorlesung 5', title: 'Physikalisches Pendel und Fourierreihen-Approximation',
    world: 'Pendelturm', icon: '🕰️', boss: 'Der Uhrwerk-Golem', bossIcon: '⚙️',
    summary: 'Physikalisches Pendel, Linearisierung sin φ ≈ φ, amplitudenabhängige Periodendauer, FFT, Fourierreihen-Ansatz mit Residuum und Koeffizientenvergleich.',
    topics: [
      { id: 'pendel', name: 'Physikalisches Pendel', summary: '$\\Theta_A\\ddot\\varphi + \\bar M\\sin\\varphi = 0$, linearisiert $\\omega^2 = \\bar M/\\Theta_A$.' },
      { id: 'nl_effekte', name: 'Nichtlineare Effekte', summary: 'Periodendauer hängt von der Auslenkung ab, höhere Harmonische im Spektrum.' },
      { id: 'fourier', name: 'Fourier Ansatz und Residuum', summary: '$\\tilde x = A_0 + \\sum(A_n\\cos n\\tau + B_n\\sin n\\tau)$, $\\tau = \\omega t$, Residuum zu null machen.' },
      { id: 'pendel_fourier', name: 'Pendel mit Fourier-Approximation', summary: '$\\omega^2 = \\alpha - \\tfrac34\\beta A_1^2$: die Frequenz sinkt mit der Amplitude.' }
    ],
    nudges: {
      pendel: 'Welche Rolle spielt das Trägheitsmoment, welche das Rückstellmoment? Was wird aus $\\sin\\varphi$ bei kleinen Winkeln?',
      nl_effekte: 'Was passiert mit der Rückstellkraft des Pendels bei großen Winkeln im Vergleich zu $\\varphi$? Ist sie größer oder kleiner?',
      fourier: 'Welche Integrale über eine Periode verschwinden? Nutze die Orthogonalität von $\\sin$ und $\\cos$.',
      pendel_fourier: 'Setze $\\tilde\\varphi = A_1\\cos\\tau$ ein und vergleiche nur die Koeffizienten vor $\\cos\\tau$.'
    },
    lessons: {
      pendel: '<p>Ein <b>physikalisches Pendel</b> dreht sich um den Punkt $A$. Drallsatz:</p>$$\\Theta_A\\ddot\\varphi + \\bar M\\sin\\varphi = 0$$' +
        '<ul><li>$\\Theta_A$: Trägheitsmoment um $A$ (Steiner beachten)</li><li>$\\bar M\\sin\\varphi$: Rückstellmoment durch das Gewicht</li></ul>' +
        '<p>Taylorreihe $\\sin\\varphi \\approx \\varphi - \\frac{\\varphi^3}{6} + \\frac{\\varphi^5}{120}$. Linearisiert ($\\sin\\varphi \\approx \\varphi$):</p>$$\\omega^2 = \\frac{\\bar M}{\\Theta_A}, \\qquad T = 2\\pi\\sqrt{\\frac{\\Theta_A}{\\bar M}}$$' +
        '<p class="muted">Vorlesungsbeispiel: $\\Theta_A = 2{,}202\\,\\text{kgm}^2$, $\\bar M = 22{,}44\\,\\text{Nm}$ → $T = 1{,}968\\,\\text{s}$. Mathematisches Pendel: $T = 2\\pi\\sqrt{l/g}$.</p>',
      nl_effekte: '<p>Bei großen Auslenkungen ist $\\sin\\varphi < \\varphi$: die Rückstellung ist schwächer als linear, das Pendel wird langsamer.</p>' +
        '<ul><li>Die <b>Periodendauer wächst</b> mit der Anfangsauslenkung (bei fast $180°$ sehr stark)</li><li>Im Spektrum (FFT) tauchen <b>höhere Harmonische</b> auf ($3\\omega$, $5\\omega$, …)</li></ul>' +
        '<p>Die Linearisierung kann diese Effekte grundsätzlich nicht beschreiben.</p>',
      fourier: '<p>Idee: Man nimmt an, dass es eine periodische Lösung gibt, und setzt sie als abbrechende Fourierreihe an:</p>$$\\tilde x(\\tau) = A_0 + \\sum_{n=1}^N \\left(A_n\\cos n\\tau + B_n\\sin n\\tau\\right),\\quad \\tau = \\omega t$$' +
        '<p>Zeittransformation: $\\dot x = \\omega x\'$, $\\ddot x = \\omega^2 x\'\'$. Bei autonomen Gleichungen darf man $B_1 = 0$ setzen (Phasenverschiebung).</p>' +
        '<p>Eingesetzt bleibt ein <b>Residuum</b> $R(\\tau)$. Man fordert, dass dessen Fourierkoeffizienten verschwinden:</p>$$a_0 = \\frac{1}{2\\pi}\\int_0^{2\\pi}R\\,d\\tau = 0,\\quad a_n = \\frac1\\pi\\int_0^{2\\pi}R\\cos n\\tau\\,d\\tau = 0,\\quad b_n = 0$$' +
        '<p>Wegen der Orthogonalität ist das ein <b>Koeffizientenvergleich</b>. Hilfsformeln: $\\cos^2\\tau = \\tfrac12(1 + \\cos 2\\tau)$, $\\cos^3\\tau = \\tfrac14(3\\cos\\tau + \\cos 3\\tau)$.</p>',
      pendel_fourier: '<p>Pendel mit kubischem Glied: $\\omega^2\\varphi\'\' + \\alpha\\varphi - \\beta\\varphi^3 = 0$ mit $\\alpha = \\bar M/\\Theta_A$, $\\beta = \\alpha/6$.</p>' +
        '<p>Ansatz $\\tilde\\varphi = A_0 + A_1\\cos\\tau$. Koeffizientenvergleich vor $\\cos\\tau$ (mit $A_0 = 0$):</p>$$\\omega^2 = \\alpha - \\tfrac34\\beta A_1^2 = \\alpha\\left(1 - \\frac{A_1^2}{8}\\right)$$' +
        '<p>Die Frequenz sinkt, die Periodendauer $T = 2\\pi/\\omega$ steigt mit der Amplitude $A_1$ (in rad). Weitere Lösungen $A_0 = \\pm\\sqrt{\\alpha/\\beta} = \\pm 2{,}45$ sind Artefakte der abgebrochenen Taylorreihe (richtig wäre $\\pm\\pi$).</p>'
    },
    formulas: [
      { topic: 'pendel', name: 'Pendelgleichung', tex: '\\Theta_A\\ddot\\varphi + \\bar M\\sin\\varphi = 0' },
      { topic: 'pendel', name: 'Taylorreihe Sinus', tex: '\\sin\\varphi \\approx \\varphi - \\frac{\\varphi^3}{6} + \\frac{\\varphi^5}{120} - \\dots' },
      { topic: 'pendel', name: 'Linearisiert', tex: '\\omega^2 = \\frac{\\bar M}{\\Theta_A},\\quad T = 2\\pi\\sqrt{\\frac{\\Theta_A}{\\bar M}}' },
      { topic: 'fourier', name: 'Fourier Ansatz', tex: '\\tilde x(\\tau) = A_0 + \\sum_{n=1}^{N}\\left(A_n\\cos n\\tau + B_n\\sin n\\tau\\right),\\quad \\tau = \\omega t' },
      { topic: 'fourier', name: 'Zeittransformation', tex: '\\dot x = \\omega x\',\\quad \\ddot x = \\omega^2 x\'\'' },
      { topic: 'fourier', name: 'Koeffizienten', tex: 'a_0 = \\frac{1}{2\\pi}\\int_0^{2\\pi}R\\,d\\tau,\\quad a_n = \\frac1\\pi\\int_0^{2\\pi}R\\cos n\\tau\\,d\\tau' },
      { topic: 'fourier', name: 'Hilfsformeln', tex: '\\cos^2\\tau = \\tfrac12(1+\\cos 2\\tau),\\quad \\cos^3\\tau = \\tfrac14(3\\cos\\tau + \\cos 3\\tau)' },
      { topic: 'pendel_fourier', name: 'Pendel Näherung', tex: '\\omega^2 = \\alpha - \\tfrac34\\beta A_1^2 = \\frac{\\bar M}{\\Theta_A}\\left(1 - \\frac{A_1^2}{8}\\right)' }
    ],
    cards: [
      { topic: 'pendel', front: 'Linearisierte Pendelgleichung und Periodendauer?', back: '$\\sin\\varphi \\approx \\varphi$: $\\omega^2 = \\bar M/\\Theta_A$, $T = 2\\pi\\sqrt{\\Theta_A/\\bar M}$.' },
      { topic: 'nl_effekte', front: 'Welche nichtlinearen Effekte zeigt das Pendel?', back: 'Amplitudenabhängige Periodendauer (wird größer) und höhere Harmonische im Spektrum.' },
      { topic: 'fourier', front: 'Wie bestimmt man die Fourier Koeffizienten der Näherung?', back: 'Ansatz einsetzen, Residuum $R(\\tau)$ bilden, dessen Koeffizienten $a_0, a_n, b_n$ null setzen (Koeffizientenvergleich).' },
      { topic: 'pendel_fourier', front: 'Ergebnis der Fourier-Näherung für das Pendel?', back: '$\\omega^2 = \\alpha(1 - A_1^2/8)$: Frequenz sinkt mit der Amplitude.' }
    ],
    multi: [
      { topic: 'nl_effekte', q: 'Was passiert beim physikalischen Pendel mit großer Auslenkung?', right: ['Die Periodendauer wird größer', 'Höhere Harmonische tauchen im Spektrum auf', 'Die Linearisierung beschreibt das Verhalten nicht mehr'], wrong: ['Die Periodendauer bleibt konstant', 'Die Frequenz steigt', 'Das Spektrum hat nur eine einzige Linie'] },
      { topic: 'fourier', q: 'Welche Integrale über $[0, 2\\pi]$ sind null?', right: ['$\\int\\cos\\tau\\,d\\tau$', '$\\int\\sin\\tau\\cos\\tau\\,d\\tau$', '$\\int\\cos\\tau\\cos 2\\tau\\,d\\tau$'], wrong: ['$\\int\\cos^2\\tau\\,d\\tau$', '$\\int 1\\,d\\tau$', '$\\int\\sin^2\\tau\\,d\\tau$'] }
    ],
    statements: [
      { topic: 'nl_effekte', text: 'Die Periodendauer des physikalischen Pendels ist unabhängig von der Anfangsauslenkung.', correct: false, why: 'Sie wächst mit der Auslenkung.' },
      { topic: 'nl_effekte', text: 'Bei großen Auslenkungen treten im Spektrum höhere Harmonische auf.', correct: true },
      { topic: 'fourier', text: 'Durch den Fourier Ansatz ist die DGL im Allgemeinen exakt erfüllt.', correct: false, why: 'Es bleibt ein Residuum.' },
      { topic: 'fourier', text: 'Das Gleichungssystem für die Fourier Koeffizienten ist im Allgemeinen nichtlinear.', correct: true },
      { topic: 'fourier', text: 'Bei autonomen Gleichungen darf man $B_1 = 0$ setzen.', correct: true },
      { topic: 'pendel_fourier', text: 'Die Gleichgewichtslagen $\\pm 2{,}45$ aus der Fourier-Näherung sind exakt.', correct: false, why: 'Richtig wäre $\\pm\\pi$, Fehler durch die abgebrochene Taylorreihe.' },
      { topic: 'pendel', text: 'Beim mathematischen Pendel gilt $T = 2\\pi\\sqrt{l/g}$.', correct: true }
    ],
    mcq: [
      { topic: 'fourier', q: 'Welche Zeittransformation wird bei der Fourier-Approximation verwendet?', options: ['$\\tau = \\omega t$', '$\\tau = t/\\omega^2$', '$\\tau = e^{\\omega t}$', '$\\tau = t - T$'] }
    ]
  },
  /* ===================================================================== */
  {
    id: 6, vorlesung: 'Vorlesung 6', title: 'Grenzzykel',
    world: 'Zyklensumpf', icon: '🌀', boss: 'Die Rayleigh-Hydra', bossIcon: '🐍',
    summary: 'Stabilität des gedämpften EMS, Rayleigh DGL, Grenzzykel als periodische Lösung mit ausgeglichener Energiebilanz, Fourier-Approximation von Grenzzykeln, stabile und instabile Grenzzykel.',
    topics: [
      { id: 'stab_ems', name: 'Stabilität und Energie', summary: '$D > 0$ stabil (gibt Energie ab), $D < 0$ instabil (nimmt Energie auf). Konservativ, passiv, aktiv.' },
      { id: 'rayleigh', name: 'Rayleigh DGL', summary: '$\\ddot x - 2D(1 - a^2\\dot x^2)\\dot x + x = 0$: Energieeintrag für $|\\dot x| < 1/a$.' },
      { id: 'grenzzykel', name: 'Grenzzykel', summary: 'Isolierte periodische Lösung mit ausgeglichener Energiebilanz. Nur bei nichtlinearen Systemen.' },
      { id: 'gz_stab', name: 'Stabilität von Grenzzykeln', summary: 'Mehrere Grenzzykel möglich, stabile und instabile wechseln sich ab.' }
    ],
    nudges: {
      stab_ems: 'Wohin fließt die Energie, wenn der Dämpfungsterm mit $+\\dot x$ bremst, und wohin, wenn er antreibt?',
      rayleigh: 'Wann ist der Faktor $(1 - a^2\\dot x^2)$ positiv, wann negativ? Was bedeutet ein positiver Faktor vor $-\\dot x$?',
      grenzzykel: 'Auf dem Grenzzykel heben sich Energieeintrag und Energieabgabe über eine Periode genau auf.',
      gz_stab: 'Wenn innerhalb Energie hinzukommt und außerhalb verloren geht, wohin laufen benachbarte Bahnen?'
    },
    lessons: {
      stab_ems: '<p>Linearer Schwinger $\\ddot x + 2D\\dot x + x = 0$: $\\lambda = -D \\pm \\sqrt{D^2 - 1}$.</p><ul><li>$D > 0$: stabil, das System <b>gibt Energie ab</b></li><li>$D < 0$: instabil, das System <b>nimmt Energie auf</b></li></ul>' +
        '<p>Energieklassen von Schwingern:</p><ul><li><b>Konservativ</b>: kein Austausch mit der Umgebung</li><li><b>Passiv</b> (gedämpft, dissipativ): verliert Energie</li><li><b>Aktiv</b> (selbsterregt): das System steuert selbst den Energiefluss aus einem Reservoir</li></ul>',
      rayleigh: '<p>Die <b>Rayleigh DGL</b> hat eine Dämpfung, die von der Geschwindigkeit abhängt:</p>$$\\ddot x - 2D\\left(1 - a^2\\dot x^2\\right)\\dot x + x = 0$$' +
        '<ul><li>$|\\dot x| < 1/a$: Faktor positiv, negative Dämpfung, <b>Energieeintrag</b></li><li>$|\\dot x| > 1/a$: <b>Energieabgabe</b></li></ul>' +
        '<p>Kleine Schwingungen wachsen, große werden gebremst. Fourier-Näherung $x = A\\cos\\tau$ liefert $\\omega = 1$ und</p>$$A = \\frac{2}{\\sqrt3\\,a}$$',
      grenzzykel: '<p>Ein <b>Grenzzykel</b> ist eine isolierte, geschlossene Kurve im Phasenportrait: eine periodische Lösung, bei der sich <b>Energieaufnahme und Energieabgabe über eine Periode ausgleichen</b>.</p>' +
        '<ul><li>Gibt es <b>nur bei nichtlinearen</b> Systemen (lineare haben Kurvenscharen, keine isolierten Bahnen)</li><li>Typisch für <b>selbsterregte</b>, autonome Systeme: der Energiefluss hängt vom Zustand ab</li><li>Ein stabiler Grenzzykel zieht alle Bahnen in seiner Umgebung an, egal wo sie starten</li></ul>' +
        '<p class="muted">Van der Pol $\\ddot x + (x^2 - 1)\\dot x + x = 0$: der Term $(x^2-1)\\dot x$ ist für $|x| < 1$ anfachend. Grenzzykel mit $A \\approx 2$.</p>',
      gz_stab: '<p>Allgemein $\\ddot x + g(x, \\dot x)\\dot x + x = 0$. Je nach Vorzeichen von $g$ in verschiedenen Abständen vom Ursprung kann es <b>mehrere Grenzzykel</b> geben. Stabile und instabile <b>wechseln sich ab</b>.</p>' +
        '<p>Beispiel $\\ddot x - \\varepsilon(1 - a x^2 + b x^4 - c x^6)\\dot x + x = 0$ mit $a = 12$, $b = 8$, $c = 1$: Amplitudenbedingung</p>$$1 - \\frac{aA^2}{4} + \\frac{bA^4}{8} - \\frac{5cA^6}{64} = 0$$<p>Lösungen: $A = 0$ (instabil), $0{,}62$ (stabil), $2{,}00$ (instabil), $2{,}90$ (stabil).</p>'
    },
    formulas: [
      { topic: 'stab_ems', name: 'EMS Eigenwerte', tex: '\\ddot x + 2D\\dot x + x = 0 \\;\\Rightarrow\\; \\lambda = -D \\pm \\sqrt{D^2-1}' },
      { topic: 'rayleigh', name: 'Rayleigh DGL', tex: '\\ddot x - 2D\\left(1 - a^2\\dot x^2\\right)\\dot x + x = 0' },
      { topic: 'grenzzykel', name: 'Amplitude Grenzzykel (Rayleigh)', tex: 'x = A\\cos\\tau,\\quad \\omega = 1,\\quad A = \\frac{2}{\\sqrt3\\,a}' },
      { topic: 'grenzzykel', name: 'Van der Pol', tex: '\\ddot x - \\delta(1 - x^2)\\dot x + x = 0 \\;\\Rightarrow\\; A \\approx 2' },
      { topic: 'gz_stab', name: 'Mehrere Grenzzykel', tex: '\\ddot x - \\varepsilon\\left(1 - a x^2 + b x^4 - c x^6\\right)\\dot x + x = 0' },
      { topic: 'gz_stab', name: 'Amplitudenbedingung', tex: '0 = A_1\\left(1 - \\frac{aA_1^2}{4} + \\frac{bA_1^4}{8} - \\frac{5cA_1^6}{64}\\right)' }
    ],
    cards: [
      { topic: 'grenzzykel', front: 'Was ist ein Grenzzykel?', back: 'Eine isolierte periodische Lösung (geschlossene Kurve), bei der sich Energieaufnahme und -abgabe über eine Periode ausgleichen. Nur bei nichtlinearen Systemen.' },
      { topic: 'rayleigh', front: 'Wo nimmt der Rayleigh Schwinger Energie auf?', back: 'Für $|\\dot x| < 1/a$ (negative Dämpfung), für $|\\dot x| > 1/a$ gibt er Energie ab.' },
      { topic: 'gz_stab', front: 'Wie liegen stabile und instabile Grenzzykel zueinander?', back: 'Sie wechseln sich ab.' },
      { topic: 'stab_ems', front: 'Welche drei Energieklassen von Schwingern gibt es?', back: 'Konservativ, passiv (dissipativ), aktiv (selbsterregt).' }
    ],
    multi: [
      { topic: 'grenzzykel', q: 'Welche Aussagen zu Grenzzykeln stimmen?', right: ['Grenzzykel sind geschlossene Kurven im Phasenportrait', 'Ein System kann mehrere Grenzzykel haben', 'Sie treten nur bei nichtlinearen Systemen auf'], wrong: ['Grenzzykel gibt es auch bei linearen Systemen', 'Freie passive dissipative Systeme können Grenzzykel haben', 'Ein Grenzzykel hängt von der Anfangsbedingung ab wie eine Ellipsenschar'] },
      { topic: 'stab_ems', q: 'Welche Systeme sind selbsterregt (aktiv)?', right: ['Rayleigh Schwinger', 'Van der Pol Schwinger', 'Reibschwinger auf laufendem Band'], wrong: ['Ungedämpfter linearer Schwinger', 'Gedämpfter linearer Schwinger mit $D > 0$', 'Freies Pendel ohne Antrieb'] }
    ],
    statements: [
      { topic: 'grenzzykel', text: 'Grenzzykel können bei linearen und nichtlinearen DGL auftreten.', correct: false, why: 'Nur bei nichtlinearen.' },
      { topic: 'grenzzykel', text: 'Grenzzykel können bei freien passiven dissipativen Systemen auftreten.', correct: false, why: 'Dort geht nur Energie verloren.' },
      { topic: 'gz_stab', text: 'Ein System kann mehrere Grenzzykel besitzen.', correct: true },
      { topic: 'grenzzykel', text: 'Grenzzykel sind im Phasenportrait geschlossene Kurven.', correct: true },
      { topic: 'rayleigh', text: 'Beim Rayleigh Schwinger endet jede Lösung außer der Ruhelage im Grenzzykel.', correct: true },
      { topic: 'stab_ems', text: 'Ein linearer EMS mit $D < 0$ nimmt Energie auf und ist instabil.', correct: true },
      { topic: 'rayleigh', text: 'Beim Rayleigh Schwinger wird für $|\\dot x| < 1/a$ Energie abgegeben.', correct: false, why: 'Dort wird Energie eingetragen.' }
    ],
    mcq: [
      { topic: 'rayleigh', q: 'Welche Amplitude hat der Grenzzykel der Rayleigh DGL in erster Näherung?', options: ['$A = \\frac{2}{\\sqrt3\\,a}$', '$A = 2$', '$A = \\frac{\\sqrt3\\,a}{2}$', '$A = 1/a$'] }
    ]
  },
  /* ===================================================================== */
  {
    id: 7, vorlesung: 'Vorlesung 7', title: 'Reibinduzierte Schwingungen',
    world: 'Reibschlucht', icon: '🔥', boss: 'Der Stick-Slip-Drache', bossIcon: '🐉',
    summary: 'Reibschwinger auf laufendem Band mit Coulomb Reibung (Haften/Gleiten, Stick-Slip Grenzzykel), fallende Reibkennlinie mit Jacobi-Analyse, Modenkopplung im Hamabe Modell.',
    topics: [
      { id: 'reibschwinger', name: 'Reibschwinger Coulomb', summary: 'Gleiten: $m\\ddot x + c x + R_G\\,\\mathrm{sign}(\\dot x - v) = 0$. Haften: $\\dot x = v$, solange $|c x| < H$.' },
      { id: 'stickslip', name: 'Stick-Slip Grenzzykel', summary: 'Ellipsen um $\\pm R_G/c$, Haftgerade bei $x_2 = v$. Periodisches Haften und Gleiten.' },
      { id: 'fallend', name: 'Fallende Reibkennlinie', summary: 'Instabil, wenn $\\partial R/\\partial x_2 < -b$: die fallende Kennlinie wirkt wie negative Dämpfung.' },
      { id: 'hamabe', name: 'Modenkopplung (Hamabe)', summary: 'Reibung koppelt zwei Moden unsymmetrisch. Ab einem kritischen $\\mu$ komplexe Eigenwerte mit positivem Realteil.' }
    ],
    nudges: {
      reibschwinger: 'Ist die Masse schneller oder langsamer als das Band? Danach richtet sich das Vorzeichen der Reibkraft.',
      stickslip: 'Wo liegt der Mittelpunkt der Ellipse, wenn die Reibkraft konstant ist? Denk an eine verschobene Ruhelage.',
      fallend: 'Eine Kennlinie, die mit wachsender Geschwindigkeit fällt, wirkt wie eine Dämpfung mit welchem Vorzeichen?',
      hamabe: 'Wann wird der Ausdruck unter der Wurzel negativ? Dann werden aus reellen $\\lambda^2$ komplexe.'
    },
    lessons: {
      reibschwinger: '<p>Eine Masse an einer Feder liegt auf einem Band, das mit $v$ läuft. Coulomb Reibung mit Gleitkraft $R_G$ und Haftgrenze $H$:</p>$$\\text{Gleiten: } m\\ddot x + c\\,x + R_G\\,\\mathrm{sign}(\\dot x - v) = 0$$' +
        '<ul><li><b>Haften:</b> $\\dot x = v$, die Masse fährt mit dem Band mit, solange die Federkraft $|c\\,x| < H$ bleibt</li><li>Ist die Masse langsamer als das Band ($\\dot x < v$), zieht die Reibung sie nach vorne: $-R_G\\,\\mathrm{sign}(\\dot x - v) = +R_G$</li><li>Gleichgewicht beim Gleiten: $x_G = R_G/c$</li></ul>' +
        '<p class="muted">Mit $R_G = \\mu_G m g$, $H = \\mu_H m g$. Vorlesung: $m = 2$, $c = 2$, $R_G = 3$, $H = 6$ → $x_G = 1{,}5$.</p>',
      stickslip: '<p>Beim Gleiten ist die Reibkraft konstant, die Bewegung ist eine verschobene harmonische Schwingung:</p>$$\\left(\\frac{x_2}{\\omega}\\right)^2 + \\left(x_1 \\mp \\frac{R_G}{c}\\right)^2 = C$$' +
        '<ul><li>Für $\\dot x < v$: Ellipsen um $(+R_G/c, 0)$</li><li>Für $\\dot x > v$: Ellipsen um $(-R_G/c, 0)$</li><li>Auf der Geraden $x_2 = v$ wechselt die DGL (Schalter), dort kann die Masse haften</li></ul>' +
        '<p><b>Stick-Slip:</b> Die Masse haftet und wird mitgenommen, bis $c\\,x = H$, dann reißt sie los, gleitet auf einer Ellipse zurück und haftet wieder. Das ist ein <b>Grenzzykel</b> (Knarren einer Tür, Quietschen).</p>',
      fallend: '<p>Hängt die Reibkraft von der Relativgeschwindigkeit ab, $R(v_{rel})$ mit $v_{rel} = \\dot x - v$, wird um das Gleichgewicht linearisiert:</p>$$\\mathbf J = \\begin{pmatrix}0 & 1\\\\ -\\frac{c}{m} & A\\end{pmatrix},\\quad A = -\\frac{b}{m} - \\frac{1}{m}\\left.\\frac{\\partial R}{\\partial x_2}\\right|_{v_{rel} = -v}$$' +
        '<p>Eigenwerte $\\lambda = \\frac{A}{2} \\pm \\sqrt{\\frac{A^2}{4} - \\frac{c}{m}}$. Positiver Realteil, wenn $A > 0$, also wenn</p>$$\\left.\\frac{\\partial R}{\\partial x_2}\\right| < -b$$' +
        '<p>Eine <b>fallende Kennlinie</b> wirkt wie negative Dämpfung. Ist sie steiler als die Dämpfung $b$ ausgleichen kann, klingt die Schwingung auf, bis ein Grenzzykel erreicht ist.</p>',
      hamabe: '<p>Beim Modell von Hamabe koppelt die Reibkraft $\\mu N$ zwei Bewegungsrichtungen. Die Steifigkeitsmatrix wird <b>unsymmetrisch</b>:</p>$$\\begin{pmatrix}K_{11} & -k + \\mu q\\\\ -k & K_{22}\\end{pmatrix}$$' +
        '<p>Mit $\\mathbf x = \\mathbf x_0 e^{\\lambda t}$ und ohne Dämpfung: $\\lambda^4 + (K_{11} + K_{22})\\lambda^2 + K_{11}K_{22} - k^2 + k\\mu q = 0$, also</p>$$\\lambda^2 = -\\frac{K_{11} + K_{22}}{2} \\pm \\sqrt{\\frac{(K_{11} + K_{22})^2}{4} - K_{11}K_{22} + k^2 - k\\mu q}$$' +
        '<p>Solange die Wurzel reell ist: vier rein imaginäre Eigenwerte. Wird sie negativ, sind die $\\lambda$ komplex, zwei davon mit positivem Realteil: <b>Modenkopplungs-Instabilität</b>, auch ohne fallende Kennlinie. Vorlesung: $\\mu_{krit} = 0{,}4525$.</p>'
    },
    formulas: [
      { topic: 'reibschwinger', name: 'Gleiten', tex: 'm\\ddot x + c\\,x + R_G\\,\\operatorname{sign}(\\dot x - v) = 0' },
      { topic: 'reibschwinger', name: 'Haften', tex: '\\dot x = v,\\quad |c\\,x| < H' },
      { topic: 'stickslip', name: 'Phasenkurven (ẋ < v)', tex: '\\left(\\frac{x_2}{\\omega}\\right)^2 + \\left(x_1 - \\frac{R_G}{c}\\right)^2 = C_1' },
      { topic: 'stickslip', name: 'Phasenkurven (ẋ > v)', tex: '\\left(\\frac{x_2}{\\omega}\\right)^2 + \\left(x_1 + \\frac{R_G}{c}\\right)^2 = C_2' },
      { topic: 'fallend', name: 'Jacobi fallende Kennlinie', tex: '\\mathbf J = \\begin{pmatrix}0 & 1\\\\ -\\frac{c}{m} & A\\end{pmatrix},\\quad A = -\\frac{b}{m} - \\frac1m\\left.\\frac{\\partial R}{\\partial x_2}\\right|_{v_{rel}=-v}' },
      { topic: 'fallend', name: 'Eigenwerte', tex: '\\lambda_{1,2} = \\frac A2 \\pm \\sqrt{\\frac{A^2}{4} - \\frac cm}' },
      { topic: 'hamabe', name: 'Hamabe', tex: '\\lambda^2 = -\\frac{K_{11}+K_{22}}{2} \\pm \\sqrt{\\frac{(K_{11}+K_{22})^2}{4} - K_{11}K_{22} + k^2 - k\\mu q}' },
      { topic: 'hamabe', name: 'Vorlesungsbeispiel', tex: '\\lambda_{1,2}^2 = -\\frac{41}{2} \\pm \\sqrt{45{,}25 - 100\\mu},\\quad \\mu_{krit} = 0{,}4525' }
    ],
    cards: [
      { topic: 'reibschwinger', front: 'Wann haftet der Reibschwinger auf dem Band?', back: 'Wenn $\\dot x = v$ und die Federkraft die Haftkraft nicht überschreitet: $|c\\,x| < H$.' },
      { topic: 'stickslip', front: 'Wie sehen die Phasenkurven des Coulomb Reibschwingers aus?', back: 'Ellipsen um $(R_G/c, 0)$ für $\\dot x < v$ und um $(-R_G/c, 0)$ für $\\dot x > v$. Stick-Slip: Grenzzykel aus Haftstück und Ellipsenbogen.' },
      { topic: 'fallend', front: 'Warum kann eine fallende Reibkennlinie instabil machen?', back: 'Sie wirkt wie negative Dämpfung. Ist $\\partial R/\\partial x_2 < -b$, wird $A > 0$ und die Schwingung klingt auf.' },
      { topic: 'hamabe', front: 'Was ist Modenkopplung?', back: 'Reibung koppelt zwei Freiheitsgrade unsymmetrisch. Ab einem kritischen $\\mu$ werden die Eigenwerte komplex mit positivem Realteil.' }
    ],
    multi: [
      { topic: 'stickslip', q: 'Was gehört zum Stick-Slip Grenzzykel?', right: ['Ein Haftstück entlang $x_2 = v$', 'Ein Gleitstück auf einer Ellipse um $R_G/c$', 'Losreißen, wenn $c\\,x = H$'], wrong: ['Eine Ellipse um den Ursprung', 'Haften bei $x_2 = 0$', 'Losreißen, wenn $c\\,x = R_G$'] },
      { topic: 'hamabe', q: 'Was gilt beim Hamabe Modell?', right: ['Die Steifigkeitsmatrix ist unsymmetrisch', 'Unterhalb von $\\mu_{krit}$ sind alle Eigenwerte rein imaginär', 'Die Instabilität braucht keine fallende Kennlinie'], wrong: ['Das System ist für jedes $\\mu$ stabil', 'Instabil schon für sehr kleine $\\mu$', 'Die Reibung wirkt nur als Dämpfung'] }
    ],
    statements: [
      { topic: 'stickslip', text: 'Das Knarren einer Tür lässt sich mit Stick-Slip erklären.', correct: true },
      { topic: 'fallend', text: 'Eine fallende Reibkennlinie kann wie negative Dämpfung wirken.', correct: true },
      { topic: 'hamabe', text: 'Im Hamabe Modell wird das System für $\\mu < 0{,}4525$ instabil.', correct: false, why: 'Instabil oberhalb von $\\mu = 0{,}4525$.' },
      { topic: 'reibschwinger', text: 'Beim Haften gilt $\\dot x = v$.', correct: true },
      { topic: 'reibschwinger', text: 'Beim Gleiten mit $\\dot x < v$ liegt die Gleichgewichtslage bei $x = -R_G/c$.', correct: false, why: 'Bei $+R_G/c$: das Band zieht die Masse nach vorne.' },
      { topic: 'fallend', text: 'Mit genug viskoser Dämpfung $b$ kann man die Instabilität durch die fallende Kennlinie verhindern.', correct: true }
    ],
    mcq: [
      { topic: 'stickslip', q: 'Um welchen Mittelpunkt liegen die Gleit-Ellipsen für $\\dot x < v$?', options: ['$(R_G/c,\\ 0)$', '$(-R_G/c,\\ 0)$', '$(0,\\ v)$', '$(H/c,\\ v)$'] }
    ]
  },
  /* ===================================================================== */
  {
    id: 8, vorlesung: 'Vorlesung 8', title: 'Lineare Schwingungen mit periodischen Koeffizienten',
    world: 'Mathieu-Zitadelle', icon: '🏰', boss: 'Der Parameter-Phantom', bossIcon: '👻',
    summary: 'Hillsche und Mathieusche DGL, Stabilitätskarte, zwangserregtes Pendel, periodischer Reibwert, Stabilität des van der Pol Grenzzykels, Eliminierung des Dämpfungsterms.',
    topics: [
      { id: 'hill_mathieu', name: 'Hill und Mathieu', summary: '$\\ddot y + (\\lambda + \\Phi(t))y = 0$. Hill: $\\Phi$ periodisch. Mathieu: $\\Phi = \\gamma\\cos t$.' },
      { id: 'stabkarte', name: 'Stabilitätskarte', summary: 'Instabile Zungen bei $\\lambda \\approx n^2/4$, stabile Bereiche sogar für $\\lambda < 0$.' },
      { id: 'beispiele8', name: 'Beispiele', summary: 'Zwangserregtes Pendel, periodischer Reibwert, Stabilität des van der Pol Grenzzykels.' },
      { id: 'elimination', name: 'Eliminierung des Dämpfungsterms', summary: '$x = y\\,e^{-\\frac12\\int p_1}$ führt auf $\\ddot y + (p_2 - \\tfrac12\\dot p_1 - \\tfrac14 p_1^2)y = 0$.' }
    ],
    nudges: {
      hill_mathieu: 'Ist der zeitabhängige Teil beliebig periodisch oder genau eine Kosinusschwingung?',
      stabkarte: 'Liegt der Punkt in einer der Zungen um $\\lambda = 1/4$ oder $\\lambda = 1$, oder unterhalb der Kurve $\\lambda = -\\gamma^2/2$?',
      beispiele8: 'Bring die Gleichung auf die Form $\\ddot x + (\\lambda + \\gamma\\cos\\tau)x = 0$. Welche Größe gehört zu $\\lambda$, welche zu $\\gamma$?',
      elimination: 'Leite $x = y\\,A(t)$ zweimal ab und sorge dafür, dass der $\\dot y$ Term verschwindet.'
    },
    lessons: {
      hill_mathieu: '<p>Lineare Schwingungen mit <b>zeitabhängiger Steifigkeit</b>:</p>$$\\ddot y + \\left(\\lambda + \\Phi(t)\\right)y = 0$$' +
        '<ul><li><b>Hillsche DGL:</b> $\\Phi(t + T) = \\Phi(t)$ beliebig periodisch</li><li><b>Mathieusche DGL:</b> $\\Phi = \\gamma\\cos t$, also $\\ddot x + (\\lambda + \\gamma\\cos t)x = 0$</li></ul>' +
        '<p>Die Gleichungen sind <b>linear</b>, aber der Ansatz $e^{\\lambda t}$ funktioniert nicht, weil die Koeffizienten von der Zeit abhängen. Stabilität ist nicht einfach ablesbar. Man spricht von <b>parametererregten Schwingungen</b> (Beispiel: Schaukeln durch Aufstehen und Hinsetzen).</p>',
      stabkarte: '<p>Die <b>Stabilitätskarte</b> der Mathieu DGL zeigt in der $(\\lambda, \\gamma)$ Ebene stabile und instabile Gebiete. Für kleine $\\gamma$ beginnen instabile <b>Zungen</b> bei $\\lambda = n^2/4$ ($\\tfrac14$, $1$, $\\tfrac94$, …).</p>' +
        '<p>Näherungen der Grenzen:</p>$$\\lambda_1 = -\\tfrac12\\gamma^2,\\quad \\lambda_{2,3} = \\tfrac14 \\mp \\tfrac{\\gamma}{2},\\quad \\lambda_4 = 1 - \\tfrac{\\gamma^2}{12},\\quad \\lambda_5 = 1 + \\tfrac{5\\gamma^2}{12}$$' +
        '<ul><li>Instabil zwischen $\\lambda_2$ und $\\lambda_3$ (erste Zunge), zwischen $\\lambda_4$ und $\\lambda_5$ (zweite Zunge) und unterhalb $\\lambda_1$</li><li>Überraschung 1: stabil, obwohl $\\lambda - \\gamma < 0$</li><li>Überraschung 2: instabil, obwohl $\\lambda - \\gamma > 0$</li><li>Überraschung 3: <b>stabil sogar für $\\lambda < 0$</b> (zwischen $\\lambda_1$ und $\\lambda_2$, wenn $\\gamma > 1/2$): ein umgedrehtes Pendel kann durch Rütteln stehen bleiben</li></ul>',
      beispiele8: '<ul><li><b>Zwangserregtes Pendel</b> (Aufhängung schwingt mit $a = a_0\\cos\\Omega t$): $$\\ddot\\varphi + \\frac1l\\left(g - a_0\\Omega^2\\sin\\alpha\\cos\\Omega t\\right)\\varphi = \\dots$$ Mit $\\tau = \\Omega t$: $\\lambda = \\dfrac{g}{l\\Omega^2}$, $\\gamma = -\\dfrac{a_0\\sin\\alpha}{l}$.</li>' +
        '<li><b>Periodischer Reibwert</b> $\\mu = \\mu_{av}(1 + \\varepsilon\\cos\\omega t)$ im Modenkopplungsmodell</li>' +
        '<li><b>Van der Pol Grenzzykel</b> $\\tilde x = 2\\cos t$: Die Störung $u$ erfüllt $\\ddot u + \\delta(1 + 2\\cos 2t)\\dot u + (1 - 4\\delta\\sin 2t)u = 0$, eine DGL mit periodischen Koeffizienten. Ihre Stabilität ist die Stabilität des Grenzzykels.</li></ul>',
      elimination: '<p>Allgemein $\\ddot x + p_1(t)\\dot x + p_2(t)x = 0$. Mit der Transformation</p>$$x(t) = y(t)\\exp\\left(-\\tfrac12\\int_0^t p_1(\\tau)\\,d\\tau\\right)$$<p>verschwindet der $\\dot y$ Term und es bleibt die Hill Form:</p>$$\\ddot y + \\left(p_2 - \\tfrac12\\dot p_1 - \\tfrac14 p_1^2\\right)y = 0$$' +
        '<p class="muted">Beispiel konstante Dämpfung $p_1 = 2\\delta$: $\\dot p_1 = 0$, der konstante Anteil sinkt um $\\delta^2$.</p>'
    },
    formulas: [
      { topic: 'hill_mathieu', name: 'Hillsche DGL', tex: '\\ddot y + \\left(\\lambda + \\Phi(t)\\right)y = 0,\\quad \\Phi(t+T) = \\Phi(t)' },
      { topic: 'hill_mathieu', name: 'Mathieusche DGL', tex: '\\ddot x + \\left(\\lambda + \\gamma\\cos t\\right)x = 0' },
      { topic: 'stabkarte', name: 'Näherung Stabilitätsgrenzen', tex: '\\lambda_1 = -\\tfrac12\\gamma^2,\\quad \\lambda_{2,3} = \\tfrac14 \\mp \\tfrac{\\gamma}{2},\\quad \\lambda_4 = 1 - \\tfrac{\\gamma^2}{12},\\quad \\lambda_5 = 1 + \\tfrac{5\\gamma^2}{12}' },
      { topic: 'beispiele8', name: 'Zwangserregtes Pendel', tex: '\\ddot\\varphi + \\frac1l\\left(g - a_0\\Omega^2\\sin\\alpha\\cos\\Omega t\\right)\\varphi = -\\frac{a_0\\Omega^2}{l}\\cos\\alpha\\cos\\Omega t' },
      { topic: 'beispiele8', name: 'Störung des van der Pol Grenzzykels', tex: '\\ddot u + \\delta(1 + 2\\cos 2t)\\dot u + (1 - 4\\delta\\sin 2t)u = 0' },
      { topic: 'elimination', name: 'Transformation', tex: 'x(t) = y(t)\\exp\\left(-\\tfrac12\\int_0^t p_1(\\tau)\\,d\\tau\\right)' },
      { topic: 'elimination', name: 'Ergebnis', tex: '\\ddot y + \\left(p_2 - \\tfrac12\\dot p_1 - \\tfrac14 p_1^2\\right)y = 0' }
    ],
    cards: [
      { topic: 'hill_mathieu', front: 'Was unterscheidet Hillsche und Mathieusche DGL?', back: 'Hill: $\\Phi(t)$ beliebig periodisch. Mathieu: $\\Phi = \\gamma\\cos t$.' },
      { topic: 'stabkarte', front: 'Welche Überraschungen zeigt die Stabilitätskarte?', back: 'Stabil trotz $\\lambda - \\gamma < 0$, instabil trotz $\\lambda - \\gamma > 0$, stabil sogar für $\\lambda < 0$.' },
      { topic: 'beispiele8', front: 'Wie untersucht man die Stabilität des van der Pol Grenzzykels?', back: 'Störung $x = \\tilde x + u$, linearisieren: DGL mit periodischen Koeffizienten. Deren Stabilität = Stabilität des Grenzzykels.' },
      { topic: 'elimination', front: 'Wie eliminiert man den $\\dot x$ Term?', back: '$x = y\\exp(-\\tfrac12\\int p_1)$ ergibt $\\ddot y + (p_2 - \\tfrac12\\dot p_1 - \\tfrac14 p_1^2)y = 0$.' }
    ],
    multi: [
      { topic: 'stabkarte', q: 'Welche Aussagen zur Mathieu Stabilitätskarte stimmen?', right: ['Es gibt stabile Bereiche mit $\\lambda < 0$', 'Es gibt instabile Bereiche mit $\\lambda > \\gamma$', 'Die erste Zunge beginnt bei $\\lambda = 1/4$'], wrong: ['Für $\\lambda > \\gamma$ ist immer alles stabil', 'Für $\\lambda < 0$ ist immer alles instabil', 'Die erste Zunge beginnt bei $\\lambda = 1$'] },
      { topic: 'hill_mathieu', q: 'Was gilt für $\\ddot x + (\\lambda + \\gamma\\cos t)x = 0$?', right: ['Sie ist linear', 'Sie hat einen periodischen Koeffizienten', 'Der Ansatz $e^{\\lambda t}$ mit konstantem $\\lambda$ funktioniert nicht direkt'], wrong: ['Sie ist nichtlinear', 'Sie ist autonom', 'Superposition gilt nicht'] }
    ],
    statements: [
      { topic: 'stabkarte', text: 'Bei der Mathieu DGL gibt es stabile Bereiche mit $\\lambda < 0$.', correct: true },
      { topic: 'stabkarte', text: 'Wenn $\\lambda > \\gamma$, ist die Mathieu DGL immer stabil.', correct: false, why: 'Es gibt instabile Zungen trotz $\\lambda - \\gamma > 0$.' },
      { topic: 'hill_mathieu', text: 'Die Mathieu DGL ist linear.', correct: true },
      { topic: 'beispiele8', text: 'Die Stabilität eines Grenzzykels führt auf eine DGL mit periodischen Koeffizienten.', correct: true },
      { topic: 'elimination', text: 'Durch die Transformation $x = y\\exp(-\\tfrac12\\int p_1)$ verschwindet der Dämpfungsterm.', correct: true },
      { topic: 'hill_mathieu', text: 'Bei der Hillschen DGL muss $\\Phi(t)$ eine reine Kosinusfunktion sein.', correct: false, why: 'Das ist der Spezialfall Mathieu, Hill erlaubt jede periodische Funktion.' }
    ],
    mcq: [
      { topic: 'beispiele8', q: 'Welche Amplitude liefert die Fourier-Näherung für den van der Pol Grenzzykel?', options: ['$A_1 = 2$', '$A_1 = 1$', '$A_1 = 2/\\sqrt3$', '$A_1 = \\delta$'] }
    ]
  }
];
