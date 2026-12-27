---
id: verwaltung-kunden-und-kundengruppen
title: Kundenstamm, Adressen, Kontakte und Kundengruppen
description: Dieses Dokument beschreibt die Pflege der Kundenkartei unter Kunde → Liste, das Anlegen neuer Kunden samt mehrerer Anschriften und Ansprechpartner (Kunde →…
---

# Kundenstamm, Adressen, Kontakte und Kundengruppen

[badge:QuixPOS Mgmt:default] [badge:Android-App (QuixPOS):default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument beschreibt die Pflege der Kundenkartei unter **Kunde → Liste**, das Anlegen neuer Kunden samt mehrerer Anschriften und Ansprechpartner (`Kunde → neu`) sowie die Verwaltung von Kundengruppen unter **Kunde → Gruppen** (inklusive der geschützten Systemgruppen **`POS`** und **`Lieferanten`**). Außerdem erklärt es die Synchronisation von Kunden und Kundengruppen mit der Android-Kasse.

## 1. Kundenkartei (`Kunde → Liste` & `Kunde → neu`)

Öffnen Sie im Hauptmenü **Kunde**:
- **`Kunde → Liste`**: Durchsuchbare Übersicht aller Kunden Ihres Unternehmens mit Kundennummer (automatisch aus dem [Nummernkreis `entity`](/docs/nummernkreise)), Name, Kundengruppe und schnellem Öffnen der Kundendetails.
- **`Kunde → neu`**: Formular zum Erfassen eines neuen Kundenstamms.

![Kunde → Liste: Vollständige Kundenkartei mit Kundennummer und Kundengruppe](/docs/images/kb/mgmt/09-customers-groups/customers-list.avif)

![Gefilterte Kundenliste bei aktiver Suche nach Name oder Firma](/docs/images/kb/mgmt/09-customers-groups/customers-list-filtered.avif)

### Neuen Kunden anlegen (`Kunde → neu`)

Über **Kunde → neu** erfassen Sie neue Privat- oder Geschäftskunden samt Kundengruppe und Kontaktdaten direkt im Erfassungsformular:

![Kunde → neu: Formular zum Erfassen eines neuen Kundenstamms](/docs/images/kb/mgmt/09-customers-groups/customer-new.avif)

### Kunden-Detailansicht

In der **Kunden-Detailansicht** pflegen Sie alle Daten an einem Ort:
- **Stammdaten & Kundengruppe:** Kundenname/Firma, Kundennummer und Zugehörigkeit zu einer Kundengruppe (z. B. *POS*, *Stammkunden*, *Händler*).
- **Anschriften (Adressen):** Sie können einem Kunden mehrere Anschriften hinterlegen (z. B. Rechnungsadresse und abweichende Lieferadresse), die bei Aufträgen und Paketen genutzt werden.
- **Ansprechpartner (Kontakte):** Beliebig viele Kontaktpersonen mit Telefonnummer, E-Mail-Adresse und Rolle.
- **Kundenhistorie:** Überblick über bisherige Angebote, Aufträge, Retouren und Zahlungen des Kunden.

![Kunden-Detailansicht eines Geschäftskunden mit Stammdaten, Anschriften und Ansprechpartnern](/docs/images/kb/mgmt/09-customers-groups/customer-detail-b2b.avif)

### Löschschutz für Kunden (`409`)
Ein Kunde kann **nicht gelöscht** werden (**HTTP `409`**), solange noch ein Angebot, Auftrag, eine Retoure, ein Wareneingang oder eine Paketadresse (`package`) auf diesen Kunden bzw. eine seiner Adressen verweist.

## 2. Kundengruppen verwalten (`Kunde → Gruppen`)

Öffnen Sie **Kunde → Gruppen**, um Kundengruppen für [kundengruppenspezifische Staffel- und Sonderpreise](/docs/preise-steuern-und-staffelpreise) zu verwalten:

- **Neue Kundengruppe anlegen (nur Administratoren):** Tippen Sie den Namen in das Feld *„Kundengruppe suchen oder anlegen…“* ein und klicken Sie auf **Hinzufügen** (oder drücken Sie `Enter`).
- **Sortieren:** Administratoren können die Reihenfolge der Kundengruppen per Drag-and-Drop festlegen.
- **Geschützte System-Kundengruppen (`POS` & `Lieferanten`):**
  - **`POS`**: Wird bei jedem neuen Unternehmen automatisch angelegt und dient als Standardgruppe für Kassenkunden.
  - **`Lieferanten`**: Dient systemintern als Gruppe für alle unter [Lieferung → Lieferanten](/docs/lieferanten-und-ek-konditionen) geführten Lieferanten.
  - Beide Systemgruppen sind dauerhaft gegen Löschen geschützt (**HTTP `409`**).
- **Wichtige Warnung beim Löschen eigener Kundengruppen:**
  - Eine benutzerdefinierte Kundengruppe wird nur dann durch `409` geschützt, wenn verknüpfte Kunden bereits Belege/Referenzen haben, die das Löschen verbieten.
  - **Achtung:** Sofern keine solchen Beleg-Sperren greifen, löscht das Entfernen einer eigenen Kundengruppe kaskadierend sowohl **reguläre Kunden dieser Gruppe** als auch **gruppenspezifische Artikelpreise**! Verschieben Sie betroffene Kunden daher zuvor in eine andere Gruppe, falls Sie sie behalten möchten.

![Kunde → Gruppen: Kundengruppen verwalten und geschützte Systemgruppe „POS“ erkennen](/docs/images/kb/mgmt/09-customers-groups/customer-groups.avif)

## 3. Zusammenspiel mit der Android-Kasse

- Synchronisierte Kunden und ihre Kundengruppe werden automatisch an gekoppelte Android-Kassen übertragen und stehen dort im Dialog **Kunde zuordnen** sowie per Kundenkarten-Barcode zur Verfügung.
- An der Android-Kasse hat die im Kundenstamm hinterlegte **Stamm-Kundengruppe** immer Vorrang vor den lokalen [Kundennummern-Regeln](/docs/kasse-kunden-und-kundengruppen) (diese greifen nur für unbekannte / nicht synchronisierte Kundenkarten).

## Verwandte Themen

- [Preise, Steuersätze und kundengruppenspezifische Staffelpreise](/docs/preise-steuern-und-staffelpreise) — Sonder- und Staffelpreise pro Kundengruppe definieren
- [Kunden zuordnen und Kundengruppen-Regeln an der Kasse](/docs/kasse-kunden-und-kundengruppen) — Kunden und Gruppenrabatte im Kassenbetrieb nutzen
- [Lieferanten verwalten und Artikel-Lieferanten-Konditionen (VPE/EK)](/docs/lieferanten-und-ek-konditionen) — Besonderheiten der Systemgruppe `Lieferanten`
- [Angebote erstellen und in Aufträge/Bestellungen umwandeln](/docs/angebote-und-auftraege) — Kunden auf Angeboten und Aufträgen verwenden
- [Fehlerbehebung: Löschen, Bestandsbuchung und Versand blockiert (400/409)](/docs/verwaltung-loesch-und-buchungsfehler) — Hilfe bei gesperrtem Löschen von Kunden oder Gruppen
