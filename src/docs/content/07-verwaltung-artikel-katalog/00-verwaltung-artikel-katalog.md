---
id: verwaltung-artikel-katalog
title: QuixPOS Mgmt: Artikel, Kategorien & Etiketten
description: Dieser Bereich behandelt die gesamte Sortiments- und Stammdatenpflege in QuixPOS Mgmt: Navigation durch Artikelliste und Tabellenansicht, Anlegen und…
badge: Übersicht
---

# QuixPOS Mgmt: Artikel, Kategorien & Etiketten

> [!NOTE]
> Dieser Bereich behandelt die gesamte Sortiments- und Stammdatenpflege in QuixPOS Mgmt: Navigation durch Artikelliste und Tabellenansicht, Anlegen und Löschen von Artikeln, Varianten/Stücklisten/Optionen, Kategoriebaum inkl. POS-Freigabe, Preise und Staffelpreise, Merkmale und Marken, Bilder mit KI-Mosaik-Generierung, Versandklassen sowie ZPL-Etikettenvorlagen.

In **QuixPOS Mgmt** pflegen Sie zentral das gesamte Produktsortiment, das anschließend automatisch mit Ihren gekoppelten Android-Kassen synchronisiert wird und als Basis für Einkauf, Lager, Angebote, Aufträge und Versand dient.

Für den typischen Einstieg empfiehlt sich folgende Reihenfolge: Legen Sie zuerst Ihre [Kategorien](/docs/kategorien-und-sortimentsbaum) sowie bei Bedarf [Marken, Merkmale und Einheiten](/docs/merkmale-attribute-und-marken) an, erfassen Sie anschließend Ihre [Artikel und Varianten](/docs/artikel-anlegen-und-stammdaten) samt [Preisen](/docs/preise-steuern-und-staffelpreise) und [Bildern](/docs/artikelbilder-und-hintergrundgenerierung), geben Sie die gewünschten Kategorien für die POS-Terminals frei und drucken Sie bei Bedarf passende [Etiketten](/docs/etikettenvorlagen-und-druck).

## Themen in diesem Bereich

- **[Navigation in QuixPOS Mgmt, Artikelliste und Tabellenansicht](/docs/navigation-und-artikeluebersicht)** — Dieses Dokument erklärt die Grundnavigation in QuixPOS Mgmt, den Aufbau der fünf Hauptbereiche sowie den Umgang mit der Artikelliste (`Artikel → Liste`) und der Tabellenansicht (`Artikel → Tabelle`). Sie erfahren, wie Sie Artikel suchen, nach Kategorien filtern, in Detailansichten wechseln und zuletzt geöffnete Artikel automatisch wiederfinden.
- **[Artikel anlegen, Stammdaten pflegen und Artikel löschen](/docs/artikel-anlegen-und-stammdaten)** — Dieses Dokument zeigt, wie Sie in QuixPOS Mgmt neue Artikel anlegen, sämtliche Stammdaten wie Name, SKU, EAN-Barcodes, Gewicht, Beschreibung, Marke und Kategorien pflegen, zwei doppelte Artikel zusammenführen (**Vereinen**) und Artikel sicher löschen. Außerdem erklärt es die systemseitigen Prüfregeln für Barcodes, Feldlängen und den Löschschutz bei Varianten oder vorhandenem Lagerbestand.
- **[Artikeltypen: Einzelartikel, Varianten (Vater/Kind), Stückliste und Optionsliste](/docs/artikeltypen-varianten-stueckliste-optionen)** — Dieses Dokument erklärt die vier Artikeltypen in QuixPOS — Standard-Einzelartikel, Varianten-Vater und Varianten-Kind (auch mehrstufig als Variantenbaum), Stückliste (Set/Bundle) sowie Zusatzoptionen (Optionsliste) — und zeigt genau, welche Kombinationen erlaubt oder gesperrt sind. Außerdem beschreibt es die Auswirkungen auf Lagerbestand, Verkaufspreise, Etiketten und die Darstellung in der Android-Kasse.
- **[Kategorien, Sortimentsbaum und POS-Kategorie-Freigabe](/docs/kategorien-und-sortimentsbaum)** — Dieses Dokument beschreibt die Pflege des hierarchischen Kategoriebaums unter **Artikel → Kategorieen** in QuixPOS Mgmt: Anlegen, Umbenennen, Verschieben, Sortieren, Kategoriebilder/Mosaike, Export, Etikettendruck und Löschen (einzeln oder rekursiv). Zudem erklärt es, wie Kategorien gezielt für einzelne Android-Kassen (POS-Terminals) freigegeben werden.
- **[Preise, Steuersätze und kundengruppenspezifische Staffelpreise](/docs/preise-steuern-und-staffelpreise)** — Dieses Dokument erklärt, wie in QuixPOS Mgmt Verkaufspreise (Brutto und Netto), Steuersätze, Mengeneinheiten für die Grundpreisangabe sowie kundengruppen- und mengenabhängige Staffelpreise (als Festpreis oder prozentualer Rabatt mit Rundungsregeln) gepflegt werden. Außerdem beschreibt es die automatische Preis-Rangfolge an der Android-Kasse.
- **[Merkmale, Attribute, Hersteller/Marken und Einheiten](/docs/merkmale-attribute-und-marken)** — Dieses Dokument beschreibt die zentrale Stammdatenpflege für globale **Auswahl-Merkmale** und **Text-Merkmale** (`Artikel → Merkmale`), **Hersteller/Marken** inklusive Logo-Suche, GPSR-Angaben und Etikettendruck (`Artikel → Marken`) sowie **Mengeneinheiten** mit Basiseinheiten und Umrechnungsfaktoren. Sie erfahren, wie diese Stammdaten für Varianten, Produktfilter und Grundpreise genutzt werden.
- **[Artikelbilder, Bildupload und KI-Hintergrund-/Mosaik-Generierung](/docs/artikelbilder-und-hintergrundgenerierung)** — Dieses Dokument zeigt, wie Sie in QuixPOS Mgmt Produktfotos für Artikel und Kategorien hochladen, aus der Zwischenablage einfügen, per Websuche finden, umsortieren, freistellen (Hintergrund entfernen) und mit dem KI-Assistenten bearbeiten. Zudem erklärt es den **Matrix**-Dialog zur automatischen Mosaik- und KI-Hintergrund-Generierung inklusive Hintergrundfarbe (`matrixmodebackgroundcolor`) und Verhalten bei Inhaltsfilter-Ablehnungen (HTTP 422).
- **[Versandklassen anlegen und Artikeln zuordnen](/docs/versandklassen)** — Dieses Dokument erklärt, wie Sie unter **Artikel → Versandklassen** in QuixPOS Mgmt Versandklassen mit Versandkosten (Netto/Brutto), Steuersatz und optionaler Dropshipping-Kennzeichnung anlegen, bearbeiten, filtern, ungenutzte Klassen bereinigen und Artikeln zuordnen.
- **[Etikettenvorlagen gestalten und Etiketten drucken](/docs/etikettenvorlagen-und-druck)** — Dieses Dokument beschreibt den visuellen Etiketten-Editor unter **Artikel → Vorlagen** in QuixPOS Mgmt: die zwei mitgelieferten Standardvorlagen (`FD057X032Z1`, `E025X013Z1`), die vier Vorlagen-Ziele (`Artikel`, `Kategorie`, `Marke`, `Frei`), sämtliche dynamischen Platzhalter, Abmessungen/DPI sowie den Druck auf ZPL-Etikettendrucker (auch über freigegebene Android-Drucker).

## Verwandte Bereiche

- [Android-Kasse: Tagesbetrieb & Verkauf](/docs/android-kasse-betrieb) — Wie Artikel, Kategorien, Varianten und Staffelpreise an der Kasse genutzt werden
- [Android-Kasse: Drucker, TSE, Scanner & Kundendisplay](/docs/android-hardware-druck-tse) — ZPL-Etikettendrucker, Hintergrund-Druckerfreigabe und Kategorie-Matrix
- [QuixPOS Mgmt: Einkauf, Wareneingang & Lager](/docs/verwaltung-lager-einkauf) — Lieferantenkonditionen, Wareneingang, Bestände und Inventur für Artikel
- [QuixPOS Mgmt: Einstellungen, Druck-Agent & KI-Assistent](/docs/verwaltung-einstellungen-ki) — POS-Terminal-Freigaben, Drucker-Agent und KI-Bildbearbeitung
- [Fehlerbehebung & Häufige Fragen](/docs/fehlerbehebung-faq) — Hilfe bei Löschsperren (400/409) und KI-Bildgenerierungsfehlern (422)
