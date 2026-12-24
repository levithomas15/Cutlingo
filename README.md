# Kammpus

Deutsche Lern-App rund um Haare und Haareschneiden. Reines HTML, CSS und JavaScript, ohne Build-Schritt.

**Starten:** `index.html` über einen einfachen Webserver öffnen, zum Beispiel `npx serve`.
**Testen:** `node tests/pruefen.js [ordner-für-screenshots]` (braucht Playwright). Prüft alle Inhalte und spielt jede Übung richtig und falsch durch.

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `inhalt/kapitelN.js` | Lektionen, Übungen, Praxis und Boss eines Kapitels |
| `inhalt/lexikon.js` | Lexikon, Vorschau der geplanten Kapitel, Fälle der Kundensimulation |
| `js/bilder.js` | alle Zeichnungen, Aufruf `bild('haar:3B')` |
| `js/kern.js` | Spielstand, XP, Streak, Wiederholung, Fotos, Sync |
| `js/uebungen.js` | Übungsarten |
| `js/simulator.js` | Fade-Simulator |
| `js/studio.js` | Freies Schneiden: Strähnenmodell, Werkzeuge, Galerie |
| `js/karriere.js` | „Mein Salon“: Kundschaft, Wünsche, Bewertungen, Aufstieg |
| `js/spiele.js` | Schnipp!, Salon-Rush, Trinkgeld, Laden, Witze |
| `js/extras.js` | Trickkiste und Tagesaufträge |
| `inhalt/tricks.js` | alle Tricks |
| `js/app.js` | Oberfläche |
| `js/admin.js` | verstecktes Admin-Menü (dreimal unten links tippen) |

## Neues Kapitel

1. `inhalt/kapitelN.js` nach dem Muster der vorhandenen anlegen und in `index.html` einbinden.
2. Den passenden Eintrag aus `VORSCHAU` in `inhalt/lexikon.js` entfernen. Die Nummerierung passt sich an.
3. IDs (`k4l1`, Übung `a`) nie ändern, daran hängt der gespeicherte Fortschritt.

## Übungsarten

`mc`, `bildwahl` (erste Option ist richtig, falsche brauchen eine Begründung), `tf`, `mehr`, `paare`, `luecke`, `folge` (in richtiger Reihenfolge notiert), `punkt`, `linie`, `aufsatz`, `kunde`. `w` ist die Begründung, `s` die Schwierigkeit von 1 bis 3. Unsichere Fakten kommen in `u` und werden sichtbar markiert.
