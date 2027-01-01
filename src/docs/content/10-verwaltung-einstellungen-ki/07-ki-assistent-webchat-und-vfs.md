---
id: ki-assistent-webchat-und-vfs
title: KI-Assistent (Webchat), Datei-Arbeitsbereich (VFS) und API-Guthaben
description: Dieses Dokument beschreibt den integrierten KI-Assistenten (Webchat) in QuixPOS Mgmt samt Dateianhängen, @-Erwähnungen, Sprachaufnahme, laufender…
---

# KI-Assistent (Webchat), Datei-Arbeitsbereich (VFS) und API-Guthaben

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument beschreibt den integrierten **KI-Assistenten (Webchat)** in QuixPOS Mgmt samt Dateianhängen, `@`-Erwähnungen, Sprachaufnahme, laufender Abbruch-Funktion, Konversations-Verzweigung (Fork) und automatischem **OpenRouter-Guthaben-Warnbanner (`< $1`)**, erklärt den mandantenspezifischen **Datei-Arbeitsbereich (VFS)** und zeigt, wie OpenRouter-Key-Guthaben (**Einstellungen → Einstellungen**) sowie Dienst-Credits (**Einstellungen → API-Guthaben**) überwacht werden.

## Voraussetzungen für den KI-Assistenten

Um den KI-Assistenten in QuixPOS Mgmt zu nutzen, muss entweder:
- ein eigener **OpenRouter API-Key** unter [Einstellungen → Einstellungen](/docs/einstellungen-dialog-und-rechte) (`keys.openrouter`) hinterlegt sein, **oder**
- der Server stellt ein zentrales Dienst-Guthaben bereit, dessen Kontostand unter **Einstellungen → API-Guthaben** verwaltet wird.

Für Web-, Bild- und Preisrecherchen durch den Assistenten ist zusätzlich optional **Serper** (`keys.serper`) konfigurierbar. Über **Prä Prompt** und **Post Prompt** können Administratoren unternehmensspezifische Verhaltensregeln für jede Unterhaltung vorgeben.

## Den KI-Webchat im Alltag bedienen

Öffnen Sie die schwebende **Chat-Schaltfläche** in QuixPOS Mgmt, um die verschieb- und größenverstellbare Seitenleiste (Chat-Drawer, standardmäßig komfortable **`920 px`** breit für Tabellen, Code und Split-Ansichten) einzublenden.

### Vollzugriff auf Ihr ERP im Mandantenkontext

Der Assistent arbeitet automatisch angemeldet im aktuell gewählten Unternehmen und kann über bis zu **29 Werkzeuge** Artikel suchen, Produktfotos recherchieren und bearbeiten, Lieferantenrechnungen auslesen und direkt in den [Wareneingangs-Entwurf](/docs/wareneingang-und-belegscan) eintragen, Marktpreise und Margen berechnen, Excel-/PDF-Auswertungen im VFS erzeugen, Ihre aktuelle Seite in QuixPOS Mgmt öffnen (`set_user_route`) oder Rückfragen über interaktive Auswahlfelder (`ask_user`) stellen. Auf Detailseiten (z. B. im Tab **Beschreibung** eines Artikels) lässt sich der Chat-Drawer zudem direkt mit vorausgefülltem Artikelkontext öffnen.

![Wochenbericht-Gesamtübersicht im KI-Chat: 4 parallele Werkzeugwellen, inline eingebettetes AVIF-Titelbild, KPI-Tabelle und Telegram-Team-Info](/docs/images/kb/promo/crops/crop-04-weekly-executive-hero.avif)

![Direktstart des Chat-Drawers aus einer Artikel-Detailseite (Tab „Beschreibung“) mit vorausgefüllter SKU-Referenz](/docs/images/kb/mgmt/13-chat-drawer/chat-opened-from-article-desc.avif)

![Interaktive Rückfrage (AskUserPrompt) im Chat-Drawer mit anklickbaren Optionen zur geführten Auswahl](/docs/images/kb/promo/desktop-1920x1200/09-ask-user-prompt-active.avif)

![Nach Auswahl einer Option: Automatische Benutzerführung zur Artikel-Detailseite LED-PRO-100 samt Nachbestell-Tabelle im Chat](/docs/images/kb/promo/desktop-1920x1200/10-guided-article-navigation.avif)

> [!TIP]
> **Praxistipp:** Über 30 weitere reale Interaktionsbeispiele (Produktfoto-Suche, Rechnungs-Entwurf, Marktpreisanalyse, Subagenten und mobile Ansichten) finden Sie unter [KI-Assistent in der Praxis: Interaktionsbeispiele & Workflows](/docs/ki-praxisbeispiele-und-workflows). Alle technischen Parameter, Limits und Modellschlüssel sind unter [KI-Werkzeuge, Modelle, Kontext & technische Details](/docs/ki-werkzeuge-architektur-und-technik) dokumentiert.

### `@`-Erwähnungen, Anhänge und Sprachaufnahme

- **`@`- und `§`-Erwähnungen:** Tippen Sie `@`, um direkt Dateien aus dem VFS anzupinnen, oder `§`, um gezielt eines der KI-Werkzeuge über seinen deutschen Namen anzusprechen (z. B. `§Artikelsuche`, `§Bildersuche`, `§[Datei bearbeiten]`).
- **Anhänge & Dokumente:** Ziehen Sie PDFs, Bilder, CSV- oder Excel-Dateien direkt in das Eingabefeld (Vorschau-Tray für vorgemerkte Anhänge; hochgeladene Dateien landen strukturiert im VFS unter `attachments/`). Für die KI-Bildanalyse (`analyze_image`) nutzt der Server das konfigurierte Vision-Modell (`modelslugvision`, Standard **`google/gemma-4-31b-it`**, bis `1536 px` inkl. automatischem Schachbrett-Hintergrund bei Transparenz).
- **Sprachaufnahme:** Über das Mikrofon-Symbol diktieren Sie Anfragen per Sprache; der Server transkribiert die Aufnahme automatisch über das konfigurierte Transkriptionsmodell (`modelslugtranscribe`, Standard `microsoft/mai-transcribe-2.5`).

![Kontext-Auswahl über @-Erwähnungen für Dateien und Werkzeuge im Chat-Eingabefeld](/docs/images/kb/mgmt/13-chat-drawer/chat-mention-autocomplete.avif)

![Webchat mit Anhänge-Tray für vorgemerkte Bilder oder Dokumente im Eingabefeld](/docs/images/kb/mgmt/13-chat-drawer/chat-attachment-tray.avif)

### Modell- und Unterhaltungssteuerung

- **Modellauswahl & Konversationen:** Wählen Sie im oberen Einstellungsbalken das gewünschte Sprachmodell — standardmäßig **`Luna`** (`openai/gpt-6-luna`), daneben stehen **`Sol`** (`openai/gpt-6.2-sol`), **`Terra`** (`openai/gpt-6.1-terra`) und **`Gemini Helium`** (`google/gemini-helium`) samt Geschwindigkeits-Modi (**`Floor`**, **`Normal`**, **`Nitro`**) und Reasoning-Stufe als Schnellauswahl bereit —, starten Sie neue Unterhaltungen oder wechseln Sie zwischen gespeicherten Webchat- und Telegram-Konversationen. Schreibgeschützte Telegram-Verläufe (blaues Telegram-Symbol) zeigen gesendete Telegram-VFS-/Artikelbilder direkt inline an und lassen sich bei Bedarf auch direkt aus dem Konversations-Dropdown löschen. Im Webchat werden eingebettete VFS-Bilder direkt als Rohbild (`?raw=1`) ohne dunkle Vorschaubalken dargestellt.
- **Laufende Antwort abbrechen:** Klicken Sie während einer laufenden Generierung oder Werkzeugausführung auf **Abbrechen** — der Server bricht KI-Stream, Unteragenten und laufende Skripte sauber ab, hält den Gesprächsverlauf konsistent und rechnet nur bis dahin verbrauchte Tokens ab.
- **Unterhaltung verzweigen (Fork):** Über das Verzweigen-Symbol ab einer früheren Benutzer-Nachricht erstellen Sie eine neue unabhängige Kopie des Gesprächs bis genau zu diesem Punkt (sogar während die ursprüngliche Konversation weiter unten noch arbeitet), um alternative Wege auszuprobieren.
- **Kompaktieren, Kontext & Gesamtkosten:** Klicken Sie im Verbrauchs-Chip auf **`Kontext: ~…`**, um die detaillierte Token-Prognose für den nächsten Aufruf anzuzeigen, oder auf **`Compact`**, um lange Unterhaltungen sauber in eine frische Konversation mit kompaktem Projektstand zu überführen. Die angezeigte Kostensumme umfasst dabei sämtliche kostenpflichtigen Schritte der Konversation (OpenRouter LLM-Tokens, Bildanalyse `analyze_image`, Bildbearbeitung `edit_image`, Serper-Web-/Bild-/Preissuchen, Telegram-Medien sowie Webchat-Sprachtranskription). Vor großen oder kostenpflichtigen Sammeländerungen (z. B. Hintergrundänderung für viele Katalogbilder) ermittelt der Assistent zudem vorab Umfang sowie geschätzte API-Kosten und bittet per `ask_user` um Ihre ausdrückliche Bestätigung.

![Anklickbares Kontext-Popover im Verbrauchs-Chip mit detaillierter Schätzung für den nächsten Modellaufruf](/docs/images/kb/promo/desktop-1920x1200/14-usage-context-popover.avif)

![Neu angelegte komprimierte Konversation mit Hinweis „Komprimierter Kontext“ nach Klick auf Compact](/docs/images/kb/promo/desktop-1920x1200/15-compacted-conversation.avif)

![Modellauswahl und Konversationseinstellungen im Chat-Drawer (920 px) mit Standardmodell Luna (openai/gpt-6-luna), Sol, Terra, Gemini Helium sowie Geschwindigkeit und Reasoning](/docs/images/kb/mgmt/kb-extra/chat-model-settings-luna.avif)

![Schaltfläche zum Verzweigen (Fork) einer Unterhaltung beim Hovern über eine Nachricht](/docs/images/kb/mgmt/13-chat-drawer/chat-message-fork-hover.avif)

## Datei-Arbeitsbereich (VFS — Virtual Filesystem)

Jedes Unternehmen besitzt einen eigenen, streng isolierten **Datei-Arbeitsbereich (VFS)** auf dem Server (unter Windows standardmäßig unter `C:\ProgramData\quixPosServer\data\vfs\`):
- **Typische Ordner:**
  - `skills/<name>/SKILL.md` — [Skills](/docs/applets-skills-und-timer) (bleiben beim Aufräumen des Arbeitsbereichs standardmäßig geschützt; zusätzlich stellt der Server die komplette 3-Ebenen-**QuixPOS Wissensdatenbank** als schreibgeschütztes virtuelles Skill-Verzeichnis **`skills/quixpos-kb/`** sowie API-Skills `skills/api-*` direkt im Arbeitsspeicher bereit)
  - `applets/*.applet.js` — ausführbare [Applets](/docs/applets-skills-und-timer)
  - `attachments/` — hochgeladene Rechnungen, PDFs und Telegram-Dokumente
  - `images/` — heruntergeladene Bildkandidaten (`search_images`), erzeugte AVIF-Titelbilder (`edit_image`) und Sicherungskopien vor Bildbearbeitungen
  - `errors/` — automatisch angelegte, bereinigte Fehlerprotokolle (`errors/llm-error-*.json`, sensible API-Schlüssel werden automatisch geschwärzt) bei Upstream-Fehlern
  - Schreibgeschützte virtuelle Ansichten für Bilder und Datenbank-Abfragen
- Über die VFS-Ansicht in QuixPOS Mgmt können Sie Dateien durchsuchen, hoch- und herunterladen, umbenennen, direkt im integrierten Editor oder Bildbetrachter ansehen bzw. bearbeiten oder über [Einstellungen → Backups](/docs/backups-import-export-und-vfs) ältere Stände wiederherstellen.

![Datei-Arbeitsbereich (VFS Explorer) mit mandantenspezifischen Ordnern und Dateien](/docs/images/kb/mgmt/14-vfs-applets-skills/vfs-explorer.avif)

![VFS-Split-View neben dem KI-Chat: Direktes Öffnen und Bearbeiten der vom Assistenten erzeugten Checkliste notizen/lieferanten-aufnahme.md](/docs/images/kb/promo/desktop-1920x1200/20-vfs-knowledge-editor-split.avif)

## OpenRouter-Key-Guthaben & Warnbanner im Chat überwachen

Nutzt Ihr Unternehmen einen eigenen **OpenRouter API-Key** (`keys.openrouter`), überwacht QuixPOS automatisch dessen Status und Restbudget über die OpenRouter-Schnittstelle (serverseitig `30 s` zwischengespeichert, manuell jederzeit aktualisierbar):

- **Live-Key-Info-Karte unter `Einstellungen → Einstellungen`:** Direkt unterhalb des Felds **OpenRouter API-Key** erscheinen Status-Abzeichen (**`Key aktiv`**, orange **`Niedriges Guthaben (< $1)`**, rot **`Guthaben aufgebraucht`** oder Fehlermeldung *„OpenRouter API-Key ungültig oder widerrufen.“*), gekürzte Key-Bezeichnung, verbleibendes Budget samt Fortschrittsbalken, Reset-Zeitraum (*Täglich* / *Wöchentlich* / *Monatlich*) und Reset-Zeitpunkt, Verbrauchs-Aufschlüsselung (**Heute**, **Woche**, **Monat**, **Gesamt** sowie ggf. **BYOK**, **Free-Anfragen heute** und Ablaufdatum) und ein **Aktualisieren**-Symbol. Nach dem Speichern von `keys.openrouter` oder `openrouter.apibaseurl` wird die Karte automatisch neu geladen.
- **Automatisches Warnbanner im KI-Chat (`< $1`):** Sinkt das verbleibende OpenRouter-Budget unter **`$1.00`**, blendet der Chat-Drawer automatisch direkt über dem Eingabefeld ein kompaktes, nicht blockierendes Warnbanner ein (**orange** bei niedrigem Guthaben, **rot** bei `$0.00` aufgebrauchtem Guthaben) — inklusive verbleibendem Betrag, Reset-Zeitpunkt und direkter **`Einstellungen`**-Schaltfläche. Das Banner wird beim Öffnen des Chat-Drawers, nach jeder abgeschlossenen Chat-Antwort sowie bei Einstellungsänderungen automatisch aktualisiert.

![Einstellungen → Einstellungen: OpenRouter Key-Info-Karte im Warnzustand „Niedriges Guthaben (< $1)“ mit Restbudget, Reset-Zeitpunkt und Verbrauchs-Aufschlüsselung](/docs/images/kb/mgmt/kb-extra/settings-openrouter-low-balance.avif)

![KI-Assistent (Chat-Drawer) mit automatischem orangefarbenem Warnbanner über dem Eingabefeld bei unter 1 USD OpenRouter-Restguthaben und Direktlink zu Einstellungen](/docs/images/kb/mgmt/kb-extra/chat-openrouter-low-balance.avif)

## Dienst-API-Guthaben überwachen (`Einstellungen → API-Guthaben`)

Im Tab **API-Guthaben** sehen Sie:
- den aktuellen **Guthabenstand** Ihres Unternehmens,
- eine chronologische **Transaktionsliste** (Verbrauch durch KI-Chats, Bildgenerierung, Websuche, Transkription sowie Aufladungen),
- Hinweise zur optionalen **automatischen monatlichen Guthaben-Aufladung** (auf dem Server gesteuert über `MONTHLY_CREDIT_TOPUP_ENABLED`).

![Einstellungen → API-Guthaben mit aktuellem Credit-Kontostand und filterbarem Transaktionsverlauf](/docs/images/kb/mgmt/02-settings-dialog/settings-api-guthaben.avif)

## Verwandte Themen

- [KI-Assistent in der Praxis: Interaktionsbeispiele & Workflows](/docs/ki-praxisbeispiele-und-workflows) — Über 30 visuelle Praxisbeispiele zu Bildersuche, Rechnungs-Entwurf, Marktpreisen, Subagenten und Telegram
- [KI-Werkzeuge, Modelle, Kontext & technische Details](/docs/ki-werkzeuge-architektur-und-technik) — Vollständige Referenz aller 29 Werkzeuge, Sandbox-Limits, Modellschlüssel und BYOK-Endpunkte
- [Applets, Skills und geplante Assistenten-Timer](/docs/applets-skills-und-timer) — Wiederverwendbare Skripte, Anleitungen und automatische Cron-Timer
- [Telegram-Bot einrichten und im Alltag nutzen](/docs/telegram-bot) — Denselben KI-Assistenten mobil über Telegram bedienen
- [Artikelbilder, Bildupload und KI-Hintergrund-/Mosaik-Generierung](/docs/artikelbilder-und-hintergrundgenerierung) — Artikelbilder direkt per Klick im KI-Chat bearbeiten
- [Wareneingang erfassen mit PDF-/Rechnungs-Belegscan und OCR](/docs/wareneingang-und-belegscan) — Rechnungen im Chat auslesen und in den Wareneingang übernehmen
- [Fehlerbehebung: KI-Chat, Bildgenerierung (422) und Telegram-Bot](/docs/ki-bildgenerierung-und-telegram-fehler) — Hilfe bei fehlendem API-Key, Guthaben oder Chat-Hängern
