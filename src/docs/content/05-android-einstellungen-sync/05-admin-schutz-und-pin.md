---
id: admin-schutz-und-pin
title: Admin-Schutz und PIN-Sperre
description: Unter Einstellungen → Admin legen Sie eine numerische Admin-PIN fest und bestimmen, welche Kassenfunktionen – Kunde anlegen, Ausliefern auf Rechnung und…
---

# Admin-Schutz und PIN-Sperre

[badge:Android-App (QuixPOS):default]

> [!NOTE]
> Unter **Einstellungen → Admin** legen Sie eine numerische **Admin-PIN** fest und bestimmen, welche Kassenfunktionen – **Kunde anlegen**, **Ausliefern auf Rechnung** und **Einstellungen** – nur im freigeschalteten **Admin-Modus** erlaubt sind. Dieselbe Admin-PIN schützt außerdem das Aktivieren und Verlassen des passiven **Kundendisplay**-Modus. Bei der **Direkt-APK-Ausgabe** (`pos.quixpos.com`) verwalten Sie unter **Admin** zusätzlich den **Update-Kanal** (**Release**, **Candidate**, **Snapshot**) sowie den Zugriff auf das In-App-**Changelog** (in der Google-Play-Store-Ausgabe erfolgen Updates ausschließlich über Google Play).

## Wo Sie die Funktion finden / Voraussetzungen

- **Konfiguration:** **Einstellungen → Admin**
- **Schnellwechsel im Kassenbetrieb:** Tippen Sie in der oberen App-Leiste auf das **Schild- bzw. Benutzer-Symbol** (links neben den Website-Lesezeichen), um den Dialog **Administrator** zu öffnen.

## Admin-PIN einrichten, ändern oder entfernen

Solange keine **Admin-PIN** festgelegt ist, arbeitet QuixPOS im uneingeschränkten Modus (**Admin (ohne PIN)**): Alle Mitarbeitenden besitzen automatisch Administratorrechte, auch wenn Schutzschalter aktiviert sind.

**Admin-PIN einrichten oder ändern:**

1. Öffnen Sie **Einstellungen → Admin**.
2. Geben Sie im Abschnitt **Administrator-PIN** eine numerische PIN in das Feld **Admin-PIN** ein. Über das **Auge-Symbol** im Eingabefeld können Sie die Eingabe kurz sichtbar machen.
3. Tippen Sie auf **PIN speichern**. QuixPOS bestätigt mit *„Admin-PIN gespeichert“*.

**Admin-PIN entfernen:**

- Tippen Sie neben dem Eingabefeld auf **PIN entfernen** (erscheint nur, wenn eine PIN gespeichert ist). QuixPOS bestätigt mit *„Admin-PIN entfernt“*; ab sofort hat jeder Benutzer wieder uneingeschränkte Rechte.

## Geschützte Aktionen festlegen

Im Abschnitt **Admin-Rechte erforderlich für** schalten Sie für jede Aktion einzeln ein, ob im **Benutzer-Modus** eine Admin-PIN abgefragt wird. Jeder Schalter wird beim Antippen sofort gespeichert (*„Admin-Einstellungen gespeichert“*):

| Schutzoption | Standard | Wirkung bei gesetzter Admin-PIN im Benutzer-Modus |
| --- | --- | --- |
| **Kunde anlegen** | Aus | Im Dialog zur Kundenzuordnung dürfen Mitarbeitende nur bestehende Kunden auswählen, aber keine neuen/eigenen Kundennummern anlegen. |
| **Ausliefern auf Rechnung** | Aus | Das Abschließen eines Belegs über **Ausliefern auf Rechnung** ist gesperrt bzw. erfordert Admin-Rechte. |
| **Einstellungen** | Aus | Beim Tippen auf das **Zahnrad-Symbol** in der App-Leiste oder auf einen Einstellungs-Link in einem Statusdialog öffnet sich zuerst die Admin-PIN-Abfrage. Erst nach korrekter PIN werden die **Einstellungen** geöffnet. |

![Einstellungen → Admin mit Eingabefeld für die Administrator-PIN sowie den drei Schutzschaltern für geschützte Kassenaktionen](/docs/images/kb/android/settings-admin.avif)

**Unabhängig von den drei Schaltern:** Der passive [Kundendisplay-Modus](/docs/kundendisplay-showroom-und-matrix) verlangt zwingend eine eingerichtete **Admin-PIN**. Sie wird sowohl beim Aktivieren als auch beim Öffnen des **Kundendisplay-Menüs** (über den Sync-Statuspunkt) und beim Verlassen des Kundendisplays benötigt.

## Bedienung im Kassenalltag: Benutzer-Modus vs. Admin-Modus

Sobald eine **Admin-PIN** gesetzt ist, unterscheidet QuixPOS klar zwischen zwei Sitzungszuständen – erkennbar am Symbol in der oberen App-Leiste:

| Zustand | Symbol in der App-Leiste | Verhalten |
| --- | --- | --- |
| **Admin (ohne PIN)** | Schild-Umriss (neutral) | Keine PIN konfiguriert; alle Funktionen frei zugänglich. |
| **Benutzer-Modus** | Benutzer-Umriss (neutral) | Standardzustand nach jedem App-Start bei gesetzter PIN. Geschützte Aktionen erfordern die Admin-PIN. |
| **Admin-Modus** | Ausgefülltes Schild (Akzentfarbe) | Sitzung wurde per Admin-PIN freigeschaltet. Alle geschützten Funktionen sind ohne erneute Abfrage nutzbar. |

**In den Admin-Modus wechseln:**

1. Tippen Sie auf das **Benutzer-Symbol** in der App-Leiste (oder lösen Sie eine geschützte Aktion wie **Einstellungen** aus).
2. Geben Sie im Dialog **Administrator** die PIN über den eingebauten **virtuellen Ziffernblock** ein und bestätigen Sie mit der Bestätigungstaste (✓).
3. Bei korrekter PIN wechselt die Sitzung sofort in den **Admin-Modus** (und führt eine zuvor ausgelöste Aktion wie das Öffnen der Einstellungen direkt aus).

![Dialog „Administrator“ mit virtuellem Ziffernblock zur Freigabe geschützter Aktionen per Admin-PIN](/docs/images/kb/android/dialog-admin-pin-prompt.avif)

**Wichtig zur Sitzungsdauer (kein automatisches Timeout):**

> [!WARNING]
> **Achtung:** Der freigeschaltete **Admin-Modus** besitzt **kein automatisches Zeitlimit (Timeout)**. Er bleibt für die gesamte laufende App-Sitzung aktiv, bis Sie ihn bewusst beenden oder die App neu starten!

**Zurück in den Benutzer-Modus wechseln:**

1. Tippen Sie nach Abschluss Ihrer Änderungen auf das ausgefüllte **Schild-Symbol** in der App-Leiste.
2. Tippen Sie im Dialog **Administrator** auf **Zu Benutzer wechseln** (hierfür ist keine PIN nötig). Das Symbol wechselt sofort zurück auf den neutralen Benutzer-Umriss.

## App-Updates und Update-Kanäle (Direkt-APK vs. Google Play Store)

QuixPOS für Android erscheint in zwei offiziellen Vertriebslinien mit identischen Release-Versionsnummern (z. B. `0.0.1`), die sich beim Update-Mechanismus bewusst unterscheiden:

- **Google Play Store-Ausgabe (`.aab`, Kanäle `play-release` und `play-candidate`):** Updates werden vollständig und automatisch über den **Google Play Store** ausgeliefert. Gemäß den Google-Play-Richtlinien sind der Abschnitt **App-Updates**, In-App-Update-Hinweise sowie die Android-Berechtigung *„Unbekannte Apps installieren“* (`REQUEST_INSTALL_PACKAGES`) in der Play-Store-Ausgabe vollständig entfernt.
- **Direkt-APK-Ausgabe (`pos.quixpos.com`, Kanäle `Release`, `Candidate`, `Snapshot`):** Enthält unter **Einstellungen → Admin** den Abschnitt **App-Updates** (im Webbrowser nicht sichtbar):
  - **Update-Kanal wählen:** Über die drei Schaltflächen bestimmen Sie, auf welchen Kanal die automatische Update-Prüfung achtet:
    - **Release:** Nur stabile, vollständig getestete Versionen mit fester Release-Versionsnummer (z. B. `0.0.1`).
    - **Candidate** *(Standard, empfohlen für Pilot-Tablets)*: Release-Kandidaten in der finalen Testphase mit fester Release-Versionsnummer.
    - **Snapshot:** Neueste Entwicklungsstände (mit Build-ID / Commit-Kennung; können instabil sein).
  - **Versionsübersicht:** Unterhalb der Auswahl sehen Sie Ihre aktuell installierte Build- und Datenbankversion (`Installiert: <Build> · DB v<Nr>`) sowie für alle drei Kanäle den jeweils verfügbaren Stand, die zugehörige Datenbankversion (`DB: v<Nr>`) und einen direkten **Herunterladen**-Link für die APK-Datei. Über das Kreispfeil-Symbol laden Sie die Kanalstände neu.
  - **Changelog ansehen:** Der Link oben rechts in der Karte **App-Updates** öffnet direkt den zweisprachigen 3-Kanal-**Changelog**-Dialog (siehe [Datenbank-Prüfung, lokales Backup, Zurücksetzen und Änderungsprotokoll](/docs/datenbank-pruefung-backup-und-reset)).

## Wichtige Regeln und typische Fehler

- **Admin-Modus nach Wartung nicht vergessen:** Da es kein automatisches Timeout gibt, sollten Sie die Kasse nach administrativen Eingriffen immer über **Administrator → Zu Benutzer wechseln** wieder sperren, bevor Mitarbeitende weiterkassieren.
- **Admin-PIN wird nicht per Einstellungen-QR übertragen:** Aus Sicherheitsgründen sind weder die **Admin-PIN** noch die drei Schutzschalter Teil des [Einstellungen-QR](/docs/einstellungen-import-export-qr). Richten Sie den Admin-Schutz daher auf jedem Kassen-Tablet einzeln ein.
- **Fehlermeldung *„Falsche Admin-PIN“* oder PIN vergessen:** Prüfen Sie die Eingabe über das **Auge-Symbol** im Dialog **Administrator**. Haben Sie die PIN vollständig vergessen und ist **Einstellungen** geschützt, lässt sich der Zugang nur durch ein vollständiges Zurücksetzen der App-Daten (Android-Systemeinstellungen) bzw. Einspielen einer früheren Datenbank-Sicherung wiederherstellen – sichern Sie wichtige Daten deshalb regelmäßig per [E-Mail- und S3-Backup](/docs/email-und-s3-backups).
- **APK-Update bricht mit Berechtigungshinweis ab:** Bei der direkten Update-Installation über den **Info**-Dialog zeigt Android ggf. *„Bitte in den Android-Einstellungen ‚Unbekannte Apps installieren‘ erlauben.“* Aktivieren Sie diese Berechtigung einmalig für QuixPOS in den Android-App-Einstellungen und starten Sie den Update-Download erneut.
- **Google Play Store bietet ein neues QuixPOS-Update noch nicht an:** Der **Google Play Store** speichert die zuletzt ermittelte App-Version (`versionCode`) häufig lokal im Cache (besonders nach früheren Release- oder Beta-Installationen über Google Play). Öffnen Sie auf dem Tablet **Einstellungen → Apps → Google Play Store → Beenden erzwingen → Speicher → Cache leeren** (bei Bedarf **Daten löschen** — Ihre QuixPOS-App-Daten bleiben dabei vollständig erhalten) und öffnen Sie den Play Store anschließend erneut, damit **Aktualisieren** erscheint (siehe auch [Fehlerbehebung: Datenbank gesperrt, interner Server und App-Probleme](/docs/android-datenbank-und-app-probleme)).

## Verwandte Themen

- [Einstellungen-Übersicht, Inline-Speichern und Stammdaten](/docs/einstellungen-uebersicht-und-stammdaten) — Überblick über alle Einstellungsbereiche, die durch die Option **Einstellungen** geschützt werden
- [Kundendisplay, Showroom-Modus und Kategorie-Matrix](/docs/kundendisplay-showroom-und-matrix) — wie die Admin-PIN das passive Kundendisplay absichert und wieder entsperrt
- [Kunden zuordnen und Kundengruppen-Regeln an der Kasse](/docs/kasse-kunden-und-kundengruppen) — Einsatz der geschützten Aktionen **Kunde anlegen** und **Ausliefern auf Rechnung**
- [Datenbank-Prüfung, lokales Backup, Zurücksetzen und Änderungsprotokoll](/docs/datenbank-pruefung-backup-und-reset) — Details zum 3-Kanal-Changelog und zur Datenbankversion bei App-Updates
- [Kassenoberfläche, App-Leiste und Navigation](/docs/kassenoberflaeche-und-navigation) — Position und Bedeutung des Admin-Symbols in der App-Leiste
- [Fehlerbehebung: Datenbank gesperrt, interner Server und App-Probleme](/docs/android-datenbank-und-app-probleme) — Hilfe bei gesperrter Admin-PIN und ausbleibenden Google-Play-Store-Updates
