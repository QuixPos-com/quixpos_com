---
id: buchungsjournal-und-historie
title: Buchungsjournal (Ledger), Artikel-Historie und globales Logbuch
description: Dieses Dokument erklärt die drei Nachweis- und Protokollansichten unter Infos in QuixPOS Mgmt: das revisionssichere, unveränderliche Buchungsjournal (Infos…
---

# Buchungsjournal (Ledger), Artikel-Historie und globales Logbuch

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument erklärt die drei Nachweis- und Protokollansichten unter **Infos** in QuixPOS Mgmt: das revisionssichere, unveränderliche **Buchungsjournal (`Infos → Journal`)** mit kryptografischer Hash-Kette, die **Artikel-Historie (`Infos → Artikel-Historie`)** sowie das **globale Logbuch (`Infos → Logbuch`)** — einschließlich Zeitfilter (`seekMonths`) und Bedeutung aller Buchungstypen.

## Wo Sie die Protokolle finden

Öffnen Sie im Hauptmenü **Infos** und wählen Sie eines der drei Protokoll-Untermenüs:
- **`Infos → Journal`** — Unveränderliches Bestands- und Zahlungsjournal (Audit-Ledger)
- **`Infos → Artikel-Historie`** — Verlauf aller Stammdaten-, Preis- und Bestandsänderungen über alle Artikel (einzelartikelbezogen auch im Artikel-Tab **History**)
- **`Infos → Logbuch`** — Globale System- und Unternehmens-Änderungshistorie

Alle drei Ansichten laden Einträge stückweise in 50er-Blöcken nach und bieten eine Filterleiste, mit der Sie gezielt **in die Vergangenheit zurückspringen** können (Monats-/Jahres-Versatz bis zu `1.200` Monate zurück; `0` = bis heute, `-1` = Einträge älter als 1 Monat usw.).

## 1. Buchungsjournal (`Infos → Journal`)

Das Buchungsjournal ist das revisionssichere Herzstück der Bestands- und Zahlungsbuchhaltung in QuixPOS:

- **Unveränderlich (Append-only) & manipulationssicher:** Einmal geschriebene Journalzeilen werden **niemals geändert oder gelöscht**. Jede neue Zeile wird kryptografisch über eine **SHA-512-Hash-Kette** mit der vorherigen Zeile verkettet.
- **Storno statt Löschen:** Wird beispielsweise eine Zahlung oder eine gebuchte Auslieferung storniert, bleibt der ursprüngliche Eintrag erhalten und das System fügt eine Gegenbuchung (`PAYMENT_STORNO` bzw. `STORNO`) hinzu.
- **Angezeigte Spalten:** Zeitstempel, Buchungstyp, Artikelnummer (SKU — per Klick springen Sie direkt zum Artikel), Vorzeichen-Menge (`+` / `-`) und Buchungstext.

![Infos → Journal: Unveränderliches Buchungsjournal (Audit-Ledger) mit Zeitfilter und Buchungstypen](/docs/images/kb/mgmt/12-infos-stats/infos-ledgerhistory.avif)

### Übersicht der Buchungstypen im Journal

| Anzeige in `Infos → Journal` / Interner Typ | Bedeutung |
| :--- | :--- |
| **Annahme** (`ACCEPTANCE`) | Eingebuchter Wareneingang einer Lieferung |
| **Lager** (`WAREHOUSE`) | Konkrete physische Bestandszu- oder -abbuchung in einem Lagerort (inkl. `Menge × VPE` oder Null-Ausbuchung beim Abschalten von `track_stock`) |
| **Korrektur** (`ADJUSTMENT` / `STOCK_ADJUST`) | Manuelle Bestandskorrektur |
| **Inventur** (`INVENTORY`) | Bestandsabgleich aus der Inventur |
| **Verkauf** (`SALE` / `OUTBOUND` / `SHIPMENT`) | Warenausgang durch Kassenverkauf oder versendete Bestellung |
| **Retoure** (`RETURN` / `RETOURE`) | Lieferantenretoure (Abgang) oder Kundenretoure (Zugang) |
| **Lieferung** (`DELIVERY`) | Lieferbezogener Journaleintrag |
| **Zahlung / Storno** (`PAYMENT`, `PAYMENT_STORNO`, `STORNO`) | Gebuchte oder stornierte Auftrags-/Retourenzahlungen sowie Auslieferungs-Stornos |

## 2. Artikel-Historie (`Infos → Artikel-Historie` & Artikel-Tab `History`)

- Zeigt chronologisch alle Änderungen an Artikeln im Unternehmen: Zeitstempel, SKU, Artikelname und Beschreibung der Änderung (z. B. Preisänderungen, Namensänderungen, Bestandsanpassungen) samt ausführendem Benutzer.
- Ein Klick auf eine Zeile öffnet direkt die entsprechende Artikel-Detailansicht.
- Möchten Sie nur die Historie eines einzelnen Artikels prüfen, öffnen Sie direkt im Artikel die Registerkarte **History**.

![Infos → Artikel-Historie: Unternehmensweiter Verlauf aller Artikeländerungen](/docs/images/kb/mgmt/12-infos-stats/infos-articlehistory.avif)

![Artikel-Tab „History“: Chronologische Änderungen gezielt für einen einzelnen Artikel](/docs/images/kb/mgmt/06-article-detail/article-tab-history-populated.avif)

## 3. Globales Logbuch (`Infos → Logbuch`)

- Protokolliert unternehmensweite Ereignisse und administrative Änderungen mit Datum/Uhrzeit, ausführender Benutzer-ID (`User #<ID>`) und Ereignistext.
- Eignet sich ideal, um im Team nachzuvollziehen, wann größere Konfigurations- oder Statusänderungen erfolgt sind.

![Infos → Logbuch: Globale Ereignis- und Änderungshistorie des Unternehmens](/docs/images/kb/mgmt/12-infos-stats/infos-globalhistory.avif)

## Verwandte Themen

- [Lagerorte, Bestandsverfolgung und manuelle Bestandskorrekturen](/docs/lager-und-bestandsfuehrung) — Wie sich der Lagerbestand exakt aus dem Buchungsjournal ableitet
- [Wareneingang einbuchen und Lieferantenretouren](/docs/wareneingang-buchen-und-retouren) — Journalbuchungen bei Wareneingang und Lieferantenretoure
- [Auslieferungen, Versandstatus, Bestandsbuchung und Storno](/docs/auslieferung-und-versandstatus) — Journalbuchungen (`SHIPMENT`, `STORNO`) beim Versand
- [Konten verwalten sowie Zahlungen buchen und stornieren](/docs/zahlungen-und-konten) — Zahlungs- und Stornobuchungen (`PAYMENT`, `PAYMENT_STORNO`)
- [Statistiken und Umsatzauswertungen](/docs/statistiken-und-auswertungen) — Kennzahlen und Zeitreihen unter `Infos → Statistik`
