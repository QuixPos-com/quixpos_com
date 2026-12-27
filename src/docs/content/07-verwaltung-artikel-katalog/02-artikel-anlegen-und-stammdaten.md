---
id: artikel-anlegen-und-stammdaten
title: Artikel anlegen, Stammdaten pflegen und Artikel löschen
description: Dieses Dokument zeigt, wie Sie in QuixPOS Mgmt neue Artikel anlegen, sämtliche Stammdaten wie Name, SKU, EAN-Barcodes, Gewicht, Beschreibung, Marke und…
---

# Artikel anlegen, Stammdaten pflegen und Artikel löschen

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument zeigt, wie Sie in QuixPOS Mgmt neue Artikel anlegen, sämtliche Stammdaten wie Name, SKU, EAN-Barcodes, Gewicht, Beschreibung, Marke und Kategorien pflegen, zwei doppelte Artikel zusammenführen (**Vereinen**) und Artikel sicher löschen. Außerdem erklärt es die systemseitigen Prüfregeln für Barcodes, Feldlängen und den Löschschutz bei Varianten oder vorhandenem Lagerbestand.

## Wo Sie neue Artikel anlegen

Neue Artikel legen Sie direkt im Sortimentsbaum unter **Artikel → Kategorieen** über die Kachel **Neuer Artikel** in der gewünschten Zielkategorie an (jeder Artikel benötigt mindestens eine Kategorie). Alternativ entstehen neue Artikel direkt während der Erfassung eines [Wareneingangs](/docs/wareneingang-und-belegscan) oder als neue Variante innerhalb eines [Vaterartikels](/docs/artikeltypen-varianten-stueckliste-optionen).

Beim Anlegen gelten folgende Regeln:
- **Artikelname:** Pflichtfeld, maximal **255 Zeichen**.
- **Artikelnummer (SKU):** Wird automatisch aus dem konfigurierten [Nummernkreis](/docs/nummernkreise) vergeben oder manuell eingetragen (maximal **100 Zeichen**). Bei Variations-Kindern darf beim Anlegen keine eigene freie SKU entgegen der automatischen Variantenvergabe erzwungen werden.
- **Kategorie:** Pflichtangabe — ein Artikel muss immer mindestens einer Kategorie zugeordnet sein.
- **Bestandsverfolgung (`track_stock`):** Standardmäßig zunächst deaktiviert (`false`) und kann für physische Verkaufsartikel jederzeit in der Lager-Kachel eingeschaltet werden (sofern mindestens ein Lagerort existiert).

## Stammdaten in der Artikel-Detailansicht pflegen

Öffnen Sie einen Artikel über **Artikel → Liste**, **Artikel → Tabelle** oder **Artikel → Kategorieen**. Die Daten verteilen sich auf übersichtliche Kacheln und Tabs:

| Bereich / Kachel | Inhalte & Regeln |
| :--- | :--- |
| **Name & Kategorien** | Artikelname (bis 255 Zeichen), Artikelnummer (SKU) und Zuordnung zu einer oder mehreren Kategorien über die Kategorie-Auswahl. Ein Artikel kann in mehreren Kategorien gleichzeitig liegen, muss aber mindestens eine behalten. |
| **Fotos** | Mehrfachbilder hochladen, per Zwischenablage einfügen, sortieren, Hintergrund entfernen oder per KI bearbeiten — siehe [Artikelbilder](/docs/artikelbilder-und-hintergrundgenerierung). |
| **Lager / Bestand** | Aktueller Gesamtbestand und Bestände je Lagerort, Schalter für die Bestandsverfolgung sowie direkte Bestandskorrektur — siehe [Lager und Bestandsführung](/docs/lager-und-bestandsfuehrung). |
| **Marke & Gewicht** | Auswahl oder direkte Neuanlage der **Marke** sowie Eingabe des **Gewichts** in **kg** (`≥ 0`, leeres Feld bedeutet „Kein Gewicht“). Bei Vaterartikeln ist das Gewicht gesperrt; bei Kindartikeln wird die Marke vom Vaterartikel geerbt. |
| **EANs** | Beliebig viele Barcodes (Eingabe + `Enter` zum Hinzufügen). Unterstützt werden ausschließlich gültige GS1-Barcodes mit **8, 12, 13 oder 14 Ziffern** (EAN-8, UPC-A, EAN-13, GTIN-14) mit **korrekter Prüfziffer**. Doppelte EANs werden abgelehnt. |
| **Preis, Steuer & Einheit** | Brutto-/Netto-Verkaufspreis, Steuersatz, Mengeneinheit & Grundpreis sowie Preisstaffeln — siehe [Preise, Steuersätze und Staffelpreise](/docs/preise-steuern-und-staffelpreise). |
| **Varianten / Stückliste / Optionen** | Umwandlung zum Vaterartikel, Pflege von Varianten, Stücklisten-Komponenten und Zusatzoptionen — siehe [Artikeltypen](/docs/artikeltypen-varianten-stueckliste-optionen). |

### Die 7 Registerkarten im unteren Bereich
- **History:** Vollständige Änderungshistorie und Bestandsereignisse dieses Artikels.
- **Stats:** Auswertungen zu Netto-Umsatz, verkaufter Menge und Bestandsverlauf.
- **Supplier:** Zugeordnete Lieferanten, Lieferanten-Artikelnummern, Gebindegrößen (VPE) und Einkaufspreise (bei Vaterartikeln deaktiviert).
- **Beschreibung:** Produktbeschreibung und Detailtexte (bei Variations-Kindern deaktiviert, da vom Vaterartikel geerbt).
- **Label:** Direktdruck von Etiketten für diesen Artikel.
- **Attribute und Merkmale:** Zuweisung von Auswahl- und Text-Merkmalen.
- **Einstellungen:** Enthält die Aktionen **Artikel löschen**, **Artikel vereinen** sowie eine direkte **Google-Suche** nach Artikelname/Marke/EAN in einem neuen Tab.

## Zwei Artikel zusammenführen (Vereinen)

Falls ein Produkt versehentlich doppelt angelegt wurde, öffnen Sie im Tab **Einstellungen** die Funktion **Vereinen** (Symbol mit zwei zusammenlaufenden Pfeilen) und wählen den Zielartikel über die Artikelsuche aus:
- Sie vergleichen beide Artikel nebeneinander und legen fest, welche Stammdaten, Preise, Bilder, EANs und Zuordnungen übernommen werden.
- **Wichtige Einschränkungen:** Weder **Vaterartikel** noch **Stücklisten-Artikel** können vereint werden (Schaltfläche ist gesperrt bzw. meldet *„Ein Vaterartikel / Stücklisten-Artikel kann nicht vereint werden.“*).

## Artikel löschen und Löschschutz-Regeln

Im Tab **Einstellungen** klicken Sie auf **Artikel löschen** und bestätigen die Sicherheitsabfrage. Das System schützt dabei aktiv Ihre Bestands- und Buchungsdaten:

1. **Artikel hat noch Lagerbestand:** Ein Artikel mit einem Lagerbestand ungleich `0` **kann nicht gelöscht werden** (Fehler `409`). Buchen Sie den Bestand zuerst über eine Bestandskorrektur auf `0` aus oder deaktivieren Sie die Bestandsverfolgung (was offene Bestände automatisch über das Journal auf `0` ausbucht).
2. **Artikel hat Varianten (Kinder):** Ein Vaterartikel mit vorhandenen Kindartikeln lässt sich regulär **nicht löschen** (Fehler `400`: *„Article has children“*). Löschen oder lösen Sie zuerst alle Kindartikel (sofern deren Bestand `0` ist).
3. **Gemeinsame Bilder:** Wird ein Artikel gelöscht, werden nur dessen Bildverknüpfungen entfernt; das eigentliche Bild bleibt erhalten, solange noch ein anderer Artikel oder eine Kategorie darauf verweist.

## Ansichten aus der Oberfläche

![Dialog „Neuer Artikel“ in einer Kategorie](/docs/images/kb/mgmt/05-articles-list-table/dialog-new-article-filled.avif)

![Mehrere Artikel gleichzeitig anlegen (Massenanlage)](/docs/images/kb/mgmt/05-articles-list-table/dialog-new-article-bulk.avif)

![Artikel-Detailansicht mit Stammdaten-Kacheln und Registerkarten](/docs/images/kb/mgmt/06-article-detail/article-detail-populated.avif)

![Artikelname und Kategoriezuordnung bearbeiten](/docs/images/kb/mgmt/06-article-detail/article-box-name-editing.avif)

![EAN-Barcodes am Artikel verwalten](/docs/images/kb/mgmt/06-article-detail/article-box-eans-editing.avif)

![Zwei doppelte Artikel vergleichen und vereinen](/docs/images/kb/mgmt/06-article-detail/dialog-article-unify-compare.avif)

![Sicherheitsabfrage beim Löschen eines Artikels](/docs/images/kb/mgmt/06-article-detail/dialog-article-delete-confirm.avif)

## Verwandte Themen

- [Artikeltypen: Einzelartikel, Varianten (Vater/Kind), Stückliste und Optionsliste](/docs/artikeltypen-varianten-stueckliste-optionen) — Regeln für Vater-, Kind-, Stücklisten- und Optionsartikel
- [Preise, Steuersätze und kundengruppenspezifische Staffelpreise](/docs/preise-steuern-und-staffelpreise) — Verkaufspreise, Grundpreise und Preisstaffeln pflegen
- [Kategorien, Sortimentsbaum und POS-Kategorie-Freigabe](/docs/kategorien-und-sortimentsbaum) — Kategorien anlegen und Artikel zuordnen
- [Lagerorte, Bestandsverfolgung und manuelle Bestandskorrekturen](/docs/lager-und-bestandsfuehrung) — Bestandsverfolgung aktivieren und Bestände korrigieren
- [Fehlerbehebung: Löschen, Bestandsbuchung und Versand blockiert (400/409)](/docs/verwaltung-loesch-und-buchungsfehler) — Lösungen, wenn das Löschen eines Artikels abgelehnt wird
