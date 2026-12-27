---
id: uebersicht-quixpos
title: Überblick: Was ist QuixPOS?
description: QuixPOS ist ein modulares Kassen- und Warenwirtschaftssystem, bestehend aus der offlinefähigen Android-Kassen-App (QuixPOS), dem Backend-Server…
---

# Überblick: Was ist QuixPOS?

[badge:Android-App (QuixPOS):default] [badge:Eingebetteter Android-Server:default] [badge:Windows-Server (quixPosServer):default] [badge:QuixPOS Mgmt:default]

> [!NOTE]
> QuixPOS ist ein modulares Kassen- und Warenwirtschaftssystem, bestehend aus der offlinefähigen Android-Kassen-App (QuixPOS), dem Backend-Server `quixPosServer` (entweder direkt in der Android-App eingebettet oder als eigener Windows-Dienst) und der Weboberfläche QuixPOS Mgmt. Dieses Dokument erklärt das Zusammenspiel aller Komponenten, die wichtigsten Funktionsbereiche vom Kassiervorgang bis zu Lager und KI-Assistent sowie die grundlegende Daten- und Offline-Architektur für den Einstieg.

## Die vier Bausteine des QuixPOS-Systems

QuixPOS trennt den schnellen Verkauf an der Kasse sauber von der Sortiments-, Lager- und Unternehmensverwaltung. Je nach Betriebsgröße kombinieren Sie dazu bis zu vier Bausteine:

| Baustein | Aufgabe im Alltag | Typischer Einsatzort |
| --- | --- | --- |
| **Android-App (QuixPOS)** | Touch-optimierte Kassenoberfläche für Verkauf, Bar- und Kartenzahlung, TSE-Signatur, Bondruck, Etikettendruck, Barcodescan, Kassensturz, Tagesabschluss und Kundendisplay. | Android-Tablet im Querformat an der Ladentheke |
| **Eingebetteter Android-Server** | Optionales, vollständig integriertes `quixPosServer`-Backend direkt auf dem Kassen-Tablet — ohne zusätzlichen PC, wahlweise lokal oder für weitere Geräte im WLAN. | Einzelplatz-Kasse oder kleiner Betrieb ohne eigenen Server |
| **Windows-Server (`quixPosServer`)** | Zentraler nativer Windows-Systemdienst (MSI-Installation ohne Docker, WSL2 oder Node.js) für Datenbank, Synchronisation, Backups und Bereitstellung von QuixPOS Mgmt im lokalen Netzwerk. | Windows-10/11-PC oder Windows Server 2019–2025 |
| **QuixPOS Mgmt** | Browserbasierte Verwaltungs- und Warenwirtschaftsoberfläche für Artikel, Kategorien, Wareneingang, Lager, Inventur, Angebote/Aufträge, Kunden, POS-Terminals, Drucker und KI-Assistent. | Direkt als Tab in der Android-App oder im Webbrowser auf PC/Tablet |

> [!NOTE]
> **Hinweis zu Web-App und Plattformen:** Neben der nativen Android-App steht die Kassenoberfläche auch als Web-App im Browser zur Verfügung (z. B. unter `https://pos.quixpos.com/` oder auf einem eigenen `quixPosServer` unter `/POS/`). Für den produktiven Kassenbetrieb mit lokaler Hardware (Bluetooth-/USB-Drucker, SumUp Lite/Air, Hintergrund-Druckerfreigabe, eingebetteter Server) ist die **Android-App** das primäre Zielsystem; iOS wird nicht produktiv unterstützt.

![Android-Kassenoberfläche (QuixPOS) mit Belegbereich links und Produktkatalog rechts](/docs/images/kb/android/pos-idle.avif)

![Weboberfläche QuixPOS Mgmt mit Hauptnavigation für Artikel, Lieferung, Auftrag, Kunde und Infos](/docs/images/kb/mgmt/05-articles-list-table/articles-list.avif)

## Funktionsbereiche im Überblick

### Verkauf, Hardware & Zahlungen an der Kasse

- **Tagesbetrieb & Verkauf an der Kasse:** Hierarchischer Produktkatalog mit Bildern und Mehrfachkategorien, schnelle Artikelsuche per Tastatur oder Hardware-Barcodescanner, Variantenauswahl, freie Positionen (**+ Position**), Parken und Zurückholen von Belegen, Storno und Retouren, Bareinlagen und Barentnahmen, Kunden- und Kundengruppen-Zuordnung, Zählprotokoll (**Kassenbestand bestätigen**) und **Tagesabschluss** (Z-Bon). Details finden Sie in [Kassenoberfläche, App-Leiste und Navigation](/docs/kassenoberflaeche-und-navigation).
- **Hardware, Druck & Fiskalisierung (TSE):** Anbindung von ESC/POS-Netzwerkdruckern sowie Epson-Bluetooth-/BLE- und USB-Bondruckern inkl. Kassenladen-Ansteuerung, individuelle Bon-, Retouren- und Z-Bon-Vorlagen, ZPL-Etikettendruck, **Hintergrund-Druckerfreigabe** für QuixPOS Mgmt, rechtskonforme Fiskalisierung per **Epson-Drucker-TSE** oder **Cloud-TSE** sowie ein dedizierter **Kundendisplay**-Modus (inkl. Preistafel als **Kategorie-Matrix**).
- **Kartenzahlungen mit SumUp:** Direkte Integration für **SumUp Solo** (Cloud-API) sowie **SumUp Lite/Air** (Bluetooth über das Android-SDK) einschließlich Statusprüfung, Abbruch und manuellem Rückfall bei Verbindungsstörungen. Siehe [SumUp-Überblick](/docs/sumup-ueberblick-und-modi).
- **Integrierte Website-Lesezeichen in der Kasse:** In der oberen App-Leiste der Android-Kasse lassen sich dauerhafte Web-Tabs (z. B. **QuixPOS Mgmt** oder interne Werkzeuge) öffnen, ohne die Kassenoberfläche zu verlassen oder offene Web-Tabs beim Zurückwechseln neu zu laden.

### Warenwirtschaft, KI-Assistent & Verwaltung in QuixPOS Mgmt

- **Warenwirtschaft & Verwaltung in QuixPOS Mgmt:** Zentrale Pflege von Einzelartikeln, mehrstufigen Varianten (Vater/Kind), Stücklisten (Sets/Bundles) und Optionslisten, Lieferanten und Wareneingängen (inkl. PDF-/Rechnungs-Belegscan mit OCR), Lagerorten, Inventur, Buchungsjournal, Angeboten, Aufträgen, Auslieferungen (inkl. DHL), Kundenretouren, Zahlungen, Statistiken und Mandantenverwaltung.
- **KI-Assistent, Applets & Automatisierung:** Integrierter Webchat-Assistent mit eigenem Datei-Arbeitsbereich (VFS), anpassbaren **Skills**, interaktiven **Applets**, zeitgesteuerten **Assistenten-Timern**, optionaler **Telegram-Bot**-Anbindung und KI-gestützter Artikelbild-Bearbeitung.

![Artikel-Detailansicht in QuixPOS Mgmt mit Bestand, EAN, Preis, Tabs und Artikeltypen](/docs/images/kb/mgmt/06-article-detail/article-detail-populated.avif)

## Offline-Fähigkeit und Datentrennung

QuixPOS arbeitet nach dem Prinzip **Offline-first**:

1. Die Android-Kasse synchronisiert Kategorien, Artikel, Bilder, Kunden und Kundengruppen inkrementell in ihre eigene lokale Datenbank auf dem Tablet.
2. Fällt das WLAN oder der Server vorübergehend aus, können Sie an der Kasse uneingeschränkt weiterverkaufen, Barzahlungen abschließen, Belege über eine lokale Drucker-TSE signieren und Bons drucken.
3. Abgeschlossene Belege und Retouren werden lokal zwischengespeichert und automatisch an den Server übertragen, sobald die Verbindung wieder steht.
4. Wenn Sie den **eingebetteten Android-Server** nutzen, bleiben dessen Backend-Datenbank (`dash.db`), Medienspeicher und VFS-Dateien vollständig von der lokalen Kassen-Datenbank isoliert.

## Wichtige Regeln und typische Fehler

- **Katalog ist nach dem Start leer:** Ohne aktivierten internen Server oder gekoppelten externen Server enthält die Android-App noch keine Artikel. Entweder aktivieren Sie den internen Server oder koppeln die Kasse mit Ihrem Server und prüfen in QuixPOS Mgmt unter **Einstellungen → POS Terminal**, ob Kategorien für das Terminal freigegeben sind.
- **Meldung „Bereits in einem anderen Tab geöffnet“ (nur Web-App):** Im Browser greift QuixPOS exklusiv auf den lokalen Webspeicher zu. Öffnen Sie die Web-Kasse daher immer nur in genau einem Browser-Tab gleichzeitig.
- **Fiskalisierungspflicht beachten:** Für den produktiven Einsatz in Deutschland richten Sie vor dem ersten echten Verkauf eine zertifizierte TSE (Epson-Drucker-TSE oder Cloud-TSE) unter **Einstellungen → TSE** ein.
- **Kompatibilität mit JTL-POS-Sync-Protokoll:** Neben `quixPosServer` spricht die QuixPOS Android-App das HTTPS-Sync-Protokoll im JTL-POS-Format, sodass auch bestehende kompatible Sync-Server angebunden werden können.

## Verwandte Themen

- [Betriebsmodi: Eingebetteter Android-Server vs. separater Windows-Server](/docs/betriebsmodi-lokal-vs-windows) — Entscheidungshilfe, ob der interne Android-Server oder ein eigener Windows-Server zu Ihrem Betrieb passt
- [Erstinbetriebnahme der QuixPOS Android-App](/docs/erstinbetriebnahme-android) — Schritt-für-Schritt-Einrichtung der Kassen-App auf dem Tablet
- [Erstinbetriebnahme nach der Windows-Server-Installation](/docs/erstinbetriebnahme-windows) — erste Schritte direkt nach der Windows-MSI-Installation
- [Glossar: Wichtige QuixPOS-Begriffe und Abkürzungen](/docs/glossar-begriffe) — verständliche Erklärung aller Fachbegriffe und Abkürzungen
- [Kassenoberfläche, App-Leiste und Navigation](/docs/kassenoberflaeche-und-navigation) — Aufbau der Kassenansicht und aller Statussymbole in der App-Leiste
- [Navigation in QuixPOS Mgmt, Artikelliste und Tabellenansicht](/docs/navigation-und-artikeluebersicht) — Einstieg in die Weboberfläche zur Sortiments- und Lagerverwaltung
