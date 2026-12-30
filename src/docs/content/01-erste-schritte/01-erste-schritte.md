---
id: erste-schritte
title: Erste Schritte & Überblick
description: Dieser Bereich bietet den kompletten Einstieg in das QuixPOS-Ökosystem: Was QuixPOS leistet, wie sich der eingebettete Android-Server und der separate…
badge: Übersicht
---

# Erste Schritte & Überblick

> [!NOTE]
> Dieser Bereich bietet den kompletten Einstieg in das QuixPOS-Ökosystem: Was QuixPOS leistet, wie sich der eingebettete Android-Server und der separate Windows-Server (`quixPosServer`) unterscheiden, wie Sie Android-Kasse und Windows-Server erstmals in Betrieb nehmen, wie der Demomodus samt Beispieldaten funktioniert und was alle wichtigen QuixPOS-Begriffe bedeuten.

Wenn Sie QuixPOS neu einführen oder eine weitere Filiale aufbauen, gehen Sie am besten in dieser Reihenfolge vor: Verschaffen Sie sich zunächst im **Überblick** Klarheit über das Zusammenspiel aus Android-Kasse, Backend-Server und QuixPOS Mgmt und entscheiden Sie sich dann anhand des **Betriebsmodi-Vergleichs**, ob Sie direkt auf dem Tablet mit dem eingebetteten Android-Server starten oder einen eigenen Windows-Server betreiben.

Richten Sie anschließend — je nach gewählter Architektur — den Windows-Server (Admin-Konto, Unternehmen, POS-Terminal) und die QuixPOS Android-App (Basisdaten, Server-Anbindung, Admin-PIN, Hardware) ein. Für unverbindliche Tests stehen Ihnen der Web-Demomodus sowie das Glossar als Nachschlagewerk für alle Fachbegriffe und Abkürzungen zur Seite.

## Themen in diesem Bereich

- **[Überblick: Was ist QuixPOS?](/docs/uebersicht-quixpos)** — QuixPOS ist ein modulares Kassen- und Warenwirtschaftssystem, bestehend aus der offlinefähigen Android-Kassen-App (QuixPOS), dem Backend-Server `quixPosServer` (entweder direkt in der Android-App eingebettet oder als eigener Windows-Dienst) und der Weboberfläche QuixPOS Mgmt. Dieses Dokument erklärt das Zusammenspiel aller Komponenten, die wichtigsten Funktionsbereiche vom Kassiervorgang bis zu Lager und KI-Assistent sowie die grundlegende Daten- und Offline-Architektur für den Einstieg.
- **[Betriebsmodi: Eingebetteter Android-Server vs. separater Windows-Server](/docs/betriebsmodi-lokal-vs-windows)** — QuixPOS lässt sich in zwei Haupt-Betriebsmodi betreiben: entweder mit dem direkt in der Android-App eingebetteten `quixPosServer` (lokal auf einem Tablet oder im **Vollen Netzwerk-Modus** für weitere Geräte im WLAN) oder mit einem separaten Windows-Server (`quixPosServer`-Dienst per MSI-Installer). Dieser Leitfaden vergleicht Hardwarebedarf, Mehrkassenbetrieb, Ports (`4208`/`8443`), mDNS, Anmeldung, Datenbank (SQLite vs. MSSQL), Backups und gibt klare Empfehlungen für den Wechsel zwischen den Modi.
- **[Erstinbetriebnahme der QuixPOS Android-App](/docs/erstinbetriebnahme-android)** — Diese Schritt-für-Schritt-Anleitung führt Sie durch die komplette Erstinbetriebnahme der QuixPOS Android-App auf Ihrem Tablet: vom automatischen Einrichtungsdialog beim Erststart (**Willkommen bei QuixPOS** inkl. internem Server, **Admin-Einladungs-PIN** und optionaler **Demo-TSE**) über Basisdaten und Belegnummern, den eingebetteten Android-Server (**Internen Server verwenden**) oder die Kopplung mit einem separaten Windows-Server per mDNS und 6-stelligem Kopplungscode bis hin zu Admin-PIN, Bondrucker, TSE, SumUp und dem ersten Testverkauf.
- **[Erstinbetriebnahme nach der Windows-Server-Installation](/docs/erstinbetriebnahme-windows)** — Nach der Installation des Windows-MSI-Pakets (`quixPosServer-v0.1.0-x64.msi`) richten Sie in wenigen Schritten den produktiven Serverbetrieb ein: Dienststatus im Windows-Tray-Monitor prüfen, initiales Admin-Konto für die Passwort-Anmeldung verifizieren oder nachpflegen, QuixPOS Mgmt im Browser öffnen (`http://127.0.0.1:4208/` oder `https://<Server-IP>:8443/`), das erste Unternehmen mit Steuersätzen und Nummernkreisen anlegen, ein POS-Terminal mit 6-stelliger Kopplungs-PIN erstellen und Windows-Defender-Ausnahmen setzen.
- **[Demomodus und Beispieldaten](/docs/demomodus-und-beispieldaten)** — QuixPOS unterscheidet klar zwischen dem automatischen Web-**Demo-Modus** mit Sandbox-Diensten (Sync, Cloud-TSE und virtuellem SumUp-Kartenleser auf Demo-Domains wie `posdemo.quixpos.com`), dem serverseitigen Beispiel-Sortiment auf Demo-Servern (280 Artikel, 28 Kategorien, 9 Marken, 312 Bilder) und den produktiven Standardinstallationen auf Android und Windows, die stets sauber ohne Demo-Artikel starten. Dieses Dokument erklärt, wo der Demo-Modus verfügbar ist, wie Sie den virtuellen Kartenleser koppeln, wie Sie Demo-Daten zurücksetzen und welche Standard-Vorlagen in jeder Installation enthalten sind.
- **[Glossar: Wichtige QuixPOS-Begriffe und Abkürzungen](/docs/glossar-begriffe)** — Dieses Glossar erklärt alle wichtigen Fachbegriffe, Menübezeichnungen und Abkürzungen rund um QuixPOS — von Kassenbegriffen wie Bon, Kassensturz, Z-Bon, TSE und SumUp über Artikeltypen (Vater-/Kind-Variante, Stückliste, Optionsliste) und Warenwirtschaft (Wareneingang, Ledger, Mandant) bis zu Server- und KI-Begriffen wie `quixPosServer`, mDNS, Kopplungscode, VFS, Applet und Skill.

## Verwandte Bereiche

- [Android-Kasse: Tagesbetrieb & Verkauf](/docs/android-kasse-betrieb) — sobald Ihre Kasse eingerichtet ist, lernen Sie hier Verkauf, Zahlung, Retouren und Tagesabschluss im Alltag kennen
- [Android-Kasse: Drucker, TSE, Scanner & Kundendisplay](/docs/android-hardware-druck-tse) — vertiefende Einrichtung von Bondruckern, ZPL-Etikettendruckern, Epson-/Cloud-TSE, Barcodescannern und Kundendisplay
- [Android-Kasse: Einstellungen, Synchronisation & Backups](/docs/android-einstellungen-sync) — alle Einstellungen der Android-App inklusive Detaildokumentation zum eingebetteten Server, Sync und Website-Lesezeichen
- [Windows-Server (quixPosServer): Installation & Betrieb](/docs/windows-server-installation) — vollständiges Handbuch für MSI-Installation, Tray-Monitor, `dashrust.env`, Netzwerk, MSSQL und Updates unter Windows
- [QuixPOS Mgmt: Artikel, Kategorien & Etiketten](/docs/verwaltung-artikel-katalog) — Sortimentspflege nach der Erstinbetriebnahme (Artikel, Varianten, Stücklisten, Preise und Etiketten)
- [QuixPOS Mgmt: Einstellungen, Druck-Agent & KI-Assistent](/docs/verwaltung-einstellungen-ki) — POS-Terminals, Benutzerverwaltung, Backups, VFS, Skills, Applets und KI-Assistent
- [Fehlerbehebung & Häufige Fragen](/docs/fehlerbehebung-faq) — schnelle Hilfe, falls bei Start, Kopplung, Netzwerk, Druck oder Anmeldung Probleme auftreten
