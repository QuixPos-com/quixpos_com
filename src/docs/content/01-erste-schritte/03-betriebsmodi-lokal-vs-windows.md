---
id: betriebsmodi-lokal-vs-windows
title: Betriebsmodi: Eingebetteter Android-Server vs. separater Windows-Server
description: QuixPOS lässt sich in zwei Haupt-Betriebsmodi betreiben: entweder mit dem direkt in der Android-App eingebetteten quixPosServer (lokal auf einem Tablet oder…
---

# Betriebsmodi: Eingebetteter Android-Server vs. separater Windows-Server

[badge:Android-App (QuixPOS):default] [badge:Eingebetteter Android-Server:default] [badge:Windows-Server (quixPosServer):default] [badge:QuixPOS Mgmt:default]

> [!NOTE]
> QuixPOS lässt sich in zwei Haupt-Betriebsmodi betreiben: entweder mit dem direkt in der Android-App eingebetteten `quixPosServer` (lokal auf einem Tablet oder im **Vollen Netzwerk-Modus** für weitere Geräte im WLAN) oder mit einem separaten Windows-Server (`quixPosServer`-Dienst per MSI-Installer). Dieser Leitfaden vergleicht Hardwarebedarf, Mehrkassenbetrieb, Ports (`4208`/`8443`), mDNS, Anmeldung, Datenbank (SQLite vs. MSSQL), Backups und gibt klare Empfehlungen für den Wechsel zwischen den Modi.

## Wo Sie die Betriebsart wählen und welche Voraussetzungen gelten

Beide Betriebsarten verwenden dieselbe QuixPOS-Server-Engine und stellen dieselbe Verwaltungsoberfläche **QuixPOS Mgmt** bereit — der Unterschied liegt darin, wo der Server läuft und wie sich Kassen damit verbinden:

- **Eingebetteter Android-Server:** Aktivierung direkt in der Android-App unter **Einstellungen → Synchronisation → Internen Server verwenden** (standardmäßig deaktiviert). Optional aktivieren Sie zusätzlich **Voller Netzwerk-Modus**, damit auch andere Kassen, Kundendisplays oder Browser im selben WLAN auf diesen Server zugreifen können.
- **Separater Windows-Server (`quixPosServer`):** Installation per `quixPosServer-v0.1.0-x64.msi` auf Windows 10/11 oder Windows Server 2019–2025 (ohne Docker, WSL2 oder Node.js). Jede Android-Kasse koppelt sich anschließend unter **Einstellungen → Synchronisation** über mDNS-Suche oder Host/Port und einen **6-stelligen Kopplungscode**.

> [!NOTE]
> **Hinweis:** Alternativ kann die Android-App auch an einen bereits vorhandenen externen Sync-Server (z. B. einen unter Linux betriebenen `quixPosServer` oder einen JTL-POS-kompatiblen Sync-Server) gekoppelt werden.

![Android-Kassenoberfläche mit Cloud-Symbol in der oberen App-Leiste zur Statusanzeige des aktiven Server-Modus](/docs/images/kb/android/pos-idle.avif)

## Direkter Vergleich der Betriebsmodi

| Merkmal | Eingebetteter Android-Server (Lokal / Loopback) | Eingebetteter Android-Server (**Voller Netzwerk-Modus**) | Separater Windows-Server (`quixPosServer`) |
| --- | --- | --- | --- |
| **Zusätzliche Server-Hardware** | Keine (alles auf einem Android-Tablet) | Keine (Haupt-Tablet dient als Server im WLAN) | Eigener Windows-PC oder Windows-Server |
| **Kassen & Endgeräte** | Genau 1 Kasse (dieses Tablet) | Haupt-Tablet + weitere Android-Kassen, Kundendisplays und PCs im selben WLAN | Beliebig viele Kassen, Kundendisplays und Büro-Arbeitsplätze |
| **Kopplung der Hauptkasse** | Direkt im Gerät ohne Kopplungscode | Hauptkasse direkt im Gerät; weitere Kassen per 6-stelligem Kopplungscode | Alle Kassen per HTTPS und 6-stelligem Kopplungscode |
| **Cloud-Symbol in der App-Leiste** | Ausgefüllte Wolke (interner Server aktiv) | Ausgefüllte Wolke auf dem Server-Tablet; Umriss-Wolke auf gekoppelten Zweitkassen | Umriss-Wolke (externer Sync-Server) |
| **QuixPOS Mgmt Zugang** | Automatischer Tab **QuixPOS Mgmt** in der App-Leiste (automatisch angemeldet als `local@pos.quixpos`) | Wie links am Haupt-Tablet; externe Browser im WLAN über HTTP/HTTPS mit E-Mail-/Passwort-Login | Browser über `http://127.0.0.1:4208/` bzw. `https://<Server>:8443/` mit E-Mail-/Passwort-Login (optional als Website-Lesezeichen in der Kasse) |
| **Netzwerk & Ports** | Nur `127.0.0.1` (Standard-Wunschport `4208`, HTTPS aus, kein mDNS) | Lauscht auf `0.0.0.0`, HTTP `4208` (konfigurierbar `1024–65535`), selbstsigniertes HTTPS `8443` | Lauscht standardmäßig auf `0.0.0.0`, HTTP `4208`, selbstsigniertes HTTPS `8443` (über MSI oder Tray änderbar) |
| **mDNS / Bonjour im WLAN** | Aus | Aktiv (`quixposserver.local`, HTTPS-Dienst `quixposserver._https._tcp.local.`) | Aktiv (`quixposserver.local`, UDP `5353` per Firewall-Regel freigegeben) |
| **Datenbank** | Lokale SQLite-Datei (isoliert von der POS-Datenbank) | Lokale SQLite-Datei auf dem Haupt-Tablet | SQLite (`C:\ProgramData\quixPosServer\data\dash.db`, Standard) oder **Microsoft SQL Server (MSSQL)** |
| **Hintergrund-Stabilität** | Hochpriorisierter Android-Vordergrunddienst mit aktivem CPU-/WLAN-Haltebetrieb, Autostart nach Neustart/App-Update | Wie links — dauerhafte Stromversorgung und **Akku-Optimierung deaktivieren** dringend empfohlen | Echter Windows-Systemdienst (`quixPosServer`) mit automatischem Neustart nach 5 s bei Fehler |
| **Druckerfreigabe für QuixPOS Mgmt** | Automatisch dauerhaft aktiv | Automatisch dauerhaft aktiv | Über Android-Hintergrund-Druckerfreigabe oder Drucker-Agent konfigurierbar |
| **Automatische Server-Backups & Gesundheit-Tab** | Automatische Server-Backups aus; Tab **Gesundheit** in QuixPOS Mgmt ausgeblendet | Automatische Server-Backups aus; Tab **Gesundheit** in QuixPOS Mgmt ausgeblendet | Automatische Backups standardmäßig aktiv (`BACKUP_ENABLED=true`), Vorab-Backup vor MSI-Updates, Tab **Gesundheit** sichtbar |

![QuixPOS Mgmt im eingebetteten Android-Server: Einstellungen ohne den Tab „Gesundheit“](/docs/images/kb/mgmt/kb-extra/settings-embedded-mode.avif)

![QuixPOS Mgmt auf einem separaten Windows-Server: voller Funktionsumfang inklusive Tab „Gesundheit“](/docs/images/kb/mgmt/02-settings-dialog/settings-unternehmen.avif)

## Entscheidungshilfe: Welcher Modus passt zu Ihrem Betrieb?

1. **Einzelplatz-Kasse, mobiler Verkauf, Marktstand oder schneller Test ohne PC:**
   Wählen Sie den **eingebetteten Android-Server im lokalen Modus**. Sie benötigen weder einen PC noch eine manuelle Kopplung und pflegen Ihre Artikel direkt im integrierten **QuixPOS Mgmt**-Tab auf demselben Tablet.
2. **Kleines Geschäft mit 1–2 Zusatzgeräten ohne eigenen Büro-PC:**
   Aktivieren Sie am Haupt-Tablet zusätzlich **Voller Netzwerk-Modus**. Weitere Kassen-Tablets finden das Haupt-Tablet automatisch über **Netzwerk scannen (mDNS)**, und Sie können QuixPOS Mgmt bequem am Laptop im selben WLAN aufrufen. Legen Sie dafür in QuixPOS Mgmt unter **Einstellungen → Mitglieder** ein Benutzerkonto mit Passwort an, da externe Browser aus Sicherheitsgründen immer eine Anmeldung benötigen.
3. **Stationärer Betrieb, mehrere Kassen, Backoffice-PCs, höchste Verfügbarkeit oder MSSQL:**
   Nutzen Sie den **separaten Windows-Server (`quixPosServer`)**. Der Windows-Dienst läuft unabhängig vom Kassen-Tablet durch, unterstützt automatische Datenbank-Backups, Vorab-Backups vor Upgrades, optional Microsoft SQL Server und bietet die zentrale Wartung über den Windows-Tray-Monitor.

## Wichtige Regeln und typische Fehler

- **Datenbank-UUID-Sperre beim Serverwechsel:** Jedes Unternehmen hat eine eindeutige Datenbank-UUID. Wenn eine Android-Kasse bereits mit einem Server synchronisiert war und Sie später auf einen anderen Server (oder zwischen internem und Windows-Server) wechseln, schützt QuixPOS Ihre Daten und blockiert die Synchronisation mit der Meldung zur abweichenden Server-Datenbank-UUID. Führen Sie in diesem Fall im Sync-Status-Dialog (Cloud-Symbol oben rechts) **Leeren** aus oder setzen Sie die lokale Kassen-Datenbank unter **Einstellungen → Import / Export** zurück, bevor Sie den neuen Server verbinden.
- **Umzug der Unternehmensdaten zwischen Android und Windows:** Exportieren Sie Ihr Unternehmen in **QuixPOS Mgmt → Einstellungen → Import/Export** als ZIP-Archiv und importieren Sie es auf dem Zielserver. Kopieren Sie keine Dateien direkt zwischen App-Speicher und Windows.
- **Akku-Optimierung auf dem Android-Server-Tablet:** Prüfen Sie unter **Einstellungen → Synchronisation → Interner Server – Infos** die Zeile **Hintergrund-Priorität**. Steht dort `Vordergrunddienst · Akku-Optimierung aktiv`, tippen Sie auf **Akku-Optimierung deaktivieren**, damit Android den Server im Standby nicht drosselt.
- **HTTPS-Port-Konflikt im Vollen Netzwerk-Modus (Android):** Ist Port `8443` bereits durch den gewählten HTTP-Port belegt, weicht der eingebettete Server automatisch auf HTTPS-Port `8444` aus. Ist der HTTPS-Port anderweitig belegt, startet der Server im HTTP-Fallback — mDNS wird dann als `Inaktiv (HTTPS-Port nicht verfügbar)` angezeigt.
- **Keine doppelten QuixPOS Mgmt-Symbole:** Haben Sie bereits ein Website-Lesezeichen für QuixPOS Mgmt gespeichert und schalten dann den internen Server ein, ersetzt QuixPOS dieses Symbol automatisch an Ort und Stelle durch den eingebetteten Tab. Schalten Sie den internen Server wieder aus, erscheinen Ihre gespeicherten Lesezeichen automatisch wieder.

## Verwandte Themen

- [Erstinbetriebnahme der QuixPOS Android-App](/docs/erstinbetriebnahme-android) — komplette Einrichtung für beide Varianten auf dem Android-Tablet
- [Erstinbetriebnahme nach der Windows-Server-Installation](/docs/erstinbetriebnahme-windows) — Einrichtung von Admin-Konto, Unternehmen und POS-Terminal unter Windows
- [Eingebetteter Android-Server (internes quixPosServer-Backend)](/docs/eingebetteter-android-server) — alle Einstellungen, Statusanzeigen, Speicherwerte und Hintergrund-Priorität im Detail
- [Synchronisation mit dem Server, PIN-Kopplung und mDNS](/docs/synchronisation-und-kopplung) — Detailanleitung zur Kopplung mit externen Servern und zum Sync-Status
- [Systemvoraussetzungen und grafische MSI-Installation unter Windows](/docs/systemvoraussetzungen-und-installation) — schrittweise Installation des Windows-Servers
- [Fehlerbehebung: Android-Synchronisation, mDNS, HTTPS und Kopplung](/docs/android-sync-und-verbindungsfehler) — Lösungen bei UUID-Konflikten, fehlender mDNS-Erkennung oder Verbindungsfehlern
