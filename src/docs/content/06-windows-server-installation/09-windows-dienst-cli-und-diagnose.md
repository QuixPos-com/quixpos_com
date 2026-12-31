---
id: windows-dienst-cli-und-diagnose
title: Windows-Dienst, Befehlszeile (CLI), Protokolle und Ereignisanzeige
description: quixPosServer.exe läuft als nativer Windows-Dienst (quixPosServer) unter dem virtuellen Dienstkonto NT SERVICE\quixPosServer und bringt eine vollständige…
---

# Windows-Dienst, Befehlszeile (CLI), Protokolle und Ereignisanzeige

[badge:Windows-Server (quixPosServer):default]

> [!NOTE]
> `quixPosServer.exe` läuft als nativer Windows-Dienst (`quixPosServer`) unter dem virtuellen Dienstkonto `NT SERVICE\quixPosServer` und bringt eine vollständige Befehlszeile (CLI) für Dienstverwaltung (`service status|install|start|stop|restart|uninstall|pre-upgrade-backup`), Konfigurationsprüfung (`--check-config`), Selbsttest (`--self-test`) und Gesundheitsprüfung (`--healthcheck`) mit. Dieses Dokument erklärt alle CLI-Befehle, die rotierende Protokolldatei `quixPosServer.log`, alle Ereignis-IDs in der Windows-Ereignisanzeige sowie eine strukturierte Diagnose-Checkliste.

## Aufbau und Lebenszyklus des Windows-Dienstes

Der Server integriert sich direkt in den Windows Service Control Manager (SCM) — ohne Wrapper-Tools wie NSSM oder WinSW:

- **Dienstname:** `quixPosServer` (Anzeigename bei MSI-Installation: **QuixPOS Server Backend-Dienst**; bei manueller CLI-Registrierung: **quixPosServer Backend Service**).
- **Dienstkonto:** `NT SERVICE\quixPosServer` (virtuelles Dienstkonto mit geringen Rechten und ohne ablaufendes Passwort).
- **Startbefehl (Standard):**
  `"C:\Program Files\quixPosServer\quixPosServer.exe" --service --work-dir "C:\ProgramData\quixPosServer" --env-file "C:\ProgramData\quixPosServer\dashrust.env"`
- **Sauberer Start & Stopp:** Während der Initialisierung (Datenbank und Migrationen) meldet der Dienst alle 5 Sekunden Fortschritts-Checkpoints an Windows (`StartPending`, Wait-Hint 30 s) und wechselt erst dann auf `Running`, wenn HTTP-/HTTPS-Ports erfolgreich gebunden wurden. Beim Stoppen oder Herunterfahren von Windows räumt er bis zu **25 Sekunden** lang alle aktiven Verbindungen (SSE-Streams, Hintergrunddienste) sauber ab und schreibt SQLite WAL per `PRAGMA wal_checkpoint(TRUNCATE)` konsistent zurück.
- **Automatische Fehler-Wiederherstellung:** Bei einem unerwarteten Absturz startet Windows den Dienst automatisch neu (MSI: nach 5 Sekunden bei 1., 2. und 3. Ausfall, Rücksetzung nach 1 Tag; manuelle CLI-Registrierung: gestaffelt nach 5 s, 15 s und 60 s).

## Dienst-Unterbefehle (`quixPosServer.exe service ...`)

Öffnen Sie eine **PowerShell oder Eingabeaufforderung als Administrator** (nur `service status` funktioniert auch ohne Admin-Rechte). Alle Befehle verwenden standardmäßig `C:\Program Files\quixPosServer\quixPosServer.exe`:

| Befehl | Beschreibung |
| --- | --- |
| `quixPosServer.exe service status [--json]` | Zeigt an, ob der Dienst installiert ist, seinen aktuellen SCM-Status (`Running`, `Stopped`, `StartPending`, `StopPending`) und die Prozess-ID (`PID`); mit `--json` maschinenlesbar für Monitoring |
| `quixPosServer.exe service start` | Startet den Dienst und wartet bis zu 35 Sekunden auf `Running` |
| `quixPosServer.exe service stop` | Stoppt den Dienst geordnet (inkl. SQLite-Checkpoint) und wartet bis zu 35 Sekunden auf `Stopped` |
| `quixPosServer.exe service restart` | Stoppt und startet den Dienst in einem Schritt |
| `quixPosServer.exe service install [OPTIONEN]` | Registriert den Windows-Dienst manuell (z. B. nach Reparatur oder ohne MSI); Optionen siehe unten |
| `quixPosServer.exe service uninstall` *(Alias: `remove`)* | Stoppt und entfernt den Dienst aus Windows; der Datenordner `C:\ProgramData\quixPosServer\` bleibt erhalten |
| `quixPosServer.exe service pre-upgrade-backup [OPTIONEN]` | Erstellt ein konsistentes SQLite-Online-Backup via `VACUUM INTO` (Optionen: `--work-dir <DIR>`, `--env-file <PATH>`, `--out <PATH>`) |

### Optionen für `service install`

```powershell
& "C:\Program Files\quixPosServer\quixPosServer.exe" service install `
  --work-dir "C:\ProgramData\quixPosServer" `
  --env-file "C:\ProgramData\quixPosServer\dashrust.env" `
  --account "NT SERVICE\quixPosServer" `
  --delayed-start `
  --depends-on MSSQLSERVER
```

- `--work-dir <DIR>`: Arbeits- und Datenverzeichnis (Standard `%ProgramData%\quixPosServer`)
- `--env-file <PATH>`: Pfad zur `dashrust.env` (Standard `<work-dir>\dashrust.env`)
- `--account <NAME>` / `--password <PASS>`: Dienstkonto (Standard `NT SERVICE\quixPosServer`; `--password` nur für benutzerdefinierte Konten nötig)
- `--delayed-start`: aktiviert *Automatisch (Verzögerter Start)*
- `--depends-on <SVC>`: fügt eine Windows-Dienstabhängigkeit hinzu (mehrfach angebbar, z. B. `MSSQLSERVER`)

## Diagnose-, Prüf- und Verwaltungs-Optionen

Zusätzlich zu den `service`-Unterbefehlen bietet `quixPosServer.exe` direkte Werkzeuge für Wartung und Fehlersuche:

| Befehl / Flag | Zweck & Beispiel |
| --- | --- |
| `--check-config [--json]` | Prüft Konfiguration, Bind-Adressen, Passwort-Auth-Schlüssel, Datenbankparameter und Ordnerrechte **ohne** die Datenbank zu öffnen oder zu verändern |
| `--self-test` | Prüft Konfiguration, Datenbankschema/Migrationen, Storage und Routen im Prozess, **ohne Ports zu binden**. Ideal als risikofreier Funktionstest mit `--sqlite-path :memory:` |
| `--healthcheck` | Prüft lokal `GET http://127.0.0.1:<PORT>/api/health` (3 s Timeout) und liefert Exit-Code `0` (gesund) oder `1` (nicht erreichbar) |
| `-V` / `--version` | Zeigt Version, `buildId`, Zielplattform und Schema-Version (`v45`) an |
| `-h` / `--help` | Zeigt die komplette Befehlszeilenhilfe mit allen Flags und Schlüsselvariablen |
| `--list-users` | Listet alle in der Datenbank vorhandenen Benutzerkonten (E-Mail-Adressen) auf |
| `--create-password-user <EMAIL>` | Legt einen neuen Passwort-Benutzer an (Passwort via Umgebungsvariable `PASSWORD_AUTH_CLI_PASSWORD` oder `stdin`) |
| `--set-user-password <EMAIL>` | Setzt ein neues Passwort für einen bestehenden Benutzer (Notfall-Reset; via `PASSWORD_AUTH_CLI_PASSWORD` oder `stdin`) |
| `--work-dir`, `--env-file`, `--host`, `--port`, `--https-port`, `--db-provider`, `--sqlite-path`, `--log-file` | Überschreiben die jeweilige Einstellung für einen einzelnen CLI-Aufruf |

### Praxisbeispiele für sichere Tests (Administrator-PowerShell)

```powershell
# 1. Konfiguration ohne Datenbankzugriff prüfen
& "C:\Program Files\quixPosServer\quixPosServer.exe" `
  --work-dir "C:\ProgramData\quixPosServer" `
  --env-file "C:\ProgramData\quixPosServer\dashrust.env" `
  --check-config

# 2. Vollständiger Funktionstest im Arbeitsspeicher (bindet keine Ports, verändert keine Live-Daten)
& "C:\Program Files\quixPosServer\quixPosServer.exe" --self-test --sqlite-path :memory:

# 3. Lokale Gesundheitsprüfung gegen den laufenden Dienst
& "C:\Program Files\quixPosServer\quixPosServer.exe" `
  --work-dir "C:\ProgramData\quixPosServer" `
  --env-file "C:\ProgramData\quixPosServer\dashrust.env" `
  --healthcheck
echo "ExitCode: $LASTEXITCODE"

# 4. Diagnose des Tray-Monitors auf der Konsole
& "C:\Program Files\quixPosServer\quixPosServer-tray.exe" --smoke-test
```

## Protokolldateien und automatische Log-Rotation

Im Windows-Dienstbetrieb schreibt `quixPosServer` automatisch in die rotierende Datei `C:\ProgramData\quixPosServer\logs\quixPosServer.log` (steuerbar über `LOG_FILE` und `LOG_LEVEL` in `dashrust.env`). Da der Ordner `logs\` auch Leserechte für normale `Benutzer` besitzt, können Sie ihn direkt über den Tray-Monitor (**`Open Data Folder`** → `logs\`) öffnen.

- **Automatische Rotation:** Sobald die Datei `LOG_MAX_BYTES` (Standard **10 MiB**) überschreitet **oder** ein neuer Kalendertag beginnt, rotiert der Server automatisch zu `quixPosServer.1.log` bis `quixPosServer.5.log` (`LOG_MAX_FILES=5`). Ältere Dateien werden automatisch gelöscht, sodass die Festplatte nicht vollläuft.
- **Live-Protokoll in PowerShell mitlesen:**
  ```powershell
  Get-Content "C:\ProgramData\quixPosServer\logs\quixPosServer.log" -Tail 50 -Wait
  ```
- **Weitere optionale Diagnose-Ordner:**
  - `logs\v1\` — nur aktiv bei `V1_LOG_ENABLED=true`: protokolliert POS-Synchronisationsanfragen (`/api/v1`) als JSON mit automatisch maskierten Authentifizierungstokens (`[REDACTED]`). Nach der Fehlersuche wieder auf `false` setzen!
  - `logs\errors\` — gesonderte Fehlerprotokolle (`ERROR_LOG_DIR`).
  - `CRASH_DUMP_DIR` — falls gesetzt, werden bei unerwarteten Abstürzen `crash-<Zeitstempel>.log`-Dateien abgelegt.

## Windows-Ereignisanzeige (Event Viewer)

Wenn der Dienst bereits beim Start abbricht — noch bevor die Protokolldatei geschrieben werden kann — finden Sie die exakte Ursache immer in der Windows-Ereignisanzeige:

1. Öffnen Sie **Ereignisanzeige** (`eventvwr.msc`) → **Windows-Protokolle → Anwendung**.
2. Filtern Sie nach der Quelle **`quixPosServer`**.

| Ereignis-ID | Typ | Bedeutung |
| --- | --- | --- |
| **`1000`** | Information | Dienst startet (nennt `workDir`, `host`, `port` und `dbProvider`) |
| **`1001`** | Information | Dienst läuft erfolgreich (`quixPosServer is Running`) |
| **`1002`** | Fehler | Start- oder Dienstfehler (z. B. Port bereits belegt, Datenbank nicht erreichbar, fehlender `PASSWORD_PEPPER`) |
| **`1003`** | Information | Dienst wurde sauber gestoppt |
| **`1004`** | Fehler | Dienst wurde unerwartet mit einem Fehler beendet |
| **`1005`** | Warnung | Geordneter Stopp erreichte das 25-Sekunden-Zeitlimit und wurde erzwungen |
| **`1099`** | Fehler | Schwerwiegender Prozessabsturz (Panic) mit Fehlerdetails |

Per PowerShell lassen sich die letzten 20 Ereignisse direkt abrufen:

```powershell
Get-WinEvent -FilterHashtable @{ LogName = 'Application'; ProviderName = 'quixPosServer' } -MaxEvents 20 |
  Format-Table TimeCreated, Id, LevelDisplayName, Message -Wrap
```

## Server-Gesundheit und Latenzverlauf in QuixPOS Mgmt

Neben der lokalen CLI-Prüfung (`--healthcheck` / `/api/health`) bietet **QuixPOS Mgmt → Einstellungen → Gesundheit** bei aktiviertem Latenz-Monitor (`HEALTH_MONITOR_ENABLED=true` in `dashrust.env`) eine grafische Auswertung der Server-Antwortzeiten — sowohl als minütliche Ansicht (**LETZTE 3 STD.**) als auch als rollierender Durchschnitt und Maximum im **VERLAUF (30 TAGE)** (siehe [Server-Backups, VFS-Wiederherstellung, Import/Export und Systemgesundheit](/docs/backups-import-export-und-vfs)).

![QuixPOS Mgmt → Einstellungen → Gesundheit: minütliche Server-Latenz der letzten 3 Stunden (Ansicht „LETZTE 3 STD.“)](/docs/images/kb/mgmt/02-settings-dialog/settings-gesundheit.avif)

![QuixPOS Mgmt → Einstellungen → Gesundheit: rollierender Durchschnitt und Maximum im 30-Tage-Verlauf (Ansicht „VERLAUF (30 TAGE)“)](/docs/images/kb/mgmt/02-settings-dialog/settings-gesundheit-30d.avif)

## Wichtige Regeln und typische Fehler

- **Immer `--work-dir` und `--env-file` bei CLI-Aufrufen angeben:** Wenn Sie `quixPosServer.exe` manuell in einer Konsole mit `--check-config`, `--list-users` oder `--set-user-password` starten, kennt die `.exe` ohne diese beiden Parameter nicht automatisch `C:\ProgramData\quixPosServer\` und sucht sonst im aktuellen Konsolenordner.
- **Portbelegung in Sekunden prüfen:** Meldet Event-ID `1002` einen belegten Port, ermitteln Sie den blockierenden Prozess per:
  ```powershell
  netstat -ano | findstr :4208
  ```
  Die letzte Zahl ist die Prozess-ID (PID), die Sie im Task-Manager (Reiter **Details**) nachschlagen können.
- **Direkter Endpunkt-Test im Browser oder PowerShell:** Ein funktionierender Server antwortet auf `Invoke-RestMethod http://127.0.0.1:4208/api/health` mit `ok : True` (HTTP `200`). Liefert der Endpunkt HTTP `503` (`Database unavailable`), liegt ein Datenbankproblem vor.
- **Fehlende Administratorrechte (`Failed to open Service Control Manager`):** Befehle wie `service start`, `service stop`, `service restart`, `service install` und `service uninstall` setzen eine erhöhte Konsole (**Als Administrator ausführen**) voraus.

## Verwandte Themen

- [Windows System-Tray-Monitor (quixPosServer-tray.exe)](/docs/windows-tray-app) — grafische Dienststeuerung und Live-Status im Infobereich
- [Konfigurationsdatei dashrust.env und wichtige Server-Parameter](/docs/konfiguration-dashrust-env) — `LOG_LEVEL`, `LOG_FILE`, `LOG_MAX_BYTES`, `LOG_MAX_FILES` und `V1_LOG_ENABLED`
- [Anmeldung, initiales Admin-Konto und Passwort-Authentifizierung](/docs/anmeldung-und-passwort-auth) — Notfall-Passwort-Reset mit `--list-users` und `--set-user-password`
- [Updates, Vorab-Backups, Deinstallation, Rollback und Datenübernahme](/docs/updates-backups-und-rollback) — Einsatz von `service pre-upgrade-backup` und sauberer Stopp vor Kopien
- [Systemvoraussetzungen und grafische MSI-Installation unter Windows](/docs/systemvoraussetzungen-und-installation) — Standard-Pfade, Dienstkonto `NT SERVICE\quixPosServer` und ACLs
- [Fehlerbehebung: Windows-Dienst startet nicht, Ports, Firewall und MSSQL](/docs/windows-server-start-und-netzwerk) — konkrete Lösungen zu den häufigsten Fehlermeldungen
