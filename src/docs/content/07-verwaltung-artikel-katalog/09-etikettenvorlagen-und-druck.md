---
id: etikettenvorlagen-und-druck
title: Etikettenvorlagen gestalten und Etiketten drucken
description: Dieses Dokument beschreibt den visuellen Etiketten-Editor unter Artikel → Vorlagen in QuixPOS Mgmt: die zwei mitgelieferten Standardvorlagen (FD057X032Z1…
---

# Etikettenvorlagen gestalten und Etiketten drucken

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default] [badge:Android-App (QuixPOS):default]

> [!NOTE]
> Dieses Dokument beschreibt den visuellen Etiketten-Editor unter **Artikel → Vorlagen** in QuixPOS Mgmt: die zwei mitgelieferten Standardvorlagen (`FD057X032Z1`, `E025X013Z1`), die vier Vorlagen-Ziele (`Artikel`, `Kategorie`, `Marke`, `Frei`), sämtliche dynamischen Platzhalter, Abmessungen/DPI sowie den Druck auf ZPL-Etikettendrucker (auch über freigegebene Android-Drucker).

## Wo Sie Etikettenvorlagen finden und Voraussetzungen

Öffnen Sie in QuixPOS Mgmt **Artikel → Vorlagen**. Zum Drucken benötigen Sie einen konfigurierten ZPL-Etikettendrucker — entweder direkt im Netzwerk oder über einen [Drucker-Agent bzw. die Android-Druckerfreigabe](/docs/drucker-und-drucker-agent).

## Mitgelieferte Standardvorlagen

Für jedes neu angelegte Unternehmen erstellt QuixPOS automatisch zwei einsatzbereite ZPL-Artikelvorlagen (203 DPI):

| Vorlagenname | Größe (px / ca. mm bei 203 DPI) | Ziel | Enthaltene Elemente |
| :--- | :--- | :--- | :--- |
| **`FD057X032Z1`** | `448 × 256 px` (~56 × 32 mm) | `Artikel` | Artikelname (`{{name}}`), Grundpreis (`{{baseprice}}`), Barcode (`EAN13`), invertierte Preisbox (`{{price}}`) |
| **`E025X013Z1`** | `200 × 104 px` (~25 × 13 mm) | `Artikel` | Kompaktes Preisetikett mit invertierter Preisbox (`{{price}}`) |

![Artikel → Vorlagen: Übersicht der mitgelieferten Standardvorlagen und eigenen Etikettenvorlagen](/docs/images/kb/mgmt/03-master-data/label-templates-populated.avif)

## Vorlage erstellen, kopieren und im Editor gestalten

Über **Neue Vorlage** (oder über das Kopieren-Menü aus einer bestehenden Vorlage, automatisch benannt als `… (Kopie)`) öffnen Sie den visuellen Canvas-Editor:

1. **Name & Ziel (`Target`) festlegen:** Wählen Sie eines der vier Ziele — die Vorlagen-Übersicht gruppiert automatisch danach:
   - **`Artikel`**: Preis-, Regal- und Barcode-Etiketten für einzelne Artikel.
   - **`Kategorie`**: Regaletiketten direkt aus [Artikel → Kategorieen](/docs/kategorien-und-sortimentsbaum).
   - **`Marke`**: Marken- und GPSR-Herstelleretiketten direkt aus [Artikel → Marken](/docs/merkmale-attribute-und-marken).
   - **`Frei`**: Frei nutzbare Etiketten (z. B. Datums-/Hinweisaufkleber), direkt aus **Artikel → Vorlagen** druckbar.
2. **Druckauflösung (DPI) und Format einstellen:**
   - **DPI:** **`203 DPI`** (Standard) oder **`300 DPI`**.
   - **Breitenklasse:** **2 Zoll** (`448 px` bei 203 DPI / `640 px` bei 300 DPI), **4 Zoll** (`832 px` bei 203 DPI / `1248 px` bei 300 DPI) oder **Manuell**.
   - **Zulässige Abmessungen:** Im Editor **`10 mm` bis `300 mm`** Breite und Höhe (technisch auf dem Server `1` bis `4096 px`).
3. **Elemente platzieren:** Fügen Sie Textboxen (Schriftarten u. a. `Outfit`, `Barlow Semi Condensed`, Ausrichtung, Invertierung, abgerundete Ecken, Drehung) und Barcodes (`EAN13`, `CODE128` usw.) hinzu.

![Etiketten-Editor im Format 2 Zoll bei 203 DPI mit dynamischen Platzhaltern und Barcode](/docs/images/kb/mgmt/03-master-data/dialog-label-template-editor.avif)

![Etiketten-Editor umgestellt auf 4 Zoll Breite und 300 DPI Druckauflösung](/docs/images/kb/mgmt/03-master-data/dialog-label-template-editor-4in-300dpi.avif)

## Alle verfügbaren Platzhalter nach Zieltyp

Platzhalter werden beim Druck automatisch mit den echten Daten ersetzt (Groß-/Kleinschreibung wird ignoriert):

| Zieltyp | Platzhalter | Eingesetzter Wert |
| :--- | :--- | :--- |
| **`Artikel`** | `{{name}}` | Artikelname |
| | `{{sku}}` | Artikelnummer (SKU) |
| | `{{var}}` | Variantenwert des Kindartikels (z. B. `1g`) bzw. Merkmalsname beim Vaterartikel |
| | `{{cat}}` | Name der ersten zugeordneten Kategorie |
| | `{{brand}}` | Markenname |
| | `{{price}}` | Standard-Bruttoverkaufspreis inkl. Summe etwaiger **Pflichtoptionen** (`mandated`) |
| | `{{baseprice}}` | Automatisch formatierter Grundpreis (z. B. `€ 4,05 / L`), leer wenn identisch zum Stückpreis oder ohne Einheit |
| | Barcode mit Code `0` | Verwendet automatisch die **erste EAN** des Artikels (oder als Fallback die SKU) |
| **`Kategorie`** | `{{name}}`, `{{parent}}`, `{{path}}`, `{{slug}}`, `{{count}}`, `{{id}}` | Kategoriename, Oberkategorie, kompletter Pfad (`Ober > Unter`), Slug, Artikelanzahl, ID; Barcode `0` druckt die Kategorie-ID als `CODE128` |
| **`Marke`** | `{{name}}`, `{{gpsr}}` / `{{gsprpinfo}}`, `{{count}}`, `{{id}}` | Markenname, GPSR-Herstellerinfo, Artikelanzahl, ID; Barcode `0` druckt die Marken-ID als `CODE128` |
| **`Frei`** | `{{date}}`, `{{time}}` | Aktuelles Datum (`TT.MM.JJJJ`) und aktuelle Uhrzeit (`HH:MM`) |

## Etiketten drucken

- **Artikel-Etiketten:** Öffnen Sie einen Artikel und wechseln Sie in den Tab **Label**, prüfen Sie die Live-Vorschau, wählen Sie Vorlage, ZPL-Drucker und Kopienanzahl und starten Sie den Direktdruck.

![Artikel-Tab „Label“ mit gerenderter ZPL-Etikettenvorschau und Direktdruck](/docs/images/kb/mgmt/06-article-detail/article-tab-label-preview.avif)

- **Kategorie- und Marken-Etiketten:** Klicken Sie in **Artikel → Kategorieen** bzw. **Artikel → Marken** auf das Etiketten-Symbol am jeweiligen Eintrag.
- **Freie Etiketten & Testdruck:** Direkt auf der Seite **Artikel → Vorlagen** können Sie freie Etiketten drucken oder jede Vorlage mit realistischen Musterdaten testdrucken.
- **Ausgabeweg:** Der Server rendert das Etikett (oder interpoliert direkt hinterlegten ZPL-Code) und stellt einen Druckauftrag für den gewählten ZPL-Drucker ein. Ist der Drucker über die [Android-Hintergrund-Druckerfreigabe](/docs/druckerfreigabe-hintergrunddienst) freigegeben, holt die Android-App den Auftrag automatisch ab und druckt ihn auf dem lokal per Bluetooth/USB/WLAN angeschlossenen ZPL-Drucker.

## Verwandte Themen

- [Etikettendruck (ZPL) in der Android-App](/docs/etikettendruck-zpl) — ZPL-Drucker (Bluetooth, Netzwerk, USB) in der Android-App einrichten
- [Hintergrund-Druckerfreigabe für QuixPOS Mgmt und Server](/docs/druckerfreigabe-hintergrunddienst) — Lokale ZPL-Drucker der Android-Kasse für QuixPOS Mgmt freigeben
- [Drucker und Drucker-Agent (inkl. Kopplung mit Android-Druckerfreigabe)](/docs/drucker-und-drucker-agent) — Drucker-Agenten und ZPL-Drucker in QuixPOS Mgmt verwalten
- [Preise, Steuersätze und kundengruppenspezifische Staffelpreise](/docs/preise-steuern-und-staffelpreise) — Berechnung von `{{price}}` und `{{baseprice}}`
- [Merkmale, Attribute, Hersteller/Marken und Einheiten](/docs/merkmale-attribute-und-marken) — Pflege der GPSR-Daten für Marken-Etiketten
