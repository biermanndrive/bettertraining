# Better Training

Gym-Web-App fürs iPhone, Version 1 live über GitHub Pages: https://biermanndrive.github.io/bettertraining/

- Maßgeblich ist `docs/spezifikation.md`. Vor Änderungen lesen, neue Entscheidungen dort nachtragen.
- Sprache: Deutsch. Nur die Reiter heißen englisch: Training, Home, Progress.
- Kein Build-Schritt: `index.html`, `styles.css`, `app.js`, `exercises.js` (Übungen), `config.js` (öffentliche Supabase-Verbindung).
- Daten liegen lokal in IndexedDB und werden nach dem Login mit Supabase abgeglichen (Projekt „Productivity System“, Tabelle `training_state`, Row Level Security). Änderungen am Datenformat dürfen vorhandene Trainings nicht zerstören; Export und Import als JSON müssen weiter funktionieren.
- Design: immer dunkel, Liquid Glass, Rot zwischen Signalrot und Weinrot, Bedienung wie eine klassische iPhone-App, normale Knopfgröße.
- Zielgerät ist Safari auf dem iPhone, installiert auf dem Home-Bildschirm. Mobile Ansicht immer mitprüfen.
- Das Repository ist öffentlich: keine Geheimnisse, keine Trainingsdaten.
