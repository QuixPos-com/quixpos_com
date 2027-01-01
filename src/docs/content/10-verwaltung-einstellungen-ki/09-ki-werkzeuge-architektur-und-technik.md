---
id: ki-werkzeuge-architektur-und-technik
title: KI-Werkzeuge, Modelle, Kontext & technische Details
description: Dieses technische Referenzdokument erklärt alle 29 Werkzeuge (Tools) des QuixPOS KI-Assistenten mit ihren deutschen Bezeichnungen, Parametern, Grenzwerten…
---

# KI-Werkzeuge, Modelle, Kontext & technische Details

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses technische Referenzdokument erklärt alle **29 Werkzeuge (Tools)** des QuixPOS KI-Assistenten mit ihren deutschen Bezeichnungen, Parametern, Grenzwerten und Kanal-Verfügbarkeiten (Webchat, Subagent, Telegram), beschreibt die visuellen Statussymbole, vollständige Kosten- und Kontext-Popovers im Chat-Drawer, die Architektur von Subagenten, Kontext-Kompaktierung und isolierter Codesandbox, listet sämtliche KI-Modell- und BYOK-Endpunktschlüssel (`openrouter.apibaseurl`, `serper.apibaseurl`, `telegram.apibaseurl`, `modelslugvision`, `modelslugtranscribe`) auf und erläutert Datenschutz, Mandantenisolation sowie automatische Fehlerprotokolle (`errors/llm-error-*.json`).

## 1. Visuelle Elemente im Chat-Drawer richtig lesen

Über jeder Antwortblase protokolliert der [KI-Assistent](/docs/ki-assistent-webchat-und-vfs) seine Arbeitsschritte kompakt als interaktive Status-Symbole:

| UI-Element | Bedeutung & Interaktion |
| :--- | :--- |
| **Grünes Werkzeug-Symbol** | Werkzeugaufruf erfolgreich abgeschlossen. Ein Klick öffnet das **Werkzeug-Popover** mit Kurzbeschreibung (Statuslabel); über das Aufklapp-Symbol im Popover lassen sich vollständige Parameter und Ergebnisdaten einsehen. |
| **Aktives / graues Symbol mit Statuszeile** | Werkzeug wird aktuell auf dem Server ausgeführt; neben dem Symbol erscheint live die Kurzbeschreibung des laufenden Schritts. |
| **Rotes Werkzeug-Symbol** | Werkzeugaufruf ist fehlgeschlagen (z. B. ungültige SKU oder fehlende Berechtigung); der Assistent erhält die Fehlermeldung und kann sich im nächsten Schritt selbst korrigieren. |
| **Lila Gehirn-Symbol (Denkprozess / Reasoning)** | Zeigt bei Modellen mit aktiviertem Reasoning den internen Gedankengang. Ein Klick öffnet das scrollbare **Denkprozess-Popover**. |
| **Schaltfläche `Entwurf`** | Erscheint direkt neben erfolgreichen Aufrufen von `draft_delivery_manifest` (außer beim Leeren) und öffnet [Lieferung → Neu](/docs/wareneingang-und-belegscan) synchronisiert mit dem persistenten Entwurf. |
| **Inline-Bilder (`images/*.avif`)** | Im VFS gespeicherte Produkt- und Prüfbilder werden direkt in der Antwortblase samt Auflösung (`px`), Dateigröße und MIME-Typ gerendert. |
| **Verbrauchs- & Kontext-Chip** | Zeigt kumulierte Prompt- und Antwort-Tokens, vollständige API-Gesamtkosten (`$` — inkl. LLM-Tokens, Bildanalyse `analyze_image`, Bildbearbeitung `edit_image`, Serper-Aufrufe à `0,001 $`/Credit, Webchat-Sprachtranskription & Telegram-Medien), eine anklickbare **Kontext-Vorschau** (`Kontext: ~N`) für den nächsten Aufruf sowie die Schaltfläche **`Compact`**. |

![Denkprozess-Popover (lila Symbol) im Chat-Drawer beim Überprüfen der geplanten Werkzeugschritte](/docs/images/kb/promo/desktop-1920x1200/08-reasoning-popover.avif)

![Anklickbares Kontext-Popover im Verbrauchs-Chip mit Aufschlüsselung von Prompt, sichtbarer Antwort und Gesamt-Kontext](/docs/images/kb/promo/desktop-1920x1200/14-usage-context-popover.avif)

## 2. Vollständige Referenz aller 29 KI-Werkzeuge

Der KI-Assistent wählt — je nach Aufgabe und Kanal — aus bis zu **29 spezialisierten Werkzeugen**. Mit **`§`** im Chat-Eingabefeld können Sie gezielt einzelne Werkzeuge über ihren deutschen Namen erwähnen (z. B. `§Artikelsuche` oder `§[Datei bearbeiten]`).

### A. Warenwirtschaft, Suche & Kalkulation (5 Werkzeuge)

| Werkzeug-ID | Deutscher Name im Chat | Funktion & technische Grenzen | Verfügbar in |
| :--- | :--- | :--- | :--- |
| `dashback_request` | **Datenbankabfrage** | Führt authentifizierte REST-Anfragen (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) im aktuellen Mandantenkontext aus. Der Assistent lädt vorher den passenden API-Skill (`skills/api-<bereich>/SKILL.md`) für exakte Felder, Grenzwerte und Fehlercodes. | Webchat · Subagent · Telegram |
| `search_articles` | **Artikelsuche** | Volltextsuche über Artikelname, Marke, EAN, SKU und Lieferanten-SKU mit UND-Verknüpfung (alphabetisch sortiert, optional `exclude_words`, `offset`, `limit`). | Webchat · Subagent · Telegram |
| `ean_checksum` | **Barcodeprüfer** | Prüft oder berechnet Prüfziffern für **EAN-13**, **EAN-8**, **UPC-A** und **GTIN-14** (`validate`, `calculate`, `auto`). | Webchat · Subagent · Telegram |
| `net_gross_calc` | **Netto-Brutto Rechner** | Rechnet Einzel- oder Stapelbeträge (`items`) zwischen Netto und Brutto um (Standard-MwSt. `19 %`) und liefert neben gerundeten Anzeigewerten präzise Netto-API-Werte mit exakter 3-Nachkommastellen-Brutto-Treue. | Webchat · Subagent · Telegram |
| `api_suggestions_or_issues` | **Hinweisbox** | Meldet fehlende API-Funktionen, Fehler oder Verbesserungsvorschläge strukturiert zur Auswertung. | Webchat · Subagent · Telegram |

### B. Dokumente & Wareneingangs-Entwurf (3 Werkzeuge)

| Werkzeug-ID | Deutscher Name im Chat | Funktion & technische Grenzen | Verfügbar in |
| :--- | :--- | :--- | :--- |
| `pdf_read` | **PDFzuText** | Extrahiert Layout-Text aus PDFs (`format: "txt"`) oder rendert einzelne PDF-Seiten als PNG-Bilder in das VFS (`format: "png"`, konfigurierbare `dpi`), um gescannte Rechnungen per Bildanalyse zu lesen. | Webchat · Subagent · Telegram |
| `read_delivery_manifest_draft` | **Lieferungsentwurf lesen** | Liest den aktuellen persistenten Wareneingangs-Entwurf des Unternehmens samt sortierter Positionsliste. | Webchat · Subagent · Telegram |
| `draft_delivery_manifest` | **Lieferungsentwurf ausfüllen** | Schreibt live in den persistenten Entwurf hinter **Lieferung → Neu** (`update`, `add_items`, `update_item`, `delete_item`, `clear`) und löst eine Echtzeit-Aktualisierung per Server-Sent Events (SSE) aus. | Webchat · Subagent · Telegram |

### C. Bilder, Online-Suche & Vision (6 Werkzeuge)

| Werkzeug-ID | Deutscher Name im Chat | Funktion & technische Grenzen | Verfügbar in |
| :--- | :--- | :--- | :--- |
| `search_images` | **Bildersuche** | Durchsucht Google Images über Serper, lädt Treffer automatisch herunter, schneidet transparente Außenränder (**100 %**) sowie einfarbige Außenränder (**90 %**, unter Beibehaltung von 10 % sauberem Randabstand) auf allen vier Seiten automatisch zu, skaliert verhältnistreu auf **`width + height <= 2500`** und speichert sie als AVIF im VFS-Ordner `images/`. | Webchat · Subagent · Telegram |
| `analyze_image` | **Bildanalyse** | Analysiert **`1` bis `9` Bilder** aus dem VFS (`images/...`) oder dem Artikelbildspeicher (`image/<hash>`) über das konfigurierte Vision-Modell (`modelslugvision`, Standard **`google/gemma-4-31b-it`**) mit hoher Auflösung bis **`1536 × 1536 px`** (Einzelbild `1536×1536`, Vergleichsraster `2×1` bis `3×3` auf bis zu `1536×1536`, WebP Qualität `80`). Bilder mit **Alpha-Transparenz** (`alpha < 255`) werden automatisch auf ein sichtbares hellgrau-weißes Schachbrettmuster (`#ffffff` / `#cccccc`, Kachelgröße `8–32 px`) samt Hinweis an das Vision-Modell gerendert, sodass Freistellungen exakt geprüft werden können. Unterstützt Einzelbild-Beschreibung, Mehrbild-Vergleichsraster, Einzel-Zoom und beschriftete **Zoom-Raster** desselben Bildes über normalisierte Koordinaten (`x`, `y`, `width`, `height` jeweils `0..1`). | Webchat · Subagent · Telegram |
| `edit_image` | **Bildbearbeitung** | Generiert oder bearbeitet Bilder über das konfigurierte OpenRouter-Bildmodell (`modelslugimage`, Standard `meta/muse-image-2`) inkl. Referenzanhängen, Größenstufe und Seitenverhältnis; speichert AVIF im VFS (`width + height <= 2500`). | Webchat · Subagent · Telegram |
| `web_search` | **Websuche** | Google-Websuche über Serper.dev (`10` Treffer pro Seite, optionaler Zeitraumfilter `day`, `week`, `month`, `year`). Für Markt- und Händlerpreise bevorzugt der Assistent stattdessen gezielt `search_web_price`. | Webchat · Subagent · Telegram |
| `search_web_price` | **Preissuche** | Ruft aktuelle Händler- und Marktpreise gezielt in einem Schritt über Google Shopping (Serper) ab (bevorzugt gegenüber wiederholten `web_search`-Aufrufen). | Webchat · Subagent · Telegram |
| `url_get` | **Webdownload** | Lädt und extrahiert Text, Markdown und Metadaten einer Ziel-URL über Serper Scrape. | Webchat · Subagent · Telegram |

### D. Datei-Arbeitsbereich / VFS (5 Werkzeuge)

| Werkzeug-ID | Deutscher Name im Chat | Funktion & technische Grenzen | Verfügbar in |
| :--- | :--- | :--- | :--- |
| `find_files` | **Dateisuche** | Listet Dateien im VFS relativ zum Mandanten-Wurzelverzeichnis auf (`recursive`, max. Tiefe `3`, Standard `50`, max. `500` Einträge) — einschließlich virtueller Verzeichnisse wie **`skills/quixpos-kb/`** (komplette deutsche QuixPOS Wissensdatenbank) und `skills/api-*`. Mit `skills: true` werden alle aktiven Skills samt Titel aufgelistet. | Webchat · Subagent · Telegram |
| `read_file` | **Datei lesen** | Liest Text-, CSV-, JSON-, Markdown- und Skill-Dateien (inkl. virtueller Wissensdatenbank-Dokumente unter `skills/quixpos-kb/...`) zeilenweise mit Paginierung (`seek`, `limit`: Standard `400`, max. `5.000` Zeilen). | Webchat · Subagent · Telegram |
| `patch` | **Datei bearbeiten** | Erstellt, überschreibt oder bearbeitet Textdateien gezielt über geordnete Suchen-und-Ersetzen-Operationen (inkl. `skip_lines` für mehrfache Vorkommen). | Webchat · Subagent · Telegram |
| `rm` | **Datei löschen** | Löscht einzelne Dateien oder benutzerdefinierte Skills dauerhaft aus dem VFS. | Webchat · Subagent · Telegram |
| `reset_vfs` | **Dateispeicher löschen** | Leert temporäre Dateien, Bilder und Artefakte im VFS. Der Ordner **`skills/`** bleibt dabei standardmäßig geschützt (es sei denn, `include_skills: true` wird explizit übergeben). | Webchat · Subagent · Telegram |

### E. Codesandbox & Applets (1 Werkzeug)

| Werkzeug-ID | Deutscher Name im Chat | Funktion & technische Grenzen | Verfügbar in |
| :--- | :--- | :--- | :--- |
| `javascript_execute` | **Codesandbox** | Führt entweder Inline-JavaScript (`module.exports = ...`, asynchrone Aufgaben als IIFE) oder gespeicherte **`.applet.js`-Dateien** (mit typisiertem Eingabe- und Ausgabeschema) in einer vom Server isolierten Sandbox aus. | Webchat · Subagent · Telegram |

### F. Benutzerinteraktion, Kontext & Orchestrierung (5 Werkzeuge)

| Werkzeug-ID | Deutscher Name im Chat | Funktion & technische Grenzen | Verfügbar in |
| :--- | :--- | :--- | :--- |
| `ask_user` | **Rückfrage** | Pausiert die laufende Antwort, stellt eine präzise Frage mit bis zu **3 anklickbaren Optionen** plus Freitextfeld und setzt den Lauf exakt mit der gewählten Antwort fort. | Nur Webchat |
| `set_user_route` | **Benutzerführung** | Öffnet automatisch eine Zielseite in QuixPOS Mgmt (z. B. `/artikel/<SKU>`, `/kategorien`, `/lieferung/neu`, `/auftrag/angebot`, `/infos/statistics`). | Nur Webchat |
| `compact` | **Komprimieren** | Fasst eine lange Unterhaltung strukturiert in eine neue, kontextsparende Konversation zusammen (manuell über **Compact** oder autonom bis Tiefe `3`). | Webchat · Telegram |
| `subagent` | **Subagent** | Delegiert eine abgegrenzte Teilaufgabe in eine eigene persistierte Kind-Konversation inkl. gezielt vorgeladener Skills. | Webchat · Applets *(Tiefe 1)* |
| `scheduled_prompts` | **Geplante Prompts** | Liest, erstellt, ändert und löscht zeitgesteuerte Hintergrund-Aufgaben (`read`, `create`, `update`, `delete`) mit Cron-Ausdrücken in Zeitzone **`Europe/Berlin`**. | Webchat · Subagent · Telegram |

### G. Telegram-Kommunikation (4 Werkzeuge)

| Werkzeug-ID | Deutscher Name im Chat | Funktion & technische Grenzen | Verfügbar in |
| :--- | :--- | :--- | :--- |
| `list_telegram_users` | **Telegram-Benutzer** | Listet alle freigegebenen Telegram-Kontakte des Unternehmens (`chatId`, Name, Benutzername, Rolle). | Webchat · Subagent · Telegram *(wenn Telegram konfiguriert)* |
| `send_telegram_message` | **Telegram-Nachricht** | Sendet Markdown-Nachrichten gezielt an eine `chatId`, einen Namen/`@username` oder mit `admin_eyes_only: true` ausschließlich an Administratoren. | Webchat · Subagent · Telegram *(wenn Telegram konfiguriert)* |
| `telegram_send_vfs_file` | **Telegram-Datei senden** | Sendet Dateien (PDF, Excel, CSV, Bilder) direkt aus dem VFS in den aktuellen Telegram-Chat. Rasterbilder (inkl. AVIF) werden standardmäßig automatisch als JPEG-Foto inline versendet (`as_photo: false` erzwingt Dokument-Versand). | Nur Telegram |
| `telegram_send_api_image` | **Telegram-Bild senden** | Ruft Artikel-, Kategorie- oder Markenbilder über ihren 8-stelligen Bild-Hash (`full_hash`) oder API-Pfad (`/image/…`, `/thumb/…`) ab und sendet sie direkt als Foto in den Telegram-Chat. | Nur Telegram |

## 3. Technische Architektur, Grenzwerte & Schutzmechanismen

### Isolierte Codesandbox (`javascript_execute`)
- **Laufzeit- & Ausgabelimits:** Timeout konfigurierbar von **`1.000 ms`** bis **`600.000 ms`** (Standard: **`60.000 ms`**); maximale Standardausgabe **`20.000` Zeichen** (Standardwert).
- **Vorinstallierte Laufzeit-Helfer (ohne `require`/`import`):**
  - `fs` — streng begrenzt auf relative Pfade im VFS des Mandanten (absolute Pfade und Pfadausbrüche mit `..` werden blockiert),
  - `fetch("/api/...")` — automatisch im Kontext des angemeldeten Benutzers und Mandanten authentifizierte Loopback-Abfragen,
  - `ExcelJS` & `PDFDocument` — direkte Erzeugung von Excel-Arbeitsmappen (`.xlsx`) und formatierten PDF-Dokumenten im VFS,
  - `optimizeImage` — deterministische Bildverarbeitung (`image`: `Buffer | Uint8Array | vfsPath | svgString`, `raw`: `{ width, height, channels?: 3 | 4 }` für direkte Rohpixel-Codierung, `crop`, `width`, `height`, `fit`: `"contain" | "cover" | "fill"`, `background`, `flatten`, `removeSolidBorder`: `true | { tolerance?, feather?, maxFloodRatio?, minBorderUniformity? }`, `protectDarkForeground`: `boolean`, `format`: `"webp" | "avif" | "png" | "jpeg" | "raw" | "none" | "thumbhash"`, `quality`, `speed`); liefert neben `{ data, width, height, originalWidth, originalHeight, originalFormat, format }` auch **`hasAlpha`**, **`origHasAlpha`**, **`removedBorder`**, **`borderCoverage`** und **`invertedDarkForeground`** zurück. Mit `removeSolidBorder: true` entfernt die Sandbox einfarbige Außenränder lokal per 4-Wege-Flood-Fill samt 1-Pixel-Kantenglättung und Sicherheitsabbruch (auch im kostenlosen Dry-Probe mit `format: "none"` prüfbar); `protectDarkForeground: true` invertiert dunkle Monochrom-Logos (`>= 75 %` dunkle, entsättigte Vordergrundpixel) beim Einbetten auf dunkle Hintergründe (`luma < 50`) automatisch zu gut lesbarem Weiß, während farbige Logos unverändert bleiben — ganz ohne generative KI (`edit_image`),
  - `Buffer` — vollständige Lese- und Schreibmethoden (`readInt*`, `readUInt*`, `writeInt*`, `writeUInt*`) für binäre Bild- und Dateiverarbeitung in `dashrust` und `dashback`,
  - `crypto` — WebCrypto-Funktionen (z. B. SHA-256),
  - `subagent({ task, skills?, maxIterations?, conversationId?, model?, timeoutMs? })` — ausschließlich innerhalb von `.applet.js`-Dateien verfügbar; pausiert den Applet-Timeout während der Subagent arbeitet (`timeoutMs`: `5 s` bis `600 s`, Standard `300 s`).

![VFS-Split-View mit den 6 Standard-Applets neben einer laufenden Auswertung über die isolierte Codesandbox](/docs/images/kb/promo/desktop-1920x1200/12-vfs-applets-split.avif)

### Subagenten-Orchestrierung & Rekursionsschutz
- **Strenge Tiefe `1`:** Ein Hauptchat (Tiefe `0`) oder ein Applet kann Subagenten (Tiefe `1`) starten; ein Subagent kann **niemals** weitere Subagenten starten, keine Benutzer-Rückfragen stellen (`ask_user`) und nicht die Oberfläche steuern (`set_user_route`).
- **Iterationsbudget:** Interaktive Subagenten laufen mit **`10` bis `50` Iterationen** (Standard: **`20`**); zeitgesteuerte Aufgaben aus **Assistent Timer** nutzen standardmäßig **`15` Iterationen**.
- **Saubere Rückgabe & Transparenz:** Der Hauptchat erhält nur die verdichtete Abschlussantwort samt Byte-Protokoll der Werkzeugaufrufe; das vollständige Protokoll bleibt als eigene Kind-Konversation (`↳`) im Dropdown erhalten und lässt sich jederzeit inspizieren oder einzeln abbrechen.
- **Planungs- & Kostenbestätigungsregel:** Bei mehrstufigen, weitreichenden oder kostenpflichtigen Sammeländerungen (z. B. Massen-Bildbearbeitung oder Änderungen an vielen Artikeln) plant der Assistent strukturiert vorab (mit transparenten Werkzeug-Kostenhinweisen), prüft kostenlos die Anzahl der betroffenen Elemente bzw. nötigen kostenpflichtigen API-Aufrufe und holt vor der Ausführung über `ask_user` eine ausdrückliche Kosten- und Umfangsbestätigung ein.

![Geöffnete Subagent-Kindkonversation mit eigener Kopfzeile „Subagent-Konversation“ und direktem Rücksprung zum Hauptchat](/docs/images/kb/promo/desktop-1920x1200/18-subagent-child-view.avif)

### Kontext-Kompaktierung, Parallele Werkzeugaufrufe & Verzweigen (Fork)
- **Parallele Werkzeugwellen:** Ruft ein Sprachmodell mehrere Werkzeuge in einer einzigen Antwort parallel auf, führt der Server sie gebündelt aus und bewahrt die komplette parallele Aufrufgruppe unverändert in der Gesprächshistorie auf, damit Folgerunden den exakten Verlauf sehen.
- **Kompaktieren (`compact`):** Über die Schaltfläche **Compact** (im Webchat sowie als **`🗜 Komprimieren`** bzw. `/compact` in Telegram) — oder autonom durch das Modell selbst (begrenzt auf maximal **`3` autonome Verdichtungen** hintereinander) — wird der wesentliche Projektstand in eine neue Konversation übernommen, sodass lange Arbeitssitzungen schnell und kostengünstig bleiben.
- **Verzweigen (Fork):** Beim Hovern über eine Benutzer-Nachricht erzeugt die Fork-Schaltfläche eine unabhängige Kopie bis exakt vor diese Nachricht — selbst dann, wenn die Ursprungskonversation noch aktiv arbeitet.

![Neu angelegte Konversation nach dem Kompaktieren mit Hinweis „Komprimierter Kontext“](/docs/images/kb/promo/desktop-1920x1200/15-compacted-conversation.avif)

## 4. Modell-, Vision-, Transkriptions- & BYOK-Endpunkt-Konfiguration

Neben den API-Schlüsseln (`keys.openrouter`, `keys.serper`, `keys.telegram`) kennt QuixPOS folgende verifizierte Unternehmens-Einstellungen (gepflegt unter [Einstellungen → Einstellungen](/docs/einstellungen-dialog-und-rechte) bzw. über die Einstellungs-API):

| Schlüssel (`key`) | Standardwert | Funktion |
| :--- | :--- | :--- |
| `modelslug` | **`openai/gpt-6-luna`** | Standard-Sprachmodell (**Luna**; weitere Schnellauswahl-Presets im Chat-Drawer: **`openai/gpt-6.2-sol`** / *Sol*, **`openai/gpt-6.1-terra`** / *Terra* und **`google/gemini-helium`** / *Gemini Helium*) |
| `modelslugflag` | **`floor`** | OpenRouter-Routing-Flag (`floor` für kosteneffizientes Routing, leer für `Normal` oder `nitro` für maximale Geschwindigkeit) |
| `default-model` | *(leer)* | Optionaler direkter Modell-Override inkl. Flag |
| `modelreasoning` | **`medium`** | Reasoning-Stufe für Denkprozess-Modelle |
| `modelslugimage` | **`meta/muse-image-2`** | Primäres KI-Bildmodell für `edit_image` und Matrix-Hintergründe |
| `modelslugimagefallback` | **`qwen/qwen-image-2.1-turbo`** | Automatisches Ausweich-Bildmodell bei Inhaltsfilter-Ablehnungen (HTTP `422`) |
| `modelslugremovebg` | **`recraft/remove-background`** | Modell für die automatische Hintergrundfreistellung (`POST /image/{fullHash}/remove-background`; bereits transparente Freistellungen mit `> 0,5 %` Alpha und sichtbarem Vordergrund werden lokal kostenlos als `local/passthrough-alpha` ohne API-Kosten durchgereicht) |
| `modelslugvision` | **`google/gemma-4-31b-it`** | Vision-Modell für Bildanalyse (`analyze_image` bis `1536 px` inkl. Alpha-Schachbrett-Rendering) und eingehende Telegram-Fotos *(im zentralen Dienst-Credit-Modus über `OPENROUTER_SERVICE_VISION_MODEL` konfigurierbar)* |
| `modelslugtranscribe` | **`microsoft/mai-transcribe-2.5`** | Sprach-zu-Text-Modell für Mikrofon-Diktate im Webchat und Telegram-Sprachnachrichten |
| `openrouter.apibaseurl` | `https://openrouter.ai/api/v1` | Optionaler eigener OpenAI-/OpenRouter-kompatibler Endpunkt (z. B. Firmen-Gateway, Proxy oder lokaler Test-Simulator) — greift **nur bei eigenem `keys.openrouter`** |
| `serper.apibaseurl` | `https://google.serper.dev` | Optionaler eigener Endpunkt für Bild-, Web- und Preissuche — greift **nur bei eigenem `keys.serper`** |
| `telegram.apibaseurl` | `https://api.telegram.org` | Optionaler eigener Bot-API-Endpunkt (z. B. selbst gehosteter lokaler Telegram Bot API Server) — greift **nur bei eigenem `keys.telegram`** |
| `tavily.apibaseurl` *(ausgeblendet)* | *(Tavily Standard)* | Optionaler Legacy-/API-Endpunkt für `keys.tavily` (in der Oberfläche ausgeblendet, da Standard-Web-, Bild- und Preissuche über Serper erfolgen) |

> [!IMPORTANT]
> **Sicherheitshinweis (BYOK-Endpunkte):** Eigene `*.apibaseurl`-Werte werden ausschließlich berücksichtigt, wenn das Unternehmen seinen eigenen API-Schlüssel (`keys.*`) hinterlegt hat. Bei Nutzung zentraler Dienst-Credits bleiben stets die offiziellen, vom Server vorgegebenen Endpunkte aktiv, sodass niemals Server-Zugangsdaten an fremde Adressen umgeleitet werden können.

> **OpenRouter-Key-Guthabenprüfung (`GET /api/company/openrouter/key`):** Bei hinterlegtem `keys.openrouter` fragt der Server (serverseitig `30 s` zwischengespeichert, per `?refresh=1` erzwingbar) OpenRouters `/auth/key` ab und zeigt Restguthaben, Limit, Reset-Zyklus und Verbrauch direkt in der **OpenRouter Key-Info-Karte** unter [Einstellungen → Einstellungen](/docs/einstellungen-dialog-und-rechte) an. Liegt das verbleibende Guthaben unter **`$1`**, blendet der Chat-Drawer automatisch das Warnbanner über dem Eingabefeld ein.

> **Vollständige Kostenabrechnung & Anzeige:** Sowohl der Verbrauchs-Chip im Webchat als auch die eigene **`Kosten: $…`**-Zeile in Telegram erfassen sämtliche kostenpflichtigen Modell- und Werkzeugaufrufe einer Konversation zusammenhängend — einschließlich OpenRouter-LLM-Tokens, Vision-Analysen (`analyze_image`), KI-Bildbearbeitung (`edit_image`), Serper-Recherchen (`search_images`, `web_search`, `search_web_price`, `url_get` zu je `0,001 $` pro Credit), Telegram-Medien sowie Webchat-Sprachtranskription.

## 5. Mandantenisolation, Datenschutz & bereinigte Fehlerprotokolle (`errors/`)

- **Strenge Mandantentrennung:** Jede Datenbankabfrage, jede Artikelsuche, jeder Wareneingangs-Entwurf, jede Telegram-Chat-Freigabe und das gesamte VFS sind strikt an das aktive Unternehmen gebunden. Ein Zugriff auf fremde Mandantendaten ist technisch ausgeschlossen.
- **Automatische Fehlerprotokolle im VFS (`errors/llm-error-*.json`):** Schlägt ein Upstream-Aufruf an den KI-Anbieter fehl (z. B. HTTP `400`, `429` oder `5xx`), speichert der Server automatisch ein Diagnoseprotokoll im VFS unter `errors/llm-error-<Zeitstempel>-….json` und verweist im Fehlerbanner direkt auf diesen Pfad. Alle API-Schlüssel, Bearer-Tokens und sensiblen Zugangsdaten werden vor dem Schreiben automatisch geschwärzt, sodass die Datei sicher zur Fehlersuche geprüft oder an den Support weitergegeben werden kann.
- **Rollen- und Rechteprüfung (RBAC):** Alle über den KI-Assistenten ausgeführten Aktionen unterliegen exakt denselben Rollenrechten (**Benutzer** vs. **Administrator**) wie die reguläre Oberfläche — ein Benutzer ohne Admin-Rechte kann auch per KI-Chat keine geschützten Admin-Funktionen wie Einladungs-PINs oder Firmen-API-Schlüssel ändern.

## Verwandte Themen

- [KI-Assistent in der Praxis: Interaktionsbeispiele & Workflows](/docs/ki-praxisbeispiele-und-workflows) — 30+ visuelle Praxisbeispiele aller KI-Workflows in QuixPOS Mgmt und Telegram
- [KI-Assistent (Webchat), Datei-Arbeitsbereich (VFS) und API-Guthaben](/docs/ki-assistent-webchat-und-vfs) — Bedienung des Chat-Drawers, Anhänge, Sprachaufnahme und API-Guthaben
- [Applets, Skills und geplante Assistenten-Timer](/docs/applets-skills-und-timer) — Die 6 Standard-Applets, 8 Standard-Skills und Cron-Timer im Detail
- [Telegram-Bot einrichten und im Alltag nutzen](/docs/telegram-bot) — Telegram-Medienwerkzeuge, `Kosten:`-Anzeige und Steuerbefehle
- [Einstellungen-Dialog: Alle 15 Tabs und Sichtbarkeitsregeln](/docs/einstellungen-dialog-und-rechte) — Übersicht aller Konfigurationsschlüssel und Sichtbarkeitsregeln
- [Fehlerbehebung: KI-Chat, Bildgenerierung (422) und Telegram-Bot](/docs/ki-bildgenerierung-und-telegram-fehler) — Diagnose von `errors/llm-error-*.json`, HTTP `422` und Telegram-Fehlern
