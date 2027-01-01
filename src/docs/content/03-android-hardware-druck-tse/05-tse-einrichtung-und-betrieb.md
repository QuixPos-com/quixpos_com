---
id: tse-einrichtung-und-betrieb
title: TSE-Einrichtung (Epson TSE), Zertifikat und Finanzamtsmeldung
description: QuixPOS unterstützt die fiskalische KassenSichV-Signatur sowohl über eine lokale Epson-Drucker-TSE (per Netzwerk-TCP-Port 8009 oder direkt über USB) als…
---

# TSE-Einrichtung (Epson TSE), Zertifikat und Finanzamtsmeldung

[badge:Android-App (QuixPOS):default]

> [!NOTE]
> QuixPOS unterstützt die fiskalische KassenSichV-Signatur sowohl über eine lokale Epson-Drucker-TSE (per Netzwerk-TCP-Port 8009 oder direkt über USB) als auch über eine Cloud-TSE (Standard-Port 20001). Unter Einstellungen → TSE richten Sie neue oder bereits initialisierte TSE-Module ein, verwalten Selbsttest, Zeitsynchronisation, TAR-Archivexport und Zertifikatsdetails (inkl. PEM-Ansicht) und erstellen direkt das Datenblatt für die gesetzliche Finanzamt-Kassenmeldung nach § 146a Abs. 4 AO (Mein ELSTER).

## Wo Sie die Funktion finden / Voraussetzungen

- **Einrichtung, Zertifikat & Wartung:** Öffnen Sie **Einstellungen → TSE**.
- **Live-Status in der Kasse:** Tippen Sie auf das **TSE**-Schild-Symbol in der oberen Kassen-App-Leiste. Über das Zahnrad-Symbol gelangen Sie direkt zu **Einstellungen → TSE**.
- **Auswahl der TSE-Quelle:** Ganz oben unter **Einstellungen → TSE** schalten Sie zwischen **Drucker-TSE (Epson)** und **Cloud-TSE** um.
- **Wichtige Vorrangregel:** Eine verbundene primäre **Cloud-TSE** hat immer Vorrang vor einer Epson-Drucker-TSE. Ist keine Cloud-TSE verbunden und der Modus nicht auf **Cloud-TSE** gestellt, erkennt QuixPOS ein TSE-Modul an einem konfigurierten Epson-Drucker automatisch.
- **Voraussetzung für Epson-Drucker-TSE:** Unter **Einstellungen → Drucker** muss ein Epson-Fiskaldrucker per **Netzwerk (IP)** oder (unter Android) **USB (ePOS2)** eingerichtet und als **TSE-Drucker** gewählt sein ([Bondrucker und Kassenlade](/docs/bondrucker-escpos-und-ble)). Über **Bluetooth LE (ePOS2)** ist kein TSE-Betrieb möglich.

## Epson-Drucker-TSE einrichten und aktivieren

Sind mehrere geeignete Netzwerk- oder USB-Drucker vorhanden, wählen Sie im Bereich **Epson-Drucker-TSE** zunächst unter **Drucker für TSE-Betrieb** den gewünschten Fiskaldrucker aus.

1. Tippen Sie auf **Drucker-TSE prüfen**. Diese schreibgeschützte Prüfung erfordert noch keine PIN/PUK und prüft, ob am angezeigten **Drucker-TSE-Endpunkt** (bei Netzwerkdruckern standardmäßig Port **`8009`**, bei USB das lokale USB-Ziel) ein Epson-TSE-Modul vorhanden ist.
   - Bei Erfolg erscheint **Epson-TSE erkannt** und QuixPOS liest direkt Hersteller, BSI-Zertifizierungs-ID, TSE-Seriennummer, Initialisierungsstatus und Zertifikat aus.
2. Tragen Sie die Zugangsdaten für Ihre TSE ein:

| Feld | Standard / Vorgabe | Wann erforderlich? |
| --- | --- | --- |
| **Kassen-Seriennummer** | Frei wählbar (max. **30 Zeichen**, eindeutig pro Kasse) | Immer erforderlich (Client-ID auf der TSE). |
| **Epson-TSE-TCP-Port** *(nur Netzwerk)* | **`8009`** *(im Web-Browser: `8008` bzw. `8043` für SSL)* | Immer erforderlich bei Netzwerkdruckern (`1–65535`). |
| **Host-Secret-Key** | **`EPSONKEY`** *(Werkseinstellung; automatischer Fallback auf `EPSONKEY` und `JTLEPSON`)* | Nur ändern, falls der Schlüssel am Drucker umkonfiguriert wurde. |
| **TimeAdmin-PIN** | Mind. 5 Stellen | Immer erforderlich (für Zeitsynchronisation und Transaktionen). |
| **Admin-PIN** | Mind. 5 Stellen | Erforderlich bei **Nicht initialisiert (Einrichtung erforderlich)**, für erstmalige Client-Registrierung und für den **TAR-Export**. |
| **PUK** | Mind. 6 Stellen | Erforderlich bei **Nicht initialisiert (Einrichtung erforderlich)**; bei bereits initialisierter TSE optional. |

3. Tippen Sie auf **Einrichten & Epson-TSE aktivieren** (bei einer fabrikneuen, nicht initialisierten TSE) bzw. **Speichern & Epson-TSE aktivieren** (bei einer bereits initialisierten TSE).
   - QuixPOS führt dabei automatisch alle nötigen Schritte aus: ggf. Selbsttest, Ersteinrichtung (`SetUp`), Registrierung Ihrer **Kassen-Seriennummer** als Client (`RegisterClient`) und Zeitsynchronisation (`UpdateTime`).
   - Danach erscheint der Status **Aktiv (Epson-Drucker-TSE)** und die Zugangsdaten werden maskiert angezeigt.

## Laufender Betrieb, Selbsttest, Zeitsynchronisation und TAR-Export

Im laufenden Betrieb prüft QuixPOS den TSE-Status automatisch **alle 12 Sekunden**. Für die Epson-Drucker-TSE stehen im aktiven Zustand alle wichtigen Statuswerte und Wartungsfunktionen bereit.

### Status- und Kapazitätsanzeige

Unter **Einstellungen → TSE** sehen Sie **Hersteller / Typ**, **BSI-Zertifizierungs-ID**, **TSE-Seriennummer (HEX)** und **(Base64)**, **Initialisierungsstatus** (**Initialisiert** / **Nicht initialisiert**), **Zustand & Selbsttest** (`PASS`, **Selbsttest OK** / **Selbsttest ausstehend**, **Entsperrt** / **Gesperrt**), **TSE-Uhrzeit** (**Gültig** / **Zeitsynchronisation erforderlich**), **Zertifikat gültig bis**, **Signaturen (erstellt / verbleibend)** sowie die **TAR-Archivgröße**. Im **TSE**-App-Leisten-Dialog erscheinen zusätzlich **Registrierte Clients** und **Offene TSE-Transaktionen** (aktuell / maximal):

![TSE-Statusdialog in der App-Leiste mit Verbindung, Kassen- und TSE-Seriennummer sowie Kapazität (Clients und offene Transaktionen)](/docs/images/kb/android/dialog-tse-status.avif)

### Automatischer Selbsttest, Zeitsynchronisation und Wartungsaktionen

- **Automatischer 25-Stunden-Selbsttest & Zeitsync:** Ein Epson-TSE-Hardwaremodul verlangt gesetzlich regelmäßig (ca. alle 25 Stunden) einen Selbsttest. Da der Selbsttest die TSE-Uhrzeit zurücksetzt, führt QuixPOS Selbsttest und anschließende **UpdateTime**-Zeitsynchronisation automatisch im Hintergrund sowie bei Bedarf vor einer Transaktion aus.
  - **PIN-Schutz:** Schlägt die TimeAdmin-PIN-Authentifizierung fehl (`AUTHENTICATION_FAILED` oder `USER_IS_BLOCKED`), stoppt QuixPOS die automatische Wiederholung im 12-Sekunden-Takt, damit die verbleibenden PIN-Fehlversuche der TSE nicht unbemerkt aufgebraucht werden.
- **Manuelle Wartungsaktionen unter Einstellungen → TSE:**
  - **Zeit synchronisieren:** Synchronisiert sofort die UTC-Uhrzeit der TSE (auch direkt im **TSE**-Statusdialog in der App-Leiste verfügbar).
  - **Selbsttest ausführen:** Führt den Hardware-Selbsttest manuell aus (Timeout bis **60 Sekunden**) und aktualisiert anschließend die Uhrzeit.
  - **TAR exportieren:** Exportiert das vollständige DSFinV-K-TAR-Archiv als Datei `epson-tse-export-<Zeitstempel>.tar` (per Speicher-Dialog bzw. in den Downloads-Ordner; bei konfigurierter [S3-Sicherung](/docs/email-und-s3-backups) wird das TAR-Archiv zusätzlich automatisch in die S3-Warteschlange eingereiht). Voraussetzung ist eine hinterlegte **Admin-PIN**. Die Daten auf der TSE werden beim Export **nicht gelöscht**.
  - **Epson-TSE trennen:** Beendet die aktive Nutzung der Epson-Drucker-TSE, damit Sie Zugangsdaten anpassen oder auf eine andere TSE wechseln können.

## Cloud-TSE verbinden (Alternative)

Wenn Sie statt einer Drucker-TSE eine Cloud-TSE einsetzen:

1. Wählen Sie oben **Cloud-TSE**. Solange noch keine Cloud-TSE verbunden ist, blendet die Seite direkt einen markierbaren Infokasten **Demo-TSE-Server** mit sofort nutzbaren Testdaten ein (**Host:** `tse.quixpos.com`, **Port:** `20001`, **Bind-PIN:** `12345678`, **Seriennr.:** beliebig).
2. Konfigurieren Sie folgende Felder:
   - **Protokoll** *(nur in der Android-App wählbar)*: **`HTTPS`** *(Standard)* oder **`HTTP`**.
   - **TSE-Server-Host:** Hostname oder IP-Adresse Ihres Cloud-TSE-Servers.
   - **TSE-Server-Port:** Standard-Port der Cloud-TSE ist **`20001`** (gültig `1–65535`).
   - **EAS-Code (Bind-PIN):** Bind-PIN Ihrer Cloud-TSE (z. B. `12345678`).
   - **Kassen-Seriennummer:** Eindeutige Kassen-ID (max. **30 Zeichen**).
3. Tippen Sie auf **Speichern & verbinden**. QuixPOS holt das OAuth-Zugriffstoken (`Verbunden`).
4. Über **Status aktualisieren** laden Sie die Details neu; über **Trennen** lösen Sie die Verbindung, um Host, Port oder Zugangsdaten zu ändern.

![Einstellungen → TSE: Umschalter zwischen Drucker-TSE (Epson) und Cloud-TSE sowie verbundene Cloud-TSE mit Status aktualisieren und Trennen](/docs/images/kb/android/settings-tse.avif)

> [!NOTE]
> **Hinweis zu Einstellungen-QR:** Beim Übertragen von Einstellungen per QR-Code ([Einstellungen per QR-Code oder Datei exportieren und importieren](/docs/einstellungen-import-export-qr)) wird das TSE-Pairing-Token aus Sicherheitsgründen **nicht** mitübertragen — auf dem Zielgerät muss die TSE erneut verbunden werden.

## Zertifikatsdetails anzeigen und prüfen

Sowohl bei der Epson-Drucker-TSE als auch bei der Cloud-TSE zeigt der Bereich **Zertifikat** die ausgelesenen X.509-Zertifikatsdaten des TSE-Endzertifikats an:
- **Hersteller** (Organisation), **BSI-Modulzertifikat**, **Aussteller**, **Algorithmus** (z. B. `ecdsa-plain-SHA384` bei Epson-TSE oder `ecdsa-plain-SHA256`), **Gültig** (`Von → Bis`) und Größe in DER-Bytes (inkl. Anzahl der Zertifikate in der Kette).
- Über **PEM anzeigen** / **PEM ausblenden** klappen Sie den vollständigen, kopierbaren PEM-Zertifikatsblock für Steuerberatung oder Kassenprüfung auf.

## Finanzamt-Kassenmeldung (§ 146a Abs. 4 AO) erstellen

Elektronische Kassensysteme mit TSE müssen innerhalb **eines Monats** nach Anschaffung, Inbetriebnahme oder Außerbetriebnahme elektronisch über **Mein ELSTER** (`www.elster.de`, Pfad: *Formulare & Leistungen → Alle Formulare → Sonstige Formulare → „Mitteilung über elektronische Aufzeichnungssysteme (§ 146a Abs. 4 AO)“*) gemeldet werden — Papierformulare existieren nicht.

QuixPOS bereitet alle erforderlichen Kassen- und TSE-Daten als fertiges Datenblatt auf:

1. Scrollen Sie unter **Einstellungen → TSE** ganz nach unten zur Karte **Finanzamt-Kassenmeldung (§ 146a Abs. 4 AO)** und tippen Sie auf **Finanzamt-Meldung (§ 146a AO) drucken**.
2. Prüfen und ergänzen Sie im linken Bereich die Angaben:
   - **Anmeldung** oder **Abmeldung** (bei Abmeldung erscheinen zusätzlich **Datum der Außerbetriebnahme** und **Grund der Außerbetriebnahme**).
   - **Anzahl Kassen (Betriebsstätte):** Standard `1` (alle Kassen derselben Betriebsstätte müssen gesammelt in einer Mitteilung gemeldet werden).
   - **BSI-Zertifizierungs-ID (optional):** Wird bei erkannter TSE automatisch übernommen; andernfalls manuell ergänzbar (z. B. `BSI-K-TR-0781-2025`).
   - **Datum der Anschaffung (optional)** und **Datum der Inbetriebnahme (optional)** (Format `JJJJ-MM-TT` oder `TT.MM.JJJJ`; das Inbetriebnahmedatum wird automatisch mit dem Datum des ältesten lokalen Belegs vorbelegt; leere Felder werden als Ausfüllzeile gedruckt).
3. Rechts sehen Sie die Live-Vorschau des 80-mm-Datenblatts inklusive Firmen- und Standortdaten aus **Einstellungen → Basisdaten**, Softwareversion, TSE-Bauform, der langen **TSE-Seriennummer (HEX)** in gut lesbaren 8-Zeichen-Blöcken (zusätzlich im Dialog direkt kopierbar) sowie einer 4-Schritte-Kurzanleitung für Mein ELSTER.
4. Tippen Sie auf **Drucken** (druckt auf dem konfigurierten 80-mm-Bondrucker) oder **Teilen** (übergibt das Datenblatt als PNG und Klartext-Zusammenfassung an das Android-Teilen-Menü, z. B. per E-Mail an die Steuerkanzlei; im Web **PNG speichern**).

![Dialog „Finanzamt-Kassenmeldung (§ 146a AO)“ mit Eingabeformular links und 80-mm-Live-Vorschau des Datenblatts für Mein ELSTER rechts](/docs/images/kb/android/dialog-tse-tax-registration.avif)

## TSE-Statussymbol in der App-Leiste

| Symbol / Farbe | Bedeutung |
| --- | --- |
| **Schild mit Haken (Primärfarbe)** | TSE aktiv, erreichbar und betriebsbereit. |
| **Schild mit Ausrufezeichen (Gelb)** | Epson-Drucker-TSE wurde erkannt, aber Zugangsdaten oder Ersteinrichtung unter **Einstellungen → TSE** fehlen noch. |
| **Schild durchgestrichen / Rot** | Keine TSE verbunden oder akuter TSE-Fehler (Details im TSE-Statusdialog). |

## Wichtige Regeln und typische Fehler

- **`Drucker-IP unter Einstellungen → Drucker konfigurieren, um eine angeschlossene Epson-TSE zu prüfen.`:** Richten Sie zuerst einen Epson-Netzwerk- oder USB-Drucker ein.
- **`Drucker auf Port 8009 nicht erreichbar` / `USB-Drucker nicht erreichbar`:** Prüfen Sie Netzwerkverbindung, Stromversorgung bzw. USB-Berechtigung des Fiskaldruckers und stellen Sie sicher, dass am Drucker ePOS-Device aktiviert ist.
- **`Keine TSE am Drucker erkannt (…)`:** Das MicroSD-TSE-Modul steckt möglicherweise nicht richtig im Drucker oder ist für dieses Modell nicht freigeschaltet.
- **`Admin-PIN ist für den TAR-Export erforderlich` / `Admin-PIN ist für die Ersteinrichtung einer nicht initialisierten TSE erforderlich` / `PUK ist für die Ersteinrichtung einer nicht initialisierten TSE erforderlich`:** Tragen Sie die fehlenden PIN-/PUK-Felder ein.
- **Fehlende Stammdaten im Finanzamt-Datenblatt:** Erscheint der Hinweis zu fehlenden Feldern, pflegen Sie Firma, Steuernummer und Anschrift unter **Einstellungen → Basisdaten** oder ergänzen Sie die Daten handschriftlich auf dem Ausdruck.
- Ausführliche Fehlercodes und Abhilfen finden Sie in [Fehlerbehebung: TSE-Fehler und SumUp-Zahlungsprobleme](/docs/android-tse-und-sumup-probleme).

## Verwandte Themen

- [Offene TSE-Transaktionen, eigene Signatur und TSE-Neustart](/docs/tse-transaktionen-und-neustart) — verwaiste Transaktionen schließen, Belege nachsignieren und `SonstigerVorgang` signieren
- [Bondrucker (ESC/POS-Netzwerk, Epson Bluetooth/BLE) und Kassenlade](/docs/bondrucker-escpos-und-ble) — Epson-Netzwerk- oder USB-Drucker als TSE-Drucker konfigurieren
- [Bon-, Retouren- und Z-Bon-Vorlagen sowie Vorschau](/docs/bonvorlagen-und-vorschau) — Darstellung des KassenSichV-TSE-QR-Codes auf Belegen prüfen
- [Einstellungen-Übersicht, Inline-Speichern und Stammdaten](/docs/einstellungen-uebersicht-und-stammdaten) — Firmenname, Steuernummer und Anschrift für das Finanzamt-Datenblatt pflegen
- [E-Mail-Versand (SMTP) und automatische S3-Backups](/docs/email-und-s3-backups) — automatische S3-Archivierung von Beleg-TSE-Daten und TAR-Exports
- [Fehlerbehebung: TSE-Fehler und SumUp-Zahlungsprobleme](/docs/android-tse-und-sumup-probleme) — Lösungen bei PIN-Sperren, Selbsttest-Fehlern und nicht erreichbarer TSE
