---
id: lieferanten-und-ek-konditionen
title: Lieferanten verwalten und Artikel-Lieferanten-Konditionen (VPE/EK)
description: Dieses Dokument erklärt, wie Sie unter Lieferung → Lieferanten neue Lieferanten anlegen, Adressen und Kontakte pflegen sowie im Artikel-Tab Supplier (oder…
---

# Lieferanten verwalten und Artikel-Lieferanten-Konditionen (VPE/EK)

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument erklärt, wie Sie unter **Lieferung → Lieferanten** neue Lieferanten anlegen, Adressen und Kontakte pflegen sowie im Artikel-Tab **Supplier** (oder direkt beim Wareneingang) Lieferanten-Artikelnummern, Einkaufspreise (EK netto), Steuersätze und Verpackungseinheiten (**VPE / `pu`**) verknüpfen. Zudem erläutert es den Löschschutz für Lieferanten mit bestehenden Belegen.

## Wo Sie Lieferanten verwalten

Lieferanten pflegen Sie zentral unter **Lieferung → Lieferanten** (sie sind im System als Geschäftspartner in der geschützten Systemgruppe **`Lieferanten`** hinterlegt). Alternativ können Sie direkt während der Erfassung eines neuen Wareneingangs unter **Lieferung → Neu** über **Lieferant anlegen** einen neuen Lieferanten erstellen.

![Lieferung → Lieferanten: Übersicht aller angelegten Lieferanten](/docs/images/kb/mgmt/08-deliveries-suppliers/suppliers-list.avif)

## Lieferanten anlegen und pflegen

- Tragen Sie Firmennamen, Anschriften und Ansprechpartner ein (analog zur Pflege von [Kunden](/docs/verwaltung-kunden-und-kundengruppen)).
- Jeder Lieferant besitzt einen eigenen Lieferantenkatalog, der alle mit ihm verknüpften Artikel samt Lieferanten-Artikelnummer, Gebindegröße und aktuellem Einkaufspreis auflistet.
- **Löschschutz (`409`):** Ein Lieferant kann nicht gelöscht werden, solange noch Wareneingänge, Retouren oder andere Belege auf ihn verweisen. Nur unreferenzierte Lieferanten lassen sich nach Bestätigung der Sicherheitsabfrage entfernen.

![Bestätigungsdialog „Lieferant löschen“ vor dem Entfernen eines Lieferanten ohne Belegreferenzen](/docs/images/kb/mgmt/08-deliveries-suppliers/dialog-confirm-delete-supplier.avif)

## Artikel-Lieferanten-Konditionen (Tab `Supplier` am Artikel)

Öffnen Sie einen Artikel in QuixPOS Mgmt und wechseln Sie auf die Registerkarte **Supplier** (bei [Vaterartikeln](/docs/artikeltypen-varianten-stueckliste-optionen) ist dieser Tab gesperrt, da Einkaufskonditionen immer auf den konkreten Varianten oder Einzelartikeln liegen):

![Artikel-Tab „Supplier“ mit verknüpften Lieferantenkonditionen, Lieferanten-Artikelnummern, VPE und EK netto](/docs/images/kb/mgmt/08-deliveries-suppliers/article-tab-supplier-populated.avif)

| Feld | Bedeutung & Regeln |
| :--- | :--- |
| **Lieferant** | Ausgewählter Lieferant aus dem Lieferantenverzeichnis. Ein Artikel kann beliebig viele Lieferanten in priorisierter Reihenfolge haben. |
| **Lieferanten-Artikelnummer (`LiefArtNr`)** | Artikelnummer des Lieferanten auf dessen Lieferscheinen und Rechnungen. Ermöglicht später die automatische Zuordnung beim [Belegscan](/docs/wareneingang-und-belegscan). |
| **VPE (`pu`, Verpackungseinheit)** | Anzahl einzeln verkaufbarer Einheiten pro eingekauftem Gebinde (Standard **`1`**, muss `> 0` sein). |
| **EK Netto (`net`)** | Einkaufspreis **netto in Euro** (Dezimalwert) für eine vollständige **VPE** (nicht pro Einzelstück innerhalb der VPE!). |
| **Steuersatz (`tax`)** | Mehrwertsteuersatz beim Einkauf in Prozent (z. B. `7 %` oder `19 %`). |

Über den Bearbeitungs- bzw. Hinzufügen-Dialog im Tab **Supplier** pflegen Sie alle Konditionsfelder für den jeweiligen Lieferanten gebündelt an einer Stelle:

![Dialog zur Pflege von Lieferant, Lieferanten-Artikelnummer, VPE und EK netto](/docs/images/kb/mgmt/08-deliveries-suppliers/dialog-article-supplier.avif)

## Die VPE-Logik (`pu`) richtig anwenden

Die korrekte Einstellung von **VPE (`pu`)** ist entscheidend, weil der Wareneingang später **`Menge × VPE`** in das Lager einbucht:

- **`20 Boxen á 10 Stück`** (Sie verkaufen einzelne Boxen) → `pu = 20`.
- **`10 Gläser á 100 Filter`** (Sie verkaufen die 10 Gläser einzeln) → `pu = 10`.
- **`20er Display`** (Sie verkaufen die 20 Artikel aus dem Display einzeln) → `pu = 20`.
- **`100 Stück`** (Sie verkaufen die gesamte Packung als eine Einheit) → `pu = 1`.
- Der **EK Netto** bezieht sich immer auf **eine volle VPE** (also z. B. den Nettopreis eines kompletten 20er-Displays).

## Automatische Aktualisierung beim Wareneingang

Wenn Sie unter **Lieferung → Neu** einen Wareneingang für einen Lieferanten speichern, aktualisiert QuixPOS automatisch die passenden Artikel-Lieferanten-Verknüpfungen (`VPE / pu`, `EK Netto` und `Steuersatz`), sodass künftige Belegscans und Nachbestellungen sofort mit den aktuellen Einkaufskonditionen arbeiten.

## Verwandte Themen

- [Wareneingang erfassen mit PDF-/Rechnungs-Belegscan und OCR](/docs/wareneingang-und-belegscan) — Lieferanten-Artikel automatisch beim Scannen von Rechnungen zuordnen
- [Wareneingang einbuchen und Lieferantenretouren](/docs/wareneingang-buchen-und-retouren) — Wie `Menge × VPE` im Lager gebucht wird
- [Artikel anlegen, Stammdaten pflegen und Artikel löschen](/docs/artikel-anlegen-und-stammdaten) — Registerkarte `Supplier` in der Artikel-Detailansicht
- [Kundenstamm, Adressen, Kontakte und Kundengruppen](/docs/verwaltung-kunden-und-kundengruppen) — Geschützte Systemgruppe `Lieferanten`
- [Fehlerbehebung: Löschen, Bestandsbuchung und Versand blockiert (400/409)](/docs/verwaltung-loesch-und-buchungsfehler) — Warum ein Lieferant mit Belegen nicht gelöscht werden kann
