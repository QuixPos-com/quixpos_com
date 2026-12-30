---
id: backups-import-export-und-vfs
title: Server-Backups, VFS-Wiederherstellung, Import/Export und Systemgesundheit
description: Dieses Dokument beschreibt die Wartungs- und Datensicherungs-Tabs im Einstellungen-Dialog von QuixPOS Mgmt: die dreistufigen automatischen Server-Backups…
---

# Server-Backups, VFS-Wiederherstellung, Import/Export und Systemgesundheit

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument beschreibt die Wartungs- und Datensicherungs-Tabs im Einstellungen-Dialog von QuixPOS Mgmt: die dreistufigen automatischen Server-Backups samt gezielter VFS-Dateiwiederherstellung (**Backups**), den Mandanten-ZIP-Export und fortsetzbaren Chunk-ZIP-Import (**Import/Export**) sowie die Systemüberwachung (**Gesundheit**).

## 1. Automatische Server-Backups & VFS-Wiederherstellung (`Einstellungen → Backups`)

Dieser Tab ist **ausschließlich für Administratoren** sichtbar (und im VHost-Betrieb ausgeblendet):

- **Dreistufige Sicherung (`Stündlich`, `Täglich`, `Monatlich`):**
  - Auf dem **Windows-Server** ist `BACKUP_ENABLED=true` standardmäßig aktiviert; beim **eingebetteten Android-Server** sind automatische Server-Backups standardmäßig deaktiviert (nutzen Sie dort die [Android-E-Mail-/S3-Backups](/docs/email-und-s3-backups) oder den manuellen Mandanten-Export).
  - Bei **SQLite** erstellt der Server atomare Datenbank-Snapshots (`VACUUM INTO`) sowie gepackte **VFS-Archive**; bei **MSSQL** werden nur VFS-Archive gesichert (die MSSQL-Datenbank sichern Sie über SQL Server selbst).
  - Optional lädt der Server Sicherungen zusätzlich verschlüsselt per S3-Upload auf einen externen Speicher (Put-only AWS SigV4, konfiguriert über `S3_BACKUP_*` in `dashrust.env`).
- **Einzelne VFS-Dateien wiederherstellen:**
  - Klappen Sie im Tab **Backups** einen beliebigen stündlichen, täglichen oder monatlichen Sicherungsstand auf, um die enthaltenen Dateien Ihres [VFS-Arbeitsbereichs](/docs/ki-assistent-webchat-und-vfs) (z. B. versehentlich überschriebene Skills, Applets oder Dokumente) zu durchsuchen.
  - Per Klick stellen Sie einzelne Dateien sicher aus dem Archiv wieder her (geschützte Systempfade und Symlink-Ausbrüche werden vom Server automatisch abgewiesen).

![Einstellungen → Backups: Aktiver Sicherungsdienst (SQLite) mit stündlichen, täglichen und monatlichen Snapshots sowie VFS-Archiven](/docs/images/kb/mgmt/kb-extra/settings-backups-active.avif)

## 2. Mandanten-Import, Mandanten-Export und Unternehmen löschen (`Einstellungen → Import/Export`)

Alle Aktionen im Tab **Import/Export** sind **Administratoren** vorbehalten:

![Einstellungen → Import/Export für Mandanten-ZIP-Export, fortsetzbaren Chunk-Upload und Unternehmen löschen](/docs/images/kb/mgmt/02-settings-dialog/settings-import-export.avif)

### Mandanten-Export (ZIP-Archiv)
- Exportiert das aktuelle Unternehmen — einschließlich **Kategorien**, **Marken**, **Artikel** und **Bilder** — mit Live-Fortschrittsanzeige (inkl. Dateigröße, Übertragungsrate und Restzeit) als vollständiges **ZIP-Archiv** auf Ihren Rechner.
- Der Download lässt sich bei Bedarf jederzeit abbrechen.

### Mandanten-Import (fortsetzbarer Chunk-Upload)
- Laden Sie ein zuvor exportiertes **`.zip`**-Archiv hoch, um ein Unternehmen wiederherzustellen oder Daten von einem anderen QuixPOS-Server (z. B. beim Umzug zwischen eingebettetem Android-Server und Windows-Server) zu übernehmen.
- **Pausieren & Fortsetzen:** Große Archive werden in Blöcken (Chunks) übertragen. Ein unterbrochener Upload kann jederzeit **pausiert**, **fortgesetzt** (offene Upload-Sitzungen werden beim erneuten Öffnen angezeigt) oder **verworfen** werden.
- **Live-Importfortschritt:** Nach der Übertragung verarbeitet der Server das Archiv schrittweise und zeigt Live-Zähler für **Kategorien**, **Artikel**, **Medien** (inkl. Bildvorschau) und **Belege** an.

### Unternehmen löschen
- Im unteren Bereich können Administratoren das aktuell gewählte Unternehmen nach expliziter Sicherheitsbestätigung vollständig löschen. **Achtung:** Erstellen Sie zuvor unbedingt einen ZIP-Export oder ein vollständiges Server-Backup!

## 3. Systemgesundheit (`Einstellungen → Gesundheit`)

- Der Tab **Gesundheit** ist auf regulären **Windows-Servern** sichtbar (und bei **eingebettetem Android-Server** sowie im VHost-Betrieb automatisch ausgeblendet).
- Zeigt den allgemeinen Serverzustand sowie — sofern in `dashrust.env` eine optionale Redis-Latenzüberwachung (`HEALTH_MONITOR_ENABLED=true`) aktiviert ist — Live-Antwortzeiten und Gesundheitsverläufe des Servers.

![Einstellungen → Gesundheit: Aktuelle Server-Latenz pro Minute (letzte 3 Stunden)](/docs/images/kb/mgmt/02-settings-dialog/settings-gesundheit.avif)

![Einstellungen → Gesundheit: Langzeitverlauf (30 Tage) mit rollierendem Durchschnitt und Maximum](/docs/images/kb/mgmt/02-settings-dialog/settings-gesundheit-30d.avif)

## Verwandte Themen

- [Updates, Vorab-Backups, Deinstallation, Rollback und Datenübernahme](/docs/updates-backups-und-rollback) — Dateibasierte Backups und Rollback direkt auf dem Windows-Server
- [E-Mail-Versand (SMTP) und automatische S3-Backups](/docs/email-und-s3-backups) — Automatische Kassen-Backups der Android-App
- [Datenbank-Prüfung, lokales Backup, Zurücksetzen und Änderungsprotokoll](/docs/datenbank-pruefung-backup-und-reset) — Lokale Datensicherung der Android-Kasse
- [Einstellungen-Dialog: Alle 15 Tabs und Sichtbarkeitsregeln](/docs/einstellungen-dialog-und-rechte) — Warum `Backups` nur für Administratoren sichtbar ist
- [KI-Assistent (Webchat), Datei-Arbeitsbereich (VFS) und API-Guthaben](/docs/ki-assistent-webchat-und-vfs) — Aufbau des VFS-Arbeitsbereichs, dessen Dateien hier wiederhergestellt werden können
