---
id: datenbank-sqlite-und-mssql
title: Datenbank-Betrieb: SQLite (Standard), MSSQL und Windows-Defender-Ausnahmen
description: quixPosServer unterstützt unter Windows zwei vollwertige Datenbank-Backends: das vorinstallierte SQLite (empfohlener Standard ohne Zusatzsoftware) und…
---

# Datenbank-Betrieb: SQLite (Standard), MSSQL und Windows-Defender-Ausnahmen

[badge:Windows-Server (quixPosServer):default]

> [!NOTE]
> `quixPosServer` unterstützt unter Windows zwei vollwertige Datenbank-Backends: das vorinstallierte **SQLite** (empfohlener Standard ohne Zusatzsoftware) und **Microsoft SQL Server (MSSQL)** für bestehende SQL-Server-Infrastrukturen. Dieses Dokument vergleicht beide Optionen, erklärt den SQLite-WAL-Betrieb samt sauberem Checkpoint beim Stoppen, zeigt die wichtigen Windows-Defender-Ausnahmen gegen Dateisperren und führt Schritt für Schritt durch die Einrichtung von MSSQL inklusive TCP/IP, TLS und Dienstabhängigkeit.

## Entscheidungshilfe: SQLite vs. Microsoft SQL Server

| Kriterium | SQLite (Standard) | Microsoft SQL Server (MSSQL) |
| --- | --- | --- |
| **Zusatzsoftware** | Keine — direkt in `quixPosServer.exe` integriert | Laufende SQL-Server-Instanz (lokal oder im Netzwerk) erforderlich |
| **Empfohlen für** | Einzel- und Mehrkassen-Filialen, einfache Wartung, maximale Portabilität | Betriebe mit bestehender SQL-Server-Landschaft, zentraler DBA-Verwaltung und SQL-Backup-Jobs |
| **Speicherort der Datenbank** | Lokale Datei `C:\ProgramData\quixPosServer\data\dash.db` | Datenbank auf dem konfigurierten MSSQL-Server (Standardport `1433`) |
| **Eingebautes automatisches DB-Backup** | Ja (`VACUUM INTO`, stündlich/täglich/monatlich + `pre-upgrade-*.db`) | **Nein** — eingebaute Backups sichern bei MSSQL nur `storage` und `vfs`; DB-Backup erfolgt über SQL Server! |
| **Dateianhänge & VFS** | Liegen in `data\storage\` und `data\vfs\` | Liegen ebenfalls lokal in `data\storage\` und `data\vfs\` (müssen zusätzlich zur MSSQL-DB gesichert werden) |
| **Umzug Windows ↔ Linux/Docker** | Direkt per Dateikopie (`dash.db`, `storage\`, `vfs\`) | Gleiches Datenbankschema (`v46`) auf beiden Systemen |

## SQLite-Betrieb (Standard)

In der Standardkonfiguration (`DB_PROVIDER=sqlite`, `SQLITE_PATH=data/dash.db`) verwaltet `quixPosServer` die Datenbank automatisch für hohe Stabilität und Parallelität im Kassenbetrieb:

- **WAL-Modus & Parallelität:** Der Server öffnet `dash.db` im Write-Ahead-Logging-Modus (`journal_mode = WAL`, `synchronous = NORMAL`, `foreign_keys = ON`, `busy_timeout = 5000` ms) mit einer serialisierten Schreibverbindung und bis zu 4 parallelen Leseverbindungen. Im Betrieb sehen Sie daher neben `dash.db` auch die Begleitdateien `dash.db-wal` und `dash.db-shm` — löschen Sie diese Dateien niemals manuell!
- **Sauberer Abschluss beim Stoppen:** Wenn der Dienst regulär beendet wird (über **`Stop Service`** im Tray, `service stop` oder beim Windows-Herunterfahren), führt der Server automatisch `PRAGMA wal_checkpoint(TRUNCATE)` aus. Dadurch werden alle ausstehenden Änderungen vollständig in `dash.db` zusammengeführt.
- **Kein Netzlaufwerk verwenden:** Speichern Sie `dash.db` stets auf einer **lokalen SSD/Festplatte** des Windows-Servers (Standard `C:\ProgramData\quixPosServer\data\dash.db`), niemals auf einer SMB-/NAS-Freigabe oder einem synchronisierten Cloud-Ordner (OneDrive/Dropbox).
- **Optimiertes Schema & automatische Migrationen (`v43`–`v46`):** Ab Datenbankschema `v43` legt `quixPosServer` sowohl auf SQLite als auch auf MSSQL automatisch zusätzliche Fremdschlüssel- und Verbundindizes (über 25 Indizes für Artikel, Kategorien, Bestände, Aufträge, Lieferungen und Auswertungen) an, sodass Listen, Filter und Berichte auch bei großen Datenbeständen dauerhaft reaktionsschnell bleiben. Schema **`v44`** ergänzt die Tabelle `companyfints` für verschlüsselt gespeicherte [FinTS 3.0 Bankzugänge](/docs/banking-fints-konten), Schema **`v45`** erweitert sie um `companyfintsaccount` (erkannte Bankkonten samt Salden & Sync-Status) sowie `fintstransaction` (synchronisierte CAMT.052-/MT940-Bankumsätze mit Zahlungsabgleich), und Schema **`v46`** ergänzt `manifestarticle.note` für rein interne Positionsnotizen (nicht auf PDFs gedruckt) über alle Belegarten hinweg.

## Windows-Defender-Ausnahmen (dringend empfohlen)

Der Echtzeitschutz von Microsoft Defender (oder Drittanbieter-Virenscannern) prüft häufig geänderte Datenbank-, WAL-, VFS- und Protokolldateien bei jedem Schreibzugriff. Das kann die Kassen- und Upload-Geschwindigkeit spürbar bremsen und unter Last vorübergehende Dateisperren verursachen.

Richten Sie daher Ausschlüsse für diese **drei exakten Pfade** ein:

1. `C:\ProgramData\quixPosServer\data\` *(Ordner)*
2. `C:\ProgramData\quixPosServer\logs\` *(Ordner)*
3. `C:\Program Files\quixPosServer\quixPosServer.exe` *(Prozess / Datei)*

### Einrichtung über PowerShell (als Administrator — schnellster Weg)

```powershell
Add-MpPreference -ExclusionPath "C:\ProgramData\quixPosServer\data"
Add-MpPreference -ExclusionPath "C:\ProgramData\quixPosServer\logs"
Add-MpPreference -ExclusionProcess "C:\Program Files\quixPosServer\quixPosServer.exe"
```

### Einrichtung über die Windows-Oberfläche

1. Öffnen Sie **Windows-Sicherheit → Viren- & Bedrohungsschutz → Einstellungen für Viren- & Bedrohungsschutz → Einstellungen verwalten**.
2. Scrollen Sie zu **Ausschlüsse** und klicken Sie auf **Ausschlüsse hinzufügen oder entfernen**.
3. Fügen Sie über **Ausschluss hinzufügen → Ordner** die Pfade `C:\ProgramData\quixPosServer\data` und `C:\ProgramData\quixPosServer\logs` sowie über **Prozess** bzw. **Datei** `C:\Program Files\quixPosServer\quixPosServer.exe` hinzu.

> [!NOTE]
> **Hinweis bei abweichenden Pfaden:** Haben Sie bei der Installation einen eigenen `INSTALLFOLDER` oder `DATAFOLDER` gewählt, verwenden Sie entsprechend Ihre benutzerdefinierten Pfade.

## Microsoft SQL Server (MSSQL) einrichten

Wenn Sie `quixPosServer` mit Microsoft SQL Server betreiben möchten, gehen Sie in dieser Reihenfolge vor:

### Schritt 1: SQL Server vorbereiten

1. Öffnen Sie den **SQL Server Configuration Manager** → **SQL Server-Netzwerkkonfiguration → Protokolle für MSSQLSERVER** (bzw. Ihre benannte Instanz).
2. Aktivieren Sie das Protokoll **TCP/IP** und prüfen Sie in den **Eigenschaften → IP-Adressen → IPAll**, dass **TCP-Port** auf `1433` steht (oder notieren Sie Ihren abweichenden Port). Starten Sie den SQL-Server-Dienst danach neu.
3. Aktivieren Sie die **SQL Server- und Windows-Authentifizierungsmodus** (gemischter Modus) und legen Sie ein SQL-Login (z. B. `quixpos_svc`) sowie die Zieldatenbank (z. B. `quixpos`) mit `db_owner`-Rechten für dieses Login an.
   - *Hinweis:* Ist die Zieldatenbank noch nicht vorhanden und besitzt der konfigurierte SQL-Benutzer das Recht zum Anlegen von Datenbanken auf `master`, erstellt `quixPosServer` die Datenbank beim ersten Start selbstständig und aktiviert `READ_COMMITTED_SNAPSHOT ON`. Im Unternehmensbetrieb empfiehlt es sich, Datenbank und `READ_COMMITTED_SNAPSHOT ON` gezielt vorab anzulegen.

### Schritt 2: Verbindung in `dashrust.env` eintragen

Öffnen Sie `C:\ProgramData\quixPosServer\dashrust.env` als Administrator (oder übergeben Sie die Werte bereits bei der [unbeaufsichtigten MSI-Installation](/docs/unbeaufsichtigte-installation-msiexec)) und setzen Sie:

```ini
DB_PROVIDER=mssql
MSSQL_SERVER=127.0.0.1
MSSQL_PORT=1433
MSSQL_DATABASE=quixpos
MSSQL_USER=quixpos_svc
MSSQL_PASSWORD='IhrStarkesSqlPasswort'
MSSQL_ENCRYPT=true
MSSQL_TRUST_SERVER_CERTIFICATE=false
```

- **TLS-Zertifikat:** Bei einem lokal installierten SQL Server mit selbstsigniertem Standardzertifikat setzen Sie `MSSQL_TRUST_SERVER_CERTIFICATE=true`, falls die Verbindung sonst wegen des Zertifikats abgelehnt wird. In produktiven Netzwerken mit eigener CA belassen Sie `MSSQL_TRUST_SERVER_CERTIFICATE=false`.
- **Automatische Schema-Anlage & Deadlock-Schutz:** Beim ersten Start legt `quixPosServer` alle Tabellen und Migrationen automatisch an und wiederholt bei seltenen SQL-Server-Deadlocks (Fehler `1205`) Abfragen automatisch bis zu dreimal mit kurzer Verzögerung.

### Schritt 3: Dienstabhängigkeit auf MSSQL setzen (bei lokalem SQL Server)

Läuft der SQL Server auf demselben Windows-Rechner, sollte `quixPosServer` beim Windows-Neustart erst starten, nachdem SQL Server bereit ist:

- **Bei der MSI-Installation:** Kontrollkästchen **Vor dem Start auf MSSQLSERVER-Dienst warten** anhaken (bzw. `DEPENDS_ON_MSSQL=1` bei `msiexec`).
- **Nachträglich per Administrator-PowerShell:**
  ```powershell
  sc.exe config quixPosServer depend= MSSQLSERVER
  ```
  *(Für SQL Server Express oder benannte Instanzen passen Sie den Dienstnamen entsprechend an, z. B. `MSSQL$SQLEXPRESS`.)*

![MSI-Konfigurationsdialog mit ausgewählter Datenbank „Microsoft SQL Server“ und aktivierter Dienstabhängigkeit „Vor dem Start auf MSSQLSERVER-Dienst warten“](/docs/images/kb/windows/msi-05-config-mssql.avif)

### Schritt 4: Prüfen und Dienst neu starten

Validieren Sie die Konfiguration mit `--check-config` und starten Sie den Dienst anschließend über **`Restart Service`** (Tray) oder `quixPosServer.exe service restart` neu.

## Wichtige Regeln und typische Fehler

- **SQLite-Datei nie im laufenden Betrieb einfach kopieren:** Ein einfaches Kopieren von `dash.db` ohne die zugehörigen `-wal`-Daten während aktiver Schreibvorgänge kann eine unvollständige Datenbank erzeugen. Stoppen Sie vorher immer den Dienst (`Stop Service`) oder erstellen Sie ein konsistentes Online-Backup mit `quixPosServer.exe service pre-upgrade-backup`.
- **Fehlende MSSQL-Backups im QuixPOS-Backup-Dienst:** Bei `DB_PROVIDER=mssql` protokolliert der eingebaute Backup-Dienst die Warnung `MSSQL database backup is not implemented; skipping database backup.` — die automatischen Sicherungen enthalten dann nur `storage.tar` und `vfs.tar.gz`, **nicht** die Datenbank! Richten Sie unbedingt eigene SQL-Server-Wartungspläne/Backups für die MSSQL-Datenbank ein.
- **MSSQL-Verbindungsfehler beim Start (`Connection refused` / Timeout):** Meist ist TCP/IP im SQL Server Configuration Manager noch deaktiviert, SQL Server nutzt dynamische Ports statt fest `1433` oder die Windows-Firewall blockiert Port `1433` bei entferntem SQL Server.
- **MSSQL-TLS-Fehler (Zertifikat nicht vertrauenswürdig):** Prüfen Sie `MSSQL_ENCRYPT` und setzen Sie für lokale selbstsignierte SQL-Server-Zertifikate vorübergehend `MSSQL_TRUST_SERVER_CERTIFICATE=true`.
- **`DB_PROVIDER=mssql requires MSSQL_SERVER / MSSQL_DATABASE / MSSQL_USER / MSSQL_PASSWORD`:** Mindestens eines der vier Pflichtfelder fehlt in `dashrust.env` — `--check-config` zeigt die fehlenden Schlüssel sofort an.

## Verwandte Themen

- [Konfigurationsdatei dashrust.env und wichtige Server-Parameter](/docs/konfiguration-dashrust-env) — Übersicht aller SQLite- und MSSQL-Parameter
- [Unbeaufsichtigte Windows-Installation per msiexec](/docs/unbeaufsichtigte-installation-msiexec) — direkte MSSQL-Erstinstallation mit `DEPENDS_ON_MSSQL=1`
- [Updates, Vorab-Backups, Deinstallation, Rollback und Datenübernahme](/docs/updates-backups-und-rollback) — konsistente Backups, `pre-upgrade-*.db` und Umzug zwischen Servern
- [Windows-Dienst, Befehlszeile (CLI), Protokolle und Ereignisanzeige](/docs/windows-dienst-cli-und-diagnose) — Konfigurationsprüfung (`--check-config`) und Dienstabhängigkeiten
- [Server-Backups, VFS-Wiederherstellung, Import/Export und Systemgesundheit](/docs/backups-import-export-und-vfs) — Backup-Status und VFS-Wiederherstellung direkt in QuixPOS Mgmt
- [Fehlerbehebung: Windows-Dienst startet nicht, Ports, Firewall und MSSQL](/docs/windows-server-start-und-netzwerk) — Diagnose bei SQLite-Sperren und MSSQL-Verbindungsfehlern
