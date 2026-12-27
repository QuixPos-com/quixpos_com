---
id: ki-assistent-webchat-und-vfs
title: KI-Assistent (Webchat), Datei-Arbeitsbereich (VFS) und API-Guthaben
description: Dieses Dokument beschreibt den integrierten KI-Assistenten (Webchat) in QuixPOS Mgmt samt Dateianhängen, @-Erwähnungen, Sprachaufnahme, laufender…
---

# KI-Assistent (Webchat), Datei-Arbeitsbereich (VFS) und API-Guthaben

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument beschreibt den integrierten **KI-Assistenten (Webchat)** in QuixPOS Mgmt samt Dateianhängen, `@`-Erwähnungen, Sprachaufnahme, laufender Abbruch-Funktion und Konversations-Verzweigung (Fork), erklärt den mandantenspezifischen **Datei-Arbeitsbereich (VFS)** und zeigt, wie Verbrauch und automatische Aufladungen im Tab **API-Guthaben** überwacht werden.

## Voraussetzungen für den KI-Assistenten

Um den KI-Assistenten in QuixPOS Mgmt zu nutzen, muss entweder:
- ein eigener **OpenRouter API-Key** unter [Einstellungen → Einstellungen](/docs/einstellungen-dialog-und-rechte) (`keys.openrouter`) hinterlegt sein, **oder**
- der Server stellt ein zentrales Dienst-Guthaben bereit, dessen Kontostand unter **Einstellungen → API-Guthaben** verwaltet wird.

Für Web- und Bildrecherchen durch den Assistenten sind zusätzlich optional **Tavily** (`keys.tavily`) und **Serper** (`keys.serper`) konfigurierbar. Über **Prä Prompt** und **Post Prompt** können Administratoren unternehmensspezifische Verhaltensregeln für jede Unterhaltung vorgeben.

## Den KI-Webchat im Alltag bedienen

Öffnen Sie die schwebende **Chat-Schaltfläche** in QuixPOS Mgmt, um die verschieb- und größenverstellbare Seitenleiste (Chat-Drawer) einzublenden.

### Vollzugriff auf Ihr ERP im Mandantenkontext

Der Assistent arbeitet automatisch angemeldet im aktuell gewählten Unternehmen und kann Artikel suchen, Bilder bearbeiten, Lieferantenrechnungen auslesen und direkt in den [Wareneingangs-Entwurf](/docs/wareneingang-und-belegscan) eintragen, Excel-/PDF-Auswertungen im VFS erzeugen, Ihre aktuelle Seite in QuixPOS Mgmt öffnen oder Rückfragen über interaktive Auswahlfelder stellen. Auf Detailseiten (z. B. im Tab **Beschreibung** eines Artikels) lässt sich der Chat-Drawer zudem direkt mit vorausgefülltem Artikelkontext öffnen.

![KI-Assistent (Webchat) mit Antwort, Token-Anzeige und Kompaktieren](/docs/images/kb/mgmt/13-chat-drawer/chat-streaming-result.avif)

![Direktstart des Chat-Drawers aus einer Artikel-Detailseite (Tab „Beschreibung“) mit vorausgefüllter SKU-Referenz](/docs/images/kb/mgmt/13-chat-drawer/chat-opened-from-article-desc.avif)

### `@`-Erwähnungen, Anhänge und Sprachaufnahme

- **`@`-Erwähnungen:** Tippen Sie `@`, um direkt Artikel, Dateien aus dem VFS oder andere Objekte als Kontext anzupinnen.
- **Anhänge & Dokumente:** Ziehen Sie PDFs, Bilder, CSV- oder Excel-Dateien direkt in das Eingabefeld (Vorschau-Tray für vorgemerkte Anhänge; hochgeladene Dateien landen strukturiert im VFS unter `attachments/`).
- **Sprachaufnahme:** Über das Mikrofon-Symbol diktieren Sie Anfragen per Sprache; der Server transkribiert die Aufnahme automatisch.

![Kontext-Auswahl über @-Erwähnungen für Dateien und Werkzeuge im Chat-Eingabefeld](/docs/images/kb/mgmt/13-chat-drawer/chat-mention-autocomplete.avif)

![Webchat mit Anhänge-Tray für vorgemerkte Bilder oder Dokumente im Eingabefeld](/docs/images/kb/mgmt/13-chat-drawer/chat-attachment-tray.avif)

### Modell- und Unterhaltungssteuerung

- Wählen Sie im oberen Einstellungsbalken das gewünschte Sprachmodell, starten Sie neue Unterhaltungen oder wechseln Sie zwischen gespeicherten Konversationen.
- **Laufende Antwort abbrechen:** Klicken Sie während einer laufenden Generierung oder Werkzeugausführung auf **Abbrechen** — der Server bricht KI-Stream, Unteragenten und laufende Skripte sauber ab, hält den Gesprächsverlauf konsistent und rechnet nur bis dahin verbrauchte Tokens ab.
- **Unterhaltung verzweigen (Fork):** Über das Verzweigen-Symbol ab einer früheren Benutzer-Nachricht erstellen Sie eine neue unabhängige Kopie des Gesprächs bis genau zu diesem Punkt (sogar während die ursprüngliche Konversation weiter unten noch arbeitet), um alternative Wege auszuprobieren.
- **Kompaktieren:** Sehr lange Unterhaltungen lassen sich zusammenfassen, um Kontext zu sparen.

![Modellauswahl und Konversationseinstellungen im oberen Bereich des Chat-Drawers](/docs/images/kb/mgmt/13-chat-drawer/chat-model-settings.avif)

![Schaltfläche zum Verzweigen (Fork) einer Unterhaltung beim Hovern über eine Nachricht](/docs/images/kb/mgmt/13-chat-drawer/chat-message-fork-hover.avif)

## Datei-Arbeitsbereich (VFS — Virtual Filesystem)

Jedes Unternehmen besitzt einen eigenen, streng isolierten **Datei-Arbeitsbereich (VFS)** auf dem Server (unter Windows standardmäßig unter `C:\ProgramData\quixPosServer\data\vfs\`):
- **Typische Ordner:**
  - `skills/<name>/SKILL.md` — [Skills](/docs/applets-skills-und-timer) (bleiben beim Aufräumen des Arbeitsbereichs standardmäßig geschützt)
  - `applets/*.applet.js` — ausführbare [Applets](/docs/applets-skills-und-timer)
  - `attachments/` — hochgeladene Rechnungen, PDFs und Telegram-Dokumente
  - `images/` — z. B. Sicherungskopien vor KI-Bildbearbeitungen
  - Schreibgeschützte virtuelle Ansichten für Bilder und Datenbank-Abfragen
- Über die VFS-Ansicht in QuixPOS Mgmt können Sie Dateien durchsuchen, hoch- und herunterladen, umbenennen, direkt im integrierten Editor ansehen bzw. bearbeiten oder über [Einstellungen → Backups](/docs/backups-import-export-und-vfs) ältere Stände wiederherstellen.

![Datei-Arbeitsbereich (VFS Explorer) mit mandantenspezifischen Ordnern und Dateien](/docs/images/kb/mgmt/14-vfs-applets-skills/vfs-explorer.avif)

![Integrierter VFS-Text- und Markdown-Editor zum direkten Bearbeiten und Speichern neben dem KI-Chat](/docs/images/kb/mgmt/14-vfs-applets-skills/vfs-text-editor-md.avif)

## API-Guthaben überwachen (`Einstellungen → API-Guthaben`)

Im Tab **API-Guthaben** sehen Sie:
- den aktuellen **Guthabenstand** Ihres Unternehmens,
- eine chronologische **Transaktionsliste** (Verbrauch durch KI-Chats, Bildgenerierung, Websuche, Transkription sowie Aufladungen),
- Hinweise zur optionalen **automatischen monatlichen Guthaben-Aufladung** (auf dem Server gesteuert über `MONTHLY_CREDIT_TOPUP_ENABLED`).

![Einstellungen → API-Guthaben mit aktuellem Credit-Kontostand und filterbarem Transaktionsverlauf](/docs/images/kb/mgmt/02-settings-dialog/settings-api-guthaben.avif)

## Verwandte Themen

- [Applets, Skills und geplante Assistenten-Timer](/docs/applets-skills-und-timer) — Wiederverwendbare Skripte, Anleitungen und automatische Cron-Timer
- [Telegram-Bot einrichten und im Alltag nutzen](/docs/telegram-bot) — Denselben KI-Assistenten mobil über Telegram bedienen
- [Artikelbilder, Bildupload und KI-Hintergrund-/Mosaik-Generierung](/docs/artikelbilder-und-hintergrundgenerierung) — Artikelbilder direkt per Klick im KI-Chat bearbeiten
- [Wareneingang erfassen mit PDF-/Rechnungs-Belegscan und OCR](/docs/wareneingang-und-belegscan) — Rechnungen im Chat auslesen und in den Wareneingang übernehmen
- [Fehlerbehebung: KI-Chat, Bildgenerierung (422) und Telegram-Bot](/docs/ki-bildgenerierung-und-telegram-fehler) — Hilfe bei fehlendem API-Key, Guthaben oder Chat-Hängern
