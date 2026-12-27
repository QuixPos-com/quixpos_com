---
id: einstellungen-uebersicht-und-stammdaten
title: Einstellungen-Übersicht, Inline-Speichern und Stammdaten
description: Die QuixPOS Android-App bündelt ihre gesamte Konfiguration in zwölf übersichtlichen Einstellungsbereichen – von Basisdaten über Synchronisation, Drucker…
---

# Einstellungen-Übersicht, Inline-Speichern und Stammdaten

[badge:Android-App (QuixPOS):default]

> [!NOTE]
> Die QuixPOS Android-App bündelt ihre gesamte Konfiguration in zwölf übersichtlichen Einstellungsbereichen – von **Basisdaten** über **Synchronisation**, **Drucker**, **SumUp** und **TSE** bis zu **Import / Export**. Alle Textfelder arbeiten mit feldbezogenem Inline-Speichern direkt neben dem geänderten Eingabefeld, während Schalter und Auswahlknöpfe sofort übernommen werden. Im Bereich **Basisdaten** pflegen Sie Firmen- und Standortdaten für Kassenbons und Z-Berichte, das eigene Katalog-Logo, den Standard-Steuersatz für freie Positionen sowie die fortlaufenden Beleg- und Berichtsnummern.

## Wo Sie die Funktion finden / Voraussetzungen

Sie öffnen die Einstellungen jederzeit über das **Zahnrad-Symbol** (**Einstellungen**) ganz links in der oberen App-Leiste der Kassenoberfläche. Zusätzlich besitzen die meisten Statusdialoge in der App-Leiste (z. B. **TSE**, **Drucker**, **Sicherungen**, **Synchronisation**, **Administrator**) ein eigenes Zahnrad-Symbol, das direkt in den passenden Einstellungsbereich springt.

> [!NOTE]
> **Hinweis zum Admin-Schutz:** Ist unter **Einstellungen → Admin** eine **Admin-PIN** hinterlegt und der Schalter **Einstellungen** aktiviert, fragt QuixPOS vor dem Öffnen der Einstellungen automatisch die Admin-PIN ab (siehe [Admin-Schutz und PIN-Sperre](/docs/admin-schutz-und-pin)).

**Darstellung je nach Bildschirmformat:**

- **Querformat und breite Tablets:** Links steht die feste Navigationsleiste mit allen zwölf Bereichen, rechts das zugehörige Einstellungsformular.
- **Schmales Hochformat (Smartphone):** Zuerst erscheint die Liste aller zwölf Bereiche. Nach dem Antippen eines Bereichs öffnet sich das jeweilige Formular; der **Zurück**-Pfeil oben links führt wieder zur Bereichsliste zurück und ein weiteres Antippen zurück zur Kassenoberfläche.

![Kassenoberfläche mit Zahnrad-Symbol und Standortname („Demo Shop“) in der oberen App-Leiste sowie geöffnetem Info-Dialog](/docs/images/kb/android/dialog-status-info.avif)

## Alle 12 Einstellungsbereiche im Überblick

Die Navigationsleiste unter **Einstellungen** enthält in dieser Reihenfolge folgende zwölf Bereiche:

| Nr. | Menüpunkt | Zweck & wichtigste Inhalte | Weiterführende Dokumentation |
| --- | --- | --- | --- |
| 1 | **Basisdaten** | Sprache, Firmen-/Standortdaten, Steuernummer, eigenes Katalog-Logo, Standard-Steuersatz (+ Position), Beleg- und Berichtsnummern | Dieses Dokument & [Oberfläche, Themes & Sprache](/docs/oberflaeche-themes-und-sprache) |
| 2 | **Barcodes** | Code-128-UI-Steuerbarcodes (`X8844`, `X8845`, `X8846`) mit Streifendruck sowie Kundennummern-Regeln für Kundenkarten | [Barcodescanner und UI-Steuerbarcodes](/docs/barcodescanner-und-steuerbarcodes) |
| 3 | **Admin** | Administrator-PIN, geschützte Aktionen (**Kunde anlegen**, **Ausliefern auf Rechnung**, **Einstellungen**) und Android-Update-Kanäle inkl. Changelog | [Admin-Schutz und PIN-Sperre](/docs/admin-schutz-und-pin) |
| 4 | **E-Mail** | SMTP-Serverdaten, Absender, Empfänger für Datenbanksicherungen und Tagesabschlüsse, Gmail-Einrichtungshilfe und Testversand | [E-Mail-Versand (SMTP) und automatische S3-Backups](/docs/email-und-s3-backups) |
| 5 | **Synchronisation** | Eingebetteter Android-Server (optional), mDNS-Netzwerkscan, Host/Port/Zertifikat sowie Kopplung per 6-stelligem Code | [Synchronisation mit dem Server, PIN-Kopplung und mDNS](/docs/synchronisation-und-kopplung) & [Eingebetteter Android-Server](/docs/eingebetteter-android-server) |
| 6 | **Drucker** | ESC/POS-Bondrucker (Netzwerk, Bluetooth LE, USB), Kassenlade, Beleg-/Retouren-/Z-Bon-Vorlagen, ZPL-Etikettendrucker und Druckerfreigabe für den Server | [Bondrucker und Kassenlade](/docs/bondrucker-escpos-und-ble) & [Hintergrund-Druckerfreigabe](/docs/druckerfreigabe-hintergrunddienst) |
| 7 | **SumUp** | Kartenzahlungsvariante (**Solo** über Cloud-API oder **Lite/Air** über Android-SDK), Zugangsdaten, Lesegeräte-Kopplung und AWS-IoT-Webhooks | [SumUp einrichten: Zugangsdaten, API-Key und Webhooks](/docs/sumup-einrichtung-und-zugangsdaten) |
| 8 | **TSE** | Cloud-TSE (Primär), Epson-Drucker-TSE, Zertifikat, offene Transaktionen, Finanzamt-Kassenmeldung (§ 146a AO) und benutzerdefinierte Signatur | [TSE-Einrichtung (Epson TSE), Zertifikat und Finanzamtsmeldung](/docs/tse-einrichtung-und-betrieb) |
| 9 | **Oberfläche** | Farbdesign (**Dunkel**, **Gruvbox**, **Hell**, **Eigen** inkl. Farbeditor und Vorlagen) sowie Katalog-Kachelgröße (**S**, **M**, **L**, **XL**) | [Oberfläche, Kachelgröße, eigenes Logo, Themes, Sprache und Töne](/docs/oberflaeche-themes-und-sprache) |
| 10 | **Kundendisplay** | Umschalten des Geräts in den passiven Kundendisplay-Modus (**Uhr & Produktlaufband** oder **Kategorie-Matrix**) | [Kundendisplay, Showroom-Modus und Kategorie-Matrix](/docs/kundendisplay-showroom-und-matrix) |
| 11 | **Website-Lesezeichen** | Dauerhafte Web-App-Tabs in der POS-App-Leiste sowie optionales lokales HTTPS-Zertifikat für Lesezeichen-Ansichten | [Website-Lesezeichen und integriertes QuixPOS Mgmt](/docs/website-lesezeichen-und-quixpos-mgmt) |
| 12 | **Import / Export** | Datenbankversion, SQLite-Export/-Import, Datenbank per E-Mail, JTL-POS-Import, Datenbank zurücksetzen, S3-Sicherung und Einstellungen-QR | [Einstellungen per QR-Code oder Datei](/docs/einstellungen-import-export-qr) & [Datenbank-Prüfung, Backup und Reset](/docs/datenbank-pruefung-backup-und-reset) |

![Einstellungen → Barcodes mit linker Navigationsleiste aller zwölf Bereiche, UI-Steuerbarcodes (X8844–X8846) und Kundennummern-Regeln](/docs/images/kb/android/settings-barcodes.avif)

![Einstellungen → Website-Lesezeichen mit URL-Karten, Aktionssymbolen und lokalem HTTPS-Zertifikat](/docs/images/kb/android/settings-websitebookmarks.avif)

## Funktionsweise des Inline-Speicherns

QuixPOS verzichtet in den Einstellungsformularen bewusst auf eine zentrale „Speichern“-Schaltfläche am unteren Seitenende. Stattdessen greift ein direktes, feldbezogenes Speicherprinzip:

1. **Einzeilige Textfelder:** Sobald Sie den Inhalt eines Feldes gegenüber dem zuletzt gespeicherten Wert verändern, erscheint rechts direkt neben dem Feld die Schaltfläche **Speichern**.
   - Tippen Sie auf **Speichern** oder bestätigen Sie direkt über die **Fertig**-Taste der Bildschirmtastatur, um genau dieses Feld sofort in die lokale Datenbank zu schreiben.
   - Nach erfolgreichem Speichern verschwindet die Schaltfläche **Speichern** wieder.
2. **Mehrzeilige Textfelder** (z. B. **Serverzertifikat (PEM, optional)**, **Zertifikat-PEM (optional)** oder Belegvorlagen): Bei ungespeicherten Änderungen erscheint die Schaltfläche **Speichern** (bzw. **Zertifikat-PEM speichern**) direkt unterhalb des Textfelds.
3. **Sofortige Übernahme ohne Speichern-Button:** Alle Schalter, Auswahlleisten (z. B. **Sprache**, **Design**, **Kachelgröße**, **Standard-Steuersatz (+ Position)**, **Update-Kanal**), das Verschieben oder Löschen von Listeneinträgen sowie das Zurücksetzen von Vorlagen oder des Logos werden unmittelbar beim Antippen gespeichert.

> [!IMPORTANT]
> **Wichtiger Hinweis:** Solange neben einem geänderten Textfeld noch die Schaltfläche **Speichern** sichtbar ist, liegt der neue Wert nur als Entwurf vor und geht verloren, wenn Sie den Einstellungsbereich ohne Speichern verlassen. Einzige Ausnahme: Im Bereich **E-Mail** speichern die Test-Buttons ungespeicherte Entwürfe automatisch vor dem Testversand.

## Stammdaten unter „Basisdaten“ pflegen

Der Bereich **Einstellungen → Basisdaten** fasst alle grundlegenden Unternehmens-, Sprach- und Nummernkreisdaten der Kasse zusammen:

![Einstellungen → Basisdaten mit Sprachauswahl, Firmen- und Standortdaten sowie Katalog-Logo](/docs/images/kb/android/settings-baseinfo.avif)

### 1. Sprache
Über die Auswahl **Englisch**, **Deutsch** (Standard) oder **Eigen** legen Sie die Sprache der Kassenoberfläche fest. Über **Eigen** können Sie eine angepasste Sprachdatei hochladen, herunterladen oder einzelne Texte direkt in der App bearbeiten (Details siehe [Oberfläche, Themes und Sprache](/docs/oberflaeche-themes-und-sprache)).

### 2. Firmen- und Standortdaten

| Feld | Standardwert | Verwendung in QuixPOS |
| --- | --- | --- |
| **Firma** | leer | Erscheint im Kopfbereich von Kassenbons, Retourenbelegen, Tagesabschlüssen (Z-Bons) sowie im Datenblatt für die Finanzamt-Kassenmeldung (§ 146a AO). |
| **Standortname** | leer | Wird dauerhaft in der oberen App-Leiste rechts neben dem Zahnrad-Symbol angezeigt sowie als Filiale/Standort auf Belegen und Z-Berichten ausgegeben. |
| **Adresse** | leer | Straßenangabe für Belegkopf, Tagesabschluss und § 146a-AO-Datenblatt. |
| **PLZ** | leer | Postleitzahl für Belegkopf, Tagesabschluss und Finanzamt-Meldung. |
| **Ort** | leer | Ortsname für Belegkopf, Tagesabschluss und Finanzamt-Meldung. |
| **Währung** | `EUR` | ISO-4217-Währungscode (Großbuchstaben, z. B. `EUR`), der für Preisformatierung und Belege gilt. |
| **Steuernummer** | leer | Steuernummer oder USt-IdNr. für Belege, Tagesabschlussberichte und das Finanzamt-Meldedatenblatt. |

### 3. Logo in der Artikelansicht
Unter **Logo in der Artikelansicht** ersetzen Sie auf Wunsch das standardmäßige QuixPOS-Logo auf der obersten Katalog-Kachel durch Ihr eigenes Firmenlogo:
1. Tippen Sie auf **Bild wählen** und wählen Sie eine gültige Bilddatei vom Gerät aus.
2. QuixPOS verkleinert das Bild automatisch proportional auf maximal 512 Pixel Kantenlänge und zeigt sofort eine Kachelvorschau an.
3. Über **Zurücksetzen** kehren Sie jederzeit zum Standard-QuixPOS-Logo zurück.

### 4. Standard-Steuersatz (+ Position)
Über die drei Auswahlknöpfe **0%**, **7%** und **19%** (Standard: **19%**) definieren Sie den vorausgewählten Mehrwertsteuersatz beim Anlegen freier Positionen über **+ Position** an der Kasse (siehe [Bon erstellen, Positionen bearbeiten und freie Artikel](/docs/bon-erstellen-und-bearbeiten)). Die Änderung gilt sofort für neue freie Positionen.

### 5. Belegnummern und Berichtsnummern
QuixPOS vergibt Belegnummern automatisch beim Öffnen eines neuen Belegs und Berichtsnummern fortlaufend beim Ausführen eines Tagesabschlusses (Z-Bon). Unter **Belegnummern** und **Berichtsnummern** sehen Sie jeweils live die Vorschau der nächsten Nummer (z. B. `Nächste: R-00001` bzw. `Nächste: #1`).

| Einstellung | Standardwert | Regeln & Wirkung |
| --- | --- | --- |
| **Präfix** | `R-` | Vorangestellte Zeichenfolge jeder Belegnummer (z. B. `R-` oder `K1-`). Führende/abschließende Zeichen bleiben beim Speichern unverändert erhalten. |
| **Nummernlänge** | `5` | Mindestanzahl der mit Nullen aufgefüllten Ziffern (mindestens `1`). Bei Länge `5` und Nummer `1` entsteht `R-00001`. |
| **Nächste Beleg-Nr.** | `1` | Nächste zu vergebende laufende Belegnummer. **Kann nur erhöht, niemals verringert werden.** |
| **Nächste Berichts-Nr.** | `1` | Nächste zu vergebende Z-Berichtsnummer (`#1`, `#2`, …). **Kann nur erhöht, niemals verringert werden.** |

## Wichtige Regeln und typische Fehler

- **Beleg- und Berichtsnummern lassen sich nicht zurückdrehen:** Um lückenlose, revisionssichere Nummernkreise sicherzustellen, erlaubt QuixPOS ausschließlich das **Erhöhen** der nächsten Beleg- oder Berichtsnummer (etwa bei der Übernahme einer bestehenden Kassennummerierung aus einem Vorgängersystem). Bei ungültiger Eingabe oder zu niedrigem Wert erscheinen die Meldungen:
  - *„Die nächste Beleg-Nr. muss eine positive ganze Zahl sein.“* / *„Die nächste Beleg-Nr. muss mindestens <Min> sein (kann nicht verringert werden).“*
  - *„Die nächste Berichts-Nr. muss eine positive ganze Zahl sein.“* / *„Die nächste Berichts-Nr. muss mindestens <Min> sein (kann nicht verringert werden).“*
- **Änderung wird nach Verlassen nicht übernommen:** Prüfen Sie vor dem Zurückwechseln zur Kasse, dass neben geänderten Textfeldern kein aktiver **Speichern**-Button mehr steht.
- **Bild wird beim Logo-Upload abgelehnt:** Erscheint *„Bitte eine gültige Bilddatei auswählen.“*, wählen Sie eine reguläre Rasterbilddatei (z. B. PNG, JPEG oder WebP) aus dem Gerätespeicher statt einer beschädigten oder nicht unterstützten Datei.
- **Kundennummern-Regeln gesucht:** Regeln zur Zuordnung gescannter Kundenkarten (Code-128-Muster) zu Kundengruppen befinden sich nicht unter **Basisdaten**, sondern im eigenen Einstellungsbereich **Einstellungen → Barcodes** (siehe [Kunden zuordnen und Kundengruppen-Regeln](/docs/kasse-kunden-und-kundengruppen)).

## Verwandte Themen

- [Erstinbetriebnahme der QuixPOS Android-App](/docs/erstinbetriebnahme-android) — empfohlene Reihenfolge zur vollständigen Ersteinrichtung einer neuen Kasse
- [Oberfläche, Kachelgröße, eigenes Logo, Themes, Sprache und Töne](/docs/oberflaeche-themes-und-sprache) — ausführliche Anleitung zu Design-Paletten, eigener Sprache, Kachelgrößen und Katalog-Logo
- [Admin-Schutz und PIN-Sperre](/docs/admin-schutz-und-pin) — wenn Sie den Zugriff auf die Einstellungen per Admin-PIN schützen möchten
- [Einstellungen per QR-Code oder Datei exportieren und importieren](/docs/einstellungen-import-export-qr) — Stammdaten und Nummernkreise bequem auf weitere Kassen übertragen
- [Kassenoberfläche, App-Leiste und Navigation](/docs/kassenoberflaeche-und-navigation) — Überblick über alle Symbole in der oberen App-Leiste inkl. Standortname
- [TSE-Einrichtung (Epson TSE), Zertifikat und Finanzamtsmeldung](/docs/tse-einrichtung-und-betrieb) — nutzt die hier gepflegten Firmen- und Steuerdaten für das § 146a-AO-Meldedatenblatt
