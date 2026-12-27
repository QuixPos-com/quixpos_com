---
id: barcodescanner-und-steuerbarcodes
title: Barcodescanner und UI-Steuerbarcodes
description: QuixPOS unterstützt beliebige USB- und Bluetooth-Barcodescanner im HID-Tastaturmodus direkt auf dem Kassenbildschirm — auch ohne dass ein Suchfeld…
---

# Barcodescanner und UI-Steuerbarcodes

[badge:Android-App (QuixPOS):default]

> [!NOTE]
> QuixPOS unterstützt beliebige USB- und Bluetooth-Barcodescanner im HID-Tastaturmodus direkt auf dem Kassenbildschirm — auch ohne dass ein Suchfeld fokussiert ist. Unter Einstellungen → Barcodes konfigurieren und drucken Sie Code-128-Steuerbarcodes (Standard: X8844 für Barzahlung, X8845 für Kartenzahlung, X8846 für Beleg parken), schließen damit sogar offene Dialoge oder die bezahlte Belegansicht per Scan und pflegen Kundennummern-Regeln für Code-128-Kundenkarten.

## Wo Sie die Funktion finden / Voraussetzungen

- **Einrichtung & Streifendruck:** Öffnen Sie **Einstellungen → Barcodes**. Die Seite gliedert sich in zwei Abschnitte:
  1. **UI-Steuerbarcodes**
  2. **Kundennummern-Regeln**
- **Scanner-Voraussetzung:** Verwenden Sie einen USB- oder Bluetooth-Barcodescanner im standardmäßigen **HID-Tastaturmodus** mit **Enter** (CR bzw. CR+LF) als Abschlusszeichen. Für Steuerbarcodes und Kundenkarten muss der Scanner **Code 128** lesen können.
- **Drucken von Steuerbarcode-Streifen:** Erfordert einen konfigurierten Belegdrucker ([Bondrucker und Kassenlade](/docs/bondrucker-escpos-und-ble)).

## Hardware-Barcodescanner im Kassenbetrieb

Auf dem Kassenbildschirm erfasst QuixPOS Eingaben eines angeschlossenen Hardware-Scanners im Hintergrund automatisch — Sie müssen das Suchfeld nicht erst antippen:

- **Artikelbarcodes (EAN / UPC / numerisch):** Gescannte Ziffernfolgen + `Enter` werden direkt im Katalog gesucht und dem aktiven Beleg hinzugefügt ([Katalog, Artikelsuche, Barcode-Scan und Varianten](/docs/katalog-suche-und-varianten)).
- **Kundenkarten (Code 128):** Passt ein Scan zu einer konfigurierten Kundennummern-Regel, wird der Kunde sofort dem aktuellen Beleg zugeordnet.
- **UI-Steuerbarcodes (Code 128):** Passende Befehlscodes lösen die jeweilige Kassenaktion direkt aus.
- **Tastatur-Kurzbefehle auf dem Kassenbildschirm:** Die **Leertaste** öffnet bzw. fokussiert die Katalogsuche; **Esc** schließt die Suche und leert den internen Scanner-Puffer.
- **Schutz vor Fehleingaben:**
  - `Enter` (auch doppeltes CR+LF) außerhalb von Eingabefeldern wird von der Kassenansicht abgefangen, damit der Scanner nie versehentlich fokussierte Buttons (wie das Einstellungen-Symbol) betätigt.
  - **Ausgeblendete Website-Lesezeichen:** Auf Android blockiert QuixPOS Scanner-Tastendrücke gezielt für ausgeblendete Website-Lesezeichen-Tabs, während die Kasse im Vordergrund ist ([Website-Lesezeichen und integriertes QuixPOS Mgmt](/docs/website-lesezeichen-und-quixpos-mgmt)). Nur ein sichtbar geöffnetes Lesezeichen erhält direkte Tastatureingaben.
  - **Akustisches Feedback:** Barcode- und Kassensignaltöne werden auf Android gezielt über den eingebauten Gerätelautsprecher ausgegeben, ohne Hintergrundmusik auf gekoppelten Bluetooth-Lautsprechern zu unterbrechen ([Oberfläche, Themes, Sprache und Töne](/docs/oberflaeche-themes-und-sprache)).

## UI-Steuerbarcodes konfigurieren und drucken

Mit **UI-Steuerbarcodes** bedienen Sie die häufigsten Kassenabschlüsse direkt per Hand- oder Tischscanner. Standardmäßig sind drei Code-128-Werte vorbelegt:

| Aktion | Standard-Code | Verhalten beim Scannen auf dem Kassenbildschirm |
| --- | --- | --- |
| **Barzahlung öffnen / Abschließen** | **`X8844`** | Öffnet den Barzahlungsdialog für den aktiven Beleg. Ein **erneutes Scannen** von `X8844` im geöffneten Barzahlungsdialog schließt die Barzahlung direkt ab (passender Betrag). |
| **Kartenzahlung** | **`X8845`** | Startet die Kartenzahlung (SumUp) für den aktiven Beleg. |
| **Beleg parken** | **`X8846`** | Parkt den aktiven Beleg für später (sofern gerade keine Zahlung läuft). |

**Anpassen, Deaktivieren und Drucken:**
1. Ändern Sie unter **Einstellungen → Barcodes → UI-Steuerbarcodes** das Feld **Code-128-Wert** nach Bedarf und sichern Sie per Inline-**Speichern** (oder durch Verlassen des Feldes).
   - Zulässig sind **druckbare ASCII-Zeichen ohne Leerzeichen** (1 bis 64 Zeichen, Code 128B).
   - **Deaktivieren:** Lassen Sie ein Feld leer und speichern Sie — unter dem Feld erscheint `Deaktiviert (leer lassen zum Ausschalten)`.
2. **Barcode-Streifen direkt drucken:** Tippen Sie rechts neben dem gewünschten Befehl auf **Drucken**. QuixPOS druckt einen kompakten 80-mm-Bonstreifen (576 px breit) mit Befehlstitel, Kurzbeschreibung, Code-128B-Barcode und Klartext und schneidet das Papier automatisch ab (ohne die Kassenlade zu öffnen). Den Streifen können Sie direkt neben der Kasse anbringen.

![Einstellungen → Barcodes: UI-Steuerbarcodes (X8844, X8845, X8846) mit Drucken-Schaltfläche für 80-mm-Bonstreifen sowie Abschnitt „Kundennummern-Regeln“](/docs/images/kb/android/settings-barcodes.avif)

## Offene Dialoge und bezahlte Belege per Steuerbarcode schließen

Wenn während des Kassierens ein Dialog, ein Overlay oder die Vorschau eines gerade bezahlten Belegs geöffnet ist, greift ein spezieller Komfort- und Schutzmechanismus:

- **Normale Artikelbarcodes bleiben blockiert**, damit kein Artikel versehentlich gescannt wird, während ein Dialog offen ist.
- **Jeder aktive UI-Steuerbarcode** (`X8844`, `X8845`, `X8846` bzw. Ihre eigenen Werte) schließt geöffnete Dialoge, Overlays (z. B. Position hinzufügen, Optionen wählen, Auftragssuche, Belegliste, Tagesabschlüsse) sowie die **bezahlte Belegansicht** sauber, sodass Sie sofort ohne Bildschirmberührung weiterkassieren können.
- **Ausnahme im Barzahlungsdialog:** Ist der Barzahlungsdialog im Vordergrund geöffnet, schließt der Code für **Barzahlung öffnen / Abschließen** (`X8844`) die Barzahlung ab; jeder **andere** Steuerbarcode (`X8845`, `X8846`) schließt den Barzahlungsdialog ohne Abschluss.
- **Hinweis bei geöffneten Website-Lesezeichen:** Ist ein Website-Lesezeichen-Tab sichtbar geöffnet, werden Steuerbarcodes nicht an die Kasse weitergeleitet.

## Kundennummern-Regeln für Code-128-Kundenkarten

Im zweiten Bereich von **Einstellungen → Barcodes** verwalten Sie **Kundennummern-Regeln**, mit denen gescannte Code-128-Kundenkarten (und optional nicht gelistete Kundennamen) automatisch einer **Kundengruppe** zugeordnet werden:

- **Standardmuster:** `Knnnn` (Standardzuordnung: **Keine (Standardpreise)**).
- **Muster-Syntax:**
  - `n` oder `#` steht für genau eine Ziffer (`0–9`).
  - Alle anderen Zeichen (z. B. `K`, `1`, `-`) müssen exakt inklusive Groß-/Kleinschreibung übereinstimmen (z. B. passt `K1nnn` auf `K1000–K1999`).
  - `*` (Sternchen) dient als Auffangregel für beliebige, nicht im Kundenstamm gelistete Kundennamen bei Rabatten, löst jedoch **keinen** automatischen Barcode-Scan aus.
  - Für Sonderfälle werden auch reguläre Ausdrücke im Format `/muster/` unterstützt.
- **Auswertungsreihenfolge:** Regeln werden strikt **von oben nach unten** geprüft — **der erste Treffer zählt**. Über die Pfeilsymbole verschieben Sie Regeln nach oben oder unten; über **Regel hinzufügen** ergänzen Sie weitere Muster.

Die vollständige Anwendung von Kundenkarten und Kundengruppenpreisen beim Kassieren beschreibt [Kunden zuordnen und Kundengruppen-Regeln an der Kasse](/docs/kasse-kunden-und-kundengruppen).

## Wichtige Regeln und typische Fehler

- **Bildschirmtastatur verschwindet bei gekoppeltem Scanner:** Da Android USB- und Bluetooth-HID-Scanner als physische Tastatur erkennt, blendet das System die Bildschirmtastatur manchmal aus. QuixPOS aktiviert die gleichzeitige Anzeige automatisch, sofern erlaubt; falls die Bildschirmtastatur dennoch nicht erscheint, aktivieren Sie in den Android-Systemeinstellungen unter *System / Allgemeine Verwaltung → Physische Tastatur* die Option **Bildschirmtastatur anzeigen**.
- **Falsches Tastaturlayout am Scanner:** Wenn Ihr Scanner z. B. `Y` und `Z` vertauscht oder Sonderzeichen falsch sendet, stellen Sie den Scanner laut Herstellerhandbuch auf das Tastaturlayout Ihres Android-Tablets um — oder verwenden Sie für Steuerbarcodes zeichenneutrale Buchstaben/Ziffern (wie `X8844`).
- **`Nur druckbare ASCII-Zeichen ohne Leerzeichen verwenden (z. B. X8844)`:** Entfernen Sie Leerzeichen, Umlaute oder Sonderzeichen außerhalb des druckbaren ASCII-Bereichs aus dem Befehlscode.
- **`Richte einen Bondrucker ein, um Barcode-Streifen zu drucken.`:** Der Button **Drucken** ist erst aktiv, wenn unter **Einstellungen → Drucker** ein Belegdrucker eingerichtet wurde.
- **Steuerbarcode löst nichts aus:** Prüfen Sie, ob bereits ein Beleg aktiv ist (für Barzahlung, Kartenzahlung oder Parken muss ein Beleg mit Positionen offen sein), ob kein Eingabefeld den Tastaturfokus hat und ob der Code unter **Einstellungen → Barcodes** nicht versehentlich geleert (deaktiviert) wurde.

## Verwandte Themen

- [Katalog, Artikelsuche, Barcode-Scan und Varianten](/docs/katalog-suche-und-varianten) — Artikel per Barcode-Scan finden und buchen
- [Kunden zuordnen und Kundengruppen-Regeln an der Kasse](/docs/kasse-kunden-und-kundengruppen) — gescannte Kundenkarten und automatische Gruppenrabatte im Alltag nutzen
- [Barzahlung, Wechselgeld und Glatter Betrag](/docs/barzahlung-und-wechselgeld) — Barzahlungsdialog per `X8844` öffnen und abschließen
- [Bondrucker (ESC/POS-Netzwerk, Epson Bluetooth/BLE) und Kassenlade](/docs/bondrucker-escpos-und-ble) — Bondrucker für den Ausdruck der Steuerbarcode-Streifen einrichten
- [Website-Lesezeichen und integriertes QuixPOS Mgmt](/docs/website-lesezeichen-und-quixpos-mgmt) — Schutz vor Scanner-Eingaben in ausgeblendeten Lesezeichen-Tabs
- [Oberfläche, Kachelgröße, eigenes Logo, Themes, Sprache und Töne](/docs/oberflaeche-themes-und-sprache) — akustische Rückmeldung für Scans über den Gerätelautsprecher
