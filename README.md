# Schwingungs-Quest

Ein Jump-and-Run im Browser zum Lernen für das Fach **Schwingungen** (Vorlesung 1 bis 8).
Jede Vorlesung ist eine Welt. Gegner, Tore und Maschinen lassen dich nur mit dem richtigen Wissen vorbei.

**Spielen:** https://finnru007.github.io/SchwingQuest/ (oder `index.html` lokal per Doppelklick öffnen)

## Steuerung

A/D oder Pfeiltasten laufen · Leertaste oder W springen · E benutzen · Esc Pause. Auf Touchgeräten erscheinen Bildschirmtasten.

## Spielprinzip

- **Einstieg:** Jede Welt beginnt mit Hinweisschildern zu den Themen und leichten Fragen.
- **Gegner:** Berührst du einen, stellt er dir eine Frage. Springst du ihm auf den Kopf, ist ein Fehler kostenlos.
- **Rechen-Tore** öffnen sich nur mit dem richtigen Ergebnis. **Brücken-Maschinen** verlangen ein Simulationsrätsel (Feder, Masse, Dämpfer einstellen).
- **Formel-Amboss:** Formel aus Bausteinen bauen, jede Formel ist eine Rune mit mehr Boss-Schaden. **Fragenblöcke** und **Truhen** geben Münzen und Heilung.
- **Lagerfeuer** sind Checkpoints und heilen über Karteikarten.
- **Golems:** große Aufgaben in 3 bis 4 zusammenhängenden Rechenschritten, jeder richtige Schritt bricht ein Stück ab.
- **Boss:** In der Arena triffst du den Boss nur über Resonanz-Kristalle, also mit richtigen Antworten, und weichst dabei seinen Wellen aus.
- **Zufall:** Level und alle Aufgaben werden jedes Mal neu gewürfelt.
- **Wachstum:** XP, Level, Skillpunkte und ein Talent pro Konzept, das echte Beherrschung des Themas voraussetzt.
- **Spaced Repetition:** Leitner-Boxen pro Thema (10 min, 1, 3, 7, 21 Tage). Schwache und fällige Themen kommen häufiger, in späteren Welten auch als Echo aus alten Welten.
- **Speichern:** automatisch im Browser nach jeder Antwort und an Lagerfeuern, mit Sicherungskopie. Im Hauptmenü lässt sich der Spielstand als Datei sichern und laden (zum Mitnehmen auf andere Geräte).

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `data/inhalt.js` | Inhaltsdatenbank aller 8 Vorlesungen: Themen, Formeln, Karteikarten, Richtig/Falsch-Aussagen, Quizfragen |
| `data/welt1.js` … `data/welt8.js` | Gegner, Boss und parametrisierte Aufgaben je Welt (inkl. Golems = mehrstufige Aufgaben) |
| `js/util.js` | Zufall (seedbar), Zahlenformat, Eingabe-Parser, DOM |
| `js/state.js` | Spielstand, XP, Themen-Beherrschung, Leitner-Boxen |
| `js/content.js` | Aufgaben-Register und Auswahl nach Schwäche |
| `js/tasks.js` | Darstellung und Auswertung aller Aufgabentypen, Simulation |
| `js/plots.js` | RK4-Integrator und Canvas-Diagramme |
| `js/skills.js` | Skilltree und Kampfwerte |
| `js/adventure.js` | Jump-and-Run: Levelgenerator, Physik, Objekte mit Aufgaben, Boss |
| `js/ui.js` | Menüs, Weltenkarte, Bibliothek, Training, Fortschritt |

### Eine neue Welt hinzufügen

1. Inhalte stehen schon in `data/inhalt.js`.
2. `data/weltN.js` nach dem Muster von `welt1.js` anlegen: Gegner (`SQ.enemies[N]`), leichte Einstiegsvorlagen (`easy: true`) und Vorlagen mit `C.add({ id, world: N, topic, type, gen(R) { ... } })`.
3. Am Ende `C.registerGeneric(...)` aufrufen und die Datei in `index.html` vor `js/adventure.js` einbinden.
4. Optional eigene Konzept-Talente in `js/skills.js` (`K.topicSkills`).

Sobald eine Welt eigene Vorlagen hat, ist sie auf der Weltenkarte spielbar.

### Test

```
node test/smoke.js .
```
prüft alle Aufgabengeneratoren (je 300 Zufallsvarianten), ob jedes Simulations-Rätsel mit den Reglern lösbar ist und ob jedes erzeugte Level vollständig ist.
