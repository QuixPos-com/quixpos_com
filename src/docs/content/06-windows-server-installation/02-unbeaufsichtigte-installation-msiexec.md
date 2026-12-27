---
id: unbeaufsichtigte-installation-msiexec
title: Unbeaufsichtigte Windows-Installation per msiexec
description: Für automatisierte Rollouts auf Filial-PCs, Windows Server Core, Softwareverteilung (MDM/GPO) oder die direkte Ersteinrichtung mit Microsoft SQL Server…
---

# Unbeaufsichtigte Windows-Installation per msiexec

[badge:Windows-Server (quixPosServer):default]

> [!NOTE]
> Für automatisierte Rollouts auf Filial-PCs, Windows Server Core, Softwareverteilung (MDM/GPO) oder die direkte Ersteinrichtung mit Microsoft SQL Server lässt sich `quixPosServer-v0.1.0-x64.msi` vollständig unbeaufsichtigt über `msiexec /qn` installieren, aktualisieren und deinstallieren. Dieses Dokument listet alle unterstützten MSI-Properties samt Standardwerten, erklärt die sichere Übergabe von Zugangsdaten, die automatische Validierung bei Silent-Installationen sowie das besondere Verhalten von `APPLY_NETWORK` bei Upgrades.

## Voraussetzungen und Einsatzszenarien

Starten Sie für alle `msiexec`-Befehle eine **PowerShell oder Eingabeaufforderung als Administrator**. Da der Installer systemweit (`perMachine`) arbeitet, bricht eine unbeaufsichtigte Installation (`/qn`) ohne erhöhte Rechte sofort ab.

Typische Einsatzfälle für `msiexec`:

- **Massen-Rollout / Skripting:** Identische Konfiguration auf mehreren Filial-Servern ohne manuelle Klicks.
- **Direkte MSSQL-Einrichtung:** Übergabe von `MSSQL_SERVER`, `MSSQL_DATABASE`, `MSSQL_USER` und `MSSQL_PASSWORD` direkt bei der Installation, sodass `dashrust.env` nicht nachträglich bearbeitet werden muss.
- **Windows Server Core:** Installation auf Servern ohne grafische Benutzeroberfläche (`INSTALL_TRAY=0`).

## Beispielbefehle (PowerShell)

### Standard-Installation mit SQLite und initialem Admin-Konto

```powershell
msiexec /i quixPosServer-v0.1.0-x64.msi /qn /l*v install.log `
  HOST=0.0.0.0 `
  PORT=4208 `
  HTTPS_PORT=8443 `
  DB_PROVIDER=sqlite `
  TZ=Europe/Berlin `
  PASSWORD_AUTH_INITIAL_EMAIL=admin@quixpos.local `
  PASSWORD_AUTH_INITIAL_PASSWORD="IhrSicheresPasswort123" `
  INSTALL_TRAY=1 `
  ADD_FIREWALL_RULE=1 `
  DELAYED_START=0
```

### Installation mit Microsoft SQL Server (MSSQL) ohne Tray-Monitor

```powershell
msiexec /i quixPosServer-v0.1.0-x64.msi /qn /l*v install-mssql.log `
  HOST=0.0.0.0 `
  PORT=4208 `
  HTTPS_PORT=8443 `
  DB_PROVIDER=mssql `
  MSSQL_SERVER=127.0.0.1 `
  MSSQL_PORT=1433 `
  MSSQL_DATABASE=quixpos `
  MSSQL_USER=quixpos_svc `
  MSSQL_PASSWORD="StarkesSqlPasswort!" `
  DEPENDS_ON_MSSQL=1 `
  TZ=Europe/Berlin `
  INSTALL_TRAY=0 `
  ADD_FIREWALL_RULE=1 `
  DELAYED_START=1
```

> [!TIP]
> **Tipp:** Hängen Sie stets `/l*v install.log` an, damit Sie bei einem Abbruch die genaue Ursache (z. B. ungültige Parameter oder Dienststartfehler) sofort im Protokoll nachlesen können. Passwort-Properties (`MSSQL_PASSWORD` und `PASSWORD_AUTH_INITIAL_PASSWORD`) sind im MSI als verdeckt markiert und werden in `install.log` nicht im Klartext ausgegeben.

## Alle unterstützten MSI-Properties im Überblick

| Property | Standardwert | Gültige Werte & Beschreibung |
| --- | --- | --- |
| `INSTALLFOLDER` | `C:\Program Files\quixPosServer\` | Zielordner für `quixPosServer.exe` und `quixPosServer-tray.exe` |
| `DATAFOLDER` | `C:\ProgramData\quixPosServer` | Datenordner für `dashrust.env`, Datenbank, `storage\`, `vfs\`, `backups\`, `certs\` und `logs\` |
| `HOST` | `0.0.0.0` | Listen-Adresse (`0.0.0.0` für alle IPv4-Schnittstellen, `127.0.0.1` nur lokal, `[::]` für IPv6/IPv4 oder spezifische IP) |
| `PORT` | `4208` | HTTP-Port (`1` bis `65535`) |
| `HTTPS_PORT` | `8443` | Selbstsignierter HTTPS-Port (`1` bis `65535`) oder `0` zum Deaktivieren |
| `APPLY_NETWORK` | `0` (bei `/qn`) | Steuert bei **Upgrades** auf eine vorhandene `dashrust.env`, ob `HOST`, `PORT` und `HTTPS_PORT` überschrieben werden sollen (`1` = übergebene Werte in bestehende `dashrust.env` schreiben, `0` = bestehende Netzwerkeinstellungen beibehalten) |
| `DB_PROVIDER` | `sqlite` | Datenbanktyp: `sqlite` oder `mssql` |
| `MSSQL_SERVER` | *(leer)* | Hostname oder IP des SQL Servers (bei `DB_PROVIDER=mssql`) |
| `MSSQL_PORT` | `1433` | TCP-Port des SQL Servers |
| `MSSQL_DATABASE` | *(leer)* | Name der MSSQL-Datenbank |
| `MSSQL_USER` | *(leer)* | SQL-Server-Benutzername |
| `MSSQL_PASSWORD` | *(leer)* | Passwort des SQL-Server-Benutzers *(wird im MSI-Log ausgeblendet)* |
| `PASSWORD_AUTH_INITIAL_EMAIL` | *(leer)* | E-Mail-Adresse des initialen Admin-Kontos (z. B. `admin@quixpos.local`) |
| `PASSWORD_AUTH_INITIAL_PASSWORD` | *(leer)* | Passwort des initialen Admin-Kontos (8–1024 Zeichen; nur zusammen mit `PASSWORD_AUTH_INITIAL_EMAIL`; *wird im MSI-Log ausgeblendet*) |
| `TZ` | `Europe/Berlin` | Zeitzone ohne Leerzeichen (z. B. `Europe/Berlin` oder `UTC`) |
| `ADD_FIREWALL_RULE` | `1` | `1` = Windows-Firewallregeln (Privat, lokales Subnetz) für HTTP, HTTPS (falls ≠ `0`) und mDNS (UDP `5353`) anlegen; `0` = keine Regeln anlegen |
| `INSTALL_TRAY` | `1` | `1` = `quixPosServer-tray.exe`, Startmenü-Verknüpfung und Autostart installieren; `0` = weglassen |
| `DELAYED_START` | `0` | `1` = Dienststart auf *Automatisch (Verzögerter Start)* stellen; `0` = normaler automatischer Start |
| `DEPENDS_ON_MSSQL` | `0` | `1` = Dienstabhängigkeit auf `MSSQLSERVER` setzen (wirkt nur bei `DB_PROVIDER=mssql`) |
| `SERVICE_ACCOUNT` | `NT SERVICE\quixPosServer` | Windows-Dienstkonto, das zusätzlich Lese-/Änderungsrechte auf `dashrust.env` erhält |

## Verhalten bei unbeaufsichtigten Upgrades und Deinstallation

### Upgrade mit bestehender Konfiguration

```powershell
msiexec /i quixPosServer-v0.2.0-x64.msi /qn /l*v upgrade.log
```

Bei einem Upgrade auf einem bereits eingerichteten Server gelten folgende Schutzmechanismen:

1. **Automatische Übernahme aus der Registry:** Alle nicht-geheimen Einstellungen der Vorinstallation (`DATAFOLDER`, `HOST`, `PORT`, `HTTPS_PORT`, `DB_PROVIDER`, `TZ`, `PASSWORD_AUTH_INITIAL_EMAIL`) liest der Installer aus `HKLM\SOFTWARE\quixPosServer` ein — sofern Sie den jeweiligen Parameter nicht explizit in der `msiexec`-Befehlszeile überschreiben.
2. **Automatisches SQLite-Vorab-Backup:** Vor dem Stoppen des Dienstes legt der Installer automatisch eine `pre-upgrade-*.db`-Sicherung unter `data\backups\` an (bei `DB_PROVIDER=sqlite`).
3. **Schutz bestehender `dashrust.env` und Secrets:** `JWT_SECRET` und ein bereits vorhandener `PASSWORD_PEPPER` werden **niemals überschrieben**. Gleichzeitig stellt der Installer sicher, dass `PASSWORD_AUTH_ENABLED=true` gesetzt ist und ein fehlender `PASSWORD_PEPPER` ergänzt wird.
4. **Netzwerkwerte gezielt ändern (`APPLY_NETWORK=1`):** Existiert `dashrust.env` bereits, bleiben dort gespeicherte `HOST`-, `PORT`- und `HTTPS_PORT`-Werte bei einem Silent-Upgrade standardmäßig erhalten (`APPLY_NETWORK=0`). Möchten Sie die Ports per `msiexec /qn` gezielt ändern, übergeben Sie zusätzlich `APPLY_NETWORK=1`:

```powershell
msiexec /i quixPosServer-v0.1.0-x64.msi /qn APPLY_NETWORK=1 HOST=0.0.0.0 PORT=4212 HTTPS_PORT=8444 /l*v change-ports.log
```

5. **Initiales Passwort-Konto bei Upgrades:** `PASSWORD_AUTH_INITIAL_EMAIL` und `PASSWORD_AUTH_INITIAL_PASSWORD` werden in einer bestehenden `dashrust.env` nur aktualisiert, wenn Sie sie ausdrücklich nicht-leer übergeben. Ein bereits gesetztes Benutzerpasswort in der Datenbank wird beim Neustart trotzdem nie überschrieben.

### Unbeaufsichtigte Deinstallation

```powershell
msiexec /x quixPosServer-v0.1.0-x64.msi /qn /l*v uninstall.log
```

Der Dienst, die Programmdateien, die Firewallregeln und der Tray-Monitor werden entfernt. Der Datenordner (`C:\ProgramData\quixPosServer\`) bleibt vollständig erhalten.

## Wichtige Regeln und typische Fehler

- **Strenge Parameter-Validierung auch bei `/qn`:** Da bei `/qn` kein Eingabedialog erscheint, prüft der Installer alle übergebenen Werte vor dem Schreiben von `dashrust.env`. Ungültige Angaben — etwa identische `PORT`- und `HTTPS_PORT`-Werte, Ports außerhalb `1..65535`, Leerzeichen in `HOST` oder `TZ`, ungültige E-Mail-Adressen, Passwörter unter 8 Zeichen oder ein `PASSWORD_AUTH_INITIAL_PASSWORD` ohne `PASSWORD_AUTH_INITIAL_EMAIL` — führen zu einem kontrollierten Abbruch mit Rollback und einer detaillierten Fehlermeldung in `install.log`.
- **Tray-Monitor startet bei `/qn` nicht sofort:** Aus Sicherheitsgründen startet der Installer `quixPosServer-tray.exe` nach Abschluss nur im grafischen Modus. Bei `INSTALL_TRAY=1` startet der Tray-Monitor automatisch bei der nächsten Benutzeranmeldung (oder manuell über das Startmenü **QuixPOS Server Ctrl**).
- **Pfad-Argumente mit Leerzeichen oder Backslash:** Umschließen Sie Werte mit Leerzeichen oder Sonderzeichen in doppelten Anführungszeichen (`DATAFOLDER="D:\QuixPOS Daten"`), vermeiden Sie aber einen einzelnen abschließenden Backslash direkt vor dem schließenden Anführungszeichen.
- **Sicherheit bei Passwörtern in Skripten:** Auch wenn `msiexec` die Felder im MSI-Log ausblendet, können Befehlszeilen im PowerShell-Verlauf oder in Bereitstellungsskripten sichtbar bleiben. Löschen Sie Übergabeskripte mit Klartextpasswörtern nach dem Rollout oder entfernen Sie das Erstpasswort nach dem Login wieder aus `dashrust.env` (siehe [Anmeldung, initiales Admin-Konto und Passwort-Authentifizierung](/docs/anmeldung-und-passwort-auth)).
- **Benutzerdefiniertes Dienstkonto (`SERVICE_ACCOUNT`):** Wenn Sie ein eigenes Domänen- oder gMSA-Konto statt `NT SERVICE\quixPosServer` übergeben, muss dieses Konto vorab das Recht *Anmelden als Dienst* (*Log on as a service*) besitzen.

## Verwandte Themen

- [Systemvoraussetzungen und grafische MSI-Installation unter Windows](/docs/systemvoraussetzungen-und-installation) — grafischer Assistent, Ordnerstruktur und NTFS-Berechtigungen
- [Konfigurationsdatei dashrust.env und wichtige Server-Parameter](/docs/konfiguration-dashrust-env) — alle Parameter, die über das MSI hinaus in `dashrust.env` konfiguriert werden können
- [Datenbank-Betrieb: SQLite (Standard), MSSQL und Windows-Defender-Ausnahmen](/docs/datenbank-sqlite-und-mssql) — Voraussetzungen für `DB_PROVIDER=mssql` und Defender-Ausnahmen per PowerShell
- [Updates, Vorab-Backups, Deinstallation, Rollback und Datenübernahme](/docs/updates-backups-und-rollback) — Details zu `MajorUpgrade`, `pre-upgrade-*.db` und Rollback
- [Windows-Dienst, Befehlszeile (CLI), Protokolle und Ereignisanzeige](/docs/windows-dienst-cli-und-diagnose) — Nachprüfung mit `--check-config` und `service status`
- [Fehlerbehebung: Windows-Dienst startet nicht, Ports, Firewall und MSSQL](/docs/windows-server-start-und-netzwerk) — Analyse von Installations- und Startproblemen
