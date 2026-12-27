---
id: email-und-s3-backups
title: E-Mail-Versand (SMTP) und automatische S3-Backups
description: QuixPOS bietet zwei unabhängige Sicherungswege für Ihren Kassenbetrieb: Unter Einstellungen → E-Mail richten Sie einen SMTP-Versand (inklusive integrierter…
---

# E-Mail-Versand (SMTP) und automatische S3-Backups

[badge:Android-App (QuixPOS):default]

> [!NOTE]
> QuixPOS bietet zwei unabhängige Sicherungswege für Ihren Kassenbetrieb: Unter **Einstellungen → E-Mail** richten Sie einen **SMTP-Versand** (inklusive integrierter **Gmail-Einrichtungshilfe**) ein, der beim Tagesabschluss den Z-Bericht als PNG, CSV und TXT sowie eine kompakte Datenbanksicherung samt TSE-TAR-Archiv verschickt. Unter **Einstellungen → Import / Export → S3-Sicherung** aktivieren Sie automatische, laufende **S3-Backups** (auch per 1-Scan-QR aus dem **AWS Manager**), die jeden einzelnen Geschäftsvorfall, jeden Tagesabschluss, TSE-TAR-Exporte und jede Einstellungsänderung zuverlässig über eine Offline-Warteschlange in einen S3-Bucket hochladen.

## Wo Sie die Funktion finden / Voraussetzungen

- **SMTP-Konfiguration & Testversand:** **Einstellungen → E-Mail** (nativer SMTP-Versand ist nur in der Android-App verfügbar, nicht in der Web-Version).
- **S3-Konfiguration & Warteschlange:** **Einstellungen → Import / Export → S3-Sicherung** sowie über das **Sicherungen**-Symbol (Uhr-Pfeil-Symbol) in der oberen App-Leiste.
- Im passiven **Kundendisplay**-Modus sind automatische S3-Backups bewusst deaktiviert.

## E-Mail-Versand (SMTP) einrichten

Unter **Einstellungen → E-Mail** tragen Sie die Zugangsdaten Ihres Postfachs ein und sichern jedes geänderte Feld über die Inline-Schaltfläche **Speichern**:

| Feld | Beschreibung & Regeln |
| --- | --- |
| **Absender** | E-Mail-Adresse, die als Absender (`From`) erscheint (z. B. `kasse@beispiel.de`). |
| **SMTP-Host** | Hostname des Postausgangsservers (z. B. `smtp.gmail.com` oder der SMTP-Server Ihres Providers). |
| **SMTP-Port** | Gültiger Port (`1–65535`). Port **`465`** nutzt direktes SSL/TLS; alle anderen Ports (insbesondere **`587`**) nutzen automatisch **STARTTLS**. |
| **SMTP-Benutzer** | Benutzername für die SMTP-Anmeldung (häufig identisch mit der Absender-Adresse). |
| **SMTP-Passwort** | Passwort bzw. App-Passwort für das SMTP-Konto (maskiertes Feld). |
| **Empfänger für Sicherungen** | Ziel-Adresse für die kompakte SQLite-Datenbanksicherung (`pos420-backup-slim.db`) und den automatischen TSE-TAR-Export. |
| **Empfänger für Kassenabstimmung** | Ziel-Adresse für den Tagesabschlussbericht (Z-Bericht). |

![Einstellungen → E-Mail mit Gmail-Hilfesymbol (?), allen SMTP- und Empfängerfeldern sowie den beiden Test-E-Mail-Schaltflächen](/docs/images/kb/android/settings-email.avif)

### Eingebaute Gmail-Einrichtungshilfe
Tippen Sie rechts neben der Überschrift **E-Mail** auf das **Fragezeichen-Symbol** (**Gmail-Einrichtungshilfe**), um die 3-Schritte-Anleitung **Gmail per SMTP nutzen** einzublenden:
1. **2-Schritt-Bestätigung aktivieren:** Im Google-Konto unter *Sicherheit* einschalten (ohne 2-Schritt-Bestätigung bietet Google keine App-Passwörter an).
2. **App-Passwort erstellen:** `https://myaccount.google.com/apppasswords` öffnen, ein App-Passwort anlegen und das **16-stellige Passwort** kopieren.
3. **Werte eintragen:** **Absender** = Ihre Gmail-Adresse, **SMTP-Host** = `smtp.gmail.com`, **SMTP-Port** = `587`, **SMTP-Benutzer** = Ihre Gmail-Adresse, **SMTP-Passwort** = das 16-stellige App-Passwort (nicht Ihr normales Google-Kontopasswort).

### Testversand und automatischer Versand beim Tagesabschluss
Am Ende des Formulars prüfen Sie beide Versandwege direkt (ungespeicherte Entwürfe werden vor dem Testversand automatisch gespeichert):

- **Test-E-Mail: Sicherung** *(aktiv, sobald alle 5 SMTP-Felder + **Empfänger für Sicherungen** ausgefüllt sind)*:
  - Erstellt eine schlanke, komprimierte SQLite-Datenbankkopie `pos420-backup-slim.db` (**alle Tabellen außer Produktkatalog und Bildern**).
  - Ist eine **TSE** konfiguriert, exportiert QuixPOS zusätzlich das vollständige **TSE-TAR-Archiv** (`tsetar_<Zeitstempel>.tar`) samt Begleit-Metadaten (`tsetar_<Zeitstempel>_meta.txt`), hängt beide Dateien mit an die E-Mail an und reiht das TAR-Archiv bei aktiver S3-Sicherung ebenfalls für S3 ein.
  - Dieselbe Sicherungs-E-Mail können Sie auch jederzeit unter **Einstellungen → Import / Export → Datenbank per E-Mail senden** auslösen.
- **Test-E-Mail: Letzter Abschluss** *(aktiv, sobald alle 5 SMTP-Felder + **Empfänger für Kassenabstimmung** ausgefüllt sind)*:
  - Versendet den zuletzt erzeugten Tagesabschluss (**Kassenabschluss #<Nr>**) als formatierte HTML- und Monospace-E-Mail (inklusive aller zugehörigen Einzelbelege) sowie drei Dateianhängen: `reconciliation-<Nr>.png`, `reconciliation-<Nr>.csv` und `reconciliation-<Nr>.txt`.
- **Automatischer Versand beim Tagesabschluss:** Nach jedem abgeschlossenen [Tagesabschluss](/docs/kassensturz-und-tagesabschluss) verschickt QuixPOS automatisch den Z-Bericht an den **Empfänger für Kassenabstimmung** sowie die Datenbanksicherung inkl. vollständigem TSE-TAR-Archiv an den **Empfänger für Sicherungen** (und reiht Z-Bericht + TSE-TAR in S3 ein).

## Automatische S3-Backups einrichten

Im Abschnitt **Einstellungen → Import / Export → S3-Sicherung** hinterlegen Sie Ihren Amazon-S3-Bucket (oder kompatiblen AWS-S3-Endpunkt). Jeder abgeschlossene Geschäftsvorfall wird vollautomatisch mit allen TSE-Daten in den Bucket hochgeladen:

- **Gesicherte Ereignistypen:** Verkaufsbelege (`receipt`), Retouren (`retoure`), Stornos (`storno`), Rechnungsauslieferungen (`invoice`), Bareinlagen (`deposit`), Barentnahmen (`withdrawal`), Tagesabschlüsse (`reconciliation`), Einstellungsänderungen (`settings`, innerhalb von 1 Sekunde gebündelt) sowie vollständige TSE-TAR-Exporte (`tsetar` + `tsetar_meta` mit SHA-256-Prüfsumme).
- **Dateinamensschema im Bucket:** Alle Dateien landen automatisch in Monatsordnern im Format `<JJJJ-MM>/<Typ>_<JJJJMMTTTHHMMSSmmmZ>.txt` (z. B. `2026-12/receipt_20261226T143012045Z.txt`), TSE-Archive als `<JJJJ-MM>/tsetar_<Zeitstempel>.tar` und `<JJJJ-MM>/tsetar_<Zeitstempel>_meta.txt`.

### Einrichtung per 1-Scan-QR mit dem AWS Manager (empfohlen)

1. Laden Sie bei Bedarf den **[AWS Manager](https://github.com/sebseb7/awsManager/releases)** herunter und erzeugen Sie dort den S3-QR-Code.
2. Öffnen Sie in QuixPOS **Einstellungen → Import / Export → S3-Sicherung** und tippen Sie auf **Aus AWS Manager scannen** (unterhalb des Buttons zeigt die App ebenfalls den Direktlink zum AWS Manager).
3. Scannen Sie auf Android direkt per Kamera den vom AWS Manager erzeugten QR-Code (oder wählen Sie eine JSON-/QR-Bilddatei).
4. QuixPOS übernimmt **S3 Bucket**, **S3 Region**, **S3 Access Key** und **S3 Secret Key** automatisch und startet den Backup-Dienst neu (*„S3-Sicherungseinstellungen aus AWS Manager übernommen“*).

Alternativ pflegen Sie die vier Felder manuell per Inline-**Speichern**:

| Feld | Beschreibung & Hinweise |
| --- | --- |
| **S3 Bucket** | Bucket-Name oder Pfad-URI mit optionalem Präfix (z. B. `mein-kassen-bucket` oder `s3://mein-bucket/filiale1/`). Pflichtfeld. |
| **S3 Region** | AWS-Region, z. B. `eu-central-1`. Optional – bleibt das Feld leer, ermittelt QuixPOS die Region automatisch. |
| **S3 Access Key** | IAM Access Key ID (empfohlen: eingeschränkter IAM-Benutzer mit ausschließlicher `PutObject`-Berechtigung, sodass Daten nicht überschrieben/gelöscht werden können). Pflichtfeld. |
| **S3 Secret Key** | Zugehöriger IAM Secret Access Key (maskiertes Feld). Pflichtfeld. |

![Einstellungen → Import / Export → S3-Sicherung mit „Aus AWS Manager scannen“-Button sowie Feldern für Bucket, Region und IAM-Zugangsdaten](/docs/images/kb/android/settings-s3-backups.avif)

### Vorhandene Belege und Z-Berichte nachsichern
Wenn Sie die S3-Sicherung erstmals aktivieren oder auf einen **neuen S3-Bucket** wechseln (bei einem Bucket-Wechsel werden die lokalen S3-Sync-Markierungen zurückgesetzt), zählt QuixPOS automatisch alle noch ungesicherten Belege und Z-Berichte und zeigt den Dialog **Vorhandene Daten mit S3 synchronisieren?**:

- Tippen Sie auf **Alles synchronisieren**, um alle bisherigen Belege und Tagesabschlüsse mit Fortschrittsbalken in die Upload-Warteschlange einzureihen.
- Denselben Vorgang können Sie später jederzeit über die Schaltfläche **Ungesicherte Daten synchronisieren (<Anzahl>)** im Abschnitt **S3-Sicherung** anstoßen.

## Offline-Warteschlange und App-Leisten-Dialog „Sicherungen“

Alle S3-Uploads laufen über eine ausfallsichere lokale Warteschlange in der SQLite-Datenbank:

- **Offline-fähig mit automatischer Wiederholung:** Ist das Tablet kurzzeitig offline, bleiben alle Ereignisse als **Ausstehend** bzw. **Fehlgeschlagen** lokal gespeichert. QuixPOS versucht den Upload alle **30 Sekunden** automatisch erneut (maximal 5 aufeinanderfolgende Fehler pro Durchlauf, um Netzlast zu vermeiden).
- **Manuell erneut senden:** Tippen Sie im Einstellungsbereich **S3-Sicherung** oder im App-Leisten-Dialog **Sicherungen** auf **Warteschlange erneut senden**.
- **App-Leisten-Symbol „Sicherungen“:**
  - **Grün / Akzentfarbe:** S3-Backup ist aktiv und die Warteschlange ist leer (alles hochgeladen).
  - **Rot:** Mindestens ein Eintrag wartet noch auf den Upload oder ist fehlgeschlagen.
  - **Grau / gedimmt:** S3-Sicherung ist nicht konfiguriert oder gestoppt (bei leerer Warteschlange).
- **Detailansicht per langem Drücken:** Öffnen Sie den Dialog **Sicherungen** über das App-Leisten-Symbol und halten Sie einen Eintrag in der **Offenen Warteschlange** für **1,5 Sekunden** gedrückt, um **Sicherungsdetails** (Warteschlangen-ID, Status, Ereignistyp, Entitäts-ID, Versuche, Zeitstempel, Nutzdatengröße, vollständiger Objektschlüssel und exakte Fehlermeldung) anzuzeigen und zu kopieren.

![App-Leisten-Dialog „Sicherungen“ mit S3-Statusübersicht, offener Upload-Warteschlange und Schaltfläche „Warteschlange erneut senden“](/docs/images/kb/android/dialog-backups.avif)

## Wichtige Regeln und typische Fehler

- **Test-E-Mail für Kassenabschluss scheitert mit *„Noch kein Tagesabschluss vorhanden“*:** Führen Sie zuerst mindestens einen [Tagesabschluss](/docs/kassensturz-und-tagesabschluss) aus, bevor Sie **Test-E-Mail: Letzter Abschluss** testen.
- **SMTP-Anmeldung bei Gmail schlägt fehl:** Gmail akzeptiert für SMTP niemals das normale Kontopasswort. Aktivieren Sie die 2-Schritt-Bestätigung und tragen Sie ein 16-stelliges App-Passwort ein (Port `587`).
- **E-Mail-Button ist ausgegraut:** Für **Test-E-Mail: Sicherung** bzw. **Datenbank per E-Mail senden** müssen alle fünf SMTP-Felder (**Absender**, **SMTP-Host**, **SMTP-Port**, **SMTP-Benutzer**, **SMTP-Passwort**) sowie **Empfänger für Sicherungen** befüllt und der Port gültig (`1–65535`) sein. Analog erfordert **Test-E-Mail: Letzter Abschluss** den **Empfänger für Kassenabstimmung**.
- **S3-Upload meldet Zugriffs- oder Signaturfehler:** Prüfen Sie in **Sicherungsdetails** die genaue Fehlermeldung. Häufige Ursachen sind falsche Geräteuhrzeit (AWS SigV4 verlangt korrekte Uhrzeit), falsche **S3 Region**, fehlende `s3:PutObject`-Berechtigung des IAM-Schlüssels oder ein Tippfehler im Bucket-Namen.
- **S3-Zugangsdaten auf weitere Kassen übernehmen:** Sowohl die **E-Mail**- als auch die **S3-Sicherung**-Einstellungen können bequem über [Einstellungen-QR](/docs/einstellungen-import-export-qr) auf weitere Tablets kopiert werden.

## Verwandte Themen

- [Kassensturz (Zählprotokoll) und Tagesabschluss (Z-Bon)](/docs/kassensturz-und-tagesabschluss) — löst den automatischen Versand von Z-Bericht, Datenbank-Backup und TSE-TAR aus
- [Datenbank-Prüfung, lokales Backup, Zurücksetzen und Änderungsprotokoll](/docs/datenbank-pruefung-backup-und-reset) — manuelles lokales Datenbank-Backup (`pos420-backup.db`) und Datenbanksicherung per E-Mail
- [Einstellungen per QR-Code oder Datei exportieren und importieren](/docs/einstellungen-import-export-qr) — E-Mail- und S3-Zugangsdaten (oder AWS-Manager-QRs) schnell auf weitere Kassen übertragen
- [TSE-Einrichtung (Epson TSE), Zertifikat und Finanzamtsmeldung](/docs/tse-einrichtung-und-betrieb) — Hintergrund zu TSE-Signaturdaten und TAR-Archiven
- [Server-Backups, VFS-Wiederherstellung, Import/Export und Systemgesundheit](/docs/backups-import-export-und-vfs) — Backups des `quixPosServer`-Backends (getrennt von den Kassen-Backups)
