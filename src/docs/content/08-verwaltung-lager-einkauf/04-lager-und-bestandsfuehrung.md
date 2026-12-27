---
id: lager-und-bestandsfuehrung
title: Lagerorte, Bestandsverfolgung und manuelle Bestandskorrekturen
description: Dieses Dokument zeigt, wie Administratoren unter Artikel → Lager Lagerorte anlegen, sortieren und verwalten, wie die Bestandsverfolgung (track_stock) je…
---

# Lagerorte, Bestandsverfolgung und manuelle Bestandskorrekturen

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument zeigt, wie Administratoren unter **Artikel → Lager** Lagerorte anlegen, sortieren und verwalten, wie die Bestandsverfolgung (`track_stock`) je Artikel ein- und ausgeschaltet wird und wie manuelle Bestandskorrekturen funktionieren. Außerdem erklärt es alle Schutzregeln (Standardlager, automatische Null-Ausbuchung beim Deaktivieren, Sperren bei Vaterartikeln und Stücklisten sowie Lager-Löschschutz).

## Lagerorte verwalten (`Artikel → Lager`)

Öffnen Sie in QuixPOS Mgmt **Artikel → Lager**, um alle Lagerorte Ihres Unternehmens einzusehen und zu pflegen:

- **Neues Lager anlegen (nur Administratoren):** Geben Sie den Lagernamen in das Such-/Eingabefeld ein und klicken Sie auf **Hinzufügen** (oder drücken Sie `Enter`). Mitarbeiter ohne Admin-Rolle können die Liste einsehen und filtern, aber keine Lager anlegen oder umsortieren.
- **Reihenfolge & Standardlager:** Administratoren können die Lager per Drag-and-Drop umsortieren. Das **oberste Lager** (niedrigste Sortierposition, bei Gleichstand niedrigste ID) dient systemweit als **Standardlager**, wenn bei einer automatischen Buchung (z. B. Kassenverkauf oder Wareneingang ohne explizite Lagerauswahl) kein bestimmtes Lager vorgegeben wird.
- **Lager löschen — Schutzregeln (`409`):** Ein Lagerort kann **nicht gelöscht** werden, wenn:
  1. bereits Buchungszeilen im [Buchungsjournal](/docs/buchungsjournal-und-historie) auf dieses Lager verweisen, **oder**
  2. es das **letzte verbleibende Lager** des Unternehmens ist, während noch mindestens ein Artikel mit aktivierter Bestandsverfolgung existiert.

![Artikel → Lager: Lagerorte anlegen und per Drag-and-Drop sortieren](/docs/images/kb/mgmt/03-master-data/warehouses-list.avif)

![Löschschutz (409): Hinweis „Warehouse in use in ledger“ beim Versuch, ein im Journal bebuchtes Lager zu löschen](/docs/images/kb/mgmt/11-fulfillment-returns/error-delete-warehouse-with-ledger.avif)

## Bestandsverfolgung pro Artikel ein- und ausschalten

In der **Lager-Kachel** jeder Artikel-Detailansicht (oder direkt während [Wareneingang](/docs/wareneingang-buchen-und-retouren) und [Inventur](/docs/inventur)) aktivieren oder deaktivieren Sie die Bestandsverfolgung für diesen Artikel:

- **Voraussetzungen zum Aktivieren (`ein`):**
  - Es muss mindestens **ein Lagerort** unter **Artikel → Lager** angelegt sein.
  - Bei **Vaterartikeln** ist die Bestandsverfolgung grundsätzlich **verboten** (Fehler `400`: *„A parent article cannot have stock“*), da Bestände ausschließlich an den verkaufbaren Kindartikeln geführt werden.
- **Wichtige Folge beim Deaktivieren (`aus`):**
  - Schalten Sie die Bestandsverfolgung bei einem Artikel ab, der noch positive oder negative Lagerbestände hat, erzeugt QuixPOS **automatisch ausgleichende `WAREHOUSE`-Buchungen im Buchungsjournal**, die jeden Lagerort dieses Artikels sauber auf **`0`** stellen.

## Wie der Bestand berechnet wird

QuixPOS speichert Bestände nicht als bloße überschreibbare Zahl: Der tatsächliche Lagerbestand eines Artikels leitet sich immer lückenlos als **Summe aller Lagerbuchungen** im unveränderlichen [Buchungsjournal](/docs/buchungsjournal-und-historie) ab (zuzüglich synchronisierter Bestandsübersichten für schnelle Anzeige).

## Manuelle Bestandskorrekturen

Wenn Sie den Bestand eines einzelnen Artikels korrigieren möchten (z. B. Bruch, Schwund, Fund oder Anfangsbestand):

1. Öffnen Sie den Artikel und klicken Sie in der Lager-Kachel auf die Korrektur-Funktion (oder nutzen Sie für viele Artikel hintereinander die [Inventur](/docs/inventur)).
2. Wählen Sie das **Lager**, geben Sie die **Bestandsänderung** (ungleich `0`) bzw. den neuen Bestand ein und ergänzen Sie einen **Buchungstext** (Grund der Korrektur).
3. Beim Speichern erstellt QuixPOS im Hintergrund einen Korrekturbeleg (`adjustment`), schreibt die `WAREHOUSE`-Buchung ins Journal und protokolliert die Änderung in der Artikel-Historie. Alle verbundenen Browser-Oberflächen aktualisieren Bestand, Journal und Artikelliste sofort in Echtzeit.

![Dialog zur manuellen Bestandskorrektur am Artikel mit Lagerauswahl, Bestandsänderung und Buchungstext](/docs/images/kb/mgmt/06-article-detail/dialog-stock-adjust-filled.avif)

## Typische Fehlermeldungen & Grenzen bei Bestandskorrekturen

| Fehlermeldung / Code | Ursache | Lösung |
| :--- | :--- | :--- |
| `409` — *Stock tracking is disabled for article …* | Bestandsverfolgung ist für diesen Artikel deaktiviert | Bestandsverfolgung am Artikel aktivieren (mind. 1 Lager nötig) |
| `409` — *Insufficient stock* | Ausbuchung würde den Bestand unter das zulässige Minimum bzw. verfügbaren Bestand drücken | Aktuellen Bestand je Lager prüfen und realistische Menge buchen |
| `400` — *A parent article cannot have stock* | Versuch, Bestand auf einem Vaterartikel zu buchen | Konkrete verkaufbare Variante (Kindartikel) auswählen |
| `400` — *A Stückliste cannot have manual stock adjustments* | Versuch, Bestand direkt auf einer Stückliste zu korrigieren | Stattdessen Bestände der einzelnen physischen Komponenten korrigieren |

## Verwandte Themen

- [Inventur durchführen und Bestände abgleichen](/docs/inventur) — Schnelle Sammel-Bestandskorrektur per Barcodescanner
- [Wareneingang einbuchen und Lieferantenretouren](/docs/wareneingang-buchen-und-retouren) — Regulärer Bestandszugang über Lieferungen
- [Buchungsjournal (Ledger), Artikel-Historie und globales Logbuch](/docs/buchungsjournal-und-historie) — Vollständige Nachvollziehbarkeit aller Bestandsbewegungen
- [Artikeltypen: Einzelartikel, Varianten (Vater/Kind), Stückliste und Optionsliste](/docs/artikeltypen-varianten-stueckliste-optionen) — Virtueller Bestand bei Stücklisten und Regeln für Vaterartikel
- [Fehlerbehebung: Löschen, Bestandsbuchung und Versand blockiert (400/409)](/docs/verwaltung-loesch-und-buchungsfehler) — Hilfe bei gesperrten Bestands- oder Löschaktionen
