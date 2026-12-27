---
id: android-zahlungen-sumup
title: Android-Kasse: Kartenzahlungen mit SumUp
description: Dieser Bereich erklärt vollständig, wie Sie Kartenzahlungen mit SumUp in der QuixPOS Android-App einrichten, betreiben und absichern — von der Wahl zwischen…
badge: Übersicht
---

# Android-Kasse: Kartenzahlungen mit SumUp

> [!NOTE]
> Dieser Bereich erklärt vollständig, wie Sie Kartenzahlungen mit SumUp in der QuixPOS Android-App einrichten, betreiben und absichern — von der Wahl zwischen **Solo** (Cloud-API + optionale AWS-IoT-MQTT-Webhooks) und **Lite/Air** (Bluetooth über das Android-Merchant-SDK) über die Einrichtung von Zugangsdaten und Lesegeräten bis zum Kassierablauf, 10-Sekunden-Notabbruch und dem manuellen SumUp-Rückfall bei Störungen.

Gehen Sie bei der Einführung von SumUp an Ihrer Kasse am besten Schritt für Schritt vor: Entscheiden Sie sich im **Überblick** zuerst für die passende Betriebsart (**Solo** oder **Lite/Air**), hinterlegen Sie anschließend unter **Einstellungen → SumUp** die Zugangsdaten (und bei Bedarf die Echtzeit-**IoT-Webhooks** per 1-Scan-QR aus dem [AWS Manager](https://github.com/sebseb7/awsManager/releases)) und koppeln Sie Ihr Kartenterminal.

Für den täglichen Kassenbetrieb erfahren Sie danach alle Details zum Kassiervorgang (inklusive Mindestbetrag **1,00 €**, Steuerbarcode **`X8845`**, Live-Rundung über **Summe glätten** und Abbruchwegen) sowie zum sicheren Umgang mit Offline-Terminals, ausstehenden Belegen, dem **10-Sekunden-Hard-Cancel** und dem **3-Sekunden-Langdruck** für manuelle Prüfung und nachträgliches **SumUp verknüpfen**.

## Themen in diesem Bereich

- **[SumUp-Überblick: App/SDK, Solo Cloud/IoT und manuelle Zahlung](/docs/sumup-ueberblick-und-modi)** — QuixPOS unterstützt Kartenzahlungen über SumUp in zwei Betriebsarten — **Solo** (Cloud-Readers-API mit optionalen Echtzeit-Webhooks über AWS IoT Core MQTT) und **Lite/Air** (Bluetooth-Lesegeräte über das Android-Merchant-SDK direkt am Gerät) — sowie einen jederzeit nutzbaren **manuellen SumUp-Rückfall** per 3-Sekunden-Langdruck für Notfälle und Nachverknüpfungen. Dieser Überblick vergleicht die Varianten anhand von Hardware, Plattform-Unterstützung, Einrichtung, Echtzeit-Rückmeldung und Verhalten im Tagesbetrieb, damit Sie die passende Anbindung für Ihre Kasse auswählen.
- **[SumUp einrichten: Zugangsdaten, API-Key und Webhooks](/docs/sumup-einrichtung-und-zugangsdaten)** — Unter **Einstellungen → SumUp** richten Sie die Kartenzahlung für **Solo** (mit 8-stelligem **Händlercode**, **API-Schlüssel** `sup_sk_…`, optionaler HTTPS-**Webhook**-URL und optionalen AWS-**IoT-Webhooks** per 1-Scan-QR aus dem AWS Manager) oder für **Lite/Air** (direkte Anmeldung per **Bei SumUp-SDK anmelden** ohne API-Key) ein. Dieses Dokument erklärt alle Eingabefelder, exakten Validierungsregeln, das Inline-Speichern, das sichere Trennen sowie die Übertragung der SumUp-Konfiguration per Einstellungen-QR.
- **[SumUp-Lesegeräte koppeln, auswählen und verwalten](/docs/sumup-lesegeraete-verwalten)** — Nach dem Verbinden Ihres SumUp-Kontos koppeln und verwalten Sie Ihre Kartenterminals unter **Einstellungen → SumUp**: SumUp Solo-Geräte werden per 8- oder 9-stelligem Kopplungscode über die Cloud an genau diese Kassen-Seriennummer gebunden und als Primärterminal ausgewählt, während SumUp Lite/Air-Geräte auf Android per Bluetooth über **Kartenterminal-Einstellungen** gekoppelt werden. Zudem überwachen Sie Online-Status, Akku, Firmware, Verbindung und MQTT-Webhooks jederzeit live über das Kartensymbol (**SumUp**) in der Kassen-App-Leiste.
- **[Kartenzahlung mit SumUp durchführen und abbrechen](/docs/sumup-kartenzahlung-ablauf)** — Eine Kartenzahlung starten Sie an der Kasse per Tipp auf **SumUp** oder durch Scannen des Code-128-Steuerbarcodes (Standard: **`X8845`**), sobald der Beleg mindestens **1,00 €** beträgt und ein betriebsbereites Lesegerät verbunden ist. Dieses Dokument erklärt den gesamten Ablauf für SumUp Solo (inkl. Live-Statusanzeigen, Echtzeit-Webhooks und Live-Betragsanpassung über **Summe glätten**) und Lite/Air sowie alle Abbruchwege — bis hin zum sofortigen **10-Sekunden-Notabbruch (Hard-Cancel)** bei hängendem Terminal.
- **[SumUp-Störungen, verwaiste Transaktionen und manueller Rückfall](/docs/sumup-stoerungen-und-offene-transaktionen)** — Wenn ein SumUp-Terminal während einer Zahlung offline geht, die App neu gestartet wird oder das Netzwerk abbricht, schützt QuixPOS Sie vor Doppelbuchungen und dauerhaft blockierten Lesegeräten — durch automatische Bereinigung verwaister Transaktionen, **SumUp erneut prüfen**, den **10-Sekunden-Notabbruch** sowie den **manuellen SumUp-Rückfall** (3 Sekunden lang auf den SumUp-Button drücken) mit direkter Cloud-Prüfung (**Bei SumUp prüfen**) oder vorübergehendem Abschluss (**Unbestätigt schließen**) und späterem **SumUp verknüpfen**.

## Verwandte Bereiche

- [Erste Schritte & Überblick](/docs/erste-schritte) — Erstinbetriebnahme der Android-App und Tests im Demo-Modus mit virtuellem SumUp Solo
- [Android-Kasse: Tagesbetrieb & Verkauf](/docs/android-kasse-betrieb) — Belegerstellung, Barzahlung, **Summe glätten**, Bonhistorie, Retouren und Tagesabschluss (Z-Bon)
- [Android-Kasse: Drucker, TSE, Scanner & Kundendisplay](/docs/android-hardware-druck-tse) — TSE-Signierung von Kartenzahlungen, Steuerbarcodes (`X8845`), Bondruck und Kundendisplay
- [Android-Kasse: Einstellungen, Synchronisation & Backups](/docs/android-einstellungen-sync) — Admin-PIN-Schutz, Einstellungen-QR-Transfer, S3-Backups und Auftragssynchronisation
- [QuixPOS Mgmt: Verkauf, Versand & Kunden](/docs/verwaltung-verkauf-kunden) — Weiterverarbeitung synchronisierter Kassenbelege, Zahlungen und Konten in QuixPOS Mgmt
- [Fehlerbehebung & Häufige Fragen](/docs/fehlerbehebung-faq) — zentrale Fehlerdiagnose für SumUp-Zahlungsprobleme, TSE und Netzwerk
