---
id: datenbank-pruefung-backup-und-reset
title: Datenbank-Prüfung, lokales Backup, Zurücksetzen und Änderungsprotokoll
description: Unter Einstellungen → Import / Export prüfen Sie die aktuelle Datenbankversion, exportieren oder importieren die lokale SQLite-Datenbank (pos420-backup.db)…
---

# Datenbank-Prüfung, lokales Backup, Zurücksetzen und Änderungsprotokoll

[badge:Android-App (QuixPOS):default]

> [!NOTE]
> Unter **Einstellungen → Import / Export** prüfen Sie die aktuelle **Datenbankversion**, exportieren oder importieren die lokale SQLite-Datenbank (`pos420-backup.db`), versenden eine schlanke Datenbanksicherung per E-Mail (`pos420-backup-slim.db`), migrieren auf einer leeren Kasse Bestandsdaten aus **JTL-POS** oder setzen die lokale Datenbank vollständig zurück. Beim App-Start überwacht QuixPOS automatisch die Struktur aller Tabellen (und verhindert in der Web-Version konkurrierende Tab-Zugriffe). Über **Über QuixPOS**, das 3-Kanal-**Changelog** und `https://quixpos.com/bugs` behalten Sie Versionen, Änderungen und Fehlerberichte im Blick.

## Wo Sie die Funktion finden / Voraussetzungen

- **Datenbank-Werkzeuge & Version:** **Einstellungen → Import / Export**
- **Über QuixPOS (Android):** Tippen Sie in der Artikelansicht auf die **Logo-Kachel** links oben (im Web öffnet derselbe Tipp den Dialog **Demo-Modus**).
- **In-App-Changelog (3 Direkt-APK-Kanäle):** Bei der Direkt-APK-Ausgabe erreichbar über **Einstellungen → Admin → Changelog ansehen** sowie über den **Info**-Dialog auf der Kassenoberfläche, sobald ein Update verfügbar ist (in der Google-Play-Store-Ausgabe erfolgen Updates ausschließlich über Google Play; das vollständige Änderungsprotokoll bleibt jederzeit über **Über QuixPOS → Changelog ansehen** abrufbar).

## Datenbankversion und automatische Schema-Upgrades

Ganz oben unter **Einstellungen → Import / Export** zeigt das schreibgeschützte Feld **Datenbankversion** die aktuell aktive lokale SQLite-Schemaversion (derzeit Version **`11`**).

- **Automatische Upgrades:** Nach einem App-Update führt QuixPOS fehlende Schemaschritte beim Start automatisch nacheinander aus, ohne Ihre Belege, Einstellungen oder Z-Berichte zu verlieren.
- **Sichere Downgrades (ab Version 8):** Die lokale Datenbank speichert zu neueren Upgrades passende Rückschritte, sodass bei einem gezielten Wechsel zwischen Update-Kanälen (z. B. von **Snapshot** zurück auf **Candidate** oder **Release**) auch ein kontrolliertes Schema-Downgrade unterstützt wird.

## Lokale Datenbank exportieren, per E-Mail senden und importieren

| Aktion unter „Import / Export“ | Funktionsweise & Ergebnis |
| --- | --- |
| **Datenbank exportieren** | Pausiert kurz die Synchronisation, schließt die SQLite-Datenbank sauber und speichert eine vollständige 1:1-Kopie als **`pos420-backup.db`** im App-Downloads-Ordner. Ab Android 10 wird zusätzlich automatisch eine Kopie im öffentlichen Ordner **Downloads** abgelegt (*„Gespeichert. Auch nach Downloads kopiert.“*). Unter **Gespeicherter Pfad** zeigt QuixPOS den exakten Pfad samt kopierbarem `adb pull`-Befehl zum Abholen per PC an. |
| **Datenbank per E-Mail senden** | Erstellt eine kompakte, komprimierte Datenbankkopie **`pos420-backup-slim.db`** mit allen Tabellen (Einstellungen, Belege, Z-Berichte, Kunden, TSE- und SumUp-Daten) **ohne Produktkatalog und Bilder**, hängt bei aktiver TSE zusätzlich das volle TSE-TAR-Archiv samt Metadaten an und versendet alles an den **Empfänger für Sicherungen** (erst aktiv, wenn SMTP und Sicherungsempfänger unter **Einstellungen → E-Mail** eingerichtet sind). |
| **Datenbank importieren** | Öffnet die Android-Dateiauswahl, ersetzt die laufende lokale SQLite-Datenbank vollständig durch die gewählte Datei und lädt Katalog, Einstellungen und Oberfläche sofort neu (*„Datenbank importiert — Katalog neu geladen“*). |
| **Aus JTL-POS importieren** | Übernimmt Einstellungen, Belege, Kartenzahlungen und Z-Berichte aus einem verschlüsselten JTL-POS-Sicherungsarchiv (ZIP mit `POS_DATABASE_` und `POS_R_DATABASE_`), zeigt einen schrittweisen Fortschrittsdialog an, reiht optional S3-Sicherungen ein und verbindet die Cloud-TSE. **Wichtig:** Diese Schaltfläche erscheint **nur**, solange in QuixPOS noch **keine Belege und keine Z-Berichte** vorhanden sind. |

![Einstellungen → Import / Export mit Anzeige der Datenbankversion (11) sowie den Schaltflächen für Export, E-Mail-Backup, Import und Zurücksetzen](/docs/images/kb/android/settings-importexport.avif)

> [!IMPORTANT]
> **Wichtiger Hinweis zur Trennung bei eingebettetem Server:** Alle Datenbank-Aktionen unter **Einstellungen → Import / Export** betreffen **ausschließlich die lokale Kassen-Datenbank (`pos420.db`)**. Wenn Sie den [eingebetteten Android-Server](/docs/eingebetteter-android-server) verwenden, liegt dessen Backend-Datenbank (`dash.db`) vollständig getrennt davon und wird über **QuixPOS Mgmt → Einstellungen → Backups** gesichert (siehe [Server-Backups, VFS-Wiederherstellung, Import/Export und Systemgesundheit](/docs/backups-import-export-und-vfs)).

## Datenbank zurücksetzen (Werkseinstellung der lokalen Kasse)

Wenn Sie ein Kassen-Tablet komplett neu aufsetzen oder Testdaten entfernen möchten:

- **Export-Schutz ab dem ersten Beleg:** Sobald mindestens **ein Beleg** in der lokalen Datenbank vorhanden ist, sperrt QuixPOS die Schaltfläche **Datenbank zurücksetzen** automatisch und zeigt den Hinweis *„Datenbank erst exportieren, um das Zurücksetzen zu aktivieren.“* an. Führen Sie zuerst einen erfolgreichen **Datenbank exportieren**-Lauf aus — erst danach wird **Datenbank zurücksetzen** freigegeben (bei fehlgeschlagenem Export bleibt die Sperre aktiv; nach dem Import einer Datenbank mit Belegen oder nach einem Reset wird sie automatisch wieder scharfgeschaltet). Der Reparaturdialog beim Start (**Datenbankproblem erkannt**) und der Web-Demomodus bleiben davon unberührt.

1. Öffnen Sie **Einstellungen → Import / Export** (führen Sie bei vorhandenen Belegen zunächst **Datenbank exportieren** aus) und tippen Sie auf **Datenbank zurücksetzen**.
2. Lesen Sie die Warnung im Dialog **Datenbank zurücksetzen?**: *„Löscht alle lokalen Daten (Einstellungen, Katalog, Belege, Abschlüsse) und erzeugt eine leere Datenbank. Das kann nicht rückgängig gemacht werden.“*
3. Bestätigen Sie erneut mit **Datenbank zurücksetzen**.

![Sicherheitsabfrage „Datenbank zurücksetzen?“ vor dem unwiderruflichen Löschen aller lokalen Kassendaten](/docs/images/kb/android/dialog-reset-database-confirm.avif)

QuixPOS stoppt alle Hintergrunddienste (Sync, SumUp, TSE, S3-Sicherung), entfernt alle lokalen Tabellen vollständig, legt eine frische leere Datenbank an (im Demo-Modus werden Beispieldaten neu eingespielt) und startet die Oberfläche neu (*„Datenbank zurückgesetzt“*). Die separate Datenbank des eingebetteten Android-Servers bleibt dabei unberührt.

## Automatische Datenbank-Prüfung beim App-Start & „Datenbank gesperrt“

### 1. Integritätsprüfung beim Start („Datenbankproblem erkannt“)
Bei jedem App-Start prüft QuixPOS nach der Schema-Initialisierung schreibgeschützt, ob alle **12 erforderlichen Tabellen** (Einstellungen, Downgrades, Kategorien, Produkte, Bilder, Belege, Abschlüsse, SumUp-Transaktionen, Ledger, Kunden, Kundengruppen, S3-Warteschlange) sowie sämtliche erwarteten Spalten vollständig vorhanden sind.

- **Ist die Datenbank beschädigt oder unvollständig** (z. B. nach einem harten Stromverlust während eines Schreibvorgangs oder einem fehlerhaften Datenbank-Import), öffnet QuixPOS sofort den Dialog **Datenbankproblem erkannt**:
  - Unter **Erkannte Probleme:** listet der Dialog alle fehlenden Tabellen oder Spalten auf.
  - Sie können mit **Abbrechen** versuchen fortzufahren (nicht empfohlen, da Folgefehler oder Datenverlust drohen) oder mit **Datenbank zurücksetzen** einen sauberen Zustand wiederherstellen (löscht alle lokalen Daten; spielen Sie danach ggf. eine intakte Sicherung wieder ein).

### 2. Exklusiver Webspeicher in der Browser-Version („Bereits in einem anderen Tab geöffnet“)
In der **Web-Version** erlaubt der Browser immer nur genau **einem** geöffneten Tab gleichzeitig den Schreibzugriff auf die lokale Datenbank (**Exklusiver Webspeicher**). Öffnen Sie QuixPOS versehentlich in einem zweiten Tab oder Fenster, erscheint der Schutzbildschirm **Bereits in einem anderen Tab geöffnet**:

- Wechseln Sie zum bereits aktiven QuixPOS-Tab **oder** schließen Sie die anderen QuixPOS-Tabs.
- Der gesperrte Tab prüft automatisch alle **4 Sekunden** (sowie sofort beim Fensterfokus oder beim Schließen des anderen Tabs), ob die Datenbank wieder frei ist, oder Sie nutzen **Erneut versuchen** bzw. **Tab neu laden**.

## Über QuixPOS, 3-Kanal-Changelog und Fehlerberichte

### Dialog „Über QuixPOS“ (Android)
Tippen Sie im Katalog auf die **Logo-Kachel** links oben, öffnet sich **Über QuixPOS** mit allen wichtigen, markier- und kopierbaren Diagnoseangaben:
- **Website:** `https://quixpos.com/`
- **Changelog:** Direktlink **Changelog ansehen** (`https://quixpos.com/android_changelog/`)
- **Kassen-Seriennummer:** die in den TSE-Einstellungen hinterlegte Kassen-ID
- **Version & Versionscode:** Release-Versionsname (`Version: …`) sowie Android-`versionCode` (`Versionscode: …`) bei APK- und Google-Play-AAB-Builds
- **Build-ID (`Pos420`) sowie eingebettete Server-Build-IDs (`dashrust`, `dashfront`):** die exakt installierte App-Build-Kennung sowie die zur Build-Zeit eingebetteten `dashrust`- und `dashfront`-Build-IDs des internen Servers (jederzeit offline abrufbar — wichtig für Support-Anfragen und Fehlerberichte)

### Zweisprachiges Changelog & 5-Kanal-Versionsmodell
QuixPOS verwendet für alle Kandidaten- und Produktiv-Releases feste semantische Versionsnummern (`MAJOR.MINOR.PATCH`, z. B. `0.0.1`) über **fünf Release-Kanäle**: **Direkt-APK** (`Release` + `pos.quixpos.com`, `Candidate`, `Snapshot` + Demo-Web-Apps `posdemo.quixpos.com` / `posdemo2.quixpos.com`) sowie **Google Play Store** (`play-release` und `play-candidate`). Das In-App-**Changelog** erreichen Sie in der Direkt-APK-Ausgabe unter **Einstellungen → Admin → Changelog ansehen** sowie über den **Info**-Dialog (bei verfügbarem Update zeigt der **Info**-Dialog zusätzlich direkt bis zu 6 **Neuigkeiten** als Vorschau an; ein Tipp darauf öffnet den vollen Dialog); in der Google-Play-Ausgabe rufen Sie das Änderungsprotokoll jederzeit über **Über QuixPOS → Changelog ansehen** im Browser auf:

- **Vergleich aller 3 Kanäle:** Wechseln Sie oben per Auswahlleiste zwischen **Release**, **Candidate** und **Snapshot**.
- **Änderungszähler & Status:** QuixPOS vergleicht Ihre **installierte Build-ID** mit dem jeweiligen Kanal und zeigt **+N** (neue verfügbare Änderungen), **−N** (Ihr Build ist dem Kanal voraus) oder **Aktuell** (`✓`) an.
- **Details & Browser-Ansicht:** Jeder Änderungs-Eintrag zeigt Datum, Kurz-Commit und Kurzzusammenfassung (auf Deutsch oder Englisch je nach App-Sprache) und lässt sich per Antippen für die ausführliche Beschreibung aufklappen. Über **Im Browser öffnen** rufen Sie denselben Versionsvergleich im Webbrowser auf.

![Dialog „Info“ auf der Kassenoberfläche — bei einem verfügbaren App-Update erscheint hier zusätzlich die Vorschau der Neuigkeiten mit Direktzugang zum 3-Kanal-Changelog](/docs/images/kb/android/dialog-status-info.avif)

### Fehler melden (`quixpos.com/bugs`)
Wenn Sie einen Fehler in QuixPOS finden, melden Sie ihn unter **`https://quixpos.com/bugs`** (direkt verlinkt im **Demo-Modus**-Dialog unter **Für Bug-Reports:**). Geben Sie dabei idealerweise die **Build-ID** (aus **Über QuixPOS**), die **Datenbankversion** (aus **Einstellungen → Import / Export**) und kopierte Fehlermeldungen (z. B. aus dem Sync- oder Sicherungen-Statusdialog) mit an.

## Wichtige Regeln und typische Fehler

- **„Aus JTL-POS importieren“ wird nicht angezeigt:** Der Button erscheint nur auf einer frischen bzw. zurückgesetzten Datenbank ohne Belege und ohne Z-Berichte. Falls bereits Testbelege existieren, setzen Sie die lokale Datenbank vorher über **Datenbank zurücksetzen** zurück.
- **Import bricht mit *„Ungültiges SQLite-Backup (leer)“* oder *„Import fehlgeschlagen“* ab:** Stellen Sie sicher, dass die gewählte Datei tatsächlich eine unbeschädigte QuixPOS-SQLite-Datei (`pos420-backup.db` oder `pos420-backup-slim.db`) ist und nicht versehentlich eine JSON-Einstellungsdatei oder ein ZIP-Archiv.
- **Nach Slim-Import fehlen Artikel und Bilder:** Da `pos420-backup-slim.db` bewusst ohne Produktkatalog und Bilder erzeugt wird, sind Artikel und Produktbilder nach dem Einspielen eines Slim-Backups zunächst leer. Sobald die [Synchronisation](/docs/synchronisation-und-kopplung) wieder läuft, lädt QuixPOS Katalog und Bilder automatisch vollständig vom Server nach.
- **Changelog lässt sich nicht laden (*„Changelog konnte nicht geladen werden“*):** Für das Laden der Kanalstände und Änderungsliste benötigt das Tablet eine aktive Internetverbindung. Tippen Sie bei wiederhergestellter Verbindung auf **Erneut versuchen**.

## Verwandte Themen

- [E-Mail-Versand (SMTP) und automatische S3-Backups](/docs/email-und-s3-backups) — Einrichtung des automatischen E-Mail-Versands für `pos420-backup-slim.db` und fortlaufende S3-Backups
- [Admin-Schutz und PIN-Sperre](/docs/admin-schutz-und-pin) — Auswahl des Android-Update-Kanals (**Release**, **Candidate**, **Snapshot**) und Zugriff auf **App-Updates**
- [Einstellungen per QR-Code oder Datei exportieren und importieren](/docs/einstellungen-import-export-qr) — nur Einstellungen ohne Belegdaten auf andere Kassen übertragen
- [Eingebetteter Android-Server (internes quixPosServer-Backend)](/docs/eingebetteter-android-server) — Trennung zwischen lokaler Kassen-DB (`pos420.db`) und eingebetteter Server-DB (`dash.db`)
- [Demomodus und Beispieldaten](/docs/demomodus-und-beispieldaten) — Verhalten von **Datenbank zurücksetzen** und Link zu `quixpos.com/bugs` im Demo-Modus
- [Fehlerbehebung: Datenbank gesperrt, interner Server und App-Probleme](/docs/android-datenbank-und-app-probleme) — Lösungen bei beschädigter Datenbank, Startproblemen und Web-Tab-Sperre
