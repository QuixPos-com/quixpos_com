---
id: sumup-ueberblick-und-modi
title: SumUp-Überblick: App/SDK, Solo Cloud/IoT und manuelle Zahlung
description: QuixPOS unterstützt Kartenzahlungen über SumUp in zwei Betriebsarten — Solo (Cloud-Readers-API mit optionalen Echtzeit-Webhooks über AWS IoT Core MQTT) und…
---

# SumUp-Überblick: App/SDK, Solo Cloud/IoT und manuelle Zahlung

[badge:Android-App (QuixPOS):default]

> [!NOTE]
> QuixPOS unterstützt Kartenzahlungen über SumUp in zwei Betriebsarten — **Solo** (Cloud-Readers-API mit optionalen Echtzeit-Webhooks über AWS IoT Core MQTT) und **Lite/Air** (Bluetooth-Lesegeräte über das Android-Merchant-SDK direkt am Gerät) — sowie einen jederzeit nutzbaren **manuellen SumUp-Rückfall** per 3-Sekunden-Langdruck für Notfälle und Nachverknüpfungen. Dieser Überblick vergleicht die Varianten anhand von Hardware, Plattform-Unterstützung, Einrichtung, Echtzeit-Rückmeldung und Verhalten im Tagesbetrieb, damit Sie die passende Anbindung für Ihre Kasse auswählen.

## Wo Sie die Funktion finden und welche Voraussetzungen gelten

Die Auswahl und Einrichtung der SumUp-Anbindung finden Sie in der QuixPOS-App unter **Einstellungen → SumUp** im Auswahlfeld **Kartenzahlung** (**Solo** oder **Lite/Air**). Alternativ erreichen Sie die Einstellungen direkt über das Kreditkarten-Symbol (**SumUp**) in der oberen Kassen-App-Leiste und dort über das Zahnrad-Symbol.

Grundvoraussetzungen für Kartenzahlungen mit SumUp in QuixPOS:

- Ein aktives SumUp-Händlerkonto (für produktive Zahlungen) bzw. ein SumUp-Sandbox-Zugang im [Demo-Modus](/docs/demomodus-und-beispieldaten).
- Eine bestehende Internetverbindung am Android-Tablet (und beim **Solo** zusätzlich WLAN oder Mobilfunk am Kartenterminal selbst).
- Belegbeträge von **mindestens 1,00 €** — geringere Beträge und Kassenbewegungen (Bareinlagen/-entnahmen) sind für SumUp gesperrt.
- Das Gerät darf sich nicht im passiven [Kundendisplay-Modus](/docs/kundendisplay-showroom-und-matrix) befinden, da SumUp dort automatisch deaktiviert bleibt.

## Vergleich der drei Zahlungswege im Überblick

| Merkmal | **Solo** (Cloud / IoT) | **Lite/Air** (Android-SDK / Bluetooth) | **Manuelle SumUp-Zahlung** (Rückfall) |
| --- | --- | --- | --- |
| **Unterstützte Lesegeräte** | SumUp Solo (auch virtuelles Solo für Tests) | SumUp Lite, SumUp Air, SumUp Solo Lite | Jedes externe SumUp-Terminal bzw. SumUp-App |
| **Plattform** | Android und Web (inkl. Demo-Modus) | **Nur Android** | Android und Web (Verifizierung benötigt Solo-Zugangsdaten) |
| **Verbindung zum Leser** | Cloud-API (Internet über WLAN/Mobilfunk am Solo) | Bluetooth (BLE) direkt mit dem Android-Gerät | Keine direkte Verbindung nötig |
| **Benötigte Zugangsdaten** | **Händlercode** (8 Zeichen) + **API-Schlüssel** (`sup_sk_…`) | Direkte Anmeldung im SumUp-Anmeldefenster am Gerät (kein API-Key nötig) | Für **Bei SumUp prüfen**: Solo-API-Zugangsdaten; für **Unbestätigt schließen**: keine |
| **Statusabruf & Echtzeit** | Hintergrund-Statusabruf alle **2 Minuten**; Checkout-Polling alle **2 Sekunden** + optionale **IoT-Webhooks** (MQTT `wss://:443`) | Direkte Rückmeldung über das Android-Merchant-SDK ohne Cloud-Polling und ohne MQTT | Manuelle Abfrage über Transaktionscode/-ID oder späteres **SumUp verknüpfen** |
| **Mehrere Kassen am Konto** | Saubere Trennung pro Kasse über die Kassen-Seriennummer | Gerätegebundene SDK-Sitzung und Bluetooth-Kopplung | Belegbezogener Duplikatschutz verhindert Mehrfachverwendung |
| **Live-Betragsänderung („Summe glätten“)** | Ja — bricht alten Solo-Checkout automatisch ab und startet nach 300 ms neu | Nicht während des geöffneten SDK-Fensters | Vor dem manuellen Abschließen beliebig anpassbar |

Die beiden konfigurierbaren Betriebsarten **Solo** und **Lite/Air** im direkten Vergleich unter **Einstellungen → SumUp**:

![Modus „Solo“ unter Einstellungen → SumUp: verbundenes Konto über die Cloud-API mit Händlercode, maskiertem API-Schlüssel und optionalen IoT-Webhooks](/docs/images/kb/android/settings-sumup-solo-connected.avif)

![Modus „Lite/Air“ unter Einstellungen → SumUp: Anmeldung direkt über das Android-Merchant-SDK ohne Händlercode oder API-Schlüssel](/docs/images/kb/android/settings-sumup-lite.avif)

## Wann Sie welchen Modus wählen sollten

### 1. Modus „Solo“ (Cloud-Readers-API + optionale IoT-Webhooks)

Der Modus **Solo** ist die Standardeinstellung in QuixPOS und die empfohlene Lösung für stationäre Kassenplätze mit einem **SumUp Solo**:

- Das SumUp Solo kommuniziert eigenständig über WLAN oder Mobilfunk mit der SumUp-Cloud; Ihr Tablet benötigt keine Bluetooth-Kopplung zum Terminal.
- Auf dem SumUp-Button in der Kasse sehen Sie Live-Zustände des Terminals (**Warte auf Karte**, **Warte auf PIN**, **Warte auf Unterschrift**, **Verarbeitung…**).
- Mit optional konfigurierten **IoT-Webhooks** (AWS IoT Core MQTT über WebSockets auf Port 443) erhält die Kasse Zahlungsbestätigungen nahezu verzögerungsfrei parallel zum 2-Sekunden-Polling — die schnellere Antwort schließt den Beleg sofort ab.
- Wenn während einer laufenden Zahlung der Betrag über [Summe glätten](/docs/barzahlung-und-wechselgeld) geändert wird (auch direkt vom Kunden auf dem Kundendisplay), aktualisiert QuixPOS den Betrag automatisch auf dem Solo-Terminal.
- Für unverbindliche Tests ohne physisches Gerät unterstützt der Solo-Modus das virtuelle SumUp-Testterminal (`https://virtual-solo.sumup.com/`) sowie im 3D-Showroom den integrierten virtuellen Solo-Simulator.

### 2. Modus „Lite/Air“ (Android-Merchant-SDK über Bluetooth)

Der Modus **Lite/Air** nutzt das in QuixPOS integrierte Android-Merchant-SDK und richtet sich an Kassen mit kompakten Bluetooth-Lesegeräten (**SumUp Lite**, **SumUp Air** oder **SumUp Solo Lite**):

- Sie benötigen **weder Händlercode noch API-Schlüssel** aus dem SumUp-Entwicklerportal; Sie melden sich direkt über **Bei SumUp-SDK anmelden** mit Ihrem normalen SumUp-Konto am Android-Gerät an.
- Die Kopplung des Bluetooth-Lesers erfolgt direkt über **Kartenterminal-Einstellungen** im SumUp-SDK.
- Nach einem Kaltstart der App versucht QuixPOS automatisch eine stille Wiederherstellung der gespeicherten SumUp-SDK-Sitzung, sodass Sie sich im Alltag nicht nach jedem Neustart neu anmelden müssen.
- Beim Kassieren öffnet sich die native SumUp-Zahlungsansicht auf dem Tablet. Nach erfolgreicher Zahlung überspringt QuixPOS den separaten SumUp-Erfolgs- und Fehlerbildschirm, signiert den Beleg direkt über die TSE und zeigt sofort den bezahlten Kassenbon an.
- Im Web-Browser steht **Lite/Air** nicht zur Verfügung; dort erscheint der Hinweis „Lite/Air-Checkout ist nur auf Android verfügbar. Auf Web und anderen Plattformen Solo verwenden.“

### 3. Manueller SumUp-Rückfall („SumUp-Transaktion“)

Unabhängig vom gewählten Modus lässt sich bei jedem offenen (nicht leeren) oder ausstehenden Beleg durch **3 Sekunden Gedrückthalten** der **SumUp**-Schaltfläche der Dialog **SumUp-Transaktion** öffnen:

- **Bei SumUp prüfen**: Sie geben den SumUp-Transaktionscode oder eine Transaktions-ID einer bereits durchgeführten Kartenzahlung ein. QuixPOS prüft Status, exakten Betrag, Währung und Duplikatschutz in der SumUp-Cloud und schließt den Beleg als bestätigte Kartenzahlung ab.
- **Unbestätigt schließen**: Fällt etwa das Internet aus oder liegt der Transaktionscode noch nicht vor, schließen Sie den Beleg vorübergehend als unbestätigte Kartenzahlung ab. Die TSE-Signatur wird erstellt und der Kassenbetrieb läuft weiter; die Auftragssynchronisation an QuixPOS Mgmt bleibt bis zur späteren Bestätigung über **SumUp verknüpfen** sicher blockiert.

## Zusammenspiel mit TSE, Kassenbon, S3-Backup und Server-Synchronisation

Unabhängig davon, ob eine Kartenzahlung über **Solo**, **Lite/Air** oder den **manuellen Rückfall** erfolgreich abgeschlossen wird, durchläuft jeder Beleg dieselbe Kassenkette:

1. **Kartendaten am Beleg**: Transaktionscode, Kartentyp (z. B. Visa/Mastercard), letzte 4 Ziffern der Karte und Eingabemodus (z. B. Contactless, Chip) werden am Beleg gespeichert, in der Belegansicht angezeigt und auf dem Kassenbon gedruckt.
2. **TSE-Signatur**: Unmittelbar nach Zahlungsbestätigung schließt QuixPOS die [TSE-Transaktion](/docs/tse-transaktionen-und-neustart) mit der Zahlungsart Karte ab.
3. **S3-Backup & Server-Sync**: Der bezahlte Beleg wird für die [automatische S3-Sicherung](/docs/email-und-s3-backups) eingereiht und an den Server (QuixPOS Mgmt) übertragen — außer bei vorübergehend **unbestätigt geschlossenen** Belegen, deren Bestellsynchronisation bis zur Verknüpfung zurückgehalten wird.

## Wichtige Regeln und typische Fehler

- **Wechsel zwischen Solo und Lite/Air**: Sie können unter **Einstellungen → SumUp → Kartenzahlung** jederzeit wechseln. Waren bereits Solo-Zugangsdaten gespeichert, bleiben diese beim Trennen oder Wechseln lokal erhalten, sodass Sie sie beim Zurückwechseln nicht erneut eingeben müssen. Fehlen beim Wechsel auf **Solo** jedoch Händlercode oder API-Schlüssel, wird SumUp automatisch getrennt und fragt die Zugangsdaten ab.
- **Kein Mischbetrieb gleichzeitig**: Pro QuixPOS-Terminal ist immer genau eine aktive Variante (**Solo** oder **Lite/Air**) geschaltet.
- **Keine MQTT-Anzeige bei Lite/Air**: Im Statusdialog der App-Leiste wird der Bereich **MQTT / IoT** nur im Solo-Modus angezeigt, da Bluetooth-Lesegeräte keine Cloud-Webhooks verwenden.
- **Mindestbetrag 1,00 €**: Bei Belegen unter 1,00 € zeigt die Schaltfläche **Ab 1 €** und lässt keinen regulären SumUp-Checkout zu. Nutzen Sie für Kleinbeträge unter 1,00 € die [Barzahlung](/docs/barzahlung-und-wechselgeld).

## Verwandte Themen

- [SumUp einrichten: Zugangsdaten, API-Key und Webhooks](/docs/sumup-einrichtung-und-zugangsdaten) — Schritt-für-Schritt-Einrichtung für Solo (inkl. AWS IoT MQTT) und Lite/Air
- [SumUp-Lesegeräte koppeln, auswählen und verwalten](/docs/sumup-lesegeraete-verwalten) — Solo-Terminals per Kopplungscode oder Lite/Air per Bluetooth anbinden und Status prüfen
- [Kartenzahlung mit SumUp durchführen und abbrechen](/docs/sumup-kartenzahlung-ablauf) — kompletter Verkaufsablauf, Steuerbarcode `X8845`, Summe glätten und 10-Sekunden-Notabbruch
- [SumUp-Störungen, verwaiste Transaktionen und manueller Rückfall](/docs/sumup-stoerungen-und-offene-transaktionen) — Hilfe bei Offline-Terminals, ausstehenden Belegen, 3-Sekunden-Langdruck und Nachverknüpfung
- [Demomodus und Beispieldaten](/docs/demomodus-und-beispieldaten) — SumUp-Sandbox und virtuelles SumUp Solo im Demo-Modus testen
- [Fehlerbehebung: TSE-Fehler und SumUp-Zahlungsprobleme](/docs/android-tse-und-sumup-probleme) — gezielte Problemlösung bei Verbindungs- und Zahlungsfehlern
