---
id: konfiguration-dashrust-env
title: Konfigurationsdatei dashrust.env und wichtige Server-Parameter
description: Alle Betriebsparameter des QuixPOS Windows-Servers liegen zentral in der geschützten Datei C:\ProgramData\quixPosServer\dashrust.env (erstellt aus…
---

# Konfigurationsdatei dashrust.env und wichtige Server-Parameter

[badge:Windows-Server (quixPosServer):default]

> [!NOTE]
> Alle Betriebsparameter des QuixPOS Windows-Servers liegen zentral in der geschützten Datei `C:\ProgramData\quixPosServer\dashrust.env` (erstellt aus `dashrust.env.template`). Dieses Dokument erklärt Zugriffsrechte, Syntaxregeln für Pfade und Sonderzeichen, die vollständige Bedeutung aller wichtigen Parameter für Netzwerk, Sicherheit, Datenbank, Verzeichnisse, Logging, Backups, S3 und optionale Integrationen sowie die risikofreie Vorab-Prüfung mit `--check-config` vor dem Dienst-Neustart.

## Speicherort, Zugriffsrechte und sicheres Bearbeiten

Der Windows-Dienst lädt seine Konfiguration automatisch über `--env-file "C:\ProgramData\quixPosServer\dashrust.env"` im Arbeitsverzeichnis `C:\ProgramData\quixPosServer\` (sofern bei der Installation kein anderer `DATAFOLDER` gewählt wurde). Im selben Ordner liegt die unveränderliche Vorlage `dashrust.env.template`.

- **Strenge Zugriffsrechte (NTFS-ACL):** Weil `dashrust.env` vertrauliche Schlüssel (`JWT_SECRET`, `PASSWORD_PEPPER`, ggf. `MSSQL_PASSWORD` oder API-Keys) enthält, gewährt der Installer ausschließlich `SYSTEM`, `Administratoren` und dem Dienstkonto `NT SERVICE\quixPosServer` Zugriff.
- **Manuelles Bearbeiten:** Starten Sie Ihren Texteditor (z. B. Editor/Notepad oder Windows Terminal/PowerShell) per **Rechtsklick → Als Administrator ausführen**, um die Datei zu öffnen und zu speichern. Für Netzwerk- und Passwort-Einstellungen können Sie alternativ die Dialoge **`Network Settings...`** und **`Password Auth Settings...`** im [Windows System-Tray-Monitor](/docs/windows-tray-app) verwenden.
- **Format- und Syntaxregeln:**
  - Eine Einstellung pro Zeile im Format `SCHLUESSEL=WERT`, Kommentare beginnen mit `#`.
  - **Vorwärtsschrägstriche (`/`) für Pfade verwenden** (z. B. `SQLITE_PATH=data/dash.db`, `STORAGE_DIR=data/storage`), um Escape-Probleme mit Backslashes zu vermeiden.
  - Relative Pfade beziehen sich stets auf den Datenordner (`--work-dir`, Standard `C:\ProgramData\quixPosServer`).
  - Werte mit Leerzeichen, `#` oder Sonderzeichen in einfache (`'...'`) oder doppelte (`"..."`) Anführungszeichen setzen; Zeilenumbrüche innerhalb von Werten sind unzulässig.
- **Wirksamwerden:** Änderungen an `dashrust.env` werden **erst nach einem Neustart des Dienstes** übernommen (`Restart Service` im Tray oder `quixPosServer.exe service restart`).

## Netzwerk, HTTPS, mDNS und Web-Oberfläche

| Variable | Windows-Standard | Beschreibung |
| --- | --- | --- |
| `HOST` | `0.0.0.0` | Listen-Schnittstelle: `0.0.0.0` (alle IPv4-Adapter im LAN), `127.0.0.1` (nur lokal) oder `[::]` (IPv6/IPv4) |
| `PORT` | `4208` | HTTP-Port für API, POS-Sync und eingebettetes QuixPOS Mgmt (`1`–`65535`) |
| `HTTPS_PORT` | `8443` | Selbstsignierter HTTPS-Port (`0`, `false`, `none` oder `disabled` schaltet HTTPS aus) |
| `HTTPS_KEY_PATH` | `certs/key.pem` | Pfad zum privaten TLS-Schlüssel im PEM-Format (wird bei Bedarf automatisch erzeugt) |
| `HTTPS_CERT_PATH` | `certs/cert.pem` | Pfad zum TLS-Zertifikat im PEM-Format (wird bei Bedarf automatisch erzeugt) |
| `MDNS_ENABLED` | `true` | Automatische mDNS-/Bonjour-Bekanntmachung im LAN aktivieren (`true`/`false`) |
| `MDNS_NAME` | `quixposserver` | mDNS-Instanzname (`<name>.local.` und `<name>._https._tcp.local.`) |
| `FRONTEND_URL` | `http://localhost:4209` *(im Template)* | URL für den Tray-Menüpunkt **`Open QuixPos`** (bei lesbarer `dashrust.env`) und Weiterleitungen; für lokales eingebettetes QuixPOS Mgmt am besten auf `http://127.0.0.1:4208` setzen oder leer lassen |
| `CORS_ORIGINS` | `http://localhost:5173,https://quixpos.com,https://app.quixpos.com` | Kommagetrennte zusätzliche erlaubte Browser-Origins (LAN-IPs und `localhost` sind automatisch erlaubt) |
| `BODY_LIMIT` | `100mb` | Maximale Größe für HTTP-Anfragen/Uploads (z. B. `100mb`, `250mb`) |

## Sicherheit und Anmeldung

| Variable | Windows-Standard | Beschreibung |
| --- | --- | --- |
| `JWT_SECRET` | *(vom Installer erzeugter 64-Hex-Zufallswert)* | Signaturschlüssel für Benutzer-Sitzungstokens (mind. 32 Zeichen empfohlen; wird bei Upgrades nie überschrieben) |
| `CREDENTIALS_ENCRYPTION_KEY` | *(leer — fällt auf `JWT_SECRET` zurück)* | Eigener 32-Byte-Schlüssel (64-Hex, Base64 oder Passphrase) für die AES-256-GCM-Verschlüsselung gespeicherter Zugangsdaten (z. B. FinTS-Banking-PINs, DHL- und Telegram-Zugangsdaten). Nach dem Setzen nicht nachträglich ändern! |
| `PASSWORD_AUTH_ENABLED` | `true` | Aktiviert die Anmeldung per E-Mail und Passwort |
| `PASSWORD_PEPPER` | *(vom Installer erzeugter 64-Hex-Zufallswert)* | Serverseitiger Zusatzschlüssel für alle Passwort-Hashes — **niemals im laufenden Betrieb ändern oder löschen** |
| `PASSWORD_AUTH_INITIAL_EMAIL` | *(leer / aus Setup)* | E-Mail-Adresse für das automatische Anlegen des ersten Admin-Kontos beim Start |
| `PASSWORD_AUTH_INITIAL_PASSWORD` | *(leer / aus Setup)* | Erstpasswort (8–1024 Zeichen); überschreibt kein bereits vorhandenes Benutzerpasswort und kann nach der Ersteinrichtung geleert werden |
| `GOOGLE_CLIENT_ID` | *(leer)* | Optionale Google OAuth Client-ID für **Mit Google anmelden** |
| `IMPLICIT_CREATE` | `false` | Nur für Google SSO: `true` erlaubt beliebigen Google-Konten die automatische Neuanlage ohne vorherige Einladung |

## Datenbank und Datenverzeichnisse

| Variable | Windows-Standard | Beschreibung |
| --- | --- | --- |
| `DB_PROVIDER` | `sqlite` | Datenbank-Backend: `sqlite` oder `mssql` (wird automatisch auf `mssql` gestellt, wenn `DB_PROVIDER` fehlt, aber `MSSQL_SERVER` gesetzt ist) |
| `SQLITE_PATH` | `data/dash.db` | Pfad zur SQLite-Datenbankdatei (oder `:memory:` für reine Tests) |
| `MSSQL_SERVER` | *(leer)* | Hostname oder IP des Microsoft SQL Servers |
| `MSSQL_PORT` | `1433` | TCP-Port des SQL Servers |
| `MSSQL_DATABASE` | *(leer)* | Datenbankname auf dem SQL Server |
| `MSSQL_USER` / `MSSQL_PASSWORD` | *(leer)* | SQL-Server-Anmeldedaten |
| `MSSQL_ENCRYPT` | `true` *(im Windows-Template)* | TLS-Verschlüsselung zur MSSQL-Instanz erzwingen (`true`/`false`) |
| `MSSQL_TRUST_SERVER_CERTIFICATE` | `false` | `true` akzeptiert selbstsignierte SQL-Server-Zertifikate im internen Netz |
| `STORAGE_DIR` | `data/storage` | Ablage für Artikelbilder, Belege und Anhänge |
| `VFS_ROOT_DIR` | `data/vfs` | Wurzelverzeichnis für den Datei-Arbeitsbereich (VFS), Skills und Applets |
| `BACKUP_DIR` | `data/backups` | Zielverzeichnis für automatische lokale Sicherungen und `pre-upgrade-*.db` |
| `UPLOAD_DIR` | `data/uploads` | Zwischenspeicher für fortsetzbare Datei-Uploads |

## Zeitzone und Protokollierung

| Variable | Windows-Standard | Beschreibung |
| --- | --- | --- |
| `TZ` | `Europe/Berlin` | Zeitzone für Zeitpläne (z. B. S3-Backup-Uhrzeit) und Datumsberechnungen (für strikte Docker-Parität optional `UTC`) |
| `LOG_LEVEL` | `info` *(im Windows-Template; Server-Fallback `debug`)* | Protokollstufe: `trace`, `debug`, `info`, `warn`, `error`, `fatal` oder `silent` |
| `LOG_FILE` | `logs/quixPosServer.log` | Zielpfad der rotierenden Protokolldatei (im Dienstbetrieb automatisch aktiv) |
| `LOG_MAX_BYTES` | `10485760` (10 MiB) | Maximale Dateigröße vor automatischer Rotation (Mindestwert `1024`) |
| `LOG_MAX_FILES` | `5` | Anzahl aufbewahrter rotierter Logdateien (`quixPosServer.1.log` bis `quixPosServer.5.log`) |
| `NO_COLOR` | `1` | Unterdrückt ANSI-Farbcodes in Protokollen (sinnvoll unter Windows-Diensten) |
| `V1_LOG_ENABLED` | `false` | `true` schreibt POS-Sync-Anfragen (`/api/v1`) mit maskierten Tokens in `V1_LOG_DIR` (Standard `logs/v1`) — nur temporär zur Diagnose aktivieren |
| `ERROR_LOG_DIR` | `logs/errors` | Verzeichnis für gesonderte Fehlerprotokolle |
| `CRASH_DUMP_DIR` | *(leer)* | Optionaler Ordner für Zeitstempel-Absturzberichte (`crash-*.log`) |

## Backups, Hintergrunddienste und optionale Integrationen

| Variable | Windows-Standard | Beschreibung |
| --- | --- | --- |
| `BACKUP_ENABLED` | `true` | Aktiviert automatische stündliche/tägliche/monatliche lokale Sicherungen |
| `BACKUP_INTERVAL_MS` | `3600000` (1 Stunde) | Prüf-/Sicherungsintervall in Millisekunden |
| `BACKUP_HOURLY_RETENTION` / `BACKUP_DAILY_RETENTION` | `50` / `50` | Maximale Anzahl stündlicher bzw. täglicher Backups (monatliche Backups bleiben unbegrenzt erhalten) |
| `S3_BACKUP_ENABLED` | `false` | Tägliche Off-Site-Sicherung auf Amazon S3 oder MinIO aktivieren (erfordert zusätzlich `S3_BACKUP_BUCKET`, `S3_BACKUP_ACCESS_KEY_ID`, `S3_BACKUP_SECRET_ACCESS_KEY`) |
| `S3_BACKUP_REGION` / `S3_BACKUP_PREFIX` / `S3_BACKUP_TIME` / `S3_BACKUP_ENDPOINT` | `eu-central-1` / `backups/` / `03:00` / *(leer)* | Zielregion, Objektpräfix, tägliche Uhrzeit (`HH:MM` gemäß `TZ`) und optionaler eigener Endpunkt für MinIO/S3-kompatible Speicher |
| `HEALTH_MONITOR_ENABLED` | `false` | Optionaler Latenz-Monitor für `/api/health/latency` (benötigt einen erreichbaren Redis-Server über `REDIS_HOST`/`REDIS_PORT`/`REDIS_URL`) |
| `SUBAGENT_SCHEDULE_ENABLED` | `true` | Führt geplante Assistenten-Timer in QuixPOS Mgmt aus |
| `MONTHLY_CREDIT_TOPUP_ENABLED` / `INITIAL_COMPANY_CREDITS` | `true` / `500` | Automatische monatliche Guthaben-Auffüllung und Startguthaben pro Unternehmen |
| `DEMO_MODE` | `false` | Nur für Testserver: legt bei neuen Unternehmen automatisch Demo-Beispieldaten an (im Produktivbetrieb `false` belassen) |
| `OPENROUTER_SERVICE_KEY` / `SERPER_API_KEY` / `TAVILY_API_KEY` | *(leer)* | Optionale API-Schlüssel für KI-Assistent, KI-Bildfunktionen und Websuche |
| `DHL_API_KEY` / `DHL_API_SECRET` / `DHL_ENV` | *(leer)* / `sandbox` | Optionale DHL-Paket-API-Konfiguration (`sandbox` oder `production`) |
| `FINTS_PRODUCT_ID` / `FINTS_PRODUCT_VERSION` | *(leer)* / `1.0` | Serverweite DK-Produkt-Registrierungsnummer und Produktversion für [Banking (FinTS 3.0)](/docs/banking-fints-konten) (kann pro Bankzugang überschrieben werden) |
| `FINTS_REQUEST_TIMEOUT_MS` / `FINTS_CHALLENGE_TTL_MS` | `30000` / `300000` | Zeitlimit für FinTS-Bankanfragen (Standard `30 s`) und Gültigkeitsdauer offener PSD2-TAN-Freigaben (Standard `5 min`) |

## Konfiguration sicher vor dem Neustart prüfen

Prüfen Sie manuelle Änderungen an `dashrust.env` immer zuerst risikofrei ohne Datenbankzugriff:

```powershell
& "C:\Program Files\quixPosServer\quixPosServer.exe" `
  --work-dir "C:\ProgramData\quixPosServer" `
  --env-file "C:\ProgramData\quixPosServer\dashrust.env" `
  --check-config
```

Die Prüfung meldet ungültige Bind-Adressen, fehlende MSSQL-Felder, fehlenden `PASSWORD_PEPPER`, Schreibrechtsprobleme auf dem SQLite-Ordner sowie Sicherheitswarnungen (etwa bei zu kurzem `JWT_SECRET`). Starten Sie erst bei `Config OK` den Dienst neu.

## Wichtige Regeln und typische Fehler

- **Backslashes in Pfaden vermeiden:** Schreiben Sie `BACKUP_DIR=D:/Backups/QuixPOS` statt `D:\Backups\QuixPOS`, da Backslashes in zitierten `.env`-Werten als Escape-Zeichen interpretiert werden können.
- **Änderungen zeigen keine Wirkung:** Nach dem Speichern von `dashrust.env` muss der Dienst zwingend neu gestartet werden. Prüfen Sie zudem, ob Sie wirklich `C:\ProgramData\quixPosServer\dashrust.env` bearbeitet haben und nicht versehentlich `dashrust.env.template`!
- **Schlüsselwechsel im laufenden Betrieb:** Ändern Sie `JWT_SECRET` (meldet alle Benutzer sofort ab und betrifft verschlüsselte Zugangsdaten, falls kein eigener `CREDENTIALS_ENCRYPTION_KEY` gesetzt ist), `CREDENTIALS_ENCRYPTION_KEY` oder `PASSWORD_PEPPER` niemals ohne klares Migrationskonzept.
- **Updates überschreiben Ihre Einstellungen nicht:** Bei MSI-Upgrades bleibt Ihre bestehende `dashrust.env` inklusive Secrets erhalten; nur fehlende Passwort-Auth-Standards (`PASSWORD_AUTH_ENABLED=true` und ein leerer `PASSWORD_PEPPER`) werden ergänzt.

## Verwandte Themen

- [Windows System-Tray-Monitor (quixPosServer-tray.exe)](/docs/windows-tray-app) — komfortables Ändern von Netzwerk- und Passwort-Parametern mit automatischer UAC-Erhöhung
- [Netzwerk, HTTP/HTTPS-Ports, mDNS, Windows-Firewall und Reverse Proxy](/docs/netzwerk-https-mdns-und-firewall) — Details zu `HOST`, `PORT`, `HTTPS_PORT`, mDNS und CORS
- [Anmeldung, initiales Admin-Konto und Passwort-Authentifizierung](/docs/anmeldung-und-passwort-auth) — Zusammenspiel von `PASSWORD_PEPPER`, `JWT_SECRET`, initialem Admin und Google SSO
- [Datenbank-Betrieb: SQLite (Standard), MSSQL und Windows-Defender-Ausnahmen](/docs/datenbank-sqlite-und-mssql) — vollständige SQLite- und MSSQL-Parameter
- [Updates, Vorab-Backups, Deinstallation, Rollback und Datenübernahme](/docs/updates-backups-und-rollback) — Sicherungsstufen, S3-Backups und Übernahme der Geheimschlüssel bei Serverumzug
- [Windows-Dienst, Befehlszeile (CLI), Protokolle und Ereignisanzeige](/docs/windows-dienst-cli-und-diagnose) — `--check-config`, Log-Rotation und Diagnose
- [Versandarten (Carriers), Pakete und DHL-Anbindung](/docs/versandarten-und-dhl) — Verwendung der DHL-Konfiguration in QuixPOS Mgmt
