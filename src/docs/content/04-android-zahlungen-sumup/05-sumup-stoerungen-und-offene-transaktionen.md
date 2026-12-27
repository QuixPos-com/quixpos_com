---
id: sumup-stoerungen-und-offene-transaktionen
title: SumUp-Störungen, verwaiste Transaktionen und manueller Rückfall
description: Wenn ein SumUp-Terminal während einer Zahlung offline geht, die App neu gestartet wird oder das Netzwerk abbricht, schützt QuixPOS Sie vor Doppelbuchungen…
---

# SumUp-Störungen, verwaiste Transaktionen und manueller Rückfall

[badge:Android-App (QuixPOS):default]

> [!NOTE]
> Wenn ein SumUp-Terminal während einer Zahlung offline geht, die App neu gestartet wird oder das Netzwerk abbricht, schützt QuixPOS Sie vor Doppelbuchungen und dauerhaft blockierten Lesegeräten — durch automatische Bereinigung verwaister Transaktionen, **SumUp erneut prüfen**, den **10-Sekunden-Notabbruch** sowie den **manuellen SumUp-Rückfall** (3 Sekunden lang auf den SumUp-Button drücken) mit direkter Cloud-Prüfung (**Bei SumUp prüfen**) oder vorübergehendem Abschluss (**Unbestätigt schließen**) und späterem **SumUp verknüpfen**.

## Wo Sie die Funktionen finden

- **Ausstehende Belege wiederfinden**: Unter **Alle Belege** (Status **Ausstehend**) oder über **Geparkten öffnen** (erkennbar am Zusatz **`· Zahlung ausstehend`**).
- **Zahlung erneut prüfen**: Am geöffneten ausstehenden Beleg über die Schaltfläche **SumUp erneut prüfen**.
- **Manueller SumUp-Rückfall**: Bei jedem offenen Beleg mit Artikeln (keine Kassenbewegung) oder jedem ausstehenden Beleg die Schaltfläche **SumUp** (bzw. **SumUp erneut prüfen**) **3 Sekunden lang gedrückt halten** (sofern keine Abfrage aktiv läuft).
- **Unbestätigten Beleg später verknüpfen**: Unter **Alle Belege** den rot markierten Beleg (`· SumUp unbestätigt`) öffnen und unten auf **SumUp verknüpfen** tippen.
- **Internen Sync- und SumUp-Status prüfen**: In der Belegliste **1,5 Sekunden lang** auf einen Beleg drücken, um **Belegdetails** (Abschnitt **Interner Status**) zu öffnen.

## Was passiert, wenn das Solo-Terminal während der Zahlung offline geht

Während ein Solo-Checkout läuft, überwacht QuixPOS alle **2 Sekunden** den Online-Status des Terminals:

1. Meldet die SumUp-Cloud das Terminal als `OFFLINE`, bricht QuixPOS nicht blind ab, sondern fragt zuerst noch einmal die Transaktion in der SumUp-Cloud ab — so geht eine in letzter Sekunde genehmigte Kartenzahlung niemals verloren.
2. Liegt bereits ein erfolgreicher Endstatus vor, schließt QuixPOS den Beleg regulär als bezahlt ab.
3. Liegt keine Zahlung vor, sendet QuixPOS einen Abbruchbefehl an das Terminal, storniert die lokale Transaktion, öffnet den Beleg wieder als **Offen** und meldet **„Terminal offline — Zahlung storniert“**.

Den aktuellen Verbindungs-, Akku- und MQTT-Status Ihres Kartenterminals prüfen Sie jederzeit über das Kreditkarten-Symbol (**SumUp**) in der App-Leiste:

![SumUp-Statusdialog in der App-Leiste zur Diagnose von Terminal-Online-Status, gekoppelten Geräten und MQTT-/IoT-Verbindung](/docs/images/kb/android/dialog-payment-terminal.avif)

## Ausstehende Belege prüfen („SumUp erneut prüfen“)

Bleibt ein Beleg nach einem App-Neustart, Netzwerkausfall oder nach dem Weglegen der Belegansicht im Status **Ausstehend**, gehen Sie wie folgt vor:

1. Öffnen Sie den betroffenen Beleg über **Alle Belege** oder **Geparkten öffnen**.
2. Tippen Sie auf **SumUp erneut prüfen**.

QuixPOS reagiert intelligent je nach tatsächlichem Zustand des Terminals:

- **Solo-Terminal wartet noch auf Karte/PIN/Unterschrift**: QuixPOS nimmt die laufende Abfrage sofort wieder auf. Verarbeitet das Terminal stattdessen einen *anderen* ausstehenden Beleg dieser Kasse, wechselt QuixPOS automatisch zu jenem Beleg (Meldung: „Terminal verarbeitet Beleg …“).
- **Solo-Terminal ist frei (Leerlauf)**: QuixPOS zeigt **Prüfung…** und fragt die SumUp-Cloud über die gespeicherten Transaktionskennungen ab:
  - *Zahlung genehmigt*: Der Beleg wird sofort als bezahlt abgeschlossen, per TSE signiert und synchronisiert.
  - *Zahlung abgelehnt oder storniert*: Der Beleg wird wieder geöffnet.
  - *Keine Zahlung bei SumUp gefunden*: QuixPOS bereinigt die verwaiste Transaktion automatisch, setzt sie lokal auf storniert, öffnet den Beleg wieder als **Offen** und meldet „Keine Zahlung bei SumUp für diesen Beleg gefunden“.
  - *Zahlung noch in Bearbeitung*: Meldung „Zahlung bei SumUp noch ausstehend“.
- **Lite/Air-Beleg im Status „Ausstehend“**: Da Bluetooth-SDK-Zahlungen nicht über die Solo-Cloud nachgeprüft werden können, markiert **SumUp erneut prüfen** eine hängen gebliebene Lite/Air-Transaktion als fehlgeschlagen, öffnet den Beleg wieder und meldet „Lite/Air-Zahlung fehlgeschlagen“. Wurde der Betrag dennoch über das SumUp-Gerät abgebucht, nutzen Sie den unten beschriebenen manuellen Rückfall.

> [!IMPORTANT]
> **Wichtig für den Tagesabschluss (Z-Bon):** Solange noch mindestens ein **ausstehender** (oder offener/geparkter) Beleg vorhanden ist, blockiert QuixPOS den [Tagesabschluss](/docs/kassensturz-und-tagesabschluss) mit dem Hinweis „Zuerst alle offenen, geparkten und ausstehenden Belege schließen oder abschließen.“ Prüfen, schließen oder stornieren Sie daher zuerst alle ausstehenden Belege.

## Automatische Bereinigung verwaister Transaktionen und 10-Sekunden-Notabbruch

Früher konnten abgebrochene oder in ein Timeout gelaufene Kartenzahlungen das Lesegerät für Folgebelege blockieren. QuixPOS verhindert dies auf zwei Ebenen:

- **Automatische Bereinigung**: Sobald ein Beleg wieder geöffnet wird (z. B. nach Abbruch, Offline-Abbruch oder fehlender Cloud-Zahlung), bar kassiert wird, auf Rechnung ausgeliefert wird oder storniert wird, setzt QuixPOS automatisch alle noch als laufend (`processing`/`pending`) gespeicherten lokalen SumUp-Transaktionen dieses Belegs auf storniert.
- **Sofortiger 10-Sekunden-Notabbruch (Hard-Cancel)**: Hängt eine aktive Abfrage (Button zeigt `Warte auf Karte`, `Verarbeitung…` oder `Prüfung…`), halten Sie den **SumUp**-Button **10 Sekunden lang** gedrückt (`Halten zum Abbrechen… 10s`), bis der rote Balken voll ist. Der Beleg wird sofort wieder geöffnet (außer er wurde in der Zwischenzeit bereits erfolgreich bezahlt); alle Details finden Sie unter [Kartenzahlung mit SumUp durchführen und abbrechen](/docs/sumup-kartenzahlung-ablauf).

## Manueller SumUp-Rückfall (3-Sekunden-Langdruck)

Der manuelle Rückfall hilft immer dann, wenn eine Zahlung über ein separates SumUp-Terminal oder die SumUp-App angenommen wurde, das Solo-Terminal offline ist oder eine Lite/Air-/Solo-Rückmeldung verloren ging. **Er funktioniert auch dann, wenn das SumUp-Terminal gerade nicht verbunden oder offline ist.**

### Dialog öffnen

1. Öffnen Sie den betroffenen offenen (nicht leeren, keine Kassenbewegung) oder ausstehenden Beleg.
2. Halten Sie die Schaltfläche **SumUp** (bzw. **SumUp erneut prüfen**) **3 Sekunden lang gedrückt**. Nach 350 ms erscheint oben an der Schaltfläche ein Fortschrittsbalken; nach 3 Sekunden öffnet sich der Dialog **SumUp-Transaktion** mit Belegnummer und Summe (`Beleg <Nr.> · <Betrag>`).

![Dialog „SumUp-Transaktion“ nach 3-Sekunden-Langdruck mit Feld für die SumUp-Transaktions-ID sowie den Optionen „Bei SumUp prüfen“ und „Unbestätigt schließen“](/docs/images/kb/android/dialog-manual-sumup.avif)

### Weg 1: Transaktion sofort verifizieren („Bei SumUp prüfen“)

*Voraussetzung: Im SumUp-Bereich müssen gültige Solo-API-Zugangsdaten (Händlercode & API-Schlüssel) konfiguriert sein, damit QuixPOS die SumUp-Cloud abfragen kann.*

1. Geben Sie im Feld **SumUp-Transaktions-ID** den SumUp-Transaktionscode (z. B. vom Kundenbeleg oder aus der SumUp-App/Übersicht) oder eine Transaktions-ID ein. QuixPOS sucht automatisch nach Transaktionscode, SumUp-ID, Client-Transaction-ID und Foreign-Transaction-ID.
2. Tippen Sie auf **Bei SumUp prüfen**.
3. QuixPOS führt vor dem Abschluss strenge Sicherheitsprüfungen durch:
   - Die Transaktion muss in der SumUp-Cloud gefunden werden und den Status erfolgreich (`SUCCESSFUL`/`PAID`) besitzen.
   - **Exakter Betrags- und Währungsabgleich**: Der SumUp-Betrag und die Währung müssen centgenau zur Belegsumme passen.
   - **Duplikatschutz**: Die Transaktion darf nicht bereits mit einem anderen Beleg in QuixPOS verknüpft sein.
   - **Belegregeln**: Belegsumme mindestens 1,00 €, alle Positionen bepreist, keine Kassenbewegung.
4. Besteht die Prüfung, speichert QuixPOS alle Kartendaten, schließt die TSE-Transaktion ab, setzt den Beleg auf **Bezahlt · Karte** („Zahlung erfolgreich“), sichert nach S3 und synchronisiert den Auftrag an QuixPOS Mgmt.

### Weg 2: Vorübergehend ohne Prüfung abschließen („Unbestätigt schließen“)

Wenn aktuell kein Internet besteht oder Sie den Transaktionscode erst später nachschlagen können:

1. Tippen Sie im Dialog **SumUp-Transaktion** auf **Unbestätigt schließen** (roter Button).
2. QuixPOS schließt den Beleg sofort als Kartenzahlung (**Bezahlt · Karte**), schließt die TSE-Transaktion ab, erstellt das lokale Backup bzw. reiht die S3-Sicherung ein und meldet **„Beleg mit unbestätigter SumUp-Transaktion geschlossen“**.

**Wichtige Auswirkungen eines unbestätigt geschlossenen Belegs:**

- In der Belegliste (**Alle Belege**) wird der Beleg gut sichtbar rot mit **`· SumUp unbestätigt`** gekennzeichnet.
- In der Belegansicht erscheint ein roter Hinweisblock **SumUp unbestätigt** („SumUp-Transaktion noch nicht bestätigt. Verknüpfe eine abgeschlossene SumUp-Transaktion, um den Auftrag zu synchronisieren.“).
- **Die Auftragssynchronisation an QuixPOS Mgmt (Dashback) bleibt automatisch blockiert**, damit keine unbestätigten Kartenzahlungen ungeprüft in die Warenwirtschaft gelangen. In den **Belegdetails** (1,5 s Langdruck auf den Beleg) sehen Sie `Dashback-Sync: Blockiert (SumUp unbestätigt)` und das rote Badge `Dashback: Blockiert`. Auch ein manuelles Reaktivieren des Syncs ist bis zur Bestätigung gesperrt.

![Rot markierter Beleg „SumUp unbestätigt“ mit Warnhinweis und Aktionskachel „SumUp verknüpfen“ in der unteren Aktionsleiste](/docs/images/kb/android/receipt-detail-sumup-unconfirmed.avif)

### Unbestätigten Beleg nachträglich verknüpfen („SumUp verknüpfen“)

1. Öffnen Sie unter **Alle Belege** den mit **`· SumUp unbestätigt`** markierten Beleg.
2. Tippen Sie in der unteren Aktionsleiste auf die rote Schaltfläche **SumUp verknüpfen**.
3. Geben Sie im Dialog **SumUp-Transaktion verknüpfen** den SumUp-Transaktionscode bzw. die Transaktions-ID ein und tippen Sie auf **Bei SumUp prüfen**.
4. QuixPOS prüft Existenz, Erfolg, exakten Betrag/Währung und Duplikatschutz gegen die SumUp-Cloud.
5. Nach erfolgreicher Verknüpfung (**„SumUp-Transaktion verknüpft“**) werden Transaktionscode, Karte und Eingabemodus am Beleg gespeichert, die rote Warnung verschwindet, ein aktualisiertes S3-Backup wird eingereiht und die **Auftragssynchronisation an QuixPOS Mgmt läuft automatisch an**.

## Schnelle Diagnose-Tabelle für häufige Fehlermeldungen

| Exakte Meldung in QuixPOS | Ursache | Direkte Lösung |
| --- | --- | --- |
| **Terminal wartet auf Zahlung für Beleg … Diesen Beleg öffnen, um fortzufahren.** | Ein anderer ausstehender Beleg belegt noch das Solo-Terminal. | Genannten Beleg unter **Alle Belege** oder **Geparkten öffnen** aufrufen, dort **SumUp erneut prüfen**, stornieren oder per 10-s-Halten abbrechen. |
| **Terminal wartet auf eine Karte — Zahlung abschließen oder abbrechen, bevor eine neue gestartet wird.** | Das Solo-Terminal befindet sich noch in einem laufenden Vorgang ohne eindeutige lokale Zuordnung. | Laufende Zahlung direkt am Solo-Terminal abschließen oder mit dem roten X abbrechen. |
| **Terminal offline — Zahlung storniert** | Das Solo-Terminal hat während des Checkouts die WLAN-/Mobilfunkverbindung verloren (keine Zahlung verbucht). | Netzwerk/Akku am Solo prüfen, im Statusdialog **Aktualisieren** tippen und den wieder offenen Beleg erneut kassieren. |
| **Keine Zahlung bei SumUp für diesen Beleg gefunden** | Der Checkout kam nie bis zur Zahlung durch (z. B. vorher abgebrochen). | QuixPOS hat den Beleg bereits wieder geöffnet — einfach erneut kassieren. |
| **SumUp-Transaktion nicht gefunden** | Tippfehler im Transaktionscode oder falsches SumUp-Konto (z. B. Sandbox vs. Live). | Code aus SumUp-App/Dashboard exakt prüfen; bei Bedarf Konto unter **Einstellungen → SumUp** kontrollieren. |
| **SumUp-Betrag (…) stimmt nicht mit der Belegsumme (…) überein** | Die geprüfte SumUp-Transaktion hat einen anderen Betrag oder eine andere Währung als der Beleg. | Richtige Transaktion heraussuchen oder beim offenen Beleg zuerst die Belegsumme abgleichen. |
| **Diese SumUp-Transaktion ist bereits mit Beleg … verknüpft** | Duplikatschutz: Der Code wurde bereits für einen anderen Beleg verwendet. | Transaktionscode der tatsächlichen Zahlung für diesen Beleg eingeben. |
| **Dieser Beleg hat bereits eine bestätigte Zahlung** | Der Beleg wurde bereits erfolgreich verknüpft oder regulär bezahlt. | Keine weitere Verknüpfung erforderlich. |
| **Verknüpfe zuerst eine bestätigte SumUp-Transaktion, bevor dieser Beleg synchronisiert werden kann.** | Im Belegdetails-Dialog wurde versucht, den Dashback-Sync für einen unbestätigten Beleg anzustoßen. | Beleg öffnen und über **SumUp verknüpfen** bestätigen — danach startet der Sync automatisch. |

## Verwandte Themen

- [Kartenzahlung mit SumUp durchführen und abbrechen](/docs/sumup-kartenzahlung-ablauf) — regulärer Zahlungsablauf und 10-Sekunden-Hard-Cancel im Detail
- [SumUp-Lesegeräte koppeln, auswählen und verwalten](/docs/sumup-lesegeraete-verwalten) — Terminal- und MQTT-Status im Statusdialog der App-Leiste diagnostizieren
- [SumUp einrichten: Zugangsdaten, API-Key und Webhooks](/docs/sumup-einrichtung-und-zugangsdaten) — API-Zugangsdaten prüfen, die für **Bei SumUp prüfen** erforderlich sind
- [Auftragssuche, Bonhistorie und Nachdruck](/docs/auftragssuche-und-bonhistorie) — ausstehende und unbestätigte Belege unter **Alle Belege** finden und Belegdetails prüfen
- [Kassensturz (Zählprotokoll) und Tagesabschluss (Z-Bon)](/docs/kassensturz-und-tagesabschluss) — warum ausstehende Belege den Tagesabschluss blockieren und wie Sie sie auflösen
- [Fehlerbehebung: TSE-Fehler und SumUp-Zahlungsprobleme](/docs/android-tse-und-sumup-probleme) — übergreifende Fehlersuche für SumUp und TSE
