---
id: verwaltung-loesch-und-buchungsfehler
title: Fehlerbehebung: Löschen, Bestandsbuchung und Versand blockiert (400/409)
description: Dieses Dokument entschlüsselt alle wichtigen Geschäftsregel-Sperren (HTTP 400 und 409) in QuixPOS Mgmt: warum sich bestimmte Artikel, Kategorien, Lager…
---

# Fehlerbehebung: Löschen, Bestandsbuchung und Versand blockiert (400/409)

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument entschlüsselt alle wichtigen Geschäftsregel-Sperren (HTTP `400` und `409`) in QuixPOS Mgmt: warum sich bestimmte Artikel, Kategorien, Lager, Kunden, Kundengruppen, Lieferanten, Belege, Auslieferungen, Konten oder POS-Terminals nicht löschen lassen, warum Bestandskorrekturen oder Doppelbuchungen abgelehnt werden und was stattdessen der richtige Weg ist.

QuixPOS schützt Buchhaltung, Lagerbestand und das unveränderliche SHA-512-Buchungsjournal durch harte Schutzregeln. Eine `400`- oder `409`-Meldung ist daher kein Systemabsturz, sondern weist auf eine konkrete fachliche Bedingung hin:

## 1. Artikel & Kategorien

| Fehlermeldung / Situation | Code | Ursache | Richtige Lösung |
| :--- | :---: | :--- | :--- |
| **Vaterartikel mit Varianten löschen** (`Article has children`) | `400` | Direkter API-Aufruf ohne `cascade=true` bei vorhandenen Kindartikeln | In QuixPOS Mgmt führt **Artikel → Einstellungen → Artikel löschen** automatisch durch die zweistufige Sicherheitsabfrage (**Artikel hat Varianten** → **Endgültig rekursiv löschen?**) zum rekursiven Löschen (alternativ Kindartikel einzeln lösen/löschen). Achtung: Hat auch nur ein Kindartikel noch Bestand ungleich `0`, blockiert der Server weiterhin mit **`409`** — siehe [Artikel anlegen & löschen](/docs/artikel-anlegen-und-stammdaten). |
| **Artikel lässt sich nicht löschen** (Bestand vorhanden) | `409` | Artikel hat noch einen Lagerbestand ungleich `0` | Bestand per Bestandskorrektur auf `0` ausbuchen oder Bestandsverfolgung deaktivieren (bucht offene Salden automatisch auf `0` aus). |
| **Artikel kann nicht vereint werden** | UI | Vaterartikel und Stücklisten sind vom Zusammenführen ausgeschlossen | Nur reguläre Einzelartikel oder einfache Varianten-Endprodukte lassen sich vereinen. |
| **Kategorie lässt sich nicht löschen** | `400` / `409` | Wurzelkategorie (`400`, niemals löschbar) oder enthält noch Unterkategorien/Artikel (`409`) | Artikel/Unterkategorien verschieben oder ausdrücklich **Kategorie rekursiv löschen** nutzen — siehe [Kategorien](/docs/kategorien-und-sortimentsbaum). |
| **Ungültige EAN / Doppelte EAN** | `400` | EAN hat nicht 8, 12, 13 oder 14 Ziffern, falsche GS1-Prüfziffer oder existiert bereits am Artikel | Prüfziffer korrigieren und nur gültige GS1-Barcodes ohne Duplikate speichern. |
| **Stückliste als Vaterartikel / Vaterartikel mit Preis/Bestand/Lieferant** | `400` | Unzulässige Artikeltyp-Kombination | Regeln der [Artikeltypen-Matrix](/docs/artikeltypen-varianten-stueckliste-optionen) beachten: Preise, Bestand, Gewicht, Versandklassen und Lieferanten gehören immer auf die verkaufbaren Endprodukte. |

![Löschschutz-Fehlermeldung (400) beim Versuch, einen Vaterartikel mit Kindvarianten zu löschen](/docs/images/kb/mgmt/06-article-detail/error-delete-parent-with-children.avif)

![Löschschutz-Fehlermeldung (409) beim Versuch, einen Artikel mit aktivem Lagerbestand zu löschen](/docs/images/kb/mgmt/06-article-detail/error-delete-article-with-stock.avif)

## 2. Lager, Wareneingang & Inventur

| Fehlermeldung / Situation | Code | Ursache | Richtige Lösung |
| :--- | :---: | :--- | :--- |
| **`Stock tracking is disabled for article …`** | `409` | Bestandsverfolgung (`track_stock`) ist für den Artikel ausgeschaltet | Bestandsverfolgung am Artikel (oder direkt im Wareneingangs-/Inventurdialog) aktivieren — siehe [Lager & Bestandsführung](/docs/lager-und-bestandsfuehrung). |
| **`A parent article cannot have stock` / `A Stückliste cannot have manual stock adjustments`** | `400` | Bestandskorrektur auf Vaterartikel oder Stückliste versucht | Bestand bei Varianten auf dem **Kindartikel**, bei Stücklisten auf den **physischen Einzelkomponenten** buchen. |
| **`Insufficient stock`** | `409` | Zu wenig Bestand im gewählten Lager für Versand oder negative Korrektur | Bestand im Ziel-Lager prüfen, ggf. Wareneingang einbuchen oder Inventur durchführen. |
| **`Delivery line already accepted on ledger`** | `409` | Lieferposition wurde bereits eingebucht (Schutz vor Doppelbuchung) | Nichts weiter tun — Buchung ist bereits im [Buchungsjournal](/docs/buchungsjournal-und-historie) enthalten. |
| **Lagerort lässt sich nicht löschen** | `409` | Lager hat bereits Journalbuchungen **oder** ist das letzte Lager bei aktiven bestandsgeführten Artikeln | Lager mit Historie behalten (umbenennen/nach unten sortieren) oder zuerst ein Ersatzlager anlegen. |

![Löschschutz-Fehlermeldung (409) beim Versuch, ein Lager mit vorhandenen Buchungen zu löschen](/docs/images/kb/mgmt/11-fulfillment-returns/error-delete-warehouse-with-ledger.avif)

![Warnhinweis im Dialog „Lieferung verbuchen“, solange kein Ziellager ausgewählt ist](/docs/images/kb/mgmt/08-deliveries-suppliers/dialog-book-delivery.avif)

## 3. Verkauf, Versand, Kunden, Konten & Terminals

| Fehlermeldung / Situation | Code | Ursache | Richtige Lösung |
| :--- | :---: | :--- | :--- |
| **`Shipped shipment cannot be deleted` / `Shipment already cancelled`** | `409` | Auslieferung enthält bereits versendete Pakete (`shipped`) oder ist schon storniert (`cancelled` ist Endzustand) | Für bereits versendete Ware eine [Kundenretoure](/docs/kundenretouren) erfassen; Trackingcode/Carrier lassen sich an einer versendeten Sendung ohne Neubuchung korrigieren. |
| **Auftrag, Lieferung, Retoure oder Lieferantenretoure nicht löschbar** | `409` | Beleg hat bereits Journalbuchungen oder verknüpfte Auslieferungen | Gebuchte Belege sind revisionssicher gesperrt — Korrekturen erfolgen über Storno-Gegenbuchung, Retoure oder Zahlungsstorno. |
| **Konto mit Zahlungen nicht löschbar** | `409` | Auf das Zahlungskonto verweist noch mindestens eine Zahlung | Öffnen Sie [Auftrag → Konten](/docs/zahlungen-und-konten) und nutzen Sie **Konto zusammenführen**, um alle Zahlungen und FinTS-Zuordnungen auf ein Zielkonto zu übertragen und das alte Konto sauber zu entfernen. |
| **Kunde / Lieferant / Versandart / POS-Terminal nicht löschbar** | `409` | Noch durch bestehende Belege, Pakete oder Sendungen referenziert | Datensatz erhalten (z. B. POS-Terminal deaktivieren oder entkoppeln statt löschen). |
| **Kundengruppe `POS` oder `Lieferanten` nicht löschbar** | `409` | Geschützte Systemgruppen | Systemgruppen können niemals gelöscht werden. *(Achtung: Eigene Gruppen ohne Beleg-Sperre löschen ihre Kunden und Gruppenpreise kaskadierend mit!)* |
| **Letzter Administrator nicht entfernbar / herabstufbar** | `409` | Unternehmen muss mindestens einen Administrator behalten | Zuerst einem anderen Mitglied die Rolle **Administrator** geben — siehe [Unternehmen & Mitglieder](/docs/unternehmen-und-mitglieder). |

Auch bei Unternehmens-Stammdaten greifen strenge Validierungsregeln: Unzulässige Werte wie Steuersätze außerhalb von `0–100 %` werden direkt im Formular abgewiesen.

![Validierungsfehler (400) bei ungültigem Steuersatz über 100 % in der Unternehmens-Einrichtung](/docs/images/kb/mgmt/01-auth-shell/dialog-company-setup-tax-error.avif)

## Verwandte Themen

- [Artikeltypen: Einzelartikel, Varianten (Vater/Kind), Stückliste und Optionsliste](/docs/artikeltypen-varianten-stueckliste-optionen) — Erlaubte und gesperrte Artikel-Kombinationen
- [Lagerorte, Bestandsverfolgung und manuelle Bestandskorrekturen](/docs/lager-und-bestandsfuehrung) — Bestandsregeln und Lager-Löschschutz
- [Auslieferungen, Versandstatus, Bestandsbuchung und Storno](/docs/auslieferung-und-versandstatus) — Die drei Fälle beim Löschen/Stornieren von Auslieferungen
- [Buchungsjournal (Ledger), Artikel-Historie und globales Logbuch](/docs/buchungsjournal-und-historie) — Warum Storno-Gegenbuchungen statt Löschen erfolgen
- [Wareneingang einbuchen und Lieferantenretouren](/docs/wareneingang-buchen-und-retouren) — Doppelbuchungsschutz beim Wareneingang
