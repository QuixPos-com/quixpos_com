---
id: zahlungen-und-konten
title: Konten verwalten sowie Zahlungen buchen und stornieren
description: Dieses Dokument erklärt das Zahlungsjournal unter Auftrag → Zahlungen, die Erfassung von Zahlungen und Erstattungen (negative Beträge) auf Aufträgen und…
---

# Konten verwalten sowie Zahlungen buchen und stornieren

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument erklärt das Zahlungsjournal unter **Auftrag → Zahlungen**, die Erfassung von Zahlungen und Erstattungen (negative Beträge) auf Aufträgen und Retouren, alle sieben Zahlungsarten, die Verwaltung von Zahlungskonten samt Löschschutz (`409`) sowie das revisionssichere Stornieren von Zahlungen über `PAYMENT_STORNO` im Buchungsjournal.

## Wo Sie Zahlungen einsehen und buchen

- **Zentrales Zahlungsjournal:** Öffnen Sie **Auftrag → Zahlungen**, um sämtliche gebuchten Zahlungen und Erstattungen des Unternehmens chronologisch einzusehen, nach Belegart (**Alle Belegarten**, **Aufträge**, **Retouren**), Kunde, Zahlungsart oder Zeitraum zu filtern und per Klick direkt zum zugehörigen Auftrag oder zur Retoure zu springen.
- **Direkt am Beleg buchen:** Öffnen Sie einen Auftrag (**Auftrag → Auftrag**) oder eine Kundenretoure (**Auftrag → Retoure**), um neue Zahlungseingänge oder Rückzahlungen direkt am Beleg zu erfassen.

![Auftrag → Zahlungen: Zentrales Zahlungsjournal mit Filterleiste für Belegart, Kunde, Zahlungsart und Zeitraum](/docs/images/kb/mgmt/11-fulfillment-returns/payments-list.avif)

## Unterstützte Zahlungsarten

QuixPOS unterscheidet sieben standardisierte Zahlungsarten:
- **Banküberweisung** (`transfer`)
- **Barzahlung** (`cash`)
- **EC- / Kreditkarte** (`card`)
- **PayPal** (`paypal`)
- **SEPA-Lastschrift** (`sepa`)
- **Auf Rechnung** (`invoice`)
- **Sonstige** (`other`)

Bei synchronisierten **Kassenbons** aus der Android-App zeigt der Zahlungsdetail-Dialog unter **Auftrag → Zahlungen** zusätzlich — sofern vorhanden — das zugehörige POS-Terminal, Kartenzahlungs-Zusammenfassungen (z. B. SumUp-Details), Gegeben-/Wechselgeld-Angaben bei Barzahlung sowie die fiskalischen **TSE-Daten** an (inkl. Kopier-Schaltflächen).

![Zahlungsdetail-Dialog mit Zahlungsart, Konto, Belegverknüpfung und optionalen Terminal- bzw. TSE-Metadaten](/docs/images/kb/mgmt/11-fulfillment-returns/dialog-payment-detail.avif)

## Zahlung oder Erstattung erfassen

Für jede Zahlung auf einem Auftrag oder einer Retoure sind folgende Angaben erforderlich:
1. **Konto (`accountId`):** Ziel- bzw. Herkunftskonto (z. B. *Geschäftskonto*, *Kasse*, *PayPal*).
2. **Zahlungsart (`type`):** Eine der sieben Zahlungsarten oben.
3. **Betrag (`amount`):** Dezimalwert in Euro, **ungleich `0`**:
   - **Positiver Betrag (`+`)** = Zahlungseingang vom Kunden.
   - **Negativer Betrag (`-`)** = Erstattung / Rückzahlung an den Kunden (typisch bei [Kundenretouren](/docs/kundenretouren) oder Teilgutschriften).

Beim Speichern trägt QuixPOS die Zahlung im Beleg ein, schreibt sofort einen **`PAYMENT`**-Eintrag in das unveränderliche [Buchungsjournal](/docs/buchungsjournal-und-historie) und aktualisiert automatisch den bezahlten/offenen Saldo der Auftrags- und Retouren-Übersicht.

![Dialog zum Erfassen einer Zahlung oder Erstattung direkt am Auftrag](/docs/images/kb/mgmt/10-quotes-orders/dialog-order-payment-create.avif)

## Zahlung entfernen / stornieren (`PAYMENT_STORNO`)

Wenn eine Zahlung versehentlich falsch erfasst wurde, klicken Sie am Zahlungseintrag (in der Auftragsansicht oder unter **Auftrag → Zahlungen**) auf das Papierkorb-Symbol und bestätigen Sie die Sicherheitsabfrage:
- Die Zahlungszeile wird vom Auftrag gelöst und der offene Saldo neu berechnet.
- Im unveränderlichen **Buchungsjournal** bleibt die ursprüngliche `PAYMENT`-Buchung erhalten; QuixPOS ergänzt automatisch eine **`PAYMENT_STORNO`**-Gegenbuchung, sodass der Zahlungsverlauf jederzeit prüfbar bleibt.

![Bestätigungsdialog beim Löschen bzw. Stornieren einer Zahlung (erzeugt PAYMENT_STORNO im Journal)](/docs/images/kb/mgmt/11-fulfillment-returns/dialog-payment-delete-confirm.avif)

## Zahlungskonten und Löschschutz (`409`)

- Konten (z. B. Bankkonto, Barkasse, Zahlungsdienstleister) ordnen jede Zahlung eindeutig einem Finanzkonto zu und lassen sich optional direkt mit einem [FinTS 3.0 Bankkonto unter Einstellungen → Banking](/docs/banking-fints-konten) verknüpfen.
- **Löschschutz:** Ein Konto kann **nicht gelöscht** werden (**HTTP `409`**), solange noch mindestens eine Zahlung auf dieses Konto verweist.

## Verwandte Themen

- [Banking (FinTS 3.0): Bankkonten und Sparkasse-Zugänge einrichten](/docs/banking-fints-konten) — Bankzugänge unter `Einstellungen → Banking` anlegen und mit QuixPOS-Zahlungskonten verknüpfen
- [Angebote erstellen und in Aufträge/Bestellungen umwandeln](/docs/angebote-und-auftraege) — Zahlungen direkt an Bestellungen erfassen
- [Kundenretouren erfassen, einbuchen und erstatten](/docs/kundenretouren) — Negative Zahlungen für Erstattungen buchen
- [Buchungsjournal (Ledger), Artikel-Historie und globales Logbuch](/docs/buchungsjournal-und-historie) — `PAYMENT`- und `PAYMENT_STORNO`-Einträge nachvollziehen
- [Barzahlung, Wechselgeld und Glatter Betrag](/docs/barzahlung-und-wechselgeld) — Wie Barzahlungen aus der Android-Kasse übernommen werden
- [Kartenzahlung mit SumUp durchführen und abbrechen](/docs/sumup-kartenzahlung-ablauf) — Übertragung von SumUp-Kartenzahlungsdaten ins Backoffice
