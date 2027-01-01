---
id: android-datenbank-und-app-probleme
title: Fehlerbehebung: Datenbank gesperrt, interner Server und App-Probleme
description: Dieses Dokument behebt allgemeine Probleme der QuixPOS Android-App und der Web-Kasse: gesperrte lokale Datenbank (Exklusiver Webspeicher), beschädigte…
---

# Fehlerbehebung: Datenbank gesperrt, interner Server und App-Probleme

[badge:Android-App (QuixPOS):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument behebt allgemeine Probleme der QuixPOS Android-App und der Web-Kasse: gesperrte lokale Datenbank (*Exklusiver Webspeicher*), beschädigte Datenbank beim Start (**Datenbank zurücksetzen**), Abbrüche des eingebetteten Android-Servers im Hintergrund (Akku-Optimierung, Portkonflikte), verschwundene Einstellungen bei aktiver Admin-PIN, versehentliche Barcodescanner-Eingaben in Lesezeichen, ausbleibende **Google Play Store**-Updates (veralteter Play-Store-Cache) sowie Fehlerberichte und Änderungsprotokoll.

## 1. Datenbank-Meldungen (`Datenbank gesperrt` / `Datenbank zurücksetzen`)

| Meldung / Problem | Ursache | Lösung |
| :--- | :--- | :--- |
| **`Exklusiver Webspeicher` — „Es kann immer nur ein Tab gleichzeitig auf die lokale Datenbank zugreifen…“** | In der Web-Ansicht (`/POS/`) ist QuixPOS gleichzeitig in zwei Browser-Tabs geöffnet | Alle anderen QuixPOS-Tabs schließen und auf **Tab neu laden** tippen. |
| **Startdialog: „Die lokale Datenbank ist unvollständig oder beschädigt…“** | Beim Start prüft QuixPOS alle 12 Pflicht-Tabellen; mindestens eine Tabelle fehlt oder ist beschädigt (z. B. nach hartem Stromausfall oder abgebrochenem Import) | Falls möglich zuerst vorhandene E-Mail-/S3-Backups prüfen, anschließend **Datenbank zurücksetzen** bestätigen, um eine saubere neue `pos420.db` anzulegen, und Kasse neu synchronisieren — siehe [Datenbank-Prüfung, Backup und Reset](/docs/datenbank-pruefung-backup-und-reset). |
| **`Ungültiges SQLite-Backup (leer)` / JTL-POS-Import abgelehnt** | Leere/defekte Sicherungsdatei oder auf dem Gerät existieren bereits eigene Belege / Z-Berichte | Für einen JTL-POS-Backup-Import muss die Kasse leer sein (**0 Belege und 0 Z-Berichte**); bei Bedarf vorher Datenbank zurücksetzen. |

![Einstellungen → Import / Export zum Exportieren, E-Mail-Versand, Importieren und Zurücksetzen der lokalen Datenbank](/docs/images/kb/android/settings-importexport.avif)

![Sicherheitsabfrage „Datenbank zurücksetzen?“ vor dem unwiderruflichen Neuerzeugen einer leeren pos420.db](/docs/images/kb/android/dialog-reset-database-confirm.avif)

Vor einem Datenbank-Reset oder JTL-POS-Import zeigt die Kachel **Info** auf dem Startbildschirm auf einen Blick, ob in der lokalen Datenbank noch ungesicherte Tagesumsätze oder Kassenbestände vorliegen.

![Info-Dialog auf dem Startbildschirm zur schnellen Prüfung von Tagesumsatz und aktuellem Kassenbestand vor einem Reset](/docs/images/kb/android/dialog-status-info.avif)

## 2. Eingebetteter Android-Server (internes Backend)

| Problem | Ursache | Lösung |
| :--- | :--- | :--- |
| **Eingebetteter Server bricht im Hintergrund oder nach Display-Aus ab** | Android-Energiesparmodus / Hersteller-Akku-Optimierung beendet den Hintergrunddienst | In den Android-Systemeinstellungen die **Akku-Optimierung für QuixPOS deaktivieren** (`Nicht optimieren` / `Uneingeschränkt`) und die Benachrichtigungsberechtigung für den Vordergrunddienst erlauben — siehe [Eingebetteter Android-Server](/docs/eingebetteter-android-server). |
| **Andere Tablets erreichen den internen Server im WLAN nicht** | Server läuft im **Loopback-Modus** (`127.0.0.1`) statt im **Vollen Netzwerk-Modus** | Unter **Einstellungen → Synchronisation → Eingebetteter Server** auf **Voller Netzwerk-Modus** umschalten (`HTTPS 8443` + WLAN-mDNS `quixposserver.local`). |
| **HTTPS-Port `8443` belegt oder Konflikt mit HTTP-Port** | Anderweitig belegter Port oder HTTP-Port ebenfalls auf `8443` gestellt | QuixPOS weicht automatisch auf `8444` (bzw. HTTP) aus; empfohlen sind Standard-HTTP **`4208`** und HTTPS **`8443`**. |
| **Eingebetteter Server soll kurz gestoppt werden / wurde versehentlich gestoppt** | Die permanente Benachrichtigung **QuixPOS Server** bietet jetzt die Schaltfläche **`Beenden`** | Über **`Beenden`** in der Android-Benachrichtigung lässt sich der Dienst jederzeit sauber anhalten; zum erneuten Starten öffnen Sie die App bzw. **Einstellungen → Synchronisation → Server neu starten** (oder aktivieren dort **Internen Server verwenden**). |
| **Zweites QuixPOS-Mgmt-Lesezeichen doppelt vorhanden** | Alte manuelle Lesezeichen-Einträge neben dem internen Server | QuixPOS bereinigt Duplikate beim Aktivieren des internen Servers automatisch; überflüssige Karten können unter [Einstellungen → Website-Lesezeichen](/docs/website-lesezeichen-und-quixpos-mgmt) entfernt werden. |

## 3. Bedienung, Admin-PIN, Scanner, App-Updates und Fehler melden

### Admin-PIN und gesperrte Einstellungen

- **Einstellungen oder Aktionen sind gesperrt:** Ist eine **Admin-PIN** gesetzt, startet die App im **Benutzer-Modus**. Tippen Sie auf das Schloss-/Admin-Symbol in der App-Leiste und entsperren Sie mit der Admin-PIN. *(Wichtiger Hinweis: Der freigeschaltete **Admin-Modus** läuft nicht automatisch ab — wechseln Sie nach der Arbeit über **Zu Benutzer wechseln** wieder zurück!)* — siehe [Admin-Schutz und PIN-Sperre](/docs/admin-schutz-und-pin).

![Admin-PIN-Abfrage in der Android-App zum Entsperren geschützter Einstellungen und Aktionen](/docs/images/kb/android/dialog-admin-pin-prompt.avif)

### Google Play Store bietet kein App-Update an („Aktualisieren“ fehlt)

- **Symptom:** Obwohl über den **Google Play Store** bereits eine neue QuixPOS-Version (z. B. ein neues Release oder eine neue Beta-/Testversion) freigegeben wurde, zeigt Google Play auf dem Android-Tablet weiterhin nur **Öffnen** statt **Aktualisieren** an.
- **Ursache:** Veralteter lokaler Cache der **Google Play Store**-App auf dem Tablet. Google Play speichert die zuletzt ermittelte App-Version (`versionCode`) lokal zwischen — besonders häufig, wenn auf dem Gerät zuvor bereits eine ältere Release- oder Beta-Version über Google Play installiert wurde.
- **Lösung auf dem Android-Tablet:**
  1. Öffnen Sie die Android-Systemeinstellungen: **Einstellungen → Apps → Google Play Store**.
  2. Tippen Sie auf **Beenden erzwingen**.
  3. Öffnen Sie **Speicher** (je nach Android-Version **Speicher und Cache**) und tippen Sie auf **Cache leeren**. Falls das Update danach weiterhin nicht erscheint, wählen Sie alternativ **Daten löschen** *(betrifft ausschließlich die Google-Play-Store-App — Ihre QuixPOS-App-Daten, Belege und Einstellungen bleiben vollständig unberührt)*.
  4. Öffnen Sie den **Google Play Store** erneut und prüfen Sie **QuixPOS** — der Store fragt nun den aktuellen Versionsstand frisch ab und bietet **Aktualisieren** an.

### Barcodescanner, Kassentöne und Fehlerbericht

- **Barcodescanner tippt in Website-Lesezeichen oder Kasse reagiert komisch:** Aktuelle Versionen isolieren Scanner-Eingaben automatisch von ausgeblendeten Lesezeichen-Tabs. Prüfen Sie bei unerwarteten Aktionen nach einem Scan unter [Einstellungen → Barcodes](/docs/barcodescanner-und-steuerbarcodes), ob versehentlich ein **UI-Steuerbarcode** (`X8844`, `X8845`, `X8846`) ausgelöst wurde.
- **Kein Kassenton hörbar:** QuixPOS leitet Kassentöne gezielt auf den Geräte-Lautsprecher; prüfen Sie die Medienlautstärke am Tablet sowie den Schalter für Töne unter [Einstellungen → Oberfläche](/docs/oberflaeche-themes-und-sprache).
- **Änderungsprotokoll, App-Updates & Fehler melden:** Tippen Sie auf dem Android-Tablet auf die **Logo-Kachel** (Dialog **Über QuixPOS**), um die installierte Version, das Änderungsprotokoll einzusehen oder einen Fehlerbericht über **`https://quixpos.com/bugs`** zu melden. *(Hinweis: Fehlt unter **Einstellungen → Admin** der Bereich **App-Updates**, nutzen Sie die **Google Play Store**-Ausgabe — Updates werden dann automatisch über Google Play ausgeliefert.)*

## Verwandte Themen

- [Datenbank-Prüfung, lokales Backup, Zurücksetzen und Änderungsprotokoll](/docs/datenbank-pruefung-backup-und-reset) — Vollständige Anleitung zu Backup, Reset und Datenbankprüfung
- [Eingebetteter Android-Server (internes quixPosServer-Backend)](/docs/eingebetteter-android-server) — Vordergrunddienst, Akku-Ausnahme und Netzwerk-Modus
- [Admin-Schutz und PIN-Sperre](/docs/admin-schutz-und-pin) — Admin-Modus entsperren und wieder sperren
- [Website-Lesezeichen und integriertes QuixPOS Mgmt](/docs/website-lesezeichen-und-quixpos-mgmt) — Zertifikate und Lesezeichen-Verwaltung
- [Fehlerbehebung: Android-Synchronisation, mDNS, HTTPS und Kopplung](/docs/android-sync-und-verbindungsfehler) — Verbindungsfehler nach Reset oder Serverwechsel
