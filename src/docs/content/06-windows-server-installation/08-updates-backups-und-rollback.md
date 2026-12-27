---
id: updates-backups-und-rollback
title: Updates, Vorab-Backups, Deinstallation, Rollback und Datenübernahme
description: Der QuixPOS Windows-Server schützt Ihre Daten bei laufendem Betrieb, Updates und Deinstallation mehrstufig: automatische lokale Generationen-Backups…
---

# Updates, Vorab-Backups, Deinstallation, Rollback und Datenübernahme

[badge:Windows-Server (quixPosServer):default] [badge:QuixPOS Mgmt:default]

> [!NOTE]
> Der QuixPOS Windows-Server schützt Ihre Daten bei laufendem Betrieb, Updates und Deinstallation mehrstufig: automatische lokale Generationen-Backups (`hourly`, `daily`, `monthly`), ein automatisches SQLite-Vorab-Backup (`pre-upgrade-*.db`) vor jedem MSI-Upgrade, vollständiger Erhalt von `C:\ProgramData\quixPosServer\` bei Updates und Deinstallation sowie ein sauberer Rollback- und Umzugspfad zwischen Windows- und Linux-/Docker-Servern.

## Automatische Backups im laufenden Betrieb

In der Windows-Standardkonfiguration ist der lokale Backup-Dienst automatisch aktiviert (`BACKUP_ENABLED=true`, Zielordner `C:\ProgramData\quixPosServer\data\backups\`):

- **Inhalt jedes Snapshots:** Jede Sicherung enthält ein konsistentes Abbild der SQLite-Datenbank (`dash.db` via `VACUUM INTO`), alle Artikelbilder und Anhänge (`storage.tar`), den Datei-Arbeitsbereich (`vfs.tar.gz`) sowie eine `manifest.json`.
- **Dreistufige Aufbewahrung:**

| Sicherungsstufe | Unterordner | Auslösung & Aufbewahrung |
| --- | --- | --- |
| **Stündlich** | `data\backups\hourly\` | Standardmäßig jede Stunde (`BACKUP_INTERVAL_MS=3600000`); es werden bis zu **50** Sicherungen behalten (`BACKUP_HOURLY_RETENTION=50`) |
| **Täglich** | `data\backups\daily\` | Erste Sicherung jedes Tages wird automatisch übernommen; bis zu **50** Tage (`BACKUP_DAILY_RETENTION=50`) |
| **Monatlich** | `data\backups\monthly\` | Erste Sicherung jedes Monats wird **dauerhaft (unbegrenzt)** aufbewahrt |

- **Off-Site-Sicherung auf Amazon S3 / MinIO:** Optional lädt der Server einmal täglich (Standard `03:00` Uhr gemäß `TZ`) komprimierte Sicherungen in einen S3-Bucket hoch (`S3_BACKUP_ENABLED=true`). Dafür genügen reine Schreibrechte (`PutObject`, keine Löschrechte nötig).
- **Wiederherstellung einzelner VFS-Dateien:** Über QuixPOS Mgmt unter **Einstellungen → Backups** können Administratoren vorhandene Sicherungen einsehen und einzelne VFS-Dateien direkt wiederherstellen (siehe [Server-Backups, VFS-Wiederherstellung, Import/Export und Systemgesundheit](/docs/backups-import-export-und-vfs)).
- **Hinweis bei MSSQL:** Bei `DB_PROVIDER=mssql` enthalten die lokalen Backups nur `storage.tar` und `vfs.tar.gz` — die MSSQL-Datenbank muss separat im SQL Server gesichert werden.

![QuixPOS Mgmt → Einstellungen → Backups: aktiver SQLite-Backup-Dienst mit stündlichen, täglichen und monatlichen Snapshots inklusive VFS-Dateigröße](/docs/images/kb/mgmt/kb-extra/settings-backups-active.avif)

## MSI-Updates (Upgrade auf eine neue Version)

Für ein Update laden Sie das neue MSI-Paket (z. B. `quixPosServer-v0.2.0-x64.msi`) herunter und führen es grafisch per Doppelklick oder unbeaufsichtigt über `msiexec /i ... /qn` aus. Auch eine Reparatur- oder Neuinstallation derselben Version ist ohne vorherige Deinstallation möglich.

Der Installer führt bei einem Upgrade automatisch diese sechs Schutzschritte aus:

1. **Tray-Monitor sauber schließen:** `quixPosServer-tray.exe` wird kontrolliert beendet, damit während des Austauschs der Programmdateien kein Windows-Neustart erforderlich ist.
2. **Automatisches Vorab-Backup (`pre-upgrade-*.db`):** Bei einem erkannten Upgrade führt der Installer noch vor dem Stoppen des Dienstes `quixPosServer.exe service pre-upgrade-backup` aus. Bei SQLite entsteht per `VACUUM INTO` ein vollständiger, in sich geschlossener Snapshot unter `C:\ProgramData\quixPosServer\data\backups\pre-upgrade-YYYYMMDDTHHMMSSZ.db` (bei MSSQL wird dieser Schritt automatisch übersprungen).
3. **Geordneter Dienststopp:** Der Windows-Dienst `quixPosServer` wird gestoppt und schreibt dabei ausstehende SQLite-WAL-Daten per `PRAGMA wal_checkpoint(TRUNCATE)` sauber in `dash.db`.
4. **Austausch der Programmdateien:** Nur `C:\Program Files\quixPosServer\` wird aktualisiert; der gesamte Datenordner `C:\ProgramData\quixPosServer\` bleibt unberührt.
5. **Schutz der `dashrust.env`:** Bestehende Einstellungen, `JWT_SECRET` und ein gesetzter `PASSWORD_PEPPER` werden **nicht überschrieben**. Der Installer stellt lediglich sicher, dass `PASSWORD_AUTH_ENABLED=true` und ein `PASSWORD_PEPPER` vorhanden sind.
6. **Automatischer Neustart:** Der Dienst startet wieder und führt eventuelle Datenbank-Schema-Migrationen selbstständig aus.

### Manuelles Vorab-Backup jederzeit erstellen

Vor größeren eigenen Wartungsarbeiten können Sie denselben konsistenten SQLite-Snapshot jederzeit manuell (als Administrator) auslösen:

```powershell
& "C:\Program Files\quixPosServer\quixPosServer.exe" service pre-upgrade-backup `
  --work-dir "C:\ProgramData\quixPosServer" `
  --env-file "C:\ProgramData\quixPosServer\dashrust.env"
```

Mit `--out "D:\Sicherung\quixpos-manuell.db"` bestimmen Sie bei Bedarf eine eigene Zieldatei.

## Deinstallation

Sie deinstallieren **QuixPOS Server** über **Windows-Einstellungen → Apps → Installierte Apps → QuixPOS Server → Deinstallieren** oder per Befehlszeile (`msiexec /x quixPosServer-v0.1.0-x64.msi /qn`).

- **Was entfernt wird:** Windows-Dienst `quixPosServer`, Programmdateien unter `C:\Program Files\quixPosServer\`, Tray-Monitor inkl. Autostart und Startmenü-Verknüpfung sowie die vom MSI angelegten Firewallregeln.
- **Was bewusst erhalten bleibt:** Der gesamte Ordner `C:\ProgramData\quixPosServer\` (mit `dashrust.env`, `data\dash.db`, `data\storage\`, `data\vfs\`, `data\backups\`, `certs\` und `logs\`) wird **nicht gelöscht**. So bleiben Ihre Geschäfts- und Kassendaten auch bei einem Rollback oder einer Neuinstallation sicher erhalten. Möchten Sie alle Daten endgültig entfernen, sichern Sie den Ordner zuerst extern und löschen ihn anschließend manuell.

## Rollback auf eine vorherige Version

Ein direktes Starten einer älteren `.msi`-Datei über eine neuere Installation blockiert Windows Installer mit der Meldung *„Eine neuere Version von QuixPOS Server ist bereits installiert.“* Gehen Sie für ein Rollback daher so vor:

1. **Neuere Version deinstallieren:** Deinstallieren Sie die aktuelle Version über Apps oder `msiexec /x` (alle Daten unter `C:\ProgramData\quixPosServer\` bleiben erhalten).
2. **Vorherige MSI-Version installieren:** Installieren Sie das vorherige MSI-Paket. Ihre vorhandene `dashrust.env` wird automatisch weiterverwendet.
3. **Falls die neuere Version das Datenbankschema geändert hat (SQLite):**
   - Stoppen Sie den Dienst über **`Stop Service`** im Tray oder `quixPosServer.exe service stop`.
   - Verschieben Sie die aktuelle `C:\ProgramData\quixPosServer\data\dash.db` sowie eventuell vorhandene `dash.db-wal` und `dash.db-shm` in einen Sicherungsordner.
   - Kopieren Sie die vor dem Update erstellte Datei `C:\ProgramData\quixPosServer\data\backups\pre-upgrade-<Zeitstempel>.db` nach `C:\ProgramData\quixPosServer\data\dash.db`.
   - Starten Sie den Dienst wieder (`Start Service`) und prüfen Sie Status und Anmeldung in QuixPOS Mgmt.

## Datenübernahme und Serverumzug (Windows ↔ Windows und Linux/Docker ↔ Windows)

Die Datenbankdatei `dash.db`, der Medienordner `data\storage\` und der Datei-Arbeitsbereich `data\vfs\` sind vollständig austauschbar zwischen Windows-Installationen und Linux-/Docker-Deployments von `quixPosServer`.

Gehen Sie für einen sauberen Umzug exakt in dieser Reihenfolge vor:

1. **Quell-Server geordnet stoppen:** Stoppen Sie den laufenden Dienst sauber (**`Stop Service`** unter Windows bzw. reguläres `SIGTERM` unter Linux/Docker — niemals hart über Task-Manager/`SIGKILL` abbrechen!). Beim geordneten Stopp führt SQLite `PRAGMA wal_checkpoint(TRUNCATE)` aus, sodass alle Daten vollständig in `dash.db` stehen.
2. **Datenordner übertragen:** Kopieren Sie auf den Ziel-Windows-Server (bei dort ebenfalls gestopptem Dienst):
   - `data\dash.db` (stellen Sie sicher, dass auf dem Ziel keine veralteten `dash.db-wal` / `dash.db-shm` zurückbleiben!)
   - `data\storage\`
   - `data\vfs\`
   - Optional `certs\cert.pem` und `certs\key.pem`, wenn gekoppelte Android-Kassen den bisherigen Zertifikats-Fingerabdruck nahtlos weiterverwenden sollen.
3. **Kryptografische Schlüssel aus der Quell-Konfiguration übernehmen (entscheidend!):** Übertragen Sie diese Schlüssel aus der alten Konfiguration in die neue `C:\ProgramData\quixPosServer\dashrust.env`:
   - `PASSWORD_PEPPER` — **zwingend**, sonst funktionieren bestehende Benutzerpasswörter auf dem neuen Server nicht!
   - `JWT_SECRET` — wichtig für verschlüsselte Zugangsdaten (wenn kein eigener `CREDENTIALS_ENCRYPTION_KEY` gesetzt ist).
   - `CREDENTIALS_ENCRYPTION_KEY` — **zwingend**, falls gesetzt, damit gespeicherte DHL- und Telegram-Zugangsdaten weiter entschlüsselbar bleiben.
4. **Konfiguration prüfen und Zieldienst starten:** Führen Sie `--check-config` aus, starten Sie den Dienst (`Start Service`), prüfen Sie das grüne Tray-Symbol (`Running`), melden Sie sich in QuixPOS Mgmt an und verifizieren Sie Artikelbestand, Bilder und POS-Synchronisation.

Ergänzend zum vollständigen Dateisystem-Umzug können Sie einen einzelnen Mandantenbestand (Kategorien, Artikel, Varianten, Marken, Pfand und Bilder) auch direkt über **QuixPOS Mgmt → Einstellungen → Import/Export** als ZIP-Archiv exportieren und auf einem Zielserver wieder importieren.

![QuixPOS Mgmt → Einstellungen → Import/Export: mandantenbezogener Katalog-Export und -Import als ZIP-Archiv](/docs/images/kb/mgmt/02-settings-dialog/settings-import-export.avif)

## Wichtige Regeln und typische Fehler

- **Niemals zwei Server gleichzeitig auf derselben Datenbank betreiben:** Betreiben Sie niemals einen alten und einen neuen Server parallel auf derselben `dash.db` oder demselben Produktiv-Mandanten — Live-Ereignisse (SSE), Kundendisplay-Zustand und Benutzer-Caches liegen im Arbeitsspeicher des jeweiligen Prozesses.
- **Alte `-wal`-/`-shm`-Dateien nach Dateikopie entfernen:** Wenn Sie `dash.db` beim Rollback oder Umzug austauschen, entfernen Sie immer eventuell noch vorhandene alte `dash.db-wal`- und `dash.db-shm`-Dateien, bevor Sie den Dienst wieder starten, damit SQLite keine veralteten WAL-Reste einspielt.
- **Passwörter nach Umzug ungültig:** Fast immer wurde vergessen, `PASSWORD_PEPPER` aus der alten `dashrust.env` zu übernehmen. Tragen Sie den ursprünglichen `PASSWORD_PEPPER` ein und starten Sie den Dienst neu (oder setzen Sie Passwörter per `--set-user-password` neu).
- **Externe Sicherung nicht vergessen:** Lokale Backups unter `C:\ProgramData\quixPosServer\data\backups\` liegen auf demselben Datenträger wie die Live-Daten. Aktivieren Sie zusätzlich S3-Backups (`S3_BACKUP_ENABLED=true`) oder sichern Sie `C:\ProgramData\quixPosServer\` regelmäßig auf ein externes Medium.

## Verwandte Themen

- [Systemvoraussetzungen und grafische MSI-Installation unter Windows](/docs/systemvoraussetzungen-und-installation) — was bei Installation und Upgrade eingerichtet wird
- [Unbeaufsichtigte Windows-Installation per msiexec](/docs/unbeaufsichtigte-installation-msiexec) — unbeaufsichtigte Upgrades, `APPLY_NETWORK` und Deinstallation
- [Datenbank-Betrieb: SQLite (Standard), MSSQL und Windows-Defender-Ausnahmen](/docs/datenbank-sqlite-und-mssql) — SQLite-WAL-Verhalten und eigene Backup-Pflicht bei MSSQL
- [Konfigurationsdatei dashrust.env und wichtige Server-Parameter](/docs/konfiguration-dashrust-env) — `BACKUP_*`, `S3_BACKUP_*`, `PASSWORD_PEPPER` und `CREDENTIALS_ENCRYPTION_KEY`
- [Server-Backups, VFS-Wiederherstellung, Import/Export und Systemgesundheit](/docs/backups-import-export-und-vfs) — Backups in QuixPOS Mgmt einsehen und VFS-Dateien wiederherstellen
- [Betriebsmodi: Eingebetteter Android-Server vs. separater Windows-Server](/docs/betriebsmodi-lokal-vs-windows) — Architekturwechsel zwischen Android- und Windows-Server
