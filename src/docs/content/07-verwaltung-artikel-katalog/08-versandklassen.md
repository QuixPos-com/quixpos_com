---
id: versandklassen
title: Versandklassen anlegen und Artikeln zuordnen
description: Dieses Dokument erklärt, wie Sie unter Artikel → Versandklassen in QuixPOS Mgmt Versandklassen mit Versandkosten (Netto/Brutto), Steuersatz und optionaler…
---

# Versandklassen anlegen und Artikeln zuordnen

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument erklärt, wie Sie unter **Artikel → Versandklassen** in QuixPOS Mgmt Versandklassen mit Versandkosten (Netto/Brutto), Steuersatz und optionaler Dropshipping-Kennzeichnung anlegen, bearbeiten, filtern, ungenutzte Klassen bereinigen und Artikeln zuordnen.

## Wo Sie Versandklassen verwalten

Öffnen Sie in QuixPOS Mgmt **Artikel → Versandklassen**. Versandklassen klassifizieren Artikel nach ihren Versandkosten- und Versandbedingungen (z. B. *Standardpaket*, *Sperrgut*, *Briefversand*, *Kühlware* oder *Direktversand / Dropshipping*).

![Artikel → Versandklassen: Übersicht der angelegten Versandklassen](/docs/images/kb/mgmt/03-master-data/shipping-classes.avif)

## Neue Versandklasse anlegen

Im Kopfbereich der Seite tragen Sie die Daten ein und legen die Klasse direkt an:

| Feld | Beschreibung & Verhalten |
| :--- | :--- |
| **Name / Suchfeld** | Filtert beim Tippen sofort die bestehende Liste und dient gleichzeitig als Name beim Anlegen einer neuen Versandklasse. |
| **Netto / Brutto** | Sie können den Versandkosten-Betrag wahlweise **Netto** oder **Brutto** eingeben — das jeweils andere Feld wird live anhand des gewählten Steuersatzes umgerechnet. Bleiben beide leer, wird `0,00 €` gespeichert. |
| **Steuersatz** | Standardmäßig der Regelsteuersatz Ihres Unternehmens (z. B. **19 %**); auswählbar aus den hinterlegten Unternehmens-Steuersätzen. Ein Wechsel des Steuersatzes rechnet automatisch das zuletzt nicht bearbeitete Preisfeld nach. |
| **Dropshipper** *(Checkbox)* | Kennzeichnet Versandklassen für Artikel, die direkt über einen Drittanbieter/Dropshipper statt aus dem eigenen Lager versendet werden. |

![Ausgefülltes Formular für eine neue Versandklasse mit Netto-/Bruttopreis, Steuersatz und Dropshipper-Option](/docs/images/kb/mgmt/03-master-data/shipping-classes-form-filled.avif)

## Versandklassen filtern, bearbeiten, bereinigen und löschen

- **Live-Filter im Namensfeld:** Beim Tippen in das Such-/Namensfeld wird die Liste sofort auf passende Versandklassen eingeschränkt.
- **Inline bearbeiten:** Jede bestehende Versandklasse lässt sich direkt in der Übersicht umbenennen, im Preis/Steuersatz anpassen oder in der Dropshipper-Option umschalten. Die Kachel zeigt zudem an, wie vielen Artikeln die Klasse aktuell zugeordnet ist.
- **Ungenutzte Versandklassen löschen:** Sobald Versandklassen existieren, die von keinem Artikel verwendet werden (`0 Artikel`), erscheint die Schaltfläche **Alle ungenutzten löschen** (bzw. **Ungenutzte Versandklassen löschen**), mit der Sie nach einer Sicherheitsabfrage alle ungenutzten Einträge in einem Schritt entfernen.
- **Einzeln löschen:** Eine einzelne Versandklasse lässt sich direkt an ihrem Eintrag über das Papierkorb-Symbol löschen.

![Gefilterte Versandklassen-Liste bei aktiver Suche inklusive Nutzungszähler und Schaltfläche „Alle ungenutzten löschen“](/docs/images/kb/mgmt/03-master-data/shipping-classes-filtered.avif)

## Versandklassen einem Artikel zuordnen

- Die Zuordnung erfolgt in der Artikel-Detailansicht (ein Artikel kann einer oder mehreren Versandklassen zugeordnet werden).
- **Wichtige Regel für Varianten:** [Vaterartikel](/docs/artikeltypen-varianten-stueckliste-optionen) dürfen **keine Versandklassen** besitzen — weisen Sie Versandklassen stets den verkaufbaren Einzelartikeln oder Variations-Kindern zu.
- **Abgrenzung zu Versandarten (Carriers):** Versandklassen sind Artikeleigenschaften für Versandkosten-Kategorien unter **Artikel → Versandklassen**; die konkreten Paketdienstleister und Sendungsverfolgung (z. B. DHL) richten Sie unter [Auftrag → Versandarten](/docs/versandarten-und-dhl) ein.

## Verwandte Themen

- [Artikel anlegen, Stammdaten pflegen und Artikel löschen](/docs/artikel-anlegen-und-stammdaten) — Stammdatenpflege eines Artikels
- [Artikeltypen: Einzelartikel, Varianten (Vater/Kind), Stückliste und Optionsliste](/docs/artikeltypen-varianten-stueckliste-optionen) — Warum Versandklassen nur auf verkaufbaren Artikeln erlaubt sind
- [Versandarten (Carriers), Pakete und DHL-Anbindung](/docs/versandarten-und-dhl) — Paketdienstleister für Auslieferungen konfigurieren
- [Auslieferungen, Versandstatus, Bestandsbuchung und Storno](/docs/auslieferung-und-versandstatus) — Wie Bestellungen kommissioniert und versendet werden
- [Preise, Steuersätze und kundengruppenspezifische Staffelpreise](/docs/preise-steuern-und-staffelpreise) — Zusammenspiel mit den Unternehmens-Steuersätzen
