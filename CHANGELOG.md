# IRONLOG – Änderungen

In der App: **Daten › Version · Was ist neu?**

## 4.5.1 – 04.12.2026
GitHub Actions war bei 4.5.0 rot: Der Ubuntu-Runner nutzt DejaVu Sans (deutlich breiter als SF Pro/Roboto/Inter). Die neuen Tests fanden damit:
- **Tab-Beschriftung** „Ernährung“ abgeschnitten → `.tab { container-type: inline-size }`, `.tab-label { font-size: min(1em, 16cqi) }`
  (bei 390 pt unverändert 11 px, bei 320 pt 9,5 statt 10 px).
- **Knopf-Texte ragen über den Rand** („Restbudget-Matcher“ bei 320 pt, „Tag ohne Sätze abhaken“ bei 130 %) → `.btn--block, .npower-btn { white-space: normal }`.
- Lokal nachstellbar mit einer Fontconfig, die Inter ausblendet (dann `system-ui` → DejaVu Sans); beide Schrift-Welten 41/41.

## 4.5.0 – 04.12.2026
- **Eigene tägliche Haken** (Ernährung › Tagesstand, „+“ → Sheet „Tägliche Haken“: Vorschläge, eigener Name, Entfernen; höchstens 8).
  Creatine ist einer davon und speichert seine Tage weiter in `nutriCreatine`; neue Haken im Meta-Schlüssel `nutriHabits`
  (`[{ id, name, days }]`, `null` = nie angepasst). IndexedDB `GymProgressDB` v1 und Stores unverändert.
  Backup: optionales Feld `nutrition.habits`; ältere Backups ohne Feld lassen vorhandene Haken unverändert.
  Entfernen von Creatine behält dessen Tage (erneut hinzufügen holt sie zurück). Verlauf-Abzeichen `.nlog-habit`.
- **Backup-Erinnerung:** dezenter Hinweis im Training nach 14 Tagen ohne Backup (bzw. noch nie, seit es 14 Tage echte
  Daten gibt; Demo zählt nicht), „Sichern“ öffnet das Backup, ✕ schweigt 7 Tage (`localStorage` `ironlog_backup_hint`).
  Die Warnung unter Daten greift ebenfalls ab 14 statt 30 Tagen.
- **Farbschwäche:** Ozean-Akzent `#22d3ee` (Türkis) statt `#3fa9ff` – simulierter Abstand zu Violett bei Deuteranopie ΔE 1 → 24.
- **Große Systemschrift:** Tab-Beschriftung wächst begrenzt mit (`min(0.6875rem, 12px)`), Titel/Übungsnamen mit `hyphens: auto`.
- **Neue Browser-Tests:** Service-Worker-Update auf installiertem Gerät (alte Fassung startet konsistent aus dem Cache,
  „Neu starten“ bringt Seite und Code in die neue Fassung, Daten bleiben, offline startfähig); große Systemschrift 130 %
  (Training + Tab-Leiste bei 320/390/412/440 pt); tägliche Haken (Neuladen, anlegen, entfernen, 320 pt). Neue Logik-Tests für Haken und Erinnerung.

## 4.4.0 – 04.12.2026
Zusammenführung mit dem Stand „Gym-Tracker-main“ (4.2.3 + Daily Creatine) – alle Funktionen aus beiden Ständen bleiben:
- **Daily Creatine:** Haken im Ernährungs-Tagesstand (`Actions['nutri-creatine']`, `Nutri.toggleCreatine/hasCreatine`),
  Abzeichen im Ernährungs-Verlauf. Gespeichert als Meta-Schlüssel `nutriCreatine` (Liste von ISO-Daten) – IndexedDB
  `GymProgressDB` v1 und Stores unverändert.
- **Backup:** optionales Feld `nutrition.creatine`; ältere Backups ohne Feld lassen vorhandene Haken unverändert. Werkseinstellung leert die Liste.
- Pulse-Stil für den Creatine-Knopf (ohne Rahmen, erledigt mit Akzent-Kontur); Kontrast-Browser-Test misst Knopf und Abzeichen mit.
- Logik-Tests aus dem Stand übernommen (Normalisierung, Abhaken, Backup-Roundtrip, Zurücksetzen).

## 4.3.0 – 04.12.2026
Kraftvollere Farben (alle 9 Schemata) – Block „Kraftvolle Farben“ am Ende von `css/design.css`:
- **Sattere Akzente:** Graphit `#2bf5a6`, Ozean `#3fa9ff`, Violett `#a98bff`, Limette `#c8ff2e`, Rot `#ff5a64`,
  Gelb `#ffc400`, Orange `#ff7a1a`, Papier `#00663f`, Sand `#00605a`; Tönungen, Verläufe und Schein entsprechend stärker.
- **Mehr Akzent-Fläche:** Tab-Kapsel vollflächig (Symbol in `--on-accent`), Kopf der Einheit mit kräftigerem Schein,
  Ring-Spur eingefärbt, erledigte Sätze/Übungen mit Akzent-Kontur, Schein unter Hauptknopf und gewähltem Tag.
- **Makro-Farben** (KH, Fett) in den dunklen Schemata satter.
- Kontrast: Browser-Test „Kontrast im gerenderten DOM“ grün in allen 9 Schemata („+0“ in erledigten Sätzen dafür in `--ink-2`).

## 4.2.3 – 04.12.2026
Prüfung aller Arbeiten vom 04.12. durch einen unabhängigen Prüf-Agenten; nur bestätigte Funde behoben, je mit Browser-Test:
- **Seite zu breit / Tab-Leiste weg (Android):** Wechsel Statistik › Verlauf → Ernährung weitete den Layout-Viewport auf
  ~720 px (die Segment-Kapsel glitt beim Wechsel 4 → 2 Segmente über den Rand). `.seg { overflow: hidden }`.
- **Gewählte Chips fast unsichtbar (1,1 : 1):** `.panel/.card .chip` aus design.css überdeckte `.chip.is-selected`.
- **Hinweise und Verlauf-Symbole ohne Farbe:** `.notice`/`.row-icon` aus design.css überdeckten die Varianten (warn/success/danger, skip/sick).
- **Rot** `#ff5a64` statt `#ff3b47` (Akzent-Text auf getönten Flächen war 4,1–4,3 : 1); Heatmap-Chip-Zahl ohne Transparenz.
- **Fortschrittsring** in rem (wächst mit großer Schrift); Datum über dem Titel bricht nicht zwischen „4.“ und „Dezember“.
- **Erzwungener Dunkelmodus:** zusätzlich `<meta name="color-scheme" content="only …">`; Browser-Test mit Chromium-Auto-Dark.
  Samsung Internet ignoriert jede Abmeldung → Hinweis unter Daten › Farbschema (nur in Samsung Internet sichtbar).
- **Tab-Kapsel** ohne `100vw` (Prozent der Leiste + clip-path) – exakt auch mit Scrollbalken, Querformat, iPad.
- Tippflächen: Segment-Knöpfe 44 pt, Heatmap-Chips höher; Tab-Beschriftung kürzt bei großer Schrift mit „…“.
- Aufgeräumt: tote Regeln (`--system-dark`, `.machine-note.is-empty`, Doppelregel); CLAUDE.md/GEMINI.md an den Aufbau angeglichen.
- Neue Browser-Tests: Kontrast im gerenderten DOM (9 Schemata × alle Bereiche), erzwungener Dunkelmodus, Tab-Kapsel (3 Größen),
  Seitenbreite nach Bereichswechsel, Samsung-Hinweis.

## 4.2.2 – 04.12.2026
- **Farbschema Rot:** klares Rot (#ff3b47) statt Korallrot – war auf Android-Handys kaum von Orange zu unterscheiden.
- **Training:** Leere Einstellungs-Notiz wird ausgeblendet (wie früher); neu im „…“-Menü der Übung: „Einstellung notieren“.
- **Erzwungener Dunkelmodus** (Samsung Internet, Chrome „Dunkles Design für Websites“): `color-scheme: only …` meldet die App davon ab.

## 4.2.1 – 04.12.2026
- **Fortschrittsring:** „von 11“ ragte auf dem iPhone (SF Pro Rounded) über den Ring – Ring jetzt 84 statt 72 pt, Beschriftung kleiner.
- **Datumszeile** über dem Titel in normaler Schreibweise statt GROSSBUCHSTABEN – bricht seltener um.

## 4.2.0 – 04.12.2026
Neues Design „Pulse“ – alle Funktionen, Daten und Farbschemata bleiben unverändert:
- **Neue Datei `css/design.css`** (wird als letzte geladen): legt das neue Erscheinungsbild über die bestehenden
  Bausteine. Markup, Klassen und JavaScript sind unverändert; Aussehen ändern = diese Datei ändern.
- **Schrift:** Systemschrift (SF Pro auf dem iPhone, Roboto auf Android), Zahlen in SF Pro Rounded; große Titel.
- **Flächen:** Karten ohne Rahmen, Tiefe über Tonwerte (dunkel) bzw. weiße Karten auf grauem Grund (Papier, Sand).
- **Tab-Leiste:** schwebende Glasleiste, die Akzent-Kapsel gleitet hinter das aktive Symbol (iOS/Material 3).
- **Training:** Woche als Band mit runden Tagen, Kopf der Einheit als Karte mit Akzent-Schein,
  größere Satz-Felder (48 pt) und Haken (46 pt).
- **Listen:** farbige Symbol-Kacheln wie in den Systemeinstellungen; Sheets mit 28-pt-Ecken.
- **Schmale Geräte (≤ 360 pt):** Tab-Leiste und Titel passen sich an; geprüft bei 320, 390, 412 und 440 pt.

## 4.1.1 – 03.12.2026
Unabhängige Prüfung von 4.1.0 – bestätigte Fehler behoben, alle Funktionen unverändert:
- **Kalorien mit Tausenderpunkt:** Ein Tagesziel „2.500“ wurde als 3 kcal gespeichert, ein Schnell-Eintrag „1.200“
  als 1,2 kcal (die Vorschau zeigte 1.200). Beide lesen kcal jetzt wie überall sonst (`parseKcal`).
- **Zugeklappte Übung:** Die Satz-Zusammenfassung zeigte bei Kommagewichten („62,5“) „– × 8“.
- **Mahlzeiten-Vorlagen:** Vorlagen aus Schnell-Einträgen zeigten in der Liste die 100-fache Summe
  (z. B. 70.000 kcal); das Eintragen selbst war richtig.
- **Open Food Facts:** Produkte ohne Portionsgröße bekamen auch keine „Packung“ als Portion.
- **Recap:** Bestwerte einer inzwischen gelöschten Übung hießen nur „Übung“.
- Tests: ein fehlerhafter Prognose-Test korrigiert (prüft jetzt strenger); neue Tests für alle Punkte.

## 4.1.0 – 02.12.2026
Grundlage ist ab jetzt die Version 4.0.2-luxury (Walter-Schalter/ironlog-test). Dazu:
- **Unterarm und Unterschenkel (Waden)** im Check-in – wie Oberarm und Oberschenkel entspannt und angespannt,
  zusammen oder links/rechts getrennt. Figur, „Aktuelle Maße“, Check-in-Verlauf und Backup führen sie; ohne diese
  Maße sieht die Figur aus wie bisher. Gleiche Schlüssel wie in IRONLOG2 3.6 (forearm*, calf*), vorhandene Werte
  bleiben erhalten. Beim Bearbeiten eines Check-ins bleiben ausgeblendete Seitenwerte erhalten.
- **Fehler behoben** (unabhängige Prüfung):
  - Ernährung: „Buchen“ im Restbudget-Matcher und „Eintragen“ bei Mahlzeiten-Vorlagen brachen mit einem Fehler ab.
  - Bestwerte: Eingaben mit Komma (62,5) wurden nicht erkannt; „Gewichts-PR“ zeigte das e1RM statt der Last;
    dieselbe Leistung wurde mehrfach gefeiert (Wiederholung, gleiche Übung zweimal, Abhaken in anderer Reihenfolge);
    bei kleinen Lasten zählte eine Wiederholung mehr nicht; beim Bearbeiten zählten spätere Einheiten mit; neue
    Höchstlast fehlte im Recap; Druckwelle fehlte, wenn die Übung nach dem letzten Satz zuklappt.
  - Recap: auf dem iPhone über das Teilen-Menü, ein Export pro Tippen, verweigertes Teilen zeigt das Bild zum
    Gedrückt-halten; Android-App zeigt das Bild statt eines wirkungslosen Downloads; helle Farbschemata mit lesbarem
    Akzent auf der dunklen Karte; Top-Übungen nach Arbeitssätzen; kein Recap für reine Aufwärm-Einheiten und erst
    nach dem Speichern von Änderungen; lange Namen kürzen nicht mehr den Bestwert.
  - Zielgewicht auf die andere Seite des aktuellen Gewichts galt sofort als erreicht; Gewichtstrend und Prognose
    waren nach Wiegepausen verzerrt; Hinweistexte der Prognose passen zum Stand.
  - „Alles zurücksetzen“ ließ Mahlzeiten-Vorlagen und Zielgewicht stehen.
  - Scanner: Die zweite Kamera blieb an, wenn er beim Umschalten auf die Makrokamera geschlossen wurde.
  - Kleine iPhones: Verlauf-Knöpfe abgeschnitten (Löschen bei Einheiten mit Recap jetzt als Symbol),
    „Ober-/Unterschenkel“ trennt an der Wortfuge, „Nochmal eintragen“ nicht mehr angeschnitten.
- Tests: neue Logik-, Modul- und Browser-Tests für alle Punkte.

## 4.0.2 – 02.12.2026
- **Quiet Luxury Redesign:** Echte OLED-Tiefe mit feinen eloxierten 1px-Top-Light-Haarlinien und abgestimmten Surface-Tönen über alle 9 Farbschemata.
- **Typografie & Satz-Tabelle:** Präzise Neo-Grotesk-Telemetrie mit durchgehenden `tabular-nums`, aufgeräumten Übungskarten, edlen Focus-States und sanften Check-Animationen.
- **Physik & Harmonie:** Gleitende Active-Pill in Tab-Leiste und Segmented Controls, weiche Fortschrittsring-Animation, Backdrop-Blur-Sheets mit Feder-Physik sowie harmonisierte Statistik- und Ernährungsansichten.

## 4.0.1 – 02.12.2026
- **Cleanup:** Scheibenrechner und Progressions-Hinweise („Nächstes Ziel“) entfernt; Live-PR-Erkennung & -Animation, Muskel-Heatmap, Konsistenz & Symmetrie, Workout-Recap und Ernährungs-Power-Ups bleiben erhalten.

## 4.0.0 – 02.12.2026
- **Modulare ES-Architektur:** Sauber getrennte CSS-Ebenen (`css/theme.css`, `base.css`, `views.css`, `telemetry.css`) und ES-Module (`js/*.js`) mit vollständiger Offline-Precache-Liste in `sw.js`.
- **OLED-Telemetrie & Motion-System:** Subtile Rim-Kontraste, dynamischer `--accent`-Glow in allen 9 Farbschemata, animierte Zahlen-Counter und Live-PR-Schockwelle beim Abhaken neuer Bestwerte.
- **Interaktive SVG-Muskel-Heatmap:** Vorder- und Rückansicht unter **Statistik › Körper** mit Wochen- und 4-Wochen-Volumen sowie Detail-Ansicht pro Muskelgruppe.
- **Progression & Scheibenrechner:** Intelligente Hinweise zum nächsten e1RM-Rekord direkt in jeder Übungskarte plus Hantelscheiben-Rechner (`kg`) mit SVG-Darstellung.
- **Shareable Workout-Recap & Symmetrie:** PNG-Telemetrie-Karten (1080×1350) nach Abschluss oder im Verlauf sowie 12-Wochen-Konsistenz und Push/Pull- bzw. Ober-/Unterkörper-Balance.
- **Ernährung Power-Ups:** 1-Tipp-Mahlzeiten-Vorlagen und Restbudget-Makro-Matcher unter **Ernährung**.

## 3.5.1 – 02.12.2026
- Drei weitere Farbschemata aus „ironlog-test“: Rot, Gelb und Orange (Grün, Blau und Lila gab es bereits als Graphit,
  Ozean und Violett).

## 3.5.0 – 02.12.2026
- **Farbschema** wählbar unter Daten: Graphit (Standard), Ozean, Violett, Limette und die hellen Schemata Papier und Sand.
  Die ganze App stellt sich sofort um; die Wahl wird auf dem Gerät gemerkt (kein Teil des Backups).
- Alle Farben hängen jetzt an Variablen; Kontraste sind je Schema nachgemessen (Text mindestens 4,5 : 1).
- Helle Schemata auf dem iPhone als Home-Bildschirm-App: dunkler Streifen hinter der Statusleiste, damit Uhr und Akku
  lesbar bleiben.

## 3.4.0 – 02.12.2026
- **Gewichtsziele:** Zielgewicht und beliebig viele Zwischenziele unter Statistik › Körper (anlegen, ändern, löschen).
  Die Richtung (Ab- oder Zunahme) ergibt sich aus aktuellem Gewicht und Ziel; erreichte Etappen werden mit Datum abgehakt.
- **Trend:** Gewichts-Check-ins der letzten 28 Tage, exponentiell geglättet (10 % je Tag, wie in „The Hacker's Diet“),
  Rate in kg/Woche per Ausgleichsgerade. Mindestens 5 Check-ins über 10 Tage.
- **Prognose:** vereinfachtes Modell nach Hall et al. (Lancet 2011, Grundlage des NIH Body Weight Planner) – das Tempo
  lässt mit der Zeit nach. Ausgabe als Spanne („ca. 9–11 Wochen“) mit voraussichtlichem Datum und Fortschrittsbalken.
  Quelle und Vergleich mit der einfachen Hochrechnung stehen in der App unter „So wird gerechnet“.
- **Kachel „Gewicht“:** nächstes Ziel, Restabstand, ungefähre Restzeit; Antippen öffnet alle Ziele.
- **Sonderfälle:** zu wenige Messungen, Stillstand (unter 0,1 kg/Woche), Trend in die falsche Richtung oder Ziel jenseits
  des Plateaus zeigen einen Hinweis statt einer Zahl.
- Ziele sind Teil des Backups (Export, Wiederherstellen, Teil-Import).
- Neu: „Was ist neu?“ unter Daten.

## 3.3.2 – 02.12.2026
- Barcode-Scanner liest auch leicht unscharfe Strichcodes; Autofokus und Zoom, wo das Gerät es erlaubt.

## 3.3.1 – 02.12.2026
- Titel in der Kopfleiste auf dem iPhone wieder scharf.

## 3.3.0 – 02.12.2026
- iPhone-Prüfung: Speichern-Knopf in langen Formularen bleibt sichtbar, größere Tippflächen, keine abgeschnittenen
  Beschriftungen, bessere Lesbarkeit.

## 3.2.0 – 01.12.2026
- Unabhängige Codeprüfung für iPhone, Samsung/Android und Rechenlogik mit zahlreichen Korrekturen.
- Barcode-Erkennung ohne Internet, genauerer Samsung-Health-Import, stabilere Verbrauchsschätzung.

## 3.1.0 – 01.12.2026
- Neues Design für alle Ansichten.
