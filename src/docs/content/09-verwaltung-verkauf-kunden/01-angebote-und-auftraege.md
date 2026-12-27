---
id: angebote-und-auftraege
title: Angebote erstellen und in Aufträge/Bestellungen umwandeln
description: Dieses Dokument beschreibt den Verkaufsprozess unter Auftrag in QuixPOS Mgmt: Angebote unter Auftrag → Angebot erstellen und kalkulieren, Angebote in…
---

# Angebote erstellen und in Aufträge/Bestellungen umwandeln

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument beschreibt den Verkaufsprozess unter **Auftrag** in QuixPOS Mgmt: Angebote unter **Auftrag → Angebot** erstellen und kalkulieren, Angebote in verbindliche Bestellungen unter **Auftrag → Auftrag** umwandeln, Auftrags-PDFs erzeugen sowie erkennen, wie Kassenbons aus der Android-App als Aufträge im Backoffice erscheinen. Außerdem erläutert es die Schutzregeln beim Löschen von Aufträgen.

## Wo Sie Angebote und Aufträge finden

Im Hauptmenü **Auftrag** stehen für den Verkauf zwei zentrale Ansichten bereit:
- **`Auftrag → Angebot`**: Liste aller Kundenangebote; über die Neu-Aktion legen Sie ein neues Angebot an.
- **`Auftrag → Auftrag`**: Liste aller Kundenaufträge/Bestellungen — einschließlich der automatisch von gekoppelten Android-Kassen synchronisierten Verkaufsbelege.

## Angebote kalkulieren und erstellen

1. Öffnen Sie **Auftrag → Angebot** und legen Sie ein neues Angebot an.
2. Wählen Sie den **Kunden** (aus [Kunde → Liste](/docs/verwaltung-kunden-und-kundengruppen)), prüfen Sie Belegdatum und optionale externe Referenznummer.
3. Fügen Sie **Artikelpositionen** (Einzelartikel, verkaufbare Varianten oder Stücklisten — **keine** abstrakten [Vaterartikel](/docs/artikeltypen-varianten-stueckliste-optionen)) mit Menge, Nettopreis, Rabatt in % (`0–100 %`) und Steuersatz hinzu.
4. Speichern Sie das Angebot. Es erhält automatisch eine eindeutige Belegnummer aus dem [Nummernkreis `quote`](/docs/nummernkreise).

## Angebot in Auftrag (Bestellung) umwandeln

Sobald der Kunde das Angebot annimmt, wandeln Sie es direkt in der Detailansicht des Angebots in einen **Auftrag** um:

- **Was passiert beim Umwandeln:** QuixPOS kopiert sämtliche Positionen und Kopfdaten in einen neuen Auftragsbeleg (`order`) und vergibt automatisch eine neue Auftragsnummer aus dem [Nummernkreis `order`](/docs/nummernkreise).
- **Original bleibt erhalten:** Das ursprüngliche Angebot wird dabei **nicht gelöscht**, sondern bleibt unverändert in Ihrer Angebotsliste dokumentiert.
- **Wichtig — nicht idempotent:** Wenn Sie die Umwandlung für dasselbe Angebot ein zweites Mal auslösen, entsteht ein **weiterer neuer Auftrag**. Prüfen Sie daher vor einem erneuten Auslösen immer, ob der Auftrag bereits unter **Auftrag → Auftrag** angelegt wurde.

## Aufträge verwalten, PDFs erzeugen und Kassen-Aufträge erkennen

In der Detailansicht eines Auftrags bündelt QuixPOS Mgmt alle weiteren Schritte:
- **Auftrags-PDF:** Erzeugt serverseitig ein druck- und versandfertiges Auftragsdokument (inkl. Barcodes und Anhängen).
- **Auslieferungen & Versand:** Über den Versanddialog kommissionieren und versenden Sie Teil- oder Gesamtmengen — siehe [Auslieferungen, Versandstatus, Bestandsbuchung und Storno](/docs/auslieferung-und-versandstatus).
- **Zahlungen:** Erfassen und überwachen Sie Zahlungseingänge (z. B. Banküberweisung, Barzahlung, EC-/Kreditkarte, PayPal) direkt am Auftrag — siehe [Konten verwalten sowie Zahlungen buchen und stornieren](/docs/zahlungen-und-konten).
- **Journal-Ansicht:** Zeigt alle zugehörigen Lager- und Zahlungsbuchungen direkt am Auftrag.
- **Synchronisierte Kassenbons:** Belege, die auf einer gekoppelten Android-Kasse kassiert wurden, laufen als Aufträge ein (inkl. Kunden-, Zahlungs- und ggf. TSE-Metadaten) und fließen automatisch in die [Statistiken](/docs/statistiken-und-auswertungen) ein.

## Löschschutz bei Angeboten und Aufträgen (`409`)

- Ein **Angebot** löst weder Lager- noch Zahlungsbuchungen aus und lässt sich regulär entfernen.
- Ein **Auftrag** kann **nicht gelöscht** werden (**HTTP `409`**), sobald bereits eine **Auslieferung (Shipment)** oder ein Eintrag im [Buchungsjournal](/docs/buchungsjournal-und-historie) (z. B. eine Zahlung oder Bestandsbuchung) darauf verweist. Korrekturen erfolgen in diesem Fall über [Kundenretouren](/docs/kundenretouren), Auslieferungs-Storno oder Zahlungsstorno.

## Ansichten aus der Oberfläche

![Auftrag → Angebot: Übersicht aller Angebote](/docs/images/kb/mgmt/10-quotes-orders/quotes-list.avif)

![Detailansicht eines Kundenangebots](/docs/images/kb/mgmt/10-quotes-orders/quote-detail.avif)

![Auftrag → Auftrag: Übersicht aller Bestellungen](/docs/images/kb/mgmt/10-quotes-orders/orders-list.avif)

![Auftrag mit erzeugtem Auftrags-PDF und Margenübersicht](/docs/images/kb/mgmt/10-quotes-orders/order-pdf-preview.avif)

![Auftrag mit gebuchten Zahlungen und Auslieferungen](/docs/images/kb/mgmt/11-fulfillment-returns/order-detail-paid-and-shipped.avif)

## Verwandte Themen

- [Auslieferungen, Versandstatus, Bestandsbuchung und Storno](/docs/auslieferung-und-versandstatus) — Aufträge in einem oder zwei Schritten versenden und Bestände abbuchen
- [Konten verwalten sowie Zahlungen buchen und stornieren](/docs/zahlungen-und-konten) — Zahlungseingänge auf Aufträgen erfassen
- [Kundenretouren erfassen, einbuchen und erstatten](/docs/kundenretouren) — Rücksendungen und Gutschriften zu Aufträgen abwickeln
- [Kundenstamm, Adressen, Kontakte und Kundengruppen](/docs/verwaltung-kunden-und-kundengruppen) — Kunden anlegen und Adressen pflegen
- [Nummernkreise für Belege und Dokumente konfigurieren](/docs/nummernkreise) — Präfix und Zähler für Angebote (`quote`) und Aufträge (`order`)
- [Fehlerbehebung: Löschen, Bestandsbuchung und Versand blockiert (400/409)](/docs/verwaltung-loesch-und-buchungsfehler) — Hilfe bei gesperrtem Löschen oder Versand
