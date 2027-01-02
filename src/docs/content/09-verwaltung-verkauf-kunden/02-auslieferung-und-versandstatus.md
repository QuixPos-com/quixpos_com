---
id: auslieferung-und-versandstatus
title: Auslieferungen, Versandstatus, Bestandsbuchung und Storno
description: Dieses Dokument erklärt den Versandprozess von Aufträgen unter Auftrag → Ausliefern sowie direkt aus einer Bestellung heraus: Teil- und…
---

# Auslieferungen, Versandstatus, Bestandsbuchung und Storno

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument erklärt den Versandprozess von Aufträgen unter **Auftrag → Ausliefern** sowie direkt aus einer Bestellung heraus: Teil- und Komplettauslieferungen, das Nummernschema `<Auftragsnummer>-L-<N>`, den Übergang von Entwurf (`draft`) zu versendet (`shipped`) inklusive einmaliger Lagerbuchung, nachträgliche Trackingcode-Änderungen sowie die strengen Lösch- und Stornoregeln (`409`).

## Wo Sie Auslieferungen erstellen und verwalten

- **Aus einem Auftrag heraus:** Öffnen Sie eine Bestellung unter **Auftrag → Auftrag** und starten Sie den Dialog zum **Ausliefern**. Dort sehen Sie pro Artikel die bestellte Menge, die bereits ausgelieferte Menge und die offene Restmenge.
- **Zentrale Übersicht:** Alle Auslieferungen (Shipments) und Lieferscheine des Unternehmens finden Sie gebündelt unter **Auftrag → Ausliefern**. Auch beim Erstellen über **Neuen Lieferschein erstellen** lädt QuixPOS Mgmt beim Auswählen eines Auftrags automatisch die vollständigen Auftragsdetails (`GET /api/order/:id`), sodass bereits gelieferte Mengen, offene Restmengen und die Vorschau der nächsten Lieferscheinnummer (`<Auftragsnummer>-L-<N>`) stets exakt stimmen.

![Auftrag → Ausliefern: Zentrale Übersicht aller Auslieferungen und Lieferscheine](/docs/images/kb/mgmt/11-fulfillment-returns/fulfillment-queue.avif)

## Nummerierung und Ablauf einer Auslieferung

QuixPOS nummeriert Auslieferungen automatisch auf Basis der zugehörigen Auftragsnummer nach dem Schema **`<Auftragsnummer>-L-1`**, **`<Auftragsnummer>-L-2`** usw. (konfigurierbar über den [Nummernkreis `shipment`](/docs/nummernkreise)).

Beim Anlegen einer Auslieferung wählen Sie:
1. **Positionen & Mengen:** Einzelne Zeilen per Checkbox auswählen (Teillieferung) oder alle offenen Mengen auf einmal übernehmen. Es darf nicht mehr als die noch offene Restmenge ausgeliefert werden. Jede Auslieferungsposition unterstützt zudem sowohl einen druckbaren **`PDF-Kommentar:`** (`comment`) als auch eine rein interne Positionsnotiz **`Intern:`** (`note`, niemals auf dem PDF gedruckt, max. `10.000` Zeichen).
2. **Versandart (Carrier):** Auswahl aus den konfigurierten ausgehenden [Versandarten](/docs/versandarten-und-dhl) (bei [Kundenretouren](/docs/kundenretouren) werden bevorzugt Retouren-Versandarten mit aktivierter Rücksende-Option angeboten).
3. **Datum, optionale externe Nummer & Sendungsnummer (Trackingcode).**
4. **Lager & Versandstatus:** Sie können wahlweise im **Ein-Schritt-Verfahren** oder im **Zwei-Schritt-Verfahren** ausliefern:
   - **Ein-Schritt-Versand (`shipped` / `delivered`):** Erstellt die Auslieferung, bucht den Lagerbestand sofort atomar ab und aktualisiert den Lieferstatus des Auftrags (`shipped` / `delivered`).
   - **Zwei-Schritt-Versand (`draft` → `shipped`):** Legt die Sendung zunächst als Entwurf (`draft`) an (z. B. zum Kommissionieren und Paketlabel-Druck). Erst wenn Sie den Versandstatus auf **`shipped`** umstellen (oder die Auslieferung explizit als versendet buchen), erfolgt die Bestandsabbuchung.

![Dialog „Lieferschein erstellen“ mit gewählter Versandart, Lager und offenen Liefermengen](/docs/images/kb/mgmt/10-quotes-orders/dialog-order-shipment.avif)

## Statusübergänge und Lagerbestandsbuchung

| Ebene | Status | Bedeutung & Wirkung |
| :--- | :--- | :--- |
| **Auslieferung (`shipment`)** | `new` → `delivered` | Regulärer Verlauf bis zur Übergabe/Auslieferung |
| **Auslieferung (`shipment`)** | `cancelled` | **Endzustand (terminal):** Eine stornierte Auslieferung kann weder bearbeitet noch erneut versendet werden (**HTTP `409`**). |
| **Sendung (`shipping`)** | `draft` → `shipped` | Der Übergang auf `shipped` bucht für jede Zeile **genau einmal** `SHIPMENT` (negativ bei Aufträgen) bzw. `RETOURE` (positiv bei Kundenretouren) plus `WAREHOUSE`-Bestandseinträge in das [Buchungsjournal](/docs/buchungsjournal-und-historie). |

### Wichtige Regeln zur Bestandsbuchung
- **Kein doppeltes Buchen:** Wenn Sie bei einer bereits auf `shipped` gesetzten Sendung nachträglich den **Trackingcode** oder die **Versandart** korrigieren, wird der Bestand **nicht** ein zweites Mal abgebucht.
- **Lagerbestand-Prüfung:** Für Artikel mit aktivierter Bestandsverfolgung (`track_stock`) prüft QuixPOS vor dem Ausbuchen, ob genügend Bestand im gewählten Lager vorhanden ist (Standardlager = erstes Lager nach Sortierung, falls kein Lager explizit gewählt wurde). Bei unzureichendem Bestand wird der Vorgang mit **HTTP `409`** (*„Insufficient stock“*) abgelehnt.

![Detailansicht einer Auslieferung mit Versandart, Sendungsstatus und Trackingdaten](/docs/images/kb/mgmt/10-quotes-orders/dialog-shipment-detail.avif)

![Bestellung im Status „Geliefert“ mit erzeugtem Lieferschein und abgebuchten Lagermengen im Journal](/docs/images/kb/mgmt/10-quotes-orders/order-detail-shipped.avif)

## Auslieferung löschen oder stornieren — die drei Fälle

Wenn Sie versuchen, eine Auslieferung zu löschen, unterscheidet QuixPOS streng nach dem bisherigen Buchungs- und Versandzustand:

1. **Sendung/Paket bereits `shipped` oder Auslieferung bereits `cancelled`:** Löschen wird mit **HTTP `409`** abgewiesen (*„Shipped shipment cannot be deleted“* / *„Shipment already cancelled“*). Eine bereits versendete Ware wird stattdessen über eine [Kundenretoure](/docs/kundenretouren) zurückgebucht.
2. **Noch ungebucht (keine Journaleinträge, kein `shipped`):** Auslieferung, Sendungsentwürfe und Pakete werden vollständig gelöscht.
3. **Bereits im Journal gebucht, aber kein Paket im Status `shipped`:** Der Datensatz bleibt zur Nachvollziehbarkeit im Endzustand **`cancelled`** erhalten und QuixPOS schreibt automatisch ausgleichende **`STORNO`**-Gegenbuchungen in das Buchungsjournal, die den Lagerbestand wiederherstellen.

![Sicherheitsabfrage beim Löschen bzw. Stornieren eines Lieferscheins](/docs/images/kb/mgmt/10-quotes-orders/dialog-shipment-delete-confirm.avif)

## Verwandte Themen

- [Versandarten (Carriers), Pakete und DHL-Anbindung](/docs/versandarten-und-dhl) — Versanddienstleister anlegen und DHL Paket DE einbinden
- [Angebote erstellen und in Aufträge/Bestellungen umwandeln](/docs/angebote-und-auftraege) — Ausgangsbeleg für jede Auslieferung
- [Kundenretouren erfassen, einbuchen und erstatten](/docs/kundenretouren) — Rücknahme bereits versendeter Ware
- [Lagerorte, Bestandsverfolgung und manuelle Bestandskorrekturen](/docs/lager-und-bestandsfuehrung) — Bestandsprüfung und Standardlager beim Versand
- [Fehlerbehebung: Löschen, Bestandsbuchung und Versand blockiert (400/409)](/docs/verwaltung-loesch-und-buchungsfehler) — Hilfe bei `409`-Meldungen beim Versand oder Storno
