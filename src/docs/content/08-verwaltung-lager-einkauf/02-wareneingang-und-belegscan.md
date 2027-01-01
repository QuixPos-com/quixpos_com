---
id: wareneingang-und-belegscan
title: Wareneingang erfassen mit PDF-/Rechnungs-Belegscan und OCR
description: Dieses Dokument beschreibt die Erfassung neuer Wareneingänge unter Lieferung → Neu in QuixPOS Mgmt: vom Hochladen und Auslesen von Lieferanten-PDFs…
---

# Wareneingang erfassen mit PDF-/Rechnungs-Belegscan und OCR

[badge:QuixPOS Mgmt:default] [badge:Windows-Server (quixPosServer):default] [badge:Eingebetteter Android-Server:default]

> [!NOTE]
> Dieses Dokument beschreibt die Erfassung neuer Wareneingänge unter **Lieferung → Neu** in QuixPOS Mgmt: vom Hochladen und Auslesen von Lieferanten-PDFs (Rechnungen und Lieferscheine) über die automatische Artikel- und VPE-Zuordnung, das direkte Anlegen fehlender Artikel bis hin zum persistenten Entwurf (auch über den KI-Assistenten) und dem Erstellen des Wareneingangs-PDFs.

## Wo Sie Wareneingänge erfassen

Öffnen Sie in QuixPOS Mgmt **Lieferung → Neu** (die bisher erfassten Wareneingänge finden Sie unter **Lieferung → Liste**). Solange ein ungespeicherter Wareneingangs-Entwurf mit Positionen existiert, hebt das Hauptmenü das **Lieferung**-Symbol farblich hervor, damit offene Entwürfe nicht übersehen werden.

![Lieferung → Liste: Übersicht erfasster Wareneingänge](/docs/images/kb/mgmt/08-deliveries-suppliers/deliveries-list.avif)

## Schritt-für-Schritt: Neuen Wareneingang anlegen

### 1. Lieferanten wählen (oder neu anlegen) und Belegkopf ausfüllen

- Wählen Sie oben den **Lieferanten** aus. Fehlt er noch, klicken Sie direkt auf **Lieferant anlegen**.
- Sobald ein Lieferant ausgewählt ist, lädt QuixPOS automatisch dessen verknüpften Artikelkatalog (Lieferanten-SKU, interne SKU, EAN, bisherige VPE und Einkaufspreise).
- **Belegtyp:** Rechnung oder Lieferschein (bei Lieferscheinen dürfen Einkaufspreise und Steuersätze leer bleiben).
- **Externe Belegnummer** (Rechnungs- oder Lieferscheinnummer des Lieferanten) und **Belegdatum** (Standard: heutiges Datum).

![Lieferung → Neu: Wareneingangs-Entwurf mit Belegkopf, Positionen, VPE und PDF-Analyse-Hinweisen](/docs/images/kb/mgmt/08-deliveries-suppliers/delivery-new-draft.avif)

### 2. PDF-Beleg hochladen & auslesen (Belegscan / OCR)

- Ziehen Sie die PDF-Rechnung oder den Lieferschein des Lieferanten in den Anhangbereich oder wählen Sie die Datei über **Datei hochladen** aus.
- Die Seiten werden direkt im Browser gerendert und lassen sich seitenweise inspizieren und auslesen (OCR / automatische Positionserfassung; eine erneute Analyse aktualisiert die extrahierten Daten). Der ausgelesene Text lässt sich direkt im integrierten Betrachter innerhalb von **Neue Lieferung** prüfen, kopieren oder herunterladen.
- Alternativ können Sie eine Lieferantenrechnung auch im [KI-Assistenten](/docs/ki-assistent-webchat-und-vfs) oder über den [Telegram-Bot](/docs/telegram-bot) anhängen: Der Assistent liest das Dokument mit `pdf_read`, gleicht die Artikelnummern ab und füllt über `draft_delivery_manifest` direkt den **persistenten Wareneingangs-Entwurf** des Unternehmens. Mit einem Klick auf die direkt im Chat eingeblendete Schaltfläche **Entwurf** öffnet QuixPOS Mgmt **Lieferung → Neu** automatisch synchronisiert mit allen erkannten Positionen.

![Integrierte PDF- und OCR-Textvorschau direkt in „Neue Lieferung“ zum Prüfen ausgelesener Rechnungspositionen](/docs/images/kb/mgmt/kb-extra/delivery-pdf-viewer.avif)

![KI-Chat (Detailausschnitt): Ausgelesene Lieferantenrechnung RE-2026-4418 als Positionstabelle mit Summen und direkter Schaltfläche „Entwurf“](/docs/images/kb/promo/crops/crop-02-invoice-delivery-draft.avif)

![Nach Klick auf „Entwurf“ im KI-Chat: Lieferung → Neu öffnet sich fertig synchronisiert mit den erkannten Rechnungspositionen](/docs/images/kb/promo/desktop-1920x1200/06-delivery-draft-live-form.avif)

### 3. Positionen prüfen und Artikeln zuordnen

- Bekannte Lieferanten-Artikelnummern, interne SKUs oder EANs werden automatisch erkannt und mit hinterlegter **VPE (`pu`)** übernommen.
- **Bestehenden Artikel zuordnen:** Wählen Sie in der Zeile über **Artikel suchen** einen vorhandenen Artikel aus; QuixPOS verknüpft ihn sofort dauerhaft mit dem Lieferanten und dessen `LiefArtNr`.
- **Fehlenden Artikel direkt anlegen:** Existiert ein Produkt noch nicht, legen Sie es direkt aus der Zeile heraus an — es wird sofort erstellt und dem Lieferanten zugeordnet (*„Artikel … erstellt und Lieferanten-Artikel … zugeordnet.“*).
- **Positionsnotizen & PDF-Kommentare:** Unter jeder Positionszeile lassen sich zwei getrennte Textfelder pflegen (jeweils bis `10.000` Zeichen, mehrzeilig mit `Shift+Enter`, Übernahme per `Enter`):
  - **`+ Interne Notiz`** (oranges Badge **`Intern:`**, Feld `note` ab Schema `v46`): rein interne Positionsnotiz (z. B. Prüfbemerkung oder Reklamationshinweis) — wird **niemals auf dem PDF** gedruckt.
  - **`+ Kommentar (PDF)`** (blaues Badge **`PDF-Kommentar:`**, Feld `comment`): positionsbezogener Text, der **auf dem PDF gedruckt** wird.
  Sobald eine Position vollständig im Lager-Journal verbucht ist, sind beide Felder gegen nachträgliche Änderungen gesperrt.
- Nicht-Produktzeilen wie Versandkosten, Verpackungspauschalen oder Bearbeitungsgebühren gehören nicht als Artikelpositionen in den Wareneingang.

![Artikelsuche zur Zuordnung bestehender Artikel innerhalb des Wareneingangs](/docs/images/kb/mgmt/08-deliveries-suppliers/dialog-delivery-article-search.avif)

### 4. Speichern und Wareneingang-PDF erzeugen

- Mit dem Speichern entsteht der Wareneingangsbeleg (inkl. Aktualisierung der [Lieferantenkonditionen](/docs/lieferanten-und-ek-konditionen)) und der Entwurf wird geleert.
- Über die PDF-Funktion (**PDF erstellen**) können Sie ein serverseitiges **Wareneingang-PDF** (inkl. Barcodes, Thumbnails und Kontrollkästchen zum Abhaken im Lager) erzeugen, das automatisch als Anhang am Beleg gespeichert wird.

## Umgang mit Entwürfen

- Ein begonnener Entwurf bleibt im Hintergrund erhalten, auch wenn Sie kurz zu einem Artikel oder in einen anderen Bereich wechseln.
- Möchten Sie einen ungespeicherten Entwurf komplett verwerfen, nutzen Sie **Entwurf verwerfen** und bestätigen die Sicherheitsabfrage.

## Wichtig: Speichern ≠ Bestand einbuchen

Das Speichern unter **Lieferung → Neu** dokumentiert zunächst den Wareneingang und aktualisiert die Einkaufskonditionen. Die eigentliche **Lagerbestandserhöhung** erfolgt anschließend über den Schritt [Wareneingang einbuchen](/docs/wareneingang-buchen-und-retouren).

## Verwandte Themen

- [Wareneingang einbuchen und Lieferantenretouren](/docs/wareneingang-buchen-und-retouren) — Gespeicherten Wareneingang ins Lager buchen und Rücksendungen an Lieferanten abwickeln
- [Lieferanten verwalten und Artikel-Lieferanten-Konditionen (VPE/EK)](/docs/lieferanten-und-ek-konditionen) — Lieferantenstamm und VPE-Logik (`pu`) verstehen
- [Lagerorte, Bestandsverfolgung und manuelle Bestandskorrekturen](/docs/lager-und-bestandsfuehrung) — Bestandsverfolgung und Ziellager für Wareneingänge
- [KI-Assistent in der Praxis: Interaktionsbeispiele & Workflows](/docs/ki-praxisbeispiele-und-workflows) — Vollständiger PDF-zu-Wareneingang-Workflow mit dem KI-Assistenten
- [KI-Assistent (Webchat), Datei-Arbeitsbereich (VFS) und API-Guthaben](/docs/ki-assistent-webchat-und-vfs) — Lieferantenrechnungen automatisch vom KI-Assistenten vorerfassen lassen
- [Telegram-Bot einrichten und im Alltag nutzen](/docs/telegram-bot) — PDF-Rechnungen direkt per Telegram als Entwurf einreichen
