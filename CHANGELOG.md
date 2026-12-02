# IRONLOG – Änderungen

In der App: **Daten › Version · Was ist neu?**

## 3.8.0 – 02.12.2026
- **Bestwerte live im Training:** Wird ein Satz abgehakt, der die bisherige Bestleistung an diesem Gerät schlägt,
  erscheint unter dem Satz eine Marke: „Gewichts-PR · 70 kg“ (mehr Last als je zuvor) oder „e1RM-PR · 84 kg“
  (höhere geschätzte Maximalkraft). Dazu Druckwelle und schwebende Marke am Haken, Vibration und eine kurze Meldung
  mit dem alten Bestwert. Übernommen aus „GymTracker“ (IRONLOG 4.0).
- Verglichen wird mit allen früheren Einheiten (beim Nachtragen: bis zu deren Datum) und mit den Sätzen davor in
  derselben Übung – wer denselben Satz wiederholt, bekommt keine zweite Marke. Ohne Vorgeschichte gibt es keinen
  Bestwert; Aufwärmsätze zählen nicht.
- „Gewichts-PR“ zeigt die Last des Satzes (nicht das hochgerechnete e1RM). Pin-Geräte: „Stufen-PR · Pin 8“ bzw.
  „Bestwert · Pin 7 × 12“, weil ein e1RM in Pin-Stufen nichts aussagt.
- Bei „Bewegung reduzieren“ entfällt die Animation, die Marke bleibt. Reine Anzeige – gespeichert wird nichts Neues.

## 3.7.0 – 02.12.2026
- **Workout-Recap:** jede gespeicherte Einheit als Bild (1080 × 1350) in drei Stilen – OLED Carbon, Nebula Glow,
  Telemetrie. Auf der Karte: Arbeitssätze, Tonnage, Dauer, Energie, neue Bestwerte (e1RM gegenüber allen früheren
  Einheiten), Muskelgruppen nach Arbeitssätzen und die Top-Übungen. Übernommen aus „GymTracker“ (IRONLOG 4.0).
- Erreichbar nach dem Abschließen im Training („Recap-Karte“) und im Verlauf an jeder Einheit („Recap“).
- **Speichern:** auf iPhone und Android über das Teilen-Menü (dort „Bild sichern“ oder direkt verschicken), am Rechner
  als PNG-Download, in der Android-App über „Speichern unter“. Die Karte entsteht komplett auf dem Gerät.
- Die Karte übernimmt die Akzentfarbe des gewählten Farbschemas; bei hellen Schemata wird sie für den dunklen Grund
  aufgehellt. Lange Namen werden mit „…“ gekürzt.
- Verlauf: „Löschen“ ist bei Einheiten jetzt ein Symbol, damit Bearbeiten · Recap · Löschen auch auf kleinen iPhones
  nebeneinander passen.

## 3.6.0 – 02.12.2026
- **Neue Umfänge:** Unterarm und Unterschenkel im Check-in – wie Oberarm und Oberschenkel entspannt und angespannt,
  für beide Seiten zusammen oder links/rechts getrennt. Erscheinen in „Aktuelle Maße“, im Check-in-Verlauf und im Backup.
- **Figur:** Unterarme und Unterschenkel werden nach den Maßen gezeichnet (je Seite), beschriftet und als eigene
  Farbzonen eingeordnet (angespannt − entspannt). Ohne diese Maße sieht die Figur aus wie bisher.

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
