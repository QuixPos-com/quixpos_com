---
id: sumup-kartenzahlung-ablauf
title: Kartenzahlung mit SumUp durchführen und abbrechen
description: Eine Kartenzahlung starten Sie an der Kasse per Tipp auf SumUp oder durch Scannen des Code-128-Steuerbarcodes (Standard: X8845), sobald der Beleg mindestens…
---

# Kartenzahlung mit SumUp durchführen und abbrechen

[badge:Android-App (QuixPOS):default]

> [!NOTE]
> Eine Kartenzahlung starten Sie an der Kasse per Tipp auf **SumUp** oder durch Scannen des Code-128-Steuerbarcodes (Standard: **`X8845`**), sobald der Beleg mindestens **1,00 €** beträgt und ein betriebsbereites Lesegerät verbunden ist. Dieses Dokument erklärt den gesamten Ablauf für SumUp Solo (inkl. Live-Statusanzeigen, Echtzeit-Webhooks und Live-Betragsanpassung über **Summe glätten**) und Lite/Air sowie alle Abbruchwege — bis hin zum sofortigen **10-Sekunden-Notabbruch (Hard-Cancel)** bei hängendem Terminal.

## Voraussetzungen vor dem Zahlungsstart

Die Schaltfläche **SumUp** in der unteren Aktionsleiste des Belegs ist nur aktiv, wenn alle folgenden Bedingungen erfüllt sind:

- **Artikel vorhanden**: Mindestens eine Position auf dem Beleg (andernfalls: „Vor dem Kassieren Artikel hinzufügen“).
- **Alle Preise gesetzt**: Keine Position mit offenem Preis (sonst: „Vor dem Kassieren Preis für ‚…‘ festlegen“).
- **Keine Kassenbewegung**: Bareinlagen und Barentnahmen sind für Kartenzahlung gesperrt.
- **Mindestbetrag 1,00 €**: Die Belegsumme muss **mindestens 1,00 €** betragen. Liegt die Summe darunter (aber ein Terminal ist bereit), zeigt der deaktivierte Button die Beschriftung **`Ab 1 €`** (bei manuellem Aufruf: „Die Summe muss mindestens €1,00 sein“).
- **Terminal bereit**: SumUp ist konfiguriert und das ausgewählte Terminal ist **online** (bei **Solo**: Status `paired` und online; bei **Lite/Air**: SDK angemeldet und Bluetooth-Leser verbunden). Während einer kurzen Hintergrund-Statusabfrage bleibt der Bereit-Zustand stabil, sodass der Button nicht flackert.

![SumUp-Statusdialog in der App-Leiste zur schnellen Prüfung von Kontoverbindung, Terminalstatus und MQTT-/IoT-Anbindung vor dem Zahlungsstart](/docs/images/kb/android/dialog-payment-terminal.avif)

## Kartenzahlung starten (Tipp oder Steuerbarcode)

Sie haben zwei Möglichkeiten, den Kartenzahlungsvorgang auszulösen:

1. **Per Touch**: Tippen Sie in der Beleg-Fußzeile auf **SumUp**.
2. **Per Barcodescanner**: Scannen Sie den Code-128-Steuerbarcode für Kartenzahlung (Standardwert: **`X8845`**, anpassbar und als Streifen druckbar unter **Einstellungen → Barcodes**, siehe [Barcodescanner und UI-Steuerbarcodes](/docs/barcodescanner-und-steuerbarcodes)). Ist gerade ein anderer Dialog offen (z. B. Belegansicht), schließen Steuerbarcodes diesen sauber.

## Ablauf mit SumUp Solo (Cloud-API & optionale IoT-Webhooks)

1. **Terminalprüfung**: QuixPOS prüft, ob das gewählte Solo-Terminal frei ist. Wartet das Terminal noch auf einen anderen Beleg, wird der Start geschützt blockiert („Terminal wartet auf Zahlung für Beleg … Diesen Beleg öffnen, um fortzufahren.“). Gehört die laufende Zahlung zum aktuell geöffneten Beleg, knüpft QuixPOS nahtlos an sie an.
2. **Senden und Sperren**: QuixPOS überträgt Betrag, Währung (aus **Einstellungen → Basisdaten**, Standard `EUR`) und Belegnummer an das SumUp Solo (**Wird an Terminal gesendet…**), speichert den Beleg lokal (**Beleg wird gespeichert…**) und setzt ihn auf den Status **Ausstehend**. Die Seitenbuttons **Storno**, **Parken** und **Bar** sind während der aktiven Verarbeitung gesperrt.
3. **Kundendisplay**: Auf einem aktiven [Kundendisplay](/docs/kundendisplay-showroom-und-matrix) erscheint die Belegsumme mit der Aufforderung **„Bitte Karte ans Terminal halten…“**.
4. **Live-Fortschritt auf dem SumUp-Button**: QuixPOS fragt den Status des Solo-Terminals im 1-Sekunden-Takt ab und blendet auf der Schaltfläche direkt die aktuelle Phase ein:
   - **Warte auf Karte**
   - **Warte auf PIN**
   - **Warte auf Unterschrift**
   - **Verarbeitung…**
5. **Ergebnisermittlung (Polling + Echtzeit-MQTT)**:
   - Parallel zur Terminal-Anzeige prüft QuixPOS alle **2 Sekunden** den Transaktionsstatus bei SumUp.
   - Sind [IoT-Webhooks](/docs/sumup-einrichtung-und-zugangsdaten) eingerichtet, weckt das eintreffende MQTT-Ereignis (`solo.transaction.updated`) die Transaktionsprüfung sofort auf: Das 1-Sekunden-Terminalpolling wird gestoppt und QuixPOS fragt das Endergebnis unmittelbar (und bei Bedarf alle **250 ms**) ab.
   - Ein zusätzlicher Offline-Wächter prüft alle **2 Sekunden**, ob das Terminal während des Vorgangs offline geht.
6. **Erfolgreicher Abschluss**:
   - Meldung **„Zahlung erfolgreich“**.
   - Transaktionscode, Kartentyp, letzte 4 Kartennummer-Ziffern und Eingabemodus werden am Beleg gespeichert.
   - QuixPOS schließt die **TSE-Transaktion** (Zahlungsart Karte) ab, setzt den Beleg auf **Bezahlt · Karte**, reiht das **S3-Backup** ein und stößt die **Auftragssynchronisation** an QuixPOS Mgmt an.
   - Die Belegansicht öffnet sich direkt zum Drucken (inkl. Kartendaten und TSE-QR auf dem Kassenbon).
7. **Ablehnung oder Abbruch am Terminal**:
   - Meldung **„Zahlung fehlgeschlagen“** oder **„Zahlung storniert“**.
   - Der Beleg wechselt automatisch zurück in den Status **Offen**, sodass Sie Positionen bearbeiten, erneut per SumUp kassieren oder auf **Bar** wechseln können.

## Ablauf mit SumUp Lite/Air (Bluetooth / Android-SDK)

1. Nach dem Antippen von **SumUp** prüft QuixPOS die SDK-Anmeldung (und meldet bei Bedarf automatisch an), bereitet den Bluetooth-Leser vor, speichert den Beleg im Status **Ausstehend** und startet die native SumUp-Zahlungsansicht direkt auf dem Android-Gerät (**Lite/Air-Zahlung wird gestartet…**).
2. Ihr Kunde zahlt am per Bluetooth gekoppelten SumUp Lite/Air (Kontaktlos, Chip oder PIN). Das SumUp-SDK wiederholt Bluetooth-/Verbindungsversuche intern automatisch bis zu 60 Sekunden lang im 2-Sekunden-Takt.
3. Sobald die Zahlung abgeschlossen ist, kehrt QuixPOS ohne zusätzlichen SumUp-Erfolgs- oder Fehlerbildschirm sofort in die Kasse zurück:
   - Bei Erfolg werden Kartendaten gespeichert, die TSE signiert, der Beleg als **Bezahlt · Karte** abgeschlossen und synchronisiert.
   - Bei Abbruch (**Lite/Air-Zahlung abgebrochen**) oder Fehler (**Lite/Air-Zahlung fehlgeschlagen**) wechselt der Beleg sofort wieder in den Status **Offen**.

## Live-Betragsänderung während laufender Solo-Zahlung („Summe glätten“)

Möchte Ihr Kunde beim Zahlen am SumUp Solo beispielsweise auf einen runden Betrag aufrunden (z. B. Trinkgeld oder glatte Summe), müssen Sie den Zahlvorgang nicht erst mühsam abbrechen:

1. Tippen Sie während der laufenden Solo-Kartenzahlung auf den Summenblock des Belegs (oder lassen Sie den Kunden auf dem [Kundendisplay](/docs/kundendisplay-showroom-und-matrix) runden), um **Summe glätten** anzuwenden.
2. QuixPOS bricht die laufende Abfrage ab, übernimmt den neuen Endbetrag am Beleg und wartet **300 ms** (damit mehrere schnelle Anpassungen zusammengefasst werden).
3. Danach sendet QuixPOS automatisch einen Abbruch für den alten Betrag an das SumUp Solo und startet sofort einen neuen Kartenzahlungs-Checkout mit der neuen Summe.
4. **Schutzregel**: War die ursprüngliche Zahlung in genau diesem Augenblick bereits erfolgreich verbucht, verweigert QuixPOS die Änderung sicher, damit kein bezahlter Beleg verfälscht wird.

![Dialog „Summe glätten“ zum Aufrunden oder Anpassen der Endsumme — während eines Solo-Checkouts überträgt QuixPOS den neuen Betrag automatisch ans Terminal](/docs/images/kb/android/dialog-smooth-total.avif)

## Laufende Kartenzahlung abbrechen oder pausieren

Je nach Situation stehen Ihnen vier verschiedene Wege zur Verfügung:

| Methode | Wann geeignet? | Was passiert genau? |
| --- | --- | --- |
| **Abbruch am Terminal / im SDK** | Kunde möchte doch bar zahlen oder Artikel ändern | Rotes X am SumUp Solo bzw. Zurück im Lite/Air-Fenster antippen. QuixPOS erkennt den Abbruch und setzt den Beleg automatisch wieder auf **Offen**. |
| **Beleg ausblenden (`X` oben rechts)** | Sie möchten während des Wartens kurz etwas anderes an der Kasse nachsehen | Die Belegansicht wird geschlossen; der Beleg bleibt als **Ausstehend** gespeichert (unter **Alle Belege** bzw. **Geparkten öffnen** mit Zusatz `· Zahlung ausstehend`) und kann später fortgeführt werden. |
| **Beleg stornieren (`Storno`)** | Ausstehender Beleg soll komplett verworfen werden (wenn keine Abfrage aktiv läuft) | **Storno** halten und antippen: sendet einen Abbruch an das Solo-Terminal, markiert offene SumUp-Transaktionen als storniert, storniert den Beleg und schließt die TSE-Transaktion ab. |
| **10-Sekunden-Notabbruch (Hard-Cancel)** | Kartenzahlung hängt (z. B. Terminal/WLAN weg) und Seitenbuttons sind gesperrt | **SumUp**-Button während der aktiven Verarbeitung **10 Sekunden lang gedrückt halten** (siehe unten). |

### Sofortiger Notabbruch per 10-Sekunden-Halten (Hard-Cancel)

Wenn eine laufende Kartenzahlung blockiert (etwa weil das Terminal nicht mehr reagiert oder das Netzwerk hängt) und die Schaltflächen **Storno**, **Parken** und **Bar** gesperrt sind:

1. Drücken und halten Sie die aktive **SumUp**-Schaltfläche (während sie `Warte auf Karte`, `Warte auf PIN`, `Verarbeitung…` oder `Prüfung…` anzeigt).
2. Nach **350 ms** erscheint am oberen Rand der Schaltfläche ein roter Fortschrittsbalken und der Text wechselt auf **`Halten zum Abbrechen… 10s`** (mit laufendem Sekunden-Countdown).
3. Halten Sie die Schaltfläche die vollen **10 Sekunden** lang gedrückt.
4. Nach Ablauf der 10 Sekunden bricht QuixPOS die laufende Abfrage sofort ab, setzt die offene lokale SumUp-Transaktion auf storniert, öffnet den Beleg wieder als **Offen** (Meldung: **„SumUp-Zahlung abgebrochen“**) und sendet im Hintergrund ohne Blockieren der Oberfläche einen Abbruchbefehl an das Solo-Terminal.

> [!IMPORTANT]
> **Wichtige Schutzregel beim Hard-Cancel:** Sollte der Beleg während der 10 Sekunden bereits erfolgreich bezahlt worden sein, verweigert QuixPOS den Abbruch und zeigt stattdessen **„Zahlung erfolgreich“** an. Ein bezahlter Beleg wird niemals irrtümlich wieder geöffnet.

### Alternative bei Störungen: Manueller SumUp-Rückfall (3-Sekunden-Langdruck)

Wurde eine Kartenzahlung nach einem Abbruch oder Ausfall direkt auf einem externen SumUp-Terminal angenommen, halten Sie bei geöffnetem oder ausstehendem Beleg (ohne aktive Abfrage) die Schaltfläche **SumUp** **3 Sekunden lang gedrückt**, um den Dialog **SumUp-Transaktion** zu öffnen ([SumUp-Störungen, verwaiste Transaktionen und manueller Rückfall](/docs/sumup-stoerungen-und-offene-transaktionen)). Dort verifizieren Sie die Zahlung sofort per **Bei SumUp prüfen** oder schließen den Beleg vorübergehend per **Unbestätigt schließen** ab und verknüpfen ihn später über die rote Schaltfläche **SumUp verknüpfen**:

![Dialog „SumUp-Transaktion“ (geöffnet per 3-Sekunden-Langdruck auf die SumUp-Taste) mit „Bei SumUp prüfen“ und „Unbestätigt schließen“](/docs/images/kb/android/dialog-manual-sumup.avif)

![Belegdetail nach „Unbestätigt schließen“ mit roter Warnung „SumUp unbestätigt“ und Aktionskachel „SumUp verknüpfen“](/docs/images/kb/android/receipt-detail-sumup-unconfirmed.avif)

## Wichtige Regeln und typische Fehler

- **Beleg bleibt bei TSE-Fehler bezahlt**: Wenn die SumUp-Zahlung durchgeht, die TSE aber vorübergehend nicht erreichbar ist, geht die Kartenzahlung nicht verloren — der Beleg wird als bezahlt gespeichert und lässt sich später über **TSE erneut** nachsignieren (siehe [Offene TSE-Transaktionen, eigene Signatur und TSE-Neustart](/docs/tse-transaktionen-und-neustart)).
- **3-Sekunden-Halten vs. 10-Sekunden-Halten**: Die 3-Sekunden-Haltegeste für die [manuelle SumUp-Zahlung](/docs/sumup-stoerungen-und-offene-transaktionen) ist nur aktiv, wenn **keine** Abfrage läuft; während einer laufenden Abfrage aktiviert langes Drücken ausschließlich den 10-Sekunden-Notabbruch.
- **Keine doppelten Zahlungen am selben Terminal**: Starten Sie keine neue Kartenzahlung für einen zweiten Beleg, solange das Solo-Terminal noch auf einen ersten Beleg wartet — QuixPOS blockiert dies bewusst und nennt die betroffene Belegnummer.
- **Belegdaten nach dem Druck prüfen**: Transaktionscode, Karte (`VISA •••• 1234`) und Eingabemodus erscheinen in der Belegdetailansicht unter **Zahlung** sowie — per 1,5 s Langdruck auf einen Beleg in der Liste — im Dialog **Belegdetails** unter **SumUp-Status** und **SumUp-Transaktionscode**.

## Verwandte Themen

- [SumUp-Störungen, verwaiste Transaktionen und manueller Rückfall](/docs/sumup-stoerungen-und-offene-transaktionen) — was tun bei Offline-Terminal, ausstehendem Beleg oder manueller Nachverknüpfung
- [SumUp-Lesegeräte koppeln, auswählen und verwalten](/docs/sumup-lesegeraete-verwalten) — Statusanzeige prüfen, wenn der SumUp-Button inaktiv bleibt
- [Barzahlung, Wechselgeld und Glatter Betrag](/docs/barzahlung-und-wechselgeld) — Funktion **Summe glätten** und Alternative für Beträge unter 1,00 €
- [Bon abbrechen, Storno und Retoure an der Kasse](/docs/storno-retoure-und-gutschrift) — bezahlte Belege später retournieren oder offene Belege stornieren
- [Barcodescanner und UI-Steuerbarcodes](/docs/barcodescanner-und-steuerbarcodes) — Steuerbarcode `X8845` für Kartenzahlung konfigurieren und drucken
- [Kundendisplay, Showroom-Modus und Kategorie-Matrix](/docs/kundendisplay-showroom-und-matrix) — Anzeige von Kartenzahlungen und Kunden-Rundung auf dem zweiten Bildschirm
