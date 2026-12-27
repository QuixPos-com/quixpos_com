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

Öffnen Sie in QuixPOS Mgmt **Artikel → Kategorieen**. Jedes Unternehmen besitzt eine feste **Wurzelkategorie**, unterhalb derer Sie beliebig viele Haupt- und Unterkategorien anlegen können.

## Kategorien anlegen, bearbeiten, verschieben und sortieren

- **Neue Kategorie anlegen:** Navigieren Sie in die gewünschte Oberkategorie (oder bleiben Sie in der Wurzel) und nutzen Sie die Kachel **Neue Kategorie**.
- **Neuen Artikel direkt in der Kategorie anlegen:** Über die Kachel **Neuer Artikel** wird der neue Artikel unmittelbar dieser Kategorie zugeordnet.
- **Kategorie bearbeiten:** Über den Bearbeiten-Dialog ändern Sie den **Namen**, den URL-Slug (für den [öffentlichen Katalog](/docs/sicherheit-mcp-und-oeffentlicher-katalog)), **Kategoriebilder** (inkl. [Mosaik-/Matrix-Generierung](/docs/artikelbilder-und-hintergrundgenerierung)) sowie kategoriebezogene Merkmale und Attribute.
- **Verschieben und Sortieren:**
  - Kategorien und Artikel lassen sich per **Drag-and-Drop** umsortieren; die festgelegte Reihenfolge bestimmt auch die Kachelreihenfolge in der Android-Kasse.
  - Über **Verschieben nach…** hängen Sie eine Kategorie samt ihrer Unterstruktur unter eine andere Oberkategorie um.
- **Mehrfach-Zuordnung von Artikeln:** Ein Artikel darf in mehreren Kategorien gleichzeitig enthalten sein; in der Android-Kasse erscheint er dann in jeder dieser freigegebenen Kategorien (sofern sie dem Terminal zugewiesen sind).

## Weitere Aktionen direkt an einer Kategorie

- **POS-Terminal-Freigabe direkt an der Kachel:** Für jedes eingerichtete [POS-Terminal](/docs/pos-terminals-verwalten) können Sie per Umschalter direkt festlegen, ob diese Kategorie an der jeweiligen Kasse sichtbar sein soll. Ist eine Kategorie nicht für das Terminal freigegeben, wird sie beim Synchronisieren nicht auf das Android-Gerät übertragen.
- **Kategorie-Etiketten drucken:** Sofern eine Etikettenvorlage mit Ziel **Kategorie** existiert, drucken Sie über das Etiketten-Symbol direkt Regaletiketten mit Kategorienamen, Pfad (`Oberkategorie > Unterkategorie`) oder Artikelanzahl — siehe [Etikettenvorlagen und Druck](/docs/etikettenvorlagen-und-druck).
- **Inventurliste drucken:** Direkt aus der Kategorie heraus lässt sich eine Inventur- bzw. Bestandsliste für die enthaltenen Artikel auslösen.
- **Export:** Kategorien bzw. darin enthaltene Artikel lassen sich exportieren (z. B. für Datensicherungen oder Weiterverarbeitung).

## Kategorien löschen und Sicherheitsregeln

Beim Löschen einer Kategorie gelten zwei klare Schutzregeln:

1. **Wurzelkategorie ist unlöschbar:** Die Haupt-Wurzelkategorie des Unternehmens kann niemals gelöscht werden (Fehler `400`).
2. **Nicht-leere Kategorien:** Enthält eine Kategorie noch Unterkategorien oder Artikel, lehnt das System das einfache Löschen mit Fehler `409` ab.
   - Sie müssen die enthaltenen Artikel/Unterkategorien zuvor verschieben **oder** ausdrücklich die Option **Kategorie rekursiv löschen** bestätigen.
   - Auch beim rekursiven Löschen bleiben Artikel geschützt, die wegen Beständen oder Varianten nicht gelöscht werden dürfen; zudem behält ein Artikel, der zusätzlich in einer anderen Kategorie hängt, seine Existenz.

## Zusammenspiel mit der Android-Kasse

- Nach jeder Änderung an Kategorien, Reihenfolgen oder Kategoriebildern überträgt der Server die Änderungen automatisch an gekoppelte Android-Kassen (Echtzeit-Signal bzw. inkrementeller Abgleich).
- Auf dem Android-Tablet zeigt ein **1,5-sekündiger Langdruck** auf eine Kategorie-Kachel den Kategorie-Info-Dialog mit Details zu Name, Bild und Struktur.

## Ansichten aus der Oberfläche

![Artikel → Kategorieen: Wurzelansicht des Sortimentsbaums](/docs/images/kb/mgmt/04-categories/categories-root.avif)

![Verschachtelte Unterkategorien und enthaltene Artikel](/docs/images/kb/mgmt/04-categories/categories-nested.avif)

![Kategorie-Einstellungen inklusive POS-Terminal-Freigaben](/docs/images/kb/mgmt/04-categories/popper-category-settings.avif)

![Neue Kategorie anlegen](/docs/images/kb/mgmt/04-categories/dialog-category-name.avif)

![Kategorie in eine andere Oberkategorie verschieben](/docs/images/kb/mgmt/04-categories/dialog-category-move.avif)

![Inventurliste für eine Kategorie drucken](/docs/images/kb/mgmt/04-categories/dialog-category-inventory.avif)

![Sicherheitsabfrage „Kategorie rekursiv löschen“](/docs/images/kb/mgmt/04-categories/dialog-category-delete-recursive-confirm.avif)

## Verwandte Themen

- [POS-Terminals anlegen, koppeln, Kategorien freigeben und entkoppeln](/docs/pos-terminals-verwalten) — Zentrale Übersicht aller Kassen und ihrer Kategorie-Freigaben
- [Artikelbilder, Bildupload und KI-Hintergrund-/Mosaik-Generierung](/docs/artikelbilder-und-hintergrundgenerierung) — Kategoriebilder aus Unterkategorien oder Artikeln als Matrix-Mosaik erzeugen
- [Etikettenvorlagen gestalten und Etiketten drucken](/docs/etikettenvorlagen-und-druck) — Regaletiketten mit Ziel `Kategorie` drucken
- [Katalog, Artikelsuche, Barcode-Scan und Varianten](/docs/katalog-suche-und-varianten) — Wie Kategorien auf dem Android-Kassentablet erscheinen
- [Fehlerbehebung: Löschen, Bestandsbuchung und Versand blockiert (400/409)](/docs/verwaltung-loesch-und-buchungsfehler) — Was tun, wenn eine Kategorie nicht gelöscht werden kann
