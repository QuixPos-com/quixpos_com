---
id: glossar-begriffe
title: Glossar: Wichtige QuixPOS-Begriffe und Abkürzungen
description: Dieses Glossar erklärt alle wichtigen Fachbegriffe, Menübezeichnungen und Abkürzungen rund um QuixPOS — von Kassenbegriffen wie Bon, Kassensturz, Z-Bon, TSE…
---

# Glossar: Wichtige QuixPOS-Begriffe und Abkürzungen

[badge:Android-App (QuixPOS):default] [badge:Eingebetteter Android-Server:default] [badge:Windows-Server (quixPosServer):default] [badge:QuixPOS Mgmt:default]

> [!NOTE]
> Dieses Glossar erklärt alle wichtigen Fachbegriffe, Menübezeichnungen und Abkürzungen rund um QuixPOS — von Kassenbegriffen wie Bon, Kassensturz, Z-Bon, TSE und SumUp über Artikeltypen (Vater-/Kind-Variante, Stückliste, Optionsliste) und Warenwirtschaft (Wareneingang, Ledger, Mandant) bis zu Server- und KI-Begriffen wie `quixPosServer`, mDNS, Kopplungscode, VFS, Applet und Skill.

## Kasse, Beleg & Tagesbetrieb

| Begriff | Bedeutung in QuixPOS |
| --- | --- |
| **POS** | *Point of Sale* — die Kassenoberfläche der QuixPOS-App, auf der Verkäufe, Zahlungen, Retouren und Tagesabschlüsse abgewickelt werden. |
| **Bon / Beleg** | Ein einzelner Verkaufs- oder Retourenvorgang an der Kasse. Ein Beleg durchläuft Zustände wie offen, geparkt, bezahlt oder abgebrochen/storniert und erhält beim Öffnen eine fortlaufende Belegnummer (Standard z. B. `R-00001`). |
| **Position / Freie Position (`+ Position`)** | Eine einzelne Zeile auf einem Bon mit Menge, Einzelpreis, Steuersatz und optionalem Rabatt. Über **+ Position** lassen sich freie Artikel ohne Katalogeintrag direkt erfassen. |
| **Parken & Zurückholen** | Stellt einen noch offenen Bon vorübergehend zurück, damit dazwischen ein anderer Kunde kassiert werden kann, und holt den geparkten Bon später wieder hervor. |
| **Storno / Retoure** | Eine Rückbuchung oder negative Verkaufsbuchung zu einem bereits abgeschlossenen Beleg, die den erstatteten Betrag und ggf. den Warenrückfluss sauber dokumentiert. |
| **Kassenbewegung (Bareinlage / Barentnahme)** | Eine Einzahlung (z. B. Wechselgeld einlegen) oder Entnahme (z. B. Abschöpfung zur Bank) aus der Kassenschublade ohne Warenverkauf, die im Kassenbestand und im Tagesabschluss berücksichtigt wird. |
| **Kassensturz (Zählprotokoll)** | Nachzählen des tatsächlichen Bargeldbestands nach Euro-Scheinen und -Münzen im Dialog **Kassenbestand bestätigen** zum Abgleich von Soll- und Ist-Bestand vor dem Tagesabschluss. |
| **Tagesabschluss (Z-Bon)** | Abschließen einer Kassenperiode mit Summierung aller Bar- und Karteneinnahmen, Steueranteile und Kassenbewegungen. Erzeugt einen fortlaufend nummerierten Bericht (mit Druck- und optionalem E-Mail-Versand als PNG, CSV und TXT). |
| **Laufkunde** | Anonymer Kassenkunde ohne eigenen Kundenstamm-Eintrag (Standard im Schnellverkauf). |
| **Kundengruppe & Kundennummern-Regeln** | Preis- und Rabattgruppe aus QuixPOS Mgmt (Standard für die Kasse: **POS**). Über **Kundennummern-Regeln** in der Android-App ordnen gescannte Kundenkarten-Muster (z. B. `K1nnn`) einem Bon automatisch die passende Kundengruppe zu. |
| **Kundendisplay & Kategorie-Matrix** | Passiver Vollbild-Modus eines zweiten Tablets für Kunden: Zeigt entweder den laufenden Beleg samt Uhrzeit und Produktlaufband (**Uhr & Produktlaufband**) oder eine Preistafel nach Kategorien und Varianten (**Kategorie-Matrix**). |
| **Steuerbarcodes** | Spezielle Code-128-Barcodes (Standard `X8844` Barzahlung, `X8845` Kartenzahlung, `X8846` Beleg parken), mit denen ein Hardware-Barcodescanner Kassenaktionen direkt auslöst. |

## Artikel, Sortiment & Lager (QuixPOS Mgmt)

| Begriff | Bedeutung in QuixPOS |
| --- | --- |
| **SKU / Artikelnummer** | Eindeutige interne Artikelnummer (*Stock Keeping Unit*), die automatisch über den Nummernkreis (Standard z. B. `A000001`) vergeben oder manuell eingetragen wird. |
| **EAN / GTIN** | Maschinenlesbare Handels-Barcodenummer (z. B. EAN-13), die an der Kasse oder im Wareneingang gescannt wird. Über den Nummernkreis **Eigene EAN** (`200…`) lassen sich eigene interne Barcodes erzeugen. |
| **Standard-Artikel** | Eigenständiger Verkaufsartikel mit eigenem Preis, eigenem Lagerbestand, optionalen Barcodes und Lieferanten. |
| **Variations-Vater & Variations-Kind** | Hierarchisches Variantenmodell (z. B. T-Shirt → Farbe → Größe). Ein **Variations-Vater** (und ggf. Zwischenknoten) gruppiert Ausprägungen und vererbt Basiseigenschaften/Fotos, hat aber selbst keinen Bestand und keinen Preis. Nur vollständig spezifizierte **Blattknoten** (reine Kinder) sind buch- und verkaufbar. |
| **Stückliste (BOM / Bundle / Set)** | Artikel, der aus mehreren einzelnen Komponentenartikeln besteht. Sein verfügbarer Bestand berechnet sich virtuell aus den vorhandenen Komponenten; beim Verkauf werden die Komponenten automatisch abgebucht. |
| **Optionsliste** | Wählbare Zusatzoptionen an einem verkaufbaren Artikel (auch kombinierbar mit Stücklisten oder Varianten-Blattknoten). |
| **Merkmale & Attribute** | Strukturierte Produkteigenschaften (z. B. Farbe, Größe, Material), die zur Filterung, Variantenbildung und Beschreibung dienen. |
| **Wareneingang (Lieferung)** | Erfassung gelieferter Waren von Lieferanten in QuixPOS Mgmt (optional per PDF-/Rechnungs-Belegscan mit Texterkennung/OCR) zur Zubuchung ins Lager. |
| **Buchungsjournal (Ledger)** | Unveränderliches Prüf- und Bestandsprotokoll (**Infos → Journal**), das jede Bestandsbewegung nachvollziehbar dokumentiert. |
| **Mandant / Unternehmen** | Eigenständiger Firmenbereich innerhalb eines Servers mit eigenem Sortiment, eigenen Nummernkreisen, eigenem VFS, eigenen POS-Terminals und eigenen Benutzern. |

## Fiskalisierung, Zahlungen & Druck

| Begriff | Bedeutung in QuixPOS |
| --- | --- |
| **TSE** | *Technische Sicherheitseinrichtung* — gesetzlich vorgeschriebenes zertifiziertes Sicherheitsmodul in Deutschland zur fälschungssicheren Signatur jedes Kassenvorgangs und zum Druck des TSE-QR-Codes auf dem Bon. |
| **Epson-Drucker-TSE vs. Cloud-TSE** | QuixPOS unterstützt sowohl physische **Epson-TSE-Module**, die direkt in einem kompatiblen Epson-Netzwerkdrucker stecken, als auch angebundene **Cloud-TSE**-Server. |
| **Kassen-Seriennummer (Kassen-ID)** | Eindeutige Kennung Ihrer Kasse für TSE-Signierung und Finanzamtsmeldung (einsehbar unter **Über QuixPOS** bzw. **Einstellungen → TSE**). |
| **SumUp Solo vs. SumUp Lite/Air** | Zwei unterstützte Kartenzahlungsarten: **SumUp Solo** arbeitet über die Cloud-API per WLAN/Mobilfunk; **SumUp Lite/Air** verbindet sich per Bluetooth über das native Android-SumUp-SDK direkt mit dem Tablet. |
| **FinTS 3.0 (Banking)** | Deutscher Online-Banking-Standard (*Financial Transaction Services*, PIN/TAN), über den Administratoren unter **QuixPOS Mgmt → Einstellungen → Banking** Sparkassen- und Bankzugänge samt AES-256-GCM verschlüsselter PIN einrichten, Bankkonten per PSD2-TAN-Freigabe (`pushTAN 2.0`, `chipTAN`, `smsTAN`) abrufen, Salden und CAMT.052-/MT940-Umsätze synchronisieren und direkt mit QuixPOS-Zahlungen abgleichen. |
| **ESC/POS & ePOS** | Standard-Befehlssatz (`ESC/POS`) bzw. Epson-Netzwerkprotokoll (`ePOS`) für Thermobondrucker und angeschlossene Kassenschubladen. |
| **ZPL** | *Zebra Programming Language* — Drucksprache für Etikettendrucker zur Ausgabe von Preis- und Barcode-Etiketten. |
| **Hintergrund-Druckerfreigabe & Drucker-Agent** | Funktion, mit der an die Android-Kasse (oder einen PC) angeschlossene Bondrucker und ZPL-Etikettendrucker für **QuixPOS Mgmt** freigegeben werden, sodass Etiketten und Belege zentral aus dem Browser gedruckt werden können. |

## Server, Synchronisation & Netzwerk

| Begriff | Bedeutung in QuixPOS |
| --- | --- |
| **`quixPosServer`** | Der zentrale Backend-Server von QuixPOS. Läuft entweder eingebettet in der Android-App oder als nativer Windows-Dienst (`quixPosServer.exe`). |
| **Eingebetteter Android-Server** | Optionales internes Backend direkt auf dem Android-Kassen-Tablet, betrieben als hochpriorisierter Vordergrunddienst ohne zusätzliche Server-Hardware. |
| **Voller Netzwerk-Modus** | Option des eingebetteten Android-Servers, mit der das Kassen-Tablet auf `0.0.0.0` (Standard HTTP `4208`, HTTPS `8443`) und per mDNS erreichbar wird, sodass weitere Geräte im WLAN darauf zugreifen können. |
| **Loopback (`127.0.0.1`)** | Rein geräteinterne Netzwerkadresse, die nur vom Gerät selbst erreichbar ist (Standardmodus des eingebetteten Servers bei deaktiviertem Vollen Netzwerk-Modus). |
| **QuixPOS Mgmt** | Die Weboberfläche zur Verwaltung von Artikeln, Einkauf, Lager, Verkauf, Kunden, Terminals und Einstellungen — erreichbar im Browser oder als eingebetteter Tab in der Android-Kasse. |
| **Website-Lesezeichen** | Dauerhafte Web-Tabs in der oberen App-Leiste der Android-App (z. B. für QuixPOS Mgmt), die beim Zurückwechseln zur Kasse geladen bleiben. |
| **Kopplung & 6-stelliger Kopplungscode** | Einmalige Verknüpfung einer Android-Kasse mit einem POS-Terminal auf dem Server über eine 6-stellige PIN aus **QuixPOS Mgmt → Einstellungen → POS Terminal**, wodurch die Kasse ihr dauerhaftes Zugangs-Token erhält. |
| **mDNS / Bonjour (`.local`)** | Automatische Diensterkennung im lokalen WLAN/LAN (UDP Port `5353`), über die Android-Kassen lokale HTTPS-Server (z. B. `quixposserver.local:8443`) ohne manuelle IP-Eingabe finden. |
| **Inkrementelle Synchronisation & Live-Stream (SSE)** | Effizienter Datenabgleich, bei dem nur Änderungen seit dem letzten Stand übertragen werden; über den dauerhaften Ereigniskanal (**Server-Sent Events**) erscheinen Preis- und Artikeländerungen nahezu sofort an der Kasse. |
| **Datenbank-UUID** | Eindeutige Kennung einer Unternehmens-Datenbank, die verhindert, dass eine Kasse versehentlich Bestände oder Aufträge mit einer fremden Datenbank vermischt. |
| **`dashrust.env`** | Zentrale Konfigurationsdatei des Windows-Servers unter `C:\ProgramData\quixPosServer\dashrust.env` für Ports, Datenbank, Passwort-Authentifizierung, Zeitzone und Hintergrundaufgaben. |
| **Tray-Monitor (`quixPosServer-tray.exe`)** | Windows-Infobereichsprogramm (**QuixPOS Server Ctrl**) zur Statusanzeige (grün/gelb/rot) sowie zum Starten, Stoppen, Öffnen von QuixPOS Mgmt und Ändern von Netzwerk- oder Passwort-Einstellungen. |

## KI-Assistent, Erweiterungen & Sicherheit

| Begriff | Bedeutung in QuixPOS |
| --- | --- |
| **VFS (Virtuelles Dateisystem)** | Mandanteneigener Datei-Arbeitsbereich in QuixPOS Mgmt für den KI-Assistenten, eigene Dokumente, Skills und Applets. |
| **Applet** | Kleine interaktive Erweiterung im VFS (`applets/*.applet.js`), die in QuixPOS Mgmt angeheftet und ausgeführt werden kann. |
| **Skill** | Strukturierte Arbeitsanweisung im VFS (`skills/<name>/SKILL.md`), die dem KI-Assistenten feste Abläufe und Fachregeln vorgibt — ergänzt um die eingebauten virtuellen Server-Skills **`skills/quixpos-kb/`** (vollständige deutsche QuixPOS Wissensdatenbank) und `skills/api-*`. |
| **Assistent Timer** | Zeitgesteuerter Hintergrundauftrag für den KI-Assistenten (konfigurierbar unter **Einstellungen → Assistent Timer**). |
| **MCP / OAuth** | Offene Schnittstelle (**Model Context Protocol**), über die externe Werkzeuge per OAuth kontrolliert und widerrufbar auf QuixPOS-Daten zugreifen können (**Einstellungen → Sicherheit & MCP**). |
| **Admin-PIN** | Optionale PIN-Sperre auf der Android-Kasse, die sensible Bereiche (wie Einstellungen, Kundenanlage oder Auslieferung auf Rechnung) und das Verlassen des Kundendisplay-Modus absichert. |
| **Passwort-Authentifizierung** | E-Mail-/Passwort-Anmeldung für QuixPOS Mgmt (auf dem Windows-Server und dem eingebetteten Android-Server standardmäßig aktiviert; Passwörter erfordern 8–1024 Zeichen). |

## Häufige Abkürzungen auf einen Blick

| Abkürzung | Ausgeschriebene Bedeutung |
| --- | --- |
| **BLE** | Bluetooth Low Energy (z. B. für Epson-Bluetooth-Bondrucker) |
| **BOM** | *Bill of Materials* — Stückliste / Set |
| **CSV** | *Comma-Separated Values* — Tabellenformat (z. B. für Tagesabschluss-Export) |
| **EAN** | *European Article Number* — standardisierter Artikel-Barcode |
| **EK** | Einkaufspreis (Lieferantenkondition) |
| **ESC/POS** | Standard-Druckerbefehlssatz für Thermobondrucker |
| **FinTS** | *Financial Transaction Services* — deutscher Online-Banking-Standard (Version 3.0, PIN/TAN) |
| **LAN / WLAN** | Lokales kabelgebundenes bzw. drahtloses Netzwerk |
| **mDNS** | *Multicast DNS* (Bonjour) — automatische lokale Server-Erkennung über `.local` |
| **MSI** | *Microsoft Installer* — Installationspaket für den Windows-Server |
| **MSSQL** | Microsoft SQL Server (optionale Datenbank für den Windows-Server) |
| **OCR** | *Optical Character Recognition* — automatische Texterkennung beim Belegscan |
| **PEM** | Textbasiertes Zertifikatsformat (`BEGIN CERTIFICATE` / `END CERTIFICATE`) |
| **PIN / PUK** | Persönliche Identifikationsnummer / Entsperrschlüssel (z. B. Kopplungscode, Admin-PIN, Epson-TSE) |
| **POS** | *Point of Sale* — Kasse / Verkaufsstelle |
| **S3** | Cloud-Objektspeicher-Schnittstelle für automatische Backups |
| **SKU** | *Stock Keeping Unit* — eindeutige Artikelnummer |
| **SMTP** | E-Mail-Versandprotokoll für Tagesabschlüsse und Sicherungen |
| **SSE** | *Server-Sent Events* — Live-Aktualisierungskanal zwischen Server und Kasse/Browser |
| **TSE** | Technische Sicherheitseinrichtung (deutsche Kassensicherungsverordnung) |
| **UAC** | *User Account Control* — Windows-Benutzerkontensteuerung für Administrator-Aktionen |
| **UUID** | *Universally Unique Identifier* — weltweit eindeutige Datenbank-Kennung |
| **VFS** | Virtuelles Dateisystem (mandanteneigener Datei-Arbeitsbereich) |
| **VPE** | Verpackungseinheit (Lieferanten-Gebindegröße) |
| **ZPL** | *Zebra Programming Language* — Drucksprache für Etikettendrucker |

## Verwandte Themen

- [Überblick: Was ist QuixPOS?](/docs/uebersicht-quixpos) — Zusammenspiel aller QuixPOS-Bausteine im Überblick
- [Betriebsmodi: Eingebetteter Android-Server vs. separater Windows-Server](/docs/betriebsmodi-lokal-vs-windows) — Vergleich der Server-Optionen im Detail
- [Kassenoberfläche, App-Leiste und Navigation](/docs/kassenoberflaeche-und-navigation) — die Kassenbegriffe direkt an der Benutzeroberfläche nachvollziehen
- [TSE-Einrichtung (Epson TSE), Zertifikat und Finanzamtsmeldung](/docs/tse-einrichtung-und-betrieb) — alles zu TSE-Typen, Zertifikaten und Pflichtangaben
- [Artikeltypen: Einzelartikel, Varianten (Vater/Kind), Stückliste und Optionsliste](/docs/artikeltypen-varianten-stueckliste-optionen) — detaillierte Regeln zu allen Artikelarten in QuixPOS Mgmt
- [KI-Assistent (Webchat), Datei-Arbeitsbereich (VFS) und API-Guthaben](/docs/ki-assistent-webchat-und-vfs) — Hintergründe zu VFS, Webchat, Skills und Applets
