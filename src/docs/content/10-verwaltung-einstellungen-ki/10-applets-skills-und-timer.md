---
id: applets-skills-und-timer
title: Applets, Skills und geplante Assistenten-Timer
description: Dieses Dokument erklärt die drei Automatisierungsbausteine von QuixPOS Mgmt: die 6 mitgelieferten Applets (wiederverwendbare Auswertungs- und Aktionsskripte…
---

# Applets, Skills und geplante Assistenten-Timer

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument erklärt die drei Automatisierungsbausteine von QuixPOS Mgmt: die 6 mitgelieferten **Applets** (wiederverwendbare Auswertungs- und Aktionsskripte in isolierter Sandbox), die 8 editierbaren **Standard-Skills** sowie das eingebaute virtuelle Wissensdatenbank-Verzeichnis **`skills/quixpos-kb/`** (und API-Skills `skills/api-*`) für den KI-Assistenten und MCP-Clients, die Wiederherstellung der Werksvorlagen sowie die Verwaltung zeitgesteuerter Aufgaben unter **Einstellungen → Assistent Timer**.

## 1. Applets (`applets/*.applet.js`)

**Applets** sind kompakte, wiederverwendbare JavaScript-Programme im [VFS-Arbeitsbereich](/docs/ki-assistent-webchat-und-vfs) Ihres Unternehmens. Sie laufen sicher in einer vom Server isolierten Sandbox mit Speicher- und Zeitbegrenzung (`1–600 s`, Standard `60 s`, max. `20.000` Zeichen Standardausgabe), greifen automatisch authentifiziert über `fetch("/api/...")` auf die Daten Ihres aktuellen Mandanten zu und liefern strukturierte Tabellen (CSV), Excel-Dateien (`ExcelJS`), PDFs (`PDFDocument`) oder direkte Aktionen. Zudem können `.applet.js`-Dateien über `subagent(...)` eigene isolierte Unteragenten starten (Tiefe `1`, pausiert dabei den Applet-Timeout; `5–600 s`, Standard `300 s`). Applets können auch an bestimmte Seiten in QuixPOS Mgmt angepinnt oder direkt vom KI-Assistenten im Chat ausgeführt werden.

![Auswertung von Kategoriebestand, Monatsumsatz und Handelsspanne über Auswertungs-Applets direkt im KI-Chat](/docs/images/kb/promo/desktop-1920x1200/11-quickjs-applet-analytics.avif)

![VFS-Split-View mit den 6 Standard-Applets neben dem KI-Chat](/docs/images/kb/promo/desktop-1920x1200/12-vfs-applets-split.avif)

![Die 6 mitgelieferten Standard-Applets im VFS-Ordner applets/](/docs/images/kb/mgmt/14-vfs-applets-skills/vfs-applets-expanded.avif)

### Die 6 mitgelieferten Standard-Applets

| Applet-Datei | Funktion & typischer Einsatz |
| :--- | :--- |
| **`ArticleEAN.applet.js`** | *Barcode recherchieren und im Artikel speichern* — wird direkt auf einer Artikel-Detailseite gestartet, recherchiert online den passenden Barcode samt Prüfziffer und ergänzt fehlende EANs am Artikel. |
| **`article-catalogue.applet.js`** | *Artikelkatalog* — durchläuft den Kategoriebaum und erstellt eine flache Artikelliste mit SKU, Name, Nettopreis, Steuersatz und Bestandsverfolgung (filterbar nach Suchbegriff und bestandsgeführten Artikeln). |
| **`article-lookup.applet.js`** | *Artikel-Schnellabfrage* — gibt sämtliche Felder einer eingegebenen SKU kompakt als Schlüssel-Wert-Tabelle aus. |
| **`category-inventory.applet.js`** | *Kategorie-Übersicht* — listet jede Kategorie mit Tiefe im Baum, Artikelanzahl und Anzahl der Unterkategorien auf (sortierbar nach Artikelzahl, Name oder Tiefe). |
| **`delivery-register.applet.js`** | *Wareneingangs-Register* — wertet Lieferungen in einem Datumszeitraum (`dateFrom` / `dateTo`) mit Lieferant, Positionsanzahl und Netto-Summe aus. |
| **`order-revenue-by-month.applet.js`** | *Monatsumsatz* — gruppiert Aufträge nach Kalendermonat (`YYYY-MM`) mit Auftragszahl, Positionen und Netto-Umsatz. |

![Ausgeführtes Applet mit Eingabeformular, Ergebnistabelle und CSV-Export](/docs/images/kb/mgmt/14-vfs-applets-skills/vfs-applet-executed.avif)

![An eine Artikel-Detailseite angepinntes Applet (ArticleEAN.applet.js) mit direkter Ausführungs- und Code-Ansicht](/docs/images/kb/mgmt/14-vfs-applets-skills/dialog-pinned-applet.avif)

## 2. Skills (`skills/<name>/SKILL.md`)

**Skills** sind strukturierte Arbeitsanleitungen im VFS, die der [KI-Assistent](/docs/ki-assistent-webchat-und-vfs) bedarfsgerecht lädt, um komplexe Aufgaben fehlerfrei und nach festen Regeln auszuführen. Sie können eigene Skills anlegen (oder vom Assistenten schreiben lassen); folgende **8 Standard-Skills** bringt jedes Unternehmen von Haus aus mit:

1. **`system-workflows`** — Vollständige Geschäftsregeln, Statusübergänge und Lösch-/Buchungsschutz von QuixPOS.
2. **`process-incoming-product-and-invoices`** — Rechnungen/Lieferscheine auslesen, VPE korrekt bestimmen und in den persistenten [Wareneingangs-Entwurf](/docs/wareneingang-und-belegscan) schreiben.
3. **`article-image-edit`** — Einzelne Artikelbilder gezielt mit Backup im VFS bearbeiten: reine Format-, Zuschnitt-, Zentrierungs- und Hintergrund-Anpassungen (inkl. lokaler Randentfernung via `removeSolidBorder` und Schutz dunkler Monochrom-Logos via `protectDarkForeground`) deterministisch über `javascript_execute` + `optimizeImage`, Freistellungen über `POST /image/{fullHash}/remove-background` (automatisch kostenlos bei bereits transparenten Bildern) und generative Änderungen über `edit_image`.
4. **`bulk-image-edit`** — Leitfaden für effiziente Massen-Bildbearbeitungen über Artikel-, Kategorie- und Markenbilder (z. B. einheitlicher weißer oder schwarzer Hintergrund für den gesamten Katalog): vollständige Erfassung über `/article/summary`, `/category/tree` und `/brand`, kostenloser Vorab-Dry-Probe (`format: "none"`, `removeSolidBorder: true`) zur exakten Kostenbestätigung vor dem ersten bezahlten Aufruf, lokale 0-Cent-Verarbeitung für transparente Bilder und einfarbige Studio-Hintergründe, automatischer Schutz dunkler Logos (`protectDarkForeground: true`), paralleler Worker-Pool (`6–8×`) und sicheres Hochladen vor dem Löschen alter Bildverknüpfungen.
5. **`image-search-inspect-present`** — Effiziente Online-Bildsuche (`search_images` für authentische Markenprodukte oder direkt `edit_image` für neutrale Icons), gebündelte Einmal-Sichtprüfung im `analyze_image`-Raster und direkte Ergebnispräsentation.
6. **`applet`** — Anleitung zum Erstellen, Prüfen und Anpinnen eigener Applets.
7. **`exceljs`** — Erstellung, Bearbeitung und Formatierung von Excel- (`.xlsx`) und CSV-Tabellen im VFS.
8. **`pdfkit`** — Erstellung formatierter PDF-Berichte, Kataloge und Dokumente im VFS.

![Die mitgelieferten Standard-Skills im VFS-Ordner skills/](/docs/images/kb/mgmt/14-vfs-applets-skills/vfs-skills-expanded.avif)

### Eingebaute virtuelle Skills (`skills/quixpos-kb/` und `skills/api-*`)
Zusätzlich zu den 8 editierbaren Standard-Skills im Unternehmens-VFS stellt QuixPOS zwei schreibgeschützte virtuelle Skill-Familien direkt aus dem Server-Arbeitsspeicher bereit (sie belegen keinen Speicherplatz im Unternehmens-VFS):

- **`skills/quixpos-kb/` (QuixPOS Wissensdatenbank):** Enthält die vollständige 3-stufige deutsche QuixPOS Wissensdatenbank (`skills/quixpos-kb/SKILL.md`, alle 11 Bereichs-Übersichten und alle 89 Detail-Dokumente = 101 Markdown-Dateien). Der KI-Assistent (Webchat, Subagent, Telegram) sowie verbundene [MCP-Clients](/docs/sicherheit-und-mcp) können dadurch jederzeit offizielle Anleitungen, Menüpfade, Standardwerte und Fehlercodes direkt nachschlagen — alle Abbildungen verlinken auf die öffentlichen Online-Dokumentations-URLs (`https://quixpos.com/docs/images/kb/…`), sodass der Assistent bei Bedarf sogar Screenshots herunterladen und per `analyze_image` visuell prüfen kann.
- **`skills/api-<bereich>/SKILL.md`:** Automatisch generierte REST-API-Referenzen für präzise Datenbankabfragen (`dashback_request`).
- **Überschreibbarkeit:** Legt ein Administrator im Unternehmens-VFS eine eigene Datei unter demselben Pfad an (z. B. `skills/quixpos-kb/...`), hat diese lokale Datei stets Vorrang vor der virtuellen Server-Vorlage.

### Standard-Applets oder Standard-Skills wiederherstellen
Falls mitgelieferte Dateien versehentlich geändert oder gelöscht wurden, stellen Administratoren sie unter [Einstellungen → Einstellungen](/docs/einstellungen-dialog-und-rechte) mit einem Klick über **Standard-Skills wiederherstellen** bzw. **Beispiel-Applets wiederherstellen** wieder auf den aktuellen Werkszustand her *(bestehende gleichnamige Dateien werden dabei überschrieben)*.

![Bestätigungsdialog „Beispiel-Applets wiederherstellen?“ unter Einstellungen → Einstellungen](/docs/images/kb/mgmt/02-settings-dialog/dialog-confirm-restore-applets.avif)

## 3. Geplante Assistenten-Timer (`Einstellungen → Assistent Timer`)

Der KI-Assistent kann zeitgesteuerte Hintergrund-Aufgaben (Cron-Jobs) für Ihr Unternehmen einrichten — z. B. tägliche Bestandsprüfungen, wöchentliche Umsatzberichte per Telegram oder wiederkehrende Datenpflege:

- **Voraussetzung auf dem Server:** Auf dem Windows-Server ist `SUBAGENT_SCHEDULE_ENABLED=true` standardmäßig aktiviert.
- **Zeitzone & Ausführungsbudget:** Alle 5-stelligen Cron-Ausdrücke werden strikt in lokaler deutscher Zeit (**`Europe/Berlin`**, MEZ/MESZ — nicht UTC) ausgewertet (z. B. `0 8 * * 1` = jeden Montag um 08:00 Uhr Berliner Zeit). Pro geplantem Lauf stehen standardmäßig **`15` Iterationen** zur Verfügung (pro Timer konfigurierbar).
- **Übersicht im Tab `Assistent Timer`:** Jede Karte zeigt Bezeichnung, **Cron-Zeitplan**, maximale Schrittanzahl (`Max. X Schritte`), zugewiesene Skills, den hinterlegten Prompt sowie die letzte Notiz des Assistenten (`lastagentnote`) — lange Prompts und Notizen lassen sich ausklappen.
- **Timer per Chat anlegen oder löschen:** Sie können neue Timer direkt im Gespräch über das Werkzeug `scheduled_prompts` anlegen lassen oder bestehende Timer über das Papierkorb-Symbol an der jeweiligen Karte dauerhaft entfernen (nach Sicherheitsabfrage *„Assistent Timer löschen?“*).

![Einrichtung einer wöchentlichen Lagerbestands-Prüfung (Montag 08:00 Uhr, Cron 0 8 * * 1) direkt im KI-Chat](/docs/images/kb/promo/desktop-1920x1200/19-scheduled-automation-chat.avif)

![Einstellungen → Assistent Timer mit geplantem Cron-Job, Schrittlimit, Skills und Prompt](/docs/images/kb/mgmt/02-settings-dialog/settings-assistent-timer-populated.avif)

## Verwandte Themen

- [KI-Assistent in der Praxis: Interaktionsbeispiele & Workflows](/docs/ki-praxisbeispiele-und-workflows) — Praxisbeispiele für Auswertungs-Applets, Subagenten und geplante Montags-Timer
- [KI-Werkzeuge, Modelle, Kontext & technische Details](/docs/ki-werkzeuge-architektur-und-technik) — Sandbox-Limits, `subagent()`-Aufrufe in Applets und Referenz aller 29 Werkzeuge
- [KI-Assistent (Webchat), Datei-Arbeitsbereich (VFS) und API-Guthaben](/docs/ki-assistent-webchat-und-vfs) — Interaktive Nutzung des Assistenten und des VFS
- [Einstellungen-Dialog: Alle 15 Tabs und Sichtbarkeitsregeln](/docs/einstellungen-dialog-und-rechte) — Wiederherstellungs-Schaltflächen für Standard-Skills und Beispiel-Applets
- [Telegram-Bot einrichten und im Alltag nutzen](/docs/telegram-bot) — Ergebnisse geplanter Timer direkt per Telegram empfangen
- [Statistiken und Umsatzauswertungen](/docs/statistiken-und-auswertungen) — Integrierte Diagramme ergänzend zu Auswertungs-Applets
- [Konfigurationsdatei dashrust.env und wichtige Server-Parameter](/docs/konfiguration-dashrust-env) — Server-Schalter `SUBAGENT_SCHEDULE_ENABLED`
