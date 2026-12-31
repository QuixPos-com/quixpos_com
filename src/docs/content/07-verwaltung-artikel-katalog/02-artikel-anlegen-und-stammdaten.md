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

Neue Artikel legen Sie direkt im Sortimentsbaum unter **Artikel → Kategorieen** über die Kachel **Neuer Artikel** (oder über **Neuer Artikel** in der Artikelliste) in der gewünschten Zielkategorie an — jeder Artikel benötigt mindestens eine Kategorie. Alternativ entstehen neue Artikel direkt während der Erfassung eines [Wareneingangs](/docs/wareneingang-und-belegscan) oder als neue Variante innerhalb eines [Vaterartikels](/docs/artikeltypen-varianten-stueckliste-optionen).

Beim Anlegen gelten folgende Regeln:
- **Artikelname:** Pflichtfeld, maximal **255 Zeichen**.
- **Artikelnummer (SKU):** Wird automatisch aus dem konfigurierten [Nummernkreis](/docs/nummernkreise) vergeben oder manuell eingetragen (maximal **100 Zeichen**). Bei Variations-Kindern darf beim Anlegen keine eigene freie SKU entgegen der automatischen Variantenvergabe erzwungen werden.
- **Kategorie:** Pflichtangabe — ein Artikel muss immer mindestens einer Kategorie zugeordnet sein.
- **Bestandsverfolgung (`track_stock`):** Standardmäßig zunächst deaktiviert (`false`) und kann für physische Verkaufsartikel jederzeit in der Lager-Kachel eingeschaltet werden (sofern mindestens ein Lagerort existiert).
- **Einzel- oder Massenanlage:** Im Dialog **Neuer Artikel** können Sie einen einzelnen Artikel anlegen oder in die Massenanlage umschalten, um mehrere neue Artikel auf einmal anzulegen.

![Dialog „Neuer Artikel“ für die Einzelanlage in einer Zielkategorie](/docs/images/kb/mgmt/05-articles-list-table/dialog-new-article-filled.avif)

![Massenanlage im Dialog „Neuer Artikel“ zum gleichzeitigen Erstellen mehrerer Artikel](/docs/images/kb/mgmt/05-articles-list-table/dialog-new-article-bulk.avif)

## Stammdaten in der Artikel-Detailansicht pflegen

Öffnen Sie einen Artikel über **Artikel → Liste**, **Artikel → Tabelle** oder **Artikel → Kategorieen**. Die Daten verteilen sich auf übersichtliche Kacheln und Tabs:

| Bereich / Kachel | Inhalte & Regeln |
| :--- | :--- |
| **Name & Kategorien** | Artikelname (bis 255 Zeichen), Artikelnummer (SKU) und Zuordnung zu einer oder mehreren Kategorien über die Kategorie-Auswahl. Ein Artikel kann in mehreren Kategorien gleichzeitig liegen, muss aber mindestens eine behalten. |
| **Fotos** | Mehrfachbilder hochladen, per Zwischenablage einfügen, sortieren, Hintergrund entfernen oder per KI bearbeiten — siehe [Artikelbilder](/docs/artikelbilder-und-hintergrundgenerierung). |
| **Lager / Bestand** | Aktueller Gesamtbestand und Bestände je Lagerort, Schalter für die Bestandsverfolgung sowie direkte Bestandskorrektur — siehe [Lager und Bestandsführung](/docs/lager-und-bestandsfuehrung). |
| **Marke & Gewicht** | Auswahl oder direkte Neuanlage der **Marke**, Zuordnung von **Versandklassen** sowie Eingabe des **Gewichts** in **kg** (`≥ 0`, leeres Feld bedeutet „Kein Gewicht“). Bei Vaterartikeln sind Gewicht und Versandklassen gesperrt; bei Kindartikeln wird die Marke vom Vaterartikel geerbt. |
| **EANs** | Beliebig viele Barcodes (Eingabe + `Enter` zum Hinzufügen). Unterstützt werden ausschließlich gültige GS1-Barcodes mit **8, 12, 13 oder 14 Ziffern** (EAN-8, UPC-A, EAN-13, GTIN-14) mit **korrekter Prüfziffer**. Doppelte EANs werden abgelehnt. |
| **Preis, Steuer & Einheit** | Brutto-/Netto-Verkaufspreis, Steuersatz, Mengeneinheit & Grundpreis sowie Preisstaffeln — siehe [Preise, Steuersätze und Staffelpreise](/docs/preise-steuern-und-staffelpreise). |
| **Varianten / Stückliste / Optionen** | Umwandlung zum Vaterartikel, Pflege von Varianten, Stücklisten-Komponenten und Zusatzoptionen — siehe [Artikeltypen](/docs/artikeltypen-varianten-stueckliste-optionen). |

![Artikel-Detailansicht mit Stammdaten-Kacheln und Registerkarten](/docs/images/kb/mgmt/06-article-detail/article-detail-populated.avif)

### Name und Kategorien direkt bearbeiten

Über das Stift-Symbol in der oberen Kachel ändern Sie den Artikelnamen (maximal 255 Zeichen) und fügen weitere Kategorien hinzu oder entfernen Zuordnungen (mindestens eine Kategorie bleibt verpflichtend).

![Artikelname und Kategoriezuordnung im Bearbeitungsmodus](/docs/images/kb/mgmt/06-article-detail/article-box-name-editing.avif)

### Marke, Versandklassen und Gewicht bearbeiten

In der mittleren Stammdaten-Kachel wählen Sie eine bestehende **Marke** aus (oder tippen einen neuen Markennamen direkt ein), weisen eine oder mehrere [Versandklassen](/docs/versandklassen) zu und hinterlegen das Artikelgewicht in **kg**.

![Bearbeitungsmodus der Kachel für Marke, Versandklassen und Gewicht in kg](/docs/images/kb/mgmt/06-article-detail/article-box-brand-editing.avif)

### EAN-Barcodes prüfen und hinzufügen

In der EAN-Kachel hinterlegen Sie neben der Artikelnummer (SKU) beliebig viele gültige GS1-Barcodes (`EAN-8`, `UPC-A`, `EAN-13`, `GTIN-14`). Ungültige Prüfziffern oder bereits vergebene EANs weist das System sofort zurück.

![EAN-Barcodes am Artikel im Bearbeitungsmodus verwalten](/docs/images/kb/mgmt/06-article-detail/article-box-eans-editing.avif)

### Die 7 Registerkarten im unteren Bereich

Im unteren Bereich der Detailansicht stehen sieben Registerkarten bereit, von denen Sie Ihren bevorzugten Standard-Tab über das Pin-Symbol anheften können:

- **History:** Vollständige Änderungshistorie und Bestandsereignisse dieses Artikels.
- **Stats:** Auswertungen zu Netto-Umsatz, verkaufter Menge und Bestandsverlauf.
- **Supplier:** Zugeordnete Lieferanten, Lieferanten-Artikelnummern, Gebindegrößen (VPE) und Einkaufspreise (bei Vaterartikeln deaktiviert).
- **Beschreibung:** Produktbeschreibung und Detailtexte (bei Variations-Kindern deaktiviert, da vom Vaterartikel geerbt).
- **Label:** Direktdruck von Etiketten für diesen Artikel.
- **Attribute und Merkmale:** Zuweisung von Auswahl- und Text-Merkmalen.
- **Einstellungen:** Enthält die Aktionen **Artikel löschen**, **Artikel vereinen** sowie eine direkte **Google-Suche** nach Artikelname/Marke/EAN in einem neuen Tab.

In der Registerkarte **Beschreibung** pflegen Sie formatierte Produkttexte und Aufzählungen — bei Variations-Vaterartikeln wird dieser Text automatisch an alle untergeordneten Kindvarianten vererbt.

![Registerkarte „Beschreibung“ mit gepflegtem Produkttext in der Artikel-Detailansicht](/docs/images/kb/mgmt/06-article-detail/article-tab-desc-populated.avif)

Über die Registerkarte **Einstellungen** rufen Sie die Verwaltungsaktionen **Artikel löschen**, **Artikel vereinen** und die direkte **Google**-Suche auf.

![Registerkarte „Einstellungen“ mit den Aktionen „Artikel löschen“, „Artikel vereinen“ und „Google“](/docs/images/kb/mgmt/06-article-detail/article-tab-settings.avif)

## Zwei Artikel zusammenführen (Vereinen)

Falls ein Produkt versehentlich doppelt angelegt wurde, öffnen Sie im Tab **Einstellungen** die Funktion **Vereinen** (Symbol mit zwei zusammenlaufenden Pfeilen) und wählen den Zielartikel über die Artikelsuche aus:
- Sie vergleichen beide Artikel nebeneinander und legen fest, welche Stammdaten, Preise, Bilder, EANs und Zuordnungen übernommen werden.
- **Wichtige Einschränkungen:** Weder **Vaterartikel** noch **Stücklisten-Artikel** können vereint werden (Schaltfläche ist gesperrt bzw. meldet *„Ein Vaterartikel / Stücklisten-Artikel kann nicht vereint werden.“*).

![Zwei doppelte Artikel nebeneinander vergleichen und gezielt vereinen](/docs/images/kb/mgmt/06-article-detail/dialog-article-unify-compare.avif)

## Artikel löschen und Löschschutz-Regeln

Im Tab **Einstellungen** klicken Sie auf **Artikel löschen**. Bei regulären Artikeln ohne untergeordnete Varianten erscheint eine einfache Sicherheitsabfrage (**Artikel löschen**):

![Sicherheitsabfrage beim endgültigen Löschen eines Artikels](/docs/images/kb/mgmt/06-article-detail/dialog-article-delete-confirm.avif)

Das System schützt dabei aktiv Ihre Bestands- und Variantendaten durch folgende Prüf- und Bestätigungsregeln:

1. **Artikel hat noch Lagerbestand (`HTTP 409`):** Ein Artikel mit einem Lagerbestand ungleich `0` **kann nicht gelöscht werden**. Buchen Sie den Bestand zuerst über eine Bestandskorrektur auf `0` aus oder deaktivieren Sie die Bestandsverfolgung (was offene Salden automatisch über das Journal auf `0` ausbucht). Diese Sperre gilt auch rekursiv: Besitzt bei einem Vaterartikel auch nur eine einzige Kindvariante noch Bestand ungleich `0`, wird der gesamte Löschvorgang abgelehnt.
2. **Vaterartikel mit Varianten-Kindern (Warnung & Doppelbestätigung für rekursives Löschen):** Besitzt der Artikel untergeordnete Varianten (Kindartikel), warnt QuixPOS Mgmt ausdrücklich in **zwei aufeinanderfolgenden Bestätigungsdialogen** (Standardfokus sicher auf **Abbrechen**):
   - **Schritt 1 — Warnung (`Artikel hat Varianten`):** Zeigt die Anzahl der betroffenen Kindartikel sowie eine Vorschau von bis zu **8** untergeordneten Varianten (`• SKU – Bezeichnung`, ggf. gefolgt von `• … und N weitere`) und weist darauf hin, dass Vaterartikel und alle zugehörigen Varianten unwiderruflich rekursiv gelöscht werden. Bestätigen Sie mit **`Weiter zum Löschen`**.
   - **Schritt 2 — Doppelbestätigung (`Endgültig rekursiv löschen?`):** Nennt nochmals die exakte Gesamtanzahl aller zu entfernenden Artikel (Vater + sämtliche Varianten) und führt das rekursive Löschen erst nach Klick auf **`Endgültig rekursiv löschen`** aus (`DELETE /article/:sku?cascade=true`). *(Hinweis: Direkte API-Aufrufe ohne `cascade=true` lehnt der Server weiterhin sicher mit HTTP `400` `Article has children` ab.)*

![Schritt 1 beim Löschen eines Vaterartikels: Warndialog „Artikel hat Varianten“ mit Vorschau der betroffenen Kindartikel und „Weiter zum Löschen“](/docs/images/kb/mgmt/kb-extra/dialog-delete-parent-warn.avif)

![Schritt 2 beim Löschen eines Vaterartikels: Doppelbestätigung „Endgültig rekursiv löschen?“ mit Gesamtanzahl aller betroffenen Artikel](/docs/images/kb/mgmt/kb-extra/dialog-delete-parent-confirm.avif)

3. **Gemeinsame Bilder:** Wird ein Artikel (oder ein ganzer Variantenbaum) gelöscht, werden nur dessen Bildverknüpfungen entfernt; das eigentliche Bild bleibt erhalten, solange noch ein anderer Artikel oder eine Kategorie darauf verweist.

## Verwandte Themen

- [Artikeltypen: Einzelartikel, Varianten (Vater/Kind), Stückliste und Optionsliste](/docs/artikeltypen-varianten-stueckliste-optionen) — Regeln für Vater-, Kind-, Stücklisten- und Optionsartikel
- [Preise, Steuersätze und kundengruppenspezifische Staffelpreise](/docs/preise-steuern-und-staffelpreise) — Verkaufspreise, Grundpreise und Preisstaffeln pflegen
- [Kategorien, Sortimentsbaum und POS-Kategorie-Freigabe](/docs/kategorien-und-sortimentsbaum) — Kategorien anlegen und Artikel zuordnen
- [Lagerorte, Bestandsverfolgung und manuelle Bestandskorrekturen](/docs/lager-und-bestandsfuehrung) — Bestandsverfolgung aktivieren und Bestände korrigieren
- [Fehlerbehebung: Löschen, Bestandsbuchung und Versand blockiert (400/409)](/docs/verwaltung-loesch-und-buchungsfehler) — Lösungen, wenn das Löschen eines Artikels abgelehnt wird
