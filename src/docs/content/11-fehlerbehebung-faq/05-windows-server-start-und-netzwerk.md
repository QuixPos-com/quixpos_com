---
id: windows-server-start-und-netzwerk
title: Fehlerbehebung: Windows-Dienst startet nicht, Ports, Firewall und MSSQL
description: Dieses Dokument hilft bei Installations-, Start-, Netzwerk-, Datenbank- und Upgrade-Problemen des Windows-Backends (quixPosServer): Dienst startet nicht…
---

# Fehlerbehebung: Windows-Dienst startet nicht, Ports, Firewall und MSSQL

[badge:Windows-Server (quixPosServer):default]

> [!NOTE]
> Dieses Dokument hilft bei Installations-, Start-, Netzwerk-, Datenbank- und Upgrade-Problemen des Windows-Backends (`quixPosServer`): Dienst startet nicht, rote oder gelbe Tray-Ampel, Portkonflikte (`4208`/`8443`), blockierte Windows-Firewall, `Open QuixPos` öffnet falschen Port (`4209`), MSSQL-Verbindungsfehler, Windows-Defender-Sperren bei SQLite sowie saubere Diagnose über `--check-config`, Protokolle und Ereignisanzeige.

## 1. Schnelldiagnose in 3 Schritten (Administrator-PowerShell)

Bevor Sie Einstellungen ändern, prüfen Sie Konfiguration, Dienstzustand und Protokolle gezielt:

1. **Konfiguration risikofrei prüfen** (öffnet die Datenbank noch nicht):
   ```powershell
   & "C:\Program Files\quixPosServer\quixPosServer.exe" --work-dir "C:\ProgramData\quixPosServer" --env-file "C:\ProgramData\quixPosServer\dashrust.env" --check-config
   ```
2. **Dienststatus prüfen:**
   ```powershell
   & "C:\Program Files\quixPosServer\quixPosServer.exe" service status
   ```
3. **Protokoll & Windows-Ereignisanzeige lesen:**
   - Datei: `C:\ProgramData\quixPosServer\logs\quixPosServer.log`
   - **Ereignisanzeige → Windows-Protokolle → Anwendung** → Quelle **`quixPosServer`** (Event-ID **`1004`** = Konfigurations-/Startfehler, **`1099`** = unerwarteter Absturz).

## 2. Häufige Windows-Fehlerbilder und Lösungen

| Symptom / Fehler | Ursache | Lösung |
| :--- | :--- | :--- |
| **MSI-Assistent meldet `Bitte Eingaben prüfen:`** | Ungültiger Port (`1–65535`), HTTP- und HTTPS-Port identisch, leere MSSQL-Pflichtfelder oder initiales Passwort `< 8` Zeichen | Eingaben gemäß Fehlermeldung korrigieren; HTTPS-Port darf `0` (aus) oder ein anderer Port als HTTP sein — siehe [MSI-Installation](/docs/systemvoraussetzungen-und-installation). |
| **Tray-Icon bleibt gelb (`Degraded`) oder rot (`Stopped` / Fehler)** | Dienst läuft, antwortet aber nicht auf `/health`, oder Dienst ist abgestürzt (z. B. Port bereits belegt, defekte `dashrust.env`) | `--check-config` ausführen und `quixPosServer.log` prüfen; Portbelegung in PowerShell mit `netstat -ano \| findstr :4208` prüfen und ggf. Port über Tray **Network Settings...** umstellen. |
| **Tray-Klick auf `Open QuixPos` öffnet `localhost:4209` (Seite nicht erreichbar)** | In `dashrust.env` steht noch `FRONTEND_URL=http://localhost:4209` aus der Standardvorlage (nur Administratoren können `dashrust.env` lesen) | Im Browser direkt `http://127.0.0.1:4208/` öffnen oder in `C:\ProgramData\quixPosServer\dashrust.env` `FRONTEND_URL=http://127.0.0.1:4208` setzen und den Dienst neu starten. |
| **Tray zeigt nach Portänderung weiterhin Fehler/Gelb** | Der Tray-Monitor liest den HTTP-Port beim Start aus der Konfiguration | Tray über **Exit Tray Monitor** beenden und aus dem Startmenü neu starten. |
| **Android-Tablets erreichen den Windows-PC nicht im LAN** | `HOST=127.0.0.1`, Windows-Netzwerkprofil steht auf **Öffentlich** (die MSI-Firewallregeln gelten nur für **Privat** / `localSubnet`), oder Drittanbieter-Firewall blockiert | 1) Im Tray unter **Network Settings...** `HOST=0.0.0.0`, `PORT=4208`, `HTTPS_PORT=8443` prüfen.<br>2) In Windows-Einstellungen → Netzwerk das LAN/WLAN auf **Privates Netzwerk** umstellen.<br>3) Prüfen, ob Regeln für TCP `4208`, TCP `8443` und UDP `5353` aktiv sind — siehe [Netzwerk & Firewall](/docs/netzwerk-https-mdns-und-firewall). |
| **MSI-Upgrade mit `msiexec /qn` übernimmt neue Ports nicht** | Bestehende `dashrust.env` wird bei Upgrades bewusst geschützt | Beim unbeaufsichtigten Upgrade zusätzlich **`APPLY_NETWORK=1`** übergeben — siehe [Unbeaufsichtigte Installation](/docs/unbeaufsichtigte-installation-msiexec). |
| **SQLite wirkt träge oder meldet kurzzeitige Dateisperren** | Windows Defender Echtzeitschutz scannt `dash.db`, WAL-Dateien und Logs bei jedem Schreibzugriff | Defender-Ausnahmen für `C:\ProgramData\quixPosServer\data\`, `C:\ProgramData\quixPosServer\logs\` und `C:\Program Files\quixPosServer\quixPosServer.exe` hinzufügen — siehe [SQLite & MSSQL](/docs/datenbank-sqlite-und-mssql). |
| **MSSQL-Verbindung schlägt fehl** | TCP/IP in SQL Server nicht aktiviert, Port `1433` blockiert oder Zertifikatsprüfung (`MSSQL_TRUST_SERVER_CERTIFICATE=false`) lehnt selbstsigniertes SQL-Zertifikat ab | Im **SQL Server Configuration Manager** TCP/IP auf Port `1433` aktivieren, SQL-Dienst neu starten und bei lokalem/selbstsigniertem Zertifikat `MSSQL_TRUST_SERVER_CERTIFICATE=true` in `dashrust.env` prüfen. |
| **Nach einem Upgrade stimmt etwas nicht — Rollback nötig** | Fehlerhafte neue Version oder unerwünschte Änderung | Neue MSI deinstallieren (`C:\ProgramData\quixPosServer\` bleibt erhalten!), alte MSI installieren und bei Bedarf das automatisch erzeugte `data\backups\pre-upgrade-*.db` bei gestopptem Dienst zurückkopieren — siehe [Updates, Backups und Rollback](/docs/updates-backups-und-rollback). |

![MSI-Validierungsfehler „Bitte Eingaben prüfen:“ bei ungültiger E-Mail-Adresse oder zu kurzem Admin-Passwort](/docs/images/kb/windows/msi-06-config-error.avif)

![Tray-Kontextmenü bei nicht erreichbarem /health-Endpunkt („Running — /health unreachable on :4208“)](/docs/images/kb/windows/tray-04-menu-degraded.avif)

Sobald der Dienst wieder läuft und QuixPOS Mgmt im Browser unter `http://127.0.0.1:4208/` erreichbar ist, bestätigt der Tab **Einstellungen → Gesundheit** die laufenden Server-Antwortzeiten.

![Einstellungen → Gesundheit in QuixPOS Mgmt zur Kontrolle der Server-Erreichbarkeit und Antwortzeiten](/docs/images/kb/mgmt/02-settings-dialog/settings-gesundheit.avif)

## Wichtig beim Kopieren von `dash.db`

Kopieren oder ersetzen Sie `C:\ProgramData\quixPosServer\data\dash.db` **niemals bei laufendem Dienst**: Stoppen Sie den Dienst stets sauber über den Tray (**Stop Service**) oder `quixPosServer.exe service stop`, damit SQLite die WAL-Datei vollständig in `dash.db` zurückschreibt (`PRAGMA wal_checkpoint(TRUNCATE)`).

## Verwandte Themen

- [Windows-Dienst, Befehlszeile (CLI), Protokolle und Ereignisanzeige](/docs/windows-dienst-cli-und-diagnose) — Alle Event-IDs (`1000`–`1099`), CLI-Befehle und Log-Rotation
- [Windows System-Tray-Monitor (quixPosServer-tray.exe)](/docs/windows-tray-app) — Ampel-Icons, UAC-Dialoge und Tray-Verhalten
- [Netzwerk, HTTP/HTTPS-Ports, mDNS, Windows-Firewall und Reverse Proxy](/docs/netzwerk-https-mdns-und-firewall) — Firewallregeln, mDNS und Reverse Proxy
- [Datenbank-Betrieb: SQLite (Standard), MSSQL und Windows-Defender-Ausnahmen](/docs/datenbank-sqlite-und-mssql) — MSSQL-Konfiguration und Defender-Ausnahmen
- [Updates, Vorab-Backups, Deinstallation, Rollback und Datenübernahme](/docs/updates-backups-und-rollback) — Sichere Wiederherstellung aus `pre-upgrade-*.db`
