---
id: uebersicht
title: QuixPOS Wissensdatenbank
description: Komplette deutsche QuixPOS Wissensdatenbank für die Android-Kasse, den Windows-Server (quixPosServer) und QuixPOS Mgmt – strukturiert in 11 Themenbereiche.
badge: Start
---

# QuixPOS Wissensdatenbank

> [!NOTE]
> **Zielgruppe:** Anwender und Administratoren der **QuixPOS Android-App** sowie des **Windows-Installers für das separate Backend (`quixPosServer`)** — jeweils einschließlich der Weboberfläche **QuixPOS Mgmt**.
> **Sprache:** Deutsch · **Struktur:** 3 Ebenen (`Ebene 1: Hauptverzeichnis` → `Ebene 2: Bereichs-Übersicht` → `Ebene 3: Detail-Dokument` + Querverweise).

## Orientierung für die Navigation (3 Ebenen)

1. **Ebene 1 (diese Datei):** Wählen Sie anhand von Titel und Kurzbeschreibung den passenden der **11 Bereiche**.
2. **Ebene 2 (`<bereich>/INDEX.md`):** Lesen Sie dort den kurzen Bereichsüberblick und wählen Sie anhand von Titel und Kurzbeschreibung das exakte Detail-Dokument.
3. **Ebene 3 (`<bereich>/<thema>.md`):** Enthält **Titel**, **Kurzbeschreibung**, die vollständige **Ausführliche Beschreibung** (Menüpfade, Einstellungen, Standardwerte, Regeln, Fehlermeldungen) sowie gezielte **Verwandte Themen** für bereichsübergreifende Zusammenhänge.

### Schnellzuordnung nach Produkt / Frage

- **Einstieg, Betriebsmodus wählen (interner Android-Server vs. Windows-PC), Begriffe:** [01-erste-schritte](/docs/erste-schritte)
- **Tägliches Kassieren auf dem Android-Tablet (Bon, Bar, Wechselgeld, Kunden, Retoure, Kassensturz, Z-Bon):** [02-android-kasse-betrieb](/docs/android-kasse-betrieb)
- **Kassen-Hardware (Bondrucker, Epson BLE, ZPL, Druckerfreigabe, TSE, Barcodescanner, Kundendisplay):** [03-android-hardware-druck-tse](/docs/android-hardware-druck-tse)
- **Kartenzahlung mit SumUp (Solo, Lite/Air, Webhooks, manuelles SumUp):** [04-android-zahlungen-sumup](/docs/android-zahlungen-sumup)
- **Android-App-Einstellungen (Sync, PIN-Kopplung, interner Server, Lesezeichen, Admin-PIN, Themes, E-Mail/S3, QR-Export, DB):** [05-android-einstellungen-sync](/docs/android-einstellungen-sync)
- **Windows-Server-Installer (`quixPosServer-v*-x64.msi`, Tray-App, `dashrust.env`, Ports/Firewall, Passwort-Auth, SQLite/MSSQL, Updates, CLI):** [06-windows-server-installation](/docs/windows-server-installation)
- **QuixPOS Mgmt — Artikel, Varianten, Stücklisten, Kategorien, Preise, Merkmale, Bilder & Etiketten:** [07-verwaltung-artikel-katalog](/docs/verwaltung-artikel-katalog)
- **QuixPOS Mgmt — Lieferanten, Wareneingang/Belegscan, Lager, Inventur, Buchungsjournal & Statistiken:** [08-verwaltung-lager-einkauf](/docs/verwaltung-lager-einkauf)
- **QuixPOS Mgmt — Angebote, Aufträge, Auslieferungen, DHL/Versandarten, Retouren, Zahlungen, Kunden & Nummernkreise:** [09-verwaltung-verkauf-kunden](/docs/verwaltung-verkauf-kunden)
- **QuixPOS Mgmt — alle 14 Einstellungs-Tabs, Mitglieder, POS-Terminals, Drucker-Agent, Backups, KI-Chat, Applets/Skills, Telegram & MCP:** [10-verwaltung-einstellungen-ki](/docs/verwaltung-einstellungen-ki)
- **Konkrete Fehlermeldungen, Sperren (400/409/422) und Störungsbehebung:** [11-fehlerbehebung-faq](/docs/fehlerbehebung-faq)

## Bereiche (Ebene 2)

- **[Erste Schritte & Überblick](/docs/erste-schritte)** *(6 Themen)* — Dieser Bereich bietet den kompletten Einstieg in das QuixPOS-Ökosystem: Was QuixPOS leistet, wie sich der eingebettete Android-Server und der separate Windows-Server (`quixPosServer`) unterscheiden, wie Sie Android-Kasse und Windows-Server erstmals in Betrieb nehmen, wie der Demomodus samt Beispieldaten funktioniert und was alle wichtigen QuixPOS-Begriffe bedeuten.
- **[Android-Kasse: Tagesbetrieb & Verkauf](/docs/android-kasse-betrieb)** *(9 Themen)* — Dieser Bereich erklärt den gesamten täglichen Verkaufsablauf an der QuixPOS Android-Kasse — von der Kassenoberfläche und Katalogsuche über Bonerstellung, Barzahlung, Kundenrabatte, Stornos und Retouren bis hin zu Kassenbewegungen, Auftragssuche und dem Tagesabschluss (Z-Bon). Hier finden Kassiererinnen, Kassierer und Admins präzise Schritt-für-Schritt-Anleitungen mit allen exakten Schaltflächen, Sicherheitsgesten und Buchungsregeln der App.
- **[Android-Kasse: Drucker, TSE, Scanner & Kundendisplay](/docs/android-hardware-druck-tse)** *(8 Themen)* — Dieser Bereich beschreibt die komplette Hardware-Anbindung der QuixPOS Android-App: ESC/POS-Bondrucker (Netzwerk, Epson Bluetooth LE, USB) mit Kassenlade, anpassbare Bon- und Z-Bon-Vorlagen, ZPL-Etikettendrucker samt Hintergrund-Druckerfreigabe für QuixPOS Mgmt, die fiskalische TSE-Einrichtung (Epson-Drucker-TSE und Cloud-TSE) inklusive Finanzamt-Kassenmeldung, USB-/Bluetooth-Barcodescanner mit UI-Steuerbarcodes sowie das passive Kundendisplay mit Kategorie-Matrix und 3D-Showroom.
- **[Android-Kasse: Kartenzahlungen mit SumUp](/docs/android-zahlungen-sumup)** *(5 Themen)* — Dieser Bereich erklärt vollständig, wie Sie Kartenzahlungen mit SumUp in der QuixPOS Android-App einrichten, betreiben und absichern — von der Wahl zwischen **Solo** (Cloud-API + optionale AWS-IoT-MQTT-Webhooks) und **Lite/Air** (Bluetooth über das Android-Merchant-SDK) über die Einrichtung von Zugangsdaten und Lesegeräten bis zum Kassierablauf, 10-Sekunden-Notabbruch und dem manuellen SumUp-Rückfall bei Störungen.
- **[Android-Kasse: Einstellungen, Synchronisation & Backups](/docs/android-einstellungen-sync)** *(9 Themen)* — Dieser Bereich dokumentiert alle zwölf Einstellungsbereiche der QuixPOS Android-App – von Stammdaten, Inline-Speichern, Oberfläche, Themes, Sprache und Admin-PIN bis zur Server-Synchronisation per mDNS und Kopplungscode, dem eingebetteten Android-Server, Website-Lesezeichen mit integriertem QuixPOS Mgmt, E-Mail-/S3-Backups, Einstellungs-QR-Transfer sowie Datenbank-Prüfung, Reset und 3-Kanal-Changelog.
- **[Windows-Server (quixPosServer): Installation & Betrieb](/docs/windows-server-installation)** *(9 Themen)* — Dieser Bereich behandelt die komplette Installation, Konfiguration, Absicherung und Wartung des separaten QuixPOS Windows-Servers (`quixPosServer`) unter Windows 10/11 und Windows Server 2019–2025. Sie erfahren hier, wie Sie das MSI-Paket grafisch oder unbeaufsichtigt per `msiexec` ausrollen, den Windows-Tray-Monitor bedienen, Netzwerk/HTTPS/mDNS/Firewall und Reverse Proxy einrichten, Passwort-Anmeldung und `dashrust.env` verwalten, SQLite oder MSSQL betreiben sowie Updates, Backups, Rollbacks und Diagnosen sauber durchführen.
- **[QuixPOS Mgmt: Artikel, Kategorien & Etiketten](/docs/verwaltung-artikel-katalog)** *(9 Themen)* — Dieser Bereich behandelt die gesamte Sortiments- und Stammdatenpflege in QuixPOS Mgmt: Navigation durch Artikelliste und Tabellenansicht, Anlegen und Löschen von Artikeln, Varianten/Stücklisten/Optionen, Kategoriebaum inkl. POS-Freigabe, Preise und Staffelpreise, Merkmale und Marken, Bilder mit KI-Mosaik-Generierung, Versandklassen sowie ZPL-Etikettenvorlagen.
- **[QuixPOS Mgmt: Einkauf, Wareneingang & Lager](/docs/verwaltung-lager-einkauf)** *(7 Themen)* — Dieser Bereich deckt Einkauf, Lagerhaltung und Controlling in QuixPOS Mgmt ab: Lieferanten und VPE-/EK-Konditionen, Wareneingangserfassung mit PDF-/OCR-Belegscan, Einbuchen von Lieferungen und Lieferantenretouren, Lagerorte und Bestandsverfolgung, Scanner-Inventur, das unveränderliche SHA-512-Buchungsjournal sowie Umsatzstatistiken.
- **[QuixPOS Mgmt: Verkauf, Versand & Kunden](/docs/verwaltung-verkauf-kunden)** *(7 Themen)* — Dieser Bereich deckt den gesamten Verkaufs-, Versand- und Kundenprozess in QuixPOS Mgmt ab: Angebote erstellen und in Aufträge umwandeln, Auslieferungen mit Bestandsbuchung und Storno, Versandarten und DHL-Paket-DE-Anbindung, Kundenretouren, Zahlungsjournal und Konten, Kundenstamm samt Kundengruppen sowie die Konfiguration aller Nummernkreise.
- **[QuixPOS Mgmt: Einstellungen, Druck-Agent & KI-Assistent](/docs/verwaltung-einstellungen-ki)** *(9 Themen)* — Dieser Bereich deckt sämtliche Verwaltungs-, System- und KI-Funktionen in QuixPOS Mgmt ab: alle 14 Tabs des Einstellungen-Dialogs samt Sichtbarkeitsregeln, Unternehmen und Mitglieder, POS-Terminal-Verwaltung, Drucker und Drucker-Agent, Server-Backups und Mandanten-Import/Export, KI-Webchat mit VFS und API-Guthaben, Applets/Skills/Timer, Telegram-Bot sowie Sicherheit, MCP (OAuth) und öffentlicher Katalog.
- **[Fehlerbehebung & Häufige Fragen](/docs/fehlerbehebung-faq)** *(8 Themen)* — Dieser Bereich bündelt konkrete Fehlermeldungen, Symptome, Ursachen und Schritt-für-Schritt-Lösungen für das gesamte QuixPOS-System: Android-Synchronisation und mDNS, Bondrucker/Kassenlade/Druckerfreigabe, TSE und SumUp, Android-Datenbank und interner Server, Windows-Dienst/Firewall/MSSQL, Lösch- und Buchungssperren (400/409), Login und fehlende Einstellungs-Tabs sowie KI-Bildgenerierung (422) und Telegram-Bot.
