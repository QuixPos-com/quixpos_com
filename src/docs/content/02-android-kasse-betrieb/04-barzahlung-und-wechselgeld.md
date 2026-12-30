---
id: barzahlung-und-wechselgeld
title: Barzahlung, Wechselgeld und Glatter Betrag
description: Barzahlungen wickeln Sie in QuixPOS über den Dialog Kassieren Bar per Cent-Shift-Ziffernblock oder durch einfaches Antippen farbiger Euro-Scheine (200 € bis…
---

# Barzahlung, Wechselgeld und Glatter Betrag

[badge:Android-App (QuixPOS):default]

> [!NOTE]
> Barzahlungen wickeln Sie in QuixPOS über den Dialog **Kassieren Bar** per Cent-Shift-Ziffernblock oder durch einfaches Antippen farbiger Euro-Scheine (`200 €` bis `5 €`) und -Münzen (`2 €` bis `1 ct`) ab. Nach dem Abschließen öffnet sich bei angeschlossenem Drucker automatisch die Kassenschublade, die Belegdetails zeigen die visuelle Rückgeld-Stückelung und die Belegansicht schließt sich automatisch, sobald die Lade wieder zugeschoben wird. Über **Summe glätten** runden Sie ungerade Beträge vor dem Kassieren bequem auf 10 Cent (`x,x0`), volle Euro (`x,00`) oder einen beliebigen Zielbetrag.

## Wo Sie die Funktion finden / Voraussetzungen

- **Voraussetzungen:** Ein offener Beleg mit mindestens einer Position; alle Positionen müssen einen festgelegten Preis haben (keine `?`-Position). Barzahlungen sind auch für `0,00 €`-Belege sowie für negative Gesamtbeträge (Auszahlungen bei [Retouren](/docs/storno-retoure-und-gutschrift) oder [Barentnahmen](/docs/bareinlage-und-barentnahme)) zulässig.
- **Öffnen von „Kassieren Bar“:** Tippen Sie unten rechts im offenen Beleg auf **Bar** oder scannen Sie den Steuerbarcode für Barzahlung (Standard: `X8844`, konfigurierbar unter **Einstellungen → Barcodes**).
- **Öffnen von „Summe glätten“:** Tippen Sie im offenen Beleg direkt auf den gesamten **Summenblock** (Summe, Rabatt-Ersparnis und MwSt.-Zeilen).

## Barzahlung durchführen (**Kassieren Bar**)

Im Dialog **Kassieren Bar** stehen die drei Betragszeilen untereinander — jeweils mit eigenem Symbol und klarer Ausrichtung:

- **Fälliger Betrag:** Gesamtsumme des Belegs. Ein Tipp auf die Zeile **Fälliger Betrag** setzt das Feld **Gegeben** jederzeit direkt wieder auf den exakten fälligen Betrag zurück (*„Gegeben auf fälligen Betrag zurücksetzen“*).
- **Gegeben:** Vom Kunden erhaltener Betrag. Beim Öffnen ist dieses Feld automatisch mit dem exakten fälligen Betrag vorbelegt (bei negativer Retourensumme mit `0,00 €`), sodass passendes Geld sofort ohne Tippen abgeschlossen werden kann.
- **Zurück:** Das errechnete Wechselgeld (wird farblich hervorgehoben, sobald Rückgeld fällig ist; zeigt `—`, wenn **Gegeben** noch unter dem fälligen Betrag liegt).

Für die Eingabe von **Gegeben** stehen Ihnen zwei schnelle Wege (auch kombiniert) zur Verfügung:

1. **Euro-Scheine und -Münzen (Schnellauswahl-Leiste):**
   - **Scheine:** `200 €`, `100 €`, `50 €`, `20 €`, `10 €`, `5 €` (der `500 €`-Schein ist in der Kassierleiste bewusst ausgeblendet).
   - **Münzen:** `2 €`, `1 €`, `50 ct`, `20 ct`, `10 ct`, `5 ct`, `2 ct`, `1 ct`.
   - **Bedienlogik:** Beim *ersten* Antippen einer Stückelung nach dem Öffnen des Dialogs ersetzt der angetippte Schein bzw. die Münze den vorbelegten Sollbetrag (startet also bei `0,00 € + Stückelung`). Jedes weitere Antippen addiert sich darauf — z. B. `20 €` + `5 €` = `25,00 €`.
2. **Ziffernblock (Cent-Shift-Modus) oder externe Tastatur:**
   - Der Ziffernblock arbeitet ohne Kommataste im **2-stelligen Cent-Shift-Modus**: Jede Ziffer schiebt den Betrag von rechts nach links (z. B. `2` `0` `00` ergibt `20,00 €`; `1` `5` `5` `0` ergibt `15,50 €`).
   - `⌫` löscht die letzte Ziffer, `C` setzt auf `0,00 €`. Die erste Eingabe nach dem Öffnen überschreibt den vorbelegten Betrag.

**Weitere Aktionen im Dialog:**

- **Kassenlade öffnen (Kassensymbol links neben „Abschließen“):** Aktiv, sobald ein Bondrucker eingerichtet ist; öffnet die Kassenschublade auf Wunsch schon vor Abschluss.
- **Abschließen:** Aktiv, sobald bei normalen Verkäufen `Gegeben ≥ Fälliger Betrag` gilt (bei negativen Beträgen `Gegeben ≥ 0,00 €`). Alternativ schließt ein **zweites Scannen des Steuerbarcodes `X8844`** die Barzahlung direkt ab.

> [!NOTE]
> **Hinweis für große Tablets:** Auf großen Tablets im Querformat (≥ 1200 × 750 dp) vergrößert QuixPOS automatisch den Ziffernblock, die Betragszeilen, die Euro-Badges und die Schaltfläche **Abschließen** für komfortableres Tippen.

![Dialog „Kassieren Bar“ mit Cent-Shift-Ziffernblock, Betragszeilen, Kassenladen-Symbol und Euro-Schein-/Münzleiste](/docs/images/kb/android/dialog-cash-checkout.avif)

## Nach dem Abschluss: Schublade, Wechselgeld-Stückelung und Auto-Schließen

Unmittelbar nach dem Tippen auf **Abschließen** laufen folgende Schritte ab:

1. **Kassenschublade:** Ist ein Bondrucker konfiguriert, sendet QuixPOS sofort den Impuls zum Öffnen der Kassenlade.
2. **TSE & Buchung:** Die TSE-Transaktion wird mit Zahlungsart Bar signiert, der Beleg als **Bezahlt · Bar** gespeichert, für die S3-Sicherung vorgemerkt und an den Hintergrund-Auftragssync übergeben.
3. **Visuelle Wechselgeld-Stückelung:** Links erscheinen die Belegdetails mit dem Block **Zahlung** (**Gegeben** und groß hervorgehobenem **Zurück**). Bei Euro-Belegen mit Wechselgeld > `0,00 €` zeigt QuixPOS daneben automatisch die optimale Euro-Rückgeld-Stückelung in Scheinen (`200 €`–`5 €`) und Münzen (`2 €`–`1 ct`) inklusive Mehrfachzählern wie `2×`.
4. **Bonvorschau & Druck:** Rechts über dem Katalog erscheint die Bonvorschau — ein Tipp auf den Bon (oder auf **Drucken** links) druckt den Kassenbon aus.
5. **Automatisches Schließen beim Schließen der Kassenlade:** Wurde die Kassenschublade beim Barabschluss automatisch geöffnet und erkennt der Bondrucker anschließend, dass Sie die Lade wieder zuschieben, schließt QuixPOS die Belegansicht automatisch und kehrt zur startbereiten Kassenoberfläche zurück. (Bricht die Druckerverbindung ab, schlägt der Schubladenimpuls fehl oder wechseln Sie zwischendurch in eine andere Ansicht, bleibt die Belegansicht sicherheitshalber geöffnet.)

![Abgeschlossener Barbeleg (passend bezahlt) mit Bonvorschau und TSE-QR-Code über dem Milchglas-Overlay](/docs/images/kb/android/pos-paid-overlay.avif)

![Abgeschlossener Barbeleg mit Wechselgeld und automatischer Euro-Rückgeld-Stückelung (Scheine und Münzen)](/docs/images/kb/android/receipt-detail-cash-change-breakdown.avif)

## Glatter Betrag (**Summe glätten**)

Wenn Sie krumme Beträge (z. B. `14,37 €`) auf einen runden Endbetrag ab- oder aufrunden möchten, nutzen Sie **Summe glätten**:

1. Tippen Sie im offenen Beleg auf den **Summenblock** (unterhalb der Positionsliste).
2. Im Dialog **Summe glätten** sehen Sie oben **Aktuelle Summe** und die sich ergebende Differenz für **Summe glätten**.
3. Wählen Sie eine der Optionen:
   - **`x,x0`:** Rundet direkt auf die nächstniedrigere 10-Cent-Stufe ab (z. B. `14,37 €` → `14,30 €`) und schließt den Dialog sofort.
   - **`x,00`:** Rundet direkt auf den nächstniedrigeren vollen Euro ab (z. B. `14,37 €` → `14,00 €`) und schließt den Dialog sofort.
   - **Endsumme (Ziffernblock im Cent-Shift-Modus) + Übernehmen:** Geben Sie einen beliebigen Zielbetrag ≥ `0,00 €` ein (sowohl Abrundungen als auch Aufrundungen sind möglich).
   - **Zurücksetzen:** Erscheint, sobald bereits eine Glättung aktiv ist, und entfernt die Glättungszeile wieder.

![Dialog „Summe glätten“ mit Schnellabrundung (x,x0 / x,00) und Cent-Shift-Eingabe einer runden Endsumme](/docs/images/kb/android/dialog-smooth-total.avif)

**Wie „Summe glätten“ auf dem Beleg verbucht wird:**

- QuixPOS legt genau eine eigene Position mit dem Namen **Summe glätten** (Menge `1`) an bzw. aktualisiert eine bereits vorhandene Glättungszeile.
- Diese Position übernimmt automatisch den **höchsten aktiven Steuersatz** unter den regulären Artikelpositionen des Belegs (bei gemischtem Warenkorb mit 7 % und 19 % also `19%`).
- Ergibt eine erneute Anpassung exakt die ursprüngliche Summe (Differenz `0,00 €`), wird die Zeile **Summe glätten** automatisch entfernt.
- Bei aktiviertem [Kundendisplay](/docs/kundendisplay-showroom-und-matrix) kann auch der Kunde selbst auf den nächsten vollen Euro aufrunden oder Münzbeträge (`0,50 €`, `1,00 €`, `2,00 €`) hinzufügen bzw. zurücksetzen.

## Wichtige Regeln und typische Fehler

- **Schaltfläche „Abschließen“ bleibt inaktiv:** Der eingegebene Betrag bei **Gegeben** ist kleiner als **Fälliger Betrag** (Meldung **Der gegebene Betrag muss die Summe decken**). Ergänzen Sie den Betrag über Euro-Badges oder Ziffernblock.
- **„x,x0“ oder „x,00“ ist ausgegraut:** Der aktuelle Betrag ist bereits auf 10 Cent bzw. volle Euro glatt, oder ein Abrunden würde auf `0,00 €` oder darunter fallen. Nutzen Sie in diesem Fall die manuelle Eingabe unter **Endsumme**.
- **„Summe glätten“ lässt sich nicht antippen:** Die Funktion steht nicht bei leeren Belegen, bei [Kassenbewegungen](/docs/bareinlage-und-barentnahme) (Einlage/Entnahme) oder bei negativer Summe ohne bestehende Glättungszeile zur Verfügung.
- **Kassenlade öffnet nicht / Ansicht schließt nicht automatisch:** Prüfen Sie in der App-Leiste das Drucker-Symbol sowie die Einstellungen unter [Bondrucker und Kassenlade](/docs/bondrucker-escpos-und-ble) und [Fehlerbehebung: Bondrucker & Kassenlade](/docs/android-druck-und-kassenlade).

## Verwandte Themen

- [Bon erstellen, Positionen bearbeiten und freie Artikel](/docs/bon-erstellen-und-bearbeiten) — Beleg vorbereiten und Preise offener `?`-Positionen vor dem Kassieren setzen
- [Bareinlagen und Barentnahmen (Kassenbewegungen)](/docs/bareinlage-und-barentnahme) — Wechselgeldbestand buchen und Bargeld entnehmen
- [Kassensturz (Zählprotokoll) und Tagesabschluss (Z-Bon)](/docs/kassensturz-und-tagesabschluss) — Bargeldbestand am Tagesende zählen und abstimmen
- [Bondrucker (ESC/POS-Netzwerk, Epson Bluetooth/BLE) und Kassenlade](/docs/bondrucker-escpos-und-ble) — Einrichtung von Bondrucker, Schubladenimpuls und Schubladenstatus
- [Barcodescanner und UI-Steuerbarcodes](/docs/barcodescanner-und-steuerbarcodes) — Schneller Bar-Abschluss per Steuerbarcode `X8844`
- [Fehlerbehebung: Bondrucker, Epson BLE, Kassenlade und Druckerfreigabe](/docs/android-druck-und-kassenlade) — Hilfe bei klemmender Schubladen-Erkennung oder Druckfehlern
