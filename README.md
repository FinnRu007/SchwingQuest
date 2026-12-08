# Schwingungs-Quest

Ein Lern-Roguelite im Browser für das Fach **Schwingungen** (Vorlesung 1 bis 8).
Jede Vorlesung ist eine Welt mit eigenem Boss. Richtige Antworten sind Treffer, falsche kosten Lebenspunkte.

## Starten

`index.html` im Browser öffnen (Doppelklick reicht, kein Server nötig).
Der Fortschritt wird im Browser gespeichert (localStorage). Unter *Fortschritt* lässt er sich exportieren und importieren.

## Spielprinzip

- **Lauf:** 6 Etappen mit Wegwahl, danach der Boss. Stirbst du, ist der Lauf vorbei, Erfahrung und Lernfortschritt bleiben.
- **Stationen:** Kampf (Quiz, Richtig/Falsch, Graphen), Rechen-Kampf, Graphen-Duell, Formel-Schmiede, Simulations-Rätsel, Karteikarten-Lager (heilt), Elite-Gegner, Boss mit drei Phasen.
- **Aufgabentypen:** Multiple Choice, Richtig/Falsch wie in der Klausur, Zahleneingabe (Komma, π, √ erlaubt), Formeln aus Bausteinen bauen, Kurven erkennen, Feder/Masse/Dämpfer in einer Live-Simulation einstellen, Karteikarten.
- **Zufall:** Alle Welt-Aufgaben sind parametrisiert. Zahlen, Varianten und Antwortreihenfolge werden jedes Mal neu gewürfelt.
- **Wachstum:** XP und Level, Skillpunkte, ein Talent pro Konzept. Konzept-Talente setzen echte Beherrschung des Themas voraus.
- **Spaced Repetition:** Jedes Thema hat eine Leitner-Box (Wiederholung nach 10 min, 1, 3, 7, 21 Tagen). Schwache und fällige Themen kommen häufiger dran, in späteren Welten auch als "Echo" aus alten Welten.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `data/inhalt.js` | Inhaltsdatenbank aller 8 Vorlesungen: Themen, Formeln, Karteikarten, Richtig/Falsch-Aussagen, Quizfragen |
| `data/welt1.js` | Gegner und parametrisierte Aufgaben für Welt 1 |
| `js/util.js` | Zufall (seedbar), Zahlenformat, Eingabe-Parser, DOM |
| `js/state.js` | Spielstand, XP, Themen-Beherrschung, Leitner-Boxen |
| `js/content.js` | Aufgaben-Register und Auswahl nach Schwäche |
| `js/tasks.js` | Darstellung und Auswertung aller Aufgabentypen, Simulation |
| `js/plots.js` | RK4-Integrator und Canvas-Diagramme |
| `js/skills.js` | Skilltree und Kampfwerte |
| `js/game.js` | Lauf, Karte, Kämpfe, Stationen, Belohnungen |
| `js/ui.js` | Menüs, Weltenkarte, Bibliothek, Training, Fortschritt |

### Eine neue Welt hinzufügen

1. Inhalte stehen schon in `data/inhalt.js`.
2. `data/weltN.js` nach dem Muster von `welt1.js` anlegen: Gegner (`SQ.enemies[N]`) und Vorlagen mit `C.add({ id, world: N, topic, type, gen(R) { ... } })`.
3. Am Ende `C.registerGeneric(...)` aufrufen und die Datei in `index.html` vor `js/game.js` einbinden.
4. Optional eigene Konzept-Talente in `js/skills.js` (`K.topicSkills`).

Sobald eine Welt eigene Vorlagen hat, ist sie auf der Weltenkarte spielbar.

### Test

```
node test/smoke.js .
```
prüft alle Aufgabengeneratoren (je 300 Zufallsvarianten) und ob jedes Simulations-Rätsel mit den Reglern lösbar ist.
