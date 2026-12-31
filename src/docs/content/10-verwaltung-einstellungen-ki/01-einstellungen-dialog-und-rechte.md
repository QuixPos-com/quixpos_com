---
id: einstellungen-dialog-und-rechte
title: Einstellungen-Dialog: Alle 15 Tabs und Sichtbarkeitsregeln
description: Dieses Dokument gibt einen vollständigen Überblick über alle 15 Registerkarten im Einstellungen-Dialog von QuixPOS Mgmt (inkl.
---

# Einstellungen-Dialog: Alle 15 Tabs und Sichtbarkeitsregeln

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument gibt einen vollständigen Überblick über alle 15 Registerkarten im Einstellungen-Dialog von QuixPOS Mgmt (inkl. **Banking (FinTS 3.0)**), erklärt genau, welche Tabs je nach Benutzerrolle (**Administrator** vs. **Benutzer**) und Betriebsmodus (**Windows-Server** vs. **eingebetteter Android-Server** vs. **VHost/Mandanten-Betrieb**) ein- oder ausgeblendet werden, und listet alle zentralen Schlüssel im Tab **Einstellungen** samt Standardwerten und OpenRouter-Key-Guthabenanzeige auf.

## Alle 15 Tabs im Einstellungen-Dialog

Den zentralen **Einstellungen**-Dialog öffnen Sie in QuixPOS Mgmt über das Benutzer-/Einstellungsmenü in der Kopfleiste. Auf schmalen Bildschirmen (z. B. im Lesezeichen-Browser der Android-App) werden die Tabs automatisch als übersichtliche Navigationsliste dargestellt:

| # | Tab-Name | Zweck | Sichtbarkeit & Bearbeitungsrecht |
| :--- | :--- | :--- | :--- |
| 1 | **Gesundheit** | Server-Status und Latenzüberwachung | Ausgeblendet bei **eingebettetem Android-Server** und im **VHost-Betrieb** |
| 2 | **Unternehmen** | Firmenname, Standardsprache (`Deutsch`/`English`), Regel- & ermäßigter Steuersatz | Alle sehen Werte; Änderung nur für **Administratoren** |
| 3 | **API-Guthaben** | Guthabenstand, Verbrauchshistorie und monatliche Aufladung für KI/Dienste | Für alle Mitglieder sichtbar |
| 4 | **Einstellungen** | API-Schlüssel & Basis-URLs (OpenRouter inkl. Live-Guthabenkarte, Serper, Telegram), KI-Bild-, Vision- & Transkriptionsmodelle, Prompts, VFS-Standard-Wiederherstellung | Alle sehen Übersicht; Speichern & Wiederherstellen nur für **Administratoren** |
| 5 | **Assistent Timer** | Geplante wiederkehrende Aufgaben des KI-Assistenten (Cron-Timer) | Anzeige & Löschen für Mitglieder |
| 6 | **Nummernkreise** | Präfix, Stellenzahl und nächste Nummer aller Belegtypen | Alle sehen Tabelle; Bearbeiten nur für **Administratoren** |
| 7 | **Versand** | DHL-Paket-DE-Geschäftskundenkonto verbinden, testen und trennen | Alle sehen Status; Einrichten/Trennen nur für **Administratoren** |
| 8 | **Banking** | [FinTS 3.0 Bankzugänge](/docs/banking-fints-konten) (Sparkasse-Vorlagen, PIN/TAN, Kontenabruf, TAN-Freigabe, CAMT.052/MT940-Umsatzabruf & Zahlungsabgleich) | Alle sehen Zugänge, Konten & Umsätze; Einrichten, Abrufen, Abgleichen & Entfernen nur für **Administratoren** |
| 9 | **Drucker** | Direkt angebundene Netzwerk-/Serverdrucker (ESC/POS / ZPL) | Ausgeblendet im **VHost-Betrieb** |
| 10 | **Drucker-Agent** | Drucker-Agenten koppeln (QR-Code) & freigegebene Drucker verwalten | Alle sehen Status; Anlegen/Ändern nur für **Administratoren** |
| 11 | **Import/Export** | Mandanten-ZIP-Export, fortsetzbarer ZIP-Import und Unternehmen löschen | Export/Import/Löschen nur für **Administratoren** |
| 12 | **Backups** | Automatische Server-Backups (stündlich/täglich/monatlich) & VFS-Dateiwiederherstellung | **Nur für Administratoren** sichtbar; ausgeblendet im **VHost-Betrieb** |
| 13 | **POS Terminal** | Android-Kassen anlegen, PIN koppeln, Artikel-Sync-Filter & Drucker je Terminal | Alle sehen Liste; Anlegen/Ändern/Entkoppeln nur für **Administratoren** |
| 14 | **Mitglieder** | Unternehmensmitglieder, Passwort-Benutzer, Einladungs-PINs, Auto-Einladungen & Telegram Chat-IDs | **Nur für Administratoren** sichtbar |
| 15 | **Sicherheit & MCP** | Eigenes Passwort ändern, MCP-Server-URL kopieren & OAuth-Clients widerrufen | Für jeden angemeldeten Benutzer verfügbar |

![Einstellungen-Dialog mit allen 15 Registerkarten für Administratoren (inkl. Banking und DB-Version 45 in der Fußzeile)](/docs/images/kb/mgmt/kb-extra/settings-15-tabs-dark.avif)

## Welcher Tab standardmäßig geöffnet wird

- Auf einem regulären **Windows-Server** öffnet der Dialog standardmäßig auf **Gesundheit**.
- Bei einem **eingebetteten Android-Server** (oder im VHost-Betrieb) ist **Gesundheit** ausgeblendet — der Dialog startet daher automatisch auf **Unternehmen**.
- Fehlt Ihnen der Tab **Backups** oder **Mitglieder**, besitzt Ihr Benutzerkonto im aktuell gewählten Unternehmen die Rolle **Benutzer** statt **Administrator** (siehe [Fehlerbehebung: Anmeldung, Passwort-Login und fehlende Einstellungs-Tabs](/docs/verwaltung-login-und-sichtbarkeit)).

![Eingebetteter Android-Server: Der Tab „Gesundheit“ ist ausgeblendet, der Dialog startet auf „Unternehmen“](/docs/images/kb/mgmt/kb-extra/settings-embedded-mode.avif)

![Rolle „Benutzer“ ohne Admin-Rechte: Die Tabs „Backups“ und „Mitglieder“ sind ausgeblendet](/docs/images/kb/mgmt/16-reload-restart-rbac/rbac-staff-settings.avif)

## Alle Konfigurationsschlüssel im Tab `Einstellungen`

Im Tab **Einstellungen** pflegen Administratoren die **14** sichtbaren unternehmensbezogenen Konfigurationsschlüssel sowie zwei Wiederherstellungs-Aktionen. Die Beschriftungen **OpenRouter**, **Serper** und **Telegram** sind direkt als Links zur jeweiligen API-Key-Seite (`openrouter.ai`, `serper.dev`) bzw. zu `@BotFather` anklickbar; das Speichern-Symbol einer Zeile erscheint erst, sobald dort ungespeicherte Änderungen vorliegen:

| Schlüssel (`key`) | Anzeige in der Oberfläche | Standardwert / Zweck |
| :--- | :--- | :--- |
| `ui.theme` | **UI-Theme** | Farbliche Oberflächeneinstellung für das Unternehmen |
| `keys.openrouter` | **OpenRouter API-Key** | Schlüssel für [KI-Webchat](/docs/ki-assistent-webchat-und-vfs), Bildgenerierung, Bildanalyse, Transkription und Telegram-KI — zeigt darunter automatisch die Live-**OpenRouter Key-Info-Karte** mit Restguthaben, Limit-Balken, Reset-Zeitpunkt und Verbrauch (`Heute / Woche / Monat / Gesamt`) |
| `openrouter.apibaseurl` | **OpenRouter API Base-URL** | Standard: `https://openrouter.ai/api/v1` — optionaler eigener Endpunkt (greift nur bei eigenem `keys.openrouter`) |
| `keys.serper` | **Serper API-Key** | Schlüssel für Websuche, Online-Bildsuche (Artikel, Marken, Merkmale) und Preisrecherche |
| `serper.apibaseurl` | **Serper API Base-URL** | Standard: `https://google.serper.dev` — optionaler eigener Endpunkt (greift nur bei eigenem `keys.serper`) |
| `keys.telegram` | **Telegram Bot-Key** | Bot-Token von `@BotFather` für den [Telegram-Bot](/docs/telegram-bot) |
| `telegram.apibaseurl` | **Telegram Bot API Base-URL** | Standard: `https://api.telegram.org` — optionaler eigener Bot-API-Endpunkt (greift nur bei eigenem `keys.telegram`) |
| `modelslugimage` | **Modellslug Bild** | Standard: **`meta/muse-image-2`** (primäres KI-Bildmodell) |
| `modelslugimagefallback` | **Modellslug Bild (Fallback)** | Standard: **`qwen/qwen-image-2.1-turbo`** (automatischer Ersatz bei Inhaltsfilter-Ablehnung) |
| `modelslugremovebg` | **Modellslug Hintergrund entfernen** | Standard: **`recraft/remove-background`** (Hintergrundfreistellung) |
| `modelslugvision` | **Modellslug Vision** | Standard: **`google/gemma-4-31b-it`** (KI-Bildanalyse `analyze_image` mit bis zu `1536 px` & eingehende Telegram-Fotos) |
| `modelslugtranscribe` | **Modellslug Transkription** | Standard: **`microsoft/mai-transcribe-2.5`** (Sprachdiktat im Webchat & Telegram-Sprachnachrichten) |
| `systemprompt-prefix` | **Prä Prompt** | Mehrzeiliger Zusatztext, der dem KI-Systemprompt vorangestellt wird |
| `systemprompt-suffix` | **Post Prompt** | Mehrzeiliger Zusatztext, der am Ende des KI-Systemprompts angehängt wird |

### Erweiterte KI-Modell- und BYOK-Endpunktschlüssel

Über die Unternehmens-Einstellungen stehen Administratoren zusätzlich gezielte Sprachmodell-Schlüssel zur Verfügung — Details und Sicherheitsregeln finden Sie unter [KI-Werkzeuge, Modelle, Kontext & technische Details](/docs/ki-werkzeuge-architektur-und-technik):
- **Sprachmodell & Reasoning:** `modelslug` (Standard **`openai/gpt-6-luna`** / *Luna (Standard)*; weitere Presets im Chat-Drawer: *Sol*, *Terra*, *Gemini Helium*), `modelslugflag` (`floor` / normal / `nitro`, Standard `floor`), `default-model` und `modelreasoning` (Standard `medium`).
- **BYOK-Basis-URLs:** `openrouter.apibaseurl`, `serper.apibaseurl` und `telegram.apibaseurl` lassen sich direkt im Tab **Einstellungen** pflegen (z. B. für Firmen-Gateways, Proxies oder lokale Offline-Simulatoren) und greifen aus Sicherheitsgründen **nur bei eigenem `keys.*`**. *(Hinweis: Die älteren optionalen Schlüssel `keys.tavily` / `tavily.apibaseurl` werden in der Oberfläche ausgeblendet, da Web-, Bild- und Preissuche standardmäßig über **Serper** laufen.)*

![Einstellungen → Einstellungen: Alle 14 sichtbaren Konfigurationsschlüssel inkl. Live-OpenRouter-Key-Guthabenkarte, API-Basis-URLs, Direktlinks zu OpenRouter/Serper/Telegram, Vision-Standard google/gemma-4-31b-it sowie Prompts](/docs/images/kb/mgmt/kb-extra/settings-einstellungen-keys.avif)

Darüber hinaus stehen im Tab **Einstellungen** (nur für Administratoren) die beiden Schaltflächen **Standard-Skills wiederherstellen** und **Beispiel-Applets wiederherstellen** bereit, um die mitgelieferten VFS-Vorlagen auf den Werkstand zurückzusetzen.

![Unterer Bereich von Einstellungen → Einstellungen mit Schaltflächen zum Wiederherstellen von Standard-Skills und Beispiel-Applets](/docs/images/kb/mgmt/02-settings-dialog/settings-einstellungen-bottom.avif)

*(Hinweis: Die Standard-Hintergrundfarbe `matrixmodebackgroundcolor` für Bild-Mosaike wird direkt im [Matrix-Dialog](/docs/artikelbilder-und-hintergrundgenerierung) gepflegt; Standard ist `#ffffff`.)*

## Verwandte Themen

- [KI-Werkzeuge, Modelle, Kontext & technische Details](/docs/ki-werkzeuge-architektur-und-technik) — Vollständige Referenz aller KI-Modellschlüssel, BYOK-Endpunkte und 29 Werkzeuge
- [Unternehmensdaten, Mandantenwechsel, Mitglieder und Auto-Einladung](/docs/unternehmen-und-mitglieder) — Tabs `Unternehmen` und `Mitglieder`
- [Banking (FinTS 3.0): Bankzugänge, Kontenabruf, TAN-Freigabe und Umsätze](/docs/banking-fints-konten) — Tab `Banking` für FinTS 3.0 Bankzugänge, Kontenabruf, TAN-Freigabe und Umsatzabgleich
- [POS-Terminals anlegen, koppeln, Kategorien freigeben und entkoppeln](/docs/pos-terminals-verwalten) — Tab `POS Terminal`
- [Drucker und Drucker-Agent (inkl. Kopplung mit Android-Druckerfreigabe)](/docs/drucker-und-drucker-agent) — Tabs `Drucker` und `Drucker-Agent`
- [Server-Backups, VFS-Wiederherstellung, Import/Export und Systemgesundheit](/docs/backups-import-export-und-vfs) — Tabs `Backups`, `Import/Export` und `Gesundheit`
- [Fehlerbehebung: Anmeldung, Passwort-Login und fehlende Einstellungs-Tabs](/docs/verwaltung-login-und-sichtbarkeit) — Warum bestimmte Tabs ausgeblendet oder schreibgeschützt sind
