---
id: wareneingang-buchen-und-retouren
title: Wareneingang einbuchen und Lieferantenretouren
description: Dieses Dokument erklärt, wie Sie einen gespeicherten Wareneingang über den Buchungsdialog in das gewünschte Lager einbuchen (inkl.
---

# Wareneingang einbuchen und Lieferantenretouren

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument erklärt, wie Sie einen gespeicherten Wareneingang über den Buchungsdialog in das gewünschte Lager einbuchen (inkl. VPE-Umrechnung, direktem Aktivieren der Bestandsverfolgung und Schutz gegen Doppelbuchungen) sowie wie Lieferantenretouren gebucht werden und warum gebuchte Belege nicht mehr gelöscht werden können.

## Wo Sie Wareneingänge einbuchen

Öffnen Sie den gewünschten Wareneingang über **Lieferung → Liste** (oder direkt nach dem Speichern unter **Lieferung → Neu**) und starten Sie über **Lieferung verbuchen** den Dialog zum **Einbuchen** (komplette Lieferung oder einzelne Positionen).

![Gespeicherter, noch ungebuchter Wareneingang mit der Schaltfläche „Lieferung verbuchen“](/docs/images/kb/mgmt/08-deliveries-suppliers/delivery-detail-unbooked.avif)

## Ablauf beim Einbuchen eines Wareneingangs

1. **Ziellager prüfen:**
   - Existiert genau ein Lagerort, wählt der Dialog dieses Lager automatisch vor. Bei mehreren Lagerorten wählen Sie das gewünschte Ziellager aus.
   - Wird auf Serverebene kein Lager angegeben, greift automatisch das **erste Lager** Ihres Unternehmens (nach Sortierreihenfolge, dann ID; existiert noch gar kein Lager, schlägt die Buchung fehl).
2. **Buchungstext prüfen:** Standardmäßig vorbelegt mit der externen Belegnummer oder `Lieferung <Nummer>` (kann frei angepasst werden).
3. **Bestandsverfolgung direkt im Dialog aktivieren:**
   - Ist bei einem enthaltenen Artikel die Bestandsverfolgung (`track_stock`) noch ausgeschaltet, können Sie sie direkt in der Buchungstabelle per Klick aktivieren (*„Lagerbestand für … aktiviert.“*), ohne den Wareneingang verlassen zu müssen.
4. **Mengen prüfen & buchen:**
   - Der Dialog zeigt pro Position die noch offenen Restmengen an. Sie können **alle offenen Mengen** oder gezielt ausgewählte Zeilen einbuchen (maximal 1.000 Positionen pro Sammelbuchung).
   - **Berechnung im Lager:** Für Artikel mit aktiver Bestandsverfolgung bucht QuixPOS exakt **`Menge × VPE (pu)`** als Zugang (`ACCEPTANCE` + `WAREHOUSE`) in das unveränderliche [Buchungsjournal](/docs/buchungsjournal-und-historie) ein.
   - **Negative Positionen auf einer Lieferung** werden automatisch als **`RETURN`**-Eintrag verarbeitet.

![Dialog „Lieferung verbuchen“ im buchungsbereiten Zustand mit ausgewähltem Ziellager und Buchungsmengen](/docs/images/kb/mgmt/08-deliveries-suppliers/dialog-book-delivery-ready.avif)

Nach Abschluss der Buchung wechselt der Status rechts auf **Vollständig gebucht** und alle erzeugten Lagerzugänge erscheinen direkt in der Buchungsübersicht unterhalb der Positionstabelle:

![Vollständig eingebuchter Wareneingang mit Statusanzeige und protokollierten Lagerzugängen](/docs/images/kb/mgmt/08-deliveries-suppliers/delivery-detail.avif)

Über **PDF erstellen** erzeugen und betrachten Sie jederzeit das zugehörige **Wareneingangs-PDF** (zum Abhaken oder Archivieren) direkt als Vorschau am Beleg:

![Erzeugtes Wareneingangs-PDF direkt als Vorschau am Beleg](/docs/images/kb/mgmt/08-deliveries-suppliers/delivery-pdf-preview.avif)

## Schutz gegen Doppelbuchung und Löschschutz (`409`)

- **Jede Lieferposition kann nur genau einmal eingebucht werden:** Ein erneuter Buchungsversuch für eine bereits eingebuchte Position wird vom Server atomar mit **HTTP `409`** (*„Delivery line already accepted on ledger“*) abgewiesen.
- **Kein Löschen nach Buchung:** Sobald ein Wareneingang (oder eine Lieferantenretoure) Buchungen im Journal erzeugt hat, ist der Beleg gegen Löschen gesperrt (**HTTP `409`**), um die lückenlose Nachvollziehbarkeit des Bestandsjournals sicherzustellen. Nur noch ungebuchte Belege lassen sich löschen.

## Lieferantenretouren (Rücksendung an Lieferanten)

Wenn Sie gelieferte Ware (z. B. beschädigt oder falsch geliefert) an den Lieferanten zurücksenden:

1. Legen Sie eine **Lieferantenretoure** (`return`) mit dem Lieferanten und den zurückgesendeten Positionen inkl. Menge, VPE sowie optionalen **`+ Interne Notiz`** (`Intern:`, nicht auf PDF) bzw. **`+ Kommentar (PDF)`** (`PDF-Kommentar:`) an.
2. **Einbuchen der Lieferantenretoure:** Beim Buchen schreibt QuixPOS jede Position genau einmal als **`RETURN`** mit negativem Lagerbestandseffekt (**`-abs(Menge) × VPE`**) für bestandsgeführte Artikel in das Buchungsjournal und aktualisiert die Retouren-Übersicht mit den gebuchten Positions- und Mengenzählern (`bookedPositions`, `bookedQuantity`, `isBooked`).
3. Auch hier verhindert eine atomare Sperre jede Doppelbuchung (**HTTP `409`**, *„Return line already booked on ledger“*), und bereits gebuchte Retouren sind dauerhaft vor dem Löschen geschützt.

> **Abgrenzung:** Rücksendungen von **Kunden** an Ihren Shop (mit positivem Bestandszugang und optionaler Kaufpreis-Erstattung) werden unter [Auftrag → Retoure](/docs/kundenretouren) abgewickelt.

## Verwandte Themen

- [Wareneingang erfassen mit PDF-/Rechnungs-Belegscan und OCR](/docs/wareneingang-und-belegscan) — Wareneingangsbeleg vorbereiten und speichern
- [Lagerorte, Bestandsverfolgung und manuelle Bestandskorrekturen](/docs/lager-und-bestandsfuehrung) — Lagerorte anlegen und Bestandsverfolgung verstehen
- [Buchungsjournal (Ledger), Artikel-Historie und globales Logbuch](/docs/buchungsjournal-und-historie) — Wie `ACCEPTANCE`, `WAREHOUSE` und `RETURN` im Journal erscheinen
- [Kundenretouren erfassen, einbuchen und erstatten](/docs/kundenretouren) — Abgrenzung zur Rücksendung durch Endkunden
- [Fehlerbehebung: Löschen, Bestandsbuchung und Versand blockiert (400/409)](/docs/verwaltung-loesch-und-buchungsfehler) — Lösungen bei Doppelbuchungs- oder Löschschutz-Fehlern
