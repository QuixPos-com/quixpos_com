---
id: ki-bildgenerierung-und-telegram-fehler
title: Fehlerbehebung: KI-Chat, Bildgenerierung (422) und Telegram-Bot
description: Dieses Dokument löst typische Probleme beim KI-Assistenten in QuixPOS Mgmt, bei der KI-Bildbearbeitung und Matrix-Hintergrundgenerierung sowie beim…
---

# Fehlerbehebung: KI-Chat, Bildgenerierung (422) und Telegram-Bot

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument löst typische Probleme beim KI-Assistenten in QuixPOS Mgmt, bei der KI-Bildbearbeitung und Matrix-Hintergrundgenerierung sowie beim Firmen-Telegram-Bot: fehlender API-Key oder leeres Guthaben, Inhaltsfilter-Ablehnungen (`HTTP 422 CONTENT_POLICY_VIOLATION`) und Fallback-Modell, hängende Antworten abbrechen, nicht reagierender Telegram-Bot, 20-MB-Dateilimit und nicht unterstützte Dateitypen.

## 1. KI-Webchat & API-Schlüssel

| Symptom / Fehler | Ursache | Lösung |
| :--- | :--- | :--- |
| **KI-Chat antwortet nicht / Warnbanner „Niedriges OpenRouter Guthaben“ / ungültiger Key** | Kein `keys.openrouter` hinterlegt, Key widerrufen, Key-Budget unter `$1` bzw. `$0` oder zentrales [API-Guthaben](/docs/ki-assistent-webchat-und-vfs) aufgebraucht | Unter [Einstellungen → Einstellungen](/docs/einstellungen-dialog-und-rechte) die **OpenRouter Key-Info-Karte** unter **OpenRouter API-Key** prüfen (per Aktualisieren-Symbol neu abfragen; zeigt `Key aktiv`, `Niedriges Guthaben (< $1)`, `Guthaben aufgebraucht` oder *ungültig/widerrufen*) bzw. im Dienst-Credit-Modus **Einstellungen → API-Guthaben** kontrollieren. |
| **Websuche, Preissuche oder Online-Bildsuche im Chat/Dialog funktioniert nicht** | Fehlender Such-API-Schlüssel | Unter **Einstellungen → Einstellungen** **`keys.serper`** (für Web-, Bild- und Preisrecherche) hinterlegen oder prüfen, ob zentrales API-Guthaben verfügbar ist. |
| **KI-Chat friert ein oder arbeitet ewig an einer Aufgabe** | Langlaufendes Werkzeug, Timeout oder veraltete App-Version beim eingebetteten Server | Auf **Abbrechen** klicken — der Server bricht KI-Stream, Skripte und Unteragenten sauber ab und setzt den Chat wieder auf *bereit*. Prüfen Sie auf Android zudem, ob der eingebettete Server auf dem aktuellen Stand ist (ausgehendes HTTPS wurde im Dez.-2026-Update behoben). |
| **Upstream-Fehler des KI-Anbieters (HTTP `400` / `429` / `5xx`)** | Ungültiges Modell, Rate-Limit, vorübergehende Anbieterstörung oder falsch gesetzte BYOK-Endpunkt-URL (`openrouter.apibaseurl`) | 1) Das rote Fehlerbanner im Chat nennt direkt den Pfad des automatisch gespeicherten, **bereinigten Fehlerprotokolls** im VFS unter **`errors/llm-error-<Zeitstempel>-….json`** (API-Schlüssel und Tokens werden darin automatisch geschwärzt).<br>2) Öffnen Sie die Datei im VFS-Split-View zur Diagnose oder senden Sie sie an den Support.<br>3) Falls `openrouter.apibaseurl`, `serper.apibaseurl` oder `telegram.apibaseurl` gesetzt ist, prüfen Sie Erreichbarkeit und Pfad (diese greifen nur bei eigenem `keys.*`). |
| **Bildanalyse (`analyze_image`) oder Telegram-Fotoanalyse schlägt fehl** | Ungültiges Vision-Modell oder fehlender OpenRouter-Zugang | Prüfen Sie unter **Einstellungen → Einstellungen** den Schlüssel `modelslugvision` (**Modellslug Vision**, Standard: **`google/gemma-4-31b-it`**) sowie `keys.openrouter` bzw. das API-Guthaben. |
| **Sprachaufnahme im Chat oder Telegram-Sprachnachricht schlägt fehl** | Ungültiges Transkriptionsmodell oder fehlender OpenRouter-Zugang | Prüfen Sie unter **Einstellungen → Einstellungen** den Schlüssel `modelslugtranscribe` (Standard: **`microsoft/mai-transcribe-2.5`**) sowie `keys.openrouter` bzw. das API-Guthaben. |
| **Standard-Skills oder Beispiel-Applets fehlen oder wurden kaputt editiert** | Dateien im VFS versehentlich geändert oder gelöscht | Unter [Einstellungen → Einstellungen](/docs/einstellungen-dialog-und-rechte) **Standard-Skills wiederherstellen** bzw. **Beispiel-Applets wiederherstellen** ausführen (Admin-Rechte erforderlich). |

![Einstellungen → API-Guthaben: Aktuellen Credit-Stand und Verbrauchshistorie prüfen](/docs/images/kb/mgmt/02-settings-dialog/settings-api-guthaben.avif)

## 2. KI-Bildbearbeitung & Matrix-Mosaik-Generierung

| Symptom / Fehler | Ursache | Lösung |
| :--- | :--- | :--- |
| **HTTP `422` (`CONTENT_POLICY_VIOLATION`) bei Bildbearbeitung oder Matrix-Hintergrund** | Das KI-Bildmodell hat das Produktmotiv (z. B. bestimmte Verpackungen, Markennamen oder Motive) aus Inhaltsrichtlinien-Gründen abgelehnt — auch nach dem automatischen einmaligen Versuch mit dem Fallback-Modell (`modelslugimagefallback`, Standard `qwen/qwen-image-2.1-turbo`) | 1) Im **Matrix-Dialog** statt einer festen KI-Hintergrundfarbe **`transparent`** wählen (erzeugt das Mosaik lokal ohne KI-Bildmodell).<br>2) Oder unter **Einstellungen → Einstellungen** ein anderes Modell bei **Modellslug Bild** / **Modellslug Bild (Fallback)** testen.<br>3) Bei Einzelbildern statt generativer Bearbeitung die lokale Freistellung **Hintergrund entfernen** nutzen. |
| **`400 Invalid backgroundColor`** | Ungültiges Farbformat übergeben | Nur gültige Hex-Farben (`#RRGGBB` oder `#RGB`), `transparent` oder leer (ergibt Standard `#ffffff`) verwenden — siehe [Artikelbilder & Mosaik](/docs/artikelbilder-und-hintergrundgenerierung). |
| **Schaltfläche `Matrix` fehlt im Bilder-Dialog** | Der geöffnete Artikel ist ein einfacher Einzelartikel ohne Varianten und ohne Stückliste | `Matrix` steht nur für **Kategorien**, **Vaterartikel** (aus Variantenbildern) und **Stücklisten** (aus Komponentenbildern) zur Verfügung. |

![Matrix-Dialog: Bei HTTP-422-Ablehnungen „transparent“ als Hintergrundfarbe wählen, um das Mosaik lokal ohne KI-Bildmodell zu erzeugen](/docs/images/kb/mgmt/06-article-detail/dialog-category-matrix.avif)

## 3. Telegram-Bot-Probleme

| Symptom / Fehler | Ursache | Lösung |
| :--- | :--- | :--- |
| **Bot reagiert überhaupt nicht auf Nachrichten** | Bot-Token (`keys.telegram`) falsch/leer, Chat noch nicht freigeschaltet oder anderer Prozess pollt denselben Token | 1) Token unter **Einstellungen → Einstellungen** (`keys.telegram`) erneut speichern.<br>2) Mitarbeiter unter [Einstellungen → Mitglieder](/docs/unternehmen-und-mitglieder) per **Telegram-Einladungs-PIN / Deep-Link** autorisieren oder die per `/id` angezeigte **Telegram Chat-ID** manuell eintragen.<br>3) Sicherstellen, dass derselbe Bot-Token nicht gleichzeitig auf einem zweiten Server läuft. |
| **Telegram-Einladungs-PIN abgelehnt oder „Zu viele ungültige PIN-Versuche…“** | Einmal-PIN wurde bereits verbraucht, vertippt oder Rate-Limit wurde ausgelöst | Jede Einladungs-PIN gilt genau einmal. Nach mehreren Fehlversuchen greift das Rate-Limit automatisch — kurz warten und vom Administrator unter **Einstellungen → Mitglieder → Einladungs-PINs** eine frische Telegram-PIN samt Deep-Link erstellen lassen. |
| **Dokument wird mit Fehlermeldung abgelehnt** | Dateityp nicht erlaubt oder Datei überschreitet das **20-MB-Telegram-Limit** (`Document exceeds the 20 MB Telegram download limit`) | Nur **PDF, CSV, Excel (`.xlsx`/`.xls`/`.xlsm`/`.xltx`), TXT oder JSON** bis max. **20 MB** senden; größere Dateien direkt im [Webchat in QuixPOS Mgmt](/docs/ki-assistent-webchat-und-vfs) hochladen. |
| **Bot hängt bei einer Antwort oder soll korrigiert werden** | Langlaufender Tool-Aufruf oder missverstandene Folgefrage | Während der Verarbeitung auf **`✖ Abbrechen`** tippen; nach einer Antwort auf **`↩ Hier fortfahren`** tippen, um den Verlauf exakt zu diesem Punkt zurückzuspulen, auf **`🗜 Komprimieren`** (`/compact`) zum Verdichten tippen oder **`🔄 Zurücksetzen`** (`/reset` / `/new`) senden. |
| **Ergebnis im Telegram-Chat weicht von mehrstufigen Webchat-Workflows ab** | Im Telegram-Modus stehen keine parallelen Unteragenten (`subagent`) zur Verfügung | Normales Verhalten: Telegram führt alle Schritte sequentiell mit den Bot-Werkzeugen aus; sehr umfangreiche Multi-Step-Jobs bei Bedarf im Webchat starten. |

![Aktive Statusmeldung in Telegram mit Schaltfläche „✖ Abbrechen“, um hängende oder unerwünschte Antworten sofort kooperativ zu stoppen](/docs/images/kb/telegram/tg-08-live-status-cancel.avif)

![Abschnitt „Telegram Chats“ unter Einstellungen → Mitglieder: BotFather-Einrichtungshinweis prüfen und autorisierte Chat-IDs freischalten](/docs/images/kb/mgmt/kb-extra/settings-telegram-members.avif)

## Verwandte Themen

- [KI-Werkzeuge, Modelle, Kontext & technische Details](/docs/ki-werkzeuge-architektur-und-technik) — Vollständige Liste aller Modellschlüssel, BYOK-Endpunkte, Grenzwerte und `errors/llm-error-*.json`-Protokolle
- [KI-Assistent in der Praxis: Interaktionsbeispiele & Workflows](/docs/ki-praxisbeispiele-und-workflows) — Referenzbeispiele für erfolgreiche KI- und Telegram-Abläufe
- [KI-Assistent (Webchat), Datei-Arbeitsbereich (VFS) und API-Guthaben](/docs/ki-assistent-webchat-und-vfs) — Einrichtung von OpenRouter, VFS und Guthaben
- [Telegram-Bot einrichten und im Alltag nutzen](/docs/telegram-bot) — Vollständige Anleitung zum Telegram-Bot
- [Artikelbilder, Bildupload und KI-Hintergrund-/Mosaik-Generierung](/docs/artikelbilder-und-hintergrundgenerierung) — Matrix-Dialog, Hintergrundfarben und Bildbearbeitung
- [Applets, Skills und geplante Assistenten-Timer](/docs/applets-skills-und-timer) — Wiederherstellung von Standard-Skills und Beispiel-Applets
- [Einstellungen-Dialog: Alle 15 Tabs und Sichtbarkeitsregeln](/docs/einstellungen-dialog-und-rechte) — Alle KI- und Bildmodell-Schlüssel im Überblick
