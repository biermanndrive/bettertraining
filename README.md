# Better Training

Eigene Gym-Tracking-Web-App fürs iPhone. Dunkles Design mit roter Akzentfarbe im Liquid-Glass-Look. Die App läuft über GitHub Pages und wird in Safari über „Zum Home-Bildschirm“ wie eine normale App genutzt.

## Stand

- [x] Spezifikation Version 1: [`docs/spezifikation.md`](docs/spezifikation.md)
- [x] Designvorschau (Home, Neues Training, Laufendes Training, Progress): in Claude Design
- [x] Version 1
- App: https://biermanndrive.github.io/bettertraining/

## Installieren auf dem iPhone

1. Die App-Adresse in Safari öffnen.
2. Teilen → „Zum Home-Bildschirm“.
3. Ab dann nur noch über das Icon öffnen. Die App auf dem Home-Bildschirm hat ihren eigenen Speicher, getrennt von Safari.

## Aufbau

- `index.html`, `styles.css`, `app.js`: die App, ohne eigenen Server
- `exercises.js`: Startbibliothek mit gängigen Übungen
- `config.js`: öffentliche Verbindung zu Supabase (Projekt „Productivity System“, Tabelle `training_state`)
- Daten liegen lokal (IndexedDB). Nach dem Login in den Einstellungen werden sie mit Supabase synchronisiert. Row Level Security sorgt dafür, dass jeder Nutzer nur seine eigenen Daten sieht.
- Backup zusätzlich über Export/Import als JSON-Datei
