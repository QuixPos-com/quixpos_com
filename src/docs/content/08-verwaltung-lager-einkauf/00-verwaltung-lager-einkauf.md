---
id: verwaltung-lager-einkauf
title: QuixPOS Mgmt: Einkauf, Wareneingang & Lager
description: Dieser Bereich deckt Einkauf, Lagerhaltung und Controlling in QuixPOS Mgmt ab: Lieferanten und VPE-/EK-Konditionen, Wareneingangserfassung mit…
badge: Übersicht
---

# QuixPOS Mgmt: Einkauf, Wareneingang & Lager

> [!NOTE]
> Dieser Bereich deckt Einkauf, Lagerhaltung und Controlling in QuixPOS Mgmt ab: Lieferanten und VPE-/EK-Konditionen, Wareneingangserfassung mit PDF-/OCR-Belegscan, Einbuchen von Lieferungen und Lieferantenretouren, Lagerorte und Bestandsverfolgung, Scanner-Inventur, das unveränderliche SHA-512-Buchungsjournal sowie Umsatzstatistiken.

Alle physischen Warenbewegungen in QuixPOS folgen einem durchgängigen, revisionssicheren Prinzip: Zuerst pflegen Sie Ihre [Lieferanten und VPE-Konditionen](/docs/lieferanten-und-ek-konditionen) sowie mindestens einen [Lagerort](/docs/lager-und-bestandsfuehrung). Eingehende Lieferungen werden unter [Lieferung → Neu](/docs/wareneingang-und-belegscan) (auf Wunsch per PDF-Belegscan oder KI-Assistent) erfasst und anschließend sauber über den Buchungsdialog [in das Lager eingebucht](/docs/wareneingang-buchen-und-retouren).

Für regelmäßige Bestandsprüfungen steht die scanneroptimierte [Inventur](/docs/inventur) bereit. Jede Bestands- und Zahlungsbewegung wird lückenlos im unveränderlichen [Buchungsjournal](/docs/buchungsjournal-und-historie) festgehalten und fließt in die [Statistiken](/docs/statistiken-und-auswertungen) unter **Infos → Statistik** ein.

## Themen in diesem Bereich

- **[Lieferanten verwalten und Artikel-Lieferanten-Konditionen (VPE/EK)](/docs/lieferanten-und-ek-konditionen)** — Dieses Dokument erklärt, wie Sie unter **Lieferung → Lieferanten** neue Lieferanten anlegen, Adressen und Kontakte pflegen sowie im Artikel-Tab **Supplier** (oder direkt beim Wareneingang) Lieferanten-Artikelnummern, Einkaufspreise (EK netto), Steuersätze und Verpackungseinheiten (**VPE / `pu`**) verknüpfen. Zudem erläutert es den Löschschutz für Lieferanten mit bestehenden Belegen.
- **[Wareneingang erfassen mit PDF-/Rechnungs-Belegscan und OCR](/docs/wareneingang-und-belegscan)** — Dieses Dokument beschreibt die Erfassung neuer Wareneingänge unter **Lieferung → Neu** in QuixPOS Mgmt: vom Hochladen und Auslesen von Lieferanten-PDFs (Rechnungen und Lieferscheine) über die automatische Artikel- und VPE-Zuordnung, das direkte Anlegen fehlender Artikel bis hin zum persistenten Entwurf (auch über den KI-Assistenten) und dem Erstellen des Wareneingangs-PDFs.
- **[Wareneingang einbuchen und Lieferantenretouren](/docs/wareneingang-buchen-und-retouren)** — Dieses Dokument erklärt, wie Sie einen gespeicherten Wareneingang über den Buchungsdialog in das gewünschte Lager einbuchen (inkl. VPE-Umrechnung, direktem Aktivieren der Bestandsverfolgung und Schutz gegen Doppelbuchungen) sowie wie Lieferantenretouren gebucht werden und warum gebuchte Belege nicht mehr gelöscht werden können.
- **[Lagerorte, Bestandsverfolgung und manuelle Bestandskorrekturen](/docs/lager-und-bestandsfuehrung)** — Dieses Dokument zeigt, wie Administratoren unter **Artikel → Lager** Lagerorte anlegen, sortieren und verwalten, wie die Bestandsverfolgung (`track_stock`) je Artikel ein- und ausgeschaltet wird und wie manuelle Bestandskorrekturen funktionieren. Außerdem erklärt es alle Schutzregeln (Standardlager, automatische Null-Ausbuchung beim Deaktivieren, Sperren bei Vaterartikeln und Stücklisten sowie Lager-Löschschutz).
- **[Inventur durchführen und Bestände abgleichen](/docs/inventur)** — Dieses Dokument zeigt den schnellen Scanner-gestützten Inventur-Ablauf unter **Inventur** in QuixPOS Mgmt: Lager und Buchungstext wählen, Artikel nacheinander per Barcodescanner (EAN oder Artikelnummer) erfassen, gezählte Ist-Bestände eintragen, fehlende Bestandsverfolgung direkt aktivieren und alle Differenzen gesammelt in das Buchungsjournal buchen.
- **[Buchungsjournal (Ledger), Artikel-Historie und globales Logbuch](/docs/buchungsjournal-und-historie)** — Dieses Dokument erklärt die drei Nachweis- und Protokollansichten unter **Infos** in QuixPOS Mgmt: das revisionssichere, unveränderliche **Buchungsjournal (`Infos → Journal`)** mit kryptografischer Hash-Kette, die **Artikel-Historie (`Infos → Artikel-Historie`)** sowie das **globale Logbuch (`Infos → Logbuch`)** — einschließlich Zeitfilter (`seekMonths`) und Bedeutung aller Buchungstypen.
- **[Statistiken und Umsatzauswertungen](/docs/statistiken-und-auswertungen)** — Dieses Dokument beschreibt die Umsatz- und Verkaufsauswertungen unter **Infos → Statistik** (sowie die artikelbezogene Statistik im Tab **Stats**). Sie erfahren, welche Zeiträume und Balkendiagramme angezeigt werden, wie Sie nach einzelnen POS-Terminals filtern, Top-Artikel und Top-Kategorien auswerten und den Auswertungszeitraum monats- oder jahresweise in die Vergangenheit verschieben.

## Verwandte Bereiche

- [QuixPOS Mgmt: Artikel, Kategorien & Etiketten](/docs/verwaltung-artikel-katalog) — Artikelstamm, Varianten, Stücklisten und Etiketten für eingetroffene Ware
- [QuixPOS Mgmt: Verkauf, Versand & Kunden](/docs/verwaltung-verkauf-kunden) — Warenausgang durch Auslieferungen, Kundenretouren und Zahlungen
- [QuixPOS Mgmt: Einstellungen, Druck-Agent & KI-Assistent](/docs/verwaltung-einstellungen-ki) — KI-gestützte Rechnungserfassung und Telegram-Belegupload
- [Fehlerbehebung & Häufige Fragen](/docs/fehlerbehebung-faq) — Lösungen bei Doppelbuchungs-, Bestands- und Löschschutz-Fehlern (400/409)
