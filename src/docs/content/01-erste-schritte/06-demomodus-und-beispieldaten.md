---
id: demomodus-und-beispieldaten
title: Demomodus und Beispieldaten
description: QuixPOS unterscheidet klar zwischen dem automatischen Web-Demo-Modus mit Sandbox-Diensten (Sync, Cloud-TSE und virtuellem SumUp-Kartenleser auf Demo-Domains…
---

# Demomodus und Beispieldaten

[badge:Android-App (QuixPOS):default] [badge:Eingebetteter Android-Server:default] [badge:Windows-Server (quixPosServer):default] [badge:QuixPOS Mgmt:default]

> [!NOTE]
> QuixPOS unterscheidet klar zwischen dem automatischen Web-**Demo-Modus** mit Sandbox-Diensten (Sync, Cloud-TSE und virtuellem SumUp-Kartenleser auf Demo-Domains wie `posdemo.quixpos.com`), dem serverseitigen Beispiel-Sortiment auf Demo-Servern (280 Artikel, 28 Kategorien, 9 Marken, 312 Bilder) und den produktiven Standardinstallationen auf Android und Windows, die stets sauber ohne Demo-Artikel starten. Dieses Dokument erklärt, wo der Demo-Modus verfügbar ist, wie Sie den virtuellen Kartenleser koppeln, wie Sie Demo-Daten zurücksetzen und welche Standard-Vorlagen in jeder Installation enthalten sind.

## Wo Sie den Demo-Modus finden — Unterschied zwischen Web, Android und Windows

Nicht jede QuixPOS-Installation nutzt den Demo-Modus. Der Zugriff auf **Demo-Modus** oder **Über QuixPOS** erfolgt an der Kasse immer durch **Antippen der QuixPOS-Logo-Kachel** oben links im Produktkatalog:

| Umgebung | Demo-Modus aktiv? | Dialog bei Tipp auf Logo-Kachel | Verhalten beim ersten Start |
| --- | --- | --- | --- |
| **Web-Demo (z. B. `posdemo.quixpos.com`)** | **Ja** (automatisch) | **Demo-Modus** | Verbindet sich automatisch mit Demo-Sync, Sandbox-Cloud-TSE und Sandbox-SumUp |
| **Produktiv-Web-App (`pos.quixpos.com`)** | **Nein** | **Über QuixPOS** | Startet sauber ohne Demo-Verbindungen (kein 3D-Showroom) |
| **Native Android-App (`QuixPOS`)** | **Nein** | **Über QuixPOS** | Startet immer sauber für den Echtbetrieb; zeigt Website, Changelog, Kassen-Seriennummer und Build-ID |
| **Windows-Server (`quixPosServer`)** | Standardmäßig **Nein** (`DEMO_MODE=false`) | — *(Verwaltung im Browser)* | Neue Unternehmen starten mit leerem Artikelkatalog sowie Standard-Vorlagen |

![Kassenoberfläche mit der QuixPOS-Logo-Kachel oben links im Produktkatalog zum Öffnen von „Demo-Modus“ bzw. „Über QuixPOS“](/docs/images/kb/android/pos-idle.avif)

## Funktionen im Web-Demo-Modus (Dialog „Demo-Modus“)

Auf einer Demo-Web-Domain richtet QuixPOS beim ersten Laden automatisch drei Sandbox-Verbindungen ein, sodass Sie das gesamte Kassensystem ohne eigene Hardware sofort ausprobieren können:

- **Demo-Sync-Server:** `dashdemo.quixpos.com` (Port `443`) synchronisiert automatisch das Beispiel-Sortiment inklusive Artikelbildern.
- **Sandbox-Cloud-TSE:** `tse.quixpos.com` (Port `20001`, Bind-PIN `12345678`) wird automatisch mit einer erzeugten Demo-Kassen-Seriennummer (max. 30 Zeichen) angebunden, die im Browser gespeichert bleibt.
- **SumUp-Sandbox (`Solo`-Modus):** Vorkonfiguriertes Testkonto für Kartenzahlungen.

![Dialog „Demo-Modus“ mit Hinweis auf Sandbox-Dienste, Link zum virtuellen SumUp-Kartenleser, Changelog, Android-APK sowie Reset-Aktionen](/docs/images/kb/android/dialog-demo-mode.avif)

### Virtuellen Kartenleser im Demo-Modus koppeln

1. Tippen Sie auf die **QuixPOS-Logo-Kachel** im Katalog, um den Dialog **Demo-Modus** zu öffnen.
2. Öffnen Sie den dort angezeigten Link **https://virtual-solo.sumup.com/** in einem zweiten Browser-Tab oder auf einem Smartphone, um einen virtuellen SumUp-Solo-Kartenleser zu starten.
3. Geben Sie den dort angezeigten **9-stelligen Kopplungscode** im Dialog **Demo-Modus** in das Feld **Kopplungscode** ein (das Feld erscheint, solange noch kein Leser gekoppelt ist) und tippen Sie auf **+**.
4. Der virtuelle Leser wird als **QuixPOS Demo** angelegt und steht sofort für Test-Kartenzahlungen bereit.

### Weitere Links und Zurücksetzen im Dialog „Demo-Modus“

- **Bug-Reports:** Direktlink zu `https://quixpos.com/bugs`.
- **Changelog & Android-APK:** Link zum Änderungsprotokoll sowie Download-Link zur aktuellen Android-APK.
- **Datenbank zurücksetzen:** Löscht nach einer Bestätigung die lokale Kassen-Datenbank (Belege, Cache, lokale Einstellungen) und startet sauber neu. Die gespeicherte Demo-Kassen-Seriennummer bleibt im Browser erhalten.
- **POS-Seriennr. zurücksetzen:** Erzeugt nach einer Bestätigung eine neue Demo-Kassen-Seriennummer, bindet die Cloud-TSE neu an und startet TSE- und SumUp-Dienst neu. **Achtung:** Virtuelle SumUp-Leser, die auf die alte Seriennummer gekoppelt waren, passen danach nicht mehr und müssen neu gekoppelt werden.

## Serverseitiges Beispiel-Sortiment und Standard-Vorlagen

Auf Demo-Server-Instanzen mit aktiviertem Demo-Modus (`DEMO_MODE=true`, z. B. auf der öffentlichen Demo-Instanz `dashdemo.quixpos.com`) wird beim Anlegen eines neuen Unternehmens automatisch im Hintergrund ein vollständiges **Beispiel-Sortiment** eingespielt und per Live-Aktualisierung schrittweise sichtbar:

- **28 Kategorien** in 9 Hauptkategorien (*Molkerei & Eier*, *Obst & Gemüse*, *Bäckerei*, *Trockenwaren*, *Getränke*, *Optionen & Zubehör*, *Haushalt & Küche*, *Bekleidung*, *Haushalt & Geschirr*)
- **280 Beispielartikel** (z. B. *Bio-Banane*, *Elstar-Äpfel 1 kg*, *Tomaten 500 g*, *Vollmilch 3,5 % 1 L*) inklusive Preisen, Steuersätzen und EAN-Barcodes
- **9 Marken** (*Adidas*, *Aquafina*, *Bäckerei Stark*, *BioVista*, *Kontinent*, *Milchhof Sonnental*, *New Yorker*, *Nike*, *Puma*)
- **312 eindeutige Bilder** für Artikel, Kategorien und Marken
- **1 Lagerort** (*Hauptlager*), **4 Einheiten** (*Liter*, *Stück*, *Kilogramm*, *Piece*), **1 Attribut** (*Farbe* mit 4 Werten) sowie vorkonfigurierter Artikelnummernkreis (`A` mit 6 Stellen, nächste Nummer `408`)

### Was in jeder eigenen Installation (Android-Server & Windows-Server) standardmäßig enthalten ist

In der regulären Windows-Server-Installation (`quixPosServer` mit `DEMO_MODE=false`) und im eingebetteten Android-Server startet jedes neu angelegte Unternehmen bewusst **ohne** Demo-Artikel, damit keine Testprodukte versehentlich in Ihren produktiven Bestand geraten. Folgende Standard-Elemente werden jedoch automatisch für jedes neue Unternehmen eingerichtet:

- Die Standard-Kundengruppe **POS** und die Wurzelkategorie des Sortimentsbaums.
- Ihre gewählten **Nummernkreise** (über eine der vier Vorlagen oder individuell).
- Zwei vorgefertigte **Standard-ZPL-Etikettenvorlagen** (`FD057X032Z1` und `E025X013Z1`).
- Der **Datei-Arbeitsbereich (VFS)** inklusive der systemweiten **Standard-Skills** (`skills/*/SKILL.md`) und **Beispiel-Applets** (`applets/*.applet.js`) für den KI-Assistenten und die Oberfläche.

> [!TIP]
> **Tipp — Standard-Vorlagen wiederherstellen:** Falls Sie Skills oder Beispiel-Applets verändert oder versehentlich gelöscht haben, können Administratoren diese jederzeit in **QuixPOS Mgmt → Einstellungen → Einstellungen** im Bereich **System-Standarddateien wiederherstellen (VFS)** über **Skills wiederherstellen** bzw. **Applets wiederherstellen** auf den Auslieferungszustand zurücksetzen (gleichnamige Dateien werden dabei überschrieben).

> [!TIP]
> **Tipp — Eigene Testumgebung auf Android oder Windows:** Möchten Sie Abläufe auf Ihrer eigenen Installation risikofrei ausprobieren, legen Sie in QuixPOS Mgmt einfach ein separates Test-Unternehmen an (Mandanten lassen sich sauber getrennt betreiben und später löschen) oder importieren Sie ein vorhandenes Export-Archiv (ZIP) unter **Einstellungen → Import/Export**.

## Wichtige Regeln und typische Fehler

- **Keine produktiven Umsätze im Web-Demo-Modus:** Sandbox-TSE, Sandbox-SumUp und `dashdemo.quixpos.com` sind ausschließlich für Tests bestimmt und erzeugen keine finanzamtskonformen Produktivbelege.
- **Android-App zeigt „Über QuixPOS“ statt „Demo-Modus“:** Das ist kein Fehler. Die native Android-App schaltet den Web-Demo-Modus bewusst ab; nutzen Sie zum Testen auf dem Tablet entweder den [eingebetteten Android-Server](/docs/eingebetteter-android-server) oder ein eigenes Test-Unternehmen auf Ihrem Server.
- **Nach „POS-Seriennr. zurücksetzen“ reagiert der virtuelle SumUp-Leser nicht mehr:** Koppeln Sie den virtuellen Leser über `https://virtual-solo.sumup.com/` mit einem frischen 9-stelligen Code erneut im Dialog **Demo-Modus**.

## Verwandte Themen

- [Überblick: Was ist QuixPOS?](/docs/uebersicht-quixpos) — Gesamtbild aller QuixPOS-Komponenten und Einsatzmöglichkeiten
- [Erstinbetriebnahme der QuixPOS Android-App](/docs/erstinbetriebnahme-android) — saubere Einrichtung der produktiven Android-Kasse
- [Erstinbetriebnahme nach der Windows-Server-Installation](/docs/erstinbetriebnahme-windows) — erstes Unternehmen und POS-Terminal auf dem eigenen Windows-Server anlegen
- [Datenbank-Prüfung, lokales Backup, Zurücksetzen und Änderungsprotokoll](/docs/datenbank-pruefung-backup-und-reset) — lokale Kassen-Datenbank auf Android sichern oder zurücksetzen
- [Applets, Skills und geplante Assistenten-Timer](/docs/applets-skills-und-timer) — Umgang mit den mitgelieferten Standard-Skills und Beispiel-Applets
- [Server-Backups, VFS-Wiederherstellung, Import/Export und Systemgesundheit](/docs/backups-import-export-und-vfs) — Katalog- und Unternehmensdaten per ZIP exportieren und importieren
