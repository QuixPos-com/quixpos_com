---
id: bon-erstellen-und-bearbeiten
title: Bon erstellen, Positionen bearbeiten und freie Artikel
description: Ein neuer Bon startet in QuixPOS entweder über Beleg starten oder automatisch beim ersten Antippen bzw.
---

# Bon erstellen, Positionen bearbeiten und freie Artikel

[badge:Android-App (QuixPOS):default]

> [!NOTE]
> Ein neuer Bon startet in QuixPOS entweder über **Beleg starten** oder automatisch beim ersten Antippen bzw. Scannen eines Artikels, vergibt sofort die nächste Belegnummer und eröffnet die TSE-Transaktion. Bestehende Positionen bearbeiten Sie im Vollbild-Entwurfsmodus für Name, interne Positionsnotiz (**Notiz - nicht auf dem Beleg**), Preis (Cent-Shift-Ziffernblock), Menge, Rabatt und Steuersatz, ohne Änderungen versehentlich live zu speichern; freie Artikel ohne Katalogeintrag erfassen Sie jederzeit über die Kachel **+ Position**. Unfertige Bons lassen sich mit einem Tipp über **Parken** zwischenspeichern und später über **Geparkten öffnen** nahtlos fortsetzen.

## Wo Sie die Funktion finden / Voraussetzungen

- **Voraussetzung (TSE):** Zum Eröffnen eines neuen Belegs (und zum Öffnen von **+ Position**) muss eine TSE konfiguriert und verbunden sein. Fehlt sie, meldet QuixPOS **Keine TSE verbunden** (siehe [TSE-Einrichtung](/docs/tse-einrichtung-und-betrieb)).
- **Belegnummern:** Beim Start eines Belegs wird sofort die nächste fortlaufende Belegnummer vergeben (Standardformat `R-00001` mit Präfix `R-` und Nummernlänge `5`). Präfix, Länge und Startnummer lassen sich unter **Einstellungen → Basisdaten → Belegnummern** anpassen (die nächste Nummer kann dabei nur erhöht, nie verringert werden).

## Beleg starten und Artikel hinzufügen

Sie können einen Verkauf auf zwei Wegen beginnen:

1. Tippen Sie links in der Startansicht auf **Beleg starten** — es öffnet sich ein leerer Beleg mit dem Hinweis *„Produkte antippen, um Positionen hinzuzufügen.“*
2. Oder tippen bzw. scannen Sie direkt einen Artikel im Katalog (oder scannen eine Kundenkarte bzw. tippen auf **+ Position**): QuixPOS legt automatisch einen neuen offenen Beleg an und startet im Hintergrund die TSE-Transaktion.

**Aufbau des offenen Belegs (linke Spalte):**

- **Kopfzeile:** Zeigt den Zeitstempel der gestarteten TSE-Transaktion (während des Starts kurz **Warte auf TSE…**), die Belegnummer sowie ggf. den zugeordneten Kunden, eine verknüpfte Auftragsnummer (`Auftrag …`), einen Retouren-Hinweis (`Retoure zu #…`) oder `Einlage` / `Entnahme`. Oben rechts sitzt das Personen-Symbol für [Kunde zuweisen](/docs/kasse-kunden-und-kundengruppen).
- **Positionsliste:** Jede Zeile zeigt Artikelbild, Bezeichnung, `Menge × Einzelpreis` (bei Rabatt zusätzlich `→ rabattierter Preis` und `−X%`), die Zeilensumme (mit durchgestrichenem Bruttopreis bei Rabatt) sowie den Steuersatz (`0%`, `7%`, `19%`). Wird derselbe Katalogartikel erneut angetippt oder gescannt, erhöht QuixPOS die Menge der vorhandenen Zeile, hebt sie kurz farblich hervor und scrollt automatisch dorthin.
- **Summenblock:** Zeigt **Summe**, ggf. die Gesamtersparnis (**Gespart … (−…%)**) und die enthaltene **MwSt** getrennt nach Steuersätzen (`0%`, `7%`, `19%`). Ein Tipp auf den Summenblock öffnet [Summe glätten](/docs/barzahlung-und-wechselgeld).
- **Untere Aktionsleiste:** Enthält von links nach rechts **Storno** (Halten-zum-Scharfschalten), **Parken**, **SumUp** (Kartenzahlung) und **Bar** (Barzahlung).

![Offener Kassenbon mit Kopfzeile, Positionen, MwSt.-Aufschlüsselung und unterer Aktionsleiste (Storno, Parken, SumUp, Bar)](/docs/images/kb/android/pos-open-receipt.avif)

![Dialog „Summe glätten“ nach Antippen des Summenblocks zum Abrunden oder Eingeben einer runden Endsumme](/docs/images/kb/android/dialog-smooth-total.avif)

## Freie Artikel erfassen (**+ Position**)

Für individuelle Leistungen oder Artikel, die nicht im Produktkatalog stehen, nutzen Sie die Kachel **+ Position** am Ende der Katalog-Startebene:

1. Tippen Sie auf **+ Position** — es öffnet sich der Vollbild-Dialog **Position hinzufügen** (ohne Scrollbalken; auf sehr großen Bildschirmen gerahmt auf Milchglas-Hintergrund).
2. Prüfen oder ändern Sie **Name auf dem Beleg** (vorbelegt mit `Artikel`; freie Positionen werden nicht im Produktkatalog gespeichert). Direkt darunter können Sie optional eine **Notiz - nicht auf dem Beleg** eintragen — sie erscheint **nicht** auf dem Kundenbon, sondern wird pro Position gespeichert und beim Sync gezielt als rein interne Positionsnotiz (`orderItems[].internalNote` → `manifestarticle.note`, niemals auf Auftrags-PDFs gedruckt) an das Backoffice übermittelt, ohne in die Auftrags-Kopfnotiz oder den PDF-Kommentar zu wandern.
3. Geben Sie den **Preis (€)** über den Ziffernblock links unten ein. Der Ziffernblock arbeitet im **2-stelligen Cent-Shift-Modus**: Tippen Sie z. B. `4` `9` `0` für `4,90 €` oder `1` `5` `00` für `15,00 €`. Mit **`±`** wechseln Sie das Vorzeichen (auch negative Beträge sind möglich), mit `⌫` löschen Sie die letzte Ziffer und mit `C` setzen Sie den Preis auf `0,00 €`.
4. Wählen Sie den **Steuersatz**: **`0%`**, **`7%`** oder **`19%`**. Vorausgewählt ist der Wert aus **Einstellungen → Basisdaten → Standard-Steuersatz (+ Position)** (Werkseinstellung: `19%`).
5. Stellen Sie bei Bedarf **Menge** (`Weniger` / `Mehr`; überspringt `0`, sodass auch negative Mengen möglich sind) und **Rabatt** (`0%` bis `100%` in 1-%-Schritten) ein. Die Vorschaukarte zeigt live **Brutto**, **Rabatt** und **Zeilensumme**.
6. Bestätigen Sie mit **Hinzufügen** (oder verwerfen Sie über **Schließen**).

![Vollbild-Dialog „Position hinzufügen“ (+ Position) mit Cent-Shift-Ziffernblock, Steuersatzwahl, Menge, Rabatt und Live-Vorschau](/docs/images/kb/android/dialog-custom-line.avif)

## Belegposition bearbeiten (Entwurfsmodus)

Tippen Sie im offenen Beleg eine beliebige Zeile an, öffnet sich **Belegposition bearbeiten** im selben übersichtlichen Rasterlayout wie **+ Position**:

- **Artikel-Kurzinfo:** Bei Katalogartikeln zeigt eine kompakte Leiste direkt **SKU**, **Barcode** und **Bestand** an. Änderungen hier wirken sich ausschließlich auf den aktuellen Beleg aus — die Produktdatenbank wird nicht verändert.
- **Lokaler Entwurfsmodus:** Alle Änderungen an **Name auf dem Beleg**, **Notiz - nicht auf dem Beleg** (optional, wird nicht auf dem Bon gedruckt, sondern gezielt je Position an das Backoffice synchronisiert), **Preis (€)**, **Steuersatz**, **Menge** und **Rabatt** werden zunächst nur im Dialog vorgemerkt:
  - **Übernehmen:** Speichert gezielt nur die geänderten Felder auf den Beleg und schließt den Dialog.
  - **Schließen** (oder Tipp außerhalb des Rahmens auf großen Displays): Verwirft alle ungespeicherten Änderungen.
  - **Entfernen:** Löscht die Position sofort vom Beleg (bei Stücklisten- oder Hauptartikeln mit Pflicht-Optionen werden die abhängigen Zeilen automatisch mit angepasst bzw. entfernt).
- **Manuelle Preis-/Rabatt-Sperre:** Sobald Sie Preis oder Rabatt einer Katalogposition manuell ändern und übernehmen, bleiben diese Werte für diese Zeile fixiert — spätere Mengen- oder Kundenwechsel überschreiben Ihre manuelle Eingabe nicht.
- **Artikeldetails statt Bearbeiten:** Halten Sie eine Belegposition **1,5 Sekunden** lang gedrückt, öffnet sich statt des Editors der schreibgeschützte Dialog **Artikelinformationen** mit dem zusätzlichen Abschnitt **Belegposition** (Menge, Einzelpreis, Rabatt, Positionsbetrag, Quelle).

![Dialog „Belegposition bearbeiten“ im Entwurfsmodus mit SKU/Barcode-Kurzinfo sowie „Entfernen“, „Schließen“ und „Übernehmen“](/docs/images/kb/android/dialog-receipt-line-edit.avif)

## Beleg parken und später fortsetzen

Wenn ein Kunde noch etwas holt oder Sie zwischenzeitlich jemand anderen abkassieren möchten:

1. Tippen Sie unten im Beleg auf **Parken** (alternativ scannen Sie den Steuerbarcode `X8846`). Der Beleg wird im Status **Geparkt** gespeichert und der Kassenbereich ist sofort wieder frei.
2. Auf der Startansicht zeigt die Kachel **Geparkten öffnen (N)** die Anzahl geparkter (und zahlungsausstehender) Belege an.
3. Tippen Sie auf **Geparkten öffnen (N)**, um die Liste **Geparkte Belege** anzuzeigen. Haben Sie dabei noch einen anderen Beleg offen, wird dieser automatisch ebenfalls geparkt.
4. Tippen Sie den gewünschten Eintrag an, um ihn wieder als aktiven Beleg zu laden und weiterzubearbeiten oder zu kassieren.

## Wichtige Regeln und typische Fehler

- **„Vor dem Kassieren Preis für ‚…‘ festlegen“:** Unbekannte Suchbegriffe oder Barcodes erzeugen eine freie Position mit dem Preis **`?`**. Tippen Sie die Zeile an, geben Sie über den Ziffernblock den Preis ein und tippen Sie auf **Übernehmen** — erst danach ist das Kassieren (Bar, SumUp oder Rechnung) möglich.
- **Button „Hinzufügen“ / „Übernehmen“ ist deaktiviert:** Das Feld **Name auf dem Beleg** darf nicht leer sein (**Namen eingeben.**).
- **Geparkter Beleg blockiert Tagesabschluss:** Offene, geparkte und zahlungsausstehende Belege verhindern den [Tagesabschluss](/docs/kassensturz-und-tagesabschluss). Öffnen Sie alle geparkten Belege vor Feierabend und schließen Sie sie per Zahlung oder [Storno](/docs/storno-retoure-und-gutschrift) ab.
- **„Beleg kann im aktuellen Status nicht geändert werden“:** Sobald ein Beleg für eine SumUp-Zahlung gesperrt (**Ausstehend**), bezahlt oder storniert ist, sind keine Positionsänderungen mehr erlaubt.

## Verwandte Themen

- [Katalog, Artikelsuche, Barcode-Scan und Varianten](/docs/katalog-suche-und-varianten) — Artikel über Kacheln, Suche, Scanner, Varianten und Optionen auf den Bon legen
- [Barzahlung, Wechselgeld und Glatter Betrag](/docs/barzahlung-und-wechselgeld) — Beleg bar kassieren und **Summe glätten** nutzen
- [Kunden zuordnen und Kundengruppen-Regeln an der Kasse](/docs/kasse-kunden-und-kundengruppen) — Kunden auf dem Beleg hinterlegen und automatische Gruppenrabatte anwenden
- [Bon abbrechen, Storno und Retoure an der Kasse](/docs/storno-retoure-und-gutschrift) — Offenen Beleg stornieren oder bezahlten Beleg retournieren
- [Kartenzahlung mit SumUp durchführen und abbrechen](/docs/sumup-kartenzahlung-ablauf) — Beleg per Kartenterminal kassieren
- [Einstellungen-Übersicht, Inline-Speichern und Stammdaten](/docs/einstellungen-uebersicht-und-stammdaten) — Belegnummern-Präfix, Nummernlänge und Standard-Steuersatz für **+ Position** konfigurieren
