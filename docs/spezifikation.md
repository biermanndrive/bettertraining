# Gym-App – Spezifikation Version 1

Stand: 10.12.2026. Grundlage: Notizen aus dem ersten Training und die Planung per Sprachchat.

## 1. Ziel und Rahmen

- Eigene Web-App für das Gym-Training, genutzt auf dem iPhone in Safari und als App auf dem Home-Bildschirm.
- Ziel des Nutzers: Muskelaufbau. Die App soll das Training erfassen, den Fortschritt pro Übung zeigen und wie ein Trainer Gewichtssteigerungen vorschlagen.
- Kein Mac und kein App Store. Eine HTML-Datei mit JavaScript, die Daten liegen lokal auf dem Gerät.
- Pflicht ab Version 1: Export und Import aller Daten als JSON-Datei (Backup).

## 2. Aufbau der App

### Hauptmenü (Startbildschirm)
- Ein „+“-Button (oben rechts oder mittig), der eine neue Einheit startet. Text ist nicht nötig.
- **Trainings:** Liste und Kalender aller Einheiten. Jede Einheit zeigt Kategorie, Datum, Dauer, Zahl der Übungen und Sätze. Antippen öffnet die Detailansicht mit allen Übungen, Sätzen, Gewichten und Notizen. Einheiten lassen sich nachträglich bearbeiten.
- **Übungen:** die Übungsbibliothek (siehe 5) mit Statistik pro Übung.
- **Körper:** Körpergewicht und Körperfettanteil mit Datum eintragen, Verlauf als Graph.
- **Einstellungen:** Standard-Pausenzeit, Export/Import.
- Läuft gerade ein Training, erscheint oben ein Hinweis „Training läuft“, der zurück ins Training führt.

### Startformular (nach „+“)
- **Kategorie:** Push / Pull / Legs / Frei
- **Zielzeit:** Schieberegler von 30 bis 120 Minuten in 5-Minuten-Schritten, Standard 60 Minuten
- **Pre-Check (optional):** Muskelkater in Ordnung? (ja / leicht / nein), dazu Notiz und der nächste geplante Sport- oder Gym-Tag
- **Startzeit:** wird automatisch gesetzt und lässt sich korrigieren
- Button „Training starten“: Der Haupttimer läuft ab jetzt.

## 3. Trainings-Ansicht (Overlay während des Trainings)

### Feste Kopfzeile
- **Haupttimer:** Gesamtzeit seit dem Start. Er läuft über den Startzeitpunkt weiter, auch wenn die App geschlossen oder das Display gesperrt war.
- **Zielzeit:** Fortschrittsbalken und Restzeit. Wird die Zielzeit überschritten, wird der Balken farbig markiert.
- **Zähler:** bisher erledigte Übungen und Sätze.
- **Pausentimer:** erscheint nach jedem abgehakten Satz und zählt zur eingestellten Pausenzeit hin. Bei Erreichen gibt es eine sichtbare Markierung, Vibration und Ton, soweit Safari das erlaubt. Danach zählt er als Überzeit weiter.
- **Menü in der Kopfzeile:** Pausenzeit ändern, von 0:30 bis 5:00 in 15-Sekunden-Schritten (Standard 2:00). Gilt ab sofort und wird als neuer Standard gemerkt.

### Block hinzufügen
Typ wählen:
1. **Übung** (Kraft)
2. **Laufband** (oder anderes Cardio)
3. **Dehnen**

#### Übung
- Auswahl aus der Bibliothek mit Suche. Zuletzt genutzte Übungen und solche, die zur Kategorie passen, stehen oben.
- Ist eine Übung nicht vorhanden: Freitext-Name. Die Übung wird als „nachtragen“ markiert und erscheint nach dem Training in der Liste der offenen Übungen.
- **Tag beim Hinzufügen:** Normal / Aufwärmen / Power / All-Out. Er gilt als Vorgabe für alle Sätze und lässt sich pro Satz ändern.
- Angezeigt werden:
  - Maschinennummer, falls hinterlegt
  - Einstellungsfelder der Maschine, vorausgefüllt mit den Werten vom letzten Mal und änderbar
  - „Worauf achten“ aus der Bibliothek, eingeklappt
  - **Vorschlag** für Gewicht oder Stufe und Wiederholungen (siehe 6)
- Startet mit 3 Sätzen, „+ Satz“ fügt weitere hinzu.

#### Satz
| Feld | Details |
|---|---|
| Wiederholungen | Zahl. Darunter klein der Durchschnitt der letzten 3 Einheiten derselben Übung im selben Satz |
| Gewicht oder Stufe | Die Einheit kommt aus der Übung (kg gesamt, kg pro Hantel, Stufe, Körpergewicht + Zusatz). Darunter klein der Durchschnitt der letzten 3 |
| Tag | Normal / Aufwärmen / Power / All-Out |
| Einseitig | Nur bei Übungen, die als einseitig markiert sind: Werte für links und rechts getrennt |
| Notiz | Eigenes Feld pro Satz, zum Beispiel „besonders leicht“ oder „Satz 3 abgebrochen, lange Pause gebraucht“ |
| In der Pause gedehnt | Optionaler Haken |
| Haken „Satz fertig“ | Setzt den Zeitstempel und startet den Pausentimer. Die Werte können danach eingetragen werden |

Automatisch berechnet aus den Zeitstempeln: Pausenlänge zwischen den Sätzen, Dauer pro Übung, Uhrzeit zwischen den Übungen.

#### Laufband
- Distanz (km), Dauer (min:s), Steigung, optional Geschwindigkeit (km/h)
- Tag (zum Beispiel Aufwärmen) und Notiz
- Beispiel: 1,2 km | 8:11 min | Steigung 1,0

#### Dehnen
- Was (Freitext oder aus einer kurzen Liste), Dauer, Notiz

### Training beenden
- Button „Training beenden“, danach die Abfrage:
  - **Intensität:** 1–7
  - **Zufriedenheit:** 1–7
  - **Ablenkung während des Trainings:** Handy / Sonstiges / In Gedanken / Keine (Mehrfachauswahl) + Notiz
  - Allgemeine Notiz zum Training
- Danach die Zusammenfassung: Dauer im Vergleich zur Zielzeit, Übungen, Sätze, Gesamtvolumen, neue Bestwerte und offene Übungen zum Nachtragen.
- „Verwerfen“ nur mit Bestätigung im eigenen Dialog.

## 4. Statistik

- **Pro Übung:** Graph über die Zeit mit bestem Satz, geschätztem 1RM (Epley: Gewicht × (1 + Wdh/30)), Volumen pro Einheit (Wdh × Gewicht) und dem Verlauf der Wiederholungen. Bei Stufen-Übungen wird die Stufe gezeigt, mit der Richtung aus der Übung.
- **Training:** Dauer im Vergleich zur Zielzeit, durchschnittliche Pause, Bewertungen.
- **Körper:** Gewicht und Körperfettanteil über die Zeit.

## 5. Übungsbibliothek

Wird mit häufigen Übungen vorbefüllt und dann Stück für Stück gemeinsam gepflegt.

| Feld | Details |
|---|---|
| Name | eindeutig, zum Beispiel „Bankdrücken (Langhantel)“ |
| Kategorie | Push / Pull / Legs / Core / Cardio |
| Primärmuskeln | Liste |
| Sekundärmuskeln | Liste mit Gewichtung (z. B. Trizeps 0,5) |
| Beschreibung | kurzer Text zur Übung |
| Worauf achten | Technik-Hinweise und Besonderheiten |
| Foto | optional, aus der Galerie hochladen (Version 2) |
| Maschinennummer | optional, die Nummer im Gym |
| Einheit | kg gesamt / kg pro Hantel / Stufe / Körpergewicht + Zusatz |
| Fortschrittsrichtung | „mehr ist besser“ oder „weniger ist besser“ (z. B. Gravitron-Dips: niedrigere Stufe = mehr Eigenleistung) |
| Einseitig | ja/nein |
| Einstellungsfelder | optional, beliebig viele benannte Felder wie „Sitzhöhe“ oder „Rückenlehne“, jeweils mit Zahl oder Text. Nur bei Übungen, die sie brauchen. Die letzten Werte werden gespeichert und vorausgefüllt |
| Wiederholungsbereich | z. B. 8–12 oder 10–14 |
| Steigerungsschritt | z. B. 2,5 kg, 1 Stufe |

## 6. Trainingslogik (Trainer-Funktion)

### Version 1: doppelte Progression
- Jede Übung hat einen Wiederholungsbereich (Standard 8–12).
- **Vorschlag beim Öffnen einer Übung:** Es zählen nur die Arbeitssätze der letzten Einheit, also ohne Aufwärmsätze.
  - Alle Arbeitssätze haben die Obergrenze erreicht: Gewicht um einen Steigerungsschritt erhöhen, Wiederholungen an der Untergrenze ansetzen.
  - Sonst: gleiches Gewicht, Ziel ist 1 Wiederholung mehr pro Satz.
  - Bei „weniger ist besser“ (Stufen-Übungen) ist die Richtung umgekehrt.
- **Stagnation:** Nach 3 Einheiten ohne Fortschritt kommt ein Hinweis mit Optionen: kleinere Steigerung, Deload (etwa 10 % weniger) oder Variation.
- Der Vorschlag ist ein Vorschlag. Die eingetragenen Werte entscheiden.

### Version 2
- **Wiederholungsbereich anpassen:** Die App erkennt nach einigen Wochen, ob du eher im höheren (z. B. bis 14) oder niedrigeren Bereich (bis 10) trainierst und dort Fortschritte machst, und schlägt eine Anpassung vor.
- **Muskelgruppen-Analyse:** gewichtete Sätze pro Muskelgruppe und Woche, Hinweise auf Ungleichgewichte (Richtwert ca. 10–20 harte Sätze pro Muskel und Woche).
- Empfehlungen für das Ziel Muskelaufbau, auf Basis der eigenen Daten.

## 7. Datenmodell (lokal, JSON)

```
settings:   { pauseSec, lastExportAt }
exercises:  [{ id, name, category, primary[], secondary[{muscle, weight}],
               description, cues, photo?, machineNo?, unit, direction,
               unilateral, settingFields[{name, type}], lastSettings{},
               repRange{min,max}, step, needsInfo }]
workouts:   [{ id, category, targetMin, startAt, endAt,
               pre{ soreness, note, nextSession },
               post{ intensity, satisfaction, distractions[], note },
               blocks[ ... ] }]
block (Übung):    { type:"exercise", exerciseId | freeName, tag, settings{},
                    startAt, sets[{ reps, value, valueL?, valueR?, tag,
                                    note, stretched, doneAt }] }
block (Laufband): { type:"cardio", km, durationSec, incline, speed?, tag, note, startAt }
block (Dehnen):   { type:"stretch", what, durationSec, note, startAt }
body:       [{ date, weightKg?, bodyFatPct? }]
activeWorkoutId
```

- Speicherung in IndexedDB (mehr Platz, auch für Fotos), mit localStorage als Ausweichlösung.
- **Sync:** Supabase-Projekt „Productivity System“ (eu-central-1), das später auch die anderen Teile des Produktivitätssystems aufnimmt. Die Gym-App nutzt die Tabelle `training_state` (ein JSON-Zustand pro Nutzer). Login mit E-Mail und Passwort, Row Level Security: jeder Nutzer sieht nur seine eigenen Daten. Zusammenführung pro Eintrag über Zeitstempel, Löschungen über Tombstones.
- Export/Import: eine JSON-Datei mit allem.

## 8. Technik

- Eine HTML-Datei mit CSS und JavaScript, ohne Server.
- Für das iPhone gebaut: große Tipp-Flächen, Zahlentastatur, Dark Mode, Safe Areas.
- **Hosting:** öffentliches GitHub-Repository `biermanndrive/bettertraining`, veröffentlicht über GitHub Pages. Die App läuft frei außerhalb von Claude und wird in Safari über „Zum Home-Bildschirm“ wie eine normale App genutzt. Eine Internetverbindung zum Öffnen ist in Ordnung.
- Zum Testen dürfen Zwischenstände zusätzlich als Claude-Artifact laufen.
- Timer laufen über Zeitstempel und nicht über Zählschleifen, damit sie nach Sperren oder Schließen weiterhin stimmen.

## 9. Umfang Version 1 und Version 2

**Version 1:** Hauptmenü, Startformular, Trainings-Ansicht mit allen Blöcken, Sätzen, Tags, Notizen pro Satz und Pausentimer, Abfrage nach dem Training, Übungsbibliothek mit Einheiten, Einstellungsfeldern und Maschinennummer, Vorschläge nach doppelter Progression, Durchschnitt der letzten 3, Statistik-Graph pro Übung, Körperdaten, Bearbeiten, Export/Import.

**Version 2:** Fotos, Vorlagen (letzte Push-Einheit übernehmen), Anpassung des Wiederholungsbereichs, Muskelgruppen-Analyse, Empfehlungen, Benachrichtigungen im Hintergrund.

## 10. Design (Stand Gespräch)

- **Dunkel:** Die App ist immer im Dark Mode.
- **Referenz:** Die App „MCI – Personal Training AI“ (MCI Solutions GmbH). Es geht nur um die Optik, nicht um die Inhalte. Übernommen wird:
  - ein fast schwarzer Hintergrund
  - abgerundete, dunkelgraue Karten mit kleinem Farbbalken neben der Kartenüberschrift
  - eine leuchtende Akzentfarbe mit leichtem Glow
  - kompakte Satztabellen (Satz | Wdh | kg | …)
  - kursive, fette Titel in der Kopfzeile
- **Aufbau wie eine klassische iPhone-App:** Listen und Sheets, die von unten hochfahren.
- **Liquid-Glass-Look (iOS 26):** Leisten, Kopfzeile und Karten sind durchscheinend und unscharf (Blur), mit feinem Lichtrand. Im Web wird das mit `backdrop-filter` nachgebaut.
- **Akzentfarbe Rot:** zwischen Signalrot und Weinrot, nicht zu knallig und nicht in Richtung Barolo. Startwert etwa `#E03A3E`, wird am Bildschirm feinjustiert. Vorerst gilt Rot für die ganze App. Eigene Farben für weitere Bereiche können später dazukommen.
- **Tab-Leiste unten:** die klassische, schwebende, rundeckige Leiste im Liquid-Glass-Stil. Ihre Beschriftung ist auf Englisch, mit drei Reitern:
  - links **Training** (laufende Einheit oder neue starten)
  - Mitte **Home** (Übersicht der Trainings)
  - rechts **Progress** (Entwicklung pro Übung und Körperdaten)
- **Einstellungen** sind kein eigener Reiter. Sie liegen als Zahnrad-Button im Home-Bildschirm oben rechts neben dem „+“.
- **Designvorschau (Claude Design):** https://claude.ai/artifact/FRfNTrf4NYt5GoyGaVKkLj mit den Screens Home, Neues Training, Laufendes Training und Progress.
- **Informationsdichte:** ein gutes Mittelmaß, nicht zu wenig Infos. Die Buttons haben normale iOS-Größe und sind nicht extra groß.

## 11. Offene Punkte

- Welche Übungen zum Start in die Bibliothek gehören (Vorschlag: ca. 25 gängige Übungen, danach die eigenen ergänzen).
- Muskelkater: einfache Skala (Version 1) oder pro Muskelgruppe (eventuell Version 2).

## 12. Änderungen vom 18.12.2026 (Veröffentlichung 1)

Details und Begründung: [Design Trainingsansicht-Umbau](superpowers/specs/2026-12-18-trainingsansicht-umbau-design.md).

- **Startformular:** neben der Zielzeit steht live die Enduhrzeit (Startzeit + Zielzeit).
- **Kopfzeile im Training:** schmale Zeile mit Gesamtzeit, Startzeit, Kategorie und Zähler. Die Kategorie-Überschrift entfällt. Der Zielbalken erscheint nur, wenn die Gesamtzeit angetippt wird.
- **Pause:** erscheint nach dem Satz-Haken, mit Anhalten/Weiter, Neu und Abbrechen. Angehaltene Zeit zählt nicht mit. Zustand liegt als `rest` im Training.
- **Tags und Notiz pro Übung:** Tags als Chips unter dem Übungsnamen, Übungsnotiz als einzeilige, aufklappbare Zeile (`note` am Block).
- **Auto-Sprung und Auto-Haken:** Zweistellige Zahl in Wdh springt zum nächsten Feld. Sind alle Felder eines Satzes gefüllt, wird er nach 1,2 s automatisch abgehakt. Schalter `autoNext` in den Einstellungen, standardmäßig an.

## 13. Änderungen vom 18.12.2026 (Veröffentlichung 2: Maschinen)

- **Anmeldung beim Start:** Ohne Anmeldung zeigt die App zuerst nur den Anmeldebildschirm („Ohne Anmeldung weiter“ als Notausgang). Jede Änderung wird nach etwa 1,5 s mit Supabase abgeglichen, auch beim Schließen der App und nach Trainingsende. Bei Fehlern wiederholt sich der Versuch alle 20 s und sobald wieder Netz da ist.
- **Maschine als eigener Eintrag** (`machines`: `id, name, no, fields[{name, type, options[]}], lastSettings{}`). Eine Übung verweist per `machineId` darauf. Feldtypen: `num` (Zahl), `choice` (Auswahl, z. B. S/M/L), `text`, `na` (nicht zutreffend).
- **Migration:** Bisherige `machineNo` und `settingFields` einer Übung werden beim Laden einmalig zu einer Maschine mit fester Kennung `m-<Übungs-ID>`. Beinbeuger und Beinstrecker: „Beinpolster“ als Auswahl S/M/L, beim Beinbeuger zusätzlich „Sitzpolster“ als nicht zutreffend. Alte Felder bleiben in den Daten erhalten.
- **Menü** (Zahnrad in der Kopfzeile oder Zeile unter dem Übungsnamen): Fenster „Maschine“ mit Startwert für die Sätze, Maschinenauswahl und allen Einstellungen, Fenster „Übung“ mit Beschreibung, Vorschlag und den letzten fünf Einheiten. Der Startwert füllt leere, noch nicht abgehakte Sätze.
- **Uhrzeit zwischen den Blöcken:** Trennzeile mit Startzeit und Abstand zum letzten Satz davor.
- Einstellungen lassen sich auch beim Bearbeiten vergangener Trainings nachtragen.
