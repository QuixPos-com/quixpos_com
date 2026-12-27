---
id: tse-transaktionen-und-neustart
title: Offene TSE-Transaktionen, eigene Signatur und TSE-Neustart
description: QuixPOS protokolliert jeden Kassenbeleg automatisch als TSE-Transaktion, holt bei kurzen Ausfällen fehlende Signaturen selbstständig nach und bietet…
---

# Offene TSE-Transaktionen, eigene Signatur und TSE-Neustart

[badge:Android-App (QuixPOS):default]

> [!NOTE]
> QuixPOS protokolliert jeden Kassenbeleg automatisch als TSE-Transaktion, holt bei kurzen Ausfällen fehlende Signaturen selbstständig nach und bietet gezielte Werkzeuge für Sonderfälle: Unter Einstellungen → TSE schließen Sie verwaiste offene TSE-Transaktionen mit 0 ab oder erstellen eine benutzerdefinierte digitale Signatur (SonstigerVorgang) als 0,00-€-Beleg. Auf einzelnen Belegen mit fehlender oder abgelaufener TSE-Transaktion stehen im Belegfenster die Aktionen „TSE erneut“ sowie der per Halten geschützte „TSE neu starten“-Vorgang bereit.

## Wo Sie die Funktion finden / Voraussetzungen

- **Aktive TSE erforderlich:** Eine Epson-Drucker-TSE oder Cloud-TSE muss eingerichtet und erreichbar sein ([TSE-Einrichtung, Zertifikat und Finanzamtsmeldung](/docs/tse-einrichtung-und-betrieb)).
- **Offene Transaktionen & Benutzerdefinierte digitale Signatur:** Öffnen Sie **Einstellungen → TSE**.
- **TSE erneut / TSE neu starten auf einem Beleg:** Öffnen Sie den betroffenen Beleg über **Letzter Beleg** oder **Alle Belege** ([Auftragssuche, Bonhistorie und Nachdruck](/docs/auftragssuche-und-bonhistorie)).

## Ablauf einer regulären TSE-Transaktion und automatisches Nachholen

Im normalen Kassenbetrieb verwaltet QuixPOS jede Transaktion vollautomatisch:

1. **Start (`StartTransaction`):** Sobald ein Beleg geöffnet wird (bzw. die erste Position hinzugefügt wird), startet QuixPOS eine TSE-Transaktion und speichert Transaktionsnummer, Startzeit, Signaturzähler und Startsignatur am Beleg.
2. **Abschluss (`FinishTransaction`):** Beim Bezahlen oder Stornieren signiert die TSE den Vorgang (`Kassenbeleg-V1`) mit den DSFinV-K-Vorgangsdaten:
   - **Verkauf / Retoure:** Brutto-Umsätze aufgeteilt in alle 5 DSFinV-K-Steuersatzklassen (`19 %`, `7 %`, `10,7 %`, `5,5 %`, `0 %`) sowie Zahlungsart `Bar` (Barzahlung) oder `Unbar` (SumUp-Kartenzahlung).
   - **Storno:** Null-Beleg (`Beleg^0.00_0.00_0.00_0.00_0.00^0.00:Bar`).
   - **Auslieferung auf Rechnung (ohne Kassenzahlung):** Null-Beleg (`Beleg^0.00_0.00_0.00_0.00_0.00^0.00:Unbar`).
3. **Automatisches Nachholen (Backfill):** War die TSE vorübergehend offline, holt QuixPOS fehlende TSE-Startdaten (für offene/geparkte Belege) und fehlende TSE-Abschlussdaten (für bezahlte/stornierte Belege) automatisch im Hintergrund nach, sobald die TSE beim nächsten **12-Sekunden-Statusabruf** wieder erreichbar ist. Nach erfolgreichem Nachholen wird der Beleg automatisch erneut für das S3-Backup eingereiht.

## Offene TSE-Transaktionen prüfen und mit 0 abschließen

Hardware- und Cloud-TSEs haben ein festes Limit an gleichzeitig offenen Transaktionen (einsehbar im **TSE**-Statusdialog unter **Offene TSE-Transaktionen**). Nach Stromausfällen, App-Abstürzen oder abgebrochenen Tests können verwaiste Transaktionen auf der TSE offen bleiben.

![TSE-Statusdialog in der App-Leiste mit Kapazitätsanzeige für registrierte Clients und offene TSE-Transaktionen](/docs/images/kb/android/dialog-tse-status.avif)

1. Öffnen Sie **Einstellungen → TSE** und scrollen Sie im Bereich Ihrer aktiven TSE zu **Offene Transaktionen** (bei vorhandenen Einträgen steht dort **Offene Transaktionen (<Anzahl>)**).
2. **Details einsehen (Langes Drücken):** Halten Sie eine Zeile **1,5 Sekunden gedrückt** (Fortschrittsbalken läuft am oberen Rand durch), um den schreibgeschützten Detaildialog **TSE-Transaktion #<Nr>** mit allen technischen Feldern der Transaktion anzuzeigen.
3. **Verwaiste Transaktion bereinigen:** Tippen Sie rechts neben der verwaisten Transaktion auf **Mit 0 abschließen**.
   - QuixPOS schließt genau diese Transaktionsnummer auf der TSE mit einem Null-Beleg (`Beleg^0.00_0.00_0.00_0.00_0.00^0.00:Bar`) ab und aktualisiert den TSE-Status.

![Einstellungen → TSE: Abschnitt „Offene Transaktionen“ mit aufgelisteten Transaktionen und Schaltfläche „Mit 0 abschließen“](/docs/images/kb/android/settings-tse-open-transactions.avif)

> [!IMPORTANT]
> **Wichtig:** Schließen Sie **keine** offene Transaktion mit 0 ab, die noch zu einem aktuell offenen oder geparkten Beleg an der Kasse gehört. Andernfalls existiert diese Transaktionsnummer beim späteren Kassieren nicht mehr auf der TSE und der Beleg erhält den Fehler **Nicht offen**.

## Beleg manuell nachsignieren („TSE erneut“) vs. „TSE neu starten“

Konnte ein bezahlter oder stornierter Beleg nicht abgeschlossen werden, weist die Belegliste eine rote Kennzeichnung aus und zeigt in den **Belegdetails** (Abschnitt **Interner Status**) alle TSE-Diagnosefelder an (TSE-Status, TSE-Fehler, Transaktionsnr., Start-/Abschluss-Signaturzähler, Prozessdaten, Signaturen, Public Key und TSE-QR-Daten).

Je nach Fehlerursache bietet QuixPOS in der unteren Aktionsleiste des geöffneten Belegs eine von zwei Aktionen an:

| Status am Beleg | Schaltfläche | Wann erscheint sie & was passiert? |
| --- | --- | --- |
| **TSE-Fehler** | **TSE erneut** | Die TSE war z. B. kurz nicht erreichbar oder es gab ein Timeout. Ein einfacher Tipp auf **TSE erneut** holt (falls nötig) den Start nach und schließt die bestehende Transaktion mit den Belegdaten ab. |
| **Nicht offen** | **TSE neu starten** | Die TSE hat gemeldet, dass die am Beleg gespeicherte Transaktionsnummer auf der TSE nicht mehr offen ist (z. B. `TSE1_ERROR_NO_TRANSACTION`, `TSE1_ERROR_TRANSACTION_NUMBER_NOT_FOUND` oder `no open transaction` — etwa weil die Transaktion manuell mit 0 geschlossen oder die TSE gewechselt wurde). |

**So führen Sie „TSE neu starten“ aus (Halten-zum-Scharfschalten):**
Da hierbei die alte Start-Referenz verworfen und eine neue TSE-Transaktion erzeugt wird, ist die Kachel gegen versehentliches Antippen geschützt:

1. Drücken und halten Sie die Kachel **TSE neu starten** für **1 Sekunde** (`Halten…`, Fortschrittsbalken füllt sich).
2. Die Kachel wechselt auf Rot mit der Beschriftung **Tippen für TSE-Neustart** und bleibt **5 Sekunden** lang scharfgeschaltet.
3. Tippen Sie innerhalb dieser 5 Sekunden einmal darauf. QuixPOS löscht die ungültige Start-Referenz des Belegs, startet eine neue TSE-Transaktion und schließt sie sofort mit den Belegdaten ab. Anschließend erscheint der vollständige TSE-QR-Code auf dem Beleg und der Beleg wird erneut für die S3-Sicherung vorgemerkt.

## Benutzerdefinierte digitale Signatur („SonstigerVorgang“)

Für Vorgänge außerhalb normaler Kassenbelege oder Bestellungen, die dennoch revisionssicher über die TSE signiert werden sollen (DSFinV-K-Vorgangstyp `SonstigerVorgang`), bietet **Einstellungen → TSE** die Karte **Benutzerdefinierte digitale Signatur (Sonstiger Vorgang)**.

1. Geben Sie im Feld **Vorgangsdaten (processData)** einen einzeiligen, lesbaren Text ein (Zeilenumbrüche werden automatisch durch Leerzeichen ersetzt).
2. Tippen Sie auf **Benutzerdefinierte digitale Signatur** (oder bestätigen Sie über die Tastatur).
3. QuixPOS führt nacheinander `StartTransaction` und `FinishTransaction` mit `processType: "SonstigerVorgang"` und Ihrem Text aus.
4. Erst nachdem Start und Abschluss auf der TSE erfolgreich waren, legt QuixPOS automatisch einen abgeschlossenen **0,00-€-Beleg** (Steuersatz 0 %) mit dem Dummy-Artikel `Sonstiger Vorgang: <Ihr Text>` an und speichert die zurückgegebene TSE-Signatur im Feld `note` (sodass S3-Backup und Auftrags-Synchronisation den Eintrag automatisch mitprotokollieren).
5. Direkt unter dem Button erscheinen zur sofortigen Kontrolle:
   - **Erstellter Beleg** (Belegnummer + Text),
   - **TSE-Transaktion / Signaturzähler**,
   - **TSE-Signatur (note)** (markierbar und kopierbar).

Ein aktuell im Kassenbildschirm offener Warenkorb wird durch eine fehlgeschlagene benutzerdefinierte Signatur nicht unterbrochen oder geleert.

![Einstellungen → TSE: Karte „Benutzerdefinierte digitale Signatur (Sonstiger Vorgang)“ mit Eingabefeld für Vorgangsdaten (processData)](/docs/images/kb/android/settings-tse-custom-signature.avif)

## Wichtige Regeln und typische Fehler

- **`Keine TSE verbunden`:** Stellen Sie sicher, dass unter **Einstellungen → TSE** entweder die Epson-Drucker-TSE aktiv oder eine Cloud-TSE verbunden ist.
- **`Bitte einen Text für processData eingeben.`:** Das Feld **Vorgangsdaten (processData)** darf für `SonstigerVorgang` nicht leer sein.
- **`TSE-Abschluss fehlgeschlagen` / `TSE-Transaktionsstart fehlgeschlagen`:** Prüfen Sie im **TSE**-Statusdialog, ob die maximale Anzahl offener Transaktionen erreicht ist (dann verwaiste Einträge unter **Offene Transaktionen** mit **Mit 0 abschließen** freigeben) oder ob eine Zeitsynchronisation bzw. ein Selbsttest aussteht.
- **`Die TSE-Antwort enthielt keine Signatur.` / `TSE-Startantwort enthält keine transactionNumber.`:** Unerwartete Antwort der TSE — prüfen Sie Verbindung, Drucker-Stromversorgung und TSE-Status (siehe [Fehlerbehebung: TSE-Fehler und SumUp-Zahlungsprobleme](/docs/android-tse-und-sumup-probleme)).

## Verwandte Themen

- [TSE-Einrichtung (Epson TSE), Zertifikat und Finanzamtsmeldung](/docs/tse-einrichtung-und-betrieb) — Epson-TSE oder Cloud-TSE einrichten, Selbsttest, Zeitsynchronisation und TAR-Export
- [Bon-, Retouren- und Z-Bon-Vorlagen sowie Vorschau](/docs/bonvorlagen-und-vorschau) — wie der TSE-QR-Code nach erfolgreichem Abschluss auf dem Bon erscheint
- [Bon abbrechen, Storno und Retoure an der Kasse](/docs/storno-retoure-und-gutschrift) — fiskalischer Ablauf bei Storno und Retoure
- [Auftragssuche, Bonhistorie und Nachdruck](/docs/auftragssuche-und-bonhistorie) — Belege mit TSE-Fehler finden, prüfen und nachdrucken
- [E-Mail-Versand (SMTP) und automatische S3-Backups](/docs/email-und-s3-backups) — automatische Archivierung nachsignierter Belege und eigener Signaturen
- [Fehlerbehebung: TSE-Fehler und SumUp-Zahlungsprobleme](/docs/android-tse-und-sumup-probleme) — Diagnose bei blockierten Transaktionen, PIN-Fehlern und TSE-Ausfällen
