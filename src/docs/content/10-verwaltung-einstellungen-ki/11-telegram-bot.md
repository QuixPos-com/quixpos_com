---
id: telegram-bot
title: Telegram-Bot einrichten und im Alltag nutzen
description: Dieses Dokument zeigt Schritt für Schritt, wie Administratoren einen eigenen Firmen-Telegram-Bot mit QuixPOS verbinden (keys.telegram +…
---

# Telegram-Bot einrichten und im Alltag nutzen

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument zeigt Schritt für Schritt, wie Administratoren einen eigenen Firmen-**Telegram-Bot** mit QuixPOS verbinden (`keys.telegram` + **Telegram-Einladungs-PIN / Deep-Link** oder Chat-ID unter **Einstellungen → Mitglieder**), welche Dateitypen (PDF, CSV, Excel, TXT, JSON bis 20 MB), Fotos und Sprachnachrichten der Bot verarbeitet, wie die Befehle `/reset`, `/new`, `/compact`, `/id` und `/status` sowie die deutschen Inline-Schaltflächen (**`🔄 Zurücksetzen`**, **`🗜 Komprimieren`**, **`✖ Abbrechen`**, **`↩ Hier fortfahren`**) funktionieren und welche Besonderheiten im Telegram-Modus gelten.

## Schritt 1: Telegram-Bot anlegen und in QuixPOS hinterlegen

1. Erstellen Sie in Telegram über **`@BotFather`** mit `/newbot` einen neuen Bot und kopieren Sie den erhaltenen **Bot-Token**.
2. Öffnen Sie in QuixPOS Mgmt [Einstellungen → Einstellungen](/docs/einstellungen-dialog-und-rechte) (Admin-Rechte erforderlich), tragen Sie den Token im Feld **Telegram Bot-Key** (`keys.telegram`) ein und speichern Sie die Zeile. Der Server startet den Bot-Abruf (Polling) automatisch im Hintergrund.
3. Hinterlegen Sie unter **Einstellungen → Einstellungen** außerdem einen **OpenRouter API-Key** (`keys.openrouter`), sofern kein zentrales [API-Guthaben](/docs/ki-assistent-webchat-und-vfs) genutzt wird.

![Neuen Firmen-Bot über @BotFather anlegen (/newbot): Name, Benutzername, kopierbarer Bot-Token und direkter t.me-Link](/docs/images/kb/telegram/tg-01-botfather-newbot.avif)

![Einstellungen → Einstellungen: Felder für Telegram Bot-Key (keys.telegram), Telegram API-Basis-URL und OpenRouter API-Key (keys.openrouter) mit Direktlinks zu @BotFather und OpenRouter](/docs/images/kb/mgmt/kb-extra/settings-einstellungen-keys.avif)

## Schritt 2: Mitarbeiter freischalten (`Einstellungen → Mitglieder`)

Aus Sicherheitsgründen antwortet der Bot **ausschließlich** auf ausdrücklich freigegebene Telegram-Konten. Administratoren können Mitarbeiter unter [Einstellungen → Mitglieder](/docs/unternehmen-und-mitglieder) auf **zwei Wegen** autorisieren:

### Option A: Einmalige Telegram-Einladungs-PIN & Deep-Link (empfohlen)
1. Öffnen Sie unter **Einstellungen → Mitglieder** den Abschnitt **Einladungs-PINs**.
2. Wählen Sie als Ziel **`Telegram`**, legen Sie die gewünschte Rolle (**Benutzer** oder **Administrator**) fest, tragen Sie optional unter **Bedeutung / Notiz** den Namen des Mitarbeiters ein und klicken Sie auf **`PIN erstellen`**.
3. Übergeben Sie dem Mitarbeiter entweder den per **Deep-Link-Symbol** kopierten Startlink (`https://t.me/<bot>?start=<pin>`) oder einfach die **6-stellige PIN**.
4. Der Mitarbeiter öffnet den Link (`/start <pin>`) oder sendet die 6-stellige PIN direkt als Nachricht an den Bot. Der Bot prüft die PIN, verbraucht sie automatisch, trägt den Chat samt Rolle und Notiz (als Anzeigename) im Unternehmen ein und bestätigt mit **`Autorisiert!`** und der zugewiesenen Rolle (`Benutzer` bzw. `Administrator`).
5. *Schutz gegen Ausprobieren:* Wiederholte ungültige PIN-Versuche werden automatisch gedrosselt (*„Zu viele ungültige PIN-Versuche. Bitte versuche es später erneut.“*).

### Option B: Manuelle Freischaltung per Telegram Chat-ID
1. Der Mitarbeiter sendet **`/id`** an den Bot und teilt dem Administrator seine numerische **Telegram Chat-ID** mit.
2. Der Administrator trägt die Chat-ID im Abschnitt **Telegram** samt Namen und Rolle (**Benutzer** oder **Administrator**) ein.
3. Jede Chat-ID kann pro Unternehmen nur einmal eingetragen werden (`409` bei Duplikat). Oben im Abschnitt zeigt QuixPOS den verbundenen Bot-Namen an.

![Freischaltung direkt im Telegram-Chat per Einmal-Einladungs-PIN (/start <pin>): sofortige Bestätigung mit Rolle Administrator und anschließender /status-Prüfung](/docs/images/kb/telegram/tg-02-invite-pin-auth.avif)

![Abschnitt „Telegram Chats“ unter Einstellungen → Mitglieder mit @BotFather-Anleitung und freigegebenen Chat-IDs](/docs/images/kb/mgmt/kb-extra/settings-telegram-members.avif)

## Nutzung im Alltag: Text, Sprache, Fotos und Dokumente

Schreiben Sie dem Bot direkt in Telegram wie im [KI-Webchat](/docs/ki-assistent-webchat-und-vfs):

- **Textnachrichten:** Fragen zu Beständen, Preisen, Aufträgen, Artikelsuche, Auswertungen oder Stammdatenpflege.
- **Sprachnachrichten & Live-Status:** Sprachnachrichten werden automatisch über das konfigurierte Transkriptionsmodell (`modelslugtranscribe`, Standard `microsoft/mai-transcribe-2.5`) transkribiert (*„🎙️ Sprachnachricht wird transkribiert…“*), anschließend als bestätigter Text (*„🎤 Transkribiert:“*) angezeigt und direkt verarbeitet. Während längerer Modell- und Werkzeugschritte hält der Bot den Telegram-Tippstatus aktiv und aktualisiert die laufende Statusmeldung in-place mit kompakten, leicht lesbaren Werkzeug-Labels samt Emoji und Kurznotiz (z. B. `🔍 Artikelsuche — …`, `📸 Bild-Analyse`, `🎨 Bild-Editor`, `🔎 Bildsuche`, `💰 Preissuche`, `📄 PDF-Reader`, `📦 Lieferschein-Draft`, `⚡ JS-Engine`, `🌐 API-Anfrage`, `🗜 Compact`), während die Schaltfläche **`✖ Abbrechen`** jederzeit erreichbar bleibt.
- **Fotos & Medienversand zurück in den Chat:** Eingehende Produktfotos oder abfotografierte Belege werden automatisch über das konfigurierte Vision-Modell (`modelslugvision`, Standard **`google/gemma-4-31b-it`**, bis `1536 px`) analysiert und können anschließend bearbeitet oder Artikeln zugeordnet werden. Umgekehrt sendet der Bot über die Telegram-Werkzeuge **`telegram_send_api_image`** (Artikel-/Kategoriebilder per Bild-Hash) und **`telegram_send_vfs_file`** (PDFs, Excel, CSV, Markdown oder Bilder aus dem VFS — AVIF wird dabei automatisch für die Inline-Anzeige zu JPEG konvertiert) Dateien direkt in den Telegram-Chat zurück. Webchat-typische Inline-Markdown-Bildeinbettungen für lokale VFS-Pfade werden in Telegram-Textantworten automatisch vermieden bzw. bereinigt, sodass niemals fehlerhafte Markdown-Bildsyntax im Chat erscheint (externe `https://`-Links werden sauber als normale klickbare Links dargestellt).
- **Dokumente (bis max. `20 MB` Telegram-Downloadlimit):**
  - Erlaubte Dateitypen: **PDF** (`.pdf`), **CSV** (`.csv`), **Excel** (`.xlsx`, `.xls`, `.xlsm`, `.xltx`), **Text** (`.txt`, `.text`) und **JSON** (`.json`) — andere Dateitypen lehnt der Bot mit einer klaren Rückmeldung ab.
  - Eingehende Dokumente werden automatisch im VFS Ihres Unternehmens unter **`attachments/`** gespeichert (bei Namensgleichheit mit `_2`, `_3`, … durchnummeriert) und stehen sofort auch in QuixPOS Mgmt (z. B. für [Wareneingangs-Entwürfe](/docs/wareneingang-und-belegscan)) bereit.

![Telegram-Bot im Einsatz (Hell): Direkt gesendetes Produktfoto (LED-PRO-100), angehängte Checkliste (wareneingang.md), Antworttext, eigene Kostenzeile und deutsche Inline-Buttons](/docs/images/kb/telegram/tg-03-stock-photo-document.avif)

![Dieselbe Telegram-Bot-Konversation im dunklen Nachtmodus mit Inline-Produktfoto, Dokumentkarte und Kostenübersicht](/docs/images/kb/telegram/tg-04-stock-photo-dark.avif)

![Eingehende PDF-Lieferantenrechnung im Telegram-Chat: automatische Ablage unter attachments/ und vollständige Übernahme in den Wareneingangs-Entwurf](/docs/images/kb/telegram/tg-05-pdf-invoice-draft.avif)

![Sprachnachricht im Telegram-Chat: automatische Transkription (🎤 Transkribiert:) und direkte Serper-Marktpreisabfrage für MON-ACT-5](/docs/images/kb/telegram/tg-07-voice-transcription.avif)

![Schreibgeschützte Ansicht derselben Telegram-Konversation direkt im Chat-Drawer von QuixPOS Mgmt mit Inline-Produktfoto, Dokumentkarte und Lösch-Symbol](/docs/images/kb/telegram/tg-09-webchat-telegram-preview.avif)

## Steuerung per Befehle, Inline-Schaltflächen & Kosten-Anzeige

Unter jeder abgeschlossenen Bot-Antwort zeigt Telegram eine kompakte Abschlusszeile mit Token-Verbrauch, erwartetem **`Kontext:`** sowie einer eigenen Zeile **`Kosten: $…`**. Darin sind sämtliche kostenpflichtigen Modell- und Werkzeugaufrufe der Runde enthalten (OpenRouter LLM-Tokens, Bildanalyse `analyze_image`, Bildbearbeitung `edit_image`, Serper-Suchen, Telegram-Medien sowie Sprachtranskription).

Alle Telegram-Verläufe lassen sich zudem schreibgeschützt im Konversations-Dropdown des [Webchats](/docs/ki-assistent-webchat-und-vfs) nachlesen (erkennbar am blauen Telegram-Symbol) — inklusive direkter Inline-Vorschau gesendeter Telegram-VFS- und Artikelbilder — und bei Bedarf auch **direkt aus dem Webchat-Dropdown löschen**.

| Befehl / Schaltfläche | Wirkung |
| :--- | :--- |
| **`/reset`**, **`/new`** oder **`🔄 Zurücksetzen`** | Startet eine frische, leere Unterhaltung (entfernt vorherige Zurücksetzen- und Zurückspulen-Buttons). |
| **`/compact`** oder **`🗜 Komprimieren`** *(unter Bot-Antworten)* | Komprimiert eine lange Telegram-Unterhaltung in eine schlanke neue Sitzung, um Kontext und Kosten zu sparen. |
| **`✖ Abbrechen`** *(während einer laufenden Antwort)* | Bricht eine laufende KI-Antwort, Sprachtranskription, Bildanalyse oder Dokumentspeicherung sofort kooperativ ab; die Statusmeldung ändert sich auf *„Abgebrochen.“* (ohne Fehlermeldung und ohne Abschluss-Statistik). |
| **`↩ Hier fortfahren`** *(unter Bot-Antworten)* | Spult die aktive Unterhaltung sauber genau auf diesen Gesprächspunkt zurück: alle späteren Nachrichten nach diesem Punkt werden in Telegram und in der Datenbank entfernt, sodass Sie ab dort eine korrigierte Folgefrage stellen können. |
| **`/id`** | Gibt Ihre eigene numerische Telegram Chat-ID aus (z. B. für die manuelle Freischaltung durch einen Administrator). |
| **`/status`** | Zeigt den aktuellen Verbindungs-, Rollen- (`Administrator`, `Benutzer` oder `Nicht registriert`) und Aktivitätsstatus (`bereit` / `beschäftigt`) Ihres Telegram-Chats an. |

![Aktive Statusmeldung in Telegram mit Tipp-Anzeige (typing …) und Schaltfläche „✖ Abbrechen“ zum sofortigen kooperativen Abbruch](/docs/images/kb/telegram/tg-08-live-status-cancel.avif)

![Produktfoto-Erkennung über das Vision-Modell (modelslugvision) sowie Inline-Schaltfläche „↩ Hier fortfahren“ zum Zurückspulen auf eine frühere Antwort](/docs/images/kb/telegram/tg-06-photo-vision-and-rewind.avif)

## Wichtige Einschränkung im Telegram-Modus

- **Keine Unteragenten (`subagent`) über Telegram:** Im Telegram-Modus führt der Bot sämtliche Aufgaben direkt mit seinen eigenen Werkzeugen aus (ohne parallele Unteragenten). Sehr umfangreiche mehrteilige Analysen oder interaktive Dateibearbeitungen erledigen Sie bei Bedarf noch komfortabler im [Webchat in QuixPOS Mgmt](/docs/ki-assistent-webchat-und-vfs).

## Verwandte Themen

- [KI-Assistent in der Praxis: Interaktionsbeispiele & Workflows](/docs/ki-praxisbeispiele-und-workflows) — Praxisbeispiele inkl. Telegram-Medienversand und Wochenbericht-Benachrichtigungen
- [KI-Werkzeuge, Modelle, Kontext & technische Details](/docs/ki-werkzeuge-architektur-und-technik) — Details zu `telegram_send_vfs_file`, `telegram_send_api_image`, `telegram.apibaseurl` und `modelslugtranscribe`
- [KI-Assistent (Webchat), Datei-Arbeitsbereich (VFS) und API-Guthaben](/docs/ki-assistent-webchat-und-vfs) — Webchat, VFS-Ordner `attachments/` und API-Guthaben
- [Unternehmensdaten, Mandantenwechsel, Mitglieder und Auto-Einladung](/docs/unternehmen-und-mitglieder) — Telegram Chat-IDs unter `Einstellungen → Mitglieder` freischalten
- [Wareneingang erfassen mit PDF-/Rechnungs-Belegscan und OCR](/docs/wareneingang-und-belegscan) — Lieferantenrechnungen als PDF über Telegram einreichen
- [Applets, Skills und geplante Assistenten-Timer](/docs/applets-skills-und-timer) — Automatisierte Benachrichtigungen über geplante Timer
- [Fehlerbehebung: KI-Chat, Bildgenerierung (422) und Telegram-Bot](/docs/ki-bildgenerierung-und-telegram-fehler) — Lösungen bei nicht reagierendem Bot, 20-MB-Limit oder abgelehnten Dateitypen
