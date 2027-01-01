---
id: fehlerbehebung-faq
title: Fehlerbehebung & Häufige Fragen
description: Dieser Bereich bündelt konkrete Fehlermeldungen, Symptome, Ursachen und Schritt-für-Schritt-Lösungen für das gesamte QuixPOS-System: Android-Synchronisation…
badge: Übersicht
---

# Fehlerbehebung & Häufige Fragen

> [!NOTE]
> Dieser Bereich bündelt konkrete Fehlermeldungen, Symptome, Ursachen und Schritt-für-Schritt-Lösungen für das gesamte QuixPOS-System: Android-Synchronisation und mDNS, Bondrucker/Kassenlade/Druckerfreigabe, TSE und SumUp, Android-Datenbank und interner Server, Windows-Dienst/Firewall/MSSQL, Lösch- und Buchungssperren (400/409), Login und fehlende Einstellungs-Tabs sowie KI-Bildgenerierung (422) und Telegram-Bot.

Nutzen Sie diesen Bereich als direkten Einstieg, wenn in der Android-App, beim Windows-Installer/Tray-Monitor oder in QuixPOS Mgmt eine Fehlermeldung erscheint oder eine erwartete Funktion gesperrt bzw. nicht sichtbar ist.

Jedes Dokument ist nach **Symptom / exakter Meldung → Ursache → konkrete Lösung** aufgebaut und verlinkt direkt zurück auf die zugehörigen Konfigurations- und Bedienungsanleitungen in den Bereichen `01` bis `10`.

## Themen in diesem Bereich

- **[Fehlerbehebung: Android-Synchronisation, mDNS, HTTPS und Kopplung](/docs/android-sync-und-verbindungsfehler)** — Dieses Dokument hilft bei Verbindungs- und Synchronisationsproblemen zwischen der QuixPOS Android-App und dem Server (Windows-Server oder eingebetteter Android-Server): fehlgeschlagene 6-stellige PIN-Kopplung, nicht gefundener mDNS-Server, selbstsignierte HTTPS-Zertifikate, fehlende Artikel/Bilder an der Kasse, UUID-Serverwechsel-Sperre und nicht übertragene Aufträge.
- **[Fehlerbehebung: Bondrucker, Epson BLE, Kassenlade und Druckerfreigabe](/docs/android-druck-und-kassenlade)** — Dieses Dokument löst die häufigsten Druck- und Hardwareprobleme an der Android-Kasse: Bondrucker `Offline` oder `Getrennt`, Papier- und Deckelmeldungen, Epson-Bluetooth/BLE-Grenzen (keine TSE), nicht öffnende oder falsch erkannte Kassenlade, fehlender TSE-QR-Code auf dem Bon, ZPL-Etikettendrucker-Fehler sowie ausbleibende Ausdrucke über die Android-Hintergrund-Druckerfreigabe.
- **[Fehlerbehebung: TSE-Fehler und SumUp-Zahlungsprobleme](/docs/android-tse-und-sumup-probleme)** — Dieses Dokument sammelt alle konkreten Fehlerbilder und Lösungen rund um die deutsche Fiskal-TSE (Epson-Drucker-TSE und Cloud-TSE: nicht verbunden, Selbsttest, offene Transaktionen, PIN-Schutz, Zertifikatsablauf) sowie Kartenzahlungen mit SumUp (Solo Cloud/MQTT, Lite/Air-SDK, Mindestbetrag 1 €, hängende Zahlung, 10-Sekunden-Hard-Cancel, verwaiste Transaktionen und `SumUp unbestätigt`).
- **[Fehlerbehebung: Datenbank gesperrt, interner Server und App-Probleme](/docs/android-datenbank-und-app-probleme)** — Dieses Dokument behebt allgemeine Probleme der QuixPOS Android-App und der Web-Kasse: gesperrte lokale Datenbank (*Exklusiver Webspeicher*), beschädigte Datenbank beim Start (**Datenbank zurücksetzen**), Abbrüche des eingebetteten Android-Servers im Hintergrund (Akku-Optimierung, Portkonflikte), verschwundene Einstellungen bei aktiver Admin-PIN, versehentliche Barcodescanner-Eingaben in Lesezeichen, ausbleibende **Google Play Store**-Updates (veralteter Play-Store-Cache) sowie Fehlerberichte und Änderungsprotokoll.
- **[Fehlerbehebung: Windows-Dienst startet nicht, Ports, Firewall und MSSQL](/docs/windows-server-start-und-netzwerk)** — Dieses Dokument hilft bei Installations-, Start-, Netzwerk-, Datenbank- und Upgrade-Problemen des Windows-Backends (`quixPosServer`): Dienst startet nicht, rote oder gelbe Tray-Ampel, Portkonflikte (`4208`/`8443`), blockierte Windows-Firewall, `Open QuixPos` öffnet falschen Port (`4209`), MSSQL-Verbindungsfehler, Windows-Defender-Sperren bei SQLite sowie saubere Diagnose über `--check-config`, Protokolle und Ereignisanzeige.
- **[Fehlerbehebung: Löschen, Bestandsbuchung und Versand blockiert (400/409)](/docs/verwaltung-loesch-und-buchungsfehler)** — Dieses Dokument entschlüsselt alle wichtigen Geschäftsregel-Sperren (HTTP `400` und `409`) in QuixPOS Mgmt: warum sich bestimmte Artikel, Kategorien, Lager, Kunden, Kundengruppen, Lieferanten, Belege, Auslieferungen, Konten oder POS-Terminals nicht löschen lassen, warum Bestandskorrekturen oder Doppelbuchungen abgelehnt werden und was stattdessen der richtige Weg ist.
- **[Fehlerbehebung: Anmeldung, Passwort-Login und fehlende Einstellungs-Tabs](/docs/verwaltung-login-und-sichtbarkeit)** — Dieses Dokument klärt die häufigsten Fragen und Probleme rund um Login, Passwörter, Berechtigungen und ausgeblendete Oberflächen-Elemente in QuixPOS Mgmt: vergessenes Admin-Passwort auf dem Windows-Server, Login-Sperre nach Fehlversuchen, `400 No company selected`, fehlende Tabs (`Backups`, `Mitglieder`, `Gesundheit`, `Drucker`) sowie schreibgeschützte Schaltflächen für normale Benutzer.
- **[Fehlerbehebung: KI-Chat, Bildgenerierung (422) und Telegram-Bot](/docs/ki-bildgenerierung-und-telegram-fehler)** — Dieses Dokument löst typische Probleme beim KI-Assistenten in QuixPOS Mgmt, bei der KI-Bildbearbeitung und Matrix-Hintergrundgenerierung sowie beim Firmen-Telegram-Bot: fehlender API-Key oder leeres Guthaben, Inhaltsfilter-Ablehnungen (`HTTP 422 CONTENT_POLICY_VIOLATION`) und Fallback-Modell, hängende Antworten abbrechen, nicht reagierender Telegram-Bot, 20-MB-Dateilimit und nicht unterstützte Dateitypen.

## Verwandte Bereiche

- [Erste Schritte & Überblick](/docs/erste-schritte) — Grundverständnis der Betriebsmodi und Erstinbetriebnahme
- [Android-Kasse: Drucker, TSE, Scanner & Kundendisplay](/docs/android-hardware-druck-tse) — Einrichtung von Druckern, TSE und Druckerfreigabe
- [Android-Kasse: Kartenzahlungen mit SumUp](/docs/android-zahlungen-sumup) — SumUp-Konfiguration und Zahlungsabläufe
- [Android-Kasse: Einstellungen, Synchronisation & Backups](/docs/android-einstellungen-sync) — Sync, interner Server, Admin-PIN und Datenbank
- [Windows-Server (quixPosServer): Installation & Betrieb](/docs/windows-server-installation) — MSI-Installer, Tray, Firewall, SQLite/MSSQL und CLI
- [QuixPOS Mgmt: Einstellungen, Druck-Agent & KI-Assistent](/docs/verwaltung-einstellungen-ki) — Rechte, Tabs, KI-Assistent und Telegram
