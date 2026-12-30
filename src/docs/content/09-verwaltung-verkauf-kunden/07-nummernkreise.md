---
id: nummernkreise
title: Nummernkreise für Belege und Dokumente konfigurieren
description: Dieses Dokument zeigt, wie Administratoren unter Einstellungen → Nummernkreise in QuixPOS Mgmt Präfix, führende Nullen (Stellenzahl) und den nächsten…
---

# Nummernkreise für Belege und Dokumente konfigurieren

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument zeigt, wie Administratoren unter **Einstellungen → Nummernkreise** in QuixPOS Mgmt Präfix, führende Nullen (**Stellenzahl**) und den nächsten Zählerstand für alle automatischen Nummernkreise (Artikelnummern, interne EANs, Kunden, Angebote, Aufträge, Auslieferungen, Wareneingänge, Retouren und Bestandskorrekturen) festlegen und welche Wertebereiche dabei gelten.

## Wo Sie Nummernkreise finden und Berechtigungen

Öffnen Sie in QuixPOS Mgmt den [Einstellungen-Dialog](/docs/einstellungen-dialog-und-rechte) und wählen Sie die Registerkarte **Nummernkreise**.
- **Alle Mitglieder** des Unternehmens können die konfigurierten Nummernkreise einsehen.
- **Nur Administratoren** können Präfix, Stellenzahl und nächste Nummer ändern und über das Speichern-Symbol rechts in jeder Zeile sichern.

![Einstellungen → Nummernkreise: Übersicht aller konfigurierten Nummernkreise](/docs/images/kb/mgmt/02-settings-dialog/settings-nummernkreise.avif)

## Aufbau und Grenzwerte jedes Nummernkreises

Jede Zeile der Tabelle steuert genau einen Nummerntyp über drei Felder:

| Feld | Bedeutung | Erlaubte Werte | Beispiel |
| :--- | :--- | :--- | :--- |
| **Präfix** | Fester Text vor der laufenden Zahl (kann auch leer sein) | `0` bis **`50` Zeichen** | `AU-`, `ANG-`, `A-`, `200` |
| **Stellenzahl (`padding`)** | Mindestanzahl Ziffern — fehlende Stellen werden links mit Nullen aufgefüllt (`0` = keine führenden Nullen) | Ganzzahl **`0` bis `50`** | `5` → `00042` |
| **Nächste Nummer (`next`)** | Ganzzahliger Zähler für das nächste erzeugte Objekt (wird danach automatisch um 1 hochgezählt) | Ganzzahl **`1` bis `2.147.483.646`** | `42` → ergibt `AU-00042` |

Änderungen an Präfix, Stellenzahl oder Zähler nehmen Administratoren direkt in der jeweiligen Zeile vor und bestätigen sie über das **Speichern**-Symbol am Zeilenende:

![Zeilenweises Bearbeiten von Präfix, Stellenzahl und nächster Nummer in Einstellungen → Nummernkreise](/docs/images/kb/mgmt/02-settings-dialog/settings-nummernkreise-editing.avif)

## Alle Nummernkreis-Typen in QuixPOS

Je nach genutzten Modulen legt das System folgende Nummernkreise an (fehlende Typen werden beim ersten Bedarf automatisch passend zum bestehenden Stil Ihres Unternehmens ergänzt):

| Typ (`type`) | Verwendung | Typisches Standard-Muster |
| :--- | :--- | :--- |
| **`sku`** | Automatische Artikelnummern beim Anlegen neuer Artikel | z. B. `A-` oder `SKU-` + 5–6 Stellen |
| **`ean`** | Hausinterne EAN-13-Barcodes für Eigenprodukte ohne Hersteller-EAN | Präfix **`200`** (GS1-Inhouse-Bereich), Stellenzahl **`9`** (ergibt + Prüfziffer 13 Stellen) |
| **`entity`** | Kunden- und Lieferantennummern | z. B. `K-` oder `C-` |
| **`quote`** | Angebote (`Auftrag → Angebot`) | `AG-`, `ANG-` oder `Q-` (6 Stellen) |
| **`order`** | Aufträge / Bestellungen (`Auftrag → Auftrag`) | `AU-`, `AUF-` oder `ORD-` (6 Stellen) |
| **`shipment`** | Auslieferungen / Lieferscheine (`Auftrag → Ausliefern`) | Suffix **`-L-`** an der Auftragsnummer (z. B. `AU-00042-L-1`) |
| **`delivery`** | Wareneingänge (`Lieferung → Neu`) | z. B. `L-` oder `DEL-` |
| **`retoure`** | Kundenretouren (`Auftrag → Retoure`) | `RET-` / `RET` (6 Stellen) |
| **`return`** | Lieferantenretouren | `RTN-` / `RTN` (6 Stellen) |
| **`adjustment`** | Manuelle Bestandskorrekturen & Inventurbuchungen | `KORR-` (5 Stellen) |

## Abgrenzung zu den Kassen-Bonnummern in der Android-App

Die Nummernkreise unter **Einstellungen → Nummernkreise** gelten für sämtliche Dokumente auf dem Server / in QuixPOS Mgmt. Die **lokalen Kassenbonnummern** (Standardpräfix `R-`, Länge `5`, z. B. `R-00001`) und Z-Berichtsnummern jeder einzelnen Android-Kasse konfigurieren Sie separat direkt auf dem jeweiligen Tablet unter [Einstellungen → Basisdaten](/docs/einstellungen-uebersicht-und-stammdaten) (damit mehrere Kassen offline konfliktfreie Bonnummern vergeben können).

## Nummernkreis-Vorlagen bei der Unternehmensanlage

Bereits beim Anlegen eines neuen Unternehmens bietet der Einrichtungsdialog fertige Nummernkreis-Vorlagen samt Live-Vorschau — etwa **International** (`SKU-`, `C-`, `Q-`, `ORD-`, `DEL-`) oder **Kurzkürzel** (`A-`, `K-`, `AG-`, `AU-`, `L-`) —, die sich direkt übernehmen oder anschließend individuell anpassen lassen:

![Nummernkreis-Vorlage „International“ bei der Unternehmensanlage (SKU-, C-, Q-, ORD-, DEL-)](/docs/images/kb/mgmt/01-auth-shell/dialog-company-setup-preset-intl.avif)

![Nummernkreis-Vorlage „Kurzkürzel“ bei der Unternehmensanlage (A-, K-, AG-, AU-, L-)](/docs/images/kb/mgmt/01-auth-shell/dialog-company-setup-preset-short.avif)

## Tipps für den Praxisbetrieb

- **Vor dem ersten Beleg festlegen:** Stellen Sie gewünschte Präfixe (z. B. mit Jahresbezug oder Firmenkürzel) und Zählerstände idealerweise direkt bei der [Erstinbetriebnahme](/docs/erstinbetriebnahme-windows) ein.
- **Zähler nicht zurückdrehen:** Setzen Sie **Nächste Nummer** niemals unter bereits vergebene Belegnummern, um Kollisionen zu vermeiden.
- **Änderungen zeilenweise speichern:** Jede Zeile hat eine eigene **Speichern**-Schaltfläche rechts — vergessen Sie nach der Eingabe nicht den Klick auf das Disketten-Symbol.

## Verwandte Themen

- [Einstellungen-Dialog: Alle 15 Tabs und Sichtbarkeitsregeln](/docs/einstellungen-dialog-und-rechte) — Zugriff auf den Tab `Nummernkreise` und Admin-Rechte
- [Erstinbetriebnahme nach der Windows-Server-Installation](/docs/erstinbetriebnahme-windows) — Empfohlene Nummernkreis-Konfiguration beim ersten Start
- [Einstellungen-Übersicht, Inline-Speichern und Stammdaten](/docs/einstellungen-uebersicht-und-stammdaten) — Lokale Belegnummern der Android-Kasse unter `Basisdaten`
- [Angebote erstellen und in Aufträge/Bestellungen umwandeln](/docs/angebote-und-auftraege) — Nutzung der Nummernkreise `quote` und `order`
- [Artikel anlegen, Stammdaten pflegen und Artikel löschen](/docs/artikel-anlegen-und-stammdaten) — Automatische Vergabe von `sku` und hausinternen EANs
