---
id: preise-steuern-und-staffelpreise
title: Preise, Steuersätze und kundengruppenspezifische Staffelpreise
description: Dieses Dokument erklärt, wie in QuixPOS Mgmt Verkaufspreise (Brutto und Netto), Steuersätze, Mengeneinheiten für die Grundpreisangabe sowie kundengruppen…
---

# Preise, Steuersätze und kundengruppenspezifische Staffelpreise

[badge:QuixPOS Mgmt:default] [badge:Android-App (QuixPOS):default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument erklärt, wie in QuixPOS Mgmt Verkaufspreise (Brutto und Netto), Steuersätze, Mengeneinheiten für die Grundpreisangabe sowie kundengruppen- und mengenabhängige Staffelpreise (als Festpreis oder prozentualer Rabatt mit Rundungsregeln) gepflegt werden. Außerdem beschreibt es die automatische Preis-Rangfolge an der Android-Kasse.

## Grundprinzip: Netto-Speicherung, Brutto-Eingabe und Steuersätze

Alle Verkaufspreise werden in der Preis-Kachel der Artikel-Detailansicht gepflegt (bei [Vaterartikeln](/docs/artikeltypen-varianten-stueckliste-optionen) ist die Preiskachel deaktiviert, da Preise ausschließlich an den verkaufbaren Varianten gepflegt werden):

- **Netto-Speicherung:** Intern speichert der Server alle Verkaufspreise als **Nettopreise** in Euro (Dezimalwert, nicht in Cent) zusammen mit dem jeweiligen Steuersatz.
- **Brutto-Komfort in der Oberfläche:** In QuixPOS Mgmt können Sie Preise direkt als **Brutto** (Endkundenpreis) oder **Netto** eingeben; die jeweils andere Seite wird anhand des gewählten Steuersatzes automatisch umgerechnet (`Brutto = Netto × (1 + Steuersatz / 100)`).
- **Unternehmens-Steuersätze:** Die auswählbaren Standard-Steuersätze (z. B. **19 %** Regelsteuersatz, **7 %** ermäßigter Steuersatz, **0 %**) stammen aus den [Unternehmenseinstellungen](/docs/unternehmen-und-mitglieder). Für Unternehmenseinstellungen gelten `0–100 %`; auf Artikel-, Lieferanten- und Belegzeilenebene akzeptiert das System Steuersätze bis `1000 %` (technische Obergrenze).

![Preis-Kachel im Bearbeitungsmodus mit Brutto-/Netto-Umrechnung, Steuersatz und Einheit](/docs/images/kb/mgmt/06-article-detail/article-box-price-editing.avif)

## Mengeneinheit und automatische Grundpreisberechnung

In der Preis-Kachel weisen Sie dem Artikel seine **Einheit** und die **Inhaltsmenge** zu (z. B. `0,5 l` oder `250 g`). Die verfügbaren Einheiten (inkl. Basiseinheit und Umrechnungsfaktor, z. B. `ml → l` mit Faktor `1000` oder `g → kg` mit Faktor `1000`) verwalten Sie direkt über den Einheiten-Editor — siehe [Merkmale, Attribute, Hersteller/Marken und Einheiten](/docs/merkmale-attribute-und-marken).

- Sobald Verkaufspreis, Inhaltsmenge und Basiseinheit vorliegen und sich der Grundpreis vom Stückpreis unterscheidet, berechnet QuixPOS automatisch den **Grundpreis** (z. B. `€ 4,05 / L`) und stellt ihn auch auf [Preisetiketten](/docs/etikettenvorlagen-und-druck) über den Platzhalter `{{baseprice}}` bereit.

![Einheiten-Editor für Verkaufseinheiten, Basiseinheiten und Umrechnungsfaktoren](/docs/images/kb/mgmt/06-article-detail/dialog-unit-editor.avif)

## Staffelpreise und Kundengruppen-Preise

Über den Dialog **Preisstaffeln** in der Preis-Kachel legen Sie beliebig viele zusätzliche Preisstufen an. Jede Staffel wird eindeutig durch die Kombination aus **Kundengruppe** (oder *Alle Kunden*) und **Mindestmenge (`minmultiplier`)** identifiziert:

| Feld | Regeln & Möglichkeiten |
| :--- | :--- |
| **Kundengruppe** | Optional: leer (= gilt für alle Kunden) oder eine bestimmte [Kundengruppe](/docs/verwaltung-kunden-und-kundengruppen) (z. B. *Stammkunden*, *Händler*, *Mitarbeiter*). |
| **Mindestmenge** | Ganzzahl. Für **alle Kunden** mindestens **`2`** (da Menge `1` der reguläre Basispreis ist); für eine **spezifische Kundengruppe** bereits ab **`1`** möglich (damit erhält die Gruppe ab dem ersten Stück ihren eigenen Preis). |
| **Preismodus** | Entweder **Festpreis** (fester Brutto-/Netto-Stückpreis) **oder** **Rabatt in %** (`0–100 %`, berechnet vom Standard-Basispreis). Festpreis und Rabatt % dürfen in derselben Zeile nicht kombiniert werden. |
| **Rundungsregel** *(im Rabatt-Modus)* | Legt fest, wie der rabattierte Bruttopreis gerundet wird: **Centgenau (0,01 €)**, **0,05 € / 0,10 € / 0,50 € / 1,00 €** (jeweils *kaufmännisch*, *abrunden* oder *aufrunden*) sowie psychologische Endungen **Endung ,99 €**, **Endung ,95 €** oder **Endung ,90 €**. |

![Dialog „Staffelpreise“ befüllt mit Festpreis-Staffel, Rabatt-Staffel, Kundengruppe und Rundungsregel („Endung ,99 €“)](/docs/images/kb/mgmt/09-customers-groups/dialog-price-tiers-populated.avif)

### Wichtige Validierungsregeln für Preisstaffeln
- Der **Standard-Basispreis** (alle Kunden, Menge `1`) darf **kein prozentualer Rabatt** sein (*„Base price cannot be a rebate“*).
- **Rabatt-Staffeln setzen einen Standard-Basispreis voraus** (*„Rebate price requires a default base price“*). Ändern Sie später den Basispreis, passen sich alle Rabatt-Staffeln automatisch mit an.
- Jede Kombination aus `(Kundengruppe, Mindestmenge)` darf nur **einmal** vorkommen; doppelte Zeilen markiert der Dialog farblich und sperrt das Speichern.
- Beim Umschalten einer Zeile zwischen *Festpreis* und *Rabatt* rechnet der Dialog den äquivalenten Wert automatisch vor.

## Preis-Auswertung an der Android-Kasse

Sobald Artikelpreise mit der Android-Kasse synchronisiert wurden, wendet die Kasse folgende klare Rangfolge an:
1. Individueller **Kundenpreis** (falls hinterlegt)
2. **Kundengruppen-Preis** / Kundengruppen-Staffel (höchste erreichte Mindestmenge)
3. **Allgemeine Mengenstaffel** (alle Kunden, höchste erreichte Mindestmenge)
4. **Standard-Basispreis**

Ist ein Kundengruppen- oder Staffelpreis günstiger als der Basispreis, zeigt die Android-Kasse auf dem Bon den regulären Stückpreis samt automatisch berechnetem prozentualem Zeilenrabatt an — manuell an der Kasse geänderte Zeilenpreise bleiben jedoch geschützt. Details dazu finden Sie unter [Kunden zuordnen und Kundengruppen-Regeln an der Kasse](/docs/kasse-kunden-und-kundengruppen).

## Verwandte Themen

- [Artikel anlegen, Stammdaten pflegen und Artikel löschen](/docs/artikel-anlegen-und-stammdaten) — Überblick über alle Kacheln der Artikel-Detailansicht
- [Merkmale, Attribute, Hersteller/Marken und Einheiten](/docs/merkmale-attribute-und-marken) — Einheiten und Umrechnungsfaktoren für den Grundpreis pflegen
- [Kundenstamm, Adressen, Kontakte und Kundengruppen](/docs/verwaltung-kunden-und-kundengruppen) — Kundengruppen für Sonder- und Staffelpreise anlegen
- [Kunden zuordnen und Kundengruppen-Regeln an der Kasse](/docs/kasse-kunden-und-kundengruppen) — Wie Kundengruppen- und Staffelpreise auf dem Kassenbon greifen
- [Etikettenvorlagen gestalten und Etiketten drucken](/docs/etikettenvorlagen-und-druck) — Nutzung von `{{price}}` und `{{baseprice}}` auf Preisetiketten
