# Umbau Trainingsansicht und Maschinen – Design

Stand: 18.12.2026. Grundlage: Feedback vom 04.12. und 17.12. aus zwei Gym-Tests, Entscheidungen im Gespräch vom 18.12.

## Ziel

Während des Trainings soll weniger Platz für Anzeigen draufgehen und mehr für das, was zwischen den Sätzen getippt wird. Maschinen und ihre Einstellungen werden übersichtlicher und passen zur jeweiligen Maschine.

Nicht-Ziele: Fotos, Vorlagen und Analysen (Version 2 der Spezifikation). Kein Build-Schritt, keine neuen Abhängigkeiten.

## Entscheidungen (alle bestätigt)

1. **Kopfzeile:** Die große Kategorie-Überschrift („Push“, „Frei“ usw.) entfällt. Die Kategorie steht klein neben der Startzeit.
2. **Neue Kopfzeile:** schmale Zeile mit Startzeit, kleiner Gesamtzeit, Zähler (Übungen/Sätze) und Menü-Knopf. Der Zielbalken erscheint nur nach Antippen der Gesamtzeit. Der Pausentimer erscheint nur, solange eine Pause läuft.
3. **Pause:** startet weiter automatisch mit dem Satz-Haken. Dazu Anhalten, Abbrechen und Neustart. Angehaltene Zeit zählt nicht mit.
4. **Startsheet:** neben der Zielzeit steht live die Enduhrzeit (Startzeit + Zielzeit).
5. **Maschine als eigener Eintrag:** Nummer, Name, Einstellungsfelder, zuletzt benutzte Werte. Eine Übung verweist auf ihre Maschine. Vorhandene Daten werden beim Laden umgestellt, Export und Import bleiben kompatibel.
6. **Feldtypen der Einstellungen:** Zahl, Auswahl (frei definierbare Optionen, z. B. S/M/L), Text, nicht zutreffend.
7. **Menü neben der Startzeit** mit zwei Fenstern: „Maschine“ (alle Einstellungen der aktuellen Maschine, dazu ein Start-Gewicht oder eine Start-Stufe) und „Übung“ (Entwicklungsdaten). Die Satztabelle behält das Gewicht pro Satz.
8. **Tags und Notizen:** Tags als Chips unter dem Übungsnamen, die Übungsnotiz als einzeilige, aufklappbare Zeile. Satznotizen bleiben.
9. **Auto-Sprung und Auto-Haken:** Zweistellige Zahl in „Wdh“ springt ins Gewichtsfeld. Sind beide gefüllt, wird der Satz abgehakt und die Pause startet. Der Haken lässt sich entfernen. Schalter in den Einstellungen, standardmäßig an.

## Reihenfolge

- **Veröffentlichung 1:** Entscheidungen 1 bis 4, 8, 9.
- **Veröffentlichung 2:** Entscheidungen 5 bis 7, dazu die Uhrzeit zwischen den Übungen und das nachträgliche Ergänzen von Maschineneinstellungen.

## Meine Annahmen (nicht abgestimmt, bitte prüfen)

- Beinbeugemaschine: „Sitzpolster“ = nicht zutreffend, „Beinpolster“ = Auswahl S/M/L.
- Fenster „Übung“ zeigt vorerst die letzten Einheiten, den besten Satz und den geschätzten 1RM aus der vorhandenen Statistik.
- Der Auto-Haken greift nur bei Übungen mit einem Wdh-Feld und einem Gewichtsfeld. Bei einseitigen Übungen wird erst nach dem letzten Feld abgehakt.
- Die Spezifikation `spezifikation.md` wird nach jeder Veröffentlichung nachgezogen.
