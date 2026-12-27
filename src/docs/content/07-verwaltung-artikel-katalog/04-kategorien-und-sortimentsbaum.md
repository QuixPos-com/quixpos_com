---
id: kategorien-und-sortimentsbaum
title: Kategorien, Sortimentsbaum und POS-Kategorie-Freigabe
description: Dieses Dokument beschreibt die Pflege des hierarchischen Kategoriebaums unter Artikel → Kategorieen in QuixPOS Mgmt: Anlegen, Umbenennen, Verschieben…
---

# Kategorien, Sortimentsbaum und POS-Kategorie-Freigabe

[badge:QuixPOS Mgmt:default] [badge:Android-App (QuixPOS):default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument beschreibt die Pflege des hierarchischen Kategoriebaums unter **Artikel → Kategorieen** in QuixPOS Mgmt: Anlegen, Umbenennen, Verschieben, Sortieren, Kategoriebilder/Mosaike, Export, Etikettendruck und Löschen (einzeln oder rekursiv). Zudem erklärt es, wie Kategorien gezielt für einzelne Android-Kassen (POS-Terminals) freigegeben werden.

## Wo Sie den Kategoriebaum finden

Öffnen Sie in QuixPOS Mgmt **Artikel → Kategorieen**. Jedes Unternehmen besitzt eine feste **Wurzelkategorie**, unterhalb derer Sie beliebig viele Haupt- und Unterkategorien anlegen können. Durch einen Klick auf eine Kategorie-Kachel navigieren Sie eine Ebene tiefer in die jeweiligen Unterkategorien und die dort zugeordneten Artikel.

![Artikel → Kategorieen: Wurzelansicht des Sortimentsbaums mit Hauptkategorien](/docs/images/kb/mgmt/04-categories/categories-root.avif)

![Verschachtelte Unterkategorien und enthaltene Artikel innerhalb einer Kategorie](/docs/images/kb/mgmt/04-categories/categories-nested.avif)

## Kategorien anlegen, bearbeiten, verschieben und sortieren

### Neue Kategorien und Artikel in einer Kategorie anlegen

- **Neue Kategorie anlegen:** Navigieren Sie in die gewünschte Oberkategorie (oder bleiben Sie in der Wurzel) und nutzen Sie die Kachel **Neue Kategorie**. Im Dialog können Sie eine einzelne Kategorie anlegen oder in die Massenanlage umschalten, um mehrere Kategorienamen zeilenweise auf einmal zu erstellen.
- **Neuen Artikel direkt in der Kategorie anlegen:** Über die Kachel **Neuer Artikel** wird der neue Artikel unmittelbar dieser Kategorie zugeordnet.
- **Mehrfach-Zuordnung von Artikeln:** Ein Artikel darf in mehreren Kategorien gleichzeitig enthalten sein; in der Android-Kasse erscheint er dann in jeder dieser freigegebenen Kategorien (sofern sie dem Terminal zugewiesen sind).

![Dialog „Neue Kategorie“ für die Einzelanlage einer Kategorie](/docs/images/kb/mgmt/04-categories/dialog-category-name.avif)

![Massenanlage im Dialog „Neue Kategorie“ (ein Kategoriename pro Zeile)](/docs/images/kb/mgmt/04-categories/dialog-category-name-bulk.avif)

### Kategorie-Einstellungen, Umbenennen, Beschreibung/SEO und Merkmale

Über das Zahnrad-Symbol an jeder Kategorie-Kachel öffnen Sie das Kontextmenü mit allen Pflege-, Freigabe-, Druck- und Löschfunktionen:

![Kategorie-Einstellungen über das Zahnrad-Menü inklusive POS-Terminal-Freigaben](/docs/images/kb/mgmt/04-categories/popper-category-settings.avif)

- **Umbenennen:** Über **Umbenennen** passen Sie den Kategorienamen direkt an.

![Dialog „Kategorie bearbeiten“ zum Umbenennen einer bestehenden Kategorie](/docs/images/kb/mgmt/04-categories/dialog-category-rename.avif)

- **Beschreibung, SEO und Bilder:** Über **Beschreibung & SEO** pflegen Sie die SEO-Kurzbeschreibung, den URL-Slug (für den [öffentlichen Katalog](/docs/sicherheit-mcp-und-oeffentlicher-katalog)) sowie eine ausführliche HTML-Beschreibung mit Vorschau; über **Bilder** verwalten Sie Kategoriebilder inklusive [Mosaik-/Matrix-Generierung](/docs/artikelbilder-und-hintergrundgenerierung).

![Dialog „Beschreibung & SEO“ zur Pflege von SEO-Kurztext und ausführlicher Kategoriebeschreibung](/docs/images/kb/mgmt/04-categories/dialog-category-description.avif)

- **Attribute und Merkmale:** Über **Attribute & Merkmale** weisen Sie der Kategorie feste Merkmalswerte für strukturierte Sortimentsfilter zu.

![Dialog „Attribute und Merkmale“ zum Zuweisen kategoriebezogener Merkmale](/docs/images/kb/mgmt/04-categories/dialog-category-attributes.avif)

### Verschieben und Sortieren

- Kategorien und Artikel lassen sich per **Drag-and-Drop** umsortieren; die festgelegte Reihenfolge bestimmt auch die Kachelreihenfolge in der Android-Kasse.
- Über **Kategorie verschieben** (**Verschieben nach…**) hängen Sie eine Kategorie samt ihrer Unterstruktur unter eine andere Oberkategorie um.

![Kategorie samt Unterstruktur in eine andere Oberkategorie verschieben](/docs/images/kb/mgmt/04-categories/dialog-category-move.avif)

## Weitere Aktionen direkt an einer Kategorie

- **POS-Terminal-Freigabe direkt an der Kachel:** Für jedes eingerichtete [POS-Terminal](/docs/pos-terminals-verwalten) legen Sie über die Umschalter im Kategorie-Menü direkt fest, ob diese Kategorie an der jeweiligen Kasse sichtbar sein soll. Ist eine Kategorie nicht für das Terminal freigegeben, wird sie beim Synchronisieren nicht auf das Android-Gerät übertragen.
- **Kategorie-Etiketten drucken:** Sofern eine Etikettenvorlage mit Ziel **Kategorie** existiert, drucken Sie über **Etiketten** direkt Regaletiketten mit Kategorienamen, Pfad (`Oberkategorie > Unterkategorie`) oder Artikelanzahl — siehe [Etikettenvorlagen und Druck](/docs/etikettenvorlagen-und-druck).
- **Export:** Kategorien bzw. darin enthaltene Artikel lassen sich exportieren (z. B. für Datensicherungen oder Weiterverarbeitung).
- **Inventurliste drucken:** Über **Inventurliste** lösen Sie direkt aus der Kategorie heraus eine Inventur- bzw. Bestandsliste für die enthaltenen Artikel aus.

![Dialog zum Drucken einer Inventur- bzw. Bestandsliste für eine Kategorie](/docs/images/kb/mgmt/04-categories/dialog-category-inventory.avif)

## Kategorien löschen und Sicherheitsregeln

Beim Löschen einer Kategorie gelten zwei klare Schutzregeln:

1. **Wurzelkategorie ist unlöschbar:** Die Haupt-Wurzelkategorie des Unternehmens kann niemals gelöscht werden (Fehler `400`).
2. **Nicht-leere Kategorien:** Enthält eine Kategorie noch Unterkategorien oder Artikel, lehnt das System das einfache Löschen mit Fehler `409` ab.
   - Sie müssen die enthaltenen Artikel/Unterkategorien zuvor verschieben **oder** ausdrücklich die Option **Kategorie rekursiv löschen** bestätigen.
   - Auch beim rekursiven Löschen bleiben Artikel geschützt, die wegen Beständen oder Varianten nicht gelöscht werden dürfen; zudem behält ein Artikel, der zusätzlich in einer anderen Kategorie hängt, seine Existenz.

![Sicherheitsabfrage „Kategorie rekursiv löschen“ bei nicht-leeren Kategorien](/docs/images/kb/mgmt/04-categories/dialog-category-delete-recursive-confirm.avif)

## Zusammenspiel mit der Android-Kasse

- Nach jeder Änderung an Kategorien, Reihenfolgen oder Kategoriebildern überträgt der Server die Änderungen automatisch an gekoppelte Android-Kassen (Echtzeit-Signal bzw. inkrementeller Abgleich).
- Auf dem Android-Tablet zeigt ein **1,5-sekündiger Langdruck** auf eine Kategorie-Kachel den Kategorie-Info-Dialog mit Details zu Name, Bild und Struktur.

## Verwandte Themen

- [POS-Terminals anlegen, koppeln, Kategorien freigeben und entkoppeln](/docs/pos-terminals-verwalten) — Zentrale Übersicht aller Kassen und ihrer Kategorie-Freigaben
- [Artikelbilder, Bildupload und KI-Hintergrund-/Mosaik-Generierung](/docs/artikelbilder-und-hintergrundgenerierung) — Kategoriebilder aus Unterkategorien oder Artikeln als Matrix-Mosaik erzeugen
- [Etikettenvorlagen gestalten und Etiketten drucken](/docs/etikettenvorlagen-und-druck) — Regaletiketten mit Ziel `Kategorie` drucken
- [Katalog, Artikelsuche, Barcode-Scan und Varianten](/docs/katalog-suche-und-varianten) — Wie Kategorien auf dem Android-Kassentablet erscheinen
- [Fehlerbehebung: Löschen, Bestandsbuchung und Versand blockiert (400/409)](/docs/verwaltung-loesch-und-buchungsfehler) — Was tun, wenn eine Kategorie nicht gelöscht werden kann
