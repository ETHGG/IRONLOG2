---
description: Unabhängige Prüfung von IRONLOG (Logik, Oberfläche iOS/Android, Offline) – Funde bestätigen, dann beheben
---
Prüfe IRONLOG2 unabhängig und gründlich: $ARGUMENTS

- Lies CLAUDE.md. Prüfe Logik (Rechnen, Datum/Sommerzeit, Backup, Import), Oberfläche (320/390/412/440 pt,
  hell und dunkel, alle 9 Farbschemata, Tippflächen ≥ 44 pt, Kontrast ≥ 4,5 : 1) und Offline (sw.js ASSETS, Update).
- Nutze dafür einen eigenen Prüf-Agenten, der den Code nicht selbst geschrieben hat.
- Melde nur bestätigte Funde (mit Schritten zum Nachstellen). Behebe sie anschließend mit je einem Test,
  der ohne die Korrektur fehlschlägt. Keine Funktion darf wegfallen. Danach `/release`.
