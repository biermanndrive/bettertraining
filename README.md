# Better Training

Eigene Gym-Tracking-Web-App fürs iPhone. Dunkles Design mit roter Akzentfarbe im Liquid-Glass-Look. Die App läuft über GitHub Pages und wird in Safari über „Zum Home-Bildschirm“ wie eine normale App genutzt.

## Stand

- [x] Spezifikation Version 1: [`docs/spezifikation.md`](docs/spezifikation.md)
- [x] Designvorschau (Home, Neues Training, Laufendes Training, Progress): in Claude Design
- [ ] Version 1 programmieren
- [ ] GitHub Pages aktivieren und auf dem iPhone installieren

## Aufbau (geplant)

- `index.html`: die App selbst, ohne Server, Daten lokal auf dem Gerät (IndexedDB)
- Backup über Export/Import als JSON-Datei
