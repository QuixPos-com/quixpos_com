---
id: ki-praxisbeispiele-und-workflows
title: KI-Assistent in der Praxis: Interaktionsbeispiele & Workflows
description: Dieses Praxishandbuch zeigt anhand realer deutscher Beispiel-Dialoge und hochauflösender Bildschirmfotos, wie der KI-Assistent in QuixPOS Mgmt und Telegram…
---

# KI-Assistent in der Praxis: Interaktionsbeispiele & Workflows

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Praxishandbuch zeigt anhand realer deutscher Beispiel-Dialoge und hochauflösender Bildschirmfotos, wie der **KI-Assistent in QuixPOS Mgmt und Telegram** im Tagesgeschäft arbeitet: Produktfotos über die Online-Bildersuche finden, visuell prüfen und freistellen, Lieferantenrechnungen (PDF) direkt in den Wareneingangs-Entwurf übernehmen, Marktpreise und Margen kalkulieren, interaktive Rückfragen und Benutzerführung nutzen, Auswertungs-Applets starten, mehrstufige Kundenangebote anlegen, Unterassistenten (Subagenten) delegieren, geplante Montags-Timer einrichten, Telegram-Medien versenden sowie den KI-Assistenten auf Desktop, Tablet und Smartphone bedienen.

## Ausgangslage: Arbeiten direkt auf Ihrem echten Artikel- und Auftragsbestand

Der [KI-Assistent](/docs/ki-assistent-webchat-und-vfs) arbeitet nicht isoliert, sondern direkt im angemeldeten Mandantenkontext auf Ihren Artikeln, Kategorien, Lagern, Lieferanten, Angeboten, Aufträgen und Ihrem [Datei-Arbeitsbereich (VFS)](/docs/ki-assistent-webchat-und-vfs). Jede gespeicherte Änderung (z. B. neue Preise, Produktfotos, Angebote oder Wareneingangs-Entwürfe) wird in Echtzeit an alle geöffneten Browser und gekoppelten Android-Kassen synchronisiert.

![Artikelliste in QuixPOS Mgmt mit gepflegten Studio-Produktfotos, Beständen, Kategorien und Bruttopreisen als Grundlage für KI-Workflows](/docs/images/kb/promo/desktop-1920x1200/00-catalog-studio-photos.avif)

![Auftragsübersicht unter Auftrag → Auftrag mit bestehenden Kundenbestellungen und Summen](/docs/images/kb/promo/desktop-1920x1200/23-orders-overview-populated.avif)

## 1. Produktfotos suchen, visuell prüfen und als Titelbild freistellen

Ein typischer Anwendungsfall bei neuen Artikeln: Sie bitten den Assistenten im Chat um passende Produktfotos für eine SKU (hier `LED-PRO-100`). Der Assistent kombiniert vier Werkzeuge vollautomatisch hintereinander:

1. **Bildersuche (`search_images`) & Artikelsuche (`search_articles`):** Lädt Kandidatenbilder über den konfigurierten Bildsuchdienst (Serper) als platzsparende AVIF-Dateien in den VFS-Ordner `images/` und prüft parallel die Stammdaten der SKU.
2. **Bildanalyse (`analyze_image`):** Vergleicht alle heruntergeladenen Kandidaten über das Vision-Modell auf Motivpassung, Schärfe, Wasserzeichen und störende Logos.
3. **Bildbearbeitung (`edit_image`):** Erzeugt ein druckreifes, quadratisches Titelbild (`1024×1024 px`, Format AVIF) auf reinweißem Studio-Hintergrund unter `images/led-pro-100-titelbild.avif`.
4. **Inline-Vorschau & Bewertungstabelle:** Zeigt das fertige Produktfoto samt Auflösung und Dateigröße direkt in der Chat-Antwort sowie in einer übersichtlichen Vergleichstabelle an.

![KI-Chat (Detailausschnitt): Produktfoto-Recherche, Qualitätsvergleich und direkt eingebettete AVIF-Vorschau in der Antwortblase](/docs/images/kb/promo/crops/crop-01-hero-photo-search.avif)

![Vollbildansicht in QuixPOS Mgmt mit geöffnetem Chat-Drawer nach Abschluss der Produktfoto-Suche und Freistellung](/docs/images/kb/promo/desktop-1920x1200/01-hero-photo-search-inline.avif)

Jeder einzelne Schritt bleibt vollständig transparent: Über das **lila Gehirn-Symbol** prüfen Sie die gedankliche Herleitung (*Denkprozess / Reasoning*) des Assistenten, und über das **Dateien-Symbol** in der Kopfzeile öffnen Sie den VFS-Split-View, um das erzeugte AVIF-Titelbild in voller Größe neben dem Chat zu kontrollieren.

![Geöffnetes Denkprozess-Popover (lila Symbol) im Chat-Drawer zur transparenten Einsicht in die Planung der Bildersuche](/docs/images/kb/promo/desktop-1920x1200/02-photo-search-tool-popover.avif)

![VFS-Split-View neben dem KI-Chat: Direktvorschau der erzeugten Datei images/led-pro-100-titelbild.avif auf transparentem Raster](/docs/images/kb/promo/desktop-1920x1200/04-vfs-generated-image-split.avif)

> [!TIP]
> **Praxistipp:** Weitere Möglichkeiten zur direkten Bildbearbeitung am Artikel (inkl. Hintergrund entfernen und Kategorie-Mosaik) finden Sie unter [Artikelbilder, Bildupload und KI-Hintergrund-/Mosaik-Generierung](/docs/artikelbilder-und-hintergrundgenerierung).

## 2. Lieferantenrechnung (PDF) direkt in den Wareneingangs-Entwurf übernehmen

Statt Lieferantenrechnungen manuell abzutippen, laden Sie die PDF-Rechnung in den Chat (oder legen sie im VFS ab) und beauftragen den Assistenten: *„Lies die Lieferantenrechnung RE-2026-4418 ein und erstelle einen Wareneingangs-Entwurf.“*

1. Der Assistent liest das Dokument über **`PDFzuText` (`pdf_read`)** seitenweise aus und gleicht alle erkannten Artikelnummern über **`Artikelsuche` (`search_articles`)** mit Ihrem Sortiment ab.
2. Über **`Lieferungsentwurf ausfüllen` (`draft_delivery_manifest`)** trägt er Belegtyp (`rechnung`), Lieferant, externe Belegnummer, Datum sowie sämtliche Positionen mit Menge, VPE, Einkaufspreis netto und Steuersatz in den persistenten Entwurf des Unternehmens ein und kontrolliert ihn abschließend mit **`Lieferungsentwurf lesen` (`read_delivery_manifest_draft`)**.
3. Direkt in der Symbolleiste über der Antwort erscheint die Schaltfläche **Entwurf**: Ein Klick navigiert QuixPOS Mgmt unmittelbar zu [Lieferung → Neu](/docs/wareneingang-und-belegscan) und lädt alle Positionen fertig ausgefüllt in das Formular.

![KI-Chat (Detailausschnitt): Ausgelesene Rechnungspositionen als Tabelle, Summenprüfung und direkte Schaltfläche „Entwurf“](/docs/images/kb/promo/crops/crop-02-invoice-delivery-draft.avif)

![Chat-Ansicht nach vollständiger Übernahme der Lieferantenrechnung RE-2026-4418 in den Wareneingangs-Entwurf](/docs/images/kb/promo/desktop-1920x1200/05-invoice-to-delivery-draft-chat.avif)

![Nach Klick auf „Entwurf“ (grün bestätigt): QuixPOS Mgmt öffnet Lieferung → Neu synchronisiert mit den vom KI-Assistenten erfassten Positionen](/docs/images/kb/promo/desktop-1920x1200/06-delivery-draft-live-form.avif)

## 3. Marktpreis-, Wettbewerbs- und Margenanalyse mit EAN-Prüfung

Für schnelle Einkaufs- und Preisentscheidungen kombiniert der Assistent interne Artikeldaten mit Live-Marktrecherche und exakter Steuer- und Barcode-Mathematik:

- **`Artikelsuche` (`search_articles`)** lädt den aktuellen Artikelstamm (`MON-ACT-5`).
- **`Preissuche` (`search_web_price`)** und **`Websuche` (`web_search`)** ermitteln aktuelle Straßenpreise, Lieferzeiten und Bewertungen deutscher Händler sowie die Hersteller-UVP.
- **`Barcodeprüfer` (`ean_checksum`)** validiert die Prüfziffer der EAN-13 (`4006381333931`).
- **`Netto-Brutto Rechner` (`net_gross_calc`)** berechnet exakte Netto- und Bruttobeträge sowie den empfohlenen Verkaufspreis unterhalb des Marktschnitts.

![KI-Chat (Detailausschnitt): Strukturierte Marktpreis-Tabelle mit Händlervergleich, EAN-Prüfung und konkreter Preisempfehlung](/docs/images/kb/promo/crops/crop-03-market-price-analysis.avif)

![Vollbildansicht der Marktpreis- und Margenanalyse für den Studiomonitor MON-ACT-5 im Chat-Drawer](/docs/images/kb/promo/desktop-1920x1200/07-market-price-analysis.avif)

![Geöffnetes Denkprozess-Popover (Reasoning) zur Nachvollziehbarkeit der kalkulierten Median- und Preisempfehlung](/docs/images/kb/promo/desktop-1920x1200/08-reasoning-popover.avif)

## 4. Interaktive Rückfragen (`ask_user`) und direkte Benutzerführung (`set_user_route`)

Wenn eine Anfrage mehrere sinnvolle Richtungen zulässt (z. B. *„Welche Top-Artikel stehen zur Nachbestellung an?“*), rät der Assistent nicht blind, sondern pausiert den Lauf über **`Rückfrage` (`ask_user`)** und blendet bis zu drei anklickbare Schaltflächen sowie ein Freitextfeld ein. Sobald Sie eine Option wählen (hier *„Studio-Beleuchtung (LED-PRO-100)“*), führt **`Benutzerführung` (`set_user_route`)** Sie automatisch auf die passende Detailseite `/artikel/LED-PRO-100` und liefert die konkrete Nachbestell-Empfehlung.

![Interaktive Rückfrage (AskUserPrompt) im Chat-Drawer: Der Lauf pausiert sauber und bietet anklickbare Auswahloptionen sowie eine freie Eingabe](/docs/images/kb/promo/desktop-1920x1200/09-ask-user-prompt-active.avif)

![Nach Auswahl der Option: Automatische Benutzerführung zur Artikel-Detailseite LED-PRO-100 mit konkreter Nachbestell-Tabelle im Chat](/docs/images/kb/promo/desktop-1920x1200/10-guided-article-navigation.avif)

## 5. Kennzahlen und Auswertungen über die Codesandbox & Applets

Für wiederkehrende Kennzahlen führt der Assistent mit **`Codesandbox` (`javascript_execute`)** sowohl die mitgelieferten [Standard-Applets](/docs/applets-skills-und-timer) (z. B. `v1-category-inventory.applet.js` und `v1-order-revenue-by-month.applet.js`) als auch maßgeschneiderte Inline-Berechnungen in einer isolierten Sandbox aus. Über das **Dateien**-Symbol behalten Sie alle verfügbaren Applets im VFS-Ordner `applets/` parallel im Blick.

![Auswertung von Kategoriebestand, Monatsumsatz, Lagerwert und Handelsspanne über die isolierte Codesandbox im KI-Chat](/docs/images/kb/promo/desktop-1920x1200/11-quickjs-applet-analytics.avif)

![VFS-Split-View mit geöffnetem Ordner applets/ (alle 6 Standard-Applets) direkt neben der Auswertungs-Konversation](/docs/images/kb/promo/desktop-1920x1200/12-vfs-applets-split.avif)

## 6. Mehrstufige Angebotsanlage, Kontext-Inspektion und Kompaktieren

Im selben Gesprächsverlauf lassen sich Recherche und Belegerstellung nahtlos kombinieren: Im ersten Schritt prüft der Assistent Bestand, Verkaufspreis und Beschreibung von `MIC-COND-1`; im zweiten Schritt legt er auf Zuruf direkt das Kundenangebot `ANG-2026-0142` für *Klangwerk Studio GmbH* inkl. 5 % Projektrabatt unter [Auftrag → Angebot](/docs/angebote-und-auftraege) an.

![Zweistufiger Angebotsdialog im KI-Chat: Erst Bestands- und Beschreibungsprüfung, dann direkte Anlage von Angebot ANG-2026-0142](/docs/images/kb/promo/desktop-1920x1200/13-multi-turn-quote-created.avif)

Unter der Antwort zeigt der Verbrauchs-Chip jederzeit Prompt-Tokens, Antwort-Tokens, geschätzte Kosten und die erwartete Kontextgröße beim nächsten Aufruf. Ein Klick auf **`Kontext: ~…`** öffnet die detaillierte Token-Aufschlüsselung; ein Klick auf **`Compact`** komprimiert lange Gespräche über das Werkzeug `compact` in eine frische, schlanke Konversation mit erhaltenem Projektstand.

![Anklickbares Kontext-Popover im Verbrauchs-Chip mit detaillierter Schätzung für den nächsten Modellaufruf](/docs/images/kb/promo/desktop-1920x1200/14-usage-context-popover.avif)

![Neu erzeugte, komprimierte Konversation mit Kennzeichnung „Komprimierter Kontext“ nach Klick auf Compact](/docs/images/kb/promo/desktop-1920x1200/15-compacted-conversation.avif)

## 7. Delegation an Unterassistenten (Subagenten-Hierarchie)

Umfangreiche Prüfaufgaben wie eine komplette Sortimentsprüfung über Artikelstammdaten, EAN-Prüfziffern, Produktfotos und hinterlegte Arbeitsanweisungen kann der Haupt-Assistent über **`Subagent` (`subagent`)** an einen isolierten Unterassistenten auslagern. Der Hauptchat bleibt dadurch übersichtlich und erhält ein kompaktes Ergebnisprotokoll, während der vollständige Verlauf des Unterassistenten als eingerückte Kind-Konversation (`↳`) im **Konversation**-Auswahlmenü einsehbar bleibt.

![Haupt-Konversation nach Abschluss einer delegierten Sortimentsprüfung mit kompakter Ergebnistabelle](/docs/images/kb/promo/desktop-1920x1200/16-subagent-parent-scorecard.avif)

![Konversations-Dropdown in der Kopfzeile: Saubere Übersicht aller deutschen Gespräche mit eingerückter Subagent-Kindkonversation (↳)](/docs/images/kb/promo/desktop-1920x1200/17-conversation-dropdown-clean.avif)

![Geöffnete Subagent-Kindkonversation mit eigener Statusleiste „Subagent-Konversation“, Rücksprung „← Hauptchat“ und den einzeln ausgeführten Prüfwerkzeugen](/docs/images/kb/promo/desktop-1920x1200/18-subagent-child-view.avif)

## 8. Wiederkehrende Automatisierungen und Wissensdokumente im VFS

- **Geplante Timer per Chat anlegen:** Über **`Geplante Prompts` (`scheduled_prompts`)** richten Sie wiederkehrende Prüfaufgaben direkt im Gespräch ein (z. B. *„Jeden Montag um 08:00 Uhr“*, Cron `0 8 * * 1`, ausgewertet in lokaler Zeit `Europe/Berlin`). Alle aktiven Timer erscheinen sofort unter [Einstellungen → Assistent Timer](/docs/applets-skills-und-timer).
- **Interne Checklisten und Vorlagen gemeinsam pflegen:** Über **`Dateisuche` (`find_files`)**, **`Datei lesen` (`read_file`)** und **`Datei bearbeiten` (`patch`)** liest der Assistent bestehende Dokumente im VFS, erstellt neue Markdown-Checklisten (z. B. `notizen/lieferanten-aufnahme.md`) und macht sie sofort im integrierten VFS-Editor sichtbar.

![Einrichtung einer wöchentlichen Lagerbestands-Prüfung (Montag 08:00 Uhr, Cron 0 8 * * 1) direkt per Sprachbefehl im Chat](/docs/images/kb/promo/desktop-1920x1200/19-scheduled-automation-chat.avif)

![VFS-Split-View mit dem vom KI-Assistenten erzeugten Dokument notizen/lieferanten-aufnahme.md direkt im integrierten Markdown-Editor](/docs/images/kb/promo/desktop-1920x1200/20-vfs-knowledge-editor-split.avif)

## 9. Telegram-Bot im mobilen Einsatz & Wochenbericht-Gesamtübersicht

Alle über den [Telegram-Bot](/docs/telegram-bot) geführten Gespräche lassen sich schreibgeschützt direkt im **Konversation**-Menü von QuixPOS Mgmt mit blauem Telegram-Symbol einsehen — einschließlich gesendeter Artikelbilder (`telegram_send_api_image`) und VFS-Dokumente (`telegram_send_vfs_file`). Im Webchat lassen sich außerdem komplexe **Mehrwellen-Gesamtübersichten** starten, die in einem Durchgang Unternehmensdaten, Lagerbestände, Umsatzstatistik, Marktpreise, Bildersuche, Vision-Prüfung, Bildaufbereitung, Deckungsbeitrag und eine abschließende Telegram-Teamnachricht kombinieren.

![Telegram-App auf dem Smartphone: Direkt vom Bot gesendetes Artikel-Produktfoto (LED-PRO-100), angehängte Checkliste (wareneingang.md), eigene Kostenzeile und deutsche Inline-Buttons](/docs/images/kb/telegram/tg-03-stock-photo-document.avif)

![Telegram-Sprachnachricht im Lageralltag: automatische Transkription (🎤 Transkribiert:) und direkte Serper-Marktpreisabfrage für MON-ACT-5](/docs/images/kb/telegram/tg-07-voice-transcription.avif)

![Schreibgeschützte Ansicht einer Telegram-Konversation im Chat-Drawer: Blaues Telegram-Symbol, direkt gesendetes Artikel-Produktfoto, angehängte Checkliste und alle grünen Werkzeugsymbole](/docs/images/kb/promo/desktop-1920x1200/21-telegram-bot-assistant.avif)

![KI-Chat (Detailausschnitt): Wochenbericht-Gesamtübersicht über 4 parallele Werkzeugwellen mit eingebettetem AVIF-Titelbild, KPI-Tabelle und Telegram-Team-Benachrichtigung](/docs/images/kb/promo/crops/crop-04-weekly-executive-hero.avif)

![Vollbildansicht des abgeschlossenen Wochenberichts in QuixPOS Mgmt über 12 aufeinander abgestimmte Werkzeugaufrufe](/docs/images/kb/promo/desktop-1920x1200/22-weekly-executive-hero.avif)

## 10. Responsive Darstellung auf Laptop, Tablet und Smartphone

Der Chat-Drawer und der VFS-Split-View passen sich automatisch an unterschiedliche Bildschirmgrößen an — vom 16:10-Laptop über das Querformat-Tablet bis zur Vollbild-Chat-Ansicht auf dem Smartphone (einschließlich interaktiver Rückfragen und inline gerenderter Produktbilder).

![Laptop-Ansicht (1440×900): Produktfoto-Suche mit inline gerendertem Titelbild neben der Artikelliste](/docs/images/kb/promo/desktop-1440x900/hero-photo-search-1440.avif)

![Laptop-Ansicht (1440×900) mit geöffnetem VFS-Split-View zur parallelen Dateiverwaltung](/docs/images/kb/promo/desktop-1440x900/vfs-split-1440.avif)

![Tablet-Ansicht im Querformat (1024×768) mit vollständig nutzbarem KI-Chat-Drawer](/docs/images/kb/promo/tablet-1024x768/hero-photo-search-tablet.avif)

![Smartphone-Ansicht (390×844): Vollflächiger KI-Chat mit eingebettetem Produktfoto und Ergebnistabelle](/docs/images/kb/promo/mobile-390x844/hero-photo-search-mobile.avif)

![Smartphone-Ansicht (390×844): Interaktive Rückfrage (AskUserPrompt) mit gut tippbaren Schaltflächen](/docs/images/kb/promo/mobile-390x844/ask-user-mobile.avif)

## Verwandte Themen

- [KI-Werkzeuge, Modelle, Kontext & technische Details](/docs/ki-werkzeuge-architektur-und-technik) — Vollständige Referenz aller 29 KI-Werkzeuge, Limits, Modellschlüssel und BYOK-Endpunkte
- [KI-Assistent (Webchat), Datei-Arbeitsbereich (VFS) und API-Guthaben](/docs/ki-assistent-webchat-und-vfs) — Grundlagen zu Chat-Drawer, `@`-Erwähnungen, Sprachaufnahme, Fork und VFS
- [Applets, Skills und geplante Assistenten-Timer](/docs/applets-skills-und-timer) — Standard-Applets, Standard-Skills und Cron-Timer verwalten
- [Telegram-Bot einrichten und im Alltag nutzen](/docs/telegram-bot) — Firmen-Bot einrichten, Dateien senden und mobil arbeiten
- [Wareneingang erfassen mit PDF-/Rechnungs-Belegscan und OCR](/docs/wareneingang-und-belegscan) — Persistenter Wareneingangs-Entwurf und PDF-Auswertung
- [Artikelbilder, Bildupload und KI-Hintergrund-/Mosaik-Generierung](/docs/artikelbilder-und-hintergrundgenerierung) — Produktfotos hochladen, freistellen und als Matrix generieren
