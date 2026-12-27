---
id: einstellungen-import-export-qr
title: Einstellungen per QR-Code oder Datei exportieren und importieren
description: Mit Einstellungen-QR unter Einstellungen → Import / Export übertragen Sie ausgewählte Einstellungsgruppen (wie Stammdaten, E-Mail, TSE, Sync, SumUp…
---

# Einstellungen per QR-Code oder Datei exportieren und importieren

[badge:Android-App (QuixPOS):default]

> [!NOTE]
> Mit **Einstellungen-QR** unter **Einstellungen → Import / Export** übertragen Sie ausgewählte Einstellungsgruppen (wie **Stammdaten**, **E-Mail**, **TSE**, **Sync**, **SumUp**, **S3-Sicherung**, **TxCnt**, **Eigene Sprache** und **Eigenes Design**) in Sekunden per QR-Code, Ausdruck, Bild-Teilen oder Datei auf weitere Kassen-Tablets. Sicherheits- und gerätespezifische Daten wie das **TSE-Auth-Token**, die **Admin-PIN** oder die **SumUp-Geräte-ID** werden dabei gezielt ausgespart, und Beleg-/Berichtsnummern lassen sich niemals nach unten zurückdrehen.

## Wo Sie die Funktion finden / Voraussetzungen

Die beiden Aktionen **Einstellungen-QR exportieren** und **Einstellungen-QR importieren** befinden sich im unteren Bereich von **Einstellungen → Import / Export** unter der Überschrift **Einstellungen-QR**.

- **Für den Kamera-Scan** auf Android benötigt QuixPOS die Kamera-Berechtigung.
- **Für „QR drucken“** muss unter **Einstellungen → Drucker** ein Bondrucker eingerichtet sein (andernfalls wird der Drucken-Button ausgeblendet).

![Einstellungen → Import / Export mit Datenbank-Werkzeugen, S3-Sicherung und den darunterliegenden Einstellungen-QR-Aktionen](/docs/images/kb/android/settings-importexport.avif)

## Alle 9 auswählbaren Einstellungsgruppen im Überblick

Beim Export wählen Sie über Kontrollkästchen unter **Einbeziehen** gezielt aus, welche Gruppen in den QR-Code aufgenommen werden (standardmäßig sind alle 9 Gruppen angehakt; es werden jeweils nur tatsächlich ausgefüllte Felder exportiert):

| Gruppe (UI-Bezeichnung) | Übertragene Einstellungen | Besonderheiten beim Import |
| --- | --- | --- |
| **Stammdaten** | Firma, Standortname, Adresse, PLZ, Ort, Währung, Steuernummer, Sprache, Beleg-Präfix, Beleg-Nummernlänge, Standard-Steuersatz (+ Position), Kundennummern-Regeln, UI-Steuerbarcodes | Eigenes Katalog-Logo wird **nicht** mitübertragen. |
| **E-Mail** | Absender, SMTP-Host, SMTP-Port, SMTP-Benutzer, SMTP-Passwort, Empfänger für Sicherungen, Empfänger für Kassenabstimmung | Enthält das SMTP-Passwort im Klartext – QR sicher verwahren! |
| **TSE** | Cloud-TSE-Protokoll, TSE-Server-Host, TSE-Server-Port, EAS-Code (Bind-PIN), Kassen-Seriennummer | **TSE-Auth-Token wird NIE exportiert.** Beim Import wird ein vorhandenes TSE-Auth-Token am Zielgerät geleert und der TSE-Dienst neu gestartet – verbinden Sie die Cloud-TSE am Zielgerät anschließend neu (Epson-Hardware-TSE-PINs sind ebenfalls nicht im QR). |
| **Sync** | Host / IP, Port, Serverzertifikat (kompaktiert), Auth-Token, Mandant-ID | Startet Sync neu. Zeigen die importierten Daten auf einen anderen Shop, greift automatisch die Datenbank-UUID-Prüfung (siehe [Synchronisation und Kopplung](/docs/synchronisation-und-kopplung)). |
| **SumUp** | Händlercode, API-Schlüssel, Primär-Terminal-ID, Webhook-URL sowie AWS-IoT-Webhook-Felder (Endpunkt, Region, MQTT-Topic, Client-ID-Präfix, Access Key, Secret Key) | Die gerätespezifische IoT-Geräte-ID wird **nie** übertragen, sodass jedes Terminal seine eigene eindeutige Client-ID behält. |
| **S3-Sicherung** | S3 Bucket, S3 Region, S3 Access Key, S3 Secret Key | Startet den S3-Dienst neu; bei neuem oder geändertem Bucket fragt QuixPOS direkt, ob vorhandene Belege und Z-Berichte nachsynchronisiert werden sollen. |
| **TxCnt** | Zählerstand für nächste Beleg-Nr. und nächste Berichts-Nr. | **Streng monoton:** Ein importierter Zähler wird nur übernommen, wenn er **größer oder gleich** dem aktuellen Stand am Zielgerät ist – laufende Nummern werden niemals zurückgedreht. |
| **Eigene Sprache** | Gespeicherter benutzerdefinierter Sprachkatalog (JSON) | Lädt die benutzerdefinierte Sprache am Zielgerät sofort neu. |
| **Eigenes Design** | Gespeicherte benutzerdefinierte Farbpalette (JSON) | Lädt das benutzerdefinierte Farbdesign am Zielgerät sofort neu. |

### Bewusst NICHT über Einstellungen-QR übertragen
Folgende gerätespezifische oder lokal gebundene Daten bleiben immer auf dem jeweiligen Gerät und sind **nicht** im Einstellungen-QR enthalten:
- **Admin-PIN** und Admin-Schutzschalter
- **Drucker-Konfigurationen**, ZPL-Drucker und Belegvorlagen
- **Website-Lesezeichen** und das lokale Lesezeichen-HTTPS-Zertifikat
- **Eingebetteter Android-Server** (Schalter, Netzwerk-Modus, Port)
- **Kundendisplay-Modus**
- **Eigenes Katalog-Logo**
- **TSE-Auth-Token** und **SumUp-IoT-Geräte-ID**

## Einstellungen als QR-Code exportieren, drucken oder teilen

1. Öffnen Sie **Einstellungen → Import / Export** und tippen Sie auf **Einstellungen-QR exportieren**.
2. Wählen Sie unter **Einbeziehen** die gewünschten Gruppen ab oder an.
   - QuixPOS aktualisiert den QR-Code live und listet unter **<Anzahl> Felder enthalten** exakt auf, welche Einstellungsfelder im Code stecken.
   - Sind in den gewählten Gruppen keine Felder befüllt, erscheint der Hinweis *„Für die gewählten Gruppen sind noch keine übertragbaren Einstellungen gesetzt.“*
3. Nutzen Sie den angezeigten QR-Code direkt auf eine von drei Arten:
   - **Direkt vom Bildschirm abfotografieren/scannen** mit dem Zielgerät.
   - **QR drucken** *(sofern ein Bondrucker konfiguriert ist)*: Druckt den QR-Code inklusive Gruppenbeschriftung auf Bonpapier aus – ideal für das Einrichten mehrerer Tablets nacheinander oder zur sicheren Ablage im Tresor.
   - **QR teilen:** Erzeugt ein PNG-Bild des QR-Codes samt Gruppenbeschriftung und öffnet den Android-Teilen-Dialog (z. B. für verschlüsselte Übertragung oder Archivierung).

![Dialog „Einstellungen-QR“ beim Export mit Gruppen-Kontrollkästchen, Feldvorschau, Live-QR-Code und „QR teilen“-Schaltfläche](/docs/images/kb/android/dialog-settings-qr-export.avif)

> [!IMPORTANT]
> **Sicherheitshinweis:** Ein Einstellungen-QR kann sensible Geheimnisse enthalten (z. B. SumUp-API-Schlüssel, SMTP-Passwort, S3-Secret-Key, Sync-Auth-Token oder TSE-Bind-PIN). Teilen oder drucken Sie solche QR-Codes nur über sichere Kanäle und entsorgen Sie nicht mehr benötigte Ausdrucke sicher.

## Einstellungen per Kamera oder Datei importieren

1. Öffnen Sie auf dem Zielgerät **Einstellungen → Import / Export** und tippen Sie auf **Einstellungen-QR importieren**.
2. Wählen Sie eine der beiden Quellen:
   - **Mit Kamera scannen:** Öffnet den nativen QR-Scanner (im Web die Live-Kamera). Richten Sie die Kamera auf einen QuixPOS-Einstellungen-QR-Code (auf Bildschirm oder Papierausdruck).
   - **Oder Datei:** Öffnet die Dateiauswahl. Sie können sowohl eine **JSON-/Textdatei** mit den Einstellungen als auch eine **gespeicherte QR-Bilddatei** (z. B. zuvor über **QR teilen** empfangenes PNG) auswählen – QuixPOS dekodiert den QR-Code automatisch aus dem Bild.
   - *Praktisches Detail:* Der Importdialog akzeptiert neben regulären QuixPOS-Einstellungen-QRs auch eigenständige S3-QR-Codes aus dem **[AWS Manager](https://github.com/sebseb7/awsManager/releases)** und ordnet sie direkt der Gruppe **S3-Sicherung** zu.
3. Nach erfolgreichem Einlesen erscheinen unter **Übernehmen** nur die Gruppen, die tatsächlich in den geladenen Daten enthalten sind. Deaktivieren Sie bei Bedarf einzelne Gruppen, die Sie nicht überschreiben möchten.
4. Prüfen Sie die Vorschau unter **<Anzahl> Felder zum Import** und tippen Sie auf **Einstellungen übernehmen**.
5. QuixPOS speichert alle ausgewählten Felder, startet betroffene Dienste (Sync, TSE, SumUp, S3, Sprache, Design) automatisch neu und meldet *„<Anzahl> Einstellungen aus QR importiert“*.

![Dialog „Einstellungen-QR importieren“ vor dem Einlesen mit Kamera-Scanner und Dateiauswahl („Oder Datei“)](/docs/images/kb/android/dialog-settings-qr-import.avif)

![Eingelesener Einstellungen-QR mit auswählbaren Gruppen, Feldvorschau und Schaltfläche „Einstellungen übernehmen“](/docs/images/kb/android/dialog-settings-qr-import-loaded.avif)

## Einzel-Export/-Import für Sprache und Design als JSON-Datei

Neben dem Einstellungen-QR können Sie benutzerdefinierte Sprachkataloge und Farbdesigns auch einzeln als lesbare JSON-Dateien sichern und einspielen:

- **Eigene Sprache:** Unter **Einstellungen → Basisdaten → Sprache** über **Herunterladen** (`pos420-language-de.json`, `pos420-language-en.json` oder `pos420-language-custom.json`) und **Sprache hochladen**.
- **Eigenes Design:** Unter **Einstellungen → Oberfläche → Design** über **Herunterladen** (`pos420-theme-*.json`) und **Design hochladen**.

Details zum Aufbau dieser Dateien finden Sie unter [Oberfläche, Kachelgröße, eigenes Logo, Themes, Sprache und Töne](/docs/oberflaeche-themes-und-sprache).

## Wichtige Regeln und typische Fehler

- **Fehlermeldung *„Das ist kein Pos420-Einstellungen-QR-Code“*:** Der gescannte QR-Code enthält weder eine gültige QuixPOS-Einstellungs-Nutzlast noch einen gültigen AWS-Manager-S3-QR-Code.
- **Fehlermeldung *„Kein QR-Code im Bild gefunden“*:** Beim Datei-Import wurde ein Bild ohne erkennbaren oder stark unscharfen/abgeschnittenen QR-Code gewählt. Nutzen Sie das unveränderte geteilte PNG-Bild oder scannen Sie den Code direkt mit der Kamera.
- **QR-Code wird sehr dicht und schwer lesbar:** Wenn Sie gleichzeitig **Eigene Sprache** oder **Eigenes Design** (große JSON-Inhalte) zusammen mit einem langen **Sync-Zertifikat** auswählen, wächst die Datenmenge stark an. Teilen Sie den Transfer in diesem Fall auf **zwei separate QR-Codes** auf (oder übertragen Sie Sprache/Design per JSON-Datei bzw. den QR als Bilddatei über **QR teilen** → **Oder Datei**).
- **Cloud-TSE zeigt nach QR-Import „Nicht verbunden“:** Das ist beabsichtigt, da das gerätegebundene TSE-Auth-Token nie übertragen wird. Öffnen Sie am Zielgerät **Einstellungen → TSE**, prüfen Sie ggf. die **Kassen-Seriennummer** (jedes physische Kassengerät benötigt eine eigene eindeutige Seriennummer!) und tippen Sie auf **Speichern & verbinden**.
- **Mehrere Kassen teilen sich denselben Sync-Token:** Wenn Sie die Gruppe **Sync** auf ein zweites Kassengerät kopieren, teilen sich beide Geräte dasselbe POS-Terminal-Token. Für den regulären Mehrkassenbetrieb sollten Sie stattdessen in QuixPOS Mgmt pro Kasse ein eigenes [POS-Terminal anlegen und koppeln](/docs/pos-terminals-verwalten).

## Verwandte Themen

- [Einstellungen-Übersicht, Inline-Speichern und Stammdaten](/docs/einstellungen-uebersicht-und-stammdaten) — Bedeutung der einzelnen Stammdaten- und Nummernkreisfelder
- [E-Mail-Versand (SMTP) und automatische S3-Backups](/docs/email-und-s3-backups) — Hintergrund zu SMTP-Feldern und dem AWS-Manager-QR-Import
- [Oberfläche, Kachelgröße, eigenes Logo, Themes, Sprache und Töne](/docs/oberflaeche-themes-und-sprache) — eigene Sprache und eigenes Design bearbeiten und als JSON speichern
- [Datenbank-Prüfung, lokales Backup, Zurücksetzen und Änderungsprotokoll](/docs/datenbank-pruefung-backup-und-reset) — vollständige Datenbanksicherung statt reiner Einstellungsübertragung
- [POS-Terminals anlegen, koppeln, Kategorien freigeben und entkoppeln](/docs/pos-terminals-verwalten) — eigene Kopplungscodes für jede weitere Kasse anlegen
- [TSE-Einrichtung (Epson TSE), Zertifikat und Finanzamtsmeldung](/docs/tse-einrichtung-und-betrieb) — erneutes Verbinden der Cloud-TSE nach dem QR-Import
