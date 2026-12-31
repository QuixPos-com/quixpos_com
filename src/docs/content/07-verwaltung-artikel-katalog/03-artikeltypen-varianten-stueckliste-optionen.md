---
id: artikeltypen-varianten-stueckliste-optionen
title: Artikeltypen: Einzelartikel, Varianten (Vater/Kind), Stückliste und Optionsliste
description: Dieses Dokument erklärt die vier Artikeltypen in QuixPOS — Standard-Einzelartikel, Varianten-Vater und Varianten-Kind (auch mehrstufig als Variantenbaum)…
---

# Artikeltypen: Einzelartikel, Varianten (Vater/Kind), Stückliste und Optionsliste

[badge:QuixPOS Mgmt:default] [badge:Android-App (QuixPOS):default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument erklärt die vier Artikeltypen in QuixPOS — Standard-Einzelartikel, Varianten-Vater und Varianten-Kind (auch mehrstufig als Variantenbaum), Stückliste (Set/Bundle) sowie Zusatzoptionen (Optionsliste) — und zeigt genau, welche Kombinationen erlaubt oder gesperrt sind. Außerdem beschreibt es die Auswirkungen auf Lagerbestand, Verkaufspreise, Etiketten und die Darstellung in der Android-Kasse.

## Übersicht der Artikeltypen und erlaubten Kombinationen

Alle Artikeltypen werden in der Artikel-Detailansicht von QuixPOS Mgmt in der Kachel für **Varianten / Stückliste / Optionen** gepflegt. Je nach Rolle gelten strenge Geschäftsregeln, die sowohl in der Oberfläche als auch im Server durchgesetzt werden:

| Eigenschaft / Regel | Einzelartikel | Stückliste (Set/Bundle) | Variations-Vater | Variations-Kind (Endprodukt) |
| :--- | :---: | :---: | :---: | :---: |
| **Kann Vaterartikel sein** | Ja (umwandelbar) | **Nein** (gesperrt) | Ist Vater | Ja (als Zwischenknoten) |
| **Kann Kind einer Variante sein** | Ja | Ja (Kind-Stückliste) | Ja (Zwischenknoten) | Ist Kind |
| **Kann Stückliste sein** | Ja | Mehrstufig möglich | **Nein** (gesperrt) | Ja (als Endprodukt) |
| **Kann Optionen haben** | Ja | Ja (kombinierbar) | **Nein** (gesperrt) | Ja (als Endprodukt) |
| **Eigener Preis & Gewicht** | Ja | Ja (fester Set-Preis) | **Nein** | Ja (nur Endprodukt) |
| **Eigener Lagerbestand** | Ja | **Virtuell** (aus Komponenten) | **Nein** | Ja (nur Endprodukt) |
| **Eigene Lieferanten** | Ja | Ja (wenn Set komplett bezogen) | **Nein** | Ja (nur Endprodukt) |
| **An der Kasse / auf Belegen buchbar** | Ja | Ja | **Nein** (abstrakt) | Ja (nur Endprodukt) |
| **Eigene Fotos** | Ja | Ja | Ja (Familienfoto) | Ja (Variantenfoto) |

## 1. Standard-Einzelartikel (Solo)

Ein eigenständiger physischer oder nicht bestandsgeführter Artikel mit eigenen Preisen, EANs, Gewicht, Lieferanten, optionalen Fotos und eigenem Lagerbestand. Er ist direkt an der Android-Kasse sowie in Angeboten, Aufträgen und Wareneingängen buchbar.

## 2. Varianten: Vaterartikel, Zwischenknoten und Kindartikel

Varianten bilden in QuixPOS eine **Baumstruktur**, sodass auch mehrdimensionale Ausprägungen abbildbar sind (z. B. *T-Shirt Classic* → Farbe *Rot* / *Blau* → Größe *S* / *M* / *L*):

### Variations-Vater (Wurzelknoten) anlegen und pflegen

- Benötigt zwingend ein zugewiesenes **Auswahl-Merkmal** (z. B. *Farbe* oder *Größe*) aus [Artikel → Merkmale](/docs/merkmale-attribute-und-marken).
- Trägt gemeinsame Basisdaten wie **Marke**, **Kategorie**, **Beschreibung** und ein **Familienfoto**, die nach unten vererbt werden.
- Darf **keine eigenen Preise, kein Gewicht, keine Versandklassen, keine Lieferanten und keine Bestandsverfolgung** besitzen und kann **nicht** direkt auf einem Kassenbon oder Auftrag gebucht werden.
- **Natürliche alphanumerische Sortierung der Unterartikel:** In der Varianten-Kachel der Artikelansicht (sowohl am Vaterartikel als auch in der Geschwisterliste geöffneter Variations-Kinder) sortiert QuixPOS Mgmt alle Untervarianten automatisch **natürlich alphanumerisch** inklusive deutscher und englischer Dezimalzahlen — z. B. **`0,5g` → `1g` → `2g` → `2,5g` → `5g` → `10g`** statt rein alphabetisch (`10g` vor `2g`), unabhängig von der Reihenfolge der Anlage.
- Der Vater-Status lässt sich erst dann wieder abschalten, wenn **keine Kindartikel mehr** darunter hängen. Möchten Sie hingegen den gesamten Variantenbaum entfernen, bietet **Artikel → Einstellungen → Artikel löschen** ein zweistufig bestätigtes **rekursives Löschen** von Vater und allen Kindartikeln (sofern kein Kind mehr Lagerbestand führt — siehe [Artikel anlegen, Stammdaten pflegen und Artikel löschen](/docs/artikel-anlegen-und-stammdaten)).

![Artikel als Variations-Vater aktivieren und das Auswahl-Merkmal festlegen](/docs/images/kb/mgmt/06-article-detail/article-lists-parent-creator.avif)

### Zwischenknoten und Variations-Kind (Blattknoten / Endprodukt)

- **Zwischenknoten (Kind und Vater zugleich):** Gruppiert weitere Untervarianten (z. B. *T-Shirt Rot* mit darunterliegenden Größen). Da ein Zwischenknoten noch kein vollständig spezifiziertes Endprodukt ist, verhält er sich wie ein Vaterartikel (kein eigener Preis, kein Bestand, nicht direkt verkaufbar), kann aber eigene Farbfotos für seine Kinder tragen.
- **Variations-Kind (Blattknoten / Endprodukt):**
  - Ist der eigentliche Verkaufs- und Einkaufsartikel mit eigenem Preis, eigener EAN, eigenem Bestand und eigenen Lieferanten.
  - Jedes Kind unter demselben Vater benötigt einen **eindeutigen Attributwert** (zwei Kinder desselben Vaters können nicht denselben Merkmalswert tragen).
  - Marke und lange Produktbeschreibung werden vom Vaterartikel geerbt (die Registerkarte **Beschreibung** ist beim Kindartikel deaktiviert).
  - **Darstellung in der Android-Kasse:** Beim Tippen auf einen Vaterartikel öffnet die Kasse automatisch die Varianten-Auswahl bzw. zeigt alle Varianten im [Kundendisplay in der Kategorie-Matrix](/docs/kundendisplay-showroom-und-matrix) tabellarisch an.

![Fertiger Variations-Vaterartikel mit natürlich alphanumerisch sortierten Kindvarianten (0,5g → 1g → 2g → 2,5g → 5g → 10g) unabhängig von der Anlage-Reihenfolge](/docs/images/kb/mgmt/kb-extra/article-parent-sorted-variants.avif)

![Geöffnetes Variations-Kind als verkaufbares Endprodukt (Tab „Beschreibung“ am Kindartikel gesperrt)](/docs/images/kb/mgmt/06-article-detail/article-child-populated.avif)

## 3. Stückliste (Set / Bundle / Baugruppe)

Eine **Stückliste** fasst mehrere Einzelartikel (mit fester Stückzahl pro Komponente) zu einem neuen Verkaufsartikel zusammen — z. B. ein Starter-Set oder einen Geschenkkorb. Über **Als Stückliste anlegen** wählen Sie die enthaltenen Komponenten sowie deren Mengen aus; mehrstufige Schachtelungen (eine Komponente ist selbst eine Stückliste) sind erlaubt, Zirkelbezüge (Artikel verweist direkt oder indirekt auf sich selbst) werden jedoch blockiert.

![Stückliste (Set/Bundle) aus Einzelkomponenten mit Stückzahl zusammenstellen](/docs/images/kb/mgmt/06-article-detail/article-lists-stueckliste-creator.avif)

Für gespeicherte Stücklisten gelten folgende Bestands- und Sperrregeln:

- **Virtueller Bestand:** Der verfügbare Bestand einer Stückliste ergibt sich automatisch aus dem kleinsten verfügbaren Komponenten-Verhältnis (`abgerundet(Bestand der Komponente ÷ benötigte Menge)`).
- **Wichtige Sperren:**
  - Eine Stückliste kann **kein Vaterartikel** sein (*„Ein Stücklisten-Artikel kann kein Vaterartikel sein.“*).
  - **Manuelle Bestandskorrekturen** auf einer Stückliste sind **gesperrt** (Fehler `400`). Korrigieren Sie stattdessen immer die Bestände der physischen Einzelkomponenten.
  - Beim Verkauf über Kasse oder Auftrag werden die Einzelkomponenten aus dem Lager abgebucht.
  - Eine Stückliste hat einen eigenen festen Set-Verkaufspreis und darf zusätzlich eigene Lieferanten haben (wenn das fertige Set unter einer SKU eingekauft wird).

![Gespeicherte Stückliste mit hinterlegten Komponenten und automatisch berechnetem virtuellem Bestand](/docs/images/kb/mgmt/06-article-detail/article-stueckliste-populated.avif)

## 4. Optionsliste (Zusatz- und Pflichtoptionen)

Über den Bereich **Optionen** (**Optionen hinzufügen**) ordnen Sie einem Einzelartikel, einer Stückliste oder einem verkaufbaren Variations-Kind zusätzliche Options-Artikel zu (nicht jedoch einem Vaterartikel). Für jede Option legen Sie den **Options-Artikel**, die **Menge** und fest, ob die Option **verpflichtend (Pflichtoption / `mandated`)** ist (typisch z. B. Pfand, Zubehör oder Pflicht-Aufschlag).

![Zusatz- oder Pflichtoptionen (Optionsliste) am Artikel anlegen](/docs/images/kb/mgmt/06-article-detail/article-lists-options-creator.avif)

Die gespeicherte Optionsliste wirkt sich direkt auf Kasse, Etikettendruck und Kombinierbarkeit aus:

- **Wirkung auf Kasse und Etiketten:**
  - In der Android-Kasse erscheint beim Auswählen des Artikels ein Optionsdialog bzw. Pflichtoptionen werden automatisch mitberücksichtigt — siehe [Katalog, Artikelsuche, Barcode-Scan und Varianten](/docs/katalog-suche-und-varianten).
  - Beim Drucken von [Etiketten](/docs/etikettenvorlagen-und-druck) rechnet QuixPOS den Bruttopreis aller **Pflichtoptionen** (`Preis × Menge`) automatisch in den Platzhalter `{{price}}` mit ein.
- **Kombination:** Stückliste und Optionsliste lassen sich gemeinsam am selben Artikel nutzen.

![Gespeicherte Optionsliste mit Pflicht- und Wahloptionen in der Artikel-Detailansicht](/docs/images/kb/mgmt/06-article-detail/article-options-populated.avif)

## Verwandte Themen

- [Artikel anlegen, Stammdaten pflegen und Artikel löschen](/docs/artikel-anlegen-und-stammdaten) — Grunddaten, Vereinen und Löschschutz-Regeln
- [Merkmale, Attribute, Hersteller/Marken und Einheiten](/docs/merkmale-attribute-und-marken) — Auswahl-Merkmale als Grundlage für Varianten-Väter anlegen
- [Katalog, Artikelsuche, Barcode-Scan und Varianten](/docs/katalog-suche-und-varianten) — Bedienung von Varianten und Optionen an der Android-Kasse
- [Kundendisplay, Showroom-Modus und Kategorie-Matrix](/docs/kundendisplay-showroom-und-matrix) — Darstellung von Vater- und Variantenartikeln in der Kategorie-Matrix
- [Lagerorte, Bestandsverfolgung und manuelle Bestandskorrekturen](/docs/lager-und-bestandsfuehrung) — Warum Bestandskorrekturen auf Vaterartikeln und Stücklisten gesperrt sind
- [Fehlerbehebung: Löschen, Bestandsbuchung und Versand blockiert (400/409)](/docs/verwaltung-loesch-und-buchungsfehler) — Typische Fehlermeldungen bei Artikeltypen lösen
