---
id: inventur
title: Inventur durchführen und Bestände abgleichen
description: Dieses Dokument zeigt den schnellen Scanner-gestützten Inventur-Ablauf unter Inventur in QuixPOS Mgmt: Lager und Buchungstext wählen, Artikel nacheinander…
---

# Inventur durchführen und Bestände abgleichen

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument zeigt den schnellen Scanner-gestützten Inventur-Ablauf unter **Inventur** in QuixPOS Mgmt: Lager und Buchungstext wählen, Artikel nacheinander per Barcodescanner (EAN oder Artikelnummer) erfassen, gezählte Ist-Bestände eintragen, fehlende Bestandsverfolgung direkt aktivieren und alle Differenzen gesammelt in das Buchungsjournal buchen.

## Wo Sie die Inventur finden und Voraussetzungen

Öffnen Sie in QuixPOS Mgmt die Seite **Inventur** (`/inventur`). Alternativ lassen sich aus [Artikel → Kategorieen](/docs/kategorien-und-sortimentsbaum) heraus auch kategorienspezifische Inventurlisten erzeugen.

- **Voraussetzung:** Es muss mindestens ein Lagerort unter [Artikel → Lager](/docs/lager-und-bestandsfuehrung) existieren (andernfalls weist ein gelbes Banner direkt mit Link auf **Artikel → Lager** hin).

## Schritt-für-Schritt-Ablauf einer Scanner-Inventur

Die Inventur-Seite ist konsequent für zügiges Arbeiten mit einem USB- oder Bluetooth-Barcodescanner (Keyboard-Wedge) optimiert.

### 1. Lager und Buchungstext festlegen

- Wählen Sie im unteren grünen Scanner-Block das zu zählende **Lager** aus.
- Vergeben Sie einen aussagekräftigen **Buchungstext** (z. B. `Jahresinventur 2026` oder `Regal A`), der anschließend bei jeder gebuchten Differenz im [Buchungsjournal](/docs/buchungsjournal-und-historie) erscheint.

![Inventur-Startansicht mit Barcodescanner-Eingabefeld, Lagerauswahl und Buchungstext](/docs/images/kb/mgmt/07-inventur/inventur-idle.avif)

### 2. Artikel per Barcode (EAN oder Artikelnummer) scannen

- Scannen Sie die **EAN** oder **Artikelnummer (SKU)** in das Feld **Barcode / EAN / Artikel-Nr. scannen** (und bestätigen Sie mit `Enter` oder **Scannen**).
- Jeder gescannte Artikel erscheint in der Liste oberhalb des Scanner-Blocks samt Vorschaubild, aktuellem Soll-Bestand im gewählten Lager (inkl. Hinweis auf Bestände in weiteren Lagern) und Eingabefeld für den neuen gezählten Ist-Bestand.

![Mehrere per EAN und Artikelnummer gescannte Artikel in der Inventurliste mit aktuellem Soll-Bestand](/docs/images/kb/mgmt/07-inventur/inventur-scanned-ean.avif)

### 3. Gezählten Bestand eingeben und direkt weiterscannen

- Geben Sie den gezählten Bestand ein (`≥ 0`) und drücken Sie `Enter`, um sofort zum nächsten Scan zu springen.
- **Intelligente Scanner-Erkennung im Bestandsfeld:** Selbst wenn der Cursor noch im Mengenfeld der aktuellen Zeile steht, erkennt QuixPOS automatisch den schnellen Tasten-Burst eines Barcodescanners (8–18 Ziffern oder eine alphanumerische SKU) und scannt direkt den nächsten Artikel, statt den Barcode als Stückzahl einzutragen!

![Gescannte Position mit eingetragenem Ist-Bestand, Differenz-Badge und „Inventur buchen“](/docs/images/kb/mgmt/07-inventur/inventur-counted.avif)

### 4. Artikel ohne Bestandsverfolgung direkt freischalten

- Scannen Sie einen Artikel, bei dem die Bestandsverfolgung noch deaktiviert ist, können Sie sie direkt in der Inventur-Zeile per Klick aktivieren und sofort einen Bestand zählen.
- **Vaterartikel und Stücklisten** können nicht direkt inventarisiert werden (sie tragen keinen eigenen physischen Bestand — scannen Sie stattdessen die konkreten Varianten bzw. Einzelkomponenten).

### 5. Inventur gesammelt buchen

- Ein Chip zeigt die Anzahl der gescannten Artikel (`N gescannt`).
- Die Schaltfläche **Inventur buchen (X)** zeigt in Klammern an, bei wie vielen Artikeln sich der neue Ist-Bestand tatsächlich vom bisherigen Soll-Bestand unterscheidet (sind alle gezählten Bestände unverändert, lautet sie **Inventur abschließen**).
- Mit einem Klick werden alle Differenzen gesammelt als Bestandskorrekturen in das ausgewählte Lager und ins Buchungsjournal geschrieben.
- Über **Leeren** können Sie die aktuelle Scan-Liste vor dem Buchen wieder zurücksetzen (einzelne Zeilen lassen sich auch über das Papierkorb-Symbol entfernen).

## Wichtige Regeln und Hinweise

- **Keine negativen Ist-Bestände:** Die Inventur akzeptiert nur gültige Zahlen `≥ 0`; bei einer fehlerhaften Eingabe bleibt die Buchen-Schaltfläche gesperrt.
- **Lagerwechsel:** Wechseln Sie während einer offenen Scan-Liste das Lager, werden die angezeigten Soll-Bestände entsprechend dem neuen Ziel-Lager neu bewertet — buchen Sie am besten immer ein Lager komplett durch, bevor Sie zum nächsten wechseln.
- **Doppel-Scans:** Wird derselbe Artikel erneut gescannt, wird die bestehende Zeile hervorgehoben, statt versehentlich doppelt angelegt zu werden.
- **Unbekannte Barcodes:** Ist eine gescannte EAN oder Artikelnummer nicht im Sortiment vorhanden, meldet QuixPOS den Fehler direkt unterhalb des Scannerfelds, ohne den Scan-Fluss zu unterbrechen.

![Fehlermeldung bei unbekanntem Barcode im Scannerfeld](/docs/images/kb/mgmt/07-inventur/inventur-not-found.avif)

## Verwandte Themen

- [Lagerorte, Bestandsverfolgung und manuelle Bestandskorrekturen](/docs/lager-und-bestandsfuehrung) — Lagerorte anlegen und Grundlagen der Bestandsverfolgung
- [Buchungsjournal (Ledger), Artikel-Historie und globales Logbuch](/docs/buchungsjournal-und-historie) — Nachvollziehen aller gebuchten Inventurdifferenzen
- [Artikeltypen: Einzelartikel, Varianten (Vater/Kind), Stückliste und Optionsliste](/docs/artikeltypen-varianten-stueckliste-optionen) — Warum Varianten-Endprodukte und Komponenten statt Vater/Stückliste gezählt werden
- [Kategorien, Sortimentsbaum und POS-Kategorie-Freigabe](/docs/kategorien-und-sortimentsbaum) — Inventurlisten direkt pro Kategorie drucken
- [Barcodescanner und UI-Steuerbarcodes](/docs/barcodescanner-und-steuerbarcodes) — Hinweise zu USB-/Bluetooth-Barcodescannern
