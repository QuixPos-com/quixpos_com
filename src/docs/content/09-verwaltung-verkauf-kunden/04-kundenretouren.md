---
id: kundenretouren
title: Kundenretouren erfassen, einbuchen und erstatten
description: Dieses Dokument beschreibt die Abwicklung von Kundenrücksendungen unter Auftrag → Retoure in QuixPOS Mgmt: Retoure anlegen, Rücksendungen über…
---

# Kundenretouren erfassen, einbuchen und erstatten

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument beschreibt die Abwicklung von Kundenrücksendungen unter **Auftrag → Retoure** in QuixPOS Mgmt: Retoure anlegen, Rücksendungen über Retouren-Versandarten erfassen, zurückgesendete Ware mit positivem Bestandszugang wieder ins Lager einbuchen, Kaufpreiserstattungen als negative Zahlung verbuchen sowie die Abgrenzung zur Kassen-Retoure und Lieferantenretoure.

## Wo Sie Kundenretouren verwalten

Öffnen Sie in QuixPOS Mgmt **Auftrag → Retoure**. Dort sehen Sie die Übersicht aller Kundenretouren und können neue Rücksendungen erfassen oder bestehende Retouren öffnen.

![Auftrag → Retoure: Übersicht aller Kundenretouren](/docs/images/kb/mgmt/11-fulfillment-returns/retouren-list.avif)

> [!IMPORTANT]
> **Wichtige Abgrenzung der drei Retouren-Arten in QuixPOS:**
> - **Kundenretoure im Backoffice (`Auftrag → Retoure`):** Rücksendung eines Kunden zu einem Versand- oder Backoffice-Auftrag.
> - **Retoure direkt an der Android-Kasse:** Schnelle Rücknahme am Ladentisch direkt über die Kassenoberfläche — siehe [Bon abbrechen, Storno und Retoure an der Kasse](/docs/storno-retoure-und-gutschrift).
> - **Lieferantenretoure (`return`):** Rücksendung fehlerhafter Ware *an Ihren Lieferanten* (negativer Lagerbestand) — siehe [Wareneingang einbuchen und Lieferantenretouren](/docs/wareneingang-buchen-und-retouren).

## Schritt-für-Schritt: Kundenretoure abwickeln

### 1. Retoure anlegen

- Öffnen Sie **Auftrag → Retoure** und legen Sie eine neue Retoure an (automatische Belegnummer aus dem [Nummernkreis `retoure`](/docs/nummernkreise), typisch `RET-…`).
- Ordnen Sie den **Kunden** und die zurückgesendeten **Artikelpositionen** (mit Menge, Preis, Steuersatz sowie optionalen **`+ Interne Notiz`** / **`Intern:`** [nicht auf PDF] und **`+ Kommentar (PDF)`** / **`PDF-Kommentar:`**) zu.

![Formular zum Anlegen einer neuen Kundenretoure mit Retourendatum, Kunde, RET-Nummer und Positionen](/docs/images/kb/mgmt/11-fulfillment-returns/retoure-new.avif)

### 2. Rücksendung (Shipment) erfassen & Ware wieder einbuchen

- Über den Sendungsdialog (**Lieferscheine → + Liefern**) der Retoure erfassen Sie den Rückversand (QuixPOS bietet dabei bevorzugt [Versandarten](/docs/versandarten-und-dhl) an, die als **Retouren-Versandart** markiert sind).
- Sobald der Sendungsstatus auf **`shipped`** wechselt, bucht QuixPOS die Artikelzeilen **genau einmal** in das [Buchungsjournal](/docs/buchungsjournal-und-historie):
  - Buchungstyp **`RETOURE`** mit **positiver** Lagermenge (`WAREHOUSE` im gewählten Lager bzw. im Standardlager für bestandsgeführte Artikel).
  - Dadurch erhöht sich Ihr verfügbarer Lagerbestand sauber und revisionssicher.

### 3. Kaufpreis erstatten (Zahlung buchen)

- Erfassen Sie die Rückzahlung direkt an der Retoure über **Erstattungen / Zahlungen → + Erstattung** (gleicher Mechanismus wie bei [Auftragszahlungen](/docs/zahlungen-und-konten)).
- Wählen Sie das **Konto** (z. B. Geschäftskonto, Kasse, PayPal), die **Zahlungsart** und den **negativen Betrag** (negativer Betrag = Erstattung an den Kunden).
- Die Erstattung wird als `PAYMENT`-Eintrag im Buchungsjournal protokolliert und erscheint auch in der zentralen Liste unter **Auftrag → Zahlungen** (dort über den Belegart-Filter **Retouren** gezielt filterbar).

![Detailansicht einer Kundenretoure mit Positionen sowie den Bereichen „Lieferscheine“ und „Erstattungen / Zahlungen“](/docs/images/kb/mgmt/11-fulfillment-returns/retoure-detail.avif)

## Schutzregeln bei Kundenretouren (`409`)

- **Löschschutz:** Sobald für eine Kundenretoure bereits eine Sendung oder ein Journaleintrag (Wareneingang oder Erstattungszahlung) existiert, lässt sich die Retoure nicht mehr löschen (**HTTP `409`**).
- **Storno einer Erstattung:** Eine versehentlich falsch gebuchte Erstattung wird über das Entfernen der Zahlung sauber per **`PAYMENT_STORNO`**-Gegenbuchung im Journal ausgeglichen.
- **Keine Doppelbuchung:** Jede Retouren-Position kann nur genau einmal in den Lagerbestand eingebucht werden.

## Verwandte Themen

- [Konten verwalten sowie Zahlungen buchen und stornieren](/docs/zahlungen-und-konten) — Erstattungen (negative Zahlungen) buchen und prüfen
- [Auslieferungen, Versandstatus, Bestandsbuchung und Storno](/docs/auslieferung-und-versandstatus) — Sendungsstatus und Bestandsbuchung im Detail
- [Versandarten (Carriers), Pakete und DHL-Anbindung](/docs/versandarten-und-dhl) — Retouren-Versandarten (`isReverse`) anlegen
- [Bon abbrechen, Storno und Retoure an der Kasse](/docs/storno-retoure-und-gutschrift) — Sofortige Retoure direkt auf dem Android-Kassentablet
- [Wareneingang einbuchen und Lieferantenretouren](/docs/wareneingang-buchen-und-retouren) — Rücksendungen an Lieferanten statt von Kunden
