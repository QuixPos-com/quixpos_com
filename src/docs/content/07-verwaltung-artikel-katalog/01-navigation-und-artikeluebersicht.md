---
id: navigation-und-artikeluebersicht
title: Navigation in QuixPOS Mgmt, Artikelliste und Tabellenansicht
description: Dieses Dokument erklärt die Grundnavigation in QuixPOS Mgmt, den Aufbau der fünf Hauptbereiche sowie den Umgang mit der Artikelliste (Artikel → Liste) und…
---

# Navigation in QuixPOS Mgmt, Artikelliste und Tabellenansicht

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument erklärt die Grundnavigation in QuixPOS Mgmt, den Aufbau der fünf Hauptbereiche sowie den Umgang mit der Artikelliste (`Artikel → Liste`) und der Tabellenansicht (`Artikel → Tabelle`). Sie erfahren, wie Sie Artikel suchen, nach Kategorien filtern, in Detailansichten wechseln und zuletzt geöffnete Artikel automatisch wiederfinden.

## Hauptnavigation und Untermenüs in QuixPOS Mgmt

QuixPOS Mgmt öffnet sich im Browser (unter Windows standardmäßig unter `http://127.0.0.1:4208/` oder `https://<Server-IP>:8443/`) oder direkt innerhalb der Android-Kasse über das [Website-Lesezeichen QuixPOS Mgmt](/docs/website-lesezeichen-und-quixpos-mgmt). Die Oberfläche gliedert sich in fünf feste Hauptbereiche:

| Hauptbereich | Untermenüs (exakte Beschriftung) | Zweck |
| :--- | :--- | :--- |
| **Artikel** | `Liste`, `Tabelle`, `Kategorieen`, `Lager`, `Marken`, `Versandklassen`, `Vorlagen`, `Merkmale` | Sortiment, Stammdaten, Kategorien, Bestände, Marken, Versandklassen, Etikettenvorlagen und Merkmale |
| **Lieferung** | `Liste`, `Neu`, `Lieferanten` | Wareneingänge, PDF-/Rechnungs-Belegscan und Lieferantenverzeichnis |
| **Auftrag** | `Auftrag`, `Angebot`, `Ausliefern`, `Retoure`, `Zahlungen`, `Konten`, `Versandarten` | Angebote, Bestellungen, Versand, Kundenretouren, Zahlungsjournal, Zahlungskonten und Versanddienstleister |
| **Kunde** | `Liste`, `neu`, `Gruppen` | Kundenkartei, neue Kunden anlegen und Kundengruppen |
| **Infos** | `Artikel-Historie`, `Logbuch`, `Journal`, `Statistik` | Änderungsverläufe, unveränderliches Buchungsjournal und Auswertungen |

Über die Kopf- bzw. Benutzerleiste erreichen Sie zusätzlich den **Mandantenwechsel**, den [Einstellungen-Dialog](/docs/einstellungen-dialog-und-rechte) (Zahnrad-/Menüpunkt), das **Abmelden**, optionale **Hilfehinweise** (blenden kontextbezogene `?`-Symbole direkt an den Menüpunkten ein) sowie die schwebende Schaltfläche für den [KI-Assistenten](/docs/ki-assistent-webchat-und-vfs).

> [!NOTE]
> **Hinweis zur Schreibweise:** Das Untermenü für den Kategoriebaum heißt in der Oberfläche exakt **Kategorieen** (`Artikel → Kategorieen`).

![Hauptnavigation in QuixPOS Mgmt mit linker Hauptleiste, Untermenü und aktivierten Hilfehinweisen an den Menüpunkten](/docs/images/kb/mgmt/01-auth-shell/shell-help-enabled.avif)

![Benutzermenü in der linken Navigationsleiste für Mandantenwechsel, Einstellungen, Passwortänderung und Abmelden](/docs/images/kb/mgmt/01-auth-shell/user-menu-open.avif)

## Automatische Rückkehr zum letzten Artikel

QuixPOS Mgmt merkt sich während einer Sitzung automatisch den zuletzt geöffneten Artikel (anhand der Artikelnummer/SKU) sowie den zuletzt bearbeiteten Wareneingang. Wechseln Sie beispielsweise von einem Artikel kurz in **Lieferung** und anschließend wieder auf **Artikel**, kehren Sie direkt zu Ihrem vorherigen Arbeitsstand zurück. Sobald Sie eine Übersichtsseite wie `Tabelle`, `Kategorieen`, `Marken`, `Versandklassen`, `Vorlagen` oder `Merkmale` öffnen, wird dieser gemerkte Artikelbezug wieder zurückgesetzt.

## Artikelliste (`Artikel → Liste`)

Die **Artikelliste** ist die zentrale Einstiegsseite für die schnelle Volltextsuche im gesamten Sortiment:

- **Sofortsuche im lokalen Index:** Die Suche arbeitet direkt gegen den im Browser zwischengespeicherten Artikelindex und reagiert ohne spürbare Verzögerung auf Artikelnamen, Artikelnummern (SKU), Barcodes (EAN) und Schlagworte.
- **Seitenweise Darstellung:** Große Trefferlisten werden übersichtlich paginiert; ein Klick auf einen Treffer öffnet direkt die Artikel-Detailansicht (`/artikel/<SKU>`).
- **Live-Aktualisierung:** Änderungen an Artikeln, Beständen oder Kategorien — auch durch Kollegen oder gekoppelte Kassen — werden in Echtzeit über die Serververbindung aktualisiert, ohne dass Sie die Seite neu laden müssen.

![Artikel → Liste mit Sofortsuche, Filterleiste und kompakter Trefferliste](/docs/images/kb/mgmt/05-articles-list-table/articles-list.avif)

### Sofortsuche nach EAN-Barcode oder Artikelnummer (SKU)

Tippen oder scannen Sie einen EAN-Barcode oder eine Artikelnummer (SKU) direkt in das Suchfeld ein, grenzt der lokale Suchindex die Trefferliste unmittelbar während der Eingabe ein — ideal für schnelle Nachschlagevorgänge im Lager oder an der Theke.

![Sofortsuche in der Artikelliste nach einem EAN-Barcode](/docs/images/kb/mgmt/05-articles-list-table/articles-search-by-ean.avif)

![Sofortsuche in der Artikelliste nach einer Artikelnummer (SKU)](/docs/images/kb/mgmt/05-articles-list-table/articles-search-by-sku.avif)

### Kategorie-Filter (Facetten) und erweiterte Filterauswahl

Zu jedem Suchergebnis werden passende Kategorie-Facetten mit Trefferanzahl sowie Filter nach Kategorien, Marken, Lieferanten und weiteren Eigenschaften angeboten, sodass Sie große Ergebnismengen mit wenigen Klicks gezielt eingrenzen können.

![Filter-Auswahl in der Artikelliste zum Eingrenzen nach Kategorien und weiteren Kriterien](/docs/images/kb/mgmt/05-articles-list-table/articles-filter-popover.avif)

### Dunkles Design in der Artikelliste

QuixPOS Mgmt unterstützt neben der hellen Oberfläche auch ein **dunkles Design (Dark Mode)**, das sich über das Benutzermenü umschalten lässt und sämtliche Ansichten — einschließlich der Artikelliste — augenschonend darstellt.

![Artikelliste im dunklen Design (Dark Mode)](/docs/images/kb/mgmt/15-sse-oauth-responsive/theme-dark-articles.avif)

## Tabellenansicht (`Artikel → Tabelle`)

Für den systematischen Vergleich vieler Artikel eignet sich **Artikel → Tabelle**:

- Stellt Artikel zeilenweise mit strukturierten Spalten (Artikelnummer, Name, Preise, Bestand und weitere Kennzahlen) dar.
- Erlaubt das schnelle Durchgehen, Filtern und direkte Öffnen einzelner Artikel per Klick auf die Zeile.
- Änderungen an Namen, Preisen oder Beständen in der Detailansicht oder an der Kasse spiegeln sich unmittelbar in der Tabellenansicht wider.

![Artikel → Tabelle für den strukturierten Spaltenvergleich vieler Artikel](/docs/images/kb/mgmt/05-articles-list-table/articles-table.avif)

## Aufbau der Artikel-Detailansicht

Wenn Sie einen Artikel öffnen, zeigt QuixPOS Mgmt eine Kachel-Ansicht mit folgenden Bereichen:
1. **Stammdaten-Kacheln:** Artikelname/SKU & Kategorien, Produktfotos, Lagerbestand & Bestandsverfolgung, Marke & Gewicht, EAN-Barcodes, Verkaufspreise/Steuer/Einheit/Staffeln sowie **Varianten / Stückliste / Optionen**.
2. **Registerkarten-Bereich (7 Tabs):** `History`, `Stats`, `Supplier`, `Beschreibung`, `Label`, `Attribute und Merkmale` und `Einstellungen`. Sie können Ihren bevorzugten Standard-Tab über das Pin-Symbol anheften.

## Wichtige Hinweise

- Bei **Vaterartikeln** ist der Tab **Supplier** gesperrt, da Lieferanten auf Variantenebene gepflegt werden.
- Bei **Variations-Kindern** ist der Tab **Beschreibung** gesperrt, da die Produktbeschreibung vom Vaterartikel geerbt wird.
- Auf kompakten Bildschirmen (z. B. innerhalb der Android-App im Lesezeichen-Browser) passen sich Kachelraster und Menüs automatisch an schmale Ansichten an.

## Verwandte Themen

- [Artikel anlegen, Stammdaten pflegen und Artikel löschen](/docs/artikel-anlegen-und-stammdaten) — Alle Kacheln und Tabs der Artikel-Detailansicht im Detail
- [Kategorien, Sortimentsbaum und POS-Kategorie-Freigabe](/docs/kategorien-und-sortimentsbaum) — Sortiment im Kategoriebaum strukturieren und Artikel dort anlegen
- [Website-Lesezeichen und integriertes QuixPOS Mgmt](/docs/website-lesezeichen-und-quixpos-mgmt) — QuixPOS Mgmt direkt auf dem Android-Kassentablet öffnen
- [Einstellungen-Dialog: Alle 15 Tabs und Sichtbarkeitsregeln](/docs/einstellungen-dialog-und-rechte) — Überblick über alle Verwaltungs-Einstellungen und Berechtigungen
- [Erstinbetriebnahme nach der Windows-Server-Installation](/docs/erstinbetriebnahme-windows) — Erster Aufruf von QuixPOS Mgmt nach dem Windows-Setup
