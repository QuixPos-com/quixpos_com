---
id: merkmale-attribute-und-marken
title: Merkmale, Attribute, Hersteller/Marken und Einheiten
description: Dieses Dokument beschreibt die zentrale Stammdatenpflege für globale Auswahl-Merkmale und Text-Merkmale (Artikel → Merkmale), Hersteller/Marken inklusive…
---

# Merkmale, Attribute, Hersteller/Marken und Einheiten

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument beschreibt die zentrale Stammdatenpflege für globale **Auswahl-Merkmale** und **Text-Merkmale** (`Artikel → Merkmale`), **Hersteller/Marken** inklusive Logo-Suche, GPSR-Angaben und Etikettendruck (`Artikel → Marken`) sowie **Mengeneinheiten** mit Basiseinheiten und Umrechnungsfaktoren. Sie erfahren, wie diese Stammdaten für Varianten, Produktfilter und Grundpreise genutzt werden.

## 1. Merkmale und Attribute (`Artikel → Merkmale`)

Die Seite **Artikel → Merkmale** trennt technische und beschreibende Eigenschaften übersichtlich in zwei Registerkarten:

### Registerkarte `Auswahl-Merkmale` (Attribute & Attributwerte)
- **Zweck:** Feste Auswahllisten wie *Farbe* (`Rot`, `Blau`, `Schwarz`), *Größe* (`S`, `M`, `L`) oder *Geschmack*.
- **Verwendung:**
  1. **Grundlage für Varianten:** Jeder [Variations-Vater](/docs/artikeltypen-varianten-stueckliste-optionen) benötigt genau ein Auswahl-Merkmal; jedes Variations-Kind erhält genau einen eindeutigen Wert dieses Merkmals.
  2. **Zusatzattribute an Artikeln & Kategorien:** Über den Artikel-Tab **Attribute und Merkmale** weisen Sie einem Artikel beliebige Auswahl-Werte als Filter- und Produkteigenschaften zu.
- **Bilder für Attributwerte:** Einzelnen Auswahlwerten (z. B. einer Farbe oder Geschmacksrichtung) können eigene Bilder über die integrierte **Bild-Suche**, Zwischenablage oder Datei-Upload zugewiesen werden.
- **Reihenfolge & Nutzung:** Sowohl Merkmale als auch deren Werte lassen sich umsortieren (Reihenfolge-Schaltflächen / Drag-and-Drop); Nutzungs-Chips zeigen sofort an, in wie vielen Artikeln ein Merkmal oder Wert verwendet wird.

### Registerkarte `Text-Merkmale` (Eigenschaften / Properties)
- **Zweck:** Frei befüllbare strukturierte Textfelder pro Artikel (z. B. *Material*, *Abmessungen*, *Inhaltsstoffe*, *Herkunftsland* oder *Pflegehinweis*).
- **Verwendung:** Die globalen Feldnamen legen Sie einmal unter **Text-Merkmale** an und ordnen sie in ihrer gewünschten Reihenfolge. Im Artikel-Tab **Attribute und Merkmale** (sowie auf Kategorieebene) tragen Sie anschließend den konkreten Textwert pro Artikel ein.

![Artikel → Merkmale: Tab „Auswahl-Merkmale“ mit Attributen, Werten und Nutzungszählern](/docs/images/kb/mgmt/03-master-data/merkmale-auswahl.avif)

![Artikel → Merkmale: Tab „Text-Merkmale“ für frei befüllbare Produkteigenschaften](/docs/images/kb/mgmt/03-master-data/merkmale-text.avif)

### Merkmale direkt am Artikel zuweisen

In der Artikel-Detailansicht kombinieren Sie in der Registerkarte **Attribute und Merkmale** sowohl feste **Auswahl-Merkmale** als auch individuelle **Text-Merkmale** direkt für das jeweilige Produkt.

![Artikel-Tab „Attribute und Merkmale“ zum Zuweisen von Auswahl- und Text-Merkmalen am Artikel](/docs/images/kb/mgmt/06-article-detail/article-tab-attributes.avif)

## 2. Hersteller und Marken (`Artikel → Marken`)

Unter **Artikel → Marken** verwalten Sie den gesamten Katalog Ihrer Hersteller und Marken:

- **Marke anlegen & bearbeiten:** Geben Sie den Markennamen ein und pflegen Sie optional die **GPSR-Herstellerinformationen** (`gsprpinfo`, z. B. Name, Postanschrift und Kontaktadresse des verantwortlichen Herstellers gemäß Produktsicherheitsverordnung).
- **Marken-Etiketten drucken:** Über das Etiketten-Symbol neben einer Marke drucken Sie direkt Etiketten auf Basis von Vorlagen mit Ziel **Marke** — inklusive der Platzhalter `{{name}}` und `{{gpsr}}` / `{{gsprpinfo}}` für GPSR-Aufkleber (siehe [Etikettenvorlagen und Druck](/docs/etikettenvorlagen-und-druck)).
- **Direkte Anlage am Artikel:** Auch direkt in der Marken-Kachel der Artikel-Detailansicht können Sie eine bestehende Marke auswählen oder durch Eintippen neu anlegen.

![Übersicht unter Artikel → Marken mit Markenliste, Suchfeld, GPSR-Pflege und Etikettendruck](/docs/images/kb/mgmt/03-master-data/brands-list.avif)

### Markenlogo hochladen, einfügen oder suchen

Klicken Sie auf den Logo-Bereich einer Marke, um ein Logo hochzuladen, aus der Zwischenablage einzufügen, über **Logo-Suche** direkt im Web zu finden (mit automatischer Zuschnitt- und AVIF-Optimierung), den Hintergrund zu entfernen oder das Logo zu löschen.

![Dialog zur Markenlogo-Verwaltung (Hochladen, Zwischenablage, Web-Logo-Suche und Hintergrund entfernen)](/docs/images/kb/mgmt/03-master-data/dialog-brand-logo.avif)

### Marken einzeln löschen oder ungenutzte Marken bereinigen

Einzelne Marken löschen Sie nach Sicherheitsabfrage direkt am jeweiligen Eintrag. Mit der Schaltfläche **Ungenutzte Marken löschen** entfernen Sie darüber hinaus in einem Schritt alle Marken, denen aktuell kein Artikel (`0 Artikel`) zugeordnet ist.

![Sicherheitsabfrage beim Löschen einer Marke unter Artikel → Marken](/docs/images/kb/mgmt/03-master-data/dialog-confirm-delete-brand.avif)

## 3. Mengeneinheiten und Basiseinheiten

Mengeneinheiten pflegen Sie direkt über den **Einheiten-Editor** in der Preis-Kachel eines Artikels (oder zentral über die Unternehmens-Einheiten):

| Feld | Bedeutung | Beispiel |
| :--- | :--- | :--- |
| **SI / Kürzel (`si`)** | Eindeutiger Kurzschlüssel der Verkaufseinheit (max. 50 Zeichen) | `ml`, `g`, `pc` |
| **Anzeige-Symbol (`symbol`)** | Kurzsymbol für Preis- und Etikettenanzeige | `ml`, `g`, `Stk.` |
| **Name (`name`)** | Vollständiger Anzeigename | `Milliliter`, `Gramm`, `Stück` |
| **Basiseinheit (`basesi`)** | Bezugseinheit für die Grundpreisangabe | `l`, `kg`, `pc` |
| **Faktor (`basesifactor`)** | Umrechnungsfaktor zur Basiseinheit (`> 0`) | `1000` (für `1000 ml = 1 l`), `1` |

- Der Editor bietet gängige **Vorlagen (Presets)** für schnelle Auswahl (z. B. Stück, Gramm, Kilogramm, Milliliter, Liter, Meter).
- Die Standard-Einheit `pc` (Stück) steht immer als Grundlage bereit; geänderte oder neu angelegte Einheiten stehen sofort allen Artikeln des Unternehmens zur Verfügung.

## Verwandte Themen

- [Artikeltypen: Einzelartikel, Varianten (Vater/Kind), Stückliste und Optionsliste](/docs/artikeltypen-varianten-stueckliste-optionen) — Auswahl-Merkmale für Varianten-Väter und -Kinder einsetzen
- [Preise, Steuersätze und kundengruppenspezifische Staffelpreise](/docs/preise-steuern-und-staffelpreise) — Grundpreisberechnung aus Mengeneinheit und Basiseinheit
- [Artikel anlegen, Stammdaten pflegen und Artikel löschen](/docs/artikel-anlegen-und-stammdaten) — Marke, Gewicht und Merkmale direkt am Artikel zuweisen
- [Etikettenvorlagen gestalten und Etiketten drucken](/docs/etikettenvorlagen-und-druck) — Marken-/GPSR-Etiketten mit `{{gpsr}}` erstellen und drucken
- [Artikelbilder, Bildupload und KI-Hintergrund-/Mosaik-Generierung](/docs/artikelbilder-und-hintergrundgenerierung) — Bildsuche und Hintergrundentfernung wie bei Markenlogos
