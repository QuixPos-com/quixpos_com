---
id: storno-retoure-und-gutschrift
title: Bon abbrechen, Storno und Retoure an der Kasse
description: QuixPOS unterscheidet strikt zwischen Storno (Abbruch eines noch offenen Bons vor der Bezahlung) und Retoure (Gutschrift bzw.
---

# Bon abbrechen, Storno und Retoure an der Kasse

[badge:Android-App (QuixPOS):default]

> [!NOTE]
> QuixPOS unterscheidet strikt zwischen **Storno** (Abbruch eines noch offenen Bons vor der Bezahlung) und **Retoure** (Gutschrift bzw. Rücknahme einzelner oder aller Positionen eines bereits bezahlten Belegs). Beide Funktionen sind durch Halten-zum-Scharfschalten (1 Sekunde gedrückt halten, danach innerhalb von 5 Sekunden erneut tippen) gegen versehentliches Auslösen geschützt und werden vollständig über die TSE signiert. Bereits retournierte Mengen verfolgt die Kasse positionsgenau, sodass Teilretouren sicher möglich sind und versehentliche Doppelretouren zuverlässig verhindert werden.

## Wo Sie die Funktion finden / Voraussetzungen

- **Storno (offenen Beleg abbrechen):** Sicherheitskachel **Storno** ganz links in der unteren Aktionsleiste eines offenen Belegs.
- **Retoure (bezahlten Beleg ganz oder teilweise zurücknehmen):** Sicherheitskachel **Retoure** unten links in der Detailansicht eines bezahlten Belegs (erreichbar über **Letzter Beleg**, **Alle Belege**, **Vorherige** Tagesabschlüsse oder **Auftrag suchen**).
- **Voraussetzungen:** Für das Anlegen einer Retoure muss eine TSE verbunden sein, und es darf aktuell **kein anderer offener Beleg mit Positionen** aktiv sein (ein leerer offener Beleg wird automatisch wiederverwendet).

## Offenen Beleg abbrechen (**Storno**)

Wenn ein Kunde einen laufenden Verkauf abbricht oder Sie einen versehentlich geöffneten Beleg verwerfen möchten:

1. Halten Sie unten links im offenen Beleg die Kachel **Storno** **1 Sekunde** lang gedrückt. Am oberen Rand füllt sich der Fortschrittsbalken und die Beschriftung wechselt auf **Halten…**.
2. Sobald sich die Kachel rot färbt und **Tippen für Storno** anzeigt, haben Sie **5 Sekunden** Zeit (sichtbar am ablaufenden Balken oben), um sie ein zweites Mal anzutippen.
3. QuixPOS markiert den Beleg sofort als **Storniert**, schließt die TSE-Transaktion ab, reiht den Beleg für die S3-Sicherung ein und gibt die Kassenansicht wieder frei.

**Wichtige Eigenschaften von Stornos:**

- **Keine Löschung (GoBD/TSE-konform):** Ein stornierter Beleg bleibt dauerhaft in der lokalen Datenbank erhalten, erscheint in **Alle Belege** mit rotem Status **Storniert** (dort auch ansehbar und druckbar) und wird im nächsten [Tagesabschluss](/docs/kassensturz-und-tagesabschluss) separat im Abschnitt **Stornierte Belege** aufgeführt. Er zählt nicht zum Umsatz und verändert den Kassenbestand nicht.
- **Gesperrt während laufender Kartenzahlung:** Solange aktiv eine SumUp-Zahlung läuft, ist **Storno** deaktiviert. Beenden Sie die Zahlung am Terminal oder nutzen Sie bei einem Hänger den 10-Sekunden-Abbruch auf der SumUp-Kachel (siehe [SumUp-Kartenzahlung abbrechen](/docs/sumup-kartenzahlung-ablauf)). War ein Beleg im Status **Ausstehend**, storniert QuixPOS beim Abbruch auch offene SumUp-Checkout-Einträge.

## Voll- und Teilretoure auf einen bezahlten Beleg (**Retoure**)

Ein bereits bezahlter Beleg wird niemals nachträglich geändert oder gelöscht — stattdessen erstellen Sie einen verknüpften Retourenbeleg:

1. Öffnen Sie den bezahlten Originalbeleg über **Letzter Beleg**, **Alle Belege** (ggf. mit **Suchen** oder über **Vorherige**) oder **Auftrag suchen**.
2. Halten Sie unten in der Belegdetailansicht die Kachel **Retoure** **1 Sekunde** lang gedrückt (**Halten…**).
3. Tippen Sie innerhalb von 5 Sekunden auf die rot hervorgehobene Kachel **Tippen für Retoure**.
4. QuixPOS eröffnet einen neuen offenen Beleg mit dem Kopfvermerk **`Retoure zu #<Original-Belegnr.>`**, eigener Belegnummer und neuer TSE-Transaktion. Alle noch nicht retournierten Artikel des Originalbelegs werden automatisch mit **negativer Menge** (z. B. `-2 × …`), ursprünglichem Preis, Zeilenrabatt und Steuersatz übernommen.
5. **Optional für Teilretouren anpassen:**
   - Artikel, die der Kunde behält, tippen Sie an und entfernen sie über **Entfernen**.
   - Bei einer teilweisen Stückzahl (z. B. 1 von 3 zurück) tippen Sie die Position an und verringern die Rückgabemenge über **Mehr** (z. B. von `-3` auf `-1`), anschließend **Übernehmen**.
6. **Auszahlen und abschließen:** Tippen Sie auf **Bar** (**Kassieren Bar**). Bei negativem Gesamtbetrag ist **Gegeben** mit `0,00 €` vorbelegt und **Zurück** zeigt exakt den auszuzahlenden Betrag. Tippen Sie auf **Abschließen** — bei konfiguriertem Drucker öffnet sich die Kassenschublade, die TSE signiert die Retoure und der Retourenbeleg steht zur Vorschau und zum Ausdruck bereit (es gilt die unter **Einstellungen → Drucker** hinterlegte **Retourenvorlage**).

![Abgeschlossener Retourenbeleg (R-00006) mit Referenz „Retoure zu #R-00002“, negativer Menge und Retourenbon-Vorschau samt TSE-QR-Code](/docs/images/kb/android/receipt-detail-return.avif)

**Tracking und Schutz vor Doppelretouren:**

- QuixPOS zählt für jede einzelne Position des Originalbelegs mit, wie viele Stück bereits über aktive Retouren (Status **Offen**, **Geparkt**, **Ausstehend** oder **Bezahlt**) zurückgenommen wurden.
- **Stornierte Retouren** geben die ursprünglichen Mengen automatisch wieder für eine neue Retoure frei.
- Am Originalbeleg werden vollständig zurückgegebene Positionen durchgestrichen mit **Retourniert** markiert, teilweise zurückgegebene mit **`Retourniert X/Y`**. Im Belegkopf erscheint zusätzlich **`Bereits retourniert: …`** mit den Nummern der Retourenbelege.
- Ist nichts mehr zu retournieren, bleibt die Kachel **Retoure** am Originalbeleg dauerhaft deaktiviert.

![Originalbeleg (R-00002) mit dem Kopfvermerk „Bereits retourniert: R-00006“ zum Schutz vor versehentlichen Doppelretouren](/docs/images/kb/android/receipt-detail-customer.avif)

## Einzelne Gutschrift- oder Korrekturzeile auf einem offenen Bon

Möchten Sie innerhalb eines regulären Verkaufs (ohne Bezug auf einen alten Bon) eine Rücknahme oder Gutschrift verrechnen — etwa einen Pfand- oder Warenumtausch gegen Neukauf —, können Sie in **+ Position** oder **Belegposition bearbeiten** direkt eine negative Menge (über **Weniger** unter `1`, die `0` wird übersprungen) oder über die Taste **`±`** am Ziffernblock einen negativen Preis vergeben.

## Wichtige Regeln und typische Fehler

- **„Zuerst den offenen Beleg schließen.“:** Sie haben noch einen aktiven offenen Beleg mit mindestens einer Position. Parken, kassieren oder stornieren Sie diesen zuerst, bevor Sie eine Retoure starten.
- **„Nichts mehr zu retournieren.“ / Kachel „Retoure“ ist ausgegraut:** Entweder wurden bereits alle Positionen dieses Belegs vollständig retourniert, oder es handelt sich bereits um einen Retourenbeleg (auf eine Retoure kann keine weitere Retoure gebucht werden) bzw. keinen bezahlten Beleg.
- **Kartenzahlung (SumUp) bei Retoure nicht wählbar:** SumUp unterstützt ausschließlich positive Zahlungen ab `1,00 €` (**Ab 1 €**). Negative Retourenbelege werden an der Kasse über **Bar** (oder bei Kundenbindung über **Ausliefern auf Rechnung**) abgeschlossen.
- **Auswirkung auf Kassenbestand und Z-Bon:** Bezahlte Retouren erscheinen im [Tagesabschluss](/docs/kassensturz-und-tagesabschluss) in der eigenen Zeile **Retouren**, reduzieren **Nettogesamt**, **Steuern** sowie **Bruttogesamt** und ziehen den ausgezahlten Barbetrag vom **Kassenbestand** ab.

## Verwandte Themen

- [Bon erstellen, Positionen bearbeiten und freie Artikel](/docs/bon-erstellen-und-bearbeiten) — Positionen für Teilretouren anpassen oder negative Korrekturzeilen eingeben
- [Barzahlung, Wechselgeld und Glatter Betrag](/docs/barzahlung-und-wechselgeld) — Auszahlung negativer Retourenbeträge über **Kassieren Bar**
- [Auftragssuche, Bonhistorie und Nachdruck](/docs/auftragssuche-und-bonhistorie) — Originalbelege über Suche oder ältere Tagesabschlüsse wiederfinden
- [Kassensturz (Zählprotokoll) und Tagesabschluss (Z-Bon)](/docs/kassensturz-und-tagesabschluss) — Darstellung von **Retouren** und **Stornierten Belegen** auf dem Z-Bon
- [Bon-, Retouren- und Z-Bon-Vorlagen sowie Vorschau](/docs/bonvorlagen-und-vorschau) — Eigene **Retourenvorlage** für Retourenbelege anpassen
- [Kundenretouren erfassen, einbuchen und erstatten](/docs/kundenretouren) — Retourenabwicklung in QuixPOS Mgmt
