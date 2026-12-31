---
id: verwaltung-verkauf-kunden
title: QuixPOS Mgmt: Verkauf, Versand & Kunden
description: Dieser Bereich deckt den gesamten Verkaufs-, Versand- und Kundenprozess in QuixPOS Mgmt ab: Angebote erstellen und in Aufträge umwandeln (inkl.
badge: Übersicht
---

# QuixPOS Mgmt: Verkauf, Versand & Kunden

> [!NOTE]
> Dieser Bereich deckt den gesamten Verkaufs-, Versand- und Kundenprozess in QuixPOS Mgmt ab: Angebote erstellen und in Aufträge umwandeln (inkl. Kassen- und Webshop-Auftragsimport), Auslieferungen mit Bestandsbuchung und Storno, Versandarten und DHL-Paket-DE-Anbindung, Kundenretouren, Zahlungsjournal (`Auftrag → Zahlungen`) samt zentraler Kontenverwaltung und Zusammenführen (`Auftrag → Konten`), Kundenstamm mit Kundengruppen sowie die Konfiguration aller Nummernkreise.

In den Bereichen **Auftrag** und **Kunde** bilden Sie den kompletten kaufmännischen Verkaufsablauf ab — vom ersten [Angebot bis zum Auftrag](/docs/angebote-und-auftraege), über die [Auslieferung](/docs/auslieferung-und-versandstatus) mit Ihren [Versandarten und optionaler DHL-Anbindung](/docs/versandarten-und-dhl) bis zur Verbuchung von [Zahlungen](/docs/zahlungen-und-konten) und etwaigen [Kundenretouren](/docs/kundenretouren).

Gleichzeitig laufen alle synchronisierten Verkäufe Ihrer Android-Kassen hier als Aufträge und Zahlungen zusammen. Grundlage bilden sauber gepflegte [Kunden und Kundengruppen](/docs/verwaltung-kunden-und-kundengruppen) sowie eindeutig konfigurierte [Nummernkreise](/docs/nummernkreise).

## Themen in diesem Bereich

- **[Angebote erstellen und in Aufträge/Bestellungen umwandeln](/docs/angebote-und-auftraege)** — Dieses Dokument beschreibt den Verkaufsprozess unter **Auftrag** in QuixPOS Mgmt: Angebote unter **Auftrag → Angebot** erstellen und kalkulieren, Angebote in verbindliche Bestellungen unter **Auftrag → Auftrag** umwandeln, Auftrags-PDFs erzeugen sowie erkennen, wie Kassenbons aus der Android-App als Aufträge im Backoffice erscheinen. Außerdem erläutert es die Schutzregeln beim Löschen von Aufträgen.
- **[Auslieferungen, Versandstatus, Bestandsbuchung und Storno](/docs/auslieferung-und-versandstatus)** — Dieses Dokument erklärt den Versandprozess von Aufträgen unter **Auftrag → Ausliefern** sowie direkt aus einer Bestellung heraus: Teil- und Komplettauslieferungen, das Nummernschema `<Auftragsnummer>-L-<N>`, den Übergang von Entwurf (`draft`) zu versendet (`shipped`) inklusive einmaliger Lagerbuchung, nachträgliche Trackingcode-Änderungen sowie die strengen Lösch- und Stornoregeln (`409`).
- **[Versandarten (Carriers), Pakete und DHL-Anbindung](/docs/versandarten-und-dhl)** — Dieses Dokument zeigt, wie Administratoren unter **Auftrag → Versandarten** Versanddienstleister (Carriers) samt Paket- und Retouren-Eigenschaften pflegen und sortieren sowie unter **Einstellungen → Versand** das eigene **DHL-Paket-DE-Geschäftskundenkonto** (GKP) verbinden, testen, einer Versandart zuordnen und bei Bedarf wieder trennen.
- **[Kundenretouren erfassen, einbuchen und erstatten](/docs/kundenretouren)** — Dieses Dokument beschreibt die Abwicklung von Kundenrücksendungen unter **Auftrag → Retoure** in QuixPOS Mgmt: Retoure anlegen, Rücksendungen über Retouren-Versandarten erfassen, zurückgesendete Ware mit positivem Bestandszugang wieder ins Lager einbuchen, Kaufpreiserstattungen als negative Zahlung verbuchen sowie die Abgrenzung zur Kassen-Retoure und Lieferantenretoure.
- **[Konten verwalten sowie Zahlungen buchen und stornieren](/docs/zahlungen-und-konten)** — Dieses Dokument erklärt das Zahlungsjournal unter **Auftrag → Zahlungen**, die zentrale Kontenverwaltung unter **Auftrag → Konten** (Zahlungskonten anlegen, suchen, inline umbenennen, Zahlungsart umstellen, zwei Konten samt Zahlungen und FinTS-Zuordnungen **zusammenführen** sowie ungenutzte Konten löschen), die Erfassung von Zahlungen und Erstattungen (negative Beträge) auf Aufträgen und Retouren, alle sieben Zahlungsarten sowie das revisionssichere Stornieren über `PAYMENT_STORNO` im Buchungsjournal.
- **[Kundenstamm, Adressen, Kontakte und Kundengruppen](/docs/verwaltung-kunden-und-kundengruppen)** — Dieses Dokument beschreibt die Pflege der Kundenkartei unter **Kunde → Liste**, das Anlegen neuer Kunden samt mehrerer Anschriften und Ansprechpartner (`Kunde → neu`) sowie die Verwaltung von Kundengruppen unter **Kunde → Gruppen** (inklusive der geschützten Systemgruppen **`POS`** und **`Lieferanten`**). Außerdem erklärt es die Synchronisation von Kunden und Kundengruppen mit der Android-Kasse.
- **[Nummernkreise für Belege und Dokumente konfigurieren](/docs/nummernkreise)** — Dieses Dokument zeigt, wie Administratoren unter **Einstellungen → Nummernkreise** in QuixPOS Mgmt Präfix, führende Nullen (**Stellenzahl**) und den nächsten Zählerstand für alle automatischen Nummernkreise (Artikelnummern, interne EANs, Kunden, Angebote, Aufträge, Auslieferungen, Wareneingänge, Retouren und Bestandskorrekturen) festlegen und welche Wertebereiche dabei gelten.

## Verwandte Bereiche

- [QuixPOS Mgmt: Artikel, Kategorien & Etiketten](/docs/verwaltung-artikel-katalog) — Artikelstamm, Staffelpreise pro Kundengruppe und Versandklassen
- [QuixPOS Mgmt: Einkauf, Wareneingang & Lager](/docs/verwaltung-lager-einkauf) — Wareneingang, Bestände, unveränderliches Buchungsjournal und Statistiken
- [Android-Kasse: Tagesbetrieb & Verkauf](/docs/android-kasse-betrieb) — Kassenverkäufe, Kunden-Zuordnung und Retouren direkt am Tablet
- [QuixPOS Mgmt: Einstellungen, Druck-Agent & KI-Assistent](/docs/verwaltung-einstellungen-ki) — Zugriff auf `Nummernkreise`, `Versand` (DHL) und weitere Einstellungen
- [Fehlerbehebung & Häufige Fragen](/docs/fehlerbehebung-faq) — Lösungen bei blockierten Auslieferungen, Stornos und Löschsperren
