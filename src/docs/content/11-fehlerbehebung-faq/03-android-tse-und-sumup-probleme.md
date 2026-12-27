---
id: android-tse-und-sumup-probleme
title: Fehlerbehebung: TSE-Fehler und SumUp-Zahlungsprobleme
description: Dieses Dokument sammelt alle konkreten Fehlerbilder und Lösungen rund um die deutsche Fiskal-TSE (Epson-Drucker-TSE und Cloud-TSE: nicht verbunden…
---

# Fehlerbehebung: TSE-Fehler und SumUp-Zahlungsprobleme

[badge:Android-App (QuixPOS):default] [badge:QuixPOS Mgmt:default]

> [!NOTE]
> Dieses Dokument sammelt alle konkreten Fehlerbilder und Lösungen rund um die deutsche Fiskal-TSE (Epson-Drucker-TSE und Cloud-TSE: nicht verbunden, Selbsttest, offene Transaktionen, PIN-Schutz, Zertifikatsablauf) sowie Kartenzahlungen mit SumUp (Solo Cloud/MQTT, Lite/Air-SDK, Mindestbetrag 1 €, hängende Zahlung, 10-Sekunden-Hard-Cancel, verwaiste Transaktionen und `SumUp unbestätigt`).

## Teil 1: TSE-Probleme lösen

| Symptom / Meldung | Ursache | Lösung |
| :--- | :--- | :--- |
| **TSE-Status `Nicht verbunden` / `Nicht erkannt`** | Drucker offline, Drucker über Bluetooth/BLE verbunden (keine TSE!) oder falsche Cloud-TSE-Daten | Bei Epson-TSE Drucker per **LAN (`8009`)** oder **USB** anschließen; bei Cloud-TSE Host, Port (`20001`) und Bind-PIN unter [Einstellungen → TSE](/docs/tse-einrichtung-und-betrieb) prüfen *(Cloud-TSE hat Vorrang vor Epson-TSE)*. |
| **TSE hängt oder reagiert nach Stromausfall nicht** | Modul blockiert oder Selbsttest nach 25 h abgelaufen | In der App-Leiste den **TSE-Status**-Dialog öffnen: zuerst **TSE erneut** auslösen; hilft das nicht, die Schaltfläche **TSE neu starten** **1 Sekunde gedrückt halten** und innerhalb von **5 Sekunden** erneut tippen (siehe [TSE-Transaktionen und Neustart](/docs/tse-transaktionen-und-neustart)). |
| **Offene TSE-Transaktionen blockieren sauberen Abschluss** | Abgebrochene Kassiervorgänge haben eine offene Transaktion in der TSE hinterlassen | Im **TSE-Status**-Dialog die Liste offener Transaktionen prüfen (1,5 s gedrückt halten für Details) und verwaiste Vorgänge gezielt über **Mit 0 abschließen** sauber beenden. |
| **Epson-TSE-Selbsttest schlägt fehl / PIN-Fehlversuchs-Schutz** | Falsche TimeAdmin-PIN (wiederholte Fehlversuche könnten die TSE sperren — QuixPOS pausiert automatische `UpdateTime`-Versuche zum Schutz) | Korrekte **TimeAdmin-PIN** in **Einstellungen → TSE** prüfen und speichern; niemals wiederholt geratene PINs probieren (bei Sperrung ist der **PUK** erforderlich). |
| **Warnung `Zertifikat bis: …` läuft bald ab** | Das TSE-Sicherheitszertifikat erreicht sein gesetzliches Ablaufdatum | Rechtzeitig vor Ablauf eine neue TSE beschaffen, einbinden und die alte TSE samt TAR-Export archivieren (Finanzamtsmeldung nach § 146a Abs. 4 AO aktualisieren). |

![TSE-Statusdialog mit Verbindungsstatus, Neustart-Option und offenen Transaktionen](/docs/images/kb/android/dialog-tse-status.avif)

![Einstellungen → TSE mit offenen Transaktionen und direkter Aktion „Mit 0 abschließen“](/docs/images/kb/android/settings-tse-open-transactions.avif)

## Teil 2: SumUp-Zahlungsprobleme lösen

| Symptom / Meldung | Ursache | Lösung |
| :--- | :--- | :--- |
| **`SumUp ist nicht konfiguriert`** | Weder Solo-Zugangsdaten (8-stelliger Händlercode + `sup_sk_…`-API-Key) noch Lite/Air-Anmeldung vorhanden | Unter [Einstellungen → SumUp](/docs/sumup-einrichtung-und-zugangsdaten) Zugangsdaten hinterlegen bzw. im Lite/Air-Modus anmelden. |
| **Schaltfläche zeigt `Ab 1 €` / Kartenzahlung gesperrt** | Belegsumme liegt unter dem SumUp-Mindestbetrag von **`1,00 €`** | Weitere Artikel hinzufügen oder Betrag unter `1,00 €` bar kassieren. |
| **`Terminal offline — Zahlung storniert`** | SumUp Solo hat WLAN/Mobilfunk verloren oder ist ausgeschaltet | Netzwerk am Solo prüfen (QuixPOS prüft vor dem endgültigen Abbruch noch einmal die SumUp-Cloud, damit eine bereits genehmigte Zahlung nicht verloren geht). |
| **Kartenzahlung hängt im Status `Verarbeitung…`** | Kommunikationsabbruch zwischen Solo, Cloud und Tablet | **10-Sekunden-Hard-Cancel:** Abbrechen-Taste **10 Sekunden gedrückt halten** (`Halten zum Abbrechen… 10s`), um den Beleg sofort wieder freizugeben und ein Best-Effort-Abbruchsignal an den Leser zu senden. *(Bei bereits bezahltem Beleg wird der Abbruch verweigert.)* |
| **Kunde hat am Solo bezahlt, aber Beleg in QuixPOS ist noch offen** | Verbindungsverlust kurz vor Rückmeldung der Zahlung | **3 Sekunden lang** auf die SumUp-Kassieren-Schaltfläche drücken (**SumUp-Transaktion**): Transaktionscode/ID eingeben und **Bei SumUp prüfen** wählen (centgenauer Abgleich). Falls kein Internet besteht: **Unbestätigt schließen** wählen. |
| **Rot markierter Beleg `SumUp unbestätigt` & Auftrag wird nicht synchronisiert** | Beleg wurde im Offline-Rückfall unbestätigt geschlossen | Sobald Internet besteht, den Beleg in der [Auftragssuche](/docs/auftragssuche-und-bonhistorie) öffnen, **SumUp verknüpfen** wählen und die echte SumUp-Transaktion zuordnen — danach wird der Auftrag automatisch synchronisiert. |
| **Meldung `SumUp-Betrag (…) stimmt nicht mit der Belegsumme (…) überein`** | Ausgewählte SumUp-Transaktion hat einen anderen Betrag (z. B. Trinkgeld oder anderer Beleg) | Richtige Transaktions-ID aus der SumUp-Übersicht prüfen; QuixPOS verlangt centgenaue Übereinstimmung und verhindert Doppelverknüpfungen. |
| **Tagesabschluss (Z-Bon) ist blockiert wegen ausstehender SumUp-Belege** | Mindestens ein Beleg steht noch auf `processing` / `pending` | Offenen Beleg öffnen, **SumUp erneut prüfen**, erneut kassieren oder stornieren — QuixPOS bereinigt dabei verwaiste lokale Transaktionen automatisch. |
| **`SumUp-SDK ist nicht angemeldet` (Lite/Air)** | Im Modus `Lite/Air` ist keine aktive SumUp-Anmeldung auf dem Android-Gerät vorhanden | **Einstellungen → SumUp** öffnen und erneut beim SumUp-SDK anmelden. *(Hinweis: Lite/Air funktioniert nur in der nativen Android-App, nicht im Browser.)* |
| **Gekoppeltes SumUp Solo verschwunden nach Gerätewechsel** | Solo-Leser sind an die Kassen-Seriennummer (`cashRegisterId`) gebunden | Prüfen Sie unter **Einstellungen → Basisdaten** die Kassen-Seriennummer oder koppeln Sie das Solo-Lesegerät unter [SumUp-Lesegeräte verwalten](/docs/sumup-lesegeraete-verwalten) erneut. |

![Manueller SumUp-Rückfalldialog (3-Sekunden-Langdruck) zur Nachprüfung oder zum unbestätigten Schließen](/docs/images/kb/android/dialog-manual-sumup.avif)

![Rot markierter Beleg „SumUp unbestätigt“ mit Aktion „SumUp verknüpfen“](/docs/images/kb/android/receipt-detail-sumup-unconfirmed.avif)

## Verwandte Themen

- [TSE-Einrichtung (Epson TSE), Zertifikat und Finanzamtsmeldung](/docs/tse-einrichtung-und-betrieb) — Einrichtung von Epson-TSE und Cloud-TSE
- [Offene TSE-Transaktionen, eigene Signatur und TSE-Neustart](/docs/tse-transaktionen-und-neustart) — Offene Transaktionen abschließen und TSE neu starten
- [SumUp-Störungen, verwaiste Transaktionen und manueller Rückfall](/docs/sumup-stoerungen-und-offene-transaktionen) — Vollständige Anleitung zu Hard-Cancel, Nachprüfung und Verknüpfung
- [SumUp einrichten: Zugangsdaten, API-Key und Webhooks](/docs/sumup-einrichtung-und-zugangsdaten) — Händlercode, API-Key und IoT-MQTT-Webhooks prüfen
- [Kassensturz (Zählprotokoll) und Tagesabschluss (Z-Bon)](/docs/kassensturz-und-tagesabschluss) — Warum ausstehende Zahlungen den Z-Bon blockieren
