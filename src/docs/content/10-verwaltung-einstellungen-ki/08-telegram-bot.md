---
id: telegram-bot
title: Telegram-Bot einrichten und im Alltag nutzen
description: Dieses Dokument zeigt Schritt für Schritt, wie Administratoren einen eigenen Firmen-Telegram-Bot mit QuixPOS verbinden (keys.telegram + Chat-IDs unter…
---

# Telegram-Bot einrichten und im Alltag nutzen

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument zeigt Schritt für Schritt, wie Administratoren einen eigenen Firmen-**Telegram-Bot** mit QuixPOS verbinden (`keys.telegram` + Chat-IDs unter **Einstellungen → Mitglieder**), welche Dateitypen (PDF, CSV, Excel, TXT, JSON bis 20 MB), Fotos und Sprachnachrichten der Bot verarbeitet, wie die Befehle `/reset` und `/new` sowie die Inline-Schaltflächen **Abbrechen (`✖ Cancel`)** und **Zurückspulen (`↩ Continue from here`)** funktionieren und welche Besonderheiten im Telegram-Modus gelten.

## Schritt 1: Telegram-Bot anlegen und in QuixPOS hinterlegen

1. Erstellen Sie in Telegram über **`@BotFather`** mit `/newbot` einen neuen Bot und kopieren Sie den erhaltenen **Bot-Token**.
2. Öffnen Sie in QuixPOS Mgmt [Einstellungen → Einstellungen](/docs/einstellungen-dialog-und-rechte) (Admin-Rechte erforderlich), tragen Sie den Token im Feld **Telegram Bot-Key** (`keys.telegram`) ein und speichern Sie die Zeile. Der Server startet den Bot-Abruf (Polling) automatisch im Hintergrund.
3. Hinterlegen Sie unter **Einstellungen → Einstellungen** außerdem einen **OpenRouter API-Key** (`keys.openrouter`), sofern kein zentrales [API-Guthaben](/docs/ki-assistent-webchat-und-vfs) genutzt wird.

![Einstellungen → Einstellungen: Felder für Telegram Bot-Key (keys.telegram) und OpenRouter API-Key (keys.openrouter)](/docs/images/kb/mgmt/02-settings-dialog/settings-einstellungen-filled.avif)

## Schritt 2: Berechtigte Chat-IDs freischalten (`Einstellungen → Mitglieder`)

Aus Sicherheitsgründen antwortet der Bot **ausschließlich** auf ausdrücklich freigegebene Telegram-Konten:
1. Öffnen Sie [Einstellungen → Mitglieder](/docs/unternehmen-und-mitglieder) (nur für Administratoren sichtbar).
2. Fügen Sie im Abschnitt **Telegram** die **Telegram Chat-ID** des Mitarbeiters hinzu, vergeben Sie einen Namen und wählen Sie die Rolle (**Benutzer** oder **Administrator**).
3. Jede Chat-ID kann pro Unternehmen nur einmal eingetragen werden (`409` bei Duplikat). Oben im Abschnitt zeigt QuixPOS den verbundenen Bot-Namen an.

![Abschnitt „Telegram Chats“ unter Einstellungen → Mitglieder mit @BotFather-Anleitung und freigegebenen Chat-IDs](/docs/images/kb/mgmt/kb-extra/settings-telegram-members.avif)

## Nutzung im Alltag: Text, Sprache, Fotos und Dokumente

Schreiben Sie dem Bot direkt in Telegram wie im [KI-Webchat](/docs/ki-assistent-webchat-und-vfs):

- **Textnachrichten:** Fragen zu Beständen, Preisen, Aufträgen, Artikelsuche, Auswertungen oder Stammdatenpflege.
- **Sprachnachrichten:** Werden automatisch transkribiert (*„Transcribing voice message…“*), als bestätigter Text angezeigt und direkt verarbeitet.
- **Fotos:** Produktfotos oder abfotografierte Belege können analysiert, bearbeitet oder Artikeln zugeordnet werden.
- **Dokumente (bis max. `20 MB` Telegram-Downloadlimit):**
  - Erlaubte Dateitypen: **PDF** (`.pdf`), **CSV** (`.csv`), **Excel** (`.xlsx`, `.xls`, `.xlsm`, `.xltx`), **Text** (`.txt`, `.text`) und **JSON** (`.json`) — andere Dateitypen lehnt der Bot mit einer klaren Rückmeldung ab.
  - Eingehende Dokumente werden automatisch im VFS Ihres Unternehmens unter **`attachments/`** gespeichert (bei Namensgleichheit mit `_2`, `_3`, … durchnummeriert) und stehen sofort auch in QuixPOS Mgmt (z. B. für [Wareneingangs-Entwürfe](/docs/wareneingang-und-belegscan)) bereit.

## Steuerung per Befehle und Inline-Schaltflächen

| Befehl / Schaltfläche | Wirkung |
| :--- | :--- |
| **`/reset`**, **`/new`** oder **`🔄 Reset`** | Startet eine frische, leere Unterhaltung (entfernt vorherige Reset- und Zurückspulen-Buttons). |
| **`✖ Cancel`** *(während einer laufenden Antwort)* | Bricht eine laufende KI-Antwort, Sprachtranskription, Bildanalyse oder Dokumentspeicherung sofort kooperativ ab; die Statusmeldung ändert sich auf *„Cancelled.“* (ohne Fehlermeldung und ohne Abschluss-Statistik). |
| **`↩ Continue from here`** *(unter Bot-Antworten)* | Spult die aktive Unterhaltung sauber genau auf diesen Gesprächspunkt zurück: alle späteren Nachrichten nach diesem Punkt werden in Telegram und in der Datenbank entfernt, sodass Sie ab dort eine korrigierte Folgefrage stellen können. |

## Wichtige Einschränkung im Telegram-Modus

- **Keine Unteragenten (`subagent`) über Telegram:** Im Telegram-Modus führt der Bot sämtliche Aufgaben direkt mit seinen eigenen Werkzeugen aus (ohne parallele Unteragenten). Sehr umfangreiche mehrteilige Analysen oder interaktive Dateibearbeitungen erledigen Sie bei Bedarf noch komfortabler im [Webchat in QuixPOS Mgmt](/docs/ki-assistent-webchat-und-vfs).

## Verwandte Themen

- [KI-Assistent (Webchat), Datei-Arbeitsbereich (VFS) und API-Guthaben](/docs/ki-assistent-webchat-und-vfs) — Webchat, VFS-Ordner `attachments/` und API-Guthaben
- [Unternehmensdaten, Mandantenwechsel, Mitglieder und Auto-Einladung](/docs/unternehmen-und-mitglieder) — Telegram Chat-IDs unter `Einstellungen → Mitglieder` freischalten
- [Wareneingang erfassen mit PDF-/Rechnungs-Belegscan und OCR](/docs/wareneingang-und-belegscan) — Lieferantenrechnungen als PDF über Telegram einreichen
- [Applets, Skills und geplante Assistenten-Timer](/docs/applets-skills-und-timer) — Automatisierte Benachrichtigungen über geplante Timer
- [Fehlerbehebung: KI-Chat, Bildgenerierung (422) und Telegram-Bot](/docs/ki-bildgenerierung-und-telegram-fehler) — Lösungen bei nicht reagierendem Bot, 20-MB-Limit oder abgelehnten Dateitypen
