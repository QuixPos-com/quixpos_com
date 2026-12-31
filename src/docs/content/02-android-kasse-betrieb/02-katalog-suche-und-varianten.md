---
id: katalog-suche-und-varianten
title: Katalog, Artikelsuche, Barcode-Scan und Varianten
description: Im Katalogbereich der QuixPOS Android-App navigieren Sie über Kategoriekacheln, Breadcrumbs, die Volltext-Artikelsuche ab 3 Zeichen oder direkt per…
---

# Katalog, Artikelsuche, Barcode-Scan und Varianten

[badge:Android-App (QuixPOS):default] [badge:Eingebetteter Android-Server:default] [badge:Windows-Server (quixPosServer):default]

> [!NOTE]
> Im Katalogbereich der QuixPOS Android-App navigieren Sie über Kategoriekacheln, Breadcrumbs, die Volltext-Artikelsuche ab 3 Zeichen oder direkt per Hardware-Barcodescanner durch Ihr synchronisiertes Sortiment. Variantenartikel öffnen automatisch einen übersichtlichen Varianten-Auswahldialog, während Stücklisten und Artikel-Optionslisten ihre Komponenten und Pflicht- oder Wahlzusätze strukturiert auf den Bon übernehmen. Durch 1,5 Sekunden langes Drücken auf jede Produkt- oder Kategoriekachel rufen Sie jederzeit die schreibgeschützten Artikel- oder Kategorieinformationen mit Preisen, Beständen, Staffelrabatten und Bilddaten auf.

## Wo Sie die Funktion finden / Voraussetzungen

Der Katalog nimmt auf Tablets im Querformat die rechten zwei Drittel des Kassenbildschirms ein (im schmalen Hochformat direkt unterhalb des Belegs). Kategorien, Artikel, Varianten, Preise, Bestände und Bilder werden automatisch über den gekoppelten Sync-Server bzw. den internen Android-Server lokal zwischengespeichert, sodass die Kasse auch bei langsamer oder kurzzeitig unterbrochener Verbindung verzögerungsfrei arbeitet.

## Katalograster, Kategorien und Kacheltypen

Am oberen Rand des Katalogs zeigt die Navigationsleiste Ihren aktuellen Pfad ab **Start** (z. B. `Start / Getränke / Heißgetränke`). Durch Antippen eines beliebigen Abschnitts springen Sie direkt auf diese Ebene zurück.

Auf den Katalogebenen begegnen Ihnen fünf Kacheltypen:

- **Logo-Kachel (nur auf der Startebene, erste Kachel):** Zeigt standardmäßig das QuixPOS-Logo (mit Theme-angepasstem Hintergrund) oder Ihr eigenes Firmenbild aus **Einstellungen → Basisdaten → Logo in der Artikelansicht**. Ein Tipp öffnet den Info-/Demo-Modus-Dialog.
- **Zurück-Kachel (`← Zurück`, in Unterkategorien an erster Stelle):** Wechselt eine Kategorieebene nach oben.
- **Kategoriekacheln:** Zeigen den Kategorienamen mittig auf einem dunklen Band über dem Kategoriebild. Ein Tipp öffnet die Unterkategorien und Artikel dieser Kategorie. Artikel mit Mehrfachzuordnung erscheinen auf jeder zugewiesenen Kategorieebene.
- **Artikelkacheln:** Zeigen das vollständige, unbeschnittene Produktbild, die Artikelbezeichnung (bis zu 2 Zeilen) und den Preis. Besitzt ein Artikel verpflichtende Optionsartikel (z. B. **Pfand**), zeigt die Kachel direkt den **Gesamtpreis inklusive Pflicht-Optionen**, während beim Hinzufügen auf den Bon Artikel und Pflicht-Option sauber getrennt verbucht werden.
  - **Quadratische Kachelbild-Aufbereitung mit weicher Rand-Unschärfe:** Hoch- oder querformatige Produkt- und Kategoriebilder werden automatisch so in die quadratische Kachel eingepasst, dass das komplette Originalmotiv mittig und unbeschnitten erhalten bleibt, während die äußeren Randbereiche nach außen hin mit einer **distanzprogressiven Unschärfe** sanft ausgefüllt werden — ganz ohne harte Balken oder abgeschnittene Ränder.
  - **Bestands-Badge (oben links):** Erscheint bei Artikeln mit aktiver Bestandsführung — **grün** bei Bestand > 0, **rot** bei Bestand ≤ 0.
  - **Varianten-Badge (oben rechts):** Zeigt bei Vaterartikeln die Anzahl der verfügbaren Varianten. Im Preisfeld steht die **Variantenpreisspanne** (z. B. `12,00 € - 18,00 €`), oder der Einzelpreis, falls alle Varianten gleich kosten.
- **`+ Position` (nur auf der Startebene, ganz am Ende):** Öffnet den Dialog **Position hinzufügen** für freie Artikel ohne Katalogeintrag (siehe [Bon erstellen, Positionen bearbeiten und freie Artikel](/docs/bon-erstellen-und-bearbeiten)).

**Kachelgröße und Spaltenzahl:** Unter **Einstellungen → Oberfläche → Kachelgröße** stellen Sie die Anzahl der Spalten im Querformat ein (**S** = 10 Spalten, **M** = 8 Spalten, **L** = 6 Spalten [Standard], **XL** = 4 Spalten). Im Hochformat halbiert QuixPOS die Spaltenanzahl automatisch (mindestens 2 Spalten), damit Kacheln gut bedienbar bleiben.

**Mehrbild-Überblendung:** Besitzt ein Artikel oder eine Kategorie mehrere synchronisierte Bilder mit passendem Seitenverhältnis, blendet QuixPOS diese automatisch sanft und flackerfrei ineinander über (900 ms Überblendung, zufällige Wechselintervalle zwischen 4 und 9 Sekunden pro Kachel, sodass benachbarte Kacheln natürlich versetzt wechseln). Bilder mit stark abweichendem Seitenverhältnis werden automatisch übersprungen.

## Artikelsuche (Touch und Hardware-Tastatur)

1. Tippen Sie oben rechts im Katalog auf das **Lupe-Symbol** (**Suche**) oder drücken Sie auf einer angeschlossenen Hardware-Tastatur die **Leertaste** (außerhalb von Eingabefeldern und Dialogen).
2. Geben Sie mindestens **3 Zeichen** in das Feld **Name, SKU, Barcode suchen…** ein. Die lokale Suche reagiert sofort ohne Server-Wartezeit.
3. Mehrere durch Leerzeichen getrennte Suchbegriffe werden mit **UND** verknüpft (alle Begriffe müssen vorkommen). Durchsucht werden **Artikelname**, **SKU / Art.-Nr.**, **Barcode / EAN** und **Variantenbezeichnung** — einschließlich aller Varianten-Kindartikel.
4. Tippen Sie einen Treffer an, um ihn dem Beleg hinzuzufügen, oder schließen Sie die Suche über das `×`-Symbol bzw. **Escape**.

![Geöffnete Katalogsuche („Name, SKU, Barcode suchen…“) direkt über dem Artikelraster](/docs/images/kb/android/pos-catalog-search.avif)

**Verhalten der Enter-Taste in der Suche:**

- **Genau 1 Treffer:** Der Artikel wird sofort auf den Bon gelegt (bei einem Vaterartikel öffnet sich die Variantenauswahl) und die Suche schließt sich.
- **0 Treffer, aber gültiger Steuerbarcode oder Kundenkarten-Muster:** Die entsprechende Kassenaktion bzw. Kundenzuordnung wird ausgeführt.
- **0 Treffer oder mehrere Treffer (kein Steuer-/Kundencode):** QuixPOS legt direkt eine freie Belegposition mit Ihrem Suchbegriff als Namen und offenem Preis **`?`** an und gibt einen akustischen Hinweiston aus.

## Barcode-Scan ohne geöffnetes Suchfeld

Ein angeschlossener Hardware-Barcodescanner (USB oder Bluetooth im Tastatur-/HID-Modus) funktioniert direkt auf dem Kassenbildschirm, ohne dass Sie zuvor die Suche öffnen müssen. QuixPOS puffert eingehende Ziffernfolgen (EAN/UPC) sowie Zeichenfolgen, die zu konfigurierten Steuerbarcodes oder Kundennummern-Regeln passen, und wertet den Scan bei `Enter` in dieser festen Reihenfolge aus:

1. **UI-Steuerbarcode** (z. B. `X8844` Barzahlung, `X8845` Kartenzahlung, `X8846` Parken — siehe [Barcodescanner und UI-Steuerbarcodes](/docs/barcodescanner-und-steuerbarcodes)).
2. **Kundennummern-Regel** (Code128-Kundenkarte gemäß **Einstellungen → Barcodes**, z. B. `K1234` — siehe [Kunden zuordnen und Kundengruppen-Regeln an der Kasse](/docs/kasse-kunden-und-kundengruppen)).
3. **Exakter Barcode-Treffer** im lokalen Katalog.
4. **Exakter SKU-Treffer** im lokalen Katalog.
5. **Allgemeine Katalogsuche** (ab 3 Zeichen).

Wird genau ein Artikel gefunden, landet er unmittelbar auf dem offenen Bon (ist noch kein Beleg offen, wird automatisch einer gestartet). Bei keinem oder mehreren mehrdeutigen Treffern wird eine freie Position mit dem gescannten Code als Namen und dem Preis **`?`** angelegt (inkl. Signalton). Erneutes Scannen desselben unbekannten Codes erhöht die Menge dieser `?`-Position, statt eine zweite Zeile anzulegen.

## Varianten, Optionslisten und Stücklisten

- **Varianten (Vater-/Kindartikel):** Tippen Sie auf einen Vaterartikel (erkennbar am Varianten-Zähler oben rechts), öffnet sich der Auswahldialog `<Artikelname> — <Variantenattribut>` (bis zu 4 Spalten in gleicher Kachelgröße wie der Katalog). Jede Variantenkachel zeigt ihren Attributwert (z. B. Größe oder Farbe), den konkreten Preis und ggf. den Bestand. Mit einem Tipp fügen Sie die gewünschte Variante hinzu.
- **Optionslisten (Pflicht- und Wahlzusätze):**
  - **Pflicht-Optionen:** Werden beim Hinzufügen des Artikels automatisch als zugehörige Positionen auf den Bon übernommen und skalieren bei Mengenänderungen oder beim Entfernen des Hauptartikels automatisch mit.
  - **Optionale Zusätze:** Öffnen den Dialog `<Artikelname> — Optionen wählen`. Haken Sie die gewünschten Zusätze an (mit Preis- und Mengenangabe) und bestätigen Sie mit **Hinzufügen** (oder brechen Sie mit **Abbrechen** ab).
- **Stücklisten (Artikellisten):** Beim Antippen eines Stücklistenartikels löst QuixPOS alle enthaltenen Komponenten (inklusive Mengen-Multiplikator) automatisch auf den Beleg auf. Hat der übergeordnete Stücklisten-Container den Preis `0,00 €`, erscheinen nur seine Komponenten; hat er einen eigenen Preis ungleich `0,00 €`, wird er zusammen mit seinen Komponenten gebucht.

![Varianten-Auswahldialog nach Antippen eines Vaterartikels mit Einzelpreisen je Ausprägung](/docs/images/kb/android/dialog-variant-picker.avif)

![Dialog „Optionen wählen“ beim Hinzufügen eines Artikels mit optionalen Zusätzen](/docs/images/kb/android/dialog-product-options.avif)

## Artikel- und Kategorieinformationen per langem Drücken (1,5 Sekunden)

Halten Sie eine Produktkachel (im Katalog, in Suchergebnissen, im Varianten-Dialog oder bei Artikeloptionen) oder eine Kategoriekachel **1,5 Sekunden** lang gedrückt (Fortschrittsleiste am oberen Rand), um alle lokal gespeicherten Details schreibgeschützt einzusehen:

- **Artikelinformationen:** Bild, Name, Bruttopreis, Nettopreis, Steuersatz, Variantenpreisspanne, Pfand, alle hinterlegten **Staffelpreise & Rabatte** (inkl. Prozentrabatt und Ersparnis nach Kundengruppe/Kunde/Menge), Artikel-ID, SKU, Barcode, Bestandsführung/Bestand, Haupt- und alle Kategorien, Varianten-Hierarchie, Optionsliste, Stückliste sowie Bildquelle (**Eigenes Bild**, **Vom Vaterartikel geerbt** oder **Kein Bild gespeichert**) und letztes Änderungsdatum.
- **Kategorieinformationen:** Live-Überblendungsvorschau, Kategorie-ID, Name, übergeordnete Kategorie, Pfad, Sortierung, direkte und rekursive Artikelzahlen, Liste der Unterkategorien sowie eine detaillierte Bildübersicht (**gesamt · im Seitenverhältnis-Bin · geladen**) mit Pixelabmessungen, Seitenverhältnis, Datei-/Cache-Größe, Hash und Status (**Aktiv**, **Ausstehend**, **Übersprungen (Verhältnis)**).

![Schreibgeschützte Artikelinformationen (Preise, SKU, EAN, Bestand, Varianten und Bildquelle) nach 1,5 s Halten](/docs/images/kb/android/dialog-article-info.avif)

![Schreibgeschützte Kategorieinformationen mit Hierarchie, Artikelzählern und Bild-Sync-Details nach 1,5 s Halten](/docs/images/kb/android/dialog-category-info.avif)

## Wichtige Regeln und typische Fehler

- **„Keine Produkte gefunden.“ trotz Eingabe:** Die Suche wird erst ab **3 Zeichen** aktiv. Prüfen Sie außerdem bei mehreren Wörtern, ob wirklich alle Begriffe im Artikelnamen, der SKU, dem Barcode oder der Variante enthalten sind.
- **Barcode-Scan landet als `?`-Position auf dem Bon:** Der gescannte Code stimmt weder exakt mit einem Barcode noch mit einer SKU im lokalen Katalog überein (oder trifft mehrere Artikel gleichzeitig). Vor dem Kassieren müssen Sie diese Position antippen und einen Preis vergeben (oder sie entfernen).
- **Scanner reagiert nicht bei offenem Dialog:** Normale Artikel-Barcodes sind aus Sicherheitsgründen blockiert, solange ein Dialog oder eine Historienansicht geöffnet ist (nur UI-Steuerbarcodes bleiben aktiv). Bei geöffnetem Website-Lesezeichen-Tab landen Scanner-Eingaben ausschließlich in der aktuell sichtbaren Webseite.
- **Katalog ist leer oder veraltet:** Prüfen Sie das Wolken-Symbol in der App-Leiste (**Synchronisation**) und ob für das Terminal Kategorien in [QuixPOS Mgmt](/docs/kategorien-und-sortimentsbaum) freigegeben sind.

## Verwandte Themen

- [Bon erstellen, Positionen bearbeiten und freie Artikel](/docs/bon-erstellen-und-bearbeiten) — Weiterverarbeitung gescannter und ausgewählter Artikel sowie Preisvergabe für `?`-Positionen
- [Kunden zuordnen und Kundengruppen-Regeln an der Kasse](/docs/kasse-kunden-und-kundengruppen) — Kundenkarten-Scans und automatische Staffel-/Gruppenpreise
- [Barcodescanner und UI-Steuerbarcodes](/docs/barcodescanner-und-steuerbarcodes) — Konfiguration von Scannern und Code-128-Befehlsbarcodes
- [Artikeltypen: Einzelartikel, Varianten (Vater/Kind), Stückliste und Optionsliste](/docs/artikeltypen-varianten-stueckliste-optionen) — Pflege von Varianten, Stücklisten und Optionen in QuixPOS Mgmt
- [Kategorien, Sortimentsbaum und POS-Kategorie-Freigabe](/docs/kategorien-und-sortimentsbaum) — Festlegen, welche Kategorien und Artikel auf der Kasse erscheinen
- [Oberfläche, Kachelgröße, eigenes Logo, Themes, Sprache und Töne](/docs/oberflaeche-themes-und-sprache) — Spaltenanzahl im Katalog und eigenes Logo einstellen
